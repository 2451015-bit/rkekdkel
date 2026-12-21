import { GameSaveState, NationalMilitaryState } from '../../types/game';
import { getActiveNationalPolicy } from '../governance/policySystem';
import { evaluateNationalOfficers } from '../governance/officerSystem';
import { computeRegionalOutputSummary } from '../territory/territorySystem';
import { evaluateGukgiBenefits } from '../domestic/gukgiBenefitSystem';
import { getTaxGoldMultiplier } from '../domestic/taxationSystem';

export function computeMaxTroopCapacity(save: Pick<GameSaveState, 'buildings' | 'conqueredProvinceIds' | 'nationalPolicyId'>): number {
  const b = save.buildings ?? ({} as GameSaveState['buildings']);
  const citadelLv = b.grand_citadel ?? 1;
  const academyLv = b.war_academy ?? 0;
  const granaryLv = b.granary_mill ?? 0;
  const provCount = (save.conqueredProvinceIds ?? []).length;
  const baseCap = 2400 + citadelLv * 900 + academyLv * 650 + granaryLv * 350 + provCount * 1100;
  const policyMult = save.nationalPolicyId === 'ACTIVE_CONSCRIPTION' ? 1.15 : save.nationalPolicyId === 'NATIONAL_DEFENSE' ? 1.1 : 1.0;
  return Math.round(baseCap * policyMult);
}

export function normalizeNationalMilitary(
  save: Pick<
    GameSaveState,
    'nationalMilitary' | 'buildings' | 'conqueredProvinceIds' | 'provinceStates' | 'rebelliousProvinceIds' | 'roster' | 'nationalPolicyId' | 'food'
  >
): NationalMilitaryState {
  const maxTroopCapacity = computeMaxTroopCapacity(save);
  const regional = computeRegionalOutputSummary({
    conqueredProvinceIds: save.conqueredProvinceIds,
    provinceStates: save.provinceStates,
    rebelliousProvinceIds: save.rebelliousProvinceIds,
    roster: save.roster,
    nationalPolicyId: save.nationalPolicyId,
  });
  const defaultManpower = Math.max(800, Math.round(regional.totalPopulation * 0.22));
  const raw = save.nationalMilitary;
  const activeTroops = Math.max(
    400,
    Math.min(maxTroopCapacity, Math.round(raw?.activeTroops ?? 1600))
  );
  const foodNeed = Math.max(10, Math.round(activeTroops / 120));
  const supplyReadinessPct =
    (save.food ?? 0) >= foodNeed * 3
      ? 105
      : (save.food ?? 0) >= foodNeed
      ? 100
      : Math.max(35, Math.round(((save.food ?? 0) / Math.max(1, foodNeed)) * 100));

  return {
    manpowerPool: Math.max(0, Math.round(raw?.manpowerPool ?? defaultManpower)),
    activeTroops,
    maxTroopCapacity,
    troopProficiency: Math.max(0, Math.min(100, Math.round(raw?.troopProficiency ?? 28))),
    morale: Math.max(10, Math.min(100, Math.round(raw?.morale ?? 76))),
    supplyReadinessPct,
    conscriptedToday: Boolean(raw?.conscriptedToday),
    trainedToday: Boolean(raw?.trainedToday),
  };
}

export function computeTroopDailyUpkeep(save: GameSaveState): {
  foodUpkeep: number;
  goldUpkeep: number;
  logisticsDiscountPct: number;
} {
  const mil = normalizeNationalMilitary(save);
  const officers = evaluateNationalOfficers(save);
  const policy = getActiveNationalPolicy(save.nationalPolicyId);
  const gukgi = evaluateGukgiBenefits(save);
  const logisticsDiscountPct = Math.min(28, Math.round(officers.jobTotals.LOGISTICS.totalEfficiency * 9));
  const policyUpkeepMult = Math.max(0.65, 1 + policy.modifiers.troopUpkeepPct / 100);
  const taxGoldMult = getTaxGoldMultiplier(save.taxRateTier ?? 'NORMAL');
  const baseFood = Math.round(
    (mil.activeTroops / 95) *
      policyUpkeepMult *
      (1 - logisticsDiscountPct / 100) *
      (1 - gukgi.foodUpkeepReducePct / 100)
  );
  const baseGold = Math.round(
    (mil.activeTroops / 140) *
      policyUpkeepMult *
      taxGoldMult *
      (1 - logisticsDiscountPct / 200) *
      (1 - gukgi.taxGoldReducePct / 100)
  );
  return {
    foodUpkeep: Math.max(4, baseFood),
    goldUpkeep: Math.max(3, baseGold),
    logisticsDiscountPct,
  };
}

export function conscriptNationalTroopsOnSave(
  save: GameSaveState,
  batchSize = 500
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const mil = normalizeNationalMilitary(save);
  if (mil.activeTroops >= mil.maxTroopCapacity) {
    return {
      ok: false,
      message: `현재 병력(${mil.activeTroops.toLocaleString()})이 최대 병력 수용량(${mil.maxTroopCapacity.toLocaleString()})에 도달했습니다.`,
      nextSave: save,
    };
  }
  const policy = getActiveNationalPolicy(save.nationalPolicyId);
  const officers = evaluateNationalOfficers(save);
  const yieldMult =
    (1 + policy.modifiers.conscriptYieldPct / 100) *
    (1 + Math.min(0.25, officers.jobTotals.MILITARY.totalEfficiency * 0.08));
  const room = mil.maxTroopCapacity - mil.activeTroops;
  const recruitAmount = Math.min(room, mil.manpowerPool, Math.round(batchSize * yieldMult));
  if (recruitAmount < 50) {
    return { ok: false, message: '징병 가능한 장정(인구 풀)이 부족합니다.', nextSave: save };
  }
  const goldCost = Math.max(60, Math.round(recruitAmount * 0.22));
  const foodCost = Math.max(20, Math.round(recruitAmount * 0.08));
  if (save.gold < goldCost || (save.food ?? 0) < foodCost) {
    return { ok: false, message: `징병에 은화 ${goldCost} · 군량 ${foodCost}이 필요합니다.`, nextSave: save };
  }

  return {
    ok: true,
    message: `정예 병사 +${recruitAmount.toLocaleString()}명 징집 완료! (은화 -${goldCost}, 군량 -${foodCost})`,
    nextSave: {
      ...save,
      gold: save.gold - goldCost,
      food: Math.max(0, (save.food ?? 0) - foodCost),
      citadelPopularSupport: Math.max(10, (save.citadelPopularSupport ?? 75) - 1),
      nationalMilitary: {
        ...mil,
        manpowerPool: Math.max(0, mil.manpowerPool - recruitAmount),
        activeTroops: mil.activeTroops + recruitAmount,
        // 신병 충원으로 숙련도는 소폭 희석
        troopProficiency: Math.max(10, Math.round(mil.troopProficiency * 0.96)),
        conscriptedToday: true,
      },
    },
  };
}

export function drillNationalTroopsOnSave(
  save: GameSaveState
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const mil = normalizeNationalMilitary(save);
  const goldCost = 140;
  const foodCost = 35;
  if (save.gold < goldCost || (save.food ?? 0) < foodCost) {
    return { ok: false, message: `병력 훈련에 은화 ${goldCost} · 군량 ${foodCost}이 필요합니다.`, nextSave: save };
  }
  const officers = evaluateNationalOfficers(save);
  const profGain = Math.min(12, Math.round(6 + officers.jobTotals.MILITARY.totalEfficiency * 2.5));
  const moraleGain = 6;
  const nextProf = Math.min(100, mil.troopProficiency + profGain);
  const nextMorale = Math.min(100, mil.morale + moraleGain);

  return {
    ok: true,
    message: `삼군 합동 훈련 완료! 병력 숙련도 +${profGain}% (${nextProf}%) · 사기 +${moraleGain} (${nextMorale})`,
    nextSave: {
      ...save,
      gold: save.gold - goldCost,
      food: Math.max(0, (save.food ?? 0) - foodCost),
      fame: save.fame + 5,
      nationalMilitary: {
        ...mil,
        troopProficiency: nextProf,
        morale: nextMorale,
        trainedToday: true,
      },
    },
  };
}

/**
 * 병력 숙련도·사기·군량 보급 상태·국가 정책이 실제 전투(RPG 장수 능력치)에 주는 영향
 */
export function getNationalMilitaryCombatModifiers(save: {
  nationalMilitary?: NationalMilitaryState;
  nationalPolicyId?: GameSaveState['nationalPolicyId'];
  food?: number;
}): {
  atkPct: number;
  magPct: number;
  defPct: number;
  hpPct: number;
  startSp: number;
  isFoodShortage: boolean;
} {
  const policy = getActiveNationalPolicy(save.nationalPolicyId);
  const mil = save.nationalMilitary;
  if (!mil) {
    return {
      atkPct: policy.modifiers.combatAtkPct,
      magPct: policy.modifiers.combatMagPct,
      defPct: policy.modifiers.combatDefPct,
      hpPct: policy.modifiers.combatHpPct,
      startSp: 0,
      isFoodShortage: false,
    };
  }

  const isFoodShortage = (save.food ?? 0) <= 0 || mil.supplyReadinessPct < 70;
  const profAtk = Math.floor(mil.troopProficiency / 12); // up to +8%
  const profDef = Math.floor(mil.troopProficiency / 14); // up to +7%
  const moraleBonus = mil.morale >= 85 ? 4 : mil.morale < 45 ? -6 : 0;
  const shortagePenalty = isFoodShortage ? -8 : 0;

  return {
    atkPct: policy.modifiers.combatAtkPct + profAtk + moraleBonus + shortagePenalty,
    magPct: policy.modifiers.combatMagPct + Math.floor(profAtk * 0.6) + (isFoodShortage ? -5 : 0),
    defPct: policy.modifiers.combatDefPct + profDef + moraleBonus + shortagePenalty,
    hpPct: policy.modifiers.combatHpPct + Math.floor(mil.activeTroops / 1200) + (isFoodShortage ? -6 : 0),
    startSp: mil.morale >= 85 ? 5 : 0,
    isFoodShortage,
  };
}
