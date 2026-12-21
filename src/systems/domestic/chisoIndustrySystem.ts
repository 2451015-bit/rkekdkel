import {
  BuildingId,
  ChisoIndustryState,
  ChisoMaterialRarity,
  ChisoPrimaryFieldId,
  ChisoWorkshopId,
  GameSaveState,
} from '../../types/game';
import { HERO_TEMPLATES } from '../../data/gameData';
import { evaluateGukgiBenefits } from './gukgiBenefitSystem';
import { normalizeStableFeedStorage } from './stableFeedSystem';
import { normalizeNationalMilitary } from '../military/militarySystem';

export interface ChisoMaterialDef {
  id: string;
  name: string;
  source: ChisoPrimaryFieldId | ChisoWorkshopId;
  rarity: ChisoMaterialRarity;
  unitLabel: string;
  sellGold: number;
  /** 상단 군량 환산 시 기본 가치 (요리/식재료) */
  rationValue?: number;
  /** 사기 보너스 (요리 군량 편입 시) */
  moraleBonus?: number;
  /** 말 사료 전환 가능 시 유형 */
  feedType?: 'HAY' | 'OAT' | 'PREMIUM';
  /** 가구·보석 관저 배치 버프 */
  furnishingBuff?: {
    dailyGold?: number;
    dailyFood?: number;
    dailyOrder?: number;
    dailySupport?: number;
    moraleBonus?: number;
    label: string;
  };
  /** 헌상 시 위명 보너스 (보석세공품) */
  tributeFame?: number;
  usageTag: string;
  desc: string;
}

export interface ChisoPrimaryFieldDef {
  id: ChisoPrimaryFieldId;
  name: string;
  hanja: string;
  color: string;
  bgHex: string;
  borderHex: string;
  buildingId: BuildingId;
  dailyLimit: number;
  goldCost: number;
  recommendedJobs: string[];
  desc: string;
  drops: Array<{ materialId: string; minQty: number; maxQty: number; chance: number }>;
  coreResourceBonus: { key: 'food' | 'wood' | 'iron' | 'stone' | 'herbs'; amount: number };
}

export interface ChisoWorkshopMetaDef {
  id: ChisoWorkshopId;
  name: string;
  hanja: string;
  color: string;
  desc: string;
}

export interface ChisoIndustryRecipeDef {
  id: string;
  workshop: ChisoWorkshopId;
  name: string;
  outputId: string;
  outputQty: number;
  materials: Record<string, number>;
  goldCost: number;
  requiredWorkshopLv: number;
  expReward: number;
  tag: string;
  summary: string;
}

export const CHISO_PRIMARY_FIELD_ORDER: ChisoPrimaryFieldId[] = [
  'AGRICULTURE',
  'LIVESTOCK',
  'FISHING',
  'MINING',
  'FORESTRY',
];

export const CHISO_WORKSHOP_ORDER: ChisoWorkshopId[] = [
  'COOKING',
  'JEWELRY',
  'FURNITURE',
];

export const CHISO_WORKSHOP_META: Record<ChisoWorkshopId, ChisoWorkshopMetaDef> = {
  COOKING: {
    id: 'COOKING',
    name: '요리 작업',
    hanja: '炊事料理',
    color: '#F59E0B',
    desc: '농업·축산·어류 재료를 조리해 군량 환산 효율이 높은 요리와 전군 보양식을 만듭니다.',
  },
  JEWELRY: {
    id: 'JEWELRY',
    name: '보석 세공',
    hanja: '玉石細工',
    color: '#C084FC',
    desc: '광산 원석·옥석·비취와 어류 진주를 세공해 고가 교역품, 위명 헌상품, 장식 보물을 만듭니다.',
  },
  FURNITURE: {
    id: 'FURNITURE',
    name: '가구 제작',
    hanja: '木工家具',
    color: '#60A5FA',
    desc: '벌목 목재와 축산 가죽·양모, 광산 금속·옥석을 조합해 치소 관저 버프 가구를 만듭니다.',
  },
};

export const CHISO_MATERIALS: ChisoMaterialDef[] = [
  // 1. 농업 (AGRICULTURE)
  {
    id: 'mat_agri_rice',
    name: '정선 벼·쌀',
    source: 'AGRICULTURE',
    rarity: 'COMMON',
    unitLabel: '되',
    sellGold: 12,
    rationValue: 22,
    feedType: 'HAY',
    usageTag: '→ 요리 · 군량 · 건초',
    desc: '둔전 농장에서 수확한 기본 양곡입니다.',
  },
  {
    id: 'mat_agri_barley',
    name: '귀리·보리 곡물',
    source: 'AGRICULTURE',
    rarity: 'COMMON',
    unitLabel: '되',
    sellGold: 14,
    rationValue: 18,
    feedType: 'OAT',
    usageTag: '→ 요리 · 귀리 사료',
    desc: '군량 보충과 말 사료 가공에 모두 알맞은 잡곡입니다.',
  },
  {
    id: 'mat_agri_veg',
    name: '신선 채소·파·마늘',
    source: 'AGRICULTURE',
    rarity: 'COMMON',
    unitLabel: '단',
    sellGold: 15,
    rationValue: 16,
    usageTag: '→ 요리',
    desc: '탕요리와 볶음 요리의 풍미를 살리는 농산 채소입니다.',
  },
  {
    id: 'mat_agri_herb',
    name: '정선 약초·생강',
    source: 'AGRICULTURE',
    rarity: 'FINE',
    unitLabel: '뿌리',
    sellGold: 28,
    rationValue: 14,
    usageTag: '→ 약선 요리 · 특제 사료',
    desc: '보양 약선탕과 명마 특제 사료에 쓰이는 귀한 약재입니다.',
  },
  {
    id: 'mat_agri_hemp',
    name: '삼베·목화 섬유',
    source: 'AGRICULTURE',
    rarity: 'FINE',
    unitLabel: '필',
    sellGold: 26,
    usageTag: '→ 가구(쿠션·천)',
    desc: '가구 침구와 병풍 배접에 쓰이는 천연 섬유입니다.',
  },

  // 2. 축산 (LIVESTOCK)
  {
    id: 'mat_live_meat',
    name: '정선 육류',
    source: 'LIVESTOCK',
    rarity: 'COMMON',
    unitLabel: '근',
    sellGold: 22,
    rationValue: 30,
    usageTag: '→ 육류 요리 · 군량',
    desc: '목장에서 길러 얻은 신선한 고기입니다.',
  },
  {
    id: 'mat_live_egg',
    name: '농장 달걀·오리알',
    source: 'LIVESTOCK',
    rarity: 'COMMON',
    unitLabel: '알',
    sellGold: 10,
    rationValue: 15,
    usageTag: '→ 요리',
    desc: '간편 병영식과 국밥에 자주 쓰이는 식재료입니다.',
  },
  {
    id: 'mat_live_milk',
    name: '신선 우유·유락',
    source: 'LIVESTOCK',
    rarity: 'FINE',
    unitLabel: '병',
    sellGold: 26,
    rationValue: 20,
    feedType: 'OAT',
    usageTag: '→ 고급 요리 · 사료',
    desc: '영양가가 높아 연회 요리와 어린 군마 영양식에 쓰입니다.',
  },
  {
    id: 'mat_live_hide',
    name: '질긴 생가죽',
    source: 'LIVESTOCK',
    rarity: 'FINE',
    unitLabel: '장',
    sellGold: 32,
    usageTag: '→ 가구(의자·안장)',
    desc: '가죽 의자와 수납함 마감에 쓰이는 튼튼한 가죽입니다.',
  },
  {
    id: 'mat_live_wool',
    name: '부드러운 양모',
    source: 'LIVESTOCK',
    rarity: 'RARE',
    unitLabel: '뭉치',
    sellGold: 46,
    usageTag: '→ 고급 가구(침상)',
    desc: '겨울철 고급 침상과 융단 제작에 필수인 양모입니다.',
  },

  // 3. 어류 (FISHING)
  {
    id: 'mat_fish_carp',
    name: '민물 잉어·붕어',
    source: 'FISHING',
    rarity: 'COMMON',
    unitLabel: '마리',
    sellGold: 16,
    rationValue: 24,
    usageTag: '→ 어류 요리 · 군량',
    desc: '치소 인접 강가 어장에서 잡히는 싱싱한 민물고기입니다.',
  },
  {
    id: 'mat_fish_saltfish',
    name: '건염어·말린 생선',
    source: 'FISHING',
    rarity: 'COMMON',
    unitLabel: '두름',
    sellGold: 20,
    rationValue: 34,
    usageTag: '→ 원정 요리 · 군량',
    desc: '소금에 절여 장기 보관이 가능한 군용 어류 식량입니다.',
  },
  {
    id: 'mat_fish_eel',
    name: '강변 장어',
    source: 'FISHING',
    rarity: 'FINE',
    unitLabel: '마리',
    sellGold: 34,
    rationValue: 36,
    usageTag: '→ 보양 요리',
    desc: '원기 회복에 탁월한 중급 보양 수산물입니다.',
  },
  {
    id: 'mat_fish_clam',
    name: '강조개·민물 굴',
    source: 'FISHING',
    rarity: 'FINE',
    unitLabel: '되',
    sellGold: 24,
    rationValue: 26,
    usageTag: '→ 해물 요리',
    desc: '시원한 육수를 내는 조개류 식재료입니다.',
  },
  {
    id: 'mat_fish_pearl',
    name: '담수 진주 원석',
    source: 'FISHING',
    rarity: 'RARE',
    unitLabel: '알',
    sellGold: 72,
    usageTag: '→ 보석 세공',
    desc: '귀한 조개 속에서 채취하는 은은한 빛의 진주입니다.',
  },

  // 4. 광산 (MINING)
  {
    id: 'mat_mine_iron',
    name: '정련 철광석',
    source: 'MINING',
    rarity: 'COMMON',
    unitLabel: '덩이',
    sellGold: 16,
    usageTag: '→ 가구 금속 · 세공',
    desc: '가구의 경첩과 못, 공구 제작에 두루 쓰이는 광석입니다.',
  },
  {
    id: 'mat_mine_copper',
    name: '청동·동광석',
    source: 'MINING',
    rarity: 'COMMON',
    unitLabel: '덩이',
    sellGold: 20,
    usageTag: '→ 보석 세공 · 가구 장식',
    desc: '향로·보석 틀·장식장 테두리에 쓰이는 구리 광석입니다.',
  },
  {
    id: 'mat_mine_coal',
    name: '흑탄·제련 석탄',
    source: 'MINING',
    rarity: 'COMMON',
    unitLabel: '포대',
    sellGold: 14,
    usageTag: '→ 요리 불씨 · 제련',
    desc: '화력을 높여 제련과 대량 취사에 활용됩니다.',
  },
  {
    id: 'mat_mine_jade',
    name: '백옥 원석',
    source: 'MINING',
    rarity: 'FINE',
    unitLabel: '점',
    sellGold: 52,
    usageTag: '→ 보석 세공 · 고급 가구',
    desc: '티 없이 맑아 옥패와 황실 가구 상감에 귀히 쓰입니다.',
  },
  {
    id: 'mat_mine_ruby_jadeite',
    name: '비취·홍옥 원석',
    source: 'MINING',
    rarity: 'RARE',
    unitLabel: '점',
    sellGold: 85,
    usageTag: '→ 최상급 보석 세공',
    desc: '희귀한 색채의 보석 원석으로 명품 장신구의 핵입니다.',
  },

  // 5. 나무작업 / 벌목 (FORESTRY)
  {
    id: 'mat_wood_soft',
    name: '일반 원목·송판',
    source: 'FORESTRY',
    rarity: 'COMMON',
    unitLabel: '토막',
    sellGold: 12,
    usageTag: '→ 기초 가구',
    desc: '다루기 쉬운 기본 건축·가구용 원목입니다.',
  },
  {
    id: 'mat_wood_bamboo',
    name: '마디 대나무',
    source: 'FORESTRY',
    rarity: 'COMMON',
    unitLabel: '대',
    sellGold: 15,
    usageTag: '→ 서안 · 발 · 소가구',
    desc: '가볍고 탄력이 좋아 서안·발·소품 제작에 쓰입니다.',
  },
  {
    id: 'mat_wood_oak',
    name: '참나무 경목',
    source: 'FORESTRY',
    rarity: 'FINE',
    unitLabel: '토막',
    sellGold: 28,
    usageTag: '→ 탁자 · 수납장',
    desc: '결이 단단해 오래 쓰는 탁자와 장식장에 알맞습니다.',
  },
  {
    id: 'mat_wood_redpine',
    name: '적송 거목재',
    source: 'FORESTRY',
    rarity: 'FINE',
    unitLabel: '토막',
    sellGold: 36,
    usageTag: '→ 침상 · 병풍',
    desc: '붉은 무늬가 아름다워 고급 병풍과 침상 제작에 쓰입니다.',
  },
  {
    id: 'mat_wood_incense',
    name: '천년 향나무',
    source: 'FORESTRY',
    rarity: 'RARE',
    unitLabel: '토막',
    sellGold: 62,
    usageTag: '→ 명품 가구 · 보석함',
    desc: '은은한 향을 품어 약장·용상·보석함에 쓰이는 귀목입니다.',
  },

  // 6. 요리작업 결과물 (COOKING)
  {
    id: 'cook_rice_ball',
    name: '치소 영양 주먹밥',
    source: 'COOKING',
    rarity: 'COMMON',
    unitLabel: '그릇',
    sellGold: 48,
    rationValue: 75,
    moraleBonus: 3,
    usageTag: '→ 상단 군량 편입 (75+)',
    desc: '쌀·보리·채소로 지은 든든한 군영 주먹밥입니다.',
  },
  {
    id: 'cook_carp_soup',
    name: '강가 잉어 맑은탕',
    source: 'COOKING',
    rarity: 'COMMON',
    unitLabel: '그릇',
    sellGold: 72,
    rationValue: 115,
    moraleBonus: 5,
    usageTag: '→ 상단 군량 편입 (115+)',
    desc: '잉어와 강조개로 시원하게 우려낸 병영 국물 요리입니다.',
  },
  {
    id: 'cook_jerky_pack',
    name: '양념 구이 육포 꾸러미',
    source: 'COOKING',
    rarity: 'FINE',
    unitLabel: '꾸러미',
    sellGold: 115,
    rationValue: 175,
    moraleBonus: 7,
    usageTag: '→ 상단 군량 편입 (175+)',
    desc: '정선 육류와 건염어를 말려 만든 휴대용 전투 식량입니다.',
  },
  {
    id: 'cook_eel_tonic',
    name: '장어 약선 보양탕',
    source: 'COOKING',
    rarity: 'FINE',
    unitLabel: '그릇',
    sellGold: 165,
    rationValue: 235,
    moraleBonus: 10,
    usageTag: '→ 상단 군량 편입 (235+)',
    desc: '강변 장어와 약초를 고아낸 고급 군영 보양식입니다.',
  },
  {
    id: 'cook_grand_feast',
    name: '산해진미 치소 대연회',
    source: 'COOKING',
    rarity: 'RARE',
    unitLabel: '상',
    sellGold: 295,
    rationValue: 440,
    moraleBonus: 16,
    usageTag: '→ 상단 군량 편입 (440+)',
    desc: '농·축·수산 귀한 재료를 총동원한 최고급 연회 성찬입니다.',
  },

  // 7. 보석세공 결과물 (JEWELRY)
  {
    id: 'jewel_copper_bangle',
    name: '청동 조각 팔찌',
    source: 'JEWELRY',
    rarity: 'COMMON',
    unitLabel: '개',
    sellGold: 105,
    tributeFame: 8,
    usageTag: '→ 매각 · 위명 헌상',
    desc: '동광석과 석탄으로 정교하게 벼려낸 장신구입니다.',
  },
  {
    id: 'jewel_pearl_hairpin',
    name: '은빛 진주 비녀',
    source: 'JEWELRY',
    rarity: 'FINE',
    unitLabel: '개',
    sellGold: 225,
    tributeFame: 18,
    furnishingBuff: { dailyGold: 12, dailySupport: 1, label: '일일 은화 +12 · 민심 +1' },
    usageTag: '→ 관저 장식 · 매각 · 헌상',
    desc: '담수 진주를 세공해 얹은 기품 있는 장신구입니다.',
  },
  {
    id: 'jewel_white_jade_pendant',
    name: '백옥 청운 옥패',
    source: 'JEWELRY',
    rarity: 'FINE',
    unitLabel: '개',
    sellGold: 260,
    tributeFame: 22,
    furnishingBuff: { dailyOrder: 1, dailySupport: 1, moraleBonus: 2, label: '일일 치안 +1 · 민심 +1 · 사기 +2' },
    usageTag: '→ 관저 장식 · 매각 · 헌상',
    desc: '군자의 품격을 상징하는 맑은 백옥 옥패입니다.',
  },
  {
    id: 'jewel_ruby_jadeite_seal',
    name: '비취·홍옥 명문 호부',
    source: 'JEWELRY',
    rarity: 'RARE',
    unitLabel: '개',
    sellGold: 460,
    tributeFame: 40,
    furnishingBuff: { dailyGold: 26, dailyOrder: 2, moraleBonus: 3, label: '일일 은화 +26 · 치안 +2 · 사기 +3' },
    usageTag: '→ 관저 장식 · 매각 · 헌상',
    desc: '비취와 홍옥을 감입한 명품 장식 보물입니다.',
  },
  {
    id: 'jewel_imperial_casket',
    name: '향목 황금 보석함',
    source: 'JEWELRY',
    rarity: 'RARE',
    unitLabel: '함',
    sellGold: 560,
    tributeFame: 52,
    furnishingBuff: { dailyGold: 35, dailyFood: 18, dailySupport: 2, label: '일일 은화 +35 · 군량 +18 · 민심 +2' },
    usageTag: '→ 관저 장식 · 매각 · 헌상',
    desc: '천년 향나무와 진주·백옥·홍옥을 아로새긴 궁중 보석함입니다.',
  },

  // 8. 가구제작 결과물 (FURNITURE)
  {
    id: 'furn_bamboo_desk',
    name: '대나무 서안·책상',
    source: 'FURNITURE',
    rarity: 'COMMON',
    unitLabel: '점',
    sellGold: 95,
    furnishingBuff: { dailyGold: 10, dailyFood: 8, label: '일일 은화 +10 · 군량 +8' },
    usageTag: '→ 치소 관저 배치 버프',
    desc: '시원한 대나무로 짜 정청 업무 효율을 높이는 서안입니다.',
  },
  {
    id: 'furn_oak_table',
    name: '참나무 원목 대탁자',
    source: 'FURNITURE',
    rarity: 'COMMON',
    unitLabel: '점',
    sellGold: 155,
    furnishingBuff: { dailyFood: 18, moraleBonus: 1, label: '일일 군량 +18 · 사기 +1' },
    usageTag: '→ 치소 관저 배치 버프',
    desc: '참나무와 철 경첩으로 튼튼히 만든 연회용 대탁자입니다.',
  },
  {
    id: 'furn_wool_bed',
    name: '양모 평상 침상',
    source: 'FURNITURE',
    rarity: 'FINE',
    unitLabel: '점',
    sellGold: 270,
    furnishingBuff: { dailySupport: 2, dailyOrder: 1, moraleBonus: 2, label: '일일 민심 +2 · 치안 +1 · 사기 +2' },
    usageTag: '→ 치소 관저 배치 버프',
    desc: '양모와 삼베 이불을 얹은 안락한 거처 침상입니다.',
  },
  {
    id: 'furn_redpine_screen',
    name: '적송 조각 병풍',
    source: 'FURNITURE',
    rarity: 'FINE',
    unitLabel: '틀',
    sellGold: 320,
    furnishingBuff: { dailyGold: 22, dailyOrder: 2, label: '일일 은화 +22 · 치안 +2' },
    usageTag: '→ 치소 관저 배치 버프',
    desc: '적송 거목과 가죽 장식을 더한 웅장한 정청 병풍입니다.',
  },
  {
    id: 'furn_incense_cabinet',
    name: '향나무 백옥 약장·보관함',
    source: 'FURNITURE',
    rarity: 'RARE',
    unitLabel: '점',
    sellGold: 480,
    furnishingBuff: { dailyGold: 30, dailyFood: 26, dailySupport: 2, label: '일일 은화 +30 · 군량 +26 · 민심 +2' },
    usageTag: '→ 치소 관저 배치 버프',
    desc: '향나무와 백옥으로 짜 식재와 약재 보존력을 극대화한 수납장입니다.',
  },
];

export const CHISO_MATERIAL_MAP: Record<string, ChisoMaterialDef> = Object.fromEntries(
  CHISO_MATERIALS.map((m) => [m.id, m])
);

export const CHISO_PRIMARY_FIELDS: Record<ChisoPrimaryFieldId, ChisoPrimaryFieldDef> = {
  AGRICULTURE: {
    id: 'AGRICULTURE',
    name: '농업 작업',
    hanja: '農耕',
    color: '#86EFAC',
    bgHex: '#16291D',
    borderHex: '#4CA97E',
    buildingId: 'granary_mill',
    dailyLimit: 5,
    goldCost: 15,
    recommendedJobs: ['FARMING', 'ADMIN'],
    desc: '쌀·귀리·채소·약초·삼베를 수확하고 기본 군량을 확보합니다.',
    drops: [
      { materialId: 'mat_agri_rice', minQty: 2, maxQty: 4, chance: 1.0 },
      { materialId: 'mat_agri_barley', minQty: 1, maxQty: 3, chance: 0.9 },
      { materialId: 'mat_agri_veg', minQty: 1, maxQty: 2, chance: 0.85 },
      { materialId: 'mat_agri_herb', minQty: 1, maxQty: 2, chance: 0.42 },
      { materialId: 'mat_agri_hemp', minQty: 1, maxQty: 2, chance: 0.45 },
    ],
    coreResourceBonus: { key: 'food', amount: 18 },
  },
  LIVESTOCK: {
    id: 'LIVESTOCK',
    name: '축산 작업',
    hanja: '牧畜',
    color: '#FDBA74',
    bgHex: '#2B1F14',
    borderHex: '#D98245',
    buildingId: 'royal_stable',
    dailyLimit: 5,
    goldCost: 20,
    recommendedJobs: ['FARMING', 'LOGISTICS'],
    desc: '육류·알·우유와 가구 제작용 가죽·양모를 생산합니다.',
    drops: [
      { materialId: 'mat_live_meat', minQty: 1, maxQty: 3, chance: 1.0 },
      { materialId: 'mat_live_egg', minQty: 2, maxQty: 4, chance: 0.9 },
      { materialId: 'mat_live_milk', minQty: 1, maxQty: 2, chance: 0.65 },
      { materialId: 'mat_live_hide', minQty: 1, maxQty: 2, chance: 0.55 },
      { materialId: 'mat_live_wool', minQty: 1, maxQty: 1, chance: 0.35 },
    ],
    coreResourceBonus: { key: 'food', amount: 14 },
  },
  FISHING: {
    id: 'FISHING',
    name: '어류 작업',
    hanja: '漁撈',
    color: '#7DD3FC',
    bgHex: '#13232F',
    borderHex: '#4A99C7',
    buildingId: 'merchant_guild',
    dailyLimit: 5,
    goldCost: 18,
    recommendedJobs: ['COMMERCE', 'FARMING'],
    desc: '잉어·건염어·장어·조개와 보석세공용 담수 진주를 낚습니다.',
    drops: [
      { materialId: 'mat_fish_carp', minQty: 1, maxQty: 3, chance: 1.0 },
      { materialId: 'mat_fish_saltfish', minQty: 1, maxQty: 2, chance: 0.85 },
      { materialId: 'mat_fish_clam', minQty: 1, maxQty: 2, chance: 0.7 },
      { materialId: 'mat_fish_eel', minQty: 1, maxQty: 2, chance: 0.45 },
      { materialId: 'mat_fish_pearl', minQty: 1, maxQty: 1, chance: 0.25 },
    ],
    coreResourceBonus: { key: 'food', amount: 12 },
  },
  MINING: {
    id: 'MINING',
    name: '광산 작업',
    hanja: '採礦',
    color: '#D8B4FE',
    bgHex: '#211A2E',
    borderHex: '#8E66B8',
    buildingId: 'iron_mine',
    dailyLimit: 5,
    goldCost: 22,
    recommendedJobs: ['CONSTRUCTION', 'MILITARY'],
    desc: '철광·동광·석탄과 보석세공용 백옥·비취·홍옥 원석을 캡니다.',
    drops: [
      { materialId: 'mat_mine_iron', minQty: 2, maxQty: 3, chance: 1.0 },
      { materialId: 'mat_mine_coal', minQty: 1, maxQty: 3, chance: 0.9 },
      { materialId: 'mat_mine_copper', minQty: 1, maxQty: 2, chance: 0.72 },
      { materialId: 'mat_mine_jade', minQty: 1, maxQty: 1, chance: 0.38 },
      { materialId: 'mat_mine_ruby_jadeite', minQty: 1, maxQty: 1, chance: 0.22 },
    ],
    coreResourceBonus: { key: 'iron', amount: 8 },
  },
  FORESTRY: {
    id: 'FORESTRY',
    name: '나무 작업',
    hanja: '伐木',
    color: '#FDE68A',
    bgHex: '#262115',
    borderHex: '#C29B47',
    buildingId: 'stone_quarry',
    dailyLimit: 5,
    goldCost: 16,
    recommendedJobs: ['CONSTRUCTION', 'LOGISTICS'],
    desc: '일반목·대나무·참나무·적송·향나무를 벌목·제재합니다.',
    drops: [
      { materialId: 'mat_wood_soft', minQty: 2, maxQty: 4, chance: 1.0 },
      { materialId: 'mat_wood_bamboo', minQty: 1, maxQty: 3, chance: 0.85 },
      { materialId: 'mat_wood_oak', minQty: 1, maxQty: 2, chance: 0.62 },
      { materialId: 'mat_wood_redpine', minQty: 1, maxQty: 2, chance: 0.42 },
      { materialId: 'mat_wood_incense', minQty: 1, maxQty: 1, chance: 0.24 },
    ],
    coreResourceBonus: { key: 'wood', amount: 12 },
  },
};

export const CHISO_INDUSTRY_RECIPES: ChisoIndustryRecipeDef[] = [
  // --- 요리 작업 (COOKING) ---
  {
    id: 'crec_rice_ball',
    workshop: 'COOKING',
    name: '치소 영양 주먹밥',
    outputId: 'cook_rice_ball',
    outputQty: 1,
    materials: { mat_agri_rice: 2, mat_agri_barley: 1, mat_agri_veg: 1 },
    goldCost: 12,
    requiredWorkshopLv: 1,
    expReward: 24,
    tag: '기초 군량 요리',
    summary: '상단 군량 환산 75+ · 사기 +3',
  },
  {
    id: 'crec_carp_soup',
    workshop: 'COOKING',
    name: '강가 잉어 맑은탕',
    outputId: 'cook_carp_soup',
    outputQty: 1,
    materials: { mat_fish_carp: 2, mat_fish_clam: 1, mat_agri_veg: 1 },
    goldCost: 22,
    requiredWorkshopLv: 1,
    expReward: 30,
    tag: '어류 요리',
    summary: '상단 군량 환산 115+ · 사기 +5',
  },
  {
    id: 'crec_jerky_pack',
    workshop: 'COOKING',
    name: '양념 구이 육포 꾸러미',
    outputId: 'cook_jerky_pack',
    outputQty: 1,
    materials: { mat_live_meat: 2, mat_fish_saltfish: 1, mat_mine_coal: 1 },
    goldCost: 35,
    requiredWorkshopLv: 2,
    expReward: 42,
    tag: '원정 전투식',
    summary: '상단 군량 환산 175+ · 사기 +7',
  },
  {
    id: 'crec_eel_tonic',
    workshop: 'COOKING',
    name: '장어 약선 보양탕',
    outputId: 'cook_eel_tonic',
    outputQty: 1,
    materials: { mat_fish_eel: 2, mat_agri_herb: 2, mat_live_egg: 2 },
    goldCost: 52,
    requiredWorkshopLv: 3,
    expReward: 56,
    tag: '약선 보양식',
    summary: '상단 군량 환산 235+ · 사기 +10',
  },
  {
    id: 'crec_grand_feast',
    workshop: 'COOKING',
    name: '산해진미 치소 대연회',
    outputId: 'cook_grand_feast',
    outputQty: 1,
    materials: {
      mat_agri_rice: 3,
      mat_live_meat: 2,
      mat_live_milk: 1,
      mat_fish_eel: 1,
      mat_agri_herb: 1,
    },
    goldCost: 90,
    requiredWorkshopLv: 4,
    expReward: 82,
    tag: '최고급 성찬',
    summary: '상단 군량 환산 440+ · 사기 +16',
  },

  // --- 보석 세공 (JEWELRY) ---
  {
    id: 'jrec_copper_bangle',
    workshop: 'JEWELRY',
    name: '청동 조각 팔찌',
    outputId: 'jewel_copper_bangle',
    outputQty: 1,
    materials: { mat_mine_copper: 2, mat_mine_coal: 1, mat_mine_iron: 1 },
    goldCost: 28,
    requiredWorkshopLv: 1,
    expReward: 26,
    tag: '입문 세공',
    summary: '상단 매각 105냥 · 위명 헌상 +8',
  },
  {
    id: 'jrec_pearl_hairpin',
    workshop: 'JEWELRY',
    name: '은빛 진주 비녀',
    outputId: 'jewel_pearl_hairpin',
    outputQty: 1,
    materials: { mat_fish_pearl: 1, mat_mine_copper: 2, mat_mine_coal: 1 },
    goldCost: 55,
    requiredWorkshopLv: 2,
    expReward: 44,
    tag: '진주 세공',
    summary: '관저 배치: 은화+12 · 민심+1 / 매각 225냥',
  },
  {
    id: 'jrec_white_jade_pendant',
    workshop: 'JEWELRY',
    name: '백옥 청운 옥패',
    outputId: 'jewel_white_jade_pendant',
    outputQty: 1,
    materials: { mat_mine_jade: 2, mat_mine_copper: 1, mat_agri_hemp: 1 },
    goldCost: 70,
    requiredWorkshopLv: 2,
    expReward: 50,
    tag: '옥석 세공',
    summary: '관저 배치: 치안+1 · 민심+1 · 사기+2',
  },
  {
    id: 'jrec_ruby_jadeite_seal',
    workshop: 'JEWELRY',
    name: '비취·홍옥 명문 호부',
    outputId: 'jewel_ruby_jadeite_seal',
    outputQty: 1,
    materials: { mat_mine_ruby_jadeite: 1, mat_mine_jade: 1, mat_mine_iron: 2 },
    goldCost: 115,
    requiredWorkshopLv: 3,
    expReward: 72,
    tag: '명품 보석',
    summary: '관저 배치: 은화+26 · 치안+2 · 사기+3',
  },
  {
    id: 'jrec_imperial_casket',
    workshop: 'JEWELRY',
    name: '향목 황금 보석함',
    outputId: 'jewel_imperial_casket',
    outputQty: 1,
    materials: {
      mat_wood_incense: 1,
      mat_fish_pearl: 1,
      mat_mine_jade: 1,
      mat_mine_ruby_jadeite: 1,
    },
    goldCost: 150,
    requiredWorkshopLv: 4,
    expReward: 95,
    tag: '황실 보물',
    summary: '관저 배치: 은화+35 · 군량+18 · 민심+2',
  },

  // --- 가구 제작 (FURNITURE) ---
  {
    id: 'frec_bamboo_desk',
    workshop: 'FURNITURE',
    name: '대나무 서안·책상',
    outputId: 'furn_bamboo_desk',
    outputQty: 1,
    materials: { mat_wood_bamboo: 3, mat_wood_soft: 2, mat_mine_iron: 1 },
    goldCost: 30,
    requiredWorkshopLv: 1,
    expReward: 26,
    tag: '기초 가구',
    summary: '배치 시 일일 은화 +10 · 군량 +8',
  },
  {
    id: 'frec_oak_table',
    workshop: 'FURNITURE',
    name: '참나무 원목 대탁자',
    outputId: 'furn_oak_table',
    outputQty: 1,
    materials: { mat_wood_oak: 2, mat_wood_soft: 2, mat_mine_iron: 2 },
    goldCost: 48,
    requiredWorkshopLv: 1,
    expReward: 34,
    tag: '연회 가구',
    summary: '배치 시 일일 군량 +18 · 사기 +1',
  },
  {
    id: 'frec_wool_bed',
    workshop: 'FURNITURE',
    name: '양모 평상 침상',
    outputId: 'furn_wool_bed',
    outputQty: 1,
    materials: { mat_wood_oak: 2, mat_live_wool: 1, mat_agri_hemp: 2, mat_live_hide: 1 },
    goldCost: 80,
    requiredWorkshopLv: 2,
    expReward: 52,
    tag: '거처 가구',
    summary: '배치 시 일일 민심 +2 · 치안 +1 · 사기 +2',
  },
  {
    id: 'frec_redpine_screen',
    workshop: 'FURNITURE',
    name: '적송 조각 병풍',
    outputId: 'furn_redpine_screen',
    outputQty: 1,
    materials: { mat_wood_redpine: 2, mat_live_hide: 2, mat_mine_copper: 2 },
    goldCost: 95,
    requiredWorkshopLv: 3,
    expReward: 62,
    tag: '정청 가구',
    summary: '배치 시 일일 은화 +22 · 치안 +2',
  },
  {
    id: 'frec_incense_cabinet',
    workshop: 'FURNITURE',
    name: '향나무 백옥 약장·보관함',
    outputId: 'furn_incense_cabinet',
    outputQty: 1,
    materials: { mat_wood_incense: 2, mat_mine_jade: 1, mat_wood_redpine: 1, mat_mine_copper: 2 },
    goldCost: 135,
    requiredWorkshopLv: 4,
    expReward: 88,
    tag: '명품 가구',
    summary: '배치 시 일일 은화 +30 · 군량 +26 · 민심 +2',
  },
];

export function getChisoNextLevelExp(level: number): number {
  return Math.round(55 + level * 35);
}

const getNextLevelExp = getChisoNextLevelExp;

export function createDefaultChisoIndustryState(day = 1): ChisoIndustryState {
  return {
    materials: {
      mat_agri_rice: 4,
      mat_agri_barley: 3,
      mat_agri_veg: 3,
      mat_live_meat: 2,
      mat_live_egg: 3,
      mat_fish_carp: 2,
      mat_mine_iron: 3,
      mat_mine_coal: 3,
      mat_mine_copper: 2,
      mat_wood_soft: 4,
      mat_wood_bamboo: 3,
    },
    fieldLevels: {
      AGRICULTURE: 1,
      LIVESTOCK: 1,
      FISHING: 1,
      MINING: 1,
      FORESTRY: 1,
    },
    fieldExp: {
      AGRICULTURE: 0,
      LIVESTOCK: 0,
      FISHING: 0,
      MINING: 0,
      FORESTRY: 0,
    },
    dailyGatherUsed: {
      AGRICULTURE: 0,
      LIVESTOCK: 0,
      FISHING: 0,
      MINING: 0,
      FORESTRY: 0,
    },
    assignedOfficers: {},
    workshopLevels: {
      COOKING: 1,
      JEWELRY: 1,
      FURNITURE: 1,
    },
    workshopExp: {
      COOKING: 0,
      JEWELRY: 0,
      FURNITURE: 0,
    },
    placedFurnitureIds: [],
    lastResetDay: day,
    totalGatherCount: 0,
    totalCraftCount: 0,
    recentLogs: ['치소 5대 기초 생산(농·축·어·광·목) 및 3대 공방(요리·보석·가구)이 개편되었습니다.'],
  };
}

export function normalizeChisoIndustryState(
  raw: Partial<ChisoIndustryState> | undefined,
  currentDay = 1
): ChisoIndustryState {
  const base = createDefaultChisoIndustryState(currentDay);
  if (!raw) return base;
  const cleanMats: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw.materials ?? {})) {
    const qty = Math.floor(Number(v) || 0);
    if (qty > 0 && CHISO_MATERIAL_MAP[k]) {
      cleanMats[k] = qty;
    }
  }
  const sameDay = (Number(raw.lastResetDay) || currentDay) === currentDay;
  return {
    materials: raw.materials !== undefined ? cleanMats : base.materials,
    fieldLevels: {
      AGRICULTURE: Math.max(1, Math.min(10, Math.floor(raw.fieldLevels?.AGRICULTURE ?? 1))),
      LIVESTOCK: Math.max(1, Math.min(10, Math.floor(raw.fieldLevels?.LIVESTOCK ?? 1))),
      FISHING: Math.max(1, Math.min(10, Math.floor(raw.fieldLevels?.FISHING ?? 1))),
      MINING: Math.max(1, Math.min(10, Math.floor(raw.fieldLevels?.MINING ?? 1))),
      FORESTRY: Math.max(1, Math.min(10, Math.floor(raw.fieldLevels?.FORESTRY ?? 1))),
    },
    fieldExp: {
      AGRICULTURE: Math.max(0, Math.floor(raw.fieldExp?.AGRICULTURE ?? 0)),
      LIVESTOCK: Math.max(0, Math.floor(raw.fieldExp?.LIVESTOCK ?? 0)),
      FISHING: Math.max(0, Math.floor(raw.fieldExp?.FISHING ?? 0)),
      MINING: Math.max(0, Math.floor(raw.fieldExp?.MINING ?? 0)),
      FORESTRY: Math.max(0, Math.floor(raw.fieldExp?.FORESTRY ?? 0)),
    },
    dailyGatherUsed: sameDay
      ? {
          AGRICULTURE: Math.max(0, Math.floor(raw.dailyGatherUsed?.AGRICULTURE ?? 0)),
          LIVESTOCK: Math.max(0, Math.floor(raw.dailyGatherUsed?.LIVESTOCK ?? 0)),
          FISHING: Math.max(0, Math.floor(raw.dailyGatherUsed?.FISHING ?? 0)),
          MINING: Math.max(0, Math.floor(raw.dailyGatherUsed?.MINING ?? 0)),
          FORESTRY: Math.max(0, Math.floor(raw.dailyGatherUsed?.FORESTRY ?? 0)),
        }
      : { AGRICULTURE: 0, LIVESTOCK: 0, FISHING: 0, MINING: 0, FORESTRY: 0 },
    assignedOfficers: { ...(raw.assignedOfficers ?? {}) },
    workshopLevels: {
      COOKING: Math.max(1, Math.min(10, Math.floor(raw.workshopLevels?.COOKING ?? 1))),
      JEWELRY: Math.max(1, Math.min(10, Math.floor(raw.workshopLevels?.JEWELRY ?? 1))),
      FURNITURE: Math.max(1, Math.min(10, Math.floor(raw.workshopLevels?.FURNITURE ?? 1))),
    },
    workshopExp: {
      COOKING: Math.max(0, Math.floor(raw.workshopExp?.COOKING ?? 0)),
      JEWELRY: Math.max(0, Math.floor(raw.workshopExp?.JEWELRY ?? 0)),
      FURNITURE: Math.max(0, Math.floor(raw.workshopExp?.FURNITURE ?? 0)),
    },
    placedFurnitureIds: Array.isArray(raw.placedFurnitureIds)
      ? raw.placedFurnitureIds.filter((id) => Boolean(CHISO_MATERIAL_MAP[id]?.furnishingBuff)).slice(0, 12)
      : [],
    lastResetDay: currentDay,
    totalGatherCount: Math.max(0, Math.floor(raw.totalGatherCount ?? 0)),
    totalCraftCount: Math.max(0, Math.floor(raw.totalCraftCount ?? 0)),
    recentLogs: Array.isArray(raw.recentLogs) ? raw.recentLogs.slice(0, 16) : base.recentLogs,
  };
}

function deterministicRoll(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function performChisoGatherOnSave(
  save: GameSaveState,
  fieldId: ChisoPrimaryFieldId
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const def = CHISO_PRIMARY_FIELDS[fieldId];
  const ind = normalizeChisoIndustryState(save.chisoIndustry, save.day);
  const used = ind.dailyGatherUsed[fieldId] ?? 0;
  if (used >= def.dailyLimit) {
    return {
      ok: false,
      message: `[${def.name}] 오늘 작업 한도(${def.dailyLimit}회)를 모두 사용했습니다.`,
      nextSave: save,
    };
  }
  if (save.gold < def.goldCost) {
    return {
      ok: false,
      message: `은화 ${def.goldCost}이 필요합니다.`,
      nextSave: save,
    };
  }

  const buildingLv = save.buildings[def.buildingId] ?? 0;
  const fieldLv = ind.fieldLevels[fieldId] ?? 1;
  const officerId = ind.assignedOfficers[fieldId];
  const officerHero = officerId ? save.roster[officerId] : undefined;
  const officerJob = officerHero?.domesticProfile?.jobId;
  const jobMatch = Boolean(officerJob && def.recommendedJobs.includes(officerJob));
  const yieldMult = 1 + (fieldLv - 1) * 0.14 + buildingLv * 0.08 + (jobMatch ? 0.2 : 0);
  const rareBonus = fieldLv * 0.03 + (jobMatch ? 0.08 : 0);

  const nextMats = { ...ind.materials };
  const gainedParts: string[] = [];
  const seedBase = save.day * 97 + ind.totalGatherCount * 31 + fieldId.charCodeAt(0);

  def.drops.forEach((drop, idx) => {
    const r = deterministicRoll(seedBase + idx * 17);
    if (r <= Math.min(1, drop.chance + rareBonus)) {
      const span = drop.maxQty - drop.minQty + 1;
      const baseQty = drop.minQty + Math.floor(deterministicRoll(seedBase + idx * 43) * span);
      const qty = Math.max(1, Math.round(baseQty * yieldMult));
      nextMats[drop.materialId] = (nextMats[drop.materialId] ?? 0) + qty;
      const matName = CHISO_MATERIAL_MAP[drop.materialId]?.name ?? drop.materialId;
      gainedParts.push(`${matName} +${qty}`);
    }
  });

  // 기본 치소 자원 보너스
  const resBonus = Math.round(def.coreResourceBonus.amount * (1 + (fieldLv - 1) * 0.1));
  const nextFood = (save.food ?? 0) + (def.coreResourceBonus.key === 'food' ? resBonus : 0);
  const nextWood = save.wood + (def.coreResourceBonus.key === 'wood' ? resBonus : 0);
  const nextIron = save.iron + (def.coreResourceBonus.key === 'iron' ? resBonus : 0);
  const nextStone = save.stone + (def.coreResourceBonus.key === 'stone' ? resBonus : 0);
  const nextHerbs = (save.herbs ?? 0) + (def.coreResourceBonus.key === 'herbs' ? resBonus : 0);

  // 숙련 경험치 & 레벨업
  const expGain = 24 + (jobMatch ? 10 : 0);
  let nextLv = fieldLv;
  let nextExp = (ind.fieldExp[fieldId] ?? 0) + expGain;
  let leveledUp = false;
  while (nextLv < 10 && nextExp >= getNextLevelExp(nextLv)) {
    nextExp -= getNextLevelExp(nextLv);
    nextLv += 1;
    leveledUp = true;
  }

  const coreResNames: Record<string, string> = {
    food: '군량',
    wood: '목재',
    iron: '철광',
    stone: '석재',
    herbs: '약초',
  };
  const officerTag = officerId && HERO_TEMPLATES[officerId] ? ` (${HERO_TEMPLATES[officerId].name}${jobMatch ? '★' : ''})` : '';
  const coreBonusText = resBonus > 0 ? ` · ${coreResNames[def.coreResourceBonus.key] ?? def.coreResourceBonus.key} +${resBonus}` : '';
  const log = `[${def.name}]${officerTag} 완료: ${gainedParts.join(', ')}${coreBonusText}${leveledUp ? ` · 숙련 Lv.${nextLv}!` : ''}`;

  return {
    ok: true,
    message: log,
    nextSave: {
      ...save,
      gold: save.gold - def.goldCost,
      food: nextFood,
      wood: nextWood,
      iron: nextIron,
      stone: nextStone,
      herbs: nextHerbs,
      chisoIndustry: {
        ...ind,
        materials: nextMats,
        fieldLevels: { ...ind.fieldLevels, [fieldId]: nextLv },
        fieldExp: { ...ind.fieldExp, [fieldId]: nextExp },
        dailyGatherUsed: { ...ind.dailyGatherUsed, [fieldId]: used + 1 },
        totalGatherCount: ind.totalGatherCount + 1,
        recentLogs: [log, ...ind.recentLogs].slice(0, 16),
      },
    },
  };
}

export function craftChisoIndustryRecipeOnSave(
  save: GameSaveState,
  recipeId: string,
  qty = 1
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const rec = CHISO_INDUSTRY_RECIPES.find((r) => r.id === recipeId);
  if (!rec) return { ok: false, message: '제작법을 찾을 수 없습니다.', nextSave: save };

  const cleanQty = Math.max(1, Math.min(20, Math.floor(qty)));
  const ind = normalizeChisoIndustryState(save.chisoIndustry, save.day);
  const wsLv = ind.workshopLevels[rec.workshop] ?? 1;
  if (wsLv < rec.requiredWorkshopLv) {
    return {
      ok: false,
      message: `${CHISO_WORKSHOP_META[rec.workshop].name} Lv.${rec.requiredWorkshopLv} 필요 (현재 Lv.${wsLv})`,
      nextSave: save,
    };
  }
  const totalGoldCost = rec.goldCost * cleanQty;
  if (save.gold < totalGoldCost) {
    return { ok: false, message: `은화 ${totalGoldCost.toLocaleString()}이 필요합니다.`, nextSave: save };
  }
  const missing: string[] = [];
  for (const [matId, needPer] of Object.entries(rec.materials)) {
    const need = needPer * cleanQty;
    const have = ind.materials[matId] ?? 0;
    if (have < need) {
      missing.push(`${CHISO_MATERIAL_MAP[matId]?.name ?? matId} ${have}/${need}`);
    }
  }
  if (missing.length > 0) {
    return { ok: false, message: `재료 부족: ${missing.join(', ')}`, nextSave: save };
  }

  const nextMats = { ...ind.materials };
  for (const [matId, needPer] of Object.entries(rec.materials)) {
    const remain = (nextMats[matId] ?? 0) - needPer * cleanQty;
    if (remain <= 0) delete nextMats[matId];
    else nextMats[matId] = remain;
  }

  // 숙련 보너스: Lv.3 이상 시 회당 20% 확률로 추가 1개 대성공 산출
  let critBonus = 0;
  if (wsLv >= 3) {
    for (let i = 0; i < cleanQty; i++) {
      if (deterministicRoll(save.day * 53 + (ind.totalCraftCount + i) * 29) < 0.2) {
        critBonus += 1;
      }
    }
  }
  const totalOut = rec.outputQty * cleanQty + critBonus;
  nextMats[rec.outputId] = (nextMats[rec.outputId] ?? 0) + totalOut;

  let nextWsLv = wsLv;
  let nextWsExp = (ind.workshopExp[rec.workshop] ?? 0) + rec.expReward * cleanQty;
  let leveledUp = false;
  while (nextWsLv < 10 && nextWsExp >= getNextLevelExp(nextWsLv)) {
    nextWsExp -= getNextLevelExp(nextWsLv);
    nextWsLv += 1;
    leveledUp = true;
  }

  const outName = CHISO_MATERIAL_MAP[rec.outputId]?.name ?? rec.name;
  const log = `${CHISO_WORKSHOP_META[rec.workshop].name} 완성: [${outName}] +${totalOut}${
    cleanQty > 1 ? ` (${cleanQty}회 일괄)` : ''
  }${critBonus > 0 ? ` (대성공 +${critBonus}!)` : ''}${leveledUp ? ` · 공방 Lv.${nextWsLv}!` : ''}`;

  return {
    ok: true,
    message: log,
    nextSave: {
      ...save,
      gold: save.gold - totalGoldCost,
      chisoIndustry: {
        ...ind,
        materials: nextMats,
        workshopLevels: { ...ind.workshopLevels, [rec.workshop]: nextWsLv },
        workshopExp: { ...ind.workshopExp, [rec.workshop]: nextWsExp },
        totalCraftCount: ind.totalCraftCount + cleanQty,
        recentLogs: [log, ...ind.recentLogs].slice(0, 16),
      },
    },
  };
}

/**
 * 치소 재료/결과물 활용:
 * - TO_RATION: 식재료/요리를 군량으로 편입 (국기 요리 혜택 반영)
 * - TO_FEED: 곡물/우유를 마구간 저장소 사료로 가공 입고
 * - SELL_GOLD: 상단에 매각
 * - TRIBUTE_FAME: 보석세공품을 위명 헌상
 * - PLACE_FURNISHING: 가구·보석 장식을 치소 관저에 배치하여 실시간 버프 적용
 */
export function useChisoMaterialActionOnSave(
  save: GameSaveState,
  materialId: string,
  action: 'TO_RATION' | 'TO_FEED' | 'SELL_GOLD' | 'TRIBUTE_FAME' | 'PLACE_FURNISHING',
  qty = 1
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const mat = CHISO_MATERIAL_MAP[materialId];
  if (!mat) return { ok: false, message: '재료를 찾을 수 없습니다.', nextSave: save };
  const ind = normalizeChisoIndustryState(save.chisoIndustry, save.day);
  const owned = ind.materials[materialId] ?? 0;
  const cleanQty = Math.max(1, Math.floor(qty));
  if (owned < cleanQty) {
    return { ok: false, message: `[${mat.name}] 보유 수량(${owned})이 부족합니다.`, nextSave: save };
  }

  const nextMats = { ...ind.materials };
  const consume = () => {
    const remain = (nextMats[materialId] ?? 0) - cleanQty;
    if (remain <= 0) delete nextMats[materialId];
    else nextMats[materialId] = remain;
  };

  if (action === 'PLACE_FURNISHING') {
    if (!mat.furnishingBuff) {
      return { ok: false, message: '치소 관저에 배치할 수 없는 품목입니다.', nextSave: save };
    }
    if (ind.placedFurnitureIds.includes(materialId)) {
      return { ok: false, message: `[${mat.name}] 이미 치소 관저에 배치되어 있습니다.`, nextSave: save };
    }
    if (ind.placedFurnitureIds.length >= 12) {
      return { ok: false, message: '관저 배치 슬롯(최대 12점)이 가득 찼습니다.', nextSave: save };
    }
    nextMats[materialId] = owned - 1;
    if (nextMats[materialId] <= 0) delete nextMats[materialId];
    const log = `관저 배치 완료: [${mat.name}] (${mat.furnishingBuff.label})`;
    return {
      ok: true,
      message: log,
      nextSave: {
        ...save,
        chisoIndustry: {
          ...ind,
          materials: nextMats,
          placedFurnitureIds: [...ind.placedFurnitureIds, materialId],
          recentLogs: [log, ...ind.recentLogs].slice(0, 16),
        },
      },
    };
  }

  if (action === 'TO_RATION') {
    if (!mat.rationValue) {
      return { ok: false, message: '군량으로 환산할 수 없는 품목입니다.', nextSave: save };
    }
    const gukgi = evaluateGukgiBenefits(save);
    const totalPct = gukgi.culinaryRationYieldPct + gukgi.culinaryReserveBonusPct;
    const gain = Math.round(mat.rationValue * cleanQty * (1 + totalPct / 100));
    const moraleGain = (mat.moraleBonus ?? 0) * cleanQty + (mat.moraleBonus ? gukgi.culinaryMoraleBonus : 0);
    consume();
    const mil = normalizeNationalMilitary(save);
    const log = `[${mat.name}] ${cleanQty}개 → 군량 +${gain}${moraleGain > 0 ? ` · 사기 +${moraleGain}` : ''}`;
    return {
      ok: true,
      message: log,
      nextSave: {
        ...save,
        food: (save.food ?? 0) + gain,
        nationalMilitary: {
          ...mil,
          morale: Math.min(100, mil.morale + moraleGain),
        },
        chisoIndustry: { ...ind, materials: nextMats, recentLogs: [log, ...ind.recentLogs].slice(0, 16) },
      },
    };
  }

  if (action === 'TO_FEED') {
    if (!mat.feedType) {
      return { ok: false, message: '말 사료로 가공할 수 없는 품목입니다.', nextSave: save };
    }
    const storage = normalizeStableFeedStorage(save.stableFeedStorage, save.day);
    consume();
    const key = mat.feedType === 'OAT' ? 'oatStock' : mat.feedType === 'PREMIUM' ? 'premiumFodderStock' : 'hayStock';
    const feedLabel = mat.feedType === 'OAT' ? '귀리·콩 사료' : mat.feedType === 'PREMIUM' ? '특제 사료' : '건초';
    const log = `[${mat.name}] ${cleanQty}개 → 마구간 저장소 ${feedLabel} +${cleanQty}`;
    return {
      ok: true,
      message: log,
      nextSave: {
        ...save,
        stableFeedStorage: {
          ...storage,
          [key]: storage[key] + cleanQty,
          shortageAlert: false,
          lastFeedLog: log,
        },
        chisoIndustry: { ...ind, materials: nextMats, recentLogs: [log, ...ind.recentLogs].slice(0, 16) },
      },
    };
  }

  if (action === 'TRIBUTE_FAME') {
    if (!mat.tributeFame) {
      return { ok: false, message: '헌상할 수 없는 품목입니다.', nextSave: save };
    }
    const fameGain = mat.tributeFame * cleanQty;
    consume();
    const log = `[${mat.name}] ${cleanQty}개 조정 헌상 → 위명 +${fameGain}`;
    return {
      ok: true,
      message: log,
      nextSave: {
        ...save,
        fame: save.fame + fameGain,
        chisoIndustry: { ...ind, materials: nextMats, recentLogs: [log, ...ind.recentLogs].slice(0, 16) },
      },
    };
  }

  // SELL_GOLD
  const goldGain = mat.sellGold * cleanQty;
  consume();
  const log = `[${mat.name}] ${cleanQty}개 상단 매각 → 은화 +${goldGain}`;
  return {
    ok: true,
    message: log,
    nextSave: {
      ...save,
      gold: save.gold + goldGain,
      chisoIndustry: { ...ind, materials: nextMats, recentLogs: [log, ...ind.recentLogs].slice(0, 16) },
    },
  };
}

export function assignChisoFieldOfficerOnSave(
  save: GameSaveState,
  fieldId: ChisoPrimaryFieldId,
  heroId: string | null
): GameSaveState {
  const ind = normalizeChisoIndustryState(save.chisoIndustry, save.day);
  return {
    ...save,
    chisoIndustry: {
      ...ind,
      assignedOfficers: {
        ...ind.assignedOfficers,
        [fieldId]: heroId || null,
      },
    },
  };
}

export function removePlacedFurnitureOnSave(
  save: GameSaveState,
  materialId: string
): GameSaveState {
  const ind = normalizeChisoIndustryState(save.chisoIndustry, save.day);
  if (!ind.placedFurnitureIds.includes(materialId)) return save;
  return {
    ...save,
    chisoIndustry: {
      ...ind,
      materials: { ...ind.materials, [materialId]: (ind.materials[materialId] ?? 0) + 1 },
      placedFurnitureIds: ind.placedFurnitureIds.filter((id) => id !== materialId),
    },
  };
}

export function evaluatePlacedFurnitureBonuses(
  save: Pick<GameSaveState, 'chisoIndustry' | 'itemEconomy'>
): {
  dailyGold: number;
  dailyFood: number;
  dailyOrder: number;
  dailySupport: number;
  moraleBonus: number;
  totalPlacedCount: number;
} {
  let dailyGold = 0;
  let dailyFood = 0;
  let dailyOrder = 0;
  let dailySupport = 0;
  let moraleBonus = 0;

  const placed = save.chisoIndustry?.placedFurnitureIds ?? [];
  for (const id of placed) {
    const buff = CHISO_MATERIAL_MAP[id]?.furnishingBuff;
    if (!buff) continue;
    dailyGold += buff.dailyGold ?? 0;
    dailyFood += buff.dailyFood ?? 0;
    dailyOrder += buff.dailyOrder ?? 0;
    dailySupport += buff.dailySupport ?? 0;
    moraleBonus += buff.moraleBonus ?? 0;
  }

  // 기존 itemEconomy.residenceFurnishingIds 가구 배치도 보너스로 연동 (누락 패치!)
  const legacyCount = save.itemEconomy?.residenceFurnishingIds?.length ?? 0;
  if (legacyCount > 0) {
    dailyGold += legacyCount * 8;
    dailySupport += Math.min(4, Math.ceil(legacyCount / 2));
    moraleBonus += Math.min(6, legacyCount);
  }

  return {
    dailyGold,
    dailyFood,
    dailyOrder,
    dailySupport,
    moraleBonus,
    totalPlacedCount: placed.length + legacyCount,
  };
}

/**
 * 일일 턴 전환 시:
 * 1. 일일 채집 한도 초기화
 * 2. 배치 담당 장수가 있는 분야는 자동 소량 생산
 * 3. 관저 가구·보석 장식 버프 지급
 */
export function advanceChisoIndustryOnDay(
  save: GameSaveState,
  nextDay: number
): { nextSave: GameSaveState; notice?: string } {
  const ind = normalizeChisoIndustryState(save.chisoIndustry, save.day);
  const furnBuff = evaluatePlacedFurnitureBonuses(save);

  const nextMats = { ...ind.materials };
  const autoParts: string[] = [];
  for (const fid of CHISO_PRIMARY_FIELD_ORDER) {
    const officerId = ind.assignedOfficers[fid];
    if (!officerId) continue;
    const def = CHISO_PRIMARY_FIELDS[fid];
    const baseDrop = def.drops[0];
    if (baseDrop) {
      const officerJob = save.roster[officerId]?.domesticProfile?.jobId;
      const jobMatch = Boolean(officerJob && def.recommendedJobs.includes(officerJob));
      const autoQty = Math.max(1, Math.floor((ind.fieldLevels[fid] + 1) / 2) + (jobMatch ? 1 : 0));
      nextMats[baseDrop.materialId] = (nextMats[baseDrop.materialId] ?? 0) + autoQty;
      autoParts.push(
        `${CHISO_MATERIAL_MAP[baseDrop.materialId]?.name ?? baseDrop.materialId}+${autoQty}${jobMatch ? '★' : ''}`
      );
    }
  }

  const nextMilitary =
    furnBuff.moraleBonus > 0
      ? (() => {
          const mil = normalizeNationalMilitary(save);
          return {
            ...mil,
            morale: Math.min(100, mil.morale + Math.min(4, Math.ceil(furnBuff.moraleBonus / 3))),
          };
        })()
      : save.nationalMilitary;

  const noticeParts: string[] = [];
  if (autoParts.length > 0) noticeParts.push(`자동 채집: ${autoParts.join(', ')}`);
  if (furnBuff.dailyGold > 0 || furnBuff.dailyFood > 0 || furnBuff.moraleBonus > 0) {
    const moraleText = furnBuff.moraleBonus > 0 ? ` 사기+${Math.min(4, Math.ceil(furnBuff.moraleBonus / 3))}` : '';
    noticeParts.push(`가구 버프: 은화+${furnBuff.dailyGold} 군량+${furnBuff.dailyFood}${moraleText}`);
  }

  return {
    nextSave: {
      ...save,
      gold: save.gold + furnBuff.dailyGold,
      food: (save.food ?? 0) + furnBuff.dailyFood,
      citadelPublicOrder: Math.min(100, (save.citadelPublicOrder ?? 75) + furnBuff.dailyOrder),
      citadelPopularSupport: Math.min(100, (save.citadelPopularSupport ?? 75) + furnBuff.dailySupport),
      nationalMilitary: nextMilitary,
      chisoIndustry: {
        ...ind,
        materials: nextMats,
        dailyGatherUsed: { AGRICULTURE: 0, LIVESTOCK: 0, FISHING: 0, MINING: 0, FORESTRY: 0 },
        lastResetDay: nextDay,
        recentLogs:
          noticeParts.length > 0
            ? [`Day ${nextDay} ${noticeParts.join(' · ')}`, ...ind.recentLogs].slice(0, 16)
            : ind.recentLogs,
      },
    },
    notice: noticeParts.length > 0 ? noticeParts.join(' · ') : undefined,
  };
}
