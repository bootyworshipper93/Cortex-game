/**
 * Cortex Spire — Character Stat System Barrel Export (Stage 1, Tiers 1.1–1.3)
 *
 * Re-exports all Tier 1.1 data schemas, static constants, species registry
 * entries, and pure data-record constructors; Tier 1.2 config, config
 * validation, and pure stat/derived-stat resolver functions; and Tier 1.3
 * pure runtime vitals helpers and the canonical multi-unit registry.
 */

export {
  ABILITY_ELEMENTS,
  BASE_ATTRIBUTE_KEYS,
  CATEGORY_MITIGATION_ATTRIBUTE,
  DAMAGE_CATEGORIES,
  DEFENSIVE_ATTRIBUTE_KEYS,
  INDIVIDUAL_TENDENCY_COUNT,
  INDIVIDUAL_TENDENCY_WEIGHT_BONUS,
  MAX_LEVEL,
  RESOURCE_TYPES,
} from './types';

export type {
  AbilityElement,
  AttributeBlock,
  BaseAttributeKey,
  CharacterIndividualProfile,
  CharacterInstance,
  CharacterInstanceUpdater,
  CharacterRuntimeVitals,
  CurrentResources,
  DamageCategory,
  DefensiveAttributeKey,
  DerivedStatModifierTarget,
  IndividualTraitDefinition,
  ModifierMode,
  ModifierTarget,
  PartialAttributeBlock,
  PermanentModifier,
  PreferredDefenses,
  ResolvedCharacterStats,
  ResolvedMitigationStats,
  ResolvedPerceptionStats,
  ResolvedResources,
  ResolvedStatusResistanceStats,
  ResolvedUnitState,
  ResourceScalingConfig,
  ResourceSpendResult,
  ResourceType,
  SpeciesBaseResources,
  SpeciesDefinition,
  StatFormulaConfig,
  StatModifier,
  TemporaryModifier,
  UnitFaction,
  UnitRegistryOptions,
} from './types';

export {
  createInitialCharacterInstance,
  createVeyrathInitialInstance,
  createZeroAttributeBlock,
  getSpeciesById,
  SPECIES_REGISTRY,
  VEYRATH_SPECIES,
} from './species';

export {
  RESOURCE_ATTRIBUTE_MAP,
  RESOURCE_MODIFIER_TARGET_MAP,
  STAT_FORMULA_CONFIG,
  validateStatFormulaConfig,
} from './config';

export {
  computeAppliedStatusChance,
  computeHitChance,
  resolveBaseAttributes,
  resolveCharacterStats,
  resolveEffectiveAttributes,
  resolveHeight,
  resolveMaxHp,
  resolveMaxResources,
  resolveMitigationStats,
  resolveMove,
  resolvePerceptionStats,
  resolveStatusResistanceStats,
} from './resolver';

export {
  adjustCurrentHp,
  adjustCurrentResource,
  hasResolvedResource,
  initializeRuntimeVitals,
  normalizeRuntimeValue,
  reconcileRuntimeVitals,
  setCurrentHp,
  setCurrentResource,
  trySpendResolvedResource,
} from './vitals';

export {
  cloneCharacterInstance,
  cloneFormulaConfig,
  cloneSpeciesDefinition,
  createUnitRegistry,
  UnitRegistry,
} from './registry';
