import { HERO_TEMPLATES, ITEM_TEMPLATES } from '../../data/gameData';
import { PROVINCE_DEFS } from '../../data/strategyExpansionData';
import { GameSaveState, HeroInstance } from '../../types/game';
import { grantHeroDomesticRpgExp } from '../rpg/heroGrowthSystem';
import {
  ITEM_CATALOG_BY_ID,
  ITEM_CATALOG_LIST,
  getCatalogItem,
} from './itemCatalog';
import {
  AuctionListing,
  CatalogItemCategory,
  CatalogItemDef,
  ItemEconomySaveState,
  ItemOriginMeta,
  RegionalMarketState,
} from './itemTypes';

const MAX_ACQUISITION_HISTORY = 120;
const MAX_PRODUCTION_HISTORY = 80;
const MAX_TRADE_HISTORY = 100;
const MAX_CLAIMED_RUN_IDS = 80;

export function buildInitialRegionalMarkets(day = 1): Record<string, RegionalMarketState> {
  const markets: Record<string, RegionalMarketState> = {};

  for (const prov of PROVINCE_DEFS) {
    const stock: Record<string, number> = {};
    const demandLevel: Record<string, number> = {};
    const supplyLevel: Record<string, number> = {};

    for (const item of ITEM_CATALOG_LIST) {
      if (!item.tradable) continue;
      if (item.primaryPath === 'TRADE_PURCHASE') {
        if (item.obtainableRegions.includes(prov.id)) {
          stock[item.id] = prov.tier >= 3 ? 6 : 9;
          supplyLevel[item.id] = 1.28;
          demandLevel[item.id] = 0.85;
        } else {
          // 타 지역 특산품은 소량만 간헐 유통
          stock[item.id] = 0;
          supplyLevel[item.id] = 0.78;
          demandLevel[item.id] = item.regionalDemandWeight[prov.id] ?? 1.18;
        }
      } else if (item.primaryPath === 'CRAFTED') {
        stock[item.id] = item.rarity === 'COMMON' ? 3 : item.rarity === 'RARE' ? 1 : 0;
        supplyLevel[item.id] = 1.0;
        demandLevel[item.id] = item.regionalDemandWeight[prov.id] ?? 1.05;
      } else if (item.primaryPath === 'BATTLE_DROP' || item.primaryPath === 'CHISO_EXCLUSIVE') {
        stock[item.id] = 0;
        supplyLevel[item.id] = 0.9;
        demandLevel[item.id] = item.regionalDemandWeight[prov.id] ?? 1.1;
      }
    }

    markets[prov.id] = {
      provinceId: prov.id,
      stock,
      demandLevel,
      supplyLevel,
      warDamagePct: 0,
      lastRestockDay: day,
    };
  }

  return markets;
}

export function buildStarterAuctionListings(day = 1): AuctionListing[] {
  const starterSpecs: Array<{
    itemId: string;
    regionId: string;
    sellerName: string;
    qty: number;
    duration: number;
  }> = [
    { itemId: 'spec_youzhou_warhorse_pelt', regionId: 'youzhou', sellerName: '북방 유주 마상단', qty: 2, duration: 4 },
    { itemId: 'spec_sili_luoyang_brocade', regionId: 'sili', sellerName: '낙양 황실 상회', qty: 1, duration: 5 },
    { itemId: 'spec_yangzhou_jiangnan_tea_silk', regionId: 'yangzhou', sellerName: '강동 건업 선단', qty: 2, duration: 4 },
    { itemId: 'loot_cavalry_war_bridle', regionId: 'youzhou', sellerName: '변방 용병 상인', qty: 1, duration: 4 },
    { itemId: 'craft_liquor_herb_tonic_wine', regionId: 'jingzhou', sellerName: '형주 백초 양조장', qty: 2, duration: 3 },
    { itemId: 'craft_art_carved_wood_box', regionId: 'xuzhou', sellerName: '서주 목공 장인방', qty: 1, duration: 4 },
  ];

  const listings: AuctionListing[] = [];
  for (let i = 0; i < starterSpecs.length; i += 1) {
    const spec = starterSpecs[i];
    const def = getCatalogItem(spec.itemId);
    if (!def || !def.auctionable) continue;
    const baseTotal = def.basePrice * spec.qty;
    const startBid = Math.max(50, Math.round(baseTotal * 0.85));
    const buyout = Math.max(startBid + 40, Math.round(baseTotal * 1.45));
    listings.push({
      id: `auc_seed_${day}_${i}_${def.id}`,
      sellerType: 'NPC_MERCHANT',
      sellerName: spec.sellerName,
      itemId: def.id,
      quantity: spec.qty,
      regionId: spec.regionId,
      startingBid: startBid,
      currentBid: startBid,
      buyoutPrice: buyout,
      minBidIncrement: Math.max(15, Math.round(startBid * 0.1)),
      highestBidder: null,
      createdDay: day,
      expiresDay: day + spec.duration,
      status: 'ACTIVE',
      originMeta: {
        acquisitionPath: 'AUCTION_PURCHASE',
        sourceLabel: `${spec.sellerName} 경매 출품`,
        regionId: spec.regionId,
        acquiredDay: day,
        lootGrade: def.lootGrade,
      },
    });
  }
  return listings;
}

export function createDefaultItemEconomyState(day = 1): ItemEconomySaveState {
  return {
    bag: {},
    latestOrigins: {},
    claimedBattleRunIds: [],
    claimedUniqueBattleDrops: [],
    acquisitionHistory: [],
    productionHistory: [],
    tradeHistory: [],
    craftingState: {
      masteryLevel: 1,
      masteryExp: 0,
      dailyCraftCount: 0,
      dailyCraftDay: day,
      totalCraftedCount: 0,
      unlockedRecipeIds: [],
    },
    regionalMarkets: buildInitialRegionalMarkets(day),
    auctionState: {
      listings: buildStarterAuctionListings(day),
      merchantReputation: 10,
      commerceExp: 0,
      commerceLevel: 1,
      dailyTradeVolume: 0,
      dailyTradeDay: day,
      recentPairTrades: {},
    },
    chisoDailyPurchased: {},
    chisoResetDay: day,
    banquetBuffUntilDay: 0,
    banquetMoraleBonus: 0,
    residenceFurnishingIds: [],
  };
}

export function normalizeItemEconomyState(
  raw: Partial<ItemEconomySaveState> | undefined,
  currentDay = 1
): ItemEconomySaveState {
  const base = createDefaultItemEconomyState(currentDay);
  if (!raw) return base;

  const cleanBag: Record<string, number> = {};
  for (const [itemId, qty] of Object.entries(raw.bag ?? {})) {
    const cleanQty = Math.floor(Number(qty) || 0);
    if (cleanQty > 0 && ITEM_CATALOG_BY_ID[itemId]) {
      cleanBag[itemId] = cleanQty;
    }
  }

  const mergedMarkets: Record<string, RegionalMarketState> = { ...base.regionalMarkets };
  for (const prov of PROVINCE_DEFS) {
    const prevM = raw.regionalMarkets?.[prov.id];
    if (prevM) {
      mergedMarkets[prov.id] = {
        provinceId: prov.id,
        stock: { ...mergedMarkets[prov.id].stock, ...(prevM.stock ?? {}) },
        demandLevel: { ...mergedMarkets[prov.id].demandLevel, ...(prevM.demandLevel ?? {}) },
        supplyLevel: { ...mergedMarkets[prov.id].supplyLevel, ...(prevM.supplyLevel ?? {}) },
        warDamagePct: Math.max(0, Math.min(45, Number(prevM.warDamagePct) || 0)),
        lastRestockDay: Number(prevM.lastRestockDay) || currentDay,
      };
    }
  }

  const craftingRaw = raw.craftingState ?? base.craftingState;
  const auctionRaw = raw.auctionState ?? base.auctionState;

  return {
    bag: cleanBag,
    latestOrigins: raw.latestOrigins ?? {},
    claimedBattleRunIds: (raw.claimedBattleRunIds ?? []).slice(-MAX_CLAIMED_RUN_IDS),
    claimedUniqueBattleDrops: raw.claimedUniqueBattleDrops ?? [],
    acquisitionHistory: (raw.acquisitionHistory ?? []).slice(-MAX_ACQUISITION_HISTORY),
    productionHistory: (raw.productionHistory ?? []).slice(-MAX_PRODUCTION_HISTORY),
    tradeHistory: (raw.tradeHistory ?? []).slice(-MAX_TRADE_HISTORY),
    craftingState: {
      masteryLevel: Math.max(1, Number(craftingRaw.masteryLevel) || 1),
      masteryExp: Math.max(0, Number(craftingRaw.masteryExp) || 0),
      dailyCraftCount: Math.max(0, Number(craftingRaw.dailyCraftCount) || 0),
      dailyCraftDay: Number(craftingRaw.dailyCraftDay) || currentDay,
      totalCraftedCount: Math.max(0, Number(craftingRaw.totalCraftedCount) || 0),
      unlockedRecipeIds: Array.isArray(craftingRaw.unlockedRecipeIds)
        ? craftingRaw.unlockedRecipeIds
        : [],
    },
    regionalMarkets: mergedMarkets,
    auctionState: {
      listings: Array.isArray(auctionRaw.listings) && auctionRaw.listings.length > 0
        ? auctionRaw.listings.slice(0, 36)
        : base.auctionState.listings,
      merchantReputation: Math.max(0, Number(auctionRaw.merchantReputation) || 10),
      commerceExp: Math.max(0, Number(auctionRaw.commerceExp) || 0),
      commerceLevel: Math.max(1, Number(auctionRaw.commerceLevel) || 1),
      dailyTradeVolume: Math.max(0, Number(auctionRaw.dailyTradeVolume) || 0),
      dailyTradeDay: Number(auctionRaw.dailyTradeDay) || currentDay,
      recentPairTrades: auctionRaw.recentPairTrades ?? {},
    },
    chisoDailyPurchased: raw.chisoDailyPurchased ?? {},
    chisoResetDay: Number(raw.chisoResetDay) || currentDay,
    banquetBuffUntilDay: Math.max(0, Number(raw.banquetBuffUntilDay) || 0),
    banquetMoraleBonus: Math.max(0, Number(raw.banquetMoraleBonus) || 0),
    residenceFurnishingIds: Array.isArray(raw.residenceFurnishingIds)
      ? raw.residenceFurnishingIds.filter((id) => Boolean(ITEM_CATALOG_BY_ID[id]))
      : [],
  };
}

export function ensureItemEconomy(save: GameSaveState): ItemEconomySaveState {
  return normalizeItemEconomyState(save.itemEconomy, save.day);
}

export function getBagItemCount(save: GameSaveState, itemId: string): number {
  if (ITEM_TEMPLATES[itemId]) {
    return save.inventory.filter((i) => i.templateId === itemId).length;
  }
  return Math.max(0, save.itemEconomy?.bag?.[itemId] ?? 0);
}

export function addBagItem(
  eco: ItemEconomySaveState,
  itemId: string,
  qty: number,
  origin?: ItemOriginMeta
): ItemEconomySaveState {
  const cleanQty = Math.floor(qty);
  if (cleanQty <= 0) return eco;
  return {
    ...eco,
    bag: {
      ...eco.bag,
      [itemId]: Math.max(0, (eco.bag[itemId] ?? 0) + cleanQty),
    },
    latestOrigins: origin
      ? {
          ...eco.latestOrigins,
          [itemId]: origin,
        }
      : eco.latestOrigins,
  };
}

export function consumeBagItem(
  eco: ItemEconomySaveState,
  itemId: string,
  qty: number
): ItemEconomySaveState | null {
  const cleanQty = Math.floor(qty);
  if (cleanQty <= 0) return eco;
  const cur = eco.bag[itemId] ?? 0;
  if (cur < cleanQty) return null;
  const nextQty = cur - cleanQty;
  const nextBag = { ...eco.bag };
  if (nextQty <= 0) {
    delete nextBag[itemId];
  } else {
    nextBag[itemId] = nextQty;
  }
  return {
    ...eco,
    bag: nextBag,
  };
}

export interface UnifiedBagItemEntry {
  itemId: string;
  def: CatalogItemDef;
  quantity: number;
  origin: ItemOriginMeta | null;
  isLegacyEquipment: boolean;
}

export function getUnifiedBagEntries(
  save: GameSaveState,
  categoryFilter?: CatalogItemCategory | 'ALL'
): UnifiedBagItemEntry[] {
  const eco = ensureItemEconomy(save);
  const result: UnifiedBagItemEntry[] = [];

  for (const [itemId, qty] of Object.entries(eco.bag)) {
    if (qty <= 0) continue;
    const def = getCatalogItem(itemId);
    if (!def) continue;
    if (categoryFilter && categoryFilter !== 'ALL' && def.category !== categoryFilter) continue;
    result.push({
      itemId,
      def,
      quantity: qty,
      origin: eco.latestOrigins[itemId] ?? {
        acquisitionPath: def.primaryPath,
        sourceLabel: def.sourceLabel,
        acquiredDay: save.day,
        lootGrade: def.lootGrade,
      },
      isLegacyEquipment: false,
    });
  }

  return result.sort((a, b) => b.def.rarityScore - a.def.rarityScore || a.def.name.localeCompare(b.def.name, 'ko'));
}

export interface UseCatalogItemResult {
  ok: boolean;
  save: GameSaveState;
  message: string;
}

/**
 * 생활·치소·전투 전리품·특산품 실제 사용 처리 (가짜 버튼 금지)
 */
export function useCatalogItemOnHeroOrArmy(
  save: GameSaveState,
  params: { itemId: string; targetHeroId?: string }
): UseCatalogItemResult {
  const { itemId, targetHeroId } = params;
  const def = getCatalogItem(itemId);
  if (!def || !def.useEffect) {
    return { ok: false, save, message: '사용할 수 없는 아이템입니다.' };
  }
  if (ITEM_TEMPLATES[itemId]) {
    return { ok: false, save, message: '무기고 장비는 장수 상세 창에서 직접 장착해주세요.' };
  }

  let eco = ensureItemEconomy(save);
  if ((eco.bag[itemId] ?? 0) <= 0) {
    return { ok: false, save, message: `[${def.name}] 보유 수량이 부족합니다.` };
  }

  const effect = def.useEffect;
  if (effect.kind === 'PASSIVE_MATERIAL') {
    return {
      ok: false,
      save,
      message: `[${def.name}]은(는) 공방 제작 재료나 교역 판매용 물품입니다.`,
    };
  }

  const needsHero =
    effect.kind === 'HERO_HEAL_MORALE' ||
    effect.kind === 'HERO_AFFECTION_GIFT' ||
    effect.kind === 'HERO_EXP_TRAINING' ||
    effect.kind === 'EQUIP_CLOTHING' ||
    effect.kind === 'EQUIP_FURNISHING';

  let targetHero: HeroInstance | undefined;
  let targetHeroName = '장수';
  if (needsHero) {
    const resolvedId = targetHeroId && save.roster[targetHeroId]
      ? targetHeroId
      : save.deployedIds.find((id) => Boolean(save.roster[id])) ?? Object.keys(save.roster)[0];
    targetHero = resolvedId ? save.roster[resolvedId] : undefined;
    if (!targetHero) {
      return { ok: false, save, message: '대상 장수를 선택해주세요.' };
    }
    targetHeroName = HERO_TEMPLATES[targetHero.id]?.name ?? targetHero.id;
  }

  if (effect.kind === 'EQUIP_CLOTHING' && targetHero && targetHero.equippedClothingId === itemId) {
    return { ok: false, save, message: `${targetHeroName}은(는) 이미 [${def.name}]을(를) 착용 중입니다.` };
  }
  if (effect.kind === 'EQUIP_FURNISHING' && targetHero && targetHero.equippedFurnishingId === itemId) {
    return { ok: false, save, message: `${targetHeroName}의 거처에 이미 [${def.name}]이(가) 배치되어 있습니다.` };
  }

  const afterConsume = consumeBagItem(eco, itemId, 1);
  if (!afterConsume) {
    return { ok: false, save, message: `[${def.name}] 보유 수량이 부족합니다.` };
  }
  eco = afterConsume;

  let nextGold = save.gold;
  let nextFood = save.food ?? 0;
  let nextFame = save.fame;
  let nextRoster: Record<string, HeroInstance> = save.roster;
  let nextMil = save.nationalMilitary;
  let nextSupport = save.citadelPopularSupport ?? 75;
  let detailMsg = '';

  if (effect.kind === 'EQUIP_CLOTHING' && targetHero) {
    const prevClothId = targetHero.equippedClothingId;
    if (prevClothId && prevClothId !== itemId) {
      eco = addBagItem(eco, prevClothId, 1);
    }
    nextRoster = {
      ...save.roster,
      [targetHero.id]: { ...targetHero, equippedClothingId: itemId },
    };
    detailMsg = `${targetHeroName}에게 의복 [${def.name}]을(를) 착용시켰습니다.`;
  } else if (effect.kind === 'EQUIP_FURNISHING' && targetHero) {
    const prevFurnId = targetHero.equippedFurnishingId;
    if (prevFurnId && prevFurnId !== itemId) {
      eco = addBagItem(eco, prevFurnId, 1);
    }
    nextRoster = {
      ...save.roster,
      [targetHero.id]: { ...targetHero, equippedFurnishingId: itemId },
    };
    if (!eco.residenceFurnishingIds.includes(itemId)) {
      eco = {
        ...eco,
        residenceFurnishingIds: [...eco.residenceFurnishingIds, itemId].slice(-24),
      };
    }
    detailMsg = `${targetHeroName}의 거처에 가구 [${def.name}]을(를) 배치했습니다.`;
  } else if (
    (effect.kind === 'HERO_HEAL_MORALE' ||
      effect.kind === 'HERO_AFFECTION_GIFT' ||
      effect.kind === 'HERO_EXP_TRAINING') &&
    targetHero
  ) {
    let updatedHero: HeroInstance = {
      ...targetHero,
      loyalty: Math.min(100, (targetHero.loyalty ?? 75) + (effect.loyaltyDelta ?? 0)),
      affection: Math.min(100, (targetHero.affection ?? 30) + (effect.affectionDelta ?? 0)),
    };

    if (effect.expDelta && effect.expDelta > 0) {
      const gained = grantHeroDomesticRpgExp(updatedHero, effect.expDelta, 0, 0);
      updatedHero = gained.hero;
    }

    if (
      (effect.atkPctBuff ?? 0) > 0 ||
      (effect.defPctBuff ?? 0) > 0 ||
      (effect.magPctBuff ?? 0) > 0 ||
      (effect.hpPctBuff ?? 0) > 0
    ) {
      updatedHero = {
        ...updatedHero,
        lifestyleBuff: {
          label: def.name,
          atkPct: effect.atkPctBuff ?? 0,
          defPct: effect.defPctBuff ?? 0,
          magPct: effect.magPctBuff ?? 0,
          hpPct: effect.hpPctBuff ?? 0,
          expiresDay: save.day + 4,
        },
      };
    }

    nextRoster = {
      ...save.roster,
      [updatedHero.id]: updatedHero,
    };

    if (effect.moraleDelta && nextMil) {
      nextMil = {
        ...nextMil,
        morale: Math.min(100, (nextMil.morale ?? 75) + Math.round(effect.moraleDelta * 0.5)),
      };
    }
    if (effect.foodRestore) {
      nextFood += effect.foodRestore;
    }
    if (effect.fameDelta) {
      nextFame += effect.fameDelta;
    }

    detailMsg = `${targetHeroName}에게 [${def.name}]을(를) 사용했습니다. (${effect.summary})`;
  } else if (effect.kind === 'ARMY_SUPPLY') {
    if (effect.foodRestore) nextFood += effect.foodRestore;
    if (effect.fameDelta) nextFame += effect.fameDelta;
    if (nextMil) {
      nextMil = {
        ...nextMil,
        supplyReadinessPct: Math.min(100, (nextMil.supplyReadinessPct ?? 70) + (effect.troopSupplyDelta ?? 5)),
        morale: Math.min(100, (nextMil.morale ?? 75) + (effect.moraleDelta ?? 4)),
      };
    }
    detailMsg = `군영에 [${def.name}]을(를) 보급했습니다. (${effect.summary})`;
  } else if (effect.kind === 'HOUSEHOLD_BANQUET') {
    const moraleBoost = Math.max(6, effect.moraleDelta ?? 12);
    eco = {
      ...eco,
      banquetBuffUntilDay: save.day + 4,
      banquetMoraleBonus: Math.max(eco.banquetMoraleBonus, moraleBoost),
    };
    if (nextMil) {
      nextMil = {
        ...nextMil,
        morale: Math.min(100, (nextMil.morale ?? 75) + Math.round(moraleBoost * 0.6)),
      };
    }
    nextSupport = Math.min(100, nextSupport + 4);
    if (effect.fameDelta) nextFame += effect.fameDelta;
    detailMsg = `[${def.name}] 연회·봉안이 열려 ${save.day + 4}일차까지 전군 사기(+${moraleBoost})와 민심이 고양됩니다.`;
  } else if (effect.kind === 'DIPLOMACY_TRIBUTE' || effect.kind === 'RELIC_APPRAISAL') {
    if (effect.goldValue) nextGold += effect.goldValue;
    if (effect.fameDelta) nextFame += effect.fameDelta;
    if (effect.loyaltyDelta) {
      const updatedRoster: Record<string, HeroInstance> = {};
      for (const [hid, h] of Object.entries(nextRoster)) {
        updatedRoster[hid] = {
          ...h,
          loyalty: Math.min(100, (h.loyalty ?? 75) + Math.round(effect.loyaltyDelta * 0.5)),
        };
      }
      nextRoster = updatedRoster;
    }
    eco = {
      ...eco,
      auctionState: {
        ...eco.auctionState,
        merchantReputation: Math.min(1000, eco.auctionState.merchantReputation + 4),
      },
    };
    detailMsg = `[${def.name}] 감정·헌상을 마쳤습니다. (${effect.summary})`;
  }

  return {
    ok: true,
    message: detailMsg || `[${def.name}]을(를) 사용했습니다.`,
    save: {
      ...save,
      gold: nextGold,
      food: nextFood,
      fame: nextFame,
      roster: nextRoster,
      nationalMilitary: nextMil,
      citadelPopularSupport: nextSupport,
      itemEconomy: eco,
    },
  };
}
