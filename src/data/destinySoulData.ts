import {
  BondState,
  DestinySoulState,
  HeroInstance,
  InventoryItem,
} from '../types/game';
import { makePairKey } from './gameData';

// Pair 1: 낙랑공주 · 호동왕자 (기존 유지)
export const NAKRANG_HERO_ID = 'nakrang_princess';
export const HODONG_HERO_ID = 'hodong_prince';

// Pair 2: 평강공주 · 온달장군 (신규)
export const PYEONGGANG_HERO_ID = 'pyeonggang_princess';
export const ONDAL_HERO_ID = 'ondal_general';

// Pair 3: 성춘향 · 이몽룡 (신규)
export const CHUNHYANG_HERO_ID = 'chunhyang';
export const MONGRYONG_HERO_ID = 'leemongryong';

// Pair 4: 여포 · 초선 (방천연환)
export const LUBU_DESTINY_HERO_ID = 'lubu';
export const DIAOCHAN_DESTINY_HERO_ID = 'diaochan';

export type DestinySoulPairId =
  | 'nakrang_hodong'
  | 'pyeonggang_ondal'
  | 'chunhyang_mongryong'
  | 'lubu_diaochan';

export interface DestinySoulRingSpec {
  templateId: string;
  pairId: DestinySoulPairId;
  ownerHeroId: string;
  name: string;
  hanja: string;
  forgeGold: number;
  forgeIron: number;
  forgeStones: number;
  baseOwnerBonusSummary: string;
  baseOwnerAtkPct: number;
  baseOwnerMagPct: number;
  baseOwnerHpPct: number;
  baseOwnerDefPct: number;
  baseOwnerCritRate: number;
}

export interface DestinySoulPairDef {
  id: DestinySoulPairId;
  name: string;
  hanja: string;
  storyTag: string;
  moodLabel: string;
  roleBadge: string;
  themeSummary: string;
  accentColor: string;
  heroAId: string;
  heroBId: string;
  heroASummary: string;
  heroBSummary: string;
  ringA: DestinySoulRingSpec;
  ringB: DestinySoulRingSpec;
  // 쌍환 동시 착용 시 발동하는 전용 가락지 공명 효과 (양 장수 모두 전용 가락지 착용 필수!)
  pairRingTitle: string;
  pairRingSummary: string;
  pairRingAtkPct: number;
  pairRingMagPct: number;
  pairRingHpPct: number;
  pairRingDefPct: number;
  pairRingCritRate: number;
  pairRingCritDmgPct: number;
  pairRingDefPiercePct: number;
  pairRingDmgReductionPct: number;
  pairRingStartSp: number;
  pairRingTurnHealPct: number;
  pairRingLifestealPct?: number;
  pairRingAutoShield?: boolean;
  // 페어별 차별화 Lv.1 ~ Lv.10 성장 계단 (미지정 시 기본 DESTINY_SOUL_LEVELS 사용)
  levelLadder?: readonly DestinySoulTierDef[];
}

export const DESTINY_SOUL_PAIRS: readonly DestinySoulPairDef[] = [
  {
    id: 'nakrang_hodong',
    name: '낙랑 · 호동',
    hanja: '自鳴玉環',
    storyTag: '고구려·낙랑 · 비극의 쌍성',
    moodLabel: '비극 · 애절한 공명',
    roleBadge: '균형 · 회복/불사',
    themeSummary: '공·책·방·병력 균형 성장과 매 턴 회복·추격·불사·정화를 겸비한 원조 동심연혼 계보입니다.',
    accentColor: '#F472B6',
    heroAId: NAKRANG_HERO_ID,
    heroBId: HODONG_HERO_ID,
    heroASummary: '자명고 파동 · 수(水) 책사 · 광역 [사기 저하] & 공명 회복',
    heroBSummary: '고구려 월검 · 금(金) 중기병 · 치명 돌파 & [궤주]',
    ringA: {
      templateId: 'rng_destiny_nakrang_jade',
      pairId: 'nakrang_hodong',
      ownerHeroId: NAKRANG_HERO_ID,
      name: '자명옥환',
      hanja: '自鳴玉環',
      forgeGold: 1100,
      forgeIron: 24,
      forgeStones: 10,
      baseOwnerBonusSummary: '미착용 보유 시에도 낙랑공주 책략 +3% · 최대 병력 +4%',
      baseOwnerAtkPct: 0,
      baseOwnerMagPct: 3,
      baseOwnerHpPct: 4,
      baseOwnerDefPct: 1,
      baseOwnerCritRate: 1,
    },
    ringB: {
      templateId: 'rng_destiny_hodong_moon',
      pairId: 'nakrang_hodong',
      ownerHeroId: HODONG_HERO_ID,
      name: '월하옥환',
      hanja: '月下玉環',
      forgeGold: 1100,
      forgeIron: 24,
      forgeStones: 10,
      baseOwnerBonusSummary: '미착용 보유 시에도 호동왕자 공격 +3% · 치명 +2%',
      baseOwnerAtkPct: 3,
      baseOwnerMagPct: 0,
      baseOwnerHpPct: 2,
      baseOwnerDefPct: 1,
      baseOwnerCritRate: 2,
    },
    pairRingTitle: '쌍환 공명 · 자명과 월하의 약속',
    pairRingSummary: '양장 모두 착용 시 공·책 +10% · 병력 +12% · 치명 피해 +18% · 피해 감소 8% · 매 턴 HP 3% 회복',
    pairRingAtkPct: 10,
    pairRingMagPct: 10,
    pairRingHpPct: 12,
    pairRingDefPct: 8,
    pairRingCritRate: 6,
    pairRingCritDmgPct: 18,
    pairRingDefPiercePct: 8,
    pairRingDmgReductionPct: 8,
    pairRingStartSp: 10,
    pairRingTurnHealPct: 3,
  },
  {
    id: 'pyeonggang_ondal',
    name: '평강 · 온달',
    hanja: '飛燕鐵環',
    storyTag: '고구려 · 성장과 충의의 대장군',
    moodLabel: '철벽 · 불굴의 성벽',
    roleBadge: '수비 · 보호막/관통',
    themeSummary: '매 턴 [보호막] 전개·최대 병력·방어력·피해 경감·기절 저항과 방어 관통에 특화된 불굴 철벽 연혼입니다.',
    accentColor: '#F59E0B',
    heroAId: PYEONGGANG_HERO_ID,
    heroBId: ONDAL_HERO_ID,
    heroASummary: '왕실 지휘 · 화(火) 책사 · 아군 공격·기력 증폭 & 치유',
    heroBSummary: '고구려 극병 · 토(土) 극병 · 철벽 방어 & 불굴 파갑 반격',
    ringA: {
      templateId: 'rng_destiny_pyeonggang_gold',
      pairId: 'pyeonggang_ondal',
      ownerHeroId: PYEONGGANG_HERO_ID,
      name: '황금비연환',
      hanja: '黃金飛燕環',
      forgeGold: 1150,
      forgeIron: 28,
      forgeStones: 11,
      baseOwnerBonusSummary: '미착용 보유 시에도 평강공주 책략 +3% · 방어 +3%',
      baseOwnerAtkPct: 1,
      baseOwnerMagPct: 3,
      baseOwnerHpPct: 3,
      baseOwnerDefPct: 3,
      baseOwnerCritRate: 1,
    },
    ringB: {
      templateId: 'rng_destiny_ondal_iron',
      pairId: 'pyeonggang_ondal',
      ownerHeroId: ONDAL_HERO_ID,
      name: '대장군철환',
      hanja: '大將軍鐵環',
      forgeGold: 1150,
      forgeIron: 28,
      forgeStones: 11,
      baseOwnerBonusSummary: '미착용 보유 시에도 온달장군 공격 +3% · 최대 병력 +4%',
      baseOwnerAtkPct: 3,
      baseOwnerMagPct: 0,
      baseOwnerHpPct: 4,
      baseOwnerDefPct: 2,
      baseOwnerCritRate: 1,
    },
    pairRingTitle: '쌍환 공명 · 고구려 철벽 성벽',
    pairRingSummary: '양장 모두 착용 시 방 +16% · 병력 +18% · 방관 +14% · 피격 감소 12% · 매 턴 보호막 자동 전개',
    pairRingAtkPct: 8,
    pairRingMagPct: 6,
    pairRingHpPct: 18,
    pairRingDefPct: 16,
    pairRingCritRate: 3,
    pairRingCritDmgPct: 10,
    pairRingDefPiercePct: 14,
    pairRingDmgReductionPct: 12,
    pairRingStartSp: 10,
    pairRingTurnHealPct: 2,
    pairRingAutoShield: true,
  },
  {
    id: 'chunhyang_mongryong',
    name: '춘향 · 몽룡',
    hanja: '丹心金環',
    storyTag: '조선 · 일편단심과 암행어사 재회',
    moodLabel: '심판 · 정화와 치명',
    roleBadge: '치명 · 정화/기력순환',
    themeSummary: '압도적 치명타·스킬 피해·속도·기력(SP) 순환과 조기 자동 정화(Lv.4), 고계수 추격에 특화된 심판 연혼입니다.',
    accentColor: '#34D399',
    heroAId: CHUNHYANG_HERO_ID,
    heroBId: MONGRYONG_HERO_ID,
    heroASummary: '열녀 정절 · 목(木) 책사 · 아군 치유·정화 & 상태 저항',
    heroBSummary: '암행어사 출두 · 금(金) 궁병 · 원거리 치명 심판 & [사기 저하]',
    ringA: {
      templateId: 'rng_destiny_chunhyang_jade',
      pairId: 'chunhyang_mongryong',
      ownerHeroId: CHUNHYANG_HERO_ID,
      name: '일편단심 옥지환',
      hanja: '一片丹心玉指環',
      forgeGold: 1150,
      forgeIron: 24,
      forgeStones: 11,
      baseOwnerBonusSummary: '미착용 보유 시에도 성춘향 책략 +3% · 최대 병력 +4%',
      baseOwnerAtkPct: 0,
      baseOwnerMagPct: 3,
      baseOwnerHpPct: 4,
      baseOwnerDefPct: 2,
      baseOwnerCritRate: 1,
    },
    ringB: {
      templateId: 'rng_destiny_mongryong_gold',
      pairId: 'chunhyang_mongryong',
      ownerHeroId: MONGRYONG_HERO_ID,
      name: '암행마패 금환',
      hanja: '暗行馬牌金環',
      forgeGold: 1150,
      forgeIron: 24,
      forgeStones: 11,
      baseOwnerBonusSummary: '미착용 보유 시에도 이몽룡 공격 +3% · 치명 +2%',
      baseOwnerAtkPct: 3,
      baseOwnerMagPct: 1,
      baseOwnerHpPct: 2,
      baseOwnerDefPct: 1,
      baseOwnerCritRate: 2,
    },
    pairRingTitle: '쌍환 공명 · 백년해로 어사출두',
    pairRingSummary: '양장 모두 착용 시 공·책 +8% · 치명 +12% · 치명 피해 +28% · 개전 SP +18 · 매 턴 SP/HP 순환',
    pairRingAtkPct: 8,
    pairRingMagPct: 8,
    pairRingHpPct: 8,
    pairRingDefPct: 6,
    pairRingCritRate: 12,
    pairRingCritDmgPct: 28,
    pairRingDefPiercePct: 10,
    pairRingDmgReductionPct: 5,
    pairRingStartSp: 18,
    pairRingTurnHealPct: 4,
  },
  {
    id: 'lubu_diaochan',
    name: '여포 · 초선',
    hanja: '方天連環',
    storyTag: '한말 · 천하무쌍과 경국의 연환',
    moodLabel: '폭주 · 흡혈과 제압',
    roleBadge: '폭딜 · 흡혈/적약화',
    themeSummary: '극한의 물리 공격력·방어 관통·공격 흡혈과 조기 개전 적 전체 약화(Lv.3)에 특화된 패왕 폭주 연혼입니다.',
    accentColor: '#EF4444',
    heroAId: LUBU_DESTINY_HERO_ID,
    heroBId: DIAOCHAN_DESTINY_HERO_ID,
    heroASummary: '천하무쌍 · 화(火) 방천화극 · 광역 치명 돌파 & 흡혈 폭주',
    heroBSummary: '절세연환 · 수(水) 책사 · 적 진형 교란 & 개전 기력 지원',
    ringA: {
      templateId: 'rng_destiny_lubu_dragon',
      pairId: 'lubu_diaochan',
      ownerHeroId: LUBU_DESTINY_HERO_ID,
      name: '방천용환',
      hanja: '方天龍環',
      forgeGold: 1200,
      forgeIron: 30,
      forgeStones: 12,
      baseOwnerBonusSummary: '미착용 보유 시에도 여포 공격 +4% · 치명 +2%',
      baseOwnerAtkPct: 4,
      baseOwnerMagPct: 0,
      baseOwnerHpPct: 2,
      baseOwnerDefPct: 1,
      baseOwnerCritRate: 2,
    },
    ringB: {
      templateId: 'rng_destiny_diaochan_phoenix',
      pairId: 'lubu_diaochan',
      ownerHeroId: DIAOCHAN_DESTINY_HERO_ID,
      name: '연환봉환',
      hanja: '連環鳳環',
      forgeGold: 1200,
      forgeIron: 26,
      forgeStones: 12,
      baseOwnerBonusSummary: '미착용 보유 시에도 초선 책략 +3% · 치명 +2%',
      baseOwnerAtkPct: 1,
      baseOwnerMagPct: 3,
      baseOwnerHpPct: 2,
      baseOwnerDefPct: 1,
      baseOwnerCritRate: 2,
    },
    pairRingTitle: '쌍환 공명 · 방천연환 패왕무쌍',
    pairRingSummary: '양장 모두 착용 시 공 +15% · 방관 +16% · 치명 +10% · 치피 +24% · 공격 시 흡혈 +6%',
    pairRingAtkPct: 15,
    pairRingMagPct: 8,
    pairRingHpPct: 8,
    pairRingDefPct: 4,
    pairRingCritRate: 10,
    pairRingCritDmgPct: 24,
    pairRingDefPiercePct: 16,
    pairRingDmgReductionPct: 4,
    pairRingStartSp: 14,
    pairRingTurnHealPct: 0,
    pairRingLifestealPct: 6,
  },
] as const;

export const DESTINY_SOUL_RINGS: readonly DestinySoulRingSpec[] = DESTINY_SOUL_PAIRS.flatMap(
  (p) => [p.ringA, p.ringB]
);

export const DESTINY_SOUL_RING_BY_TEMPLATE_ID: Record<string, DestinySoulRingSpec> =
  Object.fromEntries(DESTINY_SOUL_RINGS.map((r) => [r.templateId, r]));

export const DESTINY_SOUL_HERO_IDS = DESTINY_SOUL_PAIRS.flatMap(
  (p) => [p.heroAId, p.heroBId]
);

export function getDestinySoulPairById(pairId: DestinySoulPairId): DestinySoulPairDef {
  return DESTINY_SOUL_PAIRS.find((p) => p.id === pairId) ?? DESTINY_SOUL_PAIRS[0];
}

export function getDestinySoulPairByHeroId(heroId?: string | null): DestinySoulPairDef | undefined {
  if (!heroId) return undefined;
  return DESTINY_SOUL_PAIRS.find((p) => p.heroAId === heroId || p.heroBId === heroId);
}

export const DESTINY_SOUL_SYSTEM_NAME = '동심연혼(同心緣魂)';
export const DESTINY_SOUL_SYSTEM_SUBTITLE = '네 쌍의 차별화된 인연과 쌍환 가락지의 공명';
export const DESTINY_SOUL_MAX_LEVEL = 10;
export const DESTINY_SOUL_MIN_HERO_LEVEL = 15;
export const DESTINY_SOUL_MIN_PROMOTION_TIER = 1; // C등급 이상
export const DESTINY_SOUL_MIN_BOND_AFFINITY = 30; // 또는 두 장수 간 인연도 30 이상

export function isDestinySoulHero(heroId?: string | null): boolean {
  return Boolean(getDestinySoulPairByHeroId(heroId));
}

export interface DestinySoulTierDef {
  level: number;
  hanja: string;
  title: string;
  tagline: string;
  accentColor: string;
  atkPct: number;
  magPct: number;
  hpPct: number;
  defPct: number;
  critRate: number;
  critDmgPct: number;
  defPiercePct: number;
  dmgReductionPct: number;
  spdBonus: number;
  startSp: number;
  stunResistPct: number;
  skillDmgPct: number;
  turnHealPct: number;
  turnSpGain: number;
  armyOpeningBuff: boolean;
  armyOpeningSp: number;
  enemyOpeningDebuff: boolean;
  autoCleansePerTurn: boolean;
  lethalSavePct: number;
  moonlightChasePct: number;
  armyTurnHealPct: number;
  autoShieldPerTurn?: boolean;
  lifestealPct?: number;
  featureSummary: string;
}

export const DESTINY_SOUL_LEVELS: readonly DestinySoulTierDef[] = [
  {
    level: 1,
    hanja: '初緣',
    title: '초연 · 붉은 실의 결속',
    tagline: '두 영혼이 같은 전장에 서는 순간 공명이 시작됩니다.',
    accentColor: '#F472B6',
    atkPct: 8,
    magPct: 8,
    hpPct: 10,
    defPct: 6,
    critRate: 4,
    critDmgPct: 0,
    defPiercePct: 0,
    dmgReductionPct: 4,
    spdBonus: 0,
    startSp: 6,
    stunResistPct: 0,
    skillDmgPct: 0,
    turnHealPct: 0,
    turnSpGain: 0,
    armyOpeningBuff: false,
    armyOpeningSp: 0,
    enemyOpeningDebuff: false,
    autoCleansePerTurn: false,
    lethalSavePct: 0,
    moonlightChasePct: 0,
    armyTurnHealPct: 0,
    featureSummary: '쌍장 공·책 +8% · 최대 병력 +10% · 개전 기력 +6',
  },
  {
    level: 2,
    hanja: '心音',
    title: '심음 · 공명의 메아리',
    tagline: '멀리 떨어져 있어도 서로의 부름이 상처를 어루만집니다.',
    accentColor: '#F472B6',
    atkPct: 10,
    magPct: 10,
    hpPct: 13,
    defPct: 8,
    critRate: 5,
    critDmgPct: 6,
    defPiercePct: 0,
    dmgReductionPct: 6,
    spdBonus: 0,
    startSp: 8,
    stunResistPct: 0,
    skillDmgPct: 4,
    turnHealPct: 4,
    turnSpGain: 6,
    armyOpeningBuff: false,
    armyOpeningSp: 0,
    enemyOpeningDebuff: false,
    autoCleansePerTurn: false,
    lethalSavePct: 0,
    moonlightChasePct: 0,
    armyTurnHealPct: 0,
    featureSummary: '[해금] 매 턴 쌍장 병력 4% 회복 & SP +6',
  },
  {
    level: 3,
    hanja: '同心',
    title: '동심 · 쌍환의 서약',
    tagline: '맞춘 반지가 울리며 서로의 피해를 흡수합니다.',
    accentColor: '#EC4899',
    atkPct: 12,
    magPct: 12,
    hpPct: 16,
    defPct: 10,
    critRate: 7,
    critDmgPct: 10,
    defPiercePct: 4,
    dmgReductionPct: 10,
    spdBonus: 1,
    startSp: 10,
    stunResistPct: 10,
    skillDmgPct: 8,
    turnHealPct: 5,
    turnSpGain: 6,
    armyOpeningBuff: false,
    armyOpeningSp: 0,
    enemyOpeningDebuff: false,
    autoCleansePerTurn: false,
    lethalSavePct: 0,
    moonlightChasePct: 0,
    armyTurnHealPct: 0,
    featureSummary: '[해금] 피해 감소 10% · 속도 +1 · 치명 +7%',
  },
  {
    level: 4,
    hanja: '飛躍',
    title: '비약 · 인연의 칼날',
    tagline: '서로를 향한 결의가 적의 두꺼운 방패를 꿰뚫습니다.',
    accentColor: '#EC4899',
    atkPct: 15,
    magPct: 14,
    hpPct: 18,
    defPct: 12,
    critRate: 9,
    critDmgPct: 14,
    defPiercePct: 10,
    dmgReductionPct: 12,
    spdBonus: 1,
    startSp: 12,
    stunResistPct: 15,
    skillDmgPct: 12,
    turnHealPct: 5,
    turnSpGain: 8,
    armyOpeningBuff: false,
    armyOpeningSp: 0,
    enemyOpeningDebuff: false,
    autoCleansePerTurn: false,
    lethalSavePct: 0,
    moonlightChasePct: 0,
    armyTurnHealPct: 0,
    featureSummary: '[해금] 방어 관통 +10% · SP 매 턴 +8 · 스킬 피해 +12%',
  },
  {
    level: 5,
    hanja: '雙星',
    title: '쌍성 · 전군의 가호',
    tagline: '두 별의 파동이 아군 전체를 감싸 개전 사기를 끌어올립니다.',
    accentColor: '#DB2777',
    atkPct: 17,
    magPct: 17,
    hpPct: 22,
    defPct: 15,
    critRate: 11,
    critDmgPct: 18,
    defPiercePct: 12,
    dmgReductionPct: 14,
    spdBonus: 2,
    startSp: 16,
    stunResistPct: 25,
    skillDmgPct: 15,
    turnHealPct: 6,
    turnSpGain: 8,
    armyOpeningBuff: true,
    armyOpeningSp: 0,
    enemyOpeningDebuff: false,
    autoCleansePerTurn: false,
    lethalSavePct: 0,
    moonlightChasePct: 0,
    armyTurnHealPct: 0,
    featureSummary: '[해금] 개전 시 아군 전체 2턴 공·방 상승 가호 · 저항 +25%',
  },
  {
    level: 6,
    hanja: '月光',
    title: '월광 · 달빛 아래의 맹세',
    tagline: '치명타 피해가 크게 상승하고 공명 일격을 준비합니다.',
    accentColor: '#E11D48',
    atkPct: 19,
    magPct: 19,
    hpPct: 25,
    defPct: 17,
    critRate: 13,
    critDmgPct: 24,
    defPiercePct: 15,
    dmgReductionPct: 15,
    spdBonus: 2,
    startSp: 18,
    stunResistPct: 28,
    skillDmgPct: 18,
    turnHealPct: 6,
    turnSpGain: 10,
    armyOpeningBuff: true,
    armyOpeningSp: 0,
    enemyOpeningDebuff: false,
    autoCleansePerTurn: false,
    lethalSavePct: 0,
    moonlightChasePct: 20,
    armyTurnHealPct: 0,
    featureSummary: '[해금] 치명 피해 +24% · 공명 추격 계수 +20%',
  },
  {
    level: 7,
    hanja: '呼應',
    title: '호응 · 죽음을 넘는 호위',
    tagline: '한 사람이 쓰러질 위기에 처하면 상대의 혼이 생명을 붙듭니다.',
    accentColor: '#E11D48',
    atkPct: 21,
    magPct: 21,
    hpPct: 28,
    defPct: 19,
    critRate: 14,
    critDmgPct: 28,
    defPiercePct: 17,
    dmgReductionPct: 17,
    spdBonus: 2,
    startSp: 20,
    stunResistPct: 32,
    skillDmgPct: 20,
    turnHealPct: 7,
    turnSpGain: 10,
    armyOpeningBuff: true,
    armyOpeningSp: 0,
    enemyOpeningDebuff: false,
    autoCleansePerTurn: false,
    lethalSavePct: 25,
    moonlightChasePct: 26,
    armyTurnHealPct: 0,
    featureSummary: '[해금] 전투당 1회 치명상 불사 (HP 25% 복구 + 보호막)',
  },
  {
    level: 8,
    hanja: '天命',
    title: '천명 · 설화의 성광',
    tagline: '맑은 인연의 기운이 매 턴 어둠과 약화 효과를 씻어냅니다.',
    accentColor: '#F59E0B',
    atkPct: 23,
    magPct: 23,
    hpPct: 30,
    defPct: 21,
    critRate: 16,
    critDmgPct: 32,
    defPiercePct: 20,
    dmgReductionPct: 18,
    spdBonus: 3,
    startSp: 22,
    stunResistPct: 36,
    skillDmgPct: 24,
    turnHealPct: 8,
    turnSpGain: 12,
    armyOpeningBuff: true,
    armyOpeningSp: 0,
    enemyOpeningDebuff: false,
    autoCleansePerTurn: true,
    lethalSavePct: 30,
    moonlightChasePct: 32,
    armyTurnHealPct: 0,
    featureSummary: '[해금] 매 턴 약화 효과 1개 자동 정화 · 회복량 8% 상향',
  },
  {
    level: 9,
    hanja: '極華',
    title: '극화 · 영원한 진군',
    tagline: '전투 개시와 동시에 적진에 진혼의 파동을 퍼뜨립니다.',
    accentColor: '#F59E0B',
    atkPct: 25,
    magPct: 25,
    hpPct: 34,
    defPct: 23,
    critRate: 18,
    critDmgPct: 36,
    defPiercePct: 22,
    dmgReductionPct: 19,
    spdBonus: 3,
    startSp: 26,
    stunResistPct: 40,
    skillDmgPct: 27,
    turnHealPct: 9,
    turnSpGain: 14,
    armyOpeningBuff: true,
    armyOpeningSp: 16,
    enemyOpeningDebuff: true,
    autoCleansePerTurn: true,
    lethalSavePct: 35,
    moonlightChasePct: 40,
    armyTurnHealPct: 0,
    featureSummary: '[해금] 개전 아군 전체 SP +16 & 적 전체 2턴 방어 저하',
  },
  {
    level: 10,
    hanja: '合一',
    title: '영혼합일 · 천년연혼(千年緣魂)',
    tagline: '설화를 초월한 궁극의 인연. 두 영혼이 하나로 완성됩니다.',
    accentColor: '#FBBF24',
    atkPct: 28,
    magPct: 28,
    hpPct: 40,
    defPct: 26,
    critRate: 20,
    critDmgPct: 44,
    defPiercePct: 26,
    dmgReductionPct: 22,
    spdBonus: 4,
    startSp: 30,
    stunResistPct: 48,
    skillDmgPct: 32,
    turnHealPct: 10,
    turnSpGain: 16,
    armyOpeningBuff: true,
    armyOpeningSp: 20,
    enemyOpeningDebuff: true,
    autoCleansePerTurn: true,
    lethalSavePct: 40,
    moonlightChasePct: 50,
    armyTurnHealPct: 3,
    featureSummary: '[궁극] 불사 40% · 매 턴 아군 전체 3% 치유 · 올스탯 극대화',
  },
];

// === Pair 2: 평강 · 온달 전용 Lv.1~10 (철벽성벽 · 보호막 · 방어 관통 · 불굴 특화) ===
export const PYEONGGANG_ONDAL_LEVELS: readonly DestinySoulTierDef[] = DESTINY_SOUL_LEVELS.map((base, idx) => {
  const lv = idx + 1;
  const titles = [
    '초벽 · 철환의 맹세',
    '수호 · 강철의 방패',
    '철벽 · 흔들림 없는 진',
    '파갑 · 공주의 지략',
    '성벽 · 전군 수호진',
    '불굴 · 꺾이지 않는 극',
    '금성 · 죽음을 막는 철벽',
    '진압 · 대장군의 위압',
    '태산 · 철갑의 진군',
    '불멸성벽 · 고구려 대장군',
  ];
  const taglines = [
    '두터운 방어와 병력으로 전열의 기둥을 세웁니다.',
    '매 턴 자동으로 보호막을 둘러 아군을 지켜냅니다.',
    '높은 피해 경감과 기절 저항으로 붕괴를 막습니다.',
    '두터운 방어 위에서 적 갑주를 꿰뚫는 파갑력을 얻습니다.',
    '개전과 동시에 아군 전체를 방어 상승과 보호막으로 감쌉니다.',
    '방어·병력이 한계치를 넘으며 파갑 위력이 상승합니다.',
    '치명상 순간 HP 45%와 철벽 보호막으로 되살아납니다.',
    '강인한 저항력으로 대부분의 상태이상을 튕겨냅니다.',
    '전투 개시와 함께 아군 전체의 지구력과 SP를 끌어올립니다.',
    '어떠한 대군도 뚫지 못하는 고구려 불멸의 성벽입니다.',
  ];
  return {
    ...base,
    title: titles[idx],
    tagline: taglines[idx],
    accentColor: lv >= 8 ? '#FBBF24' : '#F59E0B',
    atkPct: 6 + lv * 2,
    magPct: 4 + lv * 2,
    hpPct: 14 + lv * 4,
    defPct: 12 + lv * 3,
    critRate: Math.max(2, lv),
    critDmgPct: lv * 2,
    defPiercePct: 6 + lv * 2,
    dmgReductionPct: 8 + lv * 2,
    spdBonus: lv >= 7 ? 2 : lv >= 4 ? 1 : 0,
    startSp: 4 + lv * 2,
    stunResistPct: 12 + lv * 5,
    skillDmgPct: lv * 2,
    turnHealPct: lv >= 2 ? 2 + Math.floor(lv / 4) : 0,
    turnSpGain: lv >= 3 ? 4 + Math.floor(lv / 3) : 0,
    armyOpeningBuff: lv >= 5,
    armyOpeningSp: lv >= 9 ? 14 : 0,
    enemyOpeningDebuff: false,
    autoCleansePerTurn: false,
    lethalSavePct: lv >= 7 ? 35 + (lv - 7) * 4 : 0,
    moonlightChasePct: 0,
    armyTurnHealPct: lv >= 10 ? 2 : 0,
    autoShieldPerTurn: lv >= 2,
    lifestealPct: 0,
    featureSummary:
      lv === 1
        ? `방어 +${12 + lv * 3}% · 최대 병력 +${14 + lv * 4}% · 피해 감소 -${8 + lv * 2}%`
        : lv === 2
        ? `[해금] 매 턴 [보호막] 자동 전개 · 방어 +${12 + lv * 3}%`
        : lv === 5
        ? `[해금] 개전 아군 전체 방어↑·[보호막] 가호 · 저항 +${12 + lv * 5}%`
        : lv === 7
        ? `[해금] 불굴 불사 (HP ${35 + (lv - 7) * 4}% 복구 + 보호막)`
        : lv === 10
        ? `[궁극] 불멸성벽 · 병력 +54% · 방어 +42% · 피격 -28% · 불사 47%`
        : `방어 +${12 + lv * 3}% · 방관 +${6 + lv * 2}% · 피격 -${8 + lv * 2}% · 저항 +${12 + lv * 5}%`,
  };
});

// === Pair 3: 춘향 · 몽룡 전용 Lv.1~10 (치명심판 · 속도 · 기력순환 · 조기 정화 특화) ===
export const CHUNHYANG_MONGRYONG_LEVELS: readonly DestinySoulTierDef[] = DESTINY_SOUL_LEVELS.map((base, idx) => {
  const lv = idx + 1;
  const titles = [
    '단심 · 옥지환의 약속',
    '청명 · 어사의 기력',
    '질풍 · 화살보다 빠르게',
    '정결 · 조기 정화의 빛',
    '출두 · 전군 기력 폭주',
    '심판 · 연환 추격의 시',
    '절개 · 꺾이지 않는 치명',
    '청렴 · 천하를 가르는 심판',
    '해로 · 적진을 꺾는 위명',
    '백년해로 · 천명심판',
  ];
  const taglines = [
    '높은 치명타 확률과 기민한 판단으로 급소를 노립니다.',
    '매 턴 기력이 빠르게 회복되어 스킬 회전이 폭발합니다.',
    '압도적인 속도와 스킬 위력으로 선제 타격을 장악합니다.',
    '일편단심의 정결한 기운이 매 턴 해로운 효과를 씻어냅니다.',
    '개전과 동시에 아군 전체에 막대한 기력(SP)을 전파합니다.',
    '공격마다 심판의 연환 추격이 폭발적으로 터져 나옵니다.',
    '극한의 치명 피해로 적장의 방비를 한 번에 꿰뚫습니다.',
    '기력 순환과 자동 정화가 절정에 달해 빈틈이 없습니다.',
    '어사출두의 위명으로 개전 즉시 적 전체의 사기와 방어를 꺾습니다.',
    '치명타·속도·정화·기력 순환이 하나로 완성된 해피엔딩 경지입니다.',
  ];
  return {
    ...base,
    title: titles[idx],
    tagline: taglines[idx],
    accentColor: lv >= 8 ? '#6EE7B7' : '#34D399',
    atkPct: 6 + lv * 2,
    magPct: 6 + lv * 2,
    hpPct: 6 + lv * 2,
    defPct: 4 + lv,
    critRate: 6 + lv * 3,
    critDmgPct: 12 + lv * 6,
    defPiercePct: 4 + lv,
    dmgReductionPct: 2 + lv,
    spdBonus: Math.min(6, Math.ceil(lv * 0.6)),
    startSp: 10 + lv * 3,
    stunResistPct: 10 + lv * 3,
    skillDmgPct: 6 + lv * 4,
    turnHealPct: lv >= 2 ? 2 + Math.floor(lv / 2) : 0,
    turnSpGain: lv >= 2 ? 6 + lv : 0,
    armyOpeningBuff: lv >= 5,
    armyOpeningSp: lv >= 5 ? 12 + lv * 2 : 0,
    enemyOpeningDebuff: lv >= 9,
    autoCleansePerTurn: lv >= 4,
    lethalSavePct: 0,
    moonlightChasePct: lv >= 6 ? 25 + (lv - 6) * 10 : 0,
    armyTurnHealPct: lv >= 10 ? 4 : 0,
    autoShieldPerTurn: false,
    lifestealPct: 0,
    featureSummary:
      lv === 1
        ? `치명 +${6 + lv * 3}% · 치피 +${12 + lv * 6}% · 속도 +1 · 개전 SP +${10 + lv * 3}`
        : lv === 2
        ? `[해금] 매 턴 SP +${6 + lv} · 스킬 피해 +${6 + lv * 4}%`
        : lv === 4
        ? `[해금] 조기 자동 정화(매 턴 약화 1개 해제) · 속도 +${Math.min(6, Math.ceil(lv * 0.6))}`
        : lv === 5
        ? `[해금] 개전 아군 전체 SP +${12 + lv * 2} & 치명 가호`
        : lv === 6
        ? `[해금] 심판 연환 추격 +${25 + (lv - 6) * 10}%`
        : lv === 9
        ? `[해금] 개전 적 전체 사기·방어 저하 + 치피 +${12 + lv * 6}%`
        : lv === 10
        ? `[궁극] 치명 +36% · 치피 +72% · 속도 +6 · 매 턴 아군 4% 치유`
        : `치명 +${6 + lv * 3}% · 치피 +${12 + lv * 6}% · 추격 ${lv >= 6 ? 25 + (lv - 6) * 10 : 0}%`,
  };
});

// === Pair 4: 여포 · 초선 전용 Lv.1~10 (방천연환 · 무쌍폭주 · 흡혈 · 조기 적약화 특화) ===
export const LUBU_DIAOCHAN_LEVELS: readonly DestinySoulTierDef[] = DESTINY_SOUL_LEVELS.map((base, idx) => {
  const lv = idx + 1;
  const titles = [
    '연환 · 쌍룡의 첫 울림',
    '혈투 · 방천의 흡혈기',
    '위압 · 적진을 꺾는 기세',
    '파천 · 무쌍의 관통창',
    '패왕 · 전군 돌격령',
    '광란 · 끊이지 않는 추격',
    '살기 · 방어 무시의 극',
    '천하 · 압도적 무위',
    '군림 · 패왕의 쌍환',
    '천하무쌍 · 방천연환 극의',
  ];
  const taglines = [
    '물리 공격력과 방어 관통력이 전투 첫 순간부터 폭발합니다.',
    '적의 피를 빨아들이는 흡혈의 기세로 전선을 쓸어버립니다.',
    '개전과 동시에 적 전체의 투지와 방어를 꺾어 압도합니다.',
    '적의 중갑마저 종잇장처럼 찢는 방천화극의 관통력입니다.',
    '두 영웅의 기세가 아군 전체에 공격 상승과 기력을 불어넣습니다.',
    '적진을 휩쓸 때마다 연환의 추격타가 쏟아집니다.',
    '흡혈과 치명 피해가 극대화되어 멈출 수 없는 괴물이 됩니다.',
    '방어보다 압도적 화력으로 적을 단숨에 궤멸시킵니다.',
    '전장을 지배하는 패왕과 경국지색의 완벽한 호흡입니다.',
    '천하에 맞설 자 없는 궁극의 폭주 연환을 완성합니다.',
  ];
  return {
    ...base,
    title: titles[idx],
    tagline: taglines[idx],
    accentColor: lv >= 8 ? '#FCA5A5' : '#EF4444',
    atkPct: 12 + lv * 3,
    magPct: 4 + lv * 2,
    hpPct: 6 + lv * 2,
    defPct: 2 + Math.floor(lv * 0.8),
    critRate: 6 + lv * 2,
    critDmgPct: 10 + lv * 5,
    defPiercePct: 8 + lv * 3,
    dmgReductionPct: 2 + Math.floor(lv * 0.6),
    spdBonus: lv >= 6 ? 3 : lv >= 3 ? 2 : 1,
    startSp: 8 + lv * 2,
    stunResistPct: 6 + lv * 2,
    skillDmgPct: 8 + lv * 3,
    turnHealPct: 0,
    turnSpGain: lv >= 4 ? 4 + Math.floor(lv / 2) : 0,
    armyOpeningBuff: lv >= 5,
    armyOpeningSp: lv >= 5 ? 10 + lv : 0,
    enemyOpeningDebuff: lv >= 3,
    autoCleansePerTurn: false,
    lethalSavePct: 0,
    moonlightChasePct: lv >= 6 ? 30 + (lv - 6) * 8 : 0,
    armyTurnHealPct: 0,
    autoShieldPerTurn: false,
    lifestealPct: lv >= 2 ? 4 + Math.floor(lv * 1.4) : 0,
    featureSummary:
      lv === 1
        ? `공격 +${12 + lv * 3}% · 방관 +${8 + lv * 3}% · 치명 +${6 + lv * 2}%`
        : lv === 2
        ? `[해금] 공격 흡혈 +${4 + Math.floor(lv * 1.4)}% · 공격 +${12 + lv * 3}%`
        : lv === 3
        ? `[해금] 조기 개전 적 전체 사기·방어 저하 · 속도 +2`
        : lv === 5
        ? `[해금] 개전 아군 전체 공격↑ & SP +${10 + lv}`
        : lv === 6
        ? `[해금] 무쌍 연환 추격 +${30 + (lv - 6) * 8}% · 흡혈 +${4 + Math.floor(lv * 1.4)}%`
        : lv === 10
        ? `[궁극] 공격 +42% · 방관 +38% · 치피 +60% · 흡혈 +18%`
        : `공격 +${12 + lv * 3}% · 방관 +${8 + lv * 3}% · 흡혈 +${lv >= 2 ? 4 + Math.floor(lv * 1.4) : 0}%`,
  };
});

export function getDestinySoulLadderForPair(pairId?: DestinySoulPairId): readonly DestinySoulTierDef[] {
  if (pairId === 'pyeonggang_ondal') return PYEONGGANG_ONDAL_LEVELS;
  if (pairId === 'chunhyang_mongryong') return CHUNHYANG_MONGRYONG_LEVELS;
  if (pairId === 'lubu_diaochan') return LUBU_DIAOCHAN_LEVELS;
  return DESTINY_SOUL_LEVELS;
}

export function normalizeDestinySoulState(raw?: Partial<DestinySoulState> | null): DestinySoulState {
  const safeLv =
    typeof raw?.level === 'number' && Number.isFinite(raw.level)
      ? Math.max(1, Math.min(DESTINY_SOUL_MAX_LEVEL, Math.floor(raw.level)))
      : 1;
  const validRingIds = new Set(DESTINY_SOUL_RINGS.map((r) => r.templateId));
  const forgedRingIds = Array.isArray(raw?.forgedRingIds)
    ? Array.from(new Set(raw.forgedRingIds.filter((id) => validRingIds.has(id))))
    : [];
  return {
    level: safeLv,
    unlocked: Boolean(raw?.unlocked),
    upgradesCount: Math.max(0, Math.floor(raw?.upgradesCount ?? 0)),
    lastUpgradedDay: typeof raw?.lastUpgradedDay === 'number' ? raw.lastUpgradedDay : undefined,
    forgedRingIds,
  };
}

export function getDestinySoulTierDef(level: number, pairId?: DestinySoulPairId): DestinySoulTierDef {
  const safe = Math.max(1, Math.min(DESTINY_SOUL_MAX_LEVEL, Math.floor(level || 1)));
  return getDestinySoulLadderForPair(pairId)[safe - 1];
}

export interface DestinySoulUpgradeCost {
  nextLevel: number;
  goldCost: number;
  sealCost: number;
  shardCost: number;
}

export function getDestinySoulUpgradeCost(currentLevel: number): DestinySoulUpgradeCost | null {
  const safe = Math.max(1, Math.floor(currentLevel || 1));
  if (safe >= DESTINY_SOUL_MAX_LEVEL) return null;
  const nextLevel = safe + 1;
  return {
    nextLevel,
    goldCost: 350 + safe * 280,
    sealCost: Math.max(2, safe + 1),
    shardCost: safe >= 5 ? safe - 3 : 0,
  };
}

export function isHeroWearingRingTemplate(
  hero: HeroInstance | undefined,
  inventory: readonly InventoryItem[] | undefined,
  templateId: string
): boolean {
  const ringInstId = hero?.equippedItems?.RING;
  if (!ringInstId || !inventory?.length) return false;
  const eqItem = inventory.find((it) => it.instanceId === ringInstId);
  return eqItem?.templateId === templateId;
}

export function isRingTemplateOwned(
  inventory: readonly InventoryItem[] | undefined,
  soulState: Partial<DestinySoulState> | null | undefined,
  templateId: string
): boolean {
  if (inventory?.some((it) => it.templateId === templateId)) return true;
  if (soulState?.forgedRingIds?.includes(templateId)) return true;
  return false;
}

export interface DestinySoulConditionCheck {
  pairId: DestinySoulPairId;
  hasBothOwned: boolean;
  hasNakrangOwned: boolean;
  hasHodongOwned: boolean;
  hasHeroAOwned: boolean;
  hasHeroBOwned: boolean;
  bothDeployed: boolean;
  nakrangLevelOk: boolean;
  hodongLevelOk: boolean;
  bothLevelOk: boolean;
  nakrangPromoOk: boolean;
  hodongPromoOk: boolean;
  bondAffinityOk: boolean;
  growthGateOk: boolean;
  // 가락지 상태:
  ringAOwned: boolean;
  ringBOwned: boolean;
  ringAWornByA: boolean;
  ringBWornByB: boolean;
  pairRingsActive: boolean; // 반드시 양 장수가 각자 전용 가락지를 동시에 착용해야만 발현!
  isResonanceActive: boolean;
  canUpgradeSoul: boolean;
  nakrangLevel: number;
  hodongLevel: number;
  nakrangPromo: number;
  hodongPromo: number;
  bondAffinity: number;
  minPairHeroLevel: number;
  heroLevelSynergyMult: number;
  heroLevelSynergyBonusPct: number;
  soulLevel: number;
  tierDef: DestinySoulTierDef;
  inactiveReasons: string[];
}

export function evaluateDestinySoulPairStatus(params: {
  pairId: DestinySoulPairId;
  roster: Record<string, HeroInstance>;
  deployedIds?: readonly string[];
  bonds?: Record<string, BondState>;
  soulState?: Partial<DestinySoulState> | null;
  inventory?: readonly InventoryItem[];
}): DestinySoulConditionCheck {
  const { pairId, roster, deployedIds = [], bonds = {}, soulState, inventory = [] } = params;
  const pairDef = getDestinySoulPairById(pairId);
  const normalized = normalizeDestinySoulState(soulState);
  const tierDef = getDestinySoulTierDef(normalized.level, pairId);

  const heroA = roster[pairDef.heroAId];
  const heroB = roster[pairDef.heroBId];
  const hasHeroAOwned = Boolean(heroA);
  const hasHeroBOwned = Boolean(heroB);
  const hasBothOwned = hasHeroAOwned && hasHeroBOwned;

  const deployedSet = new Set(deployedIds);
  const bothDeployed =
    hasBothOwned && deployedSet.has(pairDef.heroAId) && deployedSet.has(pairDef.heroBId);

  const lvA = heroA?.level ?? 0;
  const lvB = heroB?.level ?? 0;
  const lvAOk = lvA >= DESTINY_SOUL_MIN_HERO_LEVEL;
  const lvBOk = lvB >= DESTINY_SOUL_MIN_HERO_LEVEL;
  const bothLevelOk = hasBothOwned && lvAOk && lvBOk;

  const promoA = heroA?.promotionTier ?? 0;
  const promoB = heroB?.promotionTier ?? 0;
  const promoAOk = promoA >= DESTINY_SOUL_MIN_PROMOTION_TIER;
  const promoBOk = promoB >= DESTINY_SOUL_MIN_PROMOTION_TIER;

  const pairKey = makePairKey(pairDef.heroAId, pairDef.heroBId);
  const bondAffinity = bonds[pairKey]?.affinity ?? 0;
  const bondAffinityOk = bondAffinity >= DESTINY_SOUL_MIN_BOND_AFFINITY;
  const growthGateOk = (promoAOk && promoBOk) || bondAffinityOk;

  const ringAOwned = isRingTemplateOwned(inventory, normalized, pairDef.ringA.templateId);
  const ringBOwned = isRingTemplateOwned(inventory, normalized, pairDef.ringB.templateId);
  const ringAWornByA = isHeroWearingRingTemplate(heroA, inventory, pairDef.ringA.templateId);
  const ringBWornByB = isHeroWearingRingTemplate(heroB, inventory, pairDef.ringB.templateId);
  const pairRingsActive = ringAWornByA && ringBWornByB;

  const minPairHeroLevel = hasBothOwned ? Math.min(lvA, lvB) : 0;
  const heroLevelSynergyBonusPct =
    minPairHeroLevel >= DESTINY_SOUL_MIN_HERO_LEVEL
      ? Math.min(35, Math.round((minPairHeroLevel - DESTINY_SOUL_MIN_HERO_LEVEL) * 0.8))
      : 0;
  const heroLevelSynergyMult = 1 + heroLevelSynergyBonusPct / 100;

  const inactiveReasons: string[] = [];
  if (!hasHeroAOwned) inactiveReasons.push(`${pairDef.name.split(' · ')[0]} 미보유`);
  if (!hasHeroBOwned) inactiveReasons.push(`${pairDef.name.split(' · ')[1]} 미보유`);
  if (hasBothOwned && !bothDeployed) inactiveReasons.push(`${pairDef.name} 동일 전장 동시 출진 필요`);
  if (hasBothOwned && !bothLevelOk) {
    inactiveReasons.push(`양장 레벨 Lv.${DESTINY_SOUL_MIN_HERO_LEVEL}+ 필요 (${lvA} / ${lvB})`);
  }
  if (hasBothOwned && !growthGateOk) {
    inactiveReasons.push(`양장 C등급 승급 또는 인연도 ${DESTINY_SOUL_MIN_BOND_AFFINITY}+ 필요 (현재 인연 ${bondAffinity})`);
  }

  const canUpgradeSoul = hasBothOwned && bothLevelOk && growthGateOk;
  const isResonanceActive = canUpgradeSoul && bothDeployed;

  return {
    pairId,
    hasBothOwned,
    hasNakrangOwned: hasHeroAOwned,
    hasHodongOwned: hasHeroBOwned,
    hasHeroAOwned,
    hasHeroBOwned,
    bothDeployed,
    nakrangLevelOk: lvAOk,
    hodongLevelOk: lvBOk,
    bothLevelOk,
    nakrangPromoOk: promoAOk,
    hodongPromoOk: promoBOk,
    bondAffinityOk,
    growthGateOk,
    ringAOwned,
    ringBOwned,
    ringAWornByA,
    ringBWornByB,
    pairRingsActive,
    isResonanceActive,
    canUpgradeSoul,
    nakrangLevel: lvA,
    hodongLevel: lvB,
    nakrangPromo: promoA,
    hodongPromo: promoB,
    bondAffinity,
    minPairHeroLevel,
    heroLevelSynergyMult,
    heroLevelSynergyBonusPct,
    soulLevel: normalized.level,
    tierDef,
    inactiveReasons,
  };
}

/**
 * 하위 호환 wrapper (기본 낙랑·호동 또는 보유·활성 페어 평가)
 */
export function evaluateDestinySoulStatus(params: {
  roster: Record<string, HeroInstance>;
  deployedIds?: readonly string[];
  bonds?: Record<string, BondState>;
  soulState?: Partial<DestinySoulState> | null;
  inventory?: readonly InventoryItem[];
  pairId?: DestinySoulPairId;
}): DestinySoulConditionCheck {
  if (params.pairId) {
    return evaluateDestinySoulPairStatus({ ...params, pairId: params.pairId });
  }
  return evaluateDestinySoulPairStatus({ ...params, pairId: 'nakrang_hodong' });
}

export function evaluateAllDestinySoulPairs(params: {
  roster: Record<string, HeroInstance>;
  deployedIds?: readonly string[];
  bonds?: Record<string, BondState>;
  soulState?: Partial<DestinySoulState> | null;
  inventory?: readonly InventoryItem[];
}): DestinySoulConditionCheck[] {
  return DESTINY_SOUL_PAIRS.map((p) =>
    evaluateDestinySoulPairStatus({ ...params, pairId: p.id })
  );
}

/**
 * 연혼 전용 반지(가락지) 보너스 계산:
 * 1) 미착용이어도 해당 가락지를 보유·단조했다면 전용 장수에게 소량의 [기본 보유 능력] 발현
 * 2) 양 장수가 각자 전용 가락지를 동시에 착용한 경우에만 [쌍환 공명] 풀 보너스 발현
 */
export function computeDestinySoulRingOwnerPassive(params: {
  heroId: string;
  inventory?: readonly InventoryItem[];
  soulState?: Partial<DestinySoulState> | null;
}): {
  owned: boolean;
  atkPct: number;
  magPct: number;
  hpPct: number;
  defPct: number;
  critRate: number;
} {
  const ring = DESTINY_SOUL_RINGS.find((r) => r.ownerHeroId === params.heroId);
  if (!ring || !isRingTemplateOwned(params.inventory, params.soulState, ring.templateId)) {
    return { owned: false, atkPct: 0, magPct: 0, hpPct: 0, defPct: 0, critRate: 0 };
  }
  return {
    owned: true,
    atkPct: ring.baseOwnerAtkPct,
    magPct: ring.baseOwnerMagPct,
    hpPct: ring.baseOwnerHpPct,
    defPct: ring.baseOwnerDefPct,
    critRate: ring.baseOwnerCritRate,
  };
}

export interface DestinySoulBattleBonus {
  active: boolean;
  pairId?: DestinySoulPairId;
  soulLevel: number;
  title: string;
  hanja: string;
  heroLevelSynergyBonusPct: number;
  pairRingsActive: boolean;
  atkPct: number;
  magPct: number;
  hpPct: number;
  defPct: number;
  critRate: number;
  critDmgPct: number;
  defPiercePct: number;
  dmgReductionPct: number;
  spdBonus: number;
  startSp: number;
  stunResistPct: number;
  skillDmgPct: number;
  turnHealPct: number;
  turnSpGain: number;
  armyOpeningBuff: boolean;
  armyOpeningSp: number;
  enemyOpeningDebuff: boolean;
  autoCleansePerTurn: boolean;
  lethalSavePct: number;
  moonlightChasePct: number;
  armyTurnHealPct: number;
  autoShieldPerTurn: boolean;
  lifestealPct: number;
}

export function computeDestinySoulBattleBonuses(params: {
  status: DestinySoulConditionCheck;
  heroId: string;
}): DestinySoulBattleBonus {
  const { status, heroId } = params;
  const pairDef = getDestinySoulPairById(status.pairId);
  const d = status.tierDef;
  const m = status.heroLevelSynergyMult;
  const belongsToPair = heroId === pairDef.heroAId || heroId === pairDef.heroBId;
  const ringActive = status.pairRingsActive && belongsToPair;

  // 연혼 공명 비활성 시에도, 양 장수가 각자 전용 가락지를 동시 착용했다면 쌍환 가락지 공명은 발현!
  if (!status.isResonanceActive || !belongsToPair) {
    if (ringActive) {
      return {
        active: true,
        pairId: pairDef.id,
        soulLevel: status.soulLevel,
        title: pairDef.pairRingTitle,
        hanja: pairDef.hanja,
        heroLevelSynergyBonusPct: 0,
        pairRingsActive: true,
        atkPct: pairDef.pairRingAtkPct,
        magPct: pairDef.pairRingMagPct,
        hpPct: pairDef.pairRingHpPct,
        defPct: pairDef.pairRingDefPct,
        critRate: pairDef.pairRingCritRate,
        critDmgPct: pairDef.pairRingCritDmgPct,
        defPiercePct: pairDef.pairRingDefPiercePct,
        dmgReductionPct: pairDef.pairRingDmgReductionPct,
        spdBonus: 0,
        startSp: pairDef.pairRingStartSp,
        stunResistPct: 0,
        skillDmgPct: 0,
        turnHealPct: pairDef.pairRingTurnHealPct,
        turnSpGain: 0,
        armyOpeningBuff: false,
        armyOpeningSp: 0,
        enemyOpeningDebuff: false,
        autoCleansePerTurn: false,
        lethalSavePct: 0,
        moonlightChasePct: 0,
        armyTurnHealPct: 0,
        autoShieldPerTurn: Boolean(pairDef.pairRingAutoShield),
        lifestealPct: pairDef.pairRingLifestealPct ?? 0,
      };
    }
    return {
      active: false,
      pairId: pairDef.id,
      soulLevel: status.soulLevel,
      title: d.title,
      hanja: d.hanja,
      heroLevelSynergyBonusPct: status.heroLevelSynergyBonusPct,
      pairRingsActive: false,
      atkPct: 0,
      magPct: 0,
      hpPct: 0,
      defPct: 0,
      critRate: 0,
      critDmgPct: 0,
      defPiercePct: 0,
      dmgReductionPct: 0,
      spdBonus: 0,
      startSp: 0,
      stunResistPct: 0,
      skillDmgPct: 0,
      turnHealPct: 0,
      turnSpGain: 0,
      armyOpeningBuff: false,
      armyOpeningSp: 0,
      enemyOpeningDebuff: false,
      autoCleansePerTurn: false,
      lethalSavePct: 0,
      moonlightChasePct: 0,
      armyTurnHealPct: 0,
      autoShieldPerTurn: false,
      lifestealPct: 0,
    };
  }

  return {
    active: true,
    pairId: pairDef.id,
    soulLevel: status.soulLevel,
    title: d.title,
    hanja: d.hanja,
    heroLevelSynergyBonusPct: status.heroLevelSynergyBonusPct,
    pairRingsActive: ringActive,
    atkPct: Math.round(d.atkPct * m) + (ringActive ? pairDef.pairRingAtkPct : 0),
    magPct: Math.round(d.magPct * m) + (ringActive ? pairDef.pairRingMagPct : 0),
    hpPct: Math.round(d.hpPct * m) + (ringActive ? pairDef.pairRingHpPct : 0),
    defPct: Math.round(d.defPct * m) + (ringActive ? pairDef.pairRingDefPct : 0),
    critRate: Math.round(d.critRate * m) + (ringActive ? pairDef.pairRingCritRate : 0),
    critDmgPct: Math.round(d.critDmgPct * m) + (ringActive ? pairDef.pairRingCritDmgPct : 0),
    defPiercePct: Math.round(d.defPiercePct * m) + (ringActive ? pairDef.pairRingDefPiercePct : 0),
    dmgReductionPct: Math.min(
      50,
      Math.round(d.dmgReductionPct * m) + (ringActive ? pairDef.pairRingDmgReductionPct : 0)
    ),
    spdBonus: d.spdBonus,
    startSp: Math.round(d.startSp * m) + (ringActive ? pairDef.pairRingStartSp : 0),
    stunResistPct: Math.min(75, Math.round(d.stunResistPct * m)),
    skillDmgPct: Math.round(d.skillDmgPct * m),
    turnHealPct: Math.min(
      20,
      Math.round(d.turnHealPct * m) + (ringActive ? pairDef.pairRingTurnHealPct : 0)
    ),
    turnSpGain: Math.round(d.turnSpGain * m),
    armyOpeningBuff: d.armyOpeningBuff,
    armyOpeningSp: d.armyOpeningSp,
    enemyOpeningDebuff: d.enemyOpeningDebuff,
    autoCleansePerTurn: d.autoCleansePerTurn,
    lethalSavePct: d.lethalSavePct,
    moonlightChasePct: d.moonlightChasePct,
    armyTurnHealPct: d.armyTurnHealPct,
    autoShieldPerTurn: Boolean(d.autoShieldPerTurn) || Boolean(ringActive && pairDef.pairRingAutoShield),
    lifestealPct: (d.lifestealPct ?? 0) + (ringActive ? pairDef.pairRingLifestealPct ?? 0 : 0),
  };
}
