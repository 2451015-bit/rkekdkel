import { HERO_TEMPLATES } from '../../data/gameData';
import {
  BuildingId,
  HeroDomesticProfile,
  HeroInstance,
  HeroJobId,
  NationalPolicyId,
} from '../../types/game';
import { getHeroDomesticStats } from './heroGrowthSystem';

export interface HeroJobDef {
  id: HeroJobId;
  name: string;
  hanja: string;
  primaryStat: 'pol' | 'chr' | 'ldr' | 'int' | 'str';
  secondaryStat: 'pol' | 'chr' | 'ldr' | 'int' | 'str';
  relatedBuilding: BuildingId;
  summary: string;
  unlockTraitName: string;
  unlockTraitDesc: string;
}

export const HERO_JOB_DEFS: Record<HeroJobId, HeroJobDef> = {
  FARMING: {
    id: 'FARMING',
    name: '농업관',
    hanja: '勸農官',
    primaryStat: 'pol',
    secondaryStat: 'ldr',
    relatedBuilding: 'granary_mill',
    summary: '둔전 개간 및 수리 정비로 일일 군량·지역 농업 생산량 증가',
    unlockTraitName: '권농 치수',
    unlockTraitDesc: '농업 생산 효율 +12%, 흉년·식량 감소 피해 완화',
  },
  COMMERCE: {
    id: 'COMMERCE',
    name: '상업관',
    hanja: '市易官',
    primaryStat: 'pol',
    secondaryStat: 'chr',
    relatedBuilding: 'merchant_guild',
    summary: '시장 교역 및 상단 관리로 일일 상업 금전·세수 증가',
    unlockTraitName: '이재 능신',
    unlockTraitDesc: '상업 금전 산출 +14%, 교역 시세 우대',
  },
  MILITARY: {
    id: 'MILITARY',
    name: '군사관',
    hanja: '典軍校尉',
    primaryStat: 'str',
    secondaryStat: 'ldr',
    relatedBuilding: 'war_academy',
    summary: '징병 훈련·병력 숙련·국가 치안 유지 효율 상승',
    unlockTraitName: '엄명 연병',
    unlockTraitDesc: '훈련 시 숙련도·사기 상승량 +18%, 성내 치안 보강',
  },
  ADMIN: {
    id: 'ADMIN',
    name: '행정관',
    hanja: '治中從事',
    primaryStat: 'pol',
    secondaryStat: 'int',
    relatedBuilding: 'grand_citadel',
    summary: '조세 정돈·치안·민심 안정 및 시설 유지 효율 증대',
    unlockTraitName: '청렴 치정',
    unlockTraitDesc: '세금 징수 손실 감소, 민심·치안 자연 회복 증가',
  },
  SCHOLAR: {
    id: 'SCHOLAR',
    name: '학술관',
    hanja: '祭酒博士',
    primaryStat: 'int',
    secondaryStat: 'pol',
    relatedBuilding: 'book_hall',
    summary: '병법·농업·행정 기술 연구 효율과 명장비결 산출 강화',
    unlockTraitName: '박학 경륜',
    unlockTraitDesc: '기술 연구 비용 경감 및 학술 직무 경험치 가속',
  },
  DIPLOMACY: {
    id: 'DIPLOMACY',
    name: '외교관',
    hanja: '鴻臚卿',
    primaryStat: 'chr',
    secondaryStat: 'int',
    relatedBuilding: 'shadow_pavilion',
    summary: '세력 우호·인재 등용·장수 충성 및 민심 친화력 상승',
    unlockTraitName: '종횡 설객',
    unlockTraitDesc: '외교 세력 공헌 및 민심 안정도 보너스 +15%',
  },
  CONSTRUCTION: {
    id: 'CONSTRUCTION',
    name: '건설관',
    hanja: '將作大匠',
    primaryStat: 'pol',
    secondaryStat: 'str',
    relatedBuilding: 'stone_quarry',
    summary: '광업·벌목·채석 및 성채 시설 증축·유지비 경감',
    unlockTraitName: '노반 영선',
    unlockTraitDesc: '목재·철·석재 산출 +15% 및 건축 효율 향상',
  },
  LOGISTICS: {
    id: 'LOGISTICS',
    name: '병참관',
    hanja: '督糧官',
    primaryStat: 'ldr',
    secondaryStat: 'pol',
    relatedBuilding: 'royal_stable',
    summary: '군수 보급선 유지·병력 식량 소비 절감 및 전군 보급률 향상',
    unlockTraitName: '목우유마',
    unlockTraitDesc: '군량 유지비 12% 절감 및 병참 보급 충실도 +10%',
  },
};

export const HERO_JOB_LIST: HeroJobDef[] = Object.values(HERO_JOB_DEFS);

export function createDefaultHeroDomesticProfile(): HeroDomesticProfile {
  return {
    jobId: null,
    jobExp: 0,
    jobLevel: 1,
    proficiency: 0,
    tenureDays: 0,
    unlockedDomesticTraits: [],
    totalDomesticContribution: 0,
    polBonus: 0,
    chrBonus: 0,
  };
}

export function getJobRequiredExp(jobLevel: number): number {
  return 60 + Math.max(1, jobLevel) * 25;
}

export function normalizeHeroDomesticProfile(raw?: HeroDomesticProfile): HeroDomesticProfile {
  if (!raw) return createDefaultHeroDomesticProfile();
  return {
    jobId: raw.jobId && raw.jobId in HERO_JOB_DEFS ? raw.jobId : null,
    jobExp: Math.max(0, Math.floor(raw.jobExp ?? 0)),
    jobLevel: Math.max(1, Math.min(20, Math.floor(raw.jobLevel ?? 1))),
    proficiency: Math.max(0, Math.min(100, Math.floor(raw.proficiency ?? 0))),
    tenureDays: Math.max(0, Math.floor(raw.tenureDays ?? 0)),
    unlockedDomesticTraits: Array.isArray(raw.unlockedDomesticTraits)
      ? Array.from(new Set(raw.unlockedDomesticTraits.filter((t) => typeof t === 'string')))
      : [],
    totalDomesticContribution: Math.max(0, Math.floor(raw.totalDomesticContribution ?? 0)),
    polBonus: Math.max(0, Math.min(35, Math.floor(raw.polBonus ?? 0))),
    chrBonus: Math.max(0, Math.min(35, Math.floor(raw.chrBonus ?? 0))),
    assignedDay: typeof raw.assignedDay === 'number' ? raw.assignedDay : undefined,
  };
}

export function assignHeroDomesticJob(
  roster: Record<string, HeroInstance>,
  heroId: string,
  jobId: HeroJobId | null,
  currentDay: number
): { ok: boolean; message: string; nextRoster: Record<string, HeroInstance> } {
  const hero = roster[heroId];
  if (!hero) {
    return { ok: false, message: '보유하지 않은 장수입니다.', nextRoster: roster };
  }
  const tplName = HERO_TEMPLATES[heroId]?.name ?? heroId;
  const profile = normalizeHeroDomesticProfile(hero.domesticProfile);

  if (profile.jobId === jobId) {
    return {
      ok: true,
      message: jobId
        ? `${tplName} 장수는 이미 ${HERO_JOB_DEFS[jobId].name} 직무를 수행 중입니다.`
        : `${tplName} 장수는 현재 자유 대기 상태입니다.`,
      nextRoster: roster,
    };
  }

  const nextProfile: HeroDomesticProfile = {
    ...profile,
    jobId,
    // 직무 변경 시 숙련도는 70% 보존되고, 근속일수는 새 직무 기준으로 초기화
    proficiency: jobId ? Math.round(profile.proficiency * 0.85) : profile.proficiency,
    tenureDays: 0,
    assignedDay: jobId ? currentDay : undefined,
  };

  return {
    ok: true,
    message: jobId
      ? `${tplName} 장수를 [${HERO_JOB_DEFS[jobId].name}] 직무에 임명했습니다.`
      : `${tplName} 장수의 내정 직무를 해제했습니다.`,
    nextRoster: {
      ...roster,
      [heroId]: {
        ...hero,
        domesticProfile: nextProfile,
      },
    },
  };
}

/**
 * 밸런스 있는 독립 내정 효율 계산 공식:
 * 기본 능력치 + 개인 특성 + 직책/관직 + 담당 시설 레벨 + 직무 숙련도 + 장기 근무 보너스 + 국가 정책 + 기술 연구
 */
export function evaluateHeroJobEfficiency(params: {
  hero: HeroInstance;
  jobId: HeroJobId;
  buildings?: Partial<Record<BuildingId, number>>;
  nationalPolicyId?: NationalPolicyId;
  strategyTechLevels?: Record<string, number>;
}): {
  efficiencyMult: number;
  statScore: number;
  tenureBonusPct: number;
  proficiencyBonusPct: number;
  facilityBonusPct: number;
} {
  const { hero, jobId, buildings = {}, nationalPolicyId, strategyTechLevels = {} } = params;
  const def = HERO_JOB_DEFS[jobId];
  const stats = getHeroDomesticStats(hero);
  const profile = normalizeHeroDomesticProfile(hero.domesticProfile);

  const primaryVal = stats[def.primaryStat];
  const secondaryVal = stats[def.secondaryStat];
  // 체감 수확 체감 공식: 50 기준 1.0, 90+ 구간에서 과도한 인플레이션 억제
  const weightedStat = primaryVal * 0.68 + secondaryVal * 0.32;
  const statScore = Math.max(0.55, Math.min(1.65, 0.55 + Math.pow(Math.max(10, weightedStat) / 100, 0.85) * 0.72));

  const traitBonusPct = profile.unlockedDomesticTraits.includes(def.unlockTraitName) ? 14 : 0;
  const officeBonusPct = hero.officialOfficeId ? 10 : 0;
  const facilityLv = buildings[def.relatedBuilding] ?? 0;
  const facilityBonusPct = facilityLv * 6;
  const proficiencyBonusPct = Math.round(profile.proficiency * 0.35); // 최대 +35%
  const tenureBonusPct = Math.min(20, Math.floor(profile.tenureDays / 3) * 2); // 장기 근무 최대 +20%

  let policyBonusPct = 0;
  if (nationalPolicyId === 'ENCOURAGE_FARMING' && jobId === 'FARMING') policyBonusPct += 18;
  if (nationalPolicyId === 'AGRI_FIRST' && jobId === 'FARMING') policyBonusPct += 24;
  if (nationalPolicyId === 'PROMOTE_COMMERCE' && jobId === 'COMMERCE') policyBonusPct += 20;
  if (nationalPolicyId === 'MILITARY_FIRST' && (jobId === 'MILITARY' || jobId === 'LOGISTICS')) policyBonusPct += 16;
  if (nationalPolicyId === 'TALENT_PATRONAGE') policyBonusPct += 10;
  if (nationalPolicyId === 'TECH_FOCUS' && jobId === 'SCHOLAR') policyBonusPct += 22;

  const govTechScore =
    (strategyTechLevels.tech_gov_peace ?? 0) +
    (jobId === 'FARMING'
      ? (strategyTechLevels.tech_gov_farming ?? 0) + (strategyTechLevels.tech_gov_granary ?? 0)
      : jobId === 'COMMERCE'
      ? (strategyTechLevels.tech_gov_commerce ?? 0) + (strategyTechLevels.tech_gov_imperial_tax ?? 0)
      : jobId === 'CONSTRUCTION'
      ? (strategyTechLevels.tech_gov_farming ?? 0) + (strategyTechLevels.tech_gov_forge ?? 0)
      : jobId === 'SCHOLAR'
      ? (strategyTechLevels.tech_gov_academy ?? 0) + (strategyTechLevels.tech_gov_imperial_tax ?? 0)
      : (strategyTechLevels.tech_gov_commerce ?? 0) + (strategyTechLevels.tech_gov_academy ?? 0));
  const techBonusPct = Math.min(24, govTechScore * 2);

  const mult =
    statScore *
    (1 + (traitBonusPct + officeBonusPct + facilityBonusPct + proficiencyBonusPct + tenureBonusPct + policyBonusPct + techBonusPct) / 100);

  return {
    efficiencyMult: Number(Math.max(0.6, Math.min(2.8, mult)).toFixed(3)),
    statScore: Math.round(weightedStat),
    tenureBonusPct,
    proficiencyBonusPct,
    facilityBonusPct,
  };
}
