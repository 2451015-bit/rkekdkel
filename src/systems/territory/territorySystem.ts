import { HERO_TEMPLATES } from '../../data/gameData';
import { PROVINCE_DEFS } from '../../data/strategyExpansionData';
import {
  GameSaveState,
  HeroInstance,
  NationalPolicyId,
  ProvinceControlState,
  ProvinceDef,
  ProvinceSpecialtyType,
  ProvinceSubDistrict,
} from '../../types/game';
import { getHeroDomesticStats } from '../rpg/heroGrowthSystem';
import { getActiveNationalPolicy } from '../governance/policySystem';

const PROVINCE_SPECIALTY_META: Record<
  string,
  { specialty: ProvinceSpecialtyType; basePop: number; subDistricts: ProvinceSubDistrict[] }
> = {
  youzhou: {
    specialty: 'HORSES',
    basePop: 14500,
    subDistricts: [
      { commanderyName: '어양군(漁陽郡)', countyNames: ['계현', '어양현'], developmentLv: 1 },
      { commanderyName: '우북평군(右北平郡)', countyNames: ['무종현', '토은현'], developmentLv: 1 },
    ],
  },
  jizhou: {
    specialty: 'GRAIN',
    basePop: 21000,
    subDistricts: [
      { commanderyName: '거록군(鉅鹿郡)', countyNames: ['업현', '거록현'], developmentLv: 2 },
      { commanderyName: '상산군(常山郡)', countyNames: ['진정현', '원씨현'], developmentLv: 1 },
    ],
  },
  qingzhou: {
    specialty: 'SILK',
    basePop: 16800,
    subDistricts: [
      { commanderyName: '제남군(濟南郡)', countyNames: ['임치현', '역성현'], developmentLv: 1 },
      { commanderyName: '북해군(北海郡)', countyNames: ['극현', '영안현'], developmentLv: 1 },
    ],
  },
  yanzhou: {
    specialty: 'GRAIN',
    basePop: 18500,
    subDistricts: [
      { commanderyName: '진류군(陳留郡)', countyNames: ['진류현', '복양현'], developmentLv: 2 },
      { commanderyName: '동군(東郡)', countyNames: ['동아현', '견성현'], developmentLv: 1 },
    ],
  },
  xuzhou: {
    specialty: 'TIMBER',
    basePop: 17200,
    subDistricts: [
      { commanderyName: '하비국(下邳國)', countyNames: ['하비현', '팽성현'], developmentLv: 1 },
      { commanderyName: '낭야국(琅邪國)', countyNames: ['소패현', '개양현'], developmentLv: 1 },
    ],
  },
  yuzhou: {
    specialty: 'GRAIN',
    basePop: 22400,
    subDistricts: [
      { commanderyName: '영천군(潁川郡)', countyNames: ['허창현', '양책현'], developmentLv: 2 },
      { commanderyName: '여남군(汝南郡)', countyNames: ['평여현', '신채현'], developmentLv: 1 },
    ],
  },
  sili: {
    specialty: 'SILK',
    basePop: 25000,
    subDistricts: [
      { commanderyName: '하남윤(河南尹)', countyNames: ['낙양현', '언사현'], developmentLv: 2 },
      { commanderyName: '경조윤(京兆尹)', countyNames: ['장안현', '신풍현'], developmentLv: 2 },
    ],
  },
  yongzhou: {
    specialty: 'HORSES',
    basePop: 14200,
    subDistricts: [
      { commanderyName: '풍익군(馮翊郡)', countyNames: ['임진현', '고릉현'], developmentLv: 1 },
      { commanderyName: '천수군(天水郡)', countyNames: ['기현', '상규현'], developmentLv: 1 },
    ],
  },
  jingzhou: {
    specialty: 'HERBS',
    basePop: 20500,
    subDistricts: [
      { commanderyName: '남군(南郡)', countyNames: ['강릉현', '양양현'], developmentLv: 2 },
      { commanderyName: '장사군(長沙郡)', countyNames: ['임상현', '강하현'], developmentLv: 1 },
    ],
  },
  yangzhou: {
    specialty: 'SILK',
    basePop: 21800,
    subDistricts: [
      { commanderyName: '오군(吳郡)', countyNames: ['건업현', '오현'], developmentLv: 2 },
      { commanderyName: '회계군(會稽郡)', countyNames: ['산음현', '시상현'], developmentLv: 1 },
    ],
  },
  yizhou: {
    specialty: 'HERBS',
    basePop: 19600,
    subDistricts: [
      { commanderyName: '촉군(蜀郡)', countyNames: ['성도현', '비현'], developmentLv: 2 },
      { commanderyName: '한중군(漢中郡)', countyNames: ['남정현', '면죽현'], developmentLv: 1 },
    ],
  },
  jiaozhou: {
    specialty: 'IRON',
    basePop: 13600,
    subDistricts: [
      { commanderyName: '남해군(南海郡)', countyNames: ['번우현', '박라현'], developmentLv: 1 },
      { commanderyName: '창오군(蒼梧郡)', countyNames: ['광신현', '사성현'], developmentLv: 1 },
    ],
  },
};

export const SPECIALTY_LABELS: Record<ProvinceSpecialtyType, string> = {
  GRAIN: '비옥 곡창 (군량+)',
  SILK: '비단·직조 (은화+)',
  IRON: '명철 광산 (철광+)',
  TIMBER: '거목 산림 (목재+)',
  HERBS: '약재·영초 (약초+)',
  HORSES: '명마 목장 (군마·기동+)',
};

export function hydrateSingleProvinceState(
  prov: ProvinceDef,
  existing?: ProvinceControlState
): ProvinceControlState {
  const meta = PROVINCE_SPECIALTY_META[prov.id] ?? {
    specialty: 'GRAIN' as ProvinceSpecialtyType,
    basePop: 14000 + prov.tier * 2500,
    subDistricts: [{ commanderyName: `${prov.name} 본군`, countyNames: ['치소현', '속현'], developmentLv: 1 }],
  };

  return {
    order:
      typeof existing?.order === 'number' && Number.isFinite(existing.order)
        ? Math.max(0, Math.min(100, Math.round(existing.order)))
        : 78,
    domesticLv:
      typeof existing?.domesticLv === 'number' && Number.isFinite(existing.domesticLv)
        ? Math.max(1, Math.min(5, Math.round(existing.domesticLv)))
        : 1,
    patrolledToday: Boolean(existing?.patrolledToday),
    pacifiedToday: Boolean(existing?.pacifiedToday),
    developedToday: Boolean(existing?.developedToday),
    population:
      typeof existing?.population === 'number' && Number.isFinite(existing.population)
        ? Math.max(3000, Math.round(existing.population))
        : meta.basePop,
    agricultureLv:
      typeof existing?.agricultureLv === 'number' && Number.isFinite(existing.agricultureLv)
        ? Math.max(1, Math.min(10, Math.round(existing.agricultureLv)))
        : Math.min(5, (existing?.domesticLv ?? 1) + prov.tier - 1),
    commerceLv:
      typeof existing?.commerceLv === 'number' && Number.isFinite(existing.commerceLv)
        ? Math.max(1, Math.min(10, Math.round(existing.commerceLv)))
        : Math.min(5, (existing?.domesticLv ?? 1) + (prov.tier >= 2 ? 1 : 0)),
    popularSupport:
      typeof existing?.popularSupport === 'number' && Number.isFinite(existing.popularSupport)
        ? Math.max(0, Math.min(100, Math.round(existing.popularSupport)))
        : 76,
    regionalFood:
      typeof existing?.regionalFood === 'number' && Number.isFinite(existing.regionalFood)
        ? Math.max(0, Math.round(existing.regionalFood))
        : 120 + prov.tier * 40,
    garrisonTroops:
      typeof existing?.garrisonTroops === 'number' && Number.isFinite(existing.garrisonTroops)
        ? Math.max(0, Math.round(existing.garrisonTroops))
        : 300 + prov.tier * 150,
    governorHeroId: existing?.governorHeroId ?? null,
    specialtyType: existing?.specialtyType ?? meta.specialty,
    subDistricts:
      Array.isArray(existing?.subDistricts) && existing.subDistricts.length > 0
        ? existing.subDistricts
        : meta.subDistricts,
  };
}

export function normalizeExtendedProvinceStates(
  conqueredProvinceIds: string[] = [],
  rawStates?: Record<string, ProvinceControlState>,
  roster?: Record<string, HeroInstance>
): Record<string, ProvinceControlState> {
  const out: Record<string, ProvinceControlState> = {};
  const seenGovernors = new Set<string>();
  for (const id of conqueredProvinceIds) {
    const prov = PROVINCE_DEFS.find((p) => p.id === id);
    if (!prov) continue;
    const hydrated = hydrateSingleProvinceState(prov, rawStates?.[id]);
    if (hydrated.governorHeroId) {
      if (roster && !roster[hydrated.governorHeroId]) {
        hydrated.governorHeroId = null;
      } else if (seenGovernors.has(hydrated.governorHeroId)) {
        hydrated.governorHeroId = null;
      } else {
        seenGovernors.add(hydrated.governorHeroId);
      }
    }
    out[id] = hydrated;
  }
  return out;
}

export function appointProvinceGovernor(
  save: GameSaveState,
  provinceId: string,
  heroId: string | null
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const conquered = save.conqueredProvinceIds ?? [];
  if (!conquered.includes(provinceId)) {
    return { ok: false, message: '점령한 주(州)에만 태수를 임명할 수 있습니다.', nextSave: save };
  }
  if (heroId && !save.roster[heroId]) {
    return { ok: false, message: '보유하지 않은 장수입니다.', nextSave: save };
  }
  const states = normalizeExtendedProvinceStates(conquered, save.provinceStates, save.roster);
  const provName = PROVINCE_DEFS.find((p) => p.id === provinceId)?.name ?? provinceId;

  if (heroId) {
    for (const [pid, st] of Object.entries(states)) {
      if (pid !== provinceId && st.governorHeroId === heroId) {
        const otherName = PROVINCE_DEFS.find((p) => p.id === pid)?.name ?? pid;
        const heroName = HERO_TEMPLATES[heroId]?.name ?? heroId;
        return {
          ok: false,
          message: `${heroName} 장수는 이미 ${otherName} 태수로 부임 중입니다. (중복 부임 불가)`,
          nextSave: save,
        };
      }
    }
  }

  const nextStates: Record<string, ProvinceControlState> = {
    ...states,
    [provinceId]: {
      ...states[provinceId],
      governorHeroId: heroId,
    },
  };
  const heroName = heroId ? HERO_TEMPLATES[heroId]?.name ?? heroId : '해임';
  return {
    ok: true,
    message: heroId
      ? `[${provName}] 태수로 ${heroName} 장수를 임명했습니다.`
      : `[${provName}] 태수를 해임했습니다.`,
    nextSave: {
      ...save,
      provinceStates: nextStates,
    },
  };
}

export function upgradeProvinceSector(
  save: GameSaveState,
  provinceId: string,
  sector: 'AGRICULTURE' | 'COMMERCE'
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const conquered = save.conqueredProvinceIds ?? [];
  if (!conquered.includes(provinceId)) {
    return { ok: false, message: '점령한 주(州)만 개발할 수 있습니다.', nextSave: save };
  }
  const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
  if (!prov) return { ok: false, message: '존재하지 않는 영토입니다.', nextSave: save };
  const states = normalizeExtendedProvinceStates(conquered, save.provinceStates, save.roster);
  const st = states[provinceId];
  const curLv = sector === 'AGRICULTURE' ? st.agricultureLv ?? 1 : st.commerceLv ?? 1;
  if (curLv >= 10) {
    return { ok: false, message: `${prov.name} ${sector === 'AGRICULTURE' ? '농업' : '상업'}은 이미 최고 Lv.10입니다.`, nextSave: save };
  }
  const goldCost = 140 + curLv * 55;
  const woodCost = sector === 'AGRICULTURE' ? 12 + curLv * 4 : 8 + curLv * 3;
  if (save.gold < goldCost || save.wood < woodCost) {
    return { ok: false, message: `은화 ${goldCost} · 목재 ${woodCost}이 필요합니다.`, nextSave: save };
  }
  const nextLv = curLv + 1;
  const nextStates: Record<string, ProvinceControlState> = {
    ...states,
    [provinceId]: {
      ...st,
      ...(sector === 'AGRICULTURE' ? { agricultureLv: nextLv } : { commerceLv: nextLv }),
      popularSupport: Math.min(100, (st.popularSupport ?? 75) + 3),
      order: Math.min(100, st.order + 2),
    },
  };

  return {
    ok: true,
    message: `[${prov.name}] ${sector === 'AGRICULTURE' ? '농업 수리' : '상업 시전'} Lv.${nextLv} 개발 완료!`,
    nextSave: {
      ...save,
      gold: save.gold - goldCost,
      wood: save.wood - woodCost,
      provinceStates: nextStates,
    },
  };
}

export function computeRegionalOutputSummary(params: {
  conqueredProvinceIds?: string[];
  provinceStates?: Record<string, ProvinceControlState>;
  rebelliousProvinceIds?: string[];
  roster: Record<string, HeroInstance>;
  nationalPolicyId?: NationalPolicyId;
}): {
  totalPopulation: number;
  totalGarrisonTroops: number;
  dailyRegionalFood: number;
  dailyRegionalGold: number;
  dailyRegionalIron: number;
  dailyRegionalWood: number;
  dailyRegionalHerbs: number;
  avgOrder: number;
  avgPopularSupport: number;
  avgRebellionRiskPct: number;
} {
  const conquered = params.conqueredProvinceIds ?? [];
  const rebSet = new Set(params.rebelliousProvinceIds ?? []);
  const policy = getActiveNationalPolicy(params.nationalPolicyId);
  const states = normalizeExtendedProvinceStates(conquered, params.provinceStates, params.roster);

  // 기본 치소 본거지 인구 (영토 0주여도 치소 본성이 보유한 기본 인구 18,000)
  let totalPopulation = 18000;
  let totalGarrisonTroops = 0;
  let dailyRegionalFood = 0;
  let dailyRegionalGold = 0;
  let dailyRegionalIron = 0;
  let dailyRegionalWood = 0;
  let dailyRegionalHerbs = 0;
  let orderSum = 0;
  let supportSum = 0;
  let riskSum = 0;
  let activeCount = 0;

  for (const id of conquered) {
    const st = states[id];
    const prov = PROVINCE_DEFS.find((p) => p.id === id);
    if (!st || !prov) continue;
    totalPopulation += st.population ?? 12000;
    totalGarrisonTroops += st.garrisonTroops ?? 0;
    orderSum += st.order;
    supportSum += st.popularSupport ?? 75;
    activeCount += 1;

    const govHero = st.governorHeroId ? params.roster[st.governorHeroId] : undefined;
    const govStats = govHero ? getHeroDomesticStats(govHero) : null;
    const govPolMult = govStats ? 1 + govStats.pol * 0.004 : 1;
    const rebPenalty = rebSet.has(id) ? 0.25 : 1;

    const agriLv = st.agricultureLv ?? 1;
    const commLv = st.commerceLv ?? 1;
    const specFood = st.specialtyType === 'GRAIN' ? 1.25 : 1;
    const specGold = st.specialtyType === 'SILK' ? 1.25 : 1;

    dailyRegionalFood += Math.round(
      (14 + agriLv * 9 + prov.tier * 6) *
        govPolMult *
        specFood *
        (1 + policy.modifiers.foodProdPct / 100) *
        rebPenalty
    );
    dailyRegionalGold += Math.round(
      (18 + commLv * 12 + prov.tier * 8) *
        govPolMult *
        specGold *
        (1 + policy.modifiers.commerceGoldPct / 100) *
        rebPenalty
    );
    if (st.specialtyType === 'IRON') dailyRegionalIron += 2 + Math.floor(commLv / 3);
    if (st.specialtyType === 'TIMBER') dailyRegionalWood += 2 + Math.floor(agriLv / 3);
    if (st.specialtyType === 'HERBS') dailyRegionalHerbs += 2 + Math.floor(agriLv / 3);

    const risk = Math.max(0, Math.min(95, Math.round((72 - (st.order * 0.6 + (st.popularSupport ?? 75) * 0.4)) * 1.4)));
    riskSum += risk;
  }

  return {
    totalPopulation,
    totalGarrisonTroops,
    dailyRegionalFood,
    dailyRegionalGold,
    dailyRegionalIron,
    dailyRegionalWood,
    dailyRegionalHerbs,
    avgOrder: activeCount > 0 ? Math.round(orderSum / activeCount) : 75,
    avgPopularSupport: activeCount > 0 ? Math.round(supportSum / activeCount) : 75,
    avgRebellionRiskPct: activeCount > 0 ? Math.round(riskSum / activeCount) : 0,
  };
}
