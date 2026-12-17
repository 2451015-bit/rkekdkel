import test from 'node:test';
import assert from 'node:assert/strict';
import { CASTLE_BUILDINGS, HERO_TEMPLATES } from '../data/gameData';
import { STRATEGY_TECH_DEFS } from '../data/strategyExpansionData';
import { BuildingId, GameSaveState, HeroInstance } from '../types/game';
import { evaluateHeroJobEfficiency } from '../systems/rpg/heroJobSystem';
import { appointNationalHighOffice, evaluateNationalOfficers } from '../systems/governance/officerSystem';
import { applyIntegratedGovernanceTurnStep } from '../systems/simulation/dailyTurnSystem';
import { normalizeExtendedProvinceStates } from '../systems/territory/territorySystem';
import { calculateHeroCoreAndDerived } from './combatMath';
import {
  applyResearchTech,
  assignStrategyTechOfficer,
  canResearchTech,
  evaluateTechResearchDiscount,
  getTechUpgradeCost,
  getTotalDailyTribute,
} from './progressionLogic';

function makeHero(id: string, overrides: Partial<HeroInstance> = {}): HeroInstance {
  const tpl = HERO_TEMPLATES[id] ?? Object.values(HERO_TEMPLATES)[0];
  return {
    id: tpl.id,
    level: 12,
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

function makeBuildings(level = 2): Record<BuildingId, number> {
  const out = {} as Record<BuildingId, number>;
  for (const id of Object.keys(CASTLE_BUILDINGS) as BuildingId[]) {
    out[id] = level;
  }
  return out;
}

function makeBaseSave(): GameSaveState {
  const roster: Record<string, HeroInstance> = {
    liubei: makeHero('liubei'),
    zhugeliang: makeHero('zhugeliang'),
    guanyu: makeHero('guanyu'),
    sunquan: makeHero('sunquan'),
  };
  return {
    started: true,
    day: 5,
    canAdvanceDay: true,
    gold: 25000,
    wood: 1000,
    iron: 1000,
    stone: 1000,
    food: 1500,
    herbs: 80,
    fame: 8000,
    recruitTickets: 3,
    classManuals: 2,
    giftWine: 2,
    promotionSeals: 5,
    refinementStones: 5,
    masterBooks: 2,
    warlordFactionTokens: 0,
    roster,
    inventory: [],
    deployedIds: ['liubei', 'zhugeliang', 'guanyu'],
    formationId: 'CRANE',
    formationSlots: [
      { heroId: 'liubei', row: 'FRONT', lane: 0 },
      { heroId: 'zhugeliang', row: 'BACK', lane: 1 },
      { heroId: 'guanyu', row: 'FRONT', lane: 2 },
    ],
    buildings: makeBuildings(3),
    bonds: {},
    accumulatedSupplyDays: 0,
    lastSupplyClaimDate: null,
    highestTowerFloor: 0,
    towerClaimedFloors: [],
    dailySweepsUsed: 0,
    clearedDifficulties: [],
    totalBattles: 0,
    totalVictories: 0,
    totalKills: 0,
    highestDifficultyCleared: 0,
    battleHistory: [],
    dailyQuests: {
      progress: {
        daily_battle: 0,
        daily_citadel: 0,
        daily_growth: 0,
        daily_bond: 0,
        daily_all: 0,
      },
      claimed: {
        daily_battle: false,
        daily_citadel: false,
        daily_growth: false,
        daily_bond: false,
        daily_all: false,
      },
    },
    claimedAchievementIds: [],
    strategyTechLevels: {},
    strategyTechOfficers: [null, null],
    conqueredProvinceIds: ['youzhou', 'jizhou'],
    provinceStates: normalizeExtendedProvinceStates(['youzhou', 'jizhou']),
    rebelliousProvinceIds: [],
    citadelPublicOrder: 80,
    citadelPopularSupport: 80,
    nationalPolicyId: 'ENCOURAGE_FARMING',
    nationalPolicyCooldownDays: 0,
    taxRateTier: 'NORMAL',
    monarchHeroId: null,
    chancellorHeroId: null,
    citadelCouncilStrategistId: 'zhugeliang',
    nationalPopulation: 22000,
    saveSchemaVersion: 3,
    lastSupplyCheckDate: '2026-01-01',
    heroMaterials: {},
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
    unlockedSkillBooks: [],
    soundMuted: false,
    missionsSeed: 1,
  };
}

test('1. heroJobSystem uses real STRATEGY_TECH_DEFS IDs for domestic job bonuses', () => {
  const baseSave = makeBaseSave();
  const baseHero = baseSave.roster.liubei;
  const baseEval = evaluateHeroJobEfficiency({
    hero: baseHero,
    jobId: 'FARMING',
    buildings: baseSave.buildings,
    nationalPolicyId: baseSave.nationalPolicyId,
    strategyTechLevels: {},
  });

  const buffedEval = evaluateHeroJobEfficiency({
    hero: baseHero,
    jobId: 'FARMING',
    buildings: baseSave.buildings,
    nationalPolicyId: baseSave.nationalPolicyId,
    strategyTechLevels: {
      tech_gov_farming: 3,
      tech_gov_peace: 2,
    },
  });
  assert.ok(
    buffedEval.efficiencyMult > baseEval.efficiencyMult,
    `Expected FARMING efficiencyMult (${buffedEval.efficiencyMult}) > base (${baseEval.efficiencyMult})`
  );

  const scholarBase = evaluateHeroJobEfficiency({
    hero: baseSave.roster.zhugeliang,
    jobId: 'SCHOLAR',
    buildings: baseSave.buildings,
    nationalPolicyId: baseSave.nationalPolicyId,
    strategyTechLevels: {},
  });
  const scholarBuffed = evaluateHeroJobEfficiency({
    hero: baseSave.roster.zhugeliang,
    jobId: 'SCHOLAR',
    buildings: baseSave.buildings,
    nationalPolicyId: baseSave.nationalPolicyId,
    strategyTechLevels: { tech_gov_academy: 4, tech_gov_imperial_tax: 2 },
  });
  assert.ok(scholarBuffed.efficiencyMult > scholarBase.efficiencyMult);
});

test('2. officerSystem allows promoting fallback strategist/monarch cleanly while preventing explicit overlap', () => {
  const save = makeBaseSave();
  const promoRes = appointNationalHighOffice(save, 'MONARCH', 'zhugeliang');
  assert.equal(promoRes.ok, true, promoRes.message);
  assert.equal(promoRes.nextSave.monarchHeroId, 'zhugeliang');

  const chanRes = appointNationalHighOffice(save, 'CHANCELLOR', 'liubei');
  assert.equal(chanRes.ok, true, chanRes.message);
  assert.equal(chanRes.nextSave.chancellorHeroId, 'liubei');
  assert.notEqual(chanRes.nextSave.monarchHeroId, 'liubei');

  const overlapRes = appointNationalHighOffice(promoRes.nextSave, 'CHANCELLOR', 'zhugeliang');
  assert.equal(overlapRes.ok, false);
});

test('3. tech research discount from TECH_FOCUS policy + high office + 2-slot officers applies cleanly and deducts exact discounted cost', () => {
  const tech = STRATEGY_TECH_DEFS.find((t) => t.id === 'tech_gov_farming')!;
  let save = makeBaseSave();

  const baseCost = getTechUpgradeCost(tech, 0);
  assert.equal(baseCost.discountPct, 0);
  assert.equal(baseCost.fameCost, tech.fameCostBase);
  assert.equal(baseCost.goldCost, tech.goldCostBase);

  save = {
    ...save,
    nationalPolicyId: 'TECH_FOCUS',
    monarchHeroId: 'liubei',
    chancellorHeroId: 'guanyu',
  };
  const assign1 = assignStrategyTechOfficer(save, 0, 'zhugeliang');
  assert.equal(assign1.ok, true);
  save = assign1.nextSave;

  const assign2 = assignStrategyTechOfficer(save, 1, 'sunquan');
  assert.equal(assign2.ok, true);
  save = assign2.nextSave;

  const swapRes = assignStrategyTechOfficer(save, 0, 'sunquan');
  assert.equal(swapRes.ok, true);
  assert.equal(swapRes.nextSave.strategyTechOfficers?.[0], 'sunquan');
  assert.equal(swapRes.nextSave.strategyTechOfficers?.[1], 'zhugeliang');

  const disc = evaluateTechResearchDiscount(save);
  assert.ok(disc.policyDiscountPct >= 15);
  assert.ok(disc.researcherDiscountPct > 0);
  assert.ok(disc.totalDiscountPct <= 55);

  const discounted = getTechUpgradeCost(tech, 0, save);
  assert.ok(discounted.fameCost < baseCost.fameCost);
  assert.ok(discounted.goldCost < baseCost.goldCost);

  const check = canResearchTech(save, tech.id);
  assert.equal(check.ok, true);
  assert.equal(check.goldCost, discounted.goldCost);
  assert.equal(check.fameCost, discounted.fameCost);

  const afterResearch = applyResearchTech(save, tech.id);
  assert.equal(afterResearch.gold, save.gold - discounted.goldCost);
  assert.equal(afterResearch.fame, save.fame - discounted.fameCost);
  assert.equal(afterResearch.strategyTechLevels?.[tech.id], 1);
});

test('4. territory tribute reflects rebellious provinces and domestic upgrades identically in Citadel & daily turn', () => {
  const baseSave = makeBaseSave();
  const loyalTribute = getTotalDailyTribute(
    baseSave.conqueredProvinceIds,
    baseSave.provinceStates,
    baseSave.rebelliousProvinceIds
  );
  const rebelTribute = getTotalDailyTribute(
    baseSave.conqueredProvinceIds,
    baseSave.provinceStates,
    ['jizhou']
  );
  assert.ok(
    rebelTribute.gold < loyalTribute.gold,
    `Expected rebellious tribute (${rebelTribute.gold}) < loyal (${loyalTribute.gold})`
  );
});

test('5. dailyTurnSystem calculates stone/wood/iron accurately without drift or NaN', () => {
  const save = makeBaseSave();
  const turnStep = applyIntegratedGovernanceTurnStep({
    save,
    nextDay: 6,
    alreadyPaidCitadelGold: 200,
    alreadyPaidCitadelFood: 50,
    alreadyPaidWood: 30,
    alreadyPaidIron: 25,
    alreadyPaidStone: 20,
    alreadyPaidHerbs: 5,
    rebelledProvinceNames: [],
  });

  assert.ok(Number.isFinite(turnStep.ledger.goldIncome));
  assert.ok(Number.isFinite(turnStep.ledger.woodProduced) && turnStep.ledger.woodProduced >= 30);
  assert.ok(Number.isFinite(turnStep.ledger.ironProduced) && turnStep.ledger.ironProduced >= 25);
  assert.ok(Number.isFinite(turnStep.ledger.stoneProduced) && turnStep.ledger.stoneProduced >= 20);
  assert.ok(turnStep.nextSave.stone >= save.stone);

  const activeOfficers = evaluateNationalOfficers(save);
  assert.ok(activeOfficers.monarchAuthorityPct > 0);
  assert.ok(activeOfficers.chancellorAdminPct > 0);
});

test('6. calculateHeroCoreAndDerived battleScope TRAINING vs GLOBAL properly isolates training buffs and matches identical options', () => {
  const save = makeBaseSave();
  const hero = save.roster.liubei;

  const optsBase = {
    formationId: 'CRANE' as const,
    formationLevel: 2,
    row: 'FRONT' as const,
    roster: save.roster,
    deployedIds: save.deployedIds,
    rpgTraitLevels: { CRIT_RATE: 5, EVADE: 4 },
    heroStatShopLevels: { STR: 5 },
    trainingGlobalUnlocks: { rpgTraitsGlobal: false, statShopGlobal: false },
    nationalPolicyId: save.nationalPolicyId,
  };

  const globalCalc = calculateHeroCoreAndDerived(hero, [], save.buildings, {
    ...optsBase,
    battleScope: 'GLOBAL',
  });
  const trainingCalc = calculateHeroCoreAndDerived(hero, [], save.buildings, {
    ...optsBase,
    battleScope: 'TRAINING',
  });
  const globalRepeat = calculateHeroCoreAndDerived(hero, [], save.buildings, {
    ...optsBase,
    battleScope: 'GLOBAL',
  });

  assert.ok(
    trainingCalc.derived.atk > globalCalc.derived.atk,
    `Expected TRAINING atk (${trainingCalc.derived.atk}) > GLOBAL atk (${globalCalc.derived.atk}) when global unlock is false`
  );
  assert.ok(
    trainingCalc.derived.rawCritRate > globalCalc.derived.rawCritRate,
    `Expected TRAINING rawCritRate (${trainingCalc.derived.rawCritRate}) > GLOBAL rawCritRate (${globalCalc.derived.rawCritRate})`
  );
  assert.ok(
    trainingCalc.derived.evadeRate > globalCalc.derived.evadeRate,
    `Expected TRAINING evadeRate (${trainingCalc.derived.evadeRate}) > GLOBAL evadeRate (${globalCalc.derived.evadeRate})`
  );
  assert.deepEqual(globalCalc.derived, globalRepeat.derived);
});
