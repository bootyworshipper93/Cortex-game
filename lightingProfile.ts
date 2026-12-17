/**
 * Stage 1 — Data-Driven Environmental Lighting Profile (`lightingProfile.ts`).
 *
 * Isolates all environmental shading parameters (cavern backdrop, under-slab abyss shadow,
 * floor elevation washes, terrace-base ambient occlusion, tile seams & directional bevels,
 * directional basalt cliff-face shading, and unit contact shadow) into pure immutable data
 * profiles consumed by `IsoPreviewEngine`.
 *
 * - `BASELINE_LIGHTING_PROFILE` (`'baseline'` / Lighting Off) mirrors the original hardcoded
 *   values verbatim across both Base and Cohesion modes for zero baseline drift.
 * - `NATURAL_CAVERN_LIGHTING_PROFILE` (`'natural_cavern'` / Lighting On) applies a restrained
 *   subterranean natural cavern atmosphere with cool indigo-slate shadows and neutral
 *   cool-grey illuminated stone surfaces while leaving character sprites and tactical UI
 *   100% untouched.
 */

import type {CavernMaterialPaletteMode} from './constants';

export type EnvironmentLightingProfileId = 'baseline' | 'natural_cavern';

export const DEFAULT_ENVIRONMENT_LIGHTING_PROFILE: EnvironmentLightingProfileId =
  'natural_cavern';

export type RgbTuple = readonly [number, number, number];

export interface EnvironmentLightingOption {
  readonly id: EnvironmentLightingProfileId;
  readonly label: string;
  readonly title: string;
}

export const ENVIRONMENT_LIGHTING_OPTIONS: readonly EnvironmentLightingOption[] =
  [
    {
      id: 'baseline',
      label: 'Off',
      title: 'Lighting Off — Original baseline appearance',
    },
    {
      id: 'natural_cavern',
      label: 'On',
      title: 'Lighting On — Experimental Natural Cavern Profile',
    },
  ] as const;

export type LightingPreviewMode = 'off' | 'cavern' | 'cavern_light';

export const DEFAULT_LIGHTING_PREVIEW_MODE: LightingPreviewMode = 'cavern';

export interface LightingPreviewModeOption {
  readonly mode: LightingPreviewMode;
  readonly label: string;
  readonly title: string;
}

export const LIGHTING_PREVIEW_MODE_OPTIONS: readonly LightingPreviewModeOption[] =
  [
    {
      mode: 'off',
      label: 'Off',
      title: 'Lighting Off — Original baseline shading (BASELINE_LIGHTING_PROFILE)',
    },
    {
      mode: 'cavern',
      label: 'Cavern',
      title:
        'Natural Cavern Profile — Stage 1 ambient/elevation/cliff shading without local light',
    },
    {
      mode: 'cavern_light',
      label: 'Cavern + Light',
      title:
        'Natural Cavern Profile + Stage 2 single stationary local light at (3, 7, H0)',
    },
  ] as const;

export interface LocalLightingResponseConfig {
  readonly supported: boolean;
  readonly floorIntensityScale: number;
  readonly cliffIntensityScale: number;
  readonly shadowReliefStrength: number;
  readonly softLightGain: number;
  readonly screenLiftGain: number;
  readonly maxSoftLightAlpha: number;
  readonly maxScreenLiftAlpha: number;
}

export interface CharacterLightingResponseConfig {
  readonly supported: boolean;
  readonly localSoftLightGain: number;
  readonly localScreenLiftGain: number;
  readonly maxSoftLightAlpha: number;
  readonly maxScreenLiftAlpha: number;
  /** Optional restrained directional rim catchlight alpha on light-facing silhouette edges (0 = disabled). */
  readonly rimLightAlpha?: number;
}

export interface CharacterAmbientGroundingConfig {
  readonly enabled: boolean;
  /** Neutral dark charcoal ambient grounding tint RGB. */
  readonly shadowRgb: RgbTuple;
  /** Per-elevation ambient grounding strength [H0, H1, H2] (subtle: keeps Veyrath clearly readable while grounding him in dark unlit H0 recesses). */
  readonly elevStrength: readonly [number, number, number];
  /** How strongly nearby local light relieves ambient darkening (0..1). */
  readonly localLightRelief: number;
  /** Extra lower-robe grounding bias (bottom of sprite sits slightly deeper in floor shadow than pale cranium). */
  readonly lowerBodyBias: number;
  /** Protect Veyrath's pale-alabaster cranium & bright rim highlights from muddying (0..1). */
  readonly highlightProtection: number;
}

export type DirectionalShadowCoordinateSpace = 'screen' | 'world';

export interface DirectionalCliffShadowConfig {
  /** Whether directional cliff shadows are supported for this profile when enabled. */
  readonly supported: boolean;
  /**
   * Coordinate space of `castDir`:
   * - 'screen': aligns with existing screen-space cliff `shadowT` and bevel catchlights across all 4 rotations.
   * - 'world': rotates with the grid (for future biomes with world-locked directional light).
   */
  readonly coordinateSpace: DirectionalShadowCoordinateSpace;
  /** Unit-ish 2D direction vector toward which elevated terrain casts shadow (e.g. [0.92, 0.39] = upper-left light casting toward lower-right). */
  readonly castDir: readonly [number, number];
  /** Minimum dot(inwardNormal, castDir) alignment before an edge casts a directional shadow (prevents lit-face back-casting). */
  readonly minAlignment: number;
  /** RGB tint of the cast shadow matching this profile's shadow family. */
  readonly shadowRgb: readonly [number, number, number];
  /** Peak shadow alpha near cliff edge for a Δ1 elevation step. */
  readonly step1Alpha: number;
  /** Additional alpha per extra elevation level beyond Δ1 (e.g. Δ2 adds +stepDeltaAlpha). */
  readonly stepDeltaAlpha: number;
  /** Hard cap on single-tile cast shadow alpha so tall drops never crush stone texture to black. */
  readonly maxAlpha: number;
  /** Fraction of tile cross-span reached by a Δ1 shadow band. */
  readonly step1ReachFrac: number;
  /** Additional reach fraction per extra elevation level beyond Δ1. */
  readonly stepDeltaReachFrac: number;
  /** Hard cap on shadow reach fraction within the receiving tile diamond. */
  readonly maxReachFrac: number;
  /** Relative strength multiplier for soft protruding diagonal corner shadows (0..1). */
  readonly cornerShadowScale: number;
  /** Fraction by which redundant 6 px terrace-base AO is attenuated on edges already casting a directional shadow (prevents double-darkening). */
  readonly terraceAoSuppression: number;
  /** How strongly Stage 2 local light relieves directional cliff shadow on illuminated receiving tiles (0..1). */
  readonly localLightReliefScale: number;
}

export interface BackdropLightingSpec {
  readonly radialCenterColor: string;
  readonly radialMidColor: string;
  readonly radialOuterColor: string;
  readonly archColor: string;
  readonly chasmColor: string;
  readonly ambientMoteRgb: RgbTuple;
  readonly underSlabShadowColor: string;
}

export interface FloorLightingSpec {
  /** Elevation washes for `[H0, H1, H2+]` in Base mode (`null` skips wash). */
  readonly baseElevationWashes: readonly [
    string | null,
    string | null,
    string | null,
  ];
  /** Elevation washes for `[H0, H1, H2+]` in Cohesion (`floor`) mode (`null` skips wash). */
  readonly cohesionElevationWashes: readonly [
    string | null,
    string | null,
    string | null,
  ];
  readonly seamRgb: RgbTuple;
  readonly seamAlphaBase: number;
  readonly seamAlphaCohesionFlat: number;
  readonly seamAlphaCohesionDrop: number;
  readonly bevelHighlightRgb: RgbTuple;
  readonly bevelShadowRgb: RgbTuple;
  readonly bevelHighlightAlphaBase: number;
  readonly bevelHighlightAlphaCohesion: number;
  readonly bevelRightShadowAlphaBase: number;
  readonly bevelRightShadowAlphaCohesion: number;
  readonly bevelLeftShadowAlphaBase: number;
  readonly bevelLeftShadowAlphaCohesion: number;
  readonly terraceBaseAoRgb: RgbTuple;
  readonly terraceBaseAoAlphaBase: number;
  readonly terraceBaseAoAlphaCohesion: number;
}

export interface CliffLightingSpec {
  readonly ambientLiftRgb: RgbTuple;
  readonly ambientLiftMaxAlpha: number;
  readonly topLipCatchlightRgb: RgbTuple;
  readonly topLipCatchlightAlpha: number;
  readonly directionalShadowRgb: RgbTuple;
  readonly directionalShadowBotRgb: RgbTuple;
  readonly directionalCohesionShadowRgb: RgbTuple;
  readonly directionalBaseStartBase: number;
  readonly directionalBaseStartScale: number;
  readonly directionalBaseEndBase: number;
  readonly directionalBaseEndScale: number;
  readonly directionalCohesionStartBase: number;
  readonly directionalCohesionStartScale: number;
  readonly directionalCohesionEndBase: number;
  readonly directionalCohesionEndScale: number;
  readonly overhangLipRgb: RgbTuple;
  readonly overhangLipMidRgb: RgbTuple;
  readonly overhangLipAlpha: number;
  readonly overhangLipMidAlpha: number;
  readonly contactAoRgb: RgbTuple;
  readonly contactAoMidAlpha: number;
  readonly contactAoAlpha: number;
  readonly perimeterFadeStartRgb: RgbTuple;
  readonly perimeterFadeRgb: RgbTuple;
  readonly perimeterFadeMidAlpha: number;
  readonly perimeterFadeAlpha: number;
}

export interface EnvironmentLightingProfile {
  readonly id: EnvironmentLightingProfileId;
  readonly name: string;
  readonly description: string;
  readonly ambientRgb: RgbTuple;
  readonly shadowRgb: RgbTuple;
  readonly backdrop: BackdropLightingSpec;
  readonly floor: FloorLightingSpec;
  readonly cliff: CliffLightingSpec;
  readonly localLighting: LocalLightingResponseConfig;
  readonly characterLighting: CharacterLightingResponseConfig;
  readonly characterAmbient: CharacterAmbientGroundingConfig;
  readonly directionalCliffShadow: DirectionalCliffShadowConfig;
  readonly unitContactShadowColor: string;
}

/**
 * Formats an RGB triplet and alpha into a clamped Canvas 2D `rgba(...)` string.
 */
export function rgbaTuple(rgb: RgbTuple, alpha: number): string {
  const safeAlpha = Number.isFinite(alpha)
    ? Math.max(0, Math.min(1, alpha))
    : 0;
  const formatted = safeAlpha === 0 ? '0' : safeAlpha.toFixed(3);
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${formatted})`;
}

/**
 * Baseline profile reproducing every original hardcoded shading value in
 * `IsoPreviewEngine.ts` verbatim across both Base and Cohesion modes.
 */
export const BASELINE_LIGHTING_PROFILE: EnvironmentLightingProfile = {
  id: 'baseline',
  name: 'Lighting Off (Baseline)',
  description:
    'Original baseline environmental shading across Base and Cohesion modes.',
  ambientRgb: [185, 212, 220],
  shadowRgb: [4, 9, 14],
  backdrop: {
    radialCenterColor: '#12202a',
    radialMidColor: '#0c1218',
    radialOuterColor: '#060a0f',
    archColor: '#090f15',
    chasmColor: '#070c11',
    ambientMoteRgb: [54, 230, 194],
    underSlabShadowColor: 'rgba(2, 4, 7, 0.72)',
  },
  floor: {
    baseElevationWashes: [
      'rgba(4, 9, 14, 0.06)',
      'rgba(4, 9, 14, 0.02)',
      null,
    ],
    cohesionElevationWashes: [
      'rgba(4, 9, 14, 0.05)',
      'rgba(148, 178, 198, 0.055)',
      'rgba(164, 194, 214, 0.115)',
    ],
    seamRgb: [5, 9, 14],
    seamAlphaBase: 0.56,
    seamAlphaCohesionFlat: 0.22,
    seamAlphaCohesionDrop: 0.56,
    bevelHighlightRgb: [185, 212, 220],
    bevelShadowRgb: [4, 7, 11],
    bevelHighlightAlphaBase: 0.08,
    bevelHighlightAlphaCohesion: 0.028,
    bevelRightShadowAlphaBase: 0.24,
    bevelRightShadowAlphaCohesion: 0.084,
    bevelLeftShadowAlphaBase: 0.16,
    bevelLeftShadowAlphaCohesion: 0.056,
    terraceBaseAoRgb: [8, 12, 18],
    terraceBaseAoAlphaBase: 0,
    terraceBaseAoAlphaCohesion: 0.22,
  },
  cliff: {
    ambientLiftRgb: [125, 182, 190],
    ambientLiftMaxAlpha: 0.045,
    topLipCatchlightRgb: [185, 212, 220],
    topLipCatchlightAlpha: 0,
    directionalShadowRgb: [6, 12, 18],
    directionalShadowBotRgb: [5, 10, 16],
    directionalCohesionShadowRgb: [14, 19, 26],
    directionalBaseStartBase: 0,
    directionalBaseStartScale: 0.36,
    directionalBaseEndBase: 0.08,
    directionalBaseEndScale: 0.36,
    directionalCohesionStartBase: 0,
    directionalCohesionStartScale: 0.26,
    directionalCohesionEndBase: 0.06,
    directionalCohesionEndScale: 0.26,
    overhangLipRgb: [2, 5, 9],
    overhangLipMidRgb: [3, 7, 12],
    overhangLipAlpha: 0.58,
    overhangLipMidAlpha: 0.22,
    contactAoRgb: [2, 5, 9],
    contactAoMidAlpha: 0.44,
    contactAoAlpha: 0.52,
    perimeterFadeStartRgb: [2, 5, 8],
    perimeterFadeRgb: [2, 4, 7],
    perimeterFadeMidAlpha: 0.26,
    perimeterFadeAlpha: 0.56,
  },
  localLighting: {
    supported: false,
    floorIntensityScale: 0,
    cliffIntensityScale: 0,
    shadowReliefStrength: 0,
    softLightGain: 0,
    screenLiftGain: 0,
    maxSoftLightAlpha: 0,
    maxScreenLiftAlpha: 0,
  },
  characterLighting: {
    supported: false,
    localSoftLightGain: 0,
    localScreenLiftGain: 0,
    maxSoftLightAlpha: 0,
    maxScreenLiftAlpha: 0,
  },
  characterAmbient: {
    enabled: false,
    shadowRgb: [0, 0, 0],
    elevStrength: [0, 0, 0],
    localLightRelief: 0,
    lowerBodyBias: 0,
    highlightProtection: 0,
  },
  directionalCliffShadow: {
    supported: true,
    coordinateSpace: 'screen',
    castDir: [0.92, 0.39],
    minAlignment: 0.18,
    shadowRgb: [5, 9, 15],
    step1Alpha: 0.21,
    stepDeltaAlpha: 0.10,
    maxAlpha: 0.37,
    step1ReachFrac: 0.35,
    stepDeltaReachFrac: 0.17,
    maxReachFrac: 0.61,
    cornerShadowScale: 0.58,
    terraceAoSuppression: 0.72,
    localLightReliefScale: 0.75,
  },
  unitContactShadowColor: 'rgba(3, 6, 10, 0.65)',
} as const;

/**
 * Experimental Stage 1 Natural Cavern environmental lighting profile:
 * subdued cool indigo-slate shadow family (`[12, 17, 32]`) paired with clean,
 * relatively neutral cool-grey lit surfaces (`[192, 202, 212]`).
 */
export const NATURAL_CAVERN_LIGHTING_PROFILE: EnvironmentLightingProfile = {
  id: 'natural_cavern',
  name: 'Natural Cavern',
  description:
    'Subterranean natural cavern atmosphere with cool indigo-slate shadows and neutral cool-grey lit stone surfaces.',
  ambientRgb: [192, 202, 212],
  shadowRgb: [12, 17, 32],
  backdrop: {
    radialCenterColor: '#111926',
    radialMidColor: '#0a0f1a',
    radialOuterColor: '#050810',
    archColor: '#080d17',
    chasmColor: '#060a13',
    ambientMoteRgb: [142, 174, 192],
    underSlabShadowColor: 'rgba(6, 9, 18, 0.78)',
  },
  floor: {
    baseElevationWashes: [
      'rgba(11, 16, 30, 0.11)',
      'rgba(11, 16, 30, 0.025)',
      'rgba(202, 210, 218, 0.03)',
    ],
    cohesionElevationWashes: [
      'rgba(11, 16, 30, 0.095)',
      'rgba(192, 202, 212, 0.035)',
      'rgba(204, 212, 220, 0.075)',
    ],
    seamRgb: [10, 15, 28],
    seamAlphaBase: 0.54,
    seamAlphaCohesionFlat: 0.22,
    seamAlphaCohesionDrop: 0.54,
    bevelHighlightRgb: [210, 218, 226],
    bevelShadowRgb: [10, 15, 28],
    bevelHighlightAlphaBase: 0.1,
    bevelHighlightAlphaCohesion: 0.045,
    bevelRightShadowAlphaBase: 0.25,
    bevelRightShadowAlphaCohesion: 0.095,
    bevelLeftShadowAlphaBase: 0.17,
    bevelLeftShadowAlphaCohesion: 0.065,
    terraceBaseAoRgb: [10, 14, 26],
    terraceBaseAoAlphaBase: 0.14,
    terraceBaseAoAlphaCohesion: 0.24,
  },
  cliff: {
    ambientLiftRgb: [188, 198, 210],
    ambientLiftMaxAlpha: 0.065,
    topLipCatchlightRgb: [188, 198, 210],
    topLipCatchlightAlpha: 0,
    directionalShadowRgb: [11, 16, 30],
    directionalShadowBotRgb: [11, 16, 30],
    directionalCohesionShadowRgb: [11, 16, 30],
    directionalBaseStartBase: 0.02,
    directionalBaseStartScale: 0.38,
    directionalBaseEndBase: 0.1,
    directionalBaseEndScale: 0.38,
    directionalCohesionStartBase: 0.02,
    directionalCohesionStartScale: 0.28,
    directionalCohesionEndBase: 0.08,
    directionalCohesionEndScale: 0.28,
    overhangLipRgb: [8, 12, 24],
    overhangLipMidRgb: [8, 12, 24],
    overhangLipAlpha: 0.56,
    overhangLipMidAlpha: 0.21,
    contactAoRgb: [8, 12, 24],
    contactAoMidAlpha: 0.42,
    contactAoAlpha: 0.5,
    perimeterFadeStartRgb: [7, 10, 20],
    perimeterFadeRgb: [7, 10, 20],
    perimeterFadeMidAlpha: 0.27,
    perimeterFadeAlpha: 0.58,
  },
  localLighting: {
    supported: true,
    floorIntensityScale: 1.0,
    cliffIntensityScale: 1.18,
    shadowReliefStrength: 0.65,
    softLightGain: 1.05,
    screenLiftGain: 0.24,
    maxSoftLightAlpha: 0.3,
    maxScreenLiftAlpha: 0.065,
  },
  characterLighting: {
    supported: true,
    localSoftLightGain: 1.05,
    localScreenLiftGain: 0.18,
    maxSoftLightAlpha: 0.28,
    maxScreenLiftAlpha: 0.045,
  },
  characterAmbient: {
    enabled: false,
    shadowRgb: [0, 0, 0],
    elevStrength: [0, 0, 0],
    localLightRelief: 0,
    lowerBodyBias: 0,
    highlightProtection: 0,
  },
  directionalCliffShadow: {
    supported: true,
    coordinateSpace: 'screen',
    castDir: [0.92, 0.39],
    minAlignment: 0.18,
    shadowRgb: [10, 15, 29],
    step1Alpha: 0.23,
    stepDeltaAlpha: 0.11,
    maxAlpha: 0.39,
    step1ReachFrac: 0.36,
    stepDeltaReachFrac: 0.17,
    maxReachFrac: 0.62,
    cornerShadowScale: 0.60,
    terraceAoSuppression: 0.72,
    localLightReliefScale: 0.80,
  },
  unitContactShadowColor: 'rgba(9, 13, 25, 0.46)',
} as const;

/**
 * Contrast Phase — Experiment 2 Charcoal Cavern Three-Layer Lighting Profile
 * ("2.5HD Fusion — Sculpted Pixel Diorama"):
 * - Layer A (Ambient Foundation): deep near-black subterranean obsidian recesses with clear
 *   H0 < H1 < H2 value hierarchy and subtle highlight-protected character ambient grounding.
 * - Layer B (Localized Illumination): dedicated charcoal-calibrated cyan/turquoise local light
 *   response across floors, cliffs, props, and Veyrath that carves luminous pools without milky wash.
 * - Layer C (Directional Illumination): crisp muted cool-grey upper-left edge highlights,
 *   sculpted cliff top-lip catchlights, strong right-face shadow separation, and neutral near-black
 *   directional step & contact shadows.
 */
export const CHARCOAL_CAVERN_LIGHTING_PROFILE: EnvironmentLightingProfile = {
  id: 'natural_cavern',
  name: 'Charcoal Cavern',
  description:
    'Three-layer calibrated subterranean charcoal cavern profile with recessed ambient depth, dimensional cyan light pools, and sculpted directional form.',
  ambientRgb: [184, 190, 198],
  shadowRgb: [6, 7, 9],
  backdrop: {
    radialCenterColor: '#090b0f',
    radialMidColor: '#050609',
    radialOuterColor: '#020304',
    archColor: '#040507',
    chasmColor: '#020305',
    ambientMoteRgb: [158, 168, 178],
    underSlabShadowColor: 'rgba(2, 3, 4, 0.86)',
  },
  floor: {
    baseElevationWashes: [
      'rgba(5, 6, 8, 0.21)',
      'rgba(5, 6, 8, 0.065)',
      'rgba(194, 200, 208, 0.055)',
    ],
    cohesionElevationWashes: [
      'rgba(5, 6, 8, 0.20)',
      'rgba(5, 6, 8, 0.04)',
      'rgba(194, 200, 208, 0.085)',
    ],
    seamRgb: [4, 5, 7],
    seamAlphaBase: 0.58,
    seamAlphaCohesionFlat: 0.24,
    seamAlphaCohesionDrop: 0.58,
    bevelHighlightRgb: [182, 188, 196],
    bevelShadowRgb: [4, 5, 7],
    bevelHighlightAlphaBase: 0.155,
    bevelHighlightAlphaCohesion: 0.072,
    bevelRightShadowAlphaBase: 0.28,
    bevelRightShadowAlphaCohesion: 0.11,
    bevelLeftShadowAlphaBase: 0.19,
    bevelLeftShadowAlphaCohesion: 0.075,
    terraceBaseAoRgb: [4, 5, 7],
    terraceBaseAoAlphaBase: 0.24,
    terraceBaseAoAlphaCohesion: 0.34,
  },
  cliff: {
    ambientLiftRgb: [182, 188, 196],
    ambientLiftMaxAlpha: 0.085,
    topLipCatchlightRgb: [186, 192, 200],
    topLipCatchlightAlpha: 0.24,
    directionalShadowRgb: [6, 7, 9],
    directionalShadowBotRgb: [5, 6, 8],
    directionalCohesionShadowRgb: [6, 7, 9],
    directionalBaseStartBase: 0.015,
    directionalBaseStartScale: 0.5,
    directionalBaseEndBase: 0.09,
    directionalBaseEndScale: 0.5,
    directionalCohesionStartBase: 0.015,
    directionalCohesionStartScale: 0.4,
    directionalCohesionEndBase: 0.075,
    directionalCohesionEndScale: 0.4,
    overhangLipRgb: [4, 5, 7],
    overhangLipMidRgb: [5, 6, 8],
    overhangLipAlpha: 0.66,
    overhangLipMidAlpha: 0.21,
    contactAoRgb: [4, 5, 7],
    contactAoMidAlpha: 0.46,
    contactAoAlpha: 0.64,
    perimeterFadeStartRgb: [3, 4, 6],
    perimeterFadeRgb: [3, 4, 6],
    perimeterFadeMidAlpha: 0.28,
    perimeterFadeAlpha: 0.62,
  },
  localLighting: {
    supported: true,
    floorIntensityScale: 1.08,
    cliffIntensityScale: 1.42,
    shadowReliefStrength: 0.76,
    softLightGain: 1.38,
    screenLiftGain: 0.285,
    maxSoftLightAlpha: 0.4,
    maxScreenLiftAlpha: 0.078,
  },
  characterLighting: {
    supported: true,
    localSoftLightGain: 1.38,
    localScreenLiftGain: 0.22,
    maxSoftLightAlpha: 0.38,
    maxScreenLiftAlpha: 0.062,
    rimLightAlpha: 0.09,
  },
  characterAmbient: {
    enabled: true,
    shadowRgb: [10, 12, 16],
    elevStrength: [0.22, 0.14, 0.08],
    localLightRelief: 0.9,
    lowerBodyBias: 0.35,
    highlightProtection: 0.58,
  },
  directionalCliffShadow: {
    supported: true,
    coordinateSpace: 'screen',
    castDir: [0.92, 0.39],
    minAlignment: 0.18,
    shadowRgb: [5, 6, 8],
    step1Alpha: 0.34,
    stepDeltaAlpha: 0.14,
    maxAlpha: 0.54,
    step1ReachFrac: 0.5,
    stepDeltaReachFrac: 0.22,
    maxReachFrac: 0.78,
    cornerShadowScale: 0.62,
    terraceAoSuppression: 0.72,
    localLightReliefScale: 0.84,
  },
  unitContactShadowColor: 'rgba(4, 5, 7, 0.54)',
} as const;

export const ENVIRONMENT_LIGHTING_PROFILES: Readonly<
  Record<EnvironmentLightingProfileId, EnvironmentLightingProfile>
> = {
  baseline: BASELINE_LIGHTING_PROFILE,
  natural_cavern: NATURAL_CAVERN_LIGHTING_PROFILE,
} as const;

/**
 * Resolves the active environmental lighting profile for `(mode, palette)`:
 * - `'off'` always returns `BASELINE_LIGHTING_PROFILE` (neutral baseline preserved).
 * - `'charcoal_cavern'` returns `CHARCOAL_CAVERN_LIGHTING_PROFILE`.
 * - `'steel_blue'` returns the untouched `NATURAL_CAVERN_LIGHTING_PROFILE`.
 */
export function getCavernLightingProfile(
  mode: LightingPreviewMode,
  palette: CavernMaterialPaletteMode,
): EnvironmentLightingProfile {
  if (mode === 'off') {
    return BASELINE_LIGHTING_PROFILE;
  }
  return palette === 'charcoal_cavern'
    ? CHARCOAL_CAVERN_LIGHTING_PROFILE
    : NATURAL_CAVERN_LIGHTING_PROFILE;
}
