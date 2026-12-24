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
  bells: 60,
  luckyBags: 60,
  drillMedals: 60,
  gold: 1500,
  refinementStones: 5,
};

export interface SeasonalEventMeta {
  id: SeasonalEventId;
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
  'christmas',
  'newyear',
  'special_troop',
];

export const SEASONAL_EVENT_META: Record<SeasonalEventId, SeasonalEventMeta> = {
  christmas: {
    id: 'christmas',
    title: '크리스마스 · 성야의 설원 축전',
    subtitle: '하얀 눈이 내리는 한실 궁정, 성야의 종을 울려 선물을 받아보세요!',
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
  christmas: [
    { bells: 25, gold: 400 },
    { bells: 30, refinementStones: 3 },
    { bells: 35, recruitTickets: 2 },
    { bells: 40, iron: 60, wood: 60, stone: 60 },
    { bells: 45, classManuals: 2 },
    { bells: 55, promotionSeals: 2, refinementStones: 4 },
    { bells: 80, gold: 2500, recruitTickets: 3, masterBooks: 2 },
  ],
  newyear: [
    { luckyBags: 25, gold: 500 },
    { luckyBags: 30, food: 400, gold: 500 },
    { luckyBags: 35, refinementStones: 4 },
    { luckyBags: 40, recruitTickets: 2, gold: 800 },
    { luckyBags: 45, formationFragments: 25 },
    { luckyBags: 55, promotionSeals: 2, classManuals: 2 },
    { luckyBags: 85, gold: 3000, masterBooks: 3, recruitTickets: 3 },
  ],
  special_troop: [
    { drillMedals: 25, classManuals: 1 },
    { drillMedals: 30, iron: 70, stone: 70 },
    { drillMedals: 35, trainingTokens: 40 },
    { drillMedals: 40, refinementStones: 4, classManuals: 1 },
    { drillMedals: 45, formationFragments: 30 },
    { drillMedals: 55, promotionSeals: 2, trainingTokens: 60 },
    { drillMedals: 80, classManuals: 3, masterBooks: 2, gold: 2200 },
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
  // Christmas Missions
  {
    id: 'xmas_battles_1',
    eventId: 'christmas',
    title: '설원의 첫 출정',
    description: '전투 1회 이상 승리하기',
    target: 1,
    getProgress: (s) => s.totalVictories ?? 0,
    rewards: { bells: 30, gold: 600 },
  },
  {
    id: 'xmas_battles_5',
    eventId: 'christmas',
    title: '성야의 전선 수호',
    description: '전투 5회 승리하기',
    target: 5,
    getProgress: (s) => s.totalVictories ?? 0,
    rewards: { bells: 50, refinementStones: 4 },
  },
  {
    id: 'xmas_roster_8',
    eventId: 'christmas',
    title: '영웅들과 성탄 연회',
    description: '장수 8명 이상 보유하기',
    target: 8,
    getProgress: (s) => Object.keys(s.roster ?? {}).length,
    rewards: { bells: 40, recruitTickets: 2 },
  },
  {
    id: 'xmas_relic_5',
    eventId: 'christmas',
    title: '성야의 성물 축복',
    description: '성물 총 강화 단계 +5 이상 달성',
    target: 5,
    getProgress: (s) => getRelicTotalProgress(s),
    rewards: { bells: 45, refinementStones: 5 },
  },
  {
    id: 'xmas_draw_5',
    eventId: 'christmas',
    title: '소원 트리의 축복',
    description: '성야의 선물 트리 5회 뽑기',
    target: 5,
    getProgress: (s) => s.seasonalEvents?.christmasDrawCount ?? 0,
    rewards: { bells: 60, promotionSeals: 2, gold: 1500 },
  },
  // New Year Missions
  {
    id: 'ny_day_3',
    eventId: 'newyear',
    title: '원단 첫날부터 정진',
    description: '제3일 이상 도달하기',
    target: 3,
    getProgress: (s) => s.day ?? 1,
    rewards: { luckyBags: 35, food: 350 },
  },
  {
    id: 'ny_fortune_1',
    eventId: 'newyear',
    title: '첫 신년 운세 확인',
    description: '신년 운세 죽통 1회 뽑기',
    target: 1,
    getProgress: (s) => s.seasonalEvents?.newYearFortuneCount ?? 0,
    rewards: { luckyBags: 30, gold: 800 },
  },
  {
    id: 'ny_victories_3',
    eventId: 'newyear',
    title: '새해 승전보',
    description: '전투 3회 승리하기',
    target: 3,
    getProgress: (s) => s.totalVictories ?? 0,
    rewards: { luckyBags: 45, refinementStones: 4 },
  },
  {
    id: 'ny_province_2',
    eventId: 'newyear',
    title: '신년 천하 개척',
    description: '영토(주) 2곳 이상 정복하기',
    target: 2,
    getProgress: (s) => (s.conqueredProvinceIds ?? []).length,
    rewards: { luckyBags: 55, recruitTickets: 3 },
  },
  {
    id: 'ny_relic_10',
    eventId: 'newyear',
    title: '황금빛 성물 개광',
    description: '성물 총 강화 단계 +10 이상 달성',
    target: 10,
    getProgress: (s) => getRelicTotalProgress(s),
    rewards: { luckyBags: 70, masterBooks: 2, gold: 2000 },
  },
  // Special Troop Missions
  {
    id: 'tr_unlock_1',
    eventId: 'special_troop',
    title: '정예 병종 창설',
    description: '특수병종 1종 이상 해금하기',
    target: 1,
    getProgress: (s) => getUnlockedSpecialRegimentCount(s),
    rewards: { drillMedals: 40, classManuals: 2 },
  },
  {
    id: 'tr_unlock_3',
    eventId: 'special_troop',
    title: '삼군 정예 편성',
    description: '특수병종 3종 이상 해금하기',
    target: 3,
    getProgress: (s) => getUnlockedSpecialRegimentCount(s),
    rewards: { drillMedals: 65, classManuals: 3, refinementStones: 5 },
  },
  {
    id: 'tr_level_3',
    eventId: 'special_troop',
    title: '혹독한 사열 훈련',
    description: '특수병종 Lv.3 이상 달성',
    target: 3,
    getProgress: (s) => getMaxSpecialRegimentLevel(s),
    rewards: { drillMedals: 45, trainingTokens: 50 },
  },
  {
    id: 'tr_battles_5',
    eventId: 'special_troop',
    title: '실전 병종 검증',
    description: '총 전투 5회 수행하기',
    target: 5,
    getProgress: (s) => s.totalBattles ?? 0,
    rewards: { drillMedals: 40, iron: 90, wood: 90 },
  },
  {
    id: 'tr_draw_5',
    eventId: 'special_troop',
    title: '사열 보급 완수',
    description: '정예 보급 뽑기 5회 진행하기',
    target: 5,
    getProgress: (s) => s.seasonalEvents?.troopDrawCount ?? 0,
    rewards: { drillMedals: 60, promotionSeals: 2, masterBooks: 2 },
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
  // Christmas Shop
  {
    id: 'shop_xmas_stones',
    eventId: 'christmas',
    title: '성야의 제련석 꾸러미',
    description: '성물 강화·세공에 쓰이는 제련석 4개',
    costCurrency: 'bells',
    costAmount: 25,
    maxPurchases: 10,
    rewards: { refinementStones: 4 },
    rarity: 'RARE',
  },
  {
    id: 'shop_xmas_tickets',
    eventId: 'christmas',
    title: '성탄 명장 등용권',
    description: '장수 등용권 2장 세트',
    costCurrency: 'bells',
    costAmount: 35,
    maxPurchases: 5,
    rewards: { recruitTickets: 2 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_xmas_mats',
    eventId: 'christmas',
    title: '설원 성채 자재 상자',
    description: '철광·목재·석재 각 80개',
    costCurrency: 'bells',
    costAmount: 20,
    maxPurchases: 10,
    rewards: { iron: 80, wood: 80, stone: 80 },
    rarity: 'COMMON',
  },
  {
    id: 'shop_xmas_seals',
    eventId: 'christmas',
    title: '성탄 승급 인장',
    description: '장수 승급 인장 2개 + 금화 600',
    costCurrency: 'bells',
    costAmount: 45,
    maxPurchases: 4,
    rewards: { promotionSeals: 2, gold: 600 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_xmas_books',
    eventId: 'christmas',
    title: '성야의 명장비결',
    description: '명장비결 2권 + 병종교본 1권',
    costCurrency: 'bells',
    costAmount: 60,
    maxPurchases: 3,
    rewards: { masterBooks: 2, classManuals: 1 },
    rarity: 'LEGENDARY',
  },
  {
    id: 'shop_xmas_gold',
    eventId: 'christmas',
    title: '성탄 황금 주머니',
    description: '금화 1,000 (무제한 교환)',
    costCurrency: 'bells',
    costAmount: 15,
    maxPurchases: 0,
    rewards: { gold: 1000 },
    rarity: 'COMMON',
  },
  // New Year Shop
  {
    id: 'shop_ny_gold_big',
    eventId: 'newyear',
    title: '신년 세배 대금화함',
    description: '금화 2,200 (무제한 교환)',
    costCurrency: 'luckyBags',
    costAmount: 30,
    maxPurchases: 0,
    rewards: { gold: 2200 },
    rarity: 'RARE',
  },
  {
    id: 'shop_ny_stones',
    eventId: 'newyear',
    title: '복주머니 제련석 함',
    description: '제련석 6개',
    costCurrency: 'luckyBags',
    costAmount: 35,
    maxPurchases: 8,
    rewards: { refinementStones: 6 },
    rarity: 'RARE',
  },
  {
    id: 'shop_ny_tickets',
    eventId: 'newyear',
    title: '원단 영웅 등용권 묶음',
    description: '등용권 3장',
    costCurrency: 'luckyBags',
    costAmount: 45,
    maxPurchases: 5,
    rewards: { recruitTickets: 3 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_ny_frag',
    eventId: 'newyear',
    title: '신년 진형 파편 상자',
    description: '진형 파편 30개 + 군량 300',
    costCurrency: 'luckyBags',
    costAmount: 30,
    maxPurchases: 6,
    rewards: { formationFragments: 30, food: 300 },
    rarity: 'RARE',
  },
  {
    id: 'shop_ny_master',
    eventId: 'newyear',
    title: '황금 명장비결 세트',
    description: '명장비결 3권 + 승급 인장 2개',
    costCurrency: 'luckyBags',
    costAmount: 75,
    maxPurchases: 3,
    rewards: { masterBooks: 3, promotionSeals: 2 },
    rarity: 'LEGENDARY',
  },
  {
    id: 'shop_ny_manuals',
    eventId: 'newyear',
    title: '원단 병종교본 세트',
    description: '병종교본 2권',
    costCurrency: 'luckyBags',
    costAmount: 35,
    maxPurchases: 6,
    rewards: { classManuals: 2 },
    rarity: 'EPIC',
  },
  // Special Troop Shop
  {
    id: 'shop_tr_manual',
    eventId: 'special_troop',
    title: '정예 병종교본',
    description: '특수병종 해금·육성 핵심 병종교본 1권',
    costCurrency: 'drillMedals',
    costAmount: 20,
    maxPurchases: 12,
    rewards: { classManuals: 1 },
    rarity: 'RARE',
  },
  {
    id: 'shop_tr_tokens',
    eventId: 'special_troop',
    title: '연무 증표 보급',
    description: '연무장 전용 증표 45개',
    costCurrency: 'drillMedals',
    costAmount: 25,
    maxPurchases: 10,
    rewards: { trainingTokens: 45 },
    rarity: 'RARE',
  },
  {
    id: 'shop_tr_frags',
    eventId: 'special_troop',
    title: '정예 진형 파편',
    description: '진형 파편 35개',
    costCurrency: 'drillMedals',
    costAmount: 30,
    maxPurchases: 8,
    rewards: { formationFragments: 35 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_tr_stones',
    eventId: 'special_troop',
    title: '무구 제련석 상자',
    description: '제련석 5개 + 철광 80개',
    costCurrency: 'drillMedals',
    costAmount: 35,
    maxPurchases: 8,
    rewards: { refinementStones: 5, iron: 80 },
    rarity: 'EPIC',
  },
  {
    id: 'shop_tr_master',
    eventId: 'special_troop',
    title: '대사열 명장 보급함',
    description: '명장비결 2권 + 승급 인장 2개 + 금화 1,200',
    costCurrency: 'drillMedals',
    costAmount: 70,
    maxPurchases: 3,
    rewards: { masterBooks: 2, promotionSeals: 2, gold: 1200 },
    rarity: 'LEGENDARY',
  },
  {
    id: 'shop_tr_gold',
    eventId: 'special_troop',
    title: '사열 군자금',
    description: '금화 1,000 (무제한 교환)',
    costCurrency: 'drillMedals',
    costAmount: 15,
    maxPurchases: 0,
    rewards: { gold: 1000 },
    rarity: 'COMMON',
  },
];

export interface TroopMilestoneDef {
  count: number;
  title: string;
  rewards: SeasonalEventRewardBundle;
}

export const SPECIAL_TROOP_MILESTONES: TroopMilestoneDef[] = [
  { count: 1, title: '정예 1병종 해금', rewards: { drillMedals: 30, classManuals: 1, gold: 800 } },
  { count: 2, title: '정예 2병종 해금', rewards: { drillMedals: 45, refinementStones: 4, gold: 1200 } },
  { count: 4, title: '정예 4병종 해금', rewards: { drillMedals: 70, classManuals: 2, recruitTickets: 2 } },
  { count: 6, title: '정예 6병종 해금', rewards: { drillMedals: 100, promotionSeals: 3, masterBooks: 2 } },
  { count: 8, title: '정예 8병종 해금', rewards: { drillMedals: 150, masterBooks: 4, gold: 5000 } },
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
    rewards: { luckyBags: 65, gold: 2500, refinementStones: 6, recruitTickets: 2 },
    weight: 12,
  },
  {
    id: 'SANGGIL',
    label: '상길',
    hanja: '上吉',
    quote: '동풍이 순조롭게 붑니다. 영토와 재물이 크게 늘어날 해입니다.',
    color: '#FB923C',
    rewards: { luckyBags: 45, gold: 1500, refinementStones: 4 },
    weight: 22,
  },
  {
    id: 'JUNGGIL',
    label: '중길',
    hanja: '中吉',
    quote: '굳건한 진형 위에 승리가 쌓입니다. 꾸준한 정진이 큰 보상을 부릅니다.',
    color: '#34D399',
    rewards: { luckyBags: 35, gold: 1000, refinementStones: 2 },
    weight: 30,
  },
  {
    id: 'SOGIL',
    label: '소길',
    hanja: '小吉',
    quote: '작은 인연이 큰 복으로 돌아옵니다. 장수들을 아끼면 화답이 옵니다.',
    color: '#60A5FA',
    rewards: { luckyBags: 25, gold: 700, food: 250 },
    weight: 24,
  },
  {
    id: 'PYEONGGIL',
    label: '평길',
    hanja: '平吉',
    quote: '평온한 날이야말로 가장 귀한 복입니다. 내실을 다지기에 더없이 좋습니다.',
    color: '#D6D3D1',
    rewards: { luckyBags: 20, gold: 500, wood: 50, stone: 50 },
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
  { label: '성탄 대선물함', rarity: 'LEGENDARY', weight: 6, rewards: { masterBooks: 2, gold: 2500, refinementStones: 5 } },
  { label: '산타의 등용권 주머니', rarity: 'EPIC', weight: 14, rewards: { recruitTickets: 2, promotionSeals: 1 } },
  { label: '눈꽃 제련석 상자', rarity: 'RARE', weight: 24, rewards: { refinementStones: 3, gold: 500 } },
  { label: '성야 병종교본 선물', rarity: 'RARE', weight: 18, rewards: { classManuals: 1, gold: 400 } },
  { label: '따뜻한 성채 자재함', rarity: 'COMMON', weight: 20, rewards: { iron: 50, wood: 50, stone: 50 } },
  { label: '황금 종소리 주머니', rarity: 'COMMON', weight: 18, rewards: { gold: 750, food: 200 } },
];

export const SPECIAL_TROOP_DRAW_POOL: EventDrawEntry[] = [
  { label: '황실 대사열 특급 상자', rarity: 'LEGENDARY', weight: 6, rewards: { classManuals: 2, masterBooks: 2, gold: 2200 } },
  { label: '명장 병법 교본함', rarity: 'EPIC', weight: 14, rewards: { classManuals: 1, promotionSeals: 2 } },
  { label: '연무 증표 꾸러미', rarity: 'RARE', weight: 24, rewards: { trainingTokens: 35, gold: 450 } },
  { label: '정예 진형 파편함', rarity: 'RARE', weight: 20, rewards: { formationFragments: 25, refinementStones: 2 } },
  { label: '철갑 단조 자재', rarity: 'COMMON', weight: 18, rewards: { iron: 65, stone: 65 } },
  { label: '사열 보급 금화', rarity: 'COMMON', weight: 18, rewards: { gold: 800, refinementStones: 1 } },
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
      },
    },
  };
}

export function createInitialSeasonalEventsState(): SeasonalEventsState {
  return {
    welcomeClaimed: false,
    currencies: {
      bells: 0,
      luckyBags: 0,
      drillMedals: 0,
    },
    checkinsClaimed: {
      christmas: [],
      newyear: [],
      special_troop: [],
    },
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
  };
}

export function normalizeSeasonalEventsState(
  raw?: Partial<SeasonalEventsState> | null
): SeasonalEventsState {
  const base = createInitialSeasonalEventsState();
  if (!raw || typeof raw !== 'object') return base;
  return {
    welcomeClaimed: Boolean(raw.welcomeClaimed),
    currencies: {
      bells: Math.max(0, Math.floor(Number(raw.currencies?.bells) || 0)),
      luckyBags: Math.max(0, Math.floor(Number(raw.currencies?.luckyBags) || 0)),
      drillMedals: Math.max(0, Math.floor(Number(raw.currencies?.drillMedals) || 0)),
    },
    checkinsClaimed: {
      christmas: Array.isArray(raw.checkinsClaimed?.christmas)
        ? Array.from(new Set(raw.checkinsClaimed.christmas.filter((n) => n >= 1 && n <= 7)))
        : [],
      newyear: Array.isArray(raw.checkinsClaimed?.newyear)
        ? Array.from(new Set(raw.checkinsClaimed.newyear.filter((n) => n >= 1 && n <= 7)))
        : [],
      special_troop: Array.isArray(raw.checkinsClaimed?.special_troop)
        ? Array.from(new Set(raw.checkinsClaimed.special_troop.filter((n) => n >= 1 && n <= 7)))
        : [],
    },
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
    countClaimableForEvent(save, 'christmas') +
    countClaimableForEvent(save, 'newyear') +
    countClaimableForEvent(save, 'special_troop')
  );
}
