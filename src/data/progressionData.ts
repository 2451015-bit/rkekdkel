import {
  AchievementDef,
  DailyQuestDef,
  ElementType,
  FormationId,
  MissionDef,
  MissionDifficulty,
  ProgressionRewardBundle,
  TerrainType,
  TowerDifficultyId,
  TowerFloorSpec,
  TowerModifierId,
  TroopClassId,
  WeatherType,
} from '../types/game';
import { ENEMY_TEMPLATES, TROOP_CLASSES } from './gameData';

export const MAX_DAILY_SWEEPS = 3;
export const MAX_TOWER_FLOORS = 50;

export interface TowerDifficultyDef {
  id: TowerDifficultyId;
  label: string;
  shortLabel: string;
  levelBonus: number;
  diffBonus: number;
  rewardMult: number;
  skillGradeBonus: number;
  accentHex: string;
  desc: string;
}

export const TOWER_DIFFICULTIES: TowerDifficultyDef[] = [
  {
    id: 'NORMAL',
    label: '표준 시련',
    shortLabel: '표준',
    levelBonus: 0,
    diffBonus: 0,
    rewardMult: 1.0,
    skillGradeBonus: 0,
    accentHex: '#5ED098',
    desc: '기본 층별 밸런스로 등반',
  },
  {
    id: 'HARD',
    label: '정예 시련',
    shortLabel: '정예',
    levelBonus: 4,
    diffBonus: 1,
    rewardMult: 1.35,
    skillGradeBonus: 1,
    accentHex: '#6BB5F5',
    desc: '적 Lv.+4 · 반복 전리품 ×1.35',
  },
  {
    id: 'EXTREME',
    label: '수라 시련',
    shortLabel: '수라',
    levelBonus: 9,
    diffBonus: 2,
    rewardMult: 1.75,
    skillGradeBonus: 2,
    accentHex: '#F59E0B',
    desc: '적 Lv.+9 · 반복 전리품 ×1.75',
  },
  {
    id: 'SUPREME',
    label: '무신 극한',
    shortLabel: '극한',
    levelBonus: 15,
    diffBonus: 3,
    rewardMult: 2.3,
    skillGradeBonus: 3,
    accentHex: '#F06A59',
    desc: '적 Lv.+15 · 반복 전리품 ×2.30',
  },
];

export function getTowerDifficultyDef(id?: TowerDifficultyId): TowerDifficultyDef {
  return TOWER_DIFFICULTIES.find((d) => d.id === id) ?? TOWER_DIFFICULTIES[0];
}

export interface TowerModifierDef {
  id: TowerModifierId;
  name: string;
  shortTag: string;
  accentHex: string;
  desc: string;
  tip: string;
}

export const TOWER_FLOOR_MODIFIERS: Record<TowerModifierId, TowerModifierDef> = {
  BLAZING_DUEL: {
    id: 'BLAZING_DUEL',
    name: '화염 혈전',
    shortTag: '화공 격화',
    accentHex: '#F97316',
    desc: '화기·돌격 병력이 전열을 강하게 압박하는 초고화력 전장입니다.',
    tip: '수(水) 속성 책사나 견고한 방패진으로 정면 화력을 상쇄하세요.',
  },
  IRON_WALL: {
    id: 'IRON_WALL',
    name: '철벽 방진',
    shortTag: '고방어',
    accentHex: '#94A3B8',
    desc: '적 수비대가 요새와 방패진을 바탕으로 끈질기게 버티는 장기전입니다.',
    tip: '책략·방어 관통 무장이나 화공 연계를 편성해 진형을 무너뜨리세요.',
  },
  SWIFT_WIND: {
    id: 'SWIFT_WIND',
    name: '질풍 기동',
    shortTag: '고속 기병',
    accentHex: '#22D3EE',
    desc: '기동력이 높은 기병·궁병대가 외곽에서 연달아 타격해 옵니다.',
    tip: '창병 선봉으로 돌격을 저지하고 사거리가 긴 원거리 화력을 배치하세요.',
  },
  ARCANE_TIDE: {
    id: 'ARCANE_TIDE',
    name: '기문 책략',
    shortTag: '술수 난무',
    accentHex: '#A78BFA',
    desc: '적 책사진이 다수의 오행 책략과 상태이상으로 전장을 흔듭니다.',
    tip: '기동 높은 기병이나 저격수로 후열 책사를 우선 격파하세요.',
  },
  BLOOD_OATH: {
    id: 'BLOOD_OATH',
    name: '결사 혈맹',
    shortTag: '난타 결전',
    accentHex: '#EF4444',
    desc: '적 총수와 호위대가 공세 일변도로 밀어붙이는 정면 승부 층입니다.',
    tip: '전열 유지력과 회복·보호 계책을 챙겨 초반 폭딜을 넘기세요.',
  },
  FOG_AMBUSH: {
    id: 'FOG_AMBUSH',
    name: '안개 매복',
    shortTag: '시야 제약',
    accentHex: '#38BDF8',
    desc: '짙은 안개와 수풀 속에 복병과 원거리 사수가 도사리는 기습전입니다.',
    tip: '무리한 단독 돌파를 피하고 아군 진형 간격을 좁혀 각개격파하세요.',
  },
  TITAN_BOSS: {
    id: 'TITAN_BOSS',
    name: '거악 강림',
    shortTag: '수호 보스',
    accentHex: '#F2C15A',
    desc: '5층 단위 수호 보스가 최정예 친위대와 함께 등장하는 결전 층입니다.',
    tip: '보스 특수기의 약점을 먼저 확인하고 진형 상성 우위를 확보하세요.',
  },
  HARMONY_TRIAL: {
    id: 'HARMONY_TRIAL',
    name: '오행 균형',
    shortTag: '혼성 정예',
    accentHex: '#5ED098',
    desc: '다섯 속성과 병종이 고르게 섞인 역대 명장의 혼성 시험대입니다.',
    tip: '상성 유불리가 뚜렷하니 주력 장수의 속성 배치를 세밀하게 조정하세요.',
  },
};

const TOWER_MODIFIER_CYCLE: TowerModifierId[] = [
  'BLAZING_DUEL',
  'IRON_WALL',
  'SWIFT_WIND',
  'ARCANE_TIDE',
  'BLOOD_OATH',
  'FOG_AMBUSH',
  'HARMONY_TRIAL',
];

function resolveTowerModifierId(floor: number): TowerModifierId {
  if (floor % 5 === 0) return 'TITAN_BOSS';
  return TOWER_MODIFIER_CYCLE[(floor - 1) % TOWER_MODIFIER_CYCLE.length];
}

export const DAILY_QUEST_DEFS: DailyQuestDef[] = [
  {
    id: 'daily_battle',
    title: '전장 승전 보고',
    description: '출정 작전 또는 천하비무탑에서 전투 1회 승리 (소탕 포함)',
    target: 1,
    reward: { gold: 280, stones: 2, fame: 30 },
  },
  {
    id: 'daily_citadel',
    title: '치소 내정 시찰',
    description: '치소 정청에서 일일 집무 또는 특별 군의 1회 수행',
    target: 1,
    reward: { gold: 180, wood: 25, iron: 20, stoneMat: 20 },
  },
  {
    id: 'daily_growth',
    title: '삼군 무예 단련',
    description: '장수 스킬 강화, 오행 단련, 병서 수련 또는 등급 승급 1회',
    target: 1,
    reward: { midBooks: 1, seals: 2, gold: 150 },
  },
  {
    id: 'daily_bond',
    title: '장수 의기투합',
    description: '인연 교류에서 비무·토론·연회 또는 대화·선물 1회 진행',
    target: 1,
    reward: { giftWine: 1, gold: 140, fame: 20 },
  },
  {
    id: 'daily_all',
    title: '금일 군무 완수',
    description: '오늘의 일일 군무 4종을 모두 완료하세요',
    target: 4,
    reward: { tickets: 1, masterBooks: 60, gold: 450, seals: 2 },
  },
];

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  // COMBAT
  {
    id: 'ach_win_1',
    category: 'COMBAT',
    title: '초전 필승',
    description: '전투에서 누적 1회 승리 달성',
    target: 1,
    reward: { gold: 300, tickets: 1, lowBooks: 2 },
  },
  {
    id: 'ach_win_10',
    category: 'COMBAT',
    title: '백전노장의 서막',
    description: '전투에서 누적 10회 승리 달성',
    target: 10,
    reward: { gold: 800, seals: 4, midBooks: 2 },
  },
  {
    id: 'ach_win_30',
    category: 'COMBAT',
    title: '천하를 횡행하다',
    description: '전투에서 누적 30회 승리 달성',
    target: 30,
    reward: { gold: 2000, tickets: 3, highBooks: 2, masterBooks: 120 },
  },
  {
    id: 'ach_kills_50',
    category: 'COMBAT',
    title: '선봉 파죽지세',
    description: '전장에서 적 부대 누적 50격파 달성',
    target: 50,
    reward: { gold: 700, stones: 5, classManuals: 2 },
  },
  {
    id: 'ach_kills_200',
    category: 'COMBAT',
    title: '일당백의 무위',
    description: '전장에서 적 부대 누적 200격파 달성',
    target: 200,
    reward: { gold: 1800, seals: 6, legendBooks: 1 },
  },
  {
    id: 'ach_diff_5',
    category: 'COMBAT',
    title: '폐업의 정복자',
    description: '폐업(Ⅴ) 난이도 이상 전장 승리',
    target: 5,
    reward: { gold: 1500, tickets: 2, highBooks: 2 },
  },
  {
    id: 'ach_diff_8',
    category: 'COMBAT',
    title: '악몽을 베는 칼날',
    description: '악몽 Ⅲ(Ⅷ) 난이도 이상 전장 승리',
    target: 8,
    reward: { gold: 3000, seals: 8, legendBooks: 2, masterBooks: 200 },
  },
  {
    id: 'ach_tower_5',
    category: 'COMBAT',
    title: '비무탑 등반 개시',
    description: '천하비무탑 5층 정복',
    target: 5,
    reward: { gold: 600, tickets: 1, midBooks: 2 },
  },
  {
    id: 'ach_tower_15',
    category: 'COMBAT',
    title: '중원 고수 격파',
    description: '천하비무탑 15층 정복',
    target: 15,
    reward: { gold: 1800, tickets: 2, seals: 5, highBooks: 2 },
  },
  {
    id: 'ach_tower_30',
    category: 'COMBAT',
    title: '중원 패왕 돌파',
    description: '천하비무탑 30층 정복',
    target: 30,
    reward: { gold: 5000, tickets: 5, seals: 12, legendBooks: 3, masterBooks: 350 },
  },
  {
    id: 'ach_tower_40',
    category: 'COMBAT',
    title: '태고 명장 제압자',
    description: '천하비무탑 40층 정복',
    target: 40,
    reward: { gold: 7500, tickets: 6, seals: 16, legendBooks: 4, masterBooks: 480 },
  },
  {
    id: 'ach_tower_50',
    category: 'COMBAT',
    title: '천하무쌍 정상 제패',
    description: '천하비무탑 최종 50층 정복',
    target: 50,
    reward: { gold: 12000, tickets: 8, seals: 24, legendBooks: 6, masterBooks: 700, horseSummon: 2 },
  },

  // GROWTH
  {
    id: 'ach_hero_6',
    category: 'GROWTH',
    title: '인재가 모이는 곳',
    description: '아군 장수 6명 이상 등용',
    target: 6,
    reward: { gold: 500, tickets: 1, giftWine: 2 },
  },
  {
    id: 'ach_hero_15',
    category: 'GROWTH',
    title: '호걸 운집',
    description: '아군 장수 15명 이상 등용',
    target: 15,
    reward: { gold: 1400, seals: 4, tickets: 2 },
  },
  {
    id: 'ach_promo_b',
    category: 'GROWTH',
    title: '정예 장수 승급',
    description: '보유 장수 중 1명 이상 B등급(2단계) 이상 승급',
    target: 2,
    reward: { gold: 700, seals: 3, midBooks: 1 },
  },
  {
    id: 'ach_promo_s',
    category: 'GROWTH',
    title: '천하 S등급 명장',
    description: '보유 장수 중 1명 이상 S등급(4단계) 승급',
    target: 4,
    reward: { gold: 2500, tickets: 3, legendBooks: 1, masterBooks: 150 },
  },

  // CITADEL
  {
    id: 'ach_citadel_12',
    category: 'CITADEL',
    title: '요새의 기틀',
    description: '치소 시설 총합 레벨 12 달성',
    target: 12,
    reward: { gold: 500, wood: 50, iron: 50, stoneMat: 50 },
  },
  {
    id: 'ach_citadel_35',
    category: 'CITADEL',
    title: '난공불락 대치소',
    description: '치소 시설 총합 레벨 35 달성',
    target: 35,
    reward: { gold: 1600, stones: 8, tickets: 2 },
  },
  {
    id: 'ach_citadel_65',
    category: 'CITADEL',
    title: '천하 제일 거성',
    description: '치소 시설 총합 레벨 65 달성',
    target: 65,
    reward: { gold: 3200, seals: 8, legendBooks: 1, horseSummon: 2 },
  },

  // COLLECTION
  {
    id: 'ach_bond_1',
    category: 'COLLECTION',
    title: '도원결의의 시작',
    description: '인연 등급 Lv.3(결의) 1쌍 이상 달성',
    target: 1,
    reward: { gold: 600, giftWine: 2, fame: 80 },
  },
  {
    id: 'ach_items_10',
    category: 'COLLECTION',
    title: '무기고의 명품들',
    description: '무기·방어구·보물 등 장비 총 10개 이상 보유',
    target: 10,
    reward: { gold: 900, stones: 6, classManuals: 2 },
  },
  {
    id: 'ach_horse_lv5',
    category: 'COLLECTION',
    title: '질풍노도의 명마',
    description: '전마 레벨 5 이상 육성 달성',
    target: 5,
    reward: { gold: 800, horseSummon: 2, seals: 3 },
  },
  {
    id: 'ach_prov_3',
    category: 'COMBAT',
    title: '일주 자사의 기틀',
    description: '천하통일 영지 3주 이상 점령',
    target: 3,
    reward: { gold: 900, tickets: 2, seals: 3 },
  },
  {
    id: 'ach_prov_6',
    category: 'COMBAT',
    title: '사방 주목의 위엄',
    description: '천하통일 영지 6주 이상 점령',
    target: 6,
    reward: { gold: 2000, tickets: 3, highBooks: 2, horseSummon: 1 },
  },
  {
    id: 'ach_prov_12',
    category: 'COMBAT',
    title: '사해 통일 · 천하패왕',
    description: '천하통일 중원 12주 완전 제패',
    target: 12,
    reward: { gold: 6000, tickets: 6, seals: 15, legendBooks: 3, masterBooks: 400 },
  },
  {
    id: 'ach_tech_8',
    category: 'CITADEL',
    title: '패도 연구의 시초',
    description: '군주 패도 연구 총합 8레벨 달성',
    target: 8,
    reward: { gold: 800, fame: 100, midBooks: 2 },
  },
  {
    id: 'ach_tech_24',
    category: 'CITADEL',
    title: '치국평천하의 대업',
    description: '군주 패도 연구 총합 24레벨 달성',
    target: 24,
    reward: { gold: 2800, tickets: 3, seals: 8, legendBooks: 1 },
  },
  {
    id: 'ach_wb_win_1',
    category: 'COMBAT',
    title: '패왕을 꺾은 용장',
    description: '패왕 토벌전에서 1회 이상 승리 달성',
    target: 1,
    reward: { gold: 1200, tickets: 2, highBooks: 1, stones: 5 },
  },
  {
    id: 'ach_event_5',
    category: 'CITADEL',
    title: '명군의 결단',
    description: '일일 군주 칙령(천하 동향 사건) 5회 결단',
    target: 5,
    reward: { gold: 900, giftWine: 2, seals: 3 },
  },
  // PATCH EXPANSION (12종 추가)
  {
    id: 'ach_hero_30',
    category: 'COLLECTION',
    title: '천하 호걸 운집',
    description: '보유 장수 30명 달성',
    target: 30,
    reward: { gold: 1800, tickets: 3, seals: 5, highBooks: 2 },
  },
  {
    id: 'ach_hero_45',
    category: 'COLLECTION',
    title: '영웅호걸 대집결',
    description: '보유 장수 45명 달성',
    target: 45,
    reward: { gold: 4200, tickets: 6, seals: 10, legendBooks: 2, masterBooks: 200 },
  },
  {
    id: 'ach_samgong_3',
    category: 'CITADEL',
    title: '조정 삼공 체제 확립',
    description: '태위·사도·사공 삼공 3좌 모두 장수 임명',
    target: 3,
    reward: { gold: 1200, fame: 150, seals: 4, tickets: 2 },
  },
  {
    id: 'ach_samgong_rank',
    category: 'CITADEL',
    title: '구품중정 · 만조백관',
    description: '삼공 3좌 품계 총합 9품 달성',
    target: 9,
    reward: { gold: 3200, fame: 300, tickets: 4, legendBooks: 1, stones: 8 },
  },
  {
    id: 'ach_equip_set_1',
    category: 'COLLECTION',
    title: '신물 세트 공명',
    description: '장수 1명에게 2세트 이상의 장비 세트 공명 발동',
    target: 1,
    reward: { gold: 900, stones: 4, seals: 3, tickets: 1 },
  },
  {
    id: 'ach_equip_set_full',
    category: 'COLLECTION',
    title: '전설 장비 완전체',
    description: '장수 1명에게 동일 장비 세트 4세트 효과 발동',
    target: 4,
    reward: { gold: 3600, tickets: 5, legendBooks: 2, stones: 10 },
  },
  {
    id: 'ach_collection_8',
    category: 'COLLECTION',
    title: '천하 명보 도감관',
    description: '전통 도감 세트 8종 이상 완성',
    target: 8,
    reward: { gold: 2500, tickets: 4, highBooks: 2, horseSummon: 1 },
  },
  {
    id: 'ach_chronicle_10',
    category: 'CITADEL',
    title: '사관의 붓끝 · 영웅사',
    description: '천하 전쟁 연대기 10개 이상 기록 달성',
    target: 10,
    reward: { gold: 1100, fame: 120, midBooks: 3, giftWine: 2 },
  },
  {
    id: 'ach_diff_12',
    category: 'COMBAT',
    title: '수라 천하 무쌍',
    description: '난이도 12 이상 전장 최초 정복',
    target: 12,
    reward: { gold: 5500, tickets: 6, seals: 14, legendBooks: 3, masterBooks: 320 },
  },
  {
    id: 'ach_cmd_tactic_20',
    category: 'COMBAT',
    title: '신출귀몰 군령가',
    description: '전투에서 군주 책략(군령) 누적 20회 발동',
    target: 20,
    reward: { gold: 1600, fame: 180, seals: 5, highBooks: 2 },
  },
  {
    id: 'ach_union_all',
    category: 'COLLECTION',
    title: '가문 팔방 결속',
    description: '가문 유니온 보드 8개 구역 모두 배치 완료',
    target: 8,
    reward: { gold: 2800, tickets: 4, masterBooks: 180, stones: 6 },
  },
  {
    id: 'ach_war_art_5',
    category: 'GROWTH',
    title: '비전 병법 마스터',
    description: '전략 전법(병법서) 5종 이상 해금 달성',
    target: 5,
    reward: { gold: 1800, seals: 6, highBooks: 2, legendBooks: 1 },
  },
];

const FEMALE_ART = {
  xiaoqiao: '/src/assets/images/hero_xiaoqiao_manhwa_1798208642448.jpg',
  daqiao: '/src/assets/images/hero_daqiao_manhwa_1798208643816.jpg',
  zhenji: '/src/assets/images/hero_zhenji_manhwa_1798208642279.jpg',
  huangyueying: '/src/assets/images/hero_huangyueying_manhwa_1798208643900.jpg',
  lvlingqi: '/src/assets/images/hero_lvlingqi_manhwa_1798208660181.jpg',
  wangyuanji: '/src/assets/images/hero_wangyuanji_manhwa_1798208641935.jpg',
  sunshangxiang: '/src/assets/images/sunshangxiang_patch_hd_1798127996965.jpg',
  diaochan: '/src/assets/images/hero_diaochan_manhwa_1798207380911.jpg',
  zhangxingcai: '/src/assets/images/hero_zhangxingcai_1795974373206.jpg',
  guanyinping: '/src/assets/images/hero_guanyinping_1795974374408.jpg',
  xuesolan: '/src/assets/images/hero_xuesolan_distinct_1797515408761.jpg',
  suyeonhwa: '/src/assets/images/hero_suyeonhwa_1797068786731.jpg',
  zhugeliang: '/src/assets/images/hero_zhugeliang_dynamic_1798200686976.jpg',
};

const TOWER_FLOOR_TEMPLATES: {
  title: string;
  subtitle: string;
  region: string;
  weather: WeatherType;
  terrainFocus: TerrainType;
  formation: FormationId;
  bossId: string;
  escortIds: string[];
  bossCustomName?: string;
  bossCustomTitle?: string;
  bossCustomPortraitUrl?: string;
  bossCustomQuote?: string;
  bossCustomClass?: TroopClassId;
  bossCustomElement?: ElementType;
  bossSkillMechanicId?: TowerFloorSpec['bossSkillMechanicId'];
  escortOverrides?: TowerFloorSpec['escortOverrides'];
}[] = [
  {
    title: '1층 · 영천 초토전',
    subtitle: '황건 잔당 선봉',
    region: '영천 외곽',
    weather: 'CLEAR',
    terrainFocus: 'FOREST',
    formation: 'CRANE',
    bossId: 'en_zhangjiao',
    escortIds: ['en_huaxiong', 'en_caoren'],
  },
  {
    title: '2층 · 사수관 돌파',
    subtitle: '서량 선봉 화웅',
    region: '사수관',
    weather: 'WIND',
    terrainFocus: 'PLAIN',
    formation: 'ARROW',
    bossId: 'en_huaxiong',
    escortIds: ['en_yanliang', 'en_wenchou'],
  },
  {
    title: '3층 · 백마진 여울목',
    subtitle: '하북 선봉 기병',
    region: '백마 나루',
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    formation: 'FISH',
    bossId: 'en_yanliang',
    escortIds: ['en_wenchou', 'en_yuanshao', 'en_caoren'],
  },
  {
    title: '4층 · 연주 평원전',
    subtitle: '조씨 호위 중진',
    region: '연주',
    weather: 'CLEAR',
    terrainFocus: 'PLAIN',
    formation: 'SQUARE',
    bossId: 'en_caoren',
    escortIds: ['en_xiahoudun', 'en_xuchu', 'en_guojia'],
  },
  {
    title: '5층 · 호뢰관 관문',
    subtitle: '함진영과 여령기 선봉',
    region: '호뢰관',
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    formation: 'SQUARE',
    bossId: 'en_gaoshun',
    escortIds: ['en_huaxiong', 'en_pangde', 'en_xiahoudun'],
    escortOverrides: [
      { name: '여령기', title: '비장의 장녀 · 무쌍 십자극', portraitUrl: FEMALE_ART.lvlingqi, troopClass: 'heavy_cavalry', element: 'FIRE' },
    ],
  },
  {
    title: '6층 · 하북 원소 본대',
    subtitle: '사세삼공 대군',
    region: '관도 남안',
    weather: 'FOG',
    terrainFocus: 'FOREST',
    formation: 'CRANE',
    bossId: 'en_yuanshao',
    escortIds: ['en_yanliang', 'en_wenchou', 'en_gaoshun'],
  },
  {
    title: '7층 · 강동 이교 화랑전',
    subtitle: '소교·대교 강동 쌍화',
    region: '파양호',
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    formation: 'SNAKE',
    bossId: 'en_taishici',
    bossCustomName: '소교',
    bossCustomTitle: '강동의 꽃 · 천화의 무희궁수',
    bossCustomPortraitUrl: FEMALE_ART.xiaoqiao,
    bossCustomQuote: '강동의 등불 아래 제 부채와 화살을 피하실 수 있을까요?',
    bossCustomClass: 'archer',
    bossCustomElement: 'FIRE',
    escortIds: ['en_guojia', 'en_ganning', 'en_caoren'],
    escortOverrides: [
      { name: '대교', title: '강동의 청류 · 이교의 장녀', portraitUrl: FEMALE_ART.daqiao, troopClass: 'strategist', element: 'WATER' },
    ],
  },
  {
    title: '8층 · 형남 백보천양',
    subtitle: '노장 황충과 황월영의 기관',
    region: '장사성',
    weather: 'WIND',
    terrainFocus: 'MOUNTAIN',
    formation: 'CRANE',
    bossId: 'en_huangzhong',
    escortIds: ['en_pangtong', 'en_jiangwei', 'en_ganning'],
    escortOverrides: [
      { name: '황월영', title: '와룡의 반려 · 기묘의 여책사', portraitUrl: FEMALE_ART.huangyueying, troopClass: 'siege', element: 'EARTH' },
    ],
  },
  {
    title: '9층 · 업성 철벽 수비',
    subtitle: '위군 호치·악래 호위대',
    region: '업성',
    weather: 'CLEAR',
    terrainFocus: 'FORTRESS',
    formation: 'SQUARE',
    bossId: 'en_dianwei',
    escortIds: ['en_xuchu', 'en_caoren', 'en_guojia', 'en_xiahoudun'],
  },
  {
    title: '10층 · 낙수 여신 수호층',
    subtitle: '견희와 위군 정예 친위대',
    region: '관도 요새',
    weather: 'FOG',
    terrainFocus: 'FORTRESS',
    formation: 'ARROW',
    bossId: 'en_guojia',
    bossCustomName: '견희',
    bossCustomTitle: '낙수의 여신 · 위진의 가희',
    bossCustomPortraitUrl: FEMALE_ART.zhenji,
    bossCustomQuote: '달빛 어린 낙수의 파도가 그대들의 전열을 삼키리라.',
    bossCustomClass: 'strategist',
    bossCustomElement: 'WATER',
    bossSkillMechanicId: 'FROST_SHACKLE',
    escortIds: ['en_yanliang', 'en_wenchou', 'en_xiahoudun', 'en_xuchu'],
  },
  {
    title: '11층 · 남만 밀림전',
    subtitle: '남만왕 맹획의 진격',
    region: '남만 협곡',
    weather: 'RAIN',
    terrainFocus: 'FOREST',
    formation: 'CRESCENT',
    bossId: 'en_menghuo',
    escortIds: ['en_pangde', 'en_ganning', 'en_taishici', 'en_huangzhong'],
  },
  {
    title: '12층 · 강동 효희 기습',
    subtitle: '손상향의 궁기병 돌파진',
    region: '동관',
    weather: 'WIND',
    terrainFocus: 'MOUNTAIN',
    formation: 'ARROW',
    bossId: 'en_pangde',
    bossCustomName: '손상향',
    bossCustomTitle: '강동 효희 · 활쏘는 공주',
    bossCustomPortraitUrl: FEMALE_ART.sunshangxiang,
    bossCustomQuote: '내 활시위를 우습게 보지 마! 순식간에 꿰뚫어 주지!',
    bossCustomClass: 'archer',
    bossCustomElement: 'FIRE',
    escortIds: ['en_huaxiong', 'en_gaoshun', 'en_xuchu', 'en_yanliang'],
  },
  {
    title: '13층 · 적벽 화계 진지',
    subtitle: '봉추 방통과 태평도',
    region: '적벽 강안',
    weather: 'WIND',
    terrainFocus: 'RIVER',
    formation: 'ANHANG',
    bossId: 'en_pangtong',
    escortIds: ['en_zhangjiao', 'en_ganning', 'en_taishici', 'en_guojia'],
  },
  {
    title: '14층 · 기산 쌍성 북벌진',
    subtitle: '강유·황월영 기관 협공',
    region: '기산 산맥',
    weather: 'FOG',
    terrainFocus: 'MOUNTAIN',
    formation: 'ANHANG',
    bossId: 'en_jiangwei',
    escortIds: ['en_huangzhong', 'en_pangtong', 'en_caoren', 'en_taishici'],
    escortOverrides: [
      { name: '장성채', title: '익덕의 여식 · 철벽 장창녀', portraitUrl: FEMALE_ART.zhangxingcai, troopClass: 'shield_infantry', element: 'EARTH' },
    ],
  },
  {
    title: '15층 · 연환미인 천공 심판',
    subtitle: '초선 · 태평도 대현량사',
    region: '광종 성채',
    weather: 'FOG',
    terrainFocus: 'FORTRESS',
    formation: 'ANHANG',
    bossId: 'en_zhangjiao',
    bossCustomName: '초선',
    bossCustomTitle: '폐월의 무희 · 연환의 책사',
    bossCustomPortraitUrl: FEMALE_ART.diaochan,
    bossCustomQuote: '아름다운 춤사위 속에 천하를 가르는 칼날이 숨어 있답니다.',
    bossCustomClass: 'strategist',
    bossCustomElement: 'WOOD',
    bossSkillMechanicId: 'PHANTOM_DOPPEL',
    escortIds: ['en_guojia', 'en_dianwei', 'en_xuchu', 'en_caoren', 'en_gaoshun'],
  },
  {
    title: '16층 · 촉한 쌍성 수호전',
    subtitle: '장성채·관은병 철벽 공방',
    region: '한중 고개',
    weather: 'CLEAR',
    terrainFocus: 'PLAIN',
    formation: 'FISH',
    bossId: 'en_xuchu',
    bossCustomName: '관은병',
    bossCustomTitle: '무성의 여식 · 청룡 파갑장',
    bossCustomPortraitUrl: FEMALE_ART.guanyinping,
    bossCustomQuote: '아버님의 의리와 청룡의 이름으로 이 길을 지키겠어요!',
    bossCustomClass: 'halberdier',
    bossCustomElement: 'WOOD',
    escortIds: ['en_dianwei', 'en_xiahoudun', 'en_pangde', 'en_guojia', 'en_caoren'],
    escortOverrides: [
      { name: '장성채', title: '촉한 철벽 창수', portraitUrl: FEMALE_ART.zhangxingcai, troopClass: 'shield_infantry', element: 'EARTH' },
    ],
  },
  {
    title: '17층 · 합비 호위 총공세',
    subtitle: '강동 맹장 총출동',
    region: '소요진',
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    formation: 'PURSUIT',
    bossId: 'en_ganning',
    escortIds: ['en_taishici', 'en_huangzhong', 'en_jiangwei', 'en_pangtong', 'en_menghuo'],
  },
  {
    title: '18층 · 선견의 명규 위군진',
    subtitle: '왕원희와 조씨 근위대',
    region: '허창 성하',
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    formation: 'SQUARE',
    bossId: 'en_caoren',
    bossCustomName: '왕원희',
    bossCustomTitle: '선견의 여책사 · 천뢰의 명규',
    bossCustomPortraitUrl: FEMALE_ART.wangyuanji,
    bossCustomQuote: '당신들의 허점은 이미 열 수 전에 꿰뚫어 보았습니다.',
    bossCustomClass: 'strategist',
    bossCustomElement: 'METAL',
    escortIds: ['en_dianwei', 'en_xuchu', 'en_xiahoudun', 'en_guojia', 'en_pangde'],
  },
  {
    title: '19층 · 전국 사대명장 전초',
    subtitle: '노장 염파의 부동진',
    region: '장평 고원',
    weather: 'FOG',
    terrainFocus: 'MOUNTAIN',
    formation: 'SQUARE',
    bossId: 'en_lianpo',
    escortIds: ['en_caoren', 'en_gaoshun', 'en_huangzhong', 'en_jiangwei', 'en_guojia'],
  },
  {
    title: '20층 · 북방 명장 이목의 관문',
    subtitle: '불패의 수성장 이목',
    region: '안문관',
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    formation: 'CRESCENT',
    bossId: 'en_limu',
    escortIds: ['en_lianpo', 'en_pangde', 'en_xiahoudun', 'en_huangzhong', 'en_guojia', 'en_gaoshun'],
  },
  {
    title: '21층 · 천리 기병 곽거병',
    subtitle: '한무제 표기장군 돌격대',
    region: '하서 회랑',
    weather: 'WIND',
    terrainFocus: 'PLAIN',
    formation: 'ARROW',
    bossId: 'en_huoqubing',
    escortIds: ['en_pangde', 'en_yanliang', 'en_wenchou', 'en_ganning', 'en_taishici', 'en_xuchu'],
  },
  {
    title: '22층 · 병성 손무의 허실진',
    subtitle: '손자병법 오행 책략진',
    region: '고소대',
    weather: 'FOG',
    terrainFocus: 'FOREST',
    formation: 'SNAKE',
    bossId: 'en_sunwu',
    escortIds: ['en_guojia', 'en_pangtong', 'en_jiangwei', 'en_limu', 'en_taishici', 'en_caoren'],
  },
  {
    title: '23층 · 비장혈맥 여령기 출진',
    subtitle: '무쌍 십자극의 공주 돌격',
    region: '장평 협곡',
    weather: 'RAIN',
    terrainFocus: 'MOUNTAIN',
    formation: 'CRESCENT',
    bossId: 'en_baiqi',
    bossCustomName: '여령기',
    bossCustomTitle: '비장의 장녀 · 무쌍 십자극',
    bossCustomPortraitUrl: FEMALE_ART.lvlingqi,
    bossCustomQuote: '아버지께 부끄럽지 않도록 전원 이곳에서 쓰러뜨려 주마!',
    bossCustomClass: 'heavy_cavalry',
    bossCustomElement: 'FIRE',
    escortIds: ['en_lianpo', 'en_dianwei', 'en_xuchu', 'en_gaoshun', 'en_huangzhong', 'en_pangtong'],
  },
  {
    title: '24층 · 국사무쌍 한신의 배수진',
    subtitle: '다다익선의 대군 지휘',
    region: '해하 전선',
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    formation: 'ANHANG',
    bossId: 'en_hanxin',
    escortIds: ['en_huoqubing', 'en_sunwu', 'en_jiangwei', 'en_guojia', 'en_xiahoudun', 'en_huangzhong'],
  },
  {
    title: '25층 · 서초패왕 항우 선봉전',
    subtitle: '역발산기개세의 일격',
    region: '팽성',
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    formation: 'ARROW',
    bossId: 'en_xiangyu',
    escortIds: ['en_huoqubing', 'en_baiqi', 'en_dianwei', 'en_xuchu', 'en_pangde', 'en_sunwu'],
  },
  {
    title: '26층 · 백두 설화 설소란',
    subtitle: '고구려 한빙 신궁과 여장수',
    region: '진조 국경',
    weather: 'FOG',
    terrainFocus: 'MOUNTAIN',
    formation: 'SQUARE',
    bossId: 'en_limu',
    bossCustomName: '설소란',
    bossCustomTitle: '설원의 여신궁 · 북방의 그림자',
    bossCustomPortraitUrl: FEMALE_ART.xuesolan,
    bossCustomQuote: '북풍의 얼음 화살은 한 번도 표적을 놓치지 않아요.',
    bossCustomClass: 'archer',
    bossCustomElement: 'WATER',
    escortIds: ['en_lianpo', 'en_hanxin', 'en_caoren', 'en_gaoshun', 'en_guojia', 'en_taishici'],
    escortOverrides: [
      { name: '수연화', title: '청류의 무희 장수', portraitUrl: FEMALE_ART.suyeonhwa, troopClass: 'strategist', element: 'WATER' },
    ],
  },
  {
    title: '27층 · 초한 병선 총집결',
    subtitle: '한신·손무·곽거병 삼중 협공',
    region: '회음',
    weather: 'WIND',
    terrainFocus: 'RIVER',
    formation: 'PURSUIT',
    bossId: 'en_hanxin',
    escortIds: ['en_sunwu', 'en_huoqubing', 'en_limu', 'en_jiangwei', 'en_pangtong', 'en_taishici'],
  },
  {
    title: '28층 · 와룡 부인 기묘진',
    subtitle: '황월영의 연노·목우 방진',
    region: '함곡관',
    weather: 'RAIN',
    terrainFocus: 'FORTRESS',
    formation: 'FISH',
    bossId: 'en_jiangwei',
    bossCustomName: '황월영',
    bossCustomTitle: '기묘의 여책사 · 연노 대장',
    bossCustomPortraitUrl: FEMALE_ART.huangyueying,
    bossCustomQuote: '제 새 기관 장치의 첫 실전 상대가 되어 주실래요?',
    bossCustomClass: 'siege',
    bossCustomElement: 'EARTH',
    escortIds: ['en_xiangyu', 'en_baiqi', 'en_lianpo', 'en_huoqubing', 'en_sunwu', 'en_hanxin'],
  },
  {
    title: '29층 · 태고의 병법 대전',
    subtitle: '한신·손무·백기·곽거병 극한진',
    region: '오강 강안',
    weather: 'FOG',
    terrainFocus: 'FORTRESS',
    formation: 'ANHANG',
    bossId: 'en_sunwu',
    escortIds: ['en_hanxin', 'en_baiqi', 'en_huoqubing', 'en_xiangyu', 'en_limu', 'en_lianpo'],
  },
  // === 30F ~ 50F: 완전히 차별화된 여장수 · 특수 테마 · 초월 보스 구역 ===
  {
    title: '30층 · 경국미인 연환 환영전',
    subtitle: '초선과 오대 여장수 총출동 수호층',
    region: '천하경국단',
    weather: 'FOG',
    terrainFocus: 'FORTRESS',
    formation: 'BAGUA',
    bossId: 'en_guojia',
    bossCustomName: '초선 · 경국 환희',
    bossCustomTitle: '폐월의 주인 · 30층 수호보스',
    bossCustomPortraitUrl: FEMALE_ART.diaochan,
    bossCustomQuote: '환상 속에서 영웅들이 서로 칼을 겨누게 될 거예요.',
    bossCustomClass: 'strategist',
    bossCustomElement: 'WOOD',
    bossSkillMechanicId: 'PHANTOM_DOPPEL',
    escortIds: ['en_taishici', 'en_pangtong', 'en_caoren', 'en_xuchu', 'en_jiangwei', 'en_hanxin'],
    escortOverrides: [
      { name: '소교', portraitUrl: FEMALE_ART.xiaoqiao, troopClass: 'archer', element: 'FIRE' },
      { name: '대교', portraitUrl: FEMALE_ART.daqiao, troopClass: 'strategist', element: 'WATER' },
      { name: '견희', portraitUrl: FEMALE_ART.zhenji, troopClass: 'strategist', element: 'WATER' },
      { name: '손상향', portraitUrl: FEMALE_ART.sunshangxiang, troopClass: 'archer', element: 'FIRE' },
      { name: '여령기', portraitUrl: FEMALE_ART.lvlingqi, troopClass: 'heavy_cavalry', element: 'FIRE' },
    ],
  },
  {
    title: '31층 · 적벽 연화 홍련 화공',
    subtitle: '소교의 불타는 강동 화계진',
    region: '적벽 화선',
    weather: 'WIND',
    terrainFocus: 'RIVER',
    formation: 'CRANE',
    bossId: 'en_pangtong',
    bossCustomName: '소교 · 홍련 화후',
    bossCustomTitle: '적벽을 태우는 꽃',
    bossCustomPortraitUrl: FEMALE_ART.xiaoqiao,
    bossCustomQuote: '동남풍이 불어요! 모든 강물이 붉은 연꽃으로 피어날 거예요!',
    bossCustomClass: 'archer',
    bossCustomElement: 'FIRE',
    bossSkillMechanicId: 'INFERNO_DOMAIN',
    escortIds: ['en_ganning', 'en_taishici', 'en_guojia', 'en_huangzhong', 'en_zhangjiao', 'en_xiahoudun'],
    escortOverrides: [
      { name: '손상향', portraitUrl: FEMALE_ART.sunshangxiang, troopClass: 'archer', element: 'FIRE' },
    ],
  },
  {
    title: '32층 · 강동 청류 빙결 수막',
    subtitle: '대교의 둔화·기력 냉각 봉쇄전',
    region: '강동 수성',
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    formation: 'SNAKE',
    bossId: 'en_guojia',
    bossCustomName: '대교 · 청류 한빙',
    bossCustomTitle: '얼어붙은 강동의 물결',
    bossCustomPortraitUrl: FEMALE_ART.daqiao,
    bossCustomQuote: '거친 물결을 잠재우니, 한 발짝도 나아갈 수 없을 것입니다.',
    bossCustomClass: 'strategist',
    bossCustomElement: 'WATER',
    bossSkillMechanicId: 'FROST_SHACKLE',
    escortIds: ['en_limu', 'en_caoren', 'en_gaoshun', 'en_jiangwei', 'en_taishici', 'en_ganning'],
    escortOverrides: [
      { name: '수연화', portraitUrl: FEMALE_ART.suyeonhwa, troopClass: 'strategist', element: 'WATER' },
    ],
  },
  {
    title: '33층 · 효희 천리 궁기병 연사',
    subtitle: '손상향의 폭풍 혈전 돌격진',
    region: '오월 평원',
    weather: 'WIND',
    terrainFocus: 'PLAIN',
    formation: 'PURSUIT',
    bossId: 'en_huoqubing',
    bossCustomName: '손상향 · 질풍 효희',
    bossCustomTitle: '활과 말로 천하를 달리는 공주',
    bossCustomPortraitUrl: FEMALE_ART.sunshangxiang,
    bossCustomQuote: '도망칠 수 있을 거라 생각했어? 화살비 맛 좀 봐!',
    bossCustomClass: 'archer',
    bossCustomElement: 'FIRE',
    bossSkillMechanicId: 'BLOOD_BERSERK',
    escortIds: ['en_taishici', 'en_huangzhong', 'en_pangde', 'en_ganning', 'en_yanliang', 'en_wenchou'],
    escortOverrides: [
      { name: '설소란', portraitUrl: FEMALE_ART.xuesolan, troopClass: 'archer', element: 'WATER' },
    ],
  },
  {
    title: '34층 · 목우유마 기관 천뢰진',
    subtitle: '황월영의 자동 공성 · 낙뢰 함정',
    region: '와룡 공방',
    weather: 'FOG',
    terrainFocus: 'MOUNTAIN',
    formation: 'HEXAGRAM',
    bossId: 'en_jiangwei',
    bossCustomName: '황월영 · 천공 기관사',
    bossCustomTitle: '팔진 연노와 뇌전의 지배자',
    bossCustomPortraitUrl: FEMALE_ART.huangyueying,
    bossCustomQuote: '제 톱니바퀴와 뇌전이 맞물리는 순간 전투는 끝입니다!',
    bossCustomClass: 'siege',
    bossCustomElement: 'EARTH',
    bossSkillMechanicId: 'THUNDER_JUDGMENT',
    escortIds: ['en_pangtong', 'en_zhangjiao', 'en_guojia', 'en_sunwu', 'en_taishici', 'en_limu'],
  },
  {
    title: '35층 · 비장의 유산 적혈 무쌍',
    subtitle: '여령기 35층 광폭 수호 보스',
    region: '적토 혈단',
    weather: 'CLEAR',
    terrainFocus: 'FORTRESS',
    formation: 'IRON_BUCKET',
    bossId: 'en_xiangyu',
    bossCustomName: '여령기 · 적혈 비장',
    bossCustomTitle: '천하무쌍의 계승자 · 35층 수호보스',
    bossCustomPortraitUrl: FEMALE_ART.lvlingqi,
    bossCustomQuote: '방천화극의 피를 잇는 나를 막아 설 자가 누구냐!',
    bossCustomClass: 'heavy_cavalry',
    bossCustomElement: 'FIRE',
    bossSkillMechanicId: 'BLOOD_BERSERK',
    escortIds: ['en_gaoshun', 'en_dianwei', 'en_xuchu', 'en_huaxiong', 'en_pangde', 'en_xiahoudun'],
    escortOverrides: [
      { name: '관은병', portraitUrl: FEMALE_ART.guanyinping, troopClass: 'halberdier', element: 'WOOD' },
    ],
  },
  {
    title: '36층 · 낙수 월야 한빙 결계',
    subtitle: '견희의 절대 영도 책략진',
    region: '월야 연못',
    weather: 'FOG',
    terrainFocus: 'RIVER',
    formation: 'BAISHUI',
    bossId: 'en_guojia',
    bossCustomName: '견희 · 월야 빙후',
    bossCustomTitle: '은빛 안개 속 여제',
    bossCustomPortraitUrl: FEMALE_ART.zhenji,
    bossCustomQuote: '달이 차오를수록 당신의 군세는 얼어붙어 무너질 뿐.',
    bossCustomClass: 'strategist',
    bossCustomElement: 'WATER',
    bossSkillMechanicId: 'FROST_SHACKLE',
    escortIds: ['en_hanxin', 'en_sunwu', 'en_jiangwei', 'en_pangtong', 'en_caoren', 'en_taishici'],
    escortOverrides: [
      { name: '왕원희', portraitUrl: FEMALE_ART.wangyuanji, troopClass: 'strategist', element: 'METAL' },
    ],
  },
  {
    title: '37층 · 선견 천뢰 봉인진',
    subtitle: '왕원희의 철두철미 뇌벌 전략',
    region: '낙양 천문대',
    weather: 'CLEAR',
    terrainFocus: 'MOUNTAIN',
    formation: 'CRESCENT',
    bossId: 'en_sunwu',
    bossCustomName: '왕원희 · 천뢰 명규',
    bossCustomTitle: '미래를 읽는 진나라의 현모',
    bossCustomPortraitUrl: FEMALE_ART.wangyuanji,
    bossCustomQuote: '모든 계책을 꿰뚫었으니, 이제 뇌전으로 심판하겠습니다.',
    bossCustomClass: 'strategist',
    bossCustomElement: 'METAL',
    bossSkillMechanicId: 'THUNDER_JUDGMENT',
    escortIds: ['en_limu', 'en_lianpo', 'en_caoren', 'en_dianwei', 'en_gaoshun', 'en_guojia'],
  },
  {
    title: '38층 · 촉한 쌍성 불굴 철벽진',
    subtitle: '장성채·관은병 난공불락 방패벽',
    region: '성도 철문',
    weather: 'RAIN',
    terrainFocus: 'FORTRESS',
    formation: 'SQUARE',
    bossId: 'en_caoren',
    bossCustomName: '장성채 · 철벽 성주',
    bossCustomTitle: '촉한의 방패를 짊어진 여장군',
    bossCustomPortraitUrl: FEMALE_ART.zhangxingcai,
    bossCustomQuote: '이 방패가 부서지지 않는 한, 단 한 명도 지나갈 수 없어요!',
    bossCustomClass: 'shield_infantry',
    bossCustomElement: 'EARTH',
    bossSkillMechanicId: 'HEGEMON_BARRIER',
    escortIds: ['en_dianwei', 'en_xuchu', 'en_gaoshun', 'en_lianpo', 'en_limu', 'en_huangzhong'],
    escortOverrides: [
      { name: '관은병', portraitUrl: FEMALE_ART.guanyinping, troopClass: 'halberdier', element: 'WOOD' },
    ],
  },
  {
    title: '39층 · 백두 설원 개마마녀진',
    subtitle: '설소란의 극한 냉각 기마화망',
    region: '백두 설령',
    weather: 'RAIN',
    terrainFocus: 'PLAIN',
    formation: 'FISH',
    bossId: 'en_taishici',
    bossCustomName: '설소란 · 설원 화신',
    bossCustomTitle: '빙설을 가르는 불멸의 명궁',
    bossCustomPortraitUrl: FEMALE_ART.xuesolan,
    bossCustomQuote: '이 눈보라 속에서 살아 돌아간 적장은 없었습니다.',
    bossCustomClass: 'archer',
    bossCustomElement: 'WATER',
    bossSkillMechanicId: 'FROST_SHACKLE',
    escortIds: ['en_huoqubing', 'en_pangde', 'en_xiahoudun', 'en_huangzhong', 'en_limu', 'en_hanxin'],
  },
  {
    title: '40층 · 여장수 천하연맹 화봉 총궐기',
    subtitle: '수연화와 6대 여장수 최정예 40층 보스',
    region: '화봉 천하단',
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    formation: 'BAGUA',
    bossId: 'en_sunwu',
    bossCustomName: '수연화 · 화봉 총사령',
    bossCustomTitle: '여장수 연합 맹주 · 40층 수호보스',
    bossCustomPortraitUrl: FEMALE_ART.suyeonhwa,
    bossCustomQuote: '천하의 꽃들이 모였을 때 어떤 폭풍이 부는지 똑똑히 보아라!',
    bossCustomClass: 'strategist',
    bossCustomElement: 'WATER',
    bossSkillMechanicId: 'PHANTOM_DOPPEL',
    escortIds: ['en_hanxin', 'en_baiqi', 'en_huoqubing', 'en_guojia', 'en_taishici', 'en_pangtong'],
    escortOverrides: [
      { name: '여령기', portraitUrl: FEMALE_ART.lvlingqi, troopClass: 'heavy_cavalry', element: 'FIRE' },
      { name: '견희', portraitUrl: FEMALE_ART.zhenji, troopClass: 'strategist', element: 'WATER' },
      { name: '황월영', portraitUrl: FEMALE_ART.huangyueying, troopClass: 'siege', element: 'EARTH' },
      { name: '왕원희', portraitUrl: FEMALE_ART.wangyuanji, troopClass: 'strategist', element: 'METAL' },
      { name: '손상향', portraitUrl: FEMALE_ART.sunshangxiang, troopClass: 'archer', element: 'FIRE' },
      { name: '초선', portraitUrl: FEMALE_ART.diaochan, troopClass: 'strategist', element: 'WOOD' },
    ],
  },
  {
    title: '41층 · 장평 살신 혈해 함정',
    subtitle: '백기의 무자비한 흡혈 섬멸전',
    region: '장평 혈곡',
    weather: 'RAIN',
    terrainFocus: 'MOUNTAIN',
    formation: 'IRON_BUCKET',
    bossId: 'en_baiqi',
    bossSkillMechanicId: 'BLOOD_BERSERK',
    escortIds: ['en_dianwei', 'en_xuchu', 'en_xiahoudun', 'en_pangde', 'en_lianpo', 'en_gaoshun'],
  },
  {
    title: '42층 · 전국 불패 철옹성',
    subtitle: '이목·염파·조인의 삼중 절대 결계',
    region: '안문 대성',
    weather: 'FOG',
    terrainFocus: 'FORTRESS',
    formation: 'SQUARE',
    bossId: 'en_limu',
    bossSkillMechanicId: 'HEGEMON_BARRIER',
    escortIds: ['en_lianpo', 'en_caoren', 'en_gaoshun', 'en_huangzhong', 'en_taishici', 'en_baiqi'],
  },
  {
    title: '43층 · 태평도 천벌 뇌화폭풍',
    subtitle: '장각·곽가·방통의 연쇄 낙뢰 지옥',
    region: '거록 천단',
    weather: 'RAIN',
    terrainFocus: 'FOREST',
    formation: 'SNAKE',
    bossId: 'en_zhangjiao',
    bossSkillMechanicId: 'THUNDER_JUDGMENT',
    escortIds: ['en_guojia', 'en_pangtong', 'en_sunwu', 'en_jiangwei', 'en_hanxin', 'en_baiqi'],
  },
  {
    title: '44층 · 흉노 파멸 만리 화염기병',
    subtitle: '곽거병의 초고속 화계 초토 돌격',
    region: '막북 설원',
    weather: 'WIND',
    terrainFocus: 'PLAIN',
    formation: 'ARROW',
    bossId: 'en_huoqubing',
    bossSkillMechanicId: 'INFERNO_DOMAIN',
    escortIds: ['en_pangde', 'en_xiahoudun', 'en_ganning', 'en_yanliang', 'en_wenchou', 'en_xiangyu'],
  },
  {
    title: '45층 · 병성 손무 · 허실 지옥',
    subtitle: '손자병법 13편 궁극 환상진 45층 보스',
    region: '고소 성역',
    weather: 'FOG',
    terrainFocus: 'FOREST',
    formation: 'BAGUA',
    bossId: 'en_sunwu',
    bossSkillMechanicId: 'PHANTOM_DOPPEL',
    escortIds: ['en_hanxin', 'en_baiqi', 'en_huoqubing', 'en_limu', 'en_jiangwei', 'en_guojia'],
  },
  {
    title: '46층 · 홍련·빙결·뇌전 삼여신 결전',
    subtitle: '여령기·견희·왕원희 초월 합동진',
    region: '천추 비경',
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    formation: 'HEXAGRAM',
    bossId: 'en_xiangyu',
    bossCustomName: '여령기 · 극초월 화신',
    bossCustomTitle: '적염의 쌍극 여제',
    bossCustomPortraitUrl: FEMALE_ART.lvlingqi,
    bossCustomQuote: '불꽃과 얼음과 천둥이 동시에 내리칠 테니 각오하라!',
    bossCustomClass: 'heavy_cavalry',
    bossCustomElement: 'FIRE',
    bossSkillMechanicId: 'INFERNO_DOMAIN',
    escortIds: ['en_guojia', 'en_hanxin', 'en_baiqi', 'en_xuchu', 'en_taishici', 'en_pangtong'],
    escortOverrides: [
      { name: '견희 · 극빙', portraitUrl: FEMALE_ART.zhenji, troopClass: 'strategist', element: 'WATER' },
      { name: '왕원희 · 천뢰', portraitUrl: FEMALE_ART.wangyuanji, troopClass: 'strategist', element: 'METAL' },
      { name: '황월영 · 기관', portraitUrl: FEMALE_ART.huangyueying, troopClass: 'siege', element: 'EARTH' },
    ],
  },
  {
    title: '47층 · 나폴레옹 환영 · 철포 폭격',
    subtitle: '근대 포병 황제의 압도적 화망',
    region: '워털루 고지',
    weather: 'FOG',
    terrainFocus: 'PLAIN',
    formation: 'CRANE',
    bossId: 'en_hanxin',
    bossCustomName: '나폴레옹 보나파르트',
    bossCustomTitle: '제국 포병 황제 [특수 환영]',
    bossCustomQuote: '내 사전에는 불가능이란 없다! 전 포대 집중 사격!',
    bossCustomClass: 'siege',
    bossCustomElement: 'FIRE',
    bossSkillMechanicId: 'INFERNO_DOMAIN',
    escortIds: ['en_huoqubing', 'en_pangtong', 'en_huangzhong', 'en_taishici', 'en_caoren', 'en_baiqi'],
  },
  {
    title: '48층 · 진시황 환영 · 병마용 제국',
    subtitle: '불멸의 황제와 만대 철갑 병마용',
    region: '함양 지궁',
    weather: 'CLEAR',
    terrainFocus: 'FORTRESS',
    formation: 'IRON_BUCKET',
    bossId: 'en_baiqi',
    bossCustomName: '진시황 영정',
    bossCustomTitle: '천하통일 시황제 [특수 환영]',
    bossCustomQuote: '만세의 제국 앞에서 그대들의 저항은 한 줌 먼지일 뿐이다!',
    bossCustomClass: 'shield_infantry',
    bossCustomElement: 'EARTH',
    bossSkillMechanicId: 'HEGEMON_BARRIER',
    escortIds: ['en_lianpo', 'en_limu', 'en_xuchu', 'en_dianwei', 'en_gaoshun', 'en_hanxin'],
  },
  {
    title: '49층 · 와룡 제갈량 · 칠성등 각성',
    subtitle: '하늘의 별을 부르는 역대급 지략가',
    region: '오장원 제단',
    weather: 'FOG',
    terrainFocus: 'MOUNTAIN',
    formation: 'BAGUA',
    bossId: 'en_sunwu',
    bossCustomName: '제갈량 · 오장원 칠성',
    bossCustomTitle: '신기묘산의 절대 승상',
    bossCustomPortraitUrl: FEMALE_ART.zhugeliang,
    bossCustomQuote: '하늘이 일곱 등불을 허락하는 한, 팔진의 감옥에서 벗어날 수 없소.',
    bossCustomClass: 'strategist',
    bossCustomElement: 'WATER',
    bossSkillMechanicId: 'THUNDER_JUDGMENT',
    escortIds: ['en_jiangwei', 'en_hanxin', 'en_guojia', 'en_pangtong', 'en_limu', 'en_zhangjiao'],
    escortOverrides: [
      { name: '황월영 · 칠성보좌', portraitUrl: FEMALE_ART.huangyueying, troopClass: 'siege', element: 'EARTH' },
    ],
  },
  {
    title: '50층 · 천하비무탑 절대 패왕신',
    subtitle: '역대 모든 무신과 황제를 넘는 최후의 정상',
    region: '천하절정무쌍단',
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    formation: 'BAGUA',
    bossId: 'en_xiangyu',
    bossCustomName: '초패왕 항우 · 만고무신',
    bossCustomTitle: '천하비무탑 최종 절대 보스',
    bossCustomQuote: '신화도, 제왕도, 하늘도 모두 내 창끝 아래 꿇어라!',
    bossSkillMechanicId: 'BLOOD_BERSERK',
    escortIds: ['en_baiqi', 'en_hanxin', 'en_sunwu', 'en_huoqubing', 'en_limu', 'en_lianpo'],
    escortOverrides: [
      { name: '제갈량 · 와룡 환영', portraitUrl: FEMALE_ART.zhugeliang, troopClass: 'strategist', element: 'WATER' },
      { name: '여령기 · 적혈 환영', portraitUrl: FEMALE_ART.lvlingqi, troopClass: 'heavy_cavalry', element: 'FIRE' },
    ],
  },
];

export const TOWER_FLOOR_SPECS: TowerFloorSpec[] = TOWER_FLOOR_TEMPLATES.map((tpl, idx) => {
  const floor = idx + 1;
  const difficulty = Math.min(
    14,
    Math.max(1, floor >= 46 ? 13 + (floor >= 49 ? 1 : 0) : Math.ceil(floor / 4))
  ) as MissionDifficulty;
  const recommendedLevel = Math.min(64, floor >= 31 ? 35 + Math.floor((floor - 30) * 1.45) : 2 + Math.floor(floor * 1.1));
  const isBossMilestone = floor % 5 === 0;
  const modifierId = resolveTowerModifierId(floor);
  return {
    floor,
    title: tpl.title,
    subtitle: tpl.subtitle,
    region: tpl.region,
    difficulty,
    recommendedLevel,
    weather: tpl.weather,
    terrainFocus: tpl.terrainFocus,
    enemyFormationId: tpl.formation,
    bossId: tpl.bossId,
    escortIds: tpl.escortIds,
    bossCustomName: tpl.bossCustomName,
    bossCustomTitle: tpl.bossCustomTitle,
    bossCustomPortraitUrl: tpl.bossCustomPortraitUrl,
    bossCustomQuote: tpl.bossCustomQuote,
    bossCustomClass: tpl.bossCustomClass,
    bossCustomElement: tpl.bossCustomElement,
    bossSkillMechanicId: tpl.bossSkillMechanicId,
    escortOverrides: tpl.escortOverrides,
    modifierId,
    firstClearReward: {
      gold: 400 + floor * 170 + (isBossMilestone ? 800 : 0),
      fame: 45 + floor * 22 + (isBossMilestone ? 120 : 0),
      stones: 2 + Math.floor(floor / 4) + (isBossMilestone ? 4 : 0),
      tickets: isBossMilestone ? (floor >= 40 ? 5 : floor >= 25 ? 3 : floor >= 15 ? 2 : 1) : floor % 2 === 0 ? 1 : 0,
      seals: 1 + Math.floor(floor / 5) + (isBossMilestone ? 3 : 0),
      masterBooks: floor >= 10 ? 40 + floor * 8 : 0,
      highBooks: floor >= 10 && floor < 20 && isBossMilestone ? 2 : 0,
      legendBooks: floor >= 20 && isBossMilestone ? (floor === 50 ? 6 : floor >= 40 ? 4 : floor === 30 ? 3 : 1) : 0,
      midBooks: floor < 10 && isBossMilestone ? 2 : 0,
      horseSummon: floor % 10 === 0 ? (floor === 50 ? 2 : 1) : 0,
    },
  };
});

export function buildTowerFloorMission(
  floor: number,
  options?: { difficultyId?: TowerDifficultyId }
): MissionDef {
  const safeFloor = Math.max(1, Math.min(MAX_TOWER_FLOORS, Math.round(floor)));
  const spec = TOWER_FLOOR_SPECS[safeFloor - 1];
  const diffDef = getTowerDifficultyDef(options?.difficultyId);
  const modifierId = spec.modifierId ?? resolveTowerModifierId(safeFloor);
  const modifier = TOWER_FLOOR_MODIFIERS[modifierId];
  const bossTpl = ENEMY_TEMPLATES[spec.bossId] ?? Object.values(ENEMY_TEMPLATES)[0];

  const effectiveDifficulty = Math.min(15, spec.difficulty + diffDef.diffBonus) as MissionDifficulty;
  const effectiveRecLevel = spec.recommendedLevel + diffDef.levelBonus;

  const tiles: TerrainType[][] = Array.from({ length: 6 }, (_, y) =>
    Array.from({ length: 14 }, (_, x) => {
      if (x <= 1) return (safeFloor + y) % 4 === 0 ? 'FOREST' : 'PLAIN';
      if (spec.terrainFocus === 'FORTRESS' && x >= 11 && (y === 1 || y === 4)) return 'FORTRESS';
      if (spec.terrainFocus === 'RIVER' && (x === 6 || x === 7) && y >= 1 && y <= 4) return 'RIVER';
      if (spec.terrainFocus === 'MOUNTAIN' && (x === 7 || x === 8) && (y === 0 || y === 5)) return 'MOUNTAIN';
      if (spec.terrainFocus === 'FOREST' && (x + y + safeFloor) % 4 === 0) return 'FOREST';
      return (x * 3 + y * 5 + safeFloor) % 9 === 0 ? spec.terrainFocus : 'PLAIN';
    })
  );

  const coords = [
    { x: 13, y: 2 },
    { x: 12, y: 1 },
    { x: 12, y: 4 },
    { x: 13, y: 3 },
    { x: 13, y: 0 },
    { x: 13, y: 5 },
    { x: 12, y: 0 },
    { x: 12, y: 5 },
  ];

  const allEnemyTplIds = [spec.bossId, ...spec.escortIds].slice(0, 7);
  const elements: ElementType[] = ['FIRE', 'WATER', 'WOOD', 'METAL', 'EARTH'];

  const enemies = allEnemyTplIds.map((tid, idx) => {
    const tpl = ENEMY_TEMPLATES[tid] ?? bossTpl;
    const isBoss = idx === 0;
    const escOv = !isBoss ? spec.escortOverrides?.[idx - 1] : undefined;
    const coord = coords[idx] ?? { x: 12, y: idx % 6 };
    const cls: TroopClassId = isBoss
      ? spec.bossCustomClass ?? tpl.defaultClass
      : escOv?.troopClass ?? tpl.defaultClass;
    const fam = TROOP_CLASSES[cls].family;
    const roleTag: '선봉' | '돌격' | '궁수' | '책사' | '총수' = isBoss
      ? '총수'
      : fam === 'ARCHER'
      ? '궁수'
      : fam === 'STRATEGIST'
      ? '책사'
      : fam === 'CAVALRY'
      ? '돌격'
      : '선봉';
    const baseSkills = Array.from(
      new Set([
        ...tpl.equippedSkillIds,
        ...(effectiveDifficulty >= 5 ? ['tac_iron_aegis'] : []),
        ...(modifierId === 'ARCANE_TIDE' ? ['tac_confusion_ploy'] : []),
      ])
    ).slice(0, 6);
    const skillGradeLevel = Math.min(
      12,
      Math.max(1, Math.ceil(safeFloor / 4) + (isBoss ? 1 : 0) + diffDef.skillGradeBonus)
    );

    return {
      enemyTemplateId: tpl.id,
      name: isBoss ? spec.bossCustomName ?? tpl.name : escOv?.name ?? tpl.name,
      title: isBoss ? spec.bossCustomTitle ?? tpl.title : escOv?.title ?? tpl.title,
      era: tpl.era,
      portraitUrl: isBoss ? spec.bossCustomPortraitUrl : escOv?.portraitUrl,
      troopClass: cls,
      roleTag,
      element: isBoss
        ? spec.bossCustomElement ?? tpl.element
        : escOv?.element ?? elements[(idx + safeFloor) % elements.length],
      level: effectiveRecLevel + (isBoss ? (safeFloor >= 40 ? 4 : 2) : 0),
      isBoss,
      bossSkillMechanicId: isBoss ? spec.bossSkillMechanicId : undefined,
      equippedSkillIds: baseSkills,
      skillGradeLevel,
      x: coord.x,
      y: coord.y,
    };
  });

  const isBossMilestone = safeFloor % 5 === 0;
  const rewardMult = diffDef.rewardMult;
  const diffSuffix = diffDef.id === 'NORMAL' ? '' : ` [${diffDef.shortLabel}]`;

  return {
    id: `tower_floor_${safeFloor}`,
    title: `${spec.title}${diffSuffix}`,
    region: spec.region,
    category: 'HERO_PATH',
    type: isBossMilestone ? 'SIEGE' : 'DUEL',
    difficulty: effectiveDifficulty,
    recommendedLevel: effectiveRecLevel,
    weather: spec.weather,
    terrainFocus: spec.terrainFocus,
    towerFloor: safeFloor,
    towerDifficulty: diffDef.id,
    towerModifierId: modifierId,
    enemyFormationId: spec.enemyFormationId,
    tacticalDoctrine: `비무탑 ${safeFloor}층 · ${modifier.name}${diffSuffix}`,
    tacticalDoctrineDesc: `${modifier.desc} ${modifier.tip}`,
    bonusDropHint: isBossMilestone
      ? `5층 단위 수호보스 · 대량 등용패·병서 (${diffDef.label} ×${rewardMult})`
      : `${modifier.name} 시련 · 최초 돌파 제패 보상 (${diffDef.label} ×${rewardMult})`,
    description: `${spec.region}에서 ${spec.subtitle} 부대와 정면 격돌하는 천하비무탑 ${safeFloor}층(${diffDef.label}) 시련입니다.`,
    rewardsPreview: {
      gold: Math.round((220 + safeFloor * 70) * rewardMult),
      fame: Math.round((30 + safeFloor * 13) * rewardMult),
      stones: Math.round((1 + Math.floor(safeFloor / 5)) * rewardMult),
      wood: Math.round((18 + safeFloor * 5) * rewardMult),
      iron: Math.round((16 + safeFloor * 5) * rewardMult),
      stoneMat: Math.round((16 + safeFloor * 5) * rewardMult),
      exp: 0,
      lootTier:
        safeFloor >= 35 || (safeFloor >= 20 && diffDef.id !== 'NORMAL')
          ? 'LEGENDARY'
          : safeFloor >= 20
          ? 'LEGENDARY'
          : safeFloor >= 10
          ? 'EPIC'
          : safeFloor >= 5
          ? 'RARE'
          : 'COMMON',
    },
    enemies,
    tiles,
  };
}

export function formatRewardBundleLabel(reward: ProgressionRewardBundle): string {
  const parts: string[] = [];
  if (reward.gold) parts.push(`은화 +${reward.gold.toLocaleString()}`);
  if (reward.tickets) parts.push(`등용패 +${reward.tickets}`);
  if (reward.seals) parts.push(`공훈인장 +${reward.seals}`);
  if (reward.stones) parts.push(`제련석 +${reward.stones}`);
  if (reward.masterBooks) parts.push(`명장비결 +${reward.masterBooks}`);
  if (reward.legendBooks) parts.push(`전설병서 +${reward.legendBooks}`);
  if (reward.highBooks) parts.push(`상급병서 +${reward.highBooks}`);
  if (reward.midBooks) parts.push(`중급병서 +${reward.midBooks}`);
  if (reward.lowBooks) parts.push(`초급병서 +${reward.lowBooks}`);
  if (reward.classManuals) parts.push(`병종교본 +${reward.classManuals}`);
  if (reward.giftWine) parts.push(`두강주 +${reward.giftWine}`);
  if (reward.horseSummon) parts.push(`명마소환패 +${reward.horseSummon}`);
  if (reward.horseFeed) parts.push(`사료 +${reward.horseFeed}`);
  if (reward.fragments) parts.push(`병서잔편 +${reward.fragments}`);
  if (reward.fame) parts.push(`위명 +${reward.fame}`);
  if (reward.trainingTokens) parts.push(`연무 증표 +${reward.trainingTokens}`);
  if (reward.wood) parts.push(`목재 +${reward.wood}`);
  if (reward.iron) parts.push(`철광 +${reward.iron}`);
  if (reward.stoneMat) parts.push(`석재 +${reward.stoneMat}`);
  return parts.join(' · ');
}
