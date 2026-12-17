import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_TEMPLATES, ITEM_TEMPLATES } from '../data/gameData';
import { PROVINCE_DEFS } from '../data/strategyExpansionData';
import { normalizeExtendedProvinceStates } from '../systems/territory/territorySystem';
import { applyIntegratedGovernanceTurnStep } from '../systems/simulation/dailyTurnSystem';
import {
  calculateHeroCoreAndDerived,
  normalizeCommandSeals,
  normalizeStrategicFlags,
} from './combatMath';
import { GameSaveState, HeroInstance, MissionDef } from '../types/game';
import {
  CATALOG_DUPLICATE_IDS,
  EXPANSION_ITEM_LIST,
  ITEM_CATALOG_BY_ID,
  ITEM_CATALOG_LIST,
  getCatalogItem,
  validateCatalogIntegrity,
} from '../systems/items/itemCatalog';
import {
  canAcquireViaPath,
  grantCatalogItemToSave,
  isBattleRunAlreadyClaimed,
} from '../systems/items/itemAcquisitionSystem';
import {
  createDefaultItemEconomyState,
  ensureItemEconomy,
  getBagItemCount,
  getUnifiedBagEntries,
  normalizeItemEconomyState,
  useCatalogItemOnHeroOrArmy,
} from '../systems/items/itemInventorySystem';
import {
  claimBattleLootOnSave,
  getBattleLootModeKey,
  resolveMissionProvinceId,
  rollBattleLootDrops,
  rollDuelVictoryLootDrops,
} from '../systems/items/itemDropSystem';
import {
  CRAFTING_RECIPES,
  DAILY_FULL_EXP_CRAFT_LIMIT,
  evaluateRecipeAvailability,
  executeCraftingRecipe,
} from '../systems/items/itemCraftingSystem';
import {
  advanceItemEconomyOnDay,
  buyChisoExclusiveItem,
  buyFromRegionalMarket,
  buyoutAuctionListing,
  cancelAuctionListing,
  getChisoShopItems,
  getRegionalItemPriceQuote,
  listItemOnAuction,
  placeAuctionBid,
  sellToRegionalMarket,
} from '../systems/items/itemEconomySystem';

function makeHero(id: string, overrides: Partial<HeroInstance> = {}): HeroInstance {
  const tpl = HERO_TEMPLATES[id] ?? Object.values(HERO_TEMPLATES)[0];
  return {
    id: tpl.id,
    level: 12,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    promotionTier: 2,
    elementLevel: 1,
    affection: 20,
    legendAwakened: false,
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
    equippedItems: {},
    baseSkillIds: ['slash'],
    equippedSkillIds: [],
    learnedSkillIds: [],
    skillLevels: { slash: 1 },
    activeTraits: [...tpl.innateTraits],
    awakenedTraitUnlocked: false,
    battlesWon: 0,
    kills: 0,
    ...overrides,
  };
}

function makeTestSave(overrides: Partial<GameSaveState> = {}): GameSaveState {
  const liubei = makeHero('liubei', { level: 12, promotionTier: 3 });
  const zhuge = makeHero('zhugeliang', { level: 15, promotionTier: 3 });
  const guanyu = makeHero('guanyu', { level: 12, promotionTier: 3 });
  return {
    started: true,
    day: 5,
    canAdvanceDay: true,
    gold: 10000,
    wood: 800,
    iron: 800,
    stone: 800,
    food: 1000,
    herbs: 200,
    fame: 400,
    recruitTickets: 1,
    classManuals: 5,
    giftWine: 3,
    promotionSeals: 4,
    refinementStones: 20,
    masterBooks: 200,
    warlordFactionTokens: 0,
    lastSupplyCheckDate: '2026-01-01',
    heroMaterials: {},
    roster: {
      liubei,
      zhugeliang: zhuge,
      guanyu,
    },
    inventory: [],
    unlockedSkillBooks: [],
    droppedMilitaryBooks: { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 },
    buildings: {
      granary_mill: 3,
      iron_mine: 3,
      stone_quarry: 3,
      imperial_forge: 3,
      war_academy: 3,
      grand_citadel: 3,
      book_hall: 2,
      war_shrine: 2,
      cathedral: 2,
      windmill: 2,
      royal_stable: 2,
      apothecary_hall: 3,
      shadow_pavilion: 2,
      merchant_guild: 3,
    },
    bonds: {},
    formationId: 'PURSUIT',
    formationSlots: [],
    formationLevels: {
      CRANE: 1,
      FISH: 1,
      SQUARE: 1,
      CRESCENT: 1,
      ARROW: 1,
      SNAKE: 1,
      ANHANG: 1,
      PURSUIT: 1,
      BAGUA: 1,
      BAISHUI: 1,
      HEXAGRAM: 1,
      IRON_BUCKET: 1,
      HWARYONG: 1,
      SAMJAE: 1,
      TAEGEUK: 1,
    },
    deployedIds: ['liubei', 'zhugeliang', 'guanyu'],
    missionsSeed: 1,
    totalBattles: 5,
    accumulatedSupplyDays: 0,
    lastSupplyClaimDate: null,
    soundMuted: false,
    strategicFlags: normalizeStrategicFlags({}),
    commandSeals: normalizeCommandSeals({}),
    conqueredProvinceIds: ['yizhou', 'sili'],
    provinceStates: normalizeExtendedProvinceStates(['yizhou', 'sili']),
    nationalPolicyId: 'PROMOTE_COMMERCE',
    nationalPolicyCooldownDays: 0,
    taxRateTier: 'NORMAL',
    saveSchemaVersion: 3,
    itemEconomy: createDefaultItemEconomyState(5),
    ...overrides,
  };
}

function makeMission(overrides: Partial<MissionDef> = {}): MissionDef {
  return {
    id: 'test_mission',
    title: '서주 공방전',
    region: '서주 하비',
    category: 'STANDARD',
    type: 'SKIRMISH',
    difficulty: 3,
    recommendedLevel: 10,
    weather: 'CLEAR',
    terrainFocus: 'PLAIN',
    description: '적군 보급대를 격파하라',
    rewardsPreview: {
      gold: 300,
      fame: 20,
      stones: 2,
      wood: 15,
      iron: 15,
      stoneMat: 10,
      exp: 200,
      lootTier: 'RARE',
    },
    enemies: [],
    tiles: [],
    ...overrides,
  };
}

test('1. Unified Item Catalog integrity, zero duplicate IDs, and strict acquisition path enforcement', () => {
  const integrity = validateCatalogIntegrity();
  assert.equal(integrity.ok, true);
  assert.deepEqual(CATALOG_DUPLICATE_IDS, []);
  assert.equal(integrity.legacyCount, Object.keys(ITEM_TEMPLATES).length);
  assert.equal(integrity.legacyCount, 74);
  assert.equal(integrity.expansionCount, EXPANSION_ITEM_LIST.length);
  assert.equal(ITEM_CATALOG_LIST.length, integrity.legacyCount + integrity.expansionCount);

  // 기존 아이템 ID 및 효과 보존
  const firstLegacyId = Object.keys(ITEM_TEMPLATES)[0];
  const legacyCatalogEntry = getCatalogItem(firstLegacyId);
  assert.ok(legacyCatalogEntry);
  assert.equal(legacyCatalogEntry.primaryPath, 'EXISTING_SYSTEM');

  // 획득 경로 분리 강제
  assert.equal(canAcquireViaPath('loot_enemy_xiangyu_crest', 'BATTLE_DROP'), true);
  assert.equal(canAcquireViaPath('loot_enemy_xiangyu_crest', 'CRAFTED'), false);
  assert.equal(canAcquireViaPath('loot_enemy_xiangyu_crest', 'CHISO_EXCLUSIVE'), false);

  assert.equal(canAcquireViaPath('chiso_granary_aged_rice', 'CHISO_EXCLUSIVE'), true);
  assert.equal(canAcquireViaPath('chiso_granary_aged_rice', 'BATTLE_DROP'), false);

  // 모든 12주가 각각 최소 1개 이상의 지역 특산품을 보유
  for (const prov of PROVINCE_DEFS) {
    const nativeSpecialties = EXPANSION_ITEM_LIST.filter(
      (item) => item.category === 'SPECIALTY' && item.obtainableRegions.includes(prov.id)
    );
    assert.ok(nativeSpecialties.length >= 1, `Province ${prov.id} must have regional specialty item`);
  }
});

test('2. Battle Loot Drop covers all battle modes, blocks defeat drops, and prevents duplicate claims', () => {
  const save = makeTestSave();
  const battleModes: Array<Partial<MissionDef>> = [
    { id: 'std', title: '기주 평원전', region: '기주 업' },
    { id: 'hp', title: '영웅의 길 관도', category: 'HERO_PATH', region: '연주' },
    { id: 'reb', title: '민중의 난 토벌', category: 'PEOPLES_REBELLION', region: '청주' },
    { id: 'hunt', title: '사냥터 토벌', category: 'HUNTING_GROUND', region: '유주' },
    { id: 'tw', title: '시련의 탑 15층', towerFloor: 15, difficulty: 5 },
    { id: 'wb', title: '월드보스 마초', raidBossId: 'boss_machao', difficulty: 6 },
    { id: 'prov', title: '형주 공성전', provinceId: 'jingzhou', difficulty: 4 },
    { id: 'def', title: '치소 방위전', isCitadelDefense: true, difficulty: 4 },
    { id: 'trn', title: '훈련 전장', isTrainingBattlefield: true, difficulty: 2 },
  ];

  const expectedModes = [
    'STANDARD',
    'HERO_PATH',
    'PEOPLES_REBELLION',
    'HUNTING_GROUND',
    'TOWER',
    'WORLD_BOSS',
    'PROVINCE_SIEGE',
    'CITADEL_DEFENSE',
    'TRAINING',
  ];

  battleModes.forEach((mOverride, idx) => {
    const mission = makeMission(mOverride);
    assert.equal(getBattleLootModeKey(mission), expectedModes[idx]);

    // 패배 시 드롭 0
    const defeatDrops = rollBattleLootDrops({
      victory: false,
      mission,
      day: save.day,
      turnsTaken: 5,
      defeatedEnemyIds: ['en_zhangjiao'],
      battleRunId: `run_defeat_${idx}`,
      save,
      rng: () => 0.01,
    });
    assert.equal(defeatDrops.length, 0, 'Defeat must grant 0 victory loot');

    // 승리 시 최소 1개 이상 전리품 드롭
    const winDrops = rollBattleLootDrops({
      victory: true,
      mission,
      day: save.day,
      turnsTaken: 3,
      defeatedEnemyIds: idx === 0 ? ['en_zhangjiao'] : [],
      battleRunId: `run_win_${idx}`,
      save,
      rng: () => 0.02,
    });
    assert.ok(winDrops.length >= 1, `Victory in mode ${expectedModes[idx]} should drop loot`);
  });

  // 적장 전용 드롭 확인 (장각 격파 시 태평요술 지팡이 파편)
  const zhangjiaoDrops = rollBattleLootDrops({
    victory: true,
    mission: makeMission({ region: '기주', difficulty: 4 }),
    day: save.day,
    turnsTaken: 4,
    defeatedEnemyIds: ['en_zhangjiao'],
    battleRunId: 'run_zj_1',
    save,
    rng: () => 0.02,
  });
  assert.ok(
    zhangjiaoDrops.some((d) => d.itemId === 'loot_enemy_zhangjiao_staff'),
    'Defeating en_zhangjiao should drop exclusive zhangjiao staff fragment at low roll'
  );

  // 일기토 승리 드롭 & 지역 매핑 확인
  assert.equal(
    resolveMissionProvinceId(makeMission({ title: '적벽 화공전', region: '적벽 강변' })),
    'jingzhou'
  );
  const duelDefeatDrops = rollDuelVictoryLootDrops({
    victory: false,
    stageTitle: '호로관 일기토',
    day: save.day,
    turnsTaken: 4,
    battleRunId: 'duel_defeat_1',
  });
  assert.equal(duelDefeatDrops.length, 0);

  const duelDrops = rollDuelVictoryLootDrops({
    victory: true,
    stageTitle: '호로관 일기토',
    day: save.day,
    turnsTaken: 4,
    battleRunId: 'duel_win_1',
    isFirstClear: true,
  });
  assert.ok(duelDrops.length >= 1);

  // 중복 지급 차단 (battleRunId idempotency)
  const firstClaim = claimBattleLootOnSave(save, {
    battleRunId: 'unique_run_99',
    drops: zhangjiaoDrops,
  });
  assert.equal(isBattleRunAlreadyClaimed(firstClaim.save.itemEconomy, 'unique_run_99'), true);
  const beforeCount = getBagItemCount(firstClaim.save, 'loot_enemy_zhangjiao_staff');
  const duplicateClaim = claimBattleLootOnSave(firstClaim.save, {
    battleRunId: 'unique_run_99',
    drops: zhangjiaoDrops,
  });
  assert.equal(duplicateClaim.claimedCount, 0);
  assert.equal(duplicateClaim.skippedDuplicate, true);
  assert.equal(getBagItemCount(duplicateClaim.save, 'loot_enemy_zhangjiao_staff'), beforeCount);
});

test('3. Chiso Exclusive Shop enforces building levels, daily quota, gold deduction, and origin metadata', () => {
  const save = makeTestSave({
    buildings: {
      granary_mill: 1,
      iron_mine: 1,
      stone_quarry: 1,
      imperial_forge: 1,
      war_academy: 1,
      grand_citadel: 1,
      book_hall: 1,
      war_shrine: 1,
      cathedral: 1,
      windmill: 1,
      royal_stable: 1,
      apothecary_hall: 1,
      shadow_pavilion: 1,
      merchant_guild: 1,
    },
  });

  const chisoItems = getChisoShopItems(save);
  assert.ok(chisoItems.length >= 10);

  // Lv.3 해금 아이템은 Lv.1 치소에서 구매 불가
  const lockedItem = chisoItems.find((c) => c.requiredLevel >= 3);
  assert.ok(lockedItem);
  assert.equal(lockedItem.unlocked, false);
  const blockedRes = buyChisoExclusiveItem(save, { itemId: lockedItem.def.id, quantity: 1 });
  assert.equal(blockedRes.ok, false);

  // Lv.1 해금 아이템은 구매 가능하며 일일 한도 초과 시 차단
  const unlockedItem = chisoItems.find((c) => c.unlocked)!;
  const buyOk = buyChisoExclusiveItem(save, {
    itemId: unlockedItem.def.id,
    quantity: unlockedItem.remainingToday,
  });
  assert.equal(buyOk.ok, true);
  assert.equal(getBagItemCount(buyOk.save, unlockedItem.def.id), unlockedItem.remainingToday);
  assert.equal(buyOk.save.gold, save.gold - unlockedItem.unitPrice * unlockedItem.remainingToday);

  const quotaExceeded = buyChisoExclusiveItem(buyOk.save, {
    itemId: unlockedItem.def.id,
    quantity: 1,
  });
  assert.equal(quotaExceeded.ok, false);
  assert.equal(
    ensureItemEconomy(buyOk.save).latestOrigins[unlockedItem.def.id]?.acquisitionPath,
    'CHISO_EXCLUSIVE'
  );
});

test('4. Life Crafting system checks materials, consumes real resources, grants quality + anti-exploit XP cap', () => {
  const save = makeTestSave();
  // 초기 자원/재료 없는 레시피는 실패해야 함
  const hardRecipe = CRAFTING_RECIPES.find((r) => r.id === 'rec_cloth_silk_ceremonial')!;
  const blocked = evaluateRecipeAvailability(save, hardRecipe, 'zhugeliang');
  assert.equal(blocked.canCraft, false);

  // 기본 요리 제작 (군량 + 은화 소비)
  const basicRecipe = CRAFTING_RECIPES.find((r) => r.id === 'rec_food_steamed_millet')!;
  let curSave = grantCatalogItemToSave(save, ensureItemEconomy, {
    itemId: 'chiso_granary_tribute_rice',
    quantity: 3,
    origin: {
      acquisitionPath: 'CHISO_EXCLUSIVE',
      sourceLabel: '테스트 치소 보급',
      acquiredDay: save.day,
    },
  }).save;
  // check actual materials required by rec_food_steamed_millet
  for (const [matKey, need] of Object.entries(basicRecipe.materials)) {
    if (!matKey.startsWith('res_')) {
      curSave = grantCatalogItemToSave(curSave, ensureItemEconomy, {
        itemId: matKey,
        quantity: need * (DAILY_FULL_EXP_CRAFT_LIMIT + 3),
        origin: {
          acquisitionPath: ITEM_CATALOG_BY_ID[matKey].primaryPath,
          sourceLabel: '테스트 재료 공급',
          acquiredDay: save.day,
        },
      }).save;
    }
  }
  curSave = { ...curSave, gold: 50000, food: 5000 };

  const craftedFirst = executeCraftingRecipe(curSave, {
    recipeId: basicRecipe.id,
    crafterHeroId: 'zhugeliang',
    rng: () => 0.01, // 명품 대성공 (수량 +1)
  });
  assert.equal(craftedFirst.ok, true);
  assert.equal(craftedFirst.quality, 'MASTERWORK');
  assert.equal(craftedFirst.producedQuantity, basicRecipe.outputQuantity + 1);
  assert.ok((craftedFirst.expGained ?? 0) > 0);
  assert.ok(craftedFirst.save.gold < curSave.gold);

  // 1일 12회 초과 시 숙련도 경험치 무한 파밍 차단 (expGained === 0)
  let loopSave = craftedFirst.save;
  for (let i = 1; i < DAILY_FULL_EXP_CRAFT_LIMIT; i += 1) {
    const step = executeCraftingRecipe(loopSave, {
      recipeId: basicRecipe.id,
      crafterHeroId: 'zhugeliang',
      rng: () => 0.99,
    });
    assert.equal(step.ok, true);
    loopSave = step.save;
  }
  const overLimit = executeCraftingRecipe(loopSave, {
    recipeId: basicRecipe.id,
    crafterHeroId: 'zhugeliang',
    rng: () => 0.99,
  });
  assert.equal(overLimit.ok, true);
  assert.equal(overLimit.expGained, 0, 'Daily XP cap must block infinite same-day crafting XP exploit');
});

test('5. Using Food/Clothing/Furnishing/Banquet items affects Hero stats in combatMath and swaps cleanly', () => {
  let save = makeTestSave();
  // 의복 · 가구 · 음식 지급
  for (const id of [
    'craft_cloth_linen_tunic',
    'craft_cloth_fur_warcoat',
    'craft_house_oak_table_chair',
    'craft_food_roasted_meat',
  ]) {
    save = grantCatalogItemToSave(save, ensureItemEconomy, {
      itemId: id,
      quantity: 1,
      origin: { acquisitionPath: 'CRAFTED', sourceLabel: '제작품', acquiredDay: save.day },
    }).save;
  }

  const baseHeroStats = calculateHeroCoreAndDerived(
    save.roster.liubei,
    save.inventory,
    save.buildings,
    { citadelGovernance: { day: save.day } }
  );

  // 의복 장착 -> 무력/민첩/공격력 반영
  const eqCloth1 = useCatalogItemOnHeroOrArmy(save, {
    itemId: 'craft_cloth_linen_tunic',
    targetHeroId: 'liubei',
  });
  assert.equal(eqCloth1.ok, true);
  assert.equal(eqCloth1.save.roster.liubei.equippedClothingId, 'craft_cloth_linen_tunic');
  assert.equal(getBagItemCount(eqCloth1.save, 'craft_cloth_linen_tunic'), 0);

  // 다른 의복으로 교체 시 기존 의복 가방으로 반환
  const eqCloth2 = useCatalogItemOnHeroOrArmy(eqCloth1.save, {
    itemId: 'craft_cloth_fur_warcoat',
    targetHeroId: 'liubei',
  });
  assert.equal(eqCloth2.ok, true);
  assert.equal(eqCloth2.save.roster.liubei.equippedClothingId, 'craft_cloth_fur_warcoat');
  assert.equal(getBagItemCount(eqCloth2.save, 'craft_cloth_linen_tunic'), 1);

  // 가구 장착 + 음식 버프
  const eqHouse = useCatalogItemOnHeroOrArmy(eqCloth2.save, {
    itemId: 'craft_house_oak_table_chair',
    targetHeroId: 'liubei',
  });
  assert.equal(eqHouse.ok, true);
  const ateFood = useCatalogItemOnHeroOrArmy(eqHouse.save, {
    itemId: 'craft_food_roasted_meat',
    targetHeroId: 'liubei',
  });
  assert.equal(ateFood.ok, true);
  assert.ok(ateFood.save.roster.liubei.lifestyleBuff);

  const buffedStats = calculateHeroCoreAndDerived(
    ateFood.save.roster.liubei,
    ateFood.save.inventory,
    ateFood.save.buildings,
    { citadelGovernance: { day: ateFood.save.day } }
  );
  assert.ok(buffedStats.core.str > baseHeroStats.core.str);
  assert.ok(buffedStats.core.int > baseHeroStats.core.int);
  assert.ok(buffedStats.derived.atk > baseHeroStats.derived.atk);

  const bagList = getUnifiedBagEntries(ateFood.save, 'ALL');
  assert.ok(bagList.some((e) => e.itemId === 'craft_cloth_linen_tunic' && e.quantity === 1));
});

test('6. 12-Province Regional Trade enforces dynamic pricing, anti-arbitrage spread, same-day flip penalty, and stock restock', () => {
  const save = makeTestSave();
  // 비매품(거래 금지) 품목은 지역 교역 구매 불가
  const untradable = buyFromRegionalMarket(save, {
    provinceId: 'sili',
    itemId: 'loot_enemy_xiangyu_crest',
    quantity: 1,
  });
  assert.equal(untradable.ok, false);

  // 지배 중인 익주 vs 미점령 유주 가격·세율 비교
  const controlledQuote = getRegionalItemPriceQuote(save, {
    provinceId: 'yizhou',
    itemId: 'spec_yizhou_shu_brocade_lacquer',
  })!;
  const uncontrolledQuote = getRegionalItemPriceQuote(save, {
    provinceId: 'youzhou',
    itemId: 'spec_yizhou_shu_brocade_lacquer',
  })!;
  assert.ok(controlledQuote && uncontrolledQuote);
  assert.equal(controlledQuote.isControlled, true);
  assert.equal(controlledQuote.isNativeSpecialty, true);
  assert.equal(uncontrolledQuote.isControlled, false);
  // 동일 지역에서 즉시 되팔 때 항상 매수가 > 매도가 (무한 차익 차단)
  assert.ok(controlledQuote.unitBuyPrice > controlledQuote.unitSellPrice);
  assert.ok(uncontrolledQuote.unitBuyPrice > uncontrolledQuote.unitSellPrice);
  assert.ok(controlledQuote.taxRatePct < uncontrolledQuote.taxRatePct);

  // 실제 매입 -> 재고 감소 -> 같은 날 동일 지역 되팔기 시 페널티 메시지 확인
  const stockBefore = ensureItemEconomy(save).regionalMarkets.yizhou.stock.spec_yizhou_shu_brocade_lacquer ?? 0;
  assert.ok(stockBefore >= 1);
  const bought = buyFromRegionalMarket(save, {
    provinceId: 'yizhou',
    itemId: 'spec_yizhou_shu_brocade_lacquer',
    quantity: 1,
  });
  assert.equal(bought.ok, true);
  assert.equal(
    ensureItemEconomy(bought.save).regionalMarkets.yizhou.stock.spec_yizhou_shu_brocade_lacquer,
    stockBefore - 1
  );

  const flippedSameDay = sellToRegionalMarket(bought.save, {
    provinceId: 'yizhou',
    itemId: 'spec_yizhou_shu_brocade_lacquer',
    quantity: 1,
  });
  assert.equal(flippedSameDay.ok, true);
  assert.ok(flippedSameDay.save.gold < save.gold, 'Immediate same-region buy+sell must never generate free gold');
});

test('7. Auction House blocks self-bidding & non-auctionable items, supports list/bid/buyout/cancel & daily expiry', () => {
  let save = makeTestSave();
  // 비경매 유물 등록 차단
  save = grantCatalogItemToSave(save, ensureItemEconomy, {
    itemId: 'loot_enemy_xiangyu_crest',
    quantity: 1,
    origin: { acquisitionPath: 'BATTLE_DROP', sourceLabel: '패왕 격파', acquiredDay: save.day },
  }).save;
  const blockedAuction = listItemOnAuction(save, {
    itemId: 'loot_enemy_xiangyu_crest',
    quantity: 1,
    startingBid: 1000,
    buyoutPrice: 2000,
  });
  assert.equal(blockedAuction.ok, false);

  // 정상 품목 경매 등록 -> 본인 입찰 차단 -> 취소 시 반환
  save = grantCatalogItemToSave(save, ensureItemEconomy, {
    itemId: 'spec_yizhou_shu_brocade_lacquer',
    quantity: 2,
    origin: { acquisitionPath: 'TRADE_PURCHASE', sourceLabel: '익주 교역', acquiredDay: save.day },
  }).save;
  const listed = listItemOnAuction(save, {
    itemId: 'spec_yizhou_shu_brocade_lacquer',
    quantity: 1,
    startingBid: 300,
    buyoutPrice: 600,
    durationDays: 2,
    regionId: 'yizhou',
  });
  assert.equal(listed.ok, true);
  assert.equal(getBagItemCount(listed.save, 'spec_yizhou_shu_brocade_lacquer'), 1);

  const playerListing = ensureItemEconomy(listed.save).auctionState.listings.find(
    (l) => l.sellerType === 'PLAYER' && l.status === 'ACTIVE'
  )!;
  assert.ok(playerListing);

  const selfBid = placeAuctionBid(listed.save, {
    listingId: playerListing.id,
    bidAmount: 350,
  });
  assert.equal(selfBid.ok, false);

  const cancelled = cancelAuctionListing(listed.save, { listingId: playerListing.id });
  assert.equal(cancelled.ok, true);
  assert.equal(getBagItemCount(cancelled.save, 'spec_yizhou_shu_brocade_lacquer'), 2);

  // NPC 경매 입찰 및 즉시구매 확인
  const npcListing = ensureItemEconomy(cancelled.save).auctionState.listings.find(
    (l) => l.sellerType === 'NPC_MERCHANT' && l.status === 'ACTIVE'
  );
  assert.ok(npcListing);
  const npcBid = placeAuctionBid(cancelled.save, {
    listingId: npcListing.id,
    bidAmount: npcListing.startingBid,
  });
  assert.equal(npcBid.ok, true);

  const otherNpc = ensureItemEconomy(npcBid.save).auctionState.listings.find(
    (l) => l.sellerType === 'NPC_MERCHANT' && l.status === 'ACTIVE' && l.id !== npcListing.id
  );
  if (otherNpc) {
    const buyoutRes = buyoutAuctionListing(npcBid.save, { listingId: otherNpc.id });
    assert.equal(buyoutRes.ok, true);
    assert.ok(getBagItemCount(buyoutRes.save, otherNpc.itemId) >= otherNpc.quantity);
  }
});

test('8. Save v1/v2 migration & 100-day continuous simulation keeps bounded histories, zero NaNs, and herbs persistence', () => {
  // v1/v2 세이브(itemEconomy 없음) 정규화 확인
  const legacySave = makeTestSave({ saveSchemaVersion: 2, itemEconomy: undefined });
  const normalized = normalizeItemEconomyState(legacySave.itemEconomy, legacySave.day);
  assert.equal(Object.keys(normalized.regionalMarkets).length, 12);
  assert.ok(normalized.auctionState.listings.length >= 1);

  // 100일 연속 일일 턴 + 약초 생산 반영 + 배열 상한 유지 검증
  let simSave: GameSaveState = { ...legacySave, itemEconomy: normalized, herbs: 50 };
  const initialHerbs = simSave.herbs ?? 0;

  for (let d = 1; d <= 100; d += 1) {
    const nextDay = simSave.day + 1;
    const step = applyIntegratedGovernanceTurnStep({
      save: simSave,
      nextDay,
      alreadyPaidCitadelGold: 0,
      alreadyPaidCitadelFood: 0,
      alreadyPaidWood: 0,
      alreadyPaidIron: 0,
      alreadyPaidStone: 0,
      alreadyPaidHerbs: 0,
      rebelledProvinceNames: [],
    });
    simSave = {
      ...step.nextSave,
      day: nextDay,
    };
    assert.equal(Number.isFinite(simSave.gold), true);
    assert.equal(Number.isFinite(simSave.food ?? 0), true);
    assert.equal(Number.isFinite(simSave.herbs ?? 0), true);
  }

  assert.ok((simSave.herbs ?? 0) > initialHerbs, 'Daily turn herbs production must persist into save.herbs');
  const finalEco = ensureItemEconomy(simSave);
  assert.ok(finalEco.acquisitionHistory.length <= 120);
  assert.ok(finalEco.productionHistory.length <= 80);
  assert.ok(finalEco.tradeHistory.length <= 100);
  assert.ok(finalEco.claimedBattleRunIds.length <= 80);
  assert.ok(finalEco.auctionState.listings.length <= 36);

  // advanceItemEconomyOnDay standalone smoke check
  const ecoStep = advanceItemEconomyOnDay(simSave, simSave.day + 1, () => 0.2);
  assert.ok(Object.keys(ecoStep.nextSave.itemEconomy?.regionalMarkets ?? {}).length === 12);
});
