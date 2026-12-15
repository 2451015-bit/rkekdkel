import { BuildingId, CoreStats, ElementType, ItemSlot, Rarity } from '../../types/game';

export type AcquisitionPath =
  | 'BATTLE_DROP'
  | 'CHISO_EXCLUSIVE'
  | 'CRAFTED'
  | 'AUCTION_PURCHASE'
  | 'TRADE_PURCHASE'
  | 'QUEST_REWARD'
  | 'EXISTING_SYSTEM';

export type CatalogItemCategory =
  | 'WEAPON'
  | 'ARMOR'
  | 'BATTLE_LOOT'
  | 'INGREDIENT'
  | 'FOOD'
  | 'LIQUOR'
  | 'CLOTHING'
  | 'FURNITURE'
  | 'HOUSEHOLD'
  | 'CRAFT_ART'
  | 'SPECIALTY'
  | 'MATERIAL'
  | 'MILITARY_SUPPLY'
  | 'TRADE_GOOD'
  | 'RARE_RELIC';

export type CatalogSubCategory =
  | 'MELEE_WEAPON'
  | 'RANGED_WEAPON'
  | 'STRATAGEM_WEAPON'
  | 'BODY_ARMOR'
  | 'MOUNT_GEAR'
  | 'SIEGE_TOOL'
  | 'TACTICAL_TOOL'
  | 'ENEMY_TROPHY'
  | 'SCENARIO_TREASURE'
  | 'REGION_RELIC'
  | 'RARE_MAT'
  | 'GRAIN_DISH'
  | 'MEAT_FISH'
  | 'MEDICINAL_FOOD'
  | 'BANQUET_FOOD'
  | 'CASUAL_CLOTH'
  | 'COMBAT_CLOTH'
  | 'CEREMONIAL_CLOTH'
  | 'HERO_ATTIRE'
  | 'BED_TABLE'
  | 'DISPLAY_DECOR'
  | 'FINE_LIQUOR'
  | 'MEDICINAL_LIQUOR'
  | 'CERAMIC_JADE'
  | 'INCENSE_SILK'
  | 'WOOD_METAL_ART'
  | 'REPAIR_SUPPLY'
  | 'GOV_PERMIT'
  | 'LOCAL_GOODS'
  | 'EXISTING_EQUIP';

export type LootGradeTier = 'NORMAL' | 'ADVANCED' | 'RARE' | 'HEROIC' | 'LEGENDARY' | 'UNIQUE';

export type CraftFieldId =
  | 'FOOD'
  | 'CLOTHING'
  | 'HOUSING'
  | 'LIQUOR'
  | 'CRAFTING'
  | 'MILITARY';

export interface CatalogItemUseEffect {
  kind:
    | 'HERO_HEAL_MORALE'
    | 'HERO_AFFECTION_GIFT'
    | 'HERO_EXP_TRAINING'
    | 'EQUIP_CLOTHING'
    | 'EQUIP_FURNISHING'
    | 'ARMY_SUPPLY'
    | 'HOUSEHOLD_BANQUET'
    | 'DIPLOMACY_TRIBUTE'
    | 'RELIC_APPRAISAL'
    | 'PASSIVE_MATERIAL';
  moraleDelta?: number;
  loyaltyDelta?: number;
  affectionDelta?: number;
  expDelta?: number;
  foodRestore?: number;
  troopSupplyDelta?: number;
  atkPctBuff?: number;
  defPctBuff?: number;
  magPctBuff?: number;
  hpPctBuff?: number;
  goldValue?: number;
  fameDelta?: number;
  summary: string;
}

export interface CatalogItemDef {
  id: string;
  name: string;
  description: string;
  category: CatalogItemCategory;
  subCategory: CatalogSubCategory;
  rarity: Rarity;
  lootGrade?: LootGradeTier;
  imageUrl: string;
  basePrice: number;
  transportWeight: number;
  obtainableRegions: string[]; // 'ALL' or real province IDs from PROVINCE_DEFS
  primaryPath: AcquisitionPath;
  allowedPaths: AcquisitionPath[];
  craftMaterials?: Record<string, number>;
  requiredCraftSkill?: number;
  useEffect?: CatalogItemUseEffect;
  equippable?: boolean;
  legacyEquipSlot?: ItemSlot;
  tradable: boolean;
  sellable: boolean;
  auctionable: boolean;
  regionalDemandWeight: Record<string, number>; // provinceId -> multiplier (e.g. 1.35)
  regionalSupplyWeight: Record<string, number>; // provinceId -> multiplier
  rarityScore: number; // 1..100
  uniqueEffectText?: string;
  sourceLabel: string;
  // Optional linkage for Chiso exclusive items
  chisoBuildingId?: BuildingId;
  chisoUnlockLevel?: number;
  chisoDailyLimit?: number;
  // Optional linkage for Scenario / Boss drops
  exclusiveScenarioCategories?: string[];
  exclusiveEnemyIds?: string[];
  statBonuses?: Partial<CoreStats>;
  elementAffinity?: ElementType;
}

export interface ItemOriginMeta {
  acquisitionPath: AcquisitionPath;
  sourceLabel: string;
  regionId?: string;
  battlefieldTitle?: string;
  scenarioCategory?: string;
  defeatedEnemyId?: string;
  defeatedEnemyName?: string;
  acquiredDay: number;
  lootGrade?: LootGradeTier;
  battleRunId?: string;
  crafterHeroId?: string;
  crafterName?: string;
  lastTradedDay?: number;
  tradeCount?: number;
}

export interface ItemAcquisitionRecord {
  id: string;
  itemId: string;
  quantity: number;
  origin: ItemOriginMeta;
}

export interface CraftingRecipeDef {
  id: string;
  field: CraftFieldId;
  name: string;
  description: string;
  outputItemId: string;
  outputQuantity: number;
  materials: Record<string, number>; // catalog itemId or resource key ('res_food','res_wood','res_iron','res_stone','res_herbs')
  goldCost: number;
  requiredSkillLevel: number;
  requiredBuildingId?: BuildingId;
  requiredBuildingLevel?: number;
  baseCraftMinutes: number;
  craftExpReward: number;
  specialtyProvinceIds?: string[];
}

export interface ProductionRecord {
  id: string;
  recipeId: string;
  outputItemId: string;
  quantity: number;
  quality: 'STANDARD' | 'FINE' | 'MASTERWORK';
  crafterHeroId: string | null;
  day: number;
  goldCost: number;
  expGained: number;
}

export type TradeActionKind =
  | 'BUY_MARKET'
  | 'SELL_MARKET'
  | 'AUCTION_LIST'
  | 'AUCTION_BID'
  | 'AUCTION_BUYOUT'
  | 'AUCTION_WIN'
  | 'AUCTION_CANCEL'
  | 'CHISO_BUY'
  | 'TRANSPORT';

export interface TradeRecord {
  id: string;
  kind: TradeActionKind;
  itemId: string;
  quantity: number;
  regionId: string;
  unitPrice: number;
  totalGold: number;
  feeGold: number;
  taxGold: number;
  day: number;
  counterparty: string;
}

export interface RegionalMarketState {
  provinceId: string;
  stock: Record<string, number>;
  demandLevel: Record<string, number>; // 0.65 .. 1.65
  supplyLevel: Record<string, number>; // 0.65 .. 1.65
  warDamagePct: number; // 0 .. 45
  lastRestockDay: number;
}

export interface AuctionListing {
  id: string;
  sellerType: 'PLAYER' | 'NPC_MERCHANT';
  sellerName: string;
  itemId: string;
  quantity: number;
  regionId: string;
  startingBid: number;
  currentBid: number;
  buyoutPrice: number;
  minBidIncrement: number;
  highestBidder: 'PLAYER' | 'NPC_RIVAL' | null;
  createdDay: number;
  expiresDay: number;
  status: 'ACTIVE' | 'SOLD' | 'EXPIRED' | 'CANCELLED';
  originMeta: ItemOriginMeta;
}

export interface ItemCraftingState {
  masteryLevel: number;
  masteryExp: number;
  dailyCraftCount: number;
  dailyCraftDay: number;
  totalCraftedCount: number;
  unlockedRecipeIds: string[];
}

export interface ItemAuctionAndCommerceState {
  listings: AuctionListing[];
  merchantReputation: number;
  commerceExp: number;
  commerceLevel: number;
  dailyTradeVolume: number;
  dailyTradeDay: number;
  recentPairTrades: Record<string, { lastAction: 'BUY' | 'SELL'; day: number; count: number }>;
}

export interface ItemEconomySaveState {
  bag: Record<string, number>;
  latestOrigins: Record<string, ItemOriginMeta>;
  claimedBattleRunIds: string[];
  claimedUniqueBattleDrops: string[];
  acquisitionHistory: ItemAcquisitionRecord[];
  productionHistory: ProductionRecord[];
  tradeHistory: TradeRecord[];
  craftingState: ItemCraftingState;
  regionalMarkets: Record<string, RegionalMarketState>;
  auctionState: ItemAuctionAndCommerceState;
  chisoDailyPurchased: Record<string, number>;
  chisoResetDay: number;
  banquetBuffUntilDay: number;
  banquetMoraleBonus: number;
  residenceFurnishingIds: string[];
}

export interface BattleLootDropEntry {
  itemId: string;
  quantity: number;
  lootGrade: LootGradeTier;
  origin: ItemOriginMeta;
}
