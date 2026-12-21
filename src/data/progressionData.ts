import {
  AchievementDef,
  DailyQuestDef,
  ElementType,
  FormationId,
  MissionDef,
  MissionDifficulty,
  ProgressionRewardBundle,
  TerrainType,
  TowerFloorSpec,
  TroopClassId,
  WeatherType,
} from '../types/game';
import { ENEMY_TEMPLATES, TROOP_CLASSES } from './gameData';

export const MAX_DAILY_SWEEPS = 3;
export const MAX_TOWER_FLOORS = 30;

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
    title: '천하무쌍 제패',
    description: '천하비무탑 최종 30층 정복',
    target: 30,
    reward: { gold: 5000, tickets: 5, seals: 12, legendBooks: 3, masterBooks: 350 },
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

const TOWER_FLOOR_TEMPLATES: {
  title: string;
  subtitle: string;
  region: string;
  weather: WeatherType;
  terrainFocus: TerrainType;
  formation: FormationId;
  bossId: string;
  escortIds: string[];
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
    subtitle: '함진영과 서량 맹장',
    region: '호뢰관',
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    formation: 'SQUARE',
    bossId: 'en_gaoshun',
    escortIds: ['en_huaxiong', 'en_pangde', 'en_xiahoudun'],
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
    title: '7층 · 강동 맹호 출진',
    subtitle: '강동 쌍벽 태사자·감녕',
    region: '파양호',
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    formation: 'SNAKE',
    bossId: 'en_taishici',
    escortIds: ['en_ganning', 'en_huangzhong', 'en_caoren'],
  },
  {
    title: '8층 · 형남 백보천양',
    subtitle: '노장 황충과 책사',
    region: '장사성',
    weather: 'WIND',
    terrainFocus: 'MOUNTAIN',
    formation: 'CRANE',
    bossId: 'en_huangzhong',
    escortIds: ['en_pangtong', 'en_jiangwei', 'en_ganning'],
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
    title: '10층 · 관도 결전 수호층',
    subtitle: '하북·위군 정예 연합',
    region: '관도 요새',
    weather: 'FOG',
    terrainFocus: 'FORTRESS',
    formation: 'ARROW',
    bossId: 'en_xiahoudun',
    escortIds: ['en_yanliang', 'en_wenchou', 'en_guojia', 'en_xuchu'],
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
    title: '12층 · 동관 서량 돌파',
    subtitle: '백마의 방덕 돌격진',
    region: '동관',
    weather: 'WIND',
    terrainFocus: 'MOUNTAIN',
    formation: 'ARROW',
    bossId: 'en_pangde',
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
    title: '14층 · 기산 북벌의 계승자',
    subtitle: '유린 기린아 강유',
    region: '기산 산맥',
    weather: 'FOG',
    terrainFocus: 'MOUNTAIN',
    formation: 'ANHANG',
    bossId: 'en_jiangwei',
    escortIds: ['en_huangzhong', 'en_pangtong', 'en_caoren', 'en_taishici'],
  },
  {
    title: '15층 · 태평도 천공의 심판',
    subtitle: '귀재 곽가 · 대현량사 장각',
    region: '광종 성채',
    weather: 'FOG',
    terrainFocus: 'FORTRESS',
    formation: 'ANHANG',
    bossId: 'en_guojia',
    escortIds: ['en_zhangjiao', 'en_dianwei', 'en_xuchu', 'en_caoren', 'en_gaoshun'],
  },
  {
    title: '16층 · 한수 철기 공방',
    subtitle: '위군 최정예 맹장진',
    region: '한중 고개',
    weather: 'CLEAR',
    terrainFocus: 'PLAIN',
    formation: 'FISH',
    bossId: 'en_xuchu',
    escortIds: ['en_dianwei', 'en_xiahoudun', 'en_pangde', 'en_guojia', 'en_caoren'],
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
    title: '18층 · 조조 정예 근위대',
    subtitle: '허저·전위·하후돈 합동진',
    region: '허창 성하',
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    formation: 'SQUARE',
    bossId: 'en_caoren',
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
    title: '23층 · 살신 백기의 장평 포위',
    subtitle: '백전백승의 냉혹한 장군',
    region: '장평 협곡',
    weather: 'RAIN',
    terrainFocus: 'MOUNTAIN',
    formation: 'CRESCENT',
    bossId: 'en_baiqi',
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
    title: '26층 · 장평 쌍벽 염파·백기',
    subtitle: '전국 최강 방패와 창',
    region: '진조 국경',
    weather: 'FOG',
    terrainFocus: 'MOUNTAIN',
    formation: 'SQUARE',
    bossId: 'en_baiqi',
    escortIds: ['en_lianpo', 'en_limu', 'en_hanxin', 'en_caoren', 'en_gaoshun', 'en_guojia'],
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
    title: '28층 · 고대 무신 연합 선봉',
    subtitle: '백기·이목·항우 철벽 돌파진',
    region: '함곡관',
    weather: 'RAIN',
    terrainFocus: 'FORTRESS',
    formation: 'FISH',
    bossId: 'en_limu',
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
  {
    title: '30층 · 천하비무탑 정상 패왕전',
    subtitle: '역대 고대 무신 총출동 최종결전',
    region: '천하무쌍단',
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    formation: 'ARROW',
    bossId: 'en_xiangyu',
    escortIds: ['en_baiqi', 'en_hanxin', 'en_sunwu', 'en_huoqubing', 'en_limu', 'en_lianpo'],
  },
];

export const TOWER_FLOOR_SPECS: TowerFloorSpec[] = TOWER_FLOOR_TEMPLATES.map((tpl, idx) => {
  const floor = idx + 1;
  const difficulty = Math.min(
    10,
    Math.max(1, Math.ceil(floor / 3))
  ) as MissionDifficulty;
  const recommendedLevel = Math.min(35, 2 + Math.floor(floor * 1.15));
  const isBossMilestone = floor % 5 === 0;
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
    firstClearReward: {
      gold: 350 + floor * 120 + (isBossMilestone ? 500 : 0),
      fame: 40 + floor * 18 + (isBossMilestone ? 80 : 0),
      stones: 2 + Math.floor(floor / 4) + (isBossMilestone ? 3 : 0),
      tickets: isBossMilestone ? (floor >= 25 ? 3 : floor >= 15 ? 2 : 1) : floor % 2 === 0 ? 1 : 0,
      seals: 1 + Math.floor(floor / 5) + (isBossMilestone ? 2 : 0),
      masterBooks: floor >= 10 ? 30 + floor * 5 : 0,
      highBooks: floor >= 10 && floor < 20 && isBossMilestone ? 2 : 0,
      legendBooks: floor >= 20 && isBossMilestone ? (floor === 30 ? 3 : 1) : 0,
      midBooks: floor < 10 && isBossMilestone ? 2 : 0,
      horseSummon: floor === 10 || floor === 20 || floor === 30 ? 1 : 0,
    },
  };
});

export function buildTowerFloorMission(floor: number): MissionDef {
  const safeFloor = Math.max(1, Math.min(MAX_TOWER_FLOORS, Math.round(floor)));
  const spec = TOWER_FLOOR_SPECS[safeFloor - 1];
  const bossTpl = ENEMY_TEMPLATES[spec.bossId] ?? Object.values(ENEMY_TEMPLATES)[0];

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
    const coord = coords[idx] ?? { x: 12, y: idx % 6 };
    const cls: TroopClassId = tpl.defaultClass;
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
    const baseSkills = Array.from(new Set([...tpl.equippedSkillIds, ...(spec.difficulty >= 5 ? ['tac_iron_aegis'] : [])])).slice(0, 6);
    const skillGradeLevel = Math.min(9, Math.max(1, Math.ceil(safeFloor / 4) + (isBoss ? 1 : 0)));

    return {
      enemyTemplateId: tpl.id,
      name: tpl.name,
      title: tpl.title,
      era: tpl.era,
      troopClass: cls,
      roleTag,
      element: isBoss ? tpl.element : elements[(idx + safeFloor) % elements.length],
      level: spec.recommendedLevel + (isBoss ? 2 : 0),
      isBoss,
      equippedSkillIds: baseSkills,
      skillGradeLevel,
      x: coord.x,
      y: coord.y,
    };
  });

  const isBossMilestone = safeFloor % 5 === 0;

  return {
    id: `tower_floor_${safeFloor}`,
    title: spec.title,
    region: spec.region,
    category: 'HERO_PATH',
    type: isBossMilestone ? 'SIEGE' : 'DUEL',
    difficulty: spec.difficulty,
    recommendedLevel: spec.recommendedLevel,
    weather: spec.weather,
    terrainFocus: spec.terrainFocus,
    towerFloor: safeFloor,
    enemyFormationId: spec.enemyFormationId,
    tacticalDoctrine: `비무탑 ${safeFloor}층 · ${spec.subtitle}`,
    tacticalDoctrineDesc: `${spec.subtitle} 편제. 최초 돌파 시 특별 제패 보상이 지급됩니다.`,
    bonusDropHint: isBossMilestone ? '5층 단위 수호보스 · 대량 등용패·병서' : '최초 돌파 제패 보상',
    description: `${spec.region}에서 ${spec.subtitle} 부대와 정면 격돌하는 천하비무탑 ${safeFloor}층 시련입니다.`,
    rewardsPreview: {
      gold: 220 + safeFloor * 65,
      fame: 30 + safeFloor * 12,
      stones: 1 + Math.floor(safeFloor / 5),
      wood: 18 + safeFloor * 5,
      iron: 16 + safeFloor * 5,
      stoneMat: 16 + safeFloor * 5,
      exp: 0,
      lootTier: safeFloor >= 20 ? 'LEGENDARY' : safeFloor >= 10 ? 'EPIC' : safeFloor >= 5 ? 'RARE' : 'COMMON',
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
