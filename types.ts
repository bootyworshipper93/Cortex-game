/**
 * Cortex Spire — Character Stat System (Stage 1, Tier 1.1 Revision)
 *
 * Pure TypeScript data schemas and static category/progression constants.
 * Strictly data definitions only: no derived-stat formulas, no growth algorithms
 * or accumulators, no trait catalogues or generators, no runtime clamping or
 * mutators, and no combat/equipment logic.
 */

// ---------------------------------------------------------------------------
// 1. Static Progression Data Constants (Data Only — No Logic)
// ---------------------------------------------------------------------------

/** Maximum achievable character level. */
export const MAX_LEVEL = 10 as const;

/** Number of individual growth tendencies assigned per character profile. */
export const INDIVIDUAL_TENDENCY_COUNT = 2 as const;

/**
 * Proportional +6.5 weight bonus per individual tendency on a normalized
 * 100-weight species natural-growth scale.
 * Data constant only — no growth algorithm or accumulator is implemented in Tier 1.1.
 */
export const INDIVIDUAL_TENDENCY_WEIGHT_BONUS = 6.5 as const;

// ---------------------------------------------------------------------------
// 2. Universal Base Attributes (9 Attributes)
// ---------------------------------------------------------------------------

/** Ordered readonly list of all 9 universal base attribute keys. */
export const BASE_ATTRIBUTE_KEYS = [
  'strength',
  'constitution',
  'speed',
  'intellect',
  'focus',
  'willpower',
  'perception',
  'defense',
  'magicDefense',
] as const;

/** Union of the 9 universal base attribute identifiers. */
export type BaseAttributeKey = (typeof BASE_ATTRIBUTE_KEYS)[number];

/** Complete map containing numeric values for all 9 universal base attributes. */
export type AttributeBlock = Record<BaseAttributeKey, number>;

/** Sparse map containing numeric values for a subset of universal base attributes. */
export type PartialAttributeBlock = Partial<AttributeBlock>;

// ---------------------------------------------------------------------------
// 3. Eligible Defensive Growth Attributes (4 Attributes)
// ---------------------------------------------------------------------------

/** Ordered readonly list of the 4 attributes eligible for species preferred defenses. */
export const DEFENSIVE_ATTRIBUTE_KEYS = [
  'constitution',
  'defense',
  'magicDefense',
  'willpower',
] as const;

/** Union of the 4 eligible defensive growth attribute identifiers. */
export type DefensiveAttributeKey = (typeof DEFENSIVE_ATTRIBUTE_KEYS)[number];

/** One or two defensive attributes prioritized by a species blueprint. */
export type PreferredDefenses =
  | readonly [DefensiveAttributeKey]
  | readonly [DefensiveAttributeKey, DefensiveAttributeKey];

// ---------------------------------------------------------------------------
// 4. Primary Damage Categories & Separate Supernatural Ability Elements
// ---------------------------------------------------------------------------

/** Ordered readonly list of the 3 primary combat damage categories. */
export const DAMAGE_CATEGORIES = ['physical', 'magical', 'psionic'] as const;

/** Union of the 3 primary combat damage categories. */
export type DamageCategory = (typeof DAMAGE_CATEGORIES)[number];

/**
 * Static mapping documenting which universal base attribute opposes each
 * primary damage category. Mathematical mitigation formulas are deferred.
 */
export const CATEGORY_MITIGATION_ATTRIBUTE: Readonly<
  Record<DamageCategory, BaseAttributeKey>
> = Object.freeze({
  physical: 'defense',
  magical: 'magicDefense',
  psionic: 'willpower',
} as const);

/**
 * Ordered readonly list of extensible supernatural ability element tags,
 * intentionally decoupled from universal mitigation attributes.
 */
export const ABILITY_ELEMENTS = ['divine', 'demonic'] as const;

/** Union of supernatural ability element tags. */
export type AbilityElement = (typeof ABILITY_ELEMENTS)[number];

// ---------------------------------------------------------------------------
// 5. Flexible Optional Resource Schemas (PE, SP, MP, or None)
// ---------------------------------------------------------------------------

/** Ordered readonly list of supported optional combat resource types. */
export const RESOURCE_TYPES = ['PE', 'SP', 'MP'] as const;

/**
 * Optional character resource pool types:
 * - `'PE'`: Psionic Energy
 * - `'SP'`: Stamina Points
 * - `'MP'`: Mana Points
 */
export type ResourceType = (typeof RESOURCE_TYPES)[number];

/**
 * Optional base resource capacities defined on a species blueprint.
 * Species with no secondary resource omit `baseResources` entirely.
 */
export type SpeciesBaseResources = Partial<Record<ResourceType, number>>;

/**
 * Flat map of current runtime resource amounts, keyed only by resources the
 * character's species actually owns. Maximum capacities live exclusively on
 * `ResolvedCharacterStats.maxResources`.
 */
export type CurrentResources = Partial<Record<ResourceType, number>>;

// ---------------------------------------------------------------------------
// 6. Modifiers (Permanent vs. Temporary — Data Only, Path A Base/Modifier Separation)
// ---------------------------------------------------------------------------

/** How a modifier value is applied once derived-stat calculation is implemented. */
export type ModifierMode = 'flat' | 'percent';

/** Derived tactical stat keys that modifiers may target alongside base attributes. */
export type DerivedStatModifierTarget =
  | 'maxHp'
  | 'move'
  | 'maxPE'
  | 'maxSP'
  | 'maxMP'
  | 'accuracy'
  | 'evasion'
  | 'critChance'
  | 'reactionChance'
  | 'height';

/** Any universal base attribute or derived stat that a modifier can target. */
export type ModifierTarget = BaseAttributeKey | DerivedStatModifierTarget;

/** Shared structural fields for all stat modifiers (Path A separation from base stats). */
export interface StatModifier {
  id: string;
  source: string;
  target: ModifierTarget;
  mode: ModifierMode;
  value: number;
}

/** Persistent modifier from colony evolutions, passive unlocks, or equipment. */
export type PermanentModifier = StatModifier & {
  readonly category: 'permanent';
};

/** Time-limited combat buff or debuff that can expire after a turn duration. */
export type TemporaryModifier = StatModifier & {
  readonly category: 'temporary';
  remainingTurns?: number;
};

// ---------------------------------------------------------------------------
// 7. Individual Trait & Profile Schemas (Data Only — No Catalogue or Generator)
// ---------------------------------------------------------------------------

/**
 * Static schema describing a single individual growth-tendency trait.
 * No concrete trait catalogue or assignment generator is implemented in Tier 1.1.
 */
export interface IndividualTraitDefinition {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly targetAttribute: BaseAttributeKey;
  readonly growthWeightBonus: number;
}

/**
 * Per-character immutable individual variance profile referencing assigned trait IDs,
 * individual HP-per-level bonus, and optional individual vertical traversal bonus.
 */
export interface CharacterIndividualProfile {
  readonly traitIds: readonly string[];
  readonly hpPerLevelBonus: number;
  readonly heightBonus?: number | undefined;
}

// ---------------------------------------------------------------------------
// 8. Unit Faction & Runtime Vitals Schema (Data Only)
// ---------------------------------------------------------------------------

/** Tactical allegiance of a unit species. */
export type UnitFaction = 'player' | 'enemy' | 'neutral';

/**
 * Mutable per-encounter vitals container holding current HP and flat current
 * resource amounts for owned resource pools only. Maximum capacities are owned
 * exclusively by `ResolvedCharacterStats` (`maxHp` and `maxResources`).
 */
export interface CharacterRuntimeVitals {
  currentHp: number;
  currentResources: CurrentResources;
}

// ---------------------------------------------------------------------------
// 9. Species Blueprint Schema (Read-Only Template)
// ---------------------------------------------------------------------------

/**
 * Immutable blueprint describing a unit species' baseline data.
 * Serves as the read-only template from which character instances are created.
 */
export interface SpeciesDefinition {
  readonly id: string;
  readonly name: string;
  readonly faction: UnitFaction;
  readonly startingAttributes: Readonly<AttributeBlock>;
  /** Provisional baseline HP until pre-Tier-1.2 calibration. */
  readonly baseHp: number;
  /** Optional provisional per-level HP gain until pre-Tier-1.2 calibration. */
  readonly hpPerLevel?: number | undefined;
  /** Provisional Constitution-to-HP scaling rate until pre-Tier-1.2 calibration. */
  readonly hpConScalingRate: number;
  /** Provisional baseline movement range until pre-Tier-1.2 calibration. */
  readonly baseMove: number;
  /** Optional baseline vertical elevation traversal capability (`Height`); defaults to `StatFormulaConfig.defaultBaseHeight` when omitted. */
  readonly baseHeight?: number | undefined;
  /** Optional provisional base resource capacities until pre-Tier-1.2 calibration; omitted if unused. */
  readonly baseResources?: Readonly<SpeciesBaseResources> | undefined;
  readonly preferredDefenses: PreferredDefenses;
  /** Optional species natural-growth weights (100-weight scale); left `undefined` until calibrated. */
  readonly naturalGrowthWeights?: Readonly<PartialAttributeBlock> | undefined;
}

// ---------------------------------------------------------------------------
// 10. Character Instance Schema (Authoritative Per-Unit Data, Respec-Ready)
// ---------------------------------------------------------------------------

/**
 * Authoritative per-unit data record separating species identity, automatic gains,
 * player-allocated points, unspent points, Path A permanent/temporary modifiers,
 * optional individual profile, and optional runtime vitals.
 */
export interface CharacterInstance {
  readonly instanceId: string;
  readonly speciesId: string;
  displayName?: string;
  /** Current character level (starts at 1). */
  level: number;
  /** Accumulated experience points (starts at 0). */
  xp: number;
  /** Automatic per-attribute gains earned outside manual allocation (starts all 0). */
  autoAttributeGains: AttributeBlock;
  /** Player-assigned per-attribute gains kept separate for clean respec (starts all 0). */
  allocatedAttributes: AttributeBlock;
  /** Unspent attribute points awaiting allocation (starts at 0; never applied until spent). */
  unspentAttributePoints: number;
  /** Persistent stat modifiers currently attached to this character. */
  permanentModifiers: PermanentModifier[];
  /** Active temporary combat modifiers currently attached to this character. */
  temporaryModifiers: TemporaryModifier[];
  /** Optional immutable individual trait/variance profile (starts `undefined`). */
  readonly individualProfile?: CharacterIndividualProfile | undefined;
  /**
   * Runtime encounter vitals. Remains `undefined` on initial construction until
   * initialized by a later runtime resource tier.
   */
  vitals?: CharacterRuntimeVitals | undefined;
}

// ---------------------------------------------------------------------------
// 11. Stat Formula Configuration & Resolved Derived-Stat Schemas (Tier 1.2)
// ---------------------------------------------------------------------------

/** Per-resource level and attribute scaling coefficients. */
export interface ResourceScalingConfig {
  readonly perLevel: number;
  readonly perAttribute: number;
}

/**
 * Centralized configuration controlling derived-stat curves, bounds, and
 * optional resource scaling. All values are injectable for testing and tuning.
 */
export interface StatFormulaConfig {
  readonly mitigationK: number;
  readonly perceptionK: number;
  readonly statusResistanceK: number;
  readonly accuracyBase: number;
  readonly accuracyMaxBonus: number;
  readonly evasionBase: number;
  readonly evasionMaxBonus: number;
  readonly critBase: number;
  readonly critMaxBonus: number;
  readonly reactionBase: number;
  readonly reactionMaxBonus: number;
  readonly hitChanceMin: number;
  readonly hitChanceMax: number;
  readonly statusChanceMin: number;
  readonly statusChanceMax: number;
  readonly defaultBaseHeight: number;
  readonly resourceScaling: Readonly<Record<ResourceType, ResourceScalingConfig>>;
}

/** Resolved maximum capacities for only the resource pools a species actually uses. */
export type ResolvedResources = Partial<Record<ResourceType, number>>;

/** Resolved perception-derived tactical probabilities and accuracy score. */
export interface ResolvedPerceptionStats {
  readonly accuracy: number;
  readonly evasion: number;
  readonly critChance: number;
  readonly reactionChance: number;
}

/** Resolved asymptotic damage mitigation ratios for the three primary categories. */
export interface ResolvedMitigationStats {
  readonly physical: number;
  readonly magical: number;
  readonly psionic: number;
}

/** Resolved asymptotic status-effect resistance ratios. */
export interface ResolvedStatusResistanceStats {
  readonly bodily: number;
  readonly mental: number;
}

/** Complete read-only snapshot of a character's resolved base and derived stats. */
export interface ResolvedCharacterStats {
  readonly baseAttributes: Readonly<AttributeBlock>;
  readonly effectiveAttributes: Readonly<AttributeBlock>;
  readonly maxHp: number;
  readonly maxResources: Readonly<ResolvedResources>;
  readonly move: number;
  readonly height: number;
  readonly perception: ResolvedPerceptionStats;
  readonly mitigation: ResolvedMitigationStats;
  readonly statusResistance: ResolvedStatusResistanceStats;
}

// ---------------------------------------------------------------------------
// 12. Runtime Resource State & Multi-Unit Registry Schemas (Tier 1.3)
// ---------------------------------------------------------------------------

/** Optional dependency injection configuration for `UnitRegistry`. */
export interface UnitRegistryOptions {
  readonly speciesRegistry?: Readonly<
    Record<string, Readonly<SpeciesDefinition>>
  >;
  readonly formulaConfig?: Readonly<StatFormulaConfig>;
}

/** Immutable combined snapshot of a registered unit, its species, stats, and vitals. */
export interface ResolvedUnitState {
  readonly instance: Readonly<CharacterInstance>;
  readonly species: Readonly<SpeciesDefinition>;
  readonly resolved: ResolvedCharacterStats;
  readonly vitals: Readonly<CharacterRuntimeVitals>;
}

/** Outcome returned when attempting to spend from an owned runtime resource pool. */
export interface ResourceSpendResult {
  readonly ok: boolean;
  readonly reason?: 'insufficient';
  readonly resource: ResourceType;
  readonly cost: number;
  readonly previous: number;
  readonly remaining: number;
  readonly max: number;
  readonly vitals: Readonly<CharacterRuntimeVitals>;
}

/** Pure transformation callback passed to `UnitRegistry.updateInstance()`. */
export type CharacterInstanceUpdater = (
  current: CharacterInstance,
) => CharacterInstance;

