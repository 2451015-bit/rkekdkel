import { HERO_TEMPLATES, TROOP_CLASSES, EXPEDITION_RATION_MODES } from '../../data/gameData';
import { SPECIAL_REGIMENTS } from '../../data/specialRegiments';
import { STRATEGIC_FLAGS } from '../../data/strategicFlags';
import { WAR_ARTS } from '../../data/warArts';
import {
  FinanceCategoryId,
  FinanceShortageState,
  FinanceTransactionRecord,
  GameSaveState,
  HeroInstance,
  MissionDef,
  NationalDailyLedger,
  TroopClassId,
} from '../../types/game';
import { getActiveNationalPolicy } from '../governance/policySystem';
import { evaluateNationalOfficers } from '../governance/officerSystem';
import { computeNationalEconomySnapshot } from './economySystem';
import { evaluateGukgiBenefits } from './gukgiBenefitSystem';

export const INITIAL_MILITARY_FUND = 400;
export const INITIAL_MUNITIONS = 80;
export const MAX_FINANCE_LEDGER_ENTRIES = 50;

export type TroopUpkeepTier = 'STANDARD' | 'ELITE' | 'EXCLUSIVE' | 'SPECIAL';
export type TrainingCostKind = 'BASIC' | 'ADVANCED' | 'SPECIALIZED' | 'FACILITY' | 'SPECIAL';

export interface FinanceCostBundle {
  gold?: number;
  militaryFund?: number;
  food?: number;
  munitions?: number;
}

export interface FinanceEfficiencyDiscounts {
  totalBuildingLevel: number;
  buildingEfficiencyMult: number;
  cavalryUpkeepDiscountPct: number;
  flagSupplyDiscountPct: number;
  warArtDevDiscountPct: number;
  logisticsDiscountPct: number;
  gukgiGoldReducePct: number;
  gukgiFoodReducePct: number;
  combinedTroopGoldDiscountPct: number;
  combinedTroopFoodDiscountPct: number;
  stableLevel: number;
  unlockedFlagCount: number;
  unlockedWarArtCount: number;
}

export interface HeroFinanceBreakdown {
  heroId: string;
  heroName: string;
  baseGrade: 'B' | 'A' | 'S' | 'EX' | 'UR';
  level: number;
  promotionTier: number;
  officeTitle: string | null;
  troopClass: TroopClassId;
  troopClassName: string;
  specialRegimentId: string | null;
  specialRegimentName: string | null;
  specialRegimentLevel: number;
  upkeepTier: TroopUpkeepTier;
  currentTroops: number;
  maxTroops: number;
  troopRatio: number;
  stipendGold: number;
  deploymentAllowanceGold: number;
  troopGoldUpkeep: number;
  troopFoodUpkeep: number;
  munitionsUpkeep: number;
  totalGoldCost: number;
  cavalryDiscountApplied: boolean;
}

export interface LordFinanceSnapshot {
  day: number;
  balances: {
    gold: number;
    militaryFund: number;
    food: number;
    munitions: number;
  };
  income: {
    gold: number;
    food: number;
    militaryFund: number;
    munitions: number;
    goldSources: {
      taxAndCommerce: number;
      territory: number;
      citadelBase: number;
    };
    foodSources: {
      agriculture: number;
      territory: number;
    };
    militaryFundSources: {
      citadelBase: number;
      militaryFacilities: number;
      buildingBonus: number;
      territory: number;
    };
    munitionsSources: {
      citadelBase: number;
      forgeAndMine: number;
      territory: number;
    };
  };
  expenses: {
    heroStipendTotal: number;
    deploymentAllowanceTotal: number;
    troopGoldUpkeep: number;
    troopFoodUpkeep: number;
    munitionsUpkeep: number;
    standardTroopGoldUpkeep: number;
    standardTroopFoodUpkeep: number;
    specialTroopGoldUpkeep: number;
    specialTroopFoodUpkeep: number;
    specialTroopMunitionsUpkeep: number;
    facilityUpkeepGold: number;
    facilityUpkeepFund: number;
    facilityUpkeepMunitions: number;
    territoryAdminGold: number;
    territoryAdminFund: number;
    territoryAdminFood: number;
    territoryAdminMunitions: number;
    armyScaleSurchargeGold: number;
    armyScaleSurchargeFood: number;
    armyScaleSurchargeFund: number;
    armyScaleSurchargeMunitions: number;
    totalGoldExpense: number;
    totalFoodExpense: number;
    totalMilitaryFundExpense: number;
    totalMunitionsExpense: number;
  };
  net: {
    gold: number;
    food: number;
    militaryFund: number;
    munitions: number;
  };
  projectedBalances: {
    gold: number;
    food: number;
    militaryFund: number;
    munitions: number;
  };
  totalHeroes: number;
  totalTroops: number;
  totalMaxTroops: number;
  unlockedSpecialRegimentCount: number;
  assignedSpecialRegimentCount: number;
  discounts: FinanceEfficiencyDiscounts;
  heroBreakdowns: HeroFinanceBreakdown[];
  shortageFlags: {
    goldStipendShortage: boolean;
    foodShortage: boolean;
    militaryFundShortage: boolean;
    munitionsShortage: boolean;
  };
  warnings: string[];
}

export interface ExpeditionSupplyQuote {
  foodCost: number;
  baseFoodCost: number;
  isFreeStarterSupply: boolean;
  repeatEmptyFoodPenalty: boolean;
  isLongRange: boolean;
  isSpecialBattlefield: boolean;
  discountPct: number;
  reason: string;
}

export interface FinanceLedgerCategoryTotals {
  trainingGold: number;
  trainingFund: number;
  trainingMunitions: number;
  troopDevGold: number;
  troopDevFund: number;
  troopDevMunitions: number;
  supplyFood: number;
  replenishGold: number;
  replenishFood: number;
  battleRewardGold: number;
  battleRewardFund: number;
  battleRewardMunitions: number;
  munitionsCraftGain: number;
  treatmentGold: number;
  treatmentFood: number;
  treatmentMunitions: number;
  deathCostGold: number;
  deathCostFood: number;
  deathCostMunitions: number;
  revivalGold: number;
}

function clampNonNegInt(value: unknown, fallback = 0): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.floor(n));
}

export function getHeroTroopResources(save: Pick<GameSaveState, 'gold' | 'food' | 'militaryFund' | 'munitions'>) {
  return {
    gold: clampNonNegInt(save.gold, 0),
    food: clampNonNegInt(save.food, 0),
    militaryFund: clampNonNegInt(save.militaryFund, INITIAL_MILITARY_FUND),
    munitions: clampNonNegInt(save.munitions, INITIAL_MUNITIONS),
  };
}

export function appendFinanceLedgerEntry(
  ledger: FinanceTransactionRecord[] | undefined,
  entry: Omit<FinanceTransactionRecord, 'id'> & { id?: string }
): FinanceTransactionRecord[] {
  const prev = Array.isArray(ledger) ? ledger : [];
  const clean: FinanceTransactionRecord = {
    id: entry.id ?? `fin_${entry.day}_${entry.category}_${prev.length}_${Math.random().toString(36).slice(2, 6)}`,
    day: entry.day,
    category: entry.category,
    label: entry.label,
    ...(entry.goldDelta ? { goldDelta: Math.round(entry.goldDelta) } : {}),
    ...(entry.militaryFundDelta ? { militaryFundDelta: Math.round(entry.militaryFundDelta) } : {}),
    ...(entry.foodDelta ? { foodDelta: Math.round(entry.foodDelta) } : {}),
    ...(entry.munitionsDelta ? { munitionsDelta: Math.round(entry.munitionsDelta) } : {}),
    ...(entry.detail ? { detail: entry.detail } : {}),
  };
  return [clean, ...prev].slice(0, MAX_FINANCE_LEDGER_ENTRIES);
}

/**
 * 구버전 세이브의 통합 군주 재정 및 장수 병력 필드를 안전하게 마이그레이션한다.
 * 기존 자원·장수·병종·치소 발전도는 절대 초기화하지 않는다.
 */
export function migrateLegacyFinanceSave(save: GameSaveState): GameSaveState {
  const buildings = save.buildings ?? ({} as GameSaveState['buildings']);
  const totalBuildingLv = Object.values(buildings).reduce((sum, lv) => sum + (Number(lv) || 0), 0);
  const provCount = (save.conqueredProvinceIds ?? []).length;

  const hasMilitaryFund = typeof save.militaryFund === 'number' && Number.isFinite(save.militaryFund);
  const hasMunitions = typeof save.munitions === 'number' && Number.isFinite(save.munitions);

  const migratedMilitaryFund = hasMilitaryFund
    ? Math.max(0, Math.floor(save.militaryFund!))
    : INITIAL_MILITARY_FUND + totalBuildingLv * 25 + provCount * 120;
  const migratedMunitions = hasMunitions
    ? Math.max(0, Math.floor(save.munitions!))
    : INITIAL_MUNITIONS + (buildings.imperial_forge ?? 0) * 15 + (buildings.iron_mine ?? 0) * 10 + provCount * 20;

  const normalizedRoster: Record<string, HeroInstance> = {};
  for (const [hid, hero] of Object.entries(save.roster ?? {})) {
    const maxTroops = computeHeroMaxTroops(hero, save);
    const hasCurrent = typeof hero.currentTroops === 'number' && Number.isFinite(hero.currentTroops);
    const currentTroops = hasCurrent
      ? Math.max(0, Math.min(maxTroops, Math.round(hero.currentTroops!)))
      : maxTroops;
    normalizedRoster[hid] = {
      ...hero,
      maxTroops,
      currentTroops,
      woundedTroops: Math.max(0, Math.round(Number.isFinite(hero.woundedTroops) ? hero.woundedTroops! : 0)),
      battleDeadTroops: Math.max(0, Math.round(Number.isFinite(hero.battleDeadTroops) ? hero.battleDeadTroops! : 0)),
      isFallenInBattle: Boolean(hero.isFallenInBattle),
    };
  }

  return {
    ...save,
    gold: clampNonNegInt(save.gold, 0),
    food: clampNonNegInt(save.food, 0),
    militaryFund: migratedMilitaryFund,
    munitions: migratedMunitions,
    lastFinanceSettleDay:
      typeof save.lastFinanceSettleDay === 'number' && Number.isFinite(save.lastFinanceSettleDay)
        ? Math.max(0, Math.floor(save.lastFinanceSettleDay))
        : save.day,
    financeLedger: Array.isArray(save.financeLedger)
      ? save.financeLedger.slice(0, MAX_FINANCE_LEDGER_ENTRIES)
      : [],
    financeShortageState: save.financeShortageState ?? {
      stipendShortageDays: 0,
      supplyShortageDays: 0,
    },
    roster: normalizedRoster,
  };
}

/**
 * 공통 효율 할인 계산 (마구간·병영 깃발·병법·병참관·국기 혜택)
 * 중복 계산 없이 모든 유지비·개발비·보급비 계산 함수가 이 결과를 공유한다.
 */
export function computeEfficiencyDiscounts(save: GameSaveState): FinanceEfficiencyDiscounts {
  const b = save.buildings ?? ({} as GameSaveState['buildings']);
  const totalBuildingLevel = Object.values(b).reduce((sum, lv) => sum + Math.max(0, Number(lv) || 0), 0);
  const buildingEfficiencyMult = 1 + Math.min(0.6, totalBuildingLevel * 0.015);

  const stableLevel = Math.max(0, Number(b.royal_stable) || 0);
  const horseCount = (save.horses ?? []).length;
  // 마구간: 기병 계열 유지비 절감 (레벨당 4% + 보유 군마당 1.5%, 최대 35%)
  const cavalryUpkeepDiscountPct = Math.min(35, Math.round(stableLevel * 4 + horseCount * 1.5));

  // 병영 깃발: 군대 유지비 및 보급 효율 절감
  const flags = save.strategicFlags ?? {};
  let unlockedFlagCount = 0;
  let flagLevelSum = 0;
  for (const def of STRATEGIC_FLAGS) {
    const st = flags[def.id];
    if (st?.unlocked) {
      unlockedFlagCount += 1;
      flagLevelSum += Math.max(1, st.level ?? 1);
    }
  }
  const flagSupplyDiscountPct = Math.min(20, Math.round(unlockedFlagCount * 1.5 + flagLevelSum * 0.35));

  // 병법: 병종 개발비 및 연무장 훈련 효율 할인
  const arts = save.warArts ?? {};
  let unlockedWarArtCount = 0;
  let artLevelSum = 0;
  for (const def of WAR_ARTS) {
    const st = arts[def.id];
    if (st?.unlocked) {
      unlockedWarArtCount += 1;
      artLevelSum += Math.max(1, st.level ?? 1);
    }
  }
  const warArtDevDiscountPct = Math.min(20, Math.round(unlockedWarArtCount * 1.8 + artLevelSum * 0.3));

  const officers = evaluateNationalOfficers(save);
  const logisticsDiscountPct = Math.min(28, Math.round(officers.jobTotals.LOGISTICS.totalEfficiency * 9));
  const gukgi = evaluateGukgiBenefits(save);

  const combinedTroopGoldDiscountPct = Math.min(
    55,
    Math.round(logisticsDiscountPct * 0.5 + flagSupplyDiscountPct * 0.6 + gukgi.taxGoldReducePct * 0.65)
  );
  const combinedTroopFoodDiscountPct = Math.min(
    55,
    Math.round(logisticsDiscountPct * 0.75 + flagSupplyDiscountPct * 0.75 + gukgi.foodUpkeepReducePct * 0.65)
  );

  return {
    totalBuildingLevel,
    buildingEfficiencyMult,
    cavalryUpkeepDiscountPct,
    flagSupplyDiscountPct,
    warArtDevDiscountPct,
    logisticsDiscountPct,
    gukgiGoldReducePct: gukgi.taxGoldReducePct,
    gukgiFoodReducePct: gukgi.foodUpkeepReducePct,
    combinedTroopGoldDiscountPct,
    combinedTroopFoodDiscountPct,
    stableLevel,
    unlockedFlagCount,
    unlockedWarArtCount,
  };
}

/**
 * 장수에게 배속된 특수 병종 정보 탐색
 */
export function findAssignedSpecialRegiment(
  heroId: string,
  specialRegiments: GameSaveState['specialRegiments']
): { id: string; name: string; level: number; isVariant: boolean } | null {
  if (!specialRegiments) return null;
  for (const def of SPECIAL_REGIMENTS) {
    const st = specialRegiments[def.id];
    if (st?.unlocked && st.assignedHeroId === heroId) {
      return {
        id: def.id,
        name: def.name,
        level: Math.max(1, st.level ?? 1),
        isVariant: Boolean(def.isVariant),
      };
    }
  }
  return null;
}

export function countSpecialRegiments(specialRegiments: GameSaveState['specialRegiments']): {
  unlocked: number;
  assigned: number;
} {
  if (!specialRegiments) return { unlocked: 0, assigned: 0 };
  let unlocked = 0;
  let assigned = 0;
  for (const def of SPECIAL_REGIMENTS) {
    const st = specialRegiments[def.id];
    if (st?.unlocked) {
      unlocked += 1;
      if (st.assignedHeroId) assigned += 1;
    }
  }
  return { unlocked, assigned };
}

/**
 * 치소 시설 유지비·운영비 (건물 레벨이 높아질수록 은전·군자금·군수품 운영 부담 증가)
 */
export function computeFacilityOperatingCost(save: GameSaveState): {
  gold: number;
  militaryFund: number;
  munitions: number;
} {
  const b = save.buildings ?? ({} as GameSaveState['buildings']);
  const totalLv = Object.values(b).reduce((sum, lv) => sum + Math.max(0, Number(lv) || 0), 0);
  const militaryLvSum =
    Math.max(0, b.grand_citadel ?? 0) +
    Math.max(0, b.war_academy ?? 0) +
    Math.max(0, b.imperial_forge ?? 0) +
    Math.max(0, b.royal_stable ?? 0) +
    Math.max(0, b.war_shrine ?? 0);

  return {
    gold: Math.max(0, Math.round(totalLv * 1.5 + militaryLvSum * 2.0)),
    militaryFund: Math.max(
      0,
      Math.round(
        (b.grand_citadel ?? 0) * 4 +
          (b.war_academy ?? 0) * 8 +
          (b.imperial_forge ?? 0) * 6 +
          (b.royal_stable ?? 0) * 5 +
          (b.war_shrine ?? 0) * 4 +
          (b.merchant_guild ?? 0) * 2
      )
    ),
    munitions: Math.max(
      0,
      Math.floor((Math.max(0, b.imperial_forge ?? 0) + Math.max(0, b.war_academy ?? 0)) * 0.6)
    ),
  };
}

/**
 * 영토 행정·치안·주둔 관리비 (영토 확장과 발전도에 비례하여 수입과 함께 유지 부담 상승)
 */
export function computeTerritoryAdminCost(save: GameSaveState): {
  gold: number;
  militaryFund: number;
  food: number;
  munitions: number;
  provinceDevSum: number;
} {
  const ids = save.conqueredProvinceIds ?? [];
  if (ids.length === 0) {
    return { gold: 0, militaryFund: 0, food: 0, munitions: 0, provinceDevSum: 0 };
  }
  let provinceDevSum = 0;
  for (const pid of ids) {
    const st = save.provinceStates?.[pid];
    provinceDevSum +=
      (st?.domesticLv ?? 1) + Math.floor(((st?.agricultureLv ?? 1) + (st?.commerceLv ?? 1)) / 3);
  }
  return {
    gold: Math.round(ids.length * 14 + provinceDevSum * 3.5),
    militaryFund: Math.round(ids.length * 15 + provinceDevSum * 5),
    food: Math.round(ids.length * 6 + provinceDevSum * 2),
    munitions: Math.floor(ids.length * 1.2 + provinceDevSum * 0.5),
    provinceDevSum,
  };
}

/**
 * 대규모 상비군 병참 할증 (일정 병력 규모 초과 시 단계적 군수·군자금·식량 부담 발생)
 */
export function computeArmyScaleLogisticsCost(totalTroops: number): {
  gold: number;
  food: number;
  militaryFund: number;
  munitions: number;
} {
  if (totalTroops <= 2500) {
    return { gold: 0, food: 0, militaryFund: 0, munitions: 0 };
  }
  const tier1 = Math.max(0, Math.min(3500, totalTroops - 2500));
  const tier2 = Math.max(0, Math.min(5000, totalTroops - 6000));
  const tier3 = Math.max(0, totalTroops - 11000);
  const weight = tier1 / 1000 + (tier2 / 1000) * 1.35 + (tier3 / 1000) * 1.7;
  return {
    gold: Math.round(weight * 4.5),
    food: Math.round(weight * 3.0),
    militaryFund: Math.round(weight * 8),
    munitions: Math.round(weight * 1.4),
  };
}

/**
 * 장수별 최대 편제 병력 계산
 */
export function computeHeroMaxTroops(
  hero: HeroInstance,
  save: Pick<GameSaveState, 'buildings' | 'specialRegiments'>
): number {
  const tpl = HERO_TEMPLATES[hero.id];
  const baseLdr = (tpl?.baseStats.ldr ?? 50) + (hero.allocatedStats?.ldr ?? 0);
  const cls = TROOP_CLASSES[hero.troopClass];
  const citadelLv = Math.max(1, save.buildings?.grand_citadel ?? 1);
  const academyLv = Math.max(0, save.buildings?.war_academy ?? 0);
  const assignedReg = findAssignedSpecialRegiment(hero.id, save.specialRegiments);

  const tierBonus = cls?.tier === 2 ? 120 : 0;
  const exclusiveBonus = cls?.exclusiveHeroId ? 150 : 0;
  const specialBonus = assignedReg ? 120 + assignedReg.level * 25 : 0;
  const promoBonus = (hero.promotionTier ?? 0) * 60;
  const facilityBonus = citadelLv * 45 + academyLv * 30;
  const levelBonus = Math.max(1, hero.level ?? 1) * 18;
  const ldrBonus = Math.round(baseLdr * 4.5);

  return Math.max(300, Math.min(4500, 260 + ldrBonus + levelBonus + promoBonus + tierBonus + exclusiveBonus + specialBonus + facilityBonus));
}

export function getHeroTroopCounts(
  hero: HeroInstance,
  save: Pick<GameSaveState, 'buildings' | 'specialRegiments'>
): { currentTroops: number; maxTroops: number; ratio: number } {
  const maxTroops = computeHeroMaxTroops(hero, save);
  const currentTroops =
    typeof hero.currentTroops === 'number' && Number.isFinite(hero.currentTroops)
      ? Math.max(0, Math.min(maxTroops, Math.round(hero.currentTroops)))
      : maxTroops;
  return {
    currentTroops,
    maxTroops,
    ratio: maxTroops > 0 ? currentTroops / maxTroops : 1,
  };
}

export function getHeroOfficeTitle(heroId: string, save: GameSaveState): string | null {
  if (save.monarchHeroId === heroId) return '군주';
  if (save.chancellorHeroId === heroId) return '대승상';
  if (save.citadelCouncilStrategistId === heroId) return '군사';
  const seats = save.threeExcellencies?.seats;
  if (seats) {
    if (seats.TAIWEI?.heroId === heroId) return '태위';
    if (seats.SITU?.heroId === heroId) return '사도';
    if (seats.SIKONG?.heroId === heroId) return '사공';
  }
  if (save.provinceStates) {
    for (const st of Object.values(save.provinceStates)) {
      if (st?.governorHeroId === heroId) return '주 태수';
    }
  }
  if (save.citadelAssignments) {
    if (Object.values(save.citadelAssignments).includes(heroId)) return '시설 담당관';
  }
  return null;
}

/**
 * 장수 봉록(정기 급여) 계산 — 등급·승급·레벨·직책 기반 차등 산정
 * 출진 수당은 기본 봉록과 중복 과금하지 않도록 옵션으로 분리
 */
export function computeHeroStipend(
  hero: HeroInstance,
  save: GameSaveState,
  options?: { includeDeploymentAllowance?: boolean }
): { stipendGold: number; deploymentAllowanceGold: number; officeTitle: string | null } {
  const tpl = HERO_TEMPLATES[hero.id];
  const grade = tpl?.baseGrade ?? 'B';
  const baseByGrade: Record<'B' | 'A' | 'S' | 'EX' | 'UR', number> = {
    B: 7,
    A: 11,
    S: 17,
    EX: 25,
    UR: 30,
  };
  const gradeBase = baseByGrade[grade] ?? 9;
  const promoAdd = Math.min(5, Math.max(0, hero.promotionTier ?? 0)) * 3.5;
  const levelAdd = Math.max(0, (hero.level ?? 1) - 1) * 0.65;
  const officeTitle = getHeroOfficeTitle(hero.id, save);
  const officeAdd =
    officeTitle === '군주'
      ? 0 // 군주는 자기 국고에서 별도 봉록 미수령
      : officeTitle === '대승상'
      ? 10
      : officeTitle === '태위' || officeTitle === '사도' || officeTitle === '사공'
      ? 8
      : officeTitle === '주 태수'
      ? 6
      : officeTitle === '군사'
      ? 5
      : officeTitle === '시설 담당관'
      ? 3
      : 0;

  const stipendGold = Math.max(5, Math.round(gradeBase + promoAdd + levelAdd + officeAdd));
  const isDeployed = Boolean(
    options?.includeDeploymentAllowance &&
      (save.deployedIds?.includes(hero.id) || save.formationSlots?.some((s) => s.heroId === hero.id))
  );
  const deploymentAllowanceGold = isDeployed ? Math.max(2, Math.round(stipendGold * 0.15)) : 0;

  return { stipendGold, deploymentAllowanceGold, officeTitle };
}

export function classifyHeroUpkeepTier(
  hero: HeroInstance,
  save: Pick<GameSaveState, 'specialRegiments'>
): {
  tier: TroopUpkeepTier;
  assignedRegiment: { id: string; name: string; level: number; isVariant: boolean } | null;
} {
  const assignedRegiment = findAssignedSpecialRegiment(hero.id, save.specialRegiments);
  if (assignedRegiment) {
    return { tier: 'SPECIAL', assignedRegiment };
  }
  const cls = TROOP_CLASSES[hero.troopClass];
  if (cls?.exclusiveHeroId) {
    return { tier: 'EXCLUSIVE', assignedRegiment: null };
  }
  if (cls?.tier === 2) {
    return { tier: 'ELITE', assignedRegiment: null };
  }
  return { tier: 'STANDARD', assignedRegiment: null };
}

const UPKEEP_TIER_MULTIPLIERS: Record<TroopUpkeepTier, { goldMult: number; foodMult: number; baseMunitions: number }> = {
  STANDARD: { goldMult: 1.0, foodMult: 1.0, baseMunitions: 0 },
  ELITE: { goldMult: 1.4, foodMult: 1.3, baseMunitions: 2 },
  EXCLUSIVE: { goldMult: 1.65, foodMult: 1.45, baseMunitions: 4 },
  SPECIAL: { goldMult: 1.85, foodMult: 1.6, baseMunitions: 6 },
};

/**
 * 장수별 병력 유지비 계산 (실제 currentTroops 비례 + 병종 등급 차등 + 특수병종 다수 보유 가중 + 마구간/깃발/병참 할인)
 */
export function computeHeroTroopUpkeep(
  hero: HeroInstance,
  save: GameSaveState,
  discounts: FinanceEfficiencyDiscounts
): {
  troopGoldUpkeep: number;
  troopFoodUpkeep: number;
  munitionsUpkeep: number;
  upkeepTier: TroopUpkeepTier;
  currentTroops: number;
  maxTroops: number;
  troopRatio: number;
  cavalryDiscountApplied: boolean;
  assignedRegiment: { id: string; name: string; level: number; isVariant: boolean } | null;
} {
  const cls = TROOP_CLASSES[hero.troopClass];
  const { currentTroops, maxTroops, ratio } = getHeroTroopCounts(hero, save);
  const { tier, assignedRegiment } = classifyHeroUpkeepTier(hero, save);
  const mults = UPKEEP_TIER_MULTIPLIERS[tier];
  const policy = getActiveNationalPolicy(save.nationalPolicyId);
  const policyUpkeepMult = Math.max(0.65, 1 + policy.modifiers.troopUpkeepPct / 100);
  const regCounts = countSpecialRegiments(save.specialRegiments);

  const isCavalry = cls?.family === 'CAVALRY';
  const cavFactor = isCavalry ? 1 - discounts.cavalryUpkeepDiscountPct / 100 : 1;

  // 특수 병종: 변종 등급·레벨·다수 부대 보유 가중 (2번째부터 부대당 +12%, 최대 +60%)
  const multiRegMult =
    tier === 'SPECIAL' ? 1 + Math.min(0.6, Math.max(0, regCounts.unlocked - 1) * 0.12) : 1;
  const variantMult = tier === 'SPECIAL' && assignedRegiment?.isVariant ? 1.15 : 1;
  const regLvMult = tier === 'SPECIAL' ? 1 + Math.max(0, (assignedRegiment?.level ?? 1) - 1) * 0.06 : 1;

  // 기본 100명당 은전 ~0.95, 군량 ~1.10 (전멸/0명 시 0 부과)
  const rawGold =
    (currentTroops / 105) * mults.goldMult * policyUpkeepMult * cavFactor * multiRegMult * variantMult * regLvMult;
  const rawFood =
    (currentTroops / 90) * mults.foodMult * policyUpkeepMult * cavFactor * (1 + (multiRegMult - 1) * 0.5);

  const troopGoldUpkeep =
    currentTroops <= 0
      ? 0
      : Math.max(1, Math.round(rawGold * (1 - discounts.combinedTroopGoldDiscountPct / 100)));
  const troopFoodUpkeep =
    currentTroops <= 0
      ? 0
      : Math.max(1, Math.round(rawFood * (1 - discounts.combinedTroopFoodDiscountPct / 100)));

  const munitionsRaw =
    currentTroops <= 0
      ? 0
      : tier === 'SPECIAL'
      ? (mults.baseMunitions + Math.floor((assignedRegiment?.level ?? 1) / 2) + Math.floor(currentTroops / 700)) *
        (assignedRegiment?.isVariant ? 1.25 : 1) *
        multiRegMult
      : tier === 'ELITE' || tier === 'EXCLUSIVE'
      ? mults.baseMunitions + Math.floor(currentTroops / 1100)
      : 0;
  const munitionsUpkeep =
    munitionsRaw > 0
      ? Math.max(1, Math.round(munitionsRaw * (1 - discounts.flagSupplyDiscountPct / 200)))
      : 0;

  return {
    troopGoldUpkeep,
    troopFoodUpkeep,
    munitionsUpkeep,
    upkeepTier: tier,
    currentTroops,
    maxTroops,
    troopRatio: ratio,
    cavalryDiscountApplied: isCavalry && discounts.cavalryUpkeepDiscountPct > 0,
    assignedRegiment,
  };
}

/**
 * 통합 군주 재정 스냅샷 (치소 수입 + 시설/영토/병참 운영비 + 봉록 + 일반/특수 병력 유지비)
 */
export function computeLordFinanceSnapshot(
  save: GameSaveState,
  citadelBaseBuffs?: {
    dailyGold: number;
    dailyFood?: number;
    dailyWood: number;
    dailyIron: number;
    dailyStone: number;
    dailyHerbs?: number;
  },
  tribute?: { gold: number; wood: number; iron: number; stoneMat: number },
  options?: { includeDeploymentAllowance?: boolean }
): LordFinanceSnapshot {
  const balances = getHeroTroopResources(save);
  const discounts = computeEfficiencyDiscounts(save);
  const econ = computeNationalEconomySnapshot(save, citadelBaseBuffs, tribute);
  const b = save.buildings ?? ({} as GameSaveState['buildings']);
  const provCount = (save.conqueredProvinceIds ?? []).length;
  const regCounts = countSpecialRegiments(save.specialRegiments);
  const facilityCost = computeFacilityOperatingCost(save);
  const territoryCost = computeTerritoryAdminCost(save);
  const provinceDevSum = territoryCost.provinceDevSum;

  // 군자금 일일 생산 (과도한 누적 방지를 위해 완만한 성장 곡선으로 재조정)
  const militaryFundCitadelBase = 36 + (b.grand_citadel ?? 1) * 10;
  const militaryFundFacilities =
    (b.war_academy ?? 0) * 15 + (b.imperial_forge ?? 0) * 10 + (b.merchant_guild ?? 0) * 7;
  const militaryFundBuildingBonus = Math.round(
    (militaryFundCitadelBase + militaryFundFacilities) * Math.min(0.35, (discounts.buildingEfficiencyMult - 1) * 0.7)
  );
  const militaryFundTerritory = provCount * 26 + provinceDevSum * 8;
  const militaryFundIncome =
    militaryFundCitadelBase + militaryFundFacilities + militaryFundBuildingBonus + militaryFundTerritory;

  // 군수품 일일 생산 (시설 유지·특수병종 운용 시 의미 있는 투자가 필요하도록 조정)
  const munitionsCitadelBase = 7 + (b.grand_citadel ?? 1) * 1;
  const munitionsForgeAndMine = (b.imperial_forge ?? 0) * 5 + (b.iron_mine ?? 0) * 3 + (b.stone_quarry ?? 0) * 2;
  const munitionsTerritory = provCount * 5 + Math.floor(provinceDevSum * 1.5);
  const munitionsIncome = Math.round(
    (munitionsCitadelBase + munitionsForgeAndMine + munitionsTerritory) *
      (1 + Math.min(0.32, discounts.totalBuildingLevel * 0.006))
  );

  // 보유 장수별 봉록·병력 유지비 합산 (roster 키 기준 1회만 집계 — 중복 차감 원천 차단)
  const heroBreakdowns: HeroFinanceBreakdown[] = [];
  let heroStipendTotal = 0;
  let deploymentAllowanceTotal = 0;
  let troopGoldUpkeep = 0;
  let troopFoodUpkeep = 0;
  let munitionsUpkeep = 0;
  let standardTroopGoldUpkeep = 0;
  let standardTroopFoodUpkeep = 0;
  let specialTroopGoldUpkeep = 0;
  let specialTroopFoodUpkeep = 0;
  let specialTroopMunitionsUpkeep = 0;
  let totalTroops = 0;
  let totalMaxTroops = 0;

  for (const hero of Object.values(save.roster ?? {})) {
    const tpl = HERO_TEMPLATES[hero.id];
    const cls = TROOP_CLASSES[hero.troopClass];
    const stipend = computeHeroStipend(hero, save, options);
    const upkeep = computeHeroTroopUpkeep(hero, save, discounts);

    heroStipendTotal += stipend.stipendGold;
    deploymentAllowanceTotal += stipend.deploymentAllowanceGold;
    troopGoldUpkeep += upkeep.troopGoldUpkeep;
    troopFoodUpkeep += upkeep.troopFoodUpkeep;
    munitionsUpkeep += upkeep.munitionsUpkeep;
    if (upkeep.upkeepTier === 'SPECIAL' || upkeep.upkeepTier === 'EXCLUSIVE') {
      specialTroopGoldUpkeep += upkeep.troopGoldUpkeep;
      specialTroopFoodUpkeep += upkeep.troopFoodUpkeep;
      specialTroopMunitionsUpkeep += upkeep.munitionsUpkeep;
    } else {
      standardTroopGoldUpkeep += upkeep.troopGoldUpkeep;
      standardTroopFoodUpkeep += upkeep.troopFoodUpkeep;
    }
    totalTroops += upkeep.currentTroops;
    totalMaxTroops += upkeep.maxTroops;

    heroBreakdowns.push({
      heroId: hero.id,
      heroName: tpl?.name ?? hero.id,
      baseGrade: tpl?.baseGrade ?? 'B',
      level: hero.level ?? 1,
      promotionTier: hero.promotionTier ?? 0,
      officeTitle: stipend.officeTitle,
      troopClass: hero.troopClass,
      troopClassName: cls?.name ?? hero.troopClass,
      specialRegimentId: upkeep.assignedRegiment?.id ?? null,
      specialRegimentName: upkeep.assignedRegiment?.name ?? null,
      specialRegimentLevel: upkeep.assignedRegiment?.level ?? 0,
      upkeepTier: upkeep.upkeepTier,
      currentTroops: upkeep.currentTroops,
      maxTroops: upkeep.maxTroops,
      troopRatio: upkeep.troopRatio,
      stipendGold: stipend.stipendGold,
      deploymentAllowanceGold: stipend.deploymentAllowanceGold,
      troopGoldUpkeep: upkeep.troopGoldUpkeep,
      troopFoodUpkeep: upkeep.troopFoodUpkeep,
      munitionsUpkeep: upkeep.munitionsUpkeep,
      totalGoldCost: stipend.stipendGold + stipend.deploymentAllowanceGold + upkeep.troopGoldUpkeep,
      cavalryDiscountApplied: upkeep.cavalryDiscountApplied,
    });
  }

  heroBreakdowns.sort((a, bHero) => bHero.totalGoldCost - a.totalGoldCost);

  const scaleCost = computeArmyScaleLogisticsCost(totalTroops);
  const goldIncome = econ.totalGoldIncome;
  const foodIncome = econ.totalFoodProd;

  const totalGoldExpense =
    heroStipendTotal +
    deploymentAllowanceTotal +
    troopGoldUpkeep +
    facilityCost.gold +
    territoryCost.gold +
    scaleCost.gold;
  const totalFoodExpense = troopFoodUpkeep + territoryCost.food + scaleCost.food;
  const totalMilitaryFundExpense = facilityCost.militaryFund + territoryCost.militaryFund + scaleCost.militaryFund;
  const totalMunitionsExpense =
    munitionsUpkeep + facilityCost.munitions + territoryCost.munitions + scaleCost.munitions;

  const netGold = goldIncome - totalGoldExpense;
  const netFood = foodIncome - totalFoodExpense;
  const netMilitaryFund = militaryFundIncome - totalMilitaryFundExpense;
  const netMunitions = munitionsIncome - totalMunitionsExpense;

  const projectedGold = Math.max(0, balances.gold + netGold);
  const projectedFood = Math.max(0, balances.food + netFood);
  const projectedMilitaryFund = Math.max(0, balances.militaryFund + netMilitaryFund);
  const projectedMunitions = Math.max(0, balances.munitions + netMunitions);

  const goldStipendShortage = balances.gold + goldIncome < totalGoldExpense;
  const foodShortage = balances.food + foodIncome < totalFoodExpense;
  const militaryFundShortage =
    totalMilitaryFundExpense > 0 && balances.militaryFund + militaryFundIncome < totalMilitaryFundExpense;
  const munitionsShortage = totalMunitionsExpense > 0 && balances.munitions + munitionsIncome < totalMunitionsExpense;

  const warnings: string[] = [];
  if (goldStipendShortage) {
    warnings.push('봉록·운영 은전 부족 경고: 다음 정산 시 사기가 소폭 하락할 수 있습니다. (장수는 이탈하지 않습니다)');
  }
  if (foodShortage) {
    warnings.push('군량 부족 경고: 병력·영토 유지비 대비 군량이 부족합니다. 농업 시설 증축 또는 군량 보급이 필요합니다.');
  }
  if (militaryFundShortage) {
    warnings.push('군자금 부족 경고: 시설·영토·대규모 병참 운영비가 군자금을 초과합니다.');
  }
  if (munitionsShortage) {
    warnings.push('군수품 부족 경고: 특수·정예 병종 및 시설 유지 군수품이 부족합니다. 치소 제작·전투 보상을 활용하세요.');
  }

  return {
    day: save.day,
    balances,
    income: {
      gold: goldIncome,
      food: foodIncome,
      militaryFund: militaryFundIncome,
      munitions: munitionsIncome,
      goldSources: {
        taxAndCommerce: econ.taxGoldIncome + econ.commerceGoldProd,
        territory: econ.regionalGoldProd,
        citadelBase: citadelBaseBuffs?.dailyGold ?? 0,
      },
      foodSources: {
        agriculture: econ.agricultureFoodProd,
        territory: econ.regionalFoodProd,
      },
      militaryFundSources: {
        citadelBase: militaryFundCitadelBase,
        militaryFacilities: militaryFundFacilities,
        buildingBonus: militaryFundBuildingBonus,
        territory: militaryFundTerritory,
      },
      munitionsSources: {
        citadelBase: munitionsCitadelBase,
        forgeAndMine: munitionsForgeAndMine,
        territory: munitionsTerritory,
      },
    },
    expenses: {
      heroStipendTotal,
      deploymentAllowanceTotal,
      troopGoldUpkeep,
      troopFoodUpkeep,
      munitionsUpkeep,
      standardTroopGoldUpkeep,
      standardTroopFoodUpkeep,
      specialTroopGoldUpkeep,
      specialTroopFoodUpkeep,
      specialTroopMunitionsUpkeep,
      facilityUpkeepGold: facilityCost.gold,
      facilityUpkeepFund: facilityCost.militaryFund,
      facilityUpkeepMunitions: facilityCost.munitions,
      territoryAdminGold: territoryCost.gold,
      territoryAdminFund: territoryCost.militaryFund,
      territoryAdminFood: territoryCost.food,
      territoryAdminMunitions: territoryCost.munitions,
      armyScaleSurchargeGold: scaleCost.gold,
      armyScaleSurchargeFood: scaleCost.food,
      armyScaleSurchargeFund: scaleCost.militaryFund,
      armyScaleSurchargeMunitions: scaleCost.munitions,
      totalGoldExpense,
      totalFoodExpense,
      totalMilitaryFundExpense,
      totalMunitionsExpense,
    },
    net: {
      gold: netGold,
      food: netFood,
      militaryFund: netMilitaryFund,
      munitions: netMunitions,
    },
    projectedBalances: {
      gold: projectedGold,
      food: projectedFood,
      militaryFund: projectedMilitaryFund,
      munitions: projectedMunitions,
    },
    totalHeroes: heroBreakdowns.length,
    totalTroops,
    totalMaxTroops,
    unlockedSpecialRegimentCount: regCounts.unlocked,
    assignedSpecialRegimentCount: regCounts.assigned,
    discounts,
    heroBreakdowns,
    shortageFlags: {
      goldStipendShortage,
      foodShortage,
      militaryFundShortage,
      munitionsShortage,
    },
    warnings,
  };
}

/**
 * 비용 검증 (차감 전 부족 여부 확인 — 음수 방지)
 */
export function canAffordFinanceCost(
  save: GameSaveState,
  cost: FinanceCostBundle
): { ok: boolean; missing: string[]; message: string } {
  const res = getHeroTroopResources(save);
  const missing: string[] = [];
  if ((cost.gold ?? 0) > 0 && res.gold < (cost.gold ?? 0)) {
    missing.push(`은전 ${res.gold.toLocaleString()}/${(cost.gold ?? 0).toLocaleString()}`);
  }
  if ((cost.militaryFund ?? 0) > 0 && res.militaryFund < (cost.militaryFund ?? 0)) {
    missing.push(`군자금 ${res.militaryFund.toLocaleString()}/${(cost.militaryFund ?? 0).toLocaleString()}`);
  }
  if ((cost.food ?? 0) > 0 && res.food < (cost.food ?? 0)) {
    missing.push(`군량 ${res.food.toLocaleString()}/${(cost.food ?? 0).toLocaleString()}`);
  }
  if ((cost.munitions ?? 0) > 0 && res.munitions < (cost.munitions ?? 0)) {
    missing.push(`군수품 ${res.munitions.toLocaleString()}/${(cost.munitions ?? 0).toLocaleString()}`);
  }
  return {
    ok: missing.length === 0,
    missing,
    message: missing.length > 0 ? `자원 부족: ${missing.join(' · ')}` : '',
  };
}

export function spendFinanceCostOnSave(
  save: GameSaveState,
  cost: FinanceCostBundle,
  meta: { category: FinanceCategoryId; label: string; detail?: string }
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const check = canAffordFinanceCost(save, cost);
  if (!check.ok) {
    return { ok: false, message: check.message, nextSave: save };
  }
  const res = getHeroTroopResources(save);
  const goldCost = Math.max(0, Math.round(cost.gold ?? 0));
  const fundCost = Math.max(0, Math.round(cost.militaryFund ?? 0));
  const foodCost = Math.max(0, Math.round(cost.food ?? 0));
  const munCost = Math.max(0, Math.round(cost.munitions ?? 0));

  return {
    ok: true,
    message: `${meta.label} 완료`,
    nextSave: {
      ...save,
      gold: Math.max(0, res.gold - goldCost),
      militaryFund: Math.max(0, res.militaryFund - fundCost),
      food: Math.max(0, res.food - foodCost),
      munitions: Math.max(0, res.munitions - munCost),
      financeLedger: appendFinanceLedgerEntry(save.financeLedger, {
        day: save.day,
        category: meta.category,
        label: meta.label,
        goldDelta: goldCost > 0 ? -goldCost : undefined,
        militaryFundDelta: fundCost > 0 ? -fundCost : undefined,
        foodDelta: foodCost > 0 ? -foodCost : undefined,
        munitionsDelta: munCost > 0 ? -munCost : undefined,
        detail: meta.detail,
      }),
    },
  };
}

/**
 * 병종 개발/전직 비용 계산 (일반·정예·전용 병종 차등 + 병법 할인 적용)
 */
export function getTroopClassDevCost(
  classId: TroopClassId,
  save: GameSaveState
): {
  goldCost: number;
  militaryFundCost: number;
  munitionsCost: number;
  manualCost: number;
  tierLabel: '일반' | '정예' | '전용';
  warArtDiscountPct: number;
} {
  const cls = TROOP_CLASSES[classId];
  const discounts = computeEfficiencyDiscounts(save);
  const mult = 1 - discounts.warArtDevDiscountPct / 100;
  const isExclusive = Boolean(cls?.exclusiveHeroId);
  const isElite = !isExclusive && cls?.tier === 2;

  const baseFund = isExclusive ? 220 : isElite ? 120 : 40;
  const baseMunitions = isExclusive ? 28 : isElite ? 12 : 0;

  return {
    goldCost: Math.max(0, Math.round((cls?.goldCost ?? 0) * mult)),
    militaryFundCost: Math.round(baseFund * mult),
    munitionsCost: Math.round(baseMunitions * mult),
    manualCost: cls?.manualCost ?? 0,
    tierLabel: isExclusive ? '전용' : isElite ? '정예' : '일반',
    warArtDiscountPct: discounts.warArtDevDiscountPct,
  };
}

/**
 * 특수 병종 해금/훈련 비용 계산 (병법 할인 적용)
 */
export function getSpecialRegimentDevCost(
  regimentId: string,
  isUnlock: boolean,
  steps: number,
  save: GameSaveState
): {
  goldCost: number;
  militaryFundCost: number;
  munitionsCost: number;
  manualCost: number;
  warArtDiscountPct: number;
} {
  const def = SPECIAL_REGIMENTS.find((r) => r.id === regimentId);
  const discounts = computeEfficiencyDiscounts(save);
  const mult = 1 - discounts.warArtDevDiscountPct / 100;
  const cleanSteps = Math.max(1, Math.min(4, Math.floor(steps)));

  if (!def) {
    return {
      goldCost: 0,
      militaryFundCost: 0,
      munitionsCost: 0,
      manualCost: 0,
      warArtDiscountPct: discounts.warArtDevDiscountPct,
    };
  }

  if (isUnlock) {
    return {
      goldCost: Math.round(def.unlockGold * mult),
      militaryFundCost: Math.round(Math.max(120, def.unlockGold * 0.45) * mult),
      munitionsCost: Math.round((def.isVariant ? 35 : 22) * mult),
      manualCost: def.unlockManuals,
      warArtDiscountPct: discounts.warArtDevDiscountPct,
    };
  }

  return {
    goldCost: Math.round(def.trainGold * cleanSteps * mult),
    militaryFundCost: Math.round(Math.max(40, def.trainGold * 0.25) * cleanSteps * mult),
    munitionsCost: Math.round(6 * cleanSteps * mult),
    manualCost: 0,
    warArtDiscountPct: discounts.warArtDevDiscountPct,
  };
}

/**
 * 연무장 훈련/발전 비용 계산
 */
export function getTrainingActionCost(
  kind: TrainingCostKind,
  heroLevel: number,
  save: GameSaveState
): FinanceCostBundle {
  const discounts = computeEfficiencyDiscounts(save);
  const mult = 1 - discounts.warArtDevDiscountPct / 100;
  const lvScale = 1 + Math.max(0, heroLevel - 1) * 0.04;

  switch (kind) {
    case 'BASIC':
      return { gold: Math.max(20, Math.round(35 * lvScale * mult)) };
    case 'ADVANCED':
      return {
        gold: Math.max(50, Math.round(85 * lvScale * mult)),
        militaryFund: Math.max(25, Math.round(45 * lvScale * mult)),
      };
    case 'SPECIALIZED':
      return {
        gold: Math.max(60, Math.round(95 * lvScale * mult)),
        munitions: Math.max(5, Math.round(8 * lvScale * mult)),
      };
    case 'FACILITY':
      return {
        militaryFund: Math.max(80, Math.round(140 * lvScale * mult)),
        munitions: Math.max(10, Math.round(15 * mult)),
      };
    case 'SPECIAL':
    default:
      return {
        gold: Math.max(80, Math.round(120 * lvScale * mult)),
        militaryFund: Math.max(60, Math.round(90 * lvScale * mult)),
        munitions: Math.max(12, Math.round(16 * mult)),
      };
  }
}

/**
 * 출정 작전 보급 군량 계산 (초보자/군량 고갈 시 무료 최소 보급으로 진행 불가 방지)
 */
export function computeExpeditionSupplyCost(
  mission: Pick<MissionDef, 'difficulty' | 'provinceId' | 'towerFloor' | 'raidBossId' | 'isTrainingBattlefield' | 'isCitadelDefense'>,
  save: GameSaveState
): ExpeditionSupplyQuote {
  const rationMode = save.expeditionRationMode ?? 'STANDARD';
  const rationDef = EXPEDITION_RATION_MODES[rationMode] ?? EXPEDITION_RATION_MODES.STANDARD;
  const discounts = computeEfficiencyDiscounts(save);
  const curFood = clampNonNegInt(save.food, 0);

  const isLongRange = Boolean(mission.provinceId) || mission.difficulty >= 6;
  const isSpecialBattlefield = Boolean(mission.towerFloor || mission.raidBossId || mission.isTrainingBattlefield);

  let base = rationDef.foodCostPerBattle;
  if (mission.isCitadelDefense) {
    base = 0; // 치소 방어전 무료
  } else if (mission.difficulty <= 2 && !isSpecialBattlefield && !mission.provinceId) {
    base = Math.min(base, 12);
  } else {
    if (isLongRange) base += 18 + Math.max(0, mission.difficulty - 4) * 3;
    if (isSpecialBattlefield) base += 12 + Math.floor(mission.difficulty * 2);
  }

  const discounted =
    base === 0 ? 0 : Math.max(6, Math.round(base * (1 - discounts.flagSupplyDiscountPct / 100)));

  // 초보자 보호 및 무료 보급 반복 악용 방지: 1일 1회 비상 무료 최소 보급만 허용
  const alreadyUsedEmergencyToday =
    (save.financeShortageState?.lastEmergencySupplyDay ?? 0) >= save.day;
  const qualifiesEmergency =
    base > 0 && ((mission.difficulty <= 2 && curFood < discounted) || curFood < Math.min(10, discounted));
  const isFreeStarterSupply = qualifiesEmergency && !alreadyUsedEmergencyToday;
  const repeatEmptyFoodPenalty = qualifiesEmergency && alreadyUsedEmergencyToday;

  const foodCost = qualifiesEmergency ? 0 : Math.min(curFood, discounted);
  const reason = mission.isCitadelDefense
    ? '본성 방어전 무료 보급'
    : isFreeStarterSupply
    ? '비상 무료 최소 보급 (1일 1회 진행 보호)'
    : repeatEmptyFoodPenalty
    ? '군량 고갈 반복 출정 (사기 -3 패널티)'
    : isLongRange
    ? '장거리 원정 군량 보급'
    : isSpecialBattlefield
    ? '특수 전장 군량 보급'
    : '일반 전투 표준 보급';

  return {
    foodCost,
    baseFoodCost: base,
    isFreeStarterSupply,
    repeatEmptyFoodPenalty,
    isLongRange,
    isSpecialBattlefield,
    discountPct: discounts.flagSupplyDiscountPct,
    reason,
  };
}

/**
 * 연무장·인연 합동 특훈 비용의 단일 소스 계산 (UI 표시 ↔ 실제 차감 100% 일치)
 */
export function getHeroStatShopFinanceCost(
  baseGold: number,
  baseFame: number,
  curLv: number,
  save: GameSaveState
): { gold: number; militaryFund: number; fame: number; warArtDiscountPct: number } {
  const discounts = computeEfficiencyDiscounts(save);
  const militaryFund = Math.max(
    15,
    Math.min(80, Math.round((getTrainingActionCost('ADVANCED', curLv + 1, save).militaryFund ?? 30) * 0.6))
  );
  return {
    gold: Math.max(0, Math.round(baseGold)),
    militaryFund,
    fame: Math.max(0, Math.round(baseFame)),
    warArtDiscountPct: discounts.warArtDevDiscountPct,
  };
}

export function getJointTrainingFinanceCost(
  heroALevel: number,
  heroBLevel: number,
  save: GameSaveState
): { gold: number; munitions: number; warArtDiscountPct: number } {
  const discounts = computeEfficiencyDiscounts(save);
  const avgLv = Math.round((heroALevel + heroBLevel) / 2);
  const tCost = getTrainingActionCost('SPECIALIZED', avgLv, save);
  return {
    gold: 100,
    munitions: tCost.munitions ?? 8,
    warArtDiscountPct: discounts.warArtDevDiscountPct,
  };
}

export function getFormationNurtureFinanceCost(
  heroLevel: number,
  mode: 'SCROLL' | 'BUY',
  baseGold: number,
  baseTokens: number,
  save: GameSaveState
): { gold: number; militaryFund: number; tokens: number; warArtDiscountPct: number } {
  const discounts = computeEfficiencyDiscounts(save);
  const militaryFund =
    mode === 'BUY'
      ? Math.max(
          15,
          Math.min(60, Math.round((getTrainingActionCost('ADVANCED', heroLevel + 1, save).militaryFund ?? 30) * 0.5))
        )
      : 0;
  return {
    gold: Math.max(0, Math.round(baseGold)),
    militaryFund,
    tokens: Math.max(0, Math.round(baseTokens)),
    warArtDiscountPct: discounts.warArtDevDiscountPct,
  };
}

/**
 * 재정 원장 카테고리별 누적 지출/수입 집계 (통합 재정 보고서 표시용)
 */
export function computeFinanceLedgerCategoryTotals(
  ledger: FinanceTransactionRecord[] | undefined
): FinanceLedgerCategoryTotals {
  const totals: FinanceLedgerCategoryTotals = {
    trainingGold: 0,
    trainingFund: 0,
    trainingMunitions: 0,
    troopDevGold: 0,
    troopDevFund: 0,
    troopDevMunitions: 0,
    supplyFood: 0,
    replenishGold: 0,
    replenishFood: 0,
    battleRewardGold: 0,
    battleRewardFund: 0,
    battleRewardMunitions: 0,
    munitionsCraftGain: 0,
    treatmentGold: 0,
    treatmentFood: 0,
    treatmentMunitions: 0,
    deathCostGold: 0,
    deathCostFood: 0,
    deathCostMunitions: 0,
    revivalGold: 0,
  };
  for (const e of ledger ?? []) {
    if (e.category === 'TRAINING') {
      if ((e.goldDelta ?? 0) < 0) totals.trainingGold += Math.abs(e.goldDelta!);
      if ((e.militaryFundDelta ?? 0) < 0) totals.trainingFund += Math.abs(e.militaryFundDelta!);
      if ((e.munitionsDelta ?? 0) < 0) totals.trainingMunitions += Math.abs(e.munitionsDelta!);
    } else if (e.category === 'TROOP_DEVELOPMENT') {
      if ((e.goldDelta ?? 0) < 0) totals.troopDevGold += Math.abs(e.goldDelta!);
      if ((e.militaryFundDelta ?? 0) < 0) totals.troopDevFund += Math.abs(e.militaryFundDelta!);
      if ((e.munitionsDelta ?? 0) < 0) totals.troopDevMunitions += Math.abs(e.munitionsDelta!);
    } else if (e.category === 'EXPEDITION_SUPPLY') {
      if ((e.foodDelta ?? 0) < 0) totals.supplyFood += Math.abs(e.foodDelta!);
    } else if (e.category === 'TROOP_REPLENISH') {
      if ((e.goldDelta ?? 0) < 0) totals.replenishGold += Math.abs(e.goldDelta!);
      if ((e.foodDelta ?? 0) < 0) totals.replenishFood += Math.abs(e.foodDelta!);
    } else if (e.category === 'BATTLE_REWARD') {
      if ((e.goldDelta ?? 0) > 0) totals.battleRewardGold += e.goldDelta!;
      if ((e.militaryFundDelta ?? 0) > 0) totals.battleRewardFund += e.militaryFundDelta!;
      if ((e.munitionsDelta ?? 0) > 0) totals.battleRewardMunitions += e.munitionsDelta!;
    } else if (e.category === 'MUNITIONS_CRAFT') {
      if ((e.munitionsDelta ?? 0) > 0) totals.munitionsCraftGain += e.munitionsDelta!;
    } else if (e.category === 'WOUNDED_TREATMENT') {
      if ((e.goldDelta ?? 0) < 0) totals.treatmentGold += Math.abs(e.goldDelta!);
      if ((e.foodDelta ?? 0) < 0) totals.treatmentFood += Math.abs(e.foodDelta!);
      if ((e.munitionsDelta ?? 0) < 0) totals.treatmentMunitions += Math.abs(e.munitionsDelta!);
    } else if (e.category === 'HERO_DEATH_COST') {
      if ((e.goldDelta ?? 0) < 0) totals.deathCostGold += Math.abs(e.goldDelta!);
      if ((e.foodDelta ?? 0) < 0) totals.deathCostFood += Math.abs(e.foodDelta!);
      if ((e.munitionsDelta ?? 0) < 0) totals.deathCostMunitions += Math.abs(e.munitionsDelta!);
    } else if (e.category === 'HERO_REVIVAL') {
      if ((e.goldDelta ?? 0) < 0) totals.revivalGold += Math.abs(e.goldDelta!);
    }
  }
  return totals;
}

/**
 * 전투 승리 시 회수 가능한 군자금·군수품 전리품 계산
 */
export function computeBattleLordFinanceLoot(
  mission: Pick<MissionDef, 'difficulty' | 'provinceId' | 'raidBossId' | 'towerFloor'>,
  victory: boolean
): { militaryFundEarned: number; munitionsEarned: number } {
  if (!victory) {
    return { militaryFundEarned: 15, munitionsEarned: 2 };
  }
  const diff = Math.max(1, mission.difficulty ?? 1);
  const provBonus = mission.provinceId ? 90 : 0;
  const bossBonus = mission.raidBossId ? 70 : 0;
  const towerBonus = mission.towerFloor ? 35 : 0;
  return {
    militaryFundEarned: 45 + diff * 22 + provBonus + bossBonus + towerBonus,
    munitionsEarned: 6 + diff * 3 + (mission.provinceId ? 12 : 0) + (mission.raidBossId ? 10 : 0),
  };
}

/**
 * 장수 1명 병력 보충 (군량 + 은전 소비)
 */
export function replenishHeroTroopsOnSave(
  save: GameSaveState,
  heroId: string,
  requestedAmount?: number
): { ok: boolean; message: string; nextSave: GameSaveState; replenished: number } {
  const hero = save.roster?.[heroId];
  if (!hero) {
    return { ok: false, message: '보유하지 않은 장수입니다.', nextSave: save, replenished: 0 };
  }
  const { currentTroops, maxTroops } = getHeroTroopCounts(hero, save);
  const wounded = Math.max(0, Math.round(hero.woundedTroops ?? 0));
  const missing = Math.max(0, maxTroops - currentTroops - wounded);
  if (missing <= 0) {
    return {
      ok: false,
      message:
        wounded > 0
          ? `${HERO_TEMPLATES[heroId]?.name ?? heroId}: 빈 편제 없음 (부상병 ${wounded.toLocaleString()}명은 치료로 복귀)`
          : `${HERO_TEMPLATES[heroId]?.name ?? heroId} 병력이 이미 완편 상태입니다.`,
      nextSave: save,
      replenished: 0,
    };
  }
  const amount = requestedAmount ? Math.max(1, Math.min(missing, Math.round(requestedAmount))) : missing;
  const goldCost = Math.max(5, Math.round(amount * 0.08));
  const foodCost = Math.max(5, Math.round(amount * 0.1));

  const check = canAffordFinanceCost(save, { gold: goldCost, food: foodCost });
  if (!check.ok) {
    return { ok: false, message: `병력 보충 실패 — ${check.message}`, nextSave: save, replenished: 0 };
  }

  const res = getHeroTroopResources(save);
  const heroName = HERO_TEMPLATES[heroId]?.name ?? heroId;
  return {
    ok: true,
    message: `${heroName} 병력 +${amount.toLocaleString()}명 보충 완료 (은전 -${goldCost}, 군량 -${foodCost})`,
    replenished: amount,
    nextSave: {
      ...save,
      gold: Math.max(0, res.gold - goldCost),
      food: Math.max(0, res.food - foodCost),
      roster: {
        ...save.roster,
        [heroId]: {
          ...hero,
          currentTroops: currentTroops + amount,
          maxTroops,
        },
      },
      financeLedger: appendFinanceLedgerEntry(save.financeLedger, {
        day: save.day,
        category: 'TROOP_REPLENISH',
        label: `${heroName} 병력 보충 (+${amount.toLocaleString()}명)`,
        goldDelta: -goldCost,
        foodDelta: -foodCost,
      }),
    },
  };
}

export function replenishAllHeroTroopsOnSave(save: GameSaveState): {
  ok: boolean;
  message: string;
  nextSave: GameSaveState;
  totalReplenished: number;
} {
  let working = save;
  let totalReplenished = 0;
  let totalGold = 0;
  let totalFood = 0;
  let count = 0;

  for (const heroId of Object.keys(save.roster ?? {})) {
    const hero = working.roster[heroId];
    const { currentTroops, maxTroops } = getHeroTroopCounts(hero, working);
    const wounded = Math.max(0, Math.round(hero.woundedTroops ?? 0));
    const missing = Math.max(0, maxTroops - currentTroops - wounded);
    if (missing <= 0) continue;
    const goldCost = Math.max(5, Math.round(missing * 0.08));
    const foodCost = Math.max(5, Math.round(missing * 0.1));
    if (working.gold < goldCost || (working.food ?? 0) < foodCost) continue;
    working = {
      ...working,
      gold: Math.max(0, working.gold - goldCost),
      food: Math.max(0, (working.food ?? 0) - foodCost),
      roster: {
        ...working.roster,
        [heroId]: {
          ...hero,
          currentTroops: currentTroops + missing,
          maxTroops,
        },
      },
    };
    totalReplenished += missing;
    totalGold += goldCost;
    totalFood += foodCost;
    count += 1;
  }

  if (count === 0) {
    return {
      ok: false,
      message: '보충할 병력이 없거나 은전·군량이 부족합니다.',
      nextSave: save,
      totalReplenished: 0,
    };
  }

  return {
    ok: true,
    message: `전군 ${count}명 병력 +${totalReplenished.toLocaleString()}명 보충 완료 (은전 -${totalGold}, 군량 -${totalFood})`,
    totalReplenished,
    nextSave: {
      ...working,
      financeLedger: appendFinanceLedgerEntry(working.financeLedger, {
        day: save.day,
        category: 'TROOP_REPLENISH',
        label: `전군 병력 일괄 보충 (${count}명, +${totalReplenished.toLocaleString()})`,
        goldDelta: -totalGold,
        foodDelta: -totalFood,
      }),
    },
  };
}

/**
 * 전투 종료 후 실제 남은 병력 비율을 장수 데이터에 반영 (최소 15% 부상병 보존)
 */
export function applyBattleTroopLossesToRoster(
  roster: Record<string, HeroInstance>,
  save: Pick<GameSaveState, 'buildings' | 'specialRegiments'>,
  heroEndTroopRatios?: Record<string, number>
): Record<string, HeroInstance> {
  if (!heroEndTroopRatios) return roster;
  const nextRoster = { ...roster };
  for (const [heroId, rawRatio] of Object.entries(heroEndTroopRatios)) {
    const hero = nextRoster[heroId];
    if (!hero || !Number.isFinite(rawRatio)) continue;
    const maxTroops = computeHeroMaxTroops(hero, save);
    const prevCurrent =
      typeof hero.currentTroops === 'number' && Number.isFinite(hero.currentTroops)
        ? Math.max(0, Math.min(maxTroops, Math.round(hero.currentTroops)))
        : maxTroops;
    // 패배/전멸 시 15% 부상병 생환 보장, 단 전투 진입 병력 이상으로 복제·회복되는 악용 방지
    const woundedFloor = Math.min(prevCurrent, Math.round(maxTroops * 0.15));
    const clampedRatio = Math.max(0, Math.min(1, rawRatio));
    const computedEnd = Math.round(maxTroops * clampedRatio);
    const finalTroops =
      prevCurrent <= 0 ? 0 : Math.min(prevCurrent, Math.max(woundedFloor, computedEnd));
    nextRoster[heroId] = {
      ...hero,
      maxTroops,
      currentTroops: Math.max(0, Math.min(maxTroops, finalTroops)),
    };
  }
  return nextRoster;
}

/**
 * 치소 기존 제작/자원 시스템을 군수품 생산과 연결
 */
export function craftMunitionsFromCitadelOnSave(
  save: GameSaveState,
  mode: 'IRON_WOOD' | 'GOLD_RATION'
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const res = getHeroTroopResources(save);
  const forgeLv = save.buildings?.imperial_forge ?? 0;
  const yieldBonus = 1 + forgeLv * 0.08;

  if (mode === 'IRON_WOOD') {
    const ironCost = 10;
    const woodCost = 10;
    if ((save.iron ?? 0) < ironCost || (save.wood ?? 0) < woodCost) {
      return {
        ok: false,
        message: `철광 ${save.iron ?? 0}/${ironCost} · 목재 ${save.wood ?? 0}/${woodCost} 부족`,
        nextSave: save,
      };
    }
    const gained = Math.round(20 * yieldBonus);
    return {
      ok: true,
      message: `군수품 제작 완료! (철광 -${ironCost}, 목재 -${woodCost} → 군수품 +${gained})`,
      nextSave: {
        ...save,
        iron: Math.max(0, (save.iron ?? 0) - ironCost),
        wood: Math.max(0, (save.wood ?? 0) - woodCost),
        munitions: res.munitions + gained,
        financeLedger: appendFinanceLedgerEntry(save.financeLedger, {
          day: save.day,
          category: 'MUNITIONS_CRAFT',
          label: `치소 군수품 제작 (자재 가공)`,
          munitionsDelta: gained,
          detail: `철광 -${ironCost}, 목재 -${woodCost}`,
        }),
      },
    };
  }

  // GOLD_RATION
  const goldCost = 90;
  const foodCost = 20;
  const check = canAffordFinanceCost(save, { gold: goldCost, food: foodCost });
  if (!check.ok) {
    return { ok: false, message: `군수품 조달 실패 — ${check.message}`, nextSave: save };
  }
  const gained = Math.round(18 * yieldBonus);
  return {
    ok: true,
    message: `군수품 긴급 조달 완료! (은전 -${goldCost}, 군량 -${foodCost} → 군수품 +${gained})`,
    nextSave: {
      ...save,
      gold: Math.max(0, res.gold - goldCost),
      food: Math.max(0, res.food - foodCost),
      munitions: res.munitions + gained,
      financeLedger: appendFinanceLedgerEntry(save.financeLedger, {
        day: save.day,
        category: 'MUNITIONS_CRAFT',
        label: `군수품 상단 조달`,
        goldDelta: -goldCost,
        foodDelta: -foodCost,
        munitionsDelta: gained,
      }),
    },
  };
}

/**
 * 정기 재정 정산 (1일 1회 원자적·멱등 처리)
 * - 동일 날짜(lastFinanceSettleDay >= nextDay) 재실행 시 중복 차감 없이 즉시 스킵
 * - 저장 후 재접속해도 lastFinanceSettleDay가 세이브에 남아 중복 정산 원천 차단
 * - 봉록 부족 시 장수 이탈 없음 (경고 및 완만한 사기 하락만 적용)
 * - alreadySettledBaseEconGoldUpkeep / FoodUpkeep 인자로 dailyTurnSystem과의 이중 차감 방지
 */
export function settleDailyLordFinanceOnSave(
  save: GameSaveState,
  nextDay: number,
  options?: {
    alreadySettledBaseEconGoldUpkeep?: number;
    alreadySettledBaseEconFoodUpkeep?: number;
    includeDeploymentAllowance?: boolean;
  }
): {
  nextSave: GameSaveState;
  skipped: boolean;
  snapshot: LordFinanceSnapshot;
  ledgerPatch: Partial<NationalDailyLedger>;
  warnings: string[];
} {
  const migrated = migrateLegacyFinanceSave(save);
  const snapshot = computeLordFinanceSnapshot(migrated, undefined, undefined, {
    includeDeploymentAllowance: options?.includeDeploymentAllowance,
  });

  // 멱등 가드: 같은 날짜 또는 이전 날짜로 중복 정산 방지
  if ((save.lastFinanceSettleDay ?? 0) >= nextDay) {
    return {
      nextSave: save,
      skipped: true,
      snapshot,
      ledgerPatch: {},
      warnings: [],
    };
  }

  const basePaidGoldUpkeep = Math.max(0, options?.alreadySettledBaseEconGoldUpkeep ?? 0);
  const basePaidFoodUpkeep = Math.max(0, options?.alreadySettledBaseEconFoodUpkeep ?? 0);

  // alreadySettledBaseEcon*Upkeep이 전달된 경우(applyIntegratedGovernanceTurnStep 경유),
  // 이미 차감된 기본 병력 유지비는 빼고 장수 봉록 + 추가 차액만 정산하여 0% 중복 차감!
  const standaloneMode = options?.alreadySettledBaseEconGoldUpkeep === undefined;
  const incrementalGoldUpkeep = standaloneMode
    ? snapshot.expenses.troopGoldUpkeep
    : Math.max(0, snapshot.expenses.troopGoldUpkeep - basePaidGoldUpkeep);
  const incrementalFoodUpkeep = standaloneMode
    ? snapshot.expenses.troopFoodUpkeep
    : Math.max(0, snapshot.expenses.troopFoodUpkeep - basePaidFoodUpkeep);

  const goldIncomeToAdd = standaloneMode ? snapshot.income.gold : 0;
  const foodIncomeToAdd = standaloneMode ? snapshot.income.food : 0;

  const extraOverheadGold =
    snapshot.expenses.facilityUpkeepGold +
    snapshot.expenses.territoryAdminGold +
    snapshot.expenses.armyScaleSurchargeGold;
  const extraOverheadFood =
    snapshot.expenses.territoryAdminFood + snapshot.expenses.armyScaleSurchargeFood;

  const goldCharge =
    snapshot.expenses.heroStipendTotal +
    snapshot.expenses.deploymentAllowanceTotal +
    incrementalGoldUpkeep +
    extraOverheadGold;
  const foodCharge = incrementalFoodUpkeep + extraOverheadFood;
  const fundIncome = snapshot.income.militaryFund;
  const fundCharge = snapshot.expenses.totalMilitaryFundExpense;
  const munIncome = snapshot.income.munitions;
  const munCharge = snapshot.expenses.totalMunitionsExpense;

  const curGold = migrated.gold + goldIncomeToAdd;
  const curFood = (migrated.food ?? 0) + foodIncomeToAdd;
  const curFund = (migrated.militaryFund ?? INITIAL_MILITARY_FUND) + fundIncome;
  const curMun = (migrated.munitions ?? INITIAL_MUNITIONS) + munIncome;

  const stipendShortage = curGold < goldCharge;
  const fundShortage = fundCharge > 0 && curFund < fundCharge;
  const munShortage = munCharge > 0 && curMun < munCharge;
  const supplyShortage = curFood < foodCharge || fundShortage || munShortage;

  const nextGold = Math.max(0, curGold - goldCharge);
  const nextFood = Math.max(0, curFood - foodCharge);
  const nextFund = Math.max(0, curFund - fundCharge);
  const nextMun = Math.max(0, curMun - munCharge);

  const warnings: string[] = [];
  if (stipendShortage) {
    warnings.push(
      `봉록·운영 은전 부족(필요 ${goldCharge.toLocaleString()} / 가용 ${curGold.toLocaleString()}): 전군 사기가 -4 하락했습니다. (장수 이탈 없음)`
    );
  }
  if (curFood < foodCharge) {
    warnings.push(
      `병력·영토 유지 군량 부족(필요 ${foodCharge.toLocaleString()} / 가용 ${curFood.toLocaleString()}): 사기 하락 주의!`
    );
  }
  if (fundShortage) {
    warnings.push(
      `군자금 운영비 부족(필요 ${fundCharge.toLocaleString()} / 가용 ${curFund.toLocaleString()}): 시설·영토 투자 효율에 주의하세요.`
    );
  }
  if (munShortage) {
    warnings.push(
      `특수·정예 병종·시설 군수품 부족(필요 ${munCharge} / 가용 ${curMun}): 군수품을 보충하세요.`
    );
  }

  const prevShortage: FinanceShortageState = migrated.financeShortageState ?? {
    stipendShortageDays: 0,
    supplyShortageDays: 0,
  };
  const nextShortage: FinanceShortageState = {
    stipendShortageDays: stipendShortage ? prevShortage.stipendShortageDays + 1 : 0,
    supplyShortageDays: supplyShortage ? prevShortage.supplyShortageDays + 1 : 0,
    lastWarning: warnings[0],
    lastEmergencySupplyDay: prevShortage.lastEmergencySupplyDay,
    emergencySupplyCountToday: prevShortage.emergencySupplyCountToday,
  };

  let nextMilitary = migrated.nationalMilitary;
  if (nextMilitary && (stipendShortage || munShortage || fundShortage)) {
    const moralePenalty =
      (stipendShortage ? 4 : 0) + (munShortage ? 2 : 0) + (fundShortage ? 2 : 0);
    nextMilitary = {
      ...nextMilitary,
      morale: Math.max(20, nextMilitary.morale - moralePenalty),
    };
  }

  const nextLedger = appendFinanceLedgerEntry(migrated.financeLedger, {
    day: nextDay,
    category: 'SETTLEMENT',
    label: `제 ${nextDay}일 정기 재정 정산`,
    goldDelta: goldIncomeToAdd - goldCharge,
    militaryFundDelta: fundIncome - fundCharge,
    foodDelta: foodIncomeToAdd - foodCharge,
    munitionsDelta: munIncome - munCharge,
    detail: `봉록 -${snapshot.expenses.heroStipendTotal} · 병력유지 은-${snapshot.expenses.troopGoldUpkeep}/식-${snapshot.expenses.troopFoodUpkeep}${
      munCharge > 0 ? `/군수-${munCharge}` : ''
    } · 시설·영토 운영 은-${extraOverheadGold}/자금-${fundCharge}`,
  });

  return {
    skipped: false,
    snapshot,
    warnings,
    ledgerPatch: {
      militaryFundProduced: fundIncome,
      militaryFundExpense: fundCharge,
      netMilitaryFund: fundIncome - fundCharge,
      munitionsProduced: munIncome,
      munitionsConsumed: munCharge,
      netMunitions: munIncome - munCharge,
      heroStipendTotal: snapshot.expenses.heroStipendTotal,
      troopGoldUpkeep: snapshot.expenses.troopGoldUpkeep,
      troopFoodUpkeep: snapshot.expenses.troopFoodUpkeep,
      specialRegimentMunitionsUpkeep: snapshot.expenses.specialTroopMunitionsUpkeep,
      facilityUpkeepGold: snapshot.expenses.facilityUpkeepGold,
      facilityUpkeepFund: snapshot.expenses.facilityUpkeepFund,
      territoryAdminGold: snapshot.expenses.territoryAdminGold,
      territoryAdminFund: snapshot.expenses.territoryAdminFund,
    },
    nextSave: {
      ...migrated,
      gold: nextGold,
      food: nextFood,
      militaryFund: nextFund,
      munitions: nextMun,
      nationalMilitary: nextMilitary,
      lastFinanceSettleDay: nextDay,
      financeLedger: nextLedger,
      financeShortageState: nextShortage,
    },
  };
}
