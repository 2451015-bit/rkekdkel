import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_TEMPLATES } from '../data/gameData';
import { STRATEGIC_FLAGS } from '../data/strategicFlags';
import { COMMAND_SEALS } from '../data/commandSeals';
import {
  BattleUnit,
  GameSaveState,
  HeroInstance,
} from '../types/game';
import {
  assignCommandSealToHero,
  assignStrategicFlagToHero,
  calculateHeroCoreAndDerived,
  evaluateAndApplyUnitStatus,
  getStrategyDebuffMitigation,
  normalizeCommandSeals,
  normalizeStrategicFlags,
} from './combatMath';
import {
  ensureThreeSuppressionAffixes,
  evaluateFlagOrSealExtremeAwakening,
  evaluateHeroTranscendentEligibility,
  getSuppressionAffixRerollCost,
  getTranscendentAwakeningBonuses,
  mergeUnitDebuffMitigation,
  rollThreeSuppressionAffixes,
  summarizeSuppressionAffixes,
} from './debuffSuppressionAffixes';
import { getHeroDomesticStats, getHeroLoyalty } from '../systems/rpg/heroGrowthSystem';
import { assignHeroDomesticJob, evaluateHeroJobEfficiency } from '../systems/rpg/heroJobSystem';
import { advanceHeroDomesticJobsOnDay } from '../systems/rpg/heroProficiencySystem';
import { NATIONAL_POLICIES, enactNationalPolicyOnSave } from '../systems/governance/policySystem';
import { appointNationalHighOffice, evaluateNationalOfficers } from '../systems/governance/officerSystem';
import { computeDailyTaxRevenue } from '../systems/domestic/taxationSystem';
import {
  conscriptNationalTroopsOnSave,
  drillNationalTroopsOnSave,
  getNationalMilitaryCombatModifiers,
} from '../systems/military/militarySystem';
import {
  appointProvinceGovernor,
  normalizeExtendedProvinceStates,
  upgradeProvinceSector,
} from '../systems/territory/territorySystem';
import { applyIntegratedGovernanceTurnStep } from '../systems/simulation/dailyTurnSystem';

function makeHero(id: string, overrides: Partial<HeroInstance> = {}): HeroInstance {
  const tpl = HERO_TEMPLATES[id] ?? Object.values(HERO_TEMPLATES)[0];
  return {
    id: tpl.id,
    level: 10,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    promotionTier: 2,
    elementLevel: 1,
    affection: 20,
    legendAwakened: false,
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
    equippedItems: {},
    baseSkillIds: ['slash'],
    equippedSkillIds: [],
    learnedSkillIds: [],
    skillLevels: { slash: 1 },
    activeTraits: [...tpl.innateTraits],
    awakenedTraitUnlocked: false,
    battlesWon: 0,
    kills: 0,
    ...overrides,
  };
}

function makeMinimalSave(overrides: Partial<GameSaveState> = {}): GameSaveState {
  const liubei = makeHero('liubei', { level: 12, promotionTier: 3 });
  const zhuge = makeHero('zhugeliang', { level: 14, promotionTier: 3 });
  const guanyu = makeHero('guanyu', { level: 12, promotionTier: 3 });
  return {
    started: true,
    day: 5,
    canAdvanceDay: true,
    gold: 5000,
    wood: 400,
    iron: 400,
    stone: 400,
    food: 600,
    herbs: 150,
    fame: 300,
    recruitTickets: 1,
    classManuals: 5,
    giftWine: 3,
    promotionSeals: 3,
    refinementStones: 20,
    masterBooks: 200,
    warlordFactionTokens: 0,
    lastSupplyCheckDate: '2026-01-01',
    heroMaterials: {},
    roster: {
      liubei,
      zhugeliang: zhuge,
      guanyu,
    },
    inventory: [],
    unlockedSkillBooks: [],
    droppedMilitaryBooks: { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 },
    buildings: {
      granary_mill: 3,
      iron_mine: 2,
      stone_quarry: 2,
      imperial_forge: 2,
      war_academy: 2,
      grand_citadel: 3,
      book_hall: 2,
      war_shrine: 1,
      cathedral: 1,
      windmill: 1,
      royal_stable: 1,
      apothecary_hall: 1,
      shadow_pavilion: 1,
      merchant_guild: 2,
    },
    bonds: {},
    formationId: 'PURSUIT',
    formationSlots: [],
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
    deployedIds: ['liubei', 'zhugeliang', 'guanyu'],
    missionsSeed: 1,
    totalBattles: 5,
    accumulatedSupplyDays: 0,
    lastSupplyClaimDate: null,
    soundMuted: false,
    strategicFlags: normalizeStrategicFlags({}),
    commandSeals: normalizeCommandSeals({}),
    conqueredProvinceIds: ['yizhou'],
    provinceStates: normalizeExtendedProvinceStates(['yizhou']),
    nationalPolicyId: 'ENCOURAGE_FARMING',
    nationalPolicyCooldownDays: 0,
    taxRateTier: 'NORMAL',
    ...overrides,
  };
}

test('Part A: Flag & Command Seal always carry 3 unique suppression affixes, preserve on assign, scale with level & extreme awakening', () => {
  const flagId = STRATEGIC_FLAGS[0].id;
  const sealId = COMMAND_SEALS[0].id;

  const rawFlags = normalizeStrategicFlags({
    [flagId]: { unlocked: true, level: 1, progress: 0 },
  });
  const rawSeals = normalizeCommandSeals({
    [sealId]: { unlocked: true, level: 1, progress: 0 },
  });

  const flagAffixes = rawFlags[flagId].randomAffixes ?? [];
  const sealAffixes = rawSeals[sealId].randomAffixes ?? [];
  assert.equal(flagAffixes.length, 3);
  assert.equal(sealAffixes.length, 3);
  assert.equal(new Set(flagAffixes.map((a) => a.type)).size, 3);
  assert.equal(new Set(sealAffixes.map((a) => a.type)).size, 3);

  // Assign & preserve affixes + reroll count + extremeAwakened
  const customFlagAffixes = rollThreeSuppressionAffixes('FLAG', 10, false, () => 0.1);
  const seededFlags = normalizeStrategicFlags({
    [flagId]: {
      unlocked: true,
      level: 10,
      progress: 100,
      randomAffixes: customFlagAffixes,
      affixRerollCount: 2,
      extremeAwakened: true,
    },
  });
  const { nextStrategicFlags } = assignStrategicFlagToHero({
    flagId,
    heroId: 'guanyu',
    strategicFlags: seededFlags,
  });
  assert.equal(nextStrategicFlags[flagId].assignedHeroId, 'guanyu');
  assert.equal(nextStrategicFlags[flagId].affixRerollCount, 2);
  assert.equal(nextStrategicFlags[flagId].extremeAwakened, true);
  assert.deepEqual(
    nextStrategicFlags[flagId].randomAffixes?.map((a) => a.type),
    customFlagAffixes.map((a) => a.type)
  );

  // Assign Command Seal & preserve
  const customSealAffixes = rollThreeSuppressionAffixes('SEAL', 10, true, () => 0.05);
  const seededSeals = normalizeCommandSeals({
    [sealId]: {
      unlocked: true,
      level: 10,
      progress: 100,
      randomAffixes: customSealAffixes,
      affixRerollCount: 1,
      extremeAwakened: false,
    },
  });
  const { nextCommandSeals } = assignCommandSealToHero({
    sealId,
    heroId: 'liubei',
    commandSeals: seededSeals,
  });
  assert.equal(nextCommandSeals[sealId].assignedHeroId, 'liubei');
  assert.equal(nextCommandSeals[sealId].affixRerollCount, 1);

  // Scaling comparison Lv.1 normal vs Lv.10 extreme
  const lv1 = ensureThreeSuppressionAffixes('FLAG', customFlagAffixes, 1, false, flagId);
  const lv10Awakened = ensureThreeSuppressionAffixes('FLAG', customFlagAffixes, 10, true, flagId);
  const sum1 = summarizeSuppressionAffixes(lv1, false);
  const sum10 = summarizeSuppressionAffixes(lv10Awakened, true);
  assert.ok(sum10.totalSuppressionPct > sum1.totalSuppressionPct);
  assert.ok(sum10.enemyDebuffReversalChance > sum1.enemyDebuffReversalChance);

  const rerollCost = getSuppressionAffixRerollCost(3);
  assert.ok(rerollCost.gold > 0 && rerollCost.refinementStones >= 1);
});

test('Part A: Debuff suppression & reversal triggers real SP recovery & counter-buff on resisted enemy debuff', () => {
  const affixes = [
    {
      id: 'a1',
      source: 'FLAG' as const,
      type: 'BURN_WARD' as const,
      tier: 'MYTHIC' as const,
      title: '진화 군기',
      description: '',
      suppressionPct: 50,
      reversalPowerPct: 40,
    },
    {
      id: 'a2',
      source: 'FLAG' as const,
      type: 'CC_SUPPRESS' as const,
      tier: 'MYTHIC' as const,
      title: '부동 군기',
      description: '',
      suppressionPct: 50,
      reversalPowerPct: 40,
    },
    {
      id: 'a3',
      source: 'FLAG' as const,
      type: 'STATUS_REVERSAL' as const,
      tier: 'MYTHIC' as const,
      title: '만병 역전',
      description: '',
      suppressionPct: 50,
      reversalPowerPct: 45,
    },
  ];
  const merged = mergeUnitDebuffMitigation({
    base: getStrategyDebuffMitigation({}),
    flagState: {
      unlocked: true,
      level: 10,
      progress: 100,
      randomAffixes: affixes,
      extremeAwakened: true,
    },
    transcendentTier: 1,
  });
  assert.ok((merged.enemyDebuffReversalChance ?? 0) > 0);
  assert.ok((merged.burnApplyReduction ?? 0) > 0);

  const allyUnit = {
    uid: 'hero_guanyu',
    templateId: 'guanyu',
    name: '관우',
    team: 'ALLY',
    hp: 1000,
    sp: 10,
    stats: {
      maxHp: 1000,
      maxSp: 100,
      atk: 200,
      mag: 100,
      def: 120,
      magDef: 80,
      critRate: 15,
      evadeRate: 10,
      moveRange: 4,
      attackRange: 1,
    },
    row: 0,
    col: 0,
    alive: true,
    acted: false,
    moved: false,
    statuses: [],
    debuffMitigation: {
      ...merged,
      burnApplyReduction: 1.0, // force resist so reversal rolls deterministically
      enemyDebuffReversalChance: 1.0,
      reversalSpGain: 15,
    },
  } as unknown as BattleUnit;

  let rollIdx = 0;
  const rngSeq = [0.9, 0.01]; // 1st roll resists (0.9 >= effChance 0.05), 2nd roll triggers reversal (0.01 < 1.0)
  const res = evaluateAndApplyUnitStatus({
    unit: allyUnit,
    statusType: 'BURN',
    turns: 3,
    baseChance: 1.0,
    rng: () => rngSeq[rollIdx++] ?? 0.5,
  });
  assert.equal(res.applied, false);
  assert.equal(res.reversed, true);
  assert.equal(allyUnit.sp, 25);
  assert.ok(allyUnit.statuses.some((s) => s.type === 'ATK_UP' || s.type === 'DEF_UP' || s.type === 'SHIELD'));
});

test('Part A: Extreme difficulty conditional awakening & 3-tier hero transcendent awakening boost combat stats', () => {
  const flagId = STRATEGIC_FLAGS[0].id;
  const sealId = COMMAND_SEALS[0].id;
  const maxFlag = {
    unlocked: true,
    level: 10,
    progress: 100,
    randomAffixes: rollThreeSuppressionAffixes('FLAG', 10, false, () => 0.1),
  };
  const maxSeal = {
    unlocked: true,
    level: 10,
    progress: 100,
    randomAffixes: rollThreeSuppressionAffixes('SEAL', 10, false, () => 0.1),
  };

  // Not yet cleared difficulty 13 or tower 25 -> blocked
  const blockedFlagEval = evaluateFlagOrSealExtremeAwakening({
    kind: 'FLAG',
    itemState: maxFlag,
    highestDifficultyCleared: 10,
    clearedDifficulties: [1, 5, 10],
    highestTowerFloor: 15,
  });
  assert.equal(blockedFlagEval.eligible, false);

  // Cleared difficulty 13 -> unlocked
  const unlockedFlagEval = evaluateFlagOrSealExtremeAwakening({
    kind: 'FLAG',
    itemState: maxFlag,
    highestDifficultyCleared: 13,
    clearedDifficulties: [13],
    highestTowerFloor: 0,
  });
  assert.equal(unlockedFlagEval.eligible, true);

  const hero = makeHero('guanyu', {
    level: 28,
    promotionTier: 4,
    affection: 80,
    gongsunMasterRank: 2,
  });

  const elig = evaluateHeroTranscendentEligibility({
    hero,
    highestDifficultyCleared: 13,
    clearedDifficulties: [13],
    highestTowerFloor: 25,
    strategicFlags: normalizeStrategicFlags({ [flagId]: { ...maxFlag, assignedHeroId: 'guanyu' } }),
    commandSeals: normalizeCommandSeals({ [sealId]: { ...maxSeal, assignedHeroId: 'guanyu' } }),
    strategyTechLevels: { tech_debuff_burn_ward: 6 },
  });
  assert.equal(elig.canAwakenNext, true);
  assert.equal(elig.nextTier, 1);

  const baseEval = calculateHeroCoreAndDerived(hero, [], undefined, {});
  const awakenedHero: HeroInstance = {
    ...hero,
    transcendentAwakening: {
      awakened: true,
      tier: 3,
      pathLabel: '천명 지존 명장',
      unlockedDay: 10,
      resolvedTrialIds: ['diff_15'],
    },
  };
  const transBonuses = getTranscendentAwakeningBonuses(awakenedHero.transcendentAwakening);
  assert.equal(transBonuses.atkPct, 38);
  assert.equal(transBonuses.stunResistPct, 35);

  const transEval = calculateHeroCoreAndDerived(awakenedHero, [], undefined, {});
  assert.ok(transEval.derived.atk > baseEval.derived.atk);
  assert.ok(transEval.derived.maxHp > baseEval.derived.maxHp);
});

test('Part B: Domestic 6-stats, 8 jobs, non-combat RPG leveling, policies, tax, military & territory integrate seamlessly', () => {
  let save = makeMinimalSave();

  // 1. Domestic stats (pol & chr) & Loyalty
  const zhugeDom = getHeroDomesticStats(save.roster.zhugeliang);
  const guanyuDom = getHeroDomesticStats(save.roster.guanyu);
  assert.ok(zhugeDom.pol >= 50 && zhugeDom.chr >= 40 && zhugeDom.pol > guanyuDom.pol);
  assert.ok(getHeroLoyalty(save.roster.liubei) >= 70);

  // 2. High office & Domestic job assignment
  const monarchRes = appointNationalHighOffice(save, 'MONARCH', 'liubei');
  assert.equal(monarchRes.ok, true);
  save = monarchRes.nextSave;

  const chanRes = appointNationalHighOffice(save, 'CHANCELLOR', 'zhugeliang');
  assert.equal(chanRes.ok, true);
  save = chanRes.nextSave;

  const jobRes1 = assignHeroDomesticJob(save.roster, 'zhugeliang', 'FARMING', save.day);
  assert.equal(jobRes1.ok, true);
  save = { ...save, roster: jobRes1.nextRoster };
  const jobRes2 = assignHeroDomesticJob(save.roster, 'guanyu', 'MILITARY', save.day);
  assert.equal(jobRes2.ok, true);
  save = { ...save, roster: jobRes2.nextRoster };

  const eff = evaluateHeroJobEfficiency({
    hero: save.roster.zhugeliang,
    jobId: 'FARMING',
    buildings: save.buildings,
    nationalPolicyId: save.nationalPolicyId,
    strategyTechLevels: save.strategyTechLevels,
  });
  assert.ok(eff.efficiencyMult > 1.0);

  // Non-combat RPG growth via domestic days
  const beforeLv = save.roster.zhugeliang.level;
  let workingRoster = save.roster;
  for (let d = 1; d <= 15; d++) {
    const adv = advanceHeroDomesticJobsOnDay({
      roster: workingRoster,
      nationalPolicyId: 'TALENT_PATRONAGE',
      seedDay: d,
    });
    workingRoster = adv.nextRoster;
  }
  assert.ok(
    workingRoster.zhugeliang.level >= beforeLv &&
      (workingRoster.zhugeliang.domesticProfile?.jobLevel ?? 1) >= 2
  );
  assert.ok((workingRoster.zhugeliang.domesticProfile?.polBonus ?? 0) > 0);

  // 3. National Policy enactment & cooldown enforcement
  assert.equal(NATIONAL_POLICIES.length, 10);
  const polRes = enactNationalPolicyOnSave(save, 'MILITARY_FIRST');
  assert.equal(polRes.ok, true);
  save = polRes.nextSave;
  assert.equal(save.nationalPolicyId, 'MILITARY_FIRST');
  const blockedPol = enactNationalPolicyOnSave(save, 'AGRI_FIRST');
  assert.equal(blockedPol.ok, false);

  // 4. Tax revenue calculation
  const normalTax = computeDailyTaxRevenue({
    population: 30000,
    commerceTotalScore: 6,
    publicOrder: 80,
    popularSupport: 80,
    taxRateTier: 'NORMAL',
  });
  const heavyTax = computeDailyTaxRevenue({
    population: 30000,
    commerceTotalScore: 6,
    publicOrder: 80,
    popularSupport: 80,
    taxRateTier: 'HEAVY',
  });
  assert.ok(heavyTax.grossTaxGold > normalTax.grossTaxGold);

  // 5. Military conscription, drilling & combat modifier impact
  const conRes = conscriptNationalTroopsOnSave(save, 500);
  assert.equal(conRes.ok, true);
  save = conRes.nextSave;
  const drillRes = drillNationalTroopsOnSave(save);
  assert.equal(drillRes.ok, true);
  save = drillRes.nextSave;

  const modsNormal = getNationalMilitaryCombatModifiers(save);
  const modsStarved = getNationalMilitaryCombatModifiers({ ...save, food: 0 });
  assert.ok(modsNormal.atkPct > modsStarved.atkPct);
  assert.equal(modsStarved.isFoodShortage, true);

  const heroBase = calculateHeroCoreAndDerived(save.roster.guanyu, [], save.buildings, {});
  const heroWithNat = calculateHeroCoreAndDerived(save.roster.guanyu, [], save.buildings, {
    nationalPolicyId: save.nationalPolicyId,
    nationalMilitary: save.nationalMilitary,
    food: save.food,
  });
  assert.ok(heroWithNat.derived.atk > heroBase.derived.atk);

  // 6. Territory governor & sector upgrade
  const govRes = appointProvinceGovernor(save, 'yizhou', 'liubei');
  assert.equal(govRes.ok, true);
  save = govRes.nextSave;
  const upgRes = upgradeProvinceSector(save, 'yizhou', 'AGRICULTURE');
  assert.equal(upgRes.ok, true);
  save = upgRes.nextSave;
  assert.equal((save.provinceStates?.yizhou.agricultureLv ?? 1) >= 2, true);

  // 7. 10-step daily turn settlement runs cleanly without NaN or negative drift
  const officersBefore = evaluateNationalOfficers(save);
  assert.ok(officersBefore.totalAssignedJobs >= 2);
  const turnRes = applyIntegratedGovernanceTurnStep({
    save,
    nextDay: save.day + 1,
    alreadyPaidCitadelGold: 100,
    alreadyPaidCitadelFood: 20,
    alreadyPaidWood: 10,
    alreadyPaidIron: 10,
    alreadyPaidStone: 10,
    alreadyPaidHerbs: 5,
    rebelledProvinceNames: [],
  });
  assert.equal(Number.isFinite(turnRes.nextSave.gold), true);
  assert.equal(Number.isFinite(turnRes.nextSave.food), true);
  assert.ok((turnRes.nextSave.nationalPopulation ?? 0) >= 18000);
  assert.equal(turnRes.nextSave.roster.zhugeliang.domesticProfile?.tenureDays, 1);
  assert.ok((turnRes.nextSave.roster.zhugeliang.domesticProfile?.proficiency ?? 0) > 0);
  assert.equal(turnRes.nextSave.lastDailyLedger?.day, save.day + 1);
});
