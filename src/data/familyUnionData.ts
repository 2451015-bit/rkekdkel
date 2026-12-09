import { HERO_TEMPLATES } from './gameData';
import {
  CoreStats,
  FamilyChildState,
  FamilyChronicleState,
  FamilyUnionBonuses,
  GameSaveState,
  HeroPromotionTier,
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
    unionBonusNote: '유니온 배치 시 책략 · 마법방어 · 스턴적중 강화',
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
    unionBonusNote: '유니온 배치 시 전군 공/책 및 마법방어 균형 증폭',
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
    unionBonusNote: '유니온 배치 시 공격·회피·치명타·스턴 저항 전방위 증폭',
    description: '노식의 동문 공손찬과 상산 조자룡의 백마 기병혼을 잇는 최상위 혈통입니다.',
  },
];

export interface UnionRankDef {
  rank: number;
  title: string;
  tierGroup: '노비스' | '베테랑' | '마스터' | '그랜드마스터' | '슈프림';
  requiredUnionLevel: number;
  maxBoardSlots: number;
  goldIncomeBonusPct: number;
  color: string;
}

export const UNION_RANKS: UnionRankDef[] = [
  { rank: 1, title: '노비스 유니온 Ⅰ', tierGroup: '노비스', requiredUnionLevel: 0, maxBoardSlots: 2, goldIncomeBonusPct: 5, color: '#94A3B8' },
  { rank: 2, title: '노비스 유니온 Ⅱ', tierGroup: '노비스', requiredUnionLevel: 18, maxBoardSlots: 3, goldIncomeBonusPct: 10, color: '#60A5FA' },
  { rank: 3, title: '베테랑 유니온 Ⅰ', tierGroup: '베테랑', requiredUnionLevel: 38, maxBoardSlots: 4, goldIncomeBonusPct: 16, color: '#34D399' },
  { rank: 4, title: '베테랑 유니온 Ⅱ', tierGroup: '베테랑', requiredUnionLevel: 65, maxBoardSlots: 5, goldIncomeBonusPct: 22, color: '#5EEAD4' },
  { rank: 5, title: '마스터 유니온 Ⅰ', tierGroup: '마스터', requiredUnionLevel: 100, maxBoardSlots: 6, goldIncomeBonusPct: 30, color: '#C084FC' },
  { rank: 6, title: '마스터 유니온 Ⅱ', tierGroup: '마스터', requiredUnionLevel: 145, maxBoardSlots: 7, goldIncomeBonusPct: 38, color: '#E879F9' },
  { rank: 7, title: '그랜드마스터 유니온', tierGroup: '그랜드마스터', requiredUnionLevel: 200, maxBoardSlots: 8, goldIncomeBonusPct: 48, color: '#F59E0B' },
  { rank: 8, title: '슈프림 패업 유니온', tierGroup: '슈프림', requiredUnionLevel: 280, maxBoardSlots: 10, goldIncomeBonusPct: 60, color: '#FF5E3A' },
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

export interface UnionEvaluationResult {
  totalUnionLevel: number;
  heroUnionLevel: number;
  childUnionLevel: number;
  currentRank: UnionRankDef;
  nextRank: UnionRankDef | null;
  totalAssignedCount: number;
  maxBoardSlots: number;
  sectorPower: Record<UnionSectorId, number>;
  bonuses: FamilyUnionBonuses;
}

export function createInitialFamilyChronicle(): FamilyChronicleState {
  return {
    children: {},
    unionBoardAssignments: {},
    unionCoins: 0,
  };
}

export function evaluateFamilyUnion(
  save?: Pick<GameSaveState, 'roster' | 'familyChronicle'>
): UnionEvaluationResult {
  const roster = save?.roster ?? {};
  const fc = save?.familyChronicle ?? createInitialFamilyChronicle();

  const heroUnionLevel = Object.values(roster).reduce(
    (sum, h) => sum + Math.max(1, h.level) + (h.promotionTier ?? 0) * 3,
    0
  );
  const childUnionLevel = Object.values(fc.children ?? {})
    .filter((c) => c.unlocked)
    .reduce((sum, c) => sum + Math.max(1, c.level) + c.stage * 5, 0);

  const totalUnionLevel = heroUnionLevel + childUnionLevel;
  let currentRank = UNION_RANKS[0];
  let nextRank: UnionRankDef | null = UNION_RANKS[1] ?? null;
  for (let i = 0; i < UNION_RANKS.length; i++) {
    if (totalUnionLevel >= UNION_RANKS[i].requiredUnionLevel) {
      currentRank = UNION_RANKS[i];
      nextRank = UNION_RANKS[i + 1] ?? null;
    }
  }

  const getMemberPower = (memberId: string): number => {
    if (memberId.startsWith('child_')) {
      const lineageId = memberId.replace(/^child_/, '');
      const ch = fc.children?.[lineageId];
      if (!ch || !ch.unlocked) return 0;
      return Math.max(1, Math.round(1 + ch.level * 0.35 + ch.stage * 2.5));
    }
    const h = roster[memberId];
    if (!h) return 0;
    return Math.max(1, Math.round(1 + h.level * 0.25 + (h.promotionTier ?? 0) * 1.5));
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

  const seenAssigned = new Set<string>();
  let totalAssignedCount = 0;
  for (const sec of UNION_SECTORS) {
    const list = fc.unionBoardAssignments?.[sec.id] ?? [];
    for (const memberId of list) {
      if (totalAssignedCount >= currentRank.maxBoardSlots) break;
      if (seenAssigned.has(memberId)) continue;
      const pwr = getMemberPower(memberId);
      if (pwr <= 0) continue;
      seenAssigned.add(memberId);
      totalAssignedCount += 1;
      sectorPower[sec.id] += pwr;
    }
  }

  const rankPassive = Math.max(0, currentRank.rank - 1);
  return {
    totalUnionLevel,
    heroUnionLevel,
    childUnionLevel,
    currentRank,
    nextRank,
    totalAssignedCount,
    maxBoardSlots: currentRank.maxBoardSlots,
    sectorPower,
    bonuses: {
      atkPct: Math.round((rankPassive * 1.5 + sectorPower.ATK * 1.5) * 10) / 10,
      magPct: Math.round((rankPassive * 1.5 + sectorPower.MAG * 1.5) * 10) / 10,
      defPct: Math.round((rankPassive * 1.5 + sectorPower.DEF * 1.5) * 10) / 10,
      hpPct: Math.round((rankPassive * 1.5 + sectorPower.HP * 1.6) * 10) / 10,
      critRatePct: Math.round(sectorPower.CRIT * 0.8 * 10) / 10,
      critDmgPct: Math.round(sectorPower.CRIT * 2),
      evadePct: Math.round(sectorPower.EVADE * 0.8 * 10) / 10,
      magDef: Math.round(rankPassive * 3 + sectorPower.MAG_DEF * 3.5),
      dmgReductionPct: Math.round(sectorPower.DMG_RED * 0.7 * 10) / 10,
      stunAccuracyPct: Math.round(sectorPower.EVADE * 1.0 * 10) / 10,
      stunResistPct: Math.round(sectorPower.MAG_DEF * 1.2 * 10) / 10,
      goldBonusPct: currentRank.goldIncomeBonusPct,
    },
  };
}
