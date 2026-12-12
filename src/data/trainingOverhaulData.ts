import { ENEMY_TEMPLATES } from './gameData';
import {
  DailyTrainingDrillState,
  ElementType,
  GameSaveState,
  HeroStatShopKey,
  MissionDef,
  MissionDifficulty,
  OrbGrade,
  RpgTraitId,
  TerrainType,
  TrainingBattlefieldBuffId,
  TrainingDrillId,
  TrainingDummyTierId,
  TrainingSupplyId,
  TroopClassId,
  WeatherType,
} from '../types/game';

export interface TrainingSupplyDef {
  id: TrainingSupplyId;
  name: string;
  hanja: string;
  subtitle: string;
  description: string;
  goldCost: number;
  tokenCost: number;
  imageUrl: string;
  atkPct: number;
  magPct: number;
  defPct: number;
  critBonus: number;
  evadeBonus: number;
  magDefBonus: number;
  dmgRedBonus: number;
  stunAccBonus: number;
  stunResBonus: number;
  tokenYieldBonusPct: number;
  startSpBonus?: number;
}

export const TRAINING_SUPPLIES: Record<TrainingSupplyId, TrainingSupplyDef> = {
  SUP_WAR_RATIONS: {
    id: 'SUP_WAR_RATIONS',
    name: '연무 특식 군량',
    hanja: '軍糧',
    subtitle: '공격 · 방어 균형 보급품',
    description: '연무장 출정 시 전 아군 물리/책략 공격 +12% · 방어 +12% · 개전 기력 +15를 부여합니다.',
    goldCost: 220,
    tokenCost: 0,
    imageUrl: '/src/assets/images/item_supply_wine_1795745304200.jpg',
    atkPct: 12,
    magPct: 12,
    defPct: 12,
    critBonus: 0,
    evadeBonus: 0,
    magDefBonus: 0,
    dmgRedBonus: 0,
    stunAccBonus: 0,
    stunResBonus: 0,
    tokenYieldBonusPct: 0,
    startSpBonus: 15,
  },
  SUP_ELIXIR_FOCUS: {
    id: 'SUP_ELIXIR_FOCUS',
    name: '집중 결투 비약',
    hanja: '秘藥',
    subtitle: '치명 · 회피 · 스턴적중 특화',
    description: '연무장 및 토벌 출정 시 전 아군 치명타 +10% · 회피 +8% · 스턴 적중 +14%를 부여합니다.',
    goldCost: 340,
    tokenCost: 10,
    imageUrl: '/src/assets/images/item_supply_stone_1795745304241.jpg',
    atkPct: 6,
    magPct: 6,
    defPct: 0,
    critBonus: 10,
    evadeBonus: 8,
    magDefBonus: 0,
    dmgRedBonus: 0,
    stunAccBonus: 14,
    stunResBonus: 0,
    tokenYieldBonusPct: 0,
  },
  SUP_WARD_TALISMAN: {
    id: 'SUP_WARD_TALISMAN',
    name: '호신 철벽 부적',
    hanja: '護符',
    subtitle: '마방 · 피해 리덕션 · 스턴저항',
    description: '전 아군 마법방어 +25 · 피해 리덕션 +10% · 스턴 저항 +18%를 부여해 보스 제압을 돕습니다.',
    goldCost: 360,
    tokenCost: 10,
    imageUrl: '/src/assets/images/item_supply_scroll_1795745303079.jpg',
    atkPct: 0,
    magPct: 0,
    defPct: 10,
    critBonus: 0,
    evadeBonus: 0,
    magDefBonus: 25,
    dmgRedBonus: 10,
    stunAccBonus: 0,
    stunResBonus: 18,
    tokenYieldBonusPct: 0,
  },
  SUP_TACTICAL_SCROLL: {
    id: 'SUP_TACTICAL_SCROLL',
    name: '연무 훈령 전서',
    hanja: '訓令',
    subtitle: '연무 증표 추가 획득 보급',
    description: '연무장 전장 승리 시 획득하는 [연무 증표]가 +40% 증가하며 전군 공방 +8%가 적용됩니다.',
    goldCost: 420,
    tokenCost: 0,
    imageUrl: '/src/assets/images/item_supply_book_1795745304529.jpg',
    atkPct: 8,
    magPct: 8,
    defPct: 8,
    critBonus: 4,
    evadeBonus: 0,
    magDefBonus: 0,
    dmgRedBonus: 0,
    stunAccBonus: 0,
    stunResBonus: 0,
    tokenYieldBonusPct: 40,
  },
};

export const TRAINING_SUPPLY_ORDER: TrainingSupplyId[] = [
  'SUP_WAR_RATIONS',
  'SUP_ELIXIR_FOCUS',
  'SUP_WARD_TALISMAN',
  'SUP_TACTICAL_SCROLL',
];

export interface TrainingBattlefieldBuffDef {
  id: TrainingBattlefieldBuffId;
  name: string;
  hanja: string;
  accentColor: string;
  summary: string;
  atkPct: number;
  magPct: number;
  defPct: number;
  critBonus: number;
  critDmgBonus: number;
  evadeBonus: number;
  magDefBonus: number;
  dmgRedBonus: number;
  stunAccBonus: number;
  stunResBonus: number;
  moveBonus: number;
  startSpBonus: number;
}

export const TRAINING_BATTLEFIELD_BUFFS: Record<
  TrainingBattlefieldBuffId,
  TrainingBattlefieldBuffDef
> = {
  BUFF_BLITZ_VANGUARD: {
    id: 'BUFF_BLITZ_VANGUARD',
    name: '선봉 질풍 기세',
    hanja: '疾風',
    accentColor: '#60A5FA',
    summary: '아군 이동 +1 · 회피 +12% · 물리 공격 +18% · 치명타 +10%',
    atkPct: 18,
    magPct: 0,
    defPct: 0,
    critBonus: 10,
    critDmgBonus: 15,
    evadeBonus: 12,
    magDefBonus: 0,
    dmgRedBonus: 0,
    stunAccBonus: 8,
    stunResBonus: 0,
    moveBonus: 1,
    startSpBonus: 15,
  },
  BUFF_ARCANE_CONDUIT: {
    id: 'BUFF_ARCANE_CONDUIT',
    name: '팔진 성좌 공명',
    hanja: '星陣',
    accentColor: '#C084FC',
    summary: '아군 책략 +24% · 마법 방어 +30 · 스턴 저항 +15% · 개전 SP +30',
    atkPct: 6,
    magPct: 24,
    defPct: 6,
    critBonus: 8,
    critDmgBonus: 12,
    evadeBonus: 0,
    magDefBonus: 30,
    dmgRedBonus: 6,
    stunAccBonus: 10,
    stunResBonus: 15,
    moveBonus: 0,
    startSpBonus: 30,
  },
  BUFF_IRON_CITADEL: {
    id: 'BUFF_IRON_CITADEL',
    name: '철벽 반격 수성진',
    hanja: '鐵壁',
    accentColor: '#34D399',
    summary: '아군 방어 +24% · 피해 리덕션 +14% · 스턴 저항 +25% · 마방 +20',
    atkPct: 8,
    magPct: 8,
    defPct: 24,
    critBonus: 4,
    critDmgBonus: 0,
    evadeBonus: 4,
    magDefBonus: 20,
    dmgRedBonus: 14,
    stunAccBonus: 0,
    stunResBonus: 25,
    moveBonus: 0,
    startSpBonus: 20,
  },
  BUFF_THUNDER_STRIKE: {
    id: 'BUFF_THUNDER_STRIKE',
    name: '패왕 뇌전 강림',
    hanja: '雷電',
    accentColor: '#F59E0B',
    summary: '치명타 +14% · 치명타 피해 +30% · 스턴 적중 +22% · 공/책 +16%',
    atkPct: 16,
    magPct: 16,
    defPct: 10,
    critBonus: 14,
    critDmgBonus: 30,
    evadeBonus: 6,
    magDefBonus: 15,
    dmgRedBonus: 6,
    stunAccBonus: 22,
    stunResBonus: 10,
    moveBonus: 0,
    startSpBonus: 25,
  },
};

export interface TrainingBattlefieldDef {
  id: string;
  name: string;
  subtitle: string;
  eraCategory: 'THREE_KINGDOMS' | 'GOGURYEO' | 'WORLD_HISTORY';
  eraLabel: string;
  difficulty: MissionDifficulty;
  recommendedLv: number;
  buffId: TrainingBattlefieldBuffId;
  imageUrl: string;
  weather: WeatherType;
  terrainFocus: TerrainType;
  bossId: string;
  bossCustomName?: string;
  escortIds: string[];
  escortCustomNames?: string[];
  tokenReward: number;
  goldReward: number;
  description: string;
}

export const TRAINING_BATTLEFIELDS: TrainingBattlefieldDef[] = [
  {
    id: 'tb_baekma_blitz',
    name: '백마 질풍 교련장',
    subtitle: '기동·회피·치명타 연마 전장',
    eraCategory: 'THREE_KINGDOMS',
    eraLabel: '삼국지',
    difficulty: 3,
    recommendedLv: 5,
    buffId: 'BUFF_BLITZ_VANGUARD',
    imageUrl: '/src/assets/images/hero_gongsunzan_1795924985127.jpg',
    weather: 'WIND',
    terrainFocus: 'PLAIN',
    bossId: 'en_yanliang',
    escortIds: ['en_wenchou', 'en_huaxiong'],
    tokenReward: 34,
    goldReward: 520,
    description: '백마의종 기동 교리를 시험합니다. 회피와 선제 돌격으로 적을 제압하세요.',
  },
  {
    id: 'tb_bagua_arcane',
    name: '팔진 성좌 책략장',
    subtitle: '책략·마법방어·상태저항 연마 전장',
    eraCategory: 'THREE_KINGDOMS',
    eraLabel: '삼국지',
    difficulty: 5,
    recommendedLv: 9,
    buffId: 'BUFF_ARCANE_CONDUIT',
    imageUrl: '/src/assets/images/hero_zhugeliang_1795924982789.jpg',
    weather: 'FOG',
    terrainFocus: 'FOREST',
    bossId: 'en_guojia',
    escortIds: ['en_pangtong', 'en_caoren', 'en_zhangjiao'],
    tokenReward: 52,
    goldReward: 820,
    description: '안개 낀 숲의 팔진 진법 위에서 적 책사들의 화공과 상태이상을 마법방어로 받아내며 승리하세요.',
  },
  {
    id: 'tb_guandu_supply',
    name: '관도대전 · 오소 군량 기습',
    subtitle: '방어 관통·야간 기습 결전',
    eraCategory: 'THREE_KINGDOMS',
    eraLabel: '삼국지',
    difficulty: 6,
    recommendedLv: 11,
    buffId: 'BUFF_BLITZ_VANGUARD',
    imageUrl: '/src/assets/images/hero_caocao_1795924983314.jpg',
    weather: 'WIND',
    terrainFocus: 'FORTRESS',
    bossId: 'en_yuanshao',
    escortIds: ['en_yanliang', 'en_wenchou', 'en_xuchu', 'en_dianwei'],
    tokenReward: 68,
    goldReward: 1080,
    description: '원소군 대본영 오소 군량고를 불사르며 정예 호위군을 격파하는 관도대전의 핵심 국면입니다.',
  },
  {
    id: 'tb_chibi_inferno',
    name: '적벽대전 · 동남풍 연환 화공',
    subtitle: '화공 책략·방어·스턴저항 연마',
    eraCategory: 'THREE_KINGDOMS',
    eraLabel: '삼국지',
    difficulty: 7,
    recommendedLv: 13,
    buffId: 'BUFF_ARCANE_CONDUIT',
    imageUrl: '/src/assets/images/hero_zhouyu_1795863799347.jpg',
    weather: 'WIND',
    terrainFocus: 'RIVER',
    bossId: 'en_caoren',
    escortIds: ['en_guojia', 'en_xuchu', 'en_pangde', 'en_taishici'],
    tokenReward: 88,
    goldReward: 1350,
    description: '거센 동남풍을 타고 80만 대군의 연환함대를 불태우는 적벽의 결전입니다.',
  },
  {
    id: 'tb_thermopylae',
    name: '[세계사] 테르모필레 협곡 혈전',
    subtitle: '피해 리덕션·철벽 수성 극한전',
    eraCategory: 'WORLD_HISTORY',
    eraLabel: '세계사 명전투',
    difficulty: 8,
    recommendedLv: 15,
    buffId: 'BUFF_IRON_CITADEL',
    imageUrl: '/src/assets/images/en_lianpo_1796747274909.jpg',
    weather: 'CLEAR',
    terrainFocus: 'MOUNTAIN',
    bossId: 'en_lianpo',
    bossCustomName: '크세르크세스 불멸대 총수',
    escortIds: ['en_xuchu', 'en_dianwei', 'en_gaoshun', 'en_huangzhong'],
    escortCustomNames: ['불멸대 중갑선봉', '페르시아 철기장', '고원 중보병', '메디아 명궁수'],
    tokenReward: 110,
    goldReward: 1650,
    description: '좁은 해안 산악 협곡에서 끝없이 밀려오는 제국의 정예 대군을 철벽 수비로 저지하십시오.',
  },
  {
    id: 'tb_hegemon_thunder',
    name: '무쌍 패왕 극한 연무장',
    subtitle: '전 특성강화 종합 실전 전장',
    eraCategory: 'THREE_KINGDOMS',
    eraLabel: '삼국·고대',
    difficulty: 9,
    recommendedLv: 17,
    buffId: 'BUFF_THUNDER_STRIKE',
    imageUrl: '/src/assets/images/enemy_xiangyu_1795868626645.jpg',
    weather: 'CLEAR',
    terrainFocus: 'MOUNTAIN',
    bossId: 'en_xiangyu',
    escortIds: ['en_baiqi', 'en_hanxin', 'en_limu', 'en_huoqubing'],
    tokenReward: 132,
    goldReward: 1950,
    description: '고대 무신 항우·백기·한신이 총출동하는 최상급 동양 명장 대전입니다.',
  },
  {
    id: 'tb_cannae',
    name: '[세계사] 칸나이 양익 포위섬멸전',
    subtitle: '양익 포위 돌파·치명·흡혈 시험',
    eraCategory: 'WORLD_HISTORY',
    eraLabel: '세계사 명전투',
    difficulty: 10,
    recommendedLv: 19,
    buffId: 'BUFF_THUNDER_STRIKE',
    imageUrl: '/src/assets/images/en_hanxin_1796747273983.jpg',
    weather: 'WIND',
    terrainFocus: 'PLAIN',
    bossId: 'en_hanxin',
    bossCustomName: '한니발 바르카',
    escortIds: ['en_huoqubing', 'en_sunwu', 'en_caoren', 'en_ganning'],
    escortCustomNames: ['누미디아 기병장', '카르타고 성단군', '이베리아 검병장', '발레아레스 투석장'],
    tokenReward: 158,
    goldReward: 2300,
    description: '한니발의 완벽한 초승달 역포위 진형을 뚫고 카르타고 정예 기병과 정면으로 승부하십시오.',
  },
  {
    id: 'tb_alesia',
    name: '[세계사] 알레시아 이중 포위 공방전',
    subtitle: '신화Ⅰ · 공방 일체 내외 협공 극복',
    eraCategory: 'WORLD_HISTORY',
    eraLabel: '세계사 명전투',
    difficulty: 11,
    recommendedLv: 21,
    buffId: 'BUFF_IRON_CITADEL',
    imageUrl: '/src/assets/images/en_baiqi_1796747273475.jpg',
    weather: 'RAIN',
    terrainFocus: 'FORTRESS',
    bossId: 'en_baiqi',
    bossCustomName: '율리우스 카이사르 [신화Ⅰ]',
    escortIds: ['en_caoren', 'en_gaoshun', 'en_pangde', 'en_guojia'],
    escortCustomNames: ['제10군단 백인대장', '로마 공병대장', '보조 기병사령관', '갈리아 구원군수'],
    tokenReward: 195,
    goldReward: 2800,
    description: '신화 1단계 전장! 안팎의 이중 요새 방벽을 구축한 로마 정예 군단을 격파해야 합니다.',
  },
  {
    id: 'tb_agincourt',
    name: '[세계사] 아쟁쿠르 진흙탕 장궁대전',
    subtitle: '신화Ⅱ · 원거리 장궁 화망 돌파',
    eraCategory: 'WORLD_HISTORY',
    eraLabel: '세계사 명전투',
    difficulty: 12,
    recommendedLv: 23,
    buffId: 'BUFF_BLITZ_VANGUARD',
    imageUrl: '/src/assets/images/en_huangzhong_1796747249302.jpg',
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    bossId: 'en_huangzhong',
    bossCustomName: '잉글랜드 장궁 지휘관 헨리',
    escortIds: ['en_taishici', 'en_limu', 'en_xuchu', 'en_wenchou'],
    escortCustomNames: ['웨일스 장궁 대장', '목책 수비 궁병', '하마 중무장 기사', '철갑 왕실 근위대'],
    tokenReward: 235,
    goldReward: 3400,
    description: '신화 2단계 전장! 진흙탕과 목책 너머로 쏟아지는 치명적 장궁 화살비를 뚫고 진격하십시오.',
  },
  {
    id: 'tb_vienna_siege',
    name: '[세계사] 빈 포위전 · 후사르 돌격',
    subtitle: '신화Ⅲ · 성벽 사수 및 기병 대돌파',
    eraCategory: 'WORLD_HISTORY',
    eraLabel: '세계사 명전투',
    difficulty: 13,
    recommendedLv: 25,
    buffId: 'BUFF_THUNDER_STRIKE',
    imageUrl: '/src/assets/images/en_huoqubing_1796747275056.jpg',
    weather: 'CLEAR',
    terrainFocus: 'FORTRESS',
    bossId: 'en_huoqubing',
    bossCustomName: '얀 소비에스키 윙드 후사르',
    escortIds: ['en_xiangyu', 'en_pangde', 'en_yanliang', 'en_pangtong'],
    escortCustomNames: ['폴란드 중기병 선봉', '신성로마 제국창병', '공성 포병 총관', '오스만 예니체리 장'],
    tokenReward: 280,
    goldReward: 4100,
    description: '신화 3단계 전장! 날개 달린 후사르의 천둥 같은 언덕 돌격과 성루 포격을 맞받아쳐 승리하세요.',
  },
  {
    id: 'tb_trafalgar',
    name: '[세계사] 트라팔가 결사 돌파 해전',
    subtitle: '초월Ⅳ · 넬슨 제독 이열 종대 강습',
    eraCategory: 'WORLD_HISTORY',
    eraLabel: '세계사 명전투',
    difficulty: 14,
    recommendedLv: 27,
    buffId: 'BUFF_ARCANE_CONDUIT',
    imageUrl: '/src/assets/images/en_ganning_1796747246879.jpg',
    weather: 'WIND',
    terrainFocus: 'RIVER',
    bossId: 'en_sunwu',
    bossCustomName: '호라티오 넬슨 제독 [초월Ⅳ]',
    escortIds: ['en_ganning', 'en_guojia', 'en_hanxin', 'en_taishici'],
    escortCustomNames: ['HMS 빅토리 포술장', '로열 네이비 해병대장', '기함 전열함 선장', '측면 집중 포격대'],
    tokenReward: 340,
    goldReward: 4900,
    description: '초월 4단계 전장! 적진을 두 동강 내는 T자 교차 돌파 포격 전술을 이겨내야 합니다.',
  },
  {
    id: 'tb_waterloo',
    name: '[세계사] 워털루 제국 최후의 결전',
    subtitle: '절대극한Ⅴ · 천하·세계 최강 연합 결전',
    eraCategory: 'WORLD_HISTORY',
    eraLabel: '세계사 명전투',
    difficulty: 15,
    recommendedLv: 30,
    buffId: 'BUFF_THUNDER_STRIKE',
    imageUrl: '/src/assets/images/en_sunwu_1796747275350.jpg',
    weather: 'FOG',
    terrainFocus: 'PLAIN',
    bossId: 'en_xiangyu',
    bossCustomName: '나폴레옹 · 웰링턴 최후 연합총수 [절대극한Ⅴ]',
    escortIds: ['en_hanxin', 'en_baiqi', 'en_huoqubing', 'en_sunwu'],
    escortCustomNames: ['제국 고참 근위대장', '흉갑 중기병 사단장', '포병 천둥 사령관', '프로이센 기습 후위장'],
    tokenReward: 420,
    goldReward: 6200,
    description: '절대극한 5단계(난이도 15)! 역사상 가장 치열했던 워털루의 포연 속에서 모든 특성강화와 병기강도를 증명하세요.',
  },
  {
    id: 'tb_goguryeo_salsu',
    name: '살수대첩 · 을지문덕',
    subtitle: '수공 · 청야 · 개마무사 유인 섬멸전',
    eraCategory: 'GOGURYEO',
    eraLabel: '고구려 대전',
    difficulty: 8,
    recommendedLv: 15,
    buffId: 'BUFF_ARCANE_CONDUIT',
    imageUrl: '/src/assets/images/goguryeo_salsu_battle_1796915560133.jpg',
    weather: 'RAIN',
    terrainFocus: 'RIVER',
    bossId: 'en_sunwu',
    bossCustomName: '을지문덕 · 살수 총대장',
    escortIds: ['en_huoqubing', 'en_limu', 'en_taishici', 'en_guojia'],
    escortCustomNames: ['고구려 개마무사 선봉', '평양성 철갑 창병장', '맥궁 연사 대장', '청야 유격 참모'],
    tokenReward: 120,
    goldReward: 1780,
    description:
      '여수장우중문시로 적장을 유인한 뒤 살수의 물길을 터 대군을 수장시킨 고구려 불패의 명전투입니다.',
  },
  {
    id: 'tb_goguryeo_ansi',
    name: '안시성 혈전 · 양만춘',
    subtitle: '토산 공방 · 철벽 수성 · 신시 결전',
    eraCategory: 'GOGURYEO',
    eraLabel: '고구려 대전',
    difficulty: 11,
    recommendedLv: 21,
    buffId: 'BUFF_IRON_CITADEL',
    imageUrl: '/src/assets/images/goguryeo_salsu_battle_1796915560133.jpg',
    weather: 'CLEAR',
    terrainFocus: 'FORTRESS',
    bossId: 'en_lianpo',
    bossCustomName: '양만춘 · 안시성주',
    escortIds: ['en_huangzhong', 'en_gaoshun', 'en_caoren', 'en_pangde'],
    escortCustomNames: ['안시성 신궁 총수', '철옹 수성 중갑대', '성루 토산 돌격장', '고구려 요동 철기군'],
    tokenReward: 210,
    goldReward: 3050,
    description:
      '요동의 철옹성 안시성 성루에서 제국의 총공세와 토산 축조를 끝까지 막아낸 고구려 최고의 수성전입니다.',
  },
];

export function buildTrainingBattlefieldMission(
  fieldId: string,
  avgPartyLv = 5,
  overrideDifficulty?: MissionDifficulty
): MissionDef {
  const def =
    TRAINING_BATTLEFIELDS.find((b) => b.id === fieldId) ?? TRAINING_BATTLEFIELDS[0];
  const buff = TRAINING_BATTLEFIELD_BUFFS[def.buffId];
  const diff = (overrideDifficulty ?? def.difficulty) as MissionDifficulty;
  const targetLv = Math.max(def.recommendedLv + Math.max(0, diff - def.difficulty) * 2, Math.min(35, Math.round(avgPartyLv) + Math.max(0, diff - 7)));
  const bossTpl = ENEMY_TEMPLATES[def.bossId] ?? Object.values(ENEMY_TEMPLATES)[0];
  const scaleMult = diff > def.difficulty ? 1 + (diff - def.difficulty) * 0.14 : 1;

  const coords = [
    { x: 6, y: 2 },
    { x: 6, y: 1 },
    { x: 6, y: 3 },
    { x: 7, y: 1 },
    { x: 7, y: 3 },
  ];

  const enemies: MissionDef['enemies'] = [
    {
      enemyTemplateId: bossTpl.id,
      name: def.bossCustomName ?? `${bossTpl.name} [연무 교관]`,
      title: def.eraLabel,
      era: bossTpl.era,
      troopClass: bossTpl.defaultClass,
      roleTag: '총수',
      element: bossTpl.element,
      level: targetLv + (diff >= 11 ? 4 : 2),
      isBoss: true,
      equippedSkillIds: bossTpl.equippedSkillIds,
      skillGradeLevel: Math.min(9, Math.max(2, diff)),
      bossSkillMechanicId:
        diff >= 11
          ? 'INFERNO_DOMAIN'
          : diff >= 7
          ? 'THUNDER_JUDGMENT'
          : diff >= 5
          ? 'HEGEMON_BARRIER'
          : undefined,
      x: coords[0].x,
      y: coords[0].y,
    },
    ...def.escortIds.slice(0, 4).map((eid, idx) => {
      const tpl = ENEMY_TEMPLATES[eid] ?? bossTpl;
      return {
        enemyTemplateId: tpl.id,
        name: def.escortCustomNames?.[idx] ?? tpl.name,
        title: def.eraLabel,
        era: tpl.era,
        troopClass: tpl.defaultClass,
        roleTag: (idx % 2 === 0 ? '선봉' : '책사') as '선봉' | '책사',
        element: tpl.element,
        level: targetLv,
        isBoss: false,
        equippedSkillIds: tpl.equippedSkillIds.slice(0, 3),
        skillGradeLevel: Math.min(9, Math.max(1, diff - 1)),
        x: coords[idx + 1].x,
        y: coords[idx + 1].y,
      };
    }),
  ];

  const tiles: TerrainType[][] = Array.from({ length: 5 }, (_, y) =>
    Array.from({ length: 8 }, (_, x) => {
      if (def.terrainFocus === 'FORTRESS' && (x === 2 || x === 5) && (y === 1 || y === 3)) {
        return 'FORTRESS';
      }
      if (def.terrainFocus === 'FOREST' && (x + y) % 3 === 0) return 'FOREST';
      if (def.terrainFocus === 'MOUNTAIN' && (x === 3 || x === 4) && y % 2 === 0) return 'MOUNTAIN';
      if (def.terrainFocus === 'RIVER' && x === 3 && y !== 2) return 'RIVER';
      return 'PLAIN';
    })
  );

  const estTokens = Math.round(def.tokenReward * scaleMult);
  const estGold = Math.round(def.goldReward * scaleMult);

  return {
    id: `training_${def.id}_d${diff}`,
    title: `[연무전 · ${def.eraLabel}] ${def.name}`,
    region: `연무장 특설 전장 · ${buff.name}`,
    category: 'STANDARD',
    type: 'SKIRMISH',
    difficulty: diff,
    recommendedLevel: targetLv,
    weather: def.weather,
    terrainFocus: def.terrainFocus,
    isTrainingBattlefield: true,
    trainingBattlefieldId: def.id,
    trainingBattlefieldBuffId: def.buffId,
    trainingTokenReward: estTokens,
    enemyFormationId: diff >= 10 ? 'PURSUIT' : diff >= 6 ? 'IRON_BUCKET' : diff >= 4 ? 'BAGUA' : 'CRANE',
    tacticalDoctrine: `${buff.name} (${buff.hanja})`,
    tacticalDoctrineDesc: buff.summary,
    bonusDropHint: `전용 재화 [연무 증표] +${estTokens} 확정 드롭`,
    description: `${def.description} (전장 버프: ${buff.summary})`,
    rewardsPreview: {
      gold: estGold,
      fame: 25 + diff * 18,
      stones: Math.max(1, Math.floor(diff / 2)),
      wood: 20 + diff * 12,
      iron: 20 + diff * 12,
      stoneMat: 15 + diff * 10,
      exp: 0,
      lootTier: diff >= 11 ? 'MYTHIC' : diff >= 6 ? 'LEGENDARY' : diff >= 4 ? 'EPIC' : 'RARE',
    },
    enemies,
    tiles,
  };
}

export interface RpgTraitDef {
  id: RpgTraitId;
  name: string;
  hanja: string;
  category: 'OFFENSE' | 'DEFENSE' | 'CONTROL';
  maxLevel: number;
  perLevelBonus: number;
  unitSuffix: string;
  baseTokenCost: number;
  stepTokenCost: number;
  description: string;
}

export const RPG_TRAIT_DEFS: RpgTraitDef[] = [
  {
    id: 'EVADE',
    name: '신법 회피',
    hanja: '閃避',
    category: 'DEFENSE',
    maxLevel: 15,
    perLevelBonus: 1.5,
    unitSuffix: '%',
    baseTokenCost: 18,
    stepTokenCost: 10,
    description: '전 아군 회피율을 올려 적의 공격을 빗겨내게 합니다. (연무 증표 전용)',
  },
  {
    id: 'CRIT_RATE',
    name: '치명타 급소',
    hanja: '致命',
    category: 'OFFENSE',
    maxLevel: 15,
    perLevelBonus: 1.5,
    unitSuffix: '%',
    baseTokenCost: 20,
    stepTokenCost: 12,
    description: '전 아군 치명타 발동 확률을 영구 상승시킵니다. (연무 증표 전용)',
  },
  {
    id: 'CRIT_DMG',
    name: '치명타 피해',
    hanja: '暴傷',
    category: 'OFFENSE',
    maxLevel: 15,
    perLevelBonus: 4,
    unitSuffix: '%',
    baseTokenCost: 22,
    stepTokenCost: 12,
    description: '치명타 적중 시 추가 피해 배율을 영구 증가시킵니다. (연무 증표 전용)',
  },
  {
    id: 'MAG_DEF',
    name: '마법 방어력',
    hanja: '魔防',
    category: 'DEFENSE',
    maxLevel: 20,
    perLevelBonus: 12,
    unitSuffix: '',
    baseTokenCost: 16,
    stepTokenCost: 9,
    description: '적 책사 및 패왕 화공·뇌격 계략 피해를 직접 경감합니다. (연무 증표 전용)',
  },
  {
    id: 'DMG_REDUCTION',
    name: '피해 리덕션',
    hanja: '減傷',
    category: 'DEFENSE',
    maxLevel: 15,
    perLevelBonus: 1.4,
    unitSuffix: '%',
    baseTokenCost: 24,
    stepTokenCost: 14,
    description: '물리·책략 구분 없이 최종 피격 피해를 % 단위로 감소시킵니다. (연무 증표 전용)',
  },
  {
    id: 'STUN_ACCURACY',
    name: '스턴 적중',
    hanja: '震擊',
    category: 'CONTROL',
    maxLevel: 15,
    perLevelBonus: 2.5,
    unitSuffix: '%',
    baseTokenCost: 20,
    stepTokenCost: 11,
    description: '기절·혼란 등 행동불능 제어 효과의 성공률을 상승시킵니다. (연무 증표 전용)',
  },
  {
    id: 'STUN_RESIST',
    name: '스턴 저항',
    hanja: '抗暈',
    category: 'CONTROL',
    maxLevel: 15,
    perLevelBonus: 3,
    unitSuffix: '%',
    baseTokenCost: 18,
    stepTokenCost: 10,
    description: '적의 기절·혼란 상태이상 시도를 높은 확률로 무효화합니다. (연무 증표 전용)',
  },
  {
    id: 'LIFE_STEAL',
    name: '전투 흡혈',
    hanja: '吸血',
    category: 'OFFENSE',
    maxLevel: 12,
    perLevelBonus: 1.0,
    unitSuffix: '%',
    baseTokenCost: 25,
    stepTokenCost: 14,
    description: '공격 및 스킬 적중 시 피해량 일부만큼 아군 병력을 회복합니다. (연무 증표 전용)',
  },
];

export function getRpgTraitUpgradeCost(traitId: RpgTraitId, currentLv: number): number | null {
  const def = RPG_TRAIT_DEFS.find((t) => t.id === traitId);
  if (!def || currentLv >= def.maxLevel) return null;
  return def.baseTokenCost + currentLv * def.stepTokenCost;
}

export function getArmyRpgTraitTotals(
  levels?: Partial<Record<RpgTraitId, number>>
): {
  evadePct: number;
  critRatePct: number;
  critDmgPct: number;
  magDef: number;
  dmgReductionPct: number;
  stunAccuracyPct: number;
  stunResistPct: number;
  lifeStealPct: number;
} {
  const lv = (id: RpgTraitId) => Math.max(0, levels?.[id] ?? 0);
  return {
    evadePct: Math.round(lv('EVADE') * 1.5 * 10) / 10,
    critRatePct: Math.round(lv('CRIT_RATE') * 1.5 * 10) / 10,
    critDmgPct: lv('CRIT_DMG') * 4,
    magDef: lv('MAG_DEF') * 12,
    dmgReductionPct: Math.round(lv('DMG_REDUCTION') * 1.4 * 10) / 10,
    stunAccuracyPct: Math.round(lv('STUN_ACCURACY') * 2.5 * 10) / 10,
    stunResistPct: lv('STUN_RESIST') * 3,
    lifeStealPct: lv('LIFE_STEAL') * 1,
  };
}

export interface HeroStatShopItemDef {
  key: HeroStatShopKey;
  name: string;
  hanja: string;
  perLevelLabel: string;
  perLevelAmount: number;
  maxLevel: number;
  goldCostBase: number;
  fameCostBase: number;
  description: string;
}

export const HERO_STAT_SHOP_ITEMS: HeroStatShopItemDef[] = [
  {
    key: 'STR',
    name: '무력 비전 교범',
    hanja: '武力',
    perLevelLabel: '전 장수 무력 +2',
    perLevelAmount: 2,
    maxLevel: 20,
    goldCostBase: 480,
    fameCostBase: 25,
    description: '구매 즉시 아군 모든 장수의 기본 무력이 영구히 증가합니다.',
  },
  {
    key: 'INT',
    name: '지력 천문 병서',
    hanja: '智力',
    perLevelLabel: '전 장수 지력 +2',
    perLevelAmount: 2,
    maxLevel: 20,
    goldCostBase: 480,
    fameCostBase: 25,
    description: '구매 즉시 아군 모든 장수의 기본 지력이 영구히 증가합니다.',
  },
  {
    key: 'LDR',
    name: '통솔 군령 제요',
    hanja: '統率',
    perLevelLabel: '전 장수 통솔 +2',
    perLevelAmount: 2,
    maxLevel: 20,
    goldCostBase: 480,
    fameCostBase: 25,
    description: '구매 즉시 아군 모든 장수의 기본 통솔이 영구히 증가합니다.',
  },
  {
    key: 'AGI',
    name: '민첩 보법 수련서',
    hanja: '敏捷',
    perLevelLabel: '전 장수 민첩 +2',
    perLevelAmount: 2,
    maxLevel: 20,
    goldCostBase: 480,
    fameCostBase: 25,
    description: '구매 즉시 아군 모든 장수의 기본 민첩이 영구히 증가합니다.',
  },
  {
    key: 'HP',
    name: '강건 군량 정제환',
    hanja: '兵力',
    perLevelLabel: '전 장수 최대 병력 +45',
    perLevelAmount: 45,
    maxLevel: 25,
    goldCostBase: 420,
    fameCostBase: 20,
    description: '구매 즉시 아군 모든 장수의 최대 병력(HP)이 영구 상승합니다.',
  },
  {
    key: 'ATK',
    name: '파갑 벼림 숫돌',
    hanja: '攻擊',
    perLevelLabel: '전 장수 물리 공격 +16',
    perLevelAmount: 16,
    maxLevel: 25,
    goldCostBase: 460,
    fameCostBase: 22,
    description: '구매 즉시 아군 모든 장수의 물리 공격력이 영구 상승합니다.',
  },
  {
    key: 'MAG',
    name: '비책 현현 인장',
    hanja: '策略',
    perLevelLabel: '전 장수 책략 위력 +16',
    perLevelAmount: 16,
    maxLevel: 25,
    goldCostBase: 460,
    fameCostBase: 22,
    description: '구매 즉시 아군 모든 장수의 책략 위력이 영구 상승합니다.',
  },
  {
    key: 'DEF',
    name: '철갑 보강 인장',
    hanja: '防禦',
    perLevelLabel: '전 장수 물리 방어 +14',
    perLevelAmount: 14,
    maxLevel: 25,
    goldCostBase: 440,
    fameCostBase: 20,
    description: '구매 즉시 아군 모든 장수의 물리 방어력이 영구 상승합니다.',
  },
];

export function getHeroStatShopCost(
  key: HeroStatShopKey,
  currentLv: number
): { gold: number; fame: number } | null {
  const def = HERO_STAT_SHOP_ITEMS.find((i) => i.key === key);
  if (!def || currentLv >= def.maxLevel) return null;
  return {
    gold: Math.round(def.goldCostBase * (1 + currentLv * 0.22)),
    fame: Math.round(def.fameCostBase * (1 + currentLv * 0.18)),
  };
}

// ---------------------------------------------------------------------------
// 연무장 목인장 무예 시연 · 총사범 단위 · 전장 숙련 · 일일 교련
// ---------------------------------------------------------------------------

export interface TrainingDummyTierDef {
  id: TrainingDummyTierId;
  name: string;
  hanja: string;
  subtitle: string;
  level: number;
  troopClass: TroopClassId;
  element: ElementType;
  maxHp: number;
  def: number;
  magDef: number;
  evadeRate: number;
  dmgReductionPct: number;
  stunResistPct: number;
  accentColor: string;
  description: string;
}

export const TRAINING_DUMMY_TIERS: Record<TrainingDummyTierId, TrainingDummyTierDef> = {
  WOOD: {
    id: 'WOOD',
    name: '일반 오동 목인장',
    hanja: '木人',
    subtitle: '기본 화력 및 콤보 측정용',
    level: 10,
    troopClass: 'shield_infantry',
    element: 'WOOD',
    maxHp: 3200,
    def: 75,
    magDef: 55,
    evadeRate: 3,
    dmgReductionPct: 0,
    stunResistPct: 0,
    accentColor: '#7BE3B0',
    description: '단단한 오동나무로 깎은 기본 교련 목인입니다. 기본 공격과 스킬 피해량을 쾌적하게 측정합니다.',
  },
  IRON: {
    id: 'IRON',
    name: '철갑 중방패 목인',
    hanja: '鐵壁',
    subtitle: '방어 관통 · 물리 돌파 시험',
    level: 18,
    troopClass: 'shield_infantry',
    element: 'METAL',
    maxHp: 6800,
    def: 175,
    magDef: 95,
    evadeRate: 5,
    dmgReductionPct: 12,
    stunResistPct: 12,
    accentColor: '#93C5FD',
    description: '두꺼운 현철 판금을 두른 중장갑 목인입니다. 방어 관통과 치명타 피해 세팅을 검증합니다.',
  },
  STRATEGIST: {
    id: 'STRATEGIST',
    name: '팔진 성좌 허수아비',
    hanja: '星陣',
    subtitle: '책략 적중 · 마방 돌파 · 회피 시험',
    level: 22,
    troopClass: 'strategist',
    element: 'WATER',
    maxHp: 8500,
    def: 115,
    magDef: 195,
    evadeRate: 14,
    dmgReductionPct: 8,
    stunResistPct: 18,
    accentColor: '#C4B5FD',
    description: '기문둔갑 진기가 깃든 허수아비입니다. 높은 마법 방어와 회피율 상대로 계략·제어 적중을 시험합니다.',
  },
  HEGEMON: {
    id: 'HEGEMON',
    name: '패왕 무신 목인상',
    hanja: '覇王',
    subtitle: '초월Ⅳ~극한Ⅴ 실전 보스 기준',
    level: 28,
    troopClass: 'heavy_cavalry',
    element: 'FIRE',
    maxHp: 16000,
    def: 225,
    magDef: 185,
    evadeRate: 10,
    dmgReductionPct: 18,
    stunResistPct: 30,
    accentColor: '#F59E0B',
    description: '역대 패왕 보스의 내구와 저항을 본뜬 최상급 목인상입니다. 극한 빌드 완성도를 시험하십시오.',
  },
};

export const TRAINING_DUMMY_ORDER: TrainingDummyTierId[] = [
  'WOOD',
  'IRON',
  'STRATEGIST',
  'HEGEMON',
];

export interface TrainingMasteryRewardBundle {
  tokens: number;
  gold: number;
  formationFragments: number;
  fame?: number;
  orbGrade?: OrbGrade;
}

export interface TrainingMasteryRankDef {
  id: string;
  rankIndex: number;
  title: string;
  hanja: string;
  minScore: number;
  accentColor: string;
  summary: string;
  reward: TrainingMasteryRewardBundle;
}

export const TRAINING_MASTERY_RANKS: TrainingMasteryRankDef[] = [
  {
    id: 'rank_1',
    rankIndex: 1,
    title: '입문 수련생',
    hanja: '初學',
    minScore: 0,
    accentColor: '#A8A29E',
    summary: '연무장 병법 수련의 첫걸음을 내디딘 단계',
    reward: { tokens: 15, gold: 400, formationFragments: 2 },
  },
  {
    id: 'rank_2',
    rankIndex: 2,
    title: '정예 교련병',
    hanja: '精銳',
    minScore: 15,
    accentColor: '#7BE3B0',
    summary: '전장 돌파와 특성 연마의 기초를 다진 무인',
    reward: { tokens: 25, gold: 800, formationFragments: 4, orbGrade: 'COMMON' },
  },
  {
    id: 'rank_3',
    rankIndex: 3,
    title: '연무 교두',
    hanja: '敎頭',
    minScore: 40,
    accentColor: '#60A5FA',
    summary: '각 병종과 진형 상성을 실전에 녹여낸 지휘관',
    reward: { tokens: 40, gold: 1400, formationFragments: 6, orbGrade: 'RARE' },
  },
  {
    id: 'rank_4',
    rankIndex: 4,
    title: '팔진 사범',
    hanja: '師範',
    minScore: 80,
    accentColor: '#C084FC',
    summary: '고구려·삼국지 명전투를 섭렵하고 비전을 통달한 사범',
    reward: { tokens: 65, gold: 2400, formationFragments: 10, orbGrade: 'EPIC' },
  },
  {
    id: 'rank_5',
    rankIndex: 5,
    title: '선봉 대도독',
    hanja: '都督',
    minScore: 135,
    accentColor: '#F5B041',
    summary: '세계사 명전투까지 제패하며 전군을 이끄는 대도독',
    reward: { tokens: 95, gold: 3600, formationFragments: 15, orbGrade: 'EPIC' },
  },
  {
    id: 'rank_6',
    rankIndex: 6,
    title: '천하 총사범',
    hanja: '總師',
    minScore: 210,
    accentColor: '#FB7185',
    summary: '극(極) 진형과 극살 병기를 자유자재로 다루는 대가',
    reward: { tokens: 140, gold: 5200, formationFragments: 22, orbGrade: 'LEGENDARY' },
  },
  {
    id: 'rank_7',
    rankIndex: 7,
    title: '무신 지존',
    hanja: '武神',
    minScore: 300,
    accentColor: '#FDE047',
    summary: '천하와 시대를 초월한 연무장 궁극의 경지',
    reward: { tokens: 220, gold: 8500, formationFragments: 35, orbGrade: 'MYTHIC' },
  },
];

export function evaluateTrainingMasteryRank(save: Pick<
  GameSaveState,
  | 'trainingBattlefieldClears'
  | 'rpgTraitLevels'
  | 'unlockedFormations'
  | 'roster'
  | 'heroStatShopLevels'
  | 'trainingDummyRecords'
>): {
  score: number;
  currentRank: TrainingMasteryRankDef;
  nextRank: TrainingMasteryRankDef | null;
  progressPct: number;
  totalClears: number;
  uniqueCleared: number;
  totalTraitLevels: number;
  totalTgSkillsLearned: number;
} {
  const clearsMap = save.trainingBattlefieldClears ?? {};
  const totalClears = Object.values(clearsMap).reduce((sum, n) => sum + Math.max(0, n || 0), 0);
  const uniqueCleared = Object.values(clearsMap).filter((n) => (n || 0) > 0).length;
  const totalTraitLevels = Object.values(save.rpgTraitLevels ?? {}).reduce(
    (sum, n) => sum + Math.max(0, n || 0),
    0
  );
  const totalShopLevels = Object.values(save.heroStatShopLevels ?? {}).reduce(
    (sum, n) => sum + Math.max(0, n || 0),
    0
  );
  const totalTgSkillsLearned = Object.values(save.roster ?? {}).reduce(
    (sum, h) => sum + (h.learnedTrainingSkillIds?.length ?? 0),
    0
  );
  const formationCount = Math.max(0, (save.unlockedFormations?.length ?? 1) - 1);
  const dummyKnockdowns = save.trainingDummyRecords?.totalKnockdowns ?? 0;

  const score =
    totalClears * 3 +
    uniqueCleared * 8 +
    totalTraitLevels * 2 +
    totalShopLevels +
    totalTgSkillsLearned * 2 +
    formationCount * 4 +
    Math.min(20, dummyKnockdowns * 2);

  let currentRank = TRAINING_MASTERY_RANKS[0];
  for (const r of TRAINING_MASTERY_RANKS) {
    if (score >= r.minScore) {
      currentRank = r;
    }
  }
  const nextRank =
    TRAINING_MASTERY_RANKS.find((r) => r.rankIndex === currentRank.rankIndex + 1) ?? null;
  const progressPct = nextRank
    ? Math.min(
        100,
        Math.max(
          0,
          Math.round(
            ((score - currentRank.minScore) / Math.max(1, nextRank.minScore - currentRank.minScore)) *
              100
          )
        )
      )
    : 100;

  return {
    score,
    currentRank,
    nextRank,
    progressPct,
    totalClears,
    uniqueCleared,
    totalTraitLevels,
    totalTgSkillsLearned,
  };
}

export function getTrainingBattlefieldMastery(
  bf: TrainingBattlefieldDef,
  clearsCount: number,
  claims: string[] = []
): {
  clears: number;
  stars: 0 | 1 | 2 | 3;
  firstClaimKey: string;
  masterClaimKey: string;
  firstCleared: boolean;
  firstClaimed: boolean;
  canClaimFirst: boolean;
  masterCleared: boolean;
  masterClaimed: boolean;
  canClaimMaster: boolean;
  firstReward: TrainingMasteryRewardBundle;
  masterReward: TrainingMasteryRewardBundle;
} {
  const clears = Math.max(0, Math.floor(clearsCount || 0));
  const stars: 0 | 1 | 2 | 3 = clears >= 10 ? 3 : clears >= 3 ? 2 : clears >= 1 ? 1 : 0;
  const firstClaimKey = `bf_first_${bf.id}`;
  const masterClaimKey = `bf_master_${bf.id}`;
  const firstCleared = clears >= 1;
  const masterCleared = clears >= 10;
  const firstClaimed = claims.includes(firstClaimKey);
  const masterClaimed = claims.includes(masterClaimKey);

  return {
    clears,
    stars,
    firstClaimKey,
    masterClaimKey,
    firstCleared,
    firstClaimed,
    canClaimFirst: firstCleared && !firstClaimed,
    masterCleared,
    masterClaimed,
    canClaimMaster: masterCleared && !masterClaimed,
    firstReward: {
      tokens: Math.max(12, Math.round(bf.tokenReward * 0.45)),
      gold: Math.max(250, Math.round(bf.goldReward * 0.5)),
      formationFragments: bf.difficulty >= 10 ? 4 : 2,
    },
    masterReward: {
      tokens: Math.max(25, Math.round(bf.tokenReward * 0.8)),
      gold: Math.max(600, Math.round(bf.goldReward * 0.9)),
      formationFragments: bf.difficulty >= 10 ? 8 : 5,
      orbGrade: bf.difficulty >= 11 ? 'EPIC' : 'RARE',
    },
  };
}

export function evaluateBattlefieldReadiness(
  bf: TrainingBattlefieldDef,
  selectedDiff: MissionDifficulty,
  partyAvgLv: number
): {
  recommendedLv: number;
  lvGap: number;
  verdictLabel: string;
  verdictTone: 'DOMINANT' | 'EVEN' | 'TOUGH' | 'DANGER';
} {
  const recommendedLv =
    bf.recommendedLv + Math.max(0, selectedDiff - bf.difficulty) * 2;
  const lvGap = Math.round((partyAvgLv - recommendedLv) * 10) / 10;
  if (lvGap >= 4) {
    return {
      recommendedLv,
      lvGap,
      verdictLabel: '압도 · 유리',
      verdictTone: 'DOMINANT',
    };
  }
  if (lvGap >= -1) {
    return {
      recommendedLv,
      lvGap,
      verdictLabel: '적정 · 호각',
      verdictTone: 'EVEN',
    };
  }
  if (lvGap >= -5) {
    return {
      recommendedLv,
      lvGap,
      verdictLabel: '격전 · 주의',
      verdictTone: 'TOUGH',
    };
  }
  return {
    recommendedLv,
    lvGap,
    verdictLabel: '위험 · 극한',
    verdictTone: 'DANGER',
  };
}

export interface TrainingDailyDrillDef {
  id: TrainingDrillId;
  title: string;
  hanja: string;
  target: number;
  description: string;
  reward: TrainingMasteryRewardBundle;
}

export const TRAINING_DAILY_DRILLS: TrainingDailyDrillDef[] = [
  {
    id: 'drill_dummy',
    title: '목인장 무예 시연',
    hanja: '打木',
    target: 5,
    description: '목인장 무예 시연장에서 5회 이상 타격 연습을 완료하세요.',
    reward: { tokens: 15, gold: 350, formationFragments: 1 },
  },
  {
    id: 'drill_sim',
    title: '병법 모의 전술 분석',
    hanja: '模擬',
    target: 1,
    description: '편제 모의 전장 시뮬레이터를 1회 실행해 전력을 점검하세요.',
    reward: { tokens: 15, gold: 300, formationFragments: 2 },
  },
  {
    id: 'drill_upgrade',
    title: '연무 병법 연마',
    hanja: '研磨',
    target: 1,
    description: '특성강화, 진형 연마, 능력 상점, 보주 각인 중 1회를 실행하세요.',
    reward: { tokens: 15, gold: 300, formationFragments: 1, fame: 40 },
  },
  {
    id: 'drill_battle',
    title: '연무 실전 돌파',
    hanja: '實戰',
    target: 1,
    description: '연무장 특수 전장에 출정해 1회 이상 승리를 거두세요.',
    reward: { tokens: 25, gold: 650, formationFragments: 3, orbGrade: 'COMMON' },
  },
];

export function createEmptyDailyTrainingDrills(): DailyTrainingDrillState {
  return {
    dummyHits: 0,
    simRuns: 0,
    trainingWins: 0,
    upgradesDone: 0,
    claimed: {},
  };
}

export function normalizeDailyTrainingDrills(
  raw?: Partial<DailyTrainingDrillState> | null
): DailyTrainingDrillState {
  const base = createEmptyDailyTrainingDrills();
  if (!raw || typeof raw !== 'object') return base;
  return {
    dummyHits: typeof raw.dummyHits === 'number' && Number.isFinite(raw.dummyHits) ? Math.max(0, Math.floor(raw.dummyHits)) : 0,
    simRuns: typeof raw.simRuns === 'number' && Number.isFinite(raw.simRuns) ? Math.max(0, Math.floor(raw.simRuns)) : 0,
    trainingWins: typeof raw.trainingWins === 'number' && Number.isFinite(raw.trainingWins) ? Math.max(0, Math.floor(raw.trainingWins)) : 0,
    upgradesDone: typeof raw.upgradesDone === 'number' && Number.isFinite(raw.upgradesDone) ? Math.max(0, Math.floor(raw.upgradesDone)) : 0,
    claimed: raw.claimed && typeof raw.claimed === 'object' ? { ...raw.claimed } : {},
  };
}

export function getDailyTrainingDrillProgress(
  drills: DailyTrainingDrillState,
  drillId: TrainingDrillId
): number {
  switch (drillId) {
    case 'drill_dummy':
      return drills.dummyHits;
    case 'drill_sim':
      return drills.simRuns;
    case 'drill_battle':
      return drills.trainingWins;
    case 'drill_upgrade':
      return drills.upgradesDone;
  }
}

