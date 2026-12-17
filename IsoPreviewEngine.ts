import {
  ANCIENT_BASALT_WALL_ASSET,
  BATTLEFIELD_SCALE_PRESETS,
  type BattlefieldScalePresetId,
  CAMERA_CENTERING_CONFIG,
  CAMERA_ROTATION_CONFIG,
  CAMERA_ZOOM_CONFIG,
  CameraRotationStep,
  CAVERN_ATMOSPHERE_CONFIG,
  CAVERN_FLOOR_PIXEL_DARK_MUTED_1_ASSET,
  CAVERN_FLOOR_TILE_ASSET,
  CAVERN_MATERIAL_PALETTE_OPTIONS,
  CAVERN_TILE_2_ASSET,
  type CavernMaterialPaletteMode,
  COMBATANT_SCALE_CONFIG,
  CombatantId,
  CombatantRenderMetrics,
  DAMP_CAVERN_TILE_ASSET,
  DEFAULT_ATMOSPHERE_PREVIEW_ENABLED,
  DEFAULT_BATTLEFIELD_SCALE_PRESET,
  DEFAULT_CAVERN_MATERIAL_PALETTE,
  DEFAULT_DIRECTIONAL_CLIFF_SHADOWS_ENABLED,
  DEFAULT_EDGE_LIGHT_PREVIEW_ENABLED,
  DEFAULT_EXTRA_COMPACT_CHAR_HEIGHT_PX,
  DEFAULT_OVERHEAD_RAY_PREVIEW_ENABLED,
  DEFAULT_EXTRA_COMPACT_COHESION_FLAGS,
  DEFAULT_EXTRA_COMPACT_ELEVATION_STEP_PX,
  DEFAULT_EXTRA_COMPACT_FLOOR_TEXTURE_MODE,
  DEFAULT_EXTRA_COMPACT_PRESENTATION_MODE,
  DEFAULT_EXTRA_COMPACT_VEYRATH_VARIANT,
  DEFAULT_EXTRA_COMPACT_WALL_TEXTURE_MODE,
  DEFAULT_PROP_TONAL_GRADING_ENABLED,
  DEFAULT_PROPS_PREVIEW_ENABLED,
  DEFAULT_SHADOW_DIRECTION_MODE,
  DEFAULT_SHADOW_STRENGTH_MODE,
  DEFAULT_STEEL_BLUE_FLOOR_LAYOUT_MODE,
  DEFAULT_TERRAIN_FILTER_MODE,
  EXTRA_COMPACT_CHAR_HEIGHT_OPTIONS,
  EXTRA_COMPACT_COHESION_CONFIG,
  EXTRA_COMPACT_ELEVATION_OPTIONS,
  EXTRA_COMPACT_FLOOR_TEST_PATCH,
  EXTRA_COMPACT_FLOOR_TEXTURE_OPTIONS,
  EXTRA_COMPACT_WALL_TEXTURE_OPTIONS,
  type ExtraCompactCharHeightOption,
  type ExtraCompactCohesionCategory,
  type ExtraCompactCohesionFlags,
  type ExtraCompactElevationStepOption,
  type ExtraCompactFloorTextureMode,
  type ExtraCompactPresentationMode,
  type ExtraCompactVeyrathVariant,
  type ExtraCompactWallTextureMode,
  FLOOR_SURFACE_MODE,
  FloorSurfaceMode,
  formatTerrainHeight,
  getBattlefieldScale,
  getCombatantDisplayHeight,
  getCombatantRenderMetrics,
  getConfig,
  levelToTerrainHeight,
  OVERHEAD_LIGHT_SHAFT_TEST_CONFIG,
  SELECTIVE_EDGE_LIGHT_CONFIG,
  SHADOW_STRENGTH_BOOST_MULTIPLIER,
  type ShadowDirectionMode,
  type ShadowStrengthMode,
  STEEL_BLUE_FLOOR_LAYOUT_OPTIONS,
  type SteelBlueFloorLayoutMode,
  TERRAIN_FILTER_OPTIONS,
  type TerrainFilterMode,
  THEME,
  VEYRATH_COMPACT_FRONT_ACTIVE,
  VEYRATH_COMPACT_REAR_ACTIVE,
  VEYRATH_COMPACT_SHADOW_SCALE,
  VEYRATH_CURRENT_BEST_ASSET,
  VEYRATH_CURRENT_BEST_FALLBACK_ANCHOR,
  VEYRATH_CURRENT_BEST_INITIAL_HEIGHT_PX,
  VEYRATH_CURRENT_BEST_REAR_ANCHOR,
  VEYRATH_CURRENT_BEST_REAR_ASSET,
  VEYRATH_GLIDE_2X2_SPRITE_ACTIVE,
  VEYRATH_NORTH_PREVIEW_SPRITE_ACTIVE,
  VEYRATH_PREVIEW_SPRITE_ACTIVE,
  VEYRATH_PREVIEW_SPRITE_PREVIOUS,
  VEYRATH_SPRITE_MODE,
  VeyrathAbilityId,
  VeyrathSpriteMode,
  WALL_SURFACE_MODE,
  WallSurfaceMode,
  WORLD_SPACE_ENV_SHADOW_CAST_DIR,
} from './constants';
import {
  buildFourTileAtlasDistribution,
  buildSteelBlueAtlasDistribution,
  buildWeightedFloorLayout,
  CALM_WEIGHTED_FLOOR_LAYOUT_SPEC,
  extractBalancedSteelBlueCavernAtlas,
  extractCharcoalFloorTilePotentialAtlas,
  extractCharcoalSteelBlueCavernAtlas,
  extractFloorTilePotentialAtlas,
  extractFourTileCavernAtlas,
  extractMutedSteelBlueCavernAtlas,
  extractSteelBlueCavernAtlas,
  FLOOR_TILE_POTENTIAL_CALM_LAYOUT_SPEC,
  type FloorTileAssignment,
  type FourTileAtlasVariantId,
} from './floorAtlasExtract';
import {
  buildSteelBlueCliffFaceDistribution,
  extractCharcoalCavernCliffAtlas,
  extractSteelBlueCliffAtlas,
  type CavernCliffPanelId,
} from './wallAtlasExtract';
import {
  extractCavernPropAtlas,
  extractCavernPropAtlasV2,
  type CavernPropVariantId,
  type ExtractedCavernPropAtlas,
  type ExtractedPropSprite,
} from './propAtlasExtract';
import {
  CavernAtmosphereSystem,
  type CavernAtmosphericParticle,
} from './cavernAtmosphere';
import {
  CharacterLightingCompositor,
  evaluateCharacterLocalLighting,
  INACTIVE_CHARACTER_LIGHTING,
  type CharacterAmbientGroundingInput,
} from './characterLighting';
import {
  DEFAULT_ENVIRONMENT_LIGHTING_PROFILE,
  DEFAULT_LIGHTING_PREVIEW_MODE,
  ENVIRONMENT_LIGHTING_PROFILES,
  getCavernLightingProfile,
  rgbaTuple,
  type EnvironmentLightingProfile,
  type EnvironmentLightingProfileId,
  type LightingPreviewMode,
  type LocalLightingResponseConfig,
} from './lightingProfile';
import {
  buildStaticLocalLightCache,
  DEFAULT_TERRAIN_LIGHT_OCCLUSION_CONFIG,
  evaluateSmoothCubicFalloff,
  evaluateTerrainLightTransmission,
  LOCAL_LIGHT_CULL_THRESHOLD,
  STAGE2_CAVERN_TEST_LIGHTS,
  type CachedCliffFaceLight,
  type CachedFloorTileLight,
  type EnvironmentLightSource,
  type StaticLocalLightCache,
} from './localLighting';
import {
  getSpriteSourceDimensions,
  SpriteActionConfig,
  SpriteAnimationState,
  SpriteImageSource,
  SpriteRenderer,
} from './SpriteRenderer';
import {
  BattlefieldGrid,
  computeReachability,
  createBattlefieldGridWithObstacles,
  createPreviewBattlefieldGrid,
  isTilePassableForGround,
  PREVIEW_VEYRATH_START,
  toTileKey,
  type BattlefieldObstaclePlacement,
  type GridCoord,
  type ReachabilityMap,
} from './src/battlefield';
import {
  cloneCharacterInstance,
  cloneFormulaConfig,
  cloneSpeciesDefinition,
  createUnitRegistry,
  createVeyrathInitialInstance,
  UnitRegistry,
  type CharacterInstance,
  type CharacterInstanceUpdater,
  type ResolvedUnitState,
  type ResourceSpendResult,
  type ResourceType,
  type SpeciesDefinition,
  type UnitRegistryOptions,
} from './src/stats';
import {gameAudio} from './utils/helper';

export type {GridCoord};

export interface IsoPreviewEngineOptions {
  readonly initialUnits?: readonly CharacterInstance[];
  readonly unitRegistryOptions?: UnitRegistryOptions;
  readonly battlefieldGrid?: BattlefieldGrid;
  readonly initialUnitCoord?: GridCoord;
}

function deepFreezeInternal<T>(
  value: T,
  visited: WeakSet<object>,
): Readonly<T> {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  const obj = value as object;
  if (visited.has(obj)) {
    return value;
  }
  visited.add(obj);

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      deepFreezeInternal(value[i], visited);
    }
  } else {
    for (const key of Object.keys(obj)) {
      deepFreezeInternal((obj as Record<string, unknown>)[key], visited);
    }
  }

  return Object.freeze(value);
}

function deepFreeze<T>(value: T): Readonly<T> {
  return deepFreezeInternal(value, new WeakSet<object>());
}

function cloneUnitRegistryOptions(
  options: Readonly<UnitRegistryOptions>,
): UnitRegistryOptions {
  let speciesRegistry:
    | Record<string, Readonly<SpeciesDefinition>>
    | undefined;
  if (options.speciesRegistry !== undefined) {
    speciesRegistry = {};
    for (const [key, species] of Object.entries(options.speciesRegistry)) {
      if (species !== undefined) {
        speciesRegistry[key] = cloneSpeciesDefinition(species);
      }
    }
  }

  const formulaConfig =
    options.formulaConfig !== undefined
      ? cloneFormulaConfig(options.formulaConfig)
      : undefined;

  return {
    speciesRegistry,
    formulaConfig,
  };
}

export type PreviewPhase = 'IDLE' | 'WALKING';
export type IsoFacing = 'EAST' | 'SOUTH' | 'NORTH' | 'WEST';
export type ScreenDiagonalFacing = 'UP_RIGHT' | 'UP_LEFT' | 'DOWN_LEFT' | 'DOWN_RIGHT';

export type BroadPillarRenderMode = 'overlay' | 'integrated';
export const DEFAULT_BROAD_PILLAR_RENDER_MODE: BroadPillarRenderMode =
  'integrated';

export type GroundPropsAssetMode = 'original' | 'revised';
export const DEFAULT_GROUND_PROPS_ASSET_MODE: GroundPropsAssetMode = 'revised';

export type VeyrathInteractionMode =
  | 'idle'
  | 'centering'
  | 'action_menu'
  | 'move_select'
  | 'moving'
  | 'attack_select'
  | 'ability_menu'
  | 'ability_target'
  | 'item_menu'
  | 'item_target'
  | 'wait_confirm';

/**
 * Live projected screen-space bounding box (in logical canvas coordinates)
 * of Veyrath's visible sprite silhouette, used both for reliable tap selection
 * and zero-jitter character-anchored floating Combat Action HUD positioning.
 */
export interface VeyrathScreenBounds {
  footX: number;
  footY: number;
  spriteLeft: number;
  spriteRight: number;
  spriteTop: number;
  spriteBottom: number;
  spriteMidY: number;
  canvasWidth: number;
  canvasHeight: number;
}

export type DualFloorVariant = 'damp_cavern' | 'cavern_tile_2';

export type TerrainTextureKey = 'damp_cavern' | 'cavern_tile_2' | 'basalt_cliff';

export type BattlefieldPickResult =
  | {
      kind: 'floor';
      col: number;
      row: number;
      variant: DualFloorVariant;
      textureKey: DualFloorVariant;
      label: 'Damp Cavern Floor' | 'Cavern Floor';
      elevation: number;
      elevationLabel: string;
    }
  | {
      kind: 'cliff';
      col: number;
      row: number;
      edgeIndex: number;
      textureKey: 'basalt_cliff';
      label: 'Basalt Cliff';
      elevation: number;
      elevationLabel: string;
    };

export type InspectedBattlefieldTarget = BattlefieldPickResult;

export interface TerrainThumbnailMap {
  damp_cavern: string | null;
  cavern_tile_2: string | null;
  basalt_cliff: string | null;
}

export interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  ttl: number;
  color: string;
}

export interface StepRing {
  col: number;
  row: number;
  elev: number;
  age: number;
  ttl: number;
  color: string;
  maxRx: number;
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

interface TileMicroDetail {
  shadeDelta: number;
  crackA: [number, number, number, number] | null;
  crackB: [number, number, number, number] | null;
  vein: [number, number, number, number] | null;
  specks: Array<{dx: number; dy: number; r: number; teal: boolean}>;
}

/**
 * Live grid/world focal snapshot for the currently active tactical unit.
 * Drives camera tracking, turn-handoff focus transitions, and active-character-centered
 * 90-degree tactical camera rotation.
 */
export interface ActiveBattlefieldUnit {
  readonly id: CombatantId;
  readonly col: number;
  readonly row: number;
  readonly visualCol: number;
  readonly visualRow: number;
  readonly visualElev: number;
  readonly visualElevPx: number;
  readonly displayHeightPx: number;
  readonly facing: IsoFacing;
}

export interface PreviewTelemetry {
  activeCharacterId: CombatantId;
  phase: PreviewPhase;
  spriteMode: VeyrathSpriteMode;
  battlefieldScalePreset: BattlefieldScalePresetId;
  extraCompactCharHeightPx: ExtraCompactCharHeightOption;
  extraCompactElevationStepPx: ExtraCompactElevationStepOption;
  extraCompactPresentationMode: ExtraCompactPresentationMode;
  extraCompactCohesionFlags: ExtraCompactCohesionFlags;
  extraCompactFloorTextureMode: ExtraCompactFloorTextureMode;
  steelBlueFloorLayoutMode: SteelBlueFloorLayoutMode;
  extraCompactWallTextureMode: ExtraCompactWallTextureMode;
  floorFilterMode: TerrainFilterMode;
  cliffFilterMode: TerrainFilterMode;
  extraCompactVeyrathVariant: ExtraCompactVeyrathVariant;
  lightingProfileId: EnvironmentLightingProfileId;
  lightingPreviewMode: LightingPreviewMode;
  materialPaletteMode: CavernMaterialPaletteMode;
  characterLightingEnabled: boolean;
  localLightOcclusionEnabled: boolean;
  directionalCliffShadowsEnabled: boolean;
  shadowStrengthMode: ShadowStrengthMode;
  shadowDirectionMode: ShadowDirectionMode;
  propsPreviewEnabled: boolean;
  propTonalGradingEnabled: boolean;
  broadPillarRenderMode: BroadPillarRenderMode;
  groundPropsAssetMode: GroundPropsAssetMode;
  atmospherePreviewEnabled: boolean;
  edgeLightPreviewEnabled: boolean;
  overheadRayPreviewEnabled: boolean;
  frameIndex: number;
  frameLabel: 'IDLE' | 'GLIDE' | 'STEP A' | 'STEP B';
  facing: IsoFacing;
  screenFacingArrow: '↗' | '↘' | '↙' | '↖';
  mirrored: boolean;
  col: number;
  row: number;
  elevation: number;
  terrainHeight: number;
  terrainHeightLabel: string;
  battlefieldHighestElevation: number;
  battlefieldMaxElevation: number;
  pixelsPerHeightUnit: number;
  elevationStepPx: number;
  stepCount: number;
  hoveredTile: GridCoord | null;
  isManuallyPanned: boolean;
  characterHeightPx: number;
  characterWidthPx: number;
  characterHeightTileRatio: number;
  characterWidthTileRatio: number;
  tileWidthPx: number;
  tileHeightPx: number;
  battlefieldScale: number;
  cameraZoom: number;
  targetZoom: number;
  minZoom: number;
  defaultZoom: number;
  maxZoom: number;
  cameraRotationStep: CameraRotationStep;
  cameraRotationDeg: 0 | 90 | 180 | 270;
  northScreenArrow: '↗' | '↘' | '↙' | '↖';
  isCameraRotating: boolean;
  interactionMode: VeyrathInteractionMode;
  isSelected: boolean;
  hudSettled: boolean;
  isCameraLocked: boolean;
  selectedAbilityId: VeyrathAbilityId | null;
  facingArrows: Record<IsoFacing, '↗' | '↘' | '↙' | '↖'>;
  inspectedTarget: InspectedBattlefieldTarget | null;
  unitStateRevision: number;
}

export const ANCIENT_BASALT_WALL_KEY = ANCIENT_BASALT_WALL_ASSET.id;
export const CAVERN_CLIFF_STEEL_BLUE_CURRENT_BEST_KEY =
  'cavern_cliff_steel_blue_current_best';
export const DAMP_CAVERN_TILE_KEY = DAMP_CAVERN_TILE_ASSET.id;
export const CAVERN_TILE_2_KEY = CAVERN_TILE_2_ASSET.id;
export const CAVERN_FLOOR_TILE_KEY = CAVERN_FLOOR_TILE_ASSET.id;
export const CAVERN_FLOOR_PIXEL_DARK_MUTED_1_KEY =
  'cavern_floor_pixel_dark_muted_1';
export const CAVERN_FLOOR_ATLAS_4TILE_KEY = 'cavern_floor_atlas_4tile';
export const STEEL_BLUE_CAVERN_ATLAS_KEY = 'steel_blue_cavern_atlas';
export const FLOOR_TILE_POTENTIAL_KEY = 'floor_tile_potential';
export const CAVERN_PROP_ATLAS_KEY = 'cavern_prop_atlas';
export const CAVERN_PROP_ATLAS_V2_KEY = 'cavern_prop_atlas_v2';
export const VEYRATH_GLIDE_2X2_KEY = VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.id;

const INTEGRATED_BROAD_PILLAR_PROP_ID = 'exp2_broad_pillar';

interface OverheadShaftSubRay {
  readonly id: number;
  /** Upper visual origin (faded to 0 alpha into upper darkness). */
  readonly topCol: number;
  readonly topRow: number;
  readonly topZ: number;
  /** Terrain or blocking-obstacle 3D intersection point where this sub-ray terminates. */
  readonly hitCol: number;
  readonly hitRow: number;
  readonly hitZ: number;
  /** Host grid tile at the hit point (for painter's-order depth clamp & deferredTileKeys). */
  readonly hostCol: number;
  readonly hostRow: number;
  readonly hostElev: number;
  /** True if ray was interrupted early by raised terrain (H1/H2) or a blocking obstacle. */
  readonly hitElevatedOrObstacle: boolean;
  /** Width multiplier at landing (fraction of tileW, varied organically to prevent striping). */
  readonly baseHalfWidthFrac: number;
  /** Width multiplier at upper extension (slight convergence toward fissure opening). */
  readonly topHalfWidthFrac: number;
  /** Restrained base opacity (0.032..0.068) weighted higher near shaft center, softer at outer edge. */
  readonly baseAlpha: number;
  /** Core tint mix (0..1) for subtle internal variation. */
  readonly coreMix: number;
  /** Subtle deterministic phase for faint organic pixel-scale shimmer (very restrained, near-static). */
  readonly phase: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface PropLocalLightSample {
  /** Total weighted irradiance at lower/base height. */
  readonly baseIrradiance: number;
  /** Total weighted irradiance at mid-body height. */
  readonly midIrradiance: number;
  /** Total weighted irradiance at upper/crown height. */
  readonly topIrradiance: number;
  /** Peak combined irradiance across sampled heights. */
  readonly peakIrradiance: number;
  /** Weighted light RGB color (0..255). */
  readonly r: number;
  readonly g: number;
  readonly b: number;
  /** Normalized world-grid direction toward contributing light sources (0 if at light origin). */
  readonly dirCol: number;
  readonly dirRow: number;
  readonly dirMagnitude: number;
}

export interface ScenePropPlacement {
  readonly id: string;
  readonly variant: CavernPropVariantId;
  readonly col: number;
  readonly row: number;
  /** Optional visual sub-tile grid offset (never used for depthKey sorting). */
  readonly offsetCol?: number;
  readonly offsetRow?: number;
  /** Target rendered height in world pixels at 1.0x Extra Compact (112x56). */
  readonly displayHeightPx?: number;
  /** Target rendered width in world pixels at 1.0x Extra Compact (112x56). */
  readonly displayWidthPx?: number;
  /** Downward screen-+Y seating offset toward the tile's front corner at 1.0x Extra Compact (112x56). */
  readonly baseForwardOffsetPx?: number;
  /** 'ground' renders below path previews & unit shadows; 'upright' depth-sorts with Veyrath. */
  readonly placementKind: 'ground' | 'upright';
  /** True if linked to a blocking BattlefieldObstacle on (col, row). */
  readonly blockingObstacleId?: string;
  /** Ground shadow radii fraction relative to tile width/height (0 = none). */
  readonly shadowRadiusXFrac?: number;
  readonly shadowRadiusYFrac?: number;
}

/**
 * Decoupled Experiment 2 blocking obstacle placements attached ONLY when
 * `Props: On` is toggled (`Props: Off` keeps `baseBattlefieldGrid` at 0 obstacles).
 * - `(3, 7, H0)`: Bioluminescent Crystal Cluster centered on its host tile beside the local light source.
 * - `(4, 3, H0)`: Narrow Basalt Pillar in open H0 basin beside Veyrath's `(5, 4, H0)` start
 *   with open walkable tiles on all 4 cardinal sides.
 * - `(5, 8, H2)`: Broad Basalt Pillar on the elevated H2 plateau flank within `(3, 7)` local
 *   light radius, testing tall props near an elevation transition & Experiment 1 LOS occlusion.
 */
export const EXPERIMENT2_TEST_OBSTACLES: readonly BattlefieldObstaclePlacement[] =
  [
    {
      col: 3,
      row: 7,
      obstacle: {
        id: 'exp2_crystal_pocket',
        blocksMovement: true,
        blocksLineOfSight: true,
        height: 2,
        tags: ['crystal_cluster', 'experiment2'],
      },
    },
    {
      col: 4,
      row: 3,
      obstacle: {
        id: 'exp2_narrow_pillar',
        blocksMovement: true,
        blocksLineOfSight: true,
        height: 2,
        tags: ['basalt_pillar', 'experiment2'],
      },
    },
    {
      col: 5,
      row: 8,
      obstacle: {
        id: 'exp2_broad_pillar',
        blocksMovement: true,
        blocksLineOfSight: true,
        height: 2,
        tags: ['basalt_pillar', 'experiment2'],
      },
    },
  ] as const;

/**
 * Sparse 5-prop Experiment 2 test arrangement (1 of each prop in `new_asset_1797428502238.png`),
 * avoiding Veyrath's `(5, 4, H0)` start and keeping central tactical lanes spacious.
 */
export const EXPERIMENT2_TEST_PROPS: readonly ScenePropPlacement[] = [
  {
    id: 'exp2_crystal_pocket',
    variant: 'crystal_cluster',
    col: 3,
    row: 7,
    displayHeightPx: 82,
    baseForwardOffsetPx: 10,
    placementKind: 'upright',
    blockingObstacleId: 'exp2_crystal_pocket',
    shadowRadiusXFrac: 0.16,
    shadowRadiusYFrac: 0.14,
  },
  {
    id: 'exp2_narrow_pillar',
    variant: 'narrow_pillar',
    col: 4,
    row: 3,
    displayHeightPx: 146,
    baseForwardOffsetPx: 18,
    placementKind: 'upright',
    blockingObstacleId: 'exp2_narrow_pillar',
    shadowRadiusXFrac: 0.24,
    shadowRadiusYFrac: 0.2,
  },
  {
    id: 'exp2_broad_pillar',
    variant: 'broad_pillar',
    col: 5,
    row: 8,
    displayWidthPx: 100,
    baseForwardOffsetPx: 13,
    placementKind: 'upright',
    blockingObstacleId: 'exp2_broad_pillar',
    shadowRadiusXFrac: 0.28,
    shadowRadiusYFrac: 0.22,
  },
  {
    id: 'exp2_rubble_corner',
    variant: 'rubble',
    col: 4,
    row: 10,
    displayWidthPx: 84,
    baseForwardOffsetPx: 4,
    placementKind: 'ground',
    shadowRadiusXFrac: 0,
    shadowRadiusYFrac: 0,
  },
  {
    id: 'exp2_mineral_crust_pocket',
    variant: 'mineral_crust',
    col: 3,
    row: 8,
    displayWidthPx: 86,
    baseForwardOffsetPx: 4,
    placementKind: 'ground',
    shadowRadiusXFrac: 0,
    shadowRadiusYFrac: 0,
  },
] as const;
export const VEYRATH_COMPACT_FRONT_KEY = VEYRATH_COMPACT_FRONT_ACTIVE.assetId;
export const VEYRATH_COMPACT_REAR_KEY = VEYRATH_COMPACT_REAR_ACTIVE.assetId;
export const VEYRATH_CURRENT_BEST_RAW_KEY = 'veyrath_current_best_raw';
export const VEYRATH_CURRENT_BEST_CLEAN_KEY = 'veyrath_current_best_clean';
export const VEYRATH_CURRENT_BEST_REAR_KEY = 'veyrath_current_best_rear';
export const VEYRATH_STRIP_KEY = VEYRATH_PREVIEW_SPRITE_ACTIVE.id;
export const VEYRATH_NORTH_STRIP_KEY = VEYRATH_NORTH_PREVIEW_SPRITE_ACTIVE.id;
export const PREVIOUS_VEYRATH_STRIP_KEY = VEYRATH_PREVIEW_SPRITE_PREVIOUS.id;

/**
 * Minimum oversampling ratio relative to rendered screen-pixel edge length when selecting
 * a cached mipmap tier, ensuring normal 1.0× zoom & high-DPI views stay indistinguishable
 * from full-resolution textures while zoomed-out views sample compact downscaled mips.
 */
const MIP_OVERSAMPLE_FACTOR = 1.25;
/** Gentle downgrade hysteresis deadband (8%) preventing flicker/popping during smooth pinch-zoom. */
const MIP_DOWNGRADE_HYSTERESIS = 0.08;
/**
 * Tiny world-space subpixel tuck (2 px) below an exposed interior cliff's base (`neighborTopY`),
 * safely hidden behind the foreground neighbor's opaque top diamond so hairline gaps never
 * appear during fractional zoom or smooth orbit while eliminating buried wall/skirt overdraw.
 */
const INTERIOR_CLIFF_SEAM_TUCK_PX = 2.0;

type MipBorderMode = 'clamp' | 'wrap';

interface MipLevelCanvas {
  readonly canvas: HTMLCanvasElement;
  readonly width: number;
  readonly height: number;
  readonly pad: number;
}

interface TextureMipPyramid {
  /** Progressive 2× downscaled offscreen canvases ordered largest -> smallest (index 0 = full). */
  readonly levels: ReadonlyArray<MipLevelCanvas>;
  /** Canonical base aspect ratio (`height / width`) invariant across all mip tiers. */
  readonly aspectRatio: number;
  /** Cached active tier index for flicker-free zoom hysteresis. */
  lastSelectedIndex: number;
}

interface PreparedCavernFloorTile {
  readonly pyramid: TextureMipPyramid;
}

interface PreparedWallTexture {
  readonly pyramid: TextureMipPyramid;
}

interface PreparedSteelBlueCliffPanel {
  readonly pyramid: TextureMipPyramid;
  readonly safeVMin: number;
}

interface ActiveSteelBlueCliffPanelMip {
  readonly mip: MipLevelCanvas;
  readonly aspectRatio: number;
  readonly safeVMin: number;
}

interface TerrainCanvasSmoothingState {
  readonly smoothingEnabled: boolean;
  readonly smoothingQuality: ImageSmoothingQuality;
}

interface ResolvedTerrainSampling extends TerrainCanvasSmoothingState {
  readonly mip: MipLevelCanvas;
}

interface ExposedCliffFaceInfo {
  readonly isPerimeter: boolean;
  readonly neighborElev: number;
  readonly dropLevels: number;
  /** Exact visible vertical cliff height down to `neighborTopY` (or full outer skirt height on perimeter). */
  readonly exposedWallH: number;
  /** Subpixel tuck below `neighborTopY` (`2 px` on exposed interior drops, `0` on outer perimeter). */
  readonly seamTuckPx: number;
  readonly isFullUnitCliff: boolean;
}

/**
 * Draws a single offscreen padded mip level from an arbitrary source image or parent mip
 * canvas interior `(srcX, srcY, srcW, srcH)` using high-quality bilinear filtering and
 * CORS-safe clamped or toroidally wrapped padding so UV `[0, 1]²` aligns identically
 * across every mip tier with zero border bleed or seam drift.
 */
function buildPaddedMipCanvas(
  src: SpriteImageSource,
  srcX: number,
  srcY: number,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
  pad: number,
  borderMode: MipBorderMode,
  underfillColor: string,
): MipLevelCanvas | null {
  const safeW = Math.max(1, Math.round(dstW));
  const safeH = Math.max(1, Math.round(dstH));
  const safePad = Math.max(0, Math.round(pad));
  const outW = safeW + safePad * 2;
  const outH = safeH + safePad * 2;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return null;

  outCtx.fillStyle = underfillColor;
  outCtx.fillRect(0, 0, outW, outH);
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';

  // Primary interior strictly mapping [srcX, srcX + srcW) × [srcY, srcY + srcH) -> [pad, pad + safeW) × [pad, pad + safeH)
  outCtx.drawImage(src, srcX, srcY, srcW, srcH, safePad, safePad, safeW, safeH);

  if (safePad > 0) {
    if (borderMode === 'wrap') {
      const srcPadX = Math.max(1, Math.min(srcW, Math.round((safePad * srcW) / safeW)));
      const srcPadY = Math.max(1, Math.min(srcH, Math.round((safePad * srcH) / safeH)));
      const srcRightX = srcX + srcW - srcPadX;
      const srcBotY = srcY + srcH - srcPadY;

      // Top pad wraps bottom edge; bottom pad wraps top edge
      outCtx.drawImage(src, srcX, srcBotY, srcW, srcPadY, safePad, 0, safeW, safePad);
      outCtx.drawImage(
        src,
        srcX,
        srcY,
        srcW,
        srcPadY,
        safePad,
        safePad + safeH,
        safeW,
        safePad,
      );
      // Left pad wraps right edge; right pad wraps left edge
      outCtx.drawImage(src, srcRightX, srcY, srcPadX, srcH, 0, safePad, safePad, safeH);
      outCtx.drawImage(
        src,
        srcX,
        srcY,
        srcPadX,
        srcH,
        safePad + safeW,
        safePad,
        safePad,
        safeH,
      );
      // Four toroidally wrapped corners
      outCtx.drawImage(src, srcRightX, srcBotY, srcPadX, srcPadY, 0, 0, safePad, safePad);
      outCtx.drawImage(
        src,
        srcX,
        srcBotY,
        srcPadX,
        srcPadY,
        safePad + safeW,
        0,
        safePad,
        safePad,
      );
      outCtx.drawImage(
        src,
        srcRightX,
        srcY,
        srcPadX,
        srcPadY,
        0,
        safePad + safeH,
        safePad,
        safePad,
      );
      outCtx.drawImage(
        src,
        srcX,
        srcY,
        srcPadX,
        srcPadY,
        safePad + safeW,
        safePad + safeH,
        safePad,
        safePad,
      );
    } else {
      const srcRight = srcX + srcW - 1;
      const srcBot = srcY + srcH - 1;
      // Top & bottom clamped edge strips
      outCtx.drawImage(src, srcX, srcY, srcW, 1, safePad, 0, safeW, safePad);
      outCtx.drawImage(
        src,
        srcX,
        srcBot,
        srcW,
        1,
        safePad,
        safePad + safeH,
        safeW,
        safePad,
      );
      // Left & right clamped edge strips
      outCtx.drawImage(src, srcX, srcY, 1, srcH, 0, safePad, safePad, safeH);
      outCtx.drawImage(
        src,
        srcRight,
        srcY,
        1,
        srcH,
        safePad + safeW,
        safePad,
        safePad,
        safeH,
      );
      // Four clamped corners
      outCtx.drawImage(src, srcX, srcY, 1, 1, 0, 0, safePad, safePad);
      outCtx.drawImage(src, srcRight, srcY, 1, 1, safePad + safeW, 0, safePad, safePad);
      outCtx.drawImage(src, srcX, srcBot, 1, 1, 0, safePad + safeH, safePad, safePad);
      outCtx.drawImage(
        src,
        srcRight,
        srcBot,
        1,
        1,
        safePad + safeW,
        safePad + safeH,
        safePad,
        safePad,
      );
    }
  }

  return {canvas: outCanvas, width: safeW, height: safeH, pad: safePad};
}

/**
 * Progressively downscales a base mip canvas through an explicit target size sequence,
 * stepping by at most 2× per pass (`imageSmoothingQuality = 'high'`) so downsampled
 * rock textures remain crisp with zero bilinear texel-skipping or harsh aliasing.
 */
function buildProgressiveMipPyramid(
  baseLevel: MipLevelCanvas,
  targetSizes: ReadonlyArray<{width: number; height: number; pad?: number}>,
  borderMode: MipBorderMode,
  underfillColor: string,
): TextureMipPyramid {
  const levels: MipLevelCanvas[] = [baseLevel];
  let prev = baseLevel;

  for (const target of targetSizes) {
    const targetW = Math.max(1, Math.round(target.width));
    const targetH = Math.max(1, Math.round(target.height));
    const pad = target.pad ?? prev.pad;
    if (targetW >= prev.width && targetH >= prev.height) continue;

    // Insert intermediate 2× halving steps whenever a jump exceeds 2.05× so every
    // downscale pass stays strictly within high-quality bilinear halving range.
    while (prev.width > targetW * 2.05 || prev.height > targetH * 2.05) {
      const midW = Math.max(targetW, Math.round(prev.width * 0.5));
      const midH = Math.max(targetH, Math.round(prev.height * 0.5));
      const mid = buildPaddedMipCanvas(
        prev.canvas,
        prev.pad,
        prev.pad,
        prev.width,
        prev.height,
        midW,
        midH,
        pad,
        borderMode,
        underfillColor,
      );
      if (!mid) break;
      levels.push(mid);
      prev = mid;
    }

    const next = buildPaddedMipCanvas(
      prev.canvas,
      prev.pad,
      prev.pad,
      prev.width,
      prev.height,
      targetW,
      targetH,
      pad,
      borderMode,
      underfillColor,
    );
    if (!next) break;
    levels.push(next);
    prev = next;
  }

  return {
    levels,
    aspectRatio: baseLevel.height / Math.max(1, baseLevel.width),
    lastSelectedIndex: -1,
  };
}

/**
 * Selects the smallest cached mip tier providing at least `MIP_OVERSAMPLE_FACTOR` (~1.25×)
 * oversampling relative to `renderedScreenWidthPx`, with an 8% downgrade hysteresis band
 * so smooth pinch-zooming across thresholds never flickers or pops.
 */
function selectMipLevelIndex(
  pyramid: TextureMipPyramid,
  renderedScreenWidthPx: number,
): number {
  const levels = pyramid.levels;
  const count = levels.length;
  if (count <= 1) {
    pyramid.lastSelectedIndex = 0;
    return 0;
  }

  const safeScreenPx =
    Number.isFinite(renderedScreenWidthPx) && renderedScreenWidthPx > 0
      ? renderedScreenWidthPx
      : 0;
  const requiredPx = safeScreenPx * MIP_OVERSAMPLE_FACTOR;

  let idealIdx = 0;
  for (let i = count - 1; i >= 0; i--) {
    if (levels[i].width >= requiredPx) {
      idealIdx = i;
      break;
    }
  }

  const prevIdx = pyramid.lastSelectedIndex;
  if (prevIdx < 0 || prevIdx >= count) {
    pyramid.lastSelectedIndex = idealIdx;
    return idealIdx;
  }

  let chosenIdx = prevIdx;
  if (idealIdx < prevIdx) {
    // Zooming in: upgrade immediately to preserve >= 1.25× sharpness floor
    chosenIdx = idealIdx;
  } else if (idealIdx > prevIdx) {
    // Zooming out: require crossing the 8% hysteresis margin before stepping down
    let candidate = prevIdx;
    for (let i = prevIdx + 1; i <= idealIdx; i++) {
      if (requiredPx <= levels[i].width * (1 - MIP_DOWNGRADE_HYSTERESIS)) {
        candidate = i;
      } else {
        break;
      }
    }
    chosenIdx = candidate;
  }

  pyramid.lastSelectedIndex = chosenIdx;
  return chosenIdx;
}

function selectMipLevel(
  pyramid: TextureMipPyramid,
  renderedScreenWidthPx: number,
): MipLevelCanvas {
  const idx = selectMipLevelIndex(pyramid, renderedScreenWidthPx);
  return pyramid.levels[idx] ?? pyramid.levels[0];
}

/**
 * Generates one compact square data-URL thumbnail (default 64×64 px) once on load
 * directly from an already-prepared cropped mipmap pyramid (zero new assets, zero
 * per-frame allocations). Center-crops rectangular wall textures to preserve exact
 * aspect ratio without stretching and returns null safely if canvas export is blocked.
 */
function buildCachedThumbnailDataUrl(
  pyramid: TextureMipPyramid,
  size = 64,
): string | null {
  const levels = pyramid.levels;
  if (levels.length === 0) return null;

  let chosen = levels[levels.length - 1];
  for (let i = levels.length - 1; i >= 0; i--) {
    if (levels[i].width >= size && levels[i].height >= size) {
      chosen = levels[i];
      break;
    }
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = size;
  outCanvas.height = size;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return null;

  const cropSide = Math.max(1, Math.min(chosen.width, chosen.height));
  const srcX = chosen.pad + Math.floor((chosen.width - cropSide) * 0.5);
  const srcY = chosen.pad + Math.floor((chosen.height - cropSide) * 0.5);

  outCtx.fillStyle = '#080d12';
  outCtx.fillRect(0, 0, size, size);
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';
  outCtx.drawImage(chosen.canvas, srcX, srcY, cropSide, cropSide, 0, 0, size, size);

  try {
    return outCanvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

function isSameInspectedTarget(
  a: InspectedBattlefieldTarget | null,
  b: InspectedBattlefieldTarget | null,
): boolean {
  if (!a || !b || a.kind !== b.kind) return false;
  if (a.col !== b.col || a.row !== b.row) return false;
  if (a.kind === 'cliff' && b.kind === 'cliff') {
    return a.edgeIndex === b.edgeIndex;
  }
  return true;
}

/**
 * Prepares a cached progressive 2× downscaled mipmap pyramid (`full 1200×896 → 600×448 →
 * 300×224 → 150×112`) from "Ancient Basalt Cavern Wall" (`ancient_basalt_cavern_wall`)
 * once on load without modifying the original asset. Preserves the full opaque native
 * tiling bounds and builds 2px toroidally wrapped margins on every mip tier purely via
 * `drawImage` so horizontal and vertical cliff tiling stays 100% seamless across every
 * zoom level and camera orientation with zero per-frame canvas allocations.
 */
function buildPreparedWallTexture(
  img: SpriteImageSource,
): PreparedWallTexture | null {
  const dims = getSpriteSourceDimensions(img);
  if (!dims || dims.width <= 0 || dims.height <= 0) return null;

  let cropX = 0;
  let cropY = 0;
  let cropW = dims.width;
  let cropH = dims.height;

  // CORS-safe perimeter opacity verification: keeps full 1200×896 native seamless bounds
  // when opaque edge-to-edge, insetting only if a transparent border pixel is detected.
  try {
    const probeCanvas = document.createElement('canvas');
    probeCanvas.width = dims.width;
    probeCanvas.height = dims.height;
    const probeCtx = probeCanvas.getContext('2d');
    if (probeCtx) {
      probeCtx.drawImage(img, 0, 0, dims.width, dims.height);
      const data = probeCtx.getImageData(0, 0, dims.width, dims.height).data;
      const minW = Math.max(64, Math.round(dims.width * 0.85));
      const minH = Math.max(64, Math.round(dims.height * 0.85));
      const hasTransparentEdge = (
        x0: number,
        y0: number,
        w: number,
        h: number,
      ): boolean => {
        const x1 = x0 + w - 1;
        const y1 = y0 + h - 1;
        for (let x = x0; x <= x1; x++) {
          if (data[(y0 * dims.width + x) * 4 + 3] < 250) return true;
          if (data[(y1 * dims.width + x) * 4 + 3] < 250) return true;
        }
        for (let y = y0; y <= y1; y++) {
          if (data[(y * dims.width + x0) * 4 + 3] < 250) return true;
          if (data[(y * dims.width + x1) * 4 + 3] < 250) return true;
        }
        return false;
      };
      while (
        cropW > minW &&
        cropH > minH &&
        hasTransparentEdge(cropX, cropY, cropW, cropH)
      ) {
        cropX += 1;
        cropY += 1;
        cropW -= 2;
        cropH -= 2;
      }
    }
  } catch {
    // CORS-safe fallback: use verified full opaque 1200×896 bounds
  }

  const pad = ANCIENT_BASALT_WALL_ASSET.padPx;
  const fullLevel = buildPaddedMipCanvas(
    img,
    cropX,
    cropY,
    cropW,
    cropH,
    cropW,
    cropH,
    pad,
    'wrap',
    '#091016',
  );
  if (!fullLevel) return null;

  // Aspect-preserving progressive 2× steps: 1200×896 -> 600×448 -> 300×224 -> 150×112
  const aspect = cropH / Math.max(1, cropW);
  const targetSizes: Array<{width: number; height: number; pad: number}> = [];
  let curW: number = ANCIENT_BASALT_WALL_ASSET.tileWidth; // 600
  if (curW >= cropW) {
    curW = Math.round(cropW * 0.5);
  }
  while (curW >= 120) {
    const curH = Math.max(1, Math.round(curW * aspect));
    targetSizes.push({width: curW, height: curH, pad});
    curW = Math.round(curW * 0.5);
  }

  const pyramid = buildProgressiveMipPyramid(
    fullLevel,
    targetSizes,
    'wrap',
    '#091016',
  );
  return {pyramid};
}

/**
 * Extracts and builds cached clamped mip pyramids (`full -> half`, `pad = 2`,
 * `borderMode = 'clamp'`) once at load time for the three unsheared vertical cliff
 * panels (`p1`, `p2`, `p3`) from `cavern_cliff_steel_blue_current_best`.
 */
function buildPreparedSteelBlueCliffPyramids(
  img: HTMLImageElement,
): Record<CavernCliffPanelId, PreparedSteelBlueCliffPanel> | null {
  const extracted = extractSteelBlueCliffAtlas(img);
  if (!extracted) return null;

  const pad = 2;
  const buildPanel = (
    id: CavernCliffPanelId,
  ): PreparedSteelBlueCliffPanel | null => {
    const panel = extracted.panels[id];
    const w = panel.canvas.width;
    const h = panel.canvas.height;
    const baseLevel = buildPaddedMipCanvas(
      panel.canvas,
      0,
      0,
      w,
      h,
      w,
      h,
      pad,
      'clamp',
      '#091016',
    );
    if (!baseLevel) return null;
    const halfW = Math.max(64, Math.round(w * 0.5));
    const halfH = Math.max(128, Math.round(h * 0.5));
    const pyramid = buildProgressiveMipPyramid(
      baseLevel,
      [{width: halfW, height: halfH, pad}],
      'clamp',
      '#091016',
    );
    return {pyramid, safeVMin: panel.safeVMin};
  };

  const p1 = buildPanel('p1');
  const p2 = buildPanel('p2');
  const p3 = buildPanel('p3');
  if (!p1 || !p2 || !p3) return null;
  return {p1, p2, p3};
}

/**
 * Extracts and builds cached clamped mip pyramids (`full -> half`, `pad = 2`,
 * `borderMode = 'clamp'`) for the Contrast Phase Experiment 1 Charcoal Cavern
 * cliff panels (`p1`, `p2`, `p3`), leaving the Steel-Blue Cliff cache untouched.
 */
function buildPreparedCharcoalCliffPyramids(
  img: HTMLImageElement,
): Record<CavernCliffPanelId, PreparedSteelBlueCliffPanel> | null {
  const extracted = extractCharcoalCavernCliffAtlas(img);
  if (!extracted) return null;

  const pad = 2;
  const buildPanel = (
    id: CavernCliffPanelId,
  ): PreparedSteelBlueCliffPanel | null => {
    const panel = extracted.panels[id];
    const w = panel.canvas.width;
    const h = panel.canvas.height;
    const baseLevel = buildPaddedMipCanvas(
      panel.canvas,
      0,
      0,
      w,
      h,
      w,
      h,
      pad,
      'clamp',
      '#050608',
    );
    if (!baseLevel) return null;
    const halfW = Math.max(64, Math.round(w * 0.5));
    const halfH = Math.max(128, Math.round(h * 0.5));
    const pyramid = buildProgressiveMipPyramid(
      baseLevel,
      [{width: halfW, height: halfH, pad}],
      'clamp',
      '#050608',
    );
    return {pyramid, safeVMin: panel.safeVMin};
  };

  const p1 = buildPanel('p1');
  const p2 = buildPanel('p2');
  const p3 = buildPanel('p3');
  if (!p1 || !p2 || !p3) return null;
  return {p1, p2, p3};
}

/**
 * Selects the sharpest cached mip level for a pixel-art Steel-Blue Cliff panel,
 * preferring native level 0 whenever `edgeScreenLen >= nativeWidth * 0.45` so pixel
 * clusters stay crisp at normal and zoomed-in play while stepping to half-res only
 * when zoomed far out.
 */
function selectSteelBlueCliffMip(
  pyramid: TextureMipPyramid,
  edgeScreenLen: number,
): MipLevelCanvas {
  const nativeLevel = pyramid.levels[0];
  if (nativeLevel && edgeScreenLen >= nativeLevel.width * 0.45) {
    pyramid.lastSelectedIndex = 0;
    return nativeLevel;
  }
  return selectMipLevel(pyramid, edgeScreenLen);
}

interface ComparisonTileAssetSpec {
  readonly width: number;
  readonly height: number;
  readonly cropX: number;
  readonly cropY: number;
  readonly cropSize: number;
  readonly tileSize: number;
  readonly padPx: number;
}

interface PreparedDualComparisonTiles {
  dampTile: PreparedCavernFloorTile;
  cavern2Tile: PreparedCavernFloorTile;
}

interface DualFloorTileAssignment {
  variant: DualFloorVariant;
  uvRot: 0 | 1 | 2 | 3;
}

/**
 * Prepares a cached progressive 2× downscaled mipmap pyramid (`full → 512 → 256 → 128`)
 * once on load from one of the two Asset Manager floor comparison textures
 * (`Damp cavern tile` or `Cavern tile 2`) without altering the original asset or applying
 * color re-tinting / synthetic fracture overlays. Crops strictly to the maximal centered
 * fully-opaque square interior `(cropX, cropY, cropSize, cropSize)` (with CORS-safe
 * perimeter alpha verification) and clamp-extends a 2px border on every mip tier.
 */
function buildPreparedComparisonTile(
  img: SpriteImageSource,
  spec: ComparisonTileAssetSpec,
): PreparedCavernFloorTile | null {
  const dims = getSpriteSourceDimensions(img);
  if (!dims || dims.width <= 0 || dims.height <= 0) return null;

  const scaleX = dims.width / spec.width;
  const scaleY = dims.height / spec.height;
  let cropX = Math.max(
    0,
    Math.min(dims.width - 1, Math.round(spec.cropX * scaleX)),
  );
  let cropY = Math.max(
    0,
    Math.min(dims.height - 1, Math.round(spec.cropY * scaleY)),
  );
  let cropSize = Math.max(
    1,
    Math.min(
      Math.round(spec.cropSize * Math.min(scaleX, scaleY)),
      dims.width - cropX,
      dims.height - cropY,
    ),
  );

  // Verify the cropped square perimeter has zero transparent/semi-transparent pixels
  // (wrapped in try/catch so cross-origin canvases fall back cleanly to the verified crop).
  try {
    const probeCanvas = document.createElement('canvas');
    probeCanvas.width = dims.width;
    probeCanvas.height = dims.height;
    const probeCtx = probeCanvas.getContext('2d');
    if (probeCtx) {
      probeCtx.drawImage(img, 0, 0, dims.width, dims.height);
      const data = probeCtx.getImageData(0, 0, dims.width, dims.height).data;
      const minAllowedSize = Math.max(
        32,
        Math.round(Math.min(dims.width, dims.height) * 0.7),
      );
      const hasTransparentEdge = (
        x0: number,
        y0: number,
        sz: number,
      ): boolean => {
        const x1 = x0 + sz - 1;
        const y1 = y0 + sz - 1;
        for (let x = x0; x <= x1; x++) {
          if (data[(y0 * dims.width + x) * 4 + 3] < 250) return true;
          if (data[(y1 * dims.width + x) * 4 + 3] < 250) return true;
        }
        for (let y = y0; y <= y1; y++) {
          if (data[(y * dims.width + x0) * 4 + 3] < 250) return true;
          if (data[(y * dims.width + x1) * 4 + 3] < 250) return true;
        }
        return false;
      };
      while (
        cropSize > minAllowedSize &&
        hasTransparentEdge(cropX, cropY, cropSize)
      ) {
        cropX += 2;
        cropY += 2;
        cropSize -= 4;
      }
    }
  } catch {
    // CORS-safe fallback: keep the visually inspected opaque centered square crop
  }

  const pad = spec.padPx;
  const fullLevel = buildPaddedMipCanvas(
    img,
    cropX,
    cropY,
    cropSize,
    cropSize,
    cropSize,
    cropSize,
    pad,
    'clamp',
    '#080d12',
  );
  if (!fullLevel) return null;

  // Progressive 2× downscaled square mip tiers: full (868/844) -> 512 -> 256 -> 128
  const targetSizes = [spec.tileSize, 256, 128]
    .filter((sz) => sz < cropSize)
    .map((sz) => ({width: sz, height: sz, pad}));

  const pyramid = buildProgressiveMipPyramid(
    fullLevel,
    targetSizes,
    'clamp',
    '#080d12',
  );
  return {pyramid};
}

/**
 * Prepares a cached progressive 2× downscaled toroidal `'wrap'` mipmap pyramid
 * (`1024 → 512 → 256 → 128`, `pad = 2`) once on load from the temporary experimental
 * dark-grey muted cavern floor texture (`cavern_floor_pixel_dark_muted_1`) using its
 * full-bleed opaque bounds without altering the source asset or any existing floor/wall
 * mip pyramids.
 */
function buildPreparedExpCavernFloorTile(
  img: SpriteImageSource,
): PreparedCavernFloorTile | null {
  const dims = getSpriteSourceDimensions(img);
  if (!dims || dims.width <= 0 || dims.height <= 0) return null;

  const pad = CAVERN_FLOOR_PIXEL_DARK_MUTED_1_ASSET.padPx;
  const srcW = dims.width;
  const srcH = dims.height;
  const fullLevel = buildPaddedMipCanvas(
    img,
    0,
    0,
    srcW,
    srcH,
    srcW,
    srcH,
    pad,
    'wrap',
    '#080d12',
  );
  if (!fullLevel) return null;

  const aspect = srcH / Math.max(1, srcW);
  const targetSizes = [512, 256, 128]
    .filter((sz) => sz < srcW)
    .map((sz) => ({
      width: sz,
      height: Math.max(1, Math.round(sz * aspect)),
      pad,
    }));

  const pyramid = buildProgressiveMipPyramid(
    fullLevel,
    targetSizes,
    'wrap',
    '#080d12',
  );
  return {pyramid};
}

/**
 * Extracts and prepares cached progressive 2× downscaled clamped mipmap pyramids
 * (`256 → 128`, `pad = 2`, `borderMode = 'clamp'`) once on load from the temporary
 * experimental 4-tile cavern floor diamond atlas (`new_asset_1797320614109`).
 * Uses `'clamp'` border padding so individual non-wrapping diamond tiles never
 * bleed opposite edges across each other.
 */
function buildPreparedAtlas4TileFloorTextures(
  img: SpriteImageSource,
): Record<FourTileAtlasVariantId, PreparedCavernFloorTile> | null {
  if (!(img instanceof HTMLImageElement)) return null;
  const extracted = extractFourTileCavernAtlas(img, 256);
  if (!extracted) return null;

  const sq = extracted.squareSize;
  const halfSq = Math.max(64, Math.round(sq * 0.5));
  const pad = 2;

  const buildVariant = (
    id: FourTileAtlasVariantId,
  ): PreparedCavernFloorTile | null => {
    const tileCanvas = extracted.tiles[id].canvas;
    const baseLevel = buildPaddedMipCanvas(
      tileCanvas,
      0,
      0,
      sq,
      sq,
      sq,
      sq,
      pad,
      'clamp',
      '#080d12',
    );
    if (!baseLevel) return null;
    const pyramid = buildProgressiveMipPyramid(
      baseLevel,
      [{width: halfSq, height: halfSq, pad}],
      'clamp',
      '#080d12',
    );
    return {pyramid};
  };

  const tl = buildVariant('tl');
  const tr = buildVariant('tr');
  const bl = buildVariant('bl');
  const br = buildVariant('br');
  if (!tl || !tr || !bl || !br) return null;

  return {tl, tr, bl, br};
}

/**
 * Extracts and prepares cached progressive 2× downscaled clamped mipmap pyramids
 * (`256 → 128`, `pad = 2`, `borderMode = 'clamp'`) once on load from the temporary
 * experimental Steel-Blue Cavern Atlas (`new_asset_1797325439615`, `1010 × 771`).
 */
function buildPreparedSteelBlueAtlasFloorTextures(
  img: SpriteImageSource,
): Record<FourTileAtlasVariantId, PreparedCavernFloorTile> | null {
  if (!(img instanceof HTMLImageElement)) return null;
  const extracted = extractSteelBlueCavernAtlas(img, 256);
  if (!extracted) return null;

  const sq = extracted.squareSize;
  const halfSq = Math.max(64, Math.round(sq * 0.5));
  const pad = 2;

  const buildVariant = (
    id: FourTileAtlasVariantId,
  ): PreparedCavernFloorTile | null => {
    const tileCanvas = extracted.tiles[id].canvas;
    const baseLevel = buildPaddedMipCanvas(
      tileCanvas,
      0,
      0,
      sq,
      sq,
      sq,
      sq,
      pad,
      'clamp',
      '#080d12',
    );
    if (!baseLevel) return null;
    const pyramid = buildProgressiveMipPyramid(
      baseLevel,
      [{width: halfSq, height: halfSq, pad}],
      'clamp',
      '#080d12',
    );
    return {pyramid};
  };

  const tl = buildVariant('tl');
  const tr = buildVariant('tr');
  const bl = buildVariant('bl');
  const br = buildVariant('br');
  if (!tl || !tr || !bl || !br) return null;

  return {tl, tr, bl, br};
}

/**
 * Builds cached progressive 2× downscaled clamped mipmap pyramids (`256 → 128`, `pad = 2`,
 * `borderMode = 'clamp'`) from the Balanced material midpoint variant of the Steel-Blue
 * Cavern Atlas (`extractBalancedSteelBlueCavernAtlas`), leaving the Baseline and Muted
 * pyramids and distribution 100% untouched.
 */
function buildPreparedSteelBlueBalancedFloorTextures(
  img: SpriteImageSource,
): Record<FourTileAtlasVariantId, PreparedCavernFloorTile> | null {
  if (!(img instanceof HTMLImageElement)) return null;
  const extracted = extractBalancedSteelBlueCavernAtlas(img, 256);
  if (!extracted) return null;

  const sq = extracted.squareSize;
  const halfSq = Math.max(64, Math.round(sq * 0.5));
  const pad = 2;

  const buildVariant = (
    id: FourTileAtlasVariantId,
  ): PreparedCavernFloorTile | null => {
    const tileCanvas = extracted.tiles[id].canvas;
    const baseLevel = buildPaddedMipCanvas(
      tileCanvas,
      0,
      0,
      sq,
      sq,
      sq,
      sq,
      pad,
      'clamp',
      '#080d12',
    );
    if (!baseLevel) return null;
    const pyramid = buildProgressiveMipPyramid(
      baseLevel,
      [{width: halfSq, height: halfSq, pad}],
      'clamp',
      '#080d12',
    );
    return {pyramid};
  };

  const tl = buildVariant('tl');
  const tr = buildVariant('tr');
  const bl = buildVariant('bl');
  const br = buildVariant('br');
  if (!tl || !tr || !bl || !br) return null;

  return {tl, tr, bl, br};
}

/**
 * Builds cached progressive 2× downscaled clamped mipmap pyramids (`256 → 128`, `pad = 2`,
 * `borderMode = 'clamp'`) from the isolated muted cool-slate material variant of the
 * Steel-Blue Cavern Atlas (`extractMutedSteelBlueCavernAtlas`), leaving the Baseline
 * pyramids and distribution 100% untouched.
 */
function buildPreparedSteelBlueMutedFloorTextures(
  img: SpriteImageSource,
): Record<FourTileAtlasVariantId, PreparedCavernFloorTile> | null {
  if (!(img instanceof HTMLImageElement)) return null;
  const extracted = extractMutedSteelBlueCavernAtlas(img, 256);
  if (!extracted) return null;

  const sq = extracted.squareSize;
  const halfSq = Math.max(64, Math.round(sq * 0.5));
  const pad = 2;

  const buildVariant = (
    id: FourTileAtlasVariantId,
  ): PreparedCavernFloorTile | null => {
    const tileCanvas = extracted.tiles[id].canvas;
    const baseLevel = buildPaddedMipCanvas(
      tileCanvas,
      0,
      0,
      sq,
      sq,
      sq,
      sq,
      pad,
      'clamp',
      '#080d12',
    );
    if (!baseLevel) return null;
    const pyramid = buildProgressiveMipPyramid(
      baseLevel,
      [{width: halfSq, height: halfSq, pad}],
      'clamp',
      '#080d12',
    );
    return {pyramid};
  };

  const tl = buildVariant('tl');
  const tr = buildVariant('tr');
  const bl = buildVariant('bl');
  const br = buildVariant('br');
  if (!tl || !tr || !bl || !br) return null;

  return {tl, tr, bl, br};
}

/**
 * Extracts and builds cached clamped 2-level mip pyramids (`256 → 128`, `pad = 2`,
 * `borderMode = 'clamp'`) once at load time for the Experiment 2B candidate
 * `Floor Tile Potential` (`new_asset_1797351017777`, `980 × 731`), leaving all
 * Steel-Blue pyramids and distributions 100% untouched.
 */
function buildPreparedFloorTilePotentialPyramids(
  img: HTMLImageElement,
): Record<FourTileAtlasVariantId, TextureMipPyramid> | null {
  const extracted = extractFloorTilePotentialAtlas(img, 256);
  if (!extracted) return null;

  const sq = extracted.squareSize;
  const halfSq = Math.max(64, Math.round(sq * 0.5));
  const pad = 2;

  const buildVariant = (
    id: FourTileAtlasVariantId,
  ): TextureMipPyramid | null => {
    const tileCanvas = extracted.tiles[id].canvas;
    const baseLevel = buildPaddedMipCanvas(
      tileCanvas,
      0,
      0,
      sq,
      sq,
      sq,
      sq,
      pad,
      'clamp',
      '#080d12',
    );
    if (!baseLevel) return null;
    return buildProgressiveMipPyramid(
      baseLevel,
      [{width: halfSq, height: halfSq, pad}],
      'clamp',
      '#080d12',
    );
  };

  const tl = buildVariant('tl');
  const tr = buildVariant('tr');
  const bl = buildVariant('bl');
  const br = buildVariant('br');
  if (!tl || !tr || !bl || !br) return null;

  return {tl, tr, bl, br};
}

/**
 * Builds cached clamped 2-level mip pyramids (`256 -> 128`, `pad = 2`, `borderMode = 'clamp'`)
 * for the Contrast Phase Experiment 1 Charcoal Cavern variant of `Steel-Blue Balanced`
 * (`new_asset_1797325439615.png`), leaving all Steel-Blue pyramids 100% untouched.
 */
function buildPreparedCharcoalSteelBlueFloorTextures(
  img: SpriteImageSource,
): Record<FourTileAtlasVariantId, PreparedCavernFloorTile> | null {
  if (!(img instanceof HTMLImageElement)) return null;
  const extracted = extractCharcoalSteelBlueCavernAtlas(img, 256);
  if (!extracted) return null;

  const sq = extracted.squareSize;
  const halfSq = Math.max(64, Math.round(sq * 0.5));
  const pad = 2;

  const buildVariant = (
    id: FourTileAtlasVariantId,
  ): PreparedCavernFloorTile | null => {
    const tileCanvas = extracted.tiles[id].canvas;
    const baseLevel = buildPaddedMipCanvas(
      tileCanvas,
      0,
      0,
      sq,
      sq,
      sq,
      sq,
      pad,
      'clamp',
      '#050608',
    );
    if (!baseLevel) return null;
    const pyramid = buildProgressiveMipPyramid(
      baseLevel,
      [{width: halfSq, height: halfSq, pad}],
      'clamp',
      '#050608',
    );
    return {pyramid};
  };

  const tl = buildVariant('tl');
  const tr = buildVariant('tr');
  const bl = buildVariant('bl');
  const br = buildVariant('br');
  if (!tl || !tr || !bl || !br) return null;

  return {tl, tr, bl, br};
}

/**
 * Builds cached clamped 2-level mip pyramids (`256 -> 128`, `pad = 2`, `borderMode = 'clamp'`)
 * for the Contrast Phase Experiment 1 Charcoal Cavern variant of `Floor Tile Potential`
 * (`new_asset_1797351017777.png`), leaving all Steel-Blue pyramids 100% untouched.
 */
function buildPreparedCharcoalFloorTilePotentialPyramids(
  img: HTMLImageElement,
): Record<FourTileAtlasVariantId, TextureMipPyramid> | null {
  const extracted = extractCharcoalFloorTilePotentialAtlas(img, 256);
  if (!extracted) return null;

  const sq = extracted.squareSize;
  const halfSq = Math.max(64, Math.round(sq * 0.5));
  const pad = 2;

  const buildVariant = (
    id: FourTileAtlasVariantId,
  ): TextureMipPyramid | null => {
    const tileCanvas = extracted.tiles[id].canvas;
    const baseLevel = buildPaddedMipCanvas(
      tileCanvas,
      0,
      0,
      sq,
      sq,
      sq,
      sq,
      pad,
      'clamp',
      '#050608',
    );
    if (!baseLevel) return null;
    return buildProgressiveMipPyramid(
      baseLevel,
      [{width: halfSq, height: halfSq, pad}],
      'clamp',
      '#050608',
    );
  };

  const tl = buildVariant('tl');
  const tr = buildVariant('tr');
  const bl = buildVariant('bl');
  const br = buildVariant('br');
  if (!tl || !tr || !bl || !br) return null;

  return {tl, tr, bl, br};
}

/**
 * Preserved prior coordinate frames embedded cleanly inside the reoriented 9×15 arena:
 * - Original 10×7 region embedded inside the previous 12×9 arena (`origRow + 2`).
 * - Previous 12×9 battlefield rotated 90° clockwise (`newCol = 8 - oldRow`,
 *   `newRow = oldCol + 2`) to occupy `col ∈ [0..8], row ∈ [2..13]` verbatim (108 tiles),
 *   seamlessly extended by 27 new tiles (`row 0`, `row 1` North and `row 14` South).
 */
const ORIGINAL_GRID_COLS = 10;
const ORIGINAL_GRID_ROWS = 7;
const EXPANSION_NORTH_ROWS = 2;
const PREV_GRID_COLS = 12;
const PREV_GRID_ROWS = 9;
const REORIENT_NORTH_ROWS = 2;

/**
 * Derives renderer-local floor texture assignments and deterministic 0°/90°/180°/270°
 * UV rotations directly from the authoritative `BattlefieldGrid`'s `terrainId` values,
 * avoiding identical UV orientation on orthogonally adjacent same-variant tiles.
 */
function buildDualFloorAssignmentsFromGrid(
  grid: BattlefieldGrid,
): DualFloorTileAssignment[][] {
  const assignments: DualFloorTileAssignment[][] = [];
  for (let r = 0; r < grid.rows; r++) {
    const rowOut: DualFloorTileAssignment[] = [];
    for (let c = 0; c < grid.cols; c++) {
      const tile = grid.getTile(c, r);
      const variant: DualFloorVariant =
        tile?.terrainId === 'damp_cavern_floor'
          ? 'damp_cavern'
          : 'cavern_tile_2';
      const hash =
        (((c + 3) * 2654435761) ^ ((r + 7) * 2246822519) ^ 0x9e3779b9) >>> 0;
      const baseRot = (hash >>> 3) & 3;
      const left = c > 0 ? rowOut[c - 1] : null;
      const up = r > 0 ? assignments[r - 1][c] : null;

      let chosenRot = baseRot as 0 | 1 | 2 | 3;
      for (let step = 0; step < 4; step++) {
        const cand = ((baseRot + step) & 3) as 0 | 1 | 2 | 3;
        const clashLeft =
          left !== null && left.variant === variant && left.uvRot === cand;
        const clashUp =
          up !== null && up.variant === variant && up.uvRot === cand;
        if (!clashLeft && !clashUp) {
          chosenRot = cand;
          break;
        }
      }
      rowOut.push({variant, uvRot: chosenRot});
    }
    assignments.push(rowOut);
  }
  return assignments;
}

/**
 * Prepares a lightweight load-time seamless offscreen tile canvas from the raw
 * "Cavern tile" asset (`new_asset_1796953546326`, 946×988) without modifying the
 * source image. Crops strictly inside the visually verified fully-opaque centered
 * square `(76, 72, 780, 780)` to remove outer translucent/pale rim artifacts, then
 * performs a two-pass C1 overlap-strip blend so left/right and top/bottom edges
 * wrap continuously across neighboring diamond tiles. Includes a 4px toroidal pad
 * for hairline-free same-elevation seams and falls back cleanly to a pure drawImage
 * square crop if canvas pixel access is ever blocked by CORS.
 */
function buildPreparedCavernFloorTile(
  img: SpriteImageSource,
): PreparedCavernFloorTile | null {
  const dims = getSpriteSourceDimensions(img);
  if (!dims || dims.width <= 0 || dims.height <= 0) return null;

  const scaleX = dims.width / CAVERN_FLOOR_TILE_ASSET.width;
  const scaleY = dims.height / CAVERN_FLOOR_TILE_ASSET.height;
  const rawCropX = Math.round(CAVERN_FLOOR_TILE_ASSET.cropX * scaleX);
  const rawCropY = Math.round(CAVERN_FLOOR_TILE_ASSET.cropY * scaleY);
  const rawCropSize = Math.round(
    CAVERN_FLOOR_TILE_ASSET.cropSize * Math.min(scaleX, scaleY),
  );
  const cropX = Math.max(0, Math.min(dims.width - 1, rawCropX));
  const cropY = Math.max(0, Math.min(dims.height - 1, rawCropY));
  const cropSize = Math.max(
    1,
    Math.min(rawCropSize, dims.width - cropX, dims.height - cropY),
  );

  const tileSize = CAVERN_FLOOR_TILE_ASSET.seamlessTileSize;
  const blend = Math.min(
    Math.floor(tileSize * 0.2),
    CAVERN_FLOOR_TILE_ASSET.blendMarginPx,
  );
  const pad = CAVERN_FLOOR_TILE_ASSET.wrapPadPx;
  const workSize = tileSize + blend;

  const workCanvas = document.createElement('canvas');
  workCanvas.width = workSize;
  workCanvas.height = workSize;
  const workCtx = workCanvas.getContext('2d');
  if (!workCtx) return null;

  workCtx.imageSmoothingEnabled = true;
  workCtx.imageSmoothingQuality = 'high';
  workCtx.drawImage(
    img,
    cropX,
    cropY,
    cropSize,
    cropSize,
    0,
    0,
    workSize,
    workSize,
  );

  try {
    const srcImg = workCtx.getImageData(0, 0, workSize, workSize);
    const src = srcImg.data;

    // Pass 1: Horizontal overlap-strip blend (columns [0, blend) blend with [tileSize, workSize))
    // guarantees exact rock continuity across col -> col + 1 tile boundaries while keeping
    // the interior [blend, tileSize) 100% untouched original stone detail.
    const hBuf = new Uint8ClampedArray(tileSize * workSize * 4);
    for (let y = 0; y < workSize; y++) {
      const srcRow = y * workSize;
      const hRow = y * tileSize;
      for (let x = 0; x < tileSize; x++) {
        const dstIdx = (hRow + x) * 4;
        const aIdx = (srcRow + x) * 4;
        if (x < blend) {
          const u = x / blend;
          const t = u * u * (3 - 2 * u);
          const invT = 1 - t;
          const bIdx = (srcRow + x + tileSize) * 4;
          hBuf[dstIdx] = Math.round(src[bIdx] * invT + src[aIdx] * t);
          hBuf[dstIdx + 1] = Math.round(
            src[bIdx + 1] * invT + src[aIdx + 1] * t,
          );
          hBuf[dstIdx + 2] = Math.round(
            src[bIdx + 2] * invT + src[aIdx + 2] * t,
          );
          hBuf[dstIdx + 3] = 255;
        } else {
          hBuf[dstIdx] = src[aIdx];
          hBuf[dstIdx + 1] = src[aIdx + 1];
          hBuf[dstIdx + 2] = src[aIdx + 2];
          hBuf[dstIdx + 3] = 255;
        }
      }
    }

    // Pass 2: Vertical overlap-strip blend (rows [0, blend) blend with [tileSize, workSize))
    // guarantees exact rock continuity across row -> row + 1 tile boundaries.
    const seamless = new Uint8ClampedArray(tileSize * tileSize * 4);
    for (let y = 0; y < tileSize; y++) {
      const rowA = y * tileSize;
      const rowB = (y + tileSize) * tileSize;
      const isBlendRow = y < blend;
      const v = isBlendRow ? y / blend : 1;
      const t = v * v * (3 - 2 * v);
      const invT = 1 - t;
      for (let x = 0; x < tileSize; x++) {
        const dstIdx = (rowA + x) * 4;
        if (isBlendRow) {
          const bIdx = (rowB + x) * 4;
          seamless[dstIdx] = Math.round(hBuf[bIdx] * invT + hBuf[dstIdx] * t);
          seamless[dstIdx + 1] = Math.round(
            hBuf[bIdx + 1] * invT + hBuf[dstIdx + 1] * t,
          );
          seamless[dstIdx + 2] = Math.round(
            hBuf[bIdx + 2] * invT + hBuf[dstIdx + 2] * t,
          );
          seamless[dstIdx + 3] = 255;
        } else {
          seamless[dstIdx] = hBuf[dstIdx];
          seamless[dstIdx + 1] = hBuf[dstIdx + 1];
          seamless[dstIdx + 2] = hBuf[dstIdx + 2];
          seamless[dstIdx + 3] = 255;
        }
      }
    }

    // Write into a padded canvas with toroidal wrap margin so same-elevation clip expansion
    // (~0.75px) samples exact wrapped stone pixels with zero hairline gaps.
    const outSize = tileSize + pad * 2;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = outSize;
    outCanvas.height = outSize;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return null;

    const outImg = outCtx.createImageData(outSize, outSize);
    const out = outImg.data;
    for (let dy = 0; dy < outSize; dy++) {
      const sy = (((dy - pad) % tileSize) + tileSize) % tileSize;
      const syOff = sy * tileSize;
      const dyOff = dy * outSize;
      for (let dx = 0; dx < outSize; dx++) {
        const sx = (((dx - pad) % tileSize) + tileSize) % tileSize;
        const sIdx = (syOff + sx) * 4;
        const dIdx = (dyOff + dx) * 4;
        out[dIdx] = seamless[sIdx];
        out[dIdx + 1] = seamless[sIdx + 1];
        out[dIdx + 2] = seamless[sIdx + 2];
        out[dIdx + 3] = 255;
      }
    }
    outCtx.putImageData(outImg, 0, 0);
    const baseLevel: MipLevelCanvas = {
      canvas: outCanvas,
      width: tileSize,
      height: tileSize,
      pad,
    };
    const pyramid = buildProgressiveMipPyramid(
      baseLevel,
      [
        {width: 256, height: 256, pad: 2},
        {width: 128, height: 128, pad: 2},
      ],
      'wrap',
      '#18242c',
    );
    return {pyramid};
  } catch {
    // CORS-safe fallback: draw the clean centered opaque square crop without pixel readback
    const baseLevel = buildPaddedMipCanvas(
      img,
      cropX,
      cropY,
      cropSize,
      cropSize,
      tileSize,
      tileSize,
      0,
      'clamp',
      '#18242c',
    );
    if (!baseLevel) return null;
    const pyramid = buildProgressiveMipPyramid(
      baseLevel,
      [
        {width: 256, height: 256, pad: 0},
        {width: 128, height: 128, pad: 0},
      ],
      'clamp',
      '#18242c',
    );
    return {pyramid};
  }
}

interface PreparedWeatheredBasaltSlabs {
  variants: TextureMipPyramid[];
}

type WeatheredCrackStyle =
  | 'hairline'
  | 'branching'
  | 'corner_fracture'
  | 'diagonal_fissure';

interface WeatheredSlabVariantSpec {
  readonly seed: number;
  readonly cropFrac: number;
  readonly offsetU: number;
  readonly offsetV: number;
  readonly rot90: 0 | 1 | 2 | 3;
  readonly flipX: boolean;
  readonly toneBucket: 0 | 1 | 2;
  readonly toneLift: number;
  readonly rShift: number;
  readonly gShift: number;
  readonly bShift: number;
  readonly contrast: number;
  readonly detailBoost: number;
  readonly crackStyle: WeatheredCrackStyle;
  readonly mineralTrace: boolean;
  readonly chippedCorners: ReadonlyArray<0 | 1 | 2 | 3>;
}

/**
 * 8 deterministic weathered basalt slab variants covering subtle charcoal, dark slate,
 * and fractured subterranean basalt variations derived directly from the clean interior
 * of "Cavern tile" (`new_asset_1796953546326`).
 */
const WEATHERED_SLAB_SPECS: ReadonlyArray<WeatheredSlabVariantSpec> = [
  {
    seed: 81307,
    cropFrac: 0.74,
    offsetU: 0.12,
    offsetV: 0.18,
    rot90: 0,
    flipX: false,
    toneBucket: 0,
    toneLift: -4.5,
    rShift: -1.5,
    gShift: 0,
    bShift: 2.0,
    contrast: 1.54,
    detailBoost: 2.35,
    crackStyle: 'hairline',
    mineralTrace: false,
    chippedCorners: [2],
  },
  {
    seed: 89227,
    cropFrac: 0.72,
    offsetU: 0.84,
    offsetV: 0.14,
    rot90: 1,
    flipX: false,
    toneBucket: 2,
    toneLift: 5.5,
    rShift: -2.0,
    gShift: 2.0,
    bShift: 5.0,
    contrast: 1.48,
    detailBoost: 2.2,
    crackStyle: 'branching',
    mineralTrace: true,
    chippedCorners: [0, 2],
  },
  {
    seed: 97151,
    cropFrac: 0.78,
    offsetU: 0.52,
    offsetV: 0.68,
    rot90: 2,
    flipX: true,
    toneBucket: 1,
    toneLift: 1.0,
    rShift: 1.5,
    gShift: 1.0,
    bShift: -0.5,
    contrast: 1.58,
    detailBoost: 2.4,
    crackStyle: 'corner_fracture',
    mineralTrace: true,
    chippedCorners: [1],
  },
  {
    seed: 105097,
    cropFrac: 0.7,
    offsetU: 0.22,
    offsetV: 0.86,
    rot90: 3,
    flipX: false,
    toneBucket: 0,
    toneLift: -7.0,
    rShift: -2.0,
    gShift: -1.0,
    bShift: 1.0,
    contrast: 1.62,
    detailBoost: 2.45,
    crackStyle: 'diagonal_fissure',
    mineralTrace: false,
    chippedCorners: [3, 1],
  },
  {
    seed: 113021,
    cropFrac: 0.76,
    offsetU: 0.76,
    offsetV: 0.72,
    rot90: 0,
    flipX: true,
    toneBucket: 2,
    toneLift: 7.0,
    rShift: -2.5,
    gShift: 2.5,
    bShift: 5.5,
    contrast: 1.46,
    detailBoost: 2.25,
    crackStyle: 'branching',
    mineralTrace: true,
    chippedCorners: [0],
  },
  {
    seed: 120947,
    cropFrac: 0.8,
    offsetU: 0.36,
    offsetV: 0.34,
    rot90: 1,
    flipX: true,
    toneBucket: 1,
    toneLift: -1.5,
    rShift: 1.0,
    gShift: 1.0,
    bShift: 1.5,
    contrast: 1.52,
    detailBoost: 2.3,
    crackStyle: 'hairline',
    mineralTrace: false,
    chippedCorners: [2, 3],
  },
  {
    seed: 128873,
    cropFrac: 0.71,
    offsetU: 0.9,
    offsetV: 0.48,
    rot90: 2,
    flipX: false,
    toneBucket: 2,
    toneLift: 3.5,
    rShift: -3.0,
    gShift: 3.0,
    bShift: 4.5,
    contrast: 1.55,
    detailBoost: 2.35,
    crackStyle: 'corner_fracture',
    mineralTrace: true,
    chippedCorners: [1, 3],
  },
  {
    seed: 136811,
    cropFrac: 0.75,
    offsetU: 0.16,
    offsetV: 0.56,
    rot90: 3,
    flipX: true,
    toneBucket: 0,
    toneLift: -5.5,
    rShift: 0.0,
    gShift: 0.5,
    bShift: 2.0,
    contrast: 1.6,
    detailBoost: 2.5,
    crackStyle: 'diagonal_fissure',
    mineralTrace: true,
    chippedCorners: [0, 3],
  },
];

function createValueNoiseGrid(gridSize: number, rand: () => number): Float32Array {
  const n = gridSize + 1;
  const grid = new Float32Array(n * n);
  for (let i = 0; i < grid.length; i++) {
    grid[i] = rand() * 2 - 1;
  }
  return grid;
}

function sampleValueNoiseGrid(
  grid: Float32Array,
  gridSize: number,
  u: number,
  v: number,
): number {
  const n = gridSize + 1;
  const gx = u * gridSize;
  const gy = v * gridSize;
  const x0 = Math.min(gridSize - 1, Math.max(0, Math.floor(gx)));
  const y0 = Math.min(gridSize - 1, Math.max(0, Math.floor(gy)));
  const fx = gx - x0;
  const fy = gy - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const row0 = y0 * n;
  const row1 = (y0 + 1) * n;
  const v00 = grid[row0 + x0];
  const v10 = grid[row0 + x0 + 1];
  const v01 = grid[row1 + x0];
  const v11 = grid[row1 + x0 + 1];
  const top = v00 + (v10 - v00) * sx;
  const bot = v01 + (v11 - v01) * sx;
  return top + (bot - top) * sy;
}

function computeSeparableBoxBlur(
  src: Float32Array,
  size: number,
  radius: number,
): Float32Array {
  const tmp = new Float32Array(size * size);
  const dst = new Float32Array(size * size);
  const span = radius * 2 + 1;

  for (let y = 0; y < size; y++) {
    const rowOff = y * size;
    let sum = 0;
    for (let k = -radius; k <= radius; k++) {
      const clamped = Math.max(0, Math.min(size - 1, k));
      sum += src[rowOff + clamped];
    }
    tmp[rowOff] = sum / span;
    for (let x = 1; x < size; x++) {
      const prevIdx = Math.max(0, x - radius - 1);
      const nextIdx = Math.min(size - 1, x + radius);
      sum += src[rowOff + nextIdx] - src[rowOff + prevIdx];
      tmp[rowOff + x] = sum / span;
    }
  }

  for (let x = 0; x < size; x++) {
    let sum = 0;
    for (let k = -radius; k <= radius; k++) {
      const clamped = Math.max(0, Math.min(size - 1, k));
      sum += tmp[clamped * size + x];
    }
    dst[x] = sum / span;
    for (let y = 1; y < size; y++) {
      const prevRow = Math.max(0, y - radius - 1);
      const nextRow = Math.min(size - 1, y + radius);
      sum += tmp[nextRow * size + x] - tmp[prevRow * size + x];
      dst[y * size + x] = sum / span;
    }
  }

  return dst;
}

function buildOrganicEdgeProfile(
  size: number,
  rand: () => number,
): Float32Array {
  const profile = new Float32Array(size);
  const p1 = rand() * Math.PI * 2;
  const p2 = rand() * Math.PI * 2;
  const p3 = rand() * Math.PI * 2;
  const f1 = 2 + Math.floor(rand() * 3);
  const f2 = 6 + Math.floor(rand() * 5);
  const f3 = 15 + Math.floor(rand() * 9);

  const notchCount = 2 + Math.floor(rand() * 3);
  const notches: Array<{pos: number; depth: number; sigma: number}> = [];
  for (let i = 0; i < notchCount; i++) {
    notches.push({
      pos: (0.14 + rand() * 0.72) * size,
      depth: 1.5 + rand() * 2.6,
      sigma: 2.2 + rand() * 3.8,
    });
  }

  for (let i = 0; i < size; i++) {
    const t = i / size;
    let w =
      3.55 +
      Math.sin(t * Math.PI * 2 * f1 + p1) * 0.8 +
      Math.sin(t * Math.PI * 2 * f2 + p2) * 0.55 +
      Math.sin(t * Math.PI * 2 * f3 + p3) * 0.35;
    for (let n = 0; n < notches.length; n++) {
      const nt = notches[n];
      const d = (i - nt.pos) / nt.sigma;
      if (Math.abs(d) < 3.2) {
        w += nt.depth * Math.exp(-d * d);
      }
    }
    profile[i] = Math.max(2.3, Math.min(7.6, w));
  }
  return profile;
}

function drawJaggedRockFracture(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  startAngle: number,
  totalLength: number,
  segments: number,
  baseWidth: number,
  rand: () => number,
  withTealTrace: boolean,
  branchChance: number,
): void {
  const pts: Array<{x: number; y: number}> = [{x: startX, y: startY}];
  let cx = startX;
  let cy = startY;
  let angle = startAngle;
  const stepLen = totalLength / Math.max(2, segments);

  for (let i = 1; i <= segments; i++) {
    angle += (rand() - 0.5) * 0.62;
    const len = stepLen * (0.72 + rand() * 0.56);
    cx += Math.cos(angle) * len;
    cy += Math.sin(angle) * len;
    pts.push({x: cx, y: cy});
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. Faint 1px adjacent stone-lip catchlight so the fissure reads etched into solid rock
  for (let i = 0; i < pts.length - 1; i++) {
    const progress = i / Math.max(1, pts.length - 1);
    const w = Math.max(0.7, baseWidth * (1 - progress * 0.6));
    ctx.strokeStyle = `rgba(120, 152, 162, ${(0.17 * (1 - progress * 0.55)).toFixed(3)})`;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(pts[i].x + 1.15, pts[i].y + 1.1);
    ctx.lineTo(pts[i + 1].x + 1.15, pts[i + 1].y + 1.1);
    ctx.stroke();
  }

  // 2. Dark etched fissure interior (tapering cleanly toward crack tip)
  for (let i = 0; i < pts.length - 1; i++) {
    const progress = i / Math.max(1, pts.length - 1);
    const w = Math.max(0.75, baseWidth * (1 - progress * 0.62));
    ctx.strokeStyle = `rgba(4, 7, 11, ${(0.86 - progress * 0.28).toFixed(3)})`;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
    ctx.stroke();
  }

  // 3. Optional faint, desaturated muted-teal mineral trace tucked inside part of the fracture
  if (withTealTrace && pts.length >= 4) {
    const traceStart = Math.max(1, Math.floor(pts.length * 0.18));
    const traceEnd = Math.min(pts.length - 1, traceStart + Math.max(2, Math.floor(pts.length * 0.42)));
    ctx.strokeStyle = 'rgba(62, 156, 146, 0.18)';
    ctx.lineWidth = Math.max(0.8, baseWidth * 0.62);
    ctx.beginPath();
    ctx.moveTo(pts[traceStart].x, pts[traceStart].y);
    for (let i = traceStart + 1; i <= traceEnd; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.stroke();
  }
  ctx.restore();

  // 4. Optional short branching fracture offshoot
  if (branchChance > 0 && pts.length >= 5) {
    const branchCount = rand() < branchChance ? (rand() < 0.45 ? 2 : 1) : 0;
    for (let b = 0; b < branchCount; b++) {
      const pivotIdx = Math.min(
        pts.length - 2,
        Math.max(1, Math.floor((0.28 + rand() * 0.42) * (pts.length - 1))),
      );
      const p0 = pts[pivotIdx];
      const pNext = pts[pivotIdx + 1];
      const baseAng = Math.atan2(pNext.y - p0.y, pNext.x - p0.x);
      const forkSign = rand() < 0.5 ? -1 : 1;
      const forkAng = baseAng + forkSign * (0.45 + rand() * 0.48);
      drawJaggedRockFracture(
        ctx,
        p0.x,
        p0.y,
        forkAng,
        totalLength * (0.3 + rand() * 0.22),
        Math.max(3, Math.floor(segments * 0.45)),
        Math.max(0.9, baseWidth * 0.68),
        rand,
        false,
        0,
      );
    }
  }
}

function drawWeatheredSlabOverlayDetails(
  ctx: CanvasRenderingContext2D,
  size: number,
  spec: WeatheredSlabVariantSpec,
  rand: () => number,
): void {
  const edgeOrigin = (
    edge: number,
  ): {x: number; y: number; inwardAngle: number} => {
    const t = 0.16 + rand() * 0.68;
    if (edge === 0) {
      return {x: t * size, y: 3, inwardAngle: Math.PI * 0.5 + (rand() - 0.5) * 0.55};
    }
    if (edge === 1) {
      return {x: size - 3, y: t * size, inwardAngle: Math.PI + (rand() - 0.5) * 0.55};
    }
    if (edge === 2) {
      return {x: t * size, y: size - 3, inwardAngle: -Math.PI * 0.5 + (rand() - 0.5) * 0.55};
    }
    return {x: 3, y: t * size, inwardAngle: (rand() - 0.5) * 0.55};
  };

  // 1. Etched cracks & branching fractures varied per slab variant
  const primaryEdge = Math.floor(rand() * 4);
  const secondaryEdge = (primaryEdge + 1 + Math.floor(rand() * 2)) % 4;

  if (spec.crackStyle === 'hairline') {
    const o1 = edgeOrigin(primaryEdge);
    drawJaggedRockFracture(
      ctx,
      o1.x,
      o1.y,
      o1.inwardAngle,
      size * (0.28 + rand() * 0.16),
      7,
      1.35,
      rand,
      spec.mineralTrace,
      0.25,
    );
    const o2 = edgeOrigin(secondaryEdge);
    drawJaggedRockFracture(
      ctx,
      o2.x,
      o2.y,
      o2.inwardAngle,
      size * (0.2 + rand() * 0.14),
      5,
      1.15,
      rand,
      false,
      0,
    );
  } else if (spec.crackStyle === 'branching') {
    const o1 = edgeOrigin(primaryEdge);
    drawJaggedRockFracture(
      ctx,
      o1.x,
      o1.y,
      o1.inwardAngle,
      size * (0.52 + rand() * 0.2),
      11,
      1.85,
      rand,
      spec.mineralTrace,
      0.95,
    );
    const o2 = edgeOrigin(secondaryEdge);
    drawJaggedRockFracture(
      ctx,
      o2.x,
      o2.y,
      o2.inwardAngle,
      size * (0.18 + rand() * 0.12),
      5,
      1.15,
      rand,
      false,
      0,
    );
  } else if (spec.crackStyle === 'corner_fracture') {
    const corner = spec.chippedCorners[0] ?? 0;
    const cx = corner === 1 || corner === 2 ? size - 4 : 4;
    const cy = corner === 2 || corner === 3 ? size - 4 : 4;
    const diagAng = Math.atan2(size * 0.5 - cy, size * 0.5 - cx) + (rand() - 0.5) * 0.42;
    drawJaggedRockFracture(
      ctx,
      cx,
      cy,
      diagAng,
      size * (0.38 + rand() * 0.16),
      8,
      1.75,
      rand,
      spec.mineralTrace,
      0.7,
    );
    const oppEdge = (corner + 2) % 4;
    const o2 = edgeOrigin(oppEdge);
    drawJaggedRockFracture(
      ctx,
      o2.x,
      o2.y,
      o2.inwardAngle,
      size * (0.22 + rand() * 0.14),
      6,
      1.2,
      rand,
      false,
      0,
    );
  } else {
    const o1 = edgeOrigin(primaryEdge);
    drawJaggedRockFracture(
      ctx,
      o1.x,
      o1.y,
      o1.inwardAngle + (rand() < 0.5 ? 0.35 : -0.35),
      size * (0.48 + rand() * 0.18),
      10,
      1.7,
      rand,
      spec.mineralTrace,
      0.85,
    );
    const o2 = edgeOrigin((primaryEdge + 2) % 4);
    drawJaggedRockFracture(
      ctx,
      o2.x,
      o2.y,
      o2.inwardAngle,
      size * (0.2 + rand() * 0.12),
      5,
      1.25,
      rand,
      false,
      0,
    );
  }

  // 2. Shallow pitted rock indentations & small angular chipped facets
  const pitCount = 5 + Math.floor(rand() * 4);
  for (let p = 0; p < pitCount; p++) {
    const px = 22 + rand() * (size - 44);
    const py = 22 + rand() * (size - 44);
    const pr = 2.6 + rand() * 4.8;
    const sides = 5 + Math.floor(rand() * 3);
    ctx.save();
    ctx.beginPath();
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2 + rand() * 0.35;
      const rad = pr * (0.65 + rand() * 0.5);
      const vx = px + Math.cos(a) * rad;
      const vy = py + Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fillStyle = `rgba(5, 9, 13, ${(0.28 + rand() * 0.22).toFixed(3)})`;
    ctx.fill();
    ctx.strokeStyle = 'rgba(116, 148, 158, 0.11)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Occasional tiny desaturated muted-teal mineral fleck nestled inside a weathered pit
    if (spec.mineralTrace && p === 0) {
      ctx.fillStyle = 'rgba(64, 154, 144, 0.20)';
      ctx.beginPath();
      ctx.arc(px + 0.5, py + 0.5, Math.max(0.8, pr * 0.36), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

/**
 * Pre-bakes 8 deterministic weathered, fractured dark basalt slab variants once on load
 * directly from the clean interior of "Cavern tile" (`new_asset_1796953546326`).
 * Enhances geological contrast/roughness, carves irregular recessed outer stone crevices
 * with chipped corners and restrained inner slate bevels, adds per-variant charcoal/slate
 * tonal shifts, and etches natural hairline/branching cracks plus faint muted-teal mineral
 * traces. Includes a complete CORS-safe Canvas 2D fallback if pixel readback is blocked.
 */
function buildPreparedWeatheredBasaltSlabs(
  img: SpriteImageSource,
): PreparedWeatheredBasaltSlabs | null {
  const dims = getSpriteSourceDimensions(img);
  if (!dims || dims.width <= 0 || dims.height <= 0) return null;

  const scaleX = dims.width / CAVERN_FLOOR_TILE_ASSET.width;
  const scaleY = dims.height / CAVERN_FLOOR_TILE_ASSET.height;
  const intX = Math.max(
    0,
    Math.min(
      dims.width - 1,
      Math.round(CAVERN_FLOOR_TILE_ASSET.weatheredInteriorX * scaleX),
    ),
  );
  const intY = Math.max(
    0,
    Math.min(
      dims.height - 1,
      Math.round(CAVERN_FLOOR_TILE_ASSET.weatheredInteriorY * scaleY),
    ),
  );
  const intSize = Math.max(
    32,
    Math.min(
      Math.round(
        CAVERN_FLOOR_TILE_ASSET.weatheredInteriorSize * Math.min(scaleX, scaleY),
      ),
      dims.width - intX,
      dims.height - intY,
    ),
  );

  const slabSize = CAVERN_FLOOR_TILE_ASSET.weatheredSlabSize;
  const pad = CAVERN_FLOOR_TILE_ASSET.weatheredPadPx;
  const outSize = slabSize + pad * 2;
  const variantCount = Math.min(
    CAVERN_FLOOR_TILE_ASSET.weatheredVariantCount,
    WEATHERED_SLAB_SPECS.length,
  );

  const workCanvas = document.createElement('canvas');
  workCanvas.width = slabSize;
  workCanvas.height = slabSize;
  const workCtx = workCanvas.getContext('2d');
  if (!workCtx) return null;

  const variants: TextureMipPyramid[] = [];

  for (let v = 0; v < variantCount; v++) {
    const spec = WEATHERED_SLAB_SPECS[v];
    const rand = seededRandom(spec.seed);

    const subSize = Math.max(16, Math.round(intSize * spec.cropFrac));
    const maxOff = Math.max(0, intSize - subSize);
    const sx = intX + Math.round(maxOff * spec.offsetU);
    const sy = intY + Math.round(maxOff * spec.offsetV);

    // Draw varied rotated/flipped clean sub-crop onto working canvas
    workCtx.save();
    workCtx.clearRect(0, 0, slabSize, slabSize);
    workCtx.imageSmoothingEnabled = true;
    workCtx.imageSmoothingQuality = 'high';
    workCtx.translate(slabSize * 0.5, slabSize * 0.5);
    if (spec.rot90 !== 0) {
      workCtx.rotate(spec.rot90 * (Math.PI * 0.5));
    }
    if (spec.flipX) {
      workCtx.scale(-1, 1);
    }
    workCtx.drawImage(
      img,
      sx,
      sy,
      subSize,
      subSize,
      -slabSize * 0.5,
      -slabSize * 0.5,
      slabSize,
      slabSize,
    );
    workCtx.restore();

    const outCanvas = document.createElement('canvas');
    outCanvas.width = outSize;
    outCanvas.height = outSize;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return null;

    // Deep charcoal crevice base underfill across full padded bounds
    outCtx.fillStyle = '#080d12';
    outCtx.fillRect(0, 0, outSize, outSize);

    let pixelPassApplied = false;
    try {
      const srcImg = workCtx.getImageData(0, 0, slabSize, slabSize);
      const src = srcImg.data;
      const pixelCount = slabSize * slabSize;
      const luma = new Float32Array(pixelCount);
      const srcTeal = new Float32Array(pixelCount);

      for (let i = 0; i < pixelCount; i++) {
        const idx = i * 4;
        const r = src[idx];
        const g = src[idx + 1];
        const b = src[idx + 2];
        luma[i] = 0.299 * r + 0.587 * g + 0.114 * b;
        srcTeal[i] = Math.max(0, (g + b) * 0.5 - r);
      }

      const localMean = computeSeparableBoxBlur(luma, slabSize, 5);
      const coarseGrid = createValueNoiseGrid(7, rand);
      const medGrid = createValueNoiseGrid(20, rand);
      const fineGrid = createValueNoiseGrid(60, rand);

      const edgeTop = buildOrganicEdgeProfile(slabSize, rand);
      const edgeBot = buildOrganicEdgeProfile(slabSize, rand);
      const edgeLeft = buildOrganicEdgeProfile(slabSize, rand);
      const edgeRight = buildOrganicEdgeProfile(slabSize, rand);

      const cornerSpalls = [0, 0, 0, 0];
      for (const cIdx of spec.chippedCorners) {
        cornerSpalls[cIdx] = 7.5 + rand() * 6.5;
      }

      const outImg = outCtx.createImageData(outSize, outSize);
      const out = outImg.data;

      // Fill padded border with deep charcoal crevice tone
      for (let i = 0; i < out.length; i += 4) {
        out[i] = 8;
        out[i + 1] = 12;
        out[i + 2] = 16;
        out[i + 3] = 255;
      }

      const invSize = 1 / slabSize;
      const seedMix = (v + 1) * 1442695041;

      for (let y = 0; y < slabSize; y++) {
        const vf = y * invSize;
        const rowOff = y * slabSize;
        const dstRowOff = (y + pad) * outSize;
        const eLeft = edgeLeft[y];
        const eRight = edgeRight[y];

        for (let x = 0; x < slabSize; x++) {
          const uf = x * invSize;
          const pIdx = rowOff + x;

          const n0 = sampleValueNoiseGrid(coarseGrid, 7, uf, vf);
          const n1 = sampleValueNoiseGrid(medGrid, 20, uf, vf);
          const n2 = sampleValueNoiseGrid(fineGrid, 60, uf, vf);
          const hash =
            (((x * 374761393 + y * 668265263 + seedMix) ^
              ((x * 1274126177) >>> 13)) &
              255) /
              255 -
            0.5;

          const lum = luma[pIdx];
          const macro = (lum - 122) * spec.contrast;
          const micro = (lum - localMean[pIdx]) * spec.detailBoost;
          const facet = (0.52 - Math.abs(n1)) * 16.5;
          const pitDip =
            n1 < -0.44 && n2 < 0.18 ? -14.0 * ((-0.44 - n1) / 0.56) : 0;

          let rockVal =
            39.0 +
            spec.toneLift +
            macro * 0.34 +
            micro * 0.56 +
            n0 * 9.5 +
            facet * 0.68 +
            pitDip +
            n2 * 5.2 +
            hash * 6.8;
          rockVal = Math.max(12, Math.min(82, rockVal));

          let r = rockVal * 0.8 + spec.rShift;
          let g = rockVal * 0.96 + spec.gShift;
          let b = rockVal * 1.1 + spec.bShift;

          // Subtle preservation of muted mineral teal specks from Cavern tile
          const teal = srcTeal[pIdx];
          if (teal > 5) {
            r -= teal * 0.06;
            g += teal * 0.16;
            b += teal * 0.14;
          }

          // Compute organic distance to fractured slab boundary & chipped corners
          const dT = y - edgeTop[x];
          const dB = slabSize - 1 - y - edgeBot[x];
          const dL = x - eLeft;
          const dR = slabSize - 1 - x - eRight;
          let edgeDist = Math.min(dT, dB, dL, dR);

          if (cornerSpalls[0] > 0 && x < 28 && y < 28) {
            const dC = (x + y) * 0.72 - cornerSpalls[0] - n2 * 2.1;
            if (dC < edgeDist) edgeDist = dC;
          }
          if (cornerSpalls[1] > 0 && x > slabSize - 29 && y < 28) {
            const dC =
              (slabSize - 1 - x + y) * 0.72 - cornerSpalls[1] - n2 * 2.1;
            if (dC < edgeDist) edgeDist = dC;
          }
          if (cornerSpalls[2] > 0 && x > slabSize - 29 && y > slabSize - 29) {
            const dC =
              (slabSize - 1 - x + (slabSize - 1 - y)) * 0.72 -
              cornerSpalls[2] -
              n2 * 2.1;
            if (dC < edgeDist) edgeDist = dC;
          }
          if (cornerSpalls[3] > 0 && x < 28 && y > slabSize - 29) {
            const dC =
              (x + (slabSize - 1 - y)) * 0.72 - cornerSpalls[3] - n2 * 2.1;
            if (dC < edgeDist) edgeDist = dC;
          }

          if (edgeDist <= 0) {
            // Recessed dark stone crevice / fractured joint
            const crevNoise = hash * 4.2 + n2 * 2.5;
            r = 7.5 + crevNoise * 0.75;
            g = 11.5 + crevNoise * 0.9;
            b = 15.5 + crevNoise;
          } else if (edgeDist < 4.8) {
            // Chamfered outer stone lip receding steeply into the dark crevice
            const t = edgeDist / 4.8;
            const bevelShade = 0.34 + 0.66 * (t * (2 - t));
            r *= bevelShade;
            g *= bevelShade;
            b *= bevelShade;
          } else if (edgeDist < 11.2) {
            // Restrained weathered slate micro-bevel just inside the fractured edge
            const rimPhase = (edgeDist - 4.8) / 6.4;
            const rimBell = Math.sin(rimPhase * Math.PI);
            const roughBreakup = Math.max(
              0.12,
              Math.min(1, 0.62 + n1 * 0.44 + n2 * 0.36),
            );
            const edgeCatch = rimBell * roughBreakup * 11.5;
            r += edgeCatch * 0.78;
            g += edgeCatch * 0.95;
            b += edgeCatch * 1.08;
          }

          const dIdx = (dstRowOff + x + pad) * 4;
          out[dIdx] = Math.max(0, Math.min(255, Math.round(r)));
          out[dIdx + 1] = Math.max(0, Math.min(255, Math.round(g)));
          out[dIdx + 2] = Math.max(0, Math.min(255, Math.round(b)));
          out[dIdx + 3] = 255;
        }
      }

      outCtx.putImageData(outImg, 0, 0);
      pixelPassApplied = true;
    } catch {
      // CORS-safe fallback: draw the clean sub-crop with dark weathered basalt grading
      // and procedural irregular recessed border crevices so tile separation stays crisp.
      outCtx.save();
      outCtx.translate(pad, pad);
      outCtx.drawImage(workCanvas, 0, 0, slabSize, slabSize);
      outCtx.fillStyle =
        spec.toneBucket === 0
          ? 'rgba(8, 14, 20, 0.70)'
          : spec.toneBucket === 1
            ? 'rgba(10, 17, 24, 0.64)'
            : 'rgba(11, 21, 29, 0.58)';
      outCtx.fillRect(0, 0, slabSize, slabSize);

      // Irregular recessed crevice perimeter
      outCtx.strokeStyle = 'rgba(6, 10, 14, 0.96)';
      outCtx.lineWidth = 8.5;
      outCtx.strokeRect(1.5, 1.5, slabSize - 3, slabSize - 3);
      outCtx.strokeStyle = 'rgba(112, 144, 154, 0.14)';
      outCtx.lineWidth = 2.0;
      outCtx.strokeRect(7.5, 7.5, slabSize - 15, slabSize - 15);
      outCtx.restore();
    }

    // Crisp etched cracks, branching fractures, shallow pits & faint muted-teal mineral traces
    outCtx.save();
    outCtx.translate(pad, pad);
    outCtx.beginPath();
    outCtx.rect(0, 0, slabSize, slabSize);
    outCtx.clip();
    drawWeatheredSlabOverlayDetails(outCtx, slabSize, spec, rand);
    if (!pixelPassApplied) {
      // Reinforce subtle mottled roughness in CORS fallback mode
      for (let m = 0; m < 10; m++) {
        const mx = 20 + rand() * (slabSize - 40);
        const my = 20 + rand() * (slabSize - 40);
        const mr = Math.max(4, 14 + rand() * 26);
        outCtx.fillStyle =
          m % 2 === 0 ? 'rgba(6, 10, 15, 0.16)' : 'rgba(92, 120, 130, 0.08)';
        outCtx.beginPath();
        outCtx.arc(mx, my, mr, 0, Math.PI * 2);
        outCtx.fill();
      }
    }
    outCtx.restore();

    const baseLevel: MipLevelCanvas = {
      canvas: outCanvas,
      width: slabSize,
      height: slabSize,
      pad,
    };
    const slabPyramid = buildProgressiveMipPyramid(
      baseLevel,
      [
        {width: Math.round(slabSize * 0.5), height: Math.round(slabSize * 0.5), pad},
        {width: Math.round(slabSize * 0.25), height: Math.round(slabSize * 0.25), pad},
      ],
      'clamp',
      '#080d12',
    );
    variants.push(slabPyramid);
  }

  return variants.length > 0 ? {variants} : null;
}

type VeyrathPose = 'IDLE' | 'GLIDE' | 'STEP_A' | 'STEP_B';

export function createVeyrathSpriteConfigs(): Record<string, SpriteActionConfig> {
  const glideFrameW = getConfig('assetVeyrathGlideFrameWidth');
  const glideFrameH = getConfig('assetVeyrathGlideFrameHeight');
  const frameW = getConfig('assetVeyrathFrameWidth');
  const frameH = getConfig('assetVeyrathFrameHeight');
  const northFrameW = getConfig('assetVeyrathNorthFrameWidth');
  const northFrameH = getConfig('assetVeyrathNorthFrameHeight');
  return {
    // Active experimental 2×2 unified levitating Idle/Glide sheet (`new_asset_1796945505863`)
    GLIDE_NORTH_IDLE: {
      imageUrl: VEYRATH_GLIDE_2X2_KEY,
      totalFrames: 1,
      frameWidth: glideFrameW,
      frameHeight: glideFrameH,
      fps: 0,
      loop: true,
      frameSequence: [0], // (col=0, row=0)
      gridCols: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.gridCols,
      gridRows: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.gridRows,
    },
    GLIDE_NORTH_MOVE: {
      imageUrl: VEYRATH_GLIDE_2X2_KEY,
      totalFrames: 1,
      frameWidth: glideFrameW,
      frameHeight: glideFrameH,
      fps: 0,
      loop: true,
      frameSequence: [1], // (col=1, row=0)
      gridCols: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.gridCols,
      gridRows: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.gridRows,
    },
    GLIDE_SOUTH_IDLE: {
      imageUrl: VEYRATH_GLIDE_2X2_KEY,
      totalFrames: 1,
      frameWidth: glideFrameW,
      frameHeight: glideFrameH,
      fps: 0,
      loop: true,
      frameSequence: [2], // (col=0, row=1)
      gridCols: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.gridCols,
      gridRows: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.gridRows,
    },
    GLIDE_SOUTH_MOVE: {
      imageUrl: VEYRATH_GLIDE_2X2_KEY,
      totalFrames: 1,
      frameWidth: glideFrameW,
      frameHeight: glideFrameH,
      fps: 0,
      loop: true,
      frameSequence: [3], // (col=1, row=1)
      gridCols: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.gridCols,
      gridRows: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.gridRows,
    },
    // Static compact 4-direction visual preview assets (1×1 single-frame sprites)
    COMPACT_FRONT_IDLE: {
      imageUrl: VEYRATH_COMPACT_FRONT_KEY,
      totalFrames: 1,
      frameWidth: VEYRATH_COMPACT_FRONT_ACTIVE.frameWidth,
      frameHeight: VEYRATH_COMPACT_FRONT_ACTIVE.frameHeight,
      fps: 0,
      loop: false,
      frameSequence: [0],
      gridCols: 1,
      gridRows: 1,
    },
    COMPACT_FRONT_CURRENT_BEST: {
      imageUrl: VEYRATH_CURRENT_BEST_CLEAN_KEY,
      totalFrames: 1,
      frameWidth: VEYRATH_CURRENT_BEST_ASSET.width,
      frameHeight: VEYRATH_CURRENT_BEST_ASSET.height,
      fps: 0,
      loop: false,
      frameSequence: [0],
      gridCols: 1,
      gridRows: 1,
    },
    COMPACT_REAR_IDLE: {
      imageUrl: VEYRATH_COMPACT_REAR_KEY,
      totalFrames: 1,
      frameWidth: VEYRATH_COMPACT_REAR_ACTIVE.frameWidth,
      frameHeight: VEYRATH_COMPACT_REAR_ACTIVE.frameHeight,
      fps: 0,
      loop: false,
      frameSequence: [0],
      gridCols: 1,
      gridRows: 1,
    },
    COMPACT_REAR_CURRENT_BEST: {
      imageUrl: VEYRATH_CURRENT_BEST_REAR_KEY,
      totalFrames: 1,
      frameWidth: VEYRATH_CURRENT_BEST_REAR_ASSET.width,
      frameHeight: VEYRATH_CURRENT_BEST_REAR_ASSET.height,
      fps: 0,
      loop: false,
      frameSequence: [0],
      gridCols: 1,
      gridRows: 1,
    },
    // Preserved dual 3-frame walking strips fallback (`veyrath_iso_refined_movement_poc` + `new_asset_1796942037237`)
    IDLE: {
      imageUrl: VEYRATH_STRIP_KEY,
      totalFrames: 1,
      frameWidth: frameW,
      frameHeight: frameH,
      fps: 0,
      loop: true,
      frameSequence: [0],
      stripSlices: 3,
    },
    STEP_A: {
      imageUrl: VEYRATH_STRIP_KEY,
      totalFrames: 1,
      frameWidth: frameW,
      frameHeight: frameH,
      fps: 0,
      loop: true,
      frameSequence: [1],
      stripSlices: 3,
    },
    STEP_B: {
      imageUrl: VEYRATH_STRIP_KEY,
      totalFrames: 1,
      frameWidth: frameW,
      frameHeight: frameH,
      fps: 0,
      loop: true,
      frameSequence: [2],
      stripSlices: 3,
    },
    NORTH_IDLE: {
      imageUrl: VEYRATH_NORTH_STRIP_KEY,
      totalFrames: 1,
      frameWidth: northFrameW,
      frameHeight: northFrameH,
      fps: 0,
      loop: true,
      frameSequence: [0],
      stripSlices: 3,
    },
    NORTH_STEP_A: {
      imageUrl: VEYRATH_NORTH_STRIP_KEY,
      totalFrames: 1,
      frameWidth: northFrameW,
      frameHeight: northFrameH,
      fps: 0,
      loop: true,
      frameSequence: [1],
      stripSlices: 3,
    },
    NORTH_STEP_B: {
      imageUrl: VEYRATH_NORTH_STRIP_KEY,
      totalFrames: 1,
      frameWidth: northFrameW,
      frameHeight: northFrameH,
      fps: 0,
      loop: true,
      frameSequence: [2],
      stripSlices: 3,
    },
  };
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const WORLD_FACING_VECTORS: Record<IsoFacing, {dc: number; dr: number}> = {
  NORTH: {dc: 0, dr: -1},
  EAST: {dc: 1, dr: 0},
  SOUTH: {dc: 0, dr: 1},
  WEST: {dc: -1, dr: 0},
};

const SCREEN_DIR_ARROWS: Record<ScreenDiagonalFacing, '↗' | '↘' | '↙' | '↖'> = {
  UP_RIGHT: '↗',
  DOWN_RIGHT: '↘',
  DOWN_LEFT: '↙',
  UP_LEFT: '↖',
};

/**
 * Clockwise logical offsets for a tile's 4 top corners and the adjacent neighbor
 * across each edge `k: corner[k] -> corner[(k + 1) % 4]`:
 *   k=0: (c-0.5, r-0.5) -> (c+0.5, r-0.5)  neighbor (c, r-1) North
 *   k=1: (c+0.5, r-0.5) -> (c+0.5, r+0.5)  neighbor (c+1, r) East
 *   k=2: (c+0.5, r+0.5) -> (c-0.5, r+0.5)  neighbor (c, r+1) South
 *   k=3: (c-0.5, r+0.5) -> (c-0.5, r-0.5)  neighbor (c-1, r) West
 */
const TILE_CORNER_OFFSETS: ReadonlyArray<{dc: number; dr: number}> = [
  {dc: -0.5, dr: -0.5},
  {dc: 0.5, dr: -0.5},
  {dc: 0.5, dr: 0.5},
  {dc: -0.5, dr: 0.5},
];

const TILE_EDGE_NEIGHBORS: ReadonlyArray<{dCol: number; dRow: number}> = [
  {dCol: 0, dRow: -1},
  {dCol: 1, dRow: 0},
  {dCol: 0, dRow: 1},
  {dCol: -1, dRow: 0},
];

/**
 * Diagonal neighbor grid offsets touching each tile corner `verts[0..3]`:
 *   vIdx=0: (col-0.5, row-0.5) -> (-1, -1)
 *   vIdx=1: (col+0.5, row-0.5) -> (+1, -1)
 *   vIdx=2: (col+0.5, row+0.5) -> (+1, +1)
 *   vIdx=3: (col-0.5, row+0.5) -> (-1, +1)
 */
const TILE_CORNER_DIAGONAL_NEIGHBORS: ReadonlyArray<{
  dCol: number;
  dRow: number;
}> = [
  {dCol: -1, dRow: -1},
  {dCol: 1, dRow: -1},
  {dCol: 1, dRow: 1},
  {dCol: -1, dRow: 1},
];

function shortestAngleDelta(fromRad: number, toRad: number): number {
  const twoPi = Math.PI * 2;
  let delta = (((toRad - fromRad) % twoPi) + twoPi) % twoPi;
  if (delta > Math.PI) delta -= twoPi;
  return delta;
}

function facingFromDelta(dCol: number, dRow: number, fallback: IsoFacing): IsoFacing {
  if (dCol > 0) return 'EAST';
  if (dRow > 0) return 'SOUTH';
  if (dRow < 0) return 'NORTH';
  if (dCol < 0) return 'WEST';
  return fallback;
}

function isScreenRearFacing(dir: ScreenDiagonalFacing): boolean {
  return dir === 'UP_RIGHT' || dir === 'UP_LEFT';
}

function isScreenMirrored(
  dir: ScreenDiagonalFacing,
  mode: VeyrathSpriteMode = VEYRATH_SPRITE_MODE,
): boolean {
  if (mode === 'glide_2x2') {
    // 2×2 sheet native orientations: Row 0 = Up-Right (↗), Row 1 = Down-Left (↙)
    // Mirror Row 0 for Up-Left (↖) and Row 1 for Down-Right (↘)
    return dir === 'UP_LEFT' || dir === 'DOWN_RIGHT';
  }
  if (mode === 'compact_static') {
    // Compact static native orientations:
    // Front (`veyrath_compact_master_idle`) = Front-SE (↘ DOWN_RIGHT), mirrored for Front-SW (↙ DOWN_LEFT)
    // Rear (`new_asset_1797179375309`) = Rear-NW (↖ UP_LEFT), mirrored for Rear-NE (↗ UP_RIGHT)
    return dir === 'DOWN_LEFT' || dir === 'UP_RIGHT';
  }
  // Preserved fallback strips: Front strip = Down-Right (↘), Rear strip = Up-Right (↗)
  return dir === 'DOWN_LEFT' || dir === 'UP_LEFT';
}

function resolveVeyrathActionForScreenDir(
  pose: VeyrathPose,
  dir: ScreenDiagonalFacing,
  mode: VeyrathSpriteMode = VEYRATH_SPRITE_MODE,
): string {
  const rear = isScreenRearFacing(dir);
  if (mode === 'glide_2x2') {
    const moving = pose !== 'IDLE';
    if (rear) {
      return moving ? 'GLIDE_NORTH_MOVE' : 'GLIDE_NORTH_IDLE';
    }
    return moving ? 'GLIDE_SOUTH_MOVE' : 'GLIDE_SOUTH_IDLE';
  }
  if (mode === 'compact_static') {
    return rear ? 'COMPACT_REAR_IDLE' : 'COMPACT_FRONT_IDLE';
  }
  const walkPose = pose === 'GLIDE' ? 'STEP_A' : pose;
  return rear ? `NORTH_${walkPose}` : walkPose;
}

export class IsoPreviewEngine {
  private spriteMode: VeyrathSpriteMode = 'compact_static';
  private battlefieldScalePreset: BattlefieldScalePresetId =
    DEFAULT_BATTLEFIELD_SCALE_PRESET;
  private extraCompactCharHeightPx: ExtraCompactCharHeightOption =
    DEFAULT_EXTRA_COMPACT_CHAR_HEIGHT_PX;
  private extraCompactElevationStepPx: ExtraCompactElevationStepOption =
    DEFAULT_EXTRA_COMPACT_ELEVATION_STEP_PX;
  private extraCompactPresentationMode: ExtraCompactPresentationMode =
    DEFAULT_EXTRA_COMPACT_PRESENTATION_MODE;
  private extraCompactCohesionFlags: {
    camera: boolean;
    floor: boolean;
    grounding: boolean;
    cliffs: boolean;
  } = {...DEFAULT_EXTRA_COMPACT_COHESION_FLAGS};
  private extraCompactFloorTextureMode: ExtraCompactFloorTextureMode =
    DEFAULT_EXTRA_COMPACT_FLOOR_TEXTURE_MODE;
  private steelBlueFloorLayoutMode: SteelBlueFloorLayoutMode =
    DEFAULT_STEEL_BLUE_FLOOR_LAYOUT_MODE;
  private extraCompactWallTextureMode: ExtraCompactWallTextureMode =
    DEFAULT_EXTRA_COMPACT_WALL_TEXTURE_MODE;
  private floorFilterMode: TerrainFilterMode = DEFAULT_TERRAIN_FILTER_MODE;
  private cliffFilterMode: TerrainFilterMode = DEFAULT_TERRAIN_FILTER_MODE;
  private cameraMotionSettleSec = 0;
  private extraCompactVeyrathVariant: ExtraCompactVeyrathVariant =
    DEFAULT_EXTRA_COMPACT_VEYRATH_VARIANT;
  private lightingProfileId: EnvironmentLightingProfileId =
    DEFAULT_ENVIRONMENT_LIGHTING_PROFILE;
  private materialPaletteMode: CavernMaterialPaletteMode =
    DEFAULT_CAVERN_MATERIAL_PALETTE;
  private localLightingEnabled: boolean =
    DEFAULT_LIGHTING_PREVIEW_MODE === 'cavern_light';
  /** Crystal-only baseline lights strictly bound to cavernAtmosphere (never disturbed by Overhead Ray). */
  private readonly baseEnvironmentLights: readonly EnvironmentLightSource[] =
    STAGE2_CAVERN_TEST_LIGHTS;
  /** Pre-allocated static 2-element light array pairing crystal + overhead shaft landing light (zero per-frame allocs). */
  private readonly combinedEnvironmentLights: readonly EnvironmentLightSource[] =
    [
      ...STAGE2_CAVERN_TEST_LIGHTS,
      OVERHEAD_LIGHT_SHAFT_TEST_CONFIG.landingLight,
    ];
  private characterLightingEnabled: boolean = false;
  private localLightOcclusionEnabled: boolean = false;
  private directionalCliffShadowsEnabled: boolean =
    DEFAULT_DIRECTIONAL_CLIFF_SHADOWS_ENABLED;
  private shadowStrengthMode: ShadowStrengthMode = DEFAULT_SHADOW_STRENGTH_MODE;
  private shadowDirectionMode: ShadowDirectionMode =
    DEFAULT_SHADOW_DIRECTION_MODE;
  private propsPreviewEnabled: boolean = DEFAULT_PROPS_PREVIEW_ENABLED;
  private propTonalGradingEnabled: boolean = DEFAULT_PROP_TONAL_GRADING_ENABLED;
  private broadPillarRenderMode: BroadPillarRenderMode =
    DEFAULT_BROAD_PILLAR_RENDER_MODE;
  private groundPropsAssetMode: GroundPropsAssetMode =
    DEFAULT_GROUND_PROPS_ASSET_MODE;
  private atmospherePreviewEnabled: boolean = DEFAULT_ATMOSPHERE_PREVIEW_ENABLED;
  private edgeLightPreviewEnabled: boolean = DEFAULT_EDGE_LIGHT_PREVIEW_ENABLED;
  private overheadRayPreviewEnabled: boolean =
    DEFAULT_OVERHEAD_RAY_PREVIEW_ENABLED;
  private overheadShaftRibbons: OverheadShaftSubRay[] | null = null;
  private readonly cavernAtmosphere: CavernAtmosphereSystem =
    new CavernAtmosphereSystem();
  private cachedPropAtlasImg: HTMLImageElement | null = null;
  private preparedPropAtlas: ExtractedCavernPropAtlas | null = null;
  private cachedPropAtlasV2Img: HTMLImageElement | null = null;
  private preparedPropAtlasV2: ExtractedCavernPropAtlas | null = null;
  private propLitScratchCanvas: HTMLCanvasElement | null = null;
  private propLightBlendScratchCanvas: HTMLCanvasElement | null = null;
  private propLocalLightCache: Map<string, PropLocalLightSample> | null = null;
  private propLocalLightCacheOccluded: boolean | null = null;
  private readonly characterLightingCompositor =
    new CharacterLightingCompositor();
  private staticLocalLightCacheUnoccluded: StaticLocalLightCache | null = null;
  private staticLocalLightCacheOccluded: StaticLocalLightCache | null = null;
  private staticLocalLightCache: StaticLocalLightCache;
  private currentBestAnchor: {x: number; y: number} = {
    ...VEYRATH_CURRENT_BEST_FALLBACK_ANCHOR,
  };
  private currentBestDisplayHeightPx: ExtraCompactCharHeightOption =
    VEYRATH_CURRENT_BEST_INITIAL_HEIGHT_PX;
  private cameraZoomAutoAppliedByCohesion = false;
  private floorSurfaceMode: FloorSurfaceMode = FLOOR_SURFACE_MODE;
  private wallSurfaceMode: WallSurfaceMode = WALL_SURFACE_MODE;
  private cachedWallSourceImg: SpriteImageSource | null = null;
  private preparedBasaltWall: PreparedWallTexture | null = null;
  private cachedSteelBlueCliffImg: HTMLImageElement | null = null;
  private preparedSteelBlueCliffPyramids: Record<
    CavernCliffPanelId,
    PreparedSteelBlueCliffPanel
  > | null = null;
  private cachedCharcoalCliffImg: HTMLImageElement | null = null;
  private preparedCharcoalCliffPyramids: Record<
    CavernCliffPanelId,
    PreparedSteelBlueCliffPanel
  > | null = null;
  private steelBlueCliffDistribution: Map<string, CavernCliffPanelId> =
    new Map();
  private cachedDampFloorImg: SpriteImageSource | null = null;
  private preparedDampFloorTile: PreparedCavernFloorTile | null = null;
  private cachedCavern2FloorImg: SpriteImageSource | null = null;
  private preparedCavern2FloorTile: PreparedCavernFloorTile | null = null;
  private cachedExpCavernFloorImg: SpriteImageSource | null = null;
  private preparedExpCavernFloorTile: PreparedCavernFloorTile | null = null;
  private cachedAtlas4TileImg: SpriteImageSource | null = null;
  private preparedAtlas4TilePyramids: Record<
    FourTileAtlasVariantId,
    PreparedCavernFloorTile
  > | null = null;
  private atlas4TileDistribution: Map<string, FourTileAtlasVariantId> =
    new Map();
  private cachedSteelBlueAtlasImg: SpriteImageSource | null = null;
  private preparedSteelBlueAtlasPyramids: Record<
    FourTileAtlasVariantId,
    PreparedCavernFloorTile
  > | null = null;
  private cachedSteelBlueBalancedImg: SpriteImageSource | null = null;
  private preparedSteelBlueBalancedPyramids: Record<
    FourTileAtlasVariantId,
    PreparedCavernFloorTile
  > | null = null;
  private cachedSteelBlueMutedImg: SpriteImageSource | null = null;
  private preparedSteelBlueMutedPyramids: Record<
    FourTileAtlasVariantId,
    PreparedCavernFloorTile
  > | null = null;
  private cachedFloorTilePotentialImg: HTMLImageElement | null = null;
  private preparedFloorTilePotentialPyramids: Record<
    FourTileAtlasVariantId,
    TextureMipPyramid
  > | null = null;
  private cachedCharcoalSteelBlueImg: SpriteImageSource | null = null;
  private preparedCharcoalSteelBluePyramids: Record<
    FourTileAtlasVariantId,
    PreparedCavernFloorTile
  > | null = null;
  private cachedCharcoalFloorTilePotentialImg: HTMLImageElement | null = null;
  private preparedCharcoalFloorTilePotentialPyramids: Record<
    FourTileAtlasVariantId,
    TextureMipPyramid
  > | null = null;
  private steelBlueAtlasDistribution: Map<string, FourTileAtlasVariantId> =
    new Map();
  private calmWeightedFloorLayout: Map<string, FloorTileAssignment> = new Map();
  private floorTilePotentialCalmLayout: Map<string, FloorTileAssignment> =
    new Map();
  private cachedWeatheredSourceImg: SpriteImageSource | null = null;
  private preparedWeatheredSlabs: PreparedWeatheredBasaltSlabs | null = null;
  private cachedFloorSourceImg: SpriteImageSource | null = null;
  private preparedCavernFloorTile: PreparedCavernFloorTile | null = null;
  private lastKnownAssets: Record<string, SpriteImageSource | null> = {};
  private readonly spriteConfigs: Record<string, SpriteActionConfig>;
  private spriteRenderer: SpriteRenderer;
  private currentPose: VeyrathPose = 'IDLE';
  private animState: SpriteAnimationState = {
    currentAction: 'COMPACT_FRONT_CURRENT_BEST',
    currentFrame: 0,
    timer: 0,
  };

  private readonly baseBattlefieldGrid: BattlefieldGrid;
  private readonly propsBattlefieldGrid: BattlefieldGrid;
  private battlefieldGrid: BattlefieldGrid;
  private readonly initialStartCol: number;
  private readonly initialStartRow: number;
  private cols: number;
  private rows: number;
  private centerCol: number;
  private centerRow: number;
  private tileW!: number;
  private tileH!: number;
  private pixelsPerHeightUnit!: number;
  private stepH!: number;
  private scaleFactor!: number;
  private skirtH!: number;
  private compactDisplayHeightPx!: number;
  private originalDisplayHeightPx!: number;
  private shadowWidthRatio!: number;
  private compactShadowWidthRatio!: number;

  // Authoritative character stat & runtime vitals subsystem (Stage 1, Tiers 1.1–1.4)
  private readonly initialUnitTemplates: readonly Readonly<CharacterInstance>[];
  private readonly clonedRegistryOptions?: Readonly<UnitRegistryOptions>;
  private unitRegistry!: UnitRegistry;
  private unitStateRevision = 0;

  // Active-character focus & turn-handoff registry (defaults to Veyrath in isolated preview;
  // additional party members can register live position providers for seamless turn handoff)
  private activeCharacterId: CombatantId = 'veyrath';
  private unitFocusProviders = new Map<
    CombatantId,
    () => ActiveBattlefieldUnit
  >();

  // Four-angle tactical camera orbit state (snapped 0°, 90°, 180°, 270° increments)
  private cameraRotationStep: CameraRotationStep =
    CAMERA_ROTATION_CONFIG.defaultStep;
  private cameraAngleRad = 0;
  private rotCos = 1;
  private rotSin = 0;
  private rotAnimActive = false;
  private rotAnimStartRad = 0;
  private rotAnimTargetRad = 0;
  private rotAnimElapsed = 0;
  private rotStartOffsetX = 0;
  private rotStartOffsetY = 0;
  private rotTrackActiveUnit = true;

  // Camera framing & pure viewport zoom state (world-space focus centered at viewport focal point)
  private canvasW: number;
  private canvasH: number;
  private viewCenterX: number;
  private viewCenterY: number;
  private camX = 0;
  private camY = 0;
  private camTargetX = 0;
  private camTargetY = 0;
  private camMinX = 0;
  private camMaxX = 0;
  private camMinY = 0;
  private camMaxY = 0;
  private framedMinX = 0;
  private framedMaxX = 0;
  private framedMinY = 0;
  private framedMaxY = 0;
  private walkableMinX = 0;
  private walkableMaxX = 0;
  private walkableMinY = 0;
  private walkableMaxY = 0;
  private isManuallyPanned = false;

  // Camera/viewport scale transform (strictly 2:1 dimetric, world dimensions unchanged)
  private minZoom!: number;
  private defaultZoom!: number;
  private maxZoom!: number;
  private camZoom = 1.0;
  private camTargetZoom = 1.0;
  private zoomAnchorScreenX: number | null = null;
  private zoomAnchorScreenY: number | null = null;
  private isPinching = false;

  // Entity state (strictly grounded at tile centers)
  private currentCol: number;
  private currentRow: number;
  private visualCol: number;
  private visualRow: number;
  private visualElev = 0;
  private glideLiftBlend = 0;
  private facing: IsoFacing = 'SOUTH';

  // Weighted pathfinding movement execution state
  private phase: PreviewPhase = 'IDLE';
  private showAnchorGuide = false;

  private activePath: readonly Readonly<GridCoord>[] = [];
  private pathSegmentIndex = 0;
  private segmentProgress = 0;
  private stepParity = 0; // 0 = Step A (frame 1), 1 = Step B (frame 2)
  private lastStepSlot = -1;

  // Counters for HUD telemetry
  private stepCount = 0;
  private elapsedTime = 0;
  private phaseShimmer = 0;

  // Veyrath Milestone 1 Dual-HUD interaction & contextual camera lock state
  private interactionMode: VeyrathInteractionMode = 'idle';
  private isCameraLocked = false;
  private hasCompletedInitialCentering = false;
  private postCenterMode: VeyrathInteractionMode = 'action_menu';
  private centerAnimStartX = 0;
  private centerAnimStartY = 0;
  private centerAnimTargetX = 0;
  private centerAnimTargetY = 0;
  private centerAnimElapsed = 0;
  private centerAnimDuration: number = CAMERA_CENTERING_CONFIG.durationSec;
  private activeReachability: ReachabilityMap | null = null;
  private previewPath: readonly Readonly<GridCoord>[] = [];
  private selectedAbilityId: VeyrathAbilityId | null = null;
  private preWaitFacing: IsoFacing = 'SOUTH';

  // Independent passive battlefield inspection state (completely decoupled from unit
  // selection, interactionMode, camera locking, and Combat Action HUD)
  private inspectedTarget: InspectedBattlefieldTarget | null = null;
  private terrainThumbnails: TerrainThumbnailMap = {
    damp_cavern: null,
    cavern_tile_2: null,
    basalt_cliff: null,
  };
  private onTerrainThumbnailsChange:
    | ((thumbnails: TerrainThumbnailMap) => void)
    | null = null;
  private onTelemetryChange: ((telemetry: PreviewTelemetry) => void) | null =
    null;

  // Interactive hover & particles
  private hoveredTile: GridCoord | null = null;
  private isVeyrathHovered = false;
  private dustParticles: DustParticle[] = [];
  private stepRings: StepRing[] = [];
  private ambientMotes: AmbientMote[] = [];
  private tileDetails: TileMicroDetail[][] = [];
  private tileVariantAssignments: Array<
    Array<{variantIndex: number; uvRot: 0 | 1 | 2 | 3}>
  > = [];
  private dualFloorAssignments: DualFloorTileAssignment[][] = [];

  constructor(options?: IsoPreviewEngineOptions) {
    this.baseBattlefieldGrid =
      options?.battlefieldGrid ?? createPreviewBattlefieldGrid();
    this.propsBattlefieldGrid = createBattlefieldGridWithObstacles(
      this.baseBattlefieldGrid,
      EXPERIMENT2_TEST_OBSTACLES,
    );
    this.battlefieldGrid = this.propsPreviewEnabled
      ? this.propsBattlefieldGrid
      : this.baseBattlefieldGrid;
    this.staticLocalLightCacheUnoccluded = buildStaticLocalLightCache(
      this.battlefieldGrid,
      this.getActiveEnvironmentLights(),
    );
    this.staticLocalLightCache = this.staticLocalLightCacheUnoccluded;
    this.cavernAtmosphere.rebuildPool(
      this.battlefieldGrid,
      this.baseEnvironmentLights,
    );
    this.steelBlueCliffDistribution = buildSteelBlueCliffFaceDistribution(
      this.battlefieldGrid,
    );
    this.calmWeightedFloorLayout = buildWeightedFloorLayout(
      this.battlefieldGrid,
      CALM_WEIGHTED_FLOOR_LAYOUT_SPEC,
    );
    this.floorTilePotentialCalmLayout = buildWeightedFloorLayout(
      this.battlefieldGrid,
      FLOOR_TILE_POTENTIAL_CALM_LAYOUT_SPEC,
    );

    if (options?.initialUnitCoord !== undefined) {
      const {col, row} = options.initialUnitCoord;
      if (!this.battlefieldGrid.isInBounds(col, row)) {
        throw new RangeError(
          `initialUnitCoord (${String(col)}, ${String(row)}) is out of bounds for ${this.battlefieldGrid.cols}×${this.battlefieldGrid.rows} battlefieldGrid.`,
        );
      }
      this.initialStartCol = col;
      this.initialStartRow = row;
    } else if (
      this.battlefieldGrid.isInBounds(
        PREVIEW_VEYRATH_START.col,
        PREVIEW_VEYRATH_START.row,
      )
    ) {
      this.initialStartCol = PREVIEW_VEYRATH_START.col;
      this.initialStartRow = PREVIEW_VEYRATH_START.row;
    } else {
      this.initialStartCol = Math.max(
        0,
        Math.min(this.battlefieldGrid.cols - 1, PREVIEW_VEYRATH_START.col),
      );
      this.initialStartRow = Math.max(
        0,
        Math.min(this.battlefieldGrid.rows - 1, PREVIEW_VEYRATH_START.row),
      );
    }

    this.currentCol = this.initialStartCol;
    this.currentRow = this.initialStartRow;
    this.visualCol = this.initialStartCol;
    this.visualRow = this.initialStartRow;

    const rawInitialUnits = options?.initialUnits ?? [
      createVeyrathInitialInstance(),
    ];
    this.initialUnitTemplates = Object.freeze(
      rawInitialUnits.map((unit) => deepFreeze(cloneCharacterInstance(unit))),
    );
    this.clonedRegistryOptions =
      options?.unitRegistryOptions !== undefined
        ? deepFreeze(cloneUnitRegistryOptions(options.unitRegistryOptions))
        : undefined;

    this.spriteConfigs = createVeyrathSpriteConfigs();
    this.spriteRenderer = new SpriteRenderer(this.spriteConfigs);
    this.cols = this.battlefieldGrid.cols;
    this.rows = this.battlefieldGrid.rows;
    this.centerCol = (this.cols - 1) / 2;
    this.centerRow = (this.rows - 1) / 2;
    this.applyActiveBattlefieldScaleMetrics();
    this.showAnchorGuide = Boolean(getConfig('showAnchorGuide'));

    this.canvasW = getConfig('baseCanvasWidth');
    this.canvasH = getConfig('baseCanvasHeight');

    this.camZoom = this.defaultZoom;
    this.camTargetZoom = this.defaultZoom;

    // Register Veyrath's live unit focus provider (primary unit instantiated on this arena)
    this.unitFocusProviders.set('veyrath', () => this.getVeyrathUnitSnapshot());

    // Focal point placed below vertical midpoint so the active character stays optically
    // centered above their ground-contact foot anchor between top and bottom viewport margins.
    this.viewCenterX = this.canvasW * 0.5;
    this.viewCenterY = this.canvasH * 0.54;

    this.computeWorldFramingExtents(
      this.skirtH,
      this.battlefieldGrid.getHighestTileElevation(),
    );
    this.updateActiveCameraBounds(this.camZoom);
    this.initProceduralCavernDetails(this.canvasW, this.canvasH);
    this.initializeUnitRegistry();
    this.resetBattlefieldSpatialState();
  }

  public getBattlefieldGrid(): BattlefieldGrid {
    return this.battlefieldGrid;
  }

  public getActiveReachability(): ReachabilityMap | null {
    return this.activeReachability;
  }

  public getPreviewPath(): readonly Readonly<GridCoord>[] {
    return this.previewPath;
  }

  private clearMoveSelectionState(): void {
    this.activeReachability = null;
    this.previewPath = [];
  }

  private computeActiveUnitReachability(): ReachabilityMap {
    const resolved = this.getActiveUnitState()?.resolved;
    const move = resolved?.move ?? 0;
    const height = resolved?.height ?? 0;
    return computeReachability(
      this.battlefieldGrid,
      {col: this.currentCol, row: this.currentRow},
      {move, height},
    );
  }

  private refreshPreviewPathFromHover(): void {
    if (
      this.interactionMode !== 'move_select' ||
      this.activeReachability === null ||
      this.hoveredTile === null
    ) {
      this.previewPath = [];
      return;
    }
    if (
      this.activeReachability.isReachable(
        this.hoveredTile.col,
        this.hoveredTile.row,
      )
    ) {
      this.previewPath =
        this.activeReachability.findPath(this.hoveredTile) ?? [];
    } else {
      this.previewPath = [];
    }
  }

  private initializeUnitRegistry(): void {
    this.unitRegistry = createUnitRegistry(
      this.clonedRegistryOptions
        ? cloneUnitRegistryOptions(this.clonedRegistryOptions)
        : undefined,
    );
    for (const template of this.initialUnitTemplates) {
      this.unitRegistry.register(cloneCharacterInstance(template));
    }
    if (
      !this.unitFocusProviders.has(this.activeCharacterId) ||
      (!this.unitRegistry.has(this.activeCharacterId) &&
        this.unitRegistry.has('veyrath'))
    ) {
      this.activeCharacterId = 'veyrath';
    }
  }

  private syncMoveSelectionIfActive(instanceId: string): void {
    if (
      this.interactionMode !== 'move_select' ||
      instanceId !== this.getActiveUnit().id
    ) {
      return;
    }
    this.activeReachability = this.computeActiveUnitReachability();
    this.refreshPreviewPathFromHover();
  }

  private getTileScale(): number {
    return this.tileH / 168;
  }

  private isCohesionCategoryActive(
    category: ExtraCompactCohesionCategory,
  ): boolean {
    return (
      this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactPresentationMode === 'cohesion' &&
      this.extraCompactCohesionFlags[category]
    );
  }

  private getActiveDisplayedCharacterHeightPx(): number {
    return this.spriteMode === 'compact_static'
      ? this.compactDisplayHeightPx
      : this.originalDisplayHeightPx;
  }

  private applyActiveBattlefieldScaleMetrics(): void {
    const preset = BATTLEFIELD_SCALE_PRESETS[this.battlefieldScalePreset];
    this.tileW = preset.tileWidth;
    this.tileH = preset.tileHeight;
    // Proportional visual scale factor tied directly to active tile width (`tileW / 105`)
    this.scaleFactor = getBattlefieldScale(this.tileW);
    this.originalDisplayHeightPx = preset.originalVeyrathHeightPx;
    this.shadowWidthRatio = preset.shadowWidthRatio;

    if (this.battlefieldScalePreset === 'extra_compact_112') {
      const activeHeightSetting =
        this.extraCompactVeyrathVariant === 'current_best_clean'
          ? this.currentBestDisplayHeightPx
          : this.extraCompactCharHeightPx;
      const matchedChar =
        EXTRA_COMPACT_CHAR_HEIGHT_OPTIONS.find(
          (opt) => opt.heightPx === activeHeightSetting,
        ) ??
        EXTRA_COMPACT_CHAR_HEIGHT_OPTIONS.find(
          (opt) => opt.heightPx === DEFAULT_EXTRA_COMPACT_CHAR_HEIGHT_PX,
        ) ??
        EXTRA_COMPACT_CHAR_HEIGHT_OPTIONS[0];
      const matchedElev =
        EXTRA_COMPACT_ELEVATION_OPTIONS.find(
          (opt) => opt.elevationStepPx === this.extraCompactElevationStepPx,
        ) ?? EXTRA_COMPACT_ELEVATION_OPTIONS[0];

      this.compactDisplayHeightPx = matchedChar.heightPx;
      this.compactShadowWidthRatio = matchedChar.shadowWidthRatio;
      this.stepH = matchedElev.elevationStepPx;
      this.pixelsPerHeightUnit = matchedElev.elevationStepPx;
      this.skirtH = this.isCohesionCategoryActive('cliffs')
        ? EXTRA_COMPACT_COHESION_CONFIG.cliffs.skirtByElevationStepPx[
            matchedElev.elevationStepPx
          ]
        : matchedElev.basaltSkirtDepthPx;
    } else {
      this.stepH = preset.elevationStepPx;
      this.pixelsPerHeightUnit = preset.elevationStepPx;
      this.skirtH = preset.basaltSkirtDepthPx;
      this.compactDisplayHeightPx = preset.compactVeyrathHeightPx;
      this.compactShadowWidthRatio = preset.shadowWidthRatio;
    }

    const activeMinZoom = this.isCohesionCategoryActive('camera')
      ? EXTRA_COMPACT_COHESION_CONFIG.camera.minZoom
      : preset.minZoom;
    const activeDefaultZoom = this.isCohesionCategoryActive('camera')
      ? EXTRA_COMPACT_COHESION_CONFIG.camera.defaultZoom
      : preset.defaultZoom;
    const activeMaxZoom = this.isCohesionCategoryActive('camera')
      ? EXTRA_COMPACT_COHESION_CONFIG.camera.maxZoom
      : preset.maxZoom;

    this.minZoom = Math.max(0.2, activeMinZoom);
    this.maxZoom = Math.max(this.minZoom, activeMaxZoom);
    this.defaultZoom = Math.max(
      this.minZoom,
      Math.min(this.maxZoom, activeDefaultZoom),
    );
  }

  private resetCliffMipmapHysteresis(): void {
    if (this.preparedBasaltWall) {
      this.preparedBasaltWall.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedSteelBlueCliffPyramids) {
      this.preparedSteelBlueCliffPyramids.p1.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueCliffPyramids.p2.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueCliffPyramids.p3.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedCharcoalCliffPyramids) {
      this.preparedCharcoalCliffPyramids.p1.pyramid.lastSelectedIndex = -1;
      this.preparedCharcoalCliffPyramids.p2.pyramid.lastSelectedIndex = -1;
      this.preparedCharcoalCliffPyramids.p3.pyramid.lastSelectedIndex = -1;
    }
  }

  private resetFloorMipmapHysteresis(): void {
    if (this.preparedDampFloorTile) {
      this.preparedDampFloorTile.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedCavern2FloorTile) {
      this.preparedCavern2FloorTile.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedExpCavernFloorTile) {
      this.preparedExpCavernFloorTile.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedAtlas4TilePyramids) {
      this.preparedAtlas4TilePyramids.tl.pyramid.lastSelectedIndex = -1;
      this.preparedAtlas4TilePyramids.tr.pyramid.lastSelectedIndex = -1;
      this.preparedAtlas4TilePyramids.bl.pyramid.lastSelectedIndex = -1;
      this.preparedAtlas4TilePyramids.br.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedSteelBlueAtlasPyramids) {
      this.preparedSteelBlueAtlasPyramids.tl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueAtlasPyramids.tr.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueAtlasPyramids.bl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueAtlasPyramids.br.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedSteelBlueBalancedPyramids) {
      this.preparedSteelBlueBalancedPyramids.tl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueBalancedPyramids.tr.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueBalancedPyramids.bl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueBalancedPyramids.br.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedSteelBlueMutedPyramids) {
      this.preparedSteelBlueMutedPyramids.tl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueMutedPyramids.tr.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueMutedPyramids.bl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueMutedPyramids.br.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedFloorTilePotentialPyramids) {
      this.preparedFloorTilePotentialPyramids.tl.lastSelectedIndex = -1;
      this.preparedFloorTilePotentialPyramids.tr.lastSelectedIndex = -1;
      this.preparedFloorTilePotentialPyramids.bl.lastSelectedIndex = -1;
      this.preparedFloorTilePotentialPyramids.br.lastSelectedIndex = -1;
    }
    if (this.preparedCharcoalSteelBluePyramids) {
      this.preparedCharcoalSteelBluePyramids.tl.pyramid.lastSelectedIndex = -1;
      this.preparedCharcoalSteelBluePyramids.tr.pyramid.lastSelectedIndex = -1;
      this.preparedCharcoalSteelBluePyramids.bl.pyramid.lastSelectedIndex = -1;
      this.preparedCharcoalSteelBluePyramids.br.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedCharcoalFloorTilePotentialPyramids) {
      this.preparedCharcoalFloorTilePotentialPyramids.tl.lastSelectedIndex = -1;
      this.preparedCharcoalFloorTilePotentialPyramids.tr.lastSelectedIndex = -1;
      this.preparedCharcoalFloorTilePotentialPyramids.bl.lastSelectedIndex = -1;
      this.preparedCharcoalFloorTilePotentialPyramids.br.lastSelectedIndex = -1;
    }
    if (this.preparedCavernFloorTile) {
      this.preparedCavernFloorTile.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedWeatheredSlabs) {
      for (const variant of this.preparedWeatheredSlabs.variants) {
        variant.lastSelectedIndex = -1;
      }
    }
  }

  private resetMipmapHysteresis(): void {
    this.resetCliffMipmapHysteresis();
    this.resetFloorMipmapHysteresis();
  }

  private refreshCameraFramingAfterScaleChange(
    forceRecenter: boolean,
    clearTransientParticles: boolean,
  ): void {
    if (clearTransientParticles) {
      this.dustParticles = [];
      this.stepRings = [];
      this.resetMipmapHysteresis();
    }

    // Clamp zoom cleanly into the active preset's zoom bounds
    this.camZoom = this.clampZoomValue(this.camZoom);
    this.camTargetZoom = this.clampZoomValue(this.camTargetZoom);
    if (forceRecenter) {
      this.zoomAnchorScreenX = null;
      this.zoomAnchorScreenY = null;
    }

    // Recompute framing extents & bounds under the active projection
    this.computeWorldFramingExtents(
      this.skirtH,
      this.battlefieldGrid.getHighestTileElevation(),
    );
    this.updateActiveCameraBounds(this.camZoom);
    const desired = this.getActiveCharacterDesiredCamera(this.camZoom);

    if (forceRecenter || !this.isManuallyPanned) {
      this.camX = desired.x;
      this.camY = desired.y;
      this.camTargetX = desired.x;
      this.camTargetY = desired.y;
      if (forceRecenter) {
        this.isManuallyPanned = false;
      }
    } else {
      const clamped = this.clampCamera(this.camX, this.camY, this.camZoom);
      this.camX = clamped.x;
      this.camY = clamped.y;
      this.camTargetX = clamped.x;
      this.camTargetY = clamped.y;
    }

    if (this.interactionMode === 'centering') {
      this.centerAnimStartX = desired.x;
      this.centerAnimStartY = desired.y;
      this.centerAnimTargetX = desired.x;
      this.centerAnimTargetY = desired.y;
    }
    if (this.rotAnimActive && forceRecenter) {
      this.rotStartOffsetX = 0;
      this.rotStartOffsetY = 0;
    }
  }

  public setOnTelemetryChange(
    cb: ((telemetry: PreviewTelemetry) => void) | null,
  ): void {
    this.onTelemetryChange = cb;
  }

  public getBattlefieldScalePreset(): BattlefieldScalePresetId {
    return this.battlefieldScalePreset;
  }

  public getExtraCompactCharHeight(): ExtraCompactCharHeightOption {
    return this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactVeyrathVariant === 'current_best_clean'
      ? this.currentBestDisplayHeightPx
      : this.extraCompactCharHeightPx;
  }

  public getExtraCompactVeyrathVariant(): ExtraCompactVeyrathVariant {
    return this.extraCompactVeyrathVariant;
  }

  public setVeyrathCurrentBestAnchor(anchorX: number, anchorY: number): void {
    if (
      Number.isFinite(anchorX) &&
      Number.isFinite(anchorY) &&
      anchorX > 0 &&
      anchorX < 1 &&
      anchorY > 0 &&
      anchorY <= 1
    ) {
      this.currentBestAnchor = {x: anchorX, y: anchorY};
    }
  }

  private isCleanedCurrentBestActive(
    assets: Record<string, SpriteImageSource | null> = this.lastKnownAssets,
  ): boolean {
    if (
      this.battlefieldScalePreset !== 'extra_compact_112' ||
      this.spriteMode !== 'compact_static' ||
      this.extraCompactVeyrathVariant !== 'current_best_clean'
    ) {
      return false;
    }
    return Boolean(
      getSpriteSourceDimensions(assets[VEYRATH_CURRENT_BEST_CLEAN_KEY]),
    );
  }

  private isCurrentBestRearActive(
    assets: Record<string, SpriteImageSource | null> = this.lastKnownAssets,
  ): boolean {
    if (
      this.battlefieldScalePreset !== 'extra_compact_112' ||
      this.spriteMode !== 'compact_static' ||
      this.extraCompactVeyrathVariant !== 'current_best_clean'
    ) {
      return false;
    }
    return Boolean(
      getSpriteSourceDimensions(assets[VEYRATH_CURRENT_BEST_REAR_KEY]),
    );
  }

  /**
   * Switches the temporary reversible Extra Compact (`112 × 56`) Veyrath sprite
   * comparison variant (`'existing' | 'current_best_clean'`) without altering
   * logical coordinates, facing, camera rotation/zoom, interaction mode,
   * `BattlefieldGrid`, `UnitRegistry`, `ReachabilityMap`, `previewPath`,
   * `spriteMode`, `Elev`, `Base | Cohesion`, or `Tex` mode.
   */
  public setExtraCompactVeyrathVariant(
    variant: ExtraCompactVeyrathVariant,
  ): boolean {
    if (variant !== 'existing' && variant !== 'current_best_clean') {
      return false;
    }
    if (variant === this.extraCompactVeyrathVariant) {
      return true;
    }
    this.extraCompactVeyrathVariant = variant;
    if (this.battlefieldScalePreset === 'extra_compact_112') {
      this.applyActiveBattlefieldScaleMetrics();
      this.refreshCameraFramingAfterScaleChange(false, false);
    }
    this.syncAnimState();
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  public getExtraCompactElevationStep(): ExtraCompactElevationStepOption {
    return this.extraCompactElevationStepPx;
  }

  public getExtraCompactPresentationMode(): ExtraCompactPresentationMode {
    return this.extraCompactPresentationMode;
  }

  public getExtraCompactCohesionFlags(): ExtraCompactCohesionFlags {
    return {...this.extraCompactCohesionFlags};
  }

  public getExtraCompactFloorTextureMode(): ExtraCompactFloorTextureMode {
    return this.extraCompactFloorTextureMode;
  }

  public getSteelBlueFloorLayoutMode(): SteelBlueFloorLayoutMode {
    return this.steelBlueFloorLayoutMode;
  }

  /**
   * Switches the reversible Steel-Blue floor layout mode (`'original' | 'calm_weighted'`)
   * in-place without resetting camera position/zoom/orientation, Veyrath position/facing,
   * elevation, wall mode, lighting, Char Light, Floor/Cliff Filter, Base/Cohesion, or
   * any battlefield/unit state.
   */
  public setSteelBlueFloorLayoutMode(mode: SteelBlueFloorLayoutMode): boolean {
    const valid = STEEL_BLUE_FLOOR_LAYOUT_OPTIONS.some(
      (opt) => opt.mode === mode,
    );
    if (!valid) {
      return false;
    }
    if (mode === this.steelBlueFloorLayoutMode) {
      return true;
    }
    this.steelBlueFloorLayoutMode = mode;
    if (this.preparedSteelBlueAtlasPyramids) {
      this.preparedSteelBlueAtlasPyramids.tl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueAtlasPyramids.tr.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueAtlasPyramids.bl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueAtlasPyramids.br.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedSteelBlueBalancedPyramids) {
      this.preparedSteelBlueBalancedPyramids.tl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueBalancedPyramids.tr.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueBalancedPyramids.bl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueBalancedPyramids.br.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedSteelBlueMutedPyramids) {
      this.preparedSteelBlueMutedPyramids.tl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueMutedPyramids.tr.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueMutedPyramids.bl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueMutedPyramids.br.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedFloorTilePotentialPyramids) {
      this.preparedFloorTilePotentialPyramids.tl.lastSelectedIndex = -1;
      this.preparedFloorTilePotentialPyramids.tr.lastSelectedIndex = -1;
      this.preparedFloorTilePotentialPyramids.bl.lastSelectedIndex = -1;
      this.preparedFloorTilePotentialPyramids.br.lastSelectedIndex = -1;
    }
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  public getExtraCompactWallTextureMode(): ExtraCompactWallTextureMode {
    return this.extraCompactWallTextureMode;
  }

  /**
   * Switches the temporary reversible Extra Compact (`112 × 56`) cliff wall texture
   * comparison mode (`'cur' | 'steel_blue_cliff'`) in-place without resetting Veyrath's
   * position/facing, camera rotation/zoom, elevation, floor mode, `Base | Cohesion`,
   * Stage 1/2/3 lighting modes, or any battlefield/unit state.
   */
  public setExtraCompactWallTextureMode(
    mode: ExtraCompactWallTextureMode,
  ): boolean {
    const valid = EXTRA_COMPACT_WALL_TEXTURE_OPTIONS.some(
      (opt) => opt.mode === mode,
    );
    if (!valid) {
      return false;
    }
    if (mode === this.extraCompactWallTextureMode) {
      return true;
    }
    this.extraCompactWallTextureMode = mode;
    if (this.preparedSteelBlueCliffPyramids) {
      this.preparedSteelBlueCliffPyramids.p1.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueCliffPyramids.p2.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueCliffPyramids.p3.pyramid.lastSelectedIndex = -1;
    }
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  public getFloorFilterMode(): TerrainFilterMode {
    return this.floorFilterMode;
  }

  /**
   * Switches the temporary reversible floor terrain filtering mode
   * (`'smooth' | 'crisp_native' | 'hybrid_pixel'`) in-place without altering
   * Veyrath's position/facing, camera state, elevation, texture modes, lighting,
   * or battlefield/unit state.
   */
  public setFloorFilterMode(mode: TerrainFilterMode): boolean {
    const valid = TERRAIN_FILTER_OPTIONS.some((opt) => opt.mode === mode);
    if (!valid) {
      return false;
    }
    if (mode === this.floorFilterMode) {
      return true;
    }
    this.floorFilterMode = mode;
    this.resetFloorMipmapHysteresis();
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  public getCliffFilterMode(): TerrainFilterMode {
    return this.cliffFilterMode;
  }

  /**
   * Switches the temporary reversible cliff terrain filtering mode
   * (`'smooth' | 'crisp_native' | 'hybrid_pixel'`) in-place without altering
   * Veyrath's position/facing, camera state, elevation, texture modes, lighting,
   * or battlefield/unit state.
   */
  public setCliffFilterMode(mode: TerrainFilterMode): boolean {
    const valid = TERRAIN_FILTER_OPTIONS.some((opt) => opt.mode === mode);
    if (!valid) {
      return false;
    }
    if (mode === this.cliffFilterMode) {
      return true;
    }
    this.cliffFilterMode = mode;
    this.resetCliffMipmapHysteresis();
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  private isCameraInMotionForTerrainFilter(): boolean {
    return (
      this.rotAnimActive ||
      this.isPinching ||
      this.interactionMode === 'centering' ||
      Math.abs(this.camTargetZoom - this.camZoom) > 0.0005 ||
      Math.abs(this.camTargetX - this.camX) > 0.35 ||
      Math.abs(this.camTargetY - this.camY) > 0.35 ||
      this.cameraMotionSettleSec > 0
    );
  }

  private resolveTerrainSmoothingState(
    mode: TerrainFilterMode,
    isMoving: boolean,
  ): TerrainCanvasSmoothingState {
    if (mode === 'crisp_native') {
      return {smoothingEnabled: true, smoothingQuality: 'low'};
    }
    if (mode === 'hybrid_pixel') {
      return isMoving
        ? {smoothingEnabled: true, smoothingQuality: 'high'}
        : {smoothingEnabled: false, smoothingQuality: 'high'};
    }
    return {smoothingEnabled: true, smoothingQuality: 'high'};
  }

  private resolveTerrainSampling(
    mode: TerrainFilterMode,
    pyramid: TextureMipPyramid,
    _screenMetricPx: number,
    isMoving: boolean,
    smoothMipSelector: () => MipLevelCanvas,
  ): ResolvedTerrainSampling {
    const {smoothingEnabled, smoothingQuality} =
      this.resolveTerrainSmoothingState(mode, isMoving);

    if (mode === 'smooth') {
      return {
        mip: smoothMipSelector(),
        smoothingEnabled,
        smoothingQuality,
      };
    }

    // Both 'crisp_native' and 'hybrid_pixel' prefer full-resolution Level 0 at
    // ordinary zoom levels (>= 0.85x), falling back to the smooth selector only
    // when zoomed far out. Keeping the exact same Level 0 mip in stationary and
    // moving states prevents any mip-level pop when camera motion starts or stops.
    if (this.camZoom >= 0.85 && pyramid.levels[0]) {
      pyramid.lastSelectedIndex = 0;
      return {
        mip: pyramid.levels[0],
        smoothingEnabled,
        smoothingQuality,
      };
    }

    return {
      mip: smoothMipSelector(),
      smoothingEnabled,
      smoothingQuality,
    };
  }

  private applyTerrainCanvasSmoothing(
    ctx: CanvasRenderingContext2D,
    smoothing: TerrainCanvasSmoothingState,
  ): void {
    ctx.imageSmoothingEnabled = smoothing.smoothingEnabled;
    if (smoothing.smoothingEnabled) {
      ctx.imageSmoothingQuality = smoothing.smoothingQuality;
    }
  }

  private getActiveLightingProfile(): EnvironmentLightingProfile {
    return getCavernLightingProfile(
      this.getLightingPreviewMode(),
      this.materialPaletteMode,
    );
  }

  public getMaterialPaletteMode(): CavernMaterialPaletteMode {
    return this.materialPaletteMode;
  }

  /**
   * Switches the Contrast Phase Experiment 1 reversible cavern material palette
   * (`'steel_blue' | 'charcoal_cavern'`) in-place without altering camera, zoom,
   * rotation, Veyrath position/facing, elevation, lighting mode, Char Light,
   * Occlusion, Props, Broad Pillar, Ground Props, Floor Layout, Floor material,
   * or any gameplay state.
   */
  public setMaterialPaletteMode(mode: CavernMaterialPaletteMode): boolean {
    const valid = CAVERN_MATERIAL_PALETTE_OPTIONS.some(
      (opt) => opt.mode === mode,
    );
    if (!valid) {
      return false;
    }
    if (mode === this.materialPaletteMode) {
      return true;
    }
    this.materialPaletteMode = mode;
    this.resetMipmapHysteresis();
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  private isLocalLightingActive(lighting: EnvironmentLightingProfile): boolean {
    return this.localLightingEnabled && lighting.localLighting.supported;
  }

  public getEnvironmentLightingProfileId(): EnvironmentLightingProfileId {
    return this.lightingProfileId;
  }

  /**
   * Switches the active Stage 1 data-driven environmental lighting profile
   * (`'baseline' | 'natural_cavern'`) in-place without resetting Veyrath's position,
   * facing, camera rotation/zoom, elevation, floor texture mode, Cohesion settings,
   * or any battlefield/unit state.
   */
  public setEnvironmentLightingProfileId(
    id: EnvironmentLightingProfileId,
  ): boolean {
    if (
      !Object.prototype.hasOwnProperty.call(ENVIRONMENT_LIGHTING_PROFILES, id)
    ) {
      return false;
    }
    const nextLocalEnabled =
      id === 'baseline' ? false : this.localLightingEnabled;
    if (
      id === this.lightingProfileId &&
      nextLocalEnabled === this.localLightingEnabled
    ) {
      return true;
    }
    this.lightingProfileId = id;
    this.localLightingEnabled = nextLocalEnabled;
    this.cavernAtmosphere.invalidateLighting();
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  public getLightingPreviewMode(): LightingPreviewMode {
    if (this.lightingProfileId !== 'natural_cavern') {
      return 'off';
    }
    return this.localLightingEnabled ? 'cavern_light' : 'cavern';
  }

  /**
   * Switches the three-way Stage 1/Stage 2 lighting preview mode
   * (`'off' | 'cavern' | 'cavern_light'`) in-place without resetting Veyrath's
   * position/facing, camera rotation/zoom/pan, elevation, floor texture mode,
   * Base/Cohesion settings, or any battlefield/unit state.
   */
  public setLightingPreviewMode(mode: LightingPreviewMode): boolean {
    let nextProfileId: EnvironmentLightingProfileId;
    let nextLocalEnabled: boolean;
    if (mode === 'off') {
      nextProfileId = 'baseline';
      nextLocalEnabled = false;
    } else if (mode === 'cavern') {
      nextProfileId = 'natural_cavern';
      nextLocalEnabled = false;
    } else if (mode === 'cavern_light') {
      nextProfileId = 'natural_cavern';
      nextLocalEnabled = true;
    } else {
      return false;
    }

    if (
      this.lightingProfileId === nextProfileId &&
      this.localLightingEnabled === nextLocalEnabled
    ) {
      return true;
    }
    this.lightingProfileId = nextProfileId;
    this.localLightingEnabled = nextLocalEnabled;
    this.cavernAtmosphere.invalidateLighting();
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  public getCharacterLightingEnabled(): boolean {
    return this.characterLightingEnabled;
  }

  /**
   * Toggles Stage 3 character environmental lighting independently in-place without
   * resetting Veyrath's position/facing, camera rotation/zoom/pan, elevation, floor
   * texture mode, Base/Cohesion settings, or Lighting mode.
   */
  public setCharacterLightingEnabled(enabled: boolean): boolean {
    const next = Boolean(enabled);
    if (next === this.characterLightingEnabled) {
      return true;
    }
    this.characterLightingEnabled = next;
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  private getActiveEnvironmentLights(): readonly EnvironmentLightSource[] {
    return this.overheadRayPreviewEnabled
      ? this.combinedEnvironmentLights
      : this.baseEnvironmentLights;
  }

  private syncStaticLocalLightCache(): void {
    const activeLights = this.getActiveEnvironmentLights();
    if (this.localLightOcclusionEnabled) {
      if (!this.staticLocalLightCacheOccluded) {
        this.staticLocalLightCacheOccluded = buildStaticLocalLightCache(
          this.battlefieldGrid,
          activeLights,
          DEFAULT_TERRAIN_LIGHT_OCCLUSION_CONFIG,
        );
      }
      this.staticLocalLightCache = this.staticLocalLightCacheOccluded;
    } else {
      if (!this.staticLocalLightCacheUnoccluded) {
        this.staticLocalLightCacheUnoccluded = buildStaticLocalLightCache(
          this.battlefieldGrid,
          activeLights,
        );
      }
      this.staticLocalLightCache = this.staticLocalLightCacheUnoccluded;
    }
  }

  public getLocalLightOcclusionEnabled(): boolean {
    return this.localLightOcclusionEnabled;
  }

  /**
   * Toggles Milestone 2 Experiment 1 reversible height-step local light occlusion
   * independently in-place without resetting camera, zoom, rotation, Veyrath
   * position/facing, elevation, lighting mode, Char Light, Base | Cohesion,
   * Floor Layout, Floor material, or tactical state.
   */
  private invalidateStaticLocalLightCaches(invalidateAtmosphere = true): void {
    this.staticLocalLightCacheUnoccluded = null;
    this.staticLocalLightCacheOccluded = null;
    this.propLocalLightCache = null;
    this.propLocalLightCacheOccluded = null;
    if (invalidateAtmosphere) {
      this.cavernAtmosphere.invalidateLighting();
    }
  }

  public setLocalLightOcclusionEnabled(enabled: boolean): boolean {
    const next = Boolean(enabled);
    if (next === this.localLightOcclusionEnabled) {
      return true;
    }
    this.localLightOcclusionEnabled = next;
    this.propLocalLightCache = null;
    this.propLocalLightCacheOccluded = null;
    this.cavernAtmosphere.invalidateLighting();
    this.syncStaticLocalLightCache();
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  public getAtmospherePreviewEnabled(): boolean {
    return this.atmospherePreviewEnabled;
  }

  /**
   * Toggles Contrast Phase Experiment 3 reversible light-revealed cavern atmosphere
   * (`Atmosphere: Off | On`) in-place without resetting camera, rotation, zoom,
   * lighting, palette, occlusion, props, or Veyrath's state.
   */
  public setAtmospherePreviewEnabled(enabled: boolean): boolean {
    const next = Boolean(enabled);
    if (next === this.atmospherePreviewEnabled) {
      return true;
    }
    this.atmospherePreviewEnabled = next;
    if (next) {
      this.cavernAtmosphere.invalidateLighting();
      this.cavernAtmosphere.update(
        0,
        this.battlefieldGrid,
        this.baseEnvironmentLights,
        this.isLocalLightingActive(this.getActiveLightingProfile()),
        this.localLightOcclusionEnabled,
      );
    }
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  public getEdgeLightPreviewEnabled(): boolean {
    return this.edgeLightPreviewEnabled;
  }

  /**
   * Toggles Expanded Contrast Phase selective terrain & cliff edge illumination
   * (`Edge Light: Off | On`) in-place with zero camera, zoom, rotation, Veyrath,
   * lighting, shadow, occlusion, prop, atmosphere, or floor state resets.
   */
  public setEdgeLightPreviewEnabled(enabled: boolean): boolean {
    const next = Boolean(enabled);
    if (next === this.edgeLightPreviewEnabled) {
      return true;
    }
    this.edgeLightPreviewEnabled = next;
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  public getOverheadRayPreviewEnabled(): boolean {
    return this.overheadRayPreviewEnabled;
  }

  /**
   * Toggles Expanded Contrast Phase Overhead Volumetric Light Shaft + coupled elevated
   * landing light (`Overhead Ray: Off | On`) in-place with zero resets to camera,
   * rotation, zoom, Veyrath, lighting, shadows, occlusion, props, atmosphere, or edge light.
   */
  public setOverheadRayPreviewEnabled(enabled: boolean): boolean {
    const next = Boolean(enabled);
    if (next === this.overheadRayPreviewEnabled) {
      return true;
    }
    this.overheadRayPreviewEnabled = next;
    // Rebuild static floor, cliff, selective edge, and prop local light caches cleanly
    // while leaving cavernAtmosphere strictly bound to crystal-only baseEnvironmentLights.
    this.invalidateStaticLocalLightCaches(false);
    this.syncStaticLocalLightCache();
    if (next) {
      this.resolveOverheadShaftRibbons();
    }
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  /**
   * Precomputes the 12 overlapping world-space terrain- and obstacle-terminated sub-ray
   * ribbons for the overhead fissure shaft ONCE on enable (and recomputed ONLY when
   * `Props: Off | On` changes `this.battlefieldGrid` — zero per-frame ray marching or allocs).
   */
  private resolveOverheadShaftRibbons(): readonly OverheadShaftSubRay[] {
    if (this.overheadShaftRibbons !== null) {
      return this.overheadShaftRibbons;
    }

    const cfg = OVERHEAD_LIGHT_SHAFT_TEST_CONFIG;
    const rand = mulberry32(0x7a1f4021);
    const totalCount = cfg.subRayCount;
    const ribbons: OverheadShaftSubRay[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const tTop =
      (cfg.openingZ - cfg.upperExtensionZ) /
      Math.max(0.001, cfg.openingZ - cfg.landingElev);

    // Deterministic cross-section offsets across 3 organic clusters (4 core, 5 mid, 3 outer)
    // so the shaft forms a unified glowing heart with irregular natural edges & zero striping.
    const outerTargetAngles: readonly number[] = [
      Math.PI * 0.46, // South-reaching rim clipping narrow_pillar at (4, 3) when Props: On
      -Math.PI * 0.72, // NW-reaching rim grazing elevated H1/H2 ledges toward (3, 1) / (3, 0)
      -Math.PI * 0.14, // Opposite NE/E soft fissure veil
    ];

    for (let i = 0; i < totalCount; i += 1) {
      let ox: number;
      let oy: number;
      let baseHalfWidthFrac: number;
      let baseAlpha: number;
      let coreMix: number;

      if (i < 4) {
        // Inner core cluster (4 ribbons): wide overlapping soft core forming unified heart
        const r =
          i === 0 ? 0.04 + rand() * 0.08 : 0.18 + (i / 3) * 0.18 + (rand() - 0.5) * 0.04;
        const ang = i * goldenAngle + (rand() - 0.5) * 0.35;
        ox = Math.cos(ang) * r;
        oy = Math.sin(ang) * r;
        baseHalfWidthFrac = 0.34 + rand() * 0.12; // 0.34..0.46
        baseAlpha = 0.048 + rand() * 0.018; // 0.048..0.066
        coreMix = 0.65 + rand() * 0.35; // 0.65..1.00
      } else if (i < 9) {
        // Mid-body irregular cluster (5 ribbons): golden-angle + jitter offsets
        const k = i - 4;
        const r = 0.37 + (k / 4) * 0.34 + (rand() - 0.5) * 0.05;
        const ang = (k + 1.5) * goldenAngle + (rand() - 0.5) * 0.32;
        ox = Math.cos(ang) * r;
        oy = Math.sin(ang) * r;
        baseHalfWidthFrac = 0.26 + rand() * 0.12; // 0.26..0.38
        baseAlpha = 0.038 + rand() * 0.014; // 0.038..0.052
        coreMix = 0.3 + rand() * 0.3; // 0.30..0.60
      } else {
        // Outer soft veil & delicate internal edge shafts (3 ribbons)
        const k = i - 9;
        const r = k === 0 ? 0.96 : 0.78 + rand() * 0.22;
        const ang =
          outerTargetAngles[k % outerTargetAngles.length] +
          (rand() - 0.5) * 0.14;
        ox = Math.cos(ang) * r;
        oy = Math.sin(ang) * r;
        baseHalfWidthFrac = 0.2 + rand() * 0.14; // 0.20..0.34
        baseAlpha =
          cfg.ribbonAlphaMin + rand() * (0.04 - cfg.ribbonAlphaMin); // 0.032..0.040
        coreMix = 0.1 + rand() * 0.25; // 0.10..0.35
      }

      const topHalfWidthFrac = baseHalfWidthFrac / cfg.landingSpreadScale;
      const phase = rand() * Math.PI * 2;

      const pOpenCol = cfg.openingCol + ox * cfg.fissureRadiusCol;
      const pOpenRow = cfg.openingRow + oy * cfg.fissureRadiusRow;
      const pOpenZ = cfg.openingZ;

      const pLandCol =
        cfg.landingCol + ox * cfg.fissureRadiusCol * cfg.landingSpreadScale;
      const pLandRow =
        cfg.landingRow + oy * cfg.fissureRadiusRow * cfg.landingSpreadScale;
      const pLandZ = cfg.landingElev;

      const vCol = pLandCol - pOpenCol;
      const vRow = pLandRow - pOpenRow;
      const vZ = pLandZ - pOpenZ;

      const topCol = pOpenCol + vCol * tTop;
      const topRow = pOpenRow + vRow * tTop;
      const topZ = pOpenZ + vZ * tTop;

      let hitCol = pLandCol;
      let hitRow = pLandRow;
      let hitZ: number = cfg.landingElev;
      let hostCol = Math.max(0, Math.min(this.cols - 1, Math.round(pLandCol)));
      let hostRow = Math.max(0, Math.min(this.rows - 1, Math.round(pLandRow)));
      let hostElev = this.getTileElevation(hostCol, hostRow);
      let hitElevatedOrObstacle = false;
      let intersected = false;

      const dtStep = 0.012;
      let prevT = 0;
      let prevZ: number = pOpenZ;

      for (let t = dtStep; t <= 1.12; t += dtStep) {
        const rc = pOpenCol + vCol * t;
        const rr = pOpenRow + vRow * t;
        const rz = pOpenZ + vZ * t;
        const tc = Math.round(rc);
        const tr = Math.round(rr);
        const tile = this.battlefieldGrid.getTile(tc, tr);
        if (!tile) {
          prevT = t;
          prevZ = rz;
          continue;
        }

        let solidH = tile.elevation;
        if (
          tile.obstacle &&
          (tile.obstacle.blocksMovement || tile.obstacle.blocksLineOfSight)
        ) {
          if (Math.hypot(rc - tile.col, rr - tile.row) < 0.46) {
            solidH = Math.max(solidH, tile.elevation + tile.obstacle.height);
          }
        }

        if (rz <= solidH) {
          if (prevZ >= solidH) {
            // Exact linear intersection with horizontal top surface (floor, ledge, or pillar crown)
            const denom = Math.max(1e-5, prevZ - rz);
            const frac = Math.max(0, Math.min(1, (prevZ - solidH) / denom));
            const exactT = prevT + (t - prevT) * frac;
            hitCol = pOpenCol + vCol * exactT;
            hitRow = pOpenRow + vRow * exactT;
            hitZ = solidH;
          } else {
            // Ray entered vertical flank of raised cliff or blocking pillar
            const exactT = (prevT + t) * 0.5;
            hitCol = pOpenCol + vCol * exactT;
            hitRow = pOpenRow + vRow * exactT;
            hitZ = Math.max(tile.elevation, pOpenZ + vZ * exactT);
          }
          hostCol = tile.col;
          hostRow = tile.row;
          hostElev = tile.elevation;
          hitElevatedOrObstacle = solidH > cfg.landingElev + 0.1;
          intersected = true;
          break;
        }

        prevT = t;
        prevZ = rz;
      }

      if (!intersected) {
        const landTile = this.battlefieldGrid.getTile(hostCol, hostRow);
        hostElev = landTile ? landTile.elevation : cfg.landingElev;
        hitZ = hostElev;
        hitElevatedOrObstacle = hostElev > cfg.landingElev + 0.1;
      }

      ribbons.push({
        id: i,
        topCol,
        topRow,
        topZ,
        hitCol,
        hitRow,
        hitZ,
        hostCol,
        hostRow,
        hostElev,
        hitElevatedOrObstacle,
        baseHalfWidthFrac,
        topHalfWidthFrac,
        baseAlpha: Math.max(
          cfg.ribbonAlphaMin,
          Math.min(cfg.ribbonAlphaMax, baseAlpha),
        ),
        coreMix,
        phase,
      });
    }

    this.overheadShaftRibbons = ribbons;
    return ribbons;
  }

  public getDirectionalCliffShadowsEnabled(): boolean {
    return this.directionalCliffShadowsEnabled;
  }

  /**
   * Toggles Experiment 3 directional cliff step-shadows independently in-place
   * without resetting camera, Veyrath position/facing, elevation, battlefield state,
   * floor layout, floor/cliff filters, wall mode, lighting, Char Light, or Base/Cohesion.
   */
  public setDirectionalCliffShadowsEnabled(enabled: boolean): boolean {
    const next = Boolean(enabled);
    if (next === this.directionalCliffShadowsEnabled) {
      return true;
    }
    this.directionalCliffShadowsEnabled = next;
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  public getShadowStrengthMode(): ShadowStrengthMode {
    return this.shadowStrengthMode;
  }

  /**
   * Switches the reversible Shadow Strength diagnostic multiplier (`'original' | 'boost_40'`)
   * in-place with zero camera, lighting, prop, or tactical state resets.
   */
  public setShadowStrengthMode(mode: ShadowStrengthMode): ShadowStrengthMode {
    if (mode !== 'original' && mode !== 'boost_40') {
      return this.shadowStrengthMode;
    }
    if (mode === this.shadowStrengthMode) {
      return this.shadowStrengthMode;
    }
    this.shadowStrengthMode = mode;
    this.onTelemetryChange?.(this.getTelemetry());
    return this.shadowStrengthMode;
  }

  public getShadowDirectionMode(): ShadowDirectionMode {
    return this.shadowDirectionMode;
  }

  /**
   * Switches the reversible World-Space Directional Shadow Consistency mode
   * (`'original' | 'world_space'`) in-place with zero resets to camera, rotation,
   * zoom, Veyrath, Shadow Strength, Lighting, Occlusion, Props, Atmosphere,
   * Edge Light, or Overhead Ray.
   */
  public setShadowDirectionMode(
    mode: ShadowDirectionMode,
  ): ShadowDirectionMode {
    if (mode !== 'original' && mode !== 'world_space') {
      return this.shadowDirectionMode;
    }
    if (mode === this.shadowDirectionMode) {
      return this.shadowDirectionMode;
    }
    this.shadowDirectionMode = mode;
    this.onTelemetryChange?.(this.getTelemetry());
    return this.shadowDirectionMode;
  }

  /**
   * Resolves the active unit screen-space directional shadow cast vector `(castX, castY)`
   * shared by directional cliff-step shadows and blocking-pillar cast shadows:
   * - `'original'`: preserves the profile's existing `coordinateSpace` & `castDir` branch bit-for-bit.
   * - `'world_space'`: rotates `WORLD_SPACE_ENV_SHADOW_CAST_DIR` through live `(rotCos, rotSin)`
   *   and projects through the active 2:1 isometric tile basis so shadows stay fixed in world space
   *   across all 4 cardinal rotations and every frame of the 350 ms smooth orbit transition.
   */
  private resolveActiveDirectionalShadowVec(
    cfg: EnvironmentLightingProfile['directionalCliffShadow'],
  ): {castX: number; castY: number} | null {
    if (this.shadowDirectionMode === 'world_space') {
      const wCol = WORLD_SPACE_ENV_SHADOW_CAST_DIR[0];
      const wRow = WORLD_SPACE_ENV_SHADOW_CAST_DIR[1];
      const rdx = wCol * this.rotCos - wRow * this.rotSin;
      const rdy = wCol * this.rotSin + wRow * this.rotCos;
      const psx = (rdx - rdy) * (this.tileW * 0.5);
      const psy = (rdx + rdy) * (this.tileH * 0.5);
      const pLen = Math.hypot(psx, psy);
      return {
        castX: Number.isFinite(pLen) && pLen > 1e-4 ? psx / pLen : 0.92,
        castY: Number.isFinite(pLen) && pLen > 1e-4 ? psy / pLen : 0.39,
      };
    }

    let rawCastX: number;
    let rawCastY: number;
    if (cfg.coordinateSpace === 'world') {
      const wx = cfg.castDir[0];
      const wy = cfg.castDir[1];
      const rotVx = wx * this.rotCos - wy * this.rotSin;
      const rotVy = wx * this.rotSin + wy * this.rotCos;
      rawCastX = (rotVx - rotVy) * (this.tileW * 0.5);
      rawCastY = (rotVx + rotVy) * (this.tileH * 0.5);
    } else {
      rawCastX = cfg.castDir[0];
      rawCastY = cfg.castDir[1];
    }
    const castLen = Math.hypot(rawCastX, rawCastY);
    if (!Number.isFinite(castLen) || castLen <= 1e-6) return null;
    return {
      castX: rawCastX / castLen,
      castY: rawCastY / castLen,
    };
  }

  /**
   * Pure alpha scaler for the Contrast Phase Shadow Strength experiment (`Original` vs `+40%`).
   * - Returns `baseAlpha` exact & unchanged in `'original'` mode or when `Lighting: Off` (`baseline`).
   * - Scales by `SHADOW_STRENGTH_BOOST_MULTIPLIER` (`1.4×`) clamped cleanly at `maxCap` in `'boost_40'` mode.
   */
  private scaleTerrainShadowAlpha(baseAlpha: number, maxCap: number): number {
    if (
      this.shadowStrengthMode === 'original' ||
      this.lightingProfileId === 'baseline'
    ) {
      return baseAlpha;
    }
    return Math.min(maxCap, baseAlpha * SHADOW_STRENGTH_BOOST_MULTIPLIER);
  }

  public getPropsPreviewEnabled(): boolean {
    return this.propsPreviewEnabled;
  }

  private findNearestPassableTile(
    originCol: number,
    originRow: number,
  ): GridCoord | null {
    const originElev = this.getTileElevation(originCol, originRow);
    const maxRadius = Math.max(this.cols, this.rows);
    for (let radius = 1; radius <= maxRadius; radius += 1) {
      let best: {coord: GridCoord; elevDiff: number; manhattan: number} | null =
        null;
      for (let dr = -radius; dr <= radius; dr += 1) {
        for (let dc = -radius; dc <= radius; dc += 1) {
          if (Math.max(Math.abs(dc), Math.abs(dr)) !== radius) continue;
          const c = originCol + dc;
          const r = originRow + dr;
          const tile = this.battlefieldGrid.getTile(c, r);
          if (!tile || !isTilePassableForGround(tile)) continue;
          const elevDiff = Math.abs(tile.elevation - originElev);
          const manhattan = Math.abs(dc) + Math.abs(dr);
          if (
            !best ||
            manhattan < best.manhattan ||
            (manhattan === best.manhattan && elevDiff < best.elevDiff)
          ) {
            best = {coord: {col: c, row: r}, elevDiff, manhattan};
          }
        }
      }
      if (best) return best.coord;
    }
    return null;
  }

  /**
   * Toggles Milestone 2 Experiment 2 reversible depth-sorted cavern props & blocking
   * basalt pillar obstacles in-place without resetting camera position/zoom/orientation,
   * lighting, shadows, Occlusion, Char Light, Base | Cohesion, Floor Layout, or Floor material.
   * Safely steps Veyrath onto the nearest passable adjacent tile if currently occupying
   * a newly blocked pillar coordinate and refreshes Move reachability if open.
   */
  public setPropsPreviewEnabled(enabled: boolean): boolean {
    const next = Boolean(enabled);
    if (next === this.propsPreviewEnabled) {
      return true;
    }
    this.propsPreviewEnabled = next;
    this.battlefieldGrid = next
      ? this.propsBattlefieldGrid
      : this.baseBattlefieldGrid;

    // Invalidate static local light caches (terrain + cached per-prop Stage 2 samples)
    // and precomputed overhead shaft ribbons so Occlusion & Overhead Ray immediately
    // pick up / drop Experiment 2 blocking obstacles (zero per-frame ray marching).
    this.overheadShaftRibbons = null;
    this.invalidateStaticLocalLightCaches();
    this.syncStaticLocalLightCache();

    if (next) {
      const occupiedCol =
        this.phase === 'WALKING'
          ? Math.round(this.visualCol)
          : this.currentCol;
      const occupiedRow =
        this.phase === 'WALKING'
          ? Math.round(this.visualRow)
          : this.currentRow;
      const curTile = this.battlefieldGrid.getTile(occupiedCol, occupiedRow);
      const pathBlocked =
        this.phase === 'WALKING' &&
        this.activePath.some((pt, idx) => {
          if (idx <= this.pathSegmentIndex) return false;
          const t = this.battlefieldGrid.getTile(pt.col, pt.row);
          return t !== undefined && !isTilePassableForGround(t);
        });

      if ((curTile && !isTilePassableForGround(curTile)) || pathBlocked) {
        const safeCoord = this.findNearestPassableTile(
          occupiedCol,
          occupiedRow,
        );
        if (safeCoord) {
          this.currentCol = safeCoord.col;
          this.currentRow = safeCoord.row;
          this.visualCol = safeCoord.col;
          this.visualRow = safeCoord.row;
          this.visualElev = this.getTileElevation(safeCoord.col, safeCoord.row);
          if (this.phase === 'WALKING') {
            this.activePath = [];
            this.pathSegmentIndex = 0;
            this.segmentProgress = 0;
            this.phase = 'IDLE';
            this.setPoseAndSync('IDLE');
            if (this.interactionMode === 'moving') {
              this.interactionMode = 'idle';
              this.isCameraLocked = false;
              this.hasCompletedInitialCentering = false;
            }
          }
        }
      }
    }

    if (this.interactionMode === 'move_select') {
      this.activeReachability = this.computeActiveUnitReachability();
      this.refreshPreviewPathFromHover();
    }

    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  public getPropTonalGradingEnabled(): boolean {
    return this.propTonalGradingEnabled;
  }

  /**
   * Switches reversible bottom-row cavern prop tonal grading (`Graded` vs unmodified `Raw`)
   * instantly in-place with zero unrelated state reset.
   */
  public setPropTonalGradingEnabled(enabled: boolean): boolean {
    const next = Boolean(enabled);
    if (next === this.propTonalGradingEnabled) {
      return true;
    }
    this.propTonalGradingEnabled = next;
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  public getBroadPillarRenderMode(): BroadPillarRenderMode {
    return this.broadPillarRenderMode;
  }

  /**
   * Switches the reversible rendering mode for the broad basalt pillar at `(5, 8, H2)`
   * (`'overlay'` Path A from `new_asset_1797428502238` vs `'integrated'` full-diamond-base
   * broad basalt pillar from `new_asset_1797442500295`) in-place with zero camera, lighting,
   * or gameplay state reset.
   */
  public setBroadPillarRenderMode(
    mode: BroadPillarRenderMode,
  ): BroadPillarRenderMode {
    if (mode !== 'overlay' && mode !== 'integrated') {
      return this.broadPillarRenderMode;
    }
    if (mode === this.broadPillarRenderMode) {
      return this.broadPillarRenderMode;
    }
    this.broadPillarRenderMode = mode;
    this.onTelemetryChange?.(this.getTelemetry());
    return this.broadPillarRenderMode;
  }

  public getGroundPropsAssetMode(): GroundPropsAssetMode {
    return this.groundPropsAssetMode;
  }

  /**
   * Switches reversible ground-prop artwork comparison for `rubble` and `mineral_crust`
   * (`'original'` from `new_asset_1797428502238` vs `'revised'` from `new_asset_1797442500295`)
   * in-place with zero camera, lighting, or gameplay state reset.
   */
  public setGroundPropsAssetMode(
    mode: GroundPropsAssetMode,
  ): GroundPropsAssetMode {
    if (mode !== 'original' && mode !== 'revised') {
      return this.groundPropsAssetMode;
    }
    if (mode === this.groundPropsAssetMode) {
      return this.groundPropsAssetMode;
    }
    this.groundPropsAssetMode = mode;
    this.onTelemetryChange?.(this.getTelemetry());
    return this.groundPropsAssetMode;
  }

  private isIntegratedBroadPillarProp(prop: ScenePropPlacement): boolean {
    return (
      this.propsPreviewEnabled &&
      this.broadPillarRenderMode === 'integrated' &&
      prop.id === INTEGRATED_BROAD_PILLAR_PROP_ID
    );
  }

  /**
   * Scales the alpha of darkening `rgba(...)` elevation washes when relieved by
   * local illumination, leaving brightening mineral-lift washes untouched.
   */
  private scaleDarkeningRgbaWash(wash: string, reliefScale: number): string {
    const match =
      /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\s*\)$/i.exec(
        wash,
      );
    if (!match) return wash;
    const r = Number(match[1]);
    const g = Number(match[2]);
    const b = Number(match[3]);
    const a = Number(match[4]);
    if (
      !Number.isFinite(r) ||
      !Number.isFinite(g) ||
      !Number.isFinite(b) ||
      !Number.isFinite(a)
    ) {
      return wash;
    }
    // Only relieve darkening shadow washes; leave neutral/bright mineral lifts unchanged
    if (r + g + b >= 180) {
      return wash;
    }
    const scaledAlpha = Math.max(0, Math.min(1, a * reliefScale));
    return `rgba(${r}, ${g}, ${b}, ${scaledAlpha.toFixed(4)})`;
  }

  /**
   * Applies restrained per-surface Stage 2 local illumination across a clipped
   * parallelogram surface (floor diamond or vertical cliff quad) using an exact
   * screen-projected affine irradiance gradient (`'soft-light'` + subtle `'screen'`).
   * Guarantees smooth tile-to-tile continuity across all 4 camera orientations and
   * smooth 350ms orbit transitions while restoring `globalCompositeOperation`.
   */
  private applyQuadLocalLightingGradient(
    ctx: CanvasRenderingContext2D,
    p0: {x: number; y: number},
    p1: {x: number; y: number},
    p2: {x: number; y: number},
    p3: {x: number; y: number},
    fillPoly: ReadonlyArray<{x: number; y: number}>,
    i0: number,
    i1: number,
    i2: number,
    i3: number,
    rgb: readonly [number, number, number],
    intensityScale: number,
    localCfg: LocalLightingResponseConfig,
  ): void {
    const s0 = Math.max(0, i0 * intensityScale);
    const s1 = Math.max(0, i1 * intensityScale);
    const s2 = Math.max(0, i2 * intensityScale);
    const s3 = Math.max(0, i3 * intensityScale);
    const maxS = Math.max(s0, s1, s2, s3);
    if (maxS < LOCAL_LIGHT_CULL_THRESHOLD) return;

    const cx = (p0.x + p1.x + p2.x + p3.x) * 0.25;
    const cy = (p0.y + p1.y + p2.y + p3.y) * 0.25;
    const eUx = p1.x - p0.x;
    const eUy = p1.y - p0.y;
    const eVx = p3.x - p0.x;
    const eVy = p3.y - p0.y;
    const det = eUx * eVy - eUy * eVx;
    const iAvg = (s0 + s1 + s2 + s3) * 0.25;
    const dIu = (s1 + s2 - (s0 + s3)) * 0.5;
    const dIv = (s2 + s3 - (s0 + s1)) * 0.5;

    let useGradient = false;
    let gx0 = cx;
    let gy0 = cy;
    let gx1 = cx;
    let gy1 = cy;
    let valStart = iAvg;
    let valEnd = iAvg;

    if (Math.abs(det) > 1e-6) {
      const gx = (dIu * eVy - dIv * eUy) / det;
      const gy = (eUx * dIv - eVx * dIu) / det;
      const gLen = Math.hypot(gx, gy);
      if (Number.isFinite(gLen) && gLen > 1e-5) {
        const dirX = gx / gLen;
        const dirY = gy / gLen;
        const proj0 = (p0.x - cx) * dirX + (p0.y - cy) * dirY;
        const proj1 = (p1.x - cx) * dirX + (p1.y - cy) * dirY;
        const proj2 = (p2.x - cx) * dirX + (p2.y - cy) * dirY;
        const proj3 = (p3.x - cx) * dirX + (p3.y - cy) * dirY;
        const sMin = Math.min(proj0, proj1, proj2, proj3);
        const sMax = Math.max(proj0, proj1, proj2, proj3);
        const rawMinVal = iAvg + gLen * sMin;
        const rawMaxVal = iAvg + gLen * sMax;

        if (rawMaxVal > 0 && rawMaxVal - Math.max(0, rawMinVal) > 0.001) {
          const effSMin = rawMinVal < 0 ? -iAvg / gLen : sMin;
          const x0 = cx + dirX * effSMin;
          const y0 = cy + dirY * effSMin;
          const x1 = cx + dirX * sMax;
          const y1 = cy + dirY * sMax;
          if (
            Number.isFinite(x0) &&
            Number.isFinite(y0) &&
            Number.isFinite(x1) &&
            Number.isFinite(y1) &&
            Math.hypot(x1 - x0, y1 - y0) > 0.5
          ) {
            useGradient = true;
            gx0 = x0;
            gy0 = y0;
            gx1 = x1;
            gy1 = y1;
            valStart = Math.max(0, rawMinVal);
            valEnd = Math.min(maxS, rawMaxVal);
          }
        }
      }
    }

    const traceFillPoly = () => {
      ctx.beginPath();
      ctx.moveTo(fillPoly[0].x, fillPoly[0].y);
      for (let i = 1; i < fillPoly.length; i++) {
        ctx.lineTo(fillPoly[i].x, fillPoly[i].y);
      }
      ctx.closePath();
    };

    const drawPass = (
      op: GlobalCompositeOperation,
      gain: number,
      maxAlpha: number,
      minPeakAlpha: number,
    ) => {
      const peakAlpha = Math.min(maxAlpha, valEnd * gain);
      if (peakAlpha < minPeakAlpha) return;
      const startAlpha = Math.min(maxAlpha, valStart * gain);

      ctx.save();
      ctx.globalCompositeOperation = op;
      if (useGradient) {
        const grad = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
        grad.addColorStop(0, rgbaTuple(rgb, startAlpha));
        grad.addColorStop(1, rgbaTuple(rgb, peakAlpha));
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = rgbaTuple(rgb, Math.min(maxAlpha, iAvg * gain));
      }
      traceFillPoly();
      ctx.fill();
      ctx.restore();
    };

    drawPass(
      'soft-light',
      localCfg.softLightGain,
      localCfg.maxSoftLightAlpha,
      0.002,
    );
    drawPass(
      'screen',
      localCfg.screenLiftGain,
      localCfg.maxScreenLiftAlpha,
      0.004,
    );
  }

  /**
   * Switches the temporary reversible Extra Compact (`112 × 56`) floor texture comparison
   * mode (`'cur' | 'patch_1x1' | 'patch_2x2' | 'full_2x2'`) without altering gameplay,
   * camera, coordinates, facing, interaction mode, `BattlefieldGrid`, `UnitRegistry`,
   * reachability, `previewPath`, `spriteMode`, `Char`, `Elev`, or `Base | Cohesion` state.
   */
  public setExtraCompactFloorTextureMode(
    mode: ExtraCompactFloorTextureMode,
  ): boolean {
    const valid = EXTRA_COMPACT_FLOOR_TEXTURE_OPTIONS.some(
      (opt) => opt.mode === mode,
    );
    if (!valid) {
      return false;
    }
    if (mode === this.extraCompactFloorTextureMode) {
      return true;
    }
    this.extraCompactFloorTextureMode = mode;
    if (this.preparedExpCavernFloorTile) {
      this.preparedExpCavernFloorTile.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedAtlas4TilePyramids) {
      this.preparedAtlas4TilePyramids.tl.pyramid.lastSelectedIndex = -1;
      this.preparedAtlas4TilePyramids.tr.pyramid.lastSelectedIndex = -1;
      this.preparedAtlas4TilePyramids.bl.pyramid.lastSelectedIndex = -1;
      this.preparedAtlas4TilePyramids.br.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedSteelBlueAtlasPyramids) {
      this.preparedSteelBlueAtlasPyramids.tl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueAtlasPyramids.tr.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueAtlasPyramids.bl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueAtlasPyramids.br.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedSteelBlueBalancedPyramids) {
      this.preparedSteelBlueBalancedPyramids.tl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueBalancedPyramids.tr.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueBalancedPyramids.bl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueBalancedPyramids.br.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedSteelBlueMutedPyramids) {
      this.preparedSteelBlueMutedPyramids.tl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueMutedPyramids.tr.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueMutedPyramids.bl.pyramid.lastSelectedIndex = -1;
      this.preparedSteelBlueMutedPyramids.br.pyramid.lastSelectedIndex = -1;
    }
    if (this.preparedFloorTilePotentialPyramids) {
      this.preparedFloorTilePotentialPyramids.tl.lastSelectedIndex = -1;
      this.preparedFloorTilePotentialPyramids.tr.lastSelectedIndex = -1;
      this.preparedFloorTilePotentialPyramids.bl.lastSelectedIndex = -1;
      this.preparedFloorTilePotentialPyramids.br.lastSelectedIndex = -1;
    }
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  private reconcileCohesionPresentationChange(
    wasCameraActive: boolean,
    wasCliffsActive: boolean,
  ): void {
    const isCameraActive = this.isCohesionCategoryActive('camera');
    const isCliffsActive = this.isCohesionCategoryActive('cliffs');
    const cameraChanged = wasCameraActive !== isCameraActive;
    const cliffsChanged = wasCliffsActive !== isCliffsActive;

    if (cameraChanged || cliffsChanged) {
      this.applyActiveBattlefieldScaleMetrics();

      if (!wasCameraActive && isCameraActive) {
        const baselineDefaultZoom =
          BATTLEFIELD_SCALE_PRESETS.extra_compact_112.defaultZoom;
        const cohesionMinZoom = EXTRA_COMPACT_COHESION_CONFIG.camera.minZoom;
        const cohesionDefaultZoom =
          EXTRA_COMPACT_COHESION_CONFIG.camera.defaultZoom;
        if (
          Math.abs(this.camTargetZoom - baselineDefaultZoom) < 0.015 ||
          this.camTargetZoom < cohesionMinZoom
        ) {
          this.camZoom = cohesionDefaultZoom;
          this.camTargetZoom = cohesionDefaultZoom;
          this.zoomAnchorScreenX = null;
          this.zoomAnchorScreenY = null;
          this.cameraZoomAutoAppliedByCohesion = true;
        } else {
          this.cameraZoomAutoAppliedByCohesion = false;
        }
      } else if (wasCameraActive && !isCameraActive) {
        const baselineDefaultZoom =
          BATTLEFIELD_SCALE_PRESETS.extra_compact_112.defaultZoom;
        const cohesionDefaultZoom =
          EXTRA_COMPACT_COHESION_CONFIG.camera.defaultZoom;
        if (
          this.cameraZoomAutoAppliedByCohesion &&
          Math.abs(this.camTargetZoom - cohesionDefaultZoom) < 0.015
        ) {
          this.camZoom = baselineDefaultZoom;
          this.camTargetZoom = baselineDefaultZoom;
          this.zoomAnchorScreenX = null;
          this.zoomAnchorScreenY = null;
        }
        this.cameraZoomAutoAppliedByCohesion = false;
      }

      this.refreshCameraFramingAfterScaleChange(false, false);
    }

    this.onTelemetryChange?.(this.getTelemetry());
  }

  /**
   * Switches the temporary reversible Extra Compact presentation mode (`'baseline' | 'cohesion'`)
   * without altering spatial coordinates, facing, camera rotation, interaction mode, reachability,
   * preview/active paths, sprite mode, battlefield grid, `UnitRegistry`, or terrain inspection.
   */
  public setExtraCompactPresentationMode(
    mode: ExtraCompactPresentationMode,
  ): boolean {
    if (mode !== 'baseline' && mode !== 'cohesion') {
      return false;
    }
    if (mode === this.extraCompactPresentationMode) {
      return true;
    }
    const wasCameraActive = this.isCohesionCategoryActive('camera');
    const wasCliffsActive = this.isCohesionCategoryActive('cliffs');
    this.extraCompactPresentationMode = mode;
    this.reconcileCohesionPresentationChange(wasCameraActive, wasCliffsActive);
    return true;
  }

  /**
   * Toggles one independent Extra Compact Cohesion presentation category
   * (`'camera' | 'floor' | 'grounding' | 'cliffs'`) without altering any spatial,
   * rotation, interaction, reachability, unit registry, or inspection state.
   */
  public setExtraCompactCohesionFlag(
    category: ExtraCompactCohesionCategory,
    enabled: boolean,
  ): boolean {
    if (
      category !== 'camera' &&
      category !== 'floor' &&
      category !== 'grounding' &&
      category !== 'cliffs'
    ) {
      return false;
    }
    const nextEnabled = Boolean(enabled);
    if (this.extraCompactCohesionFlags[category] === nextEnabled) {
      return true;
    }
    const wasCameraActive = this.isCohesionCategoryActive('camera');
    const wasCliffsActive = this.isCohesionCategoryActive('cliffs');
    this.extraCompactCohesionFlags[category] = nextEnabled;
    this.reconcileCohesionPresentationChange(wasCameraActive, wasCliffsActive);
    return true;
  }

  /**
   * Switches the active reversible battlefield scale preset (`standard_336`, `compact_144`,
   * `extra_compact_112`) live without altering tile coordinates, facing, camera rotation,
   * interaction mode, reachability, preview/active paths, sprite mode, battlefield grid,
   * `UnitRegistry`, or passive terrain inspection. Refreshes only pixel-scale-dependent
   * projection metrics, transient world-pixel particles, mipmap hysteresis, zoom clamps,
   * and active-unit camera framing.
   */
  public setBattlefieldScalePreset(
    presetId: BattlefieldScalePresetId,
  ): boolean {
    if (!Object.prototype.hasOwnProperty.call(BATTLEFIELD_SCALE_PRESETS, presetId)) {
      return false;
    }
    if (presetId === this.battlefieldScalePreset) {
      return true;
    }

    const wasCameraActive = this.isCohesionCategoryActive('camera');
    this.battlefieldScalePreset = presetId;
    const isCameraActive = this.isCohesionCategoryActive('camera');
    this.applyActiveBattlefieldScaleMetrics();

    if (!wasCameraActive && isCameraActive) {
      const baselineDefaultZoom =
        BATTLEFIELD_SCALE_PRESETS.extra_compact_112.defaultZoom;
      if (
        Math.abs(this.camTargetZoom - baselineDefaultZoom) < 0.015 ||
        this.camTargetZoom < this.minZoom
      ) {
        this.camZoom = this.defaultZoom;
        this.camTargetZoom = this.defaultZoom;
        this.cameraZoomAutoAppliedByCohesion = true;
      } else {
        this.cameraZoomAutoAppliedByCohesion = false;
      }
    } else if (wasCameraActive && !isCameraActive) {
      const cohesionDefaultZoom =
        EXTRA_COMPACT_COHESION_CONFIG.camera.defaultZoom;
      if (
        this.cameraZoomAutoAppliedByCohesion &&
        Math.abs(this.camTargetZoom - cohesionDefaultZoom) < 0.015
      ) {
        this.camZoom = this.defaultZoom;
        this.camTargetZoom = this.defaultZoom;
      }
      this.cameraZoomAutoAppliedByCohesion = false;
    }

    this.syncAnimState();
    this.refreshCameraFramingAfterScaleChange(true, true);
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  /**
   * Updates the temporary reversible Extra Compact (`112 × 56`) Compact Veyrath height
   * override (`74 | 84 | 92 px`). Applies strictly when `extra_compact_112` is active
   * (never alters `standard_336`, `compact_144`, or Original Veyrath's `98 px` height)
   * and preserves all spatial, rotation, interaction, reachability, and inspection state.
   * When `'current_best_clean'` is active, updates its dedicated height without modifying
   * Existing Veyrath's stored `extraCompactCharHeightPx`.
   */
  public setExtraCompactCharHeight(
    heightPx: ExtraCompactCharHeightOption,
  ): boolean {
    const valid = EXTRA_COMPACT_CHAR_HEIGHT_OPTIONS.some(
      (opt) => opt.heightPx === heightPx,
    );
    if (!valid) {
      return false;
    }
    if (
      this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactVeyrathVariant === 'current_best_clean'
    ) {
      if (heightPx === this.currentBestDisplayHeightPx) {
        return true;
      }
      this.currentBestDisplayHeightPx = heightPx;
      this.applyActiveBattlefieldScaleMetrics();
      this.refreshCameraFramingAfterScaleChange(false, false);
      this.onTelemetryChange?.(this.getTelemetry());
      return true;
    }
    if (heightPx === this.extraCompactCharHeightPx) {
      return true;
    }

    this.extraCompactCharHeightPx = heightPx;
    if (this.battlefieldScalePreset === 'extra_compact_112') {
      this.applyActiveBattlefieldScaleMetrics();
      this.refreshCameraFramingAfterScaleChange(false, false);
    }
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  /**
   * Updates the temporary reversible Extra Compact (`112 × 56`) elevation step override
   * (`61 | 40 | 32 px` with paired `36 | 28 | 24 px` basalt skirt). Applies strictly when
   * `extra_compact_112` is active (never alters `standard_336` or `compact_144`) and
   * preserves all spatial, rotation, interaction, reachability, and inspection state.
   */
  public setExtraCompactElevationStep(
    stepPx: ExtraCompactElevationStepOption,
  ): boolean {
    const valid = EXTRA_COMPACT_ELEVATION_OPTIONS.some(
      (opt) => opt.elevationStepPx === stepPx,
    );
    if (!valid) {
      return false;
    }
    if (stepPx === this.extraCompactElevationStepPx) {
      return true;
    }

    this.extraCompactElevationStepPx = stepPx;
    if (this.battlefieldScalePreset === 'extra_compact_112') {
      this.applyActiveBattlefieldScaleMetrics();
      this.refreshCameraFramingAfterScaleChange(false, false);
    }
    this.onTelemetryChange?.(this.getTelemetry());
    return true;
  }

  private getVeyrathUnitSnapshot(): ActiveBattlefieldUnit {
    const isMoving = this.phase === 'WALKING';
    const occupiedCol = isMoving ? Math.round(this.visualCol) : this.currentCol;
    const occupiedRow = isMoving ? Math.round(this.visualRow) : this.currentRow;
    return {
      id: 'veyrath',
      col: occupiedCol,
      row: occupiedRow,
      visualCol: this.visualCol,
      visualRow: this.visualRow,
      visualElev: this.visualElev,
      visualElevPx: this.visualElev * this.stepH,
      displayHeightPx: this.getActiveDisplayedCharacterHeightPx(),
      facing: this.facing,
    };
  }

  /**
   * Registers a live position provider for a tactical party member so camera rotation
   * and turn-handoff focus automatically track that character when active.
   */
  public registerUnitFocusProvider(
    id: CombatantId,
    provider: () => ActiveBattlefieldUnit,
  ): void {
    this.unitFocusProviders.set(id, provider);
  }

  public unregisterUnitFocusProvider(id: CombatantId): void {
    if (id === 'veyrath') return;
    this.unitFocusProviders.delete(id);
    if (this.activeCharacterId === id) {
      this.setActiveCharacter('veyrath');
    }
  }

  public getActiveCharacterId(): CombatantId {
    return this.activeCharacterId;
  }

  /**
   * Returns the currently active character's live grid coordinates, elevation rise,
   * and silhouette height used as the tactical camera focal point.
   */
  public getActiveUnit(): ActiveBattlefieldUnit {
    const provider = this.unitFocusProviders.get(this.activeCharacterId);
    if (provider) {
      return provider();
    }
    return this.getVeyrathUnitSnapshot();
  }

  /**
   * Passes camera focus & rotation pivot control to another active party member,
   * smoothly panning (or snapping when `options.snap` is true) onto that unit and
   * anchoring all subsequent 90-degree camera rotations around them.
   */
  public setActiveCharacter(
    id: CombatantId,
    options?: {snap?: boolean},
  ): ActiveBattlefieldUnit {
    this.activeCharacterId = id;
    this.isManuallyPanned = false;
    this.zoomAnchorScreenX = null;
    this.zoomAnchorScreenY = null;
    this.updateActiveCameraBounds(this.camZoom);

    const desired = this.getActiveCharacterDesiredCamera(this.camZoom);
    if (options?.snap) {
      this.camX = desired.x;
      this.camY = desired.y;
      this.camTargetX = desired.x;
      this.camTargetY = desired.y;
      this.rotStartOffsetX = 0;
      this.rotStartOffsetY = 0;
    } else {
      this.camTargetX = desired.x;
      this.camTargetY = desired.y;
      if (this.rotAnimActive) {
        const dur = Math.max(0.05, CAMERA_ROTATION_CONFIG.transitionDurationSec);
        const t = Math.max(0, Math.min(1, this.rotAnimElapsed / dur));
        const eased =
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const rem = 1 - eased;
        if (rem >= 0.2) {
          this.rotStartOffsetX = (this.camX - desired.x) / rem;
          this.rotStartOffsetY = (this.camY - desired.y) / rem;
          this.rotTrackActiveUnit = true;
        } else {
          this.rotTrackActiveUnit = false;
          this.rotStartOffsetX = 0;
          this.rotStartOffsetY = 0;
        }
      }
    }
    return this.getActiveUnit();
  }

  public getTileElevation(col: number, row: number): number {
    return (
      this.battlefieldGrid.getElevation(Math.round(col), Math.round(row)) ?? 0
    );
  }

  /**
   * Determines whether a camera-facing edge `edgeIndex` of tile `(col, row)` has an
   * exposed vertical cliff face, and computes its exact visible drop height:
   * - Outer `9×15` arena perimeter edge -> ALWAYS drawn in full (`skirtH + elev * stepH`).
   * - Interior edge where `neighbor.elevation >= tile.elevation` -> 100% occluded behind
   *   the foreground neighbor's solid terrain prism -> returns `null` (culled completely).
   * - Interior edge where `neighbor.elevation < tile.elevation` -> returns only the exposed
   *   drop `(elev - neighborElev) * stepH` plus a 2px subpixel seam tuck hidden safely
   *   behind the foreground neighbor's top diamond.
   */
  private getExposedCliffFaceInfo(
    col: number,
    row: number,
    elev: number,
    edgeIndex: number,
    skirtH: number,
  ): ExposedCliffFaceInfo | null {
    const nb = TILE_EDGE_NEIGHBORS[edgeIndex];
    const nCol = col + nb.dCol;
    const nRow = row + nb.dRow;
    const isPerimeter =
      nCol < 0 || nCol >= this.cols || nRow < 0 || nRow >= this.rows;

    if (isPerimeter) {
      return {
        isPerimeter: true,
        neighborElev: 0,
        dropLevels: elev,
        exposedWallH: skirtH + elev * this.stepH,
        seamTuckPx: 0,
        isFullUnitCliff: false,
      };
    }

    const neighborElev = this.getTileElevation(nCol, nRow);
    if (neighborElev >= elev) {
      return null;
    }

    const dropLevels = elev - neighborElev;
    return {
      isPerimeter: false,
      neighborElev,
      dropLevels,
      exposedWallH: dropLevels * this.stepH,
      seamTuckPx: INTERIOR_CLIFF_SEAM_TUCK_PX,
      isFullUnitCliff: dropLevels >= 2,
    };
  }

  public getSpriteMode(): VeyrathSpriteMode {
    return this.spriteMode;
  }

  /**
   * Switches Veyrath's active visual sprite pipeline in-place between `'glide_2x2'`
   * (Original, default 294 px), `'compact_static'` (Compact 4-direction preview, 240 px),
   * and `'walk_strips_fallback'` without altering tile position, facing, camera rotation,
   * zoom, camera pan coordinates, interaction mode, or `UnitRegistry` state.
   * Verifies both static compact images are loaded before activating `'compact_static'`.
   */
  public setSpriteMode(
    mode: VeyrathSpriteMode,
    assets?: Record<string, SpriteImageSource | null>,
  ): boolean {
    if (assets) {
      this.lastKnownAssets = assets;
    }
    if (mode === 'compact_static') {
      const sourceMap = assets ?? this.lastKnownAssets;
      const frontDims =
        getSpriteSourceDimensions(sourceMap[VEYRATH_COMPACT_FRONT_KEY]) ??
        getSpriteSourceDimensions(sourceMap[VEYRATH_CURRENT_BEST_CLEAN_KEY]);
      const rearDims =
        getSpriteSourceDimensions(sourceMap[VEYRATH_COMPACT_REAR_KEY]) ??
        getSpriteSourceDimensions(sourceMap[VEYRATH_CURRENT_BEST_REAR_KEY]);
      if (!frontDims || !rearDims) {
        return false;
      }
    }
    this.spriteMode = mode;
    this.syncAnimState();
    return true;
  }

  public getFloorSurfaceMode(): FloorSurfaceMode {
    return this.floorSurfaceMode;
  }

  public setFloorSurfaceMode(mode: FloorSurfaceMode): void {
    this.floorSurfaceMode = mode;
  }

  public getWallSurfaceMode(): WallSurfaceMode {
    return this.wallSurfaceMode;
  }

  public setWallSurfaceMode(mode: WallSurfaceMode): void {
    this.wallSurfaceMode = mode;
  }

  public getFloorVariant(col: number, row: number): DualFloorVariant {
    const assign = this.dualFloorAssignments[row]?.[col];
    if (assign) return assign.variant;
    return (col + row) % 2 === 0 ? 'damp_cavern' : 'cavern_tile_2';
  }

  public getTerrainThumbnails(): TerrainThumbnailMap {
    return {...this.terrainThumbnails};
  }

  public setOnTerrainThumbnailsChange(
    cb: ((thumbnails: TerrainThumbnailMap) => void) | null,
  ): void {
    this.onTerrainThumbnailsChange = cb;
    if (cb) {
      cb({...this.terrainThumbnails});
    }
  }

  /**
   * Eagerly prepares loaded floor & wall mip pyramids and bakes their cached 64×64 px
   * inspection thumbnails once on asset load (reusing the exact same prepared canvases).
   */
  public prepareTerrainAssets(
    assets: Record<string, SpriteImageSource | null>,
  ): TerrainThumbnailMap {
    this.lastKnownAssets = assets;
    this.resolvePreparedBasaltWall(assets);
    this.resolvePreparedSteelBlueCliffPyramids(assets);
    this.resolvePreparedDualComparisonTiles(assets);
    this.resolvePreparedExpCavernFloorTile(assets);
    this.resolvePreparedAtlas4TileFloorTextures(assets);
    this.resolvePreparedSteelBlueAtlasFloorTextures(assets);
    this.resolvePreparedSteelBlueBalancedFloorTextures(assets);
    this.resolvePreparedSteelBlueMutedFloorTextures(assets);
    this.resolvePreparedPropAtlas(assets);
    this.resolvePreparedPropAtlasV2(assets);
    this.syncAnimState();
    this.onTelemetryChange?.(this.getTelemetry());
    return this.getTerrainThumbnails();
  }

  private resolvePreparedPropAtlas(
    assets: Record<string, SpriteImageSource | null>,
  ): ExtractedCavernPropAtlas | null {
    const rawImg = assets[CAVERN_PROP_ATLAS_KEY] ?? null;
    if (!(rawImg instanceof HTMLImageElement)) return null;
    if (rawImg !== this.cachedPropAtlasImg) {
      const extracted = extractCavernPropAtlas(rawImg);
      if (extracted) {
        this.cachedPropAtlasImg = rawImg;
        this.preparedPropAtlas = extracted;
      } else {
        return null;
      }
    }
    return this.preparedPropAtlas;
  }

  private resolvePreparedPropAtlasV2(
    assets: Record<string, SpriteImageSource | null>,
  ): ExtractedCavernPropAtlas | null {
    const rawImg = assets[CAVERN_PROP_ATLAS_V2_KEY] ?? null;
    if (!(rawImg instanceof HTMLImageElement)) return null;
    if (rawImg !== this.cachedPropAtlasV2Img) {
      const extracted = extractCavernPropAtlasV2(rawImg);
      if (extracted) {
        this.cachedPropAtlasV2Img = rawImg;
        this.preparedPropAtlasV2 = extracted;
      } else {
        return null;
      }
    }
    return this.preparedPropAtlasV2;
  }

  private setTerrainThumbnail(
    key: TerrainTextureKey,
    dataUrl: string | null,
  ): void {
    if (this.terrainThumbnails[key] === dataUrl) return;
    this.terrainThumbnails = {
      ...this.terrainThumbnails,
      [key]: dataUrl,
    };
    this.onTerrainThumbnailsChange?.({...this.terrainThumbnails});
  }

  private resolvePreparedBasaltWall(
    assets: Record<string, SpriteImageSource | null>,
  ): PreparedWallTexture | null {
    if (this.wallSurfaceMode !== 'ancient_basalt_wall') return null;
    const rawWall = assets[ANCIENT_BASALT_WALL_KEY] ?? null;
    if (!rawWall) return null;
    if (rawWall !== this.cachedWallSourceImg) {
      const prepared = buildPreparedWallTexture(rawWall);
      if (prepared) {
        this.cachedWallSourceImg = rawWall;
        this.preparedBasaltWall = prepared;
        this.setTerrainThumbnail(
          'basalt_cliff',
          buildCachedThumbnailDataUrl(prepared.pyramid, 64),
        );
      } else {
        return null;
      }
    }
    return this.preparedBasaltWall;
  }

  private resolvePreparedSteelBlueCliffPyramids(
    assets: Record<string, SpriteImageSource | null>,
  ): Record<CavernCliffPanelId, PreparedSteelBlueCliffPanel> | null {
    const rawImg = assets[CAVERN_CLIFF_STEEL_BLUE_CURRENT_BEST_KEY] ?? null;
    if (!(rawImg instanceof HTMLImageElement)) return null;
    if (rawImg !== this.cachedSteelBlueCliffImg) {
      const prepared = buildPreparedSteelBlueCliffPyramids(rawImg);
      if (prepared) {
        this.cachedSteelBlueCliffImg = rawImg;
        this.preparedSteelBlueCliffPyramids = prepared;
      } else {
        return null;
      }
    }
    return this.preparedSteelBlueCliffPyramids;
  }

  private resolvePreparedCharcoalCliffPyramids(
    assets: Record<string, SpriteImageSource | null>,
  ): Record<CavernCliffPanelId, PreparedSteelBlueCliffPanel> | null {
    const rawImg = assets[CAVERN_CLIFF_STEEL_BLUE_CURRENT_BEST_KEY] ?? null;
    if (!(rawImg instanceof HTMLImageElement)) return null;
    if (rawImg !== this.cachedCharcoalCliffImg) {
      const prepared = buildPreparedCharcoalCliffPyramids(rawImg);
      if (prepared) {
        this.cachedCharcoalCliffImg = rawImg;
        this.preparedCharcoalCliffPyramids = prepared;
      } else {
        return null;
      }
    }
    return this.preparedCharcoalCliffPyramids;
  }

  private resolvePreparedDualComparisonTiles(
    assets: Record<string, SpriteImageSource | null>,
  ): PreparedDualComparisonTiles | null {
    if (this.floorSurfaceMode !== 'dual_cavern_comparison') return null;
    const rawDamp = assets[DAMP_CAVERN_TILE_KEY] ?? null;
    const rawCavern2 = assets[CAVERN_TILE_2_KEY] ?? null;
    if (!rawDamp || !rawCavern2) return null;

    if (rawDamp !== this.cachedDampFloorImg) {
      const prepared = buildPreparedComparisonTile(
        rawDamp,
        DAMP_CAVERN_TILE_ASSET,
      );
      if (prepared) {
        this.cachedDampFloorImg = rawDamp;
        this.preparedDampFloorTile = prepared;
        this.setTerrainThumbnail(
          'damp_cavern',
          buildCachedThumbnailDataUrl(prepared.pyramid, 64),
        );
      } else {
        return null;
      }
    }

    if (rawCavern2 !== this.cachedCavern2FloorImg) {
      const prepared = buildPreparedComparisonTile(
        rawCavern2,
        CAVERN_TILE_2_ASSET,
      );
      if (prepared) {
        this.cachedCavern2FloorImg = rawCavern2;
        this.preparedCavern2FloorTile = prepared;
        this.setTerrainThumbnail(
          'cavern_tile_2',
          buildCachedThumbnailDataUrl(prepared.pyramid, 64),
        );
      } else {
        return null;
      }
    }

    if (!this.preparedDampFloorTile || !this.preparedCavern2FloorTile) {
      return null;
    }

    return {
      dampTile: this.preparedDampFloorTile,
      cavern2Tile: this.preparedCavern2FloorTile,
    };
  }

  private resolvePreparedExpCavernFloorTile(
    assets: Record<string, SpriteImageSource | null>,
  ): PreparedCavernFloorTile | null {
    const rawImg = assets[CAVERN_FLOOR_PIXEL_DARK_MUTED_1_KEY] ?? null;
    if (!rawImg) return null;
    if (rawImg !== this.cachedExpCavernFloorImg) {
      const prepared = buildPreparedExpCavernFloorTile(rawImg);
      if (prepared) {
        this.cachedExpCavernFloorImg = rawImg;
        this.preparedExpCavernFloorTile = prepared;
      } else {
        return null;
      }
    }
    return this.preparedExpCavernFloorTile;
  }

  private resolvePreparedAtlas4TileFloorTextures(
    assets: Record<string, SpriteImageSource | null>,
  ): Record<FourTileAtlasVariantId, PreparedCavernFloorTile> | null {
    const rawImg = assets[CAVERN_FLOOR_ATLAS_4TILE_KEY] ?? null;
    if (!rawImg) return null;
    if (rawImg !== this.cachedAtlas4TileImg) {
      const prepared = buildPreparedAtlas4TileFloorTextures(rawImg);
      if (prepared) {
        this.cachedAtlas4TileImg = rawImg;
        this.preparedAtlas4TilePyramids = prepared;
        if (this.atlas4TileDistribution.size === 0) {
          this.atlas4TileDistribution = buildFourTileAtlasDistribution(
            this.battlefieldGrid,
          );
        }
      } else {
        return null;
      }
    }
    return this.preparedAtlas4TilePyramids;
  }

  private resolvePreparedSteelBlueAtlasFloorTextures(
    assets: Record<string, SpriteImageSource | null>,
  ): Record<FourTileAtlasVariantId, PreparedCavernFloorTile> | null {
    const rawImg = assets[STEEL_BLUE_CAVERN_ATLAS_KEY] ?? null;
    if (!rawImg) return null;
    if (rawImg !== this.cachedSteelBlueAtlasImg) {
      const prepared = buildPreparedSteelBlueAtlasFloorTextures(rawImg);
      if (prepared) {
        this.cachedSteelBlueAtlasImg = rawImg;
        this.preparedSteelBlueAtlasPyramids = prepared;
        if (this.steelBlueAtlasDistribution.size === 0) {
          this.steelBlueAtlasDistribution = buildSteelBlueAtlasDistribution(
            this.battlefieldGrid,
          );
        }
      } else {
        return null;
      }
    }
    return this.preparedSteelBlueAtlasPyramids;
  }

  private resolvePreparedSteelBlueBalancedFloorTextures(
    assets: Record<string, SpriteImageSource | null>,
  ): Record<FourTileAtlasVariantId, PreparedCavernFloorTile> | null {
    const rawImg = assets[STEEL_BLUE_CAVERN_ATLAS_KEY] ?? null;
    if (!rawImg) return null;
    if (rawImg !== this.cachedSteelBlueBalancedImg) {
      const prepared = buildPreparedSteelBlueBalancedFloorTextures(rawImg);
      if (prepared) {
        this.cachedSteelBlueBalancedImg = rawImg;
        this.preparedSteelBlueBalancedPyramids = prepared;
        if (this.steelBlueAtlasDistribution.size === 0) {
          this.steelBlueAtlasDistribution = buildSteelBlueAtlasDistribution(
            this.battlefieldGrid,
          );
        }
      } else {
        return null;
      }
    }
    return this.preparedSteelBlueBalancedPyramids;
  }

  private resolvePreparedSteelBlueMutedFloorTextures(
    assets: Record<string, SpriteImageSource | null>,
  ): Record<FourTileAtlasVariantId, PreparedCavernFloorTile> | null {
    const rawImg = assets[STEEL_BLUE_CAVERN_ATLAS_KEY] ?? null;
    if (!rawImg) return null;
    if (rawImg !== this.cachedSteelBlueMutedImg) {
      const prepared = buildPreparedSteelBlueMutedFloorTextures(rawImg);
      if (prepared) {
        this.cachedSteelBlueMutedImg = rawImg;
        this.preparedSteelBlueMutedPyramids = prepared;
        if (this.steelBlueAtlasDistribution.size === 0) {
          this.steelBlueAtlasDistribution = buildSteelBlueAtlasDistribution(
            this.battlefieldGrid,
          );
        }
      } else {
        return null;
      }
    }
    return this.preparedSteelBlueMutedPyramids;
  }

  private resolvePreparedFloorTilePotentialPyramids(
    assets: Record<string, SpriteImageSource | null>,
  ): Record<FourTileAtlasVariantId, TextureMipPyramid> | null {
    const rawImg = assets[FLOOR_TILE_POTENTIAL_KEY] ?? null;
    if (!(rawImg instanceof HTMLImageElement)) return null;
    if (rawImg !== this.cachedFloorTilePotentialImg) {
      const prepared = buildPreparedFloorTilePotentialPyramids(rawImg);
      if (prepared) {
        this.cachedFloorTilePotentialImg = rawImg;
        this.preparedFloorTilePotentialPyramids = prepared;
        if (this.steelBlueAtlasDistribution.size === 0) {
          this.steelBlueAtlasDistribution = buildSteelBlueAtlasDistribution(
            this.battlefieldGrid,
          );
        }
      } else {
        return null;
      }
    }
    return this.preparedFloorTilePotentialPyramids;
  }

  private resolvePreparedCharcoalSteelBlueFloorTextures(
    assets: Record<string, SpriteImageSource | null>,
  ): Record<FourTileAtlasVariantId, PreparedCavernFloorTile> | null {
    const rawImg = assets[STEEL_BLUE_CAVERN_ATLAS_KEY] ?? null;
    if (!rawImg) return null;
    if (rawImg !== this.cachedCharcoalSteelBlueImg) {
      const prepared = buildPreparedCharcoalSteelBlueFloorTextures(rawImg);
      if (prepared) {
        this.cachedCharcoalSteelBlueImg = rawImg;
        this.preparedCharcoalSteelBluePyramids = prepared;
        if (this.steelBlueAtlasDistribution.size === 0) {
          this.steelBlueAtlasDistribution = buildSteelBlueAtlasDistribution(
            this.battlefieldGrid,
          );
        }
      } else {
        return null;
      }
    }
    return this.preparedCharcoalSteelBluePyramids;
  }

  private resolvePreparedCharcoalFloorTilePotentialPyramids(
    assets: Record<string, SpriteImageSource | null>,
  ): Record<FourTileAtlasVariantId, TextureMipPyramid> | null {
    const rawImg = assets[FLOOR_TILE_POTENTIAL_KEY] ?? null;
    if (!(rawImg instanceof HTMLImageElement)) return null;
    if (rawImg !== this.cachedCharcoalFloorTilePotentialImg) {
      const prepared = buildPreparedCharcoalFloorTilePotentialPyramids(rawImg);
      if (prepared) {
        this.cachedCharcoalFloorTilePotentialImg = rawImg;
        this.preparedCharcoalFloorTilePotentialPyramids = prepared;
        if (this.steelBlueAtlasDistribution.size === 0) {
          this.steelBlueAtlasDistribution = buildSteelBlueAtlasDistribution(
            this.battlefieldGrid,
          );
        }
      } else {
        return null;
      }
    }
    return this.preparedCharcoalFloorTilePotentialPyramids;
  }

  private resolvePreparedWeatheredSlabs(
    assets: Record<string, SpriteImageSource | null>,
    allowAsFallback = false,
  ): PreparedWeatheredBasaltSlabs | null {
    if (
      this.floorSurfaceMode !== 'cavern_tile_weathered' &&
      !allowAsFallback
    ) {
      return null;
    }
    const rawImg = assets[CAVERN_FLOOR_TILE_KEY] ?? null;
    if (!rawImg) return null;
    if (rawImg !== this.cachedWeatheredSourceImg) {
      const prepared = buildPreparedWeatheredBasaltSlabs(rawImg);
      if (prepared) {
        this.cachedWeatheredSourceImg = rawImg;
        this.preparedWeatheredSlabs = prepared;
      } else {
        return null;
      }
    }
    return this.preparedWeatheredSlabs;
  }

  private resolvePreparedCavernFloorTile(
    assets: Record<string, SpriteImageSource | null>,
  ): PreparedCavernFloorTile | null {
    if (this.floorSurfaceMode !== 'cavern_tile_smooth') return null;
    const rawImg = assets[CAVERN_FLOOR_TILE_KEY] ?? null;
    if (!rawImg) return null;
    if (rawImg !== this.cachedFloorSourceImg) {
      const prepared = buildPreparedCavernFloorTile(rawImg);
      if (prepared) {
        this.cachedFloorSourceImg = rawImg;
        this.preparedCavernFloorTile = prepared;
      } else {
        return null;
      }
    }
    return this.preparedCavernFloorTile;
  }

  public getPixelsPerHeightUnit(): number {
    return this.pixelsPerHeightUnit;
  }

  public getCombatantDisplayHeight(
    combatantId: CombatantId = 'veyrath',
  ): number {
    if (combatantId === 'veyrath') {
      return this.getActiveDisplayedCharacterHeightPx();
    }
    return getCombatantDisplayHeight(combatantId, this.tileH);
  }

  public getVeyrathDisplayHeight(): number {
    return this.getActiveDisplayedCharacterHeightPx();
  }

  private syncRotationTrig(): void {
    if (!this.rotAnimActive) {
      switch (this.cameraRotationStep) {
        case 0:
          this.rotCos = 1;
          this.rotSin = 0;
          break;
        case 1:
          this.rotCos = 0;
          this.rotSin = 1;
          break;
        case 2:
          this.rotCos = -1;
          this.rotSin = 0;
          break;
        case 3:
          this.rotCos = 0;
          this.rotSin = -1;
          break;
      }
      return;
    }
    this.rotCos = Math.cos(this.cameraAngleRad);
    this.rotSin = Math.sin(this.cameraAngleRad);
  }

  public getCameraRotationStep(): CameraRotationStep {
    return this.cameraRotationStep;
  }

  public getCameraRotationDeg(): 0 | 90 | 180 | 270 {
    return (this.cameraRotationStep * 90) as 0 | 90 | 180 | 270;
  }

  public setCameraRotationStep(step: CameraRotationStep): CameraRotationStep {
    if (this.isCameraLocked) {
      return this.cameraRotationStep;
    }
    if (step === this.cameraRotationStep && !this.rotAnimActive) {
      if (this.isManuallyPanned) {
        this.recenterCamera();
      }
      return this.cameraRotationStep;
    }

    // Re-engage active-character tracking on rotate and capture any pre-rotation
    // camera offset (e.g. if the player had manually drag-panned away) so the 350ms
    // eased rotation smoothly centers onto the active character with zero camera pop,
    // and keeps them locked visually centered throughout the entire orbit when already centered.
    const currentFocus = this.getActiveCharacterFocusWorld(this.camZoom);
    this.rotStartOffsetX = this.camX - currentFocus.x;
    this.rotStartOffsetY = this.camY - currentFocus.y;
    this.rotTrackActiveUnit = true;
    this.isManuallyPanned = false;
    this.zoomAnchorScreenX = null;
    this.zoomAnchorScreenY = null;

    const targetRad = step * (Math.PI / 2);
    const delta = shortestAngleDelta(this.cameraAngleRad, targetRad);
    this.cameraRotationStep = step;
    this.rotAnimActive = true;
    this.rotAnimStartRad = this.cameraAngleRad;
    this.rotAnimTargetRad = this.cameraAngleRad + delta;
    this.rotAnimElapsed = 0;
    this.hoveredTile = null;
    this.previewPath = [];
    return this.cameraRotationStep;
  }

  public rotateCameraClockwise(): CameraRotationStep {
    const next = ((this.cameraRotationStep + 1) % 4) as CameraRotationStep;
    return this.setCameraRotationStep(next);
  }

  public rotateCameraCounterClockwise(): CameraRotationStep {
    const next = ((this.cameraRotationStep + 3) % 4) as CameraRotationStep;
    return this.setCameraRotationStep(next);
  }

  public resetCameraRotation(): CameraRotationStep {
    return this.setCameraRotationStep(0);
  }

  private getScreenDiagonalFacing(worldFacing: IsoFacing): ScreenDiagonalFacing {
    const vec = WORLD_FACING_VECTORS[worldFacing];
    const rotVx = vec.dc * this.rotCos - vec.dr * this.rotSin;
    const rotVy = vec.dc * this.rotSin + vec.dr * this.rotCos;
    const screenVx = (rotVx - rotVy) * (this.tileW / 2);
    const screenVy = (rotVx + rotVy) * (this.tileH / 2);
    if (screenVy < 0) {
      return screenVx >= 0 ? 'UP_RIGHT' : 'UP_LEFT';
    }
    return screenVx < 0 ? 'DOWN_LEFT' : 'DOWN_RIGHT';
  }

  public getVeyrathRenderMetrics(
    frameAspectRatio?: number,
  ): CombatantRenderMetrics {
    const screenDir = this.getScreenDiagonalFacing(this.facing);
    const rearFacing = isScreenRearFacing(screenDir);
    if (this.spriteMode === 'compact_static') {
      const useCleanedFront =
        !rearFacing && this.isCleanedCurrentBestActive();
      const useCurrentBestRear =
        rearFacing && this.isCurrentBestRearActive();
      const activeSpec = rearFacing
        ? VEYRATH_COMPACT_REAR_ACTIVE
        : VEYRATH_COMPACT_FRONT_ACTIVE;
      const cleanedDims = useCleanedFront
        ? getSpriteSourceDimensions(
            this.lastKnownAssets[VEYRATH_CURRENT_BEST_CLEAN_KEY],
          )
        : null;
      const currentBestRearDims = useCurrentBestRear
        ? getSpriteSourceDimensions(
            this.lastKnownAssets[VEYRATH_CURRENT_BEST_REAR_KEY],
          )
        : null;
      const defaultAspect = useCleanedFront
        ? cleanedDims
          ? cleanedDims.width / cleanedDims.height
          : VEYRATH_CURRENT_BEST_ASSET.width / VEYRATH_CURRENT_BEST_ASSET.height
        : useCurrentBestRear
          ? currentBestRearDims
            ? currentBestRearDims.width / currentBestRearDims.height
            : VEYRATH_CURRENT_BEST_REAR_ASSET.width /
              VEYRATH_CURRENT_BEST_REAR_ASSET.height
          : rearFacing
            ? getConfig('assetVeyrathCompactRearAspectRatio')
            : getConfig('assetVeyrathCompactFrontAspectRatio');
      const safeAspect =
        frameAspectRatio !== undefined &&
        Number.isFinite(frameAspectRatio) &&
        frameAspectRatio > 0
          ? frameAspectRatio
          : defaultAspect;
      const targetHeightPx = this.compactDisplayHeightPx;
      const visibleFraction =
        useCleanedFront || useCurrentBestRear
          ? 1.0
          : Math.max(0.25, Math.min(1, activeSpec.visibleHeightFraction));
      const displayHeight = Math.max(
        32,
        Math.round(targetHeightPx / visibleFraction),
      );
      const displayWidth = Math.max(16, Math.round(displayHeight * safeAspect));
      const safeTileW = Math.max(1, this.tileW);
      const safeTileH = Math.max(1, this.tileH);
      const shadowRx = Math.max(
        4,
        Math.round(
          safeTileW *
            this.compactShadowWidthRatio *
            VEYRATH_COMPACT_SHADOW_SCALE,
        ),
      );
      const shadowRy = Math.max(2, Math.round(shadowRx * (safeTileH / safeTileW)));

      return {
        combatantId: 'veyrath',
        heightTileRatio: displayHeight / safeTileH,
        displayHeight,
        displayWidth,
        widthTileRatio: displayWidth / safeTileW,
        visibleWidthPx: displayWidth,
        visibleWidthTileRatio: displayWidth / safeTileW,
        shadowRx,
        shadowRy,
        anchorX: useCleanedFront
          ? this.currentBestAnchor.x
          : useCurrentBestRear
            ? VEYRATH_CURRENT_BEST_REAR_ANCHOR.x
            : activeSpec.anchor.x,
        anchorY: useCleanedFront
          ? this.currentBestAnchor.y
          : useCurrentBestRear
            ? VEYRATH_CURRENT_BEST_REAR_ANCHOR.y
            : activeSpec.anchor.y,
      };
    }

    const defaultAspect =
      this.spriteMode === 'glide_2x2'
        ? getConfig('assetVeyrathGlideFrameAspectRatio')
        : rearFacing
          ? getConfig('assetVeyrathNorthFrameAspectRatio')
          : getConfig('assetVeyrathFrameAspectRatio');
    const safeAspect =
      frameAspectRatio !== undefined &&
      Number.isFinite(frameAspectRatio) &&
      frameAspectRatio > 0
        ? frameAspectRatio
        : defaultAspect;
    const baseMetrics = getCombatantRenderMetrics(
      'veyrath',
      this.tileW,
      this.tileH,
      safeAspect,
    );
    const displayHeight = Math.max(32, Math.round(this.originalDisplayHeightPx));
    const displayWidth = Math.max(16, Math.round(displayHeight * safeAspect));
    const safeTileW = Math.max(1, this.tileW);
    const safeTileH = Math.max(1, this.tileH);
    const profile = COMBATANT_SCALE_CONFIG.veyrath;
    const visibleWidthPx = Math.round(
      displayWidth * profile.visibleWidthFraction,
    );
    const shadowRx = Math.max(4, Math.round(safeTileW * this.shadowWidthRatio));
    const shadowRy = Math.max(2, Math.round(shadowRx * (safeTileH / safeTileW)));

    return {
      ...baseMetrics,
      heightTileRatio: displayHeight / safeTileH,
      displayHeight,
      displayWidth,
      widthTileRatio: displayWidth / safeTileW,
      visibleWidthPx,
      visibleWidthTileRatio: visibleWidthPx / safeTileW,
      shadowRx,
      shadowRy,
    };
  }

  private setPoseAndSync(pose: VeyrathPose): void {
    this.currentPose = pose;
    this.syncAnimState();
  }

  private syncAnimState(): void {
    const screenDir = this.getScreenDiagonalFacing(this.facing);
    const rearFacing = isScreenRearFacing(screenDir);
    const useCleanedFront =
      !rearFacing && this.isCleanedCurrentBestActive();
    const useCurrentBestRear =
      rearFacing && this.isCurrentBestRearActive();
    const action = useCleanedFront
      ? 'COMPACT_FRONT_CURRENT_BEST'
      : useCurrentBestRear
        ? 'COMPACT_REAR_CURRENT_BEST'
        : resolveVeyrathActionForScreenDir(
            this.currentPose,
            screenDir,
            this.spriteMode,
          );
    if (this.animState.currentAction !== action) {
      this.animState = {currentAction: action, currentFrame: 0, timer: 0};
    }
  }

  private clampZoomValue(z: number): number {
    if (!Number.isFinite(z)) return this.defaultZoom;
    return Math.max(this.minZoom, Math.min(this.maxZoom, z));
  }

  private computeWorldFramingExtents(
    skirtH: number,
    maxTileElevation = 0,
  ): void {
    // Keep camera framing extents locked to the active preset's combatant envelope so
    // toggling visual preview modes never alters pan bounds while scaling cleanly per preset.
    const tileScale = this.getTileScale();
    const frontMetrics = getCombatantRenderMetrics(
      'veyrath',
      this.tileW,
      this.tileH,
      getConfig('assetVeyrathFrameAspectRatio'),
    );
    const northMetrics = getCombatantRenderMetrics(
      'veyrath',
      this.tileW,
      this.tileH,
      getConfig('assetVeyrathNorthFrameAspectRatio'),
    );
    const spriteH = Math.max(
      this.originalDisplayHeightPx,
      this.compactDisplayHeightPx,
      frontMetrics.displayHeight,
      northMetrics.displayHeight,
    );
    const spriteW = Math.max(
      frontMetrics.displayWidth,
      northMetrics.displayWidth,
      Math.round(
        this.compactDisplayHeightPx *
          getConfig('assetVeyrathCompactRearAspectRatio'),
      ),
    );
    const anchorY = frontMetrics.anchorY;
    const headAboveFoot = Math.ceil(spriteH * anchorY) + Math.round(16 * tileScale);
    const maxRisePx = maxTileElevation * this.stepH;

    // Dynamically project all 4 outer corners of the 9×15 arena through the active
    // cameraAngleRad so framing bounds remain exact across 0°, 90°, 180°, 270° and transitions
    const corners = [
      this.gridToWorld(-0.5, -0.5, 0),
      this.gridToWorld(this.cols - 0.5, -0.5, 0),
      this.gridToWorld(this.cols - 0.5, this.rows - 0.5, 0),
      this.gridToWorld(-0.5, this.rows - 0.5, 0),
    ];
    let worldMinX = Infinity;
    let worldMaxX = -Infinity;
    let worldMinY = Infinity;
    let worldMaxY = -Infinity;
    for (const pt of corners) {
      if (pt.x < worldMinX) worldMinX = pt.x;
      if (pt.x > worldMaxX) worldMaxX = pt.x;
      if (pt.y < worldMinY) worldMinY = pt.y;
      if (pt.y > worldMaxY) worldMaxY = pt.y;
    }
    worldMinY -= maxRisePx;
    worldMaxY += skirtH;

    // Dynamic framing margins scaled proportionally by `tileScale` (exact at 1.0 for 336×168)
    const padX = Math.max(
      Math.round(56 * this.scaleFactor),
      Math.ceil(spriteW * 0.75) + Math.round(48 * tileScale),
    );
    const padTop = Math.max(
      Math.round(125 * this.scaleFactor) +
        Math.max(0, maxRisePx - Math.round(104 * tileScale)),
      headAboveFoot + Math.round(maxRisePx * 0.65) + Math.round(120 * tileScale),
    );
    const padBottom = Math.max(
      Math.round(52 * this.scaleFactor),
      Math.round(160 * tileScale),
    );

    this.framedMinX = worldMinX - padX;
    this.framedMaxX = worldMaxX + padX;
    this.framedMinY = worldMinY - padTop;
    this.framedMaxY = worldMaxY + padBottom;

    // Exact projected world extents of every walkable tile (including corners and
    // elevated Level 2 plateaus) at the active cameraAngleRad so edge/corner characters
    // can stay cleanly centered at every zoom level (0.40×–1.60×) and every orientation.
    let wMinX = Infinity;
    let wMaxX = -Infinity;
    let wMinY = Infinity;
    let wMaxY = -Infinity;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const elev = this.getTileElevation(c, r);
        const pt = this.gridToWorld(c, r, elev);
        if (pt.x < wMinX) wMinX = pt.x;
        if (pt.x > wMaxX) wMaxX = pt.x;
        if (pt.y < wMinY) wMinY = pt.y;
        if (pt.y > wMaxY) wMaxY = pt.y;
      }
    }
    this.walkableMinX = Number.isFinite(wMinX) ? wMinX : 0;
    this.walkableMaxX = Number.isFinite(wMaxX) ? wMaxX : 0;
    this.walkableMinY = Number.isFinite(wMinY) ? wMinY : 0;
    this.walkableMaxY = Number.isFinite(wMaxY) ? wMaxY : 0;
  }

  /**
   * Computes comfortable vertical framing bias so the active character's full silhouette
   * sits optically centered between the top and bottom HUD margins across all zoom levels.
   */
  private getFocusVerticalBias(
    zoom = this.camZoom,
    displayHeightPx = this.getActiveDisplayedCharacterHeightPx(),
  ): number {
    const zoomOverOne = Math.max(0, zoom - 1);
    return Math.round(displayHeightPx * (0.33 + zoomOverOne * 0.21));
  }

  /**
   * Computes camera clamp bounds directly around the projected walkable tile bounds
   * so EVERY walkable tile on the 9×15 battlefield (including extreme North row 0,
   * extreme South row 14, and Level 2 plateaus) can remain cleanly centered in the viewport
   * at every preset zoom level and every rotation angle (`0°`, `90°`, `180°`, `270°`
   * + orbit frames), while preventing manual drag-panning far off into empty void.
   */
  private getCameraBoundsForZoom(zoom: number): {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } {
    const verticalBias = this.getFocusVerticalBias(zoom);
    const skirtH = this.skirtH;
    const panPadX = Math.round(this.tileW * 0.35);
    const panPadTop = Math.round(this.tileH * 0.45);
    const panPadBot = Math.round(this.tileH * 0.55 + skirtH * 0.4);

    const minX = this.walkableMinX - panPadX;
    const maxX = this.walkableMaxX + panPadX;
    const minY = this.walkableMinY - verticalBias - panPadTop;
    const maxY = Math.max(
      this.walkableMaxY - verticalBias + panPadBot,
      this.walkableMaxY + Math.round(this.tileH * 0.25),
    );

    return {minX, maxX, minY, maxY};
  }

  private updateActiveCameraBounds(zoom = this.camZoom): void {
    const b = this.getCameraBoundsForZoom(zoom);
    this.camMinX = b.minX;
    this.camMaxX = b.maxX;
    this.camMinY = b.minY;
    this.camMaxY = b.maxY;
  }

  private clampCamera(
    x: number,
    y: number,
    zoom = this.camZoom,
  ): {x: number; y: number} {
    const b =
      zoom === this.camZoom
        ? {
            minX: this.camMinX,
            maxX: this.camMaxX,
            minY: this.camMinY,
            maxY: this.camMaxY,
          }
        : this.getCameraBoundsForZoom(zoom);
    return {
      x: Math.max(b.minX, Math.min(b.maxX, x)),
      y: Math.max(b.minY, Math.min(b.maxY, y)),
    };
  }

  /**
   * Computes the active character's exact projected world-space camera focal point
   * `(focusWorldX, focusWorldY)` at the current animated `cameraAngleRad`, including
   * their live elevation rise (`visualElevPx`) and vertical HUD framing offset.
   */
  public getActiveCharacterFocusWorld(zoom = this.camZoom): {
    x: number;
    y: number;
  } {
    const unit = this.getActiveUnit();
    const footWorld = this.gridToWorld(
      unit.visualCol,
      unit.visualRow,
      unit.visualElev,
    );
    const verticalBias = this.getFocusVerticalBias(zoom, unit.displayHeightPx);
    return {
      x: footWorld.x,
      y: footWorld.y - verticalBias,
    };
  }

  private getActiveCharacterDesiredCamera(zoom = this.camZoom): {
    x: number;
    y: number;
  } {
    const focus = this.getActiveCharacterFocusWorld(zoom);
    return this.clampCamera(focus.x, focus.y, zoom);
  }

  private snapCameraToActiveCharacter(): void {
    this.updateActiveCameraBounds(this.camZoom);
    const desired = this.getActiveCharacterDesiredCamera(this.camZoom);
    this.camX = desired.x;
    this.camY = desired.y;
    this.camTargetX = desired.x;
    this.camTargetY = desired.y;
    this.isManuallyPanned = false;
  }

  private shouldLockCameraForMode(mode: VeyrathInteractionMode): boolean {
    return (
      mode === 'centering' ||
      mode === 'action_menu' ||
      mode === 'ability_menu' ||
      mode === 'item_menu' ||
      mode === 'wait_confirm' ||
      mode === 'moving'
    );
  }

  public getIsCameraLocked(): boolean {
    return this.isCameraLocked;
  }

  public getInteractionMode(): VeyrathInteractionMode {
    return this.interactionMode;
  }

  public recenterCamera(): void {
    if (this.isCameraLocked) return;
    this.isManuallyPanned = false;
    this.zoomAnchorScreenX = null;
    this.zoomAnchorScreenY = null;
    const desired = this.getActiveCharacterDesiredCamera(this.camTargetZoom);
    this.camTargetX = desired.x;
    this.camTargetY = desired.y;
  }

  public panByScreenDelta(dx: number, dy: number): void {
    if (this.isCameraLocked) return;
    this.isManuallyPanned = true;
    this.rotTrackActiveUnit = false;
    this.rotStartOffsetX = 0;
    this.rotStartOffsetY = 0;
    if (dx !== 0 || dy !== 0) {
      this.cameraMotionSettleSec = 0.12;
    }
    const safeZoom = Math.max(0.05, this.camZoom);
    // Scale screen pan delta by 1 / zoom for exact 1:1 finger-to-tile tracking at every zoom level
    const next = this.clampCamera(
      this.camX - dx / safeZoom,
      this.camY - dy / safeZoom,
      this.camZoom,
    );
    this.camX = next.x;
    this.camY = next.y;
    this.camTargetX = next.x;
    this.camTargetY = next.y;
  }

  /**
   * Begins a two-finger midpoint-anchored pinch zoom gesture.
   * Returns the initial zoom and world point directly beneath the finger midpoint.
   */
  public beginPinchZoom(
    midScreenX: number,
    midScreenY: number,
  ): {startZoom: number; anchorWorld: {x: number; y: number}} {
    if (this.isCameraLocked) {
      return {
        startZoom: this.camZoom,
        anchorWorld: this.screenToWorld(midScreenX, midScreenY),
      };
    }
    this.isPinching = true;
    this.cameraZoomAutoAppliedByCohesion = false;
    this.isManuallyPanned = true;
    this.rotTrackActiveUnit = false;
    this.rotStartOffsetX = 0;
    this.rotStartOffsetY = 0;
    this.camTargetZoom = this.camZoom;
    this.zoomAnchorScreenX = null;
    this.zoomAnchorScreenY = null;
    this.camTargetX = this.camX;
    this.camTargetY = this.camY;
    return {
      startZoom: this.camZoom,
      anchorWorld: this.screenToWorld(midScreenX, midScreenY),
    };
  }

  /**
   * Continuously updates camera zoom and position during a two-finger pinch so
   * `anchorWorld` remains visually pinned directly beneath `(midScreenX, midScreenY)`.
   */
  public applyPinchZoom(
    nextZoom: number,
    anchorWorldX: number,
    anchorWorldY: number,
    midScreenX: number,
    midScreenY: number,
  ): void {
    if (this.isCameraLocked) return;
    this.cameraZoomAutoAppliedByCohesion = false;
    this.cameraMotionSettleSec = 0.12;
    const clampedZoom = this.clampZoomValue(nextZoom);
    this.camZoom = clampedZoom;
    this.camTargetZoom = clampedZoom;
    this.updateActiveCameraBounds(clampedZoom);

    const desiredCamX =
      anchorWorldX - (midScreenX - this.viewCenterX) / clampedZoom;
    const desiredCamY =
      anchorWorldY - (midScreenY - this.viewCenterY) / clampedZoom;
    const clamped = this.clampCamera(desiredCamX, desiredCamY, clampedZoom);

    this.camX = clamped.x;
    this.camY = clamped.y;
    this.camTargetX = clamped.x;
    this.camTargetY = clamped.y;
  }

  public endPinchZoom(): void {
    if (this.isPinching) {
      this.cameraMotionSettleSec = Math.max(this.cameraMotionSettleSec, 0.12);
    }
    this.isPinching = false;
  }

  /**
   * Smoothly steps zoom by `delta` (e.g. +0.20 / -0.20), anchored around the viewport center.
   */
  public stepZoomBy(delta: number): number {
    if (this.isCameraLocked) return this.camZoom;
    this.isPinching = false;
    this.cameraZoomAutoAppliedByCohesion = false;
    const rawNext = Math.round((this.camTargetZoom + delta) * 100) / 100;
    const nextZoom = this.clampZoomValue(rawNext);
    this.camTargetZoom = nextZoom;
    this.zoomAnchorScreenX = this.canvasW * 0.5;
    this.zoomAnchorScreenY = this.canvasH * 0.5;
    return nextZoom;
  }

  /**
   * Cursor-anchored desktop mouse-wheel zoom with smooth interpolation.
   */
  public zoomByWheel(
    direction: 1 | -1,
    screenX: number,
    screenY: number,
  ): number {
    if (this.isCameraLocked) return this.camZoom;
    this.isPinching = false;
    this.cameraZoomAutoAppliedByCohesion = false;
    this.isManuallyPanned = true;
    const factor =
      direction > 0
        ? CAMERA_ZOOM_CONFIG.wheelStepFactor
        : 1 / CAMERA_ZOOM_CONFIG.wheelStepFactor;
    const nextZoom = this.clampZoomValue(this.camTargetZoom * factor);
    this.camTargetZoom = nextZoom;
    this.zoomAnchorScreenX = screenX;
    this.zoomAnchorScreenY = screenY;
    return nextZoom;
  }

  /**
   * Smoothly returns zoom to active default zoom and re-centers / resumes smooth framing.
   */
  public resetZoomAndRecenter(): void {
    if (this.isCameraLocked) return;
    this.isPinching = false;
    this.cameraZoomAutoAppliedByCohesion = false;
    this.camTargetZoom = this.defaultZoom;
    this.zoomAnchorScreenX = null;
    this.zoomAnchorScreenY = null;
    this.isManuallyPanned = false;
    const desired = this.getActiveCharacterDesiredCamera(this.defaultZoom);
    this.camTargetX = desired.x;
    this.camTargetY = desired.y;
  }

  public getCameraZoom(): number {
    return this.camZoom;
  }

  public getTargetZoom(): number {
    return this.camTargetZoom;
  }

  public getZoomBounds(): {min: number; default: number; max: number} {
    return {
      min: this.minZoom,
      default: this.defaultZoom,
      max: this.maxZoom,
    };
  }

  public getIsManuallyPanned(): boolean {
    return this.isManuallyPanned;
  }

  private initProceduralCavernDetails(canvasW: number, canvasH: number): void {
    const rand = seededRandom(42719);
    const makeTileDetail = (rng: () => number): TileMicroDetail => {
      const shadeDelta = (rng() - 0.5) * 6;
      const crackA: [number, number, number, number] | null =
        rng() < 0.55
          ? [
              (rng() - 0.5) * 0.55,
              (rng() - 0.5) * 0.45,
              (rng() - 0.5) * 0.55,
              (rng() - 0.5) * 0.45,
            ]
          : null;
      const crackB: [number, number, number, number] | null =
        rng() < 0.3
          ? [
              (rng() - 0.5) * 0.5,
              (rng() - 0.5) * 0.4,
              (rng() - 0.5) * 0.5,
              (rng() - 0.5) * 0.4,
            ]
          : null;
      const vein: [number, number, number, number] | null =
        rng() < 0.24
          ? [
              (rng() - 0.5) * 0.48,
              (rng() - 0.5) * 0.36,
              (rng() - 0.5) * 0.48,
              (rng() - 0.5) * 0.36,
            ]
          : null;
      const specks: Array<{dx: number; dy: number; r: number; teal: boolean}> =
        [];
      const speckCount = 2 + Math.floor(rng() * 3);
      for (let i = 0; i < speckCount; i++) {
        specks.push({
          dx: (rng() - 0.5) * 0.52,
          dy: (rng() - 0.5) * 0.42,
          r: 1 + (rng() > 0.7 ? 1 : 0),
          teal: rng() < 0.22,
        });
      }
      return {shadeDelta, crackA, crackB, vein, specks};
    };

    const detailsGrid: Array<Array<TileMicroDetail | null>> = Array.from(
      {length: this.rows},
      () => new Array<TileMicroDetail | null>(this.cols).fill(null),
    );
    const hasRotatedPrev =
      this.cols >= PREV_GRID_ROWS &&
      this.rows >= PREV_GRID_COLS + REORIENT_NORTH_ROWS;

    if (hasRotatedPrev) {
      // Reproduce previous 12×9 procedural micro-details and rotate 90° CW into row ∈ [2..13]
      const prevDetails: Array<Array<TileMicroDetail | null>> = Array.from(
        {length: PREV_GRID_ROWS},
        () => new Array<TileMicroDetail | null>(PREV_GRID_COLS).fill(null),
      );
      for (let oldR = 0; oldR < ORIGINAL_GRID_ROWS; oldR++) {
        const prevR = oldR + EXPANSION_NORTH_ROWS;
        for (let oldC = 0; oldC < ORIGINAL_GRID_COLS; oldC++) {
          prevDetails[prevR][oldC] = makeTileDetail(rand);
        }
      }
      const prevExtRand = seededRandom(42719 ^ 0x9e3779b9);
      for (let r = 0; r < PREV_GRID_ROWS; r++) {
        for (let c = 0; c < PREV_GRID_COLS; c++) {
          if (prevDetails[r][c] === null) {
            prevDetails[r][c] = makeTileDetail(prevExtRand);
          }
        }
      }
      for (let oldR = 0; oldR < PREV_GRID_ROWS; oldR++) {
        const newC = PREV_GRID_ROWS - 1 - oldR;
        for (let oldC = 0; oldC < PREV_GRID_COLS; oldC++) {
          const newR = oldC + REORIENT_NORTH_ROWS;
          detailsGrid[newR][newC] = prevDetails[oldR][oldC];
        }
      }
      const ext9x15Rand = seededRandom(42719 ^ 0x517cc1b7);
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (detailsGrid[r][c] === null) {
            detailsGrid[r][c] = makeTileDetail(ext9x15Rand);
          }
        }
      }
    } else {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          detailsGrid[r][c] = makeTileDetail(rand);
        }
      }
    }
    this.tileDetails = detailsGrid as TileMicroDetail[][];

    // Deterministic anti-clumping variant assignment per (col, row) across the 8 weathered
    // basalt slab variants, preserving rotated 12×9 tiles cleanly at row ∈ [2..13].
    const variantCount = WEATHERED_SLAB_SPECS.length;
    const varGrid: Array<
      Array<{variantIndex: number; uvRot: 0 | 1 | 2 | 3} | null>
    > = Array.from({length: this.rows}, () =>
      new Array<{variantIndex: number; uvRot: 0 | 1 | 2 | 3} | null>(
        this.cols,
      ).fill(null),
    );

    const pickWeatheredVariant = (
      c: number,
      origR: number,
      orthNeighbors: ReadonlyArray<{variantIndex: number} | null>,
      diagNeighbors: ReadonlyArray<{variantIndex: number} | null>,
    ): {variantIndex: number; uvRot: 0 | 1 | 2 | 3} => {
      const hash =
        (((c + 1) * 73856093) ^ ((origR + 1) * 19349663) ^ 0x5bd1e995) >>> 0;
      const startIdx = hash % variantCount;
      let chosen = startIdx;
      let bestScore = -Infinity;
      for (let step = 0; step < variantCount; step++) {
        const idx = (startIdx + step) % variantCount;
        const spec = WEATHERED_SLAB_SPECS[idx];
        let penalty = 0;
        for (const nb of orthNeighbors) {
          if (!nb) continue;
          if (nb.variantIndex === idx) penalty += 100;
          if (
            WEATHERED_SLAB_SPECS[nb.variantIndex].toneBucket === spec.toneBucket
          ) {
            penalty += 14;
          }
        }
        for (const nb of diagNeighbors) {
          if (nb && nb.variantIndex === idx) penalty += 27;
        }
        const score = -penalty - step * 0.1;
        if (score > bestScore) {
          bestScore = score;
          chosen = idx;
        }
      }
      const uvRot = (((hash >>> 4) + c * 3 + origR) & 3) as 0 | 1 | 2 | 3;
      return {variantIndex: chosen, uvRot};
    };

    if (hasRotatedPrev) {
      const prevVarGrid: Array<
        Array<{variantIndex: number; uvRot: 0 | 1 | 2 | 3} | null>
      > = Array.from({length: PREV_GRID_ROWS}, () =>
        new Array<{variantIndex: number; uvRot: 0 | 1 | 2 | 3} | null>(
          PREV_GRID_COLS,
        ).fill(null),
      );
      for (let oldR = 0; oldR < ORIGINAL_GRID_ROWS; oldR++) {
        const prevR = oldR + EXPANSION_NORTH_ROWS;
        for (let oldC = 0; oldC < ORIGINAL_GRID_COLS; oldC++) {
          prevVarGrid[prevR][oldC] = pickWeatheredVariant(
            oldC,
            oldR,
            [
              oldC > 0 ? prevVarGrid[prevR][oldC - 1] : null,
              oldR > 0 ? prevVarGrid[prevR - 1][oldC] : null,
            ],
            [
              oldR > 0 && oldC > 0 ? prevVarGrid[prevR - 1][oldC - 1] : null,
              oldR > 0 && oldC + 1 < ORIGINAL_GRID_COLS
                ? prevVarGrid[prevR - 1][oldC + 1]
                : null,
            ],
          );
        }
      }
      for (let r = 0; r < PREV_GRID_ROWS; r++) {
        for (let c = 0; c < PREV_GRID_COLS; c++) {
          if (prevVarGrid[r][c] !== null) continue;
          prevVarGrid[r][c] = pickWeatheredVariant(
            c,
            r - EXPANSION_NORTH_ROWS,
            [
              c > 0 ? prevVarGrid[r][c - 1] : null,
              c + 1 < PREV_GRID_COLS ? prevVarGrid[r][c + 1] : null,
              r > 0 ? prevVarGrid[r - 1][c] : null,
              r + 1 < PREV_GRID_ROWS ? prevVarGrid[r + 1][c] : null,
            ],
            [
              r > 0 && c > 0 ? prevVarGrid[r - 1][c - 1] : null,
              r > 0 && c + 1 < PREV_GRID_COLS ? prevVarGrid[r - 1][c + 1] : null,
              r + 1 < PREV_GRID_ROWS && c > 0 ? prevVarGrid[r + 1][c - 1] : null,
              r + 1 < PREV_GRID_ROWS && c + 1 < PREV_GRID_COLS
                ? prevVarGrid[r + 1][c + 1]
                : null,
            ],
          );
        }
      }
      for (let oldR = 0; oldR < PREV_GRID_ROWS; oldR++) {
        const newC = PREV_GRID_ROWS - 1 - oldR;
        for (let oldC = 0; oldC < PREV_GRID_COLS; oldC++) {
          const newR = oldC + REORIENT_NORTH_ROWS;
          const prevCell = prevVarGrid[oldR][oldC]!;
          varGrid[newR][newC] = {
            variantIndex: prevCell.variantIndex,
            uvRot: ((prevCell.uvRot + 1) & 3) as 0 | 1 | 2 | 3,
          };
        }
      }
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (varGrid[r][c] !== null) continue;
          varGrid[r][c] = pickWeatheredVariant(
            c,
            r,
            [
              c > 0 ? varGrid[r][c - 1] : null,
              c + 1 < this.cols ? varGrid[r][c + 1] : null,
              r > 0 ? varGrid[r - 1][c] : null,
              r + 1 < this.rows ? varGrid[r + 1][c] : null,
            ],
            [
              r > 0 && c > 0 ? varGrid[r - 1][c - 1] : null,
              r > 0 && c + 1 < this.cols ? varGrid[r - 1][c + 1] : null,
              r + 1 < this.rows && c > 0 ? varGrid[r + 1][c - 1] : null,
              r + 1 < this.rows && c + 1 < this.cols
                ? varGrid[r + 1][c + 1]
                : null,
            ],
          );
        }
      }
    } else {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          varGrid[r][c] = pickWeatheredVariant(
            c,
            r,
            [
              c > 0 ? varGrid[r][c - 1] : null,
              r > 0 ? varGrid[r - 1][c] : null,
            ],
            [
              r > 0 && c > 0 ? varGrid[r - 1][c - 1] : null,
              r > 0 && c + 1 < this.cols ? varGrid[r - 1][c + 1] : null,
            ],
          );
        }
      }
    }
    this.tileVariantAssignments = varGrid as Array<
      Array<{variantIndex: number; uvRot: 0 | 1 | 2 | 3}>
    >;

    // Renderer-local dual floor texture variants & deterministic UV rotations derived
    // directly from the authoritative BattlefieldGrid's terrainId values.
    this.dualFloorAssignments = buildDualFloorAssignmentsFromGrid(
      this.battlefieldGrid,
    );

    // Deterministic weighted geological distribution for the temporary 4-tile atlas experiment
    this.atlas4TileDistribution = buildFourTileAtlasDistribution(
      this.battlefieldGrid,
    );

    // Deterministic exact-quota geological distribution for the temporary Steel-Blue Cavern Atlas experiment
    this.steelBlueAtlasDistribution = buildSteelBlueAtlasDistribution(
      this.battlefieldGrid,
    );

    this.ambientMotes = [];
    for (let i = 0; i < 24; i++) {
      this.ambientMotes.push({
        x: rand() * canvasW,
        y: rand() * canvasH,
        vx: (rand() - 0.5) * 6,
        vy: -4 - rand() * 8,
        size: rand() > 0.65 ? 3 : 2,
        alpha: 0.08 + rand() * 0.16,
        phase: rand() * Math.PI * 2,
      });
    }
  }

  private getRotatedGrid(col: number, row: number): {rotX: number; rotY: number} {
    const dx = col - this.centerCol;
    const dy = row - this.centerRow;
    return {
      rotX: dx * this.rotCos - dy * this.rotSin,
      rotY: dx * this.rotSin + dy * this.rotCos,
    };
  }

  private getRotatedDepth(col: number, row: number): number {
    const {rotX, rotY} = this.getRotatedGrid(col, row);
    return rotX + rotY;
  }

  public gridToWorld(
    col: number,
    row: number,
    elevation = 0,
  ): {x: number; y: number} {
    const {rotX, rotY} = this.getRotatedGrid(col, row);
    return {
      x: (rotX - rotY) * (this.tileW / 2),
      y: (rotX + rotY) * (this.tileH / 2) - elevation * this.stepH,
    };
  }

  public worldToScreen(wx: number, wy: number): {x: number; y: number} {
    return {
      x: (wx - this.camX) * this.camZoom + this.viewCenterX,
      y: (wy - this.camY) * this.camZoom + this.viewCenterY,
    };
  }

  public screenToWorld(px: number, py: number): {x: number; y: number} {
    const safeZoom = Math.max(0.05, this.camZoom);
    return {
      x: (px - this.viewCenterX) / safeZoom + this.camX,
      y: (py - this.viewCenterY) / safeZoom + this.camY,
    };
  }

  public gridToScreen(
    col: number,
    row: number,
    elevation = 0,
  ): {x: number; y: number} {
    const w = this.gridToWorld(col, row, elevation);
    return this.worldToScreen(w.x, w.y);
  }

  /**
   * Front-to-back rotated, elevation-aware battlefield picker accounting for camera
   * rotation, camera offset, pure camera zoom, active elevation offsets, and visible
   * camera-facing vertical basalt cliff faces.
   * - Returns a structured `'floor'` result with exact texture-derived label
   *   (`'Damp Cavern Floor'` | `'Cavern Floor'`) and actual logical elevation (`0.0` / `0.5` / `1.0`).
   * - Returns a structured `'cliff'` result (`'Basalt Cliff'`) when hitting any visible
   *   vertical cliff face (both exposed interior drops and outer perimeter cliffs),
   *   preserving strict front-to-back occlusion so pointers over cliffs never pass
   *   through to select hidden lower terrain behind them.
   */
  public pickBattlefieldAt(
    px: number,
    py: number,
    hitTolerance = 1.02,
  ): BattlefieldPickResult | null {
    const halfW = this.tileW / 2;
    const halfH = this.tileH / 2;
    const worldPt = this.screenToWorld(px, py);
    const cos = this.rotCos;
    const sin = this.rotSin;
    const halfTol = 0.5 * hitTolerance;

    // Sort all tiles in reverse rotated depth order (front-to-back)
    const tiles: Array<{
      col: number;
      row: number;
      depthKey: number;
      rotScreenX: number;
      elev: number;
    }> = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const {rotX, rotY} = this.getRotatedGrid(c, r);
        tiles.push({
          col: c,
          row: r,
          depthKey: Math.round((rotX + rotY) * 1000) / 1000,
          rotScreenX: rotX - rotY,
          elev: this.getTileElevation(c, r),
        });
      }
    }
    tiles.sort(
      (a, b) =>
        b.depthKey - a.depthKey ||
        b.elev - a.elev ||
        b.rotScreenX - a.rotScreenX,
    );

    const axisColX = (cos - sin) * halfW;
    const axisColY = (cos + sin) * halfH;
    const axisRowX = (-sin - cos) * halfW;
    const axisRowY = (-sin + cos) * halfH;
    const skirtH = this.skirtH;

    // Process tiles grouped by exact rotated depthKey (front-to-back):
    // test top diamond faces at a depth slice before testing front cliff walls at that slice.
    let idx = 0;
    while (idx < tiles.length) {
      const sliceDepth = tiles[idx].depthKey;
      let endIdx = idx + 1;
      while (endIdx < tiles.length && tiles[endIdx].depthKey === sliceDepth) {
        endIdx++;
      }

      // 1. Top diamond faces in this rotated depth slice
      for (let i = idx; i < endIdx; i++) {
        const tile = tiles[i];
        const center = this.gridToWorld(tile.col, tile.row, tile.elev);
        const dxW = worldPt.x - center.x;
        const dyW = worldPt.y - center.y;
        const rX = 0.5 * (dyW / halfH + dxW / halfW);
        const rY = 0.5 * (dyW / halfH - dxW / halfW);
        const localCol = rX * cos + rY * sin;
        const localRow = -rX * sin + rY * cos;
        if (Math.max(Math.abs(localCol), Math.abs(localRow)) <= halfTol) {
          const variant = this.getFloorVariant(tile.col, tile.row);
          const logicalElev = levelToTerrainHeight(tile.elev);
          return {
            kind: 'floor',
            col: tile.col,
            row: tile.row,
            variant,
            textureKey: variant,
            label:
              variant === 'damp_cavern' ? 'Damp Cavern Floor' : 'Cavern Floor',
            elevation: logicalElev,
            elevationLabel: formatTerrainHeight(logicalElev),
          };
        }
      }

      // 2. Camera-facing visible vertical basalt cliff faces in this rotated depth slice
      // Uses the identical exposed-cliff visibility helper as rendering so hidden interior
      // cliff faces (`neighbor.elevation >= tile.elevation`) are skipped cleanly while
      // visible cliffs both identify themselves and occlude hidden lower terrain behind them.
      for (let i = idx; i < endIdx; i++) {
        const tile = tiles[i];
        const center = this.gridToWorld(tile.col, tile.row, tile.elev);

        for (let k = 0; k < 4; k++) {
          const cCurr = TILE_CORNER_OFFSETS[k];
          const cNext = TILE_CORNER_OFFSETS[(k + 1) % 4];
          const vCurrX = center.x + cCurr.dc * axisColX + cCurr.dr * axisRowX;
          const vCurrY = center.y + cCurr.dc * axisColY + cCurr.dr * axisRowY;
          const vNextX = center.x + cNext.dc * axisColX + cNext.dr * axisRowX;
          const vNextY = center.y + cNext.dc * axisColY + cNext.dr * axisRowY;

          // Front-facing edge iff vNext.x < vCurr.x
          if (vNextX >= vCurrX - 0.5) continue;

          const cliffInfo = this.getExposedCliffFaceInfo(
            tile.col,
            tile.row,
            tile.elev,
            k,
            skirtH,
          );
          if (!cliffInfo) continue;

          if (worldPt.x >= vNextX && worldPt.x <= vCurrX) {
            const spanX = Math.max(0.001, vCurrX - vNextX);
            const u = (worldPt.x - vNextX) / spanX;
            const topY = vNextY + (vCurrY - vNextY) * u;
            const botY = topY + cliffInfo.exposedWallH + cliffInfo.seamTuckPx;
            if (worldPt.y >= topY && worldPt.y <= botY) {
              const logicalElev = levelToTerrainHeight(tile.elev);
              return {
                kind: 'cliff',
                col: tile.col,
                row: tile.row,
                edgeIndex: k,
                textureKey: 'basalt_cliff',
                label: 'Basalt Cliff',
                elevation: logicalElev,
                elevationLabel: formatTerrainHeight(logicalElev),
              };
            }
          }
        }
      }

      idx = endIdx;
    }
    return null;
  }

  /**
   * Floor-only wrapper around `pickBattlefieldAt`: returns `{col, row}` strictly for
   * walkable floor diamonds and `null` when hitting a vertical cliff face or off-grid void,
   * keeping Move targeting and hover strictly cliff-occluded.
   */
  public screenToGrid(
    px: number,
    py: number,
    hitTolerance = 1.02,
  ): GridCoord | null {
    const hit = this.pickBattlefieldAt(px, py, hitTolerance);
    return hit && hit.kind === 'floor' ? {col: hit.col, row: hit.row} : null;
  }

  public getInspectedTarget(): InspectedBattlefieldTarget | null {
    return this.inspectedTarget;
  }

  /**
   * Clears passive terrain/cliff inspection cleanly without disturbing camera lock,
   * pan, zoom, rotation, or active unit state. Returns true if an inspection was active.
   */
  public clearInspectedTarget(): boolean {
    if (this.inspectedTarget === null) return false;
    this.inspectedTarget = null;
    gameAudio.playCrispClick();
    return true;
  }

  public getStartCoord(): GridCoord {
    return {col: this.initialStartCol, row: this.initialStartRow};
  }

  private resetBattlefieldSpatialState(): void {
    this.currentCol = this.initialStartCol;
    this.currentRow = this.initialStartRow;
    this.visualCol = this.initialStartCol;
    this.visualRow = this.initialStartRow;
    this.visualElev = this.getTileElevation(
      this.initialStartCol,
      this.initialStartRow,
    );
    this.glideLiftBlend = 0;
    this.facing = 'SOUTH';
    this.preWaitFacing = 'SOUTH';
    this.phase = 'IDLE';
    this.activePath = [];
    this.pathSegmentIndex = 0;
    this.segmentProgress = 0;
    this.stepParity = 0;
    this.lastStepSlot = -1;
    this.stepCount = 0;
    this.dustParticles = [];
    this.stepRings = [];
    this.phaseShimmer = 0;
    this.interactionMode = 'idle';
    this.isCameraLocked = false;
    this.hasCompletedInitialCentering = false;
    this.postCenterMode = 'action_menu';
    this.clearMoveSelectionState();
    this.hoveredTile = null;
    this.isVeyrathHovered = false;
    this.selectedAbilityId = null;
    this.inspectedTarget = null;
    this.centerAnimElapsed = 0;
    this.cameraMotionSettleSec = 0;
    this.isPinching = false;
    this.camZoom = this.defaultZoom;
    this.camTargetZoom = this.defaultZoom;
    this.cameraZoomAutoAppliedByCohesion = this.isCohesionCategoryActive('camera');
    this.zoomAnchorScreenX = null;
    this.zoomAnchorScreenY = null;
    this.setPoseAndSync('IDLE');
    this.snapCameraToActiveCharacter();
  }

  public resetBattlefield(): void {
    this.initializeUnitRegistry();
    this.resetBattlefieldSpatialState();
    this.unitStateRevision += 1;
  }

  // --------------------------------------------------------------------------
  // Authoritative Unit Stat & Runtime Vitals Facade (Stage 1, Tier 1.4)
  // Exposes strictly read-only frozen snapshots & controlled ID-parameterized
  // runtime mutations routed through the private `UnitRegistry`.
  // --------------------------------------------------------------------------

  public getActiveUnitState(): ResolvedUnitState | null {
    return this.getUnitState(this.getActiveUnit().id);
  }

  public getUnitState(instanceId: string): ResolvedUnitState | null {
    return this.unitRegistry.has(instanceId)
      ? this.unitRegistry.resolveUnit(instanceId)
      : null;
  }

  public listUnitStates(): readonly ResolvedUnitState[] {
    return this.unitRegistry.list();
  }

  public hasUnit(instanceId: string): boolean {
    return this.unitRegistry.has(instanceId);
  }

  public hasUnitResource(
    instanceId: string,
    resource: ResourceType,
  ): boolean {
    return this.unitRegistry.hasResource(instanceId, resource);
  }

  public registerUnit(instance: CharacterInstance): ResolvedUnitState {
    const state = this.unitRegistry.register(instance);
    this.unitStateRevision += 1;
    return state;
  }

  public removeUnit(instanceId: string): boolean {
    const removed = this.unitRegistry.remove(instanceId);
    if (removed) {
      this.unitStateRevision += 1;
    }
    return removed;
  }

  public updateUnitInstance(
    instanceId: string,
    updater: CharacterInstanceUpdater,
  ): ResolvedUnitState {
    const state = this.unitRegistry.updateInstance(instanceId, updater);
    this.unitStateRevision += 1;
    this.syncMoveSelectionIfActive(instanceId);
    return state;
  }

  public setUnitHp(instanceId: string, value: number): ResolvedUnitState {
    const before = this.unitRegistry.has(instanceId)
      ? this.unitRegistry.resolveUnit(instanceId).vitals.currentHp
      : undefined;
    const after = this.unitRegistry.setCurrentHp(instanceId, value);
    if (after.vitals.currentHp !== before) {
      this.unitStateRevision += 1;
    }
    return after;
  }

  public adjustUnitHp(instanceId: string, delta: number): ResolvedUnitState {
    const before = this.unitRegistry.has(instanceId)
      ? this.unitRegistry.resolveUnit(instanceId).vitals.currentHp
      : undefined;
    const after = this.unitRegistry.adjustCurrentHp(instanceId, delta);
    if (after.vitals.currentHp !== before) {
      this.unitStateRevision += 1;
    }
    return after;
  }

  public setUnitResource(
    instanceId: string,
    resource: ResourceType,
    value: number,
  ): ResolvedUnitState {
    const before = this.unitRegistry.has(instanceId)
      ? this.unitRegistry.resolveUnit(instanceId).vitals.currentResources[
          resource
        ]
      : undefined;
    const after = this.unitRegistry.setCurrentResource(
      instanceId,
      resource,
      value,
    );
    if (after.vitals.currentResources[resource] !== before) {
      this.unitStateRevision += 1;
    }
    return after;
  }

  public adjustUnitResource(
    instanceId: string,
    resource: ResourceType,
    delta: number,
  ): ResolvedUnitState {
    const before = this.unitRegistry.has(instanceId)
      ? this.unitRegistry.resolveUnit(instanceId).vitals.currentResources[
          resource
        ]
      : undefined;
    const after = this.unitRegistry.adjustCurrentResource(
      instanceId,
      resource,
      delta,
    );
    if (after.vitals.currentResources[resource] !== before) {
      this.unitStateRevision += 1;
    }
    return after;
  }

  public trySpendUnitResource(
    instanceId: string,
    resource: ResourceType,
    cost: number,
  ): ResourceSpendResult {
    const beforeCurrent = this.unitRegistry.has(instanceId)
      ? this.unitRegistry.resolveUnit(instanceId).vitals.currentResources[
          resource
        ]
      : undefined;
    const result = this.unitRegistry.trySpendResource(
      instanceId,
      resource,
      cost,
    );
    if (result.ok) {
      const afterCurrent = result.vitals.currentResources[resource];
      if (afterCurrent !== beforeCurrent) {
        this.unitStateRevision += 1;
      }
    }
    return result;
  }

  /**
   * Computes Veyrath's live visible sprite bounding box in logical canvas coordinates
   * (`0..1280`, `0..720`), compensating for the 2×2 glide sheet's inter-cell transparent
   * whitespace so both tap hit-testing and character-anchored floating HUD placement
   * align tightly with Veyrath's actual rendered silhouette at every zoom & rotation.
   */
  public getVeyrathScreenBounds(): VeyrathScreenBounds {
    const metrics = this.getVeyrathRenderMetrics();
    const hoverOffsetPx = this.getCurrentHoverOffsetPx();
    const footWorld = this.gridToWorld(
      this.visualCol,
      this.visualRow,
      this.visualElev,
    );
    const visH = metrics.displayHeight;
    let worldLeft: number;
    let worldRight: number;
    let worldTop: number;
    let worldBottom: number;

    if (this.spriteMode === 'compact_static') {
      const screenDir = this.getScreenDiagonalFacing(this.facing);
      const mirrored = isScreenMirrored(screenDir, this.spriteMode);
      const visW = metrics.displayWidth;
      const leftExtent = mirrored
        ? visW * (1 - metrics.anchorX)
        : visW * metrics.anchorX;
      const rightExtent = visW - leftExtent;
      worldLeft = footWorld.x - leftExtent;
      worldRight = footWorld.x + rightExtent;
      worldTop = footWorld.y - hoverOffsetPx - visH * metrics.anchorY;
      worldBottom = footWorld.y - hoverOffsetPx + visH * (1 - metrics.anchorY);
    } else {
      const visW =
        this.spriteMode === 'glide_2x2'
          ? Math.round(metrics.displayHeight * 0.5)
          : metrics.visibleWidthPx;
      worldLeft = footWorld.x - visW * 0.5;
      worldRight = footWorld.x + visW * 0.5;
      worldTop = footWorld.y - hoverOffsetPx - visH;
      worldBottom = footWorld.y - hoverOffsetPx;
    }

    const footScreen = this.worldToScreen(footWorld.x, footWorld.y);
    const tl = this.worldToScreen(worldLeft, worldTop);
    const br = this.worldToScreen(worldRight, worldBottom);

    return {
      footX: footScreen.x,
      footY: footScreen.y,
      spriteLeft: tl.x,
      spriteRight: br.x,
      spriteTop: tl.y,
      spriteBottom: br.y,
      spriteMidY: tl.y + (br.y - tl.y) * 0.48,
      canvasWidth: this.canvasW,
      canvasHeight: this.canvasH,
    };
  }

  /**
   * Tests whether a canvas logical coordinate `(px, py)` hits Veyrath via EITHER:
   * 1. His live screen-space sprite bounding box (respecting foreground cliff/monolith
   *    occlusion matching painter's order across all 4 camera orientations & movement), OR
   * 2. His occupied diamond tile `(currentCol, currentRow)` through the cliff-occluded picker.
   */
  public hitTestVeyrath(
    px: number,
    py: number,
    isTouchInput = false,
  ): boolean {
    const bounds = this.getVeyrathScreenBounds();
    const tileScale = this.getTileScale();
    const padX = isTouchInput
      ? Math.max(8, Math.round(26 * tileScale))
      : Math.max(4, Math.round(16 * tileScale));
    const padY = isTouchInput
      ? Math.max(8, Math.round(24 * tileScale))
      : Math.max(4, Math.round(14 * tileScale));
    const rawW = bounds.spriteRight - bounds.spriteLeft;
    const rawH = bounds.spriteBottom - bounds.spriteTop;
    // Scale minimum hit box proportionally so compact tiles are never swallowed while remaining tappable
    const minHitW = isTouchInput
      ? Math.max(36, Math.round(96 * tileScale))
      : Math.max(24, Math.round(64 * tileScale));
    const minHitH = isTouchInput
      ? Math.max(44, Math.round(116 * tileScale))
      : Math.max(32, Math.round(84 * tileScale));
    const extraW = Math.max(padX * 2, minHitW - rawW) * 0.5;
    const extraH = Math.max(padY * 2, minHitH - rawH) * 0.5;

    const inSpriteBox =
      px >= bounds.spriteLeft - extraW &&
      px <= bounds.spriteRight + extraW &&
      py >= bounds.spriteTop - extraH &&
      py <= bounds.spriteBottom + extraH * 0.7;

    const occupiedCol =
      this.phase === 'WALKING' ? Math.round(this.visualCol) : this.currentCol;
    const occupiedRow =
      this.phase === 'WALKING' ? Math.round(this.visualRow) : this.currentRow;

    if (inSpriteBox) {
      const frontHit = this.pickBattlefieldAt(px, py, 1.0);
      if (frontHit !== null) {
        const quantizeDepth = (d: number) => Math.round(d * 1000) / 1000;
        const {bodyDepth, segFrom, segTo} = this.computeVeyrathRenderDepths();
        const bodyDepthKey = quantizeDepth(bodyDepth);

        const isVeyrathTile =
          (frontHit.col === occupiedCol && frontHit.row === occupiedRow) ||
          (segFrom !== null &&
            frontHit.col === segFrom.col &&
            frontHit.row === segFrom.row) ||
          (segTo !== null &&
            frontHit.col === segTo.col &&
            frontHit.row === segTo.row);

        if (!isVeyrathTile) {
          const hitDepthKey = quantizeDepth(
            this.getRotatedDepth(frontHit.col, frontHit.row),
          );
          const occludedByForegroundDepth = hitDepthKey > bodyDepthKey;
          const occludedBySameDepthMonolith =
            !this.rotAnimActive &&
            hitDepthKey === bodyDepthKey &&
            this.getTileElevation(frontHit.col, frontHit.row) >
              Math.floor(this.visualElev + 0.35);

          if (occludedByForegroundDepth || occludedBySameDepthMonolith) {
            return false;
          }
        }
      }
      return true;
    }

    const pickedTile = this.screenToGrid(px, py, isTouchInput ? 1.08 : 1.02);
    if (!pickedTile) return false;
    return pickedTile.col === occupiedCol && pickedTile.row === occupiedRow;
  }

  /**
   * Starts a smooth cubic ease-out camera centering transition onto Veyrath using the
   * current `cameraAngleRad` and `cameraZoom` (preserving any player rotation/zoom)
   * and transitions into `returnMode` once centered.
   */
  private beginCameraCentering(
    returnMode: VeyrathInteractionMode,
    isInitialSelection: boolean,
  ): void {
    // Preserve current cameraZoom with zero abrupt jump
    this.isPinching = false;
    this.camTargetZoom = this.camZoom;
    this.zoomAnchorScreenX = null;
    this.zoomAnchorScreenY = null;

    this.updateActiveCameraBounds(this.camZoom);
    const target = this.getActiveCharacterDesiredCamera(this.camZoom);
    const screenDistPx = Math.hypot(
      (target.x - this.camX) * this.camZoom,
      (target.y - this.camY) * this.camZoom,
    );

    if (isInitialSelection) {
      this.hasCompletedInitialCentering = false;
    }
    this.postCenterMode = returnMode;
    this.interactionMode = 'centering';
    this.isCameraLocked = true;
    this.isManuallyPanned = false;
    this.clearMoveSelectionState();
    this.selectedAbilityId = null;
    this.hoveredTile = null;

    this.centerAnimStartX = this.camX;
    this.centerAnimStartY = this.camY;
    this.centerAnimTargetX = target.x;
    this.centerAnimTargetY = target.y;
    this.centerAnimElapsed = 0;
    this.centerAnimDuration =
      !this.rotAnimActive &&
      screenDistPx < CAMERA_CENTERING_CONFIG.alreadyCenteredThresholdPx
        ? CAMERA_CENTERING_CONFIG.quickSettleSec
        : CAMERA_CENTERING_CONFIG.durationSec;
  }

  /**
   * Selects Veyrath, immediately locks manual camera controls, and begins the smooth
   * cubic ease-out centering transition onto Veyrath's active focal anchor before
   * revealing both HUDs simultaneously on settle.
   */
  public selectVeyrath(): void {
    if (this.interactionMode !== 'idle') return;

    // Immediately clear any passive terrain/cliff inspection when selecting Veyrath
    this.inspectedTarget = null;
    this.beginCameraCentering('action_menu', true);

    this.stepRings.push({
      col: this.currentCol,
      row: this.currentRow,
      elev: this.getTileElevation(this.currentCol, this.currentRow),
      age: 0,
      ttl: 0.45,
      color: THEME.jade,
      maxRx: Math.round(34 * this.scaleFactor),
    });
    gameAudio.playConfirmSelect();
  }

  /**
   * Explicitly deselects Veyrath, dismisses both HUDs, clears any active highlights,
   * and releases the camera lock cleanly.
   */
  public deselectVeyrath(): void {
    if (this.interactionMode === 'idle') return;
    if (this.interactionMode === 'wait_confirm') {
      this.facing = this.preWaitFacing;
      this.syncAnimState();
    }
    this.interactionMode = 'idle';
    this.isCameraLocked = false;
    this.hasCompletedInitialCentering = false;
    this.postCenterMode = 'action_menu';
    this.clearMoveSelectionState();
    this.selectedAbilityId = null;
    this.hoveredTile = null;
    // Explicit two-tap rule: deselecting Veyrath never immediately inspects the tapped tile/cliff
    this.inspectedTarget = null;
    // Keep camera calmly at its current coordinates with zero snap or drift
    this.camTargetX = this.camX;
    this.camTargetY = this.camY;
    this.isManuallyPanned = false;
    gameAudio.playCrispClick();
  }

  public enterMoveMode(): void {
    if (this.interactionMode !== 'action_menu') return;
    this.activeReachability = this.computeActiveUnitReachability();
    this.selectedAbilityId = null;
    this.interactionMode = 'move_select';
    this.refreshPreviewPathFromHover();
    // Unlock full pan, zoom & 90° camera rotation for battlefield inspection
    this.isCameraLocked = this.shouldLockCameraForMode(this.interactionMode);
    this.camTargetX = this.camX;
    this.camTargetY = this.camY;
    gameAudio.playCrispClick();
  }

  public enterAttackMode(): void {
    if (this.interactionMode !== 'action_menu') return;
    this.clearMoveSelectionState();
    this.selectedAbilityId = null;
    this.interactionMode = 'attack_select';
    // Unlock full pan, zoom & 90° camera rotation for battlefield inspection
    this.isCameraLocked = this.shouldLockCameraForMode(this.interactionMode);
    this.camTargetX = this.camX;
    this.camTargetY = this.camY;
    gameAudio.playCrispClick();
  }

  public enterAbilityMenu(): void {
    if (this.interactionMode !== 'action_menu') return;
    this.clearMoveSelectionState();
    this.selectedAbilityId = null;
    this.interactionMode = 'ability_menu';
    this.isCameraLocked = this.shouldLockCameraForMode(this.interactionMode);
    gameAudio.playCrispClick();
  }

  public selectAbility(abilityId: VeyrathAbilityId): void {
    if (this.interactionMode !== 'ability_menu') return;
    this.selectedAbilityId = abilityId;
    this.interactionMode = 'ability_target';
    // Unlock full pan, zoom & 90° camera rotation for battlefield inspection
    this.isCameraLocked = this.shouldLockCameraForMode(this.interactionMode);
    this.camTargetX = this.camX;
    this.camTargetY = this.camY;
    gameAudio.playConfirmSelect();
  }

  public enterItemMenu(): void {
    if (this.interactionMode !== 'action_menu') return;
    this.clearMoveSelectionState();
    this.selectedAbilityId = null;
    this.interactionMode = 'item_menu';
    this.isCameraLocked = this.shouldLockCameraForMode(this.interactionMode);
    gameAudio.playCrispClick();
  }

  public enterItemTargetMode(): void {
    if (this.interactionMode !== 'item_menu') return;
    this.clearMoveSelectionState();
    this.selectedAbilityId = null;
    this.interactionMode = 'item_target';
    this.isCameraLocked = this.shouldLockCameraForMode(this.interactionMode);
    this.camTargetX = this.camX;
    this.camTargetY = this.camY;
    gameAudio.playConfirmSelect();
  }

  public enterWaitMode(): void {
    if (this.interactionMode !== 'action_menu') return;
    this.clearMoveSelectionState();
    this.selectedAbilityId = null;
    this.preWaitFacing = this.facing;
    this.interactionMode = 'wait_confirm';
    this.isCameraLocked = this.shouldLockCameraForMode(this.interactionMode);
    gameAudio.playCrispClick();
  }

  public setPreviewFacing(facing: IsoFacing): void {
    if (this.interactionMode !== 'wait_confirm') return;
    this.facing = facing;
    this.syncAnimState();
    gameAudio.playCrispClick();
  }

  /**
   * Explicitly completes Wait: keeps Veyrath's chosen cardinal facing, dismisses
   * both HUDs, and unlocks the camera.
   */
  public confirmWait(): void {
    if (this.interactionMode !== 'wait_confirm') return;
    this.interactionMode = 'idle';
    this.isCameraLocked = false;
    this.hasCompletedInitialCentering = false;
    this.postCenterMode = 'action_menu';
    this.clearMoveSelectionState();
    this.selectedAbilityId = null;
    this.camTargetX = this.camX;
    this.camTargetY = this.camY;
    this.isManuallyPanned = false;
    this.stepRings.push({
      col: this.currentCol,
      row: this.currentRow,
      elev: this.getTileElevation(this.currentCol, this.currentRow),
      age: 0,
      ttl: 0.36,
      color: THEME.bronze,
      maxRx: Math.round(28 * this.scaleFactor),
    });
    gameAudio.playConfirmSelect();
  }

  /**
   * Cancels the current action or sub-menu step:
   * - From unlocked targeting (`move_select`, `attack_select`, `ability_target`, `item_target`):
   *   immediately re-locks camera, clears targeting highlights, keeps Character Status HUD
   *   continuously visible, smoothly recenters on Veyrath (~260ms cubic ease-out preserving
   *   current angle & zoom), and restores the floating Combat Action HUD once centered.
   * - From locked floating sub-menus (`ability_menu`, `item_menu`, `wait_confirm`):
   *   returns directly to `action_menu` (restoring prior facing on `wait_confirm` cancel).
   * - From `action_menu` / `centering` -> explicitly deselects Veyrath and unlocks camera.
   */
  public cancelCurrentAction(): boolean {
    switch (this.interactionMode) {
      case 'idle':
        return false;
      case 'moving':
        return true;
      case 'centering':
      case 'action_menu':
        this.deselectVeyrath();
        return true;
      case 'move_select':
      case 'attack_select':
        this.beginCameraCentering('action_menu', false);
        gameAudio.playCrispClick();
        return true;
      case 'ability_target':
        this.beginCameraCentering('ability_menu', false);
        gameAudio.playCrispClick();
        return true;
      case 'item_target':
        this.beginCameraCentering('item_menu', false);
        gameAudio.playCrispClick();
        return true;
      case 'wait_confirm':
        this.facing = this.preWaitFacing;
        this.syncAnimState();
        this.interactionMode = 'action_menu';
        this.isCameraLocked = this.shouldLockCameraForMode(this.interactionMode);
        gameAudio.playCrispClick();
        return true;
      case 'ability_menu':
      case 'item_menu':
        this.clearMoveSelectionState();
        this.selectedAbilityId = null;
        this.interactionMode = 'action_menu';
        this.isCameraLocked = this.shouldLockCameraForMode(this.interactionMode);
        gameAudio.playCrispClick();
        return true;
    }
  }

  /**
   * Primary canvas tap/click router for Milestone 1 Dual-HUD interaction:
   * - While `'idle'`: only tapping/clicking Veyrath selects him (empty terrain never auto-moves).
   * - While `'action_menu'`: tapping empty terrain explicitly deselects Veyrath.
   * - While `'move_select'`: clean non-drag tap on a highlighted reachable tile glides Veyrath
   *   immediately along the unified `ReachabilityMap` route; tapping outside valid tiles
   *   cancels, re-locks, and smoothly recenters back onto Veyrath.
   * - While in any other action/sub-menu mode: clean non-drag tap cancels cleanly.
   */
  public handleCanvasTap(
    px: number,
    py: number,
    isTouchInput = false,
  ): boolean {
    switch (this.interactionMode) {
      case 'idle': {
        // Priority 1: Tapping Veyrath (sprite hitbox or occupied tile) immediately clears
        // passive inspection and launches Veyrath's standard selection + centering flow.
        if (this.hitTestVeyrath(px, py, isTouchInput)) {
          this.inspectedTarget = null;
          this.selectVeyrath();
          return true;
        }

        // Priority 2: Passive battlefield terrain/cliff inspection (camera stays 100% unlocked,
        // never selects/moves Veyrath, never opens CombatActionHud).
        const hit = this.pickBattlefieldAt(px, py, isTouchInput ? 1.04 : 1.02);
        if (!hit) {
          return this.clearInspectedTarget();
        }
        if (isSameInspectedTarget(this.inspectedTarget, hit)) {
          return this.clearInspectedTarget();
        }
        this.inspectedTarget = hit;
        gameAudio.playCrispClick();
        return true;
      }
      case 'centering':
      case 'moving':
        return false;
      case 'action_menu': {
        // Exact two-tap rule (no timers): FIRST deliberate tap on empty terrain/cliff ONLY
        // deselects Veyrath, closes both HUDs, unlocks camera, and leaves inspectedTarget = null.
        // A SECOND deliberate tap (now in 'idle') inspects the tapped terrain/cliff.
        if (!this.hitTestVeyrath(px, py, isTouchInput)) {
          this.deselectVeyrath();
          return true;
        }
        return false;
      }
      case 'move_select': {
        const target = this.screenToGrid(px, py, isTouchInput ? 1.06 : 1.02);
        if (
          target &&
          this.activeReachability?.isReachable(target.col, target.row)
        ) {
          return this.startLockedMoveToTile(target);
        }
        this.cancelCurrentAction();
        return true;
      }
      case 'attack_select':
      case 'ability_menu':
      case 'ability_target':
      case 'item_menu':
      case 'item_target':
      case 'wait_confirm':
        this.cancelCurrentAction();
        return true;
    }
  }

  private startLockedMoveToTile(target: GridCoord): boolean {
    const path = this.activeReachability?.findPath(target) ?? null;
    if (!path || path.length <= 1) {
      this.cancelCurrentAction();
      return true;
    }
    return this.beginUnitMoveAlongPath(path);
  }

  /**
   * Decoupled route-execution helper that animates the active unit strictly along
   * an already-validated `ReachabilityMap` path without coupling execution to turn-lock logic.
   */
  private beginUnitMoveAlongPath(
    path: readonly Readonly<GridCoord>[],
  ): boolean {
    const startCoord = path[0];
    const target = path[path.length - 1];

    this.clearMoveSelectionState();
    this.hoveredTile = null;
    this.interactionMode = 'moving';
    // Re-lock camera strictly throughout the glide (preserving current zoom & view)
    this.isCameraLocked = true;
    this.isPinching = false;
    this.camTargetZoom = this.camZoom;
    this.zoomAnchorScreenX = null;
    this.zoomAnchorScreenY = null;
    this.visualCol = startCoord.col;
    this.visualRow = startCoord.row;
    this.visualElev = this.getTileElevation(startCoord.col, startCoord.row);
    this.pathSegmentIndex = 0;
    this.segmentProgress = 0;
    this.lastStepSlot = -1;

    const destElev = this.getTileElevation(target.col, target.row);
    this.stepRings.push({
      col: target.col,
      row: target.row,
      elev: destElev,
      age: 0,
      ttl: 0.42,
      color: THEME.bronze,
      maxRx: Math.round(30 * this.scaleFactor),
    });

    this.activePath = path;
    this.phase = 'WALKING';
    this.stepParity = 0;
    const next = path[1];
    this.facing = facingFromDelta(
      next.col - startCoord.col,
      next.row - startCoord.row,
      this.facing,
    );
    this.setPoseAndSync('IDLE');
    gameAudio.playConfirmSelect();
    return true;
  }

  public setShowAnchorGuide(show: boolean): void {
    this.showAnchorGuide = show;
  }

  public getShowAnchorGuide(): boolean {
    return this.showAnchorGuide;
  }

  public setHoveredScreenPos(px: number, py: number): void {
    this.hoveredTile = this.screenToGrid(px, py);
    const occupiedCol =
      this.phase === 'WALKING' ? Math.round(this.visualCol) : this.currentCol;
    const occupiedRow =
      this.phase === 'WALKING' ? Math.round(this.visualRow) : this.currentRow;
    this.isVeyrathHovered =
      (this.hoveredTile !== null &&
        this.hoveredTile.col === occupiedCol &&
        this.hoveredTile.row === occupiedRow) ||
      this.hitTestVeyrath(px, py, false);
    this.refreshPreviewPathFromHover();
  }

  public clearHover(): void {
    this.hoveredTile = null;
    this.isVeyrathHovered = false;
    this.previewPath = [];
  }

  private spawnStepFeedback(
    footWorldX: number,
    footWorldY: number,
    dCol: number,
    dRow: number,
  ): void {
    const s = this.scaleFactor;
    const stepDir = this.gridToWorld(
      this.visualCol + dCol,
      this.visualRow + dRow,
      0,
    );
    const curPt = this.gridToWorld(this.visualCol, this.visualRow, 0);
    const dirX = stepDir.x - curPt.x;
    const dirY = stepDir.y - curPt.y;
    const len = Math.max(1, Math.hypot(dirX, dirY));
    const backX = -dirX / len;
    const backY = -dirY / len;

    const count = 6;
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 1.1;
      const cos = Math.cos(spread);
      const sin = Math.sin(spread);
      const vx = (backX * cos - backY * sin) * (16 + Math.random() * 22) * s;
      const vy =
        ((backX * sin + backY * cos) * (10 + Math.random() * 14) -
          (6 + Math.random() * 10)) *
        s;
      this.dustParticles.push({
        x: footWorldX + backX * 4 * s + (Math.random() - 0.5) * 8 * s,
        y: footWorldY + (Math.random() - 0.5) * 3 * s,
        vx,
        vy,
        size: Math.max(2, Math.round((Math.random() > 0.5 ? 3 : 2) * s)),
        age: 0,
        ttl: 0.28 + Math.random() * 0.14,
        color: i === 0 ? THEME.dustJade : THEME.dustStone,
      });
    }

    this.stepRings.push({
      col: this.visualCol,
      row: this.visualRow,
      elev: this.visualElev,
      age: 0,
      ttl: 0.26,
      color: 'rgba(130, 175, 185, 0.55)',
      maxRx: Math.round(17 * s),
    });

    this.stepCount += 1;
    gameAudio.playFootstepStone();
  }

  public update(dt: number): void {
    this.elapsedTime += dt;
    if (this.cameraMotionSettleSec > 0) {
      this.cameraMotionSettleSec = Math.max(0, this.cameraMotionSettleSec - dt);
    }
    if (this.phaseShimmer > 0) {
      this.phaseShimmer = Math.max(0, this.phaseShimmer - dt);
    }

    // Update ambient cavern motes continuously
    const canvasW = getConfig('baseCanvasWidth');
    const canvasH = getConfig('baseCanvasHeight');
    for (const m of this.ambientMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -10) {
        m.y = canvasH + 10;
        m.x = (m.x + canvasW * 0.37) % canvasW;
      }
      if (m.x < -10) m.x = canvasW + 10;
      if (m.x > canvasW + 10) m.x = -10;
    }

    // Update dust puffs & footstep rings (stored in world space so they stay locked to stone tiles)
    const gravity = 18 * this.scaleFactor;
    for (let i = this.dustParticles.length - 1; i >= 0; i--) {
      const p = this.dustParticles[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.max(0, 1 - 3.2 * dt);
      p.vy += gravity * dt;
      if (p.age >= p.ttl) {
        this.dustParticles.splice(i, 1);
      }
    }

    for (let i = this.stepRings.length - 1; i >= 0; i--) {
      const ring = this.stepRings[i];
      ring.age += dt;
      if (ring.age >= ring.ttl) {
        this.stepRings.splice(i, 1);
      }
    }

    if (this.atmospherePreviewEnabled) {
      const activeLighting = this.getActiveLightingProfile();
      this.cavernAtmosphere.update(
        dt,
        this.battlefieldGrid,
        this.baseEnvironmentLights,
        this.isLocalLightingActive(activeLighting),
        this.localLightOcclusionEnabled,
      );
    }

    this.updateActiveUnitMotion(dt);

    // Update camera AFTER active-unit motion so live active-character focus &
    // 90-degree rotation transitions lock onto the exact current-frame position with zero lag.
    this.updateCamera(dt);
  }

  private updateActiveUnitMotion(dt: number): void {
    const targetLift = this.phase === 'WALKING' ? 1 : 0;
    this.glideLiftBlend +=
      (targetLift - this.glideLiftBlend) * (1 - Math.exp(-7.5 * dt));

    const tileWalkDur = Math.max(0.15, getConfig('tileWalkDuration'));
    const stepsPerTile = Math.max(1, Math.round(getConfig('stepsPerTile')));

    if (this.phase === 'IDLE') {
      this.visualElev = this.getTileElevation(this.currentCol, this.currentRow);
      this.setPoseAndSync('IDLE');
      return;
    }

    // WALKING phase
    if (
      this.activePath.length < 2 ||
      this.pathSegmentIndex >= this.activePath.length - 1
    ) {
      this.finishWalkLeg();
      return;
    }

    // Pace vertical crossings cleanly once per segment using the approved multiplier:
    // 1.0 + min(curElevDiff, 4) * 0.18 (1.0 flat, 1.18 Δ1, 1.36 Δ2, 1.54 Δ3, 1.72 Δ4+).
    let remainingDt = dt;
    while (
      remainingDt > 0 &&
      this.pathSegmentIndex < this.activePath.length - 1
    ) {
      const from = this.activePath[this.pathSegmentIndex];
      const to = this.activePath[this.pathSegmentIndex + 1];
      this.facing = facingFromDelta(
        to.col - from.col,
        to.row - from.row,
        this.facing,
      );

      const curElevDiff = Math.abs(
        this.getTileElevation(to.col, to.row) -
          this.getTileElevation(from.col, from.row),
      );
      const segWalkDur =
        tileWalkDur * (1.0 + Math.min(curElevDiff, 4) * 0.18);
      const timeToFinishSeg = (1 - this.segmentProgress) * segWalkDur;

      if (remainingDt >= timeToFinishSeg - 1e-9) {
        remainingDt = Math.max(0, remainingDt - timeToFinishSeg);
        this.segmentProgress = 0;
        this.pathSegmentIndex += 1;
        this.currentCol = this.activePath[this.pathSegmentIndex].col;
        this.currentRow = this.activePath[this.pathSegmentIndex].row;
        if (this.pathSegmentIndex >= this.activePath.length - 1) {
          this.visualCol = this.currentCol;
          this.visualRow = this.currentRow;
          this.finishWalkLeg();
          return;
        }
      } else {
        this.segmentProgress += remainingDt / segWalkDur;
        remainingDt = 0;
      }
    }

    const segFrom = this.activePath[this.pathSegmentIndex];
    const segTo = this.activePath[this.pathSegmentIndex + 1];
    const segDCol = segTo.col - segFrom.col;
    const segDRow = segTo.row - segFrom.row;
    this.facing = facingFromDelta(segDCol, segDRow, this.facing);

    const rawT = Math.max(0, Math.min(1, this.segmentProgress));
    const fromElev = this.getTileElevation(segFrom.col, segFrom.row);
    const toElev = this.getTileElevation(segTo.col, segTo.row);
    let smoothElevT = 0;
    if (toElev > fromElev) {
      // Ascent (52 px or 104 px climb): smoothstep rise completing right at the cliff rim
      // (rawT = 0.5) so Veyrath clears the upper basalt lip cleanly before entering the higher tile.
      const u = Math.max(0, Math.min(1, rawT / 0.5));
      smoothElevT = u * u * (3 - 2 * u);
    } else if (toElev < fromElev) {
      // Descent (52 px or 104 px drop): maintain full ledge height until clearing the cliff lip
      // (rawT = 0.5), then ease smoothly down onto the lower stone plane.
      const u = Math.max(0, Math.min(1, (rawT - 0.5) / 0.5));
      smoothElevT = u * u * (3 - 2 * u);
    }
    this.visualElev = fromElev + (toElev - fromElev) * smoothElevT;

    if (
      this.spriteMode === 'glide_2x2' ||
      this.spriteMode === 'compact_static'
    ) {
      // Smooth continuous levitating glide across tiles and elevation tiers:
      // zero stride bob, footstep hops, or dust puffs.
      this.visualCol = segFrom.col + segDCol * rawT;
      this.visualRow = segFrom.row + segDRow * rawT;
      this.setPoseAndSync('GLIDE');
      return;
    }

    // Preserved fallback walking mode: strictly monotonic rhythmic gait curve + alternating Step A / Step B
    const gaitT = Math.max(
      0,
      Math.min(1, rawT + 0.042 * Math.sin(rawT * Math.PI * 2 * stepsPerTile)),
    );

    this.visualCol = segFrom.col + segDCol * gaitT;
    this.visualRow = segFrom.row + segDRow * gaitT;

    const globalStepSlot =
      this.pathSegmentIndex * stepsPerTile + Math.floor(rawT * stepsPerTile);

    if (globalStepSlot !== this.lastStepSlot) {
      this.lastStepSlot = globalStepSlot;
      this.stepParity = globalStepSlot % 2;
      this.setPoseAndSync(this.stepParity === 0 ? 'STEP_A' : 'STEP_B');
      const footWorld = this.gridToWorld(
        this.visualCol,
        this.visualRow,
        this.visualElev,
      );
      this.spawnStepFeedback(footWorld.x, footWorld.y, segDCol, segDRow);
    } else {
      this.syncAnimState();
    }
  }

  private advanceInFlightRotation(dt: number): void {
    if (!this.rotAnimActive) return;
    const dur = Math.max(0.05, CAMERA_ROTATION_CONFIG.transitionDurationSec);
    this.rotAnimElapsed += dt;
    if (this.rotAnimElapsed >= dur) {
      this.rotAnimActive = false;
      this.cameraAngleRad = this.cameraRotationStep * (Math.PI / 2);
      this.rotStartOffsetX = 0;
      this.rotStartOffsetY = 0;
      this.rotTrackActiveUnit = true;
    } else {
      const rt = Math.max(0, Math.min(1, this.rotAnimElapsed / dur));
      const reased =
        rt < 0.5 ? 4 * rt * rt * rt : 1 - Math.pow(-2 * rt + 2, 3) / 2;
      this.cameraAngleRad =
        this.rotAnimStartRad +
        (this.rotAnimTargetRad - this.rotAnimStartRad) * reased;
    }
    this.syncRotationTrig();
    this.computeWorldFramingExtents(
      this.skirtH,
      this.battlefieldGrid.getHighestTileElevation(),
    );
    this.updateActiveCameraBounds(this.camZoom);
    this.syncAnimState();
  }

  private updateCamera(dt: number): void {
    // 0. Smooth cubic ease-out camera centering on Veyrath selection & cancel-recenter
    //    (strictly locked throughout, preserving active rotation angle & zoom)
    if (this.interactionMode === 'centering') {
      if (this.rotAnimActive) {
        this.advanceInFlightRotation(dt);
        const liveTarget = this.getActiveCharacterDesiredCamera(this.camZoom);
        this.centerAnimTargetX = liveTarget.x;
        this.centerAnimTargetY = liveTarget.y;
      }

      this.centerAnimElapsed += dt;
      const dur = Math.max(0.01, this.centerAnimDuration);
      const t = Math.max(0, Math.min(1, this.centerAnimElapsed / dur));
      const eased = 1 - Math.pow(1 - t, 3);
      this.camX =
        this.centerAnimStartX +
        (this.centerAnimTargetX - this.centerAnimStartX) * eased;
      this.camY =
        this.centerAnimStartY +
        (this.centerAnimTargetY - this.centerAnimStartY) * eased;
      this.camTargetX = this.camX;
      this.camTargetY = this.camY;
      if (t >= 1 && !this.rotAnimActive) {
        this.camX = this.centerAnimTargetX;
        this.camY = this.centerAnimTargetY;
        this.camTargetX = this.centerAnimTargetX;
        this.camTargetY = this.centerAnimTargetY;
        this.hasCompletedInitialCentering = true;
        this.interactionMode = this.postCenterMode;
        this.isCameraLocked = this.shouldLockCameraForMode(this.interactionMode);
      }
      return;
    }

    // Strict camera lock during locked menu & moving states:
    // prevent manual drift, idle follow, or unexpected recentering while locked
    // (smoothly finish any already-in-flight 90° rotation tween if triggered just prior).
    if (this.isCameraLocked) {
      if (this.rotAnimActive) {
        this.advanceInFlightRotation(dt);
        const clamped = this.clampCamera(this.camX, this.camY, this.camZoom);
        this.camX = clamped.x;
        this.camY = clamped.y;
        this.camTargetX = clamped.x;
        this.camTargetY = clamped.y;
      }
      return;
    }

    // 1. Smoothly animate zoom transitions triggered by +/- / Reset / mouse wheel
    if (!this.isPinching) {
      const zoomDiff = this.camTargetZoom - this.camZoom;
      if (Math.abs(zoomDiff) > 0.0005) {
        const anchorX = this.zoomAnchorScreenX ?? this.canvasW * 0.5;
        const anchorY = this.zoomAnchorScreenY ?? this.canvasH * 0.5;
        const anchorWorld =
          this.isManuallyPanned && this.zoomAnchorScreenX !== null
            ? this.screenToWorld(anchorX, anchorY)
            : null;

        const zoomDamp = 1 - Math.exp(-CAMERA_ZOOM_CONFIG.smoothRate * dt);
        if (Math.abs(zoomDiff) <= 0.001) {
          this.camZoom = this.camTargetZoom;
          this.zoomAnchorScreenX = null;
          this.zoomAnchorScreenY = null;
        } else {
          this.camZoom = this.clampZoomValue(this.camZoom + zoomDiff * zoomDamp);
        }
        this.updateActiveCameraBounds(this.camZoom);

        if (anchorWorld) {
          const anchoredX =
            anchorWorld.x - (anchorX - this.viewCenterX) / this.camZoom;
          const anchoredY =
            anchorWorld.y - (anchorY - this.viewCenterY) / this.camZoom;
          const clampedAnchored = this.clampCamera(
            anchoredX,
            anchoredY,
            this.camZoom,
          );
          this.camX = clampedAnchored.x;
          this.camY = clampedAnchored.y;
          this.camTargetX = clampedAnchored.x;
          this.camTargetY = clampedAnchored.y;
        }
      } else if (this.camZoom !== this.camTargetZoom) {
        this.camZoom = this.camTargetZoom;
        this.zoomAnchorScreenX = null;
        this.zoomAnchorScreenY = null;
      }
    }

    // 2. Smoothly animate snapped 90-degree tactical camera orbit pivoted around the active character
    let handledByRotation = false;
    if (this.rotAnimActive) {
      const dur = Math.max(0.05, CAMERA_ROTATION_CONFIG.transitionDurationSec);
      this.rotAnimElapsed += dt;
      let eased = 1;
      if (this.rotAnimElapsed >= dur) {
        this.rotAnimActive = false;
        this.cameraAngleRad = this.cameraRotationStep * (Math.PI / 2);
        eased = 1;
      } else {
        const t = Math.max(0, Math.min(1, this.rotAnimElapsed / dur));
        eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        this.cameraAngleRad =
          this.rotAnimStartRad +
          (this.rotAnimTargetRad - this.rotAnimStartRad) * eased;
      }
      this.syncRotationTrig();
      this.computeWorldFramingExtents(
        this.skirtH,
        this.battlefieldGrid.getHighestTileElevation(),
      );
      this.updateActiveCameraBounds(this.camZoom);

      if (
        !this.isManuallyPanned &&
        !this.isPinching &&
        this.rotTrackActiveUnit
      ) {
        // Recompute the active character's exact projected world position at the live
        // animated cameraAngleRad so they remain visually centered throughout the 350ms
        // orbit while smoothly converging any pre-rotation drag-pan offset to zero.
        const focus = this.getActiveCharacterDesiredCamera(this.camZoom);
        const rem = this.rotAnimActive ? 1 - eased : 0;
        const clampedOrbit = this.clampCamera(
          focus.x + this.rotStartOffsetX * rem,
          focus.y + this.rotStartOffsetY * rem,
          this.camZoom,
        );
        this.camX = clampedOrbit.x;
        this.camY = clampedOrbit.y;
        this.camTargetX = clampedOrbit.x;
        this.camTargetY = clampedOrbit.y;
        handledByRotation = true;
      }

      if (!this.rotAnimActive) {
        this.rotStartOffsetX = 0;
        this.rotStartOffsetY = 0;
        this.rotTrackActiveUnit = true;
      }
      this.syncAnimState();
    }

    this.updateActiveCameraBounds(this.camZoom);

    if (this.isPinching || handledByRotation) {
      return;
    }

    // 3. Smooth active-character follow during movement, cliff elevation changes, & turn handoff
    if (!this.isManuallyPanned) {
      const desired = this.getActiveCharacterDesiredCamera(this.camZoom);
      this.camTargetX = desired.x;
      this.camTargetY = desired.y;
    }

    const dampX = 1 - Math.exp(-8.5 * dt);
    const dampY = 1 - Math.exp(-10.5 * dt);
    this.camX += (this.camTargetX - this.camX) * dampX;
    this.camY += (this.camTargetY - this.camY) * dampY;

    const clamped = this.clampCamera(this.camX, this.camY, this.camZoom);
    this.camX = clamped.x;
    this.camY = clamped.y;
  }

  private finishWalkLeg(): void {
    const dest = this.activePath[this.activePath.length - 1] ?? {
      col: this.currentCol,
      row: this.currentRow,
    };
    this.currentCol = dest.col;
    this.currentRow = dest.row;
    this.visualCol = dest.col;
    this.visualRow = dest.row;
    this.visualElev = this.getTileElevation(dest.col, dest.row);
    this.activePath = [];
    this.pathSegmentIndex = 0;
    this.segmentProgress = 0;
    this.phase = 'IDLE';
    this.setPoseAndSync('IDLE');

    // Explicit Move completion: dismiss both HUDs, clear highlights, and unlock camera
    // while keeping camera calmly at its current offset (no unexpected snap/drift).
    if (this.interactionMode === 'moving') {
      this.interactionMode = 'idle';
      this.isCameraLocked = false;
      this.hasCompletedInitialCentering = false;
      this.postCenterMode = 'action_menu';
      this.clearMoveSelectionState();
      this.selectedAbilityId = null;
      this.camTargetX = this.camX;
      this.camTargetY = this.camY;
      this.isManuallyPanned = true;
    }
  }

  public getTelemetry(): PreviewTelemetry {
    this.syncAnimState();
    const frameIndex = this.spriteRenderer.resolveSourceFrameIndex(this.animState);
    let frameLabel: PreviewTelemetry['frameLabel'];
    if (this.spriteMode === 'glide_2x2') {
      frameLabel = frameIndex % 2 === 0 ? 'IDLE' : 'GLIDE';
    } else if (this.spriteMode === 'compact_static') {
      frameLabel = this.phase === 'WALKING' ? 'GLIDE' : 'IDLE';
    } else {
      frameLabel =
        frameIndex === 0 ? 'IDLE' : frameIndex === 1 ? 'STEP A' : 'STEP B';
    }
    const activeUnit = this.getActiveUnit();
    const screenDir = this.getScreenDiagonalFacing(activeUnit.facing);
    const northScreenDir = this.getScreenDiagonalFacing('NORTH');
    const metrics = this.getVeyrathRenderMetrics();
    const occupiedCol = activeUnit.col;
    const occupiedRow = activeUnit.row;
    const elevation = this.getTileElevation(occupiedCol, occupiedRow);
    const terrainHeight = levelToTerrainHeight(elevation);
    const isSelected = this.interactionMode !== 'idle';
    const hudSettled =
      this.interactionMode !== 'idle' && this.hasCompletedInitialCentering;
    const facingArrows: Record<IsoFacing, '↗' | '↘' | '↙' | '↖'> = {
      NORTH: SCREEN_DIR_ARROWS[this.getScreenDiagonalFacing('NORTH')],
      EAST: SCREEN_DIR_ARROWS[this.getScreenDiagonalFacing('EAST')],
      SOUTH: SCREEN_DIR_ARROWS[this.getScreenDiagonalFacing('SOUTH')],
      WEST: SCREEN_DIR_ARROWS[this.getScreenDiagonalFacing('WEST')],
    };

    return {
      activeCharacterId: activeUnit.id,
      phase: this.phase,
      spriteMode: this.spriteMode,
      battlefieldScalePreset: this.battlefieldScalePreset,
      extraCompactCharHeightPx:
        this.battlefieldScalePreset === 'extra_compact_112' &&
        this.extraCompactVeyrathVariant === 'current_best_clean'
          ? this.currentBestDisplayHeightPx
          : this.extraCompactCharHeightPx,
      extraCompactElevationStepPx: this.extraCompactElevationStepPx,
      extraCompactPresentationMode: this.extraCompactPresentationMode,
      extraCompactCohesionFlags: {...this.extraCompactCohesionFlags},
      extraCompactFloorTextureMode: this.extraCompactFloorTextureMode,
      steelBlueFloorLayoutMode: this.steelBlueFloorLayoutMode,
      extraCompactWallTextureMode: this.extraCompactWallTextureMode,
      floorFilterMode: this.floorFilterMode,
      cliffFilterMode: this.cliffFilterMode,
      extraCompactVeyrathVariant: this.extraCompactVeyrathVariant,
      lightingProfileId: this.lightingProfileId,
      lightingPreviewMode: this.getLightingPreviewMode(),
      materialPaletteMode: this.materialPaletteMode,
      characterLightingEnabled: this.characterLightingEnabled,
      localLightOcclusionEnabled: this.localLightOcclusionEnabled,
      directionalCliffShadowsEnabled: this.directionalCliffShadowsEnabled,
      shadowStrengthMode: this.shadowStrengthMode,
      shadowDirectionMode: this.shadowDirectionMode,
      propsPreviewEnabled: this.propsPreviewEnabled,
      propTonalGradingEnabled: this.propTonalGradingEnabled,
      broadPillarRenderMode: this.broadPillarRenderMode,
      groundPropsAssetMode: this.groundPropsAssetMode,
      atmospherePreviewEnabled: this.atmospherePreviewEnabled,
      edgeLightPreviewEnabled: this.edgeLightPreviewEnabled,
      overheadRayPreviewEnabled: this.overheadRayPreviewEnabled,
      frameIndex,
      frameLabel,
      facing: activeUnit.facing,
      screenFacingArrow: SCREEN_DIR_ARROWS[screenDir],
      mirrored: isScreenMirrored(screenDir, this.spriteMode),
      col: occupiedCol,
      row: occupiedRow,
      elevation,
      terrainHeight,
      terrainHeightLabel: formatTerrainHeight(terrainHeight),
      battlefieldHighestElevation:
        this.battlefieldGrid.getHighestTileElevation(),
      battlefieldMaxElevation: this.battlefieldGrid.maxElevation,
      pixelsPerHeightUnit: this.pixelsPerHeightUnit,
      elevationStepPx: this.stepH,
      stepCount: this.stepCount,
      hoveredTile: this.hoveredTile,
      isManuallyPanned: this.isManuallyPanned,
      characterHeightPx: metrics.displayHeight,
      characterWidthPx: metrics.displayWidth,
      characterHeightTileRatio: metrics.heightTileRatio,
      characterWidthTileRatio: metrics.widthTileRatio,
      tileWidthPx: this.tileW,
      tileHeightPx: this.tileH,
      battlefieldScale: this.scaleFactor,
      cameraZoom: this.camZoom,
      targetZoom: this.camTargetZoom,
      minZoom: this.minZoom,
      defaultZoom: this.defaultZoom,
      maxZoom: this.maxZoom,
      cameraRotationStep: this.cameraRotationStep,
      cameraRotationDeg: this.getCameraRotationDeg(),
      northScreenArrow: SCREEN_DIR_ARROWS[northScreenDir],
      isCameraRotating: this.rotAnimActive,
      interactionMode: this.interactionMode,
      isSelected,
      hudSettled,
      isCameraLocked: this.isCameraLocked,
      selectedAbilityId: this.selectedAbilityId,
      facingArrows,
      inspectedTarget: this.inspectedTarget,
      unitStateRevision: this.unitStateRevision,
    };
  }

  public draw(
    ctx: CanvasRenderingContext2D,
    assets: Record<string, SpriteImageSource | null>,
  ): void {
    this.lastKnownAssets = assets;
    const w = this.canvasW;
    const h = this.canvasH;

    ctx.clearRect(0, 0, w, h);

    // Screen-space subterranean cavern backdrop
    this.drawCavernBackdrop(ctx, w, h);

    // Read existing canvas backing-store DPR (never alters canvas resolution/DPR)
    const effectiveDpr =
      ctx.canvas && this.canvasW > 0 && ctx.canvas.width > 0
        ? Math.max(1, ctx.canvas.width / this.canvasW)
        : Math.min(
            (typeof window !== 'undefined' && window.devicePixelRatio) || 1,
            2,
          );

    // Pure camera/viewport scale transform for all world-space geometry & sprites:
    // screen = (world - cam) * camZoom + viewCenter (zero rotation, crisp nearest-neighbor)
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(this.viewCenterX, this.viewCenterY);
    ctx.scale(this.camZoom, this.camZoom);
    ctx.translate(-this.camX, -this.camY);

    this.drawIsometricGridAndUnits(ctx, assets, effectiveDpr);
    if (this.spriteMode === 'walk_strips_fallback') {
      this.drawDustParticles(ctx);
    }

    ctx.restore();

    // Screen-space compass watermark
    this.drawSubtleCompassLegend(ctx, w, h);
  }

  private drawCavernBackdrop(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
  ): void {
    const lighting = this.getActiveLightingProfile();
    // Deep abyssal cavern background with restrained subterranean radial illumination
    const bgGrad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.48,
      40,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.72,
    );
    bgGrad.addColorStop(0, lighting.backdrop.radialCenterColor);
    bgGrad.addColorStop(0.45, lighting.backdrop.radialMidColor);
    bgGrad.addColorStop(1, lighting.backdrop.radialOuterColor);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle distant subterranean cavern rock arches / stalactite silhouettes (low contrast)
    // Gentle clamped parallax tied to camera panning so extreme zoom/pan never exposes seams
    const worldMidY = (this.framedMinY + this.framedMaxY) * 0.5;
    const parallaxX = Math.max(-75, Math.min(75, -this.camX * 0.05));
    const parallaxY = Math.max(-40, Math.min(40, -(this.camY - worldMidY) * 0.04));
    ctx.save();
    ctx.translate(parallaxX, parallaxY);
    ctx.fillStyle = lighting.backdrop.archColor;
    ctx.beginPath();
    ctx.moveTo(-90, -50);
    ctx.lineTo(-90, 210);
    ctx.lineTo(0, 210);
    ctx.lineTo(52, 145);
    ctx.lineTo(118, 175);
    ctx.lineTo(195, 86);
    ctx.lineTo(275, 118);
    ctx.lineTo(360, 46);
    ctx.lineTo(480, 68);
    ctx.lineTo(640, 32);
    ctx.lineTo(810, 62);
    ctx.lineTo(940, 44);
    ctx.lineTo(1065, 115);
    ctx.lineTo(1155, 84);
    ctx.lineTo(1235, 168);
    ctx.lineTo(w + 90, 128);
    ctx.lineTo(w + 90, -50);
    ctx.closePath();
    ctx.fill();

    // Subtle lower abyssal chasm ridges on left & right edges
    ctx.fillStyle = lighting.backdrop.chasmColor;
    ctx.beginPath();
    ctx.moveTo(-90, h + 50);
    ctx.lineTo(-90, h - 180);
    ctx.lineTo(0, h - 180);
    ctx.lineTo(95, h - 125);
    ctx.lineTo(185, h - 55);
    ctx.lineTo(260, h + 50);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w + 90, h + 50);
    ctx.lineTo(w + 90, h - 195);
    ctx.lineTo(w, h - 195);
    ctx.lineTo(w - 110, h - 135);
    ctx.lineTo(w - 205, h - 62);
    ctx.lineTo(w - 290, h + 50);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Soft floating ambient cavern dust motes
    ctx.save();
    for (const m of this.ambientMotes) {
      const pulse = 0.65 + 0.35 * Math.sin(this.elapsedTime * 1.4 + m.phase);
      ctx.fillStyle = rgbaTuple(
        lighting.backdrop.ambientMoteRgb,
        m.alpha * pulse,
      );
      ctx.fillRect(
        Math.round(m.x + parallaxX * 1.4),
        Math.round(m.y + parallaxY * 1.4),
        m.size,
        m.size,
      );
    }
    ctx.restore();
  }

  private drawIsometricGridAndUnits(
    ctx: CanvasRenderingContext2D,
    assets: Record<string, SpriteImageSource | null>,
    effectiveDpr: number,
  ): void {
    const halfW = this.tileW / 2;
    const halfH = this.tileH / 2;
    const skirtH = this.skirtH;
    const s = this.scaleFactor;
    const tileScale = this.getTileScale();
    const cos = this.rotCos;
    const sin = this.rotSin;

    // Projected world-space basis vectors for +1 col and +1 row at active cameraAngleRad
    const axisColX = (cos - sin) * halfW;
    const axisColY = (cos + sin) * halfH;
    const axisRowX = (-sin - cos) * halfW;
    const axisRowY = (-sin + cos) * halfH;

    const {
      shadowDepth: shadowRenderDepth,
      bodyDepth: bodyRenderDepth,
      segFrom: activeSegFrom,
      segTo: activeSegTo,
    } = this.computeVeyrathRenderDepths();

    // Build lookup set of highlighted route tiles for active weighted path travel
    const routeSet = new Set<string>();
    const routeList = this.phase === 'WALKING' ? this.activePath : [];
    for (const pt of routeList) {
      routeSet.add(toTileKey(pt.col, pt.row));
    }
    const destTile =
      routeList.length > 1 ? routeList[routeList.length - 1] : null;

    // Build lookup set of hovered preview path tiles during active move selection
    const activePreviewPath =
      this.interactionMode === 'move_select' && this.previewPath.length > 1
        ? this.previewPath
        : [];
    const previewPathSet = new Set<string>();
    for (const pt of activePreviewPath) {
      previewPathSet.add(toTileKey(pt.col, pt.row));
    }

    // Grounded under-slab abyss shadow beneath the whole rotated 9×15 basalt terrace
    const lighting = this.getActiveLightingProfile();
    const outerCorners = [
      this.gridToWorld(-0.5, -0.5, 0),
      this.gridToWorld(this.cols - 0.5, -0.5, 0),
      this.gridToWorld(this.cols - 0.5, this.rows - 0.5, 0),
      this.gridToWorld(-0.5, this.rows - 0.5, 0),
    ];
    ctx.save();
    ctx.fillStyle = lighting.backdrop.underSlabShadowColor;
    ctx.beginPath();
    for (let i = 0; i < outerCorners.length; i++) {
      const c = outerCorners[i];
      const len = Math.max(1, Math.hypot(c.x, c.y));
      const px = c.x + (c.x / len) * 14 * s;
      const py = c.y + (c.y / len) * 8 * s + skirtH + 17 * s;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Compute exact rendered backing-store pixel footprint of a diamond tile edge and a
    // wall texture repeat once per frame using `cameraZoom * effectiveDpr` so every tile
    // and cliff face samples the sharpest compact cached mip tier with >= 1.25× oversampling.
    const canonicalEdgeLen = Math.hypot(halfW, halfH);
    const pixelScale = Math.max(0.05, this.camZoom) * Math.max(1, effectiveDpr);
    const tileEdgeScreenPx = canonicalEdgeLen * pixelScale;
    const wallRepeatScreenPx =
      canonicalEdgeLen * ANCIENT_BASALT_WALL_ASSET.tilesPerRepeatU * pixelScale;
    const isCameraMoving = this.isCameraInMotionForTerrainFilter();
    const floorSmoothing = this.resolveTerrainSmoothingState(
      this.floorFilterMode,
      isCameraMoving,
    );
    const cliffSmoothing = this.resolveTerrainSmoothingState(
      this.cliffFilterMode,
      isCameraMoving,
    );

    const preparedBasaltWall = this.resolvePreparedBasaltWall(assets);
    const activeWallMip = preparedBasaltWall
      ? this.resolveTerrainSampling(
          this.cliffFilterMode,
          preparedBasaltWall.pyramid,
          wallRepeatScreenPx,
          isCameraMoving,
          () => selectMipLevel(preparedBasaltWall.pyramid, wallRepeatScreenPx),
        ).mip
      : null;
    const activeWallAspectRatio = preparedBasaltWall
      ? preparedBasaltWall.pyramid.aspectRatio
      : ANCIENT_BASALT_WALL_ASSET.height / ANCIENT_BASALT_WALL_ASSET.width;

    const useSteelBlueCliffMode =
      this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactWallTextureMode === 'steel_blue_cliff';
    const preparedSteelBlueCliff = useSteelBlueCliffMode
      ? this.materialPaletteMode === 'charcoal_cavern'
        ? this.resolvePreparedCharcoalCliffPyramids(assets)
        : this.resolvePreparedSteelBlueCliffPyramids(assets)
      : null;
    const activeSteelBlueCliffPanels: Record<
      CavernCliffPanelId,
      ActiveSteelBlueCliffPanelMip
    > | null = preparedSteelBlueCliff
      ? {
          p1: {
            mip: this.resolveTerrainSampling(
              this.cliffFilterMode,
              preparedSteelBlueCliff.p1.pyramid,
              tileEdgeScreenPx,
              isCameraMoving,
              () =>
                selectSteelBlueCliffMip(
                  preparedSteelBlueCliff.p1.pyramid,
                  tileEdgeScreenPx,
                ),
            ).mip,
            aspectRatio: preparedSteelBlueCliff.p1.pyramid.aspectRatio,
            safeVMin: preparedSteelBlueCliff.p1.safeVMin,
          },
          p2: {
            mip: this.resolveTerrainSampling(
              this.cliffFilterMode,
              preparedSteelBlueCliff.p2.pyramid,
              tileEdgeScreenPx,
              isCameraMoving,
              () =>
                selectSteelBlueCliffMip(
                  preparedSteelBlueCliff.p2.pyramid,
                  tileEdgeScreenPx,
                ),
            ).mip,
            aspectRatio: preparedSteelBlueCliff.p2.pyramid.aspectRatio,
            safeVMin: preparedSteelBlueCliff.p2.safeVMin,
          },
          p3: {
            mip: this.resolveTerrainSampling(
              this.cliffFilterMode,
              preparedSteelBlueCliff.p3.pyramid,
              tileEdgeScreenPx,
              isCameraMoving,
              () =>
                selectSteelBlueCliffMip(
                  preparedSteelBlueCliff.p3.pyramid,
                  tileEdgeScreenPx,
                ),
            ).mip,
            aspectRatio: preparedSteelBlueCliff.p3.pyramid.aspectRatio,
            safeVMin: preparedSteelBlueCliff.p3.safeVMin,
          },
        }
      : null;

    const preparedDualComparison =
      this.resolvePreparedDualComparisonTiles(assets);
    const activeDualComparisonMips = preparedDualComparison
      ? {
          dampMip: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedDualComparison.dampTile.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(
                preparedDualComparison.dampTile.pyramid,
                tileEdgeScreenPx,
              ),
          ).mip,
          cavern2Mip: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedDualComparison.cavern2Tile.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(
                preparedDualComparison.cavern2Tile.pyramid,
                tileEdgeScreenPx,
              ),
          ).mip,
        }
      : null;

    const isExpPatchOrFullMode =
      this.extraCompactFloorTextureMode === 'patch_1x1' ||
      this.extraCompactFloorTextureMode === 'patch_2x2' ||
      this.extraCompactFloorTextureMode === 'full_2x2';
    const preparedExpCavernFloor =
      this.battlefieldScalePreset === 'extra_compact_112' &&
      isExpPatchOrFullMode
        ? this.resolvePreparedExpCavernFloorTile(assets)
        : null;
    const expFloorSpanTiles =
      this.extraCompactFloorTextureMode === 'patch_1x1' ? 1 : 2;
    const activeExpCavernFloorMip = preparedExpCavernFloor
      ? this.resolveTerrainSampling(
          this.floorFilterMode,
          preparedExpCavernFloor.pyramid,
          tileEdgeScreenPx * expFloorSpanTiles,
          isCameraMoving,
          () =>
            selectMipLevel(
              preparedExpCavernFloor.pyramid,
              tileEdgeScreenPx * expFloorSpanTiles,
            ),
        ).mip
      : null;

    const preparedAtlas4Tile =
      this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactFloorTextureMode === 'atlas_4tile'
        ? this.resolvePreparedAtlas4TileFloorTextures(assets)
        : null;
    const activeAtlas4TileMips: Record<
      FourTileAtlasVariantId,
      MipLevelCanvas
    > | null = preparedAtlas4Tile
      ? {
          tl: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedAtlas4Tile.tl.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () => selectMipLevel(preparedAtlas4Tile.tl.pyramid, tileEdgeScreenPx),
          ).mip,
          tr: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedAtlas4Tile.tr.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () => selectMipLevel(preparedAtlas4Tile.tr.pyramid, tileEdgeScreenPx),
          ).mip,
          bl: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedAtlas4Tile.bl.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () => selectMipLevel(preparedAtlas4Tile.bl.pyramid, tileEdgeScreenPx),
          ).mip,
          br: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedAtlas4Tile.br.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () => selectMipLevel(preparedAtlas4Tile.br.pyramid, tileEdgeScreenPx),
          ).mip,
        }
      : null;

    const preparedSteelBlueAtlas =
      this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactFloorTextureMode === 'steel_blue_atlas'
        ? this.resolvePreparedSteelBlueAtlasFloorTextures(assets)
        : null;
    const activeSteelBlueAtlasMips: Record<
      FourTileAtlasVariantId,
      MipLevelCanvas
    > | null = preparedSteelBlueAtlas
      ? {
          tl: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedSteelBlueAtlas.tl.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(
                preparedSteelBlueAtlas.tl.pyramid,
                tileEdgeScreenPx,
              ),
          ).mip,
          tr: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedSteelBlueAtlas.tr.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(
                preparedSteelBlueAtlas.tr.pyramid,
                tileEdgeScreenPx,
              ),
          ).mip,
          bl: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedSteelBlueAtlas.bl.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(
                preparedSteelBlueAtlas.bl.pyramid,
                tileEdgeScreenPx,
              ),
          ).mip,
          br: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedSteelBlueAtlas.br.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(
                preparedSteelBlueAtlas.br.pyramid,
                tileEdgeScreenPx,
              ),
          ).mip,
        }
      : null;

    const preparedSteelBlueBalanced =
      this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactFloorTextureMode === 'steel_blue_balanced'
        ? this.materialPaletteMode === 'charcoal_cavern'
          ? this.resolvePreparedCharcoalSteelBlueFloorTextures(assets)
          : this.resolvePreparedSteelBlueBalancedFloorTextures(assets)
        : null;
    const activeSteelBlueBalancedMips: Record<
      FourTileAtlasVariantId,
      MipLevelCanvas
    > | null = preparedSteelBlueBalanced
      ? {
          tl: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedSteelBlueBalanced.tl.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(
                preparedSteelBlueBalanced.tl.pyramid,
                tileEdgeScreenPx,
              ),
          ).mip,
          tr: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedSteelBlueBalanced.tr.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(
                preparedSteelBlueBalanced.tr.pyramid,
                tileEdgeScreenPx,
              ),
          ).mip,
          bl: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedSteelBlueBalanced.bl.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(
                preparedSteelBlueBalanced.bl.pyramid,
                tileEdgeScreenPx,
              ),
          ).mip,
          br: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedSteelBlueBalanced.br.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(
                preparedSteelBlueBalanced.br.pyramid,
                tileEdgeScreenPx,
              ),
          ).mip,
        }
      : null;

    const preparedSteelBlueMuted =
      this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactFloorTextureMode === 'steel_blue_muted'
        ? this.resolvePreparedSteelBlueMutedFloorTextures(assets)
        : null;
    const activeSteelBlueMutedMips: Record<
      FourTileAtlasVariantId,
      MipLevelCanvas
    > | null = preparedSteelBlueMuted
      ? {
          tl: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedSteelBlueMuted.tl.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(
                preparedSteelBlueMuted.tl.pyramid,
                tileEdgeScreenPx,
              ),
          ).mip,
          tr: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedSteelBlueMuted.tr.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(
                preparedSteelBlueMuted.tr.pyramid,
                tileEdgeScreenPx,
              ),
          ).mip,
          bl: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedSteelBlueMuted.bl.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(
                preparedSteelBlueMuted.bl.pyramid,
                tileEdgeScreenPx,
              ),
          ).mip,
          br: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedSteelBlueMuted.br.pyramid,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(
                preparedSteelBlueMuted.br.pyramid,
                tileEdgeScreenPx,
              ),
          ).mip,
        }
      : null;

    const preparedFloorTilePotential =
      this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactFloorTextureMode === 'floor_tile_potential'
        ? this.materialPaletteMode === 'charcoal_cavern'
          ? this.resolvePreparedCharcoalFloorTilePotentialPyramids(assets)
          : this.resolvePreparedFloorTilePotentialPyramids(assets)
        : null;
    const activeFloorTilePotentialMips: Record<
      FourTileAtlasVariantId,
      MipLevelCanvas
    > | null = preparedFloorTilePotential
      ? {
          tl: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedFloorTilePotential.tl,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(preparedFloorTilePotential.tl, tileEdgeScreenPx),
          ).mip,
          tr: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedFloorTilePotential.tr,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(preparedFloorTilePotential.tr, tileEdgeScreenPx),
          ).mip,
          bl: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedFloorTilePotential.bl,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(preparedFloorTilePotential.bl, tileEdgeScreenPx),
          ).mip,
          br: this.resolveTerrainSampling(
            this.floorFilterMode,
            preparedFloorTilePotential.br,
            tileEdgeScreenPx,
            isCameraMoving,
            () =>
              selectMipLevel(preparedFloorTilePotential.br, tileEdgeScreenPx),
          ).mip,
        }
      : null;

    const preparedWeatheredSlabs =
      activeDualComparisonMips === null
        ? this.resolvePreparedWeatheredSlabs(
            assets,
            this.floorSurfaceMode === 'dual_cavern_comparison',
          )
        : null;
    const activeWeatheredMipIdx =
      preparedWeatheredSlabs && preparedWeatheredSlabs.variants.length > 0
        ? this.floorFilterMode !== 'smooth' && this.camZoom >= 0.85
          ? 0
          : selectMipLevelIndex(
              preparedWeatheredSlabs.variants[0],
              tileEdgeScreenPx,
            )
        : 0;

    const preparedFloorTile =
      activeDualComparisonMips === null && preparedWeatheredSlabs === null
        ? this.resolvePreparedCavernFloorTile(assets)
        : null;
    const activeSmoothFloorMip = preparedFloorTile
      ? this.resolveTerrainSampling(
          this.floorFilterMode,
          preparedFloorTile.pyramid,
          tileEdgeScreenPx,
          isCameraMoving,
          () => selectMipLevel(preparedFloorTile.pyramid, tileEdgeScreenPx),
        ).mip
      : null;

    const drawTileAt = (col: number, row: number): void => {
      const elev = this.getTileElevation(col, row);
      const {x, y} = this.gridToWorld(col, row, elev);
      const detail = this.tileDetails[row]?.[col];
      const isChecker = (col + row) % 2 === 0;
      const tileKey = toTileKey(col, row);
      const isOnRoute = routeSet.has(tileKey);
      const isOnPreviewPath = previewPathSet.has(tileKey);
      const isDest = destTile && destTile.col === col && destTile.row === row;
      const isCurrent =
        Math.round(this.visualCol) === col &&
        Math.round(this.visualRow) === row;
      const isHover =
        this.hoveredTile &&
        this.hoveredTile.col === col &&
        this.hoveredTile.row === row;
      const isReachableMove =
        this.interactionMode === 'move_select' &&
        (this.activeReachability?.isReachable(col, row) ?? false);
      const isInspectedFloor =
        this.interactionMode === 'idle' &&
        this.inspectedTarget !== null &&
        this.inspectedTarget.kind === 'floor' &&
        this.inspectedTarget.col === col &&
        this.inspectedTarget.row === row;

      // Exact projected top diamond vertices ordered clockwise in logical (col, row) space:
      // v0 = p0(col-0.5, row-0.5), v1 = p1(col+0.5, row-0.5),
      // v2 = p2(col+0.5, row+0.5), v3 = p3(col-0.5, row+0.5)
      const v0x = x + TILE_CORNER_OFFSETS[0].dc * axisColX + TILE_CORNER_OFFSETS[0].dr * axisRowX;
      const v0y = y + TILE_CORNER_OFFSETS[0].dc * axisColY + TILE_CORNER_OFFSETS[0].dr * axisRowY;
      const v1x = x + TILE_CORNER_OFFSETS[1].dc * axisColX + TILE_CORNER_OFFSETS[1].dr * axisRowX;
      const v1y = y + TILE_CORNER_OFFSETS[1].dc * axisColY + TILE_CORNER_OFFSETS[1].dr * axisRowY;
      const v2x = x + TILE_CORNER_OFFSETS[2].dc * axisColX + TILE_CORNER_OFFSETS[2].dr * axisRowX;
      const v2y = y + TILE_CORNER_OFFSETS[2].dc * axisColY + TILE_CORNER_OFFSETS[2].dr * axisRowY;
      const v3x = x + TILE_CORNER_OFFSETS[3].dc * axisColX + TILE_CORNER_OFFSETS[3].dr * axisRowX;
      const v3y = y + TILE_CORNER_OFFSETS[3].dc * axisColY + TILE_CORNER_OFFSETS[3].dr * axisRowY;
      const verts: ReadonlyArray<{x: number; y: number}> = [
        {x: v0x, y: v0y},
        {x: v1x, y: v1y},
        {x: v2x, y: v2y},
        {x: v3x, y: v3y},
      ];

      // 1. Dynamic camera-facing vertical cliff & outer base-slab skirt walls:
      // Active mode applies "Ancient Basalt Cavern Wall" (`ancient_basalt_cavern_wall`) with
      // aspect-preserving continuous affine tiling and directional 3D lighting; cleanly falls
      // back to the preserved procedural basalt cliff renderer while loading or if switched.
      const edgeDrops: number[] = [0, 0, 0, 0];
      const edgeIsPerimeter: boolean[] = [false, false, false, false];
      const edgeIsFront: boolean[] = [false, false, false, false];
      const edgeSameElev: boolean[] = [false, false, false, false];
      const edgeHigherDelta: [number, number, number, number] = [0, 0, 0, 0];
      const edgeHasHigherNeighbor: boolean[] = [false, false, false, false];
      const cornerHigherDelta: [number, number, number, number] = [0, 0, 0, 0];

      for (let k = 0; k < 4; k++) {
        const vCurr = verts[k];
        const vNext = verts[(k + 1) % 4];
        const nb = TILE_EDGE_NEIGHBORS[k];
        const nCol = col + nb.dCol;
        const nRow = row + nb.dRow;
        const isPerimeter =
          nCol < 0 || nCol >= this.cols || nRow < 0 || nRow >= this.rows;
        edgeIsPerimeter[k] = isPerimeter;

        if (!isPerimeter) {
          const neighborElev = this.getTileElevation(nCol, nRow);
          edgeDrops[k] = Math.max(0, elev - neighborElev);
          edgeSameElev[k] = neighborElev === elev;
          const higherDelta = Math.max(0, neighborElev - elev);
          edgeHigherDelta[k] = higherDelta;
          edgeHasHigherNeighbor[k] = higherDelta > 0;
        }

        const diagNb = TILE_CORNER_DIAGONAL_NEIGHBORS[k];
        const dCol = col + diagNb.dCol;
        const dRow = row + diagNb.dRow;
        if (
          dCol >= 0 &&
          dCol < this.cols &&
          dRow >= 0 &&
          dRow < this.rows
        ) {
          const diagElev = this.getTileElevation(dCol, dRow);
          cornerHigherDelta[k] = Math.max(0, diagElev - elev);
        }

        // Camera-facing front edge iff vNext.x < vCurr.x (invariant across 0°/90°/180°/270° and 350ms orbit)
        if (vNext.x < vCurr.x - 0.5) {
          edgeIsFront[k] = true;
          // Hidden cliff-face culling: skip interior faces where neighbor.elevation >= tile.elevation
          // and clamp exposed interior drops cleanly to `neighborTopY + seamTuckPx` (2px).
          const cliffInfo = this.getExposedCliffFaceInfo(
            col,
            row,
            elev,
            k,
            skirtH,
          );
          if (cliffInfo) {
            const isFrontLeft = vNext.y < vCurr.y;
            const seedIndex = nb.dCol === 0 ? col : row;
            this.drawBasaltCliffFace(
              ctx,
              vNext,
              vCurr,
              cliffInfo.exposedWallH,
              cliffInfo.seamTuckPx,
              isFrontLeft,
              seedIndex,
              cliffInfo.isFullUnitCliff,
              activeWallMip,
              activeWallAspectRatio,
              k,
              col,
              row,
              elev,
              cliffInfo.isPerimeter,
              activeSteelBlueCliffPanels,
              cliffSmoothing,
            );
            if (
              this.interactionMode === 'idle' &&
              this.inspectedTarget !== null &&
              this.inspectedTarget.kind === 'cliff' &&
              this.inspectedTarget.col === col &&
              this.inspectedTarget.row === row &&
              this.inspectedTarget.edgeIndex === k
            ) {
              this.drawInspectedCliffHighlight(
                ctx,
                vNext,
                vCurr,
                cliffInfo.exposedWallH,
              );
            }
          }
        }
      }

      // 2. Top horizontal walkable floor diamond surface:
      // Active side-by-side comparison mode (`dual_cavern_comparison`) mixing authentic
      // "Damp cavern tile" and "Cavern tile 2" across all walkable diamond tops, with
      // `cavern_tile_weathered`, `cavern_tile_smooth`, and `procedural_fallback` intact as fallbacks.
      const usingCavernTexture =
        activeDualComparisonMips !== null ||
        preparedWeatheredSlabs !== null ||
        activeSmoothFloorMip !== null;
      if (activeDualComparisonMips) {
        this.drawDualComparisonFloorTop(
          ctx,
          activeDualComparisonMips.dampMip,
          activeDualComparisonMips.cavern2Mip,
          activeExpCavernFloorMip,
          activeAtlas4TileMips,
          activeSteelBlueAtlasMips,
          activeSteelBlueBalancedMips,
          activeSteelBlueMutedMips,
          activeFloorTilePotentialMips,
          floorSmoothing,
          col,
          row,
          x,
          y,
          verts,
          axisColX,
          axisColY,
          axisRowX,
          axisRowY,
          elev,
          edgeSameElev,
          edgeHasHigherNeighbor,
          edgeHigherDelta,
          cornerHigherDelta,
        );
      } else if (preparedWeatheredSlabs) {
        this.drawWeatheredCavernTileFloorTop(
          ctx,
          preparedWeatheredSlabs,
          activeWeatheredMipIdx,
          floorSmoothing,
          col,
          row,
          x,
          y,
          verts,
          axisColX,
          axisColY,
          axisRowX,
          axisRowY,
          elev,
          edgeSameElev,
        );
      } else if (activeSmoothFloorMip) {
        this.drawCavernTileFloorTop(
          ctx,
          activeSmoothFloorMip,
          floorSmoothing,
          x,
          y,
          v0x,
          v0y,
          axisColX,
          axisColY,
          axisRowX,
          axisRowY,
          elev,
          edgeSameElev,
        );
      } else {
        this.drawProceduralFloorTop(
          ctx,
          x,
          y,
          verts,
          axisColX,
          axisColY,
          axisRowX,
          axisRowY,
          elev,
          isChecker,
          detail,
        );
      }

      // 2B. Expanded Contrast Phase Experiment — Selective Terrain & Cliff Edge Illumination:
      // World-space geometry catchlights strictly on exposed drop lips (edgeDrops[k] > 0)
      // and visible convex vertical cliff corners facing active local light sources.
      // Completely inactive under Edge Light: Off, Lighting: Off, and Lighting: Cavern.
      const localEdgeRimYield: [number, number, number, number] = [0, 0, 0, 0];
      if (
        this.edgeLightPreviewEnabled &&
        this.localLightingEnabled &&
        lighting.localLighting.supported &&
        lighting.id !== 'baseline'
      ) {
        const edgeCfg = SELECTIVE_EDGE_LIGHT_CONFIG;
        const minThresh = edgeCfg.minIrradianceThreshold;
        const refIrr = Math.max(1e-4, edgeCfg.referenceIrradiance);
        const gamma = edgeCfg.responseGamma;
        const coreRgb = edgeCfg.mineralCoreRgb;
        const mix = edgeCfg.lightTintMix;
        const widthScale = this.tileW / 112;
        const cliffLightMap = this.staticLocalLightCache.cliffByFaceKey;

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.lineCap = 'butt';

        // Pass A — Exposed horizontal terrain drop lips (edgeDrops[k] > 0)
        for (let k = 0; k < 4; k++) {
          if (edgeDrops[k] <= 0) continue;
          const faceLight = cliffLightMap.get(`${col},${row},${k}`);
          if (!faceLight) continue;

          // localLighting.ts maps edge k: start -> verts[k], end -> verts[(k + 1) % 4]
          const startIrr = faceLight.topStartIrradiance;
          const endIrr = faceLight.topEndIrradiance;
          const normStart =
            startIrr > minThresh
              ? Math.min(1, Math.pow((startIrr - minThresh) / refIrr, gamma))
              : 0;
          const normEnd =
            endIrr > minThresh
              ? Math.min(1, Math.pow((endIrr - minThresh) / refIrr, gamma))
              : 0;
          const peakNorm = Math.max(normStart, normEnd);
          if (peakNorm <= 0.01) continue;

          localEdgeRimYield[k] = peakNorm;

          const lipRgb: readonly [number, number, number] = [
            Math.round(coreRgb[0] * (1 - mix) + faceLight.rgb[0] * mix),
            Math.round(coreRgb[1] * (1 - mix) + faceLight.rgb[1] * mix),
            Math.round(coreRgb[2] * (1 - mix) + faceLight.rgb[2] * mix),
          ];
          const orientScale = edgeIsFront[k] ? 1.0 : edgeCfg.rearLipScale;
          const alphaStart = normStart * edgeCfg.lipMaxAlpha * orientScale;
          const alphaEnd = normEnd * edgeCfg.lipMaxAlpha * orientScale;

          const v0 = verts[k];
          const v1 = verts[(k + 1) % 4];
          let p0x = v0.x + (v1.x - v0.x) * 0.04;
          let p0y = v0.y + (v1.y - v0.y) * 0.04;
          let p1x = v0.x + (v1.x - v0.x) * 0.96;
          let p1y = v0.y + (v1.y - v0.y) * 0.96;

          if (!edgeIsFront[k]) {
            const midX = (v0.x + v1.x) * 0.5;
            const midY = (v0.y + v1.y) * 0.5;
            const inX = x - midX;
            const inY = y - midY;
            const inLen = Math.hypot(inX, inY);
            if (inLen > 1e-4) {
              const nudge = 0.5 * widthScale;
              const nx = (inX / inLen) * nudge;
              const ny = (inY / inLen) * nudge;
              p0x += nx;
              p0y += ny;
              p1x += nx;
              p1y += ny;
            }
          }

          if (
            Number.isFinite(p0x) &&
            Number.isFinite(p0y) &&
            Number.isFinite(p1x) &&
            Number.isFinite(p1y) &&
            Math.hypot(p1x - p0x, p1y - p0y) > 0.5
          ) {
            const lipGrad = ctx.createLinearGradient(p0x, p0y, p1x, p1y);
            lipGrad.addColorStop(0.0, rgbaTuple(lipRgb, alphaStart * 0.25));
            lipGrad.addColorStop(0.12, rgbaTuple(lipRgb, alphaStart));
            lipGrad.addColorStop(0.88, rgbaTuple(lipRgb, alphaEnd));
            lipGrad.addColorStop(1.0, rgbaTuple(lipRgb, alphaEnd * 0.25));
            ctx.strokeStyle = lipGrad;
            ctx.lineWidth = Math.max(1, edgeCfg.lipLineWidthPx * widthScale);
            ctx.beginPath();
            ctx.moveTo(p0x, p0y);
            ctx.lineTo(p1x, p1y);
            ctx.stroke();
          }
        }

        // Pass B — Visible convex vertical cliff corners (strictly adjoining 2 exposed drops
        // with at least one camera-facing cliff face so hidden rear corners never draw)
        for (let k = 0; k < 4; k++) {
          const kPrev = (k + 3) % 4;
          if (edgeDrops[kPrev] <= 0 || edgeDrops[k] <= 0) continue;
          if (!edgeIsFront[kPrev] && !edgeIsFront[k]) continue;

          const facePrev = cliffLightMap.get(`${col},${row},${kPrev}`);
          const faceCurr = cliffLightMap.get(`${col},${row},${k}`);
          if (!facePrev && !faceCurr) continue;

          // Vertex k is the end of edge kPrev and the start of edge k
          const prevTop = facePrev ? facePrev.topEndIrradiance : 0;
          const prevBot = facePrev ? facePrev.bottomEndIrradiance : 0;
          const currTop = faceCurr ? faceCurr.topStartIrradiance : 0;
          const currBot = faceCurr ? faceCurr.bottomStartIrradiance : 0;
          const topIrr = Math.max(prevTop, currTop);
          const botIrr = Math.max(prevBot, currBot);

          const topNorm =
            topIrr > minThresh
              ? Math.min(1, Math.pow((topIrr - minThresh) / refIrr, gamma))
              : 0;
          const botNorm =
            botIrr > minThresh
              ? Math.min(1, Math.pow((botIrr - minThresh) / refIrr, gamma))
              : 0;
          if (Math.max(topNorm, botNorm) <= 0.02) continue;

          const cornerDropPx =
            Math.min(edgeDrops[kPrev], edgeDrops[k]) * this.stepH;
          if (cornerDropPx <= 3) continue;

          const wPrev = facePrev ? Math.max(prevTop, prevBot) : 0;
          const wCurr = faceCurr ? Math.max(currTop, currBot) : 0;
          const wTot = wPrev + wCurr;
          const fallbackFace = (facePrev ?? faceCurr)!;
          const lightR =
            wTot > 1e-6
              ? ((facePrev ? facePrev.rgb[0] * wPrev : 0) +
                  (faceCurr ? faceCurr.rgb[0] * wCurr : 0)) /
                wTot
              : fallbackFace.rgb[0];
          const lightG =
            wTot > 1e-6
              ? ((facePrev ? facePrev.rgb[1] * wPrev : 0) +
                  (faceCurr ? faceCurr.rgb[1] * wCurr : 0)) /
                wTot
              : fallbackFace.rgb[1];
          const lightB =
            wTot > 1e-6
              ? ((facePrev ? facePrev.rgb[2] * wPrev : 0) +
                  (faceCurr ? faceCurr.rgb[2] * wCurr : 0)) /
                wTot
              : fallbackFace.rgb[2];

          const cornerRgb: readonly [number, number, number] = [
            Math.round(coreRgb[0] * (1 - mix) + lightR * mix),
            Math.round(coreRgb[1] * (1 - mix) + lightG * mix),
            Math.round(coreRgb[2] * (1 - mix) + lightB * mix),
          ];

          const cx = verts[k].x;
          const cyTop = verts[k].y + 0.5;
          const cyBot = verts[k].y + cornerDropPx - 1.5;
          if (
            Number.isFinite(cx) &&
            Number.isFinite(cyTop) &&
            Number.isFinite(cyBot) &&
            cyBot > cyTop + 1
          ) {
            const topAlpha = topNorm * edgeCfg.cornerMaxAlpha;
            const botAlpha = botNorm * edgeCfg.cornerMaxAlpha * 0.55;
            const cGrad = ctx.createLinearGradient(cx, cyTop, cx, cyBot);
            cGrad.addColorStop(0.0, rgbaTuple(cornerRgb, topAlpha * 0.45));
            cGrad.addColorStop(0.14, rgbaTuple(cornerRgb, topAlpha));
            cGrad.addColorStop(0.72, rgbaTuple(cornerRgb, botAlpha));
            cGrad.addColorStop(1.0, rgbaTuple(cornerRgb, 0));
            ctx.strokeStyle = cGrad;
            ctx.lineWidth = Math.max(1, edgeCfg.cornerLineWidthPx * widthScale);
            ctx.beginPath();
            ctx.moveTo(cx, cyTop);
            ctx.lineTo(cx, cyBot);
            ctx.stroke();
          }
        }

        ctx.restore();
      }

      // 3. Tactical Move-4 reachable tiles, route, destination, occupied, inspected & hover washes
      const isPureIdle =
        this.interactionMode === 'idle' &&
        !this.isVeyrathHovered &&
        this.inspectedTarget === null;
      const hideIdleOccupiedHighlight =
        this.isCohesionCategoryActive('grounding') &&
        EXTRA_COMPACT_COHESION_CONFIG.grounding.hideIdleOccupiedTileHighlight &&
        isPureIdle;
      const showCurrentTileHighlight = isCurrent && !hideIdleOccupiedHighlight;

      if (
        isReachableMove ||
        isOnRoute ||
        isDest ||
        showCurrentTileHighlight ||
        isInspectedFloor ||
        isHover
      ) {
        const inset = 0.955;
        ctx.beginPath();
        ctx.moveTo(x + (v0x - x) * inset, y + (v0y - y) * inset);
        ctx.lineTo(x + (v1x - x) * inset, y + (v1y - y) * inset);
        ctx.lineTo(x + (v2x - x) * inset, y + (v2y - y) * inset);
        ctx.lineTo(x + (v3x - x) * inset, y + (v3y - y) * inset);
        ctx.closePath();

        if (isReachableMove && isHover) {
          ctx.fillStyle = 'rgba(54, 230, 194, 0.36)';
          ctx.fill();
        } else if (isReachableMove && isOnPreviewPath) {
          ctx.fillStyle = 'rgba(54, 230, 194, 0.28)';
          ctx.fill();
        } else if (isReachableMove) {
          const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 2.8);
          ctx.fillStyle = `rgba(38, 178, 212, ${(0.20 + 0.06 * pulse).toFixed(3)})`;
          ctx.fill();
        } else if (isInspectedFloor) {
          ctx.fillStyle = 'rgba(212, 162, 89, 0.10)';
          ctx.fill();
        } else if (isHover && (this.interactionMode === 'idle' || this.interactionMode === 'action_menu')) {
          ctx.fillStyle = isCurrent
            ? 'rgba(54, 230, 194, 0.28)'
            : 'rgba(130, 185, 196, 0.12)';
          ctx.fill();
        } else if (isDest) {
          ctx.fillStyle = THEME.tileDest;
          ctx.fill();
        } else if (showCurrentTileHighlight) {
          ctx.fillStyle =
            this.interactionMode !== 'idle'
              ? 'rgba(54, 230, 194, 0.24)'
              : 'rgba(54, 230, 194, 0.16)';
          ctx.fill();
        } else if (isOnRoute) {
          ctx.fillStyle = THEME.tilePath;
          ctx.fill();
        }
      }

      // Subtle rotated diamond destination marker pip while moving along an active weighted path
      if (isDest && !isCurrent) {
        const pulse = 0.55 + 0.45 * Math.sin(this.elapsedTime * 3.4);
        const f = 0.34;
        ctx.save();
        ctx.strokeStyle = `rgba(212, 162, 89, ${(0.55 + 0.35 * pulse).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.0, 1.5 * tileScale, 1.5 * s);
        ctx.beginPath();
        ctx.moveTo(x + (v0x - x) * f, y + (v0y - y) * f);
        ctx.lineTo(x + (v1x - x) * f, y + (v1y - y) * f);
        ctx.lineTo(x + (v2x - x) * f, y + (v2y - y) * f);
        ctx.lineTo(x + (v3x - x) * f, y + (v3y - y) * f);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // 4. Diamond tactical highlight edges (omit default grid borders in Cavern tile mode
      // so same-elevation tiles connect seamlessly without visible seams)
      if (
        isReachableMove ||
        isInspectedFloor ||
        isHover ||
        isDest ||
        showCurrentTileHighlight ||
        isOnRoute ||
        !usingCavernTexture
      ) {
        const edgeInset = isReachableMove
          ? 0.96
          : isInspectedFloor
            ? 0.965
            : 1.0;
        ctx.beginPath();
        ctx.moveTo(x + (v0x - x) * edgeInset, y + (v0y - y) * edgeInset);
        ctx.lineTo(x + (v1x - x) * edgeInset, y + (v1y - y) * edgeInset);
        ctx.lineTo(x + (v2x - x) * edgeInset, y + (v2y - y) * edgeInset);
        ctx.lineTo(x + (v3x - x) * edgeInset, y + (v3y - y) * edgeInset);
        ctx.closePath();

        if (isReachableMove && isHover) {
          ctx.strokeStyle = 'rgba(180, 255, 242, 0.94)';
          ctx.lineWidth = Math.max(1.0, 2.0 * tileScale, 1.65 * s);
        } else if (isReachableMove) {
          ctx.strokeStyle = 'rgba(62, 220, 232, 0.74)';
          ctx.lineWidth = Math.max(1.0, 1.5 * tileScale, 1.25 * s);
        } else if (isInspectedFloor) {
          const inspPulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 2.4);
          ctx.strokeStyle = `rgba(222, 174, 102, ${(0.76 + 0.14 * inspPulse).toFixed(3)})`;
          ctx.lineWidth = Math.max(1.0, 2.0 * tileScale, 1.55 * s);
        } else if (isHover && (this.interactionMode === 'idle' || this.interactionMode === 'action_menu')) {
          ctx.strokeStyle = isCurrent
            ? 'rgba(54, 230, 194, 0.85)'
            : 'rgba(180, 224, 228, 0.42)';
          ctx.lineWidth = Math.max(1.0, 1.4 * tileScale, 1.2 * s);
        } else if (isDest) {
          ctx.strokeStyle = THEME.tileEdgeDest;
          ctx.lineWidth = Math.max(1.0, 1.4 * tileScale, 1.3 * s);
        } else if (showCurrentTileHighlight) {
          ctx.strokeStyle =
            this.interactionMode !== 'idle'
              ? 'rgba(54, 230, 194, 0.88)'
              : 'rgba(54, 230, 194, 0.48)';
          ctx.lineWidth = Math.max(1.0, 1.4 * tileScale, 1.3 * s);
        } else if (isOnRoute) {
          ctx.strokeStyle = THEME.tileEdgePath;
          ctx.lineWidth = Math.max(1.0, 1.1 * tileScale, 1.05 * s);
        } else {
          ctx.strokeStyle = THEME.tileEdge;
          ctx.lineWidth = Math.max(1.0, 1.0 * tileScale, 1.1 * s);
        }
        ctx.stroke();

        // Subtle inner tarnished-bronze hairline so passive floor inspection stays crisp
        // at all zoom levels and clearly distinct from jade/blue combat overlays
        if (isInspectedFloor) {
          const innerInset = 0.915;
          ctx.beginPath();
          ctx.moveTo(x + (v0x - x) * innerInset, y + (v0y - y) * innerInset);
          ctx.lineTo(x + (v1x - x) * innerInset, y + (v1y - y) * innerInset);
          ctx.lineTo(x + (v2x - x) * innerInset, y + (v2y - y) * innerInset);
          ctx.lineTo(x + (v3x - x) * innerInset, y + (v3y - y) * innerInset);
          ctx.closePath();
          ctx.strokeStyle = 'rgba(244, 208, 148, 0.34)';
          ctx.lineWidth = Math.max(1.0, 1.0 * tileScale, 0.78 * s);
          ctx.stroke();
        }
      }

      // 5. Crisp subtle outer rim highlights ONLY along elevation drop rims & rear arena perimeter
      const isCharcoalPalette =
        this.materialPaletteMode === 'charcoal_cavern';
      const isCharcoalLit = isCharcoalPalette && lighting.id !== 'baseline';
      const step5NeutralYield = SELECTIVE_EDGE_LIGHT_CONFIG.step5NeutralYield;
      for (let k = 0; k < 4; k++) {
        const vCurr = verts[k];
        const vNext = verts[(k + 1) % 4];
        const yieldScale =
          edgeDrops[k] > 0 && localEdgeRimYield[k] > 0
            ? Math.max(0, 1 - localEdgeRimYield[k] * step5NeutralYield)
            : 1;
        if (!edgeIsFront[k] && edgeIsPerimeter[k] && vNext.x > vCurr.x + 0.5) {
          const isUpperLeftLit = vNext.y < vCurr.y;
          ctx.beginPath();
          ctx.moveTo(vCurr.x, vCurr.y);
          ctx.lineTo(vNext.x, vNext.y);
          ctx.strokeStyle = isCharcoalLit
            ? isUpperLeftLit
              ? 'rgba(182, 188, 196, 0.30)'
              : 'rgba(154, 160, 168, 0.19)'
            : isCharcoalPalette
              ? isUpperLeftLit
                ? 'rgba(162, 168, 176, 0.24)'
                : 'rgba(154, 160, 168, 0.20)'
              : isUpperLeftLit
                ? 'rgba(130, 200, 195, 0.28)'
                : 'rgba(130, 200, 195, 0.24)';
          ctx.lineWidth = Math.max(1.0, 1.4 * tileScale, 1.25 * s);
          ctx.stroke();
        } else if (edgeIsFront[k] && edgeDrops[k] >= 2) {
          const isFrontLeft = vNext.y < vCurr.y;
          const baseRgb: readonly [number, number, number] = isCharcoalLit
            ? isFrontLeft
              ? [196, 202, 210]
              : [148, 154, 162]
            : [212, 162, 89];
          const baseAlpha = isCharcoalLit
            ? isFrontLeft
              ? 0.38
              : 0.22
            : isFrontLeft
              ? 0.42
              : 0.3;
          const effAlpha = baseAlpha * yieldScale;
          if (effAlpha >= 0.015) {
            ctx.beginPath();
            ctx.moveTo(vNext.x, vNext.y);
            ctx.lineTo(vCurr.x, vCurr.y);
            ctx.strokeStyle = rgbaTuple(baseRgb, effAlpha);
            ctx.lineWidth = Math.max(1.0, 1.4 * tileScale, 1.15 * s);
            ctx.stroke();
          }
        } else if (usingCavernTexture && edgeIsFront[k] && edgeDrops[k] === 1) {
          const isFrontLeft = vNext.y < vCurr.y;
          const baseRgb: readonly [number, number, number] = isCharcoalLit
            ? isFrontLeft
              ? [188, 194, 202]
              : [146, 152, 160]
            : isCharcoalPalette
              ? isFrontLeft
                ? [176, 182, 190]
                : [154, 160, 168]
              : isFrontLeft
                ? [168, 214, 212]
                : [148, 196, 198];
          const baseAlpha = isCharcoalLit
            ? isFrontLeft
              ? 0.34
              : 0.18
            : isCharcoalPalette
              ? isFrontLeft
                ? 0.28
                : 0.2
              : isFrontLeft
                ? 0.28
                : 0.2;
          const effAlpha = baseAlpha * yieldScale;
          if (effAlpha >= 0.015) {
            ctx.beginPath();
            ctx.moveTo(vNext.x, vNext.y);
            ctx.lineTo(vCurr.x, vCurr.y);
            ctx.strokeStyle = rgbaTuple(baseRgb, effAlpha);
            ctx.lineWidth = Math.max(1.0, 1.2 * tileScale, 0.95 * s);
            ctx.stroke();
          }
        } else if (usingCavernTexture && !edgeIsFront[k] && edgeDrops[k] > 0) {
          const isUpperLeftLit = vNext.y < vCurr.y;
          const baseRgb: readonly [number, number, number] = isCharcoalLit
            ? edgeDrops[k] >= 2
              ? isUpperLeftLit
                ? [192, 198, 206]
                : [154, 160, 168]
              : isUpperLeftLit
                ? [180, 186, 194]
                : [148, 154, 162]
            : edgeDrops[k] >= 2
              ? [212, 162, 89]
              : isCharcoalPalette
                ? [158, 164, 172]
                : [155, 204, 204];
          const baseAlpha = isCharcoalLit
            ? edgeDrops[k] >= 2
              ? isUpperLeftLit
                ? 0.32
                : 0.18
              : isUpperLeftLit
                ? 0.26
                : 0.15
            : edgeDrops[k] >= 2
              ? 0.24
              : 0.18;
          const effAlpha = baseAlpha * yieldScale;
          if (effAlpha >= 0.015) {
            ctx.beginPath();
            ctx.moveTo(vCurr.x, vCurr.y);
            ctx.lineTo(vNext.x, vNext.y);
            ctx.strokeStyle = rgbaTuple(baseRgb, effAlpha);
            ctx.lineWidth = Math.max(1.0, 1.1 * tileScale, 0.85 * s);
            ctx.stroke();
          }
        }
      }
    };

    // Unified deterministic back-to-front draw list sorted strictly by rotated depth (rotX + rotY)
    // Layer order at identical depth:
    //   0: terrain tile + dynamic cliffs
    //   1: low-profile ground props (rubble, mineral crust — strictly below path & unit shadows)
    //   2: floor pulse rings, move preview segments & destination markers
    //   3: Veyrath & upright prop surface-locked ground contact shadows
    //   4: Veyrath's sprite & upright depth-sorted cavern props (pillars, crystal)
    //   5: deferred higher-elevation neighboring monoliths at tall entity depth slices
    //   6: ground props hosted on a deferred (layer 5) elevated tile
    //   7: upright prop shadows hosted on a deferred (layer 5) elevated tile
    //   8: upright prop bodies hosted on a deferred (layer 5) elevated tile
    type RenderItem =
      | {
          kind: 'tile';
          col: number;
          row: number;
          depthKey: number;
          layer: number;
          elev: number;
          tieBreakX: number;
        }
      | {
          kind: 'ground_prop';
          prop: ScenePropPlacement;
          sprite: ExtractedPropSprite;
          depthKey: number;
          layer: 1 | 6;
          elev: number;
          tieBreakX: number;
        }
      | {
          kind: 'ring';
          ring: StepRing;
          depthKey: number;
          layer: 2;
          elev: number;
          tieBreakX: number;
        }
      | {
          kind: 'preview_seg';
          from: Readonly<GridCoord>;
          to: Readonly<GridCoord>;
          next: Readonly<GridCoord> | null;
          depthKey: number;
          layer: 2;
          elev: number;
          tieBreakX: number;
        }
      | {
          kind: 'preview_dest';
          coord: Readonly<GridCoord>;
          depthKey: number;
          layer: 2;
          elev: number;
          tieBreakX: number;
        }
      | {
          kind: 'shadow';
          depthKey: number;
          layer: 3;
          elev: number;
          tieBreakX: number;
        }
      | {
          kind: 'prop_shadow';
          prop: ScenePropPlacement;
          sprite: ExtractedPropSprite;
          depthKey: number;
          layer: 3 | 7;
          elev: number;
          tieBreakX: number;
        }
      | {
          kind: 'body';
          depthKey: number;
          layer: 4;
          elev: number;
          tieBreakX: number;
        }
      | {
          kind: 'prop_body';
          prop: ScenePropPlacement;
          sprite: ExtractedPropSprite;
          depthKey: number;
          layer: 4 | 8;
          elev: number;
          tieBreakX: number;
        }
      | {
          kind: 'atmosphere_mote';
          particle: CavernAtmosphericParticle;
          worldX: number;
          worldY: number;
          depthKey: number;
          layer: 4 | 9;
          elev: number;
          tieBreakX: number;
        }
      | {
          kind: 'overhead_shaft_ribbon';
          ribbon: OverheadShaftSubRay;
          depthKey: number;
          layer: 4 | 9;
          elev: number;
          tieBreakX: number;
        };

    const quantizeDepth = (d: number) => Math.round(d * 1000) / 1000;
    const bodyDepthKey = quantizeDepth(bodyRenderDepth);
    const shadowDepthKey = quantizeDepth(shadowRenderDepth);
    const bodyElevCutoff = Math.floor(this.visualElev + 0.35);

    const propAtlas = this.propsPreviewEnabled
      ? this.resolvePreparedPropAtlas(assets)
      : null;
    const propAtlasV2 = this.propsPreviewEnabled
      ? this.resolvePreparedPropAtlasV2(assets)
      : null;

    // Minimal generalization of `deferAboveBody`: track minimum tall-entity elevation cutoff
    // per exact rotated depth slice (Veyrath + upright props locked to integer host tiles
    // when Props: On; reduces identically to Veyrath's single check when Props: Off).
    const minTallEntityElevByDepthKey = new Map<number, number>();
    const registerTallEntityDepth = (dKey: number, elevCutoff: number) => {
      const prev = minTallEntityElevByDepthKey.get(dKey);
      if (prev === undefined || elevCutoff < prev) {
        minTallEntityElevByDepthKey.set(dKey, elevCutoff);
      }
    };
    if (!this.rotAnimActive) {
      registerTallEntityDepth(bodyDepthKey, bodyElevCutoff);
      if (this.propsPreviewEnabled) {
        for (let i = 0; i < EXPERIMENT2_TEST_PROPS.length; i += 1) {
          const prop = EXPERIMENT2_TEST_PROPS[i];
          if (prop.placementKind !== 'upright') continue;
          if (
            prop.col < 0 ||
            prop.col >= this.cols ||
            prop.row < 0 ||
            prop.row >= this.rows
          ) {
            continue;
          }
          const pElev = this.getTileElevation(prop.col, prop.row);
          registerTallEntityDepth(
            quantizeDepth(this.getRotatedDepth(prop.col, prop.row)),
            pElev,
          );
        }
      }
    }

    // Conservative world-space viewport culling bounds (expanded top margin >= 190 px
    // ensures tall ~146 px basalt pillars seated +18..21 px forward never clip prematurely)
    const safeZoom = Math.max(0.05, this.camZoom);
    const visMinX = this.camX - this.viewCenterX / safeZoom;
    const visMaxX = this.camX + (this.canvasW - this.viewCenterX) / safeZoom;
    const visMinY = this.camY - this.viewCenterY / safeZoom;
    const visMaxY = this.camY + (this.canvasH - this.viewCenterY) / safeZoom;
    const cullMarginX = this.tileW * 1.1;
    const cullMarginTop = Math.max(this.tileH * 1.2, 190);
    const cullMarginBottom =
      this.tileH * 1.2 +
      skirtH +
      this.battlefieldGrid.getHighestTileElevation() * this.stepH;

    const deferredTileKeys = new Set<string>();
    const items: RenderItem[] = [];
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const {rotX, rotY} = this.getRotatedGrid(col, row);
        const tileElev = this.getTileElevation(col, row);
        const wx = (rotX - rotY) * halfW;
        const wy = (rotX + rotY) * halfH - tileElev * this.stepH;
        if (
          wx + cullMarginX < visMinX ||
          wx - cullMarginX > visMaxX ||
          wy + cullMarginBottom < visMinY ||
          wy - cullMarginTop > visMaxY
        ) {
          continue;
        }
        const depthKey = quantizeDepth(rotX + rotY);
        const isActiveStepTile =
          (activeSegFrom !== null &&
            activeSegFrom.col === col &&
            activeSegFrom.row === row) ||
          (activeSegTo !== null &&
            activeSegTo.col === col &&
            activeSegTo.row === row);
        const minTallElev = !this.rotAnimActive
          ? minTallEntityElevByDepthKey.get(depthKey)
          : undefined;
        const deferAboveBody =
          minTallElev !== undefined &&
          !isActiveStepTile &&
          tileElev > minTallElev;
        if (deferAboveBody) {
          deferredTileKeys.add(`${col},${row}`);
        }

        items.push({
          kind: 'tile',
          col,
          row,
          depthKey,
          layer: deferAboveBody ? 5 : 0,
          elev: tileElev,
          tieBreakX: rotX - rotY,
        });
      }
    }

    if (this.propsPreviewEnabled && (propAtlas || propAtlasV2)) {
      const v1SpriteSet = propAtlas
        ? !this.propTonalGradingEnabled
          ? propAtlas.raw
          : this.materialPaletteMode === 'charcoal_cavern'
            ? propAtlas.charcoalGraded
            : propAtlas.graded
        : null;
      const v2SpriteSet = propAtlasV2
        ? !this.propTonalGradingEnabled
          ? propAtlasV2.raw
          : this.materialPaletteMode === 'charcoal_cavern'
            ? propAtlasV2.charcoalGraded
            : propAtlasV2.graded
        : null;
      for (let i = 0; i < EXPERIMENT2_TEST_PROPS.length; i += 1) {
        const prop = EXPERIMENT2_TEST_PROPS[i];
        if (
          prop.col < 0 ||
          prop.col >= this.cols ||
          prop.row < 0 ||
          prop.row >= this.rows
        ) {
          continue;
        }
        const sprite = this.resolveScenePropSprite(
          prop,
          v1SpriteSet,
          v2SpriteSet,
        );
        if (!sprite) continue;

        const pElev = this.getTileElevation(prop.col, prop.row);
        // Lock depthKey & tieBreakX strictly to the integer host tile (prop.col, prop.row)
        // so a prop can NEVER sort behind its own host floor diamond at any rotation or tween.
        const hostRot = this.getRotatedGrid(prop.col, prop.row);
        const pCol = prop.col + (prop.offsetCol ?? 0);
        const pRow = prop.row + (prop.offsetRow ?? 0);
        const visualRot = this.getRotatedGrid(pCol, pRow);
        const wx = (visualRot.rotX - visualRot.rotY) * halfW;
        const wy = (visualRot.rotX + visualRot.rotY) * halfH - pElev * this.stepH;
        if (
          wx + cullMarginX < visMinX ||
          wx - cullMarginX > visMaxX ||
          wy + cullMarginBottom < visMinY ||
          wy - cullMarginTop > visMaxY
        ) {
          continue;
        }

        const pDepthKey = quantizeDepth(hostRot.rotX + hostRot.rotY);
        const pTieX = hostRot.rotX - hostRot.rotY;
        const hostDeferred = deferredTileKeys.has(`${prop.col},${prop.row}`);

        if (prop.placementKind === 'ground') {
          items.push({
            kind: 'ground_prop',
            prop,
            sprite,
            depthKey: pDepthKey,
            layer: hostDeferred ? 6 : 1,
            elev: pElev,
            tieBreakX: pTieX,
          });
        } else {
          items.push({
            kind: 'prop_shadow',
            prop,
            sprite,
            depthKey: pDepthKey,
            layer: hostDeferred ? 7 : 3,
            elev: pElev,
            tieBreakX: pTieX,
          });
          items.push({
            kind: 'prop_body',
            prop,
            sprite,
            depthKey: pDepthKey,
            layer: hostDeferred ? 8 : 4,
            elev: pElev,
            tieBreakX: pTieX,
          });
        }
      }
    }

    for (const ring of this.stepRings) {
      const {rotX, rotY} = this.getRotatedGrid(ring.col, ring.row);
      items.push({
        kind: 'ring',
        ring,
        depthKey: quantizeDepth(rotX + rotY),
        layer: 2,
        elev: ring.elev,
        tieBreakX: rotX - rotY,
      });
    }

    if (activePreviewPath.length > 1) {
      for (let i = 0; i < activePreviewPath.length - 1; i++) {
        const from = activePreviewPath[i];
        const to = activePreviewPath[i + 1];
        const next =
          i + 2 < activePreviewPath.length ? activePreviewPath[i + 2] : null;
        const fromRot = this.getRotatedGrid(from.col, from.row);
        const toRot = this.getRotatedGrid(to.col, to.row);
        const fromDepth = fromRot.rotX + fromRot.rotY;
        const toDepth = toRot.rotX + toRot.rotY;
        const fromElev = this.getTileElevation(from.col, from.row);
        const toElev = this.getTileElevation(to.col, to.row);
        items.push({
          kind: 'preview_seg',
          from,
          to,
          next,
          depthKey: quantizeDepth(Math.max(fromDepth, toDepth)),
          layer: 2,
          elev: Math.max(fromElev, toElev),
          tieBreakX:
            (fromRot.rotX - fromRot.rotY + (toRot.rotX - toRot.rotY)) * 0.5,
        });
      }
      const previewDest = activePreviewPath[activePreviewPath.length - 1];
      const destRot = this.getRotatedGrid(previewDest.col, previewDest.row);
      items.push({
        kind: 'preview_dest',
        coord: previewDest,
        depthKey: quantizeDepth(destRot.rotX + destRot.rotY),
        layer: 2,
        elev: this.getTileElevation(previewDest.col, previewDest.row) + 0.01,
        tieBreakX: destRot.rotX - destRot.rotY,
      });
    }

    const veyRot = this.getRotatedGrid(this.visualCol, this.visualRow);
    items.push({
      kind: 'shadow',
      depthKey: shadowDepthKey,
      layer: 3,
      elev: this.visualElev,
      tieBreakX: veyRot.rotX - veyRot.rotY,
    });
    items.push({
      kind: 'body',
      depthKey: bodyDepthKey,
      layer: 4,
      elev: this.visualElev,
      tieBreakX: veyRot.rotX - veyRot.rotY,
    });

    if (this.atmospherePreviewEnabled) {
      const motes = this.cavernAtmosphere.getParticles();
      for (let i = 0; i < motes.length; i += 1) {
        const p = motes[i];
        if (!p.visibleInAir) continue;
        const continuousRot = this.getRotatedGrid(p.col, p.row);
        const wx = (continuousRot.rotX - continuousRot.rotY) * halfW;
        const wy =
          (continuousRot.rotX + continuousRot.rotY) * halfH - p.z * this.stepH;
        if (
          wx + cullMarginX < visMinX ||
          wx - cullMarginX > visMaxX ||
          wy + cullMarginBottom < visMinY ||
          wy - cullMarginTop > visMaxY
        ) {
          continue;
        }
        const hostCol = Math.round(p.col);
        const hostRow = Math.round(p.row);
        const hostRot = this.getRotatedGrid(hostCol, hostRow);
        const hostTileDepthKey = quantizeDepth(hostRot.rotX + hostRot.rotY);
        const continuousDepthKey = quantizeDepth(
          continuousRot.rotX + continuousRot.rotY,
        );
        // Clamp strictly against host floor diamond so motes hovering over the back half
        // of their host tile are never overpainted by their own floor, while foreground cliffs,
        // pillars, crystal, and Veyrath strictly in front still occlude them naturally.
        const pDepthKey = Math.max(continuousDepthKey, hostTileDepthKey);
        const hostTileElev =
          this.battlefieldGrid.getTile(hostCol, hostRow)?.elevation ?? 0;
        const moteLayer: 4 | 9 = deferredTileKeys.has(`${hostCol},${hostRow}`)
          ? 9
          : 4;
        items.push({
          kind: 'atmosphere_mote',
          particle: p,
          worldX: wx,
          worldY: wy,
          depthKey: pDepthKey,
          layer: moteLayer,
          elev: hostTileElev,
          tieBreakX: continuousRot.rotX - continuousRot.rotY,
        });
      }
    }

    if (
      this.overheadRayPreviewEnabled &&
      this.localLightingEnabled &&
      lighting.localLighting.supported &&
      lighting.id !== 'baseline'
    ) {
      const ribbons = this.resolveOverheadShaftRibbons();
      for (let i = 0; i < ribbons.length; i += 1) {
        const ribbon = ribbons[i];
        const pBot = this.gridToWorld(
          ribbon.hitCol,
          ribbon.hitRow,
          ribbon.hitZ,
        );
        const pTop = this.gridToWorld(
          ribbon.topCol,
          ribbon.topRow,
          ribbon.topZ,
        );
        const halfW =
          Math.max(ribbon.baseHalfWidthFrac, ribbon.topHalfWidthFrac) *
          this.tileW;
        const minX = Math.min(pBot.x, pTop.x) - halfW;
        const maxX = Math.max(pBot.x, pTop.x) + halfW;
        const minY = Math.min(pBot.y, pTop.y);
        const maxY = Math.max(pBot.y, pTop.y) + 20;
        if (
          maxX < visMinX - cullMarginX ||
          minX > visMaxX + cullMarginX ||
          maxY < visMinY - cullMarginTop ||
          minY > visMaxY + cullMarginBottom
        ) {
          continue;
        }
        const hitRot = this.getRotatedGrid(ribbon.hitCol, ribbon.hitRow);
        const hostRot = this.getRotatedGrid(ribbon.hostCol, ribbon.hostRow);
        const ribbonDepthKey = Math.max(
          quantizeDepth(hitRot.rotX + hitRot.rotY),
          quantizeDepth(hostRot.rotX + hostRot.rotY),
        );
        const hostKey = `${ribbon.hostCol},${ribbon.hostRow}`;
        const ribbonLayer: 4 | 9 = deferredTileKeys.has(hostKey) ? 9 : 4;
        items.push({
          kind: 'overhead_shaft_ribbon',
          ribbon,
          depthKey: ribbonDepthKey,
          layer: ribbonLayer,
          elev: ribbon.hostElev,
          tieBreakX: hitRot.rotX - hitRot.rotY,
        });
      }
    }

    const getLayer4TieOrder = (item: RenderItem): number => {
      if (
        item.kind === 'prop_body' &&
        !item.prop.blockingObstacleId &&
        item.depthKey === bodyDepthKey &&
        item.elev === bodyElevCutoff
      ) {
        return 0;
      }
      if (item.kind === 'overhead_shaft_ribbon') {
        return 2;
      }
      if (
        item.kind === 'atmosphere_mote' &&
        item.particle.z > item.elev + 1.5
      ) {
        return 3;
      }
      return 1;
    };

    items.sort(
      (a, b) =>
        a.depthKey - b.depthKey ||
        a.layer - b.layer ||
        a.elev - b.elev ||
        (a.layer === 4 ? getLayer4TieOrder(a) - getLayer4TieOrder(b) : 0) ||
        a.tieBreakX - b.tieBreakX,
    );

    for (const item of items) {
      if (item.kind === 'tile') {
        drawTileAt(item.col, item.row);
      } else if (item.kind === 'ground_prop') {
        this.drawSceneProp(ctx, item.prop, item.sprite);
      } else if (item.kind === 'ring') {
        this.drawSingleFloorRing(ctx, item.ring);
      } else if (item.kind === 'preview_seg') {
        this.drawPreviewPathSegment(ctx, item.from, item.to, item.next);
      } else if (item.kind === 'preview_dest') {
        this.drawPreviewPathDestination(
          ctx,
          item.coord,
          axisColX,
          axisColY,
          axisRowX,
          axisRowY,
        );
      } else if (item.kind === 'shadow') {
        this.drawVeyrathShadow(ctx, assets);
      } else if (item.kind === 'prop_shadow') {
        this.drawPropShadow(ctx, item.prop, item.sprite);
      } else if (item.kind === 'prop_body') {
        this.drawSceneProp(ctx, item.prop, item.sprite);
      } else if (item.kind === 'atmosphere_mote') {
        this.drawAtmosphericParticle(
          ctx,
          item.particle,
          item.worldX,
          item.worldY,
          lighting,
        );
      } else if (item.kind === 'overhead_shaft_ribbon') {
        this.drawOverheadShaftRibbon(ctx, item.ribbon);
      } else {
        this.drawVeyrathSprite(ctx, assets);
      }
    }
  }

  /**
   * Renders one softly feathered, layered volumetric sub-ray ribbon inside the
   * depth-sorted painter's-order pass ("2.5HD Fusion — Sculpted Pixel Diorama"):
   * - Zero blur filters, zero `getImageData()`, zero offscreen canvases, zero per-frame allocs.
   * - Outer volumetric veil + narrower concentric inner light core + faint core filament
   *   prevent hard polygon edges and barcode striping while feathering seamlessly to 0 alpha
   *   across the upper cavern darkness.
   */
  private drawOverheadShaftRibbon(
    ctx: CanvasRenderingContext2D,
    ribbon: OverheadShaftSubRay,
  ): void {
    const pBot = this.gridToWorld(ribbon.hitCol, ribbon.hitRow, ribbon.hitZ);
    const pTop = this.gridToWorld(ribbon.topCol, ribbon.topRow, ribbon.topZ);
    const ax = pBot.x - pTop.x;
    const ay = pBot.y - pTop.y;
    const axisLen = Math.hypot(ax, ay);
    if (
      !Number.isFinite(pBot.x) ||
      !Number.isFinite(pBot.y) ||
      !Number.isFinite(pTop.x) ||
      !Number.isFinite(pTop.y) ||
      !Number.isFinite(axisLen) ||
      axisLen < 2
    ) {
      return;
    }

    const cfg = OVERHEAD_LIGHT_SHAFT_TEST_CONFIG;
    const nx = -ay / axisLen;
    const ny = ax / axisLen;
    const botHW = ribbon.baseHalfWidthFrac * this.tileW;
    const topHW = ribbon.topHalfWidthFrac * this.tileW;

    // Ultra-restrained near-static organic shimmer
    const shimmer = 0.965 + 0.035 * Math.sin(this.elapsedTime * 0.65 + ribbon.phase);
    const effAlpha = ribbon.baseAlpha * shimmer;
    if (!Number.isFinite(effAlpha) || effAlpha <= 0.001) {
      return;
    }

    const outerRgb: readonly [number, number, number] = [
      Math.round(
        cfg.shaftRgb[0] +
          (cfg.shaftCoreRgb[0] - cfg.shaftRgb[0]) * ribbon.coreMix,
      ),
      Math.round(
        cfg.shaftRgb[1] +
          (cfg.shaftCoreRgb[1] - cfg.shaftRgb[1]) * ribbon.coreMix,
      ),
      Math.round(
        cfg.shaftRgb[2] +
          (cfg.shaftCoreRgb[2] - cfg.shaftRgb[2]) * ribbon.coreMix,
      ),
    ];
    const coreRgb = cfg.shaftCoreRgb;

    const fadeMidStop = Math.max(0.28, Math.min(0.65, cfg.upperFadeFraction));
    const fadeLowStop = fadeMidStop * 0.56;
    const shoulderX = pTop.x + ax * 0.96;
    const shoulderY = pTop.y + ay * 0.96;
    const tipCtrlX = pBot.x + (ax / axisLen) * Math.min(6, botHW * 0.14);
    const tipCtrlY = pBot.y + (ay / axisLen) * Math.min(6, botHW * 0.14);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // Layer 1 — Soft Outer Volumetric Veil (1.0x width, 0.45 * baseAlpha)
    const aOuter = effAlpha * 0.45;
    const outerGrad = ctx.createLinearGradient(pTop.x, pTop.y, pBot.x, pBot.y);
    outerGrad.addColorStop(0.0, rgbaTuple(outerRgb, 0));
    outerGrad.addColorStop(fadeLowStop, rgbaTuple(outerRgb, aOuter * 0.18));
    outerGrad.addColorStop(fadeMidStop, rgbaTuple(outerRgb, aOuter * 0.58));
    outerGrad.addColorStop(0.86, rgbaTuple(outerRgb, aOuter));
    outerGrad.addColorStop(0.97, rgbaTuple(outerRgb, aOuter * 0.68));
    outerGrad.addColorStop(1.0, rgbaTuple(outerRgb, 0));

    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.moveTo(pTop.x - nx * topHW, pTop.y - ny * topHW);
    ctx.lineTo(pTop.x + nx * topHW, pTop.y + ny * topHW);
    ctx.lineTo(shoulderX + nx * botHW, shoulderY + ny * botHW);
    ctx.quadraticCurveTo(
      tipCtrlX,
      tipCtrlY,
      shoulderX - nx * botHW,
      shoulderY - ny * botHW,
    );
    ctx.closePath();
    ctx.fill();

    // Layer 2 — Narrower Concentric Inner Light Core (0.52x width, 0.78 * baseAlpha)
    const coreTopHW = topHW * 0.52;
    const coreBotHW = botHW * 0.52;
    const aCore = effAlpha * 0.78;
    const coreGrad = ctx.createLinearGradient(pTop.x, pTop.y, pBot.x, pBot.y);
    coreGrad.addColorStop(0.0, rgbaTuple(coreRgb, 0));
    coreGrad.addColorStop(fadeLowStop, rgbaTuple(coreRgb, aCore * 0.18));
    coreGrad.addColorStop(fadeMidStop, rgbaTuple(coreRgb, aCore * 0.58));
    coreGrad.addColorStop(0.86, rgbaTuple(coreRgb, aCore));
    coreGrad.addColorStop(0.97, rgbaTuple(coreRgb, aCore * 0.68));
    coreGrad.addColorStop(1.0, rgbaTuple(coreRgb, 0));

    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.moveTo(pTop.x - nx * coreTopHW, pTop.y - ny * coreTopHW);
    ctx.lineTo(pTop.x + nx * coreTopHW, pTop.y + ny * coreTopHW);
    ctx.lineTo(shoulderX + nx * coreBotHW, shoulderY + ny * coreBotHW);
    ctx.quadraticCurveTo(
      tipCtrlX,
      tipCtrlY,
      shoulderX - nx * coreBotHW,
      shoulderY - ny * coreBotHW,
    );
    ctx.closePath();
    ctx.fill();

    // Layer 3 — Subtle Pixel-Scale Internal Light Filament (core ribbons only)
    if (ribbon.coreMix >= 0.55) {
      const aFil = effAlpha * 0.22;
      const filGrad = ctx.createLinearGradient(pTop.x, pTop.y, pBot.x, pBot.y);
      filGrad.addColorStop(0.0, rgbaTuple(coreRgb, 0));
      filGrad.addColorStop(0.45, rgbaTuple(coreRgb, 0));
      filGrad.addColorStop(0.64, rgbaTuple(coreRgb, aFil * 0.72));
      filGrad.addColorStop(0.86, rgbaTuple(coreRgb, aFil));
      filGrad.addColorStop(0.93, rgbaTuple(coreRgb, aFil * 0.4));
      filGrad.addColorStop(1.0, rgbaTuple(coreRgb, 0));

      ctx.strokeStyle = filGrad;
      ctx.lineWidth = Math.max(1, 1.25 * (this.tileW / 112));
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(pTop.x, pTop.y);
      ctx.lineTo(pBot.x, pBot.y);
      ctx.stroke();
    }

    // Landing Touch Scatter (ultra-restrained kiss on interrupted H1/H2 ledges or pillar crowns)
    if (ribbon.hitElevatedOrObstacle) {
      const rx = Math.max(1, botHW * 0.65);
      const ry = Math.max(1, botHW * 0.3);
      const scatterAlpha = effAlpha * 0.55;
      if (Number.isFinite(rx) && Number.isFinite(ry) && scatterAlpha > 0.002) {
        ctx.save();
        ctx.translate(pBot.x, pBot.y);
        ctx.scale(1, ry / rx);
        const scatterGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        scatterGrad.addColorStop(0.0, rgbaTuple(coreRgb, scatterAlpha));
        scatterGrad.addColorStop(0.55, rgbaTuple(outerRgb, scatterAlpha * 0.42));
        scatterGrad.addColorStop(1.0, rgbaTuple(outerRgb, 0));
        ctx.fillStyle = scatterGrad;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(0, rx), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  /**
   * Renders one crisp pixel-art suspended dust or mineral mote inside the depth-sorted
   * world-space pass ("2.5HD Fusion — Sculpted Pixel Diorama"): whisper-quiet in dark
   * recesses, gently catching localized light tint when drifting through illuminated air
   * (zero blur, zero bloom blobs, zero haze).
   */
  private drawAtmosphericParticle(
    ctx: CanvasRenderingContext2D,
    p: CavernAtmosphericParticle,
    worldX: number,
    worldY: number,
    lighting: EnvironmentLightingProfile,
  ): void {
    const cfg = CAVERN_ATMOSPHERE_CONFIG;
    const breathe =
      0.78 + 0.22 * Math.sin(this.elapsedTime * p.pulseFreq + p.pulsePhase);
    const tierMod =
      p.depthTier === 0 ? 0.78 : p.depthTier === 1 ? 0.92 : 1.0;

    let unlitAlpha =
      (cfg.unlitAlphaMin +
        (cfg.unlitAlphaMax - cfg.unlitAlphaMin) * p.baseVisibility) *
      breathe *
      tierMod;
    if (lighting.id === 'baseline') {
      unlitAlpha *= cfg.baselineLightingAlphaScale;
    }

    const isLit =
      this.isLocalLightingActive(lighting) && p.normalizedLight > 0.01;
    const litFactor = isLit
      ? Math.min(1, Math.pow(p.normalizedLight, 0.72))
      : 0;

    const litVisWeight = 0.76 + 0.24 * p.baseVisibility;
    const alpha = Math.min(
      cfg.maxParticleAlpha,
      unlitAlpha +
        litFactor *
          cfg.litAlphaBoostMax *
          litVisWeight *
          (0.88 + 0.12 * breathe),
    );
    if (!Number.isFinite(alpha) || alpha <= 0.003) {
      return;
    }

    const baseRgb: readonly [number, number, number] =
      this.materialPaletteMode === 'charcoal_cavern'
        ? cfg.dustBaseRgb
        : ([148, 162, 178] as const);

    const mix = cfg.lightTintMix;
    const catchR = cfg.dustLitCoreRgb[0] * (1 - mix) + p.lightR * mix;
    const catchG = cfg.dustLitCoreRgb[1] * (1 - mix) + p.lightG * mix;
    const catchB = cfg.dustLitCoreRgb[2] * (1 - mix) + p.lightB * mix;

    const r = Math.max(
      0,
      Math.min(255, Math.round(baseRgb[0] + (catchR - baseRgb[0]) * litFactor)),
    );
    const g = Math.max(
      0,
      Math.min(255, Math.round(baseRgb[1] + (catchG - baseRgb[1]) * litFactor)),
    );
    const b = Math.max(
      0,
      Math.min(255, Math.round(baseRgb[2] + (catchB - baseRgb[2]) * litFactor)),
    );

    const pxUnit = Math.max(1, Math.round(this.tileW / 112));
    const sx = Math.round(worldX);
    const sy = Math.round(worldY);
    if (!Number.isFinite(sx) || !Number.isFinite(sy)) {
      return;
    }

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = rgbaTuple([r, g, b], alpha);

    if (litFactor < 0.14) {
      // Unlit dark cavern air: tiny crisp 1x1 specks (2x1 only for tier 2) at whisper-subtle opacity
      if (p.depthTier === 2) {
        ctx.fillRect(sx, sy, pxUnit * 2, pxUnit);
      } else {
        ctx.fillRect(sx, sy, pxUnit, pxUnit);
      }
    } else if (p.depthTier === 0) {
      // Deep fine dust: crisp 2x1 (or 1x2) speck stepping to 2x2 body + 2x1/1x2 core when strongly lit
      const isVertical = (p.id & 1) === 1;
      if (litFactor < 0.4) {
        ctx.fillStyle = rgbaTuple([r, g, b], alpha * 0.78);
        ctx.fillRect(
          isVertical ? sx : sx + pxUnit,
          isVertical ? sy + pxUnit : sy,
          pxUnit,
          pxUnit,
        );
        ctx.fillStyle = rgbaTuple([r, g, b], alpha);
        ctx.fillRect(sx, sy, pxUnit, pxUnit);
      } else {
        ctx.fillStyle = rgbaTuple([r, g, b], alpha * 0.5);
        if (isVertical) {
          ctx.fillRect(sx + pxUnit, sy, pxUnit, pxUnit * 2);
          ctx.fillStyle = rgbaTuple([r, g, b], alpha);
          ctx.fillRect(sx, sy, pxUnit, pxUnit * 2);
        } else {
          ctx.fillRect(sx, sy + pxUnit, pxUnit * 2, pxUnit);
          ctx.fillStyle = rgbaTuple([r, g, b], alpha);
          ctx.fillRect(sx, sy, pxUnit * 2, pxUnit);
        }
      }
    } else if (p.depthTier === 1) {
      // Mid-field dust / mineral fleck: crisp 2x2 stepping to 3x2 (or 2x3) with tapered edge + pale mineral core
      const isVertical = (p.id & 1) === 1;
      if (litFactor < 0.35) {
        ctx.fillStyle = rgbaTuple([r, g, b], alpha * 0.56);
        ctx.fillRect(sx + pxUnit, sy, pxUnit, pxUnit);
        ctx.fillRect(sx, sy + pxUnit, pxUnit * 2, pxUnit);
        ctx.fillStyle = rgbaTuple([r, g, b], alpha);
        ctx.fillRect(sx, sy, pxUnit, pxUnit);
      } else {
        const coreRgb: readonly [number, number, number] = [
          Math.min(255, r + 16),
          Math.min(255, g + 18),
          Math.min(255, b + 18),
        ];
        const coreAlpha = Math.min(cfg.maxParticleAlpha, alpha);
        ctx.fillStyle = rgbaTuple([r, g, b], alpha * 0.42);
        if (isVertical) {
          ctx.fillRect(sx, sy + pxUnit * 2, pxUnit, pxUnit);
          ctx.fillRect(sx + pxUnit, sy, pxUnit, pxUnit * 3);
          ctx.fillStyle = rgbaTuple(coreRgb, coreAlpha);
          ctx.fillRect(sx, sy, pxUnit, pxUnit * 2);
        } else {
          ctx.fillRect(sx + pxUnit * 2, sy, pxUnit, pxUnit);
          ctx.fillRect(sx, sy + pxUnit, pxUnit * 3, pxUnit);
          ctx.fillStyle = rgbaTuple(coreRgb, coreAlpha);
          ctx.fillRect(sx, sy, pxUnit * 2, pxUnit);
        }
      }
    } else {
      // Closest mineral fragment: crisp 2x2 stepping to chamfered 3x3 cross-fleck with 2x2 body + 1x1 pale catchlight
      const coreRgb: readonly [number, number, number] = [
        Math.min(255, r + 18),
        Math.min(255, g + 20),
        Math.min(255, b + 20),
      ];
      const coreAlpha = Math.min(cfg.maxParticleAlpha, alpha);
      if (litFactor < 0.3) {
        ctx.fillStyle = rgbaTuple([r, g, b], alpha * 0.58);
        ctx.fillRect(sx + pxUnit, sy, pxUnit, pxUnit);
        ctx.fillRect(sx, sy + pxUnit, pxUnit * 2, pxUnit);
        ctx.fillStyle = rgbaTuple(coreRgb, coreAlpha);
        ctx.fillRect(sx, sy, pxUnit, pxUnit);
      } else {
        const flipX = (p.id & 1) === 1;
        // Tapered cross-arm tips (0.36 * alpha) — chamfered 3x3 cross silhouette without a clunky 3x3 block
        ctx.fillStyle = rgbaTuple([r, g, b], alpha * 0.36);
        ctx.fillRect(sx, sy - pxUnit, pxUnit, pxUnit);
        ctx.fillRect(flipX ? sx + pxUnit : sx - pxUnit, sy, pxUnit, pxUnit);
        // Inner 2x2 mineral body excluding core (0.62 * alpha)
        ctx.fillStyle = rgbaTuple([r, g, b], alpha * 0.62);
        if (flipX) {
          ctx.fillRect(sx - pxUnit, sy, pxUnit, pxUnit);
          ctx.fillRect(sx - pxUnit, sy + pxUnit, pxUnit * 2, pxUnit);
        } else {
          ctx.fillRect(sx + pxUnit, sy, pxUnit, pxUnit);
          ctx.fillRect(sx, sy + pxUnit, pxUnit * 2, pxUnit);
        }
        // Crisp 1x1 pale mineral catchlight core (strictly <= maxParticleAlpha)
        ctx.fillStyle = rgbaTuple(coreRgb, coreAlpha);
        ctx.fillRect(sx, sy, pxUnit, pxUnit);
      }
    }

    ctx.restore();
  }

  /**
   * Maps either "Damp cavern tile" (`new_asset_1796955742674`) or "Cavern tile 2"
   * (`new_asset_1796955176384`) faithfully onto a single walkable 2:1 dimetric diamond
   * tile top via exact 2D affine projection onto the tile's rotated diamond corners
   * `(v0, v1, v2, v3)` with deterministic 90° quarter-turn UV orientation.
   * Deliberately avoids heavy color re-tinting or synthetic fracture overlays so both
   * assets remain directly and authentically comparable, while retaining a subtle recessed
   * dark perimeter seam and seam-seal underfill so neighboring tiles have distinct natural
   * boundaries with zero gaps across all four camera orientations (`0°/90°/180°/270°`) and
   * the `350ms` smooth orbit transition. Never touches vertical cliff faces.
   */
  private drawDualComparisonFloorTop(
    ctx: CanvasRenderingContext2D,
    dampMip: MipLevelCanvas,
    cavern2Mip: MipLevelCanvas,
    expFloorMip: MipLevelCanvas | null,
    atlas4TileMips: Record<FourTileAtlasVariantId, MipLevelCanvas> | null,
    steelBlueAtlasMips: Record<FourTileAtlasVariantId, MipLevelCanvas> | null,
    steelBlueBalancedMips: Record<FourTileAtlasVariantId, MipLevelCanvas> | null,
    steelBlueMutedMips: Record<FourTileAtlasVariantId, MipLevelCanvas> | null,
    floorTilePotentialMips: Record<
      FourTileAtlasVariantId,
      MipLevelCanvas
    > | null,
    floorSmoothing: TerrainCanvasSmoothingState,
    col: number,
    row: number,
    centerX: number,
    centerY: number,
    verts: ReadonlyArray<{x: number; y: number}>,
    uVecX: number,
    uVecY: number,
    vVecX: number,
    vVecY: number,
    elev: number,
    edgeSameElev: ReadonlyArray<boolean>,
    edgeHasHigherNeighbor: ReadonlyArray<boolean>,
    edgeHigherDelta: readonly [number, number, number, number] = [0, 0, 0, 0],
    cornerHigherDelta: readonly [number, number, number, number] = [0, 0, 0, 0],
  ): void {
    const useFloorTilePotential =
      this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactFloorTextureMode === 'floor_tile_potential' &&
      floorTilePotentialMips !== null;

    const useSteelBlueMuted =
      !useFloorTilePotential &&
      this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactFloorTextureMode === 'steel_blue_muted' &&
      steelBlueMutedMips !== null;

    const useSteelBlueBalanced =
      !useFloorTilePotential &&
      !useSteelBlueMuted &&
      this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactFloorTextureMode === 'steel_blue_balanced' &&
      steelBlueBalancedMips !== null;

    const useSteelBlueAtlas =
      !useFloorTilePotential &&
      !useSteelBlueMuted &&
      !useSteelBlueBalanced &&
      this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactFloorTextureMode === 'steel_blue_atlas' &&
      steelBlueAtlasMips !== null;

    const useAtlas4Tile =
      !useFloorTilePotential &&
      !useSteelBlueMuted &&
      !useSteelBlueBalanced &&
      !useSteelBlueAtlas &&
      this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactFloorTextureMode === 'atlas_4tile' &&
      atlas4TileMips !== null;

    const useExpFloor =
      !useFloorTilePotential &&
      !useSteelBlueMuted &&
      !useSteelBlueBalanced &&
      !useSteelBlueAtlas &&
      !useAtlas4Tile &&
      this.battlefieldScalePreset === 'extra_compact_112' &&
      (this.extraCompactFloorTextureMode === 'patch_1x1' ||
        this.extraCompactFloorTextureMode === 'patch_2x2' ||
        this.extraCompactFloorTextureMode === 'full_2x2') &&
      expFloorMip !== null &&
      (this.extraCompactFloorTextureMode === 'full_2x2' ||
        (col >= EXTRA_COMPACT_FLOOR_TEST_PATCH.minCol &&
          col <= EXTRA_COMPACT_FLOOR_TEST_PATCH.maxCol &&
          row >= EXTRA_COMPACT_FLOOR_TEST_PATCH.minRow &&
          row <= EXTRA_COMPACT_FLOOR_TEST_PATCH.maxRow));

    // Tiny ~0.67px overlap strictly across shared same-elevation edges to prevent subpixel
    // background gaps while keeping perimeter and cliff-drop edges exact.
    const seamPad = 0.004;
    const uMin = edgeSameElev[3] ? -0.5 - seamPad : -0.5;
    const uMax = edgeSameElev[1] ? 0.5 + seamPad : 0.5;
    const vMin = edgeSameElev[0] ? -0.5 - seamPad : -0.5;
    const vMax = edgeSameElev[2] ? 0.5 + seamPad : 0.5;

    const c0x = centerX + uMin * uVecX + vMin * vVecX;
    const c0y = centerY + uMin * uVecY + vMin * vVecY;
    const c1x = centerX + uMax * uVecX + vMin * vVecX;
    const c1y = centerY + uMax * uVecY + vMin * vVecY;
    const c2x = centerX + uMax * uVecX + vMax * vVecX;
    const c2y = centerY + uMax * uVecY + vMax * vVecY;
    const c3x = centerX + uMin * uVecX + vMax * vVecX;
    const c3y = centerY + uMin * uVecY + vMax * vVecY;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(c0x, c0y);
    ctx.lineTo(c1x, c1y);
    ctx.lineTo(c2x, c2y);
    ctx.lineTo(c3x, c3y);
    ctx.closePath();

    // Dark basalt crevice seam-seal underfill prevents any background leak between tiles
    ctx.fillStyle =
      this.materialPaletteMode === 'charcoal_cavern' ? '#050608' : '#080d12';
    ctx.fill();
    ctx.clip();

    const activeSteelBlueMips = useFloorTilePotential
      ? floorTilePotentialMips
      : useSteelBlueMuted
        ? steelBlueMutedMips
        : useSteelBlueBalanced
          ? steelBlueBalancedMips
          : useSteelBlueAtlas
            ? steelBlueAtlasMips
            : null;

    if (activeSteelBlueMips) {
      // 4-Tile Cavern Floor Atlas (Steel-Blue Raw / Balanced / Muted & Experiment 2B Floor Tile Potential):
      // - 'original': exact legacy distribution (TL 57 / TR 38 / BL 33 / BR 7) at fixed uvRot = 0
      // - 'calm_weighted': calm-weighted distribution with atlas-specific anti-clash uvRot
      const tileKey = `${col},${row}`;
      let variantId: FourTileAtlasVariantId;
      let uvRot: 0 | 1 | 2 | 3 = 0;
      if (this.steelBlueFloorLayoutMode === 'calm_weighted') {
        const assignment = useFloorTilePotential
          ? this.floorTilePotentialCalmLayout.get(tileKey)
          : this.calmWeightedFloorLayout.get(tileKey);
        variantId = assignment?.variant ?? 'bl';
        uvRot = assignment?.uvRot ?? 0;
      } else {
        variantId = this.steelBlueAtlasDistribution.get(tileKey) ?? 'tl';
        uvRot = 0;
      }

      const mip = activeSteelBlueMips[variantId];
      const {canvas, width: mipW, height: mipH, pad} = mip;
      const p0 = verts[uvRot];
      const p1 = verts[(uvRot + 1) % 4];
      const p3 = verts[(uvRot + 3) % 4];
      const mapUx = p1.x - p0.x;
      const mapUy = p1.y - p0.y;
      const mapVx = p3.x - p0.x;
      const mapVy = p3.y - p0.y;

      ctx.save();
      this.applyTerrainCanvasSmoothing(ctx, floorSmoothing);
      ctx.transform(
        mapUx / mipW,
        mapUy / mipW,
        mapVx / mipH,
        mapVy / mipH,
        p0.x,
        p0.y,
      );
      ctx.drawImage(canvas, -pad, -pad, mipW + pad * 2, mipH + pad * 2);
      ctx.restore();
    } else if (useAtlas4Tile && atlas4TileMips) {
      // Experimental 4-tile cavern floor atlas mapped at native orientation (uvRot = 0)
      // matching IsoPreviewEngine's verts[0..3] basis (Top->Right = u, Top->Left = v).
      const variantId =
        this.atlas4TileDistribution.get(`${col},${row}`) ?? 'tl';
      const mip = atlas4TileMips[variantId];
      const {canvas, width: mipW, height: mipH, pad} = mip;
      const p0 = verts[0];
      const mapUx = verts[1].x - p0.x;
      const mapUy = verts[1].y - p0.y;
      const mapVx = verts[3].x - p0.x;
      const mapVy = verts[3].y - p0.y;

      ctx.save();
      this.applyTerrainCanvasSmoothing(ctx, floorSmoothing);
      ctx.transform(
        mapUx / mipW,
        mapUy / mipW,
        mapVx / mipH,
        mapVy / mipH,
        p0.x,
        p0.y,
      );
      ctx.drawImage(canvas, -pad, -pad, mipW + pad * 2, mipH + pad * 2);
      ctx.restore();
    } else if (useExpFloor && expFloorMip) {
      // Native uvRot = 0 world-locked affine mapping:
      // verts[0] = (col-0.5, row-0.5), verts[1] - verts[0] = +col edge (axisCol),
      // verts[3] - verts[0] = +row edge (axisRow), rotated rigidly by cameraAngleRad.
      const spanTiles =
        this.extraCompactFloorTextureMode === 'patch_1x1' ? 1 : 2;
      const {canvas, width: mipW, height: mipH, pad} = expFloorMip;
      const p0 = verts[0];
      const mapUx = verts[1].x - p0.x;
      const mapUy = verts[1].y - p0.y;
      const mapVx = verts[3].x - p0.x;
      const mapVy = verts[3].y - p0.y;

      ctx.save();
      this.applyTerrainCanvasSmoothing(ctx, floorSmoothing);
      if (spanTiles === 1) {
        ctx.transform(
          mapUx / mipW,
          mapUy / mipW,
          mapVx / mipH,
          mapVy / mipH,
          p0.x,
          p0.y,
        );
      } else {
        const phaseCol = ((col % 2) + 2) % 2;
        const phaseRow = ((row % 2) + 2) % 2;
        const originX = p0.x - phaseCol * mapUx - phaseRow * mapVx;
        const originY = p0.y - phaseCol * mapUy - phaseRow * mapVy;
        ctx.transform(
          (mapUx * 2) / mipW,
          (mapUy * 2) / mipW,
          (mapVx * 2) / mipH,
          (mapVy * 2) / mipH,
          originX,
          originY,
        );
      }
      ctx.drawImage(canvas, -pad, -pad, mipW + pad * 2, mipH + pad * 2);
      ctx.restore();
    } else {
      const assign = this.dualFloorAssignments[row]?.[col] ?? {
        variant: ((col + row) % 2 === 0
          ? 'damp_cavern'
          : 'cavern_tile_2') as DualFloorVariant,
        uvRot: 0 as const,
      };
      const mip = assign.variant === 'damp_cavern' ? dampMip : cavern2Mip;

      // Exact world-locked 2D affine mapping from [0, mip.width] × [0, mip.height] onto the rotated
      // diamond corners: dividing by the selected mip's exact `(mip.width, mip.height)` guarantees
      // zero UV shift, zero scale jump, and identical rock alignment across every mip tier.
      const {canvas, width: mipW, height: mipH, pad} = mip;
      const startIdx = assign.uvRot;
      const pOrigin = verts[startIdx];
      const pU = verts[(startIdx + 1) % 4];
      const pV = verts[(startIdx + 3) % 4];
      const mapUx = pU.x - pOrigin.x;
      const mapUy = pU.y - pOrigin.y;
      const mapVx = pV.x - pOrigin.x;
      const mapVy = pV.y - pOrigin.y;

      ctx.save();
      this.applyTerrainCanvasSmoothing(ctx, floorSmoothing);
      ctx.transform(
        mapUx / mipW,
        mapUy / mipW,
        mapVx / mipH,
        mapVy / mipH,
        pOrigin.x,
        pOrigin.y,
      );
      ctx.drawImage(canvas, -pad, -pad, mipW + pad * 2, mipH + pad * 2);
      ctx.restore();
    }

    const lighting = this.getActiveLightingProfile();
    const floorLight = lighting.floor;
    const floorCohesion = this.isCohesionCategoryActive('floor');
    const cliffsCohesion = this.isCohesionCategoryActive('cliffs');
    const isLocalActive = this.isLocalLightingActive(lighting);
    const localFloorLight: CachedFloorTileLight | null = isLocalActive
      ? (this.staticLocalLightCache.floorByTileKey.get(`${col},${row}`) ?? null)
      : null;
    const floorShadowReliefScale = localFloorLight
      ? Math.max(
          0.25,
          1 -
            localFloorLight.centerIrradiance *
              lighting.localLighting.floorIntensityScale *
              lighting.localLighting.shadowReliefStrength,
        )
      : 1;

    // Data-driven elevation-tier value separation across H0 / H1 / H2+
    // Relieves darkening H0/H1 shadow washes proportionally where Stage 2 local light falls.
    const elevationWashes = floorCohesion
      ? lighting.id === 'baseline' &&
        this.materialPaletteMode === 'charcoal_cavern'
        ? ([
            'rgba(6, 7, 9, 0.05)',
            'rgba(176, 182, 190, 0.045)',
            'rgba(182, 188, 196, 0.095)',
          ] as const)
        : floorLight.cohesionElevationWashes
      : floorLight.baseElevationWashes;
    const rawElevWash =
      elevationWashes[elev <= 0 ? 0 : elev === 1 ? 1 : 2] ?? null;
    if (rawElevWash) {
      ctx.fillStyle =
        localFloorLight && floorShadowReliefScale < 1
          ? this.scaleDarkeningRgbaWash(rawElevWash, floorShadowReliefScale)
          : rawElevWash;
      ctx.fill();
    }

    // Experiment 3: Directional cliff step-shadows cast from adjacent higher terrain edges
    // and protruding diagonal corners strictly inside the lower tile's clipped diamond.
    // Runs only when `directionalCliffShadowsEnabled` is true and supported by the profile;
    // returns per-edge suppression weights so redundant 6 px terrace-base AO avoids double-darkening.
    const edgeShadowSuppression: [number, number, number, number] =
      this.directionalCliffShadowsEnabled &&
      lighting.directionalCliffShadow.supported
        ? this.drawDirectionalCliffStepShadows(
            ctx,
            centerX,
            centerY,
            verts,
            [
              {x: c0x, y: c0y},
              {x: c1x, y: c1y},
              {x: c2x, y: c2y},
              {x: c3x, y: c3y},
            ],
            edgeHigherDelta,
            cornerHigherDelta,
            lighting,
            localFloorLight,
          )
        : [0, 0, 0, 0];

    // World-projected cast shadows from blocking stone pillars drawn directly inside each
    // receiving tile's clipped diamond so neighboring foreground tiles never overpaint the
    // shadow tail and foreground cliffs/pillars/Veyrath naturally occlude it in painter's order.
    if (
      this.propsPreviewEnabled &&
      this.directionalCliffShadowsEnabled &&
      lighting.directionalCliffShadow.supported
    ) {
      this.drawBlockingPillarCastShadowsOnTile(
        ctx,
        col,
        row,
        elev,
        verts,
        lighting,
        localFloorLight,
      );
    }

    // Subtle ambient contact shadow cast onto a lower floor tile along any edge bordering
    // a raised cliff, grounding terraces organically onto the cavern floor.
    const aoW = EXTRA_COMPACT_COHESION_CONFIG.cliffs.terraceBaseAoWidthPx;
    const baseAoAlpha = cliffsCohesion
      ? floorLight.terraceBaseAoAlphaCohesion
      : floorLight.terraceBaseAoAlphaBase;
    const scaledAoAlpha = this.scaleTerrainShadowAlpha(baseAoAlpha, 0.48);
    const aoAlpha =
      localFloorLight && floorShadowReliefScale < 1
        ? scaledAoAlpha * floorShadowReliefScale
        : scaledAoAlpha;
    if (aoW > 0 && aoAlpha > 0) {
      const aoSuppressionFactor =
        lighting.directionalCliffShadow.terraceAoSuppression;
      for (let k = 0; k < 4; k++) {
        if (!edgeHasHigherNeighbor[k]) continue;
        const edgeAoAlpha =
          edgeShadowSuppression[k] > 0
            ? aoAlpha *
              Math.max(0, 1 - edgeShadowSuppression[k] * aoSuppressionFactor)
            : aoAlpha;
        if (edgeAoAlpha <= 0.0005) continue;
        const vA = verts[k];
        const vB = verts[(k + 1) % 4];
        const midX = (vA.x + vB.x) * 0.5;
        const midY = (vA.y + vB.y) * 0.5;
        const inX = centerX - midX;
        const inY = centerY - midY;
        const inLen = Math.hypot(inX, inY);
        const edgeDx = vB.x - vA.x;
        const edgeDy = vB.y - vA.y;
        const edgeLen = Math.hypot(edgeDx, edgeDy);
        if (
          inLen > 1 &&
          edgeLen > 1 &&
          Number.isFinite(midX) &&
          Number.isFinite(midY)
        ) {
          const nx = inX / inLen;
          const ny = inY / inLen;
          const ex = edgeDx / edgeLen;
          const ey = edgeDy / edgeLen;
          const padEdge = aoW * 0.65;
          const grad = ctx.createLinearGradient(
            midX,
            midY,
            midX + nx * aoW,
            midY + ny * aoW,
          );
          grad.addColorStop(
            0,
            rgbaTuple(floorLight.terraceBaseAoRgb, edgeAoAlpha),
          );
          grad.addColorStop(
            0.55,
            rgbaTuple(floorLight.terraceBaseAoRgb, edgeAoAlpha * 0.42),
          );
          grad.addColorStop(1, rgbaTuple(floorLight.terraceBaseAoRgb, 0));
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(vA.x - ex * padEdge, vA.y - ey * padEdge);
          ctx.lineTo(vB.x + ex * padEdge, vB.y + ey * padEdge);
          ctx.lineTo(
            vB.x + ex * padEdge + nx * aoW,
            vB.y + ey * padEdge + ny * aoW,
          );
          ctx.lineTo(
            vA.x - ex * padEdge + nx * aoW,
            vA.y - ey * padEdge + ny * aoW,
          );
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    // Subtle recessed dark perimeter seam so individual diamond tiles remain cleanly
    // discernible without bright/artificial grid lines or obscuring either texture's character.
    // Floor Cohesion softens interior same-elevation seams while keeping drop/perimeter edges crisp.
    const s = this.scaleFactor;
    const tileScale = this.getTileScale();
    const baseSeamWidth = Math.max(1.0, 1.5 * tileScale, 1.3 * s);
    if (floorCohesion) {
      const floorCfg = EXTRA_COMPACT_COHESION_CONFIG.floor;
      const sameElevWidth = Math.max(
        0.75,
        baseSeamWidth * floorCfg.sameElevationSeamWidthScale,
      );
      for (let k = 0; k < 4; k++) {
        const vA = verts[k];
        const vB = verts[(k + 1) % 4];
        const isSameLevel = edgeSameElev[k];
        ctx.beginPath();
        ctx.moveTo(vA.x, vA.y);
        ctx.lineTo(vB.x, vB.y);
        ctx.strokeStyle = rgbaTuple(
          floorLight.seamRgb,
          isSameLevel
            ? floorLight.seamAlphaCohesionFlat
            : floorLight.seamAlphaCohesionDrop,
        );
        ctx.lineWidth = isSameLevel ? sameElevWidth : baseSeamWidth;
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(verts[0].x, verts[0].y);
      ctx.lineTo(verts[1].x, verts[1].y);
      ctx.lineTo(verts[2].x, verts[2].y);
      ctx.lineTo(verts[3].x, verts[3].y);
      ctx.closePath();
      ctx.strokeStyle = rgbaTuple(floorLight.seamRgb, floorLight.seamAlphaBase);
      ctx.lineWidth = baseSeamWidth;
      ctx.stroke();
    }

    // Very subtle directional inner edge shading aligned with upper-left cavern lighting
    // across all four rotated camera angles
    let topIdx = 0;
    for (let i = 1; i < 4; i++) {
      if (verts[i].y < verts[topIdx].y) topIdx = i;
    }
    const inset = 0.975;
    const vTop = {
      x: centerX + (verts[topIdx].x - centerX) * inset,
      y: centerY + (verts[topIdx].y - centerY) * inset,
    };
    const vRight = {
      x: centerX + (verts[(topIdx + 1) % 4].x - centerX) * inset,
      y: centerY + (verts[(topIdx + 1) % 4].y - centerY) * inset,
    };
    const vBottom = {
      x: centerX + (verts[(topIdx + 2) % 4].x - centerX) * inset,
      y: centerY + (verts[(topIdx + 2) % 4].y - centerY) * inset,
    };
    const vLeft = {
      x: centerX + (verts[(topIdx + 3) % 4].x - centerX) * inset,
      y: centerY + (verts[(topIdx + 3) % 4].y - centerY) * inset,
    };

    const bevelHighlightAlpha = floorCohesion
      ? floorLight.bevelHighlightAlphaCohesion
      : floorLight.bevelHighlightAlphaBase;
    const bevelRightShadowAlpha = this.scaleTerrainShadowAlpha(
      floorCohesion
        ? floorLight.bevelRightShadowAlphaCohesion
        : floorLight.bevelRightShadowAlphaBase,
      0.44,
    );
    const bevelLeftShadowAlpha = this.scaleTerrainShadowAlpha(
      floorCohesion
        ? floorLight.bevelLeftShadowAlphaCohesion
        : floorLight.bevelLeftShadowAlphaBase,
      0.44,
    );

    ctx.beginPath();
    ctx.moveTo(vLeft.x, vLeft.y);
    ctx.lineTo(vTop.x, vTop.y);
    ctx.strokeStyle = rgbaTuple(
      floorLight.bevelHighlightRgb,
      bevelHighlightAlpha,
    );
    ctx.lineWidth = Math.max(1.0, 0.9 * tileScale, 0.75 * s);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(vRight.x, vRight.y);
    ctx.lineTo(vBottom.x, vBottom.y);
    ctx.strokeStyle = rgbaTuple(
      floorLight.bevelShadowRgb,
      bevelRightShadowAlpha,
    );
    ctx.lineWidth = Math.max(1.0, 1.0 * tileScale, 0.85 * s);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(vBottom.x, vBottom.y);
    ctx.lineTo(vLeft.x, vLeft.y);
    ctx.strokeStyle = rgbaTuple(
      floorLight.bevelShadowRgb,
      bevelLeftShadowAlpha,
    );
    ctx.lineWidth = Math.max(1.0, 0.9 * tileScale, 0.75 * s);
    ctx.stroke();

    // Stage 2 clipped intra-tile analytical local light gradient (strictly before tactical overlays)
    if (localFloorLight) {
      const [i0, i1, i2, i3] = localFloorLight.cornerIrradiance;
      this.applyQuadLocalLightingGradient(
        ctx,
        verts[0],
        verts[1],
        verts[2],
        verts[3],
        [
          {x: c0x, y: c0y},
          {x: c1x, y: c1y},
          {x: c2x, y: c2y},
          {x: c3x, y: c3y},
        ],
        i0,
        i1,
        i2,
        i3,
        localFloorLight.rgb,
        lighting.localLighting.floorIntensityScale,
        lighting.localLighting,
      );
    }

    ctx.restore();
  }

  /**
   * Renders Experiment 3 directional cliff step-shadows inside a clipped lower floor
   * tile diamond from elevated adjacent cardinal edges (`edgeHigherDelta`) and soft
   * protruding diagonal corners (`cornerHigherDelta`). Aligns with the active profile's
   * `directionalCliffShadow` config (`'screen'` or `'world'`), caps stacked concave
   * corner darkness, and attenuates cleanly under Stage 2 local illumination.
   * Returns per-edge directional cast weights `[0..1]` for terrace-base AO suppression.
   */
  private drawDirectionalCliffStepShadows(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    verts: ReadonlyArray<{x: number; y: number}>,
    clipPoly: ReadonlyArray<{x: number; y: number}>,
    edgeHigherDelta: readonly [number, number, number, number],
    cornerHigherDelta: readonly [number, number, number, number],
    lighting: EnvironmentLightingProfile,
    localFloorLight: CachedFloorTileLight | null,
  ): [number, number, number, number] {
    const suppression: [number, number, number, number] = [0, 0, 0, 0];
    const cfg = lighting.directionalCliffShadow;
    if (!cfg.supported) return suppression;

    const hasAnyHigher =
      edgeHigherDelta[0] > 0 ||
      edgeHigherDelta[1] > 0 ||
      edgeHigherDelta[2] > 0 ||
      edgeHigherDelta[3] > 0 ||
      cornerHigherDelta[0] > 0 ||
      cornerHigherDelta[1] > 0 ||
      cornerHigherDelta[2] > 0 ||
      cornerHigherDelta[3] > 0;
    if (!hasAnyHigher) return suppression;

    // Resolve unit 2D shadow-cast direction in screen or live world-projected space
    const castVec = this.resolveActiveDirectionalShadowVec(cfg);
    if (!castVec) return suppression;
    const {castX, castY} = castVec;

    const localRelief = localFloorLight
      ? Math.max(
          0.22,
          1 -
            localFloorLight.centerIrradiance *
              lighting.localLighting.floorIntensityScale *
              cfg.localLightReliefScale,
        )
      : 1;
    const stepMaxCap = Math.min(
      0.76,
      cfg.maxAlpha * SHADOW_STRENGTH_BOOST_MULTIPLIER,
    );
    const scaledMaxAlpha = this.scaleTerrainShadowAlpha(
      cfg.maxAlpha,
      stepMaxCap,
    );
    const maxAllowedAlpha = scaledMaxAlpha * localRelief;
    if (!Number.isFinite(maxAllowedAlpha) || maxAllowedAlpha <= 0.002) {
      return suppression;
    }

    const traceDiamond = () => {
      ctx.beginPath();
      ctx.moveTo(clipPoly[0].x, clipPoly[0].y);
      ctx.lineTo(clipPoly[1].x, clipPoly[1].y);
      ctx.lineTo(clipPoly[2].x, clipPoly[2].y);
      ctx.lineTo(clipPoly[3].x, clipPoly[3].y);
      ctx.closePath();
    };

    // Collect casting cardinal edges and sort strongest-first so concave corners prioritize
    // taller / more aligned cliff drops while strictly respecting the single-tile darkness cap.
    const edgeCandidates: Array<{
      k: number;
      midX: number;
      midY: number;
      nx: number;
      ny: number;
      shadowLen: number;
      rawPeakAlpha: number;
      castWeight: number;
    }> = [];

    const alignSpan = Math.max(0.15, 0.8 - cfg.minAlignment);

    for (let k = 0; k < 4; k++) {
      const delta = edgeHigherDelta[k];
      if (delta <= 0) continue;

      const vA = verts[k];
      const vB = verts[(k + 1) % 4];
      const midX = (vA.x + vB.x) * 0.5;
      const midY = (vA.y + vB.y) * 0.5;
      const edgeDx = vB.x - vA.x;
      const edgeDy = vB.y - vA.y;
      const edgeLen = Math.hypot(edgeDx, edgeDy);
      if (!Number.isFinite(edgeLen) || edgeLen <= 1) continue;

      // Exact perpendicular unit inward normal pointing from edge k into tile center
      let nx = -edgeDy / edgeLen;
      let ny = edgeDx / edgeLen;
      if (nx * (centerX - midX) + ny * (centerY - midY) < 0) {
        nx = -nx;
        ny = -ny;
      }

      const rawAlign = nx * castX + ny * castY;
      if (rawAlign <= cfg.minAlignment) continue;

      const w = Math.min(1, (rawAlign - cfg.minAlignment) / alignSpan);
      const castWeight = w * w * (3 - 2 * w);
      if (castWeight <= 0.001) continue;

      const baseElevAlpha = Math.min(
        cfg.maxAlpha,
        cfg.step1Alpha + Math.max(0, delta - 1) * cfg.stepDeltaAlpha,
      );
      const elevAlpha = this.scaleTerrainShadowAlpha(baseElevAlpha, stepMaxCap);
      const reachFrac = Math.min(
        cfg.maxReachFrac,
        cfg.step1ReachFrac + Math.max(0, delta - 1) * cfg.stepDeltaReachFrac,
      );
      const rawPeakAlpha = elevAlpha * castWeight * localRelief;
      if (!Number.isFinite(rawPeakAlpha) || rawPeakAlpha <= 0.002) continue;

      const oppA = verts[(k + 2) % 4];
      const oppB = verts[(k + 3) % 4];
      const oppMidX = (oppA.x + oppB.x) * 0.5;
      const oppMidY = (oppA.y + oppB.y) * 0.5;
      const perpDist = Math.abs(
        (oppMidX - midX) * nx + (oppMidY - midY) * ny,
      );
      const shadowLen = perpDist * reachFrac;
      if (!Number.isFinite(shadowLen) || shadowLen <= 0.5) continue;

      suppression[k] = castWeight;
      edgeCandidates.push({
        k,
        midX,
        midY,
        nx,
        ny,
        shadowLen,
        rawPeakAlpha,
        castWeight,
      });
    }

    if (edgeCandidates.length > 1) {
      edgeCandidates.sort((a, b) => b.rawPeakAlpha - a.rawPeakAlpha);
    }

    let accumulatedShadow = 0;
    for (let i = 0; i < edgeCandidates.length; i++) {
      const c = edgeCandidates[i];
      const headroom =
        accumulatedShadow > 0
          ? Math.max(
              0,
              (maxAllowedAlpha - accumulatedShadow) /
                Math.max(0.05, 1 - accumulatedShadow),
            )
          : maxAllowedAlpha;
      const peakAlpha = Math.min(c.rawPeakAlpha, headroom);
      if (peakAlpha <= 0.002) continue;

      const endX = c.midX + c.nx * c.shadowLen;
      const endY = c.midY + c.ny * c.shadowLen;
      if (
        !Number.isFinite(c.midX) ||
        !Number.isFinite(c.midY) ||
        !Number.isFinite(endX) ||
        !Number.isFinite(endY)
      ) {
        continue;
      }

      const grad = ctx.createLinearGradient(c.midX, c.midY, endX, endY);
      if (this.materialPaletteMode === 'charcoal_cavern') {
        grad.addColorStop(0, rgbaTuple(cfg.shadowRgb, peakAlpha));
        grad.addColorStop(0.38, rgbaTuple(cfg.shadowRgb, peakAlpha * 0.84));
        grad.addColorStop(0.74, rgbaTuple(cfg.shadowRgb, peakAlpha * 0.34));
        grad.addColorStop(1, rgbaTuple(cfg.shadowRgb, 0));
      } else {
        grad.addColorStop(0, rgbaTuple(cfg.shadowRgb, peakAlpha));
        grad.addColorStop(0.28, rgbaTuple(cfg.shadowRgb, peakAlpha * 0.78));
        grad.addColorStop(0.65, rgbaTuple(cfg.shadowRgb, peakAlpha * 0.3));
        grad.addColorStop(1, rgbaTuple(cfg.shadowRgb, 0));
      }

      ctx.fillStyle = grad;
      traceDiamond();
      ctx.fill();

      accumulatedShadow =
        accumulatedShadow + peakAlpha * (1 - accumulatedShadow);
    }

    // Soft protruding diagonal corner shadows for irregular cliff corners
    if (cfg.cornerShadowScale > 0) {
      for (let vIdx = 0; vIdx < 4; vIdx++) {
        const diagDelta = cornerHigherDelta[vIdx];
        if (diagDelta <= 0) continue;
        // Skip inner corners where either adjacent cardinal edge already borders higher terrain
        if (edgeHigherDelta[vIdx] > 0 || edgeHigherDelta[(vIdx + 3) % 4] > 0) {
          continue;
        }

        const corner = verts[vIdx];
        const dx = centerX - corner.x;
        const dy = centerY - corner.y;
        const dist = Math.hypot(dx, dy);
        if (!Number.isFinite(dist) || dist <= 1) continue;

        const inX = dx / dist;
        const inY = dy / dist;
        const cornerAlign = inX * castX + inY * castY;
        if (cornerAlign <= 0.55) continue;

        const cornerReachFrac = Math.min(
          cfg.maxReachFrac,
          cfg.step1ReachFrac +
            Math.max(0, diagDelta - 1) * cfg.stepDeltaReachFrac,
        );
        const cornerReach = Math.max(0, dist * cornerReachFrac * 0.85);
        if (!Number.isFinite(cornerReach) || cornerReach <= 0.5) continue;

        const baseElevAlpha = Math.min(
          cfg.maxAlpha,
          cfg.step1Alpha + Math.max(0, diagDelta - 1) * cfg.stepDeltaAlpha,
        );
        const elevAlpha = this.scaleTerrainShadowAlpha(
          baseElevAlpha,
          stepMaxCap,
        );
        const rawCornerAlpha =
          elevAlpha *
          cfg.cornerShadowScale *
          ((cornerAlign - 0.55) / 0.45) *
          localRelief;
        const headroom =
          accumulatedShadow > 0
            ? Math.max(
                0,
                (maxAllowedAlpha - accumulatedShadow) /
                  Math.max(0.05, 1 - accumulatedShadow),
              )
            : maxAllowedAlpha;
        const cornerAlpha = Math.min(rawCornerAlpha, headroom);
        if (!Number.isFinite(cornerAlpha) || cornerAlpha <= 0.002) continue;
        if (!Number.isFinite(corner.x) || !Number.isFinite(corner.y)) continue;

        const radGrad = ctx.createRadialGradient(
          corner.x,
          corner.y,
          0,
          corner.x,
          corner.y,
          cornerReach,
        );
        radGrad.addColorStop(0, rgbaTuple(cfg.shadowRgb, cornerAlpha));
        radGrad.addColorStop(
          0.55,
          rgbaTuple(cfg.shadowRgb, cornerAlpha * 0.35),
        );
        radGrad.addColorStop(1, rgbaTuple(cfg.shadowRgb, 0));

        ctx.fillStyle = radGrad;
        traceDiamond();
        ctx.fill();

        accumulatedShadow =
          accumulatedShadow + cornerAlpha * (1 - accumulatedShadow);
      }
    }

    return suppression;
  }

  /**
   * Projects directional cast shadows from blocking stone pillars in `EXPERIMENT2_TEST_PROPS`
   * directly onto each receiving floor tile inside its active `ctx.clip()` diamond.
   * Eliminates foreground-tile overpaint across all 4 resting rotations (`0°/90°/180°/270°`)
   * and every intermediate frame of the `350 ms` smooth rotation tween while letting higher
   * cliffs, pillars, and Veyrath naturally occlude the shadow in strict painter's order.
   */
  private drawBlockingPillarCastShadowsOnTile(
    ctx: CanvasRenderingContext2D,
    col: number,
    row: number,
    tileElev: number,
    verts: ReadonlyArray<{x: number; y: number}>,
    lighting: EnvironmentLightingProfile,
    localFloorLight: CachedFloorTileLight | null,
  ): void {
    const cfg = lighting.directionalCliffShadow;
    if (
      !this.propsPreviewEnabled ||
      !this.directionalCliffShadowsEnabled ||
      !cfg.supported
    ) {
      return;
    }

    const castVec = this.resolveActiveDirectionalShadowVec(cfg);
    if (!castVec) return;
    const {castX, castY} = castVec;
    const perpX = -castY;
    const perpY = castX;
    const isoRatio = this.tileH / Math.max(1, this.tileW);
    const isoPerpScale = Math.hypot(perpX, isoRatio * perpY);

    const localRelief = localFloorLight
      ? Math.max(
          0.22,
          1 -
            localFloorLight.centerIrradiance *
              lighting.localLighting.floorIntensityScale *
              cfg.localLightReliefScale,
        )
      : 1;

    let tileMinX = verts[0].x;
    let tileMaxX = verts[0].x;
    let tileMinY = verts[0].y;
    let tileMaxY = verts[0].y;
    for (let v = 1; v < 4; v += 1) {
      const vx = verts[v].x;
      const vy = verts[v].y;
      if (vx < tileMinX) tileMinX = vx;
      if (vx > tileMaxX) tileMaxX = vx;
      if (vy < tileMinY) tileMinY = vy;
      if (vy > tileMaxY) tileMaxY = vy;
    }

    for (let i = 0; i < EXPERIMENT2_TEST_PROPS.length; i += 1) {
      const prop = EXPERIMENT2_TEST_PROPS[i];
      if (!prop.blockingObstacleId || prop.variant === 'crystal_cluster') {
        continue;
      }
      // Expanded 3-tile cull prevents prematurely clipping cast shadows descending across dropSteps = 1..2
      if (Math.abs(col - prop.col) > 3 || Math.abs(row - prop.row) > 3) {
        continue;
      }

      const pillarElev =
        this.battlefieldGrid.getTile(prop.col, prop.row)?.elevation ?? 0;
      if (tileElev > pillarElev) {
        continue;
      }

      const dropSteps = Math.max(0, pillarElev - tileElev);
      // Anchor shadow root in the receiving tile's floor plane (`pAtTileElev`) so cast shadows
      // on lower terraces connect seamlessly to the cliff foot beneath the raised pillar.
      const pBase = this.gridToWorld(prop.col, prop.row, tileElev);
      const isBroad = prop.variant === 'broad_pillar';
      const isIntegratedBroad = isBroad && this.isIntegratedBroadPillarProp(prop);

      // Anchor dark shadow core right at the pillar's cast-side rock base perimeter so the
      // core is never buried underneath the opaque pillar on its own tile, and shift the
      // descending ray forward along `castDir` when dropping onto lower elevation tiers.
      const footExtentAlongCast =
        (isIntegratedBroad ? 0.36 : 0.24) * this.tileW;
      const dropRayShift = dropSteps * this.stepH * 0.55;
      const baseLen =
        (isBroad ? 1.58 : 1.28) * this.tileW +
        dropSteps * (isBroad ? 0.32 : 0.28) * this.tileW +
        dropRayShift;

      const halfW = (isBroad ? 0.36 : 0.22) * this.tileW * isoPerpScale;
      const tipHalfW = (isBroad ? 0.22 : 0.13) * this.tileW * isoPerpScale;

      const backPad = 0.06 * this.tileW;
      const startX = pBase.x - castX * backPad;
      const startY = pBase.y - castY * backPad;
      const endX = pBase.x + castX * baseLen;
      const endY = pBase.y + castY * baseLen;

      // Tapered monolithic silhouette with gently rounded tip (never a detached flat rectangle)
      const shoulderDist = baseLen * 0.86;
      const shoulderX = pBase.x + castX * shoulderDist;
      const shoulderY = pBase.y + castY * shoulderDist;
      const shoulderHalfW = halfW + (tipHalfW - halfW) * 0.86;
      const tipCtrlHalfW = tipHalfW * 0.65;

      const q0x = startX + perpX * halfW;
      const q0y = startY + perpY * halfW;
      const q1x = startX - perpX * halfW;
      const q1y = startY - perpY * halfW;
      const s1x = shoulderX - perpX * shoulderHalfW;
      const s1y = shoulderY - perpY * shoulderHalfW;
      const t1x = endX - perpX * tipCtrlHalfW;
      const t1y = endY - perpY * tipCtrlHalfW;
      const t0x = endX + perpX * tipCtrlHalfW;
      const t0y = endY + perpY * tipCtrlHalfW;
      const s0x = shoulderX + perpX * shoulderHalfW;
      const s0y = shoulderY + perpY * shoulderHalfW;

      const polyMinX = Math.min(q0x, q1x, s1x, t1x, endX, t0x, s0x);
      const polyMaxX = Math.max(q0x, q1x, s1x, t1x, endX, t0x, s0x);
      const polyMinY = Math.min(q0y, q1y, s1y, t1y, endY, t0y, s0y);
      const polyMaxY = Math.max(q0y, q1y, s1y, t1y, endY, t0y, s0y);
      if (
        polyMaxX < tileMinX ||
        polyMinX > tileMaxX ||
        polyMaxY < tileMinY ||
        polyMinY > tileMaxY
      ) {
        continue;
      }

      const baseAlpha =
        lighting.id === 'baseline'
          ? Math.min(cfg.maxAlpha, isBroad ? 0.34 : 0.3)
          : isBroad
            ? 0.48
            : 0.42;
      const maxCap = isBroad ? 0.74 : 0.68;
      const alpha =
        this.scaleTerrainShadowAlpha(baseAlpha, maxCap) * localRelief;
      if (
        !Number.isFinite(alpha) ||
        alpha <= 0.002 ||
        !Number.isFinite(startX) ||
        !Number.isFinite(startY) ||
        !Number.isFinite(endX) ||
        !Number.isFinite(endY)
      ) {
        continue;
      }

      const totalSpan = Math.max(1, backPad + baseLen);
      const coreEdgeStop = Math.min(
        0.42,
        Math.max(
          0.16,
          (backPad + footExtentAlongCast + dropRayShift) / totalSpan,
        ),
      );

      const grad = ctx.createLinearGradient(startX, startY, endX, endY);
      grad.addColorStop(0.0, rgbaTuple(cfg.shadowRgb, alpha));
      grad.addColorStop(coreEdgeStop, rgbaTuple(cfg.shadowRgb, alpha));
      grad.addColorStop(0.48, rgbaTuple(cfg.shadowRgb, alpha * 0.92));
      grad.addColorStop(0.78, rgbaTuple(cfg.shadowRgb, alpha * 0.42));
      grad.addColorStop(1.0, rgbaTuple(cfg.shadowRgb, 0));

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(q0x, q0y);
      ctx.lineTo(q1x, q1y);
      ctx.lineTo(s1x, s1y);
      ctx.quadraticCurveTo(t1x, t1y, endX, endY);
      ctx.quadraticCurveTo(t0x, t0y, s0x, s0y);
      ctx.closePath();
      ctx.fill();
    }
  }

  /**
   * Maps one of the 8 pre-baked weathered, fractured dark basalt slab variants derived from
   * "Cavern tile" (`new_asset_1796953546326`) onto a walkable 2:1 dimetric diamond tile top
   * via exact 2D affine projection onto the tile's rotated diamond corners `(v0, v1, v2, v3)`.
   * Uses a deep charcoal crevice underfill + tiny same-elevation seam expansion (~0.67 px) so
   * adjacent same-elevation tiles join with zero background gaps while keeping organic recessed
   * stone seams crisp across all four camera orientations (`0°/90°/180°/270°`), the `350ms`
   * orbit transition, and zoom levels (`0.40×–1.60×`). Never touches vertical cliff faces.
   */
  private drawWeatheredCavernTileFloorTop(
    ctx: CanvasRenderingContext2D,
    prepared: PreparedWeatheredBasaltSlabs,
    mipIdx: number,
    floorSmoothing: TerrainCanvasSmoothingState,
    col: number,
    row: number,
    centerX: number,
    centerY: number,
    verts: ReadonlyArray<{x: number; y: number}>,
    uVecX: number,
    uVecY: number,
    vVecX: number,
    vVecY: number,
    elev: number,
    edgeSameElev: ReadonlyArray<boolean>,
  ): void {
    const assign = this.tileVariantAssignments[row]?.[col] ?? {
      variantIndex: ((col * 3 + row * 5) & 7) % prepared.variants.length,
      uvRot: 0 as const,
    };
    const variantPyramid =
      prepared.variants[assign.variantIndex % prepared.variants.length];
    if (!variantPyramid || variantPyramid.levels.length === 0) return;
    const mip =
      variantPyramid.levels[
        Math.max(0, Math.min(variantPyramid.levels.length - 1, mipIdx))
      ];

    // Tiny ~0.67px overlap strictly across shared same-elevation edges to prevent subpixel gaps
    // while keeping perimeter and cliff-drop edges exact so texture never bleeds onto cliff walls.
    const seamPad = 0.004;
    const uMin = edgeSameElev[3] ? -0.5 - seamPad : -0.5;
    const uMax = edgeSameElev[1] ? 0.5 + seamPad : 0.5;
    const vMin = edgeSameElev[0] ? -0.5 - seamPad : -0.5;
    const vMax = edgeSameElev[2] ? 0.5 + seamPad : 0.5;

    const c0x = centerX + uMin * uVecX + vMin * vVecX;
    const c0y = centerY + uMin * uVecY + vMin * vVecY;
    const c1x = centerX + uMax * uVecX + vMin * vVecX;
    const c1y = centerY + uMax * uVecY + vMin * vVecY;
    const c2x = centerX + uMax * uVecX + vMax * vVecX;
    const c2y = centerY + uMax * uVecY + vMax * vVecY;
    const c3x = centerX + uMin * uVecX + vMax * vVecX;
    const c3y = centerY + uMin * uVecY + vMax * vVecY;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(c0x, c0y);
    ctx.lineTo(c1x, c1y);
    ctx.lineTo(c2x, c2y);
    ctx.lineTo(c3x, c3y);
    ctx.closePath();

    // Deep charcoal crevice underfill matches the recessed stone joints with zero background gaps
    ctx.fillStyle = '#080d12';
    ctx.fill();
    ctx.clip();

    // Exact world-locked 2D affine mapping onto rotated diamond corners dividing by selected mip size
    const {canvas: variantCanvas, width: mipW, height: mipH, pad} = mip;
    const startIdx = assign.uvRot;
    const pOrigin = verts[startIdx];
    const pU = verts[(startIdx + 1) % 4];
    const pV = verts[(startIdx + 3) % 4];
    const mapUx = pU.x - pOrigin.x;
    const mapUy = pU.y - pOrigin.y;
    const mapVx = pV.x - pOrigin.x;
    const mapVy = pV.y - pOrigin.y;

    ctx.save();
    this.applyTerrainCanvasSmoothing(ctx, floorSmoothing);
    ctx.transform(
      mapUx / mipW,
      mapUy / mipW,
      mapVx / mipH,
      mapVy / mipH,
      pOrigin.x,
      pOrigin.y,
    );
    ctx.drawImage(
      variantCanvas,
      -pad,
      -pad,
      mipW + pad * 2,
      mipH + pad * 2,
    );
    ctx.restore();

    // Restrained elevation-tier depth separation across 0.0 / 0.5 / 1.0 planes
    if (elev === 0) {
      ctx.fillStyle = 'rgba(4, 9, 14, 0.22)';
      ctx.fill();
    } else if (elev === 1) {
      ctx.fillStyle = 'rgba(5, 11, 17, 0.09)';
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(130, 172, 182, 0.035)';
      ctx.fill();
    }

    // Subtle screen-space directional bevel differentiation coherent with upper-left cliff lighting
    // across all four rotated camera orientations (0°/90°/180°/270°) and 350ms orbit transitions:
    // strictly desaturated dark stone rim & shadow, never bright UI grid lines.
    let topIdx = 0;
    for (let i = 1; i < 4; i++) {
      if (verts[i].y < verts[topIdx].y) topIdx = i;
    }
    const inset = 0.935;
    const vTop = {
      x: centerX + (verts[topIdx].x - centerX) * inset,
      y: centerY + (verts[topIdx].y - centerY) * inset,
    };
    const vRight = {
      x: centerX + (verts[(topIdx + 1) % 4].x - centerX) * inset,
      y: centerY + (verts[(topIdx + 1) % 4].y - centerY) * inset,
    };
    const vBottom = {
      x: centerX + (verts[(topIdx + 2) % 4].x - centerX) * inset,
      y: centerY + (verts[(topIdx + 2) % 4].y - centerY) * inset,
    };
    const vLeft = {
      x: centerX + (verts[(topIdx + 3) % 4].x - centerX) * inset,
      y: centerY + (verts[(topIdx + 3) % 4].y - centerY) * inset,
    };
    const s = this.scaleFactor;

    // Restrained upper-left weathered stone rim catchlight
    ctx.beginPath();
    ctx.moveTo(vLeft.x, vLeft.y);
    ctx.lineTo(vTop.x, vTop.y);
    ctx.strokeStyle = 'rgba(134, 168, 178, 0.14)';
    ctx.lineWidth = Math.max(1.0, 1.05 * s);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(vTop.x, vTop.y);
    ctx.lineTo(vRight.x, vRight.y);
    ctx.strokeStyle = 'rgba(116, 150, 160, 0.08)';
    ctx.lineWidth = Math.max(0.9, 0.9 * s);
    ctx.stroke();

    // Subtle lower-right / lower-left recessed bevel shadow inside each slab edge
    ctx.beginPath();
    ctx.moveTo(vRight.x, vRight.y);
    ctx.lineTo(vBottom.x, vBottom.y);
    ctx.strokeStyle = 'rgba(3, 6, 10, 0.30)';
    ctx.lineWidth = Math.max(1.1, 1.15 * s);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(vBottom.x, vBottom.y);
    ctx.lineTo(vLeft.x, vLeft.y);
    ctx.strokeStyle = 'rgba(4, 7, 11, 0.20)';
    ctx.lineWidth = Math.max(1.0, 1.0 * s);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Preserved previous smooth seamless "Cavern tile" texture (`cavern_tile_smooth` fallback)
   * mapped onto a single walkable diamond tile top using an exact 2D affine transform from
   * `[0, tileSize] × [0, tileSize]` onto the tile's rotated diamond basis `(p0, p1, p2, p3)`.
   * Expands the clip polygon outward by ~0.78px ONLY across shared same-elevation seams to prevent
   * subpixel anti-aliased hairline gaps while keeping perimeter and cliff-drop edges exact so the
   * texture never bleeds onto vertical cliff faces.
   */
  private drawCavernTileFloorTop(
    ctx: CanvasRenderingContext2D,
    mip: MipLevelCanvas,
    floorSmoothing: TerrainCanvasSmoothingState,
    centerX: number,
    centerY: number,
    p0x: number,
    p0y: number,
    uVecX: number,
    uVecY: number,
    vVecX: number,
    vVecY: number,
    elev: number,
    edgeSameElev: ReadonlyArray<boolean>,
  ): void {
    // Expand strictly across edges that meet a same-elevation neighbor (~0.78px world overlap)
    // Edge indices: 0 = North (v=-0.5), 1 = East (u=+0.5), 2 = South (v=+0.5), 3 = West (u=-0.5)
    const seamPad = 0.0042;
    const uMin = edgeSameElev[3] ? -0.5 - seamPad : -0.5;
    const uMax = edgeSameElev[1] ? 0.5 + seamPad : 0.5;
    const vMin = edgeSameElev[0] ? -0.5 - seamPad : -0.5;
    const vMax = edgeSameElev[2] ? 0.5 + seamPad : 0.5;

    const c0x = centerX + uMin * uVecX + vMin * vVecX;
    const c0y = centerY + uMin * uVecY + vMin * vVecY;
    const c1x = centerX + uMax * uVecX + vMin * vVecX;
    const c1y = centerY + uMax * uVecY + vMin * vVecY;
    const c2x = centerX + uMax * uVecX + vMax * vVecX;
    const c2y = centerY + uMax * uVecY + vMax * vVecY;
    const c3x = centerX + uMin * uVecX + vMax * vVecX;
    const c3y = centerY + uMin * uVecY + vMax * vVecY;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(c0x, c0y);
    ctx.lineTo(c1x, c1y);
    ctx.lineTo(c2x, c2y);
    ctx.lineTo(c3x, c3y);
    ctx.closePath();

    // Dark cavern stone base fill beneath clip guarantees zero translucent fringe on any edge
    ctx.fillStyle = '#18242c';
    ctx.fill();
    ctx.clip();

    // Exact affine map from texture space [0, mip.width] × [0, mip.height] -> rotated 2:1 diamond
    const {canvas, width: mipW, height: mipH, pad} = mip;
    ctx.save();
    this.applyTerrainCanvasSmoothing(ctx, floorSmoothing);
    ctx.transform(
      uVecX / mipW,
      uVecY / mipW,
      vVecX / mipH,
      vVecY / mipH,
      p0x,
      p0y,
    );
    ctx.drawImage(canvas, -pad, -pad, mipW + pad * 2, mipH + pad * 2);
    ctx.restore();

    // Subtle elevation-tier ambient lighting harmonization across 0.0 / 0.5 / 1.0 tiers
    // (uniform within each elevation plane so neighboring same-elevation tiles stay seamless)
    const ambientTint =
      elev >= 2
        ? 'rgba(10, 22, 32, 0.22)'
        : elev === 1
          ? 'rgba(8, 19, 28, 0.34)'
          : 'rgba(6, 15, 23, 0.46)';
    ctx.fillStyle = ambientTint;
    ctx.fill();

    ctx.restore();
  }

  /**
   * Preserved procedural basalt stone top-surface renderer retained cleanly as fallback
   * (`FLOOR_SURFACE_MODE === 'procedural_fallback'` or while the floor texture loads).
   */
  private drawProceduralFloorTop(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    verts: ReadonlyArray<{x: number; y: number}>,
    axisColX: number,
    axisColY: number,
    axisRowX: number,
    axisRowY: number,
    elev: number,
    isChecker: boolean,
    detail: TileMicroDetail | undefined,
  ): void {
    const s = this.scaleFactor;

    ctx.beginPath();
    ctx.moveTo(verts[0].x, verts[0].y);
    ctx.lineTo(verts[1].x, verts[1].y);
    ctx.lineTo(verts[2].x, verts[2].y);
    ctx.lineTo(verts[3].x, verts[3].y);
    ctx.closePath();

    // Low-contrast abyssal slate & muted deep-teal basalt stone fill, gently lifted per tier
    const tierLift = Math.min(24, elev * 4);
    const clampedElev = Math.min(6, elev);
    const baseR = (isChecker ? 19 : 23) + tierLift;
    const baseG = (isChecker ? 31 : 38) + tierLift + clampedElev * 2;
    const baseB = (isChecker ? 39 : 48) + tierLift + clampedElev * 3;
    const delta = detail ? Math.round(detail.shadeDelta) : 0;
    ctx.fillStyle = `rgb(${baseR + delta}, ${baseG + delta}, ${baseB + delta})`;
    ctx.fill();

    // Subtle upper bevel sheen locked to the top-most projected corner of each stone diamond
    let topIdx = 0;
    for (let i = 1; i < 4; i++) {
      if (verts[i].y < verts[topIdx].y) topIdx = i;
    }
    const vTop = verts[topIdx];
    const vRight = verts[(topIdx + 1) % 4];
    const vLeft = verts[(topIdx + 3) % 4];
    ctx.beginPath();
    ctx.moveTo(vTop.x, vTop.y + 2 * s);
    ctx.lineTo(vRight.x + (x - vRight.x) * 0.04, vRight.y);
    ctx.lineTo(vTop.x, vTop.y + 6.5 * s);
    ctx.lineTo(vLeft.x + (x - vLeft.x) * 0.04, vLeft.y);
    ctx.closePath();
    ctx.fillStyle = 'rgba(130, 195, 200, 0.045)';
    ctx.fill();

    // Deterministic stone fissures, mineral specks & faint deep-teal veins (rotated rigidly with tile)
    if (detail) {
      ctx.save();
      const crackWidth = Math.max(1, 1.15 * s);
      const mapLocal = (u: number, v: number) => ({
        px: x + u * axisColX + v * axisRowX,
        py: y + u * axisColY + v * axisRowY,
      });
      if (detail.crackA) {
        const p0 = mapLocal(detail.crackA[0], detail.crackA[1]);
        const p1 = mapLocal(detail.crackA[2], detail.crackA[3]);
        ctx.strokeStyle = 'rgba(5, 9, 13, 0.55)';
        ctx.lineWidth = crackWidth;
        ctx.beginPath();
        ctx.moveTo(p0.px, p0.py);
        ctx.lineTo(p1.px, p1.py);
        ctx.stroke();
      }
      if (detail.crackB) {
        const p0 = mapLocal(detail.crackB[0], detail.crackB[1]);
        const p1 = mapLocal(detail.crackB[2], detail.crackB[3]);
        ctx.strokeStyle = 'rgba(5, 9, 13, 0.42)';
        ctx.lineWidth = crackWidth * 0.9;
        ctx.beginPath();
        ctx.moveTo(p0.px, p0.py);
        ctx.lineTo(p1.px, p1.py);
        ctx.stroke();
      }
      if (detail.vein) {
        const p0 = mapLocal(detail.vein[0], detail.vein[1]);
        const p1 = mapLocal(detail.vein[2], detail.vein[3]);
        ctx.strokeStyle = 'rgba(54, 230, 194, 0.12)';
        ctx.lineWidth = crackWidth;
        ctx.beginPath();
        ctx.moveTo(p0.px, p0.py);
        ctx.lineTo(p1.px, p1.py);
        ctx.stroke();
      }
      for (const sp of detail.specks) {
        const speckSize = Math.max(1, Math.round(sp.r * s));
        const spPt = mapLocal(sp.dx, sp.dy);
        ctx.fillStyle = sp.teal
          ? 'rgba(54, 230, 194, 0.16)'
          : 'rgba(9, 15, 21, 0.45)';
        ctx.fillRect(
          Math.round(spPt.px),
          Math.round(spPt.py),
          speckSize,
          speckSize,
        );
      }
      ctx.restore();
    }
  }

  /**
   * Renders one camera-facing vertical cliff or outer base-slab skirt wall between
   * projected top-edge endpoints `pLeft` and `pRight` (`pLeft.x < pRight.x`).
   * Uses the active "Ancient Basalt Cavern Wall" texture when loaded and active,
   * automatically falling back to the preserved procedural stratified basalt cliff
   * renderer when `WALL_SURFACE_MODE === 'procedural_fallback'` or while loading.
   */
  private drawBasaltCliffFace(
    ctx: CanvasRenderingContext2D,
    pLeft: {x: number; y: number},
    pRight: {x: number; y: number},
    exposedWallH: number,
    seamTuckPx: number,
    isFrontLeft: boolean,
    seedIndex: number,
    isFullUnitCliff = false,
    wallMip: MipLevelCanvas | null = null,
    wallAspectRatio = ANCIENT_BASALT_WALL_ASSET.height /
      ANCIENT_BASALT_WALL_ASSET.width,
    edgeIndex = 0,
    col = 0,
    row = 0,
    elev = 0,
    isPerimeter = false,
    steelBlueCliffPanels: Record<
      CavernCliffPanelId,
      ActiveSteelBlueCliffPanelMip
    > | null = null,
    cliffSmoothing: TerrainCanvasSmoothingState = {
      smoothingEnabled: true,
      smoothingQuality: 'high',
    },
  ): void {
    if (wallMip || steelBlueCliffPanels) {
      this.drawTexturedBasaltWallFace(
        ctx,
        wallMip,
        wallAspectRatio,
        pLeft,
        pRight,
        exposedWallH,
        seamTuckPx,
        edgeIndex,
        col,
        row,
        elev,
        isPerimeter,
        steelBlueCliffPanels,
        cliffSmoothing,
      );
      return;
    }
    this.drawProceduralBasaltCliffFace(
      ctx,
      pLeft,
      pRight,
      exposedWallH,
      seamTuckPx,
      isFrontLeft,
      seedIndex,
      isFullUnitCliff,
    );
  }

  /**
   * Renders a subtle, understated tarnished-bronze outline strictly inside the exact
   * visible exposed vertical cliff quad `(pLeft -> pRight, height = exposedWallH)`.
   * Drawn immediately after `drawBasaltCliffFace` inside the depth-sorted tile loop so
   * foreground terrain and units naturally occlude it across all 4 camera orientations
   * (0° / 90° / 180° / 270°) and smooth 350ms rotation transitions.
   */
  private drawInspectedCliffHighlight(
    ctx: CanvasRenderingContext2D,
    pLeft: {x: number; y: number},
    pRight: {x: number; y: number},
    exposedWallH: number,
  ): void {
    const dx = pRight.x - pLeft.x;
    const dy = pRight.y - pLeft.y;
    const edgeLen = Math.hypot(dx, dy);
    if (
      !Number.isFinite(dx) ||
      !Number.isFinite(dy) ||
      !Number.isFinite(exposedWallH) ||
      dx < 3 ||
      edgeLen < 4 ||
      exposedWallH < 4
    ) {
      return;
    }

    const s = this.scaleFactor;
    const tInset = Math.min(0.06, Math.max(0.015, (2.2 * s) / edgeLen));
    const vInset = Math.min(exposedWallH * 0.14, Math.max(1.8, 1.4 * s));

    const qLeftX = pLeft.x + dx * tInset;
    const qLeftY = pLeft.y + dy * tInset;
    const qRightX = pRight.x - dx * tInset;
    const qRightY = pRight.y - dy * tInset;

    const topL = qLeftY + vInset;
    const topR = qRightY + vInset;
    const botR = qRightY + exposedWallH - vInset;
    const botL = qLeftY + exposedWallH - vInset;

    const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 2.4);

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(qLeftX, topL);
    ctx.lineTo(qRightX, topR);
    ctx.lineTo(qRightX, botR);
    ctx.lineTo(qLeftX, botL);
    ctx.closePath();

    // Subtle warm bronze veil so basalt texture stays clearly readable
    ctx.fillStyle = 'rgba(212, 162, 89, 0.11)';
    ctx.fill();

    const tileScale = this.getTileScale();
    // Crisp tarnished-bronze outline matching floor inspection styling
    ctx.strokeStyle = `rgba(224, 178, 108, ${(0.76 + 0.14 * pulse).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.0, 1.9 * tileScale, 1.45 * s);
    ctx.stroke();

    // Fine inner rim highlight
    const innerT = Math.min(0.11, tInset + (2.0 * s) / edgeLen);
    const innerV = Math.min(exposedWallH * 0.24, vInset + 1.5 * s);
    if (innerT < 0.4 && innerV * 2 < exposedWallH - 2) {
      const iLX = pLeft.x + dx * innerT;
      const iLY = pLeft.y + dy * innerT;
      const iRX = pRight.x - dx * innerT;
      const iRY = pRight.y - dy * innerT;
      ctx.beginPath();
      ctx.moveTo(iLX, iLY + innerV);
      ctx.lineTo(iRX, iRY + innerV);
      ctx.lineTo(iRX, iRY + exposedWallH - innerV);
      ctx.lineTo(iLX, iLY + exposedWallH - innerV);
      ctx.closePath();
      ctx.strokeStyle = 'rgba(244, 208, 148, 0.30)';
      ctx.lineWidth = Math.max(1.0, 0.95 * tileScale, 0.72 * s);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Maps the zoom-selected mip tier of "Ancient Basalt Cavern Wall" (`ancient_basalt_cavern_wall`,
   * `1200×896 → 600×448 → 300×224 → 150×112`) onto an exposed vertical cliff or perimeter skirt
   * parallelogram using an exact aspect-preserving 2D affine transform:
   * - Horizontal basis follows the projected diamond edge `edgeVec = (pRight - pLeft)` divided
   *   by the selected mip's exact `texW` with continuous collinear phase.
   * - Vertical basis uses the invariant base aspect ratio `wallAspectRatio` divided by the
   *   selected mip's exact `texH`, guaranteeing zero UV shift or scale jump across mip tiers.
   * - Clamps interior cliffs cleanly to `exposedWallH + seamTuckPx` (`neighborTopY + 2 px`)
   *   and aligns the bottom ground-contact darkening gradient strictly to `exposedWallH`.
   */
  private drawTexturedBasaltWallFace(
    ctx: CanvasRenderingContext2D,
    wallMip: MipLevelCanvas | null,
    wallAspectRatio: number,
    pLeft: {x: number; y: number},
    pRight: {x: number; y: number},
    exposedWallH: number,
    seamTuckPx: number,
    edgeIndex: number,
    col: number,
    row: number,
    elev: number,
    isPerimeter: boolean,
    steelBlueCliffPanels: Record<
      CavernCliffPanelId,
      ActiveSteelBlueCliffPanelMip
    > | null = null,
    cliffSmoothing: TerrainCanvasSmoothingState = {
      smoothingEnabled: true,
      smoothingQuality: 'high',
    },
  ): void {
    const dx = pRight.x - pLeft.x;
    const dy = pRight.y - pLeft.y;
    const edgeLen = Math.hypot(dx, dy);
    if (
      !Number.isFinite(dx) ||
      !Number.isFinite(dy) ||
      !Number.isFinite(exposedWallH) ||
      dx <= 0.25 ||
      edgeLen <= 0.5 ||
      exposedWallH <= 0.5
    ) {
      return;
    }

    const useSteelBlueCliff =
      this.battlefieldScalePreset === 'extra_compact_112' &&
      this.extraCompactWallTextureMode === 'steel_blue_cliff' &&
      steelBlueCliffPanels !== null;

    if (!useSteelBlueCliff && !wallMip) {
      return;
    }

    const canonicalEdgeLen = Math.hypot(this.tileW * 0.5, this.tileH * 0.5);

    // Slight ~0.55px downward-only extension on the lower endpoint seals internal 90° vertical
    // corners and collinear panel joins without ever bleeding wall pixels above a floor top rim.
    const extLen = Math.min(0.55, edgeLen * 0.25);
    const ux = dx / edgeLen;
    const uy = dy / edgeLen;
    const clipLeftX = dy < 0 ? pLeft.x - ux * extLen : pLeft.x;
    const clipLeftY = dy < 0 ? pLeft.y - uy * extLen : pLeft.y;
    const clipRightX = dy >= 0 ? pRight.x + ux * extLen : pRight.x;
    const clipRightY = dy >= 0 ? pRight.y + uy * extLen : pRight.y;
    // Exact bottom clamp: `neighborTopY + seamTuckPx` on exposed interior cliffs, full skirt on perimeter
    const totalWallH = exposedWallH + seamTuckPx + (isPerimeter ? 0.5 : 0);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(clipLeftX, clipLeftY);
    ctx.lineTo(clipRightX, clipRightY);
    ctx.lineTo(clipRightX, clipRightY + totalWallH);
    ctx.lineTo(clipLeftX, clipLeftY + totalWallH);
    ctx.closePath();

    // Solid dark basalt base underfill prevents subpixel background bleed
    ctx.fillStyle =
      this.materialPaletteMode === 'charcoal_cavern' ? '#050608' : '#091016';
    ctx.fill();
    ctx.clip();

    if (useSteelBlueCliff && steelBlueCliffPanels) {
      // Temporary reversible 3-panel Steel-Blue Cliff atlas preview:
      // 1 panel width = 1 tile edge (`tilesPerRepeatU = 1.0`), exact aspect-preserving
      // vertical scale, and single clamped vertical window (zero horizontal or vertical wrap seam).
      const panelId =
        this.steelBlueCliffDistribution.get(`${col},${row},${edgeIndex}`) ??
        'p1';
      const panelEntry = steelBlueCliffPanels[panelId];
      const {canvas, width: texW, height: texH, pad} = panelEntry.mip;

      if (texW > 0 && texH > 0) {
        const repeatWorldW = canonicalEdgeLen;
        const baseRepeatWorldH = repeatWorldW * panelEntry.aspectRatio;
        const safeSpanV = Math.max(0.25, 1 - panelEntry.safeVMin);
        const repeatWorldH = Math.max(
          baseRepeatWorldH,
          totalWallH / safeSpanV,
        );
        const visibleFrac = Math.min(
          safeSpanV,
          totalWallH / Math.max(1, repeatWorldH),
        );
        const maxOffsetV = Math.max(
          0,
          1 - panelEntry.safeVMin - visibleFrac,
        );
        const faceHash =
          (((col + 13) * 374761393) ^
            ((row + 29) * 668265263) ^
            ((edgeIndex + 5) * 1274126177) ^
            0x9e3779b9) >>>
          0;
        const hV = ((faceHash ^ (faceHash >>> 13)) >>> 0) / 4294967296;
        const vStart = panelEntry.safeVMin + hV * maxOffsetV;

        const mA = dx / texW;
        const mB = dy / texW;
        const mD = repeatWorldH / texH;
        if (
          Number.isFinite(mA) &&
          Number.isFinite(mB) &&
          Number.isFinite(mD) &&
          repeatWorldH > 1
        ) {
          ctx.save();
          this.applyTerrainCanvasSmoothing(ctx, cliffSmoothing);
          ctx.transform(mA, mB, 0, mD, pLeft.x, pLeft.y);
          ctx.drawImage(
            canvas,
            -pad,
            -vStart * texH - pad,
            texW + pad * 2,
            texH + pad * 2,
          );
          ctx.restore();
        }
      }
    } else if (wallMip) {
      const {canvas, width: texW, height: texH, pad} = wallMip;
      // Aspect-preserving world tiling dimensions locked to exact native 1200:896 ratio
      // across all mip tiers so vertical phase `v0` is bit-for-bit identical at every zoom level.
      const tilesPerRepeatU = ANCIENT_BASALT_WALL_ASSET.tilesPerRepeatU;
      const repeatWorldW = canonicalEdgeLen * tilesPerRepeatU;
      const repeatWorldH = repeatWorldW * wallAspectRatio;

      if (
        texW > 0 &&
        texH > 0 &&
        Number.isFinite(repeatWorldH) &&
        repeatWorldH > 1
      ) {
        // Continuous world-plane U coordinate along collinear wall faces across all 4 angles,
        // anchored cleanly to (col, row - REORIENT_NORTH_ROWS) so all collinear cliff faces across
        // the 9×15 arena (including new North/South extension rows) align seamlessly:
        //   k=0 (North): pLeft=v1 -> pRight=v0 runs -col on plane planeRow
        //   k=1 (East):  pLeft=v2 -> pRight=v1 runs -planeRow on plane col
        //   k=2 (South): pLeft=v3 -> pRight=v2 runs +col on plane planeRow
        //   k=3 (West):  pLeft=v0 -> pRight=v3 runs +planeRow on plane col
        const planeRow = row - REORIENT_NORTH_ROWS;
        let planeId: number;
        let edgeStartCoord: number;
        if (edgeIndex === 0) {
          planeId = planeRow;
          edgeStartCoord = -(col + 0.5);
        } else if (edgeIndex === 1) {
          planeId = col;
          edgeStartCoord = -(planeRow + 0.5);
        } else if (edgeIndex === 2) {
          planeId = planeRow;
          edgeStartCoord = col - 0.5;
        } else {
          planeId = col;
          edgeStartCoord = planeRow - 0.5;
        }

        // Deterministic per-plane phase offset so separate ridges vary while collinear panels stay seamless
        const planeHash =
          (((edgeIndex + 1) * 73856093) ^
            ((planeId + 11) * 19349663) ^
            0x9e3779b9) >>>
          0;
        const planeOffsetU = (planeHash & 0xffff) / 65536;
        const planeOffsetV = ((planeHash >>> 16) & 0xffff) / 65536;

        const uRaw = edgeStartCoord / tilesPerRepeatU + planeOffsetU;
        const vRaw = (-elev * this.stepH) / repeatWorldH + planeOffsetV;
        const u0 = ((uRaw % 1) + 1) % 1;
        const v0 = ((vRaw % 1) + 1) % 1;

        // Exact 2D affine mapping from selected mip space (tx, ty) -> world space:
        //   (u0*texW, v0*texH) -> (pLeft.x, pLeft.y)
        //   +texW along tx     -> +(tilesPerRepeatU * dx, tilesPerRepeatU * dy)
        //   +texH along ty     -> +(0, repeatWorldH)
        const mA = (tilesPerRepeatU * dx) / texW;
        const mB = (tilesPerRepeatU * dy) / texW;
        const mD = repeatWorldH / texH;
        const mE = pLeft.x - u0 * tilesPerRepeatU * dx;
        const mF = pLeft.y - u0 * tilesPerRepeatU * dy - v0 * repeatWorldH;

        if (
          Number.isFinite(mA) &&
          Number.isFinite(mB) &&
          Number.isFinite(mD) &&
          Number.isFinite(mE) &&
          Number.isFinite(mF)
        ) {
          ctx.save();
          this.applyTerrainCanvasSmoothing(ctx, cliffSmoothing);
          ctx.transform(mA, mB, 0, mD, mE, mF);

          const uSpan = 1 / tilesPerRepeatU;
          const vSpan = totalWallH / repeatWorldH;
          const extU = Math.min(0.3, (extLen + 1) / (edgeLen * tilesPerRepeatU));
          const ixStart = Math.floor(u0 - extU - 0.02);
          const ixEnd = Math.floor(u0 + uSpan + extU + 0.02);
          const iyStart = Math.floor(v0 - 0.01);
          const iyEnd = Math.floor(v0 + vSpan + 0.02);
          const drawW = texW + pad * 2;
          const drawH = texH + pad * 2;

          for (let iy = iyStart; iy <= iyEnd; iy++) {
            const destY = iy * texH - pad;
            for (let ix = ixStart; ix <= ixEnd; ix++) {
              const destX = ix * texW - pad;
              ctx.drawImage(canvas, destX, destY, drawW, drawH);
            }
          }
          ctx.restore();
        }
      }
    }

    // Edge-parallel directional 3D lighting, overhanging top-lip shadow & bottom contact darkening
    // Transform into wall-local coordinates where top rim is y=0 and exposed base is y=exposedWallH.
    ctx.save();
    ctx.transform(dx, dy, 0, 1, pLeft.x, pLeft.y);

    // Directional cliff-face shadow factor (`shadowT ∈ [0, 1]`):
    // - `'world_space'`: derived strictly from the cliff face's world-space outward cardinal
    //   normal (`TILE_EDGE_NEIGHBORS[edgeIndex]`, 0=N, 1=E, 2=S, 3=W) dotted with the fixed
    //   world-space directional light origin vector `(-wCol, -wRow)`, so every physical cliff
    //   face maintains consistent lighting across all 4 rotations (West 0.00, South 0.24,
    //   North 0.32, East 1.00).
    // - `'original'`: preserves exact screen-space upper-left directional shading across angles.
    let shadowT: number;
    if (this.shadowDirectionMode === 'world_space') {
      const nb = TILE_EDGE_NEIGHBORS[edgeIndex] ?? TILE_EDGE_NEIGHBORS[0];
      const dot =
        nb.dCol * -WORLD_SPACE_ENV_SHADOW_CAST_DIR[0] +
        nb.dRow * -WORLD_SPACE_ENV_SHADOW_CAST_DIR[1];
      const halfLam = Math.max(0, Math.min(1, 0.5 - 0.5 * dot));
      shadowT = Math.pow(halfLam, 1.85);
    } else {
      const isoSlopeRef = Math.SQRT1_2 * 0.6324555; // 1 / sqrt(5) ≈ 0.4472136
      shadowT = Math.max(
        0,
        Math.min(1, (isoSlopeRef - uy) / (2 * isoSlopeRef)),
      );
    }

    const lighting = this.getActiveLightingProfile();
    const cliffLight = lighting.cliff;
    const isLocalActive = this.isLocalLightingActive(lighting);
    const localCliffLight: CachedCliffFaceLight | null = isLocalActive
      ? (this.staticLocalLightCache.cliffByFaceKey.get(
          `${col},${row},${edgeIndex}`,
        ) ?? null)
      : null;
    const cliffShadowReliefScale =
      localCliffLight && localCliffLight.avgIrradiance > 0
        ? Math.max(
            0.35,
            1 -
              localCliffLight.avgIrradiance *
                lighting.localLighting.cliffIntensityScale *
                lighting.localLighting.shadowReliefStrength,
          )
        : 1;

    // 1. Directional face shading driven purely from the active EnvironmentLightingProfile:
    // front-left receives subtle ambient lift so basalt fractures stay crisp; front-right
    // receives deeper directional shadow so 90° cliff corners read unmistakably 3D.
    // Stage 2 local light proportionally relieves directional shadow on cliffs facing the light.
    if (shadowT < 0.5) {
      const litStrength = (1 - shadowT * 2) * cliffLight.ambientLiftMaxAlpha;
      const liftH = Math.max(1, exposedWallH * 0.65);
      const liftGrad = ctx.createLinearGradient(0, 0, 0, liftH);
      liftGrad.addColorStop(
        0,
        rgbaTuple(cliffLight.ambientLiftRgb, litStrength),
      );
      liftGrad.addColorStop(1, rgbaTuple(cliffLight.ambientLiftRgb, 0));
      ctx.fillStyle = liftGrad;
      ctx.fillRect(-0.5, 0, 2.0, liftH);
    }

    const cliffsCohesion = this.isCohesionCategoryActive('cliffs');
    const dirGrad = ctx.createLinearGradient(0, 0, 0, exposedWallH);
    if (cliffsCohesion) {
      const dirTopAlpha =
        (cliffLight.directionalCohesionStartBase +
          this.scaleTerrainShadowAlpha(
            shadowT * cliffLight.directionalCohesionStartScale,
            Math.max(0, 0.62 - cliffLight.directionalCohesionStartBase),
          )) *
        cliffShadowReliefScale;
      const dirBotAlpha =
        (cliffLight.directionalCohesionEndBase +
          this.scaleTerrainShadowAlpha(
            shadowT * cliffLight.directionalCohesionEndScale,
            Math.max(0, 0.68 - cliffLight.directionalCohesionEndBase),
          )) *
        cliffShadowReliefScale;
      dirGrad.addColorStop(
        0,
        rgbaTuple(cliffLight.directionalCohesionShadowRgb, dirTopAlpha),
      );
      dirGrad.addColorStop(
        1,
        rgbaTuple(cliffLight.directionalCohesionShadowRgb, dirBotAlpha),
      );
    } else {
      const dirTopAlpha =
        (cliffLight.directionalBaseStartBase +
          this.scaleTerrainShadowAlpha(
            shadowT * cliffLight.directionalBaseStartScale,
            Math.max(0, 0.62 - cliffLight.directionalBaseStartBase),
          )) *
        cliffShadowReliefScale;
      const dirBotAlpha =
        (cliffLight.directionalBaseEndBase +
          this.scaleTerrainShadowAlpha(
            shadowT * cliffLight.directionalBaseEndScale,
            Math.max(0, 0.68 - cliffLight.directionalBaseEndBase),
          )) *
        cliffShadowReliefScale;
      dirGrad.addColorStop(
        0,
        rgbaTuple(cliffLight.directionalShadowRgb, dirTopAlpha),
      );
      dirGrad.addColorStop(
        1,
        rgbaTuple(cliffLight.directionalShadowBotRgb, dirBotAlpha),
      );
    }
    ctx.fillStyle = dirGrad;
    ctx.fillRect(-0.5, 0, 2.0, totalWallH);

    // 2. Subtle top-edge lip shadow tucked directly beneath the overhanging floor diamond rim
    // When testing reduced Extra Compact cliff heights (40px / 32px), cap lip & contact shadows
    // proportionally so short cliffs stay crisp and textured; 61px, Standard & Compact stay identical.
    const tileScale = this.getTileScale();
    const isReducedExtraCompactElev =
      this.battlefieldScalePreset === 'extra_compact_112' && this.stepH < 61;
    const reducedElevScale = isReducedExtraCompactElev
      ? Math.min(1, this.stepH / 61)
      : 1;
    const lipShadowH = isReducedExtraCompactElev
      ? Math.min(
          exposedWallH * 0.14,
          Math.max(8 * tileScale, Math.round(14 * tileScale)) *
            reducedElevScale,
        )
      : Math.min(
          exposedWallH * 0.34,
          Math.max(8 * tileScale, Math.round(14 * tileScale)),
        );
    if (lipShadowH > 1) {
      const lipTopAlpha = this.scaleTerrainShadowAlpha(
        cliffLight.overhangLipAlpha,
        0.84,
      );
      const lipMidAlpha = this.scaleTerrainShadowAlpha(
        cliffLight.overhangLipMidAlpha,
        0.42,
      );
      const lipGrad = ctx.createLinearGradient(0, 0, 0, lipShadowH);
      lipGrad.addColorStop(
        0,
        rgbaTuple(cliffLight.overhangLipRgb, lipTopAlpha),
      );
      lipGrad.addColorStop(
        0.45,
        rgbaTuple(cliffLight.overhangLipMidRgb, lipMidAlpha),
      );
      lipGrad.addColorStop(1, rgbaTuple(cliffLight.overhangLipMidRgb, 0));
      ctx.fillStyle = lipGrad;
      ctx.fillRect(-0.5, 0, 2.0, lipShadowH);
    }

    // 2B. Sculpted muted cool-grey cliff top-lip catchlight (strictly Charcoal Cavern when lit):
    //     crisp on upper-left lit cliff faces (`shadowT -> 0`), subdued on shadowed right faces (`shadowT -> 1`).
    if (
      this.materialPaletteMode === 'charcoal_cavern' &&
      lighting.id !== 'baseline' &&
      cliffLight.topLipCatchlightAlpha > 0.002 &&
      exposedWallH > 3
    ) {
      const catchH = Math.min(
        exposedWallH * 0.25,
        Math.max(1.4, 2.2 * tileScale),
      );
      const catchAlpha =
        cliffLight.topLipCatchlightAlpha * (1 - 0.74 * shadowT);
      if (catchH > 0.5 && catchAlpha > 0.002) {
        const catchGrad = ctx.createLinearGradient(0, 0, 0, catchH);
        catchGrad.addColorStop(
          0,
          rgbaTuple(cliffLight.topLipCatchlightRgb, catchAlpha),
        );
        catchGrad.addColorStop(1, rgbaTuple(cliffLight.topLipCatchlightRgb, 0));
        ctx.fillStyle = catchGrad;
        ctx.fillRect(-0.5, 0, 2.0, catchH);
      }
    }

    // 3. Bottom ground-contact ambient occlusion aligned cleanly with the exposed cliff base
    // (`neighborTopY` = `exposedWallH`), or abyssal depth fade along the outer arena perimeter.
    if (!isPerimeter) {
      const contactH = Math.max(8 * tileScale, exposedWallH);
      const contactShadowH = isReducedExtraCompactElev
        ? Math.min(
            contactH * 0.18,
            Math.max(11 * tileScale, Math.round(20 * tileScale)) *
              reducedElevScale,
          )
        : Math.min(
            contactH * 0.36,
            Math.max(11 * tileScale, Math.round(20 * tileScale)),
          );
      const contactStart = Math.max(0, contactH - contactShadowH);
      if (contactH > contactStart + 0.5) {
        const contactMidAlpha = this.scaleTerrainShadowAlpha(
          cliffLight.contactAoMidAlpha,
          0.66,
        );
        const contactBaseAlpha = this.scaleTerrainShadowAlpha(
          cliffLight.contactAoAlpha,
          0.82,
        );
        const contactGrad = ctx.createLinearGradient(0, contactStart, 0, contactH);
        contactGrad.addColorStop(0, rgbaTuple(cliffLight.contactAoRgb, 0));
        contactGrad.addColorStop(
          0.82,
          rgbaTuple(cliffLight.contactAoRgb, contactMidAlpha),
        );
        contactGrad.addColorStop(
          1,
          rgbaTuple(cliffLight.contactAoRgb, contactBaseAlpha),
        );
        ctx.fillStyle = contactGrad;
        ctx.fillRect(-0.5, contactStart, 2.0, totalWallH - contactStart);
      }
    } else {
      const abyssStart = exposedWallH * 0.58;
      if (exposedWallH > abyssStart + 0.5) {
        const abyssGrad = ctx.createLinearGradient(0, abyssStart, 0, exposedWallH);
        abyssGrad.addColorStop(
          0,
          rgbaTuple(cliffLight.perimeterFadeStartRgb, 0),
        );
        abyssGrad.addColorStop(
          0.65,
          rgbaTuple(
            cliffLight.perimeterFadeRgb,
            cliffLight.perimeterFadeMidAlpha,
          ),
        );
        abyssGrad.addColorStop(
          1,
          rgbaTuple(cliffLight.perimeterFadeRgb, cliffLight.perimeterFadeAlpha),
        );
        ctx.fillStyle = abyssGrad;
        ctx.fillRect(-0.5, abyssStart, 2.0, totalWallH - abyssStart);
      }
    }

    ctx.restore();

    // Stage 2 clipped cliff-quad analytical local light gradient (strictly inside cliff clip
    // and before any inspect highlight):
    // pLeft = verts[(edgeIndex + 1) % 4] ("end"), pRight = verts[edgeIndex] ("start")
    if (localCliffLight) {
      this.applyQuadLocalLightingGradient(
        ctx,
        pLeft,
        pRight,
        {x: pRight.x, y: pRight.y + exposedWallH},
        {x: pLeft.x, y: pLeft.y + exposedWallH},
        [
          {x: clipLeftX, y: clipLeftY},
          {x: clipRightX, y: clipRightY},
          {x: clipRightX, y: clipRightY + totalWallH},
          {x: clipLeftX, y: clipLeftY + totalWallH},
        ],
        localCliffLight.topEndIrradiance,
        localCliffLight.topStartIrradiance,
        localCliffLight.bottomStartIrradiance,
        localCliffLight.bottomEndIrradiance,
        localCliffLight.rgb,
        lighting.localLighting.cliffIntensityScale,
        lighting.localLighting,
      );
    }

    ctx.restore();
  }

  /**
   * Preserved previous procedural stratified basalt cliff-face renderer retained cleanly
   * as fallback (`WALL_SURFACE_MODE === 'procedural_fallback'` or while the wall texture loads).
   * Respects the exact same exposed-height clamp (`exposedWallH + seamTuckPx`).
   */
  private drawProceduralBasaltCliffFace(
    ctx: CanvasRenderingContext2D,
    pLeft: {x: number; y: number},
    pRight: {x: number; y: number},
    exposedWallH: number,
    seamTuckPx: number,
    isFrontLeft: boolean,
    seedIndex: number,
    isFullUnitCliff = false,
  ): void {
    const skirtH = exposedWallH + seamTuckPx;
    const s = this.scaleFactor;
    const lipH = Math.min(
      Math.round(7 * s),
      Math.max(4, Math.round(exposedWallH * 0.3)),
    );
    const dx = pRight.x - pLeft.x;
    const dy = pRight.y - pLeft.y;
    const midX = (pLeft.x + pRight.x) * 0.5;
    const midY = (pLeft.y + pRight.y) * 0.5;

    // Upper stepped basalt lip
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.lineTo(pRight.x, pRight.y + lipH);
    ctx.lineTo(pLeft.x, pLeft.y + lipH);
    ctx.closePath();
    ctx.fillStyle = isFrontLeft ? '#14232d' : '#0e1921';
    ctx.fill();

    // Lower cliff wall spanning the full vertical step cleanly (78/156 px at 1.5×, 52/104 px in Prev)
    const gradTopY = midY + lipH;
    const gradBotY = midY + skirtH;
    if (
      Number.isFinite(midX) &&
      Number.isFinite(gradTopY) &&
      Number.isFinite(gradBotY) &&
      gradBotY > gradTopY + 0.5
    ) {
      const grad = ctx.createLinearGradient(midX, gradTopY, midX, gradBotY);
      grad.addColorStop(0, isFrontLeft ? THEME.cliffLeftTop : THEME.cliffRightTop);
      grad.addColorStop(1, isFrontLeft ? THEME.cliffLeftBot : THEME.cliffRightBot);
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = isFrontLeft ? THEME.cliffLeftTop : THEME.cliffRightTop;
    }
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y + lipH);
    ctx.lineTo(pRight.x, pRight.y + lipH);
    ctx.lineTo(pRight.x, pRight.y + skirtH);
    ctx.lineTo(pLeft.x, pLeft.y + skirtH);
    ctx.closePath();
    ctx.fill();

    // Stratified basalt ledge line under top bevel
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y + lipH);
    ctx.lineTo(pRight.x, pRight.y + lipH);
    ctx.strokeStyle = isFrontLeft
      ? THEME.cliffStrata
      : 'rgba(54, 230, 194, 0.08)';
    ctx.lineWidth = Math.max(1, 1.15 * s);
    ctx.stroke();

    const crackSign = isFrontLeft ? -1 : 1;

    // Subtle mid-tier bedding seam on tall 0.5-unit (78 px) cliff walls
    if (!isFullUnitCliff && skirtH >= 68) {
      const seamY = Math.round(lipH + (skirtH - lipH) * 0.52);
      ctx.beginPath();
      ctx.moveTo(pLeft.x, pLeft.y + seamY);
      ctx.lineTo(pRight.x, pRight.y + seamY);
      ctx.strokeStyle = isFrontLeft
        ? 'rgba(4, 8, 12, 0.45)'
        : 'rgba(3, 6, 10, 0.52)';
      ctx.lineWidth = Math.max(1, 1.0 * s);
      ctx.stroke();

      const crackT = seedIndex % 2 === 0 ? 0.35 : 0.65;
      const crackX = pLeft.x + dx * crackT;
      const crackBaseY = pLeft.y + dy * crackT;
      ctx.beginPath();
      ctx.moveTo(crackX, crackBaseY + lipH + 4);
      ctx.lineTo(crackX + 1.5 * s * crackSign, crackBaseY + seamY);
      ctx.lineTo(crackX - 1.0 * s * crackSign, crackBaseY + skirtH - 8);
      ctx.strokeStyle = isFrontLeft
        ? 'rgba(4, 7, 11, 0.36)'
        : 'rgba(3, 6, 10, 0.42)';
      ctx.lineWidth = Math.max(1, 0.85 * s);
      ctx.stroke();
    }

    // Half-unit basalt stratum, lower bedding seam & cleavage crack on sheer 1.0 (156/104 px) walls
    if (isFullUnitCliff) {
      const midStratumY = this.stepH;
      ctx.beginPath();
      ctx.moveTo(pLeft.x, pLeft.y + midStratumY);
      ctx.lineTo(pRight.x, pRight.y + midStratumY);
      ctx.strokeStyle = isFrontLeft
        ? 'rgba(4, 8, 12, 0.65)'
        : 'rgba(3, 6, 10, 0.72)';
      ctx.lineWidth = Math.max(1.2, 1.2 * s);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(pLeft.x, pLeft.y + midStratumY + 1.5 * s);
      ctx.lineTo(pRight.x, pRight.y + midStratumY + 1.5 * s);
      ctx.strokeStyle = isFrontLeft
        ? 'rgba(54, 230, 194, 0.08)'
        : 'rgba(54, 230, 194, 0.05)';
      ctx.lineWidth = Math.max(1, 0.9 * s);
      ctx.stroke();

      // Secondary lower-tier rock stratum when full wall spans 156 px (stepH >= 70)
      if (this.stepH >= 70 && skirtH > midStratumY + 24) {
        const lowerSeamY = Math.min(skirtH - 12, Math.round(midStratumY * 1.52));
        ctx.beginPath();
        ctx.moveTo(pLeft.x, pLeft.y + lowerSeamY);
        ctx.lineTo(pRight.x, pRight.y + lowerSeamY);
        ctx.strokeStyle = isFrontLeft
          ? 'rgba(4, 8, 12, 0.42)'
          : 'rgba(3, 6, 10, 0.5)';
        ctx.lineWidth = Math.max(1, 0.95 * s);
        ctx.stroke();
      }

      // Connected multi-segment basalt cleavage crack spanning strictly inside [lipH + 4, skirtH - 8]
      const crackT = seedIndex % 2 === 0 ? 0.37 : 0.63;
      const crackX = pLeft.x + dx * crackT;
      const crackBaseY = pLeft.y + dy * crackT;
      const crackTopY = crackBaseY + lipH + 4;
      const crackBotY = crackBaseY + Math.max(lipH + 12, skirtH - 8);
      const crackSpan = crackBotY - crackTopY;
      ctx.beginPath();
      ctx.moveTo(crackX, crackTopY);
      ctx.lineTo(crackX + 2 * s * crackSign, crackTopY + crackSpan * 0.42);
      ctx.lineTo(crackX - 1.5 * s * crackSign, crackTopY + crackSpan * 0.74);
      ctx.lineTo(crackX + 0.5 * s * crackSign, crackBotY);
      ctx.strokeStyle = isFrontLeft
        ? 'rgba(4, 7, 11, 0.45)'
        : 'rgba(3, 6, 10, 0.5)';
      ctx.lineWidth = Math.max(1, 0.9 * s);
      ctx.stroke();
    }

    // Vertical stone joint on left edge of panel
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pLeft.x, pLeft.y + skirtH);
    ctx.strokeStyle = isFrontLeft
      ? 'rgba(4, 7, 11, 0.8)'
      : 'rgba(4, 7, 11, 0.85)';
    ctx.lineWidth = Math.max(1, 1.2 * s);
    ctx.stroke();

    // Subtle tarnished-bronze anchor rivet every 2nd block
    if (seedIndex % 2 === 1 && skirtH >= 20 && Math.abs(dx) >= 18) {
      const rw = Math.max(3, Math.round(3 * s));
      const rh = Math.max(2, Math.round(2 * s));
      const rivetDrop = Math.min(
        Math.round(3 * s),
        Math.max(2, Math.round(lipH * 0.35)),
      );
      ctx.fillStyle = isFrontLeft
        ? THEME.bronzeDark
        : 'rgba(110, 81, 40, 0.7)';
      ctx.fillRect(
        Math.round(midX - rw * 0.5),
        Math.round(midY + rivetDrop),
        rw,
        rh,
      );
    }
  }

  /**
   * Renders one stepped cyan-jade path preview segment between adjacent tiles `(from -> to)`
   * following each tile's exact surface elevation, plus a directional chevron & node pip on
   * intermediate tiles. Depth-sorted inside the floor overlay pass so foreground cliffs
   * naturally occlude segments behind them.
   */
  private drawPreviewPathSegment(
    ctx: CanvasRenderingContext2D,
    from: Readonly<GridCoord>,
    to: Readonly<GridCoord>,
    next: Readonly<GridCoord> | null,
  ): void {
    const s = this.scaleFactor;
    const tileScale = this.getTileScale();
    const fromElev = this.getTileElevation(from.col, from.row);
    const toElev = this.getTileElevation(to.col, to.row);
    const pFrom = this.gridToWorld(from.col, from.row, fromElev);
    const pTo = this.gridToWorld(to.col, to.row, toElev);

    const pts: Array<{x: number; y: number}> = [pFrom];
    if (fromElev !== toElev) {
      const midCol = (from.col + to.col) * 0.5;
      const midRow = (from.row + to.row) * 0.5;
      pts.push(this.gridToWorld(midCol, midRow, fromElev));
      pts.push(this.gridToWorld(midCol, midRow, toElev));
    }
    pts.push(pTo);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Dark obsidian outline backing for crisp legibility on stone & cliff seams
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.strokeStyle = 'rgba(4, 14, 20, 0.78)';
    ctx.lineWidth = Math.max(1.0, 4.4 * tileScale, 3.2 * s);
    ctx.stroke();

    // Soft cyan-jade glow stroke
    ctx.strokeStyle = 'rgba(54, 230, 194, 0.36)';
    ctx.lineWidth = Math.max(1.0, 3.6 * tileScale, 2.5 * s);
    ctx.stroke();

    // Crisp bright cyan-jade center path line
    ctx.strokeStyle = 'rgba(130, 255, 234, 0.94)';
    ctx.lineWidth = Math.max(1.0, 2.0 * tileScale, 1.45 * s);
    ctx.stroke();

    // Intermediate step directional chevron & subtle node pip
    if (next !== null) {
      const pNextFlat = this.gridToWorld(next.col, next.row, toElev);
      const dx = pNextFlat.x - pTo.x;
      const dy = pNextFlat.y - pTo.y;
      const len = Math.hypot(dx, dy);

      // Subtle glowing node pip at tile center
      const pipRx = Math.max(0, 4.2 * s);
      const pipRy = Math.max(0, 2.4 * s);
      ctx.fillStyle = 'rgba(4, 16, 22, 0.85)';
      ctx.beginPath();
      ctx.ellipse(
        pTo.x,
        pTo.y,
        pipRx + 1.2 * tileScale,
        pipRy + 0.8 * tileScale,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.fillStyle = 'rgba(130, 255, 234, 0.92)';
      ctx.beginPath();
      ctx.ellipse(pTo.x, pTo.y, pipRx, pipRy, 0, 0, Math.PI * 2);
      ctx.fill();

      // Directional chevron pointing toward the next tile
      if (len > 1) {
        const ux = dx / len;
        const uy = dy / len;
        const px = -uy;
        const py = ux;
        const tipOffset = 10.5 * s;
        const backOffset = 3.5 * s;
        const wingHalf = 4.6 * s;

        const tipX = pTo.x + ux * tipOffset;
        const tipY = pTo.y + uy * tipOffset;
        const wing1X = pTo.x + ux * backOffset + px * wingHalf;
        const wing1Y = pTo.y + uy * backOffset + py * wingHalf;
        const wing2X = pTo.x + ux * backOffset - px * wingHalf;
        const wing2Y = pTo.y + uy * backOffset - py * wingHalf;

        ctx.beginPath();
        ctx.moveTo(wing1X, wing1Y);
        ctx.lineTo(tipX, tipY);
        ctx.lineTo(wing2X, wing2Y);
        ctx.strokeStyle = 'rgba(4, 14, 20, 0.82)';
        ctx.lineWidth = Math.max(1.0, 3.6 * tileScale, 2.5 * s);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(176, 255, 242, 0.96)';
        ctx.lineWidth = Math.max(1.0, 1.8 * tileScale, 1.3 * s);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  /**
   * Renders a glowing cyan-jade destination diamond and pulsing elliptical ring on the
   * hovered final tile of `previewPath`.
   */
  private drawPreviewPathDestination(
    ctx: CanvasRenderingContext2D,
    coord: Readonly<GridCoord>,
    axisColX: number,
    axisColY: number,
    axisRowX: number,
    axisRowY: number,
  ): void {
    const s = this.scaleFactor;
    const tileScale = this.getTileScale();
    const elev = this.getTileElevation(coord.col, coord.row);
    const center = this.gridToWorld(coord.col, coord.row, elev);
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 4.2);

    ctx.save();

    // Outer pulsing cyan-jade elliptical ring
    const ringRx = Math.max(0, (18 + pulse * 3.5) * s);
    const ringRy = Math.max(0, ringRx * 0.5);
    ctx.strokeStyle = `rgba(54, 230, 194, ${(0.32 + 0.24 * pulse).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.0, 3.2 * tileScale, 2.4 * s);
    ctx.beginPath();
    ctx.ellipse(center.x, center.y, ringRx, ringRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(176, 255, 242, ${(0.82 + 0.16 * pulse).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.0, 1.6 * tileScale, 1.2 * s);
    ctx.beginPath();
    ctx.ellipse(center.x, center.y, ringRx, ringRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Crisp inner cyan-jade diamond marker aligned to rotated isometric axes
    const f = 0.22 + 0.03 * pulse;
    const d0x = center.x + (-0.5 * axisColX - 0.5 * axisRowX) * f;
    const d0y = center.y + (-0.5 * axisColY - 0.5 * axisRowY) * f;
    const d1x = center.x + (0.5 * axisColX - 0.5 * axisRowX) * f;
    const d1y = center.y + (0.5 * axisColY - 0.5 * axisRowY) * f;
    const d2x = center.x + (0.5 * axisColX + 0.5 * axisRowX) * f;
    const d2y = center.y + (0.5 * axisColY + 0.5 * axisRowY) * f;
    const d3x = center.x + (-0.5 * axisColX + 0.5 * axisRowX) * f;
    const d3y = center.y + (-0.5 * axisColY + 0.5 * axisRowY) * f;

    ctx.beginPath();
    ctx.moveTo(d0x, d0y);
    ctx.lineTo(d1x, d1y);
    ctx.lineTo(d2x, d2y);
    ctx.lineTo(d3x, d3y);
    ctx.closePath();
    ctx.fillStyle = `rgba(116, 255, 232, ${(0.42 + 0.22 * pulse).toFixed(3)})`;
    ctx.fill();
    ctx.strokeStyle = 'rgba(220, 255, 248, 0.96)';
    ctx.lineWidth = Math.max(1.0, 1.5 * tileScale, 1.15 * s);
    ctx.stroke();

    ctx.restore();
  }

  private drawSingleFloorRing(
    ctx: CanvasRenderingContext2D,
    ring: StepRing,
  ): void {
    const startRx = 6 * this.scaleFactor;
    const tileScale = this.getTileScale();
    const t = Math.min(1, ring.age / ring.ttl);
    const rx = Math.max(0, startRx + (ring.maxRx - startRx) * t);
    const ry = Math.max(0, rx * 0.5);
    const alpha = Math.max(0, (1 - t) * 0.65);
    const pt = this.gridToWorld(ring.col, ring.row, ring.elev);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = Math.max(1.0, 1.5 * tileScale, 1.4 * this.scaleFactor);
    ctx.beginPath();
    ctx.ellipse(pt.x, pt.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Clips ground shadow rendering to the contiguous stone plane matching `surfaceElev`
   * around `(centerCol, centerRow)` whenever a neighboring tile sits at a different
   * elevation, using the exact rotated diamond corners so the elliptical shadow stays
   * attached to stone at all four orientations and intermediate transition angles.
   */
  private clipToSurfacePlane(
    ctx: CanvasRenderingContext2D,
    centerCol: number,
    centerRow: number,
    surfaceElev: number,
  ): void {
    const hasElevationBoundary =
      centerCol <= 0 ||
      centerCol >= this.cols - 1 ||
      centerRow <= 0 ||
      centerRow >= this.rows - 1 ||
      this.getTileElevation(centerCol + 1, centerRow) !== surfaceElev ||
      this.getTileElevation(centerCol - 1, centerRow) !== surfaceElev ||
      this.getTileElevation(centerCol, centerRow + 1) !== surfaceElev ||
      this.getTileElevation(centerCol, centerRow - 1) !== surfaceElev;

    if (!hasElevationBoundary) return;

    const halfW = this.tileW / 2;
    const halfH = this.tileH / 2;
    const axisColX = (this.rotCos - this.rotSin) * halfW;
    const axisColY = (this.rotCos + this.rotSin) * halfH;
    const axisRowX = (-this.rotSin - this.rotCos) * halfW;
    const axisRowY = (-this.rotSin + this.rotCos) * halfH;
    const pad = 1.015;

    ctx.beginPath();
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const c = centerCol + dc;
        const r = centerRow + dr;
        if (c < 0 || c >= this.cols || r < 0 || r >= this.rows) continue;
        if (this.getTileElevation(c, r) !== surfaceElev) continue;
        const pt = this.gridToWorld(c, r, surfaceElev);
        for (let k = 0; k < 4; k++) {
          const off = TILE_CORNER_OFFSETS[k];
          const vx = pt.x + (off.dc * axisColX + off.dr * axisRowX) * pad;
          const vy = pt.y + (off.dc * axisColY + off.dr * axisRowY) * pad;
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
      }
    }
    ctx.clip();
  }

  private getCurrentHoverOffsetPx(): number {
    if (
      this.spriteMode !== 'glide_2x2' &&
      this.spriteMode !== 'compact_static'
    ) {
      return 0;
    }
    const tileScale = this.getTileScale();
    const hoverWave = Math.sin(this.elapsedTime * 2.15);
    const base = 5 + hoverWave * 4.5 + this.glideLiftBlend * 3.5;
    if (tileScale === 1) {
      return Math.round(base);
    }
    const rawOffset = Math.max(
      Math.min(0.5, 1.2 * tileScale),
      Math.round(base * tileScale * 10) / 10,
    );
    if (
      this.isCohesionCategoryActive('grounding') &&
      EXTRA_COMPACT_COHESION_CONFIG.grounding.snapIdleHoverToIntegerPx &&
      this.spriteMode === 'compact_static'
    ) {
      return Math.round(rawOffset);
    }
    return rawOffset;
  }

  /**
   * Computes independent deterministic rotated depths `(rotX + rotY)` for Veyrath's
   * surface-locked ground shadow and his levitating body across all four camera angles:
   * - Stationary on 0.0 behind a 1.0 cliff -> both shadow & body sort behind the cliff.
   * - Stationary on 0.0 in front of a 1.0 cliff -> both shadow & body sort in front of the cliff.
   * - Crossing a 0.0 <-> 1.0 step -> shadow ALWAYS sorts at the occupied surface tile's
   *   rotated depth; body promotes over a foreground cliff's back rim once Veyrath's lifted
   *   base clears the upper basalt lip so his robes never clip from any camera orientation.
   */
  private computeVeyrathRenderDepths(): {
    shadowDepth: number;
    bodyDepth: number;
    segFrom: GridCoord | null;
    segTo: GridCoord | null;
  } {
    const isMoving = this.phase === 'WALKING';
    const occupiedCol = isMoving ? Math.round(this.visualCol) : this.currentCol;
    const occupiedRow = isMoving ? Math.round(this.visualRow) : this.currentRow;
    const occupiedDepth = this.getRotatedDepth(occupiedCol, occupiedRow);

    let rawShadowDepth = occupiedDepth;
    let rawBodyDepth = occupiedDepth;
    let segFrom: GridCoord | null = null;
    let segTo: GridCoord | null = null;

    if (
      isMoving &&
      this.activePath.length >= 2 &&
      this.pathSegmentIndex < this.activePath.length - 1
    ) {
      segFrom = this.activePath[this.pathSegmentIndex];
      segTo = this.activePath[this.pathSegmentIndex + 1];
      const fromElev = this.getTileElevation(segFrom.col, segFrom.row);
      const toElev = this.getTileElevation(segTo.col, segTo.row);
      const fromDepth = this.getRotatedDepth(segFrom.col, segFrom.row);
      const toDepth = this.getRotatedDepth(segTo.col, segTo.row);
      const maxStepDepth = Math.max(fromDepth, toDepth);

      if (fromElev === toElev) {
        // Flat tile crossing: sort at foreground rotated depth so neither shadow nor body clips the flat seam
        rawShadowDepth = maxStepDepth;
        rawBodyDepth = maxStepDepth;
      } else {
        // Elevation step crossing: shadow locks strictly to the occupied terrain surface depth
        rawShadowDepth = occupiedDepth;

        const highTile = toElev > fromElev ? segTo : segFrom;
        const lowTile = toElev > fromElev ? segFrom : segTo;
        const highDepth = this.getRotatedDepth(highTile.col, highTile.row);
        const lowDepth = this.getRotatedDepth(lowTile.col, lowTile.row);
        const highIsInFront = highDepth > lowDepth + 1e-4;

        if (!highIsInFront) {
          // Higher tile sits behind lower tile (camera-facing front cliff wall):
          // over lower tile -> in front of cliff wall; over higher tile -> on top of higher tile.
          rawBodyDepth = occupiedDepth;
        } else if (
          occupiedCol === highTile.col &&
          occupiedRow === highTile.row
        ) {
          // Higher tile sits in front and Veyrath is already horizontally over it
          rawBodyDepth = highDepth;
        } else {
          // Higher tile sits in front while Veyrath is horizontally over the lower tile:
          // promote to foreground rotated depth as soon as his lifted robes clear the cliff's top-back rim.
          const halfH = this.tileH / 2;
          const highElev = Math.max(fromElev, toElev);
          const rawT = Math.max(0, Math.min(1, this.segmentProgress));
          const progressToHigh = toElev > fromElev ? rawT : 1 - rawT;
          const hoverPx = this.getCurrentHoverOffsetPx();
          const depthSpan = Math.max(0.001, highDepth - lowDepth);
          const bodyFootY =
            (lowDepth + depthSpan * progressToHigh) * halfH -
            this.visualElev * this.stepH;
          const highRimY =
            (highDepth - depthSpan * progressToHigh) * halfH -
            highElev * this.stepH;
          rawBodyDepth =
            bodyFootY - hoverPx <= highRimY ? highDepth : lowDepth;
        }
      }
    }

    return {
      shadowDepth: rawShadowDepth,
      bodyDepth: rawBodyDepth,
      segFrom,
      segTo,
    };
  }

  private resolveVeyrathDrawParams(
    assets: Record<string, SpriteImageSource | null>,
  ): {
    occupiedCol: number;
    occupiedRow: number;
    surfaceElev: number;
    footX: number;
    footY: number;
    shadowX: number;
    shadowY: number;
    destW: number;
    destH: number;
    anchorX: number;
    anchorY: number;
    hoverOffsetPx: number;
    shadowScale: number;
    shadowAlpha: number;
    mirrored: boolean;
    metrics: CombatantRenderMetrics;
  } {
    this.syncAnimState();

    const screenDir = this.getScreenDiagonalFacing(this.facing);
    const rearFacing = isScreenRearFacing(screenDir);
    const mirrored = isScreenMirrored(screenDir, this.spriteMode);
    const isMoving = this.phase === 'WALKING';

    const occupiedCol = isMoving ? Math.round(this.visualCol) : this.currentCol;
    const occupiedRow = isMoving ? Math.round(this.visualRow) : this.currentRow;
    const surfaceElev = this.getTileElevation(occupiedCol, occupiedRow);

    const bodyFoot = this.gridToWorld(
      this.visualCol,
      this.visualRow,
      this.visualElev,
    );
    const footX = Math.round(bodyFoot.x);
    const footY = Math.round(bodyFoot.y);

    const shadowSurface = this.gridToWorld(
      this.visualCol,
      this.visualRow,
      surfaceElev,
    );
    const shadowX = Math.round(shadowSurface.x);
    const shadowY = Math.round(shadowSurface.y);
    const elevClearancePx = Math.max(
      0,
      (this.visualElev - surfaceElev) * this.stepH,
    );

    let destW: number;
    let destH: number;
    let anchorX: number;
    let anchorY: number;
    const hoverOffsetPx = this.getCurrentHoverOffsetPx();
    let shadowScale = 1;
    let shadowAlpha = 1;
    let metrics: CombatantRenderMetrics;

    if (this.spriteMode === 'glide_2x2') {
      const activeImg = assets[VEYRATH_GLIDE_2X2_KEY];
      const activeDims = getSpriteSourceDimensions(activeImg);
      const cellAspect = activeDims
        ? activeDims.width /
          VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.gridCols /
          (activeDims.height / VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.gridRows)
        : getConfig('assetVeyrathGlideFrameAspectRatio');

      metrics = this.getVeyrathRenderMetrics(cellAspect);
      destH = Math.round(
        metrics.displayHeight /
          VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.visibleHeightFraction,
      );
      destW = Math.round(destH * cellAspect);

      const anchors = VEYRATH_GLIDE_2X2_SPRITE_ACTIVE.cellAnchors;
      const cellAnchor = rearFacing
        ? isMoving
          ? anchors.northGlide
          : anchors.northIdle
        : isMoving
          ? anchors.southGlide
          : anchors.southIdle;
      anchorX = cellAnchor.x;
      anchorY = cellAnchor.y;

      const maxRiseRef = Math.max(
        Math.round(104 * this.getTileScale()),
        2 * this.stepH,
      );
      const totalClearancePx = elevClearancePx + hoverOffsetPx;
      shadowScale = Math.max(
        0.58,
        Math.min(1, 1 - totalClearancePx / (maxRiseRef * 2.65)),
      );
      shadowAlpha = Math.max(
        0.38,
        Math.min(1, 1 - elevClearancePx / (maxRiseRef * 1.75)),
      );
    } else if (this.spriteMode === 'compact_static') {
      const useCleanedFront =
        !rearFacing && this.isCleanedCurrentBestActive(assets);
      const useCurrentBestRear =
        rearFacing && this.isCurrentBestRearActive(assets);
      const activeKey = useCleanedFront
        ? VEYRATH_CURRENT_BEST_CLEAN_KEY
        : useCurrentBestRear
          ? VEYRATH_CURRENT_BEST_REAR_KEY
          : rearFacing
            ? VEYRATH_COMPACT_REAR_KEY
            : VEYRATH_COMPACT_FRONT_KEY;
      const activeSpec = rearFacing
        ? VEYRATH_COMPACT_REAR_ACTIVE
        : VEYRATH_COMPACT_FRONT_ACTIVE;
      const activeImg = assets[activeKey];
      const activeDims = getSpriteSourceDimensions(activeImg);
      const fallbackAspect = useCleanedFront
        ? VEYRATH_CURRENT_BEST_ASSET.width / VEYRATH_CURRENT_BEST_ASSET.height
        : useCurrentBestRear
          ? VEYRATH_CURRENT_BEST_REAR_ASSET.width /
            VEYRATH_CURRENT_BEST_REAR_ASSET.height
          : rearFacing
            ? getConfig('assetVeyrathCompactRearAspectRatio')
            : getConfig('assetVeyrathCompactFrontAspectRatio');
      const activeAspect = activeDims
        ? activeDims.width / activeDims.height
        : fallbackAspect;

      metrics = this.getVeyrathRenderMetrics(activeAspect);
      destH = Math.round(
        metrics.displayHeight /
          (useCleanedFront || useCurrentBestRear
            ? 1.0
            : activeSpec.visibleHeightFraction),
      );
      destW = Math.round(destH * activeAspect);
      anchorX = useCleanedFront
        ? this.currentBestAnchor.x
        : useCurrentBestRear
          ? VEYRATH_CURRENT_BEST_REAR_ANCHOR.x
          : activeSpec.anchor.x;
      anchorY = useCleanedFront
        ? this.currentBestAnchor.y
        : useCurrentBestRear
          ? VEYRATH_CURRENT_BEST_REAR_ANCHOR.y
          : activeSpec.anchor.y;

      const maxRiseRef = Math.max(
        Math.round(104 * this.getTileScale()),
        2 * this.stepH,
      );
      const totalClearancePx = elevClearancePx + hoverOffsetPx;
      shadowScale = Math.max(
        0.58,
        Math.min(1, 1 - totalClearancePx / (maxRiseRef * 2.65)),
      );
      shadowAlpha = Math.max(
        0.38,
        Math.min(1, 1 - elevClearancePx / (maxRiseRef * 1.75)),
      );
    } else {
      const activeStripKey = rearFacing
        ? VEYRATH_NORTH_STRIP_KEY
        : VEYRATH_STRIP_KEY;
      const activeImg = assets[activeStripKey];
      const activeDims = getSpriteSourceDimensions(activeImg);
      const fallbackAspect = rearFacing
        ? getConfig('assetVeyrathNorthFrameAspectRatio')
        : getConfig('assetVeyrathFrameAspectRatio');
      const activeFrameAspect = activeDims
        ? activeDims.width / 3 / activeDims.height
        : fallbackAspect;

      metrics = this.getVeyrathRenderMetrics(activeFrameAspect);
      destH = metrics.displayHeight;
      destW = metrics.displayWidth;
      anchorX = metrics.anchorX;
      anchorY = metrics.anchorY;
      const maxRiseRef = Math.max(
        Math.round(104 * this.getTileScale()),
        2 * this.stepH,
      );
      shadowScale = isMoving
        ? Math.max(
            0.62,
            0.96 +
              0.06 * Math.abs(Math.sin(this.segmentProgress * Math.PI * 2)) -
              elevClearancePx / (maxRiseRef * 3.0),
          )
        : 1;
      shadowAlpha = Math.max(
        0.4,
        Math.min(1, 1 - elevClearancePx / (maxRiseRef * 1.8)),
      );
    }

    return {
      occupiedCol,
      occupiedRow,
      surfaceElev,
      footX,
      footY,
      shadowX,
      shadowY,
      destW,
      destH,
      anchorX,
      anchorY,
      hoverOffsetPx,
      shadowScale,
      shadowAlpha,
      mirrored,
      metrics,
    };
  }

  private drawVeyrathShadow(
    ctx: CanvasRenderingContext2D,
    assets: Record<string, SpriteImageSource | null>,
  ): void {
    const p = this.resolveVeyrathDrawParams(assets);
    const shadowRx = Math.max(0, Math.round(p.metrics.shadowRx * p.shadowScale));
    const shadowRy = Math.max(0, Math.round(p.metrics.shadowRy * p.shadowScale));

    const lighting = this.getActiveLightingProfile();
    ctx.save();
    this.clipToSurfacePlane(ctx, p.occupiedCol, p.occupiedRow, p.surfaceElev);
    ctx.globalAlpha = p.shadowAlpha;
    ctx.fillStyle = lighting.unitContactShadowColor;
    ctx.beginPath();
    ctx.ellipse(p.shadowX, p.shadowY, shadowRx, shadowRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp pulsing jade selection ring beneath Veyrath's feet whenever actively selected
    if (this.interactionMode !== 'idle') {
      const selPulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 3.8);
      const ringRx = Math.max(
        0,
        Math.round(p.metrics.shadowRx * (1.28 + 0.08 * selPulse)),
      );
      const ringRy = Math.max(
        0,
        Math.round(p.metrics.shadowRy * (1.28 + 0.08 * selPulse)),
      );
      const innerRx = Math.max(0, Math.round(p.metrics.shadowRx * 1.06));
      const innerRy = Math.max(0, Math.round(p.metrics.shadowRy * 1.06));

      const tileScale = this.getTileScale();
      ctx.save();
      ctx.globalAlpha = 1;
      // Soft outer jade glow
      ctx.strokeStyle = `rgba(54, 230, 194, ${(0.24 + 0.14 * selPulse).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.0, 3.5 * tileScale, 3.2 * this.scaleFactor);
      ctx.beginPath();
      ctx.ellipse(p.shadowX, p.shadowY, ringRx, ringRy, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Crisp primary jade selection ring
      ctx.strokeStyle = `rgba(104, 248, 218, ${(0.78 + 0.2 * selPulse).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.0, 1.8 * tileScale, 1.5 * this.scaleFactor);
      ctx.beginPath();
      ctx.ellipse(p.shadowX, p.shadowY, ringRx, ringRy, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle inner bronze-jade accent ring
      ctx.strokeStyle = `rgba(212, 162, 89, ${(0.36 + 0.18 * selPulse).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.0, 1.1 * tileScale, 0.9 * this.scaleFactor);
      ctx.beginPath();
      ctx.ellipse(p.shadowX, p.shadowY, innerRx, innerRy, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const isPureIdle =
      this.interactionMode === 'idle' &&
      !this.isVeyrathHovered &&
      this.inspectedTarget === null;
    const hideIdlePulseRing =
      this.isCohesionCategoryActive('grounding') &&
      EXTRA_COMPACT_COHESION_CONFIG.grounding.hideIdlePulseRing &&
      isPureIdle;

    // Subtle psionic levitation shimmer under shadow in glide & compact preview modes
    if (
      !hideIdlePulseRing &&
      (this.spriteMode === 'glide_2x2' ||
        this.spriteMode === 'compact_static')
    ) {
      const auraPulse = 0.14 + 0.08 * Math.sin(this.elapsedTime * 2.15);
      ctx.strokeStyle = `rgba(54, 230, 194, ${auraPulse.toFixed(3)})`;
      ctx.lineWidth = Math.max(1.0, 1.1 * this.scaleFactor);
      ctx.beginPath();
      ctx.ellipse(
        p.shadowX,
        p.shadowY,
        Math.max(0, Math.round(shadowRx * 0.88)),
        Math.max(0, Math.round(shadowRy * 0.88)),
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }

    // Faint bioluminescent ground aura ring on idle/reset (scaled proportionally with tiles)
    if (this.phaseShimmer > 0) {
      const tileScale = this.getTileScale();
      const shimmerAlpha = Math.min(1, this.phaseShimmer / 0.55) * 0.5;
      ctx.strokeStyle = `rgba(54, 230, 194, ${shimmerAlpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(1.0, 1.5 * tileScale, 1.4 * this.scaleFactor);
      ctx.beginPath();
      ctx.ellipse(
        p.shadowX,
        p.shadowY,
        Math.max(0, shadowRx + Math.round(6 * this.scaleFactor)),
        Math.max(0, shadowRy + Math.round(3 * this.scaleFactor)),
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }
    ctx.restore();

    if (this.showAnchorGuide) {
      const crossHalf = Math.round(8 * this.scaleFactor);
      ctx.save();
      ctx.strokeStyle = THEME.jade;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.shadowX - crossHalf, p.shadowY);
      ctx.lineTo(p.shadowX + crossHalf, p.shadowY);
      ctx.moveTo(p.shadowX, p.shadowY - crossHalf);
      ctx.lineTo(p.shadowX, p.shadowY + crossHalf);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawVeyrathSprite(
    ctx: CanvasRenderingContext2D,
    assets: Record<string, SpriteImageSource | null>,
  ): void {
    const p = this.resolveVeyrathDrawParams(assets);
    const drawX = Math.round(-p.destW * p.anchorX);
    const drawY = Math.round(-p.destH * p.anchorY);

    const lighting = this.getActiveLightingProfile();
    const hasCharAmbient =
      this.characterLightingEnabled &&
      lighting.id !== 'baseline' &&
      lighting.characterAmbient.enabled;
    const activeLights = this.getActiveEnvironmentLights();
    const shouldEvaluateCharLight =
      this.characterLightingEnabled &&
      this.isLocalLightingActive(lighting) &&
      lighting.characterLighting.supported &&
      activeLights.length > 0;

    let litSpriteCanvas: HTMLCanvasElement | null = null;
    if (hasCharAmbient || shouldEvaluateCharLight) {
      const activeConfig = this.spriteConfigs[this.animState.currentAction];
      const source = activeConfig
        ? (assets[activeConfig.imageUrl] ?? null)
        : null;
      if (activeConfig && source) {
        const evalResult = shouldEvaluateCharLight
          ? evaluateCharacterLocalLighting(
              this.visualCol,
              this.visualRow,
              this.visualElev,
              activeLights,
              (c, r, e) => this.gridToWorld(c, r, e),
              this.battlefieldGrid,
              this.localLightOcclusionEnabled
                ? DEFAULT_TERRAIN_LIGHT_OCCLUSION_CONFIG
                : undefined,
            )
          : INACTIVE_CHARACTER_LIGHTING;

        let ambientInput: CharacterAmbientGroundingInput | undefined;
        if (hasCharAmbient) {
          const amb = lighting.characterAmbient;
          const clampedElev = Math.max(0, Math.min(2, this.visualElev));
          const baseElevStrength =
            clampedElev <= 1
              ? amb.elevStrength[0] +
                (amb.elevStrength[1] - amb.elevStrength[0]) * clampedElev
              : amb.elevStrength[1] +
                (amb.elevStrength[2] - amb.elevStrength[1]) * (clampedElev - 1);
          const localIrr =
            shouldEvaluateCharLight && evalResult.active
              ? evalResult.peakIrradiance
              : 0;
          const normalizedLocalIrr = Math.max(0, Math.min(1, localIrr * 4.2));
          const relief = Math.max(
            0,
            Math.min(0.92, normalizedLocalIrr * amb.localLightRelief),
          );
          const effectiveStrength = baseElevStrength * (1 - relief);
          if (effectiveStrength > 0.004) {
            ambientInput = {
              rgb: amb.shadowRgb,
              strength: effectiveStrength,
              lowerBodyBias: amb.lowerBodyBias,
              highlightProtection: amb.highlightProtection,
            };
          }
        }

        if (evalResult.active || ambientInput) {
          litSpriteCanvas =
            this.characterLightingCompositor.renderLitSpriteToCanvas(
              source,
              activeConfig,
              this.animState,
              p.destW,
              p.destH,
              p.mirrored,
              evalResult,
              lighting.characterLighting,
              ambientInput,
            );
        }
      }
    }

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(p.footX, p.footY - p.hoverOffsetPx);
    if (p.mirrored) {
      ctx.scale(-1, 1);
    }
    if (litSpriteCanvas) {
      ctx.drawImage(litSpriteCanvas, drawX, drawY, p.destW, p.destH);
    } else {
      this.spriteRenderer.draw(
        ctx,
        this.animState,
        drawX,
        drawY,
        p.destW,
        p.destH,
        assets,
      );
    }

    // Optional alignment verification overlay (OFF by default, toggleable in controls/menu)
    if (this.showAnchorGuide) {
      ctx.strokeStyle = 'rgba(212, 162, 89, 0.65)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 2]);
      ctx.strokeRect(drawX + 0.5, drawY + 0.5, p.destW - 1, p.destH - 1);
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  private parseRgbaColor(
    rgba: string | null | undefined,
  ): {rgb: readonly [number, number, number]; alpha: number} | null {
    if (!rgba) return null;
    const match =
      /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)$/i.exec(
        rgba,
      );
    if (!match) return null;
    const r = Number(match[1]);
    const g = Number(match[2]);
    const b = Number(match[3]);
    const a = match[4] !== undefined ? Number(match[4]) : 1;
    if (
      !Number.isFinite(r) ||
      !Number.isFinite(g) ||
      !Number.isFinite(b) ||
      !Number.isFinite(a)
    ) {
      return null;
    }
    return {
      rgb: [
        Math.max(0, Math.min(255, Math.round(r))),
        Math.max(0, Math.min(255, Math.round(g))),
        Math.max(0, Math.min(255, Math.round(b))),
      ],
      alpha: Math.max(0, Math.min(1, a)),
    };
  }

  private resolvePropDrawLayout(
    prop: ScenePropPlacement,
    sprite: ExtractedPropSprite,
  ): {
    tileElev: number;
    propScale: number;
    foot: {x: number; y: number};
    drawBottomY: number;
    drawW: number;
    drawH: number;
    drawX: number;
    drawY: number;
  } {
    const tileElev = this.getTileElevation(prop.col, prop.row);
    const visualCol = prop.col + (prop.offsetCol ?? 0);
    const visualRow = prop.row + (prop.offsetRow ?? 0);
    const foot = this.gridToWorld(visualCol, visualRow, tileElev);

    const isIntegratedV2BroadPillar =
      this.isIntegratedBroadPillarProp(prop) &&
      this.preparedPropAtlasV2 !== null;

    // Dimensions & forward seating offsets are calibrated at 1.0x Extra Compact (112x56)
    const propScale = this.tileH / 56;

    if (isIntegratedV2BroadPillar) {
      // Full-diamond-base broad basalt pillar (`new_asset_1797442500295.png`):
      // lock width strictly to `tileW + 2 px` anti-crack bleed (`114 px` at Extra Compact),
      // preserve exact aspect ratio (`~142 px` tall), and anchor the measured bottom-center
      // 2:1 V-tip onto `(foot.x, foot.y + tileH / 2 + 1)` so all 4 resting angles cover
      // `(5, 8, H2)` edge-to-edge with zero bare floor or cliff-seam hairline cracks.
      const drawW = Math.max(1, Math.round(this.tileW + 2));
      const drawH = Math.max(
        1,
        Math.round(drawW * (sprite.height / Math.max(1, sprite.width))),
      );
      const drawBottomY = foot.y + this.tileH * 0.5 + 1;
      const drawX = Math.round(foot.x - drawW * sprite.anchorX);
      const drawY = Math.round(drawBottomY - drawH * sprite.anchorY);
      return {
        tileElev,
        propScale,
        foot,
        drawBottomY,
        drawW,
        drawH,
        drawX,
        drawY,
      };
    }

    const scaleFromSource =
      prop.displayWidthPx !== undefined && prop.displayWidthPx > 0
        ? Math.max(1, prop.displayWidthPx * propScale) /
          Math.max(1, sprite.sourceBounds.w)
        : Math.max(1, (prop.displayHeightPx ?? 48) * propScale) /
          Math.max(1, sprite.sourceBounds.h);

    const drawW = Math.max(1, Math.round(sprite.width * scaleFromSource));
    const drawH = Math.max(1, Math.round(sprite.height * scaleFromSource));
    const drawBottomY = foot.y + (prop.baseForwardOffsetPx ?? 0) * propScale;
    // Flat ground props center vertically across the diamond footprint so wide rubble/crust
    // slabs sit flush without overhanging the top diamond rim; upright props anchor at base.
    const effectiveAnchorY =
      prop.placementKind === 'ground' ? 0.58 : sprite.anchorY;
    const drawX = Math.round(foot.x - drawW * sprite.anchorX);
    const drawY = Math.round(drawBottomY - drawH * effectiveAnchorY);

    return {
      tileElev,
      propScale,
      foot,
      drawBottomY,
      drawW,
      drawH,
      drawX,
      drawY,
    };
  }

  private drawPropShadow(
    ctx: CanvasRenderingContext2D,
    prop: ScenePropPlacement,
    sprite: ExtractedPropSprite,
  ): void {
    const {tileElev, propScale, foot, drawBottomY, drawW, drawH} =
      this.resolvePropDrawLayout(prop, sprite);
    if (
      !Number.isFinite(foot.x) ||
      !Number.isFinite(drawBottomY) ||
      drawW <= 0 ||
      drawH <= 0
    ) {
      return;
    }

    const lighting = this.getActiveLightingProfile();
    const isLocalActive = this.isLocalLightingActive(lighting);
    const localFloorLight: CachedFloorTileLight | null = isLocalActive
      ? (this.staticLocalLightCache.floorByTileKey.get(
          `${prop.col},${prop.row}`,
        ) ?? null)
      : null;
    const localRelief = localFloorLight
      ? Math.max(
          0.28,
          1 -
            localFloorLight.centerIrradiance *
              lighting.localLighting.floorIntensityScale *
              lighting.localLighting.shadowReliefStrength,
        )
      : 1;

    const shadowRgb =
      this.parseRgbaColor(lighting.unitContactShadowColor)?.rgb ??
      lighting.shadowRgb;
    const isCrystal = prop.variant === 'crystal_cluster';

    // Tight recessed rock-root AO tucked inward/upward beneath the rock base
    const aoX = foot.x;
    const aoY = drawBottomY - Math.max(6 * propScale, drawW * 0.14);
    const rx = Math.max(1, drawW * 0.46);
    const ry = Math.max(7 * propScale, drawW * 0.18);

    ctx.save();
    this.clipToSurfacePlane(ctx, prop.col, prop.row, tileElev);

    // Blocking stone pillar directional cast shadows are now projected directly onto
    // receiving floor tiles inside `drawBlockingPillarCastShadowsOnTile()` so foreground
    // neighbor tiles never overpaint the shadow tail (zero double-shadowing here).

    // A. Tight recessed rock-root AO directly underneath the seated base
    //    Skipped for `exp2_broad_pillar` in 'integrated' mode because tight root contact AO
    //    is baked directly into its rotating ground footprint (zero duplicate shadow oval).
    const skipOverlayRootAo = this.isIntegratedBroadPillarProp(prop);
    const rootMult = (isCrystal ? 0.65 : 1.0) * localRelief;
    if (!skipOverlayRootAo && Number.isFinite(aoX) && Number.isFinite(aoY)) {
      ctx.save();
      ctx.translate(aoX, aoY);
      ctx.scale(1, ry / rx);
      const rootGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      rootGrad.addColorStop(0.0, rgbaTuple(shadowRgb, 0.52 * rootMult));
      rootGrad.addColorStop(0.55, rgbaTuple(shadowRgb, 0.3 * rootMult));
      rootGrad.addColorStop(1.0, rgbaTuple(shadowRgb, 0));
      ctx.fillStyle = rootGrad;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0, rx), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Subtle cyan-teal floor contact bounce beneath crystal pebble collar in Cavern modes
      if (isCrystal && lighting.id !== 'baseline') {
        const bounceRx = Math.max(1, drawW * 0.5);
        const bounceRy = Math.max(6 * propScale, drawW * 0.22);
        const bounceAlpha = isLocalActive ? 0.14 : 0.12;
        ctx.save();
        ctx.translate(aoX, aoY + 1 * propScale);
        ctx.scale(1, bounceRy / bounceRx);
        const bounceGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, bounceRx);
        bounceGrad.addColorStop(
          0,
          `rgba(72, 188, 204, ${bounceAlpha.toFixed(3)})`,
        );
        bounceGrad.addColorStop(
          0.55,
          `rgba(72, 188, 204, ${(bounceAlpha * 0.42).toFixed(3)})`,
        );
        bounceGrad.addColorStop(1, 'rgba(72, 188, 204, 0)');
        ctx.fillStyle = bounceGrad;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(0, bounceRx), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  private drawGroundPropBedShadow(
    ctx: CanvasRenderingContext2D,
    prop: ScenePropPlacement,
    tileElev: number,
    footX: number,
    drawY: number,
    drawW: number,
    drawH: number,
    lighting: EnvironmentLightingProfile,
    localRelief: number,
  ): void {
    const bedRx = Math.max(1, drawW * 0.44);
    const bedRy = Math.max(1, drawH * 0.36);
    const bedX = footX;
    const bedY = drawY + drawH * 0.52;
    if (!Number.isFinite(bedX) || !Number.isFinite(bedY)) return;

    const shadowRgb =
      this.parseRgbaColor(lighting.unitContactShadowColor)?.rgb ??
      lighting.shadowRgb;
    const bedAlpha = Math.min(0.24, 0.22 * localRelief);
    if (bedAlpha <= 0.002) return;

    ctx.save();
    this.clipToSurfacePlane(ctx, prop.col, prop.row, tileElev);
    ctx.translate(bedX, bedY);
    ctx.scale(1, bedRy / bedRx);
    const bedGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, bedRx);
    bedGrad.addColorStop(0.0, rgbaTuple(shadowRgb, bedAlpha));
    bedGrad.addColorStop(0.55, rgbaTuple(shadowRgb, bedAlpha * 0.5));
    bedGrad.addColorStop(1.0, rgbaTuple(shadowRgb, 0));
    ctx.fillStyle = bedGrad;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0, bedRx), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawSceneProp(
    ctx: CanvasRenderingContext2D,
    prop: ScenePropPlacement,
    sprite: ExtractedPropSprite,
  ): void {
    const {tileElev, foot, drawW, drawH, drawX, drawY} =
      this.resolvePropDrawLayout(prop, sprite);
    const lighting = this.getActiveLightingProfile();
    const isLocalActive = this.isLocalLightingActive(lighting);
    const localFloorLight: CachedFloorTileLight | null = isLocalActive
      ? (this.staticLocalLightCache.floorByTileKey.get(
          `${prop.col},${prop.row}`,
        ) ?? null)
      : null;
    const localRelief = localFloorLight
      ? Math.max(
          0.28,
          1 -
            localFloorLight.centerIrradiance *
              lighting.localLighting.floorIntensityScale *
              lighting.localLighting.shadowReliefStrength,
        )
      : 1;

    if (prop.placementKind === 'ground') {
      this.drawGroundPropBedShadow(
        ctx,
        prop,
        tileElev,
        foot.x,
        drawY,
        drawW,
        drawH,
        lighting,
        localRelief,
      );
    }

    const sw = sprite.width;
    const sh = sprite.height;
    if (sw <= 0 || sh <= 0) return;

    if (!this.propLitScratchCanvas) {
      this.propLitScratchCanvas = document.createElement('canvas');
    }
    const scratch = this.propLitScratchCanvas;
    if (scratch.width < sw || scratch.height < sh) {
      scratch.width = Math.max(scratch.width, sw);
      scratch.height = Math.max(scratch.height, sh);
    }
    const smoothPropDuringMotion =
      this.floorFilterMode === 'hybrid_pixel' &&
      this.isCameraInMotionForTerrainFilter();

    const sCtx = scratch.getContext('2d');
    if (!sCtx) {
      ctx.save();
      ctx.imageSmoothingEnabled = smoothPropDuringMotion;
      if (smoothPropDuringMotion) {
        ctx.imageSmoothingQuality = 'medium';
      }
      ctx.drawImage(sprite.canvas, drawX, drawY, drawW, drawH);
      ctx.restore();
      return;
    }

    const yTop = sprite.padPx;
    const visibleH = Math.max(1, sprite.sourceBounds.h);
    const yBot = Math.min(sh, yTop + visibleH);
    const isCrystal = prop.variant === 'crystal_cluster';

    sCtx.save();
    sCtx.globalCompositeOperation = 'source-over';
    sCtx.clearRect(0, 0, sw, sh);
    sCtx.beginPath();
    sCtx.rect(0, 0, sw, sh);
    sCtx.clip();
    sCtx.imageSmoothingEnabled = false;
    sCtx.drawImage(sprite.canvas, 0, 0, sw, sh);

    // 1. Bottom-Root Grounding Seam confined strictly inside the sprite's opaque silhouette
    sCtx.globalCompositeOperation = 'source-atop';
    const isIntegratedBroadPillar = this.isIntegratedBroadPillarProp(prop);
    const seamHeight = Math.max(
      1,
      visibleH * (isCrystal ? 0.1 : isIntegratedBroadPillar ? 0.06 : 0.16),
    );
    const seamStartY = Math.max(0, yBot - seamHeight);
    const seamRgb =
      this.materialPaletteMode === 'charcoal_cavern'
        ? isIntegratedBroadPillar
          ? '6, 7, 9'
          : '5, 6, 8'
        : isIntegratedBroadPillar
          ? '10, 15, 24'
          : '8, 13, 22';
    const seamAlpha = isCrystal ? 0.18 : isIntegratedBroadPillar ? 0.14 : 0.26;
    if (Number.isFinite(seamStartY) && Number.isFinite(yBot) && yBot > seamStartY) {
      const seamGrad = sCtx.createLinearGradient(0, seamStartY, 0, yBot);
      seamGrad.addColorStop(0, `rgba(${seamRgb}, 0)`);
      seamGrad.addColorStop(1, `rgba(${seamRgb}, ${seamAlpha.toFixed(3)})`);
      sCtx.fillStyle = seamGrad;
      sCtx.fillRect(0, seamStartY, sw, yBot - seamStartY);
    }

    // 2. Stage 1 Elevation-Light Coupling (Rank 3: 0.95× terrain wash + Cohesion mineral lift,
    // strictly gated off when `Lighting: Off` / `'baseline'`, alpha-preserving `'source-atop'`)
    if (lighting.id !== 'baseline') {
      const isCohesionFloor = this.isCohesionCategoryActive('floor');
      const elevWashes = isCohesionFloor
        ? lighting.floor.cohesionElevationWashes
        : lighting.floor.baseElevationWashes;
      const rawElevWash =
        elevWashes[tileElev <= 0 ? 0 : tileElev === 1 ? 1 : 2] ?? null;
      const parsedWash = this.parseRgbaColor(rawElevWash);
      if (parsedWash && parsedWash.alpha > 0.001) {
        const isDarkeningWash =
          parsedWash.rgb[0] + parsedWash.rgb[1] + parsedWash.rgb[2] < 180;
        const reliefFactor = isDarkeningWash ? localRelief : 1;
        // Stone props couple at 0.95× terrain Stage 1 strength (including Cohesion H1/H2 mineral lift);
        // keep crystal_cluster gentle (0.68×) on its lower 35% pebble base so crystals stay luminous.
        const couplingStrength = isCrystal ? 0.68 : 0.95;
        const elevAlpha = Math.min(
          1,
          parsedWash.alpha * couplingStrength * reliefFactor,
        );
        if (elevAlpha > 0.001) {
          sCtx.globalCompositeOperation = 'source-atop';
          if (isCrystal) {
            const baseStartY = Math.max(0, yBot - visibleH * 0.35);
            if (yBot > baseStartY) {
              const baseGrad = sCtx.createLinearGradient(
                0,
                baseStartY,
                0,
                yBot,
              );
              baseGrad.addColorStop(0, rgbaTuple(parsedWash.rgb, 0));
              baseGrad.addColorStop(1, rgbaTuple(parsedWash.rgb, elevAlpha));
              sCtx.fillStyle = baseGrad;
              sCtx.fillRect(0, baseStartY, sw, yBot - baseStartY);
            }
          } else {
            sCtx.fillStyle = rgbaTuple(parsedWash.rgb, elevAlpha);
            sCtx.fillRect(0, 0, sw, sh);
          }
        }
      }
    }

    // 3. Stage 2 Local-Light Parity (Rank 4): cached world-space directional `'soft-light'` +
    // restrained light-facing `'screen'` highlight composited on a reusable blend canvas and
    // transferred back via `'source-atop'` so `alpha_out === alpha_src` identically on every pixel.
    if (
      this.localLightingEnabled &&
      lighting.localLighting.supported &&
      lighting.id !== 'baseline'
    ) {
      const propLight = this.resolvePropLocalLightCache().get(prop.id);
      if (propLight && propLight.peakIrradiance > 0.004) {
        const isUprightPillar =
          prop.variant === 'broad_pillar' || prop.variant === 'narrow_pillar';
        const intensityScale = isUprightPillar
          ? lighting.localLighting.cliffIntensityScale
          : isCrystal
            ? 0.55
            : lighting.localLighting.floorIntensityScale;
        const effectiveIrr = propLight.peakIrradiance * intensityScale;

        // Calibrate directional face response so ground props match their host floor tile's
        // soft-light/screen luminance while tall vertical pillars catch grazing light on
        // their facing facets matching adjacent exposed cliff faces.
        const faceResponseBoost = isUprightPillar
          ? 2.1
          : isCrystal
            ? 1.25
            : 1.15;
        const softLightCap = Math.min(
          0.85,
          lighting.localLighting.maxSoftLightAlpha * (isCrystal ? 1.5 : 2.4),
        );
        const screenCap = Math.min(
          0.28,
          lighting.localLighting.maxScreenLiftAlpha *
            (isCrystal ? 0.18 / 0.065 : 0.24 / 0.065),
        );
        const softLightAlpha = Math.min(
          softLightCap,
          effectiveIrr *
            lighting.localLighting.softLightGain *
            faceResponseBoost,
        );
        const screenAlpha = Math.min(
          screenCap,
          effectiveIrr *
            lighting.localLighting.screenLiftGain *
            faceResponseBoost,
        );

        if (softLightAlpha > 0.003 || screenAlpha > 0.002) {
          if (!this.propLightBlendScratchCanvas) {
            this.propLightBlendScratchCanvas = document.createElement('canvas');
          }
          const blendCanvas = this.propLightBlendScratchCanvas;
          if (blendCanvas.width < sw || blendCanvas.height < sh) {
            blendCanvas.width = Math.max(blendCanvas.width, sw);
            blendCanvas.height = Math.max(blendCanvas.height, sh);
          }
          const bCtx = blendCanvas.getContext('2d');
          if (bCtx) {
            const visibleW = Math.max(1, sprite.sourceBounds.w);
            const cx = sprite.padPx + visibleW * 0.5;
            const cy = yTop + visibleH * 0.5;
            const rx = Math.max(1, visibleW * 0.5);
            const ry = Math.max(1, visibleH * 0.5);
            const lightRgb: readonly [number, number, number] = [
              propLight.r,
              propLight.g,
              propLight.b,
            ];

            // Project cached world-grid direction toward active light sources through the
            // engine's live `gridToWorld()` projection so screen-space lighting rotates
            // accurately across 0°/90°/180°/270° and every intermediate 350ms tween frame.
            const isDirectional = propLight.dirMagnitude >= 0.05;
            let gradX0 = cx;
            let gradY0 = cy;
            let gradX1 = cx;
            let gradY1 = cy;
            let validDirectional = false;

            if (isDirectional) {
              const p0 = this.gridToWorld(prop.col, prop.row, tileElev);
              const p1 = this.gridToWorld(
                prop.col + propLight.dirCol,
                prop.row + propLight.dirRow,
                tileElev,
              );
              const sdx = p1.x - p0.x;
              const sdy = p1.y - p0.y;
              const sLen = Math.hypot(sdx, sdy);
              const ux = sLen > 1e-4 ? sdx / sLen : 0;
              const uy = sLen > 1e-4 ? sdy / sLen : 0;

              let dirX = ux;
              let dirY = uy;
              if (prop.placementKind === 'upright') {
                // Blend camera-projected horizontal light vector with vertical irradiance
                // distribution (`baseIrradiance` vs `topIrradiance`) so low pocket lights
                // illuminate lower-to-mid pillar shafts while high lights catch upper facets.
                const peakSafe = Math.max(1e-4, propLight.peakIrradiance);
                const baseRatio = propLight.baseIrradiance / peakSafe;
                const topRatio = propLight.topIrradiance / peakSafe;
                const vertBias = baseRatio - topRatio;
                const combinedX = ux * propLight.dirMagnitude;
                const combinedY =
                  uy * propLight.dirMagnitude * 0.35 + vertBias * 0.78;
                const combLen = Math.hypot(combinedX, combinedY);
                if (combLen > 1e-4) {
                  dirX = combinedX / combLen;
                  dirY = combinedY / combLen;
                }
              }

              const lx0 = cx + dirX * rx;
              const ly0 = cy + dirY * ry;
              const lx1 = cx - dirX * rx;
              const ly1 = cy - dirY * ry;
              if (
                Number.isFinite(lx0) &&
                Number.isFinite(ly0) &&
                Number.isFinite(lx1) &&
                Number.isFinite(ly1) &&
                Math.hypot(lx1 - lx0, ly1 - ly0) > 0.5
              ) {
                gradX0 = lx0;
                gradY0 = ly0;
                gradX1 = lx1;
                gradY1 = ly1;
                validDirectional = true;
              }
            }

            bCtx.save();
            bCtx.globalCompositeOperation = 'source-over';
            bCtx.clearRect(0, 0, sw, sh);
            bCtx.beginPath();
            bCtx.rect(0, 0, sw, sh);
            bCtx.clip();
            bCtx.imageSmoothingEnabled = false;
            bCtx.drawImage(scratch, 0, 0, sw, sh, 0, 0, sw, sh);

            if (validDirectional) {
              // Pass 3A: Contrast-preserving directional `'soft-light'` preserving dark crevices & bevels
              if (softLightAlpha > 0.003) {
                const softGrad = bCtx.createLinearGradient(
                  gradX0,
                  gradY0,
                  gradX1,
                  gradY1,
                );
                softGrad.addColorStop(0, rgbaTuple(lightRgb, softLightAlpha));
                softGrad.addColorStop(
                  0.5,
                  rgbaTuple(lightRgb, softLightAlpha * 0.48),
                );
                softGrad.addColorStop(
                  1,
                  rgbaTuple(lightRgb, softLightAlpha * 0.14),
                );
                bCtx.globalCompositeOperation = 'soft-light';
                bCtx.fillStyle = softGrad;
                bCtx.fillRect(0, 0, sw, sh);
              }

              // Pass 3B: Restrained `'screen'` highlight strictly on the light-facing half (0 on far side)
              if (screenAlpha > 0.002) {
                const screenGrad = bCtx.createLinearGradient(
                  gradX0,
                  gradY0,
                  gradX1,
                  gradY1,
                );
                screenGrad.addColorStop(0, rgbaTuple(lightRgb, screenAlpha));
                screenGrad.addColorStop(
                  0.52,
                  rgbaTuple(lightRgb, screenAlpha * 0.25),
                );
                screenGrad.addColorStop(0.78, rgbaTuple(lightRgb, 0));
                screenGrad.addColorStop(1, rgbaTuple(lightRgb, 0));
                bCtx.globalCompositeOperation = 'screen';
                bCtx.fillStyle = screenGrad;
                bCtx.fillRect(0, 0, sw, sh);
              }
            } else {
              // Omnidirectional self-anchored glow (light sits on prop's own tile, e.g. crystal)
              const radR = Math.max(1, Math.max(rx, ry) * 1.15);
              if (
                Number.isFinite(cx) &&
                Number.isFinite(cy) &&
                Number.isFinite(radR)
              ) {
                if (softLightAlpha > 0.003) {
                  const softRad = bCtx.createRadialGradient(
                    cx,
                    cy,
                    0,
                    cx,
                    cy,
                    radR,
                  );
                  softRad.addColorStop(0, rgbaTuple(lightRgb, softLightAlpha));
                  softRad.addColorStop(
                    0.55,
                    rgbaTuple(lightRgb, softLightAlpha * 0.78),
                  );
                  softRad.addColorStop(
                    1,
                    rgbaTuple(lightRgb, softLightAlpha * 0.42),
                  );
                  bCtx.globalCompositeOperation = 'soft-light';
                  bCtx.fillStyle = softRad;
                  bCtx.fillRect(0, 0, sw, sh);
                }

                if (screenAlpha > 0.002) {
                  const screenRad = bCtx.createRadialGradient(
                    cx,
                    cy,
                    0,
                    cx,
                    cy,
                    radR,
                  );
                  screenRad.addColorStop(0, rgbaTuple(lightRgb, screenAlpha));
                  screenRad.addColorStop(
                    0.55,
                    rgbaTuple(lightRgb, screenAlpha * 0.45),
                  );
                  screenRad.addColorStop(1, rgbaTuple(lightRgb, 0));
                  bCtx.globalCompositeOperation = 'screen';
                  bCtx.fillStyle = screenRad;
                  bCtx.fillRect(0, 0, sw, sh);
                }
              }
            }

            bCtx.restore();

            // Alpha-exact transfer back onto `propLitScratchCanvas` (`alpha_out === alpha_src`)
            sCtx.globalCompositeOperation = 'source-atop';
            sCtx.drawImage(blendCanvas, 0, 0, sw, sh, 0, 0, sw, sh);
            sCtx.globalCompositeOperation = 'source-over';
          }
        }
      }
    }

    sCtx.restore();

    ctx.save();
    ctx.imageSmoothingEnabled = smoothPropDuringMotion;
    if (smoothPropDuringMotion) {
      ctx.imageSmoothingQuality = 'medium';
    }
    ctx.drawImage(scratch, 0, 0, sw, sh, drawX, drawY, drawW, drawH);
    ctx.restore();
  }

  /**
   * Resolves the active extracted sprite for each scene prop:
   * - `narrow_pillar` -> V2 Steel-Blue pipeline (`Graded | Raw`), falling back to V1 if unloaded.
   * - `broad_pillar` -> V2 when in `Integrated` mode, strictly V1 when in `Overlay` mode.
   * - `rubble` / `mineral_crust` -> V2 when `Ground Props: Revised`, strictly V1 when `Original`.
   * - `crystal_cluster` -> strictly preserves sharper V1 (`new_asset_1797428502238.png`).
   */
  private resolveScenePropSprite(
    prop: ScenePropPlacement,
    v1SpriteSet: Readonly<
      Record<CavernPropVariantId, ExtractedPropSprite>
    > | null,
    v2SpriteSet: Readonly<
      Record<CavernPropVariantId, ExtractedPropSprite>
    > | null,
  ): ExtractedPropSprite | null {
    if (prop.variant === 'narrow_pillar') {
      return (
        v2SpriteSet?.narrow_pillar ?? v1SpriteSet?.narrow_pillar ?? null
      );
    }
    if (this.isIntegratedBroadPillarProp(prop)) {
      return v2SpriteSet?.broad_pillar ?? v1SpriteSet?.broad_pillar ?? null;
    }
    if (
      (prop.variant === 'rubble' || prop.variant === 'mineral_crust') &&
      this.groundPropsAssetMode === 'revised'
    ) {
      return (
        v2SpriteSet?.[prop.variant] ?? v1SpriteSet?.[prop.variant] ?? null
      );
    }
    return v1SpriteSet?.[prop.variant] ?? null;
  }

  /**
   * Lazily computes and caches per-prop world-space directional Stage 2 local light
   * irradiance across 3 vertical heights (base / mid / crown) for every prop in
   * `EXPERIMENT2_TEST_PROPS` against all active `environmentLights` (zero per-frame
   * ray-marching; invalidated cleanly when `Occlusion` or `Props` toggles).
   */
  private resolvePropLocalLightCache(): Map<string, PropLocalLightSample> {
    if (
      this.propLocalLightCache !== null &&
      this.propLocalLightCacheOccluded === this.localLightOcclusionEnabled
    ) {
      return this.propLocalLightCache;
    }

    const cache = new Map<string, PropLocalLightSample>();
    const useOcclusion = this.localLightOcclusionEnabled;

    for (let pIdx = 0; pIdx < EXPERIMENT2_TEST_PROPS.length; pIdx += 1) {
      const prop = EXPERIMENT2_TEST_PROPS[pIdx];
      const tileElev =
        this.battlefieldGrid.getTile(prop.col, prop.row)?.elevation ?? 0;

      let baseZ: number;
      let midZ: number;
      let topZ: number;
      if (
        prop.variant === 'broad_pillar' ||
        prop.variant === 'narrow_pillar'
      ) {
        baseZ = tileElev + 0.18;
        midZ = tileElev + 1.0;
        topZ = tileElev + 1.85;
      } else if (prop.variant === 'crystal_cluster') {
        baseZ = tileElev + 0.15;
        midZ = tileElev + 0.65;
        topZ = tileElev + 1.15;
      } else {
        baseZ = tileElev + 0.08;
        midZ = tileElev + 0.14;
        topZ = tileElev + 0.22;
      }

      let baseIrr = 0;
      let midIrr = 0;
      let topIrr = 0;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let wSum = 0;
      let dirColSum = 0;
      let dirRowSum = 0;

      const excludeTile = {col: prop.col, row: prop.row};
      const activeLights = this.getActiveEnvironmentLights();

      for (let lIdx = 0; lIdx < activeLights.length; lIdx += 1) {
        const light = activeLights[lIdx];
        if (light.radius <= 0 || light.intensity <= 0) continue;

        const lx = light.col;
        const ly = light.row;
        const lz = light.elevation + light.heightOffset;
        const dx = prop.col - lx;
        const dy = prop.row - ly;

        const evalAtZ = (z: number): number => {
          const dz = (z - lz) * light.zFalloffWeight;
          const dist3d = Math.hypot(dx, dy, dz);
          const falloff = evaluateSmoothCubicFalloff(dist3d / light.radius);
          if (falloff <= 0) return 0;
          const transmission = useOcclusion
            ? evaluateTerrainLightTransmission(
                this.battlefieldGrid,
                lx,
                ly,
                lz,
                prop.col,
                prop.row,
                z,
                DEFAULT_TERRAIN_LIGHT_OCCLUSION_CONFIG,
                excludeTile,
              )
            : 1.0;
          return light.intensity * falloff * transmission;
        };

        const lBase = evalAtZ(baseZ);
        const lMid = evalAtZ(midZ);
        const lTop = evalAtZ(topZ);
        const lPeak = Math.max(lBase, lMid, lTop);
        if (lPeak <= 0) continue;

        baseIrr += lBase;
        midIrr += lMid;
        topIrr += lTop;
        rSum += light.rgb[0] * lPeak;
        gSum += light.rgb[1] * lPeak;
        bSum += light.rgb[2] * lPeak;
        wSum += lPeak;

        const toLightCol = lx - prop.col;
        const toLightRow = ly - prop.row;
        const horizDist = Math.hypot(toLightCol, toLightRow);
        if (horizDist >= 0.05) {
          dirColSum += (toLightCol / horizDist) * lPeak;
          dirRowSum += (toLightRow / horizDist) * lPeak;
        }
      }

      const peakIrradiance = Math.max(baseIrr, midIrr, topIrr);
      if (peakIrradiance > 0 && wSum > 0) {
        const dirLen = Math.hypot(dirColSum, dirRowSum);
        const dirMagnitude = Math.min(1, dirLen / wSum);
        cache.set(prop.id, {
          baseIrradiance: baseIrr,
          midIrradiance: midIrr,
          topIrradiance: topIrr,
          peakIrradiance,
          r: Math.max(0, Math.min(255, Math.round(rSum / wSum))),
          g: Math.max(0, Math.min(255, Math.round(gSum / wSum))),
          b: Math.max(0, Math.min(255, Math.round(bSum / wSum))),
          dirCol: dirLen > 1e-4 ? dirColSum / dirLen : 0,
          dirRow: dirLen > 1e-4 ? dirRowSum / dirLen : 0,
          dirMagnitude,
        });
      }
    }

    this.propLocalLightCache = cache;
    this.propLocalLightCacheOccluded = useOcclusion;
    return cache;
  }

  private drawDustParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.dustParticles) {
      const alpha = Math.max(0, (1 - p.age / p.ttl) * 0.72);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      ctx.restore();
    }
  }

  private drawSubtleCompassLegend(
    ctx: CanvasRenderingContext2D,
    w: number,
    _h: number,
  ): void {
    // Compact unobtrusive isometric compass watermark tucked into the top-right cavern margin
    // so bottom corners stay completely clear of controls on all viewports
    const cx = w - 74;
    const cy = 54;
    ctx.save();
    ctx.translate(cx, cy);

    // Subtle diamond backdrop
    ctx.fillStyle = 'rgba(10, 18, 24, 0.62)';
    ctx.strokeStyle = 'rgba(54, 230, 194, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(44, 0);
    ctx.lineTo(0, 24);
    ctx.lineTo(-44, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Axes lines
    ctx.strokeStyle = 'rgba(212, 162, 89, 0.35)';
    ctx.beginPath();
    ctx.moveTo(-24, -12);
    ctx.lineTo(24, 12);
    ctx.moveTo(24, -12);
    ctx.lineTo(-24, 12);
    ctx.stroke();

    // Camera-relative cardinal compass labels (N/E/S/W orbit smoothly with cameraAngleRad)
    const compassDirs: Array<{facing: IsoFacing; code: string}> = [
      {facing: 'NORTH', code: 'N'},
      {facing: 'EAST', code: 'E'},
      {facing: 'SOUTH', code: 'S'},
      {facing: 'WEST', code: 'W'},
    ];

    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const d of compassDirs) {
      const vec = WORLD_FACING_VECTORS[d.facing];
      const rotVx = vec.dc * this.rotCos - vec.dr * this.rotSin;
      const rotVy = vec.dc * this.rotSin + vec.dr * this.rotCos;
      const lx = (rotVx - rotVy) * 23;
      const ly = (rotVx + rotVy) * 16;
      const arrow = SCREEN_DIR_ARROWS[this.getScreenDiagonalFacing(d.facing)];
      const active = this.facing === d.facing;
      ctx.fillStyle = active
        ? THEME.jade
        : d.facing === 'NORTH'
          ? 'rgba(212, 162, 89, 0.85)'
          : 'rgba(155, 185, 192, 0.55)';
      ctx.fillText(`${d.code}${arrow}`, lx, ly);
    }

    ctx.restore();
  }
}
