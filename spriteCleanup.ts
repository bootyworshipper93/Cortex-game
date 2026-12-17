/**
 * Temporary, reversible runtime offscreen-canvas cleanup helper for
 * "Veyrath current best" (`assets/images/new_asset_1797261237467.png`).
 *
 * Non-destructive by design:
 * - Never modifies the source PNG or HTMLImageElement.
 * - Runs strictly once per loaded image (cached via WeakMap).
 * - Uses a conservative exterior-only 4-connected flood fill seeded strictly
 *   from outer canvas borders so the dark plum-indigo outline acts as an
 *   impermeable barrier protecting all interior character pixels (head, hands,
 *   cyan eyes, deep teal robes, antique gold trim).
 * - Leaves every preserved pixel's (R, G, B, A) 100% bit-for-bit identical
 *   with zero resampling, zero recoloring, and zero horizontal stretching.
 * - Trims fully transparent bottom rows after exterior magenta glow removal
 *   and dynamically measures the bottom robe hem ground-contact anchor.
 */

export interface CleanedSpriteResult {
  readonly canvas: HTMLCanvasElement;
  readonly originalWidth: number;
  readonly originalHeight: number;
  readonly processedWidth: number;
  readonly processedHeight: number;
  readonly processedAspectRatio: number;
  readonly trimmedBottomRows: number;
  readonly removedGlowPixels: number;
  readonly anchorX: number;
  readonly anchorY: number;
}

const cleanupCache = new WeakMap<HTMLImageElement, CleanedSpriteResult>();

/**
 * Impermeable dark plum-indigo outline guard.
 * Protects opaque and near-opaque dark outline pixels around the bottom hem,
 * robes, collar, and cranium so the exterior flood fill can never nibble into
 * or cross the character's outline.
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
 * Conservative classifier for exterior magenta/fuchsia glow pixels reachable
 * from the outer canvas border. Any ambiguous pixel returns `false` so it is
 * preserved bit-for-bit untouched.
 */
function isExteriorMagentaGlow(
  r: number,
  g: number,
  b: number,
  a: number,
  y: number,
  height: number,
): boolean {
  if (a === 0) return false;
  if (isProtectedDarkOutline(r, g, b, a)) return false;

  const rbMin = r < b ? r : b;
  const rbAvg = (r + b) * 0.5;
  const magentaExcess = rbMin - g;
  const avgMagentaExcess = rbAvg - g;
  const maxCh = r > g ? (r > b ? r : b) : g > b ? g : b;
  const minCh = r < g ? (r < b ? r : b) : g < b ? g : b;
  const chroma = maxCh - minCh;
  const inBottomGlowZone = y >= Math.floor(height * 0.8);

  // 1. Faint exterior alpha mist (especially bottom exterior glow fade-out)
  if (a <= 24) {
    if (inBottomGlowZone && (r > g + 4 || b > g + 4 || a <= 10)) {
      return true;
    }
    if (a <= 16 && magentaExcess >= 14) {
      return true;
    }
  }

  // 2. Soft semi-transparent exterior magenta glow halo (0 < a < 245)
  if (a < 245) {
    if (
      r >= 85 &&
      b >= 85 &&
      magentaExcess >= 26 &&
      avgMagentaExcess >= 32 &&
      chroma >= 30 &&
      Math.abs(r - b) <= 85
    ) {
      return true;
    }
    // Softer low-alpha magenta-pink outer mist strictly in the bottom glow zone
    if (
      inBottomGlowZone &&
      a < 110 &&
      r >= 75 &&
      b >= 75 &&
      magentaExcess >= 16 &&
      avgMagentaExcess >= 20 &&
      Math.abs(r - b) <= 75
    ) {
      return true;
    }
    return false;
  }

  // 3. Dense / near-opaque vivid magenta/fuchsia glow core beneath bottom hem.
  // Strict thresholds stay well separated from both dark plum-indigo outline
  // (r <= 96, lum <= 64) and pale lavender skin (g >= 175, low magentaExcess).
  return (
    r >= 104 &&
    b >= 104 &&
    g <= 140 &&
    magentaExcess >= 48 &&
    avgMagentaExcess >= 56 &&
    r >= b - 35 &&
    b >= r - 45
  );
}

/**
 * Removes exterior magenta glow via border-seeded 4-connected BFS, trims newly
 * empty bottom rows 1:1 without scaling, and computes the exact bottom robe hem
 * ground-plane anchor. Results are cached in a WeakMap so processing runs
 * strictly once per loaded image. Returns `null` safely if unavailable or CORS-tainted.
 */
export function cleanExteriorMagentaGlow(
  source: HTMLImageElement | null | undefined,
): CleanedSpriteResult | null {
  if (typeof document === 'undefined' || !source) {
    return null;
  }
  if (!source.complete || source.naturalWidth <= 0 || source.naturalHeight <= 0) {
    return null;
  }

  const cached = cleanupCache.get(source);
  if (cached) {
    return cached;
  }

  const w = source.naturalWidth;
  const h = source.naturalHeight;

  const workCanvas = document.createElement('canvas');
  workCanvas.width = w;
  workCanvas.height = h;
  const workCtx = workCanvas.getContext('2d', {willReadFrequently: true});
  if (!workCtx) {
    return null;
  }

  workCtx.imageSmoothingEnabled = false;
  workCtx.drawImage(source, 0, 0, w, h);

  let imageData: ImageData;
  try {
    imageData = workCtx.getImageData(0, 0, w, h);
  } catch {
    // CORS-safe graceful fallback
    return null;
  }

  const data = imageData.data;
  const totalPixels = w * h;
  const visited = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  let head = 0;
  let tail = 0;

  const trySeed = (x: number, y: number): void => {
    const idx = y * w + x;
    if (visited[idx]) return;
    const off = idx * 4;
    const a = data[off + 3];
    if (
      a === 0 ||
      isExteriorMagentaGlow(data[off], data[off + 1], data[off + 2], a, y, h)
    ) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed strictly from the four outer canvas borders
  for (let x = 0; x < w; x++) {
    trySeed(x, 0);
    if (h > 1) trySeed(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    trySeed(0, y);
    if (w > 1) trySeed(w - 1, y);
  }

  let removedGlowPixels = 0;

  while (head < tail) {
    const idx = queue[head++];
    const off = idx * 4;
    if (data[off + 3] > 0) {
      // Clear confirmed exterior glow pixel cleanly (zero premultiplied fringe)
      data[off] = 0;
      data[off + 1] = 0;
      data[off + 2] = 0;
      data[off + 3] = 0;
      removedGlowPixels += 1;
    }

    const x = idx % w;
    const y = (idx - x) / w;

    if (x > 0) {
      const nIdx = idx - 1;
      if (!visited[nIdx]) {
        const nOff = nIdx * 4;
        const na = data[nOff + 3];
        if (
          na === 0 ||
          isExteriorMagentaGlow(
            data[nOff],
            data[nOff + 1],
            data[nOff + 2],
            na,
            y,
            h,
          )
        ) {
          visited[nIdx] = 1;
          queue[tail++] = nIdx;
        }
      }
    }
    if (x + 1 < w) {
      const nIdx = idx + 1;
      if (!visited[nIdx]) {
        const nOff = nIdx * 4;
        const na = data[nOff + 3];
        if (
          na === 0 ||
          isExteriorMagentaGlow(
            data[nOff],
            data[nOff + 1],
            data[nOff + 2],
            na,
            y,
            h,
          )
        ) {
          visited[nIdx] = 1;
          queue[tail++] = nIdx;
        }
      }
    }
    if (y > 0) {
      const nIdx = idx - w;
      if (!visited[nIdx]) {
        const nOff = nIdx * 4;
        const na = data[nOff + 3];
        if (
          na === 0 ||
          isExteriorMagentaGlow(
            data[nOff],
            data[nOff + 1],
            data[nOff + 2],
            na,
            y - 1,
            h,
          )
        ) {
          visited[nIdx] = 1;
          queue[tail++] = nIdx;
        }
      }
    }
    if (y + 1 < h) {
      const nIdx = idx + w;
      if (!visited[nIdx]) {
        const nOff = nIdx * 4;
        const na = data[nOff + 3];
        if (
          na === 0 ||
          isExteriorMagentaGlow(
            data[nOff],
            data[nOff + 1],
            data[nOff + 2],
            na,
            y + 1,
            h,
          )
        ) {
          visited[nIdx] = 1;
          queue[tail++] = nIdx;
        }
      }
    }
  }

  // Scan upward from y = h - 1 to locate lowest row containing any alpha > 0
  let lastOpaqueRow = -1;
  for (let y = h - 1; y >= 0; y--) {
    const rowStart = y * w * 4;
    const rowEnd = rowStart + w * 4;
    for (let off = rowStart + 3; off < rowEnd; off += 4) {
      if (data[off] > 0) {
        lastOpaqueRow = y;
        break;
      }
    }
    if (lastOpaqueRow >= 0) break;
  }

  if (lastOpaqueRow < 0) {
    return null;
  }

  const processedWidth = w;
  const processedHeight = lastOpaqueRow + 1;
  const trimmedBottomRows = h - processedHeight;
  const processedAspectRatio = processedWidth / processedHeight;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = processedWidth;
  outCanvas.height = processedHeight;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) {
    return null;
  }

  outCtx.imageSmoothingEnabled = false;
  const trimmedImageData = outCtx.createImageData(
    processedWidth,
    processedHeight,
  );
  trimmedImageData.data.set(
    data.subarray(0, processedWidth * processedHeight * 4),
  );
  outCtx.putImageData(trimmedImageData, 0, 0);

  // Measure horizontal solid hem span across lowest 4% band (alpha >= 200)
  const hemBandStartY = Math.max(
    0,
    processedHeight - Math.max(1, Math.round(processedHeight * 0.04)),
  );
  let minX = processedWidth;
  let maxX = -1;
  for (let y = hemBandStartY; y < processedHeight; y++) {
    const rowBase = y * processedWidth;
    for (let x = 0; x < processedWidth; x++) {
      if (data[(rowBase + x) * 4 + 3] >= 200) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }

  // Fallback to any alpha > 0 in the bottom hem band if no alpha >= 200 found
  if (maxX < minX) {
    for (let y = hemBandStartY; y < processedHeight; y++) {
      const rowBase = y * processedWidth;
      for (let x = 0; x < processedWidth; x++) {
        if (data[(rowBase + x) * 4 + 3] > 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
        }
      }
    }
  }

  const anchorX =
    maxX >= minX ? (minX + maxX + 1) / 2 / processedWidth : 0.495;
  const anchorY = Math.min(
    0.995,
    Math.max(0.95, (processedHeight - 2) / processedHeight),
  );

  const result: CleanedSpriteResult = {
    canvas: outCanvas,
    originalWidth: w,
    originalHeight: h,
    processedWidth,
    processedHeight,
    processedAspectRatio,
    trimmedBottomRows,
    removedGlowPixels,
    anchorX,
    anchorY,
  };

  cleanupCache.set(source, result);
  return result;
}
