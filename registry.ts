/**
 * Cortex Spire — Multi-Unit Runtime Registry (Stage 1, Tier 1.3)
 *
 * Canonical per-unit storage managing registration, deep-cloned isolation,
 * recursive snapshot freezing, atomic instance updates, and runtime HP /
 * resource mutations backed strictly by Tier 1.2 `resolveCharacterStats`.
 */

import {STAT_FORMULA_CONFIG, validateStatFormulaConfig} from './config';
import {resolveCharacterStats} from './resolver';
import {SPECIES_REGISTRY} from './species';
import {
  BASE_ATTRIBUTE_KEYS,
  MAX_LEVEL,
  RESOURCE_TYPES,
  type AttributeBlock,
  type CharacterInstance,
  type CharacterInstanceUpdater,
  type CharacterRuntimeVitals,
  type CurrentResources,
  type PartialAttributeBlock,
  type PreferredDefenses,
  type ResolvedCharacterStats,
  type ResolvedUnitState,
  type ResourceSpendResult,
  type ResourceType,
  type SpeciesBaseResources,
  type SpeciesDefinition,
  type StatFormulaConfig,
  type UnitRegistryOptions,
} from './types';
import {
  adjustCurrentHp as adjustCurrentHpPure,
  adjustCurrentResource as adjustCurrentResourcePure,
  hasResolvedResource,
  initializeRuntimeVitals,
  reconcileRuntimeVitals,
  setCurrentHp as setCurrentHpPure,
  setCurrentResource as setCurrentResourcePure,
  trySpendResolvedResource,
} from './vitals';

function deepFreezeInternal<T>(value: T, visited: WeakSet<object>): Readonly<T> {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  const obj = value as object;
  if (visited.has(obj)) {
    return value;
  }
  visited.add(obj);

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      deepFreezeInternal(value[i], visited);
    }
  } else {
    for (const key of Object.keys(obj)) {
      deepFreezeInternal((obj as Record<string, unknown>)[key], visited);
    }
  }

  return Object.freeze(value);
}

function deepFreeze<T>(value: T): Readonly<T> {
  return deepFreezeInternal(value, new WeakSet<object>());
}

function cloneAttributeBlock(block: Readonly<AttributeBlock>): AttributeBlock {
  const cloned = {} as AttributeBlock;
  for (const key of BASE_ATTRIBUTE_KEYS) {
    cloned[key] = block[key];
  }
  return cloned;
}

function clonePartialAttributeBlock(
  block: Readonly<PartialAttributeBlock> | undefined,
): PartialAttributeBlock | undefined {
  if (block === undefined) {
    return undefined;
  }
  const cloned: PartialAttributeBlock = {};
  for (const key of BASE_ATTRIBUTE_KEYS) {
    if (
      Object.prototype.hasOwnProperty.call(block, key) &&
      block[key] !== undefined
    ) {
      cloned[key] = block[key];
    }
  }
  return cloned;
}

function cloneSpeciesBaseResources(
  resources: Readonly<SpeciesBaseResources> | undefined,
): SpeciesBaseResources | undefined {
  if (resources === undefined) {
    return undefined;
  }
  const cloned: SpeciesBaseResources = {};
  for (const resource of RESOURCE_TYPES) {
    if (
      Object.prototype.hasOwnProperty.call(resources, resource) &&
      resources[resource] !== undefined
    ) {
      cloned[resource] = resources[resource];
    }
  }
  return cloned;
}

function clonePreferredDefenses(defenses: PreferredDefenses): PreferredDefenses {
  if (defenses.length === 2) {
    return [defenses[0], defenses[1]] as const;
  }
  return [defenses[0]] as const;
}

export function cloneSpeciesDefinition(
  species: Readonly<SpeciesDefinition>,
): SpeciesDefinition {
  return {
    id: species.id,
    name: species.name,
    faction: species.faction,
    startingAttributes: cloneAttributeBlock(species.startingAttributes),
    baseHp: species.baseHp,
    hpPerLevel: species.hpPerLevel,
    hpConScalingRate: species.hpConScalingRate,
    baseMove: species.baseMove,
    ...(species.baseHeight !== undefined
      ? {baseHeight: species.baseHeight}
      : {}),
    baseResources: cloneSpeciesBaseResources(species.baseResources),
    preferredDefenses: clonePreferredDefenses(species.preferredDefenses),
    naturalGrowthWeights: clonePartialAttributeBlock(
      species.naturalGrowthWeights,
    ),
  };
}

export function cloneFormulaConfig(
  config: Readonly<StatFormulaConfig>,
): StatFormulaConfig {
  validateStatFormulaConfig(config);

  return {
    mitigationK: config.mitigationK,
    perceptionK: config.perceptionK,
    statusResistanceK: config.statusResistanceK,
    accuracyBase: config.accuracyBase,
    accuracyMaxBonus: config.accuracyMaxBonus,
    evasionBase: config.evasionBase,
    evasionMaxBonus: config.evasionMaxBonus,
    critBase: config.critBase,
    critMaxBonus: config.critMaxBonus,
    reactionBase: config.reactionBase,
    reactionMaxBonus: config.reactionMaxBonus,
    hitChanceMin: config.hitChanceMin,
    hitChanceMax: config.hitChanceMax,
    statusChanceMin: config.statusChanceMin,
    statusChanceMax: config.statusChanceMax,
    defaultBaseHeight: config.defaultBaseHeight,
    resourceScaling: {
      SP: {
        perLevel: config.resourceScaling.SP.perLevel,
        perAttribute: config.resourceScaling.SP.perAttribute,
      },
      MP: {
        perLevel: config.resourceScaling.MP.perLevel,
        perAttribute: config.resourceScaling.MP.perAttribute,
      },
      PE: {
        perLevel: config.resourceScaling.PE.perLevel,
        perAttribute: config.resourceScaling.PE.perAttribute,
      },
    },
  };
}

function cloneCurrentResources(
  resources: Readonly<CurrentResources> | undefined,
): CurrentResources {
  const cloned: CurrentResources = {};
  if (resources === undefined) {
    return cloned;
  }
  for (const key of Object.keys(resources) as ResourceType[]) {
    const amount = resources[key];
    if (amount !== undefined) {
      cloned[key] = amount;
    }
  }
  return cloned;
}

function cloneRuntimeVitals(
  vitals: Readonly<CharacterRuntimeVitals> | undefined,
): CharacterRuntimeVitals | undefined {
  if (vitals === undefined) {
    return undefined;
  }
  return {
    currentHp: vitals.currentHp,
    currentResources: cloneCurrentResources(vitals.currentResources),
  };
}

export function cloneCharacterInstance(
  instance: Readonly<CharacterInstance>,
): CharacterInstance {
  const cloned: CharacterInstance = {
    instanceId: instance.instanceId,
    speciesId: instance.speciesId,
    level: instance.level,
    xp: instance.xp,
    autoAttributeGains: cloneAttributeBlock(instance.autoAttributeGains),
    allocatedAttributes: cloneAttributeBlock(instance.allocatedAttributes),
    unspentAttributePoints: instance.unspentAttributePoints,
    permanentModifiers: instance.permanentModifiers.map((mod) => ({...mod})),
    temporaryModifiers: instance.temporaryModifiers.map((mod) => ({...mod})),
    individualProfile:
      instance.individualProfile !== undefined
        ? {
            traitIds: [...instance.individualProfile.traitIds],
            hpPerLevelBonus: instance.individualProfile.hpPerLevelBonus,
            ...(instance.individualProfile.heightBonus !== undefined
              ? {heightBonus: instance.individualProfile.heightBonus}
              : {}),
          }
        : undefined,
    vitals: cloneRuntimeVitals(instance.vitals),
  };

  if (instance.displayName !== undefined) {
    cloned.displayName = instance.displayName;
  }

  return cloned;
}

function validateInstanceId(instanceId: string): void {
  if (typeof instanceId !== 'string' || instanceId.trim().length === 0) {
    throw new RangeError(
      'Invalid CharacterInstance: "instanceId" must be a non-empty, non-whitespace string.',
    );
  }
}

function validateCharacterLevel(level: number): void {
  if (!Number.isInteger(level) || level < 1 || level > MAX_LEVEL) {
    throw new RangeError(
      `Invalid CharacterInstance: "level" must be an integer between 1 and ${MAX_LEVEL} (received ${String(level)}).`,
    );
  }
}

/**
 * Canonical runtime registry managing multiple active `CharacterInstance`
 * records, species/config snapshots, resolved Tier 1.2 stats, and runtime
 * HP/resource vitals.
 */
export class UnitRegistry {
  private readonly speciesMap: Map<string, Readonly<SpeciesDefinition>>;
  private readonly formulaConfig: Readonly<StatFormulaConfig>;
  private readonly units: Map<string, CharacterInstance>;

  constructor(options?: UnitRegistryOptions) {
    const sourceSpeciesRegistry = options?.speciesRegistry ?? SPECIES_REGISTRY;
    this.speciesMap = new Map<string, Readonly<SpeciesDefinition>>();
    for (const [key, species] of Object.entries(sourceSpeciesRegistry)) {
      if (species !== undefined) {
        this.speciesMap.set(key, deepFreeze(cloneSpeciesDefinition(species)));
      }
    }

    const sourceFormulaConfig = options?.formulaConfig ?? STAT_FORMULA_CONFIG;
    this.formulaConfig = deepFreeze(cloneFormulaConfig(sourceFormulaConfig));
    this.units = new Map<string, CharacterInstance>();
  }

  private requireSpecies(speciesId: string): Readonly<SpeciesDefinition> {
    const species = this.speciesMap.get(speciesId);
    if (!species) {
      throw new Error(
        `Unknown speciesId "${speciesId}" in UnitRegistry. Provide it in speciesRegistry before registering units.`,
      );
    }
    return species;
  }

  private requireUnit(instanceId: string): CharacterInstance {
    const unit = this.units.get(instanceId);
    if (!unit) {
      throw new Error(`Unknown unit instanceId "${instanceId}" in UnitRegistry.`);
    }
    return unit;
  }

  private buildResolvedState(
    canonicalUnit: CharacterInstance,
    species: Readonly<SpeciesDefinition>,
    resolved: ResolvedCharacterStats,
  ): ResolvedUnitState {
    const instanceSnapshot = cloneCharacterInstance(canonicalUnit);
    const vitalsSnapshot = cloneRuntimeVitals(
      canonicalUnit.vitals ?? initializeRuntimeVitals(resolved),
    )!;
    instanceSnapshot.vitals = cloneRuntimeVitals(vitalsSnapshot);

    return deepFreeze({
      instance: instanceSnapshot,
      species,
      resolved,
      vitals: vitalsSnapshot,
    });
  }

  /**
   * Registers a new character unit in the registry, initializing or reconciling
   * its runtime vitals against Tier 1.2 resolved maximums and returning a
   * deeply frozen `ResolvedUnitState` snapshot.
   */
  public register(instance: CharacterInstance): ResolvedUnitState {
    validateInstanceId(instance.instanceId);
    if (this.units.has(instance.instanceId)) {
      throw new Error(
        `Duplicate unit instanceId "${instance.instanceId}" is already registered in UnitRegistry.`,
      );
    }
    validateCharacterLevel(instance.level);
    const species = this.requireSpecies(instance.speciesId);

    const candidate = cloneCharacterInstance(instance);
    const resolved = resolveCharacterStats(
      candidate,
      species,
      this.formulaConfig,
    );
    candidate.vitals = reconcileRuntimeVitals(candidate.vitals, resolved);

    this.units.set(candidate.instanceId, candidate);
    return this.buildResolvedState(candidate, species, resolved);
  }

  /** Returns `true` if a unit with `instanceId` is currently registered. */
  public has(instanceId: string): boolean {
    return this.units.has(instanceId);
  }

  /**
   * Returns a deeply frozen clone of the canonical `CharacterInstance`, or
   * `undefined` if not registered.
   */
  public get(instanceId: string): Readonly<CharacterInstance> | undefined {
    const unit = this.units.get(instanceId);
    return unit ? deepFreeze(cloneCharacterInstance(unit)) : undefined;
  }

  /**
   * Resolves a registered unit through Tier 1.2 `resolveCharacterStats` and
   * returns a deeply frozen `ResolvedUnitState` snapshot.
   */
  public resolveUnit(instanceId: string): ResolvedUnitState {
    const unit = this.requireUnit(instanceId);
    const species = this.requireSpecies(unit.speciesId);
    const resolved = resolveCharacterStats(unit, species, this.formulaConfig);
    return this.buildResolvedState(unit, species, resolved);
  }

  /** Returns a frozen list of all registered `instanceId` keys in insertion order. */
  public listIds(): readonly string[] {
    return Object.freeze(Array.from(this.units.keys()));
  }

  /** Returns a frozen array of deeply frozen `ResolvedUnitState` snapshots for all units. */
  public list(): readonly ResolvedUnitState[] {
    const states: ResolvedUnitState[] = [];
    for (const unit of this.units.values()) {
      const species = this.requireSpecies(unit.speciesId);
      const resolved = resolveCharacterStats(unit, species, this.formulaConfig);
      states.push(this.buildResolvedState(unit, species, resolved));
    }
    return Object.freeze(states);
  }

  /** Number of units currently stored in the registry. */
  public get size(): number {
    return this.units.size;
  }

  /** Removes a registered unit by `instanceId`; returns `true` if it existed. */
  public remove(instanceId: string): boolean {
    return this.units.delete(instanceId);
  }

  /**
   * Returns `true` if the registered unit's resolved stats own `resource`
   * (including pools temporarily debuffed to `max = 0`).
   */
  public hasResource(instanceId: string, resource: ResourceType): boolean {
    const unit = this.requireUnit(instanceId);
    const species = this.requireSpecies(unit.speciesId);
    const resolved = resolveCharacterStats(unit, species, this.formulaConfig);
    return hasResolvedResource(resolved, resource);
  }

  /**
   * Atomically updates a registered unit by passing a fresh mutable deep clone
   * to `updater`. Validates `instanceId` immutability, `level`, `speciesId`,
   * and vitals reconciliation before committing canonical state.
   */
  public updateInstance(
    instanceId: string,
    updater: CharacterInstanceUpdater,
  ): ResolvedUnitState {
    const current = this.requireUnit(instanceId);
    const draft = cloneCharacterInstance(current);
    const updatedRaw = updater(draft);

    if (!updatedRaw || typeof updatedRaw !== 'object') {
      throw new TypeError(
        `UnitRegistry.updateInstance("${instanceId}") updater must return a CharacterInstance object.`,
      );
    }
    if (updatedRaw.instanceId !== instanceId) {
      throw new Error(
        `Cannot change unit instanceId from "${instanceId}" to "${String(updatedRaw.instanceId)}" inside updateInstance().`,
      );
    }
    validateCharacterLevel(updatedRaw.level);
    const species = this.requireSpecies(updatedRaw.speciesId);

    const candidate = cloneCharacterInstance(updatedRaw);
    const resolved = resolveCharacterStats(
      candidate,
      species,
      this.formulaConfig,
    );
    candidate.vitals = reconcileRuntimeVitals(candidate.vitals, resolved);

    this.units.set(instanceId, candidate);
    return this.buildResolvedState(candidate, species, resolved);
  }

  /** Sets a registered unit's current HP (rounded & clamped to `[0, maxHp]`). */
  public setCurrentHp(instanceId: string, value: number): ResolvedUnitState {
    const unit = this.requireUnit(instanceId);
    const species = this.requireSpecies(unit.speciesId);
    const resolved = resolveCharacterStats(unit, species, this.formulaConfig);
    const baseVitals = unit.vitals ?? initializeRuntimeVitals(resolved);
    unit.vitals = setCurrentHpPure(baseVitals, value, resolved);
    return this.buildResolvedState(unit, species, resolved);
  }

  /** Adjusts a registered unit's current HP by `delta` (rounded & clamped to `[0, maxHp]`). */
  public adjustCurrentHp(instanceId: string, delta: number): ResolvedUnitState {
    const unit = this.requireUnit(instanceId);
    const species = this.requireSpecies(unit.speciesId);
    const resolved = resolveCharacterStats(unit, species, this.formulaConfig);
    const baseVitals = unit.vitals ?? initializeRuntimeVitals(resolved);
    unit.vitals = adjustCurrentHpPure(baseVitals, delta, resolved);
    return this.buildResolvedState(unit, species, resolved);
  }

  /** Sets an owned resource pool on a registered unit (throws `Error` if unowned). */
  public setCurrentResource(
    instanceId: string,
    resource: ResourceType,
    value: number,
  ): ResolvedUnitState {
    const unit = this.requireUnit(instanceId);
    const species = this.requireSpecies(unit.speciesId);
    const resolved = resolveCharacterStats(unit, species, this.formulaConfig);
    const baseVitals = unit.vitals ?? initializeRuntimeVitals(resolved);
    unit.vitals = setCurrentResourcePure(baseVitals, resource, value, resolved);
    return this.buildResolvedState(unit, species, resolved);
  }

  /** Adjusts an owned resource pool on a registered unit by `delta` (throws `Error` if unowned). */
  public adjustCurrentResource(
    instanceId: string,
    resource: ResourceType,
    delta: number,
  ): ResolvedUnitState {
    const unit = this.requireUnit(instanceId);
    const species = this.requireSpecies(unit.speciesId);
    const resolved = resolveCharacterStats(unit, species, this.formulaConfig);
    const baseVitals = unit.vitals ?? initializeRuntimeVitals(resolved);
    unit.vitals = adjustCurrentResourcePure(
      baseVitals,
      resource,
      delta,
      resolved,
    );
    return this.buildResolvedState(unit, species, resolved);
  }

  /**
   * Attempts to spend `cost` from an owned resource pool on a registered unit.
   * Commits updated vitals strictly when `result.ok === true` and
   * `result.remaining !== result.previous`, returning a deeply frozen snapshot.
   */
  public trySpendResource(
    instanceId: string,
    resource: ResourceType,
    cost: number,
  ): ResourceSpendResult {
    const unit = this.requireUnit(instanceId);
    const species = this.requireSpecies(unit.speciesId);
    const resolved = resolveCharacterStats(unit, species, this.formulaConfig);
    const baseVitals = unit.vitals ?? initializeRuntimeVitals(resolved);
    const result = trySpendResolvedResource(
      baseVitals,
      resource,
      cost,
      resolved,
    );

    if (result.ok && result.remaining !== result.previous) {
      unit.vitals = cloneRuntimeVitals(result.vitals);
    }

    return deepFreeze({
      ...result,
      vitals: cloneRuntimeVitals(result.vitals)!,
    });
  }
}

/** Factory helper constructing a configured `UnitRegistry`. */
export function createUnitRegistry(options?: UnitRegistryOptions): UnitRegistry {
  return new UnitRegistry(options);
}
