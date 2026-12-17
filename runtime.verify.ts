/**
 * Cortex Spire — Standalone Zero-Dependency Runtime Vitals & Multi-Unit
 * Registry Verification Suite (Stage 1, Tier 1.3)
 *
 * Uses pure TypeScript assertion helpers (zero external or Node-only type
 * dependencies) so it compiles cleanly under the browser `tsconfig.json` and
 * executes directly under Node after compiling to a temporary directory.
 */

import {STAT_FORMULA_CONFIG} from './config';
import {
  cloneCharacterInstance,
  cloneFormulaConfig,
  cloneSpeciesDefinition,
  createUnitRegistry,
  UnitRegistry,
} from './registry';
import {resolveCharacterStats} from './resolver';
import {
  createVeyrathInitialInstance,
  createZeroAttributeBlock,
  VEYRATH_SPECIES,
} from './species';
import type {
  CharacterInstance,
  CharacterRuntimeVitals,
  SpeciesDefinition,
  StatFormulaConfig,
} from './types';
import {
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

function assertEqual<T>(actual: T, expected: T, message: string): void {
  if (!Object.is(actual, expected)) {
    throw new Error(
      `Assertion failed: ${message} (expected ${String(expected)}, received ${String(actual)})`,
    );
  }
}

function assertClose(
  actual: number,
  expected: number,
  epsilon: number,
  message: string,
): void {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > epsilon) {
    throw new Error(
      `Assertion failed: ${message} (expected ${expected} ± ${epsilon}, received ${actual})`,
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

function assertThrowsError(fn: () => void, message: string): void {
  let caught: unknown;
  try {
    fn();
  } catch (err) {
    caught = err;
  }
  if (!(caught instanceof Error) || caught instanceof RangeError) {
    throw new Error(
      `Assertion failed: ${message} (expected non-RangeError Error, received ${
        caught === undefined ? 'no error' : String(caught)
      })`,
    );
  }
}

function assertThrowsAnyError(fn: () => void, message: string): void {
  let caught: unknown;
  try {
    fn();
  } catch (err) {
    caught = err;
  }
  if (!(caught instanceof Error)) {
    throw new Error(
      `Assertion failed: ${message} (expected Error, received ${
        caught === undefined ? 'no error' : String(caught)
      })`,
    );
  }
}

const BASALT_BRUISER_SPECIES: Readonly<SpeciesDefinition> = Object.freeze({
  id: 'basalt_bruiser',
  name: 'Basalt Bruiser',
  faction: 'enemy',
  startingAttributes: Object.freeze({
    strength: 4,
    constitution: 3,
    speed: 2,
    intellect: 1,
    focus: 1,
    willpower: 2,
    perception: 2,
    defense: 3,
    magicDefense: 1,
  }),
  baseHp: 80,
  hpPerLevel: undefined,
  hpConScalingRate: 0.05,
  baseMove: 3,
  baseResources: undefined,
  preferredDefenses: Object.freeze(['constitution', 'defense'] as const),
  naturalGrowthWeights: undefined,
});

const RUNE_VANGUARD_SPECIES: Readonly<SpeciesDefinition> = Object.freeze({
  id: 'rune_vanguard',
  name: 'Rune Vanguard',
  faction: 'player',
  startingAttributes: Object.freeze({
    strength: 5,
    constitution: 4,
    speed: 2,
    intellect: 4,
    focus: 2,
    willpower: 2,
    perception: 2,
    defense: 3,
    magicDefense: 2,
  }),
  baseHp: 90,
  hpPerLevel: 22,
  hpConScalingRate: 0.06,
  baseMove: 3,
  baseResources: Object.freeze({SP: 40, MP: 25}),
  preferredDefenses: Object.freeze(['defense', 'constitution'] as const),
  naturalGrowthWeights: undefined,
});

function makeInstance(
  instanceId: string,
  species: Readonly<SpeciesDefinition>,
  overrides: Partial<CharacterInstance> = {},
): CharacterInstance {
  return {
    instanceId,
    speciesId: species.id,
    displayName: species.name,
    level: 1,
    xp: 0,
    autoAttributeGains: createZeroAttributeBlock(),
    allocatedAttributes: createZeroAttributeBlock(),
    unspentAttributePoints: 0,
    permanentModifiers: [],
    temporaryModifiers: [],
    individualProfile: undefined,
    vitals: undefined,
    ...overrides,
  };
}

export function runAllRuntimeRegistryVerifications(): number {
  let passed = 0;
  const runTest = (name: string, fn: () => void): void => {
    fn();
    passed += 1;
    console.log(`[PASS] ${name}`);
  };

  // -------------------------------------------------------------------------
  // Group 1: New Character Initialization
  // -------------------------------------------------------------------------
  runTest(
    'Group 1 — New character initialization (Squib PE-only & resource-less species)',
    () => {
      const registry = createUnitRegistry({
        speciesRegistry: {
          [VEYRATH_SPECIES.id]: VEYRATH_SPECIES,
          [BASALT_BRUISER_SPECIES.id]: BASALT_BRUISER_SPECIES,
        },
      });

      const veyrathState = registry.register(createVeyrathInitialInstance());
      assertEqual(veyrathState.resolved.maxHp, 63, 'L1 Squib maxHp');
      assertEqual(veyrathState.vitals.currentHp, 63, 'L1 Squib currentHp');
      assertEqual(
        veyrathState.vitals.currentResources.PE,
        30,
        'L1 Squib currentResources.PE',
      );
      assertTrue(
        !('SP' in veyrathState.vitals.currentResources),
        'Squib omits SP',
      );
      assertTrue(
        !('MP' in veyrathState.vitals.currentResources),
        'Squib omits MP',
      );
      assertEqual(
        Object.keys(veyrathState.vitals.currentResources).length,
        1,
        'Squib has exactly 1 resource pool',
      );

      const bruiserState = registry.register(
        makeInstance('bruiser_1', BASALT_BRUISER_SPECIES),
      );
      assertEqual(bruiserState.resolved.maxHp, 92, 'Bruiser maxHp');
      assertEqual(bruiserState.vitals.currentHp, 92, 'Bruiser currentHp');
      assertEqual(
        Object.keys(bruiserState.vitals.currentResources).length,
        0,
        'Resource-less species initializes empty currentResources {}',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 2: Registration with Existing Vitals
  // -------------------------------------------------------------------------
  runTest(
    'Group 2 — Registration with existing vitals preserves damage, clamps overflow, strips unowned, initializes missing owned',
    () => {
      const registry = createUnitRegistry({
        speciesRegistry: {
          [VEYRATH_SPECIES.id]: VEYRATH_SPECIES,
          [RUNE_VANGUARD_SPECIES.id]: RUNE_VANGUARD_SPECIES,
        },
      });

      // Damaged Squib with unowned SP/MP keys
      const damagedSquib = createVeyrathInitialInstance();
      damagedSquib.vitals = {
        currentHp: 28,
        currentResources: {
          PE: 12,
          SP: 99,
          MP: 44,
        },
      };
      const squibState = registry.register(damagedSquib);
      assertEqual(squibState.vitals.currentHp, 28, 'Preserves damaged HP');
      assertEqual(
        squibState.vitals.currentResources.PE,
        12,
        'Preserves lower PE without healing',
      );
      assertTrue(
        !('SP' in squibState.vitals.currentResources),
        'Strips unowned SP on registration',
      );
      assertTrue(
        !('MP' in squibState.vitals.currentResources),
        'Strips unowned MP on registration',
      );

      // Overflowing values clamp strictly to max; missing owned MP initializes to full without healing HP or SP
      const vanguard = makeInstance('vanguard_1', RUNE_VANGUARD_SPECIES, {
        vitals: {
          currentHp: 50,
          currentResources: {
            SP: 999, // overflow -> clamps to 40
            PE: 50, // unowned -> stripped
            // MP intentionally missing -> initialized to full 25
          },
        },
      });
      const vanguardState = registry.register(vanguard);
      assertEqual(
        vanguardState.vitals.currentHp,
        50,
        'Preserves existing damaged HP while initializing missing owned MP',
      );
      assertEqual(
        vanguardState.vitals.currentResources.SP,
        40,
        'Clamps overflowing SP to max 40',
      );
      assertEqual(
        vanguardState.vitals.currentResources.MP,
        25,
        'Initializes missing owned MP to full max 25',
      );
      assertTrue(
        !('PE' in vanguardState.vitals.currentResources),
        'Strips unowned PE from Rune Vanguard',
      );

      // Overflowing HP clamps down to maxHp
      const overHp = makeInstance('vanguard_over', RUNE_VANGUARD_SPECIES, {
        vitals: {
          currentHp: 9999,
          currentResources: {SP: 10, MP: 5},
        },
      });
      const overState = registry.register(overHp);
      assertEqual(
        overState.vitals.currentHp,
        overState.resolved.maxHp,
        'Clamps overflowing HP to maxHp',
      );
      assertEqual(
        overState.vitals.currentResources.SP,
        10,
        'Preserves lower SP when clamping HP',
      );
      assertEqual(
        overState.vitals.currentResources.MP,
        5,
        'Preserves lower MP when clamping HP',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 3: Preservation After Max HP / Max Resource Increases
  // -------------------------------------------------------------------------
  runTest(
    'Group 3 — Max HP and max resource increases preserve current values without auto-healing',
    () => {
      const registry = createUnitRegistry();
      registry.register(createVeyrathInitialInstance());
      registry.setCurrentHp('veyrath', 35);
      registry.setCurrentResource('veyrath', 'PE', 11);

      const buffed = registry.updateInstance('veyrath', (u) => ({
        ...u,
        level: 3,
        permanentModifiers: [
          ...u.permanentModifiers,
          {
            id: 'hp_plus',
            source: 'obsidian_basin',
            category: 'permanent',
            target: 'maxHp',
            mode: 'flat',
            value: 25,
          },
          {
            id: 'pe_plus',
            source: 'obsidian_basin',
            category: 'permanent',
            target: 'maxPE',
            mode: 'flat',
            value: 20,
          },
        ],
      }));

      assertTrue(buffed.resolved.maxHp > 63, 'Max HP increased');
      assertEqual(buffed.resolved.maxResources.PE, 50, 'Max PE increased to 50');
      assertEqual(
        buffed.vitals.currentHp,
        35,
        'Current HP preserved without auto-healing on max increase',
      );
      assertEqual(
        buffed.vitals.currentResources.PE,
        11,
        'Current PE preserved without auto-healing on max increase',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 4: Clamping After Max Decreases & Owned Pool Debuffed to Max 0
  // -------------------------------------------------------------------------
  runTest(
    'Group 4 — Max decreases clamp vitals and owned pool debuffed to max = 0 retains ownership',
    () => {
      const registry = createUnitRegistry();
      registry.register(createVeyrathInitialInstance());

      // Raise maxHp & maxPE, fill to new maximums, then remove buffs and debuff PE to 0
      registry.updateInstance('veyrath', (u) => ({
        ...u,
        permanentModifiers: [
          {
            id: 'hp_boost',
            source: 'buff',
            category: 'permanent',
            target: 'maxHp',
            mode: 'flat',
            value: 40,
          },
          {
            id: 'pe_boost',
            source: 'buff',
            category: 'permanent',
            target: 'maxPE',
            mode: 'flat',
            value: 20,
          },
        ],
      }));
      registry.setCurrentHp('veyrath', 103);
      registry.setCurrentResource('veyrath', 'PE', 50);

      const clamped = registry.updateInstance('veyrath', (u) => ({
        ...u,
        permanentModifiers: [],
        temporaryModifiers: [
          {
            id: 'pe_drain_zero',
            source: 'neural_suppress',
            category: 'temporary',
            target: 'maxPE',
            mode: 'flat',
            value: -999,
          },
        ],
      }));

      assertEqual(clamped.resolved.maxHp, 63, 'maxHp returned to 63');
      assertEqual(clamped.vitals.currentHp, 63, 'currentHp clamped down to 63');
      assertEqual(clamped.resolved.maxResources.PE, 0, 'maxPE debuffed to 0');
      assertEqual(
        clamped.vitals.currentResources.PE,
        0,
        'currentResources.PE clamped down to 0',
      );
      assertTrue(
        'PE' in clamped.vitals.currentResources,
        'Owned PE key preserved when debuffed to max = 0',
      );
      assertTrue(
        registry.hasResource('veyrath', 'PE'),
        'hasResource("veyrath", "PE") remains true when max = 0',
      );
      assertTrue(
        hasResolvedResource(clamped.resolved, 'PE'),
        'hasResolvedResource remains true when max = 0',
      );

      // Mutating a max=0 owned pool stays legal (clamps to 0), does NOT throw unowned error
      const afterSet = registry.setCurrentResource('veyrath', 'PE', 15);
      assertEqual(afterSet.vitals.currentResources.PE, 0, 'Clamps to 0 when max=0');
    },
  );

  // -------------------------------------------------------------------------
  // Group 5: Unowned Resource Removal, hasResource & Explicit Error Rejection
  // -------------------------------------------------------------------------
  runTest(
    'Group 5 — Unowned resources stripped, hasResource() accurate, mutators/spend throw Error',
    () => {
      const registry = createUnitRegistry({
        speciesRegistry: {
          [VEYRATH_SPECIES.id]: VEYRATH_SPECIES,
          [BASALT_BRUISER_SPECIES.id]: BASALT_BRUISER_SPECIES,
        },
      });
      registry.register(createVeyrathInitialInstance());
      registry.register(makeInstance('bruiser', BASALT_BRUISER_SPECIES));

      assertTrue(registry.hasResource('veyrath', 'PE'), 'Veyrath owns PE');
      assertTrue(!registry.hasResource('veyrath', 'SP'), 'Veyrath lacks SP');
      assertTrue(!registry.hasResource('veyrath', 'MP'), 'Veyrath lacks MP');
      assertTrue(!registry.hasResource('bruiser', 'PE'), 'Bruiser lacks PE');

      // Registry mutators reject unowned resource with Error (not RangeError)
      assertThrowsError(
        () => registry.setCurrentResource('veyrath', 'SP', 10),
        'registry.setCurrentResource rejects unowned SP',
      );
      assertThrowsError(
        () => registry.adjustCurrentResource('veyrath', 'MP', 5),
        'registry.adjustCurrentResource rejects unowned MP',
      );
      assertThrowsError(
        () => registry.trySpendResource('veyrath', 'SP', 1),
        'registry.trySpendResource rejects unowned SP',
      );
      assertThrowsError(
        () => registry.trySpendResource('bruiser', 'PE', 0),
        'registry.trySpendResource rejects unowned PE even at cost 0',
      );

      // Standalone vitals helpers also reject unowned resource with Error
      const resolved = resolveCharacterStats(
        createVeyrathInitialInstance(),
        VEYRATH_SPECIES,
      );
      const vitals = initializeRuntimeVitals(resolved);
      assertThrowsError(
        () => setCurrentResource(vitals, 'MP', 5, resolved),
        'setCurrentResource rejects unowned MP',
      );
      assertThrowsError(
        () => adjustCurrentResource(vitals, 'SP', -2, resolved),
        'adjustCurrentResource rejects unowned SP',
      );
      assertThrowsError(
        () => trySpendResolvedResource(vitals, 'SP', 0, resolved),
        'trySpendResolvedResource rejects unowned SP',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 6: Reconciliation Consistency on setCurrentResource / adjustCurrentResource
  // -------------------------------------------------------------------------
  runTest(
    'Group 6 — setCurrentResource and adjustCurrentResource reconcile stale HP, sibling pools, missing owned & unowned keys',
    () => {
      const vanguard = makeInstance('v1', RUNE_VANGUARD_SPECIES);
      const resolved = resolveCharacterStats(vanguard, RUNE_VANGUARD_SPECIES);
      // maxHp = 90 + 90*4*0.06 = 111.6 -> 112; SP = 40; MP = 25

      const staleVitals: CharacterRuntimeVitals = {
        currentHp: 500, // stale overflow > 112
        currentResources: {
          SP: 20, // valid owned
          PE: 77, // stale unowned -> must be stripped
          // MP missing -> must be initialized to full 25
        },
      };

      const afterSet = setCurrentResource(staleVitals, 'SP', 15, resolved);
      assertEqual(afterSet.currentHp, 112, 'setCurrentResource clamps stale HP');
      assertEqual(afterSet.currentResources.SP, 15, 'setCurrentResource sets SP');
      assertEqual(
        afterSet.currentResources.MP,
        25,
        'setCurrentResource initializes missing owned MP',
      );
      assertTrue(
        !('PE' in afterSet.currentResources),
        'setCurrentResource strips stale unowned PE',
      );

      const staleVitals2: CharacterRuntimeVitals = {
        currentHp: 400, // stale overflow -> 112
        currentResources: {
          SP: 999, // stale sibling overflow -> 40
          PE: 12, // unowned -> stripped
          // MP missing -> initialized to 25, then adjusted by -5 -> 20
        },
      };
      const afterAdj = adjustCurrentResource(staleVitals2, 'MP', -5, resolved);
      assertEqual(afterAdj.currentHp, 112, 'adjustCurrentResource clamps stale HP');
      assertEqual(
        afterAdj.currentResources.SP,
        40,
        'adjustCurrentResource clamps stale sibling SP',
      );
      assertEqual(
        afterAdj.currentResources.MP,
        20,
        'adjustCurrentResource initializes missing MP then applies delta',
      );
      assertTrue(
        !('PE' in afterAdj.currentResources),
        'adjustCurrentResource strips stale unowned PE',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 7: Invalid Numeric Inputs, Integer Rounding & Level Validation
  // -------------------------------------------------------------------------
  runTest(
    'Group 7 — Non-finite inputs throw RangeError, finite decimals round & normalize -0, level bounds enforced',
    () => {
      assertEqual(
        normalizeRuntimeValue(-0, 10, 'zero'),
        0,
        'Normalizes -0 to +0',
      );
      assertEqual(
        normalizeRuntimeValue(-4.8, 10, 'neg'),
        0,
        'Clamps negative to +0 (never -0)',
      );
      assertEqual(
        normalizeRuntimeValue(14.6, 20, 'roundUp'),
        15,
        'Rounds 14.6 to 15',
      );
      assertEqual(
        normalizeRuntimeValue(14.4, 20, 'roundDown'),
        14,
        'Rounds 14.4 to 14',
      );
      assertThrowsRangeError(
        () => normalizeRuntimeValue(Number.NaN, 10, 'nan'),
        'Rejects NaN value',
      );
      assertThrowsRangeError(
        () => normalizeRuntimeValue(Number.POSITIVE_INFINITY, 10, 'inf'),
        'Rejects +Infinity value',
      );
      assertThrowsRangeError(
        () => normalizeRuntimeValue(Number.NEGATIVE_INFINITY, 10, 'ninf'),
        'Rejects -Infinity value',
      );
      assertThrowsRangeError(
        () => normalizeRuntimeValue(5, -1, 'negMax'),
        'Rejects negative max',
      );

      const registry = createUnitRegistry();
      registry.register(createVeyrathInitialInstance());

      // Decimal rounding on HP & resource operations
      const roundedHp = registry.setCurrentHp('veyrath', 41.6);
      assertEqual(roundedHp.vitals.currentHp, 42, 'setCurrentHp rounds 41.6 -> 42');
      const adjHp = registry.adjustCurrentHp('veyrath', -2.4);
      assertEqual(adjHp.vitals.currentHp, 40, 'adjustCurrentHp rounds 39.6 -> 40');
      const roundedPe = registry.setCurrentResource('veyrath', 'PE', 12.6);
      assertEqual(
        roundedPe.vitals.currentResources.PE,
        13,
        'setCurrentResource rounds 12.6 -> 13',
      );
      const adjPe = registry.adjustCurrentResource('veyrath', 'PE', 1.6);
      assertEqual(
        adjPe.vitals.currentResources.PE,
        15,
        'adjustCurrentResource rounds 14.6 -> 15',
      );

      // Non-finite inputs rejected with RangeError
      for (const badNum of [
        Number.NaN,
        Number.POSITIVE_INFINITY,
        Number.NEGATIVE_INFINITY,
      ]) {
        assertThrowsRangeError(
          () => registry.setCurrentHp('veyrath', badNum),
          `setCurrentHp rejects ${String(badNum)}`,
        );
        assertThrowsRangeError(
          () => registry.adjustCurrentHp('veyrath', badNum),
          `adjustCurrentHp rejects ${String(badNum)}`,
        );
        assertThrowsRangeError(
          () => registry.setCurrentResource('veyrath', 'PE', badNum),
          `setCurrentResource rejects ${String(badNum)}`,
        );
        assertThrowsRangeError(
          () => registry.adjustCurrentResource('veyrath', 'PE', badNum),
          `adjustCurrentResource rejects ${String(badNum)}`,
        );
      }

      // Non-finite existing vitals rejected on reconcile/register
      const resolved = resolveCharacterStats(
        createVeyrathInitialInstance(),
        VEYRATH_SPECIES,
      );
      assertThrowsRangeError(
        () =>
          reconcileRuntimeVitals(
            {currentHp: Number.NaN, currentResources: {PE: 10}},
            resolved,
          ),
        'reconcileRuntimeVitals rejects NaN currentHp',
      );
      assertThrowsRangeError(
        () =>
          reconcileRuntimeVitals(
            {currentHp: 10, currentResources: {PE: Number.POSITIVE_INFINITY}},
            resolved,
          ),
        'reconcileRuntimeVitals rejects Infinity currentResources.PE',
      );

      // Level validation on register() and updateInstance()
      for (const badLevel of [0, -1, 11, 2.5, Number.NaN, Number.POSITIVE_INFINITY]) {
        const badUnit = makeInstance(`bad_lvl_${String(badLevel)}`, VEYRATH_SPECIES, {
          level: badLevel,
        });
        assertThrowsRangeError(
          () => registry.register(badUnit),
          `register() rejects invalid level ${String(badLevel)}`,
        );
        assertThrowsRangeError(
          () => registry.updateInstance('veyrath', (u) => ({...u, level: badLevel})),
          `updateInstance() rejects invalid level ${String(badLevel)}`,
        );
      }
    },
  );

  // -------------------------------------------------------------------------
  // Group 8: Duplicate, Empty/Whitespace, Unknown & Prototype-Safe instanceId
  // -------------------------------------------------------------------------
  runTest(
    'Group 8 — Duplicate, empty/whitespace, unknown & prototype-key instanceId handling',
    () => {
      const registry = new UnitRegistry();
      registry.register(createVeyrathInitialInstance());

      assertThrowsRangeError(
        () => registry.register(makeInstance('', VEYRATH_SPECIES)),
        'Rejects empty instanceId',
      );
      assertThrowsRangeError(
        () => registry.register(makeInstance('   \t\n ', VEYRATH_SPECIES)),
        'Rejects whitespace-only instanceId',
      );
      assertThrowsError(
        () => registry.register(createVeyrathInitialInstance()),
        'Rejects duplicate instanceId',
      );
      assertThrowsError(
        () =>
          registry.register({
            ...createVeyrathInitialInstance(),
            instanceId: 'unknown_sp_unit',
            speciesId: 'toString',
          }),
        'Prototype key speciesId ("toString") rejected safely',
      );

      assertTrue(!registry.has('missing'), 'has("missing") is false');
      assertEqual(registry.get('missing'), undefined, 'get("missing") is undefined');
      assertEqual(registry.remove('missing'), false, 'remove("missing") is false');

      assertThrowsError(
        () => registry.resolveUnit('missing'),
        'resolveUnit rejects unknown ID',
      );
      assertThrowsError(
        () => registry.hasResource('missing', 'PE'),
        'hasResource rejects unknown ID',
      );
      assertThrowsError(
        () => registry.updateInstance('missing', (u) => u),
        'updateInstance rejects unknown ID',
      );
      assertThrowsError(
        () => registry.setCurrentHp('missing', 10),
        'setCurrentHp rejects unknown ID',
      );
      assertThrowsError(
        () => registry.adjustCurrentHp('missing', -5),
        'adjustCurrentHp rejects unknown ID',
      );
      assertThrowsError(
        () => registry.setCurrentResource('missing', 'PE', 10),
        'setCurrentResource rejects unknown ID',
      );
      assertThrowsError(
        () => registry.adjustCurrentResource('missing', 'PE', -5),
        'adjustCurrentResource rejects unknown ID',
      );
      assertThrowsError(
        () => registry.trySpendResource('missing', 'PE', 5),
        'trySpendResource rejects unknown ID',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 9: Multi-Unit Isolation Across 3+ Units & Multiple Species
  // -------------------------------------------------------------------------
  runTest(
    'Group 9 — Multi-unit isolation across 3+ units and multiple species',
    () => {
      const registry = createUnitRegistry({
        speciesRegistry: {
          [VEYRATH_SPECIES.id]: VEYRATH_SPECIES,
          [BASALT_BRUISER_SPECIES.id]: BASALT_BRUISER_SPECIES,
          [RUNE_VANGUARD_SPECIES.id]: RUNE_VANGUARD_SPECIES,
        },
      });

      registry.register(createVeyrathInitialInstance());
      registry.register(
        makeInstance('sera_vey', RUNE_VANGUARD_SPECIES, {
          displayName: 'Sera-Vey',
        }),
      );
      registry.register(
        makeInstance('krag', BASALT_BRUISER_SPECIES, {
          displayName: 'Krag',
        }),
      );

      assertEqual(registry.size, 3, 'Registry holds 3 units');
      assertEqual(
        registry.listIds().join(','),
        'veyrath,sera_vey,krag',
        'listIds preserves deterministic registration order',
      );
      assertEqual(registry.list().length, 3, 'list() returns 3 resolved states');

      registry.adjustCurrentHp('veyrath', -20);
      registry.trySpendResource('veyrath', 'PE', 10);
      registry.adjustCurrentHp('krag', -35);
      registry.trySpendResource('sera_vey', 'SP', 15);

      assertEqual(registry.resolveUnit('veyrath').vitals.currentHp, 43, 'Veyrath HP');
      assertEqual(
        registry.resolveUnit('veyrath').vitals.currentResources.PE,
        20,
        'Veyrath PE',
      );
      assertEqual(registry.resolveUnit('sera_vey').vitals.currentHp, 112, 'Sera-Vey HP untouched');
      assertEqual(
        registry.resolveUnit('sera_vey').vitals.currentResources.SP,
        25,
        'Sera-Vey SP deducted',
      );
      assertEqual(
        registry.resolveUnit('sera_vey').vitals.currentResources.MP,
        25,
        'Sera-Vey MP untouched',
      );
      assertEqual(registry.resolveUnit('krag').vitals.currentHp, 57, 'Krag HP');

      assertEqual(registry.remove('krag'), true, 'remove("krag") returns true');
      assertEqual(registry.size, 2, 'Registry size drops to 2');
      assertTrue(!registry.has('krag'), 'Krag removed');
      assertTrue(registry.has('veyrath') && registry.has('sera_vey'), 'Other units intact');
    },
  );

  // -------------------------------------------------------------------------
  // Group 10: Canonical Ownership & Anti-Mutation Isolation
  // -------------------------------------------------------------------------
  runTest(
    'Group 10 — Deep-cloning, recursive freezing, external species/config isolation & atomic updater failure',
    () => {
      // Mutable caller-owned custom species and formulaConfig (no unsafe casts needed)
      const startingAttributes = {
        strength: 2,
        constitution: 3,
        speed: 2,
        intellect: 4,
        focus: 4,
        willpower: 3,
        perception: 2,
        defense: 2,
        magicDefense: 2,
      };
      const preferredDefenses: ['willpower' | 'constitution', 'magicDefense'] = [
        'willpower',
        'magicDefense',
      ];
      const baseResources = {PE: 30, MP: 20};
      const naturalGrowthWeights = {focus: 30, intellect: 25};

      const mutableSpecies: SpeciesDefinition = {
        id: 'mutable_caster',
        name: 'Mutable Caster',
        faction: 'player',
        startingAttributes,
        baseHp: 60,
        hpPerLevel: 15,
        hpConScalingRate: 0.05,
        baseMove: 4,
        baseResources,
        preferredDefenses,
        naturalGrowthWeights,
      };

      const peScaling = {perLevel: 3, perAttribute: 2};
      const mutableConfig = {
        ...STAT_FORMULA_CONFIG,
        mitigationK: 30,
        resourceScaling: {
          SP: {perLevel: 0, perAttribute: 0},
          MP: {perLevel: 2, perAttribute: 1},
          PE: peScaling,
        },
      };

      const registry = createUnitRegistry({
        speciesRegistry: {mutable_caster: mutableSpecies},
        formulaConfig: mutableConfig,
      });

      // Mutate caller's species and formulaConfig AFTER constructing registry
      startingAttributes.constitution = 99;
      preferredDefenses[0] = 'constitution';
      baseResources.PE = 999;
      naturalGrowthWeights.focus = 999;
      mutableConfig.mitigationK = 1;
      peScaling.perLevel = 500;

      const traitIds = ['keen_mind'];
      const inputUnit: CharacterInstance = {
        instanceId: 'u_iso',
        speciesId: 'mutable_caster',
        displayName: 'Archivist',
        level: 2,
        xp: 50,
        autoAttributeGains: createZeroAttributeBlock(),
        allocatedAttributes: createZeroAttributeBlock(),
        unspentAttributePoints: 1,
        permanentModifiers: [
          {
            id: 'pm_1',
            source: 'relic',
            category: 'permanent',
            target: 'maxHp',
            mode: 'flat',
            value: 10,
          },
        ],
        temporaryModifiers: [],
        individualProfile: {
          traitIds,
          hpPerLevelBonus: 0,
        },
        vitals: {
          currentHp: 70,
          currentResources: {PE: 25, MP: 15},
        },
      };

      const regSnap = registry.register(inputUnit);

      // Mutate caller's input CharacterInstance deeply AFTER registration
      inputUnit.level = 10;
      inputUnit.autoAttributeGains.constitution = 50;
      inputUnit.permanentModifiers[0].value = 9999;
      inputUnit.permanentModifiers.push({
        id: 'pm_hack',
        source: 'hack',
        category: 'permanent',
        target: 'maxHp',
        mode: 'flat',
        value: 5000,
      });
      traitIds.push('hacked');
      inputUnit.vitals!.currentHp = 1;
      inputUnit.vitals!.currentResources.PE = 0;

      // Verify canonical state matches original unmutated species, config, and input
      // Base HP: 60 + 1*15 + 60*3*0.05(9) + 10(perm) = 94
      // PE max: 30 + 1*3 + 4*2 = 41; MP max: 20 + 1*2 + 4*1 = 26
      const liveSnap = registry.resolveUnit('u_iso');
      assertEqual(liveSnap.instance.level, 2, 'Canonical level unaffected by input mutation');
      assertEqual(liveSnap.resolved.maxHp, 94, 'Canonical maxHp unaffected by species/input mutation');
      assertEqual(liveSnap.resolved.maxResources.PE, 41, 'Canonical maxPE unaffected by config/species mutation');
      assertEqual(liveSnap.resolved.maxResources.MP, 26, 'Canonical maxMP unaffected by config/species mutation');
      assertEqual(liveSnap.vitals.currentHp, 70, 'Canonical HP unaffected by input mutation');
      assertEqual(liveSnap.vitals.currentResources.PE, 25, 'Canonical PE unaffected by input mutation');
      assertEqual(liveSnap.species.preferredDefenses[0], 'willpower', 'Canonical preferredDefenses frozen');
      assertEqual(
        liveSnap.species.naturalGrowthWeights?.focus,
        30,
        'Canonical naturalGrowthWeights isolated',
      );
      assertEqual(
        liveSnap.instance.individualProfile?.traitIds.length,
        1,
        'Canonical traitIds isolated',
      );

      // Returned snapshots are recursively frozen
      assertTrue(Object.isFrozen(regSnap), 'ResolvedUnitState is frozen');
      assertTrue(Object.isFrozen(regSnap.instance), 'instance snapshot is frozen');
      assertTrue(
        Object.isFrozen(regSnap.instance.permanentModifiers),
        'permanentModifiers array is frozen',
      );
      assertTrue(
        Object.isFrozen(regSnap.instance.permanentModifiers[0]),
        'permanentModifier object is frozen',
      );
      assertTrue(Object.isFrozen(regSnap.vitals), 'vitals snapshot is frozen');
      assertTrue(
        Object.isFrozen(regSnap.vitals.currentResources),
        'currentResources snapshot is frozen',
      );
      assertTrue(Object.isFrozen(regSnap.resolved), 'resolved snapshot is frozen');
      assertTrue(
        Object.isFrozen(regSnap.resolved.maxResources),
        'resolved.maxResources is frozen',
      );

      const getSnap = registry.get('u_iso')!;
      assertTrue(Object.isFrozen(getSnap), 'get() returns frozen snapshot');
      assertThrowsAnyError(() => {
        (getSnap as {level: number}).level = 9;
      }, 'Mutating frozen get() snapshot throws in strict mode');

      const spendSnap = registry.trySpendResource('u_iso', 'PE', 5);
      assertTrue(Object.isFrozen(spendSnap), 'trySpendResource result is frozen');
      assertTrue(
        Object.isFrozen(spendSnap.vitals.currentResources),
        'trySpendResource vitals.currentResources is frozen',
      );

      // External reference kept from updateInstance return cannot corrupt canonical state
      const leakedHolder: {ref: CharacterInstance | null} = {ref: null};
      registry.updateInstance('u_iso', (u) => {
        u.xp = 120;
        leakedHolder.ref = u;
        return u;
      });
      if (!leakedHolder.ref) {
        throw new Error('Expected leakedHolder.ref to be captured');
      }
      leakedHolder.ref.xp = 99999;
      assertEqual(
        registry.get('u_iso')!.xp,
        120,
        'Mutating updater return reference after commit does not affect canonical state',
      );

      // Atomic rollback when updater throws, changes instanceId, uses unknown speciesId, or invalid vitals
      const beforeJson = JSON.stringify(registry.get('u_iso'));
      assertThrowsError(
        () =>
          registry.updateInstance('u_iso', (u) => {
            u.level = 8;
            throw new Error('simulated failure');
          }),
        'Throwing updater propagates error',
      );
      assertEqual(
        JSON.stringify(registry.get('u_iso')),
        beforeJson,
        'Throwing updater leaves canonical state untouched',
      );

      assertThrowsError(
        () =>
          registry.updateInstance('u_iso', (u) => ({
            ...u,
            instanceId: 'renamed',
          })),
        'Renaming instanceId inside updateInstance is rejected',
      );
      assertThrowsError(
        () =>
          registry.updateInstance('u_iso', (u) => ({
            ...u,
            speciesId: 'does_not_exist',
          })),
        'Unknown speciesId inside updateInstance is rejected',
      );
      assertThrowsRangeError(
        () =>
          registry.updateInstance('u_iso', (u) => ({
            ...u,
            vitals: {currentHp: Number.NaN, currentResources: {PE: 10, MP: 10}},
          })),
        'Non-finite vitals inside updateInstance is rejected',
      );
      assertEqual(
        JSON.stringify(registry.get('u_iso')),
        beforeJson,
        'Failed validations leave canonical state untouched',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 11: trySpendResource() Outcomes
  // -------------------------------------------------------------------------
  runTest(
    'Group 11 — trySpendResource outcomes (unowned, negative/non-finite, insufficient, sufficient, rounding, zero-cost)',
    () => {
      const registry = createUnitRegistry();
      registry.register(createVeyrathInitialInstance()); // PE = 30 / 30

      // Unowned -> Error
      assertThrowsError(
        () => registry.trySpendResource('veyrath', 'SP', 5),
        'Unowned SP throws Error',
      );

      // Negative & non-finite costs -> RangeError
      for (const badCost of [
        -1,
        -0.01,
        Number.NaN,
        Number.POSITIVE_INFINITY,
        Number.NEGATIVE_INFINITY,
      ]) {
        assertThrowsRangeError(
          () => registry.trySpendResource('veyrath', 'PE', badCost),
          `Invalid cost ${String(badCost)} throws RangeError`,
        );
      }

      // Insufficient -> ok: false, reason: 'insufficient', no deduction
      const failRes = registry.trySpendResource('veyrath', 'PE', 35);
      assertEqual(failRes.ok, false, 'Insufficient spend returns ok: false');
      assertEqual(
        failRes.reason,
        'insufficient',
        'Insufficient spend sets reason: "insufficient"',
      );
      assertEqual(failRes.resource, 'PE', 'Insufficient resource field');
      assertEqual(failRes.cost, 35, 'Insufficient cost field');
      assertEqual(failRes.previous, 30, 'Insufficient previous field');
      assertEqual(failRes.remaining, 30, 'Insufficient remaining unchanged');
      assertEqual(failRes.max, 30, 'Insufficient max field');
      assertEqual(
        registry.resolveUnit('veyrath').vitals.currentResources.PE,
        30,
        'Canonical PE unchanged after failed spend',
      );

      // Sufficient with decimal rounding (9.6 -> 10)
      const okRes = registry.trySpendResource('veyrath', 'PE', 9.6);
      assertEqual(okRes.ok, true, 'Sufficient spend returns ok: true');
      assertEqual(okRes.reason, undefined, 'Sufficient spend omits reason');
      assertEqual(okRes.cost, 10, 'Decimal cost 9.6 rounded to 10');
      assertEqual(okRes.previous, 30, 'Previous PE was 30');
      assertEqual(okRes.remaining, 20, 'Remaining PE is 20');
      assertEqual(okRes.max, 30, 'Max PE is 30');
      assertEqual(
        okRes.vitals.currentResources.PE,
        20,
        'Result vitals reflect remaining PE 20',
      );
      assertEqual(
        registry.resolveUnit('veyrath').vitals.currentResources.PE,
        20,
        'Canonical PE updated to 20',
      );

      // Zero-cost & negative-zero cost & 0.4 rounding to 0
      for (const zeroCost of [0, -0, 0.4]) {
        const zRes = registry.trySpendResource('veyrath', 'PE', zeroCost);
        assertEqual(zRes.ok, true, `Zero-like cost ${String(zeroCost)} succeeds`);
        assertEqual(zRes.cost, 0, 'Normalized cost is +0');
        assertEqual(zRes.previous, 20, 'Previous PE stays 20');
        assertEqual(zRes.remaining, 20, 'Remaining PE stays 20');
      }

      // Spend exact remaining amount -> reaches 0
      const drainRes = registry.trySpendResource('veyrath', 'PE', 20);
      assertEqual(drainRes.ok, true, 'Exact spend succeeds');
      assertEqual(drainRes.remaining, 0, 'Remaining PE reaches 0');
      assertEqual(
        registry.resolveUnit('veyrath').vitals.currentResources.PE,
        0,
        'Canonical PE reaches 0',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 12: Tier 1.2 Authority, Custom formulaConfig & Invalid Config Rejection
  // -------------------------------------------------------------------------
  runTest(
    'Group 12 — Tier 1.2 stat authority, custom formulaConfig (resourceScaling & mitigationK = 35) & invalid config rejection',
    () => {
      // Invalid formulaConfig rejected immediately on construction
      assertThrowsRangeError(
        () =>
          createUnitRegistry({
            formulaConfig: {...STAT_FORMULA_CONFIG, mitigationK: 0},
          }),
        'createUnitRegistry rejects invalid mitigationK = 0',
      );

      const customConfig: StatFormulaConfig = {
        ...STAT_FORMULA_CONFIG,
        mitigationK: 35,
        resourceScaling: {
          SP: {perLevel: 3, perAttribute: 2},
          MP: {perLevel: 4, perAttribute: 1.5},
          PE: {perLevel: 2, perAttribute: 1.5},
        },
      };

      const registry = createUnitRegistry({
        formulaConfig: customConfig,
      });

      const veyrath = createVeyrathInitialInstance();
      veyrath.level = 5;
      veyrath.allocatedAttributes.focus = 3; // total focus = 6
      veyrath.allocatedAttributes.defense = 34; // total defense = 35

      const directResolved = resolveCharacterStats(
        veyrath,
        VEYRATH_SPECIES,
        customConfig,
      );
      const regState = registry.register(veyrath);

      // Exact parity with Tier 1.2 resolveCharacterStats
      assertEqual(
        JSON.stringify(regState.resolved),
        JSON.stringify(directResolved),
        'UnitRegistry resolved stats match Tier 1.2 resolveCharacterStats verbatim',
      );
      // PE = 30 + 4*2 + 6*1.5 = 47
      assertEqual(regState.resolved.maxResources.PE, 47, 'Custom resourceScaling PE = 47');
      assertEqual(regState.vitals.currentResources.PE, 47, 'Initial PE initialized to scaled max 47');
      // Physical mitigation at DEF=35 with mitigationK=35 => 35 / (35 + 35) = 0.50
      assertClose(
        regState.resolved.mitigation.physical,
        0.5,
        1e-12,
        'Custom mitigationK = 35 applied through Tier 1.2 authority',
      );
      // Standalone adjustCurrentHp / setCurrentHp parity
      const damaged = adjustCurrentHp(regState.vitals, -10, directResolved);
      assertEqual(
        damaged.currentHp,
        directResolved.maxHp - 10,
        'Standalone adjustCurrentHp matches Tier 1.2 maxHp',
      );
      const healed = setCurrentHp(damaged, 9999, directResolved);
      assertEqual(
        healed.currentHp,
        directResolved.maxHp,
        'Standalone setCurrentHp clamps to Tier 1.2 maxHp',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 13: Canonical Clone Helpers & Height Mobility Isolation (Phase 2.2)
  // -------------------------------------------------------------------------
  runTest(
    'Group 13 — Canonical clone helpers & UnitRegistry preserve/isolate baseHeight, heightBonus, defaultBaseHeight & live height modifiers',
    () => {
      // 1. cloneSpeciesDefinition preserves explicit baseHeight (including 0) & omitted baseHeight
      const zeroHeightSpecies: SpeciesDefinition = {
        ...BASALT_BRUISER_SPECIES,
        id: 'basalt_crawler',
        name: 'Basalt Crawler',
        baseHeight: 0,
      };
      const clonedZero = cloneSpeciesDefinition(zeroHeightSpecies);
      assertEqual(
        clonedZero.baseHeight,
        0,
        'cloneSpeciesDefinition preserves explicit baseHeight: 0',
      );
      const clonedOmitted = cloneSpeciesDefinition(BASALT_BRUISER_SPECIES);
      assertEqual(
        clonedOmitted.baseHeight,
        undefined,
        'cloneSpeciesDefinition preserves omitted baseHeight as undefined',
      );
      const clonedVeyrath = cloneSpeciesDefinition(VEYRATH_SPECIES);
      assertEqual(
        clonedVeyrath.baseHeight,
        1,
        'cloneSpeciesDefinition preserves VEYRATH_SPECIES.baseHeight === 1',
      );

      // 2. cloneCharacterInstance preserves individualProfile.heightBonus & isolates mutations
      const mutableProfile = {
        traitIds: ['cliff_walker'],
        hpPerLevelBonus: 0.5,
        heightBonus: 2,
      };
      const sourceInst = makeInstance('height_unit', BASALT_BRUISER_SPECIES, {
        individualProfile: mutableProfile,
      });
      const clonedInst = cloneCharacterInstance(sourceInst);
      mutableProfile.heightBonus = 99;
      mutableProfile.traitIds.push('tampered');
      assertEqual(
        clonedInst.individualProfile?.heightBonus,
        2,
        'cloneCharacterInstance preserves and isolates individualProfile.heightBonus',
      );
      assertEqual(
        clonedInst.individualProfile?.traitIds.length,
        1,
        'cloneCharacterInstance isolates traitIds',
      );

      // 3. cloneFormulaConfig preserves defaultBaseHeight & isolates mutations
      const mutableCfg = {
        ...STAT_FORMULA_CONFIG,
        defaultBaseHeight: 3,
      };
      const clonedCfg = cloneFormulaConfig(mutableCfg);
      mutableCfg.defaultBaseHeight = 99;
      assertEqual(
        clonedCfg.defaultBaseHeight,
        3,
        'cloneFormulaConfig preserves and isolates defaultBaseHeight',
      );

      // 4. UnitRegistry isolates baseHeight, heightBonus & defaultBaseHeight against external mutation
      const mutableSpecies: SpeciesDefinition = {
        ...BASALT_BRUISER_SPECIES,
        id: 'mutable_leaper',
        name: 'Mutable Leaper',
        baseHeight: 2,
      };
      const regCfg = {
        ...STAT_FORMULA_CONFIG,
        defaultBaseHeight: 2,
      };
      const registry = createUnitRegistry({
        speciesRegistry: {
          [VEYRATH_SPECIES.id]: VEYRATH_SPECIES,
          [BASALT_BRUISER_SPECIES.id]: BASALT_BRUISER_SPECIES,
          mutable_leaper: mutableSpecies,
        },
        formulaConfig: regCfg,
      });

      // Mutate caller-owned species & config AFTER registry construction
      (mutableSpecies as {baseHeight?: number}).baseHeight = 50;
      regCfg.defaultBaseHeight = 50;

      const leaperProfile = {
        traitIds: ['vault'],
        hpPerLevelBonus: 0,
        heightBonus: 1,
      };
      const leaperInput = makeInstance('leaper_1', mutableSpecies, {
        individualProfile: leaperProfile,
      });
      const leaperState = registry.register(leaperInput);
      // Mutate caller-owned profile AFTER registration
      leaperProfile.heightBonus = 99;

      assertEqual(
        leaperState.species.baseHeight,
        2,
        'UnitRegistry isolates species.baseHeight against external mutation',
      );
      assertEqual(
        leaperState.instance.individualProfile?.heightBonus,
        1,
        'UnitRegistry isolates individualProfile.heightBonus against external mutation',
      );
      assertEqual(
        leaperState.resolved.height,
        3,
        'UnitRegistry resolves isolated baseHeight(2) + heightBonus(1) === 3',
      );

      // Species omitting baseHeight resolves via isolated config.defaultBaseHeight (2)
      const bruiserState = registry.register(
        makeInstance('bruiser_default_h', BASALT_BRUISER_SPECIES),
      );
      assertEqual(
        bruiserState.resolved.height,
        2,
        'UnitRegistry resolves omitted baseHeight using isolated defaultBaseHeight === 2',
      );

      // 5. updateInstance updating 'height' modifiers reflects immediately in resolved.height
      const veyState = registry.register(createVeyrathInitialInstance());
      assertEqual(veyState.resolved.height, 1, 'Veyrath initial resolved.height === 1');

      const boosted = registry.updateInstance('veyrath', (u) => ({
        ...u,
        permanentModifiers: [
          ...u.permanentModifiers,
          {
            id: 'perm_h_1',
            source: 'psionic_levitation',
            category: 'permanent',
            target: 'height',
            mode: 'flat',
            value: 2,
          },
        ],
      }));
      assertEqual(
        boosted.resolved.height,
        3,
        'updateInstance permanent height modifier reflects immediately (1 + 2 = 3)',
      );

      const debuffed = registry.updateInstance('veyrath', (u) => ({
        ...u,
        temporaryModifiers: [
          ...u.temporaryModifiers,
          {
            id: 'temp_h_grav',
            source: 'gravity_snare',
            category: 'temporary',
            target: 'height',
            mode: 'flat',
            value: -10,
            remainingTurns: 1,
          },
        ],
      }));
      assertEqual(
        debuffed.resolved.height,
        0,
        'updateInstance temporary negative height modifier clamps immediately to 0',
      );
    },
  );

  console.log(
    `\nAll ${passed} Cortex Spire runtime vitals & multi-unit registry verification groups passed.`,
  );
  return passed;
}

runAllRuntimeRegistryVerifications();
