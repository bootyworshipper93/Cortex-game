/**
 * Cortex Spire — Standalone Zero-Dependency Live Preview Engine & HUD
 * Integration Verification Suite (Stage 1, Tier 1.4)
 *
 * Uses pure TypeScript assertion helpers (zero external or Node-only type
 * dependencies) so it compiles cleanly under the browser `tsconfig.json` and
 * executes directly under Node after compiling to a temporary directory.
 */

import {
  CameraRotationStep,
  ELEVATION_STEP_PX,
  formatTerrainHeight,
  getConfig,
  levelToTerrainHeight,
  PIXELS_PER_HEIGHT_UNIT,
} from '../../constants';
import {IsoPreviewEngine} from '../../IsoPreviewEngine';
import {mapUnitStateToStatusHudTarget} from '../../TacticalHuds';
import {
  createBattlefieldGrid,
  type BattlefieldTileInput,
  type GridCoord,
} from '../battlefield';
import {
  createInitialCharacterInstance,
  createVeyrathInitialInstance,
  createZeroAttributeBlock,
  STAT_FORMULA_CONFIG,
  VEYRATH_SPECIES,
  type CharacterInstance,
  type SpeciesDefinition,
  type StatFormulaConfig,
} from './index';

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function assertEqual<T>(actual: T, expected: T, message: string): void {
  if (!Object.is(actual, expected)) {
    throw new Error(
      `Assertion failed: ${message} (expected ${String(expected)}, received ${String(actual)})`,
    );
  }
}

function assertThrows(fn: () => void, message: string): void {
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

const BASALT_VANGUARD_SPECIES: Readonly<SpeciesDefinition> = Object.freeze({
  id: 'basalt_vanguard',
  name: 'Basalt Vanguard',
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

const PRISM_WARDEN_SPECIES: Readonly<SpeciesDefinition> = Object.freeze({
  id: 'prism_warden',
  name: 'Prism Warden',
  faction: 'player',
  startingAttributes: Object.freeze({
    strength: 4,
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
  hpPerLevel: 20,
  hpConScalingRate: 0.06,
  baseMove: 3,
  baseResources: Object.freeze({SP: 40, MP: 25}),
  preferredDefenses: Object.freeze(['defense', 'constitution'] as const),
  naturalGrowthWeights: undefined,
});

function makeCustomInstance(
  instanceId: string,
  species: Readonly<SpeciesDefinition>,
  displayName?: string,
): CharacterInstance {
  const inst: CharacterInstance = {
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
    inst.displayName = displayName;
  }
  return inst;
}

function selectAndSettleVeyrath(engine: IsoPreviewEngine): void {
  engine.selectVeyrath();
  for (let i = 0; i < 20; i += 1) {
    engine.update(0.05);
    if (engine.getInteractionMode() === 'action_menu') {
      return;
    }
  }
  throw new Error(
    `Expected interactionMode to settle to 'action_menu', got '${engine.getInteractionMode()}'`,
  );
}

export function runAllIntegrationVerifications(): number {
  let passed = 0;
  const runTest = (name: string, fn: () => void): void => {
    fn();
    passed += 1;
    console.log(`[PASS] ${name}`);
  };

  // -------------------------------------------------------------------------
  // 1. Default Veyrath Initialization & Move Range Integration
  // -------------------------------------------------------------------------
  runTest(
    'Group 1 — Default Veyrath initialization (63/63 HP, PE 30/30, Move 4, no SP/MP, enterMoveMode uses resolved.move)',
    () => {
      const engine = new IsoPreviewEngine();
      assert(engine.hasUnit('veyrath'), 'Default engine registers veyrath');
      assert(
        engine.hasUnitResource('veyrath', 'PE'),
        'Veyrath owns PE resource',
      );
      assert(
        !engine.hasUnitResource('veyrath', 'SP'),
        'Veyrath does not own SP resource',
      );
      assert(
        !engine.hasUnitResource('veyrath', 'MP'),
        'Veyrath does not own MP resource',
      );

      const active = engine.getActiveUnitState();
      assert(active !== null, 'Active unit state is non-null');
      assertEqual(active!.instance.instanceId, 'veyrath', 'Active instanceId');
      assertEqual(active!.resolved.maxHp, 63, 'Veyrath resolved maxHp = 63');
      assertEqual(active!.vitals.currentHp, 63, 'Veyrath currentHp = 63');
      assertEqual(
        active!.resolved.maxResources.PE,
        30,
        'Veyrath resolved maxResources.PE = 30',
      );
      assertEqual(
        active!.vitals.currentResources.PE,
        30,
        'Veyrath currentResources.PE = 30',
      );
      assertEqual(
        active!.resolved.maxResources.SP,
        undefined,
        'Veyrath omits SP',
      );
      assertEqual(
        active!.resolved.maxResources.MP,
        undefined,
        'Veyrath omits MP',
      );
      assertEqual(active!.resolved.move, 4, 'Veyrath resolved move = 4');

      // Confirm enterMoveMode() reads resolved.move === 4:
      // Starting at (5, 4), (5, 9) is distance 5 (unreachable -> cancels back to centering)
      // while (5, 8) is distance 4 (reachable -> transitions to moving).
      selectAndSettleVeyrath(engine);
      engine.enterMoveMode();
      assertEqual(
        engine.getInteractionMode(),
        'move_select',
        'Enters move_select mode',
      );
      const dist5Pt = engine.gridToScreen(5, 9, engine.getTileElevation(5, 9));
      engine.handleCanvasTap(dist5Pt.x, dist5Pt.y, false);
      assertEqual(
        engine.getInteractionMode(),
        'centering',
        'Distance-5 tile is out of Move 4 range and cancels move_select',
      );

      for (let i = 0; i < 20; i += 1) {
        engine.update(0.05);
        if (engine.getInteractionMode() === 'action_menu') break;
      }
      assertEqual(
        engine.getInteractionMode(),
        'action_menu',
        'Returned to action_menu after cancel centering',
      );
      engine.enterMoveMode();
      const dist4Pt = engine.gridToScreen(5, 8, engine.getTileElevation(5, 8));
      engine.handleCanvasTap(dist4Pt.x, dist4Pt.y, false);
      assertEqual(
        engine.getInteractionMode(),
        'moving',
        'Distance-4 tile is reachable under resolved.move === 4',
      );
    },
  );

  // -------------------------------------------------------------------------
  // 2. Pure HUD Mapping (0, 1, and Multi-Resource Species)
  // -------------------------------------------------------------------------
  runTest(
    'Group 2 — Pure mapUnitStateToStatusHudTarget mapping (null, Veyrath 1-resource, 0-resource, 2-resource, no shield/subtitle)',
    () => {
      assertEqual(
        mapUnitStateToStatusHudTarget(null, null),
        null,
        'Returns null for null unitState',
      );

      const engine = new IsoPreviewEngine({
        initialUnits: [
          createVeyrathInitialInstance(),
          makeCustomInstance('bruiser_1', BASALT_VANGUARD_SPECIES),
          makeCustomInstance('warden_1', PRISM_WARDEN_SPECIES, 'Ironclad Warden'),
        ],
        unitRegistryOptions: {
          speciesRegistry: {
            [VEYRATH_SPECIES.id]: VEYRATH_SPECIES,
            [BASALT_VANGUARD_SPECIES.id]: BASALT_VANGUARD_SPECIES,
            [PRISM_WARDEN_SPECIES.id]: PRISM_WARDEN_SPECIES,
          },
        },
      });

      const veyHud = mapUnitStateToStatusHudTarget(
        engine.getUnitState('veyrath'),
        'data:image/png;base64,test',
      );
      assert(veyHud !== null && veyHud.kind === 'unit', 'Maps Veyrath to unit HUD target');
      if (veyHud && veyHud.kind === 'unit') {
        assertEqual(veyHud.name, 'Veyrath', 'Veyrath display name');
        assertEqual(veyHud.hp, 63, 'Veyrath HUD hp = 63');
        assertEqual(veyHud.maxHp, 63, 'Veyrath HUD maxHp = 63');
        assertEqual(veyHud.resources.length, 1, 'Veyrath has 1 resource bar');
        assertEqual(veyHud.resources[0].type, 'PE', 'Veyrath resource type PE');
        assertEqual(veyHud.resources[0].label, 'PE', 'Veyrath resource label PE');
        assertEqual(veyHud.resources[0].current, 30, 'Veyrath resource current 30');
        assertEqual(veyHud.resources[0].max, 30, 'Veyrath resource max 30');
        assert(!('shield' in veyHud), 'HUD target omits legacy shield property');
        assert(!('subtitle' in veyHud), 'HUD target omits legacy subtitle property');
      }

      // 0-resource species without displayName falls back to species.name
      const bruiserHud = mapUnitStateToStatusHudTarget(
        engine.getUnitState('bruiser_1'),
        null,
      );
      assert(
        bruiserHud !== null && bruiserHud.kind === 'unit',
        'Maps resource-less unit',
      );
      if (bruiserHud && bruiserHud.kind === 'unit') {
        assertEqual(
          bruiserHud.name,
          'Basalt Vanguard',
          'Falls back to species.name when displayName omitted',
        );
        assertEqual(bruiserHud.hp, 92, 'Resource-less unit HP = 92');
        assertEqual(bruiserHud.maxHp, 92, 'Resource-less unit maxHp = 92');
        assertEqual(
          bruiserHud.resources.length,
          0,
          'Resource-less unit maps 0 resources',
        );
      }

      // Multi-resource species (SP + MP)
      const wardenHud = mapUnitStateToStatusHudTarget(
        engine.getUnitState('warden_1'),
        null,
      );
      assert(
        wardenHud !== null && wardenHud.kind === 'unit',
        'Maps multi-resource unit',
      );
      if (wardenHud && wardenHud.kind === 'unit') {
        assertEqual(wardenHud.name, 'Ironclad Warden', 'Multi-resource displayName');
        assertEqual(
          wardenHud.resources.length,
          2,
          'Multi-resource unit maps 2 resources',
        );
        assertEqual(wardenHud.resources[0].type, 'SP', 'First resource is SP');
        assertEqual(wardenHud.resources[0].current, 40, 'SP current = 40');
        assertEqual(wardenHud.resources[0].max, 40, 'SP max = 40');
        assertEqual(wardenHud.resources[1].type, 'MP', 'Second resource is MP');
        assertEqual(wardenHud.resources[1].current, 25, 'MP current = 25');
        assertEqual(wardenHud.resources[1].max, 25, 'MP max = 25');
      }
    },
  );

  // -------------------------------------------------------------------------
  // 3. Controlled HP & Resource Mutations + Strict Revision Tracking
  // -------------------------------------------------------------------------
  runTest(
    'Group 3 — Controlled HP & resource mutations increment unitStateRevision strictly on real changes',
    () => {
      const engine = new IsoPreviewEngine();
      let rev = engine.getTelemetry().unitStateRevision;

      // No-op set / adjust at already-full HP & PE must NOT bump revision
      engine.setUnitHp('veyrath', 63);
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'No-op setUnitHp(63) does not increment revision',
      );
      engine.setUnitHp('veyrath', 999);
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'Clamped no-op setUnitHp(999) at max does not increment revision',
      );
      engine.adjustUnitHp('veyrath', 0);
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'Zero-delta adjustUnitHp(0) does not increment revision',
      );
      engine.setUnitResource('veyrath', 'PE', 30);
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'No-op setUnitResource(PE, 30) does not increment revision',
      );
      engine.adjustUnitResource('veyrath', 'PE', 0);
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'Zero-delta adjustUnitResource(PE, 0) does not increment revision',
      );

      // Real HP & PE changes bump revision exactly once each
      const afterDmg = engine.adjustUnitHp('veyrath', -18);
      rev += 1;
      assertEqual(afterDmg.vitals.currentHp, 45, 'adjustUnitHp(-18) -> 45');
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'adjustUnitHp increments revision',
      );

      const afterSetHp = engine.setUnitHp('veyrath', 50);
      rev += 1;
      assertEqual(afterSetHp.vitals.currentHp, 50, 'setUnitHp(50) -> 50');
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'setUnitHp increments revision',
      );

      const afterAdjPe = engine.adjustUnitResource('veyrath', 'PE', -12);
      rev += 1;
      assertEqual(
        afterAdjPe.vitals.currentResources.PE,
        18,
        'adjustUnitResource(PE, -12) -> 18',
      );
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'adjustUnitResource increments revision',
      );

      const afterSetPe = engine.setUnitResource('veyrath', 'PE', 24);
      rev += 1;
      assertEqual(
        afterSetPe.vitals.currentResources.PE,
        24,
        'setUnitResource(PE, 24) -> 24',
      );
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'setUnitResource increments revision',
      );

      // Repeating same value stays no-op
      engine.setUnitResource('veyrath', 'PE', 24);
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'Repeated setUnitResource(PE, 24) does not increment revision',
      );
    },
  );

  // -------------------------------------------------------------------------
  // 4. trySpendUnitResource Before/After Revision Semantics
  // -------------------------------------------------------------------------
  runTest(
    'Group 4 — trySpendUnitResource revision semantics (positive spend bumps; zero-cost, insufficient & unowned do not)',
    () => {
      const engine = new IsoPreviewEngine();
      let rev = engine.getTelemetry().unitStateRevision;

      // Positive spend succeeds and bumps revision
      const okSpend = engine.trySpendUnitResource('veyrath', 'PE', 10);
      rev += 1;
      assertEqual(okSpend.ok, true, 'Positive PE spend returns ok: true');
      assertEqual(
        okSpend.vitals.currentResources.PE,
        20,
        'Remaining PE is 20 after spending 10',
      );
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'Positive spend increments unitStateRevision',
      );

      // Zero-cost spend (0 and 0.4 rounding to 0) succeeds without bumping revision
      const zeroSpend = engine.trySpendUnitResource('veyrath', 'PE', 0);
      assertEqual(zeroSpend.ok, true, 'Zero-cost spend returns ok: true');
      assertEqual(
        zeroSpend.vitals.currentResources.PE,
        20,
        'Zero-cost spend leaves PE at 20',
      );
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'Zero-cost spend does NOT increment unitStateRevision',
      );

      const roundedZeroSpend = engine.trySpendUnitResource('veyrath', 'PE', 0.4);
      assertEqual(
        roundedZeroSpend.ok,
        true,
        'Rounded-to-zero spend returns ok: true',
      );
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'Rounded-to-zero spend does NOT increment unitStateRevision',
      );

      // Insufficient spend fails without bumping revision
      const failSpend = engine.trySpendUnitResource('veyrath', 'PE', 25);
      assertEqual(failSpend.ok, false, 'Insufficient spend returns ok: false');
      assertEqual(
        failSpend.reason,
        'insufficient',
        'Insufficient spend sets reason: insufficient',
      );
      assertEqual(
        engine.getUnitState('veyrath')!.vitals.currentResources.PE,
        20,
        'Failed spend leaves PE unchanged at 20',
      );
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'Failed spend does NOT increment unitStateRevision',
      );

      // Unowned resource throws Error without bumping revision
      assertThrows(
        () => engine.trySpendUnitResource('veyrath', 'SP', 5),
        'Unowned SP spend throws Error',
      );
      assertThrows(
        () => engine.trySpendUnitResource('veyrath', 'MP', 0),
        'Unowned MP spend throws Error even at cost 0',
      );
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'Unowned spend error does NOT increment unitStateRevision',
      );
    },
  );

  // -------------------------------------------------------------------------
  // 5. Max-Value Reconciliation & Live move_select Sync via updateUnitInstance
  // -------------------------------------------------------------------------
  runTest(
    'Group 5 — updateUnitInstance reconciles max HP/PE (preserve on raise, clamp on drop) and syncs active move_select',
    () => {
      const engine = new IsoPreviewEngine();
      engine.setUnitHp('veyrath', 40);
      engine.setUnitResource('veyrath', 'PE', 15);
      let rev = engine.getTelemetry().unitStateRevision;

      // Raise maxHp (+20 -> 83) and maxPE (+15 -> 45): current values preserved
      const buffed = engine.updateUnitInstance('veyrath', (u) => ({
        ...u,
        permanentModifiers: [
          ...u.permanentModifiers,
          {
            id: 'mod_hp_20',
            source: 'basin',
            category: 'permanent',
            target: 'maxHp',
            mode: 'flat',
            value: 20,
          },
          {
            id: 'mod_pe_15',
            source: 'basin',
            category: 'permanent',
            target: 'maxPE',
            mode: 'flat',
            value: 15,
          },
        ],
      }));
      rev += 1;
      assertEqual(buffed.resolved.maxHp, 83, 'Buffed maxHp = 83');
      assertEqual(buffed.resolved.maxResources.PE, 45, 'Buffed maxPE = 45');
      assertEqual(
        buffed.vitals.currentHp,
        40,
        'Current HP preserved on max increase',
      );
      assertEqual(
        buffed.vitals.currentResources.PE,
        15,
        'Current PE preserved on max increase',
      );
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'updateUnitInstance increments revision',
      );

      // Fill to buffed maximums then remove modifiers -> clamps back to 63 / 30
      engine.setUnitHp('veyrath', 83);
      engine.setUnitResource('veyrath', 'PE', 45);
      const debuffed = engine.updateUnitInstance('veyrath', (u) => ({
        ...u,
        permanentModifiers: [],
      }));
      assertEqual(debuffed.resolved.maxHp, 63, 'Restored maxHp = 63');
      assertEqual(debuffed.vitals.currentHp, 63, 'Current HP clamped to 63');
      assertEqual(debuffed.resolved.maxResources.PE, 30, 'Restored maxPE = 30');
      assertEqual(
        debuffed.vitals.currentResources.PE,
        30,
        'Current PE clamped to 30',
      );

      // Modify move while already inside move_select -> reachable tiles recomputed immediately
      selectAndSettleVeyrath(engine);
      engine.enterMoveMode();
      assertEqual(
        engine.getInteractionMode(),
        'move_select',
        'Active in move_select before move buff',
      );
      engine.updateUnitInstance('veyrath', (u) => ({
        ...u,
        temporaryModifiers: [
          {
            id: 'move_surge',
            source: 'psionic_haste',
            category: 'temporary',
            target: 'move',
            mode: 'flat',
            value: 2,
          },
        ],
      }));
      assertEqual(
        engine.getActiveUnitState()!.resolved.move,
        6,
        'Move updated to 6 while in move_select',
      );

      // Tile (5, 9) is distance 5 from (5, 4) — now reachable because reachableTiles synced live
      const dist5Pt = engine.gridToScreen(5, 9, engine.getTileElevation(5, 9));
      engine.handleCanvasTap(dist5Pt.x, dist5Pt.y, false);
      assertEqual(
        engine.getInteractionMode(),
        'moving',
        'Distance-5 tile becomes reachable immediately after mid-selection move buff',
      );
    },
  );

  // -------------------------------------------------------------------------
  // 6. Multi-Unit Isolation
  // -------------------------------------------------------------------------
  runTest(
    'Group 6 — Multi-unit isolation across Veyrath, resource-less, and multi-resource species',
    () => {
      const engine = new IsoPreviewEngine({
        unitRegistryOptions: {
          speciesRegistry: {
            [VEYRATH_SPECIES.id]: VEYRATH_SPECIES,
            [BASALT_VANGUARD_SPECIES.id]: BASALT_VANGUARD_SPECIES,
            [PRISM_WARDEN_SPECIES.id]: PRISM_WARDEN_SPECIES,
          },
        },
      });

      let rev = engine.getTelemetry().unitStateRevision;
      engine.registerUnit(
        makeCustomInstance('krag', BASALT_VANGUARD_SPECIES, 'Krag'),
      );
      rev += 1;
      engine.registerUnit(
        makeCustomInstance('sera_vey', PRISM_WARDEN_SPECIES, 'Sera-Vey'),
      );
      rev += 1;

      assertEqual(engine.listUnitStates().length, 3, 'Engine tracks 3 units');
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        rev,
        'registerUnit increments revision per unit',
      );

      engine.adjustUnitHp('krag', -25);
      engine.trySpendUnitResource('sera_vey', 'SP', 12);
      engine.adjustUnitResource('sera_vey', 'MP', -5);

      assertEqual(engine.getUnitState('veyrath')!.vitals.currentHp, 63, 'Veyrath HP isolated');
      assertEqual(
        engine.getUnitState('veyrath')!.vitals.currentResources.PE,
        30,
        'Veyrath PE isolated',
      );
      assertEqual(engine.getUnitState('krag')!.vitals.currentHp, 67, 'Krag HP updated');
      assertEqual(
        engine.getUnitState('sera_vey')!.vitals.currentResources.SP,
        28,
        'Sera-Vey SP updated',
      );
      assertEqual(
        engine.getUnitState('sera_vey')!.vitals.currentResources.MP,
        20,
        'Sera-Vey MP updated',
      );

      const revBeforeRemove = engine.getTelemetry().unitStateRevision;
      assertEqual(
        engine.removeUnit('nonexistent'),
        false,
        'Removing unknown unit returns false',
      );
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        revBeforeRemove,
        'Failed removeUnit does not increment revision',
      );
      assertEqual(engine.removeUnit('krag'), true, 'Removing krag returns true');
      assertEqual(
        engine.getTelemetry().unitStateRevision,
        revBeforeRemove + 1,
        'Successful removeUnit increments revision',
      );
      assertEqual(engine.getUnitState('krag'), null, 'Removed unit returns null');
      assertEqual(
        engine.getActiveUnit().id,
        'veyrath',
        'Veyrath remains active spatial unit',
      );
      assertEqual(
        engine.getActiveUnitState()!.instance.instanceId,
        'veyrath',
        'Active unit state stays synchronized with Veyrath',
      );
    },
  );

  // -------------------------------------------------------------------------
  // 7. resetBattlefield() Lifecycle & Defensive Template Isolation
  // -------------------------------------------------------------------------
  runTest(
    'Group 7 — resetBattlefield() restores immutable templates, isolates external mutations, discards extra units & bumps revision',
    () => {
      const mutableAttrs = {
        strength: 2,
        constitution: 3,
        speed: 2,
        intellect: 3,
        focus: 4,
        willpower: 3,
        perception: 2,
        defense: 2,
        magicDefense: 2,
      };
      const mutableBaseResources = {PE: 28, MP: 16};
      const mutablePreferred: ['willpower' | 'constitution', 'magicDefense'] = [
        'willpower',
        'magicDefense',
      ];
      const mutableWeights = {focus: 35, intellect: 20};

      const mutableSpecies: SpeciesDefinition = {
        id: 'archive_adept',
        name: 'Archive Adept',
        faction: 'player',
        startingAttributes: mutableAttrs,
        baseHp: 60,
        hpPerLevel: 15,
        hpConScalingRate: 0.05,
        baseMove: 4,
        baseResources: mutableBaseResources,
        preferredDefenses: mutablePreferred,
        naturalGrowthWeights: mutableWeights,
      };

      const mutablePeScaling = {perLevel: 2, perAttribute: 1};
      const mutableConfig: StatFormulaConfig = {
        ...STAT_FORMULA_CONFIG,
        mitigationK: 30,
        resourceScaling: {
          SP: {perLevel: 0, perAttribute: 0},
          MP: {perLevel: 1, perAttribute: 1},
          PE: mutablePeScaling,
        },
      };

      const initialVeyrath = createVeyrathInitialInstance();
      const initialAdept: CharacterInstance = {
        ...makeCustomInstance('adept_1', mutableSpecies, 'Sera-Vey'),
        permanentModifiers: [
          {
            id: 'relic_hp',
            source: 'relic',
            category: 'permanent',
            target: 'maxHp',
            mode: 'flat',
            value: 5,
          },
        ],
      };
      const initialUnitsList: CharacterInstance[] = [
        initialVeyrath,
        initialAdept,
      ];
      const speciesRegistryRecord: Record<string, SpeciesDefinition> = {
        [VEYRATH_SPECIES.id]: VEYRATH_SPECIES,
        [mutableSpecies.id]: mutableSpecies,
      };

      const engine = new IsoPreviewEngine({
        initialUnits: initialUnitsList,
        unitRegistryOptions: {
          speciesRegistry: speciesRegistryRecord,
          formulaConfig: mutableConfig,
        },
      });

      // Aggressively mutate ALL caller-owned inputs AFTER engine construction
      initialVeyrath.level = 10;
      initialVeyrath.permanentModifiers.push({
        id: 'corrupt',
        source: 'external',
        category: 'permanent',
        target: 'maxHp',
        mode: 'flat',
        value: 999,
      });
      initialAdept.permanentModifiers[0].value = 5000;
      initialUnitsList.push(
        createInitialCharacterInstance('injected', VEYRATH_SPECIES.id),
      );
      mutableAttrs.constitution = 99;
      mutableBaseResources.PE = 999;
      mutablePreferred[0] = 'constitution';
      mutableWeights.focus = 999;
      mutablePeScaling.perAttribute = 500;
      (mutableConfig as {mitigationK: number}).mitigationK = 1;
      delete speciesRegistryRecord[mutableSpecies.id];

      // Mutate live runtime state inside the engine
      engine.adjustUnitHp('veyrath', -30);
      engine.trySpendUnitResource('veyrath', 'PE', 18);
      engine.registerUnit(
        createInitialCharacterInstance('temp_scout', VEYRATH_SPECIES.id, 'Temp'),
      );
      engine.removeUnit('adept_1');
      engine.setActiveCharacter('sera_vey');
      const revBeforeReset = engine.getTelemetry().unitStateRevision;

      // Reset battlefield -> fresh registry from frozen initial templates
      engine.resetBattlefield();

      assertEqual(
        engine.getTelemetry().unitStateRevision,
        revBeforeReset + 1,
        'resetBattlefield increments unitStateRevision',
      );
      assertEqual(
        engine.getActiveCharacterId(),
        'veyrath',
        'resetBattlefield restores valid activeCharacterId fallback to veyrath',
      );
      assertEqual(
        engine.listUnitStates().length,
        2,
        'Extra runtime units discarded and initial templates restored',
      );
      assert(!engine.hasUnit('temp_scout'), 'Extra unit discarded on reset');

      const resetVeyrath = engine.getUnitState('veyrath')!;
      assertEqual(resetVeyrath.instance.level, 1, 'Veyrath level restored to 1');
      assertEqual(resetVeyrath.resolved.maxHp, 63, 'Veyrath maxHp restored to 63');
      assertEqual(resetVeyrath.vitals.currentHp, 63, 'Veyrath HP restored to 63');
      // PE scaling on mutableConfig had perAttribute=1 and focus=3 -> 30 + 3*1 = 33
      assertEqual(
        resetVeyrath.resolved.maxResources.PE,
        33,
        'Veyrath maxPE uses original cloned formulaConfig (33, not mutated)',
      );
      assertEqual(
        resetVeyrath.vitals.currentResources.PE,
        33,
        'Veyrath current PE restored to 33',
      );

      const resetAdept = engine.getUnitState('adept_1')!;
      // baseHp 60 + 60*3*0.05 (9) + flat 5 = 74; PE = 28 + 4*1 = 32; MP = 16 + 3*1 = 19
      assertEqual(
        resetAdept.resolved.maxHp,
        74,
        'Custom species & modifier templates unaffected by external mutation',
      );
      assertEqual(resetAdept.vitals.currentHp, 74, 'Adept HP restored to 74');
      assertEqual(
        resetAdept.resolved.maxResources.PE,
        32,
        'Adept PE unaffected by external species/config mutation',
      );
      assertEqual(
        resetAdept.resolved.maxResources.MP,
        19,
        'Adept MP unaffected by external species/config mutation',
      );
      assertEqual(
        resetAdept.species.preferredDefenses[0],
        'willpower',
        'Custom preferredDefenses unaffected by external mutation',
      );
      assertEqual(
        resetAdept.species.naturalGrowthWeights?.focus,
        35,
        'Custom naturalGrowthWeights unaffected by external mutation',
      );
    },
  );

  // -------------------------------------------------------------------------
  // 8. Canonical Snapshot Protection
  // -------------------------------------------------------------------------
  runTest(
    'Group 8 — Returned snapshots are deeply frozen and cannot mutate canonical registry state',
    () => {
      const engine = new IsoPreviewEngine();
      const activeSnap = engine.getActiveUnitState()!;
      const byIdSnap = engine.getUnitState('veyrath')!;
      const listed = engine.listUnitStates();
      const spendRes = engine.trySpendUnitResource('veyrath', 'PE', 4);

      assert(Object.isFrozen(activeSnap), 'getActiveUnitState snapshot is frozen');
      assert(
        Object.isFrozen(activeSnap.instance),
        'snapshot.instance is frozen',
      );
      assert(Object.isFrozen(activeSnap.vitals), 'snapshot.vitals is frozen');
      assert(
        Object.isFrozen(activeSnap.vitals.currentResources),
        'snapshot.vitals.currentResources is frozen',
      );
      assert(
        Object.isFrozen(activeSnap.resolved),
        'snapshot.resolved is frozen',
      );
      assert(
        Object.isFrozen(activeSnap.resolved.maxResources),
        'snapshot.resolved.maxResources is frozen',
      );
      assert(Object.isFrozen(activeSnap.species), 'snapshot.species is frozen');
      assert(Object.isFrozen(byIdSnap), 'getUnitState snapshot is frozen');
      assert(Object.isFrozen(listed), 'listUnitStates array is frozen');
      assert(Object.isFrozen(spendRes), 'trySpendUnitResource result is frozen');

      assertThrows(() => {
        (activeSnap.vitals as {currentHp: number}).currentHp = 1;
      }, 'Mutating snapshot.vitals.currentHp throws in strict mode');
      assertThrows(() => {
        (
          activeSnap.vitals.currentResources as {PE: number}
        ).PE = 0;
      }, 'Mutating snapshot.vitals.currentResources.PE throws in strict mode');
      assertThrows(() => {
        (activeSnap.instance as {level: number}).level = 9;
      }, 'Mutating snapshot.instance.level throws in strict mode');

      const fresh = engine.getActiveUnitState()!;
      assertEqual(fresh.vitals.currentHp, 63, 'Canonical HP remains 63');
      assertEqual(
        fresh.vitals.currentResources.PE,
        26,
        'Canonical PE remains 26 after spend of 4',
      );
      assertEqual(fresh.instance.level, 1, 'Canonical level remains 1');
    },
  );

  // -------------------------------------------------------------------------
  // 9. Phase 2.3 — Default BattlefieldGrid Injection & Whole-Number 136 px Telemetry
  // -------------------------------------------------------------------------
  runTest(
    'Group 9 — Default BattlefieldGrid injection (9×15, highest 2 vs max 10, 136 px vertical scale, whole-number H0/H1/H2 labels)',
    () => {
      assertEqual(PIXELS_PER_HEIGHT_UNIT, 136, 'PIXELS_PER_HEIGHT_UNIT === 136');
      assertEqual(ELEVATION_STEP_PX, 136, 'ELEVATION_STEP_PX === 136');
      assertEqual(levelToTerrainHeight(0), 0, 'levelToTerrainHeight(0) === 0');
      assertEqual(levelToTerrainHeight(1), 1, 'levelToTerrainHeight(1) === 1');
      assertEqual(levelToTerrainHeight(2), 2, 'levelToTerrainHeight(2) === 2');
      assertEqual(formatTerrainHeight(0), '0', "formatTerrainHeight(0) === '0'");
      assertEqual(formatTerrainHeight(2), '2', "formatTerrainHeight(2) === '2'");
      assertEqual(formatTerrainHeight(10), '10', "formatTerrainHeight(10) === '10'");

      const engine = new IsoPreviewEngine();
      const grid = engine.getBattlefieldGrid();
      assertEqual(grid.cols, 9, 'Default BattlefieldGrid cols === 9');
      assertEqual(grid.rows, 15, 'Default BattlefieldGrid rows === 15');
      assertEqual(
        grid.getHighestTileElevation(),
        2,
        'Default BattlefieldGrid highest tile elevation === 2',
      );
      assertEqual(
        grid.maxElevation,
        10,
        'Default BattlefieldGrid maxElevation === 10',
      );

      const tel = engine.getTelemetry();
      assertEqual(tel.col, 5, 'Veyrath starts at col 5');
      assertEqual(tel.row, 4, 'Veyrath starts at row 4');
      assertEqual(tel.elevation, 0, 'Start elevation === 0');
      assertEqual(tel.terrainHeight, 0, 'Start terrainHeight === 0');
      assertEqual(tel.terrainHeightLabel, '0', "Start terrainHeightLabel === '0'");
      assertEqual(tel.elevationStepPx, 136, 'Telemetry elevationStepPx === 136');
      assertEqual(
        tel.pixelsPerHeightUnit,
        136,
        'Telemetry pixelsPerHeightUnit === 136',
      );
      assertEqual(
        tel.battlefieldHighestElevation,
        2,
        'Telemetry battlefieldHighestElevation === 2',
      );
      assertEqual(
        tel.battlefieldMaxElevation,
        10,
        'Telemetry battlefieldMaxElevation === 10',
      );

      // Verify terrain picker reports whole-number elevation & elevationLabel
      const h1Pt = engine.gridToScreen(5, 5, engine.getTileElevation(5, 5));
      const h1Hit = engine.pickBattlefieldAt(h1Pt.x, h1Pt.y);
      assert(h1Hit !== null && h1Hit.kind === 'floor', 'Picked H1 tile (5, 5)');
      if (h1Hit && h1Hit.kind === 'floor') {
        assertEqual(h1Hit.elevation, 1, 'Picked tile elevation === 1');
        assertEqual(h1Hit.elevationLabel, '1', "Picked tile elevationLabel === '1'");
      }

      // Out-of-bounds initialUnitCoord must throw RangeError
      assertThrows(
        () =>
          new IsoPreviewEngine({
            initialUnitCoord: {col: 99, row: 0},
          }),
        'Out-of-bounds initialUnitCoord throws RangeError',
      );
    },
  );

  // -------------------------------------------------------------------------
  // 10. Phase 2.3 — Custom Tall BattlefieldGrid Injection (Highest 6 vs Max 10, Weighted Costs & Obstacles)
  // -------------------------------------------------------------------------
  runTest(
    'Group 10 — Custom tall BattlefieldGrid (highest 6 vs max 10) respects moveCost=2, impassable tiles & obstacles',
    () => {
      const tiles: BattlefieldTileInput[][] = [];
      for (let r = 0; r < 6; r += 1) {
        const rowTiles: BattlefieldTileInput[] = [];
        for (let c = 0; c < 6; c += 1) {
          rowTiles.push({elevation: 0, terrainId: 'cavern_floor', passable: true, moveCost: 1});
        }
        tiles.push(rowTiles);
      }
      // Tall peak column at (5, 0) reaching elevation 6 (distinct from maxElevation 10)
      tiles[0][5] = {elevation: 6, terrainId: 'damp_cavern_floor', passable: true, moveCost: 1};
      // Impassable tile directly East of start (2, 2) -> (3, 2)
      tiles[2][3] = {elevation: 0, terrainId: 'cavern_floor', passable: false, moveCost: 1};
      // Movement-blocking obstacle directly South of start (2, 2) -> (2, 3)
      tiles[3][2] = {
        elevation: 0,
        terrainId: 'cavern_floor',
        passable: true,
        moveCost: 1,
        obstacle: {
          id: 'basalt_pillar',
          blocksMovement: true,
          blocksLineOfSight: true,
          height: 2,
        },
      };
      // Heavy terrain row heading West: (1, 2) and (0, 2) have moveCost 2
      tiles[2][1] = {elevation: 0, terrainId: 'damp_cavern_floor', passable: true, moveCost: 2};
      tiles[2][0] = {elevation: 0, terrainId: 'damp_cavern_floor', passable: true, moveCost: 2};
      // Also make (1, 1) and (0, 1) heavy cost 2 so detouring North doesn't undercut West cost
      tiles[1][1] = {elevation: 0, terrainId: 'damp_cavern_floor', passable: true, moveCost: 2};
      tiles[1][0] = {elevation: 0, terrainId: 'damp_cavern_floor', passable: true, moveCost: 2};
      tiles[3][1] = {elevation: 0, terrainId: 'damp_cavern_floor', passable: true, moveCost: 2};
      tiles[3][0] = {elevation: 0, terrainId: 'damp_cavern_floor', passable: true, moveCost: 2};

      const customGrid = createBattlefieldGrid({
        cols: 6,
        rows: 6,
        maxElevation: 10,
        tiles,
      });

      const engine = new IsoPreviewEngine({
        battlefieldGrid: customGrid,
        initialUnitCoord: {col: 2, row: 2},
      });

      const tel = engine.getTelemetry();
      assertEqual(
        tel.battlefieldHighestElevation,
        6,
        'Telemetry distinguishes actual highest tile elevation (6)',
      );
      assertEqual(
        tel.battlefieldMaxElevation,
        10,
        'Telemetry preserves grid maxElevation cap (10)',
      );

      selectAndSettleVeyrath(engine);
      engine.enterMoveMode();
      const reach = engine.getActiveReachability();
      assert(reach !== null, 'activeReachability populated on enterMoveMode()');

      assert(!reach!.isReachable(3, 2), 'Impassable tile (3, 2) is NOT reachable');
      assert(
        !reach!.isReachable(2, 3),
        'Movement-blocking obstacle tile (2, 3) is NOT reachable',
      );
      assertEqual(
        reach!.getCost(1, 2),
        2,
        'Weighted tile (1, 2) costs 2 movement points',
      );
      assertEqual(
        reach!.getCost(0, 2),
        4,
        'Two consecutive moveCost=2 tiles reach (0, 2) at exact budget 4',
      );
      assert(
        !reach!.isReachable(0, 1),
        'Third moveCost=2 step (cost 6 > Move 4) is NOT reachable',
      );
    },
  );

  // -------------------------------------------------------------------------
  // 11. Phase 2.3 — Live Height = 1 Elevation Gating & Mid-Selection Height Buff Sync
  // -------------------------------------------------------------------------
  runTest(
    'Group 11 — Height=1 blocks sheer H0↔H2 while allowing H0→H1→H2 ramp; live height buff unlocks H0↔H2 mid-selection',
    () => {
      // 5×3 arena:
      // row 0: [0, 1, 2, 2, 2]  (ramp from (1,1) H0 -> (1,0) H1 -> (2,0) H2 -> (2,1) H2)
      // row 1: [0, 0, 2, 2, 2]  (sheer H0 <-> H2 between (1,1) and (2,1))
      // row 2: [0, 0, 0, 0, 0]  with isolated sheer H2 monolith at (0, 2) surrounded by H0
      const elevRows = [
        [0, 1, 2, 2, 2],
        [0, 0, 2, 2, 2],
        [2, 0, 0, 0, 0],
      ];
      const tiles: BattlefieldTileInput[][] = elevRows.map((row) =>
        row.map((elevation) => ({
          elevation,
          terrainId: 'cavern_floor',
          passable: true,
          moveCost: 1,
        })),
      );
      const grid = createBattlefieldGrid({
        cols: 5,
        rows: 3,
        maxElevation: 10,
        tiles,
      });

      const engine = new IsoPreviewEngine({
        battlefieldGrid: grid,
        initialUnitCoord: {col: 1, row: 1},
      });

      selectAndSettleVeyrath(engine);
      engine.enterMoveMode();
      const reachH1 = engine.getActiveReachability()!;
      assertEqual(
        engine.getActiveUnitState()!.resolved.height,
        1,
        'Veyrath default resolved height === 1',
      );

      // Isolated sheer H2 tile (0, 2) has only H0 neighbors -> unreachable at Height = 1
      assert(
        !reachH1.isReachable(0, 2),
        'Isolated sheer H0->H2 tile (0, 2) is NOT reachable at Height = 1',
      );
      // Adjacent (2, 1) is H2: direct step (1,1)->(2,1) is sheer Δ2 (blocked),
      // so path MUST climb the ramp (1,1) H0 -> (1,0) H1 -> (2,0) H2 -> (2,1) H2 (cost 3)
      assert(reachH1.isReachable(2, 1), '(2, 1) IS reachable via H0->H1->H2 ramp');
      assertEqual(
        reachH1.getCost(2, 1),
        3,
        'Path to (2, 1) detours over H1 ramp with cost 3 (not direct cost 1)',
      );
      const rampPath = reachH1.findPath({col: 2, row: 1})!;
      assertEqual(rampPath.length, 4, 'Ramp path has 4 coordinates');
      assertEqual(rampPath[1].col, 1, 'Ramp step 1 col === 1');
      assertEqual(rampPath[1].row, 0, 'Ramp step 1 row === 0 (H1)');

      // Dynamically buff 'height' by +1 (1 -> 2) while STILL in 'move_select'
      engine.updateUnitInstance('veyrath', (u) => ({
        ...u,
        temporaryModifiers: [
          {
            id: 'levitation_surge',
            source: 'psionic_lift',
            category: 'temporary',
            target: 'height',
            mode: 'flat',
            value: 1,
          },
        ],
      }));

      assertEqual(
        engine.getActiveUnitState()!.resolved.height,
        2,
        'Resolved height updated to 2',
      );
      const reachH2 = engine.getActiveReachability()!;
      assert(
        reachH2.isReachable(0, 2),
        'Isolated sheer H2 tile (0, 2) becomes reachable immediately at Height = 2',
      );
      assertEqual(
        reachH2.getCost(2, 1),
        1,
        'Direct sheer H0->H2 step to (2, 1) unlocks with cost 1 at Height = 2',
      );
    },
  );

  // -------------------------------------------------------------------------
  // 12. Phase 2.3 — Hover previewPath Consistency & Committed Execution Route
  // -------------------------------------------------------------------------
  runTest(
    'Group 12 — Hover previewPath matches ReachabilityMap.findPath(), clears on unreachable hover, and commits exact route',
    () => {
      const engine = new IsoPreviewEngine();
      selectAndSettleVeyrath(engine);
      engine.enterMoveMode();

      const reach = engine.getActiveReachability()!;
      const target: GridCoord = {col: 5, row: 8};
      assert(reach.isReachable(target.col, target.row), '(5, 8) is reachable');
      const expectedPath = reach.findPath(target)!;

      // Hover reachable tile (5, 8)
      const targetPt = engine.gridToScreen(
        target.col,
        target.row,
        engine.getTileElevation(target.col, target.row),
      );
      engine.setHoveredScreenPos(targetPt.x, targetPt.y);
      const preview = engine.getPreviewPath();
      assertEqual(
        preview.length,
        expectedPath.length,
        'Hover previewPath length matches ReachabilityMap.findPath()',
      );
      for (let i = 0; i < expectedPath.length; i += 1) {
        assertEqual(preview[i].col, expectedPath[i].col, `previewPath[${i}].col matches`);
        assertEqual(preview[i].row, expectedPath[i].row, `previewPath[${i}].row matches`);
      }

      // Hover unreachable tile (5, 9) -> previewPath clears cleanly
      const unreachablePt = engine.gridToScreen(
        5,
        9,
        engine.getTileElevation(5, 9),
      );
      engine.setHoveredScreenPos(unreachablePt.x, unreachablePt.y);
      assertEqual(
        engine.getPreviewPath().length,
        0,
        'Hovering unreachable tile clears previewPath',
      );

      // Re-hover & commit immediate movement on first tap
      engine.setHoveredScreenPos(targetPt.x, targetPt.y);
      engine.handleCanvasTap(targetPt.x, targetPt.y, false);
      assertEqual(engine.getInteractionMode(), 'moving', 'Commits directly to moving');
      assertEqual(
        engine.getActiveReachability(),
        null,
        'activeReachability cleared on move commit',
      );
      assertEqual(
        engine.getPreviewPath().length,
        0,
        'previewPath cleared on move commit',
      );

      // Step motion until arrival and verify every visited tile matches expectedPath
      const visited: GridCoord[] = [{col: 5, row: 4}];
      for (let i = 0; i < 600; i += 1) {
        engine.update(0.01);
        const tel = engine.getTelemetry();
        const last = visited[visited.length - 1];
        if (tel.col !== last.col || tel.row !== last.row) {
          visited.push({col: tel.col, row: tel.row});
        }
        if (tel.phase === 'IDLE') break;
      }
      assertEqual(engine.getTelemetry().phase, 'IDLE', 'Reached destination cleanly');
      assertEqual(
        visited.length,
        expectedPath.length,
        'Executed route visited exact number of waypoints',
      );
      for (let i = 0; i < expectedPath.length; i += 1) {
        assertEqual(visited[i].col, expectedPath[i].col, `Visited[${i}].col matches`);
        assertEqual(visited[i].row, expectedPath[i].row, `Visited[${i}].row matches`);
      }
    },
  );

  // -------------------------------------------------------------------------
  // 13. Phase 2.3 — Vertical Step Duration Multiplier (Applied Once Without Double-Scaling)
  // -------------------------------------------------------------------------
  runTest(
    'Group 13 — Vertical step duration scales once by 1.0 + min(curElevDiff, 4) * 0.18 (Δ0..Δ5)',
    () => {
      const baseDur = Math.max(0.15, getConfig('tileWalkDuration'));
      const testDeltas = [0, 1, 2, 3, 4, 5];

      for (const diff of testDeltas) {
        const tiles: BattlefieldTileInput[][] = [
          [
            {elevation: 0, terrainId: 'cavern_floor', passable: true, moveCost: 1},
            {elevation: diff, terrainId: 'cavern_floor', passable: true, moveCost: 1},
          ],
        ];
        const grid = createBattlefieldGrid({
          cols: 2,
          rows: 1,
          maxElevation: 10,
          tiles,
        });
        const engine = new IsoPreviewEngine({
          battlefieldGrid: grid,
          initialUnitCoord: {col: 0, row: 0},
        });
        engine.updateUnitInstance('veyrath', (u) => ({
          ...u,
          permanentModifiers: [
            {
              id: 'high_step',
              source: 'test',
              category: 'permanent',
              target: 'height',
              mode: 'flat',
              value: 6,
            },
          ],
        }));

        selectAndSettleVeyrath(engine);
        engine.enterMoveMode();
        const destPt = engine.gridToScreen(1, 0, diff);
        engine.handleCanvasTap(destPt.x, destPt.y, false);
        assertEqual(
          engine.getInteractionMode(),
          'moving',
          `Starts moving for Δ${diff}`,
        );

        const dt = 0.002;
        let elapsed = 0;
        for (let step = 0; step < 1000; step += 1) {
          engine.update(dt);
          elapsed += dt;
          if (engine.getTelemetry().phase === 'IDLE') break;
        }
        const expectedDur = baseDur * (1.0 + Math.min(diff, 4) * 0.18);
        assert(
          Math.abs(elapsed - expectedDur) <= 0.005,
          `Δ${diff} duration ${elapsed.toFixed(4)}s matches single-scaled expected ${expectedDur.toFixed(4)}s`,
        );
      }
    },
  );

  // -------------------------------------------------------------------------
  // 14. Phase 2.3 — Foreground Cliff Occlusion in hitTestVeyrath Across All 4 Rotations
  // -------------------------------------------------------------------------
  runTest(
    'Group 14 — Foreground cliff occlusion blocks click-through in hitTestVeyrath across all 4 rotations while visible head remains clickable',
    () => {
      // 5×5 arena: Veyrath at center (2, 2) H0, flanked by H2 plateaus at all 4 cardinal
      // neighbors so EVERY camera orientation (0°, 90°, 180°, 270°) places two H2 cliffs
      // directly in front of Veyrath's lower body while his head peeks above the rim.
      const tiles: BattlefieldTileInput[][] = [];
      for (let r = 0; r < 5; r += 1) {
        const rowTiles: BattlefieldTileInput[] = [];
        for (let c = 0; c < 5; c += 1) {
          const isCardinalNeighbor =
            (c === 2 && (r === 1 || r === 3)) ||
            (r === 2 && (c === 1 || c === 3));
          rowTiles.push({
            elevation: isCardinalNeighbor ? 2 : 0,
            terrainId: 'cavern_floor',
            passable: true,
            moveCost: 1,
          });
        }
        tiles.push(rowTiles);
      }
      const grid = createBattlefieldGrid({
        cols: 5,
        rows: 5,
        maxElevation: 10,
        tiles,
      });
      const engine = new IsoPreviewEngine({
        battlefieldGrid: grid,
        initialUnitCoord: {col: 2, row: 2},
      });

      const rotations: readonly CameraRotationStep[] = [0, 1, 2, 3];
      for (const rot of rotations) {
        engine.setCameraRotationStep(rot);
        // Settle 350ms orbit transition completely
        for (let i = 0; i < 20; i += 1) {
          engine.update(0.05);
        }
        assertEqual(
          engine.getCameraRotationStep(),
          rot,
          `Camera settled at rotation step ${rot}`,
        );

        const bounds = engine.getVeyrathScreenBounds();
        // Lower-body point (40px above foot): lies inside sprite box AND behind foreground H2 cliff
        const occludedX = bounds.footX;
        const occludedY = bounds.footY - 40;
        const frontHit = engine.pickBattlefieldAt(occludedX, occludedY, 1.0);
        assert(
          frontHit !== null &&
            !(frontHit.col === 2 && frontHit.row === 2),
          `Rotation ${rot * 90}°: foreground terrain covers lower body at (${Math.round(occludedX)}, ${Math.round(occludedY)})`,
        );
        assertEqual(
          engine.hitTestVeyrath(occludedX, occludedY, false),
          false,
          `Rotation ${rot * 90}°: clicking foreground cliff over lower body does NOT click through to Veyrath`,
        );

        // Unoccluded head/shoulders point near top of sprite silhouette: MUST hit Veyrath
        const headX = bounds.footX;
        const headY = bounds.spriteTop + 18;
        assertEqual(
          engine.hitTestVeyrath(headX, headY, false),
          true,
          `Rotation ${rot * 90}°: clicking unoccluded upper head/shoulders hits Veyrath`,
        );
      }
    },
  );

  // -------------------------------------------------------------------------
  // 15. Phase 2.3 — resetBattlefield() Clears Move Reachability/Preview & Restores State
  // -------------------------------------------------------------------------
  runTest(
    'Group 15 — resetBattlefield() clears activeReachability & previewPath and restores (5, 4), H0, 63/63 HP, 30/30 PE',
    () => {
      const engine = new IsoPreviewEngine();
      selectAndSettleVeyrath(engine);
      engine.enterMoveMode();

      const stepPt = engine.gridToScreen(5, 5, engine.getTileElevation(5, 5));
      engine.setHoveredScreenPos(stepPt.x, stepPt.y);
      assert(
        engine.getActiveReachability() !== null,
        'activeReachability active before reset',
      );
      assert(
        engine.getPreviewPath().length > 1,
        'previewPath populated before reset',
      );

      // Commit move to (5, 5) H1, damage HP & spend PE, then re-enter move_select & hover
      engine.handleCanvasTap(stepPt.x, stepPt.y, false);
      for (let i = 0; i < 200; i += 1) {
        engine.update(0.01);
        if (engine.getTelemetry().phase === 'IDLE') break;
      }
      assertEqual(engine.getTelemetry().col, 5, 'Moved to col 5');
      assertEqual(engine.getTelemetry().row, 5, 'Moved to row 5');
      assertEqual(engine.getTelemetry().elevation, 1, 'Standing on H1');
      assertEqual(engine.getTelemetry().terrainHeightLabel, '1', "Label === '1'");

      engine.adjustUnitHp('veyrath', -20);
      engine.trySpendUnitResource('veyrath', 'PE', 12);
      selectAndSettleVeyrath(engine);
      engine.enterMoveMode();
      const nextPt = engine.gridToScreen(5, 6, engine.getTileElevation(5, 6));
      engine.setHoveredScreenPos(nextPt.x, nextPt.y);
      assert(engine.getActiveReachability() !== null, 'Reachability set before reset');
      assert(engine.getPreviewPath().length > 1, 'Preview path set before reset');

      engine.resetBattlefield();

      assertEqual(
        engine.getActiveReachability(),
        null,
        'resetBattlefield() clears activeReachability',
      );
      assertEqual(
        engine.getPreviewPath().length,
        0,
        'resetBattlefield() clears previewPath',
      );
      const tel = engine.getTelemetry();
      assertEqual(tel.col, 5, 'Restored col === 5');
      assertEqual(tel.row, 4, 'Restored row === 4');
      assertEqual(tel.elevation, 0, 'Restored elevation === 0');
      assertEqual(tel.terrainHeightLabel, '0', "Restored terrainHeightLabel === '0'");
      const unit = engine.getActiveUnitState()!;
      assertEqual(unit.vitals.currentHp, 63, 'Restored HP === 63');
      assertEqual(unit.resolved.maxHp, 63, 'Restored maxHp === 63');
      assertEqual(unit.vitals.currentResources.PE, 30, 'Restored PE === 30');
      assertEqual(unit.resolved.maxResources.PE, 30, 'Restored maxPE === 30');
    },
  );

  console.log(
    `\nAll ${passed} Cortex Spire Stage 1 + Stage 2 Phase 2.3 live preview engine & HUD integration verification groups passed.`,
  );
  return passed;
}

runAllIntegrationVerifications();
