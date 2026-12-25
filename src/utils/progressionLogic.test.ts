import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ENEMY_TEMPLATES,
  HERO_TEMPLATES,
  WEATHER_INFO,
  generateSandboxMissions,
  pickBattleStartWeather,
  randomizeMissionTerrainOnEntry,
  rollNextTurnWeather,
} from '../data/gameData';
import {
  ACHIEVEMENT_DEFS,
  DAILY_QUEST_DEFS,
  MAX_DAILY_SWEEPS,
  MAX_TOWER_FLOORS,
  TOWER_FLOOR_SPECS,
  buildTowerFloorMission,
  formatRewardBundleLabel,
} from '../data/progressionData';
import {
  CITADEL_MILESTONES,
  IMPERIAL_EVENT_DEFS,
  PROVINCE_DEFS,
  STRATEGY_TECH_DEFS,
  WORLD_BOSS_DEFS,
  buildCitadelDefenseMission,
  buildProvinceSiegeMission,
  buildWorldBossMission,
} from '../data/strategyExpansionData';
import { getCastleGlobalBuffs, getStrategyDebuffMitigation } from './combatMath';
import { BuildingId, GameSaveState, HeroInstance } from '../types/game';
import {
  CITADEL_DISPATCH_DEFS,
  SPARRING_SCENARIOS,
  applyProgressionReward,
  applyResearchTech,
  autoAssignBestCitadelOfficers,
  buildQuickSweepOutcome,
  canResearchTech,
  canSweepMission,
  computeAchievementProgress,
  computeCitadelMilestoneProgress,
  createEmptyDailyQuestState,
  evaluateExpeditionMatchup,
  executeCitadelCivicAction,
  getCitadelDispatchRewards,
  getClaimableRewardsCount,
  getImperialRank,
  getMaxDailySweeps,
  getTotalDailyTribute,
  incrementDailyQuest,
  isProvinceAttackable,
  resolveCitadelDispatchesOnAdvanceDay,
  resolveImperialEventChoice,
  resolveProvinceDailyTurn,
  runSparringAnalysis,
  validateImportedSaveJson,
} from './progressionLogic';

const DEFAULT_BUILDINGS: Record<BuildingId, number> = {
  granary_mill: 1,
  iron_mine: 1,
  stone_quarry: 1,
  imperial_forge: 0,
  war_academy: 0,
  grand_citadel: 0,
  book_hall: 0,
  war_shrine: 0,
  cathedral: 0,
  windmill: 0,
  royal_stable: 0,
  apothecary_hall: 0,
  shadow_pavilion: 0,
  merchant_guild: 0,
};

function makeHero(id: string): HeroInstance {
  const tpl = HERO_TEMPLATES[id];
  return {
    id,
    level: 8,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 2, int: 0, ldr: 2, agi: 1 },
    promotionTier: 1,
    elementLevel: 2,
    affection: 15,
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

function makeTestSave(overrides: Partial<GameSaveState> = {}): GameSaveState {
  const liubei = makeHero('liubei');
  const guanyu = makeHero('guanyu');
  return {
    started: true,
    day: 3,
    canAdvanceDay: false,
    gold: 1000,
    fame: 100,
    wood: 100,
    iron: 100,
    stone: 100,
    refinementStones: 5,
    classManuals: 2,
    giftWine: 2,
    recruitTickets: 1,
    promotionSeals: 3,
    masterBooks: 0,
    warlordFactionTokens: 0,
    lastSupplyCheckDate: '2026-01-01',
    lastSupplyClaimDate: null,
    accumulatedSupplyDays: 1,
    heroMaterials: {},
    buildings: { ...DEFAULT_BUILDINGS },
    formationLevels: {
      CRANE: 1,
      FISH: 1,
      SQUARE: 1,
      CRESCENT: 1,
      ARROW: 1,
      SNAKE: 1,
      ANHANG: 1,
      PURSUIT: 1,
      BAGUA: 1,
      BAISHUI: 1,
      HEXAGRAM: 1,
      IRON_BUCKET: 1,
      HWARYONG: 1,
      SAMJAE: 1,
      TAEGEUK: 1,
    },
    roster: {
      liubei,
      guanyu,
    },
    deployedIds: ['liubei', 'guanyu'],
    formationId: 'CRANE',
    formationSlots: [
      { heroId: 'liubei', row: 'FRONT', lane: 0 },
      { heroId: 'guanyu', row: 'FRONT', lane: 1 },
    ],
    inventory: [],
    bonds: {},
    unlockedSkillBooks: [],
    droppedMilitaryBooks: { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 },
    soundMuted: false,
    missionsSeed: 42,
    ...overrides,
  };
}

test('All 50 TOWER_FLOOR_SPECS and buildTowerFloorMission(1..50) reference valid ENEMY_TEMPLATES and grid bounds', () => {
  assert.equal(TOWER_FLOOR_SPECS.length, MAX_TOWER_FLOORS);
  assert.equal(MAX_TOWER_FLOORS, 50);

  for (let floor = 1; floor <= MAX_TOWER_FLOORS; floor++) {
    const spec = TOWER_FLOOR_SPECS[floor - 1];
    assert.equal(spec.floor, floor);
    assert.ok(ENEMY_TEMPLATES[spec.bossId], `Floor ${floor} bossId ${spec.bossId} must exist`);
    for (const eid of spec.escortIds) {
      assert.ok(ENEMY_TEMPLATES[eid], `Floor ${floor} escortId ${eid} must exist`);
    }

    const mission = buildTowerFloorMission(floor);
    assert.equal(mission.id, `tower_floor_${floor}`);
    assert.equal(mission.towerFloor, floor);
    assert.equal(mission.tiles.length, 6);
    assert.ok(mission.tiles.every((row) => row.length === 14));
    assert.ok(mission.enemies.length >= 3);
    assert.ok(mission.enemies.some((e) => e.isBoss));

    for (const en of mission.enemies) {
      assert.ok(ENEMY_TEMPLATES[en.enemyTemplateId]);
      assert.ok(en.x >= 11 && en.x <= 13, `Floor ${floor} enemy x=${en.x} should spawn at far right`);
      assert.ok(en.y >= 0 && en.y <= 5, `Floor ${floor} enemy y=${en.y} out of bounds`);
    }

    const label = formatRewardBundleLabel(spec.firstClearReward);
    assert.ok(label.length > 0);
  }
});

test('incrementDailyQuest tracks sub-quests and auto-computes daily_all up to 4/4', () => {
  let dq = createEmptyDailyQuestState();
  assert.equal(dq.progress.daily_all, 0);

  dq = incrementDailyQuest(dq, 'daily_battle');
  assert.equal(dq.progress.daily_battle, 1);
  assert.equal(dq.progress.daily_all, 1);

  // Repeating the same sub-quest keeps daily_all at 1 distinct completed quest
  dq = incrementDailyQuest(dq, 'daily_battle');
  assert.equal(dq.progress.daily_battle, 2);
  assert.equal(dq.progress.daily_all, 1);

  dq = incrementDailyQuest(dq, 'daily_citadel');
  dq = incrementDailyQuest(dq, 'daily_growth');
  assert.equal(dq.progress.daily_all, 3);

  dq = incrementDailyQuest(dq, 'daily_bond');
  assert.equal(dq.progress.daily_all, 4);

  const save = makeTestSave({ dailyQuests: dq });
  const counts = getClaimableRewardsCount(save);
  assert.equal(counts.dailyCount, DAILY_QUEST_DEFS.length);
});

test('computeAchievementProgress, getClaimableRewardsCount, and applyProgressionReward work together', () => {
  const heroA = { ...makeHero('zhaoyun'), promotionTier: 4 as const, battlesWon: 12, kills: 55 };
  const save = makeTestSave({
    roster: {
      liubei: makeHero('liubei'),
      guanyu: makeHero('guanyu'),
      zhaoyun: heroA,
      zhangfei: makeHero('zhangfei'),
      zhouyu: makeHero('zhouyu'),
      caocao: makeHero('caocao'),
    },
    totalVictories: 12,
    totalKills: 60,
    highestTowerFloor: 5,
    highestDifficultyCleared: 5,
    claimedAchievementIds: ['ach_win_1'],
  });

  const achProgress = computeAchievementProgress(save);
  assert.equal(achProgress.ach_win_10, 12);
  assert.equal(achProgress.ach_kills_50, 60);
  assert.equal(achProgress.ach_tower_5, 5);
  assert.equal(achProgress.ach_diff_5, 5);
  assert.equal(achProgress.ach_hero_6, 6);
  assert.equal(achProgress.ach_promo_s, 4);

  const claimCounts = getClaimableRewardsCount(save);
  const expectedReady = ACHIEVEMENT_DEFS.filter(
    (def) => (achProgress[def.id] ?? 0) >= def.target && def.id !== 'ach_win_1'
  ).length;
  assert.equal(claimCounts.achievementCount, expectedReady);
  assert.ok(claimCounts.achievementCount >= 6);

  const rewarded = applyProgressionReward(save, {
    gold: 500,
    tickets: 2,
    seals: 3,
    stones: 4,
    highBooks: 1,
    legendBooks: 2,
    horseSummon: 1,
  });
  assert.equal(rewarded.gold, save.gold + 500);
  assert.equal(rewarded.recruitTickets, save.recruitTickets + 2);
  assert.equal(rewarded.promotionSeals, save.promotionSeals + 3);
  assert.equal(rewarded.refinementStones, save.refinementStones + 4);
  assert.equal(rewarded.droppedMilitaryBooks?.HIGH, 1);
  assert.equal(rewarded.droppedMilitaryBooks?.LEGEND, 2);
  const baseSummons = save.horseItems?.summonTicket ?? 1;
  assert.equal(rewarded.horseItems?.summonTicket, baseSummons + 1);
});

test('evaluateExpeditionMatchup computes valid allied vs enemy power comparison', () => {
  const save = makeTestSave();
  const missions = generateSandboxMissions(3, 1);
  const report = evaluateExpeditionMatchup(save, missions[0]);

  assert.ok(report.allyPower > 0);
  assert.ok(report.enemyPower > 0);
  assert.ok(report.formationTip.length > 0);
  assert.ok(report.troopTip.length > 0);

  const emptySave = makeTestSave({ formationSlots: [], deployedIds: [] });
  const emptyReport = evaluateExpeditionMatchup(emptySave, missions[0]);
  assert.equal(emptyReport.allyPower, 0);
  assert.equal(emptyReport.verdict, 'RISKY');
});

test('canSweepMission & buildQuickSweepOutcome enforce cleared unlocks and daily limit', () => {
  const baseMission = generateSandboxMissions(3, 1)[0];
  const tower3 = buildTowerFloorMission(3);
  const tower4 = buildTowerFloorMission(4);

  const lockedSave = makeTestSave({ clearedDifficulties: [], highestTowerFloor: 3 });
  assert.equal(canSweepMission(lockedSave, baseMission).ok, false);
  assert.equal(canSweepMission(lockedSave, tower3).ok, true);
  assert.equal(canSweepMission(lockedSave, tower4).ok, false);

  const unlockedSave = makeTestSave({
    clearedDifficulties: [baseMission.difficulty],
    dailySweepsUsed: MAX_DAILY_SWEEPS - 1,
  });
  const okRes = canSweepMission(unlockedSave, baseMission);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.remaining, 1);

  const exhaustedSave = makeTestSave({
    clearedDifficulties: [baseMission.difficulty],
    dailySweepsUsed: MAX_DAILY_SWEEPS,
  });
  assert.equal(canSweepMission(exhaustedSave, baseMission).ok, false);

  const sweepOut = buildQuickSweepOutcome({
    mission: baseMission,
    activeCitadelEdicts: ['SPOILS_HUNTER'],
    lootBonusPct: 10,
  });
  assert.ok(sweepOut.gold > 0);
  assert.ok(sweepOut.stones >= 1);
  assert.ok(sweepOut.bookCount >= 1);
});

test('validateImportedSaveJson accepts valid saves and rejects malformed payloads', () => {
  const validSave = makeTestSave({ highestTowerFloor: 12 });
  const ok = validateImportedSaveJson(JSON.stringify(validSave));
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.data.day, 3);
    assert.equal(ok.data.highestTowerFloor, 12);
  }

  assert.equal(validateImportedSaveJson('').ok, false);
  assert.equal(validateImportedSaveJson('{not json').ok, false);
  assert.equal(validateImportedSaveJson('[]').ok, false);
  assert.equal(validateImportedSaveJson('{"day": 1}').ok, false);
});

test('All 12 PROVINCE_DEFS and buildProvinceSiegeMission reference valid enemies and grid bounds', () => {
  assert.equal(PROVINCE_DEFS.length, 12);

  for (const prov of PROVINCE_DEFS) {
    assert.ok(ENEMY_TEMPLATES[prov.governorBossId], `Province ${prov.id} boss ${prov.governorBossId} must exist`);
    for (const eid of prov.escortIds) {
      assert.ok(ENEMY_TEMPLATES[eid], `Province ${prov.id} escort ${eid} must exist`);
    }
    const mission = buildProvinceSiegeMission(prov.id);
    assert.equal(mission.provinceId, prov.id);
    assert.equal(mission.tiles.length, 6);
    assert.ok(mission.tiles.every((r) => r.length === 14));
    assert.ok(mission.enemies.some((e) => e.isBoss));
    for (const en of mission.enemies) {
      assert.ok(ENEMY_TEMPLATES[en.enemyTemplateId]);
      assert.ok(en.x >= 11 && en.x <= 13);
      assert.ok(en.y >= 0 && en.y <= 5);
    }
  }
});

test('All 8 WORLD_BOSS_DEFS and buildWorldBossMission(tier 1..5) reference valid enemies and bounds', () => {
  assert.equal(WORLD_BOSS_DEFS.length, 8);

  for (const wb of WORLD_BOSS_DEFS) {
    assert.ok(ENEMY_TEMPLATES[wb.bossTemplateId]);
    for (const eid of wb.escortIds) {
      assert.ok(ENEMY_TEMPLATES[eid]);
    }
    for (const tier of [1, 2, 3, 4, 5] as const) {
      const mission = buildWorldBossMission(wb.id, tier);
      assert.equal(mission.raidBossId, wb.id);
      assert.equal(mission.tiles.length, 6);
      assert.ok(mission.tiles.every((r) => r.length === 14));
      assert.ok(mission.enemies.some((e) => e.isBoss));
      for (const en of mission.enemies) {
        assert.ok(ENEMY_TEMPLATES[en.enemyTemplateId]);
        assert.ok(en.x >= 11 && en.x <= 13);
        assert.ok(en.y >= 0 && en.y <= 5);
      }
    }
  }
});

test('isProvinceAttackable, getImperialRank, and getTotalDailyTribute scale cleanly', () => {
  assert.equal(isProvinceAttackable('youzhou', []), true);
  assert.equal(isProvinceAttackable('jizhou', []), false);
  assert.equal(isProvinceAttackable('jizhou', ['youzhou']), true);

  const rank0 = getImperialRank([]);
  assert.equal(rank0.current.rank, 1);
  assert.equal(rank0.current.allStatsPct, 0);

  const conquered6 = ['youzhou', 'jizhou', 'qingzhou', 'yanzhou', 'xuzhou', 'yuzhou'];
  const rank4 = getImperialRank(conquered6);
  assert.equal(rank4.current.rank, 4);
  assert.equal(rank4.current.allStatsPct, 9);

  const tribute0 = getTotalDailyTribute([]);
  assert.equal(tribute0.gold, 0);

  const tribute6 = getTotalDailyTribute(conquered6);
  assert.ok(tribute6.gold > rank4.current.dailyGoldBonus);
  assert.ok(tribute6.wood > 0 && tribute6.iron > 0);
});

test('Strategy tech research, sweep scaling, imperial events, and citadel buffs work as expected', () => {
  assert.equal(STRATEGY_TECH_DEFS.length, 35);
  assert.equal(STRATEGY_TECH_DEFS.filter((t) => t.gukgiGroup === 'GUKGI1').length, 15);
  assert.equal(STRATEGY_TECH_DEFS.filter((t) => t.gukgiGroup === 'GUKGI2').length, 10);
  assert.equal(STRATEGY_TECH_DEFS.filter((t) => t.gukgiGroup === 'GUKGI3').length, 10);
  assert.ok(STRATEGY_TECH_DEFS.every((t) => t.maxLevel >= 4 && Boolean(t.portraitUrl) && Boolean(t.statAttribute)));

  // Prerequisite lock check
  const lockedSave = makeTestSave({ gold: 5000, fame: 5000 });
  assert.equal(canResearchTech(lockedSave, 'tech_mil_atk').ok, false);
  assert.equal(canResearchTech(lockedSave, 'tech_mil_hp').ok, true);

  let researched = applyResearchTech(lockedSave, 'tech_mil_hp');
  assert.equal(researched.strategyTechLevels?.tech_mil_hp, 1);
  assert.equal(canResearchTech(researched, 'tech_mil_atk').ok, true);

  // Sweep scaling with tech_gov_peace
  assert.equal(getMaxDailySweeps(lockedSave), MAX_DAILY_SWEEPS);
  const peaceLv2 = makeTestSave({ strategyTechLevels: { tech_gov_peace: 2 } });
  assert.equal(getMaxDailySweeps(peaceLv2), MAX_DAILY_SWEEPS + 2);
  const peaceLv4 = makeTestSave({ strategyTechLevels: { tech_gov_peace: 4 } });
  assert.equal(getMaxDailySweeps(peaceLv4), MAX_DAILY_SWEEPS + 3);

  // Citadel buff parity when omitted vs boosted when supplied
  const baseGovBuffs = getCastleGlobalBuffs(DEFAULT_BUILDINGS, {});
  const techBuffs = getCastleGlobalBuffs(DEFAULT_BUILDINGS, {
    strategyTechLevels: {
      tech_mil_hp: 2,
      tech_mil_atk: 1,
      tech_mil_sp: 1,
      tech_tac_skill: 2,
      tech_gov_academy: 3,
    },
    conqueredProvinceIds: ['youzhou', 'jizhou'],
  });
  assert.equal(techBuffs.hpPct, (baseGovBuffs.hpPct ?? 0) + 10);
  assert.equal(techBuffs.atkPct, baseGovBuffs.atkPct + 4 + 3);
  assert.equal(techBuffs.defPct, baseGovBuffs.defPct + 3);
  assert.equal(techBuffs.startSpBonus, (baseGovBuffs.startSpBonus ?? 0) + 10);
  assert.equal(techBuffs.skillDmgPct, baseGovBuffs.skillDmgPct + 16);
  assert.equal(techBuffs.expBonusPct, 24);

  // 국기3 Debuff mitigation check
  const debuffMit = getStrategyDebuffMitigation({
    tech_debuff_burn_ward: 4,
    tech_debuff_stun_clear: 5,
    tech_debuff_slow_march: 3,
    tech_debuff_morale_rally: 4,
    tech_debuff_boss_seal: 5,
    tech_debuff_panacea: 4,
  });
  assert.equal(debuffMit.isActive, true);
  assert.equal(debuffMit.slowPenaltyIgnore, true);
  assert.ok(debuffMit.burnDmgMult < 1);
  assert.equal(debuffMit.stunEarlyClearChance, 0.5);
  assert.equal(debuffMit.moraleSpPerTurn, 2);
  assert.ok(debuffMit.bossMechanicMitigationRatio >= 0.5);

  // Imperial event resolution
  const evtSave = makeTestSave({ pendingImperialEventId: IMPERIAL_EVENT_DEFS[0].id, gold: 500 });
  const resolved = resolveImperialEventChoice(evtSave, IMPERIAL_EVENT_DEFS[0].id, 'A');
  assert.equal(resolved.ok, true);
  assert.equal(resolved.nextSave.pendingImperialEventId, null);
  assert.equal(resolved.nextSave.imperialEventsResolved, 1);
  assert.ok(resolved.nextSave.gold < 500);
});

test('CITADEL_MILESTONES, computeCitadelMilestoneProgress, and autoAssignBestCitadelOfficers work cleanly', () => {
  assert.equal(CITADEL_MILESTONES.length, 6);

  const buildings: Record<BuildingId, number> = {
    ...DEFAULT_BUILDINGS,
    grand_citadel: 5,
    imperial_forge: 4,
    war_academy: 4,
    granary_mill: 4,
    iron_mine: 4,
    stone_quarry: 4,
  };
  const progress = computeCitadelMilestoneProgress(buildings, {
    assignedCount: 5,
    wallDefense: 2600,
    activeAdjacencies: [{ id: 'a1' }, { id: 'a2' }, { id: 'a3' }],
  });
  assert.equal(progress.cm_lv10, 25);
  assert.equal(progress.cm_lv25, 25);
  assert.equal(progress.cm_lv45, 25);
  assert.equal(progress.cm_officers4, 5);
  assert.equal(progress.cm_adj3, 3);
  assert.equal(progress.cm_wall2500, 2600);

  const saveWithOfficers = makeTestSave({
    roster: {
      liubei: makeHero('liubei'),
      guanyu: makeHero('guanyu'),
      zhugeliang: makeHero('zhugeliang'),
      caocao: makeHero('caocao'),
    },
  });
  const assignResult = autoAssignBestCitadelOfficers(saveWithOfficers);
  assert.equal(assignResult.assignedCount, 4);
  const assignedHeroIds = Object.values(assignResult.nextAssignments);
  assert.equal(new Set(assignedHeroIds).size, 4);
  assert.ok(assignResult.summaryLabel.includes('4명'));
});

test('executeCitadelCivicAction enforces daily limits and resource checks for TAX_LEVY and GRAIN_RELIEF', () => {
  const baseSave = makeTestSave({
    gold: 200,
    wood: 50,
    fame: 100,
    citadelPublicOrder: 70,
    citadelPopularSupport: 70,
  });

  const taxRes = executeCitadelCivicAction(baseSave, 'TAX_LEVY');
  assert.equal(taxRes.ok, true);
  assert.equal(taxRes.nextSave.citadelTaxLevyUsedToday, true);
  assert.ok(taxRes.nextSave.gold > baseSave.gold);
  assert.equal(taxRes.nextSave.citadelPublicOrder, 62);
  assert.equal(taxRes.nextSave.citadelPopularSupport, 60);

  // Cannot repeat same day
  const taxRepeat = executeCitadelCivicAction(taxRes.nextSave, 'TAX_LEVY');
  assert.equal(taxRepeat.ok, false);

  // Relief check: insufficient resources fails
  const poorSave = makeTestSave({ wood: 10, gold: 50 });
  assert.equal(executeCitadelCivicAction(poorSave, 'GRAIN_RELIEF').ok, false);

  // Relief succeeds when resources suffice
  const reliefRes = executeCitadelCivicAction(baseSave, 'GRAIN_RELIEF');
  assert.equal(reliefRes.ok, true);
  assert.equal(reliefRes.nextSave.citadelReliefUsedToday, true);
  assert.equal(reliefRes.nextSave.wood, 15);
  assert.equal(reliefRes.nextSave.gold, 80);
  assert.equal(reliefRes.nextSave.fame, 125);
  assert.equal(reliefRes.nextSave.citadelPublicOrder, 76);
  assert.equal(reliefRes.nextSave.citadelPopularSupport, 82);
  assert.equal(executeCitadelCivicAction(reliefRes.nextSave, 'GRAIN_RELIEF').ok, false);
});

test('buildCitadelDefenseMission creates valid 6x10 FORTRESS defense stage and valid ENEMY_TEMPLATES', () => {
  const mission = buildCitadelDefenseMission(5, 18);
  assert.equal(mission.isCitadelDefense, true);
  assert.equal(mission.type, 'SIEGE');
  assert.equal(mission.tiles.length, 6);
  assert.ok(mission.tiles.every((row) => row.length === 14));
  for (let y = 0; y < 6; y++) {
    assert.equal(mission.tiles[y][0], 'FORTRESS');
    assert.equal(mission.tiles[y][1], 'FORTRESS');
  }
  assert.ok(mission.enemies.length >= 5);
  assert.ok(mission.enemies.some((en) => en.isBoss));
  for (const en of mission.enemies) {
    assert.ok(ENEMY_TEMPLATES[en.enemyTemplateId]);
    assert.ok(en.x >= 11 && en.x <= 13);
    assert.ok(en.y >= 0 && en.y <= 5);
  }
});

test('Citadel hero dispatches resolve yields & bookExp on advance day and Sparring Arena simulates cleanly', () => {
  assert.equal(CITADEL_DISPATCH_DEFS.length, 4);

  const guanyu = makeHero('guanyu');
  const strongYield = getCitadelDispatchRewards('BANDIT_PURGE', guanyu);
  const baseYield = getCitadelDispatchRewards('BANDIT_PURGE', undefined);
  assert.ok(strongYield.gold >= baseYield.gold);
  assert.ok(strongYield.bookExp >= 1200);

  const dispatchSave = makeTestSave({
    gold: 500,
    iron: 40,
    fame: 100,
    citadelDispatches: [
      { missionId: 'BANDIT_PURGE', heroId: 'guanyu', assignedDay: 3 },
      { missionId: 'SCROLL_SEARCH', heroId: 'liubei', assignedDay: 3 },
    ],
  });
  const resolved = resolveCitadelDispatchesOnAdvanceDay(dispatchSave);
  assert.equal(resolved.summaryLines.length, 2);
  assert.equal(resolved.nextSave.citadelDispatches?.length, 0);
  assert.ok(resolved.nextSave.gold > dispatchSave.gold);
  assert.ok(resolved.nextSave.iron > dispatchSave.iron);
  assert.ok(resolved.nextSave.fame > dispatchSave.fame);
  assert.ok((resolved.nextSave.roster.guanyu.bookExp ?? 0) > (guanyu.bookExp ?? 0));

  assert.ok(SPARRING_SCENARIOS.length >= 5);
  for (const sc of SPARRING_SCENARIOS) {
    for (const en of sc.enemies) {
      assert.ok(ENEMY_TEMPLATES[en.enemyTemplateId], `Unknown enemy ${en.enemyTemplateId} in ${sc.id}`);
    }
  }
  const analysis = runSparringAnalysis(dispatchSave, SPARRING_SCENARIOS[0].id);
  assert.equal(analysis.scenario.id, SPARRING_SCENARIOS[0].id);
  assert.ok(analysis.result.turns >= 1);
  assert.equal(analysis.result.winner === 'ALLY' || analysis.result.winner === 'ENEMY', true);
  assert.ok(analysis.matchupLabel.length > 0);
  assert.ok(Array.isArray(analysis.readinessWarnings));
});

test('Dynamic weather (including SNOW), entry terrain randomization, trainingTokens rewards, and province daily rebellion state work properly', () => {
  assert.ok(WEATHER_INFO.SNOW);
  const startWeather = pickBattleStartWeather(() => 0.99);
  assert.ok(['CLEAR', 'WIND', 'RAIN', 'FOG', 'SNOW'].includes(startWeather));
  const shifted = rollNextTurnWeather('RAIN', () => 0.1);
  assert.ok(['CLEAR', 'WIND', 'RAIN', 'FOG', 'SNOW'].includes(shifted.weather));

  const baseMission = generateSandboxMissions(3, 1)[0];
  const randomized = randomizeMissionTerrainOnEntry(baseMission, () => 0.2);
  assert.equal(randomized.tiles.length, baseMission.tiles.length);
  assert.ok(randomized.tiles.every((row) => row.length === baseMission.tiles[0].length));

  const save = makeTestSave({ trainingTokens: 10 });
  const rewarded = applyProgressionReward(save, { trainingTokens: 25 });
  assert.equal(rewarded.trainingTokens, 35);

  const provinceRes = resolveProvinceDailyTurn({
    conqueredProvinceIds: ['youzhou', 'yizhou'],
    provinceStates: {
      youzhou: { order: 30, domesticLv: 1, patrolledToday: false, pacifiedToday: false, developedToday: false },
      yizhou: { order: 25, domesticLv: 1, patrolledToday: false, pacifiedToday: false, developedToday: false },
    },
    rebelliousProvinceIds: ['yizhou'],
    seedDay: 5,
  });
  assert.deepEqual(provinceRes.nextConqueredIds, ['youzhou', 'yizhou']);
  assert.ok(provinceRes.nextStates.youzhou);
  assert.ok(provinceRes.nextStates.yizhou);
  assert.ok(provinceRes.nextRebelliousIds.includes('yizhou'));
});
