import type {
  AnimalGrowthStage,
  GameSaveState,
  HomesteadDishBatch,
  HomesteadFacilityId,
  HomesteadFeedKind,
  HomesteadSurvivalLogEntry,
  HomesteadSurvivalState,
  LivestockAnimalState,
  LivestockSpeciesId,
} from '../../types/game';
import { getThreeKingdomsSeason } from '../../utils/rpgPolish2026';
import { normalizeChisoIndustryState } from './chisoIndustrySystem';

/* ============================================================================
 * 1. 가축 8종 정의 (새끼 -> 성장기 -> 성체 -> 명품 우량)
 * ============================================================================ */
export interface LivestockSpeciesDef {
  id: LivestockSpeciesId;
  name: string;
  babyName: string;
  hanja: string;
  adoptGold: number;
  adoptFood: number;
  icon: string;
  facilityKey: 'coop' | 'barn';
  growthPerStageExp: number;
  preferredFeed: HomesteadFeedKind;
  dailyHungerDrain: number;
  dailyThirstDrain: number;
  primaryProductId: string;
  secondaryProductId: string;
  chisoMirrorId?: string;
  baseHarvestQty: number;
  description: string;
}

export const LIVESTOCK_SPECIES_ORDER: LivestockSpeciesId[] = [
  'chicken',
  'duck',
  'pig',
  'goat',
  'sheep',
  'cow',
  'deer',
  'bee',
];

export const LIVESTOCK_SPECIES: Record<LivestockSpeciesId, LivestockSpeciesDef> = {
  chicken: {
    id: 'chicken',
    name: '토종닭',
    babyName: '노란 병아리',
    hanja: '土種雞',
    adoptGold: 75,
    adoptFood: 20,
    icon: '🐤',
    facilityKey: 'coop',
    growthPerStageExp: 65,
    preferredFeed: 'grain',
    dailyHungerDrain: 18,
    dailyThirstDrain: 16,
    primaryProductId: 'ing_egg',
    secondaryProductId: 'ing_poultry',
    chisoMirrorId: 'mat_live_egg',
    baseHarvestQty: 2,
    description: '성장이 빠르고 매일 달걀을 낳아 초반 생존 식생활을 책임집니다.',
  },
  duck: {
    id: 'duck',
    name: '청둥오리',
    babyName: '아기 오리',
    hanja: '鴨',
    adoptGold: 95,
    adoptFood: 25,
    icon: '🐥',
    facilityKey: 'coop',
    growthPerStageExp: 72,
    preferredFeed: 'forage',
    dailyHungerDrain: 19,
    dailyThirstDrain: 22,
    primaryProductId: 'ing_duck_egg',
    secondaryProductId: 'ing_poultry',
    chisoMirrorId: 'mat_live_egg',
    baseHarvestQty: 2,
    description: '수분을 많이 마시지만 오리알과 고소 기름을 넉넉히 내어줍니다.',
  },
  pig: {
    id: 'pig',
    name: '흑돼지',
    babyName: '아기 돼지',
    hanja: '黑豚',
    adoptGold: 160,
    adoptFood: 45,
    icon: '🐷',
    facilityKey: 'barn',
    growthPerStageExp: 90,
    preferredFeed: 'grain',
    dailyHungerDrain: 24,
    dailyThirstDrain: 18,
    primaryProductId: 'ing_pork',
    secondaryProductId: 'ing_hide',
    chisoMirrorId: 'mat_live_meat',
    baseHarvestQty: 2,
    description: '정성껏 키우면 육류와 생가죽을 풍성하게 생산하는 핵심 축산입니다.',
  },
  goat: {
    id: 'goat',
    name: '산양',
    babyName: '아기 염소',
    hanja: '山羊',
    adoptGold: 190,
    adoptFood: 40,
    icon: '🐐',
    facilityKey: 'barn',
    growthPerStageExp: 88,
    preferredFeed: 'forage',
    dailyHungerDrain: 16,
    dailyThirstDrain: 15,
    primaryProductId: 'ing_goat_milk',
    secondaryProductId: 'ing_hide',
    chisoMirrorId: 'mat_live_milk',
    baseHarvestQty: 2,
    description: '환경 적응력이 뛰어나 겨울철에도 꾸준히 진한 산양유를 생산합니다.',
  },
  sheep: {
    id: 'sheep',
    name: '면양',
    babyName: '어린 양',
    hanja: '綿羊',
    adoptGold: 220,
    adoptFood: 50,
    icon: '🐑',
    facilityKey: 'barn',
    growthPerStageExp: 95,
    preferredFeed: 'forage',
    dailyHungerDrain: 17,
    dailyThirstDrain: 15,
    primaryProductId: 'ing_wool',
    secondaryProductId: 'ing_goat_milk',
    chisoMirrorId: 'mat_live_wool',
    baseHarvestQty: 2,
    description: '따뜻한 양모와 고소한 양젖으로 치즈·겨울 가구 제작에 쓰입니다.',
  },
  cow: {
    id: 'cow',
    name: '황소·젖소',
    babyName: '아기 송아지',
    hanja: '乳牛',
    adoptGold: 320,
    adoptFood: 75,
    icon: '🐮',
    facilityKey: 'barn',
    growthPerStageExp: 115,
    preferredFeed: 'forage',
    dailyHungerDrain: 25,
    dailyThirstDrain: 24,
    primaryProductId: 'ing_cow_milk',
    secondaryProductId: 'ing_beef',
    chisoMirrorId: 'mat_live_milk',
    baseHarvestQty: 2,
    description: '대량의 신선 우유와 최고급 쇠고기를 공급하는 목장의 중심입니다.',
  },
  deer: {
    id: 'deer',
    name: '꽃사슴',
    babyName: '아기 사슴',
    hanja: '花鹿',
    adoptGold: 420,
    adoptFood: 65,
    icon: '🦌',
    facilityKey: 'barn',
    growthPerStageExp: 120,
    preferredFeed: 'milkFormula',
    dailyHungerDrain: 18,
    dailyThirstDrain: 17,
    primaryProductId: 'ing_antler',
    secondaryProductId: 'ing_venison',
    chisoMirrorId: 'mat_live_meat',
    baseHarvestQty: 1,
    description: '보양 녹용과 고급 육류를 내어주는 귀한 명품 약용 축산입니다.',
  },
  bee: {
    id: 'bee',
    name: '토종꿀벌',
    babyName: '어린 여왕벌통',
    hanja: '土種蜂',
    adoptGold: 260,
    adoptFood: 35,
    icon: '🐝',
    facilityKey: 'coop',
    growthPerStageExp: 80,
    preferredFeed: 'forage',
    dailyHungerDrain: 12,
    dailyThirstDrain: 14,
    primaryProductId: 'ing_honey',
    secondaryProductId: 'ing_wax',
    baseHarvestQty: 2,
    description: '달콤한 토종꿀을 채밀해 보양죽·보양탕·장수 회복식에 쓰입니다.',
  },
};

export const GROWTH_STAGE_META: Record<
  AnimalGrowthStage,
  { label: string; color: string; prodMult: number; next?: AnimalGrowthStage }
> = {
  BABY: { label: '새끼', color: '#FDE68A', prodMult: 0, next: 'JUVENILE' },
  JUVENILE: { label: '성장기', color: '#93C5FD', prodMult: 0.5, next: 'ADULT' },
  ADULT: { label: '성체', color: '#86EFAC', prodMult: 1, next: 'PRIME' },
  PRIME: { label: '명품 우량', color: '#F59E0B', prodMult: 1.65 },
};

/* ============================================================================
 * 2. 식재료 메타데이터 (14종)
 * ============================================================================ */
export interface HomesteadIngredientDef {
  id: string;
  name: string;
  icon: string;
  sellGold: number;
  unit: string;
}

export const HOMESTEAD_INGREDIENTS: Record<string, HomesteadIngredientDef> = {
  ing_egg: { id: 'ing_egg', name: '달걀', icon: '🥚', sellGold: 12, unit: '알' },
  ing_duck_egg: { id: 'ing_duck_egg', name: '오리알', icon: '🪺', sellGold: 15, unit: '알' },
  ing_poultry: { id: 'ing_poultry', name: '신선 가금육', icon: '🍗', sellGold: 22, unit: '근' },
  ing_pork: { id: 'ing_pork', name: '돼지고기', icon: '🥩', sellGold: 28, unit: '근' },
  ing_beef: { id: 'ing_beef', name: '쇠고기', icon: '🍖', sellGold: 42, unit: '근' },
  ing_venison: { id: 'ing_venison', name: '사슴고기', icon: '🦌', sellGold: 54, unit: '근' },
  ing_goat_milk: { id: 'ing_goat_milk', name: '산양유·양젖', icon: '🥛', sellGold: 24, unit: '병' },
  ing_cow_milk: { id: 'ing_cow_milk', name: '신선 우유', icon: '🍼', sellGold: 26, unit: '병' },
  ing_honey: { id: 'ing_honey', name: '토종꿀', icon: '🍯', sellGold: 48, unit: '단지' },
  ing_antler: { id: 'ing_antler', name: '귀한 녹용', icon: '✨', sellGold: 95, unit: '대' },
  ing_hide: { id: 'ing_hide', name: '생가죽', icon: '🟫', sellGold: 30, unit: '장' },
  ing_wool: { id: 'ing_wool', name: '양모', icon: '🧶', sellGold: 40, unit: '뭉치' },
  ing_wax: { id: 'ing_wax', name: '밀랍', icon: '🕯️', sellGold: 22, unit: '덩이' },
  ing_salt: { id: 'ing_salt', name: '천일염·향신료', icon: '🧂', sellGold: 10, unit: '봉' },
};

/* ============================================================================
 * 3. 사료 · 동물 약재 정의 (4종)
 * ============================================================================ */
export interface HomesteadFeedDef {
  id: HomesteadFeedKind;
  name: string;
  icon: string;
  hungerGain: number;
  growthGain: number;
  affectionGain: number;
  craftGold: number;
  craftFood: number;
  craftHerbs: number;
  milkCost: number;
  yieldQty: number;
  note: string;
}

export const HOMESTEAD_FEED_ORDER: HomesteadFeedKind[] = [
  'forage',
  'grain',
  'milkFormula',
  'medicine',
];

export const HOMESTEAD_FEEDS: Record<HomesteadFeedKind, HomesteadFeedDef> = {
  forage: {
    id: 'forage',
    name: '건초·풀사료',
    icon: '🌿',
    hungerGain: 32,
    growthGain: 16,
    affectionGain: 4,
    craftGold: 10,
    craftFood: 14,
    craftHerbs: 0,
    milkCost: 0,
    yieldQty: 4,
    note: '염소·양·오리·젖소·벌통에 알맞은 기본 조사료',
  },
  grain: {
    id: 'grain',
    name: '고영양 곡물사료',
    icon: '🌾',
    hungerGain: 45,
    growthGain: 26,
    affectionGain: 6,
    craftGold: 22,
    craftFood: 26,
    craftHerbs: 0,
    milkCost: 0,
    yieldQty: 4,
    note: '닭·돼지 성장과 수확 품질을 크게 끌어올림',
  },
  milkFormula: {
    id: 'milkFormula',
    name: '아기동물 이유식',
    icon: '🍼',
    hungerGain: 58,
    growthGain: 48,
    affectionGain: 14,
    craftGold: 28,
    craftFood: 16,
    craftHerbs: 0,
    milkCost: 1,
    yieldQty: 3,
    note: '새끼·성장기 동물 급여 시 폭풍 성장 및 친밀도 대폭 상승',
  },
  medicine: {
    id: 'medicine',
    name: '약초 동물치료제',
    icon: '💊',
    hungerGain: 15,
    growthGain: 10,
    affectionGain: 10,
    craftGold: 30,
    craftFood: 0,
    craftHerbs: 2,
    milkCost: 0,
    yieldQty: 2,
    note: '병든 가축을 즉시 치료하고 건강을 크게 회복',
  },
};

/* ============================================================================
 * 4. 생존 요리 12종 (신선도·부패·장수 버프·군량 전환)
 * ============================================================================ */
export interface HomesteadDishDef {
  id: string;
  name: string;
  icon: string;
  requiredKitchenLv: number;
  ingredients: Record<string, number>;
  foodCost: number;
  herbCost: number;
  staminaCost: number;
  hearthCost: number;
  maxFreshDays: number;
  satietyGain: number;
  hydrationGain: number;
  staminaGain: number;
  warmthGain: number;
  rationValue: number;
  sellGold: number;
  fameGain: number;
  buff?: { atkPct: number; defPct: number; moraleBonus: number; durationDays: number };
  description: string;
}

export const HOMESTEAD_DISH_ORDER: string[] = [
  'dish_egg_porridge',
  'dish_duck_egg_soup',
  'dish_march_riceball',
  'dish_smoked_pork',
  'dish_aged_cheese',
  'dish_beef_jerky',
  'dish_pork_gukbap',
  'dish_honey_milk',
  'dish_chicken_hotpot',
  'dish_deer_skewer',
  'dish_antler_tonic',
  'dish_imperial_feast',
];

export const HOMESTEAD_DISHES: Record<string, HomesteadDishDef> = {
  dish_egg_porridge: {
    id: 'dish_egg_porridge', name: '따뜻한 계란죽', icon: '🥚', requiredKitchenLv: 1,
    ingredients: { ing_egg: 2 }, foodCost: 15, herbCost: 0, staminaCost: 6, hearthCost: 6,
    maxFreshDays: 3, satietyGain: 28, hydrationGain: 14, staminaGain: 20, warmthGain: 14,
    rationValue: 45, sellGold: 55, fameGain: 2,
    description: '갓 낳은 달걀로 쑤어 소화가 잘되고 기력을 빠르게 회복합니다.',
  },
  dish_duck_egg_soup: {
    id: 'dish_duck_egg_soup', name: '오리알 맑은장국', icon: '🥣', requiredKitchenLv: 1,
    ingredients: { ing_duck_egg: 2 }, foodCost: 16, herbCost: 0, staminaCost: 6, hearthCost: 7,
    maxFreshDays: 3, satietyGain: 26, hydrationGain: 26, staminaGain: 22, warmthGain: 18,
    rationValue: 48, sellGold: 62, fameGain: 2,
    description: '수분과 염분을 함께 채워주는 산뜻한 생존 국물 요리입니다.',
  },
  dish_march_riceball: {
    id: 'dish_march_riceball', name: '행군용 주먹밥 도시락', icon: '🍙', requiredKitchenLv: 1,
    ingredients: { ing_egg: 1 }, foodCost: 28, herbCost: 0, staminaCost: 5, hearthCost: 5,
    maxFreshDays: 5, satietyGain: 30, hydrationGain: 6, staminaGain: 16, warmthGain: 8,
    rationValue: 75, sellGold: 60, fameGain: 2,
    description: '휴대와 군량 전환 효율이 뛰어난 병영 기본 비상식입니다.',
  },
  dish_smoked_pork: {
    id: 'dish_smoked_pork', name: '참나무 훈제 삼겹육', icon: '🥓', requiredKitchenLv: 1,
    ingredients: { ing_pork: 2 }, foodCost: 10, herbCost: 0, staminaCost: 10, hearthCost: 12,
    maxFreshDays: 7, satietyGain: 44, hydrationGain: 4, staminaGain: 28, warmthGain: 22,
    rationValue: 82, sellGold: 115, fameGain: 4,
    buff: { atkPct: 4, defPct: 3, moraleBonus: 6, durationDays: 2 },
    description: '연기로 말려 오래 보관 가능하며 포만감이 뛰어납니다.',
  },
  dish_aged_cheese: {
    id: 'dish_aged_cheese', name: '숙성 산양 치즈', icon: '🧀', requiredKitchenLv: 2,
    ingredients: { ing_goat_milk: 2 }, foodCost: 5, herbCost: 0, staminaCost: 8, hearthCost: 4,
    maxFreshDays: 9, satietyGain: 34, hydrationGain: 8, staminaGain: 26, warmthGain: 10,
    rationValue: 70, sellGold: 125, fameGain: 5,
    buff: { atkPct: 2, defPct: 8, moraleBonus: 6, durationDays: 3 },
    description: '빙고에 오래 숙성되어 방어력과 지구력을 높이는 고급 유제품입니다.',
  },
  dish_beef_jerky: {
    id: 'dish_beef_jerky', name: '건염 소고기 육포', icon: '🥩', requiredKitchenLv: 2,
    ingredients: { ing_beef: 1 }, foodCost: 12, herbCost: 0, staminaCost: 10, hearthCost: 10,
    maxFreshDays: 12, satietyGain: 32, hydrationGain: 0, staminaGain: 22, warmthGain: 8,
    rationValue: 115, sellGold: 145, fameGain: 5,
    description: '12일간 썩지 않아 원정 군량으로 최고의 가치를 발휘합니다.',
  },
  dish_pork_gukbap: {
    id: 'dish_pork_gukbap', name: '든든한 수육국밥', icon: '🍲', requiredKitchenLv: 2,
    ingredients: { ing_pork: 1, ing_egg: 1 }, foodCost: 22, herbCost: 0, staminaCost: 10, hearthCost: 12,
    maxFreshDays: 4, satietyGain: 50, hydrationGain: 24, staminaGain: 32, warmthGain: 30,
    rationValue: 88, sellGold: 118, fameGain: 5,
    buff: { atkPct: 6, defPct: 5, moraleBonus: 10, durationDays: 2 },
    description: '겨울 추위를 녹이고 전군 사기를 돋우는 진한 국밥입니다.',
  },
  dish_honey_milk: {
    id: 'dish_honey_milk', name: '꿀 우유 보양음료', icon: '🍯', requiredKitchenLv: 2,
    ingredients: { ing_cow_milk: 1, ing_honey: 1 }, foodCost: 8, herbCost: 0, staminaCost: 6, hearthCost: 6,
    maxFreshDays: 5, satietyGain: 30, hydrationGain: 38, staminaGain: 38, warmthGain: 22,
    rationValue: 72, sellGold: 140, fameGain: 6,
    buff: { atkPct: 3, defPct: 6, moraleBonus: 12, durationDays: 2 },
    description: '수분과 기력을 동시에 크게 회복시키는 달콤한 보양식입니다.',
  },
  dish_chicken_hotpot: {
    id: 'dish_chicken_hotpot', name: '약초 백숙 보양전골', icon: '🥘', requiredKitchenLv: 3,
    ingredients: { ing_poultry: 2, ing_egg: 1 }, foodCost: 18, herbCost: 1, staminaCost: 12, hearthCost: 14,
    maxFreshDays: 4, satietyGain: 55, hydrationGain: 28, staminaGain: 45, warmthGain: 34,
    rationValue: 105, sellGold: 175, fameGain: 8,
    buff: { atkPct: 6, defPct: 8, moraleBonus: 14, durationDays: 3 },
    description: '약초를 푹 고아 피로와 추위를 말끔히 풀어줍니다.',
  },
  dish_deer_skewer: {
    id: 'dish_deer_skewer', name: '숯불 사슴꼬치 구이', icon: '🍢', requiredKitchenLv: 3,
    ingredients: { ing_venison: 1, ing_honey: 1 }, foodCost: 10, herbCost: 0, staminaCost: 11, hearthCost: 14,
    maxFreshDays: 5, satietyGain: 52, hydrationGain: 6, staminaGain: 36, warmthGain: 24,
    rationValue: 96, sellGold: 210, fameGain: 10,
    buff: { atkPct: 10, defPct: 4, moraleBonus: 12, durationDays: 3 },
    description: '야성적인 풍미로 장수들의 공격 기세를 한껏 끌어올립니다.',
  },
  dish_antler_tonic: {
    id: 'dish_antler_tonic', name: '녹용 꿀 대보탕', icon: '🍵', requiredKitchenLv: 4,
    ingredients: { ing_antler: 1, ing_honey: 1 }, foodCost: 15, herbCost: 2, staminaCost: 14, hearthCost: 16,
    maxFreshDays: 8, satietyGain: 46, hydrationGain: 36, staminaGain: 60, warmthGain: 42,
    rationValue: 140, sellGold: 320, fameGain: 18,
    buff: { atkPct: 10, defPct: 10, moraleBonus: 20, durationDays: 4 },
    description: '극한의 추위와 피로도 이겨내는 천하제일의 생존 보양탕입니다.',
  },
  dish_imperial_feast: {
    id: 'dish_imperial_feast', name: '황실 성대한 만찬', icon: '👑', requiredKitchenLv: 5,
    ingredients: { ing_beef: 1, ing_pork: 1, ing_honey: 1, ing_cow_milk: 1 },
    foodCost: 30, herbCost: 1, staminaCost: 18, hearthCost: 20,
    maxFreshDays: 6, satietyGain: 75, hydrationGain: 40, staminaGain: 65, warmthGain: 40,
    rationValue: 190, sellGold: 460, fameGain: 28,
    buff: { atkPct: 12, defPct: 12, moraleBonus: 25, durationDays: 5 },
    description: '직접 키운 축산물로 차린 성대한 만찬으로 위명과 전군 사기를 크게 높입니다.',
  },
};

/* ============================================================================
 * 5. 생활권 생존 시설 6종
 * ============================================================================ */
export interface HomesteadFacilityDef {
  id: HomesteadFacilityId;
  name: string;
  hanja: string;
  maxLv: number;
  baseGold: number;
  baseWood: number;
  baseStone: number;
  effectText: string;
}

export const HOMESTEAD_FACILITY_ORDER: HomesteadFacilityId[] = [
  'coop',
  'barn',
  'cellar',
  'hearth',
  'kitchen',
  'well',
];

export const HOMESTEAD_FACILITIES: Record<HomesteadFacilityId, HomesteadFacilityDef> = {
  coop: {
    id: 'coop', name: '닭장·오리우리·벌터', hanja: '雞舍蜂場', maxLv: 5,
    baseGold: 130, baseWood: 12, baseStone: 6,
    effectText: '소형 가축 수용 +3마리/Lv · 산출량 보너스',
  },
  barn: {
    id: 'barn', name: '대축사·외양간', hanja: '大畜舍', maxLv: 5,
    baseGold: 180, baseWood: 18, baseStone: 12,
    effectText: '대형 가축 수용 +2마리/Lv · 일일 청결 유지력↑',
  },
  cellar: {
    id: 'cellar', name: '빙고 저장고', hanja: '氷庫', maxLv: 5,
    baseGold: 160, baseWood: 10, baseStone: 16,
    effectText: '조리 음식 신선도 +1일/Lv · 여름철 부패 방지',
  },
  hearth: {
    id: 'hearth', name: '온돌 화덕', hanja: '溫突火爐', maxLv: 5,
    baseGold: 140, baseWood: 14, baseStone: 14,
    effectText: '화덕 연료 효율↑ · 겨울철 체온 유지 강화',
  },
  kitchen: {
    id: 'kitchen', name: '수라간 주방', hanja: '水剌間', maxLv: 5,
    baseGold: 170, baseWood: 14, baseStone: 10,
    effectText: '상위 생존 요리 12종 해금 · 조리 기력 소모 절감',
  },
  well: {
    id: 'well', name: '석조 우물', hanja: '石井', maxLv: 5,
    baseGold: 110, baseWood: 8, baseStone: 14,
    effectText: '식수 길어오기 양 +12/Lv · 자동 식수 보충',
  },
};

export function getHomesteadFacilityCost(id: HomesteadFacilityId, curLv: number) {
  const d = HOMESTEAD_FACILITIES[id];
  const scale = 1 + (curLv - 1) * 0.72;
  return {
    gold: Math.round(d.baseGold * scale),
    wood: Math.max(1, Math.round(d.baseWood * scale)),
    stone: Math.max(1, Math.round(d.baseStone * scale)),
  };
}

export function getCoopCapacity(state: HomesteadSurvivalState): number {
  return 4 + (state.facilities.coop ?? 1) * 3;
}

export function getBarnCapacity(state: HomesteadSurvivalState): number {
  return 3 + (state.facilities.barn ?? 1) * 2;
}

export function countAnimalsByFacility(state: HomesteadSurvivalState) {
  let coop = 0;
  let barn = 0;
  for (const a of state.animals) {
    const sp = LIVESTOCK_SPECIES[a.speciesId];
    if (sp?.facilityKey === 'coop') coop += 1;
    else barn += 1;
  }
  return { coop, barn };
}

function appendLog(
  logs: HomesteadSurvivalLogEntry[],
  day: number,
  text: string,
  tone: 'GOOD' | 'WARN' | 'INFO'
): HomesteadSurvivalLogEntry[] {
  return [{ day, text, tone }, ...logs].slice(0, 18);
}

function makeAnimal(
  seq: number,
  speciesId: LivestockSpeciesId,
  customName?: string,
  stage: AnimalGrowthStage = 'BABY'
): LivestockAnimalState {
  const sp = LIVESTOCK_SPECIES[speciesId];
  return {
    id: `liv_${speciesId}_${seq}`,
    speciesId,
    name: customName ?? `${sp.babyName} #${seq}`,
    stage,
    ageDays: 1,
    growthExp: 0,
    hunger: 85,
    thirst: 85,
    health: 100,
    hygiene: 90,
    affection: 35,
    fedToday: false,
    wateredToday: false,
    pettedToday: false,
    readyProduce: 0,
    sick: false,
    breedCooldownDays: 0,
    totalHarvests: 0,
  };
}

export function createDefaultHomesteadState(day = 1): HomesteadSurvivalState {
  return {
    playerSatiety: 88,
    playerHydration: 88,
    playerStamina: 95,
    playerWarmth: 86,
    hearthFire: 65,
    waterWell: 45,
    penCleanliness: 90,
    feedStock: {
      forage: 8,
      grain: 8,
      milkFormula: 4,
      medicine: 2,
    },
    facilities: {
      coop: 1,
      barn: 1,
      cellar: 1,
      hearth: 1,
      kitchen: 1,
      well: 1,
    },
    animals: [
      makeAnimal(1, 'chicken', '황금 병아리', 'BABY'),
      makeAnimal(2, 'pig', '복덩이 아기돼지', 'BABY'),
    ],
    ingredients: {
      ing_egg: 4,
      ing_salt: 4,
    },
    dishes: [
      {
        batchId: 'dish_init_1',
        dishId: 'dish_egg_porridge',
        qty: 2,
        freshDaysLeft: 3,
        maxFreshDays: 3,
      },
    ],
    activeMealBuff: null,
    survivalLog: [
      {
        day,
        text: '생활권 목장 개장! 황금 병아리와 복덩이 아기돼지를 새끼부터 먹이 주며 키워보세요.',
        tone: 'GOOD',
      },
    ],
    totalDishesCooked: 0,
    totalHarvests: 0,
    totalBabiesBorn: 0,
    totalAnimalsRaised: 0,
    daysSurvived: 0,
    lastTickDay: day,
    seqCounter: 3,
  };
}

export function normalizeHomesteadState(
  raw: HomesteadSurvivalState | undefined,
  day = 1
): HomesteadSurvivalState {
  if (!raw || typeof raw !== 'object') {
    return createDefaultHomesteadState(day);
  }
  const base = createDefaultHomesteadState(day);
  return {
    playerSatiety: clamp0100(raw.playerSatiety, base.playerSatiety),
    playerHydration: clamp0100(raw.playerHydration, base.playerHydration),
    playerStamina: clamp0100(raw.playerStamina, base.playerStamina),
    playerWarmth: clamp0100(raw.playerWarmth, base.playerWarmth),
    hearthFire: clamp0100(raw.hearthFire, base.hearthFire),
    waterWell: Math.max(0, Math.round(raw.waterWell ?? base.waterWell)),
    penCleanliness: clamp0100(raw.penCleanliness, base.penCleanliness),
    feedStock: {
      forage: Math.max(0, Math.round(raw.feedStock?.forage ?? base.feedStock.forage)),
      grain: Math.max(0, Math.round(raw.feedStock?.grain ?? base.feedStock.grain)),
      milkFormula: Math.max(0, Math.round(raw.feedStock?.milkFormula ?? base.feedStock.milkFormula)),
      medicine: Math.max(0, Math.round(raw.feedStock?.medicine ?? base.feedStock.medicine)),
    },
    facilities: {
      coop: Math.max(1, Math.round(raw.facilities?.coop ?? 1)),
      barn: Math.max(1, Math.round(raw.facilities?.barn ?? 1)),
      cellar: Math.max(1, Math.round(raw.facilities?.cellar ?? 1)),
      hearth: Math.max(1, Math.round(raw.facilities?.hearth ?? 1)),
      kitchen: Math.max(1, Math.round(raw.facilities?.kitchen ?? 1)),
      well: Math.max(1, Math.round(raw.facilities?.well ?? 1)),
    },
    animals: Array.isArray(raw.animals) ? raw.animals.slice(0, 60) : base.animals,
    ingredients: { ...(raw.ingredients ?? base.ingredients) },
    dishes: Array.isArray(raw.dishes)
      ? raw.dishes.filter((b) => b && b.qty > 0 && b.freshDaysLeft > 0)
      : base.dishes,
    activeMealBuff:
      raw.activeMealBuff && raw.activeMealBuff.expiresDay >= day ? raw.activeMealBuff : null,
    survivalLog: Array.isArray(raw.survivalLog) ? raw.survivalLog.slice(0, 18) : base.survivalLog,
    totalDishesCooked: raw.totalDishesCooked ?? 0,
    totalHarvests: raw.totalHarvests ?? 0,
    totalBabiesBorn: raw.totalBabiesBorn ?? 0,
    totalAnimalsRaised: raw.totalAnimalsRaised ?? 0,
    daysSurvived: raw.daysSurvived ?? 0,
    lastTickDay: raw.lastTickDay ?? day,
    seqCounter: Math.max(3, raw.seqCounter ?? base.seqCounter),
  };
}

function clamp0100(v: number | undefined, fallback: number): number {
  if (typeof v !== 'number' || Number.isNaN(v)) return fallback;
  return Math.max(0, Math.min(100, Math.round(v)));
}

function applyAnimalExp(
  animal: LivestockAnimalState,
  expGain: number
): { animal: LivestockAnimalState; grewTo?: AnimalGrowthStage } {
  const sp = LIVESTOCK_SPECIES[animal.speciesId];
  const stageMeta = GROWTH_STAGE_META[animal.stage];
  if (!stageMeta.next) {
    return { animal: { ...animal, growthExp: sp.growthPerStageExp } };
  }
  const nextExp = animal.growthExp + expGain;
  if (nextExp >= sp.growthPerStageExp) {
    const nextStage = stageMeta.next;
    return {
      animal: {
        ...animal,
        stage: nextStage,
        growthExp: nextExp - sp.growthPerStageExp,
        name:
          animal.name.includes(sp.babyName) && (nextStage === 'ADULT' || nextStage === 'PRIME')
            ? animal.name.replace(sp.babyName, sp.name)
            : animal.name,
        readyProduce:
          nextStage === 'ADULT' ? Math.max(animal.readyProduce, 1) : animal.readyProduce,
      },
      grewTo: nextStage,
    };
  }
  return { animal: { ...animal, growthExp: nextExp } };
}

/* ============================================================================
 * 6. 가축 육성 · 수확 · 번식 액션
 * ============================================================================ */
export function adoptBabyAnimalOnSave(
  save: GameSaveState,
  speciesId: LivestockSpeciesId
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const sp = LIVESTOCK_SPECIES[speciesId];
  if (!sp) return { ok: false, message: '알 수 없는 동물입니다.', nextSave: save };
  const hs = normalizeHomesteadState(save.homestead, save.day);
  const counts = countAnimalsByFacility(hs);
  if (sp.facilityKey === 'coop' && counts.coop >= getCoopCapacity(hs)) {
    return { ok: false, message: `닭장·벌터 수용 한도(${getCoopCapacity(hs)}마리)가 가득 찼습니다.`, nextSave: save };
  }
  if (sp.facilityKey === 'barn' && counts.barn >= getBarnCapacity(hs)) {
    return { ok: false, message: `대축사 수용 한도(${getBarnCapacity(hs)}마리)가 가득 찼습니다.`, nextSave: save };
  }
  if (save.gold < sp.adoptGold || (save.food ?? 0) < sp.adoptFood) {
    return {
      ok: false,
      message: `분양 자원 부족 (은 ${sp.adoptGold} · 군량 ${sp.adoptFood})`,
      nextSave: save,
    };
  }
  const seq = hs.seqCounter + 1;
  const baby = makeAnimal(seq, speciesId);
  const nextHs: HomesteadSurvivalState = {
    ...hs,
    seqCounter: seq,
    animals: [baby, ...hs.animals],
    survivalLog: appendLog(hs.survivalLog, save.day, `${sp.icon} ${baby.name} 분양 완료! 새끼부터 정성껏 키워보세요.`, 'GOOD'),
  };
  return {
    ok: true,
    message: `${sp.icon} [${sp.babyName}] 입양 완료! 사료·물·돌봄으로 성장시켜 보세요.`,
    nextSave: {
      ...save,
      gold: save.gold - sp.adoptGold,
      food: (save.food ?? 0) - sp.adoptFood,
      homestead: nextHs,
    },
  };
}

export function feedAnimalOnSave(
  save: GameSaveState,
  animalId: string,
  preferredFeed?: HomesteadFeedKind
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const hs = normalizeHomesteadState(save.homestead, save.day);
  const idx = hs.animals.findIndex((a) => a.id === animalId);
  if (idx < 0) return { ok: false, message: '동물을 찾을 수 없습니다.', nextSave: save };
  const target = hs.animals[idx];
  const sp = LIVESTOCK_SPECIES[target.speciesId];

  const feedOrder: HomesteadFeedKind[] = preferredFeed
    ? [preferredFeed]
    : target.stage === 'BABY'
    ? ['milkFormula', sp.preferredFeed, 'grain', 'forage']
    : [sp.preferredFeed, 'grain', 'forage', 'milkFormula'];
  const chosen = feedOrder.find((k) => k !== 'medicine' && hs.feedStock[k] > 0);
  if (!chosen) {
    return { ok: false, message: '사용 가능한 사료가 없습니다. [사료·약재 제조] 탭에서 먼저 만드세요.', nextSave: save };
  }
  const feedDef = HOMESTEAD_FEEDS[chosen];
  const isBabyBonus = (target.stage === 'BABY' || target.stage === 'JUVENILE') && chosen === 'milkFormula';
  const expGain = Math.round(
    feedDef.growthGain * (isBabyBonus ? 1.35 : chosen === sp.preferredFeed ? 1.2 : 1)
  );
  const nextAnimalBase: LivestockAnimalState = {
    ...target,
    hunger: Math.min(100, target.hunger + feedDef.hungerGain),
    affection: Math.min(100, target.affection + feedDef.affectionGain),
    health: Math.min(100, target.health + (isBabyBonus ? 8 : 3)),
    fedToday: true,
  };
  const { animal: updated, grewTo } = applyAnimalExp(nextAnimalBase, expGain);
  const nextAnimals = [...hs.animals];
  nextAnimals[idx] = updated;

  const growText = grewTo ? ` → [${GROWTH_STAGE_META[grewTo].label}]로 성장!` : '';
  const msg = `${sp.icon} ${target.name}에게 ${feedDef.name} 급여 완료! (포만 +${feedDef.hungerGain} · 성장EXP +${expGain}${growText})`;
  return {
    ok: true,
    message: msg,
    nextSave: {
      ...save,
      homestead: {
        ...hs,
        animals: nextAnimals,
        feedStock: { ...hs.feedStock, [chosen]: hs.feedStock[chosen] - 1 },
        totalAnimalsRaised: hs.totalAnimalsRaised + (grewTo === 'ADULT' ? 1 : 0),
        survivalLog: appendLog(hs.survivalLog, save.day, msg, grewTo ? 'GOOD' : 'INFO'),
      },
    },
  };
}

export function waterAnimalOnSave(
  save: GameSaveState,
  animalId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const hs = normalizeHomesteadState(save.homestead, save.day);
  if (hs.waterWell < 2) {
    return { ok: false, message: '우물 식수가 부족합니다. 먼저 [우물 긷기]를 실행하세요.', nextSave: save };
  }
  const idx = hs.animals.findIndex((a) => a.id === animalId);
  if (idx < 0) return { ok: false, message: '동물을 찾을 수 없습니다.', nextSave: save };
  const target = hs.animals[idx];
  const { animal: updated, grewTo } = applyAnimalExp(
    {
      ...target,
      thirst: Math.min(100, target.thirst + 45),
      health: Math.min(100, target.health + 2),
      wateredToday: true,
    },
    8
  );
  const nextAnimals = [...hs.animals];
  nextAnimals[idx] = updated;
  return {
    ok: true,
    message: `${LIVESTOCK_SPECIES[target.speciesId].icon} ${target.name}에게 맑은 물 급수 완료!${grewTo ? ` (${GROWTH_STAGE_META[grewTo].label} 성장!)` : ''}`,
    nextSave: {
      ...save,
      homestead: {
        ...hs,
        waterWell: Math.max(0, hs.waterWell - 2),
        animals: nextAnimals,
        totalAnimalsRaised: hs.totalAnimalsRaised + (grewTo === 'ADULT' ? 1 : 0),
      },
    },
  };
}

export function petAnimalOnSave(
  save: GameSaveState,
  animalId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const hs = normalizeHomesteadState(save.homestead, save.day);
  const idx = hs.animals.findIndex((a) => a.id === animalId);
  if (idx < 0) return { ok: false, message: '동물을 찾을 수 없습니다.', nextSave: save };
  const target = hs.animals[idx];
  if (target.pettedToday) {
    return { ok: false, message: `${target.name}은(는) 오늘 이미 충분히 돌보았습니다.`, nextSave: save };
  }
  const { animal: updated, grewTo } = applyAnimalExp(
    {
      ...target,
      affection: Math.min(100, target.affection + 16),
      health: Math.min(100, target.health + 4),
      pettedToday: true,
    },
    14
  );
  const nextAnimals = [...hs.animals];
  nextAnimals[idx] = updated;
  return {
    ok: true,
    message: `${LIVESTOCK_SPECIES[target.speciesId].icon} ${target.name} 쓰다듬기 완료! (친밀도 +16${grewTo ? ` · ${GROWTH_STAGE_META[grewTo].label} 성장!` : ''})`,
    nextSave: {
      ...save,
      homestead: {
        ...hs,
        animals: nextAnimals,
        totalAnimalsRaised: hs.totalAnimalsRaised + (grewTo === 'ADULT' ? 1 : 0),
      },
    },
  };
}

export function treatAnimalOnSave(
  save: GameSaveState,
  animalId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const hs = normalizeHomesteadState(save.homestead, save.day);
  if (hs.feedStock.medicine <= 0) {
    return { ok: false, message: '동물치료제가 없습니다. 사료 제조 탭에서 약초로 조제하세요.', nextSave: save };
  }
  const idx = hs.animals.findIndex((a) => a.id === animalId);
  if (idx < 0) return { ok: false, message: '동물을 찾을 수 없습니다.', nextSave: save };
  const target = hs.animals[idx];
  if (!target.sick && target.health >= 95) {
    return { ok: false, message: `${target.name}은(는) 이미 건강한 상태입니다.`, nextSave: save };
  }
  const nextAnimals = [...hs.animals];
  nextAnimals[idx] = {
    ...target,
    sick: false,
    health: Math.min(100, target.health + 45),
    affection: Math.min(100, target.affection + 10),
  };
  return {
    ok: true,
    message: `💊 ${target.name} 치료 완료! 건강이 크게 회복되었습니다.`,
    nextSave: {
      ...save,
      homestead: {
        ...hs,
        feedStock: { ...hs.feedStock, medicine: hs.feedStock.medicine - 1 },
        animals: nextAnimals,
        survivalLog: appendLog(hs.survivalLog, save.day, `💊 ${target.name} 질병 치료 완료.`, 'GOOD'),
      },
    },
  };
}

export function harvestAnimalOnSave(
  save: GameSaveState,
  animalId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const hs = normalizeHomesteadState(save.homestead, save.day);
  const idx = hs.animals.findIndex((a) => a.id === animalId);
  if (idx < 0) return { ok: false, message: '동물을 찾을 수 없습니다.', nextSave: save };
  const target = hs.animals[idx];
  if (target.readyProduce <= 0) {
    return { ok: false, message: '아직 수확할 축산물이 준비되지 않았습니다.', nextSave: save };
  }
  const sp = LIVESTOCK_SPECIES[target.speciesId];
  const stageMult = GROWTH_STAGE_META[target.stage].prodMult;
  const affBonus = target.affection >= 75 ? 1 : 0;
  const primaryQty = Math.max(1, Math.round(sp.baseHarvestQty * target.readyProduce * stageMult) + affBonus);
  const secQty = target.stage === 'PRIME' ? 2 : target.stage === 'ADULT' ? 1 : 0;

  const nextIngredients = { ...hs.ingredients };
  nextIngredients[sp.primaryProductId] = (nextIngredients[sp.primaryProductId] ?? 0) + primaryQty;
  if (secQty > 0) {
    nextIngredients[sp.secondaryProductId] = (nextIngredients[sp.secondaryProductId] ?? 0) + secQty;
  }

  // 기존 치소 생산(chisoIndustry) 재료창고와 연동
  const ind = normalizeChisoIndustryState(save.chisoIndustry, save.day);
  const nextChisoMats = { ...ind.materials };
  if (sp.chisoMirrorId) {
    nextChisoMats[sp.chisoMirrorId] = (nextChisoMats[sp.chisoMirrorId] ?? 0) + primaryQty;
  }

  const nextAnimals = [...hs.animals];
  nextAnimals[idx] = {
    ...target,
    readyProduce: 0,
    totalHarvests: target.totalHarvests + 1,
  };

  const pDef = HOMESTEAD_INGREDIENTS[sp.primaryProductId];
  const sDef = HOMESTEAD_INGREDIENTS[sp.secondaryProductId];
  const text = `${sp.icon} ${target.name} 수확: ${pDef.name} +${primaryQty}${secQty > 0 ? `, ${sDef.name} +${secQty}` : ''}`;
  return {
    ok: true,
    message: text,
    nextSave: {
      ...save,
      chisoIndustry: { ...ind, materials: nextChisoMats },
      homestead: {
        ...hs,
        animals: nextAnimals,
        ingredients: nextIngredients,
        totalHarvests: hs.totalHarvests + 1,
        survivalLog: appendLog(hs.survivalLog, save.day, text, 'GOOD'),
      },
    },
  };
}

export function breedAnimalsOnSave(
  save: GameSaveState,
  speciesId: LivestockSpeciesId
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const hs = normalizeHomesteadState(save.homestead, save.day);
  const sp = LIVESTOCK_SPECIES[speciesId];
  const counts = countAnimalsByFacility(hs);
  if (sp.facilityKey === 'coop' && counts.coop >= getCoopCapacity(hs)) {
    return { ok: false, message: '닭장·벌터 수용 공간이 부족합니다. 시설을 증축하세요.', nextSave: save };
  }
  if (sp.facilityKey === 'barn' && counts.barn >= getBarnCapacity(hs)) {
    return { ok: false, message: '대축사 수용 공간이 부족합니다. 시설을 증축하세요.', nextSave: save };
  }
  const eligible = hs.animals.filter(
    (a) =>
      a.speciesId === speciesId &&
      (a.stage === 'ADULT' || a.stage === 'PRIME') &&
      !a.sick &&
      a.breedCooldownDays <= 0 &&
      a.affection >= 55
  );
  if (eligible.length < 2) {
    return {
      ok: false,
      message: `${sp.name} 번식에는 건강한 성체 이상·친밀도 55+·쿨타임 완료 개체가 2마리 필요합니다.`,
      nextSave: save,
    };
  }
  const p1 = eligible[0].id;
  const p2 = eligible[1].id;
  const seq = hs.seqCounter + 1;
  const baby = makeAnimal(seq, speciesId, `${sp.babyName} (자손#${seq})`, 'BABY');
  const nextAnimals = [
    baby,
    ...hs.animals.map((a) =>
      a.id === p1 || a.id === p2
        ? { ...a, breedCooldownDays: 3, hunger: Math.max(20, a.hunger - 12) }
        : a
    ),
  ];
  const msg = `🎉 ${sp.name} 번식 성공! 새 [${baby.name}]이(가) 태어났습니다!`;
  return {
    ok: true,
    message: msg,
    nextSave: {
      ...save,
      fame: (save.fame ?? 0) + 10,
      homestead: {
        ...hs,
        seqCounter: seq,
        animals: nextAnimals,
        totalBabiesBorn: hs.totalBabiesBorn + 1,
        survivalLog: appendLog(hs.survivalLog, save.day, msg, 'GOOD'),
      },
    },
  };
}

export function feedAllAnimalsOnSave(save: GameSaveState): {
  ok: boolean;
  message: string;
  nextSave: GameSaveState;
} {
  let cur = save;
  let fed = 0;
  let watered = 0;
  const ids = normalizeHomesteadState(save.homestead, save.day).animals.map((a) => a.id);
  for (const id of ids) {
    const hsNow = normalizeHomesteadState(cur.homestead, cur.day);
    const a = hsNow.animals.find((x) => x.id === id);
    if (!a) continue;
    if (a.hunger < 92) {
      const f = feedAnimalOnSave(cur, id);
      if (f.ok) {
        cur = f.nextSave;
        fed += 1;
      }
    }
    if (a.thirst < 92) {
      const w = waterAnimalOnSave(cur, id);
      if (w.ok) {
        cur = w.nextSave;
        watered += 1;
      }
    }
  }
  if (fed === 0 && watered === 0) {
    return { ok: false, message: '급여할 대상이 없거나 사료·식수가 부족합니다.', nextSave: save };
  }
  return {
    ok: true,
    message: `전 축사 일괄 돌봄 완료! (먹이 ${fed}회 · 물 ${watered}회)`,
    nextSave: cur,
  };
}

export function harvestAllAnimalsOnSave(save: GameSaveState): {
  ok: boolean;
  message: string;
  nextSave: GameSaveState;
} {
  let cur = save;
  let count = 0;
  const ids = normalizeHomesteadState(save.homestead, save.day)
    .animals.filter((a) => a.readyProduce > 0)
    .map((a) => a.id);
  for (const id of ids) {
    const r = harvestAnimalOnSave(cur, id);
    if (r.ok) {
      cur = r.nextSave;
      count += 1;
    }
  }
  if (count === 0) {
    return { ok: false, message: '지금 수확할 수 있는 축산물이 없습니다.', nextSave: save };
  }
  return {
    ok: true,
    message: `전 축사 일괄 수확 완료! (${count}마리 산출물 입고)`,
    nextSave: cur,
  };
}

/* ============================================================================
 * 7. 생존 활동 · 사료 제조 · 요리 · 섭취/활용 · 시설 증축
 * ============================================================================ */
export function cleanPenOnSave(save: GameSaveState): {
  ok: boolean;
  message: string;
  nextSave: GameSaveState;
} {
  const hs = normalizeHomesteadState(save.homestead, save.day);
  if (hs.playerStamina < 6) {
    return { ok: false, message: '기력이 부족합니다. 음식을 섭취해 기력을 회복하세요.', nextSave: save };
  }
  const nextAnimals = hs.animals.map((a) => ({
    ...a,
    hygiene: Math.min(100, a.hygiene + 35),
    health: Math.min(100, a.health + 4),
  }));
  return {
    ok: true,
    message: '축사 청소 완료! 청결도 +40 · 가축 질병 위험이 크게 줄었습니다.',
    nextSave: {
      ...save,
      homestead: {
        ...hs,
        penCleanliness: Math.min(100, hs.penCleanliness + 40),
        playerStamina: Math.max(0, hs.playerStamina - 6),
        animals: nextAnimals,
      },
    },
  };
}

export function gatherWaterOnSave(save: GameSaveState): {
  ok: boolean;
  message: string;
  nextSave: GameSaveState;
} {
  const hs = normalizeHomesteadState(save.homestead, save.day);
  if (hs.playerStamina < 5) {
    return { ok: false, message: '기력이 부족합니다. 음식을 섭취해 기력을 회복하세요.', nextSave: save };
  }
  const gain = 20 + (hs.facilities.well ?? 1) * 12;
  return {
    ok: true,
    message: `석조 우물에서 맑은 물 +${gain}통 길어왔습니다. (수분 +18)`,
    nextSave: {
      ...save,
      homestead: {
        ...hs,
        waterWell: Math.min(240, hs.waterWell + gain),
        playerHydration: Math.min(100, hs.playerHydration + 18),
        playerStamina: Math.max(0, hs.playerStamina - 5),
      },
    },
  };
}

export function stokeHearthOnSave(save: GameSaveState): {
  ok: boolean;
  message: string;
  nextSave: GameSaveState;
} {
  const hs = normalizeHomesteadState(save.homestead, save.day);
  const woodCost = 4;
  if (save.wood < woodCost) {
    return { ok: false, message: `장작 목재(${woodCost}개)가 부족합니다.`, nextSave: save };
  }
  const gain = 30 + (hs.facilities.hearth ?? 1) * 6;
  return {
    ok: true,
    message: `온돌 화덕에 장작을 지폈습니다! (화력 +${gain} · 체온 +25)`,
    nextSave: {
      ...save,
      wood: save.wood - woodCost,
      homestead: {
        ...hs,
        hearthFire: Math.min(100, hs.hearthFire + gain),
        playerWarmth: Math.min(100, hs.playerWarmth + 25),
      },
    },
  };
}

export function craftFeedOnSave(
  save: GameSaveState,
  feedKind: HomesteadFeedKind
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const hs = normalizeHomesteadState(save.homestead, save.day);
  const def = HOMESTEAD_FEEDS[feedKind];
  if (save.gold < def.craftGold) {
    return { ok: false, message: `은화 ${def.craftGold}이(가) 부족합니다.`, nextSave: save };
  }
  if ((save.food ?? 0) < def.craftFood) {
    return { ok: false, message: `군량 ${def.craftFood}이(가) 부족합니다.`, nextSave: save };
  }
  if ((save.herbs ?? 0) < def.craftHerbs) {
    return { ok: false, message: `약초 ${def.craftHerbs}개가 부족합니다.`, nextSave: save };
  }
  const curMilk = (hs.ingredients.ing_cow_milk ?? 0) + (hs.ingredients.ing_goat_milk ?? 0);
  if (def.milkCost > 0 && curMilk < def.milkCost) {
    return { ok: false, message: '신선 우유 또는 산양유가 1병 필요합니다.', nextSave: save };
  }
  const nextIngredients = { ...hs.ingredients };
  if (def.milkCost > 0) {
    if ((nextIngredients.ing_cow_milk ?? 0) >= def.milkCost) {
      nextIngredients.ing_cow_milk -= def.milkCost;
    } else {
      nextIngredients.ing_goat_milk = Math.max(0, (nextIngredients.ing_goat_milk ?? 0) - def.milkCost);
    }
  }
  return {
    ok: true,
    message: `${def.icon} ${def.name} +${def.yieldQty}개 제조 완료!`,
    nextSave: {
      ...save,
      gold: save.gold - def.craftGold,
      food: (save.food ?? 0) - def.craftFood,
      herbs: (save.herbs ?? 0) - def.craftHerbs,
      homestead: {
        ...hs,
        ingredients: nextIngredients,
        feedStock: { ...hs.feedStock, [feedKind]: hs.feedStock[feedKind] + def.yieldQty },
      },
    },
  };
}

export function cookDishOnSave(
  save: GameSaveState,
  dishId: string
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const hs = normalizeHomesteadState(save.homestead, save.day);
  const def = HOMESTEAD_DISHES[dishId];
  if (!def) return { ok: false, message: '알 수 없는 요리입니다.', nextSave: save };
  if (hs.facilities.kitchen < def.requiredKitchenLv) {
    return {
      ok: false,
      message: `수라간 주방 Lv.${def.requiredKitchenLv} 이상 필요합니다.`,
      nextSave: save,
    };
  }
  if ((save.food ?? 0) < def.foodCost || (save.herbs ?? 0) < def.herbCost) {
    return {
      ok: false,
      message: `기초 식자재 부족 (군량 ${def.foodCost}${def.herbCost > 0 ? ` · 약초 ${def.herbCost}` : ''})`,
      nextSave: save,
    };
  }
  const stCost = Math.max(2, def.staminaCost - (hs.facilities.kitchen - 1));
  if (hs.playerStamina < stCost) {
    return { ok: false, message: `조리 기력(${stCost})이 부족합니다. 먼저 음식을 섭취하세요.`, nextSave: save };
  }
  if (hs.hearthFire < def.hearthCost) {
    return { ok: false, message: `화덕 화력(${def.hearthCost})이 부족합니다. 장작을 지피세요.`, nextSave: save };
  }
  for (const [ingId, need] of Object.entries(def.ingredients)) {
    if ((hs.ingredients[ingId] ?? 0) < need) {
      const iName = HOMESTEAD_INGREDIENTS[ingId]?.name ?? ingId;
      return { ok: false, message: `식재료 부족: ${iName} ${need}개 필요`, nextSave: save };
    }
  }
  const nextIngredients = { ...hs.ingredients };
  for (const [ingId, need] of Object.entries(def.ingredients)) {
    nextIngredients[ingId] -= need;
  }
  const maxFresh = def.maxFreshDays + (hs.facilities.cellar - 1);
  const existingIdx = hs.dishes.findIndex(
    (b) => b.dishId === dishId && b.freshDaysLeft === maxFresh
  );
  const nextDishes: HomesteadDishBatch[] = [...hs.dishes];
  if (existingIdx >= 0) {
    nextDishes[existingIdx] = {
      ...nextDishes[existingIdx],
      qty: nextDishes[existingIdx].qty + 1,
    };
  } else {
    nextDishes.push({
      batchId: `db_${hs.seqCounter + 1}`,
      dishId,
      qty: 1,
      freshDaysLeft: maxFresh,
      maxFreshDays: maxFresh,
    });
  }
  const msg = `${def.icon} [${def.name}] 완성! (신선 보관 ${maxFresh}일)`;
  return {
    ok: true,
    message: msg,
    nextSave: {
      ...save,
      food: (save.food ?? 0) - def.foodCost,
      herbs: (save.herbs ?? 0) - def.herbCost,
      homestead: {
        ...hs,
        seqCounter: hs.seqCounter + 1,
        playerStamina: Math.max(0, hs.playerStamina - stCost),
        hearthFire: Math.max(0, hs.hearthFire - def.hearthCost),
        ingredients: nextIngredients,
        dishes: nextDishes,
        totalDishesCooked: hs.totalDishesCooked + 1,
        survivalLog: appendLog(hs.survivalLog, save.day, msg, 'GOOD'),
      },
    },
  };
}

export function consumeDishOnSave(
  save: GameSaveState,
  batchId: string,
  mode: 'EAT' | 'RATION' | 'HERO_BUFF' | 'SELL'
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const hs = normalizeHomesteadState(save.homestead, save.day);
  const idx = hs.dishes.findIndex((b) => b.batchId === batchId && b.qty > 0);
  if (idx < 0) return { ok: false, message: '보유한 요리를 찾을 수 없습니다.', nextSave: save };
  const batch = hs.dishes[idx];
  const def = HOMESTEAD_DISHES[batch.dishId];
  if (!def) return { ok: false, message: '요리 정의를 찾을 수 없습니다.', nextSave: save };

  const nextDishes = [...hs.dishes];
  if (batch.qty <= 1) nextDishes.splice(idx, 1);
  else nextDishes[idx] = { ...batch, qty: batch.qty - 1 };

  if (mode === 'EAT') {
    return {
      ok: true,
      message: `${def.icon} [${def.name}] 식사 완료! 포만+${def.satietyGain} · 수분+${def.hydrationGain} · 기력+${def.staminaGain} · 체온+${def.warmthGain}`,
      nextSave: {
        ...save,
        homestead: {
          ...hs,
          dishes: nextDishes,
          playerSatiety: Math.min(100, hs.playerSatiety + def.satietyGain),
          playerHydration: Math.min(100, hs.playerHydration + def.hydrationGain),
          playerStamina: Math.min(100, hs.playerStamina + def.staminaGain),
          playerWarmth: Math.min(100, hs.playerWarmth + def.warmthGain),
          survivalLog: appendLog(hs.survivalLog, save.day, `${def.icon} ${def.name} 섭취 (생존력 대폭 회복)`, 'GOOD'),
        },
      },
    };
  }
  if (mode === 'RATION') {
    return {
      ok: true,
      message: `${def.icon} [${def.name}] → 군량 +${def.rationValue} 전환 완료!`,
      nextSave: {
        ...save,
        food: (save.food ?? 0) + def.rationValue,
        homestead: { ...hs, dishes: nextDishes },
      },
    };
  }
  if (mode === 'SELL') {
    return {
      ok: true,
      message: `${def.icon} [${def.name}] 상단 판매 완료! (+${def.sellGold}은 · 위명 +${def.fameGain})`,
      nextSave: {
        ...save,
        gold: save.gold + def.sellGold,
        fame: (save.fame ?? 0) + def.fameGain,
        homestead: { ...hs, dishes: nextDishes },
      },
    };
  }
  // HERO_BUFF: 전군·성채 사기 진작 & 장수 버프
  const buffInfo = def.buff ?? { atkPct: 4, defPct: 4, moraleBonus: 6, durationDays: 2 };
  const nextCastles = save.castleStates ? { ...save.castleStates } : undefined;
  if (nextCastles) {
    for (const pid of Object.keys(nextCastles)) {
      nextCastles[pid] = {
        ...nextCastles[pid],
        morale: Math.min(100, (nextCastles[pid].morale ?? 80) + buffInfo.moraleBonus),
      };
    }
  }
  const msg = `${def.icon} [${def.name}] 전군 식사 대접! 공+${buffInfo.atkPct}% · 방+${buffInfo.defPct}% (${buffInfo.durationDays}일) · 성채 사기 +${buffInfo.moraleBonus}`;
  return {
    ok: true,
    message: msg,
    nextSave: {
      ...save,
      fame: (save.fame ?? 0) + def.fameGain,
      castleStates: nextCastles,
      homestead: {
        ...hs,
        dishes: nextDishes,
        activeMealBuff: {
          dishId: def.id,
          dishName: def.name,
          atkPct: buffInfo.atkPct,
          defPct: buffInfo.defPct,
          moraleBonus: buffInfo.moraleBonus,
          expiresDay: save.day + buffInfo.durationDays,
        },
        survivalLog: appendLog(hs.survivalLog, save.day, msg, 'GOOD'),
      },
    },
  };
}

export function upgradeHomesteadFacilityOnSave(
  save: GameSaveState,
  facilityId: HomesteadFacilityId
): { ok: boolean; message: string; nextSave: GameSaveState } {
  const hs = normalizeHomesteadState(save.homestead, save.day);
  const def = HOMESTEAD_FACILITIES[facilityId];
  const curLv = hs.facilities[facilityId] ?? 1;
  if (curLv >= def.maxLv) {
    return { ok: false, message: `${def.name}이(가) 이미 최대 레벨입니다.`, nextSave: save };
  }
  const cost = getHomesteadFacilityCost(facilityId, curLv);
  if (save.gold < cost.gold || save.wood < cost.wood || save.stone < cost.stone) {
    return {
      ok: false,
      message: `증축 자원 부족: 은 ${cost.gold} · 목 ${cost.wood} · 석 ${cost.stone}`,
      nextSave: save,
    };
  }
  return {
    ok: true,
    message: `${def.name} Lv.${curLv + 1} 증축 완료! (${def.effectText})`,
    nextSave: {
      ...save,
      gold: save.gold - cost.gold,
      wood: save.wood - cost.wood,
      stone: save.stone - cost.stone,
      homestead: {
        ...hs,
        facilities: { ...hs.facilities, [facilityId]: curLv + 1 },
        survivalLog: appendLog(hs.survivalLog, save.day, `🔨 ${def.name} Lv.${curLv + 1} 증축 완공`, 'GOOD'),
      },
    },
  };
}

/* ============================================================================
 * 8. 하루 결산 생존 시뮬레이션 (계절·부패·동물 성장·생산)
 * ============================================================================ */
export function applyHomesteadDailyTurn(
  save: GameSaveState,
  nextDay: number
): { nextSave: GameSaveState; summary: string } {
  const hs = normalizeHomesteadState(save.homestead, save.day);
  if (hs.lastTickDay >= nextDay) {
    return { nextSave: save, summary: '' };
  }
  const season = getThreeKingdomsSeason(nextDay);
  const isSummer = season.id === 'SUMMER';
  const isWinter = season.id === 'WINTER';
  const isAutumn = season.id === 'AUTUMN';

  const hearthDecay = Math.max(8, (isWinter ? 22 : 14) - (hs.facilities.hearth - 1) * 2);
  const nextHearth = Math.max(0, hs.hearthFire - hearthDecay);
  const nextClean = Math.max(10, hs.penCleanliness - Math.max(5, hs.animals.length * 2));
  const wellAuto = hs.facilities.well * 4;
  const nextWell = Math.min(240, hs.waterWell + wellAuto);

  let nextSatiety = Math.max(10, hs.playerSatiety - 14);
  let nextHydration = Math.max(10, hs.playerHydration - (isSummer ? 20 : 14));
  let nextWarmth = Math.max(
    10,
    hs.playerWarmth - (isWinter ? (nextHearth > 20 ? 12 : 28) : 6)
  );
  let nextStamina = Math.min(
    100,
    hs.playerStamina + (nextSatiety >= 50 && nextHydration >= 50 ? 32 : 14)
  );

  // 요리 신선도 감소 및 여름 부패 처리 (저장고 등급에 따라 부패 완화)
  const cellarLv = hs.facilities.cellar ?? 1;
  const decayStep = isSummer
    ? cellarLv >= 4
      ? nextDay % 2 === 0
        ? 1
        : 0
      : cellarLv >= 2
      ? 1
      : 2
    : cellarLv >= 3
    ? nextDay % 2 === 0
      ? 1
      : 0
    : 1;
  let spoiledCount = 0;
  const nextDishes: HomesteadDishBatch[] = [];
  for (const b of hs.dishes) {
    const left = b.freshDaysLeft - decayStep;
    if (left <= 0) {
      spoiledCount += b.qty;
    } else {
      nextDishes.push({ ...b, freshDaysLeft: left });
    }
  }

  // 동물 생존 · 성장 · 생산 계산
  let producedTotal = 0;
  let sickCount = 0;
  let grewCount = 0;
  const nextAnimals = hs.animals.map((a) => {
    const sp = LIVESTOCK_SPECIES[a.speciesId];
    const hunger = Math.max(0, a.hunger - (isWinter ? sp.dailyHungerDrain + 5 : sp.dailyHungerDrain));
    const thirst = Math.max(0, a.thirst - (isSummer ? sp.dailyThirstDrain + 6 : sp.dailyThirstDrain));
    const hygiene = Math.max(0, Math.min(a.hygiene, nextClean));
    const stressed = hunger < 25 || thirst < 25 || hygiene < 30;
    const nextHealth = stressed
      ? Math.max(15, a.health - 12)
      : Math.min(100, a.health + 4);
    const nextSick = a.sick || (hygiene < 25 && nextHealth < 60);
    if (nextSick) sickCount += 1;

    const passiveExp = hunger >= 40 && thirst >= 40 && !nextSick ? 18 : 5;
    const { animal: grown, grewTo } = applyAnimalExp(
      {
        ...a,
        ageDays: a.ageDays + 1,
        hunger,
        thirst,
        hygiene,
        health: nextHealth,
        sick: nextSick,
        fedToday: false,
        wateredToday: false,
        pettedToday: false,
        breedCooldownDays: Math.max(0, a.breedCooldownDays - 1),
      },
      passiveExp
    );
    if (grewTo) grewCount += 1;

    const canProduce =
      (grown.stage === 'JUVENILE' || grown.stage === 'ADULT' || grown.stage === 'PRIME') &&
      !grown.sick &&
      grown.hunger >= 35 &&
      grown.thirst >= 35;
    if (canProduce) {
      const bonus = isAutumn && grown.affection >= 70 ? 1 : 0;
      grown.readyProduce = Math.min(3, grown.readyProduce + 1 + bonus);
      producedTotal += 1;
    }
    return grown;
  });

  const parts: string[] = [];
  if (producedTotal > 0) parts.push(`수확 대기 ${producedTotal}마리`);
  if (grewCount > 0) parts.push(`성장 ${grewCount}마리`);
  if (sickCount > 0) parts.push(`질병 주의 ${sickCount}마리`);
  if (spoiledCount > 0) parts.push(`부패 폐기 ${spoiledCount}개`);
  const summary = parts.length > 0 ? parts.join(' · ') : '무탈한 하루였습니다.';

  const nextLogs = appendLog(
    hs.survivalLog,
    nextDay,
    `[제${nextDay}일 · ${season.label}] ${summary}`,
    sickCount > 0 || spoiledCount > 0 ? 'WARN' : 'INFO'
  );

  return {
    summary,
    nextSave: {
      ...save,
      homestead: {
        ...hs,
        playerSatiety: nextSatiety,
        playerHydration: nextHydration,
        playerWarmth: nextWarmth,
        playerStamina: nextStamina,
        hearthFire: nextHearth,
        waterWell: nextWell,
        penCleanliness: nextClean,
        animals: nextAnimals,
        dishes: nextDishes,
        activeMealBuff:
          hs.activeMealBuff && hs.activeMealBuff.expiresDay >= nextDay
            ? hs.activeMealBuff
            : null,
        survivalLog: nextLogs,
        daysSurvived: hs.daysSurvived + 1,
        lastTickDay: nextDay,
      },
    },
  };
}
