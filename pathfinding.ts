/**
 * Cortex Spire — Unified Weighted Dijkstra Pathfinder & Reachability Solver
 * (Stage 2, Phase 2.2)
 *
 * Pure, deterministic weighted grid pathfinding over an immutable
 * `BattlefieldGrid` with symmetrical `Height` elevation limits, per-tile
 * movement costs, passability & obstacle checks, optional `OccupancyQuery`,
 * and extensible `TraversalPolicy` hooks.
 */

import type {BattlefieldGrid} from './grid';
import {
  getAbsoluteElevationDelta,
  getOrthogonalNeighbors,
  isTilePassableForGround,
} from './queries';
import type {
  BattlefieldTile,
  GridCoord,
  MovementCapabilities,
  OccupancyQuery,
  PathfindingOptions,
  ReachabilityMap,
  ReachableTileEntry,
} from './types';

/** Canonical string map key for grid coordinates `(col, row)`. */
export function toTileKey(col: number, row: number): string {
  return `${col},${row}`;
}

function validateNonNegativeInteger(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new RangeError(
      `${label} must be a finite integer >= 0 (received ${String(value)}).`,
    );
  }
  return value;
}

function validateMovementCapabilities(
  capabilities: Readonly<MovementCapabilities>,
): {move: number; height: number} {
  if (capabilities === null || typeof capabilities !== 'object') {
    throw new RangeError('MovementCapabilities must be an object.');
  }
  const move = validateNonNegativeInteger(
    capabilities.move,
    'capabilities.move',
  );
  const height = validateNonNegativeInteger(
    capabilities.height,
    'capabilities.height',
  );
  return {move, height};
}

/**
 * Evaluates standard ground traversal admissibility from `from` to `to`:
 * - `to` is passable for ground units (`tile.passable && !tile.obstacle?.blocksMovement`)
 * - Symmetrical vertical elevation difference `|to.elevation - from.elevation| <= capabilities.height`
 * - `to` is not occupied according to optional `occupancy`
 *
 * Throws `RangeError` if `capabilities` contains invalid `move`/`height` or if
 * coordinates are out of bounds when evaluating elevation delta.
 */
export function canTraverseGroundStep(
  grid: BattlefieldGrid,
  from: Readonly<BattlefieldTile>,
  to: Readonly<BattlefieldTile>,
  capabilities: Readonly<MovementCapabilities>,
  occupancy?: OccupancyQuery,
): boolean {
  const {height} = validateMovementCapabilities(capabilities);
  if (!isTilePassableForGround(to)) {
    return false;
  }
  if (getAbsoluteElevationDelta(grid, from, to) > height) {
    return false;
  }
  if (occupancy?.isTileOccupied(to.col, to.row) === true) {
    return false;
  }
  return true;
}

interface DijkstraHeapNode {
  readonly col: number;
  readonly row: number;
  readonly cost: number;
  readonly steps: number;
  readonly order: number;
}

function compareHeapNodes(a: DijkstraHeapNode, b: DijkstraHeapNode): number {
  if (a.cost !== b.cost) {
    return a.cost - b.cost;
  }
  if (a.steps !== b.steps) {
    return a.steps - b.steps;
  }
  return a.order - b.order;
}

/** Lightweight zero-dependency binary min-heap ordered by `(cost, steps, order)`. */
class DijkstraMinHeap {
  private readonly items: DijkstraHeapNode[] = [];

  public get size(): number {
    return this.items.length;
  }

  public push(node: DijkstraHeapNode): void {
    const items = this.items;
    items.push(node);
    let idx = items.length - 1;
    while (idx > 0) {
      const parentIdx = (idx - 1) >> 1;
      if (compareHeapNodes(items[idx], items[parentIdx]) >= 0) {
        break;
      }
      const tmp = items[parentIdx];
      items[parentIdx] = items[idx];
      items[idx] = tmp;
      idx = parentIdx;
    }
  }

  public pop(): DijkstraHeapNode | undefined {
    const items = this.items;
    if (items.length === 0) {
      return undefined;
    }
    const min = items[0];
    const last = items.pop()!;
    if (items.length > 0) {
      items[0] = last;
      let idx = 0;
      const len = items.length;
      while (true) {
        const left = (idx << 1) + 1;
        const right = left + 1;
        let smallest = idx;
        if (
          left < len &&
          compareHeapNodes(items[left], items[smallest]) < 0
        ) {
          smallest = left;
        }
        if (
          right < len &&
          compareHeapNodes(items[right], items[smallest]) < 0
        ) {
          smallest = right;
        }
        if (smallest === idx) {
          break;
        }
        const tmp = items[idx];
        items[idx] = items[smallest];
        items[smallest] = tmp;
        idx = smallest;
      }
    }
    return min;
  }
}

/**
 * Computes an immutable weighted Dijkstra `ReachabilityMap` from `origin`
 * within `capabilities.move` movement points and `capabilities.height`
 * symmetrical elevation traversal limits.
 *
 * Tie-breaking order:
 * 1. Lower cumulative movement cost
 * 2. Fewer tile steps
 * 3. Deterministic `[North, East, South, West]` neighbor expansion order
 *
 * Throws `RangeError` if `origin` is out of bounds, `capabilities` are invalid,
 * or a custom `traversalPolicy.getStepCost` returns a negative or non-finite value.
 */
export function computeReachability(
  grid: BattlefieldGrid,
  origin: GridCoord,
  capabilities: Readonly<MovementCapabilities>,
  options?: PathfindingOptions,
): ReachabilityMap {
  const originTile = grid.requireTile(origin.col, origin.row);
  const validatedCaps = validateMovementCapabilities(capabilities);
  const budget = validatedCaps.move;

  const frozenOrigin: Readonly<GridCoord> = Object.freeze({
    col: originTile.col,
    row: originTile.row,
  });
  const frozenOriginPath: readonly Readonly<GridCoord>[] = Object.freeze([
    frozenOrigin,
  ]);
  const originKey = toTileKey(originTile.col, originTile.row);

  const bestCost = new Map<string, number>();
  const bestSteps = new Map<string, number>();
  const parentMap = new Map<string, Readonly<GridCoord>>();

  bestCost.set(originKey, 0);
  bestSteps.set(originKey, 0);

  const heap = new DijkstraMinHeap();
  let pushOrder = 0;
  heap.push({
    col: originTile.col,
    row: originTile.row,
    cost: 0,
    steps: 0,
    order: pushOrder,
  });
  pushOrder += 1;

  const customCanTraverse = options?.traversalPolicy?.canTraverseStep;
  const customStepCost = options?.traversalPolicy?.getStepCost;
  const occupancy = options?.occupancy;

  while (heap.size > 0) {
    const current = heap.pop()!;
    const currentKey = toTileKey(current.col, current.row);
    const recordedCost = bestCost.get(currentKey);
    const recordedSteps = bestSteps.get(currentKey);
    if (
      recordedCost === undefined ||
      recordedSteps === undefined ||
      current.cost > recordedCost ||
      (current.cost === recordedCost && current.steps > recordedSteps)
    ) {
      continue;
    }

    const fromTile = grid.requireTile(current.col, current.row);
    const neighbors = getOrthogonalNeighbors(grid, fromTile);

    for (let i = 0; i < neighbors.length; i += 1) {
      const toTile = neighbors[i];

      // Occupancy prevents entering or passing through occupied destination tiles,
      // while never preventing departure from an occupied origin tile.
      if (occupancy?.isTileOccupied(toTile.col, toTile.row) === true) {
        continue;
      }

      const admissible =
        customCanTraverse !== undefined
          ? customCanTraverse(grid, fromTile, toTile, validatedCaps)
          : canTraverseGroundStep(grid, fromTile, toTile, validatedCaps);

      if (!admissible) {
        continue;
      }

      const stepCost =
        customStepCost !== undefined
          ? customStepCost(grid, fromTile, toTile, validatedCaps)
          : toTile.moveCost;

      if (
        typeof stepCost !== 'number' ||
        !Number.isFinite(stepCost) ||
        stepCost < 0
      ) {
        throw new RangeError(
          `Step cost from (${fromTile.col}, ${fromTile.row}) to (${toTile.col}, ${toTile.row}) must be a finite number >= 0 (received ${String(stepCost)}).`,
        );
      }

      const nextCost = current.cost + stepCost;
      if (nextCost > budget) {
        continue;
      }

      const nextSteps = current.steps + 1;
      const toKey = toTileKey(toTile.col, toTile.row);
      const prevCost = bestCost.get(toKey);
      const prevSteps = bestSteps.get(toKey);

      if (
        prevCost === undefined ||
        nextCost < prevCost ||
        (nextCost === prevCost &&
          nextSteps < (prevSteps ?? Number.POSITIVE_INFINITY))
      ) {
        bestCost.set(toKey, nextCost);
        bestSteps.set(toKey, nextSteps);
        parentMap.set(
          toKey,
          Object.freeze({col: fromTile.col, row: fromTile.row}),
        );
        heap.push({
          col: toTile.col,
          row: toTile.row,
          cost: nextCost,
          steps: nextSteps,
          order: pushOrder,
        });
        pushOrder += 1;
      }
    }
  }

  // Pre-build deterministically sorted frozen list of reachable destination tiles (excluding origin).
  const reachableList: Array<Readonly<ReachableTileEntry>> = [];
  for (const [key, cost] of bestCost.entries()) {
    if (key === originKey) {
      continue;
    }
    const commaIdx = key.indexOf(',');
    const col = Number(key.slice(0, commaIdx));
    const row = Number(key.slice(commaIdx + 1));
    const steps = bestSteps.get(key)!;
    reachableList.push(Object.freeze({col, row, cost, steps}));
  }
  reachableList.sort(
    (a, b) =>
      a.cost - b.cost ||
      a.steps - b.steps ||
      a.row - b.row ||
      a.col - b.col,
  );
  const frozenReachableList: readonly Readonly<ReachableTileEntry>[] =
    Object.freeze(reachableList);

  const isReachable = (col: number, row: number): boolean => {
    if (!grid.isInBounds(col, row)) {
      return false;
    }
    if (col === originTile.col && row === originTile.row) {
      return false;
    }
    return bestCost.has(toTileKey(col, row));
  };

  const getCost = (col: number, row: number): number | undefined => {
    if (!grid.isInBounds(col, row)) {
      return undefined;
    }
    return bestCost.get(toTileKey(col, row));
  };

  const getSteps = (col: number, row: number): number | undefined => {
    if (!grid.isInBounds(col, row)) {
      return undefined;
    }
    return bestSteps.get(toTileKey(col, row));
  };

  const getReachableTiles = (): readonly Readonly<ReachableTileEntry>[] =>
    frozenReachableList;

  const findPath = (target: GridCoord): readonly Readonly<GridCoord>[] | null => {
    if (!grid.isInBounds(target.col, target.row)) {
      return null;
    }
    if (target.col === originTile.col && target.row === originTile.row) {
      return frozenOriginPath;
    }
    const targetKey = toTileKey(target.col, target.row);
    if (!bestCost.has(targetKey)) {
      return null;
    }

    const reversed: Array<Readonly<GridCoord>> = [
      Object.freeze({col: target.col, row: target.row}),
    ];
    let cursorKey = targetKey;
    while (cursorKey !== originKey) {
      const parent = parentMap.get(cursorKey);
      if (parent === undefined) {
        return null;
      }
      reversed.push(parent);
      cursorKey = toTileKey(parent.col, parent.row);
    }
    reversed.reverse();
    return Object.freeze(reversed);
  };

  return Object.freeze({
    origin: frozenOrigin,
    budget,
    isReachable,
    getCost,
    getSteps,
    getReachableTiles,
    findPath,
  });
}

/**
 * Convenience wrapper computing the shortest valid path `[origin, ..., target]`
 * within `capabilities`, or `null` if `target` is out of bounds or unreachable.
 */
export function findShortestPath(
  grid: BattlefieldGrid,
  origin: GridCoord,
  target: GridCoord,
  capabilities: Readonly<MovementCapabilities>,
  options?: PathfindingOptions,
): readonly Readonly<GridCoord>[] | null {
  return computeReachability(grid, origin, capabilities, options).findPath(
    target,
  );
}
