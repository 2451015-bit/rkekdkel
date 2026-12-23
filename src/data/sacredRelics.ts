import {
  SacredRelicBonusSet,
  SacredRelicCost,
  SacredRelicDef,
  SacredRelicEngravingSlot,
  SacredRelicGrade,
  SacredRelicId,
  SacredRelicState,
  SacredRelicStatKey,
} from '../types/game';

export const SACRED_RELIC_MAX_LEVEL = 10;
export const SACRED_RELIC_MAX_ENGRAVING_SLOTS = 5;
export const SACRED_RELIC_INITIAL_ENGRAVING_SLOTS = 3;

export const SACRED_RELIC_GRADES: SacredRelicGrade[] = [
  'COMMON',
  'UNCOMMON',
  'RARE',
  'EPIC',
  'LEGENDARY',
];

export interface SacredRelicGradeMeta {
  id: SacredRelicGrade;
  label: string;
  hanja: string;
  order: number;
  statMult: number;
  engravingSlots: number;
  plus4ChancePct: number;
  color: string;
  bgClass: string;
  borderClass: string;
  badgeClass: string;
  glowStyle: string;
  promoteCostMult: number;
}

export const SACRED_RELIC_GRADE_META: Record<SacredRelicGrade, SacredRelicGradeMeta> = {
  COMMON: {
    id: 'COMMON',
    label: '일반',
    hanja: '一般',
    order: 0,
    statMult: 1.0,
    engravingSlots: 3,
    plus4ChancePct: 6,
    color: '#B5AEA3',
    bgClass: 'from-[#2A2622] to-[#1A1714]',
    borderClass: 'border-[#6E675E]',
    badgeClass: 'bg-[#2E2A25] text-[#DDD6CC] border-[#6E675E]',
    glowStyle: '0 0 18px rgba(181,174,163,0.16)',
    promoteCostMult: 1.0,
  },
  UNCOMMON: {
    id: 'UNCOMMON',
    label: '고급',
    hanja: '高級',
    order: 1,
    statMult: 1.45,
    engravingSlots: 3,
    plus4ChancePct: 6,
    color: '#3ED1A5',
    bgClass: 'from-[#16362B] to-[#0D1E18]',
    borderClass: 'border-[#3ED1A5]/80',
    badgeClass: 'bg-[#123328] text-[#7CF0C7] border-[#3ED1A5]/70',
    glowStyle: '0 0 22px rgba(62,209,165,0.22)',
    promoteCostMult: 1.8,
  },
  RARE: {
    id: 'RARE',
    label: '희귀',
    hanja: '稀貴',
    order: 2,
    statMult: 2.0,
    engravingSlots: 4,
    plus4ChancePct: 7,
    color: '#60A5FA',
    bgClass: 'from-[#152B4A] to-[#0B1728]',
    borderClass: 'border-[#60A5FA]/80',
    badgeClass: 'bg-[#132949] text-[#A8CEFF] border-[#60A5FA]/70',
    glowStyle: '0 0 26px rgba(96,165,250,0.26)',
    promoteCostMult: 3.1,
  },
  EPIC: {
    id: 'EPIC',
    label: '영웅',
    hanja: '英雄',
    order: 3,
    statMult: 2.75,
    engravingSlots: 4,
    plus4ChancePct: 8,
    color: '#C084FC',
    bgClass: 'from-[#321B4D] to-[#190D28]',
    borderClass: 'border-[#C084FC]/85',
    badgeClass: 'bg-[#2E1647] text-[#E4C2FF] border-[#C084FC]/75',
    glowStyle: '0 0 30px rgba(192,132,252,0.32)',
    promoteCostMult: 5.0,
  },
  LEGENDARY: {
    id: 'LEGENDARY',
    label: '전설',
    hanja: '傳說',
    order: 4,
    statMult: 3.7,
    engravingSlots: 5,
    plus4ChancePct: 10,
    color: '#F5C451',
    bgClass: 'from-[#4A3110] via-[#2C1D0B] to-[#1A1208]',
    borderClass: 'border-[#F5C451]',
    badgeClass: 'bg-[#462F11] text-[#FFE8A3] border-[#F5C451]',
    glowStyle: '0 0 34px rgba(245,196,81,0.42)',
    promoteCostMult: 0,
  },
};

export const SACRED_RELIC_STAT_META: Record<
  SacredRelicStatKey,
  { label: string; suffix: string; isPct?: boolean; color: string }
> = {
  atkPct: { label: '물리 공격', suffix: '%', isPct: true, color: '#F87171' },
  magPct: { label: '책략 공격', suffix: '%', isPct: true, color: '#C084FC' },
  defPct: { label: '방어력', suffix: '%', isPct: true, color: '#FBBF24' },
  hpPct: { label: '최대 병력', suffix: '%', isPct: true, color: '#34D399' },
  critBonus: { label: '치명타율', suffix: '%', isPct: true, color: '#FB7185' },
  critDmgPct: { label: '치명 피해', suffix: '%', isPct: true, color: '#F97316' },
  evadeBonus: { label: '회피율', suffix: '%', isPct: true, color: '#38BDF8' },
  defPiercePct: { label: '방어 관통', suffix: '%', isPct: true, color: '#E879F9' },
  dmgTakenReductionPct: { label: '피격 경감', suffix: '%', isPct: true, color: '#2DD4BF' },
  counterDmgPct: { label: '반격 피해', suffix: '%', isPct: true, color: '#F59E0B' },
  magDef: { label: '마법 방어', suffix: '', color: '#60A5FA' },
  stunResistPct: { label: '상태 저항', suffix: '%', isPct: true, color: '#4ADE80' },
  startSp: { label: '개전 기력', suffix: '', color: '#FACC15' },
  spPerTurn: { label: '턴당 기력', suffix: '', color: '#A3E635' },
  coreStr: { label: '무력', suffix: '', color: '#FCA5A5' },
  coreInt: { label: '지력', suffix: '', color: '#D8B4FE' },
  coreLdr: { label: '통솔', suffix: '', color: '#FCD34D' },
  coreAgi: { label: '민첩', suffix: '', color: '#7DD3FC' },
};

export const ALL_SACRED_RELIC_STAT_KEYS: SacredRelicStatKey[] = Object.keys(
  SACRED_RELIC_STAT_META
) as SacredRelicStatKey[];

export const SACRED_RELIC_TIER_VALUE_MULT: Record<1 | 2 | 3 | 4, number> = {
  1: 1,
  2: 2,
  3: 3,
  4: 4.5,
};

export const SACRED_RELIC_RESONANCE_MILESTONES: {
  minGrade: SacredRelicGrade;
  title: string;
  summary: string;
  bonuses: SacredRelicBonusSet;
}[] = [
  {
    minGrade: 'UNCOMMON',
    title: '오대 성물 1공명 · 각성',
    summary: '전군 공/책/방/병력 +2% · 개전 SP +4',
    bonuses: { atkPct: 2, magPct: 2, defPct: 2, hpPct: 2, startSp: 4 },
  },
  {
    minGrade: 'RARE',
    title: '오대 성물 2공명 · 현현',
    summary: '전군 치명 +3% · 치명 피해 +8% · 피격 경감 +2%',
    bonuses: { critBonus: 3, critDmgPct: 8, dmgTakenReductionPct: 2 },
  },
  {
    minGrade: 'EPIC',
    title: '오대 성물 3공명 · 영걸',
    summary: '전군 무/지/통/민 +3 · 방어 관통 +5% · 턴당 SP +2',
    bonuses: { coreStr: 3, coreInt: 3, coreLdr: 3, coreAgi: 3, defPiercePct: 5, spPerTurn: 2 },
  },
  {
    minGrade: 'LEGENDARY',
    title: '오대 성물 극공명 · 천명',
    summary: '전군 공/책/방/병력 +8% · 치명 +5% · 치명 피해 +16% · 개전 SP +10',
    bonuses: {
      atkPct: 8,
      magPct: 8,
      defPct: 8,
      hpPct: 8,
      critBonus: 5,
      critDmgPct: 16,
      startSp: 10,
    },
  },
];

export const SACRED_RELIC_ENGRAVING_SUM_BONUSES: {
  minSum: number;
  title: string;
  bonusMult: number;
}[] = [
  { minSum: 6, title: '세공 조율 I (세공 효과 +8%)', bonusMult: 0.08 },
  { minSum: 10, title: '세공 조율 II (세공 효과 +18%)', bonusMult: 0.18 },
  { minSum: 14, title: '세공 조율 III (세공 효과 +30%)', bonusMult: 0.3 },
  { minSum: 18, title: '세공 극성 IV (세공 효과 +45%)', bonusMult: 0.45 },
];

export const SACRED_RELICS: SacredRelicDef[] = [
  {
    id: 'relic_talisman',
    name: '탈리스만',
    hanja: '太平護符',
    categoryLabel: '수호 · 기력',
    subtitle: '생명 · 기력 · 상태저항의 천명 호신부',
    description:
      '고대 도술의 기운을 응축한 성물 부적입니다. 등급이 오를수록 전군의 최대 병력, 피격 피해 경감, 상태이상 저항, 기력 회복 속도가 영구적으로 상승합니다.',
    imageUrl: '/src/assets/images/talisman_taiping_manhwa_1797595706924.jpg',
    accentColor: '#3ED1A5',
    accentSecondary: '#F5C451',
    baseBonuses: { hpPct: 2, dmgTakenReductionPct: 0.8, stunResistPct: 1.5, magDef: 3 },
    perLevelBonuses: { hpPct: 0.5, dmgTakenReductionPct: 0.2, stunResistPct: 0.4, magDef: 0.9, spPerTurn: 0.2 },
    engravingPool: [
      { statKey: 'hpPct', baseValue: 2 },
      { statKey: 'dmgTakenReductionPct', baseValue: 0.8 },
      { statKey: 'stunResistPct', baseValue: 1.8 },
      { statKey: 'magDef', baseValue: 5 },
      { statKey: 'spPerTurn', baseValue: 1 },
      { statKey: 'startSp', baseValue: 4 },
    ],
    primaryMaterial: 'classManuals',
    secondaryMaterial: 'wood',
    baseUpgradeGold: 160,
    upgradeGoldStep: 65,
    basePromoteGold: 650,
  },
  {
    id: 'relic_mystic_eye',
    name: '마안',
    hanja: '赤龍魔眼',
    categoryLabel: '치명 · 관통',
    subtitle: '적의 급소와 방진을 꿰뚫는 적룡의 진안',
    description:
      '전장의 허점과 급소를 간파하는 붉은 용의 마안입니다. 전군의 치명타 확률, 치명타 피해, 방어 관통력, 회피율과 쌍극 화력을 폭발적으로 끌어올립니다.',
    imageUrl: '/src/assets/images/relic_mystic_eye_1798041368792.jpg',
    accentColor: '#F43F5E',
    accentSecondary: '#C084FC',
    baseBonuses: { critBonus: 1.2, critDmgPct: 3, defPiercePct: 1.5, atkPct: 1 },
    perLevelBonuses: { critBonus: 0.3, critDmgPct: 0.8, defPiercePct: 0.35, atkPct: 0.35, magPct: 0.35 },
    engravingPool: [
      { statKey: 'critBonus', baseValue: 1.2 },
      { statKey: 'critDmgPct', baseValue: 3.5 },
      { statKey: 'defPiercePct', baseValue: 1.6 },
      { statKey: 'atkPct', baseValue: 1.8 },
      { statKey: 'magPct', baseValue: 1.8 },
      { statKey: 'evadeBonus', baseValue: 1.2 },
    ],
    primaryMaterial: 'iron',
    secondaryMaterial: 'stone',
    baseUpgradeGold: 190,
    upgradeGoldStep: 75,
    basePromoteGold: 760,
  },
  {
    id: 'relic_soulstone',
    name: '영혼석',
    hanja: '蒼龍靈魂石',
    categoryLabel: '사대능력 · 공명',
    subtitle: '영웅의 무·지·통·민을 일깨우는 청룡 혼석',
    description:
      '역대 명장들의 혼과 지혜가 깃든 푸른 영혼석입니다. 전군의 무력·지력·통솔·민첩 핵심 능력치와 병력, 턴당 기력을 균형 있게 끌어올립니다.',
    imageUrl: '/src/assets/images/relic_soulstone_1798041368584.jpg',
    accentColor: '#38BDF8',
    accentSecondary: '#2DD4BF',
    baseBonuses: { coreStr: 1, coreInt: 1, coreLdr: 1, coreAgi: 1, hpPct: 1.5 },
    perLevelBonuses: { coreStr: 0.25, coreInt: 0.25, coreLdr: 0.25, coreAgi: 0.25, hpPct: 0.4, spPerTurn: 0.15 },
    engravingPool: [
      { statKey: 'coreStr', baseValue: 1.5 },
      { statKey: 'coreInt', baseValue: 1.5 },
      { statKey: 'coreLdr', baseValue: 1.5 },
      { statKey: 'coreAgi', baseValue: 1.5 },
      { statKey: 'hpPct', baseValue: 2 },
      { statKey: 'spPerTurn', baseValue: 1 },
    ],
    primaryMaterial: 'stone',
    secondaryMaterial: 'iron',
    baseUpgradeGold: 185,
    upgradeGoldStep: 70,
    basePromoteGold: 720,
  },
  {
    id: 'relic_insignia',
    name: '휘장',
    hanja: '玄武徽章',
    categoryLabel: '철벽 · 반격',
    subtitle: '무너지지 않는 방진과 반격을 다지는 수호 휘장',
    description:
      '천하 제일의 방패와 군율을 상징하는 성물 휘장입니다. 전군의 방어력, 마법 방어, 회피율, 반격 피해와 통솔력을 높여 장기전에서 압도적 안정감을 제공합니다.',
    imageUrl: '/src/assets/images/shingi_oath_plate_manhwa_1797595705292.jpg',
    accentColor: '#FBBF24',
    accentSecondary: '#FB923C',
    baseBonuses: { defPct: 2, magDef: 4, counterDmgPct: 2.5, evadeBonus: 0.8 },
    perLevelBonuses: { defPct: 0.45, magDef: 1, counterDmgPct: 0.7, evadeBonus: 0.25, dmgTakenReductionPct: 0.18 },
    engravingPool: [
      { statKey: 'defPct', baseValue: 2 },
      { statKey: 'magDef', baseValue: 5 },
      { statKey: 'counterDmgPct', baseValue: 3 },
      { statKey: 'evadeBonus', baseValue: 1.2 },
      { statKey: 'dmgTakenReductionPct', baseValue: 0.8 },
      { statKey: 'coreLdr', baseValue: 1.5 },
    ],
    primaryMaterial: 'iron',
    secondaryMaterial: 'wood',
    baseUpgradeGold: 170,
    upgradeGoldStep: 68,
    basePromoteGold: 690,
  },
  {
    id: 'relic_token',
    name: '증표',
    hanja: '天命證票',
    categoryLabel: '쌍극 · 선제',
    subtitle: '천하를 호령하는 패왕의 출정 증표',
    description:
      '천명을 받은 군주에게만 허락되는 황금 증표입니다. 전군의 물리·책략 쌍극 화력, 개전 기력, 치명타율과 방어 관통력을 동시에 강화해 첫 턴부터 승기를 잡습니다.',
    imageUrl: '/src/assets/images/seal_imperial_heshi_manhwa_1797595680255.jpg',
    accentColor: '#F5C451',
    accentSecondary: '#10B981',
    baseBonuses: { atkPct: 1.5, magPct: 1.5, startSp: 3, critBonus: 0.8 },
    perLevelBonuses: { atkPct: 0.45, magPct: 0.45, startSp: 0.6, critBonus: 0.22, defPiercePct: 0.25 },
    engravingPool: [
      { statKey: 'atkPct', baseValue: 2 },
      { statKey: 'magPct', baseValue: 2 },
      { statKey: 'startSp', baseValue: 5 },
      { statKey: 'critBonus', baseValue: 1.2 },
      { statKey: 'defPiercePct', baseValue: 1.5 },
      { statKey: 'coreStr', baseValue: 1.5 },
      { statKey: 'coreInt', baseValue: 1.5 },
    ],
    primaryMaterial: 'classManuals',
    secondaryMaterial: 'stone',
    baseUpgradeGold: 200,
    upgradeGoldStep: 80,
    basePromoteGold: 800,
  },
];

export const SACRED_RELIC_MAP: Record<SacredRelicId, SacredRelicDef> = Object.fromEntries(
  SACRED_RELICS.map((r) => [r.id, r])
) as Record<SacredRelicId, SacredRelicDef>;

export function createEmptyBonusSet(): Required<SacredRelicBonusSet> {
  return {
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    critDmgPct: 0,
    evadeBonus: 0,
    defPiercePct: 0,
    dmgTakenReductionPct: 0,
    counterDmgPct: 0,
    magDef: 0,
    stunResistPct: 0,
    startSp: 0,
    spPerTurn: 0,
    coreStr: 0,
    coreInt: 0,
    coreLdr: 0,
    coreAgi: 0,
  };
}

export function createDefaultSacredRelicState(): SacredRelicState {
  return {
    grade: 'COMMON',
    level: 1,
    engravingUnlocked: false,
    engravingSlots: [null, null, null, null, null],
    totalRerolls: 0,
  };
}

export function createInitialSacredRelicsState(): Record<SacredRelicId, SacredRelicState> {
  return {
    relic_talisman: createDefaultSacredRelicState(),
    relic_mystic_eye: createDefaultSacredRelicState(),
    relic_soulstone: createDefaultSacredRelicState(),
    relic_insignia: createDefaultSacredRelicState(),
    relic_token: createDefaultSacredRelicState(),
  };
}

export function normalizeSacredRelicsState(
  raw?: Partial<Record<SacredRelicId, Partial<SacredRelicState>>> | null
): Record<SacredRelicId, SacredRelicState> {
  const base = createInitialSacredRelicsState();
  if (!raw || typeof raw !== 'object') return base;
  for (const def of SACRED_RELICS) {
    const prev = raw[def.id];
    if (!prev || typeof prev !== 'object') continue;
    const grade: SacredRelicGrade = SACRED_RELIC_GRADES.includes(prev.grade as SacredRelicGrade)
      ? (prev.grade as SacredRelicGrade)
      : 'COMMON';
    const level = Math.max(
      1,
      Math.min(SACRED_RELIC_MAX_LEVEL, Math.floor(Number(prev.level) || 1))
    );
    const engravingUnlocked =
      Boolean(prev.engravingUnlocked) ||
      grade !== 'COMMON' ||
      level >= SACRED_RELIC_MAX_LEVEL;
    const validKeys = new Set(def.engravingPool.map((o) => o.statKey));
    const slots: (SacredRelicEngravingSlot | null)[] = Array.from(
      { length: SACRED_RELIC_MAX_ENGRAVING_SLOTS },
      (_, idx) => {
        const s = Array.isArray(prev.engravingSlots) ? prev.engravingSlots[idx] : null;
        if (!s || typeof s !== 'object') return null;
        const statKey = validKeys.has(s.statKey as SacredRelicStatKey)
          ? (s.statKey as SacredRelicStatKey)
          : def.engravingPool[0].statKey;
        const rawTier = Math.floor(Number(s.tier) || 1);
        const tier: 1 | 2 | 3 | 4 =
          rawTier >= 4 ? 4 : rawTier === 3 ? 3 : rawTier === 2 ? 2 : 1;
        return {
          statKey,
          tier,
          locked: Boolean(s.locked),
        };
      }
    );
    base[def.id] = {
      grade,
      level,
      engravingUnlocked,
      engravingSlots: slots,
      totalRerolls: Math.max(0, Math.floor(Number(prev.totalRerolls) || 0)),
    };
  }
  return base;
}

export function getRelicGradeIndex(grade: SacredRelicGrade): number {
  return SACRED_RELIC_GRADE_META[grade]?.order ?? 0;
}

export function getRelicNextGrade(grade: SacredRelicGrade): SacredRelicGrade | null {
  const idx = getRelicGradeIndex(grade);
  return idx < SACRED_RELIC_GRADES.length - 1 ? SACRED_RELIC_GRADES[idx + 1] : null;
}

export function getRelicUnlockedEngravingSlotCount(state: SacredRelicState): number {
  if (!state.engravingUnlocked) return 0;
  return SACRED_RELIC_GRADE_META[state.grade].engravingSlots;
}

export function getRelicUpgradeCost(relicId: SacredRelicId, state: SacredRelicState): SacredRelicCost {
  const def = SACRED_RELIC_MAP[relicId];
  const gradeIdx = getRelicGradeIndex(state.grade);
  const gradeMult = 1 + gradeIdx * 0.65;
  const lv = Math.max(1, Math.min(SACRED_RELIC_MAX_LEVEL, state.level));
  const gold = Math.round((def.baseUpgradeGold + (lv - 1) * def.upgradeGoldStep) * gradeMult);
  const refinementStones = Math.max(1, Math.floor(1 + gradeIdx * 0.9 + (lv >= 7 ? 1 : 0)));
  const primaryAmt = Math.max(1, Math.floor((def.primaryMaterial === 'classManuals' ? 0 : 12) + gradeIdx * 10 + lv * 2));
  const secondaryAmt = Math.max(0, Math.floor(8 + gradeIdx * 8 + lv * 1.5));

  const cost: SacredRelicCost = {
    gold,
    refinementStones,
    iron: 0,
    wood: 0,
    stone: 0,
    classManuals: 0,
  };
  if (def.primaryMaterial === 'classManuals') {
    cost.classManuals = lv >= 5 || gradeIdx >= 1 ? 1 : 0;
  } else {
    cost[def.primaryMaterial] = primaryAmt;
  }
  if (def.secondaryMaterial === 'classManuals') {
    cost.classManuals += gradeIdx >= 2 && lv >= 6 ? 1 : 0;
  } else {
    cost[def.secondaryMaterial] = secondaryAmt;
  }
  return cost;
}

export function getRelicPromoteCost(relicId: SacredRelicId, state: SacredRelicState): SacredRelicCost | null {
  const next = getRelicNextGrade(state.grade);
  if (!next) return null;
  const def = SACRED_RELIC_MAP[relicId];
  const gradeMeta = SACRED_RELIC_GRADE_META[state.grade];
  const mult = gradeMeta.promoteCostMult;
  const gradeIdx = gradeMeta.order;
  const cost: SacredRelicCost = {
    gold: Math.round(def.basePromoteGold * mult),
    refinementStones: Math.round(4 + gradeIdx * 3),
    iron: 0,
    wood: 0,
    stone: 0,
    classManuals: 0,
  };
  if (def.primaryMaterial === 'classManuals') {
    cost.classManuals = 1 + gradeIdx;
  } else {
    cost[def.primaryMaterial] = Math.round(35 * mult);
  }
  if (def.secondaryMaterial === 'classManuals') {
    cost.classManuals += 1 + Math.floor(gradeIdx / 2);
  } else {
    cost[def.secondaryMaterial] = Math.round(25 * mult);
  }
  return cost;
}

export interface RelicEngravingRollCostBreakdown {
  totalGold: number;
  baseGold: number;
  normalLockGold: number;
  plus4SurchargeGold: number;
  totalStones: number;
  baseStones: number;
  lockStones: number;
  lockedCount: number;
  lockedPlus4Count: number;
  canRoll: boolean;
  unlockedSlotCount: number;
}

const PLUS4_LOCK_GOLD_LADDER = [0, 4000, 9500, 18000, 30000];

export function getRelicEngravingRollCost(state: SacredRelicState): RelicEngravingRollCostBreakdown {
  const unlockedSlotCount = getRelicUnlockedEngravingSlotCount(state);
  const gradeIdx = getRelicGradeIndex(state.grade);
  const baseGold = 200 + gradeIdx * 120;
  const baseStones = gradeIdx >= 3 ? 2 : 1;

  let lockedCount = 0;
  let lockedPlus4Count = 0;
  let normalLockGold = 0;

  for (let i = 0; i < unlockedSlotCount; i++) {
    const slot = state.engravingSlots[i];
    if (!slot || !slot.locked) continue;
    lockedCount += 1;
    if (slot.tier === 4) {
      lockedPlus4Count += 1;
    } else if (slot.tier === 3) {
      normalLockGold += 1000;
    } else if (slot.tier === 2) {
      normalLockGold += 500;
    } else {
      normalLockGold += 250;
    }
  }

  const plus4SurchargeGold =
    PLUS4_LOCK_GOLD_LADDER[Math.min(lockedPlus4Count, PLUS4_LOCK_GOLD_LADDER.length - 1)] ?? 30000;
  const lockStones =
    (lockedCount - lockedPlus4Count >= 3 ? 2 : lockedCount - lockedPlus4Count >= 1 ? 1 : 0) +
    lockedPlus4Count * 2;
  const canRoll = state.engravingUnlocked && unlockedSlotCount > 0 && lockedCount < unlockedSlotCount;

  return {
    totalGold: baseGold + normalLockGold + plus4SurchargeGold,
    baseGold,
    normalLockGold,
    plus4SurchargeGold,
    totalStones: baseStones + lockStones,
    baseStones,
    lockStones,
    lockedCount,
    lockedPlus4Count,
    canRoll,
    unlockedSlotCount,
  };
}

export function rollSacredRelicEngravingTier(
  grade: SacredRelicGrade,
  rng: () => number = Math.random
): 1 | 2 | 3 | 4 {
  const plus4Chance = SACRED_RELIC_GRADE_META[grade].plus4ChancePct; // e.g., 6..10
  const r = rng() * 100;
  if (r < plus4Chance) return 4;
  // Remaining percentage distributed across +1 / +2 / +3 (approx 52% / 33% / 15%)
  const rem = 100 - plus4Chance;
  const nr = (r - plus4Chance) / rem;
  if (nr < 0.52) return 1;
  if (nr < 0.85) return 2;
  return 3;
}

export function rollSacredRelicEngravingSlots(
  relicId: SacredRelicId,
  state: SacredRelicState,
  rng: () => number = Math.random
): {
  nextSlots: (SacredRelicEngravingSlot | null)[];
  changedIndices: number[];
  hitPlus4Indices: number[];
} {
  const def = SACRED_RELIC_MAP[relicId];
  const unlockedCount = getRelicUnlockedEngravingSlotCount(state);
  const nextSlots = state.engravingSlots.map((s) => (s ? { ...s } : null));
  const changedIndices: number[] = [];
  const hitPlus4Indices: number[] = [];

  for (let i = 0; i < unlockedCount; i++) {
    const cur = nextSlots[i];
    if (cur && cur.locked) continue;
    const pickedOpt =
      def.engravingPool[Math.floor(rng() * def.engravingPool.length) % def.engravingPool.length];
    const tier = rollSacredRelicEngravingTier(state.grade, rng);
    nextSlots[i] = {
      statKey: pickedOpt.statKey,
      tier,
      locked: false,
    };
    changedIndices.push(i);
    if (tier === 4) hitPlus4Indices.push(i);
  }

  return { nextSlots, changedIndices, hitPlus4Indices };
}

export function getEngravingSlotStatValue(
  relicId: SacredRelicId,
  slot: SacredRelicEngravingSlot
): number {
  const def = SACRED_RELIC_MAP[relicId];
  const opt = def.engravingPool.find((o) => o.statKey === slot.statKey);
  const baseVal = opt?.baseValue ?? 1;
  const mult = SACRED_RELIC_TIER_VALUE_MULT[slot.tier] ?? 1;
  return Number((baseVal * mult).toFixed(1));
}

export function getRelicEngravingSumAndResonance(state: SacredRelicState): {
  tierSum: number;
  maxPossibleSum: number;
  bonusMult: number;
  activeTitle: string | null;
} {
  const unlockedCount = getRelicUnlockedEngravingSlotCount(state);
  let tierSum = 0;
  for (let i = 0; i < unlockedCount; i++) {
    tierSum += state.engravingSlots[i]?.tier ?? 0;
  }
  let bonusMult = 0;
  let activeTitle: string | null = null;
  for (const ms of SACRED_RELIC_ENGRAVING_SUM_BONUSES) {
    if (tierSum >= ms.minSum) {
      bonusMult = ms.bonusMult;
      activeTitle = ms.title;
    }
  }
  return {
    tierSum,
    maxPossibleSum: unlockedCount * 4,
    bonusMult,
    activeTitle,
  };
}

export function getSacredRelicSingleBonuses(
  relicId: SacredRelicId,
  state: SacredRelicState
): {
  baseAndLevel: Required<SacredRelicBonusSet>;
  engraving: Required<SacredRelicBonusSet>;
  total: Required<SacredRelicBonusSet>;
} {
  const def = SACRED_RELIC_MAP[relicId];
  const gradeMult = SACRED_RELIC_GRADE_META[state.grade].statMult;
  const lv = Math.max(1, Math.min(SACRED_RELIC_MAX_LEVEL, state.level));
  const baseAndLevel = createEmptyBonusSet();
  const engraving = createEmptyBonusSet();
  const total = createEmptyBonusSet();

  for (const k of ALL_SACRED_RELIC_STAT_KEYS) {
    const raw = (def.baseBonuses[k] ?? 0) + (def.perLevelBonuses[k] ?? 0) * (lv - 1);
    if (raw > 0) {
      baseAndLevel[k] = Number((raw * gradeMult).toFixed(1));
    }
  }

  const unlockedCount = getRelicUnlockedEngravingSlotCount(state);
  const { bonusMult } = getRelicEngravingSumAndResonance(state);
  for (let i = 0; i < unlockedCount; i++) {
    const slot = state.engravingSlots[i];
    if (!slot) continue;
    const val = getEngravingSlotStatValue(relicId, slot) * (1 + bonusMult);
    engraving[slot.statKey] = Number((engraving[slot.statKey] + val).toFixed(1));
  }

  for (const k of ALL_SACRED_RELIC_STAT_KEYS) {
    total[k] = Number((baseAndLevel[k] + engraving[k]).toFixed(1));
  }

  return { baseAndLevel, engraving, total };
}

export function getSacredRelicResonanceEval(
  sacredRelics?: Partial<Record<SacredRelicId, Partial<SacredRelicState>>> | null
): {
  minGrade: SacredRelicGrade;
  minGradeIdx: number;
  activeMilestones: typeof SACRED_RELIC_RESONANCE_MILESTONES;
  bonuses: Required<SacredRelicBonusSet>;
} {
  const norm = normalizeSacredRelicsState(sacredRelics);
  const minGradeIdx = Math.min(
    ...SACRED_RELICS.map((r) => getRelicGradeIndex(norm[r.id].grade))
  );
  const minGrade = SACRED_RELIC_GRADES[minGradeIdx] ?? 'COMMON';
  const bonuses = createEmptyBonusSet();
  const activeMilestones = SACRED_RELIC_RESONANCE_MILESTONES.filter(
    (ms) => minGradeIdx >= getRelicGradeIndex(ms.minGrade)
  );
  for (const ms of activeMilestones) {
    for (const k of ALL_SACRED_RELIC_STAT_KEYS) {
      const v = ms.bonuses[k] ?? 0;
      if (v) bonuses[k] = Number((bonuses[k] + v).toFixed(1));
    }
  }
  return { minGrade, minGradeIdx, activeMilestones, bonuses };
}

export function getArmySacredRelicTotals(
  sacredRelics?: Partial<Record<SacredRelicId, Partial<SacredRelicState>>> | null
): Required<SacredRelicBonusSet> {
  const norm = normalizeSacredRelicsState(sacredRelics);
  const sum = createEmptyBonusSet();
  for (const def of SACRED_RELICS) {
    const single = getSacredRelicSingleBonuses(def.id, norm[def.id]);
    for (const k of ALL_SACRED_RELIC_STAT_KEYS) {
      if (single.total[k]) {
        sum[k] = Number((sum[k] + single.total[k]).toFixed(1));
      }
    }
  }
  const { bonuses: resBonus } = getSacredRelicResonanceEval(norm);
  for (const k of ALL_SACRED_RELIC_STAT_KEYS) {
    if (resBonus[k]) {
      sum[k] = Number((sum[k] + resBonus[k]).toFixed(1));
    }
  }
  return sum;
}

export function canAffordRelicCost(
  cost: {
    gold: number;
    refinementStones: number;
    iron?: number;
    wood?: number;
    stone?: number;
    classManuals?: number;
  },
  resources: {
    gold: number;
    refinementStones: number;
    iron: number;
    wood: number;
    stone: number;
    classManuals: number;
  }
): boolean {
  return (
    resources.gold >= cost.gold &&
    resources.refinementStones >= cost.refinementStones &&
    resources.iron >= (cost.iron ?? 0) &&
    resources.wood >= (cost.wood ?? 0) &&
    resources.stone >= (cost.stone ?? 0) &&
    resources.classManuals >= (cost.classManuals ?? 0)
  );
}
