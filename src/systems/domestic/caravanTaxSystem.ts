import {
  CaravanGuildState,
  GameSaveState,
  NationalTaxRateTier,
  TaxSettlementRecord,
} from '../../types/game';
import { getActiveNationalPolicy } from '../governance/policySystem';
import { evaluateNationalOfficers } from '../governance/officerSystem';
import { normalizeNationalMilitary } from '../military/militarySystem';
import { evaluateGukgiBenefits } from './gukgiBenefitSystem';
import { TAX_RATE_DEFS, getTaxGoldMultiplier } from './taxationSystem';
import { normalizeStableFeedStorage } from './stableFeedSystem';
import { normalizeItemEconomyState } from '../items/itemInventorySystem';

export interface DishRationDef {
  itemId: string;
  name: string;
  categoryLabel: string;
  baseRationValue: number;
  moraleBonus: number;
  supplyBonus: number;
  culinaryTrait: string;
  summary: string;
}

/**
 * 음식·요리·식자재 종류별 군량 환산 테이블
 * itemCatalog.ts의 실제 아이템 ID와 1:1 매칭
 */
export const DISH_RATION_DEFS: DishRationDef[] = [
  {
    itemId: 'chiso_granary_aged_rice',
    name: '창고 묵은쌀',
    categoryLabel: '기본 곡식',
    baseRationValue: 65,
    moraleBonus: 0,
    supplyBonus: 2,
    culinaryTrait: '안정 비축',
    summary: '오래 보관하기 좋은 기본 군량미입니다.',
  },
  {
    itemId: 'spec_jizhou_fine_grain',
    name: '기주 특산 햇곡식',
    categoryLabel: '특산 곡물',
    baseRationValue: 95,
    moraleBonus: 2,
    supplyBonus: 4,
    culinaryTrait: '풍년 수확',
    summary: '기주 평야에서 거둔 고품질 햇곡식으로 환산율이 높습니다.',
  },
  {
    itemId: 'spec_qingzhou_sea_salt',
    name: '청주 동해 자염',
    categoryLabel: '염장 조미료',
    baseRationValue: 85,
    moraleBonus: 2,
    supplyBonus: 5,
    culinaryTrait: '장기 염장',
    summary: '행군·장기 원정용 염장 보존과 조미에 필수인 청주 자염입니다.',
  },
  {
    itemId: 'chiso_granary_pheasant_meat',
    name: '치소 수렵 진수 육류',
    categoryLabel: '육류 식재료',
    baseRationValue: 95,
    moraleBonus: 3,
    supplyBonus: 3,
    culinaryTrait: '단백 보충',
    summary: '둔전 목장과 수렵장에서 공급되는 정선 육류 식재료입니다.',
  },
  {
    itemId: 'craft_food_steamed_millet',
    name: '정선 쌀밥·보급 주먹밥',
    categoryLabel: '기초 요리',
    baseRationValue: 55,
    moraleBonus: 4,
    supplyBonus: 4,
    culinaryTrait: '신속 배식',
    summary: '간편히 배식해 즉각 사기를 끌어올리는 기본 군영식입니다.',
  },
  {
    itemId: 'craft_food_roasted_meat',
    name: '구운 꿩고기·갈비탕',
    categoryLabel: '육류 요리',
    baseRationValue: 130,
    moraleBonus: 7,
    supplyBonus: 6,
    culinaryTrait: '사기 진작',
    summary: '뜨끈한 진국과 구운 고기로 병사들의 전투 의욕을 북돋웁니다.',
  },
  {
    itemId: 'craft_food_campaign_rations',
    name: '건조 육포·원정 보급식',
    categoryLabel: '군수 요리',
    baseRationValue: 165,
    moraleBonus: 5,
    supplyBonus: 10,
    culinaryTrait: '원정 휴대',
    summary: '휴대성과 열량이 뛰어난 군수 전용 전투 보급식입니다.',
  },
  {
    itemId: 'craft_food_medicinal_soup',
    name: '삼계 보양 약선탕',
    categoryLabel: '약선 요리',
    baseRationValue: 220,
    moraleBonus: 10,
    supplyBonus: 8,
    culinaryTrait: '전군 보양',
    summary: '약초와 육류를 고아낸 최고급 보양식으로 대군 사기를 크게 높입니다.',
  },
  {
    itemId: 'craft_food_imperial_banquet',
    name: '팔진 연회 성찬',
    categoryLabel: '황실 연회',
    baseRationValue: 420,
    moraleBonus: 16,
    supplyBonus: 15,
    culinaryTrait: '연회 극대화',
    summary: '황실급 성찬 요리로 막대한 군량 가치와 전군 사기를 동시에 제공합니다.',
  },
];

export const DISH_RATION_MAP: Record<string, DishRationDef> = Object.fromEntries(
  DISH_RATION_DEFS.map((d) => [d.itemId, d])
);

export interface CaravanSupplyPackDef {
  id: string;
  name: string;
  goldCost: number;
  kind: 'DIRECT_FOOD' | 'CATALOG_DISH' | 'HORSE_FEED';
  foodGain?: number;
  itemId?: string;
  qty?: number;
  feedType?: 'HAY' | 'OAT' | 'PREMIUM';
  tag: string;
  desc: string;
}

export const CARAVAN_SUPPLY_PACKS: CaravanSupplyPackDef[] = [
  {
    id: 'pack_grain_basic',
    name: '군량 조·보리 100석',
    goldCost: 80,
    kind: 'DIRECT_FOOD',
    foodGain: 100,
    tag: '기본 군량',
    desc: '즉시 치소 군량 창고에 +100을 비축합니다.',
  },
  {
    id: 'pack_grain_bulk',
    name: '대군 군량미 320석',
    goldCost: 230,
    kind: 'DIRECT_FOOD',
    foodGain: 320,
    tag: '대량 할인',
    desc: '병력 규모가 커졌을 때 유리한 대량 군량 묶음입니다.',
  },
  {
    id: 'pack_dish_millet',
    name: '정선 쌀밥·주먹밥 ×2',
    goldCost: 135,
    kind: 'CATALOG_DISH',
    itemId: 'craft_food_steamed_millet',
    qty: 2,
    tag: '요리 편입',
    desc: '가방에 주먹밥 2개를 들여 군량 환산 또는 장수 회복에 활용합니다.',
  },
  {
    id: 'pack_dish_meat_soup',
    name: '구운 꿩고기·갈비탕 ×1',
    goldCost: 195,
    kind: 'CATALOG_DISH',
    itemId: 'craft_food_roasted_meat',
    qty: 1,
    tag: '고급 요리',
    desc: '높은 군량 환산치(기본 130)와 사기 진작 효과를 가진 요리입니다.',
  },
  {
    id: 'pack_dish_rations',
    name: '건조 육포·원정 보급식 ×1',
    goldCost: 175,
    kind: 'CATALOG_DISH',
    itemId: 'craft_food_campaign_rations',
    qty: 1,
    tag: '군수 요리',
    desc: '원정용 특제 건어·육포(기본 165)를 구매합니다.',
  },
  {
    id: 'pack_horse_hay',
    name: '마구간 건초 묶음 ×5',
    goldCost: 75,
    kind: 'HORSE_FEED',
    feedType: 'HAY',
    qty: 5,
    tag: '말 먹이',
    desc: '마구간 저장소에 건초 +5개를 즉시 입고합니다.',
  },
  {
    id: 'pack_horse_oat',
    name: '귀리·콩 사료 ×3',
    goldCost: 110,
    kind: 'HORSE_FEED',
    feedType: 'OAT',
    qty: 3,
    tag: '중급 사료',
    desc: '마구간 저장소에 귀리·콩 사료 +3개를 입고합니다.',
  },
  {
    id: 'pack_horse_premium',
    name: '특제 명마 사료 ×2',
    goldCost: 155,
    kind: 'HORSE_FEED',
    feedType: 'PREMIUM',
    qty: 2,
    tag: '고급 사료',
    desc: '마구간 저장소에 특제 명마 사료 +2개를 입고합니다.',
  },
];

export function createDefaultCaravanGuildState(day = 1): CaravanGuildState {
  return {
    isOpen: true,
    guildName: '천하 군수 상단',
    ownerHeroId: null, // 현재 상단 주인 없음(공석)
    pendingGoldTax: 0,
    pendingFoodTax: 0,
    prepaidGoldCredit: 0,
    prepaidFoodCredit: 0,
    settlementCycleDays: 1,
    lastSettlementDay: day,
    totalGoldSettled: 0,
    totalFoodSettled: 0,
    autoSettleOnDay: true,
    settlementHistory: [],
  };
}

export function normalizeCaravanGuildState(
  raw: Partial<CaravanGuildState> | undefined,
  currentDay = 1
): CaravanGuildState {
  const base = createDefaultCaravanGuildState(currentDay);
  if (!raw) return base;
  const cycle =
    raw.settlementCycleDays === 3 || raw.settlementCycleDays === 7 ? raw.settlementCycleDays : 1;
  return {
    isOpen: raw.isOpen !== false,
    guildName: typeof raw.guildName === 'string' && raw.guildName.trim() ? raw.guildName.trim() : base.guildName,
    ownerHeroId: typeof raw.ownerHeroId === 'string' ? raw.ownerHeroId : null,
    pendingGoldTax: Math.max(0, Math.round(Number(raw.pendingGoldTax) || 0)),
    pendingFoodTax: Math.max(0, Math.round(Number(raw.pendingFoodTax) || 0)),
    prepaidGoldCredit: Math.max(0, Math.round(Number(raw.prepaidGoldCredit) || 0)),
    prepaidFoodCredit: Math.max(0, Math.round(Number(raw.prepaidFoodCredit) || 0)),
    settlementCycleDays: cycle,
    lastSettlementDay: Math.max(1, Math.floor(Number(raw.lastSettlementDay) || currentDay)),
    totalGoldSettled: Math.max(0, Math.round(Number(raw.totalGoldSettled) || 0)),
    totalFoodSettled: Math.max(0, Math.round(Number(raw.totalFoodSettled) || 0)),
    autoSettleOnDay: raw.autoSettleOnDay !== false,
    settlementHistory: Array.isArray(raw.settlementHistory)
      ? raw.settlementHistory.slice(0, 30)
      : [],
  };
}

export function computeEffectiveDishRationValue(
  dish: DishRationDef,
  save: Pick<GameSaveState, 'gukgiBenefitLevels' | 'strategyTechLevels'>
): {
  effectiveRation: number;
  baseRation: number;
  yieldBonusPct: number;
  reserveBonusPct: number;
  effectiveMoraleBonus: number;
} {
  const gukgi = evaluateGukgiBenefits(save);
  const totalPct = gukgi.culinaryRationYieldPct + gukgi.culinaryReserveBonusPct;
  const supplyExtraRation = Math.max(0, dish.supplyBonus * 2);
  const effectiveRation = Math.max(
    1,
    Math.round((dish.baseRationValue + supplyExtraRation) * (1 + totalPct / 100))
  );
  return {
    effectiveRation,
    baseRation: dish.baseRationValue,
    yieldBonusPct: gukgi.culinaryRationYieldPct,
    reserveBonusPct: gukgi.culinaryReserveBonusPct,
    effectiveMoraleBonus: dish.moraleBonus + gukgi.culinaryMoraleBonus,
  };
}

export interface TroopTaxCalculation {
  activeTroops: number;
  horseCount: number;
  taxRateTier: NationalTaxRateTier;
  taxRateLabel: string;
  cycleDays: number;
  perDayGoldRaw: number;
  perDayFoodRaw: number;
  perDayGoldFinal: number;
  perDayFoodFinal: number;
  perDayHorseFeedEstimate: number;
  cycleGoldTotal: number;
  cycleFoodTotal: number;
  pendingGoldTax: number;
  pendingFoodTax: number;
  prepaidGoldCredit: number;
  prepaidFoodCredit: number;
  effectiveGoldDue: number;
  effectiveFoodDue: number;
  logisticsDiscountPct: number;
  gukgiTaxGoldReducePct: number;
  gukgiFoodReducePct: number;
  gukgiHorseFeedReducePct: number;
  savedGoldPerDay: number;
  savedFoodPerDay: number;
}

/**
 * 병력 수에 비례한 금전·군량 세금 및 추후 예상 세금 계산기
 * override 파라미터로 미래 병력 수·세율·주기 시뮬레이션 가능
 */
export function computeTroopProportionalTax(
  save: GameSaveState,
  overrides?: {
    activeTroops?: number;
    horseCount?: number;
    taxRateTier?: NationalTaxRateTier;
    cycleDays?: number;
  }
): TroopTaxCalculation {
  const mil = normalizeNationalMilitary(save);
  const guild = normalizeCaravanGuildState(save.caravanGuild, save.day);
  const officers = evaluateNationalOfficers(save);
  const policy = getActiveNationalPolicy(save.nationalPolicyId);
  const gukgi = evaluateGukgiBenefits(save);

  const activeTroops = Math.max(0, Math.round(overrides?.activeTroops ?? mil.activeTroops));
  const horseCount = Math.max(0, Math.round(overrides?.horseCount ?? (save.horses?.length ?? 0)));
  const taxRateTier = overrides?.taxRateTier ?? save.taxRateTier ?? 'NORMAL';
  const taxDef = TAX_RATE_DEFS[taxRateTier] ?? TAX_RATE_DEFS.NORMAL;
  const cycleDays = Math.max(1, Math.round(overrides?.cycleDays ?? guild.settlementCycleDays));

  const logisticsDiscountPct = Math.min(28, Math.round(officers.jobTotals.LOGISTICS.totalEfficiency * 9));
  const policyUpkeepMult = Math.max(0.65, 1 + policy.modifiers.troopUpkeepPct / 100);

  const taxGoldMult = getTaxGoldMultiplier(taxRateTier);

  // 기본 100명당 하루 군량 ~1.05, 금전 ~0.72 (기존 militarySystem과 동일 스케일)
  const perDayFoodRaw = Math.max(
    activeTroops > 0 ? 8 : 0,
    Math.round((activeTroops / 95) * policyUpkeepMult * (1 - logisticsDiscountPct / 100))
  );
  const perDayGoldRaw = Math.max(
    activeTroops > 0 ? 6 : 0,
    Math.round((activeTroops / 140) * policyUpkeepMult * taxGoldMult * (1 - logisticsDiscountPct / 200))
  );

  const perDayFoodFinal = Math.max(
    activeTroops > 0 ? 4 : 0,
    Math.round(perDayFoodRaw * (1 - gukgi.foodUpkeepReducePct / 100))
  );
  const perDayGoldFinal = Math.max(
    activeTroops > 0 ? 3 : 0,
    Math.round(perDayGoldRaw * (1 - gukgi.taxGoldReducePct / 100))
  );

  // 군마 1필당 기본 일일 사료 소모 1 (국기 절감 적용 시 최소 0.4까지 감소하여 실제 공급 주기 절약 반영)
  const perDayHorseFeedEstimate =
    horseCount <= 0
      ? 0
      : Number(Math.max(horseCount * 0.4, horseCount * (1 - gukgi.horseFeedReducePct / 100)).toFixed(1));

  const cycleGoldTotal = perDayGoldFinal * cycleDays;
  const cycleFoodTotal = perDayFoodFinal * cycleDays;

  const effectiveGoldDue = Math.max(
    0,
    cycleGoldTotal + guild.pendingGoldTax - guild.prepaidGoldCredit
  );
  const effectiveFoodDue = Math.max(
    0,
    cycleFoodTotal + guild.pendingFoodTax - guild.prepaidFoodCredit
  );

  return {
    activeTroops,
    horseCount,
    taxRateTier,
    taxRateLabel: taxDef.name,
    cycleDays,
    perDayGoldRaw,
    perDayFoodRaw,
    perDayGoldFinal,
    perDayFoodFinal,
    perDayHorseFeedEstimate,
    cycleGoldTotal,
    cycleFoodTotal,
    pendingGoldTax: guild.pendingGoldTax,
    pendingFoodTax: guild.pendingFoodTax,
    prepaidGoldCredit: guild.prepaidGoldCredit,
    prepaidFoodCredit: guild.prepaidFoodCredit,
    effectiveGoldDue,
    effectiveFoodDue,
    logisticsDiscountPct,
    gukgiTaxGoldReducePct: gukgi.taxGoldReducePct,
    gukgiFoodReducePct: gukgi.foodUpkeepReducePct,
    gukgiHorseFeedReducePct: gukgi.horseFeedReducePct,
    savedGoldPerDay: Math.max(0, perDayGoldRaw - perDayGoldFinal),
    savedFoodPerDay: Math.max(0, perDayFoodRaw - perDayFoodFinal),
  };
}

export function settleCaravanTaxOnSave(
  save: GameSaveState,
  mode: 'FULL' | 'PREPAY' | 'DEFER',
  daysOverride?: number
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const guild = normalizeCaravanGuildState(save.caravanGuild, save.day);
  const calc = computeTroopProportionalTax(save, {
    cycleDays: daysOverride ?? guild.settlementCycleDays,
  });

  if (mode === 'DEFER') {
    const record: TaxSettlementRecord = {
      id: `tax_${save.day}_${guild.settlementHistory.length}_${Date.now()}`,
      day: save.day,
      activeTroops: calc.activeTroops,
      taxRateTier: calc.taxRateTier,
      cycleDays: calc.cycleDays,
      goldTaxDue: calc.cycleGoldTotal,
      goldTaxPaid: 0,
      foodRationDue: calc.cycleFoodTotal,
      foodRationPaid: 0,
      mode: 'DEFER',
      note: `${calc.cycleDays}일분 세금 이월 유예 (추후 상단 정산 필요)`,
    };
    return {
      ok: true,
      message: `${calc.cycleDays}일분 병력 세금을 이월했습니다. (이월 금전 +${calc.cycleGoldTotal}, 이월 군량 +${calc.cycleFoodTotal})`,
      nextSave: {
        ...save,
        caravanGuild: {
          ...guild,
          pendingGoldTax: guild.pendingGoldTax + calc.cycleGoldTotal,
          pendingFoodTax: guild.pendingFoodTax + calc.cycleFoodTotal,
          lastSettlementDay: save.day,
          settlementHistory: [record, ...guild.settlementHistory].slice(0, 30),
        },
      },
    };
  }

  if (mode === 'PREPAY') {
    const prepayGold = calc.cycleGoldTotal;
    const prepayFood = calc.cycleFoodTotal;
    if (save.gold < prepayGold || (save.food ?? 0) < prepayFood) {
      return {
        ok: false,
        message: `선납 적립에 은화 ${prepayGold.toLocaleString()} · 군량 ${prepayFood.toLocaleString()}이 필요합니다.`,
        nextSave: save,
      };
    }
    const record: TaxSettlementRecord = {
      id: `tax_${save.day}_${guild.settlementHistory.length}_${Date.now()}`,
      day: save.day,
      activeTroops: calc.activeTroops,
      taxRateTier: calc.taxRateTier,
      cycleDays: calc.cycleDays,
      goldTaxDue: prepayGold,
      goldTaxPaid: prepayGold,
      foodRationDue: prepayFood,
      foodRationPaid: prepayFood,
      mode: 'PREPAY',
      note: `${calc.cycleDays}일분 선납 예치 (추후 정산 시 자동 차감)`,
    };
    return {
      ok: true,
      message: `상단에 ${calc.cycleDays}일분 세금 선납 예치 완료! (은화 ${prepayGold.toLocaleString()}, 군량 ${prepayFood.toLocaleString()})`,
      nextSave: {
        ...save,
        gold: save.gold - prepayGold,
        food: Math.max(0, (save.food ?? 0) - prepayFood),
        caravanGuild: {
          ...guild,
          prepaidGoldCredit: guild.prepaidGoldCredit + prepayGold,
          prepaidFoodCredit: guild.prepaidFoodCredit + prepayFood,
          totalGoldSettled: guild.totalGoldSettled + prepayGold,
          totalFoodSettled: guild.totalFoodSettled + prepayFood,
          lastSettlementDay: save.day,
          settlementHistory: [record, ...guild.settlementHistory].slice(0, 30),
        },
      },
    };
  }

  // FULL (미납금·당기 세금 일괄 정산, 선납 크레딧 우선 사용 + 미납금 없는 당기분은 자동 크레딧 예치해 이중 차감 방지)
  const hadPendingGold = guild.pendingGoldTax > 0;
  const hadPendingFood = guild.pendingFoodTax > 0;
  const goldDueTotal = hadPendingGold ? guild.pendingGoldTax : calc.cycleGoldTotal;
  const foodDueTotal = hadPendingFood ? guild.pendingFoodTax : calc.cycleFoodTotal;

  const goldFromCredit = Math.min(guild.prepaidGoldCredit, goldDueTotal);
  const foodFromCredit = Math.min(guild.prepaidFoodCredit, foodDueTotal);
  const netGoldNeed = goldDueTotal - goldFromCredit;
  const netFoodNeed = foodDueTotal - foodFromCredit;

  if (netGoldNeed === 0 && netFoodNeed === 0 && goldDueTotal === 0 && foodDueTotal === 0) {
    return { ok: false, message: '정산할 미납 세금이 없습니다.', nextSave: save };
  }

  const paidGold = Math.min(save.gold, netGoldNeed);
  const paidFood = Math.min(save.food ?? 0, netFoodNeed);
  const remainGold = Math.max(0, netGoldNeed - paidGold);
  const remainFood = Math.max(0, netFoodNeed - paidFood);
  const isPartial = remainGold > 0 || remainFood > 0;

  // 미납금 없이 당기분을 미리 정산한 경우 해당 금액을 예치금으로 전환해 다음 날 자동 정산 이중 차감을 방지
  const creditAddedGold = hadPendingGold ? 0 : paidGold;
  const creditAddedFood = hadPendingFood ? 0 : paidFood;

  const mil = normalizeNationalMilitary(save);
  const record: TaxSettlementRecord = {
    id: `tax_${save.day}_${guild.settlementHistory.length}_${Date.now()}`,
    day: save.day,
    activeTroops: calc.activeTroops,
    taxRateTier: calc.taxRateTier,
    cycleDays: calc.cycleDays,
    goldTaxDue: goldDueTotal,
    goldTaxPaid: paidGold + goldFromCredit,
    foodRationDue: foodDueTotal,
    foodRationPaid: paidFood + foodFromCredit,
    mode: isPartial ? 'PARTIAL' : 'FULL',
    note: isPartial
      ? `부분 정산 (잔여 이월 은화 ${remainGold}, 군량 ${remainFood})`
      : goldFromCredit > 0 || foodFromCredit > 0
      ? `완납 (선납 적립금 은화 ${goldFromCredit}·군량 ${foodFromCredit} 차감)`
      : hadPendingGold || hadPendingFood
      ? '미납 세금 완납 정산'
      : '당기 병력 세금 완납 (다음 턴 자동 차감 보호)',
  };

  return {
    ok: true,
    message: isPartial
      ? `부분 정산 완료! 은화 -${paidGold}, 군량 -${paidFood} (미납 이월: 은화 ${remainGold}, 군량 ${remainFood})`
      : `상단 세금 완납 정산! 은화 -${paidGold}, 군량 -${paidFood} · 전군 사기 +2`,
    nextSave: {
      ...save,
      gold: Math.max(0, save.gold - paidGold),
      food: Math.max(0, (save.food ?? 0) - paidFood),
      nationalMilitary: {
        ...mil,
        morale: isPartial ? mil.morale : Math.min(100, mil.morale + 2),
      },
      caravanGuild: {
        ...guild,
        pendingGoldTax: remainGold,
        pendingFoodTax: remainFood,
        prepaidGoldCredit: guild.prepaidGoldCredit - goldFromCredit + creditAddedGold,
        prepaidFoodCredit: guild.prepaidFoodCredit - foodFromCredit + creditAddedFood,
        totalGoldSettled: guild.totalGoldSettled + paidGold,
        totalFoodSettled: guild.totalFoodSettled + paidFood,
        lastSettlementDay: save.day,
        settlementHistory: [record, ...guild.settlementHistory].slice(0, 30),
      },
    },
  };
}

/**
 * 음식·요리를 종류별 군량 수량으로 환산하여 군량 창고에 편입합니다.
 */
export function convertDishToRationOnSave(
  save: GameSaveState,
  itemId: string,
  qty = 1
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const dish = DISH_RATION_MAP[itemId];
  if (!dish) {
    return { ok: false, message: '군량으로 환산할 수 없는 품목입니다.', nextSave: save };
  }
  const cleanQty = Math.max(1, Math.floor(qty));
  const econ = save.itemEconomy;
  const owned = econ?.bag?.[itemId] ?? 0;
  if (owned < cleanQty || !econ) {
    return {
      ok: false,
      message: `[${dish.name}] 보유 수량(${owned}개)이 부족합니다.`,
      nextSave: save,
    };
  }

  const evalInfo = computeEffectiveDishRationValue(dish, save);
  const rationGain = evalInfo.effectiveRation * cleanQty;
  const moraleGain = Math.min(18, evalInfo.effectiveMoraleBonus * cleanQty);
  const mil = normalizeNationalMilitary(save);

  const nextBag = { ...econ.bag };
  if (owned - cleanQty <= 0) {
    delete nextBag[itemId];
  } else {
    nextBag[itemId] = owned - cleanQty;
  }

  return {
    ok: true,
    message: `[${dish.name}] ${cleanQty}개 → 군량 +${rationGain.toLocaleString()} 편입! (${dish.culinaryTrait} · 사기 +${moraleGain})`,
    nextSave: {
      ...save,
      food: (save.food ?? 0) + rationGain,
      nationalMilitary: {
        ...mil,
        morale: Math.min(100, mil.morale + moraleGain),
      },
      itemEconomy: {
        ...econ,
        bag: nextBag,
      },
    },
  };
}

export function buyCaravanSupplyOnSave(
  save: GameSaveState,
  packId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const pack = CARAVAN_SUPPLY_PACKS.find((p) => p.id === packId);
  if (!pack) {
    return { ok: false, message: '존재하지 않는 상단 보급 상품입니다.', nextSave: save };
  }
  if (save.gold < pack.goldCost) {
    return { ok: false, message: `은화 ${pack.goldCost.toLocaleString()}이 부족합니다.`, nextSave: save };
  }

  if (pack.kind === 'DIRECT_FOOD') {
    const gain = pack.foodGain ?? 100;
    return {
      ok: true,
      message: `상단 구매 완료: [${pack.name}] → 군량 +${gain} 비축`,
      nextSave: {
        ...save,
        gold: save.gold - pack.goldCost,
        food: (save.food ?? 0) + gain,
      },
    };
  }

  if (pack.kind === 'CATALOG_DISH' && pack.itemId) {
    const qty = pack.qty ?? 1;
    const econ = normalizeItemEconomyState(save.itemEconomy, save.day);
    const prevQty = econ.bag[pack.itemId] ?? 0;
    return {
      ok: true,
      message: `상단 구매 완료: [${pack.name}] (가방 입고)`,
      nextSave: {
        ...save,
        gold: save.gold - pack.goldCost,
        itemEconomy: {
          ...econ,
          bag: {
            ...econ.bag,
            [pack.itemId]: prevQty + qty,
          },
        },
      },
    };
  }

  if (pack.kind === 'HORSE_FEED' && pack.feedType) {
    const qty = pack.qty ?? 1;
    const prevStorage = normalizeStableFeedStorage(save.stableFeedStorage, save.day);
    const nextStorage = {
      ...prevStorage,
      hayStock: prevStorage.hayStock + (pack.feedType === 'HAY' ? qty : 0),
      oatStock: prevStorage.oatStock + (pack.feedType === 'OAT' ? qty : 0),
      premiumFodderStock: prevStorage.premiumFodderStock + (pack.feedType === 'PREMIUM' ? qty : 0),
      shortageAlert: false,
      lastFeedLog: `상단에서 [${pack.name}] 저장소 입고 완료`,
    };
    return {
      ok: true,
      message: `상단 구매 완료: [${pack.name}] → 마구간 저장소 입고`,
      nextSave: {
        ...save,
        gold: save.gold - pack.goldCost,
        stableFeedStorage: nextStorage,
      },
    };
  }

  return { ok: false, message: '상품 처리 중 오류가 발생했습니다.', nextSave: save };
}

export function updateCaravanGuildSettingsOnSave(
  save: GameSaveState,
  patch: Partial<Pick<CaravanGuildState, 'autoSettleOnDay' | 'settlementCycleDays' | 'guildName'>>
): GameSaveState {
  const guild = normalizeCaravanGuildState(save.caravanGuild, save.day);
  return {
    ...save,
    caravanGuild: {
      ...guild,
      ...(patch.autoSettleOnDay !== undefined ? { autoSettleOnDay: patch.autoSettleOnDay } : {}),
      ...(patch.settlementCycleDays ? { settlementCycleDays: patch.settlementCycleDays } : {}),
      ...(typeof patch.guildName === 'string' && patch.guildName.trim()
        ? { guildName: patch.guildName.trim().slice(0, 20) }
        : {}),
    },
  };
}

/**
 * 일일 턴 전환 시 상단 정산 장부에 기록 (중복 차감 없음: 이미 economySystem이 차감한 값을 정산 내역으로 기록하고
 * 선납 적립금이 있으면 환급 보전).
 */
export function advanceCaravanTaxOnDay(
  save: GameSaveState,
  nextDay: number,
  actualGoldUpkeep: number,
  actualFoodUpkeep: number
): { nextSave: GameSaveState; notice?: string } {
  const guild = normalizeCaravanGuildState(save.caravanGuild, save.day);
  const mil = normalizeNationalMilitary(save);

  // 선납 적립금이 있는 경우 차감된 유지비만큼 환급 보전
  const refundGold = Math.min(guild.prepaidGoldCredit, actualGoldUpkeep);
  const refundFood = Math.min(guild.prepaidFoodCredit, actualFoodUpkeep);

  const shouldLog =
    guild.autoSettleOnDay || nextDay - guild.lastSettlementDay >= guild.settlementCycleDays;

  if (!shouldLog) {
    return {
      nextSave: {
        ...save,
        gold: save.gold + refundGold,
        food: (save.food ?? 0) + refundFood,
        caravanGuild: {
          ...guild,
          pendingGoldTax: guild.pendingGoldTax + Math.max(0, actualGoldUpkeep - refundGold),
          pendingFoodTax: guild.pendingFoodTax + Math.max(0, actualFoodUpkeep - refundFood),
          prepaidGoldCredit: guild.prepaidGoldCredit - refundGold,
          prepaidFoodCredit: guild.prepaidFoodCredit - refundFood,
        },
      },
    };
  }

  const record: TaxSettlementRecord = {
    id: `auto_${nextDay}_${guild.settlementHistory.length}_${Date.now()}`,
    day: nextDay,
    activeTroops: mil.activeTroops,
    taxRateTier: save.taxRateTier ?? 'NORMAL',
    cycleDays: 1,
    goldTaxDue: actualGoldUpkeep,
    goldTaxPaid: actualGoldUpkeep,
    foodRationDue: actualFoodUpkeep,
    foodRationPaid: actualFoodUpkeep,
    mode: 'AUTO',
    note:
      refundGold > 0 || refundFood > 0
        ? `일일 자동 정산 (선납금 보전 은화 +${refundGold} · 군량 +${refundFood})`
        : '병력 비례 일일 자동 정산',
  };

  // 선납 보전액은 이미 선납 시 total*Settled에 반영되었으므로 순수 신규 차감분만 누적 (이중 집계 방지)
  const newlySettledGold = Math.max(0, actualGoldUpkeep - refundGold);
  const newlySettledFood = Math.max(0, actualFoodUpkeep - refundFood);

  return {
    nextSave: {
      ...save,
      gold: save.gold + refundGold,
      food: (save.food ?? 0) + refundFood,
      caravanGuild: {
        ...guild,
        prepaidGoldCredit: guild.prepaidGoldCredit - refundGold,
        prepaidFoodCredit: guild.prepaidFoodCredit - refundFood,
        totalGoldSettled: guild.totalGoldSettled + newlySettledGold,
        totalFoodSettled: guild.totalFoodSettled + newlySettledFood,
        lastSettlementDay: nextDay,
        settlementHistory: [record, ...guild.settlementHistory].slice(0, 30),
      },
    },
    notice: `상단 정산: 병력 ${mil.activeTroops.toLocaleString()}명 기준 은화 ${actualGoldUpkeep} · 군량 ${actualFoodUpkeep} 정산`,
  };
}
