import { CASTLE_BUILDINGS } from '../../data/gameData';
import { PROVINCE_DEFS } from '../../data/strategyExpansionData';
import { BuildingId, GameSaveState } from '../../types/game';
import { getCitadelSeason } from '../../utils/combatMath';
import { evaluateNationalOfficers } from '../governance/officerSystem';
import { getActiveNationalPolicy } from '../governance/policySystem';
import { grantCatalogItemToSave } from './itemAcquisitionSystem';
import {
  ITEM_CATALOG_BY_ID,
  ITEM_CATALOG_LIST,
  getCatalogItem,
} from './itemCatalog';
import {
  addBagItem,
  consumeBagItem,
  ensureItemEconomy,
} from './itemInventorySystem';
import {
  AuctionListing,
  CatalogItemDef,
  ItemEconomySaveState,
  RegionalMarketState,
  TradeRecord,
} from './itemTypes';

const MAX_TRADE_HISTORY = 100;
const MAX_AUCTION_LISTINGS = 32;

export function getCommerceNextLevelExp(level: number): number {
  return Math.round(80 + level * 45 + level * level * 8);
}

function addCommerceExp(
  eco: ItemEconomySaveState,
  expGain: number,
  repGain: number
): ItemEconomySaveState {
  let lv = eco.auctionState.commerceLevel;
  let exp = eco.auctionState.commerceExp + Math.max(0, Math.round(expGain));
  while (lv < 30 && exp >= getCommerceNextLevelExp(lv)) {
    exp -= getCommerceNextLevelExp(lv);
    lv += 1;
  }
  return {
    ...eco,
    auctionState: {
      ...eco.auctionState,
      commerceLevel: lv,
      commerceExp: exp,
      merchantReputation: Math.min(1000, Math.max(0, eco.auctionState.merchantReputation + repGain)),
    },
  };
}

function appendTradeRecord(
  eco: ItemEconomySaveState,
  record: TradeRecord
): ItemEconomySaveState {
  return {
    ...eco,
    tradeHistory: [...eco.tradeHistory, record].slice(-MAX_TRADE_HISTORY),
  };
}

export function getEconomyRoleBonuses(save: GameSaveState): {
  feeDiscountPct: number;
  taxDiscountPct: number;
  sellBonusPct: number;
  chisoDiscountPct: number;
  dailyQuotaBonus: number;
  transportDiscountPct: number;
} {
  const officers = evaluateNationalOfficers(save);
  const policy = getActiveNationalPolicy(save.nationalPolicyId);
  const eco = ensureItemEconomy(save);
  const commerceEff = officers.jobTotals.COMMERCE.totalEfficiency;
  const diplomacyEff = officers.jobTotals.DIPLOMACY.totalEfficiency;
  const adminEff = officers.jobTotals.ADMIN.totalEfficiency;
  const logisticsEff = officers.jobTotals.LOGISTICS.totalEfficiency;
  const hasCharter = (eco.bag.chiso_merchant_trade_charter ?? 0) > 0;
  const repBonusPct = Math.min(10, Math.floor(eco.auctionState.merchantReputation / 100));
  const comLvBonus = Math.min(12, Math.floor((eco.auctionState.commerceLevel - 1) * 0.8));

  const feeDiscountPct = Math.min(
    45,
    Math.round(commerceEff * 1.4 + diplomacyEff * 0.8 + (hasCharter ? 12 : 0) + comLvBonus)
  );
  const taxDiscountPct = Math.min(
    40,
    Math.round(adminEff * 1.2 + (hasCharter ? 10 : 0) + (policy.id === 'PROMOTE_COMMERCE' ? 12 : 0))
  );
  const sellBonusPct = Math.min(
    22,
    Math.round(repBonusPct + commerceEff * 0.7 + (policy.id === 'PROMOTE_COMMERCE' ? 5 : 0))
  );
  const chisoDiscountPct = Math.min(
    20,
    Math.round(adminEff * 0.7 + commerceEff * 0.5 + (policy.id === 'PROMOTE_COMMERCE' ? 6 : 0))
  );
  const dailyQuotaBonus =
    (commerceEff >= 6 ? 1 : 0) + (policy.id === 'PROMOTE_COMMERCE' ? 1 : 0) + (hasCharter ? 1 : 0);
  const transportDiscountPct = Math.min(45, Math.round(logisticsEff * 1.6 + (hasCharter ? 10 : 0)));

  return {
    feeDiscountPct,
    taxDiscountPct,
    sellBonusPct,
    chisoDiscountPct,
    dailyQuotaBonus,
    transportDiscountPct,
  };
}

// =========================================================================
// 1. 치소 건물 연동 전용 상점
// =========================================================================

export interface ChisoShopItemView {
  def: CatalogItemDef;
  buildingId: BuildingId;
  buildingName: string;
  buildingLevel: number;
  requiredLevel: number;
  unlocked: boolean;
  officerAssigned: boolean;
  unitPrice: number;
  dailyLimit: number;
  purchasedToday: number;
  remainingToday: number;
}

export function getChisoShopItems(save: GameSaveState): ChisoShopItemView[] {
  const eco = ensureItemEconomy(save);
  const roleBonus = getEconomyRoleBonuses(save);
  const chisoItems = ITEM_CATALOG_LIST.filter(
    (item) => item.primaryPath === 'CHISO_EXCLUSIVE' && item.chisoBuildingId
  );

  return chisoItems.map((def) => {
    const bId = def.chisoBuildingId!;
    const bDef = CASTLE_BUILDINGS[bId];
    const bLv = save.buildings[bId] ?? 0;
    const reqLv = def.chisoUnlockLevel ?? 1;
    const officerAssigned = Boolean(save.citadelAssignments?.[bId]);
    const unlocked = bLv >= reqLv;

    const baseLimit = def.chisoDailyLimit ?? 4;
    const dailyLimit =
      baseLimit +
      Math.max(0, Math.floor((bLv - reqLv) / 2)) +
      (officerAssigned ? 1 : 0) +
      roleBonus.dailyQuotaBonus;

    const sameDay = eco.chisoResetDay === save.day;
    const purchasedToday = sameDay ? Math.max(0, eco.chisoDailyPurchased[def.id] ?? 0) : 0;
    const remainingToday = unlocked ? Math.max(0, dailyLimit - purchasedToday) : 0;
    const officerDisc = officerAssigned ? 5 : 0;
    const totalDisc = Math.min(25, roleBonus.chisoDiscountPct + officerDisc);
    const unitPrice = Math.max(20, Math.round(def.basePrice * (1 - totalDisc / 100)));

    return {
      def,
      buildingId: bId,
      buildingName: bDef?.name ?? bId,
      buildingLevel: bLv,
      requiredLevel: reqLv,
      unlocked,
      officerAssigned,
      unitPrice,
      dailyLimit,
      purchasedToday,
      remainingToday,
    };
  });
}

export interface EconomyActionResult {
  ok: boolean;
  save: GameSaveState;
  message: string;
}

export function buyChisoExclusiveItem(
  save: GameSaveState,
  params: { itemId: string; quantity: number }
): EconomyActionResult {
  const qty = Math.floor(params.quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { ok: false, save, message: '구매 수량은 1개 이상이어야 합니다.' };
  }

  const view = getChisoShopItems(save).find((v) => v.def.id === params.itemId);
  if (!view) {
    return { ok: false, save, message: '치소 전용 상품이 아닙니다.' };
  }
  if (!view.unlocked) {
    return {
      ok: false,
      save,
      message: `[${view.buildingName} Lv.${view.requiredLevel}] 이상 달성 시 해금됩니다.`,
    };
  }
  if (qty > view.remainingToday) {
    return {
      ok: false,
      save,
      message: `금일 치소 배급 한도가 부족합니다. (남은 수량: ${view.remainingToday}개)`,
    };
  }

  const totalCost = view.unitPrice * qty;
  if (save.gold < totalCost) {
    return {
      ok: false,
      save,
      message: `은화가 부족합니다. (필요: ${totalCost.toLocaleString()}냥)`,
    };
  }

  let eco = ensureItemEconomy(save);
  const sameDay = eco.chisoResetDay === save.day;
  const curDaily = sameDay ? eco.chisoDailyPurchased : {};

  eco = {
    ...eco,
    chisoResetDay: save.day,
    chisoDailyPurchased: {
      ...curDaily,
      [view.def.id]: (curDaily[view.def.id] ?? 0) + qty,
    },
  };
  eco = addCommerceExp(eco, qty * 8, 1);
  eco = appendTradeRecord(eco, {
    id: `tr_chiso_${save.day}_${Date.now().toString(36)}`,
    kind: 'CHISO_BUY',
    itemId: view.def.id,
    quantity: qty,
    regionId: 'citadel',
    unitPrice: view.unitPrice,
    totalGold: totalCost,
    feeGold: 0,
    taxGold: 0,
    day: save.day,
    counterparty: view.buildingName,
  });

  const baseSave: GameSaveState = {
    ...save,
    gold: save.gold - totalCost,
    itemEconomy: eco,
  };

  const granted = grantCatalogItemToSave(baseSave, ensureItemEconomy, {
    itemId: view.def.id,
    quantity: qty,
    origin: {
      acquisitionPath: 'CHISO_EXCLUSIVE',
      sourceLabel: `${view.buildingName} Lv.${view.buildingLevel} 치소 전용 구매`,
      regionId: 'citadel',
      acquiredDay: save.day,
    },
  });

  if (!granted.granted) {
    return { ok: false, save, message: granted.reason ?? '치소 상품 지급에 실패했습니다.' };
  }

  return {
    ok: true,
    save: granted.save,
    message: `[${view.def.name}] ×${qty} 구매 완료 (-${totalCost.toLocaleString()} 은화)`,
  };
}

// =========================================================================
// 2. 지역 특산품 · 지역 시장 동적 시세 시스템
// =========================================================================

export interface RegionalPriceBreakdown {
  basePrice: number;
  regionMult: number;
  demandMult: number;
  supplyMult: number;
  rarityMult: number;
  seasonMult: number;
  warLogisticsMult: number;
  unitMarketValue: number;
  unitBuyPrice: number;
  unitSellPrice: number;
  transportFeeUnit: number;
  taxRatePct: number;
  isControlled: boolean;
  isNativeSpecialty: boolean;
}

export function getRegionalItemPriceQuote(
  save: GameSaveState,
  params: { itemId: string; provinceId: string }
): RegionalPriceBreakdown | null {
  const def = getCatalogItem(params.itemId);
  const prov = PROVINCE_DEFS.find((p) => p.id === params.provinceId);
  if (!def || !prov) return null;

  const eco = ensureItemEconomy(save);
  const market = eco.regionalMarkets[prov.id];
  const roleBonus = getEconomyRoleBonuses(save);
  const isControlled = (save.conqueredProvinceIds ?? []).includes(prov.id);
  const isRebellious = (save.rebelliousProvinceIds ?? []).includes(prov.id);
  const isNativeSpecialty = def.obtainableRegions.includes(prov.id);

  // 1) 지역 보정 (원산지는 저렴, 원거리/수요지는 높음)
  const regionMult = isNativeSpecialty
    ? def.regionalSupplyWeight[prov.id] ?? 0.75
    : def.regionalDemandWeight[prov.id] ?? 1.15;

  // 2) 수요 보정
  const demandRaw = market?.demandLevel[def.id] ?? 1.0;
  const demandMult = Math.max(0.7, Math.min(1.65, demandRaw));

  // 3) 공급 보정 (공급이 많을수록 시세 하락)
  const supplyRaw = market?.supplyLevel[def.id] ?? 1.0;
  const supplyMult = Math.max(0.68, Math.min(1.5, 2.0 - supplyRaw));

  // 4) 희귀도 보정
  const rarityMult =
    def.rarity === 'MYTHIC'
      ? 1.3
      : def.rarity === 'LEGENDARY'
      ? 1.2
      : def.rarity === 'EPIC'
      ? 1.12
      : def.rarity === 'RARE'
      ? 1.05
      : 1.0;

  // 5) 계절 보정
  const seasonInfo = getCitadelSeason(save.day);
  let seasonMult = 1.0;
  if (seasonInfo.season === 'WINTER' && (def.category === 'FOOD' || def.category === 'CLOTHING' || def.category === 'LIQUOR')) {
    seasonMult = 1.12;
  } else if (seasonInfo.season === 'AUTUMN' && def.category === 'INGREDIENT') {
    seasonMult = 0.92;
  } else if (seasonInfo.season === 'SUMMER' && def.category === 'MILITARY_SUPPLY') {
    seasonMult = 1.1;
  }

  // 6) 전쟁 · 치안 · 물류 보정
  const warDamage = (market?.warDamagePct ?? 0) + (isRebellious ? 15 : 0);
  const warLogisticsMult = Number((1 + Math.min(0.45, warDamage / 100)).toFixed(3));

  const rawValue =
    def.basePrice * regionMult * demandMult * supplyMult * rarityMult * seasonMult * warLogisticsMult;
  const unitMarketValue = Math.max(20, Math.round(rawValue));

  // 운송비 & 세율
  const baseTransport = Math.round(
    def.transportWeight * (isControlled ? 2 : 7) * (1 - roleBonus.transportDiscountPct / 100)
  );
  const transportFeeUnit = Math.max(0, baseTransport);
  const baseTaxPct = isControlled ? 5 : 13;
  const taxRatePct = Math.max(2, Math.round(baseTaxPct * (1 - roleBonus.taxDiscountPct / 100)));

  // 매수가 >= 매도가 스프레드로 동일 지역 즉시 무한 차익 차단
  const unitBuyPrice = Math.max(
    25,
    Math.round(unitMarketValue * 1.06 + transportFeeUnit)
  );
  const sellBoostMult = 1 + roleBonus.sellBonusPct / 100;
  const rawSellPrice = Math.round(unitMarketValue * 0.88 * sellBoostMult * (1 - taxRatePct / 100));
  const unitSellPrice = Math.max(12, Math.min(unitBuyPrice - 8, rawSellPrice));

  return {
    basePrice: def.basePrice,
    regionMult: Number(regionMult.toFixed(2)),
    demandMult: Number(demandMult.toFixed(2)),
    supplyMult: Number(supplyMult.toFixed(2)),
    rarityMult,
    seasonMult,
    warLogisticsMult,
    unitMarketValue,
    unitBuyPrice,
    unitSellPrice,
    transportFeeUnit,
    taxRatePct,
    isControlled,
    isNativeSpecialty,
  };
}

export function buyFromRegionalMarket(
  save: GameSaveState,
  params: { provinceId: string; itemId: string; quantity: number }
): EconomyActionResult {
  const qty = Math.floor(params.quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { ok: false, save, message: '구매 수량은 1개 이상이어야 합니다.' };
  }

  const def = getCatalogItem(params.itemId);
  const prov = PROVINCE_DEFS.find((p) => p.id === params.provinceId);
  if (!def || !prov) {
    return { ok: false, save, message: '유효하지 않은 지역 또는 상품입니다.' };
  }
  if (!def.tradable) {
    return { ok: false, save, message: `[${def.name}]은(는) 상단 거래가 금지된 품목입니다.` };
  }

  let eco = ensureItemEconomy(save);
  const market = eco.regionalMarkets[prov.id];
  const curStock = market?.stock[def.id] ?? 0;
  if (curStock < qty) {
    return {
      ok: false,
      save,
      message: `[${prov.name}] 시장 재고가 부족합니다. (보유 재고: ${curStock}개)`,
    };
  }

  const quote = getRegionalItemPriceQuote(save, { itemId: def.id, provinceId: prov.id });
  if (!quote) return { ok: false, save, message: '시세를 산출할 수 없습니다.' };

  const totalCost = quote.unitBuyPrice * qty;
  if (save.gold < totalCost) {
    return {
      ok: false,
      save,
      message: `은화가 부족합니다. (필요: ${totalCost.toLocaleString()}냥)`,
    };
  }

  const nextMarket: RegionalMarketState = {
    ...market,
    stock: {
      ...market.stock,
      [def.id]: Math.max(0, curStock - qty),
    },
    supplyLevel: {
      ...market.supplyLevel,
      [def.id]: Math.max(0.65, Number(((market.supplyLevel[def.id] ?? 1) - qty * 0.04).toFixed(2))),
    },
    demandLevel: {
      ...market.demandLevel,
      [def.id]: Math.min(1.65, Number(((market.demandLevel[def.id] ?? 1) + qty * 0.03).toFixed(2))),
    },
  };

  const pairKey = `${prov.id}::${def.id}`;
  eco = {
    ...eco,
    regionalMarkets: {
      ...eco.regionalMarkets,
      [prov.id]: nextMarket,
    },
    auctionState: {
      ...eco.auctionState,
      dailyTradeDay: save.day,
      dailyTradeVolume:
        (eco.auctionState.dailyTradeDay === save.day ? eco.auctionState.dailyTradeVolume : 0) + totalCost,
      recentPairTrades: {
        ...eco.auctionState.recentPairTrades,
        [pairKey]: { lastAction: 'BUY', day: save.day, count: 1 },
      },
    },
  };

  eco = addCommerceExp(eco, qty * 10, Math.min(3, qty));
  eco = appendTradeRecord(eco, {
    id: `tr_buy_${save.day}_${Date.now().toString(36)}`,
    kind: 'BUY_MARKET',
    itemId: def.id,
    quantity: qty,
    regionId: prov.id,
    unitPrice: quote.unitBuyPrice,
    totalGold: totalCost,
    feeGold: quote.transportFeeUnit * qty,
    taxGold: Math.round(totalCost * (quote.taxRatePct / 100)),
    day: save.day,
    counterparty: `${prov.name} 상회`,
  });

  const baseSave: GameSaveState = {
    ...save,
    gold: save.gold - totalCost,
    itemEconomy: eco,
  };

  // 원산지 경로가 BATTLE_DROP / CRAFTED / CHISO_EXCLUSIVE더라도 지역 시장 재고로 유통된 물품은 TRADE_PURCHASE 또는 AUCTION_PURCHASE
  const acqPath = def.allowedPaths.includes('TRADE_PURCHASE')
    ? 'TRADE_PURCHASE'
    : def.allowedPaths.includes('AUCTION_PURCHASE')
    ? 'AUCTION_PURCHASE'
    : def.primaryPath;

  const granted = grantCatalogItemToSave(baseSave, ensureItemEconomy, {
    itemId: def.id,
    quantity: qty,
    origin: {
      acquisitionPath: acqPath,
      sourceLabel: `${prov.name} 시장 매입`,
      regionId: prov.id,
      acquiredDay: save.day,
    },
  });

  if (!granted.granted) {
    return { ok: false, save, message: granted.reason ?? '매입 처리 중 오류가 발생했습니다.' };
  }

  return {
    ok: true,
    save: granted.save,
    message: `[${prov.name}]에서 [${def.name}] ×${qty} 매입 (-${totalCost.toLocaleString()} 은화)`,
  };
}

export function sellToRegionalMarket(
  save: GameSaveState,
  params: { provinceId: string; itemId: string; quantity: number }
): EconomyActionResult {
  const qty = Math.floor(params.quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { ok: false, save, message: '판매 수량은 1개 이상이어야 합니다.' };
  }

  const def = getCatalogItem(params.itemId);
  const prov = PROVINCE_DEFS.find((p) => p.id === params.provinceId);
  if (!def || !prov) {
    return { ok: false, save, message: '유효하지 않은 지역 또는 상품입니다.' };
  }
  if (!def.sellable) {
    return { ok: false, save, message: `[${def.name}]은(는) 상점에 매각할 수 없는 귀속 유물입니다.` };
  }

  let eco = ensureItemEconomy(save);
  const owned = eco.bag[def.id] ?? 0;
  if (owned < qty) {
    return {
      ok: false,
      save,
      message: `[${def.name}] 보유 수량이 부족합니다. (보유: ${owned}개)`,
    };
  }

  const quote = getRegionalItemPriceQuote(save, { itemId: def.id, provinceId: prov.id });
  if (!quote) return { ok: false, save, message: '매각 시세를 계산할 수 없습니다.' };

  // 동일 지역 당일 매수 후 즉시 되팔기 방지 페널티(무한 반복 차익 방지)
  const pairKey = `${prov.id}::${def.id}`;
  const recentPair = eco.auctionState.recentPairTrades[pairKey];
  const sameRegionFlipPenalty =
    recentPair && recentPair.lastAction === 'BUY' && recentPair.day === save.day ? 0.85 : 1.0;

  const afterConsume = consumeBagItem(eco, def.id, qty);
  if (!afterConsume) {
    return { ok: false, save, message: '보유 수량이 부족합니다.' };
  }
  eco = afterConsume;

  const unitEarned = Math.max(10, Math.round(quote.unitSellPrice * sameRegionFlipPenalty));
  const totalEarned = unitEarned * qty;
  const market = eco.regionalMarkets[prov.id];
  const nextMarket: RegionalMarketState = {
    ...market,
    stock: {
      ...market.stock,
      [def.id]: Math.min(40, (market.stock[def.id] ?? 0) + qty),
    },
    supplyLevel: {
      ...market.supplyLevel,
      [def.id]: Math.min(1.65, Number(((market.supplyLevel[def.id] ?? 1) + qty * 0.04).toFixed(2))),
    },
    demandLevel: {
      ...market.demandLevel,
      [def.id]: Math.max(0.68, Number(((market.demandLevel[def.id] ?? 1) - qty * 0.03).toFixed(2))),
    },
  };

  eco = {
    ...eco,
    regionalMarkets: {
      ...eco.regionalMarkets,
      [prov.id]: nextMarket,
    },
    auctionState: {
      ...eco.auctionState,
      dailyTradeDay: save.day,
      dailyTradeVolume:
        (eco.auctionState.dailyTradeDay === save.day ? eco.auctionState.dailyTradeVolume : 0) + totalEarned,
      recentPairTrades: {
        ...eco.auctionState.recentPairTrades,
        [pairKey]: { lastAction: 'SELL', day: save.day, count: 1 },
      },
    },
  };

  const expReward = sameRegionFlipPenalty < 1 ? 0 : qty * 12;
  eco = addCommerceExp(eco, expReward, sameRegionFlipPenalty < 1 ? 0 : Math.min(4, qty));
  eco = appendTradeRecord(eco, {
    id: `tr_sell_${save.day}_${Date.now().toString(36)}`,
    kind: 'SELL_MARKET',
    itemId: def.id,
    quantity: qty,
    regionId: prov.id,
    unitPrice: unitEarned,
    totalGold: totalEarned,
    feeGold: quote.transportFeeUnit * qty,
    taxGold: Math.round(totalEarned * (quote.taxRatePct / 100)),
    day: save.day,
    counterparty: `${prov.name} 상회`,
  });

  return {
    ok: true,
    save: {
      ...save,
      gold: save.gold + totalEarned,
      itemEconomy: eco,
    },
    message:
      sameRegionFlipPenalty < 1
        ? `[${prov.name}] 당일 재매각 패널티가 적용되어 [${def.name}] ×${qty} 판매 (+${totalEarned.toLocaleString()} 은화)`
        : `[${prov.name}] 시장에 [${def.name}] ×${qty} 판매 (+${totalEarned.toLocaleString()} 은화)`,
  };
}

// =========================================================================
// 3. 경매장 · 입찰 · 즉시구매 · 취소 · 일일 정산
// =========================================================================

export function listItemOnAuction(
  save: GameSaveState,
  params: {
    itemId: string;
    quantity: number;
    startingBid: number;
    buyoutPrice: number;
    durationDays?: number;
    regionId?: string;
  }
): EconomyActionResult {
  const qty = Math.floor(params.quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { ok: false, save, message: '등록 수량은 1개 이상이어야 합니다.' };
  }

  const def = getCatalogItem(params.itemId);
  if (!def) return { ok: false, save, message: '존재하지 않는 상품입니다.' };
  if (!def.auctionable) {
    return {
      ok: false,
      save,
      message: `[${def.name}]은(는) 경매 등록이 불가한 고유/귀속 품목입니다.`,
    };
  }

  let eco = ensureItemEconomy(save);
  const owned = eco.bag[def.id] ?? 0;
  if (owned < qty) {
    return { ok: false, save, message: `보유 수량이 부족합니다. (보유: ${owned}개)` };
  }

  const minFloor = Math.max(20, Math.round(def.basePrice * qty * 0.5));
  const maxCeil = Math.round(def.basePrice * qty * 4.5);
  const startBid = Math.max(minFloor, Math.min(maxCeil, Math.round(params.startingBid)));
  const buyout = Math.max(startBid + 20, Math.min(maxCeil * 1.5, Math.round(params.buyoutPrice)));
  const deposit = Math.max(10, Math.round(startBid * 0.04));

  if (save.gold < deposit) {
    return { ok: false, save, message: `경매 등록 보증금(${deposit} 은화)이 부족합니다.` };
  }

  const afterConsume = consumeBagItem(eco, def.id, qty);
  if (!afterConsume) return { ok: false, save, message: '보유 수량이 부족합니다.' };
  eco = afterConsume;

  const duration = Math.max(2, Math.min(7, Math.round(params.durationDays ?? 3)));
  const regionId = params.regionId && PROVINCE_DEFS.some((p) => p.id === params.regionId)
    ? params.regionId
    : 'sili';

  const originMeta = eco.latestOrigins[def.id] ?? {
    acquisitionPath: def.primaryPath,
    sourceLabel: def.sourceLabel,
    acquiredDay: save.day,
    lootGrade: def.lootGrade,
  };

  const listing: AuctionListing = {
    id: `auc_pl_${save.day}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    sellerType: 'PLAYER',
    sellerName: '아군 본영 상단',
    itemId: def.id,
    quantity: qty,
    regionId,
    startingBid: startBid,
    currentBid: startBid,
    buyoutPrice: buyout,
    minBidIncrement: Math.max(15, Math.round(startBid * 0.1)),
    highestBidder: null,
    createdDay: save.day,
    expiresDay: save.day + duration,
    status: 'ACTIVE',
    originMeta,
  };

  eco = {
    ...eco,
    auctionState: {
      ...eco.auctionState,
      listings: [listing, ...eco.auctionState.listings].slice(0, MAX_AUCTION_LISTINGS),
    },
  };
  eco = appendTradeRecord(eco, {
    id: `tr_auclist_${save.day}_${Date.now().toString(36)}`,
    kind: 'AUCTION_LIST',
    itemId: def.id,
    quantity: qty,
    regionId,
    unitPrice: Math.round(startBid / qty),
    totalGold: deposit,
    feeGold: deposit,
    taxGold: 0,
    day: save.day,
    counterparty: '천하 경매장',
  });

  return {
    ok: true,
    save: {
      ...save,
      gold: save.gold - deposit,
      itemEconomy: eco,
    },
    message: `[${def.name}] ×${qty} 경매 등록 완료 (시작가 ${startBid.toLocaleString()} / 즉구가 ${buyout.toLocaleString()})`,
  };
}

export function placeAuctionBid(
  save: GameSaveState,
  params: { listingId: string; bidAmount: number }
): EconomyActionResult {
  let eco = ensureItemEconomy(save);
  const listing = eco.auctionState.listings.find((l) => l.id === params.listingId);
  if (!listing || listing.status !== 'ACTIVE') {
    return { ok: false, save, message: '진행 중인 경매 물품이 아닙니다.' };
  }
  if (listing.sellerType === 'PLAYER') {
    return { ok: false, save, message: '본인이 등록한 경매 물품에는 입찰할 수 없습니다.' };
  }
  if (listing.highestBidder === 'PLAYER') {
    return { ok: false, save, message: '이미 최고 입찰자입니다.' };
  }

  const minRequired =
    listing.highestBidder === null
      ? listing.startingBid
      : listing.currentBid + listing.minBidIncrement;
  const bid = Math.round(params.bidAmount);
  if (bid < minRequired) {
    return {
      ok: false,
      save,
      message: `최소 입찰가는 ${minRequired.toLocaleString()} 은화 이상입니다.`,
    };
  }

  if (bid >= listing.buyoutPrice) {
    return buyoutAuctionListing(save, { listingId: listing.id });
  }

  if (save.gold < bid) {
    return { ok: false, save, message: `입찰 예치금(${bid.toLocaleString()} 은화)이 부족합니다.` };
  }

  const nextListings = eco.auctionState.listings.map((l) =>
    l.id === listing.id
      ? {
          ...l,
          currentBid: bid,
          highestBidder: 'PLAYER' as const,
        }
      : l
  );

  eco = {
    ...eco,
    auctionState: {
      ...eco.auctionState,
      listings: nextListings,
    },
  };
  eco = appendTradeRecord(eco, {
    id: `tr_bid_${save.day}_${Date.now().toString(36)}`,
    kind: 'AUCTION_BID',
    itemId: listing.itemId,
    quantity: listing.quantity,
    regionId: listing.regionId,
    unitPrice: Math.round(bid / listing.quantity),
    totalGold: bid,
    feeGold: 0,
    taxGold: 0,
    day: save.day,
    counterparty: listing.sellerName,
  });

  return {
    ok: true,
    save: {
      ...save,
      gold: save.gold - bid,
      itemEconomy: eco,
    },
    message: `[${getCatalogItem(listing.itemId)?.name ?? listing.itemId}] ${bid.toLocaleString()} 은화 입찰 완료 (낙찰 시 수령)`,
  };
}

export function buyoutAuctionListing(
  save: GameSaveState,
  params: { listingId: string }
): EconomyActionResult {
  let eco = ensureItemEconomy(save);
  const listing = eco.auctionState.listings.find((l) => l.id === params.listingId);
  if (!listing || listing.status !== 'ACTIVE') {
    return { ok: false, save, message: '진행 중인 경매 물품이 아닙니다.' };
  }
  if (listing.sellerType === 'PLAYER') {
    return { ok: false, save, message: '본인의 경매 출품작은 직접 구매할 수 없습니다.' };
  }

  const def = getCatalogItem(listing.itemId);
  if (!def) return { ok: false, save, message: '상품 정보를 찾을 수 없습니다.' };

  const roleBonus = getEconomyRoleBonuses(save);
  const feeRate = Math.max(0.02, 0.05 * (1 - roleBonus.feeDiscountPct / 100));
  const buyerFee = Math.round(listing.buyoutPrice * feeRate);
  const totalNeeded = listing.buyoutPrice + buyerFee;

  if (save.gold < totalNeeded) {
    return {
      ok: false,
      save,
      message: `즉시 구매 금액(${totalNeeded.toLocaleString()} 은화, 수수료 포함)이 부족합니다.`,
    };
  }

  const nextListings = eco.auctionState.listings.map((l) =>
    l.id === listing.id
      ? {
          ...l,
          currentBid: listing.buyoutPrice,
          highestBidder: 'PLAYER' as const,
          status: 'SOLD' as const,
        }
      : l
  );

  eco = {
    ...eco,
    auctionState: {
      ...eco.auctionState,
      listings: nextListings,
    },
  };
  eco = addCommerceExp(eco, 18 * listing.quantity, 3);
  eco = appendTradeRecord(eco, {
    id: `tr_buyout_${save.day}_${Date.now().toString(36)}`,
    kind: 'AUCTION_BUYOUT',
    itemId: listing.itemId,
    quantity: listing.quantity,
    regionId: listing.regionId,
    unitPrice: Math.round(listing.buyoutPrice / listing.quantity),
    totalGold: totalNeeded,
    feeGold: buyerFee,
    taxGold: 0,
    day: save.day,
    counterparty: listing.sellerName,
  });

  const baseSave: GameSaveState = {
    ...save,
    gold: save.gold - totalNeeded,
    itemEconomy: eco,
  };

  const granted = grantCatalogItemToSave(baseSave, ensureItemEconomy, {
    itemId: listing.itemId,
    quantity: listing.quantity,
    origin: {
      ...listing.originMeta,
      acquisitionPath: def.allowedPaths.includes('AUCTION_PURCHASE')
        ? 'AUCTION_PURCHASE'
        : def.primaryPath,
      sourceLabel: `경매장 즉시구매 (${listing.sellerName})`,
      acquiredDay: save.day,
    },
  });

  if (!granted.granted) {
    return { ok: false, save, message: granted.reason ?? '경매 물품 수령에 실패했습니다.' };
  }

  return {
    ok: true,
    save: granted.save,
    message: `[${def.name}] ×${listing.quantity} 즉시 낙찰 완료 (-${totalNeeded.toLocaleString()} 은화)`,
  };
}

export function cancelAuctionListing(
  save: GameSaveState,
  params: { listingId: string }
): EconomyActionResult {
  let eco = ensureItemEconomy(save);
  const listing = eco.auctionState.listings.find((l) => l.id === params.listingId);
  if (!listing || listing.status !== 'ACTIVE') {
    return { ok: false, save, message: '취소할 수 있는 진행 중 경매가 아닙니다.' };
  }
  if (listing.sellerType !== 'PLAYER') {
    return { ok: false, save, message: '타 상인의 경매는 취소할 수 없습니다.' };
  }
  if (listing.highestBidder !== null) {
    return { ok: false, save, message: '이미 입찰자가 존재하는 경매는 취소할 수 없습니다.' };
  }

  eco = addBagItem(eco, listing.itemId, listing.quantity, listing.originMeta);
  eco = {
    ...eco,
    auctionState: {
      ...eco.auctionState,
      listings: eco.auctionState.listings.map((l) =>
        l.id === listing.id ? { ...l, status: 'CANCELLED' as const } : l
      ),
    },
  };
  eco = appendTradeRecord(eco, {
    id: `tr_cancel_${save.day}_${Date.now().toString(36)}`,
    kind: 'AUCTION_CANCEL',
    itemId: listing.itemId,
    quantity: listing.quantity,
    regionId: listing.regionId,
    unitPrice: 0,
    totalGold: 0,
    feeGold: 0,
    taxGold: 0,
    day: save.day,
    counterparty: '천하 경매장',
  });

  return {
    ok: true,
    save: {
      ...save,
      itemEconomy: eco,
    },
    message: `[${getCatalogItem(listing.itemId)?.name ?? listing.itemId}] ×${listing.quantity} 경매 취소 및 물품 반환 완료`,
  };
}

// =========================================================================
// 4. 일일 턴 통합 정산 (시장 재입고 · 경매 낙찰/만료 · 연회 만료)
// =========================================================================

export function advanceItemEconomyOnDay(
  save: GameSaveState,
  nextDay: number,
  rng: () => number = Math.random
): { nextSave: GameSaveState; notices: string[] } {
  let eco = ensureItemEconomy(save);
  const notices: string[] = [];
  const roleBonus = getEconomyRoleBonuses(save);

  // 1) 일일 한도/버프 초기화
  const nextBanquetMorale = nextDay > eco.banquetBuffUntilDay ? 0 : eco.banquetMoraleBonus;
  eco = {
    ...eco,
    chisoDailyPurchased: {},
    chisoResetDay: nextDay,
    banquetMoraleBonus: nextBanquetMorale,
    craftingState: {
      ...eco.craftingState,
      dailyCraftCount: 0,
      dailyCraftDay: nextDay,
    },
  };

  // 2) 지역 시장 재고 보충 및 수요/공급 자연 회복
  const nextMarkets: Record<string, RegionalMarketState> = {};
  const controlledSet = new Set(save.conqueredProvinceIds ?? []);
  const rebelSet = new Set(save.rebelliousProvinceIds ?? []);
  const extStates = save.provinceStates ?? {};

  for (const prov of PROVINCE_DEFS) {
    const prevM = eco.regionalMarkets[prov.id];
    const pState = extStates[prov.id];
    const isControlled = controlledSet.has(prov.id);
    const isRebel = rebelSet.has(prov.id);
    const comLv = pState?.commerceLv ?? 1;
    const agrLv = pState?.agricultureLv ?? 1;

    const nextStock: Record<string, number> = { ...(prevM?.stock ?? {}) };
    const nextDemand: Record<string, number> = { ...(prevM?.demandLevel ?? {}) };
    const nextSupply: Record<string, number> = { ...(prevM?.supplyLevel ?? {}) };

    for (const item of ITEM_CATALOG_LIST) {
      if (!item.tradable) continue;
      const curD = nextDemand[item.id] ?? 1.0;
      const curS = nextSupply[item.id] ?? 1.0;
      // 평균 회귀 + 미세 변동
      const drift = (rng() - 0.5) * 0.08;
      nextDemand[item.id] = Math.max(0.72, Math.min(1.58, Number((curD + (1.05 - curD) * 0.15 + drift).toFixed(2))));
      nextSupply[item.id] = Math.max(0.7, Math.min(1.55, Number((curS + (1.0 - curS) * 0.15 - drift * 0.6).toFixed(2))));

      if (item.primaryPath === 'TRADE_PURCHASE' && item.obtainableRegions.includes(prov.id)) {
        const cap = (isControlled ? 10 : 7) + comLv * 2 + agrLv;
        const regen = isRebel ? 1 : (isControlled ? 3 : 2) + Math.floor(comLv / 2);
        nextStock[item.id] = Math.min(cap, (nextStock[item.id] ?? 0) + regen);
      } else if (item.primaryPath === 'CRAFTED' && item.rarity === 'COMMON') {
        nextStock[item.id] = Math.min(5, (nextStock[item.id] ?? 0) + 1);
      }
    }

    nextMarkets[prov.id] = {
      provinceId: prov.id,
      stock: nextStock,
      demandLevel: nextDemand,
      supplyLevel: nextSupply,
      warDamagePct: isRebel ? Math.min(40, (prevM?.warDamagePct ?? 0) + 6) : Math.max(0, (prevM?.warDamagePct ?? 0) - 4),
      lastRestockDay: nextDay,
    };
  }
  eco = { ...eco, regionalMarkets: nextMarkets };

  // 3) 경매장 진행 & 만료 정산
  let goldDelta = 0;
  let updatedSave: GameSaveState = { ...save, itemEconomy: eco };
  const remainingListings: AuctionListing[] = [];

  for (const l of eco.auctionState.listings) {
    if (l.status !== 'ACTIVE') continue;
    const def = ITEM_CATALOG_BY_ID[l.itemId];
    if (!def) continue;

    // NPC 입찰 시뮬레이션 (플레이어 등록 물품 중 미입찰 상태이고 가격이 적정할 때)
    let working = l;
    if (
      working.sellerType === 'PLAYER' &&
      working.highestBidder === null &&
      working.startingBid <= def.basePrice * working.quantity * 1.65 &&
      rng() < 0.45 + eco.auctionState.merchantReputation / 2500
    ) {
      working = {
        ...working,
        currentBid: Math.min(working.buyoutPrice, working.startingBid + working.minBidIncrement),
        highestBidder: 'NPC_RIVAL',
      };
    }

    if (nextDay >= working.expiresDay) {
      if (working.sellerType === 'PLAYER') {
        if (working.highestBidder) {
          const feeRate = Math.max(0.03, 0.08 * (1 - roleBonus.feeDiscountPct / 100));
          const sellerFee = Math.round(working.currentBid * feeRate);
          const payout = Math.max(1, working.currentBid - sellerFee);
          goldDelta += payout;
          eco = addCommerceExp(eco, 16 * working.quantity, 4);
          eco = appendTradeRecord(eco, {
            id: `tr_aucwin_${nextDay}_${working.id.slice(-6)}`,
            kind: 'AUCTION_WIN',
            itemId: working.itemId,
            quantity: working.quantity,
            regionId: working.regionId,
            unitPrice: Math.round(payout / working.quantity),
            totalGold: payout,
            feeGold: sellerFee,
            taxGold: 0,
            day: nextDay,
            counterparty: '천하 경매 낙찰자',
          });
          notices.push(`[경매 낙찰] ${def.name} ×${working.quantity} 낙찰 (+${payout.toLocaleString()} 은화)`);
        } else {
          // 유찰 시 물품 안전 반환
          eco = addBagItem(eco, working.itemId, working.quantity, working.originMeta);
          notices.push(`[경매 유찰] ${def.name} ×${working.quantity}이(가) 창고로 반환되었습니다.`);
        }
      } else if (working.sellerType === 'NPC_MERCHANT' && working.highestBidder === 'PLAYER') {
        updatedSave = { ...updatedSave, gold: updatedSave.gold + goldDelta, itemEconomy: eco };
        goldDelta = 0;
        const granted = grantCatalogItemToSave(updatedSave, ensureItemEconomy, {
          itemId: working.itemId,
          quantity: working.quantity,
          origin: {
            ...working.originMeta,
            acquisitionPath: def.allowedPaths.includes('AUCTION_PURCHASE')
              ? 'AUCTION_PURCHASE'
              : def.primaryPath,
            sourceLabel: `경매장 낙찰 (${working.sellerName})`,
            acquiredDay: nextDay,
          },
        });
        if (granted.granted) {
          updatedSave = granted.save;
          eco = ensureItemEconomy(updatedSave);
          eco = addCommerceExp(eco, 16 * working.quantity, 3);
          notices.push(`[경매 낙찰 수령] ${def.name} ×${working.quantity}`);
        }
      }
      continue;
    }

    remainingListings.push(working);
  }

  // NPC 경매 물품 자동 보충 (항상 6건 안팎 유지)
  const npcPool = ITEM_CATALOG_LIST.filter(
    (it) => it.auctionable && (it.primaryPath === 'TRADE_PURCHASE' || it.primaryPath === 'CRAFTED' || it.primaryPath === 'BATTLE_DROP')
  );
  let npcIdx = 0;
  while (remainingListings.filter((l) => l.sellerType === 'NPC_MERCHANT').length < 6 && npcPool.length > 0 && npcIdx < 12) {
    const picked = npcPool[Math.floor(rng() * npcPool.length)];
    npcIdx += 1;
    if (remainingListings.some((l) => l.itemId === picked.id && l.sellerType === 'NPC_MERCHANT')) continue;
    const qty = picked.rarity === 'COMMON' ? 2 : 1;
    const prov = PROVINCE_DEFS[Math.floor(rng() * PROVINCE_DEFS.length)];
    const startBid = Math.max(40, Math.round(picked.basePrice * qty * (0.85 + rng() * 0.2)));
    const buyout = Math.max(startBid + 40, Math.round(picked.basePrice * qty * 1.5));
    remainingListings.push({
      id: `auc_npc_${nextDay}_${npcIdx}_${picked.id}`,
      sellerType: 'NPC_MERCHANT',
      sellerName: `${prov.name} 순회상단`,
      itemId: picked.id,
      quantity: qty,
      regionId: prov.id,
      startingBid: startBid,
      currentBid: startBid,
      buyoutPrice: buyout,
      minBidIncrement: Math.max(15, Math.round(startBid * 0.1)),
      highestBidder: null,
      createdDay: nextDay,
      expiresDay: nextDay + 3 + Math.floor(rng() * 3),
      status: 'ACTIVE',
      originMeta: {
        acquisitionPath: 'AUCTION_PURCHASE',
        sourceLabel: `${prov.name} 순회상단 경매 출품`,
        regionId: prov.id,
        acquiredDay: nextDay,
        lootGrade: picked.lootGrade,
      },
    });
  }

  eco = {
    ...eco,
    auctionState: {
      ...eco.auctionState,
      listings: remainingListings.slice(0, MAX_AUCTION_LISTINGS),
    },
  };

  return {
    nextSave: {
      ...updatedSave,
      gold: Math.max(0, updatedSave.gold + goldDelta),
      itemEconomy: eco,
    },
    notices,
  };
}
