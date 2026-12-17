/**
 * Cortex Spire — Centralized Stat Formula Configuration (Stage 1, Tier 1.2)
 *
 * Authoritative formula parameters, resource-to-attribute/modifier mappings,
 * and lightweight runtime config validation. Shared interfaces live exclusively
 * in `./types.ts`.
 */

import {
  RESOURCE_TYPES,
  type BaseAttributeKey,
  type DerivedStatModifierTarget,
  type ResourceType,
  type StatFormulaConfig,
} from './types';

/**
 * Maps each optional combat resource type to the universal base attribute
 * that scales its maximum capacity once resource scaling is active.
 */
export const RESOURCE_ATTRIBUTE_MAP: Readonly<
  Record<ResourceType, BaseAttributeKey>
> = Object.freeze({
  SP: 'strength',
  MP: 'intellect',
  PE: 'focus',
} as const);

/**
 * Maps each optional combat resource type to its corresponding derived-stat
 * modifier target key.
 */
export const RESOURCE_MODIFIER_TARGET_MAP: Readonly<
  Record<ResourceType, DerivedStatModifierTarget>
> = Object.freeze({
  SP: 'maxSP',
  MP: 'maxMP',
  PE: 'maxPE',
} as const);

/**
 * Default provisional derived-stat formula configuration for Cortex Spire.
 *
 * Notes:
 * - `mitigationK: 30` is provisional (conservative fallback: `35`).
 * - `perceptionK: 30` and `statusResistanceK: 30` are provisional.
 * - `resourceScaling` uses neutral `0 / 0` starting values until Stage 4
 *   resource economy calibration.
 */
export const STAT_FORMULA_CONFIG: Readonly<StatFormulaConfig> = Object.freeze({
  // Provisional curve constants (mitigationK conservative fallback: 35)
  mitigationK: 30,
  perceptionK: 30,
  statusResistanceK: 30,

  // Provisional Perception-derived curves (equal PER => 0.85 baseline hit parity)
  accuracyBase: 0.9,
  accuracyMaxBonus: 0.45,
  evasionBase: 0.05,
  evasionMaxBonus: 0.45,
  critBase: 0.05,
  critMaxBonus: 0.45,
  reactionBase: 0.15,
  reactionMaxBonus: 0.65,

  // Global probability clamps
  hitChanceMin: 0.05,
  hitChanceMax: 1.0,
  statusChanceMin: 0.05,
  statusChanceMax: 0.95,

  // Default vertical elevation traversal capability when a species omits baseHeight
  defaultBaseHeight: 1,

  // Neutral resource scaling until Stage 4 calibration
  resourceScaling: Object.freeze({
    SP: Object.freeze({perLevel: 0, perAttribute: 0}),
    MP: Object.freeze({perLevel: 0, perAttribute: 0}),
    PE: Object.freeze({perLevel: 0, perAttribute: 0}),
  }),
});

function assertFiniteNumber(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(
      `Invalid StatFormulaConfig: "${label}" must be a finite number (received ${String(value)}).`,
    );
  }
}

function assertPositiveFiniteNumber(value: number, label: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(
      `Invalid StatFormulaConfig: "${label}" must be a finite number > 0 (received ${String(value)}).`,
    );
  }
}

function assertNonNegativeInteger(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(
      `Invalid StatFormulaConfig: "${label}" must be a finite non-negative integer (received ${String(value)}).`,
    );
  }
}

/**
 * Validates that a `StatFormulaConfig` has strictly positive finite curve
 * constants, finite numeric parameters, valid `[0, 1]` probability bounds,
 * a finite non-negative integer `defaultBaseHeight`, and non-negative finite
 * resource scaling factors.
 *
 * Throws `RangeError` on any violation.
 */
export function validateStatFormulaConfig(config: StatFormulaConfig): void {
  assertPositiveFiniteNumber(config.mitigationK, 'mitigationK');
  assertPositiveFiniteNumber(config.perceptionK, 'perceptionK');
  assertPositiveFiniteNumber(config.statusResistanceK, 'statusResistanceK');

  assertFiniteNumber(config.accuracyBase, 'accuracyBase');
  assertFiniteNumber(config.accuracyMaxBonus, 'accuracyMaxBonus');
  assertFiniteNumber(config.evasionBase, 'evasionBase');
  assertFiniteNumber(config.evasionMaxBonus, 'evasionMaxBonus');
  assertFiniteNumber(config.critBase, 'critBase');
  assertFiniteNumber(config.critMaxBonus, 'critMaxBonus');
  assertFiniteNumber(config.reactionBase, 'reactionBase');
  assertFiniteNumber(config.reactionMaxBonus, 'reactionMaxBonus');

  assertFiniteNumber(config.hitChanceMin, 'hitChanceMin');
  assertFiniteNumber(config.hitChanceMax, 'hitChanceMax');
  if (
    config.hitChanceMin < 0 ||
    config.hitChanceMax > 1 ||
    config.hitChanceMin > config.hitChanceMax
  ) {
    throw new RangeError(
      `Invalid StatFormulaConfig: hitChance bounds must satisfy 0 <= hitChanceMin <= hitChanceMax <= 1 (received [${config.hitChanceMin}, ${config.hitChanceMax}]).`,
    );
  }

  assertFiniteNumber(config.statusChanceMin, 'statusChanceMin');
  assertFiniteNumber(config.statusChanceMax, 'statusChanceMax');
  if (
    config.statusChanceMin < 0 ||
    config.statusChanceMax > 1 ||
    config.statusChanceMin > config.statusChanceMax
  ) {
    throw new RangeError(
      `Invalid StatFormulaConfig: statusChance bounds must satisfy 0 <= statusChanceMin <= statusChanceMax <= 1 (received [${config.statusChanceMin}, ${config.statusChanceMax}]).`,
    );
  }

  assertNonNegativeInteger(config.defaultBaseHeight, 'defaultBaseHeight');

  for (const resourceType of RESOURCE_TYPES) {
    const scaling = config.resourceScaling[resourceType];
    assertFiniteNumber(
      scaling.perLevel,
      `resourceScaling.${resourceType}.perLevel`,
    );
    assertFiniteNumber(
      scaling.perAttribute,
      `resourceScaling.${resourceType}.perAttribute`,
    );
    if (scaling.perLevel < 0 || scaling.perAttribute < 0) {
      throw new RangeError(
        `Invalid StatFormulaConfig: resourceScaling.${resourceType} values must be >= 0 (received perLevel=${scaling.perLevel}, perAttribute=${scaling.perAttribute}).`,
      );
    }
  }
}
