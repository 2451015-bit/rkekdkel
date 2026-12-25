import { ENEMY_TEMPLATES, FORMATIONS, HERO_TEMPLATES, ITEM_TEMPLATES, SKILLS, isMasterEligibleHero } from './gameData';
import {
  FORMATION_GRID_ORDER,
  getFormationDoctrineComputed,
  getHeroMasterCategory,
} from './heroGrowthData';
export { FORMATION_GRID_ORDER };
import { TRAINING_GROUND_SKILL_IDS, TRAINING_GROUND_SKILLS } from './skillExpansionData';
import {
  BossSkillMechanicId,
  CoreStats,
  DailyTrainingDrillState,
  ElementType,
  FormationId,
  GameSaveState,
  HeroInstance,
  HeroStatShopKey,
  InventoryItem,
  MissionDef,
  MissionDifficulty,
  OrbGrade,
  RpgTraitId,
  TerrainType,
  TrainingAttrBookId,
  TrainingAttrStatKey,
  TrainingAttrUnlockKey,
  TrainingBattlefieldBuffId,
  TrainingDrillId,
  TrainingDummyTierId,
  TrainingNurtureInventory,
  TrainingSeasonState,
  TrainingSkillCategoryTag,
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
  bossCustomTitle?: string;
  bossCustomPortraitUrl?: string;
  bossCustomClass?: TroopClassId;
  bossCustomElement?: ElementType;
  bossSkillMechanicId?: BossSkillMechanicId;
  escortIds: string[];
  escortCustomNames?: string[];
  escortOverrides?: Array<{
    name?: string;
    portraitUrl?: string;
    troopClass?: TroopClassId;
    element?: ElementType;
    roleTag?: '선봉' | '책사';
  }>;
  isExtremeApex?: boolean;
  fixedTargetLv?: number;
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
    imageUrl: '/src/assets/images/hero_gongsunzan_manhwa_1798207382212.jpg',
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
    imageUrl: '/src/assets/images/hero_zhugeliang_dynamic_1798200686976.jpg',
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
    imageUrl: '/src/assets/images/hero_caocao_manhwa_1798207378732.jpg',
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
    name: '적벽대전 · 동남풍 화계 진지',
    subtitle: '화공 책략·방어·스턴저항 연마',
    eraCategory: 'THREE_KINGDOMS',
    eraLabel: '삼국지',
    difficulty: 7,
    recommendedLv: 13,
    buffId: 'BUFF_ARCANE_CONDUIT',
    imageUrl: '/src/assets/images/zhouyu_patch_hd_1798127996653.jpg',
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
  {
    id: 'tb_napoleon_austerlitz',
    name: '[세계사] 나폴레옹 · 아우스터리츠 태양 포병전',
    subtitle: '삼제회전 · 프라첸 고지 중앙 돌파 포격',
    eraCategory: 'WORLD_HISTORY',
    eraLabel: '세계사 명전투',
    difficulty: 13,
    recommendedLv: 28,
    buffId: 'BUFF_THUNDER_STRIKE',
    imageUrl: '/src/assets/images/en_huoqubing_1796747275056.jpg',
    weather: 'FOG',
    terrainFocus: 'PLAIN',
    bossId: 'en_hanxin',
    bossCustomName: '나폴레옹 보나파르트',
    bossCustomTitle: '프랑스 제국 황제 · 포병의 신',
    bossCustomPortraitUrl: '/src/assets/images/en_huoqubing_1796747275056.jpg',
    bossCustomClass: 'siege',
    bossCustomElement: 'FIRE',
    bossSkillMechanicId: 'INFERNO_DOMAIN',
    escortIds: ['en_huoqubing', 'en_pangde', 'en_guojia', 'en_taishici'],
    escortCustomNames: ['뮈라 흉갑기병 원수', '다부 제3군단장', '그리보발 야포 총관', '제국 근위 척탄병'],
    tokenReward: 340,
    goldReward: 5400,
    description:
      '짙은 새벽 안개 속에서 프라첸 고지를 꿰뚫어 두 황제의 연합군을 분쇄한 나폴레옹 최고의 명전투입니다. 막대한 연무 증표와 황금을 획득하세요.',
  },
  {
    id: 'tb_qinshihuang_terracotta',
    name: '[고대 황제] 진시황 · 함양 병마용 천하통일전',
    subtitle: '불멸의 철갑군단 · 시황제 절대 방벽 돌파',
    eraCategory: 'WORLD_HISTORY',
    eraLabel: '고대 황제전',
    difficulty: 14,
    recommendedLv: 34,
    buffId: 'BUFF_IRON_CITADEL',
    imageUrl: '/src/assets/images/world_boss_altar_2026_hd_1797867505970.jpg',
    weather: 'CLEAR',
    terrainFocus: 'FORTRESS',
    bossId: 'en_yuanshao',
    bossCustomName: '진시황제 영정',
    bossCustomTitle: '최초의 천하통일 황제 · 시황',
    bossCustomPortraitUrl: '/src/assets/images/world_boss_altar_2026_hd_1797867505970.jpg',
    bossCustomClass: 'shield_infantry',
    bossCustomElement: 'EARTH',
    bossSkillMechanicId: 'HEGEMON_BARRIER',
    escortIds: ['en_baiqi', 'en_lianpo', 'en_huangzhong', 'en_gaoshun'],
    escortCustomNames: ['무안군 백기 [병마용]', '상장군 왕전 [진궁대]', '진나라 강노 총수', '철갑 병마 근위대'],
    tokenReward: 420,
    goldReward: 6800,
    description:
      '육국을 하나로 합친 시황제의 병마용 불멸 군단이 함양성 대전에 집결했습니다. 절대 방벽을 깨고 천하의 보물을 차지하세요.',
  },
  {
    id: 'tb_alexander_gaugamela',
    name: '[세계사] 알렉산더 대왕 · 가우가멜라 팔랑크스 돌격',
    subtitle: '컴패니언 기병 사선 돌파 · 제국 붕괴전',
    eraCategory: 'WORLD_HISTORY',
    eraLabel: '세계사 명전투',
    difficulty: 13,
    recommendedLv: 30,
    buffId: 'BUFF_BLITZ_VANGUARD',
    imageUrl: '/src/assets/images/en_hanxin_1796747273983.jpg',
    weather: 'WIND',
    terrainFocus: 'PLAIN',
    bossId: 'en_huoqubing',
    bossCustomName: '알렉산더 대왕',
    bossCustomTitle: '마케도니아 정복왕 · 무패의 제왕',
    bossCustomPortraitUrl: '/src/assets/images/en_hanxin_1796747273983.jpg',
    bossCustomClass: 'heavy_cavalry',
    bossCustomElement: 'METAL',
    bossSkillMechanicId: 'BLOOD_BERSERK',
    escortIds: ['en_xuchu', 'en_yanliang', 'en_wenchou', 'en_caoren'],
    escortCustomNames: ['팔랑크스 장창 대장', '헤타이로이 기병 선봉', '히파스피스트 근위장', '테살리아 측면 기병'],
    tokenReward: 360,
    goldReward: 5800,
    description:
      '장창 밀집 방진이 적의 정면을 묶고 대왕의 정예 기병이 사선으로 심장부를 꿰뚫는 전설의 가우가멜라 결전입니다.',
  },
  {
    id: 'tb_genghis_steppe',
    name: '[세계사] 칭기즈 칸 · 초원 만리 철기 정복전',
    subtitle: '망구다이 유인 사격 · 천리 기습 포위망',
    eraCategory: 'WORLD_HISTORY',
    eraLabel: '세계사 명전투',
    difficulty: 14,
    recommendedLv: 36,
    buffId: 'BUFF_BLITZ_VANGUARD',
    imageUrl: '/src/assets/images/en_menghuo_1796747252619.jpg',
    weather: 'WIND',
    terrainFocus: 'PLAIN',
    bossId: 'en_xiangyu',
    bossCustomName: '칭기즈 칸 테무친',
    bossCustomTitle: '초원의 대칸 · 정복의 폭풍',
    bossCustomPortraitUrl: '/src/assets/images/en_menghuo_1796747252619.jpg',
    bossCustomClass: 'light_cavalry',
    bossCustomElement: 'FIRE',
    bossSkillMechanicId: 'INFERNO_DOMAIN',
    escortIds: ['en_huoqubing', 'en_taishici', 'en_pangde', 'en_guojia'],
    escortCustomNames: ['수부타이 천리 선봉', '제베 신궁 만호장', '케시크 황금 친위대', '화포 공성 기술관'],
    tokenReward: 450,
    goldReward: 7200,
    description:
      '동서를 가로지른 몽골 철기 만호대와 유인 기마 궁수들의 파상 공세를 견뎌내고 대칸의 천막을 돌파하십시오.',
  },
  {
    id: 'tb_yisunsin_hansando',
    name: '[한국사] 충무공 이순신 · 한산도 학익진 대첩',
    subtitle: '판옥선 집중 포화 · 해상 반달 포위 섬멸',
    eraCategory: 'WORLD_HISTORY',
    eraLabel: '조선 수군전',
    difficulty: 14,
    recommendedLv: 38,
    buffId: 'BUFF_ARCANE_CONDUIT',
    imageUrl: '/src/assets/images/en_ganning_1796747246879.jpg',
    weather: 'WIND',
    terrainFocus: 'RIVER',
    bossId: 'en_sunwu',
    bossCustomName: '충무공 이순신',
    bossCustomTitle: '삼도수군통제사 · 불패의 성웅',
    bossCustomPortraitUrl: '/src/assets/images/en_ganning_1796747246879.jpg',
    bossCustomClass: 'strategist',
    bossCustomElement: 'WATER',
    bossSkillMechanicId: 'FROST_SHACKLE',
    escortIds: ['en_ganning', 'en_huangzhong', 'en_limu', 'en_pangtong'],
    escortCustomNames: ['거북선 돌격대장', '천자총통 화포장', '판옥선 좌익 사령관', '우수영 학익 참모'],
    tokenReward: 480,
    goldReward: 7800,
    description:
      '거센 물살 위 학이 날개를 펴듯 둘러싸는 학익진과 천자총통·거북선 돌격을 정면으로 돌파해야 하는 바다의 대결전입니다.',
  },
  {
    id: 'tb_caesar_pharsalus',
    name: '[세계사] 율리우스 카이사르 · 파르살루스 제국 결전',
    subtitle: '제4열 숨은 창병진 · 로마 내전 종결전',
    eraCategory: 'WORLD_HISTORY',
    eraLabel: '세계사 명전투',
    difficulty: 13,
    recommendedLv: 32,
    buffId: 'BUFF_IRON_CITADEL',
    imageUrl: '/src/assets/images/en_baiqi_1796747273475.jpg',
    weather: 'CLEAR',
    terrainFocus: 'FORTRESS',
    bossId: 'en_baiqi',
    bossCustomName: '율리우스 카이사르',
    bossCustomTitle: '로마 종신 독재관 · 제10군단 총수',
    bossCustomPortraitUrl: '/src/assets/images/en_baiqi_1796747273475.jpg',
    bossCustomClass: 'blade_infantry',
    bossCustomElement: 'EARTH',
    bossSkillMechanicId: 'HEGEMON_BARRIER',
    escortIds: ['en_caoren', 'en_gaoshun', 'en_dianwei', 'en_guojia'],
    escortCustomNames: ['제10군단 기수장', '제4열 필룸 창병장', '베테랑 백인대장', '안토니우스 좌익장'],
    tokenReward: 390,
    goldReward: 6200,
    description:
      '불리한 병력에도 숨겨둔 제4열 정예 창병진으로 대역전승을 거둔 카이사르의 파르살루스 결전입니다.',
  },
  {
    id: 'tb_zhugeliang_apex',
    name: '[역대급 극한] 제갈량 · 오장원 칠성등 절대 팔진도',
    subtitle: '천명 초월 · 와룡 신산 + 사대 책사 총출동 [최고 난이도]',
    eraCategory: 'THREE_KINGDOMS',
    eraLabel: '역대급 극한전',
    difficulty: 15,
    recommendedLv: 65,
    fixedTargetLv: 65,
    isExtremeApex: true,
    buffId: 'BUFF_THUNDER_STRIKE',
    imageUrl: '/src/assets/images/hero_zhugeliang_dynamic_1798200686976.jpg',
    weather: 'FOG',
    terrainFocus: 'MOUNTAIN',
    bossId: 'en_guojia',
    bossCustomName: '제갈량 공명 · 오장원 칠성신군',
    bossCustomTitle: '역대급 극한 · 천명 와룡',
    bossCustomPortraitUrl: '/src/assets/images/hero_zhugeliang_dynamic_1798200686976.jpg',
    bossCustomClass: 'strategist',
    bossCustomElement: 'WATER',
    bossSkillMechanicId: 'THUNDER_JUDGMENT',
    escortIds: ['en_pangtong', 'en_jiangwei', 'en_guojia', 'en_huangzhong'],
    escortOverrides: [
      {
        name: '황월영 · 목우유마 천뢰기관',
        portraitUrl: '/src/assets/images/hero_huangyueying_manhwa_1798208643900.jpg',
        troopClass: 'siege',
        element: 'EARTH',
        roleTag: '책사',
      },
      {
        name: '강유 · 구벌중원 계승자',
        portraitUrl: '/src/assets/images/en_jiangwei_1796747252469.jpg',
        troopClass: 'light_cavalry',
        element: 'WOOD',
        roleTag: '선봉',
      },
      {
        name: '방통 · 연환계 봉추',
        portraitUrl: '/src/assets/images/en_pangtong_1796747251251.jpg',
        troopClass: 'strategist',
        element: 'FIRE',
        roleTag: '책사',
      },
      {
        name: '곽가 · 십승십패 귀재',
        portraitUrl: '/src/assets/images/hero_guojia_manhwa_1798209739151.jpg',
        troopClass: 'strategist',
        element: 'WATER',
        roleTag: '책사',
      },
    ],
    tokenReward: 950,
    goldReward: 18000,
    description:
      '연무장 최강의 역대급 극한 시나리오! 오장원 칠성등을 밝힌 제갈량과 황월영·강유·방통·곽가가 절대 팔진도로 포진합니다. Lv.65 초고난이도 돌파 시 증표 950개·황금 18,000·전설 성혼보주를 획득합니다.',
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
  const computedBaseLv = def.fixedTargetLv
    ? def.fixedTargetLv + Math.max(0, diff - def.difficulty) * 2
    : Math.max(
        def.recommendedLv + Math.max(0, diff - def.difficulty) * 2,
        Math.min(Math.max(35, def.recommendedLv), Math.round(avgPartyLv) + Math.max(0, diff - 7))
      );
  const targetLv = computedBaseLv;
  const bossTpl = ENEMY_TEMPLATES[def.bossId] ?? Object.values(ENEMY_TEMPLATES)[0];
  const scaleMult = diff > def.difficulty ? 1 + (diff - def.difficulty) * 0.14 : 1;

  const coords = [
    { x: 13, y: 2 },
    { x: 12, y: 1 },
    { x: 12, y: 4 },
    { x: 13, y: 1 },
    { x: 13, y: 4 },
  ];

  const enemies: MissionDef['enemies'] = [
    {
      enemyTemplateId: bossTpl.id,
      name: def.bossCustomName ?? `${bossTpl.name} [연무 교관]`,
      title: def.bossCustomTitle ?? def.eraLabel,
      portraitUrl: def.bossCustomPortraitUrl ?? bossTpl.portraitUrl,
      era: bossTpl.era,
      troopClass: def.bossCustomClass ?? bossTpl.defaultClass,
      roleTag: '총수',
      element: def.bossCustomElement ?? bossTpl.element,
      level: targetLv + (def.isExtremeApex ? 6 : diff >= 11 ? 4 : 2),
      isBoss: true,
      equippedSkillIds: bossTpl.equippedSkillIds,
      skillGradeLevel: def.isExtremeApex ? 9 : Math.min(9, Math.max(2, diff)),
      bossSkillMechanicId:
        def.bossSkillMechanicId ??
        (diff >= 11
          ? 'INFERNO_DOMAIN'
          : diff >= 7
          ? 'THUNDER_JUDGMENT'
          : diff >= 5
          ? 'HEGEMON_BARRIER'
          : undefined),
      x: coords[0].x,
      y: coords[0].y,
    },
    ...def.escortIds.slice(0, 4).map((eid, idx) => {
      const tpl = ENEMY_TEMPLATES[eid] ?? bossTpl;
      const ov = def.escortOverrides?.[idx];
      return {
        enemyTemplateId: tpl.id,
        name: ov?.name ?? def.escortCustomNames?.[idx] ?? tpl.name,
        title: def.eraLabel,
        portraitUrl: ov?.portraitUrl ?? tpl.portraitUrl,
        era: tpl.era,
        troopClass: ov?.troopClass ?? tpl.defaultClass,
        roleTag: (ov?.roleTag ?? (idx % 2 === 0 ? '선봉' : '책사')) as '선봉' | '책사',
        element: ov?.element ?? tpl.element,
        level: targetLv + (def.isExtremeApex ? 2 : 0),
        isBoss: false,
        equippedSkillIds: def.isExtremeApex
          ? tpl.equippedSkillIds.slice(0, 4)
          : tpl.equippedSkillIds.slice(0, 3),
        skillGradeLevel: def.isExtremeApex ? 9 : Math.min(9, Math.max(1, diff - 1)),
        x: coords[idx + 1].x,
        y: coords[idx + 1].y,
      };
    }),
  ];

  const tiles: TerrainType[][] = Array.from({ length: 6 }, (_, y) =>
    Array.from({ length: 14 }, (_, x) => {
      if (def.terrainFocus === 'FORTRESS' && (x === 4 || x === 11) && (y === 1 || y === 4)) {
        return 'FORTRESS';
      }
      if (def.terrainFocus === 'FOREST' && (x + y) % 3 === 0) return 'FOREST';
      if (def.terrainFocus === 'MOUNTAIN' && (x === 6 || x === 7) && y % 2 === 0) return 'MOUNTAIN';
      if (def.terrainFocus === 'RIVER' && x === 6 && y !== 2 && y !== 3) return 'RIVER';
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
    enemyFormationId: def.isExtremeApex
      ? 'BAGUA'
      : diff >= 10
      ? 'PURSUIT'
      : diff >= 6
      ? 'IRON_BUCKET'
      : diff >= 4
      ? 'BAGUA'
      : 'CRANE',
    tacticalDoctrine: `${buff.name} (${buff.hanja})`,
    tacticalDoctrineDesc: buff.summary,
    bonusDropHint: def.isExtremeApex
      ? `역대급 극한 드롭 · [연무 증표] +${estTokens} 확정 + 대량 재화`
      : `전용 재화 [연무 증표] +${estTokens} 확정 드롭`,
    description: `${def.description} (전장 버프: ${buff.summary})`,
    rewardsPreview: {
      gold: estGold,
      fame: def.isExtremeApex ? 900 : 25 + diff * 18,
      stones: def.isExtremeApex ? 28 : Math.max(1, Math.floor(diff / 2)),
      wood: def.isExtremeApex ? 650 : 20 + diff * 12,
      iron: def.isExtremeApex ? 650 : 20 + diff * 12,
      stoneMat: def.isExtremeApex ? 520 : 15 + diff * 10,
      exp: 0,
      lootTier: def.isExtremeApex || diff >= 11 ? 'MYTHIC' : diff >= 6 ? 'LEGENDARY' : diff >= 4 ? 'EPIC' : 'RARE',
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
      formationFragments: bf.isExtremeApex ? 12 : bf.difficulty >= 10 ? 4 : 2,
      orbGrade: bf.isExtremeApex ? 'EPIC' : undefined,
    },
    masterReward: {
      tokens: Math.max(25, Math.round(bf.tokenReward * 0.8)),
      gold: Math.max(600, Math.round(bf.goldReward * 0.9)),
      formationFragments: bf.isExtremeApex ? 25 : bf.difficulty >= 10 ? 8 : 5,
      orbGrade: bf.isExtremeApex ? 'LEGENDARY' : bf.difficulty >= 11 ? 'EPIC' : 'RARE',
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

// ---------------------------------------------------------------------------
// 연무장 통합 육성 시스템 (스킬 육성 · 진형 육성 · 속성 육성 · 군장 · 화수분 · 해금)
// ---------------------------------------------------------------------------

export const MAX_TRAINING_FORMATION_LEVEL = 3;
export const MAX_TRAINING_ATTR_RAISE_COUNT = 3;
export const TRAINING_TREASURY_CAP_BASE = 6;
export const TRAINING_FORMATION_SCROLL_SHOP_COST = { gold: 320, tokens: 12 } as const;
export const TRAINING_FORMATION_NURTURE_GOLD_COST = 160;

export const TRAINING_SKILL_CATEGORY_LABELS: Record<Exclude<TrainingSkillCategoryTag, 'ALL'>, string> = {
  ATTACK_BUFF: '공격·증익류',
  STRATAGEM_CONTROL: '책략·제어류',
  DEFENSE_AID: '방어·보조류',
};

export const TRAINING_SKILL_CATEGORY_MAP: Record<string, Exclude<TrainingSkillCategoryTag, 'ALL'>> = {
  tg_rapid_slash: 'ATTACK_BUFF',
  tg_shield_crush: 'ATTACK_BUFF',
  tg_piercing_volley: 'ATTACK_BUFF',
  tg_whirlwind_sweep: 'ATTACK_BUFF',
  tg_ambush_snipe: 'ATTACK_BUFF',
  tg_battle_cry: 'ATTACK_BUFF',
  tg_passive_vanguard: 'ATTACK_BUFF',
  tg_blaze_column: 'STRATAGEM_CONTROL',
  tg_ice_prison: 'STRATAGEM_CONTROL',
  tg_thunder_strike: 'STRATAGEM_CONTROL',
  tg_wind_disrupt: 'STRATAGEM_CONTROL',
  tg_passive_strategist: 'STRATAGEM_CONTROL',
  tg_field_surgery: 'DEFENSE_AID',
  tg_cleanse_rain: 'DEFENSE_AID',
  tg_iron_fortress: 'DEFENSE_AID',
  tg_sp_supply: 'DEFENSE_AID',
  tg_passive_ironwall: 'DEFENSE_AID',
  tg_passive_swiftness: 'DEFENSE_AID',
};

export function getTrainingSkillCategory(skillId: string): Exclude<TrainingSkillCategoryTag, 'ALL'> {
  return TRAINING_SKILL_CATEGORY_MAP[skillId] ?? 'ATTACK_BUFF';
}

export function getTrainingSkillDirectCost(skillId: string): { gold: number; tokens: number } {
  const sk = TRAINING_GROUND_SKILLS[skillId] ?? SKILLS[skillId];
  const grade = sk?.baseGrade ?? 'B';
  if (grade === 'S' || grade === 'SS') return { gold: 420, tokens: 20 };
  if (grade === 'A') return { gold: 280, tokens: 12 };
  return { gold: 180, tokens: 8 };
}

export function getTrainingSkillGlobalUnlockCost(
  skillId: string,
  skillLevel = 1
): { gold: number; tokens: number } {
  const sk = TRAINING_GROUND_SKILLS[skillId] ?? SKILLS[skillId];
  const gradeMult = sk?.baseGrade === 'S' || sk?.baseGrade === 'SS' ? 1.35 : sk?.baseGrade === 'A' ? 1.15 : 1;
  const lv = Math.max(1, skillLevel);
  return {
    gold: Math.round((650 + (lv - 1) * 160) * gradeMult),
    tokens: Math.round((24 + (lv - 1) * 7) * gradeMult),
  };
}

export function getTrainingFormationGlobalUnlockCost(
  _fid: FormationId,
  trainingLevel = 1
): { gold: number; tokens: number } {
  const lv = Math.max(1, trainingLevel);
  return {
    gold: 850 + lv * 380,
    tokens: 28 + lv * 14,
  };
}

export function getTrainingAttrGlobalUnlockCost(
  key: TrainingAttrUnlockKey,
  currentBonusAmount = 0
): { gold: number; tokens: number } {
  if (key === 'fame' || key === 'exp') {
    return {
      gold: 750 + Math.max(0, Math.floor(currentBonusAmount / 2)) * 120,
      tokens: 26 + Math.max(0, Math.floor(currentBonusAmount / 2)) * 5,
    };
  }
  const amt = Math.max(1, currentBonusAmount);
  return {
    gold: 520 + amt * 85,
    tokens: 18 + amt * 4,
  };
}

export function getTrainingArmySystemGlobalUnlockCost(
  system: 'RPG_TRAITS' | 'STAT_SHOP',
  levelsMap?: Record<string, number>
): { gold: number; tokens: number } {
  const totalLv = Object.values(levelsMap ?? {}).reduce((s, n) => s + Math.max(0, n || 0), 0);
  if (system === 'RPG_TRAITS') {
    return {
      gold: 1200 + totalLv * 110,
      tokens: 40 + totalLv * 6,
    };
  }
  return {
    gold: 1100 + totalLv * 95,
    tokens: 36 + totalLv * 5,
  };
}

export interface TrainingAttrBookDef {
  id: TrainingAttrBookId;
  name: string;
  statKey: TrainingAttrUnlockKey;
  tier: 'LOW' | 'MID' | 'HIGH';
  gainAmount: number;
  tagLabel?: string;
  goldCost: number;
  tokenCost: number;
  accentColor: string;
  description: string;
}

export const TRAINING_ATTR_BOOK_DEFS: Record<TrainingAttrBookId, TrainingAttrBookDef> = {
  attr_ldr_low: {
    id: 'attr_ldr_low',
    name: '초급 통솔',
    statKey: 'ldr',
    tier: 'LOW',
    gainAmount: 2,
    goldCost: 160,
    tokenCost: 6,
    accentColor: '#7BE3B0',
    description: '무장의 통솔 속성을 +2 배양합니다. (연무장 전용, 전장 해금 시 전군 반영)',
  },
  attr_ldr_mid: {
    id: 'attr_ldr_mid',
    name: '중급 통솔',
    statKey: 'ldr',
    tier: 'MID',
    gainAmount: 4,
    goldCost: 290,
    tokenCost: 12,
    accentColor: '#60A5FA',
    description: '무장의 통솔 속성을 +4 배양합니다.',
  },
  attr_ldr_high: {
    id: 'attr_ldr_high',
    name: '고급 통솔',
    statKey: 'ldr',
    tier: 'HIGH',
    gainAmount: 6,
    goldCost: 460,
    tokenCost: 20,
    accentColor: '#C084FC',
    description: '무장의 통솔 속성을 +6 대폭 배양합니다.',
  },
  attr_str_low: {
    id: 'attr_str_low',
    name: '초급 무력',
    statKey: 'str',
    tier: 'LOW',
    gainAmount: 2,
    goldCost: 160,
    tokenCost: 6,
    accentColor: '#7BE3B0',
    description: '무장의 무력 속성을 +2 배양합니다.',
  },
  attr_str_mid: {
    id: 'attr_str_mid',
    name: '중급 무력',
    statKey: 'str',
    tier: 'MID',
    gainAmount: 4,
    tagLabel: '국기',
    goldCost: 300,
    tokenCost: 12,
    accentColor: '#60A5FA',
    description: '무장의 무력 속성을 +4 배양합니다.',
  },
  attr_str_high: {
    id: 'attr_str_high',
    name: '고급 무력',
    statKey: 'str',
    tier: 'HIGH',
    gainAmount: 6,
    goldCost: 480,
    tokenCost: 20,
    accentColor: '#C084FC',
    description: '무장의 무력 속성을 +6 대폭 배양합니다.',
  },
  attr_int_low: {
    id: 'attr_int_low',
    name: '초급 지력',
    statKey: 'int',
    tier: 'LOW',
    gainAmount: 2,
    goldCost: 160,
    tokenCost: 6,
    accentColor: '#7BE3B0',
    description: '무장의 지력 속성을 +2 배양합니다.',
  },
  attr_int_mid: {
    id: 'attr_int_mid',
    name: '중급 지력',
    statKey: 'int',
    tier: 'MID',
    gainAmount: 4,
    goldCost: 290,
    tokenCost: 12,
    accentColor: '#60A5FA',
    description: '무장의 지력 속성을 +4 배양합니다.',
  },
  attr_int_high: {
    id: 'attr_int_high',
    name: '고급 지력',
    statKey: 'int',
    tier: 'HIGH',
    gainAmount: 6,
    goldCost: 460,
    tokenCost: 20,
    accentColor: '#C084FC',
    description: '무장의 지력 속성을 +6 대폭 배양합니다.',
  },
  attr_agi_low: {
    id: 'attr_agi_low',
    name: '초급 정치·민첩',
    statKey: 'agi',
    tier: 'LOW',
    gainAmount: 2,
    goldCost: 160,
    tokenCost: 6,
    accentColor: '#7BE3B0',
    description: '무장의 민첩(정치) 속성을 +2 배양합니다.',
  },
  attr_agi_mid: {
    id: 'attr_agi_mid',
    name: '중급 정치·민첩',
    statKey: 'agi',
    tier: 'MID',
    gainAmount: 4,
    goldCost: 290,
    tokenCost: 12,
    accentColor: '#60A5FA',
    description: '무장의 민첩(정치) 속성을 +4 배양합니다.',
  },
  attr_agi_high: {
    id: 'attr_agi_high',
    name: '고급 정치·민첩',
    statKey: 'agi',
    tier: 'HIGH',
    gainAmount: 6,
    goldCost: 460,
    tokenCost: 20,
    accentColor: '#C084FC',
    description: '무장의 민첩(정치) 속성을 +6 대폭 배양합니다.',
  },
  attr_aff_low: {
    id: 'attr_aff_low',
    name: '초급 친화',
    statKey: 'aff',
    tier: 'LOW',
    gainAmount: 10,
    goldCost: 140,
    tokenCost: 5,
    accentColor: '#7BE3B0',
    description: '무장의 친화도를 +10 배양합니다.',
  },
  attr_aff_mid: {
    id: 'attr_aff_mid',
    name: '중급 친화',
    statKey: 'aff',
    tier: 'MID',
    gainAmount: 20,
    goldCost: 250,
    tokenCost: 10,
    accentColor: '#60A5FA',
    description: '무장의 친화도를 +20 배양합니다.',
  },
  attr_aff_high: {
    id: 'attr_aff_high',
    name: '고급 친화',
    statKey: 'aff',
    tier: 'HIGH',
    gainAmount: 35,
    goldCost: 390,
    tokenCost: 16,
    accentColor: '#C084FC',
    description: '무장의 친화도를 +35 대폭 배양합니다.',
  },
  attr_fame_low: {
    id: 'attr_fame_low',
    name: '초급 명성서',
    statKey: 'fame',
    tier: 'LOW',
    gainAmount: 90,
    goldCost: 180,
    tokenCost: 6,
    accentColor: '#FBBF24',
    description: '무장의 연무장 명성 경험치를 +90 올립니다. (횟수 제한 없음)',
  },
  attr_fame_high: {
    id: 'attr_fame_high',
    name: '고급 명성서',
    statKey: 'fame',
    tier: 'HIGH',
    gainAmount: 240,
    goldCost: 360,
    tokenCost: 14,
    accentColor: '#F59E0B',
    description: '무장의 연무장 명성 경험치를 +240 올립니다. (횟수 제한 없음)',
  },
  attr_exp_low: {
    id: 'attr_exp_low',
    name: '초급 경험서',
    statKey: 'exp',
    tier: 'LOW',
    gainAmount: 650,
    goldCost: 150,
    tokenCost: 5,
    accentColor: '#34D399',
    description: '무장의 경험치를 +650 올립니다. (횟수 제한 없음)',
  },
  attr_exp_high: {
    id: 'attr_exp_high',
    name: '고급 경험서',
    statKey: 'exp',
    tier: 'HIGH',
    gainAmount: 1800,
    goldCost: 320,
    tokenCost: 12,
    accentColor: '#10B981',
    description: '무장의 경험치를 +1,800 올립니다. (횟수 제한 없음)',
  },
};

export const TRAINING_ATTR_BOOK_ORDER: TrainingAttrBookId[] = [
  'attr_str_mid',
  'attr_ldr_low',
  'attr_int_mid',
  'attr_int_high',
  'attr_agi_mid',
  'attr_aff_low',
  'attr_aff_high',
  'attr_ldr_mid',
  'attr_ldr_high',
  'attr_str_low',
  'attr_str_high',
  'attr_agi_low',
  'attr_agi_high',
  'attr_aff_mid',
  'attr_fame_low',
  'attr_fame_high',
  'attr_exp_low',
  'attr_exp_high',
];

/**
 * 병서 육성 속성(장수육성 bookBonusStats + attrKeywords)과 동기화되어 이미 육성한 횟수를 계산합니다.
 * 무장의 각 핵심 속성(통솔·무력·지력·정치/민첩)은 합산 최대 3회까지 키울 수 있습니다.
 */
export function getSyncedHeroBookAttrRaises(
  hero: Pick<HeroInstance, 'bookBonusStats' | 'attrKeywords' | 'trainingAttrCounts'>,
  stat: TrainingAttrStatKey
): {
  syncedBookRaises: number;
  trainingRaises: number;
  totalRaises: number;
  remainingRaises: number;
  maxRaises: number;
} {
  const maxRaises = MAX_TRAINING_ATTR_RAISE_COUNT;
  if (stat === 'aff') {
    const trainingRaises = Math.max(0, Math.floor(hero.trainingAttrCounts?.aff ?? 0));
    const totalRaises = Math.min(maxRaises, trainingRaises);
    return {
      syncedBookRaises: 0,
      trainingRaises,
      totalRaises,
      remainingRaises: Math.max(0, maxRaises - totalRaises),
      maxRaises,
    };
  }

  const bookStatVal = Math.max(0, hero.bookBonusStats?.[stat] ?? 0);
  const kwStatVal = (hero.attrKeywords ?? [])
    .filter((k) => k.statKey === stat)
    .reduce((sum, k) => sum + Math.max(0, k.bonus), 0);
  const totalBookStat = bookStatVal + kwStatVal;
  const syncedBookRaises = totalBookStat <= 0 ? 0 : Math.min(maxRaises, Math.ceil(totalBookStat / 4));
  const trainingRaises = Math.max(0, Math.floor(hero.trainingAttrCounts?.[stat] ?? 0));
  const totalRaises = Math.min(maxRaises, syncedBookRaises + trainingRaises);

  return {
    syncedBookRaises,
    trainingRaises,
    totalRaises,
    remainingRaises: Math.max(0, maxRaises - totalRaises),
    maxRaises,
  };
}

export function getHeroTrainingAttrBonusForScope(
  hero: Pick<
    HeroInstance,
    'trainingAttrBonusStats' | 'trainingAttrGlobalUnlocked' | 'trainingFameLevel' | 'trainingExpBonus'
  >,
  scope: 'TRAINING' | 'GLOBAL' = 'TRAINING'
): CoreStats & { aff: number; fameLevelBonus: number; expPowerPct: number } {
  const bonus = hero.trainingAttrBonusStats ?? {};
  const unlocked = hero.trainingAttrGlobalUnlocked ?? {};
  const allow = (k: TrainingAttrUnlockKey) => scope === 'TRAINING' || Boolean(unlocked[k]);
  const fameLv = allow('fame') ? Math.max(0, Math.floor(hero.trainingFameLevel ?? 0)) : 0;
  const expCount = allow('exp') ? Math.max(0, Math.floor(hero.trainingExpBonus ?? 0)) : 0;

  return {
    str: allow('str') ? Math.max(0, bonus.str ?? 0) : 0,
    int: allow('int') ? Math.max(0, bonus.int ?? 0) : 0,
    ldr: allow('ldr') ? Math.max(0, bonus.ldr ?? 0) : 0,
    agi: allow('agi') ? Math.max(0, bonus.agi ?? 0) : 0,
    aff: allow('aff') ? Math.max(0, bonus.aff ?? 0) : 0,
    fameLevelBonus: fameLv,
    expPowerPct: Math.min(25, Math.floor(expCount / 600) * 1.5),
  };
}

export function getEffectiveHeroFormationTierForScope(
  hero: Pick<HeroInstance, 'trainingFormationLevels' | 'trainingGlobalUnlockedFormations'>,
  fid: FormationId,
  unlockedFormations: FormationId[],
  globalFormationLevels: Partial<Record<FormationId, number>>,
  scope: 'TRAINING' | 'GLOBAL' = 'TRAINING'
): number {
  const baseLv = unlockedFormations.includes(fid) ? Math.max(1, globalFormationLevels[fid] ?? 1) : 0;
  const tgLv = Math.max(0, Math.floor(hero.trainingFormationLevels?.[fid] ?? 0));
  if (scope === 'GLOBAL') {
    const isGlobalUnlocked = Boolean(hero.trainingGlobalUnlockedFormations?.includes(fid));
    return isGlobalUnlocked ? Math.max(baseLv, tgLv) : baseLv;
  }
  return Math.max(baseLv, tgLv);
}

export function getHeroActiveTrainingSkillIdsForScope(
  hero: Pick<HeroInstance, 'equippedTrainingSkillIds' | 'trainingGlobalUnlockedSkillIds'>,
  scope: 'TRAINING' | 'GLOBAL' = 'TRAINING'
): string[] {
  const equipped = hero.equippedTrainingSkillIds ?? [];
  if (scope === 'TRAINING') return [...equipped];
  const unlocked = new Set(hero.trainingGlobalUnlockedSkillIds ?? []);
  return equipped.filter((sid) => unlocked.has(sid));
}

export function deduplicateSkillIdsPreservingOrder(skillIds: string[]): string[] {
  const seenIds = new Set<string>();
  const seenTemplates = new Set<string>();
  const result: string[] = [];
  for (const sid of skillIds) {
    if (!sid || seenIds.has(sid)) continue;
    const tplId = SKILLS[sid]?.sharedEffectTemplateId;
    if (tplId && seenTemplates.has(tplId)) continue;
    seenIds.add(sid);
    if (tplId) seenTemplates.add(tplId);
    result.push(sid);
  }
  return result;
}

export function createDefaultTrainingNurtureInventory(): TrainingNurtureInventory {
  return {
    formationScrolls: {
      SQUARE: 1,
      CRANE: 2,
      HEXAGRAM: 1,
      SNAKE: 2,
      ARROW: 1,
    },
    attrBooks: {
      attr_str_mid: 1,
      attr_ldr_low: 6,
      attr_int_mid: 1,
      attr_int_high: 1,
      attr_agi_mid: 1,
      attr_aff_low: 5,
      attr_aff_high: 2,
      attr_fame_low: 2,
      attr_exp_low: 3,
    },
  };
}

export function normalizeTrainingNurtureInventory(
  raw?: Partial<TrainingNurtureInventory> | null
): TrainingNurtureInventory {
  if (!raw || typeof raw !== 'object') {
    return createDefaultTrainingNurtureInventory();
  }
  const formationScrolls: Partial<Record<FormationId, number>> = {};
  for (const fid of FORMATION_GRID_ORDER) {
    const val = Number(raw.formationScrolls?.[fid] ?? 0);
    if (Number.isFinite(val) && val > 0) {
      formationScrolls[fid] = Math.floor(val);
    }
  }
  const attrBooks: Partial<Record<TrainingAttrBookId, number>> = {};
  for (const bid of Object.keys(TRAINING_ATTR_BOOK_DEFS) as TrainingAttrBookId[]) {
    const val = Number(raw.attrBooks?.[bid] ?? 0);
    if (Number.isFinite(val) && val > 0) {
      attrBooks[bid] = Math.floor(val);
    }
  }
  return { formationScrolls, attrBooks };
}

export function createDefaultTrainingSeasonState(
  roster: Record<string, HeroInstance> = {},
  deployedIds: string[] = []
): TrainingSeasonState {
  const rosterKeys = Object.keys(roster);
  const firstSquad = deployedIds.filter((id) => Boolean(roster[id])).slice(0, 5);
  const fallbackSquad = firstSquad.length > 0 ? firstSquad : rosterKeys.slice(0, 5);
  return {
    weekIndex: 1,
    activeWeekTab: 'CURRENT',
    activeSquadTab: 1,
    squads: {
      1: fallbackSquad,
      2: rosterKeys.slice(0, 5),
      3: rosterKeys.slice(0, 4),
      4: rosterKeys.slice(0, 4),
    },
    seasonBuffIds: [
      'BUFF_BLITZ_VANGUARD',
      'BUFF_ARCANE_CONDUIT',
      'BUFF_IRON_CITADEL',
      'BUFF_THUNDER_STRIKE',
    ],
    lastResetDay: 1,
    treasuryClaimCount: 1,
    treasuryCap: TRAINING_TREASURY_CAP_BASE,
    customSkillCategories: [
      { id: 'custom_1', name: '커스텀 분류1', skillIds: [] },
    ],
    savedPlans: [],
  };
}

export function normalizeTrainingSeasonState(
  raw: Partial<TrainingSeasonState> | undefined | null,
  roster: Record<string, HeroInstance> = {},
  deployedIds: string[] = []
): TrainingSeasonState {
  const def = createDefaultTrainingSeasonState(roster, deployedIds);
  if (!raw || typeof raw !== 'object') return def;

  const normalizeSquadList = (arr: unknown, fb: string[]) => {
    if (!Array.isArray(arr)) return fb;
    const filtered = arr.filter((id): id is string => typeof id === 'string' && Boolean(roster[id]));
    return filtered.length > 0 ? filtered.slice(0, 5) : fb;
  };

  return {
    weekIndex: typeof raw.weekIndex === 'number' && raw.weekIndex >= 1 ? Math.floor(raw.weekIndex) : 1,
    activeWeekTab: raw.activeWeekTab === 'LAST' ? 'LAST' : 'CURRENT',
    activeSquadTab:
      raw.activeSquadTab === 2 || raw.activeSquadTab === 3 || raw.activeSquadTab === 4
        ? raw.activeSquadTab
        : 1,
    squads: {
      1: normalizeSquadList(raw.squads?.[1], def.squads[1]),
      2: normalizeSquadList(raw.squads?.[2], def.squads[2]),
      3: normalizeSquadList(raw.squads?.[3], def.squads[3]),
      4: normalizeSquadList(raw.squads?.[4], def.squads[4]),
    },
    seasonBuffIds:
      Array.isArray(raw.seasonBuffIds) && raw.seasonBuffIds.length > 0
        ? raw.seasonBuffIds.slice(0, 4)
        : def.seasonBuffIds,
    lastResetDay:
      typeof raw.lastResetDay === 'number' && raw.lastResetDay >= 1
        ? Math.floor(raw.lastResetDay)
        : 1,
    treasuryClaimCount:
      typeof raw.treasuryClaimCount === 'number' && raw.treasuryClaimCount >= 0
        ? Math.floor(raw.treasuryClaimCount)
        : 1,
    treasuryCap:
      typeof raw.treasuryCap === 'number' && raw.treasuryCap >= 1
        ? Math.floor(raw.treasuryCap)
        : TRAINING_TREASURY_CAP_BASE,
    customSkillCategories:
      Array.isArray(raw.customSkillCategories) && raw.customSkillCategories.length > 0
        ? raw.customSkillCategories.map((c, idx) => ({
            id: typeof c.id === 'string' && c.id ? c.id : `custom_${idx + 1}`,
            name: typeof c.name === 'string' && c.name ? c.name : `커스텀 분류${idx + 1}`,
            skillIds: Array.isArray(c.skillIds)
              ? c.skillIds.filter((sid): sid is string => typeof sid === 'string' && TRAINING_GROUND_SKILL_IDS.includes(sid))
              : [],
          }))
        : def.customSkillCategories,
    savedPlans: Array.isArray(raw.savedPlans) ? raw.savedPlans.slice(0, 8) : [],
  };
}

export interface MilitaryCommandBreakdownRow {
  source: string;
  atkBonus: number;
  bowAtkBonus: number;
  defBonus: number;
  bowDefBonus: number;
}

/**
 * IMG_8764 [군장 획득] 모달 표 데이터 산출 (병부, 진형, 레벨, 명장, 전선, 전마, 지휘 스킬, 전장 스킬)
 */
export function getMilitaryCommandBreakdown(
  hero: HeroInstance,
  save: Pick<
    GameSaveState,
    | 'inventory'
    | 'unlockedFormations'
    | 'formationLevels'
    | 'formationDoctrineStates'
  >,
  scope: 'TRAINING' | 'GLOBAL' = 'TRAINING'
): {
  rows: MilitaryCommandBreakdownRow[];
  totals: { atkBonus: number; bowAtkBonus: number; defBonus: number; bowDefBonus: number };
} {
  const tpl = HERO_TEMPLATES[hero.id];
  const invById = new Map<string, InventoryItem>();
  for (const it of save.inventory ?? []) invById.set(it.instanceId, it);

  const getSlotBonuses = (slotKey: keyof HeroInstance['equippedItems']) => {
    const instId = hero.equippedItems?.[slotKey];
    if (!instId) return { atk: 0, bowAtk: 0, def: 0, bowDef: 0 };
    const item = invById.get(instId);
    const itemTpl = item ? ITEM_TEMPLATES[item.templateId] : undefined;
    if (!itemTpl) return { atk: 0, bowAtk: 0, def: 0, bowDef: 0 };
    const lvScale = 1 + (item?.upgradeLevel ?? 0) * 0.1;
    const baseAtk = Math.round((itemTpl.baseStats.atk ?? 0) * lvScale);
    const baseDef = Math.round((itemTpl.baseStats.def ?? 0) * lvScale);
    const isBow = itemTpl.weaponType === 'BOW' || itemTpl.weaponType === 'CROSSBOW' || itemTpl.grantsTroopClass === 'archer' || itemTpl.grantsTroopClass === 'crossbowman';
    return {
      atk: isBow ? Math.round(baseAtk * 0.2) : Math.round(baseAtk * 0.45),
      bowAtk: isBow ? Math.round(baseAtk * 0.5) : Math.round((itemTpl.baseStats.agi ?? 0) * 0.8),
      def: Math.round(baseDef * 0.45),
      bowDef: isBow ? Math.round(baseDef * 0.5) : Math.round(baseDef * 0.35),
    };
  };

  // 1. 병부 (TROOP + WEAPON)
  const troopSlot = getSlotBonuses('TROOP');
  const wpnSlot = getSlotBonuses('WEAPON');
  const byeongbuRow: MilitaryCommandBreakdownRow = {
    source: '병부',
    atkBonus: troopSlot.atk + wpnSlot.atk + (hero.troopClass === 'archer' || hero.troopClass === 'crossbowman' ? 0 : 12),
    bowAtkBonus: troopSlot.bowAtk + wpnSlot.bowAtk + (hero.troopClass === 'archer' || hero.troopClass === 'crossbowman' ? 30 : 0),
    defBonus: troopSlot.def + wpnSlot.def + (hero.troopClass === 'shield_infantry' ? 18 : 6),
    bowDefBonus: troopSlot.bowDef + wpnSlot.bowDef + (hero.troopClass === 'archer' || hero.troopClass === 'crossbowman' ? 30 : 10),
  };

  // 2. 진형
  const fid = hero.formationId ?? 'PURSUIT';
  const effFormLv = getEffectiveHeroFormationTierForScope(
    hero,
    fid,
    save.unlockedFormations ?? ['PURSUIT'],
    save.formationLevels ?? {},
    scope
  );
  const doc = getFormationDoctrineComputed(
    fid,
    save.formationDoctrineStates,
    { ...(save.formationLevels ?? {}), [fid]: Math.max(1, effFormLv) }
  );
  const formScale = Math.max(1, effFormLv);
  const formationRow: MilitaryCommandBreakdownRow = {
    source: '진형',
    atkBonus: doc.atkBonus + formScale * 2,
    bowAtkBonus: doc.bowAtkBonus + formScale * 2,
    defBonus: doc.defBonus + formScale * 2,
    bowDefBonus: doc.bowDefBonus + formScale * 2,
  };

  // 3. 레벨 (+ 연무장 명성/경험 육성 반영)
  const trainingAttr = getHeroTrainingAttrBonusForScope(hero, scope);
  const effectiveLv = hero.level + trainingAttr.fameLevelBonus;
  const levelRow: MilitaryCommandBreakdownRow = {
    source: '레벨',
    atkBonus: Math.floor(effectiveLv / 2),
    bowAtkBonus: Math.floor(effectiveLv / 2),
    defBonus: Math.floor(effectiveLv / 3),
    bowDefBonus: Math.floor(effectiveLv / 3),
  };

  // 4. 명장
  const cat = getHeroMasterCategory(hero.id);
  const gongsunRank = cat === 'SKILL_AND_RANK' && isMasterEligibleHero(hero.id) ? Math.max(0, hero.gongsunMasterRank ?? 0) : 0;
  const masterRow: MilitaryCommandBreakdownRow = {
    source: '명장',
    atkBonus: gongsunRank * 4,
    bowAtkBonus: gongsunRank >= 5 ? 20 : gongsunRank * 3,
    defBonus: gongsunRank * 3,
    bowDefBonus: gongsunRank * 3,
  };

  // 5. 전선 (SHIP)
  const shipSlot = getSlotBonuses('SHIP');
  const shipRow: MilitaryCommandBreakdownRow = {
    source: '전선',
    atkBonus: shipSlot.atk,
    bowAtkBonus: shipSlot.bowAtk,
    defBonus: shipSlot.def,
    bowDefBonus: shipSlot.bowDef,
  };

  // 6. 전마 (HORSE)
  const horseSlot = getSlotBonuses('HORSE');
  const horseRow: MilitaryCommandBreakdownRow = {
    source: '전마',
    atkBonus: horseSlot.atk,
    bowAtkBonus: horseSlot.bowAtk,
    defBonus: horseSlot.def,
    bowDefBonus: horseSlot.bowDef,
  };

  // 7. 지휘 스킬 (Passive + Support/Heal skills)
  const activeTrainingIds = getHeroActiveTrainingSkillIdsForScope(hero, scope);
  const fallbackBase = tpl ? [tpl.signatureSkillId] : [];
  const allActiveSkills = deduplicateSkillIdsPreservingOrder([
    ...(hero.baseSkillIds && hero.baseSkillIds.length > 0 ? hero.baseSkillIds : fallbackBase),
    ...(hero.equippedSkillIds ?? []),
    ...activeTrainingIds,
  ]);

  let cmdAtk = 0;
  let cmdBowAtk = 0;
  let cmdDef = 0;
  let cmdBowDef = 0;
  let battleAtk = 0;
  let battleBowAtk = 0;
  let battleDef = 0;
  let battleBowDef = 0;

  for (const sid of allActiveSkills) {
    const sk = SKILLS[sid] ?? TRAINING_GROUND_SKILLS[sid];
    if (!sk) continue;
    const lv = Math.max(1, hero.skillLevels?.[sid] ?? 1);
    if (sk.isPassive || sk.type === 'SUPPORT' || sk.type === 'HEAL') {
      cmdAtk += (sk.passiveStatBonuses?.atkPct ? 2 : 1) + Math.floor(lv / 2);
      cmdDef += (sk.passiveStatBonuses?.defPct ? 2 : 1) + Math.floor(lv / 2);
      if (sk.passiveStatBonuses?.evadeBonus || sk.passiveStatBonuses?.critBonus) {
        cmdBowAtk += 2;
        cmdBowDef += 2;
      }
    } else {
      const isBowSkill = sk.isRangedAttackSkill || sk.range >= 3;
      if (isBowSkill) {
        battleBowAtk += 3 + Math.floor(lv / 2);
      } else {
        battleAtk += 3 + Math.floor(lv / 2);
      }
      battleDef += Math.floor(lv / 3);
      battleBowDef += Math.floor(lv / 3);
    }
  }

  const commandSkillRow: MilitaryCommandBreakdownRow = {
    source: '지휘 스킬',
    atkBonus: cmdAtk,
    bowAtkBonus: cmdBowAtk,
    defBonus: cmdDef,
    bowDefBonus: cmdBowDef,
  };

  const battlefieldSkillRow: MilitaryCommandBreakdownRow = {
    source: '전장 스킬',
    atkBonus: battleAtk,
    bowAtkBonus: battleBowAtk,
    defBonus: battleDef,
    bowDefBonus: battleBowDef,
  };

  const rows = [
    byeongbuRow,
    formationRow,
    levelRow,
    masterRow,
    shipRow,
    horseRow,
    commandSkillRow,
    battlefieldSkillRow,
  ];

  const totals = rows.reduce(
    (acc, r) => ({
      atkBonus: acc.atkBonus + r.atkBonus,
      bowAtkBonus: acc.bowAtkBonus + r.bowAtkBonus,
      defBonus: acc.defBonus + r.defBonus,
      bowDefBonus: acc.bowDefBonus + r.bowDefBonus,
    }),
    { atkBonus: 0, bowAtkBonus: 0, defBonus: 0, bowDefBonus: 0 }
  );

  return { rows, totals };
}

// ---------------------------------------------------------------------------
// 연무장 군사 시장 (보물상자 · 징집령 · 증원령 · 증표 교환)
// ---------------------------------------------------------------------------

export type TrainingMarketBoxId =
  | 'box_exp'
  | 'box_exp_high'
  | 'box_formation'
  | 'box_attr'
  | 'box_attr_high'
  | 'box_skill'
  | 'box_skill_high'
  | 'order_conscript'
  | 'order_reinforce';

export interface TrainingMarketBoxDef {
  id: TrainingMarketBoxId;
  name: string;
  costTokens: number;
  summary: string;
  detailHint: string;
  tier: 'NORMAL' | 'HIGH' | 'ORDER';
  requiresHero?: boolean;
  artType: 'BLUE_CHEST' | 'RED_CHEST' | 'CONSCRIPT' | 'REINFORCE';
}

export const MAX_TRAINING_CONSCRIPT_COUNT = 6;
export const TRAINING_CONSCRIPT_HP_PER_USE = 1000;

export const TRAINING_MARKET_BOXES: TrainingMarketBoxDef[] = [
  {
    id: 'box_exp',
    name: '경험치 상자',
    costTokens: 50,
    summary: '사용 시 육성 가능한 하급 또는 고급 경험서 1개 획득. 구매 후 자동 개봉.',
    detailHint: '초급 경험서(70%) 또는 고급 경험서(30%) 지급',
    tier: 'NORMAL',
    artType: 'BLUE_CHEST',
  },
  {
    id: 'box_exp_high',
    name: '고급 경험치 상자',
    costTokens: 200,
    summary: '사용 시 육성 가능한 고급 경험서 1개 확정 획득. 구매 후 자동 개봉.',
    detailHint: '고급 경험서(+1,800) 1권 확정 지급',
    tier: 'HIGH',
    artType: 'RED_CHEST',
  },
  {
    id: 'box_formation',
    name: '진형 상자',
    costTokens: 150,
    summary: '사용 시 육성 가능한 진형서 1개 획득. 구매 후 자동 개봉.',
    detailHint: '팔진~추행진 중 무작위 진형서 1권 지급',
    tier: 'HIGH',
    artType: 'RED_CHEST',
  },
  {
    id: 'box_attr',
    name: '능력치 상자',
    costTokens: 150,
    summary: '사용 시 육성 가능한 하급 또는 중급 능력치서 1개 획득. 구매 후 자동 개봉.',
    detailHint: '무력·지력·통솔·민첩·친화 하급/중급 서적 1권 지급',
    tier: 'HIGH',
    artType: 'RED_CHEST',
  },
  {
    id: 'box_attr_high',
    name: '고급 능력치 상자',
    costTokens: 500,
    summary: '사용 시 육성 가능한 고급 능력치서 1개 확정 획득. 구매 후 자동 개봉.',
    detailHint: '무력·지력·통솔·민첩·친화 고급(+6/+35) 서적 1권 확정',
    tier: 'HIGH',
    artType: 'RED_CHEST',
  },
  {
    id: 'box_skill',
    name: '스킬 상자',
    costTokens: 100,
    summary: '사용 시 무작위로 연무장 스킬 비서 1개 획득. 구매 후 자동 개봉.',
    detailHint: '연무장 비전 스킬 C~A 등급 비서 1권 지급',
    tier: 'HIGH',
    artType: 'RED_CHEST',
  },
  {
    id: 'box_skill_high',
    name: '고급 스킬 상자',
    costTokens: 300,
    summary: '사용 시 고위 연무장 비전 스킬(A~전설 등급) 1개 획득. 구매 후 자동 개봉.',
    detailHint: '연무장 비전 스킬 A(60%) · S(30%) · 전설(10%) 1권 지급',
    tier: 'HIGH',
    artType: 'RED_CHEST',
  },
  {
    id: 'order_conscript',
    name: '징집령',
    costTokens: 250,
    summary: '특정 장수의 최대 병력 +1,000 상승, 장수당 최대 6회 상승 가능.',
    detailHint: '선택 장수 사병 최대 병력 +1,000 (최대 6회)',
    tier: 'ORDER',
    requiresHero: true,
    artType: 'CONSCRIPT',
  },
  {
    id: 'order_reinforce',
    name: '증원령',
    costTokens: 150,
    summary: '사용 시 위명 +60 및 고급 명성서 1개 획득. 구매 후 자동 개봉.',
    detailHint: '위명 +60 + 고급 명성서(+240) 1권 지급',
    tier: 'ORDER',
    artType: 'REINFORCE',
  },
];

export type TrainingMarketExchangeId = 'gold_to_tokens' | 'fame_to_tokens' | 'tokens_to_fragments';

export interface TrainingMarketExchangeDef {
  id: TrainingMarketExchangeId;
  title: string;
  giveLabel: string;
  getLabel: string;
  goldCost?: number;
  fameCost?: number;
  tokenCost?: number;
  tokenGain?: number;
  fragmentGain?: number;
}

export const TRAINING_MARKET_EXCHANGES: TrainingMarketExchangeDef[] = [
  {
    id: 'gold_to_tokens',
    title: '군자금 연무 증표 조달',
    giveLabel: '은화 1,000',
    getLabel: '연무 증표 +80',
    goldCost: 1000,
    tokenGain: 80,
  },
  {
    id: 'fame_to_tokens',
    title: '위명 휘장 증표 교환',
    giveLabel: '위명 100',
    getLabel: '연무 증표 +60',
    fameCost: 100,
    tokenGain: 60,
  },
  {
    id: 'tokens_to_fragments',
    title: '연무 증표 진형 조각 환전',
    giveLabel: '연무 증표 100',
    getLabel: '진형 조각 +25',
    tokenCost: 100,
    fragmentGain: 25,
  },
];

export function getHeroTrainingTroopBoostHp(hero?: Pick<HeroInstance, 'trainingTroopBoostCount'> | null): number {
  if (!hero) return 0;
  return Math.min(MAX_TRAINING_CONSCRIPT_COUNT, Math.max(0, Math.floor(hero.trainingTroopBoostCount ?? 0))) * TRAINING_CONSCRIPT_HP_PER_USE;
}

const LOW_MID_ATTR_BOOK_IDS: TrainingAttrBookId[] = [
  'attr_ldr_low',
  'attr_ldr_mid',
  'attr_str_low',
  'attr_str_mid',
  'attr_int_low',
  'attr_int_mid',
  'attr_agi_low',
  'attr_agi_mid',
  'attr_aff_low',
  'attr_aff_mid',
];

const HIGH_ATTR_BOOK_IDS: TrainingAttrBookId[] = [
  'attr_ldr_high',
  'attr_str_high',
  'attr_int_high',
  'attr_agi_high',
  'attr_aff_high',
];

export interface TrainingMarketPurchaseOutcome {
  ok: boolean;
  message: string;
  rewardTitle?: string;
  rewardDetail?: string;
  costTokens: number;
  grantedAttrBookId?: TrainingAttrBookId;
  grantedFormationId?: FormationId;
  grantedSkillId?: string;
  grantedSkillGrade?: 'C' | 'B' | 'A' | 'S' | 'LEGEND';
  grantedFame?: number;
  conscriptHeroId?: string;
  conscriptNewCount?: number;
}

export function resolveTrainingMarketBoxRoll(params: {
  boxId: TrainingMarketBoxId;
  trainingTokens: number;
  targetHero?: HeroInstance | null;
  rng?: () => number;
}): TrainingMarketPurchaseOutcome {
  const def = TRAINING_MARKET_BOXES.find((b) => b.id === params.boxId);
  if (!def) {
    return { ok: false, costTokens: 0, message: '유효하지 않은 군사 시장 품목입니다.' };
  }
  if (params.trainingTokens < def.costTokens) {
    return {
      ok: false,
      costTokens: def.costTokens,
      message: `연무 증표가 부족합니다. (필요 ${def.costTokens} / 보유 ${params.trainingTokens})`,
    };
  }
  const rng = params.rng ?? Math.random;
  const pick = <T,>(arr: readonly T[]): T => arr[Math.min(arr.length - 1, Math.floor(rng() * arr.length))];

  switch (def.id) {
    case 'box_exp': {
      const bid: TrainingAttrBookId = rng() < 0.7 ? 'attr_exp_low' : 'attr_exp_high';
      const bDef = TRAINING_ATTR_BOOK_DEFS[bid];
      return {
        ok: true,
        costTokens: def.costTokens,
        grantedAttrBookId: bid,
        rewardTitle: `${bDef.name} ×1`,
        rewardDetail: '연무 육성 서고에 지급되었습니다.',
        message: `[${def.name}] 개봉! [${bDef.name}] 1개를 획득했습니다.`,
      };
    }
    case 'box_exp_high': {
      const bid: TrainingAttrBookId = 'attr_exp_high';
      const bDef = TRAINING_ATTR_BOOK_DEFS[bid];
      return {
        ok: true,
        costTokens: def.costTokens,
        grantedAttrBookId: bid,
        rewardTitle: `${bDef.name} ×1`,
        rewardDetail: '연무 육성 서고에 지급되었습니다.',
        message: `[${def.name}] 개봉! [${bDef.name}] 1개를 획득했습니다.`,
      };
    }
    case 'box_formation': {
      const fid = pick(FORMATION_GRID_ORDER);
      const fname = FORMATIONS[fid]?.name ?? fid;
      return {
        ok: true,
        costTokens: def.costTokens,
        grantedFormationId: fid,
        rewardTitle: `${fname} 진형서 ×1`,
        rewardDetail: '육성 → 진형 탭에서 장수에게 즉시 배양할 수 있습니다.',
        message: `[${def.name}] 개봉! [${fname}] 진형서 1개를 획득했습니다.`,
      };
    }
    case 'box_attr': {
      const bid = pick(LOW_MID_ATTR_BOOK_IDS);
      const bDef = TRAINING_ATTR_BOOK_DEFS[bid];
      return {
        ok: true,
        costTokens: def.costTokens,
        grantedAttrBookId: bid,
        rewardTitle: `${bDef.name} ×1`,
        rewardDetail: '육성 → 속성 탭에서 장수에게 적용할 수 있습니다.',
        message: `[${def.name}] 개봉! [${bDef.name}] 1개를 획득했습니다.`,
      };
    }
    case 'box_attr_high': {
      const bid = pick(HIGH_ATTR_BOOK_IDS);
      const bDef = TRAINING_ATTR_BOOK_DEFS[bid];
      return {
        ok: true,
        costTokens: def.costTokens,
        grantedAttrBookId: bid,
        rewardTitle: `${bDef.name} ×1`,
        rewardDetail: '육성 → 속성 탭에서 장수에게 적용할 수 있습니다.',
        message: `[${def.name}] 개봉! [${bDef.name}] 1개를 획득했습니다.`,
      };
    }
    case 'box_skill': {
      const sid = pick(TRAINING_GROUND_SKILL_IDS);
      const r = rng();
      const grade: 'C' | 'B' | 'A' = r < 0.55 ? 'C' : r < 0.88 ? 'B' : 'A';
      const sName = SKILLS[sid]?.name ?? sid;
      return {
        ok: true,
        costTokens: def.costTokens,
        grantedSkillId: sid,
        grantedSkillGrade: grade,
        rewardTitle: `[${grade}] ${sName} 비서 ×1`,
        rewardDetail: '연무장 비전 서고에 보관되었습니다.',
        message: `[${def.name}] 개봉! [${grade}] ${sName} 비서 1권을 획득했습니다.`,
      };
    }
    case 'box_skill_high': {
      const sid = pick(TRAINING_GROUND_SKILL_IDS);
      const r = rng();
      const grade: 'A' | 'S' | 'LEGEND' = r < 0.6 ? 'A' : r < 0.9 ? 'S' : 'LEGEND';
      const gradeLabel = grade === 'LEGEND' ? '전설' : grade;
      const sName = SKILLS[sid]?.name ?? sid;
      return {
        ok: true,
        costTokens: def.costTokens,
        grantedSkillId: sid,
        grantedSkillGrade: grade,
        rewardTitle: `[${gradeLabel}] ${sName} 비서 ×1`,
        rewardDetail: '연무장 비전 서고에 보관되었습니다.',
        message: `[${def.name}] 개봉! [${gradeLabel}] ${sName} 비서 1권을 획득했습니다.`,
      };
    }
    case 'order_conscript': {
      const hero = params.targetHero;
      if (!hero) {
        return { ok: false, costTokens: def.costTokens, message: '징집령을 적용할 장수를 먼저 선택하세요.' };
      }
      const curCount = Math.max(0, Math.floor(hero.trainingTroopBoostCount ?? 0));
      if (curCount >= MAX_TRAINING_CONSCRIPT_COUNT) {
        const hName = HERO_TEMPLATES[hero.id]?.name ?? hero.id;
        return {
          ok: false,
          costTokens: def.costTokens,
          message: `${hName}은(는) 이미 징집령 최대 ${MAX_TRAINING_CONSCRIPT_COUNT}회에 도달했습니다.`,
        };
      }
      const nextCount = curCount + 1;
      const hName = HERO_TEMPLATES[hero.id]?.name ?? hero.id;
      return {
        ok: true,
        costTokens: def.costTokens,
        conscriptHeroId: hero.id,
        conscriptNewCount: nextCount,
        rewardTitle: `${hName} 최대 병력 +${TRAINING_CONSCRIPT_HP_PER_USE.toLocaleString()}`,
        rewardDetail: `징집령 누적 ${nextCount}/${MAX_TRAINING_CONSCRIPT_COUNT}회 (총 +${(nextCount * TRAINING_CONSCRIPT_HP_PER_USE).toLocaleString()})`,
        message: `[징집령] 적용! ${hName}의 연무장 최대 병력이 +${TRAINING_CONSCRIPT_HP_PER_USE.toLocaleString()} 상승했습니다. (${nextCount}/${MAX_TRAINING_CONSCRIPT_COUNT})`,
      };
    }
    case 'order_reinforce': {
      return {
        ok: true,
        costTokens: def.costTokens,
        grantedFame: 60,
        grantedAttrBookId: 'attr_fame_high',
        rewardTitle: '위명 +60 & 고급 명성서 ×1',
        rewardDetail: '위명과 연무 육성 서고에 즉시 지급되었습니다.',
        message: '[증원령] 발동! 위명 +60과 고급 명성서 1권을 획득했습니다.',
      };
    }
  }
}


