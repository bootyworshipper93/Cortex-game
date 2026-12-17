import {SpriteConfig} from './utils/helper';

/**
 * Switchable sprite pipeline mode for Veyrath's tactical movement preview.
 * - 'glide_2x2': Default Original Veyrath 2x2 unified levitating Idle/Glide sheet (`new_asset_1796945505863`, 294 px).
 * - 'compact_static': Four-direction static Compact Veyrath visual preview (`veyrath_compact_master_idle` + `new_asset_1797179375309`, 240 px).
 * - 'walk_strips_fallback': Preserved dual 3-frame walking strips (`veyrath_iso_refined_movement_poc` + `new_asset_1796942037237`).
 */
export type VeyrathSpriteMode =
  | 'glide_2x2'
  | 'compact_static'
  | 'walk_strips_fallback';
export const VEYRATH_SPRITE_MODE: VeyrathSpriteMode = 'compact_static';

/**
 * Configurable display height range (`220–256 px`, default `240 px`) for the
 * Compact Static Veyrath visual preview test (`compact_static`), while Original
 * Veyrath (`glide_2x2`) remains untouched at `294 px` (`1.75 × 168 px`).
 */
export const VEYRATH_COMPACT_DISPLAY_HEIGHT_MIN_PX = 220;
export const VEYRATH_COMPACT_DISPLAY_HEIGHT_MAX_PX = 256;
export const VEYRATH_COMPACT_DISPLAY_HEIGHT_PX = 240;

/**
 * Ground-contact shadow multiplier for `compact_static` mode.
 * Kept at `1.0` so Original (`294 px`) and Compact (`240 px`) share an identical
 * tile-relative ground shadow for apples-to-apples scale comparison.
 */
export const VEYRATH_COMPACT_SHADOW_SCALE = 1.0;

/**
 * Confirmed static compact Front-SE (`↘`) sprite for Veyrath (`veyrath_compact_master_idle`, 475×701).
 * Native orientation faces Front-SE (`↘`) and mirrors horizontally around the bottom-center
 * robe hem anchor (`x: 0.45, y: 0.985`) for Front-SW (`↙`) with zero horizontal tile drift.
 */
export const VEYRATH_COMPACT_FRONT_ACTIVE = {
  assetId: 'veyrath_compact_master_idle',
  id: 'veyrath_compact_master_idle',
  url: 'assets/images/veyrath_compact_master_idle.png',
  width: 475,
  height: 701,
  gridCols: 1,
  gridRows: 1,
  frameWidth: 475,
  frameHeight: 701,
  frameCount: 1,
  visibleHeightFraction: 1.0,
  anchor: {x: 0.45, y: 0.985},
  nativeScreenDirection: 'SE',
} as const;

/**
 * Confirmed static compact Rear-NW (`↖`) sprite for Veyrath (`new_asset_1797179375309`, 578×782).
 * Native orientation faces Rear-NW (`↖`) and mirrors horizontally around the bottom-center
 * robe hem anchor (`x: 0.58, y: 0.985`) for Rear-NE (`↗`), matching the front anchor cleanly.
 */
export const VEYRATH_COMPACT_REAR_ACTIVE = {
  assetId: 'new_asset_1797179375309',
  id: 'new_asset_1797179375309',
  url: 'assets/images/new_asset_1797179375309.png',
  width: 578,
  height: 782,
  gridCols: 1,
  gridRows: 1,
  frameWidth: 578,
  frameHeight: 782,
  frameCount: 1,
  visibleHeightFraction: 1.0,
  anchor: {x: 0.58, y: 0.985},
  nativeScreenDirection: 'NW',
} as const;

/**
 * Switchable walkable floor surface rendering mode.
 * - 'dual_cavern_comparison': Active side-by-side comparison mode rendering both authentic
 *   Asset Manager floor textures—"Damp cavern tile" (`new_asset_1796955742674`) and
 *   "Cavern tile 2" (`new_asset_1796955176384`)—in a deterministic, anti-clumped,
 *   session-stable ~50/50 mix across all walkable diamond tile tops (never on cliff walls).
 *   Gracefully falls back to `cavern_tile_weathered` or `procedural_fallback` if either
 *   comparison texture is still loading or unavailable.
 * - 'cavern_tile_weathered': Preserves the previous 8-variant weathered fractured basalt slab
 *   renderer derived from "Cavern tile" (`new_asset_1796953546326`) as a clean fallback.
 * - 'cavern_tile_smooth': Preserves the previous smooth seamless "Cavern tile" implementation
 *   as a clean fallback.
 * - 'procedural_fallback': Retains the original procedural basalt top-surface implementation
 *   intact and is also used automatically whenever textures are loading or unavailable.
 */
export type FloorSurfaceMode =
  | 'dual_cavern_comparison'
  | 'cavern_tile_weathered'
  | 'cavern_tile_smooth'
  | 'procedural_fallback';
export const FLOOR_SURFACE_MODE: FloorSurfaceMode = 'dual_cavern_comparison';

/**
 * Switchable vertical cliff & outer base-slab wall surface rendering mode.
 * - 'ancient_basalt_wall': Active mode applying the "Ancient Basalt Cavern Wall"
 *   (`ancient_basalt_cavern_wall`, 1200×896) seamless vertical rock texture across every
 *   stepped cliff face and perimeter base wall using aspect-preserving 2D affine mapping
 *   and directional 3D lighting. Automatically falls back while loading or if unavailable.
 * - 'procedural_fallback': Preserves the previous procedural stratified basalt cliff-face
 *   renderer cleanly as a fallback.
 */
export type WallSurfaceMode = 'ancient_basalt_wall' | 'procedural_fallback';
export const WALL_SURFACE_MODE: WallSurfaceMode = 'ancient_basalt_wall';

/**
 * Active vertical wall & cliff texture: "Ancient Basalt Cavern Wall" (`1200×896`, ~1.339:1).
 * Visually inspected via `read_assets`: seamless pixel-art stacked dark basalt blocks with
 * deep crevices, subtle emerald/teal cavern moss, and damp vertical moisture trails, fully
 * opaque edge-to-edge across all four borders.
 * Prepared at exact 1200:896 proportion (`600×448`) with 2px toroidal wrap padding and mapped
 * horizontally across `1.12` diamond edges (~210.4 px) × `~157.1 px` vertically so adjacent
 * collinear cliff panels connect continuously with zero squishing, stretching, or 1-tile stamp seams.
 */
export const ANCIENT_BASALT_WALL_ASSET = {
  id: 'ancient_basalt_cavern_wall',
  name: 'Ancient Basalt Cavern Wall',
  url: 'assets/images/ancient_basalt_cavern_wall.png',
  width: 1200,
  height: 896,
  tileWidth: 600,
  tileHeight: 448,
  padPx: 2,
  tilesPerRepeatU: 1.12,
} as const;

/**
 * Active comparison floor texture A: "Damp cavern tile" (`948×946`).
 * Visually inspected via `read_assets`: crisp pixel-art damp fractured basalt flagstones with
 * dark crevices, wet sheen/puddles, and faint mossy seams. A faint pale/translucent rim sits
 * along the outer left margin and corners; cropping strictly to the centered opaque square
 * `(40, 39, 868, 868)` cleanly removes all outer fringe while preserving >91% of the original art.
 */
export const DAMP_CAVERN_TILE_ASSET = {
  id: 'new_asset_1796955742674',
  name: 'Damp cavern tile',
  url: 'assets/images/new_asset_1796955742674.png',
  width: 948,
  height: 946,
  cropX: 40,
  cropY: 39,
  cropSize: 868,
  tileSize: 512,
  padPx: 2,
} as const;

/**
 * Active comparison floor texture B: "Cavern tile 2" (`1024×1017`).
 * Visually inspected via `read_assets`: rough craggy fractured subterranean stone with denser
 * rocky relief and deep-teal mossy fissures. The raw perimeter has scalloped transparent corner
 * and edge cutouts; cropping strictly to the centered fully-opaque square interior
 * `(90, 86, 844, 844)` removes all transparent cutouts while faithfully preserving the stone interior.
 */
export const CAVERN_TILE_2_ASSET = {
  id: 'new_asset_1796955176384',
  name: 'Cavern tile 2',
  url: 'assets/images/new_asset_1796955176384.png',
  width: 1024,
  height: 1017,
  cropX: 90,
  cropY: 86,
  cropSize: 844,
  tileSize: 512,
  padPx: 2,
} as const;

/**
 * Temporary experimental dark-grey muted cavern floor texture
 * (`cavern_floor_pixel_dark_muted_1`, `1024×1024`). Visually inspected via `read_assets`:
 * seamless pixel-art dark muted subterranean stone slabs, fully opaque edge-to-edge on all
 * four borders. Scoped strictly to Extra Compact (`112 × 56`) comparison modes
 * (`patch_1x1`, `patch_2x2`, `full_2x2`); `'cur'` remains the default.
 */
export const CAVERN_FLOOR_PIXEL_DARK_MUTED_1_ASSET = {
  assetId: 'cavern_floor_pixel_dark_muted_1',
  id: 'cavern_floor_pixel_dark_muted_1',
  url: 'assets/images/cavern_floor_pixel_dark_muted_1.png',
  width: 1024,
  height: 1024,
  crop: {sx: 0, sy: 0, sw: 1024, sh: 1024},
  padPx: 2,
} as const;

/**
 * Temporary reversible experimental 2×2 four-tile cavern floor diamond atlas
 * (`new_asset_1797320614109`, `962×740`). Scoped strictly to Extra Compact (`112 × 56`)
 * under the opt-in `'atlas_4tile'` mode; `'cur'` remains the default.
 */
export const CAVERN_FLOOR_ATLAS_4TILE_ASSET = {
  assetId: 'new_asset_1797320614109',
  path: 'assets/images/new_asset_1797320614109.png',
  width: 962,
  height: 740,
  quadrants: 4,
} as const;

/**
 * Temporary reversible experimental 2×2 Steel-Blue Cavern Atlas
 * (`new_asset_1797325439615`, `1010×771`). Scoped strictly to Extra Compact (`112 × 56`)
 * under the opt-in `'steel_blue_atlas'` mode; `'cur'` remains the default.
 */
export const STEEL_BLUE_CAVERN_ATLAS_ASSET = {
  assetId: 'new_asset_1797325439615',
  path: 'assets/images/new_asset_1797325439615.png',
  width: 1010,
  height: 771,
  quadrants: 4,
} as const;

/**
 * Temporary reversible Experiment 2B candidate 2×2 cavern floor diamond atlas
 * (`new_asset_1797351017777`, `980×731`). Scoped strictly to Extra Compact (`112 × 56`)
 * under the opt-in `'floor_tile_potential'` mode; `'steel_blue_balanced'` remains the boot default.
 */
export const FLOOR_TILE_POTENTIAL_ASSET = {
  logicalName: 'floor_tile_potential',
  assetId: 'new_asset_1797351017777',
  path: 'assets/images/new_asset_1797351017777.png',
  width: 980,
  height: 731,
} as const;

/**
 * Active subterranean cavern floor texture ("Cavern tile", `946×988`).
 * Visually inspected via `read_assets`: the raw image has a slightly non-square aspect (`946×988`)
 * with soft translucent/pale feathered margins along the outer rim and bottom corners.
 * - Active weathered mode (`cavern_tile_weathered`) samples strictly inside the clean interior
 *   `(88, 82, 700, 700)` to bake 8 deterministic `320×320` fractured dark basalt slab variants
 *   with organic recessed stone crevices, natural per-slab charcoal/slate tonal shifts, jagged
 *   cracks, and restrained muted-teal mineral traces.
 * - Preserved smooth fallback (`cavern_tile_smooth`) retains the centered opaque square crop
 *   `(76, 72, 780, 780)` and `512×512` toroidal overlap-blend tile intact.
 */
export const CAVERN_FLOOR_TILE_ASSET = {
  id: 'new_asset_1796953546326',
  url: 'assets/images/new_asset_1796953546326.png',
  width: 946,
  height: 988,
  cropX: 76,
  cropY: 72,
  cropSize: 780,
  seamlessTileSize: 512,
  blendMarginPx: 64,
  wrapPadPx: 4,
  weatheredInteriorX: 88,
  weatheredInteriorY: 82,
  weatheredInteriorSize: 700,
  weatheredVariantCount: 8,
  weatheredSlabSize: 320,
  weatheredPadPx: 2,
} as const;

/**
 * Active experimental 2×2 levitating directional sprite sheet for Veyrath ("Veyrath poc glide", 716×883).
 * Equal 2×2 quadrants (358×441.5 px each):
 *   (col=0, row=0) = North Idle (↗)   | (col=1, row=0) = North Glide (↗)
 *   (col=0, row=1) = South Idle (↙)   | (col=1, row=1) = South Glide (↙)
 * Mirroring: West (↖) mirrors row 0; East (↘) mirrors row 1.
 * Because server-side outer-border trimming pulls each quadrant's sprite toward the sheet's
 * outer corners while preserving the internal inter-cell gap (~17% height, ~50% width),
 * fixed per-cell bottom-center ground anchors keep Veyrath locked dead-center over the
 * elliptical ground shadow across all four directions and Idle/Glide transitions with zero drift.
 */
export const VEYRATH_GLIDE_2X2_SPRITE_ACTIVE = {
  id: 'new_asset_1796945505863',
  url: 'assets/images/new_asset_1796945505863.png',
  width: 716,
  height: 883,
  gridCols: 2,
  gridRows: 2,
  frameWidth: 716 / 2,
  frameHeight: 883 / 2,
  frameCount: 4,
  /** Fraction of each 441.5 px quadrant height occupied by the visible Veyrath silhouette (~83%). */
  visibleHeightFraction: 0.83,
  cellAnchors: {
    northIdle: {x: 0.244, y: 0.839},
    northGlide: {x: 0.745, y: 0.844},
    southIdle: {x: 0.244, y: 0.993},
    southGlide: {x: 0.715, y: 0.993},
  },
} as const;

/** Preserved fallback 3-frame front-diagonal (East ↘ / mirrored South ↙) movement strip for Veyrath (1266x712 -> 3 x 422x712). */
export const VEYRATH_PREVIEW_SPRITE_ACTIVE = {
  id: 'veyrath_iso_refined_movement_poc',
  url: 'assets/images/veyrath_iso_refined_movement_poc.png',
  width: 1266,
  height: 712,
  frameWidth: 1266 / 3,
  frameHeight: 712,
  frameCount: 3,
} as const;

/** Active 3-frame rear-diagonal (North ↗ / mirrored West ↖) movement strip for Veyrath (970x769 -> 3 equal thirds). */
export const VEYRATH_NORTH_PREVIEW_SPRITE_ACTIVE = {
  id: 'new_asset_1796942037237',
  url: 'assets/images/new_asset_1796942037237.png',
  width: 970,
  height: 769,
  frameWidth: 970 / 3,
  frameHeight: 769,
  frameCount: 3,
} as const;

/** Preserved previous preview strip reference (asset kept intact for clean restoration). */
export const VEYRATH_PREVIEW_SPRITE_PREVIOUS = {
  id: 'veyrath_iso_strip_poc',
  url: 'assets/images/veyrath_iso_strip_poc.png',
  width: 1195,
  height: 636,
  frameWidth: 1195 / 3,
  frameHeight: 636,
  frameCount: 3,
} as const;

/**
 * Preserved previous 168×84 px battlefield scale configuration (1.6x baseline)
 * retained intact so the prior preview scale can be restored cleanly if needed.
 */
export const PREVIOUS_BATTLEFIELD_SCALE_CONFIG = {
  isoTileWidth: 168,
  isoTileHeight: 84,
  isoElevationStepHeight: 26,
  basaltSkirtDepth: 54,
  battlefieldScale: 1.6,
  veyrathHeightTileRatio: 1.75,
  veyrathDisplayHeightPx: 147,
  veyrathDisplayWidthPx: Math.round(
    147 *
      (VEYRATH_PREVIEW_SPRITE_ACTIVE.frameWidth /
        VEYRATH_PREVIEW_SPRITE_ACTIVE.frameHeight),
  ),
} as const;

/**
 * Terrain height scale constants for the stepped isometric battlefield.
 * Whole-number elevation levels (`H0`, `H1`, `H2`, …, `H10`) projected at 136 px per level:
 *   - Level 0 -> H0 (baseline, 0 px vertical rise)
 *   - Level 1 -> H1 (136 px vertical rise)
 *   - Level 2 -> H2 (272 px vertical rise)
 */
export const PIXELS_PER_HEIGHT_UNIT = 136;
export const ELEVATION_STEP_PX = 136;

/** Converts an integer terrain elevation level (0, 1, 2, …) to whole-number logical height. */
export function levelToTerrainHeight(level: number): number {
  return Math.round(level);
}

/** Formats a logical terrain height as a whole-number string ('0', '1', '2', …, '10'). */
export function formatTerrainHeight(height: number): string {
  return String(Math.round(height));
}

/**
 * Active 2× enlarged (336×168 px) battlefield scale configuration (3.2x baseline),
 * preserving the 336×168 px diamond tiles and 294 px Veyrath silhouette while
 * calibrating whole-number elevation steps to 136 px per level.
 */
export const ACTIVE_BATTLEFIELD_SCALE_CONFIG = {
  isoTileWidth: PREVIOUS_BATTLEFIELD_SCALE_CONFIG.isoTileWidth * 2,
  isoTileHeight: PREVIOUS_BATTLEFIELD_SCALE_CONFIG.isoTileHeight * 2,
  pixelsPerHeightUnit: PIXELS_PER_HEIGHT_UNIT,
  isoElevationStepHeight: ELEVATION_STEP_PX,
  basaltSkirtDepth: PREVIOUS_BATTLEFIELD_SCALE_CONFIG.basaltSkirtDepth * 2,
  battlefieldScale: PREVIOUS_BATTLEFIELD_SCALE_CONFIG.battlefieldScale * 2,
  scaleMultiplierFromPrevious: 2,
  veyrathHeightTileRatio:
    PREVIOUS_BATTLEFIELD_SCALE_CONFIG.veyrathHeightTileRatio,
  veyrathDisplayHeightPx:
    PREVIOUS_BATTLEFIELD_SCALE_CONFIG.veyrathDisplayHeightPx * 2,
  veyrathDisplayWidthPx: Math.round(
    PREVIOUS_BATTLEFIELD_SCALE_CONFIG.veyrathDisplayHeightPx *
      2 *
      (VEYRATH_PREVIEW_SPRITE_ACTIVE.frameWidth /
        VEYRATH_PREVIEW_SPRITE_ACTIVE.frameHeight),
  ),
} as const;

/**
 * Camera/viewport zoom bounds and smoothing parameters.
 * Operates strictly as a camera/viewport scale transform without mutating
 * underlying world-space tile, cliff, or combatant dimensions.
 */
export const CAMERA_ZOOM_CONFIG = {
  minZoom: 0.4,
  defaultZoom: 1.0,
  maxZoom: 1.6,
  buttonStep: 0.2,
  wheelStepFactor: 1.12,
  smoothRate: 11.0,
} as const;

/**
 * Reversible three-preset battlefield scale comparison identifiers.
 * Standard (`standard_336`) remains the default preset with unchanged geometry & bounds.
 */
export type BattlefieldScalePresetId =
  | 'standard_336'
  | 'compact_144'
  | 'extra_compact_112';

export const DEFAULT_BATTLEFIELD_SCALE_PRESET: BattlefieldScalePresetId =
  'extra_compact_112';

export interface BattlefieldScalePreset {
  readonly id: BattlefieldScalePresetId;
  readonly label: string;
  readonly shortLabel: string;
  readonly tileWidth: number;
  readonly tileHeight: number;
  readonly elevationStepPx: number;
  readonly compactVeyrathHeightPx: number;
  readonly originalVeyrathHeightPx: number;
  readonly basaltSkirtDepthPx: number;
  readonly shadowWidthRatio: number;
  readonly minZoom: number;
  readonly defaultZoom: number;
  readonly maxZoom: number;
}

export const BATTLEFIELD_SCALE_PRESETS: Readonly<
  Record<BattlefieldScalePresetId, BattlefieldScalePreset>
> = {
  standard_336: {
    id: 'standard_336',
    label: 'Standard',
    shortLabel: '336',
    tileWidth: 336,
    tileHeight: 168,
    elevationStepPx: 136,
    compactVeyrathHeightPx: 240,
    originalVeyrathHeightPx: 294,
    basaltSkirtDepthPx: 108,
    shadowWidthRatio: 0.195,
    minZoom: 0.4,
    defaultZoom: 1.0,
    maxZoom: 1.6,
  },
  compact_144: {
    id: 'compact_144',
    label: 'Compact',
    shortLabel: '144',
    tileWidth: 144,
    tileHeight: 72,
    elevationStepPx: 75,
    compactVeyrathHeightPx: 132,
    originalVeyrathHeightPx: 126,
    basaltSkirtDepthPx: 46,
    shadowWidthRatio: 0.22,
    minZoom: 0.6,
    defaultZoom: 1.0,
    maxZoom: 2.0,
  },
  extra_compact_112: {
    id: 'extra_compact_112',
    label: 'Extra Compact',
    shortLabel: '112',
    tileWidth: 112,
    tileHeight: 56,
    elevationStepPx: 61,
    compactVeyrathHeightPx: 108,
    originalVeyrathHeightPx: 98,
    basaltSkirtDepthPx: 36,
    shadowWidthRatio: 0.23,
    minZoom: 0.7,
    defaultZoom: 1.0,
    maxZoom: 2.4,
  },
} as const;

export const BATTLEFIELD_SCALE_PRESET_ORDER: ReadonlyArray<BattlefieldScalePresetId> =
  ['standard_336', 'compact_144', 'extra_compact_112'] as const;

/**
 * Temporary, reversible Extra Compact (`112 × 56`) visual comparison options.
 * Active strictly when `battlefieldScalePreset === 'extra_compact_112'` and never
 * modifies `standard_336`, `compact_144`, or Original Veyrath's `98 px` height.
 */
export type ExtraCompactCharHeightOption = 74 | 84 | 92;

export interface ExtraCompactCharHeightPreset {
  readonly heightPx: ExtraCompactCharHeightOption;
  readonly label: string;
  readonly shadowWidthRatio: number;
}

export const EXTRA_COMPACT_CHAR_HEIGHT_OPTIONS: readonly ExtraCompactCharHeightPreset[] =
  [
    {heightPx: 74, label: 'Small', shadowWidthRatio: 0.19},
    {heightPx: 84, label: 'Current', shadowWidthRatio: 0.20},
    {heightPx: 92, label: 'Experimental', shadowWidthRatio: 0.20},
  ] as const;

export const DEFAULT_EXTRA_COMPACT_CHAR_HEIGHT_PX: ExtraCompactCharHeightOption = 92;

export type ExtraCompactElevationStepOption = 61 | 40 | 32;

export interface ExtraCompactElevationPreset {
  readonly elevationStepPx: ExtraCompactElevationStepOption;
  readonly basaltSkirtDepthPx: number;
  readonly label: string;
}

export const EXTRA_COMPACT_ELEVATION_OPTIONS: readonly ExtraCompactElevationPreset[] =
  [
    {elevationStepPx: 61, basaltSkirtDepthPx: 36, label: 'Current'},
    {elevationStepPx: 40, basaltSkirtDepthPx: 28, label: 'Medium'},
    {elevationStepPx: 32, basaltSkirtDepthPx: 24, label: 'Low'},
  ] as const;

export const DEFAULT_EXTRA_COMPACT_ELEVATION_STEP_PX: ExtraCompactElevationStepOption = 32;

/**
 * Temporary, reversible Extra Compact (`112 × 56`) presentation comparison mode and
 * independently toggleable Cohesion category flags. Scoped strictly to `extra_compact_112`;
 * `'baseline'` remains the default and preserves prior Extra Compact behavior bit-for-bit.
 */
export type ExtraCompactPresentationMode = 'baseline' | 'cohesion';

export const DEFAULT_EXTRA_COMPACT_PRESENTATION_MODE: ExtraCompactPresentationMode =
  'baseline';

export type ExtraCompactCohesionCategory =
  | 'camera'
  | 'floor'
  | 'grounding'
  | 'cliffs';

export interface ExtraCompactCohesionFlags {
  readonly camera: boolean;
  readonly floor: boolean;
  readonly grounding: boolean;
  readonly cliffs: boolean;
}

export const DEFAULT_EXTRA_COMPACT_COHESION_FLAGS: ExtraCompactCohesionFlags = {
  camera: true,
  floor: true,
  grounding: true,
  cliffs: true,
};

export const EXTRA_COMPACT_COHESION_CONFIG = {
  camera: {
    minZoom: 1.0,
    defaultZoom: 1.25,
    maxZoom: 2.4,
  },
  floor: {
    sameElevationSeamAlpha: 0.22,
    sameElevationSeamWidthScale: 0.85,
    elevationDropSeamAlpha: 0.56,
    bevelAlphaScale: 0.35,
    h0DarkWashAlpha: 0.05,
    h1DarkWashAlpha: 0.0,
    h2DarkWashAlpha: 0.0,
    h1MineralLiftRgba: 'rgba(148, 178, 198, 0.055)',
    h2MineralLiftRgba: 'rgba(164, 194, 214, 0.115)',
  },
  grounding: {
    hideIdleOccupiedTileHighlight: true,
    hideIdlePulseRing: true,
    snapIdleHoverToIntegerPx: true,
  },
  cliffs: {
    skirtByElevationStepPx: {
      61: 26,
      40: 20,
      32: 16,
    } as Readonly<Record<ExtraCompactElevationStepOption, number>>,
    rightFaceShadeTintRgb: '14, 19, 26',
    rightFaceAlphaMin: 0.26,
    rightFaceAlphaMax: 0.32,
    terraceBaseAoAlpha: 0.22,
    terraceBaseAoWidthPx: 6,
  },
} as const;

/**
 * Temporary, reversible Extra Compact (`112 × 56`) cavern floor texture comparison modes.
 * Scoped strictly to `extra_compact_112`; `'cur'` remains the default and preserves the
 * existing floor textures bit-for-bit.
 */
export type ExtraCompactFloorTextureMode =
  | 'cur'
  | 'patch_1x1'
  | 'patch_2x2'
  | 'full_2x2'
  | 'atlas_4tile'
  | 'steel_blue_atlas'
  | 'steel_blue_balanced'
  | 'steel_blue_muted'
  | 'floor_tile_potential';

export const DEFAULT_EXTRA_COMPACT_FLOOR_TEXTURE_MODE: ExtraCompactFloorTextureMode =
  'steel_blue_balanced';

export interface SteelBlueMaterialGradeConfig {
  readonly saturationScale: number;
  readonly baseDarkGain: number;
  readonly shadowPreserveBoost: number;
  readonly shadowPreserveExponent: number;
  readonly highlightPreserveBoost: number;
}

export const STEEL_BLUE_BALANCED_MATERIAL_GRADE: SteelBlueMaterialGradeConfig = {
  /** Retain 82% of original chroma toward Rec.709 luminance (gentle 18% blue reduction, zero hue shift). */
  saturationScale: 0.82,
  /** Base darkening multiplier yielding ~8.5% darkening in midtones (L=0.38 -> x0.915). */
  baseDarkGain: 0.89,
  /** Shadow-preservation lift keeping deep crevices crisp (L=0.16 -> x0.932). */
  shadowPreserveBoost: 0.06,
  shadowPreserveExponent: 2.2,
  /** Subtle highlight retention keeping sculpted pixel rims legible (L=0.59 -> x0.909). */
  highlightPreserveBoost: 0.03,
} as const;

export const STEEL_BLUE_MUTED_MATERIAL_GRADE: SteelBlueMaterialGradeConfig = {
  /** Retain 52% of original chroma toward perceptual Rec.709 luminance (reduces excess blue ~48% with zero brown/purple/green hue shift). */
  saturationScale: 0.52,
  /** Base darkening multiplier for midtones (~23% darker in midtones). */
  baseDarkGain: 0.72,
  /** Shadow-preservation lift so dark crevices remain readable slate instead of crushed black. */
  shadowPreserveBoost: 0.14,
  shadowPreserveExponent: 2.2,
  /** Subtle highlight retention so sculpted pixel-art rim highlights stay legible without glowing. */
  highlightPreserveBoost: 0.04,
} as const;

export interface FloorTilePotentialMaterialGradeConfig
  extends SteelBlueMaterialGradeConfig {
  /** Subtle shadow crush floor lift (in 0..255 channel units) keeping dark internal crevices crisp. */
  readonly shadowFloorLift: number;
  /** Mild periwinkle-trim channel multipliers applied to stone pixels (exempting teal seepage). */
  readonly redBalance: number;
  readonly greenBalance: number;
  readonly blueBalance: number;
  /** Selective muted teal-cyan seepage protection thresholds & chroma/luminance preservation. */
  readonly seepageMinGreenOverRed: number;
  readonly seepageMinBlueOverRed: number;
  readonly seepageMinCyanRatio: number;
  readonly seepageSaturationScale: number;
  readonly seepageDarkGainLift: number;
}

/**
 * Dedicated reversible Experiment 2B tonal grade calibrated for `new_asset_1797351017777.png`:
 * - ~16% shadow-preserving midtone darkening (within 14–18% target range) keeping internal cracks crisp
 * - ~0.82 cool-slate desaturation with mild periwinkle trim toward Steel-Blue Balanced & Steel-Blue Cliff
 * - Selective protection for BR's muted teal-cyan damp seepage channels so verdigris moisture stays legible
 */
export const FLOOR_TILE_POTENTIAL_MATERIAL_GRADE: FloorTilePotentialMaterialGradeConfig =
  {
    saturationScale: 0.82,
    baseDarkGain: 0.8,
    shadowPreserveBoost: 0.12,
    shadowPreserveExponent: 2.4,
    highlightPreserveBoost: 0.03,
    shadowFloorLift: 3.0,
    redBalance: 0.985,
    greenBalance: 1.005,
    blueBalance: 0.97,
    seepageMinGreenOverRed: 6,
    seepageMinBlueOverRed: 10,
    seepageMinCyanRatio: 0.62,
    seepageSaturationScale: 0.96,
    seepageDarkGainLift: 0.05,
  } as const;

export interface ExtraCompactFloorTextureOption {
  readonly mode: ExtraCompactFloorTextureMode;
  readonly label: string;
  readonly shortLabel: string;
  readonly title: string;
}

export const EXTRA_COMPACT_FLOOR_TEXTURE_OPTIONS: readonly ExtraCompactFloorTextureOption[] =
  [
    {
      mode: 'cur',
      label: 'Current',
      shortLabel: 'Cur',
      title: 'Current implemented battlefield floor textures (unchanged)',
    },
    {
      mode: 'patch_1x1',
      label: 'Patch 1×1',
      shortLabel: '1×1',
      title:
        'Dark muted cavern floor (cavern_floor_pixel_dark_muted_1) mapped 1×1 independently per tile in 3×7 patch (cols 4–6, rows 3–9)',
    },
    {
      mode: 'patch_2x2',
      label: 'Patch 2×2',
      shortLabel: '2×2',
      title:
        'Dark muted cavern floor (cavern_floor_pixel_dark_muted_1) mapped continuously across world-locked 2×2 tiles in 3×7 patch (cols 4–6, rows 3–9)',
    },
    {
      mode: 'full_2x2',
      label: 'Full 2×2',
      shortLabel: 'Full',
      title:
        'Dark muted cavern floor (cavern_floor_pixel_dark_muted_1) mapped continuously across world-locked 2×2 tiles over the entire battlefield',
    },
    {
      mode: 'atlas_4tile',
      label: '4-Tile Atlas',
      shortLabel: '4-Tile',
      title:
        'Experimental 4-tile cavern floor atlas (new_asset_1797320614109) with weighted geological clustering across the battlefield',
    },
    {
      mode: 'steel_blue_atlas',
      label: 'Steel-Blue Cavern Atlas',
      shortLabel: 'Steel-Blue',
      title:
        'Experimental Steel-Blue Cavern Atlas (new_asset_1797325439615) — TL 57 (42.22%), TR 38 (28.15%), BL 33 (24.44%), BR 7 (5.19%)',
    },
    {
      mode: 'steel_blue_balanced',
      label: 'Steel-Blue Balanced',
      shortLabel: 'Balanced',
      title:
        'Material midpoint on Steel-Blue Cavern Atlas (new_asset_1797325439615): ~82% saturation retention and ~8.5% shadow-preserving midtone darkening; same TL 57 / TR 38 / BL 33 / BR 7 distribution',
    },
    {
      mode: 'steel_blue_muted',
      label: 'Steel-Blue Muted',
      shortLabel: 'Muted',
      title:
        'Material tone experiment on Steel-Blue Cavern Atlas (new_asset_1797325439615): reduced blue saturation toward cool slate-grey and shadow-preserving moderate darkening; same TL 57 / TR 38 / BL 33 / BR 7 distribution',
    },
    {
      mode: 'floor_tile_potential',
      label: 'Floor Tile Potential',
      shortLabel: 'Potential',
      title:
        'Temporary Experiment 2B candidate 4-tile cavern floor atlas (new_asset_1797351017777) with perimeter trim, dedicated tonal grade, and atlas-safe rotation rules',
    },
  ] as const;

/**
 * Minimal Experiment 2B reversible floor material comparison list (2 options ONLY).
 */
export const EXPERIMENT_2B_FLOOR_COMPARE_OPTIONS: readonly ExtraCompactFloorTextureOption[] =
  [
    {
      mode: 'steel_blue_balanced',
      label: 'Cavern Balanced',
      shortLabel: 'Balanced',
      title:
        'Approved baseline cavern floor material (Cavern Balanced)',
    },
    {
      mode: 'floor_tile_potential',
      label: 'Floor Tile Potential',
      shortLabel: 'Potential',
      title:
        'Temporary Experiment 2B candidate 4-tile cavern floor atlas (new_asset_1797351017777) with perimeter trim, dedicated tonal grade, and atlas-safe rotation rules',
    },
  ] as const;

const ACTIVE_PREVIEW_FLOOR_TEXTURE_MODE_SET: ReadonlySet<ExtraCompactFloorTextureMode> =
  new Set<ExtraCompactFloorTextureMode>([
    'cur',
    'steel_blue_atlas',
    'steel_blue_balanced',
    'steel_blue_muted',
  ]);

/**
 * Filtered floor texture modes displayed in the active preview toolbar.
 * Hides superseded legacy patch/4-tile experiments while keeping all modes in
 * `EXTRA_COMPACT_FLOOR_TEXTURE_OPTIONS`, `IsoPreviewEngine`, and assets intact.
 */
export const ACTIVE_PREVIEW_FLOOR_TEXTURE_OPTIONS: readonly ExtraCompactFloorTextureOption[] =
  EXTRA_COMPACT_FLOOR_TEXTURE_OPTIONS.filter((opt) =>
    ACTIVE_PREVIEW_FLOOR_TEXTURE_MODE_SET.has(opt.mode),
  );

/**
 * Temporary, reversible Steel-Blue floor layout distribution & rotation modes.
 * `'original'` remains the boot default and preserves prior Steel-Blue rendering bit-for-bit.
 */
export type SteelBlueFloorLayoutMode = 'original' | 'calm_weighted';

export const DEFAULT_STEEL_BLUE_FLOOR_LAYOUT_MODE: SteelBlueFloorLayoutMode =
  'original';

export interface SteelBlueFloorLayoutOption {
  readonly mode: SteelBlueFloorLayoutMode;
  readonly label: string;
  readonly title: string;
}

export const STEEL_BLUE_FLOOR_LAYOUT_OPTIONS: readonly SteelBlueFloorLayoutOption[] =
  [
    {
      mode: 'original',
      label: 'Original',
      title:
        'Original Steel-Blue distribution (TL 42.2%, TR 28.1%, BL 24.4%, BR 5.2%) with fixed orientation (uvRot = 0)',
    },
    {
      mode: 'calm_weighted',
      label: 'Calm Weighted',
      title:
        'Experimental calm-weighted distribution (BL ~52%, TL ~26%, TR ~17%, BR ~5%) with deterministic anti-clash texture rotation',
    },
  ] as const;

/**
 * 3×7 multi-elevation test patch spanning H0, H1, and H2 around Veyrath's spawn `(5, 4)`.
 */
export const EXTRA_COMPACT_FLOOR_TEST_PATCH = {
  minCol: 4,
  maxCol: 6,
  minRow: 3,
  maxRow: 9,
} as const;

/**
 * Temporary, reversible Extra Compact (`112 × 56`) cavern cliff wall texture comparison modes.
 * Scoped strictly to `extra_compact_112`; `'cur'` (`ancient_basalt_cavern_wall.png`) remains
 * the boot default and baseline comparison.
 */
export type ExtraCompactWallTextureMode = 'cur' | 'steel_blue_cliff';

export const DEFAULT_EXTRA_COMPACT_WALL_TEXTURE_MODE: ExtraCompactWallTextureMode =
  'steel_blue_cliff';

export interface ExtraCompactWallTextureOption {
  readonly mode: ExtraCompactWallTextureMode;
  readonly label: string;
  readonly title: string;
}

export const EXTRA_COMPACT_WALL_TEXTURE_OPTIONS: readonly ExtraCompactWallTextureOption[] =
  [
    {
      mode: 'cur',
      label: 'Current',
      title:
        'Current basalt cliff wall texture (ancient_basalt_cavern_wall) — baseline comparison',
    },
    {
      mode: 'steel_blue_cliff',
      label: 'Steel-Blue Cliff',
      title:
        'Temporary preview: 3-panel pixel-art cliff atlas (cavern_cliff_steel_blue_current_best / new_asset_1797338589712) — P1 primary strata, P2 on 3 tall H2 faces, P3 in damp low pockets',
    },
  ] as const;

export const CAVERN_CLIFF_STEEL_BLUE_CURRENT_BEST_ASSET = {
  logicalName: 'cavern_cliff_steel_blue_current_best',
  assetId: 'new_asset_1797338589712',
  path: 'assets/images/new_asset_1797338589712.png',
  width: 902,
  height: 517,
  panels: 3,
} as const;

/**
 * Temporary Milestone 2, Experiment 2 cavern prop atlas (`new_asset_1797428502238.png`, 944×888).
 * Contains 5 isolated screen-upright subterranean props (Top: Crystal Cluster, Narrow Basalt Pillar;
 * Bottom: Broad Basalt Pillar, Low-Profile Rubble, Low-Profile Mineral Crust) sliced at runtime
 * via `propAtlasExtract.ts` without modifying the source PNG on disk.
 */
export const CAVERN_PROP_ATLAS_ASSET = {
  logicalName: 'cavern_prop_atlas',
  assetId: 'new_asset_1797428502238',
  path: 'assets/images/new_asset_1797428502238.png',
  width: 944,
  height: 888,
} as const;

/**
 * Milestone 2, Experiment 2 V2 asymmetric cavern prop atlas (`new_asset_1797442500295.png`, 890×866).
 * Features a full-diamond-base broad basalt pillar for Integrated mode plus revised ground props
 * (rubble, mineral crust), sliced at runtime via `extractCavernPropAtlasV2()` without modifying
 * the source PNG on disk.
 */
export const CAVERN_PROP_ATLAS_V2_ASSET = {
  logicalName: 'cavern_prop_atlas_v2',
  assetId: 'new_asset_1797442500295',
  path: 'assets/images/new_asset_1797442500295.png',
  width: 890,
  height: 866,
} as const;

/**
 * Boot default for Experiment 2 reversible cavern prop preview (`false` = `Props: Off`,
 * reproducing pre-Experiment-2 battlefield & rendering bit-for-bit).
 */
export const DEFAULT_PROPS_PREVIEW_ENABLED = false;

/**
 * Boot default for reversible bottom-row cavern prop tonal grading when Props are enabled
 * (`true` = cool steel-blue `Graded` derived copies; toggleable to unmodified `Raw` copies).
 */
export const DEFAULT_PROP_TONAL_GRADING_ENABLED = true;

export interface CavernPropTonalGradeConfig {
  /** Base midtone darkening multiplier (~26–30% darkening on bright silver-grey stone). */
  readonly baseDarkGain: number;
  /** Shadow-preservation lift keeping dark crevices and pixel outlines crisp. */
  readonly shadowPreserveBoost: number;
  /** Non-linear shadow-preservation exponent applied to `(1 - lumNorm)`. */
  readonly shadowPreserveExponent: number;
  /** Cool steel-blue channel multipliers matching `narrow_pillar` and `Steel-Blue Cliff`. */
  readonly redScale: number;
  readonly greenScale: number;
  readonly blueScale: number;
  /** Selective protection strength (0..1) preserving cyan-teal veins on `mineral_crust`. */
  readonly seepageProtectionStrength: number;
  /** Maximum luminance for outer-rim plum/reddish neutralization on flat floor props. */
  readonly rimNeutralizeMaxLum: number;
  /** Cap ratio for red relative to blue (`r <= b * ratio`) on dark exterior rim pixels. */
  readonly rimRedToBlueCap: number;
}

export const CAVERN_PROP_TONAL_GRADE_CONFIG: CavernPropTonalGradeConfig = {
  baseDarkGain: 0.69,
  shadowPreserveBoost: 0.24,
  shadowPreserveExponent: 2.2,
  redScale: 0.91,
  greenScale: 0.96,
  blueScale: 1.07,
  seepageProtectionStrength: 0.85,
  rimNeutralizeMaxLum: 58,
  rimRedToBlueCap: 0.92,
} as const;

/**
 * Contrast Phase — Experiment 1: Reversible Cavern Material Palette Mode.
 * - `'steel_blue'` (boot default): preserves the existing Steel-Blue cavern presentation bit-for-bit.
 * - `'charcoal_cavern'`: derived runtime charcoal/graphite material grading across floors, cliffs,
 *   and basalt/rubble/mineral-crust props (preserving crystal cluster & cyan mineral seepage)
 *   paired with neutral near-black shadows and restrained muted cool-grey geological edges.
 */
export type CavernMaterialPaletteMode = 'steel_blue' | 'charcoal_cavern';

export const DEFAULT_CAVERN_MATERIAL_PALETTE: CavernMaterialPaletteMode =
  'charcoal_cavern';

/**
 * Contrast Phase — Experiment 3: Light-Revealed Atmosphere reversible preview default
 * (`false` = `Atmosphere: Off`, preserving pre-Experiment-3 scene bit-for-bit).
 */
export const DEFAULT_ATMOSPHERE_PREVIEW_ENABLED = false;

/**
 * Expanded Contrast Phase Experiment — Terrain & Cliff Selective Edge Illumination
 * reversible preview default (`false` = `Edge Light: Off`, reproducing baseline bit-for-bit).
 */
export const DEFAULT_EDGE_LIGHT_PREVIEW_ENABLED = false;

export const SELECTIVE_EDGE_LIGHT_CONFIG = {
  /** Minimum top-edge irradiance required before any selective edge catchlight appears. */
  minIrradianceThreshold: 0.006,
  /** Reference irradiance where edge highlight reaches full calibrated response (matches STAGE2_CAVERN_TEST_LIGHT intensity 0.25). */
  referenceIrradiance: 0.22,
  /** Non-linear response exponent keeping bright near-crystal lips crisp while distant/occluded edges fade cleanly to 0. */
  responseGamma: 0.78,
  /** Restrained peak alpha for exposed horizontal cliff lips ('screen' blend; avoids neon wireframe look). */
  lipMaxAlpha: 0.34,
  /** Restrained peak alpha for visible convex vertical cliff corners ('screen' blend). */
  cornerMaxAlpha: 0.28,
  /** Extra alpha factor for rear-facing exposed top lips (!edgeIsFront[k]) so they sit naturally without floating. */
  rearLipScale: 0.82,
  /** Logical stroke width at Extra Compact 112x56 scale (scales cleanly with tileW / 112). */
  lipLineWidthPx: 1.25,
  cornerLineWidthPx: 1.15,
  /** Pale mineral stone base RGB blended with active light source RGB (restrained mineral-cyan, never neon). */
  mineralCoreRgb: [216, 230, 236] as readonly [number, number, number],
  /** How much of the active light RGB tints the pale mineral catchlight (0..1). */
  lightTintMix: 0.48,
  /** How strongly a localized edge highlight suppresses Step 5's overlapping neutral-grey drop stroke (0..1). */
  step5NeutralYield: 0.88,
} as const;

/**
 * Expanded Contrast Phase Experiment — Overhead Light Rays: First Volumetric Light Shaft
 * reversible preview default (`false` = `Overhead Ray: Off`, reproducing baseline bit-for-bit).
 */
export const DEFAULT_OVERHEAD_RAY_PREVIEW_ENABLED = false;

export const OVERHEAD_LIGHT_SHAFT_TEST_CONFIG = {
  id: 'overhead_fissure_shaft_1',
  /** Landing centre on open dark Charcoal Cavern H0 basin, 5.10 tiles from (3,7) crystal. */
  landingCol: 4.0,
  landingRow: 2.0,
  landingElev: 0,
  /** World-space ceiling fissure opening centre (~15-16 deg upper-left slant at 0 deg camera). */
  openingCol: 3.0,
  openingRow: 2.3,
  openingZ: 8.5,
  /** Upper visual extension height fading seamlessly to 0 alpha into upper cavern darkness. */
  upperExtensionZ: 11.4,
  /** Irregular fissure cross-section semi-axes (world tiles, slightly elongated natural crack). */
  fissureRadiusCol: 0.78,
  fissureRadiusRow: 0.68,
  /** Gentle natural divergence from opening down to landing zone (~1.22x wider at floor). */
  landingSpreadScale: 1.24,
  /** Number of overlapping precomputed terrain-terminated sub-ray ribbons (10-12 target). */
  subRayCount: 12,
  /** Pale cool mineral-slate shaft RGB (distinct from deeper turquoise crystal [88, 192, 208]). */
  shaftRgb: [182, 210, 226] as readonly [number, number, number],
  /** Core-slightly-warmer pale catchlight RGB for subtle internal variation. */
  shaftCoreRgb: [204, 226, 238] as readonly [number, number, number],
  /** Restrained individual ribbon alpha range (overlapping 'screen' ribbons keep cumulative core ~0.13-0.16). */
  ribbonAlphaMin: 0.032,
  ribbonAlphaMax: 0.068,
  /** Fraction of upper shaft length that gradually feathers smoothly to 0 alpha (35-45% target). */
  upperFadeFraction: 0.42,
  /** Coupled elevated landing EnvironmentLightSource parameters. */
  landingLight: {
    id: 'overhead_fissure_landing_light_1',
    col: 4.0,
    row: 2.0,
    elevation: 0,
    heightOffset: 1.6,
    radius: 2.4,
    intensity: 0.23,
    rgb: [176, 206, 224] as readonly [number, number, number],
    zFalloffWeight: 0.9,
  },
} as const;

export const CAVERN_ATMOSPHERE_CONFIG = {
  /** Sparse ambient cavern dust motes distributed non-uniformly across the battlefield. */
  ambientParticleCount: 22,
  /** Additional local air motes seeded dynamically around each active EnvironmentLightSource (non-hardcoded). */
  lightZoneParticlesPerLight: 28,
  /** Maximum total pre-allocated particles (guards perf if multiple lights are added later). */
  maxParticles: 64,
  /** Seconds between cached occlusion/light re-samples per particle (particles drift slowly). */
  lightSampleIntervalSec: 0.08,
  /** Base dark-cavern dust opacity (whisper-subtle in darkness so unlit terrain stays crisp). */
  unlitAlphaMin: 0.045,
  unlitAlphaMax: 0.105,
  /** Reduced dust visibility when Lighting is Off (baseline neutral inspection). */
  baselineLightingAlphaScale: 0.65,
  /** Peak opacity boost when caught directly inside strong localized illumination (restrained, never neon). */
  litAlphaBoostMax: 0.56,
  /** Hard opacity cap for any single mote. */
  maxParticleAlpha: 0.66,
  /** How strongly light RGB tints the pale mineral dust catchlight (0..1; physical catchlight without neon glow). */
  lightTintMix: 0.52,
  /** Unlit muted subterranean dust base RGB in dark cavern air. */
  dustBaseRgb: [158, 164, 172] as readonly [number, number, number],
  /** Crisp pale mineral catchlight RGB blended with light color when illuminated. */
  dustLitCoreRgb: [228, 240, 246] as readonly [number, number, number],
  /** Slow, irregular world-space drift speed bounds (tiles/sec). */
  driftSpeedMin: 0.045,
  driftSpeedMax: 0.135,
  /** Minimum height clearance above host tile elevation (in elevation units) so motes float in air, never glued to floors. */
  minClearanceAboveTile: 0.22,
  /** Additional vertical clearance above blocking obstacle height when passing over an obstacle tile. */
  obstacleHeightClearance: 0.18,
} as const;

export interface CavernMaterialPaletteOption {
  readonly mode: CavernMaterialPaletteMode;
  readonly label: string;
  readonly title: string;
}

export const CAVERN_MATERIAL_PALETTE_OPTIONS: readonly CavernMaterialPaletteOption[] =
  [
    {
      mode: 'steel_blue',
      label: 'Steel-Blue',
      title:
        'Default Steel-Blue cavern material & shadow palette (100% preserved baseline)',
    },
    {
      mode: 'charcoal_cavern',
      label: 'Charcoal Cavern',
      title:
        'Contrast Phase Exp 1: Derived dark charcoal-graphite stone grading, neutral near-black shadows & muted cool-grey geological edges (crystals & cyan seepage preserved)',
    },
  ] as const;

export interface CharcoalCavernMaterialGradeConfig {
  /** Retained fraction of original chroma toward cool-graphite Rec.709 luminance (0..1). */
  readonly chromaRetain: number;
  /** Subtle cool graphite tint multipliers applied to Rec.709 luminance [R, G, B]. */
  readonly neutralBiasRgb: readonly [number, number, number];
  /** Primary midtone darkening multiplier. */
  readonly midGain: number;
  /** Crevice deepening multiplier below `creviceThreshold` (pushes cracks toward rich near-black). */
  readonly creviceDepth: number;
  /** Normalized luminance (0..1) below which crevice deepening smoothly engages. */
  readonly creviceThreshold: number;
  /** Subtle near-black floor lift (0..255 units) preventing flat crushed 0,0,0 black. */
  readonly creviceFloor: number;
  /** Relative highlight edge contrast preservation multiplier above `edgeThreshold`. */
  readonly edgeLift: number;
  /** Normalized luminance (0..1) above which edge contrast preservation smoothly engages. */
  readonly edgeThreshold: number;
  /** Selective protection strength (0..1) preserving cyan-teal mineral seepage veins. */
  readonly seepageProtectionStrength: number;
  /** Minimum `(g - r)` delta for cyan-teal seepage detection. */
  readonly seepageMinGreenOverRed: number;
  /** Minimum `(b - r)` delta for cyan-teal seepage detection. */
  readonly seepageMinBlueOverRed: number;
}

/**
 * Calibrated Charcoal Cavern grade for `Steel-Blue Balanced` floor tiles:
 * darkest rock tier so floors recede cleanly beneath characters, cliffs, and pillars
 * while preserving fracture & flagstone bevel legibility and `BR` cyan-teal flecks.
 */
export const CHARCOAL_STEEL_BLUE_FLOOR_GRADE: CharcoalCavernMaterialGradeConfig =
  {
    chromaRetain: 0.24,
    neutralBiasRgb: [0.96, 0.99, 1.05],
    midGain: 0.55,
    creviceDepth: 0.7,
    creviceThreshold: 0.24,
    creviceFloor: 2.5,
    edgeLift: 1.26,
    edgeThreshold: 0.36,
    seepageProtectionStrength: 0.85,
    seepageMinGreenOverRed: 6,
    seepageMinBlueOverRed: 10,
  } as const;

/**
 * Calibrated Charcoal Cavern grade for `Floor Tile Potential` floor tiles:
 * matched to `CHARCOAL_STEEL_BLUE_FLOOR_GRADE` darkness with strong cyan-teal
 * seepage protection so `BR`'s turquoise moisture channels stay crisp.
 */
export const CHARCOAL_FLOOR_TILE_POTENTIAL_GRADE: CharcoalCavernMaterialGradeConfig =
  {
    chromaRetain: 0.24,
    neutralBiasRgb: [0.96, 0.99, 1.05],
    midGain: 0.54,
    creviceDepth: 0.7,
    creviceThreshold: 0.24,
    creviceFloor: 2.5,
    edgeLift: 1.26,
    edgeThreshold: 0.36,
    seepageProtectionStrength: 0.9,
    seepageMinGreenOverRed: 6,
    seepageMinBlueOverRed: 10,
  } as const;

/**
 * Calibrated Charcoal Cavern grade for `Steel-Blue Cliff` (`P1`/`P2`/`P3`) vertical panels:
 * slightly richer graphite midtones & crisper muted cool-grey horizontal shelf edges so
 * `H0 -> H1 -> H2` elevation steps pop clearly above darker charcoal floors.
 */
export const CHARCOAL_CLIFF_MATERIAL_GRADE: CharcoalCavernMaterialGradeConfig =
  {
    chromaRetain: 0.26,
    neutralBiasRgb: [0.96, 0.99, 1.05],
    midGain: 0.63,
    creviceDepth: 0.72,
    creviceThreshold: 0.25,
    creviceFloor: 2.5,
    edgeLift: 1.3,
    edgeThreshold: 0.36,
    seepageProtectionStrength: 0.85,
    seepageMinGreenOverRed: 6,
    seepageMinBlueOverRed: 10,
  } as const;

export type CharcoalStonePropKey =
  | 'broad_pillar'
  | 'narrow_pillar'
  | 'rubble'
  | 'mineral_crust';

/**
 * Calibrated Charcoal Cavern grades for derived V2 stone props (`new_asset_1797442500295.png`),
 * applied directly after green-rim cleanup + progressive `2×` downsampling (never over-darkening
 * natively dark charcoal V2 pillars into black holes; strongly protecting `mineral_crust` veins).
 */
export const CHARCOAL_PROP_V2_MATERIAL_GRADES: Readonly<
  Record<CharcoalStonePropKey, CharcoalCavernMaterialGradeConfig>
> = {
  broad_pillar: {
    chromaRetain: 0.3,
    neutralBiasRgb: [0.96, 0.99, 1.05],
    midGain: 0.84,
    creviceDepth: 0.84,
    creviceThreshold: 0.22,
    creviceFloor: 2.5,
    edgeLift: 1.18,
    edgeThreshold: 0.36,
    seepageProtectionStrength: 0,
    seepageMinGreenOverRed: 6,
    seepageMinBlueOverRed: 10,
  },
  narrow_pillar: {
    chromaRetain: 0.3,
    neutralBiasRgb: [0.96, 0.99, 1.05],
    midGain: 0.82,
    creviceDepth: 0.84,
    creviceThreshold: 0.22,
    creviceFloor: 2.5,
    edgeLift: 1.18,
    edgeThreshold: 0.36,
    seepageProtectionStrength: 0,
    seepageMinGreenOverRed: 6,
    seepageMinBlueOverRed: 10,
  },
  rubble: {
    chromaRetain: 0.26,
    neutralBiasRgb: [0.96, 0.99, 1.05],
    midGain: 0.72,
    creviceDepth: 0.78,
    creviceThreshold: 0.24,
    creviceFloor: 2.5,
    edgeLift: 1.16,
    edgeThreshold: 0.36,
    seepageProtectionStrength: 0,
    seepageMinGreenOverRed: 6,
    seepageMinBlueOverRed: 10,
  },
  mineral_crust: {
    chromaRetain: 0.26,
    neutralBiasRgb: [0.96, 0.99, 1.05],
    midGain: 0.74,
    creviceDepth: 0.78,
    creviceThreshold: 0.24,
    creviceFloor: 2.5,
    edgeLift: 1.16,
    edgeThreshold: 0.36,
    seepageProtectionStrength: 0.92,
    seepageMinGreenOverRed: 6,
    seepageMinBlueOverRed: 10,
  },
} as const;

/**
 * Calibrated Charcoal Cavern grades for derived V1 stone props (`new_asset_1797428502238.png`),
 * keeping Overlay / Original prop comparison modes visually cohesive with Charcoal Cavern terrain.
 */
export const CHARCOAL_PROP_V1_MATERIAL_GRADES: Readonly<
  Record<CharcoalStonePropKey, CharcoalCavernMaterialGradeConfig>
> = {
  broad_pillar: {
    chromaRetain: 0.26,
    neutralBiasRgb: [0.96, 0.99, 1.05],
    midGain: 0.72,
    creviceDepth: 0.76,
    creviceThreshold: 0.24,
    creviceFloor: 2.5,
    edgeLift: 1.22,
    edgeThreshold: 0.36,
    seepageProtectionStrength: 0,
    seepageMinGreenOverRed: 6,
    seepageMinBlueOverRed: 10,
  },
  narrow_pillar: {
    chromaRetain: 0.26,
    neutralBiasRgb: [0.96, 0.99, 1.05],
    midGain: 0.7,
    creviceDepth: 0.76,
    creviceThreshold: 0.24,
    creviceFloor: 2.5,
    edgeLift: 1.22,
    edgeThreshold: 0.36,
    seepageProtectionStrength: 0,
    seepageMinGreenOverRed: 6,
    seepageMinBlueOverRed: 10,
  },
  rubble: {
    chromaRetain: 0.26,
    neutralBiasRgb: [0.96, 0.99, 1.05],
    midGain: 0.68,
    creviceDepth: 0.74,
    creviceThreshold: 0.24,
    creviceFloor: 2.5,
    edgeLift: 1.18,
    edgeThreshold: 0.36,
    seepageProtectionStrength: 0,
    seepageMinGreenOverRed: 6,
    seepageMinBlueOverRed: 10,
  },
  mineral_crust: {
    chromaRetain: 0.26,
    neutralBiasRgb: [0.96, 0.99, 1.05],
    midGain: 0.7,
    creviceDepth: 0.74,
    creviceThreshold: 0.24,
    creviceFloor: 2.5,
    edgeLift: 1.18,
    edgeThreshold: 0.36,
    seepageProtectionStrength: 0.92,
    seepageMinGreenOverRed: 6,
    seepageMinBlueOverRed: 10,
  },
} as const;

/**
 * Applies a luminance-aware, contrast-preserving Charcoal Cavern material grade
 * in-place to an RGBA buffer (leaving alpha untouched and skipping fully transparent
 * pixels):
 * 1. Pulls blue stone chroma selectively toward cool-graphite Rec.709 luminance.
 * 2. Shapes crevices smoothly toward rich near-black while retaining subtle dark-step separation.
 * 3. Preserves and lightly lifts exposed facet bevel edges relative to midtones so cracks stay crisp.
 * 4. Selectively protects genuine cyan-teal mineral seepage (`g - r >= minG && b - r >= minB`
 *    with cyan balance `gOverR / bOverR > 0.55`) so turquoise traces stay luminous against dark rock.
 */
export function applyCharcoalCavernGradeToRgba(
  data: Uint8ClampedArray,
  cfg: CharcoalCavernMaterialGradeConfig,
): void {
  const chromaRetain = cfg.chromaRetain;
  const [nbR, nbG, nbB] = cfg.neutralBiasRgb;
  const midGain = cfg.midGain;
  const creviceDepth = cfg.creviceDepth;
  const creviceThreshold = Math.max(0.01, cfg.creviceThreshold);
  const creviceFloor = cfg.creviceFloor;
  const edgeLift = cfg.edgeLift;
  const edgeThreshold = cfg.edgeThreshold;
  const edgeSpan = Math.max(0.05, 0.82 - edgeThreshold);
  const seepageStrength = cfg.seepageProtectionStrength;
  const minGOverR = cfg.seepageMinGreenOverRed;
  const minBOverR = cfg.seepageMinBlueOverRed;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;

    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const lumNorm = lum / 255;

    let seepageT = 0;
    if (seepageStrength > 0) {
      const gOverR = g - r;
      const bOverR = b - r;
      if (gOverR >= minGOverR && bOverR >= minBOverR) {
        const cyanRatio = gOverR / Math.max(1, bOverR);
        if (cyanRatio > 0.55) {
          const ratioWeight = Math.min(1, (cyanRatio - 0.55) / 0.3);
          const chromaWeight = Math.min(
            1,
            (gOverR - minGOverR + (bOverR - minBOverR)) / 20,
          );
          seepageT = ratioWeight * chromaWeight * seepageStrength;
        }
      }
    }

    const effChroma = chromaRetain + (0.98 - chromaRetain) * seepageT;
    const effNbR = nbR + (1 - nbR) * seepageT;
    const effNbG = nbG + (1 - nbG) * seepageT;
    const effNbB = nbB + (1 - nbB) * seepageT;

    const rBase = lum * effNbR + (r - lum) * effChroma;
    const gBase = lum * effNbG + (g - lum) * effChroma;
    const bBase = lum * effNbB + (b - lum) * effChroma;

    let stoneGain = midGain;
    if (lumNorm < creviceThreshold) {
      const t = (creviceThreshold - lumNorm) / creviceThreshold;
      const smooth = t * t * (3 - 2 * t);
      stoneGain *= 1 - (1 - creviceDepth) * smooth;
    } else if (lumNorm > edgeThreshold) {
      const t = Math.min(1, (lumNorm - edgeThreshold) / edgeSpan);
      const smooth = t * t * (3 - 2 * t);
      stoneGain *= 1 + (edgeLift - 1) * smooth;
    }

    const effGain = stoneGain + (0.95 - stoneGain) * seepageT;
    const oneMinusLum = Math.max(0, 1 - lumNorm);
    const floorWeight =
      oneMinusLum * oneMinusLum * oneMinusLum * (1 - seepageT);
    const floorR = creviceFloor * 0.9 * floorWeight;
    const floorG = creviceFloor * 0.96 * floorWeight;
    const floorB = creviceFloor * 1.08 * floorWeight;

    data[i] = Math.max(0, Math.min(255, Math.round(rBase * effGain + floorR)));
    data[i + 1] = Math.max(
      0,
      Math.min(255, Math.round(gBase * effGain + floorG)),
    );
    data[i + 2] = Math.max(
      0,
      Math.min(255, Math.round(bBase * effGain + floorB)),
    );
  }
}

/**
 * Temporary, reversible terrain texture filtering modes for independent Floor and Cliff
 * cohesion comparison (`'smooth'` remains the default baseline reproducing prior rendering).
 */
export type TerrainFilterMode = 'smooth' | 'crisp_native' | 'hybrid_pixel';

export const DEFAULT_TERRAIN_FILTER_MODE: TerrainFilterMode = 'hybrid_pixel';

/**
 * Boot default for directional cliff step-shadows (single source of truth shared by
 * `IsoPreviewEngine` and `App`).
 */
export const DEFAULT_DIRECTIONAL_CLIFF_SHADOWS_ENABLED: boolean = true;

/**
 * Contrast Phase — Shadow Strength Experiment: reversible diagnostic multiplier
 * (`'original'` = exact baseline, `'boost_40'` = 1.4× terrain & pillar shadow alpha).
 */
export type ShadowStrengthMode = 'original' | 'boost_40';
export const DEFAULT_SHADOW_STRENGTH_MODE: ShadowStrengthMode = 'original';
export const SHADOW_STRENGTH_BOOST_MULTIPLIER = 1.4;

/**
 * Expanded Contrast Phase — World-Space Directional Shadow Consistency Experiment:
 * reversible toggle comparing legacy screen-space shadows (`'original'`) against
 * world-space fixed directional shadows (`'world_space'`).
 */
export type ShadowDirectionMode = 'original' | 'world_space';
export const DEFAULT_SHADOW_DIRECTION_MODE: ShadowDirectionMode = 'original';

/**
 * Exact unit world-grid shadow cast direction derived by inverting the 0° 2:1
 * isometric projection of the established reference screen castDir [0.92, 0.39]:
 *   dCol - dRow ∝ 0.92 / 2 = +0.46
 *   dCol + dRow ∝ 0.39 / 1 = +0.39
 *   => (dCol, dRow) ∝ (+0.425, -0.035), normalized => (+0.99662, -0.08207).
 * Reproduces [0.9207, 0.3903] on screen at 0° while staying fixed in world space
 * across all four camera rotations and the 350 ms smooth rotation transition.
 */
export const WORLD_SPACE_ENV_SHADOW_CAST_DIR: readonly [number, number] = [
  0.99662,
  -0.08207,
] as const;

export interface TerrainFilterOption {
  readonly mode: TerrainFilterMode;
  readonly label: string;
  readonly title: string;
}

export const TERRAIN_FILTER_OPTIONS: readonly TerrainFilterOption[] = [
  {
    mode: 'smooth',
    label: 'Smooth',
    title:
      'Current baseline: existing progressive mip selection with high-quality bilinear smoothing',
  },
  {
    mode: 'crisp_native',
    label: 'Crisp Native',
    title:
      'Prefer full-resolution Level 0 texture mip at ordinary zoom with low-quality smoothing to preserve pixel clusters while softening harsh diagonals',
  },
  {
    mode: 'hybrid_pixel',
    label: 'Hybrid Pixel',
    title:
      'Full-resolution Level 0 with nearest-neighbour sampling while stationary, smoothly switching to bilinear during camera rotation, pan, or zoom with zero mip-level pop',
  },
];

/**
 * Temporary, reversible Extra Compact (`112 × 56`) Veyrath sprite comparison variant.
 * Scoped strictly to `extra_compact_112`; `'existing'` remains the default and leaves
 * Existing Compact Veyrath, Standard (`336`), and Compact (`144`) completely untouched.
 */
export type ExtraCompactVeyrathVariant = 'existing' | 'current_best_clean';

export const DEFAULT_EXTRA_COMPACT_VEYRATH_VARIANT: ExtraCompactVeyrathVariant =
  'current_best_clean';

export interface ExtraCompactVeyrathVariantOption {
  readonly variant: ExtraCompactVeyrathVariant;
  readonly label: string;
  readonly title: string;
}

export const EXTRA_COMPACT_VEYRATH_VARIANT_OPTIONS: readonly ExtraCompactVeyrathVariantOption[] =
  [
    {
      variant: 'existing',
      label: 'Existing',
      title: 'Existing Compact Veyrath front/rear assets (unchanged)',
    },
    {
      variant: 'current_best_clean',
      label: 'Current Best',
      title:
        'Runtime-cleaned Veyrath current best (exterior magenta glow removed, bottom trimmed, native cropped aspect, 92px initial height)',
    },
  ] as const;

export const VEYRATH_CURRENT_BEST_INITIAL_HEIGHT_PX: ExtraCompactCharHeightOption = 92;

export const VEYRATH_CURRENT_BEST_FALLBACK_ANCHOR = {
  x: 0.495,
  y: 0.992,
} as const;

export const VEYRATH_CURRENT_BEST_ASSET = {
  assetId: 'new_asset_1797261237467',
  id: 'new_asset_1797261237467',
  url: 'assets/images/new_asset_1797261237467.png',
  width: 453,
  height: 815,
} as const;

/**
 * Centered robe-hem ground-contact anchor for "Veyrath Current best rear"
 * (`new_asset_1797266419975`, 448×800, native Rear-NW ↖, mirrored Rear-NE ↗).
 */
export const VEYRATH_CURRENT_BEST_REAR_ANCHOR = {
  x: 0.49,
  y: 0.992,
} as const;

export const VEYRATH_CURRENT_BEST_REAR_ASSET = {
  assetId: 'new_asset_1797266419975',
  id: 'new_asset_1797266419975',
  url: 'assets/images/new_asset_1797266419975.png',
  width: 448,
  height: 800,
} as const;

/**
 * Discrete four-angle tactical camera orientation steps (fixed 90° increments).
 * 0 = 0° (default), 1 = 90° CW, 2 = 180°, 3 = 270° CW.
 */
export type CameraRotationStep = 0 | 1 | 2 | 3;

export const CAMERA_ROTATION_CONFIG = {
  defaultStep: 0 as CameraRotationStep,
  transitionDurationSec: 0.35,
} as const;

/**
 * Smooth camera centering transition parameters when selecting Veyrath.
 * Transitions cleanly over ~260ms with cubic ease-out before revealing both HUDs,
 * or settles over ~50ms when already centered within 2px.
 */
export const CAMERA_CENTERING_CONFIG = {
  durationSec: 0.26,
  quickSettleSec: 0.05,
  alreadyCenteredThresholdPx: 2.0,
} as const;

/**
 * Runtime upper-bust portrait crop region within the existing `Veyrath poc glide`
 * (`new_asset_1796945505863`, 716×883) front-diagonal South Idle quadrant (col=0, row=1).
 * Frames Veyrath's sculpted cranium, luminous eyes, bronze collar & upper robes crisply
 * without adding, modifying, or regenerating any asset file.
 */
export const VEYRATH_PORTRAIT_CROP = {
  sx: 0,
  sy: 504,
  sw: 174,
  sh: 174,
  refWidth: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.width,
  refHeight: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.height,
} as const;

export type VeyrathAbilityId =
  | 'synaptic_lance'
  | 'psionic_rupture'
  | 'cortex_harvest';

export interface VeyrathAbilitySpec {
  readonly id: VeyrathAbilityId;
  readonly name: string;
  readonly peCost: number;
}

/**
 * Temporary preview-only ability display entries for `CombatActionHud` and
 * `ActionModePill` until Stage 4 implements the authoritative ability system.
 * Authoritative character stats, HP, resources, and movement range live
 * exclusively in `src/stats/`.
 */
export const VEYRATH_PREVIEW_ABILITIES: ReadonlyArray<VeyrathAbilitySpec> = [
  {
    id: 'synaptic_lance',
    name: 'Synaptic Lance',
    peCost: 0,
  },
  {
    id: 'psionic_rupture',
    name: 'Psionic Rupture',
    peCost: 10,
  },
  {
    id: 'cortex_harvest',
    name: 'Cortex Harvest',
    peCost: 6,
  },
] as const;

/**
 * Configuration for the Cortex Spire Isometric Walking Animation Preview.
 * Isolated temporary preview parameters; safe to replace when full gameplay begins.
 */
export const CONFIG = {
  title: {
    value: 'Cortex Spire',
    type: 'string',
    label: 'Game Title',
    group: 'GAME',
  },
  playerSprite: {
    value: {
      url: VEYRATH_PREVIEW_SPRITE_ACTIVE.url,
      frameWidth: VEYRATH_PREVIEW_SPRITE_ACTIVE.frameWidth,
      frameHeight: VEYRATH_PREVIEW_SPRITE_ACTIVE.frameHeight,
      frameCount: VEYRATH_PREVIEW_SPRITE_ACTIVE.frameCount,
    } as SpriteConfig | undefined,
    type: 'sprite',
    label: 'Player Sprite',
    group: 'Visuals',
  },
  baseCanvasWidth: {
    value: 1280,
    type: 'number',
    label: 'Base Canvas Width',
    group: 'GAME',
  },
  baseCanvasHeight: {
    value: 720,
    type: 'number',
    label: 'Base Canvas Height',
    group: 'GAME',
  },
  targetFPS: {
    value: 60,
    type: 'number',
    label: 'Target FPS',
    group: 'SYSTEM',
  },
  stepMs: {
    value: 1000 / 60,
    type: 'number',
    label: 'Step MS',
    group: 'SYSTEM',
  },
  maxSubSteps: {
    value: 5,
    type: 'number',
    label: 'Max Sub Steps',
    group: 'SYSTEM',
  },

  // Theme colors & typography
  backgroundColor: {
    value: '#080d12',
    type: 'color',
    label: 'Background Color',
    group: 'THEME',
  },
  primaryColor: {
    value: '#36e6c2',
    type: 'color',
    label: 'Primary Color',
    group: 'THEME',
  },
  fontFamily: {
    value: "'Silkscreen', 'Courier New', monospace",
    type: 'string',
    label: 'Font Family',
    group: 'THEME',
  },

  // Audio defaults
  defaultMusicVolume: {
    value: 0.35,
    type: 'number',
    label: 'Default Music Volume',
    group: 'AUDIO',
  },
  defaultSfxVolume: {
    value: 0.5,
    type: 'number',
    label: 'Default SFX Volume',
    group: 'AUDIO',
  },

  // Asset metadata derived from read_assets_metadata (veyrath_iso_refined_movement_poc: 1266x712, 3 equal 422x712 thirds)
  assetVeyrathStripWidth: {
    value: VEYRATH_PREVIEW_SPRITE_ACTIVE.width,
    type: 'number',
    label: 'Veyrath Strip Source Width',
    group: 'ASSETS',
  },
  assetVeyrathStripHeight: {
    value: VEYRATH_PREVIEW_SPRITE_ACTIVE.height,
    type: 'number',
    label: 'Veyrath Strip Source Height',
    group: 'ASSETS',
  },
  assetVeyrathFrameWidth: {
    value: VEYRATH_PREVIEW_SPRITE_ACTIVE.frameWidth,
    type: 'number',
    label: 'Veyrath Single Frame Width',
    group: 'ASSETS',
  },
  assetVeyrathFrameHeight: {
    value: VEYRATH_PREVIEW_SPRITE_ACTIVE.frameHeight,
    type: 'number',
    label: 'Veyrath Single Frame Height',
    group: 'ASSETS',
  },
  assetVeyrathFrameAspectRatio: {
    value:
      VEYRATH_PREVIEW_SPRITE_ACTIVE.frameWidth /
      VEYRATH_PREVIEW_SPRITE_ACTIVE.frameHeight,
    type: 'number',
    label: 'Veyrath Frame Aspect Ratio',
    group: 'ASSETS',
  },
  // Asset metadata derived from read_assets_metadata (new_asset_1796942037237: 970x769, 3 equal horizontal thirds)
  assetVeyrathNorthStripWidth: {
    value: VEYRATH_NORTH_PREVIEW_SPRITE_ACTIVE.width,
    type: 'number',
    label: 'Veyrath North Strip Source Width',
    group: 'ASSETS',
  },
  assetVeyrathNorthStripHeight: {
    value: VEYRATH_NORTH_PREVIEW_SPRITE_ACTIVE.height,
    type: 'number',
    label: 'Veyrath North Strip Source Height',
    group: 'ASSETS',
  },
  assetVeyrathNorthFrameWidth: {
    value: VEYRATH_NORTH_PREVIEW_SPRITE_ACTIVE.frameWidth,
    type: 'number',
    label: 'Veyrath North Single Frame Width',
    group: 'ASSETS',
  },
  assetVeyrathNorthFrameHeight: {
    value: VEYRATH_NORTH_PREVIEW_SPRITE_ACTIVE.frameHeight,
    type: 'number',
    label: 'Veyrath North Single Frame Height',
    group: 'ASSETS',
  },
  assetVeyrathNorthFrameAspectRatio: {
    value:
      VEYRATH_NORTH_PREVIEW_SPRITE_ACTIVE.frameWidth /
      VEYRATH_NORTH_PREVIEW_SPRITE_ACTIVE.frameHeight,
    type: 'number',
    label: 'Veyrath North Frame Aspect Ratio',
    group: 'ASSETS',
  },
  // Asset metadata derived from read_assets_metadata (new_asset_1796945505863: 716x883, 2x2 equal 358x441.5 cells)
  assetVeyrathGlideSheetWidth: {
    value: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.width,
    type: 'number',
    label: 'Veyrath 2x2 Glide Sheet Width',
    group: 'ASSETS',
  },
  assetVeyrathGlideSheetHeight: {
    value: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.height,
    type: 'number',
    label: 'Veyrath 2x2 Glide Sheet Height',
    group: 'ASSETS',
  },
  assetVeyrathGlideFrameWidth: {
    value: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.frameWidth,
    type: 'number',
    label: 'Veyrath 2x2 Glide Cell Width',
    group: 'ASSETS',
  },
  assetVeyrathGlideFrameHeight: {
    value: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.frameHeight,
    type: 'number',
    label: 'Veyrath 2x2 Glide Cell Height',
    group: 'ASSETS',
  },
  assetVeyrathGlideFrameAspectRatio: {
    value:
      VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.frameWidth /
      VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.frameHeight,
    type: 'number',
    label: 'Veyrath 2x2 Glide Cell Aspect Ratio',
    group: 'ASSETS',
  },
  // Asset metadata verified from read_assets_metadata & read_assets (compact static 1x1 preview pair)
  assetVeyrathCompactFrontWidth: {
    value: VEYRATH_COMPACT_FRONT_ACTIVE.frameWidth,
    type: 'number',
    label: 'Veyrath Compact Front Width',
    group: 'ASSETS',
  },
  assetVeyrathCompactFrontHeight: {
    value: VEYRATH_COMPACT_FRONT_ACTIVE.frameHeight,
    type: 'number',
    label: 'Veyrath Compact Front Height',
    group: 'ASSETS',
  },
  assetVeyrathCompactFrontAspectRatio: {
    value:
      VEYRATH_COMPACT_FRONT_ACTIVE.frameWidth /
      VEYRATH_COMPACT_FRONT_ACTIVE.frameHeight,
    type: 'number',
    label: 'Veyrath Compact Front Aspect Ratio',
    group: 'ASSETS',
  },
  assetVeyrathCompactRearWidth: {
    value: VEYRATH_COMPACT_REAR_ACTIVE.frameWidth,
    type: 'number',
    label: 'Veyrath Compact Rear Width',
    group: 'ASSETS',
  },
  assetVeyrathCompactRearHeight: {
    value: VEYRATH_COMPACT_REAR_ACTIVE.frameHeight,
    type: 'number',
    label: 'Veyrath Compact Rear Height',
    group: 'ASSETS',
  },
  assetVeyrathCompactRearAspectRatio: {
    value:
      VEYRATH_COMPACT_REAR_ACTIVE.frameWidth /
      VEYRATH_COMPACT_REAR_ACTIVE.frameHeight,
    type: 'number',
    label: 'Veyrath Compact Rear Aspect Ratio',
    group: 'ASSETS',
  },
  veyrathCompactDisplayHeightPx: {
    value: VEYRATH_COMPACT_DISPLAY_HEIGHT_PX,
    type: 'number',
    label: 'Veyrath Compact Display Height (px)',
    group: 'PREVIEW',
  },
  // Asset metadata derived from read_assets_metadata + visual inspection (new_asset_1796953546326: 946x988)
  assetCavernTileWidth: {
    value: CAVERN_FLOOR_TILE_ASSET.width,
    type: 'number',
    label: 'Cavern Floor Tile Source Width',
    group: 'ASSETS',
  },
  assetCavernTileHeight: {
    value: CAVERN_FLOOR_TILE_ASSET.height,
    type: 'number',
    label: 'Cavern Floor Tile Source Height',
    group: 'ASSETS',
  },
  assetCavernTileCropSize: {
    value: CAVERN_FLOOR_TILE_ASSET.cropSize,
    type: 'number',
    label: 'Cavern Floor Tile Opaque Square Crop',
    group: 'ASSETS',
  },
  // Active dual-comparison floor texture metadata (new_asset_1796955742674: 948x946, new_asset_1796955176384: 1024x1017)
  assetDampCavernTileWidth: {
    value: DAMP_CAVERN_TILE_ASSET.width,
    type: 'number',
    label: 'Damp Cavern Tile Source Width',
    group: 'ASSETS',
  },
  assetDampCavernTileHeight: {
    value: DAMP_CAVERN_TILE_ASSET.height,
    type: 'number',
    label: 'Damp Cavern Tile Source Height',
    group: 'ASSETS',
  },
  assetDampCavernTileCropSize: {
    value: DAMP_CAVERN_TILE_ASSET.cropSize,
    type: 'number',
    label: 'Damp Cavern Tile Opaque Square Crop',
    group: 'ASSETS',
  },
  assetCavernTile2Width: {
    value: CAVERN_TILE_2_ASSET.width,
    type: 'number',
    label: 'Cavern Tile 2 Source Width',
    group: 'ASSETS',
  },
  assetCavernTile2Height: {
    value: CAVERN_TILE_2_ASSET.height,
    type: 'number',
    label: 'Cavern Tile 2 Source Height',
    group: 'ASSETS',
  },
  assetCavernTile2CropSize: {
    value: CAVERN_TILE_2_ASSET.cropSize,
    type: 'number',
    label: 'Cavern Tile 2 Opaque Square Crop',
    group: 'ASSETS',
  },
  // Active vertical cliff & wall texture metadata (ancient_basalt_cavern_wall: 1200x896)
  assetAncientBasaltWallWidth: {
    value: ANCIENT_BASALT_WALL_ASSET.width,
    type: 'number',
    label: 'Ancient Basalt Wall Source Width',
    group: 'ASSETS',
  },
  assetAncientBasaltWallHeight: {
    value: ANCIENT_BASALT_WALL_ASSET.height,
    type: 'number',
    label: 'Ancient Basalt Wall Source Height',
    group: 'ASSETS',
  },
  assetAncientBasaltWallAspectRatio: {
    value: ANCIENT_BASALT_WALL_ASSET.width / ANCIENT_BASALT_WALL_ASSET.height,
    type: 'number',
    label: 'Ancient Basalt Wall Aspect Ratio',
    group: 'ASSETS',
  },
  // Fixed bottom-center foot-contact anchor inside each equal 1/3 slice (never recentered per frame)
  veyrathAnchorX: {
    value: 0.5,
    type: 'number',
    label: 'Veyrath Foot Anchor X',
    group: 'ASSETS',
  },
  veyrathAnchorY: {
    value: 0.985,
    type: 'number',
    label: 'Veyrath Foot Anchor Y',
    group: 'ASSETS',
  },

  // Isometric Tactical Grid & Preview Tunables (9×15 = 135 tiles, long axis North-South)
  gridCols: {
    value: 9,
    type: 'number',
    label: 'Grid Columns',
    group: 'PREVIEW',
  },
  gridRows: {
    value: 15,
    type: 'number',
    label: 'Grid Rows',
    group: 'PREVIEW',
  },
  isoBaselineTileWidth: {
    value: 105,
    type: 'number',
    label: 'Baseline 1.0x Tile Width',
    group: 'PREVIEW',
  },
  isoTileWidth: {
    value: ACTIVE_BATTLEFIELD_SCALE_CONFIG.isoTileWidth,
    type: 'number',
    label: 'Isometric Tile Width',
    group: 'PREVIEW',
  },
  isoTileHeight: {
    value: ACTIVE_BATTLEFIELD_SCALE_CONFIG.isoTileHeight,
    type: 'number',
    label: 'Isometric Tile Height',
    group: 'PREVIEW',
  },
  isoElevationStepHeight: {
    value: ACTIVE_BATTLEFIELD_SCALE_CONFIG.isoElevationStepHeight,
    type: 'number',
    label: 'Elevation Step Height',
    group: 'PREVIEW',
  },
  basaltSkirtDepth: {
    value: ACTIVE_BATTLEFIELD_SCALE_CONFIG.basaltSkirtDepth,
    type: 'number',
    label: 'Basalt Cliff Depth',
    group: 'PREVIEW',
  },
  veyrathHeightTileRatio: {
    value: 1.75,
    type: 'number',
    label: 'Veyrath Height (× tileH)',
    group: 'PREVIEW',
  },
  tileWalkDuration: {
    value: 0.44,
    type: 'number',
    label: 'Seconds Per Tile',
    group: 'PREVIEW',
  },
  stepsPerTile: {
    value: 2,
    type: 'number',
    label: 'Walk Steps Per Tile',
    group: 'PREVIEW',
  },
  idleStartDuration: {
    value: 1.4,
    type: 'number',
    label: 'Start Idle Duration (s)',
    group: 'PREVIEW',
  },
  idleEndDuration: {
    value: 1.6,
    type: 'number',
    label: 'End Idle Duration (s)',
    group: 'PREVIEW',
  },
  turnPauseDuration: {
    value: 0.75,
    type: 'number',
    label: 'Corner Turn Idle (s)',
    group: 'PREVIEW',
  },
  showAnchorGuide: {
    value: false,
    type: 'boolean',
    label: 'Show Anchor Guide',
    group: 'PREVIEW',
  },
  cameraMinZoom: {
    value: CAMERA_ZOOM_CONFIG.minZoom,
    type: 'number',
    label: 'Min Camera Zoom',
    group: 'PREVIEW',
  },
  cameraDefaultZoom: {
    value: CAMERA_ZOOM_CONFIG.defaultZoom,
    type: 'number',
    label: 'Default Camera Zoom',
    group: 'PREVIEW',
  },
  cameraMaxZoom: {
    value: CAMERA_ZOOM_CONFIG.maxZoom,
    type: 'number',
    label: 'Max Camera Zoom',
    group: 'PREVIEW',
  },
  cameraZoomStep: {
    value: CAMERA_ZOOM_CONFIG.buttonStep,
    type: 'number',
    label: 'Zoom Button Step',
    group: 'PREVIEW',
  },
};

// Merge customized config values if present (injected by Playground)
const {playgroundConfig} = globalThis as {
  playgroundConfig?: Record<string, unknown>;
};
if (playgroundConfig) {
  for (const [key, value] of Object.entries(playgroundConfig)) {
    if (key in CONFIG) {
      Object.assign(CONFIG[key as keyof typeof CONFIG], {value});
    }
  }
}

/**
 * Type helper for reading values in game code
 */
export type ConfigKey = keyof typeof CONFIG;

/**
 * Gets a configuration value by key.
 * @param key The configuration key.
 * @return The configuration value.
 */
export function getConfig<K extends ConfigKey>(
  key: K,
): (typeof CONFIG)[K]['value'] {
  return CONFIG[key].value;
}

/** Reference battlefield scale factor corresponding to the 2× enlarged 336×168 px tiles (336 / 105 = 3.2x). */
export const REFERENCE_BATTLEFIELD_SCALE =
  ACTIVE_BATTLEFIELD_SCALE_CONFIG.battlefieldScale;

/** Canonical tactical combatant identifiers across the 6-unit Cortex Spire roster. */
export type CombatantId =
  | 'veyrath'
  | 'ironclad_warden'
  | 'sera_vey'
  | 'prism_arcanist'
  | 'krag'
  | 'cinder_scout';

/**
 * Per-combatant character-to-tile scaling profile.
 * Every unit's displayed height is derived directly from the active diamond tile's
 * vertical height (`tileH`) in the 1.5x–1.8x range for classic handheld 2:1 isometric
 * tactical RPG balance while preserving original sprite aspect ratio and fixed
 * bottom-center foot-contact anchoring across all frames.
 */
export interface CombatantScaleProfile {
  readonly id: CombatantId;
  readonly name: string;
  /** Target visible silhouette height expressed as a direct multiple of active `tileH` (1.5x–1.8x). */
  readonly heightTileRatio: number;
  /** Elliptical ground-contact shadow horizontal radius as a fraction of active `tileW`. */
  readonly shadowTileWidthRatio: number;
  /** Fixed bottom-center foot-contact anchor inside every frame slice (identical across all frames). */
  readonly anchorX: number;
  readonly anchorY: number;
  /**
   * Fraction of the frame slice height occupied by the visible character silhouette (0 < f <= 1).
   * Tightly framed strips (like `veyrath_iso_strip_poc`) use 1.0.
   */
  readonly visibleHeightFraction: number;
  /**
   * Fraction of the frame slice width occupied by the visible character silhouette (0 < f <= 1),
   * used to verify silhouette footprint relative to one diamond tile width (`tileW`).
   */
  readonly visibleWidthFraction: number;
}

/**
 * Shared authoritative scale configuration for all six Cortex Spire tactical combatants.
 * Heights sit in 1.52x–1.75x `tileH` (255px–294px at `tileH = 168px`, exact 2× of prior
 * 128px–147px at `tileH = 84px`), preserving original sprite aspect ratio with zero stretching
 * and crisp ground-contact shadows.
 */
export const COMBATANT_SCALE_CONFIG: Record<
  CombatantId,
  CombatantScaleProfile
> = {
  veyrath: {
    id: 'veyrath',
    name: 'Veyrath',
    heightTileRatio: 1.75,
    shadowTileWidthRatio: 0.195,
    anchorX: 0.5,
    anchorY: 0.985,
    visibleHeightFraction: 1.0,
    visibleWidthFraction: 0.92,
  },
  ironclad_warden: {
    id: 'ironclad_warden',
    name: 'Ironclad Warden',
    heightTileRatio: 1.72,
    shadowTileWidthRatio: 0.24,
    anchorX: 0.5,
    anchorY: 0.985,
    visibleHeightFraction: 1.0,
    visibleWidthFraction: 0.95,
  },
  sera_vey: {
    id: 'sera_vey',
    name: 'Sera-Vey',
    heightTileRatio: 1.68,
    shadowTileWidthRatio: 0.19,
    anchorX: 0.5,
    anchorY: 0.985,
    visibleHeightFraction: 1.0,
    visibleWidthFraction: 0.9,
  },
  prism_arcanist: {
    id: 'prism_arcanist',
    name: 'Prism Arcanist',
    heightTileRatio: 1.68,
    shadowTileWidthRatio: 0.19,
    anchorX: 0.5,
    anchorY: 0.985,
    visibleHeightFraction: 1.0,
    visibleWidthFraction: 0.9,
  },
  krag: {
    id: 'krag',
    name: 'Krag',
    heightTileRatio: 1.62,
    shadowTileWidthRatio: 0.245,
    anchorX: 0.5,
    anchorY: 0.985,
    visibleHeightFraction: 1.0,
    visibleWidthFraction: 0.95,
  },
  cinder_scout: {
    id: 'cinder_scout',
    name: 'Cinder Scout',
    heightTileRatio: 1.52,
    shadowTileWidthRatio: 0.18,
    anchorX: 0.5,
    anchorY: 0.985,
    visibleHeightFraction: 1.0,
    visibleWidthFraction: 0.9,
  },
} as const;

/** Quick lookup map of each combatant's target height as a multiple of `tileH`. */
export const COMBATANT_HEIGHT_TILE_RATIOS: Record<CombatantId, number> = {
  veyrath: COMBATANT_SCALE_CONFIG.veyrath.heightTileRatio,
  ironclad_warden: COMBATANT_SCALE_CONFIG.ironclad_warden.heightTileRatio,
  sera_vey: COMBATANT_SCALE_CONFIG.sera_vey.heightTileRatio,
  prism_arcanist: COMBATANT_SCALE_CONFIG.prism_arcanist.heightTileRatio,
  krag: COMBATANT_SCALE_CONFIG.krag.heightTileRatio,
  cinder_scout: COMBATANT_SCALE_CONFIG.cinder_scout.heightTileRatio,
} as const;

export type CombatantScaleKey = CombatantId;

export interface CombatantRenderMetrics {
  combatantId: CombatantId;
  heightTileRatio: number;
  displayHeight: number;
  displayWidth: number;
  widthTileRatio: number;
  visibleWidthPx: number;
  visibleWidthTileRatio: number;
  shadowRx: number;
  shadowRy: number;
  anchorX: number;
  anchorY: number;
}

/**
 * Returns the active isometric battlefield scale ratio tied directly to the
 * current isometric tile width relative to the 1.0x baseline tile width.
 */
export function getBattlefieldScale(
  tileWidth = getConfig('isoTileWidth'),
): number {
  const baselineTileW = Math.max(1, getConfig('isoBaselineTileWidth'));
  return tileWidth / baselineTileW;
}

/**
 * Resolves the active `tileH` height multiplier for a combatant, honoring any
 * live config override for Veyrath's preview tuning.
 */
export function getCombatantHeightTileRatio(
  combatantId: CombatantId,
): number {
  if (combatantId === 'veyrath') {
    return getConfig('veyrathHeightTileRatio');
  }
  return COMBATANT_SCALE_CONFIG[combatantId].heightTileRatio;
}

/**
 * Computes a combatant's rendered sprite height directly from the active diamond
 * tile height (`tileH`) and the combatant's `1.5x–1.8x tileH` proportion profile.
 * If a sprite slice contains vertical transparent padding (`visibleHeightFraction < 1`),
 * compensates so the visible character silhouette matches `tileH * heightTileRatio`.
 */
export function getCombatantDisplayHeight(
  combatantId: CombatantId,
  tileHeight = getConfig('isoTileHeight'),
): number {
  const profile = COMBATANT_SCALE_CONFIG[combatantId];
  const ratio = getCombatantHeightTileRatio(combatantId);
  const visibleFraction = Math.max(0.25, Math.min(1, profile.visibleHeightFraction));
  return Math.max(32, Math.round((tileHeight * ratio) / visibleFraction));
}

/**
 * Computes full aspect-preserving render dimensions, silhouette-to-tile ratios,
 * proportional 2:1 dimetric contact shadow radii, and fixed bottom-center foot
 * anchor for any of the six tactical combatants.
 */
export function getCombatantRenderMetrics(
  combatantId: CombatantId,
  tileWidth = getConfig('isoTileWidth'),
  tileHeight = getConfig('isoTileHeight'),
  frameAspectRatio = getConfig('assetVeyrathFrameAspectRatio'),
): CombatantRenderMetrics {
  const profile = COMBATANT_SCALE_CONFIG[combatantId];
  const heightTileRatio = getCombatantHeightTileRatio(combatantId);
  const displayHeight = getCombatantDisplayHeight(combatantId, tileHeight);
  const safeAspect = Number.isFinite(frameAspectRatio) && frameAspectRatio > 0
    ? frameAspectRatio
    : getConfig('assetVeyrathFrameAspectRatio');
  const displayWidth = Math.max(16, Math.round(displayHeight * safeAspect));
  const safeTileW = Math.max(1, tileWidth);
  const safeTileH = Math.max(1, tileHeight);
  const widthTileRatio = displayWidth / safeTileW;
  const visibleWidthPx = Math.round(displayWidth * profile.visibleWidthFraction);
  const visibleWidthTileRatio = visibleWidthPx / safeTileW;
  const shadowRx = Math.max(4, Math.round(safeTileW * profile.shadowTileWidthRatio));
  const shadowRy = Math.max(2, Math.round(shadowRx * (safeTileH / safeTileW)));

  return {
    combatantId,
    heightTileRatio,
    displayHeight,
    displayWidth,
    widthTileRatio,
    visibleWidthPx,
    visibleWidthTileRatio,
    shadowRx,
    shadowRy,
    anchorX:
      combatantId === 'veyrath' ? getConfig('veyrathAnchorX') : profile.anchorX,
    anchorY:
      combatantId === 'veyrath' ? getConfig('veyrathAnchorY') : profile.anchorY,
  };
}

/**
 * Computes Veyrath's live display height directly from the active diamond tile
 * height (`tileH`, default `1.75 * 168 = 294px`).
 */
export function getVeyrathDisplayHeight(
  tileHeight = getConfig('isoTileHeight'),
): number {
  return getCombatantDisplayHeight('veyrath', tileHeight);
}

/**
 * Resolves the configurable Compact Static Veyrath display height clamped strictly
 * inside `[VEYRATH_COMPACT_DISPLAY_HEIGHT_MIN_PX, VEYRATH_COMPACT_DISPLAY_HEIGHT_MAX_PX]`
 * (`220–256 px`, default `240 px`).
 */
export function getVeyrathCompactDisplayHeightPx(): number {
  const raw = getConfig('veyrathCompactDisplayHeightPx');
  const safe = Number.isFinite(raw) ? raw : VEYRATH_COMPACT_DISPLAY_HEIGHT_PX;
  return Math.round(
    Math.max(
      VEYRATH_COMPACT_DISPLAY_HEIGHT_MIN_PX,
      Math.min(VEYRATH_COMPACT_DISPLAY_HEIGHT_MAX_PX, safe),
    ),
  );
}

/**
 * Optional presets
 */
export const PRESETS = {};

/**
 * Cortex Spire Subterranean Theme Palette
 */
export const THEME = {
  bgDeep: '#060a0f',
  bgAbyss: '#0c1218',
  bgMid: '#121d26',
  tileDarkA: '#131f27',
  tileDarkB: '#172630',
  tileHover: 'rgba(54, 230, 194, 0.22)',
  tilePath: 'rgba(54, 230, 194, 0.14)',
  tileCurrent: 'rgba(54, 230, 194, 0.28)',
  tileDest: 'rgba(212, 162, 89, 0.26)',
  tileEdge: 'rgba(54, 230, 194, 0.15)',
  tileEdgePath: 'rgba(54, 230, 194, 0.55)',
  tileEdgeDest: 'rgba(212, 162, 89, 0.8)',
  cliffLeftTop: '#101b23',
  cliffLeftBot: '#091016',
  cliffRightTop: '#0b141a',
  cliffRightBot: '#060b10',
  cliffStrata: 'rgba(54, 230, 194, 0.12)',
  jade: '#36e6c2',
  jadeDim: '#1e8a78',
  bronze: '#d4a259',
  bronzeDark: '#6e5128',
  alabaster: '#e2f3ef',
  slateMuted: '#7f9aa3',
  shadow: 'rgba(3, 6, 10, 0.65)',
  dustJade: '#4ec9b5',
  dustStone: '#5a737d',
};
