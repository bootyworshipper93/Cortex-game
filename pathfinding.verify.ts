/**
 * Cortex Spire — Standalone Zero-Dependency Unified Weighted Pathfinder
 * Verification Suite (Stage 2, Phase 2.2)
 *
 * Uses pure TypeScript assertion helpers (zero external or Node-only type
 * dependencies) so it compiles cleanly under the browser `tsconfig.json` and
 * executes directly under Node after compiling to a temporary directory.
 */

import {
  createVeyrathInitialInstance,
  resolveCharacterStats,
  VEYRATH_SPECIES,
} from '../stats';
import {createBattlefieldGrid, type BattlefieldGrid} from './grid';
import {
  canTraverseGroundStep,
  computeReachability,
  findShortestPath,
  toTileKey,
} from './pathfinding';
import {
  createPreviewBattlefieldGrid,
  PREVIEW_BATTLEFIELD_COLS,
  PREVIEW_BATTLEFIELD_ROWS,
  PREVIEW_VEYRATH_START,
} from './presets';
import {getAbsoluteElevationDelta} from './queries';
import type {
  BattlefieldTileInput,
  GridCoord,
  OccupancyQuery,
  TraversalPolicy,
} from './types';

function assertTrue(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function assertEqual<T>(actual: T, expected: T, message: string): void {
  if (!Object.is(actual, expected)) {
    throw new Error(
      `Assertion failed: ${message} (expected ${String(expected)}, received ${String(actual)})`,
    );
  }
}

function assertThrowsRangeError(fn: () => void, message: string): void {
  let caught: unknown;
  try {
    fn();
  } catch (err) {
    caught = err;
  }
  if (!(caught instanceof RangeError)) {
    throw new Error(
      `Assertion failed: ${message} (expected RangeError, received ${
        caught === undefined ? 'no error' : String(caught)
      })`,
    );
  }
}

function formatPath(path: readonly Readonly<GridCoord>[] | null): string {
  if (path === null) {
    return 'null';
  }
  return path.map((p) => `(${p.col},${p.row})`).join('->');
}

function makeGridFromElevations(
  elevations: readonly (readonly number[])[],
  overrides?: Record<string, Partial<BattlefieldTileInput>>,
): BattlefieldGrid {
  const rows = elevations.length;
  const cols = elevations[0].length;
  const tiles: BattlefieldTileInput[][] = [];
  for (let r = 0; r < rows; r += 1) {
    const rowTiles: BattlefieldTileInput[] = [];
    for (let c = 0; c < cols; c += 1) {
      const ov = overrides?.[toTileKey(c, r)];
      rowTiles.push({
        elevation: elevations[r][c],
        passable: true,
        moveCost: 1,
        ...ov,
      });
    }
    tiles.push(rowTiles);
  }
  return createBattlefieldGrid({cols, rows, tiles});
}

export function runPathfindingVerification(): number {
  let passed = 0;
  const runTest = (name: string, fn: () => void): void => {
    fn();
    passed += 1;
    console.log(`[PASS] ${name}`);
  };

  // -------------------------------------------------------------------------
  // Group 1: Symmetrical Height Elevation Restrictions
  // -------------------------------------------------------------------------
  runTest(
    'Group 1 — Symmetrical Height elevation limits (Height 1 ramp detour, Height 3 uphill/downhill 1 MP & blocks 0↔4, Height 0 flat only)',
    () => {
      // Row 0: [0, 2] sheer cliff
      // Row 1: [0, 1] -> [1, 1]=1 -> [2, 1]=2 ramp detour
      const cliffGrid = makeGridFromElevations([
        [0, 2, 2],
        [0, 1, 2],
      ]);

      // Height 1 blocked by direct (0,0)[0] -> (1,0)[2] cliff; must detour via (0,1)[0] -> (1,1)[1] -> (1,0)[2]
      const h1Uphill = computeReachability(
        cliffGrid,
        {col: 0, row: 0},
        {move: 3, height: 1},
      );
      assertEqual(
        h1Uphill.getCost(1, 0),
        3,
        'Height 1 detours around 0->2 cliff via 0->1->2 ramp (cost 3)',
      );
      assertEqual(
        formatPath(h1Uphill.findPath({col: 1, row: 0})),
        '(0,0)->(0,1)->(1,1)->(1,0)',
        'Height 1 uphill ramp path',
      );
      // With budget 2, (1,0) is unreachable for Height 1
      const h1Short = computeReachability(
        cliffGrid,
        {col: 0, row: 0},
        {move: 2, height: 1},
      );
      assertEqual(
        h1Short.isReachable(1, 0),
        false,
        'Height 1 cannot jump 0->2 cliff directly with Move 2',
      );

      // Symmetrical downhill check: (1,0)[2] -> (0,0)[0] is also blocked directly for Height 1
      const h1Downhill = computeReachability(
        cliffGrid,
        {col: 1, row: 0},
        {move: 3, height: 1},
      );
      assertEqual(
        h1Downhill.getCost(0, 0),
        3,
        'Height 1 symmetrically detours downhill around 2->0 drop (cost 3)',
      );
      assertEqual(
        formatPath(h1Downhill.findPath({col: 0, row: 0})),
        '(1,0)->(1,1)->(0,1)->(0,0)',
        'Height 1 downhill ramp path',
      );

      // Height 3 crosses 0 ↔ 3 for 1 MP both uphill and downhill, and blocks 0 ↔ 4
      const tallGrid = makeGridFromElevations([[0, 3, 0, 4]]);
      const h3Up = computeReachability(
        tallGrid,
        {col: 0, row: 0},
        {move: 5, height: 3},
      );
      assertEqual(
        h3Up.getCost(1, 0),
        1,
        'Height 3 climbs 0 -> 3 for 1 MP',
      );
      assertEqual(
        h3Up.getCost(2, 0),
        2,
        'Height 3 drops 3 -> 0 for 1 MP (cumulative cost 2)',
      );
      assertEqual(
        h3Up.isReachable(3, 0),
        false,
        'Height 3 blocked by 0 -> 4 sheer drop',
      );
      const h3DownFrom4 = computeReachability(
        tallGrid,
        {col: 3, row: 0},
        {move: 5, height: 3},
      );
      assertEqual(
        h3DownFrom4.isReachable(2, 0),
        false,
        'Height 3 symmetrically blocked downhill by 4 -> 0 sheer drop',
      );

      // Height 0 traverses flat only (Δe === 0)
      const flatOnlyGrid = makeGridFromElevations([
        [0, 0, 1],
        [1, 0, 0],
      ]);
      const h0Map = computeReachability(
        flatOnlyGrid,
        {col: 0, row: 0},
        {move: 10, height: 0},
      );
      assertEqual(h0Map.isReachable(1, 0), true, 'Height 0 reaches flat neighbor (1,0)');
      assertEqual(h0Map.isReachable(1, 1), true, 'Height 0 reaches flat tile (1,1)');
      assertEqual(h0Map.isReachable(2, 1), true, 'Height 0 reaches flat tile (2,1)');
      assertEqual(h0Map.isReachable(2, 0), false, 'Height 0 blocked by 0->1 step at (2,0)');
      assertEqual(h0Map.isReachable(0, 1), false, 'Height 0 blocked by 0->1 step at (0,1)');
      assertEqual(
        h0Map.getReachableTiles().length,
        3,
        'Height 0 reaches strictly the 3 connected elevation-0 tiles',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 2: Weighted Dijkstra Route Selection, Budget Boundary & Move 0
  // -------------------------------------------------------------------------
  runTest(
    'Group 2 — Weighted Dijkstra cheaper detour vs heavy tile, exact budget boundary & Move 0 behavior',
    () => {
      // Origin (0,0) -> Target (2,0):
      // Direct via (1,0)[moveCost=3] -> (2,0)[1] costs 4 (and entering (1,0) directly costs 3 vs detour 3)
      // Better clean test:
      // (0,0)[1] -> (1,0)[moveCost=3] (direct cost 3)
      // Wait: entering (1,0) always pays (1,0)'s moveCost. So put moveCost=4 on (1,0),
      // and target (2,0)[moveCost=1]:
      //   Direct: (0,0)->(1,0)[4]->(2,0)[1] = cost 5
      //   Detour: (0,0)->(0,1)[1]->(1,1)[1]->(2,1)[1]->(2,0)[1] = cost 4!
      // Also test moveCost=3 on (1,0) with 2-step detour on a 2x2:
      //   Wait: from (0,0) to (1,1) where (1,0)[moveCost=3], (0,1)[moveCost=1], (1,1)[moveCost=1]:
      //   Route A via (1,0): 3 + 1 = 4
      //   Route B via (0,1): 1 + 1 = 2!
      const weightedGrid = makeGridFromElevations(
        [
          [0, 0, 0],
          [0, 0, 0],
        ],
        {
          '1,0': {moveCost: 4},
        },
      );

      // From (0,0) to (1,1): via (0,1)[1] -> (1,1)[1] costs 2 vs via (1,0)[4] -> (1,1)[1] costs 5
      const map2 = computeReachability(
        weightedGrid,
        {col: 0, row: 0},
        {move: 2, height: 1},
      );
      assertEqual(map2.getCost(1, 1), 2, 'Cheaper 2-step route (1+1=2) chosen to (1,1)');
      assertEqual(
        formatPath(map2.findPath({col: 1, row: 1})),
        '(0,0)->(0,1)->(1,1)',
        'Detours around heavy tile (1,0) via (0,1)',
      );
      // Exact budget boundary: cost === move included, cost === move + 1 excluded
      assertEqual(map2.isReachable(1, 1), true, 'Exact budget cost === 2 included');
      assertEqual(map2.isReachable(2, 1), false, 'cost === 3 excluded when budget === 2');
      assertEqual(map2.isReachable(1, 0), false, 'Heavy tile cost 4 excluded when budget === 2');

      // Direct moveCost=4 vs 4-step detour cost=4 to (2,0): test cost=5 direct vs cost=4 detour
      const map4 = computeReachability(
        weightedGrid,
        {col: 0, row: 0},
        {move: 4, height: 1},
      );
      assertEqual(
        map4.getCost(2, 0),
        4,
        '4-step cost-4 detour beats 2-step cost-5 heavy-tile route',
      );
      assertEqual(
        formatPath(map4.findPath({col: 2, row: 0})),
        '(0,0)->(0,1)->(1,1)->(2,1)->(2,0)',
        'Selects lower-cost detour path around moveCost=4 tile',
      );
      assertEqual(map4.getCost(1, 0), 4, 'Heavy tile (1,0) itself included at exact budget 4');

      // Move 0 behavior
      const move0 = computeReachability(
        weightedGrid,
        {col: 0, row: 0},
        {move: 0, height: 1},
      );
      assertEqual(move0.budget, 0, 'Move 0 budget is 0');
      assertEqual(
        move0.getReachableTiles().length,
        0,
        'Move 0 yields empty getReachableTiles()',
      );
      assertEqual(
        move0.isReachable(0, 0),
        false,
        'Origin is excluded from isReachable()',
      );
      assertEqual(move0.getCost(0, 0), 0, 'getCost(origin) === 0');
      assertEqual(move0.getSteps(0, 0), 0, 'getSteps(origin) === 0');
      assertEqual(
        formatPath(move0.findPath({col: 0, row: 0})),
        '(0,0)',
        'findPath(origin) returns [origin]',
      );
      assertEqual(
        move0.findPath({col: 0, row: 1}),
        null,
        'Move 0 returns null for adjacent tile',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 3: Tie-Breaking (Fewer Steps First, Then Deterministic [N, E, S, W])
  // -------------------------------------------------------------------------
  runTest(
    'Group 3 — Equal-cost tie-breaking prefers fewer steps, then deterministic [N, E, S, W] order',
    () => {
      // Equal cost = 4 to reach (2,0):
      //   Direct: (0,0) -> (1,0)[moveCost=3] -> (2,0)[moveCost=1] => cost 4, steps 2
      //   Detour: (0,0) -> (0,1)[1] -> (1,1)[1] -> (2,1)[1] -> (2,0)[1] => cost 4, steps 4
      const tieGrid = makeGridFromElevations(
        [
          [0, 0, 0],
          [0, 0, 0],
        ],
        {
          '1,0': {moveCost: 3},
        },
      );
      const tieMap = computeReachability(
        tieGrid,
        {col: 0, row: 0},
        {move: 4, height: 1},
      );
      assertEqual(tieMap.getCost(2, 0), 4, 'Equal-cost target has cost 4');
      assertEqual(
        tieMap.getSteps(2, 0),
        2,
        'Equal-cost tie-break selects 2-step route over 4-step route',
      );
      assertEqual(
        formatPath(tieMap.findPath({col: 2, row: 0})),
        '(0,0)->(1,0)->(2,0)',
        'Reconstructed equal-cost path prefers fewer steps',
      );

      // Equal cost AND equal steps: deterministic [N, E, S, W] neighbor priority
      const openGrid = makeGridFromElevations([
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ]);
      const centerMap = computeReachability(
        openGrid,
        {col: 1, row: 1},
        {move: 2, height: 1},
      );
      // From (1,1) to (2,0): N=(1,0) expands before E=(2,1)
      assertEqual(
        formatPath(centerMap.findPath({col: 2, row: 0})),
        '(1,1)->(1,0)->(2,0)',
        'NE corner tie breaks via North before East',
      );
      // From (1,1) to (2,2): E=(2,1) expands before S=(1,2)
      assertEqual(
        formatPath(centerMap.findPath({col: 2, row: 2})),
        '(1,1)->(2,1)->(2,2)',
        'SE corner tie breaks via East before South',
      );
      // From (1,1) to (0,2): S=(1,2) expands before W=(0,1)
      assertEqual(
        formatPath(centerMap.findPath({col: 0, row: 2})),
        '(1,1)->(1,2)->(0,2)',
        'SW corner tie breaks via South before West',
      );
      // From (1,1) to (0,0): N=(1,0) expands before W=(0,1)
      assertEqual(
        formatPath(centerMap.findPath({col: 0, row: 0})),
        '(1,1)->(1,0)->(0,0)',
        'NW corner tie breaks via North before West',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 4: Impassable Terrain vs. High-Cost Traversable Terrain
  // -------------------------------------------------------------------------
  runTest(
    'Group 4 — Impassable terrain (passable: false, moveCost: 1) vs high-cost traversable terrain (passable: true, moveCost: 3)',
    () => {
      const terrainGrid = makeGridFromElevations(
        [
          [0, 0, 0],
          [0, 0, 0],
        ],
        {
          '1,0': {passable: false, moveCost: 1},
          '1,1': {passable: true, moveCost: 3},
        },
      );

      const map = computeReachability(
        terrainGrid,
        {col: 0, row: 0},
        {move: 6, height: 1},
      );
      assertEqual(
        map.isReachable(1, 0),
        false,
        'Impassable tile (passable: false, moveCost: 1) is never reachable',
      );
      assertEqual(
        map.isReachable(1, 1),
        true,
        'High-cost traversable tile (passable: true, moveCost: 3) is reachable',
      );
      assertEqual(
        map.getCost(1, 1),
        4,
        'Path (0,0)->(0,1)[1]->(1,1)[3] costs 4',
      );
      assertEqual(
        formatPath(map.findPath({col: 2, row: 0})),
        '(0,0)->(0,1)->(1,1)->(2,1)->(2,0)',
        'Routes around impassable tile through high-cost passable terrain',
      );
      assertEqual(map.getCost(2, 0), 6, 'Total cost through high-cost terrain is 6');
    },
  );

  // -------------------------------------------------------------------------
  // Group 5: Obstacles (blocksMovement vs. blocksLineOfSight Independence)
  // -------------------------------------------------------------------------
  runTest(
    'Group 5 — Obstacles respect blocksMovement independently from blocksLineOfSight',
    () => {
      const obsGrid = makeGridFromElevations(
        [
          [0, 0, 0],
          [0, 0, 0],
        ],
        {
          '1,0': {
            obstacle: {
              id: 'low_barricade',
              blocksMovement: true,
              blocksLineOfSight: false,
              height: 0,
            },
          },
          '1,1': {
            obstacle: {
              id: 'spore_curtain',
              blocksMovement: false,
              blocksLineOfSight: true,
              height: 2,
            },
          },
        },
      );

      const map = computeReachability(
        obsGrid,
        {col: 0, row: 0},
        {move: 5, height: 1},
      );
      assertEqual(
        map.isReachable(1, 0),
        false,
        'blocksMovement: true (even with blocksLineOfSight: false) blocks movement',
      );
      assertEqual(
        map.isReachable(1, 1),
        true,
        'blocksMovement: false (even with blocksLineOfSight: true) remains walkable',
      );
      assertEqual(
        formatPath(map.findPath({col: 2, row: 0})),
        '(0,0)->(0,1)->(1,1)->(2,1)->(2,0)',
        'Walks through LOS-only obstacle while avoiding movement-blocking obstacle',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 6: Optional OccupancyQuery (Blocks Entry/Pass-Through, Allows Origin Departure)
  // -------------------------------------------------------------------------
  runTest(
    'Group 6 — OccupancyQuery blocks entering or passing through occupied tiles while allowing departure from occupied origin',
    () => {
      const grid = makeGridFromElevations([
        [0, 0, 0],
        [0, 0, 0],
      ]);

      // Both origin (0,0) and (1,0) are marked occupied
      const occupiedSet = new Set<string>([toTileKey(0, 0), toTileKey(1, 0)]);
      const occupancy: OccupancyQuery = {
        isTileOccupied: (col, row) => occupiedSet.has(toTileKey(col, row)),
      };

      assertEqual(
        canTraverseGroundStep(
          grid,
          grid.requireTile(0, 0),
          grid.requireTile(1, 0),
          {move: 4, height: 1},
          occupancy,
        ),
        false,
        'canTraverseGroundStep blocks step into occupied tile',
      );
      assertEqual(
        canTraverseGroundStep(
          grid,
          grid.requireTile(0, 0),
          grid.requireTile(0, 1),
          {move: 4, height: 1},
          occupancy,
        ),
        true,
        'canTraverseGroundStep allows departing occupied origin into free tile',
      );

      const map = computeReachability(
        grid,
        {col: 0, row: 0},
        {move: 4, height: 1},
        {occupancy},
      );
      assertEqual(
        map.isReachable(1, 0),
        false,
        'Occupied tile (1,0) cannot be entered',
      );
      assertEqual(
        map.isReachable(0, 1),
        true,
        'Unit can depart occupied origin (0,0) into (0,1)',
      );
      assertEqual(
        formatPath(map.findPath({col: 2, row: 0})),
        '(0,0)->(0,1)->(1,1)->(2,1)->(2,0)',
        'Cannot pass through occupied (1,0); detours around via row 1',
      );
      assertEqual(map.getCost(2, 0), 4, 'Detour around occupied tile costs 4');
    },
  );

  // -------------------------------------------------------------------------
  // Group 7: TraversalPolicy Extension Hook & Invalid Custom Cost Rejection
  // -------------------------------------------------------------------------
  runTest(
    'Group 7 — TraversalPolicy custom canTraverseStep & getStepCost work cleanly without mutating grid and reject invalid step costs',
    () => {
      const grid = makeGridFromElevations(
        [[0, 3, 0]],
        {
          '1,0': {moveCost: 3},
        },
      );
      const gridBefore = JSON.stringify(grid.getAllTiles());

      // Hovering policy ignores elevation delta and pays flat 1 MP per tile
      const hoverPolicy: TraversalPolicy = {
        canTraverseStep: (_g, _from, to) => to.passable,
        getStepCost: () => 1,
      };
      const hoverMap = computeReachability(
        grid,
        {col: 0, row: 0},
        {move: 2, height: 0},
        {traversalPolicy: hoverPolicy},
      );
      assertEqual(
        hoverMap.getCost(2, 0),
        2,
        'Custom TraversalPolicy crosses 0->3->0 with custom cost 1 per step',
      );
      assertEqual(
        formatPath(hoverMap.findPath({col: 2, row: 0})),
        '(0,0)->(1,0)->(2,0)',
        'Custom TraversalPolicy produces direct path across elevation 3',
      );
      assertEqual(
        JSON.stringify(grid.getAllTiles()),
        gridBefore,
        'Grid remains completely unmutated after custom TraversalPolicy',
      );

      // Zero-cost custom step terminates cleanly without infinite loop because steps strictly increase
      const zeroCostPolicy: TraversalPolicy = {
        canTraverseStep: () => true,
        getStepCost: () => 0,
      };
      const zeroCostMap = computeReachability(
        grid,
        {col: 0, row: 0},
        {move: 0, height: 0},
        {traversalPolicy: zeroCostPolicy},
      );
      assertEqual(zeroCostMap.getCost(2, 0), 0, 'Zero-cost custom step succeeds with cost 0');
      assertEqual(zeroCostMap.getSteps(2, 0), 2, 'Zero-cost custom step records exact step count 2');

      // Invalid custom step costs (-1, NaN, Infinity, -Infinity) throw RangeError
      for (const badCost of [
        -1,
        -0.001,
        Number.NaN,
        Number.POSITIVE_INFINITY,
        Number.NEGATIVE_INFINITY,
      ]) {
        assertThrowsRangeError(
          () =>
            computeReachability(
              grid,
              {col: 0, row: 0},
              {move: 3, height: 3},
              {
                traversalPolicy: {
                  getStepCost: () => badCost,
                },
              },
            ),
          `Custom getStepCost returning ${String(badCost)} throws RangeError`,
        );
      }
    },
  );

  // -------------------------------------------------------------------------
  // Group 8: Input Validation & Frozen Outputs
  // -------------------------------------------------------------------------
  runTest(
    'Group 8 — Invalid move/height/origin throw RangeError, OOB/unreachable findPath returns null & outputs are frozen',
    () => {
      const grid = makeGridFromElevations([
        [0, 0],
        [0, 0],
      ]);

      for (const badMove of [
        -1,
        1.5,
        Number.NaN,
        Number.POSITIVE_INFINITY,
        Number.NEGATIVE_INFINITY,
      ]) {
        assertThrowsRangeError(
          () =>
            computeReachability(
              grid,
              {col: 0, row: 0},
              {move: badMove, height: 1},
            ),
          `Invalid move ${String(badMove)} throws RangeError`,
        );
      }

      for (const badHeight of [
        -1,
        0.5,
        Number.NaN,
        Number.POSITIVE_INFINITY,
        Number.NEGATIVE_INFINITY,
      ]) {
        assertThrowsRangeError(
          () =>
            computeReachability(
              grid,
              {col: 0, row: 0},
              {move: 2, height: badHeight},
            ),
          `Invalid height ${String(badHeight)} throws RangeError`,
        );
      }

      for (const badOrigin of [
        {col: -1, row: 0},
        {col: 2, row: 0},
        {col: 0, row: -1},
        {col: 0, row: 2},
        {col: 0.5, row: 0},
        {col: Number.NaN, row: 0},
      ]) {
        assertThrowsRangeError(
          () => computeReachability(grid, badOrigin, {move: 2, height: 1}),
          `Out-of-bounds origin (${badOrigin.col}, ${badOrigin.row}) throws RangeError`,
        );
      }

      const map = computeReachability(
        grid,
        {col: 0, row: 0},
        {move: 1, height: 1},
      );
      assertEqual(map.findPath({col: -1, row: 0}), null, 'OOB findPath returns null');
      assertEqual(map.findPath({col: 5, row: 5}), null, 'OOB findPath returns null');
      assertEqual(map.findPath({col: 0.5, row: 0}), null, 'Fractional findPath returns null');
      assertEqual(map.findPath({col: 1, row: 1}), null, 'Unreachable target findPath returns null');
      assertEqual(map.isReachable(-1, 0), false, 'OOB isReachable returns false');
      assertEqual(map.getCost(-1, 0), undefined, 'OOB getCost returns undefined');
      assertEqual(map.getSteps(-1, 0), undefined, 'OOB getSteps returns undefined');

      // Frozen output checks
      assertTrue(Object.isFrozen(map), 'ReachabilityMap is frozen');
      assertTrue(Object.isFrozen(map.origin), 'ReachabilityMap.origin is frozen');
      const tiles = map.getReachableTiles();
      assertTrue(Object.isFrozen(tiles), 'getReachableTiles() array is frozen');
      assertTrue(Object.isFrozen(tiles[0]), 'ReachableTileEntry is frozen');
      const path = map.findPath({col: 1, row: 0});
      assertTrue(path !== null && Object.isFrozen(path), 'findPath() array is frozen');
      assertTrue(path !== null && Object.isFrozen(path[0]), 'findPath() coord is frozen');
    },
  );

  // -------------------------------------------------------------------------
  // Group 9: Preview Battlefield Preset Integration & Exhaustive Path Parity
  // -------------------------------------------------------------------------
  runTest(
    'Group 9 — Preview battlefield preset (135/135 Height 1 connectivity, Veyrath Move 4 / Height 1 cliff exclusion & exhaustive path parity)',
    () => {
      const previewGrid = createPreviewBattlefieldGrid();
      const totalTiles = PREVIEW_BATTLEFIELD_COLS * PREVIEW_BATTLEFIELD_ROWS;
      assertEqual(totalTiles, 135, 'Preview battlefield has 135 tiles');

      // 1. All 135/135 tiles are reachable from (5, 4) with Height = 1 and sufficient Move
      const fullReach = computeReachability(
        previewGrid,
        PREVIEW_VEYRATH_START,
        {move: 100, height: 1},
      );
      assertEqual(
        fullReach.getReachableTiles().length,
        totalTiles - 1,
        'All 134 non-origin tiles (135/135 total including origin) reachable at Height 1',
      );
      assertEqual(
        fullReach.getCost(PREVIEW_VEYRATH_START.col, PREVIEW_VEYRATH_START.row),
        0,
        'Origin tile cost is 0',
      );

      // 2. Sheer 0 ↔ 2 cliff exclusion on preview battlefield with Veyrath's actual stats (Move 4, Height 1)
      const veyrathStats = resolveCharacterStats(
        createVeyrathInitialInstance(),
        VEYRATH_SPECIES,
      );
      assertEqual(veyrathStats.move, 4, 'Veyrath resolved Move === 4');
      assertEqual(veyrathStats.height, 1, 'Veyrath resolved Height === 1');
      const veyrathCaps = {
        move: veyrathStats.move,
        height: veyrathStats.height,
      };

      // At the southern plateau cliff: (5,11) is elev 0 and orthogonally adjacent (5,10) is elev 2.
      // With Height 1 and Move 4, sheer 0->2 direct step is blocked and the ramp via (7,11)[1] costs 5 > 4.
      assertEqual(previewGrid.getElevation(5, 11), 0, 'Preview (5,11) elevation === 0');
      assertEqual(previewGrid.getElevation(5, 10), 2, 'Preview (5,10) elevation === 2');
      const cliffBottomReach = computeReachability(
        previewGrid,
        {col: 5, row: 11},
        veyrathCaps,
      );
      assertEqual(
        cliffBottomReach.isReachable(5, 10),
        false,
        'Sheer 0↔2 cliff blocks (5,11)->(5,10) at Veyrath Move 4 / Height 1',
      );
      assertEqual(
        cliffBottomReach.findPath({col: 5, row: 10}),
        null,
        'findPath returns null for blocked sheer 0↔2 cliff beyond ramp range',
      );
      // At Move 5 / Height 1, (5,10) becomes reachable ONLY via the eastern ramp (cost 5, steps 5)
      const cliffRampPath = findShortestPath(
        previewGrid,
        {col: 5, row: 11},
        {col: 5, row: 10},
        {move: 5, height: 1},
      );
      assertTrue(
        cliffRampPath !== null && cliffRampPath.length === 6,
        'Move 5 / Height 1 reaches (5,10) via 5-step ramp detour',
      );

      // At the central monolith cliff: (3,7) is elev 0, adjacent (2,7) is elev 2.
      // At Veyrath Move 4 / Height 1, direct 1-step jump is excluded; path detours via (3,6)[1]->(2,6)[2]->(2,7)[2] (cost 3).
      assertEqual(previewGrid.getElevation(3, 7), 0, 'Preview (3,7) elevation === 0');
      assertEqual(previewGrid.getElevation(2, 7), 2, 'Preview (2,7) elevation === 2');
      const monolithReach = computeReachability(
        previewGrid,
        {col: 3, row: 7},
        veyrathCaps,
      );
      assertEqual(
        monolithReach.getCost(2, 7),
        3,
        'Monolith sheer 0↔2 cliff forces 3-step ramp detour from (3,7) to (2,7)',
      );
      assertEqual(
        formatPath(monolithReach.findPath({col: 2, row: 7})),
        '(3,7)->(3,6)->(2,6)->(2,7)',
        'Monolith detour climbs through elevation-1 ramp at (3,6)',
      );

      // 3. Exhaustive check from Veyrath's canonical start (5, 4) at Move 4, Height 1
      const veyrathReach = computeReachability(
        previewGrid,
        PREVIEW_VEYRATH_START,
        veyrathCaps,
      );
      const reachableEntries = veyrathReach.getReachableTiles();
      assertTrue(
        reachableEntries.length > 0,
        'Veyrath has reachable tiles from (5,4)',
      );
      assertEqual(
        veyrathReach.isReachable(
          PREVIEW_VEYRATH_START.col,
          PREVIEW_VEYRATH_START.row,
        ),
        false,
        'Origin (5,4) excluded from isReachable',
      );

      for (const entry of reachableEntries) {
        assertTrue(
          veyrathReach.isReachable(entry.col, entry.row),
          `Tile (${entry.col},${entry.row}) isReachable === true`,
        );
        assertEqual(
          veyrathReach.getCost(entry.col, entry.row),
          entry.cost,
          `getCost matches entry.cost at (${entry.col},${entry.row})`,
        );
        assertEqual(
          veyrathReach.getSteps(entry.col, entry.row),
          entry.steps,
          `getSteps matches entry.steps at (${entry.col},${entry.row})`,
        );
        assertTrue(
          entry.cost <= veyrathCaps.move,
          `entry.cost <= Move budget at (${entry.col},${entry.row})`,
        );

        const targetCoord: GridCoord = {col: entry.col, row: entry.row};
        const path = veyrathReach.findPath(targetCoord);
        assertTrue(
          path !== null,
          `findPath returns non-null path for (${entry.col},${entry.row})`,
        );
        assertEqual(
          path!.length,
          entry.steps + 1,
          `Path length equals steps + 1 at (${entry.col},${entry.row})`,
        );
        assertEqual(
          path![0].col,
          PREVIEW_VEYRATH_START.col,
          'Path starts at origin col',
        );
        assertEqual(
          path![0].row,
          PREVIEW_VEYRATH_START.row,
          'Path starts at origin row',
        );
        assertEqual(
          path![path!.length - 1].col,
          entry.col,
          'Path ends at target col',
        );
        assertEqual(
          path![path!.length - 1].row,
          entry.row,
          'Path ends at target row',
        );

        let summedCost = 0;
        for (let i = 1; i < path!.length; i += 1) {
          const prev = path![i - 1];
          const curr = path![i];
          const manhattan =
            Math.abs(curr.col - prev.col) + Math.abs(curr.row - prev.row);
          assertEqual(
            manhattan,
            1,
            `Path step ${i} to (${entry.col},${entry.row}) is orthogonal`,
          );
          const elevDelta = getAbsoluteElevationDelta(previewGrid, prev, curr);
          assertTrue(
            elevDelta <= veyrathCaps.height,
            `Path step ${i} elevation delta (${elevDelta}) <= Height (${veyrathCaps.height})`,
          );
          summedCost += previewGrid.requireTile(curr.col, curr.row).moveCost;
        }
        assertEqual(
          summedCost,
          entry.cost,
          `Summed destination moveCost equals getCost() at (${entry.col},${entry.row})`,
        );

        const directPath = findShortestPath(
          previewGrid,
          PREVIEW_VEYRATH_START,
          targetCoord,
          veyrathCaps,
        );
        assertEqual(
          formatPath(directPath),
          formatPath(path),
          `findShortestPath matches reachability.findPath at (${entry.col},${entry.row})`,
        );
      }
    },
  );

  console.log(
    `\nAll ${passed} Cortex Spire Phase 2.2 unified weighted pathfinder verification groups passed.`,
  );
  return passed;
}

runPathfindingVerification();
