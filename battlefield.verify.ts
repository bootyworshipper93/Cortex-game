/**
 * Cortex Spire — Standalone Zero-Dependency Battlefield Verification Suite
 * (Stage 2, Phase 2.1)
 *
 * Uses pure TypeScript assertion helpers (zero Node-only imports) so it
 * compiles cleanly under the browser `tsconfig.json` and executes directly
 * under Node after compilation.
 */

import {createBattlefieldGrid, type BattlefieldGrid} from './grid';
import {
  createPreviewBattlefieldGrid,
  PREVIEW_BATTLEFIELD_COLS,
  PREVIEW_BATTLEFIELD_ROWS,
  PREVIEW_ELEVATION_LAYOUT,
  PREVIEW_VEYRATH_START,
} from './presets';
import {
  checkLineOfSight,
  getAbsoluteElevationDelta,
  getElevationDelta,
  getOrthogonalNeighbors,
  getTileLosBlockerHeight,
  isTilePassableForGround,
} from './queries';
import {
  DEFAULT_MAX_ELEVATION,
  type BattlefieldObstacle,
  type BattlefieldTileInput,
  type GridCoord,
} from './types';

function assertEqual<T>(actual: T, expected: T, message: string): void {
  if (!Object.is(actual, expected)) {
    throw new Error(
      `Assertion failed: ${message} (expected ${String(expected)}, received ${String(actual)})`,
    );
  }
}

function assertClose(
  actual: number | undefined,
  expected: number,
  epsilon: number,
  message: string,
): void {
  if (
    actual === undefined ||
    !Number.isFinite(actual) ||
    Math.abs(actual - expected) > epsilon
  ) {
    throw new Error(
      `Assertion failed: ${message} (expected ${expected} ± ${epsilon}, received ${String(actual)})`,
    );
  }
}

function assertTrue(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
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

function assertThrowsTypeError(fn: () => void, message: string): void {
  let caught: unknown;
  try {
    fn();
  } catch (err) {
    caught = err;
  }
  if (!(caught instanceof TypeError)) {
    throw new Error(
      `Assertion failed: ${message} (expected TypeError, received ${
        caught === undefined ? 'no error' : String(caught)
      })`,
    );
  }
}

function buildElevationGrid(
  elevations: readonly (readonly number[])[],
  maxElevation = DEFAULT_MAX_ELEVATION,
  overrides?: ReadonlyMap<string, Partial<BattlefieldTileInput>>,
): BattlefieldGrid {
  const rows = elevations.length;
  const cols = elevations[0].length;
  const tiles: BattlefieldTileInput[][] = [];
  for (let r = 0; r < rows; r += 1) {
    const row: BattlefieldTileInput[] = [];
    for (let c = 0; c < cols; c += 1) {
      const ov = overrides?.get(`${c},${r}`);
      row.push({
        elevation: elevations[r][c],
        ...ov,
      });
    }
    tiles.push(row);
  }
  return createBattlefieldGrid({cols, rows, maxElevation, tiles});
}

export function runAllBattlefieldVerifications(): number {
  let passed = 0;
  const runTest = (name: string, fn: () => void): void => {
    fn();
    passed += 1;
    console.log(`[PASS] ${name}`);
  };

  // -------------------------------------------------------------------------
  // Group 1: Grid Construction, Configurable maxElevation & Strict Validation
  // -------------------------------------------------------------------------
  runTest(
    'Group 1 — Grid construction, configurable maxElevation & strict RangeError validation',
    () => {
      // Default maxElevation (10)
      const g10 = buildElevationGrid([
        [0, 5, 10],
        [2, 7, 3],
      ]);
      assertEqual(g10.cols, 3, 'g10 cols');
      assertEqual(g10.rows, 2, 'g10 rows');
      assertEqual(g10.maxElevation, 10, 'g10 default maxElevation');
      assertEqual(
        g10.getHighestTileElevation(),
        10,
        'g10 highest tile elevation',
      );
      assertEqual(g10.getAllTiles().length, 6, 'g10 tile count');

      // Custom lower maxElevation (4)
      const g4 = buildElevationGrid([[0, 2, 4]], 4);
      assertEqual(g4.maxElevation, 4, 'g4 maxElevation');
      assertEqual(g4.getHighestTileElevation(), 4, 'g4 highest tile elevation');

      // Custom higher maxElevation (15) with lower actual tiles
      const g15 = buildElevationGrid([[0, 3, 12]], 15);
      assertEqual(g15.maxElevation, 15, 'g15 maxElevation');
      assertEqual(
        g15.getHighestTileElevation(),
        12,
        'g15 cached highest elevation distinct from maxElevation',
      );

      // maxElevation = 0 valid when all tiles are elevation 0
      const g0 = buildElevationGrid([[0, 0]], 0);
      assertEqual(g0.maxElevation, 0, 'g0 maxElevation');
      assertEqual(g0.getHighestTileElevation(), 0, 'g0 highest elevation');

      // Reject non-integer / negative / NaN / Infinity / exceeding elevations
      for (const badElev of [0.5, -1, Number.NaN, Number.POSITIVE_INFINITY, 11]) {
        assertThrowsRangeError(
          () => buildElevationGrid([[badElev]], 10),
          `Reject invalid elevation ${String(badElev)}`,
        );
      }
      assertThrowsRangeError(
        () => buildElevationGrid([[5]], 4),
        'Reject elevation exceeding custom maxElevation=4',
      );

      // Reject invalid dimensions & maxElevation
      assertThrowsRangeError(
        () => createBattlefieldGrid({cols: 0, rows: 1, tiles: [[]]}),
        'Reject cols = 0',
      );
      assertThrowsRangeError(
        () => createBattlefieldGrid({cols: 1, rows: 0, tiles: []}),
        'Reject rows = 0',
      );
      assertThrowsRangeError(
        () =>
          createBattlefieldGrid({cols: 1.5, rows: 1, tiles: [[{elevation: 0}]]}),
        'Reject fractional cols',
      );
      assertThrowsRangeError(
        () =>
          createBattlefieldGrid({
            cols: 1,
            rows: 1,
            maxElevation: -1,
            tiles: [[{elevation: 0}]],
          }),
        'Reject negative maxElevation',
      );
      assertThrowsRangeError(
        () =>
          createBattlefieldGrid({
            cols: 1,
            rows: 1,
            maxElevation: 2.5,
            tiles: [[{elevation: 0}]],
          }),
        'Reject fractional maxElevation',
      );

      // Reject mismatched matrix dimensions
      assertThrowsRangeError(
        () =>
          createBattlefieldGrid({
            cols: 2,
            rows: 2,
            tiles: [[{elevation: 0}, {elevation: 0}]],
          }),
        'Reject row count mismatch',
      );
      assertThrowsRangeError(
        () =>
          createBattlefieldGrid({
            cols: 2,
            rows: 2,
            tiles: [
              [{elevation: 0}, {elevation: 0}],
              [{elevation: 0}],
            ],
          }),
        'Reject col count mismatch',
      );

      // Reject invalid moveCost & terrainId
      for (const badCost of [0, -2, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
        assertThrowsRangeError(
          () =>
            createBattlefieldGrid({
              cols: 1,
              rows: 1,
              tiles: [[{elevation: 0, moveCost: badCost}]],
            }),
          `Reject invalid moveCost ${String(badCost)}`,
        );
      }
      assertThrowsRangeError(
        () =>
          createBattlefieldGrid({
            cols: 1,
            rows: 1,
            tiles: [[{elevation: 0, terrainId: '   '}]],
          }),
        'Reject blank terrainId',
      );

      // Reject invalid obstacle properties
      assertThrowsRangeError(
        () =>
          createBattlefieldGrid({
            cols: 1,
            rows: 1,
            tiles: [
              [
                {
                  elevation: 0,
                  obstacle: {
                    id: '   ',
                    blocksMovement: true,
                    blocksLineOfSight: true,
                    height: 2,
                  },
                },
              ],
            ],
          }),
        'Reject empty/whitespace obstacle id',
      );
      for (const badH of [-1, 0.5, Number.NaN, Number.POSITIVE_INFINITY]) {
        assertThrowsRangeError(
          () =>
            createBattlefieldGrid({
              cols: 1,
              rows: 1,
              tiles: [
                [
                  {
                    elevation: 0,
                    obstacle: {
                      id: 'pillar_1',
                      blocksMovement: true,
                      blocksLineOfSight: true,
                      height: badH,
                    },
                  },
                ],
              ],
            }),
          `Reject invalid obstacle height ${String(badH)}`,
        );
      }
    },
  );

  // -------------------------------------------------------------------------
  // Group 2: Defensive Deep Cloning & Recursive Immutability
  // -------------------------------------------------------------------------
  runTest(
    'Group 2 — Defensive deep cloning & recursive freeze immutability',
    () => {
      const mutableTags = ['crystal', 'pillar'];
      const mutableObstacle: {
        id: string;
        blocksMovement: boolean;
        blocksLineOfSight: boolean;
        height: number;
        tags: string[];
      } = {
        id: 'basalt_spire',
        blocksMovement: true,
        blocksLineOfSight: true,
        height: 3,
        tags: mutableTags,
      };
      const mutableTile: {
        elevation: number;
        terrainId: string;
        passable: boolean;
        moveCost: number;
        obstacle?: BattlefieldObstacle;
      } = {
        elevation: 2,
        terrainId: 'damp_cavern_floor',
        passable: true,
        moveCost: 2,
        obstacle: mutableObstacle,
      };
      const mutableRow = [mutableTile, {elevation: 0}];
      const mutableMatrix = [mutableRow];

      const grid = createBattlefieldGrid({
        cols: 2,
        rows: 1,
        tiles: mutableMatrix,
      });

      // Mutate every caller input reference aggressively
      mutableTags.push('corrupted');
      mutableTags[0] = 'mutated';
      mutableObstacle.id = 'hacked';
      mutableObstacle.height = 99;
      mutableObstacle.blocksLineOfSight = false;
      mutableTile.elevation = 9;
      mutableTile.moveCost = 99;
      mutableTile.passable = false;
      mutableTile.terrainId = 'corrupted';
      mutableRow.pop();
      mutableMatrix.pop();

      const stored = grid.requireTile(0, 0);
      assertEqual(stored.elevation, 2, 'Stored elevation isolated from caller');
      assertEqual(
        stored.terrainId,
        'damp_cavern_floor',
        'Stored terrainId isolated from caller',
      );
      assertEqual(stored.passable, true, 'Stored passable isolated from caller');
      assertEqual(stored.moveCost, 2, 'Stored moveCost isolated from caller');
      assertEqual(
        stored.obstacle?.id,
        'basalt_spire',
        'Stored obstacle id isolated from caller',
      );
      assertEqual(
        stored.obstacle?.height,
        3,
        'Stored obstacle height isolated from caller',
      );
      assertEqual(
        stored.obstacle?.blocksLineOfSight,
        true,
        'Stored obstacle blocksLineOfSight isolated from caller',
      );
      assertEqual(
        stored.obstacle?.tags?.length,
        2,
        'Stored obstacle tags length isolated',
      );
      assertEqual(
        stored.obstacle?.tags?.[0],
        'crystal',
        'Stored obstacle tag[0] isolated',
      );
      assertEqual(grid.getAllTiles().length, 2, 'Stored grid dimensions intact');

      // Returned objects & arrays must be frozen (mutations throw TypeError in strict mode)
      assertTrue(Object.isFrozen(stored), 'Returned tile is frozen');
      assertTrue(
        Object.isFrozen(stored.obstacle),
        'Returned obstacle is frozen',
      );
      assertTrue(
        Object.isFrozen(stored.obstacle?.tags),
        'Returned obstacle tags array is frozen',
      );
      assertTrue(
        Object.isFrozen(grid.getAllTiles()),
        'getAllTiles() array is frozen',
      );

      assertThrowsTypeError(() => {
        (stored as {elevation: number}).elevation = 5;
      }, 'Mutating returned tile throws TypeError');
      assertThrowsTypeError(() => {
        (stored.obstacle as {height: number}).height = 0;
      }, 'Mutating returned obstacle throws TypeError');
      assertThrowsTypeError(() => {
        (stored.obstacle?.tags as string[]).push('x');
      }, 'Mutating returned obstacle tags throws TypeError');
      assertThrowsTypeError(() => {
        (grid.getAllTiles() as unknown[]).push(stored);
      }, 'Mutating getAllTiles() throws TypeError');
    },
  );

  // -------------------------------------------------------------------------
  // Group 3: Preview Preset Integrity (`9 × 15` Stepped Subterranean Arena)
  // -------------------------------------------------------------------------
  runTest(
    'Group 3 — Preview preset integrity (9×15, elevations 0..2, dual floors, cliffs & ramps)',
    () => {
      const grid = createPreviewBattlefieldGrid();
      assertEqual(grid.cols, PREVIEW_BATTLEFIELD_COLS, 'Preview cols === 9');
      assertEqual(grid.rows, PREVIEW_BATTLEFIELD_ROWS, 'Preview rows === 15');
      assertEqual(grid.maxElevation, 10, 'Preview default maxElevation === 10');
      assertEqual(
        grid.getHighestTileElevation(),
        2,
        'Preview highest tile elevation === 2',
      );

      const startTile = grid.requireTile(
        PREVIEW_VEYRATH_START.col,
        PREVIEW_VEYRATH_START.row,
      );
      assertEqual(PREVIEW_VEYRATH_START.col, 5, 'Veyrath start col === 5');
      assertEqual(PREVIEW_VEYRATH_START.row, 4, 'Veyrath start row === 4');
      assertEqual(startTile.elevation, 0, 'Veyrath start tile elevation === 0');

      const allTiles = grid.getAllTiles();
      assertEqual(allTiles.length, 135, 'Preview contains 135 tiles');

      let cavernCount = 0;
      let dampCount = 0;
      let hasZeroToTwoCliff = false;
      let hasSteppedRamp012 = false;

      for (let r = 0; r < grid.rows; r += 1) {
        for (let c = 0; c < grid.cols; c += 1) {
          const tile = grid.requireTile(c, r);
          const idx = r * grid.cols + c;
          assertEqual(
            allTiles[idx],
            tile,
            `Row-major ordering at (${c}, ${r})`,
          );
          assertEqual(
            tile.elevation,
            PREVIEW_ELEVATION_LAYOUT[r][c],
            `Elevation matches layout at (${c}, ${r})`,
          );
          assertEqual(tile.passable, true, `Passable true at (${c}, ${r})`);
          assertEqual(tile.moveCost, 1, `MoveCost 1 at (${c}, ${r})`);
          assertEqual(tile.obstacle, undefined, `No obstacle at (${c}, ${r})`);

          if (tile.terrainId === 'cavern_floor') cavernCount += 1;
          else if (tile.terrainId === 'damp_cavern_floor') dampCount += 1;
          else {
            throw new Error(
              `Unexpected preview terrainId ${tile.terrainId} at (${c}, ${r})`,
            );
          }

          const nbs = getOrthogonalNeighbors(grid, {col: c, row: r});
          for (const nb of nbs) {
            if (Math.abs(tile.elevation - nb.elevation) === 2) {
              hasZeroToTwoCliff = true;
            }
          }
          if (tile.elevation === 1) {
            const hasZeroNb = nbs.some((nb) => nb.elevation === 0);
            const hasTwoNb = nbs.some((nb) => nb.elevation === 2);
            if (hasZeroNb && hasTwoNb) {
              hasSteppedRamp012 = true;
            }
          }
        }
      }

      assertTrue(cavernCount > 0, 'Preview contains cavern_floor tiles');
      assertTrue(dampCount > 0, 'Preview contains damp_cavern_floor tiles');
      assertEqual(
        cavernCount + dampCount,
        135,
        'All 135 tiles are cavern_floor or damp_cavern_floor',
      );
      assertTrue(
        Math.abs(cavernCount - dampCount) <= 10,
        `Preview dual floor split is roughly 50/50 (${cavernCount} vs ${dampCount})`,
      );
      assertTrue(hasZeroToTwoCliff, 'Preview contains 0 <-> 2 cliffs');
      assertTrue(hasSteppedRamp012, 'Preview contains 0 -> 1 -> 2 stepped ramps');

      // Custom maxElevation forwarding
      const expandedCap = createPreviewBattlefieldGrid(15);
      assertEqual(expandedCap.maxElevation, 15, 'Custom preview maxElevation 15');
      assertEqual(
        expandedCap.getHighestTileElevation(),
        2,
        'Custom preview highest elevation still 2',
      );
      assertThrowsRangeError(
        () => createPreviewBattlefieldGrid(1),
        'Preview grid rejects maxElevation=1 below tile elevation 2',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 4: Terrain & Obstacle Flag Independence
  // -------------------------------------------------------------------------
  runTest(
    'Group 4 — Terrain passable/moveCost & obstacle blocksMovement/blocksLineOfSight independence',
    () => {
      const grid = createBattlefieldGrid({
        cols: 5,
        rows: 1,
        tiles: [
          [
            // (0,0): impassable terrain with moveCost 1
            {elevation: 0, passable: false, moveCost: 1},
            // (1,0): passable difficult terrain with moveCost 3
            {elevation: 1, passable: true, moveCost: 3},
            // (2,0): low barricade (blocks movement, does NOT block LOS)
            {
              elevation: 1,
              passable: true,
              moveCost: 1,
              obstacle: {
                id: 'low_barricade',
                blocksMovement: true,
                blocksLineOfSight: false,
                height: 2,
              },
            },
            // (3,0): spore curtain (does NOT block movement, DOES block LOS)
            {
              elevation: 1,
              passable: true,
              moveCost: 2,
              obstacle: {
                id: 'spore_curtain',
                blocksMovement: false,
                blocksLineOfSight: true,
                height: 3,
              },
            },
            // (4,0): solid basalt pillar (blocks both movement and LOS)
            {
              elevation: 2,
              passable: true,
              moveCost: 1,
              obstacle: {
                id: 'basalt_pillar',
                blocksMovement: true,
                blocksLineOfSight: true,
                height: 4,
              },
            },
          ],
        ],
      });

      const t0 = grid.requireTile(0, 0);
      assertEqual(t0.passable, false, 't0 passable false');
      assertEqual(t0.moveCost, 1, 't0 moveCost 1 independent of passable');
      assertEqual(isTilePassableForGround(t0), false, 't0 impassable for ground');
      assertEqual(getTileLosBlockerHeight(t0), 0, 't0 LOS height === elevation');

      const t1 = grid.requireTile(1, 0);
      assertEqual(t1.passable, true, 't1 passable true');
      assertEqual(t1.moveCost, 3, 't1 moveCost 3');
      assertEqual(isTilePassableForGround(t1), true, 't1 passable for ground');
      assertEqual(getTileLosBlockerHeight(t1), 1, 't1 LOS height === 1');

      const t2 = grid.requireTile(2, 0);
      assertEqual(
        isTilePassableForGround(t2),
        false,
        't2 blocked by blocksMovement obstacle',
      );
      assertEqual(
        getTileLosBlockerHeight(t2),
        1,
        't2 blocksLineOfSight=false ignores obstacle height',
      );

      const t3 = grid.requireTile(3, 0);
      assertEqual(
        isTilePassableForGround(t3),
        true,
        't3 passable despite blocksLineOfSight obstacle',
      );
      assertEqual(
        getTileLosBlockerHeight(t3),
        4,
        't3 blocksLineOfSight=true adds obstacle height (1 + 3 = 4)',
      );

      const t4 = grid.requireTile(4, 0);
      assertEqual(
        isTilePassableForGround(t4),
        false,
        't4 blocked by solid pillar',
      );
      assertEqual(
        getTileLosBlockerHeight(t4),
        6,
        't4 solid pillar LOS height (2 + 4 = 6)',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 5: Spatial, Elevation Delta & Neighbor Queries
  // -------------------------------------------------------------------------
  runTest(
    'Group 5 — Elevation deltas, deterministic [N,E,S,W] neighbors & bounds errors',
    () => {
      const grid = buildElevationGrid([
        [0, 1, 3],
        [2, 4, 1],
        [5, 2, 0],
      ]);

      // Bounds & non-integer checks
      assertTrue(grid.isInBounds(0, 0), '(0,0) in bounds');
      assertTrue(grid.isInBounds(2, 2), '(2,2) in bounds');
      assertTrue(!grid.isInBounds(-1, 0), '(-1,0) out of bounds');
      assertTrue(!grid.isInBounds(3, 0), '(3,0) out of bounds');
      assertTrue(!grid.isInBounds(1, 1.5), '(1,1.5) non-integer out of bounds');
      assertTrue(!grid.isInBounds(Number.NaN, 0), '(NaN,0) out of bounds');
      assertEqual(grid.getTile(5, 5), undefined, 'getTile out of bounds undefined');
      assertEqual(
        grid.getElevation(-1, 2),
        undefined,
        'getElevation out of bounds undefined',
      );
      assertEqual(grid.getElevation(1, 1), 4, 'getElevation(1,1) === 4');

      // Elevation deltas
      assertEqual(
        getElevationDelta(grid, {col: 0, row: 0}, {col: 1, row: 1}),
        4,
        'Uphill delta 0 -> 4 === +4',
      );
      assertEqual(
        getElevationDelta(grid, {col: 1, row: 1}, {col: 0, row: 0}),
        -4,
        'Downhill delta 4 -> 0 === -4',
      );
      assertEqual(
        getAbsoluteElevationDelta(grid, {col: 1, row: 1}, {col: 0, row: 0}),
        4,
        'Absolute delta 4 -> 0 === 4',
      );

      // Deterministic [N, E, S, W] neighbors
      const centerNbs = getOrthogonalNeighbors(grid, {col: 1, row: 1});
      assertEqual(centerNbs.length, 4, 'Interior tile has 4 neighbors');
      assertEqual(
        centerNbs.map((t) => `${t.col},${t.row}`).join('|'),
        '1,0|2,1|1,2|0,1',
        'Interior neighbors ordered [N, E, S, W]',
      );

      const topLeftNbs = getOrthogonalNeighbors(grid, {col: 0, row: 0});
      assertEqual(
        topLeftNbs.map((t) => `${t.col},${t.row}`).join('|'),
        '1,0|0,1',
        'Top-left corner neighbors ordered [E, S]',
      );

      const bottomRightNbs = getOrthogonalNeighbors(grid, {col: 2, row: 2});
      assertEqual(
        bottomRightNbs.map((t) => `${t.col},${t.row}`).join('|'),
        '2,1|1,2',
        'Bottom-right corner neighbors ordered [N, W]',
      );

      const topEdgeNbs = getOrthogonalNeighbors(grid, {col: 1, row: 0});
      assertEqual(
        topEdgeNbs.map((t) => `${t.col},${t.row}`).join('|'),
        '2,0|1,1|0,0',
        'Top edge neighbors ordered [E, S, W]',
      );

      // Out-of-bounds throws RangeError
      assertThrowsRangeError(
        () => grid.requireTile(3, 0),
        'requireTile out of bounds throws RangeError',
      );
      assertThrowsRangeError(
        () => getElevationDelta(grid, {col: -1, row: 0}, {col: 0, row: 0}),
        'getElevationDelta out-of-bounds from throws RangeError',
      );
      assertThrowsRangeError(
        () => getElevationDelta(grid, {col: 0, row: 0}, {col: 0, row: 3}),
        'getElevationDelta out-of-bounds to throws RangeError',
      );
      assertThrowsRangeError(
        () => getAbsoluteElevationDelta(grid, {col: 0, row: 0}, {col: 9, row: 0}),
        'getAbsoluteElevationDelta out-of-bounds throws RangeError',
      );
      assertThrowsRangeError(
        () => getOrthogonalNeighbors(grid, {col: 0, row: -1}),
        'getOrthogonalNeighbors out-of-bounds throws RangeError',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 6: Comprehensive Vertical DDA Line-of-Sight Verification
  // -------------------------------------------------------------------------
  runTest(
    'Group 6 — Comprehensive vertical DDA Line-of-Sight (cliffs, obstacles, tangents, corners, symmetry, custom heights)',
    () => {
      // 6a. Same-tile, flat clear vs mid-wall blocked
      const flatWallGrid = buildElevationGrid([
        [0, 0, 0, 0, 0],
        [0, 0, 3, 0, 0],
      ]);
      const sameTile = checkLineOfSight(
        flatWallGrid,
        {col: 2, row: 1},
        {col: 2, row: 1},
      );
      assertEqual(sameTile.clear, true, 'Same-tile LOS is clear');
      assertEqual(sameTile.observerHeight, 4, 'Same-tile observerHeight === 3 + 1');
      assertEqual(sameTile.targetHeight, 4, 'Same-tile targetHeight === 3 + 1');

      const flatClear = checkLineOfSight(
        flatWallGrid,
        {col: 0, row: 0},
        {col: 4, row: 0},
      );
      assertEqual(flatClear.clear, true, 'Flat open row is clear');
      assertEqual(flatClear.blockedBy, undefined, 'Clear LOS has no blockedBy');

      const midWallBlocked = checkLineOfSight(
        flatWallGrid,
        {col: 0, row: 1},
        {col: 4, row: 1},
      );
      assertEqual(midWallBlocked.clear, false, 'Mid-wall blocks LOS');
      assertEqual(midWallBlocked.blockedBy?.reason, 'terrain', 'Mid-wall reason terrain');
      assertEqual(midWallBlocked.blockedBy?.col, 2, 'Mid-wall blocker col 2');
      assertEqual(midWallBlocked.blockedBy?.row, 1, 'Mid-wall blocker row 1');
      assertEqual(midWallBlocked.blockedBy?.blockerTop, 3, 'Mid-wall blockerTop 3');

      // 6b. Uphill clear (0 -> 1 -> 2) vs uphill blocked by cliff crest (0 -> 2 -> 2)
      const rampVsCrest = buildElevationGrid([
        [0, 1, 2],
        [0, 2, 2],
      ]);
      const uphillRamp = checkLineOfSight(
        rampVsCrest,
        {col: 0, row: 0},
        {col: 2, row: 0},
      );
      assertEqual(uphillRamp.clear, true, 'Stepped 0 -> 1 -> 2 uphill ramp clears');

      const uphillCrest = checkLineOfSight(
        rampVsCrest,
        {col: 0, row: 1},
        {col: 2, row: 1},
      );
      assertEqual(
        uphillCrest.clear,
        false,
        '0 -> 2 -> 2 blocked by cliff crest at (1,1)',
      );
      assertEqual(uphillCrest.blockedBy?.reason, 'terrain', 'Crest block reason');
      assertEqual(uphillCrest.blockedBy?.col, 1, 'Crest block col 1');
      assertEqual(uphillCrest.blockedBy?.row, 1, 'Crest block row 1');

      // 6c. Downhill clear from cliff edge vs blocked 1 tile behind cliff edge
      const cliffEdgeGrid = buildElevationGrid([[2, 2, 0, 0]]);
      const fromEdge = checkLineOfSight(
        cliffEdgeGrid,
        {col: 1, row: 0},
        {col: 3, row: 0},
      );
      assertEqual(fromEdge.clear, true, 'Downhill from cliff edge (1,0) -> (3,0) clears');

      const behindEdge = checkLineOfSight(
        cliffEdgeGrid,
        {col: 0, row: 0},
        {col: 3, row: 0},
      );
      // Ray from (0,0, z=3) to (3,0, z=1): enters (1,0) at t=1/6 (z=2.667), exits at t=3/6 (z=2.0) -> tangent!
      // Check against (2,0) at distance 2 from behind edge: (0,0, z=3) -> (2,0, z=1):
      // enters (1,0) at t=0.25 (z=2.5), exits (1,0) at t=0.75 (z=1.5 < 2.0) -> blocked!
      assertEqual(
        behindEdge.clear,
        true,
        'Downhill exact tangent over cliff edge (0,0) -> (3,0) clears at z=2.0',
      );
      const behindEdgeSteep = checkLineOfSight(
        cliffEdgeGrid,
        {col: 0, row: 0},
        {col: 2, row: 0},
      );
      assertEqual(
        behindEdgeSteep.clear,
        false,
        'Downhill 1 tile behind cliff edge to cliff base (0,0) -> (2,0) blocked',
      );
      assertEqual(
        behindEdgeSteep.blockedBy?.reason,
        'terrain',
        'Cliff-edge lip blocks downhill view',
      );
      assertEqual(behindEdgeSteep.blockedBy?.col, 1, 'Blocker is cliff edge col 1');

      // 6d. Adjacent-tile cliff-lip boundary tests (Option A):
      // Δe = 0, 1 clear; Δe = 2 exact tangent (z=2.0) clear; Δe = 3 and Δe = 10 blocked both ways
      for (const deltaE of [0, 1, 2, 3, 10]) {
        const adjGrid = buildElevationGrid([[0, deltaE]], 10);
        const up = checkLineOfSight(adjGrid, {col: 0, row: 0}, {col: 1, row: 0});
        const down = checkLineOfSight(adjGrid, {col: 1, row: 0}, {col: 0, row: 0});
        const expectedClear = deltaE <= 2;
        assertEqual(
          up.clear,
          expectedClear,
          `Adjacent uphill Δe=${deltaE} expected clear=${expectedClear}`,
        );
        assertEqual(
          down.clear,
          expectedClear,
          `Adjacent downhill Δe=${deltaE} expected clear=${expectedClear}`,
        );
        if (!expectedClear) {
          assertEqual(up.blockedBy?.reason, 'terrain', `Uphill Δe=${deltaE} terrain`);
          assertEqual(down.blockedBy?.reason, 'terrain', `Downhill Δe=${deltaE} terrain`);
          assertEqual(up.blockedBy?.col, 1, `Uphill Δe=${deltaE} blocker col 1`);
          assertEqual(down.blockedBy?.col, 1, `Downhill Δe=${deltaE} blocker col 1`);
          assertClose(
            up.blockedBy?.rayHeight,
            1 + deltaE * 0.5,
            1e-9,
            `Uphill Δe=${deltaE} midpoint rayHeight`,
          );
          assertClose(
            down.blockedBy?.rayHeight,
            1 + deltaE * 0.5,
            1e-9,
            `Downhill Δe=${deltaE} midpoint rayHeight`,
          );
        }
      }

      // Distance-2 blocked vs distance-3 clear step-back against an e = 5 cliff
      const tallCliffGrid = buildElevationGrid([[0, 0, 0, 5]], 10);
      assertEqual(
        checkLineOfSight(tallCliffGrid, {col: 1, row: 0}, {col: 3, row: 0}).clear,
        false,
        'Distance-2 against e=5 cliff is blocked (z=4.75 < 5)',
      );
      assertEqual(
        checkLineOfSight(tallCliffGrid, {col: 3, row: 0}, {col: 1, row: 0}).clear,
        false,
        'Reverse distance-2 from e=5 cliff is blocked (z=4.75 < 5)',
      );
      assertEqual(
        checkLineOfSight(tallCliffGrid, {col: 0, row: 0}, {col: 3, row: 0}).clear,
        true,
        'Distance-3 step-back against e=5 cliff clears (z=5.167 >= 5)',
      );
      assertEqual(
        checkLineOfSight(tallCliffGrid, {col: 3, row: 0}, {col: 0, row: 0}).clear,
        true,
        'Reverse distance-3 from e=5 cliff clears (z=5.167 >= 5)',
      );

      // 6e. Obstacle LOS tests
      const obsOverrides = new Map<string, Partial<BattlefieldTileInput>>([
        [
          '1,0',
          {
            obstacle: {
              id: 'tall_pillar',
              blocksMovement: true,
              blocksLineOfSight: true,
              height: 2,
            },
          },
        ],
        [
          '1,1',
          {
            obstacle: {
              id: 'low_curb',
              blocksMovement: true,
              blocksLineOfSight: true,
              height: 1,
            },
          },
        ],
        [
          '1,2',
          {
            obstacle: {
              id: 'low_wall_see_through',
              blocksMovement: true,
              blocksLineOfSight: false,
              height: 5,
            },
          },
        ],
        [
          '1,3',
          {
            obstacle: {
              id: 'dense_mist',
              blocksMovement: false,
              blocksLineOfSight: true,
              height: 2,
            },
          },
        ],
      ]);
      const obsGrid = buildElevationGrid(
        [
          [0, 0, 0], // row 0: tall pillar (top=2 > ray=1) -> blocked
          [1, 0, 1], // row 1: low curb (top=1 < ray=2) -> clear
          [0, 0, 0], // row 2: blocksMovement=true, blocksLOS=false -> clear
          [0, 0, 0], // row 3: blocksMovement=false, blocksLOS=true -> blocked
        ],
        10,
        obsOverrides,
      );

      const tallRes = checkLineOfSight(obsGrid, {col: 0, row: 0}, {col: 2, row: 0});
      assertEqual(tallRes.clear, false, 'Tall obstacle blocks LOS');
      assertEqual(tallRes.blockedBy?.reason, 'obstacle', 'Tall obstacle reason obstacle');
      assertEqual(tallRes.blockedBy?.blockerTop, 2, 'Tall obstacle blockerTop === 2');

      const lowRes = checkLineOfSight(obsGrid, {col: 0, row: 1}, {col: 2, row: 1});
      assertEqual(lowRes.clear, true, 'Low obstacle below ray clears');

      const moveOnlyRes = checkLineOfSight(
        obsGrid,
        {col: 0, row: 2},
        {col: 2, row: 2},
      );
      assertEqual(
        moveOnlyRes.clear,
        true,
        'blocksMovement=true, blocksLineOfSight=false clears',
      );

      const losOnlyRes = checkLineOfSight(
        obsGrid,
        {col: 0, row: 3},
        {col: 2, row: 3},
      );
      assertEqual(
        losOnlyRes.clear,
        false,
        'blocksMovement=false, blocksLineOfSight=true blocks',
      );
      assertEqual(losOnlyRes.blockedBy?.reason, 'obstacle', 'Mist reason obstacle');

      // 6f. Exact tangent skim over intermediate ridge & obstacle clears (zMin === blockerTop)
      const tangentGrid = buildElevationGrid(
        [
          [0, 1, 0], // ray at z=1.0 skims ridge top=1.0 -> clear
          [0, 0, 0], // ray at z=1.0 skims obstacle top=1.0 -> clear
        ],
        10,
        new Map<string, Partial<BattlefieldTileInput>>([
          [
            '1,1',
            {
              obstacle: {
                id: 'waist_rail',
                blocksMovement: true,
                blocksLineOfSight: true,
                height: 1,
              },
            },
          ],
        ]),
      );
      assertEqual(
        checkLineOfSight(tangentGrid, {col: 0, row: 0}, {col: 2, row: 0}).clear,
        true,
        'Exact tangent skim over terrain ridge (z=1.0 === top=1.0) clears',
      );
      assertEqual(
        checkLineOfSight(tangentGrid, {col: 0, row: 1}, {col: 2, row: 1}).clear,
        true,
        'Exact tangent skim over obstacle (z=1.0 === top=1.0) clears',
      );

      // 6g. Permissive corner-pair rule (45° ray from (0,0) -> (1,1))
      const singleCornerA = buildElevationGrid([
        [0, 3],
        [0, 0],
      ]);
      assertEqual(
        checkLineOfSight(singleCornerA, {col: 0, row: 0}, {col: 1, row: 1}).clear,
        true,
        'Single blocking flank (1,0) with open (0,1) clears permissively',
      );

      const singleCornerB = buildElevationGrid([
        [0, 0],
        [3, 0],
      ]);
      assertEqual(
        checkLineOfSight(singleCornerB, {col: 0, row: 0}, {col: 1, row: 1}).clear,
        true,
        'Single blocking flank (0,1) with open (1,0) clears permissively',
      );

      const doubleCorner = buildElevationGrid(
        [
          [0, 3],
          [0, 0],
        ],
        10,
        new Map<string, Partial<BattlefieldTileInput>>([
          [
            '0,1',
            {
              obstacle: {
                id: 'flank_pillar',
                blocksMovement: true,
                blocksLineOfSight: true,
                height: 2,
              },
            },
          ],
        ]),
      );
      const cornerBlocked = checkLineOfSight(
        doubleCorner,
        {col: 0, row: 0},
        {col: 1, row: 1},
      );
      assertEqual(
        cornerBlocked.clear,
        false,
        'Both flanks (1,0) and (0,1) blocking blocks 45° corner ray',
      );
      assertEqual(cornerBlocked.blockedBy?.reason, 'corner', 'Corner block reason');
      assertEqual(cornerBlocked.blockedBy?.col, 1, 'Corner primary blocker col 1');
      assertEqual(cornerBlocked.blockedBy?.row, 0, 'Corner primary blocker row 0');
      assertEqual(
        cornerBlocked.blockedBy?.pairedCol,
        0,
        'Corner paired blocker col 0',
      );
      assertEqual(
        cornerBlocked.blockedBy?.pairedRow,
        1,
        'Corner paired blocker row 1',
      );
      assertEqual(
        cornerBlocked.blockedBy?.blockerTop,
        2,
        'Corner blockerTop reports min(3, 2) === 2',
      );

      // Exact tangent at corner clears even when both flanks equal ray height
      const tangentCorner = buildElevationGrid([
        [0, 1],
        [1, 0],
      ]);
      assertEqual(
        checkLineOfSight(tangentCorner, {col: 0, row: 0}, {col: 1, row: 1}).clear,
        true,
        'Exact tangent at both corner flanks (z=1.0 === top=1.0) clears',
      );

      // 6h. Symmetry verification across 30+ mixed pairs under default 1.0 / 1.0
      const symOverrides = new Map<string, Partial<BattlefieldTileInput>>([
        [
          '2,1',
          {
            obstacle: {
              id: 'ob_1',
              blocksMovement: true,
              blocksLineOfSight: true,
              height: 2,
            },
          },
        ],
        [
          '3,2',
          {
            obstacle: {
              id: 'ob_2',
              blocksMovement: false,
              blocksLineOfSight: true,
              height: 3,
            },
          },
        ],
        [
          '1,3',
          {
            obstacle: {
              id: 'ob_3',
              blocksMovement: true,
              blocksLineOfSight: false,
              height: 4,
            },
          },
        ],
      ]);
      const symGrid = buildElevationGrid(
        [
          [0, 0, 1, 3, 5],
          [0, 2, 1, 0, 4],
          [1, 4, 0, 0, 2],
          [0, 0, 3, 2, 0],
          [2, 5, 1, 0, 1],
        ],
        10,
        symOverrides,
      );

      const symmetryPairs: ReadonlyArray<[GridCoord, GridCoord]> = [
        [{col: 0, row: 0}, {col: 4, row: 0}],
        [{col: 0, row: 0}, {col: 1, row: 1}],
        [{col: 0, row: 0}, {col: 4, row: 4}],
        [{col: 0, row: 0}, {col: 3, row: 1}],
        [{col: 0, row: 0}, {col: 1, row: 3}],
        [{col: 0, row: 0}, {col: 2, row: 4}],
        [{col: 1, row: 0}, {col: 1, row: 4}],
        [{col: 2, row: 0}, {col: 4, row: 2}],
        [{col: 3, row: 0}, {col: 4, row: 0}],
        [{col: 4, row: 0}, {col: 0, row: 4}],
        [{col: 0, row: 1}, {col: 4, row: 1}],
        [{col: 0, row: 1}, {col: 1, row: 2}],
        [{col: 1, row: 1}, {col: 3, row: 3}],
        [{col: 1, row: 1}, {col: 2, row: 2}],
        [{col: 2, row: 1}, {col: 4, row: 3}],
        [{col: 3, row: 1}, {col: 4, row: 1}],
        [{col: 0, row: 2}, {col: 4, row: 2}],
        [{col: 0, row: 2}, {col: 1, row: 2}],
        [{col: 1, row: 2}, {col: 2, row: 2}],
        [{col: 1, row: 2}, {col: 2, row: 3}],
        [{col: 2, row: 2}, {col: 4, row: 4}],
        [{col: 2, row: 2}, {col: 3, row: 3}],
        [{col: 0, row: 3}, {col: 4, row: 3}],
        [{col: 0, row: 3}, {col: 3, row: 0}],
        [{col: 1, row: 3}, {col: 4, row: 0}],
        [{col: 2, row: 3}, {col: 4, row: 4}],
        [{col: 0, row: 4}, {col: 1, row: 4}],
        [{col: 0, row: 4}, {col: 4, row: 4}],
        [{col: 1, row: 4}, {col: 2, row: 4}],
        [{col: 1, row: 4}, {col: 4, row: 1}],
      ];

      let clearCount = 0;
      let blockedCount = 0;
      for (const [a, b] of symmetryPairs) {
        const ab = checkLineOfSight(symGrid, a, b);
        const ba = checkLineOfSight(symGrid, b, a);
        assertEqual(
          ab.clear,
          ba.clear,
          `Symmetry failed for (${a.col},${a.row}) <-> (${b.col},${b.row})`,
        );
        if (ab.clear) clearCount += 1;
        else blockedCount += 1;
      }
      assertTrue(
        clearCount >= 5 && blockedCount >= 5,
        `Symmetry pairs cover both clear (${clearCount}) and blocked (${blockedCount}) rays`,
      );

      // 6i. Custom per-unit height parameters (intentional asymmetry) & bounds/validation
      // Elevated wall at (1,0) height 1.5 -> elevation 1 + obstacle 1? Use elevation [0, 2, 0]
      // A->B with eye=2.0, body=0.5: ray z0=2.0 -> z1=0.5:
      // enters (1,0) at t=0.25 (z=1.625), exits at t=0.75 (z=0.875) -> blocked by e=1 at (1,0)!
      // Wait: to show asymmetry between A->B and B->A with SAME (eye=2.0, body=0.5):
      // Grid [0, 1, 0, 0], A=(0,0), B=(3,0):
      // A->B: z0=2.0, z1=0.5. Over (1,0) t∈[1/6, 3/6]: z(1/6)=1.75, z(3/6)=1.25 >= 1 -> CLEAR!
      // B->A: z0=2.0, z1=0.5. Over (1,0) t∈[3/6, 5/6]: z(5/6)=0.75 < 1 -> BLOCKED!
      const asymGrid = buildElevationGrid([[0, 1, 0, 0]]);
      const asymAB = checkLineOfSight(
        asymGrid,
        {col: 0, row: 0},
        {col: 3, row: 0},
        {observerEyeHeight: 2.0, targetBodyHeight: 0.5},
      );
      const asymBA = checkLineOfSight(
        asymGrid,
        {col: 3, row: 0},
        {col: 0, row: 0},
        {observerEyeHeight: 2.0, targetBodyHeight: 0.5},
      );
      assertEqual(
        asymAB.clear,
        true,
        'Tall observer peeking over nearby e=1 wall sees short target',
      );
      assertEqual(
        asymBA.clear,
        false,
        'Observer far from e=1 wall cannot see short target tucked behind wall',
      );

      // Out-of-bounds returns structured clear: false with reason: 'out_of_bounds'
      const oobFrom = checkLineOfSight(
        asymGrid,
        {col: -1, row: 0},
        {col: 0, row: 0},
      );
      assertEqual(oobFrom.clear, false, 'OOB from returns clear: false');
      assertEqual(
        oobFrom.blockedBy?.reason,
        'out_of_bounds',
        'OOB from reason out_of_bounds',
      );
      assertEqual(oobFrom.blockedBy?.col, -1, 'OOB from reports bad col');

      const oobTo = checkLineOfSight(
        asymGrid,
        {col: 0, row: 0},
        {col: 9, row: 0},
      );
      assertEqual(oobTo.clear, false, 'OOB to returns clear: false');
      assertEqual(
        oobTo.blockedBy?.reason,
        'out_of_bounds',
        'OOB to reason out_of_bounds',
      );
      assertEqual(oobTo.blockedBy?.col, 9, 'OOB to reports bad col');

      // Invalid height options throw RangeError
      for (const badOpt of [-0.1, Number.NaN, Number.POSITIVE_INFINITY]) {
        assertThrowsRangeError(
          () =>
            checkLineOfSight(
              asymGrid,
              {col: 0, row: 0},
              {col: 1, row: 0},
              {observerEyeHeight: badOpt},
            ),
          `Reject invalid observerEyeHeight ${String(badOpt)}`,
        );
        assertThrowsRangeError(
          () =>
            checkLineOfSight(
              asymGrid,
              {col: 0, row: 0},
              {col: 1, row: 0},
              {targetBodyHeight: badOpt},
            ),
          `Reject invalid targetBodyHeight ${String(badOpt)}`,
        );
      }
    },
  );

  console.log(
    `\nAll ${passed} Cortex Spire Phase 2.1 battlefield verification groups passed.`,
  );
  return passed;
}

runAllBattlefieldVerifications();
