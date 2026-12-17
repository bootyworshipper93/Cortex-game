/**
 * Cortex Spire — Preview Battlefield Preset (`9 × 15` Stepped Subterranean Arena)
 * (Stage 2, Phase 2.1)
 *
 * Reproduces verbatim the exact `9 × 15` whole-number elevation topology (`0, 1, 2`),
 * Veyrath starting tile `(5, 4)`, and deterministic anti-clumped `'damp_cavern_floor'` /
 * `'cavern_floor'` terrain distribution from `IsoPreviewEngine.ts`.
 */

import {createBattlefieldGrid, type BattlefieldGrid} from './grid';
import {
  DEFAULT_MAX_ELEVATION,
  type BattlefieldObstacle,
  type BattlefieldTileInput,
  type GridCoord,
  type TerrainId,
} from './types';

export const PREVIEW_BATTLEFIELD_COLS = 9;
export const PREVIEW_BATTLEFIELD_ROWS = 15;

export const PREVIEW_VEYRATH_START: Readonly<GridCoord> = Object.freeze({
  col: 5,
  row: 4,
});

/**
 * Exact `9 × 15` whole-number elevation layout (`0, 1, 2`) matching
 * `IsoPreviewEngine.ts`'s `ELEVATION_MAP` verbatim.
 */
export const PREVIEW_ELEVATION_LAYOUT: readonly (readonly number[])[] =
  Object.freeze(
    [
      // col: 0  1  2  3  4  5  6  7  8
      [1, 1, 2, 2, 1, 0, 0, 1, 1], // row 0
      [0, 1, 1, 1, 0, 0, 0, 0, 1], // row 1
      [0, 0, 0, 0, 0, 0, 0, 0, 0], // row 2
      [0, 0, 0, 0, 0, 0, 0, 0, 0], // row 3
      [0, 0, 1, 1, 0, 0, 0, 0, 1], // row 4 (Veyrath start at (5, 4), elevation 0)
      [0, 0, 1, 1, 1, 1, 1, 1, 1], // row 5
      [0, 2, 2, 1, 1, 1, 1, 1, 1], // row 6
      [0, 2, 2, 0, 1, 1, 1, 1, 2], // row 7
      [0, 0, 0, 0, 2, 2, 2, 2, 2], // row 8
      [0, 0, 0, 0, 2, 2, 2, 2, 2], // row 9
      [0, 0, 0, 0, 0, 2, 2, 2, 1], // row 10
      [0, 0, 0, 0, 0, 0, 0, 1, 1], // row 11
      [0, 0, 1, 1, 1, 0, 0, 0, 1], // row 12
      [0, 1, 2, 2, 1, 1, 0, 0, 1], // row 13
      [0, 0, 1, 1, 1, 0, 0, 0, 0], // row 14
    ].map((row) => Object.freeze(row)),
  );

// ---------------------------------------------------------------------------
// Deterministic Anti-Clumped Dual Floor Assignment Solver
// Mirrors `IsoPreviewEngine.ts`'s `buildAntiClumpedDualFloorGrid` verbatim so
// every tile receives the exact same `'damp_cavern_floor'` (bit 0) vs
// `'cavern_floor'` (bit 1) terrain assignment across all 135 tiles.
// ---------------------------------------------------------------------------

const ORIGINAL_GRID_COLS = 10;
const ORIGINAL_GRID_ROWS = 7;
const EXPANSION_NORTH_ROWS = 2;
const PREV_GRID_COLS = 12;
const PREV_GRID_ROWS = 9;
const REORIENT_NORTH_ROWS = 2;

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function evaluateDualFloorGrid(
  grid: number[][],
  cols: number,
  rows: number,
  targetSameEdges: number,
): {
  hardViolations: number;
  score: number;
  hardCells: boolean[][];
} {
  const hardCells: boolean[][] = Array.from({length: rows}, () =>
    new Array<boolean>(cols).fill(false),
  );
  let blocks2x2 = 0;
  let runs3 = 0;
  let sameEdges = 0;
  let checker3x3 = 0;

  for (let r = 0; r < rows - 1; r += 1) {
    for (let c = 0; c < cols - 1; c += 1) {
      const v = grid[r][c];
      if (
        grid[r][c + 1] === v &&
        grid[r + 1][c] === v &&
        grid[r + 1][c + 1] === v
      ) {
        blocks2x2 += 1;
        hardCells[r][c] = true;
        hardCells[r][c + 1] = true;
        hardCells[r + 1][c] = true;
        hardCells[r + 1][c + 1] = true;
      }
    }
  }

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols - 2; c += 1) {
      const v = grid[r][c];
      if (grid[r][c + 1] === v && grid[r][c + 2] === v) {
        runs3 += 1;
        hardCells[r][c] = true;
        hardCells[r][c + 1] = true;
        hardCells[r][c + 2] = true;
      }
    }
  }

  for (let r = 0; r < rows - 2; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const v = grid[r][c];
      if (grid[r + 1][c] === v && grid[r + 2][c] === v) {
        runs3 += 1;
        hardCells[r][c] = true;
        hardCells[r + 1][c] = true;
        hardCells[r + 2][c] = true;
      }
    }
  }

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (c + 1 < cols && grid[r][c] === grid[r][c + 1]) sameEdges += 1;
      if (r + 1 < rows && grid[r][c] === grid[r + 1][c]) sameEdges += 1;
    }
  }

  for (let r = 0; r < rows - 2; r += 1) {
    for (let c = 0; c < cols - 2; c += 1) {
      const baseParity = grid[r][c] ^ ((r + c) & 1);
      let isChecker = true;
      for (let dr = 0; dr < 3 && isChecker; dr += 1) {
        for (let dc = 0; dc < 3; dc += 1) {
          if ((grid[r + dr][c + dc] ^ ((r + dr + c + dc) & 1)) !== baseParity) {
            isChecker = false;
            break;
          }
        }
      }
      if (isChecker) checker3x3 += 1;
    }
  }

  const hardViolations = blocks2x2 + runs3;
  const score =
    blocks2x2 * 400 +
    runs3 * 220 +
    checker3x3 * 14 +
    Math.abs(sameEdges - targetSameEdges) * 0.85;
  return {hardViolations, score, hardCells};
}

function solveBaseDualFloorBits(
  cols: number,
  rows: number,
  getElevation: (col: number, row: number) => number,
): number[][] {
  const rand = seededRandom(59387);
  const grid: number[][] = Array.from({length: rows}, () =>
    new Array<number>(cols).fill(0),
  );

  const elevBuckets = new Map<number, GridCoord[]>();
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const e = getElevation(c, r);
      const list = elevBuckets.get(e);
      if (list) list.push({col: c, row: r});
      else elevBuckets.set(e, [{col: c, row: r}]);
    }
  }

  const elevKeys = Array.from(elevBuckets.keys()).sort((a, b) => a - b);
  let oddRemainderToggle = 0;
  for (const e of elevKeys) {
    const cells = elevBuckets.get(e)!;
    for (let i = cells.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = cells[i];
      cells[i] = cells[j];
      cells[j] = tmp;
    }
    const half = Math.floor(cells.length / 2);
    const onesCount =
      cells.length % 2 === 1 ? half + (oddRemainderToggle++ % 2) : half;
    for (let i = 0; i < cells.length; i += 1) {
      grid[cells[i].row][cells[i].col] = i < onesCount ? 1 : 0;
    }
  }

  const totalEdges =
    rows * Math.max(0, cols - 1) + cols * Math.max(0, rows - 1);
  const targetSameEdges = Math.round(totalEdges * 0.34);

  for (let pass = 0; pass < 45; pass += 1) {
    const cur = evaluateDualFloorGrid(grid, cols, rows, targetSameEdges);
    const resolveHardOnly = cur.hardViolations > 0;
    let bestScore = cur.score;
    let bestSwap: [GridCoord, GridCoord] | null = null;

    for (const e of elevKeys) {
      const cells = elevBuckets.get(e)!;
      for (let i = 0; i < cells.length; i += 1) {
        const a = cells[i];
        if (resolveHardOnly && !cur.hardCells[a.row][a.col]) continue;
        const va = grid[a.row][a.col];
        for (let j = 0; j < cells.length; j += 1) {
          if (i === j) continue;
          const b = cells[j];
          if (grid[b.row][b.col] === va) continue;
          if (!resolveHardOnly && j < i) continue;

          grid[a.row][a.col] = 1 - va;
          grid[b.row][b.col] = va;
          const next = evaluateDualFloorGrid(grid, cols, rows, targetSameEdges);
          if (
            next.score < bestScore - 1e-6 &&
            (resolveHardOnly || next.hardViolations === 0)
          ) {
            bestScore = next.score;
            bestSwap = [a, b];
          }
          grid[a.row][a.col] = va;
          grid[b.row][b.col] = 1 - va;
        }
      }
    }

    if (!bestSwap) break;
    const [a, b] = bestSwap;
    const tmp = grid[a.row][a.col];
    grid[a.row][a.col] = grid[b.row][b.col];
    grid[b.row][b.col] = tmp;
  }

  return grid;
}

function solveUnlockedDualFloorExtensions(
  grid: number[][],
  locked: boolean[][],
  cols: number,
  rows: number,
  getElevation: (col: number, row: number) => number,
  seed: number,
): number[][] {
  const extRand = seededRandom(seed);
  const extElevBuckets = new Map<number, GridCoord[]>();
  const allUnlocked: GridCoord[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (locked[r][c]) continue;
      const coord: GridCoord = {col: c, row: r};
      allUnlocked.push(coord);
      const e = getElevation(c, r);
      const list = extElevBuckets.get(e);
      if (list) list.push(coord);
      else extElevBuckets.set(e, [coord]);
    }
  }

  const extElevKeys = Array.from(extElevBuckets.keys()).sort((a, b) => a - b);
  let oddRemainderToggle = 0;
  for (const e of extElevKeys) {
    const cells = extElevBuckets.get(e)!;
    for (let i = cells.length - 1; i > 0; i -= 1) {
      const j = Math.floor(extRand() * (i + 1));
      const tmp = cells[i];
      cells[i] = cells[j];
      cells[j] = tmp;
    }
    const half = Math.floor(cells.length / 2);
    const onesCount =
      cells.length % 2 === 1 ? half + (oddRemainderToggle++ % 2) : half;
    for (let i = 0; i < cells.length; i += 1) {
      grid[cells[i].row][cells[i].col] = i < onesCount ? 1 : 0;
    }
  }

  const totalEdges =
    rows * Math.max(0, cols - 1) + cols * Math.max(0, rows - 1);
  const targetSameEdges = Math.round(totalEdges * 0.34);

  for (let pass = 0; pass < 60; pass += 1) {
    const cur = evaluateDualFloorGrid(grid, cols, rows, targetSameEdges);
    const resolveHardOnly = cur.hardViolations > 0;
    let bestScore = cur.score;
    let bestSwap: [GridCoord, GridCoord] | null = null;

    for (const e of extElevKeys) {
      const cells = extElevBuckets.get(e)!;
      for (let i = 0; i < cells.length; i += 1) {
        const a = cells[i];
        if (resolveHardOnly && !cur.hardCells[a.row][a.col]) continue;
        const va = grid[a.row][a.col];
        for (let j = 0; j < cells.length; j += 1) {
          if (i === j) continue;
          const b = cells[j];
          if (grid[b.row][b.col] === va) continue;
          if (!resolveHardOnly && j < i) continue;

          grid[a.row][a.col] = 1 - va;
          grid[b.row][b.col] = va;
          const next = evaluateDualFloorGrid(grid, cols, rows, targetSameEdges);
          if (
            next.score < bestScore - 1e-6 &&
            (resolveHardOnly || next.hardViolations === 0)
          ) {
            bestScore = next.score;
            bestSwap = [a, b];
          }
          grid[a.row][a.col] = va;
          grid[b.row][b.col] = 1 - va;
        }
      }
    }

    if (!bestSwap && resolveHardOnly) {
      for (let i = 0; i < allUnlocked.length; i += 1) {
        const a = allUnlocked[i];
        if (!cur.hardCells[a.row][a.col]) continue;
        const va = grid[a.row][a.col];
        for (let j = 0; j < allUnlocked.length; j += 1) {
          if (i === j) continue;
          const b = allUnlocked[j];
          if (grid[b.row][b.col] === va) continue;

          grid[a.row][a.col] = 1 - va;
          grid[b.row][b.col] = va;
          const next = evaluateDualFloorGrid(grid, cols, rows, targetSameEdges);
          if (next.score < bestScore - 1e-6) {
            bestScore = next.score;
            bestSwap = [a, b];
          }
          grid[a.row][a.col] = va;
          grid[b.row][b.col] = 1 - va;
        }
      }
    }

    if (bestSwap) {
      const [a, b] = bestSwap;
      const tmp = grid[a.row][a.col];
      grid[a.row][a.col] = grid[b.row][b.col];
      grid[b.row][b.col] = tmp;
      continue;
    }

    if (resolveHardOnly) {
      let bestFlip: GridCoord | null = null;
      for (const a of allUnlocked) {
        if (!cur.hardCells[a.row][a.col]) continue;
        const va = grid[a.row][a.col];
        grid[a.row][a.col] = 1 - va;
        const next = evaluateDualFloorGrid(grid, cols, rows, targetSameEdges);
        if (next.score < bestScore - 1e-6) {
          bestScore = next.score;
          bestFlip = a;
        }
        grid[a.row][a.col] = va;
      }
      if (bestFlip) {
        grid[bestFlip.row][bestFlip.col] = 1 - grid[bestFlip.row][bestFlip.col];
        continue;
      }
    }
    break;
  }

  return grid;
}

function buildPrev12x9DualFloorBits(
  getPrevElevation: (oldCol: number, oldRow: number) => number,
): number[][] {
  const origBits = solveBaseDualFloorBits(
    ORIGINAL_GRID_COLS,
    ORIGINAL_GRID_ROWS,
    (origCol, origRow) =>
      getPrevElevation(origCol, origRow + EXPANSION_NORTH_ROWS),
  );

  const grid: number[][] = Array.from({length: PREV_GRID_ROWS}, () =>
    new Array<number>(PREV_GRID_COLS).fill(0),
  );
  const locked: boolean[][] = Array.from({length: PREV_GRID_ROWS}, () =>
    new Array<boolean>(PREV_GRID_COLS).fill(false),
  );

  for (let oldR = 0; oldR < ORIGINAL_GRID_ROWS; oldR += 1) {
    const prevR = oldR + EXPANSION_NORTH_ROWS;
    for (let oldC = 0; oldC < ORIGINAL_GRID_COLS; oldC += 1) {
      grid[prevR][oldC] = origBits[oldR][oldC];
      locked[prevR][oldC] = true;
    }
  }

  return solveUnlockedDualFloorExtensions(
    grid,
    locked,
    PREV_GRID_COLS,
    PREV_GRID_ROWS,
    getPrevElevation,
    91423,
  );
}

function buildPreviewTerrainLayout(): readonly (readonly TerrainId[])[] {
  const getElevation = (col: number, row: number): number =>
    PREVIEW_ELEVATION_LAYOUT[row]?.[col] ?? 0;

  const prevBits = buildPrev12x9DualFloorBits((oldCol, oldRow) =>
    getElevation(PREV_GRID_ROWS - 1 - oldRow, oldCol + REORIENT_NORTH_ROWS),
  );

  const grid: number[][] = Array.from({length: PREVIEW_BATTLEFIELD_ROWS}, () =>
    new Array<number>(PREVIEW_BATTLEFIELD_COLS).fill(0),
  );
  const locked: boolean[][] = Array.from(
    {length: PREVIEW_BATTLEFIELD_ROWS},
    () => new Array<boolean>(PREVIEW_BATTLEFIELD_COLS).fill(false),
  );

  for (let oldR = 0; oldR < PREV_GRID_ROWS; oldR += 1) {
    const newC = PREV_GRID_ROWS - 1 - oldR;
    for (let oldC = 0; oldC < PREV_GRID_COLS; oldC += 1) {
      const newR = oldC + REORIENT_NORTH_ROWS;
      grid[newR][newC] = prevBits[oldR][oldC];
      locked[newR][newC] = true;
    }
  }

  const solvedBits = solveUnlockedDualFloorExtensions(
    grid,
    locked,
    PREVIEW_BATTLEFIELD_COLS,
    PREVIEW_BATTLEFIELD_ROWS,
    getElevation,
    147913,
  );

  return Object.freeze(
    solvedBits.map((rowBits) =>
      Object.freeze(
        rowBits.map<TerrainId>((bit) =>
          bit === 0 ? 'damp_cavern_floor' : 'cavern_floor',
        ),
      ),
    ),
  );
}

const PREVIEW_TERRAIN_LAYOUT: readonly (readonly TerrainId[])[] =
  buildPreviewTerrainLayout();

/**
 * Creates a fresh `9 × 15` `BattlefieldGrid` matching the live preview arena's
 * exact whole-number elevations (`0, 1, 2`), `'cavern_floor'` / `'damp_cavern_floor'`
 * terrain assignments, `passable: true`, `moveCost: 1`, and zero obstacles.
 */
export function createPreviewBattlefieldGrid(
  maxElevation: number = DEFAULT_MAX_ELEVATION,
): BattlefieldGrid {
  const tiles: BattlefieldTileInput[][] = [];

  for (let row = 0; row < PREVIEW_BATTLEFIELD_ROWS; row += 1) {
    const rowTiles: BattlefieldTileInput[] = [];
    for (let col = 0; col < PREVIEW_BATTLEFIELD_COLS; col += 1) {
      rowTiles.push({
        elevation: PREVIEW_ELEVATION_LAYOUT[row][col],
        terrainId: PREVIEW_TERRAIN_LAYOUT[row][col],
        passable: true,
        moveCost: 1,
      });
    }
    tiles.push(rowTiles);
  }

  return createBattlefieldGrid({
    cols: PREVIEW_BATTLEFIELD_COLS,
    rows: PREVIEW_BATTLEFIELD_ROWS,
    maxElevation,
    tiles,
  });
}

export interface BattlefieldObstaclePlacement {
  readonly col: number;
  readonly row: number;
  readonly obstacle: BattlefieldObstacle;
}

/**
 * Clones `baseGrid` (preserving every tile's elevation, terrainId, passability,
 * moveCost, and maxElevation identically) while attaching `obstacle` definitions
 * strictly at valid in-bounds placement coordinates.
 */
export function createBattlefieldGridWithObstacles(
  baseGrid: BattlefieldGrid,
  placements: readonly BattlefieldObstaclePlacement[],
): BattlefieldGrid {
  const obstacleByCoord = new Map<string, BattlefieldObstacle>();
  for (let i = 0; i < placements.length; i += 1) {
    const p = placements[i];
    if (baseGrid.isInBounds(p.col, p.row)) {
      obstacleByCoord.set(`${p.col},${p.row}`, p.obstacle);
    }
  }

  const tiles: BattlefieldTileInput[][] = [];
  for (let row = 0; row < baseGrid.rows; row += 1) {
    const rowTiles: BattlefieldTileInput[] = [];
    for (let col = 0; col < baseGrid.cols; col += 1) {
      const src = baseGrid.requireTile(col, row);
      const placed = obstacleByCoord.get(`${col},${row}`) ?? src.obstacle;
      rowTiles.push(
        placed !== undefined
          ? {
              elevation: src.elevation,
              terrainId: src.terrainId,
              passable: src.passable,
              moveCost: src.moveCost,
              obstacle: placed,
            }
          : {
              elevation: src.elevation,
              terrainId: src.terrainId,
              passable: src.passable,
              moveCost: src.moveCost,
            },
      );
    }
    tiles.push(rowTiles);
  }

  return createBattlefieldGrid({
    cols: baseGrid.cols,
    rows: baseGrid.rows,
    maxElevation: baseGrid.maxElevation,
    tiles,
  });
}
