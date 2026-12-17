/**
 * Milestone 2, Experiment 2 — Cavern Prop Atlas Extractor & Optional Reversible
 * Tonal Grader (`propAtlasExtract.ts`).
 *
 * Slices the revised 5-prop cavern atlas (`new_asset_1797428502238.png`, 944×888)
 * once per loaded `HTMLImageElement` (cached in a WeakMap) without ever modifying
 * the source image on disk or in memory.
 *
 * Layout inside `new_asset_1797428502238.png`:
 *   Top Row (2):    `crystal_cluster` (left), `narrow_pillar` (right)
 *   Bottom Row (3): `broad_pillar` (left), `rubble` (center), `mineral_crust` (right)
 *
 * Provides both unmodified `raw` sprites and optional reversible `graded` copies
 * matching `Steel-Blue Cliff` / `narrow_pillar` cool slate tones while preserving
 * `mineral_crust` cyan-teal seepage veins and dark exterior crevices.
 */

import {
  applyCharcoalCavernGradeToRgba,
  CAVERN_PROP_TONAL_GRADE_CONFIG,
  CHARCOAL_PROP_V1_MATERIAL_GRADES,
  CHARCOAL_PROP_V2_MATERIAL_GRADES,
  type CavernPropTonalGradeConfig,
  type CharcoalCavernMaterialGradeConfig,
} from './constants';

export type CavernPropVariantId =
  | 'crystal_cluster'
  | 'narrow_pillar'
  | 'broad_pillar'
  | 'rubble'
  | 'mineral_crust';

export interface ExtractedPropSprite {
  readonly id: CavernPropVariantId;
  readonly canvas: HTMLCanvasElement;
  readonly width: number;
  readonly height: number;
  /** Source-atlas crop bounds (excluding transparent padding). */
  readonly sourceBounds: {
    readonly x: number;
    readonly y: number;
    readonly w: number;
    readonly h: number;
  };
  /** Transparent extraction padding applied on all 4 sides (px). */
  readonly padPx: number;
  /** Normalized bottom-center ground anchor inside the padded sprite canvas. */
  readonly anchorX: number;
  readonly anchorY: number;
}

export interface ExtractedCavernPropAtlas {
  readonly raw: Readonly<Record<CavernPropVariantId, ExtractedPropSprite>>;
  readonly graded: Readonly<Record<CavernPropVariantId, ExtractedPropSprite>>;
  readonly charcoalGraded: Readonly<
    Record<CavernPropVariantId, ExtractedPropSprite>
  >;
}

const PROP_EXTRACT_PAD_PX = 2;
const ALPHA_FOREGROUND_THRESHOLD = 20;
const MERGE_GAP_PX = 38;
const MIN_SPAN_PIXELS = 8;

interface HorizontalSpan {
  x0: number;
  x1: number;
  pixelCount: number;
}

const propAtlasCache = new WeakMap<
  HTMLImageElement,
  ExtractedCavernPropAtlas
>();

function findHorizontalRowSplit(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): number {
  const rowCounts = new Int32Array(height);
  for (let y = 0; y < height; y += 1) {
    const rowOff = y * width * 4;
    let count = 0;
    for (let x = 0; x < width; x += 1) {
      if (data[rowOff + x * 4 + 3] >= ALPHA_FOREGROUND_THRESHOLD) {
        count += 1;
      }
    }
    rowCounts[y] = count;
  }

  const searchStart = Math.max(0, Math.floor(height * 0.25));
  const searchEnd = Math.min(height - 1, Math.floor(height * 0.75));

  let bestStart = -1;
  let bestEnd = -1;
  let bestLen = 0;
  let curStart = -1;

  for (let y = searchStart; y <= searchEnd; y += 1) {
    if (rowCounts[y] === 0) {
      if (curStart < 0) curStart = y;
    } else if (curStart >= 0) {
      const len = y - curStart;
      if (len > bestLen) {
        bestLen = len;
        bestStart = curStart;
        bestEnd = y - 1;
      }
      curStart = -1;
    }
  }
  if (curStart >= 0) {
    const len = searchEnd - curStart + 1;
    if (len > bestLen) {
      bestLen = len;
      bestStart = curStart;
      bestEnd = searchEnd;
    }
  }

  if (bestLen > 0 && bestStart >= 0 && bestEnd >= bestStart) {
    return Math.floor((bestStart + bestEnd) * 0.5);
  }
  return Math.floor(height * 0.5);
}

function extractRowHorizontalSpans(
  data: Uint8ClampedArray,
  width: number,
  yMin: number,
  yMax: number,
  expectedCount: number,
): HorizontalSpan[] {
  const colCounts = new Int32Array(width);
  for (let y = yMin; y <= yMax; y += 1) {
    const rowOff = y * width * 4;
    for (let x = 0; x < width; x += 1) {
      if (data[rowOff + x * 4 + 3] >= ALPHA_FOREGROUND_THRESHOLD) {
        colCounts[x] += 1;
      }
    }
  }

  const rawRuns: HorizontalSpan[] = [];
  let runStart = -1;
  let runPixels = 0;
  for (let x = 0; x < width; x += 1) {
    const c = colCounts[x];
    if (c > 0) {
      if (runStart < 0) {
        runStart = x;
        runPixels = c;
      } else {
        runPixels += c;
      }
    } else if (runStart >= 0) {
      rawRuns.push({x0: runStart, x1: x - 1, pixelCount: runPixels});
      runStart = -1;
      runPixels = 0;
    }
  }
  if (runStart >= 0) {
    rawRuns.push({x0: runStart, x1: width - 1, pixelCount: runPixels});
  }

  // Filter out isolated single-pixel noise (< MIN_SPAN_PIXELS) when enough real runs remain
  const filteredRuns = rawRuns.filter((r) => r.pixelCount >= MIN_SPAN_PIXELS);
  const runs = filteredRuns.length >= expectedCount ? filteredRuns : rawRuns;
  if (runs.length === 0) return [];

  // Proximity-merge adjacent spans within MERGE_GAP_PX (keeps detached rubble pebbles grouped)
  const merged: HorizontalSpan[] = [{...runs[0]}];
  for (let i = 1; i < runs.length; i += 1) {
    const prev = merged[merged.length - 1];
    const next = runs[i];
    const gap = next.x0 - prev.x1 - 1;
    if (gap <= MERGE_GAP_PX) {
      prev.x1 = next.x1;
      prev.pixelCount += next.pixelCount;
    } else {
      merged.push({...next});
    }
  }

  // If an outlier pebble still produced extra spans, iteratively merge the closest pair
  while (merged.length > expectedCount) {
    let bestIdx = 0;
    let bestGap = Infinity;
    for (let i = 0; i < merged.length - 1; i += 1) {
      const gap = merged[i + 1].x0 - merged[i].x1 - 1;
      if (gap < bestGap) {
        bestGap = gap;
        bestIdx = i;
      }
    }
    merged[bestIdx] = {
      x0: merged[bestIdx].x0,
      x1: merged[bestIdx + 1].x1,
      pixelCount: merged[bestIdx].pixelCount + merged[bestIdx + 1].pixelCount,
    };
    merged.splice(bestIdx + 1, 1);
  }

  // Defensive fallback if an unexpected image yields fewer spans than expected
  while (merged.length > 0 && merged.length < expectedCount) {
    let widestIdx = 0;
    let widestW = -1;
    for (let i = 0; i < merged.length; i += 1) {
      const spanW = merged[i].x1 - merged[i].x0 + 1;
      if (spanW > widestW) {
        widestW = spanW;
        widestIdx = i;
      }
    }
    const target = merged[widestIdx];
    const mid = Math.floor((target.x0 + target.x1) * 0.5);
    const leftHalf: HorizontalSpan = {
      x0: target.x0,
      x1: mid,
      pixelCount: Math.max(1, Math.floor(target.pixelCount * 0.5)),
    };
    const rightHalf: HorizontalSpan = {
      x0: Math.min(target.x1, mid + 1),
      x1: target.x1,
      pixelCount: Math.max(1, target.pixelCount - leftHalf.pixelCount),
    };
    merged.splice(widestIdx, 1, leftHalf, rightHalf);
  }

  return merged;
}

function buildRawPropSprite(
  source: HTMLImageElement,
  data: Uint8ClampedArray,
  atlasWidth: number,
  span: HorizontalSpan,
  yMin: number,
  yMax: number,
  id: CavernPropVariantId,
): ExtractedPropSprite | null {
  let tightX0 = span.x1;
  let tightX1 = span.x0;
  let tightY0 = yMax;
  let tightY1 = yMin;
  let weightedYSum = 0;
  let alphaSum = 0;

  for (let y = yMin; y <= yMax; y += 1) {
    const rowOff = y * atlasWidth * 4;
    for (let x = span.x0; x <= span.x1; x += 1) {
      const a = data[rowOff + x * 4 + 3];
      if (a >= ALPHA_FOREGROUND_THRESHOLD) {
        if (x < tightX0) tightX0 = x;
        if (x > tightX1) tightX1 = x;
        if (y < tightY0) tightY0 = y;
        if (y > tightY1) tightY1 = y;
        weightedYSum += y * a;
        alphaSum += a;
      }
    }
  }

  if (tightX1 < tightX0 || tightY1 < tightY0 || alphaSum <= 0) {
    return null;
  }

  const cropW = tightX1 - tightX0 + 1;
  const cropH = tightY1 - tightY0 + 1;
  const padPx = PROP_EXTRACT_PAD_PX;
  const outW = cropW + padPx * 2;
  const outH = cropH + padPx * 2;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, outW, outH);
  ctx.drawImage(
    source,
    tightX0,
    tightY0,
    cropW,
    cropH,
    padPx,
    padPx,
    cropW,
    cropH,
  );

  const bottomAnchorY = (padPx + cropH - 1) / outH;
  let anchorY = bottomAnchorY;

  // Low ground props (`rubble`, `mineral_crust`) center naturally on their diamond tile
  // using an alpha-weighted visual center shifted slightly toward base (~0.76–0.82).
  if (id === 'rubble' || id === 'mineral_crust') {
    const centroidInPadded = weightedYSum / alphaSum - tightY0 + padPx;
    const centroidNorm = centroidInPadded / outH;
    const blended = centroidNorm * 0.42 + bottomAnchorY * 0.58;
    anchorY = Math.max(0.76, Math.min(0.82, blended));
  }

  return {
    id,
    canvas,
    width: outW,
    height: outH,
    sourceBounds: {x: tightX0, y: tightY0, w: cropW, h: cropH},
    padPx,
    anchorX: 0.5,
    anchorY,
  };
}

function buildBroadPillarExteriorDistanceMap(
  alphaMap: Uint8Array,
  width: number,
  height: number,
): Uint8Array {
  const total = width * height;
  const dist = new Uint8Array(total);
  dist.fill(255);
  const queue = new Int32Array(total);
  let qHead = 0;
  let qTail = 0;

  const seedExterior = (idx: number): void => {
    if (dist[idx] === 255 && alphaMap[idx] < ALPHA_FOREGROUND_THRESHOLD) {
      dist[idx] = 0;
      queue[qTail++] = idx;
    }
  };

  // Seed every canvas-border pixel with alpha < 20
  for (let x = 0; x < width; x += 1) {
    seedExterior(x);
    if (height > 1) {
      seedExterior((height - 1) * width + x);
    }
  }
  for (let y = 1; y < height - 1; y += 1) {
    seedExterior(y * width);
    if (width > 1) {
      seedExterior(y * width + (width - 1));
    }
  }

  // Flood-fill 4-neighbors through all transparent exterior background pixels (alpha < 20)
  while (qHead < qTail) {
    const cur = queue[qHead++];
    const cx = cur % width;
    const cy = (cur - cx) / width;
    if (cx > 0) seedExterior(cur - 1);
    if (cx + 1 < width) seedExterior(cur + 1);
    if (cy > 0) seedExterior(cur - width);
    if (cy + 1 < height) seedExterior(cur + width);
  }

  // 3-ring multi-source BFS outward into foreground pixels (dist = 1, 2, 3; deeper interior = 255)
  qHead = 0;
  qTail = 0;
  const pushRing = (idx: number, nextDist: number): void => {
    if (dist[idx] === 255) {
      dist[idx] = nextDist;
      queue[qTail++] = idx;
    }
  };

  for (let idx = 0; idx < total; idx += 1) {
    if (dist[idx] !== 0) continue;
    const cx = idx % width;
    const cy = (idx - cx) / width;
    if (cx > 0) pushRing(idx - 1, 1);
    if (cx + 1 < width) pushRing(idx + 1, 1);
    if (cy > 0) pushRing(idx - width, 1);
    if (cy + 1 < height) pushRing(idx + width, 1);
  }

  while (qHead < qTail) {
    const cur = queue[qHead++];
    const curDist = dist[cur];
    if (curDist >= 3) continue;
    const nextDist = curDist + 1;
    const cx = cur % width;
    const cy = (cur - cx) / width;
    if (cx > 0) pushRing(cur - 1, nextDist);
    if (cx + 1 < width) pushRing(cur + 1, nextDist);
    if (cy > 0) pushRing(cur - width, nextDist);
    if (cy + 1 < height) pushRing(cur + width, nextDist);
  }

  return dist;
}

function buildGradedPropSprite(
  rawSprite: ExtractedPropSprite,
  cfg: CavernPropTonalGradeConfig = CAVERN_PROP_TONAL_GRADE_CONFIG,
): ExtractedPropSprite {
  // Top-row props (`crystal_cluster`, `narrow_pillar`) already match Steel-Blue Cliff & local light
  if (
    rawSprite.id === 'crystal_cluster' ||
    rawSprite.id === 'narrow_pillar'
  ) {
    return rawSprite;
  }

  const w = rawSprite.width;
  const h = rawSprite.height;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return rawSprite;

  outCtx.imageSmoothingEnabled = false;
  outCtx.drawImage(rawSprite.canvas, 0, 0);

  try {
    const imgData = outCtx.getImageData(0, 0, w, h);
    const px = imgData.data;
    const origAlpha = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i += 1) {
      origAlpha[i] = px[i * 4 + 3];
    }

    const isBroadPillar = rawSprite.id === 'broad_pillar';
    const distFromOutside = isBroadPillar
      ? buildBroadPillarExteriorDistanceMap(origAlpha, w, h)
      : null;

    const isGroundFlat =
      rawSprite.id === 'rubble' || rawSprite.id === 'mineral_crust';
    const isMineralCrust = rawSprite.id === 'mineral_crust';

    for (let y = 0; y < h; y += 1) {
      const rowStart = y * w;
      for (let x = 0; x < w; x += 1) {
        const pIdx = rowStart + x;
        const idx = pIdx * 4;
        const a = origAlpha[pIdx];
        if (a === 0) continue;

        // Solidify enclosed interior rock pixels (`dist >= 3`) on `broad_pillar`'s derived graded copy
        // while keeping exterior anti-aliased silhouette edges (`dist === 1` and `dist === 2`) intact.
        if (distFromOutside !== null && distFromOutside[pIdx] >= 3) {
          if (a >= 48 && a < 255) {
            px[idx + 3] = 255;
          } else if (a >= ALPHA_FOREGROUND_THRESHOLD && a < 48) {
            px[idx + 3] = Math.min(255, Math.round(a * 4.5));
          }
        }

        const r = px[idx];
        const g = px[idx + 1];
        const b = px[idx + 2];
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        const lumNorm = lum / 255;

        // Shadow-preserving stone darkening curve (~26–30% darker midtones, crisp dark crevices)
        const shadowPreserve =
          Math.pow(1 - lumNorm, cfg.shadowPreserveExponent) *
          cfg.shadowPreserveBoost;
        let gain = cfg.baseDarkGain + shadowPreserve;
        let rScale = cfg.redScale;
        let gScale = cfg.greenScale;
        let bScale = cfg.blueScale;

        // Protect cyan-teal mineral seepage veins on `mineral_crust` from turning muddy grey
        if (isMineralCrust && g - r >= 6 && b - r >= 10) {
          const cyanExcess = (g - r - 6) + (b - r - 10);
          const seepageT =
            Math.max(0, Math.min(1, cyanExcess / 24)) *
            cfg.seepageProtectionStrength;
          const protectedGain = Math.min(0.96, gain + 0.22);
          gain = gain + (protectedGain - gain) * seepageT;
          rScale = rScale + (0.96 - rScale) * seepageT;
          gScale = gScale + (1.03 - gScale) * seepageT;
          bScale = bScale + (1.08 - bScale) * seepageT;
        }

        let outR = Math.round(r * gain * rScale);
        let outG = Math.round(g * gain * gScale);
        let outB = Math.round(b * gain * bScale);

        // Subtle outer-rim cooling on ground-flat `rubble` & `mineral_crust` dark perimeter pixels
        if (isGroundFlat && lum <= cfg.rimNeutralizeMaxLum) {
          const touchesTransparent =
            x === 0 ||
            x === w - 1 ||
            y === 0 ||
            y === h - 1 ||
            origAlpha[pIdx - 1] < 24 ||
            origAlpha[pIdx + 1] < 24 ||
            origAlpha[pIdx - w] < 24 ||
            origAlpha[pIdx + w] < 24;
          if (touchesTransparent) {
            outR = Math.min(outR, Math.round(outB * cfg.rimRedToBlueCap));
          }
        }

        px[idx] = Math.max(0, Math.min(255, outR));
        px[idx + 1] = Math.max(0, Math.min(255, outG));
        px[idx + 2] = Math.max(0, Math.min(255, outB));
      }
    }

    outCtx.putImageData(imgData, 0, 0);
  } catch {
    return rawSprite;
  }

  return {
    id: rawSprite.id,
    canvas: outCanvas,
    width: w,
    height: h,
    sourceBounds: rawSprite.sourceBounds,
    padPx: rawSprite.padPx,
    anchorX: rawSprite.anchorX,
    anchorY: rawSprite.anchorY,
  };
}

/**
 * Extracts all 5 cavern props from `new_asset_1797428502238.png` (`944 × 888`)
 * once per loaded `HTMLImageElement` and caches both unmodified `raw` sprites and
 * optional reversible `graded` copies in a WeakMap. Never mutates `source`.
 */
export function extractCavernPropAtlas(
  source: HTMLImageElement,
): ExtractedCavernPropAtlas | null {
  if (!source.complete || source.naturalWidth <= 0 || source.naturalHeight <= 0) {
    return null;
  }

  const cached = propAtlasCache.get(source);
  if (cached) return cached;

  const width = source.naturalWidth;
  const height = source.naturalHeight;

  const probeCanvas = document.createElement('canvas');
  probeCanvas.width = width;
  probeCanvas.height = height;
  const probeCtx = probeCanvas.getContext('2d');
  if (!probeCtx) return null;

  probeCtx.imageSmoothingEnabled = false;
  probeCtx.drawImage(source, 0, 0, width, height);

  let data: Uint8ClampedArray;
  try {
    data = probeCtx.getImageData(0, 0, width, height).data;
  } catch {
    return null;
  }

  // Step A: Split cleanly into Top Row (2 props) and Bottom Row (3 props)
  const splitY = findHorizontalRowSplit(data, width, height);
  const topSpans = extractRowHorizontalSpans(data, width, 0, splitY, 2);
  const bottomSpans = extractRowHorizontalSpans(
    data,
    width,
    Math.min(height - 1, splitY + 1),
    height - 1,
    3,
  );

  if (topSpans.length < 2 || bottomSpans.length < 3) {
    return null;
  }

  // Step B & C: Copy exact tight foreground rects with 2px transparent padding
  const crystalRaw = buildRawPropSprite(
    source,
    data,
    width,
    topSpans[0],
    0,
    splitY,
    'crystal_cluster',
  );
  const narrowRaw = buildRawPropSprite(
    source,
    data,
    width,
    topSpans[1],
    0,
    splitY,
    'narrow_pillar',
  );
  const bottomYMin = Math.min(height - 1, splitY + 1);
  const broadRaw = buildRawPropSprite(
    source,
    data,
    width,
    bottomSpans[0],
    bottomYMin,
    height - 1,
    'broad_pillar',
  );
  const rubbleRaw = buildRawPropSprite(
    source,
    data,
    width,
    bottomSpans[1],
    bottomYMin,
    height - 1,
    'rubble',
  );
  const mineralRaw = buildRawPropSprite(
    source,
    data,
    width,
    bottomSpans[2],
    bottomYMin,
    height - 1,
    'mineral_crust',
  );

  if (!crystalRaw || !narrowRaw || !broadRaw || !rubbleRaw || !mineralRaw) {
    return null;
  }

  const raw: Readonly<Record<CavernPropVariantId, ExtractedPropSprite>> =
    Object.freeze({
      crystal_cluster: crystalRaw,
      narrow_pillar: narrowRaw,
      broad_pillar: broadRaw,
      rubble: rubbleRaw,
      mineral_crust: mineralRaw,
    });

  const graded: Readonly<Record<CavernPropVariantId, ExtractedPropSprite>> =
    Object.freeze({
      crystal_cluster: buildGradedPropSprite(crystalRaw),
      narrow_pillar: buildGradedPropSprite(narrowRaw),
      broad_pillar: buildGradedPropSprite(broadRaw),
      rubble: buildGradedPropSprite(rubbleRaw),
      mineral_crust: buildGradedPropSprite(mineralRaw),
    });

  // Contrast Phase Exp 1: matching Charcoal Cavern derived sprites for V1 stone props
  // (preserves `crystal_cluster` 100% untouched and retains `broad_pillar` interior alpha solidification).
  const charcoalGraded: Readonly<
    Record<CavernPropVariantId, ExtractedPropSprite>
  > = Object.freeze({
    crystal_cluster: graded.crystal_cluster,
    narrow_pillar: applyCharcoalGradeToPropSprite(
      graded.narrow_pillar,
      CHARCOAL_PROP_V1_MATERIAL_GRADES.narrow_pillar,
    ),
    broad_pillar: applyCharcoalGradeToPropSprite(
      graded.broad_pillar,
      CHARCOAL_PROP_V1_MATERIAL_GRADES.broad_pillar,
    ),
    rubble: applyCharcoalGradeToPropSprite(
      graded.rubble,
      CHARCOAL_PROP_V1_MATERIAL_GRADES.rubble,
    ),
    mineral_crust: applyCharcoalGradeToPropSprite(
      graded.mineral_crust,
      CHARCOAL_PROP_V1_MATERIAL_GRADES.mineral_crust,
    ),
  });

  const atlas: ExtractedCavernPropAtlas = Object.freeze({
    raw,
    graded,
    charcoalGraded,
  });
  propAtlasCache.set(source, atlas);
  return atlas;
}

/**
 * Non-destructively applies a Contrast Phase Experiment 1 Charcoal Cavern material
 * grade to a derived prop sprite canvas, never mutating `sprite.canvas` and never
 * modifying `crystal_cluster`.
 */
function applyCharcoalGradeToPropSprite(
  sprite: ExtractedPropSprite,
  cfg: CharcoalCavernMaterialGradeConfig,
): ExtractedPropSprite {
  if (sprite.id === 'crystal_cluster') {
    return sprite;
  }
  const w = sprite.width;
  const h = sprite.height;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return sprite;

  outCtx.imageSmoothingEnabled = false;
  outCtx.drawImage(sprite.canvas, 0, 0);

  try {
    const imgData = outCtx.getImageData(0, 0, w, h);
    applyCharcoalCavernGradeToRgba(imgData.data, cfg);
    outCtx.putImageData(imgData, 0, 0);
  } catch {
    return sprite;
  }

  return {
    id: sprite.id,
    canvas: outCanvas,
    width: w,
    height: h,
    sourceBounds: sprite.sourceBounds,
    padPx: sprite.padPx,
    anchorX: sprite.anchorX,
    anchorY: sprite.anchorY,
  };
}

export interface PropAtlasSearchRegion {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

const CAVERN_PROP_ATLAS_V2_REF_WIDTH = 890;
const CAVERN_PROP_ATLAS_V2_REF_HEIGHT = 866;

/**
 * Verified non-overlapping search regions inside `new_asset_1797442500295.png` (`890 × 866`),
 * staying cleanly inside the transparent gutters around all 5 asymmetric props:
 * - `broad_pillar`    : x ∈ [0, 600),   y ∈ [0, 700)   (dominant left full-diamond-base pillar)
 * - `narrow_pillar`   : x ∈ [600, 890), y ∈ [0, 412)   (upper-right narrow fractured pillar)
 * - `crystal_cluster` : x ∈ [600, 890), y ∈ [412, 700) (middle-right crystal cluster)
 * - `rubble`          : x ∈ [240, 605), y ∈ [700, 866) (bottom-center stone rubble)
 * - `mineral_crust`   : x ∈ [605, 890), y ∈ [700, 866) (bottom-right mineral crust)
 */
export const CAVERN_PROP_ATLAS_V2_REGIONS: Readonly<
  Record<CavernPropVariantId, PropAtlasSearchRegion>
> = Object.freeze({
  broad_pillar: Object.freeze({x: 0, y: 0, w: 600, h: 700}),
  narrow_pillar: Object.freeze({x: 600, y: 0, w: 290, h: 412}),
  crystal_cluster: Object.freeze({x: 600, y: 412, w: 290, h: 288}),
  rubble: Object.freeze({x: 240, y: 700, w: 365, h: 166}),
  mineral_crust: Object.freeze({x: 605, y: 700, w: 285, h: 166}),
});

const propAtlasV2Cache = new WeakMap<
  HTMLImageElement,
  ExtractedCavernPropAtlas
>();

function buildRawV2PropSprite(
  source: HTMLImageElement,
  data: Uint8ClampedArray,
  atlasWidth: number,
  atlasHeight: number,
  region: PropAtlasSearchRegion,
  id: CavernPropVariantId,
): ExtractedPropSprite | null {
  const scaleX = atlasWidth / CAVERN_PROP_ATLAS_V2_REF_WIDTH;
  const scaleY = atlasHeight / CAVERN_PROP_ATLAS_V2_REF_HEIGHT;
  const scanX0 = Math.max(0, Math.min(atlasWidth - 1, Math.floor(region.x * scaleX)));
  const scanY0 = Math.max(0, Math.min(atlasHeight - 1, Math.floor(region.y * scaleY)));
  const scanX1 = Math.max(
    scanX0,
    Math.min(atlasWidth - 1, Math.ceil((region.x + region.w) * scaleX) - 1),
  );
  const scanY1 = Math.max(
    scanY0,
    Math.min(atlasHeight - 1, Math.ceil((region.y + region.h) * scaleY) - 1),
  );

  let tightX0 = scanX1;
  let tightX1 = scanX0;
  let tightY0 = scanY1;
  let tightY1 = scanY0;
  let weightedYSum = 0;
  let alphaSum = 0;

  for (let y = scanY0; y <= scanY1; y += 1) {
    const rowOff = y * atlasWidth * 4;
    for (let x = scanX0; x <= scanX1; x += 1) {
      const a = data[rowOff + x * 4 + 3];
      if (a >= ALPHA_FOREGROUND_THRESHOLD) {
        if (x < tightX0) tightX0 = x;
        if (x > tightX1) tightX1 = x;
        if (y < tightY0) tightY0 = y;
        if (y > tightY1) tightY1 = y;
        weightedYSum += y * a;
        alphaSum += a;
      }
    }
  }

  if (tightX1 < tightX0 || tightY1 < tightY0 || alphaSum <= 0) {
    return null;
  }

  const cropW = tightX1 - tightX0 + 1;
  const cropH = tightY1 - tightY0 + 1;
  const padPx = PROP_EXTRACT_PAD_PX;
  const outW = cropW + padPx * 2;
  const outH = cropH + padPx * 2;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, outW, outH);
  ctx.drawImage(
    source,
    tightX0,
    tightY0,
    cropW,
    cropH,
    padPx,
    padPx,
    cropW,
    cropH,
  );

  let anchorX = 0.5;
  const bottomAnchorY = (padPx + cropH - 1) / outH;
  let anchorY = bottomAnchorY;

  if (id === 'broad_pillar') {
    // Compute exact horizontal midpoint of the bottom-most opaque pixel row (sharp 2:1 diamond V-tip)
    const tipRowOff = tightY1 * atlasWidth * 4;
    let tipMinX = tightX1;
    let tipMaxX = tightX0;
    for (let x = tightX0; x <= tightX1; x += 1) {
      if (data[tipRowOff + x * 4 + 3] >= ALPHA_FOREGROUND_THRESHOLD) {
        if (x < tipMinX) tipMinX = x;
        if (x > tipMaxX) tipMaxX = x;
      }
    }
    if (tipMaxX >= tipMinX) {
      const tipMidX = (tipMinX + tipMaxX) * 0.5;
      anchorX = (padPx + (tipMidX - tightX0) + 0.5) / outW;
    }
  } else if (id === 'rubble' || id === 'mineral_crust') {
    const centroidInPadded = weightedYSum / alphaSum - tightY0 + padPx;
    const centroidNorm = centroidInPadded / outH;
    const blended = centroidNorm * 0.42 + bottomAnchorY * 0.58;
    anchorY = Math.max(0.76, Math.min(0.82, blended));
  }

  return {
    id,
    canvas,
    width: outW,
    height: outH,
    sourceBounds: {x: tightX0, y: tightY0, w: cropW, h: cropH},
    padPx,
    anchorX,
    anchorY,
  };
}

/**
 * Produces a derived copy of a V2 prop sprite with non-destructive exterior-only
 * dark-green chroma-rim neutralization strictly on `dist <= 2` silhouette perimeter pixels.
 * Interior rock and cyan-teal crystal/mineral vein pixels (`dist >= 3` or high blue) remain
 * 100% untouched, and `rawSprite.canvas` is never mutated.
 */
function buildCleanedV2PropSprite(
  rawSprite: ExtractedPropSprite,
): ExtractedPropSprite {
  const w = rawSprite.width;
  const h = rawSprite.height;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return rawSprite;

  outCtx.imageSmoothingEnabled = false;
  outCtx.drawImage(rawSprite.canvas, 0, 0);

  try {
    const imgData = outCtx.getImageData(0, 0, w, h);
    const px = imgData.data;
    const total = w * h;
    const origAlpha = new Uint8Array(total);
    for (let i = 0; i < total; i += 1) {
      origAlpha[i] = px[i * 4 + 3];
    }

    const distFromOutside = buildBroadPillarExteriorDistanceMap(
      origAlpha,
      w,
      h,
    );

    for (let pIdx = 0; pIdx < total; pIdx += 1) {
      const a = origAlpha[pIdx];
      if (a === 0) continue;
      const dist = distFromOutside[pIdx];
      if (dist === 0 || dist > 2) continue;

      const idx = pIdx * 4;
      const r = px[idx];
      const g = px[idx + 1];
      const b = px[idx + 2];
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;

      // Neutralize subtle dark-green chroma-key rim pixels into cool dark steel-slate
      if (g > r + 4 && g > b + 4 && lum <= 80) {
        px[idx + 1] = Math.min(g, Math.round((r + b) * 0.5));
        px[idx + 2] = Math.min(255, b + 3);
      }
    }

    outCtx.putImageData(imgData, 0, 0);
  } catch {
    return rawSprite;
  }

  return {
    id: rawSprite.id,
    canvas: outCanvas,
    width: w,
    height: h,
    sourceBounds: rawSprite.sourceBounds,
    padPx: rawSprite.padPx,
    anchorX: rawSprite.anchorX,
    anchorY: rawSprite.anchorY,
  };
}

/**
 * Maximum tight content widths (px) for Rank 2 alpha-safe progressive `2×`
 * box downsampling on derived V2 prop sprites. Props at or below their target
 * width are kept untouched.
 * - `narrow_pillar` tight crop inside `new_asset_1797442500295.png` is `~213 × 361 px`
 *   (`<= 240 px`, ~2.5× of its ~86 px Extra Compact display width and ~1.05× at 2.4× zoom),
 *   so it is intentionally preserved at native tight resolution rather than 2× halved
 *   (which would soften its crisp vertical basalt bevels at 1.25× Cohesion and 2.4× zoom).
 * - `crystal_cluster` is never shrunk (and active crystal rendering retains sharper V1).
 */
export const CAVERN_PROP_V2_MAX_WORKING_WIDTHS: Readonly<
  Partial<Record<CavernPropVariantId, number>>
> = Object.freeze({
  broad_pillar: 290,
  rubble: 210,
  mineral_crust: 210,
});

export interface CavernPropV2MaterialGradeConfig {
  /** Restrained cool steel-blue / indigo-slate channel balance multipliers. */
  readonly redScale: number;
  readonly greenScale: number;
  readonly blueScale: number;
  /** Bell-shaped midtone lift (`4 * lum * (1 - lum)`) harmonizing darker charcoal midtones. */
  readonly midtoneLift: number;
  /** Cubic `(1 - lum)^3` cool indigo-slate shadow-floor lift (in 0..255 channel units). */
  readonly shadowFloorLift: number;
  /** RGB weighting ratios for cool indigo-slate shadow-floor lift. */
  readonly shadowFloorRgbRatios: readonly [number, number, number];
  /** Selective cyan-teal mineral seepage protection strength (0..1). */
  readonly seepageProtectionStrength: number;
}

/**
 * Dedicated reversible Rank 1 Steel-Blue material grading profiles for derived
 * V2 stone props (`new_asset_1797442500295.png`), referenced against
 * `Steel-Blue Cliff` (`P1`/`P2`), `Steel-Blue Balanced`, and `Floor Tile Potential`.
 * - `narrow_pillar` is calibrated from visual inspection of its upper-right V2 crop:
 *   same cool steel-blue / indigo-slate material family as `broad_pillar` with slightly
 *   more restrained midtone/shadow lifts (`0.075` / `7.0`) so its tighter vertical
 *   fractures and beveled columns stay crisp without flattening or glowing blue.
 * - `crystal_cluster` is omitted (green-rim-cleaned only).
 */
export const CAVERN_PROP_V2_MATERIAL_GRADES: Readonly<
  Partial<Record<CavernPropVariantId, CavernPropV2MaterialGradeConfig>>
> = Object.freeze({
  broad_pillar: Object.freeze({
    redScale: 0.94,
    greenScale: 0.99,
    blueScale: 1.12,
    midtoneLift: 0.085,
    shadowFloorLift: 7.5,
    shadowFloorRgbRatios: Object.freeze([0.78, 0.94, 1.22] as const),
    seepageProtectionStrength: 0,
  }),
  narrow_pillar: Object.freeze({
    redScale: 0.94,
    greenScale: 0.99,
    blueScale: 1.11,
    midtoneLift: 0.075,
    shadowFloorLift: 7.0,
    shadowFloorRgbRatios: Object.freeze([0.78, 0.94, 1.22] as const),
    seepageProtectionStrength: 0,
  }),
  rubble: Object.freeze({
    redScale: 0.95,
    greenScale: 0.99,
    blueScale: 1.1,
    midtoneLift: 0.045,
    shadowFloorLift: 5.5,
    shadowFloorRgbRatios: Object.freeze([0.8, 0.94, 1.18] as const),
    seepageProtectionStrength: 0,
  }),
  mineral_crust: Object.freeze({
    redScale: 0.93,
    greenScale: 0.99,
    blueScale: 1.11,
    midtoneLift: 0.055,
    shadowFloorLift: 6.0,
    shadowFloorRgbRatios: Object.freeze([0.8, 0.94, 1.18] as const),
    seepageProtectionStrength: 0.88,
  }),
});

/**
 * Rank 2 — Alpha-safe progressive `2×` premultiplied-alpha box downsampling for
 * oversized derived V2 prop sprites (`broad_pillar`, `rubble`, `mineral_crust`).
 * - Strips the extraction pad to operate strictly on tight content `(cw × ch)`.
 * - Runs at most 1–2 progressive `2×2` premultiplied-alpha box steps using
 *   `Math.ceil(w / 2)` / `Math.ceil(h / 2)` so diamond corners and silhouettes
 *   never crop and transparent borders have zero dark or white halos.
 * - Re-wraps in exact `PROP_EXTRACT_PAD_PX = 2` padding and re-measures exact
 *   ground anchors (`broad_pillar` bottom V-tip midpoint; ground props blended centroid).
 * - Never mutates `sprite.canvas` and never shrinks `crystal_cluster` or `narrow_pillar`.
 */
export function downsamplePropSpriteProgressive2x(
  sprite: ExtractedPropSprite,
  maxTargetW: number,
): ExtractedPropSprite {
  if (
    sprite.id === 'crystal_cluster' ||
    sprite.id === 'narrow_pillar' ||
    !Number.isFinite(maxTargetW) ||
    maxTargetW <= 0
  ) {
    return sprite;
  }

  const inPad = sprite.padPx;
  const cw = sprite.width - inPad * 2;
  const ch = sprite.height - inPad * 2;
  if (cw <= 0 || ch <= 0 || cw <= maxTargetW) {
    return sprite;
  }

  const srcCtx = sprite.canvas.getContext('2d');
  if (!srcCtx) return sprite;

  let srcImgData: ImageData;
  try {
    srcImgData = srcCtx.getImageData(inPad, inPad, cw, ch);
  } catch {
    return sprite;
  }

  let curW = cw;
  let curH = ch;
  let curData = new Uint8ClampedArray(srcImgData.data);
  let steps = 0;

  while (curW > maxTargetW && steps < 2) {
    const nextW = Math.ceil(curW / 2);
    const nextH = Math.ceil(curH / 2);
    const nextData = new Uint8ClampedArray(nextW * nextH * 4);

    for (let oy = 0; oy < nextH; oy += 1) {
      const sy0 = oy * 2;
      const sy1 = Math.min(sy0 + 1, curH - 1);
      const dstRowOff = oy * nextW * 4;

      for (let ox = 0; ox < nextW; ox += 1) {
        const sx0 = ox * 2;
        const sx1 = Math.min(sx0 + 1, curW - 1);

        let sumR = 0;
        let sumG = 0;
        let sumB = 0;
        let sumA = 0;
        let count = 0;

        for (let sy = sy0; sy <= sy1; sy += 1) {
          const srcRowOff = sy * curW * 4;
          for (let sx = sx0; sx <= sx1; sx += 1) {
            const sOff = srcRowOff + sx * 4;
            const a = curData[sOff + 3];
            sumR += curData[sOff] * a;
            sumG += curData[sOff + 1] * a;
            sumB += curData[sOff + 2] * a;
            sumA += a;
            count += 1;
          }
        }

        let outA = count > 0 ? Math.round(sumA / count) : 0;
        if (outA >= 242) outA = 255;
        else if (outA <= 10) outA = 0;

        const dOff = dstRowOff + ox * 4;
        if (outA > 0 && sumA > 0) {
          nextData[dOff] = Math.max(0, Math.min(255, Math.round(sumR / sumA)));
          nextData[dOff + 1] = Math.max(
            0,
            Math.min(255, Math.round(sumG / sumA)),
          );
          nextData[dOff + 2] = Math.max(
            0,
            Math.min(255, Math.round(sumB / sumA)),
          );
          nextData[dOff + 3] = outA;
        } else {
          nextData[dOff] = 0;
          nextData[dOff + 1] = 0;
          nextData[dOff + 2] = 0;
          nextData[dOff + 3] = 0;
        }
      }
    }

    curData = nextData;
    curW = nextW;
    curH = nextH;
    steps += 1;
  }

  const outPad = PROP_EXTRACT_PAD_PX;
  const paddedW = curW + outPad * 2;
  const paddedH = curH + outPad * 2;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = paddedW;
  outCanvas.height = paddedH;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return sprite;

  const outImg = outCtx.createImageData(paddedW, paddedH);
  const outPx = outImg.data;
  for (let y = 0; y < curH; y += 1) {
    const srcStart = y * curW * 4;
    const dstStart = ((y + outPad) * paddedW + outPad) * 4;
    outPx.set(curData.subarray(srcStart, srcStart + curW * 4), dstStart);
  }
  outCtx.putImageData(outImg, 0, 0);

  let anchorX = 0.5;
  const bottomAnchorY = (outPad + curH - 1) / paddedH;
  let anchorY = bottomAnchorY;

  if (sprite.id === 'broad_pillar') {
    // Re-measure exact horizontal midpoint of bottom-most opaque row (diamond V-tip)
    let tipRow = curH - 1;
    let tipMinX = curW;
    let tipMaxX = -1;
    for (let y = curH - 1; y >= 0; y -= 1) {
      const rowOff = y * curW * 4;
      for (let x = 0; x < curW; x += 1) {
        if (curData[rowOff + x * 4 + 3] >= ALPHA_FOREGROUND_THRESHOLD) {
          if (x < tipMinX) tipMinX = x;
          if (x > tipMaxX) tipMaxX = x;
        }
      }
      if (tipMaxX >= tipMinX) {
        tipRow = y;
        break;
      }
    }
    if (tipMaxX >= tipMinX) {
      const tipMidX = (tipMinX + tipMaxX) * 0.5;
      anchorX = (outPad + tipMidX + 0.5) / paddedW;
      anchorY = (outPad + tipRow) / paddedH;
    }
  } else if (sprite.id === 'rubble' || sprite.id === 'mineral_crust') {
    let weightedYSum = 0;
    let alphaSum = 0;
    for (let y = 0; y < curH; y += 1) {
      const rowOff = y * curW * 4;
      for (let x = 0; x < curW; x += 1) {
        const a = curData[rowOff + x * 4 + 3];
        if (a >= ALPHA_FOREGROUND_THRESHOLD) {
          weightedYSum += y * a;
          alphaSum += a;
        }
      }
    }
    if (alphaSum > 0) {
      const centroidInPadded = weightedYSum / alphaSum + outPad;
      const centroidNorm = centroidInPadded / paddedH;
      const blended = centroidNorm * 0.42 + bottomAnchorY * 0.58;
      anchorY = Math.max(0.76, Math.min(0.82, blended));
    } else {
      anchorY = sprite.anchorY;
    }
  }

  return {
    id: sprite.id,
    canvas: outCanvas,
    width: paddedW,
    height: paddedH,
    sourceBounds: {
      x: sprite.sourceBounds.x,
      y: sprite.sourceBounds.y,
      w: curW,
      h: curH,
    },
    padPx: outPad,
    anchorX,
    anchorY,
  };
}

/**
 * Applies restrained Rank 1 Steel-Blue material grading to a derived V2 stone prop
 * canvas (never mutating `sprite.canvas` or the original source atlas):
 * - Bell-shaped midtone lift (`4 * lum * (1 - lum)`) harmonizing darker charcoal midtones
 * - Restrained cool steel-blue / indigo-slate channel balance with highlight guard (`lum > 0.72`)
 * - Cubic `(1 - lum)^3` cool indigo-slate shadow-floor lift softening near-black ink crevices
 * - Selective cyan-teal mineral vein protection (`mineral_crust`) preserving vivid seepage
 */
function applySteelBlueV2MaterialGrade(
  sprite: ExtractedPropSprite,
  cfg: CavernPropV2MaterialGradeConfig,
): ExtractedPropSprite {
  const w = sprite.width;
  const h = sprite.height;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return sprite;

  outCtx.imageSmoothingEnabled = false;
  outCtx.drawImage(sprite.canvas, 0, 0);

  try {
    const imgData = outCtx.getImageData(0, 0, w, h);
    const px = imgData.data;
    const [sfR, sfG, sfB] = cfg.shadowFloorRgbRatios;

    for (let i = 0; i < px.length; i += 4) {
      const a = px[i + 3];
      if (a === 0) continue;

      const r = px[i];
      const g = px[i + 1];
      const b = px[i + 2];
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const oneMinusLum = Math.max(0, 1 - lum);

      // Gently damp channel & lift adjustments in upper highlights so bevels stay clean
      const highlightDamp =
        lum > 0.72 ? Math.max(0.25, 1 - ((lum - 0.72) / 0.28) * 0.75) : 1;

      // Protect cyan-teal mineral seepage veins on `mineral_crust` from muting into stone
      let seepageProtect = 0;
      if (cfg.seepageProtectionStrength > 0 && g - r >= 6 && b - r >= 10) {
        const cyanExcess = g - r - 6 + (b - r - 10);
        seepageProtect =
          Math.max(0, Math.min(1, cyanExcess / 22)) *
          cfg.seepageProtectionStrength;
      }

      const stoneWeight = (1 - seepageProtect) * highlightDamp;
      const midtoneBell = 4 * lum * oneMinusLum;
      const midtoneGain = 1 + cfg.midtoneLift * midtoneBell * stoneWeight;

      const rScaleEff = 1 + (cfg.redScale - 1) * stoneWeight;
      const gScaleEff =
        1 + (cfg.greenScale - 1) * stoneWeight + seepageProtect * 0.03;
      const bScaleEff =
        1 + (cfg.blueScale - 1) * stoneWeight + seepageProtect * 0.04;

      const shadowWeight =
        oneMinusLum * oneMinusLum * oneMinusLum * (1 - seepageProtect);
      const shadowLift = cfg.shadowFloorLift * shadowWeight;

      const outR = Math.round(r * midtoneGain * rScaleEff + shadowLift * sfR);
      const outG = Math.round(g * midtoneGain * gScaleEff + shadowLift * sfG);
      const outB = Math.round(b * midtoneGain * bScaleEff + shadowLift * sfB);

      px[i] = Math.max(0, Math.min(255, outR));
      px[i + 1] = Math.max(0, Math.min(255, outG));
      px[i + 2] = Math.max(0, Math.min(255, outB));
    }

    outCtx.putImageData(imgData, 0, 0);
  } catch {
    return sprite;
  }

  return {
    id: sprite.id,
    canvas: outCanvas,
    width: w,
    height: h,
    sourceBounds: sprite.sourceBounds,
    padPx: sprite.padPx,
    anchorX: sprite.anchorX,
    anchorY: sprite.anchorY,
  };
}

/**
 * Produces a derived V2 `graded` prop sprite without mutating `rawSprite`:
 * 1. Exterior-only `dist <= 2` dark-green chroma-rim neutralization FIRST (prevents green bleed).
 * 2. Rank 2 alpha-safe progressive `2×` downsampling ONLY for oversized V2 props (`broad_pillar`,
 *    `rubble`, `mineral_crust`; `narrow_pillar` stays at native ~213 px tight resolution).
 * 3. Rank 1 dedicated Steel-Blue material grading on `broad_pillar`, `narrow_pillar`, `rubble`,
 *    and `mineral_crust` (`crystal_cluster` remains green-cleaned only).
 */
export function buildGradedV2PropSprite(
  rawSprite: ExtractedPropSprite,
): ExtractedPropSprite {
  const cleaned = buildCleanedV2PropSprite(rawSprite);

  const maxWorkingWidth = CAVERN_PROP_V2_MAX_WORKING_WIDTHS[rawSprite.id];
  const sized =
    maxWorkingWidth !== undefined
      ? downsamplePropSpriteProgressive2x(cleaned, maxWorkingWidth)
      : cleaned;

  const gradeConfig = CAVERN_PROP_V2_MATERIAL_GRADES[rawSprite.id];
  if (!gradeConfig) {
    return sized;
  }

  return applySteelBlueV2MaterialGrade(sized, gradeConfig);
}

/**
 * Produces a derived V2 `charcoalGraded` prop sprite without mutating `rawSprite`:
 * 1. Exterior-only `dist <= 2` dark-green chroma-rim neutralization FIRST.
 * 2. Rank 2 alpha-safe progressive `2×` downsampling for oversized V2 props (`broad_pillar`,
 *    `rubble`, `mineral_crust`; `narrow_pillar` stays at native ~213 px tight resolution).
 * 3. Contrast Phase Exp 1 Charcoal Cavern grading on `broad_pillar`, `narrow_pillar`,
 *    `rubble`, and `mineral_crust` (strongly protecting cyan-teal veins; never altering `crystal_cluster`).
 */
export function buildCharcoalGradedV2PropSprite(
  rawSprite: ExtractedPropSprite,
): ExtractedPropSprite {
  const cleaned = buildCleanedV2PropSprite(rawSprite);

  const maxWorkingWidth = CAVERN_PROP_V2_MAX_WORKING_WIDTHS[rawSprite.id];
  const sized =
    maxWorkingWidth !== undefined
      ? downsamplePropSpriteProgressive2x(cleaned, maxWorkingWidth)
      : cleaned;

  if (rawSprite.id === 'crystal_cluster') {
    return sized;
  }

  const charcoalCfg = CHARCOAL_PROP_V2_MATERIAL_GRADES[rawSprite.id];
  return applyCharcoalGradeToPropSprite(sized, charcoalCfg);
}

/**
 * Extracts all 5 asymmetric cavern props from `new_asset_1797442500295.png` (`890 × 866`)
 * once per loaded `HTMLImageElement` using explicit non-overlapping gutter regions and
 * dynamic tight-bounds scanning. Caches both unmodified original-resolution `raw` sprites
 * and derived green-cleaned, progressively 2× downsampled, Steel-Blue graded `graded` copies
 * in a WeakMap without ever mutating `source`.
 */
export function extractCavernPropAtlasV2(
  source: HTMLImageElement,
): ExtractedCavernPropAtlas | null {
  if (!source.complete || source.naturalWidth <= 0 || source.naturalHeight <= 0) {
    return null;
  }

  const cached = propAtlasV2Cache.get(source);
  if (cached) return cached;

  const width = source.naturalWidth;
  const height = source.naturalHeight;

  const probeCanvas = document.createElement('canvas');
  probeCanvas.width = width;
  probeCanvas.height = height;
  const probeCtx = probeCanvas.getContext('2d');
  if (!probeCtx) return null;

  probeCtx.imageSmoothingEnabled = false;
  probeCtx.drawImage(source, 0, 0, width, height);

  let data: Uint8ClampedArray;
  try {
    data = probeCtx.getImageData(0, 0, width, height).data;
  } catch {
    return null;
  }

  const broadRaw = buildRawV2PropSprite(
    source,
    data,
    width,
    height,
    CAVERN_PROP_ATLAS_V2_REGIONS.broad_pillar,
    'broad_pillar',
  );
  const narrowRaw = buildRawV2PropSprite(
    source,
    data,
    width,
    height,
    CAVERN_PROP_ATLAS_V2_REGIONS.narrow_pillar,
    'narrow_pillar',
  );
  const crystalRaw = buildRawV2PropSprite(
    source,
    data,
    width,
    height,
    CAVERN_PROP_ATLAS_V2_REGIONS.crystal_cluster,
    'crystal_cluster',
  );
  const rubbleRaw = buildRawV2PropSprite(
    source,
    data,
    width,
    height,
    CAVERN_PROP_ATLAS_V2_REGIONS.rubble,
    'rubble',
  );
  const mineralRaw = buildRawV2PropSprite(
    source,
    data,
    width,
    height,
    CAVERN_PROP_ATLAS_V2_REGIONS.mineral_crust,
    'mineral_crust',
  );

  if (!broadRaw || !narrowRaw || !crystalRaw || !rubbleRaw || !mineralRaw) {
    return null;
  }

  const raw: Readonly<Record<CavernPropVariantId, ExtractedPropSprite>> =
    Object.freeze({
      crystal_cluster: crystalRaw,
      narrow_pillar: narrowRaw,
      broad_pillar: broadRaw,
      rubble: rubbleRaw,
      mineral_crust: mineralRaw,
    });

  const graded: Readonly<Record<CavernPropVariantId, ExtractedPropSprite>> =
    Object.freeze({
      crystal_cluster: buildGradedV2PropSprite(crystalRaw),
      narrow_pillar: buildGradedV2PropSprite(narrowRaw),
      broad_pillar: buildGradedV2PropSprite(broadRaw),
      rubble: buildGradedV2PropSprite(rubbleRaw),
      mineral_crust: buildGradedV2PropSprite(mineralRaw),
    });

  const charcoalGraded: Readonly<
    Record<CavernPropVariantId, ExtractedPropSprite>
  > = Object.freeze({
    crystal_cluster: graded.crystal_cluster,
    narrow_pillar: buildCharcoalGradedV2PropSprite(narrowRaw),
    broad_pillar: buildCharcoalGradedV2PropSprite(broadRaw),
    rubble: buildCharcoalGradedV2PropSprite(rubbleRaw),
    mineral_crust: buildCharcoalGradedV2PropSprite(mineralRaw),
  });

  const atlas: ExtractedCavernPropAtlas = Object.freeze({
    raw,
    graded,
    charcoalGraded,
  });
  propAtlasV2Cache.set(source, atlas);
  return atlas;
}
