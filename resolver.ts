/**
 * Cortex Spire — Pure Stat & Derived-Stat Resolver (Stage 1, Tier 1.2)
 *
 * Strictly pure, side-effect-free functions computing base attributes,
 * effective attributes, max HP, optional max resources, movement range,
 * perception stats, damage mitigation, status resistance, hit chance, and
 * applied status chance without mutating inputs or runtime vitals.
 */

import {
  RESOURCE_ATTRIBUTE_MAP,
  RESOURCE_MODIFIER_TARGET_MAP,
  STAT_FORMULA_CONFIG,
  validateStatFormulaConfig,
} from './config';
import {
  BASE_ATTRIBUTE_KEYS,
  RESOURCE_TYPES,
  type AttributeBlock,
  type CharacterInstance,
  type ModifierTarget,
  type ResolvedCharacterStats,
  type ResolvedMitigationStats,
  type ResolvedPerceptionStats,
  type ResolvedResources,
  type ResolvedStatusResistanceStats,
  type SpeciesDefinition,
  type StatFormulaConfig,
  type StatModifier,
} from './types';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function safeRatio(statValue: number, k: number): number {
  const nonNegative = Math.max(0, statValue);
  return nonNegative === 0 ? 0 : nonNegative / (nonNegative + k);
}

/**
 * Combines permanent and temporary modifiers into a fresh read-only array
 * without mutating either source array on `instance`.
 */
function collectModifiers(
  instance: CharacterInstance,
): readonly StatModifier[] {
  return [...instance.permanentModifiers, ...instance.temporaryModifiers];
}

/**
 * Applies flat-first, additive-percent modifier stacking for a single target
 * with consistent pre-multiplier non-negative clamping:
 * `Math.max(0, rawValue + sumFlat) * Math.max(0, 1 + sumPercent)`.
 */
function applyModifiers(
  rawValue: number,
  target: ModifierTarget,
  modifiers: readonly StatModifier[],
): number {
  let sumFlat = 0;
  let sumPercent = 0;

  for (const mod of modifiers) {
    if (mod.target !== target) {
      continue;
    }
    if (mod.mode === 'flat') {
      sumFlat += mod.value;
    } else if (mod.mode === 'percent') {
      sumPercent += mod.value;
    }
  }

  return Math.max(0, rawValue + sumFlat) * Math.max(0, 1 + sumPercent);
}

function resolveEffectiveAttributesFromBase(
  baseAttributes: Readonly<AttributeBlock>,
  modifiers: readonly StatModifier[],
): AttributeBlock {
  const result = {} as AttributeBlock;
  for (const key of BASE_ATTRIBUTE_KEYS) {
    result[key] = applyModifiers(baseAttributes[key], key, modifiers);
  }
  return result;
}

/**
 * Resolves a character's unmodified base attributes:
 * `startingAttributes + autoAttributeGains + allocatedAttributes`.
 * Explicitly excludes `unspentAttributePoints`.
 */
export function resolveBaseAttributes(
  instance: CharacterInstance,
  species: Readonly<SpeciesDefinition>,
): AttributeBlock {
  const result = {} as AttributeBlock;
  for (const key of BASE_ATTRIBUTE_KEYS) {
    result[key] =
      species.startingAttributes[key] +
      instance.autoAttributeGains[key] +
      instance.allocatedAttributes[key];
  }
  return result;
}

/**
 * Resolves a character's effective attributes after applying permanent and
 * temporary modifiers. Preserved as unrounded floats (`>= 0`) so downstream
 * derived formulas avoid premature rounding drift.
 */
export function resolveEffectiveAttributes(
  instance: CharacterInstance,
  species: Readonly<SpeciesDefinition>,
): AttributeBlock {
  const baseAttributes = resolveBaseAttributes(instance, species);
  const modifiers = collectModifiers(instance);
  return resolveEffectiveAttributesFromBase(baseAttributes, modifiers);
}

/**
 * Resolves integer maximum HP (`>= 1`) using a single final `Math.round`.
 */
export function resolveMaxHp(
  instance: CharacterInstance,
  species: Readonly<SpeciesDefinition>,
  effectiveCon?: number,
): number {
  const modifiers = collectModifiers(instance);
  const con = Math.max(
    0,
    effectiveCon ?? resolveEffectiveAttributes(instance, species).constitution,
  );
  const levelSteps = Math.max(0, instance.level - 1);
  const perLevel =
    (species.hpPerLevel ?? 0) +
    (instance.individualProfile?.hpPerLevelBonus ?? 0);
  const rawHp =
    species.baseHp +
    levelSteps * perLevel +
    species.baseHp * con * species.hpConScalingRate;

  return Math.max(1, Math.round(applyModifiers(rawHp, 'maxHp', modifiers)));
}

/**
 * Resolves optional maximum resource capacities (`>= 0`, integer) strictly for
 * resource pools present on `species.baseResources`. Omitted pools stay omitted
 * even if modifiers target them.
 */
export function resolveMaxResources(
  instance: CharacterInstance,
  species: Readonly<SpeciesDefinition>,
  effectiveAttributes?: Readonly<AttributeBlock>,
  config: StatFormulaConfig = STAT_FORMULA_CONFIG,
): ResolvedResources {
  validateStatFormulaConfig(config);

  const result: ResolvedResources = {};
  if (!species.baseResources) {
    return result;
  }

  const modifiers = collectModifiers(instance);
  const effective =
    effectiveAttributes ?? resolveEffectiveAttributes(instance, species);
  const levelSteps = Math.max(0, instance.level - 1);

  for (const resourceType of RESOURCE_TYPES) {
    const baseCapacity = species.baseResources[resourceType];
    if (baseCapacity === undefined) {
      continue;
    }
    const scaling = config.resourceScaling[resourceType];
    const attributeKey = RESOURCE_ATTRIBUTE_MAP[resourceType];
    const modifierTarget = RESOURCE_MODIFIER_TARGET_MAP[resourceType];
    const rawCapacity =
      baseCapacity +
      levelSteps * scaling.perLevel +
      Math.max(0, effective[attributeKey]) * scaling.perAttribute;

    result[resourceType] = Math.max(
      0,
      Math.round(applyModifiers(rawCapacity, modifierTarget, modifiers)),
    );
  }

  return result;
}

/**
 * Resolves integer movement range (`>= 0`) after modifiers.
 */
export function resolveMove(
  instance: CharacterInstance,
  species: Readonly<SpeciesDefinition>,
): number {
  const modifiers = collectModifiers(instance);
  return Math.max(
    0,
    Math.round(applyModifiers(species.baseMove, 'move', modifiers)),
  );
}

/**
 * Resolves integer vertical elevation traversal capability (`Height >= 0`)
 * from `species.baseHeight ?? config.defaultBaseHeight`, optional individual
 * `heightBonus`, and permanent/temporary `'height'` modifiers using flat-first,
 * additive-percent stacking and a single final `Math.round`.
 * Unaffected by character level, automatic gains, allocated attributes, or
 * unspent attribute points.
 */
export function resolveHeight(
  instance: CharacterInstance,
  species: Readonly<SpeciesDefinition>,
  config: StatFormulaConfig = STAT_FORMULA_CONFIG,
): number {
  validateStatFormulaConfig(config);

  const baseHeight = species.baseHeight ?? config.defaultBaseHeight;
  if (!Number.isFinite(baseHeight)) {
    throw new RangeError(
      `Invalid SpeciesDefinition: "baseHeight" must be a finite number (received ${String(baseHeight)}).`,
    );
  }

  const heightBonus = instance.individualProfile?.heightBonus ?? 0;
  if (!Number.isFinite(heightBonus)) {
    throw new RangeError(
      `Invalid CharacterIndividualProfile: "heightBonus" must be a finite number (received ${String(heightBonus)}).`,
    );
  }

  const rawHeight = baseHeight + heightBonus;
  const modifiers = collectModifiers(instance);
  const rounded = Math.round(applyModifiers(rawHeight, 'height', modifiers));
  return rounded <= 0 ? 0 : rounded;
}

/**
 * Resolves perception-derived tactical stats:
 * - `accuracy`: `>= 0`, intentionally uncapped above `1.0` internally so high
 *   accuracy can offset elevated evasion before `computeHitChance` clamps.
 * - `evasion`, `critChance`, `reactionChance`: clamped to `[0, 1]`.
 */
export function resolvePerceptionStats(
  instance: CharacterInstance,
  effectivePerception: number,
  config: StatFormulaConfig = STAT_FORMULA_CONFIG,
): ResolvedPerceptionStats {
  validateStatFormulaConfig(config);

  const modifiers = collectModifiers(instance);
  const per = Math.max(0, effectivePerception);
  const perRatio = per === 0 ? 0 : per / (per + config.perceptionK);

  const rawAccuracy = config.accuracyBase + config.accuracyMaxBonus * perRatio;
  const rawEvasion = config.evasionBase + config.evasionMaxBonus * perRatio;
  const rawCrit = config.critBase + config.critMaxBonus * perRatio;
  const rawReaction = config.reactionBase + config.reactionMaxBonus * perRatio;

  return {
    accuracy: applyModifiers(rawAccuracy, 'accuracy', modifiers),
    evasion: clamp(applyModifiers(rawEvasion, 'evasion', modifiers), 0, 1),
    critChance: clamp(applyModifiers(rawCrit, 'critChance', modifiers), 0, 1),
    reactionChance: clamp(
      applyModifiers(rawReaction, 'reactionChance', modifiers),
      0,
      1,
    ),
  };
}

/**
 * Resolves asymptotic damage mitigation ratios across the three primary
 * combat damage categories (`defense -> physical`, `magicDefense -> magical`,
 * `willpower -> psionic`).
 */
export function resolveMitigationStats(
  effectiveAttributes: Readonly<AttributeBlock>,
  config: StatFormulaConfig = STAT_FORMULA_CONFIG,
): ResolvedMitigationStats {
  validateStatFormulaConfig(config);

  return {
    physical: safeRatio(effectiveAttributes.defense, config.mitigationK),
    magical: safeRatio(effectiveAttributes.magicDefense, config.mitigationK),
    psionic: safeRatio(effectiveAttributes.willpower, config.mitigationK),
  };
}

/**
 * Resolves asymptotic status-effect resistance ratios
 * (`constitution -> bodily`, `willpower -> mental`).
 */
export function resolveStatusResistanceStats(
  effectiveAttributes: Readonly<AttributeBlock>,
  config: StatFormulaConfig = STAT_FORMULA_CONFIG,
): ResolvedStatusResistanceStats {
  validateStatFormulaConfig(config);

  return {
    bodily: safeRatio(
      effectiveAttributes.constitution,
      config.statusResistanceK,
    ),
    mental: safeRatio(effectiveAttributes.willpower, config.statusResistanceK),
  };
}

/**
 * Orchestrates full pure resolution of a character's base attributes,
 * effective attributes, max HP, optional max resources, movement range,
 * perception stats, damage mitigation, and status resistance.
 *
 * Never mutates `instance`, `species`, or `instance.vitals`.
 */
export function resolveCharacterStats(
  instance: CharacterInstance,
  species: Readonly<SpeciesDefinition>,
  config: StatFormulaConfig = STAT_FORMULA_CONFIG,
): ResolvedCharacterStats {
  validateStatFormulaConfig(config);

  const baseAttributes = resolveBaseAttributes(instance, species);
  const modifiers = collectModifiers(instance);
  const effectiveAttributes = resolveEffectiveAttributesFromBase(
    baseAttributes,
    modifiers,
  );
  const maxHp = resolveMaxHp(
    instance,
    species,
    effectiveAttributes.constitution,
  );
  const maxResources = resolveMaxResources(
    instance,
    species,
    effectiveAttributes,
    config,
  );
  const move = resolveMove(instance, species);
  const height = resolveHeight(instance, species, config);
  const perception = resolvePerceptionStats(
    instance,
    effectiveAttributes.perception,
    config,
  );
  const mitigation = resolveMitigationStats(effectiveAttributes, config);
  const statusResistance = resolveStatusResistanceStats(
    effectiveAttributes,
    config,
  );

  return {
    baseAttributes,
    effectiveAttributes,
    maxHp,
    maxResources,
    move,
    height,
    perception,
    mitigation,
    statusResistance,
  };
}

/**
 * Computes final bounded hit probability from attacker accuracy and defender
 * evasion, clamped to `[config.hitChanceMin, config.hitChanceMax]`.
 */
export function computeHitChance(
  attackerAccuracy: number,
  defenderEvasion: number,
  config: StatFormulaConfig = STAT_FORMULA_CONFIG,
): number {
  validateStatFormulaConfig(config);
  return clamp(
    attackerAccuracy - defenderEvasion,
    config.hitChanceMin,
    config.hitChanceMax,
  );
}

/**
 * Computes final bounded status application probability.
 * Non-finite or non-positive `baseChance` short-circuits strictly to `0`.
 */
export function computeAppliedStatusChance(
  baseChance: number,
  targetResistance: number,
  config: StatFormulaConfig = STAT_FORMULA_CONFIG,
): number {
  validateStatFormulaConfig(config);
  if (!Number.isFinite(baseChance) || baseChance <= 0) {
    return 0;
  }
  const clampedResistance = Number.isFinite(targetResistance)
    ? clamp(targetResistance, 0, 1)
    : 0;
  return clamp(
    baseChance * (1 - clampedResistance),
    config.statusChanceMin,
    config.statusChanceMax,
  );
}
