// tslint:disable
/* eslint-disable */
import {
  Activity,
  HelpCircle,
  Home,
  Menu,
  Play,
  RotateCw,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ANCIENT_BASALT_WALL_ASSET,
  BATTLEFIELD_SCALE_PRESETS,
  CAMERA_ZOOM_CONFIG,
  CAVERN_CLIFF_STEEL_BLUE_CURRENT_BEST_ASSET,
  CAVERN_FLOOR_ATLAS_4TILE_ASSET,
  CAVERN_FLOOR_PIXEL_DARK_MUTED_1_ASSET,
  CAVERN_FLOOR_TILE_ASSET,
  CAVERN_PROP_ATLAS_ASSET,
  CAVERN_PROP_ATLAS_V2_ASSET,
  CAVERN_TILE_2_ASSET,
  DAMP_CAVERN_TILE_ASSET,
  DEFAULT_ATMOSPHERE_PREVIEW_ENABLED,
  DEFAULT_BATTLEFIELD_SCALE_PRESET,
  DEFAULT_CAVERN_MATERIAL_PALETTE,
  DEFAULT_DIRECTIONAL_CLIFF_SHADOWS_ENABLED,
  DEFAULT_EDGE_LIGHT_PREVIEW_ENABLED,
  DEFAULT_EXTRA_COMPACT_CHAR_HEIGHT_PX,
  DEFAULT_EXTRA_COMPACT_COHESION_FLAGS,
  DEFAULT_EXTRA_COMPACT_ELEVATION_STEP_PX,
  DEFAULT_EXTRA_COMPACT_FLOOR_TEXTURE_MODE,
  DEFAULT_EXTRA_COMPACT_PRESENTATION_MODE,
  DEFAULT_EXTRA_COMPACT_VEYRATH_VARIANT,
  DEFAULT_EXTRA_COMPACT_WALL_TEXTURE_MODE,
  DEFAULT_OVERHEAD_RAY_PREVIEW_ENABLED,
  DEFAULT_PROP_TONAL_GRADING_ENABLED,
  DEFAULT_PROPS_PREVIEW_ENABLED,
  DEFAULT_SHADOW_DIRECTION_MODE,
  DEFAULT_SHADOW_STRENGTH_MODE,
  DEFAULT_STEEL_BLUE_FLOOR_LAYOUT_MODE,
  DEFAULT_TERRAIN_FILTER_MODE,
  EXPERIMENT_2B_FLOOR_COMPARE_OPTIONS,
  type ExtraCompactFloorTextureMode,
  type ExtraCompactPresentationMode,
  FLOOR_TILE_POTENTIAL_ASSET,
  getBattlefieldScale,
  getConfig,
  type ShadowDirectionMode,
  type ShadowStrengthMode,
  STEEL_BLUE_CAVERN_ATLAS_ASSET,
  STEEL_BLUE_FLOOR_LAYOUT_OPTIONS,
  type SteelBlueFloorLayoutMode,
  VEYRATH_COMPACT_FRONT_ACTIVE,
  VEYRATH_COMPACT_REAR_ACTIVE,
  VEYRATH_CURRENT_BEST_ASSET,
  VEYRATH_CURRENT_BEST_REAR_ASSET,
  VEYRATH_GLIDE_2X2_SPRITE_ACTIVE,
  VEYRATH_NORTH_PREVIEW_SPRITE_ACTIVE,
  VEYRATH_PREVIEW_SPRITE_ACTIVE,
  VEYRATH_PREVIEW_SPRITE_PREVIOUS,
  VeyrathAbilityId,
} from './constants';
import {
  ANCIENT_BASALT_WALL_KEY,
  CAVERN_CLIFF_STEEL_BLUE_CURRENT_BEST_KEY,
  CAVERN_FLOOR_ATLAS_4TILE_KEY,
  CAVERN_FLOOR_PIXEL_DARK_MUTED_1_KEY,
  CAVERN_FLOOR_TILE_KEY,
  CAVERN_PROP_ATLAS_KEY,
  CAVERN_PROP_ATLAS_V2_KEY,
  CAVERN_TILE_2_KEY,
  DAMP_CAVERN_TILE_KEY,
  DEFAULT_BROAD_PILLAR_RENDER_MODE,
  DEFAULT_GROUND_PROPS_ASSET_MODE,
  FLOOR_TILE_POTENTIAL_KEY,
  IsoFacing,
  IsoPreviewEngine,
  PreviewTelemetry,
  STEEL_BLUE_CAVERN_ATLAS_KEY,
  TerrainThumbnailMap,
  VEYRATH_COMPACT_FRONT_KEY,
  VEYRATH_COMPACT_REAR_KEY,
  VEYRATH_CURRENT_BEST_CLEAN_KEY,
  VEYRATH_CURRENT_BEST_RAW_KEY,
  VEYRATH_CURRENT_BEST_REAR_KEY,
  VEYRATH_GLIDE_2X2_KEY,
  VEYRATH_NORTH_STRIP_KEY,
  VEYRATH_STRIP_KEY,
} from './IsoPreviewEngine';
import {
  DEFAULT_ENVIRONMENT_LIGHTING_PROFILE,
  DEFAULT_LIGHTING_PREVIEW_MODE,
  LIGHTING_PREVIEW_MODE_OPTIONS,
  type LightingPreviewMode,
} from './lightingProfile';
import {createPaletteMatchedNorthStrip} from './paletteMatch';
import {cleanExteriorMagentaGlow} from './spriteCleanup';
import {SpriteImageSource} from './SpriteRenderer';
import {
  ActionModePill,
  CharacterStatusHud,
  CombatActionHud,
  createVeyrathPortraitDataUrl,
  mapUnitStateToStatusHudTarget,
  StatusHudTarget,
} from './TacticalHuds';
import BackgroundMusic from './utils/BackgroundMusic';
import {
  createFixedStepper,
  gameAudio,
  GameState,
  MenuOverlay,
  Overlay,
  prepareCanvas,
  useAssets,
  useInput,
  usePageVisibility,
} from './utils/helper';
import {
  usePlayground,
  usePlaygroundGameLifecycle,
  usePlaygroundResume,
  useRpc,
} from './utils/usePlayground';

// Atmospheric subterranean ambient track (playable & mutable via Game Menu)
const BACKGROUND_MUSIC_URL =
  'https://storage.googleapis.com/assets-gen-playground/musiclibrary/automated_dream.mp3';

// Preserved reference to default 2x2 glide sheet, compact static pair & fallback walking strips
export const VEYRATH_PREVIEW_STRIPS = {
  glide2x2: VEYRATH_GLIDE_2X2_SPRITE_ACTIVE,
  compactFront: VEYRATH_COMPACT_FRONT_ACTIVE,
  compactRear: VEYRATH_COMPACT_REAR_ACTIVE,
  active: VEYRATH_PREVIEW_SPRITE_ACTIVE,
  north: VEYRATH_NORTH_PREVIEW_SPRITE_ACTIVE,
  previous: VEYRATH_PREVIEW_SPRITE_PREVIOUS,
} as const;

// Isolated preview asset manifest (declared outside component to prevent reload loops)
const ASSETS_MANIFEST: Record<string, string> = {
  [ANCIENT_BASALT_WALL_KEY]: ANCIENT_BASALT_WALL_ASSET.url,
  [CAVERN_CLIFF_STEEL_BLUE_CURRENT_BEST_KEY]:
    CAVERN_CLIFF_STEEL_BLUE_CURRENT_BEST_ASSET.path,
  [DAMP_CAVERN_TILE_KEY]: DAMP_CAVERN_TILE_ASSET.url,
  [CAVERN_TILE_2_KEY]: CAVERN_TILE_2_ASSET.url,
  [CAVERN_FLOOR_TILE_KEY]: CAVERN_FLOOR_TILE_ASSET.url,
  [CAVERN_FLOOR_PIXEL_DARK_MUTED_1_KEY]:
    CAVERN_FLOOR_PIXEL_DARK_MUTED_1_ASSET.url,
  [CAVERN_FLOOR_ATLAS_4TILE_KEY]: CAVERN_FLOOR_ATLAS_4TILE_ASSET.path,
  [STEEL_BLUE_CAVERN_ATLAS_KEY]: STEEL_BLUE_CAVERN_ATLAS_ASSET.path,
  [FLOOR_TILE_POTENTIAL_KEY]: FLOOR_TILE_POTENTIAL_ASSET.path,
  [CAVERN_PROP_ATLAS_KEY]: CAVERN_PROP_ATLAS_ASSET.path,
  [CAVERN_PROP_ATLAS_V2_KEY]: CAVERN_PROP_ATLAS_V2_ASSET.path,
  [VEYRATH_GLIDE_2X2_KEY]: VEYRATH_PREVIEW_STRIPS.glide2x2.url,
  [VEYRATH_COMPACT_FRONT_KEY]: VEYRATH_PREVIEW_STRIPS.compactFront.url,
  [VEYRATH_COMPACT_REAR_KEY]: VEYRATH_PREVIEW_STRIPS.compactRear.url,
  [VEYRATH_CURRENT_BEST_RAW_KEY]: VEYRATH_CURRENT_BEST_ASSET.url,
  [VEYRATH_CURRENT_BEST_REAR_KEY]: VEYRATH_CURRENT_BEST_REAR_ASSET.url,
  [VEYRATH_STRIP_KEY]: VEYRATH_PREVIEW_STRIPS.active.url,
  [VEYRATH_NORTH_STRIP_KEY]: VEYRATH_PREVIEW_STRIPS.north.url,
};

interface CustomWindow extends Window {
  canHandleBackKey?: boolean;
}

interface TouchState {
  stickX: number;
  stickY: number;
  stickActive: boolean;
  held: Record<string, boolean>;
  taps: Record<string, number>;
  usingTouch: boolean;
}

const isCoarsePointer = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(pointer: coarse)').matches ?? false);

const createTouchState = (usingTouch = isCoarsePointer()): TouchState => ({
  stickX: 0,
  stickY: 0,
  stickActive: false,
  held: {},
  taps: {},
  usingTouch,
});

function useTouchMode(touch: React.MutableRefObject<TouchState>): boolean {
  const [showTouchControls, setShowTouchControls] = useState(isCoarsePointer);
  useEffect(() => {
    touch.current.usingTouch = isCoarsePointer();
    let deferredTouch: boolean | null = null;
    let flushTimer = 0;
    const clearDeferred = () => {
      deferredTouch = null;
      if (flushTimer) {
        window.clearTimeout(flushTimer);
        flushTimer = 0;
      }
    };
    const clearActiveTouches = () => {
      Object.assign(touch.current, {
        stickX: 0,
        stickY: 0,
        stickActive: false,
        held: {},
        taps: {},
      });
    };
    const onPointerDown = (e: PointerEvent) => {
      const isTouch = e.pointerType === 'touch' || e.pointerType === 'pen';
      touch.current.usingTouch = isTouch;
      if (!isTouch) clearActiveTouches();
      const inModal = (e.target as Element | null)?.closest?.(
        '[data-playground-modal="true"], [data-overlay-container], dialog, [role="dialog"]',
      );
      if (inModal) {
        if (flushTimer) {
          window.clearTimeout(flushTimer);
          flushTimer = 0;
        }
        deferredTouch = isTouch;
        return;
      }
      clearDeferred();
      setShowTouchControls(isTouch);
    };
    const flushNow = () => {
      if (deferredTouch === null) return;
      const next = deferredTouch;
      clearDeferred();
      if (!next) clearActiveTouches();
      setShowTouchControls(next);
    };
    const scheduleFallbackFlush = () => {
      if (deferredTouch === null) return;
      if (flushTimer) window.clearTimeout(flushTimer);
      flushTimer = window.setTimeout(flushNow, 120);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (
        e.isComposing ||
        e.keyCode === 229 ||
        el?.isContentEditable ||
        el?.closest?.('input, textarea, select')
      ) {
        return;
      }
      if (
        e.key === 'Unidentified' ||
        e.key.startsWith('AudioVolume') ||
        e.key.startsWith('Media')
      ) {
        return;
      }
      clearDeferred();
      touch.current.usingTouch = false;
      clearActiveTouches();
      setShowTouchControls(false);
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('click', flushNow, false);
    window.addEventListener('pointerup', scheduleFallbackFlush, true);
    window.addEventListener('pointercancel', scheduleFallbackFlush, true);
    window.addEventListener('blur', flushNow);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      clearDeferred();
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('click', flushNow, false);
      window.removeEventListener('pointerup', scheduleFallbackFlush, true);
      window.removeEventListener('pointercancel', scheduleFallbackFlush, true);
      window.removeEventListener('blur', flushNow);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [touch]);
  return showTouchControls;
}

function useTouchReset(
  touch: React.MutableRefObject<TouchState>,
  resetKey?: unknown,
  showTouchControls?: boolean,
  isGameMenuOpen?: boolean,
) {
  useEffect(() => {
    touch.current = createTouchState(touch.current.usingTouch);
  }, [touch, resetKey, isGameMenuOpen]);
  useEffect(() => {
    if (showTouchControls === false) {
      touch.current = createTouchState(touch.current.usingTouch);
    }
  }, [touch, showTouchControls]);
  useEffect(() => {
    const reset = () => {
      touch.current = createTouchState(touch.current.usingTouch);
    };
    const onVisibility = () => {
      if (document.hidden) reset();
    };
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', reset);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [touch]);
}

const INITIAL_BOOT_PRESET =
  BATTLEFIELD_SCALE_PRESETS[DEFAULT_BATTLEFIELD_SCALE_PRESET];
const INITIAL_CHAR_HEIGHT_PX = DEFAULT_EXTRA_COMPACT_CHAR_HEIGHT_PX;
const INITIAL_CHAR_WIDTH_PX = Math.round(
  INITIAL_CHAR_HEIGHT_PX *
    (VEYRATH_CURRENT_BEST_ASSET.width / VEYRATH_CURRENT_BEST_ASSET.height),
);

const INITIAL_TELEMETRY: PreviewTelemetry = {
  activeCharacterId: 'veyrath',
  phase: 'IDLE',
  spriteMode: 'compact_static',
  battlefieldScalePreset: DEFAULT_BATTLEFIELD_SCALE_PRESET,
  extraCompactCharHeightPx: DEFAULT_EXTRA_COMPACT_CHAR_HEIGHT_PX,
  extraCompactElevationStepPx: DEFAULT_EXTRA_COMPACT_ELEVATION_STEP_PX,
  extraCompactPresentationMode: DEFAULT_EXTRA_COMPACT_PRESENTATION_MODE,
  extraCompactCohesionFlags: {...DEFAULT_EXTRA_COMPACT_COHESION_FLAGS},
  extraCompactFloorTextureMode: DEFAULT_EXTRA_COMPACT_FLOOR_TEXTURE_MODE,
  steelBlueFloorLayoutMode: DEFAULT_STEEL_BLUE_FLOOR_LAYOUT_MODE,
  extraCompactWallTextureMode: DEFAULT_EXTRA_COMPACT_WALL_TEXTURE_MODE,
  floorFilterMode: DEFAULT_TERRAIN_FILTER_MODE,
  cliffFilterMode: DEFAULT_TERRAIN_FILTER_MODE,
  extraCompactVeyrathVariant: DEFAULT_EXTRA_COMPACT_VEYRATH_VARIANT,
  lightingProfileId: DEFAULT_ENVIRONMENT_LIGHTING_PROFILE,
  lightingPreviewMode: DEFAULT_LIGHTING_PREVIEW_MODE,
  materialPaletteMode: DEFAULT_CAVERN_MATERIAL_PALETTE,
  characterLightingEnabled: false,
  localLightOcclusionEnabled: false,
  directionalCliffShadowsEnabled: DEFAULT_DIRECTIONAL_CLIFF_SHADOWS_ENABLED,
  shadowStrengthMode: DEFAULT_SHADOW_STRENGTH_MODE,
  shadowDirectionMode: DEFAULT_SHADOW_DIRECTION_MODE,
  propsPreviewEnabled: DEFAULT_PROPS_PREVIEW_ENABLED,
  propTonalGradingEnabled: DEFAULT_PROP_TONAL_GRADING_ENABLED,
  broadPillarRenderMode: DEFAULT_BROAD_PILLAR_RENDER_MODE,
  groundPropsAssetMode: DEFAULT_GROUND_PROPS_ASSET_MODE,
  atmospherePreviewEnabled: DEFAULT_ATMOSPHERE_PREVIEW_ENABLED,
  edgeLightPreviewEnabled: DEFAULT_EDGE_LIGHT_PREVIEW_ENABLED,
  overheadRayPreviewEnabled: DEFAULT_OVERHEAD_RAY_PREVIEW_ENABLED,
  frameIndex: 0,
  frameLabel: 'IDLE',
  facing: 'SOUTH',
  screenFacingArrow: '↙',
  mirrored: true,
  col: 5,
  row: 4,
  elevation: 0,
  terrainHeight: 0,
  terrainHeightLabel: '0',
  battlefieldHighestElevation: 2,
  battlefieldMaxElevation: 10,
  pixelsPerHeightUnit: DEFAULT_EXTRA_COMPACT_ELEVATION_STEP_PX,
  elevationStepPx: DEFAULT_EXTRA_COMPACT_ELEVATION_STEP_PX,
  stepCount: 0,
  hoveredTile: null,
  isManuallyPanned: false,
  characterHeightPx: INITIAL_CHAR_HEIGHT_PX,
  characterWidthPx: INITIAL_CHAR_WIDTH_PX,
  characterHeightTileRatio: INITIAL_CHAR_HEIGHT_PX / INITIAL_BOOT_PRESET.tileHeight,
  characterWidthTileRatio: INITIAL_CHAR_WIDTH_PX / INITIAL_BOOT_PRESET.tileWidth,
  tileWidthPx: INITIAL_BOOT_PRESET.tileWidth,
  tileHeightPx: INITIAL_BOOT_PRESET.tileHeight,
  battlefieldScale: getBattlefieldScale(INITIAL_BOOT_PRESET.tileWidth),
  cameraZoom: INITIAL_BOOT_PRESET.defaultZoom,
  targetZoom: INITIAL_BOOT_PRESET.defaultZoom,
  minZoom: INITIAL_BOOT_PRESET.minZoom,
  defaultZoom: INITIAL_BOOT_PRESET.defaultZoom,
  maxZoom: INITIAL_BOOT_PRESET.maxZoom,
  cameraRotationStep: 0,
  cameraRotationDeg: 0,
  northScreenArrow: '↗',
  isCameraRotating: false,
  interactionMode: 'idle',
  isSelected: false,
  hudSettled: false,
  isCameraLocked: false,
  selectedAbilityId: null,
  facingArrows: {
    NORTH: '↗',
    EAST: '↘',
    SOUTH: '↙',
    WEST: '↖',
  },
  inspectedTarget: null,
  unitStateRevision: 0,
};

function buildTelemetrySignature(snap: PreviewTelemetry): string {
  const insp = snap.inspectedTarget;
  const inspSig = insp
    ? insp.kind === 'cliff'
      ? `c:${insp.col},${insp.row},${insp.edgeIndex}`
      : `f:${insp.col},${insp.row}`
    : '';
  const cohFlags = snap.extraCompactCohesionFlags;
  const cohSig = `${snap.extraCompactPresentationMode}:${cohFlags.camera ? 1 : 0}${cohFlags.floor ? 1 : 0}${cohFlags.grounding ? 1 : 0}${cohFlags.cliffs ? 1 : 0}|${snap.extraCompactFloorTextureMode}:${snap.steelBlueFloorLayoutMode}|${snap.extraCompactWallTextureMode}|${snap.floorFilterMode}:${snap.cliffFilterMode}|${snap.extraCompactVeyrathVariant}|${snap.lightingProfileId}:${snap.lightingPreviewMode}:${snap.materialPaletteMode}:${snap.characterLightingEnabled ? 1 : 0}:${snap.localLightOcclusionEnabled ? 1 : 0}:${snap.directionalCliffShadowsEnabled ? 1 : 0}:${snap.shadowStrengthMode}:${snap.shadowDirectionMode}:${snap.propsPreviewEnabled ? 1 : 0}:${snap.propTonalGradingEnabled ? 1 : 0}:${snap.broadPillarRenderMode}:${snap.groundPropsAssetMode}:${snap.atmospherePreviewEnabled ? 1 : 0}:${snap.edgeLightPreviewEnabled ? 1 : 0}:${snap.overheadRayPreviewEnabled ? 1 : 0}`;
  return `${snap.activeCharacterId}|${snap.phase}|${snap.spriteMode}|${snap.battlefieldScalePreset}|${snap.extraCompactCharHeightPx}|${snap.extraCompactElevationStepPx}|${cohSig}|${snap.frameIndex}|${snap.frameLabel}|${snap.facing}|${snap.screenFacingArrow}|${snap.mirrored}|${snap.col},${snap.row},${snap.elevation},${snap.terrainHeightLabel},${snap.battlefieldHighestElevation},${snap.battlefieldMaxElevation}|${snap.isManuallyPanned}|${snap.characterHeightPx}|${snap.characterHeightTileRatio.toFixed(2)}|${Math.round(snap.cameraZoom * 100)}|${Math.round(snap.targetZoom * 100)}|${snap.cameraRotationStep}|${snap.northScreenArrow}|${snap.isCameraRotating}|${snap.interactionMode}|${snap.isSelected}|${snap.hudSettled}|${snap.isCameraLocked}|${snap.selectedAbilityId ?? ''}|${inspSig}|${snap.unitStateRevision}`;
}

function formatFacingBadge(
  facing: PreviewTelemetry['facing'],
  screenArrow: PreviewTelemetry['screenFacingArrow'],
): string {
  return `${facing[0]} ${screenArrow}`;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const safeAreaProbeRef = useRef<HTMLDivElement>(null);
  const terrainHudRef = useRef<HTMLDivElement>(null);
  const cameraHudRef = useRef<HTMLDivElement>(null);
  const statusHudRef = useRef<HTMLDivElement>(null);
  const floatingHudRef = useRef<HTMLDivElement>(null);
  const floatingSideRef = useRef<'right' | 'left'>('right');
  const stepperRef = useRef<ReturnType<typeof createFixedStepper>>();
  const engineRef = useRef<IsoPreviewEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new IsoPreviewEngine();
  }

  // --- PLAYGROUND SDK INTEGRATION ---
  const {sdk, isReady} = usePlayground();
  const [exitChat] = useRpc<Record<string, unknown>, void>('ExitChat');
  const {assets, isReady: assetsReady} = useAssets(ASSETS_MANIFEST);
  const isPageVisible = usePageVisibility();
  const touchRef = useRef<TouchState>(createTouchState());
  const showTouchControls = useTouchMode(touchRef);

  const canvasWidth = getConfig('baseCanvasWidth');
  const canvasHeight = getConfig('baseCanvasHeight');

  // Inject distinctive pixel & mono Google Fonts and ensure viewport-fit=cover for notched safe areas
  useEffect(() => {
    const viewportMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="viewport"]',
    );
    if (viewportMeta) {
      const current = viewportMeta.getAttribute('content') ?? '';
      if (!/viewport-fit\s*=\s*cover/i.test(current)) {
        viewportMeta.setAttribute(
          'content',
          current
            ? `${current}, viewport-fit=cover`
            : 'width=device-width, initial-scale=1.0, viewport-fit=cover',
        );
      }
    } else {
      const meta = document.createElement('meta');
      meta.name = 'viewport';
      meta.content = 'width=device-width, initial-scale=1.0, viewport-fit=cover';
      document.head.appendChild(meta);
    }

    const linkId = 'cortex-spire-fonts';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600;700&family=Silkscreen:wght@400;700&display=swap';
      document.head.appendChild(link);
    }
    gameAudio.setVolume(getConfig('defaultSfxVolume'));
  }, []);

  // Do not remove: Playground save/resume
  const {initialLevel, initialScore, persistenceEnabled, autoStartPending} =
    usePlaygroundResume({
      isReady,
      assetsReady,
      onAutoStart: () => {
        if (gameStateRef.current.status === 'START') {
          initGame();
        }
      },
    });

  const startLevel = initialLevel;
  const startScore = initialScore;

  const levelStartScoreRef = useRef(startScore);
  const prevLevelRef = useRef(startLevel);
  const runWonRef = useRef(false);

  // Start directly in PLAYING so the evaluation loop auto-runs immediately on load
  const [gameState, setGameState] = useState<GameState>({
    status: 'PLAYING',
    score: startScore,
    level: startLevel,
  });

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  // Overlay & preview UI states (do NOT alter gameState.status when opening menu)
  const [isGameMenuOpen, setIsGameMenuOpen] = useState(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [sfxMuted, setSfxMuted] = useState(() => gameAudio.getMuteState());
  const [isMusicMuted, setIsMusicMuted] = useState(false);
  const [assistOn, setAssistOn] = useState(false);
  const [showAnchorGuide, setShowAnchorGuide] = useState(() =>
    Boolean(getConfig('showAnchorGuide')),
  );
  const matchedNorthCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cleanedCurrentBestCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [telemetry, setTelemetry] =
    useState<PreviewTelemetry>(INITIAL_TELEMETRY);
  const [terrainThumbnails, setTerrainThumbnails] =
    useState<TerrainThumbnailMap>({
      damp_cavern: null,
      cavern_tile_2: null,
      basalt_cliff: null,
    });
  const [isDraggingPan, setIsDraggingPan] = useState(false);

  useTouchReset(touchRef, gameState.status, showTouchControls, isGameMenuOpen);

  // Subscribe once to cached 64×64 px terrain thumbnail & synchronous scale telemetry updates
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setOnTerrainThumbnailsChange(setTerrainThumbnails);
    engine.setOnTelemetryChange((snap) => {
      telemetrySigRef.current = buildTelemetrySignature(snap);
      setTelemetry(snap);
    });
    return () => {
      engine.setOnTerrainThumbnailsChange(null);
      engine.setOnTelemetryChange(null);
    };
  }, []);

  // Single load-time offscreen canvas pass once assets finish loading:
  // 1) creates a non-destructive palette-matched copy of North/West fallback strip
  // 2) runs one-time cached exterior magenta glow cleanup & bottom-trim on Veyrath current best
  // 3) eagerly prepares loaded floor/wall mips & caches their 64×64 inspection thumbnails
  useEffect(() => {
    if (!assetsReady) return;
    const eastRefImg = assets[VEYRATH_STRIP_KEY];
    const northRawImg = assets[VEYRATH_NORTH_STRIP_KEY];
    const result = createPaletteMatchedNorthStrip(eastRefImg, northRawImg);
    matchedNorthCanvasRef.current = result.canvas;

    const currentBestRawImg = assets[VEYRATH_CURRENT_BEST_RAW_KEY];
    const cleanedCurrentBest = currentBestRawImg
      ? cleanExteriorMagentaGlow(currentBestRawImg)
      : null;
    cleanedCurrentBestCanvasRef.current = cleanedCurrentBest?.canvas ?? null;

    const engine = engineRef.current;
    if (engine) {
      if (cleanedCurrentBest) {
        engine.setVeyrathCurrentBestAnchor(
          cleanedCurrentBest.anchorX,
          cleanedCurrentBest.anchorY,
        );
      }
      const preparedAssets: Record<string, SpriteImageSource | null> = {
        ...assets,
        [VEYRATH_NORTH_STRIP_KEY]:
          result.canvas ?? (assets[VEYRATH_NORTH_STRIP_KEY] ?? null),
        [VEYRATH_CURRENT_BEST_CLEAN_KEY]:
          cleanedCurrentBest?.canvas ??
          (assets[VEYRATH_CURRENT_BEST_RAW_KEY] ?? null),
      };
      setTerrainThumbnails(engine.prepareTerrainAssets(preparedAssets));
    }
  }, [assets, assetsReady]);

  // Cached runtime upper-bust portrait data-URL for Veyrath (reuses existing Veyrath poc glide)
  const veyrathPortraitUrl = useMemo(() => {
    if (!assetsReady) return null;
    return createVeyrathPortraitDataUrl(assets[VEYRATH_GLIDE_2X2_KEY] ?? null);
  }, [assets, assetsReady]);

  const activePointersRef = useRef<
    Map<number, {clientX: number; clientY: number; pointerType: string}>
  >(new Map());

  const dragStateRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    isDragging: boolean;
    suppressTap: boolean;
    pointerType: string;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    isDragging: false,
    suppressTap: false,
    pointerType: 'mouse',
  });

  const pinchStateRef = useRef<{
    active: boolean;
    pinchConsumed: boolean;
    suppressedUntil: number;
    pointerIds: [number, number] | null;
    startDist: number;
    startZoom: number;
    anchorWorldX: number;
    anchorWorldY: number;
  }>({
    active: false,
    pinchConsumed: false,
    suppressedUntil: 0,
    pointerIds: null,
    startDist: 0,
    startZoom: CAMERA_ZOOM_CONFIG.defaultZoom,
    anchorWorldX: 0,
    anchorWorldY: 0,
  });

  const isGameMenuOpenRef = useRef(isGameMenuOpen);
  isGameMenuOpenRef.current = isGameMenuOpen;
  const isHowToPlayOpenRef = useRef(isHowToPlayOpen);
  isHowToPlayOpenRef.current = isHowToPlayOpen;
  const assistOnRef = useRef(assistOn);
  assistOnRef.current = assistOn;
  const telemetrySigRef = useRef('');

  useEffect(() => {
    if (gameState.level !== prevLevelRef.current) {
      prevLevelRef.current = gameState.level;
      levelStartScoreRef.current = gameStateRef.current.score;
    }
  }, [gameState.level]);

  useEffect(() => {
    if (gameState.status === 'VICTORY') {
      runWonRef.current = true;
    }
  }, [gameState.status]);

  useEffect(() => {
    const canHandleBackKey =
      gameState.status !== 'START' || isGameMenuOpen || isHowToPlayOpen;
    (window as CustomWindow).canHandleBackKey = canHandleBackKey;
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: 'PLAYGROUND_CAN_HANDLE_BACK_KEY',
          value: canHandleBackKey,
        },
        '*',
      );
    }
  }, [gameState.status, isGameMenuOpen, isHowToPlayOpen]);

  // Signal Playground SDK once preview is ready
  const sdkStartedRef = useRef(false);
  useEffect(() => {
    if (
      isReady &&
      assetsReady &&
      !sdkStartedRef.current &&
      gameStateRef.current.status === 'PLAYING'
    ) {
      sdkStartedRef.current = true;
      sdk?.startGame();
    }
  }, [isReady, assetsReady, sdk]);

  const inputRef = useInput(canvasRef, true, {
    width: canvasWidth,
    height: canvasHeight,
  });

  // Centralized reset / run control
  const syncTelemetryNow = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const snap = engine.getTelemetry();
    telemetrySigRef.current = buildTelemetrySignature(snap);
    setTelemetry(snap);
  }, []);

  /**
   * Projects Veyrath's live canvas-space sprite bounding box into `<main>` CSS pixel
   * coordinates and updates the floating Combat Action HUD directly via `translate3d`
   * (zero React state churn). Automatically flips between Veyrath's right and left sides
   * with a 14px hysteresis deadband and clamps cleanly against safe areas, the right-side
   * Zoom/Rotate HUD stack, the top-left Terrain Height HUD, and the bottom Character Status HUD.
   */
  const positionFloatingCombatHud = useCallback(() => {
    const floatingEl = floatingHudRef.current;
    const mainEl = mainRef.current;
    const canvasEl = canvasRef.current;
    const engine = engineRef.current;
    if (!floatingEl || !mainEl || !canvasEl || !engine) return;

    const mainRect = mainEl.getBoundingClientRect();
    const canvasRect = canvasEl.getBoundingClientRect();
    const menuRect = floatingEl.getBoundingClientRect();
    if (
      mainRect.width <= 0 ||
      mainRect.height <= 0 ||
      canvasRect.width <= 0 ||
      canvasRect.height <= 0 ||
      menuRect.width <= 0 ||
      menuRect.height <= 0
    ) {
      return;
    }

    let safeTop = 0;
    let safeRight = 0;
    let safeBottom = 0;
    let safeLeft = 0;
    if (safeAreaProbeRef.current) {
      const cs = window.getComputedStyle(safeAreaProbeRef.current);
      safeTop = parseFloat(cs.paddingTop) || 0;
      safeRight = parseFloat(cs.paddingRight) || 0;
      safeBottom = parseFloat(cs.paddingBottom) || 0;
      safeLeft = parseFloat(cs.paddingLeft) || 0;
    }

    const relRect = (el: HTMLElement | null) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return null;
      return {
        left: r.left - mainRect.left,
        right: r.right - mainRect.left,
        top: r.top - mainRect.top,
        bottom: r.bottom - mainRect.top,
      };
    };

    const terrainRect = relRect(terrainHudRef.current);
    const cameraRect = relRect(cameraHudRef.current);
    const statusRect = relRect(statusHudRef.current);

    const bounds = engine.getVeyrathScreenBounds();
    const scaleX = canvasRect.width / canvasWidth;
    const scaleY = canvasRect.height / canvasHeight;
    const offX = canvasRect.left - mainRect.left;
    const offY = canvasRect.top - mainRect.top;

    const spriteLeft = offX + bounds.spriteLeft * scaleX;
    const spriteRight = offX + bounds.spriteRight * scaleX;
    const spriteTop = offY + bounds.spriteTop * scaleY;
    const spriteBottom = offY + bounds.spriteBottom * scaleY;
    const spriteMidY = spriteTop + (spriteBottom - spriteTop) * 0.48;

    const menuW = menuRect.width;
    const menuH = menuRect.height;
    const vw = mainRect.width;
    const vh = mainRect.height;

    const baseMinY = safeTop + 10;
    const baseMaxY = Math.max(baseMinY, vh - safeBottom - 10 - menuH);
    const tentativeY = Math.max(
      baseMinY,
      Math.min(baseMaxY, spriteMidY - menuH * 0.5),
    );

    const clearancePx = 32;
    const hysteresisPx = 14;
    const rightCandidateX = spriteRight + clearancePx;
    const leftCandidateX = spriteLeft - clearancePx - menuW;
    const leftLimit = safeLeft + 10;
    const baseRightLimit = vw - safeRight - 10;

    const overlapsCameraY =
      cameraRect !== null &&
      tentativeY < cameraRect.bottom + 8 &&
      tentativeY + menuH > cameraRect.top - 8;
    const effectiveRightLimit =
      overlapsCameraY && cameraRect !== null
        ? Math.min(baseRightLimit, cameraRect.left - 10)
        : baseRightLimit;

    // Flip side cleanly with 14px hysteresis deadband to eliminate boundary flicker
    if (floatingSideRef.current === 'right') {
      if (rightCandidateX + menuW > effectiveRightLimit) {
        const rightRoom = effectiveRightLimit - rightCandidateX;
        const leftRoom = spriteLeft - clearancePx - leftLimit;
        if (leftCandidateX >= leftLimit - 8 || leftRoom > rightRoom) {
          floatingSideRef.current = 'left';
        }
      }
    } else if (rightCandidateX + menuW <= effectiveRightLimit - hysteresisPx) {
      floatingSideRef.current = 'right';
    }

    const rawX =
      floatingSideRef.current === 'right' ? rightCandidateX : leftCandidateX;
    const maxAllowedX = Math.max(leftLimit, effectiveRightLimit - menuW);
    const clampedX = Math.max(leftLimit, Math.min(maxAllowedX, rawX));

    // Vertical clamping avoiding top-left Terrain Height HUD & bottom-left Character Status HUD
    let minY = baseMinY;
    let maxY = baseMaxY;
    if (
      terrainRect &&
      clampedX < terrainRect.right + 8 &&
      clampedX + menuW > terrainRect.left - 8
    ) {
      minY = Math.max(minY, terrainRect.bottom + 8);
    }
    if (
      statusRect &&
      clampedX < statusRect.right + 8 &&
      clampedX + menuW > statusRect.left - 8
    ) {
      maxY = Math.min(maxY, statusRect.top - 10 - menuH);
    }

    const desiredY = spriteMidY - menuH * 0.5;
    const clampedY =
      maxY >= minY
        ? Math.max(minY, Math.min(maxY, desiredY))
        : Math.max(baseMinY, Math.min(baseMaxY, maxY));

    floatingEl.style.transform = `translate3d(${Math.round(clampedX)}px, ${Math.round(clampedY)}px, 0)`;
  }, [canvasHeight, canvasWidth]);

  // Reset preferred right-side anchor whenever Veyrath returns to idle
  useEffect(() => {
    if (telemetry.interactionMode === 'idle') {
      floatingSideRef.current = 'right';
    }
  }, [telemetry.interactionMode]);

  // Immediately position floating Combat Action HUD on mount, mode transition, and viewport resize
  useLayoutEffect(() => {
    positionFloatingCombatHud();
  }, [
    positionFloatingCombatHud,
    telemetry.interactionMode,
    telemetry.hudSettled,
    telemetry.cameraRotationStep,
    telemetry.cameraZoom,
    telemetry.facing,
    telemetry.spriteMode,
    telemetry.battlefieldScalePreset,
    telemetry.extraCompactCharHeightPx,
    telemetry.extraCompactElevationStepPx,
    telemetry.extraCompactPresentationMode,
    telemetry.extraCompactCohesionFlags,
    telemetry.extraCompactFloorTextureMode,
    telemetry.extraCompactVeyrathVariant,
  ]);

  useEffect(() => {
    const onResize = () => positionFloatingCombatHud();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [positionFloatingCombatHud]);

  const startRun = useCallback(
    (level: number, score: number) => {
      levelStartScoreRef.current = score;
      prevLevelRef.current = level;
      runWonRef.current = false;
      setIsGameMenuOpen(false);
      setIsHowToPlayOpen(false);
      engineRef.current?.resetBattlefield();
      syncTelemetryNow();
      setGameState((prev) => ({
        ...prev,
        status: 'PLAYING',
        level,
        score,
      }));
      if (sdk) {
        sdkStartedRef.current = true;
        sdk.startGame();
      }
    },
    [sdk, syncTelemetryNow],
  );

  const initGame = useCallback(() => {
    if (persistenceEnabled && !runWonRef.current) {
      startRun(gameStateRef.current.level, levelStartScoreRef.current);
    } else {
      startRun(1, 0);
    }
  }, [startRun, persistenceEnabled]);

  const resetGame = useCallback(() => {
    startRun(1, 0);
  }, [startRun]);

  usePlaygroundGameLifecycle(gameState, sdk);

  // Auto-start when ?autoplay is present
  const hasAutoplayed = useRef(false);
  useEffect(() => {
    if (
      !hasAutoplayed.current &&
      new URLSearchParams(window.location.search).has('autoplay')
    ) {
      hasAutoplayed.current = true;
      initGame();
    }
  }, [initGame]);

  // Battlefield & camera control handlers
  const handleSelectExtraCompactPresentationMode = useCallback(
    (mode: ExtraCompactPresentationMode) => {
      const engine = engineRef.current;
      if (!engine) return;
      const applied = engine.setExtraCompactPresentationMode(mode);
      if (applied) {
        gameAudio.playCrispClick();
        syncTelemetryNow();
      }
    },
    [syncTelemetryNow],
  );

  const handleSteelBlueFloorLayoutModeChange = useCallback(
    (mode: SteelBlueFloorLayoutMode) => {
      const engine = engineRef.current;
      if (!engine) return;
      const applied = engine.setSteelBlueFloorLayoutMode(mode);
      if (applied) {
        gameAudio.playCrispClick();
        syncTelemetryNow();
      }
    },
    [syncTelemetryNow],
  );

  const handleFloorCompareChange = useCallback(
    (mode: ExtraCompactFloorTextureMode) => {
      const engine = engineRef.current;
      if (!engine) return;
      const applied = engine.setExtraCompactFloorTextureMode(mode);
      if (applied) {
        gameAudio.playCrispClick();
        syncTelemetryNow();
      }
    },
    [syncTelemetryNow],
  );

  const handleLightingPreviewModeChange = useCallback(
    (mode: LightingPreviewMode) => {
      const engine = engineRef.current;
      if (!engine) return;
      const applied = engine.setLightingPreviewMode(mode);
      if (applied) {
        gameAudio.playCrispClick();
        syncTelemetryNow();
      }
    },
    [syncTelemetryNow],
  );

  const handleShadowStrengthModeChange = useCallback(
    (mode: ShadowStrengthMode) => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.setShadowStrengthMode(mode);
      gameAudio.playCrispClick();
      syncTelemetryNow();
    },
    [syncTelemetryNow],
  );

  const handleShadowDirectionModeChange = useCallback(
    (mode: ShadowDirectionMode) => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.setShadowDirectionMode(mode);
      gameAudio.playCrispClick();
      syncTelemetryNow();
    },
    [syncTelemetryNow],
  );

  const handleCharacterLightingChange = useCallback(
    (enabled: boolean) => {
      const engine = engineRef.current;
      if (!engine) return;
      const applied = engine.setCharacterLightingEnabled(enabled);
      if (applied) {
        gameAudio.playCrispClick();
        syncTelemetryNow();
      }
    },
    [syncTelemetryNow],
  );

  const handleLocalLightOcclusionChange = useCallback(
    (enabled: boolean) => {
      const engine = engineRef.current;
      if (!engine) return;
      const applied = engine.setLocalLightOcclusionEnabled(enabled);
      if (applied) {
        gameAudio.playCrispClick();
        syncTelemetryNow();
      }
    },
    [syncTelemetryNow],
  );

  const handlePropsPreviewChange = useCallback(
    (enabled: boolean) => {
      const engine = engineRef.current;
      if (!engine) return;
      const applied = engine.setPropsPreviewEnabled(enabled);
      if (applied) {
        gameAudio.playCrispClick();
        syncTelemetryNow();
      }
    },
    [syncTelemetryNow],
  );

  const handleAtmospherePreviewChange = useCallback(
    (enabled: boolean) => {
      const engine = engineRef.current;
      if (!engine) return;
      const applied = engine.setAtmospherePreviewEnabled(enabled);
      if (applied) {
        gameAudio.playCrispClick();
        syncTelemetryNow();
      }
    },
    [syncTelemetryNow],
  );

  const handleEdgeLightPreviewChange = useCallback(
    (enabled: boolean) => {
      const engine = engineRef.current;
      if (!engine) return;
      const applied = engine.setEdgeLightPreviewEnabled(enabled);
      if (applied) {
        gameAudio.playCrispClick();
        syncTelemetryNow();
      }
    },
    [syncTelemetryNow],
  );

  const handleOverheadRayPreviewChange = useCallback(
    (enabled: boolean) => {
      const engine = engineRef.current;
      if (!engine) return;
      const applied = engine.setOverheadRayPreviewEnabled(enabled);
      if (applied) {
        gameAudio.playCrispClick();
        syncTelemetryNow();
      }
    },
    [syncTelemetryNow],
  );

  const handleToggleAnchorGuide = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const next = !engine.getShowAnchorGuide();
    engine.setShowAnchorGuide(next);
    setShowAnchorGuide(next);
    gameAudio.playCrispClick();
  }, []);

  const handleRecenterCamera = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.getIsCameraLocked()) return;
    engine.recenterCamera();
    gameAudio.playCrispClick();
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  const handleZoomIn = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.getIsCameraLocked()) return;
    engine.stepZoomBy(getConfig('cameraZoomStep'));
    gameAudio.playCrispClick();
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  const handleZoomOut = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.getIsCameraLocked()) return;
    engine.stepZoomBy(-getConfig('cameraZoomStep'));
    gameAudio.playCrispClick();
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  const handleResetZoom = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.getIsCameraLocked()) return;
    engine.resetZoomAndRecenter();
    gameAudio.playConfirmSelect();
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  const handleRotateCounterClockwise = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.getIsCameraLocked()) return;
    engine.rotateCameraCounterClockwise();
    gameAudio.playCrispClick();
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  const handleRotateClockwise = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.getIsCameraLocked()) return;
    engine.rotateCameraClockwise();
    gameAudio.playCrispClick();
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  const handleResetRotation = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.getIsCameraLocked()) return;
    const wasRotated = engine.getCameraRotationStep() !== 0;
    engine.resetCameraRotation();
    if (wasRotated) {
      gameAudio.playConfirmSelect();
    } else {
      gameAudio.playCrispClick();
    }
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  // Unified bottom-left status HUD close handler (handles both Veyrath deselect & terrain inspection)
  const handleCloseStatusHud = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.getInteractionMode() !== 'idle') {
      engine.deselectVeyrath();
    } else {
      engine.clearInspectedTarget();
    }
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  const handleActionWait = useCallback(() => {
    engineRef.current?.enterWaitMode();
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  const handleActionMove = useCallback(() => {
    engineRef.current?.enterMoveMode();
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  const handleActionAttack = useCallback(() => {
    engineRef.current?.enterAttackMode();
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  const handleActionAbilities = useCallback(() => {
    engineRef.current?.enterAbilityMenu();
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  const handleActionItems = useCallback(() => {
    engineRef.current?.enterItemMenu();
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  const handleSelectAbility = useCallback(
    (abilityId: VeyrathAbilityId) => {
      engineRef.current?.selectAbility(abilityId);
      syncTelemetryNow();
    },
    [syncTelemetryNow],
  );

  const handleSelectFacing = useCallback(
    (facing: IsoFacing) => {
      engineRef.current?.setPreviewFacing(facing);
      syncTelemetryNow();
    },
    [syncTelemetryNow],
  );

  const handleConfirmWait = useCallback(() => {
    engineRef.current?.confirmWait();
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  const handleCancelAction = useCallback(() => {
    engineRef.current?.cancelCurrentAction();
    syncTelemetryNow();
  }, [syncTelemetryNow]);

  const handleQuitToMenu = useCallback(() => {
    setIsHowToPlayOpen(false);
    setIsGameMenuOpen(false);
    setGameState((prev) => ({...prev, status: 'START'}));
  }, []);

  // Keyboard shortcuts: Escape toggles Game Menu; Q/E/N rotate camera; −/+/0 zoom camera; C recenters; G toggles anchor guide
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;

      if (e.key === 'Escape' || e.code === 'Escape') {
        e.preventDefault();
        if (isHowToPlayOpenRef.current) {
          setIsHowToPlayOpen(false);
          return;
        }
        if (isGameMenuOpenRef.current) {
          setIsGameMenuOpen(false);
          return;
        }
        if (gameStateRef.current.status === 'START') {
          exitChat({}).catch(() => {});
          return;
        }
        if (gameStateRef.current.status === 'PLAYING') {
          const engine = engineRef.current;
          if (engine && engine.getInteractionMode() !== 'idle') {
            engine.cancelCurrentAction();
            syncTelemetryNow();
            return;
          }
          if (engine && engine.clearInspectedTarget()) {
            syncTelemetryNow();
            return;
          }
          setIsGameMenuOpen(true);
        }
        return;
      }

      if (
        gameStateRef.current.status !== 'PLAYING' ||
        isGameMenuOpenRef.current ||
        isHowToPlayOpenRef.current
      ) {
        return;
      }

      if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        handleToggleAnchorGuide();
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        handleRecenterCamera();
      } else if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') {
        e.preventDefault();
        handleZoomIn();
      } else if (
        e.key === '-' ||
        e.key === '_' ||
        e.code === 'NumpadSubtract'
      ) {
        e.preventDefault();
        handleZoomOut();
      } else if (e.key === '0' || e.code === 'Numpad0') {
        e.preventDefault();
        handleResetZoom();
      } else if (e.key === 'q' || e.key === 'Q') {
        e.preventDefault();
        handleRotateCounterClockwise();
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        handleRotateClockwise();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        handleResetRotation();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    exitChat,
    handleRecenterCamera,
    handleResetRotation,
    handleResetZoom,
    handleRotateClockwise,
    handleRotateCounterClockwise,
    handleToggleAnchorGuide,
    handleZoomIn,
    handleZoomOut,
    syncTelemetryNow,
  ]);

  // Direct canvas pointer coordinate mapping (1:1 logical coordinate parity)
  const mapClientToCanvas = useCallback(
    (clientX: number, clientY: number): {x: number; y: number} | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      return {
        x: ((clientX - rect.left) / rect.width) * canvasWidth,
        y: ((clientY - rect.top) / rect.height) * canvasHeight,
      };
    },
    [canvasWidth, canvasHeight],
  );

  const clearAllCanvasGestures = useCallback(() => {
    activePointersRef.current.clear();
    dragStateRef.current = {
      pointerId: null,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      isDragging: false,
      suppressTap: false,
      pointerType: 'mouse',
    };
    pinchStateRef.current.active = false;
    pinchStateRef.current.pinchConsumed = false;
    pinchStateRef.current.pointerIds = null;
    engineRef.current?.endPinchZoom();
    setIsDraggingPan(false);
  }, []);

  // Reset active multi-touch / drag pointers cleanly on blur, hide, or modal open
  useEffect(() => {
    if (isGameMenuOpen || isHowToPlayOpen || gameState.status !== 'PLAYING') {
      clearAllCanvasGestures();
    }
  }, [clearAllCanvasGestures, gameState.status, isGameMenuOpen, isHowToPlayOpen]);

  useEffect(() => {
    const onBlur = () => clearAllCanvasGestures();
    const onVis = () => {
      if (document.hidden) clearAllCanvasGestures();
    };
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [clearAllCanvasGestures]);

  // Native non-passive touch guard (prevents Android Chrome / WebView from hijacking
  // two-finger pinch to browser-zoom the page) + desktop cursor-anchored mouse wheel zoom
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onMultiTouchGuard = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        e.preventDefault();
      }
    };

    const onWheelZoom = (e: WheelEvent) => {
      if (
        gameStateRef.current.status !== 'PLAYING' ||
        isGameMenuOpenRef.current ||
        isHowToPlayOpenRef.current
      ) {
        return;
      }
      e.preventDefault();
      if (Math.abs(e.deltaY) < 0.01) return;
      const pt = mapClientToCanvas(e.clientX, e.clientY);
      if (!pt || !engineRef.current || engineRef.current.getIsCameraLocked()) {
        return;
      }
      const dir: 1 | -1 = e.deltaY < 0 ? 1 : -1;
      engineRef.current.zoomByWheel(dir, pt.x, pt.y);
      syncTelemetryNow();
    };

    canvas.addEventListener('touchstart', onMultiTouchGuard, {passive: false});
    canvas.addEventListener('touchmove', onMultiTouchGuard, {passive: false});
    canvas.addEventListener('wheel', onWheelZoom, {passive: false});

    return () => {
      canvas.removeEventListener('touchstart', onMultiTouchGuard);
      canvas.removeEventListener('touchmove', onMultiTouchGuard);
      canvas.removeEventListener('wheel', onWheelZoom);
    };
  }, [assetsReady, mapClientToCanvas, syncTelemetryNow]);

  const startPinchFromActivePointers = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.getIsCameraLocked()) return false;
    const entries = Array.from(activePointersRef.current.entries());
    if (entries.length < 2) return false;

    const [[idA, ptA], [idB, ptB]] = entries;
    const midCanvas = mapClientToCanvas(
      (ptA.clientX + ptB.clientX) * 0.5,
      (ptA.clientY + ptB.clientY) * 0.5,
    );
    if (!midCanvas) return false;

    // Immediately cancel any pending single-finger tap or drag-pan
    dragStateRef.current.pointerId = null;
    dragStateRef.current.isDragging = false;
    dragStateRef.current.suppressTap = true;
    setIsDraggingPan(false);
    engine.clearHover();

    const dist = Math.hypot(
      ptB.clientX - ptA.clientX,
      ptB.clientY - ptA.clientY,
    );
    const {startZoom, anchorWorld} = engine.beginPinchZoom(
      midCanvas.x,
      midCanvas.y,
    );

    pinchStateRef.current = {
      active: true,
      pinchConsumed: true,
      suppressedUntil: performance.now() + 180,
      pointerIds: [idA, idB],
      startDist: Math.max(12, dist),
      startZoom,
      anchorWorldX: anchorWorld.x,
      anchorWorldY: anchorWorld.y,
    };
    return true;
  }, [mapClientToCanvas]);

  const handleCanvasPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (
        gameStateRef.current.status !== 'PLAYING' ||
        isGameMenuOpenRef.current ||
        isHowToPlayOpenRef.current
      ) {
        return;
      }
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const pt = mapClientToCanvas(e.clientX, e.clientY);
      if (!pt) return;

      if (e.currentTarget.isConnected) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore InvalidStateError on synthetic/stale pointer IDs
        }
      }

      activePointersRef.current.set(e.pointerId, {
        clientX: e.clientX,
        clientY: e.clientY,
        pointerType: e.pointerType,
      });

      if (activePointersRef.current.size >= 2) {
        if (engineRef.current?.getIsCameraLocked()) {
          dragStateRef.current.suppressTap = true;
          return;
        }
        if (!pinchStateRef.current.active) {
          startPinchFromActivePointers();
        }
        return;
      }

      // Single pointer down: begin tap/pan candidate (suppress tap if still in post-pinch window)
      const inPostPinchWindow =
        performance.now() < pinchStateRef.current.suppressedUntil;
      dragStateRef.current = {
        pointerId: e.pointerId,
        startX: pt.x,
        startY: pt.y,
        lastX: pt.x,
        lastY: pt.y,
        isDragging: false,
        suppressTap: inPostPinchWindow,
        pointerType: e.pointerType,
      };
    },
    [mapClientToCanvas, startPinchFromActivePointers],
  );

  const handleCanvasPointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const engine = engineRef.current;
      if (!engine) return;

      const tracked = activePointersRef.current.get(e.pointerId);
      if (tracked) {
        tracked.clientX = e.clientX;
        tracked.clientY = e.clientY;
      }

      // Active two-finger midpoint-anchored pinch-to-zoom
      const pinch = pinchStateRef.current;
      if (pinch.active && pinch.pointerIds) {
        const [idA, idB] = pinch.pointerIds;
        const ptA = activePointersRef.current.get(idA);
        const ptB = activePointersRef.current.get(idB);
        if (!ptA || !ptB) return;

        const curDist = Math.hypot(
          ptB.clientX - ptA.clientX,
          ptB.clientY - ptA.clientY,
        );
        const midCanvas = mapClientToCanvas(
          (ptA.clientX + ptB.clientX) * 0.5,
          (ptA.clientY + ptB.clientY) * 0.5,
        );
        if (!midCanvas) return;

        if (pinch.startDist < 12 && curDist >= 12) {
          pinch.startDist = curDist;
          pinch.startZoom = engine.getCameraZoom();
          const reanchor = engine.screenToWorld(midCanvas.x, midCanvas.y);
          pinch.anchorWorldX = reanchor.x;
          pinch.anchorWorldY = reanchor.y;
        }

        const scaleRatio = curDist / Math.max(12, pinch.startDist);
        const nextZoom = pinch.startZoom * scaleRatio;
        engine.applyPinchZoom(
          nextZoom,
          pinch.anchorWorldX,
          pinch.anchorWorldY,
          midCanvas.x,
          midCanvas.y,
        );
        pinch.suppressedUntil = performance.now() + 180;
        syncTelemetryNow();
        return;
      }

      const pt = mapClientToCanvas(e.clientX, e.clientY);
      if (!pt) return;

      const drag = dragStateRef.current;
      if (drag.pointerId === e.pointerId) {
        const isTouch =
          drag.pointerType === 'touch' ||
          drag.pointerType === 'pen' ||
          touchRef.current.usingTouch;
        const dragThreshold = isTouch ? 14 : 8;
        if (
          !drag.isDragging &&
          Math.hypot(pt.x - drag.startX, pt.y - drag.startY) >= dragThreshold
        ) {
          drag.isDragging = true;
          if (!engine.getIsCameraLocked()) {
            setIsDraggingPan(true);
          }
          engine.clearHover();
        }
        if (drag.isDragging) {
          const dx = pt.x - drag.lastX;
          const dy = pt.y - drag.lastY;
          drag.lastX = pt.x;
          drag.lastY = pt.y;
          if (!engine.getIsCameraLocked()) {
            engine.panByScreenDelta(dx, dy);
            syncTelemetryNow();
          }
          return;
        }
      }

      if (e.pointerType === 'touch') return;
      engine.setHoveredScreenPos(pt.x, pt.y);
    },
    [mapClientToCanvas, syncTelemetryNow],
  );

  const releaseCanvasPointer = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>, allowTap: boolean) => {
      const pointers = activePointersRef.current;
      const hadPointer = pointers.delete(e.pointerId);

      try {
        if (
          typeof e.currentTarget.releasePointerCapture === 'function' &&
          e.currentTarget.hasPointerCapture(e.pointerId)
        ) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore when capture already released
      }

      if (!hadPointer && dragStateRef.current.pointerId !== e.pointerId) {
        return;
      }

      const pinch = pinchStateRef.current;
      const engine = engineRef.current;

      // Handle pointer release during or exiting a two-finger pinch
      if (pinch.active || pinch.pinchConsumed) {
        if (pointers.size >= 2) {
          // If one of the pinch pair lifted while 2+ fingers still remain, cleanly re-seed pinch
          if (
            pinch.pointerIds &&
            (pinch.pointerIds[0] === e.pointerId ||
              pinch.pointerIds[1] === e.pointerId)
          ) {
            startPinchFromActivePointers();
          }
          return;
        }

        if (pinch.active) {
          pinch.active = false;
          pinch.pointerIds = null;
          pinch.suppressedUntil = performance.now() + 180;
          engine?.endPinchZoom();
        }

        if (pointers.size === 1) {
          // Cleanly re-anchor remaining single finger so uneven finger lift causes
          // zero camera jump and NEVER triggers tile selection or movement
          const [[remId, remPt]] = Array.from(pointers.entries());
          const remCanvas = mapClientToCanvas(remPt.clientX, remPt.clientY);
          if (remCanvas) {
            dragStateRef.current = {
              pointerId: remId,
              startX: remCanvas.x,
              startY: remCanvas.y,
              lastX: remCanvas.x,
              lastY: remCanvas.y,
              isDragging: false,
              suppressTap: true,
              pointerType: remPt.pointerType,
            };
          }
          setIsDraggingPan(false);
          return;
        }

        // All fingers lifted after a pinch: clear state and enforce short post-pinch tap suppression
        pinch.pinchConsumed = false;
        pinch.suppressedUntil = Math.max(
          pinch.suppressedUntil,
          performance.now() + 160,
        );
        dragStateRef.current.pointerId = null;
        dragStateRef.current.isDragging = false;
        dragStateRef.current.suppressTap = false;
        setIsDraggingPan(false);
        return;
      }

      // Standard single-pointer release
      const drag = dragStateRef.current;
      if (drag.pointerId !== e.pointerId) return;

      const wasDragging = drag.isDragging;
      const tapSuppressed =
        drag.suppressTap || performance.now() < pinch.suppressedUntil;
      const wasTouch =
        drag.pointerType === 'touch' ||
        drag.pointerType === 'pen' ||
        touchRef.current.usingTouch;

      drag.pointerId = null;
      drag.isDragging = false;
      drag.suppressTap = false;
      setIsDraggingPan(false);

      if (!allowTap || wasDragging || tapSuppressed) return;
      if (
        gameStateRef.current.status !== 'PLAYING' ||
        isGameMenuOpenRef.current ||
        isHowToPlayOpenRef.current
      ) {
        return;
      }

      const pt = mapClientToCanvas(e.clientX, e.clientY);
      if (!pt || !engine) return;
      if (engine.handleCanvasTap(pt.x, pt.y, wasTouch)) {
        syncTelemetryNow();
      }
    },
    [mapClientToCanvas, startPinchFromActivePointers, syncTelemetryNow],
  );

  const handleCanvasPointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      releaseCanvasPointer(e, true);
    },
    [releaseCanvasPointer],
  );

  const handleCanvasPointerCancel = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      releaseCanvasPointer(e, false);
    },
    [releaseCanvasPointer],
  );

  const handleCanvasPointerLeave = useCallback(() => {
    engineRef.current?.clearHover();
  }, []);

  // --- Core Update & Render Functions (called via refs in fixed-step loop) ---
  const update = (deltaTime: number) => {
    void inputRef.current;
    if (
      gameStateRef.current.status !== 'PLAYING' ||
      isGameMenuOpenRef.current ||
      isHowToPlayOpenRef.current
    ) {
      return;
    }

    const engine = engineRef.current;
    if (!engine) return;

    // Optional Assist mode slows cadence by 25% for close frame-by-frame inspection
    const effectiveDt = assistOnRef.current ? deltaTime * 0.75 : deltaTime;
    engine.update(effectiveDt);

    const snap = engine.getTelemetry();
    const sig = buildTelemetrySignature(snap);
    if (sig !== telemetrySigRef.current) {
      telemetrySigRef.current = sig;
      setTelemetry(snap);
    }
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    prepareCanvas(ctx, canvasWidth, canvasHeight);
    const engine = engineRef.current;
    if (!engine) return;
    const matchedNorth = matchedNorthCanvasRef.current;
    const cleanedCurrentBest = cleanedCurrentBestCanvasRef.current;
    const renderAssets: Record<string, SpriteImageSource | null> = {
      ...assets,
      [VEYRATH_NORTH_STRIP_KEY]:
        matchedNorth ?? (assets[VEYRATH_NORTH_STRIP_KEY] ?? null),
      [VEYRATH_CURRENT_BEST_CLEAN_KEY]:
        cleanedCurrentBest ?? (assets[VEYRATH_CURRENT_BEST_RAW_KEY] ?? null),
    };
    engine.draw(ctx, renderAssets);
  };

  const updateRef = useRef(update);
  const drawRef = useRef(draw);
  updateRef.current = update;
  drawRef.current = draw;

  const drawCanvasFrame = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) drawRef.current(ctx);
    positionFloatingCombatHud();
  }, [positionFloatingCombatHud]);

  useEffect(() => {
    if (!isPageVisible || !assetsReady) return;

    stepperRef.current = createFixedStepper(
      getConfig('stepMs'),
      getConfig('maxSubSteps'),
    );
    let raf = 0;
    const loop = (time: number) => {
      stepperRef.current?.(time, (dt) => updateRef.current(dt));
      drawCanvasFrame();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [assetsReady, drawCanvasFrame, isPageVisible]);

  const isMusicPlaying =
    gameState.status === 'PLAYING' && !isGameMenuOpen && !isHowToPlayOpen;
  const veyrathHeightPx = telemetry.characterHeightPx;
  const zoomPercent = Math.round(telemetry.cameraZoom * 100);
  const isAtMinZoom = telemetry.targetZoom <= telemetry.minZoom + 0.005;
  const isAtMaxZoom = telemetry.targetZoom >= telemetry.maxZoom - 0.005;
  const isZoomModified =
    Math.abs(telemetry.cameraZoom - telemetry.defaultZoom) >= 0.015 ||
    telemetry.isManuallyPanned;
  const isCameraLocked = telemetry.isCameraLocked;

  // Live authoritative active unit HUD target derived strictly from IsoPreviewEngine's
  // Tier 1.1–1.3 `UnitRegistry` whenever `unitStateRevision` or `activeCharacterId` changes.
  const activeUnitStatusTarget = useMemo<StatusHudTarget | null>(() => {
    if (!assetsReady || gameState.status !== 'PLAYING') return null;
    const engine = engineRef.current;
    if (!engine) return null;
    return mapUnitStateToStatusHudTarget(
      engine.getActiveUnitState(),
      veyrathPortraitUrl,
    );
  }, [
    assetsReady,
    gameState.status,
    telemetry.unitStateRevision,
    telemetry.activeCharacterId,
    veyrathPortraitUrl,
  ]);

  // Unified bottom-left Status HUD target:
  // - Priority 1: Active selected unit (Veyrath) once initial camera centering has settled.
  // - Priority 2: Passive battlefield terrain/cliff inspection while idle (camera unlocked).
  const statusHudTarget = useMemo<StatusHudTarget | null>(() => {
    if (!assetsReady || gameState.status !== 'PLAYING') return null;

    if (telemetry.isSelected && telemetry.hudSettled) {
      return activeUnitStatusTarget;
    }

    if (telemetry.interactionMode === 'idle' && telemetry.inspectedTarget) {
      const inspected = telemetry.inspectedTarget;
      return {
        kind: 'terrain',
        thumbnailUrl: terrainThumbnails[inspected.textureKey] ?? null,
        name: inspected.label,
        elevationLabel: inspected.elevationLabel,
      };
    }

    return null;
  }, [
    assetsReady,
    gameState.status,
    telemetry.isSelected,
    telemetry.hudSettled,
    telemetry.interactionMode,
    telemetry.inspectedTarget,
    activeUnitStatusTarget,
    terrainThumbnails,
  ]);

  const isGlideMode = telemetry.spriteMode === 'glide_2x2';
  const isCompactMode = telemetry.spriteMode === 'compact_static';

  return (
    <div
      className="fixed inset-0 w-screen h-screen overflow-hidden touch-none flex flex-col bg-[#060a0f] text-[#e2f3ef] select-none"
      style={{fontFamily: "'IBM Plex Mono', monospace"}}>
      {!assetsReady && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#060a0f] text-[#36e6c2] gap-3">
          <Sparkles size={28} className="animate-pulse" />
          <div
            className="text-sm tracking-widest uppercase"
            style={{fontFamily: "'Silkscreen', monospace"}}>
            Awakening Veyrath...
          </div>
        </div>
      )}

      <BackgroundMusic
        url={BACKGROUND_MUSIC_URL}
        isPlaying={isMusicPlaying}
        isMuted={isMusicMuted}
      />

      {/* Sleek Top HUD Header (single row on desktop & 360px portrait, safe-area aware, Menu reserved top-right) */}
      <header
        className="w-full max-w-full overflow-x-hidden flex flex-wrap items-center justify-between gap-x-1.5 sm:gap-x-2 gap-y-1 pb-1 bg-[#091017]/95 border-b border-[#36e6c2]/20 shrink-0 z-20"
        style={{
          paddingTop: 'max(4px, env(safe-area-inset-top, 0px))',
          paddingLeft: 'max(8px, env(safe-area-inset-left, 0px))',
          paddingRight: 'max(8px, env(safe-area-inset-right, 0px))',
        }}>
        <div className="flex flex-1 flex-wrap items-center gap-1.5 min-w-0">
          <div
            className="px-1.5 sm:px-2 py-0.5 rounded bg-[#101c25] border border-[#d4a259]/45 text-[10px] sm:text-xs font-bold tracking-wide text-[#e2f3ef] whitespace-nowrap"
            style={{fontFamily: "'Silkscreen', monospace"}}>
            CORTEX SPIRE
          </div>

          <div className="px-1.5 py-0.5 rounded bg-[#0e1820] border border-[#36e6c2]/25 text-[10px] sm:text-xs text-[#9ec6cc] tabular-nums whitespace-nowrap">
            {formatFacingBadge(telemetry.facing, telemetry.screenFacingArrow)} · (
            {telemetry.col},{telemetry.row}) · H{telemetry.terrainHeightLabel}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            gameAudio.playCrispClick();
            setIsGameMenuOpen(true);
          }}
          aria-label="Open Game Menu"
          className="shrink-0 flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] px-2.5 sm:px-3 py-1 rounded-md border border-[#d4a259]/55 bg-[#121d26] hover:bg-[#1a2b36] active:bg-[#203642] text-[#e2f3ef] text-xs font-semibold transition-colors">
          <Menu size={15} className="text-[#d4a259] shrink-0" />
          <span className="max-[359px]:hidden">Menu</span>
        </button>
      </header>

      {/* Slim Extra Compact preview bar (Presentation, Lighting, conditional Char Light, Floor Layout) */}
      {assetsReady &&
        gameState.status === 'PLAYING' &&
        telemetry.battlefieldScalePreset === 'extra_compact_112' && (
          <div
            role="region"
            aria-label="Extra Compact Preview Controls"
            data-testid="extra-compact-comparison-bar"
            className="w-full max-w-full overflow-x-hidden flex flex-wrap items-center justify-center gap-x-2 gap-y-1 py-1 bg-[#080f16]/95 border-b border-[#d4a259]/25 shrink-0 z-20"
            style={{
              paddingLeft: 'max(8px, env(safe-area-inset-left, 0px))',
              paddingRight: 'max(8px, env(safe-area-inset-right, 0px))',
            }}>
            <div
              role="group"
              aria-label="Extra Compact Presentation Mode"
              onPointerDown={(e) => e.stopPropagation()}
              className="pointer-events-auto inline-flex flex-wrap items-center gap-0.5 rounded-md border border-[#36e6c2]/40 bg-[#0b151d] p-0.5 min-w-0 shrink-0">
              <button
                type="button"
                onClick={() =>
                  handleSelectExtraCompactPresentationMode('baseline')
                }
                aria-pressed={
                  telemetry.extraCompactPresentationMode === 'baseline'
                }
                aria-label="Baseline Extra Compact presentation"
                title="Baseline Extra Compact presentation"
                data-testid="extra-compact-mode-baseline"
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  telemetry.extraCompactPresentationMode === 'baseline'
                    ? 'bg-[#36e6c2] text-[#061015]'
                    : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                }`}>
                Base
              </button>
              <button
                type="button"
                onClick={() =>
                  handleSelectExtraCompactPresentationMode('cohesion')
                }
                aria-pressed={
                  telemetry.extraCompactPresentationMode === 'cohesion'
                }
                aria-label="Cohesion presentation comparison"
                title="Cohesion presentation comparison"
                data-testid="extra-compact-mode-cohesion"
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  telemetry.extraCompactPresentationMode === 'cohesion'
                    ? 'bg-[#d4a259] text-[#0a0f14]'
                    : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                }`}>
                Cohesion
              </button>
            </div>

            <div
              role="group"
              aria-label="Environment Lighting Mode"
              onPointerDown={(e) => e.stopPropagation()}
              data-testid="environment-lighting-group"
              className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-0.5 rounded-md border border-[#36e6c2]/40 bg-[#0b151d] p-0.5 min-w-0 max-w-full shrink-0">
              <span className="px-1 text-[10px] font-semibold tracking-wide text-[#9ec6cc] whitespace-nowrap">
                Lighting:
              </span>
              {LIGHTING_PREVIEW_MODE_OPTIONS.map((opt) => {
                const isActive = telemetry.lightingPreviewMode === opt.mode;
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    onClick={() => handleLightingPreviewModeChange(opt.mode)}
                    aria-pressed={isActive}
                    aria-label={opt.title}
                    title={opt.title}
                    data-testid={`environment-lighting-${opt.mode}`}
                    className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? opt.mode === 'off'
                          ? 'bg-[#36e6c2] text-[#061015]'
                          : opt.mode === 'cavern'
                            ? 'bg-[#d4a259] text-[#0a0f14]'
                            : 'bg-[#58c0d0] text-[#061015]'
                        : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                    }`}>
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Shadow Strength Experiment"
              onPointerDown={(e) => e.stopPropagation()}
              data-testid="shadow-strength-group"
              className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-0.5 rounded-md border border-[#36e6c2]/40 bg-[#0b151d] p-0.5 min-w-0 max-w-full shrink-0">
              <span className="px-1 text-[10px] font-semibold tracking-wide text-[#9ec6cc] whitespace-nowrap">
                Shadow Strength:
              </span>
              <button
                type="button"
                onClick={() => handleShadowStrengthModeChange('original')}
                aria-pressed={telemetry.shadowStrengthMode === 'original'}
                aria-label="Shadow Strength Original — baseline terrain and pillar shadow intensity"
                title="Shadow Strength Original — exact current baseline terrain and pillar shadow intensity"
                data-testid="shadow-strength-original"
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  telemetry.shadowStrengthMode === 'original'
                    ? 'bg-[#36e6c2] text-[#061015]'
                    : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                }`}>
                Original
              </button>
              <button
                type="button"
                onClick={() => handleShadowStrengthModeChange('boost_40')}
                aria-pressed={telemetry.shadowStrengthMode === 'boost_40'}
                aria-label="Shadow Strength +40% — scales terrain and pillar shadows by 1.4x with clean caps"
                title="Shadow Strength +40% — scales directional cliff, pillar cast, overhang lip, contact AO, shaded right cliff face, terrace AO, and floor bevel shadows by 1.4x"
                data-testid="shadow-strength-boost-40"
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  telemetry.shadowStrengthMode === 'boost_40'
                    ? 'bg-[#d4a259] text-[#0a0f14]'
                    : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                }`}>
                +40%
              </button>
            </div>

            <div
              role="group"
              aria-label="Shadow Direction Consistency Experiment"
              onPointerDown={(e) => e.stopPropagation()}
              data-testid="shadow-direction-group"
              className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-0.5 rounded-md border border-[#36e6c2]/40 bg-[#0b151d] p-0.5 min-w-0 max-w-full shrink-0">
              <span className="px-1 text-[10px] font-semibold tracking-wide text-[#9ec6cc] whitespace-nowrap">
                Shadow Direction:
              </span>
              <button
                type="button"
                onClick={() => handleShadowDirectionModeChange('original')}
                aria-pressed={telemetry.shadowDirectionMode === 'original'}
                aria-label="Shadow Direction Original — legacy screen-space directional shadows and cliff shading"
                title="Shadow Direction Original — screen-space directional cliff shadows, pillar shadows, and cliff-face shading (unchanged baseline)"
                data-testid="shadow-direction-original"
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  telemetry.shadowDirectionMode === 'original'
                    ? 'bg-[#36e6c2] text-[#061015]'
                    : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                }`}>
                Original
              </button>
              <button
                type="button"
                onClick={() => handleShadowDirectionModeChange('world_space')}
                aria-pressed={telemetry.shadowDirectionMode === 'world_space'}
                aria-label="Shadow Direction World-Space — fixed world-space directional shadows and cliff shading across all camera rotations"
                title="Shadow Direction World-Space — fixes directional cliff-step shadows, blocking-pillar cast shadows, and cliff-face shading in world space across all 4 camera rotations and smooth orbit transitions"
                data-testid="shadow-direction-world-space"
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  telemetry.shadowDirectionMode === 'world_space'
                    ? 'bg-[#d4a259] text-[#0a0f14]'
                    : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                }`}>
                World-Space
              </button>
            </div>

            {telemetry.lightingPreviewMode === 'cavern_light' && (
              <>
                <div
                  role="group"
                  aria-label="Character Environmental Lighting"
                  onPointerDown={(e) => e.stopPropagation()}
                  data-testid="character-lighting-group"
                  className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-0.5 rounded-md border border-[#36e6c2]/40 bg-[#0b151d] p-0.5 min-w-0 max-w-full shrink-0">
                  <span className="px-1 text-[10px] font-semibold tracking-wide text-[#9ec6cc] whitespace-nowrap">
                    Char Light:
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCharacterLightingChange(false)}
                    aria-pressed={!telemetry.characterLightingEnabled}
                    aria-label="Character lighting Off — Veyrath renders unlit in all modes"
                    title="Character Lighting Off — Veyrath renders unlit across all lighting modes"
                    data-testid="character-lighting-off"
                    className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                      !telemetry.characterLightingEnabled
                        ? 'bg-[#36e6c2] text-[#061015]'
                        : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                    }`}>
                    Off
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCharacterLightingChange(true)}
                    aria-pressed={telemetry.characterLightingEnabled}
                    aria-label="Character lighting On — responds strictly to active local lights in Cavern + Light mode"
                    title="Character Lighting On — responds strictly to local lights when Cavern + Light is active; remains inactive in Off and Cavern modes"
                    data-testid="character-lighting-on"
                    className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                      telemetry.characterLightingEnabled
                        ? 'bg-[#58c0d0] text-[#061015]'
                        : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                    }`}>
                    On
                  </button>
                </div>

                <div
                  role="group"
                  aria-label="Height-Step Light Occlusion"
                  onPointerDown={(e) => e.stopPropagation()}
                  data-testid="local-light-occlusion-group"
                  className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-0.5 rounded-md border border-[#36e6c2]/40 bg-[#0b151d] p-0.5 min-w-0 max-w-full shrink-0">
                  <span className="px-1 text-[10px] font-semibold tracking-wide text-[#9ec6cc] whitespace-nowrap">
                    Occlusion:
                  </span>
                  <button
                    type="button"
                    onClick={() => handleLocalLightOcclusionChange(false)}
                    aria-pressed={!telemetry.localLightOcclusionEnabled}
                    aria-label="Height-step light occlusion Off — original unoccluded Stage 2 local light"
                    title="Height-step light occlusion Off — original unoccluded Stage 2 local light"
                    data-testid="local-light-occlusion-off"
                    className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                      !telemetry.localLightOcclusionEnabled
                        ? 'bg-[#36e6c2] text-[#061015]'
                        : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                    }`}>
                    Off
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLocalLightOcclusionChange(true)}
                    aria-pressed={telemetry.localLightOcclusionEnabled}
                    aria-label="Height-step light occlusion On — elevated H1/H2 terrain shelters local light with soft indirect bounce"
                    title="Height-step light occlusion On — elevated H1/H2 terrain shelters local light with soft indirect bounce"
                    data-testid="local-light-occlusion-on"
                    className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                      telemetry.localLightOcclusionEnabled
                        ? 'bg-[#58c0d0] text-[#061015]'
                        : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                    }`}>
                    On
                  </button>
                </div>
              </>
            )}

            <div
              role="group"
              aria-label="Steel-Blue Floor Layout Mode"
              onPointerDown={(e) => e.stopPropagation()}
              data-testid="steel-blue-floor-layout-group"
              className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-0.5 rounded-md border border-[#d4a259]/40 bg-[#0b151d] p-0.5 min-w-0 max-w-full shrink-0">
              <span className="px-1 text-[10px] font-semibold tracking-wide text-[#d4a259] whitespace-nowrap">
                Floor Layout:
              </span>
              {STEEL_BLUE_FLOOR_LAYOUT_OPTIONS.map((opt) => {
                const isActive = telemetry.steelBlueFloorLayoutMode === opt.mode;
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    onClick={() => handleSteelBlueFloorLayoutModeChange(opt.mode)}
                    aria-pressed={isActive}
                    aria-label={`Floor Layout ${opt.label} — ${opt.title}`}
                    title={opt.title}
                    data-testid={`steel-blue-floor-layout-${opt.mode}`}
                    className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? opt.mode === DEFAULT_STEEL_BLUE_FLOOR_LAYOUT_MODE
                          ? 'bg-[#36e6c2] text-[#061015]'
                          : 'bg-[#d4a259] text-[#0a0f14]'
                        : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                    }`}>
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Experiment 2B Floor Comparison"
              onPointerDown={(e) => e.stopPropagation()}
              data-testid="experiment-2b-floor-compare-group"
              className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-0.5 rounded-md border border-[#36e6c2]/40 bg-[#0b151d] p-0.5 min-w-0 max-w-full shrink-0">
              <span className="px-1 text-[10px] font-semibold tracking-wide text-[#9ec6cc] whitespace-nowrap">
                Floor:
              </span>
              {EXPERIMENT_2B_FLOOR_COMPARE_OPTIONS.map((opt) => {
                const isActive =
                  telemetry.extraCompactFloorTextureMode === opt.mode;
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    onClick={() => handleFloorCompareChange(opt.mode)}
                    aria-pressed={isActive}
                    aria-label={`Floor ${opt.label} — ${opt.title}`}
                    title={opt.title}
                    data-testid={`experiment-2b-floor-${opt.mode}`}
                    className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? opt.mode === DEFAULT_EXTRA_COMPACT_FLOOR_TEXTURE_MODE
                          ? 'bg-[#36e6c2] text-[#061015]'
                          : 'bg-[#d4a259] text-[#0a0f14]'
                        : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                    }`}>
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Cavern Props Preview"
              onPointerDown={(e) => e.stopPropagation()}
              data-testid="experiment-2-props-group"
              className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-0.5 rounded-md border border-[#36e6c2]/40 bg-[#0b151d] p-0.5 min-w-0 max-w-full shrink-0">
              <span className="px-1 text-[10px] font-semibold tracking-wide text-[#9ec6cc] whitespace-nowrap">
                Props:
              </span>
              <button
                type="button"
                onClick={() => handlePropsPreviewChange(false)}
                aria-pressed={!telemetry.propsPreviewEnabled}
                aria-label="Cavern Props Off — clean pre-Experiment-2 battlefield with zero obstacles"
                title="Cavern Props Off — clean battlefield with zero prop obstacles"
                data-testid="experiment-2-props-off"
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  !telemetry.propsPreviewEnabled
                    ? 'bg-[#36e6c2] text-[#061015]'
                    : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                }`}>
                Off
              </button>
              <button
                type="button"
                onClick={() => handlePropsPreviewChange(true)}
                aria-pressed={telemetry.propsPreviewEnabled}
                aria-label="Cavern Props On — depth-sorted crystal, blocking basalt pillars, rubble, and mineral crust"
                title="Cavern Props On — depth-sorted crystal, blocking basalt pillars, rubble, and mineral crust"
                data-testid="experiment-2-props-on"
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  telemetry.propsPreviewEnabled
                    ? 'bg-[#d4a259] text-[#0a0f14]'
                    : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                }`}>
                On
              </button>
            </div>

            <div
              role="group"
              aria-label="Light-Revealed Cavern Atmosphere Preview"
              onPointerDown={(e) => e.stopPropagation()}
              data-testid="experiment-3-atmosphere-group"
              className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-0.5 rounded-md border border-[#36e6c2]/40 bg-[#0b151d] p-0.5 min-w-0 max-w-full shrink-0">
              <span className="px-1 text-[10px] font-semibold tracking-wide text-[#9ec6cc] whitespace-nowrap">
                Atmosphere:
              </span>
              <button
                type="button"
                onClick={() => handleAtmospherePreviewChange(false)}
                aria-pressed={!telemetry.atmospherePreviewEnabled}
                aria-label="Atmosphere Off — baseline scene without suspended cavern dust motes"
                title="Atmosphere Off — baseline scene without Contrast Phase Exp 3 light-revealed dust & mineral motes"
                data-testid="experiment-3-atmosphere-off"
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  !telemetry.atmospherePreviewEnabled
                    ? 'bg-[#36e6c2] text-[#061015]'
                    : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                }`}>
                Off
              </button>
              <button
                type="button"
                onClick={() => handleAtmospherePreviewChange(true)}
                aria-pressed={telemetry.atmospherePreviewEnabled}
                aria-label="Atmosphere On — Contrast Phase Exp 3 depth-sorted world-space dust and mineral motes revealed by localized light and terrain occlusion"
                title="Contrast Phase Exp 3: depth-sorted suspended dust & mineral motes revealed by active local light sources and terrain occlusion"
                data-testid="experiment-3-atmosphere-on"
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  telemetry.atmospherePreviewEnabled
                    ? 'bg-[#58c0d0] text-[#061015]'
                    : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                }`}>
                On
              </button>
            </div>

            <div
              role="group"
              aria-label="Terrain and Cliff Selective Edge Illumination"
              onPointerDown={(e) => e.stopPropagation()}
              data-testid="selective-edge-light-group"
              className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-0.5 rounded-md border border-[#36e6c2]/40 bg-[#0b151d] p-0.5 min-w-0 max-w-full shrink-0">
              <span className="px-1 text-[10px] font-semibold tracking-wide text-[#9ec6cc] whitespace-nowrap">
                Edge Light:
              </span>
              <button
                type="button"
                onClick={() => handleEdgeLightPreviewChange(false)}
                aria-pressed={!telemetry.edgeLightPreviewEnabled}
                aria-label="Edge Light Off — baseline terrain and cliff rim rendering"
                title="Edge Light Off — baseline terrain and cliff drop rim rendering (unchanged)"
                data-testid="selective-edge-light-off"
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  !telemetry.edgeLightPreviewEnabled
                    ? 'bg-[#36e6c2] text-[#061015]'
                    : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                }`}>
                Off
              </button>
              <button
                type="button"
                onClick={() => handleEdgeLightPreviewChange(true)}
                aria-pressed={telemetry.edgeLightPreviewEnabled}
                aria-label="Edge Light On — Terrain and Cliff Selective Edge Illumination active under Cavern + Light"
                title="Terrain & Cliff Selective Edge Illumination — pale mineral catchlights on exposed drop lips & visible convex cliff corners facing active local light (active under Cavern + Light)"
                data-testid="selective-edge-light-on"
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  telemetry.edgeLightPreviewEnabled
                    ? 'bg-[#58c0d0] text-[#061015]'
                    : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                }`}>
                On
              </button>
            </div>

            <div
              role="group"
              aria-label="Overhead Volumetric Light Shaft"
              onPointerDown={(e) => e.stopPropagation()}
              data-testid="overhead-ray-group"
              className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-0.5 rounded-md border border-[#36e6c2]/40 bg-[#0b151d] p-0.5 min-w-0 max-w-full shrink-0">
              <span className="px-1 text-[10px] font-semibold tracking-wide text-[#9ec6cc] whitespace-nowrap">
                Overhead Ray:
              </span>
              <button
                type="button"
                onClick={() => handleOverheadRayPreviewChange(false)}
                aria-pressed={!telemetry.overheadRayPreviewEnabled}
                aria-label="Overhead Ray Off — baseline scene without overhead volumetric light shaft"
                title="Overhead Ray Off — baseline scene without overhead fissure light shaft"
                data-testid="overhead-ray-off"
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  !telemetry.overheadRayPreviewEnabled
                    ? 'bg-[#36e6c2] text-[#061015]'
                    : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                }`}>
                Off
              </button>
              <button
                type="button"
                onClick={() => handleOverheadRayPreviewChange(true)}
                aria-pressed={telemetry.overheadRayPreviewEnabled}
                aria-label="Overhead Ray On — Expanded Contrast Phase overhead volumetric light shaft and elevated landing light at (4, 2, H0), active under Cavern + Light"
                title="Expanded Contrast Phase: Overhead volumetric light shaft + elevated pale mineral-slate landing light at (4, 2, H0) — active under Cavern + Light"
                data-testid="overhead-ray-on"
                className={`px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                  telemetry.overheadRayPreviewEnabled
                    ? 'bg-[#58c0d0] text-[#061015]'
                    : 'text-[#9ec6cc] hover:text-[#e2f3ef]'
                }`}>
                On
              </button>
            </div>
          </div>
        )}

      {/* Main Isometric Battlefield Canvas */}
      <main
        ref={mainRef}
        className="flex-1 w-full min-h-0 flex items-center justify-center relative bg-[#060a0f] touch-none overflow-hidden">
        {/* Invisible safe-area inset probe for exact viewport clamping on notched devices */}
        <div
          ref={safeAreaProbeRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 w-0 h-0 opacity-0"
          style={{
            paddingTop: 'env(safe-area-inset-top, 0px)',
            paddingRight: 'env(safe-area-inset-right, 0px)',
            paddingBottom: 'env(safe-area-inset-bottom, 0px)',
            paddingLeft: 'env(safe-area-inset-left, 0px)',
          }}
        />
        {assetsReady && (
          <canvas
            ref={canvasRef}
            width={canvasWidth}
            height={canvasHeight}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={handleCanvasPointerCancel}
            onLostPointerCapture={handleCanvasPointerCancel}
            onPointerLeave={handleCanvasPointerLeave}
            onContextMenu={(e) => e.preventDefault()}
            style={{
              aspectRatio: `${canvasWidth} / ${canvasHeight}`,
              width: `min(100%, calc(100vh * ${canvasWidth} / ${canvasHeight}))`,
              imageRendering: 'pixelated',
              touchAction: 'none',
              WebkitTouchCallout: 'none',
            }}
            className={`h-auto max-w-full max-h-full touch-none select-none ${
              isDraggingPan ? 'cursor-grabbing' : 'cursor-pointer'
            }`}
          />
        )}

        {/* Fixed Top-Left Live Terrain Elevation Counter (dynamic whole-number pips <= 5 or proportional bar > 5) */}
        {assetsReady && gameState.status === 'PLAYING' && (() => {
          const highestElev = Math.max(0, telemetry.battlefieldHighestElevation);
          const useFillBar = highestElev > 5;
          const elevNorm =
            highestElev > 0
              ? Math.max(0, Math.min(1, telemetry.elevation / highestElev))
              : 0;
          const fillPct = Math.round(elevNorm * 100);
          const valueAccentClass =
            highestElev > 0 && elevNorm >= 0.8
              ? 'text-[#f0c47a]'
              : highestElev > 0 && elevNorm >= 0.4
                ? 'text-[#36e6c2]'
                : 'text-[#e2f3ef]';

          return (
            <div
              ref={terrainHudRef}
              data-testid="terrain-height-counter"
              aria-live="polite"
              aria-label={
                useFillBar
                  ? `Terrain elevation H${telemetry.terrainHeightLabel} of H${highestElev}`
                  : `Terrain elevation H${telemetry.terrainHeightLabel}`
              }
              className="absolute z-20 pointer-events-none select-none"
              style={{
                top: 'calc(env(safe-area-inset-top, 0px) + 10px)',
                left: 'calc(env(safe-area-inset-left, 0px) + 12px)',
              }}>
              <div className="flex items-center gap-1.5 rounded-lg bg-[#081017]/90 border border-[#36e6c2]/35 px-2 py-[5px] shadow-lg backdrop-blur-sm">
                {useFillBar ? (
                  <div
                    data-testid="terrain-elevation-bar"
                    className="w-[6px] h-[24px] rounded-[2px] bg-[#14232c] border border-[#36e6c2]/25 overflow-hidden flex flex-col justify-end"
                    aria-hidden="true">
                    <div
                      className="w-full rounded-[1px] bg-gradient-to-t from-[#36e6c2] to-[#d4a259] transition-all"
                      style={{height: `${fillPct}%`}}
                    />
                  </div>
                ) : (
                  <div
                    data-testid="terrain-elevation-pips"
                    className="flex flex-col-reverse gap-[2px]"
                    aria-hidden="true">
                    {Array.from({length: highestElev + 1}, (_, lvl) => {
                      const pipNorm = highestElev > 0 ? lvl / highestElev : 0;
                      const litClass =
                        highestElev > 0 && pipNorm >= 0.8
                          ? 'bg-[#d4a259]'
                          : highestElev > 0 && pipNorm >= 0.4
                            ? 'bg-[#36e6c2]'
                            : 'bg-[#9ec6cc]';
                      return (
                        <span
                          key={lvl}
                          className={`block w-[5px] h-[5px] rounded-[1px] transition-colors ${
                            telemetry.elevation >= lvl ? litClass : 'bg-[#1a2c36]'
                          }`}
                        />
                      );
                    })}
                  </div>
                )}
                <div className="flex flex-col leading-none">
                  <span className="text-[8px] tracking-[0.12em] uppercase text-[#7f9aa3] font-semibold">
                    ELEV
                  </span>
                  <span
                    className={`text-xs sm:text-[13.5px] font-bold tabular-nums mt-[2px] ${valueAccentClass}`}
                    style={{fontFamily: "'Silkscreen', monospace"}}>
                    H{telemetry.terrainHeightLabel}
                    {useFillBar && (
                      <span className="text-[9px] text-[#7f9aa3] font-normal ml-[1px]">
                        /H{highestElev}
                      </span>
                    )}
                  </span>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Top-Right Camera Controls (~20% compact chrome, >= 44x44px non-overlapping invisible hitboxes):
            Stacked vertical layout (Bioluminescent-Jade ZOOM on top, Tarnished-Bronze ROTATE directly below),
            5% outline opacities, additive safe-area insets (12px touch / 10px desktop), 9px inter-pill gap,
            positioned at 25% of the stack's own overall height below top anchor (moved up 25% from 50% -> translateY(25%)).
            Hitbox geometry per pill (136x56px visible):
              - Left/Right buttons: 44x44px hitbox wrapping 36x36px visual cap (4px transparent padding each side)
              - Center button: 46x44px hitbox wrapping 44x36px visual cap (1px L/R, 4px T/B transparent padding)
              - Row uses -mx-[4px] -my-[4px]: horizontal hitboxes partition [1..45], [45..91], [91..135] (0px overlap)
              - Vertical hitboxes span [11..55] (Zoom) and [76..120] (Rotate) -> 21px vertical clearance (0px overlap) */}
        {assetsReady && gameState.status === 'PLAYING' && (
          <div
            ref={cameraHudRef}
            className="absolute z-20 pointer-events-none flex flex-col items-end gap-[9px]"
            style={{
              top: 'calc(env(safe-area-inset-top, 0px) + 10px)',
              right: showTouchControls
                ? 'calc(env(safe-area-inset-right, 0px) + 12px)'
                : 'calc(env(safe-area-inset-right, 0px) + 10px)',
              transform: 'translateY(25%)',
            }}>
            {/* Pill 1 (Top): Camera Zoom Controls (Bioluminescent-Jade Accent, 5% border) */}
            <div
              role="group"
              aria-label="Camera Zoom Controls"
              aria-disabled={isCameraLocked}
              onPointerDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onWheel={(e) => e.stopPropagation()}
              onContextMenu={(e) => e.preventDefault()}
              style={{WebkitTouchCallout: 'none'}}
              className={`pointer-events-auto touch-none select-none flex flex-col bg-[#091218]/92 border border-[#36e6c2]/5 rounded-lg p-[4px] shadow-[0_6px_18px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(54,230,194,0.18)] backdrop-blur-sm transition-opacity ${
                isCameraLocked ? 'opacity-45 cursor-not-allowed' : ''
              }`}>
              <div className="pointer-events-none flex items-center justify-between gap-1.5 px-1 mb-[3px] leading-none">
                <span className="flex items-center gap-1 text-[7px] font-bold tracking-[0.16em] uppercase text-[#36e6c2]">
                  <span
                    className="w-1 h-1 rounded-full bg-[#36e6c2] shrink-0"
                    aria-hidden="true"
                  />
                  ZOOM
                </span>
                {!showTouchControls && (
                  <span className="hidden lg:inline text-[7px] tracking-wider text-[#2c9d89]">
                    − · 0 · +
                  </span>
                )}
              </div>

              <div className="relative z-10 flex items-center -mx-[4px] -my-[4px]">
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={handleZoomOut}
                  disabled={isAtMinZoom || isCameraLocked}
                  aria-disabled={isAtMinZoom || isCameraLocked}
                  aria-label="Zoom out"
                  title={isCameraLocked ? 'Camera locked while unit selected' : 'Zoom out (−)'}
                  className={`group w-[44px] h-[44px] min-w-[44px] min-h-[44px] p-0 bg-transparent border-0 flex items-center justify-center focus-visible:outline-none ${
                    isAtMinZoom || isCameraLocked
                      ? 'cursor-not-allowed'
                      : 'cursor-pointer'
                  }`}>
                  <span
                    className={`w-[36px] h-[36px] flex items-center justify-center rounded-md border text-base font-bold leading-none transition-colors group-focus-visible:ring-2 group-focus-visible:ring-[#36e6c2] ${
                      isAtMinZoom || isCameraLocked
                        ? 'border-[#36e6c2]/15 bg-[#0b141b] text-[#4c6670]'
                        : 'border-[#36e6c2]/45 bg-[#0f222a] group-hover:bg-[#16333f] group-active:bg-[#1d4454] text-[#e2f3ef]'
                    }`}>
                    −
                  </span>
                </button>

                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={handleResetZoom}
                  disabled={isCameraLocked}
                  aria-disabled={isCameraLocked}
                  aria-label={`Reset zoom to 100%, current zoom ${zoomPercent}%`}
                  title={isCameraLocked ? 'Camera locked while unit selected' : 'Reset zoom to 100% (0)'}
                  className={`group w-[46px] h-[44px] min-w-[46px] min-h-[44px] p-0 bg-transparent border-0 flex items-center justify-center focus-visible:outline-none ${
                    isCameraLocked ? 'cursor-not-allowed' : 'cursor-pointer'
                  }`}>
                  <span
                    className={`w-[44px] h-[36px] px-0.5 flex flex-col items-center justify-center rounded-md border text-[10px] font-bold leading-none transition-colors whitespace-nowrap group-focus-visible:ring-2 group-focus-visible:ring-[#36e6c2] ${
                      isCameraLocked
                        ? 'border-[#36e6c2]/15 bg-[#0b141b] text-[#4c6670]'
                        : isZoomModified
                          ? 'border-[#36e6c2] bg-[#102d31] group-hover:bg-[#163e44] group-active:bg-[#1c4f57] text-[#8ef7e1]'
                          : 'border-[#36e6c2]/30 bg-[#0d1921] group-hover:bg-[#142632] group-active:bg-[#1a3342] text-[#36e6c2]'
                    }`}>
                    <span className="tabular-nums">{zoomPercent}%</span>
                    <span className="text-[7px] font-normal uppercase tracking-wider mt-0.5 opacity-80">
                      Reset
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={handleZoomIn}
                  disabled={isAtMaxZoom || isCameraLocked}
                  aria-disabled={isAtMaxZoom || isCameraLocked}
                  aria-label="Zoom in"
                  title={isCameraLocked ? 'Camera locked while unit selected' : 'Zoom in (+)'}
                  className={`group w-[44px] h-[44px] min-w-[44px] min-h-[44px] p-0 bg-transparent border-0 flex items-center justify-center focus-visible:outline-none ${
                    isAtMaxZoom || isCameraLocked
                      ? 'cursor-not-allowed'
                      : 'cursor-pointer'
                  }`}>
                  <span
                    className={`w-[36px] h-[36px] flex items-center justify-center rounded-md border text-base font-bold leading-none transition-colors group-focus-visible:ring-2 group-focus-visible:ring-[#36e6c2] ${
                      isAtMaxZoom || isCameraLocked
                        ? 'border-[#36e6c2]/15 bg-[#0b141b] text-[#4c6670]'
                        : 'border-[#36e6c2]/45 bg-[#0f222a] group-hover:bg-[#16333f] group-active:bg-[#1d4454] text-[#e2f3ef]'
                    }`}>
                    +
                  </span>
                </button>
              </div>
            </div>

            {/* Pill 2 (Directly Below Zoom): Four-Angle Camera Rotation Controls (Tarnished-Bronze Accent, 5% border) */}
            <div
              role="group"
              aria-label="Camera Rotation Controls"
              aria-disabled={isCameraLocked}
              onPointerDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onWheel={(e) => e.stopPropagation()}
              onContextMenu={(e) => e.preventDefault()}
              style={{WebkitTouchCallout: 'none'}}
              className={`pointer-events-auto touch-none select-none flex flex-col bg-[#0a1117]/92 border border-[#d4a259]/5 rounded-lg p-[4px] shadow-[0_6px_18px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(212,162,89,0.18)] backdrop-blur-sm transition-opacity ${
                isCameraLocked ? 'opacity-45 cursor-not-allowed' : ''
              }`}>
              <div className="pointer-events-none flex items-center justify-between gap-1.5 px-1 mb-[3px] leading-none">
                <span className="flex items-center gap-1 text-[7px] font-bold tracking-[0.16em] uppercase text-[#d4a259]">
                  <span
                    className="w-1 h-1 rotate-45 bg-[#d4a259] shrink-0"
                    aria-hidden="true"
                  />
                  ROTATE
                </span>
                {!showTouchControls && (
                  <span className="hidden lg:inline text-[7px] tracking-wider text-[#9c7b47]">
                    Q · N · E
                  </span>
                )}
              </div>

              <div className="relative z-10 flex items-center -mx-[4px] -my-[4px]">
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={handleRotateCounterClockwise}
                  disabled={isCameraLocked}
                  aria-disabled={isCameraLocked}
                  aria-label="Rotate camera counterclockwise 90 degrees"
                  title={isCameraLocked ? 'Camera locked while unit selected' : 'Rotate camera counterclockwise 90° (Q)'}
                  className={`group w-[44px] h-[44px] min-w-[44px] min-h-[44px] p-0 bg-transparent border-0 flex items-center justify-center focus-visible:outline-none ${
                    isCameraLocked ? 'cursor-not-allowed' : 'cursor-pointer'
                  }`}>
                  <span
                    className={`w-[36px] h-[36px] flex items-center justify-center rounded-md border transition-colors group-focus-visible:ring-2 group-focus-visible:ring-[#d4a259] ${
                      isCameraLocked
                        ? 'border-[#d4a259]/15 bg-[#12110f] text-[#6d5c45]'
                        : 'border-[#d4a259]/45 bg-[#1a1510] group-hover:bg-[#292016] group-active:bg-[#382b1d] text-[#f5ddb2]'
                    }`}>
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true">
                      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                  </span>
                </button>

                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={handleResetRotation}
                  disabled={isCameraLocked}
                  aria-disabled={isCameraLocked}
                  aria-label={`Camera angle ${telemetry.cameraRotationDeg} degrees, North ${telemetry.northScreenArrow}. Tap to reset to 0 degrees`}
                  title={isCameraLocked ? 'Camera locked while unit selected' : 'Reset camera orientation to 0° (N)'}
                  className={`group w-[46px] h-[44px] min-w-[46px] min-h-[44px] p-0 bg-transparent border-0 flex items-center justify-center focus-visible:outline-none ${
                    isCameraLocked ? 'cursor-not-allowed' : 'cursor-pointer'
                  }`}>
                  <span
                    className={`w-[44px] h-[36px] px-0.5 flex flex-col items-center justify-center rounded-md border text-[10px] font-bold leading-none transition-colors whitespace-nowrap group-focus-visible:ring-2 group-focus-visible:ring-[#d4a259] ${
                      isCameraLocked
                        ? 'border-[#d4a259]/15 bg-[#12110f] text-[#6d5c45]'
                        : telemetry.cameraRotationStep !== 0
                          ? 'border-[#e6b970] bg-[#2e2212] group-hover:bg-[#3d2d18] group-active:bg-[#4c381e] text-[#fae3ba]'
                          : 'border-[#d4a259]/35 bg-[#131210] group-hover:bg-[#1e1b16] group-active:bg-[#29241c] text-[#e5be7a]'
                    }`}>
                    <span className="tabular-nums">
                      {telemetry.cameraRotationDeg}°
                    </span>
                    <span className="text-[7px] font-normal uppercase tracking-tight mt-0.5 opacity-85">
                      {telemetry.cameraRotationStep !== 0
                        ? `N${telemetry.northScreenArrow} · 0°`
                        : `N${telemetry.northScreenArrow}`}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={handleRotateClockwise}
                  disabled={isCameraLocked}
                  aria-disabled={isCameraLocked}
                  aria-label="Rotate camera clockwise 90 degrees"
                  title={isCameraLocked ? 'Camera locked while unit selected' : 'Rotate camera clockwise 90° (E)'}
                  className={`group w-[44px] h-[44px] min-w-[44px] min-h-[44px] p-0 bg-transparent border-0 flex items-center justify-center focus-visible:outline-none ${
                    isCameraLocked ? 'cursor-not-allowed' : 'cursor-pointer'
                  }`}>
                  <span
                    className={`w-[36px] h-[36px] flex items-center justify-center rounded-md border transition-colors group-focus-visible:ring-2 group-focus-visible:ring-[#d4a259] ${
                      isCameraLocked
                        ? 'border-[#d4a259]/15 bg-[#12110f] text-[#6d5c45]'
                        : 'border-[#d4a259]/45 bg-[#1a1510] group-hover:bg-[#292016] group-active:bg-[#382b1d] text-[#f5ddb2]'
                    }`}>
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true">
                      <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                      <path d="M21 3v5h-5" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Independent HUD A: Unified Character Status & Battlefield Inspection HUD (fixed bottom-left) */}
        <CharacterStatusHud
          ref={statusHudRef}
          target={statusHudTarget}
          onClose={handleCloseStatusHud}
          fallbackUnitSpriteImg={assets[VEYRATH_GLIDE_2X2_KEY] ?? null}
        />

        {/* Independent HUD B: Combat Action HUD (character-anchored floating contextual menu) */}
        {assetsReady && gameState.status === 'PLAYING' && (
          <CombatActionHud
            ref={floatingHudRef}
            interactionMode={telemetry.interactionMode}
            currentFacing={telemetry.facing}
            facingArrows={telemetry.facingArrows}
            resources={
              activeUnitStatusTarget?.kind === 'unit'
                ? activeUnitStatusTarget.resources
                : []
            }
            onWait={handleActionWait}
            onMove={handleActionMove}
            onAttack={handleActionAttack}
            onAbilities={handleActionAbilities}
            onItems={handleActionItems}
            onSelectAbility={handleSelectAbility}
            onSelectFacing={handleSelectFacing}
            onConfirmWait={handleConfirmWait}
            onBackOrCancel={handleCancelAction}
          />
        )}

        {/* Compact non-obstructive top-center mode pill for Move / Attack / Ability Target */}
        {assetsReady && gameState.status === 'PLAYING' && (
          <ActionModePill
            interactionMode={telemetry.interactionMode}
            selectedAbilityId={telemetry.selectedAbilityId}
            onCancel={handleCancelAction}
          />
        )}

      </main>

      {/* START Overlay (shown if user quits to Title via Game Menu) */}
      {gameState.status === 'START' && !autoStartPending && assetsReady && (
        <MenuOverlay tone="neutral" zIndex={40}>
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-[#0b131b] border-2 border-[#d4a259]/60 rounded-xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-2xl">
            <div className="px-2.5 py-0.5 rounded-full border border-[#36e6c2]/35 bg-[#0f2027] text-[10px] tracking-widest uppercase text-[#36e6c2] [@media(max-height:450px)]:hidden">
              Isolated Animation Evaluation
            </div>
            <h1
              className="text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl leading-tight font-bold text-[#e2f3ef] text-center tracking-wide"
              style={{fontFamily: "'Silkscreen', monospace"}}>
              CORTEX SPIRE
            </h1>
            <p className="text-xs sm:text-sm text-[#9ec6cc] text-center line-clamp-2">
              {isCompactMode
                ? `Veyrath four-direction isometric preview on a 9×15 stepped basalt grid (${telemetry.tileWidthPx}×${telemetry.tileHeightPx}px tiles · ${veyrathHeightPx}px Veyrath).`
                : isGlideMode
                  ? `Veyrath 2×2 levitating Idle/Glide preview on a 9×15 stepped basalt grid (${telemetry.tileWidthPx}×${telemetry.tileHeightPx}px tiles · ${veyrathHeightPx}px Veyrath).`
                  : `Veyrath 3-frame isometric walking preview on a 2× scaled 9×15 subterranean basalt grid (${telemetry.tileWidthPx}×${telemetry.tileHeightPx}px tiles · ${veyrathHeightPx}px Veyrath).`}
            </p>
            <div className="w-full grid grid-cols-1 [@media(max-height:450px)]:grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={initGame}
                autoFocus
                data-testid="start-button"
                className="w-full min-h-[48px] px-4 py-2.5 [@media(max-height:450px)]:py-2 rounded-lg bg-[#36e6c2] hover:bg-[#5bf0d2] text-[#061015] font-bold text-base sm:text-lg [@media(max-height:450px)]:text-sm transition-colors flex items-center justify-center gap-2">
                <Play size={18} />
                <span>START PREVIEW</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsHowToPlayOpen(true);
                }}
                className="w-full min-h-[48px] px-4 py-2.5 [@media(max-height:450px)]:py-2 rounded-lg border border-[#d4a259]/55 bg-[#121e28] hover:bg-[#1a2b38] text-[#e2f3ef] font-semibold text-sm transition-colors flex items-center justify-center gap-2">
                <HelpCircle size={16} className="text-[#d4a259]" />
                <span>HOW TO USE</span>
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* Mandatory Game Menu Overlay (pauses simulation without changing gameState.status) */}
      {isGameMenuOpen && (
        <MenuOverlay tone="neutral" zIndex={45}>
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-[#0b131b] border-2 border-[#d4a259]/65 rounded-xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-2xl">
            <h2
              className="text-2xl sm:text-3xl [@media(max-height:450px)]:text-xl leading-tight font-bold text-[#e2f3ef] tracking-wide"
              style={{fontFamily: "'Silkscreen', monospace"}}>
              GAME MENU
            </h2>

            {/* Primary CTA: full-width Resume */}
            <button
              type="button"
              autoFocus
              onClick={() => {
                gameAudio.playCrispClick();
                setIsGameMenuOpen(false);
              }}
              className="w-full min-h-[48px] px-4 py-2.5 [@media(max-height:450px)]:py-2 rounded-lg bg-[#36e6c2] hover:bg-[#5bf0d2] text-[#061015] font-bold text-base sm:text-lg [@media(max-height:450px)]:text-sm transition-colors flex items-center justify-center gap-2">
              <Play size={18} />
              <span>Resume</span>
            </button>

            {/* Secondary Controls: compact 2-column grid (<= 4 rows total) */}
            <div className="w-full grid grid-cols-2 gap-2 [@media(max-height:450px)]:gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setIsGameMenuOpen(false);
                  startRun(
                    gameStateRef.current.level,
                    levelStartScoreRef.current,
                  );
                }}
                className="min-h-[48px] px-3 py-2 rounded-lg border border-[#36e6c2]/35 bg-[#101e28] hover:bg-[#182d3b] text-[#e2f3ef] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors">
                <RotateCw size={15} className="text-[#36e6c2] shrink-0" />
                <span>Try Level Again</span>
              </button>

              <button
                type="button"
                onClick={handleToggleAnchorGuide}
                className="min-h-[48px] px-3 py-2 rounded-lg border border-[#36e6c2]/35 bg-[#101e28] hover:bg-[#182d3b] text-[#e2f3ef] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors">
                <Settings size={15} className="text-[#d4a259] shrink-0" />
                <span>Anchor: {showAnchorGuide ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const newMuted = gameAudio.toggleMute();
                  setSfxMuted(newMuted);
                  if (!newMuted) gameAudio.playCrispClick();
                }}
                className="min-h-[48px] px-3 py-2 rounded-lg border border-[#36e6c2]/35 bg-[#101e28] hover:bg-[#182d3b] text-[#e2f3ef] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors">
                {sfxMuted ? (
                  <VolumeX size={15} className="text-[#e85d75] shrink-0" />
                ) : (
                  <Volume2 size={15} className="text-[#36e6c2] shrink-0" />
                )}
                <span>SFX: {sfxMuted ? 'Off' : 'On'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsMusicMuted((prev) => !prev);
                }}
                className="min-h-[48px] px-3 py-2 rounded-lg border border-[#36e6c2]/35 bg-[#101e28] hover:bg-[#182d3b] text-[#e2f3ef] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors">
                {isMusicMuted ? (
                  <VolumeX size={15} className="text-[#e85d75] shrink-0" />
                ) : (
                  <Volume2 size={15} className="text-[#36e6c2] shrink-0" />
                )}
                <span>Music: {isMusicMuted ? 'Off' : 'On'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setAssistOn((prev) => !prev);
                }}
                className="min-h-[48px] px-3 py-2 rounded-lg border border-[#36e6c2]/35 bg-[#101e28] hover:bg-[#182d3b] text-[#e2f3ef] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors">
                <Activity size={15} className="text-[#36e6c2] shrink-0" />
                <span>Assist: {assistOn ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsHowToPlayOpen(true);
                }}
                className="min-h-[48px] px-3 py-2 rounded-lg border border-[#36e6c2]/35 bg-[#101e28] hover:bg-[#182d3b] text-[#e2f3ef] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors">
                <HelpCircle size={15} className="text-[#d4a259] shrink-0" />
                <span>How to Play</span>
              </button>

              <button
                type="button"
                onClick={handleQuitToMenu}
                className="col-span-2 min-h-[48px] px-3 py-2 rounded-lg border border-[#d4a259]/45 bg-[#1b1610] hover:bg-[#292118] text-[#f3d9ae] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors">
                <Home size={15} className="text-[#d4a259] shrink-0" />
                <span>Quit to Menu</span>
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* How to Play Modal (stacks cleanly above dimmed Game Menu at zIndex 60) */}
      {isHowToPlayOpen && (
        <MenuOverlay tone="neutral" zIndex={60}>
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-[#091118] border-2 border-[#36e6c2]/60 rounded-xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-2xl">
            <h2
              className="text-xl sm:text-2xl leading-tight font-bold text-[#36e6c2] text-center"
              style={{fontFamily: "'Silkscreen', monospace"}}>
              PREVIEW GUIDE
            </h2>
            <div className="w-full space-y-2 text-xs sm:text-sm text-[#cde5e2] bg-[#0e1922] border border-[#36e6c2]/20 rounded-lg p-3">
              <p>
                <strong className="text-[#d4a259]">
                  {isCompactMode
                    ? 'Four-Direction Isometric Sprites:'
                    : isGlideMode
                      ? '2×2 Levitating Glide Sheet:'
                      : 'Directional 3-Frame Strips:'}
                </strong>{' '}
                {isCompactMode ? (
                  <>
                    Renders Veyrath&apos;s front-diagonal sprite (↘ native, ↙
                    mirrored) and rear-diagonal sprite (↖ native, ↗ mirrored)
                    with centered robe-hem ground anchoring across stepped H0,
                    H1, and H2 basalt cliffs.
                  </>
                ) : isGlideMode ? (
                  <>
                    Binds{' '}
                    <span className="text-[#36e6c2]">
                      new_asset_1796945505863
                    </span>{' '}
                    (716×883 sliced into 4 equal 358×441.5 quadrants): Row 0
                    drives North ↗ (unmirrored) &amp; West ↖ (mirrored), Row 1
                    drives South ↙ (unmirrored) &amp; East ↘ (mirrored), with
                    left column Idle and right column Glide across stepped H0,
                    H1, and H2 basalt cliffs.
                  </>
                ) : (
                  <>
                    Binds{' '}
                    <span className="text-[#36e6c2]">
                      veyrath_iso_refined_movement_poc
                    </span>{' '}
                    (East ↘ / mirrored South ↙) and{' '}
                    <span className="text-[#36e6c2]">
                      new_asset_1796942037237
                    </span>{' '}
                    (North ↗ / mirrored West ↖), slicing each into three equal
                    thirds (F0 Idle, F1 Walk A, F2 Walk B) with aspect-preserved
                    scaling and a fixed bottom-center foot anchor.
                  </>
                )}
              </p>
              <p>
                <strong className="text-[#d4a259]">
                  Tactical Selection &amp; Dual HUD:
                </strong>{' '}
                Tap or click Veyrath (or his tile) to smoothly center and lock
                the camera, revealing his fixed Character Status HUD and
                character-anchored Combat Action HUD (Wait, Move, Attack,
                Abilities, Items).                Entering Move, Attack, or Ability targeting unlocks full pan,
                zoom, and 90° camera rotation to inspect behind cliffs;
                canceling smoothly recenters and re-locks on Veyrath, and Esc /
                × / empty terrain deselects. While idle, tap any floor tile or
                basalt cliff face to passively inspect it in the shared
                bottom-left HUD without locking the camera.
              </p>
              <p>
                <strong className="text-[#d4a259]">Camera &amp; Controls:</strong>{' '}
                Rotate the tactical camera in snapped 90° steps around the
                active character using ↺ / ↻ (or Q / E) and tap the angle
                indicator (or N) to reset to 0°. Pinch with two fingers on
                touchscreens (or use mouse wheel / −, 100% Reset, + buttons / +,
                −, 0 keys) to zoom smoothly from 40% to 160%. Drag anywhere on
                the battlefield to pan, press C to recenter, G to toggle the
                foot-anchor guide, or Assist in the Game Menu to slow movement
                cadence.
              </p>
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => {
                gameAudio.playCrispClick();
                setIsHowToPlayOpen(false);
              }}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-lg bg-[#36e6c2] hover:bg-[#5bf0d2] text-[#061015] font-bold text-base transition-colors flex items-center justify-center gap-2">
              <X size={18} />
              <span>Close</span>
            </button>
          </div>
        </MenuOverlay>
      )}

      {gameState.status === 'GAME_OVER' && (
        <Overlay
          title="EXPEDITION ENDED"
          description="Return to the subterranean tactical battlefield"
          actionLabel="TRY AGAIN"
          onAction={initGame}
          icon={<RotateCw size={24} />}
          tone="danger"
        />
      )}

      {gameState.status === 'VICTORY' && (
        <Overlay
          title="EXPEDITION COMPLETE"
          description="Return to the subterranean tactical battlefield"
          actionLabel="PLAY AGAIN"
          onAction={resetGame}
          icon={<RotateCw size={24} />}
          tone="victory"
        />
      )}
    </div>
  );
}
