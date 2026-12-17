import { CASTLE_BUILDINGS, HERO_TEMPLATES } from '../../data/gameData';
import { GameSaveState } from '../../types/game';
import { evaluateNationalOfficers } from '../governance/officerSystem';
import { canAcquireViaPath, grantCatalogItemToSave } from './itemAcquisitionSystem';
import { getCatalogItem } from './itemCatalog';
import { consumeBagItem, ensureItemEconomy } from './itemInventorySystem';
import {
  CraftFieldId,
  CraftingRecipeDef,
  ItemEconomySaveState,
  ProductionRecord,
} from './itemTypes';

const MAX_PRODUCTION_HISTORY = 80;
export const DAILY_FULL_EXP_CRAFT_LIMIT = 12;

export const RESOURCE_KEY_LABELS: Record<string, string> = {
  res_food: '군량',
  res_wood: '목재',
  res_iron: '철광',
  res_stone: '석재',
  res_herbs: '약초',
};

export const CRAFT_FIELD_META: Record<
  CraftFieldId,
  { label: string; subtitle: string; statHint: string }
> = {
  FOOD: {
    label: '식(食) · 요리/연회',
    subtitle: '식량·특산 식재료로 사기 회복 요리, 약선탕, 원정 보급식, 연회 성찬을 조리합니다.',
    statHint: '지력(INT)·정치(POL)·둔전 대농장 레벨이 품질에 반영됩니다.',
  },
  CLOTHING: {
    label: '의(衣) · 의복/장수포',
    subtitle: '모피·비단·금사로 장수 능력치를 올리는 평상복·전투복·예복·전포를 재봉합니다.',
    statHint: '매력(CHR)·지력(INT)·상단 교역소 레벨이 품질에 반영됩니다.',
  },
  HOUSING: {
    label: '주(住) · 가구/거처',
    subtitle: '적송·백옥·비단으로 장수 거처에 배치하는 침상·탁자·등불·병풍을 제작합니다.',
    statHint: '정치(POL)·통솔(LDR)·화강 석공소 레벨이 품질에 반영됩니다.',
  },
  LIQUOR: {
    label: '술 · 양조/약주',
    subtitle: '쌀·산삼·약초·향료로 친밀·충성·전군 사기를 높이는 명주와 약주를 빚습니다.',
    statHint: '매력(CHR)·지력(INT)·명의 약방 레벨이 품질에 반영됩니다.',
  },
  CRAFTING: {
    label: '공예 · 도자/옥/향로',
    subtitle: '도자기·칠기·청옥 장신구·금동 박산향로를 제작해 외교와 상단 교역에 활용합니다.',
    statHint: '정치(POL)·지력(INT)·천공병기감 레벨이 품질에 반영됩니다.',
  },
  MILITARY: {
    label: '군수 · 화살/정비/공성',
    subtitle: '전투 노획물과 철광·화약으로 전군 보급품·수리 도구·공성 보급함을 조달합니다.',
    statHint: '무력(STR)·통솔(LDR)·천공병기감 레벨이 품질에 반영됩니다.',
  },
};

export const CRAFTING_RECIPES: CraftingRecipeDef[] = [
  // --- FOOD (식) ---
  {
    id: 'rec_food_steamed_millet',
    field: 'FOOD',
    name: '정선 쌀밥·보급 주먹밥 조리',
    description: '기본 곡식과 소금으로 군영의 사기와 군량을 빠르게 채우는 식사를 만듭니다.',
    outputItemId: 'craft_food_steamed_millet',
    outputQuantity: 1,
    materials: { res_food: 35, chiso_granary_aged_rice: 1 },
    goldCost: 30,
    requiredSkillLevel: 1,
    requiredBuildingId: 'granary_mill',
    requiredBuildingLevel: 1,
    baseCraftMinutes: 10,
    craftExpReward: 22,
    specialtyProvinceIds: ['jizhou', 'qingzhou'],
  },
  {
    id: 'rec_food_campaign_rations',
    field: 'FOOD',
    name: '건조 육포·원정 보급식 제조',
    description: '동해 자염과 둔전 곡식으로 장거리 원정에 적합한 건조 보급식을 빚습니다.',
    outputItemId: 'craft_food_campaign_rations',
    outputQuantity: 1,
    materials: { res_food: 60, spec_qingzhou_sea_salt: 1 },
    goldCost: 55,
    requiredSkillLevel: 2,
    requiredBuildingId: 'granary_mill',
    requiredBuildingLevel: 2,
    baseCraftMinutes: 15,
    craftExpReward: 32,
    specialtyProvinceIds: ['qingzhou', 'jizhou'],
  },
  {
    id: 'rec_food_roasted_meat',
    field: 'FOOD',
    name: '구운 꿩고기·갈비탕 요리',
    description: '치소 수렵 육류와 자염으로 장수의 공세를 북돋는 보양 육류 요리를 만듭니다.',
    outputItemId: 'craft_food_roasted_meat',
    outputQuantity: 1,
    materials: { res_food: 45, chiso_granary_pheasant_meat: 1, spec_qingzhou_sea_salt: 1 },
    goldCost: 70,
    requiredSkillLevel: 2,
    requiredBuildingId: 'granary_mill',
    requiredBuildingLevel: 3,
    baseCraftMinutes: 20,
    craftExpReward: 38,
  },
  {
    id: 'rec_food_medicinal_soup',
    field: 'FOOD',
    name: '삼계 보양 약선탕 조제',
    description: '태의원 산삼과 형주 명차를 고아 장수의 방어와 체력을 보충합니다.',
    outputItemId: 'craft_food_medicinal_soup',
    outputQuantity: 1,
    materials: { res_herbs: 20, chiso_apothecary_ginseng: 1, chiso_granary_pheasant_meat: 1 },
    goldCost: 110,
    requiredSkillLevel: 4,
    requiredBuildingId: 'apothecary_hall',
    requiredBuildingLevel: 3,
    baseCraftMinutes: 25,
    craftExpReward: 54,
    specialtyProvinceIds: ['jingzhou'],
  },
  {
    id: 'rec_food_imperial_banquet',
    field: 'FOOD',
    name: '팔진 연회 성찬 차림',
    description: '천하 팔방의 특산 식재료를 모아 대군 사기를 크게 높이는 성찬을 올립니다.',
    outputItemId: 'craft_food_imperial_banquet',
    outputQuantity: 1,
    materials: {
      res_food: 90,
      spec_jizhou_fine_grain: 1,
      spec_yangzhou_jiangnan_tea_silk: 1,
      chiso_granary_pheasant_meat: 1,
    },
    goldCost: 190,
    requiredSkillLevel: 6,
    requiredBuildingId: 'grand_citadel',
    requiredBuildingLevel: 4,
    baseCraftMinutes: 40,
    craftExpReward: 85,
  },

  // --- CLOTHING (의) ---
  {
    id: 'rec_cloth_linen_tunic',
    field: 'CLOTHING',
    name: '삼베·무명 평상복 재봉',
    description: '단정한 평상복을 지어 장수의 통솔과 내정 안정감을 높입니다.',
    outputItemId: 'craft_cloth_linen_tunic',
    outputQuantity: 1,
    materials: { res_wood: 12, chiso_granary_aged_rice: 1 },
    goldCost: 50,
    requiredSkillLevel: 1,
    requiredBuildingId: 'merchant_guild',
    requiredBuildingLevel: 1,
    baseCraftMinutes: 15,
    craftExpReward: 26,
  },
  {
    id: 'rec_cloth_fur_warcoat',
    field: 'CLOTHING',
    name: '모피 방한 전투복 제작',
    description: '유주 한혈 모피와 노획 철편을 덧대어 방한 전장 포의를 짓습니다.',
    outputItemId: 'craft_cloth_fur_warcoat',
    outputQuantity: 1,
    materials: { res_iron: 12, spec_youzhou_warhorse_pelt: 1, loot_broken_armor_plates: 1 },
    goldCost: 110,
    requiredSkillLevel: 3,
    requiredBuildingId: 'imperial_forge',
    requiredBuildingLevel: 2,
    baseCraftMinutes: 25,
    craftExpReward: 46,
    specialtyProvinceIds: ['youzhou'],
  },
  {
    id: 'rec_cloth_silk_ceremonial',
    field: 'CLOTHING',
    name: '금수 조복 예복 재봉',
    description: '낙양 금수 비단과 상단 금사를 엮어 책사·문관용 최고급 예복을 짓습니다.',
    outputItemId: 'craft_cloth_silk_ceremonial',
    outputQuantity: 1,
    materials: { spec_sili_luoyang_brocade: 1, chiso_merchant_silk_thread: 1 },
    goldCost: 180,
    requiredSkillLevel: 5,
    requiredBuildingId: 'merchant_guild',
    requiredBuildingLevel: 3,
    baseCraftMinutes: 35,
    craftExpReward: 68,
    specialtyProvinceIds: ['sili'],
  },
  {
    id: 'rec_cloth_hero_dragon_cloak',
    field: 'CLOTHING',
    name: '비단 천명 장수 전포 직조',
    description: '익주 촉금과 낙양 비단, 금사 직물로 명장 전용 천명 전포를 완성합니다.',
    outputItemId: 'craft_cloth_hero_dragon_cloak',
    outputQuantity: 1,
    materials: {
      spec_yizhou_shu_brocade_lacquer: 1,
      spec_sili_luoyang_brocade: 1,
      chiso_merchant_silk_thread: 1,
    },
    goldCost: 320,
    requiredSkillLevel: 7,
    requiredBuildingId: 'grand_citadel',
    requiredBuildingLevel: 5,
    baseCraftMinutes: 50,
    craftExpReward: 110,
    specialtyProvinceIds: ['yizhou', 'sili'],
  },

  // --- HOUSING (주) ---
  {
    id: 'rec_house_oak_table_chair',
    field: 'HOUSING',
    name: '참나무 원목 탁자·의자 목공',
    description: '치소 목재와 석재를 다듬어 실용적인 거처 가구를 제작합니다.',
    outputItemId: 'craft_house_oak_table_chair',
    outputQuantity: 1,
    materials: { res_wood: 28, res_stone: 10 },
    goldCost: 65,
    requiredSkillLevel: 1,
    requiredBuildingId: 'stone_quarry',
    requiredBuildingLevel: 1,
    baseCraftMinutes: 15,
    craftExpReward: 28,
  },
  {
    id: 'rec_house_carved_bed',
    field: 'HOUSING',
    name: '화류목 조각 침상 제작',
    description: '서주 적송 거목재로 장수의 회복과 안락도를 높이는 침상을 짭니다.',
    outputItemId: 'craft_house_carved_bed',
    outputQuantity: 1,
    materials: { res_wood: 35, spec_xuzhou_crimson_timber: 1 },
    goldCost: 130,
    requiredSkillLevel: 3,
    requiredBuildingId: 'stone_quarry',
    requiredBuildingLevel: 2,
    baseCraftMinutes: 25,
    craftExpReward: 48,
    specialtyProvinceIds: ['xuzhou'],
  },
  {
    id: 'rec_house_jade_lantern',
    field: 'HOUSING',
    name: '백옥 청동 등불·장식장 세공',
    description: '백옥석판과 정련강을 결합해 서재용 장식장과 등불을 세공합니다.',
    outputItemId: 'craft_house_jade_lantern',
    outputQuantity: 1,
    materials: { res_iron: 14, chiso_quarry_white_jade_slab: 1, chiso_forge_fine_steel: 1 },
    goldCost: 195,
    requiredSkillLevel: 5,
    requiredBuildingId: 'stone_quarry',
    requiredBuildingLevel: 3,
    baseCraftMinutes: 35,
    craftExpReward: 72,
  },
  {
    id: 'rec_house_landscape_screen',
    field: 'HOUSING',
    name: '산수화 금박 병풍 제작',
    description: '적송 틀에 촉금과 성화원 향목을 둘러 대궐용 금박 병풍을 세웁니다.',
    outputItemId: 'craft_house_landscape_screen',
    outputQuantity: 1,
    materials: {
      spec_xuzhou_crimson_timber: 1,
      spec_yizhou_shu_brocade_lacquer: 1,
      chiso_quarry_white_jade_slab: 1,
    },
    goldCost: 310,
    requiredSkillLevel: 7,
    requiredBuildingId: 'grand_citadel',
    requiredBuildingLevel: 5,
    baseCraftMinutes: 45,
    craftExpReward: 105,
  },

  // --- LIQUOR (술) ---
  {
    id: 'rec_liquor_village_brew',
    field: 'LIQUOR',
    name: '촌주 탁주 양조',
    description: '군량과 둔전 상등미로 구수한 탁주를 빚습니다.',
    outputItemId: 'craft_liquor_village_brew',
    outputQuantity: 1,
    materials: { res_food: 30, chiso_granary_aged_rice: 1 },
    goldCost: 35,
    requiredSkillLevel: 1,
    requiredBuildingId: 'granary_mill',
    requiredBuildingLevel: 1,
    baseCraftMinutes: 10,
    craftExpReward: 24,
  },
  {
    id: 'rec_liquor_herb_tonic_wine',
    field: 'LIQUOR',
    name: '인삼 백초 약주 담금',
    description: '약초·산삼·형주 영초를 숙성시켜 장수 충성과 체력을 돕는 약주를 빚습니다.',
    outputItemId: 'craft_liquor_herb_tonic_wine',
    outputQuantity: 1,
    materials: { res_herbs: 18, chiso_apothecary_ginseng: 1, spec_jingzhou_cloud_tea: 1 },
    goldCost: 85,
    requiredSkillLevel: 3,
    requiredBuildingId: 'apothecary_hall',
    requiredBuildingLevel: 2,
    baseCraftMinutes: 20,
    craftExpReward: 44,
    specialtyProvinceIds: ['jingzhou'],
  },
  {
    id: 'rec_liquor_dukang_vintage',
    field: 'LIQUOR',
    name: '특선 두강 명주 양조',
    description: '기주 황금 기장미와 상등미를 맑게 증류해 천하 영웅들이 찾는 두강주를 빚습니다.',
    outputItemId: 'craft_liquor_dukang_vintage',
    outputQuantity: 1,
    materials: { spec_jizhou_fine_grain: 1, chiso_granary_aged_rice: 2, chiso_cathedral_sacred_incense: 1 },
    goldCost: 155,
    requiredSkillLevel: 5,
    requiredBuildingId: 'cathedral',
    requiredBuildingLevel: 2,
    baseCraftMinutes: 30,
    craftExpReward: 68,
    specialtyProvinceIds: ['jizhou', 'yuzhou'],
  },
  {
    id: 'rec_liquor_imperial_nectar',
    field: 'LIQUOR',
    name: '천하 옥로 선주 빚기',
    description: '구전 영지 선초와 교주 향료를 합쳐 빚는 천하제일 연회 명주입니다.',
    outputItemId: 'craft_liquor_imperial_nectar',
    outputQuantity: 1,
    materials: {
      chiso_apothecary_elixir_herb: 1,
      spec_jiaozhou_pearl_spice: 1,
      spec_jizhou_fine_grain: 1,
    },
    goldCost: 260,
    requiredSkillLevel: 7,
    requiredBuildingId: 'apothecary_hall',
    requiredBuildingLevel: 5,
    baseCraftMinutes: 45,
    craftExpReward: 98,
  },

  // --- CRAFTING (공예) ---
  {
    id: 'rec_art_ceramic_bowl',
    field: 'CRAFTING',
    name: '청유 도자기 다기 굽기',
    description: '치소 석재와 목재로 가마를 때워 실용적인 청유 다기를 굽습니다.',
    outputItemId: 'craft_art_ceramic_bowl',
    outputQuantity: 1,
    materials: { res_stone: 18, res_wood: 14 },
    goldCost: 55,
    requiredSkillLevel: 1,
    requiredBuildingId: 'stone_quarry',
    requiredBuildingLevel: 1,
    baseCraftMinutes: 15,
    craftExpReward: 26,
  },
  {
    id: 'rec_art_carved_wood_box',
    field: 'CRAFTING',
    name: '칠기 보석함·목공예 세공',
    description: '서주 적송과 연주 벼루·먹 장인 기술로 화려한 칠기 보석함을 깎습니다.',
    outputItemId: 'craft_art_carved_wood_box',
    outputQuantity: 1,
    materials: { spec_xuzhou_crimson_timber: 1, chiso_forge_fine_steel: 1 },
    goldCost: 115,
    requiredSkillLevel: 3,
    requiredBuildingId: 'imperial_forge',
    requiredBuildingLevel: 2,
    baseCraftMinutes: 25,
    craftExpReward: 46,
    specialtyProvinceIds: ['xuzhou', 'yanzhou'],
  },
  {
    id: 'rec_art_jade_pendant',
    field: 'CRAFTING',
    name: '청옥 용문 장신구 세공',
    description: '화강 석공소 백옥과 예주 청자 유약 기법으로 용문 패옥을 깎습니다.',
    outputItemId: 'craft_art_jade_pendant',
    outputQuantity: 1,
    materials: { chiso_quarry_white_jade_slab: 1, spec_yuzhou_imperial_porcelain: 1 },
    goldCost: 210,
    requiredSkillLevel: 5,
    requiredBuildingId: 'stone_quarry',
    requiredBuildingLevel: 3,
    baseCraftMinutes: 35,
    craftExpReward: 74,
    specialtyProvinceIds: ['yuzhou'],
  },
  {
    id: 'rec_art_amber_censer',
    field: 'CRAFTING',
    name: '금동 박산향로 주조',
    description: '정련강·흑요석·남해 향료를 결합한 황실 헌상용 박산향로입니다.',
    outputItemId: 'craft_art_amber_censer',
    outputQuantity: 1,
    materials: {
      chiso_forge_fine_steel: 1,
      chiso_mine_black_obsidian: 1,
      spec_jiaozhou_pearl_spice: 1,
      chiso_cathedral_sacred_incense: 1,
    },
    goldCost: 350,
    requiredSkillLevel: 7,
    requiredBuildingId: 'imperial_forge',
    requiredBuildingLevel: 5,
    baseCraftMinutes: 50,
    craftExpReward: 115,
  },

  // --- MILITARY (군수) ---
  {
    id: 'rec_mil_arrow_bundle',
    field: 'MILITARY',
    name: '정예 강철 화살다발 제조',
    description: '전장에서 노획한 창날과 철광·목재로 정예 강철 화살을 대량 생산합니다.',
    outputItemId: 'craft_mil_arrow_bundle',
    outputQuantity: 1,
    materials: { res_iron: 14, res_wood: 14, loot_iron_spearhead: 1 },
    goldCost: 45,
    requiredSkillLevel: 1,
    requiredBuildingId: 'imperial_forge',
    requiredBuildingLevel: 1,
    baseCraftMinutes: 12,
    craftExpReward: 26,
  },
  {
    id: 'rec_mil_repair_kit',
    field: 'MILITARY',
    name: '병기 수리·갑주 정비구 조립',
    description: '적군 철갑 잔편과 마정감 피혁유, 정련강으로 군수 수리 도구를 만듭니다.',
    outputItemId: 'craft_mil_repair_kit',
    outputQuantity: 1,
    materials: {
      res_iron: 18,
      loot_broken_armor_plates: 1,
      chiso_stable_saddle_oil: 1,
    },
    goldCost: 95,
    requiredSkillLevel: 3,
    requiredBuildingId: 'imperial_forge',
    requiredBuildingLevel: 2,
    baseCraftMinutes: 20,
    craftExpReward: 48,
  },
  {
    id: 'rec_mil_siege_kit',
    field: 'MILITARY',
    name: '철갑 중장 병기 보급함 제작',
    description: '공성 화약통과 옹주 서량 정강, 정련강으로 최상위 군수 보급함을 조달합니다.',
    outputItemId: 'craft_mil_siege_kit',
    outputQuantity: 1,
    materials: {
      res_iron: 28,
      loot_siege_gunpowder_keg: 1,
      spec_yongzhou_xiliang_iron: 1,
      chiso_forge_fine_steel: 1,
    },
    goldCost: 190,
    requiredSkillLevel: 5,
    requiredBuildingId: 'imperial_forge',
    requiredBuildingLevel: 4,
    baseCraftMinutes: 35,
    craftExpReward: 80,
    specialtyProvinceIds: ['yongzhou'],
  },
  {
    id: 'rec_mat_imperial_granary_essence',
    field: 'FOOD',
    name: '태평 둔전 비약정 정제',
    description: '묵은 군량쌀과 만년산삼, 형주 운무차를 쪄서 치소 특수 진형과 극살 무기 연성에 쓰이는 고농축 비약정을 빚어냅니다.',
    outputItemId: 'craft_mat_imperial_granary_essence',
    outputQuantity: 1,
    materials: {
      res_food: 160,
      res_herbs: 65,
      chiso_granary_aged_rice: 2,
      chiso_apothecary_ginseng: 1,
      spec_jingzhou_cloud_tea: 1,
    },
    goldCost: 340,
    requiredSkillLevel: 6,
    requiredBuildingId: 'granary_mill',
    requiredBuildingLevel: 5,
    baseCraftMinutes: 45,
    craftExpReward: 95,
    specialtyProvinceIds: ['jingzhou'],
  },
  {
    id: 'rec_mat_geuksal_tempered_silk',
    field: 'CRAFTING',
    name: '천공 백련 강철사 단조',
    description: '서량 정강과 강남 비단실, 정련강을 백 번 두드려 감아 극살류 병기와 태극진 개방에 쓰이는 신기 공예사를 완성합니다.',
    outputItemId: 'craft_mat_geuksal_tempered_silk',
    outputQuantity: 1,
    materials: {
      res_iron: 90,
      res_wood: 40,
      chiso_forge_fine_steel: 2,
      spec_yongzhou_xiliang_iron: 1,
      spec_yangzhou_jiangnan_tea_silk: 1,
    },
    goldCost: 420,
    requiredSkillLevel: 6,
    requiredBuildingId: 'imperial_forge',
    requiredBuildingLevel: 5,
    baseCraftMinutes: 50,
    craftExpReward: 105,
    specialtyProvinceIds: ['yongzhou', 'yangzhou'],
  },
];

export function getCraftNextLevelExp(level: number): number {
  return Math.round(70 + level * 42 + level * level * 7);
}

export function getCrafterModifiers(
  save: GameSaveState,
  crafterHeroId: string | null | undefined,
  recipe: CraftingRecipeDef
): {
  crafterName: string | null;
  masterworkChancePct: number;
  fineChancePct: number;
  goldDiscountPct: number;
  specialtyBonusActive: boolean;
} {
  const officers = evaluateNationalOfficers(save);
  const eco = ensureItemEconomy(save);
  const hero = crafterHeroId ? save.roster[crafterHeroId] : undefined;
  const tpl = crafterHeroId ? HERO_TEMPLATES[crafterHeroId] : undefined;

  let statScore = 0;
  let jobBonus = 0;
  if (hero && tpl) {
    const lvScale = Math.max(0, hero.level - 1);
    const str = tpl.baseStats.str + Math.round(lvScale * tpl.growthPerLevel.str) + (hero.allocatedStats?.str ?? 0);
    const int = tpl.baseStats.int + Math.round(lvScale * tpl.growthPerLevel.int) + (hero.allocatedStats?.int ?? 0);
    const ldr = tpl.baseStats.ldr + Math.round(lvScale * tpl.growthPerLevel.ldr) + (hero.allocatedStats?.ldr ?? 0);
    const pol = 55 + (hero.domesticProfile?.polBonus ?? 0) + Math.round(int * 0.25);
    const chr = 55 + (hero.domesticProfile?.chrBonus ?? 0) + Math.round(ldr * 0.2);

    if (recipe.field === 'MILITARY') statScore = str * 0.6 + ldr * 0.4;
    else if (recipe.field === 'FOOD' || recipe.field === 'HOUSING') statScore = pol * 0.55 + int * 0.45;
    else statScore = chr * 0.5 + int * 0.5;

    const jobId = hero.domesticProfile?.jobId;
    if (
      (recipe.field === 'FOOD' && jobId === 'FARMING') ||
      (recipe.field === 'MILITARY' && (jobId === 'MILITARY' || jobId === 'LOGISTICS')) ||
      ((recipe.field === 'CLOTHING' || recipe.field === 'LIQUOR') && jobId === 'COMMERCE') ||
      ((recipe.field === 'HOUSING' || recipe.field === 'CRAFTING') && (jobId === 'CONSTRUCTION' || jobId === 'ADMIN'))
    ) {
      jobBonus = 10 + Math.min(8, hero.domesticProfile?.jobLevel ?? 1);
    }
  }

  const buildingLv = recipe.requiredBuildingId ? save.buildings[recipe.requiredBuildingId] ?? 0 : 1;
  const masteryLv = eco.craftingState.masteryLevel;
  const specialtyBonusActive = Boolean(
    recipe.specialtyProvinceIds?.some((pid) => (save.conqueredProvinceIds ?? []).includes(pid))
  );
  const composureDiscount = (save.strategyTechLevels?.tech_gov_composure ?? 0) * 4;
  const adminDiscount = Math.min(18, Math.round(officers.jobTotals.ADMIN.totalEfficiency * 1.1));
  const goldDiscountPct = Math.min(40, adminDiscount + composureDiscount + (specialtyBonusActive ? 8 : 0));

  const masterworkChancePct = Math.min(
    45,
    Math.round(4 + masteryLv * 2.5 + buildingLv * 2 + statScore * 0.12 + jobBonus * 0.5 + (specialtyBonusActive ? 6 : 0))
  );
  const fineChancePct = Math.min(
    65,
    Math.round(16 + masteryLv * 3 + buildingLv * 2.5 + statScore * 0.16 + jobBonus * 0.7)
  );

  return {
    crafterName: tpl?.name ?? null,
    masterworkChancePct,
    fineChancePct,
    goldDiscountPct,
    specialtyBonusActive,
  };
}

export interface CraftCheckStatus {
  canCraft: boolean;
  reasons: string[];
  finalGoldCost: number;
  missingMaterials: Array<{ key: string; label: string; have: number; need: number }>;
  dailyFullExpRemaining: number;
}

export function evaluateRecipeAvailability(
  save: GameSaveState,
  recipe: CraftingRecipeDef,
  crafterHeroId?: string | null
): CraftCheckStatus {
  const eco = ensureItemEconomy(save);
  const mods = getCrafterModifiers(save, crafterHeroId, recipe);
  const reasons: string[] = [];
  const missingMaterials: CraftCheckStatus['missingMaterials'] = [];

  if (!canAcquireViaPath(recipe.outputItemId, 'CRAFTED')) {
    reasons.push('제작이 허용되지 않은 품목입니다.');
  }
  if (eco.craftingState.masteryLevel < recipe.requiredSkillLevel) {
    reasons.push(`생활 제작 숙련도 Lv.${recipe.requiredSkillLevel} 필요 (현재 Lv.${eco.craftingState.masteryLevel})`);
  }
  if (recipe.requiredBuildingId && recipe.requiredBuildingLevel) {
    const curLv = save.buildings[recipe.requiredBuildingId] ?? 0;
    if (curLv < recipe.requiredBuildingLevel) {
      const bName = CASTLE_BUILDINGS[recipe.requiredBuildingId]?.name ?? recipe.requiredBuildingId;
      reasons.push(`${bName} Lv.${recipe.requiredBuildingLevel} 필요 (현재 Lv.${curLv})`);
    }
  }

  const finalGoldCost = Math.max(10, Math.round(recipe.goldCost * (1 - mods.goldDiscountPct / 100)));
  if (save.gold < finalGoldCost) {
    reasons.push(`은화 부족 (${finalGoldCost.toLocaleString()} 필요)`);
  }

  for (const [key, need] of Object.entries(recipe.materials)) {
    let have = 0;
    let label = key;
    if (key === 'res_food') {
      have = save.food ?? 0;
      label = RESOURCE_KEY_LABELS[key];
    } else if (key === 'res_wood') {
      have = save.wood;
      label = RESOURCE_KEY_LABELS[key];
    } else if (key === 'res_iron') {
      have = save.iron;
      label = RESOURCE_KEY_LABELS[key];
    } else if (key === 'res_stone') {
      have = save.stone;
      label = RESOURCE_KEY_LABELS[key];
    } else if (key === 'res_herbs') {
      have = save.herbs ?? 0;
      label = RESOURCE_KEY_LABELS[key];
    } else {
      have = eco.bag[key] ?? 0;
      label = getCatalogItem(key)?.name ?? key;
    }

    if (have < need) {
      missingMaterials.push({ key, label, have, need });
    }
  }

  if (missingMaterials.length > 0) {
    reasons.push(
      `재료 부족: ${missingMaterials.map((m) => `${m.label}(${m.have}/${m.need})`).join(', ')}`
    );
  }

  const todayCount = eco.craftingState.dailyCraftDay === save.day ? eco.craftingState.dailyCraftCount : 0;
  const dailyFullExpRemaining = Math.max(0, DAILY_FULL_EXP_CRAFT_LIMIT - todayCount);

  return {
    canCraft: reasons.length === 0,
    reasons,
    finalGoldCost,
    missingMaterials,
    dailyFullExpRemaining,
  };
}

export interface ExecuteCraftResult {
  ok: boolean;
  save: GameSaveState;
  message: string;
  quality?: ProductionRecord['quality'];
  producedQuantity?: number;
  expGained?: number;
}

export function executeCraftingRecipe(
  save: GameSaveState,
  params: { recipeId: string; crafterHeroId?: string | null; rng?: () => number }
): ExecuteCraftResult {
  const recipe = CRAFTING_RECIPES.find((r) => r.id === params.recipeId);
  if (!recipe) {
    return { ok: false, save, message: '존재하지 않는 제작 도안입니다.' };
  }

  const check = evaluateRecipeAvailability(save, recipe, params.crafterHeroId);
  if (!check.canCraft) {
    return { ok: false, save, message: check.reasons[0] ?? '제작 조건을 충족하지 못했습니다.' };
  }

  let eco = ensureItemEconomy(save);
  let nextFood = save.food ?? 0;
  let nextWood = save.wood;
  let nextIron = save.iron;
  let nextStone = save.stone;
  let nextHerbs = save.herbs ?? 0;

  // 재료 차감
  for (const [key, need] of Object.entries(recipe.materials)) {
    if (key === 'res_food') nextFood -= need;
    else if (key === 'res_wood') nextWood -= need;
    else if (key === 'res_iron') nextIron -= need;
    else if (key === 'res_stone') nextStone -= need;
    else if (key === 'res_herbs') nextHerbs -= need;
    else {
      const consumed = consumeBagItem(eco, key, need);
      if (!consumed) {
        return { ok: false, save, message: '제작 재료가 부족합니다.' };
      }
      eco = consumed;
    }
  }

  const mods = getCrafterModifiers(save, params.crafterHeroId, recipe);
  const rng = params.rng ?? Math.random;
  const roll = rng() * 100;
  let quality: ProductionRecord['quality'] = 'STANDARD';
  let producedQty = recipe.outputQuantity;
  if (roll < mods.masterworkChancePct) {
    quality = 'MASTERWORK';
    producedQty += 1; // 명품 대성공 시 +1개 추가 산출!
  } else if (roll < mods.masterworkChancePct + mods.fineChancePct) {
    quality = 'FINE';
  }

  // 일일 숙련도 과도한 무한 파밍 방지 캡 (12회 초과 시 당일 제작은 가능하되 EXP=0)
  const sameDay = eco.craftingState.dailyCraftDay === save.day;
  const prevDailyCount = sameDay ? eco.craftingState.dailyCraftCount : 0;
  const rawExp = prevDailyCount < DAILY_FULL_EXP_CRAFT_LIMIT ? recipe.craftExpReward : 0;
  const qualityMult = quality === 'MASTERWORK' ? 1.4 : quality === 'FINE' ? 1.15 : 1.0;
  const irrigationExpMult = 1 + (save.strategyTechLevels?.tech_gov_irrigation ?? 0) * 0.12;
  const expGained = Math.round(rawExp * qualityMult * irrigationExpMult);

  let nextLv = eco.craftingState.masteryLevel;
  let nextExp = eco.craftingState.masteryExp + expGained;
  while (nextLv < 20 && nextExp >= getCraftNextLevelExp(nextLv)) {
    nextExp -= getCraftNextLevelExp(nextLv);
    nextLv += 1;
  }

  const prodRecord: ProductionRecord = {
    id: `prod_${save.day}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    recipeId: recipe.id,
    outputItemId: recipe.outputItemId,
    quantity: producedQty,
    quality,
    crafterHeroId: params.crafterHeroId ?? null,
    day: save.day,
    goldCost: check.finalGoldCost,
    expGained,
  };

  const unlocked = eco.craftingState.unlockedRecipeIds.includes(recipe.id)
    ? eco.craftingState.unlockedRecipeIds
    : [...eco.craftingState.unlockedRecipeIds, recipe.id];

  const nextEco: ItemEconomySaveState = {
    ...eco,
    craftingState: {
      masteryLevel: nextLv,
      masteryExp: nextExp,
      dailyCraftCount: prevDailyCount + 1,
      dailyCraftDay: save.day,
      totalCraftedCount: eco.craftingState.totalCraftedCount + producedQty,
      unlockedRecipeIds: unlocked,
    },
    productionHistory: [...eco.productionHistory, prodRecord].slice(-MAX_PRODUCTION_HISTORY),
  };

  const preGrantSave: GameSaveState = {
    ...save,
    gold: save.gold - check.finalGoldCost,
    food: Math.max(0, nextFood),
    wood: Math.max(0, nextWood),
    iron: Math.max(0, nextIron),
    stone: Math.max(0, nextStone),
    herbs: Math.max(0, nextHerbs),
    itemEconomy: nextEco,
  };

  const outDef = getCatalogItem(recipe.outputItemId);
  const qualityTag = quality === 'MASTERWORK' ? ' [명품 대성공!]' : quality === 'FINE' ? ' [상등품]' : '';
  const granted = grantCatalogItemToSave(preGrantSave, ensureItemEconomy, {
    itemId: recipe.outputItemId,
    quantity: producedQty,
    origin: {
      acquisitionPath: 'CRAFTED',
      sourceLabel: `${CRAFT_FIELD_META[recipe.field].label} 제작${qualityTag}`,
      acquiredDay: save.day,
      crafterHeroId: params.crafterHeroId ?? undefined,
      crafterName: mods.crafterName ?? undefined,
    },
  });

  if (!granted.granted) {
    return { ok: false, save, message: granted.reason ?? '제작 결과 지급에 실패했습니다.' };
  }

  return {
    ok: true,
    save: granted.save,
    quality,
    producedQuantity: producedQty,
    expGained,
    message: `[${outDef?.name ?? recipe.outputItemId}] ×${producedQty} 제작 완료${qualityTag}${
      expGained > 0 ? ` · 제작 숙련 +${expGained}` : ' (금일 숙련 경험치 한도 도달)'
    }`,
  };
}
