import {
  CitadelMilestoneDef,
  ElementType,
  ImperialEventDef,
  ImperialRankDef,
  MissionDef,
  MissionDifficulty,
  ProvinceDef,
  StrategyTechDef,
  TerrainType,
  TroopClassId,
  WorldBossDef,
  WorldBossMilestoneDef,
} from '../types/game';
import { ENEMY_TEMPLATES, TROOP_CLASSES } from './gameData';

export const MAX_WORLD_BOSS_ATTEMPTS_PER_DAY = 3;

export const STRATEGY_TECH_DEFS: StrategyTechDef[] = [
  // MILITARY BRANCH (4 Tiers)
  {
    id: 'tech_mil_hp',
    branch: 'MILITARY',
    tier: 1,
    title: '강군 양병',
    hanja: '强軍養兵',
    description: '삼군 병사들의 기초 체력과 군량을 확충해 전군 최대 생명력을 높입니다.',
    effectPerLevelLabel: '전군 최대 HP +5%',
    maxLevel: 3,
    fameCostBase: 40,
    goldCostBase: 220,
  },
  {
    id: 'tech_mil_atk',
    branch: 'MILITARY',
    tier: 2,
    title: '예봉 연마',
    hanja: '銳鋒硏磨',
    description: '무기와 전술 서책 연마로 물리 공격력과 책략 위력을 동시에 끌어올립니다.',
    effectPerLevelLabel: '전군 공격·책략 +4%',
    maxLevel: 3,
    fameCostBase: 65,
    goldCostBase: 360,
    prerequisiteId: 'tech_mil_hp',
  },
  {
    id: 'tech_mil_def',
    branch: 'MILITARY',
    tier: 3,
    title: '철벽 수성',
    hanja: '鐵壁守城',
    description: '중갑 편제와 진형 결속을 다져 전군 방어력을 견고히 합니다.',
    effectPerLevelLabel: '전군 방어력 +5%',
    maxLevel: 3,
    fameCostBase: 90,
    goldCostBase: 520,
    prerequisiteId: 'tech_mil_atk',
  },
  {
    id: 'tech_mil_sp',
    branch: 'MILITARY',
    tier: 4,
    title: '선제 필승',
    hanja: '先制必勝',
    description: '개전과 동시에 사기를 끌어올려 초기 기력과 치명타 확률을 강화합니다.',
    effectPerLevelLabel: '전투 시작 기력 +10 · 치명타 +3%',
    maxLevel: 3,
    fameCostBase: 130,
    goldCostBase: 760,
    prerequisiteId: 'tech_mil_def',
  },

  // GOVERNANCE BRANCH (4 Tiers)
  {
    id: 'tech_gov_farming',
    branch: 'GOVERNANCE',
    tier: 1,
    title: '둔전 개간',
    hanja: '屯田開墾',
    description: '군사와 백성이 함께 황무지를 일구어 매일 산출되는 성채 자재를 늘립니다.',
    effectPerLevelLabel: '일일 목재·철광·석재 +15%',
    maxLevel: 3,
    fameCostBase: 40,
    goldCostBase: 200,
  },
  {
    id: 'tech_gov_commerce',
    branch: 'GOVERNANCE',
    tier: 2,
    title: '상업 진흥',
    hanja: '商業振興',
    description: '관문 통행과 시장을 활성화해 세수 및 전장·소탕 은화 획득량을 늘립니다.',
    effectPerLevelLabel: '일일 세수 및 전투·소탕 은화 +10%',
    maxLevel: 3,
    fameCostBase: 65,
    goldCostBase: 340,
    prerequisiteId: 'tech_gov_farming',
  },
  {
    id: 'tech_gov_fame',
    branch: 'GOVERNANCE',
    tier: 3,
    title: '현인 예우',
    hanja: '賢人禮遇',
    description: '선비와 백성에게 덕정을 베풀어 전투·소탕 시 위명 획득량이 크게 상승합니다.',
    effectPerLevelLabel: '전투·소탕 위명 획득 +15%',
    maxLevel: 3,
    fameCostBase: 90,
    goldCostBase: 480,
    prerequisiteId: 'tech_gov_commerce',
  },
  {
    id: 'tech_gov_peace',
    branch: 'GOVERNANCE',
    tier: 4,
    title: '태평 성대',
    hanja: '太平盛世',
    description: '성내 치안·민심을 매일 안정시키고 일일 빠른 소탕 가능 횟수를 확장합니다.',
    effectPerLevelLabel: '매일 치안·민심 +2 · Lv.1/2당 일일 소탕 +1회 (최대 +2)',
    maxLevel: 3,
    fameCostBase: 120,
    goldCostBase: 700,
    prerequisiteId: 'tech_gov_fame',
  },

  // STRATAGEM BRANCH (4 Tiers)
  {
    id: 'tech_tac_mobility',
    branch: 'STRATAGEM',
    tier: 1,
    title: '신속 행군',
    hanja: '迅速行軍',
    description: '기동 진군과 회피 기동 훈련으로 적의 공격을 흘려보냅니다.',
    effectPerLevelLabel: '전군 회피 +4% (Lv.2 이상 시 이동력 +1)',
    maxLevel: 3,
    fameCostBase: 45,
    goldCostBase: 250,
  },
  {
    id: 'tech_tac_spoils',
    branch: 'STRATAGEM',
    tier: 2,
    title: '군수 약탈',
    hanja: '軍需略奪',
    description: '전장 수색조를 편성해 전리품 제련석과 드롭 효율을 끌어올립니다.',
    effectPerLevelLabel: '전리품·제련석 획득 보너스 +15%',
    maxLevel: 3,
    fameCostBase: 70,
    goldCostBase: 380,
    prerequisiteId: 'tech_tac_mobility',
  },
  {
    id: 'tech_tac_skill',
    branch: 'STRATAGEM',
    tier: 3,
    title: '병법 비전',
    hanja: '兵法秘傳',
    description: '모든 장수의 액티브 책략 및 무예 스킬 피해 위력을 극대화합니다.',
    effectPerLevelLabel: '전군 스킬 피해 위력 +8%',
    maxLevel: 3,
    fameCostBase: 100,
    goldCostBase: 580,
    prerequisiteId: 'tech_tac_spoils',
  },
  {
    id: 'tech_tac_hegemon',
    branch: 'STRATAGEM',
    tier: 4,
    title: '패왕의 위엄',
    hanja: '覇王之威',
    description: '천하를 호령하는 군주의 기백으로 모든 아군 장수의 핵심 능력을 끌어올립니다.',
    effectPerLevelLabel: '전군 무력·지력·통솔·민첩 +2',
    maxLevel: 3,
    fameCostBase: 145,
    goldCostBase: 860,
    prerequisiteId: 'tech_tac_skill',
  },
];

export const IMPERIAL_RANKS: ImperialRankDef[] = [
  { rank: 1, title: '의용군 교위', hanja: '義勇校尉', requiredProvinces: 0, dailyGoldBonus: 0, allStatsPct: 0 },
  { rank: 2, title: '군국 태수', hanja: '郡國太守', requiredProvinces: 2, dailyGoldBonus: 120, allStatsPct: 3 },
  { rank: 3, title: '일주 자사', hanja: '一州刺史', requiredProvinces: 4, dailyGoldBonus: 260, allStatsPct: 6 },
  { rank: 4, title: '사방 주목', hanja: '四方州牧', requiredProvinces: 6, dailyGoldBonus: 420, allStatsPct: 9 },
  { rank: 5, title: '진국 대장군', hanja: '鎭國大將軍', requiredProvinces: 8, dailyGoldBonus: 620, allStatsPct: 12 },
  { rank: 6, title: '한실 승상', hanja: '漢室丞相', requiredProvinces: 10, dailyGoldBonus: 880, allStatsPct: 16 },
  { rank: 7, title: '천하패왕', hanja: '天下覇王', requiredProvinces: 12, dailyGoldBonus: 1300, allStatsPct: 22 },
];

export const PROVINCE_DEFS: ProvinceDef[] = [
  {
    id: 'youzhou',
    name: '유주',
    hanja: '幽州',
    tier: 1,
    regionLabel: '북방 요충 · 계현',
    factionName: '황건 북방 잔당',
    governorBossId: 'en_zhangjiao',
    escortIds: ['en_huaxiong', 'en_yanliang'],
    difficulty: 1,
    recommendedLevel: 3,
    mapX: 66,
    mapY: 14,
    neighbors: ['jizhou'],
    weather: 'WIND',
    terrainFocus: 'PLAIN',
    enemyFormationId: 'CRANE',
    captureReward: { gold: 450, fame: 70, tickets: 1, seals: 2, lowBooks: 2 },
    dailyTributeLabel: '은화 +70 · 철광 +12 · 위명 +12',
    dailyTribute: { gold: 70, iron: 12, fame: 12 },
  },
  {
    id: 'jizhou',
    name: '기주',
    hanja: '冀州',
    tier: 1,
    regionLabel: '하북 평야 · 업성',
    factionName: '원소군 하북진',
    governorBossId: 'en_yuanshao',
    escortIds: ['en_yanliang', 'en_wenchou', 'en_gaoshun'],
    difficulty: 2,
    recommendedLevel: 5,
    mapX: 58,
    mapY: 28,
    neighbors: ['youzhou', 'qingzhou', 'yanzhou', 'sili'],
    weather: 'CLEAR',
    terrainFocus: 'PLAIN',
    enemyFormationId: 'ARROW',
    captureReward: { gold: 600, fame: 90, tickets: 1, seals: 3, horseSummon: 1 },
    dailyTributeLabel: '은화 +90 · 철광 +16 · 공훈인장 +1',
    dailyTribute: { gold: 90, iron: 16, seals: 1 },
  },
  {
    id: 'qingzhou',
    name: '청주',
    hanja: '靑州',
    tier: 1,
    regionLabel: '동해 연안 · 임치',
    factionName: '태사자 수비대',
    governorBossId: 'en_taishici',
    escortIds: ['en_ganning', 'en_huaxiong'],
    difficulty: 2,
    recommendedLevel: 6,
    mapX: 79,
    mapY: 32,
    neighbors: ['jizhou', 'xuzhou', 'yanzhou'],
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    enemyFormationId: 'FISH',
    captureReward: { gold: 650, fame: 100, stones: 4, midBooks: 1, giftWine: 2 },
    dailyTributeLabel: '은화 +85 · 목재 +18 · 위명 +15',
    dailyTribute: { gold: 85, wood: 18, fame: 15 },
  },
  {
    id: 'yanzhou',
    name: '연주',
    hanja: '兗州',
    tier: 1,
    regionLabel: '중원 북부 · 복양',
    factionName: '조조 선봉진',
    governorBossId: 'en_caoren',
    escortIds: ['en_xiahoudun', 'en_xuchu', 'en_guojia'],
    difficulty: 3,
    recommendedLevel: 8,
    mapX: 60,
    mapY: 44,
    neighbors: ['jizhou', 'qingzhou', 'xuzhou', 'yuzhou', 'sili'],
    weather: 'CLEAR',
    terrainFocus: 'FORTRESS',
    enemyFormationId: 'SQUARE',
    captureReward: { gold: 800, fame: 120, tickets: 1, seals: 3, midBooks: 2 },
    dailyTributeLabel: '은화 +110 · 철광 +18 · 명장비결 +15',
    dailyTribute: { gold: 110, iron: 18, masterBooks: 15 },
  },
  {
    id: 'xuzhou',
    name: '서주',
    hanja: '徐州',
    tier: 2,
    regionLabel: '회북 요새 · 하비',
    factionName: '함진영 최정예',
    governorBossId: 'en_gaoshun',
    escortIds: ['en_huaxiong', 'en_pangde', 'en_xuchu'],
    difficulty: 4,
    recommendedLevel: 10,
    mapX: 77,
    mapY: 49,
    neighbors: ['qingzhou', 'yanzhou', 'yuzhou', 'yangzhou'],
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    enemyFormationId: 'SQUARE',
    captureReward: { gold: 950, fame: 140, tickets: 2, stones: 5, classManuals: 2 },
    dailyTributeLabel: '은화 +125 · 목재 +20 · 석재 +15',
    dailyTribute: { gold: 125, wood: 20, stoneMat: 15 },
  },
  {
    id: 'yuzhou',
    name: '예주',
    hanja: '豫州',
    tier: 2,
    regionLabel: '중원 남부 · 허창',
    factionName: '허창 친위대',
    governorBossId: 'en_xuchu',
    escortIds: ['en_dianwei', 'en_caoren', 'en_guojia', 'en_xiahoudun'],
    difficulty: 5,
    recommendedLevel: 13,
    mapX: 58,
    mapY: 58,
    neighbors: ['yanzhou', 'xuzhou', 'sili', 'jingzhou', 'yangzhou'],
    weather: 'FOG',
    terrainFocus: 'PLAIN',
    enemyFormationId: 'CRESCENT',
    captureReward: { gold: 1200, fame: 170, tickets: 2, seals: 4, highBooks: 1, masterBooks: 60 },
    dailyTributeLabel: '은화 +145 · 명장비결 +25 · 위명 +20',
    dailyTribute: { gold: 145, masterBooks: 25, fame: 20 },
  },
  {
    id: 'sili',
    name: '사예(낙양)',
    hanja: '司隸',
    tier: 2,
    regionLabel: '황도 · 낙양·장안',
    factionName: '서량 철기군',
    governorBossId: 'en_pangde',
    escortIds: ['en_huaxiong', 'en_dianwei', 'en_guojia', 'en_gaoshun'],
    difficulty: 6,
    recommendedLevel: 16,
    mapX: 43,
    mapY: 42,
    neighbors: ['jizhou', 'yanzhou', 'yuzhou', 'yongzhou', 'jingzhou'],
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    enemyFormationId: 'ARROW',
    captureReward: { gold: 1500, fame: 220, tickets: 3, seals: 5, highBooks: 2, horseSummon: 1 },
    dailyTributeLabel: '은화 +180 · 공훈인장 +1 · 명장비결 +35',
    dailyTribute: { gold: 180, seals: 1, masterBooks: 35 },
  },
  {
    id: 'yongzhou',
    name: '옹주',
    hanja: '雍州',
    tier: 2,
    regionLabel: '서북 관중 · 기산',
    factionName: '북방 수성군',
    governorBossId: 'en_limu',
    escortIds: ['en_pangde', 'en_jiangwei', 'en_lianpo', 'en_huangzhong'],
    difficulty: 7,
    recommendedLevel: 19,
    mapX: 25,
    mapY: 36,
    neighbors: ['sili', 'yizhou'],
    weather: 'FOG',
    terrainFocus: 'MOUNTAIN',
    enemyFormationId: 'CRESCENT',
    captureReward: { gold: 1700, fame: 240, stones: 7, seals: 5, highBooks: 2, masterBooks: 80 },
    dailyTributeLabel: '은화 +160 · 석재 +28 · 철광 +22',
    dailyTribute: { gold: 160, stoneMat: 28, iron: 22 },
  },
  {
    id: 'jingzhou',
    name: '형주',
    hanja: '荊州',
    tier: 2,
    regionLabel: '장강 중류 · 양양·적벽',
    factionName: '형남·수군 연합',
    governorBossId: 'en_huangzhong',
    escortIds: ['en_pangtong', 'en_ganning', 'en_taishici', 'en_jiangwei'],
    difficulty: 6,
    recommendedLevel: 17,
    mapX: 52,
    mapY: 72,
    neighbors: ['sili', 'yuzhou', 'yangzhou', 'yizhou', 'jiaozhou'],
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    enemyFormationId: 'SNAKE',
    captureReward: { gold: 1550, fame: 210, tickets: 2, stones: 6, highBooks: 2, giftWine: 3 },
    dailyTributeLabel: '은화 +160 · 목재 +25 · 위명 +25',
    dailyTribute: { gold: 160, wood: 25, fame: 25 },
  },
  {
    id: 'yangzhou',
    name: '양주',
    hanja: '揚州',
    tier: 3,
    regionLabel: '강동 요충 · 건업',
    factionName: '강동 정예 수군',
    governorBossId: 'en_ganning',
    escortIds: ['en_taishici', 'en_sunwu', 'en_pangtong', 'en_huangzhong'],
    difficulty: 8,
    recommendedLevel: 22,
    mapX: 77,
    mapY: 68,
    neighbors: ['xuzhou', 'yuzhou', 'jingzhou', 'jiaozhou'],
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    enemyFormationId: 'PURSUIT',
    captureReward: { gold: 2100, fame: 280, tickets: 3, seals: 6, legendBooks: 1, masterBooks: 100 },
    dailyTributeLabel: '은화 +210 · 목재 +30 · 위명 +30',
    dailyTribute: { gold: 210, wood: 30, fame: 30 },
  },
  {
    id: 'yizhou',
    name: '익주',
    hanja: '益州',
    tier: 3,
    regionLabel: '천부지국 · 성도·남만',
    factionName: '서촉·남만 방어군',
    governorBossId: 'en_jiangwei',
    escortIds: ['en_menghuo', 'en_huangzhong', 'en_pangtong', 'en_baiqi'],
    difficulty: 9,
    recommendedLevel: 25,
    mapX: 25,
    mapY: 64,
    neighbors: ['yongzhou', 'jingzhou', 'jiaozhou'],
    weather: 'FOG',
    terrainFocus: 'MOUNTAIN',
    enemyFormationId: 'ANHANG',
    captureReward: { gold: 2500, fame: 340, tickets: 3, seals: 7, legendBooks: 1, horseSummon: 1 },
    dailyTributeLabel: '은화 +230 · 석재 +32 · 명장비결 +45',
    dailyTribute: { gold: 230, stoneMat: 32, masterBooks: 45 },
  },
  {
    id: 'jiaozhou',
    name: '교주',
    hanja: '交州',
    tier: 3,
    regionLabel: '남방 최전선 · 번우',
    factionName: '패왕 최후 군단',
    governorBossId: 'en_xiangyu',
    escortIds: ['en_hanxin', 'en_baiqi', 'en_sunwu', 'en_huoqubing', 'en_menghuo'],
    difficulty: 10,
    recommendedLevel: 28,
    mapX: 56,
    mapY: 88,
    neighbors: ['yizhou', 'jingzhou', 'yangzhou'],
    weather: 'WIND',
    terrainFocus: 'FOREST',
    enemyFormationId: 'ARROW',
    captureReward: { gold: 3600, fame: 500, tickets: 5, seals: 10, legendBooks: 2, masterBooks: 200 },
    dailyTributeLabel: '은화 +300 · 공훈인장 +2 · 명장비결 +60',
    dailyTribute: { gold: 300, seals: 2, masterBooks: 60 },
  },
];

export const WORLD_BOSS_DEFS: WorldBossDef[] = [
  {
    id: 'wb_xiangyu',
    name: '서초패왕 항우',
    title: '역발산기개세 패왕 군단',
    bossTemplateId: 'en_xiangyu',
    escortIds: ['en_baiqi', 'en_hanxin', 'en_huoqubing', 'en_pangde'],
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    enemyFormationId: 'ARROW',
    description: '전설 속 초패왕 항우가 팽성의 정예 기병과 고대 무신을 이끌고 진격합니다.',
    loreQuote: '힘은 산을 뽑고 기개는 세상을 덮으리라!',
  },
  {
    id: 'wb_zhangjiao',
    name: '천공장군 장각',
    title: '태평도 창천 강림',
    bossTemplateId: 'en_zhangjiao',
    escortIds: ['en_guojia', 'en_pangtong', 'en_huaxiong', 'en_gaoshun'],
    weather: 'FOG',
    terrainFocus: 'FOREST',
    enemyFormationId: 'ANHANG',
    description: '황천의 뇌화와 오행 책략을 다루는 장각의 대현량사 친위 군단입니다.',
    loreQuote: '창천은 이미 다하였으니, 황천이 마땅히 서리라!',
  },
  {
    id: 'wb_xuchu_wei',
    name: '호치 허저 · 위왕 친위대',
    title: '허창 정예 근위 총집결',
    bossTemplateId: 'en_xuchu',
    escortIds: ['en_dianwei', 'en_caoren', 'en_xiahoudun', 'en_guojia'],
    weather: 'CLEAR',
    terrainFocus: 'FORTRESS',
    enemyFormationId: 'SQUARE',
    description: '전위와 조인, 하후돈이 곽가의 계략 아래 철벽 방진을 구축한 최강 근위대입니다.',
    loreQuote: '감히 허창 어가를 넘보는 자, 한 걸음도 물러서지 않겠다!',
  },
  {
    id: 'wb_hanxin',
    name: '국사무쌍 한신',
    title: '다다익선 대군 배수진',
    bossTemplateId: 'en_hanxin',
    escortIds: ['en_sunwu', 'en_limu', 'en_lianpo', 'en_huoqubing'],
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    enemyFormationId: 'PURSUIT',
    description: '병성 손무와 천리 기병 곽거병이 합류한 역대 병법가들의 총력 포진입니다.',
    loreQuote: '죽을 땅에 들어선 뒤에야 비로소 살아날 길이 열린다!',
  },
];

export const WORLD_BOSS_MILESTONES: WorldBossMilestoneDef[] = [
  {
    id: 'wb_ms_1',
    pointsRequired: 120,
    label: '선봉 타격상',
    reward: { gold: 400, stones: 3, seals: 2 },
  },
  {
    id: 'wb_ms_2',
    pointsRequired: 350,
    label: '정예 토벌상',
    reward: { gold: 750, tickets: 1, midBooks: 2 },
  },
  {
    id: 'wb_ms_3',
    pointsRequired: 700,
    label: '패왕 대적상',
    reward: { gold: 1200, tickets: 2, seals: 4, highBooks: 1 },
  },
  {
    id: 'wb_ms_4',
    pointsRequired: 1200,
    label: '천하 무위상',
    reward: { gold: 1800, seals: 6, masterBooks: 150, horseSummon: 1 },
  },
  {
    id: 'wb_ms_5',
    pointsRequired: 2000,
    label: '무쌍 패왕 정복상',
    reward: { gold: 3000, tickets: 3, seals: 8, legendBooks: 2, masterBooks: 250 },
  },
];

export const IMPERIAL_EVENT_DEFS: ImperialEventDef[] = [
  {
    id: 'evt_refugees',
    title: '성문 앞 유랑 민초의 청원',
    categoryLabel: '내정 · 민심',
    description: '전란을 피해 성채 밖으로 피난민 행렬이 당도했습니다. 어떻게 조치하시겠습니까?',
    optionA: {
      label: '관창을 열어 수용 (은화 -120)',
      summary: '민심 +10 · 위명 +40 · 병종교본 +1',
      costGold: 120,
      reward: { fame: 40, classManuals: 1 },
      supportDelta: 10,
    },
    optionB: {
      label: '질서 정돈 및 병참 노역 징발',
      summary: '치안 +8 · 목재 +35 · 석재 +30',
      reward: { wood: 35, stoneMat: 30 },
      orderDelta: 8,
    },
  },
  {
    id: 'evt_western_caravan',
    title: '서역 대상의 진귀한 보물',
    categoryLabel: '상업 · 군수',
    description: '비단길을 건너온 대상이 병서와 제련석을 내놓았습니다.',
    optionA: {
      label: '자금을 들여 매입 (은화 -220)',
      summary: '제련석 +4 · 중급병서 +1 · 명장비결 +40',
      costGold: 220,
      reward: { stones: 4, midBooks: 1, masterBooks: 40 },
    },
    optionB: {
      label: '관문을 열어 통행세 징수',
      summary: '은화 +260 · 치안 +3',
      reward: { gold: 260 },
      orderDelta: 3,
    },
  },
  {
    id: 'evt_warhorse_rumor',
    title: '변방 준마 무리 출현',
    categoryLabel: '군비 · 마정',
    description: '서량 초원 지대에서 혈통 좋은 명마 무리가 목격되었다는 첩보가 들어왔습니다.',
    optionA: {
      label: '포획대 파견 (은화 -240)',
      summary: '명마소환패 +1 · 사료 +3 · 위명 +25',
      costGold: 240,
      reward: { horseSummon: 1, horseFeed: 3, fame: 25 },
    },
    optionB: {
      label: '정보를 판매해 군자금 확보',
      summary: '은화 +220 · 공훈인장 +1',
      reward: { gold: 220, seals: 1 },
    },
  },
  {
    id: 'evt_defector',
    title: '적진 밀사의 내응 제의',
    categoryLabel: '첩보 · 군사',
    description: '적군의 보급 대장이 밤을 틈타 귀순 의사를 타진해 왔습니다.',
    optionA: {
      label: '후한 상금으로 포섭 (은화 -180)',
      summary: '등용패 +1 · 위명 +50 · 공훈인장 +2',
      costGold: 180,
      reward: { tickets: 1, fame: 50, seals: 2 },
    },
    optionB: {
      label: '위장 귀순 경계 후 기율 엄단',
      summary: '치안 +10 · 철광 +45 · 공훈인장 +1',
      reward: { iron: 45, seals: 1 },
      orderDelta: 10,
    },
  },
  {
    id: 'evt_hermit_scholar',
    title: '산중 은사의 병법 강론',
    categoryLabel: '학문 · 인재',
    description: '명성이 높은 은거 선비가 성채 장수들의 무예와 병법을 시험하고자 찾아왔습니다.',
    optionA: {
      label: '전군 연무 대회 개최 (은화 -150)',
      summary: '명장비결 +90 · 병서 잔편 +6 · 위명 +35',
      costGold: 150,
      reward: { masterBooks: 90, fragments: 6, fame: 35 },
    },
    optionB: {
      label: '두강주 연회로 예우',
      summary: '두강주 +2 · 민심 +6 · 위명 +25',
      reward: { giftWine: 2, fame: 25 },
      supportDelta: 6,
    },
  },
  {
    id: 'evt_rich_harvest',
    title: '성내 풍년과 군량 잉여',
    categoryLabel: '내정 · 경제',
    description: '올가을 기상이 순조로워 성채 일대에 넉넉한 수확이 거두어졌습니다.',
    optionA: {
      label: '백성에게 감세하고 성대히 베품',
      summary: '민심 +12 · 위명 +45 · 등용패 +1',
      reward: { fame: 45, tickets: 1 },
      supportDelta: 12,
    },
    optionB: {
      label: '국고에 비축해 군비 확충',
      summary: '은화 +380 · 목재 +30 · 철광 +25',
      reward: { gold: 380, wood: 30, iron: 25 },
    },
  },
  {
    id: 'evt_blacksmith_master',
    title: '명장 야철공의 성채 방문',
    categoryLabel: '공방 · 단조',
    description: '강동의 명장 대장장이가 성채를 지나며 제련 비법을 전수하겠다고 합니다.',
    optionA: {
      label: '대장간 가동 지원 (은화 -160)',
      summary: '제련석 +5 · 철광 +40 · 석재 +35',
      costGold: 160,
      reward: { stones: 5, iron: 40, stoneMat: 35 },
    },
    optionB: {
      label: '장비 수리 의뢰 및 보답',
      summary: '공훈인장 +2 · 명장비결 +45',
      reward: { seals: 2, masterBooks: 45 },
    },
  },
  {
    id: 'evt_bandit_raid',
    title: '산적 무리의 보급로 출몰',
    categoryLabel: '치안 · 토벌',
    description: '성채 외곽 산적들이 상단을 위협하고 있습니다.',
    optionA: {
      label: '기병대 토벌 출격',
      summary: '치안 +12 · 은화 +240 · 초급병서 +2',
      reward: { gold: 240, lowBooks: 2 },
      orderDelta: 12,
    },
    optionB: {
      label: '귀순 권유 및 정예 편입',
      summary: '민심 +6 · 병종교본 +2 · 위명 +30',
      reward: { classManuals: 2, fame: 30 },
      supportDelta: 6,
    },
  },
];

export function buildProvinceSiegeMission(provinceId: string): MissionDef {
  const prov = PROVINCE_DEFS.find((p) => p.id === provinceId) ?? PROVINCE_DEFS[0];
  const bossTpl = ENEMY_TEMPLATES[prov.governorBossId] ?? Object.values(ENEMY_TEMPLATES)[0];

  const tiles: TerrainType[][] = Array.from({ length: 5 }, (_, y) =>
    Array.from({ length: 8 }, (_, x) => {
      if (x <= 1) return y === 1 || y === 3 ? 'PLAIN' : 'FOREST';
      if (x >= 5 && (y === 1 || y === 3)) return 'FORTRESS';
      if (prov.terrainFocus === 'RIVER' && x === 3 && y >= 1 && y <= 3) return 'RIVER';
      if (prov.terrainFocus === 'MOUNTAIN' && (x === 4 || x === 5) && (y === 0 || y === 4)) return 'MOUNTAIN';
      if (prov.terrainFocus === 'FOREST' && (x + y) % 3 === 0) return 'FOREST';
      return 'PLAIN';
    })
  );

  const coords = [
    { x: 6, y: 2 },
    { x: 6, y: 1 },
    { x: 6, y: 3 },
    { x: 7, y: 2 },
    { x: 7, y: 0 },
    { x: 7, y: 4 },
  ];
  const elements: ElementType[] = ['FIRE', 'WATER', 'WOOD', 'METAL', 'EARTH'];
  const enemyIds = [prov.governorBossId, ...prov.escortIds].slice(0, 6);

  const enemies = enemyIds.map((tid, idx) => {
    const tpl = ENEMY_TEMPLATES[tid] ?? bossTpl;
    const isBoss = idx === 0;
    const coord = coords[idx] ?? { x: 6, y: idx % 5 };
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

    return {
      enemyTemplateId: tpl.id,
      name: tpl.name,
      title: tpl.title,
      era: tpl.era,
      troopClass: cls,
      roleTag,
      element: isBoss ? tpl.element : elements[(idx + prov.difficulty) % elements.length],
      level: prov.recommendedLevel + (isBoss ? 2 : 0),
      isBoss,
      equippedSkillIds: [...tpl.equippedSkillIds].slice(0, 5),
      skillGradeLevel: Math.min(8, Math.max(1, Math.ceil(prov.difficulty * 0.8))),
      x: coord.x,
      y: coord.y,
    };
  });

  return {
    id: `province_siege_${prov.id}`,
    title: `${prov.name}(${prov.hanja}) 공성전`,
    region: prov.regionLabel,
    category: 'PEOPLES_REBELLION',
    type: 'SIEGE',
    difficulty: prov.difficulty,
    recommendedLevel: prov.recommendedLevel,
    weather: prov.weather,
    terrainFocus: prov.terrainFocus,
    provinceId: prov.id,
    enemyFormationId: prov.enemyFormationId,
    tacticalDoctrine: `${prov.factionName} · 영지 쟁탈전`,
    tacticalDoctrineDesc: `${prov.name}를 점령하면 매일 ${prov.dailyTributeLabel} 조공이 자동 입금됩니다.`,
    bonusDropHint: `첫 점령 특전 · ${prov.dailyTributeLabel}`,
    description: `${prov.regionLabel}을 장악한 ${prov.factionName} 총수 ${bossTpl.name}을 격파하고 ${prov.name}를 아군 영토로 복속시키세요.`,
    rewardsPreview: {
      gold: 300 + prov.difficulty * 120,
      fame: 45 + prov.difficulty * 15,
      stones: 2 + Math.floor(prov.difficulty / 2),
      wood: 25 + prov.difficulty * 8,
      iron: 25 + prov.difficulty * 8,
      stoneMat: 25 + prov.difficulty * 8,
      exp: 0,
      lootTier: prov.difficulty >= 8 ? 'LEGENDARY' : prov.difficulty >= 5 ? 'EPIC' : prov.difficulty >= 3 ? 'RARE' : 'COMMON',
    },
    enemies,
    tiles,
  };
}

export function buildWorldBossMission(bossId: string, tier: 1 | 2 | 3): MissionDef {
  const boss = WORLD_BOSS_DEFS.find((b) => b.id === bossId) ?? WORLD_BOSS_DEFS[0];
  const bossTpl = ENEMY_TEMPLATES[boss.bossTemplateId] ?? Object.values(ENEMY_TEMPLATES)[0];
  const diffMap: Record<1 | 2 | 3, MissionDifficulty> = { 1: 4, 2: 7, 3: 10 };
  const lvMap: Record<1 | 2 | 3, number> = { 1: 10, 2: 20, 3: 30 };
  const tierLabel = tier === 1 ? '정예 토벌' : tier === 2 ? '패왕 토벌' : '무신 극한';
  const difficulty = diffMap[tier];
  const recLevel = lvMap[tier];

  const tiles: TerrainType[][] = Array.from({ length: 5 }, (_, y) =>
    Array.from({ length: 8 }, (_, x) => {
      if (x <= 1) return 'PLAIN';
      if (boss.terrainFocus === 'FORTRESS' && x >= 6 && (y === 1 || y === 3)) return 'FORTRESS';
      if (boss.terrainFocus === 'RIVER' && x === 3 && y >= 1 && y <= 3) return 'RIVER';
      if (boss.terrainFocus === 'FOREST' && (x + y) % 3 === 0) return 'FOREST';
      return 'PLAIN';
    })
  );

  const coords = [
    { x: 6, y: 2 },
    { x: 6, y: 1 },
    { x: 6, y: 3 },
    { x: 7, y: 1 },
    { x: 7, y: 3 },
  ];
  const enemyIds = [boss.bossTemplateId, ...boss.escortIds].slice(0, 5);
  const enemies = enemyIds.map((tid, idx) => {
    const tpl = ENEMY_TEMPLATES[tid] ?? bossTpl;
    const isBoss = idx === 0;
    const coord = coords[idx] ?? { x: 7, y: idx % 5 };
    const cls: TroopClassId = tpl.defaultClass;
    return {
      enemyTemplateId: tpl.id,
      name: tpl.name,
      title: tpl.title,
      era: tpl.era,
      troopClass: cls,
      roleTag: (isBoss ? '총수' : '선봉') as '총수' | '선봉',
      element: tpl.element,
      level: recLevel + (isBoss ? 3 : 0),
      isBoss,
      equippedSkillIds: Array.from(new Set([...tpl.equippedSkillIds, 'tac_iron_aegis'])).slice(0, 6),
      skillGradeLevel: tier === 3 ? 9 : tier === 2 ? 6 : 4,
      x: coord.x,
      y: coord.y,
    };
  });

  return {
    id: `raid_boss_${boss.id}_t${tier}`,
    title: `[패왕 토벌] ${boss.name} · ${tierLabel}`,
    region: boss.title,
    category: 'HERO_PATH',
    type: 'SIEGE',
    difficulty,
    recommendedLevel: recLevel,
    weather: boss.weather,
    terrainFocus: boss.terrainFocus,
    raidBossId: boss.id,
    enemyFormationId: boss.enemyFormationId,
    tacticalDoctrine: `${boss.title} (${tierLabel})`,
    tacticalDoctrineDesc: '패왕 토벌전은 승패와 무관하게 토벌 전공 점수를 획득해 누적 마일스톤 보상을 열 수 있습니다.',
    bonusDropHint: `토벌 점수 획득 · 누적 마일스톤 보상`,
    description: boss.description,
    rewardsPreview: {
      gold: 400 + tier * 350,
      fame: 60 + tier * 50,
      stones: 2 + tier * 2,
      wood: 30 * tier,
      iron: 30 * tier,
      stoneMat: 30 * tier,
      exp: 0,
      lootTier: tier === 3 ? 'LEGENDARY' : tier === 2 ? 'EPIC' : 'RARE',
    },
    enemies,
    tiles,
  };
}

export const CITADEL_MILESTONES: CitadelMilestoneDef[] = [
  {
    id: 'cm_lv10',
    title: '성곽 요새화 기틀',
    description: '성채 13개 시설 총합 레벨 Lv.10 달성',
    metric: 'TOTAL_LEVEL',
    target: 10,
    reward: { gold: 450, wood: 45, iron: 45, stoneMat: 45, tickets: 1 },
  },
  {
    id: 'cm_officers4',
    title: '백관 분담 정무',
    description: '성채 시설 관원 4명 이상 동시 배속',
    metric: 'ASSIGNED_OFFICERS',
    target: 4,
    reward: { gold: 500, fame: 40, stones: 3, lowBooks: 2 },
  },
  {
    id: 'cm_adj3',
    title: '문명 구획 연계망',
    description: '성채 문명 인접 시너지 3개 이상 동시 활성화',
    metric: 'ACTIVE_SYNERGY',
    target: 3,
    reward: { gold: 700, seals: 3, classManuals: 2, horseSummon: 1 },
  },
  {
    id: 'cm_lv25',
    title: '중원 거점 웅성',
    description: '성채 13개 시설 총합 레벨 Lv.25 달성',
    metric: 'TOTAL_LEVEL',
    target: 25,
    reward: { gold: 950, wood: 80, iron: 80, stoneMat: 80, masterBooks: 60, tickets: 2 },
  },
  {
    id: 'cm_wall2500',
    title: '철옹성 성방 축성',
    description: '성채 총 성방력 2,500 이상 달성',
    metric: 'WALL_DEFENSE',
    target: 2500,
    reward: { gold: 1200, stones: 6, seals: 4, midBooks: 2 },
  },
  {
    id: 'cm_lv45',
    title: '패업 왕도 완성',
    description: '성채 13개 시설 총합 레벨 Lv.45 달성',
    metric: 'TOTAL_LEVEL',
    target: 45,
    reward: { gold: 2000, fame: 150, masterBooks: 150, tickets: 3, legendBooks: 1 },
  },
];

export function buildCitadelDefenseMission(day: number, castleTotalLv: number): MissionDef {
  const recLevel = Math.max(4, Math.min(35, 3 + Math.floor(day * 1.1) + Math.floor(castleTotalLv / 6)));
  const difficulty = Math.max(2, Math.min(9, Math.ceil(recLevel / 4))) as MissionDifficulty;

  // Ally side (x <= 1) stands on fortified Citadel ramparts
  const tiles: TerrainType[][] = Array.from({ length: 5 }, (_, y) =>
    Array.from({ length: 8 }, (_, x) => {
      if (x <= 1) return 'FORTRESS';
      if (x === 3 && (y === 1 || y === 3)) return 'RIVER';
      if (x === 4 && (y === 0 || y === 4)) return 'FOREST';
      return 'PLAIN';
    })
  );

  const raidPool = ['en_huaxiong', 'en_yanliang', 'en_wenchou', 'en_gaoshun', 'en_xuchu', 'en_pangde', 'en_dianwei'];
  const bossIdx = Math.max(0, day - 1) % raidPool.length;
  const enemyIds = [
    raidPool[bossIdx],
    raidPool[(bossIdx + 1) % raidPool.length],
    raidPool[(bossIdx + 2) % raidPool.length],
    raidPool[(bossIdx + 3) % raidPool.length],
    raidPool[(bossIdx + 4) % raidPool.length],
  ];

  const coords = [
    { x: 6, y: 2 },
    { x: 5, y: 1 },
    { x: 5, y: 3 },
    { x: 7, y: 1 },
    { x: 7, y: 3 },
  ];

  const enemies = enemyIds.map((tid, idx) => {
    const fallback = Object.values(ENEMY_TEMPLATES)[0];
    const tpl = ENEMY_TEMPLATES[tid] ?? fallback;
    const isBoss = idx === 0;
    const coord = coords[idx] ?? { x: 6, y: idx % 5 };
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

    return {
      enemyTemplateId: tpl.id,
      name: tpl.name,
      title: tpl.title,
      era: tpl.era,
      troopClass: cls,
      roleTag,
      element: tpl.element,
      level: recLevel + (isBoss ? 2 : 0),
      isBoss,
      equippedSkillIds: [...tpl.equippedSkillIds].slice(0, 5),
      skillGradeLevel: Math.min(7, Math.max(1, Math.ceil(difficulty * 0.75))),
      x: coord.x,
      y: coord.y,
    };
  });

  const bossName = enemies[0]?.name ?? '적장';

  return {
    id: `citadel_defense_d${day}`,
    title: `[성채 방어전] ${bossName} 약탈대 격퇴`,
    region: '주공 성채 외곽',
    category: 'PEOPLES_REBELLION',
    type: 'SIEGE',
    difficulty,
    recommendedLevel: recLevel,
    weather: day % 3 === 0 ? 'RAIN' : day % 3 === 1 ? 'CLEAR' : 'WIND',
    terrainFocus: 'FORTRESS',
    isCitadelDefense: true,
    enemyFormationId: 'ARROW',
    tacticalDoctrine: '아군 성벽 방어전 · 치안/민심 사수',
    tacticalDoctrineDesc: '아군 시작 진영이 모두 [요새] 지형으로 배치되어 방어·회피·지형 회복 혜택을 받습니다.',
    bonusDropHint: '승리 시 치안 +6 · 민심 +4 · 성채 자재 대량 확보',
    description: `성채 보급로를 노리고 침공한 ${bossName}의 기습 부대를 요새 성벽에서 요격하고 백성과 군량을 지켜내세요.`,
    rewardsPreview: {
      gold: 360 + difficulty * 90,
      fame: 45 + difficulty * 12,
      stones: 2 + Math.floor(difficulty / 3),
      wood: 35 + difficulty * 8,
      iron: 35 + difficulty * 8,
      stoneMat: 35 + difficulty * 8,
      exp: 0,
      lootTier: difficulty >= 7 ? 'EPIC' : difficulty >= 4 ? 'RARE' : 'COMMON',
    },
    enemies,
    tiles,
  };
}

export const CITADEL_READINESS_STANCES: import('../types/game').CitadelReadinessStanceDef[] = [
  {
    id: 'NORMAL_GARRISON',
    name: '상비 수성 태세',
    hanja: '常備守成',
    subtitle: '백성과 군량이 안정된 평시 균형 군령',
    effectLabel: '전 아군 방어 +6% · 병력 +6% · 일일 치안/민심 +1',
    tradeoffLabel: '특수 소모 없음 (안정 운용)',
    atkPct: 0,
    magPct: 0,
    defPct: 6,
    hpPct: 6,
    critBonus: 0,
    moveBonus: 0,
    startSp: 4,
    dmgTakenReductionPct: 0,
    dailyOrderDelta: 1,
    dailySupportDelta: 1,
    dailyGoldCost: 0,
  },
  {
    id: 'FORCED_MARCH',
    name: '속전 강행군',
    hanja: '速戰强行',
    subtitle: '선제 기동으로 적의 허를 찌르는 기습 편제',
    effectLabel: '전 아군 이동력 +1 · 개전 SP +18 · 치명 +6%',
    tradeoffLabel: '방어 -6% · 하루 결산 시 치안 -2',
    atkPct: 4,
    magPct: 4,
    defPct: -6,
    hpPct: 0,
    critBonus: 6,
    moveBonus: 1,
    startSp: 18,
    dmgTakenReductionPct: 0,
    dailyOrderDelta: -2,
    dailySupportDelta: 0,
    dailyGoldCost: 0,
  },
  {
    id: 'TOTAL_MOBILIZATION',
    name: '총동원 전시령',
    hanja: '總動員令',
    subtitle: '전 군비를 총투입해 결전을 도모하는 전시 동원',
    effectLabel: '전 아군 공격 +12% · 책략 +12% · 개전 SP +10',
    tradeoffLabel: '하루 결산 시 은화 80 소모 · 민심 -3',
    atkPct: 12,
    magPct: 12,
    defPct: 0,
    hpPct: 4,
    critBonus: 4,
    moveBonus: 0,
    startSp: 10,
    dmgTakenReductionPct: 0,
    dailyOrderDelta: 0,
    dailySupportDelta: -3,
    dailyGoldCost: 80,
  },
  {
    id: 'IRON_PHALANX',
    name: '견벽청야 수비진',
    hanja: '堅壁淸野',
    subtitle: '성루와 보급선을 닫아걸고 적을 소모시키는 철벽 진령',
    effectLabel: '전 아군 방어 +16% · 피격 경감 8% · 개전 2턴 [방어 상승]',
    tradeoffLabel: '전 아군 공격·책략 -4%',
    atkPct: -4,
    magPct: -4,
    defPct: 16,
    hpPct: 10,
    critBonus: 0,
    moveBonus: 0,
    startSp: 0,
    dmgTakenReductionPct: 8,
    dailyOrderDelta: 2,
    dailySupportDelta: -1,
    dailyGoldCost: 0,
  },
];

export const CITADEL_STRATAGEM_OPS: import('../types/game').CitadelStratagemOpDef[] = [
  {
    id: 'DISCORD_SCHEME',
    name: '이간계 공작',
    hanja: '離間計',
    subtitle: '적장 간 내분을 조장해 적 전열을 붕괴시키는 첩보전',
    goldCost: 140,
    effectDesc: '다음 전투 개전 시 모든 적에게 2턴 [사기 저하] 부여 + 적 공/방 -10%',
    strategistScalingDesc: '군사 지력·병법연구원 Lv에 따라 적 약화율 최대 -18%까지 강화',
  },
  {
    id: 'FIRE_AMBUSH',
    name: '화공 매복',
    hanja: '火攻埋伏',
    subtitle: '적 진군 협곡에 섶과 유황을 매복해 기습 점화',
    goldCost: 160,
    woodCost: 20,
    effectDesc: '다음 전투 개전 시 모든 적 최대 병력 12% 피해 + 2턴 [화상] 부여',
    strategistScalingDesc: '군사 지력·병법연구원 Lv에 따라 개전 화공 피해 최대 20%까지 상승',
  },
  {
    id: 'SUPPLY_RAID',
    name: '병량 기습 · 오소작전',
    hanja: '兵糧奇襲',
    subtitle: '적 보급창을 기습 소각해 군량을 탈취하고 사기를 꺾음',
    goldCost: 170,
    ironCost: 15,
    effectDesc: '다음 전투 개전 시 적 SP -25·공격 -12%, 전투 승리 전리품(은화·자재) +20%',
    strategistScalingDesc: '군사 지력·병법연구원 Lv에 따라 전리품 보너스 최대 +32%까지 증가',
  },
  {
    id: 'COUNTER_INTEL',
    name: '십면매복 · 철통방첩',
    hanja: '十面埋伏',
    subtitle: '허실 전술로 아군을 엄폐하고 성내 치안을 장악',
    goldCost: 150,
    effectDesc: '즉시 치안 +6, 다음 전투 개전 시 전 아군 2턴 [보호막]·[공격 상승] 부여',
    strategistScalingDesc: '군사 지력·병법연구원 Lv에 따라 아군 개전 SP +10~+20 추가 확보',
  },
];

export const CITADEL_DIPLOMACY_ACTIONS: import('../types/game').CitadelDiplomacyActionDef[] = [
  {
    id: 'ALLIANCE_TRIBUTE',
    name: '이호경식 외교 사절',
    hanja: '二虎競食',
    subtitle: '인접 제후 간 견제를 유도하고 우호 조공을 교환',
    goldCost: 150,
    rewardSummary: '명성 +14 · 등용패 +1 · 공훈인장 +1 · 민심 +4',
  },
  {
    id: 'RECRUIT_DEFECTORS',
    name: '투항 권유 · 귀순 공작',
    hanja: '招降納叛',
    subtitle: '적 진영의 정예 병사를 회유해 편제를 확충',
    goldCost: 180,
    woodCost: 20,
    rewardSummary: '병종교본 +2 · 제련석 +3 · 치안 +4 · 명성 +8',
  },
  {
    id: 'IMPERIAL_CHARTER',
    name: '천자 알현 · 협천자령',
    hanja: '挾天子令',
    subtitle: '황실 칙서를 봉대해 대의명분과 군심을 결집',
    goldCost: 220,
    rewardSummary: '명성 +20 · 명장비결 +150 · 동일진영인장 +1 · 민심 +6',
  },
];

