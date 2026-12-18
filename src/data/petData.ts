import { PetId, PetInstanceState, PetSystemState } from '../types/game';

export interface PetBonusVector {
  atkPct: number;
  magPct: number;
  defPct: number;
  hpPct: number;
  critBonus: number;
  critDmgPct: number;
  evadeBonus: number;
  magDef: number;
  dmgReductionPct: number;
}

export interface PetDef {
  id: PetId;
  name: string;
  sanctuaryTitle: string;
  hanja: string;
  elementLabel: string;
  accentColor: string;
  unlockAffinityHint: string;
  unlockCostGold: number;
  favoriteFeed: 'HERB' | 'TREAT';
  herbName: string;
  treatName: string;
  preferenceHint: string;
  speechLines: string[];
  imageUrl?: string;
  roleSummary: string;
  maxAffinity: number;
  /** 전장 출격 없이 보유·육성만으로 아군 전체에 상시 적용되는 기본+레벨당 보너스 */
  baseBonus: Partial<PetBonusVector>;
  perLevelBonus: Partial<PetBonusVector>;
}

export const PET_ORDER: PetId[] = [
  'jade_rabbit',
  'xuanwu_tortoise',
  'zhuque_phoenix',
  'qinglong_dragon',
];

export const PET_AFFINITY_CAP = 2500;
export const PET_MAX_LEVEL = 10;
export const PET_DAILY_NURTURE_LIMIT = 8;

export const PET_DEFS: Record<PetId, PetDef> = {
  jade_rabbit: {
    id: 'jade_rabbit',
    name: '옥토끼',
    sanctuaryTitle: '옥토영추',
    hanja: '玉兎',
    elementLabel: '월궁 · 치명·활력',
    accentColor: '#F5B841',
    unlockAffinityHint: '기본 개방 영수',
    unlockCostGold: 0,
    favoriteFeed: 'TREAT',
    herbName: '선초 먹이기',
    treatName: '당근 먹이기',
    preferenceHint: '*옥토끼는 선초보다 달콤한 황금 당근을 더 좋아합니다.',
    speechLines: [
      '저기... 혹시 여분의 당근 있어?',
      '달빛 아래서 장수들을 축복해 줄게!',
      '호감도가 오르면 전군 치명과 병력이 올라가!',
    ],
    imageUrl: '/src/assets/images/pet_jade_rabbit_1797569243423.jpg',
    roleSummary: '치명타율 · 치명피해 · 전군 최대 병력 보너스',
    maxAffinity: PET_AFFINITY_CAP,
    baseBonus: { critBonus: 2, critDmgPct: 6, hpPct: 2 },
    perLevelBonus: { critBonus: 0.7, critDmgPct: 2, hpPct: 0.9 },
  },
  xuanwu_tortoise: {
    id: 'xuanwu_tortoise',
    name: '현무영귀',
    sanctuaryTitle: '현무수호',
    hanja: '玄武',
    elementLabel: '북방 수(水) · 철벽',
    accentColor: '#38BDF8',
    unlockAffinityHint: '은화 600으로 소환 개방',
    unlockCostGold: 600,
    favoriteFeed: 'HERB',
    herbName: '선초 먹이기',
    treatName: '영지 당근',
    preferenceHint: '*현무영귀는 영약 선초를 먹일 때 호감도가 크게 오릅니다.',
    speechLines: [
      '거친 화살도 내 등껍질 앞에서는 무력하지.',
      '성벽처럼 견고한 방진으로 아군을 지키마.',
    ],
    roleSummary: '방어력 · 피격 피해 리덕션 · 책략 방어 보너스',
    maxAffinity: PET_AFFINITY_CAP,
    baseBonus: { defPct: 3, dmgReductionPct: 1, magDef: 6 },
    perLevelBonus: { defPct: 1, dmgReductionPct: 0.5, magDef: 2.5 },
  },
  zhuque_phoenix: {
    id: 'zhuque_phoenix',
    name: '주작성조',
    sanctuaryTitle: '주작성화',
    hanja: '朱雀',
    elementLabel: '남방 화(火) · 책략',
    accentColor: '#F97316',
    unlockAffinityHint: '은화 800으로 소환 개방',
    unlockCostGold: 800,
    favoriteFeed: 'HERB',
    herbName: '선초 먹이기',
    treatName: '화염 과실',
    preferenceHint: '*주작성조는 약효가 진한 선초에 강하게 공명합니다.',
    speechLines: [
      '적벽의 불꽃처럼 책사들의 모략을 일깨우리라.',
      '지력이 닿는 곳에 승리의 불씨가 피어난다.',
    ],
    roleSummary: '책략 위력 · 치명피해 보너스',
    maxAffinity: PET_AFFINITY_CAP,
    baseBonus: { magPct: 3, critDmgPct: 5 },
    perLevelBonus: { magPct: 1.1, critDmgPct: 1.8 },
  },
  qinglong_dragon: {
    id: 'qinglong_dragon',
    name: '청룡영룡',
    sanctuaryTitle: '창룡승천',
    hanja: '青龍',
    elementLabel: '동방 목(木) · 무위',
    accentColor: '#34D399',
    unlockAffinityHint: '은화 1,000으로 소환 개방',
    unlockCostGold: 1000,
    favoriteFeed: 'TREAT',
    herbName: '선초 먹이기',
    treatName: '용린 특식',
    preferenceHint: '*청룡영룡은 특제 영수 당근·과실을 즐겨 찾습니다.',
    speechLines: [
      '번개 같은 창끝과 가벼운 발걸음을 하사하마.',
      '전장에 직접 나서지 않아도 나의 가호가 함께한다.',
    ],
    roleSummary: '물리 공격력 · 회피율 · 전군 병력 보너스',
    maxAffinity: PET_AFFINITY_CAP,
    baseBonus: { atkPct: 3, evadeBonus: 2, hpPct: 2 },
    perLevelBonus: { atkPct: 1.1, evadeBonus: 0.7, hpPct: 0.8 },
  },
};

export interface PetMilestoneReward {
  tier: number;
  requiredAffinity: number;
  title: string;
  gold: number;
  stones: number;
  herbs: number;
  treats: number;
  jinhaeNamMok?: number;
}

export const PET_MILESTONE_REWARDS: PetMilestoneReward[] = [
  { tier: 1, requiredAffinity: 100, title: '친밀 교감 I', gold: 250, stones: 3, herbs: 1, treats: 2 },
  { tier: 2, requiredAffinity: 350, title: '영수 공명 II', gold: 450, stones: 6, herbs: 2, treats: 3 },
  { tier: 3, requiredAffinity: 800, title: '신수 가호 III', gold: 800, stones: 10, herbs: 3, treats: 4, jinhaeNamMok: 1 },
  { tier: 4, requiredAffinity: 1600, title: '천계 합일 IV', gold: 1400, stones: 16, herbs: 4, treats: 5, jinhaeNamMok: 1 },
];

export function createInitialPetSystemState(): PetSystemState {
  const defaultInst = (unlocked: boolean): PetInstanceState => ({
    unlocked,
    affinity: unlocked ? 105 : 0,
    level: unlocked ? 1 : 1,
    comboStreak: 0,
    lastNurtureDay: 1,
    claimedMilestoneTiers: [],
  });
  return {
    activePetId: 'jade_rabbit',
    herbFeedCount: 3,
    treatFeedCount: 9,
    lastSupplyClaimDay: 0,
    dailyRemainingActions: PET_DAILY_NURTURE_LIMIT,
    pets: {
      jade_rabbit: defaultInst(true),
      xuanwu_tortoise: defaultInst(false),
      zhuque_phoenix: defaultInst(false),
      qinglong_dragon: defaultInst(false),
    },
  };
}

export function normalizePetSystemState(raw?: Partial<PetSystemState> | null): PetSystemState {
  const base = createInitialPetSystemState();
  if (!raw || typeof raw !== 'object') return base;
  const activePetId: PetId =
    raw.activePetId && raw.activePetId in PET_DEFS ? raw.activePetId : 'jade_rabbit';
  const petsOut = { ...base.pets };
  for (const pid of PET_ORDER) {
    const src = raw.pets?.[pid];
    if (src && typeof src === 'object') {
      const affinity = Math.max(0, Math.min(PET_AFFINITY_CAP, Math.floor(src.affinity ?? 0)));
      const level = Math.max(1, Math.min(PET_MAX_LEVEL, Math.floor(src.level ?? computePetLevelFromAffinity(affinity))));
      petsOut[pid] = {
        unlocked: pid === 'jade_rabbit' ? true : Boolean(src.unlocked),
        affinity,
        level,
        comboStreak: Math.max(0, Math.floor(src.comboStreak ?? 0)),
        lastNurtureDay: Math.max(1, Math.floor(src.lastNurtureDay ?? 1)),
        claimedMilestoneTiers: Array.isArray(src.claimedMilestoneTiers)
          ? src.claimedMilestoneTiers.filter((t): t is number => typeof t === 'number')
          : [],
      };
    }
  }
  return {
    activePetId,
    herbFeedCount:
      typeof raw.herbFeedCount === 'number' && Number.isFinite(raw.herbFeedCount)
        ? Math.max(0, Math.floor(raw.herbFeedCount))
        : base.herbFeedCount,
    treatFeedCount:
      typeof raw.treatFeedCount === 'number' && Number.isFinite(raw.treatFeedCount)
        ? Math.max(0, Math.floor(raw.treatFeedCount))
        : base.treatFeedCount,
    lastSupplyClaimDay:
      typeof raw.lastSupplyClaimDay === 'number' && Number.isFinite(raw.lastSupplyClaimDay)
        ? Math.max(0, Math.floor(raw.lastSupplyClaimDay))
        : 0,
    dailyRemainingActions:
      typeof raw.dailyRemainingActions === 'number' && Number.isFinite(raw.dailyRemainingActions)
        ? Math.max(0, Math.min(PET_DAILY_NURTURE_LIMIT, Math.floor(raw.dailyRemainingActions)))
        : PET_DAILY_NURTURE_LIMIT,
    pets: petsOut,
  };
}

export function computePetLevelFromAffinity(affinity: number): number {
  const safe = Math.max(0, affinity);
  return Math.max(1, Math.min(PET_MAX_LEVEL, 1 + Math.floor(safe / 250)));
}

export function getSinglePetBonuses(petId: PetId, state: PetInstanceState): PetBonusVector {
  const out: PetBonusVector = {
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    critDmgPct: 0,
    evadeBonus: 0,
    magDef: 0,
    dmgReductionPct: 0,
  };
  if (!state.unlocked) return out;
  const def = PET_DEFS[petId];
  const lvSteps = Math.max(0, state.level - 1);
  (Object.keys(out) as (keyof PetBonusVector)[]).forEach((k) => {
    const val = (def.baseBonus[k] ?? 0) + (def.perLevelBonus[k] ?? 0) * lvSteps;
    out[k] = Math.round(val * 10) / 10;
  });
  return out;
}

/** 전장에 출격하지 않고 보유·육성한 모든 펫의 가호를 전군 능력치에 합산 */
export function computeActivePetBonuses(petState?: PetSystemState | null): PetBonusVector {
  const norm = normalizePetSystemState(petState);
  const total: PetBonusVector = {
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    critDmgPct: 0,
    evadeBonus: 0,
    magDef: 0,
    dmgReductionPct: 0,
  };
  for (const pid of PET_ORDER) {
    const p = norm.pets[pid];
    if (!p?.unlocked) continue;
    const single = getSinglePetBonuses(pid, p);
    // 선택된 대표 영수는 1.25배 공명 효과 적용
    const mult = norm.activePetId === pid ? 1.25 : 1.0;
    (Object.keys(total) as (keyof PetBonusVector)[]).forEach((k) => {
      total[k] = Math.round((total[k] + single[k] * mult) * 10) / 10;
    });
  }
  return total;
}

export function feedPetSnackOnState(
  state: PetSystemState,
  petId: PetId,
  feedType: 'HERB' | 'TREAT',
  currentDay: number
): {
  ok: boolean;
  message: string;
  affinityGain: number;
  comboBonus: number;
  leveledUp: boolean;
  nextState: PetSystemState;
} {
  const norm = normalizePetSystemState(state);
  const target = norm.pets[petId];
  const def = PET_DEFS[petId];
  if (!target?.unlocked) {
    return {
      ok: false,
      message: `${def.name} 영수를 먼저 해금해 주세요.`,
      affinityGain: 0,
      comboBonus: 0,
      leveledUp: false,
      nextState: norm,
    };
  }
  const haveCount = feedType === 'HERB' ? norm.herbFeedCount : norm.treatFeedCount;
  if (haveCount <= 0) {
    const label = feedType === 'HERB' ? '선초' : '당근/특식';
    return {
      ok: false,
      message: `${label}가 부족합니다. 정기 보급 수령 또는 상점·전투에서 획득하세요.`,
      affinityGain: 0,
      comboBonus: 0,
      leveledUp: false,
      nextState: norm,
    };
  }
  if (norm.dailyRemainingActions <= 0) {
    return {
      ok: false,
      message: '오늘의 영수 돌봄 횟수를 모두 사용했습니다. (일일 초기화 또는 보급 수령 시 회복)',
      affinityGain: 0,
      comboBonus: 0,
      leveledUp: false,
      nextState: norm,
    };
  }
  const isFav = def.favoriteFeed === feedType;
  const nextCombo = Math.min(5, target.comboStreak + 1);
  const comboBonus = nextCombo * 6;
  const affinityGain = (isFav ? 45 : 28) + comboBonus;
  const nextAffinity = Math.min(PET_AFFINITY_CAP, target.affinity + affinityGain);
  const nextLevel = computePetLevelFromAffinity(nextAffinity);
  const leveledUp = nextLevel > target.level;

  const nextState: PetSystemState = {
    ...norm,
    herbFeedCount: feedType === 'HERB' ? norm.herbFeedCount - 1 : norm.herbFeedCount,
    treatFeedCount: feedType === 'TREAT' ? norm.treatFeedCount - 1 : norm.treatFeedCount,
    dailyRemainingActions: Math.max(0, norm.dailyRemainingActions - 1),
    pets: {
      ...norm.pets,
      [petId]: {
        ...target,
        affinity: nextAffinity,
        level: nextLevel,
        comboStreak: nextCombo,
        lastNurtureDay: currentDay,
      },
    },
  };
  return {
    ok: true,
    message: `[${def.name}] ${isFav ? '취향 적중! ' : ''}호감도 +${affinityGain}${leveledUp ? ` · Lv.${nextLevel} 승급!` : ''}`,
    affinityGain,
    comboBonus,
    leveledUp,
    nextState,
  };
}
