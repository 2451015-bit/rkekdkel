import { HERO_TEMPLATES } from './gameData';
import {
  CoreStats,
  FamilyChildState,
  FamilyChronicleState,
  FamilyUnionBonuses,
  GameSaveState,
  HeroInstance,
  HeroPromotionTier,
  UnionArtifactCrystalState,
  UnionArtifactStatId,
  UnionArtifactState,
  UnionChampionSlotState,
  UnionGridPlacement,
  UnionGridZoneId,
  UnionInnerStatId,
  UnionOuterSectorId,
  UnionPresetState,
  UnionRaiderGrade,
  UnionSectorId,
} from '../types/game';

export interface FamilyLineageDef {
  id: string;
  houseName: string;
  hanja: string;
  parentHeroIds: string[]; // 1세대 필수 육성 장수 (보유 및 조건 충족 필수)
  requiredParentLevel: number;
  requiredParentTier: HeroPromotionTier; // 0:D 1:C 2:B 3:A 4:S
  requiredAffection: number;
  childDefaultName: string;
  childTitle: string;
  specialty: FamilyChildState['specialty'];
  specialtyLabel: string;
  portraitHeroId: string; // 재사용할 기존 초상화 heroId
  unionBonusNote: string;
  description: string;
}

export const FAMILY_LINEAGES: FamilyLineageDef[] = [
  {
    id: 'house_liu_sun',
    houseName: '황실 용봉가 (유비·손상향)',
    hanja: '龍鳳',
    parentHeroIds: ['liubei', 'sunshangxiang'],
    requiredParentLevel: 5,
    requiredParentTier: 1,
    requiredAffection: 25,
    childDefaultName: '유승(劉承)',
    childTitle: '촉오 연계 후계자',
    specialty: 'RANGER',
    specialtyLabel: '비궁 호위',
    portraitHeroId: 'liuxue',
    unionBonusNote: '유니온 배치 시 아군 최대 병력 · 치명타 강화 기여',
    description: '유비의 인덕과 손상향의 궁술을 이어받아 양 진영의 기세를 조율합니다.',
  },
  {
    id: 'house_lu_diao',
    houseName: '무쌍 비장가 (여포·초선)',
    hanja: '無雙',
    parentHeroIds: ['lubu', 'diaochan'],
    requiredParentLevel: 8,
    requiredParentTier: 1,
    requiredAffection: 30,
    childDefaultName: '여무(呂武)',
    childTitle: '패왕 혈통 후계',
    specialty: 'VANGUARD',
    specialtyLabel: '화극 무쌍',
    portraitHeroId: 'lvlingqi',
    unionBonusNote: '유니온 배치 시 공격력 · 치명타 피해 급상승 기여',
    description: '천하무쌍 여포와 절세의 초선이 남긴 전장의 유산입니다. 1세대 육성이 필수입니다.',
  },
  {
    id: 'house_zhuge_huang',
    houseName: '와룡 기문가 (제갈량·황월영)',
    hanja: '臥龍',
    parentHeroIds: ['zhugeliang', 'huangyueying'],
    requiredParentLevel: 6,
    requiredParentTier: 1,
    requiredAffection: 25,
    childDefaultName: '제갈첨(諸葛瞻)',
    childTitle: '기문둔갑 천재',
    specialty: 'STRATEGIST',
    specialtyLabel: '기관 책사',
    portraitHeroId: 'huangyueying',
    unionBonusNote: '유니온 배치 시 책략 · 마법방어 · 방어율 무시 강화',
    description: '와룡 제갈량과 기관의 대가 황월영의 비전을 물려받은 천재 책사 계승자입니다.',
  },
  {
    id: 'house_guan',
    houseName: '의절 무성가 (관우·관은병)',
    hanja: '武聖',
    parentHeroIds: ['guanyu', 'guanyinping'],
    requiredParentLevel: 6,
    requiredParentTier: 1,
    requiredAffection: 25,
    childDefaultName: '관흥(關興)',
    childTitle: '청룡 언월 계승자',
    specialty: 'VANGUARD',
    specialtyLabel: '언월 선봉',
    portraitHeroId: 'guanyinping',
    unionBonusNote: '유니온 배치 시 물리 공격 · 치명타 확률 강화',
    description: '관우의 청룡언월도 도법과 관은병의 괴력을 이어받아 전열을 휩씁니다.',
  },
  {
    id: 'house_zhang',
    houseName: '만인 호효가 (장비·장성채)',
    hanja: '虎哮',
    parentHeroIds: ['zhangfei', 'zhangxingcai'],
    requiredParentLevel: 5,
    requiredParentTier: 1,
    requiredAffection: 20,
    childDefaultName: '장포(張苞)',
    childTitle: '장판 호통 수호자',
    specialty: 'GUARDIAN',
    specialtyLabel: '철벽 장창',
    portraitHeroId: 'zhangxingcai',
    unionBonusNote: '유니온 배치 시 물리 방어 · 피해 리덕션 · 스턴 저항',
    description: '만인적 장비의 패기와 장성채의 수성 창술이 합쳐진 강철 방패 가문입니다.',
  },
  {
    id: 'house_cao_zhen',
    houseName: '패업 위왕가 (조조·견희)',
    hanja: '魏王',
    parentHeroIds: ['caocao', 'zhenji'],
    requiredParentLevel: 7,
    requiredParentTier: 1,
    requiredAffection: 25,
    childDefaultName: '조비(曹丕)',
    childTitle: '패업 통솔 후계',
    specialty: 'STRATEGIST',
    specialtyLabel: '패도 지휘',
    portraitHeroId: 'zhenji',
    unionBonusNote: '유니온 배치 시 전군 공/책 및 보스 데미지 증폭',
    description: '난세의 간웅 조조와 낙신 견희의 품격을 계승해 패왕의 통솔을 완성합니다.',
  },
  {
    id: 'house_sun_qiao',
    houseName: '강동 수군가 (손권·대교)',
    hanja: '江東',
    parentHeroIds: ['sunquan', 'daqiao'],
    requiredParentLevel: 6,
    requiredParentTier: 1,
    requiredAffection: 25,
    childDefaultName: '손등(孫登)',
    childTitle: '강동 비룡 계승',
    specialty: 'RANGER',
    specialtyLabel: '수군 기동',
    portraitHeroId: 'xiaoqiao',
    unionBonusNote: '유니온 배치 시 회피 · 치명 · 마방 보너스 강화',
    description: '강동 패주 손권과 대교의 유풍을 계승하여 수군과 원거리 화력을 보강합니다.',
  },
  {
    id: 'house_gongsun_zhao',
    houseName: '유주 백마가 (공손찬·조운)',
    hanja: '白馬',
    parentHeroIds: ['gongsunzan', 'zhaoyun'],
    requiredParentLevel: 8,
    requiredParentTier: 2,
    requiredAffection: 35,
    childDefaultName: '공손속(公孫續)',
    childTitle: '백마 은창 기병',
    specialty: 'VANGUARD',
    specialtyLabel: '질풍 기창',
    portraitHeroId: 'gongsunzan',
    unionBonusNote: '유니온 배치 시 공격·회피·치명타 피해 전방위 증폭',
    description: '노식의 동문 공손찬과 상산 조자룡의 백마 기병혼을 잇는 최상위 혈통입니다.',
  },
];

export interface UnionRankDef {
  rank: number;
  title: string;
  tierGroup: '노비스' | '베테랑' | '마스터' | '그랜드마스터' | '슈프림';
  requiredUnionLevel: number;
  maxBoardSlots: number;
  unlockedOuterTier: 0 | 1 | 2;
  championSlots: number;
  promoteCoinCost: number;
  goldIncomeBonusPct: number;
  color: string;
}

export const UNION_RANKS: UnionRankDef[] = [
  { rank: 1, title: '노비스 유니온 Ⅰ', tierGroup: '노비스', requiredUnionLevel: 0, maxBoardSlots: 5, unlockedOuterTier: 1, championSlots: 1, promoteCoinCost: 0, goldIncomeBonusPct: 5, color: '#94A3B8' },
  { rank: 2, title: '노비스 유니온 Ⅱ', tierGroup: '노비스', requiredUnionLevel: 15, maxBoardSlots: 7, unlockedOuterTier: 1, championSlots: 1, promoteCoinCost: 60, goldIncomeBonusPct: 10, color: '#60A5FA' },
  { rank: 3, title: '베테랑 유니온 Ⅰ', tierGroup: '베테랑', requiredUnionLevel: 32, maxBoardSlots: 9, unlockedOuterTier: 2, championSlots: 2, promoteCoinCost: 120, goldIncomeBonusPct: 16, color: '#34D399' },
  { rank: 4, title: '베테랑 유니온 Ⅱ', tierGroup: '베테랑', requiredUnionLevel: 55, maxBoardSlots: 12, unlockedOuterTier: 2, championSlots: 2, promoteCoinCost: 180, goldIncomeBonusPct: 22, color: '#5EEAD4' },
  { rank: 5, title: '마스터 유니온 Ⅰ', tierGroup: '마스터', requiredUnionLevel: 85, maxBoardSlots: 15, unlockedOuterTier: 2, championSlots: 3, promoteCoinCost: 260, goldIncomeBonusPct: 30, color: '#C084FC' },
  { rank: 6, title: '마스터 유니온 Ⅱ', tierGroup: '마스터', requiredUnionLevel: 125, maxBoardSlots: 18, unlockedOuterTier: 2, championSlots: 4, promoteCoinCost: 360, goldIncomeBonusPct: 38, color: '#E879F9' },
  { rank: 7, title: '그랜드마스터 유니온', tierGroup: '그랜드마스터', requiredUnionLevel: 175, maxBoardSlots: 22, unlockedOuterTier: 2, championSlots: 5, promoteCoinCost: 500, goldIncomeBonusPct: 48, color: '#F59E0B' },
  { rank: 8, title: '슈프림 유니온', tierGroup: '슈프림', requiredUnionLevel: 240, maxBoardSlots: 28, unlockedOuterTier: 2, championSlots: 6, promoteCoinCost: 700, goldIncomeBonusPct: 60, color: '#FF5E3A' },
];

export interface UnionSectorDef {
  id: UnionSectorId;
  name: string;
  hanja: string;
  accentColor: string;
  perPowerUnitLabel: string;
  desc: string;
}

export const UNION_SECTORS: UnionSectorDef[] = [
  { id: 'ATK', name: '물리 강타 구역', hanja: '攻', accentColor: '#F59E0B', perPowerUnitLabel: '점령도당 공격 +1.5%', desc: '전 아군 물리 공격력 증가' },
  { id: 'MAG', name: '책략 비전 구역', hanja: '策', accentColor: '#C084FC', perPowerUnitLabel: '점령도당 책략 +1.5%', desc: '전 아군 책략 위력 증가' },
  { id: 'DEF', name: '철벽 수비 구역', hanja: '防', accentColor: '#60A5FA', perPowerUnitLabel: '점령도당 방어 +1.5%', desc: '전 아군 물리 방어력 증가' },
  { id: 'HP', name: '군세 병력 구역', hanja: '兵', accentColor: '#34D399', perPowerUnitLabel: '점령도당 병력 +1.6%', desc: '전 아군 최대 병력(HP) 증가' },
  { id: 'CRIT', name: '치명타 급소 구역', hanja: '暴', accentColor: '#EF4444', perPowerUnitLabel: '점령도당 치명 +0.8% / 치피 +2%', desc: '치명타 확률 및 피해량 증가' },
  { id: 'EVADE', name: '신법 회피 구역', hanja: '閃', accentColor: '#38BDF8', perPowerUnitLabel: '점령도당 회피 +0.8% / 스턴적중 +1%', desc: '회피율 및 스턴 적중 증가' },
  { id: 'MAG_DEF', name: '항마 결계 구역', hanja: '魔', accentColor: '#A78BFA', perPowerUnitLabel: '점령도당 마방 +3.5 / 스턴저항 +1.2%', desc: '마법 방어력 및 스턴 저항 증가' },
  { id: 'DMG_RED', name: '피해 경감 구역', hanja: '減', accentColor: '#2DD4BF', perPowerUnitLabel: '점령도당 리덕션 +0.7%', desc: '전 아군 최종 피해 리덕션 증가' },
];

export const UNION_GRID_ROWS = 10;
export const UNION_GRID_COLS = 12;

export const DEFAULT_INNER_ORDER: [UnionInnerStatId, UnionInnerStatId, UnionInnerStatId, UnionInnerStatId] = [
  'ATK',
  'MAG',
  'DEF',
  'HP',
];

export interface UnionZoneMeta {
  id: UnionGridZoneId;
  name: string;
  shortLabel: string;
  isInner: boolean;
  requiredOuterTier: 0 | 1 | 2;
  accentColor: string;
  perCellLabel: string;
  legacySectorId: UnionSectorId;
}

export const UNION_ZONE_META: Record<UnionGridZoneId, UnionZoneMeta> = {
  ATK: {
    id: 'ATK',
    name: '내부 · 공격력',
    shortLabel: '공격',
    isInner: true,
    requiredOuterTier: 0,
    accentColor: '#F59E0B',
    perCellLabel: '칸당 공격 +1.5%',
    legacySectorId: 'ATK',
  },
  MAG: {
    id: 'MAG',
    name: '내부 · 책략력',
    shortLabel: '책략',
    isInner: true,
    requiredOuterTier: 0,
    accentColor: '#C084FC',
    perCellLabel: '칸당 책략 +1.5%',
    legacySectorId: 'MAG',
  },
  DEF: {
    id: 'DEF',
    name: '내부 · 물리방어',
    shortLabel: '방어',
    isInner: true,
    requiredOuterTier: 0,
    accentColor: '#60A5FA',
    perCellLabel: '칸당 방어 +1.5%',
    legacySectorId: 'DEF',
  },
  HP: {
    id: 'HP',
    name: '내부 · 최대병력',
    shortLabel: '병력',
    isInner: true,
    requiredOuterTier: 0,
    accentColor: '#34D399',
    perCellLabel: '칸당 병력 +1.8%',
    legacySectorId: 'HP',
  },
  CRIT_RATE: {
    id: 'CRIT_RATE',
    name: '외곽 · 크리티컬 확률',
    shortLabel: '치명확률',
    isInner: false,
    requiredOuterTier: 1,
    accentColor: '#FB7185',
    perCellLabel: '칸당 치명 +1.0%',
    legacySectorId: 'CRIT',
  },
  CRIT_DMG: {
    id: 'CRIT_DMG',
    name: '외곽 · 크리티컬 데미지',
    shortLabel: '치명피해',
    isInner: false,
    requiredOuterTier: 1,
    accentColor: '#EF4444',
    perCellLabel: '칸당 치피 +2.0%',
    legacySectorId: 'CRIT',
  },
  EVADE: {
    id: 'EVADE',
    name: '외곽 · 기동/회피',
    shortLabel: '회피',
    isInner: false,
    requiredOuterTier: 1,
    accentColor: '#38BDF8',
    perCellLabel: '칸당 회피 +0.8% / 스턴적중 +1.0%',
    legacySectorId: 'EVADE',
  },
  MAG_DEF: {
    id: 'MAG_DEF',
    name: '외곽 · 항마 결계',
    shortLabel: '마방/저항',
    isInner: false,
    requiredOuterTier: 1,
    accentColor: '#A78BFA',
    perCellLabel: '칸당 마방 +3.5 / 스턴저항 +1.0%',
    legacySectorId: 'MAG_DEF',
  },
  DEF_PIERCE: {
    id: 'DEF_PIERCE',
    name: '외곽 · 방어율 무시',
    shortLabel: '방무',
    isInner: false,
    requiredOuterTier: 2,
    accentColor: '#F97316',
    perCellLabel: '칸당 방무 +1.2%',
    legacySectorId: 'ATK',
  },
  BOSS_DMG: {
    id: 'BOSS_DMG',
    name: '외곽 · 보스 데미지',
    shortLabel: '보공',
    isInner: false,
    requiredOuterTier: 2,
    accentColor: '#E11D48',
    perCellLabel: '칸당 보공 +1.5%',
    legacySectorId: 'ATK',
  },
  DMG_RED: {
    id: 'DMG_RED',
    name: '외곽 · 피해 감소',
    shortLabel: '리덕션',
    isInner: false,
    requiredOuterTier: 2,
    accentColor: '#2DD4BF',
    perCellLabel: '칸당 피해감소 +0.7%',
    legacySectorId: 'DMG_RED',
  },
  EXP_GOLD: {
    id: 'EXP_GOLD',
    name: '외곽 · 획득 경험치/은화',
    shortLabel: '경험/은화',
    isInner: false,
    requiredOuterTier: 2,
    accentColor: '#FACC15',
    perCellLabel: '칸당 경험/은화 +2.0%',
    legacySectorId: 'HP',
  },
};

export const UNION_OUTER_SECTORS: UnionOuterSectorId[] = [
  'CRIT_RATE',
  'CRIT_DMG',
  'DEF_PIERCE',
  'BOSS_DMG',
  'EXP_GOLD',
  'DMG_RED',
  'MAG_DEF',
  'EVADE',
];

export function getGridZoneAtCell(
  row: number,
  col: number,
  innerOrder: [UnionInnerStatId, UnionInnerStatId, UnionInnerStatId, UnionInnerStatId] = DEFAULT_INNER_ORDER
): UnionGridZoneId {
  // Inner 6x6 region: rows 2..7, cols 3..8 split into 4 quadrants (3x3 each)
  if (row >= 2 && row <= 7 && col >= 3 && col <= 8) {
    const top = row <= 4;
    const left = col <= 5;
    const qIdx = top ? (left ? 0 : 1) : left ? 2 : 3;
    return innerOrder[qIdx] ?? DEFAULT_INNER_ORDER[qIdx];
  }
  // Outer 8 sectors around perimeter
  if (row <= 4 && col <= 5) {
    return row <= 1 && col >= 2 ? 'CRIT_RATE' : 'EVADE';
  }
  if (row <= 4 && col >= 6) {
    return row <= 1 && col <= 9 ? 'CRIT_DMG' : 'DEF_PIERCE';
  }
  if (row >= 5 && col >= 6) {
    return row >= 8 && col <= 9 ? 'EXP_GOLD' : 'BOSS_DMG';
  }
  return row >= 8 && col >= 2 ? 'DMG_RED' : 'MAG_DEF';
}

export function isGridZoneUnlocked(zoneId: UnionGridZoneId, unlockedOuterTier: 0 | 1 | 2): boolean {
  return UNION_ZONE_META[zoneId].requiredOuterTier <= unlockedOuterTier;
}

export const UNION_RAIDER_GRADE_COLORS: Record<UnionRaiderGrade, string> = {
  B: '#94A3B8',
  A: '#38BDF8',
  S: '#A855F7',
  SS: '#F59E0B',
  SSS: '#EF4444',
};

export interface UnionMemberBlockInfo {
  memberId: string;
  name: string;
  title: string;
  isChild: boolean;
  portraitHeroId: string;
  grade: UnionRaiderGrade;
  levelScore: number;
  power: number;
  shape: [number, number][];
  cardEffectLabel: string;
  cardBonuses: Partial<FamilyUnionBonuses>;
}

const SIGNATURE_RAIDER_CARDS: Record<
  string,
  { label: string; bonuses: Partial<FamilyUnionBonuses> }
> = {
  zhaoyun: { label: '치명 피해 +6% · 회피 +2%', bonuses: { critDmgPct: 6, evadePct: 2 } },
  lubu: { label: '보스 데미지 +6% · 공격 +4%', bonuses: { bossDmgPct: 6, atkPct: 4 } },
  zhugeliang: { label: '방어율 무시 +6% · 책략 +4%', bonuses: { defPiercePct: 6, magPct: 4 } },
  guanyu: { label: '물리 공격 +5% · 방무 +3%', bonuses: { atkPct: 5, defPiercePct: 3 } },
  sunshangxiang: { label: '치명타 확률 +4% · 치피 +4%', bonuses: { critRatePct: 4, critDmgPct: 4 } },
  caocao: { label: '경험치/은화 +6% · 공/책 +3%', bonuses: { expBonusPct: 6, goldBonusPct: 6, atkPct: 3, magPct: 3 } },
  liubei: { label: '최대 병력 +6% · 피해감소 +2%', bonuses: { hpPct: 6, dmgReductionPct: 2 } },
  zhangfei: { label: '물리 방어 +6% · 스턴저항 +4%', bonuses: { defPct: 6, stunResistPct: 4 } },
  diaochan: { label: '회피 +4% · 마법방어 +10', bonuses: { evadePct: 4, magDef: 10 } },
  gongsunzan: { label: '치명 +3% · 보스 데미지 +4%', bonuses: { critRatePct: 3, bossDmgPct: 4 } },
  zhouyu: { label: '책략 +5% · 보스 데미지 +4%', bonuses: { magPct: 5, bossDmgPct: 4 } },
  sima_yi: { label: '방어율 무시 +5% · 마방 +10', bonuses: { defPiercePct: 5, magDef: 10 } },
};

function getGradeShape(
  grade: UnionRaiderGrade,
  archetype: 'VANGUARD' | 'STRATEGIST' | 'GUARDIAN' | 'RANGER'
): [number, number][] {
  if (grade === 'B') return [[0, 0]];
  if (grade === 'A') return [[0, 0], [0, 1]];
  if (grade === 'S') {
    if (archetype === 'STRATEGIST') return [[0, 0], [0, 1], [0, 2]]; // 3-line
    return [[0, 0], [1, 0], [1, 1]]; // L-triomino
  }
  if (grade === 'SS') {
    if (archetype === 'GUARDIAN') return [[0, 0], [0, 1], [1, 0], [1, 1]]; // O-block 2x2
    if (archetype === 'STRATEGIST') return [[0, 1], [1, 0], [1, 1], [1, 2]]; // T-block
    if (archetype === 'RANGER') return [[0, 0], [0, 1], [0, 2], [0, 3]]; // I-block 4
    return [[0, 0], [0, 1], [1, 1], [1, 2]]; // Z-block
  }
  // SSS (5 cells)
  if (archetype === 'GUARDIAN') return [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0]]; // P-pentomino
  if (archetype === 'STRATEGIST') return [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]]; // Cross-pentomino
  if (archetype === 'RANGER') return [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]]; // Z-pentomino
  return [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]]; // W-pentomino
}

function getHeroArchetype(heroId: string): 'VANGUARD' | 'STRATEGIST' | 'GUARDIAN' | 'RANGER' {
  const tpl = HERO_TEMPLATES[heroId];
  const cls = tpl?.defaultClass ?? 'spearman';
  if (cls === 'strategist') return 'STRATEGIST';
  if (cls === 'archer' || cls === 'crossbowman' || cls === 'siege') return 'RANGER';
  if (cls === 'shield_infantry' || cls === 'blade_infantry') return 'GUARDIAN';
  return 'VANGUARD';
}

export function getUnionMemberBlockInfo(
  memberId: string,
  roster: Record<string, HeroInstance>,
  children: Record<string, FamilyChildState>
): UnionMemberBlockInfo | null {
  if (memberId.startsWith('child_')) {
    const lineageId = memberId.replace(/^child_/, '');
    const ch = children[lineageId];
    const lineage = FAMILY_LINEAGES.find((l) => l.id === lineageId);
    if (!ch || !ch.unlocked || !lineage) return null;
    const score = ch.level + ch.stage * 8;
    const grade: UnionRaiderGrade =
      score >= 42 ? 'SSS' : score >= 28 ? 'SS' : score >= 16 ? 'S' : score >= 8 ? 'A' : 'B';
    const mult = grade === 'SSS' ? 2.4 : grade === 'SS' ? 1.8 : grade === 'S' ? 1.4 : grade === 'A' ? 1.0 : 0.7;
    const cardBonuses: Partial<FamilyUnionBonuses> =
      ch.specialty === 'VANGUARD'
        ? { atkPct: Math.round(2 * mult * 10) / 10, critDmgPct: Math.round(3 * mult) }
        : ch.specialty === 'STRATEGIST'
        ? { magPct: Math.round(2 * mult * 10) / 10, defPiercePct: Math.round(2 * mult * 10) / 10 }
        : ch.specialty === 'GUARDIAN'
        ? { defPct: Math.round(2 * mult * 10) / 10, dmgReductionPct: Math.round(1.5 * mult * 10) / 10 }
        : { critRatePct: Math.round(1.5 * mult * 10) / 10, bossDmgPct: Math.round(2.5 * mult * 10) / 10 };
    const cardLabel =
      ch.specialty === 'VANGUARD'
        ? `공격 +${cardBonuses.atkPct}% · 치피 +${cardBonuses.critDmgPct}%`
        : ch.specialty === 'STRATEGIST'
        ? `책략 +${cardBonuses.magPct}% · 방무 +${cardBonuses.defPiercePct}%`
        : ch.specialty === 'GUARDIAN'
        ? `방어 +${cardBonuses.defPct}% · 피해감소 +${cardBonuses.dmgReductionPct}%`
        : `치명 +${cardBonuses.critRatePct}% · 보공 +${cardBonuses.bossDmgPct}%`;
    return {
      memberId,
      name: ch.name,
      title: `${lineage.hanja} 2세 (${grade})`,
      isChild: true,
      portraitHeroId: lineage.portraitHeroId,
      grade,
      levelScore: score,
      power: Math.max(1, Math.round(1 + ch.level * 0.35 + ch.stage * 2.5)),
      shape: getGradeShape(grade, ch.specialty),
      cardEffectLabel: cardLabel,
      cardBonuses,
    };
  }

  const h = roster[memberId];
  const tpl = HERO_TEMPLATES[memberId];
  if (!h || !tpl) return null;
  const score = h.level + (h.promotionTier ?? 0) * 6 + (h.legendAwakened ? 8 : 0);
  const grade: UnionRaiderGrade =
    score >= 48 || (tpl.baseGrade === 'EX' && score >= 36)
      ? 'SSS'
      : score >= 30
      ? 'SS'
      : score >= 18
      ? 'S'
      : score >= 9
      ? 'A'
      : 'B';
  const archetype = getHeroArchetype(memberId);
  const sig = SIGNATURE_RAIDER_CARDS[memberId];
  const gradeScale = grade === 'SSS' ? 1.5 : grade === 'SS' ? 1.2 : grade === 'S' ? 1.0 : grade === 'A' ? 0.75 : 0.5;
  let cardBonuses: Partial<FamilyUnionBonuses>;
  let cardLabel: string;
  if (sig) {
    cardBonuses = Object.fromEntries(
      Object.entries(sig.bonuses).map(([k, v]) => [k, Math.round((v as number) * gradeScale * 10) / 10])
    ) as Partial<FamilyUnionBonuses>;
    cardLabel = sig.label;
  } else if (archetype === 'VANGUARD') {
    cardBonuses = { atkPct: Math.round(2.5 * gradeScale * 10) / 10 };
    cardLabel = `물리 공격 +${cardBonuses.atkPct}%`;
  } else if (archetype === 'STRATEGIST') {
    cardBonuses = { magPct: Math.round(2.5 * gradeScale * 10) / 10 };
    cardLabel = `책략 위력 +${cardBonuses.magPct}%`;
  } else if (archetype === 'GUARDIAN') {
    cardBonuses = { hpPct: Math.round(3 * gradeScale * 10) / 10, defPct: Math.round(2 * gradeScale * 10) / 10 };
    cardLabel = `병력 +${cardBonuses.hpPct}% · 방어 +${cardBonuses.defPct}%`;
  } else {
    cardBonuses = { critRatePct: Math.round(1.5 * gradeScale * 10) / 10, evadePct: Math.round(1.2 * gradeScale * 10) / 10 };
    cardLabel = `치명 +${cardBonuses.critRatePct}% · 회피 +${cardBonuses.evadePct}%`;
  }

  return {
    memberId,
    name: tpl.name,
    title: `${tpl.baseGrade}급 (${grade})`,
    isChild: false,
    portraitHeroId: memberId,
    grade,
    levelScore: score,
    power: Math.max(1, Math.round(1 + h.level * 0.25 + (h.promotionTier ?? 0) * 1.5)),
    shape: getGradeShape(grade, archetype),
    cardEffectLabel: cardLabel,
    cardBonuses,
  };
}

export function rotateBlockCells(shape: [number, number][], rotation: 0 | 1 | 2 | 3): [number, number][] {
  let cells = shape.map(([r, c]) => [r, c] as [number, number]);
  for (let i = 0; i < rotation; i++) {
    cells = cells.map(([r, c]) => [c, -r] as [number, number]);
  }
  const minR = Math.min(...cells.map(([r]) => r));
  const minC = Math.min(...cells.map(([, c]) => c));
  return cells.map(([r, c]) => [r - minR, c - minC]);
}

export function getPlacementAbsoluteCells(
  placement: UnionGridPlacement,
  roster: Record<string, HeroInstance>,
  children: Record<string, FamilyChildState>
): [number, number][] {
  const info = getUnionMemberBlockInfo(placement.memberId, roster, children);
  if (!info) return [];
  return rotateBlockCells(info.shape, placement.rotation).map(([dr, dc]) => [
    placement.row + dr,
    placement.col + dc,
  ]);
}

export function canPlaceUnionBlock(
  placement: UnionGridPlacement,
  existingPlacements: UnionGridPlacement[],
  roster: Record<string, HeroInstance>,
  children: Record<string, FamilyChildState>,
  innerOrder: [UnionInnerStatId, UnionInnerStatId, UnionInnerStatId, UnionInnerStatId],
  unlockedOuterTier: 0 | 1 | 2
): { ok: boolean; reason?: string; cells: [number, number][] } {
  const cells = getPlacementAbsoluteCells(placement, roster, children);
  if (cells.length === 0) {
    return { ok: false, reason: '유효하지 않은 공격대원입니다.', cells: [] };
  }
  const occupied = new Set<string>();
  for (const p of existingPlacements) {
    if (p.memberId === placement.memberId) continue;
    for (const [r, c] of getPlacementAbsoluteCells(p, roster, children)) {
      occupied.add(`${r},${c}`);
    }
  }
  for (const [r, c] of cells) {
    if (r < 0 || r >= UNION_GRID_ROWS || c < 0 || c >= UNION_GRID_COLS) {
      return { ok: false, reason: '유니온 보드 범위를 벗어났습니다.', cells };
    }
    const zone = getGridZoneAtCell(r, c, innerOrder);
    if (!isGridZoneUnlocked(zone, unlockedOuterTier)) {
      return { ok: false, reason: `${UNION_ZONE_META[zone].name} 구역이 아직 미개방 상태입니다.`, cells };
    }
    if (occupied.has(`${r},${c}`)) {
      return { ok: false, reason: '다른 공격대원 블록과 겹칩니다.', cells };
    }
  }
  return { ok: true, cells };
}

export function autoFillUnionGrid(
  roster: Record<string, HeroInstance>,
  children: Record<string, FamilyChildState>,
  maxBoardSlots: number,
  innerOrder: [UnionInnerStatId, UnionInnerStatId, UnionInnerStatId, UnionInnerStatId],
  unlockedOuterTier: 0 | 1 | 2,
  preferredZoneOrder: UnionGridZoneId[] = [
    'CRIT_DMG',
    'BOSS_DMG',
    'DEF_PIERCE',
    'CRIT_RATE',
    'ATK',
    'MAG',
    'HP',
    'DEF',
    'DMG_RED',
    'MAG_DEF',
    'EVADE',
    'EXP_GOLD',
  ]
): UnionGridPlacement[] {
  const allMemberIds: string[] = [
    ...Object.keys(roster),
    ...Object.values(children)
      .filter((c) => c.unlocked)
      .map((c) => `child_${c.lineageId}`),
  ];

  const infos = allMemberIds
    .map((id) => getUnionMemberBlockInfo(id, roster, children))
    .filter((v): v is UnionMemberBlockInfo => Boolean(v))
    .sort((a, b) => b.shape.length - a.shape.length || b.levelScore - a.levelScore);

  const placements: UnionGridPlacement[] = [];
  const occupied = new Set<string>();
  const zonePriority = new Map<UnionGridZoneId, number>(preferredZoneOrder.map((z, idx) => [z, idx]));

  for (const info of infos) {
    if (placements.length >= maxBoardSlots) break;
    let bestPlacement: UnionGridPlacement | null = null;
    let bestScore = -Infinity;

    for (let rot = 0; rot < 4; rot++) {
      const rotation = rot as 0 | 1 | 2 | 3;
      const rel = rotateBlockCells(info.shape, rotation);
      for (let r = 0; r < UNION_GRID_ROWS; r++) {
        for (let c = 0; c < UNION_GRID_COLS; c++) {
          let valid = true;
          let score = 0;
          let touchesCenter = false;
          for (const [dr, dc] of rel) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr < 0 || nr >= UNION_GRID_ROWS || nc < 0 || nc >= UNION_GRID_COLS) {
              valid = false;
              break;
            }
            if (occupied.has(`${nr},${nc}`)) {
              valid = false;
              break;
            }
            const zone = getGridZoneAtCell(nr, nc, innerOrder);
            if (!isGridZoneUnlocked(zone, unlockedOuterTier)) {
              valid = false;
              break;
            }
            const pri = zonePriority.get(zone) ?? 12;
            score += 30 - pri * 2;
            if (nr >= 2 && nr <= 7 && nc >= 3 && nc <= 8) touchesCenter = true;
          }
          if (!valid) continue;
          if (touchesCenter) score += 6;
          if (score > bestScore) {
            bestScore = score;
            bestPlacement = { memberId: info.memberId, row: r, col: c, rotation };
          }
        }
      }
    }

    if (bestPlacement) {
      placements.push(bestPlacement);
      for (const [dr, dc] of rotateBlockCells(info.shape, bestPlacement.rotation)) {
        occupied.add(`${bestPlacement.row + dr},${bestPlacement.col + dc}`);
      }
    }
  }

  return placements;
}

export interface UnionArtifactStatDef {
  id: UnionArtifactStatId;
  label: string;
  perPointLabel: string;
}

export const UNION_ARTIFACT_STAT_DEFS: Record<UnionArtifactStatId, UnionArtifactStatDef> = {
  ATK_MAG_PCT: { id: 'ATK_MAG_PCT', label: '공격력 / 책략 %', perPointLabel: 'Lv당 공/책 +1.2%' },
  CRIT_RATE: { id: 'CRIT_RATE', label: '크리티컬 확률', perPointLabel: 'Lv당 치명 +1.0%' },
  CRIT_DMG: { id: 'CRIT_DMG', label: '크리티컬 데미지', perPointLabel: 'Lv당 치피 +2.5%' },
  DEF_PIERCE: { id: 'DEF_PIERCE', label: '방어율 무시', perPointLabel: 'Lv당 방무 +1.2%' },
  BOSS_DMG: { id: 'BOSS_DMG', label: '보스 몬스터 데미지', perPointLabel: 'Lv당 보공 +1.5%' },
  MAG_DEF: { id: 'MAG_DEF', label: '마법 방어력', perPointLabel: 'Lv당 마방 +4' },
  DMG_RED: { id: 'DMG_RED', label: '피해 감소', perPointLabel: 'Lv당 리덕션 +0.8%' },
  GOLD_EXP: { id: 'GOLD_EXP', label: '획득 경험치 / 은화', perPointLabel: 'Lv당 +1.8%' },
};

export function createDefaultUnionArtifact(): UnionArtifactState {
  return {
    level: 1,
    exp: 0,
    crystals: [
      { id: 'crys_azure', name: '청룡의 수정', level: 1, stats: ['ATK_MAG_PCT', 'CRIT_RATE', 'BOSS_DMG'] },
      { id: 'crys_vermilion', name: '주작의 수정', level: 1, stats: ['CRIT_DMG', 'DEF_PIERCE', 'ATK_MAG_PCT'] },
      { id: 'crys_tiger', name: '백호의 수정', level: 1, stats: ['BOSS_DMG', 'DMG_RED', 'CRIT_DMG'] },
      { id: 'crys_tortoise', name: '현무의 수정', level: 1, stats: ['MAG_DEF', 'GOLD_EXP', 'DMG_RED'] },
    ],
  };
}

export function getArtifactCrystalUpgradeCost(currentLevel: number): number | null {
  if (currentLevel >= 5) return null;
  return 45 + currentLevel * 45;
}

export function evaluateUnionArtifact(artifact?: UnionArtifactState): {
  level: number;
  exp: number;
  nextLevelExp: number;
  bonuses: Partial<FamilyUnionBonuses>;
  crystals: UnionArtifactCrystalState[];
} {
  const safe = artifact?.crystals?.length ? artifact : createDefaultUnionArtifact();
  const totalCrystalLv = safe.crystals.reduce((s, c) => s + Math.max(1, Math.min(5, c.level)), 0);
  const derivedLv = Math.max(safe.level ?? 1, 1 + Math.floor((totalCrystalLv - 4) * 1.5));
  const nextLevelExp = derivedLv * 120;

  const bonuses: Partial<FamilyUnionBonuses> = {
    atkPct: 0,
    magPct: 0,
    critRatePct: 0,
    critDmgPct: 0,
    defPiercePct: 0,
    bossDmgPct: 0,
    magDef: 0,
    dmgReductionPct: 0,
    goldBonusPct: 0,
    expBonusPct: 0,
  };

  for (const crys of safe.crystals) {
    const lv = Math.max(1, Math.min(5, crys.level));
    for (const st of crys.stats) {
      switch (st) {
        case 'ATK_MAG_PCT':
          bonuses.atkPct = (bonuses.atkPct ?? 0) + lv * 1.2;
          bonuses.magPct = (bonuses.magPct ?? 0) + lv * 1.2;
          break;
        case 'CRIT_RATE':
          bonuses.critRatePct = (bonuses.critRatePct ?? 0) + lv * 1.0;
          break;
        case 'CRIT_DMG':
          bonuses.critDmgPct = (bonuses.critDmgPct ?? 0) + lv * 2.5;
          break;
        case 'DEF_PIERCE':
          bonuses.defPiercePct = (bonuses.defPiercePct ?? 0) + lv * 1.2;
          break;
        case 'BOSS_DMG':
          bonuses.bossDmgPct = (bonuses.bossDmgPct ?? 0) + lv * 1.5;
          break;
        case 'MAG_DEF':
          bonuses.magDef = (bonuses.magDef ?? 0) + lv * 4;
          break;
        case 'DMG_RED':
          bonuses.dmgReductionPct = (bonuses.dmgReductionPct ?? 0) + lv * 0.8;
          break;
        case 'GOLD_EXP':
          bonuses.goldBonusPct = (bonuses.goldBonusPct ?? 0) + lv * 1.8;
          bonuses.expBonusPct = (bonuses.expBonusPct ?? 0) + lv * 1.8;
          break;
      }
    }
  }

  return {
    level: derivedLv,
    exp: safe.exp ?? 0,
    nextLevelExp,
    bonuses,
    crystals: safe.crystals,
  };
}

export function createDefaultUnionChampions(): UnionChampionSlotState[] {
  return [0, 1, 2, 3, 4, 5].map((slotIndex) => ({
    slotIndex,
    heroId: null,
    badgeLevel: 0,
  }));
}

export function getChampionBadgeUpgradeCost(currentBadgeLevel: number): number | null {
  if (currentBadgeLevel >= 5) return null;
  return 55 + currentBadgeLevel * 50;
}

export function evaluateUnionChampions(
  champions: UnionChampionSlotState[] | undefined,
  roster: Record<string, HeroInstance>,
  unlockedChampionSlots: number
): {
  slots: {
    slotIndex: number;
    unlocked: boolean;
    heroId: string | null;
    heroName: string | null;
    grade: UnionRaiderGrade | null;
    badgeLevel: number;
    insigniaLabel: string;
    bonuses: Partial<FamilyUnionBonuses>;
  }[];
  totalBonuses: Partial<FamilyUnionBonuses>;
} {
  const safe = champions && champions.length === 6 ? champions : createDefaultUnionChampions();
  const totalBonuses: Partial<FamilyUnionBonuses> = {
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critDmgPct: 0,
    bossDmgPct: 0,
    defPiercePct: 0,
  };

  const slots = safe.map((slot) => {
    const unlocked = slot.slotIndex < unlockedChampionSlots;
    const h = slot.heroId ? roster[slot.heroId] : undefined;
    const tpl = slot.heroId ? HERO_TEMPLATES[slot.heroId] : undefined;
    if (!unlocked || !h || !tpl) {
      return {
        slotIndex: slot.slotIndex,
        unlocked,
        heroId: slot.heroId,
        heroName: tpl?.name ?? null,
        grade: null,
        badgeLevel: slot.badgeLevel ?? 0,
        insigniaLabel: unlocked ? '챔피언 미배치' : `챔피언 슬롯 ${slot.slotIndex + 1} (유니온 승급 필요)`,
        bonuses: {},
      };
    }

    const score = h.level + (h.promotionTier ?? 0) * 6 + (h.legendAwakened ? 8 : 0);
    const grade: UnionRaiderGrade =
      score >= 48 || (tpl.baseGrade === 'EX' && score >= 36)
        ? 'SSS'
        : score >= 30
        ? 'SS'
        : score >= 18
        ? 'S'
        : score >= 9
        ? 'A'
        : 'B';
    const gMult = grade === 'SSS' ? 2.2 : grade === 'SS' ? 1.7 : grade === 'S' ? 1.3 : grade === 'A' ? 1.0 : 0.7;
    const bMult = 1 + (slot.badgeLevel ?? 0) * 0.35;
    const mult = gMult * bMult;

    const bonuses: Partial<FamilyUnionBonuses> = {
      atkPct: Math.round(2.0 * mult * 10) / 10,
      magPct: Math.round(2.0 * mult * 10) / 10,
      defPct: Math.round(1.8 * mult * 10) / 10,
      hpPct: Math.round(2.2 * mult * 10) / 10,
      bossDmgPct: Math.round(2.0 * mult * 10) / 10,
      defPiercePct: Math.round(1.5 * mult * 10) / 10,
      critDmgPct: Math.round(3.0 * mult * 10) / 10,
    };

    totalBonuses.atkPct = (totalBonuses.atkPct ?? 0) + (bonuses.atkPct ?? 0);
    totalBonuses.magPct = (totalBonuses.magPct ?? 0) + (bonuses.magPct ?? 0);
    totalBonuses.defPct = (totalBonuses.defPct ?? 0) + (bonuses.defPct ?? 0);
    totalBonuses.hpPct = (totalBonuses.hpPct ?? 0) + (bonuses.hpPct ?? 0);
    totalBonuses.bossDmgPct = (totalBonuses.bossDmgPct ?? 0) + (bonuses.bossDmgPct ?? 0);
    totalBonuses.defPiercePct = (totalBonuses.defPiercePct ?? 0) + (bonuses.defPiercePct ?? 0);
    totalBonuses.critDmgPct = (totalBonuses.critDmgPct ?? 0) + (bonuses.critDmgPct ?? 0);

    return {
      slotIndex: slot.slotIndex,
      unlocked,
      heroId: slot.heroId,
      heroName: tpl.name,
      grade,
      badgeLevel: slot.badgeLevel ?? 0,
      insigniaLabel: `${grade}급 휘장 Lv.${slot.badgeLevel ?? 0} (공/책 +${bonuses.atkPct}% · 보공 +${bonuses.bossDmgPct}%)`,
      bonuses,
    };
  });

  return { slots, totalBonuses };
}

export interface UnionCoinShopItemDef {
  id: string;
  name: string;
  subtitle: string;
  coinCost: number;
  maxDailyOrTotal?: string;
  reward: {
    gold?: number;
    refinementStones?: number;
    promotionSeals?: number;
    masterBooks?: number;
    classManuals?: number;
    artifactExp?: number;
    trainingTokens?: number;
  };
}

export const UNION_COIN_SHOP_ITEMS: UnionCoinShopItemDef[] = [
  {
    id: 'union_shop_stones',
    name: '유니온 제련석 보급함',
    subtitle: '제련석 +8 · 은화 +600',
    coinCost: 35,
    reward: { refinementStones: 8, gold: 600 },
  },
  {
    id: 'union_shop_seals',
    name: '공격대 승급 인장함',
    subtitle: '승급 인장 +4 · 병종 교범 +4',
    coinCost: 50,
    reward: { promotionSeals: 4, classManuals: 4 },
  },
  {
    id: 'union_shop_master_books',
    name: '장인의 명장비결 두루마리',
    subtitle: '명장비결 +3 · 연무 증표 +25',
    coinCost: 70,
    reward: { masterBooks: 3, trainingTokens: 25 },
  },
  {
    id: 'union_shop_artifact_essence',
    name: '태초의 아티팩트 정수',
    subtitle: '유니온 아티팩트 경험치 +180',
    coinCost: 45,
    reward: { artifactExp: 180 },
  },
  {
    id: 'union_shop_war_chest',
    name: '전선 군자금 보급 궤짝',
    subtitle: '은화 +2,200 · 제련석 +5',
    coinCost: 55,
    reward: { gold: 2200, refinementStones: 5 },
  },
];

export const CHILD_STAGE_NAMES: Record<0 | 1 | 2 | 3, string> = {
  0: '유년기 (1단계)',
  1: '소년기 (2단계)',
  2: '청년기 (3단계)',
  3: '성인 · 가문 전승 (완성)',
};

export function checkLineageFirstGenRequirements(
  lineage: FamilyLineageDef,
  save: Pick<GameSaveState, 'roster'>
): {
  metAll: boolean;
  checks: {
    heroId: string;
    heroName: string;
    owned: boolean;
    level: number;
    tier: HeroPromotionTier;
    affection: number;
    passed: boolean;
  }[];
} {
  const checks = lineage.parentHeroIds.map((hid) => {
    const hero = save.roster[hid];
    const tpl = HERO_TEMPLATES[hid];
    const owned = Boolean(hero);
    const level = hero?.level ?? 0;
    const tier = hero?.promotionTier ?? 0;
    const affection = hero?.affection ?? 0;
    const passed =
      owned &&
      level >= lineage.requiredParentLevel &&
      tier >= lineage.requiredParentTier &&
      affection >= lineage.requiredAffection;
    return {
      heroId: hid,
      heroName: tpl?.name ?? hid,
      owned,
      level,
      tier,
      affection,
      passed,
    };
  });

  return {
    metAll: checks.every((c) => c.passed),
    checks,
  };
}

export function computeChildInheritedStats(
  lineage: FamilyLineageDef,
  save: Pick<GameSaveState, 'roster'>,
  childLevel = 1,
  stage: 0 | 1 | 2 | 3 = 0
): CoreStats {
  let str = 0;
  let int = 0;
  let ldr = 0;
  let agi = 0;
  const count = Math.max(1, lineage.parentHeroIds.length);
  for (const hid of lineage.parentHeroIds) {
    const h = save.roster[hid];
    const tpl = HERO_TEMPLATES[hid];
    if (h && tpl) {
      str += tpl.baseStats.str + (h.level - 1) * tpl.growthPerLevel.str + (h.allocatedStats?.str ?? 0);
      int += tpl.baseStats.int + (h.level - 1) * tpl.growthPerLevel.int + (h.allocatedStats?.int ?? 0);
      ldr += tpl.baseStats.ldr + (h.level - 1) * tpl.growthPerLevel.ldr + (h.allocatedStats?.ldr ?? 0);
      agi += tpl.baseStats.agi + (h.level - 1) * tpl.growthPerLevel.agi + (h.allocatedStats?.agi ?? 0);
    } else if (tpl) {
      str += tpl.baseStats.str;
      int += tpl.baseStats.int;
      ldr += tpl.baseStats.ldr;
      agi += tpl.baseStats.agi;
    }
  }
  const stageMult = 0.45 + stage * 0.18 + Math.max(0, childLevel - 1) * 0.03;
  return {
    str: Math.round((str / count) * stageMult),
    int: Math.round((int / count) * stageMult),
    ldr: Math.round((ldr / count) * stageMult),
    agi: Math.round((agi / count) * stageMult),
  };
}

export function createDefaultUnionPresets(): Record<string, UnionPresetState> {
  return {
    preset_1: { id: 'preset_1', name: '보스 공략 프리셋', innerOrder: [...DEFAULT_INNER_ORDER], placements: [] },
    preset_2: { id: 'preset_2', name: '사냥·성장 프리셋', innerOrder: ['ATK', 'MAG', 'HP', 'DEF'], placements: [] },
    preset_3: { id: 'preset_3', name: '철벽 방어 프리셋', innerOrder: ['DEF', 'HP', 'ATK', 'MAG'], placements: [] },
  };
}

export function createInitialFamilyChronicle(): FamilyChronicleState {
  return {
    children: {},
    unionBoardAssignments: {},
    unionCoins: 80,
    activePresetId: 'preset_1',
    presets: createDefaultUnionPresets(),
    pendingRaidCoins: 25,
    totalRaidCoinsClaimed: 0,
    artifact: createDefaultUnionArtifact(),
    champions: createDefaultUnionChampions(),
    unionShopPurchases: {},
  };
}

export function normalizeFamilyChronicle(raw?: Partial<FamilyChronicleState> | null): FamilyChronicleState {
  const base = createInitialFamilyChronicle();
  if (!raw) return base;
  const presets = { ...base.presets, ...(raw.presets ?? {}) };
  for (const key of ['preset_1', 'preset_2', 'preset_3']) {
    const p = presets[key];
    if (!p) {
      presets[key] = base.presets![key];
    } else {
      presets[key] = {
        id: key,
        name: p.name || base.presets![key].name,
        innerOrder: Array.isArray(p.innerOrder) && p.innerOrder.length === 4 ? p.innerOrder : [...DEFAULT_INNER_ORDER],
        placements: Array.isArray(p.placements) ? p.placements : [],
      };
    }
  }
  const activePresetId = presets[raw.activePresetId ?? 'preset_1'] ? (raw.activePresetId ?? 'preset_1') : 'preset_1';
  const defaultArtifact = createDefaultUnionArtifact();
  const artifact: UnionArtifactState = raw.artifact
    ? {
        level: Math.max(1, raw.artifact.level ?? 1),
        exp: Math.max(0, raw.artifact.exp ?? 0),
        crystals:
          Array.isArray(raw.artifact.crystals) && raw.artifact.crystals.length === 4
            ? raw.artifact.crystals
            : defaultArtifact.crystals,
      }
    : defaultArtifact;
  const champions =
    Array.isArray(raw.champions) && raw.champions.length === 6
      ? raw.champions.map((c, idx) => ({
          slotIndex: idx,
          heroId: c?.heroId ?? null,
          badgeLevel: Math.max(0, Math.min(5, c?.badgeLevel ?? 0)),
        }))
      : createDefaultUnionChampions();

  return {
    children: raw.children ?? {},
    unionBoardAssignments: raw.unionBoardAssignments ?? {},
    unionCoins: Math.max(0, raw.unionCoins ?? base.unionCoins),
    lastUnionSettleDay: raw.lastUnionSettleDay,
    activePresetId,
    presets,
    pendingRaidCoins: Math.max(0, raw.pendingRaidCoins ?? 0),
    totalRaidCoinsClaimed: Math.max(0, raw.totalRaidCoinsClaimed ?? 0),
    promotedRank: raw.promotedRank,
    artifact,
    champions,
    unionShopPurchases: raw.unionShopPurchases ?? {},
  };
}

export function computeUnionRaiderPower(
  roster: Record<string, HeroInstance>,
  children: Record<string, FamilyChildState>
): number {
  let power = 0;
  for (const h of Object.values(roster)) {
    const tpl = HERO_TEMPLATES[h.id];
    const gradeMult =
      tpl?.baseGrade === 'UR'
        ? 1.6
        : tpl?.baseGrade === 'EX'
        ? 1.45
        : tpl?.baseGrade === 'S'
        ? 1.25
        : tpl?.baseGrade === 'A'
        ? 1.05
        : 0.9;
    power += Math.round((h.level * 120 + (h.promotionTier ?? 0) * 450 + (h.legendAwakened ? 600 : 0)) * gradeMult);
  }
  for (const ch of Object.values(children)) {
    if (!ch.unlocked) continue;
    power += Math.round(ch.level * 150 + ch.stage * 500);
  }
  return power;
}

export interface UnionEvaluationResult {
  totalUnionLevel: number;
  heroUnionLevel: number;
  childUnionLevel: number;
  currentRank: UnionRankDef;
  nextRank: UnionRankDef | null;
  totalAssignedCount: number;
  maxBoardSlots: number;
  raiderPower: number;
  dailyRaidCoins: number;
  activePreset: UnionPresetState;
  zoneCellCounts: Record<UnionGridZoneId, number>;
  raiderCardsApplied: UnionMemberBlockInfo[];
  artifactEval: ReturnType<typeof evaluateUnionArtifact>;
  championEval: ReturnType<typeof evaluateUnionChampions>;
  sectorPower: Record<UnionSectorId, number>;
  bonuses: FamilyUnionBonuses;
}

export function evaluateFamilyUnion(
  save?: Pick<GameSaveState, 'roster' | 'familyChronicle'>
): UnionEvaluationResult {
  const roster = save?.roster ?? {};
  const fc = normalizeFamilyChronicle(save?.familyChronicle);

  const heroUnionLevel = Object.values(roster).reduce(
    (sum, h) => sum + Math.max(1, h.level) + (h.promotionTier ?? 0) * 3,
    0
  );
  const childUnionLevel = Object.values(fc.children ?? {})
    .filter((c) => c.unlocked)
    .reduce((sum, c) => sum + Math.max(1, c.level) + c.stage * 5, 0);

  const totalUnionLevel = heroUnionLevel + childUnionLevel;
  let rankByLevel = UNION_RANKS[0];
  for (let i = 0; i < UNION_RANKS.length; i++) {
    if (totalUnionLevel >= UNION_RANKS[i].requiredUnionLevel) {
      rankByLevel = UNION_RANKS[i];
    }
  }
  const effectiveRankNum = Math.max(rankByLevel.rank, fc.promotedRank ?? 1);
  const currentRank =
    UNION_RANKS.find((r) => r.rank === effectiveRankNum) ?? UNION_RANKS[UNION_RANKS.length - 1];
  const nextRank = UNION_RANKS.find((r) => r.rank === currentRank.rank + 1) ?? null;

  const activePreset = fc.presets?.[fc.activePresetId ?? 'preset_1'] ?? createDefaultUnionPresets().preset_1;

  const zoneCellCounts: Record<UnionGridZoneId, number> = {
    ATK: 0,
    MAG: 0,
    DEF: 0,
    HP: 0,
    CRIT_RATE: 0,
    CRIT_DMG: 0,
    DEF_PIERCE: 0,
    BOSS_DMG: 0,
    EVADE: 0,
    MAG_DEF: 0,
    DMG_RED: 0,
    EXP_GOLD: 0,
  };

  const sectorPower: Record<UnionSectorId, number> = {
    ATK: 0,
    MAG: 0,
    DEF: 0,
    HP: 0,
    CRIT: 0,
    EVADE: 0,
    MAG_DEF: 0,
    DMG_RED: 0,
  };

  const raiderCardsApplied: UnionMemberBlockInfo[] = [];
  const seenGridMembers = new Set<string>();
  const occupiedCells = new Set<string>();
  let gridAssignedCount = 0;

  for (const placement of activePreset.placements) {
    if (gridAssignedCount >= currentRank.maxBoardSlots) break;
    if (seenGridMembers.has(placement.memberId)) continue;
    const info = getUnionMemberBlockInfo(placement.memberId, roster, fc.children);
    if (!info) continue;
    const cells = getPlacementAbsoluteCells(placement, roster, fc.children);
    const valid =
      cells.length > 0 &&
      cells.every(
        ([r, c]) =>
          r >= 0 &&
          r < UNION_GRID_ROWS &&
          c >= 0 &&
          c < UNION_GRID_COLS &&
          !occupiedCells.has(`${r},${c}`) &&
          isGridZoneUnlocked(getGridZoneAtCell(r, c, activePreset.innerOrder), currentRank.unlockedOuterTier)
      );
    if (!valid) continue;

    seenGridMembers.add(placement.memberId);
    gridAssignedCount += 1;
    raiderCardsApplied.push(info);
    for (const [r, c] of cells) {
      occupiedCells.add(`${r},${c}`);
      const zone = getGridZoneAtCell(r, c, activePreset.innerOrder);
      zoneCellCounts[zone] += 1;
      sectorPower[UNION_ZONE_META[zone].legacySectorId] += 1;
    }
  }

  // Legacy unionBoardAssignments fallback (ensures backward compatibility if grid placements aren't populated)
  let legacyAssignedCount = 0;
  if (gridAssignedCount === 0) {
    const seenLegacy = new Set<string>();
    for (const sec of UNION_SECTORS) {
      const list = fc.unionBoardAssignments?.[sec.id] ?? [];
      for (const memberId of list) {
        if (legacyAssignedCount >= currentRank.maxBoardSlots) break;
        if (seenLegacy.has(memberId)) continue;
        const info = getUnionMemberBlockInfo(memberId, roster, fc.children);
        if (!info) continue;
        seenLegacy.add(memberId);
        legacyAssignedCount += 1;
        sectorPower[sec.id] += info.power;
        raiderCardsApplied.push(info);
      }
    }
  }

  const totalAssignedCount = gridAssignedCount > 0 ? gridAssignedCount : legacyAssignedCount;
  const raiderPower = computeUnionRaiderPower(roster, fc.children);
  const dailyRaidCoins = Math.max(12, Math.round(raiderPower / 180) + totalAssignedCount * 4);

  const artifactEval = evaluateUnionArtifact(fc.artifact);
  const championEval = evaluateUnionChampions(fc.champions, roster, currentRank.championSlots);

  const rankPassive = Math.max(0, currentRank.rank - 1);

  // Sum grid cell occupation bonuses (or legacy sectorPower if grid empty)
  let atkPct = rankPassive * 1.5 + zoneCellCounts.ATK * 1.5 + (gridAssignedCount === 0 ? sectorPower.ATK * 1.5 : 0);
  let magPct = rankPassive * 1.5 + zoneCellCounts.MAG * 1.5 + (gridAssignedCount === 0 ? sectorPower.MAG * 1.5 : 0);
  let defPct = rankPassive * 1.5 + zoneCellCounts.DEF * 1.5 + (gridAssignedCount === 0 ? sectorPower.DEF * 1.5 : 0);
  let hpPct = rankPassive * 1.5 + zoneCellCounts.HP * 1.8 + (gridAssignedCount === 0 ? sectorPower.HP * 1.6 : 0);
  let critRatePct = zoneCellCounts.CRIT_RATE * 1.0 + (gridAssignedCount === 0 ? sectorPower.CRIT * 0.8 : 0);
  let critDmgPct = zoneCellCounts.CRIT_DMG * 2.0 + (gridAssignedCount === 0 ? sectorPower.CRIT * 2.0 : 0);
  let evadePct = zoneCellCounts.EVADE * 0.8 + (gridAssignedCount === 0 ? sectorPower.EVADE * 0.8 : 0);
  let magDef = rankPassive * 3 + zoneCellCounts.MAG_DEF * 3.5 + (gridAssignedCount === 0 ? sectorPower.MAG_DEF * 3.5 : 0);
  let dmgReductionPct = zoneCellCounts.DMG_RED * 0.7 + (gridAssignedCount === 0 ? sectorPower.DMG_RED * 0.7 : 0);
  let stunAccuracyPct = zoneCellCounts.EVADE * 1.0 + (gridAssignedCount === 0 ? sectorPower.EVADE * 1.0 : 0);
  let stunResistPct = zoneCellCounts.MAG_DEF * 1.0 + (gridAssignedCount === 0 ? sectorPower.MAG_DEF * 1.2 : 0);
  let defPiercePct = zoneCellCounts.DEF_PIERCE * 1.2;
  let bossDmgPct = zoneCellCounts.BOSS_DMG * 1.5;
  let goldBonusPct = currentRank.goldIncomeBonusPct + zoneCellCounts.EXP_GOLD * 2.0;
  let expBonusPct = zoneCellCounts.EXP_GOLD * 2.0;

  // Add Raider Card unique passives
  for (const card of raiderCardsApplied) {
    atkPct += card.cardBonuses.atkPct ?? 0;
    magPct += card.cardBonuses.magPct ?? 0;
    defPct += card.cardBonuses.defPct ?? 0;
    hpPct += card.cardBonuses.hpPct ?? 0;
    critRatePct += card.cardBonuses.critRatePct ?? 0;
    critDmgPct += card.cardBonuses.critDmgPct ?? 0;
    evadePct += card.cardBonuses.evadePct ?? 0;
    magDef += card.cardBonuses.magDef ?? 0;
    dmgReductionPct += card.cardBonuses.dmgReductionPct ?? 0;
    stunAccuracyPct += card.cardBonuses.stunAccuracyPct ?? 0;
    stunResistPct += card.cardBonuses.stunResistPct ?? 0;
    defPiercePct += card.cardBonuses.defPiercePct ?? 0;
    bossDmgPct += card.cardBonuses.bossDmgPct ?? 0;
    goldBonusPct += card.cardBonuses.goldBonusPct ?? 0;
    expBonusPct += card.cardBonuses.expBonusPct ?? 0;
  }

  // Add Union Artifact bonuses
  atkPct += artifactEval.bonuses.atkPct ?? 0;
  magPct += artifactEval.bonuses.magPct ?? 0;
  critRatePct += artifactEval.bonuses.critRatePct ?? 0;
  critDmgPct += artifactEval.bonuses.critDmgPct ?? 0;
  defPiercePct += artifactEval.bonuses.defPiercePct ?? 0;
  bossDmgPct += artifactEval.bonuses.bossDmgPct ?? 0;
  magDef += artifactEval.bonuses.magDef ?? 0;
  dmgReductionPct += artifactEval.bonuses.dmgReductionPct ?? 0;
  goldBonusPct += artifactEval.bonuses.goldBonusPct ?? 0;
  expBonusPct += artifactEval.bonuses.expBonusPct ?? 0;

  // Add Union Champion Insignia bonuses
  atkPct += championEval.totalBonuses.atkPct ?? 0;
  magPct += championEval.totalBonuses.magPct ?? 0;
  defPct += championEval.totalBonuses.defPct ?? 0;
  hpPct += championEval.totalBonuses.hpPct ?? 0;
  critDmgPct += championEval.totalBonuses.critDmgPct ?? 0;
  bossDmgPct += championEval.totalBonuses.bossDmgPct ?? 0;
  defPiercePct += championEval.totalBonuses.defPiercePct ?? 0;

  return {
    totalUnionLevel,
    heroUnionLevel,
    childUnionLevel,
    currentRank,
    nextRank,
    totalAssignedCount,
    maxBoardSlots: currentRank.maxBoardSlots,
    raiderPower,
    dailyRaidCoins,
    activePreset,
    zoneCellCounts,
    raiderCardsApplied,
    artifactEval,
    championEval,
    sectorPower,
    bonuses: {
      atkPct: Math.round(atkPct * 10) / 10,
      magPct: Math.round(magPct * 10) / 10,
      defPct: Math.round(defPct * 10) / 10,
      hpPct: Math.round(hpPct * 10) / 10,
      critRatePct: Math.round(critRatePct * 10) / 10,
      critDmgPct: Math.round(critDmgPct * 10) / 10,
      evadePct: Math.round(evadePct * 10) / 10,
      magDef: Math.round(magDef),
      dmgReductionPct: Math.round(dmgReductionPct * 10) / 10,
      stunAccuracyPct: Math.round(stunAccuracyPct * 10) / 10,
      stunResistPct: Math.round(stunResistPct * 10) / 10,
      goldBonusPct: Math.round(goldBonusPct * 10) / 10,
      defPiercePct: Math.round(defPiercePct * 10) / 10,
      bossDmgPct: Math.round(bossDmgPct * 10) / 10,
      expBonusPct: Math.round(expBonusPct * 10) / 10,
    },
  };
}
