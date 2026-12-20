import type {
  HistoricalBondCategory,
  ModernUnionCategory,
  UnifiedBonusPayload,
} from '../types/game';
import { HERO_TEMPLATES, makePairKey } from './gameData';

export interface HistoricalBondDef {
  id: string;
  title: string;
  category: HistoricalBondCategory;
  members: string[];
  description: string;
  flavor: string;
  bonuses: UnifiedBonusPayload;
  /** 기존 bonds[pairKey] 마이그레이션 및 숙적 중복 방지용 쌍 목록 */
  pairKeys?: string[];
  rewardGold: number;
  rewardTickets?: number;
  rewardSeals?: number;
}

export interface HeroComboCollectionDef {
  id: string;
  title: string;
  subtitle: string;
  members: string[];
  bonuses: UnifiedBonusPayload;
  rewardGold: number;
  rewardWine?: number;
  sourceHint: string;
}

export interface ModernUnionGroupDef {
  id: string;
  title: string;
  category: ModernUnionCategory;
  members: string[];
  minRequired: number;
  description: string;
  bonuses: UnifiedBonusPayload;
  rewardGold: number;
  rewardSeals?: number;
  sourceHint: string;
}

export interface HeroCollectionEntry {
  heroId: string;
  roleTag: string;
  bonuses: UnifiedBonusPayload;
  bonusLabel: string;
  sourceHint: string;
}

export const BOND_CATEGORY_META: Record<
  HistoricalBondCategory,
  { label: string; color: string; bg: string; border: string }
> = {
  HISTORICAL: {
    label: '역사',
    color: '#F5D689',
    bg: '#2A2013',
    border: '#C99C4A',
  },
  IF: {
    label: 'IF',
    color: '#A78BFA',
    bg: '#1E162B',
    border: '#7C3AED',
  },
  FACTION: {
    label: '세력',
    color: '#60A5FA',
    bg: '#131D2B',
    border: '#3B82F6',
  },
  RIVAL: {
    label: '숙적',
    color: '#F87171',
    bg: '#2B1515',
    border: '#DC2626',
  },
  GROUP: {
    label: '단체',
    color: '#6EE7B7',
    bg: '#13261E',
    border: '#10B981',
  },
};

export const UNION_CATEGORY_META: Record<
  ModernUnionCategory,
  { label: string; color: string; bg: string; border: string }
> = {
  FACTION: {
    label: '세력',
    color: '#60A5FA',
    bg: '#131D2B',
    border: '#3B82F6',
  },
  ERA: {
    label: '시대',
    color: '#FBBF24',
    bg: '#2A2112',
    border: '#D97706',
  },
  EVENT: {
    label: '전투·사건',
    color: '#FB923C',
    bg: '#2B1A12',
    border: '#EA580C',
  },
  ROLE: {
    label: '병과·역할',
    color: '#6EE7B7',
    bg: '#13261E',
    border: '#10B981',
  },
  RIVAL: {
    label: '숙적 구도',
    color: '#F87171',
    bg: '#2B1515',
    border: '#DC2626',
  },
};

function makePairKeysForMembers(members: string[]): string[] {
  const keys: string[] = [];
  for (let i = 0; i < members.length; i += 1) {
    for (let j = i + 1; j < members.length; j += 1) {
      keys.push(makePairKey(members[i], members[j]));
    }
  }
  return keys;
}

export function formatBonusPayloadShort(b: UnifiedBonusPayload): string {
  const parts: string[] = [];
  if (b.coreStr) parts.push(`무 +${b.coreStr}`);
  if (b.coreInt) parts.push(`지 +${b.coreInt}`);
  if (b.coreLdr) parts.push(`통 +${b.coreLdr}`);
  if (b.coreAgi) parts.push(`속 +${b.coreAgi}`);
  if (b.atkPct) parts.push(`물공 +${b.atkPct}%`);
  if (b.magPct) parts.push(`책략 +${b.magPct}%`);
  if (b.defPct) parts.push(`방어 +${b.defPct}%`);
  if (b.hpPct) parts.push(`병력 +${b.hpPct}%`);
  if (b.critBonus) parts.push(`치명 +${b.critBonus}%`);
  if (b.critDmgPct) parts.push(`치명피해 +${b.critDmgPct}%`);
  if (b.evadeBonus) parts.push(`회피 +${b.evadeBonus}%`);
  if (b.magDef) parts.push(`마방 +${b.magDef}`);
  if (b.spPerTurn) parts.push(`기력회복 +${b.spPerTurn}`);
  if (b.armorPiercePct) parts.push(`방관 +${b.armorPiercePct}%`);
  if (b.dmgReductionPct) parts.push(`피해감소 +${b.dmgReductionPct}%`);
  return parts.join(' · ') || '보너스 없음';
}

/**
 * 79명 전체 장수의 역할·속성·세력에 맞춘 소규모 영구 최초 획득 컬렉션 보너스
 * (모든 장수가 공격력만 올려주지 않도록 역할별 차별화)
 */
const HERO_COLLECTION_OVERRIDES: Partial<
  Record<string, { roleTag: string; bonuses: UnifiedBonusPayload; sourceHint?: string }>
> = {
  // 촉한 핵심
  liubei: { roleTag: '인덕 군주', bonuses: { hpPct: 1, coreLdr: 1 }, sourceHint: '초기 지급 · 명장 모집' },
  guanyu: { roleTag: '파죽 무성', bonuses: { atkPct: 1, armorPiercePct: 1 }, sourceHint: '초기 지급 · 명장 모집' },
  zhangfei: { roleTag: '선봉 철벽', bonuses: { defPct: 1, hpPct: 1 }, sourceHint: '초기 지급 · 명장 모집' },
  zhugeliang: { roleTag: '와룡 책사', bonuses: { magPct: 1, magDef: 2 }, sourceHint: '명장 모집 · 전장 보상' },
  zhaoyun: { roleTag: '단기 회피', bonuses: { evadeBonus: 1, coreAgi: 1 }, sourceHint: '초기 지급 · 명장 모집' },
  machao: { roleTag: '서량 기병', bonuses: { critBonus: 1, atkPct: 1 }, sourceHint: '명장 모집 · 전장 보상' },
  huangzhong: { roleTag: '백발 명궁', bonuses: { critDmgPct: 2, coreStr: 1 }, sourceHint: '명장 모집' },
  weiyan: { roleTag: '광기 돌격', bonuses: { armorPiercePct: 1, critBonus: 1 }, sourceHint: '명장 모집' },
  fazheng: { roleTag: '기략 참모', bonuses: { magPct: 1, critBonus: 1 }, sourceHint: '명장 모집' },
  huangyueying: { roleTag: '기관 장인', bonuses: { magDef: 3, defPct: 1 }, sourceHint: '명장 모집' },
  jiangwei: { roleTag: '북벌 계승', bonuses: { coreInt: 1, coreStr: 1 }, sourceHint: '명장 모집' },
  pangtong: { roleTag: '봉추 화계', bonuses: { magPct: 1, armorPiercePct: 1 }, sourceHint: '명장 모집' },
  zhangxingcai: { roleTag: '호위 방패', bonuses: { defPct: 1, dmgReductionPct: 1 }, sourceHint: '명장 모집' },
  guanyinping: { roleTag: '청룡 후예', bonuses: { atkPct: 1, coreAgi: 1 }, sourceHint: '명장 모집' },
  liuxue: { roleTag: '은밀 명궁', bonuses: { evadeBonus: 1, critDmgPct: 2 }, sourceHint: '명장 모집' },
  jiangwan: { roleTag: '치국 내정', bonuses: { hpPct: 1, magDef: 2 }, sourceHint: '명장 모집' },
  feiyi: { roleTag: '조율 외교', bonuses: { magDef: 2, dmgReductionPct: 1 }, sourceHint: '명장 모집' },
  guanping: { roleTag: '충의 호위', bonuses: { defPct: 1, coreLdr: 1 }, sourceHint: '명장 모집' },
  zhoucang: { roleTag: '강건 호송', bonuses: { hpPct: 1, defPct: 1 }, sourceHint: '상점 · 명장 모집' },
  wangping: { roleTag: '무당 수성', bonuses: { dmgReductionPct: 1, defPct: 1 }, sourceHint: '명장 모집' },

  // 조위 핵심
  caocao: { roleTag: '난세 패주', bonuses: { coreLdr: 1, magPct: 1 }, sourceHint: '명장 모집 · 천장' },
  simayi: { roleTag: '낭고 책사', bonuses: { magDef: 3, critBonus: 1 }, sourceHint: '명장 모집' },
  zhangliao: { roleTag: '합비 선봉', bonuses: { critBonus: 1, evadeBonus: 1 }, sourceHint: '명장 모집' },
  zhanghe: { roleTag: '교묘 변진', bonuses: { evadeBonus: 1, coreAgi: 1 }, sourceHint: '명장 모집' },
  xuhuang: { roleTag: '철군 중장', bonuses: { armorPiercePct: 1, defPct: 1 }, sourceHint: '명장 모집' },
  xunyu: { roleTag: '왕좌 재상', bonuses: { magDef: 3, hpPct: 1 }, sourceHint: '명장 모집' },
  jiaxu: { roleTag: '독사 모사', bonuses: { armorPiercePct: 1, magPct: 1 }, sourceHint: '명장 모집' },
  guojia: { roleTag: '귀재 책사', bonuses: { critDmgPct: 2, magPct: 1 }, sourceHint: '명장 모집' },
  zhenji: { roleTag: '낙신 지원', bonuses: { magDef: 2, evadeBonus: 1 }, sourceHint: '명장 모집' },
  wangyuanji: { roleTag: '혜안 참모', bonuses: { coreInt: 1, magDef: 2 }, sourceHint: '명장 모집' },
  xuchu: { roleTag: '호치 철갑', bonuses: { hpPct: 1, dmgReductionPct: 1 }, sourceHint: '명장 모집' },
  caoren: { roleTag: '철옹성주', bonuses: { defPct: 1, dmgReductionPct: 1 }, sourceHint: '명장 모집' },
  dianwei: { roleTag: '악래 호위', bonuses: { atkPct: 1, hpPct: 1 }, sourceHint: '명장 모집' },
  pangde: { roleTag: '관구 결사', bonuses: { critBonus: 1, armorPiercePct: 1 }, sourceHint: '명장 모집' },
  haozhao: { roleTag: '진창 수성', bonuses: { defPct: 1, magDef: 2 }, sourceHint: '명장 모집' },
  dianling: { roleTag: '청운 기습', bonuses: { coreAgi: 1, critDmgPct: 2 }, sourceHint: '명장 모집' },
  tianyu: { roleTag: '변경 수호', bonuses: { coreLdr: 1, defPct: 1 }, sourceHint: '명장 모집' },
  yuejin: { roleTag: '선등 돌격', bonuses: { coreAgi: 1, atkPct: 1 }, sourceHint: '명장 모집' },
  yujin: { roleTag: '엄격 군율', bonuses: { defPct: 1, hpPct: 1 }, sourceHint: '상점 · 명장 모집' },
  manchong: { roleTag: '성채 방비', bonuses: { dmgReductionPct: 1, magDef: 2 }, sourceHint: '명장 모집' },
  lidian: { roleTag: '지략 선봉', bonuses: { coreInt: 1, defPct: 1 }, sourceHint: '명장 모집' },

  // 동오 핵심
  sunquan: { roleTag: '강동 제왕', bonuses: { coreLdr: 1, hpPct: 1 }, sourceHint: '명장 모집' },
  zhouyu: { roleTag: '미주랑 화공', bonuses: { magPct: 1, critBonus: 1 }, sourceHint: '명장 모집' },
  sunshangxiang: { roleTag: '궁요희', bonuses: { critBonus: 1, coreAgi: 1 }, sourceHint: '명장 모집' },
  luxun: { roleTag: '연영 도독', bonuses: { magPct: 1, evadeBonus: 1 }, sourceHint: '명장 모집' },
  lumeng: { roleTag: '백의 도강', bonuses: { coreInt: 1, defPct: 1 }, sourceHint: '명장 모집' },
  lusu: { roleTag: '동맹 외교', bonuses: { hpPct: 1, magDef: 2 }, sourceHint: '명장 모집' },
  zhoutai: { roleTag: '혈전 호위', bonuses: { dmgReductionPct: 1, hpPct: 1 }, sourceHint: '명장 모집' },
  daqiao: { roleTag: '강동 선녀', bonuses: { magDef: 2, hpPct: 1 }, sourceHint: '명장 모집' },
  xiaoqiao: { roleTag: '홍염 가무', bonuses: { evadeBonus: 1, critBonus: 1 }, sourceHint: '명장 모집' },
  lyulin: { roleTag: '수군 신성', bonuses: { evadeBonus: 1, magPct: 1 }, sourceHint: '명장 모집' },
  xusheng: { roleTag: '의성 수비', bonuses: { defPct: 1, dmgReductionPct: 1 }, sourceHint: '명장 모집' },
  taishici: { roleTag: '강호 명궁', bonuses: { critDmgPct: 2, atkPct: 1 }, sourceHint: '명장 모집' },
  ganning: { roleTag: '금범 기습', bonuses: { critBonus: 1, armorPiercePct: 1 }, sourceHint: '명장 모집' },
  dingfeng: { roleTag: '설중 기습', bonuses: { coreAgi: 1, armorPiercePct: 1 }, sourceHint: '명장 모집' },
  chengpu: { roleTag: '노장 통솔', bonuses: { coreLdr: 1, defPct: 1 }, sourceHint: '명장 모집' },
  lingtong: { roleTag: '경장 돌파', bonuses: { evadeBonus: 1, atkPct: 1 }, sourceHint: '명장 모집' },
  huanggai: { roleTag: '고육 화선', bonuses: { hpPct: 1, magPct: 1 }, sourceHint: '명장 모집' },
  suyeonhwa: { roleTag: '청련 화희', bonuses: { critBonus: 1, magPct: 1 }, sourceHint: '명장 모집' },
  xuezong: { roleTag: '강동 문신', bonuses: { magDef: 2, coreInt: 1 }, sourceHint: '명장 모집' },
  xuexu: { roleTag: '설가 선봉', bonuses: { atkPct: 1, defPct: 1 }, sourceHint: '명장 모집' },
  xueying: { roleTag: '설가 학사', bonuses: { magDef: 2, hpPct: 1 }, sourceHint: '명장 모집' },
  xuesolan: { roleTag: '홍연 화궁', bonuses: { critDmgPct: 2, magPct: 1 }, sourceHint: '명장 모집' },

  // 군웅 & EX
  lubu: { roleTag: '천하 무쌍', bonuses: { atkPct: 1, critDmgPct: 2 }, sourceHint: '명장 모집 · 천장' },
  diaochan: { roleTag: '경국 미인', bonuses: { evadeBonus: 1, magDef: 2 }, sourceHint: '명장 모집' },
  dongzhuo: { roleTag: '포악 호족', bonuses: { hpPct: 1, defPct: 1 }, sourceHint: '명장 모집' },
  wangyun: { roleTag: '연환 지사', bonuses: { coreInt: 1, magDef: 2 }, sourceHint: '상점 · 명장 모집' },
  gongsunzan: { roleTag: '백마 장군', bonuses: { coreAgi: 1, critBonus: 1 }, sourceHint: '명장 모집' },
  lyujun: { roleTag: '적염 신장', bonuses: { atkPct: 1, magPct: 1 }, sourceHint: '명장 모집' },
  lvlingqi: { roleTag: '비장 전희', bonuses: { critBonus: 1, coreStr: 1 }, sourceHint: '명장 모집' },
  juyi: { roleTag: '선등 사수', bonuses: { armorPiercePct: 1, atkPct: 1 }, sourceHint: '명장 모집' },
  zhangliang: { roleTag: '황건 인장', bonuses: { magPct: 1, hpPct: 1 }, sourceHint: '명장 모집' },
  chengong: { roleTag: '비운 참모', bonuses: { coreInt: 1, armorPiercePct: 1 }, sourceHint: '명장 모집' },
  gaoshun: { roleTag: '함진영장', bonuses: { defPct: 1, dmgReductionPct: 1 }, sourceHint: '명장 모집' },
  baekli: { roleTag: '천명 검객', bonuses: { evadeBonus: 1, critDmgPct: 3 }, sourceHint: '천명 모집' },
  seolcheonga: { roleTag: '빙결 선녀', bonuses: { magDef: 3, magPct: 1 }, sourceHint: '천명 모집' },
  wimugeuk: { roleTag: '무극 패왕', bonuses: { armorPiercePct: 2, coreStr: 1 }, sourceHint: '천명 모집' },
  hwaryeonhui: { roleTag: '화련 여제', bonuses: { critBonus: 1, critDmgPct: 3 }, sourceHint: '천명 모집' },
  xuchu_paladin: { roleTag: '성기사 호치', bonuses: { dmgReductionPct: 2, hpPct: 1 }, sourceHint: '천명 모집' },
  diaochan_shingi: { roleTag: '비연 검희', bonuses: { critBonus: 2, evadeBonus: 1 }, sourceHint: '천명 모집' },
};

export function getHeroCollectionEntry(heroId: string): HeroCollectionEntry {
  const tpl = HERO_TEMPLATES[heroId];
  const ov = HERO_COLLECTION_OVERRIDES[heroId];
  if (ov) {
    return {
      heroId,
      roleTag: ov.roleTag,
      bonuses: ov.bonuses,
      bonusLabel: formatBonusPayloadShort(ov.bonuses),
      sourceHint: ov.sourceHint ?? '명장 모집 · 상점',
    };
  }
  const el = tpl?.element ?? 'METAL';
  const fallback: UnifiedBonusPayload =
    el === 'WATER'
      ? { magDef: 2 }
      : el === 'EARTH'
      ? { defPct: 1 }
      : el === 'WOOD'
      ? { hpPct: 1 }
      : el === 'FIRE'
      ? { critBonus: 1 }
      : { armorPiercePct: 1 };
  return {
    heroId,
    roleTag: tpl?.title ?? '무장',
    bonuses: fallback,
    bonusLabel: formatBonusPayloadShort(fallback),
    sourceHint: '명장 모집 · 전장 보상',
  };
}

export const ALL_HERO_COLLECTION_ENTRIES: HeroCollectionEntry[] = Object.keys(HERO_TEMPLATES).map(
  (id) => getHeroCollectionEntry(id)
);

/**
 * 장수 조합 컬렉션 (최초 획득 기록만으로 자동 해금, 중복 조각 소모 없음)
 * 인연(HISTORICAL_BOND_DEFS)과 보너스 성격을 달리하여 중복 과다 적립 방지
 */
export const HERO_COMBO_COLLECTIONS: HeroComboCollectionDef[] = [
  {
    id: 'col_peach_brothers',
    title: '도원 형제의 첫걸음',
    subtitle: '유비 · 관우 · 장비 최초 영입 완료',
    members: ['liubei', 'guanyu', 'zhangfei'],
    bonuses: { dmgReductionPct: 2, magDef: 3 },
    rewardGold: 2200,
    rewardWine: 3,
    sourceHint: '초기 지급 · 명장 모집',
  },
  {
    id: 'col_five_tigers',
    title: '오호대장군 명부',
    subtitle: '관우 · 장비 · 조운 · 마초 · 황충',
    members: ['guanyu', 'zhangfei', 'zhaoyun', 'machao', 'huangzhong'],
    bonuses: { critDmgPct: 4, armorPiercePct: 2 },
    rewardGold: 5000,
    rewardWine: 5,
    sourceHint: '명장 모집 · 천장',
  },
  {
    id: 'col_shu_brains',
    title: '와룡과 봉추의 서재',
    subtitle: '제갈량 · 방통 · 법정',
    members: ['zhugeliang', 'pangtong', 'fazheng'],
    bonuses: { magDef: 4, spPerTurn: 1 },
    rewardGold: 3800,
    rewardWine: 3,
    sourceHint: '명장 모집',
  },
  {
    id: 'col_shu_next_gen',
    title: '촉한의 후계자들',
    subtitle: '강유 · 장완 · 비의 · 관평',
    members: ['jiangwei', 'jiangwan', 'feiyi', 'guanping'],
    bonuses: { coreLdr: 1, defPct: 1 },
    rewardGold: 3200,
    rewardWine: 3,
    sourceHint: '명장 모집 · 상점',
  },
  {
    id: 'col_shu_daughters',
    title: '명장의 딸들',
    subtitle: '관은병 · 장성채 · 황월영',
    members: ['guanyinping', 'zhangxingcai', 'huangyueying'],
    bonuses: { evadeBonus: 1, hpPct: 2 },
    rewardGold: 3000,
    rewardWine: 3,
    sourceHint: '명장 모집',
  },
  {
    id: 'col_wei_architects',
    title: '조위 천하의 두뇌진',
    subtitle: '순욱 · 곽가 · 가후 · 사마의',
    members: ['xunyu', 'guojia', 'jiaxu', 'simayi'],
    bonuses: { magDef: 5, coreInt: 1 },
    rewardGold: 4600,
    rewardWine: 4,
    sourceHint: '명장 모집',
  },
  {
    id: 'col_wei_five_generals',
    title: '오자양장 병법록',
    subtitle: '장료 · 장합 · 서황 · 악진 · 우금',
    members: ['zhangliao', 'zhanghe', 'xuhuang', 'yuejin', 'yujin'],
    bonuses: { armorPiercePct: 2, defPct: 2 },
    rewardGold: 4400,
    rewardWine: 4,
    sourceHint: '명장 모집 · 상점',
  },
  {
    id: 'col_wei_royal_guard',
    title: '조조 친위 호위대',
    subtitle: '조조 · 허저 · 전위 · 조인',
    members: ['caocao', 'xuchu', 'dianwei', 'caoren'],
    bonuses: { dmgReductionPct: 1, hpPct: 2 },
    rewardGold: 4200,
    rewardWine: 3,
    sourceHint: '명장 모집',
  },
  {
    id: 'col_wei_fortress',
    title: '철벽 방비의 명수들',
    subtitle: '만총 · 학소 · 이전 · 방덕',
    members: ['manchong', 'haozhao', 'lidian', 'pangde'],
    bonuses: { defPct: 2, magDef: 4 },
    rewardGold: 3600,
    rewardWine: 3,
    sourceHint: '명장 모집',
  },
  {
    id: 'col_wu_grand_admirals',
    title: '강동 사대도독 명부',
    subtitle: '주유 · 노숙 · 여몽 · 육손',
    members: ['zhouyu', 'lusu', 'lumeng', 'luxun'],
    bonuses: { magDef: 5, armorPiercePct: 2 },
    rewardGold: 4800,
    rewardWine: 5,
    sourceHint: '명장 모집',
  },
  {
    id: 'col_wu_two_qiaos',
    title: '강동 이교의 선율',
    subtitle: '대교 · 소교',
    members: ['daqiao', 'xiaoqiao'],
    bonuses: { spPerTurn: 1, dmgReductionPct: 1 },
    rewardGold: 2400,
    rewardWine: 3,
    sourceHint: '명장 모집',
  },
  {
    id: 'col_wu_river_wolves',
    title: '장강 맹호 수군',
    subtitle: '태사자 · 감녕 · 능통 · 주태',
    members: ['taishici', 'ganning', 'lingtong', 'zhoutai'],
    bonuses: { critBonus: 1, evadeBonus: 1 },
    rewardGold: 3800,
    rewardWine: 3,
    sourceHint: '명장 모집',
  },
  {
    id: 'col_wu_veterans',
    title: '동오 노장의 충절',
    subtitle: '정보 · 황개 · 정봉 · 서성',
    members: ['chengpu', 'huanggai', 'dingfeng', 'xusheng'],
    bonuses: { hpPct: 2, defPct: 1 },
    rewardGold: 3400,
    rewardWine: 3,
    sourceHint: '명장 모집',
  },
  {
    id: 'col_wu_xue_clan',
    title: '강동 설가 명문',
    subtitle: '설종 · 설후 · 설영 · 설소란',
    members: ['xuezong', 'xuexu', 'xueying', 'xuesolan'],
    bonuses: { magDef: 4, critDmgPct: 2 },
    rewardGold: 3800,
    rewardWine: 3,
    sourceHint: '명장 모집',
  },
  {
    id: 'col_three_lords',
    title: '천하 삼분의 군주들',
    subtitle: '유비 · 조조 · 손권',
    members: ['liubei', 'caocao', 'sunquan'],
    bonuses: { coreLdr: 2, hpPct: 2 },
    rewardGold: 4200,
    rewardWine: 4,
    sourceHint: '초기 지급 · 명장 모집',
  },
  {
    id: 'col_lubu_house',
    title: '비장 가문의 전설',
    subtitle: '여포 · 초선 · 여준 · 여령기',
    members: ['lubu', 'diaochan', 'lyujun', 'lvlingqi'],
    bonuses: { critDmgPct: 3, armorPiercePct: 1 },
    rewardGold: 4600,
    rewardWine: 4,
    sourceHint: '명장 모집',
  },
  {
    id: 'col_warlord_masters',
    title: '난세 군웅의 기략',
    subtitle: '공손찬 · 동탁 · 왕윤 · 진궁 · 고순',
    members: ['gongsunzan', 'dongzhuo', 'wangyun', 'chengong', 'gaoshun'],
    bonuses: { coreAgi: 1, armorPiercePct: 2 },
    rewardGold: 3800,
    rewardWine: 3,
    sourceHint: '명장 모집 · 상점',
  },
  {
    id: 'col_wei_ladies',
    title: '위진 재녀의 지혜',
    subtitle: '견희 · 왕원희',
    members: ['zhenji', 'wangyuanji'],
    bonuses: { magDef: 3, coreInt: 1 },
    rewardGold: 2600,
    rewardWine: 2,
    sourceHint: '명장 모집',
  },
  {
    id: 'col_wu_bow_duo',
    title: '강동과 잠적의 명궁',
    subtitle: '손상향 · 유설 · 소연화',
    members: ['sunshangxiang', 'liuxue', 'suyeonhwa'],
    bonuses: { critBonus: 1, critDmgPct: 2 },
    rewardGold: 3600,
    rewardWine: 3,
    sourceHint: '명장 모집',
  },
  {
    id: 'col_ex_celestials',
    title: '천명 강림 외전 영웅',
    subtitle: '백리현 · 설청아 · 위무극 · 화련희 · 허저(팔라딘) · 초선(신기)',
    members: ['baekli', 'seolcheonga', 'wimugeuk', 'hwaryeonhui', 'xuchu_paladin', 'diaochan_shingi'],
    bonuses: { armorPiercePct: 2, dmgReductionPct: 1 },
    rewardGold: 6800,
    rewardWine: 6,
    sourceHint: '천명 모집',
  },
];

/**
 * 통합 역사적 인연 시스템 (기존 인연 · 세력 시너지 · 숙적 시너지 통합)
 * 각 장수 슬롯 등록 시 해당 장수 중복 조각(heroMaterials[heroId]) 1개를 소비한다.
 * (보유 장수 본체 및 최초 획득 기록은 절대 삭제되지 않음)
 */
export const HISTORICAL_BOND_DEFS: HistoricalBondDef[] = [
  // === HISTORICAL (역사적 결의·관계) ===
  {
    id: 'hb_peach_oath',
    title: '도원삼결의',
    category: 'HISTORICAL',
    members: ['liubei', 'guanyu', 'zhangfei'],
    description: '복숭아밭에서 생사를 함께하기로 맹세한 삼형제의 불멸의 서약.',
    flavor: '한 날 한 시에 죽기를 원하노라.',
    bonuses: { atkPct: 3, defPct: 2, hpPct: 3, spPerTurn: 1 },
    pairKeys: makePairKeysForMembers(['liubei', 'guanyu', 'zhangfei']),
    rewardGold: 3600,
    rewardSeals: 5,
  },
  {
    id: 'hb_three_visits',
    title: '삼고초려의 지음',
    category: 'HISTORICAL',
    members: ['liubei', 'zhugeliang'],
    description: '세 번의 방문으로 성사된 군신 수어지교의 정점.',
    flavor: '내가 공명을 얻은 것은 물고기가 물을 얻은 것과 같다.',
    bonuses: { magPct: 3, hpPct: 2, spPerTurn: 1 },
    pairKeys: [makePairKey('liubei', 'zhugeliang')],
    rewardGold: 2600,
    rewardSeals: 4,
  },
  {
    id: 'hb_changban_loyalty',
    title: '장판파의 충절',
    category: 'HISTORICAL',
    members: ['zhaoyun', 'liubei'],
    description: '만군 속을 돌파하여 아두를 구출한 절대 충성의 결속.',
    flavor: '조자룡이 주군을 위해 목숨을 아끼지 않으리라.',
    bonuses: { evadeBonus: 2, defPct: 2, coreAgi: 1 },
    pairKeys: [makePairKey('zhaoyun', 'liubei')],
    rewardGold: 2400,
    rewardSeals: 4,
  },
  {
    id: 'hb_zhuge_yueying',
    title: '와룡·월영 금슬기관',
    category: 'HISTORICAL',
    members: ['zhugeliang', 'huangyueying'],
    description: '목우유마와 기관 병기를 함께 빚어낸 지혜의 부부.',
    flavor: '재주와 덕이 만나 천하를 밝히도다.',
    bonuses: { magPct: 2, magDef: 4, defPct: 2 },
    pairKeys: [makePairKey('zhugeliang', 'huangyueying')],
    rewardGold: 2800,
    rewardSeals: 4,
  },
  {
    id: 'hb_northern_legacy',
    title: '북벌의 계승자',
    category: 'HISTORICAL',
    members: ['zhugeliang', 'jiangwei'],
    description: '제갈량의 유지를 이어 끝까지 중원을 노린 사제 결속.',
    flavor: '선제의 북벌을 내 대에 반드시 완수하리라.',
    bonuses: { magPct: 2, atkPct: 2, coreInt: 1 },
    pairKeys: [makePairKey('zhugeliang', 'jiangwei')],
    rewardGold: 2800,
    rewardSeals: 4,
  },
  {
    id: 'hb_caocao_xuchu',
    title: '조위 호위 무위대',
    category: 'HISTORICAL',
    members: ['caocao', 'xuchu', 'dianwei'],
    description: '어떠한 암살과 기습도 막아내는 조조의 최강 친위대.',
    flavor: '주군의 앞길엔 한 치의 위협도 허용치 않는다.',
    bonuses: { defPct: 3, hpPct: 3, dmgReductionPct: 1 },
    pairKeys: makePairKeysForMembers(['caocao', 'xuchu', 'dianwei']),
    rewardGold: 3600,
    rewardSeals: 5,
  },
  {
    id: 'hb_caocao_guojia',
    title: '귀재와의 일생 지음',
    category: 'HISTORICAL',
    members: ['caocao', 'guojia'],
    description: '봉효가 살아 있었다면 적벽의 패배는 없었을 것이라 탄식한 인연.',
    flavor: '나의 대업을 이룰 이는 오직 봉효뿐이었다.',
    bonuses: { magPct: 3, critBonus: 1, spPerTurn: 1 },
    pairKeys: [makePairKey('caocao', 'guojia')],
    rewardGold: 3000,
    rewardSeals: 4,
  },
  {
    id: 'hb_xiaoyao_hefei',
    title: '소요진의 기적',
    category: 'HISTORICAL',
    members: ['zhangliao', 'lidian'],
    description: '합비성 밖 팔백 기병으로 십만 대군을 흔든 전설의 공조.',
    flavor: '합비의 이름을 듣는 아이조차 울음을 그친다.',
    bonuses: { atkPct: 3, critBonus: 1, evadeBonus: 1 },
    pairKeys: [makePairKey('zhangliao', 'lidian')],
    rewardGold: 2800,
    rewardSeals: 4,
  },
  {
    id: 'hb_zhouyu_xiaoqiao',
    title: '적벽의 영웅과 가인',
    category: 'HISTORICAL',
    members: ['zhouyu', 'xiaoqiao'],
    description: '금슬과 풍류, 그리고 강동을 수호한 불꽃의 연인.',
    flavor: '천하의 영웅이 미인의 노래를 들으며 화계를 짠다.',
    bonuses: { magPct: 2, critBonus: 1, evadeBonus: 1 },
    pairKeys: [makePairKey('zhouyu', 'xiaoqiao')],
    rewardGold: 2600,
    rewardSeals: 4,
  },
  {
    id: 'hb_sun_zhou_oath',
    title: '강동의 주군과 도독',
    category: 'HISTORICAL',
    members: ['sunquan', 'zhouyu'],
    description: '외사에는 주유에게 물어라 유언을 남긴 동오의 철석 결속.',
    flavor: '강동 육군팔십일주를 함께 지키노라.',
    bonuses: { magPct: 2, defPct: 2, hpPct: 2, spPerTurn: 1 },
    pairKeys: [makePairKey('sunquan', 'zhouyu')],
    rewardGold: 2800,
    rewardSeals: 4,
  },
  {
    id: 'hb_red_cliff_spark',
    title: '고육지계의 불씨',
    category: 'HISTORICAL',
    members: ['zhouyu', 'huanggai'],
    description: '적벽의 단일 화계 진지를 완성시킨 노장과 도독의 치밀한 계책.',
    flavor: '화선 한 척이 전장의 판도를 바꾼다.',
    bonuses: { magPct: 3, armorPiercePct: 2 },
    pairKeys: [makePairKey('zhouyu', 'huanggai')],
    rewardGold: 2600,
    rewardSeals: 4,
  },
  {
    id: 'hb_two_qiaos',
    title: '강동 이교 연대',
    category: 'HISTORICAL',
    members: ['daqiao', 'xiaoqiao'],
    description: '강동의 명문 교씨 자매가 빚어내는 고요하고도 매서운 지원.',
    flavor: '바람이 불고 꽃이 흩날리는 강남의 두 보석.',
    bonuses: { hpPct: 2, evadeBonus: 2, magDef: 3 },
    pairKeys: [makePairKey('daqiao', 'xiaoqiao')],
    rewardGold: 2400,
    rewardSeals: 3,
  },
  {
    id: 'hb_lianhuan_court',
    title: '봉의정 연환지계',
    category: 'HISTORICAL',
    members: ['lubu', 'diaochan', 'wangyun'],
    description: '동탁의 폭정을 무너뜨린 미인과 무쌍, 그리고 노신의 계략.',
    flavor: '달이 숨고 꽃이 부끄러워하던 그 밤의 서약.',
    bonuses: { atkPct: 3, critBonus: 1, armorPiercePct: 2 },
    pairKeys: makePairKeysForMembers(['lubu', 'diaochan', 'wangyun']),
    rewardGold: 3400,
    rewardSeals: 5,
  },
  {
    id: 'hb_xiapi_breakers',
    title: '함진영과 비장',
    category: 'HISTORICAL',
    members: ['lubu', 'gaoshun', 'chengong'],
    description: '하비성 최후까지 군율과 책략으로 버틴 정예 트리오.',
    flavor: '함진영이 나아가면 무너지지 않는 성벽이 없다.',
    bonuses: { atkPct: 3, defPct: 2, dmgReductionPct: 1 },
    pairKeys: makePairKeysForMembers(['lubu', 'gaoshun', 'chengong']),
    rewardGold: 3400,
    rewardSeals: 5,
  },
  {
    id: 'hb_white_horse',
    title: '유주 백마의종',
    category: 'HISTORICAL',
    members: ['gongsunzan', 'zhaoyun'],
    description: '북방 변방을 누비며 조운의 첫 명성을 쌓게 한 백마 기병 인연.',
    flavor: '흰 말의 말발굽이 닿는 곳에 적이 없다.',
    bonuses: { coreAgi: 1, critBonus: 1, atkPct: 2 },
    pairKeys: [makePairKey('gongsunzan', 'zhaoyun')],
    rewardGold: 2600,
    rewardSeals: 4,
  },
  {
    id: 'hb_sun_gan_ling',
    title: '강동 호걸의 화해',
    category: 'HISTORICAL',
    members: ['ganning', 'lingtong'],
    description: '원수에서 생사를 나누는 전우로 거듭난 강동의 맹장들.',
    flavor: '과거의 원한을 털고 함께 장강을 누비리라.',
    bonuses: { atkPct: 2, evadeBonus: 1, critDmgPct: 3 },
    pairKeys: [makePairKey('ganning', 'lingtong')],
    rewardGold: 2600,
    rewardSeals: 4,
  },

  // === FACTION (세력 통합 시너지) ===
  {
    id: 'hb_fac_shu_vanguard',
    title: '촉한 오호 기개',
    category: 'FACTION',
    members: ['guanyu', 'zhangfei', 'zhaoyun', 'machao', 'huangzhong'],
    description: '촉한의 최정예 무장들이 모여 완성하는 세력 통합 결속.',
    flavor: '오호의 깃발 아래 천하의 창검이 고개를 숙인다.',
    bonuses: { atkPct: 4, critBonus: 1, coreStr: 2 },
    rewardGold: 4800,
    rewardSeals: 6,
  },
  {
    id: 'hb_fac_shu_court',
    title: '촉한 사상의 명맥',
    category: 'FACTION',
    members: ['zhugeliang', 'jiangwan', 'feiyi'],
    description: '내정과 외교, 전선을 잇는 촉한의 든든한 기둥들.',
    flavor: '한사람의 뜻이 흔들려도 대의의 명맥은 이어지리라.',
    bonuses: { magPct: 2, defPct: 2, hpPct: 3 },
    rewardGold: 3200,
    rewardSeals: 5,
  },
  {
    id: 'hb_fac_wei_empire',
    title: '위나라 패업군',
    category: 'FACTION',
    members: ['caocao', 'simayi', 'xunyu', 'jiaxu'],
    description: '치밀한 군율과 책략으로 중원을 제패한 조위 핵심부.',
    flavor: '난세의 간웅과 천재 참모들이 세운 대위 제국.',
    bonuses: { magPct: 3, defPct: 2, magDef: 4 },
    rewardGold: 4200,
    rewardSeals: 6,
  },
  {
    id: 'hb_fac_wei_spears',
    title: '위 오자양장 철기창진',
    category: 'FACTION',
    members: ['zhangliao', 'zhanghe', 'xuhuang', 'yuejin'],
    description: '실전 공훈으로 천하를 제압한 조위의 최전방 정예.',
    flavor: '철기가 진을 치면 어떤 방진도 버틸 수 없다.',
    bonuses: { atkPct: 3, defPct: 2, armorPiercePct: 2 },
    rewardGold: 4000,
    rewardSeals: 6,
  },
  {
    id: 'hb_fac_wu_admirals',
    title: '동오 수군 도독단',
    category: 'FACTION',
    members: ['zhouyu', 'luxun', 'lumeng', 'lusu'],
    description: '적벽부터 이릉까지 장강을 지킨 동오 역대 도독들의 결속.',
    flavor: '수상에서 동오를 꺾을 군세는 천하에 없다.',
    bonuses: { magPct: 3, evadeBonus: 1, spPerTurn: 2 },
    rewardGold: 4400,
    rewardSeals: 6,
  },
  {
    id: 'hb_fac_wu_crimson',
    title: '강동 청련화진',
    category: 'FACTION',
    members: ['sunshangxiang', 'suyeonhwa', 'xuesolan'],
    description: '화살과 화계, 기동력으로 전선을 가르는 강동의 여장들.',
    flavor: '붉은 연꽃이 피어나는 곳에 적이 무너진다.',
    bonuses: { critBonus: 1, critDmgPct: 4, atkPct: 2 },
    rewardGold: 3400,
    rewardSeals: 5,
  },

  // === RIVAL (숙적 통합 시너지 — 등록 완료 시 구버전 rivalSynergy 중복 적립 방지) ===
  {
    id: 'hb_rival_zhuge_sima',
    title: '와룡과 낭고의 대결',
    category: 'RIVAL',
    members: ['zhugeliang', 'simayi'],
    description: '오장원까지 이어진 삼국지 최고의 두 천재의 숙명적 대립.',
    flavor: '서로의 계략이 있기에 역사의 정점이 완성되었다.',
    bonuses: { coreInt: 2, magPct: 3, defPct: 2 },
    pairKeys: [makePairKey('zhugeliang', 'simayi')],
    rewardGold: 3600,
    rewardTickets: 2,
  },
  {
    id: 'hb_rival_zhuge_zhouyu',
    title: '와룡과 미주랑의 지략전',
    category: 'RIVAL',
    members: ['zhugeliang', 'zhouyu'],
    description: '동풍을 빌린 지략과 적벽을 태운 기량이 부딪힌 숙적의 인연.',
    flavor: '하늘이 어찌 주유를 낳고 또 제갈량을 낳았는고.',
    bonuses: { magPct: 3, magDef: 4, critBonus: 1 },
    pairKeys: [makePairKey('zhugeliang', 'zhouyu')],
    rewardGold: 3400,
    rewardTickets: 2,
  },
  {
    id: 'hb_rival_caocao_liubei',
    title: '청매자주 논영웅',
    category: 'RIVAL',
    members: ['caocao', 'liubei'],
    description: '천하의 영웅은 그대와 나뿐이라 논했던 평생의 숙적.',
    flavor: '천둥이 쳐도 흔들리지 않는 두 패자의 눈빛.',
    bonuses: { coreLdr: 2, hpPct: 3, atkPct: 2, magPct: 2 },
    pairKeys: [makePairKey('caocao', 'liubei')],
    rewardGold: 3600,
    rewardTickets: 2,
  },
  {
    id: 'hb_rival_guanyu_zhangliao',
    title: '무성과 합비명장의 예',
    category: 'RIVAL',
    members: ['guanyu', 'zhangliao'],
    description: '진영을 넘어 서로의 무예와 신의를 인정한 호적수.',
    flavor: '적을 향해 칼을 겨누되 그 인격만은 존경하노라.',
    bonuses: { coreStr: 1, atkPct: 3, defPct: 2 },
    pairKeys: [makePairKey('guanyu', 'zhangliao')],
    rewardGold: 3200,
    rewardTickets: 2,
  },
  {
    id: 'hb_rival_machao_xuchu',
    title: '동관의 호치와 신위',
    category: 'RIVAL',
    members: ['machao', 'xuchu'],
    description: '갑옷을 벗고 하루 종일 일기토를 겨룬 막상막하의 라이벌.',
    flavor: '금마초와 호치가 맞붙으니 산천이 진동한다.',
    bonuses: { atkPct: 3, armorPiercePct: 2, dmgReductionPct: 1 },
    pairKeys: [makePairKey('machao', 'xuchu')],
    rewardGold: 3200,
    rewardTickets: 2,
  },
  // === 3차 감사 승격 역사 숙적 인연 10종 (구버전 숙적 11쌍 통합, 이중 적립 차단) ===
  {
    id: 'hb_rival_lubu_three_heroes',
    title: '삼영전여포 · 호뢰관',
    category: 'RIVAL',
    members: ['lubu', 'guanyu', 'zhangfei'],
    description: '호뢰관 성문 앞에서 천하 무쌍 여포와 맞선 관우·장비의 전설적 대결.',
    flavor: '방천화극과 청룡언월도, 장팔사모가 불꽃을 튀겼다.',
    bonuses: { coreStr: 1, atkPct: 3, critDmgPct: 3 },
    pairKeys: [makePairKey('lubu', 'guanyu'), makePairKey('lubu', 'zhangfei')],
    rewardGold: 3800,
    rewardTickets: 2,
  },
  {
    id: 'hb_rival_guanyu_lumeng',
    title: '형주 백의 도강 숙적',
    category: 'RIVAL',
    members: ['guanyu', 'lumeng'],
    description: '괄목상대한 여몽의 기습 도강으로 형주의 판도가 뒤집힌 운명의 대립.',
    flavor: '장강 위 안개 속에서 흰 옷을 입은 군사가 움직였다.',
    bonuses: { coreInt: 1, atkPct: 2, defPct: 2 },
    pairKeys: [makePairKey('guanyu', 'lumeng')],
    rewardGold: 3000,
    rewardTickets: 2,
  },
  {
    id: 'hb_rival_guanyu_pangde',
    title: '번성의 사투 · 여관 결사',
    category: 'RIVAL',
    members: ['guanyu', 'pangde'],
    description: '관짝을 짊어지고 번성에 출진한 방덕과 무성 관우의 비장한 일기토.',
    flavor: '물살이 성을 삼켜도 맹장의 절개는 꺾이지 않았다.',
    bonuses: { armorPiercePct: 2, hpPct: 2, dmgReductionPct: 1 },
    pairKeys: [makePairKey('guanyu', 'pangde')],
    rewardGold: 3000,
    rewardTickets: 2,
  },
  {
    id: 'hb_rival_luxun_zhugeliang',
    title: '어복포 팔진도 대결',
    category: 'RIVAL',
    members: ['luxun', 'zhugeliang'],
    description: '이릉 대전 직후 제갈량의 팔진도 속에서 육손이 마주한 지략의 시험.',
    flavor: '돌무더기 하나가 만군의 추격을 멈춰 세웠다.',
    bonuses: { magPct: 2, evadeBonus: 1, magDef: 3 },
    pairKeys: [makePairKey('luxun', 'zhugeliang')],
    rewardGold: 3200,
    rewardTickets: 2,
  },
  {
    id: 'hb_rival_caocao_machao',
    title: '동관의 혈전 · 금마초 대 간웅',
    category: 'RIVAL',
    members: ['caocao', 'machao'],
    description: '수염을 자르고 도포를 벗어던질 만큼 조조를 몰아세운 마초의 맹공.',
    flavor: '서량의 철기병이 위수의 안개를 갈랐다.',
    bonuses: { coreAgi: 1, atkPct: 2, armorPiercePct: 2 },
    pairKeys: [makePairKey('caocao', 'machao')],
    rewardGold: 3000,
    rewardTickets: 2,
  },
  {
    id: 'hb_rival_sunquan_zhangliao',
    title: '합비 소요진의 악연',
    category: 'RIVAL',
    members: ['sunquan', 'zhangliao'],
    description: '소요진에서 손권의 퇴로를 끊어 오군을 공포에 떨게 한 악연의 승부.',
    flavor: '강동의 호랑이가 합비의 번개를 피하지 못했다.',
    bonuses: { evadeBonus: 1, defPct: 2, critBonus: 1 },
    pairKeys: [makePairKey('sunquan', 'zhangliao')],
    rewardGold: 3000,
    rewardTickets: 2,
  },
  {
    id: 'hb_rival_haozhao_zhugeliang',
    title: '진창 공성전 · 불락성과 와룡',
    category: 'RIVAL',
    members: ['haozhao', 'zhugeliang'],
    description: '천여 병력으로 제갈량의 대군과 공성 병기를 막아낸 진창의 사투.',
    flavor: '성벽이 불타도 천 명의 의지는 무너지지 않았다.',
    bonuses: { defPct: 2, magDef: 3, dmgReductionPct: 1 },
    pairKeys: [makePairKey('haozhao', 'zhugeliang')],
    rewardGold: 2800,
    rewardTickets: 2,
  },
  {
    id: 'hb_rival_caocao_chengong',
    title: '중모현의 결별 · 옛 지기의 숙적',
    category: 'RIVAL',
    members: ['caocao', 'chengong'],
    description: '한때 조조를 놓아주었던 진궁이 훗날 하비에서 적으로 마주한 비극적 인연.',
    flavor: '그날의 의리가 오늘의 칼끝으로 돌아왔다.',
    bonuses: { coreInt: 1, magPct: 2, armorPiercePct: 1 },
    pairKeys: [makePairKey('caocao', 'chengong')],
    rewardGold: 2800,
    rewardTickets: 2,
  },
  {
    id: 'hb_rival_guanyu_huangzhong',
    title: '장사 공방전 · 청룡과 금궁',
    category: 'RIVAL',
    members: ['guanyu', 'huangzhong'],
    description: '장사성 밖에서 서로를 예우하며 백합을 겨룬 관우와 노장 황충의 호적수 서사.',
    flavor: '투구 끈만 끊어낸 화살 한 발이 의를 증명했다.',
    bonuses: { critDmgPct: 3, atkPct: 2 },
    pairKeys: [makePairKey('guanyu', 'huangzhong')],
    rewardGold: 2800,
    rewardTickets: 2,
  },
  {
    id: 'hb_rival_gongsunzan_juyi',
    title: '계교 대첩 · 백마와 선등',
    category: 'RIVAL',
    members: ['gongsunzan', 'juyi'],
    description: '공손찬의 백마의종과 국의의 선등사사가 충돌한 북방 최강의 병종 대결.',
    flavor: '방패 뒤의 석궁이 질주하는 백마를 멈췄다.',
    bonuses: { armorPiercePct: 2, coreAgi: 1 },
    pairKeys: [makePairKey('gongsunzan', 'juyi')],
    rewardGold: 2800,
    rewardTickets: 2,
  },

  // === GROUP & IF (단체 / 가상 서사) ===
  {
    id: 'hb_group_heirs',
    title: '청룡과 맹호의 후계',
    category: 'GROUP',
    members: ['guanyinping', 'zhangxingcai', 'guanping', 'zhoucang'],
    description: '관우·장비의 정신을 이어받은 젊은 세대의 굳건한 연대.',
    flavor: '선대의 이름에 부끄럽지 않은 창끝을 세우리라.',
    bonuses: { atkPct: 2, defPct: 2, hpPct: 3 },
    rewardGold: 3600,
    rewardSeals: 5,
  },
  {
    id: 'hb_if_lubu_peace',
    title: 'IF · 여포 가문의 평화',
    category: 'IF',
    members: ['lubu', 'diaochan', 'lyujun', 'lyulin', 'lvlingqi'],
    description: '전란이 멎은 뒤 가족 모두가 함께 검을 겨누지 않고 살아가는 세계선.',
    flavor: '만약 하비의 비극이 없었다면.',
    bonuses: { coreStr: 2, hpPct: 3, evadeBonus: 2 },
    rewardGold: 5200,
    rewardTickets: 3,
  },
  {
    id: 'hb_if_three_minds',
    title: 'IF · 천하삼재 동맹',
    category: 'IF',
    members: ['zhugeliang', 'zhouyu', 'guojia'],
    description: '삼국의 최고 책사들이 한 깃발 아래 모였다면 펼쳐졌을 가상 연대.',
    flavor: '세 천재가 같은 계략을 논할 때 난세는 하루 만에 끝난다.',
    bonuses: { magPct: 3, spPerTurn: 2, armorPiercePct: 2 },
    rewardGold: 4800,
    rewardTickets: 3,
  },
];

/**
 * 현대화된 유니온 시스템 (테마별 수집형 그룹: 세력 / 시대 / 전투·사건 / 역할 / 숙적)
 * 최초 획득 기록(acquiredHeroIds)을 기준으로 달성도를 자동 계산하고, 보상을 수령한다.
 */
export const MODERN_UNION_GROUPS: ModernUnionGroupDef[] = [
  // 세력
  {
    id: 'un_fac_shu',
    title: '촉한 의열 연합',
    category: 'FACTION',
    members: ['liubei', 'guanyu', 'zhangfei', 'zhugeliang', 'zhaoyun', 'machao', 'huangzhong', 'jiangwei'],
    minRequired: 4,
    description: '촉한의 대표 장수 4인 이상 최초 획득 시 발동',
    bonuses: { hpPct: 2, atkPct: 1 },
    rewardGold: 3000,
    rewardSeals: 4,
    sourceHint: '초기 지급 · 명장 모집',
  },
  {
    id: 'un_fac_wei',
    title: '조위 제국 연합',
    category: 'FACTION',
    members: ['caocao', 'simayi', 'zhangliao', 'zhanghe', 'xuhuang', 'xunyu', 'jiaxu', 'guojia'],
    minRequired: 4,
    description: '조위의 대표 장수 4인 이상 최초 획득 시 발동',
    bonuses: { defPct: 1, magDef: 3 },
    rewardGold: 3000,
    rewardSeals: 4,
    sourceHint: '명장 모집 · 천장',
  },
  {
    id: 'un_fac_wu',
    title: '동오 강동 연합',
    category: 'FACTION',
    members: ['sunquan', 'zhouyu', 'sunshangxiang', 'luxun', 'lumeng', 'lusu', 'taishici', 'ganning'],
    minRequired: 4,
    description: '동오의 대표 장수 4인 이상 최초 획득 시 발동',
    bonuses: { magPct: 1, evadeBonus: 1 },
    rewardGold: 3000,
    rewardSeals: 4,
    sourceHint: '명장 모집',
  },
  {
    id: 'un_fac_warlord',
    title: '난세 군웅 연합',
    category: 'FACTION',
    members: ['lubu', 'diaochan', 'gongsunzan', 'dongzhuo', 'chengong', 'gaoshun', 'lvlingqi'],
    minRequired: 3,
    description: '군웅 소속 핵심 장수 3인 이상 최초 획득 시 발동',
    bonuses: { critBonus: 1, armorPiercePct: 1 },
    rewardGold: 2800,
    rewardSeals: 4,
    sourceHint: '명장 모집 · 상점',
  },

  // 시대
  {
    id: 'un_era_early',
    title: '황건·반동탁 초기 세대',
    category: 'ERA',
    members: ['dongzhuo', 'wangyun', 'lubu', 'diaochan', 'gongsunzan', 'zhangliang'],
    minRequired: 3,
    description: '후한 말 초기 격동기의 주역 3인 이상 수집',
    bonuses: { coreLdr: 1, hpPct: 1 },
    rewardGold: 2600,
    rewardSeals: 3,
    sourceHint: '명장 모집 · 상점',
  },
  {
    id: 'un_era_late',
    title: '삼국 후기 명맥',
    category: 'ERA',
    members: ['jiangwei', 'jiangwan', 'feiyi', 'haozhao', 'wangyuanji', 'xusheng', 'dingfeng'],
    minRequired: 3,
    description: '삼국 후기 전선을 지탱한 명장 3인 이상 수집',
    bonuses: { defPct: 1, dmgReductionPct: 1 },
    rewardGold: 3000,
    rewardSeals: 4,
    sourceHint: '명장 모집',
  },

  // 전투·사건
  {
    id: 'un_evt_redcliff',
    title: '적벽대전 참전진',
    category: 'EVENT',
    members: ['zhouyu', 'zhugeliang', 'huanggai', 'caocao', 'pangtong', 'lusu'],
    minRequired: 3,
    description: '적벽의 물결 위에 이름을 남긴 주역 3인 이상 수집',
    bonuses: { magPct: 2, spPerTurn: 1 },
    rewardGold: 3200,
    rewardSeals: 4,
    sourceHint: '명장 모집 · 전장 보상',
  },
  {
    id: 'un_evt_hefei',
    title: '합비 공방전',
    category: 'EVENT',
    members: ['zhangliao', 'lidian', 'sunquan', 'ganning', 'lingtong', 'yuejin'],
    minRequired: 3,
    description: '합비의 혈투를 이끈 장수 3인 이상 수집',
    bonuses: { atkPct: 2, critBonus: 1 },
    rewardGold: 3200,
    rewardSeals: 4,
    sourceHint: '명장 모집',
  },
  {
    id: 'un_evt_hanzhong',
    title: '한중·정군산 전선',
    category: 'EVENT',
    members: ['liubei', 'huangzhong', 'fazheng', 'zhaoyun', 'wangping', 'xuhuang'],
    minRequired: 3,
    description: '한중의 험준한 산맥을 누빈 명장 3인 이상 수집',
    bonuses: { armorPiercePct: 2, hpPct: 1 },
    rewardGold: 3200,
    rewardSeals: 4,
    sourceHint: '명장 모집',
  },

  // 역할
  {
    id: 'un_role_strategist',
    title: '천하 명참모단',
    category: 'ROLE',
    members: ['zhugeliang', 'simayi', 'zhouyu', 'xunyu', 'jiaxu', 'guojia', 'pangtong', 'luxun'],
    minRequired: 4,
    description: '삼국 최고 수준의 책사 4인 이상 수집',
    bonuses: { magDef: 3, coreInt: 1 },
    rewardGold: 3600,
    rewardSeals: 5,
    sourceHint: '명장 모집',
  },
  {
    id: 'un_role_vanguard',
    title: '불굴의 선봉장',
    category: 'ROLE',
    members: ['guanyu', 'zhangfei', 'zhaoyun', 'zhangliao', 'lubu', 'machao', 'taishici', 'ganning'],
    minRequired: 4,
    description: '최전선을 뚫는 선봉 맹장 4인 이상 수집',
    bonuses: { coreStr: 1, critDmgPct: 3 },
    rewardGold: 3600,
    rewardSeals: 5,
    sourceHint: '초기 지급 · 명장 모집',
  },
  {
    id: 'un_role_guardian',
    title: '철옹성 수호대',
    category: 'ROLE',
    members: ['xuchu', 'dianwei', 'caoren', 'zhoutai', 'haozhao', 'manchong', 'gaoshun', 'wangping'],
    minRequired: 3,
    description: '아군을 보호하는 철벽 수호장 3인 이상 수집',
    bonuses: { dmgReductionPct: 1, defPct: 2 },
    rewardGold: 3200,
    rewardSeals: 4,
    sourceHint: '명장 모집',
  },

  // 숙적 구도
  {
    id: 'un_rival_minds',
    title: '쌍벽 지략 숙적',
    category: 'RIVAL',
    members: ['zhugeliang', 'simayi', 'zhouyu', 'guojia'],
    minRequired: 3,
    description: '역사를 뒤흔든 지략의 라이벌 3인 이상 수집',
    bonuses: { magPct: 1, critBonus: 1 },
    rewardGold: 3400,
    rewardSeals: 5,
    sourceHint: '명장 모집',
  },
  {
    id: 'un_rival_titans',
    title: '천하 맹장 숙적',
    category: 'RIVAL',
    members: ['guanyu', 'zhangliao', 'machao', 'xuchu', 'lubu', 'zhaoyun'],
    minRequired: 3,
    description: '무예로 맞붙은 전설의 라이벌 3인 이상 수집',
    bonuses: { atkPct: 2, armorPiercePct: 1 },
    rewardGold: 3400,
    rewardSeals: 5,
    sourceHint: '명장 모집',
  },
];
