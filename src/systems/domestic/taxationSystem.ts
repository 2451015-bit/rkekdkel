import { NationalTaxRateTier } from '../../types/game';

export interface TaxRateDef {
  id: NationalTaxRateTier;
  name: string;
  hanja: string;
  taxRateMult: number;
  dailySupportDelta: number;
  dailyOrderDelta: number;
  summary: string;
}

export const TAX_RATE_DEFS: Record<NationalTaxRateTier, TaxRateDef> = {
  LOW: {
    id: 'LOW',
    name: '경세 (저세율 5%)',
    hanja: '輕稅薄斂',
    taxRateMult: 0.72,
    dailySupportDelta: 2,
    dailyOrderDelta: 2,
    summary: '세수 감소 대신 민심과 치안이 꾸준히 회복됩니다.',
  },
  NORMAL: {
    id: 'NORMAL',
    name: '정세 (표준 10%)',
    hanja: '什一之稅',
    taxRateMult: 1.0,
    dailySupportDelta: 1,
    dailyOrderDelta: 0,
    summary: '민심 손상 없이 안정적인 세수를 확보하는 균형 세율입니다.',
  },
  HIGH: {
    id: 'HIGH',
    name: '증세 (고세율 15%)',
    hanja: '加賦增稅',
    taxRateMult: 1.32,
    dailySupportDelta: -2,
    dailyOrderDelta: -1,
    summary: '재정 수입 +32% 증가, 대신 민심과 치안이 소폭 하락합니다.',
  },
  HEAVY: {
    id: 'HEAVY',
    name: '가렴 (중세 20%)',
    hanja: '苛斂誅求',
    taxRateMult: 1.65,
    dailySupportDelta: -4,
    dailyOrderDelta: -3,
    summary: '단기 군비 확보(+65% 세수)에 유리하나 민심·치안 급락 및 반란 위험이 큽니다.',
  },
};

export const TAX_RATE_ORDER: NationalTaxRateTier[] = ['LOW', 'NORMAL', 'HIGH', 'HEAVY'];

export function getTaxGoldMultiplier(tier: NationalTaxRateTier = 'NORMAL'): number {
  switch (tier) {
    case 'LOW':
      return 0.85;
    case 'NORMAL':
      return 1.0;
    case 'HIGH':
      return 1.15;
    case 'HEAVY':
    default:
      return 1.3;
  }
}

export function computeDailyTaxRevenue(params: {
  population: number;
  commerceTotalScore: number;
  publicOrder: number;
  popularSupport: number;
  taxRateTier?: NationalTaxRateTier;
  adminEfficiencyMult?: number;
  policyTaxPct?: number;
}): {
  grossTaxGold: number;
  taxDef: TaxRateDef;
} {
  const taxDef = TAX_RATE_DEFS[params.taxRateTier ?? 'NORMAL'] ?? TAX_RATE_DEFS.NORMAL;
  const popBase = Math.max(15, Math.round(params.population / 320));
  const commerceBase = Math.round(params.commerceTotalScore * 9);
  const stabilityMult = 0.65 + ((params.publicOrder + params.popularSupport) / 200) * 0.55;
  const adminMult = params.adminEfficiencyMult ?? 1;
  const policyMult = 1 + (params.policyTaxPct ?? 0) / 100;

  const grossTaxGold = Math.max(
    10,
    Math.round((popBase + commerceBase) * taxDef.taxRateMult * stabilityMult * adminMult * policyMult)
  );
  return { grossTaxGold, taxDef };
}
