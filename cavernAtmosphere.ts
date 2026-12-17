/**
 * Contrast Phase — Experiment 3: Light-Revealed Atmosphere (`cavernAtmosphere.ts`)
 * ("2.5HD Fusion — Sculpted Pixel Diorama")
 *
 * Lightweight, deterministic, zero-per-frame-allocation world-space suspended dust
 * and fine mineral fragment system driven strictly by the active `BattlefieldGrid`
 * and `EnvironmentLightSource[]` list (zero hardcoded coordinates).
 *
 * Motes drift slowly along irregular multi-axis subterranean paths, respect solid
 * floor, cliff, and blocking obstacle clearances, and perform throttled 3D local-light
 * & height-step occlusion sampling so particles remain whisper-quiet in dark recesses
 * and catch subtle mineral light only when drifting through illuminated air.
 */

import {CAVERN_ATMOSPHERE_CONFIG} from './constants';
import {
  DEFAULT_TERRAIN_LIGHT_OCCLUSION_CONFIG,
  evaluateSmoothCubicFalloff,
  evaluateTerrainLightTransmission,
  type EnvironmentLightSource,
} from './localLighting';
import type {BattlefieldGrid} from './src/battlefield';

export type AtmosphericParticleKind = 'dust' | 'mineral_fleck';

export interface CavernAtmosphericParticle {
  readonly id: number;
  readonly kind: AtmosphericParticleKind;
  /** Depth tier: 0 = deep/fine (1px), 1 = mid (1-2px), 2 = near/mineral (2x1 or 2px crisp). */
  readonly depthTier: 0 | 1 | 2;
  /** Anchor world coordinates around which the mote performs slow irregular drift. */
  readonly anchorCol: number;
  readonly anchorRow: number;
  readonly anchorZ: number;
  /** Drift orbital radii (world tiles / elevation units). */
  readonly wanderRadiusCol: number;
  readonly wanderRadiusRow: number;
  readonly wanderRadiusZ: number;
  /** Incommensurate frequencies & phases for slow non-uniform organic drift (never snowfall). */
  readonly freqCol: number;
  readonly freqRow: number;
  readonly freqZ: number;
  readonly phaseCol: number;
  readonly phaseRow: number;
  readonly phaseZ: number;
  readonly pulseFreq: number;
  readonly pulsePhase: number;
  /** Per-particle subtle base visibility factor (0.55..1.0). */
  readonly baseVisibility: number;
  /** Current live world position (mutated in-place, zero allocations). */
  col: number;
  row: number;
  z: number;
  /** Cached localized lighting sample (re-evaluated on throttle or invalidation). */
  lightIrradiance: number;
  /** Source-intensity normalized local illumination (0..1.25) so falloff & occlusion span full readable range. */
  normalizedLight: number;
  lightR: number;
  lightG: number;
  lightB: number;
  nextLightSampleTime: number;
  /** False when position falls outside playable bounds or inside solid blocking obstacle geometry. */
  visibleInAir: boolean;
}

const ATMOSPHERE_PRNG_SEED = 0x51c07e51;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/**
 * Pure deterministic Mulberry32 PRNG so particle placement and trajectories remain
 * 100% repeatable across loads and camera rotations with zero random popping.
 */
function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function tileBordersElevationStep(
  grid: BattlefieldGrid,
  col: number,
  row: number,
  elev: number,
): boolean {
  const n0 = grid.getTile(col + 1, row);
  if (n0 && n0.elevation !== elev) return true;
  const n1 = grid.getTile(col - 1, row);
  if (n1 && n1.elevation !== elev) return true;
  const n2 = grid.getTile(col, row + 1);
  if (n2 && n2.elevation !== elev) return true;
  const n3 = grid.getTile(col, row - 1);
  if (n3 && n3.elevation !== elev) return true;
  return false;
}

export class CavernAtmosphereSystem {
  private readonly particles: CavernAtmosphericParticle[] = [];
  private elapsedSec = 0;
  private forceLightResample = true;
  private lastLocalLightingEnabled: boolean | null = null;
  private lastOcclusionEnabled: boolean | null = null;

  /**
   * Deterministically seeds the pre-allocated particle pool from the active grid
   * dimensions, elevation pockets/transitions, and active `EnvironmentLightSource` array.
   * Called once on initialization (or if grid / light list changes).
   */
  public rebuildPool(
    grid: BattlefieldGrid,
    lights: readonly EnvironmentLightSource[],
  ): void {
    this.particles.length = 0;
    this.elapsedSec = 0;
    this.forceLightResample = true;
    this.lastLocalLightingEnabled = null;
    this.lastOcclusionEnabled = null;

    if (grid.cols <= 1 || grid.rows <= 1) {
      return;
    }

    const rng = createMulberry32(ATMOSPHERE_PRNG_SEED);
    const cfg = CAVERN_ATMOSPHERE_CONFIG;
    const minAnchorCol = 0.35;
    const maxAnchorCol = Math.max(minAnchorCol, grid.cols - 1.35);
    const minAnchorRow = 0.35;
    const maxAnchorRow = Math.max(minAnchorRow, grid.rows - 1.35);

    const resolveSafeAnchorZ = (
      col: number,
      row: number,
      desiredZ: number,
    ): number => {
      const host = grid.getTile(Math.round(col), Math.round(row));
      const hostElev = host?.elevation ?? 0;
      let minZ = hostElev + cfg.minClearanceAboveTile + 0.14;
      if (
        host?.obstacle &&
        (host.obstacle.blocksMovement || host.obstacle.blocksLineOfSight)
      ) {
        const d = Math.hypot(col - host.col, row - host.row);
        if (d < 0.48) {
          minZ = Math.max(
            minZ,
            hostElev + host.obstacle.height + cfg.obstacleHeightClearance + 0.1,
          );
        }
      }
      return Math.max(minZ, desiredZ);
    };

    const createParticle = (
      id: number,
      kind: AtmosphericParticleKind,
      depthTier: 0 | 1 | 2,
      anchorCol: number,
      anchorRow: number,
      anchorZ: number,
      wanderRadiusCol: number,
      wanderRadiusRow: number,
      wanderRadiusZ: number,
    ): CavernAtmosphericParticle => {
      const speedCol =
        cfg.driftSpeedMin + rng() * (cfg.driftSpeedMax - cfg.driftSpeedMin);
      const speedRow =
        cfg.driftSpeedMin + rng() * (cfg.driftSpeedMax - cfg.driftSpeedMin);
      // Incommensurate angular frequencies scaled by wander radii for slow irregular air drift
      const freqCol = clamp(speedCol / Math.max(0.28, wanderRadiusCol), 0.11, 0.28);
      const freqRow = clamp(
        (speedRow / Math.max(0.28, wanderRadiusRow)) * 0.917,
        0.11,
        0.28,
      );
      const freqZ = 0.14 + rng() * 0.16;

      return {
        id,
        kind,
        depthTier,
        anchorCol,
        anchorRow,
        anchorZ,
        wanderRadiusCol,
        wanderRadiusRow,
        wanderRadiusZ,
        freqCol,
        freqRow,
        freqZ,
        phaseCol: rng() * Math.PI * 2,
        phaseRow: rng() * Math.PI * 2,
        phaseZ: rng() * Math.PI * 2,
        pulseFreq: 0.36 + rng() * 0.42,
        pulsePhase: rng() * Math.PI * 2,
        baseVisibility: 0.55 + rng() * 0.45,
        col: anchorCol,
        row: anchorRow,
        z: anchorZ,
        lightIrradiance: 0,
        normalizedLight: 0,
        lightR: cfg.dustBaseRgb[0],
        lightG: cfg.dustBaseRgb[1],
        lightB: cfg.dustBaseRgb[2],
        nextLightSampleTime: 0,
        visibleInAir: true,
      };
    };

    // Collect organic cavern pocket/cliff-transition cluster anchors without hardcoding coordinates
    const clusterCandidates: Array<{col: number; row: number}> = [];
    for (let r = 1; r < grid.rows - 1; r += 1) {
      for (let c = 1; c < grid.cols - 1; c += 1) {
        const tile = grid.getTile(c, r);
        if (!tile) continue;
        if (
          tile.elevation === 0 ||
          tileBordersElevationStep(grid, c, r, tile.elevation)
        ) {
          clusterCandidates.push({col: c, row: r});
        }
      }
    }

    const clusterCenters: Array<{col: number; row: number}> = [];
    const targetClusters = Math.min(5, Math.max(2, clusterCandidates.length));
    for (let k = 0; k < targetClusters && clusterCandidates.length > 0; k += 1) {
      let picked: {col: number; row: number} | null = null;
      for (let attempt = 0; attempt < 18; attempt += 1) {
        const idx = Math.floor(rng() * clusterCandidates.length);
        const cand = clusterCandidates[idx];
        let tooClose = false;
        for (let j = 0; j < clusterCenters.length; j += 1) {
          const prev = clusterCenters[j];
          if (Math.hypot(cand.col - prev.col, cand.row - prev.row) < 2.4) {
            tooClose = true;
            break;
          }
        }
        if (!tooClose || attempt === 17) {
          picked = cand;
          break;
        }
      }
      if (picked) {
        clusterCenters.push(picked);
      }
    }

    let nextId = 0;

    // Group A — Sparse Ambient Suspended Dust (organic clustered rejection sampling)
    const ambientTarget = Math.min(cfg.ambientParticleCount, cfg.maxParticles);
    for (let i = 0; i < ambientTarget; i += 1) {
      let chosenCol = minAnchorCol + rng() * (maxAnchorCol - minAnchorCol);
      let chosenRow = minAnchorRow + rng() * (maxAnchorRow - minAnchorRow);

      for (let attempt = 0; attempt < 16; attempt += 1) {
        let candCol: number;
        let candRow: number;
        if (clusterCenters.length > 0 && rng() < 0.62) {
          const cc =
            clusterCenters[Math.floor(rng() * clusterCenters.length)];
          const angle = rng() * Math.PI * 2;
          const dist = 0.45 + Math.pow(rng(), 0.72) * 2.45;
          candCol = clamp(
            cc.col + Math.cos(angle) * dist,
            minAnchorCol,
            maxAnchorCol,
          );
          candRow = clamp(
            cc.row + Math.sin(angle) * dist,
            minAnchorRow,
            maxAnchorRow,
          );
        } else {
          candCol = minAnchorCol + rng() * (maxAnchorCol - minAnchorCol);
          candRow = minAnchorRow + rng() * (maxAnchorRow - minAnchorRow);
        }

        // Reject regular-clump overlap with previously placed ambient motes
        let crowded = false;
        for (let j = 0; j < this.particles.length; j += 1) {
          const other = this.particles[j];
          if (
            Math.hypot(candCol - other.anchorCol, candRow - other.anchorRow) <
            0.85
          ) {
            crowded = true;
            break;
          }
        }
        if (!crowded || attempt === 15) {
          chosenCol = candCol;
          chosenRow = candRow;
          break;
        }
      }

      const hostTile = grid.getTile(
        Math.round(chosenCol),
        Math.round(chosenRow),
      );
      const hostElev = hostTile?.elevation ?? 0;
      const desiredZ = hostElev + 0.35 + rng() * 2.0;
      const anchorZ = resolveSafeAnchorZ(chosenCol, chosenRow, desiredZ);

      const kind: AtmosphericParticleKind =
        rng() < 0.74 ? 'dust' : 'mineral_fleck';
      const tierRoll = rng();
      const depthTier: 0 | 1 | 2 =
        kind === 'mineral_fleck'
          ? tierRoll < 0.55
            ? 1
            : 2
          : tierRoll < 0.52
            ? 0
            : tierRoll < 0.88
              ? 1
              : 2;

      this.particles.push(
        createParticle(
          nextId,
          kind,
          depthTier,
          chosenCol,
          chosenRow,
          anchorZ,
          0.35 + rng() * 0.6,
          0.35 + rng() * 0.6,
          0.12 + rng() * 0.2,
        ),
      );
      nextId += 1;
    }

    // Group B — Dynamic Light-Zone Air Motes seeded around every active light source
    // Uses golden-angle azimuth decoupled from shuffled stratified radial shells + open-air
    // obstacle-aware anchor rejection so motes naturally surround each light source in open air.
    for (let lIdx = 0; lIdx < lights.length; lIdx += 1) {
      const light = lights[lIdx];
      if (light.radius <= 0 || light.intensity <= 0) continue;
      const countForLight = Math.min(
        cfg.lightZoneParticlesPerLight,
        cfg.maxParticles - this.particles.length,
      );
      if (countForLight <= 0) break;

      const minOpenR = Math.max(0.55, light.radius * 0.145);
      const innerRingEnd = Math.max(minOpenR + 0.15, light.radius * 0.355);
      const midRingEnd = Math.max(innerRingEnd + 0.2, light.radius * 0.62);
      const coreOuterEnd = Math.max(midRingEnd + 0.2, light.radius * 0.85);
      const fringeOuterEnd = Math.max(coreOuterEnd + 0.15, light.radius * 1.05);

      // Build stratified radial shells (~75% inside 0.85 * light.radius across inner/mid/outer rings,
      // ~25% crossing the outer falloff boundary 0.85..1.05 * light.radius), then shuffle independently.
      const coreCount = Math.max(1, Math.round(countForLight * 0.75));
      const innerCount = Math.max(1, Math.round(coreCount * 0.36));
      const midCount = Math.max(1, Math.round(coreCount * 0.42));
      const outerCoreCount = Math.max(0, coreCount - innerCount - midCount);
      const fringeCount = Math.max(0, countForLight - coreCount);

      const radialShells: number[] = [];
      for (let k = 0; k < innerCount; k += 1) {
        const u = (k + rng()) / innerCount;
        radialShells.push(minOpenR + (innerRingEnd - minOpenR) * u);
      }
      for (let k = 0; k < midCount; k += 1) {
        const u = (k + rng()) / midCount;
        radialShells.push(innerRingEnd + (midRingEnd - innerRingEnd) * u);
      }
      for (let k = 0; k < outerCoreCount; k += 1) {
        const u = (k + rng()) / Math.max(1, outerCoreCount);
        radialShells.push(midRingEnd + (coreOuterEnd - midRingEnd) * u);
      }
      for (let k = 0; k < fringeCount; k += 1) {
        const u = (k + rng()) / Math.max(1, fringeCount);
        radialShells.push(coreOuterEnd + (fringeOuterEnd - coreOuterEnd) * u);
      }
      // Deterministic Fisher-Yates shuffle to completely decouple radial band from golden-angle index
      for (let k = radialShells.length - 1; k > 0; k -= 1) {
        const j = Math.floor(rng() * (k + 1));
        const tmp = radialShells[k];
        radialShells[k] = radialShells[j];
        radialShells[j] = tmp;
      }

      const phaseOffset = rng() * Math.PI * 2;

      for (let i = 0; i < countForLight; i += 1) {
        const baseAngle =
          phaseOffset + i * GOLDEN_ANGLE + (rng() - 0.5) * 0.35;
        const baseDist = radialShells[i] ?? minOpenR;

        let anchorCol = clamp(
          light.col + Math.cos(baseAngle) * baseDist,
          minAnchorCol,
          maxAnchorCol,
        );
        let anchorRow = clamp(
          light.row + Math.sin(baseAngle) * baseDist,
          minAnchorRow,
          maxAnchorRow,
        );

        // Open-air & obstacle-aware anchor rejection (up to 8 deterministic nudges)
        for (let attempt = 0; attempt <= 8; attempt += 1) {
          const tryAngle =
            attempt === 0
              ? baseAngle
              : baseAngle + attempt * GOLDEN_ANGLE * 0.65;
          const radialNudge =
            attempt === 0
              ? 0
              : (attempt % 2 === 1 ? 0.32 : -0.22) * ((attempt + 1) >> 1);
          const tryDist = clamp(
            baseDist + radialNudge,
            minOpenR,
            fringeOuterEnd,
          );
          const rawCol = light.col + Math.cos(tryAngle) * tryDist;
          const rawRow = light.row + Math.sin(tryAngle) * tryDist;

          const inAnchorBounds =
            rawCol >= minAnchorCol &&
            rawCol <= maxAnchorCol &&
            rawRow >= minAnchorRow &&
            rawRow <= maxAnchorRow;
          const candCol = clamp(rawCol, minAnchorCol, maxAnchorCol);
          const candRow = clamp(rawRow, minAnchorRow, maxAnchorRow);
          const hostTile = grid.getTile(
            Math.round(candCol),
            Math.round(candRow),
          );

          const nearLightCore =
            Math.hypot(candCol - light.col, candRow - light.row) < 0.48;
          const hitsBlockingObstacle =
            hostTile?.obstacle !== undefined &&
            (hostTile.obstacle.blocksMovement ||
              hostTile.obstacle.blocksLineOfSight) &&
            Math.hypot(candCol - hostTile.col, candRow - hostTile.row) < 0.48;

          if (
            (inAnchorBounds && hostTile && !nearLightCore && !hitsBlockingObstacle) ||
            attempt === 8
          ) {
            anchorCol = candCol;
            anchorRow = candRow;
            break;
          }
        }

        const hostTile = grid.getTile(
          Math.round(anchorCol),
          Math.round(anchorRow),
        );
        const hostElev = hostTile?.elevation ?? 0;
        const desiredZ =
          hostElev >= 2
            ? hostElev + 0.42 + rng() * 0.65
            : hostElev + 0.48 + rng() * 1.15;
        const anchorZ = resolveSafeAnchorZ(anchorCol, anchorRow, desiredZ);

        // Balanced mix: ~45% dust (tier 0: 35%, tier 1: 65%) and ~55% mineral_fleck (tier 1: 55%, tier 2: 45%)
        const isFleck = rng() < 0.55;
        const kind: AtmosphericParticleKind = isFleck
          ? 'mineral_fleck'
          : 'dust';
        const depthTier: 0 | 1 | 2 = isFleck
          ? rng() < 0.55
            ? 1
            : 2
          : rng() < 0.35
            ? 0
            : 1;

        this.particles.push(
          createParticle(
            nextId,
            kind,
            depthTier,
            anchorCol,
            anchorRow,
            anchorZ,
            0.34 + rng() * 0.46,
            0.34 + rng() * 0.46,
            0.12 + rng() * 0.16,
          ),
        );
        nextId += 1;
      }
    }

    // Stagger initial light re-sample timestamps uniformly across one sample interval
    const total = this.particles.length;
    for (let i = 0; i < total; i += 1) {
      this.particles[i].nextLightSampleTime =
        (i / Math.max(1, total)) * cfg.lightSampleIntervalSec;
    }
  }

  /**
   * Marks cached per-particle light & occlusion samples dirty so the next `update()`
   * re-evaluates all particles immediately (zero lag on Occlusion/Props/Lighting toggles).
   */
  public invalidateLighting(): void {
    this.forceLightResample = true;
  }

  /**
   * Advances world-space drift, checks solid floor/cliff/obstacle clearance, and updates
   * throttled 3D local-light irradiance and terrain occlusion strictly in-place (zero allocations).
   */
  public update(
    dtSec: number,
    grid: BattlefieldGrid,
    lights: readonly EnvironmentLightSource[],
    localLightingEnabled: boolean,
    occlusionEnabled: boolean,
  ): void {
    if (!Number.isFinite(dtSec) || dtSec < 0) {
      return;
    }
    const clampedDt = Math.min(0.05, dtSec);
    this.elapsedSec += clampedDt;

    if (
      this.lastLocalLightingEnabled !== localLightingEnabled ||
      this.lastOcclusionEnabled !== occlusionEnabled
    ) {
      this.forceLightResample = true;
      this.lastLocalLightingEnabled = localLightingEnabled;
      this.lastOcclusionEnabled = occlusionEnabled;
    }

    const cfg = CAVERN_ATMOSPHERE_CONFIG;
    const minCol = 0.15;
    const maxCol = Math.max(minCol, grid.cols - 1.15);
    const minRow = 0.15;
    const maxRow = Math.max(minRow, grid.rows - 1.15);
    const t = this.elapsedSec;
    const forceResample = this.forceLightResample;
    const lightCount = lights.length;
    const count = this.particles.length;

    // Zero-allocation normalization peak across active lights
    let maxActiveIntensity = 0.05;
    for (let lIdx = 0; lIdx < lightCount; lIdx += 1) {
      const light = lights[lIdx];
      if (light.radius > 0 && light.intensity > maxActiveIntensity) {
        maxActiveIntensity = light.intensity;
      }
    }

    for (let i = 0; i < count; i += 1) {
      const p = this.particles[i];

      // Slow irregular multi-axis subterranean drift (never directional snowfall)
      const rawCol =
        p.anchorCol +
        Math.sin(t * p.freqCol + p.phaseCol) * p.wanderRadiusCol * 0.78 +
        Math.cos(t * p.freqCol * 0.618 + p.phaseRow) * p.wanderRadiusCol * 0.22;
      const rawRow =
        p.anchorRow +
        Math.sin(t * p.freqRow + p.phaseRow) * p.wanderRadiusRow * 0.78 +
        Math.sin(t * p.freqRow * 0.732 + p.phaseZ) * p.wanderRadiusRow * 0.22;
      const desiredZ =
        p.anchorZ + Math.sin(t * p.freqZ + p.phaseZ) * p.wanderRadiusZ;

      p.col = clamp(rawCol, minCol, maxCol);
      p.row = clamp(rawRow, minRow, maxRow);

      // Terrain-following open-air floor clearance + strict blocking obstacle clearance
      const hostCol = Math.round(p.col);
      const hostRow = Math.round(p.row);
      const hostTile = grid.getTile(hostCol, hostRow);
      if (!hostTile) {
        p.z = desiredZ;
        p.visibleInAir = false;
        p.nextLightSampleTime = 0;
        continue;
      }

      const minAirZ = hostTile.elevation + cfg.minClearanceAboveTile;
      p.z = Math.max(desiredZ, minAirZ);

      if (
        hostTile.obstacle &&
        (hostTile.obstacle.blocksMovement ||
          hostTile.obstacle.blocksLineOfSight)
      ) {
        const horizDist = Math.hypot(p.col - hostTile.col, p.row - hostTile.row);
        if (horizDist < 0.44) {
          const obsCeiling =
            hostTile.elevation +
            hostTile.obstacle.height +
            cfg.obstacleHeightClearance;
          if (p.z < obsCeiling) {
            p.visibleInAir = false;
            p.nextLightSampleTime = 0;
            continue;
          }
        }
      }

      p.visibleInAir = true;

      // Throttled world-space local-light & terrain occlusion sampling
      if (!localLightingEnabled || lightCount === 0) {
        p.lightIrradiance = 0;
        p.normalizedLight = 0;
        p.lightR = cfg.dustBaseRgb[0];
        p.lightG = cfg.dustBaseRgb[1];
        p.lightB = cfg.dustBaseRgb[2];
        continue;
      }

      if (forceResample || t >= p.nextLightSampleTime) {
        let totalIrr = 0;
        let totalNormalized = 0;
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;

        for (let lIdx = 0; lIdx < lightCount; lIdx += 1) {
          const light = lights[lIdx];
          if (light.radius <= 0 || light.intensity <= 0) continue;

          const lx = light.col;
          const ly = light.row;
          const lz = light.elevation + light.heightOffset;
          const dx = p.col - lx;
          const dy = p.row - ly;
          const dz = (p.z - lz) * light.zFalloffWeight;
          const dist3d = Math.hypot(dx, dy, dz);
          const falloff = evaluateSmoothCubicFalloff(dist3d / light.radius);
          if (falloff <= 0) continue;

          const transmission = occlusionEnabled
            ? evaluateTerrainLightTransmission(
                grid,
                lx,
                ly,
                lz,
                p.col,
                p.row,
                p.z,
                DEFAULT_TERRAIN_LIGHT_OCCLUSION_CONFIG,
              )
            : 1.0;

          const irrad = light.intensity * falloff * transmission;
          if (irrad <= 0) continue;

          const normContrib =
            (light.intensity / maxActiveIntensity) * falloff * transmission;
          totalIrr += irrad;
          totalNormalized = Math.min(1.25, totalNormalized + normContrib);
          rSum += light.rgb[0] * irrad;
          gSum += light.rgb[1] * irrad;
          bSum += light.rgb[2] * irrad;
        }

        p.lightIrradiance = totalIrr;
        p.normalizedLight = totalNormalized;
        if (totalIrr > 1e-5) {
          p.lightR = Math.max(0, Math.min(255, Math.round(rSum / totalIrr)));
          p.lightG = Math.max(0, Math.min(255, Math.round(gSum / totalIrr)));
          p.lightB = Math.max(0, Math.min(255, Math.round(bSum / totalIrr)));
        } else {
          p.lightR = cfg.dustBaseRgb[0];
          p.lightG = cfg.dustBaseRgb[1];
          p.lightB = cfg.dustBaseRgb[2];
        }
        p.nextLightSampleTime = t + cfg.lightSampleIntervalSec;
      }
    }

    this.forceLightResample = false;
  }

  public getParticles(): readonly CavernAtmosphericParticle[] {
    return this.particles;
  }
}
