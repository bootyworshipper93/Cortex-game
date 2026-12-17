// tslint:disable
/* eslint-disable */
import {ArrowLeft, Sparkles, X} from 'lucide-react';
import React, {forwardRef, useEffect, useRef} from 'react';
import {
  VEYRATH_PORTRAIT_CROP,
  VEYRATH_PREVIEW_ABILITIES,
  VeyrathAbilityId,
} from './constants';
import {IsoFacing, VeyrathInteractionMode} from './IsoPreviewEngine';
import {
  RESOURCE_TYPES,
  type ResolvedUnitState,
  type ResourceType,
} from './src/stats';

// ============================================================================
// UNIFIED STATUS HUD DATA CONTRACT (Stage 1, Tier 1.4)
// Reused by both active unit selection (Veyrath) and passive terrain inspection
// backed strictly by authoritative Tier 1.1–1.3 `ResolvedUnitState` snapshots.
// ============================================================================

export type StatusHudResourceLabel = ResourceType;

export interface StatusHudResource {
  readonly type: ResourceType;
  readonly label: string;
  readonly current: number;
  readonly max: number;
}

export type TerrainInspectionName =
  | 'Damp Cavern Floor'
  | 'Cavern Floor'
  | 'Basalt Cliff';

export type StatusHudTarget =
  | {
      readonly kind: 'unit';
      readonly portraitUrl: string | null;
      readonly name: string;
      readonly hp: number;
      readonly maxHp: number;
      readonly resources: readonly StatusHudResource[];
    }
  | {
      readonly kind: 'terrain';
      readonly thumbnailUrl: string | null;
      readonly name: TerrainInspectionName;
      readonly elevationLabel?: string;
    };

/**
 * Pure mapper converting a canonical Tier 1.3 `ResolvedUnitState` snapshot
 * into a unified bottom-left `StatusHudTarget` with dynamic 0..N owned
 * resource bars and zero legacy shield/subtitle fields.
 */
export function mapUnitStateToStatusHudTarget(
  unitState: ResolvedUnitState | null,
  portraitUrl: string | null,
): StatusHudTarget | null {
  if (unitState === null) {
    return null;
  }

  const resources: StatusHudResource[] = [];
  for (const type of RESOURCE_TYPES) {
    const max = unitState.resolved.maxResources[type];
    if (max !== undefined) {
      resources.push({
        type,
        label: type,
        current: unitState.vitals.currentResources[type] ?? 0,
        max,
      });
    }
  }

  return {
    kind: 'unit',
    portraitUrl,
    name: unitState.instance.displayName ?? unitState.species.name,
    hp: unitState.vitals.currentHp,
    maxHp: unitState.resolved.maxHp,
    resources,
  };
}

const RESOURCE_STYLE_MAP: Record<
  StatusHudResourceLabel,
  {
    labelClass: string;
    trackBorderClass: string;
    fillGradientClass: string;
    valueClass: string;
  }
> = {
  PE: {
    labelClass: 'text-[#36e6c2]',
    trackBorderClass: 'border-[#36e6c2]/30 bg-[#122026]',
    fillGradientClass: 'from-[#1e9e88] to-[#36e6c2]',
    valueClass: 'text-[#c5f5ea]',
  },
  SP: {
    labelClass: 'text-[#e5c17d]',
    trackBorderClass: 'border-[#d4a259]/35 bg-[#201b12]',
    fillGradientClass: 'from-[#9c7233] to-[#d4a259]',
    valueClass: 'text-[#f5ddb2]',
  },
  MP: {
    labelClass: 'text-[#6bc5f8]',
    trackBorderClass: 'border-[#5ec0f8]/35 bg-[#101c28]',
    fillGradientClass: 'from-[#246fa3] to-[#5ec0f8]',
    valueClass: 'text-[#d1efff]',
  },
};

// ============================================================================
// RUNTIME-CROPPED VEYRATH PORTRAIT CACHE (uses existing Veyrath poc glide asset)
// Generates a single 88×88 data-URL once on load; zero per-frame allocations.
// ============================================================================

function paintVeyrathPortraitCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  spriteImg: HTMLImageElement | null,
): void {
  ctx.clearRect(0, 0, w, h);

  // Deep obsidian-jade vignette portrait backdrop
  const grad = ctx.createRadialGradient(
    w * 0.5,
    h * 0.42,
    4,
    w * 0.5,
    h * 0.5,
    w * 0.72,
  );
  grad.addColorStop(0, '#162d35');
  grad.addColorStop(0.65, '#0b161e');
  grad.addColorStop(1, '#060c11');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0) {
    const scaleX = spriteImg.naturalWidth / VEYRATH_PORTRAIT_CROP.refWidth;
    const scaleY = spriteImg.naturalHeight / VEYRATH_PORTRAIT_CROP.refHeight;
    const sx = VEYRATH_PORTRAIT_CROP.sx * scaleX;
    const sy = VEYRATH_PORTRAIT_CROP.sy * scaleY;
    const sw = VEYRATH_PORTRAIT_CROP.sw * scaleX;
    const sh = VEYRATH_PORTRAIT_CROP.sh * scaleY;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    // Draw upper bust slightly zoomed so cranium, eyes & bronze collar fill frame cleanly
    ctx.drawImage(spriteImg, sx, sy, sw, sh, -2, 1, w + 4, h + 4);
    ctx.restore();
  } else {
    // Clean stylized monogram fallback while loading
    ctx.save();
    ctx.strokeStyle = 'rgba(54, 230, 194, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.46, Math.max(0, w * 0.24), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#36e6c2';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('V', w * 0.5, h * 0.48);
    ctx.restore();
  }
}

export function createVeyrathPortraitDataUrl(
  spriteImg: HTMLImageElement | null,
): string | null {
  if (!spriteImg || !spriteImg.complete || spriteImg.naturalWidth <= 0) {
    return null;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 88;
  canvas.height = 88;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  paintVeyrathPortraitCanvas(ctx, 88, 88, spriteImg);
  try {
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

interface StatusHudPortraitSlotProps {
  target: StatusHudTarget;
  fallbackUnitSpriteImg?: HTMLImageElement | null;
}

function StatusHudPortraitSlot({
  target,
  fallbackUnitSpriteImg = null,
}: StatusHudPortraitSlotProps) {
  const fallbackCanvasRef = useRef<HTMLCanvasElement>(null);
  const imageUrl =
    target.kind === 'unit' ? target.portraitUrl : target.thumbnailUrl;

  useEffect(() => {
    if (target.kind !== 'unit' || imageUrl) return;
    const canvas = fallbackCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    paintVeyrathPortraitCanvas(
      ctx,
      canvas.width,
      canvas.height,
      fallbackUnitSpriteImg,
    );
  }, [target.kind, imageUrl, fallbackUnitSpriteImg]);

  return (
    <div className="relative w-[44px] h-[44px] shrink-0 rounded-md overflow-hidden border border-[#d4a259]/65 bg-[#070e14] shadow-[inset_0_0_8px_rgba(54,230,194,0.18)]">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="w-full h-full block object-cover select-none pointer-events-none"
          style={{
            imageRendering: target.kind === 'unit' ? 'pixelated' : 'auto',
          }}
        />
      ) : target.kind === 'unit' ? (
        <canvas
          ref={fallbackCanvasRef}
          width={88}
          height={88}
          className="w-full h-full block"
          style={{imageRendering: 'pixelated'}}
          aria-hidden="true"
        />
      ) : (
        /* Clean dark-basalt fallback icon while terrain textures are loading */
        <div
          aria-hidden="true"
          className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#16242d] via-[#0e1820] to-[#070c11]">
          {target.name === 'Basalt Cliff' ? (
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true">
              <path
                d="M4 6L12 3L20 6V18L12 21L4 18V6Z"
                fill="#111d25"
                stroke="#d4a259"
                strokeWidth="1.4"
                strokeOpacity="0.65"
              />
              <path
                d="M4 11L12 14L20 11"
                stroke="#36e6c2"
                strokeWidth="1.1"
                strokeOpacity="0.4"
              />
              <path
                d="M12 14V21"
                stroke="#d4a259"
                strokeWidth="1.1"
                strokeOpacity="0.45"
              />
            </svg>
          ) : (
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true">
              <path
                d="M12 5L21 12L12 19L3 12L12 5Z"
                fill="#14232d"
                stroke="#d4a259"
                strokeWidth="1.4"
                strokeOpacity="0.65"
              />
              <path
                d="M12 8.2L17.2 12L12 15.8L6.8 12L12 8.2Z"
                stroke="#36e6c2"
                strokeWidth="1"
                strokeOpacity="0.35"
              />
            </svg>
          )}
        </div>
      )}
      <div
        className="pointer-events-none absolute inset-0 rounded-md ring-1 ring-inset ring-[#36e6c2]/25"
        aria-hidden="true"
      />
    </div>
  );
}

// ============================================================================
// HUD A: UNIFIED CHARACTER STATUS & BATTLEFIELD INSPECTION HUD (FIXED BOTTOM-LEFT)
// Anchored strictly at bottom-left (~244/254 × 57 px). Zero combat command buttons.
// ============================================================================

export interface CharacterStatusHudProps {
  target: StatusHudTarget | null;
  onClose: () => void;
  fallbackUnitSpriteImg?: HTMLImageElement | null;
}

export const CharacterStatusHud = forwardRef<
  HTMLDivElement,
  CharacterStatusHudProps
>(function CharacterStatusHud(
  {target, onClose, fallbackUnitSpriteImg = null},
  ref,
) {
  if (!target) return null;

  const isUnit = target.kind === 'unit';
  const hpPct = isUnit
    ? Math.max(
        0,
        Math.min(100, target.maxHp > 0 ? (target.hp / target.maxHp) * 100 : 0),
      )
    : 0;

  return (
    <section
      ref={ref}
      data-testid="character-status-hud"
      data-hud-kind={target.kind}
      aria-label={
        isUnit ? `${target.name} Character Status` : `${target.name} Inspection`
      }
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        left: 'calc(env(safe-area-inset-left, 0px) + 12px)',
        bottom: 'calc(env(safe-area-inset-bottom, 0px) + 10px)',
        WebkitTouchCallout: 'none',
      }}
      className="absolute z-30 pointer-events-auto touch-none select-none w-[244px] sm:w-[254px] min-h-[57px] rounded-lg bg-[#081017]/95 border border-[#d4a259]/55 shadow-[0_8px_24px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(212,162,89,0.22)] backdrop-blur-sm px-2 py-[5px] flex items-center">
      {/* Compact top-right explicit close/deselect button with >= 44×44 px invisible touch hitbox */}
      <button
        type="button"
        data-testid="deselect-veyrath-button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onClose}
        aria-label={
          isUnit ? `Deselect ${target.name}` : `Close ${target.name} inspection`
        }
        title={isUnit ? `Deselect ${target.name} (Esc)` : 'Close inspection (Esc)'}
        className="group absolute -top-2.5 -right-2.5 w-[44px] h-[44px] min-w-[44px] min-h-[44px] flex items-center justify-center bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none">
        <span className="w-[20px] h-[20px] rounded-md border border-[#d4a259]/50 bg-[#101c24] group-hover:bg-[#1a2c38] group-active:bg-[#233a4a] text-[#cde5e2] flex items-center justify-center shadow-md transition-colors group-focus-visible:ring-2 group-focus-visible:ring-[#36e6c2]">
          <X size={12} strokeWidth={2.4} />
        </span>
      </button>

      <div className="w-full flex items-center gap-2 min-w-0">
        <StatusHudPortraitSlot
          target={target}
          fallbackUnitSpriteImg={fallbackUnitSpriteImg}
        />

        {isUnit ? (
          <div className="flex-1 min-w-0 flex flex-col justify-center gap-[3px]">
            {/* Compact single-line unit name (clears top-right × cap) */}
            <div className="flex items-center justify-between gap-1.5 min-w-0 pr-4">
              <div
                className="text-[11.5px] sm:text-[12px] font-bold leading-none tracking-wide text-[#e2f3ef] truncate"
                title={target.name}
                style={{fontFamily: "'Silkscreen', monospace"}}>
                {target.name}
              </div>
            </div>

            {/* Inline HP Bar row */}
            <div className="flex items-center gap-1.5 text-[9.5px] leading-none font-semibold">
              <span className="w-[16px] shrink-0 text-[#f09aa7] tracking-wider">
                HP
              </span>
              <div className="flex-1 h-[6px] rounded-full bg-[#152028] overflow-hidden border border-[#e05368]/30">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#c94158] to-[#e86b7c]"
                  style={{width: `${hpPct}%`}}
                />
              </div>
              <span className="w-[34px] shrink-0 text-right text-[#e2f3ef] tabular-nums">
                {target.hp}/{target.maxHp}
              </span>
            </div>

            {/* Dynamic 0..N owned resource bars (PE / SP / MP) */}
            {target.resources.map((res) => {
              const resourceStyle = RESOURCE_STYLE_MAP[res.type];
              const resourcePct = Math.max(
                0,
                Math.min(100, res.max > 0 ? (res.current / res.max) * 100 : 0),
              );
              return (
                <div
                  key={res.type}
                  data-testid={`status-hud-resource-${res.type.toLowerCase()}`}
                  className="flex items-center gap-1.5 text-[9.5px] leading-none font-semibold">
                  <span
                    className={`w-[16px] shrink-0 tracking-wider ${resourceStyle.labelClass}`}>
                    {res.label}
                  </span>
                  <div
                    className={`flex-1 h-[6px] rounded-full overflow-hidden border ${resourceStyle.trackBorderClass}`}>
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${resourceStyle.fillGradientClass}`}
                      style={{width: `${resourcePct}%`}}
                    />
                  </div>
                  <span
                    className={`w-[34px] shrink-0 text-right tabular-nums ${resourceStyle.valueClass}`}>
                    {res.current}/{res.max}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 min-w-0 flex flex-col justify-center gap-[7px]">
            {/* Top row: Terrain identity + optional compact elevation metadata (clears top-right × cap) */}
            <div className="flex items-center justify-between gap-1 min-w-0 pr-4">
              <div
                className="text-[9.5px] sm:text-[10px] font-bold leading-none text-[#e2f3ef] truncate"
                title={target.name}
                style={{fontFamily: "'Silkscreen', monospace"}}>
                {target.name}
              </div>

              {target.elevationLabel !== undefined && (
                <div
                  data-testid="terrain-elevation-badge"
                  className="shrink-0 inline-flex items-center px-1 py-[1px] rounded bg-[#101c24] border border-[#36e6c2]/30 text-[8.5px] leading-none font-bold text-[#9ec6cc] tabular-nums"
                  title={`Elevation ${target.elevationLabel}`}>
                  H{target.elevationLabel}
                </div>
              )}
            </div>

            {/* Bottom stat row: HP — (em-dash only, zero active bar, zero Shield/PE/SP/MP) */}
            <div
              data-testid="terrain-hp-row"
              className="flex items-center gap-1.5 text-[9.5px] leading-none font-semibold">
              <span className="w-[16px] shrink-0 text-[#f09aa7]/80 tracking-wider">
                HP
              </span>
              <span className="text-[#9ec6cc] font-bold">—</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
});

// ============================================================================
// HUD B: COMBAT ACTION HUD — CHARACTER-ANCHORED (FLOATING CONTEXTUAL MENU)
// Dynamically tracked in screen space right/left of Veyrath via translate3d.
// ============================================================================

export interface CombatActionHudProps {
  interactionMode: VeyrathInteractionMode;
  currentFacing: IsoFacing;
  facingArrows: Record<IsoFacing, '↗' | '↘' | '↙' | '↖'>;
  resources: readonly StatusHudResource[];
  onWait: () => void;
  onMove: () => void;
  onAttack: () => void;
  onAbilities: () => void;
  onItems: () => void;
  onSelectAbility: (id: VeyrathAbilityId) => void;
  onSelectFacing: (facing: IsoFacing) => void;
  onConfirmWait: () => void;
  onBackOrCancel: () => void;
}

const CARDINAL_FACING_ORDER: ReadonlyArray<{id: IsoFacing; short: string}> = [
  {id: 'NORTH', short: 'N'},
  {id: 'EAST', short: 'E'},
  {id: 'WEST', short: 'W'},
  {id: 'SOUTH', short: 'S'},
];

export const CombatActionHud = forwardRef<HTMLDivElement, CombatActionHudProps>(
  function CombatActionHud(
    {
      interactionMode,
      currentFacing,
      facingArrows,
      resources,
      onWait,
      onMove,
      onAttack,
      onAbilities,
      onItems,
      onSelectAbility,
      onSelectFacing,
      onConfirmWait,
      onBackOrCancel,
    },
    ref,
  ) {
    const isVisible =
      interactionMode === 'action_menu' ||
      interactionMode === 'ability_menu' ||
      interactionMode === 'item_menu' ||
      interactionMode === 'wait_confirm';

    if (!isVisible) return null;

    return (
      <div
        ref={ref}
        data-testid="combat-action-hud"
        role="menu"
        aria-label="Veyrath Combat Actions"
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
        style={{
          top: 0,
          left: 0,
          willChange: 'transform',
          WebkitTouchCallout: 'none',
        }}
        className="absolute z-30 pointer-events-auto touch-none select-none">
        {/* Main 5-Command Combat Action List (~15% tighter scale, strict GDD/Milestone 1 order) */}
        {interactionMode === 'action_menu' && (
          <div className="w-[106px] sm:w-[114px] rounded-lg bg-[#081017]/95 border border-[#36e6c2]/45 p-[4px] shadow-[0_10px_28px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(54,230,194,0.22)] backdrop-blur-sm flex flex-col gap-[2.5px] sm:gap-[3px]">
            {(
              [
                {id: 'wait', label: 'Wait', onClick: onWait},
                {id: 'move', label: 'Move', onClick: onMove},
                {id: 'attack', label: 'Attack', onClick: onAttack},
                {id: 'abilities', label: 'Abilities', onClick: onAbilities},
                {id: 'items', label: 'Items', onClick: onItems},
              ] as const
            ).map((cmd) => (
              <button
                key={cmd.id}
                type="button"
                role="menuitem"
                data-testid={`action-cmd-${cmd.id}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={cmd.onClick}
                className="w-full h-[33px] [@media(max-height:430px)]:h-[29px] px-[7px] sm:px-2 rounded-md border border-[#36e6c2]/22 bg-[#0d1a22] hover:bg-[#142a35] hover:border-[#36e6c2]/60 active:bg-[#1a3745] text-[#e2f3ef] text-[9.5px] sm:text-[10.5px] font-bold tracking-wide text-left flex items-center justify-between gap-1 whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#36e6c2]">
                <span style={{fontFamily: "'Silkscreen', monospace"}}>
                  {cmd.label}
                </span>
                <span
                  className="w-[5px] h-[5px] rotate-45 bg-[#d4a259]/75 shrink-0"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        )}

        {/* Contextual Ability Selection Sub-Menu (~15% tighter scale, same character-anchored slot) */}
        {interactionMode === 'ability_menu' && (
          <div
            data-testid="ability-submenu"
            className="w-[142px] sm:w-[160px] rounded-lg bg-[#081017]/95 border border-[#36e6c2]/50 p-[5px] shadow-[0_10px_28px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(54,230,194,0.22)] backdrop-blur-sm flex flex-col gap-[3px]">
            <div className="flex items-center justify-between gap-1 px-1 pb-[2px] border-b border-[#36e6c2]/20">
              <span
                className="text-[8px] font-bold uppercase tracking-[0.13em] text-[#36e6c2] flex items-center gap-1 shrink-0"
                style={{fontFamily: "'Silkscreen', monospace"}}>
                <Sparkles size={9} />
                ABILITIES
              </span>
              <span className="text-[8px] text-[#9ec6cc] tabular-nums truncate">
                {resources.length > 0
                  ? resources
                      .map((r) => `${r.label} ${r.current}/${r.max}`)
                      .join(' · ')
                  : '—'}
              </span>
            </div>

            {VEYRATH_PREVIEW_ABILITIES.map((ab) => (
              <button
                key={ab.id}
                type="button"
                data-testid={`ability-opt-${ab.id}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => onSelectAbility(ab.id)}
                className="w-full min-h-[32px] [@media(max-height:430px)]:min-h-[29px] px-1.5 py-0.5 rounded-md border border-[#36e6c2]/25 bg-[#0e1c25] hover:bg-[#152d3a] hover:border-[#36e6c2]/65 active:bg-[#1c3b4b] text-left flex items-center justify-between gap-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#36e6c2]">
                <span className="text-[9.5px] sm:text-[10px] font-bold text-[#e2f3ef] leading-tight truncate">
                  {ab.name}
                </span>
                <span className="shrink-0 text-[8.5px] sm:text-[9px] font-bold text-[#36e6c2] tabular-nums whitespace-nowrap">
                  {ab.peCost} PE
                </span>
              </button>
            ))}

            <button
              type="button"
              data-testid="ability-back-btn"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onBackOrCancel}
              className="w-full h-[29px] [@media(max-height:430px)]:h-[27px] px-2 rounded-md border border-[#d4a259]/40 bg-[#151513] hover:bg-[#221f19] active:bg-[#2d281f] text-[#f0d3a0] text-[9.5px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer">
              <ArrowLeft size={11} />
              <span>Back</span>
            </button>
          </div>
        )}

        {/* Contextual Items Placeholder Panel (~15% tighter scale, same character-anchored slot) */}
        {interactionMode === 'item_menu' && (
          <div
            data-testid="item-submenu"
            className="w-[140px] sm:w-[148px] rounded-lg bg-[#081017]/95 border border-[#d4a259]/50 p-[5px] shadow-[0_10px_28px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(212,162,89,0.2)] backdrop-blur-sm flex flex-col gap-[4px]">
            <div className="px-1 pb-[2px] border-b border-[#d4a259]/25">
              <span
                className="text-[8px] font-bold uppercase tracking-[0.13em] text-[#d4a259]"
                style={{fontFamily: "'Silkscreen', monospace"}}>
                ITEMS
              </span>
            </div>

            <div className="rounded-md bg-[#0c161e] border border-[#36e6c2]/15 px-2 py-2 text-center text-[9.5px] text-[#8eaab2]">
              No items available
            </div>

            <button
              type="button"
              data-testid="item-back-btn"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onBackOrCancel}
              className="w-full h-[30px] [@media(max-height:430px)]:h-[27px] px-2 rounded-md border border-[#d4a259]/45 bg-[#151513] hover:bg-[#221f19] active:bg-[#2d281f] text-[#f0d3a0] text-[9.5px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer">
              <ArrowLeft size={11} />
              <span>Back</span>
            </button>
          </div>
        )}

        {/* Contextual Wait + 4-Way Cardinal Facing Panel (~15% tighter scale, same character-anchored slot) */}
        {interactionMode === 'wait_confirm' && (
          <div
            data-testid="wait-submenu"
            className="w-[140px] sm:w-[148px] rounded-lg bg-[#081017]/95 border border-[#d4a259]/55 p-[5px] shadow-[0_10px_28px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(212,162,89,0.22)] backdrop-blur-sm flex flex-col gap-[4px]">
            <div className="flex items-center justify-between px-1 pb-[2px] border-b border-[#d4a259]/25">
              <span
                className="text-[8px] font-bold uppercase tracking-[0.13em] text-[#d4a259]"
                style={{fontFamily: "'Silkscreen', monospace"}}>
                WAIT · FACE
              </span>
              <span className="text-[8.5px] font-bold text-[#36e6c2]">
                {currentFacing[0]} {facingArrows[currentFacing]}
              </span>
            </div>

            {/* 4-Way Cardinal Isometric Facing Picker */}
            <div className="grid grid-cols-2 gap-[3px]">
              {CARDINAL_FACING_ORDER.map((dir) => {
                const active = currentFacing === dir.id;
                return (
                  <button
                    key={dir.id}
                    type="button"
                    data-testid={`wait-face-${dir.id.toLowerCase()}`}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => onSelectFacing(dir.id)}
                    className={`h-[29px] [@media(max-height:430px)]:h-[26px] rounded-md border text-[10px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#36e6c2] bg-[#102d33] text-[#8ef7e1]'
                        : 'border-[#36e6c2]/25 bg-[#0d1922] hover:bg-[#142733] text-[#cde5e2]'
                    }`}>
                    <span>{dir.short}</span>
                    <span>{facingArrows[dir.id]}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="confirm-wait-btn"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onConfirmWait}
              className="w-full h-[31px] [@media(max-height:430px)]:h-[27px] px-1.5 rounded-md bg-[#36e6c2] hover:bg-[#5bf0d2] active:bg-[#2bc8a8] text-[#061015] text-[9.5px] font-bold tracking-wide transition-colors cursor-pointer"
              style={{fontFamily: "'Silkscreen', monospace"}}>
              Confirm Wait
            </button>

            <button
              type="button"
              data-testid="cancel-wait-btn"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onBackOrCancel}
              className="w-full h-[27px] [@media(max-height:430px)]:h-[24px] px-1.5 rounded-md border border-[#d4a259]/40 bg-[#151513] hover:bg-[#221f19] text-[#f0d3a0] text-[9px] font-semibold transition-colors cursor-pointer">
              Cancel
            </button>
          </div>
        )}
      </div>
    );
  },
);

// ============================================================================
// COMPACT NON-OBSTRUCTIVE ACTION MODE PILL (Move / Attack / Ability Target)
// Anchored top-center clear of Terrain Height HUD and Zoom/Rotate HUD stack.
// ============================================================================

export interface ActionModePillProps {
  interactionMode: VeyrathInteractionMode;
  selectedAbilityId: VeyrathAbilityId | null;
  onCancel: () => void;
}

export function ActionModePill({
  interactionMode,
  selectedAbilityId,
  onCancel,
}: ActionModePillProps) {
  if (
    interactionMode !== 'move_select' &&
    interactionMode !== 'attack_select' &&
    interactionMode !== 'ability_target' &&
    interactionMode !== 'item_target'
  ) {
    return null;
  }

  let badge = '';
  let detail = '';
  let accentClass = 'border-[#36e6c2]/55 text-[#36e6c2]';

  if (interactionMode === 'move_select') {
    badge = 'MOVE';
    detail = 'Tap highlighted tile';
    accentClass = 'border-[#36e6c2]/55 text-[#36e6c2]';
  } else if (interactionMode === 'attack_select') {
    badge = 'ATTACK';
    detail = 'No targets in preview';
    accentClass = 'border-[#e85d75]/55 text-[#f09aa7]';
  } else if (interactionMode === 'item_target') {
    badge = 'ITEM';
    detail = 'No targets in preview';
    accentClass = 'border-[#d4a259]/60 text-[#f0c47a]';
  } else {
    const ab = VEYRATH_PREVIEW_ABILITIES.find(
      (a) => a.id === selectedAbilityId,
    );
    badge = ab ? ab.name.toUpperCase() : 'ABILITY';
    detail = ab ? `${ab.peCost} PE · Preview` : 'Preview';
    accentClass = 'border-[#d4a259]/60 text-[#f0c47a]';
  }

  return (
    <div
      data-testid="action-mode-pill"
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      style={{
        top: 'calc(env(safe-area-inset-top, 0px) + 10px)',
        WebkitTouchCallout: 'none',
      }}
      className={`absolute left-1/2 -translate-x-1/2 z-30 pointer-events-auto touch-none select-none max-w-[min(340px,calc(100%-210px))] flex items-center gap-2 rounded-lg bg-[#081017]/94 border px-2.5 py-1 shadow-[0_6px_18px_rgba(0,0,0,0.65)] backdrop-blur-sm ${accentClass}`}>
      <div className="min-w-0 flex items-center gap-1.5 text-[10px] sm:text-[11px] leading-tight truncate">
        <span
          className="font-bold tracking-wider shrink-0"
          style={{fontFamily: "'Silkscreen', monospace"}}>
          {badge}
        </span>
        <span className="text-[#7f9aa3]" aria-hidden="true">
          —
        </span>
        <span className="text-[#e2f3ef] truncate">{detail}</span>
      </div>

      <button
        type="button"
        data-testid="action-mode-cancel-btn"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onCancel}
        className="shrink-0 min-h-[32px] px-2.5 py-1 rounded-md border border-[#d4a259]/50 bg-[#1a1510] hover:bg-[#292016] active:bg-[#382b1d] text-[#f5ddb2] text-[10px] font-bold tracking-wide transition-colors cursor-pointer">
        Cancel
      </button>
    </div>
  );
}
