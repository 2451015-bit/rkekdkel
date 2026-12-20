export type WorldRegionStatus = 'UNDISCOVERED' | 'SURVEYED' | 'CHARTED';

export interface WorldTravelRegionDef {
  id: string;
  name: string;
  province: string;
  x: number; // percentage 0..100 on map canvas
  y: number; // percentage 0..100 on map canvas
  difficulty: '입문' | '보통' | '험난' | '절경';
  landmark: string;
  specialty: string;
  connectedTo: string[];
  description: string;
  completionReward: string;
  implemented: false;
}

export interface RivalAiCaravanDef {
  id: string;
  name: string;
  leader: string;
  factionStyle: '적극 확장형 AI' | '저가 매집형 AI' | '희귀 독점형 AI' | '방어 호위형 AI';
  homeCity: string;
  targetRoute: string;
  wealthIndex: number;
  fleetPower: number;
  reputation: number;
  strategyNote: string;
  nextPlannedAction: string;
  implemented: false;
}

export interface CaravanMarketTrendDef {
  id: string;
  commodity: string;
  region: string;
  priceIndex: number; // 100 = baseline
  direction: 'UP' | 'DOWN' | 'FLAT';
  note: string;
}

export const WORLD_TRAVEL_REGIONS: WorldTravelRegionDef[] = [
  {
    id: 'region_luoyang',
    name: '낙양 · 중원고도',
    province: '사예주',
    x: 52,
    y: 44,
    difficulty: '입문',
    landmark: '북망산 · 백마사',
    specialty: '고서 필사본 · 청동 인장',
    connectedTo: ['region_changan', 'region_xuchang', 'region_yecheng'],
    description: '천하의 중심 고도. 사방으로 뻗는 관도를 측량하면 중원 지도의 기준점이 열립니다.',
    completionReward: '중원 측량도 조각 · 명성 +40',
    implemented: false,
  },
  {
    id: 'region_changan',
    name: '장안 · 관중천험',
    province: '옹주',
    x: 34,
    y: 44,
    difficulty: '보통',
    landmark: '미앙궁 유적 · 함곡관',
    specialty: '비단 · 서역 향신료',
    connectedTo: ['region_luoyang', 'region_liangzhou', 'region_chengdu'],
    description: '서역으로 통하는 관중의 요충. 함곡관과 위수 지형을 기록해 서부 지도를 확장합니다.',
    completionReward: '관중 산천도 조각 · 은자 보너스',
    implemented: false,
  },
  {
    id: 'region_liangzhou',
    name: '양주 · 하서회랑',
    province: '양주',
    x: 16,
    y: 30,
    difficulty: '험난',
    landmark: '돈황 오아시스 · 기련산맥',
    specialty: '준마 혈통 · 옥석',
    connectedTo: ['region_changan'],
    description: '사막과 설산이 교차하는 변경 회랑. 장거리 탐사 보급망을 정비해야 완성할 수 있습니다.',
    completionReward: '서역 교역로 지도 · 명마 단서',
    implemented: false,
  },
  {
    id: 'region_yecheng',
    name: '업성 · 하북평원',
    province: '기주',
    x: 58,
    y: 26,
    difficulty: '보통',
    landmark: '동작대 · 태행산맥',
    specialty: '강철 무기 · 군량 곡식',
    connectedTo: ['region_luoyang', 'region_liaodong'],
    description: '하북의 비옥한 평원과 태행산맥이 어우러진 요지. 북방 요새 지도를 완성하는 핵심 거점입니다.',
    completionReward: '하북 병요도 조각 · 철광 보너스',
    implemented: false,
  },
  {
    id: 'region_liaodong',
    name: '요동 · 백두설경',
    province: '유주',
    x: 78,
    y: 18,
    difficulty: '절경',
    landmark: '요하 강변 · 장백산록',
    specialty: '인삼 · 담비 모피',
    connectedTo: ['region_yecheng'],
    description: '북방 설원의 끝자락. 혹한 기후에 대비한 탐사대를 꾸려야 미개척 능선을 기록할 수 있습니다.',
    completionReward: '북방 설경도 · 희귀 약재 보너스',
    implemented: false,
  },
  {
    id: 'region_xuchang',
    name: '허창 · 회수유역',
    province: '예주',
    x: 62,
    y: 56,
    difficulty: '입문',
    landmark: '회수 나루 · 수경장',
    specialty: '칠기 · 도자기',
    connectedTo: ['region_luoyang', 'region_jianye', 'region_jingzhou'],
    description: '남북 물류가 모이는 수륙 교차지. 강줄기와 평야 경계를 이어 동남 지도를 밝힙니다.',
    completionReward: '회수 수로도 조각 · 교역 효율 상승',
    implemented: false,
  },
  {
    id: 'region_jianye',
    name: '건업 · 강남수향',
    province: '양주(강남)',
    x: 78,
    y: 64,
    difficulty: '보통',
    landmark: '장강 삼각주 · 자금산',
    specialty: '명차 · 견직물 · 선재',
    connectedTo: ['region_xuchang', 'region_jingzhou'],
    description: '장강 하류의 풍요로운 수향 도시. 포구와 운하를 측량하면 해상 교역 지도의 초석이 완성됩니다.',
    completionReward: '강남 수운도 조각 · 조선 재료',
    implemented: false,
  },
  {
    id: 'region_jingzhou',
    name: '형주 · 적벽강변',
    province: '형주',
    x: 50,
    y: 68,
    difficulty: '험난',
    landmark: '적벽 단애 · 동정호',
    specialty: '약초 · 목재 · 주옥',
    connectedTo: ['region_xuchang', 'region_jianye', 'region_chengdu'],
    description: '거대한 호수와 강이 굽이치는 요충. 풍향과 수위를 기록해야 완벽한 전도(全圖)가 그려집니다.',
    completionReward: '형초 강호도 조각 · 군략 단서',
    implemented: false,
  },
  {
    id: 'region_chengdu',
    name: '성도 · 촉도험로',
    province: '익주',
    x: 26,
    y: 68,
    difficulty: '절경',
    landmark: '검각 잔도 · 도강언',
    specialty: '촉금(비단) · 천연 염료',
    connectedTo: ['region_changan', 'region_jingzhou'],
    description: '깎아지른 산길 너머 펼쳐진 천부지국. 험준한 잔도를 완주하면 서남 지도가 완성됩니다.',
    completionReward: '파촉 잔도도 · 전도 완성 보너스',
    implemented: false,
  },
];

export const RIVAL_AI_CARAVANS: RivalAiCaravanDef[] = [
  {
    id: 'ai_guild_luoyang',
    name: '낙양 금룡 상단',
    leader: '왕중명 (AI 상주)',
    factionStyle: '적극 확장형 AI',
    homeCity: '낙양',
    targetRoute: '낙양 ↔ 허창 ↔ 건업',
    wealthIndex: 1420,
    fleetPower: 84,
    reputation: 91,
    strategyNote: '시세가 110% 이상 오른 지역에 대규모 마차단을 투입해 차익을 극대화하는 공격적 경쟁 AI입니다.',
    nextPlannedAction: '장강 수로 선단 추가 증편 예정 (구현중)',
    implemented: false,
  },
  {
    id: 'ai_guild_wu',
    name: '강남 백로 수운단',
    leader: '손경안 (AI 상주)',
    factionStyle: '희귀 독점형 AI',
    homeCity: '건업',
    targetRoute: '건업 ↔ 형주 ↔ 성도',
    wealthIndex: 1280,
    fleetPower: 78,
    reputation: 88,
    strategyNote: '명차·촉금·약재 같은 희귀 특산품 거점을 선점해 경쟁 상단의 매입가를 끌어올리는 AI입니다.',
    nextPlannedAction: '형주 동정호 독점 계약 시도 예정 (구현중)',
    implemented: false,
  },
  {
    id: 'ai_guild_hebei',
    name: '하북 철갑 마단',
    leader: '원소문 (AI 상주)',
    factionStyle: '방어 호위형 AI',
    homeCity: '업성',
    targetRoute: '업성 ↔ 낙양 ↔ 요동',
    wealthIndex: 1160,
    fleetPower: 92,
    reputation: 82,
    strategyNote: '호위 병력을 두텁게 배치해 도적 습격 손실을 최소화하며 안정적으로 수익을 누적하는 AI입니다.',
    nextPlannedAction: '요동 모피 교역로 호위대 배치 예정 (구현중)',
    implemented: false,
  },
  {
    id: 'ai_guild_west',
    name: '하서 흑풍 대상단',
    leader: '마운객 (AI 상주)',
    factionStyle: '저가 매집형 AI',
    homeCity: '양주',
    targetRoute: '양주 ↔ 장안 ↔ 성도',
    wealthIndex: 1090,
    fleetPower: 79,
    reputation: 76,
    strategyNote: '변경에서 저가로 매집한 준마·옥석을 시세 급등 시점에 일괄 방출하는 순환 매매 AI입니다.',
    nextPlannedAction: '장안 서역 향신료 매집 준비 중 (구현중)',
    implemented: false,
  },
];

export const CARAVAN_MARKET_TRENDS: CaravanMarketTrendDef[] = [
  { id: 'tr_silk', commodity: '촉금 · 비단', region: '성도 → 낙양', priceIndex: 118, direction: 'UP', note: '중원 귀족 수요 급증' },
  { id: 'tr_tea', commodity: '강남 명차', region: '건업 → 허창', priceIndex: 109, direction: 'UP', note: '장강 수운 물량 호조' },
  { id: 'tr_horse', commodity: '양주 준마', region: '양주 → 업성', priceIndex: 96, direction: 'DOWN', note: '북방 방목 출하 증가' },
  { id: 'tr_iron', commodity: '하북 정철', region: '업성 → 형주', priceIndex: 101, direction: 'FLAT', note: '안정권 보합세 유지' },
];
