/**
 * Non-destructive, reversible runtime load-time palette matching for Veyrath's
 * North/West directional sprite strip (`new_asset_1796942037237`) referenced
 * against the untouched East/South strip (`veyrath_iso_refined_movement_poc`).
 *
 * Operates strictly on an offscreen `<canvas>` copy of the North strip:
 * - Preserves exact dimensions (`970×769`), transparent alpha channel, 3-frame
 *   layout, and fixed bottom-center foot anchors.
 * - Uses smooth soft-edge material masks for (1) Robe Teal and (2) Bronze Trim.
 * - Leaves all unmasked pixels (dark outlines, pale alabaster & blush-rose
 *   cranium/hands/tendrils, dark slate boots, matte dark orb) bit-for-bit identical.
 * - Preserves pixel-art shading folds, highlights, midtones, and shadows via
 *   monotonic quantile luminance transfer + luminance-banded hue/saturation mapping.
 */

export interface MaterialBandSummary {
  pixelCount: number;
  medianHue: number;
  medianSat: number;
  medianLum: number;
}

export interface PaletteMatchStats {
  tealRef: MaterialBandSummary;
  tealSrc: MaterialBandSummary;
  tealModifiedPixels: number;
  bronzeRef: MaterialBandSummary;
  bronzeSrc: MaterialBandSummary;
  bronzeModifiedPixels: number;
}

export interface PaletteMatchResult {
  canvas: HTMLCanvasElement | null;
  applied: boolean;
  fallbackReason: string | null;
  stats: PaletteMatchStats | null;
}

interface HslSample {
  h: number; // [0, 360)
  s: number; // [0, 1]
  l: number; // [0, 1]
}

interface BandStats {
  meanH: number;
  meanS: number;
  stdS: number;
}

interface MaterialDistribution {
  count: number;
  quantilesL: number[]; // length QUANTILE_K (trimmed 2%..98%)
  bands: BandStats[]; // length BAND_COUNT
  medianHue: number;
  medianSat: number;
  medianLum: number;
}

const QUANTILE_K = 17;
const BAND_COUNT = 5;
const MIN_SAMPLES_FOR_TRANSFER = 40;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function wrapHue(h: number): number {
  const m = h % 360;
  return m < 0 ? m + 360 : m;
}

/** Shortest signed angular difference from `fromDeg` to `toDeg` in (-180, 180]. */
function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  let d = (toDeg - fromDeg) % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

function lerpAngle(aDeg: number, bDeg: number, t: number): number {
  return wrapHue(aDeg + shortestAngleDelta(aDeg, bDeg) * t);
}

/** Converts sRGB [0..255] to HSL (h in [0,360), s/l/c in [0,1]). */
function rgbToHslChroma(
  r: number,
  g: number,
  b: number,
): {h: number; s: number; l: number; c: number} {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = rn > gn ? (rn > bn ? rn : bn) : gn > bn ? gn : bn;
  const min = rn < gn ? (rn < bn ? rn : bn) : gn < bn ? gn : bn;
  const c = max - min;
  const l = (max + min) * 0.5;

  if (c <= 1e-6) {
    return {h: 0, s: 0, l, c: 0};
  }

  const s = c / (1 - Math.abs(2 * l - 1));
  let hSeg = 0;
  if (max === rn) {
    hSeg = ((gn - bn) / c) % 6;
  } else if (max === gn) {
    hSeg = (bn - rn) / c + 2;
  } else {
    hSeg = (rn - gn) / c + 4;
  }
  const h = wrapHue(hSeg * 60);
  return {h, s: clamp(s, 0, 1), l: clamp(l, 0, 1), c};
}

function hueToRgbChannel(p: number, q: number, tInput: number): number {
  let t = tInput;
  if (t < 0) t += 1;
  if (t > 1) t -= 1;
  if (t < 1 / 6) return p + (q - p) * 6 * t;
  if (t < 1 / 2) return q;
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
  return p;
}

/** Converts HSL (h in [0,360), s/l in [0,1]) back to sRGB [0..255]. */
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hc = wrapHue(h) / 360;
  const sc = clamp(s, 0, 1);
  const lc = clamp(l, 0, 1);

  if (sc <= 1e-6) {
    const v = Math.round(lc * 255);
    return [v, v, v];
  }

  const q = lc < 0.5 ? lc * (1 + sc) : lc + sc - lc * sc;
  const p = 2 * lc - q;
  const r = hueToRgbChannel(p, q, hc + 1 / 3);
  const g = hueToRgbChannel(p, q, hc);
  const b = hueToRgbChannel(p, q, hc - 1 / 3);
  return [
    clamp(Math.round(r * 255), 0, 255),
    clamp(Math.round(g * 255), 0, 255),
    clamp(Math.round(b * 255), 0, 255),
  ];
}

/**
 * Material Mask 1 — Robe Teal Pixels.
 * Selects cyan/emerald-teal/petrol robe pixels (`h ~ 145°–216°`, sufficient
 * saturation & chroma, above the dark outline floor `L >= 0.10`, and below bright
 * cyan eye emissions / pale alabaster skin). Cleanly excludes dark plum/black
 * outlines, near-neutral dark slate boots & orb, stray green edge speckles, and skin.
 */
function getTealMaskWeight(h: number, s: number, l: number, c: number): number {
  if (h < 144 || h > 218 || s < 0.14 || c < 0.045 || l < 0.1 || l > 0.64) {
    return 0;
  }
  const wHue =
    smoothstep(144, 154, h) * (1 - smoothstep(206, 218, h));
  const wSat = smoothstep(0.14, 0.21, s);
  const wChroma = smoothstep(0.045, 0.075, c);
  const wLum =
    smoothstep(0.1, 0.135, l) * (1 - smoothstep(0.56, 0.64, l));
  return wHue * wSat * wChroma * wLum;
}

/**
 * Material Mask 2 — Tarnished Bronze Trim Pixels.
 * Selects warm tarnished-bronze / ochre-brown trim pixels (`h ~ 18°–60°`,
 * `s >= 0.14`, mid-to-low luminance `0.14 <= L <= 0.65`) while staying strictly
 * separated from pale ivory/alabaster skin (`L > 0.65`), blush-rose head/hand
 * shadows (`h < 18°` or `h > 320°`), dark outlines, and teal robes.
 */
function getBronzeMaskWeight(
  h: number,
  s: number,
  l: number,
  c: number,
): number {
  if (h < 18 || h > 60 || s < 0.14 || c < 0.055 || l < 0.14 || l > 0.65) {
    return 0;
  }
  const wHue = smoothstep(18, 23, h) * (1 - smoothstep(53, 60, h));
  const wSat = smoothstep(0.14, 0.21, s);
  const wChroma = smoothstep(0.055, 0.09, c);
  const wLum =
    smoothstep(0.14, 0.19, l) * (1 - smoothstep(0.58, 0.65, l));
  return wHue * wSat * wChroma * wLum;
}

function circularMeanDeg(hues: number[]): number {
  if (hues.length === 0) return 0;
  let sinSum = 0;
  let cosSum = 0;
  for (let i = 0; i < hues.length; i++) {
    const rad = (hues[i] * Math.PI) / 180;
    sinSum += Math.sin(rad);
    cosSum += Math.cos(rad);
  }
  if (Math.abs(sinSum) < 1e-8 && Math.abs(cosSum) < 1e-8) {
    return hues[0];
  }
  return wrapHue((Math.atan2(sinSum, cosSum) * 180) / Math.PI);
}

function sampleSortedQuantile(sorted: number[], frac: number): number {
  const n = sorted.length;
  if (n === 0) return 0;
  const pos = clamp(frac * (n - 1), 0, n - 1);
  const lo = Math.floor(pos);
  const hi = Math.min(n - 1, lo + 1);
  const t = pos - lo;
  return sorted[lo] + (sorted[hi] - sorted[lo]) * t;
}

function buildDistribution(samples: HslSample[]): MaterialDistribution | null {
  const n = samples.length;
  if (n < MIN_SAMPLES_FOR_TRANSFER) return null;

  const byLum = samples.slice().sort((a, b) => a.l - b.l);
  const sortedL = byLum.map((p) => p.l);
  const sortedS = samples.map((p) => p.s).sort((a, b) => a - b);

  const quantilesL: number[] = [];
  for (let k = 0; k < QUANTILE_K; k++) {
    // Trim extreme 2% tails so isolated edge pixels never distort curve endpoints
    const frac = 0.02 + (k / (QUANTILE_K - 1)) * 0.96;
    quantilesL.push(sampleSortedQuantile(sortedL, frac));
  }

  const bands: BandStats[] = [];
  for (let b = 0; b < BAND_COUNT; b++) {
    const start = Math.floor((b * n) / BAND_COUNT);
    const end = Math.max(start + 1, Math.floor(((b + 1) * n) / BAND_COUNT));
    const sliceH: number[] = [];
    let sumS = 0;
    const count = end - start;
    for (let i = start; i < end; i++) {
      sliceH.push(byLum[i].h);
      sumS += byLum[i].s;
    }
    const meanS = sumS / count;
    let varS = 0;
    for (let i = start; i < end; i++) {
      const ds = byLum[i].s - meanS;
      varS += ds * ds;
    }
    bands.push({
      meanH: circularMeanDeg(sliceH),
      meanS,
      stdS: Math.sqrt(varS / count),
    });
  }

  return {
    count: n,
    quantilesL,
    bands,
    medianHue: circularMeanDeg(samples.map((p) => p.h)),
    medianSat: sampleSortedQuantile(sortedS, 0.5),
    medianLum: sampleSortedQuantile(sortedL, 0.5),
  };
}

function toSummary(dist: MaterialDistribution | null): MaterialBandSummary {
  if (!dist) {
    return {pixelCount: 0, medianHue: 0, medianSat: 0, medianLum: 0};
  }
  return {
    pixelCount: dist.count,
    medianHue: Math.round(dist.medianHue * 10) / 10,
    medianSat: Math.round(dist.medianSat * 1000) / 1000,
    medianLum: Math.round(dist.medianLum * 1000) / 1000,
  };
}

function sampleBandStats(dist: MaterialDistribution, rankP: number): BandStats {
  const maxIdx = dist.bands.length - 1;
  const pos = clamp(rankP * maxIdx, 0, maxIdx);
  const lo = Math.floor(pos);
  const hi = Math.min(maxIdx, lo + 1);
  const t = pos - lo;
  const a = dist.bands[lo];
  const b = dist.bands[hi];
  return {
    meanH: lerpAngle(a.meanH, b.meanH, t),
    meanS: a.meanS + (b.meanS - a.meanS) * t,
    stdS: a.stdS + (b.stdS - a.stdS) * t,
  };
}

/**
 * Maps a source pixel's (h, s, l) from `srcDist` into `refDist` while preserving
 * strict monotonic shading folds, local hue variation, and local saturation richness.
 */
function transferMaterialPixel(
  h: number,
  s: number,
  l: number,
  srcDist: MaterialDistribution,
  refDist: MaterialDistribution,
): {h: number; s: number; l: number} {
  const srcQ = srcDist.quantilesL;
  const refQ = refDist.quantilesL;
  const last = QUANTILE_K - 1;

  let rankP = 0.5;
  let targetL = l;

  if (l <= srcQ[0]) {
    rankP = 0;
    const srcSpan = Math.max(0.015, srcQ[2] - srcQ[0]);
    const refSpan = Math.max(0.015, refQ[2] - refQ[0]);
    const slope = clamp(refSpan / srcSpan, 0.55, 1.5);
    targetL = clamp(refQ[0] + (l - srcQ[0]) * slope, 0.06, 0.9);
  } else if (l >= srcQ[last]) {
    rankP = 1;
    const srcSpan = Math.max(0.015, srcQ[last] - srcQ[last - 2]);
    const refSpan = Math.max(0.015, refQ[last] - refQ[last - 2]);
    const slope = clamp(refSpan / srcSpan, 0.55, 1.5);
    targetL = clamp(refQ[last] + (l - srcQ[last]) * slope, 0.06, 0.9);
  } else {
    let lo = 0;
    let hi = last;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (srcQ[mid] <= l) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    const segSpan = srcQ[hi] - srcQ[lo];
    const frac = segSpan > 1e-5 ? clamp((l - srcQ[lo]) / segSpan, 0, 1) : 0.5;
    rankP = (lo + frac) / last;
    targetL = refQ[lo] + (refQ[hi] - refQ[lo]) * frac;
  }

  const srcBand = sampleBandStats(srcDist, rankP);
  const refBand = sampleBandStats(refDist, rankP);

  const deltaH = shortestAngleDelta(srcBand.meanH, refBand.meanH);
  const targetH = wrapHue(h + deltaH);

  const satScale = clamp(
    refBand.stdS / Math.max(0.035, srcBand.stdS),
    0.7,
    1.4,
  );
  const targetS = clamp(refBand.meanS + (s - srcBand.meanS) * satScale, 0.08, 0.92);

  return {h: targetH, s: targetS, l: clamp(targetL, 0.06, 0.9)};
}

function collectMaterialSamples(data: Uint8ClampedArray): {
  teal: HslSample[];
  bronze: HslSample[];
} {
  const teal: HslSample[] = [];
  const bronze: HslSample[] = [];

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] <= 128) continue;
    const {h, s, l, c} = rgbToHslChroma(data[i], data[i + 1], data[i + 2]);
    // Sample core mask pixels (weight >= 0.5) so soft-edge boundary pixels
    // never dilute the true material distributions.
    const wTeal = getTealMaskWeight(h, s, l, c);
    if (wTeal >= 0.5) {
      teal.push({h, s, l});
      continue;
    }
    const wBronze = getBronzeMaskWeight(h, s, l, c);
    if (wBronze >= 0.5) {
      bronze.push({h, s, l});
    }
  }

  return {teal, bronze};
}

/**
 * Runs a single load-time offscreen `<canvas>` pass that returns a palette-matched
 * runtime copy of `sourceNorthImg` aligned to `referenceEastImg`'s teal robe and
 * bronze trim distributions, leaving both original `HTMLImageElement` instances
 * completely unmodified. Gracefully falls back to `canvas: null` if pixel reading
 * is unavailable (e.g. tainted canvas).
 */
export function createPaletteMatchedNorthStrip(
  referenceEastImg: HTMLImageElement | null | undefined,
  sourceNorthImg: HTMLImageElement | null | undefined,
): PaletteMatchResult {
  if (typeof document === 'undefined') {
    return {
      canvas: null,
      applied: false,
      fallbackReason: 'Document unavailable',
      stats: null,
    };
  }
  if (
    !referenceEastImg ||
    !referenceEastImg.complete ||
    referenceEastImg.naturalWidth <= 0 ||
    referenceEastImg.naturalHeight <= 0
  ) {
    return {
      canvas: null,
      applied: false,
      fallbackReason: 'Reference East/South strip not ready',
      stats: null,
    };
  }
  if (
    !sourceNorthImg ||
    !sourceNorthImg.complete ||
    sourceNorthImg.naturalWidth <= 0 ||
    sourceNorthImg.naturalHeight <= 0
  ) {
    return {
      canvas: null,
      applied: false,
      fallbackReason: 'Source North/West strip not ready',
      stats: null,
    };
  }

  try {
    // 1. Read-only pixel extraction from Reference East/South strip
    const refCanvas = document.createElement('canvas');
    refCanvas.width = referenceEastImg.naturalWidth;
    refCanvas.height = referenceEastImg.naturalHeight;
    const refCtx = refCanvas.getContext('2d', {willReadFrequently: true});
    if (!refCtx) {
      return {
        canvas: null,
        applied: false,
        fallbackReason: 'Unable to acquire 2D context for reference strip',
        stats: null,
      };
    }
    refCtx.imageSmoothingEnabled = false;
    refCtx.drawImage(referenceEastImg, 0, 0);
    const refImageData = refCtx.getImageData(
      0,
      0,
      refCanvas.width,
      refCanvas.height,
    );

    // 2. Non-destructive copy of Source North/West strip at exact native dimensions (970×769)
    const outCanvas = document.createElement('canvas');
    outCanvas.width = sourceNorthImg.naturalWidth;
    outCanvas.height = sourceNorthImg.naturalHeight;
    const outCtx = outCanvas.getContext('2d', {willReadFrequently: true});
    if (!outCtx) {
      return {
        canvas: null,
        applied: false,
        fallbackReason: 'Unable to acquire 2D context for North copy',
        stats: null,
      };
    }
    outCtx.imageSmoothingEnabled = false;
    outCtx.drawImage(sourceNorthImg, 0, 0);
    const outImageData = outCtx.getImageData(
      0,
      0,
      outCanvas.width,
      outCanvas.height,
    );

    // 3. Build empirical per-material distributions from both strips
    const refSamples = collectMaterialSamples(refImageData.data);
    const srcSamples = collectMaterialSamples(outImageData.data);

    const tealRefDist = buildDistribution(refSamples.teal);
    const tealSrcDist = buildDistribution(srcSamples.teal);
    const bronzeRefDist = buildDistribution(refSamples.bronze);
    const bronzeSrcDist = buildDistribution(srcSamples.bronze);

    const canMatchTeal = Boolean(tealRefDist && tealSrcDist);
    const canMatchBronze = Boolean(bronzeRefDist && bronzeSrcDist);

    if (!canMatchTeal && !canMatchBronze) {
      return {
        canvas: null,
        applied: false,
        fallbackReason: 'Insufficient masked material pixels for transfer',
        stats: null,
      };
    }

    // 4. Apply selective tonal-preserving transfer with soft-edge weights
    const data = outImageData.data;
    let tealModifiedPixels = 0;
    let bronzeModifiedPixels = 0;

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a <= 128) continue;

      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const {h, s, l, c} = rgbToHslChroma(r, g, b);

      let w = 0;
      let target: {h: number; s: number; l: number} | null = null;

      if (canMatchTeal && tealSrcDist && tealRefDist) {
        const wTeal = getTealMaskWeight(h, s, l, c);
        if (wTeal > 0) {
          w = wTeal;
          target = transferMaterialPixel(h, s, l, tealSrcDist, tealRefDist);
          tealModifiedPixels += 1;
        }
      }

      if (!target && canMatchBronze && bronzeSrcDist && bronzeRefDist) {
        const wBronze = getBronzeMaskWeight(h, s, l, c);
        if (wBronze > 0) {
          w = wBronze;
          target = transferMaterialPixel(h, s, l, bronzeSrcDist, bronzeRefDist);
          bronzeModifiedPixels += 1;
        }
      }

      if (!target || w <= 0) {
        // Unmasked pixel (outlines, alabaster/blush-rose skin, dark slate boots,
        // matte dark orb): leave RGB & alpha bit-for-bit identical.
        continue;
      }

      const [tr, tg, tb] = hslToRgb(target.h, target.s, target.l);
      data[i] = clamp(Math.round(r + (tr - r) * w), 0, 255);
      data[i + 1] = clamp(Math.round(g + (tg - g) * w), 0, 255);
      data[i + 2] = clamp(Math.round(b + (tb - b) * w), 0, 255);
      // Alpha data[i + 3] preserved bit-for-bit untouched
    }

    outCtx.putImageData(outImageData, 0, 0);

    return {
      canvas: outCanvas,
      applied: true,
      fallbackReason: null,
      stats: {
        tealRef: toSummary(tealRefDist),
        tealSrc: toSummary(tealSrcDist),
        tealModifiedPixels,
        bronzeRef: toSummary(bronzeRefDist),
        bronzeSrc: toSummary(bronzeSrcDist),
        bronzeModifiedPixels,
      },
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Canvas pixel access blocked';
    return {
      canvas: null,
      applied: false,
      fallbackReason: message,
      stats: null,
    };
  }
}
