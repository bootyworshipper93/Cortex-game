/**
 * Stage 2 & Milestone 2 (Experiment 1) — Controlled Single-Light Local
 * Environmental Lighting & Reversible Height-Step Occlusion (`localLighting.ts`).
 *
 * Pure, isolated analytical per-surface local environmental lighting data,
 * optional world-space 3D terrain height-step transmission evaluator, and
 * stationary surface irradiance cache built once per mode (zero per-frame
 * grid scans, zero battlefield mutations).
 */

import type {BattlefieldGrid} from './src/battlefield';

export interface TerrainLightOcclusionConfig {
  /** Soft indirect light transmission floor for deeply occluded surfaces (0..1). */
  readonly indirectFloor: number;
  /** Extra modest shelter reduction when a ray passes through thick/tall elevation mass (0..0.15). */
  readonly deepMassExtraShelter: number;
  /** Vertical clearance below blocker lip where grazing attenuation begins (elevation units). */
  readonly penumbraBelowLip: number;
  /** Vertical penetration behind blocker where occlusion reaches full indirect floor (elevation units). */
  readonly penumbraFullDepth: number;
  /** Horizontal sample density per tile unit along the 3D ray. */
  readonly samplesPerTile: number;
}

export const DEFAULT_TERRAIN_LIGHT_OCCLUSION_CONFIG: TerrainLightOcclusionConfig =
  {
    indirectFloor: 0.18,
    deepMassExtraShelter: 0.06,
    penumbraBelowLip: 0.14,
    penumbraFullDepth: 0.48,
    samplesPerTile: 6,
  } as const;

export interface LightOcclusionExcludeTile {
  readonly col: number;
  readonly row: number;
}

export interface EnvironmentLightSource {
  readonly id: string;
  readonly col: number;
  readonly row: number;
  readonly elevation: number;
  readonly heightOffset: number;
  readonly rgb: readonly [number, number, number];
  readonly radius: number;
  readonly intensity: number;
  readonly zFalloffWeight: number;
}

export const STAGE2_CAVERN_TEST_LIGHT: EnvironmentLightSource = {
  id: 'stage2_cavern_pocket_light',
  col: 3,
  row: 7,
  elevation: 0,
  heightOffset: 0.55,
  rgb: [88, 192, 208],
  radius: 3.8,
  intensity: 0.25,
  zFalloffWeight: 0.9,
} as const;

export const STAGE2_CAVERN_TEST_LIGHTS: readonly EnvironmentLightSource[] = [
  STAGE2_CAVERN_TEST_LIGHT,
];

export const LOCAL_LIGHT_CULL_THRESHOLD = 0.005;

/**
 * Exact tile corner offsets matching `TILE_CORNER_OFFSETS` in `IsoPreviewEngine.ts`:
 *   index 0 -> verts[0] = (col - 0.5, row - 0.5)
 *   index 1 -> verts[1] = (col + 0.5, row - 0.5)
 *   index 2 -> verts[2] = (col + 0.5, row + 0.5)
 *   index 3 -> verts[3] = (col - 0.5, row + 0.5)
 */
const TILE_CORNER_GRID_OFFSETS: readonly (readonly [number, number])[] = [
  [-0.5, -0.5],
  [0.5, -0.5],
  [0.5, 0.5],
  [-0.5, 0.5],
];

/**
 * Exact outward cardinal edge normals & neighbor offsets matching `TILE_EDGE_NEIGHBORS`
 * in `IsoPreviewEngine.ts` where edge `k` spans `verts[k]` (start) -> `verts[(k + 1) % 4]` (end):
 *   k=0: North (0, -1)
 *   k=1: East  (1,  0)
 *   k=2: South (0,  1)
 *   k=3: West  (-1, 0)
 */
const TILE_EDGE_OUTWARD_NORMALS: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

/**
 * Smooth cubic Hermite falloff: 1 at normalizedDist = 0, exact 0 at normalizedDist >= 1,
 * with zero derivative at both endpoints (no sharp center spike, no visible outer ring).
 * Kept modular so stepped quantization can be evaluated cleanly in a later experiment.
 */
export function evaluateSmoothCubicFalloff(normalizedDist: number): number {
  if (!Number.isFinite(normalizedDist) || normalizedDist >= 1) return 0;
  if (normalizedDist <= 0) return 1;
  const u = 1 - normalizedDist;
  return u * u * (3 - 2 * u);
}

/**
 * Pure world-space 3D terrain height-step light transmission evaluator in grid
 * coordinates `(col, row, elevation)`. Completely camera-angle invariant across
 * all four rotations. Returns a smooth transmission factor in `[effectiveFloor, 1.0]`
 * with grazing penumbra attenuation over elevated terrain lips and modest extra
 * shelter behind thick multi-tile rock masses.
 */
export function evaluateTerrainLightTransmission(
  grid: BattlefieldGrid,
  lightX: number,
  lightY: number,
  lightZ: number,
  targetX: number,
  targetY: number,
  targetZ: number,
  config: TerrainLightOcclusionConfig = DEFAULT_TERRAIN_LIGHT_OCCLUSION_CONFIG,
  excludeTile?: LightOcclusionExcludeTile,
): number {
  const dx = targetX - lightX;
  const dy = targetY - lightY;
  const horizDist = Math.hypot(dx, dy);
  if (!Number.isFinite(horizDist) || horizDist < 0.08) {
    return 1.0;
  }

  const samplesPerTile = Math.max(1, config.samplesPerTile);
  const steps = Math.max(6, Math.ceil(horizDist * samplesPerTile));
  const dz = targetZ - lightZ;
  const lightTileCol = Math.round(lightX);
  const lightTileRow = Math.round(lightY);

  let maxPenetration = -Infinity;
  let blockedSamples = 0;

  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const sx = lightX + dx * t;
    const sy = lightY + dy * t;
    const sz = lightZ + dz * t;
    const tileCol = Math.round(sx);
    const tileRow = Math.round(sy);

    if (tileCol === lightTileCol && tileRow === lightTileRow) {
      continue;
    }
    if (
      excludeTile &&
      tileCol === excludeTile.col &&
      tileRow === excludeTile.row
    ) {
      continue;
    }

    const tile = grid.getTile(tileCol, tileRow);
    if (!tile) {
      continue;
    }

    const blockerTop =
      tile.elevation +
      (tile.obstacle?.blocksLineOfSight ? tile.obstacle.height : 0);
    const penetration = blockerTop - sz;
    if (penetration > maxPenetration) {
      maxPenetration = penetration;
    }
    if (penetration > 0.25) {
      blockedSamples += 1;
    }
  }

  if (maxPenetration <= -config.penumbraBelowLip) {
    return 1.0;
  }

  const penumbraSpan = Math.max(
    1e-4,
    config.penumbraBelowLip + config.penumbraFullDepth,
  );
  const u = Math.max(
    0,
    Math.min(1, (maxPenetration + config.penumbraBelowLip) / penumbraSpan),
  );
  const s = u * u * (3 - 2 * u);
  const thickWeight = Math.min(
    1,
    blockedSamples / Math.max(1, samplesPerTile * 1.1),
  );
  const effectiveFloor = Math.max(
    0.1,
    config.indirectFloor - config.deepMassExtraShelter * thickWeight,
  );
  return 1.0 - s * (1.0 - effectiveFloor);
}

export interface CachedFloorTileLight {
  /** Corner irradiances strictly matching `verts[0..3]` in `IsoPreviewEngine.ts`. */
  readonly cornerIrradiance: readonly [number, number, number, number];
  readonly centerIrradiance: number;
  readonly maxIrradiance: number;
  readonly rgb: readonly [number, number, number];
}

export interface CachedCliffFaceLight {
  /** Top vertex at `verts[edgeIndex]` (`pRight` on camera-facing cliffs). */
  readonly topStartIrradiance: number;
  /** Top vertex at `verts[(edgeIndex + 1) % 4]` (`pLeft` on camera-facing cliffs). */
  readonly topEndIrradiance: number;
  /** Bottom vertex below `verts[edgeIndex]` (`pRight` base). */
  readonly bottomStartIrradiance: number;
  /** Bottom vertex below `verts[(edgeIndex + 1) % 4]` (`pLeft` base). */
  readonly bottomEndIrradiance: number;
  readonly maxIrradiance: number;
  readonly avgIrradiance: number;
  readonly rgb: readonly [number, number, number];
}

export interface StaticLocalLightCache {
  readonly floorByTileKey: ReadonlyMap<string, CachedFloorTileLight>;
  readonly cliffByFaceKey: ReadonlyMap<string, CachedCliffFaceLight>;
  readonly illuminatedFloorCount: number;
  readonly illuminatedCliffFaceCount: number;
}

function evaluateFloorSample(
  px: number,
  py: number,
  pz: number,
  light: EnvironmentLightSource,
): number {
  if (light.radius <= 0 || light.intensity <= 0) return 0;
  const lx = light.col;
  const ly = light.row;
  const lz = light.elevation + light.heightOffset;
  const dx = px - lx;
  const dy = py - ly;
  const dz = (pz - lz) * light.zFalloffWeight;
  const dist3d = Math.hypot(dx, dy, dz);
  const falloff = evaluateSmoothCubicFalloff(dist3d / light.radius);
  if (falloff <= 0) return 0;
  const upFactor = dz <= 0 ? 1 : Math.max(0.18, 1 / (1 + dz * 1.4));
  return light.intensity * falloff * upFactor;
}

function evaluateCliffSample(
  px: number,
  py: number,
  pz: number,
  nx: number,
  ny: number,
  light: EnvironmentLightSource,
): number {
  if (light.radius <= 0 || light.intensity <= 0) return 0;
  const lx = light.col;
  const ly = light.row;
  const lz = light.elevation + light.heightOffset;
  const toLx = lx - px;
  const toLy = ly - py;
  const toLz = lz - pz;

  // Back-facing cliff walls turned away from the light receive zero illumination.
  const dotN = toLx * nx + toLy * ny;
  if (dotN <= 0) return 0;

  const dzScaled = toLz * light.zFalloffWeight;
  const dist3d = Math.hypot(toLx, toLy, dzScaled);
  const falloff = evaluateSmoothCubicFalloff(dist3d / light.radius);
  if (falloff <= 0) return 0;

  const facingFactor = Math.min(1, (dotN / Math.max(1e-4, dist3d)) * 1.15);
  return light.intensity * falloff * facingFactor;
}

/**
 * Performs a single read-only analytical pass over `grid` to precompute and cull
 * stationary per-surface irradiance for floor diamonds and exposed vertical cliff faces.
 * When `occlusionConfig` is omitted, skips terrain occlusion completely (bit-for-bit
 * identical to Stage 2 unoccluded lighting). Never mutates `grid`.
 */
export function buildStaticLocalLightCache(
  grid: BattlefieldGrid,
  lights: readonly EnvironmentLightSource[],
  occlusionConfig?: TerrainLightOcclusionConfig,
): StaticLocalLightCache {
  const floorByTileKey = new Map<string, CachedFloorTileLight>();
  const cliffByFaceKey = new Map<string, CachedCliffFaceLight>();

  if (lights.length === 0) {
    return {
      floorByTileKey,
      cliffByFaceKey,
      illuminatedFloorCount: 0,
      illuminatedCliffFaceCount: 0,
    };
  }

  const FLOOR_OCCLUSION_INWARD_NUDGE = 0.08;
  const FLOOR_OCCLUSION_Z_LIFT = 0.08;
  const CLIFF_OCCLUSION_OUTWARD_NUDGE = 0.08;
  const CLIFF_OCCLUSION_TANGENT_INWARD_NUDGE = 0.08;
  const CLIFF_OCCLUSION_BOTTOM_Z_LIFT = 0.08;

  for (let row = 0; row < grid.rows; row++) {
    for (let col = 0; col < grid.cols; col++) {
      const tile = grid.getTile(col, row);
      if (!tile) continue;
      const elev = tile.elevation;
      const excludeTile: LightOcclusionExcludeTile = {col, row};

      // 1. Floor diamond irradiance at all 4 corners (verts[0..3]) + tile center
      let c0 = 0;
      let c1 = 0;
      let c2 = 0;
      let c3 = 0;
      let center = 0;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let wSum = 0;

      for (let i = 0; i < lights.length; i++) {
        const light = lights[i];
        const lx = light.col;
        const ly = light.row;
        const lz = light.elevation + light.heightOffset;

        const off0 = TILE_CORNER_GRID_OFFSETS[0];
        const off1 = TILE_CORNER_GRID_OFFSETS[1];
        const off2 = TILE_CORNER_GRID_OFFSETS[2];
        const off3 = TILE_CORNER_GRID_OFFSETS[3];

        let l0 = evaluateFloorSample(col + off0[0], row + off0[1], elev, light);
        let l1 = evaluateFloorSample(col + off1[0], row + off1[1], elev, light);
        let l2 = evaluateFloorSample(col + off2[0], row + off2[1], elev, light);
        let l3 = evaluateFloorSample(col + off3[0], row + off3[1], elev, light);
        let lCenter = evaluateFloorSample(col, row, elev, light);

        if (occlusionConfig) {
          const floorTargetZ = elev + FLOOR_OCCLUSION_Z_LIFT;
          if (l0 > 0) {
            const ox0 =
              col +
              (off0[0] > 0
                ? off0[0] - FLOOR_OCCLUSION_INWARD_NUDGE
                : off0[0] + FLOOR_OCCLUSION_INWARD_NUDGE);
            const oy0 =
              row +
              (off0[1] > 0
                ? off0[1] - FLOOR_OCCLUSION_INWARD_NUDGE
                : off0[1] + FLOOR_OCCLUSION_INWARD_NUDGE);
            l0 *= evaluateTerrainLightTransmission(
              grid,
              lx,
              ly,
              lz,
              ox0,
              oy0,
              floorTargetZ,
              occlusionConfig,
              excludeTile,
            );
          }
          if (l1 > 0) {
            const ox1 =
              col +
              (off1[0] > 0
                ? off1[0] - FLOOR_OCCLUSION_INWARD_NUDGE
                : off1[0] + FLOOR_OCCLUSION_INWARD_NUDGE);
            const oy1 =
              row +
              (off1[1] > 0
                ? off1[1] - FLOOR_OCCLUSION_INWARD_NUDGE
                : off1[1] + FLOOR_OCCLUSION_INWARD_NUDGE);
            l1 *= evaluateTerrainLightTransmission(
              grid,
              lx,
              ly,
              lz,
              ox1,
              oy1,
              floorTargetZ,
              occlusionConfig,
              excludeTile,
            );
          }
          if (l2 > 0) {
            const ox2 =
              col +
              (off2[0] > 0
                ? off2[0] - FLOOR_OCCLUSION_INWARD_NUDGE
                : off2[0] + FLOOR_OCCLUSION_INWARD_NUDGE);
            const oy2 =
              row +
              (off2[1] > 0
                ? off2[1] - FLOOR_OCCLUSION_INWARD_NUDGE
                : off2[1] + FLOOR_OCCLUSION_INWARD_NUDGE);
            l2 *= evaluateTerrainLightTransmission(
              grid,
              lx,
              ly,
              lz,
              ox2,
              oy2,
              floorTargetZ,
              occlusionConfig,
              excludeTile,
            );
          }
          if (l3 > 0) {
            const ox3 =
              col +
              (off3[0] > 0
                ? off3[0] - FLOOR_OCCLUSION_INWARD_NUDGE
                : off3[0] + FLOOR_OCCLUSION_INWARD_NUDGE);
            const oy3 =
              row +
              (off3[1] > 0
                ? off3[1] - FLOOR_OCCLUSION_INWARD_NUDGE
                : off3[1] + FLOOR_OCCLUSION_INWARD_NUDGE);
            l3 *= evaluateTerrainLightTransmission(
              grid,
              lx,
              ly,
              lz,
              ox3,
              oy3,
              floorTargetZ,
              occlusionConfig,
              excludeTile,
            );
          }
          if (lCenter > 0) {
            lCenter *= evaluateTerrainLightTransmission(
              grid,
              lx,
              ly,
              lz,
              col,
              row,
              floorTargetZ,
              occlusionConfig,
              excludeTile,
            );
          }
        }

        const lMax = Math.max(l0, l1, l2, l3, lCenter);
        if (lMax > 0) {
          c0 += l0;
          c1 += l1;
          c2 += l2;
          c3 += l3;
          center += lCenter;
          rSum += light.rgb[0] * lMax;
          gSum += light.rgb[1] * lMax;
          bSum += light.rgb[2] * lMax;
          wSum += lMax;
        }
      }

      const maxFloorIrr = Math.max(c0, c1, c2, c3, center);
      if (maxFloorIrr >= LOCAL_LIGHT_CULL_THRESHOLD && wSum > 0) {
        floorByTileKey.set(`${col},${row}`, {
          cornerIrradiance: [c0, c1, c2, c3],
          centerIrradiance: center,
          maxIrradiance: maxFloorIrr,
          rgb: [
            Math.round(rSum / wSum),
            Math.round(gSum / wSum),
            Math.round(bSum / wSum),
          ],
        });
      }

      // 2. Exposed vertical cliff face irradiance across all 4 cardinal edges
      for (let edgeIndex = 0; edgeIndex < 4; edgeIndex++) {
        const [nx, ny] = TILE_EDGE_OUTWARD_NORMALS[edgeIndex];
        const neighbor = grid.getTile(col + nx, row + ny);
        if (neighbor && neighbor.elevation >= elev) {
          continue;
        }

        const bottomElev = neighbor ? neighbor.elevation : elev - 0.75;
        const startOff = TILE_CORNER_GRID_OFFSETS[edgeIndex];
        const endOff = TILE_CORNER_GRID_OFFSETS[(edgeIndex + 1) % 4];
        const startX = col + startOff[0];
        const startY = row + startOff[1];
        const endX = col + endOff[0];
        const endY = row + endOff[1];

        // Cliff ray targets nudged 0.08 tiles outward along (nx, ny) into the open
        // neighbor side (plus slight tangent inset so corner edges don't graze adjacent walls).
        const tangentX = endX - startX;
        const tangentY = endY - startY;
        const occStartX =
          startX +
          nx * CLIFF_OCCLUSION_OUTWARD_NUDGE +
          tangentX * CLIFF_OCCLUSION_TANGENT_INWARD_NUDGE;
        const occStartY =
          startY +
          ny * CLIFF_OCCLUSION_OUTWARD_NUDGE +
          tangentY * CLIFF_OCCLUSION_TANGENT_INWARD_NUDGE;
        const occEndX =
          endX +
          nx * CLIFF_OCCLUSION_OUTWARD_NUDGE -
          tangentX * CLIFF_OCCLUSION_TANGENT_INWARD_NUDGE;
        const occEndY =
          endY +
          ny * CLIFF_OCCLUSION_OUTWARD_NUDGE -
          tangentY * CLIFF_OCCLUSION_TANGENT_INWARD_NUDGE;
        const occBotZ = bottomElev + CLIFF_OCCLUSION_BOTTOM_Z_LIFT;

        let topStart = 0;
        let topEnd = 0;
        let bottomStart = 0;
        let bottomEnd = 0;
        let crSum = 0;
        let cgSum = 0;
        let cbSum = 0;
        let cwSum = 0;

        for (let i = 0; i < lights.length; i++) {
          const light = lights[i];
          const lx = light.col;
          const ly = light.row;
          const lz = light.elevation + light.heightOffset;

          let lTopStart = evaluateCliffSample(
            startX,
            startY,
            elev,
            nx,
            ny,
            light,
          );
          let lTopEnd = evaluateCliffSample(
            endX,
            endY,
            elev,
            nx,
            ny,
            light,
          );
          let lBotStart = evaluateCliffSample(
            startX,
            startY,
            bottomElev,
            nx,
            ny,
            light,
          );
          let lBotEnd = evaluateCliffSample(
            endX,
            endY,
            bottomElev,
            nx,
            ny,
            light,
          );

          if (occlusionConfig) {
            if (lTopStart > 0) {
              lTopStart *= evaluateTerrainLightTransmission(
                grid,
                lx,
                ly,
                lz,
                occStartX,
                occStartY,
                elev,
                occlusionConfig,
                excludeTile,
              );
            }
            if (lTopEnd > 0) {
              lTopEnd *= evaluateTerrainLightTransmission(
                grid,
                lx,
                ly,
                lz,
                occEndX,
                occEndY,
                elev,
                occlusionConfig,
                excludeTile,
              );
            }
            if (lBotStart > 0) {
              lBotStart *= evaluateTerrainLightTransmission(
                grid,
                lx,
                ly,
                lz,
                occStartX,
                occStartY,
                occBotZ,
                occlusionConfig,
                excludeTile,
              );
            }
            if (lBotEnd > 0) {
              lBotEnd *= evaluateTerrainLightTransmission(
                grid,
                lx,
                ly,
                lz,
                occEndX,
                occEndY,
                occBotZ,
                occlusionConfig,
                excludeTile,
              );
            }
          }

          const lMax = Math.max(lTopStart, lTopEnd, lBotStart, lBotEnd);
          if (lMax > 0) {
            topStart += lTopStart;
            topEnd += lTopEnd;
            bottomStart += lBotStart;
            bottomEnd += lBotEnd;
            crSum += light.rgb[0] * lMax;
            cgSum += light.rgb[1] * lMax;
            cbSum += light.rgb[2] * lMax;
            cwSum += lMax;
          }
        }

        const maxCliffIrr = Math.max(topStart, topEnd, bottomStart, bottomEnd);
        if (maxCliffIrr >= LOCAL_LIGHT_CULL_THRESHOLD && cwSum > 0) {
          cliffByFaceKey.set(`${col},${row},${edgeIndex}`, {
            topStartIrradiance: topStart,
            topEndIrradiance: topEnd,
            bottomStartIrradiance: bottomStart,
            bottomEndIrradiance: bottomEnd,
            maxIrradiance: maxCliffIrr,
            avgIrradiance: (topStart + topEnd + bottomStart + bottomEnd) * 0.25,
            rgb: [
              Math.round(crSum / cwSum),
              Math.round(cgSum / cwSum),
              Math.round(cbSum / cwSum),
            ],
          });
        }
      }
    }
  }

  return {
    floorByTileKey,
    cliffByFaceKey,
    illuminatedFloorCount: floorByTileKey.size,
    illuminatedCliffFaceCount: cliffByFaceKey.size,
  };
}
