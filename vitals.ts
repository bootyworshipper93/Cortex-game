/**
 * Cortex Spire — Pure Runtime Resource State & Vitals Operations (Stage 1, Tier 1.3)
 *
 * Strictly pure, stateless helpers for initializing, reconciling, updating, and
 * spending per-character runtime HP and optional owned resource pools against
 * Tier 1.2 `ResolvedCharacterStats` maximum capacities.
 */

import {
  RESOURCE_TYPES,
  type CharacterRuntimeVitals,
  type CurrentResources,
  type ResolvedCharacterStats,
  type ResourceSpendResult,
  type ResourceType,
} from './types';

function assertOwnedResource(
  resolved: ResolvedCharacterStats,
  resource: ResourceType,
): number {
  if (!hasResolvedResource(resolved, resource)) {
    throw new Error(
      `Character does not own resource pool "${resource}" in resolved maxResources.`,
    );
  }
  return resolved.maxResources[resource]!;
}

/**
 * Validates finite numeric inputs and a non-negative `max`, rounds `value` to
 * the nearest integer, clamps strictly to `[0, Math.round(max)]`, and
 * normalizes `-0` to `0`.
 */
export function normalizeRuntimeValue(
  value: number,
  max: number,
  label: string,
): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(
      `Invalid runtime value for "${label}": expected a finite number (received ${String(value)}).`,
    );
  }
  if (!Number.isFinite(max) || max < 0) {
    throw new RangeError(
      `Invalid maximum capacity for "${label}": expected a finite number >= 0 (received ${String(max)}).`,
    );
  }

  const normalizedMax = Math.round(max);
  const rounded = Math.round(value);
  const clamped = Math.max(0, Math.min(normalizedMax, rounded));
  return clamped === 0 ? 0 : clamped;
}

/**
 * Returns `true` if and only if `resolved.maxResources` explicitly owns
 * `resource` (`!== undefined`), even when temporarily debuffed to `max = 0`.
 */
export function hasResolvedResource(
  resolved: ResolvedCharacterStats,
  resource: ResourceType,
): boolean {
  return (
    Object.prototype.hasOwnProperty.call(resolved.maxResources, resource) &&
    resolved.maxResources[resource] !== undefined
  );
}

/**
 * Initializes fresh full runtime vitals (`currentHp = maxHp`, owned pools at
 * full capacity, unowned pools omitted) from a Tier 1.2 resolved stat snapshot.
 */
export function initializeRuntimeVitals(
  resolved: ResolvedCharacterStats,
): CharacterRuntimeVitals {
  const currentHp = normalizeRuntimeValue(
    resolved.maxHp,
    resolved.maxHp,
    'currentHp',
  );
  const currentResources: CurrentResources = {};

  for (const resource of RESOURCE_TYPES) {
    if (!hasResolvedResource(resolved, resource)) {
      continue;
    }
    const max = resolved.maxResources[resource]!;
    currentResources[resource] = normalizeRuntimeValue(
      max,
      max,
      `currentResources.${resource}`,
    );
  }

  return {
    currentHp,
    currentResources,
  };
}

/**
 * Reconciles optional existing runtime vitals against authoritative Tier 1.2
 * resolved maximums:
 * - Initializes full vitals when `existing === undefined`.
 * - Preserves valid lower HP and owned resource amounts without auto-healing.
 * - Rounds finite values and clamps overflow to `[0, max]`.
 * - Strips unowned resource keys and initializes missing owned pools to `max`.
 * - Throws `RangeError` if existing HP or any owned resource value is non-finite.
 */
export function reconcileRuntimeVitals(
  existing: Readonly<CharacterRuntimeVitals> | undefined,
  resolved: ResolvedCharacterStats,
): CharacterRuntimeVitals {
  if (existing === undefined) {
    return initializeRuntimeVitals(resolved);
  }

  const currentHp = normalizeRuntimeValue(
    existing.currentHp,
    resolved.maxHp,
    'currentHp',
  );
  const currentResources: CurrentResources = {};
  const existingMap = existing.currentResources;

  for (const resource of RESOURCE_TYPES) {
    if (!hasResolvedResource(resolved, resource)) {
      continue;
    }
    const max = resolved.maxResources[resource]!;
    const existingAmount =
      existingMap !== undefined &&
      Object.prototype.hasOwnProperty.call(existingMap, resource)
        ? existingMap[resource]
        : undefined;

    if (existingAmount !== undefined) {
      currentResources[resource] = normalizeRuntimeValue(
        existingAmount,
        max,
        `currentResources.${resource}`,
      );
    } else {
      currentResources[resource] = normalizeRuntimeValue(
        max,
        max,
        `currentResources.${resource}`,
      );
    }
  }

  return {
    currentHp,
    currentResources,
  };
}

/**
 * Reconciles `vitals` against `resolved` and sets `currentHp` to `value`
 * (validated finite, rounded to integer, clamped to `[0, resolved.maxHp]`).
 */
export function setCurrentHp(
  vitals: Readonly<CharacterRuntimeVitals>,
  value: number,
  resolved: ResolvedCharacterStats,
): CharacterRuntimeVitals {
  const reconciled = reconcileRuntimeVitals(vitals, resolved);
  const nextHp = normalizeRuntimeValue(value, resolved.maxHp, 'currentHp');

  return {
    currentHp: nextHp,
    currentResources: {...reconciled.currentResources},
  };
}

/**
 * Reconciles `vitals` against `resolved` and adjusts `currentHp` by finite
 * `delta`, rounding and clamping to `[0, resolved.maxHp]`.
 */
export function adjustCurrentHp(
  vitals: Readonly<CharacterRuntimeVitals>,
  delta: number,
  resolved: ResolvedCharacterStats,
): CharacterRuntimeVitals {
  const reconciled = reconcileRuntimeVitals(vitals, resolved);
  if (!Number.isFinite(delta)) {
    throw new RangeError(
      `Invalid delta for "currentHp": expected a finite number (received ${String(delta)}).`,
    );
  }

  const nextHp = normalizeRuntimeValue(
    reconciled.currentHp + delta,
    resolved.maxHp,
    'currentHp',
  );

  return {
    currentHp: nextHp,
    currentResources: {...reconciled.currentResources},
  };
}

/**
 * Validates resource ownership, reconciles `vitals` against `resolved`, and
 * sets the owned resource pool to `value` (rounded & clamped to `[0, max]`).
 */
export function setCurrentResource(
  vitals: Readonly<CharacterRuntimeVitals>,
  resource: ResourceType,
  value: number,
  resolved: ResolvedCharacterStats,
): CharacterRuntimeVitals {
  const max = assertOwnedResource(resolved, resource);
  const reconciled = reconcileRuntimeVitals(vitals, resolved);
  const nextValue = normalizeRuntimeValue(
    value,
    max,
    `currentResources.${resource}`,
  );

  return {
    currentHp: reconciled.currentHp,
    currentResources: {
      ...reconciled.currentResources,
      [resource]: nextValue,
    },
  };
}

/**
 * Validates resource ownership, reconciles `vitals` against `resolved`,
 * rejects non-finite `delta`, and adjusts the owned pool by `delta` (rounded
 * & clamped to `[0, max]`).
 */
export function adjustCurrentResource(
  vitals: Readonly<CharacterRuntimeVitals>,
  resource: ResourceType,
  delta: number,
  resolved: ResolvedCharacterStats,
): CharacterRuntimeVitals {
  const max = assertOwnedResource(resolved, resource);
  const reconciled = reconcileRuntimeVitals(vitals, resolved);
  if (!Number.isFinite(delta)) {
    throw new RangeError(
      `Invalid delta for "currentResources.${resource}": expected a finite number (received ${String(delta)}).`,
    );
  }

  const current = reconciled.currentResources[resource]!;
  const nextValue = normalizeRuntimeValue(
    current + delta,
    max,
    `currentResources.${resource}`,
  );

  return {
    currentHp: reconciled.currentHp,
    currentResources: {
      ...reconciled.currentResources,
      [resource]: nextValue,
    },
  };
}

/**
 * Attempts to spend `cost` from an owned runtime resource pool:
 * - Throws `Error` if the unit does not own `resource`.
 * - Throws `RangeError` if `cost` is non-finite or `< 0`.
 * - Reconciles `vitals` against `resolved` before evaluating sufficiency.
 * - Returns `{ ok: false, reason: 'insufficient', ... }` with zero deduction
 *   when `current < normalizedCost`.
 * - Returns `{ ok: true, ... }` with deducted `remaining` and updated `vitals`
 *   when sufficient.
 */
export function trySpendResolvedResource(
  vitals: Readonly<CharacterRuntimeVitals>,
  resource: ResourceType,
  cost: number,
  resolved: ResolvedCharacterStats,
): ResourceSpendResult {
  const rawMax = assertOwnedResource(resolved, resource);
  if (!Number.isFinite(cost) || cost < 0) {
    throw new RangeError(
      `Invalid spend cost for "${resource}": expected a finite number >= 0 (received ${String(cost)}).`,
    );
  }

  const roundedCost = Math.round(cost);
  const normalizedCost = roundedCost === 0 ? 0 : roundedCost;
  const reconciled = reconcileRuntimeVitals(vitals, resolved);
  const current = reconciled.currentResources[resource]!;
  const max = normalizeRuntimeValue(rawMax, rawMax, `maxResources.${resource}`);

  if (current < normalizedCost) {
    return {
      ok: false,
      reason: 'insufficient',
      resource,
      cost: normalizedCost,
      previous: current,
      remaining: current,
      max,
      vitals: reconciled,
    };
  }

  const remaining = normalizeRuntimeValue(
    current - normalizedCost,
    max,
    `currentResources.${resource}`,
  );

  return {
    ok: true,
    resource,
    cost: normalizedCost,
    previous: current,
    remaining,
    max,
    vitals: {
      currentHp: reconciled.currentHp,
      currentResources: {
        ...reconciled.currentResources,
        [resource]: remaining,
      },
    },
  };
}
