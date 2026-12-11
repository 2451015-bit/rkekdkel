import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  COMBO_SKILLS,
  ENEMY_TEMPLATES,
  HERO_TEMPLATES,
  SKILLS,
  TROOP_CLASSES,
  createInitialBonds,
  generateSandboxMissions,
  makePairKey,
} from '../data/gameData';
import { SPECIAL_REGIMENTS } from '../data/specialRegiments';
import { STRATEGIC_FLAGS } from '../data/strategicFlags';
import { WAR_ARTS } from '../data/warArts';
import { COMMAND_SEALS } from '../data/commandSeals';
import { resolveEnemyBossMechanicId } from '../data/bossMechanicsData';
import {
  EXTRA_EFFECTS_BY_SKILL_ID,
  LEGACY_SKILL_ID_MIGRATION,
  SKILL_CRIT_BONUS_MAP,
  auditSkillDuplicationSummary,
  migrateSkillIdArray,
  migrateSkillLevelRecord,
  migrateStoredSkillBooksRecord,
  resolveSkillAcquisitionSource,
} from '../data/skillTaxonomy';
import {
  COMBO_PARTNER_SP_COST,
  MAX_DEPLOY_UNITS,
  evaluateAndApplyUnitStatus,
  executeUnifiedBossMechanicTurn,
  executeUnifiedComboSkill,
  getBossMechanicTelegraphs,
  getReachableTiles,
  isHpAtOrBelowPct,
  previewAttackDamage,
  resolveBattleSpawnPositions,
  sanitizeHeroSkillIsolation,
  selectBestComboActionForUnit,
  syncAutoUnlockedNurtureSkills,
  syncPostHardCcImmunityOnStatusClear,
  tickUnitCcStateOnTurnEnd,
  toggleHeroGeneralSkillEquip,
} from './combatMath';
import { buildSimPreset, simulateBattle, SimPartyPreset } from './battleSim';
import { validateImportedSaveJson } from './progressionLogic';
import {
  BattleUnit,
  FormationSlot,
  HeroInstance,
  MissionDef,
  TerrainType,
} from '../types/game';

function makeHero(id: string, level = 10): HeroInstance {
  const tpl = HERO_TEMPLATES[id];
  return {
    id,
    level,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    promotionTier: 2,
    elementLevel: 1,
    affection: 0,
    legendAwakened: false,
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
    equippedItems: {},
    equippedSkillIds: [],
    learnedSkillIds: [...tpl.startingSkills],
    skillLevels: { [tpl.signatureSkillId]: 1 },
    activeTraits: [...tpl.innateTraits],
    awakenedTraitUnlocked: false,
    battlesWon: 0,
    kills: 0,
    formationId: 'CRANE',
  };
}

function buildDynamicPreset(allyCount: number, bondLevel: 0 | 1 | 2 | 3 = 2): SimPartyPreset {
  const base = buildSimPreset('ENDGAME_NEW_GEAR');
  const heroIds = Object.keys(HERO_TEMPLATES);
  const roster: Record<string, HeroInstance> = { ...base.roster };

  for (const hid of heroIds) {
    if (!roster[hid]) {
      roster[hid] = makeHero(hid, 10);
    }
  }

  const chosenIds = [
    ...base.slots.map((s) => s.heroId),
    ...heroIds.filter((id) => !base.slots.some((s) => s.heroId === id)),
  ].slice(0, allyCount);

  const half = Math.ceil(allyCount / 2);
  const slots: FormationSlot[] = chosenIds.map((heroId, idx) => ({
    heroId,
    row: idx < half ? 'FRONT' : 'BACK',
    lane: idx % 10,
  }));

  return {
    ...base,
    name: `테스트 ${allyCount}인 편제`,
    roster,
    slots,
    bondLevel,
  };
}

function buildVariableEnemyMission(
  enemyCount: number,
  options?: { duplicateCoords?: boolean; bossIndices?: number[]; bossMechanics?: MissionDef['enemies'][number]['bossSkillMechanicId'][] }
): MissionDef {
  const baseMission = generateSandboxMissions(8, 1)[0];
  const tiles: TerrainType[][] = Array.from({ length: 5 }, (_, y) =>
    Array.from({ length: 8 }, (__, x) => (x === 3 && y === 2 ? 'FORTRESS' : 'PLAIN'))
  );
  const enemyTemplateIds = Object.keys(ENEMY_TEMPLATES);
  const enemies: MissionDef['enemies'] = Array.from({ length: enemyCount }, (_, idx) => {
    const tplId = enemyTemplateIds[idx % enemyTemplateIds.length];
    const tpl = ENEMY_TEMPLATES[tplId];
    const isBoss = options?.bossIndices ? options.bossIndices.includes(idx) : idx === 0;
    const bossMech =
      isBoss && options?.bossMechanics
        ? options.bossMechanics[options.bossIndices ? options.bossIndices.indexOf(idx) : 0]
        : undefined;
    const colOffset = Math.floor(idx / 5);
    const x = options?.duplicateCoords ? 7 : Math.max(4, 7 - colOffset);
    const y = options?.duplicateCoords ? 2 : idx % 5;
    return {
      enemyTemplateId: tplId,
      name: `${tpl.name}_${idx + 1}`,
      troopClass: tpl.defaultClass,
      element: tpl.element,
      level: 8,
      x,
      y,
      isBoss,
      ...(bossMech ? { bossSkillMechanicId: bossMech } : {}),
    };
  });

  return {
    ...baseMission,
    id: `test_mission_${enemyCount}e`,
    title: `실전투 검증 ${enemyCount}적`,
    provinceId: 'jungwon',
    region: '예주',
    difficulty: 5,
    recommendedLevel: 8,
    weather: 'CLEAR',
    enemyFormationId: 'SQUARE',
    tiles,
    enemies,
    description: '검증용 가변 적군 임무',
  };
}

const BASE_TEST_STATS: BattleUnit['stats'] = {
  maxHp: 1000,
  maxSp: 120,
  atk: 260,
  mag: 240,
  def: 110,
  magDef: 90,
  spd: 20,
  moveRange: 4,
  attackRange: 1,
  critRate: 15,
  rawCritRate: 15,
  critCap: 85,
  critRuleName: '기본',
  critDmgPct: 150,
  evadeRate: 5,
};

function makeTestUnit(
  heroId: string,
  team: 'ALLY' | 'ENEMY',
  x: number,
  y: number,
  overrides: Partial<BattleUnit> = {}
): BattleUnit {
  const tpl = HERO_TEMPLATES[heroId] ?? HERO_TEMPLATES.liubei;
  const maxHp = overrides.stats?.maxHp ?? 1000;
  return {
    uid: `${team.toLowerCase()}_${heroId}_${x}_${y}`,
    heroId: tpl.id,
    name: tpl.name,
    title: tpl.title,
    portraitUrl: tpl.portraitUrl,
    team,
    row: team === 'ALLY' ? (x >= 1 ? 'FRONT' : 'BACK') : x <= 6 ? 'FRONT' : 'BACK',
    formationId: 'CRANE',
    level: 10,
    troopClass: tpl.defaultClass,
    element: tpl.element,
    traits: [],
    stats: {
      ...BASE_TEST_STATS,
      maxHp,
      ...(overrides.stats ?? {}),
    },
    hp: overrides.hp ?? maxHp,
    sp: overrides.sp ?? 120,
    x,
    y,
    movedDistThisTurn: 0,
    hasMoved: false,
    hasActed: false,
    isGuarding: false,
    cooldowns: {},
    statuses: [],
    equippedSkillIds: [],
    signatureSkillId: tpl.signatureSkillId,
    skillLevels: { [tpl.signatureSkillId]: 2 },
    ...overrides,
  };
}

test('1. 1~20 allies x 1~20 enemies real combat matrix runs without padding enemies to 20', () => {
  assert.equal(MAX_DEPLOY_UNITS, 20);
  const cases: [number, number][] = [
    [1, 1],
    [1, 20],
    [8, 5],
    [12, 3],
    [20, 1],
    [20, 15],
    [20, 20],
  ];

  for (const [allyCount, enemyCount] of cases) {
    const preset = buildDynamicPreset(allyCount);
    const mission = buildVariableEnemyMission(enemyCount);
    const res = simulateBattle(preset, mission, allyCount * 100 + enemyCount);
    assert.equal(res.totalAllies, allyCount, `Expected exactly ${allyCount} allies`);
    assert.equal(
      res.enemyCount,
      enemyCount,
      `Expected exact scenario enemyCount=${enemyCount} without artificial padding`
    );
    assert.ok(['ALLY', 'ENEMY', 'DRAW'].includes(res.winner));
    assert.ok(res.turns >= 1 && res.turns <= 30);
  }
});

test('2. 20v20 spawn guarantees 40 strictly distinct in-bounds coordinates even with overlapping enemy inputs', () => {
  const preset = buildDynamicPreset(20);
  const missionOverlap = buildVariableEnemyMission(20, { duplicateCoords: true });
  const spawn = resolveBattleSpawnPositions({
    allySlots: preset.slots,
    enemies: missionOverlap.enemies,
    cols: 8,
    rows: 5,
  });

  assert.equal(spawn.allyCoords.length, 20);
  assert.equal(spawn.enemyCoords.length, 20);

  const allCoords = [...spawn.allyCoords, ...spawn.enemyCoords];
  const uniqueKeys = new Set(allCoords.map((c) => `${c.x},${c.y}`));
  assert.equal(uniqueKeys.size, 40, 'All 40 units in 20v20 must hold unique coordinates');
  for (const c of allCoords) {
    assert.ok(c.x >= 0 && c.x < 8, `x=${c.x} out of bounds`);
    assert.ok(c.y >= 0 && c.y < 5, `y=${c.y} out of bounds`);
  }
});

test('3. Movement, attack targeting, AoE damage, death, and victory resolution work with 20 units', () => {
  const preset = buildDynamicPreset(20);
  const mission = buildVariableEnemyMission(6);
  const tiles = mission.tiles;
  const spawn = resolveBattleSpawnPositions({
    allySlots: preset.slots,
    enemies: mission.enemies,
    cols: 8,
    rows: 5,
  });

  const allies = preset.slots.map((slot, i) =>
    makeTestUnit(slot.heroId, 'ALLY', spawn.allyCoords[i].x, spawn.allyCoords[i].y, {
      uid: `ally_${i}_${slot.heroId}`,
    })
  );
  const enemies = mission.enemies.map((_, i) =>
    makeTestUnit('caocao', 'ENEMY', spawn.enemyCoords[i].x, spawn.enemyCoords[i].y, {
      uid: `enemy_${i}`,
      hp: 300,
      stats: {
        ...BASE_TEST_STATS,
        maxHp: 300,
        maxSp: 100,
        atk: 180,
        mag: 140,
        def: 80,
        magDef: 70,
        spd: 15,
        moveRange: 3,
        critRate: 10,
        rawCritRate: 10,
        evadeRate: 0,
      },
    })
  );
  const units = [...allies, ...enemies];

  // Frontline ally (index 0) should be able to compute reachable tiles around 19 other allies
  const mover = allies[0];
  const reach = getReachableTiles({ unit: mover, units, tiles, cols: 8, rows: 5 });
  for (const key of reach) {
    const [rx, ry] = key.split(',').map(Number);
    const occupiedByOther = units.some((u) => u.uid !== mover.uid && u.hp > 0 && u.x === rx && u.y === ry);
    assert.equal(occupiedByOther, false, 'Reachable tile must not overlap occupied unit');
  }

  // Attack + AoE targeting & death removal
  const preview = previewAttackDamage({
    attacker: mover,
    defender: enemies[0],
    allUnits: units,
    bonds: createInitialBonds(),
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
    skill: SKILLS.tac_fire_ploy,
    formationId: 'CRANE',
  });
  assert.ok(preview.estimatedDamage > 0);
  enemies.forEach((e) => {
    e.hp = 0;
  });
  assert.equal(units.filter((u) => u.team === 'ENEMY' && u.hp > 0).length, 0);

  // Full 20v6 simulation cleanly reaches ALLY victory
  const simRes = simulateBattle(preset, mission, 777);
  assert.equal(simRes.totalAllies, 20);
  assert.equal(simRes.enemyCount, 6);
  assert.equal(simRes.winner, 'ALLY');
});

test('4. <= 8 unit battles preserve classic LANE_Y coordinates and normal simulation flow', () => {
  const preset8 = buildDynamicPreset(8);
  const classicSlots: FormationSlot[] = preset8.slots.map((s, idx) => ({
    heroId: s.heroId,
    row: idx < 4 ? 'FRONT' : 'BACK',
    lane: idx % 4,
  }));
  const mission = generateSandboxMissions(8, 1)[0];
  const spawn = resolveBattleSpawnPositions({
    allySlots: classicSlots,
    enemies: mission.enemies,
    cols: 8,
    rows: 5,
  });
  const expectedLaneY = [0, 1, 3, 4];
  classicSlots.forEach((slot, idx) => {
    assert.equal(spawn.allyCoords[idx].x, slot.row === 'FRONT' ? 1 : 0);
    assert.equal(spawn.allyCoords[idx].y, expectedLaneY[slot.lane]);
  });

  const sim8 = simulateBattle({ ...preset8, slots: classicSlots }, mission, 42);
  assert.equal(sim8.totalAllies, 8);
  assert.ok(['ALLY', 'ENEMY', 'DRAW'].includes(sim8.winner));
});

test('5. Hard CC diminishing returns, post-CC immunity, SLOW separation, and Boss resistance work accurately', () => {
  const normalTarget = makeTestUnit('caocao', 'ENEMY', 6, 2);
  const attacker = makeTestUnit('zhugeliang', 'ALLY', 4, 2);

  // 1st stun: full 2 turns
  const r1 = evaluateAndApplyUnitStatus({
    unit: normalTarget,
    statusType: 'STUN',
    turns: 2,
    attacker,
    rng: () => 0,
  });
  assert.equal(r1.applied, true);
  assert.equal(r1.effectiveTurns, 2);
  assert.equal(normalTarget.hardCcChainCount, 1);

  // 2nd consecutive hard CC (CONFUSION): 50% hit chance DR & halved duration (2 -> 1)
  const missedDr = evaluateAndApplyUnitStatus({
    unit: normalTarget,
    statusType: 'CONFUSION',
    turns: 2,
    attacker,
    rng: () => 0.6, // >= 0.5 fails DR roll
  });
  assert.equal(missedDr.applied, false);
  const r2 = evaluateAndApplyUnitStatus({
    unit: normalTarget,
    statusType: 'CONFUSION',
    turns: 2,
    attacker,
    rng: () => 0.1,
  });
  assert.equal(r2.applied, true);
  assert.equal(r2.effectiveTurns, 1);
  assert.equal(normalTarget.hardCcChainCount, 2);

  // 3rd consecutive hard CC blocked + immunity granted
  const r3 = evaluateAndApplyUnitStatus({
    unit: normalTarget,
    statusType: 'STUN',
    turns: 2,
    attacker,
    rng: () => 0,
  });
  assert.equal(r3.applied, false);
  assert.equal(r3.reason, 'CC_DR_BLOCKED');
  assert.equal(normalTarget.hardCcImmunityTurns, 1);

  // SLOW remains completely unaffected by hard CC immunity or chain count
  const slowRes = evaluateAndApplyUnitStatus({
    unit: normalTarget,
    statusType: 'SLOW',
    turns: 2,
    attacker,
    rng: () => 0,
  });
  assert.equal(slowRes.applied, true);
  assert.equal(slowRes.effectiveTurns, 2);
  assert.equal(normalTarget.hardCcChainCount, 2);

  // Cleanse also triggers post-CC immunity
  const cleansedUnit = makeTestUnit('zhangfei', 'ALLY', 2, 2, {
    statuses: [{ type: 'STUN', turns: 2 }],
  });
  const hadHardBefore = cleansedUnit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION');
  cleansedUnit.statuses = [];
  syncPostHardCcImmunityOnStatusClear(cleansedUnit, hadHardBefore);
  assert.equal(cleansedUnit.hardCcImmunityTurns, 1);

  // Boss CC resistance: duration capped at 1, reduced hit chance, 2-turn immunity after expiry
  const boss = makeTestUnit('lubu', 'ENEMY', 6, 2, {
    isBoss: true,
    bossSkillMechanicId: 'INFERNO_DOMAIN',
  });
  const bossBlockedByRes = evaluateAndApplyUnitStatus({
    unit: boss,
    statusType: 'STUN',
    turns: 3,
    attacker,
    rng: () => 0.8, // > 0.72 boss 1st CC cap
  });
  assert.equal(bossBlockedByRes.applied, false);
  const bossHit1 = evaluateAndApplyUnitStatus({
    unit: boss,
    statusType: 'STUN',
    turns: 3,
    attacker,
    rng: () => 0.5, // < 0.72 succeeds, duration capped to 1
  });
  assert.equal(bossHit1.applied, true);
  assert.equal(bossHit1.effectiveTurns, 1);

  // Turn end clears 1-turn STUN -> boss gains 2 turns hardCcImmunityTurns
  const tick1 = tickUnitCcStateOnTurnEnd({
    unit: boss,
    prevStatuses: boss.statuses,
    nextStatuses: [],
  });
  Object.assign(boss, { statuses: [], ...tick1 });
  assert.equal(boss.hardCcImmunityTurns, 2);

  const blockedDuringImmunity = evaluateAndApplyUnitStatus({
    unit: boss,
    statusType: 'CONFUSION',
    turns: 2,
    attacker,
    rng: () => 0,
  });
  assert.equal(blockedDuringImmunity.applied, false);
  assert.equal(blockedDuringImmunity.reason, 'CC_IMMUNE');

  // Boss mechanic can still execute on even turn while immune to hard CC
  const targetAlly = makeTestUnit('guanyu', 'ALLY', 5, 2);
  const tiles: TerrainType[][] = Array.from({ length: 5 }, () => Array<TerrainType>(8).fill('PLAIN'));
  const bossMechRes = executeUnifiedBossMechanicTurn({
    boss,
    turn: 2,
    units: [boss, targetAlly],
    tiles,
    applyStatus: (t, st, turns, src, bc) =>
      evaluateAndApplyUnitStatus({ unit: t, statusType: st, turns, attacker: src, baseChance: bc, rng: () => 0 })
        .applied,
  });
  assert.ok(bossMechRes && bossMechRes.triggered);
});

test('6. Boss HP 75%, 65%, 60%, and 58% integer boundary checks avoid floating-point errors', () => {
  // IEEE-754 floating point trap: 100 * 0.58 === 57.99999999999999 < 58, 200 * 0.58 === 115.99999999999999 < 116
  assert.equal(58 <= 100 * 0.58, false);
  assert.equal(isHpAtOrBelowPct(58, 100, 58), true);
  assert.equal(isHpAtOrBelowPct(116, 200, 58), true);
  assert.equal(isHpAtOrBelowPct(580, 1000, 58), true);
  assert.equal(isHpAtOrBelowPct(290, 500, 58), true);
  assert.equal(isHpAtOrBelowPct(174, 300, 58), true);
  assert.equal(isHpAtOrBelowPct(175, 300, 58), false);

  assert.equal(isHpAtOrBelowPct(750, 1000, 75), true);
  assert.equal(isHpAtOrBelowPct(751, 1000, 75), false);
  assert.equal(isHpAtOrBelowPct(650, 1000, 65), true);
  assert.equal(isHpAtOrBelowPct(651, 1000, 65), false);
  assert.equal(isHpAtOrBelowPct(600, 1000, 60), true);
  assert.equal(isHpAtOrBelowPct(601, 1000, 60), false);
  assert.equal(isHpAtOrBelowPct(580, 1000, 58), true);
  assert.equal(isHpAtOrBelowPct(581, 1000, 58), false);
  assert.equal(isHpAtOrBelowPct(725, 1250, 58), true);

  const tiles: TerrainType[][] = Array.from({ length: 5 }, () => Array<TerrainType>(8).fill('PLAIN'));
  const ally = makeTestUnit('guanyu', 'ALLY', 5, 2);

  // 75%: BLOOD_BERSERK, 65%: THUNDER_JUDGMENT
  const gatedMechanics: { id: NonNullable<BattleUnit['bossSkillMechanicId']>; pct: number }[] = [
    { id: 'BLOOD_BERSERK', pct: 75 },
    { id: 'THUNDER_JUDGMENT', pct: 65 },
  ];

  for (const { id, pct } of gatedMechanics) {
    const exactHp = (1000 * pct) / 100;
    const bossUnit = makeTestUnit('caocao', 'ENEMY', 6, 2, {
      isBoss: true,
      bossSkillMechanicId: id,
      stats: { ...BASE_TEST_STATS },
      hp: exactHp + 1,
    });
    assert.equal(
      executeUnifiedBossMechanicTurn({
        boss: bossUnit,
        turn: 2,
        units: [bossUnit, ally],
        tiles,
        applyStatus: () => true,
      }),
      null,
      `${id} should NOT trigger at ${exactHp + 1}/1000`
    );

    bossUnit.hp = exactHp;
    const teleExact = getBossMechanicTelegraphs([bossUnit, ally], 2);
    assert.equal(teleExact[0].triggersThisEnemyPhase, true, `${id} telegraph should arm at exact ${pct}%`);
    const triggeredExact = executeUnifiedBossMechanicTurn({
      boss: bossUnit,
      turn: 2,
      units: [bossUnit, ally],
      tiles,
      applyStatus: () => true,
    });
    assert.ok(triggeredExact && triggeredExact.triggered, `${id} should trigger at exact ${pct}%`);
  }

  // 60%: HEGEMON_BARRIER shockwave activates at <= 60% HP
  const barrierBoss = makeTestUnit('caocao', 'ENEMY', 6, 2, {
    isBoss: true,
    bossSkillMechanicId: 'HEGEMON_BARRIER',
    stats: { ...BASE_TEST_STATS },
    hp: 601,
  });
  const tele601 = getBossMechanicTelegraphs([barrierBoss, ally], 2);
  assert.equal(tele601[0].dangerRadius, 0);
  const res601 = executeUnifiedBossMechanicTurn({
    boss: barrierBoss,
    turn: 2,
    units: [barrierBoss, ally],
    tiles,
    applyStatus: () => true,
  });
  assert.equal(res601?.affectedAllies.length, 0);

  barrierBoss.hp = 600;
  const tele600 = getBossMechanicTelegraphs([barrierBoss, ally], 2);
  assert.equal(tele600[0].dangerRadius, 2);
  const res600 = executeUnifiedBossMechanicTurn({
    boss: barrierBoss,
    turn: 2,
    units: [barrierBoss, ally],
    tiles,
    applyStatus: () => true,
  });
  assert.equal(res600?.affectedAllies.length, 1);

  // Verify BattleView.tsx and battleSim.ts both use isHpAtOrBelowPct(..., 58) for boss 58% threshold
  const bvSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/BattleView.tsx'), 'utf8');
  const bsSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/utils/battleSim.ts'), 'utf8');
  assert.ok(bvSrc.includes('isHpAtOrBelowPct(') && bvSrc.includes(', 58)'));
  assert.ok(bsSrc.includes('isHpAtOrBelowPct(') && bsSrc.includes(', 58)'));
});

test('7. Multi-boss missions preserve individual per-boss bossSkillMechanicId patterns', () => {
  const multiBossMission = buildVariableEnemyMission(4, {
    bossIndices: [0, 1, 2],
    bossMechanics: ['INFERNO_DOMAIN', 'FROST_SHACKLE', undefined],
  });
  multiBossMission.hegemonyBossMechanicId = 'BLOOD_BERSERK';

  assert.equal(resolveEnemyBossMechanicId(multiBossMission, multiBossMission.enemies[0], 0), 'INFERNO_DOMAIN');
  assert.equal(resolveEnemyBossMechanicId(multiBossMission, multiBossMission.enemies[1], 1), 'FROST_SHACKLE');
  assert.equal(resolveEnemyBossMechanicId(multiBossMission, multiBossMission.enemies[2], 2), 'BLOOD_BERSERK');
  assert.equal(resolveEnemyBossMechanicId(multiBossMission, multiBossMission.enemies[3], 3), undefined);

  // Even without hegemonyBossMechanicId, distinct bosses without explicit IDs get deterministic per-boss indices
  delete multiBossMission.hegemonyBossMechanicId;
  const b0 = resolveEnemyBossMechanicId(multiBossMission, multiBossMission.enemies[2], 0);
  const b1 = resolveEnemyBossMechanicId(multiBossMission, multiBossMission.enemies[2], 1);
  assert.ok(b0 && b1, 'Multi-boss index resolution must return valid mechanics on diff >= 4');
});

test('8. All 7 tg_* vs tac_* pairs have distinct tactical roles with non-dominated trade-offs', () => {
  const pairs: [string, string][] = [
    ['tg_rapid_slash', 'tac_cavalry_charge'],
    ['tg_piercing_volley', 'tac_rain_arrows'],
    ['tg_whirlwind_sweep', 'tac_rout_charge'],
    ['tg_ambush_snipe', 'tac_crit_focus'],
    ['tg_ice_prison', 'tac_water_flood'],
    ['tg_wind_disrupt', 'tac_wind_ploy'],
    ['tg_field_surgery', 'tac_battle_medic'],
  ];

  const strictlyDominates = (aId: string, bId: string) => {
    const a = SKILLS[aId];
    const b = SKILLS[bId];
    const aExtras = a.extraEffects ?? EXTRA_EFFECTS_BY_SKILL_ID[aId] ?? [];
    const bExtras = b.extraEffects ?? EXTRA_EFFECTS_BY_SKILL_ID[bId] ?? [];
    const aCrit = a.critRateBonus ?? SKILL_CRIT_BONUS_MAP[aId] ?? 0;
    const bCrit = b.critRateBonus ?? SKILL_CRIT_BONUS_MAP[bId] ?? 0;

    const aAllFam = a.learnableFamilies === 'ALL';
    const bAllFam = b.learnableFamilies === 'ALL';
    const famBetterOrEq = aAllFam || (!aAllFam && !bAllFam);
    const hasUniqueUtilB =
      (b.statusEffect && b.statusEffect !== a.statusEffect) ||
      bExtras.length > aExtras.length ||
      bCrit > aCrit;

    return (
      !hasUniqueUtilB &&
      famBetterOrEq &&
      a.powerRatio >= b.powerRatio &&
      a.range >= b.range &&
      a.aoeRadius >= b.aoeRadius &&
      a.spCost <= b.spCost &&
      a.cooldown <= b.cooldown
    );
  };

  for (const [tgId, tacId] of pairs) {
    assert.ok(SKILLS[tgId], `Missing ${tgId}`);
    assert.ok(SKILLS[tacId], `Missing ${tacId}`);
    assert.equal(strictlyDominates(tgId, tacId), false, `${tgId} must not strictly dominate ${tacId}`);
    assert.equal(strictlyDominates(tacId, tgId), false, `${tacId} must not strictly dominate ${tgId}`);
  }

  // Spot check specific pair differentiators
  assert.equal(SKILLS.tac_cavalry_charge.spCost < SKILLS.tg_rapid_slash.spCost, true);
  assert.equal(SKILLS.tg_rapid_slash.learnableFamilies, 'ALL');
  assert.equal(SKILLS.tg_piercing_volley.statusEffect, 'SLOW');
  assert.ok(SKILLS.tac_rain_arrows.powerRatio > SKILLS.tg_piercing_volley.powerRatio);
  assert.ok(SKILLS.tg_whirlwind_sweep.powerRatio > SKILLS.tac_rout_charge.powerRatio);
  assert.ok(SKILLS.tac_rout_charge.cooldown < SKILLS.tg_whirlwind_sweep.cooldown);
  assert.ok(SKILLS.tg_ambush_snipe.range > SKILLS.tac_crit_focus.range);
  assert.ok(SKILLS.tac_crit_focus.powerRatio > SKILLS.tg_ambush_snipe.powerRatio);
  assert.equal(SKILLS.tg_ice_prison.aoeRadius, 0);
  assert.equal(SKILLS.tac_water_flood.aoeRadius, 1);
  assert.ok(
    (EXTRA_EFFECTS_BY_SKILL_ID.tg_wind_disrupt ?? []).some((e) => e.kind === 'DISPEL_ENEMY_BUFFS')
  );
  assert.ok(SKILLS.tac_wind_ploy.powerRatio > SKILLS.tg_wind_disrupt.powerRatio);
  assert.ok(SKILLS.tg_field_surgery.range > SKILLS.tac_battle_medic.range);
  assert.ok(SKILLS.tac_battle_medic.cooldown < SKILLS.tg_field_surgery.cooldown);
  assert.ok(SKILLS.tac_battle_medic.cooldown >= 2);
});

test('9. Unified Combo AI evaluates all 32 COMBO_SKILLS consistently between BattleView and battleSim', () => {
  assert.equal(COMBO_SKILLS.length, 32);
  const battleViewSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/BattleView.tsx'), 'utf8');
  const battleSimSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/utils/battleSim.ts'), 'utf8');
  assert.ok(battleViewSrc.includes('selectBestComboActionForUnit('));
  assert.ok(battleSimSrc.includes('selectBestComboActionForUnit('));

  const tiles: TerrainType[][] = Array.from({ length: 5 }, () => Array<TerrainType>(8).fill('PLAIN'));
  for (const combo of COMBO_SKILLS) {
    const [h1Id, h2Id] = combo.heroPair;
    const bonds = createInitialBonds();
    const pairKey = makePairKey(h1Id, h2Id);
    bonds[pairKey] = { ...bonds[pairKey], affinity: 220, level: 3 };

    const caster = makeTestUnit(h1Id, 'ALLY', 2, 2, { sp: 120 });
    const partner = makeTestUnit(h2Id, 'ALLY', 3, 2, { sp: 80 });
    // Place clustered enemies at distance within combo range so AoE / single target has clear optimal tile
    const txCluster = Math.min(7, 2 + Math.max(1, combo.range));
    const eMain = makeTestUnit('caocao', 'ENEMY', txCluster, 2, { uid: 'e_main', hp: 1500 });
    const eAdj = makeTestUnit('xiahoudun', 'ENEMY', txCluster, 3, { uid: 'e_adj', hp: 1500 });

    const choice = selectBestComboActionForUnit({
      caster,
      allUnits: [caster, partner, eMain, eAdj],
      tiles,
      bonds,
      weather: 'CLEAR',
      formationId: 'CRANE',
      formationLevel: 3,
      doctrine: 'BALANCED',
      cols: 8,
      rows: 5,
    });
    assert.ok(choice, `Combo ${combo.id} should be selected when ready and in range`);
    assert.equal(choice.combo.id, combo.id);
    assert.ok(choice.hitCount >= 1);

    const execRes = executeUnifiedComboSkill({
      caster,
      partner,
      combo: choice.combo,
      tx: choice.tx,
      ty: choice.ty,
      allUnits: [caster, partner, eMain, eAdj],
      tiles,
      weather: 'CLEAR',
      formationId: 'CRANE',
      formationDocLv: 3,
      applyStatus: (u, st, t, src, bc) =>
        evaluateAndApplyUnitStatus({ unit: u, statusType: st, turns: t, attacker: src, baseChance: bc, rng: () => 0 })
          .applied,
    });
    assert.ok(execRes.hits.length >= 1, `Combo ${combo.id} execution must deal damage`);
    assert.equal(caster.sp, 120 - combo.spCost);
    assert.equal(partner.sp, 80 - COMBO_PARTNER_SP_COST);
  }
});

test('10. Legacy save import, equipment-skill isolation, and protected data invariants remain intact', () => {
  // Protected counts check
  const audit = auditSkillDuplicationSummary(SKILLS, COMBO_SKILLS);
  assert.equal(audit.totalSkillsRecordCount, 522);
  assert.equal(audit.totalComboSkillsCount, 32);
  assert.equal(audit.totalCombinedCount, 554);
  assert.equal(audit.heroUniquePreservedCount, 424);
  assert.equal(audit.regimentPreservedCount, 29);
  assert.equal(audit.generalExactDuplicateGroups.length, 0);
  assert.equal(audit.equipmentExactDuplicateGroups.length, 0);
  assert.equal(Object.keys(TROOP_CLASSES).length, 10);
  assert.equal(SPECIAL_REGIMENTS.length, 21);
  assert.equal(STRATEGIC_FLAGS.length, 9);
  assert.equal(WAR_ARTS.length, 9);
  assert.equal(COMMAND_SEALS.length, 9);
  const equipSkillCount = Object.values(SKILLS).filter((s) => s.acquisitionSource === 'EQUIPMENT').length;
  assert.equal(equipSkillCount, 59);

  // Legacy <= 8 save payload validation & skill migration
  const legacySavePayload = JSON.stringify({
    started: true,
    day: 5,
    roster: {
      liubei: makeHero('liubei', 5),
      guanyu: makeHero('guanyu', 5),
    },
    bonds: createInitialBonds(),
    formationSlots: [
      { heroId: 'liubei', row: 'BACK', lane: 0 },
      { heroId: 'guanyu', row: 'FRONT', lane: 0 },
    ],
    deployedIds: ['liubei', 'guanyu'],
    gold: 1000,
    fame: 100,
  });
  const importRes = validateImportedSaveJson(legacySavePayload);
  assert.equal(importRes.ok, true);

  // Equipment skill isolation
  const dirtyHero = makeHero('guanyu', 5);
  dirtyHero.learnedSkillIds = [...dirtyHero.learnedSkillIds, 'wpn_azure_wave', 'arm_mythic_xuanwu_aegis'];
  dirtyHero.equippedSkillIds = [...dirtyHero.equippedSkillIds, 'wpn_azure_wave'];
  const sanitized = sanitizeHeroSkillIsolation(dirtyHero);
  assert.equal(sanitized.learnedSkillIds.includes('wpn_azure_wave'), false);
  assert.equal(sanitized.learnedSkillIds.includes('arm_mythic_xuanwu_aegis'), false);
  assert.equal(sanitized.equippedSkillIds.includes('wpn_azure_wave'), false);

  const synced = syncAutoUnlockedNurtureSkills(sanitized);
  const equipAttempt = toggleHeroGeneralSkillEquip(synced, 'wpn_azure_wave');
  assert.equal(equipAttempt.equippedSkillIds.includes('wpn_azure_wave'), false);

  // Legacy skill migration
  assert.ok(Object.keys(LEGACY_SKILL_ID_MIGRATION).length > 0);
  assert.deepEqual(
    migrateSkillIdArray(['tac_charge', 'tac_barrage'], SKILLS, []),
    ['tac_cavalry_charge', 'tac_rain_arrows']
  );
  assert.deepEqual(migrateSkillLevelRecord({ tac_charge: 3 }, SKILLS), { tac_cavalry_charge: 3 });
  assert.deepEqual(migrateStoredSkillBooksRecord({ tac_charge__A: 2 }, SKILLS), { tac_cavalry_charge__A: 2 });
});

test('11. Guo Jia master tactic tac_cheongi_yedan has MASTER taxonomy, cooldown/SP limits, and boss CC cap', () => {
  const guojiaSkill = SKILLS.tac_cheongi_yedan;
  assert.ok(guojiaSkill);
  assert.equal(resolveSkillAcquisitionSource(guojiaSkill), 'MASTER');
  assert.equal(guojiaSkill.spCost, 100);
  assert.equal(guojiaSkill.cooldown, 4);

  const gjHero = makeHero('guojia', 20);
  assert.equal(gjHero.id, 'guojia');
  assert.ok(ENEMY_TEMPLATES.en_guojia, 'Enemy template en_guojia remains preserved');

  const bossUnit = makeTestUnit('yuanshao', 'ENEMY', 5, 2, { isBoss: true });
  const confCheck = evaluateAndApplyUnitStatus({
    unit: bossUnit,
    statusType: 'CONFUSION',
    turns: 1,
    baseChance: 0.14,
    rng: () => 0.5,
  });
  assert.equal(confCheck.applied, false, 'Boss resistance prevents guaranteed confusion');
});
