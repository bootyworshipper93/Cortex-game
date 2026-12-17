/**
 * Cortex Spire — Pure Battlefield Spatial & Exact Vertical DDA Line-of-Sight Queries
 * (Stage 2, Phase 2.1)
 *
 * Implements pure, stateless spatial queries over an immutable `BattlefieldGrid`:
 * - Signed and absolute elevation deltas
 * - Deterministic orthogonal neighbor lookup `[N, E, S, W]`
 * - Independent ground passability & LOS blocker height queries
 * - Exact Amanatides–Woo 2D grid DDA vertical Line-of-Sight with:
 *   - Unified cliff-lip boundary tests at both `from` exit and `to` entry
 *   - Exact tangent clearing (`zMin >= blockerTop - LOS_EPSILON`)
 *   - Permissive corner-pair blocking on exact grid vertex intersections
 *   - Exact symmetry `LOS(A, B).clear === LOS(B, A).clear` whenever
 *     `observerEyeHeight === targetBodyHeight`
 */

import {type BattlefieldGrid} from './grid';
import {
  DEFAULT_LOS_OBSERVER_EYE_HEIGHT,
  DEFAULT_LOS_TARGET_BODY_HEIGHT,
  LOS_EPSILON,
  type BattlefieldTile,
  type GridCoord,
  type LineOfSightBlocker,
  type LineOfSightOptions,
  type LineOfSightResult,
} from './types';

const ORTHOGONAL_OFFSETS: readonly (readonly [number, number])[] =
  Object.freeze([
    Object.freeze([0, -1] as const), // North
    Object.freeze([1, 0] as const), // East
    Object.freeze([0, 1] as const), // South
    Object.freeze([-1, 0] as const), // West
  ]);

function validateLosHeightOption(value: number, label: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError(
      `${label} must be a finite number >= 0 (received ${String(value)}).`,
    );
  }
  return value;
}

function makeFrozenResult(
  clear: boolean,
  from: Readonly<GridCoord>,
  to: Readonly<GridCoord>,
  observerHeight: number,
  targetHeight: number,
  blockedBy?: LineOfSightBlocker,
): LineOfSightResult {
  if (blockedBy !== undefined) {
    return Object.freeze({
      clear,
      from,
      to,
      observerHeight,
      targetHeight,
      blockedBy: Object.freeze(blockedBy),
    });
  }
  return Object.freeze({
    clear,
    from,
    to,
    observerHeight,
    targetHeight,
  });
}

/**
 * Returns the signed elevation difference `to.elevation - from.elevation`.
 * Throws `RangeError` if either coordinate is out of bounds.
 */
export function getElevationDelta(
  grid: BattlefieldGrid,
  from: GridCoord,
  to: GridCoord,
): number {
  const fromTile = grid.requireTile(from.col, from.row);
  const toTile = grid.requireTile(to.col, to.row);
  return toTile.elevation - fromTile.elevation;
}

/**
 * Returns the absolute elevation difference `|to.elevation - from.elevation|`.
 * Throws `RangeError` if either coordinate is out of bounds.
 */
export function getAbsoluteElevationDelta(
  grid: BattlefieldGrid,
  from: GridCoord,
  to: GridCoord,
): number {
  return Math.abs(getElevationDelta(grid, from, to));
}

/**
 * Returns in-bounds orthogonal neighbor tiles in deterministic
 * `[North (0,-1), East (+1,0), South (0,+1), West (-1,0)]` order.
 * Throws `RangeError` if `coord` itself is out of bounds.
 */
export function getOrthogonalNeighbors(
  grid: BattlefieldGrid,
  coord: GridCoord,
): readonly Readonly<BattlefieldTile>[] {
  grid.requireTile(coord.col, coord.row);
  const neighbors: Array<Readonly<BattlefieldTile>> = [];
  for (let i = 0; i < ORTHOGONAL_OFFSETS.length; i += 1) {
    const [dCol, dRow] = ORTHOGONAL_OFFSETS[i];
    const tile = grid.getTile(coord.col + dCol, coord.row + dRow);
    if (tile !== undefined) {
      neighbors.push(tile);
    }
  }
  return Object.freeze(neighbors);
}

/**
 * Returns `true` iff a ground unit may traverse `tile` (terrain passable and
 * no obstacle with `blocksMovement === true`).
 */
export function isTilePassableForGround(
  tile: Readonly<BattlefieldTile>,
): boolean {
  return tile.passable && tile.obstacle?.blocksMovement !== true;
}

/**
 * Returns the top vertical elevation of `tile` for Line-of-Sight occlusion:
 * `tile.elevation + (tile.obstacle?.blocksLineOfSight ? tile.obstacle.height : 0)`.
 */
export function getTileLosBlockerHeight(
  tile: Readonly<BattlefieldTile>,
): number {
  return (
    tile.elevation +
    (tile.obstacle?.blocksLineOfSight === true ? tile.obstacle.height : 0)
  );
}

/**
 * Performs an exact Amanatides–Woo 2D grid DDA vertical Line-of-Sight check
 * from `(from.col + 0.5, from.row + 0.5, z0)` to `(to.col + 0.5, to.row + 0.5, z1)`.
 */
export function checkLineOfSight(
  grid: BattlefieldGrid,
  from: GridCoord,
  to: GridCoord,
  options?: LineOfSightOptions,
): LineOfSightResult {
  const observerEyeHeight = validateLosHeightOption(
    options?.observerEyeHeight ?? DEFAULT_LOS_OBSERVER_EYE_HEIGHT,
    'observerEyeHeight',
  );
  const targetBodyHeight = validateLosHeightOption(
    options?.targetBodyHeight ?? DEFAULT_LOS_TARGET_BODY_HEIGHT,
    'targetBodyHeight',
  );

  const fromCoord: Readonly<GridCoord> = Object.freeze({
    col: from.col,
    row: from.row,
  });
  const toCoord: Readonly<GridCoord> = Object.freeze({
    col: to.col,
    row: to.row,
  });

  if (!grid.isInBounds(from.col, from.row)) {
    return makeFrozenResult(
      false,
      fromCoord,
      toCoord,
      observerEyeHeight,
      targetBodyHeight,
      {
        col: from.col,
        row: from.row,
        reason: 'out_of_bounds',
      },
    );
  }

  if (!grid.isInBounds(to.col, to.row)) {
    return makeFrozenResult(
      false,
      fromCoord,
      toCoord,
      observerEyeHeight,
      targetBodyHeight,
      {
        col: to.col,
        row: to.row,
        reason: 'out_of_bounds',
      },
    );
  }

  const fromTile = grid.requireTile(from.col, from.row);
  const toTile = grid.requireTile(to.col, to.row);
  const z0 = fromTile.elevation + observerEyeHeight;
  const z1 = toTile.elevation + targetBodyHeight;

  if (from.col === to.col && from.row === to.row) {
    return makeFrozenResult(true, fromCoord, toCoord, z0, z1);
  }

  const dx = to.col - from.col;
  const dy = to.row - from.row;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);
  const stepX = Math.sign(dx);
  const stepY = Math.sign(dy);

  let stepCountX = 0;
  let stepCountY = 0;
  let tMaxX = absDx === 0 ? Infinity : 0.5 / absDx;
  let tMaxY = absDy === 0 ? Infinity : 0.5 / absDy;

  const dz = z1 - z0;
  const rayHeightAt = (t: number): number => z0 + t * dz;

  // Unified Cliff-Lip Boundary Test — Exit of origin tile `from`
  const tExitFrom = Math.min(tMaxX, tMaxY);
  const zExitFrom = rayHeightAt(tExitFrom);
  if (zExitFrom < fromTile.elevation - LOS_EPSILON) {
    return makeFrozenResult(false, fromCoord, toCoord, z0, z1, {
      col: fromTile.col,
      row: fromTile.row,
      reason: 'terrain',
      blockerTop: fromTile.elevation,
      rayHeight: zExitFrom,
    });
  }

  let col = from.col;
  let row = from.row;
  const maxSteps = absDx + absDy;

  for (let iter = 0; iter < maxSteps && (col !== to.col || row !== to.row); iter += 1) {
    let tEnter: number;

    if (Math.abs(tMaxX - tMaxY) <= LOS_EPSILON) {
      // Exact grid-vertex corner intersection: permissive corner-pair rule + tangent clears
      const tCorner = 0.5 * (tMaxX + tMaxY);
      const zCorner = rayHeightAt(tCorner);
      const tileA = grid.requireTile(col + stepX, row);
      const tileB = grid.requireTile(col, row + stepY);
      const topA = getTileLosBlockerHeight(tileA);
      const topB = getTileLosBlockerHeight(tileB);

      if (
        zCorner < topA - LOS_EPSILON &&
        zCorner < topB - LOS_EPSILON
      ) {
        return makeFrozenResult(false, fromCoord, toCoord, z0, z1, {
          col: tileA.col,
          row: tileA.row,
          reason: 'corner',
          blockerTop: Math.min(topA, topB),
          rayHeight: zCorner,
          pairedCol: tileB.col,
          pairedRow: tileB.row,
        });
      }

      col += stepX;
      row += stepY;
      tEnter = tCorner;
      stepCountX += 1;
      stepCountY += 1;
      tMaxX = (stepCountX + 0.5) / absDx;
      tMaxY = (stepCountY + 0.5) / absDy;
    } else if (tMaxX < tMaxY) {
      tEnter = tMaxX;
      col += stepX;
      stepCountX += 1;
      tMaxX = (stepCountX + 0.5) / absDx;
    } else {
      tEnter = tMaxY;
      row += stepY;
      stepCountY += 1;
      tMaxY = (stepCountY + 0.5) / absDy;
    }

    // Target tile reached: Unified Cliff-Lip Boundary Test — Entry into `to`
    if (col === to.col && row === to.row) {
      const zEnterTo = rayHeightAt(tEnter);
      if (zEnterTo < toTile.elevation - LOS_EPSILON) {
        return makeFrozenResult(false, fromCoord, toCoord, z0, z1, {
          col: toTile.col,
          row: toTile.row,
          reason: 'terrain',
          blockerTop: toTile.elevation,
          rayHeight: zEnterTo,
        });
      }
      break;
    }

    // Intermediate tile occlusion test (exact tangent clears)
    const tile = grid.requireTile(col, row);
    const tExit = Math.min(tMaxX, tMaxY, 1.0);
    const zMin = Math.min(rayHeightAt(tEnter), rayHeightAt(tExit));
    const blockerTop = getTileLosBlockerHeight(tile);

    if (zMin < blockerTop - LOS_EPSILON) {
      return makeFrozenResult(false, fromCoord, toCoord, z0, z1, {
        col: tile.col,
        row: tile.row,
        reason: zMin < tile.elevation - LOS_EPSILON ? 'terrain' : 'obstacle',
        blockerTop,
        rayHeight: zMin,
      });
    }
  }

  return makeFrozenResult(true, fromCoord, toCoord, z0, z1);
}
