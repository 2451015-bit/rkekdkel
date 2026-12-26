import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_TEMPLATES, TROOP_CLASSES } from '../data/gameData';
import { SPECIAL_REGIMENTS } from '../data/specialRegiments';
import { STRATEGIC_FLAGS } from '../data/strategicFlags';
import { WAR_ARTS } from '../data/warArts';
import { GameSaveState, HeroInstance, TroopClassId } from '../types/game';
import {
  INITIAL_MILITARY_FUND,
  INITIAL_MUNITIONS,
  applyBattleTroopLossesToRoster,
  canAffordFinanceCost,
  computeBattleLordFinanceLoot,
  computeEfficiencyDiscounts,
  computeExpeditionSupplyCost,
  computeFinanceLedgerCategoryTotals,
  computeHeroMaxTroops,
  computeHeroStipend,
  computeHeroTroopUpkeep,
  computeLordFinanceSnapshot,
  craftMunitionsFromCitadelOnSave,
  getFormationNurtureFinanceCost,
  getHeroStatShopFinanceCost,
  getJointTrainingFinanceCost,
  getSpecialRegimentDevCost,
  getTrainingActionCost,
  getTroopClassDevCost,
  migrateLegacyFinanceSave,
  replenishAllHeroTroopsOnSave,
  replenishHeroTroopsOnSave,
  settleDailyLordFinanceOnSave,
  spendFinanceCostOnSave,
} from '../systems/domestic/lordFinanceSystem';
import { applyIntegratedGovernanceTurnStep } from '../systems/simulation/dailyTurnSystem';
import { shouldFlushSaveImmediately } from './savePersistence';

function makeHero(id: string, overrides: Partial<HeroInstance> = {}): HeroInstance {
  const tpl = HERO_TEMPLATES[id] ?? Object.values(HERO_TEMPLATES)[0];
  return {
    id: tpl.id,
    level: 10,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    promotionTier: 0,
    elementLevel: 1,
    affection: 10,
    legendAwakened: false,
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
    equippedItems: {},
    baseSkillIds: ['slash'],
    equippedSkillIds: [],
    learnedSkillIds: [],
    skillLevels: {},
    activeTraits: [],
    kills: 0,
    battlesWon: 0,
    awakenedTraitUnlocked: false,
    ...overrides,
  };
}

function makeBaseSave(overrides: Partial<GameSaveState> = {}): GameSaveState {
  const roster = overrides.roster ?? {
    liubei: makeHero('liubei', { level: 5, troopClass: 'shield_infantry' }),
    guanyu: makeHero('guanyu', { level: 5, troopClass: 'spearman' }),
    zhangfei: makeHero('zhangfei', { level: 5, troopClass: 'light_cavalry' }),
  };
  return {
    started: true,
    saveSchemaVersion: 3,
    day: 1,
    canAdvanceDay: true,
    gold: 1200,
    fame: 500,
    wood: 120,
    iron: 120,
    stone: 120,
    food: 500,
    herbs: 60,
    militaryFund: INITIAL_MILITARY_FUND,
    munitions: INITIAL_MUNITIONS,
    lastFinanceSettleDay: 1,
    financeLedger: [],
    financeShortageState: { stipendShortageDays: 0, supplyShortageDays: 0 },
    refinementStones: 20,
    classManuals: 20,
    giftWine: 5,
    recruitTickets: 5,
    promotionSeals: 5,
    roster,
    deployedIds: Object.keys(roster).slice(0, 3),
    formationId: 'PURSUIT',
    formationLevels: {},
    formationSlots: Object.keys(roster)
      .slice(0, 3)
      .map((heroId, idx) => ({ heroId, row: idx === 0 ? 'FRONT' : 'BACK' })),
    inventory: [],
    bonds: {},
    buildings: {
      grand_citadel: 1,
      war_academy: 0,
      imperial_forge: 0,
      lumber_mill: 1,
      iron_mine: 1,
      stone_quarry: 1,
      granary_mill: 1,
      alchemy_hall: 0,
      barracks: 1,
      royal_stable: 0,
      merchant_guild: 1,
      cathedral: 0,
      apothecary_hall: 0,
      book_hall: 0,
      shadow_pavilion: 0,
      war_shrine: 0,
      windmill: 0,
    },
    conqueredProvinceIds: [],
    provinceStates: {},
    rebelliousProvinceIds: [],
    strategyTechLevels: {},
    nationalPolicyId: 'ENCOURAGE_FARMING',
    nationalPolicyCooldownDays: 0,
    taxRateTier: 'NORMAL',
    monarchHeroId: 'liubei',
    chancellorHeroId: null,
    missionsSeed: 1,
    battleHistory: [],
    ...overrides,
  } as GameSaveState;
}

// 1. 장수 봉록 정산 테스트
test('1. hero stipend differentiates grade, office, promotion, excludes monarch stipend surcharge, and avoids duplicates', () => {
  const save = makeBaseSave({
    monarchHeroId: 'liubei',
    chancellorHeroId: 'zhugeliang',
    roster: {
      liubei: makeHero('liubei', { level: 10, promotionTier: 2 }),
      zhugeliang: makeHero('zhugeliang', { level: 10, promotionTier: 2 }),
      guanyu: makeHero('guanyu', { level: 10, promotionTier: 0 }),
    },
  });

  const monarchStipend = computeHeroStipend(save.roster.liubei, save);
  const chancellorStipend = computeHeroStipend(save.roster.zhugeliang, save);
  const regularStipend = computeHeroStipend(save.roster.guanyu, save);

  assert.equal(monarchStipend.officeTitle, '군주');
  assert.equal(chancellorStipend.officeTitle, '대승상');
  assert.ok(chancellorStipend.stipendGold > monarchStipend.stipendGold, 'chancellor office adds stipend');
  assert.ok(chancellorStipend.stipendGold > regularStipend.stipendGold, 'higher office + promo yields higher stipend');
  assert.equal(regularStipend.deploymentAllowanceGold, 0, 'deployment allowance is off by default (no double charge)');

  const snap = computeLordFinanceSnapshot(save);
  assert.equal(snap.totalHeroes, 3);
  const sumStipend = snap.heroBreakdowns.reduce((acc, h) => acc + h.stipendGold, 0);
  assert.equal(snap.expenses.heroStipendTotal, sumStipend);

  const biggerSave = makeBaseSave({
    roster: {
      ...save.roster,
      zhangfei: makeHero('zhangfei', { level: 10 }),
      zhaoyun: makeHero('zhaoyun', { level: 10 }),
    },
  });
  const biggerSnap = computeLordFinanceSnapshot(biggerSave);
  assert.ok(biggerSnap.expenses.heroStipendTotal > snap.expenses.heroStipendTotal, 'more heroes increase total stipend');
});

// 2. 장수별 병력 유지비 테스트 (병력 수 비례)
test('2. per-hero troop upkeep scales proportionally with currentTroops and syncs replenish/battle losses', () => {
  const baseSave = makeBaseSave();
  const discounts = computeEfficiencyDiscounts(baseSave);
  const maxTroops = computeHeroMaxTroops(baseSave.roster.guanyu, baseSave);

  const fullHero = { ...baseSave.roster.guanyu, currentTroops: maxTroops, maxTroops };
  const halfHero = { ...baseSave.roster.guanyu, currentTroops: Math.round(maxTroops * 0.5), maxTroops };
  const zeroHero = { ...baseSave.roster.guanyu, currentTroops: 0, maxTroops };

  const fullUpkeep = computeHeroTroopUpkeep(fullHero, baseSave, discounts);
  const halfUpkeep = computeHeroTroopUpkeep(halfHero, baseSave, discounts);
  const zeroUpkeep = computeHeroTroopUpkeep(zeroHero, baseSave, discounts);

  assert.ok(fullUpkeep.troopGoldUpkeep > halfUpkeep.troopGoldUpkeep);
  assert.ok(fullUpkeep.troopFoodUpkeep > halfUpkeep.troopFoodUpkeep);
  assert.equal(zeroUpkeep.troopGoldUpkeep, 0);
  assert.equal(zeroUpkeep.troopFoodUpkeep, 0);

  // 전투 손실 반영 (15% 부상병 보존 하한)
  const damagedRoster = applyBattleTroopLossesToRoster(baseSave.roster, baseSave, {
    guanyu: 0.4,
    zhangfei: 0.0,
  });
  assert.equal(damagedRoster.guanyu.currentTroops, Math.round(damagedRoster.guanyu.maxTroops! * 0.4));
  assert.equal(damagedRoster.zhangfei.currentTroops, Math.round(damagedRoster.zhangfei.maxTroops! * 0.15));

  // 개별 보충 및 전군 보충
  const saveDamaged = makeBaseSave({ roster: damagedRoster });
  const repOne = replenishHeroTroopsOnSave(saveDamaged, 'guanyu');
  assert.equal(repOne.ok, true);
  assert.equal(repOne.nextSave.roster.guanyu.currentTroops, repOne.nextSave.roster.guanyu.maxTroops);
  assert.ok(repOne.nextSave.gold < saveDamaged.gold);
  assert.ok((repOne.nextSave.food ?? 0) < (saveDamaged.food ?? 0));

  const repAll = replenishAllHeroTroopsOnSave(repOne.nextSave);
  assert.equal(repAll.ok, true);
  assert.equal(repAll.nextSave.roster.zhangfei.currentTroops, repAll.nextSave.roster.zhangfei.maxTroops);
});

// 3. 병종 등급별 유지비 차등 테스트
test('3. upkeep tiers differentiate STANDARD < ELITE < SPECIAL (plus munitions upkeep)', () => {
  const tier1Class = Object.keys(TROOP_CLASSES).find((k) => TROOP_CLASSES[k as TroopClassId].tier === 1) as TroopClassId;
  const tier2Class = Object.keys(TROOP_CLASSES).find((k) => TROOP_CLASSES[k as TroopClassId].tier === 2) as TroopClassId;
  const regId = SPECIAL_REGIMENTS[0].id;

  const save = makeBaseSave({
    specialRegiments: {
      [regId]: { unlocked: true, level: 4, progress: 0, assignedHeroId: 'zhaoyun' },
    },
    roster: {
      h_std: makeHero('guanyu', { troopClass: tier1Class, currentTroops: 600 }),
      h_elt: makeHero('guanyu', { troopClass: tier2Class, currentTroops: 600 }),
      zhaoyun: makeHero('zhaoyun', { troopClass: tier2Class, currentTroops: 600 }),
    },
  });
  const d = computeEfficiencyDiscounts(save);
  const stdU = computeHeroTroopUpkeep(save.roster.h_std, save, d);
  const eltU = computeHeroTroopUpkeep(save.roster.h_elt, save, d);
  const spcU = computeHeroTroopUpkeep(save.roster.zhaoyun, save, d);

  assert.equal(stdU.upkeepTier, 'STANDARD');
  assert.equal(eltU.upkeepTier, 'ELITE');
  assert.equal(spcU.upkeepTier, 'SPECIAL');

  assert.ok(eltU.troopGoldUpkeep > stdU.troopGoldUpkeep);
  assert.ok(spcU.troopGoldUpkeep > eltU.troopGoldUpkeep);
  assert.ok(spcU.troopFoodUpkeep > eltU.troopFoodUpkeep);
  assert.equal(stdU.munitionsUpkeep, 0);
  assert.ok(eltU.munitionsUpkeep >= 1);
  assert.ok(spcU.munitionsUpkeep >= 2);
});

// 4. 특수 병종 개발비 테스트
test('4. troop class and special regiment dev costs require militaryFund/munitions and respond to war art discounts', () => {
  const regId = SPECIAL_REGIMENTS[0].id;
  const tier2Class = Object.keys(TROOP_CLASSES).find((k) => TROOP_CLASSES[k as TroopClassId].tier === 2 && !TROOP_CLASSES[k as TroopClassId].exclusiveHeroId) as TroopClassId;
  const baseSave = makeBaseSave();
  const discountedSave = makeBaseSave({
    warArts: {
      [WAR_ARTS[0].id]: { unlocked: true, level: 8, progress: 0 },
      [WAR_ARTS[1].id]: { unlocked: true, level: 8, progress: 0 },
    },
  });

  const clsBase = getTroopClassDevCost(tier2Class, baseSave);
  const clsDisc = getTroopClassDevCost(tier2Class, discountedSave);
  assert.ok(clsBase.militaryFundCost > 0 && clsBase.munitionsCost > 0);
  assert.ok(clsDisc.militaryFundCost < clsBase.militaryFundCost);

  const regBase = getSpecialRegimentDevCost(regId, true, 1, baseSave);
  const regDisc = getSpecialRegimentDevCost(regId, true, 1, discountedSave);
  assert.ok(regBase.militaryFundCost > 0 && regBase.munitionsCost > 0);
  assert.ok(regDisc.militaryFundCost < regBase.militaryFundCost);
  assert.ok(regDisc.munitionsCost < regBase.munitionsCost);

  const trainCost = getSpecialRegimentDevCost(regId, false, 2, baseSave);
  assert.ok(trainCost.militaryFundCost > 0 && trainCost.munitionsCost > 0);
});

// 5. 연무장 비용 테스트
test('5. training ground costs vary by training kind and hero level', () => {
  const save = makeBaseSave();
  const basic = getTrainingActionCost('BASIC', 5, save);
  const adv = getTrainingActionCost('ADVANCED', 5, save);
  const spec = getTrainingActionCost('SPECIALIZED', 5, save);
  const fac = getTrainingActionCost('FACILITY', 5, save);
  const special = getTrainingActionCost('SPECIAL', 5, save);
  const advHigh = getTrainingActionCost('ADVANCED', 25, save);

  assert.ok((basic.gold ?? 0) > 0 && !basic.militaryFund && !basic.munitions);
  assert.ok((adv.gold ?? 0) > 0 && (adv.militaryFund ?? 0) > 0);
  assert.ok((spec.gold ?? 0) > 0 && (spec.munitions ?? 0) > 0);
  assert.ok((fac.militaryFund ?? 0) > 0 && (fac.munitions ?? 0) > 0);
  assert.ok((special.gold ?? 0) > 0 && (special.militaryFund ?? 0) > 0 && (special.munitions ?? 0) > 0);
  assert.ok((advHigh.gold ?? 0) > (adv.gold ?? 0));
});

// 6. 출정 군량 차감 테스트
test('6. expedition supply cost differentiates normal, long-range, special, defense, and protects low-food beginners', () => {
  const save = makeBaseSave({ food: 200 });
  const normal = computeExpeditionSupplyCost({ difficulty: 2 }, save);
  const longRange = computeExpeditionSupplyCost({ difficulty: 7, provinceId: 'yizhou' }, save);
  const special = computeExpeditionSupplyCost({ difficulty: 5, towerFloor: 3 }, save);
  const defense = computeExpeditionSupplyCost({ difficulty: 4, isCitadelDefense: true }, save);
  const brokeStarter = computeExpeditionSupplyCost({ difficulty: 1 }, makeBaseSave({ food: 3 }));

  assert.equal(defense.foodCost, 0);
  assert.ok(longRange.foodCost > normal.foodCost);
  assert.ok(special.foodCost > normal.foodCost);
  assert.equal(brokeStarter.isFreeStarterSupply, true);
  assert.equal(brokeStarter.foodCost, 0);

  const lootWin = computeBattleLordFinanceLoot({ difficulty: 6, provinceId: 'yizhou' }, true);
  const lootLoss = computeBattleLordFinanceLoot({ difficulty: 6 }, false);
  assert.ok(lootWin.militaryFundEarned > lootLoss.militaryFundEarned);
  assert.ok(lootWin.munitionsEarned > lootLoss.munitionsEarned);
});

// 7. 자원 부족 시 구매/훈련 차단 테스트
test('7. insufficient resources block spend without allowing negative balances', () => {
  const poorSave = makeBaseSave({ gold: 20, militaryFund: 10, food: 5, munitions: 1 });
  const check = canAffordFinanceCost(poorSave, { gold: 100, militaryFund: 50, food: 20, munitions: 10 });
  assert.equal(check.ok, false);
  assert.equal(check.missing.length, 4);

  const res = spendFinanceCostOnSave(
    poorSave,
    { gold: 100, militaryFund: 50 },
    { category: 'TRAINING', label: '차단 테스트' }
  );
  assert.equal(res.ok, false);
  assert.equal(res.nextSave.gold, 20);
  assert.equal(res.nextSave.militaryFund, 10);
});

// 8. 동일 날짜 중복 정산 방지 테스트
test('8. daily settlement is idempotent for same day and never deserts heroes on stipend shortage', () => {
  const save = makeBaseSave({ day: 1, lastFinanceSettleDay: 1, gold: 20 });
  const first = settleDailyLordFinanceOnSave(save, 2);
  assert.equal(first.skipped, false);
  assert.equal(first.nextSave.lastFinanceSettleDay, 2);
  assert.ok(first.nextSave.gold >= 0);
  assert.equal(Object.keys(first.nextSave.roster).length, Object.keys(save.roster).length, 'no hero desertion on shortage');

  const second = settleDailyLordFinanceOnSave(first.nextSave, 2);
  assert.equal(second.skipped, true);
  assert.equal(second.nextSave.gold, first.nextSave.gold);
  assert.equal(second.nextSave.militaryFund, first.nextSave.militaryFund);
  assert.equal(second.nextSave.munitions, first.nextSave.munitions);
  assert.equal(second.nextSave.food, first.nextSave.food);
});

// 9. 저장/재로드 중복 차감 방지 및 즉시 저장 테스트
test('9. save/reload JSON round-trip preserves idempotency and triggers immediate flush', () => {
  const save = makeBaseSave({ day: 3, lastFinanceSettleDay: 3 });
  const settled = settleDailyLordFinanceOnSave(save, 4).nextSave;
  assert.equal(shouldFlushSaveImmediately(save, settled), true);

  const reloaded = JSON.parse(JSON.stringify(settled)) as GameSaveState;
  const retry = settleDailyLordFinanceOnSave(reloaded, 4);
  assert.equal(retry.skipped, true);
  assert.equal(retry.nextSave.gold, reloaded.gold);
  assert.equal(retry.nextSave.militaryFund, reloaded.militaryFund);
});

// 10. 구버전 세이브 마이그레이션 테스트
test('10. migrateLegacyFinanceSave populates missing finance fields and hero troops without wiping existing data', () => {
  const legacySave = makeBaseSave({
    day: 12,
    gold: 888,
    food: 333,
    conqueredProvinceIds: ['yizhou'],
    buildings: { ...makeBaseSave().buildings, imperial_forge: 3, iron_mine: 2 },
  });
  delete legacySave.militaryFund;
  delete legacySave.munitions;
  delete legacySave.lastFinanceSettleDay;
  delete legacySave.financeLedger;
  delete legacySave.financeShortageState;
  delete legacySave.roster.guanyu.currentTroops;

  const migrated = migrateLegacyFinanceSave(legacySave);
  assert.equal(migrated.gold, 888);
  assert.equal(migrated.food, 333);
  assert.ok((migrated.militaryFund ?? 0) > INITIAL_MILITARY_FUND);
  assert.ok((migrated.munitions ?? 0) > INITIAL_MUNITIONS);
  assert.equal(migrated.lastFinanceSettleDay, 12);
  assert.ok((migrated.roster.guanyu.currentTroops ?? 0) > 0);
  assert.equal(migrated.roster.guanyu.currentTroops, migrated.roster.guanyu.maxTroops);
});

// 11. 치소 시설/마구간/깃발/제작 효과 테스트
test('11. citadel buildings, stable, strategic flags, and munitions craft directly improve economy efficiency', () => {
  const lowSave = makeBaseSave();
  const highSave = makeBaseSave({
    buildings: {
      ...lowSave.buildings,
      grand_citadel: 5,
      granary_mill: 5,
      merchant_guild: 5,
      war_academy: 4,
      imperial_forge: 4,
      royal_stable: 4,
      iron_mine: 4,
    },
    conqueredProvinceIds: ['yizhou', 'jingzhou'],
    provinceStates: {
      yizhou: { order: 80, domesticLv: 3, agricultureLv: 3, commerceLv: 3 },
      jingzhou: { order: 80, domesticLv: 2, agricultureLv: 2, commerceLv: 2 },
    },
    strategicFlags: {
      [STRATEGIC_FLAGS[0].id]: { unlocked: true, level: 5, progress: 0 },
    },
  });

  const lowSnap = computeLordFinanceSnapshot(lowSave);
  const highSnap = computeLordFinanceSnapshot(highSave);
  assert.ok(highSnap.income.gold > lowSnap.income.gold);
  assert.ok(highSnap.income.food > lowSnap.income.food);
  assert.ok(highSnap.income.militaryFund > lowSnap.income.militaryFund);
  assert.ok(highSnap.income.munitions > lowSnap.income.munitions);
  assert.ok(highSnap.discounts.cavalryUpkeepDiscountPct > 0);
  assert.ok(highSnap.discounts.flagSupplyDiscountPct > 0);

  const crafted = craftMunitionsFromCitadelOnSave(lowSave, 'IRON_WOOD');
  assert.equal(crafted.ok, true);
  assert.ok((crafted.nextSave.munitions ?? 0) > (lowSave.munitions ?? 0));
  assert.equal(crafted.nextSave.iron, lowSave.iron - 10);
  assert.equal(crafted.nextSave.wood, lowSave.wood - 10);
});

// 12. 초반 / 중반 / 후반 다일 경제 밸런스 시뮬레이션
test('12. early/mid/late 10-day economy simulation stays finite, non-negative, and scales with expansion', () => {
  const runSim = (label: string, startSave: GameSaveState, dailyBattleWin: boolean) => {
    let cur = migrateLegacyFinanceSave(startSave);
    const startGold = cur.gold;
    const startFund = cur.militaryFund ?? 0;
    const startFood = cur.food ?? 0;
    const startMun = cur.munitions ?? 0;
    for (let i = 0; i < 10; i++) {
      const nextDay = cur.day + 1;
      const step = applyIntegratedGovernanceTurnStep({
        save: cur,
        nextDay,
        alreadyPaidCitadelGold: 60,
        alreadyPaidCitadelFood: 20,
        alreadyPaidWood: 10,
        alreadyPaidIron: 10,
        alreadyPaidStone: 10,
        alreadyPaidHerbs: 5,
        rebelledProvinceNames: [],
      });
      cur = { ...step.nextSave, day: nextDay };
      if (dailyBattleWin) {
        cur = {
          ...cur,
          gold: cur.gold + 180,
          militaryFund: (cur.militaryFund ?? 0) + 95,
          munitions: (cur.munitions ?? 0) + 14,
        };
      }
      assert.ok(Number.isFinite(cur.gold) && cur.gold >= 0);
      assert.ok(Number.isFinite(cur.food ?? 0) && (cur.food ?? 0) >= 0);
      assert.ok(Number.isFinite(cur.militaryFund ?? 0) && (cur.militaryFund ?? 0) >= 0);
      assert.ok(Number.isFinite(cur.munitions ?? 0) && (cur.munitions ?? 0) >= 0);
    }
    const snap = computeLordFinanceSnapshot(cur);
    const dGold = cur.gold - startGold;
    const dFund = (cur.militaryFund ?? 0) - startFund;
    const dFood = (cur.food ?? 0) - startFood;
    const dMun = (cur.munitions ?? 0) - startMun;
    console.log(
      `[SIM ${label}] day=${cur.day} heroes=${snap.totalHeroes} troops=${snap.totalTroops} ` +
        `gold=${startGold}->${cur.gold}(Δ${dGold >= 0 ? '+' : ''}${dGold}, net${snap.net.gold}/d) ` +
        `fund=${startFund}->${cur.militaryFund}(Δ${dFund >= 0 ? '+' : ''}${dFund}, net${snap.net.militaryFund}/d) ` +
        `food=${startFood}->${cur.food}(Δ${dFood >= 0 ? '+' : ''}${dFood}, net${snap.net.food}/d) ` +
        `mun=${startMun}->${cur.munitions}(Δ${dMun >= 0 ? '+' : ''}${dMun}, net${snap.net.munitions}/d) ` +
        `stipend=${snap.expenses.heroStipendTotal} upkeep=${snap.expenses.troopGoldUpkeep}/${snap.expenses.troopFoodUpkeep}/${snap.expenses.munitionsUpkeep} ` +
        `overheadGold=${snap.expenses.facilityUpkeepGold + snap.expenses.territoryAdminGold + snap.expenses.armyScaleSurchargeGold} ` +
        `overheadFund=${snap.expenses.totalMilitaryFundExpense} overheadMun=${snap.expenses.totalMunitionsExpense - snap.expenses.munitionsUpkeep}`
    );
    return { cur, snap, deltas: { dGold, dFund, dFood, dMun } };
  };

  const early = runSim('EARLY', makeBaseSave({ day: 1, gold: 800, food: 400 }), true);
  const mid = runSim(
    'MID',
    makeBaseSave({
      day: 20,
      gold: 2500,
      food: 1200,
      roster: {
        liubei: makeHero('liubei', { level: 18, promotionTier: 1 }),
        guanyu: makeHero('guanyu', { level: 18, promotionTier: 1 }),
        zhangfei: makeHero('zhangfei', { level: 18, promotionTier: 1 }),
        zhugeliang: makeHero('zhugeliang', { level: 18, promotionTier: 1 }),
        zhaoyun: makeHero('zhaoyun', { level: 18, promotionTier: 1 }),
        huangzhong: makeHero('huangzhong', { level: 16 }),
      },
      conqueredProvinceIds: ['yizhou'],
      provinceStates: { yizhou: { order: 82, domesticLv: 2, agricultureLv: 2, commerceLv: 2 } },
      buildings: {
        ...makeBaseSave().buildings,
        grand_citadel: 3,
        granary_mill: 3,
        merchant_guild: 3,
        war_academy: 2,
        imperial_forge: 2,
        royal_stable: 2,
      },
    }),
    true
  );
  const late = runSim(
    'LATE',
    makeBaseSave({
      day: 50,
      gold: 6000,
      food: 3000,
      specialRegiments: {
        [SPECIAL_REGIMENTS[0].id]: { unlocked: true, level: 6, progress: 0, assignedHeroId: 'zhaoyun' },
        [SPECIAL_REGIMENTS[1].id]: { unlocked: true, level: 5, progress: 0, assignedHeroId: 'guanyu' },
      },
      roster: {
        liubei: makeHero('liubei', { level: 30, promotionTier: 3 }),
        guanyu: makeHero('guanyu', { level: 30, promotionTier: 3 }),
        zhangfei: makeHero('zhangfei', { level: 30, promotionTier: 3 }),
        zhugeliang: makeHero('zhugeliang', { level: 30, promotionTier: 3 }),
        zhaoyun: makeHero('zhaoyun', { level: 30, promotionTier: 3 }),
        huangzhong: makeHero('huangzhong', { level: 28, promotionTier: 2 }),
        machao: makeHero('machao', { level: 28, promotionTier: 2 }),
        weiyan: makeHero('weiyan', { level: 26, promotionTier: 2 }),
        jiangwei: makeHero('jiangwei', { level: 25, promotionTier: 1 }),
        pangtong: makeHero('pangtong', { level: 25, promotionTier: 1 }),
      },
      conqueredProvinceIds: ['yizhou', 'jingzhou', 'liangzhou', 'sili'],
      provinceStates: {
        yizhou: { order: 85, domesticLv: 4, agricultureLv: 4, commerceLv: 4 },
        jingzhou: { order: 85, domesticLv: 4, agricultureLv: 4, commerceLv: 4 },
        liangzhou: { order: 80, domesticLv: 3, agricultureLv: 3, commerceLv: 3 },
        sili: { order: 80, domesticLv: 3, agricultureLv: 3, commerceLv: 3 },
      },
      buildings: {
        ...makeBaseSave().buildings,
        grand_citadel: 6,
        granary_mill: 6,
        merchant_guild: 6,
        war_academy: 5,
        imperial_forge: 5,
        royal_stable: 5,
        iron_mine: 5,
      },
    }),
    true
  );

  assert.ok(early.cur.gold > 0, 'early game remains financially viable');
  assert.ok(mid.snap.expenses.heroStipendTotal > early.snap.expenses.heroStipendTotal);
  assert.ok(late.snap.expenses.heroStipendTotal > mid.snap.expenses.heroStipendTotal);
  assert.ok(late.snap.expenses.munitionsUpkeep > 0);
  assert.ok(late.snap.income.militaryFund > mid.snap.income.militaryFund);
  assert.ok(late.snap.expenses.totalMilitaryFundExpense > mid.snap.expenses.totalMilitaryFundExpense);
  assert.ok(late.snap.expenses.armyScaleSurchargeGold > 0, 'late large army incurs logistics surcharge');
});

// 13. 특수 병종 다수 보유 시 유지비 체감 상승 + 0명 부대 유지비 면제
test('13. multiple unlocked special regiments escalate upkeep and zero-troop heroes pay no upkeep', () => {
  const regA = SPECIAL_REGIMENTS[0].id;
  const regB = SPECIAL_REGIMENTS[1].id;
  const regC = SPECIAL_REGIMENTS[2].id;
  const tier2Class = Object.keys(TROOP_CLASSES).find((k) => TROOP_CLASSES[k as TroopClassId].tier === 2) as TroopClassId;

  const oneRegSave = makeBaseSave({
    specialRegiments: {
      [regA]: { unlocked: true, level: 5, progress: 0, assignedHeroId: 'zhaoyun' },
    },
    roster: {
      zhaoyun: makeHero('zhaoyun', { troopClass: tier2Class, currentTroops: 900 }),
    },
  });
  const threeRegSave = makeBaseSave({
    specialRegiments: {
      [regA]: { unlocked: true, level: 5, progress: 0, assignedHeroId: 'zhaoyun' },
      [regB]: { unlocked: true, level: 5, progress: 0 },
      [regC]: { unlocked: true, level: 5, progress: 0 },
    },
    roster: {
      zhaoyun: makeHero('zhaoyun', { troopClass: tier2Class, currentTroops: 900 }),
    },
  });

  const snap1 = computeLordFinanceSnapshot(oneRegSave);
  const snap3 = computeLordFinanceSnapshot(threeRegSave);
  assert.equal(snap1.unlockedSpecialRegimentCount, 1);
  assert.equal(snap3.unlockedSpecialRegimentCount, 3);
  assert.ok(
    snap3.expenses.specialTroopGoldUpkeep > snap1.expenses.specialTroopGoldUpkeep,
    'holding more special regiments increases upkeep'
  );
  assert.ok(
    snap3.expenses.specialTroopMunitionsUpkeep >= snap1.expenses.specialTroopMunitionsUpkeep,
    'holding more special regiments increases munitions upkeep'
  );

  // 전멸(0명) 부대는 유지비 0
  const zeroTroopSave = makeBaseSave({
    specialRegiments: threeRegSave.specialRegiments,
    roster: {
      zhaoyun: makeHero('zhaoyun', { troopClass: tier2Class, currentTroops: 0 }),
    },
  });
  const snapZero = computeLordFinanceSnapshot(zeroTroopSave);
  assert.equal(snapZero.expenses.specialTroopGoldUpkeep, 0);
  assert.equal(snapZero.expenses.specialTroopFoodUpkeep, 0);
  assert.equal(snapZero.expenses.specialTroopMunitionsUpkeep, 0);
});

// 14. 병력 손실 악용 방지 (진입 병력 이상 복제/회복 차단)
test('14. battle loss sync never heals or clones troops above entered currentTroops', () => {
  const save = makeBaseSave();
  const maxTroops = computeHeroMaxTroops(save.roster.guanyu, save);
  const lowTroopHero = { ...save.roster.guanyu, currentTroops: 120, maxTroops };
  const zeroTroopHero = { ...save.roster.zhangfei, currentTroops: 0, maxTroops };

  const nextRoster = applyBattleTroopLossesToRoster(
    { ...save.roster, guanyu: lowTroopHero, zhangfei: zeroTroopHero },
    save,
    { guanyu: 0.9, zhangfei: 0.5 }
  );
  assert.equal(nextRoster.guanyu.currentTroops, 120, 'cannot heal above pre-battle currentTroops');
  assert.equal(nextRoster.zhangfei.currentTroops, 0, '0 troops cannot magically spawn wounded floor');
});

// 15. 비상 무료 보급 반복 악용 차단 (1일 1회 제한)
test('15. emergency free starter supply is capped once per day and penalizes repeat empty-food sorties', () => {
  const brokeDay5 = makeBaseSave({ day: 5, food: 0, financeShortageState: { stipendShortageDays: 0, supplyShortageDays: 0 } });
  const first = computeExpeditionSupplyCost({ difficulty: 1 }, brokeDay5);
  assert.equal(first.isFreeStarterSupply, true);
  assert.equal(first.repeatEmptyFoodPenalty, false);
  assert.equal(first.foodCost, 0);

  const afterFirst = makeBaseSave({
    day: 5,
    food: 0,
    financeShortageState: { stipendShortageDays: 0, supplyShortageDays: 0, lastEmergencySupplyDay: 5 },
  });
  const second = computeExpeditionSupplyCost({ difficulty: 1 }, afterFirst);
  assert.equal(second.isFreeStarterSupply, false);
  assert.equal(second.repeatEmptyFoodPenalty, true);
  assert.equal(second.foodCost, 0);

  // 다음 날에는 다시 1회 보호 허용
  const nextDay = makeBaseSave({
    day: 6,
    food: 0,
    financeShortageState: { stipendShortageDays: 0, supplyShortageDays: 0, lastEmergencySupplyDay: 5 },
  });
  const third = computeExpeditionSupplyCost({ difficulty: 1 }, nextDay);
  assert.equal(third.isFreeStarterSupply, true);
  assert.equal(third.repeatEmptyFoodPenalty, false);
});

// 16. UI 표시 비용 ↔ 실제 차감 일치 (병법 할인 포함)
test('16. shared training/joint/formation/regiment cost helpers match actual spend deductions and reflect war art discounts', () => {
  const baseSave = makeBaseSave({ gold: 2000, militaryFund: 1000, munitions: 200 });
  const warArtSave = makeBaseSave({
    gold: 2000,
    militaryFund: 1000,
    munitions: 200,
    warArts: {
      [WAR_ARTS[0].id]: { unlocked: true, level: 10, progress: 0 },
      [WAR_ARTS[1].id]: { unlocked: true, level: 10, progress: 0 },
    },
  });

  const shopBase = getHeroStatShopFinanceCost(120, 40, 2, baseSave);
  const shopDisc = getHeroStatShopFinanceCost(120, 40, 2, warArtSave);
  assert.ok(shopDisc.warArtDiscountPct > 0);
  assert.ok(shopDisc.militaryFund <= shopBase.militaryFund);

  const jtBase = getJointTrainingFinanceCost(15, 15, baseSave);
  const jtDisc = getJointTrainingFinanceCost(15, 15, warArtSave);
  assert.ok(jtDisc.munitions <= jtBase.munitions);

  const formScroll = getFormationNurtureFinanceCost(10, 'SCROLL', 120, 0, baseSave);
  const formBuy = getFormationNurtureFinanceCost(10, 'BUY', 260, 2, baseSave);
  assert.equal(formScroll.militaryFund, 0);
  assert.ok(formBuy.militaryFund > 0);

  const spend = spendFinanceCostOnSave(
    warArtSave,
    { gold: shopDisc.gold, militaryFund: shopDisc.militaryFund },
    { category: 'TRAINING', label: '능력치 교범 구매' }
  );
  assert.equal(spend.ok, true);
  assert.equal(spend.nextSave.gold, warArtSave.gold - shopDisc.gold);
  assert.equal(spend.nextSave.militaryFund, (warArtSave.militaryFund ?? 0) - shopDisc.militaryFund);
});

// 17. 통합 재정 원장 카테고리별 누적 집계 검증
test('17. computeFinanceLedgerCategoryTotals aggregates training, troop dev, supply, replenish, battle rewards, and craft accurately', () => {
  const totals = computeFinanceLedgerCategoryTotals([
    { id: '1', day: 2, category: 'TRAINING', label: '훈련', goldDelta: -100, militaryFundDelta: -30, munitionsDelta: -8 },
    { id: '2', day: 2, category: 'TROOP_DEVELOPMENT', label: '병종 해금', goldDelta: -350, militaryFundDelta: -160, munitionsDelta: -22 },
    { id: '3', day: 2, category: 'EXPEDITION_SUPPLY', label: '원정 보급', foodDelta: -35 },
    { id: '4', day: 2, category: 'TROOP_REPLENISH', label: '보충', goldDelta: -40, foodDelta: -50 },
    { id: '5', day: 2, category: 'BATTLE_REWARD', label: '전리품', goldDelta: 200, militaryFundDelta: 90, munitionsDelta: 12 },
    { id: '6', day: 2, category: 'MUNITIONS_CRAFT', label: '제작', munitionsDelta: 20 },
  ]);
  assert.equal(totals.trainingGold, 100);
  assert.equal(totals.trainingFund, 30);
  assert.equal(totals.trainingMunitions, 8);
  assert.equal(totals.troopDevGold, 350);
  assert.equal(totals.troopDevFund, 160);
  assert.equal(totals.troopDevMunitions, 22);
  assert.equal(totals.supplyFood, 35);
  assert.equal(totals.replenishGold, 40);
  assert.equal(totals.replenishFood, 50);
  assert.equal(totals.battleRewardGold, 200);
  assert.equal(totals.battleRewardFund, 90);
  assert.equal(totals.battleRewardMunitions, 12);
  assert.equal(totals.munitionsCraftGain, 20);
});

