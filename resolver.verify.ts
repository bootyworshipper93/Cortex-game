/**
 * Cortex Spire — Standalone Zero-Dependency Stat Resolver Verification Suite
 * (Stage 1, Tier 1.2)
 *
 * Uses pure TypeScript assertion helpers (zero external or Node-only type
 * dependencies) so it compiles cleanly under the browser `tsconfig.json` and
 * executes directly under Node after compiling to a temporary directory.
 */

import {STAT_FORMULA_CONFIG, validateStatFormulaConfig} from './config';
import {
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
import {
  createVeyrathInitialInstance,
  createZeroAttributeBlock,
  VEYRATH_SPECIES,
} from './species';
import type {
  CharacterInstance,
  SpeciesDefinition,
  StatFormulaConfig,
} from './types';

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

function makeMockInstance(
  species: Readonly<SpeciesDefinition>,
  overrides: Partial<CharacterInstance> = {},
): CharacterInstance {
  return {
    instanceId: 'mock_unit',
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

export function runAllStatResolverVerifications(): number {
  let passed = 0;
  const runTest = (name: string, fn: () => void): void => {
    fn();
    passed += 1;
    console.log(`[PASS] ${name}`);
  };

  // -------------------------------------------------------------------------
  // Group 1: VEYRATH_SPECIES Candidate E2 HP Benchmarks & Baseline Stats
  // -------------------------------------------------------------------------
  runTest(
    'Group 1 — VEYRATH_SPECIES Candidate E2 HP across L1, L5, L10 builds & Path A CON 45',
    () => {
      assertEqual(VEYRATH_SPECIES.baseHp, 55, 'VEYRATH_SPECIES.baseHp');
      assertEqual(VEYRATH_SPECIES.hpPerLevel, 20, 'VEYRATH_SPECIES.hpPerLevel');
      assertEqual(
        VEYRATH_SPECIES.hpConScalingRate,
        0.07,
        'VEYRATH_SPECIES.hpConScalingRate',
      );

      // L1 baseline (starting CON = 2): 55 + 0 + 55*2*0.07 = 62.7 -> 63
      const l1 = createVeyrathInitialInstance();
      const l1Stats = resolveCharacterStats(l1, VEYRATH_SPECIES);
      assertEqual(l1Stats.maxHp, 63, 'L1 Veyrath maxHp');
      assertEqual(l1Stats.move, 4, 'L1 Veyrath move');
      assertEqual(l1Stats.maxResources.PE, 30, 'L1 Veyrath maxPE');
      assertTrue(!('SP' in l1Stats.maxResources), 'L1 Veyrath omits SP');
      assertTrue(!('MP' in l1Stats.maxResources), 'L1 Veyrath omits MP');

      // L5 Balanced (CON = 6): 55 + 4*20 + 55*6*0.07 = 158.1 -> 158
      const l5Bal = createVeyrathInitialInstance();
      l5Bal.level = 5;
      l5Bal.autoAttributeGains.constitution = 2;
      l5Bal.allocatedAttributes.constitution = 2;
      assertEqual(
        resolveCharacterStats(l5Bal, VEYRATH_SPECIES).maxHp,
        158,
        'L5 Balanced Veyrath maxHp',
      );

      // L10 Fragile (CON = 5): 55 + 9*20 + 55*5*0.07 = 254.25 -> 254
      const l10Fragile = createVeyrathInitialInstance();
      l10Fragile.level = 10;
      l10Fragile.autoAttributeGains.constitution = 3;
      assertEqual(
        resolveCharacterStats(l10Fragile, VEYRATH_SPECIES).maxHp,
        254,
        'L10 Fragile Veyrath maxHp',
      );

      // L10 Balanced (CON = 10): 55 + 9*20 + 55*10*0.07 = 273.5 -> 274
      const l10Bal = createVeyrathInitialInstance();
      l10Bal.level = 10;
      l10Bal.autoAttributeGains.constitution = 4;
      l10Bal.allocatedAttributes.constitution = 4;
      assertEqual(
        resolveCharacterStats(l10Bal, VEYRATH_SPECIES).maxHp,
        274,
        'L10 Balanced Veyrath maxHp',
      );

      // L10 Tank (CON = 15): 55 + 9*20 + 55*15*0.07 = 292.75 -> 293
      const l10Tank = createVeyrathInitialInstance();
      l10Tank.level = 10;
      l10Tank.autoAttributeGains.constitution = 5;
      l10Tank.allocatedAttributes.constitution = 8;
      assertEqual(
        resolveCharacterStats(l10Tank, VEYRATH_SPECIES).maxHp,
        293,
        'L10 Tank Veyrath maxHp',
      );

      // L10 All-In CON (CON = 34): 55 + 9*20 + 55*34*0.07 = 365.9 -> 366
      const l10AllIn = createVeyrathInitialInstance();
      l10AllIn.level = 10;
      l10AllIn.autoAttributeGains.constitution = 5;
      l10AllIn.allocatedAttributes.constitution = 27;
      assertEqual(
        resolveCharacterStats(l10AllIn, VEYRATH_SPECIES).maxHp,
        366,
        'L10 All-In CON Veyrath maxHp',
      );

      // L10 Path A Equipped CON 45 (base CON 34 + permanent +11 flat CON): 408.25 -> 408
      const l10Equipped = createVeyrathInitialInstance();
      l10Equipped.level = 10;
      l10Equipped.autoAttributeGains.constitution = 5;
      l10Equipped.allocatedAttributes.constitution = 27;
      l10Equipped.permanentModifiers.push({
        id: 'mod_con_equip',
        source: 'basalt_carapace',
        category: 'permanent',
        target: 'constitution',
        mode: 'flat',
        value: 11,
      });
      const equippedStats = resolveCharacterStats(l10Equipped, VEYRATH_SPECIES);
      assertEqual(
        equippedStats.baseAttributes.constitution,
        34,
        'Path A base CON remains unmodified',
      );
      assertEqual(
        equippedStats.effectiveAttributes.constitution,
        45,
        'Path A effective CON includes equipment modifier',
      );
      assertEqual(equippedStats.maxHp, 408, 'L10 Path A Equipped CON 45 maxHp');
    },
  );

  // -------------------------------------------------------------------------
  // Group 2: hpPerLevel: undefined & Resource-less Physical Mock Species
  // -------------------------------------------------------------------------
  runTest(
    'Group 2 — hpPerLevel undefined fallback & omitted resource pools stay omitted',
    () => {
      const physicalMockSpecies: Readonly<SpeciesDefinition> = Object.freeze({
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

      const bruiser = makeMockInstance(physicalMockSpecies, {
        level: 10,
        permanentModifiers: [
          {
            id: 'p_pe',
            source: 'test_pe',
            category: 'permanent',
            target: 'maxPE',
            mode: 'flat',
            value: 50,
          },
          {
            id: 'p_sp',
            source: 'test_sp',
            category: 'permanent',
            target: 'maxSP',
            mode: 'flat',
            value: 40,
          },
        ],
        temporaryModifiers: [
          {
            id: 't_mp',
            source: 'test_mp',
            category: 'temporary',
            target: 'maxMP',
            mode: 'percent',
            value: 0.5,
          },
        ],
      });

      // hpPerLevel is undefined => 0 gain from levelSteps; 80 + 0 + 80*3*0.05 = 92
      const stats = resolveCharacterStats(bruiser, physicalMockSpecies);
      assertEqual(stats.maxHp, 92, 'hpPerLevel undefined falls back to 0');
      assertEqual(
        Object.keys(stats.maxResources).length,
        0,
        'Resource-less species produces empty maxResources object',
      );
      assertTrue(!('PE' in stats.maxResources), 'PE omitted on physical species');
      assertTrue(!('SP' in stats.maxResources), 'SP omitted on physical species');
      assertTrue(!('MP' in stats.maxResources), 'MP omitted on physical species');

      // Veyrath has PE only: SP/MP modifiers must never create SP or MP keys
      const veyrath = createVeyrathInitialInstance();
      veyrath.permanentModifiers.push(
        {
          id: 'mod_sp',
          source: 'test',
          category: 'permanent',
          target: 'maxSP',
          mode: 'flat',
          value: 25,
        },
        {
          id: 'mod_mp',
          source: 'test',
          category: 'permanent',
          target: 'maxMP',
          mode: 'flat',
          value: 25,
        },
      );
      const veyrathRes = resolveMaxResources(veyrath, VEYRATH_SPECIES);
      assertEqual(veyrathRes.PE, 30, 'Veyrath PE resolved');
      assertTrue(!('SP' in veyrathRes), 'Veyrath SP remains omitted');
      assertTrue(!('MP' in veyrathRes), 'Veyrath MP remains omitted');
    },
  );

  // -------------------------------------------------------------------------
  // Group 3: individualProfile.hpPerLevelBonus Single End-Rounding
  // -------------------------------------------------------------------------
  runTest(
    'Group 3 — individualProfile.hpPerLevelBonus uses single final Math.round',
    () => {
      // L2 (levelSteps=1), CON=5, hpPerLevelBonus=0.4:
      // baseHp(55) + 1*(20+0.4) + 55*5*0.07(19.25) = 94.65 -> 95.
      // Per-level or per-term rounding would yield 55 + 20 + 19 = 94.
      const singleStep = makeMockInstance(VEYRATH_SPECIES, {
        level: 2,
        allocatedAttributes: {
          ...createZeroAttributeBlock(),
          constitution: 3, // total CON = 5
        },
        individualProfile: {
          traitIds: ['sturdy_lineage'],
          hpPerLevelBonus: 0.4,
        },
      });
      assertEqual(
        resolveMaxHp(singleStep, VEYRATH_SPECIES),
        95,
        'Single end-rounding combines fractional level bonus and CON term',
      );

      // L6 (levelSteps=5), CON=2, hpPerLevelBonus=0.4:
      // 55 + 5*20.4(102) + 7.7 = 164.7 -> 165 (per-level rounding would give 163)
      const multiStep = makeMockInstance(VEYRATH_SPECIES, {
        level: 6,
        individualProfile: {
          traitIds: ['sturdy_lineage'],
          hpPerLevelBonus: 0.4,
        },
      });
      assertEqual(
        resolveMaxHp(multiStep, VEYRATH_SPECIES),
        165,
        'Multi-level fractional hpPerLevelBonus accumulates before rounding',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 4: Unspent Points, Stacking, Fractional Precision & Extreme Clamps
  // -------------------------------------------------------------------------
  runTest(
    'Group 4 — Unspent points ignored, modifier stacking, float precision & negative clamps',
    () => {
      const unit = createVeyrathInitialInstance();
      unit.unspentAttributePoints = 25;
      unit.permanentModifiers.push(
        {
          id: 'c_flat_p',
          source: 'basin_1',
          category: 'permanent',
          target: 'constitution',
          mode: 'flat',
          value: 3,
        },
        {
          id: 'c_pct_p',
          source: 'basin_2',
          category: 'permanent',
          target: 'constitution',
          mode: 'percent',
          value: 0.25,
        },
        {
          id: 'd_pct_p',
          source: 'ward',
          category: 'permanent',
          target: 'defense',
          mode: 'percent',
          value: 0.5,
        },
        {
          id: 'p_pct_p',
          source: 'lens',
          category: 'permanent',
          target: 'perception',
          mode: 'percent',
          value: 0.5,
        },
      );
      unit.temporaryModifiers.push(
        {
          id: 'c_flat_t',
          source: 'buff_flat',
          category: 'temporary',
          target: 'constitution',
          mode: 'flat',
          value: 1,
          remainingTurns: 2,
        },
        {
          id: 'c_pct_t',
          source: 'buff_pct',
          category: 'temporary',
          target: 'constitution',
          mode: 'percent',
          value: 0.15,
          remainingTurns: 2,
        },
      );

      const stats = resolveCharacterStats(unit, VEYRATH_SPECIES);
      // Base attributes ignore unspentAttributePoints (25)
      assertEqual(
        stats.baseAttributes.constitution,
        2,
        'Base CON ignores unspent points',
      );
      assertEqual(
        stats.baseAttributes.strength,
        1,
        'Base STR ignores unspent points',
      );

      // Flat-first + additive-percent: (2 + 3 + 1) * (1 + 0.25 + 0.15) = 6 * 1.4 = 8.4
      assertClose(
        stats.effectiveAttributes.constitution,
        8.4,
        1e-12,
        'Effective CON keeps unrounded float 8.4',
      );
      // Unrounded CON 8.4 into HP: 55 + 55*8.4*0.07 = 87.34 -> 87 (rounded CON 8 would yield 86)
      assertEqual(stats.maxHp, 87, 'Fractional effective CON flows into maxHp');

      // Fractional defense (1 * 1.5 = 1.5) flows into physical mitigation
      assertClose(
        stats.effectiveAttributes.defense,
        1.5,
        1e-12,
        'Effective DEF keeps unrounded float 1.5',
      );
      assertClose(
        stats.mitigation.physical,
        1.5 / 31.5,
        1e-12,
        'Fractional effective DEF flows into mitigation',
      );

      // Fractional perception (1 * 1.5 = 1.5) flows into perception stats
      const expectedPerRatio = 1.5 / 31.5;
      assertClose(
        stats.perception.accuracy,
        0.9 + 0.45 * expectedPerRatio,
        1e-12,
        'Fractional effective PER flows into accuracy',
      );

      // Extreme negative flat (-999) + positive percent (+0.5) => pre-multiplier clamp to 0
      const negFlat = createVeyrathInitialInstance();
      negFlat.temporaryModifiers.push(
        {
          id: 'nf_con',
          source: 'curse',
          category: 'temporary',
          target: 'constitution',
          mode: 'flat',
          value: -999,
        },
        {
          id: 'np_con',
          source: 'boon',
          category: 'temporary',
          target: 'constitution',
          mode: 'percent',
          value: 0.5,
        },
        {
          id: 'nf_hp',
          source: 'curse',
          category: 'temporary',
          target: 'maxHp',
          mode: 'flat',
          value: -999,
        },
        {
          id: 'nf_move',
          source: 'snare',
          category: 'temporary',
          target: 'move',
          mode: 'flat',
          value: -999,
        },
        {
          id: 'nf_pe',
          source: 'drain',
          category: 'temporary',
          target: 'maxPE',
          mode: 'flat',
          value: -999,
        },
        {
          id: 'nf_acc',
          source: 'blind',
          category: 'temporary',
          target: 'accuracy',
          mode: 'flat',
          value: -999,
        },
        {
          id: 'nf_eva',
          source: 'clumsy',
          category: 'temporary',
          target: 'evasion',
          mode: 'flat',
          value: -999,
        },
        {
          id: 'nf_crit',
          source: 'dull',
          category: 'temporary',
          target: 'critChance',
          mode: 'flat',
          value: -999,
        },
        {
          id: 'nf_react',
          source: 'stun',
          category: 'temporary',
          target: 'reactionChance',
          mode: 'flat',
          value: -999,
        },
      );
      const negFlatStats = resolveCharacterStats(negFlat, VEYRATH_SPECIES);
      assertEqual(
        negFlatStats.effectiveAttributes.constitution,
        0,
        'Negative flat CON clamps to 0',
      );
      assertEqual(negFlatStats.maxHp, 1, 'Negative flat maxHp clamps to 1');
      assertEqual(negFlatStats.move, 0, 'Negative flat move clamps to 0');
      assertEqual(
        negFlatStats.maxResources.PE,
        0,
        'Negative flat maxPE clamps to 0',
      );
      assertEqual(
        negFlatStats.perception.accuracy,
        0,
        'Negative flat accuracy clamps to 0',
      );
      assertEqual(
        negFlatStats.perception.evasion,
        0,
        'Negative flat evasion clamps to 0',
      );
      assertEqual(
        negFlatStats.perception.critChance,
        0,
        'Negative flat critChance clamps to 0',
      );
      assertEqual(
        negFlatStats.perception.reactionChance,
        0,
        'Negative flat reactionChance clamps to 0',
      );

      // Extreme negative percent (-1.5) + positive flat (+10) => multiplier clamp to 0
      const negPct = createVeyrathInitialInstance();
      negPct.temporaryModifiers.push(
        {
          id: 'pf_str',
          source: 'boon',
          category: 'temporary',
          target: 'strength',
          mode: 'flat',
          value: 10,
        },
        {
          id: 'np_str',
          source: 'hex',
          category: 'temporary',
          target: 'strength',
          mode: 'percent',
          value: -1.5,
        },
        {
          id: 'np_hp',
          source: 'hex',
          category: 'temporary',
          target: 'maxHp',
          mode: 'percent',
          value: -1.5,
        },
        {
          id: 'np_move',
          source: 'hex',
          category: 'temporary',
          target: 'move',
          mode: 'percent',
          value: -1.5,
        },
        {
          id: 'np_pe',
          source: 'hex',
          category: 'temporary',
          target: 'maxPE',
          mode: 'percent',
          value: -1.5,
        },
        {
          id: 'hi_eva',
          source: 'overbuff',
          category: 'temporary',
          target: 'evasion',
          mode: 'flat',
          value: 5,
        },
        {
          id: 'hi_crit',
          source: 'overbuff',
          category: 'temporary',
          target: 'critChance',
          mode: 'flat',
          value: 5,
        },
        {
          id: 'hi_react',
          source: 'overbuff',
          category: 'temporary',
          target: 'reactionChance',
          mode: 'flat',
          value: 5,
        },
        {
          id: 'hi_acc',
          source: 'overbuff',
          category: 'temporary',
          target: 'accuracy',
          mode: 'flat',
          value: 0.5,
        },
      );
      const negPctStats = resolveCharacterStats(negPct, VEYRATH_SPECIES);
      assertEqual(
        negPctStats.effectiveAttributes.strength,
        0,
        'Negative percent STR clamps to 0',
      );
      assertEqual(negPctStats.maxHp, 1, 'Negative percent maxHp clamps to 1');
      assertEqual(negPctStats.move, 0, 'Negative percent move clamps to 0');
      assertEqual(
        negPctStats.maxResources.PE,
        0,
        'Negative percent maxPE clamps to 0',
      );
      assertEqual(
        negPctStats.perception.evasion,
        1,
        'High evasion clamps to 1',
      );
      assertEqual(
        negPctStats.perception.critChance,
        1,
        'High critChance clamps to 1',
      );
      assertEqual(
        negPctStats.perception.reactionChance,
        1,
        'High reactionChance clamps to 1',
      );
      assertTrue(
        negPctStats.perception.accuracy > 1.0,
        'Accuracy remains uncapped above 1.0 internally',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 5: Optional Resources with Default (0/0) vs Injected Non-Zero Config
  // -------------------------------------------------------------------------
  runTest(
    'Group 5 — Optional resources under default neutral (0/0) and injected scaling config',
    () => {
      const hybridSpecies: Readonly<SpeciesDefinition> = Object.freeze({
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

      const hybrid = makeMockInstance(hybridSpecies, {
        level: 5, // levelSteps = 4
        allocatedAttributes: {
          ...createZeroAttributeBlock(),
          strength: 3, // total STR = 8
          intellect: 2, // total INT = 6
        },
      });

      const neutralRes = resolveMaxResources(hybrid, hybridSpecies);
      assertEqual(neutralRes.SP, 40, 'Default 0/0 config keeps SP at base 40');
      assertEqual(neutralRes.MP, 25, 'Default 0/0 config keeps MP at base 25');
      assertTrue(!('PE' in neutralRes), 'PE omitted on SP/MP species');

      const scaledConfig: StatFormulaConfig = {
        ...STAT_FORMULA_CONFIG,
        resourceScaling: {
          SP: {perLevel: 3, perAttribute: 2},
          MP: {perLevel: 4, perAttribute: 1.5},
          PE: {perLevel: 2, perAttribute: 1.5},
        },
      };

      const scaledHybridRes = resolveMaxResources(
        hybrid,
        hybridSpecies,
        undefined,
        scaledConfig,
      );
      // SP: 40 + 4*3 + 8*2 = 40 + 12 + 16 = 68
      assertEqual(scaledHybridRes.SP, 68, 'Injected SP scaling off level + STR');
      // MP: 25 + 4*4 + 6*1.5 = 25 + 16 + 9 = 50
      assertEqual(scaledHybridRes.MP, 50, 'Injected MP scaling off level + INT');
      assertTrue(
        !('PE' in scaledHybridRes),
        'PE remains omitted even under non-zero PE scaling',
      );

      // Veyrath with injected PE scaling: L5 (levelSteps=4), Focus=6 => 30 + 4*2 + 6*1.5 = 47
      const veyrath = createVeyrathInitialInstance();
      veyrath.level = 5;
      veyrath.allocatedAttributes.focus = 3; // starting 3 + 3 = 6
      const scaledVeyrathRes = resolveMaxResources(
        veyrath,
        VEYRATH_SPECIES,
        undefined,
        scaledConfig,
      );
      assertEqual(
        scaledVeyrathRes.PE,
        47,
        'Injected PE scaling off level + Focus',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 6: Perception Equal-PER 85% Parity, Uncapped Accuracy & Hit Clamps
  // -------------------------------------------------------------------------
  runTest(
    'Group 6 — Perception equal-PER 85% hit parity, accuracy > 1.0 & HitChance clamps',
    () => {
      const dummy = createVeyrathInitialInstance();
      for (const per of [0, 1, 5, 15, 30, 100]) {
        const p = resolvePerceptionStats(dummy, per);
        const hit = computeHitChance(p.accuracy, p.evasion);
        assertClose(
          hit,
          0.85,
          1e-12,
          `Equal PER=${per} maintains exact 85% hit parity`,
        );
      }

      // PER = 30 => perRatio = 0.5 => accuracy = 0.90 + 0.225 = 1.125 (> 1.0)
      const highPer = resolvePerceptionStats(dummy, 30);
      assertClose(
        highPer.accuracy,
        1.125,
        1e-12,
        'PER=30 yields uncapped internal accuracy 1.125',
      );
      // Against defender evasion 0.40: 1.125 - 0.40 = 0.725
      assertClose(
        computeHitChance(highPer.accuracy, 0.4),
        0.725,
        1e-12,
        'Uncapped accuracy > 1.0 offsets high evasion',
      );

      assertEqual(
        computeHitChance(0.1, 0.9),
        0.05,
        'HitChance clamps to lower bound 0.05',
      );
      assertEqual(
        computeHitChance(1.3, 0.05),
        1.0,
        'HitChance clamps to upper bound 1.00',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 7: Status Resistance & Zero-Base Short-Circuit
  // -------------------------------------------------------------------------
  runTest(
    'Group 7 — Status resistance curves & zero/negative baseChance short-circuit',
    () => {
      const attrs = {
        ...createZeroAttributeBlock(),
        constitution: 30,
        willpower: 15,
      };
      const resist = resolveStatusResistanceStats(attrs);
      assertClose(resist.bodily, 0.5, 1e-12, 'CON=30 yields 0.50 bodily resist');
      assertClose(
        resist.mental,
        15 / 45,
        1e-12,
        'WIL=15 yields 1/3 mental resist',
      );

      assertEqual(
        computeAppliedStatusChance(0, 0),
        0,
        'baseChance=0 short-circuits to 0',
      );
      assertEqual(
        computeAppliedStatusChance(-0.1, 0),
        0,
        'baseChance=-0.1 short-circuits to 0',
      );
      assertEqual(
        computeAppliedStatusChance(Number.NaN, 0),
        0,
        'NaN baseChance short-circuits to 0',
      );
      assertEqual(
        computeAppliedStatusChance(0.02, 0),
        0.05,
        'Small positive baseChance clamps up to statusChanceMin 0.05',
      );
      assertEqual(
        computeAppliedStatusChance(1.0, 0),
        0.95,
        '1.0 baseChance vs 0 resist clamps down to statusChanceMax 0.95',
      );
      assertClose(
        computeAppliedStatusChance(0.8, 0.5),
        0.4,
        1e-12,
        '0.8 baseChance vs 0.5 resist yields 0.40',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 8: Config Injection (mitigationK = 35) & RangeError Validation
  // -------------------------------------------------------------------------
  runTest(
    'Group 8 — Config injection (mitigationK = 35) & validateStatFormulaConfig RangeErrors',
    () => {
      const attrs = {
        ...createZeroAttributeBlock(),
        defense: 35,
        magicDefense: 30,
        willpower: 0,
      };
      const defaultMit = resolveMitigationStats(attrs);
      assertClose(
        defaultMit.physical,
        35 / 65,
        1e-12,
        'Default mitigationK=30 physical ratio',
      );
      assertClose(
        defaultMit.magical,
        0.5,
        1e-12,
        'Default mitigationK=30 magical ratio at 30',
      );
      assertEqual(defaultMit.psionic, 0, 'Zero willpower yields 0 psionic mit');

      const fallbackConfig: StatFormulaConfig = {
        ...STAT_FORMULA_CONFIG,
        mitigationK: 35,
      };
      const injectedMit = resolveMitigationStats(attrs, fallbackConfig);
      assertClose(
        injectedMit.physical,
        0.5,
        1e-12,
        'Injected mitigationK=35 yields 0.50 at DEF=35',
      );

      // Invalid configs must throw RangeError
      const invalidConfigs: Array<{label: string; cfg: StatFormulaConfig}> = [
        {
          label: 'mitigationK = 0',
          cfg: {...STAT_FORMULA_CONFIG, mitigationK: 0},
        },
        {
          label: 'mitigationK = -10',
          cfg: {...STAT_FORMULA_CONFIG, mitigationK: -10},
        },
        {
          label: 'perceptionK = NaN',
          cfg: {...STAT_FORMULA_CONFIG, perceptionK: Number.NaN},
        },
        {
          label: 'statusResistanceK = Infinity',
          cfg: {
            ...STAT_FORMULA_CONFIG,
            statusResistanceK: Number.POSITIVE_INFINITY,
          },
        },
        {
          label: 'accuracyBase = NaN',
          cfg: {...STAT_FORMULA_CONFIG, accuracyBase: Number.NaN},
        },
        {
          label: 'hitChanceMin < 0',
          cfg: {...STAT_FORMULA_CONFIG, hitChanceMin: -0.01},
        },
        {
          label: 'hitChanceMax > 1',
          cfg: {...STAT_FORMULA_CONFIG, hitChanceMax: 1.05},
        },
        {
          label: 'inverted hitChance bounds',
          cfg: {...STAT_FORMULA_CONFIG, hitChanceMin: 0.7, hitChanceMax: 0.3},
        },
        {
          label: 'statusChanceMin < 0',
          cfg: {...STAT_FORMULA_CONFIG, statusChanceMin: -0.05},
        },
        {
          label: 'statusChanceMax > 1',
          cfg: {...STAT_FORMULA_CONFIG, statusChanceMax: 1.1},
        },
        {
          label: 'inverted statusChance bounds',
          cfg: {
            ...STAT_FORMULA_CONFIG,
            statusChanceMin: 0.8,
            statusChanceMax: 0.2,
          },
        },
        {
          label: 'negative resourceScaling.PE.perLevel',
          cfg: {
            ...STAT_FORMULA_CONFIG,
            resourceScaling: {
              ...STAT_FORMULA_CONFIG.resourceScaling,
              PE: {perLevel: -1, perAttribute: 0},
            },
          },
        },
        {
          label: 'negative resourceScaling.SP.perAttribute',
          cfg: {
            ...STAT_FORMULA_CONFIG,
            resourceScaling: {
              ...STAT_FORMULA_CONFIG.resourceScaling,
              SP: {perLevel: 0, perAttribute: -0.25},
            },
          },
        },
        {
          label: 'NaN resourceScaling.MP.perLevel',
          cfg: {
            ...STAT_FORMULA_CONFIG,
            resourceScaling: {
              ...STAT_FORMULA_CONFIG.resourceScaling,
              MP: {perLevel: Number.NaN, perAttribute: 0},
            },
          },
        },
      ];

      for (const {label, cfg} of invalidConfigs) {
        assertThrowsRangeError(
          () => validateStatFormulaConfig(cfg),
          `validateStatFormulaConfig rejects ${label}`,
        );
      }

      // Every config-taking resolver validates config immediately
      const badCfg: StatFormulaConfig = {...STAT_FORMULA_CONFIG, mitigationK: 0};
      const veyrath = createVeyrathInitialInstance();
      assertThrowsRangeError(
        () => resolveCharacterStats(veyrath, VEYRATH_SPECIES, badCfg),
        'resolveCharacterStats validates config',
      );
      assertThrowsRangeError(
        () => resolveMaxResources(veyrath, VEYRATH_SPECIES, undefined, badCfg),
        'resolveMaxResources validates config',
      );
      assertThrowsRangeError(
        () => resolvePerceptionStats(veyrath, 5, badCfg),
        'resolvePerceptionStats validates config',
      );
      assertThrowsRangeError(
        () => resolveMitigationStats(attrs, badCfg),
        'resolveMitigationStats validates config',
      );
      assertThrowsRangeError(
        () => resolveStatusResistanceStats(attrs, badCfg),
        'resolveStatusResistanceStats validates config',
      );
      assertThrowsRangeError(
        () => computeHitChance(0.9, 0.05, badCfg),
        'computeHitChance validates config',
      );
      assertThrowsRangeError(
        () => computeAppliedStatusChance(0.5, 0.1, badCfg),
        'computeAppliedStatusChance validates config',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 9: Strict Immutability Verification
  // -------------------------------------------------------------------------
  runTest(
    'Group 9 — Strict immutability of instance, species, modifiers & vitals',
    () => {
      const instance = makeMockInstance(VEYRATH_SPECIES, {
        level: 4,
        xp: 240,
        autoAttributeGains: {
          ...createZeroAttributeBlock(),
          constitution: 2,
          focus: 3,
          willpower: 2,
        },
        allocatedAttributes: {
          ...createZeroAttributeBlock(),
          constitution: 1,
          perception: 2,
        },
        unspentAttributePoints: 3,
        permanentModifiers: [
          {
            id: 'perm_1',
            source: 'resonance_basin',
            category: 'permanent',
            target: 'maxHp',
            mode: 'flat',
            value: 15,
          },
        ],
        temporaryModifiers: [
          {
            id: 'temp_1',
            source: 'focus_surge',
            category: 'temporary',
            target: 'move',
            mode: 'flat',
            value: 1,
            remainingTurns: 2,
          },
        ],
        individualProfile: {
          traitIds: ['focused_mind', 'resolute_core'],
          hpPerLevelBonus: 0.5,
        },
        vitals: {
          currentHp: 42,
          currentResources: {
            PE: 18,
          },
        },
      });

      const instanceBefore = JSON.stringify(instance);
      const speciesBefore = JSON.stringify(VEYRATH_SPECIES);
      const permRef = instance.permanentModifiers;
      const tempRef = instance.temporaryModifiers;
      const vitalsRef = instance.vitals;

      // Exercise all resolvers
      resolveBaseAttributes(instance, VEYRATH_SPECIES);
      resolveEffectiveAttributes(instance, VEYRATH_SPECIES);
      resolveMaxHp(instance, VEYRATH_SPECIES);
      resolveMaxResources(instance, VEYRATH_SPECIES);
      resolveMove(instance, VEYRATH_SPECIES);
      resolveHeight(instance, VEYRATH_SPECIES);
      resolveCharacterStats(instance, VEYRATH_SPECIES);

      assertEqual(
        JSON.stringify(instance),
        instanceBefore,
        'CharacterInstance remains completely unmutated',
      );
      assertEqual(
        JSON.stringify(VEYRATH_SPECIES),
        speciesBefore,
        'SpeciesDefinition remains completely unmutated',
      );
      assertEqual(
        instance.permanentModifiers,
        permRef,
        'permanentModifiers array reference preserved',
      );
      assertEqual(
        instance.temporaryModifiers,
        tempRef,
        'temporaryModifiers array reference preserved',
      );
      assertEqual(instance.vitals, vitalsRef, 'vitals reference preserved');
      assertEqual(
        instance.vitals?.currentHp,
        42,
        'vitals.currentHp remains untouched',
      );
      assertEqual(
        instance.vitals?.currentResources?.PE,
        18,
        'vitals.currentResources.PE remains untouched',
      );
    },
  );

  // -------------------------------------------------------------------------
  // Group 10: Height Mobility Extension (Stage 2, Phase 2.2)
  // -------------------------------------------------------------------------
  runTest(
    'Group 10 — Height mobility resolution (species baseHeight, defaultBaseHeight fallback, explicit 0, heightBonus, modifiers, clamps, level invariance & config validation)',
    () => {
      // 1. VEYRATH_SPECIES explicit baseHeight = 1 and default resolved.height = 1
      assertEqual(VEYRATH_SPECIES.baseHeight, 1, 'VEYRATH_SPECIES.baseHeight');
      const veyrathL1 = createVeyrathInitialInstance();
      assertEqual(
        resolveHeight(veyrathL1, VEYRATH_SPECIES),
        1,
        'Default Veyrath resolveHeight === 1',
      );
      assertEqual(
        resolveCharacterStats(veyrathL1, VEYRATH_SPECIES).height,
        1,
        'Default Veyrath resolved.height === 1',
      );

      // 2. Species omitting baseHeight falls back to config.defaultBaseHeight (default 1 and custom 2)
      const omittedHeightSpecies: Readonly<SpeciesDefinition> = Object.freeze({
        id: 'cavern_strider',
        name: 'Cavern Strider',
        faction: 'enemy',
        startingAttributes: Object.freeze({
          strength: 2,
          constitution: 2,
          speed: 3,
          intellect: 1,
          focus: 1,
          willpower: 2,
          perception: 2,
          defense: 2,
          magicDefense: 1,
        }),
        baseHp: 60,
        hpPerLevel: 12,
        hpConScalingRate: 0.05,
        baseMove: 4,
        preferredDefenses: Object.freeze(['defense'] as const),
      });
      const strider = makeMockInstance(omittedHeightSpecies);
      assertEqual(
        resolveHeight(strider, omittedHeightSpecies),
        1,
        'Omitted baseHeight falls back to STAT_FORMULA_CONFIG.defaultBaseHeight (1)',
      );
      const customDefaultHeightConfig: StatFormulaConfig = {
        ...STAT_FORMULA_CONFIG,
        defaultBaseHeight: 2,
      };
      assertEqual(
        resolveHeight(strider, omittedHeightSpecies, customDefaultHeightConfig),
        2,
        'Omitted baseHeight falls back to injected custom defaultBaseHeight (2)',
      );
      assertEqual(
        resolveCharacterStats(
          strider,
          omittedHeightSpecies,
          customDefaultHeightConfig,
        ).height,
        2,
        'resolveCharacterStats propagates custom defaultBaseHeight (2)',
      );

      // 3. Explicit baseHeight: 0 is respected (never falls back to defaultBaseHeight via ||)
      const flatCrawlerSpecies: Readonly<SpeciesDefinition> = Object.freeze({
        ...omittedHeightSpecies,
        id: 'flat_crawler',
        name: 'Flat Crawler',
        baseHeight: 0,
      });
      const crawler = makeMockInstance(flatCrawlerSpecies);
      assertEqual(
        resolveHeight(crawler, flatCrawlerSpecies, customDefaultHeightConfig),
        0,
        'Explicit baseHeight: 0 is respected and does not fall back to defaultBaseHeight',
      );

      // 4. Individual heightBonus (positive, negative, and fractional rounded once at end)
      const bonusPos = makeMockInstance(VEYRATH_SPECIES, {
        individualProfile: {
          traitIds: ['cliff_leaper'],
          hpPerLevelBonus: 0,
          heightBonus: 2,
        },
      });
      assertEqual(
        resolveHeight(bonusPos, VEYRATH_SPECIES),
        3,
        'Positive individual heightBonus (+2) adds to baseHeight (1 -> 3)',
      );

      const bonusNeg = makeMockInstance(VEYRATH_SPECIES, {
        individualProfile: {
          traitIds: ['heavy_stride'],
          hpPerLevelBonus: 0,
          heightBonus: -1,
        },
      });
      assertEqual(
        resolveHeight(bonusNeg, VEYRATH_SPECIES),
        0,
        'Negative individual heightBonus (-1) reduces baseHeight (1 -> 0)',
      );

      // Fractional heightBonus rounded once at end with modifiers:
      // rawHeight = 1 + 0.4 = 1.4; percent +0.5 => 1.4 * 1.5 = 2.1 -> 2
      // (whereas rounding rawHeight first -> 1 * 1.5 = 1.5 -> 2; test 1 + 0.4 = 1.4 * 1.25 = 1.75 -> 2 vs 1 * 1.25 = 1.25 -> 1!)
      const bonusFrac = makeMockInstance(VEYRATH_SPECIES, {
        individualProfile: {
          traitIds: ['nimble_step'],
          hpPerLevelBonus: 0,
          heightBonus: 0.4,
        },
        temporaryModifiers: [
          {
            id: 'h_pct_frac',
            source: 'updraft',
            category: 'temporary',
            target: 'height',
            mode: 'percent',
            value: 0.25,
          },
        ],
      });
      assertEqual(
        resolveHeight(bonusFrac, VEYRATH_SPECIES),
        2,
        'Fractional heightBonus (0.4) combines with percent modifier before single final Math.round (1.4 * 1.25 = 1.75 -> 2)',
      );

      // 5. Permanent & temporary flat + additive-percent 'height' modifiers (flat-first, additive-percent, single round)
      // rawHeight = 1; sumFlat = +1 (perm) + 1 (temp) = 2 => 3; sumPercent = +0.2 (perm) + 0.3 (temp) = 0.5 => 3 * 1.5 = 4.5 -> 5
      const modStack = makeMockInstance(VEYRATH_SPECIES, {
        permanentModifiers: [
          {
            id: 'h_perm_flat',
            source: 'levitation_sigil',
            category: 'permanent',
            target: 'height',
            mode: 'flat',
            value: 1,
          },
          {
            id: 'h_perm_pct',
            source: 'levitation_crest',
            category: 'permanent',
            target: 'height',
            mode: 'percent',
            value: 0.2,
          },
        ],
        temporaryModifiers: [
          {
            id: 'h_temp_flat',
            source: 'psionic_lift',
            category: 'temporary',
            target: 'height',
            mode: 'flat',
            value: 1,
            remainingTurns: 2,
          },
          {
            id: 'h_temp_pct',
            source: 'tailwind',
            category: 'temporary',
            target: 'height',
            mode: 'percent',
            value: 0.3,
            remainingTurns: 1,
          },
        ],
      });
      assertEqual(
        resolveHeight(modStack, VEYRATH_SPECIES),
        5,
        'Flat-first + additive-percent height stacking with single Math.round ((1+2)*1.5 = 4.5 -> 5)',
      );

      // 6. Negative-result clamping (-999 flat + positive percent; -1.5 percent + positive flat)
      const negFlatHeight = makeMockInstance(VEYRATH_SPECIES, {
        temporaryModifiers: [
          {
            id: 'h_neg_flat',
            source: 'gravity_well',
            category: 'temporary',
            target: 'height',
            mode: 'flat',
            value: -999,
          },
          {
            id: 'h_pos_pct',
            source: 'boon',
            category: 'temporary',
            target: 'height',
            mode: 'percent',
            value: 0.5,
          },
        ],
      });
      assertEqual(
        resolveHeight(negFlatHeight, VEYRATH_SPECIES),
        0,
        'Negative flat (-999) + positive percent clamps pre-multiplier to +0',
      );

      const negPctHeight = makeMockInstance(VEYRATH_SPECIES, {
        temporaryModifiers: [
          {
            id: 'h_pos_flat',
            source: 'boon',
            category: 'temporary',
            target: 'height',
            mode: 'flat',
            value: 10,
          },
          {
            id: 'h_neg_pct',
            source: 'anchor_hex',
            category: 'temporary',
            target: 'height',
            mode: 'percent',
            value: -1.5,
          },
        ],
      });
      assertEqual(
        resolveHeight(negPctHeight, VEYRATH_SPECIES),
        0,
        'Negative percent (-1.5) + positive flat clamps multiplier to +0',
      );

      // 7. Zero Height progression across level-ups, auto gains, allocations & unspent points
      const veyrathL10 = createVeyrathInitialInstance();
      veyrathL10.level = 10;
      veyrathL10.autoAttributeGains = {
        strength: 8,
        constitution: 9,
        speed: 10,
        intellect: 12,
        focus: 14,
        willpower: 11,
        perception: 9,
        defense: 7,
        magicDefense: 8,
      };
      veyrathL10.allocatedAttributes = {
        strength: 5,
        constitution: 5,
        speed: 5,
        intellect: 5,
        focus: 5,
        willpower: 5,
        perception: 5,
        defense: 5,
        magicDefense: 5,
      };
      veyrathL10.unspentAttributePoints = 20;
      assertEqual(
        resolveCharacterStats(veyrathL10, VEYRATH_SPECIES).height,
        resolveCharacterStats(veyrathL1, VEYRATH_SPECIES).height,
        'Height has zero progression across level-ups, attribute gains, allocations & unspent points',
      );

      // 8. validateStatFormulaConfig rejects invalid defaultBaseHeight with RangeError
      for (const badHeight of [
        -1,
        1.5,
        Number.NaN,
        Number.POSITIVE_INFINITY,
        Number.NEGATIVE_INFINITY,
      ]) {
        const badHeightCfg: StatFormulaConfig = {
          ...STAT_FORMULA_CONFIG,
          defaultBaseHeight: badHeight,
        };
        assertThrowsRangeError(
          () => validateStatFormulaConfig(badHeightCfg),
          `validateStatFormulaConfig rejects defaultBaseHeight = ${String(badHeight)}`,
        );
        assertThrowsRangeError(
          () => resolveHeight(veyrathL1, VEYRATH_SPECIES, badHeightCfg),
          `resolveHeight rejects defaultBaseHeight = ${String(badHeight)}`,
        );
      }

      // Non-finite baseHeight / heightBonus rejected cleanly
      const nanBaseSpecies: Readonly<SpeciesDefinition> = Object.freeze({
        ...VEYRATH_SPECIES,
        baseHeight: Number.NaN,
      });
      assertThrowsRangeError(
        () => resolveHeight(veyrathL1, nanBaseSpecies),
        'resolveHeight rejects NaN species.baseHeight',
      );
      const infBonusInst = makeMockInstance(VEYRATH_SPECIES, {
        individualProfile: {
          traitIds: ['glitched'],
          hpPerLevelBonus: 0,
          heightBonus: Number.POSITIVE_INFINITY,
        },
      });
      assertThrowsRangeError(
        () => resolveHeight(infBonusInst, VEYRATH_SPECIES),
        'resolveHeight rejects Infinity individualProfile.heightBonus',
      );
    },
  );

  console.log(
    `\nAll ${passed} Cortex Spire stat resolver verification groups passed.`,
  );
  return passed;
}

export function runResolverVerification(): void {
  runAllStatResolverVerifications();
}

runAllStatResolverVerifications();
