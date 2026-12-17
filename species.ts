/**
 * Cortex Spire — Read-Only Species Registry & Reference Data (Stage 1, Tier 1.1 Revision)
 *
 * Defines immutable species blueprints and pure data-record constructors.
 * Strictly data definitions and pure construction only: zero derived-stat formulas,
 * zero growth algorithms/accumulators, zero trait catalogues/generators, zero
 * runtime clamping/mutators, and zero combat/equipment logic.
 */

import type {
  AttributeBlock,
  CharacterInstance,
  SpeciesDefinition,
} from './types';

/**
 * Returns a fresh `AttributeBlock` with all 9 universal base attributes set to `0`.
 * Pure data construction helper only (no stat calculations).
 */
export function createZeroAttributeBlock(): AttributeBlock {
  return {
    strength: 0,
    constitution: 0,
    speed: 0,
    intellect: 0,
    focus: 0,
    willpower: 0,
    perception: 0,
    defense: 0,
    magicDefense: 0,
  };
}

/**
 * Level 1 species blueprint for Veyrath's species (`squib` / `'Squib'`).
 *
 * Notes:
 * - `baseHp`, `hpPerLevel`, `hpConScalingRate`, `baseMove`, and `baseResources`
 *   are provisional values until pre-Tier-1.2 calibration.
 * - `naturalGrowthWeights` is explicitly left `undefined` (not invented before calibration).
 */
export const VEYRATH_SPECIES: Readonly<SpeciesDefinition> = Object.freeze({
  id: 'squib',
  name: 'Squib',
  faction: 'player',
  startingAttributes: Object.freeze({
    strength: 1,
    constitution: 2,
    speed: 2,
    intellect: 2,
    focus: 3,
    willpower: 3,
    perception: 1,
    defense: 1,
    magicDefense: 1,
  }),
  // Provisional Candidate E2 HP calibration
  baseHp: 55,
  // Provisional Candidate E2 HP calibration
  hpPerLevel: 20,
  // Provisional Candidate E2 HP calibration
  hpConScalingRate: 0.07,
  // Provisional until pre-Tier-1.2 calibration
  baseMove: 4,
  // Baseline vertical elevation traversal capability (1 elevation unit up/down)
  baseHeight: 1,
  // Provisional until pre-Tier-1.2 calibration
  baseResources: Object.freeze({
    PE: 30,
  }),
  preferredDefenses: Object.freeze(['willpower', 'defense'] as const),
  // Explicitly left undefined — not invented before growth calibration
  naturalGrowthWeights: undefined,
});

/**
 * Read-only registry mapping species IDs to their immutable definitions.
 */
export const SPECIES_REGISTRY: Readonly<
  Record<string, Readonly<SpeciesDefinition>>
> = Object.freeze({
  [VEYRATH_SPECIES.id]: VEYRATH_SPECIES,
});

/**
 * Looks up an immutable species definition by ID.
 * Uses own-property checking so prototype keys always return `undefined`.
 */
export function getSpeciesById(
  speciesId: string,
): Readonly<SpeciesDefinition> | undefined {
  if (!Object.prototype.hasOwnProperty.call(SPECIES_REGISTRY, speciesId)) {
    return undefined;
  }
  return SPECIES_REGISTRY[speciesId];
}

/**
 * Constructs a fresh Level 1 `CharacterInstance` data record for a registered species.
 *
 * Pure data constructor only:
 * - Validates `speciesId` exists in `SPECIES_REGISTRY`.
 * - Initializes progression fields to baseline Level 1 / 0 values.
 * - Leaves `individualProfile` and `vitals` strictly `undefined`.
 */
export function createInitialCharacterInstance(
  instanceId: string,
  speciesId: string,
  displayName?: string,
): CharacterInstance {
  const species = getSpeciesById(speciesId);
  if (!species) {
    throw new Error(
      `Unknown Cortex Spire speciesId "${speciesId}". Register it in SPECIES_REGISTRY before creating an instance.`,
    );
  }

  const instance: CharacterInstance = {
    instanceId,
    speciesId: species.id,
    level: 1,
    xp: 0,
    autoAttributeGains: createZeroAttributeBlock(),
    allocatedAttributes: createZeroAttributeBlock(),
    unspentAttributePoints: 0,
    permanentModifiers: [],
    temporaryModifiers: [],
    individualProfile: undefined,
    vitals: undefined,
  };

  if (displayName !== undefined) {
    instance.displayName = displayName;
  }

  return instance;
}

/**
 * Convenience constructor returning Veyrath's initial Level 1 `CharacterInstance`.
 */
export function createVeyrathInitialInstance(): CharacterInstance {
  return createInitialCharacterInstance(
    'veyrath',
    VEYRATH_SPECIES.id,
    'Veyrath',
  );
}
