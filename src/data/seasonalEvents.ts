import {
  GameSaveState,
  SeasonalEventCurrencyKey,
  SeasonalEventFortuneId,
  SeasonalEventId,
  SeasonalEventRewardBundle,
  SeasonalEventsState,
} from '../types/game';
import { ALL_SPECIAL_REGIMENTS } from './specialRegiments';
import { SACRED_RELICS, normalizeSacredRelicsState, getRelicGradeIndex } from './sacredRelics';

export const WELCOME_EVENT_REWARD: SeasonalEventRewardBundle = {
  bells: 80,
  luckyBags: 80,
  drillMedals: 80,
  feverCores: 120,
  goldenCoins: 120,
  starShards: 120,
  banquetSeals: 120,
  gold: 5000,
  refinementStones: 12,
  recruitTickets: 5,
  masterBooks: 200,
};

export interface SeasonalEventMeta {
  id: SeasonalEventId;
  shortLabel: string;
  title: string;
  subtitle: string;
  hanja: string;
  periodLabel: string;
  bannerUrl: string;
  currencyKey: SeasonalEventCurrencyKey;
  currencyLabel: string;
  currencyEmoji: string;
  accentColor: string;
  accentSecondary: string;
  cardBgClass: string;
  borderClass: string;
  badgeClass: string;
  drawTitle: string;
  drawCostSingle: number;
  drawCostFive: number;
}

export const SEASONAL_EVENT_ORDER: SeasonalEventId[] = [
  'winter_fever',
  'gold_chariot',
  'star_festival',
  'imperial_banquet',
  'christmas',
  'newyear',
  'special_troop',
];

export const SEASONAL_EVENT_META: Record<SeasonalEventId, SeasonalEventMeta> = {
  winter_fever: {
    id: 'winter_fever',
    shortLabel: '하이퍼 버닝',
    title: '겨울방학 · 하이퍼 버닝 대축제',
    subtitle: '방학 역대급 성장 폭주! 매일 버닝 부스트를 수령하고 하이퍼 큐브 상자로 전설 재화를 쓸어담으세요.',
    hanja: '寒假極限燃燒',
    periodLabel: '방학 메인 축전',
    bannerUrl: '/src/assets/images/training_courtyard_2026_hd_1797867504509.jpg',
    currencyKey: 'feverCores',
    currencyLabel: '버닝 코어',
    currencyEmoji: '🔥',
    accentColor: '#FB923C',
    accentSecondary: '#FDE047',
    cardBgClass: 'from-[#3A190E] via-[#26140E] to-[#141118]',
    borderClass: 'border-[#FB923C]/85',
    badgeClass: 'bg-[#451D10] text-[#FED7AA] border-[#FB923C]/80',
    drawTitle: '하이퍼 버닝 큐브 상자',
    drawCostSingle: 25,
    drawCostFive: 110,
  },
  gold_chariot: {
    id: 'gold_chariot',
    shortLabel: '황금 마차',
    title: '황금 마차 · 천하 코인샵 대전',
    subtitle: '매일 황금 도장을 찍어 대박 마일스톤을 열고, 황금 룰렛에서 은화 12,000·명장비결 300을 노리세요!',
    hanja: '黃金馬車大典',
    periodLabel: '방학 특급 샵',
    bannerUrl: '/src/assets/images/armory_forge_2026_hd_1797867507228.jpg',
    currencyKey: 'goldenCoins',
    currencyLabel: '황금 주화',
    currencyEmoji: '🪙',
    accentColor: '#FACC15',
    accentSecondary: '#F59E0B',
    cardBgClass: 'from-[#36280B] via-[#221A0E] to-[#141215]',
    borderClass: 'border-[#FACC15]/85',
    badgeClass: 'bg-[#3D2E0A] text-[#FEF08A] border-[#FACC15]/80',
    drawTitle: '황금 마차 룰렛 스핀',
    drawCostSingle: 25,
    drawCostFive: 110,
  },
  star_festival: {
    id: 'star_festival',
    shortLabel: '은하 성좌',
    title: '은하 성좌 · 별빛 페스티벌',
    subtitle: '밤하늘의 성좌에 소원을 빌어 매일 등용권·인장을 받고, 별빛 조각으로 성좌 신물함에 도전하세요.',
    hanja: '銀河星座祝祭',
    periodLabel: '방학 밤하늘 제전',
    bannerUrl: '/src/assets/images/tower_citadel_2026_hd_1797867506420.jpg',
    currencyKey: 'starShards',
    currencyLabel: '별빛 조각',
    currencyEmoji: '✨',
    accentColor: '#C084FC',
    accentSecondary: '#38BDF8',
    cardBgClass: 'from-[#24163F] via-[#151A33] to-[#0E121E]',
    borderClass: 'border-[#C084FC]/85',
    badgeClass: 'bg-[#2B1B4A] text-[#E9D5FF] border-[#C084FC]/80',
    drawTitle: '은하 성좌 신물 소환',
    drawCostSingle: 25,
    drawCostFive: 110,
  },
  imperial_banquet: {
    id: 'imperial_banquet',
    shortLabel: '천하 대연회',
    title: '천하제일 · 방학 대연회',
    subtitle: '장수들과 함께 성대한 진연을 올리세요! 매일 건배 포상과 연회 누적 마일스톤으로 군량이 넘칩니다.',
    hanja: '天下第一大宴',
    periodLabel: '방학 기념 연회',
    bannerUrl: '/src/assets/images/banquet_hall_2026_hd_1797867505860.jpg',
    currencyKey: 'banquetSeals',
    currencyLabel: '연회 인장',
    currencyEmoji: '🍶',
    accentColor: '#34D399',
    accentSecondary: '#FBBF24',
    cardBgClass: 'from-[#103026] via-[#16211D] to-[#171310]',
    borderClass: 'border-[#34D399]/80',
    badgeClass: 'bg-[#113328] text-[#A7F3D0] border-[#34D399]/75',
    drawTitle: '어선 진수성찬 보따리',
    drawCostSingle: 20,
    drawCostFive: 90,
  },
  christmas: {
    id: 'christmas',
    shortLabel: '크리스마스',
    title: '크리스마스 · 성야의 설원 축전',
    subtitle: '하얀 눈이 내리는 한실 궁정, 성야의 종을 울려 푸짐한 성탄 선물을 받아보세요!',
    hanja: '聖夜雪原祝典',
    periodLabel: '겨울 특별 이벤트',
    bannerUrl: '/src/assets/images/event_christmas_banner_1798070245922.jpg',
    currencyKey: 'bells',
    currencyLabel: '성야의 종',
    currencyEmoji: '🔔',
    accentColor: '#F87171',
    accentSecondary: '#34D399',
    cardBgClass: 'from-[#2A1418] via-[#17211E] to-[#12161E]',
    borderClass: 'border-[#E06C75]/75',
    badgeClass: 'bg-[#3B1820] text-[#FFD0D5] border-[#E06C75]/70',
    drawTitle: '성야의 선물 트리 뽑기',
    drawCostSingle: 20,
    drawCostFive: 90,
  },
  newyear: {
    id: 'newyear',
    shortLabel: '신년 대제',
    title: '신년 · 원단 황금 대제',
    subtitle: '불꽃과 연등이 빛나는 새해! 운세 죽통을 뽑고 복주머니를 가득 채우세요.',
    hanja: '元旦黃金大祭',
    periodLabel: '새해 특별 이벤트',
    bannerUrl: '/src/assets/images/event_newyear_banner_1798070243482.jpg',
    currencyKey: 'luckyBags',
    currencyLabel: '황금 복주머니',
    currencyEmoji: '🧧',
    accentColor: '#F5C451',
    accentSecondary: '#FB7185',
    cardBgClass: 'from-[#331B12] via-[#24160F] to-[#141118]',
    borderClass: 'border-[#F5C451]/80',
    badgeClass: 'bg-[#3E2710] text-[#FFE8A3] border-[#F5C451]/75',
    drawTitle: '신년 운세 죽통',
    drawCostSingle: 0,
    drawCostFive: 0,
  },
  special_troop: {
    id: 'special_troop',
    shortLabel: '특수병종',
    title: '특수병종 · 천하 정예 사열제',
    subtitle: '정예 특수병종을 수집·강화하고 사열 훈장으로 희귀 보급품을 획득하세요.',
    hanja: '天下精銳閱兵祭',
    periodLabel: '상설 정예 이벤트',
    bannerUrl: '/src/assets/images/event_special_troop_banner_1798070246877.jpg',
    currencyKey: 'drillMedals',
    currencyLabel: '사열 훈장',
    currencyEmoji: '🏅',
    accentColor: '#60A5FA',
    accentSecondary: '#FBBF24',
    cardBgClass: 'from-[#142235] via-[#171A24] to-[#181512]',
    borderClass: 'border-[#60A5FA]/75',
    badgeClass: 'bg-[#142842] text-[#B8D7FF] border-[#60A5FA]/70',
    drawTitle: '정예 병종 보급 뽑기',
    drawCostSingle: 20,
    drawCostFive: 90,
  },
};

export const SEASONAL_CHECKINS: Record<SeasonalEventId, SeasonalEventRewardBundle[]> = {
  winter_fever: [
    { feverCores: 40, gold: 1500, masterBooks: 60 },
    { feverCores: 50, refinementStones: 6, gold: 2000 },
    { feverCores: 60, recruitTickets: 3, trainingTokens: 60 },
    { feverCores: 70, iron: 120, wood: 120, stone: 120 },
    { feverCores: 85, classManuals: 3, promotionSeals: 3 },
    { feverCores: 100, formationFragments: 45, masterBooks: 120 },
    { feverCores: 160, gold: 6000, recruitTickets: 5, masterBooks: 260, promotionSeals: 5 },
  ],
  gold_chariot: [
    { goldenCoins: 45, gold: 2000 },
    { goldenCoins: 55, refinementStones: 6, gold: 2500 },
    { goldenCoins: 65, recruitTickets: 3, formationFragments: 30 },
    { goldenCoins: 75, gold: 3500, promotionSeals: 2 },
    { goldenCoins: 90, classManuals: 3, trainingTokens: 80 },
    { goldenCoins: 110, refinementStones: 10, masterBooks: 140 },
    { goldenCoins: 180, gold: 10000, recruitTickets: 5, masterBooks: 280 },
  ],
  star_festival: [
    { starShards: 45, gold: 1200, recruitTickets: 2 },
    { starShards: 55, refinementStones: 6, masterBooks: 70 },
    { starShards: 65, formationFragments: 40, trainingTokens: 50 },
    { starShards: 75, recruitTickets: 3, promotionSeals: 3 },
    { starShards: 90, classManuals: 3, gold: 3000 },
    { starShards: 110, refinementStones: 10, masterBooks: 150 },
    { starShards: 170, recruitTickets: 6, promotionSeals: 5, masterBooks: 300, gold: 5000 },
  ],
  imperial_banquet: [
    { banquetSeals: 40, food: 450, gold: 1500 },
    { banquetSeals: 50, food: 500, iron: 100, wood: 100 },
    { banquetSeals: 60, recruitTickets: 3, trainingTokens: 50 },
    { banquetSeals: 70, food: 650, refinementStones: 6 },
    { banquetSeals: 85, promotionSeals: 3, classManuals: 2 },
    { banquetSeals: 105, gold: 4500, masterBooks: 140 },
    { banquetSeals: 160, food: 1200, gold: 7000, recruitTickets: 5, masterBooks: 250 },
  ],
  christmas: [
    { bells: 30, gold: 800 },
    { bells: 35, refinementStones: 4 },
    { bells: 40, recruitTickets: 2, gold: 900 },
    { bells: 45, iron: 80, wood: 80, stone: 80 },
    { bells: 55, classManuals: 2, trainingTokens: 40 },
    { bells: 65, promotionSeals: 3, refinementStones: 5 },
    { bells: 100, gold: 3500, recruitTickets: 4, masterBooks: 160 },
  ],
  newyear: [
    { luckyBags: 30, gold: 900 },
    { luckyBags: 35, food: 500, gold: 1000 },
    { luckyBags: 40, refinementStones: 5 },
    { luckyBags: 45, recruitTickets: 2, gold: 1200 },
    { luckyBags: 55, formationFragments: 35 },
    { luckyBags: 65, promotionSeals: 3, classManuals: 2 },
    { luckyBags: 105, gold: 4500, masterBooks: 200, recruitTickets: 4 },
  ],
  special_troop: [
    { drillMedals: 30, classManuals: 1, gold: 700 },
    { drillMedals: 35, iron: 90, stone: 90 },
    { drillMedals: 40, trainingTokens: 55 },
    { drillMedals: 45, refinementStones: 5, classManuals: 2 },
    { drillMedals: 55, formationFragments: 40 },
    { drillMedals: 65, promotionSeals: 3, trainingTokens: 80 },
    { drillMedals: 100, classManuals: 4, masterBooks: 180, gold: 3500 },
  ],
};

export interface SeasonalMissionDef {
  id: string;
  eventId: SeasonalEventId;
  title: string;
  description: string;
  target: number;
  getProgress: (save: GameSaveState) => number;
  rewards: SeasonalEventRewardBundle;
}

function getUnlockedSpecialRegimentCount(save: GameSaveState): number {
  const regMap = save.specialRegiments ?? {};
  return ALL_SPECIAL_REGIMENTS.filter((def) => Boolean(regMap[def.id]?.unlocked)).length;
}

function getMaxSpecialRegimentLevel(save: GameSaveState): number {
  const regMap = save.specialRegiments ?? {};
  let max = 0;
  for (const def of ALL_SPECIAL_REGIMENTS) {
    const st = regMap[def.id];
    if (st?.unlocked) max = Math.max(max, st.level ?? 1);
  }
  return max;
}

function getRelicTotalProgress(save: GameSaveState): number {
  const norm = normalizeSacredRelicsState(save.sacredRelics);
  return SACRED_RELICS.reduce((sum, r) => {
    const st = norm[r.id];
    return sum + getRelicGradeIndex(st.grade) * 10 + (st.level - 1);
  }, 0);
}

export const SEASONAL_MISSIONS: SeasonalMissionDef[] = [
  // Winter Vacation Hyper Burning
  {
    id: 'wf_battles_3',
    eventId: 'winter_fever',
    title: '방학 버닝 시동',
    description: '전투 3회 이상 승리하기',
    target: 3,
    getProgress: (s) => s.totalVictories ?? 0,
    rewards: { feverCores: 60, gold: 2000, masterBooks: 80 },
  },
  {
    id: 'wf_battles_15',
    eventId: 'winter_fever',
    title: '폭풍 연승 버닝',
    description: '전투 15회 승리하기',
    target: 15,
    getProgress: (s) => s.totalVictories ?? 0,
    rewards: { feverCores: 110, recruitTickets: 4, promotionSeals: 3 },
  },
  {
    id: 'wf_tower_10',
    eventId: 'winter_fever',
    title: '비무탑 등반 폭주',
    description: '천하비무탑 10층 이상 정복하기',
    target: 10,
    getProgress: (s) => s.highestTowerFloor ?? 0,
    rewards: { feverCores: 120, masterBooks: 150, trainingTokens: 80 },
  },
  {
    id: 'wf_roster_12',
    eventId: 'winter_fever',
    title: '영웅 대집결 버닝',
    description: '장수 12명 이상 보유하기',
    target: 12,
    getProgress: (s) => Object.keys(s.roster ?? {}).length,
    rewards: { feverCores: 80, recruitTickets: 3, gold: 2500 },
  },
  {
    id: 'wf_draw_5',
    eventId: 'winter_fever',
    title: '하이퍼 큐브 5회 개방',
    description: '하이퍼 버닝 큐브 상자 5회 뽑기',
    target: 5,
    getProgress: (s) => s.seasonalEvents?.winterFeverDrawCount ?? 0,
    rewards: { feverCores: 130, refinementStones: 8, masterBooks: 180 },
  },

  // Gold Chariot Coin Shop
  {
    id: 'gc_stamp_1',
    eventId: 'gold_chariot',
    title: '첫 황금 도장 찍기',
    description: '황금 마차 일일 도장 1회 찍기',
    target: 1,
    getProgress: (s) => s.seasonalEvents?.goldChariotStampCount ?? 0,
    rewards: { goldenCoins: 55, gold: 1800 },
  },
  {
    id: 'gc_stamp_5',
    eventId: 'gold_chariot',
    title: '성실한 마차 여행자',
    description: '황금 마차 도장 5회 찍기',
    target: 5,
    getProgress: (s) => s.seasonalEvents?.goldChariotStampCount ?? 0,
    rewards: { goldenCoins: 120, gold: 5000, recruitTickets: 3 },
  },
  {
    id: 'gc_spin_5',
    eventId: 'gold_chariot',
    title: '황금 룰렛의 총아',
    description: '황금 마차 룰렛 5회 돌리기',
    target: 5,
    getProgress: (s) => s.seasonalEvents?.goldChariotSpinCount ?? 0,
    rewards: { goldenCoins: 110, refinementStones: 8, promotionSeals: 3 },
  },
  {
    id: 'gc_prov_3',
    eventId: 'gold_chariot',
    title: '황금 무역로 개척',
    description: '영토(주) 3곳 이상 정복하기',
    target: 3,
    getProgress: (s) => (s.conqueredProvinceIds ?? []).length,
    rewards: { goldenCoins: 100, gold: 4000, classManuals: 2 },
  },
  {
    id: 'gc_day_5',
    eventId: 'gold_chariot',
    title: '천하 행군 제5일',
    description: '제5일 이상 도달하기',
    target: 5,
    getProgress: (s) => s.day ?? 1,
    rewards: { goldenCoins: 90, masterBooks: 120, formationFragments: 35 },
  },

  // Starlight Constellation Festival
  {
    id: 'sf_relic_8',
    eventId: 'star_festival',
    title: '별빛 성물 공명',
    description: '성물 총 강화 단계 +8 이상 달성',
    target: 8,
    getProgress: (s) => getRelicTotalProgress(s),
    rewards: { starShards: 85, refinementStones: 7 },
  },
  {
    id: 'sf_tower_20',
    eventId: 'star_festival',
    title: '성좌로 오르는 발걸음',
    description: '천하비무탑 20층 이상 정복하기',
    target: 20,
    getProgress: (s) => s.highestTowerFloor ?? 0,
    rewards: { starShards: 150, recruitTickets: 5, masterBooks: 220 },
  },
  {
    id: 'sf_draw_5',
    eventId: 'star_festival',
    title: '은하 신물 5회 소환',
    description: '은하 성좌 신물 소환 5회 진행',
    target: 5,
    getProgress: (s) => s.seasonalEvents?.starFestivalDrawCount ?? 0,
    rewards: { starShards: 120, formationFragments: 50, promotionSeals: 3 },
  },
  {
    id: 'sf_victories_10',
    eventId: 'star_festival',
    title: '유성우의 승리',
    description: '전투 10회 승리하기',
    target: 10,
    getProgress: (s) => s.totalVictories ?? 0,
    rewards: { starShards: 95, gold: 3200, classManuals: 2 },
  },
  {
    id: 'sf_roster_20',
    eventId: 'star_festival',
    title: '별자리의 수호자들',
    description: '장수 20명 이상 보유하기',
    target: 20,
    getProgress: (s) => Object.keys(s.roster ?? {}).length,
    rewards: { starShards: 130, recruitTickets: 4, masterBooks: 180 },
  },

  // Imperial Vacation Banquet
  {
    id: 'ib_feast_1',
    eventId: 'imperial_banquet',
    title: '대연회 첫 건배',
    description: '어선 진수성찬 보따리 1회 개봉',
    target: 1,
    getProgress: (s) => s.seasonalEvents?.imperialBanquetFeastCount ?? 0,
    rewards: { banquetSeals: 50, food: 400, gold: 1500 },
  },
  {
    id: 'ib_feast_5',
    eventId: 'imperial_banquet',
    title: '만찬의 명주',
    description: '어선 진수성찬 보따리 5회 개봉',
    target: 5,
    getProgress: (s) => s.seasonalEvents?.imperialBanquetFeastCount ?? 0,
    rewards: { banquetSeals: 110, promotionSeals: 4, masterBooks: 160 },
  },
  {
    id: 'ib_battles_8',
    eventId: 'imperial_banquet',
    title: '승전의 대연회',
    description: '총 전투 8회 수행하기',
    target: 8,
    getProgress: (s) => s.totalBattles ?? 0,
    rewards: { banquetSeals: 85, food: 600, trainingTokens: 70 },
  },
  {
    id: 'ib_regiment_2',
    eventId: 'imperial_banquet',
    title: '친위대와 축배',
    description: '특수병종 2종 이상 해금하기',
    target: 2,
    getProgress: (s) => getUnlockedSpecialRegimentCount(s),
    rewards: { banquetSeals: 90, classManuals: 3, gold: 2600 },
  },
  {
    id: 'ib_day_7',
    eventId: 'imperial_banquet',
    title: '7일간의 방학 향연',
    description: '제7일 이상 도달하기',
    target: 7,
    getProgress: (s) => s.day ?? 1,
    rewards: { banquetSeals: 120, recruitTickets: 4, masterBooks: 200 },
  },

  // Christmas Missions (existing IDs preserved!)
  {
    id: 'xmas_battles_1',
    eventId: 'christmas',
    title: '설원의 첫 출정',
    description: '전투 1회 이상 승리하기',
    target: 1,
    getProgress: (s) => s.totalVictories ?? 0,
    rewards: { bells: 35, gold: 900 },
  },
  {
    id: 'xmas_battles_5',
    eventId: 'christmas',
    title: '성야의 전선 수호',
    description: '전투 5회 승리하기',
    target: 5,
    getProgress: (s) => s.totalVictories ?? 0,
    rewards: { bells: 55, refinementStones: 5 },
  },
  {
    id: 'xmas_roster_8',
    eventId: 'christmas',
    title: '영웅들과 성탄 연회',
    description: '장수 8명 이상 보유하기',
    target: 8,
    getProgress: (s) => Object.keys(s.roster ?? {}).length,
    rewards: { bells: 45, recruitTickets: 2 },
  },
  {
    id: 'xmas_relic_5',
    eventId: 'christmas',
    title: '성야의 성물 축복',
    description: '성물 총 강화 단계 +5 이상 달성',
    target: 5,
    getProgress: (s) => getRelicTotalProgress(s),
    rewards: { bells: 50, refinementStones: 6 },
  },
  {
    id: 'xmas_draw_5',
    eventId: 'christmas',
    title: '소원 트리의 축복',
    description: '성야의 선물 트리 5회 뽑기',
    target: 5,
    getProgress: (s) => s.seasonalEvents?.christmasDrawCount ?? 0,
    rewards: { bells: 70, promotionSeals: 3, gold: 2200 },
  },

  // New Year Missions (existing IDs preserved!)
  {
    id: 'ny_day_3',
    eventId: 'newyear',
    title: '원단 첫날부터 정진',
    description: '제3일 이상 도달하기',
    target: 3,
    getProgress: (s) => s.day ?? 1,
    rewards: { luckyBags: 40, food: 450 },
  },
  {
    id: 'ny_fortune_1',
    eventId: 'newyear',
    title: '첫 신년 운세 확인',
    description: '신년 운세 죽통 1회 뽑기',
    target: 1,
    getProgress: (s) => s.seasonalEvents?.newYearFortuneCount ?? 0,
    rewards: { luckyBags: 35, gold: 1200 },
  },
  {
    id: 'ny_victories_3',
    eventId: 'newyear',
    title: '새해 승전보',
    description: '전투 3회 승리하기',
    target: 3,
    getProgress: (s) => s.totalVictories ?? 0,
    rewards: { luckyBags: 50, refinementStones: 5 },
  },
  {
    id: 'ny_province_2',
    eventId: 'newyear',
    title: '신년 천하 개척',
    description: '영토(주) 2곳 이상 정복하기',
    target: 2,
    getProgress: (s) => (s.conqueredProvinceIds ?? []).length,
    rewards: { luckyBags: 60, recruitTickets: 3 },
  },
  {
    id: 'ny_relic_10',
    eventId: 'newyear',
    title: '황금빛 성물 개광',
    description: '성물 총 강화 단계 +10 이상 달성',
    target: 10,
    getProgress: (s) => getRelicTotalProgress(s),
    rewards: { luckyBags: 80, masterBooks: 150, gold: 3000 },
  },

  // Special Troop Missions (existing IDs preserved!)
  {
    id: 'tr_unlock_1',
    eventId: 'special_troop',
    title: '정예 병종 창설',
    description: '특수병종 1종 이상 해금하기',
    target: 1,
    getProgress: (s) => getUnlockedSpecialRegimentCount(s),
    rewards: { drillMedals: 45, classManuals: 2 },
  },
  {
    id: 'tr_unlock_3',
    eventId: 'special_troop',
    title: '삼군 정예 편성',
    description: '특수병종 3종 이상 해금하기',
    target: 3,
    getProgress: (s) => getUnlockedSpecialRegimentCount(s),
    rewards: { drillMedals: 70, classManuals: 3, refinementStones: 6 },
  },
  {
    id: 'tr_level_3',
    eventId: 'special_troop',
    title: '혹독한 사열 훈련',
    description: '특수병종 Lv.3 이상 달성',
    target: 3,
    getProgress: (s) => getMaxSpecialRegimentLevel(s),
    rewards: { drillMedals: 50, trainingTokens: 65 },
  },
  {
    id: 'tr_battles_5',
    eventId: 'special_troop',
    title: '실전 병종 검증',
    description: '총 전투 5회 수행하기',
    target: 5,
    getProgress: (s) => s.totalBattles ?? 0,
    rewards: { drillMedals: 45, iron: 120, wood: 120 },
  },
  {
    id: 'tr_draw_5',
    eventId: 'special_troop',
    title: '사열 보급 완수',
    description: '정예 보급 뽑기 5회 진행하기',
    target: 5,
    getProgress: (s) => s.seasonalEvents?.troopDrawCount ?? 0,
    rewards: { drillMedals: 65, promotionSeals: 3, masterBooks: 150 },
  },
];

export interface SeasonalShopItemDef {
  id: string;
  eventId: SeasonalEventId;
  title: string;
  description: string;
  costCurrency: SeasonalEventCurrencyKey;
  costAmount: number;
  maxPurchases: number; // 0 = unlimited
  rewards: SeasonalEventRewardBundle;
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
}

export const SEASONAL_SHOP_ITEMS: SeasonalShopItemDef[] = [
  // Winter Fever Shop
  {
    id: 'shop_wf_master_mega',
    eventId: 'winter_fever',
    title: '하이퍼 명장비결 특전팩',
    description: '명장비결 180 + 승급 인장 4개',
    costCurrency: 'feverCores',
    costAmount: 85,
    maxPurchases: 4,
    rewards: { masterBooks: 180, promotionSeals: 4 },
    rarity: 'LEGENDARY',
  },
  {
    id: 'shop_wf_tickets',
    eventId: 'winter_fever',
    title: '방학 명장 등용권 5연팩',
    description: '장수 등용권 5장 묶음',
    costCurrency: 'feverCores',
    costAmount: 65,
    maxPurchases: 5,
    rewards: { recruitTickets: 5 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_wf_tokens',
    eventId: 'winter_fever',
    title: '버닝 연무 증표 보따리',
    description: '연무 증표 90개 + 진형 파편 35개',
    costCurrency: 'feverCores',
    costAmount: 50,
    maxPurchases: 8,
    rewards: { trainingTokens: 90, formationFragments: 35 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_wf_stones',
    eventId: 'winter_fever',
    title: '하이퍼 제련석 꾸러미',
    description: '제련석 8개',
    costCurrency: 'feverCores',
    costAmount: 40,
    maxPurchases: 10,
    rewards: { refinementStones: 8 },
    rarity: 'RARE',
  },
  {
    id: 'shop_wf_manuals',
    eventId: 'winter_fever',
    title: '버닝 병종교본 상자',
    description: '병종교본 3권',
    costCurrency: 'feverCores',
    costAmount: 45,
    maxPurchases: 6,
    rewards: { classManuals: 3 },
    rarity: 'RARE',
  },
  {
    id: 'shop_wf_gold',
    eventId: 'winter_fever',
    title: '방학 군자금 금화함',
    description: '금화 3,000 (무제한 교환)',
    costCurrency: 'feverCores',
    costAmount: 25,
    maxPurchases: 0,
    rewards: { gold: 3000 },
    rarity: 'COMMON',
  },

  // Gold Chariot Shop
  {
    id: 'shop_gc_gold_jackpot',
    eventId: 'gold_chariot',
    title: '황금 마차 대금고',
    description: '금화 8,000 + 제련석 4개',
    costCurrency: 'goldenCoins',
    costAmount: 70,
    maxPurchases: 6,
    rewards: { gold: 8000, refinementStones: 4 },
    rarity: 'LEGENDARY',
  },
  {
    id: 'shop_gc_master',
    eventId: 'gold_chariot',
    title: '황금 제왕 병서 세트',
    description: '명장비결 200 + 병종교본 2권',
    costCurrency: 'goldenCoins',
    costAmount: 90,
    maxPurchases: 3,
    rewards: { masterBooks: 200, classManuals: 2 },
    rarity: 'LEGENDARY',
  },
  {
    id: 'shop_gc_tickets',
    eventId: 'gold_chariot',
    title: '황금 명장 등용권',
    description: '장수 등용권 4장',
    costCurrency: 'goldenCoins',
    costAmount: 55,
    maxPurchases: 5,
    rewards: { recruitTickets: 4 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_gc_seals',
    eventId: 'gold_chariot',
    title: '황금 승급 인장함',
    description: '승급 인장 4개',
    costCurrency: 'goldenCoins',
    costAmount: 50,
    maxPurchases: 6,
    rewards: { promotionSeals: 4 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_gc_mats',
    eventId: 'gold_chariot',
    title: '대장간 최고급 자재팩',
    description: '철광·목재·석재 각 150개',
    costCurrency: 'goldenCoins',
    costAmount: 30,
    maxPurchases: 10,
    rewards: { iron: 150, wood: 150, stone: 150 },
    rarity: 'RARE',
  },
  {
    id: 'shop_gc_gold_unlim',
    eventId: 'gold_chariot',
    title: '황금 코인 환전',
    description: '금화 3,500 (무제한 교환)',
    costCurrency: 'goldenCoins',
    costAmount: 25,
    maxPurchases: 0,
    rewards: { gold: 3500 },
    rarity: 'COMMON',
  },

  // Star Festival Shop
  {
    id: 'shop_sf_mythic_pack',
    eventId: 'star_festival',
    title: '은하 성좌 대축복 상자',
    description: '명장비결 220 + 등용권 3장 + 제련석 8개',
    costCurrency: 'starShards',
    costAmount: 100,
    maxPurchases: 3,
    rewards: { masterBooks: 220, recruitTickets: 3, refinementStones: 8 },
    rarity: 'LEGENDARY',
  },
  {
    id: 'shop_sf_frags',
    eventId: 'star_festival',
    title: '성좌 진형 파편 묶음',
    description: '진형 파편 60개',
    costCurrency: 'starShards',
    costAmount: 45,
    maxPurchases: 8,
    rewards: { formationFragments: 60 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_sf_stones',
    eventId: 'star_festival',
    title: '별빛 제련석 함',
    description: '제련석 10개',
    costCurrency: 'starShards',
    costAmount: 50,
    maxPurchases: 8,
    rewards: { refinementStones: 10 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_sf_tokens',
    eventId: 'star_festival',
    title: '성운 연무 증표',
    description: '연무 증표 80개',
    costCurrency: 'starShards',
    costAmount: 40,
    maxPurchases: 8,
    rewards: { trainingTokens: 80 },
    rarity: 'RARE',
  },
  {
    id: 'shop_sf_seals',
    eventId: 'star_festival',
    title: '은하 승급 인장',
    description: '승급 인장 3개 + 금화 1,500',
    costCurrency: 'starShards',
    costAmount: 45,
    maxPurchases: 6,
    rewards: { promotionSeals: 3, gold: 1500 },
    rarity: 'RARE',
  },
  {
    id: 'shop_sf_gold',
    eventId: 'star_festival',
    title: '별빛 금화 주머니',
    description: '금화 2,800 (무제한 교환)',
    costCurrency: 'starShards',
    costAmount: 25,
    maxPurchases: 0,
    rewards: { gold: 2800 },
    rarity: 'COMMON',
  },

  // Imperial Banquet Shop
  {
    id: 'shop_ib_royal_feast',
    eventId: 'imperial_banquet',
    title: '황실 만한전석 특상',
    description: '명장비결 180 + 군량 1,000 + 금화 4,000',
    costCurrency: 'banquetSeals',
    costAmount: 85,
    maxPurchases: 3,
    rewards: { masterBooks: 180, food: 1000, gold: 4000 },
    rarity: 'LEGENDARY',
  },
  {
    id: 'shop_ib_food',
    eventId: 'imperial_banquet',
    title: '대연회 군량 창고',
    description: '군량 800 (무제한 교환)',
    costCurrency: 'banquetSeals',
    costAmount: 20,
    maxPurchases: 0,
    rewards: { food: 800 },
    rarity: 'COMMON',
  },
  {
    id: 'shop_ib_tickets',
    eventId: 'imperial_banquet',
    title: '연회 초대 등용권',
    description: '장수 등용권 3장',
    costCurrency: 'banquetSeals',
    costAmount: 45,
    maxPurchases: 6,
    rewards: { recruitTickets: 3 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_ib_manuals',
    eventId: 'imperial_banquet',
    title: '친위대 병종교본',
    description: '병종교본 2권 + 연무 증표 40개',
    costCurrency: 'banquetSeals',
    costAmount: 40,
    maxPurchases: 8,
    rewards: { classManuals: 2, trainingTokens: 40 },
    rarity: 'RARE',
  },
  {
    id: 'shop_ib_stones',
    eventId: 'imperial_banquet',
    title: '연회 보물 제련석',
    description: '제련석 7개',
    costCurrency: 'banquetSeals',
    costAmount: 40,
    maxPurchases: 8,
    rewards: { refinementStones: 7 },
    rarity: 'RARE',
  },
  {
    id: 'shop_ib_seals',
    eventId: 'imperial_banquet',
    title: '축배 승급 인장',
    description: '승급 인장 3개',
    costCurrency: 'banquetSeals',
    costAmount: 45,
    maxPurchases: 5,
    rewards: { promotionSeals: 3 },
    rarity: 'EPIC',
  },

  // Christmas Shop (existing IDs preserved!)
  {
    id: 'shop_xmas_stones',
    eventId: 'christmas',
    title: '성야의 제련석 꾸러미',
    description: '성물 강화·세공에 쓰이는 제련석 5개',
    costCurrency: 'bells',
    costAmount: 25,
    maxPurchases: 10,
    rewards: { refinementStones: 5 },
    rarity: 'RARE',
  },
  {
    id: 'shop_xmas_tickets',
    eventId: 'christmas',
    title: '성탄 명장 등용권',
    description: '장수 등용권 3장 세트',
    costCurrency: 'bells',
    costAmount: 35,
    maxPurchases: 5,
    rewards: { recruitTickets: 3 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_xmas_mats',
    eventId: 'christmas',
    title: '설원 성채 자재 상자',
    description: '철광·목재·석재 각 100개',
    costCurrency: 'bells',
    costAmount: 20,
    maxPurchases: 10,
    rewards: { iron: 100, wood: 100, stone: 100 },
    rarity: 'COMMON',
  },
  {
    id: 'shop_xmas_seals',
    eventId: 'christmas',
    title: '성탄 승급 인장',
    description: '장수 승급 인장 3개 + 금화 1,000',
    costCurrency: 'bells',
    costAmount: 45,
    maxPurchases: 4,
    rewards: { promotionSeals: 3, gold: 1000 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_xmas_books',
    eventId: 'christmas',
    title: '성야의 명장비결',
    description: '명장비결 120 + 병종교본 2권',
    costCurrency: 'bells',
    costAmount: 60,
    maxPurchases: 4,
    rewards: { masterBooks: 120, classManuals: 2 },
    rarity: 'LEGENDARY',
  },
  {
    id: 'shop_xmas_gold',
    eventId: 'christmas',
    title: '성탄 황금 주머니',
    description: '금화 1,800 (무제한 교환)',
    costCurrency: 'bells',
    costAmount: 15,
    maxPurchases: 0,
    rewards: { gold: 1800 },
    rarity: 'COMMON',
  },

  // New Year Shop (existing IDs preserved!)
  {
    id: 'shop_ny_gold_big',
    eventId: 'newyear',
    title: '신년 세배 대금화함',
    description: '금화 3,000 (무제한 교환)',
    costCurrency: 'luckyBags',
    costAmount: 30,
    maxPurchases: 0,
    rewards: { gold: 3000 },
    rarity: 'RARE',
  },
  {
    id: 'shop_ny_stones',
    eventId: 'newyear',
    title: '복주머니 제련석 함',
    description: '제련석 7개',
    costCurrency: 'luckyBags',
    costAmount: 35,
    maxPurchases: 8,
    rewards: { refinementStones: 7 },
    rarity: 'RARE',
  },
  {
    id: 'shop_ny_tickets',
    eventId: 'newyear',
    title: '원단 영웅 등용권 묶음',
    description: '등용권 4장',
    costCurrency: 'luckyBags',
    costAmount: 45,
    maxPurchases: 5,
    rewards: { recruitTickets: 4 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_ny_frag',
    eventId: 'newyear',
    title: '신년 진형 파편 상자',
    description: '진형 파편 40개 + 군량 400',
    costCurrency: 'luckyBags',
    costAmount: 30,
    maxPurchases: 6,
    rewards: { formationFragments: 40, food: 400 },
    rarity: 'RARE',
  },
  {
    id: 'shop_ny_master',
    eventId: 'newyear',
    title: '황금 명장비결 세트',
    description: '명장비결 160 + 승급 인장 3개',
    costCurrency: 'luckyBags',
    costAmount: 75,
    maxPurchases: 4,
    rewards: { masterBooks: 160, promotionSeals: 3 },
    rarity: 'LEGENDARY',
  },
  {
    id: 'shop_ny_manuals',
    eventId: 'newyear',
    title: '원단 병종교본 세트',
    description: '병종교본 3권',
    costCurrency: 'luckyBags',
    costAmount: 35,
    maxPurchases: 6,
    rewards: { classManuals: 3 },
    rarity: 'EPIC',
  },

  // Special Troop Shop (existing IDs preserved!)
  {
    id: 'shop_tr_manual',
    eventId: 'special_troop',
    title: '정예 병종교본',
    description: '특수병종 해금·육성 핵심 병종교본 2권',
    costCurrency: 'drillMedals',
    costAmount: 20,
    maxPurchases: 12,
    rewards: { classManuals: 2 },
    rarity: 'RARE',
  },
  {
    id: 'shop_tr_tokens',
    eventId: 'special_troop',
    title: '연무 증표 보급',
    description: '연무장 전용 증표 60개',
    costCurrency: 'drillMedals',
    costAmount: 25,
    maxPurchases: 10,
    rewards: { trainingTokens: 60 },
    rarity: 'RARE',
  },
  {
    id: 'shop_tr_frags',
    eventId: 'special_troop',
    title: '정예 진형 파편',
    description: '진형 파편 45개',
    costCurrency: 'drillMedals',
    costAmount: 30,
    maxPurchases: 8,
    rewards: { formationFragments: 45 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_tr_stones',
    eventId: 'special_troop',
    title: '무구 제련석 상자',
    description: '제련석 6개 + 철광 120개',
    costCurrency: 'drillMedals',
    costAmount: 35,
    maxPurchases: 8,
    rewards: { refinementStones: 6, iron: 120 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_tr_master',
    eventId: 'special_troop',
    title: '대사열 명장 보급함',
    description: '명장비결 160 + 승급 인장 3개 + 금화 2,000',
    costCurrency: 'drillMedals',
    costAmount: 70,
    maxPurchases: 4,
    rewards: { masterBooks: 160, promotionSeals: 3, gold: 2000 },
    rarity: 'LEGENDARY',
  },
  {
    id: 'shop_tr_gold',
    eventId: 'special_troop',
    title: '사열 군자금',
    description: '금화 1,800 (무제한 교환)',
    costCurrency: 'drillMedals',
    costAmount: 15,
    maxPurchases: 0,
    rewards: { gold: 1800 },
    rarity: 'COMMON',
  },
];

export interface TroopMilestoneDef {
  count: number;
  title: string;
  rewards: SeasonalEventRewardBundle;
}

export const SPECIAL_TROOP_MILESTONES: TroopMilestoneDef[] = [
  { count: 1, title: '정예 1병종 해금', rewards: { drillMedals: 35, classManuals: 2, gold: 1200 } },
  { count: 2, title: '정예 2병종 해금', rewards: { drillMedals: 50, refinementStones: 5, gold: 2000 } },
  { count: 4, title: '정예 4병종 해금', rewards: { drillMedals: 80, classManuals: 3, recruitTickets: 3 } },
  { count: 6, title: '정예 6병종 해금', rewards: { drillMedals: 120, promotionSeals: 4, masterBooks: 160 } },
  { count: 8, title: '정예 8병종 해금', rewards: { drillMedals: 180, masterBooks: 280, gold: 6500 } },
];

export const WINTER_FEVER_MILESTONES: TroopMilestoneDef[] = [
  { count: 1, title: '버닝 큐브 1회 돌파', rewards: { feverCores: 40, gold: 2000, masterBooks: 80 } },
  { count: 5, title: '버닝 큐브 5회 돌파', rewards: { feverCores: 75, recruitTickets: 3, refinementStones: 6 } },
  { count: 10, title: '버닝 큐브 10회 돌파', rewards: { feverCores: 120, promotionSeals: 4, masterBooks: 180 } },
  { count: 20, title: '버닝 큐브 20회 돌파', rewards: { feverCores: 180, recruitTickets: 6, masterBooks: 300, gold: 8000 } },
];

export const GOLD_CHARIOT_STAMP_MILESTONES: TroopMilestoneDef[] = [
  { count: 1, title: '황금 도장 1회', rewards: { goldenCoins: 45, gold: 2500 } },
  { count: 3, title: '황금 도장 3회', rewards: { goldenCoins: 80, recruitTickets: 3, refinementStones: 6 } },
  { count: 6, title: '황금 도장 6회', rewards: { goldenCoins: 120, masterBooks: 180, gold: 6000 } },
  { count: 10, title: '황금 도장 10회', rewards: { goldenCoins: 180, promotionSeals: 5, recruitTickets: 5, gold: 10000 } },
];

export const IMPERIAL_BANQUET_MILESTONES: TroopMilestoneDef[] = [
  { count: 1, title: '첫 진연 개봉', rewards: { banquetSeals: 40, food: 500, gold: 1500 } },
  { count: 5, title: '진연 5회 개최', rewards: { banquetSeals: 80, recruitTickets: 3, classManuals: 2 } },
  { count: 10, title: '진연 10회 개최', rewards: { banquetSeals: 120, masterBooks: 180, food: 1200 } },
  { count: 20, title: '천하 대연회 완성', rewards: { banquetSeals: 200, recruitTickets: 6, promotionSeals: 5, masterBooks: 300 } },
];

export interface FortuneDef {
  id: SeasonalEventFortuneId;
  label: string;
  hanja: string;
  quote: string;
  color: string;
  rewards: SeasonalEventRewardBundle;
  weight: number;
}

export const NEWYEAR_FORTUNES: FortuneDef[] = [
  {
    id: 'DAEGIL',
    label: '대길',
    hanja: '大吉',
    quote: '천하의 기운이 군주에게 모입니다! 모든 전쟁과 강화에 길조가 따릅니다.',
    color: '#FDE047',
    rewards: { luckyBags: 80, gold: 3500, refinementStones: 8, recruitTickets: 3, masterBooks: 120 },
    weight: 14,
  },
  {
    id: 'SANGGIL',
    label: '상길',
    hanja: '上吉',
    quote: '동풍이 순조롭게 붑니다. 영토와 재물이 크게 늘어날 해입니다.',
    color: '#FB923C',
    rewards: { luckyBags: 55, gold: 2200, refinementStones: 5 },
    weight: 22,
  },
  {
    id: 'JUNGGIL',
    label: '중길',
    hanja: '中吉',
    quote: '굳건한 진형 위에 승리가 쌓입니다. 꾸준한 정진이 큰 보상을 부릅니다.',
    color: '#34D399',
    rewards: { luckyBags: 40, gold: 1400, refinementStones: 3 },
    weight: 30,
  },
  {
    id: 'SOGIL',
    label: '소길',
    hanja: '小吉',
    quote: '작은 인연이 큰 복으로 돌아옵니다. 장수들을 아끼면 화답이 옵니다.',
    color: '#60A5FA',
    rewards: { luckyBags: 30, gold: 1000, food: 350 },
    weight: 22,
  },
  {
    id: 'PYEONGGIL',
    label: '평길',
    hanja: '平吉',
    quote: '평온한 날이야말로 가장 귀한 복입니다. 내실을 다지기에 더없이 좋습니다.',
    color: '#D6D3D1',
    rewards: { luckyBags: 25, gold: 800, wood: 80, stone: 80 },
    weight: 12,
  },
];

export interface EventDrawEntry {
  label: string;
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  weight: number;
  rewards: SeasonalEventRewardBundle;
}

export const CHRISTMAS_GIFT_POOL: EventDrawEntry[] = [
  { label: '성탄 대선물함', rarity: 'LEGENDARY', weight: 8, rewards: { masterBooks: 140, gold: 3500, refinementStones: 6, recruitTickets: 2 } },
  { label: '산타의 등용권 주머니', rarity: 'EPIC', weight: 16, rewards: { recruitTickets: 3, promotionSeals: 2 } },
  { label: '눈꽃 제련석 상자', rarity: 'RARE', weight: 22, rewards: { refinementStones: 4, gold: 800 } },
  { label: '성야 병종교본 선물', rarity: 'RARE', weight: 18, rewards: { classManuals: 2, gold: 600 } },
  { label: '따뜻한 성채 자재함', rarity: 'COMMON', weight: 18, rewards: { iron: 80, wood: 80, stone: 80 } },
  { label: '황금 종소리 주머니', rarity: 'COMMON', weight: 18, rewards: { gold: 1200, food: 300 } },
];

export const SPECIAL_TROOP_DRAW_POOL: EventDrawEntry[] = [
  { label: '황실 대사열 특급 상자', rarity: 'LEGENDARY', weight: 8, rewards: { classManuals: 3, masterBooks: 140, gold: 3200 } },
  { label: '명장 병법 교본함', rarity: 'EPIC', weight: 16, rewards: { classManuals: 2, promotionSeals: 2 } },
  { label: '연무 증표 꾸러미', rarity: 'RARE', weight: 24, rewards: { trainingTokens: 50, gold: 700 } },
  { label: '정예 진형 파편함', rarity: 'RARE', weight: 18, rewards: { formationFragments: 35, refinementStones: 3 } },
  { label: '철갑 단조 자재', rarity: 'COMMON', weight: 17, rewards: { iron: 90, stone: 90 } },
  { label: '사열 보급 금화', rarity: 'COMMON', weight: 17, rewards: { gold: 1300, refinementStones: 2 } },
];

export const WINTER_FEVER_DRAW_POOL: EventDrawEntry[] = [
  { label: '하이퍼 버닝 잭팟 상자', rarity: 'LEGENDARY', weight: 9, rewards: { masterBooks: 220, recruitTickets: 3, promotionSeals: 3, gold: 5000 } },
  { label: '초월 병법 큐브', rarity: 'EPIC', weight: 17, rewards: { masterBooks: 110, trainingTokens: 70, refinementStones: 4 } },
  { label: '버닝 등용권 주머니', rarity: 'EPIC', weight: 14, rewards: { recruitTickets: 3, gold: 1800 } },
  { label: '열혈 제련석 상자', rarity: 'RARE', weight: 22, rewards: { refinementStones: 5, formationFragments: 25 } },
  { label: '전력 강화 교본팩', rarity: 'RARE', weight: 18, rewards: { classManuals: 2, gold: 1200 } },
  { label: '겨울방학 군자금함', rarity: 'COMMON', weight: 20, rewards: { gold: 2200, food: 300 } },
];

export const GOLD_CHARIOT_SPIN_POOL: EventDrawEntry[] = [
  { label: '황금 대마차 잭팟!', rarity: 'LEGENDARY', weight: 8, rewards: { gold: 12000, masterBooks: 300, refinementStones: 10 } },
  { label: '제왕의 보물 궤짝', rarity: 'EPIC', weight: 16, rewards: { gold: 5500, recruitTickets: 3, promotionSeals: 2 } },
  { label: '황금 주머니 대박', rarity: 'RARE', weight: 24, rewards: { gold: 3800, refinementStones: 4 } },
  { label: '대장간 황금 망치', rarity: 'RARE', weight: 18, rewards: { refinementStones: 6, iron: 120 } },
  { label: '마차 병서 보따리', rarity: 'RARE', weight: 16, rewards: { masterBooks: 90, classManuals: 2 } },
  { label: '황금 동전 한 줌', rarity: 'COMMON', weight: 18, rewards: { gold: 2000, formationFragments: 20 } },
];

export const STAR_FESTIVAL_DRAW_POOL: EventDrawEntry[] = [
  { label: '은하 신화 성물함', rarity: 'LEGENDARY', weight: 9, rewards: { masterBooks: 260, recruitTickets: 4, promotionSeals: 4, refinementStones: 8 } },
  { label: '북두칠성 축복함', rarity: 'EPIC', weight: 16, rewards: { formationFragments: 55, trainingTokens: 65, gold: 2500 } },
  { label: '유성 등용권 묶음', rarity: 'EPIC', weight: 15, rewards: { recruitTickets: 3, refinementStones: 4 } },
  { label: '성운 제련석 상자', rarity: 'RARE', weight: 22, rewards: { refinementStones: 6, gold: 1200 } },
  { label: '월광 병법 두루마리', rarity: 'RARE', weight: 18, rewards: { masterBooks: 80, classManuals: 2 } },
  { label: '별가루 자재 꾸러미', rarity: 'COMMON', weight: 20, rewards: { gold: 1800, wood: 90, iron: 90, stone: 90 } },
];

export const IMPERIAL_BANQUET_DRAW_POOL: EventDrawEntry[] = [
  { label: '만한전석 어선 특상', rarity: 'LEGENDARY', weight: 9, rewards: { food: 1200, gold: 5500, masterBooks: 200, recruitTickets: 3 } },
  { label: '궁중 두강주 연회함', rarity: 'EPIC', weight: 16, rewards: { promotionSeals: 3, classManuals: 2, food: 600 } },
  { label: '명장 건배 주머니', rarity: 'RARE', weight: 22, rewards: { trainingTokens: 55, gold: 1800, food: 400 } },
  { label: '풍년 곡식 보따리', rarity: 'RARE', weight: 18, rewards: { food: 800, refinementStones: 4 } },
  { label: '연회 진형 조각함', rarity: 'COMMON', weight: 17, rewards: { formationFragments: 30, gold: 1200 } },
  { label: '잔칫상 은화 주머니', rarity: 'COMMON', weight: 18, rewards: { gold: 2000, food: 350 } },
];

export function rollWeightedEntry(
  pool: EventDrawEntry[],
  rng: () => number = Math.random
): EventDrawEntry {
  const total = pool.reduce((s, e) => s + e.weight, 0);
  let r = rng() * total;
  for (const e of pool) {
    r -= e.weight;
    if (r <= 0) return e;
  }
  return pool[pool.length - 1];
}

export function rollNewYearFortune(rng: () => number = Math.random): FortuneDef {
  const total = NEWYEAR_FORTUNES.reduce((s, e) => s + e.weight, 0);
  let r = rng() * total;
  for (const e of NEWYEAR_FORTUNES) {
    r -= e.weight;
    if (r <= 0) return e;
  }
  return NEWYEAR_FORTUNES[NEWYEAR_FORTUNES.length - 1];
}

export function mergeRewardBundles(
  a: SeasonalEventRewardBundle,
  b: SeasonalEventRewardBundle
): SeasonalEventRewardBundle {
  const keys = new Set([
    ...(Object.keys(a) as (keyof SeasonalEventRewardBundle)[]),
    ...(Object.keys(b) as (keyof SeasonalEventRewardBundle)[]),
  ]);
  const out: SeasonalEventRewardBundle = {};
  for (const k of keys) {
    out[k] = (a[k] ?? 0) + (b[k] ?? 0);
  }
  return out;
}

export function formatRewardBundleSummary(bundle: SeasonalEventRewardBundle): string[] {
  const labels: [keyof SeasonalEventRewardBundle, string][] = [
    ['feverCores', '🔥 버닝 코어'],
    ['goldenCoins', '🪙 황금 주화'],
    ['starShards', '✨ 별빛 조각'],
    ['banquetSeals', '🍶 연회 인장'],
    ['bells', '🔔 성야의 종'],
    ['luckyBags', '🧧 복주머니'],
    ['drillMedals', '🏅 사열 훈장'],
    ['gold', '금화'],
    ['refinementStones', '제련석'],
    ['recruitTickets', '등용권'],
    ['promotionSeals', '승급 인장'],
    ['masterBooks', '명장비결'],
    ['classManuals', '병종교본'],
    ['trainingTokens', '연무 증표'],
    ['formationFragments', '진형 파편'],
    ['iron', '철광'],
    ['wood', '목재'],
    ['stone', '석재'],
    ['food', '군량'],
  ];
  const parts: string[] = [];
  for (const [k, label] of labels) {
    const val = bundle[k] ?? 0;
    if (val > 0) parts.push(`${label} +${val.toLocaleString()}`);
  }
  return parts;
}

export function applySeasonalRewardToSave(
  prev: GameSaveState,
  reward: SeasonalEventRewardBundle
): GameSaveState {
  const curEvents = normalizeSeasonalEventsState(prev.seasonalEvents);
  return {
    ...prev,
    gold: prev.gold + (reward.gold ?? 0),
    refinementStones: prev.refinementStones + (reward.refinementStones ?? 0),
    recruitTickets: prev.recruitTickets + (reward.recruitTickets ?? 0),
    promotionSeals: prev.promotionSeals + (reward.promotionSeals ?? 0),
    masterBooks: (prev.masterBooks ?? 0) + (reward.masterBooks ?? 0),
    classManuals: prev.classManuals + (reward.classManuals ?? 0),
    trainingTokens: (prev.trainingTokens ?? 0) + (reward.trainingTokens ?? 0),
    formationFragments: (prev.formationFragments ?? 0) + (reward.formationFragments ?? 0),
    iron: prev.iron + (reward.iron ?? 0),
    wood: prev.wood + (reward.wood ?? 0),
    stone: prev.stone + (reward.stone ?? 0),
    food: (prev.food ?? 0) + (reward.food ?? 0),
    seasonalEvents: {
      ...curEvents,
      currencies: {
        bells: curEvents.currencies.bells + (reward.bells ?? 0),
        luckyBags: curEvents.currencies.luckyBags + (reward.luckyBags ?? 0),
        drillMedals: curEvents.currencies.drillMedals + (reward.drillMedals ?? 0),
        feverCores: curEvents.currencies.feverCores + (reward.feverCores ?? 0),
        goldenCoins: curEvents.currencies.goldenCoins + (reward.goldenCoins ?? 0),
        starShards: curEvents.currencies.starShards + (reward.starShards ?? 0),
        banquetSeals: curEvents.currencies.banquetSeals + (reward.banquetSeals ?? 0),
      },
    },
  };
}

export function createInitialSeasonalEventsState(): SeasonalEventsState {
  const checkinsClaimed = {} as Record<SeasonalEventId, number[]>;
  for (const eid of SEASONAL_EVENT_ORDER) {
    checkinsClaimed[eid] = [];
  }
  return {
    welcomeClaimed: false,
    currencies: {
      bells: 0,
      luckyBags: 0,
      drillMedals: 0,
      feverCores: 0,
      goldenCoins: 0,
      starShards: 0,
      banquetSeals: 0,
    },
    checkinsClaimed,
    lastCheckinDayByEvent: {},
    claimedMissionIds: [],
    shopPurchases: {},
    christmasDrawCount: 0,
    newYearLastFortuneDay: 0,
    newYearLastFortuneId: undefined,
    newYearLastSebaeDay: 0,
    newYearFortuneCount: 0,
    troopDrawCount: 0,
    claimedTroopMilestones: [],
    winterFeverDrawCount: 0,
    winterFeverLastBoostDay: 0,
    claimedFeverMilestones: [],
    goldChariotSpinCount: 0,
    goldChariotLastStampDay: 0,
    goldChariotStampCount: 0,
    starFestivalDrawCount: 0,
    starFestivalLastWishDay: 0,
    imperialBanquetFeastCount: 0,
    imperialBanquetLastToastDay: 0,
    claimedBanquetMilestones: [],
    newYearItemBoxes: 1,
    newYearBoxesOpened: 0,
    winterLimitedLastClaimDay: 0,
  };
}

export function normalizeSeasonalEventsState(
  raw?: Partial<SeasonalEventsState> | null
): SeasonalEventsState {
  const base = createInitialSeasonalEventsState();
  if (!raw || typeof raw !== 'object') return base;
  const checkinsClaimed = { ...base.checkinsClaimed };
  for (const eid of SEASONAL_EVENT_ORDER) {
    const arr = raw.checkinsClaimed?.[eid];
    checkinsClaimed[eid] = Array.isArray(arr)
      ? Array.from(new Set(arr.filter((n) => typeof n === 'number' && n >= 1 && n <= 7)))
      : [];
  }
  const currencyKeys: SeasonalEventCurrencyKey[] = [
    'bells',
    'luckyBags',
    'drillMedals',
    'feverCores',
    'goldenCoins',
    'starShards',
    'banquetSeals',
  ];
  const currencies = { ...base.currencies };
  for (const ck of currencyKeys) {
    currencies[ck] = Math.max(0, Math.floor(Number(raw.currencies?.[ck]) || 0));
  }
  return {
    welcomeClaimed: Boolean(raw.welcomeClaimed),
    currencies,
    checkinsClaimed,
    lastCheckinDayByEvent:
      raw.lastCheckinDayByEvent && typeof raw.lastCheckinDayByEvent === 'object'
        ? { ...raw.lastCheckinDayByEvent }
        : {},
    claimedMissionIds: Array.isArray(raw.claimedMissionIds)
      ? Array.from(new Set(raw.claimedMissionIds.filter((s): s is string => typeof s === 'string')))
      : [],
    shopPurchases:
      raw.shopPurchases && typeof raw.shopPurchases === 'object'
        ? { ...raw.shopPurchases }
        : {},
    christmasDrawCount: Math.max(0, Math.floor(Number(raw.christmasDrawCount) || 0)),
    newYearLastFortuneDay: Math.max(0, Math.floor(Number(raw.newYearLastFortuneDay) || 0)),
    newYearLastFortuneId: raw.newYearLastFortuneId,
    newYearLastSebaeDay: Math.max(0, Math.floor(Number(raw.newYearLastSebaeDay) || 0)),
    newYearFortuneCount: Math.max(0, Math.floor(Number(raw.newYearFortuneCount) || 0)),
    troopDrawCount: Math.max(0, Math.floor(Number(raw.troopDrawCount) || 0)),
    claimedTroopMilestones: Array.isArray(raw.claimedTroopMilestones)
      ? Array.from(new Set(raw.claimedTroopMilestones.filter((n) => typeof n === 'number')))
      : [],
    winterFeverDrawCount: Math.max(0, Math.floor(Number(raw.winterFeverDrawCount) || 0)),
    winterFeverLastBoostDay: Math.max(0, Math.floor(Number(raw.winterFeverLastBoostDay) || 0)),
    claimedFeverMilestones: Array.isArray(raw.claimedFeverMilestones)
      ? Array.from(new Set(raw.claimedFeverMilestones.filter((n) => typeof n === 'number')))
      : [],
    newYearItemBoxes: Math.max(0, Math.floor(Number(raw.newYearItemBoxes) || 0)),
    newYearBoxesOpened: Math.max(0, Math.floor(Number(raw.newYearBoxesOpened) || 0)),
    winterLimitedLastClaimDay: Math.max(0, Math.floor(Number(raw.winterLimitedLastClaimDay) || 0)),
    goldChariotSpinCount: Math.max(0, Math.floor(Number(raw.goldChariotSpinCount) || 0)),
    goldChariotLastStampDay: Math.max(0, Math.floor(Number(raw.goldChariotLastStampDay) || 0)),
    goldChariotStampCount: Math.max(0, Math.floor(Number(raw.goldChariotStampCount) || 0)),
    starFestivalDrawCount: Math.max(0, Math.floor(Number(raw.starFestivalDrawCount) || 0)),
    starFestivalLastWishDay: Math.max(0, Math.floor(Number(raw.starFestivalLastWishDay) || 0)),
    imperialBanquetFeastCount: Math.max(0, Math.floor(Number(raw.imperialBanquetFeastCount) || 0)),
    imperialBanquetLastToastDay: Math.max(0, Math.floor(Number(raw.imperialBanquetLastToastDay) || 0)),
    claimedBanquetMilestones: Array.isArray(raw.claimedBanquetMilestones)
      ? Array.from(new Set(raw.claimedBanquetMilestones.filter((n) => typeof n === 'number')))
      : [],
  };
}

export function getUnlockedSpecialRegimentCountForEvents(save: GameSaveState): number {
  return getUnlockedSpecialRegimentCount(save);
}

export function canClaimEventCheckin(
  state: SeasonalEventsState,
  eventId: SeasonalEventId,
  currentDay: number
): { canClaim: boolean; nextDayIndex: number | null } {
  const claimed = state.checkinsClaimed[eventId] ?? [];
  if (claimed.length >= 7) return { canClaim: false, nextDayIndex: null };
  const lastDay = state.lastCheckinDayByEvent[eventId] ?? 0;
  if (lastDay >= currentDay) return { canClaim: false, nextDayIndex: claimed.length + 1 };
  return { canClaim: true, nextDayIndex: claimed.length + 1 };
}

export function countClaimableForEvent(
  save: GameSaveState,
  eventId: SeasonalEventId
): number {
  const ev = normalizeSeasonalEventsState(save.seasonalEvents);
  let count = 0;
  if (canClaimEventCheckin(ev, eventId, save.day).canClaim) count += 1;
  for (const m of SEASONAL_MISSIONS) {
    if (m.eventId !== eventId) continue;
    if (ev.claimedMissionIds.includes(m.id)) continue;
    if (m.getProgress(save) >= m.target) count += 1;
  }
  if (eventId === 'winter_fever') {
    if (ev.winterFeverLastBoostDay < save.day) count += 1;
    for (const ms of WINTER_FEVER_MILESTONES) {
      if (ev.winterFeverDrawCount >= ms.count && !ev.claimedFeverMilestones.includes(ms.count)) {
        count += 1;
      }
    }
  }
  if (eventId === 'gold_chariot') {
    if (ev.goldChariotLastStampDay < save.day) count += 1;
  }
  if (eventId === 'star_festival') {
    if (ev.starFestivalLastWishDay < save.day) count += 1;
  }
  if (eventId === 'imperial_banquet') {
    if (ev.imperialBanquetLastToastDay < save.day) count += 1;
    for (const ms of IMPERIAL_BANQUET_MILESTONES) {
      if (ev.imperialBanquetFeastCount >= ms.count && !ev.claimedBanquetMilestones.includes(ms.count)) {
        count += 1;
      }
    }
  }
  if (eventId === 'newyear') {
    if (ev.newYearLastFortuneDay < save.day) count += 1;
    if (ev.newYearLastSebaeDay < save.day) count += 1;
  }
  if (eventId === 'special_troop') {
    const unlockedCnt = getUnlockedSpecialRegimentCount(save);
    for (const ms of SPECIAL_TROOP_MILESTONES) {
      if (unlockedCnt >= ms.count && !ev.claimedTroopMilestones.includes(ms.count)) {
        count += 1;
      }
    }
  }
  return count;
}

export function countClaimableSeasonalEventBadges(save: GameSaveState): number {
  const ev = normalizeSeasonalEventsState(save.seasonalEvents);
  return (
    (ev.welcomeClaimed ? 0 : 1) +
    SEASONAL_EVENT_ORDER.reduce((sum, eid) => sum + countClaimableForEvent(save, eid), 0)
  );
}
