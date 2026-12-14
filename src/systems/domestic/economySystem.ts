import { STRATEGY_TECH_DEFS } from '../../data/strategyExpansionData';
import { GameSaveState } from '../../types/game';
import { getActiveNationalPolicy } from '../governance/policySystem';
import { evaluateNationalOfficers } from '../governance/officerSystem';
import { computeTroopDailyUpkeep, normalizeNationalMilitary } from '../military/militarySystem';
import { computeRegionalOutputSummary } from '../territory/territorySystem';
import { computeDailyTaxRevenue } from './taxationSystem';

export interface NationalEconomySnapshot {
  agricultureFoodProd: number; // 직무·정책·치소 둔전 농업 생산량
  regionalFoodProd: number; // 영토 주·군·현 농업 생산량
  totalFoodProd: number;
  troopFoodUpkeep: number;
  netFood: number;

  commerceGoldProd: number; // 상업관·건설관 산출 금전
  taxGoldIncome: number; // 세율 기반 징세 수입
  regionalGoldProd: number; // 영토 상업 수입
  totalGoldIncome: number;
  troopGoldUpkeep: number;
  netGold: number;

  miningIronProd: number; // 건설관 광업 보너스
  loggingWoodProd: number; // 건설관 벌목 보너스
  quarryStoneProd: number; // 건설관 채석 보너스
  herbsProd: number;

  totalPopulation: number;
  avgPublicOrder: number;
  avgPopularSupport: number;
  totalTechLevel: number;
  maxTechLevel: number;

  foodShortage: boolean;
  goldDeficit: boolean;
  shortageWarnings: string[];
}

export function computeNationalEconomySnapshot(
  save: GameSaveState,
  citadelBaseBuffs?: { dailyGold: number; dailyFood?: number; dailyWood: number; dailyIron: number; dailyStone: number; dailyHerbs?: number },
  tribute?: { gold: number; wood: number; iron: number; stoneMat: number }
): NationalEconomySnapshot {
  const officers = evaluateNationalOfficers(save);
  const policy = getActiveNationalPolicy(save.nationalPolicyId);
  const regional = computeRegionalOutputSummary({
    conqueredProvinceIds: save.conqueredProvinceIds,
    provinceStates: save.provinceStates,
    rebelliousProvinceIds: save.rebelliousProvinceIds,
    roster: save.roster,
    nationalPolicyId: save.nationalPolicyId,
  });
  const mil = normalizeNationalMilitary(save);
  const upkeep = computeTroopDailyUpkeep(save);

  const avgPublicOrder =
    (save.conqueredProvinceIds?.length ?? 0) > 0
      ? Math.round(((save.citadelPublicOrder ?? 75) + regional.avgOrder) / 2)
      : save.citadelPublicOrder ?? 75;
  const avgPopularSupport =
    (save.conqueredProvinceIds?.length ?? 0) > 0
      ? Math.round(((save.citadelPopularSupport ?? 75) + regional.avgPopularSupport) / 2)
      : save.citadelPopularSupport ?? 75;

  // 1. 농업 생산 (기본 치소 둔전 + 농업관 효율 + 정책)
  const granaryLv = save.buildings?.granary_mill ?? 0;
  const farmingEff = officers.jobTotals.FARMING.totalEfficiency;
  const baseSettlementFood = 24 + granaryLv * 8 + Math.round(farmingEff * 26);
  const agricultureFoodProd = Math.round(
    baseSettlementFood * (1 + policy.modifiers.foodProdPct / 100) + (citadelBaseBuffs?.dailyFood ?? 0)
  );
  const regionalFoodProd = regional.dailyRegionalFood;
  const totalFoodProd = agricultureFoodProd + regionalFoodProd;
  const netFood = totalFoodProd - upkeep.foodUpkeep;

  // 2. 상업 & 세금 수입
  const merchantLv = save.buildings?.merchant_guild ?? 0;
  const commerceEff = officers.jobTotals.COMMERCE.totalEfficiency;
  const adminEff = officers.jobTotals.ADMIN.totalEfficiency;
  const commerceGoldProd = Math.round(
    (merchantLv * 14 + commerceEff * 34) * (1 + policy.modifiers.commerceGoldPct / 100)
  );

  const taxEval = computeDailyTaxRevenue({
    population: regional.totalPopulation,
    commerceTotalScore: merchantLv + commerceEff * 2 + (save.conqueredProvinceIds?.length ?? 0) * 1.5,
    publicOrder: avgPublicOrder,
    popularSupport: avgPopularSupport,
    taxRateTier: save.taxRateTier,
    adminEfficiencyMult: 1 + Math.min(0.28, adminEff * 0.08 + officers.chancellorAdminPct * 0.005),
    policyTaxPct: policy.modifiers.taxIncomePct,
  });

  const regionalGoldProd = regional.dailyRegionalGold + (tribute?.gold ?? 0);
  const totalGoldIncome =
    taxEval.grossTaxGold + commerceGoldProd + regionalGoldProd + (citadelBaseBuffs?.dailyGold ?? 0);
  const netGold = totalGoldIncome - upkeep.goldUpkeep;

  // 3. 광업·벌목·채석·약초 (건설관·영토 특산물)
  const constEff = officers.jobTotals.CONSTRUCTION.totalEfficiency;
  const miningIronProd =
    Math.round(constEff * 4) + regional.dailyRegionalIron + (citadelBaseBuffs?.dailyIron ?? 0) + (tribute?.iron ?? 0);
  const loggingWoodProd =
    Math.round(constEff * 5) + regional.dailyRegionalWood + (citadelBaseBuffs?.dailyWood ?? 0) + (tribute?.wood ?? 0);
  const quarryStoneProd =
    Math.round(constEff * 4) + (citadelBaseBuffs?.dailyStone ?? 0) + (tribute?.stoneMat ?? 0);
  const herbsProd = regional.dailyRegionalHerbs + (citadelBaseBuffs?.dailyHerbs ?? 0);

  const totalTechLevel = Object.values(save.strategyTechLevels ?? {}).reduce((s, lv) => s + (lv ?? 0), 0);
  const maxTechLevel = STRATEGY_TECH_DEFS.reduce((s, d) => s + d.maxLevel, 0);

  const foodShortage = (save.food ?? 0) + netFood < 0 || mil.supplyReadinessPct < 70;
  const goldDeficit = netGold < 0 && save.gold + netGold < 0;
  const shortageWarnings: string[] = [];
  if (foodShortage) {
    shortageWarnings.push('군량 부족 위험: 병력 유지비 대비 농업/군량 비축이 부족해 전군 사기·전투력이 하락합니다.');
  }
  if (goldDeficit) {
    shortageWarnings.push('국고 적자 위험: 일일 금전 지출이 수입을 초과합니다. 상업관 배치 또는 절약 재정을 검토하세요.');
  }
  if (avgPublicOrder < 45) {
    shortageWarnings.push('치안 불안 경고: 치안이 낮아 반란 위험이 상승하고 있습니다.');
  }

  return {
    agricultureFoodProd,
    regionalFoodProd,
    totalFoodProd,
    troopFoodUpkeep: upkeep.foodUpkeep,
    netFood,
    commerceGoldProd,
    taxGoldIncome: taxEval.grossTaxGold,
    regionalGoldProd,
    totalGoldIncome,
    troopGoldUpkeep: upkeep.goldUpkeep,
    netGold,
    miningIronProd,
    loggingWoodProd,
    quarryStoneProd,
    herbsProd,
    totalPopulation: regional.totalPopulation,
    avgPublicOrder,
    avgPopularSupport,
    totalTechLevel,
    maxTechLevel,
    foodShortage,
    goldDeficit,
    shortageWarnings,
  };
}
