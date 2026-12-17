/**
 * Isolated 1×3 Cavern Cliff Atlas Extraction, Border Trimming & Cliff Distribution
 *
 * Non-destructively processes `assets/images/new_asset_1797338589712.png` (`902 × 517`,
 * 1×3 horizontal strip of three unsheared vertical steel-blue cavern cliff panels:
 * `p1` layered strata, `p2` fractured vertical fissure, `p3` damp mineral crevices)
 * once at load time:
 * 1. Dynamically locates the three vertical panel spans on the transparent canvas.
 * 2. Surgically trims warm-brown/ochre hairline outer borders and semi-transparent
 *    edges per side without over-cropping genuine cool steel-blue stone.
 * 3. Outputs 100% opaque, nearest-neighbor-preserved panel canvases cached in a
 *    `WeakMap` (source `HTMLImageElement` remains 100% untouched).
 * 4. Deterministically assigns every exposed cliff face `(col, row, edgeIndex)` across
 *    a `BattlefieldGrid` (read-only):
 *    - `p1`: primary dominant layered cavern cliff (~78–85%)
 *    - `p2`: strictly 3 well-spaced, visually prominent tall `H2` cliff faces (`safeVMin = 0.17`)
 *    - `p3`: sparse damp mineral crevices in low-elevation cliff bases & recessed damp
 *      pockets aligned with `BR` damp floor tiles (~12–18%)
 */

import {
  applyCharcoalCavernGradeToRgba,
  CHARCOAL_CLIFF_MATERIAL_GRADE,
} from './constants';
import {buildSteelBlueAtlasDistribution} from './floorAtlasExtract';
import type {BattlefieldGrid} from './src/battlefield';

export type CavernCliffPanelId = 'p1' | 'p2' | 'p3';

export interface ExtractedCliffPanel {
  readonly id: CavernCliffPanelId;
  readonly label: string;
  readonly canvas: HTMLCanvasElement;
  readonly rawBounds: {minX: number; minY: number; maxX: number; maxY: number};
  readonly trimmedBounds: {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    width: number;
    height: number;
  };
  readonly borderTrimPx: {
    left: number;
    right: number;
    top: number;
    bottom: number;
  };
  readonly safeVMin: number;
}

export interface ExtractedCavernCliffAtlas {
  readonly panels: Record<CavernCliffPanelId, ExtractedCliffPanel>;
  readonly sourceWidth: number;
  readonly sourceHeight: number;
}

export interface CliffDistributionSummary {
  readonly totalExposedFaces: number;
  readonly counts: Record<CavernCliffPanelId, number>;
  readonly percentages: Record<CavernCliffPanelId, number>;
  readonly p2FaceKeys: readonly string[];
  readonly p3FaceKeys: readonly string[];
}

const PANEL_ORDER: readonly CavernCliffPanelId[] = ['p1', 'p2', 'p3'] as const;

const PANEL_LABELS: Readonly<Record<CavernCliffPanelId, string>> = {
  p1: 'Layered Cavern Strata',
  p2: 'Fractured Fissure Cliff',
  p3: 'Damp Mineral Cliff',
};

const PANEL_SAFE_V_MIN: Readonly<Record<CavernCliffPanelId, number>> = {
  p1: 0.0,
  p2: 0.17,
  p3: 0.0,
};

/**
 * Cardinal edge neighbor offsets matching `IsoPreviewEngine.ts`'s `TILE_EDGE_NEIGHBORS`:
 *   0: North (0, -1)
 *   1: East  (1,  0) — front-right at 0°
 *   2: South (0,  1) — front-left at 0°
 *   3: West  (-1, 0)
 */
const CLIFF_EDGE_NEIGHBORS: readonly {
  readonly edgeIndex: number;
  readonly dCol: number;
  readonly dRow: number;
}[] = [
  {edgeIndex: 0, dCol: 0, dRow: -1},
  {edgeIndex: 1, dCol: 1, dRow: 0},
  {edgeIndex: 2, dCol: 0, dRow: 1},
  {edgeIndex: 3, dCol: -1, dRow: 0},
] as const;

const MAX_BORDER_TRIM_PX = 14;
const MIN_TRIMMED_WIDTH = 180;
const MIN_TRIMMED_HEIGHT = 360;
const MIN_SPAN_WIDTH_PX = 48;
const OPAQUE_SCAN_ALPHA = 200;

const cliffAtlasCache = new WeakMap<
  HTMLImageElement,
  ExtractedCavernCliffAtlas
>();

const charcoalCliffAtlasCache = new WeakMap<
  HTMLImageElement,
  ExtractedCavernCliffAtlas
>();

/**
 * Identifies semi-transparent outer fringe or warm-brown/ochre hairline frame artifacts
 * surrounding the cool steel-blue/slate cavern cliff panels without classifying dark
 * neutral interior rock crevices (`max(r, g, b) <= 32`) as warm borders.
 */
function isWarmBrownOrEdgeArtifact(
  r: number,
  g: number,
  b: number,
  a: number,
): boolean {
  if (a < 245) return true;
  const maxCh = Math.max(r, g, b);
  if (maxCh > 32 && r - b >= 8 && r >= g - 2) {
    return true;
  }
  return false;
}

function isNearBlackFramePixel(
  r: number,
  g: number,
  b: number,
  a: number,
): boolean {
  return a >= 245 && r <= 24 && g <= 24 && b <= 28;
}

function measureColumnBorderStats(
  data: Uint8ClampedArray,
  imgW: number,
  x: number,
  yLo: number,
  yHi: number,
): {artifactFrac: number; uniformDarkFrac: number} {
  const span = Math.max(1, yHi - yLo + 1);
  const margin = Math.floor(span * 0.05);
  const startY = Math.min(yHi, yLo + margin);
  const endY = Math.max(startY, yHi - margin);
  let total = 0;
  let artifacts = 0;
  let nearBlack = 0;

  for (let y = startY; y <= endY; y++) {
    const off = (y * imgW + x) * 4;
    const r = data[off];
    const g = data[off + 1];
    const b = data[off + 2];
    const a = data[off + 3];
    total += 1;
    if (isWarmBrownOrEdgeArtifact(r, g, b, a)) artifacts += 1;
    if (isNearBlackFramePixel(r, g, b, a)) nearBlack += 1;
  }

  const denom = Math.max(1, total);
  return {
    artifactFrac: artifacts / denom,
    uniformDarkFrac: nearBlack / denom,
  };
}

function measureRowBorderStats(
  data: Uint8ClampedArray,
  imgW: number,
  y: number,
  xLo: number,
  xHi: number,
): {artifactFrac: number; uniformDarkFrac: number} {
  const span = Math.max(1, xHi - xLo + 1);
  const margin = Math.floor(span * 0.05);
  const startX = Math.min(xHi, xLo + margin);
  const endX = Math.max(startX, xHi - margin);
  let total = 0;
  let artifacts = 0;
  let nearBlack = 0;
  const rowOff = y * imgW;

  for (let x = startX; x <= endX; x++) {
    const off = (rowOff + x) * 4;
    const r = data[off];
    const g = data[off + 1];
    const b = data[off + 2];
    const a = data[off + 3];
    total += 1;
    if (isWarmBrownOrEdgeArtifact(r, g, b, a)) artifacts += 1;
    if (isNearBlackFramePixel(r, g, b, a)) nearBlack += 1;
  }

  const denom = Math.max(1, total);
  return {
    artifactFrac: artifacts / denom,
    uniformDarkFrac: nearBlack / denom,
  };
}

/**
 * Ensures every single pixel in a trimmed panel canvas is 100% opaque (`a === 255`)
 * by filling any stray semi-transparent pixel from its nearest opaque neighbor.
 */
function enforceFullOpacity(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  let imgData: ImageData;
  try {
    imgData = ctx.getImageData(0, 0, w, h);
  } catch {
    return;
  }
  const data = imgData.data;
  let hasHole = false;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 255) {
      hasHole = true;
      break;
    }
  }
  if (!hasHole) return;

  const orig = new Uint8ClampedArray(data);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (orig[idx + 3] === 255) continue;

      let filled = false;
      for (let rad = 1; rad <= 4 && !filled; rad++) {
        for (let dy = -rad; dy <= rad && !filled; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= h) continue;
          for (let dx = -rad; dx <= rad; dx++) {
            if (Math.abs(dx) !== rad && Math.abs(dy) !== rad) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= w) continue;
            const nIdx = (ny * w + nx) * 4;
            if (orig[nIdx + 3] === 255) {
              data[idx] = orig[nIdx];
              data[idx + 1] = orig[nIdx + 1];
              data[idx + 2] = orig[nIdx + 2];
              data[idx + 3] = 255;
              filled = true;
              break;
            }
          }
        }
      }

      if (!filled) {
        data[idx] = 38;
        data[idx + 1] = 48;
        data[idx + 2] = 60;
        data[idx + 3] = 255;
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

/**
 * Fallback non-readback extraction used strictly if CORS blocks `getImageData`.
 * Splits the 1×3 strip into equal thirds with a conservative edge inset so rendering
 * still succeeds cleanly without throwing.
 */
function buildCorsFallbackCliffAtlas(
  source: HTMLImageElement,
  w: number,
  h: number,
): ExtractedCavernCliffAtlas | null {
  const thirdW = Math.floor(w / 3);
  const insetX = Math.max(4, Math.min(18, Math.round(thirdW * 0.06)));
  const insetY = 4;
  const panels = {} as Record<CavernCliffPanelId, ExtractedCliffPanel>;

  for (let i = 0; i < PANEL_ORDER.length; i++) {
    const id = PANEL_ORDER[i];
    const rawMinX = i * thirdW;
    const rawMaxX = i === 2 ? w - 1 : (i + 1) * thirdW - 1;
    const rawMinY = 0;
    const rawMaxY = h - 1;

    const minX = Math.min(rawMaxX, rawMinX + insetX);
    const maxX = Math.max(minX, rawMaxX - insetX);
    const minY = Math.min(rawMaxY, rawMinY + insetY);
    const maxY = Math.max(minY, rawMaxY - insetY);
    const tw = Math.max(1, maxX - minX + 1);
    const th = Math.max(1, maxY - minY + 1);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = tw;
    outCanvas.height = th;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return null;
    outCtx.fillStyle = '#1e2834';
    outCtx.fillRect(0, 0, tw, th);
    outCtx.imageSmoothingEnabled = false;
    outCtx.drawImage(source, minX, minY, tw, th, 0, 0, tw, th);

    panels[id] = {
      id,
      label: PANEL_LABELS[id],
      canvas: outCanvas,
      rawBounds: {minX: rawMinX, minY: rawMinY, maxX: rawMaxX, maxY: rawMaxY},
      trimmedBounds: {minX, minY, maxX, maxY, width: tw, height: th},
      borderTrimPx: {
        left: minX - rawMinX,
        right: rawMaxX - maxX,
        top: minY - rawMinY,
        bottom: rawMaxY - maxY,
      },
      safeVMin: PANEL_SAFE_V_MIN[id],
    };
  }

  return {panels, sourceWidth: w, sourceHeight: h};
}

/**
 * Extracts and caches the three unsheared vertical steel-blue cavern cliff panels
 * (`p1`, `p2`, `p3`) from `assets/images/new_asset_1797338589712.png` (`902 × 517`)
 * once at load time, trimming warm-brown/ochre hairline outer borders while leaving
 * the source `HTMLImageElement` 100% untouched.
 */
export function extractSteelBlueCliffAtlas(
  source: HTMLImageElement,
): ExtractedCavernCliffAtlas | null {
  if (
    !source ||
    !source.complete ||
    source.naturalWidth < 120 ||
    source.naturalHeight < 64
  ) {
    return null;
  }

  const cached = cliffAtlasCache.get(source);
  if (cached) return cached;

  const w = source.naturalWidth;
  const h = source.naturalHeight;

  const workCanvas = document.createElement('canvas');
  workCanvas.width = w;
  workCanvas.height = h;
  const workCtx = workCanvas.getContext('2d');
  if (!workCtx) return null;

  workCtx.imageSmoothingEnabled = false;
  workCtx.clearRect(0, 0, w, h);
  workCtx.drawImage(source, 0, 0, w, h);

  let srcData: Uint8ClampedArray;
  try {
    srcData = workCtx.getImageData(0, 0, w, h).data;
  } catch {
    const fallback = buildCorsFallbackCliffAtlas(source, w, h);
    if (fallback) cliffAtlasCache.set(source, fallback);
    return fallback;
  }

  // Step A — Dynamic horizontal span isolation across columns with a >= 200
  const minOpaqueColPixels = Math.max(16, Math.floor(h * 0.12));
  const detectedSpans: Array<{startX: number; endX: number}> = [];
  let inSpan = false;
  let spanStart = 0;

  for (let x = 0; x < w; x++) {
    let opaqueCount = 0;
    for (let y = 0; y < h; y++) {
      if (srcData[(y * w + x) * 4 + 3] >= OPAQUE_SCAN_ALPHA) {
        opaqueCount += 1;
      }
    }
    const isOpaqueCol = opaqueCount >= minOpaqueColPixels;
    if (isOpaqueCol && !inSpan) {
      inSpan = true;
      spanStart = x;
    } else if (!isOpaqueCol && inSpan) {
      const spanEnd = x - 1;
      if (spanEnd - spanStart + 1 >= MIN_SPAN_WIDTH_PX) {
        detectedSpans.push({startX: spanStart, endX: spanEnd});
      }
      inSpan = false;
    }
  }
  if (inSpan) {
    const spanEnd = w - 1;
    if (spanEnd - spanStart + 1 >= MIN_SPAN_WIDTH_PX) {
      detectedSpans.push({startX: spanStart, endX: spanEnd});
    }
  }

  const panelSpans: Array<{startX: number; endX: number}> =
    detectedSpans.length === 3
      ? detectedSpans
      : [
          {startX: 0, endX: Math.floor(w / 3) - 1},
          {startX: Math.floor(w / 3), endX: Math.floor((w * 2) / 3) - 1},
          {startX: Math.floor((w * 2) / 3), endX: w - 1},
        ];

  const panels = {} as Record<CavernCliffPanelId, ExtractedCliffPanel>;
  const minKeepW = Math.min(MIN_TRIMMED_WIDTH, Math.floor(w / 4));
  const minKeepH = Math.min(MIN_TRIMMED_HEIGHT, Math.floor(h * 0.7));

  for (let i = 0; i < PANEL_ORDER.length; i++) {
    const id = PANEL_ORDER[i];
    const span = panelSpans[i];

    // Tight raw opaque bounding box inside this panel span
    let rawMinX = span.endX;
    let rawMaxX = span.startX;
    let rawMinY = h - 1;
    let rawMaxY = 0;
    let foundOpaque = false;

    for (let y = 0; y < h; y++) {
      const rowOff = y * w;
      for (let x = span.startX; x <= span.endX; x++) {
        if (srcData[(rowOff + x) * 4 + 3] >= OPAQUE_SCAN_ALPHA) {
          foundOpaque = true;
          if (x < rawMinX) rawMinX = x;
          if (x > rawMaxX) rawMaxX = x;
          if (y < rawMinY) rawMinY = y;
          if (y > rawMaxY) rawMaxY = y;
        }
      }
    }

    if (!foundOpaque || rawMaxX <= rawMinX || rawMaxY <= rawMinY) {
      return null;
    }

    // Step B — Surgical per-edge warm-brown/ochre border trimming + 1px safety inset
    let trimLeft = 0;
    while (
      trimLeft < MAX_BORDER_TRIM_PX &&
      rawMaxX - (rawMinX + trimLeft) + 1 > minKeepW
    ) {
      const stats = measureColumnBorderStats(
        srcData,
        w,
        rawMinX + trimLeft,
        rawMinY,
        rawMaxY,
      );
      const isBorder =
        stats.artifactFrac >= 0.3 ||
        (trimLeft < 2 && stats.uniformDarkFrac >= 0.92);
      if (!isBorder) break;
      trimLeft += 1;
    }
    if (
      trimLeft < MAX_BORDER_TRIM_PX &&
      rawMaxX - (rawMinX + trimLeft + 1) + 1 >= minKeepW
    ) {
      trimLeft += 1;
    }

    let trimRight = 0;
    while (
      trimRight < MAX_BORDER_TRIM_PX &&
      rawMaxX - trimRight - (rawMinX + trimLeft) + 1 > minKeepW
    ) {
      const stats = measureColumnBorderStats(
        srcData,
        w,
        rawMaxX - trimRight,
        rawMinY,
        rawMaxY,
      );
      const isBorder =
        stats.artifactFrac >= 0.3 ||
        (trimRight < 2 && stats.uniformDarkFrac >= 0.92);
      if (!isBorder) break;
      trimRight += 1;
    }
    if (
      trimRight < MAX_BORDER_TRIM_PX &&
      rawMaxX - (trimRight + 1) - (rawMinX + trimLeft) + 1 >= minKeepW
    ) {
      trimRight += 1;
    }

    const trimMinX = rawMinX + trimLeft;
    const trimMaxX = rawMaxX - trimRight;

    let trimTop = 0;
    while (
      trimTop < MAX_BORDER_TRIM_PX &&
      rawMaxY - (rawMinY + trimTop) + 1 > minKeepH
    ) {
      const stats = measureRowBorderStats(
        srcData,
        w,
        rawMinY + trimTop,
        trimMinX,
        trimMaxX,
      );
      const isBorder =
        stats.artifactFrac >= 0.3 ||
        (trimTop < 2 && stats.uniformDarkFrac >= 0.92);
      if (!isBorder) break;
      trimTop += 1;
    }
    if (
      trimTop < MAX_BORDER_TRIM_PX &&
      rawMaxY - (rawMinY + trimTop + 1) + 1 >= minKeepH
    ) {
      trimTop += 1;
    }

    let trimBottom = 0;
    while (
      trimBottom < MAX_BORDER_TRIM_PX &&
      rawMaxY - trimBottom - (rawMinY + trimTop) + 1 > minKeepH
    ) {
      const stats = measureRowBorderStats(
        srcData,
        w,
        rawMaxY - trimBottom,
        trimMinX,
        trimMaxX,
      );
      const isBorder =
        stats.artifactFrac >= 0.3 ||
        (trimBottom < 2 && stats.uniformDarkFrac >= 0.92);
      if (!isBorder) break;
      trimBottom += 1;
    }
    if (
      trimBottom < MAX_BORDER_TRIM_PX &&
      rawMaxY - (trimBottom + 1) - (rawMinY + trimTop) + 1 >= minKeepH
    ) {
      trimBottom += 1;
    }

    const trimMinY = rawMinY + trimTop;
    const trimMaxY = rawMaxY - trimBottom;
    const trimmedW = trimMaxX - trimMinX + 1;
    const trimmedH = trimMaxY - trimMinY + 1;

    // Step C — Clean 1:1 opaque panel canvas copy + alpha-integrity clamp
    const panelCanvas = document.createElement('canvas');
    panelCanvas.width = trimmedW;
    panelCanvas.height = trimmedH;
    const panelCtx = panelCanvas.getContext('2d');
    if (!panelCtx) return null;

    panelCtx.imageSmoothingEnabled = false;
    panelCtx.drawImage(
      workCanvas,
      trimMinX,
      trimMinY,
      trimmedW,
      trimmedH,
      0,
      0,
      trimmedW,
      trimmedH,
    );
    enforceFullOpacity(panelCtx, trimmedW, trimmedH);

    panels[id] = {
      id,
      label: PANEL_LABELS[id],
      canvas: panelCanvas,
      rawBounds: {
        minX: rawMinX,
        minY: rawMinY,
        maxX: rawMaxX,
        maxY: rawMaxY,
      },
      trimmedBounds: {
        minX: trimMinX,
        minY: trimMinY,
        maxX: trimMaxX,
        maxY: trimMaxY,
        width: trimmedW,
        height: trimmedH,
      },
      borderTrimPx: {
        left: trimLeft,
        right: trimRight,
        top: trimTop,
        bottom: trimBottom,
      },
      safeVMin: PANEL_SAFE_V_MIN[id],
    };
  }

  const result: ExtractedCavernCliffAtlas = {
    panels,
    sourceWidth: w,
    sourceHeight: h,
  };
  cliffAtlasCache.set(source, result);
  return result;
}

/**
 * Derives and caches the Contrast Phase Experiment 1 Charcoal Cavern cliff panel atlas
 * (`p1`, `p2`, `p3`) from the untouched Steel-Blue Cliff extraction (`extractSteelBlueCliffAtlas`),
 * preserving original PNG and Steel-Blue Cliff canvases 100% untouched.
 */
export function extractCharcoalCavernCliffAtlas(
  source: HTMLImageElement,
): ExtractedCavernCliffAtlas | null {
  const cached = charcoalCliffAtlasCache.get(source);
  if (cached) return cached;

  const baseAtlas = extractSteelBlueCliffAtlas(source);
  if (!baseAtlas) return null;

  const panels = {} as Record<CavernCliffPanelId, ExtractedCliffPanel>;
  for (let i = 0; i < PANEL_ORDER.length; i += 1) {
    const id = PANEL_ORDER[i];
    const basePanel = baseAtlas.panels[id];
    const w = basePanel.canvas.width;
    const h = basePanel.canvas.height;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = w;
    outCanvas.height = h;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return null;

    outCtx.imageSmoothingEnabled = false;
    outCtx.drawImage(basePanel.canvas, 0, 0);

    try {
      const imgData = outCtx.getImageData(0, 0, w, h);
      applyCharcoalCavernGradeToRgba(
        imgData.data,
        CHARCOAL_CLIFF_MATERIAL_GRADE,
      );
      outCtx.putImageData(imgData, 0, 0);
    } catch {
      // CORS-safe fallback preserves extracted panel copy cleanly
    }

    panels[id] = {
      ...basePanel,
      canvas: outCanvas,
    };
  }

  const result: ExtractedCavernCliffAtlas = {
    panels,
    sourceWidth: baseAtlas.sourceWidth,
    sourceHeight: baseAtlas.sourceHeight,
  };
  charcoalCliffAtlasCache.set(source, result);
  return result;
}

// ---------------------------------------------------------------------------
// Deterministic Cliff-Face Distribution
//   - P1: Primary dominant layered cavern cliff (~78–85%)
//   - P2: Strictly 3 well-spaced, visually prominent tall H2 cliff faces
//   - P3: Sparse damp mineral crevices (~12–18%) aligned with low/recessed BR pockets
// ---------------------------------------------------------------------------

interface ExposedCliffFaceRecord {
  readonly key: string;
  readonly col: number;
  readonly row: number;
  readonly edgeIndex: number;
  readonly nCol: number;
  readonly nRow: number;
  readonly elev: number;
  readonly neighborElev: number;
  readonly dropLevels: number;
  readonly isPerimeter: boolean;
  readonly isFrontAtZeroDeg: boolean;
}

function deterministicCliffHash(
  col: number,
  row: number,
  edgeIndex: number,
  salt: number,
): number {
  let h =
    (((col + 19) * 374761393) ^
      ((row + 37) * 668265263) ^
      ((edgeIndex + 7) * 1274126177) ^
      ((salt + 11) * 1442695041)) >>>
    0;
  h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967296;
}

/**
 * Deterministically assigns every exposed cliff face `(col, row, edgeIndex)` on `grid`
 * (read-only) to `'p1' | 'p2' | 'p3'` without using `Math.random()` or mutating `grid`.
 */
export function buildSteelBlueCliffFaceDistribution(
  grid: BattlefieldGrid,
): Map<string, CavernCliffPanelId> {
  const cols = grid.cols;
  const rows = grid.rows;
  const distribution = new Map<string, CavernCliffPanelId>();
  if (cols <= 0 || rows <= 0) return distribution;

  // Read-only floor distribution so P3 aligns naturally with BR damp floor pockets
  const floorDist = buildSteelBlueAtlasDistribution(grid);
  const isBrTile = (c: number, r: number): boolean =>
    floorDist.get(`${c},${r}`) === 'br';

  const hasAdjacentBr = (c: number, r: number): boolean => {
    for (const nb of CLIFF_EDGE_NEIGHBORS) {
      const tc = c + nb.dCol;
      const tr = r + nb.dRow;
      if (tc >= 0 && tc < cols && tr >= 0 && tr < rows && isBrTile(tc, tr)) {
        return true;
      }
    }
    return false;
  };

  // Enumerate every exposed cliff face across all 4 cardinal edges
  const exposedFaces: ExposedCliffFaceRecord[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const elev = grid.getElevation(c, r) ?? 0;
      for (const nb of CLIFF_EDGE_NEIGHBORS) {
        const nCol = c + nb.dCol;
        const nRow = r + nb.dRow;
        const isPerimeter =
          nCol < 0 || nCol >= cols || nRow < 0 || nRow >= rows;

        if (!isPerimeter) {
          const neighborElev = grid.getElevation(nCol, nRow) ?? 0;
          if (neighborElev >= elev) continue;
          exposedFaces.push({
            key: `${c},${r},${nb.edgeIndex}`,
            col: c,
            row: r,
            edgeIndex: nb.edgeIndex,
            nCol,
            nRow,
            elev,
            neighborElev,
            dropLevels: elev - neighborElev,
            isPerimeter: false,
            isFrontAtZeroDeg: nb.edgeIndex === 1 || nb.edgeIndex === 2,
          });
        } else {
          exposedFaces.push({
            key: `${c},${r},${nb.edgeIndex}`,
            col: c,
            row: r,
            edgeIndex: nb.edgeIndex,
            nCol,
            nRow,
            elev,
            neighborElev: 0,
            dropLevels: elev,
            isPerimeter: true,
            isFrontAtZeroDeg: nb.edgeIndex === 1 || nb.edgeIndex === 2,
          });
        }
      }
    }
  }

  if (exposedFaces.length === 0) return distribution;

  // 1. P2 (Fractured vertical fissure — EXACTLY 3 well-spaced tall H2 cliff faces)
  const targetP2 = Math.min(3, exposedFaces.length);
  const tallH2Candidates = exposedFaces.filter(
    (f) => f.elev >= 2 && (f.isPerimeter || f.dropLevels >= 2),
  );
  const p2Pool =
    tallH2Candidates.length >= targetP2
      ? tallH2Candidates
      : exposedFaces.filter((f) => f.elev >= 2).length >= targetP2
        ? exposedFaces.filter((f) => f.elev >= 2)
        : exposedFaces;

  const pickedP2: ExposedCliffFaceRecord[] = [];
  const pickedP2Keys = new Set<string>();

  const scoreP2Candidate = (f: ExposedCliffFaceRecord): number => {
    let score = 0;
    // Strongly favor immediately front-facing faces at default 0° camera rotation
    if (f.isFrontAtZeroDeg) score += 4.0;
    // Favor tallest H2 faces: Δ2 interior drops (64px) and tall H2 outer perimeter cliffs (80–88px)
    if (!f.isPerimeter && f.dropLevels >= 2) score += 1.45;
    else if (f.isPerimeter && f.elev >= 2) score += 1.25;
    // Favor prominent central/mid-arena terraces visible in default camera framing
    if (f.row >= 5 && f.row <= 11) score += 0.9;
    // Keep the recessed (3, 7) damp pocket clean for P3 damp cliffs instead of P2
    if (!f.isPerimeter && f.nCol === 3 && f.nRow === 7) score -= 2.2;
    // Encourage a balanced mix of front-left (South, edge 2) and front-right (East, edge 1)
    if (pickedP2.length > 0) {
      const sameEdgeCount = pickedP2.filter(
        (p) => p.edgeIndex === f.edgeIndex,
      ).length;
      if (sameEdgeCount === 0 && f.isFrontAtZeroDeg) score += 1.1;
      const samePerimeterCount = pickedP2.filter(
        (p) => p.isPerimeter === f.isPerimeter,
      ).length;
      if (samePerimeterCount === 0) score += 0.65;
    }
    // Slight deterministic landmark preference so the 3 picked faces sit cleanly on distinct formations
    score += deterministicCliffHash(f.col, f.row, f.edgeIndex, 31) * 0.25;
    return score;
  };

  for (let slot = 0; slot < targetP2; slot++) {
    let best: ExposedCliffFaceRecord | null = null;
    let bestScore = -Infinity;

    // Enforce wide spacing (Manhattan >= 3) on first pass; relax only if grid is tiny
    for (const minSpacing of [3, 2, 0]) {
      for (const cand of p2Pool) {
        if (pickedP2Keys.has(cand.key)) continue;
        let tooClose = false;
        for (const chosen of pickedP2) {
          const dist =
            Math.abs(cand.col - chosen.col) + Math.abs(cand.row - chosen.row);
          if (dist < minSpacing) {
            tooClose = true;
            break;
          }
        }
        if (tooClose) continue;
        const s = scoreP2Candidate(cand);
        if (s > bestScore) {
          bestScore = s;
          best = cand;
        }
      }
      if (best !== null) break;
    }

    if (best) {
      pickedP2.push(best);
      pickedP2Keys.add(best.key);
      distribution.set(best.key, 'p2');
    }
  }

  // 2. P3 (Damp mineral crevices — ~15% [12–18%] on low-elevation cliff bases & recessed damp pockets)
  const targetP3 = Math.max(
    1,
    Math.min(
      exposedFaces.length - pickedP2.length,
      Math.round(exposedFaces.length * 0.15),
    ),
  );
  const p3Eligible = exposedFaces.filter(
    (f) => !pickedP2Keys.has(f.key) && f.elev <= 1,
  );
  const pickedP3: ExposedCliffFaceRecord[] = [];
  const pickedP3Keys = new Set<string>();

  const scoreP3Candidate = (f: ExposedCliffFaceRecord): number => {
    let score = 0;

    // Top priority: H1 -> H0 cliff faces directly framing the recessed (3, 7, H0) damp pocket
    if (!f.isPerimeter && f.nCol === 3 && f.nRow === 7) {
      score += 4.5;
    }

    // Direct alignment with BR damp floor pockets (from floorAtlasExtract)
    if (!f.isPerimeter && isBrTile(f.nCol, f.nRow)) {
      score += 3.6;
    }
    if (f.isPerimeter && f.elev === 0 && isBrTile(f.col, f.row)) {
      score += 3.3;
    }

    // Immediate adjacency to BR damp floor pockets
    if (!f.isPerimeter && hasAdjacentBr(f.nCol, f.nRow)) {
      score += 1.7;
    }
    if (f.isPerimeter && f.elev === 0 && hasAdjacentBr(f.col, f.row)) {
      score += 1.9;
    }

    // Recessed low-elevation H0 corner / perimeter basin skirts
    const nearCorner =
      (f.col <= 1 || f.col >= cols - 2) && (f.row <= 2 || f.row >= rows - 3);
    if (f.isPerimeter && f.elev === 0 && nearCorner) {
      score += 1.05;
    } else if (f.isPerimeter && f.elev === 0) {
      score += 0.45;
    }

    // Gentle visibility bonus so damp accents read across both default 0° and rotated views
    if (f.isFrontAtZeroDeg) {
      score += 0.35;
    }

    // Keep P3 in organic 1–3 face pockets rather than long solid runs along one edge
    let adjSameEdgeP3 = 0;
    for (const prev of pickedP3) {
      if (prev.edgeIndex !== f.edgeIndex) continue;
      const dist = Math.abs(prev.col - f.col) + Math.abs(prev.row - f.row);
      if (dist === 1) adjSameEdgeP3 += 1;
      else if (dist === 2) adjSameEdgeP3 += 0.4;
    }
    if (adjSameEdgeP3 >= 2) {
      score -= 1.35 * adjSameEdgeP3;
    } else if (adjSameEdgeP3 >= 1) {
      score += 0.25;
    }

    score += deterministicCliffHash(f.col, f.row, f.edgeIndex, 97) * 0.3;
    return score;
  };

  for (let count = 0; count < targetP3; count++) {
    let best: ExposedCliffFaceRecord | null = null;
    let bestScore = -Infinity;

    for (const cand of p3Eligible) {
      if (pickedP3Keys.has(cand.key)) continue;
      const s = scoreP3Candidate(cand);
      if (s > bestScore) {
        bestScore = s;
        best = cand;
      }
    }

    if (!best) break;
    pickedP3.push(best);
    pickedP3Keys.add(best.key);
    distribution.set(best.key, 'p3');
  }

  // 3. P1 (Primary dominant layered cavern strata — all remaining exposed cliff faces)
  for (const face of exposedFaces) {
    if (!distribution.has(face.key)) {
      distribution.set(face.key, 'p1');
    }
  }

  return distribution;
}

/**
 * Summarizes panel counts, percentages, and exact P2/P3 face keys for verification.
 */
export function summarizeSteelBlueCliffDistribution(
  distribution: ReadonlyMap<string, CavernCliffPanelId>,
): CliffDistributionSummary {
  const counts: Record<CavernCliffPanelId, number> = {p1: 0, p2: 0, p3: 0};
  const p2FaceKeys: string[] = [];
  const p3FaceKeys: string[] = [];

  for (const [key, panel] of distribution.entries()) {
    counts[panel] += 1;
    if (panel === 'p2') p2FaceKeys.push(key);
    else if (panel === 'p3') p3FaceKeys.push(key);
  }

  const totalExposedFaces = distribution.size;
  const pct = (n: number): number =>
    totalExposedFaces > 0
      ? Math.round((n / totalExposedFaces) * 1000) / 10
      : 0;

  return {
    totalExposedFaces,
    counts,
    percentages: {
      p1: pct(counts.p1),
      p2: pct(counts.p2),
      p3: pct(counts.p3),
    },
    p2FaceKeys,
    p3FaceKeys,
  };
}
