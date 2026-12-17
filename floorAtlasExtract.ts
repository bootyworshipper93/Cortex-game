/**
 * Isolated Four-Tile Cavern Floor Atlas Extraction & Geological Distribution Helper
 *
 * Non-destructively processes `assets/images/new_asset_1797320614109.png` (962 × 740,
 * 2 × 2 atlas of isometric diamond cavern floor tiles) once at load time:
 * 1. Isolates the four fixed 2 × 2 quadrants (`tl`, `tr`, `bl`, `br`).
 * 2. Runs a conservative border-seeded 4-connected BFS to remove exterior purple/magenta
 *    chroma-key fringe without ever touching genuine slate or teal stone interior pixels.
 * 3. Independently detects each cleaned diamond's actual opaque boundaries.
 * 4. Performs pixel-preserving nearest-neighbor inverse-affine diamond-to-square
 *    un-shearing (`256 × 256`) matching `IsoPreviewEngine.ts`'s `verts[0..3]` orientation,
 *    with a minimal safety inset (~1.5 px) and inward fallback guard so every output
 *    texel is 100% opaque, crisp, and fringe-free.
 * 5. Deterministically assigns the 4 variants across a `BattlefieldGrid` (read-only)
 *    using weighted geological clustering (`TL: 45–50%`, `BL: 20–25%`, `TR: 15–20%`,
 *    `BR: 10–15%`).
 */

import {
  applyCharcoalCavernGradeToRgba,
  CHARCOAL_FLOOR_TILE_POTENTIAL_GRADE,
  CHARCOAL_STEEL_BLUE_FLOOR_GRADE,
  FLOOR_TILE_POTENTIAL_MATERIAL_GRADE,
  STEEL_BLUE_BALANCED_MATERIAL_GRADE,
  STEEL_BLUE_MUTED_MATERIAL_GRADE,
  type CharcoalCavernMaterialGradeConfig,
  type FloorTilePotentialMaterialGradeConfig,
  type SteelBlueMaterialGradeConfig,
} from './constants';
import type {BattlefieldGrid} from './src/battlefield';

export type FourTileAtlasVariantId = 'tl' | 'tr' | 'bl' | 'br';

export interface ExtractedAtlasTile {
  readonly id: FourTileAtlasVariantId;
  readonly label: string;
  readonly canvas: HTMLCanvasElement;
  readonly quadrantBounds: {
    sx: number;
    sy: number;
    sw: number;
    sh: number;
  };
  readonly detectedDiamondBounds: {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    width: number;
    height: number;
  };
  readonly fringePixelsCleared: number;
  readonly fallbackInwardSamples: number;
}

export interface ExtractedFourTileAtlas {
  readonly tiles: Record<FourTileAtlasVariantId, ExtractedAtlasTile>;
  readonly sourceWidth: number;
  readonly sourceHeight: number;
  readonly squareSize: number;
}

export interface AtlasDistributionSummary {
  total: number;
  counts: Record<FourTileAtlasVariantId, number>;
  percentages: Record<FourTileAtlasVariantId, number>;
}

export interface ExtractAtlasOptions {
  readonly squareSize?: number;
  readonly protectDarkVioletStone?: boolean;
  readonly maxOpaqueDepth?: number;
  readonly variantLabels?: Readonly<Record<FourTileAtlasVariantId, string>>;
}

const DEFAULT_SQUARE_SIZE = 256;
const MIN_OPAQUE_ALPHA = 245;
const STEEL_BLUE_MIN_OPAQUE_ALPHA = 240;
const STEEL_BLUE_MAX_OPAQUE_DEPTH = 5;
const SAFETY_INSET_PX = 1.5;
const MAX_INWARD_FALLBACK_STEPS = 10;

const VARIANT_LABELS: Readonly<Record<FourTileAtlasVariantId, string>> = {
  tl: 'Fractured Slate Bedrock',
  tr: 'Softened Fractured Stone',
  bl: 'Worn Rough Stone',
  br: 'Damp Mineral Stone',
};

const STEEL_BLUE_VARIANT_LABELS: Readonly<Record<FourTileAtlasVariantId, string>> =
  {
    tl: 'Worn Cavern Slate',
    tr: 'Fractured Cavern Slate',
    bl: 'Rough Cavern Stone',
    br: 'Damp Mineral Cavern Slate',
  };

const atlasCache = new WeakMap<
  HTMLImageElement,
  Map<number, ExtractedFourTileAtlas>
>();

const steelBlueAtlasCache = new WeakMap<
  HTMLImageElement,
  Map<number, ExtractedFourTileAtlas>
>();

const steelBlueBalancedAtlasCache = new WeakMap<
  HTMLImageElement,
  Map<number, ExtractedFourTileAtlas>
>();

const steelBlueMutedAtlasCache = new WeakMap<
  HTMLImageElement,
  Map<number, ExtractedFourTileAtlas>
>();

const floorTilePotentialAtlasCache = new WeakMap<
  HTMLImageElement,
  Map<number, ExtractedFourTileAtlas>
>();

const steelBlueCharcoalAtlasCache = new WeakMap<
  HTMLImageElement,
  Map<number, ExtractedFourTileAtlas>
>();

const floorTilePotentialCharcoalAtlasCache = new WeakMap<
  HTMLImageElement,
  Map<number, ExtractedFourTileAtlas>
>();

/**
 * Conservatively identifies exterior transparent or purple/magenta chroma-key fringe
 * pixels while never misclassifying genuine cool blue-slate, dark charcoal, or muted
 * teal-verdigris cavern stone.
 */
function isExteriorMagentaFringe(
  r: number,
  g: number,
  b: number,
  a: number,
): boolean {
  if (a === 0) return true;
  if (a < MIN_OPAQUE_ALPHA) {
    return a <= 28 || Math.min(r, b) - g >= 10;
  }
  return (
    r - g >= 16 &&
    b - g >= 20 &&
    Math.min(r, b) - g >= 16 &&
    (r + b) * 0.5 - g >= 22
  );
}

function isCleanOpaqueStonePixel(
  r: number,
  g: number,
  b: number,
  a: number,
): boolean {
  if (a < MIN_OPAQUE_ALPHA) return false;
  return !isExteriorMagentaFringe(r, g, b, a);
}

/**
 * Layer 1 Safeguard (BR Dark Indigo-Violet Stone Barrier):
 * Any opaque/near-opaque pixel (`a >= 240`) that is dark (`luminance <= 82`) OR clearly
 * blue-dominant indigo (`b - r >= 18 && g >= 22`) is strictly protected as genuine stone
 * detail and can NEVER be classified as exterior magenta fringe.
 */
function isProtectedDarkVioletStone(
  r: number,
  g: number,
  b: number,
  a: number,
): boolean {
  if (a < STEEL_BLUE_MIN_OPAQUE_ALPHA) return false;
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance <= 82 || (b - r >= 18 && g >= 22);
}

/**
 * Layer 2 Safeguard (Bright Chroma-Key Magenta Classification):
 * Clears ONLY transparent air (`a === 0`), semi-transparent haze (`0 < a < 240` with
 * magenta excess or faint alpha `a <= 28`), or unmistakable bright chroma-key magenta
 * (`a >= 240`, NOT protected dark stone, `luminance > 82`, `r >= 100`, `b >= 100`,
 * `min(r, b) - g >= 24`, `(r + b) * 0.5 - g >= 30`, `|r - b| <= 65`).
 */
function isSteelBlueExteriorMagentaFringe(
  r: number,
  g: number,
  b: number,
  a: number,
): boolean {
  if (a === 0) return true;
  if (a < STEEL_BLUE_MIN_OPAQUE_ALPHA) {
    return a <= 28 || Math.min(r, b) - g >= 10;
  }
  if (isProtectedDarkVioletStone(r, g, b, a)) return false;
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return (
    luminance > 82 &&
    r >= 100 &&
    b >= 100 &&
    Math.min(r, b) - g >= 24 &&
    (r + b) * 0.5 - g >= 30 &&
    Math.abs(r - b) <= 65
  );
}

function isSteelBlueCleanOpaqueStonePixel(
  r: number,
  g: number,
  b: number,
  a: number,
): boolean {
  if (a < STEEL_BLUE_MIN_OPAQUE_ALPHA) return false;
  if (isProtectedDarkVioletStone(r, g, b, a)) return true;
  return !isSteelBlueExteriorMagentaFringe(r, g, b, a);
}

/**
 * Extracts, cleans, and inverse-affine un-shears a single quadrant from a 2 × 2
 * cavern floor diamond atlas into an opaque `squareSize × squareSize` canvas.
 */
function extractSingleQuadrantTile(
  img: HTMLImageElement,
  id: FourTileAtlasVariantId,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  squareSize: number,
  options?: ExtractAtlasOptions,
): ExtractedAtlasTile | null {
  if (sw < 32 || sh < 16) return null;

  const protectDarkViolet = Boolean(options?.protectDarkVioletStone);
  const maxOpaqueDepth = Math.max(
    1,
    Math.round(options?.maxOpaqueDepth ?? STEEL_BLUE_MAX_OPAQUE_DEPTH),
  );
  const minOpaqueAlpha = protectDarkViolet
    ? STEEL_BLUE_MIN_OPAQUE_ALPHA
    : MIN_OPAQUE_ALPHA;
  const checkCleanStone = protectDarkViolet
    ? isSteelBlueCleanOpaqueStonePixel
    : isCleanOpaqueStonePixel;
  const labels = options?.variantLabels ?? VARIANT_LABELS;

  const quadCanvas = document.createElement('canvas');
  quadCanvas.width = sw;
  quadCanvas.height = sh;
  const quadCtx = quadCanvas.getContext('2d');
  if (!quadCtx) return null;

  quadCtx.imageSmoothingEnabled = false;
  quadCtx.clearRect(0, 0, sw, sh);
  quadCtx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

  let quadImgData: ImageData;
  try {
    quadImgData = quadCtx.getImageData(0, 0, sw, sh);
  } catch {
    // CORS-safe abort: caller falls back cleanly without throwing
    return null;
  }

  const data = quadImgData.data;
  const pixelCount = sw * sh;
  let fringePixelsCleared = 0;

  if (protectDarkViolet) {
    // Layer 3 Safeguard (Shallow Exterior Rim Depth Cap):
    // Stage 1 floods all border-connected transparent (`a === 0`) exterior air at depth 0.
    // Stage 2 steps outward across fringe pixels in strict Manhattan order, capping opaque
    // fringe clearing strictly within `<= maxOpaqueDepth` (5 px) of transparent exterior air
    // so BFS can never tunnel inward along BR's dark indigo-violet stone crevices.
    const visited = new Uint8Array(pixelCount);
    const opaqueDepth = new Int16Array(pixelCount);
    const airQueue = new Int32Array(pixelCount);
    const rimQueue = new Int32Array(pixelCount);
    let airHead = 0;
    let airTail = 0;
    let rimHead = 0;
    let rimTail = 0;

    const seedBorderPixel = (x: number, y: number): void => {
      const idx = y * sw + x;
      if (visited[idx]) return;
      const off = idx * 4;
      const a = data[off + 3];
      if (a === 0) {
        visited[idx] = 1;
        opaqueDepth[idx] = 0;
        airQueue[airTail++] = idx;
      } else if (
        isSteelBlueExteriorMagentaFringe(
          data[off],
          data[off + 1],
          data[off + 2],
          a,
        )
      ) {
        const nextDepth = a >= STEEL_BLUE_MIN_OPAQUE_ALPHA ? 1 : 0;
        if (nextDepth <= maxOpaqueDepth) {
          visited[idx] = 1;
          opaqueDepth[idx] = nextDepth;
          rimQueue[rimTail++] = idx;
        }
      }
    };

    for (let x = 0; x < sw; x++) {
      seedBorderPixel(x, 0);
      seedBorderPixel(x, sh - 1);
    }
    for (let y = 1; y < sh - 1; y++) {
      seedBorderPixel(0, y);
      seedBorderPixel(sw - 1, y);
    }

    const inspectFromAir = (nx: number, ny: number): void => {
      const nIdx = ny * sw + nx;
      if (visited[nIdx]) return;
      const nOff = nIdx * 4;
      const na = data[nOff + 3];
      if (na === 0) {
        visited[nIdx] = 1;
        opaqueDepth[nIdx] = 0;
        airQueue[airTail++] = nIdx;
      } else if (
        isSteelBlueExteriorMagentaFringe(
          data[nOff],
          data[nOff + 1],
          data[nOff + 2],
          na,
        )
      ) {
        const nextDepth = na >= STEEL_BLUE_MIN_OPAQUE_ALPHA ? 1 : 0;
        if (nextDepth <= maxOpaqueDepth) {
          visited[nIdx] = 1;
          opaqueDepth[nIdx] = nextDepth;
          rimQueue[rimTail++] = nIdx;
        }
      }
    };

    // Stage 1: Flood border-connected transparent air (depth = 0)
    while (airHead < airTail) {
      const idx = airQueue[airHead++];
      const x = idx % sw;
      const y = (idx - x) / sw;
      if (x > 0) inspectFromAir(x - 1, y);
      if (x + 1 < sw) inspectFromAir(x + 1, y);
      if (y > 0) inspectFromAir(x, y - 1);
      if (y + 1 < sh) inspectFromAir(x, y + 1);
    }

    // Stage 2: Shallow exterior rim cleanup strictly capped at `<= maxOpaqueDepth`
    const inspectFromRim = (nx: number, ny: number, curDepth: number): void => {
      const nIdx = ny * sw + nx;
      if (visited[nIdx]) return;
      const nOff = nIdx * 4;
      const na = data[nOff + 3];
      if (na === 0) return;
      if (
        !isSteelBlueExteriorMagentaFringe(
          data[nOff],
          data[nOff + 1],
          data[nOff + 2],
          na,
        )
      ) {
        return;
      }
      const nextDepth = curDepth + 1;
      if (nextDepth > maxOpaqueDepth) return;
      visited[nIdx] = 1;
      opaqueDepth[nIdx] = nextDepth;
      rimQueue[rimTail++] = nIdx;
    };

    while (rimHead < rimTail) {
      const idx = rimQueue[rimHead++];
      const curDepth = opaqueDepth[idx];
      const off = idx * 4;
      if (data[off + 3] > 0) {
        fringePixelsCleared += 1;
        data[off] = 0;
        data[off + 1] = 0;
        data[off + 2] = 0;
        data[off + 3] = 0;
      }
      if (curDepth >= maxOpaqueDepth) continue;

      const x = idx % sw;
      const y = (idx - x) / sw;
      if (x > 0) inspectFromRim(x - 1, y, curDepth);
      if (x + 1 < sw) inspectFromRim(x + 1, y, curDepth);
      if (y > 0) inspectFromRim(x, y - 1, curDepth);
      if (y + 1 < sh) inspectFromRim(x, y + 1, curDepth);
    }
  } else {
    const visited = new Uint8Array(pixelCount);
    const queue = new Int32Array(pixelCount);
    let qHead = 0;
    let qTail = 0;

    const tryEnqueue = (x: number, y: number): void => {
      const idx = y * sw + x;
      if (visited[idx]) return;
      const off = idx * 4;
      if (
        isExteriorMagentaFringe(
          data[off],
          data[off + 1],
          data[off + 2],
          data[off + 3],
        )
      ) {
        visited[idx] = 1;
        queue[qTail++] = idx;
      }
    };

    // Seed border-connected 4-neighbor BFS from all four quadrant perimeter edges
    for (let x = 0; x < sw; x++) {
      tryEnqueue(x, 0);
      tryEnqueue(x, sh - 1);
    }
    for (let y = 1; y < sh - 1; y++) {
      tryEnqueue(0, y);
      tryEnqueue(sw - 1, y);
    }

    while (qHead < qTail) {
      const idx = queue[qHead++];
      const off = idx * 4;
      if (data[off + 3] > 0) {
        fringePixelsCleared += 1;
        data[off] = 0;
        data[off + 1] = 0;
        data[off + 2] = 0;
        data[off + 3] = 0;
      }

      const x = idx % sw;
      const y = (idx - x) / sw;
      if (x > 0) tryEnqueue(x - 1, y);
      if (x + 1 < sw) tryEnqueue(x + 1, y);
      if (y > 0) tryEnqueue(x, y - 1);
      if (y + 1 < sh) tryEnqueue(x, y + 1);
    }
  }

  // Independently detect cleaned diamond opaque bounding box inside this quadrant
  let minX = sw;
  let minY = sh;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < sh; y++) {
    const rowOff = y * sw;
    for (let x = 0; x < sw; x++) {
      const off = (rowOff + x) * 4;
      if (
        checkCleanStone(
          data[off],
          data[off + 1],
          data[off + 2],
          data[off + 3],
        )
      ) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const detectedW = maxX - minX + 1;
  const detectedH = maxY - minY + 1;
  if (maxX < minX || maxY < minY || detectedW < 32 || detectedH < 16) {
    return null;
  }

  // Detected diamond vertices matching IsoPreviewEngine's 0-deg verts[0..3]:
  //   verts[0] = Top (cx, minY)
  //   verts[1] = Right (maxX, cy)   -> u axis (Top -> Right)
  //   verts[3] = Left (minX, cy)    -> v axis (Top -> Left)
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const topX = cx;
  const topY = minY;
  const rightX = maxX;
  const rightY = cy;
  const leftX = minX;
  const leftY = cy;

  const halfDx = Math.max(1, (maxX - minX) * 0.5);
  const halfDy = Math.max(1, (maxY - minY) * 0.5);
  const epsU = Math.min(0.03, SAFETY_INSET_PX / halfDx);
  const epsV = Math.min(0.03, SAFETY_INSET_PX / halfDy);
  const spanU = 1 - 2 * epsU;
  const spanV = 1 - 2 * epsV;

  const uVecX = rightX - topX;
  const uVecY = rightY - topY;
  const vVecX = leftX - topX;
  const vVecY = leftY - topY;

  const centerSampleX = Math.max(0, Math.min(sw - 1, Math.round(cx)));
  const centerSampleY = Math.max(0, Math.min(sh - 1, Math.round(cy)));
  const centerOff = (centerSampleY * sw + centerSampleX) * 4;
  const fallbackR =
    data[centerOff + 3] >= minOpaqueAlpha ? data[centerOff] : 34;
  const fallbackG =
    data[centerOff + 3] >= minOpaqueAlpha ? data[centerOff + 1] : 40;
  const fallbackB =
    data[centerOff + 3] >= minOpaqueAlpha ? data[centerOff + 2] : 48;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = squareSize;
  outCanvas.height = squareSize;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return null;

  const outImgData = outCtx.createImageData(squareSize, squareSize);
  const out = outImgData.data;

  let fallbackInwardSamples = 0;

  // Pixel-exact nearest-neighbor inverse-affine resampling onto [0, squareSize)^2
  for (let oy = 0; oy < squareSize; oy++) {
    const v = epsV + ((oy + 0.5) / squareSize) * spanV;
    const baseRowX = topX + v * vVecX;
    const baseRowY = topY + v * vVecY;
    const outRowOff = oy * squareSize;

    for (let ox = 0; ox < squareSize; ox++) {
      const u = epsU + ((ox + 0.5) / squareSize) * spanU;
      const srcX = baseRowX + u * uVecX;
      const srcY = baseRowY + u * uVecY;

      let sxSample = Math.max(0, Math.min(sw - 1, Math.round(srcX)));
      let sySample = Math.max(0, Math.min(sh - 1, Math.round(srcY)));
      let sOff = (sySample * sw + sxSample) * 4;
      let r = data[sOff];
      let g = data[sOff + 1];
      let b = data[sOff + 2];
      let a = data[sOff + 3];

      if (!checkCleanStone(r, g, b, a)) {
        fallbackInwardSamples += 1;
        const toCx = cx - srcX;
        const toCy = cy - srcY;
        const dist = Math.hypot(toCx, toCy);
        let found = false;
        if (dist > 0.001) {
          const stepX = toCx / dist;
          const stepY = toCy / dist;
          for (let step = 1; step <= MAX_INWARD_FALLBACK_STEPS; step++) {
            const nx = Math.max(
              0,
              Math.min(sw - 1, Math.round(srcX + stepX * step)),
            );
            const ny = Math.max(
              0,
              Math.min(sh - 1, Math.round(srcY + stepY * step)),
            );
            const nOff = (ny * sw + nx) * 4;
            const nr = data[nOff];
            const ng = data[nOff + 1];
            const nb = data[nOff + 2];
            const na = data[nOff + 3];
            if (checkCleanStone(nr, ng, nb, na)) {
              r = nr;
              g = ng;
              b = nb;
              found = true;
              break;
            }
          }
        }
        if (!found) {
          r = fallbackR;
          g = fallbackG;
          b = fallbackB;
        }
      }

      const dOff = (outRowOff + ox) * 4;
      out[dOff] = r;
      out[dOff + 1] = g;
      out[dOff + 2] = b;
      out[dOff + 3] = 255;
    }
  }

  outCtx.putImageData(outImgData, 0, 0);

  return {
    id,
    label: labels[id],
    canvas: outCanvas,
    quadrantBounds: {sx, sy, sw, sh},
    detectedDiamondBounds: {
      minX,
      minY,
      maxX,
      maxY,
      width: detectedW,
      height: detectedH,
    },
    fringePixelsCleared,
    fallbackInwardSamples,
  };
}

/**
 * Extracts and caches all four cleaned, un-sheared cavern floor tiles (`tl`, `tr`,
 * `bl`, `br`) from the loaded 2 × 2 atlas `HTMLImageElement`. Leaves the original
 * loaded `HTMLImageElement` 100% untouched.
 */
export function extractFourTileCavernAtlas(
  img: HTMLImageElement,
  squareSize = DEFAULT_SQUARE_SIZE,
): ExtractedFourTileAtlas | null {
  if (!img || !img.complete || img.naturalWidth < 64 || img.naturalHeight < 32) {
    return null;
  }

  const safeSize = Math.max(64, Math.round(squareSize));
  const perImgCache = atlasCache.get(img);
  const cached = perImgCache?.get(safeSize);
  if (cached) {
    return cached;
  }

  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const halfW = Math.floor(w / 2);
  const halfH = Math.floor(h / 2);

  const tl = extractSingleQuadrantTile(img, 'tl', 0, 0, halfW, halfH, safeSize);
  const tr = extractSingleQuadrantTile(
    img,
    'tr',
    halfW,
    0,
    w - halfW,
    halfH,
    safeSize,
  );
  const bl = extractSingleQuadrantTile(
    img,
    'bl',
    0,
    halfH,
    halfW,
    h - halfH,
    safeSize,
  );
  const br = extractSingleQuadrantTile(
    img,
    'br',
    halfW,
    halfH,
    w - halfW,
    h - halfH,
    safeSize,
  );

  if (!tl || !tr || !bl || !br) {
    return null;
  }

  const result: ExtractedFourTileAtlas = {
    tiles: {tl, tr, bl, br},
    sourceWidth: w,
    sourceHeight: h,
    squareSize: safeSize,
  };

  if (perImgCache) {
    perImgCache.set(safeSize, result);
  } else {
    atlasCache.set(img, new Map([[safeSize, result]]));
  }
  return result;
}

/**
 * Extracts and caches all four cleaned, un-sheared floor tiles (`tl`, `tr`, `bl`, `br`)
 * from the Steel-Blue Cavern Atlas (`assets/images/new_asset_1797325439615.png`,
 * `1010 × 771`) with three-layer BR dark indigo-violet stone protection and a shallow
 * `<= 5 px` exterior rim BFS cap. Leaves the source image 100% untouched.
 */
export function extractSteelBlueCavernAtlas(
  source: HTMLImageElement,
  squareSize = DEFAULT_SQUARE_SIZE,
): ExtractedFourTileAtlas | null {
  if (
    !source ||
    !source.complete ||
    source.naturalWidth < 64 ||
    source.naturalHeight < 32
  ) {
    return null;
  }

  const safeSize = Math.max(64, Math.round(squareSize));
  const perImgCache = steelBlueAtlasCache.get(source);
  const cached = perImgCache?.get(safeSize);
  if (cached) {
    return cached;
  }

  const w = source.naturalWidth;
  const h = source.naturalHeight;
  const halfW = Math.floor(w / 2);
  const halfH = Math.floor(h / 2);

  const opts: ExtractAtlasOptions = {
    squareSize: safeSize,
    protectDarkVioletStone: true,
    maxOpaqueDepth: STEEL_BLUE_MAX_OPAQUE_DEPTH,
    variantLabels: STEEL_BLUE_VARIANT_LABELS,
  };

  const tl = extractSingleQuadrantTile(
    source,
    'tl',
    0,
    0,
    halfW,
    halfH,
    safeSize,
    opts,
  );
  const tr = extractSingleQuadrantTile(
    source,
    'tr',
    halfW,
    0,
    w - halfW,
    halfH,
    safeSize,
    opts,
  );
  const bl = extractSingleQuadrantTile(
    source,
    'bl',
    0,
    halfH,
    halfW,
    h - halfH,
    safeSize,
    opts,
  );
  const br = extractSingleQuadrantTile(
    source,
    'br',
    halfW,
    halfH,
    w - halfW,
    h - halfH,
    safeSize,
    opts,
  );

  if (!tl || !tr || !bl || !br) {
    return null;
  }

  const result: ExtractedFourTileAtlas = {
    tiles: {tl, tr, bl, br},
    sourceWidth: w,
    sourceHeight: h,
    squareSize: safeSize,
  };

  if (perImgCache) {
    perImgCache.set(safeSize, result);
  } else {
    steelBlueAtlasCache.set(source, new Map([[safeSize, result]]));
  }
  return result;
}

/**
 * Applies a non-destructive Rec.709 saturation scale and shadow-preserving luminance
 * curve starting strictly from the untouched Baseline `extractSteelBlueCavernAtlas`,
 * caching each graded atlas independently per source image and square size.
 */
function applyMaterialGradeToSteelBlueAtlas(
  source: HTMLImageElement,
  grade: SteelBlueMaterialGradeConfig,
  cache: WeakMap<HTMLImageElement, Map<number, ExtractedFourTileAtlas>>,
  squareSize = DEFAULT_SQUARE_SIZE,
): ExtractedFourTileAtlas | null {
  const safeSize = Math.max(64, Math.round(squareSize));
  const perImgCache = cache.get(source);
  const cached = perImgCache?.get(safeSize);
  if (cached) {
    return cached;
  }

  const baseline = extractSteelBlueCavernAtlas(source, safeSize);
  if (!baseline) {
    return null;
  }

  const gradeVariant = (
    id: FourTileAtlasVariantId,
  ): ExtractedAtlasTile | null => {
    const baseTile = baseline.tiles[id];
    const w = baseTile.canvas.width;
    const h = baseTile.canvas.height;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = w;
    outCanvas.height = h;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return null;

    outCtx.imageSmoothingEnabled = false;
    outCtx.drawImage(baseTile.canvas, 0, 0);

    let imgData: ImageData;
    try {
      imgData = outCtx.getImageData(0, 0, w, h);
    } catch {
      return null;
    }

    const data = imgData.data;
    const sat = grade.saturationScale;
    const baseDarkGain = grade.baseDarkGain;
    const shadowBoost = grade.shadowPreserveBoost;
    const shadowExp = grade.shadowPreserveExponent;
    const highlightBoost = grade.highlightPreserveBoost;

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const lum255 = lum * 255;
      const rDesat = lum255 + (r - lum255) * sat;
      const gDesat = lum255 + (g - lum255) * sat;
      const bDesat = lum255 + (b - lum255) * sat;

      const darkGain =
        baseDarkGain +
        shadowBoost * Math.pow(1 - lum, shadowExp) +
        highlightBoost * lum * lum;

      data[i] = Math.max(0, Math.min(255, Math.round(rDesat * darkGain)));
      data[i + 1] = Math.max(0, Math.min(255, Math.round(gDesat * darkGain)));
      data[i + 2] = Math.max(0, Math.min(255, Math.round(bDesat * darkGain)));
    }

    outCtx.putImageData(imgData, 0, 0);

    return {
      ...baseTile,
      canvas: outCanvas,
    };
  };

  const tl = gradeVariant('tl');
  const tr = gradeVariant('tr');
  const bl = gradeVariant('bl');
  const br = gradeVariant('br');
  if (!tl || !tr || !bl || !br) {
    return null;
  }

  const result: ExtractedFourTileAtlas = {
    tiles: {tl, tr, bl, br},
    sourceWidth: baseline.sourceWidth,
    sourceHeight: baseline.sourceHeight,
    squareSize: baseline.squareSize,
  };

  if (perImgCache) {
    perImgCache.set(safeSize, result);
  } else {
    cache.set(source, new Map([[safeSize, result]]));
  }
  return result;
}

/**
 * Derives and caches the Balanced material midpoint variant from the extracted Baseline
 * Steel-Blue Cavern Atlas (`extractSteelBlueCavernAtlas`), retaining ~82% chroma toward
 * Rec.709 luminance with ~8.5% shadow-preserving midtone darkening and zero mutation of
 * the source image or Baseline extracted canvases.
 */
export function extractBalancedSteelBlueCavernAtlas(
  source: HTMLImageElement,
  squareSize = DEFAULT_SQUARE_SIZE,
): ExtractedFourTileAtlas | null {
  return applyMaterialGradeToSteelBlueAtlas(
    source,
    STEEL_BLUE_BALANCED_MATERIAL_GRADE,
    steelBlueBalancedAtlasCache,
    squareSize,
  );
}

/**
 * Derives and caches a muted cool-slate material adjustment variant from the extracted
 * Baseline Steel-Blue Cavern Atlas (`extractSteelBlueCavernAtlas`), pulling RGB linearly
 * toward Rec.709 luminance (`saturationScale`) and applying a shadow-preserving moderate
 * darkening curve without mutating the source image or Baseline extracted canvases.
 */
export function extractMutedSteelBlueCavernAtlas(
  source: HTMLImageElement,
  squareSize = DEFAULT_SQUARE_SIZE,
): ExtractedFourTileAtlas | null {
  return applyMaterialGradeToSteelBlueAtlas(
    source,
    STEEL_BLUE_MUTED_MATERIAL_GRADE,
    steelBlueMutedAtlasCache,
    squareSize,
  );
}

// ---------------------------------------------------------------------------
// Experiment 2B — Floor Tile Potential (`new_asset_1797351017777`, 980 × 731)
// Isolated selective exterior perimeter peel, safe quadrant diamond-to-square
// un-shear (`256 × 256`), and dedicated cool-slate tonal grade with BR teal
// seepage protection. Leaves all Steel-Blue pipelines 100% untouched.
// ---------------------------------------------------------------------------

const FLOOR_TILE_POTENTIAL_MAX_EXTERIOR_PEEL_DEPTH = 6;
const FLOOR_TILE_POTENTIAL_MAX_DARK_PEEL_DEPTH = 5;
const FLOOR_TILE_POTENTIAL_SAFETY_INSET_PX = 2.0;
const FLOOR_TILE_POTENTIAL_MIN_OPAQUE_ALPHA = 248;

const FLOOR_TILE_POTENTIAL_VARIANT_LABELS: Readonly<
  Record<FourTileAtlasVariantId, string>
> = {
  tl: 'Flagstone Cavern Slate',
  tr: 'Stratified Flow Slate',
  bl: 'Calm Worn Cavern Slate',
  br: 'Damp Seepage Cavern Slate',
};

function isPotentialWarmBrownOutline(r: number, g: number, b: number): boolean {
  return r - b >= 4 && r >= g - 2;
}

function isPotentialNearWhiteExterior(
  r: number,
  g: number,
  b: number,
  a: number,
): boolean {
  return a < 240 || (r >= 245 && g >= 245 && b >= 245);
}

/**
 * Dedicated Experiment 2B tonal grade applied in-place to an extracted `256 × 256`
 * `Floor Tile Potential` RGBA buffer:
 * - ~16% shadow-preserving midtone darkening keeping dark internal crevices crisp
 * - ~0.82 cool-slate desaturation with mild periwinkle trim toward Steel-Blue Balanced & Cliff
 * - Selective protection for BR's muted teal-cyan seepage channels so moisture stays legible
 */
function applyFloorTilePotentialGrade(
  data: Uint8ClampedArray,
  grade: FloorTilePotentialMaterialGradeConfig,
): void {
  const baseSat = grade.saturationScale;
  const seepageSat = grade.seepageSaturationScale;
  const baseDark = grade.baseDarkGain;
  const shadowBoost = grade.shadowPreserveBoost;
  const shadowExp = grade.shadowPreserveExponent;
  const highlightBoost = grade.highlightPreserveBoost;
  const shadowFloorLift = grade.shadowFloorLift;
  const rBal = grade.redBalance;
  const gBal = grade.greenBalance;
  const bBal = grade.blueBalance;
  const minGOverR = grade.seepageMinGreenOverRed;
  const minBOverR = grade.seepageMinBlueOverRed;
  const minCyanRatio = grade.seepageMinCyanRatio;
  const cyanRatioSpan = Math.max(0.05, 0.84 - minCyanRatio);
  const seepageDarkLift = grade.seepageDarkGainLift;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const lum255 = lum * 255;

    const gOverR = g - r;
    const bOverR = b - r;
    let seepageBlend = 0;
    if (gOverR >= minGOverR && bOverR >= minBOverR) {
      const cyanRatio = gOverR / Math.max(1, bOverR);
      if (cyanRatio > minCyanRatio) {
        const ratioT = Math.min(1, (cyanRatio - minCyanRatio) / cyanRatioSpan);
        const chromaT = Math.min(1, (gOverR - minGOverR) / 14);
        seepageBlend = ratioT * chromaT;
      }
    }

    const sat = baseSat + (seepageSat - baseSat) * seepageBlend;
    let rAdj = lum255 + (r - lum255) * sat;
    let gAdj = lum255 + (g - lum255) * sat;
    let bAdj = lum255 + (b - lum255) * sat;

    const stoneWeight = 1 - seepageBlend;
    rAdj *= 1 + (rBal - 1) * stoneWeight;
    gAdj *= 1 + (gBal - 1) * stoneWeight;
    bAdj *= 1 + (bBal - 1) * stoneWeight;

    const oneMinusLum = Math.max(0, 1 - lum);
    const darkGain =
      baseDark +
      shadowBoost * Math.pow(oneMinusLum, shadowExp) +
      highlightBoost * lum * lum +
      seepageDarkLift * seepageBlend;

    const shadowFloor =
      shadowFloorLift * oneMinusLum * oneMinusLum * oneMinusLum;

    data[i] = Math.max(
      0,
      Math.min(255, Math.round(rAdj * darkGain + shadowFloor * 0.85)),
    );
    data[i + 1] = Math.max(
      0,
      Math.min(255, Math.round(gAdj * darkGain + shadowFloor * 0.95)),
    );
    data[i + 2] = Math.max(
      0,
      Math.min(255, Math.round(bAdj * darkGain + shadowFloor * 1.05)),
    );
    data[i + 3] = 255;
  }
}

/**
 * Extracts, selectively perimeter-peels, un-shears (`256 × 256`), and tonally grades
 * a single quadrant of `Floor Tile Potential` (`new_asset_1797351017777.png`) while
 * keeping all interior pixels (`distFromOutside > 6`) 100% immune from exterior peeling.
 */
function extractSingleFloorTilePotentialQuadrant(
  source: HTMLImageElement,
  id: FourTileAtlasVariantId,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  squareSize: number,
): ExtractedAtlasTile | null {
  if (sw < 32 || sh < 16) return null;

  const quadCanvas = document.createElement('canvas');
  quadCanvas.width = sw;
  quadCanvas.height = sh;
  const quadCtx = quadCanvas.getContext('2d');
  if (!quadCtx) return null;

  quadCtx.imageSmoothingEnabled = false;
  quadCtx.clearRect(0, 0, sw, sh);
  quadCtx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);

  let quadImgData: ImageData;
  try {
    quadImgData = quadCtx.getImageData(0, 0, sw, sh);
  } catch {
    return null;
  }

  const data = quadImgData.data;
  const pixelCount = sw * sh;
  const distFromOutside = new Int8Array(pixelCount);
  distFromOutside.fill(-1);
  const queue = new Int32Array(pixelCount);
  let qHead = 0;
  let qTail = 0;

  // Step 1: Identify all exterior transparent (`a < 240`) pixels plus border-connected
  // near-white exterior background (`#F5F5F5+`) as distance 0.
  const seedExteriorZero = (x: number, y: number): void => {
    const idx = y * sw + x;
    if (distFromOutside[idx] === 0) return;
    const off = idx * 4;
    if (
      isPotentialNearWhiteExterior(
        data[off],
        data[off + 1],
        data[off + 2],
        data[off + 3],
      )
    ) {
      distFromOutside[idx] = 0;
      queue[qTail++] = idx;
    }
  };

  for (let x = 0; x < sw; x++) {
    seedExteriorZero(x, 0);
    seedExteriorZero(x, sh - 1);
  }
  for (let y = 1; y < sh - 1; y++) {
    seedExteriorZero(0, y);
    seedExteriorZero(sw - 1, y);
  }

  // Flood border-connected exterior background (transparent or near-white) at dist = 0
  let zeroHead = 0;
  while (zeroHead < qTail) {
    const idx = queue[zeroHead++];
    const x = idx % sw;
    const y = (idx - x) / sw;
    if (x > 0) seedExteriorZero(x - 1, y);
    if (x + 1 < sw) seedExteriorZero(x + 1, y);
    if (y > 0) seedExteriorZero(x, y - 1);
    if (y + 1 < sh) seedExteriorZero(x, y + 1);
  }

  // Also include any interior/other transparent pixels (`a < 240`) at dist = 0
  for (let idx = 0; idx < pixelCount; idx++) {
    if (distFromOutside[idx] === 0) continue;
    if (data[idx * 4 + 3] < 240) {
      distFromOutside[idx] = 0;
      queue[qTail++] = idx;
    }
  }

  // Step 2: Multi-source BFS strictly capped at MAX_EXTERIOR_PEEL_DEPTH = 6 inward.
  // Any pixel with distFromOutside === -1 (> 6 px inward) is 100% IMMUNE!
  const enqueueDist = (nx: number, ny: number, nextDist: number): void => {
    const nIdx = ny * sw + nx;
    if (distFromOutside[nIdx] !== -1) return;
    distFromOutside[nIdx] = nextDist;
    if (nextDist < FLOOR_TILE_POTENTIAL_MAX_EXTERIOR_PEEL_DEPTH) {
      queue[qTail++] = nIdx;
    }
  };

  while (qHead < qTail) {
    const idx = queue[qHead++];
    const curDist = distFromOutside[idx];
    if (curDist >= FLOOR_TILE_POTENTIAL_MAX_EXTERIOR_PEEL_DEPTH) continue;
    const nextDist = curDist + 1;
    const x = idx % sw;
    const y = (idx - x) / sw;
    if (x > 0) enqueueDist(x - 1, y, nextDist);
    if (x + 1 < sw) enqueueDist(x + 1, y, nextDist);
    if (y > 0) enqueueDist(x, y - 1, nextDist);
    if (y + 1 < sh) enqueueDist(x, y + 1, nextDist);
  }

  // Step 3: Selective exterior outline peel strictly within 1 <= distFromOutside <= 6
  const peeled = new Uint8Array(pixelCount);
  const peelQueue = new Int32Array(pixelCount);
  let pHead = 0;
  let pTail = 0;

  for (let idx = 0; idx < pixelCount; idx++) {
    const d = distFromOutside[idx];
    if (d === 0) {
      peeled[idx] = 1;
      peelQueue[pTail++] = idx;
    } else if (d >= 1 && d <= FLOOR_TILE_POTENTIAL_MAX_EXTERIOR_PEEL_DEPTH) {
      const off = idx * 4;
      const r = data[off];
      const g = data[off + 1];
      const b = data[off + 2];
      const a = data[off + 3];
      if (
        a < FLOOR_TILE_POTENTIAL_MIN_OPAQUE_ALPHA ||
        isPotentialWarmBrownOutline(r, g, b)
      ) {
        peeled[idx] = 1;
        peelQueue[pTail++] = idx;
      }
    }
  }

  // Iterative outward-connected peel for very dark exterior charcoal outline (lum <= 72)
  // strictly within 1 <= distFromOutside <= 5 and touching already-peeled exterior pixels.
  const tryPeelDarkOutline = (nx: number, ny: number): void => {
    const nIdx = ny * sw + nx;
    if (peeled[nIdx]) return;
    const d = distFromOutside[nIdx];
    if (d < 1 || d > FLOOR_TILE_POTENTIAL_MAX_DARK_PEEL_DEPTH) return;
    const off = nIdx * 4;
    const r = data[off];
    const g = data[off + 1];
    const b = data[off + 2];
    const a = data[off + 3];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (
      a < FLOOR_TILE_POTENTIAL_MIN_OPAQUE_ALPHA ||
      isPotentialWarmBrownOutline(r, g, b) ||
      lum <= 72
    ) {
      peeled[nIdx] = 1;
      peelQueue[pTail++] = nIdx;
    }
  };

  while (pHead < pTail) {
    const idx = peelQueue[pHead++];
    const x = idx % sw;
    const y = (idx - x) / sw;
    if (x > 0) tryPeelDarkOutline(x - 1, y);
    if (x + 1 < sw) tryPeelDarkOutline(x + 1, y);
    if (y > 0) tryPeelDarkOutline(x, y - 1);
    if (y + 1 < sh) tryPeelDarkOutline(x, y + 1);
  }

  let fringePixelsCleared = 0;
  for (let idx = 0; idx < pixelCount; idx++) {
    if (!peeled[idx]) continue;
    const off = idx * 4;
    if (data[off + 3] > 0) {
      fringePixelsCleared += 1;
      data[off] = 0;
      data[off + 1] = 0;
      data[off + 2] = 0;
      data[off + 3] = 0;
    }
  }

  // Step 4: Independently measure cleaned diamond tight opaque bounding box
  let minX = sw;
  let minY = sh;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < sh; y++) {
    const rowOff = y * sw;
    for (let x = 0; x < sw; x++) {
      const off = (rowOff + x) * 4;
      if (data[off + 3] >= FLOOR_TILE_POTENTIAL_MIN_OPAQUE_ALPHA) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const detectedW = maxX - minX + 1;
  const detectedH = maxY - minY + 1;
  if (maxX < minX || maxY < minY || detectedW < 32 || detectedH < 16) {
    return null;
  }

  // Exact cleaned diamond vertices + 2.0 px inward safety inset
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const topX = cx;
  const topY = minY;
  const rightX = maxX;
  const rightY = cy;
  const leftX = minX;
  const leftY = cy;

  const halfDx = Math.max(1, (maxX - minX) * 0.5);
  const halfDy = Math.max(1, (maxY - minY) * 0.5);
  const epsU = Math.min(0.04, FLOOR_TILE_POTENTIAL_SAFETY_INSET_PX / halfDx);
  const epsV = Math.min(0.04, FLOOR_TILE_POTENTIAL_SAFETY_INSET_PX / halfDy);
  const spanU = 1 - 2 * epsU;
  const spanV = 1 - 2 * epsV;

  const uVecX = rightX - topX;
  const uVecY = rightY - topY;
  const vVecX = leftX - topX;
  const vVecY = leftY - topY;

  const centerSampleX = Math.max(0, Math.min(sw - 1, Math.round(cx)));
  const centerSampleY = Math.max(0, Math.min(sh - 1, Math.round(cy)));
  const centerOff = (centerSampleY * sw + centerSampleX) * 4;
  const fallbackR =
    data[centerOff + 3] >= FLOOR_TILE_POTENTIAL_MIN_OPAQUE_ALPHA
      ? data[centerOff]
      : 78;
  const fallbackG =
    data[centerOff + 3] >= FLOOR_TILE_POTENTIAL_MIN_OPAQUE_ALPHA
      ? data[centerOff + 1]
      : 92;
  const fallbackB =
    data[centerOff + 3] >= FLOOR_TILE_POTENTIAL_MIN_OPAQUE_ALPHA
      ? data[centerOff + 2]
      : 112;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = squareSize;
  outCanvas.height = squareSize;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return null;

  const outImgData = outCtx.createImageData(squareSize, squareSize);
  const out = outImgData.data;

  let fallbackInwardSamples = 0;
  const maxInwardSteps = 12;

  for (let oy = 0; oy < squareSize; oy++) {
    const v = epsV + ((oy + 0.5) / squareSize) * spanV;
    const baseRowX = topX + v * vVecX;
    const baseRowY = topY + v * vVecY;
    const outRowOff = oy * squareSize;

    for (let ox = 0; ox < squareSize; ox++) {
      const u = epsU + ((ox + 0.5) / squareSize) * spanU;
      const srcX = baseRowX + u * uVecX;
      const srcY = baseRowY + u * uVecY;

      const sxSample = Math.max(0, Math.min(sw - 1, Math.round(srcX)));
      const sySample = Math.max(0, Math.min(sh - 1, Math.round(srcY)));
      const sOff = (sySample * sw + sxSample) * 4;
      let r = data[sOff];
      let g = data[sOff + 1];
      let b = data[sOff + 2];
      const a = data[sOff + 3];

      if (a < FLOOR_TILE_POTENTIAL_MIN_OPAQUE_ALPHA) {
        fallbackInwardSamples += 1;
        const toCx = cx - srcX;
        const toCy = cy - srcY;
        const dist = Math.hypot(toCx, toCy);
        let found = false;
        if (dist > 0.001) {
          const stepX = toCx / dist;
          const stepY = toCy / dist;
          for (let step = 1; step <= maxInwardSteps; step++) {
            const nx = Math.max(
              0,
              Math.min(sw - 1, Math.round(srcX + stepX * step)),
            );
            const ny = Math.max(
              0,
              Math.min(sh - 1, Math.round(srcY + stepY * step)),
            );
            const nOff = (ny * sw + nx) * 4;
            if (data[nOff + 3] >= FLOOR_TILE_POTENTIAL_MIN_OPAQUE_ALPHA) {
              r = data[nOff];
              g = data[nOff + 1];
              b = data[nOff + 2];
              found = true;
              break;
            }
          }
        }
        if (!found) {
          r = fallbackR;
          g = fallbackG;
          b = fallbackB;
        }
      }

      const dOff = (outRowOff + ox) * 4;
      out[dOff] = r;
      out[dOff + 1] = g;
      out[dOff + 2] = b;
      out[dOff + 3] = 255;
    }
  }

  // Final 1-pass opacity guarantee + dedicated Experiment 2B tonal grade
  for (let i = 3; i < out.length; i += 4) {
    if (out[i] < 255) {
      out[i - 3] = fallbackR;
      out[i - 2] = fallbackG;
      out[i - 1] = fallbackB;
      out[i] = 255;
    }
  }
  applyFloorTilePotentialGrade(out, FLOOR_TILE_POTENTIAL_MATERIAL_GRADE);
  outCtx.putImageData(outImgData, 0, 0);

  return {
    id,
    label: FLOOR_TILE_POTENTIAL_VARIANT_LABELS[id],
    canvas: outCanvas,
    quadrantBounds: {sx, sy, sw, sh},
    detectedDiamondBounds: {
      minX,
      minY,
      maxX,
      maxY,
      width: detectedW,
      height: detectedH,
    },
    fringePixelsCleared,
    fallbackInwardSamples,
  };
}

/**
 * Extracts, selectively perimeter-peels, un-shears (`256 × 256`), tonally grades,
 * and caches all four cavern floor tiles (`tl`, `tr`, `bl`, `br`) from the Experiment 2B
 * candidate `Floor Tile Potential` (`assets/images/new_asset_1797351017777.png`, `980 × 731`).
 * Runs strictly once per loaded `HTMLImageElement` and leaves `source` 100% untouched.
 */
export function extractFloorTilePotentialAtlas(
  source: HTMLImageElement,
  squareSize = DEFAULT_SQUARE_SIZE,
): ExtractedFourTileAtlas | null {
  if (
    !source ||
    !source.complete ||
    source.naturalWidth < 64 ||
    source.naturalHeight < 32
  ) {
    return null;
  }

  const safeSize = Math.max(64, Math.round(squareSize));
  const perImgCache = floorTilePotentialAtlasCache.get(source);
  const cached = perImgCache?.get(safeSize);
  if (cached) {
    return cached;
  }

  const w = source.naturalWidth;
  const h = source.naturalHeight;
  const halfW = Math.floor(w / 2);
  const halfH = Math.floor(h / 2);

  const tl = extractSingleFloorTilePotentialQuadrant(
    source,
    'tl',
    0,
    0,
    halfW,
    halfH,
    safeSize,
  );
  const tr = extractSingleFloorTilePotentialQuadrant(
    source,
    'tr',
    halfW,
    0,
    w - halfW,
    halfH,
    safeSize,
  );
  const bl = extractSingleFloorTilePotentialQuadrant(
    source,
    'bl',
    0,
    halfH,
    halfW,
    h - halfH,
    safeSize,
  );
  const br = extractSingleFloorTilePotentialQuadrant(
    source,
    'br',
    halfW,
    halfH,
    w - halfW,
    h - halfH,
    safeSize,
  );

  if (!tl || !tr || !bl || !br) {
    return null;
  }

  const result: ExtractedFourTileAtlas = {
    tiles: {tl, tr, bl, br},
    sourceWidth: w,
    sourceHeight: h,
    squareSize: safeSize,
  };

  if (perImgCache) {
    perImgCache.set(safeSize, result);
  } else {
    floorTilePotentialAtlasCache.set(source, new Map([[safeSize, result]]));
  }
  return result;
}

/**
 * Non-destructively derives and caches a Charcoal Cavern graded 4-tile atlas from
 * an already-extracted baseline atlas without mutating the source image or baseline canvases.
 */
function deriveCharcoalFourTileAtlas(
  source: HTMLImageElement,
  baseline: ExtractedFourTileAtlas | null,
  grade: CharcoalCavernMaterialGradeConfig,
  cache: WeakMap<HTMLImageElement, Map<number, ExtractedFourTileAtlas>>,
  safeSize: number,
): ExtractedFourTileAtlas | null {
  const perImgCache = cache.get(source);
  const cached = perImgCache?.get(safeSize);
  if (cached) {
    return cached;
  }
  if (!baseline) {
    return null;
  }

  const gradeVariant = (
    id: FourTileAtlasVariantId,
  ): ExtractedAtlasTile | null => {
    const baseTile = baseline.tiles[id];
    const w = baseTile.canvas.width;
    const h = baseTile.canvas.height;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = w;
    outCanvas.height = h;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return null;

    outCtx.imageSmoothingEnabled = false;
    outCtx.drawImage(baseTile.canvas, 0, 0);

    try {
      const imgData = outCtx.getImageData(0, 0, w, h);
      applyCharcoalCavernGradeToRgba(imgData.data, grade);
      outCtx.putImageData(imgData, 0, 0);
    } catch {
      return null;
    }

    return {
      ...baseTile,
      canvas: outCanvas,
    };
  };

  const tl = gradeVariant('tl');
  const tr = gradeVariant('tr');
  const bl = gradeVariant('bl');
  const br = gradeVariant('br');
  if (!tl || !tr || !bl || !br) {
    return null;
  }

  const result: ExtractedFourTileAtlas = {
    tiles: {tl, tr, bl, br},
    sourceWidth: baseline.sourceWidth,
    sourceHeight: baseline.sourceHeight,
    squareSize: baseline.squareSize,
  };

  if (perImgCache) {
    perImgCache.set(safeSize, result);
  } else {
    cache.set(source, new Map([[safeSize, result]]));
  }
  return result;
}

/**
 * Derives and caches the Contrast Phase Experiment 1 Charcoal Cavern floor variant
 * from `Steel-Blue Balanced` (`new_asset_1797325439615.png`), leaving the original
 * source PNG and all Steel-Blue caches 100% untouched.
 */
export function extractCharcoalSteelBlueCavernAtlas(
  source: HTMLImageElement,
  squareSize = DEFAULT_SQUARE_SIZE,
): ExtractedFourTileAtlas | null {
  const safeSize = Math.max(64, Math.round(squareSize));
  const cached = steelBlueCharcoalAtlasCache.get(source)?.get(safeSize);
  if (cached) return cached;
  const baseline = extractBalancedSteelBlueCavernAtlas(source, safeSize);
  return deriveCharcoalFourTileAtlas(
    source,
    baseline,
    CHARCOAL_STEEL_BLUE_FLOOR_GRADE,
    steelBlueCharcoalAtlasCache,
    safeSize,
  );
}

/**
 * Derives and caches the Contrast Phase Experiment 1 Charcoal Cavern floor variant
 * from `Floor Tile Potential` (`new_asset_1797351017777.png`), strongly protecting
 * `BR`'s cyan-teal seepage veins while leaving the source PNG and Steel-Blue cache untouched.
 */
export function extractCharcoalFloorTilePotentialAtlas(
  source: HTMLImageElement,
  squareSize = DEFAULT_SQUARE_SIZE,
): ExtractedFourTileAtlas | null {
  const safeSize = Math.max(64, Math.round(squareSize));
  const cached = floorTilePotentialCharcoalAtlasCache
    .get(source)
    ?.get(safeSize);
  if (cached) return cached;
  const baseline = extractFloorTilePotentialAtlas(source, safeSize);
  return deriveCharcoalFourTileAtlas(
    source,
    baseline,
    CHARCOAL_FLOOR_TILE_POTENTIAL_GRADE,
    floorTilePotentialCharcoalAtlasCache,
    safeSize,
  );
}

// ---------------------------------------------------------------------------
// Deterministic Weighted & Geographically Clustered 4-Tile Distribution
// Target proportions:
//   TL (Fractured Slate Bedrock):  45–50%  (~47.4%)
//   BL (Worn Rough Stone):         20–25%  (~22.2%)
//   TR (Softened Fractured Stone): 15–20%  (~17.8%)
//   BR (Damp Mineral Stone):       10–15%  (~12.6%)
// ---------------------------------------------------------------------------

function smoothGeologicalField(col: number, row: number, seed: number): number {
  const s1 = Math.sin(col * 0.74 + row * 0.41 + seed * 1.37);
  const s2 = Math.cos(col * 0.37 - row * 0.69 + seed * 2.13);
  const s3 = Math.sin((col + row) * 0.53 + seed * 0.81);
  const s4 = Math.cos((col - row) * 0.46 - seed * 1.93);
  return (s1 * 0.34 + s2 * 0.30 + s3 * 0.20 + s4 * 0.16 + 1) * 0.5;
}

function deterministicUnitHash(col: number, row: number, salt: number): number {
  let h =
    (((col + 17) * 374761393) ^
      ((row + 31) * 668265263) ^
      ((salt + 13) * 1442695041)) >>>
    0;
  h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967296;
}

interface TileGeologyInfo {
  readonly col: number;
  readonly row: number;
  readonly key: string;
  readonly elev: number;
  readonly higherNeighbors: number;
  readonly maxHigherDrop: number;
  readonly lowerNeighbors: number;
  readonly maxLowerDrop: number;
  readonly sameElevNeighbors: number;
  readonly isEdge: boolean;
  readonly isCornerBasin: boolean;
}

const ORTHO_DIRS: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

/**
 * Computes a deterministic, read-only weighted geological assignment of the 4 atlas
 * variants (`tl`, `tr`, `bl`, `br`) over every tile of `grid`:
 * - `br` (Damp Mineral Stone, ~12.6%): organic 2–4 tile damp pockets at cliff bases & low basins
 * - `tr` (Softened Fractured Stone, ~17.8%): organic 2–4 tile clusters along H1/H2 ridge ledges & outcrops
 * - `bl` (Worn Rough Stone, ~22.2%): organic 2–5 tile spans across flat walkable interior corridors
 * - `tl` (Fractured Slate Bedrock, ~47.4%): dominant bedrock matrix across all remaining tiles
 */
export function buildFourTileAtlasDistribution(
  grid: BattlefieldGrid,
): Map<string, FourTileAtlasVariantId> {
  const cols = grid.cols;
  const rows = grid.rows;
  const total = cols * rows;
  const distribution = new Map<string, FourTileAtlasVariantId>();
  if (total <= 0) return distribution;

  let minElev = Infinity;
  const elevMatrix: number[][] = [];
  for (let r = 0; r < rows; r++) {
    const rowArr: number[] = [];
    for (let c = 0; c < cols; c++) {
      const e = grid.getElevation(c, r) ?? 0;
      rowArr.push(e);
      if (e < minElev) minElev = e;
    }
    elevMatrix.push(rowArr);
  }
  if (!Number.isFinite(minElev)) minElev = 0;

  const infoGrid: TileGeologyInfo[][] = [];
  const allTiles: TileGeologyInfo[] = [];
  for (let r = 0; r < rows; r++) {
    const rowInfo: TileGeologyInfo[] = [];
    for (let c = 0; c < cols; c++) {
      const elev = elevMatrix[r][c];
      let higherNeighbors = 0;
      let maxHigherDrop = 0;
      let lowerNeighbors = 0;
      let maxLowerDrop = 0;
      let sameElevNeighbors = 0;

      for (const [dc, dr] of ORTHO_DIRS) {
        const nc = c + dc;
        const nr = r + dr;
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        const nbElev = elevMatrix[nr][nc];
        if (nbElev > elev) {
          higherNeighbors += 1;
          maxHigherDrop = Math.max(maxHigherDrop, nbElev - elev);
        } else if (nbElev < elev) {
          lowerNeighbors += 1;
          maxLowerDrop = Math.max(maxLowerDrop, elev - nbElev);
        } else {
          sameElevNeighbors += 1;
        }
      }

      const isEdge = c === 0 || c === cols - 1 || r === 0 || r === rows - 1;
      const nearHorizEdge = c <= 1 || c >= cols - 2;
      const nearVertEdge = r <= 1 || r >= rows - 2;
      const isCornerBasin = elev === minElev && (nearHorizEdge || nearVertEdge);

      const info: TileGeologyInfo = {
        col: c,
        row: r,
        key: `${c},${r}`,
        elev,
        higherNeighbors,
        maxHigherDrop,
        lowerNeighbors,
        maxLowerDrop,
        sameElevNeighbors,
        isEdge,
        isCornerBasin,
      };
      rowInfo.push(info);
      allTiles.push(info);
    }
    infoGrid.push(rowInfo);
  }

  const assigned: Array<Array<FourTileAtlasVariantId | null>> = Array.from(
    {length: rows},
    () => new Array<FourTileAtlasVariantId | null>(cols).fill(null),
  );

  const countSameVariantNeighbors = (
    c: number,
    r: number,
    variant: FourTileAtlasVariantId,
  ): number => {
    let count = 0;
    for (const [dc, dr] of ORTHO_DIRS) {
      const nc = c + dc;
      const nr = r + dr;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      if (assigned[nr][nc] === variant) count += 1;
    }
    return count;
  };

  const growClusteredPockets = (
    variant: FourTileAtlasVariantId,
    targetCount: number,
    minPocketSize: number,
    maxPocketSize: number,
    salt: number,
    isEligible: (tile: TileGeologyInfo) => boolean,
    scoreTile: (tile: TileGeologyInfo) => number,
  ): number => {
    let placed = 0;
    let pocketIndex = 0;

    while (placed < targetCount) {
      const remaining = targetCount - placed;
      const preferPairableSeed = remaining >= 2;
      let bestSeed: TileGeologyInfo | null = null;
      let bestSeedScore = -Infinity;

      for (const tile of allTiles) {
        if (assigned[tile.row][tile.col] !== null) continue;
        if (!isEligible(tile)) continue;

        let eligibleOpenNeighbors = 0;
        for (const [dc, dr] of ORTHO_DIRS) {
          const nc = tile.col + dc;
          const nr = tile.row + dr;
          if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
          if (
            assigned[nr][nc] === null &&
            isEligible(infoGrid[nr][nc])
          ) {
            eligibleOpenNeighbors += 1;
          }
        }

        const sameAdj = countSameVariantNeighbors(tile.col, tile.row, variant);
        let candidateScore = scoreTile(tile);
        // Space separate pockets organically so they don't merge into one massive blob
        candidateScore -= sameAdj * 1.15;
        if (preferPairableSeed && eligibleOpenNeighbors === 0) {
          candidateScore -= 1.8;
        }
        candidateScore +=
          deterministicUnitHash(tile.col, tile.row, salt + pocketIndex * 7) *
          0.001;

        if (candidateScore > bestSeedScore) {
          bestSeedScore = candidateScore;
          bestSeed = tile;
        }
      }

      if (!bestSeed) break;

      const sizeRoll = deterministicUnitHash(
        bestSeed.col,
        bestSeed.row,
        salt + 97 + pocketIndex * 13,
      );
      const span = Math.max(0, maxPocketSize - minPocketSize);
      const desiredSize = Math.min(
        remaining,
        minPocketSize + Math.floor(sizeRoll * (span + 1)),
      );

      assigned[bestSeed.row][bestSeed.col] = variant;
      placed += 1;
      const pocketCells: TileGeologyInfo[] = [bestSeed];
      const pocketKeySet = new Set<string>([bestSeed.key]);

      while (pocketCells.length < desiredSize && placed < targetCount) {
        let bestNeighbor: TileGeologyInfo | null = null;
        let bestNeighborScore = -Infinity;

        for (const member of pocketCells) {
          for (const [dc, dr] of ORTHO_DIRS) {
            const nc = member.col + dc;
            const nr = member.row + dr;
            if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
            if (assigned[nr][nc] !== null) continue;
            const nb = infoGrid[nr][nc];
            if (!isEligible(nb)) continue;

            // Count how many neighbors belong to the current pocket vs prior pockets
            let inCurrentPocketAdj = 0;
            let otherPocketAdj = 0;
            for (const [ddc, ddr] of ORTHO_DIRS) {
              const tc = nc + ddc;
              const tr = nr + ddr;
              if (tc < 0 || tc >= cols || tr < 0 || tr >= rows) continue;
              if (assigned[tr][tc] !== variant) continue;
              if (pocketKeySet.has(`${tc},${tr}`)) {
                inCurrentPocketAdj += 1;
              } else {
                otherPocketAdj += 1;
              }
            }

            const sameElevBonus = nb.elev === member.elev ? 0.45 : -0.15;
            const compactBonus = inCurrentPocketAdj >= 2 ? 0.22 : 0;
            const score =
              scoreTile(nb) +
              sameElevBonus +
              compactBonus -
              otherPocketAdj * 0.9 +
              deterministicUnitHash(nc, nr, salt + 311 + pocketIndex * 11) *
                0.001;

            if (score > bestNeighborScore) {
              bestNeighborScore = score;
              bestNeighbor = nb;
            }
          }
        }

        if (!bestNeighbor) break;
        assigned[bestNeighbor.row][bestNeighbor.col] = variant;
        placed += 1;
        pocketCells.push(bestNeighbor);
        pocketKeySet.add(bestNeighbor.key);
      }

      pocketIndex += 1;
    }

    return placed;
  };

  // Exact geological quotas cleanly centered inside target bands:
  // BR: ~12.6% (10–15%), TR: ~17.8% (15–20%), BL: ~22.2% (20–25%), TL: ~47.4% (45–50%)
  const targetBr = Math.round(total * 0.126);
  const targetTr = Math.round(total * 0.178);
  const targetBl = Math.round(total * 0.222);

  // Step A — Damp Mineral Stone (`br`): H0 cliff bases & low recessed corner basins (2–4 tile pockets)
  growClusteredPockets(
    'br',
    targetBr,
    2,
    4,
    101,
    (tile) => tile.elev === minElev,
    (tile) => {
      const cliffBaseScore =
        (tile.maxHigherDrop >= 2 ? 1.55 : 0) +
        (tile.higherNeighbors > 0 ? 1.05 + tile.higherNeighbors * 0.22 : 0);
      const basinScore = tile.isCornerBasin ? 0.42 : 0;
      const field = smoothGeologicalField(tile.col, tile.row, 1.7) * 0.85;
      return cliffBaseScore + basinScore + field;
    },
  );

  // Step B — Softened Fractured Stone (`tr`): H1/H2 terrace ridge ledges & outer rocky outcrops (2–4 tile clusters)
  growClusteredPockets(
    'tr',
    targetTr,
    2,
    4,
    211,
    () => true,
    (tile) => {
      let ridgeScore = 0;
      if (tile.elev >= minElev + 2 && tile.lowerNeighbors > 0) {
        ridgeScore = 1.55 + tile.lowerNeighbors * 0.14;
      } else if (tile.elev > minElev && tile.lowerNeighbors > 0) {
        ridgeScore = 1.28 + tile.lowerNeighbors * 0.12;
      } else if (tile.elev > minElev) {
        ridgeScore = 0.62;
      } else if (tile.isEdge) {
        ridgeScore = 0.35;
      }
      const field = smoothGeologicalField(tile.col, tile.row, 4.3) * 0.9;
      return ridgeScore + field;
    },
  );

  // Step C — Worn Rough Stone (`bl`): walkable interior plateau corridors & flat spans (2–5 tile spans)
  growClusteredPockets(
    'bl',
    targetBl,
    2,
    5,
    307,
    () => true,
    (tile) => {
      const flatScore =
        tile.sameElevNeighbors >= 3
          ? 1.25
          : tile.sameElevNeighbors === 2
            ? 0.72
            : 0.15;
      const interiorBonus = tile.isEdge ? 0 : 0.42;
      const dropPenalty = tile.maxLowerDrop >= 2 ? -0.45 : 0;
      const field = smoothGeologicalField(tile.col, tile.row, 7.9) * 0.9;
      return flatScore + interiorBonus + dropPenalty + field;
    },
  );

  // Step D — Fractured Slate Bedrock (`tl`): dominant underlying cavern bedrock on all remaining tiles
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      distribution.set(`${c},${r}`, assigned[r][c] ?? 'tl');
    }
  }

  return distribution;
}

const DIAG_DIRS: readonly (readonly [number, number])[] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

/**
 * Computes a deterministic, read-only geological assignment for the Steel-Blue Cavern
 * Atlas (`new_asset_1797325439615`) with exact mathematically guaranteed quotas on the
 * `9 × 15` (`135`-tile) battlefield (scaled proportionally via `Math.round` on other sizes):
 * - `br` (Damp Mineral Cavern Slate): EXACTLY `7` tiles (`5.19%`) — strictly `H0` tiles
 *   favoring shaded cliff bases and recessed corners/edges, grouped into 2–3 separated
 *   tiny damp pockets (`2–3` adjacent tiles per pocket, avoiding open plateaus & blobs).
 * - `tr` (Fractured Cavern Slate): EXACTLY `38` tiles (`28.15%`) — connected fractured
 *   bedrock regions favoring elevated `H1` / `H2` ridges, terrace ledges, and outcrops.
 * - `bl` (Rough Cavern Stone): EXACTLY `33` tiles (`24.44%`) — connected quieter worn
 *   interior corridors/plateaus (`2–5` tile pockets) buffered away from `BR`.
 * - `tl` (Worn Cavern Slate): EXACTLY `57` tiles (`42.22%`) — dominant cavern bedrock matrix.
 */
export function buildSteelBlueAtlasDistribution(
  grid: BattlefieldGrid,
): Map<string, FourTileAtlasVariantId> {
  const cols = grid.cols;
  const rows = grid.rows;
  const total = cols * rows;
  const distribution = new Map<string, FourTileAtlasVariantId>();
  if (total <= 0) return distribution;

  let minElev = Infinity;
  const elevMatrix: number[][] = [];
  for (let r = 0; r < rows; r++) {
    const rowArr: number[] = [];
    for (let c = 0; c < cols; c++) {
      const e = grid.getElevation(c, r) ?? 0;
      rowArr.push(e);
      if (e < minElev) minElev = e;
    }
    elevMatrix.push(rowArr);
  }
  if (!Number.isFinite(minElev)) minElev = 0;

  const infoGrid: TileGeologyInfo[][] = [];
  const allTiles: TileGeologyInfo[] = [];
  for (let r = 0; r < rows; r++) {
    const rowInfo: TileGeologyInfo[] = [];
    for (let c = 0; c < cols; c++) {
      const elev = elevMatrix[r][c];
      let higherNeighbors = 0;
      let maxHigherDrop = 0;
      let lowerNeighbors = 0;
      let maxLowerDrop = 0;
      let sameElevNeighbors = 0;

      for (const [dc, dr] of ORTHO_DIRS) {
        const nc = c + dc;
        const nr = r + dr;
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        const nbElev = elevMatrix[nr][nc];
        if (nbElev > elev) {
          higherNeighbors += 1;
          maxHigherDrop = Math.max(maxHigherDrop, nbElev - elev);
        } else if (nbElev < elev) {
          lowerNeighbors += 1;
          maxLowerDrop = Math.max(maxLowerDrop, elev - nbElev);
        } else {
          sameElevNeighbors += 1;
        }
      }

      const isEdge = c === 0 || c === cols - 1 || r === 0 || r === rows - 1;
      const nearHorizEdge = c <= 1 || c >= cols - 2;
      const nearVertEdge = r <= 1 || r >= rows - 2;
      const isCornerBasin = elev === minElev && (nearHorizEdge || nearVertEdge);

      const info: TileGeologyInfo = {
        col: c,
        row: r,
        key: `${c},${r}`,
        elev,
        higherNeighbors,
        maxHigherDrop,
        lowerNeighbors,
        maxLowerDrop,
        sameElevNeighbors,
        isEdge,
        isCornerBasin,
      };
      rowInfo.push(info);
      allTiles.push(info);
    }
    infoGrid.push(rowInfo);
  }

  const assigned: Array<Array<FourTileAtlasVariantId | null>> = Array.from(
    {length: rows},
    () => new Array<FourTileAtlasVariantId | null>(cols).fill(null),
  );

  const countAdjacentVariant = (
    c: number,
    r: number,
    variant: FourTileAtlasVariantId,
    dirs: readonly (readonly [number, number])[] = ORTHO_DIRS,
  ): number => {
    let count = 0;
    for (const [dc, dr] of dirs) {
      const nc = c + dc;
      const nr = r + dr;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      if (assigned[nr][nc] === variant) count += 1;
    }
    return count;
  };

  const choosePocketSize = (
    remaining: number,
    minSize: number,
    maxSize: number,
    roll: number,
  ): number => {
    if (remaining <= maxSize) return remaining;
    // Avoid leaving an orphan 1-tile remainder when partitioning small quotas (e.g. 7 -> 3+2+2)
    if (remaining - maxSize < minSize) {
      return Math.min(remaining, Math.max(minSize, remaining - minSize));
    }
    const span = Math.max(0, maxSize - minSize);
    const chosen = minSize + Math.floor(roll * (span + 1));
    if (remaining - chosen > 0 && remaining - chosen < minSize) {
      return Math.max(minSize, remaining - minSize);
    }
    return Math.min(remaining, chosen);
  };

  const growSteelBluePockets = (
    variant: FourTileAtlasVariantId,
    targetCount: number,
    minPocketSize: number,
    maxPocketSize: number,
    salt: number,
    forbidPocketMerge: boolean,
    isEligible: (tile: TileGeologyInfo) => boolean,
    scoreTile: (tile: TileGeologyInfo) => number,
    neighborCohesion: (
      nb: TileGeologyInfo,
      member: TileGeologyInfo,
      inCurrentPocketAdj: number,
      otherPocketAdj: number,
    ) => number,
  ): number => {
    let placed = 0;
    let pocketIndex = 0;

    while (placed < targetCount) {
      const remaining = targetCount - placed;
      const preferPairableSeed = remaining >= 2;
      let bestSeed: TileGeologyInfo | null = null;
      let bestSeedScore = -Infinity;

      for (const tile of allTiles) {
        if (assigned[tile.row][tile.col] !== null) continue;
        if (!isEligible(tile)) continue;

        const sameAdj = countAdjacentVariant(tile.col, tile.row, variant);
        const diagSameAdj = countAdjacentVariant(
          tile.col,
          tile.row,
          variant,
          DIAG_DIRS,
        );

        let eligibleOpenNeighbors = 0;
        for (const [dc, dr] of ORTHO_DIRS) {
          const nc = tile.col + dc;
          const nr = tile.row + dr;
          if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
          if (assigned[nr][nc] !== null) continue;
          const nb = infoGrid[nr][nc];
          if (!isEligible(nb)) continue;
          if (
            forbidPocketMerge &&
            countAdjacentVariant(nc, nr, variant) > 0
          ) {
            continue;
          }
          eligibleOpenNeighbors += 1;
        }

        let candidateScore = scoreTile(tile);
        candidateScore -= forbidPocketMerge
          ? sameAdj * 10.0 + diagSameAdj * 2.4
          : sameAdj * 1.25;
        if (preferPairableSeed && eligibleOpenNeighbors === 0) {
          candidateScore -= 3.2;
        }
        candidateScore +=
          deterministicUnitHash(tile.col, tile.row, salt + pocketIndex * 7) *
          0.001;

        if (candidateScore > bestSeedScore) {
          bestSeedScore = candidateScore;
          bestSeed = tile;
        }
      }

      if (!bestSeed) break;

      const sizeRoll = deterministicUnitHash(
        bestSeed.col,
        bestSeed.row,
        salt + 97 + pocketIndex * 13,
      );
      const desiredSize = choosePocketSize(
        remaining,
        minPocketSize,
        maxPocketSize,
        sizeRoll,
      );

      assigned[bestSeed.row][bestSeed.col] = variant;
      placed += 1;
      const pocketCells: TileGeologyInfo[] = [bestSeed];
      const pocketKeySet = new Set<string>([bestSeed.key]);

      while (pocketCells.length < desiredSize && placed < targetCount) {
        let bestNeighbor: TileGeologyInfo | null = null;
        let bestNeighborScore = -Infinity;

        for (const member of pocketCells) {
          for (const [dc, dr] of ORTHO_DIRS) {
            const nc = member.col + dc;
            const nr = member.row + dr;
            if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
            if (assigned[nr][nc] !== null) continue;
            const nb = infoGrid[nr][nc];
            if (!isEligible(nb)) continue;

            let inCurrentPocketAdj = 0;
            let otherPocketAdj = 0;
            for (const [ddc, ddr] of ORTHO_DIRS) {
              const tc = nc + ddc;
              const tr = nr + ddr;
              if (tc < 0 || tc >= cols || tr < 0 || tr >= rows) continue;
              if (assigned[tr][tc] !== variant) continue;
              if (pocketKeySet.has(`${tc},${tr}`)) {
                inCurrentPocketAdj += 1;
              } else {
                otherPocketAdj += 1;
              }
            }

            if (forbidPocketMerge && otherPocketAdj > 0) continue;

            const score =
              scoreTile(nb) +
              neighborCohesion(nb, member, inCurrentPocketAdj, otherPocketAdj) +
              deterministicUnitHash(nc, nr, salt + 311 + pocketIndex * 11) *
                0.001;

            if (score > bestNeighborScore) {
              bestNeighborScore = score;
              bestNeighbor = nb;
            }
          }
        }

        if (!bestNeighbor) break;
        assigned[bestNeighbor.row][bestNeighbor.col] = variant;
        placed += 1;
        pocketCells.push(bestNeighbor);
        pocketKeySet.add(bestNeighbor.key);
      }

      pocketIndex += 1;
    }

    // Deterministic quota top-up guarantee if any custom grid exhausts preferred pool
    if (placed < targetCount) {
      const remainingCandidates = allTiles
        .filter((t) => assigned[t.row][t.col] === null)
        .sort(
          (a, b) =>
            scoreTile(b) - scoreTile(a) ||
            deterministicUnitHash(b.col, b.row, salt + 701) -
              deterministicUnitHash(a.col, a.row, salt + 701),
        );
      for (const tile of remainingCandidates) {
        if (placed >= targetCount) break;
        assigned[tile.row][tile.col] = variant;
        placed += 1;
      }
    }

    return placed;
  };

  // Exact guaranteed quotas on 9 × 15 (135 tiles):
  //   BR = 7 (5.19%), TR = 38 (28.15%), BL = 33 (24.44%), TL = 57 (42.22%)
  const targetBr = Math.min(
    total,
    total === 135 ? 7 : Math.round(total * (7 / 135)),
  );
  const targetTr = Math.min(
    Math.max(0, total - targetBr),
    total === 135 ? 38 : Math.round(total * (38 / 135)),
  );
  const targetBl = Math.min(
    Math.max(0, total - targetBr - targetTr),
    total === 135 ? 33 : Math.round(total * (33 / 135)),
  );

  // Step A — Damp Mineral Cavern Slate (`br`, EXACTLY 7 tiles on 9×15):
  // Strictly H0 tiles favoring shaded cliff bases and recessed corners/edges, grouped
  // into 3 separated 2–3 tile damp pockets (never one merged blob, never open plateaus).
  growSteelBluePockets(
    'br',
    targetBr,
    2,
    3,
    409,
    true,
    (tile) => tile.elev === minElev,
    (tile) => {
      const cliffBaseScore =
        (tile.maxHigherDrop >= 2 ? 1.85 : 0) +
        (tile.higherNeighbors > 0 ? 1.25 + tile.higherNeighbors * 0.35 : 0);
      const recessedScore =
        (tile.isCornerBasin ? 0.55 : 0) + (tile.isEdge ? 0.3 : 0);
      const openPlateauPenalty =
        tile.higherNeighbors === 0 && !tile.isEdge ? -1.15 : 0;
      const field = smoothGeologicalField(tile.col, tile.row, 2.3) * 0.55;
      return cliffBaseScore + recessedScore + openPlateauPenalty + field;
    },
    (nb, _member, inCurrentPocketAdj) =>
      (nb.higherNeighbors > 0 ? 0.45 : 0) +
      (inCurrentPocketAdj >= 2 ? 0.25 : 0.1),
  );

  // Step B — Fractured Cavern Slate (`tr`, EXACTLY 38 tiles on 9×15):
  // Connected fractured bedrock clusters (3–6 tiles) favoring elevated H1/H2 ridges,
  // terrace ledges, and rocky outcrops with strong adjacency cohesion (no checkerboard).
  growSteelBluePockets(
    'tr',
    targetTr,
    3,
    6,
    521,
    false,
    () => true,
    (tile) => {
      let ridgeScore = -0.35;
      if (tile.elev >= minElev + 2) {
        ridgeScore =
          1.95 +
          (tile.lowerNeighbors > 0 ? 0.35 + tile.lowerNeighbors * 0.12 : 0.12);
      } else if (tile.elev > minElev && tile.lowerNeighbors > 0) {
        ridgeScore = 1.65 + tile.lowerNeighbors * 0.14;
      } else if (tile.elev > minElev) {
        ridgeScore = 1.18;
      } else if (tile.higherNeighbors > 0) {
        ridgeScore = 0.2;
      }
      const field = smoothGeologicalField(tile.col, tile.row, 5.1) * 0.85;
      return ridgeScore + field;
    },
    (nb, member, inCurrentPocketAdj, otherPocketAdj) => {
      const sameElevBonus =
        nb.elev === member.elev
          ? 0.65
          : nb.elev > minElev && member.elev > minElev
            ? 0.35
            : -0.45;
      const compactBonus = inCurrentPocketAdj >= 2 ? 0.45 : 0.15;
      return sameElevBonus + compactBonus - otherPocketAdj * 0.7;
    },
  );

  // Step C — Rough Cavern Stone (`bl`, EXACTLY 33 tiles on 9×15):
  // Connected quieter worn interior areas (2–5 tile pockets) favoring flat interior
  // corridors/plateaus buffered away from `BR` pockets whenever possible.
  growSteelBluePockets(
    'bl',
    targetBl,
    2,
    5,
    641,
    false,
    () => true,
    (tile) => {
      const flatScore =
        tile.sameElevNeighbors >= 3
          ? 1.45
          : tile.sameElevNeighbors === 2
            ? 0.85
            : 0.2;
      const interiorBonus = tile.isEdge ? -0.15 : 0.55;
      const brAdj = countAdjacentVariant(tile.col, tile.row, 'br');
      const brBufferPenalty = brAdj > 0 ? -1.65 * brAdj : 0;
      const dropPenalty = tile.maxLowerDrop >= 2 ? -0.45 : 0;
      const field = smoothGeologicalField(tile.col, tile.row, 8.7) * 0.8;
      return flatScore + interiorBonus + brBufferPenalty + dropPenalty + field;
    },
    (nb, member, inCurrentPocketAdj, otherPocketAdj) => {
      const sameElevBonus = nb.elev === member.elev ? 0.55 : -0.25;
      const compactBonus = inCurrentPocketAdj >= 2 ? 0.35 : 0.12;
      return sameElevBonus + compactBonus - otherPocketAdj * 0.85;
    },
  );

  // Step D — Worn Cavern Slate (`tl`, EXACTLY 57 tiles on 9×15):
  // Dominant general-purpose cavern bedrock matrix on all remaining tiles.
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      distribution.set(`${c},${r}`, assigned[r][c] ?? 'tl');
    }
  }

  return distribution;
}

/**
 * Summarizes variant counts and percentages for a computed four-tile atlas distribution.
 */
export function summarizeAtlasDistribution(
  distribution: ReadonlyMap<string, FourTileAtlasVariantId>,
): AtlasDistributionSummary {
  const counts: Record<FourTileAtlasVariantId, number> = {
    tl: 0,
    tr: 0,
    bl: 0,
    br: 0,
  };
  for (const variant of distribution.values()) {
    counts[variant] += 1;
  }
  const total = distribution.size;
  const pct = (n: number): number =>
    total > 0 ? Math.round((n / total) * 1000) / 10 : 0;

  return {
    total,
    counts,
    percentages: {
      tl: pct(counts.tl),
      tr: pct(counts.tr),
      bl: pct(counts.bl),
      br: pct(counts.br),
    },
  };
}

// ---------------------------------------------------------------------------
// Data-Driven Weighted Floor Layout & Deterministic Anti-Clash Rotation
// Grid-agnostic builder supporting any BattlefieldGrid size & elevation range.
// ---------------------------------------------------------------------------

export type TileUvRotation = 0 | 1 | 2 | 3;

export interface FloorTileAssignment {
  readonly variant: FourTileAtlasVariantId;
  readonly uvRot: TileUvRotation;
}

export interface FloorVariantPlacementRule {
  readonly id: FourTileAtlasVariantId;
  /** Target share in [0, 1]; sum across rules should be 1.0. */
  readonly targetShare: number;
  /** Allowed 90-degree UV rotations for this variant respecting baked directional shading. */
  readonly allowedRotations: readonly TileUvRotation[];
  /** Elevation preference: negative favors low tiles, positive favors raised tiles, 0 neutral. */
  readonly elevationBias: number;
  /** Bonus when adjacent to higher elevation (recessed cliff base). */
  readonly cliffBaseBias: number;
  /** Preferred cluster affinity with same-variant orthogonal neighbors (positive = modest grouping, negative = spread apart). */
  readonly neighborAffinity: number;
  /** Soft cap on same-variant orthogonal neighbors before penalizing excessive clumping. */
  readonly maxComfortNeighbors: number;
}

export interface WeightedFloorLayoutSpec {
  readonly id: string;
  readonly seed: number;
  /** Assignment priority order (rarer / constrained variants placed before dominant fill). */
  readonly placementOrder: readonly FourTileAtlasVariantId[];
  readonly rules: Readonly<
    Record<FourTileAtlasVariantId, FloorVariantPlacementRule>
  >;
}

export interface FloorLayoutSummary {
  total: number;
  counts: Record<FourTileAtlasVariantId, number>;
  percentages: Record<FourTileAtlasVariantId, number>;
  rotationCounts: Record<FourTileAtlasVariantId, Record<TileUvRotation, number>>;
}

/**
 * Calm-Weighted experimental Steel-Blue floor layout preset:
 * - `bl` (~52%): calm fine-grained natural bedrock fill, all 4 quarter-turns allowed.
 * - `tl` (~26%): worn cavern slate spread across the battlefield, excludes 180° (`uvRot = 2`).
 * - `tr` (~17%): fractured cavern slate punctuating ridges/steps without corner clumping, excludes 180°.
 * - `br` (~5%): rare damp mineral slate favoring lowest cliff bases in tiny 1–2 tile pockets, 0°/90° only.
 */
export const CALM_WEIGHTED_FLOOR_LAYOUT_SPEC: WeightedFloorLayoutSpec = {
  id: 'calm_weighted_v1',
  seed: 20261,
  placementOrder: ['br', 'tr', 'tl', 'bl'],
  rules: {
    bl: {
      id: 'bl',
      targetShare: 0.52,
      allowedRotations: [0, 1, 2, 3],
      elevationBias: 0,
      cliffBaseBias: 0,
      neighborAffinity: 0.14,
      maxComfortNeighbors: 3,
    },
    tl: {
      id: 'tl',
      targetShare: 0.26,
      allowedRotations: [0, 1, 3],
      elevationBias: 0.05,
      cliffBaseBias: 0,
      neighborAffinity: 0.08,
      maxComfortNeighbors: 2,
    },
    tr: {
      id: 'tr',
      targetShare: 0.17,
      allowedRotations: [0, 1, 3],
      elevationBias: 0.22,
      cliffBaseBias: 0,
      neighborAffinity: -0.18,
      maxComfortNeighbors: 1,
    },
    br: {
      id: 'br',
      targetShare: 0.05,
      allowedRotations: [0, 1],
      elevationBias: -0.9,
      cliffBaseBias: 0.85,
      neighborAffinity: 0.12,
      maxComfortNeighbors: 1,
    },
  },
} as const;

/**
 * Experiment 2B atlas-specific Calm Weighted floor layout preset for `Floor Tile Potential`
 * (`new_asset_1797351017777`). Clones the exact target shares & geological/clustering weights
 * of `CALM_WEIGHTED_FLOOR_LAYOUT_SPEC` (`bl: 0.52`, `tl: 0.26`, `tr: 0.17`, `br: 0.05`) while
 * locking directional variants strictly to native orientation:
 * - `tl`: `[0, 1, 3]` (0°, 90°, 270°)
 * - `tr`: `[0]` (0° ONLY — screen-horizontal flowing strata never rotate 90° or 270°)
 * - `bl`: `[0, 1, 2, 3]` (0°, 90°, 180°, 270°)
 * - `br`: `[0]` (0° ONLY — twin diagonal damp seepage channels never flip perpendicular)
 */
export const FLOOR_TILE_POTENTIAL_CALM_LAYOUT_SPEC: WeightedFloorLayoutSpec = {
  id: 'floor_tile_potential_calm_v1',
  seed: CALM_WEIGHTED_FLOOR_LAYOUT_SPEC.seed,
  placementOrder: CALM_WEIGHTED_FLOOR_LAYOUT_SPEC.placementOrder,
  rules: {
    bl: {
      ...CALM_WEIGHTED_FLOOR_LAYOUT_SPEC.rules.bl,
      allowedRotations: [0, 1, 2, 3],
    },
    tl: {
      ...CALM_WEIGHTED_FLOOR_LAYOUT_SPEC.rules.tl,
      allowedRotations: [0, 1, 3],
    },
    tr: {
      ...CALM_WEIGHTED_FLOOR_LAYOUT_SPEC.rules.tr,
      allowedRotations: [0],
    },
    br: {
      ...CALM_WEIGHTED_FLOOR_LAYOUT_SPEC.rules.br,
      allowedRotations: [0],
    },
  },
} as const;

const VARIANT_HASH_SALTS: Readonly<Record<FourTileAtlasVariantId, number>> = {
  tl: 109,
  tr: 227,
  bl: 353,
  br: 479,
};

const VARIANT_FIELD_OFFSETS: Readonly<Record<FourTileAtlasVariantId, number>> =
  {
    tl: 1.7,
    tr: 4.3,
    bl: 7.9,
    br: 2.3,
  };

/**
 * Computes exact integer tile quotas summing to `totalTiles` via largest-remainder
 * rounding for any `WeightedFloorLayoutSpec`.
 */
function computeLargestRemainderQuotas(
  totalTiles: number,
  spec: WeightedFloorLayoutSpec,
): Record<FourTileAtlasVariantId, number> {
  const quotas: Record<FourTileAtlasVariantId, number> = {
    tl: 0,
    tr: 0,
    bl: 0,
    br: 0,
  };
  if (totalTiles <= 0) return quotas;

  const order = spec.placementOrder;
  let shareSum = 0;
  for (const id of order) {
    shareSum += Math.max(0, spec.rules[id].targetShare);
  }
  const norm = shareSum > 0 ? shareSum : order.length;

  const entries: Array<{
    id: FourTileAtlasVariantId;
    floorVal: number;
    remainder: number;
    orderIdx: number;
  }> = [];

  let allocated = 0;
  for (let i = 0; i < order.length; i++) {
    const id = order[i];
    const share = shareSum > 0 ? Math.max(0, spec.rules[id].targetShare) : 1;
    const exact = (totalTiles * share) / norm;
    const floorVal = Math.floor(exact);
    quotas[id] = floorVal;
    allocated += floorVal;
    entries.push({
      id,
      floorVal,
      remainder: exact - floorVal,
      orderIdx: i,
    });
  }

  let leftover = totalTiles - allocated;
  if (leftover > 0) {
    entries.sort(
      (a, b) =>
        b.remainder - a.remainder ||
        spec.rules[b.id].targetShare - spec.rules[a.id].targetShare ||
        a.orderIdx - b.orderIdx,
    );
    for (let i = 0; i < leftover; i++) {
      const target = entries[i % entries.length];
      quotas[target.id] += 1;
    }
  }

  return quotas;
}

/**
 * Deterministically assigns per-tile UV rotations from each variant's `allowedRotations`
 * to break orthogonal/diagonal identical repeats and cross-variant fracture alignment
 * without ever violating directional lighting constraints.
 */
function assignAntiClashRotations(
  cols: number,
  rows: number,
  assigned: readonly (readonly FourTileAtlasVariantId[])[],
  spec: WeightedFloorLayoutSpec,
): Map<string, FloorTileAssignment> {
  const layout = new Map<string, FloorTileAssignment>();
  const rotGrid: Array<Array<TileUvRotation>> = Array.from(
    {length: rows},
    () => new Array<TileUvRotation>(cols).fill(0),
  );

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const variant = assigned[r][c];
      const rule = spec.rules[variant];
      const allowed: readonly TileUvRotation[] =
        rule.allowedRotations.length > 0 ? rule.allowedRotations : [0];

      const isFractured = variant === 'tl' || variant === 'tr';

      const northVar = r > 0 ? assigned[r - 1][c] : null;
      const northRot = r > 0 ? rotGrid[r - 1][c] : null;
      const westVar = c > 0 ? assigned[r][c - 1] : null;
      const westRot = c > 0 ? rotGrid[r][c - 1] : null;
      const nwVar = r > 0 && c > 0 ? assigned[r - 1][c - 1] : null;
      const nwRot = r > 0 && c > 0 ? rotGrid[r - 1][c - 1] : null;
      const neVar = r > 0 && c + 1 < cols ? assigned[r - 1][c + 1] : null;
      const neRot = r > 0 && c + 1 < cols ? rotGrid[r - 1][c + 1] : null;

      let bestRot: TileUvRotation = allowed[0];
      let bestScore = -Infinity;

      for (let i = 0; i < allowed.length; i++) {
        const rot = allowed[i];
        let score = 0;

        // Orthogonal neighbors (N, W)
        if (northVar !== null && northRot === rot) {
          if (northVar === variant) {
            score -= 10.0;
          } else if (
            isFractured &&
            (northVar === 'tl' || northVar === 'tr')
          ) {
            score -= 1.5;
          }
        }
        if (westVar !== null && westRot === rot) {
          if (westVar === variant) {
            score -= 10.0;
          } else if (isFractured && (westVar === 'tl' || westVar === 'tr')) {
            score -= 1.5;
          }
        }

        // Diagonal neighbors (NW, NE)
        if (nwVar === variant && nwRot === rot) {
          score -= 3.5;
        }
        if (neVar === variant && neRot === rot) {
          score -= 3.5;
        }

        // Deterministic tie-break keeps variation natural without overriding clash penalties
        score +=
          deterministicUnitHash(
            c * 7 + rot * 13,
            r * 11 + rot * 17,
            spec.seed + 919,
          ) * 0.6;

        if (score > bestScore) {
          bestScore = score;
          bestRot = rot;
        }
      }

      rotGrid[r][c] = bestRot;
      layout.set(`${c},${r}`, {variant, uvRot: bestRot});
    }
  }

  return layout;
}

/**
 * Pure, read-only, grid-agnostic builder computing deterministic variant placement
 * and anti-clash UV rotations from any `BattlefieldGrid` and `WeightedFloorLayoutSpec`.
 */
export function buildWeightedFloorLayout(
  grid: BattlefieldGrid,
  spec: WeightedFloorLayoutSpec,
): Map<string, FloorTileAssignment> {
  const cols = grid.cols;
  const rows = grid.rows;
  const totalTiles = cols * rows;
  if (totalTiles <= 0 || spec.placementOrder.length === 0) {
    return new Map<string, FloorTileAssignment>();
  }

  let minElev = Infinity;
  let maxElev = -Infinity;
  const elevMatrix: number[][] = [];
  for (let r = 0; r < rows; r++) {
    const rowArr: number[] = [];
    for (let c = 0; c < cols; c++) {
      const e = grid.getElevation(c, r) ?? 0;
      rowArr.push(e);
      if (e < minElev) minElev = e;
      if (e > maxElev) maxElev = e;
    }
    elevMatrix.push(rowArr);
  }
  if (!Number.isFinite(minElev)) minElev = 0;
  if (!Number.isFinite(maxElev)) maxElev = minElev;
  const elevRange = Math.max(0, maxElev - minElev);

  interface GenericTileMetric {
    readonly col: number;
    readonly row: number;
    readonly elev: number;
    readonly normElev: number;
    readonly elevSigned: number;
    readonly hasHigherNeighbor: boolean;
    readonly higherNeighborCount: number;
    readonly lowerNeighborCount: number;
    readonly isLowestElev: boolean;
  }

  const allMetrics: GenericTileMetric[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const elev = elevMatrix[r][c];
      let higherNeighborCount = 0;
      let lowerNeighborCount = 0;
      for (const [dc, dr] of ORTHO_DIRS) {
        const nc = c + dc;
        const nr = r + dr;
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        const nbElev = elevMatrix[nr][nc];
        if (nbElev > elev) {
          higherNeighborCount += 1;
        } else if (nbElev < elev) {
          lowerNeighborCount += 1;
        }
      }
      const normElev = elevRange > 0 ? (elev - minElev) / elevRange : 0;
      const elevSigned = elevRange > 0 ? normElev * 2 - 1 : 0;
      allMetrics.push({
        col: c,
        row: r,
        elev,
        normElev,
        elevSigned,
        hasHigherNeighbor: higherNeighborCount > 0,
        higherNeighborCount,
        lowerNeighborCount,
        isLowestElev: elev === minElev,
      });
    }
  }

  const quotas = computeLargestRemainderQuotas(totalTiles, spec);
  const assigned: Array<Array<FourTileAtlasVariantId | null>> = Array.from(
    {length: rows},
    () => new Array<FourTileAtlasVariantId | null>(cols).fill(null),
  );

  const countNeighborsOfVariant = (
    c: number,
    r: number,
    variant: FourTileAtlasVariantId,
    dirs: readonly (readonly [number, number])[],
  ): number => {
    let count = 0;
    for (const [dc, dr] of dirs) {
      const nc = c + dc;
      const nr = r + dr;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      if (assigned[nr][nc] === variant) count += 1;
    }
    return count;
  };

  const finalVariant = spec.placementOrder[spec.placementOrder.length - 1];

  for (let pIdx = 0; pIdx < spec.placementOrder.length - 1; pIdx++) {
    const variant = spec.placementOrder[pIdx];
    const rule = spec.rules[variant];
    const targetCount = quotas[variant];
    if (targetCount <= 0) continue;

    const placedCoords: Array<{col: number; row: number}> = [];
    const fieldSeed =
      (spec.seed % 997) * 0.017 + VARIANT_FIELD_OFFSETS[variant];
    const hashSalt = spec.seed + VARIANT_HASH_SALTS[variant];
    const isRareDamp = rule.elevationBias <= -0.5 && rule.cliffBaseBias > 0;
    const isSpreadVariant = rule.neighborAffinity < 0;

    for (let step = 0; step < targetCount; step++) {
      let bestTile: GenericTileMetric | null = null;
      let bestScore = -Infinity;

      for (let i = 0; i < allMetrics.length; i++) {
        const m = allMetrics[i];
        if (assigned[m.row][m.col] !== null) continue;

        // Generic terrain score driven strictly by normalized elevation & cliff adjacency
        const elevScore = m.elevSigned * rule.elevationBias;
        const cliffBaseScore = m.hasHigherNeighbor
          ? rule.cliffBaseBias * (0.75 + 0.25 * Math.min(2, m.higherNeighborCount))
          : 0;
        const lowBasinBonus =
          isRareDamp && elevRange > 0 ? (m.isLowestElev ? 0.65 : -1.25) : 0;
        const ridgeLipBonus =
          rule.elevationBias > 0.1 && m.lowerNeighborCount > 0
            ? 0.14 * Math.min(2, m.lowerNeighborCount)
            : 0;
        const baseTerrainScore =
          elevScore + cliffBaseScore + lowBasinBonus + ridgeLipBonus;

        // Multi-octave deterministic spatial noise (zero hardcoded map dimensions)
        const macroField = smoothGeologicalField(m.col, m.row, fieldSeed);
        const fineHash = deterministicUnitHash(m.col, m.row, hashSalt);
        const deterministicNoise =
          (macroField - 0.5) * 0.42 + (fineHash - 0.5) * 0.34;

        // Neighbor clustering & anti-clump terms
        const sameOrtho = countNeighborsOfVariant(
          m.col,
          m.row,
          variant,
          ORTHO_DIRS,
        );
        const sameDiag = countNeighborsOfVariant(
          m.col,
          m.row,
          variant,
          DIAG_DIRS,
        );

        let neighborTerm = 0;
        let overClumpPenalty = 0;
        if (sameOrtho <= rule.maxComfortNeighbors) {
          neighborTerm = sameOrtho * rule.neighborAffinity;
        } else {
          neighborTerm = rule.maxComfortNeighbors * rule.neighborAffinity;
          overClumpPenalty += (sameOrtho - rule.maxComfortNeighbors) * 0.9;
        }

        // Prevent chaining past maxComfortNeighbors by checking if any orthogonal
        // same-variant neighbor is already at/above its comfort neighbor limit
        if (sameOrtho > 0 && rule.maxComfortNeighbors <= 2) {
          let saturatedOrthoNeighbors = 0;
          for (const [dc, dr] of ORTHO_DIRS) {
            const nc = m.col + dc;
            const nr = m.row + dr;
            if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
            if (assigned[nr][nc] !== variant) continue;
            const nbOwnSame = countNeighborsOfVariant(
              nc,
              nr,
              variant,
              ORTHO_DIRS,
            );
            if (nbOwnSame >= rule.maxComfortNeighbors) {
              saturatedOrthoNeighbors += 1;
            }
          }
          if (saturatedOrthoNeighbors > 0) {
            overClumpPenalty +=
              saturatedOrthoNeighbors * (rule.maxComfortNeighbors === 1 ? 1.45 : 0.42);
          }
        }

        if (isRareDamp && sameDiag > 0) {
          overClumpPenalty += sameDiag * 0.35;
        } else if (rule.maxComfortNeighbors === 2 && sameDiag >= 2) {
          overClumpPenalty += (sameDiag - 1) * 0.22;
        }

        // Mild local spatial-spread penalty prevents concentrating fractured or rare
        // variants into a single corner of the battlefield
        let spatialConcentrationPenalty = 0;
        if (isSpreadVariant) {
          for (let j = 0; j < placedCoords.length; j++) {
            const p = placedCoords[j];
            const dc = m.col - p.col;
            const dr = m.row - p.row;
            const distSq = dc * dc + dr * dr;
            if (distSq <= 5) {
              spatialConcentrationPenalty += 0.28 / Math.max(1, distSq);
            }
          }
        } else if (isRareDamp) {
          for (let j = 0; j < placedCoords.length; j++) {
            const p = placedCoords[j];
            const dc = m.col - p.col;
            const dr = m.row - p.row;
            const distSq = dc * dc + dr * dr;
            if (distSq >= 2 && distSq <= 5) {
              spatialConcentrationPenalty += 0.36 / distSq;
            }
          }
        }

        const score =
          baseTerrainScore +
          deterministicNoise +
          neighborTerm -
          overClumpPenalty -
          spatialConcentrationPenalty;

        if (score > bestScore) {
          bestScore = score;
          bestTile = m;
        }
      }

      if (!bestTile) break;
      assigned[bestTile.row][bestTile.col] = variant;
      placedCoords.push({col: bestTile.col, row: bestTile.row});
    }
  }

  // Remaining unassigned tiles receive the dominant calm fill variant (`bl`)
  const completedGrid: FourTileAtlasVariantId[][] = [];
  for (let r = 0; r < rows; r++) {
    const rowOut: FourTileAtlasVariantId[] = [];
    for (let c = 0; c < cols; c++) {
      rowOut.push(assigned[r][c] ?? finalVariant);
    }
    completedGrid.push(rowOut);
  }

  return assignAntiClashRotations(cols, rows, completedGrid, spec);
}

/**
 * Summarizes variant counts, percentages, and per-variant rotation distributions
 * for any computed `Map<string, FloorTileAssignment>`.
 */
export function summarizeFloorLayout(
  layout: ReadonlyMap<string, FloorTileAssignment>,
): FloorLayoutSummary {
  const counts: Record<FourTileAtlasVariantId, number> = {
    tl: 0,
    tr: 0,
    bl: 0,
    br: 0,
  };
  const rotationCounts: Record<
    FourTileAtlasVariantId,
    Record<TileUvRotation, number>
  > = {
    tl: {0: 0, 1: 0, 2: 0, 3: 0},
    tr: {0: 0, 1: 0, 2: 0, 3: 0},
    bl: {0: 0, 1: 0, 2: 0, 3: 0},
    br: {0: 0, 1: 0, 2: 0, 3: 0},
  };

  for (const assignment of layout.values()) {
    counts[assignment.variant] += 1;
    rotationCounts[assignment.variant][assignment.uvRot] += 1;
  }

  const total = layout.size;
  const pct = (n: number): number =>
    total > 0 ? Math.round((n / total) * 10000) / 100 : 0;

  return {
    total,
    counts,
    percentages: {
      tl: pct(counts.tl),
      tr: pct(counts.tr),
      bl: pct(counts.bl),
      br: pct(counts.br),
    },
    rotationCounts,
  };
}
