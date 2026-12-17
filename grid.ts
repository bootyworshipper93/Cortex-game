/**
 * Cortex Spire — Immutable Battlefield Grid Model
 * (Stage 2, Phase 2.1)
 *
 * Strictly validates dimensions, configurable integer elevation bounds,
 * terrain movement cost/passability independence, and obstacle definitions,
 * then defensively deep-clones and recursively freezes all tile data.
 */

import {
  DEFAULT_MAX_ELEVATION,
  type BattlefieldGridConfig,
  type BattlefieldObstacle,
  type BattlefieldTile,
  type BattlefieldTileInput,
  type TerrainId,
} from './types';

function assertIntegerAtLeast(
  value: unknown,
  min: number,
  label: string,
): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min) {
    throw new RangeError(
      `${label} must be a finite integer >= ${min} (received ${String(value)}).`,
    );
  }
  return value;
}

function assertIntegerInRange(
  value: unknown,
  min: number,
  max: number,
  label: string,
): number {
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < min ||
    value > max
  ) {
    throw new RangeError(
      `${label} must be a finite integer in [${min}, ${max}] (received ${String(value)}).`,
    );
  }
  return value;
}

function cloneAndFreezeObstacle(
  obstacle: BattlefieldObstacle,
  coordLabel: string,
): Readonly<BattlefieldObstacle> {
  if (obstacle === null || typeof obstacle !== 'object') {
    throw new RangeError(`Obstacle at ${coordLabel} must be an object.`);
  }
  if (typeof obstacle.id !== 'string' || obstacle.id.trim().length === 0) {
    throw new RangeError(
      `Obstacle id at ${coordLabel} must be a non-empty string.`,
    );
  }
  if (typeof obstacle.blocksMovement !== 'boolean') {
    throw new RangeError(
      `Obstacle blocksMovement at ${coordLabel} must be a boolean.`,
    );
  }
  if (typeof obstacle.blocksLineOfSight !== 'boolean') {
    throw new RangeError(
      `Obstacle blocksLineOfSight at ${coordLabel} must be a boolean.`,
    );
  }
  const height = assertIntegerAtLeast(
    obstacle.height,
    0,
    `Obstacle height at ${coordLabel}`,
  );

  let frozenTags: readonly string[] | undefined;
  if (obstacle.tags !== undefined) {
    if (!Array.isArray(obstacle.tags)) {
      throw new RangeError(
        `Obstacle tags at ${coordLabel} must be an array of strings.`,
      );
    }
    const clonedTags: string[] = [];
    for (let i = 0; i < obstacle.tags.length; i += 1) {
      const tag = obstacle.tags[i];
      if (typeof tag !== 'string') {
        throw new RangeError(
          `Obstacle tag[${i}] at ${coordLabel} must be a string.`,
        );
      }
      clonedTags.push(tag);
    }
    frozenTags = Object.freeze(clonedTags);
  }

  const cloned: BattlefieldObstacle =
    frozenTags !== undefined
      ? {
          id: obstacle.id,
          blocksMovement: obstacle.blocksMovement,
          blocksLineOfSight: obstacle.blocksLineOfSight,
          height,
          tags: frozenTags,
        }
      : {
          id: obstacle.id,
          blocksMovement: obstacle.blocksMovement,
          blocksLineOfSight: obstacle.blocksLineOfSight,
          height,
        };

  return Object.freeze(cloned);
}

function cloneAndFreezeTile(
  input: BattlefieldTileInput,
  col: number,
  row: number,
  maxElevation: number,
): Readonly<BattlefieldTile> {
  const coordLabel = `(${col}, ${row})`;
  if (input === null || typeof input !== 'object') {
    throw new RangeError(`Tile at ${coordLabel} must be an object.`);
  }

  const elevation = assertIntegerInRange(
    input.elevation,
    0,
    maxElevation,
    `Tile elevation at ${coordLabel}`,
  );

  const rawTerrainId = input.terrainId ?? 'cavern_floor';
  if (typeof rawTerrainId !== 'string' || rawTerrainId.trim().length === 0) {
    throw new RangeError(
      `Tile terrainId at ${coordLabel} must be a non-empty string.`,
    );
  }
  const terrainId: TerrainId = rawTerrainId;

  const passable = input.passable ?? true;
  if (typeof passable !== 'boolean') {
    throw new RangeError(
      `Tile passable at ${coordLabel} must be a boolean.`,
    );
  }

  const moveCost = assertIntegerAtLeast(
    input.moveCost ?? 1,
    1,
    `Tile moveCost at ${coordLabel}`,
  );

  const frozenObstacle =
    input.obstacle !== undefined
      ? cloneAndFreezeObstacle(input.obstacle, coordLabel)
      : undefined;

  const tile: BattlefieldTile =
    frozenObstacle !== undefined
      ? {
          col,
          row,
          elevation,
          terrainId,
          passable,
          moveCost,
          obstacle: frozenObstacle,
        }
      : {
          col,
          row,
          elevation,
          terrainId,
          passable,
          moveCost,
        };

  return Object.freeze(tile);
}

export class BattlefieldGrid {
  public readonly cols: number;
  public readonly rows: number;
  public readonly maxElevation: number;

  private readonly grid: readonly (readonly Readonly<BattlefieldTile>[])[];
  private readonly allTiles: readonly Readonly<BattlefieldTile>[];
  private readonly highestTileElevation: number;

  constructor(config: BattlefieldGridConfig) {
    if (config === null || typeof config !== 'object') {
      throw new RangeError('BattlefieldGridConfig must be an object.');
    }

    const cols = assertIntegerAtLeast(config.cols, 1, 'cols');
    const rows = assertIntegerAtLeast(config.rows, 1, 'rows');
    const maxElevation = assertIntegerAtLeast(
      config.maxElevation ?? DEFAULT_MAX_ELEVATION,
      0,
      'maxElevation',
    );

    if (!Array.isArray(config.tiles) || config.tiles.length !== rows) {
      throw new RangeError(
        `tiles must be an array of length ${rows} (received ${
          Array.isArray(config.tiles) ? config.tiles.length : typeof config.tiles
        }).`,
      );
    }

    const frozenRows: Array<readonly Readonly<BattlefieldTile>[]> = [];
    const flattened: Array<Readonly<BattlefieldTile>> = [];
    let highestElevation = 0;

    for (let row = 0; row < rows; row += 1) {
      const sourceRow = config.tiles[row];
      if (!Array.isArray(sourceRow) || sourceRow.length !== cols) {
        throw new RangeError(
          `tiles[${row}] must be an array of length ${cols} (received ${
            Array.isArray(sourceRow) ? sourceRow.length : typeof sourceRow
          }).`,
        );
      }

      const clonedRow: Array<Readonly<BattlefieldTile>> = [];
      for (let col = 0; col < cols; col += 1) {
        const frozenTile = cloneAndFreezeTile(
          sourceRow[col],
          col,
          row,
          maxElevation,
        );
        if (frozenTile.elevation > highestElevation) {
          highestElevation = frozenTile.elevation;
        }
        clonedRow.push(frozenTile);
        flattened.push(frozenTile);
      }
      frozenRows.push(Object.freeze(clonedRow));
    }

    this.cols = cols;
    this.rows = rows;
    this.maxElevation = maxElevation;
    this.grid = Object.freeze(frozenRows);
    this.allTiles = Object.freeze(flattened);
    this.highestTileElevation = highestElevation;

    Object.freeze(this);
  }

  /**
   * Returns the highest actual tile elevation present in this grid (distinct
   * from the grid's configured upper elevation cap `maxElevation`).
   */
  public getHighestTileElevation(): number {
    return this.highestTileElevation;
  }

  /**
   * Returns `true` iff `(col, row)` are finite integers within `[0, cols) × [0, rows)`.
   */
  public isInBounds(col: number, row: number): boolean {
    return (
      Number.isInteger(col) &&
      Number.isInteger(row) &&
      col >= 0 &&
      col < this.cols &&
      row >= 0 &&
      row < this.rows
    );
  }

  /**
   * Returns the frozen tile at `(col, row)`, or `undefined` if out of bounds.
   */
  public getTile(
    col: number,
    row: number,
  ): Readonly<BattlefieldTile> | undefined {
    if (!this.isInBounds(col, row)) {
      return undefined;
    }
    return this.grid[row][col];
  }

  /**
   * Returns the frozen tile at `(col, row)`, throwing `RangeError` if out of bounds.
   */
  public requireTile(col: number, row: number): Readonly<BattlefieldTile> {
    if (!this.isInBounds(col, row)) {
      throw new RangeError(
        `Grid coordinate (${String(col)}, ${String(row)}) is out of bounds for ${this.cols}×${this.rows} grid.`,
      );
    }
    return this.grid[row][col];
  }

  /**
   * Returns the integer elevation of `(col, row)`, or `undefined` if out of bounds.
   */
  public getElevation(col: number, row: number): number | undefined {
    return this.getTile(col, row)?.elevation;
  }

  /**
   * Returns all tiles in deterministic row-major order as a frozen array.
   */
  public getAllTiles(): readonly Readonly<BattlefieldTile>[] {
    return this.allTiles;
  }
}

export function createBattlefieldGrid(
  config: BattlefieldGridConfig,
): BattlefieldGrid {
  return new BattlefieldGrid(config);
}
