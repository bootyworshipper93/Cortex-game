/**
 * Stage 3 & Contrast Phase Experiment 2 — Character Environmental Lighting (`characterLighting.ts`).
 *
 * Pure, isolated Approach E sprite local-lighting evaluator and tiny reusable
 * scratch-canvas compositor for Veyrath ("2.5HD Fusion — Sculpted Pixel Diorama").
 *
 * Scope locks:
 * - Optional outline-safe, eye-safe, highlight-protected ambient grounding
 *   (active ONLY when passed with `strength > 0.004`; zero impact on Baseline/Steel-Blue).
 * - Zero facing modulation (pure projected 3D-to-screen directional vector with
 *   mirrored `dirX` compensation).
 * - Load-time cached non-outline, non-eye interior & ambient masks via WeakMap
 *   (zero per-frame `getImageData` / `putImageData` loops or allocations).
 * - Restrained masked `soft-light` + whisper `screen` (+ optional directional rim)
 *   strictly inside opaque silhouette pixels (`a >= 200`), guaranteeing zero outer
 *   halo/fringe and 100% preservation of dark plum-indigo outlines and bright cyan eyes.
 */

import {
  rgbaTuple,
  type CharacterLightingResponseConfig,
  type RgbTuple,
} from './lightingProfile';
import {
  evaluateSmoothCubicFalloff,
  evaluateTerrainLightTransmission,
  LOCAL_LIGHT_CULL_THRESHOLD,
  type EnvironmentLightSource,
  type TerrainLightOcclusionConfig,
} from './localLighting';
import {
  getSpriteSourceDimensions,
  type SpriteActionConfig,
  type SpriteAnimationState,
  type SpriteImageSource,
} from './SpriteRenderer';
import type {BattlefieldGrid} from './src/battlefield';

/** Vertical sample heights (in terrain elevation units) along Veyrath's body. */
const LOWER_BODY_Z = 0.15;
const MID_BODY_Z = 0.65;
const UPPER_BODY_Z = 1.15;

export interface CharacterLightingEvaluation {
  readonly active: boolean;
  readonly peakIrradiance: number;
  readonly lowerIrradiance: number;
  readonly midIrradiance: number;
  readonly upperIrradiance: number;
  readonly rgb: RgbTuple;
  /** Unit screen-space X direction pointing from Veyrath toward the weighted light source. */
  readonly dirScreenX: number;
  /** Unit screen-space Y direction pointing from Veyrath toward the weighted light source. */
  readonly dirScreenY: number;
  /** 0..1 horizontal directional bias; drops smoothly toward 0 directly atop a light source. */
  readonly directionalStrength: number;
}

export interface CharacterAmbientGroundingInput {
  readonly rgb: RgbTuple;
  /** Effective ambient grounding strength after elevation & local-light relief (0..1). */
  readonly strength: number;
  /** Vertical lower-body bias (0..1): top receives `(1 - bias)`, bottom receives `1.0`. */
  readonly lowerBodyBias: number;
  /** Highlight protection (0..1) keeping pale cranium & bright rim highlights crisp. */
  readonly highlightProtection: number;
}

export type CharacterWorldProjector = (
  col: number,
  row: number,
  elevation: number,
) => {x: number; y: number};

export const INACTIVE_CHARACTER_LIGHTING: CharacterLightingEvaluation = {
  active: false,
  peakIrradiance: 0,
  lowerIrradiance: 0,
  midIrradiance: 0,
  upperIrradiance: 0,
  rgb: [0, 0, 0],
  dirScreenX: 0,
  dirScreenY: 1,
  directionalStrength: 0,
};

const interiorMaskCache = new WeakMap<
  SpriteImageSource,
  HTMLCanvasElement | null
>();

const ambientMaskCache = new WeakMap<
  SpriteImageSource,
  Map<number, HTMLCanvasElement | null>
>();

/**
 * Exact replication of `spriteCleanup.ts`'s dark plum-indigo outline guard so
 * exterior outline pixels remain 100% untouched by character lighting passes.
 */
function isProtectedDarkOutline(
  r: number,
  g: number,
  b: number,
  a: number,
): boolean {
  if (a < 180) return false;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (lum <= 64 && r <= 96 && b <= 118) {
    return true;
  }
  if (lum <= 76 && r <= 102 && b - r >= 12) {
    return true;
  }
  return false;
}

/**
 * Protects Veyrath's luminous cyan eyes from being washed out or shifted by
 * local environmental light compositing.
 */
function isProtectedCyanEye(r: number, g: number, b: number): boolean {
  return g >= 140 && b >= 160 && b - r >= 60;
}

/**
 * Builds (once per loaded sprite source) and caches a pure-white alpha mask
 * `(255, 255, 255, maskAlpha)` encoding per-pixel interior lighting response:
 * - `a < 200` (transparent & semi-transparent outer edge) -> `0`
 * - Dark plum-indigo outline pixels -> `0`
 * - Bright cyan eye pixels -> `0`
 * - Deep interior shaded crevices (Rec.709 `lum < 65`) -> `115` (~0.45)
 * - Standard lit interior pixels -> `255` (1.0)
 *
 * Runs strictly once per `SpriteImageSource` via `WeakMap` and returns `null`
 * safely if canvas readback is unavailable or CORS-tainted.
 */
export function getOrBuildCharacterInteriorMask(
  source: SpriteImageSource,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (interiorMaskCache.has(source)) {
    return interiorMaskCache.get(source) ?? null;
  }

  const dims = getSpriteSourceDimensions(source);
  if (!dims || dims.width <= 0 || dims.height <= 0) {
    return null;
  }

  const w = dims.width;
  const h = dims.height;

  const readCanvas = document.createElement('canvas');
  readCanvas.width = w;
  readCanvas.height = h;
  const readCtx = readCanvas.getContext('2d', {willReadFrequently: true});
  if (!readCtx) {
    interiorMaskCache.set(source, null);
    return null;
  }

  readCtx.imageSmoothingEnabled = false;
  readCtx.drawImage(source, 0, 0, w, h);

  let srcData: Uint8ClampedArray;
  try {
    srcData = readCtx.getImageData(0, 0, w, h).data;
  } catch {
    // CORS-safe graceful fallback
    interiorMaskCache.set(source, null);
    return null;
  }

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = w;
  maskCanvas.height = h;
  const maskCtx = maskCanvas.getContext('2d');
  if (!maskCtx) {
    interiorMaskCache.set(source, null);
    return null;
  }

  maskCtx.imageSmoothingEnabled = false;
  const maskImg = maskCtx.createImageData(w, h);
  const dst = maskImg.data;
  const len = srcData.length;

  for (let i = 0; i < len; i += 4) {
    const a = srcData[i + 3];
    if (a < 200) {
      dst[i] = 0;
      dst[i + 1] = 0;
      dst[i + 2] = 0;
      dst[i + 3] = 0;
      continue;
    }

    const r = srcData[i];
    const g = srcData[i + 1];
    const b = srcData[i + 2];

    if (isProtectedDarkOutline(r, g, b, a) || isProtectedCyanEye(r, g, b)) {
      dst[i] = 0;
      dst[i + 1] = 0;
      dst[i + 2] = 0;
      dst[i + 3] = 0;
      continue;
    }

    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    dst[i] = 255;
    dst[i + 1] = 255;
    dst[i + 2] = 255;
    dst[i + 3] = lum < 65 ? 115 : 255;
  }

  maskCtx.putImageData(maskImg, 0, 0);
  interiorMaskCache.set(source, maskCanvas);
  return maskCanvas;
}

/**
 * Builds (once per loaded sprite source & quantized highlight-protection level) and
 * caches a pure-white alpha mask `(255, 255, 255, weightAlpha)` for outline-safe,
 * eye-safe, highlight-protected character ambient grounding:
 * - `a < 200` (transparent & semi-transparent outer fringe) -> `0`
 * - Dark plum-indigo outline pixels -> `0` (exact `isProtectedDarkOutline` guard)
 * - Bright cyan eye pixels -> `0` (exact `isProtectedCyanEye` guard)
 * - Pale-alabaster cranium & bright highlights (`lumNorm > 0.32`) -> smoothly protected
 *   by `highlightProtection` so Veyrath's head & collar remain crisp focal landmarks
 * - Deep interior robe crevices (`lumNorm < 0.18`) -> gently tapered so dark folds stay legible
 *
 * Zero per-frame allocations or pixel readbacks; CORS-safe graceful fallback to `null`.
 */
export function getOrBuildCharacterAmbientMask(
  source: SpriteImageSource,
  highlightProtection: number,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const clampedProtection = Number.isFinite(highlightProtection)
    ? Math.max(0, Math.min(1, highlightProtection))
    : 0;
  const cacheKey = Math.round(clampedProtection * 100);

  let perSourceMap = ambientMaskCache.get(source);
  if (perSourceMap?.has(cacheKey)) {
    return perSourceMap.get(cacheKey) ?? null;
  }

  const dims = getSpriteSourceDimensions(source);
  if (!dims || dims.width <= 0 || dims.height <= 0) {
    return null;
  }

  if (!perSourceMap) {
    perSourceMap = new Map<number, HTMLCanvasElement | null>();
    ambientMaskCache.set(source, perSourceMap);
  }

  const w = dims.width;
  const h = dims.height;

  const readCanvas = document.createElement('canvas');
  readCanvas.width = w;
  readCanvas.height = h;
  const readCtx = readCanvas.getContext('2d', {willReadFrequently: true});
  if (!readCtx) {
    perSourceMap.set(cacheKey, null);
    return null;
  }

  readCtx.imageSmoothingEnabled = false;
  readCtx.drawImage(source, 0, 0, w, h);

  let srcData: Uint8ClampedArray;
  try {
    srcData = readCtx.getImageData(0, 0, w, h).data;
  } catch {
    perSourceMap.set(cacheKey, null);
    return null;
  }

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = w;
  maskCanvas.height = h;
  const maskCtx = maskCanvas.getContext('2d');
  if (!maskCtx) {
    perSourceMap.set(cacheKey, null);
    return null;
  }

  maskCtx.imageSmoothingEnabled = false;
  const maskImg = maskCtx.createImageData(w, h);
  const dst = maskImg.data;
  const len = srcData.length;

  for (let i = 0; i < len; i += 4) {
    const a = srcData[i + 3];
    if (a < 200) {
      dst[i] = 0;
      dst[i + 1] = 0;
      dst[i + 2] = 0;
      dst[i + 3] = 0;
      continue;
    }

    const r = srcData[i];
    const g = srcData[i + 1];
    const b = srcData[i + 2];

    if (isProtectedDarkOutline(r, g, b, a) || isProtectedCyanEye(r, g, b)) {
      dst[i] = 0;
      dst[i + 1] = 0;
      dst[i + 2] = 0;
      dst[i + 3] = 0;
      continue;
    }

    const lumNorm = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    let weight = 1;
    if (lumNorm > 0.32 && clampedProtection > 0) {
      const t = Math.min(1, (lumNorm - 0.32) / 0.5);
      const smooth = t * t * (3 - 2 * t);
      weight *= 1 - clampedProtection * smooth;
    } else if (lumNorm < 0.18) {
      weight *= 0.72 + 0.28 * (lumNorm / 0.18);
    }

    dst[i] = 255;
    dst[i + 1] = 255;
    dst[i + 2] = 255;
    dst[i + 3] = Math.max(0, Math.min(255, Math.round(weight * 255)));
  }

  maskCtx.putImageData(maskImg, 0, 0);
  perSourceMap.set(cacheKey, maskCanvas);
  return maskCanvas;
}

/**
 * Evaluates continuous 3D multi-sample local irradiance on Veyrath's live
 * interpolated position `(visualCol, visualRow, visualElev)` across three body
 * heights (lower hem `0.15`, mid torso `0.65`, upper cranium `1.15`) against
 * all active `EnvironmentLightSource` entries.
 *
 * Computes the projected screen-space light direction vector without any facing
 * modulation, and smoothly fades `directionalStrength` to `0` directly atop a
 * light source (`horizontalGridDist < 0.65`) to eliminate origin direction flips.
 */
export function evaluateCharacterLocalLighting(
  visualCol: number,
  visualRow: number,
  visualElev: number,
  lights: readonly EnvironmentLightSource[],
  projectWorld: CharacterWorldProjector,
  grid?: BattlefieldGrid,
  occlusionConfig?: TerrainLightOcclusionConfig,
): CharacterLightingEvaluation {
  if (lights.length === 0) {
    return INACTIVE_CHARACTER_LIGHTING;
  }

  let lowerTotal = 0;
  let midTotal = 0;
  let upperTotal = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let sumW = 0;
  let accDirX = 0;
  let accDirY = 0;

  const bodyPt = projectWorld(visualCol, visualRow, visualElev + MID_BODY_Z);
  const excludeTile =
    grid && occlusionConfig
      ? {col: Math.round(visualCol), row: Math.round(visualRow)}
      : undefined;

  for (let i = 0; i < lights.length; i++) {
    const light = lights[i];
    if (light.radius <= 0 || light.intensity <= 0) continue;

    const dx = visualCol - light.col;
    const dy = visualRow - light.row;
    const lz = light.elevation + light.heightOffset;
    const zWeight = light.zFalloffWeight;
    const invRadius = 1 / light.radius;

    const dzLower = (visualElev + LOWER_BODY_Z - lz) * zWeight;
    const dzMid = (visualElev + MID_BODY_Z - lz) * zWeight;
    const dzUpper = (visualElev + UPPER_BODY_Z - lz) * zWeight;

    let lowerIrr =
      light.intensity *
      evaluateSmoothCubicFalloff(Math.hypot(dx, dy, dzLower) * invRadius);
    let midIrr =
      light.intensity *
      evaluateSmoothCubicFalloff(Math.hypot(dx, dy, dzMid) * invRadius);
    let upperIrr =
      light.intensity *
      evaluateSmoothCubicFalloff(Math.hypot(dx, dy, dzUpper) * invRadius);

    if (grid && occlusionConfig) {
      if (lowerIrr > 0) {
        lowerIrr *= evaluateTerrainLightTransmission(
          grid,
          light.col,
          light.row,
          lz,
          visualCol,
          visualRow,
          visualElev + LOWER_BODY_Z,
          occlusionConfig,
          excludeTile,
        );
      }
      if (midIrr > 0) {
        midIrr *= evaluateTerrainLightTransmission(
          grid,
          light.col,
          light.row,
          lz,
          visualCol,
          visualRow,
          visualElev + MID_BODY_Z,
          occlusionConfig,
          excludeTile,
        );
      }
      if (upperIrr > 0) {
        upperIrr *= evaluateTerrainLightTransmission(
          grid,
          light.col,
          light.row,
          lz,
          visualCol,
          visualRow,
          visualElev + UPPER_BODY_Z,
          occlusionConfig,
          excludeTile,
        );
      }
    }

    const lightPeak = Math.max(lowerIrr, midIrr, upperIrr);
    if (lightPeak <= 0) continue;

    lowerTotal += lowerIrr;
    midTotal += midIrr;
    upperTotal += upperIrr;
    sumR += light.rgb[0] * lightPeak;
    sumG += light.rgb[1] * lightPeak;
    sumB += light.rgb[2] * lightPeak;
    sumW += lightPeak;

    const lightPt = projectWorld(light.col, light.row, lz);
    const vx = lightPt.x - bodyPt.x;
    const vy = lightPt.y - bodyPt.y;
    const vLen = Math.hypot(vx, vy);
    const horizontalGridDist = Math.hypot(dx, dy);
    const lightDirStrength = Math.min(1, horizontalGridDist / 0.65);

    if (Number.isFinite(vLen) && vLen > 1e-4) {
      accDirX += (vx / vLen) * lightPeak * lightDirStrength;
      accDirY += (vy / vLen) * lightPeak * lightDirStrength;
    }
  }

  const peakIrradiance = Math.max(lowerTotal, midTotal, upperTotal);
  if (peakIrradiance < LOCAL_LIGHT_CULL_THRESHOLD || sumW <= 0) {
    return INACTIVE_CHARACTER_LIGHTING;
  }

  const dirLen = Math.hypot(accDirX, accDirY);
  let dirScreenX = 0;
  let dirScreenY = 1;
  let directionalStrength = 0;
  if (Number.isFinite(dirLen) && dirLen > 1e-4) {
    dirScreenX = accDirX / dirLen;
    dirScreenY = accDirY / dirLen;
    directionalStrength = Math.max(0, Math.min(1, dirLen / sumW));
  }

  return {
    active: true,
    peakIrradiance,
    lowerIrradiance: lowerTotal,
    midIrradiance: midTotal,
    upperIrradiance: upperTotal,
    rgb: [
      Math.round(sumR / sumW),
      Math.round(sumG / sumW),
      Math.round(sumB / sumW),
    ],
    dirScreenX,
    dirScreenY,
    directionalStrength,
  };
}

function resolveSpriteSourceFrameRect(
  sourceWidth: number,
  sourceHeight: number,
  config: SpriteActionConfig,
  state: SpriteAnimationState,
): {sx: number; sy: number; sw: number; sh: number} {
  let frameIdx = state.currentFrame;
  if (config.frameSequence && config.frameSequence.length > 0) {
    const seqLen = config.frameSequence.length;
    const wrapped = ((state.currentFrame % seqLen) + seqLen) % seqLen;
    frameIdx = config.frameSequence[wrapped];
  }

  if (
    config.gridCols &&
    config.gridCols > 0 &&
    config.gridRows &&
    config.gridRows > 0
  ) {
    const sw = sourceWidth / config.gridCols;
    const sh = sourceHeight / config.gridRows;
    const col = frameIdx % config.gridCols;
    const row = Math.floor(frameIdx / config.gridCols);
    return {sx: col * sw, sy: row * sh, sw, sh};
  }

  if (config.stripSlices && config.stripSlices > 0) {
    const sw = sourceWidth / config.stripSlices;
    const sh = sourceHeight;
    return {sx: frameIdx * sw, sy: 0, sw, sh};
  }

  const safeFrameW = Math.max(1, config.frameWidth);
  const safeFrameH = Math.max(1, config.frameHeight);
  const framesPerRow = Math.max(1, Math.floor(sourceWidth / safeFrameW));
  return {
    sx: (frameIdx % framesPerRow) * safeFrameW,
    sy: Math.floor(frameIdx / framesPerRow) * safeFrameH,
    sw: safeFrameW,
    sh: safeFrameH,
  };
}

/**
 * Stateful tiny reusable scratch-canvas compositor owned by `IsoPreviewEngine`.
 * Allocates two small offscreen canvases lazily (resized ONLY when `destW`/`destH`
 * changes, typically ~52×92 px) and performs masked `soft-light` + whisper `screen`
 * compositing with zero per-frame allocations or pixel readbacks.
 */
export class CharacterLightingCompositor {
  private spriteScratch: HTMLCanvasElement | null = null;
  private spriteCtx: CanvasRenderingContext2D | null = null;
  private lightScratch: HTMLCanvasElement | null = null;
  private lightCtx: CanvasRenderingContext2D | null = null;

  private ensureScratchCanvases(
    width: number,
    height: number,
  ): {
    spriteCanvas: HTMLCanvasElement;
    spriteCtx: CanvasRenderingContext2D;
    lightCanvas: HTMLCanvasElement;
    lightCtx: CanvasRenderingContext2D;
  } | null {
    if (typeof document === 'undefined') return null;

    if (!this.spriteScratch) {
      this.spriteScratch = document.createElement('canvas');
      this.spriteCtx = this.spriteScratch.getContext('2d');
    }
    if (!this.lightScratch) {
      this.lightScratch = document.createElement('canvas');
      this.lightCtx = this.lightScratch.getContext('2d');
    }

    if (
      !this.spriteScratch ||
      !this.spriteCtx ||
      !this.lightScratch ||
      !this.lightCtx
    ) {
      return null;
    }

    if (
      this.spriteScratch.width !== width ||
      this.spriteScratch.height !== height
    ) {
      this.spriteScratch.width = width;
      this.spriteScratch.height = height;
    }
    if (
      this.lightScratch.width !== width ||
      this.lightScratch.height !== height
    ) {
      this.lightScratch.width = width;
      this.lightScratch.height = height;
    }

    return {
      spriteCanvas: this.spriteScratch,
      spriteCtx: this.spriteCtx,
      lightCanvas: this.lightScratch,
      lightCtx: this.lightCtx,
    };
  }

  public renderLitSpriteToCanvas(
    source: SpriteImageSource,
    sheetConfig: SpriteActionConfig,
    animState: SpriteAnimationState,
    destW: number,
    destH: number,
    mirrored: boolean,
    evaluation: CharacterLightingEvaluation,
    response: CharacterLightingResponseConfig,
    ambientGrounding?: CharacterAmbientGroundingInput,
  ): HTMLCanvasElement | null {
    const hasLocalLight = evaluation.active && response.supported;
    const hasAmbientGrounding =
      ambientGrounding !== undefined && ambientGrounding.strength > 0.004;
    if (!hasLocalLight && !hasAmbientGrounding) {
      return null;
    }

    const dims = getSpriteSourceDimensions(source);
    if (!dims || dims.width <= 0 || dims.height <= 0) {
      return null;
    }

    const maskCanvasSrc = hasLocalLight
      ? getOrBuildCharacterInteriorMask(source)
      : null;
    const ambientMaskSrc = hasAmbientGrounding
      ? getOrBuildCharacterAmbientMask(
          source,
          ambientGrounding.highlightProtection,
        )
      : null;

    if (!maskCanvasSrc && !ambientMaskSrc) {
      return null;
    }

    const w = Math.max(1, Math.round(destW));
    const h = Math.max(1, Math.round(destH));
    const scratch = this.ensureScratchCanvases(w, h);
    if (!scratch) {
      return null;
    }

    const {spriteCanvas, spriteCtx, lightCanvas, lightCtx} = scratch;
    const {sx, sy, sw, sh} = resolveSpriteSourceFrameRect(
      dims.width,
      dims.height,
      sheetConfig,
      animState,
    );

    // 1. Base sprite frame blit onto spriteScratch
    spriteCtx.globalCompositeOperation = 'source-over';
    spriteCtx.clearRect(0, 0, w, h);
    spriteCtx.imageSmoothingEnabled = false;
    spriteCtx.drawImage(source, sx, sy, sw, sh, 0, 0, w, h);

    // 2. Optional outline-safe, eye-safe, highlight-protected ambient grounding pass
    //    Runs BEFORE Stage 2 local light so lower robes ground naturally into dark
    //    unlit recesses while pale cranium & cyan eyes remain crisp focal landmarks.
    if (hasAmbientGrounding && ambientMaskSrc && ambientGrounding) {
      const safeStrength = Math.max(0, Math.min(0.85, ambientGrounding.strength));
      const safeBias = Math.max(0, Math.min(0.95, ambientGrounding.lowerBodyBias));
      const topAlpha = safeStrength * (1 - safeBias);
      const botAlpha = safeStrength;

      if (botAlpha > 0.004 && Number.isFinite(h) && h > 0) {
        lightCtx.globalCompositeOperation = 'source-over';
        lightCtx.clearRect(0, 0, w, h);
        lightCtx.imageSmoothingEnabled = false;
        lightCtx.drawImage(ambientMaskSrc, sx, sy, sw, sh, 0, 0, w, h);

        lightCtx.globalCompositeOperation = 'source-in';
        const ambGrad = lightCtx.createLinearGradient(0, 0, 0, h);
        ambGrad.addColorStop(0, rgbaTuple(ambientGrounding.rgb, topAlpha));
        ambGrad.addColorStop(1, rgbaTuple(ambientGrounding.rgb, botAlpha));
        lightCtx.fillStyle = ambGrad;
        lightCtx.fillRect(0, 0, w, h);

        spriteCtx.globalCompositeOperation = 'source-atop';
        spriteCtx.imageSmoothingEnabled = false;
        spriteCtx.drawImage(lightCanvas, 0, 0);
      }
    }

    // 3. Stage 2 directional local illumination passes (masked soft-light + screen + optional rim)
    if (hasLocalLight && maskCanvasSrc) {
      const localDirX =
        (mirrored ? -evaluation.dirScreenX : evaluation.dirScreenX) *
        evaluation.directionalStrength;
      const vertDenom = Math.max(
        0.001,
        evaluation.lowerIrradiance + evaluation.upperIrradiance,
      );
      const vertBias =
        (evaluation.lowerIrradiance - evaluation.upperIrradiance) / vertDenom;

      let litX = (0.5 + 0.52 * localDirX) * w;
      let litY = (0.52 + 0.34 * vertBias) * h;
      let darkX = (0.5 - 0.55 * localDirX) * w;
      let darkY = (0.52 - 0.38 * vertBias) * h;

      if (
        !Number.isFinite(litX) ||
        !Number.isFinite(litY) ||
        !Number.isFinite(darkX) ||
        !Number.isFinite(darkY) ||
        Math.hypot(litX - darkX, litY - darkY) < 2
      ) {
        litX = w * 0.5;
        darkX = w * 0.5;
        if (vertBias >= 0) {
          litY = h * 0.88;
          darkY = h * 0.08;
        } else {
          litY = h * 0.08;
          darkY = h * 0.88;
        }
      }

      const minEndRatio = Math.min(
        1,
        Math.min(evaluation.lowerIrradiance, evaluation.upperIrradiance) /
          Math.max(0.001, evaluation.peakIrradiance),
      );
      const softMax = Math.min(
        response.maxSoftLightAlpha,
        evaluation.peakIrradiance * response.localSoftLightGain,
      );
      const softMin =
        softMax * (1 - 0.82 * evaluation.directionalStrength) * minEndRatio;

      const screenMax = Math.min(
        response.maxScreenLiftAlpha,
        evaluation.peakIrradiance * response.localScreenLiftGain,
      );
      const screenMin =
        screenMax * (1 - 0.88 * evaluation.directionalStrength) * minEndRatio;

      // 3A. Masked soft-light pass
      if (softMax >= 0.002) {
        lightCtx.globalCompositeOperation = 'source-over';
        lightCtx.clearRect(0, 0, w, h);
        lightCtx.imageSmoothingEnabled = false;
        lightCtx.drawImage(maskCanvasSrc, sx, sy, sw, sh, 0, 0, w, h);

        lightCtx.globalCompositeOperation = 'source-in';
        const softGrad = lightCtx.createLinearGradient(litX, litY, darkX, darkY);
        softGrad.addColorStop(0, rgbaTuple(evaluation.rgb, softMax));
        softGrad.addColorStop(1, rgbaTuple(evaluation.rgb, softMin));
        lightCtx.fillStyle = softGrad;
        lightCtx.fillRect(0, 0, w, h);

        spriteCtx.globalCompositeOperation = 'soft-light';
        spriteCtx.imageSmoothingEnabled = false;
        spriteCtx.drawImage(lightCanvas, 0, 0);
      }

      // 3B. Masked whisper screen-lift pass
      if (screenMax >= 0.004) {
        lightCtx.globalCompositeOperation = 'source-over';
        lightCtx.clearRect(0, 0, w, h);
        lightCtx.imageSmoothingEnabled = false;
        lightCtx.drawImage(maskCanvasSrc, sx, sy, sw, sh, 0, 0, w, h);

        lightCtx.globalCompositeOperation = 'source-in';
        const screenGrad = lightCtx.createLinearGradient(
          litX,
          litY,
          darkX,
          darkY,
        );
        screenGrad.addColorStop(0, rgbaTuple(evaluation.rgb, screenMax));
        screenGrad.addColorStop(1, rgbaTuple(evaluation.rgb, screenMin));
        lightCtx.fillStyle = screenGrad;
        lightCtx.fillRect(0, 0, w, h);

        spriteCtx.globalCompositeOperation = 'screen';
        spriteCtx.imageSmoothingEnabled = false;
        spriteCtx.drawImage(lightCanvas, 0, 0);
      }

      // 3C. Optional restrained directional rim catchlight on light-facing silhouette side
      const rimCap = response.rimLightAlpha ?? 0;
      if (rimCap > 0.002 && evaluation.directionalStrength > 0.05) {
        const rimAlpha =
          Math.min(rimCap, (evaluation.peakIrradiance / 0.25) * rimCap) *
          evaluation.directionalStrength;
        const rimEndX = litX + (darkX - litX) * 0.42;
        const rimEndY = litY + (darkY - litY) * 0.42;
        if (
          rimAlpha >= 0.004 &&
          Number.isFinite(rimEndX) &&
          Number.isFinite(rimEndY) &&
          Math.hypot(rimEndX - litX, rimEndY - litY) >= 1
        ) {
          lightCtx.globalCompositeOperation = 'source-over';
          lightCtx.clearRect(0, 0, w, h);
          lightCtx.imageSmoothingEnabled = false;
          lightCtx.drawImage(maskCanvasSrc, sx, sy, sw, sh, 0, 0, w, h);

          lightCtx.globalCompositeOperation = 'source-in';
          const rimGrad = lightCtx.createLinearGradient(
            litX,
            litY,
            rimEndX,
            rimEndY,
          );
          rimGrad.addColorStop(0, rgbaTuple(evaluation.rgb, rimAlpha));
          rimGrad.addColorStop(0.55, rgbaTuple(evaluation.rgb, rimAlpha * 0.28));
          rimGrad.addColorStop(1, rgbaTuple(evaluation.rgb, 0));
          lightCtx.fillStyle = rimGrad;
          lightCtx.fillRect(0, 0, w, h);

          spriteCtx.globalCompositeOperation = 'screen';
          spriteCtx.imageSmoothingEnabled = false;
          spriteCtx.drawImage(lightCanvas, 0, 0);
        }
      }
    }

    // Always restore composite modes cleanly
    lightCtx.globalCompositeOperation = 'source-over';
    spriteCtx.globalCompositeOperation = 'source-over';
    return spriteCanvas;
  }
}
