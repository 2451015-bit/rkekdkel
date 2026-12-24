import {
  ElementType,
  MissionDef,
  MissionDifficulty,
  TerrainType,
  TroopClassId,
  WeatherType,
} from '../types/game';

export interface WarlordGauntletWaveDef {
  waveIndex: number; // 0, 1, 2
  stageTitle: string;
  terrainFocus: TerrainType;
  weather: WeatherType;
  ruleLabel: string;
  ruleDesc: string;
  rewardGold: number;
  rewardTokens: number;
  rewardFame: number;
  rewardStones: number;
  enemies: Array<{
    enemyTemplateId: string;
    name: string;
    title: string;
    troopClass: TroopClassId;
    element: ElementType;
    levelOffset: number;
    isBoss?: boolean;
    roleTag: '선봉' | '돌격' | '궁수' | '책사' | '총수';
  }>;
}

export interface WarlordGauntletCampaignDef {
  id: string;
  title: string;
  eraLabel: string;
  difficulty: MissionDifficulty;
  recommendedLevel: number;
  accentHex: string;
  badgeText: string;
  summary: string;
  grandRewardLabel: string;
  grandReward: {
    gold: number;
    tokens: number;
    fame: number;
    stones: number;
  };
  waves: WarlordGauntletWaveDef[];
}

export const WARLORD_GAUNTLET_STORAGE_KEY = 'samguk_warlord_gauntlet_v1';

export interface WarlordGauntletProgressState {
  /** campaignId -> cleared wave count (0..3) */
  clearedWaves: Record<string, number>;
  /** campaignIds whose 3/3 grand completion reward has been claimed */
  claimedGrandRewards: string[];
}

export function loadWarlordGauntletProgress(): WarlordGauntletProgressState {
  try {
    const raw = localStorage.getItem(WARLORD_GAUNTLET_STORAGE_KEY);
    if (!raw) return { clearedWaves: {}, claimedGrandRewards: [] };
    const parsed = JSON.parse(raw);
    return {
      clearedWaves:
        parsed?.clearedWaves && typeof parsed.clearedWaves === 'object'
          ? parsed.clearedWaves
          : {},
      claimedGrandRewards: Array.isArray(parsed?.claimedGrandRewards)
        ? parsed.claimedGrandRewards
        : [],
    };
  } catch {
    return { clearedWaves: {}, claimedGrandRewards: [] };
  }
}

export function saveWarlordGauntletProgress(state: WarlordGauntletProgressState): void {
  try {
    localStorage.setItem(WARLORD_GAUNTLET_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export const WARLORD_GAUNTLET_CAMPAIGNS: WarlordGauntletCampaignDef[] = [
  {
    id: 'yellow_turban',
    title: '황건 봉기 연환전',
    eraLabel: '184년 · 중평 원년',
    difficulty: 2,
    recommendedLevel: 4,
    accentHex: '#E5B85C',
    badgeText: '입문 연전',
    summary: '낙양 외곽부터 거록 본진까지 3연속으로 황건 주력을 돌파하는 연환 토벌전입니다.',
    grandRewardLabel: '은화 1,800 · 연무 증표 25 · 위명 120',
    grandReward: { gold: 1800, tokens: 25, fame: 120, stones: 8 },
    waves: [
      {
        waveIndex: 0,
        stageTitle: '제1전 · 낙양 외곽 저지선',
        terrainFocus: 'PLAIN',
        weather: 'CLEAR',
        ruleLabel: '평야 선봉',
        ruleDesc: '선봉 보병과 궁수가 평지 진형으로 포진합니다.',
        rewardGold: 450,
        rewardTokens: 8,
        rewardFame: 30,
        rewardStones: 2,
        enemies: [
          { enemyTemplateId: 'en_huaxiong', name: '황건 선봉장', title: '광양 도적', troopClass: 'blade_infantry', element: 'EARTH', levelOffset: 0, roleTag: '선봉' },
          { enemyTemplateId: 'en_wenchou', name: '황건 창병장', title: '거록 보병', troopClass: 'spearman', element: 'WOOD', levelOffset: 0, roleTag: '선봉' },
          { enemyTemplateId: 'en_pangtong', name: '황건 주술사', title: '태평도 방술', troopClass: 'strategist', element: 'WOOD', levelOffset: 0, roleTag: '책사' },
        ],
      },
      {
        waveIndex: 1,
        stageTitle: '제2전 · 영천 화공 협곡',
        terrainFocus: 'FOREST',
        weather: 'WIND',
        ruleLabel: '강풍 산림',
        ruleDesc: '산림과 바람을 등진 매복 화공대가 대기합니다.',
        rewardGold: 600,
        rewardTokens: 10,
        rewardFame: 40,
        rewardStones: 3,
        enemies: [
          { enemyTemplateId: 'en_ganning', name: '황건 유격장', title: '영천 복병', troopClass: 'light_cavalry', element: 'WOOD', levelOffset: 1, roleTag: '돌격' },
          { enemyTemplateId: 'en_huangzhong', name: '황건 명궁수', title: '산림 사수', troopClass: 'archer', element: 'FIRE', levelOffset: 1, roleTag: '궁수' },
          { enemyTemplateId: 'en_caoren', name: '황건 철벽장', title: '방패 수비대', troopClass: 'shield_infantry', element: 'EARTH', levelOffset: 1, roleTag: '선봉' },
        ],
      },
      {
        waveIndex: 2,
        stageTitle: '제3전 · 거록 천공장군 본진',
        terrainFocus: 'FORTRESS',
        weather: 'RAIN',
        ruleLabel: '총력 성채',
        ruleDesc: '천공장군 장각이 폭우 속에서 요술 총공세를 펼칩니다.',
        rewardGold: 900,
        rewardTokens: 15,
        rewardFame: 60,
        rewardStones: 5,
        enemies: [
          { enemyTemplateId: 'en_zhangjiao', name: '장각', title: '천공장군', troopClass: 'strategist', element: 'WOOD', levelOffset: 2, isBoss: true, roleTag: '총수' },
          { enemyTemplateId: 'en_gaoshun', name: '황건 호위장', title: '본진 친위', troopClass: 'halberdier', element: 'METAL', levelOffset: 1, roleTag: '돌격' },
          { enemyTemplateId: 'en_guojia', name: '황건 대현량', title: '태평도 교주', troopClass: 'strategist', element: 'WATER', levelOffset: 1, roleTag: '책사' },
          { enemyTemplateId: 'en_taishici', name: '황건 장궁병', title: '성벽 저격대', troopClass: 'crossbowman', element: 'FIRE', levelOffset: 1, roleTag: '궁수' },
        ],
      },
    ],
  },
  {
    id: 'coalition_dongzhuo',
    title: '반동탁 제후 연환전',
    eraLabel: '190년 · 초평 원년',
    difficulty: 4,
    recommendedLevel: 8,
    accentHex: '#F97316',
    badgeText: '정예 연전',
    summary: '사수관·호로관·장안 궁성으로 이어지는 서량 정예 군단과의 3단계 공성 연전입니다.',
    grandRewardLabel: '은화 2,600 · 연무 증표 35 · 위명 180',
    grandReward: { gold: 2600, tokens: 35, fame: 180, stones: 12 },
    waves: [
      {
        waveIndex: 0,
        stageTitle: '제1전 · 사수관 철기 돌격',
        terrainFocus: 'PLAIN',
        weather: 'CLEAR',
        ruleLabel: '기마 돌파',
        ruleDesc: '화웅의 서량 선봉 기마대가 고속 돌격합니다.',
        rewardGold: 700,
        rewardTokens: 12,
        rewardFame: 45,
        rewardStones: 3,
        enemies: [
          { enemyTemplateId: 'en_huaxiong', name: '화웅', title: '사수관 맹장', troopClass: 'heavy_cavalry', element: 'FIRE', levelOffset: 1, isBoss: true, roleTag: '총수' },
          { enemyTemplateId: 'en_pangde', name: '서량 기마장', title: '선봉 철기', troopClass: 'light_cavalry', element: 'METAL', levelOffset: 0, roleTag: '돌격' },
          { enemyTemplateId: 'en_caoren', name: '사수관 수장', title: '관문 방패대', troopClass: 'shield_infantry', element: 'EARTH', levelOffset: 0, roleTag: '선봉' },
        ],
      },
      {
        waveIndex: 1,
        stageTitle: '제2전 · 호로관 험지 혈투',
        terrainFocus: 'MOUNTAIN',
        weather: 'WIND',
        ruleLabel: '고지 교전',
        ruleDesc: '좁은 산악 요충지에서 중장 보병과 노병이 대치합니다.',
        rewardGold: 850,
        rewardTokens: 14,
        rewardFame: 55,
        rewardStones: 4,
        enemies: [
          { enemyTemplateId: 'en_gaoshun', name: '고순', title: '함진영 도독', troopClass: 'halberdier', element: 'METAL', levelOffset: 2, isBoss: true, roleTag: '총수' },
          { enemyTemplateId: 'en_yanliang', name: '서량 중기장', title: '호로관 돌파대', troopClass: 'heavy_cavalry', element: 'FIRE', levelOffset: 1, roleTag: '돌격' },
          { enemyTemplateId: 'en_huangzhong', name: '관문 연노대', title: '성벽 저격수', troopClass: 'crossbowman', element: 'METAL', levelOffset: 1, roleTag: '궁수' },
        ],
      },
      {
        waveIndex: 2,
        stageTitle: '제3전 · 장안 궁성 최종 포위',
        terrainFocus: 'FORTRESS',
        weather: 'FOG',
        ruleLabel: '안개 공성',
        ruleDesc: '짙은 안개 속 궁성 최정예 호위군과 일전을 벌입니다.',
        rewardGold: 1200,
        rewardTokens: 20,
        rewardFame: 80,
        rewardStones: 6,
        enemies: [
          { enemyTemplateId: 'en_dianwei', name: '전위', title: '궁성 호위장', troopClass: 'halberdier', element: 'EARTH', levelOffset: 2, isBoss: true, roleTag: '총수' },
          { enemyTemplateId: 'en_xuchu', name: '허저', title: '호치 친위대', troopClass: 'blade_infantry', element: 'EARTH', levelOffset: 2, roleTag: '돌격' },
          { enemyTemplateId: 'en_guojia', name: '곽가', title: '궁성 모사', troopClass: 'strategist', element: 'WATER', levelOffset: 2, roleTag: '책사' },
          { enemyTemplateId: 'en_taishici', name: '태사자', title: '금군 궁수장', troopClass: 'archer', element: 'WOOD', levelOffset: 2, roleTag: '궁수' },
        ],
      },
    ],
  },
  {
    id: 'guandu_hegemony',
    title: '관도 북방 패권 연환전',
    eraLabel: '200년 · 건안 5년',
    difficulty: 6,
    recommendedLevel: 12,
    accentHex: '#38BDF8',
    badgeText: '상급 연전',
    summary: '백마진·연진 수륙전을 거쳐 오소 군량고를 급습해 북방 패권을 결정짓는 연전입니다.',
    grandRewardLabel: '은화 3,600 · 연무 증표 48 · 위명 240',
    grandReward: { gold: 3600, tokens: 48, fame: 240, stones: 16 },
    waves: [
      {
        waveIndex: 0,
        stageTitle: '제1전 · 백마진 양웅 저격',
        terrainFocus: 'PLAIN',
        weather: 'CLEAR',
        ruleLabel: '기병 결전',
        ruleDesc: '하북 쌍벽 안량·문추의 선봉 기동대를 격파합니다.',
        rewardGold: 950,
        rewardTokens: 16,
        rewardFame: 60,
        rewardStones: 4,
        enemies: [
          { enemyTemplateId: 'en_yanliang', name: '안량', title: '하북 선봉', troopClass: 'heavy_cavalry', element: 'FIRE', levelOffset: 2, isBoss: true, roleTag: '총수' },
          { enemyTemplateId: 'en_wenchou', name: '문추', title: '하북 맹장', troopClass: 'spearman', element: 'METAL', levelOffset: 2, roleTag: '돌격' },
          { enemyTemplateId: 'en_yuanshao', name: '원소군 독전', title: '귀족 호위대', troopClass: 'shield_infantry', element: 'METAL', levelOffset: 1, roleTag: '선봉' },
        ],
      },
      {
        waveIndex: 1,
        stageTitle: '제2전 · 연진 도하 방어선',
        terrainFocus: 'RIVER',
        weather: 'RAIN',
        ruleLabel: '수전 우세',
        ruleDesc: '비 내리는 강변 교두보에서 적 수륙 병력을 차단합니다.',
        rewardGold: 1150,
        rewardTokens: 18,
        rewardFame: 75,
        rewardStones: 5,
        enemies: [
          { enemyTemplateId: 'en_ganning', name: '감녕', title: '하북 수군선봉', troopClass: 'blade_infantry', element: 'WATER', levelOffset: 2, isBoss: true, roleTag: '총수' },
          { enemyTemplateId: 'en_jiangwei', name: '강유', title: '기동 지휘관', troopClass: 'spearman', element: 'WOOD', levelOffset: 2, roleTag: '돌격' },
          { enemyTemplateId: 'en_pangtong', name: '방통', title: '연진 책사', troopClass: 'strategist', element: 'WATER', levelOffset: 2, roleTag: '책사' },
        ],
      },
      {
        waveIndex: 2,
        stageTitle: '제3전 · 오소 군량고 기습',
        terrainFocus: 'FORTRESS',
        weather: 'WIND',
        ruleLabel: '화공 기습',
        ruleDesc: '원소 본군 총사령부를 급습해 보급선을 봉쇄합니다.',
        rewardGold: 1500,
        rewardTokens: 24,
        rewardFame: 100,
        rewardStones: 8,
        enemies: [
          { enemyTemplateId: 'en_yuanshao', name: '원소', title: '하북 패주', troopClass: 'shield_infantry', element: 'METAL', levelOffset: 3, isBoss: true, roleTag: '총수' },
          { enemyTemplateId: 'en_xiahoudun', name: '하후돈', title: '본진 독안장', troopClass: 'blade_infantry', element: 'FIRE', levelOffset: 2, roleTag: '돌격' },
          { enemyTemplateId: 'en_guojia', name: '곽가', title: '군량 수비책사', troopClass: 'strategist', element: 'WOOD', levelOffset: 2, roleTag: '책사' },
          { enemyTemplateId: 'en_huangzhong', name: '황충', title: '망루 궁수장', troopClass: 'archer', element: 'FIRE', levelOffset: 2, roleTag: '궁수' },
        ],
      },
    ],
  },
  {
    id: 'chibi_inferno',
    title: '적벽 동남풍 대격돌',
    eraLabel: '208년 · 건안 13년',
    difficulty: 8,
    recommendedLevel: 16,
    accentHex: '#EF4444',
    badgeText: '영웅 연전',
    summary: '장판교 혈투·삼강구 수전·적벽 화선을 연속으로 돌파하는 최정예 삼국 연전입니다.',
    grandRewardLabel: '은화 5,000 · 연무 증표 65 · 위명 320',
    grandReward: { gold: 5000, tokens: 65, fame: 320, stones: 22 },
    waves: [
      {
        waveIndex: 0,
        stageTitle: '제1전 · 장판교 단기 돌파',
        terrainFocus: 'RIVER',
        weather: 'CLEAR',
        ruleLabel: '교량 사수',
        ruleDesc: '좁은 강변 교량을 둘러싼 맹장들의 포위를 뚫어냅니다.',
        rewardGold: 1300,
        rewardTokens: 20,
        rewardFame: 85,
        rewardStones: 6,
        enemies: [
          { enemyTemplateId: 'en_xuchu', name: '허저', title: '호치 선봉', troopClass: 'halberdier', element: 'EARTH', levelOffset: 3, isBoss: true, roleTag: '총수' },
          { enemyTemplateId: 'en_dianwei', name: '전위', title: '철벽 호위', troopClass: 'shield_infantry', element: 'EARTH', levelOffset: 2, roleTag: '선봉' },
          { enemyTemplateId: 'en_taishici', name: '태사자', title: '추격 궁수장', troopClass: 'archer', element: 'WOOD', levelOffset: 2, roleTag: '궁수' },
        ],
      },
      {
        waveIndex: 1,
        stageTitle: '제2전 · 삼강구 수군 총결전',
        terrainFocus: 'RIVER',
        weather: 'RAIN',
        ruleLabel: '폭우 수전',
        ruleDesc: '폭우와 파도 속에서 전함 돌파와 원거리 견제가 맞부딪힙니다.',
        rewardGold: 1600,
        rewardTokens: 24,
        rewardFame: 105,
        rewardStones: 7,
        enemies: [
          { enemyTemplateId: 'en_ganning', name: '감녕', title: '강동 금범', troopClass: 'blade_infantry', element: 'WATER', levelOffset: 3, isBoss: true, roleTag: '총수' },
          { enemyTemplateId: 'en_caoren', name: '조인', title: '수군 도독', troopClass: 'shield_infantry', element: 'METAL', levelOffset: 3, roleTag: '선봉' },
          { enemyTemplateId: 'en_pangtong', name: '방통', title: '연환계 책사', troopClass: 'strategist', element: 'FIRE', levelOffset: 3, roleTag: '책사' },
        ],
      },
      {
        waveIndex: 2,
        stageTitle: '제3전 · 적벽 화선 최종 결전',
        terrainFocus: 'SCORCHED',
        weather: 'WIND',
        ruleLabel: '동남풍 화계',
        ruleDesc: '불타는 강변과 거센 바람 속에서 패왕급 총공세를 제압합니다.',
        rewardGold: 2200,
        rewardTokens: 32,
        rewardFame: 140,
        rewardStones: 10,
        enemies: [
          { enemyTemplateId: 'en_sunwu', name: '손무', title: '병성 총사', troopClass: 'strategist', element: 'FIRE', levelOffset: 4, isBoss: true, roleTag: '총수' },
          { enemyTemplateId: 'en_xiahoudun', name: '하후돈', title: '철기 선봉', troopClass: 'heavy_cavalry', element: 'FIRE', levelOffset: 3, roleTag: '돌격' },
          { enemyTemplateId: 'en_pangde', name: '방덕', title: '사수 중장', troopClass: 'halberdier', element: 'METAL', levelOffset: 3, roleTag: '돌격' },
          { enemyTemplateId: 'en_guojia', name: '곽가', title: '귀재 모사', troopClass: 'strategist', element: 'WATER', levelOffset: 3, roleTag: '책사' },
        ],
      },
    ],
  },
  {
    id: 'hegemon_dynasty',
    title: '고대 명장 천하제패전',
    eraLabel: '신화 · 패왕 결전',
    difficulty: 10,
    recommendedLevel: 20,
    accentHex: '#A78BFA',
    badgeText: '전설 연전',
    summary: '백기·이목·한신·항우가 총출동하는 최고 난도 3연속 전설 명장 연환전입니다.',
    grandRewardLabel: '은화 7,500 · 연무 증표 95 · 위명 480',
    grandReward: { gold: 7500, tokens: 95, fame: 480, stones: 30 },
    waves: [
      {
        waveIndex: 0,
        stageTitle: '제1전 · 장평 철벽 방어전',
        terrainFocus: 'MOUNTAIN',
        weather: 'FOG',
        ruleLabel: '명장 포진',
        ruleDesc: '백기와 이목의 철통 수비·포위 진형을 무너뜨립니다.',
        rewardGold: 2000,
        rewardTokens: 28,
        rewardFame: 130,
        rewardStones: 8,
        enemies: [
          { enemyTemplateId: 'en_baiqi', name: '백기', title: '살신 무안군', troopClass: 'halberdier', element: 'METAL', levelOffset: 4, isBoss: true, roleTag: '총수' },
          { enemyTemplateId: 'en_limu', name: '이목', title: '북방 철벽', troopClass: 'shield_infantry', element: 'EARTH', levelOffset: 3, roleTag: '선봉' },
          { enemyTemplateId: 'en_lianpo', name: '염파', title: '노익장 선봉', troopClass: 'spearman', element: 'EARTH', levelOffset: 3, roleTag: '선봉' },
        ],
      },
      {
        waveIndex: 1,
        stageTitle: '제2전 · 한신 배수진 총공세',
        terrainFocus: 'RIVER',
        weather: 'WIND',
        ruleLabel: '배수진 결사',
        ruleDesc: '강을 등진 한신과 곽거병의 초고속 기동전을 제압합니다.',
        rewardGold: 2400,
        rewardTokens: 34,
        rewardFame: 160,
        rewardStones: 10,
        enemies: [
          { enemyTemplateId: 'en_hanxin', name: '한신', title: '병선 회음후', troopClass: 'strategist', element: 'WATER', levelOffset: 4, isBoss: true, roleTag: '총수' },
          { enemyTemplateId: 'en_huoqubing', name: '곽거병', title: '표기장군', troopClass: 'heavy_cavalry', element: 'WOOD', levelOffset: 4, roleTag: '돌격' },
          { enemyTemplateId: 'en_huangzhong', name: '황충', title: '신궁 명장', troopClass: 'archer', element: 'FIRE', levelOffset: 3, roleTag: '궁수' },
        ],
      },
      {
        waveIndex: 2,
        stageTitle: '제3전 · 서초 패왕 옥좌 결전',
        terrainFocus: 'FORTRESS',
        weather: 'RAIN',
        ruleLabel: '최종 패왕전',
        ruleDesc: '폭우가 몰아치는 옥좌 성채에서 패왕 항우의 최정예를 꺾으세요.',
        rewardGold: 3200,
        rewardTokens: 45,
        rewardFame: 220,
        rewardStones: 14,
        enemies: [
          { enemyTemplateId: 'en_xiangyu', name: '항우', title: '서초 패왕', troopClass: 'heavy_cavalry', element: 'FIRE', levelOffset: 5, isBoss: true, roleTag: '총수' },
          { enemyTemplateId: 'en_sunwu', name: '손무', title: '병성 책사', troopClass: 'strategist', element: 'WOOD', levelOffset: 4, roleTag: '책사' },
          { enemyTemplateId: 'en_baiqi', name: '백기', title: '무안군 선봉', troopClass: 'halberdier', element: 'METAL', levelOffset: 4, roleTag: '돌격' },
          { enemyTemplateId: 'en_hanxin', name: '한신', title: '대장군 참모', troopClass: 'crossbowman', element: 'WATER', levelOffset: 4, roleTag: '궁수' },
        ],
      },
    ],
  },
];

export function buildWarlordGauntletMission(
  campaign: WarlordGauntletCampaignDef,
  wave: WarlordGauntletWaveDef,
  avgPartyLv: number
): MissionDef {
  const baseLv = Math.max(campaign.recommendedLevel, Math.round(avgPartyLv));
  const tiles: TerrainType[][] = Array.from({ length: 5 }, (_, ry) =>
    Array.from({ length: 8 }, (_, cx) => {
      if (wave.terrainFocus === 'RIVER' && (cx === 3 || cx === 4)) {
        return ry === 2 ? 'PLAIN' : 'RIVER';
      }
      if (wave.terrainFocus === 'FOREST' && ((rxEven(ry, cx)) || cx === 4)) {
        return 'FOREST';
      }
      if (wave.terrainFocus === 'MOUNTAIN' && (ry === 0 || ry === 4) && cx >= 3 && cx <= 5) {
        return 'MOUNTAIN';
      }
      if (wave.terrainFocus === 'FORTRESS' && cx === 6 && (ry === 1 || ry === 2 || ry === 3)) {
        return 'FORTRESS';
      }
      if (wave.terrainFocus === 'SCORCHED' && (cx === 4 || cx === 5) && ry >= 1 && ry <= 3) {
        return 'SCORCHED';
      }
      return 'PLAIN';
    })
  );

  const slots: Array<[number, number]> = [
    [6, 2],
    [5, 1],
    [5, 3],
    [6, 0],
    [6, 4],
  ];

  return {
    id: `wg_${campaign.id}_w${wave.waveIndex}`,
    title: `[쟁패전] ${campaign.title} · ${wave.stageTitle}`,
    region: campaign.eraLabel,
    category: 'HERO_PATH',
    type: 'SKIRMISH',
    difficulty: campaign.difficulty,
    recommendedLevel: baseLv,
    weather: wave.weather,
    terrainFocus: wave.terrainFocus,
    isTrainingBattlefield: true,
    trainingTokenReward: wave.rewardTokens,
    description: `${wave.ruleDesc} (연무장 별개 특수 시나리오 · 아군 모집 장수 중복 제외 규칙 미적용)`,
    rewardsPreview: {
      gold: wave.rewardGold,
      fame: wave.rewardFame,
      stones: wave.rewardStones,
      wood: 20 + campaign.difficulty * 4,
      iron: 18 + campaign.difficulty * 4,
      stoneMat: 12 + campaign.difficulty * 3,
      exp: 180 + campaign.difficulty * 45,
      lootTier: campaign.difficulty >= 8 ? 'LEGENDARY' : campaign.difficulty >= 5 ? 'EPIC' : 'RARE',
    },
    enemies: wave.enemies.map((e, i) => {
      const [x, y] = slots[i % slots.length];
      return {
        enemyTemplateId: e.enemyTemplateId,
        name: e.name,
        title: e.title,
        troopClass: e.troopClass,
        element: e.element,
        level: Math.max(1, baseLv + e.levelOffset),
        isBoss: e.isBoss,
        roleTag: e.roleTag,
        x,
        y,
      };
    }),
    tiles,
  };
}

function rxEven(r: number, c: number): boolean {
  return (r + c) % 4 === 0;
}
