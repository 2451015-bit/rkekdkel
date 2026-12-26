import { PROVINCE_DEFS } from '../../data/strategyExpansionData';
import {
  GameSaveState,
  NationalDailyLedger,
  NationalMilitaryState,
  ProvinceControlState,
} from '../../types/game';
import { computeNationalEconomySnapshot } from '../domestic/economySystem';
import { TAX_RATE_DEFS } from '../domestic/taxationSystem';
import { evaluateNationalOfficers } from '../governance/officerSystem';
import { getActiveNationalPolicy } from '../governance/policySystem';
import { computeMaxTroopCapacity, normalizeNationalMilitary } from '../military/militarySystem';
import { advanceHeroDomesticJobsOnDay } from '../rpg/heroProficiencySystem';
import { advanceItemEconomyOnDay } from '../items/itemEconomySystem';
import { normalizeExtendedProvinceStates } from '../territory/territorySystem';
import { advanceCaravanTaxOnDay } from '../domestic/caravanTaxSystem';
import { advanceStableFeedStorageOnDay } from '../domestic/stableFeedSystem';
import { advanceChisoIndustryOnDay } from '../domestic/chisoIndustrySystem';
import { settleDailyLordFinanceOnSave } from '../domestic/lordFinanceSystem';

export interface NationalOverviewSummary {
  gold: number;
  food: number;
  population: number;
  activeTroops: number;
  maxTroopCapacity: number;
  troopProficiency: number;
  morale: number;
  supplyReadinessPct: number;
  controlledProvincesCount: number;
  dailyFoodProd: number;
  dailyGoldIncome: number;
  dailyGoldExpense: number;
  dailyFoodUpkeep: number;
  netGold: number;
  netFood: number;
  avgPublicOrder: number;
  avgPopularSupport: number;
  techTotalLevel: number;
  techMaxLevel: number;
  policyName: string;
  policyCooldownDays: number;
  taxRateName: string;
  monarchName: string | null;
  chancellorName: string | null;
  assignedJobCount: number;
  shortageWarnings: string[];
}

export function computeNationalOverview(
  save: GameSaveState,
  citadelBaseBuffs?: { dailyGold: number; dailyFood?: number; dailyWood: number; dailyIron: number; dailyStone: number; dailyHerbs?: number },
  tribute?: { gold: number; wood: number; iron: number; stoneMat: number }
): NationalOverviewSummary {
  const econ = computeNationalEconomySnapshot(save, citadelBaseBuffs, tribute);
  const mil = normalizeNationalMilitary(save);
  const policy = getActiveNationalPolicy(save.nationalPolicyId);
  const officers = evaluateNationalOfficers(save);
  const taxDef = TAX_RATE_DEFS[save.taxRateTier ?? 'NORMAL'] ?? TAX_RATE_DEFS.NORMAL;

  return {
    gold: save.gold,
    food: save.food ?? 0,
    population: econ.totalPopulation,
    activeTroops: mil.activeTroops,
    maxTroopCapacity: mil.maxTroopCapacity,
    troopProficiency: mil.troopProficiency,
    morale: mil.morale,
    supplyReadinessPct: mil.supplyReadinessPct,
    controlledProvincesCount: (save.conqueredProvinceIds ?? []).length,
    dailyFoodProd: econ.totalFoodProd,
    dailyGoldIncome: econ.totalGoldIncome,
    dailyGoldExpense: econ.troopGoldUpkeep,
    dailyFoodUpkeep: econ.troopFoodUpkeep,
    netGold: econ.netGold,
    netFood: econ.netFood,
    avgPublicOrder: econ.avgPublicOrder,
    avgPopularSupport: econ.avgPopularSupport,
    techTotalLevel: econ.totalTechLevel,
    techMaxLevel: econ.maxTechLevel,
    policyName: policy.name,
    policyCooldownDays: Math.max(0, save.nationalPolicyCooldownDays ?? 0),
    taxRateName: taxDef.name,
    monarchName: officers.monarchHeroId,
    chancellorName: officers.chancellorHeroId,
    assignedJobCount: officers.totalAssignedJobs,
    shortageWarnings: econ.shortageWarnings,
  };
}

/**
 * 10단계 통합 일일 턴 (중복 지급 방지 — App.tsx applyAdvanceDayState 이후 1회 통합 정산):
 * 1. 지역 생산 → 2. 시설/농상 생산 → 3. 세금 및 상업 수입 → 4. 병력 유지비 및 식량 소비 →
 * 5. 장수 직무 경험치 → 6. 장수 숙련도·비전투 RPG 성장 → 7. 시설/인구/수용량 갱신 →
 * 8. 지역 민심·치안 변화 → 9. 반란 및 재해/결핍 판정 → 10. 국가 재정·국력·결산 보고 업데이트
 */
export function applyIntegratedGovernanceTurnStep(params: {
  save: GameSaveState;
  nextDay: number;
  alreadyPaidCitadelGold: number;
  alreadyPaidCitadelFood: number;
  alreadyPaidWood: number;
  alreadyPaidIron: number;
  alreadyPaidStone: number;
  alreadyPaidHerbs: number;
  rebelledProvinceNames: string[];
}): { nextSave: GameSaveState; ledger: NationalDailyLedger } {
  const { save, nextDay, rebelledProvinceNames } = params;
  const policy = getActiveNationalPolicy(save.nationalPolicyId);
  const taxDef = TAX_RATE_DEFS[save.taxRateTier ?? 'NORMAL'] ?? TAX_RATE_DEFS.NORMAL;
  const officers = evaluateNationalOfficers(save);

  // Step 1~4: 경제 순환 산출 (App.tsx의 기존 buffs/tribute 지급분은 제외하여 0% 중복 지급!)
  const econ = computeNationalEconomySnapshot(save);
  const netIntegratedGold =
    econ.taxGoldIncome + econ.commerceGoldProd + econ.regionalGoldProd - econ.troopGoldUpkeep;
  // region/job food = econ.totalFoodProd (base 치소 둔전+농업관+영토) - troopFoodUpkeep
  const netIntegratedFood = econ.totalFoodProd - econ.troopFoodUpkeep;

  // Step 5~6: 장수 직무 경험치·숙련도·비전투 RPG 성장
  const jobAdvance = advanceHeroDomesticJobsOnDay({
    roster: save.roster,
    nationalPolicyId: save.nationalPolicyId,
    seedDay: nextDay,
  });

  // Step 7~8: 영토 인구·민심·치안·지역 비축량 갱신
  const extendedStates = normalizeExtendedProvinceStates(
    save.conqueredProvinceIds,
    save.provinceStates,
    jobAdvance.nextRoster
  );
  const updatedStates: Record<string, ProvinceControlState> = {};
  const adminOrderBonus = Math.floor(officers.jobTotals.ADMIN.totalEfficiency * 1.2);
  const dipSupportBonus = Math.floor(officers.jobTotals.DIPLOMACY.totalEfficiency * 1.1);

  for (const [pid, st] of Object.entries(extendedStates)) {
    const prov = PROVINCE_DEFS.find((p) => p.id === pid);
    const popGrowth = Math.round(
      ((st.population ?? 14000) * 0.004) *
        (policy.modifiers.dailySupportDelta >= 0 ? 1.2 : 0.7) *
        ((st.popularSupport ?? 75) >= 60 ? 1.0 : 0.4)
    );
    const nextSupport = Math.max(
      10,
      Math.min(
        100,
        (st.popularSupport ?? 75) +
          taxDef.dailySupportDelta +
          policy.modifiers.dailySupportDelta +
          dipSupportBonus
      )
    );
    const nextOrder = Math.max(
      10,
      Math.min(100, st.order + taxDef.dailyOrderDelta + policy.modifiers.dailyOrderDelta + adminOrderBonus)
    );
    updatedStates[pid] = {
      ...st,
      order: nextOrder,
      popularSupport: nextSupport,
      population: Math.min(250000, (st.population ?? 14000) + popGrowth),
      regionalFood: Math.max(
        0,
        (st.regionalFood ?? 100) + Math.round((st.agricultureLv ?? 1) * 4 + (prov?.tier ?? 1) * 3)
      ),
    };
  }

  // Step 9: 식량 부족·재정 결핍에 따른 사기/치안 판정
  const nextFood = Math.max(0, save.food! + netIntegratedFood);
  const nextGold = Math.max(0, save.gold + netIntegratedGold);
  const mil = normalizeNationalMilitary({ ...save, food: nextFood, provinceStates: updatedStates });
  const isFoodStarved = nextFood <= 0;
  const nextMorale = isFoodStarved
    ? Math.max(20, mil.morale - 8)
    : Math.min(100, mil.morale + (policy.id === 'MILITARY_FIRST' ? 2 : 1));
  const nextPublicOrder = Math.max(
    10,
    Math.min(
      100,
      (save.citadelPublicOrder ?? 75) +
        taxDef.dailyOrderDelta +
        policy.modifiers.dailyOrderDelta +
        adminOrderBonus -
        (isFoodStarved ? 5 : 0)
    )
  );
  const nextPopularSupport = Math.max(
    10,
    Math.min(
      100,
      (save.citadelPopularSupport ?? 75) +
        taxDef.dailySupportDelta +
        policy.modifiers.dailySupportDelta +
        dipSupportBonus -
        (isFoodStarved ? 4 : 0)
    )
  );

  // Step 10: 병력 수용량·장정 풀·정책 쿨다운·결산 장부 업데이트
  const nextCap = computeMaxTroopCapacity(save);
  const nextMilitary: NationalMilitaryState = {
    ...mil,
    maxTroopCapacity: nextCap,
    manpowerPool: Math.min(120000, mil.manpowerPool + 120 + (save.conqueredProvinceIds?.length ?? 0) * 65),
    morale: nextMorale,
    conscriptedToday: false,
    trainedToday: false,
  };

  const ledger: NationalDailyLedger = {
    day: nextDay,
    goldIncome: econ.totalGoldIncome + params.alreadyPaidCitadelGold,
    goldExpense: econ.troopGoldUpkeep,
    netGold: netIntegratedGold + params.alreadyPaidCitadelGold,
    foodProduced: econ.totalFoodProd + params.alreadyPaidCitadelFood,
    foodConsumed: econ.troopFoodUpkeep,
    netFood: netIntegratedFood + params.alreadyPaidCitadelFood,
    woodProduced: econ.loggingWoodProd + params.alreadyPaidWood,
    ironProduced: econ.miningIronProd + params.alreadyPaidIron,
    stoneProduced: econ.quarryStoneProd + params.alreadyPaidStone,
    herbsProduced: econ.herbsProd + params.alreadyPaidHerbs,
    shortageWarnings: [
      ...(isFoodStarved ? ['군량이 바닥나 전군 사기(-8)·치안(-5)이 하락했습니다!'] : []),
      ...econ.shortageWarnings,
    ],
    rebelledProvinces: rebelledProvinceNames,
    jobGrowthEvents: jobAdvance.events.slice(0, 8),
  };

  const nextSaveBeforeEconomy: GameSaveState = {
    ...save,
    saveSchemaVersion: 3,
    gold: nextGold,
    food: nextFood,
    wood: save.wood + econ.loggingWoodProd,
    iron: save.iron + econ.miningIronProd,
    stone: save.stone + econ.quarryStoneProd,
    herbs: (save.herbs ?? 0) + econ.herbsProd,
    fame: save.fame + jobAdvance.fameEarned,
    roster: jobAdvance.nextRoster,
    provinceStates: updatedStates,
    nationalMilitary: nextMilitary,
    citadelPublicOrder: nextPublicOrder,
    citadelPopularSupport: nextPopularSupport,
    nationalPolicyCooldownDays: Math.max(0, (save.nationalPolicyCooldownDays ?? 0) - 1),
    nationalPopulation: econ.totalPopulation,
    lastDailyLedger: ledger,
  };

  const economyTurn = advanceItemEconomyOnDay(nextSaveBeforeEconomy, nextDay);
  const caravanTurn = advanceCaravanTaxOnDay(
    economyTurn.nextSave,
    nextDay,
    econ.troopGoldUpkeep,
    econ.troopFoodUpkeep
  );
  const stableTurn = advanceStableFeedStorageOnDay(caravanTurn.nextSave, nextDay);
  const industryTurn = advanceChisoIndustryOnDay(stableTurn.nextSave, nextDay);
  const lordFinanceTurn = settleDailyLordFinanceOnSave(industryTurn.nextSave, nextDay, {
    alreadySettledBaseEconGoldUpkeep: econ.troopGoldUpkeep,
    alreadySettledBaseEconFoodUpkeep: econ.troopFoodUpkeep,
  });

  const extraNotices = [
    ...economyTurn.notices,
    ...(caravanTurn.notice ? [caravanTurn.notice] : []),
    ...(stableTurn.notice ? [stableTurn.notice] : []),
    ...(industryTurn.notice ? [industryTurn.notice] : []),
  ];
  const baseWarnings = lordFinanceTurn.nextSave.stableFeedStorage?.shortageAlert
    ? [...ledger.shortageWarnings, '마구간 사료 부족 경고: 저장소에 말 먹이를 보충하세요!']
    : ledger.shortageWarnings;
  const finalWarnings = [...baseWarnings, ...lordFinanceTurn.warnings];

  const finalLedger: NationalDailyLedger = {
    ...ledger,
    ...lordFinanceTurn.ledgerPatch,
    shortageWarnings: finalWarnings,
    jobGrowthEvents: [...ledger.jobGrowthEvents, ...extraNotices].slice(0, 10),
  };

  return {
    nextSave: {
      ...lordFinanceTurn.nextSave,
      lastDailyLedger: finalLedger,
    },
    ledger: finalLedger,
  };
}
