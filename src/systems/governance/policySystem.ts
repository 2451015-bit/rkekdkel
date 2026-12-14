import { GameSaveState, NationalPolicyId } from '../../types/game';

export interface NationalPolicyDef {
  id: NationalPolicyId;
  name: string;
  hanja: string;
  goldCost: number;
  cooldownDays: number;
  prosLabel: string;
  consLabel: string;
  modifiers: {
    foodProdPct: number;
    commerceGoldPct: number;
    taxIncomePct: number;
    troopUpkeepPct: number; // negative = cheaper
    conscriptYieldPct: number;
    researchDiscountPct: number;
    jobExpPct: number;
    dailyOrderDelta: number;
    dailySupportDelta: number;
    combatAtkPct: number;
    combatDefPct: number;
    combatMagPct: number;
    combatHpPct: number;
  };
}

export const NATIONAL_POLICIES: NationalPolicyDef[] = [
  {
    id: 'ENCOURAGE_FARMING',
    name: '농업 장려',
    hanja: '勸農令',
    goldCost: 120,
    cooldownDays: 2,
    prosLabel: '농업·군량 생산 +22%, 지역 민심 +2/일',
    consLabel: '상업 수입 -8%',
    modifiers: {
      foodProdPct: 22,
      commerceGoldPct: -8,
      taxIncomePct: 0,
      troopUpkeepPct: -5,
      conscriptYieldPct: 0,
      researchDiscountPct: 0,
      jobExpPct: 10,
      dailyOrderDelta: 1,
      dailySupportDelta: 2,
      combatAtkPct: 0,
      combatDefPct: 2,
      combatMagPct: 0,
      combatHpPct: 4,
    },
  },
  {
    id: 'PROMOTE_COMMERCE',
    name: '상업 진흥',
    hanja: '通商令',
    goldCost: 140,
    cooldownDays: 2,
    prosLabel: '상업·세금 수입 +25%, 목·철·석 교역 효율 증가',
    consLabel: '군량 유지비 +8%, 징병량 -8%',
    modifiers: {
      foodProdPct: -4,
      commerceGoldPct: 25,
      taxIncomePct: 12,
      troopUpkeepPct: 8,
      conscriptYieldPct: -8,
      researchDiscountPct: 0,
      jobExpPct: 8,
      dailyOrderDelta: 0,
      dailySupportDelta: 0,
      combatAtkPct: 2,
      combatDefPct: 0,
      combatMagPct: 2,
      combatHpPct: 0,
    },
  },
  {
    id: 'AGRI_FIRST',
    name: '중농 정책',
    hanja: '重農抑商',
    goldCost: 180,
    cooldownDays: 3,
    prosLabel: '군량 생산 +32%, 군량 소비 -10%, 치안 +2/일',
    consLabel: '상업 수입 -15%',
    modifiers: {
      foodProdPct: 32,
      commerceGoldPct: -15,
      taxIncomePct: -4,
      troopUpkeepPct: -10,
      conscriptYieldPct: 5,
      researchDiscountPct: 0,
      jobExpPct: 5,
      dailyOrderDelta: 2,
      dailySupportDelta: 2,
      combatAtkPct: 0,
      combatDefPct: 4,
      combatMagPct: 0,
      combatHpPct: 6,
    },
  },
  {
    id: 'MILITARY_FIRST',
    name: '군사 우선',
    hanja: '先軍政令',
    goldCost: 220,
    cooldownDays: 3,
    prosLabel: '전군 공격·방어 +8%, 징병 +18%, 병력 훈련 가속',
    consLabel: '군비 지출 +18%, 민심 -2/일',
    modifiers: {
      foodProdPct: -6,
      commerceGoldPct: -6,
      taxIncomePct: 0,
      troopUpkeepPct: 18,
      conscriptYieldPct: 18,
      researchDiscountPct: 0,
      jobExpPct: 10,
      dailyOrderDelta: 1,
      dailySupportDelta: -2,
      combatAtkPct: 8,
      combatDefPct: 8,
      combatMagPct: 4,
      combatHpPct: 6,
    },
  },
  {
    id: 'TALENT_PATRONAGE',
    name: '인재 우대',
    hanja: '求賢令',
    goldCost: 160,
    cooldownDays: 2,
    prosLabel: '내정 직무 경험치 +35%, 전군 책략 +6%, 민심·충성 상승',
    consLabel: '국고 지출 +10%',
    modifiers: {
      foodProdPct: 5,
      commerceGoldPct: 6,
      taxIncomePct: 0,
      troopUpkeepPct: 10,
      conscriptYieldPct: 0,
      researchDiscountPct: 12,
      jobExpPct: 35,
      dailyOrderDelta: 1,
      dailySupportDelta: 2,
      combatAtkPct: 3,
      combatDefPct: 3,
      combatMagPct: 6,
      combatHpPct: 3,
    },
  },
  {
    id: 'PEOPLE_STABILITY',
    name: '민생 안정',
    hanja: '安民恤政',
    goldCost: 150,
    cooldownDays: 2,
    prosLabel: '국가·영토 치안 +3/일, 민심 +4/일, 반란 위험 대폭 억제',
    consLabel: '세수 -12%',
    modifiers: {
      foodProdPct: 8,
      commerceGoldPct: 4,
      taxIncomePct: -12,
      troopUpkeepPct: -4,
      conscriptYieldPct: -5,
      researchDiscountPct: 0,
      jobExpPct: 8,
      dailyOrderDelta: 3,
      dailySupportDelta: 4,
      combatAtkPct: 0,
      combatDefPct: 5,
      combatMagPct: 0,
      combatHpPct: 6,
    },
  },
  {
    id: 'NATIONAL_DEFENSE',
    name: '국방 강화',
    hanja: '固邊禦敵',
    goldCost: 200,
    cooldownDays: 3,
    prosLabel: '전군 방어 +10% · 병력 +10%, 주둔·성방 치안 +3/일',
    consLabel: '상업 수입 -10%, 금전 유지비 +10%',
    modifiers: {
      foodProdPct: 0,
      commerceGoldPct: -10,
      taxIncomePct: 0,
      troopUpkeepPct: 10,
      conscriptYieldPct: 10,
      researchDiscountPct: 0,
      jobExpPct: 6,
      dailyOrderDelta: 3,
      dailySupportDelta: 0,
      combatAtkPct: 3,
      combatDefPct: 10,
      combatMagPct: 2,
      combatHpPct: 10,
    },
  },
  {
    id: 'TECH_FOCUS',
    name: '기술 발전',
    hanja: '格物致知',
    goldCost: 190,
    cooldownDays: 3,
    prosLabel: '패도 연구 비용 -20%, 책략 +8%, 학술관·건설관 효율 상승',
    consLabel: '징병량 -10%',
    modifiers: {
      foodProdPct: 6,
      commerceGoldPct: 8,
      taxIncomePct: 0,
      troopUpkeepPct: 4,
      conscriptYieldPct: -10,
      researchDiscountPct: 20,
      jobExpPct: 20,
      dailyOrderDelta: 0,
      dailySupportDelta: 1,
      combatAtkPct: 2,
      combatDefPct: 2,
      combatMagPct: 8,
      combatHpPct: 2,
    },
  },
  {
    id: 'FRUGAL_TREASURY',
    name: '절약 재정',
    hanja: '節用裕民',
    goldCost: 80,
    cooldownDays: 2,
    prosLabel: '병력·국가 유지비 -24%, 재정 적자 방어 최적',
    consLabel: '직무 경험치 -10%, 전군 공격 -2%',
    modifiers: {
      foodProdPct: 4,
      commerceGoldPct: 5,
      taxIncomePct: 4,
      troopUpkeepPct: -24,
      conscriptYieldPct: -12,
      researchDiscountPct: 5,
      jobExpPct: -10,
      dailyOrderDelta: 1,
      dailySupportDelta: 1,
      combatAtkPct: -2,
      combatDefPct: 2,
      combatMagPct: 0,
      combatHpPct: 0,
    },
  },
  {
    id: 'ACTIVE_CONSCRIPTION',
    name: '적극 징병',
    hanja: '大舉徵兵',
    goldCost: 240,
    cooldownDays: 3,
    prosLabel: '징병 산출 +35%, 병력 수용량 +15%, 전군 공격 +6%',
    consLabel: '치안 -2/일, 민심 -3/일, 군량 소비 +14%',
    modifiers: {
      foodProdPct: -6,
      commerceGoldPct: -8,
      taxIncomePct: 6,
      troopUpkeepPct: 14,
      conscriptYieldPct: 35,
      researchDiscountPct: 0,
      jobExpPct: 4,
      dailyOrderDelta: -2,
      dailySupportDelta: -3,
      combatAtkPct: 6,
      combatDefPct: 3,
      combatMagPct: 0,
      combatHpPct: 5,
    },
  },
];

export const NATIONAL_POLICY_MAP: Record<NationalPolicyId, NationalPolicyDef> = Object.fromEntries(
  NATIONAL_POLICIES.map((p) => [p.id, p])
) as Record<NationalPolicyId, NationalPolicyDef>;

export function getActiveNationalPolicy(policyId?: NationalPolicyId): NationalPolicyDef {
  return (policyId && NATIONAL_POLICY_MAP[policyId]) || NATIONAL_POLICY_MAP.ENCOURAGE_FARMING;
}

export function canEnactNationalPolicy(
  save: Pick<GameSaveState, 'gold' | 'nationalPolicyId' | 'nationalPolicyCooldownDays'>,
  policyId: NationalPolicyId
): { ok: boolean; reason?: string; policy: NationalPolicyDef } {
  const policy = getActiveNationalPolicy(policyId);
  if ((save.nationalPolicyId ?? 'ENCOURAGE_FARMING') === policyId) {
    return { ok: false, reason: `이미 [${policy.name}] 국가 정책이 시행 중입니다.`, policy };
  }
  const cd = Math.max(0, save.nationalPolicyCooldownDays ?? 0);
  if (cd > 0) {
    return { ok: false, reason: `정책 전환 재사용 대기 ${cd}일 남았습니다.`, policy };
  }
  if (save.gold < policy.goldCost) {
    return { ok: false, reason: `은화 ${policy.goldCost}이 필요합니다.`, policy };
  }
  return { ok: true, policy };
}

export function enactNationalPolicyOnSave(
  save: GameSaveState,
  policyId: NationalPolicyId
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const check = canEnactNationalPolicy(save, policyId);
  if (!check.ok) {
    return { ok: false, message: check.reason ?? '정책 발령 불가', nextSave: save };
  }
  return {
    ok: true,
    message: `[${check.policy.name} (${check.policy.hanja})] 국가 정책을 선포했습니다! (${check.policy.prosLabel})`,
    nextSave: {
      ...save,
      gold: save.gold - check.policy.goldCost,
      nationalPolicyId: policyId,
      nationalPolicyCooldownDays: check.policy.cooldownDays,
      nationalPolicyEnactedDay: save.day,
    },
  };
}
