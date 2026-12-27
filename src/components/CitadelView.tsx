import React, { Suspense, useEffect, useMemo, useState } from 'react';
import {
  Pickaxe,
  Mountain,
  Hammer,
  BookOpen,
  Castle,
  ArrowUpRight,
  PackageCheck,
  Clock,
  SunMedium,
  ScrollText,
  Flame,
  Swords,
  Sparkles,
  Crown,
  Shield,
  Coins,
  Medal,
  CheckCircle2,
  Briefcase,
  Users,
  Compass,
  MapPin,
  User,
  UserCheck,
  Wheat,
  Church,
  Wind,
  Link2,
  Eye,
  Settings,
  Store,
  Trophy,
  Package,
  Bell,
  Layers,
  Landmark,
  Utensils,
  Scale,
  Wand2,
  Flag,
  Gift,
  Coins as CoinsIcon,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Target,
  Zap,
  HeartPulse,
  LayoutGrid,
  Gem,
  Search,
} from 'lucide-react';
import { CaravanRivalryPreviewPanel } from './citadel/CaravanRivalryPreviewPanel';
import { StableFeedStoragePanel } from './citadel/StableFeedStoragePanel';
import { ChisoIndustryPanel, type ChisoMaterialActionType } from './citadel/ChisoIndustryPanel';
import { CitadelCastlePanel } from './citadel/CitadelCastlePanel';
import { CitadelHomesteadPanel } from './citadel/CitadelHomesteadPanel';
const LazyCitadelRegionalD2Chart = React.lazy(() =>
  import('./citadel/CitadelRegionalD2Chart').then((m) => ({ default: m.CitadelRegionalD2Chart }))
);
import { getThreeKingdomsSeason } from '../utils/rpgPolish2026';
import { evaluatePlacedFurnitureBonuses } from '../systems/domestic/chisoIndustrySystem';
import {
  BACKDROP_BANQUET_HALL,
  BACKDROP_BARRACKS_ARMORY,
  BACKDROP_CITADEL,
  BACKDROP_IMPERIAL_SCROLL,
  BACKDROP_TRAINING_COURTYARD,
  CASTLE_BUILDINGS,
  CITADEL_ADJACENCY_LINKS,
  CITADEL_AFFAIRS,
  CITADEL_BUILDING_GOVERNANCE,
  CITADEL_COUNCIL_ORDERS,
  CITADEL_EDICTS,
  CITADEL_POLICIES,
  CITADEL_RPG_INCIDENTS,
  CITADEL_WORKSHOP_MATERIALS,
  CITADEL_WORKSHOP_RECIPES,
  CITADEL_SPECIAL_FORMATIONS,
  DEFAULT_HERO_PORTRAIT,
  EXPEDITION_RATION_MODES,
  FORMATIONS,
  FORMATION_WEAPON_DEFS,
  GEUK_GRADE_UNLOCK_FRAGMENTS,
  GEUK_GRADE_UNLOCK_GOLD,
  GEUKSAL_WEAPON_FRAGMENT_COST,
  GEUKSAL_WEAPON_GOLD_COST,
  HERO_TEMPLATES,
  HORSE_COMBAT_SKILLS,
  HORSE_TACK_DEFS,
  ITEM_TEMPLATES,
  MASTER_TREASURE_MATERIALS,
  MASTER_TREASURE_PREVIEWS,
  MASTER_TREASURE_SLOT_DEFS,
  MERCHANT_TRADE_OFFERS,
  MILITARY_BOOK_DROPS,
  ORB_CITADEL_CRAFT_COST,
  ORB_DEFS,
  ORB_GRADES,
  SKILLS,
  SUPPLY_ART,
  TAEHAK_CURRICULA,
  WEAPON_CRAFT_MATERIAL_IDS,
  WEAPON_CRAFT_MATERIALS,
} from '../data/gameData';
import {
  RPG_TRAIT_DEFS,
  getArmyRpgTraitTotals,
  getRpgTraitUpgradeCost,
  getTrainingArmySystemGlobalUnlockCost,
} from '../data/trainingOverhaulData';
import { FAMILY_LINEAGES } from '../data/familyUnionData';
import {
  BuildingId,
  CitadelAffairId,
  CitadelChronicleEntry,
  CitadelCivicActionId,
  CitadelCouncilOrderId,
  CitadelDiplomacyActionId,
  CitadelDispatchMissionId,
  CitadelDispatchSlot,
  CitadelEdictId,
  CitadelPolicyId,
  CitadelReadinessStanceId,
  CitadelStratagemOpId,
  CitadelWorkshopMaterialId,
  CommandSealState,
  CoreStats,
  ExpeditionRationMode,
  FamilyChronicleState,
  FormationGradeTier,
  FormationId,
  FormationWeaponId,
  GameSaveState,
  HeroInstance,
  HeroJobId,
  HorseInstance,
  HorseItemBag,
  HorseItemType,
  InventoryItem,
  ItemSlot,
  ItemTemplate,
  MasterTreasureInstance,
  MasterTreasureMaterialId,
  MasterTreasureSlotId,
  MilitaryBookGrade,
  MissionDef,
  NationalDailyLedger,
  NationalMilitaryState,
  NationalPolicyId,
  NationalTaxRateTier,
  OrbBag,
  OrbGrade,
  ProvinceControlState,
  Rarity,
  RpgTraitId,
  SkillBookGrade,
  SpecialRegimentState,
  StrategicFlagState,
  TaehakCurriculumId,
  ThreeExcellenciesState,
  ThreeExcellencySeatId,
  TrainingGlobalUnlocks,
  WarArtState,
  WarChronicleEntry,
  WeaponCraftMaterialId,
} from '../types/game';
import { computeNationalOverview } from '../systems/simulation/dailyTurnSystem';
import type { EconomySubTab } from './CitadelEconomyPanel';

const CitadelGovernancePanel = React.lazy(() =>
  import('./CitadelGovernancePanel').then((m) => ({ default: m.CitadelGovernancePanel }))
);
const CitadelEconomyPanel = React.lazy(() =>
  import('./CitadelEconomyPanel').then((m) => ({ default: m.CitadelEconomyPanel }))
);
const CitadelCraftPanel = React.lazy(() =>
  import('./CitadelCraftPanel').then((m) => ({ default: m.CitadelCraftPanel }))
);
import { CraftFieldId } from '../systems/items/itemTypes';
import { formatRewardBundleLabel } from '../data/progressionData';
import {
  CITADEL_DIPLOMACY_ACTIONS,
  CITADEL_MILESTONES,
  CITADEL_READINESS_STANCES,
  CITADEL_STRATAGEM_OPS,
  STRATEGY_TECH_DEFS,
  buildCitadelDefenseMission,
} from '../data/strategyExpansionData';
import {
  CITADEL_DISPATCH_DEFS,
  computeCitadelMilestoneProgress,
  getCitadelDispatchRewards,
  getImperialRank,
  getTotalDailyTribute,
} from '../utils/progressionLogic';
import {
  CITADEL_SPECIAL_FORMATION_CRITERIA,
  GEUKSAL_CONVERSION_REQUIREMENTS,
  HORSE_AFFINITY_REWARD_TIERS,
  HORSE_EVOLUTION_SKILLS,
  HORSE_GRADE_META,
  HORSE_SKILL_MAP,
  HORSE_SKILLS,
  HORSE_TIER_META,
  MAX_CITADEL_MASTER_FORGE_INVESTMENT,
  MAX_FORMATION_LEVEL,
  MAX_HOOF_LEVEL,
  MAX_HORSE_LEVEL,
  MAX_MASTER_TREASURE_ENHANCE,
  MAX_SAMGONG_RANK,
  THREE_EXCELLENCY_DEFS,
  canCraftWorkshopRecipe,
  computeCitadelStratagemOpBonus,
  computeMasterTreasureForgeStats,
  evaluateCitadelMasterForge,
  evaluateCitadelSpecialFormationUnlock,
  evaluateGeuksalWorkshopPrerequisites,
  evaluateThreeExcellencies,
  getArmyFormationWeaponBonuses,
  getBuildingOfficerSynergy,
  getBuildingUpgradeCost,
  getCastleGlobalBuffs,
  getCitadelAffairYields,
  getCitadelCastleRank,
  getCitadelGovernanceMetrics,
  getCitadelOrbDropWeights,
  getCitadelReadinessStanceDef,
  getCitadelTotalLevel,
  getCouncilStrategistBonus,
  getDailyWorkshopMaterialYields,
  getFormationUpgradeCost,
  getFormationWeaponUpgradeCost,
  getHeroBaseTrainedStats,
  getHeroHorseBonuses,
  getHeroHorseGrantedSkillIds,
  getHorseEvolutionPreview,
  getHorseRequiredExp,
  getHorseTackUpgradeCost,
  getMasterTreasureCraftCost,
  getMasterTreasureEffectiveStats,
  getMasterTreasureEnhanceCost,
  getMasterTreasureSublimateInfo,
  getMaxStableCapacity,
  getSamgongPromotionCost,
  getUnlockedWorkshopMaterials,
  normalizeOrbBag,
  resolveHeroPortraitUrl,
  resolveHorseTier,
} from '../utils/combatMath';
import { FormationShapeIcon } from './BattleFormationSprite';
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { SmartImg } from './SmartImg';
import { OrbArt } from './OrbArt';
const TreasureDetailModal = React.lazy(() =>
  import('./TreasureModals').then((m) => ({ default: m.TreasureDetailModal }))
);
const TreasureSkillModal = React.lazy(() =>
  import('./TreasureModals').then((m) => ({ default: m.TreasureSkillModal }))
);
import {
  ChisoGijingakModal,
  ChisoMarketModal,
  ChisoNationalRelicModal,
  ChisoSeonoModal,
  ChisoWarehouseModal,
} from './ChisoModals';
import { useDetailInspect } from '../context/DetailInspectContext';

const CRAFT_STAT_LABEL_KO: Record<string, string> = {
  str: '무력',
  int: '지력',
  ldr: '통솔',
  agi: '민첩',
  atk: '공격',
  mag: '책략',
  def: '방어',
  hp: '병력',
  crit: '치명',
  move: '이동',
};

const CRAFT_RARITY_KO: Record<Rarity, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
  MYTHIC: '신화',
};

const CRAFT_MYTHIC_THEME = {
  borderColor: '#EF4444',
  headerBg: 'linear-gradient(180deg, #BD1E1E 0%, #6E0F0F 100%)',
  headerBorder: '#FCA5A5',
  glowShadow: '0 10px 28px rgba(239, 68, 68, 0.45)',
  artFrameBorder: '#FF5E3A',
  cardTint: 'linear-gradient(180deg, #F8E2DD 0%, #ECC6BE 100%)',
  ribbonBg: 'linear-gradient(180deg, #DC2626 0%, #7F1D1D 100%)',
  badgeBg: '#991B1B',
  badgeText: '#FEE2E2',
};

interface CitadelViewProps {
  day: number;
  canAdvanceDay: boolean;
  gold: number;
  wood: number;
  iron: number;
  stone: number;
  promotionSeals?: number;
  masterBooks?: number;
  warlordFactionTokens?: number;
  refinementStones?: number;
  citadelWorkshopMaterials?: Partial<Record<CitadelWorkshopMaterialId, number>>;
  citadelAffairsUsed?: Partial<Record<CitadelAffairId, boolean>>;
  citadelCouncilUsed?: Partial<Record<CitadelCouncilOrderId, boolean>>;
  citadelAssignments?: Partial<Record<BuildingId, string>>;
  citadelCouncilStrategistId?: string;
  citadelPublicOrder?: number;
  citadelPopularSupport?: number;
  citadelChronicle?: CitadelChronicleEntry[];
  citadelPolicy?: CitadelPolicyId;
  buildings: Record<BuildingId, number>;
  heroCount: number;
  roster?: Record<string, HeroInstance>;
  horses?: HorseInstance[];
  horseItems?: HorseItemBag;
  accumulatedSupplyDays: number;
  lastSupplyClaimDate: string | null;
  droppedMilitaryBooks?: Record<MilitaryBookGrade, number>;
  activeCitadelEdicts?: CitadelEdictId[];
  strategyTechLevels?: Record<string, number>;
  conqueredProvinceIds?: string[];
  pendingImperialEventId?: string | null;
  claimedCitadelMilestones?: string[];
  citadelTaxLevyUsedToday?: boolean;
  citadelReliefUsedToday?: boolean;
  citadelDefenseDoneToday?: boolean;
  onUpgradeBuilding: (id: BuildingId) => void;
  onChangeCitadelPolicy?: (policyId: CitadelPolicyId) => void;
  onCollectDailySupply: () => void;
  onAdvanceDay: () => void;
  onPerformCitadelAffair?: (affairId: CitadelAffairId) => string;
  onPerformCitadelCouncilOrder?: (orderId: CitadelCouncilOrderId) => string;
  onAssignCitadelOfficer?: (buildingId: BuildingId, heroId: string | undefined) => void;
  onAssignCouncilStrategist?: (heroId: string | undefined) => void;
  onAutoAssignOfficers?: () => string;
  onPerformCitadelCivicAction?: (actionId: CitadelCivicActionId) => string;
  onClaimCitadelMilestone?: (milestoneId: string) => string;
  onStartCitadelDefense?: (mission: MissionDef) => void;
  onOpenTechModal?: () => void;
  onOpenEventModal?: () => void;
  onOpenUnification?: () => void;
  onExchangeMaterial: (
    kind:
      | 'CRAFT_STONE'
      | 'CRAFT_MANUAL'
      | 'SELL_BUNDLE'
      | 'CRAFT_BOOK_LOW'
      | 'CRAFT_SEALS'
      | 'CRAFT_MASTER_BOOKS'
      | 'CRAFT_WARLORD_TOKEN',
    qty?: number
  ) => void;
  onCraftWorkshopRecipe?: (recipeId: string, qty?: number) => string;
  onSynthesizeMilitaryBook?: (fromGrade: 'LOW' | 'MID' | 'HIGH', qty?: number) => void;
  onToggleCitadelEdict?: (edictId: CitadelEdictId) => void;
  onSummonHorse?: () => void;
  onRecruitOktokki?: () => string;
  onCreateFirstCheonma?: () => string;
  onFeedHorse?: (horseId: string) => void;
  onFeedHorseSnack?: (horseId: string, snackType: 'SEONCHO' | 'CARROT') => string;
  onEvolveHorse?: (horseId: string) => string;
  onClaimHorseAffinityReward?: (horseId: string, tierId: string) => string;
  onUpgradeHorseHoof?: (horseId: string) => void;
  onRetrainHorseSkills?: (horseId: string) => void;
  onAssignHorse?: (horseId: string, heroId: string | undefined) => void;
  orbBag?: OrbBag;
  onProduceOrbs?: (count: number) => { ok: boolean; rolledGrades: OrbGrade[]; reason?: string };
  citadelReadinessStance?: CitadelReadinessStanceId;
  activeCitadelStratagemOp?: CitadelStratagemOpId | null;
  citadelDiplomacyUsedToday?: boolean;
  onChangeCitadelReadinessStance?: (stanceId: CitadelReadinessStanceId) => string;
  onLaunchCitadelStratagemOp?: (opId: CitadelStratagemOpId) => string;
  onPerformCitadelDiplomacy?: (actionId: CitadelDiplomacyActionId) => string;
  citadelDispatches?: CitadelDispatchSlot[];
  onAssignCitadelDispatch?: (missionId: CitadelDispatchMissionId, heroId: string) => string;
  onCancelCitadelDispatch?: (heroId: string) => string;
  initialTab?: CitadelTab;
  tabNonce?: number;
  citadelMasterForgeInvestment?: number;
  masterTreasureMaterials?: Partial<Record<MasterTreasureMaterialId, number>>;
  masterTreasures?: MasterTreasureInstance[];
  equippedMasterTreasures?: Partial<Record<MasterTreasureSlotId, string>>;
  onInvestMasterForge?: () => string;
  onCraftMasterTreasure?: (slotId: MasterTreasureSlotId) => string;
  onEnhanceMasterTreasure?: (treasureId: string) => string;
  onSublimateMasterTreasure?: (treasureId: string) => string;
  onEquipMasterTreasure?: (slotId: MasterTreasureSlotId, treasureId: string | undefined) => string;
  onAutoEquipMasterTreasures?: () => string;
  // 치소 RPG 및 중첩 메뉴 연동 props
  fame?: number;
  recruitTickets?: number;
  classManuals?: number;
  giftWine?: number;
  trainingTokens?: number;
  inventory?: InventoryItem[];
  heroMaterials?: Record<string, number>;
  storedSkillBooks?: Record<string, number>;
  dismantledSkillFragments?: number;
  specialRegiments?: Record<string, SpecialRegimentState>;
  strategicFlags?: Record<string, StrategicFlagState>;
  warArts?: Record<string, WarArtState>;
  commandSeals?: Record<string, CommandSealState>;
  soundMuted?: boolean;
  forcedLandscape?: boolean;
  onToggleSoundMuted?: () => void;
  onToggleForcedLandscape?: () => void;
  onOpenTab?: (
    tab:
      | 'EXPEDITION'
      | 'ROSTER'
      | 'WAREHOUSE'
      | 'INTERACTION'
      | 'TROOP_HALL'
      | 'RELIC_HALL'
      | 'TRAINING_GROUND'
      | 'ARMORY'
      | 'ENCYCLOPEDIA'
  ) => void;
  onOpenWarehouse?: (subTab?: 'EQUIPMENT' | 'SKILL_BOOKS') => void;
  onOpenRecruit?: () => void;
  onOpenQuests?: () => void;
  onOpenLedger?: () => void;
  onOpenCodex?: (tab: 'COLLECTION' | 'SKILLS' | 'WEAKNESS') => void;
  onOpenWarCouncil?: () => void;
  onOpenSeasonalEvents?: () => void;
  unclaimedSeasonalEventCount?: number;
  onOpenCommandModal?: () => void;
  onOpenPatchNotes?: () => void;
  unreadPatchCount?: number;
  claimableRewardsCount?: number;
  strategyTechOfficers?: [string | null, string | null];
  onAssignTechOfficer?: (slotIndex: 0 | 1, heroId: string | null) => string;
  onResearchTech?: (techId: string) => string;
  onBuyItem?: (templateId: string) => void;
  onBuySupply?: (type: 'MANUAL' | 'WINE' | 'STONES', qty?: number) => void;
  onBuyHorseItem?: (type: HorseItemType, qty?: number) => void;
  onBuyHonorBundle?: (bundleId: string) => { ok: boolean; message: string };
  onEquipItem?: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onConsumeMilitaryBook?: (heroId: string, grade: MilitaryBookGrade) => string;
  onUseStoredSkillBook?: (skillId: string, grade: SkillBookGrade, targetHeroId: string) => string;
  onDismantleSkillBook?: (skillId: string, grade: SkillBookGrade, count?: number) => string;
  onDismantleAllNonLegendBooks?: () => string;
  onConvertSkillFragments?: () => { ok: boolean; message: string };
  food?: number;
  herbs?: number;
  expeditionRationMode?: ExpeditionRationMode;
  weaponCraftMaterials?: Partial<Record<WeaponCraftMaterialId, number>>;
  formationWeaponLevels?: Partial<Record<FormationWeaponId, number>>;
  formationWeaponGeuksal?: Partial<Record<FormationWeaponId, boolean>>;
  formationId?: FormationId;
  citadelFacilityOpsUsed?: Partial<Record<BuildingId, boolean>>;
  citadelFacilityMastery?: Partial<Record<BuildingId, number>>;
  citadelActiveIncidentId?: string | null;
  citadelIncidentResolvedToday?: boolean;
  familyChronicle?: FamilyChronicleState;
  onOperateCitadelFacility?: (buildingId: BuildingId) => string;
  onOperateAllCitadelFacilities?: () => string;
  onResolveCitadelIncident?: (choice: 'A' | 'B') => string;
  onCraftWeaponMaterial?: (materialId: WeaponCraftMaterialId, qty?: number) => string;
  onUpgradeFormationWeapon?: (weaponId: FormationWeaponId) => string;
  onEducateChildAtTaehak?: (lineageId: string, curriculumId?: TaehakCurriculumId) => string;
  onChangeRationMode?: (mode: ExpeditionRationMode) => void;
  onConvertFoodToHorseFeed?: () => string;
  onExecuteMerchantTrade?: (offerId: string) => string;
  onFeedHorseWithFood?: (horseId: string) => string;
  onTrainHorseDrill?: (horseId: string, drillType: 'atk' | 'def' | 'spd') => string;
  onUpgradeHorseTack?: (horseId: string, slot: 'SADDLE' | 'BARDING' | 'STIRRUP') => string;
  onAscendHorse?: (horseId: string) => string;
  onRetireHorse?: (horseId: string) => string;
  threeExcellencies?: ThreeExcellenciesState;
  warChronicle?: WarChronicleEntry[];
  onAppointSamgong?: (seatId: ThreeExcellencySeatId, heroId: string | null) => string;
  onPromoteSamgongRank?: (seatId: ThreeExcellencySeatId) => string;
  provinceStates?: Record<string, ProvinceControlState>;
  rebelliousProvinceIds?: string[];
  nationalPolicyId?: NationalPolicyId;
  nationalPolicyCooldownDays?: number;
  taxRateTier?: NationalTaxRateTier;
  monarchHeroId?: string | null;
  chancellorHeroId?: string | null;
  nationalMilitary?: NationalMilitaryState;
  lastDailyLedger?: NationalDailyLedger | null;
  onAssignHeroDomesticJob?: (heroId: string, jobId: HeroJobId | null) => { ok: boolean; message: string };
  onAppointHighOffice?: (role: 'MONARCH' | 'CHANCELLOR', heroId: string | null) => { ok: boolean; message: string };
  onEnactNationalPolicy?: (policyId: NationalPolicyId) => { ok: boolean; message: string };
  onChangeTaxRateTier?: (tier: NationalTaxRateTier) => { ok: boolean; message: string };
  onConscriptTroops?: (batchSize?: number) => { ok: boolean; message: string };
  onDrillTroops?: () => { ok: boolean; message: string };
  onAppointProvinceGovernor?: (provinceId: string, heroId: string | null) => { ok: boolean; message: string };
  onUpgradeProvinceSector?: (provinceId: string, sector: 'AGRICULTURE' | 'COMMERCE') => { ok: boolean; message: string };
  onPatrolProvince?: (provinceId: string) => string;
  onPacifyProvince?: (provinceId: string) => string;
  onDevelopProvince?: (provinceId: string) => string;
  onOpenTroopHallMode?: (mode: 'TROOP' | 'FLAG' | 'BOOK' | 'SEAL', scope?: 'NORMAL' | 'SPECIAL') => void;
  onOpenTrainingSubTab?: (subTab: 'COURTYARD' | 'SCENARIO') => void;
  fullSave?: GameSaveState;
  onBuyChisoItem?: (itemId: string, quantity: number) => string;
  onCraftLifeItem?: (recipeId: string, crafterHeroId: string | null) => string;
  onBuyRegionalItem?: (provinceId: string, itemId: string, quantity: number) => string;
  onSellRegionalItem?: (provinceId: string, itemId: string, quantity: number) => string;
  onListAuctionItem?: (params: {
    itemId: string;
    quantity: number;
    startingBid: number;
    buyoutPrice: number;
    durationDays: number;
    regionId: string;
  }) => string;
  onBidAuctionItem?: (listingId: string, bidAmount: number) => string;
  onBuyoutAuctionItem?: (listingId: string) => string;
  onCancelAuctionListing?: (listingId: string) => string;
  onUseBagItem?: (itemId: string, targetHeroId?: string) => string;
  // 치소 특수 진형 전당 · 극살 제련방 · 군정 특성강화 연동
  unlockedFormations?: FormationId[];
  formationLevels?: Partial<Record<FormationId, number>>;
  formationFragments?: number;
  formationGrades?: Partial<Record<FormationId, FormationGradeTier>>;
  geukUnlockedFormations?: FormationId[];
  rpgTraitLevels?: Partial<Record<RpgTraitId, number>>;
  trainingGlobalUnlocks?: TrainingGlobalUnlocks;
  initialCraftSubTab?: CitadelCraftSubTab;
  craftSubTabNonce?: number;
  onUnlockCitadelSpecialFormation?: (formationId: FormationId) => { ok: boolean; message: string };
  onUpgradeFormationDoctrine?: (formationId: FormationId) => { ok: boolean; message: string };
  onSetFormationGradeTier?: (
    formationId: FormationId,
    targetGrade: FormationGradeTier
  ) => { ok: boolean; message: string };
  onConvertFormationWeaponGeuksal?: (
    weaponId: FormationWeaponId | 'ALL'
  ) => { ok: boolean; message: string };
  onUpgradeRpgTrait?: (traitId: RpgTraitId) => { ok: boolean; message: string };
  onUnlockTrainingArmySystemGlobal?: (
    system: 'RPG_TRAITS' | 'STAT_SHOP'
  ) => { ok: boolean; message: string };
  jinhaeNamMokCount?: number;
  jinhaeChangryongUpgraded?: boolean;
  onUpgradeGukgiBenefit?: (optionId: import('../types/game').GukgiBenefitOptionId) => string;
  onSettleCaravanTax?: (mode: 'FULL' | 'PREPAY' | 'DEFER', daysOverride?: number) => string;
  onConvertDishToRation?: (itemId: string, qty: number) => string;
  onBuyCaravanSupply?: (packId: string) => string;
  onUpdateCaravanSettings?: (
    patch: Partial<Pick<import('../types/game').CaravanGuildState, 'autoSettleOnDay' | 'settlementCycleDays'>>
  ) => void;
  onDepositStableFeed?: (
    feedType: import('../types/game').StableFeedType,
    qty: number,
    source: 'GOLD' | 'FOOD' | 'BAG_HAY'
  ) => string;
  onFeedHorsesFromStorage?: (
    targetHorseId?: string,
    preferredFeedType?: import('../types/game').StableFeedType
  ) => string;
  onUpdateStableFeedSettings?: (
    patch: Partial<
      Pick<
        import('../types/game').StableFeedStorageState,
        'autoFeedEnabled' | 'autoFeedIntervalDays' | 'feedPriority'
      >
    >
  ) => void;
  onChisoGather?: (fieldId: import('../types/game').ChisoPrimaryFieldId) => string;
  onChisoCraft?: (recipeId: string, qty?: number) => string;
  onChisoMaterialAction?: (materialId: string, action: ChisoMaterialActionType, qty?: number) => string;
  onAssignChisoFieldOfficer?: (fieldId: import('../types/game').ChisoPrimaryFieldId, heroId: string | null) => void;
  onRemovePlacedFurniture?: (materialId: string) => void;
  onUpgradeJinhaeChangryong?: () => string;
  onReplenishHeroTroops?: (heroId: string, amount?: number) => { ok: boolean; message: string };
  onReplenishAllHeroTroops?: () => { ok: boolean; message: string };
  onCraftMunitions?: (mode: 'IRON_WOOD' | 'GOLD_RATION') => { ok: boolean; message: string };
  onTreatWoundedHero?: (
    heroId: string,
    mode?: import('../systems/domestic/battleRecoverySystem').TreatmentMode,
    options?: { amount?: number; useHerbs?: boolean }
  ) => { ok: boolean; message: string };
  onReviveFallenHero?: (heroId: string) => { ok: boolean; message: string };
  onMythicEnhanceItem?: (instanceId: string) => { ok: boolean; success: boolean; message: string };
  onOpenPetModal?: () => void;
  initialCastleProvinceId?: string | null;
  onAssignCastleRole?: (provinceId: string, roleId: import('../types/game').CastleRoleId, heroId: string | null) => string;
  onAutoAssignCastleRoles?: (provinceId: string) => string;
  onUpgradeCastleFacility?: (provinceId: string, facilityKey: import('../types/game').CastleFacilityKey) => string;
  onRecruitCastleTroops?: (provinceId: string, amount: number) => string;
  onTrainCastleTroops?: (provinceId: string, mode: 'DRILL' | 'FEAST') => string;
  onRepairCastleWall?: (provinceId: string) => string;
  onTransferCastleSupply?: (
    provinceId: string,
    resource: keyof import('../types/game').CastleWarehouseStock,
    direction: 'TO_CASTLE' | 'TO_CITADEL',
    amount: number
  ) => string;
  onPerformCastleDuty?: (provinceId: string) => string;
  onRunCastleDefenseSim?: (
    provinceId: string
  ) => { message: string; result?: import('../types/game').CastleDefenseSimResult };
  onToggleCastleAutoDefend?: (provinceId: string) => string;
  onScoutCastleThreat?: (provinceId: string) => string;
  onTransferCastleTroops?: (fromProvinceId: string, toProvinceId: string, amount: number) => string;
  onReinforceCastleFromCitadel?: (provinceId: string, amount: number) => string;
  onAutoAssignAllCastlesRoles?: () => string;
  onPerformAllCastlesDuty?: () => string;
  onRunAllCastlesDefenseSim?: () => string;
  onRepairAllCastlesWall?: () => string;
  onUpgradeCastleLandmark?: (provinceId: string) => string;
  onEnactCastleDecree?: (
    provinceId: string,
    decreeId: import('../types/game').CastleDecreeId
  ) => string;
  onUpgradeCastleTrap?: (
    provinceId: string,
    trapId: import('../types/game').CastleTrapId
  ) => string;
  onRollCastleEvent?: (provinceId: string) => string;
  onResolveCastleEvent?: (provinceId: string, option: 'A' | 'B') => string;
  onClaimCastleMilestone?: (milestoneId: string) => string;
  onHomesteadAdoptAnimal?: (speciesId: import('../types/game').LivestockSpeciesId) => string;
  onHomesteadFeedAnimal?: (
    animalId: string,
    preferredFeed?: import('../types/game').HomesteadFeedKind
  ) => string;
  onHomesteadWaterAnimal?: (animalId: string) => string;
  onHomesteadPetAnimal?: (animalId: string) => string;
  onHomesteadTreatAnimal?: (animalId: string) => string;
  onHomesteadHarvestAnimal?: (animalId: string) => string;
  onHomesteadBreedAnimals?: (speciesId: import('../types/game').LivestockSpeciesId) => string;
  onHomesteadFeedAll?: () => string;
  onHomesteadHarvestAll?: () => string;
  onHomesteadCleanPen?: () => string;
  onHomesteadGatherWater?: () => string;
  onHomesteadStokeHearth?: () => string;
  onHomesteadCraftFeed?: (feedKind: import('../types/game').HomesteadFeedKind) => string;
  onHomesteadCookDish?: (dishId: string) => string;
  onHomesteadConsumeDish?: (batchId: string, mode: 'EAT' | 'RATION' | 'HERO_BUFF' | 'SELL') => string;
  onHomesteadUpgradeFacility?: (facilityId: import('../types/game').HomesteadFacilityId) => string;
  compact?: boolean;
  compactLandscape?: boolean;
}

export type CitadelTab =
  | 'MAP'
  | 'CASTLES'
  | 'HOMESTEAD'
  | 'GOVERNANCE'
  | 'ECONOMY'
  | 'INDUSTRY'
  | 'COUNCIL'
  | 'STRATEGY'
  | 'CRAFT'
  | 'STABLE'
  | 'CARAVAN';
export type CitadelCraftSubTab = 'WORKSHOP' | 'SPECIAL_FORMATIONS' | 'GEUKSAL' | 'RPG_TRAITS';
type BuildingCategoryFilter = 'ALL' | 'CIV' | 'MILITARY' | 'SUPPLY';

const BUILDING_ICONS: Record<BuildingId, React.ReactNode> = {
  granary_mill: <Wheat className="w-4 h-4 text-[#E5B85C]" />,
  iron_mine: <Pickaxe className="w-4 h-4 text-[#8DA2FB]" />,
  stone_quarry: <Mountain className="w-4 h-4 text-[#B88D5B]" />,
  imperial_forge: <Hammer className="w-4 h-4 text-[#E05A47]" />,
  war_academy: <BookOpen className="w-4 h-4 text-[#4F94D4]" />,
  grand_citadel: <Castle className="w-4 h-4 text-[#D4A853]" />,
  book_hall: <ScrollText className="w-4 h-4 text-[#BA85E8]" />,
  war_shrine: <Flame className="w-4 h-4 text-[#F59E0B]" />,
  cathedral: <Church className="w-4 h-4 text-[#8AD0FF]" />,
  windmill: <Wind className="w-4 h-4 text-[#7DE2B8]" />,
  royal_stable: <Shield className="w-4 h-4 text-[#F5C66D]" />,
  apothecary_hall: <Sparkles className="w-4 h-4 text-[#6EE7B7]" />,
  shadow_pavilion: <Eye className="w-4 h-4 text-[#C084FC]" />,
  merchant_guild: <Coins className="w-4 h-4 text-[#FBBF24]" />,
};

const BUILDING_ART: Record<BuildingId, string> = {
  granary_mill: SUPPLY_ART.supply,
  iron_mine: SUPPLY_ART.supply,
  stone_quarry: SUPPLY_ART.jadeSeal,
  imperial_forge: BACKDROP_BARRACKS_ARMORY,
  war_academy: BACKDROP_IMPERIAL_SCROLL,
  grand_citadel: BACKDROP_CITADEL,
  book_hall: SUPPLY_ART.book,
  war_shrine: BACKDROP_TRAINING_COURTYARD,
  cathedral: SUPPLY_ART.jadeSeal,
  windmill: SUPPLY_ART.supply,
  royal_stable: SUPPLY_ART.flagLightCav,
  apothecary_hall: SUPPLY_ART.scroll,
  shadow_pavilion: BACKDROP_BANQUET_HALL,
  merchant_guild: SUPPLY_ART.jadeSeal,
};

const STAT_LABEL_KO: Record<keyof CoreStats, string> = {
  str: '무력',
  int: '지력',
  ldr: '통솔',
  agi: '민첩',
};

const COUNCIL_ICONS: Record<CitadelCouncilOrderId, React.ReactNode> = {
  PATROL_ORDER: <Shield className="w-4 h-4 text-[#66A6E3]" />,
  HOST_BANQUET: <Sparkles className="w-4 h-4 text-[#F5B041]" />,
  SCOUT_TALENT: <Compass className="w-4 h-4 text-[#5ED098]" />,
};

export const CitadelView: React.FC<CitadelViewProps> = ({
  day,
  canAdvanceDay,
  gold,
  wood,
  iron,
  stone,
  promotionSeals = 0,
  masterBooks = 0,
  warlordFactionTokens = 0,
  refinementStones = 0,
  citadelWorkshopMaterials = {},
  citadelAffairsUsed = {},
  citadelCouncilUsed = {},
  citadelAssignments = {},
  citadelCouncilStrategistId,
  citadelPublicOrder = 75,
  citadelPopularSupport = 75,
  citadelChronicle = [],
  citadelPolicy = 'BALANCED',
  buildings,
  heroCount,
  roster = {},
  horses = [],
  horseItems = { feed: 0, hoof: 0, summonTicket: 0, retrainScroll: 0 },
  accumulatedSupplyDays,
  lastSupplyClaimDate,
  droppedMilitaryBooks = { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 },
  activeCitadelEdicts = [],
  strategyTechLevels = {},
  conqueredProvinceIds = [],
  pendingImperialEventId = null,
  claimedCitadelMilestones = [],
  citadelTaxLevyUsedToday = false,
  citadelReliefUsedToday = false,
  citadelDefenseDoneToday = false,
  onUpgradeBuilding,
  onChangeCitadelPolicy,
  onCollectDailySupply,
  onAdvanceDay,
  onPerformCitadelAffair,
  onPerformCitadelCouncilOrder,
  onAssignCitadelOfficer,
  onAssignCouncilStrategist,
  onAutoAssignOfficers,
  onPerformCitadelCivicAction,
  onClaimCitadelMilestone,
  onStartCitadelDefense,
  onOpenTechModal,
  onOpenEventModal,
  onOpenUnification,
  onExchangeMaterial,
  onCraftWorkshopRecipe,
  onSynthesizeMilitaryBook,
  onToggleCitadelEdict,
  onSummonHorse,
  onRecruitOktokki,
  onCreateFirstCheonma,
  onFeedHorse,
  onFeedHorseSnack,
  onEvolveHorse,
  onClaimHorseAffinityReward,
  onUpgradeHorseHoof,
  onRetrainHorseSkills,
  onAssignHorse,
  orbBag,
  onProduceOrbs,
  citadelReadinessStance = 'NORMAL_GARRISON',
  activeCitadelStratagemOp = null,
  citadelDiplomacyUsedToday = false,
  onChangeCitadelReadinessStance,
  onLaunchCitadelStratagemOp,
  onPerformCitadelDiplomacy,
  citadelDispatches = [],
  onAssignCitadelDispatch,
  onCancelCitadelDispatch,
  initialTab,
  tabNonce = 0,
  citadelMasterForgeInvestment = 0,
  masterTreasureMaterials = {},
  masterTreasures = [],
  equippedMasterTreasures = {},
  onInvestMasterForge,
  onCraftMasterTreasure,
  onEnhanceMasterTreasure,
  onSublimateMasterTreasure,
  onEquipMasterTreasure,
  onAutoEquipMasterTreasures,
  fame = 0,
  recruitTickets = 0,
  classManuals = 0,
  giftWine = 0,
  trainingTokens = 0,
  inventory = [],
  heroMaterials = {},
  storedSkillBooks = {},
  dismantledSkillFragments = 0,
  specialRegiments,
  strategicFlags,
  warArts,
  commandSeals,
  soundMuted = false,
  forcedLandscape = false,
  onToggleSoundMuted,
  onToggleForcedLandscape,
  onOpenTab,
  onOpenWarehouse,
  onOpenRecruit,
  onOpenQuests,
  onOpenLedger,
  onOpenCodex,
  onOpenWarCouncil,
  onOpenSeasonalEvents,
  unclaimedSeasonalEventCount = 0,
  onOpenCommandModal,
  onOpenPatchNotes,
  unreadPatchCount = 0,
  claimableRewardsCount = 0,
  strategyTechOfficers = [null, null],
  onAssignTechOfficer,
  onResearchTech,
  onBuyItem,
  onBuySupply,
  onBuyHorseItem,
  onBuyHonorBundle,
  onEquipItem,
  onConsumeMilitaryBook,
  onUseStoredSkillBook,
  onDismantleSkillBook,
  onDismantleAllNonLegendBooks,
  onConvertSkillFragments,
  food = 0,
  herbs = 0,
  expeditionRationMode = 'STANDARD',
  weaponCraftMaterials = {},
  formationWeaponLevels = {},
  formationWeaponGeuksal = {},
  formationId,
  citadelFacilityOpsUsed = {},
  citadelFacilityMastery = {},
  citadelActiveIncidentId = null,
  citadelIncidentResolvedToday = false,
  familyChronicle,
  onOperateCitadelFacility,
  onOperateAllCitadelFacilities,
  onResolveCitadelIncident,
  onCraftWeaponMaterial,
  onUpgradeFormationWeapon,
  onEducateChildAtTaehak,
  onChangeRationMode,
  onConvertFoodToHorseFeed,
  onExecuteMerchantTrade,
  onFeedHorseWithFood,
  onTrainHorseDrill,
  onUpgradeHorseTack,
  onAscendHorse,
  onRetireHorse,
  threeExcellencies,
  warChronicle = [],
  onAppointSamgong,
  onPromoteSamgongRank,
  provinceStates,
  rebelliousProvinceIds = [],
  nationalPolicyId = 'ENCOURAGE_FARMING',
  nationalPolicyCooldownDays = 0,
  taxRateTier = 'NORMAL',
  monarchHeroId,
  chancellorHeroId,
  nationalMilitary,
  lastDailyLedger,
  onAssignHeroDomesticJob,
  onAppointHighOffice,
  onEnactNationalPolicy,
  onChangeTaxRateTier,
  onConscriptTroops,
  onDrillTroops,
  onAppointProvinceGovernor,
  onUpgradeProvinceSector,
  onPatrolProvince,
  onPacifyProvince,
  onDevelopProvince,
  onOpenTroopHallMode,
  onOpenTrainingSubTab,
  fullSave,
  onBuyChisoItem,
  onCraftLifeItem,
  onBuyRegionalItem,
  onSellRegionalItem,
  onListAuctionItem,
  onBidAuctionItem,
  onBuyoutAuctionItem,
  onCancelAuctionListing,
  onUseBagItem,
  unlockedFormations = [],
  formationLevels = {},
  formationFragments = 0,
  formationGrades = {},
  geukUnlockedFormations = [],
  rpgTraitLevels = {},
  trainingGlobalUnlocks,
  initialCraftSubTab = 'WORKSHOP',
  craftSubTabNonce = 0,
  onUnlockCitadelSpecialFormation,
  onUpgradeFormationDoctrine,
  onSetFormationGradeTier,
  onConvertFormationWeaponGeuksal,
  onUpgradeRpgTrait,
  onUpgradeGukgiBenefit,
  onSettleCaravanTax,
  onConvertDishToRation,
  onBuyCaravanSupply,
  onUpdateCaravanSettings,
  onDepositStableFeed,
  onFeedHorsesFromStorage,
  onUpdateStableFeedSettings,
  onChisoGather,
  onChisoCraft,
  onChisoMaterialAction,
  onAssignChisoFieldOfficer,
  onRemovePlacedFurniture,
  onUnlockTrainingArmySystemGlobal,
  jinhaeNamMokCount = 0,
  jinhaeChangryongUpgraded = false,
  onUpgradeJinhaeChangryong,
  onReplenishHeroTroops,
  onReplenishAllHeroTroops,
  onCraftMunitions,
  onTreatWoundedHero,
  onReviveFallenHero,
  onMythicEnhanceItem,
  onOpenPetModal,
  initialCastleProvinceId,
  onAssignCastleRole,
  onAutoAssignCastleRoles,
  onUpgradeCastleFacility,
  onRecruitCastleTroops,
  onTrainCastleTroops,
  onRepairCastleWall,
  onTransferCastleSupply,
  onPerformCastleDuty,
  onRunCastleDefenseSim,
  onToggleCastleAutoDefend,
  onScoutCastleThreat,
  onTransferCastleTroops,
  onReinforceCastleFromCitadel,
  onAutoAssignAllCastlesRoles,
  onPerformAllCastlesDuty,
  onRunAllCastlesDefenseSim,
  onRepairAllCastlesWall,
  onUpgradeCastleLandmark,
  onEnactCastleDecree,
  onUpgradeCastleTrap,
  onRollCastleEvent,
  onResolveCastleEvent,
  onClaimCastleMilestone,
  onHomesteadAdoptAnimal,
  onHomesteadFeedAnimal,
  onHomesteadWaterAnimal,
  onHomesteadPetAnimal,
  onHomesteadTreatAnimal,
  onHomesteadHarvestAnimal,
  onHomesteadBreedAnimals,
  onHomesteadFeedAll,
  onHomesteadHarvestAll,
  onHomesteadCleanPen,
  onHomesteadGatherWater,
  onHomesteadStokeHearth,
  onHomesteadCraftFeed,
  onHomesteadCookDish,
  onHomesteadConsumeDish,
  onHomesteadUpgradeFacility,
  compact = false,
  compactLandscape = false,
}) => {
  const {
    inspectHero,
    inspectItem,
    inspectOrb,
    inspectFormationWeapon,
    inspectHorse,
    inspectMasterTreasure,
    inspectBuilding,
    inspectGeneric,
  } = useDetailInspect();
  const [chisoViewMode, setChisoViewMode] = useState<'PANORAMA' | 'DETAIL'>(() =>
    tabNonce > 0 && initialTab ? 'DETAIL' : 'PANORAMA'
  );
  const [activeChisoModal, setActiveChisoModal] = useState<
    null | 'GUKGI' | 'GIJINGAK' | 'SEONO' | 'MARKET' | 'WAREHOUSE'
  >(null);
  const [gijingakInitialSection, setGijingakInitialSection] = useState<
    'TREASURE' | 'WORKSHOP' | 'COUNCIL' | 'MYTHIC' | 'LIFE' | 'FORGE'
  >('WORKSHOP');
  const [seonoInitialSection, setSeonoInitialSection] = useState<
    'GOVERNANCE' | 'TAEHAK' | 'DISPATCH' | 'COMMAND' | 'STABLE'
  >('GOVERNANCE');
  const [gukgiInitialTab, setGukgiInitialTab] = useState<'GUKGI1' | 'BENEFIT'>('GUKGI1');
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [showBenefitMenu, setShowBenefitMenu] = useState(false);
  const [showAllMenusModal, setShowAllMenusModal] = useState(false);
  const [allMenusCategory, setAllMenusCategory] = useState<
    'ALL' | 'DOMESTIC' | 'MILITARY' | 'CRAFT' | 'MARKET_SYS'
  >('ALL');
  const [allMenusQuery, setAllMenusQuery] = useState('');
  const [promoSlide, setPromoSlide] = useState(0);
  const [showGovDetails, setShowGovDetails] = useState(false);

  const [activeTab, setActiveTab] = useState<CitadelTab>(initialTab ?? 'MAP');
  const [focusedCastleProvinceId, setFocusedCastleProvinceId] = useState<string | null>(
    initialCastleProvinceId ?? null
  );
  useEffect(() => {
    if (initialCastleProvinceId) setFocusedCastleProvinceId(initialCastleProvinceId);
  }, [initialCastleProvinceId]);
  const [buildingFilter, setBuildingFilter] = useState<BuildingCategoryFilter>('ALL');
  const [selectedBuildingId, setSelectedBuildingId] = useState<BuildingId>('grand_citadel');
  const [affairFeedback, setAffairFeedback] = useState<string | null>(null);
  const [mapFeedback, setMapFeedback] = useState<string | null>(null);
  const [strategyFeedback, setStrategyFeedback] = useState<string | null>(null);
  const [stableFeedback, setStableFeedback] = useState<string | null>(null);
  const [selectedTaehakCurrByChild, setSelectedTaehakCurrByChild] = useState<Record<string, TaehakCurriculumId>>({});
  const [selectedHorseId, setSelectedHorseId] = useState<string>(horses[0]?.id ?? '');
  const [showHorseCodex, setShowHorseCodex] = useState(false);
  const [dispatchHeroByMission, setDispatchHeroByMission] = useState<Partial<Record<CitadelDispatchMissionId, string>>>({});
  const [craftDetailTemplate, setCraftDetailTemplate] = useState<ItemTemplate | null>(null);
  const [craftSkillModalState, setCraftSkillModalState] = useState<{
    template: ItemTemplate;
    skillId?: string;
  } | null>(null);
  const [economyInitialSubTab, setEconomyInitialSubTab] = useState<EconomySubTab>('CHISO_SHOP');
  const [economyInitialCraftField, setEconomyInitialCraftField] = useState<CraftFieldId>('FOOD');
  const [economyJumpNonce, setEconomyJumpNonce] = useState(0);
  const [craftSubTab, setCraftSubTab] = useState<CitadelCraftSubTab>(initialCraftSubTab);
  const [craftSectionFeedback, setCraftSectionFeedback] = useState<string | null>(null);
  const [geuksalFilter, setGeuksalFilter] = useState<'ALL' | 'CONVERTED' | 'PENDING'>('ALL');
  const [traitCategoryFilter, setTraitCategoryFilter] = useState<'ALL' | 'OFFENSE' | 'DEFENSE' | 'CONTROL'>('ALL');

  const ownedTemplateCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of inventory) {
      map[item.templateId] = (map[item.templateId] ?? 0) + 1;
    }
    return map;
  }, [inventory]);

  useEffect(() => {
    if (tabNonce > 0 && initialTab) {
      setChisoViewMode('DETAIL');
      setActiveTab(initialTab);
    }
  }, [tabNonce, initialTab]);

  useEffect(() => {
    if (craftSubTabNonce > 0 && initialCraftSubTab) {
      setCraftSubTab(initialCraftSubTab);
      setChisoViewMode('DETAIL');
      setActiveTab('CRAFT');
    }
  }, [craftSubTabNonce, initialCraftSubTab]);

  const citadelTotalLevel = useMemo(() => getCitadelTotalLevel(buildings), [buildings]);
  const masterForgeEval = useMemo(
    () => evaluateCitadelMasterForge(buildings, citadelMasterForgeInvestment),
    [buildings, citadelMasterForgeInvestment]
  );
  const normalizedOrbBag = useMemo(() => normalizeOrbBag(orbBag), [orbBag]);

  useEffect(() => {
    if (horses.length > 0 && !horses.some((h) => h.id === selectedHorseId)) {
      setSelectedHorseId(horses[0].id);
    }
  }, [horses, selectedHorseId]);

  const govOptions = useMemo(
    () => ({
      assignments: citadelAssignments,
      roster,
      councilStrategistId: citadelCouncilStrategistId,
      publicOrder: citadelPublicOrder,
      popularSupport: citadelPopularSupport,
      day,
      policyId: citadelPolicy,
      strategyTechLevels,
      conqueredProvinceIds,
      readinessStanceId: citadelReadinessStance,
      threeExcellencies,
    }),
    [
      citadelAssignments,
      roster,
      citadelCouncilStrategistId,
      citadelPublicOrder,
      citadelPopularSupport,
      day,
      citadelPolicy,
      strategyTechLevels,
      conqueredProvinceIds,
      citadelReadinessStance,
      threeExcellencies,
    ]
  );

  const samgongEval = useMemo(
    () => evaluateThreeExcellencies(threeExcellencies, roster),
    [threeExcellencies, roster]
  );

  const buffs = useMemo(() => getCastleGlobalBuffs(buildings, govOptions), [buildings, govOptions]);
  const govMetrics = useMemo(() => getCitadelGovernanceMetrics(buildings, govOptions), [buildings, govOptions]);
  const imperialRankInfo = useMemo(() => getImperialRank(conqueredProvinceIds), [conqueredProvinceIds]);
  const dailyTribute = useMemo(
    () => getTotalDailyTribute(conqueredProvinceIds, provinceStates, rebelliousProvinceIds),
    [conqueredProvinceIds, provinceStates, rebelliousProvinceIds]
  );
  const nationalOverview = useMemo(
    () =>
      computeNationalOverview(
        {
          day,
          gold,
          wood,
          food,
          buildings,
          roster,
          strategyTechLevels,
          conqueredProvinceIds,
          provinceStates,
          rebelliousProvinceIds,
          nationalPolicyId,
          nationalPolicyCooldownDays,
          taxRateTier,
          monarchHeroId,
          chancellorHeroId,
          citadelCouncilStrategistId,
          citadelPublicOrder,
          citadelPopularSupport,
          nationalMilitary,
        } as GameSaveState,
        buffs,
        dailyTribute
      ),
    [
      day,
      gold,
      wood,
      food,
      buildings,
      roster,
      strategyTechLevels,
      conqueredProvinceIds,
      provinceStates,
      rebelliousProvinceIds,
      nationalPolicyId,
      nationalPolicyCooldownDays,
      taxRateTier,
      monarchHeroId,
      chancellorHeroId,
      citadelCouncilStrategistId,
      citadelPublicOrder,
      citadelPopularSupport,
      nationalMilitary,
      buffs,
      dailyTribute,
    ]
  );
  const totalTechLevel = useMemo(
    () => Object.values(strategyTechLevels).reduce((s, lv) => s + (lv ?? 0), 0),
    [strategyTechLevels]
  );
  const maxTechLevel = useMemo(
    () => STRATEGY_TECH_DEFS.reduce((s, t) => s + t.maxLevel, 0),
    []
  );
  const citadelDefenseMission = useMemo(
    () => buildCitadelDefenseMission(day, citadelTotalLevel),
    [day, citadelTotalLevel]
  );
  const milestoneProgress = useMemo(
    () => computeCitadelMilestoneProgress(buildings, govMetrics),
    [buildings, govMetrics]
  );
  const claimableMilestoneCount = useMemo(
    () =>
      CITADEL_MILESTONES.filter(
        (m) => !claimedCitadelMilestones.includes(m.id) && (milestoneProgress[m.id] ?? 0) >= m.target
      ).length,
    [claimedCitadelMilestones, milestoneProgress]
  );
  const totalBuildingLv = citadelTotalLevel;
  const castleRankInfo = useMemo(() => getCitadelCastleRank(buildings), [buildings]);
  const buildingList = useMemo(() => Object.values(CASTLE_BUILDINGS), []);
  const filteredBuildings = useMemo(
    () =>
      buildingFilter === 'ALL'
        ? buildingList
        : buildingFilter === 'CIV'
        ? buildingList.filter((b) => Boolean(b.isCivilizationFacility))
        : buildingList.filter((b) => b.category === buildingFilter),
    [buildingFilter, buildingList]
  );

  const selectedHorse = horses.find((h) => h.id === selectedHorseId) ?? horses[0];
  const heroList = useMemo(() => Object.values(roster), [roster]);
  const completedAffairsCount = useMemo(
    () => CITADEL_AFFAIRS.filter((a) => Boolean(citadelAffairsUsed[a.id])).length,
    [citadelAffairsUsed]
  );
  const completedCouncilCount = useMemo(
    () => CITADEL_COUNCIL_ORDERS.filter((o) => Boolean(citadelCouncilUsed[o.id])).length,
    [citadelCouncilUsed]
  );

  const strategistHero = citadelCouncilStrategistId ? roster[citadelCouncilStrategistId] : undefined;
  const councilBonus = useMemo(
    () => getCouncilStrategistBonus(strategistHero),
    [strategistHero]
  );
  const activeReadinessDef = useMemo(
    () => getCitadelReadinessStanceDef(citadelReadinessStance),
    [citadelReadinessStance]
  );
  const stratagemOpEval = useMemo(
    () =>
      computeCitadelStratagemOpBonus({
        opId: activeCitadelStratagemOp,
        strategistHero,
        buildings,
      }),
    [activeCitadelStratagemOp, strategistHero, buildings]
  );

  const assignedHeroToBuildingMap = useMemo(() => {
    const map: Record<string, BuildingId> = {};
    for (const [bid, hid] of Object.entries(citadelAssignments)) {
      if (hid) map[hid] = bid as BuildingId;
    }
    return map;
  }, [citadelAssignments]);

  const selectedBuilding = CASTLE_BUILDINGS[selectedBuildingId] ?? CASTLE_BUILDINGS.grand_citadel;
  const selectedGovDef = CITADEL_BUILDING_GOVERNANCE[selectedBuilding.id];
  const selectedLv = buildings[selectedBuilding.id] ?? 0;
  const selectedIsMax = selectedLv >= selectedBuilding.maxLevel;
  const selectedCost = useMemo(
    () =>
      getBuildingUpgradeCost(selectedBuilding.id, selectedLv, {
        buildings,
        policyId: citadelPolicy,
        threeExcellencies,
        roster,
      }),
    [selectedBuilding.id, selectedLv, buildings, citadelPolicy, threeExcellencies, roster]
  );
  const selectedCanAfford =
    !selectedIsMax &&
    gold >= selectedCost.gold &&
    wood >= selectedCost.wood &&
    iron >= selectedCost.iron &&
    stone >= selectedCost.stone;
  const selectedAssignedHeroId = citadelAssignments[selectedBuilding.id];
  const selectedOfficerHero = selectedAssignedHeroId ? roster[selectedAssignedHeroId] : undefined;
  const selectedOfficerSynergy = useMemo(
    () => getBuildingOfficerSynergy(selectedBuilding.id, selectedOfficerHero),
    [selectedBuilding.id, selectedOfficerHero]
  );
  const activeAdjacencyIds = useMemo(
    () => new Set(govMetrics.activeAdjacencies.map((a) => a.id)),
    [govMetrics.activeAdjacencies]
  );
  const selectedAdjacencyLinks = useMemo(
    () => CITADEL_ADJACENCY_LINKS.filter((link) => link.pair.includes(selectedBuilding.id)),
    [selectedBuilding.id]
  );

  const rankedCandidatesForSelected = useMemo(() => {
    return heroList
      .map((h) => {
        const syn = getBuildingOfficerSynergy(selectedBuilding.id, h);
        const alreadyOther = assignedHeroToBuildingMap[h.id];
        return {
          hero: h,
          tpl: HERO_TEMPLATES[h.id],
          syn,
          alreadyOther: alreadyOther && alreadyOther !== selectedBuilding.id ? alreadyOther : null,
        };
      })
      .sort((a, b) => b.syn.efficiencyPct - a.syn.efficiencyPct);
  }, [heroList, selectedBuilding.id, assignedHeroToBuildingMap]);

  const bestUnassignedCandidate = useMemo(
    () => rankedCandidatesForSelected.find((c) => !c.alreadyOther && c.hero.id !== selectedAssignedHeroId),
    [rankedCandidatesForSelected, selectedAssignedHeroId]
  );

  const rankProgressPct = castleRankInfo.next
    ? Math.min(
        100,
        Math.round(
          ((totalBuildingLv - castleRankInfo.current.minTotalLevel) /
            Math.max(1, castleRankInfo.next.minTotalLevel - castleRankInfo.current.minTotalLevel)) *
            100
        )
      )
    : 100;

  const leadHero = heroList[0];
  const leadHeroTpl = leadHero ? HERO_TEMPLATES[leadHero.id] : undefined;
  const commanderPortraitUrl = resolveHeroPortraitUrl(leadHero, {
    inventory,
    specialRegiments,
    fallbackUrl: leadHeroTpl?.portraitUrl ?? DEFAULT_HERO_PORTRAIT,
  });

  const promoSlides = [
    {
      title: '군웅축록',
      subtitle: `제 ${day}일 · 치소 방어전 & 12주 영토전`,
      badge: `${conqueredProvinceIds.length}/12주`,
      actionLabel: '방어전',
      onClick: () => {
        if (onStartCitadelDefense && !citadelDefenseDoneToday) {
          onStartCitadelDefense(citadelDefenseMission);
        } else {
          onOpenUnification?.();
        }
      },
    },
    {
      title: '치소 공방·국기',
      subtitle: `총 치소 Lv.${totalBuildingLv} · 연구 ${totalTechLevel}/${maxTechLevel}`,
      badge: `보물 ${masterTreasures.length}`,
      actionLabel: '국기 열기',
      onClick: () => setActiveChisoModal('GUKGI'),
    },
    {
      title: '생활·통합국정',
      subtitle: `직무 ${nationalOverview.assignedJobCount}명 · ${nationalOverview.policyName}`,
      badge: `민심 ${govMetrics.popularSupport}`,
      actionLabel: '생활 열기',
      onClick: () => {
        setSeonoInitialSection('GOVERNANCE');
        setActiveChisoModal('SEONO');
      },
    },
  ];
  const activePromo = promoSlides[promoSlide % promoSlides.length];

  const jumpToDetailTab = (tab: CitadelTab) => {
    setChisoViewMode('DETAIL');
    setActiveTab(tab);
  };

  const jumpToEconomy = (subTab: EconomySubTab, craftField: CraftFieldId = 'FOOD') => {
    setEconomyInitialSubTab(subTab);
    setEconomyInitialCraftField(craftField);
    setEconomyJumpNonce((n) => n + 1);
    setChisoViewMode('DETAIL');
    setActiveTab('ECONOMY');
  };

  const renderChisoModals = () => (
    <>
      {activeChisoModal === 'GUKGI' && (
        <ChisoNationalRelicModal
          gold={gold}
          fame={fame}
          wood={wood}
          iron={iron}
          stone={stone}
          buildings={buildings}
          strategyTechLevels={strategyTechLevels}
          strategyTechOfficers={strategyTechOfficers}
          roster={roster}
          nationalPolicyId={nationalPolicyId}
          monarchHeroId={monarchHeroId}
          chancellorHeroId={chancellorHeroId}
          citadelCouncilStrategistId={citadelCouncilStrategistId}
          specialRegiments={specialRegiments}
          strategicFlags={strategicFlags}
          warArts={warArts}
          commandSeals={commandSeals}
          masterTreasures={masterTreasures}
          gukgiBenefitLevels={fullSave?.gukgiBenefitLevels}
          initialTab={gukgiInitialTab}
          compact={compact}
          onResearchTech={onResearchTech}
          onAssignTechOfficer={onAssignTechOfficer}
          onUpgradeGukgiBenefit={onUpgradeGukgiBenefit}
          onUpgradeBuilding={onUpgradeBuilding}
          onOpenTechModal={onOpenTechModal}
          onOpenTroopHall={onOpenTab ? () => onOpenTab('TROOP_HALL') : undefined}
          onClose={() => {
            setGukgiInitialTab('GUKGI1');
            setActiveChisoModal(null);
          }}
        />
      )}

      {activeChisoModal === 'GIJINGAK' && (
        <ChisoGijingakModal
          initialSection={gijingakInitialSection}
          gold={gold}
          wood={wood}
          iron={iron}
          stone={stone}
          food={food}
          herbs={herbs}
          refinementStones={refinementStones}
          buildings={buildings}
          roster={roster}
          citadelWorkshopMaterials={citadelWorkshopMaterials}
          citadelMasterForgeInvestment={citadelMasterForgeInvestment}
          masterTreasureMaterials={masterTreasureMaterials}
          masterTreasures={masterTreasures}
          equippedMasterTreasures={equippedMasterTreasures}
          weaponCraftMaterials={weaponCraftMaterials}
          formationWeaponLevels={formationWeaponLevels}
          orbBag={normalizedOrbBag}
          fullSave={fullSave}
          onCraftWorkshopRecipe={onCraftWorkshopRecipe}
          onCraftLifeItem={onCraftLifeItem}
          onInvestMasterForge={onInvestMasterForge}
          onCraftMasterTreasure={onCraftMasterTreasure}
          onEnhanceMasterTreasure={onEnhanceMasterTreasure}
          onEquipMasterTreasure={onEquipMasterTreasure}
          onProduceOrbs={onProduceOrbs}
          onCraftWeaponMaterial={onCraftWeaponMaterial}
          onUpgradeFormationWeapon={onUpgradeFormationWeapon}
          onJumpToCitadelTab={(tab) => jumpToDetailTab(tab)}
          onClose={() => setActiveChisoModal(null)}
        />
      )}

      {activeChisoModal === 'SEONO' && (
        <ChisoSeonoModal
          initialSection={seonoInitialSection}
          day={day}
          gold={gold}
          wood={wood}
          food={food}
          buildings={buildings}
          roster={roster}
          horses={horses}
          horseItems={horseItems}
          familyChronicle={familyChronicle}
          citadelDispatches={citadelDispatches}
          expeditionRationMode={expeditionRationMode}
          citadelPolicy={citadelPolicy}
          citadelReadinessStance={citadelReadinessStance}
          activeCitadelStratagemOp={activeCitadelStratagemOp}
          strategyTechLevels={strategyTechLevels}
          conqueredProvinceIds={conqueredProvinceIds}
          provinceStates={provinceStates}
          rebelliousProvinceIds={rebelliousProvinceIds}
          nationalPolicyId={nationalPolicyId}
          nationalPolicyCooldownDays={nationalPolicyCooldownDays}
          taxRateTier={taxRateTier}
          monarchHeroId={monarchHeroId}
          chancellorHeroId={chancellorHeroId}
          citadelCouncilStrategistId={citadelCouncilStrategistId}
          citadelPublicOrder={citadelPublicOrder}
          citadelPopularSupport={citadelPopularSupport}
          nationalMilitary={nationalMilitary}
          lastDailyLedger={lastDailyLedger}
          nationalOverview={nationalOverview}
          onAssignHeroDomesticJob={onAssignHeroDomesticJob}
          onAppointHighOffice={onAppointHighOffice}
          onEnactNationalPolicy={onEnactNationalPolicy}
          onChangeTaxRateTier={onChangeTaxRateTier}
          onConscriptTroops={onConscriptTroops}
          onDrillTroops={onDrillTroops}
          onAppointProvinceGovernor={onAppointProvinceGovernor}
          onUpgradeProvinceSector={onUpgradeProvinceSector}
          onPatrolProvince={onPatrolProvince}
          onPacifyProvince={onPacifyProvince}
          onDevelopProvince={onDevelopProvince}
          onEducateChildAtTaehak={onEducateChildAtTaehak}
          onAssignCitadelDispatch={onAssignCitadelDispatch}
          onCancelCitadelDispatch={onCancelCitadelDispatch}
          onChangeRationMode={onChangeRationMode}
          onChangeCitadelPolicy={onChangeCitadelPolicy}
          onChangeCitadelReadinessStance={onChangeCitadelReadinessStance}
          onLaunchCitadelStratagemOp={onLaunchCitadelStratagemOp}
          onSummonHorse={onSummonHorse}
          onRecruitOktokki={onRecruitOktokki}
          onCreateFirstCheonma={onCreateFirstCheonma}
          onFeedHorse={onFeedHorse}
          onFeedHorseWithFood={onFeedHorseWithFood}
          onFeedHorseSnack={onFeedHorseSnack}
          fullSave={fullSave}
          onReplenishHeroTroops={onReplenishHeroTroops}
          onReplenishAllHeroTroops={onReplenishAllHeroTroops}
          onCraftMunitions={onCraftMunitions}
          onTreatWoundedHero={onTreatWoundedHero}
          onReviveFallenHero={onReviveFallenHero}
          onOpenInteraction={() => onOpenTab?.('INTERACTION')}
          onJumpToCitadelTab={(tab) => jumpToDetailTab(tab)}
          onClose={() => setActiveChisoModal(null)}
        />
      )}

      {activeChisoModal === 'MARKET' && (
        <ChisoMarketModal
          day={day}
          gold={gold}
          fame={fame}
          refinementStones={refinementStones}
          classManuals={classManuals}
          giftWine={giftWine}
          horseItems={horseItems}
          buildings={buildings}
          onBuyItem={onBuyItem}
          onBuySupply={onBuySupply}
          onBuyHorseItem={onBuyHorseItem}
          onBuyHonorBundle={onBuyHonorBundle}
          onExecuteMerchantTrade={onExecuteMerchantTrade}
          onOpenArmory={onOpenTab ? () => onOpenTab('ARMORY') : undefined}
          onClose={() => setActiveChisoModal(null)}
        />
      )}

      {activeChisoModal === 'WAREHOUSE' && (
        <ChisoWarehouseModal
          gold={gold}
          wood={wood}
          iron={iron}
          stone={stone}
          food={food}
          herbs={herbs}
          refinementStones={refinementStones}
          promotionSeals={promotionSeals}
          classManuals={classManuals}
          giftWine={giftWine}
          recruitTickets={recruitTickets}
          masterBooks={masterBooks}
          warlordFactionTokens={warlordFactionTokens}
          trainingTokens={trainingTokens}
          inventory={inventory}
          roster={roster}
          heroMaterials={heroMaterials}
          citadelWorkshopMaterials={citadelWorkshopMaterials}
          weaponCraftMaterials={weaponCraftMaterials}
          masterTreasureMaterials={masterTreasureMaterials}
          orbBag={normalizedOrbBag}
          horseItems={horseItems}
          droppedMilitaryBooks={droppedMilitaryBooks}
          storedSkillBooks={storedSkillBooks}
          dismantledSkillFragments={dismantledSkillFragments}
          onEquipItem={onEquipItem}
          onConsumeMilitaryBook={onConsumeMilitaryBook}
          onUseStoredSkillBook={onUseStoredSkillBook}
          onDismantleSkillBook={onDismantleSkillBook}
          onDismantleAllNonLegendBooks={onDismantleAllNonLegendBooks}
          onConvertSkillFragments={onConvertSkillFragments}
          onOpenWarehouse={onOpenWarehouse}
          onClose={() => setActiveChisoModal(null)}
        />
      )}

      {showAllMenusModal && (() => {
        const paladinState = fullSave?.paladinSanctuary;
        const menuSections: Array<{
          id: Exclude<typeof allMenusCategory, 'ALL'>;
          group: string;
          accent: string;
          items: Array<{
            label: string;
            desc: string;
            badge?: string;
            icon: React.ReactNode;
            onClick: () => void;
          }>;
        }> = [
          {
            id: 'DOMESTIC',
            group: '내정 · 영토 · 경제',
            accent: '#F5CF6E',
            items: [
              {
                label: '치소 구획 · 시설 증축',
                desc: `관원 ${govMetrics.assignedCount}/${govMetrics.totalFacilities} · 14개 시설 인접 시너지·문명 방침`,
                badge: `Lv.${totalBuildingLv}`,
                icon: <MapPin className="w-4 h-4 text-[#F5CF6E]" />,
                onClick: () => jumpToDetailTab('MAP'),
              },
              {
                label: '통합 국정 (재정·충원·치료·부활)',
                desc: `직무 ${nationalOverview.assignedJobCount}명 · 부상자 치료·전사자 부활·군수 제작`,
                icon: <Landmark className="w-4 h-4 text-[#F5CF6E]" />,
                onClick: () => jumpToDetailTab('GOVERNANCE'),
              },
              {
                label: '영토 태수 · 순찰 · 안무 · 주 개발',
                desc: `점령 ${conqueredProvinceIds.length}/12주 · 치안 순찰·민심 안무·주 내정 Lv.1~5`,
                badge: `${conqueredProvinceIds.length}/12`,
                icon: <Flag className="w-4 h-4 text-[#7BE3B0]" />,
                onClick: () => jumpToDetailTab('GOVERNANCE'),
              },
              {
                label: '성채 도독부 (관직·타워·창고·방어전 시뮬)',
                desc: `장악 ${conqueredProvinceIds.length}/12성 · 태수/참모/도독 육성·화살타워·운영비·자동 방어전`,
                badge: `${conqueredProvinceIds.length}성`,
                icon: <Castle className="w-4 h-4 text-[#F5CF6E]" />,
                onClick: () => jumpToDetailTab('CASTLES'),
              },
              {
                label: '생산 · 세공 · 가구 공방',
                desc: '1차 채집·농사·목축 · 2차 세공·관저 가구 배치',
                icon: <Hammer className="w-4 h-4 text-[#7BE3B0]" />,
                onClick: () => jumpToDetailTab('INDUSTRY'),
              },
              {
                label: '요리 · 연회 · 생활공방',
                desc: '식·의·주·술·공예·의약·군수 생활 제작',
                icon: <Utensils className="w-4 h-4 text-[#E5B85C]" />,
                onClick: () => jumpToEconomy('LIFE_CRAFT', 'FOOD'),
              },
              {
                label: '상단 · 세금 정산 · 보급',
                desc: '상단 결산 · 요리→군량 전환 · 상단 특산 보급',
                icon: <Scale className="w-4 h-4 text-[#7BE3B0]" />,
                onClick: () => jumpToDetailTab('CARAVAN'),
              },
              {
                label: '태학 · 후계자 영재 교육',
                desc: `태학 Lv.${buildings.war_academy ?? 0} · 가문 후계자 경전·병법 교육`,
                icon: <BookOpen className="w-4 h-4 text-[#93C5FD]" />,
                onClick: () => {
                  setSeonoInitialSection('TAEHAK');
                  setActiveChisoModal('SEONO');
                },
              },
              {
                label: '생활 · 통합국정 (빠른 모달)',
                desc: '국정·태학·파견·지휘·마구간 한눈에 통합 관리',
                icon: <ScrollText className="w-4 h-4 text-[#BA85E8]" />,
                onClick: () => {
                  setSeonoInitialSection('GOVERNANCE');
                  setActiveChisoModal('SEONO');
                },
              },
            ],
          },
          {
            id: 'MILITARY',
            group: '군정 · 병영 · 외교',
            accent: '#FF9B7A',
            items: [
              {
                label: '정청 평정 · 삼공 · 업적 · 파견',
                desc: `일일 집무 ${completedAffairsCount + completedCouncilCount}/${CITADEL_AFFAIRS.length + CITADEL_COUNCIL_ORDERS.length} · 치소 방어전`,
                icon: <Briefcase className="w-4 h-4 text-[#99D6FF]" />,
                onClick: () => jumpToDetailTab('COUNCIL'),
              },
              {
                label: '군령 · 모략 · 조공 외교',
                desc: '전군 동원 태세 · 선제 화공/첩보 · 일일 조공 사절',
                icon: <Swords className="w-4 h-4 text-[#FF9B7A]" />,
                onClick: () => jumpToDetailTab('STRATEGY'),
              },
              ...(onOpenTab
                ? [
                    {
                      label: '12주 세력 외교 협상 · 조약',
                      desc: '제후 외교 협상 · 동맹/휴전 조약 체결·파기',
                      icon: <HeartHandshake className="w-4 h-4 text-[#5ED098]" />,
                      onClick: () => onOpenTab('INTERACTION'),
                    },
                  ]
                : []),
              {
                label: '치소 군정 특성강화',
                desc: `전군 특성 누적 Lv.${Object.values(rpgTraitLevels).reduce((s, v) => s + (v ?? 0), 0)} · 영구 병종/전투 패시브`,
                icon: <ShieldCheck className="w-4 h-4 text-[#66E3A6]" />,
                onClick: () => {
                  setCraftSubTab('RPG_TRAITS');
                  jumpToDetailTab('CRAFT');
                },
              },
              ...(onOpenTroopHallMode || onOpenTab
                ? [
                    {
                      label: '병영 · 정예병단 전당',
                      desc: '특수 정예병단 해금·편성·훈련·강화',
                      icon: <Shield className="w-4 h-4 text-[#66A6E3]" />,
                      onClick: () =>
                        onOpenTroopHallMode
                          ? onOpenTroopHallMode('TROOP', 'SPECIAL')
                          : onOpenTab?.('TROOP_HALL'),
                    },
                    {
                      label: '대성당 · 성기사 성소',
                      desc: paladinState?.unlocked
                        ? `축성 Lv.${paladinState.consecrationLevel} · 성약·성유물`
                        : '미개방 (병영에서 조건 확인·개방)',
                      badge: paladinState?.unlocked ? `Lv.${paladinState.consecrationLevel}` : '성소',
                      icon: <Church className="w-4 h-4 text-[#F5D689]" />,
                      onClick: () =>
                        onOpenTroopHallMode
                          ? onOpenTroopHallMode('TROOP', 'SPECIAL')
                          : onOpenTab?.('TROOP_HALL'),
                    },
                    {
                      label: '군기 재련 · 극한 각성',
                      desc: '전략 군기 해금·옵션 재련·극한 각성',
                      icon: <Flag className="w-4 h-4 text-[#F5B041]" />,
                      onClick: () =>
                        onOpenTroopHallMode
                          ? onOpenTroopHallMode('FLAG')
                          : onOpenTab?.('TROOP_HALL'),
                    },
                    {
                      label: '전설 비기 · 비전 병법 전당',
                      desc: '전설 비기 해금·장착·숙련 강화',
                      icon: <BookOpen className="w-4 h-4 text-[#C084FC]" />,
                      onClick: () =>
                        onOpenTroopHallMode
                          ? onOpenTroopHallMode('BOOK')
                          : onOpenTab?.('TROOP_HALL'),
                    },
                    {
                      label: '관인 재련 · 극한 각성',
                      desc: '지휘관 관인 해금·옵션 재련·극한 각성',
                      icon: <Medal className="w-4 h-4 text-[#FFE4A0]" />,
                      onClick: () =>
                        onOpenTroopHallMode
                          ? onOpenTroopHallMode('SEAL')
                          : onOpenTab?.('TROOP_HALL'),
                    },
                  ]
                : []),
              ...(onOpenTrainingSubTab || onOpenTab
                ? [
                    {
                      label: '연무장 · 능력치 상점 · 진형 전수',
                      desc: '전투 훈련·훈련 시장 상자/교환·진형 조각 제작',
                      icon: <Target className="w-4 h-4 text-[#F5B041]" />,
                      onClick: () =>
                        onOpenTrainingSubTab
                          ? onOpenTrainingSubTab('COURTYARD')
                          : onOpenTab?.('TRAINING_GROUND'),
                    },
                  ]
                : []),
              ...(onOpenUnification
                ? [
                    {
                      label: '12주 천하통일 지도 · 정벌',
                      desc: `점령 ${conqueredProvinceIds.length}/12주 · 반란 진압·조공·정벌`,
                      icon: <Compass className="w-4 h-4 text-[#5ED098]" />,
                      onClick: () => onOpenUnification(),
                    },
                  ]
                : []),
              ...(onOpenTab
                ? [
                    {
                      label: '장수 육성 · 편성 · 명장 보물',
                      desc: '보유 무장 능력치·장비·스킬·보물 일괄 관리',
                      icon: <Users className="w-4 h-4 text-[#99D6FF]" />,
                      onClick: () => onOpenTab('ROSTER'),
                    },
                  ]
                : []),
            ],
          },
          {
            id: 'CRAFT',
            group: '공방 · 제작 · 특수 강화',
            accent: '#7BE3B0',
            items: [
              {
                label: '군기 · 명장보물 · 신화강화 공방',
                desc: `명장 보물 ${masterTreasures.length}점(일괄 자동장착) · 진해 창룡선·신화 강화`,
                badge: `${masterTreasures.length}`,
                icon: <Hammer className="w-4 h-4 text-[#E5B85C]" />,
                onClick: () => {
                  setCraftSubTab('WORKSHOP');
                  jumpToDetailTab('CRAFT');
                },
              },
              {
                label: '치소 특수 진형 전당',
                desc: `해금 ${CITADEL_SPECIAL_FORMATIONS.filter((f) => unlockedFormations.includes(f)).length}/${CITADEL_SPECIAL_FORMATIONS.length} · 진형 비전 전수`,
                icon: <Sparkles className="w-4 h-4 text-[#FF9B7A]" />,
                onClick: () => {
                  setCraftSubTab('SPECIAL_FORMATIONS');
                  jumpToDetailTab('CRAFT');
                },
              },
              {
                label: '천공 극살 제련방',
                desc: `극살 병기 ${FORMATION_WEAPON_DEFS.filter((w) => formationWeaponGeuksal[w.id]).length}/${FORMATION_WEAPON_DEFS.length} · 진형 병기 초월 제련`,
                icon: <Flame className="w-4 h-4 text-[#F59E0B]" />,
                onClick: () => {
                  setCraftSubTab('GEUKSAL');
                  jumpToDetailTab('CRAFT');
                },
              },
              {
                label: '제작 공방 (빠른 제작 모달)',
                desc: '도안 검색 · 명장보물 · 생활 · 보주 통합 제작',
                icon: <Wand2 className="w-4 h-4 text-[#BA85E8]" />,
                onClick: () => {
                  setGijingakInitialSection('WORKSHOP');
                  setActiveChisoModal('GIJINGAK');
                },
              },
              ...(onOpenWarehouse || onOpenTab
                ? [
                    {
                      label: '장비 강화 · 명문 각인 · 일괄 분해',
                      desc: '전체 창고에서 장비 강화·명문 각인·일반/희귀 일괄 분해',
                      icon: <Zap className="w-4 h-4 text-[#F5CF6E]" />,
                      onClick: () =>
                        onOpenWarehouse ? onOpenWarehouse('EQUIPMENT') : onOpenTab?.('WAREHOUSE'),
                    },
                  ]
                : []),
              {
                label: '병서고 · 비전설 병서 일괄 분해',
                desc: '보유 병서 수련 · 스킬 비서 전수 · 조각 변환·일괄 분해',
                icon: <BookOpen className="w-4 h-4 text-[#FF9E7D]" />,
                onClick: () => setActiveChisoModal('WAREHOUSE'),
              },
              ...(onOpenTab
                ? [
                    {
                      label: '성물전 (성물 강화 · 승급 · 각인)',
                      desc: '고대 성물 강화·최대 강화·각인 옵션 굴림/잠금',
                      icon: <Gem className="w-4 h-4 text-[#C084FC]" />,
                      onClick: () => onOpenTab('RELIC_HALL'),
                    },
                  ]
                : []),
              {
                label: '국기 · 치소 기술 전수 · 패도 연구',
                desc: `패도 연구 ${totalTechLevel}/${maxTechLevel} · 기술 전수·관원 배속`,
                icon: <Crown className="w-4 h-4 text-[#F2C15A]" />,
                onClick: () => {
                  setGukgiInitialTab('GUKGI1');
                  setActiveChisoModal('GUKGI');
                },
              },
              {
                label: '국기 군정 · 상단 혜택 강화',
                desc: '세금·상단·치소 영구 패시브 혜택 강화',
                icon: <Scale className="w-4 h-4 text-[#7BE3B0]" />,
                onClick: () => {
                  setGukgiInitialTab('BENEFIT');
                  setActiveChisoModal('GUKGI');
                },
              },
            ],
          },
          {
            id: 'MARKET_SYS',
            group: '시장 · 창고 · 가문 · 시스템',
            accent: '#99D6FF',
            items: [
              {
                label: '치소 전용 상점',
                desc: '치소 은화·특산 상품 구매',
                icon: <Store className="w-4 h-4 text-[#F5D689]" />,
                onClick: () => jumpToEconomy('CHISO_SHOP'),
              },
              {
                label: '12주 지역 특산 시장',
                desc: '지역별 특산품 시세 매매·교역',
                icon: <Compass className="w-4 h-4 text-[#99D6FF]" />,
                onClick: () => jumpToEconomy('REGIONAL_MARKET'),
              },
              {
                label: '천하 경매장',
                desc: '물품 출품 · 입찰 · 즉시 구매',
                icon: <Coins className="w-4 h-4 text-[#F5B041]" />,
                onClick: () => jumpToEconomy('AUCTION_HOUSE'),
              },
              {
                label: '군사 시장 (한정·일반·위명)',
                desc: '한정 군수·장비·위명 상점·상단 특약 교역',
                icon: <Store className="w-4 h-4 text-[#F5B041]" />,
                onClick: () => setActiveChisoModal('MARKET'),
              },
              {
                label: '치소 창고 · 비치소 · 병서고',
                desc: '자원·장비 장착·병서·스킬비서 학습/분해',
                icon: <Package className="w-4 h-4 text-[#99D6FF]" />,
                onClick: () => setActiveChisoModal('WAREHOUSE'),
              },
              {
                label: '치소 마구간 · 자동 급여 · 특훈',
                desc: `군마 ${horses.length}/${getMaxStableCapacity(buildings)}필 · 진화·마구·사료 비축`,
                icon: <Sparkles className="w-4 h-4 text-[#F5D689]" />,
                onClick: () => jumpToDetailTab('STABLE'),
              },
              ...(onOpenPetModal
                ? [
                    {
                      label: '영수 펫 육성',
                      desc: '전군 가호 · 시간 보급 · 성장 마일스톤',
                      icon: <HeartPulse className="w-4 h-4 text-[#C084FC]" />,
                      onClick: () => onOpenPetModal(),
                    },
                  ]
                : []),
              ...(onOpenTab
                ? [
                    {
                      label: '보물 · 룰렛 · 성혼보주 상점',
                      desc: '전체 상점(Armory) 화면 이동',
                      icon: <Coins className="w-4 h-4 text-[#F5CF6E]" />,
                      onClick: () => onOpenTab('ARMORY'),
                    },
                    {
                      label: '인연 교류 · 가문 2세 · 혼인 · 유니온',
                      desc: '장수 호감도·결혼·후계자·유니온 격자/크리스탈',
                      icon: <HeartHandshake className="w-4 h-4 text-[#F472B6]" />,
                      onClick: () => onOpenTab('INTERACTION'),
                    },
                  ]
                : []),
              ...(onOpenSeasonalEvents
                ? [
                    {
                      label: '계절 이벤트 · 출석 · 룰렛',
                      desc: unclaimedSeasonalEventCount > 0 ? `수령 가능 ${unclaimedSeasonalEventCount}건` : '시즌 이벤트 현황',
                      badge: unclaimedSeasonalEventCount > 0 ? `+${unclaimedSeasonalEventCount}` : undefined,
                      icon: <Gift className="w-4 h-4 text-[#FF9E7D]" />,
                      onClick: () => onOpenSeasonalEvents(),
                    },
                  ]
                : []),
              ...(onOpenTechModal
                ? [
                    {
                      label: '패도 연구실',
                      desc: `기술 레벨 ${totalTechLevel}/${maxTechLevel}`,
                      icon: <Compass className="w-4 h-4 text-[#7CC3F7]" />,
                      onClick: () => onOpenTechModal(),
                    },
                  ]
                : []),
              ...(onOpenRecruit
                ? [
                    {
                      label: '명장 모집 · 승급',
                      desc: `등용패 ${recruitTickets}장 보유`,
                      icon: <ScrollText className="w-4 h-4 text-[#FFE4A0]" />,
                      onClick: () => onOpenRecruit(),
                    },
                  ]
                : []),
              ...(onOpenQuests
                ? [
                    {
                      label: '군공 · 일일 임무 · 업적',
                      desc: claimableRewardsCount > 0 ? `보상 ${claimableRewardsCount}건 수령 가능` : '임무 진행 현황',
                      badge: claimableRewardsCount > 0 ? `+${claimableRewardsCount}` : undefined,
                      icon: <Trophy className="w-4 h-4 text-[#F5CF6E]" />,
                      onClick: () => onOpenQuests(),
                    },
                  ]
                : []),
              ...(onOpenLedger
                ? [
                    {
                      label: '군부 전적 · 저장 관리',
                      desc: '전투 기록·JSON 백업/불러오기',
                      icon: <Trophy className="w-4 h-4 text-[#6BB5F5]" />,
                      onClick: () => onOpenLedger(),
                    },
                  ]
                : []),
              ...(onOpenCodex
                ? [
                    {
                      label: '천하 병법 · 컬렉션 도감',
                      desc: '전집 보너스·스킬·상성 표',
                      icon: <BookOpen className="w-4 h-4 text-[#5ED098]" />,
                      onClick: () => onOpenCodex('COLLECTION'),
                    },
                  ]
                : []),
              ...(onOpenWarCouncil
                ? [
                    {
                      label: '참모실 브리핑',
                      desc: '일일 전략 요약·우선 행동 안내',
                      icon: <Compass className="w-4 h-4 text-[#FDE047]" />,
                      onClick: () => onOpenWarCouncil(),
                    },
                  ]
                : []),
              ...(onOpenCommandModal
                ? [
                    {
                      label: '주공 지휘실 (음향·운세)',
                      desc: '배경음악·효과음·오늘의 천운',
                      icon: <Settings className="w-4 h-4 text-[#DFCAA2]" />,
                      onClick: () => onOpenCommandModal(),
                    },
                  ]
                : []),
              ...(onOpenPatchNotes
                ? [
                    {
                      label: '패치노트 · 업데이트 연대기',
                      desc: unreadPatchCount > 0 ? `미확인 ${unreadPatchCount}건` : '전체 패치 기록 보기',
                      badge: unreadPatchCount > 0 ? `N` : undefined,
                      icon: <Bell className="w-4 h-4 text-[#F5D689]" />,
                      onClick: () => onOpenPatchNotes(),
                    },
                  ]
                : []),
              ...(onOpenTab
                ? [
                    {
                      label: '백과사전',
                      desc: '시스템·병종·오행 상세 안내',
                      icon: <BookOpen className="w-4 h-4 text-[#CBB89C]" />,
                      onClick: () => onOpenTab('ENCYCLOPEDIA'),
                    },
                  ]
                : []),
            ],
          },
        ];

        const q = allMenusQuery.trim().toLowerCase();
        const visibleSections = menuSections
          .filter((sec) => allMenusCategory === 'ALL' || sec.id === allMenusCategory)
          .map((sec) => ({
            ...sec,
            items: q
              ? sec.items.filter(
                  (it) =>
                    it.label.toLowerCase().includes(q) ||
                    it.desc.toLowerCase().includes(q) ||
                    sec.group.toLowerCase().includes(q)
                )
              : sec.items,
          }))
          .filter((sec) => sec.items.length > 0);
        const totalCount = menuSections.reduce((sum, s) => sum + s.items.length, 0);

        return (
          <div
            onClick={() => setShowAllMenusModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-2 sm:p-4"
          >
            <div
              data-testid="chiso-all-menus-modal"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl max-h-[92%] flex flex-col rounded-2xl bg-gradient-to-b from-[#2A1F16] via-[#1F1610] to-[#16100B] border-2 border-[#A6814C] shadow-[0_24px_64px_rgba(0,0,0,0.9)] overflow-hidden text-[#F4E6CE]"
            >
              <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-[#241A12] via-[#3A2B1D] to-[#241A12] border-b border-[#7B5D38]">
                <div className="flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-[#F5CF6E]" />
                  <h2 className="text-sm sm:text-base font-extrabold text-[#FFE9BE] font-display">
                    치소 통합 메뉴판 · 전체 기능 디렉터리
                  </h2>
                  <span className="text-[11px] font-mono-num text-[#DFCAA2] bg-[#1A130D] border border-[#6E5332] px-2 py-0.5 rounded-full">
                    {totalCount}개 메뉴
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllMenusModal(false)}
                  className="px-2.5 py-1 rounded-lg bg-[#3A2B1D] hover:bg-[#4F3B27] border border-[#8D6E45] text-xs font-bold text-[#FFE5A8] cursor-pointer"
                >
                  닫기
                </button>
              </div>

              {/* Category Filter Bar & Search */}
              <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-4 py-2.5 bg-[#1B130D] border-b border-[#4A3826]">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
                  {(
                    [
                      { id: 'ALL', label: `전체 (${totalCount})` },
                      { id: 'DOMESTIC', label: `내정·영토 (${menuSections[0].items.length})` },
                      { id: 'MILITARY', label: `군정·병영 (${menuSections[1].items.length})` },
                      { id: 'CRAFT', label: `공방·제작 (${menuSections[2].items.length})` },
                      { id: 'MARKET_SYS', label: `시장·연계 (${menuSections[3].items.length})` },
                    ] as const
                  ).map((cat) => {
                    const active = allMenusCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        data-testid={`chiso-menu-cat-${cat.id.toLowerCase()}`}
                        onClick={() => setAllMenusCategory(cat.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer border transition-all ${
                          active
                            ? 'bg-gradient-to-b from-[#6B502F] to-[#46321B] border-[#DFB468] text-[#FFF0CA]'
                            : 'bg-[#261C14] border-[#533F29] text-[#C8B290] hover:text-[#FFE9C2]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
                <div className="relative flex-1 min-w-[160px] max-w-[260px]">
                  <Search className="w-3.5 h-3.5 text-[#A89272] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={allMenusQuery}
                    onChange={(e) => setAllMenusQuery(e.target.value)}
                    placeholder="메뉴 검색 (예: 각인, 성소, 순찰)"
                    className="w-full pl-8 pr-2.5 py-1 rounded-lg bg-[#140E09] border border-[#5D462B] focus:border-[#D4A853] outline-none text-xs text-[#FFF0CE] placeholder:text-[#8E7A60]"
                  />
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-4">
                {visibleSections.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[#B7A07D]">
                    검색 조건에 맞는 메뉴가 없습니다.
                  </div>
                ) : (
                  visibleSections.map((section) => (
                    <div key={section.id} className="space-y-2">
                      <div
                        className="text-xs font-extrabold flex items-center gap-2 border-b border-[#4A3826] pb-1"
                        style={{ color: section.accent }}
                      >
                        <span>{section.group}</span>
                        <span className="text-[10.5px] font-mono-num text-[#B7A07D]">
                          ({section.items.length})
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {section.items.map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => {
                              setShowAllMenusModal(false);
                              item.onClick();
                            }}
                            className="p-2.5 rounded-xl bg-[#241A12] hover:bg-[#35261A] border border-[#5D462B] hover:border-[#D4A853] text-left flex items-start gap-2.5 cursor-pointer transition-all"
                          >
                            <span className="w-8 h-8 rounded-lg bg-[#17110C] border border-[#4D3A24] flex items-center justify-center shrink-0">
                              {item.icon}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-xs font-extrabold text-[#FFF0CE] truncate">
                                  {item.label}
                                </span>
                                {item.badge && (
                                  <span className="shrink-0 px-1.5 py-0.2 rounded bg-[#4A3318] border border-[#B88940]/70 text-[9.5px] font-mono-num font-bold text-[#FFE29E]">
                                    {item.badge}
                                  </span>
                                )}
                              </div>
                              <div className="text-[10.5px] text-[#C8B290] line-clamp-1 mt-0.5">
                                {item.desc}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );

  const isOneScreenCitadel = !compact || compactLandscape;

  return (
    <div
      className={
        isOneScreenCitadel
          ? 'flex-1 min-h-0 h-full flex flex-col gap-1.5 overflow-hidden'
          : 'space-y-2'
      }
    >
      {/* Top View Switcher: 치소 조감도 | 치소 정청 상세 */}
      <div
        className={`shrink-0 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#18130E] border border-[#5D462B] ${
          compactLandscape ? 'px-2.5 py-1' : 'px-3 py-1.5'
        }`}
      >
        <div className="flex items-center gap-1.5 shrink-0">
          {(
            [
              { id: 'PANORAMA', label: '치소 조감도', icon: <Castle className="w-3.5 h-3.5" /> },
              { id: 'DETAIL', label: '치소 정청 상세', icon: <Briefcase className="w-3.5 h-3.5" /> },
            ] as const
          ).map((mode) => {
            const active = chisoViewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                data-testid={`chiso-mode-${mode.id.toLowerCase()}`}
                onClick={() => setChisoViewMode(mode.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  compactLandscape ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
                } ${
                  active
                    ? 'bg-gradient-to-b from-[#DFB45C] to-[#AA7C2F] text-[#17110A] border border-[#F5D68E]/80 shadow'
                    : 'bg-[#231B14] border border-[#4D3B28] text-[#CAB596] hover:text-[#FFF0CE]'
                }`}
              >
                {mode.icon}
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        <div
          className={`flex items-center gap-1.5 @xl:gap-2 font-mono-num text-[#DFCAA2] whitespace-nowrap shrink-0 ${
            compactLandscape ? 'text-[11px]' : 'text-xs'
          }`}
        >
          <span className="font-bold text-[#FFE4A0]">{castleRankInfo.current.title}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">총 치소 Lv.{totalBuildingLv}</span>
          <span aria-hidden="true">·</span>
          <span style={{ color: govMetrics.seasonInfo.themeColor }}>
            {govMetrics.seasonInfo.label}
          </span>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* VIEW 1: 치소 조감도 (클래식 파노라마 치소 화면)                       */}
      {/* ===================================================================== */}
      {chisoViewMode === 'PANORAMA' && (
        <div
          data-testid="chiso-panorama-stage"
          className={`relative overflow-hidden rounded-2xl border-2 border-[#7E613B] bg-[#16120E] shadow-[0_24px_60px_rgba(0,0,0,0.8)] select-none flex flex-col justify-between ${
            isOneScreenCitadel ? 'flex-1 min-h-0' : 'min-h-[480px]'
          }`}
        >
          {(showSettingsMenu || showBenefitMenu) && (
            <button
              type="button"
              aria-label="메뉴 닫기"
              onClick={() => {
                setShowSettingsMenu(false);
                setShowBenefitMenu(false);
              }}
              className="absolute inset-0 z-10 cursor-default bg-transparent"
            />
          )}
          {/* Full-bleed Panoramic Three Kingdoms Fortress Art */}
          <SmartImg
            src={BACKDROP_CITADEL}
            alt="치소 전경"
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(16,12,8,0.72) 0%, rgba(16,12,8,0.14) 28%, rgba(16,12,8,0.16) 72%, rgba(12,9,6,0.86) 100%)',
            }}
          />

          {/* Top HUD Row */}
          <div
            className={`relative z-20 flex flex-wrap @lg:flex-nowrap items-start justify-between ${
              compactLandscape ? 'gap-1.5 px-2.5 pt-1.5 pb-0.5' : 'gap-2.5 p-3 @xl:p-4'
            }`}
          >
            {/* Top-Left: Commander Portrait + Nameplate + 3 Quick Buttons */}
            <div className="flex items-start gap-2 @xl:gap-2.5 min-w-0 shrink-0">
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => leadHero && inspectHero(leadHero.id)}
                  disabled={!leadHero}
                  title={leadHeroTpl ? `${leadHeroTpl.name} 상세 정보 보기` : undefined}
                  className={`${
                    compactLandscape
                      ? 'w-12 h-12'
                      : 'w-14 h-14 @xl:w-[70px] @xl:h-[70px]'
                  } rounded-full border-2 border-[#DFB464] hover:border-[#FFF0B8] bg-[#1C140E] overflow-hidden shadow-[0_6px_18px_rgba(0,0,0,0.75)] ${
                    leadHero ? 'cursor-pointer transition-transform hover:scale-105' : ''
                  }`}
                >
                  <SmartImg
                    src={commanderPortraitUrl}
                    alt={leadHeroTpl?.name ?? '주공'}
                    loading="eager"
                    style={getPortraitImgStyle(commanderPortraitUrl, 'square')}
                    className="w-full h-full object-cover"
                  />
                </button>
                <button
                  type="button"
                  aria-label="치소 설정"
                  onClick={() => {
                    setShowBenefitMenu(false);
                    setShowSettingsMenu((v) => !v);
                  }}
                  className="absolute -bottom-1 -left-1 w-7 h-7 rounded-full bg-[#3A2B1D] hover:bg-[#523B26] border border-[#C89B54] text-[#FFE5A8] flex items-center justify-center cursor-pointer shadow"
                >
                  <Settings className="w-3.5 h-3.5" />
                </button>

                {showSettingsMenu && (
                  <div className="absolute left-0 top-14 @xl:top-[76px] z-40 w-52 rounded-xl bg-[#241A12]/95 border border-[#8D6E45] p-2.5 shadow-2xl space-y-1.5 text-xs">
                    <div className="font-bold text-[#FFE5A8] pb-1 border-b border-[#4D3B28]">
                      치소 환경 설정
                    </div>
                    {onToggleSoundMuted && (
                      <button
                        type="button"
                        onClick={onToggleSoundMuted}
                        className="w-full px-2.5 py-2 rounded bg-[#33261A] hover:bg-[#463423] text-left flex items-center justify-between cursor-pointer"
                      >
                        <span>배경·효과음</span>
                        <span className="font-bold text-[#7BE3B0]">
                          {soundMuted ? '음소거' : '켜짐'}
                        </span>
                      </button>
                    )}
                    {onToggleForcedLandscape && (
                      <button
                        type="button"
                        onClick={onToggleForcedLandscape}
                        className="w-full px-2.5 py-2 rounded bg-[#33261A] hover:bg-[#463423] text-left flex items-center justify-between cursor-pointer"
                      >
                        <span>가로 고정 모드</span>
                        <span className="font-bold text-[#F5D689]">
                          {forcedLandscape ? '고정' : '자동'}
                        </span>
                      </button>
                    )}
                    {onOpenCommandModal && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowSettingsMenu(false);
                          onOpenCommandModal();
                        }}
                        className="w-full px-2.5 py-2 rounded bg-[#33261A] hover:bg-[#463423] text-left text-[#FFE5A8] font-bold cursor-pointer"
                      >
                        주공 지휘실 (음향·운세)
                      </button>
                    )}
                    {onOpenPatchNotes && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowSettingsMenu(false);
                          onOpenPatchNotes();
                        }}
                        className="w-full px-2.5 py-2 rounded bg-[#33261A] hover:bg-[#463423] text-left flex items-center justify-between text-[#DFCAA2] font-bold cursor-pointer"
                      >
                        <span>패치노트</span>
                        {unreadPatchCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#C7382C] text-[9px] font-black text-white">
                            {unreadPatchCount}
                          </span>
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setShowSettingsMenu(false);
                        setShowAllMenusModal(true);
                      }}
                      className="w-full px-2.5 py-2 rounded bg-[#33261A] hover:bg-[#463423] text-left text-[#7BE3B0] font-bold cursor-pointer"
                    >
                      치소 전체 메뉴 열기
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowSettingsMenu(false);
                        setChisoViewMode('DETAIL');
                      }}
                      className="w-full px-2.5 py-2 rounded bg-[#33261A] hover:bg-[#463423] text-left text-[#99D6FF] font-bold cursor-pointer"
                    >
                      정청 상세 관리 →
                    </button>
                  </div>
                )}
              </div>

              <div className={compactLandscape ? 'space-y-1' : 'space-y-1.5 pt-0.5'}>
                <div
                  className={`${
                    compactLandscape ? 'px-2.5 py-0.5' : 'px-3 py-1'
                  } rounded-r-lg bg-gradient-to-r from-[#2D2116]/95 to-[#1E160E]/85 border border-[#8C6A3D]/80 shadow`}
                >
                  <div
                    className={`flex items-center gap-2 font-extrabold text-[#FFF0CE] whitespace-nowrap ${
                      compactLandscape ? 'text-[11px]' : 'text-xs'
                    }`}
                  >
                    <span>{leadHeroTpl ? `${leadHeroTpl.name} · 주공 치소` : '주공 치소'}</span>
                    <span className="font-mono-num text-[#F2C15A] tabular-nums">
                      Lv.{totalBuildingLv}
                    </span>
                  </div>
                  <div className="text-[10.5px] text-[#DFCAA2] font-mono-num tabular-nums whitespace-nowrap">
                    {castleRankInfo.current.title} · 치안 {govMetrics.publicOrder} · 민심{' '}
                    {govMetrics.popularSupport} ·{' '}
                    <span style={{ color: getThreeKingdomsSeason(day).accentColor }}>
                      {getThreeKingdomsSeason(day).label}({getThreeKingdomsSeason(day).hanja})
                    </span>
                  </div>
                </div>

                {/* Quick Buttons under nameplate */}
                <div className="flex items-center gap-1.5 max-w-[78vw] @lg:max-w-[540px] @2xl:max-w-none overflow-x-auto no-scrollbar pb-0.5">
                  <button
                    type="button"
                    data-testid="chiso-quick-council"
                    onClick={() => jumpToDetailTab('COUNCIL')}
                    className="px-2 @xl:px-2.5 py-1 rounded bg-[#2B2016]/92 hover:bg-[#3F2E1F] border border-[#8C6A3D] text-[11px] font-bold text-[#FFE7B3] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer shadow"
                  >
                    <Castle className="w-3 h-3 text-[#F2C15A]" />
                    <span>정청</span>
                  </button>
                  <button
                    type="button"
                    data-testid="chiso-quick-market"
                    onClick={() => setActiveChisoModal('MARKET')}
                    className="px-2 @xl:px-2.5 py-1 rounded bg-[#2B2016]/92 hover:bg-[#3F2E1F] border border-[#8C6A3D] text-[11px] font-bold text-[#F5B041] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer shadow"
                  >
                    <Store className="w-3 h-3 text-[#F5B041]" />
                    <span>시장</span>
                  </button>
                  <button
                    type="button"
                    data-testid="chiso-quick-warehouse"
                    onClick={() => setActiveChisoModal('WAREHOUSE')}
                    className="px-2 @xl:px-2.5 py-1 rounded bg-[#2B2016]/92 hover:bg-[#3F2E1F] border border-[#8C6A3D] text-[11px] font-bold text-[#A5D8FF] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer shadow"
                  >
                    <Package className="w-3 h-3 text-[#7CC3F7]" />
                    <span>창고</span>
                  </button>
                  <button
                    type="button"
                    data-testid="chiso-quick-ledger"
                    onClick={() => onOpenLedger?.()}
                    className="px-2 @xl:px-2.5 py-1 rounded bg-[#2B2016]/92 hover:bg-[#3F2E1F] border border-[#8C6A3D] text-[11px] font-bold text-[#99D6FF] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer shadow"
                  >
                    <Trophy className="w-3 h-3 text-[#6BB5F5]" />
                    <span>전적</span>
                  </button>
                  <button
                    type="button"
                    data-testid="chiso-quick-codex"
                    onClick={() => onOpenCodex?.('COLLECTION')}
                    className="px-2 @xl:px-2.5 py-1 rounded bg-[#2B2016]/92 hover:bg-[#3F2E1F] border border-[#8C6A3D] text-[11px] font-bold text-[#7BE3B0] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer shadow"
                  >
                    <BookOpen className="w-3 h-3 text-[#5ED098]" />
                    <span>도감</span>
                  </button>
                  <button
                    type="button"
                    data-testid="chiso-quick-kitchen"
                    onClick={() => jumpToEconomy('LIFE_CRAFT', 'FOOD')}
                    className="px-2 @xl:px-2.5 py-1 rounded bg-[#2B2016]/92 hover:bg-[#3F2E1F] border border-[#8C6A3D] text-[11px] font-bold text-[#F5D689] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer shadow"
                  >
                    <Utensils className="w-3 h-3 text-[#E5B85C]" />
                    <span>요리·연회</span>
                  </button>
                  <button
                    type="button"
                    data-testid="chiso-quick-homestead"
                    onClick={() => setActiveTab('HOMESTEAD')}
                    className="px-2 @xl:px-2.5 py-1 rounded bg-[#232013]/92 hover:bg-[#3A331C] border border-[#C99B42] text-[11px] font-bold text-[#FFE9BE] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer shadow"
                  >
                    <Wheat className="w-3 h-3 text-[#F5C56B]" />
                    <span>생활목장</span>
                  </button>
                  {onOpenPetModal && (
                    <button
                      type="button"
                      data-testid="chiso-quick-pet"
                      onClick={onOpenPetModal}
                      className="px-2 @xl:px-2.5 py-1 rounded bg-[#2B1A40]/92 hover:bg-[#3B2358] border border-[#8B5CF6] text-[11px] font-bold text-[#E9D5FF] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer shadow"
                    >
                      <HeartPulse className="w-3 h-3 text-[#C084FC]" />
                      <span>펫</span>
                    </button>
                  )}
                  {onOpenWarCouncil && (
                    <button
                      type="button"
                      data-testid="chiso-quick-council-briefing"
                      onClick={() => onOpenWarCouncil()}
                      className="px-2 @xl:px-2.5 py-1 rounded bg-[#2B2016]/92 hover:bg-[#3F2E1F] border border-[#C99B42] text-[11px] font-bold text-[#FDE68A] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer shadow"
                    >
                      <Compass className="w-3 h-3 text-[#FDE047]" />
                      <span>참모실</span>
                    </button>
                  )}
                  <button
                    type="button"
                    data-testid="chiso-quick-all-menus"
                    onClick={() => setShowAllMenusModal(true)}
                    className="px-2 @xl:px-2.5 py-1 rounded bg-gradient-to-b from-[#593F22] to-[#342312] hover:brightness-110 border border-[#E7BC66] text-[11px] font-extrabold text-[#FFF3D4] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer shadow"
                  >
                    <LayoutGrid className="w-3 h-3 text-[#F5CF6E]" />
                    <span>전체 메뉴</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Top-Right: Currencies + 6 Action Icons + 군웅축록 Banner */}
            <div
              className={`flex flex-col items-stretch @lg:items-end min-w-0 ${
                compactLandscape ? 'gap-1.5' : 'gap-2'
              }`}
            >
              {/* Resource Counter Bar */}
              <div className="flex flex-wrap items-center justify-start @lg:justify-end gap-1 @xl:gap-1.5">
                {[
                  {
                    label: '은화',
                    val: gold,
                    icon: <Coins className="w-3 h-3 @xl:w-3.5 @xl:h-3.5 text-[#F2C15A]" />,
                    plus: () => {
                      setSeonoInitialSection('GOVERNANCE');
                      setActiveChisoModal('SEONO');
                    },
                  },
                  {
                    label: '제련석',
                    val: refinementStones,
                    icon: <Sparkles className="w-3 h-3 @xl:w-3.5 @xl:h-3.5 text-[#7BE3B0]" />,
                    plus: () => {
                      setGijingakInitialSection('MYTHIC');
                      setActiveChisoModal('GIJINGAK');
                    },
                  },
                  {
                    label: '등용패',
                    val: recruitTickets,
                    icon: <ScrollText className="w-3 h-3 @xl:w-3.5 @xl:h-3.5 text-[#6BB5F5]" />,
                    plus: () => onOpenRecruit?.(),
                  },
                  {
                    label: '군량',
                    val: food,
                    icon: <Wheat className="w-3 h-3 @xl:w-3.5 @xl:h-3.5 text-[#E5B85C]" />,
                    plus: () => {
                      setGijingakInitialSection('LIFE');
                      setActiveChisoModal('GIJINGAK');
                    },
                  },
                ].map((res) => (
                  <button
                    key={res.label}
                    type="button"
                    onClick={res.plus}
                    aria-label={`${res.label} 이동`}
                    className={`inline-flex items-center gap-1 @xl:gap-1.5 pl-1.5 pr-1 rounded bg-[#211811]/92 hover:bg-[#332418] border border-[#725737] font-mono-num text-[#FFF0CE] shadow whitespace-nowrap cursor-pointer transition-colors ${
                      compactLandscape ? 'py-0.5 text-[11px]' : 'py-0.5 @xl:py-1 text-[11px] @xl:text-xs'
                    }`}
                  >
                    {res.icon}
                    <strong className="tabular-nums">{res.val.toLocaleString()}</strong>
                    <span className="w-4 h-4 rounded bg-[#4A3621] text-[#FFE4A0] text-[11px] font-black leading-none flex items-center justify-center">
                      +
                    </span>
                  </button>
                ))}
              </div>

              {/* 5 Action Icons (서황편 / 혜택 / 전령 / 임무 / 이벤트) */}
              <div className="relative flex items-center justify-between @lg:justify-end gap-1 @xl:gap-1.5 overflow-x-auto no-scrollbar">
                {[
                  {
                    id: 'seohwang',
                    label: '서황편',
                    icon: <Compass className="w-3.5 h-3.5 @xl:w-4 @xl:h-4 text-[#F2C15A]" />,
                    onClick: () => setActiveChisoModal('GUKGI'),
                  },
                  {
                    id: 'benefit',
                    label: '혜택',
                    badge: accumulatedSupplyDays > 0 ? `${accumulatedSupplyDays}` : undefined,
                    icon: <Gift className="w-3.5 h-3.5 @xl:w-4 @xl:h-4 text-[#7BE3B0]" />,
                    onClick: () => {
                      setShowSettingsMenu(false);
                      setShowBenefitMenu((v) => !v);
                    },
                  },
                  {
                    id: 'dispatch',
                    label: '전령',
                    badge:
                      pendingImperialEventId || (citadelActiveIncidentId && !citadelIncidentResolvedToday)
                        ? '!'
                        : undefined,
                    icon: <Bell className="w-3.5 h-3.5 @xl:w-4 @xl:h-4 text-[#FF9E7D]" />,
                    onClick: () => {
                      if (pendingImperialEventId && onOpenEventModal) {
                        onOpenEventModal();
                      } else {
                        jumpToDetailTab('COUNCIL');
                      }
                    },
                  },
                  {
                    id: 'quest',
                    label: '임무',
                    badge: claimableRewardsCount > 0 ? `${claimableRewardsCount}` : undefined,
                    icon: <ScrollText className="w-3.5 h-3.5 @xl:w-4 @xl:h-4 text-[#99D6FF]" />,
                    onClick: () => onOpenQuests?.(),
                  },
                  {
                    id: 'event',
                    label: '이벤트',
                    badge: unclaimedSeasonalEventCount > 0 ? `${unclaimedSeasonalEventCount}` : undefined,
                    icon: <Gift className="w-3.5 h-3.5 @xl:w-4 @xl:h-4 text-[#FF9E7D]" />,
                    onClick: () =>
                      onOpenSeasonalEvents
                        ? onOpenSeasonalEvents()
                        : onOpenUnification
                        ? onOpenUnification()
                        : onOpenTab?.('EXPEDITION'),
                  },
                  {
                    id: 'unification',
                    label: '천하통일',
                    icon: <Flag className="w-3.5 h-3.5 @xl:w-4 @xl:h-4 text-[#F5B041]" />,
                    onClick: () =>
                      onOpenUnification ? onOpenUnification() : onOpenTab?.('EXPEDITION'),
                  },
                ].map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    data-testid={`chiso-topicon-${btn.id}`}
                    onClick={btn.onClick}
                    className={`relative shrink-0 rounded-lg bg-[#251C14]/92 hover:bg-[#3A2B1D] border border-[#7E5F38] flex flex-col items-center gap-0.5 cursor-pointer shadow transition-transform hover:-translate-y-0.5 ${
                      compactLandscape
                        ? 'w-10 py-1'
                        : 'flex-1 @lg:flex-none @lg:w-12 py-1 @xl:py-1.5'
                    }`}
                  >
                    {btn.badge && (
                      <span className="absolute -top-1 -right-1 px-1 rounded-full bg-[#C7382C] text-[9px] font-black text-white leading-tight">
                        {btn.badge}
                      </span>
                    )}
                    {btn.icon}
                    <span className="text-[9.5px] @xl:text-[10px] font-bold text-[#F6E4BE] whitespace-nowrap">
                      {btn.label}
                    </span>
                  </button>
                ))}

                {showBenefitMenu && (
                  <div className="absolute right-0 top-12 @xl:top-14 z-40 w-64 rounded-xl bg-[#241A12]/95 border border-[#8D6E45] p-3 shadow-2xl space-y-2 text-xs">
                    <div className="flex items-center justify-between font-bold text-[#FFE5A8]">
                      <span>치소 일일 보급 & 시설 가동</span>
                      <button
                        type="button"
                        onClick={() => setShowBenefitMenu(false)}
                        className="text-[#BEA581] hover:text-white cursor-pointer"
                      >
                        닫기
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={accumulatedSupplyDays <= 0}
                      onClick={() => {
                        onCollectDailySupply();
                        setShowBenefitMenu(false);
                      }}
                      className={`w-full py-1.5 px-2.5 rounded font-bold text-left ${
                        accumulatedSupplyDays > 0
                          ? 'bg-[#2E7D5B] hover:bg-[#38966E] text-white cursor-pointer'
                          : 'bg-[#2E241B] text-[#7D6C56] cursor-not-allowed'
                      }`}
                    >
                      {accumulatedSupplyDays > 0
                        ? `일일 보급 수령 (${accumulatedSupplyDays}일분)`
                        : '금일 보급 수령 완료'}
                    </button>
                    {onOperateAllCitadelFacilities && (
                      <button
                        type="button"
                        onClick={() => {
                          setMapFeedback(onOperateAllCitadelFacilities());
                          setShowBenefitMenu(false);
                        }}
                        className="w-full py-1.5 px-2.5 rounded bg-[#7C5A2D] hover:bg-[#997039] text-[#FFF2D4] font-bold text-left cursor-pointer"
                      >
                        전 시설 일괄 가동
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!canAdvanceDay}
                      onClick={() => {
                        onAdvanceDay();
                        setShowBenefitMenu(false);
                      }}
                      className={`w-full py-1.5 px-2.5 rounded font-bold text-left ${
                        canAdvanceDay
                          ? 'bg-[#2C4766] hover:bg-[#385B82] text-[#E6F2FF] cursor-pointer'
                          : 'bg-[#2E241B] text-[#7D6C56] cursor-not-allowed'
                      }`}
                    >
                      {canAdvanceDay ? '하루 보내기 (결산·갱신)' : '전투 1회 후 하루 결산 가능'}
                    </button>
                    <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[#4D3B28]">
                      <button
                        type="button"
                        onClick={() => {
                          setShowBenefitMenu(false);
                          setActiveChisoModal('MARKET');
                        }}
                        className="py-1.5 px-2 rounded bg-[#33261A] hover:bg-[#463423] text-[#F5B041] font-bold text-center cursor-pointer"
                      >
                        군사 시장
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowBenefitMenu(false);
                          setActiveChisoModal('WAREHOUSE');
                        }}
                        className="py-1.5 px-2 rounded bg-[#33261A] hover:bg-[#463423] text-[#99D6FF] font-bold text-center cursor-pointer"
                      >
                        치소 창고
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Rotating Event Card (군웅축록) */}
              <div
                className={`rounded-lg bg-[#231911]/92 border border-[#8A6A3E] shadow-lg ${
                  compactLandscape
                    ? 'hidden @2xl:block w-36 p-1.5 space-y-0.5 self-end'
                    : 'w-full @lg:w-44 p-2 space-y-1 self-end'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 text-[11px]">
                  <span className="font-extrabold text-[#FFE5A8] truncate">{activePromo.title}</span>
                  <span className="font-mono-num text-[10px] text-[#7BE3B0] shrink-0">
                    {activePromo.badge}
                  </span>
                </div>
                {!compactLandscape && (
                  <div className="text-[10px] @xl:text-[10.5px] text-[#D7C2A0] truncate">
                    {activePromo.subtitle}
                  </div>
                )}
                <div className="flex items-center justify-between pt-0.5">
                  <div className="flex items-center gap-1">
                    {promoSlides.map((s, idx) => (
                      <button
                        key={s.title}
                        type="button"
                        aria-label={s.title}
                        onClick={() => setPromoSlide(idx)}
                        className={`w-2 h-2 rounded-full cursor-pointer ${
                          promoSlide === idx ? 'bg-[#F5CF6E]' : 'bg-[#5E4A32]'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={activePromo.onClick}
                    className="px-2 py-0.5 rounded bg-[#6E5028] hover:bg-[#8A6533] text-[10px] font-bold text-[#FFF0CE] whitespace-nowrap cursor-pointer"
                  >
                    {activePromo.actionLabel}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {mapFeedback && (
            <div className="relative z-20 mx-3 @xl:mx-4 px-3 py-1 rounded-lg bg-[#241A11]/94 border border-[#D4A853]/75 text-xs font-semibold text-[#FFE9B8]">
              {mapFeedback}
            </div>
          )}

          {/* Middle Panoramic City Interactive Vertical Banners */}
          <div
            className={`relative z-10 flex-1 w-full min-h-0 ${
              compactLandscape
                ? 'min-h-[84px] my-0'
                : compact
                ? 'min-h-[200px] my-1'
                : 'min-h-[160px] my-1'
            }`}
          >
            {[
              {
                id: 'treasure_vault',
                label: '명장보물',
                posClass: compactLandscape ? 'left-[8%] top-[44%]' : 'left-[8%] top-[44%]',
                onClick: () => {
                  setGijingakInitialSection('TREASURE');
                  setActiveChisoModal('GIJINGAK');
                },
              },
              {
                id: 'industry',
                label: '생산·가구',
                posClass: compactLandscape ? 'left-[20%] top-[62%]' : 'left-[20%] top-[24%]',
                onClick: () => jumpToDetailTab('INDUSTRY'),
              },
              {
                id: 'training',
                label: '연무장',
                posClass: compactLandscape ? 'left-[32%] top-[36%]' : 'left-[32%] top-[54%]',
                onClick: () => onOpenTab?.('TRAINING_GROUND'),
              },
              {
                id: 'gukgi',
                label: '국기',
                posClass: compactLandscape ? 'left-[45%] top-[28%]' : 'left-[45%] top-[34%]',
                onClick: () => setActiveChisoModal('GUKGI'),
              },
              {
                id: 'gijingak',
                label: '제작',
                posClass: compactLandscape ? 'left-[57%] top-[58%]' : 'left-[57%] top-[24%]',
                onClick: () => {
                  setGijingakInitialSection('WORKSHOP');
                  setActiveChisoModal('GIJINGAK');
                },
              },
              {
                id: 'seono',
                label: '생활',
                posClass: compactLandscape ? 'left-[69%] top-[38%]' : 'left-[69%] top-[48%]',
                onClick: () => {
                  setSeonoInitialSection('GOVERNANCE');
                  setActiveChisoModal('SEONO');
                },
              },
              {
                id: 'caravan',
                label: '상단·세금',
                posClass: compactLandscape ? 'left-[81%] top-[62%]' : 'left-[81%] top-[28%]',
                onClick: () => jumpToDetailTab('CARAVAN'),
              },
              {
                id: 'recruit',
                label: '모집',
                posClass: compactLandscape ? 'left-[92%] top-[44%]' : 'left-[92%] top-[52%]',
                onClick: () => onOpenRecruit?.(),
              },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                data-testid={`chiso-banner-${b.id}`}
                onClick={b.onClick}
                className={`group absolute ${b.posClass} -translate-x-1/2 -translate-y-1/2 min-w-[36px] min-h-[44px] p-1 flex flex-col items-center justify-center cursor-pointer transition-transform hover:scale-105`}
              >
                <span
                  className={`rounded-md bg-gradient-to-b from-[#2A1D13]/92 via-[#38271A]/95 to-[#1F150D]/92 border border-[#C69952] text-[#FFF0CE] font-display font-black [writing-mode:vertical-rl] shadow-[0_10px_24px_rgba(0,0,0,0.85)] group-hover:border-[#FFE18C] group-hover:text-white ${
                    compactLandscape
                      ? 'px-1.5 py-1 text-[11px] tracking-wider'
                      : 'px-1.5 py-2 @xl:px-2 @xl:py-2.5 text-xs @xl:text-sm tracking-widest'
                  }`}
                >
                  {b.label}
                </span>
                <span className="w-2 h-2 rotate-45 bg-[#C69952] -mt-1 border-r border-b border-[#FFF0CE]/40" />
              </button>
            ))}
          </div>

          {/* Bottom Control Dock (좌측 정청·극본 메달리온 / 중앙 주요 메뉴 / 우측 녹색 출정 메달리온) */}
          <div
            className={`relative z-20 flex items-end justify-between gap-2 ${
              compactLandscape ? 'px-2.5 pb-2 pt-1' : 'px-2.5 @xl:px-5 pb-3 pt-2'
            }`}
          >
            {/* Bottom-Left Circular Medallion: 정청·극본 */}
            <button
              type="button"
              data-testid="chiso-bottom-chronicle"
              onClick={() => setChisoViewMode('DETAIL')}
              className={`${
                compactLandscape
                  ? 'w-13 h-13'
                  : 'w-14 h-14 @xl:w-[72px] @xl:h-[72px]'
              } rounded-full bg-gradient-to-b from-[#4F3B27] via-[#3A2A1B] to-[#23180F] hover:brightness-110 border-2 border-[#D4A853] shadow-[0_8px_22px_rgba(0,0,0,0.85)] flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer`}
            >
              <ScrollText className={compactLandscape ? 'w-4 h-4 text-[#F5D689]' : 'w-5 h-5 text-[#F5D689]'} />
              <span className="text-[10px] @xl:text-[11px] font-extrabold text-[#FFF0CE] leading-none whitespace-nowrap">
                정청·극본
              </span>
            </button>

            {/* Bottom-Center Bronze Plates (생활·국정 / 제작 / 지휘 스킬 / 마구 / 정청 집무) */}
            <div className="min-w-0 flex-1 flex justify-center">
              <div
                className={`max-w-full flex items-center justify-start @lg:justify-center overflow-x-auto no-scrollbar rounded-xl bg-[#1E160F]/92 border border-[#725737] shadow-xl ${
                  compactLandscape ? 'gap-1.5 px-2 py-1.5' : 'gap-1.5 @xl:gap-2.5 px-2 @xl:px-2.5 py-1.5 @xl:py-2'
                }`}
              >
                {[
                  {
                    id: 'all_menus',
                    label: '전체 메뉴',
                    icon: <LayoutGrid className="w-3.5 h-3.5 text-[#FFE5A8]" />,
                    onClick: () => setShowAllMenusModal(true),
                    highlight: true,
                  },
                  {
                    id: 'map',
                    label: '치소 구획',
                    icon: <MapPin className="w-3.5 h-3.5 text-[#F5CF6E]" />,
                    onClick: () => jumpToDetailTab('MAP'),
                  },
                  {
                    id: 'castles',
                    label: `성채 도독부`,
                    icon: <Castle className="w-3.5 h-3.5 text-[#7BE3B0]" />,
                    onClick: () => jumpToDetailTab('CASTLES'),
                  },
                  {
                    id: 'life',
                    label: '생활·국정',
                    icon: <Landmark className="w-3.5 h-3.5 text-[#F5D689]" />,
                    onClick: () => {
                      setSeonoInitialSection('GOVERNANCE');
                      setActiveChisoModal('SEONO');
                    },
                  },
                  {
                    id: 'industry',
                    label: '생산·가구',
                    icon: <Hammer className="w-3.5 h-3.5 text-[#7BE3B0]" />,
                    onClick: () => jumpToDetailTab('INDUSTRY'),
                  },
                  {
                    id: 'economy',
                    label: '상점·경매',
                    icon: <Store className="w-3.5 h-3.5 text-[#F5B041]" />,
                    onClick: () => jumpToEconomy('CHISO_SHOP'),
                  },
                  {
                    id: 'caravan',
                    label: '상단·세금',
                    icon: <Scale className="w-3.5 h-3.5 text-[#66E3A6]" />,
                    onClick: () => jumpToDetailTab('CARAVAN'),
                  },
                  {
                    id: 'market',
                    label: '군사 시장',
                    icon: <Coins className="w-3.5 h-3.5 text-[#F2C15A]" />,
                    onClick: () => setActiveChisoModal('MARKET'),
                  },
                  {
                    id: 'warehouse',
                    label: '치소 창고',
                    icon: <Package className="w-3.5 h-3.5 text-[#99D6FF]" />,
                    onClick: () => setActiveChisoModal('WAREHOUSE'),
                  },
                  {
                    id: 'craft',
                    label: '제작',
                    icon: <Hammer className="w-3.5 h-3.5 text-[#7BE3B0]" />,
                    onClick: () => {
                      setGijingakInitialSection('WORKSHOP');
                      setActiveChisoModal('GIJINGAK');
                    },
                  },
                  {
                    id: 'command',
                    label: '군령·외교',
                    icon: <Flame className="w-3.5 h-3.5 text-[#F5B041]" />,
                    onClick: () => jumpToDetailTab('STRATEGY'),
                  },
                  {
                    id: 'stable',
                    label: '마구·사료',
                    icon: <Shield className="w-3.5 h-3.5 text-[#F2C15A]" />,
                    onClick: () => jumpToDetailTab('STABLE'),
                  },
                  {
                    id: 'special_hall',
                    label: '특수진형·극살',
                    icon: <Sparkles className="w-3.5 h-3.5 text-[#FF9B7A]" />,
                    onClick: () => {
                      setCraftSubTab('SPECIAL_FORMATIONS');
                      jumpToDetailTab('CRAFT');
                    },
                  },
                  {
                    id: 'rpg_traits',
                    label: '군정 특성',
                    icon: <ShieldCheck className="w-3.5 h-3.5 text-[#6EE7B7]" />,
                    onClick: () => {
                      setCraftSubTab('RPG_TRAITS');
                      jumpToDetailTab('CRAFT');
                    },
                  },
                  {
                    id: 'council',
                    label: '정청 집무',
                    icon: <Briefcase className="w-3.5 h-3.5 text-[#99D6FF]" />,
                    onClick: () => jumpToDetailTab('COUNCIL'),
                  },
                ].map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    data-testid={`chiso-dock-${btn.id}`}
                    onClick={btn.onClick}
                    className={`inline-flex items-center gap-1 @xl:gap-1.5 rounded-lg font-extrabold whitespace-nowrap shrink-0 cursor-pointer shadow ${
                      btn.highlight
                        ? 'bg-gradient-to-b from-[#6B4B23] to-[#3E2A12] hover:brightness-110 border border-[#F5CF6E] text-[#FFF4D6]'
                        : 'bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:from-[#59412C] hover:to-[#3A2A1B] border border-[#9E7B48] text-[#FFF0CE]'
                    } ${
                      compactLandscape
                        ? 'px-2.5 py-1.5 text-[11px]'
                        : 'px-2.5 @xl:px-4 py-1.5 @xl:py-2 text-[11px] @xl:text-xs'
                    }`}
                  >
                    {btn.icon}
                    <span>{btn.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom-Right Green Circular Medallion: 출정 */}
            <button
              type="button"
              data-testid="chiso-bottom-expedition"
              onClick={() => onOpenTab?.('EXPEDITION')}
              className={`${
                compactLandscape
                  ? 'w-13 h-13'
                  : 'w-14 h-14 @xl:w-[72px] @xl:h-[72px]'
              } rounded-full bg-gradient-to-b from-[#3E8F64] via-[#286846] to-[#19452D] hover:brightness-110 border-2 border-[#7CE2AC] shadow-[0_8px_22px_rgba(0,0,0,0.85)] flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer`}
            >
              <Swords className={compactLandscape ? 'w-4 h-4 text-[#E8FFF2]' : 'w-5 h-5 text-[#E8FFF2]'} />
              <span className="text-[11px] @xl:text-xs font-black text-white leading-none whitespace-nowrap">
                출정
              </span>
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 3: 치소 정청 상세 (기존 치소 내정/공방/군령/마구간 풀 패널)       */}
      {/* ===================================================================== */}
      {chisoViewMode === 'DETAIL' && (
        <div
          className={
            isOneScreenCitadel
              ? 'flex-1 min-h-0 flex flex-col gap-2 overflow-hidden'
              : 'space-y-4'
          }
        >
      {/* 1. 치소 정청 현황판 (Painted Imperial Citadel Panorama Backdrop + Warm Bronze-Gold HUD) */}
      <div className="shrink-0 relative overflow-hidden rounded-xl border-2 border-[#7E603A] bg-[#16100B] shadow-[0_14px_34px_rgba(0,0,0,0.65)]">
        <SmartImg
          src={BACKDROP_CITADEL}
          alt="치소 전경"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none"
        />
        <div
          className={`relative bg-gradient-to-r from-[#17100A]/92 via-[#231910]/82 to-[#140E09]/92 ${
            compactLandscape ? 'p-2.5 space-y-2' : 'p-3 @xl:p-3.5 space-y-2.5'
          }`}
        >
          <div className="flex flex-wrap items-start @xl:items-center justify-between gap-2.5">
            <div className="flex items-start gap-3 flex-1 min-w-[200px]">
              {/* Hanja Imperial Seal Stamp */}
              <div
                className={`${
                  compactLandscape ? 'w-11 h-11' : 'w-12 h-12'
                } rounded-lg border-2 flex flex-col items-center justify-center shrink-0 font-display select-none shadow-[0_4px_14px_rgba(0,0,0,0.6)]`}
                style={{
                  backgroundColor: `${castleRankInfo.current.sealColor}30`,
                  borderColor: castleRankInfo.current.sealColor,
                  color: '#FFF0C8',
                }}
              >
                <span className="text-sm @xl:text-base font-black leading-none">{castleRankInfo.current.hanjaTitle.slice(0, 2)}</span>
                <span className="text-[10px] font-mono-num opacity-90 mt-0.5">Lv.{totalBuildingLv}</span>
              </div>

              <div className="space-y-0.5 flex-1 min-w-[140px]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] @xl:text-xs text-[#DFCAA2]">
                  <span className="font-bold text-[#F5CF6E] whitespace-nowrap">{castleRankInfo.current.title}</span>
                  <span aria-hidden="true">·</span>
                  <span style={{ color: govMetrics.seasonInfo.themeColor }} className="font-semibold whitespace-nowrap">
                    {govMetrics.seasonInfo.calendarText} ({govMetrics.seasonInfo.label})
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num tabular-nums whitespace-nowrap">제 {day}일차</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num tabular-nums whitespace-nowrap">휘하 {heroCount}명</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base @xl:text-lg font-extrabold text-[#FFF1D2] font-display whitespace-nowrap">
                    주공 치소 정청
                  </h1>
                  <span className="text-[11px] text-[#DFC9A4] truncate">
                    {castleRankInfo.current.subtitle} · {govMetrics.seasonInfo.edictName}:{' '}
                    <span className="text-[#FFE08C] font-semibold">{govMetrics.seasonInfo.bonusLabel}</span>
                  </span>
                  {fullSave?.itemEconomy && day <= fullSave.itemEconomy.banquetBuffUntilDay && (
                    <span className="px-2 py-0.5 rounded bg-[#183324] border border-[#3E8B63] text-[10.5px] font-bold text-[#8FEBC0] whitespace-nowrap">
                      연회 사기 +{fullSave.itemEconomy.banquetMoraleBonus}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {fullSave && onCraftLifeItem && (
                <button
                  type="button"
                  data-testid="citadel-kitchen-shortcut"
                  onClick={() => jumpToEconomy('LIFE_CRAFT', 'FOOD')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] @xl:text-xs font-extrabold transition-all whitespace-nowrap shrink-0 bg-[#2C2014] hover:bg-[#3D2C1B] text-[#F5D689] border border-[#8C6A3D] cursor-pointer shadow"
                >
                  <Utensils className="w-3.5 h-3.5 text-[#E5B85C]" />
                  <span>요리·생활공방</span>
                </button>
              )}
              {onOperateAllCitadelFacilities && (
                <button
                  type="button"
                  data-testid="citadel-operate-all-btn"
                  onClick={() => {
                    const msg = onOperateAllCitadelFacilities();
                    setMapFeedback(msg);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] @xl:text-xs font-extrabold transition-all whitespace-nowrap shrink-0 bg-gradient-to-b from-[#6B4A22] to-[#422D12] hover:brightness-110 text-[#FFF0C8] border border-[#E7B963]/80 cursor-pointer shadow"
                >
                  <Hammer className="w-3.5 h-3.5 text-[#F5D689]" />
                  <span>전 시설 가동</span>
                </button>
              )}

              <button
                type="button"
                onClick={onAdvanceDay}
                disabled={!canAdvanceDay}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] @xl:text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  canAdvanceDay
                    ? 'bg-gradient-to-b from-[#2B4E72] to-[#1A334D] hover:brightness-110 text-[#CBE6FF] border border-[#6BB2F0]/70 cursor-pointer shadow'
                    : 'bg-[#211912] text-[#7D6D58] border border-[#3E3021] cursor-not-allowed'
                }`}
              >
                <SunMedium className="w-3.5 h-3.5" />
                <span>{canAdvanceDay ? '하루 보내기' : '전투 후 결산'}</span>
              </button>

              <button
                type="button"
                onClick={onCollectDailySupply}
                disabled={accumulatedSupplyDays <= 0}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] @xl:text-xs font-extrabold transition-all whitespace-nowrap shrink-0 ${
                  accumulatedSupplyDays > 0
                    ? 'bg-gradient-to-b from-[#3A9A6B] to-[#216343] hover:brightness-110 border border-[#7CE2AC] text-white cursor-pointer shadow'
                    : 'bg-[#211912] text-[#7D6D58] border border-[#3E3021] cursor-not-allowed'
                }`}
              >
                {accumulatedSupplyDays > 0 ? <PackageCheck className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                <span>
                  {accumulatedSupplyDays > 0 ? `보급 (${accumulatedSupplyDays}일)` : '보급 완료'}
                </span>
              </button>

              <button
                type="button"
                data-testid="citadel-all-menus-shortcut"
                onClick={() => setShowAllMenusModal(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] @xl:text-xs font-extrabold whitespace-nowrap shrink-0 bg-gradient-to-b from-[#593F22] to-[#342312] hover:brightness-110 border border-[#E7BC66] text-[#FFF3D4] cursor-pointer shadow"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#F5CF6E]" />
                <span>전체 메뉴</span>
              </button>

              <button
                type="button"
                data-testid="citadel-gov-details-toggle"
                onClick={() => setShowGovDetails((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] @xl:text-xs font-bold whitespace-nowrap shrink-0 bg-[#251C14] hover:bg-[#35281C] border border-[#7E603A] text-[#FFE5A8] cursor-pointer"
              >
                <span>{showGovDetails ? '정세 접기 ▲' : '세부 정세 ▾'}</span>
              </button>
            </div>
          </div>

          {/* Slim Always-Visible KPI Summary Line */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#D4A853]/20 text-[11px] font-mono-num tabular-nums text-[#DFCAA2]">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[200px]">
              <span>치안 <strong className="text-[#8AC4FF]">{govMetrics.publicOrder}</strong></span>
              <span>민심 <strong className="text-[#65D16E]">{govMetrics.popularSupport}</strong>({govMetrics.governanceGrade})</span>
              <span>성방 <strong className="text-[#F5D689]">{govMetrics.wallDefense.toLocaleString()}</strong></span>
              <span>영토 <strong className="text-[#66E3A6]">{conqueredProvinceIds.length}/12주</strong></span>
              <span>패도 <strong className="text-[#A3D1FF]">{totalTechLevel}/{maxTechLevel}</strong></span>
              <span>병력 <strong className="text-[#FFE08A]">{nationalOverview.activeTroops.toLocaleString()}</strong></span>
              <span>
                수지{' '}
                <strong className={nationalOverview.netGold >= 0 ? 'text-[#75E29C]' : 'text-[#FCA5A5]'}>
                  {nationalOverview.netGold >= 0 ? `+${nationalOverview.netGold}` : nationalOverview.netGold}은
                </strong>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {citadelActiveIncidentId && !citadelIncidentResolvedToday && !showGovDetails && (
                <button
                  type="button"
                  onClick={() => setShowGovDetails(true)}
                  className="px-2 py-0.5 rounded bg-[#5A2D18] border border-[#E7BC66] text-[#FFE9B8] font-sans font-bold cursor-pointer whitespace-nowrap"
                >
                  ! 돌발 사건 결재
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveChisoModal('MARKET')}
                className="px-2 py-0.5 rounded bg-[#2B2014] hover:bg-[#3D2D1B] border border-[#9E7B48] text-[#F5B041] font-sans font-bold cursor-pointer whitespace-nowrap"
              >
                군사 시장
              </button>
              <button
                type="button"
                onClick={() => setActiveChisoModal('WAREHOUSE')}
                className="px-2 py-0.5 rounded bg-[#1A2532] hover:bg-[#243447] border border-[#5B8FD6]/70 text-[#A5D8FF] font-sans font-bold cursor-pointer whitespace-nowrap"
              >
                치소 창고
              </button>
              {onOpenPetModal && (
                <button
                  type="button"
                  onClick={onOpenPetModal}
                  className="px-2 py-0.5 rounded bg-[#2B1A40] hover:bg-[#3A2357] border border-[#8B5CF6] text-[#E9D5FF] font-sans font-bold cursor-pointer whitespace-nowrap"
                >
                  영수 펫
                </button>
              )}
              {onOpenSeasonalEvents && (
                <button
                  type="button"
                  onClick={onOpenSeasonalEvents}
                  className="px-2 py-0.5 rounded bg-[#3A1F1B] hover:bg-[#4D2923] border border-[#E07A5F] text-[#FFD6C9] font-sans font-bold cursor-pointer whitespace-nowrap"
                >
                  이벤트{unclaimedSeasonalEventCount > 0 ? ` +${unclaimedSeasonalEventCount}` : ''}
                </button>
              )}
              {onOpenTechModal && (
                <button
                  type="button"
                  onClick={onOpenTechModal}
                  className="px-2 py-0.5 rounded bg-[#1D2838] hover:bg-[#27364B] border border-[#5B8FD6]/70 text-[#CBE3FF] font-sans font-bold cursor-pointer whitespace-nowrap"
                >
                  패도 연구
                </button>
              )}
              {onOpenUnification && (
                <button
                  type="button"
                  onClick={onOpenUnification}
                  className="px-2 py-0.5 rounded bg-[#162C21] hover:bg-[#1E3B2D] border border-[#5ED098]/70 text-[#B7F7D6] font-sans font-bold cursor-pointer whitespace-nowrap"
                >
                  12주 통일
                </button>
              )}
            </div>
          </div>

          {showGovDetails && (
            <>
          {/* 4-Column RTK Governance KPI Strip */}
          <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-2 pt-2 border-t border-[#D4A853]/25">
            {/* 치안 */}
            <div className="p-2.5 rounded-lg bg-[#1A130D]/90 border border-[#5A442A] space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-[#DFCAA2] font-semibold">
                  <Shield className="w-3.5 h-3.5 text-[#78B5EE]" />
                  <span>성내 치안</span>
                </span>
                <span className="font-mono-num tabular-nums font-bold text-[#8AC4FF]">
                  {govMetrics.publicOrder}/100 · {govMetrics.publicOrder >= 80 ? '안정' : govMetrics.publicOrder >= 55 ? '보통' : '불안'}
                </span>
              </div>
              <div className="h-1.5 rounded bg-[#0F0B08] overflow-hidden">
                <div
                  className="h-full bg-[#4F94D4] transition-all duration-300"
                  style={{ width: `${govMetrics.publicOrder}%` }}
                />
              </div>
            </div>

            {/* 민심 */}
            <div className="p-2.5 rounded-lg bg-[#1A130D]/90 border border-[#5A442A] space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-[#DFCAA2] font-semibold">
                  <HeartHandshake className="w-3.5 h-3.5 text-[#66E3A6]" />
                  <span>백성 민심</span>
                </span>
                <span className="font-mono-num tabular-nums font-bold text-[#65D16E]">
                  {govMetrics.popularSupport}/100 · {govMetrics.governanceGrade}
                </span>
              </div>
              <div className="h-1.5 rounded bg-[#0F0B08] overflow-hidden">
                <div
                  className="h-full bg-[#4CA97E] transition-all duration-300"
                  style={{ width: `${govMetrics.popularSupport}%` }}
                />
              </div>
            </div>

            {/* 성방 / 관원 배속 / 승격 */}
            <div className="p-2.5 rounded-lg bg-[#1A130D]/90 border border-[#5A442A] space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-[#DFCAA2] font-semibold">
                  <Castle className="w-3.5 h-3.5 text-[#E7B963]" />
                  <span>성방 · 관원</span>
                </span>
                <span className="font-mono-num tabular-nums font-bold text-[#F5D689]">
                  {govMetrics.wallDefense.toLocaleString()} · {govMetrics.assignedCount}/8명
                </span>
              </div>
              <div className="h-1.5 rounded bg-[#0F0B08] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#C99C4A] to-[#5ED098] transition-all duration-300"
                  style={{ width: `${rankProgressPct}%` }}
                />
              </div>
            </div>

            {/* 전군 보너스 & 일일 결산 */}
            <div className="p-2.5 rounded-lg bg-[#1A130D]/90 border border-[#5A442A] flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="text-[#DFCAA2] font-semibold truncate">
                  {govMetrics.policyDef.name} · 시너지 {govMetrics.activeAdjacencies.length}/{CITADEL_ADJACENCY_LINKS.length}
                </span>
                <span className="font-mono-num tabular-nums font-bold text-[#75D488] shrink-0">
                  x{govMetrics.governanceSupplyMult.toFixed(2)}
                </span>
              </div>
              <div className="text-[11px] font-mono-num tabular-nums text-[#F2DFBE] truncate">
                공{buffs.atkPct >= 0 ? `+${buffs.atkPct}` : buffs.atkPct}% 책{buffs.magPct >= 0 ? `+${buffs.magPct}` : buffs.magPct}% 방+{buffs.defPct}%
                {(buffs.armorPiercePct ?? 0) > 0 ? ` 관통+${buffs.armorPiercePct}%` : ''}
                {(buffs.hpRegenPct ?? 0) > 0 ? ` 재생+${buffs.hpRegenPct}%` : ''}
                {(buffs.healBonusPct ?? 0) > 0 ? ` 치유+${buffs.healBonusPct}%` : ''}
                {(buffs.startSpBonus ?? 0) > 0 ? ` SP+${buffs.startSpBonus}` : ''} · 은+{(buffs.dailyGold + dailyTribute.gold).toLocaleString()} 식+{buffs.dailyFood ?? 0} 약+{buffs.dailyHerbs ?? 0} 목+{buffs.dailyWood + dailyTribute.wood} 철+{buffs.dailyIron + dailyTribute.iron} 석+{buffs.dailyStone + dailyTribute.stoneMat}
              </div>
            </div>
          </div>

          {/* 5th Strip: 천하 정세 · 군주 작위 & 패도 연구 연계 바 */}
          <div
            data-testid="citadel-imperial-linkage"
            className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-[#D4A853]/20"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs flex-1 min-w-[200px]">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#291E12] border border-[#7E5D34] font-bold text-[#FFE4A0]">
                <Crown className="w-3.5 h-3.5 text-[#E5B85C]" />
                <span>
                  {imperialRankInfo.current.title} ({imperialRankInfo.current.hanja})
                </span>
              </span>
              <span className="font-mono-num text-[#66E3A6]">
                영토 {conqueredProvinceIds.length}/12주 (+{imperialRankInfo.current.allStatsPct}%)
              </span>
              {dailyTribute.gold > 0 && (
                <span className="font-mono-num text-[#DFCAA2]">
                  조공 +{dailyTribute.gold}은
                  {dailyTribute.wood > 0 ? ` · +${dailyTribute.wood}목` : ''}
                </span>
              )}
              <span className="font-mono-num text-[#A3D1FF]">
                패도 {totalTechLevel}/{maxTechLevel}
              </span>
              <span className="font-mono-num text-[#F5C66D]">
                군령: {activeReadinessDef.name}
              </span>
              {stratagemOpEval.opDef && (
                <span className="font-mono-num text-[#FF9E7D]">
                  모략: {stratagemOpEval.opDef.name}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {pendingImperialEventId && onOpenEventModal && (
                <button
                  type="button"
                  onClick={onOpenEventModal}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-b from-[#8A5622] to-[#5B3714] border border-[#E7BC66] text-[#FFE9B8] hover:brightness-110 text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  <ScrollText className="w-3.5 h-3.5" />
                  <span>금일 군주 결단</span>
                </button>
              )}
              {onOpenTechModal && (
                <button
                  type="button"
                  onClick={onOpenTechModal}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1D2838] hover:bg-[#27364B] border border-[#5B8FD6]/70 text-[#CBE3FF] text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 text-[#7CC3F7]" />
                  <span>패도 연구실</span>
                </button>
              )}
              {onOpenUnification && (
                <button
                  type="button"
                  onClick={onOpenUnification}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#162C21] hover:bg-[#1E3B2D] border border-[#5ED098]/70 text-[#B7F7D6] text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5 text-[#5ED098]" />
                  <span>12주 천하통일</span>
                </button>
              )}
            </div>
          </div>

          {/* 6th Strip: 치소 군량·약초 보유량 & 금일 치소 돌발 사건 */}
          <div className="pt-2.5 border-t border-[#D4A853]/20 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2 font-mono-num tabular-nums">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#211C11] border border-[#6E5B2D] text-[#F5CF6E] font-bold">
                  <Wheat className="w-3.5 h-3.5 text-[#E5B85C]" />
                  <span>군량 {food.toLocaleString()}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#14251E] border border-[#3C7B5C] text-[#A7F3D0] font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-[#6EE7B7]" />
                  <span>약초 {herbs.toLocaleString()}</span>
                </span>
                <span className="text-[#E5BC66] font-semibold">
                  배급: {EXPEDITION_RATION_MODES[expeditionRationMode]?.name ?? '정규 보급'}
                </span>
              </div>
              <span className="text-[11px] text-[#DFCAA2] font-mono-num tabular-nums">
                금일 가동 {Object.values(citadelFacilityOpsUsed).filter(Boolean).length}/
                {Object.values(buildings).filter((lv) => (lv ?? 0) > 0).length}개
              </span>
            </div>

            {citadelActiveIncidentId &&
              !citadelIncidentResolvedToday &&
              onResolveCitadelIncident &&
              (() => {
                const activeIncident =
                  CITADEL_RPG_INCIDENTS.find((inc) => inc.id === citadelActiveIncidentId) ?? CITADEL_RPG_INCIDENTS[0];
                return (
                  <div
                    data-testid="citadel-daily-incident-card"
                    className="rounded-lg border-2 border-[#D4A853]/80 bg-gradient-to-r from-[#2D1F12] via-[#22170E] to-[#1A120B] p-3 flex flex-wrap items-center justify-between gap-3 shadow-lg"
                  >
                    <div className="flex items-start gap-2.5 flex-1 min-w-[200px]">
                      <div className="w-9 h-9 rounded-lg border border-[#D4A853] bg-[#3E2B15] flex items-center justify-center shrink-0">
                        <ScrollText className="w-4 h-4 text-[#FFE4A0]" />
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#FFE4A0]">
                          <span>[{activeIncident.categoryLabel}] {activeIncident.title}</span>
                        </div>
                        <p className="text-[11px] text-[#E6D5BA] leading-snug">{activeIncident.description}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setMapFeedback(onResolveCitadelIncident('A'))}
                        className="px-2.5 py-1.5 rounded border border-[#D4A853] bg-[#3D2C16] hover:bg-[#523B1D] text-left cursor-pointer"
                      >
                        <div className="text-[11px] font-bold text-[#FFF1CC]">{activeIncident.optionA.label}</div>
                        <div className="text-[10px] text-[#75D488] font-mono-num">{activeIncident.optionA.effectSummary}</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapFeedback(onResolveCitadelIncident('B'))}
                        className="px-2.5 py-1.5 rounded border border-[#4F94D4]/75 bg-[#1B2A3D] hover:bg-[#243750] text-left cursor-pointer"
                      >
                        <div className="text-[11px] font-bold text-[#D9ECFF]">{activeIncident.optionB.label}</div>
                        <div className="text-[10px] text-[#8AC4FF] font-mono-num">{activeIncident.optionB.effectSummary}</div>
                      </button>
                    </div>
                  </div>
                );
              })()}
          </div>
          {/* 7th Strip: 국가 종합 현황판 (인구·병력·순수입·정책·결핍 경고) */}
          <div
            data-testid="citadel-national-status-board"
            className="pt-2.5 border-t border-[#D4A853]/20 space-y-1.5 text-[11px]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-num">
              <div className="flex flex-wrap items-center gap-2 text-[#DFCAA2]">
                <span className="font-bold text-[#FFE08A]">
                  정책: {nationalOverview.policyName} · {nationalOverview.taxRateName}
                </span>
                <span>인구 {nationalOverview.population.toLocaleString()}</span>
                <span>
                  병력 {nationalOverview.activeTroops.toLocaleString()}/{nationalOverview.maxTroopCapacity.toLocaleString()}
                  (숙련 {nationalOverview.troopProficiency}% · 사기 {nationalOverview.morale})
                </span>
                <span>
                  일일 순수지{' '}
                  <strong className={nationalOverview.netGold >= 0 ? 'text-[#75E29C]' : 'text-[#FCA5A5]'}>
                    {nationalOverview.netGold >= 0 ? `+${nationalOverview.netGold}` : nationalOverview.netGold}은
                  </strong>{' '}
                  /{' '}
                  <strong className={nationalOverview.netFood >= 0 ? 'text-[#75E29C]' : 'text-[#FCA5A5]'}>
                    {nationalOverview.netFood >= 0 ? `+${nationalOverview.netFood}` : nationalOverview.netFood}식
                  </strong>
                </span>
                {fullSave && (() => {
                  const fb = evaluatePlacedFurnitureBonuses(fullSave);
                  if (fb.totalPlacedCount <= 0) return null;
                  return (
                    <span className="px-1.5 py-0.5 rounded bg-[#162736] border border-[#4D89BF] text-[10px] text-[#93C5FD] font-sans font-bold">
                      관저 가구 {fb.totalPlacedCount}점 (+{fb.dailyGold}은/+{fb.dailyFood}식)
                    </span>
                  );
                })()}
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('GOVERNANCE')}
                className="px-2 py-0.5 rounded bg-[#2D2011] hover:bg-[#3F2D18] border border-[#C89B4F] text-[#FFE08A] font-sans font-bold cursor-pointer whitespace-nowrap"
              >
                통합 국정 관리 →
              </button>
            </div>
            {nationalOverview.shortageWarnings.length > 0 && (
              <div className="text-[10.5px] text-[#FCA5A5] font-semibold">
                ⚠ {nationalOverview.shortageWarnings[0]}
              </div>
            )}
          </div>
            </>
          )}
        </div>
      </div>

      {/* 2. 6 Castle District Tabs (Framed Bronze District Plaques) */}
      <div className="shrink-0 flex flex-wrap items-center gap-1 p-1 rounded-xl bg-gradient-to-r from-[#1A130D] via-[#221911] to-[#1A130D] border-2 border-[#6B5030] shadow-md">
        {(
          [
            {
              id: 'MAP',
              label: `치소 구획 (${govMetrics.assignedCount}/${govMetrics.totalFacilities})`,
              icon: <MapPin className="w-3.5 h-3.5" />,
            },
            {
              id: 'CASTLES',
              label: `성채 도독부 (${conqueredProvinceIds.length}성)`,
              icon: <Castle className="w-3.5 h-3.5" />,
            },
            {
              id: 'GOVERNANCE',
              label: `통합 국정 (${nationalOverview.assignedJobCount}명)`,
              icon: <Landmark className="w-3.5 h-3.5" />,
            },
            {
              id: 'ECONOMY',
              label: `치소상점 · 교역 · 경매`,
              icon: <Store className="w-3.5 h-3.5" />,
            },
            {
              id: 'INDUSTRY',
              label: `생산 · 세공 · 가구`,
              icon: <Hammer className="w-3.5 h-3.5" />,
            },
            {
              id: 'HOMESTEAD',
              label: `생활목장 · 생존요리 (${fullSave?.homestead?.animals?.length ?? 2})`,
              icon: <Utensils className="w-3.5 h-3.5" />,
            },
            {
              id: 'COUNCIL',
              label: `정청 평정 (${completedAffairsCount + completedCouncilCount}/${CITADEL_AFFAIRS.length + CITADEL_COUNCIL_ORDERS.length}${claimableMilestoneCount > 0 ? ` +${claimableMilestoneCount}` : ''})`,
              icon: <Briefcase className="w-3.5 h-3.5" />,
            },
            {
              id: 'STRATEGY',
              label: `군령 · 모략 · 외교${stratagemOpEval.opDef ? ' ●' : ''}`,
              icon: <Swords className="w-3.5 h-3.5" />,
            },
            {
              id: 'CRAFT',
              label: `군기공방 (${masterTreasures.length})`,
              icon: <Hammer className="w-3.5 h-3.5" />,
            },
            {
              id: 'STABLE',
              label: `마구간 (${horses.length}필)`,
              icon: <Sparkles className="w-3.5 h-3.5" />,
            },
            {
              id: 'CARAVAN',
              label: '상단 · 세금정산',
              icon: <Scale className="w-3.5 h-3.5" />,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-testid={`citadel-tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] @xl:text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
              activeTab === tab.id
                ? 'bg-gradient-to-b from-[#593F22] to-[#342312] border border-[#E7BC66] text-[#FFF3D4] shadow'
                : 'border border-transparent text-[#CBB89C] hover:text-[#FFF0CE] hover:bg-[#2A2016]'
            }`}
          >
            <span className={activeTab === tab.id ? 'text-[#F5CF6E]' : 'text-[#A68C69]'}>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Scrollable District Content Body */}
      <div
        className={
          isOneScreenCitadel
            ? 'flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5 space-y-3'
            : 'space-y-4'
        }
      >
      {/* ===================================================================== */}
      {/* DISTRICT 1 (DEFAULT): 문명식 치소 구획 조감도 · 정책 · 인접 시너지 · 관원 */}
      {/* ===================================================================== */}
      {activeTab === 'MAP' && (
        <div className="space-y-3">
          {/* Civilization Civic Policy Switcher Bar */}
          <div className="rounded-xl bg-gradient-to-b from-[#231A12] to-[#17110C] border-2 border-[#6B5030] p-3.5 space-y-2.5 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#FFE9B8] flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-[#E5B85C]" />
                <span>치소 문명 운영 방침</span>
              </div>
              <div className="text-[11px] font-mono-num tabular-nums text-[#DFCAA2]">
                시너지 {govMetrics.activeAdjacencies.length}/{CITADEL_ADJACENCY_LINKS.length}
                {govMetrics.buildCostDiscountPct > 0 ? ` · 증축 -${govMetrics.buildCostDiscountPct}%` : ''}
              </div>
            </div>
            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-2">
              {CITADEL_POLICIES.map((policy) => {
                const isActive = citadelPolicy === policy.id;
                return (
                  <button
                    key={policy.id}
                    type="button"
                    onClick={() => onChangeCitadelPolicy?.(policy.id)}
                    className={`p-2.5 rounded-lg border-2 text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-b from-[#3A2917] to-[#24190E] border-[#E7B963] shadow-[0_4px_14px_rgba(212,168,83,0.25)]'
                        : 'bg-[#15100B] border-[#433322] hover:border-[#8C6D43]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className={`text-xs font-extrabold ${isActive ? 'text-[#FFE9A6]' : 'text-[#F3E8D3]'}`}>
                        {policy.name}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-black/35 text-[10px] font-serif text-[#DFCAA2]">
                        {policy.hanja} {isActive ? '· 시행' : ''}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#75E29C] mt-1 font-semibold leading-snug">{policy.effectLabel}</div>
                    <div className="text-[10.5px] text-[#E6988A] mt-0.5 leading-snug">{policy.tradeoffLabel}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 @3xl:grid-cols-[1.52fr_1fr] gap-4 items-stretch">
            {/* Left: Illustrated Civilization Citadel Precinct Map + Adjacency Network + Quick Strip */}
            <div className="rounded-xl bg-gradient-to-b from-[#211810] to-[#15100B] border-2 border-[#6B5030] p-3.5 flex flex-col justify-between gap-3 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-extrabold text-[#FFE9B8] flex items-center gap-1.5">
                    <Castle className="w-4 h-4 text-[#E5B85C]" />
                    <span>성곽 구획 배치도 · 문명 시설 (14개 구획)</span>
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {onAutoAssignOfficers && (
                    <button
                      type="button"
                      data-testid="citadel-auto-assign-btn"
                      onClick={() => setMapFeedback(onAutoAssignOfficers())}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#D4A853]/80 bg-gradient-to-b from-[#49341B] to-[#2E2010] hover:brightness-110 text-xs font-bold text-[#FFE8B3] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Wand2 className="w-3.5 h-3.5 text-[#F5D689]" />
                      <span>관원 최적 배속</span>
                    </button>
                  )}

                  <div className="flex items-center gap-1 p-1 rounded-lg bg-[#120D09] border border-[#4B3926] overflow-x-auto no-scrollbar">
                    {(
                      [
                        { id: 'ALL', label: '전체' },
                        { id: 'CIV', label: '문명 (5)' },
                        { id: 'MILITARY', label: '군사' },
                        { id: 'SUPPLY', label: '둔전' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setBuildingFilter(f.id)}
                        className={`px-2 py-1 rounded text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          buildingFilter === f.id ? 'bg-[#46331E] text-[#FFE8B3]' : 'text-[#A69276] hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {mapFeedback && (
                <div className="px-3 py-2 rounded-lg border border-[#D4A853]/75 bg-[#2A1E11] text-xs font-semibold text-[#FFE8BA]">
                  {mapFeedback}
                </div>
              )}

              <div
                data-testid="citadel-facility-card-grid"
                className="grid grid-cols-1 @sm:grid-cols-2 @xl:grid-cols-3 gap-2.5"
              >
                {filteredBuildings.map((b) => {
                  const gov = CITADEL_BUILDING_GOVERNANCE[b.id];
                  const lv = buildings[b.id] ?? 0;
                  const isSelected = selectedBuildingId === b.id;
                  const assignedHid = citadelAssignments[b.id];
                  const assignedHero = assignedHid ? roster[assignedHid] : undefined;
                  const assignedTpl = assignedHid ? HERO_TEMPLATES[assignedHid] : undefined;
                  const synergy = getBuildingOfficerSynergy(b.id, assignedHero);
                  const canUpgradeNow = (() => {
                    if (lv >= b.maxLevel) return false;
                    const c = getBuildingUpgradeCost(b.id, lv, {
                      buildings,
                      policyId: citadelPolicy,
                      threeExcellencies,
                      roster,
                    });
                    return gold >= c.gold && wood >= c.wood && iron >= c.iron && stone >= c.stone;
                  })();
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBuildingId(b.id)}
                      className={`group rounded-xl border-2 text-left transition-all cursor-pointer overflow-hidden flex flex-col justify-between ${
                        isSelected
                          ? 'bg-gradient-to-b from-[#3A2A18] to-[#23190E] border-[#F5CF6E] ring-1 ring-[#D4A853]/65 shadow-[0_6px_18px_rgba(212,168,83,0.28)]'
                          : 'bg-gradient-to-b from-[#241B12] to-[#17110C] border-[#523F28] hover:border-[#A68148]'
                      }`}
                    >
                      {/* Facility Illustrated Banner Top */}
                      <div className="relative h-14 w-full overflow-hidden border-b border-[#5D462C]/70">
                        <SmartImg
                          src={BUILDING_ART[b.id]}
                          alt={b.name}
                          className="w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#18110B] via-[#1B130C]/60 to-transparent" />
                        <div className="absolute top-1.5 left-2 right-2 flex items-center justify-between gap-1.5">
                          <span className="p-1 rounded bg-[#1B130C]/90 border border-[#8A6A3E] shadow">
                            {BUILDING_ICONS[b.id]}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded bg-black/70 border text-[10.5px] font-mono-num font-extrabold shrink-0 ${
                              lv >= b.maxLevel
                                ? 'border-[#F5B041] text-[#F5CF6E]'
                                : lv === 0
                                ? 'border-[#574939] text-[#9E8C76]'
                                : 'border-[#8C6A3A] text-[#FFE8B3]'
                            }`}
                          >
                            {lv === 0 ? '미건설' : `Lv.${lv}`}
                          </span>
                        </div>
                        <div className="absolute bottom-1 left-2 right-2 flex items-baseline justify-between gap-1">
                          <span className="text-xs font-extrabold text-[#FFF0CE] truncate drop-shadow">{b.name}</span>
                          <span className="text-[10px] font-serif text-[#DFCAA2] shrink-0">{gov.hanja}</span>
                        </div>
                      </div>

                      <div className="p-2 flex items-center justify-between gap-1.5 text-[11px]">
                        {assignedTpl ? (
                          <span className="inline-flex items-center gap-1.5 text-[#75E29C] font-bold truncate">
                            <HeroPortrait
                              src={resolveHeroPortraitUrl(assignedHero, {
                                inventory,
                                specialRegiments,
                                fallbackUrl: assignedTpl.portraitUrl,
                              })}
                              name={assignedTpl.name}
                              size="xs"
                              onClick={(e) => {
                                e.stopPropagation();
                                inspectHero(assignedTpl.id);
                              }}
                              className="!w-5 !h-5 rounded border border-[#5ED098]/60"
                            />
                            <span className="truncate">{assignedTpl.name} +{synergy.efficiencyPct}%</span>
                          </span>
                        ) : (
                          <span className="text-[#8E7C66]">관원 공석</span>
                        )}
                        <div className="flex items-center gap-1 shrink-0">
                          {lv > 0 && (
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                                citadelFacilityOpsUsed[b.id]
                                  ? 'bg-[#211A13] text-[#857561]'
                                  : 'bg-[#463116] border border-[#D4A853]/70 text-[#FFE5A3]'
                              }`}
                            >
                              {citadelFacilityOpsUsed[b.id] ? '완료' : '가동'}
                            </span>
                          )}
                          {canUpgradeNow && (
                            <span className="px-1.5 py-0.5 rounded bg-[#277D55] border border-[#66E3A6]/50 text-[10px] font-extrabold text-white shrink-0">
                              {lv === 0 ? '건설' : '증축'}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Civilization Adjacency Synergies Strip */}
              <div className="rounded-lg bg-[#140F0A] border border-[#4D3A24] p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#F5CF6E]">
                  <span className="inline-flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5" />
                    <span>문명 구획 인접 시너지 네트워크</span>
                  </span>
                  <span className="font-mono-num tabular-nums text-[#DFCAA2]">
                    활성 {govMetrics.activeAdjacencies.length}/{CITADEL_ADJACENCY_LINKS.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 @md:grid-cols-2 gap-1.5">
                  {CITADEL_ADJACENCY_LINKS.map((link) => {
                    const isActive = activeAdjacencyIds.has(link.id);
                    const nameA = CASTLE_BUILDINGS[link.pair[0]].name.split(' · ')[0];
                    const nameB = CASTLE_BUILDINGS[link.pair[1]].name.split(' · ')[0];
                    return (
                      <div
                        key={link.id}
                        className={`px-2 py-1.5 rounded border text-[10.5px] flex items-center justify-between gap-2 ${
                          isActive
                            ? 'bg-[#2B2012] border-[#D4A853]/70 text-[#FFE9BA]'
                            : 'bg-[#19130D] border-[#382A1B] text-[#8E7C66]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-bold truncate">
                            {nameA} ↔ {nameB} · {link.name}
                          </div>
                          <div className="truncate opacity-90">{link.effectLabel}</div>
                        </div>
                        <span className="shrink-0 text-[10px] font-extrabold">
                          {isActive ? '활성' : '대기'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Compact Facility Quick-Selector Strip */}
              <div className="grid grid-cols-2 @md:grid-cols-4 gap-2">
                {filteredBuildings.map((b) => {
                  const lv = buildings[b.id] ?? 0;
                  const isSel = selectedBuildingId === b.id;
                  const assignedHid = citadelAssignments[b.id];
                  const officerName = assignedHid ? HERO_TEMPLATES[assignedHid]?.name : null;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBuildingId(b.id)}
                      className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-[#362614] border-[#E7BC66] text-[#FFE8B3]'
                          : 'bg-[#19130D] border-[#3E3020] text-[#E6D6BC] hover:border-[#8C6D43]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-xs font-bold">
                        <span className="truncate">{b.name}</span>
                        <span className="font-mono-num tabular-nums text-[11px] text-[#F5CF6E]">
                          {lv === 0 ? '미건설' : `Lv.${lv}`}
                        </span>
                      </div>
                      <div className="text-[10.5px] text-[#B8A488] mt-0.5 truncate">
                        {officerName ? `담당: ${officerName}` : '관원 미배속'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

          {/* Right: Selected Facility Inspector & RTK 12/13 Officer Assignment */}
          <div
            data-testid="citadel-facility-inspector"
            className="rounded-xl bg-gradient-to-b from-[#231911] to-[#16100B] border-2 border-[#7A5C36] overflow-hidden flex flex-col justify-between gap-4 shadow-xl"
          >
            <div className="space-y-3.5">
              {/* Illustrated Facility Header Banner */}
              <div className="relative h-28 w-full overflow-hidden border-b-2 border-[#6E522E]">
                <SmartImg
                  src={BUILDING_ART[selectedBuilding.id]}
                  alt={selectedBuilding.name}
                  onClick={() => inspectBuilding(selectedBuilding.id)}
                  title={`${selectedBuilding.name} 상세 정보 보기`}
                  className="w-full h-full object-cover opacity-65 hover:opacity-80 cursor-pointer transition-opacity"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A120B] via-[#1B130C]/65 to-transparent" />
                <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2.5 rounded-lg bg-[#241910]/95 border-2 border-[#D4A853] shrink-0 shadow-lg">
                      {BUILDING_ICONS[selectedBuilding.id]}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#F5CF6E] font-bold">
                        <span>{selectedGovDef.hanja}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {selectedGovDef.districtZone === 'CITADEL_CORE'
                            ? '주성 핵심구'
                            : selectedGovDef.districtZone === 'INNER'
                            ? '내성 군사구'
                            : '외성 둔전구'}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-[#FFF2D4] font-display truncate">{selectedBuilding.name}</h3>
                    </div>
                  </div>
                  <div className="text-right font-mono-num tabular-nums shrink-0 px-2.5 py-1 rounded bg-black/70 border border-[#8A6A3E]">
                    <div className="text-sm font-black text-[#FFE08C]">
                      Lv.{selectedLv} / {selectedBuilding.maxLevel}
                    </div>
                    <div className="text-[10px] text-[#DFCAA2]">
                      {selectedBuilding.category === 'SUPPLY' ? '내정 보급' : '전군 군사'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-4 space-y-3.5">
              <div className="p-3 rounded-lg bg-[#16100B] border border-[#4D3B26] space-y-1.5">
                <div className="text-[11px] font-bold text-[#F5CF6E]">
                  {selectedBuilding.isCivilizationFacility ? '문명 시설 혜택 & 관원 효과' : '시설 효과 & 관원 보너스'}
                </div>
                <div className="text-xs font-mono-num font-bold text-[#75E29C]">{selectedBuilding.effectPerLevel}</div>
                <div className="text-[11px] text-[#DFCAA2]">{selectedGovDef.officerBonusDesc}</div>
                <p className="text-[11px] text-[#B8A58B] pt-1 border-t border-white/10">{selectedBuilding.summary}</p>
              </div>

              {/* 금일 시설 직접 가동 & 시설 숙련도 */}
              {onOperateCitadelFacility && (
                <div className="p-3 rounded-lg bg-gradient-to-r from-[#2D2013] to-[#1D150D] border border-[#8F6C3C] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-[#FFE4A0]">
                      금일 가동 · 숙련 {citadelFacilityMastery[selectedBuilding.id] ?? 0}회
                    </div>
                    <div className="text-[10.5px] text-[#DFCAA2]">
                      관원 효율 기반 자원 즉시 획득
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid={`citadel-operate-${selectedBuilding.id}`}
                    disabled={selectedLv <= 0 || Boolean(citadelFacilityOpsUsed[selectedBuilding.id])}
                    onClick={() => setMapFeedback(onOperateCitadelFacility(selectedBuilding.id))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap ${
                      selectedLv > 0 && !citadelFacilityOpsUsed[selectedBuilding.id]
                        ? 'bg-gradient-to-b from-[#E5B85C] to-[#B4822E] hover:brightness-110 text-[#14110B] cursor-pointer shadow'
                        : 'bg-[#221A12] text-[#7D6C56] cursor-not-allowed'
                    }`}
                  >
                    {selectedLv <= 0
                      ? '미건설'
                      : citadelFacilityOpsUsed[selectedBuilding.id]
                      ? '금일 가동 완료'
                      : '시설 가동 실행'}
                  </button>
                </div>
              )}

              {/* 시설별 특화 RPG 상호작용 패널 */}
              {selectedBuilding.id === 'war_academy' && (
                <div className="p-3 rounded-lg bg-[#121822] border border-[#3E587A] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#93C5FD]">태학 · 후계자 영재 교육</span>
                    <span className="text-[10.5px] font-mono-num text-[#B7C7DF]">
                      태학 Lv.{selectedLv} (Lv.4+ 시 잠재 스탯 2배 성장)
                    </span>
                  </div>
                  {(() => {
                    const unlockedChildren = FAMILY_LINEAGES.map((lin) => ({
                      lin,
                      state: familyChronicle?.children?.[lin.id],
                    })).filter((entry) => entry.state?.unlocked);

                    if (unlockedChildren.length === 0) {
                      return (
                        <div className="p-2.5 rounded bg-[#0E131B] border border-dashed border-[#34465E] text-[11px] text-[#9EA4B0]">
                          해금된 가문 2세 자녀가 없습니다. [장수 교류 → 가문 2세]에서 부모 장수를 육성해 자녀를 해금한 뒤 태학에서 수업할 수 있습니다.
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-2">
                        {unlockedChildren.map(({ lin, state }) => {
                          if (!state) return null;
                          const activeCurrId: TaehakCurriculumId =
                            selectedTaehakCurrByChild[lin.id] ?? state.curriculumId ?? 'MARTIAL_DRILL';
                          const currDef = TAEHAK_CURRICULA[activeCurrId];
                          return (
                            <div
                              key={lin.id}
                              className="p-2.5 rounded-lg bg-[#171E2B] border border-[#2F3E56] space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <div>
                                  <span className="font-bold text-[#F3EFE8]">{state.name}</span>
                                  <span className="ml-1.5 text-[10.5px] text-[#93C5FD]">
                                    Lv.{state.level} · 태학 {state.scholarRank ?? 0}품
                                  </span>
                                </div>
                                <span className="text-[10.5px] font-mono-num text-[#75D488]">
                                  무{state.potentialStats.str} 지{state.potentialStats.int} 통{state.potentialStats.ldr} 민{state.potentialStats.agi}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-1">
                                {(Object.keys(TAEHAK_CURRICULA) as TaehakCurriculumId[]).map((cid) => {
                                  const cd = TAEHAK_CURRICULA[cid];
                                  const isSel = activeCurrId === cid;
                                  return (
                                    <button
                                      key={cid}
                                      type="button"
                                      onClick={() =>
                                        setSelectedTaehakCurrByChild((prev) => ({ ...prev, [lin.id]: cid }))
                                      }
                                      className={`px-2 py-1 rounded text-[10.5px] font-semibold border text-left cursor-pointer ${
                                        isSel
                                          ? 'bg-[#21334A] border-[#60A5FA] text-[#DBEAFE]'
                                          : 'bg-[#111620] border-[#293446] text-[#9EA4B0] hover:text-white'
                                      }`}
                                    >
                                      {cd.name} ({cd.hanja})
                                    </button>
                                  );
                                })}
                              </div>
                              {onEducateChildAtTaehak && (
                                <button
                                  type="button"
                                  disabled={selectedLv <= 0 || gold < currDef.goldCost || food < currDef.foodCost}
                                  onClick={() => setMapFeedback(onEducateChildAtTaehak(lin.id, activeCurrId))}
                                  className={`w-full py-1.5 rounded text-xs font-bold ${
                                    selectedLv > 0 && gold >= currDef.goldCost && food >= currDef.foodCost
                                      ? 'bg-[#2E6EA6] hover:bg-[#3A81BF] text-white cursor-pointer'
                                      : 'bg-[#1E2430] text-[#6B7280] cursor-not-allowed'
                                  }`}
                                >
                                  태학 수업 실행 (은화 {currDef.goldCost} · 식량 {currDef.foodCost})
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}

              {selectedBuilding.id === 'granary_mill' && (
                <div className="p-3 rounded-lg bg-[#1A1C12] border border-[#5B5932] space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#E5B85C]">둔전 대농장 · 출정 식량 보급 관리</span>
                    <span className="font-mono-num text-[#98E6B8]">보유 식량 {food.toLocaleString()}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {(Object.keys(EXPEDITION_RATION_MODES) as ExpeditionRationMode[]).map((modeId) => {
                      const rm = EXPEDITION_RATION_MODES[modeId];
                      const active = expeditionRationMode === modeId;
                      return (
                        <button
                          key={modeId}
                          type="button"
                          onClick={() => onChangeRationMode?.(modeId)}
                          className={`p-2 rounded border text-left cursor-pointer ${
                            active
                              ? 'bg-[#2B2613] border-[#D4A853] text-[#FAF0DC]'
                              : 'bg-[#141510] border-[#2F3325] text-[#A8B0BE] hover:border-[#5D5B3A]'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span>{rm.name} ({rm.hanja})</span>
                            <span className="text-[10.5px] font-mono-num text-[#E5B85C]">전투당 식량 {rm.foodCostPerBattle}</span>
                          </div>
                          <div className="text-[10.5px] text-[#75D488] mt-0.5">{rm.effectLabel}</div>
                        </button>
                      );
                    })}
                  </div>
                  {onConvertFoodToHorseFeed && (
                    <button
                      type="button"
                      disabled={food < 30}
                      onClick={() => setMapFeedback(onConvertFoodToHorseFeed())}
                      className={`w-full py-1.5 rounded text-xs font-bold ${
                        food >= 30
                          ? 'bg-[#2E7D46] hover:bg-[#379453] text-white cursor-pointer'
                          : 'bg-[#1E222A] text-[#6B7280] cursor-not-allowed'
                      }`}
                    >
                      식량 30 → 군마 건초 +2 전환
                    </button>
                  )}
                </div>
              )}

              {(selectedBuilding.id === 'iron_mine' || selectedBuilding.id === 'stone_quarry') && onCraftWeaponMaterial && (
                <div className="p-3 rounded-lg bg-[#141822] border border-[#3E4C68] space-y-2">
                  <div className="text-xs font-bold text-[#93C5FD]">
                    {selectedBuilding.id === 'iron_mine' ? '현철 야철광 제련소' : '화강 석공소 가공장'} · 무기 재료 정련
                  </div>
                  <div className="space-y-1.5">
                    {WEAPON_CRAFT_MATERIAL_IDS.filter(
                      (mid) =>
                        WEAPON_CRAFT_MATERIALS[mid].sourceBuilding === selectedBuilding.id ||
                        (selectedBuilding.id === 'stone_quarry' && mid === 'tempering_flux')
                    ).map((mid) => {
                      const mDef = WEAPON_CRAFT_MATERIALS[mid];
                      const have = weaponCraftMaterials[mid] ?? 0;
                      const canCraftMat =
                        gold >= (mDef.craftCost.gold ?? 0) &&
                        wood >= (mDef.craftCost.wood ?? 0) &&
                        iron >= (mDef.craftCost.iron ?? 0) &&
                        stone >= (mDef.craftCost.stone ?? 0);
                      return (
                        <div
                          key={mid}
                          className="p-2 rounded bg-[#10131B] border border-[#2C3548] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold" style={{ color: mDef.accentColor }}>
                              {mDef.name} ({have}개 보유)
                            </div>
                            <div className="text-[10px] text-[#9EA4B0] font-mono-num">
                              비용: 은 {mDef.craftCost.gold ?? 0}
                              {mDef.craftCost.iron ? ` · 철 ${mDef.craftCost.iron}` : ''}
                              {mDef.craftCost.stone ? ` · 석 ${mDef.craftCost.stone}` : ''}
                              {mDef.craftCost.wood ? ` · 목 ${mDef.craftCost.wood}` : ''}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!canCraftMat}
                            onClick={() => setMapFeedback(onCraftWeaponMaterial(mid, 1))}
                            className={`px-2.5 py-1 rounded text-[11px] font-bold shrink-0 ${
                              canCraftMat
                                ? 'bg-[#364F7A] hover:bg-[#446398] text-white cursor-pointer'
                                : 'bg-[#20242E] text-[#6B7280] cursor-not-allowed'
                            }`}
                          >
                            정련 (+{selectedLv >= 4 ? 2 : 1})
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedBuilding.id === 'merchant_guild' && onExecuteMerchantTrade && (
                <div className="p-3 rounded-lg bg-[#1F1A12] border border-[#6E5631] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#FBBF24]">천하 상단 교역소 · 특약 교역</span>
                    <span className="text-[10.5px] font-mono-num text-[#DFCAA2]">상단 Lv.{selectedLv} (은화 +{selectedLv * 5}%)</span>
                  </div>
                  <div className="space-y-1.5">
                    {MERCHANT_TRADE_OFFERS.map((offer) => (
                      <div
                        key={offer.id}
                        className="p-2 rounded bg-[#15120D] border border-[#3E3222] flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#FAF0DC]">{offer.title}</div>
                          <div className="text-[10.5px] text-[#9EA4B0]">
                            지불: <span className="text-[#E08A7B]">{offer.giveLabel}</span> → 획득:{' '}
                            <span className="text-[#75D488]">{offer.getLabel}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={selectedLv <= 0}
                          onClick={() => setMapFeedback(onExecuteMerchantTrade(offer.id))}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold shrink-0 ${
                            selectedLv > 0
                              ? 'bg-[#B4832E] hover:bg-[#CA9537] text-[#14110B] cursor-pointer'
                              : 'bg-[#22252C] text-[#6B7280] cursor-not-allowed'
                          }`}
                        >
                          교역
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedBuilding.id === 'imperial_forge' && (
                <button
                  type="button"
                  onClick={() => setActiveTab('CRAFT')}
                  className="w-full py-2 px-3 rounded-lg bg-[#2D1D14] hover:bg-[#3C261A] border border-[#D4A853]/70 text-xs font-bold text-[#F5D689] cursor-pointer"
                >
                  천공병기감 진형 무기(쇄창살·파갑 철추·마인철) 강화 공방 열기 →
                </button>
              )}

              {selectedBuilding.id === 'royal_stable' && (
                <button
                  type="button"
                  onClick={() => setActiveTab('STABLE')}
                  className="w-full py-2 px-3 rounded-lg bg-[#261E14] hover:bg-[#35291B] border border-[#D4A853]/70 text-xs font-bold text-[#F5D689] cursor-pointer"
                >
                  명마 마정감(수용 {horses.length}/{getMaxStableCapacity(buildings)}필) · 마구·조련 관리 열기 →
                </button>
              )}

              {selectedBuilding.id === 'grand_citadel' && (
                <div className="p-3 rounded-lg bg-[#1E1710] border border-[#7E603A] space-y-2">
                  <div className="text-xs font-bold text-[#FFE5A8]">대성 정청 · 국정 중추 바로가기</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('GOVERNANCE')}
                      className="py-1.5 px-2.5 rounded bg-[#2B2014] hover:bg-[#3C2D1C] border border-[#9E7B48] text-[11px] font-bold text-[#FFE9BE] cursor-pointer text-left"
                    >
                      통합 국정 · 영토 내정 →
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('COUNCIL')}
                      className="py-1.5 px-2.5 rounded bg-[#1A2532] hover:bg-[#243447] border border-[#5B8FD6]/70 text-[11px] font-bold text-[#CBE3FF] cursor-pointer text-left"
                    >
                      정청 평정 · 삼공 · 방어전 →
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('STRATEGY')}
                      className="py-1.5 px-2.5 rounded bg-[#2E1A16] hover:bg-[#40241F] border border-[#C96B51]/70 text-[11px] font-bold text-[#FFD5C7] cursor-pointer text-left"
                    >
                      군령 · 모략 · 외교 →
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('CASTLES')}
                      className="col-span-2 py-1.5 px-2.5 rounded bg-[#183324] hover:bg-[#224732] border border-[#5ED098] text-[11px] font-bold text-[#C8FCE0] cursor-pointer text-left"
                    >
                      군현 성채 도독부 · 장악 성 관직/타워/창고/방어전 시뮬 관리 ({conqueredProvinceIds.length}/12성) →
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAllMenusModal(true)}
                      className="col-span-2 py-1.5 px-2.5 rounded bg-[#36281A] hover:bg-[#493622] border border-[#D4A853] text-[11px] font-bold text-[#FFF0CE] cursor-pointer text-left"
                    >
                      치소 통합 메뉴판 →
                    </button>
                  </div>
                </div>
              )}

              {selectedBuilding.id === 'book_hall' && (
                <div className="p-3 rounded-lg bg-[#141A24] border border-[#496A96] space-y-2">
                  <div className="text-xs font-bold text-[#A5D8FF]">병서고 · 스킬 비서 보관 및 일괄 분해</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveChisoModal('WAREHOUSE')}
                      className="py-1.5 px-2.5 rounded bg-[#1B283A] hover:bg-[#263850] border border-[#5B8FD6] text-[11px] font-bold text-[#CFE6FF] cursor-pointer text-left"
                    >
                      치소 창고 · 병서고 모달 →
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenWarehouse ? onOpenWarehouse('SKILL_BOOKS') : onOpenTab?.('WAREHOUSE')
                      }
                      className="py-1.5 px-2.5 rounded bg-[#2A1F16] hover:bg-[#3A2B1E] border border-[#9E7B48] text-[11px] font-bold text-[#F5D689] cursor-pointer text-left"
                    >
                      전체 스킬 비서·분해 창고 →
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenTroopHallMode ? onOpenTroopHallMode('BOOK') : onOpenTab?.('TROOP_HALL')
                      }
                      className="col-span-2 py-1.5 px-2.5 rounded bg-[#241B36] hover:bg-[#32264B] border border-[#8B5CF6]/70 text-[11px] font-bold text-[#E9D5FF] cursor-pointer text-left"
                    >
                      병영 전설 비기 · 비전 병법 전당 열기 →
                    </button>
                  </div>
                </div>
              )}

              {selectedBuilding.id === 'war_shrine' && (
                <div className="p-3 rounded-lg bg-[#241712] border border-[#9A5B36] space-y-2">
                  <div className="text-xs font-bold text-[#FFB89E]">무신묘 · 특수 진형 · 극살 병기 · 정예병단</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCraftSubTab('SPECIAL_FORMATIONS');
                        setActiveTab('CRAFT');
                      }}
                      className="py-1.5 px-2.5 rounded bg-[#331F16] hover:bg-[#472B1F] border border-[#D48A53] text-[11px] font-bold text-[#FFE3C8] cursor-pointer text-left"
                    >
                      특수 진형 전당 →
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCraftSubTab('GEUKSAL');
                        setActiveTab('CRAFT');
                      }}
                      className="py-1.5 px-2.5 rounded bg-[#382112] hover:bg-[#4E2E19] border border-[#F59E0B]/80 text-[11px] font-bold text-[#FDE68A] cursor-pointer text-left"
                    >
                      천공 극살 제련방 →
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenTroopHallMode
                          ? onOpenTroopHallMode('TROOP', 'SPECIAL')
                          : onOpenTab?.('TROOP_HALL')
                      }
                      className="py-1.5 px-2.5 rounded bg-[#1A2633] hover:bg-[#243547] border border-[#5B8FD6]/70 text-[11px] font-bold text-[#CBE3FF] cursor-pointer text-left"
                    >
                      정예병단 전당 →
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenTrainingSubTab
                          ? onOpenTrainingSubTab('COURTYARD')
                          : onOpenTab?.('TRAINING_GROUND')
                      }
                      className="py-1.5 px-2.5 rounded bg-[#192A20] hover:bg-[#223B2D] border border-[#5ED098]/70 text-[11px] font-bold text-[#B7F7D6] cursor-pointer text-left"
                    >
                      연무장 · 능력치 상점 →
                    </button>
                  </div>
                </div>
              )}

              {selectedBuilding.id === 'cathedral' && (
                <div className="p-3 rounded-lg bg-[#231D14] border border-[#C6A259] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#FFE9B8]">대성당 · 성기사 성소 & 성물전 연계</span>
                    <span className="text-[10.5px] font-mono-num text-[#DFCAA2]">
                      {fullSave?.paladinSanctuary?.unlocked
                        ? `축성 Lv.${fullSave.paladinSanctuary.consecrationLevel}`
                        : '미개방'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenTroopHallMode
                          ? onOpenTroopHallMode('TROOP', 'SPECIAL')
                          : onOpenTab?.('TROOP_HALL')
                      }
                      className="py-1.5 px-2.5 rounded bg-[#3A2D18] hover:bg-[#4D3B20] border border-[#E5B85C] text-[11px] font-bold text-[#FFF0CE] cursor-pointer text-left"
                    >
                      성기사 성소 (병영) 열기 →
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTab?.('RELIC_HALL')}
                      className="py-1.5 px-2.5 rounded bg-[#2B1D3B] hover:bg-[#3A2750] border border-[#A855F7]/70 text-[11px] font-bold text-[#E9D5FF] cursor-pointer text-left"
                    >
                      성물전 (승급·각인) 열기 →
                    </button>
                  </div>
                </div>
              )}

              {selectedBuilding.id === 'windmill' && (
                <div className="p-3 rounded-lg bg-[#16231B] border border-[#4D855E] space-y-2">
                  <div className="text-xs font-bold text-[#9CF2C1]">풍차 수리소 · 생산·세공·요리·상단 연계</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('INDUSTRY')}
                      className="py-1.5 px-2 rounded bg-[#1B3124] hover:bg-[#254331] border border-[#5ED098]/70 text-[11px] font-bold text-[#C8FCE0] cursor-pointer text-center"
                    >
                      생산·가구 →
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToEconomy('LIFE_CRAFT', 'FOOD')}
                      className="py-1.5 px-2 rounded bg-[#2E2314] hover:bg-[#3F301B] border border-[#D4A853]/70 text-[11px] font-bold text-[#FFE5A8] cursor-pointer text-center"
                    >
                      요리·생활공방 →
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('CARAVAN')}
                      className="py-1.5 px-2 rounded bg-[#182930] hover:bg-[#223943] border border-[#66B8F2]/70 text-[11px] font-bold text-[#BFE6FF] cursor-pointer text-center"
                    >
                      상단·세금 →
                    </button>
                  </div>
                </div>
              )}

              {selectedBuilding.id === 'apothecary_hall' && (
                <div className="p-3 rounded-lg bg-[#1D1622] border border-[#7E528F] space-y-2">
                  <div className="text-xs font-bold text-[#E9D5FF]">의관 약방 · 부상 치료 · 전사 부활 · 약주 조제</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('GOVERNANCE')}
                      className="py-1.5 px-2.5 rounded bg-[#2E1E38] hover:bg-[#3F294D] border border-[#C084FC]/70 text-[11px] font-bold text-[#F3E8FF] cursor-pointer text-left"
                    >
                      부상 치료 · 전사자 부활 →
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToEconomy('LIFE_CRAFT', 'LIQUOR')}
                      className="py-1.5 px-2.5 rounded bg-[#182B22] hover:bg-[#213B2F] border border-[#5ED098]/70 text-[11px] font-bold text-[#B7F7D6] cursor-pointer text-left"
                    >
                      생활 제작 (약주·양조) →
                    </button>
                  </div>
                </div>
              )}

              {selectedBuilding.id === 'shadow_pavilion' && (
                <div className="p-3 rounded-lg bg-[#1A1621] border border-[#645582] space-y-2">
                  <div className="text-xs font-bold text-[#DDD6FE]">암영각 · 모략 첩보 · 12주 세력 외교 협상</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('STRATEGY')}
                      className="py-1.5 px-2.5 rounded bg-[#2B1F2E] hover:bg-[#3D2C42] border border-[#C084FC]/70 text-[11px] font-bold text-[#F3E8FF] cursor-pointer text-left"
                    >
                      군령 · 모략 작전실 →
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTab?.('INTERACTION')}
                      className="py-1.5 px-2.5 rounded bg-[#182B22] hover:bg-[#213B2F] border border-[#5ED098]/70 text-[11px] font-bold text-[#B7F7D6] cursor-pointer text-left"
                    >
                      12주 세력 외교 협상 →
                    </button>
                    {onOpenWarCouncil && (
                      <button
                        type="button"
                        onClick={onOpenWarCouncil}
                        className="col-span-2 py-1.5 px-2.5 rounded bg-[#2A2215] hover:bg-[#3B301E] border border-[#D4A853]/70 text-[11px] font-bold text-[#FFE5A8] cursor-pointer text-left"
                      >
                        참모실 브리핑 · 전략 요약 보기 →
                      </button>
                    )}
                  </div>
                </div>
              )}

              {selectedAdjacencyLinks.length > 0 && (
                <div className="p-3 rounded-lg bg-[#13161C] border border-[#2B323E] space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#D4A853] flex items-center gap-1">
                    <Link2 className="w-3.5 h-3.5" />
                    <span>연계 문명 시너지 (양측 Lv.1 이상 시 자동 발동)</span>
                  </div>
                  <div className="space-y-1">
                    {selectedAdjacencyLinks.map((link) => {
                      const otherId = link.pair[0] === selectedBuilding.id ? link.pair[1] : link.pair[0];
                      const otherName = CASTLE_BUILDINGS[otherId].name;
                      const isActive = activeAdjacencyIds.has(link.id);
                      return (
                        <div
                          key={link.id}
                          className={`text-[11px] flex items-center justify-between gap-2 ${
                            isActive ? 'text-[#75D488]' : 'text-[#8E96A4]'
                          }`}
                        >
                          <span className="truncate">
                            [{otherName}] {link.name}: {link.effectLabel}
                          </span>
                          <span className="shrink-0 font-bold">{isActive ? '발동 중' : '대기'}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Officer Assignment Panel (삼국지 12/13 관원 배속) */}
              <div className="p-3.5 rounded-lg bg-[#14171D] border border-[#363E4D] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[#F5D689] flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-[#D4A853]" />
                    <span>{selectedGovDef.officerRoleTitle} 배속</span>
                  </div>
                  <span className="text-[11px] text-[#9EA4B0]">
                    적성: {STAT_LABEL_KO[selectedGovDef.primaryStat]} · {STAT_LABEL_KO[selectedGovDef.secondaryStat]}
                  </span>
                </div>

                {selectedOfficerHero && HERO_TEMPLATES[selectedOfficerHero.id] ? (
                  <div className="flex items-center gap-3 p-2.5 rounded-lg bg-[#1B2028] border border-[#4D3D2A]">
                    <HeroPortrait
                      src={resolveHeroPortraitUrl(selectedOfficerHero, {
                        inventory,
                        specialRegiments,
                        fallbackUrl: HERO_TEMPLATES[selectedOfficerHero.id].portraitUrl,
                      })}
                      name={HERO_TEMPLATES[selectedOfficerHero.id].name}
                      element={HERO_TEMPLATES[selectedOfficerHero.id].element}
                      promotionTier={selectedOfficerHero.promotionTier}
                      size="md"
                      onClick={() => inspectHero(selectedOfficerHero.id)}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => inspectHero(selectedOfficerHero.id)}
                          className="text-sm font-bold text-[#F3EFE8] hover:text-[#F5D689] hover:underline cursor-pointer"
                        >
                          {HERO_TEMPLATES[selectedOfficerHero.id].name}
                        </button>
                        <span className="text-xs font-mono-num tabular-nums font-bold text-[#65D16E]">
                          효율 +{selectedOfficerSynergy.efficiencyPct}%
                        </span>
                      </div>
                      <div className="text-[11px] font-mono-num text-[#C6CBD4]">
                        {STAT_LABEL_KO[selectedGovDef.primaryStat]} {selectedOfficerSynergy.primaryStatValue} ·{' '}
                        {STAT_LABEL_KO[selectedGovDef.secondaryStat]} {selectedOfficerSynergy.secondaryStatValue}
                      </div>
                      {selectedOfficerSynergy.matchedTraitNames.length > 0 && (
                        <div className="text-[11px] text-[#F5D689]">
                          특기 시너지 일치: {selectedOfficerSynergy.matchedTraitNames.join(' · ')}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-[#191D24] border border-dashed border-[#363E4D] text-xs text-[#9EA4B0] text-center">
                    현재 {selectedGovDef.officerRoleTitle} 직위가 공석입니다. 무장을 배속하면 시설 산출량과 전군 효율이 크게 상승합니다.
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`${selectedBuilding.name} 담당 관원 선택`}
                      value={selectedAssignedHeroId ?? ''}
                      onChange={(e) => onAssignCitadelOfficer?.(selectedBuilding.id, e.target.value || undefined)}
                      className="flex-1 min-w-0 px-2.5 py-2 rounded-lg bg-[#1D222B] border border-[#384050] text-xs text-[#F3EFE8] cursor-pointer"
                    >
                      <option value="">공석 (배속 해제)</option>
                      {rankedCandidatesForSelected.map(({ hero, tpl, syn, alreadyOther }) => (
                        <option key={hero.id} value={hero.id}>
                          {tpl?.name ?? hero.id} ({STAT_LABEL_KO[selectedGovDef.primaryStat]} {syn.primaryStatValue} · 효율 +
                          {syn.efficiencyPct}%{syn.matchedTraitNames.length > 0 ? ' · 특기일치' : ''}
                          {alreadyOther ? ` · [${CASTLE_BUILDINGS[alreadyOther].name} 이동]` : ''})
                        </option>
                      ))}
                    </select>

                    {bestUnassignedCandidate && onAssignCitadelOfficer && (
                      <button
                        type="button"
                        onClick={() => onAssignCitadelOfficer(selectedBuilding.id, bestUnassignedCandidate.hero.id)}
                        className="px-3 py-2 rounded-lg bg-[#273345] hover:bg-[#324259] border border-[#4F94D4]/50 text-xs font-semibold text-[#A3D1FF] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        최적 배속
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Facility Upgrade Footer */}
            <div className="px-4 pb-4 pt-3 border-t border-[#4B3926] space-y-2.5">
              {selectedIsMax ? (
                <div className="py-2.5 text-center rounded-lg bg-[#1D150D] border border-[#8A6A3E] text-xs font-bold text-[#F5CF6E]">
                  최고 단계 (Lv.{selectedBuilding.maxLevel}) 증축 완료
                </div>
              ) : (
                <>
                  {govMetrics.buildCostDiscountPct > 0 && (
                    <div className="text-[11px] font-mono-num text-[#75D488] text-right">
                      증축 비용 -{govMetrics.buildCostDiscountPct}% 할인 적용
                    </div>
                  )}
                  <div className="grid grid-cols-4 gap-1.5 text-[11px] font-mono-num tabular-nums text-center bg-[#140F0A] p-2 rounded-lg border border-[#493722]">
                    <span className={gold >= selectedCost.gold ? 'text-[#F5CF6E]' : 'text-[#E05A47]'}>
                      은화 {selectedCost.gold}
                    </span>
                    <span className={wood >= selectedCost.wood ? 'text-[#5ED098]' : 'text-[#E05A47]'}>
                      목 {selectedCost.wood}
                    </span>
                    <span className={iron >= selectedCost.iron ? 'text-[#8DA2FB]' : 'text-[#E05A47]'}>
                      철 {selectedCost.iron}
                    </span>
                    <span className={stone >= selectedCost.stone ? 'text-[#D7A974]' : 'text-[#E05A47]'}>
                      석 {selectedCost.stone}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={!selectedCanAfford}
                    onClick={() => onUpgradeBuilding(selectedBuilding.id)}
                    className={`w-full py-2.5 px-4 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                      selectedCanAfford
                        ? 'bg-gradient-to-b from-[#E5B85C] to-[#B07E29] hover:brightness-110 text-[#140E08] border border-[#FFE199] cursor-pointer shadow'
                        : 'bg-[#211A12] border border-[#3E3021] text-[#6E5F4D] cursor-not-allowed'
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                    <span>{selectedLv === 0 ? `${selectedBuilding.name} 건설 착수` : `Lv.${selectedLv + 1} 증축 착수`}</span>
                  </button>
                </>
              )}
            </div>
            </div>
          </div>
          </div>

          {fullSave && (
            <React.Suspense
              fallback={
                <div className="p-4 text-center text-xs text-[#C7B391] bg-[#16100C] rounded-lg border border-[#3E3123]">
                  영토 분석 차트를 불러오는 중...
                </div>
              }
            >
              <LazyCitadelRegionalD2Chart
                save={fullSave}
                compact
                onSelectCastle={(pid) => {
                  setFocusedCastleProvinceId(pid);
                  setActiveTab('CASTLES');
                }}
                onOpenUnification={onOpenUnification}
              />
            </React.Suspense>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* DISTRICT 2: 정청 평정 · 내정 집무 · 특별 군의 · 출정 군령 · 관청 장부  */}
      {/* ===================================================================== */}
      {activeTab === 'COUNCIL' && (
        <div className="space-y-4">
          {affairFeedback && (
            <div className="px-3.5 py-2.5 rounded-lg border border-[#D4A853]/70 bg-[#241D14] text-xs font-semibold text-[#F6E4BA]">
              {affairFeedback}
            </div>
          )}

          {/* 2A. 정청 군사(책사) 임명 & 평정 현황 */}
          <div className="relative overflow-hidden rounded-xl border-2 border-[#7A5C36] bg-[#18110B] shadow-lg">
            <SmartImg
              src={BACKDROP_IMPERIAL_SCROLL}
              alt="정청 군사 회의"
              className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
            />
            <div className="relative p-4 bg-gradient-to-r from-[#1A120B]/92 via-[#231910]/86 to-[#140E09]/92 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                {strategistHero && HERO_TEMPLATES[strategistHero.id] ? (
                  <HeroPortrait
                    src={resolveHeroPortraitUrl(strategistHero, {
                      inventory,
                      specialRegiments,
                      fallbackUrl: HERO_TEMPLATES[strategistHero.id].portraitUrl,
                    })}
                    name={HERO_TEMPLATES[strategistHero.id].name}
                    element={HERO_TEMPLATES[strategistHero.id].element}
                    promotionTier={strategistHero.promotionTier}
                    size="md"
                    onClick={() => inspectHero(strategistHero.id)}
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-[#21170E] border-2 border-dashed border-[#7E603A] flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5 text-[#A68C69]" />
                  </div>
                )}
                <div className="space-y-1 min-w-0">
                  <div className="text-xs font-extrabold text-[#F5CF6E]">정청 군사 (軍師 · 參謀)</div>
                  <div className="text-sm font-extrabold text-[#FFF1D2]">
                    {councilBonus.heroName
                      ? `${councilBonus.heroName} (지력 ${councilBonus.intVal} · 통솔 ${councilBonus.ldrVal})`
                      : '정청 군사 미임명'}
                  </div>
                  <p className="text-xs text-[#DFCAA2]">
                    {councilBonus.heroId
                      ? `내정 집무 +${councilBonus.affairBonusPct}% · 탐색 제련석 +${councilBonus.extraScoutStones}`
                      : '책사·명장을 군사로 임명하면 내정 집무 성과와 인재 탐색이 강화됩니다.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <select
                  aria-label="정청 군사 선택"
                  value={citadelCouncilStrategistId ?? ''}
                  onChange={(e) => onAssignCouncilStrategist?.(e.target.value || undefined)}
                  className="px-3 py-2 rounded-lg bg-[#1A130D] border border-[#7E603A] text-xs text-[#FFF0CE] cursor-pointer min-w-[210px]"
                >
                  <option value="">군사 공석</option>
                  {[...heroList]
                    .sort((a, b) => getCouncilStrategistBonus(b).affairBonusPct - getCouncilStrategistBonus(a).affairBonusPct)
                    .map((h) => {
                      const cb = getCouncilStrategistBonus(h);
                      return (
                        <option key={h.id} value={h.id}>
                          {cb.heroName} (지력 {cb.intVal} · 집무 +{cb.affairBonusPct}%)
                        </option>
                      );
                    })}
                </select>
              </div>
            </div>
          </div>

          {/* 2A-2. 조정 삼공 내각 (태위 · 사도 · 사공) */}
          <div
            data-testid="citadel-samgong-section"
            className="rounded-xl bg-gradient-to-b from-[#261D13] to-[#17110B] border-2 border-[#7E5D35] p-4 space-y-3 shadow-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#5A442A]">
              <div>
                <h2 className="text-sm font-extrabold text-[#FFE9B8] flex items-center gap-1.5">
                  <Crown className="w-4 h-4 text-[#F5CF6E]" />
                  <span>조정 삼공 내각 (태위 · 사도 · 사공)</span>
                  <span className="text-[11px] font-mono-num px-2 py-0.5 rounded bg-[#3A2814] border border-[#8E6B3B] text-[#F7DC94]">
                    임명 {samgongEval.appointedCount}/3 · 총 품계 {samgongEval.totalRank}품
                  </span>
                </h2>
                <p className="text-[11px] text-[#CEBA93] mt-0.5">
                  휘하 장수를 태위·사도·사공에 임명하고 품계(1~5품)를 높여 전군 전투력과 치소 내정 효율을 극대화합니다.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[10px] font-mono-num">
                <span className="px-2 py-0.5 rounded bg-[#2C1816] border border-[#7C3B34] text-[#FCA5A5]">
                  전군 공+{samgongEval.armyBonuses.atkPct}% · 책+{samgongEval.armyBonuses.magPct}% · 방+{samgongEval.armyBonuses.defPct}% · 병+{samgongEval.armyBonuses.hpPct}%
                </span>
                <span className="px-2 py-0.5 rounded bg-[#18262E] border border-[#386178] text-[#93C5FD]">
                  일일 금화+{samgongEval.civicBonuses.dailyGoldPct}% · 자원+{samgongEval.civicBonuses.dailyResourcePct}% · 축성비-{samgongEval.civicBonuses.buildingDiscountPct}% · 친화+{samgongEval.civicBonuses.affectionGainBonusPct}%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 @xl:grid-cols-3 gap-3">
              {THREE_EXCELLENCY_DEFS.map((def) => {
                const report = samgongEval.seatReports[def.id];
                const seat = report.seat;
                const hero = report.hero;
                const tpl = hero ? HERO_TEMPLATES[hero.id] : undefined;
                const cost = hero ? getSamgongPromotionCost(seat.rank) : null;
                const canPromote = Boolean(
                  hero &&
                    cost &&
                    onPromoteSamgongRank &&
                    gold >= cost.gold &&
                    fame >= cost.fame
                );
                const sortedCandidates = [...heroList].sort((a, b) => {
                  const capA = getHeroBaseTrainedStats(a, a.troopClass).capped;
                  const capB = getHeroBaseTrainedStats(b, b.troopClass).capped;
                  const scoreA =
                    (capA[def.primaryStat] ?? 10) +
                    (capA[def.secondaryStat] ?? 10) * 0.6;
                  const scoreB =
                    (capB[def.primaryStat] ?? 10) +
                    (capB[def.secondaryStat] ?? 10) * 0.6;
                  return scoreB - scoreA;
                });

                return (
                  <div
                    key={def.id}
                    className="rounded-lg bg-[#1A130C] border border-[#5D462C] p-3 flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span
                              className="text-xs font-extrabold"
                              style={{ color: def.accentColor }}
                            >
                              {def.title}
                            </span>
                            <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-[#2B2014] border border-[#6E5332] text-[#F3D89A]">
                              {seat.rank}품 / {MAX_SAMGONG_RANK}품
                            </span>
                          </div>
                          <p className="text-[10px] text-[#BDA982] mt-0.5">{def.subtitle}</p>
                        </div>
                        {hero && tpl ? (
                          <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#8D6C3E] shrink-0">
                            <HeroPortrait
                              src={resolveHeroPortraitUrl(hero, {
                                inventory,
                                specialRegiments,
                                fallbackUrl: tpl.portraitUrl,
                              })}
                              name={tpl.name}
                              element={tpl.element}
                              promotionTier={hero.promotionTier}
                              onClick={() => inspectHero(hero.id)}
                              className="!w-full !h-full"
                            />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-lg border border-dashed border-[#5B472E] bg-[#140F0A] flex items-center justify-center text-[10px] text-[#7D6C52] shrink-0">
                            공석
                          </div>
                        )}
                      </div>

                      <div className="rounded bg-[#130E09] border border-[#3E301F] px-2.5 py-1.5 space-y-0.5">
                        <div className="text-[11px] font-bold text-[#FBE5B0]">
                          {hero && tpl
                            ? `${tpl.name} (Lv.${hero.level} · 공헌지수 ${report.statScore})`
                            : '미임명 상태'}
                        </div>
                        <div className="text-[10px] text-[#9DD9A8] leading-snug">
                          {report.bonusSummary}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1 border-t border-[#3B2D1D]">
                      <select
                        aria-label={`${def.title} 임명 장수`}
                        value={seat.heroId ?? ''}
                        onChange={(e) => {
                          if (!onAppointSamgong) return;
                          const val = e.target.value || null;
                          setAffairFeedback(onAppointSamgong(def.id, val));
                        }}
                        className="w-full px-2 py-1.5 rounded bg-[#140F0A] border border-[#6C5232] text-[11px] text-[#FFF0CE] cursor-pointer"
                      >
                        <option value="">관직 해임 (공석)</option>
                        {sortedCandidates.map((h) => {
                          const capH = getHeroBaseTrainedStats(h, h.troopClass).capped;
                          const pVal = capH[def.primaryStat] ?? 10;
                          const sVal = capH[def.secondaryStat] ?? 10;
                          const pLabel = CRAFT_STAT_LABEL_KO[def.primaryStat] ?? def.primaryStat;
                          const sLabel = CRAFT_STAT_LABEL_KO[def.secondaryStat] ?? def.secondaryStat;
                          return (
                            <option key={h.id} value={h.id}>
                              {HERO_TEMPLATES[h.id]?.name ?? h.id} ({pLabel} {pVal} · {sLabel} {sVal})
                            </option>
                          );
                        })}
                      </select>

                      <button
                        type="button"
                        disabled={!hero || !cost || !canPromote}
                        onClick={() => {
                          if (!onPromoteSamgongRank) return;
                          setAffairFeedback(onPromoteSamgongRank(def.id));
                        }}
                        className={`w-full py-1.5 px-2.5 rounded text-[11px] font-bold transition-colors ${
                          !hero
                            ? 'bg-[#221D17] text-[#6F6352] cursor-not-allowed'
                            : !cost
                            ? 'bg-[#253122] text-[#A8D89A] border border-[#4E7A44] cursor-default'
                            : canPromote
                            ? 'bg-gradient-to-r from-[#D4A853] to-[#B78432] hover:brightness-110 text-[#120E09] cursor-pointer'
                            : 'bg-[#251E16] text-[#8E7B5F] border border-[#4A3B28] cursor-not-allowed'
                        }`}
                      >
                        {!hero
                          ? '장수 임명 후 품계 승급 가능'
                          : !cost
                          ? '최고 품계 도달 (5품)'
                          : `${seat.rank + 1}품 승급 · 금화 ${cost.gold.toLocaleString()} · 명성 ${cost.fame}`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2B. 금일 치소 내정 집무 (3종) */}
          <div className="rounded-xl bg-gradient-to-b from-[#231A12] to-[#16100B] border-2 border-[#6B5030] p-4 space-y-3 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#5A442A]">
              <h2 className="text-sm font-extrabold text-[#FFE9B8] flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-[#E5B85C]" />
                <span>금일 내정 집무 ({completedAffairsCount}/{CITADEL_AFFAIRS.length})</span>
              </h2>
              <span className="text-xs font-mono-num text-[#DFCAA2]">
                최종 보급: {lastSupplyClaimDate ?? '미수령'}
              </span>
            </div>

            <div className="grid grid-cols-1 @xl:grid-cols-3 gap-3">
              {CITADEL_AFFAIRS.map((affair) => {
                const done = Boolean(citadelAffairsUsed[affair.id]);
                const yields = getCitadelAffairYields(buildings, affair.id, govOptions);
                const canAfford = !done && gold >= yields.goldCost;

                const rewardList: string[] = [];
                if (yields.gold > 0) rewardList.push(`은화 +${yields.gold}`);
                if (yields.wood > 0) rewardList.push(`목재 +${yields.wood}`);
                if (yields.iron > 0) rewardList.push(`철광 +${yields.iron}`);
                if (yields.stone > 0) rewardList.push(`석재 +${yields.stone}`);
                if (yields.masterBooks > 0) rewardList.push(`명장비결 +${yields.masterBooks}`);
                if (yields.refinementStones > 0) rewardList.push(`제련석 +${yields.refinementStones}`);
                if (yields.classManuals > 0) rewardList.push(`병종교본 +${yields.classManuals}`);
                if (yields.promotionSeals > 0) rewardList.push(`공훈인장 +${yields.promotionSeals}`);
                if (yields.fame > 0) rewardList.push(`명성 +${yields.fame}`);

                const artSrc =
                  affair.id === 'HARVEST_SUPPLY'
                    ? SUPPLY_ART.supply
                    : affair.id === 'MILITARY_DRILL'
                    ? SUPPLY_ART.scroll
                    : SUPPLY_ART.jadeSeal;

                return (
                  <div
                    key={affair.id}
                    className={`rounded-xl border-2 overflow-hidden flex flex-col justify-between transition-all ${
                      done ? 'bg-[#17120D] border-[#3C3022] opacity-75' : 'bg-gradient-to-b from-[#2A1F15] to-[#1A130D] border-[#7D5E38] shadow'
                    }`}
                  >
                    <div className="px-3 py-1.5 bg-black/35 border-b border-white/10 flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#FFE9B8] truncate">{affair.name}</span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-[#66E3A6] text-[11px] font-bold shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>완료</span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono-num tabular-nums text-[#F5CF6E] font-bold shrink-0">
                          {yields.goldCost > 0 ? `은화 ${yields.goldCost}` : '무료'}
                        </span>
                      )}
                    </div>

                    <div className="p-3 flex items-start gap-2.5 flex-1">
                      <button
                        type="button"
                        onClick={() =>
                          inspectGeneric({
                            title: affair.name,
                            subtitle: affair.subtitle,
                            badge: '치소 내정 집무',
                            imageUrl: artSrc,
                            accentColor: '#E5B85C',
                            summary: affair.description,
                            details: rewardList,
                          })
                        }
                        title={`${affair.name} 상세 정보`}
                        className="w-11 h-11 rounded-lg border border-[#8A6A3E] hover:border-[#F5D689] bg-[#21160C] overflow-hidden shrink-0 cursor-pointer transition-transform hover:scale-105"
                      >
                        <SmartImg src={artSrc} alt={affair.name} className="w-full h-full object-cover" />
                      </button>
                      <div className="min-w-0 space-y-1 flex-1">
                        <div className="text-[11px] text-[#E5B85C] font-bold">{affair.subtitle}</div>
                        <div className="text-xs font-mono-num tabular-nums font-bold text-[#75E29C]">
                          {rewardList.join(' · ')}
                        </div>
                        <p className="text-[11px] text-[#CBB89C] leading-snug">{affair.description}</p>
                        {yields.bonusLabel && (
                          <div className="text-[10.5px] text-[#A69276]">{yields.bonusLabel}</div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford || !onPerformCitadelAffair}
                      onClick={() => {
                        if (!onPerformCitadelAffair) return;
                        setAffairFeedback(onPerformCitadelAffair(affair.id));
                      }}
                      className={`w-full py-2 px-4 border-t text-xs font-extrabold transition-all whitespace-nowrap ${
                        done
                          ? 'bg-[#1D160F] border-[#382C1E] text-[#6E5F4D] cursor-not-allowed'
                          : canAfford
                          ? 'bg-gradient-to-b from-[#E5B85C] to-[#B07E29] hover:brightness-110 border-[#FFE199] text-[#140E08] cursor-pointer'
                          : 'bg-[#211A12] border-[#3E3021] text-[#6E5F4D] cursor-not-allowed'
                      }`}
                    >
                      {done ? '금일 집무 완료' : canAfford ? '내정 집무 집행' : `은화 부족 (${yields.goldCost})`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2C. 정청 특별 군의 */}
          <div className="rounded-xl bg-gradient-to-b from-[#231A12] to-[#16100B] border-2 border-[#6B5030] p-4 space-y-3 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#5A442A]">
              <h2 className="text-sm font-extrabold text-[#FFE9B8] flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-[#66E3A6]" />
                <span>정청 특별 군의 ({completedCouncilCount}/{CITADEL_COUNCIL_ORDERS.length})</span>
              </h2>
              <span className="text-xs font-mono-num text-[#75E29C]">
                군사 보너스 {councilBonus.heroId ? `+${councilBonus.affairBonusPct}%` : '미적용'}
              </span>
            </div>

            <div className="grid grid-cols-1 @xl:grid-cols-3 gap-3">
              {CITADEL_COUNCIL_ORDERS.map((order) => {
                const done = Boolean(citadelCouncilUsed[order.id]);
                const canAfford = !done && gold >= order.goldCost && Boolean(onPerformCitadelCouncilOrder);

                return (
                  <div
                    key={order.id}
                    className={`p-3.5 rounded-xl border-2 flex flex-col justify-between gap-3 ${
                      done ? 'bg-[#17120D] border-[#3C3022] opacity-75' : 'bg-gradient-to-b from-[#291E14] to-[#19130D] border-[#6E5434]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="p-2 rounded-lg bg-[#1A120B] border border-[#7E5D36]">
                            {COUNCIL_ICONS[order.id]}
                          </span>
                          <div>
                            <div className="text-sm font-extrabold text-[#FFF0CE]">
                              {order.name} ({order.hanja})
                            </div>
                            <div className="text-[11px] text-[#78B5EE] font-semibold">{order.subtitle}</div>
                          </div>
                        </div>
                        <span className="text-xs font-mono-num tabular-nums text-[#F5CF6E] font-bold">
                          {done ? '완료' : `은화 ${order.goldCost}`}
                        </span>
                      </div>
                      <p className="text-xs text-[#CBB89C] leading-relaxed">{order.description}</p>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        if (!onPerformCitadelCouncilOrder) return;
                        setAffairFeedback(onPerformCitadelCouncilOrder(order.id));
                      }}
                      className={`w-full py-2 px-4 rounded-lg text-xs font-extrabold transition-all whitespace-nowrap ${
                        done
                          ? 'bg-[#1D160F] text-[#6E5F4D] cursor-not-allowed'
                          : canAfford
                          ? 'bg-gradient-to-b from-[#2E547A] to-[#1D3752] hover:brightness-110 text-[#E6F2FF] border border-[#6EB4F5]/70 cursor-pointer shadow'
                          : 'bg-[#211A12] text-[#6E5F4D] cursor-not-allowed'
                      }`}
                    >
                      {done ? '금일 군의 완료' : canAfford ? `${order.name} 집행` : `은화 부족 (${order.goldCost})`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2D. 출정 군령 (최대 2개) & 관청 정무 장부 */}
          <div className="grid grid-cols-1 @3xl:grid-cols-[1.5fr_1fr] gap-4">
            <div className="rounded-xl bg-[#1B1F26] border border-[#353C4A] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Swords className="w-4 h-4 text-[#E05A47]" />
                  <h2 className="text-sm font-bold text-[#F3EFE8]">치소 출정 군령 (최대 2개 동시 발령)</h2>
                </div>
                <span className="text-xs font-mono-num text-[#D4A853]">발령 중 {activeCitadelEdicts.length}/2</span>
              </div>

              <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
                {CITADEL_EDICTS.map((ed) => {
                  const isActive = activeCitadelEdicts.includes(ed.id);
                  const canActivate = !isActive && activeCitadelEdicts.length < 2 && gold >= ed.goldCost;
                  return (
                    <div
                      key={ed.id}
                      className={`p-3 rounded-lg border flex flex-col justify-between gap-2 transition-colors ${
                        isActive ? 'bg-[#281F15] border-[#D4A853]/85' : 'bg-[#161920] border-[#2C333F]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-[#F3EFE8]">{ed.name}</span>
                          <span className="text-xs font-mono-num font-bold text-[#D4A853]">
                            {isActive ? '발령 중' : `${ed.goldCost}은`}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#75D488] font-semibold">{ed.effectLabel}</div>
                        <p className="text-[11px] text-[#9EA4B0]">{ed.summary}</p>
                      </div>
                      <button
                        type="button"
                        disabled={!isActive && !canActivate}
                        onClick={() => onToggleCitadelEdict?.(ed.id)}
                        className={`w-full py-1.5 px-3 rounded text-xs font-bold transition-colors whitespace-nowrap ${
                          isActive
                            ? 'bg-[#C94B3A] hover:bg-[#DF5A47] text-white cursor-pointer'
                            : canActivate
                            ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                            : 'bg-[#222730] text-[#666F7E] cursor-not-allowed'
                        }`}
                      >
                        {isActive ? '군령 해제 (환급)' : canActivate ? '군령 발령' : '발령 불가'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 관청 정무 장부 */}
            <div className="rounded-xl bg-[#1B1F26] border border-[#353C4A] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
                  <ScrollText className="w-4 h-4 text-[#D4A853]" />
                  <span>정청 관청 장부 (최근 동향)</span>
                </h2>
                <span className="text-xs font-mono-num text-[#9EA4B0]">{citadelChronicle.length}건</span>
              </div>

              {citadelChronicle.length === 0 ? (
                <div className="p-4 rounded-lg bg-[#14171D] text-xs text-[#8E96A4] text-center">
                  아직 기록된 치소 정무 내역이 없습니다.
                </div>
              ) : (
                <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                  {citadelChronicle.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-lg bg-[#14171D] border border-[#282E3A] space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-bold ${
                            item.tone === 'GOOD'
                              ? 'text-[#75D488]'
                              : item.tone === 'WARN'
                              ? 'text-[#E05A47]'
                              : 'text-[#F5D689]'
                          }`}
                        >
                          {item.title}
                        </span>
                        <span className="font-mono-num tabular-nums text-[11px] text-[#8E96A4]">제 {item.day}일</span>
                      </div>
                      <p className="text-[11px] text-[#AEB5C2] leading-snug">{item.detail}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          {/* 2E. 치소 외곽 방어전 + 민생 긴급 시정 (징수 vs 진휼) */}
          <div className="grid grid-cols-1 @3xl:grid-cols-2 gap-4">
            {/* 치소 외곽 방어전 카드 */}
            <div
              data-testid="citadel-defense-card"
              className="rounded-xl bg-gradient-to-br from-[#241614] via-[#1B171B] to-[#14171D] border border-[#7D3A30] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FFE3DB]">
                    <Shield className="w-4 h-4 text-[#F06A59]" />
                    <span>금일 치소 외곽 방어전</span>
                  </span>
                  <span className="text-xs font-mono-num text-[#F5D689]">
                    권장 Lv.{citadelDefenseMission.recommendedLevel}
                  </span>
                </div>
                <div className="text-xs font-semibold text-[#F08C7E]">{citadelDefenseMission.title}</div>
                <p className="text-xs text-[#C4B7B2] leading-relaxed">
                  {citadelDefenseMission.description}
                </p>
                <div className="text-[11px] font-mono-num text-[#75D488]">
                  예상 전리품: 은화 +{citadelDefenseMission.rewardsPreview.gold} · 목/철/석 +{citadelDefenseMission.rewardsPreview.wood} · 치안 +6 · 민심 +4
                </div>
              </div>
              <button
                type="button"
                disabled={citadelDefenseDoneToday || !onStartCitadelDefense}
                onClick={() => onStartCitadelDefense?.(citadelDefenseMission)}
                className={`w-full py-2 px-4 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  citadelDefenseDoneToday
                    ? 'bg-[#1D222B] text-[#6B7280] cursor-not-allowed'
                    : onStartCitadelDefense
                    ? 'bg-gradient-to-r from-[#B83B28] to-[#8C2418] hover:brightness-110 border border-[#F07A65]/70 text-white cursor-pointer'
                    : 'bg-[#222730] text-[#6B7280] cursor-not-allowed'
                }`}
              >
                {citadelDefenseDoneToday ? '금일 치소 방어 완료 (내일 재개)' : '요새 성벽 출격 (방어전 개시)'}
              </button>
            </div>

            {/* 긴급 징수 vs 민심 진휼 */}
            <div
              data-testid="citadel-civic-actions-card"
              className="rounded-xl bg-[#1B1F26] border border-[#353C4A] p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#F3EFE8]">
                    <HeartHandshake className="w-4 h-4 text-[#5ED098]" />
                    <span>민생 비상 정무 (하루 각 1회)</span>
                  </span>
                  <span className="text-[11px] font-mono-num text-[#9EA4B0]">
                    치안 {citadelPublicOrder} · 민심 {citadelPopularSupport}
                  </span>
                </div>
                <p className="text-xs text-[#9EA4B0] mt-1">
                  위급 시 민심을 감수하고 군자금을 징수하거나, 창고를 열어 백성을 구휼해 민심·위명을 올립니다.
                </p>
              </div>

              <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-lg bg-[#14171D] border border-[#4D342C] flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-[#F5D689] flex items-center gap-1">
                      <CoinsIcon className="w-3.5 h-3.5 text-[#D4A853]" />
                      <span>긴급 군자금 징수</span>
                    </div>
                    <div className="text-[11px] font-mono-num text-[#75D488] mt-1">
                      은화 +{(320 + citadelTotalLevel * 12).toLocaleString()}
                    </div>
                    <div className="text-[10.5px] text-[#E08A7B]">치안 -8 · 민심 -10</div>
                  </div>
                  <button
                    type="button"
                    disabled={citadelTaxLevyUsedToday || !onPerformCitadelCivicAction}
                    onClick={() => {
                      if (!onPerformCitadelCivicAction) return;
                      setAffairFeedback(onPerformCitadelCivicAction('TAX_LEVY'));
                    }}
                    className={`w-full py-1.5 px-3 rounded text-xs font-bold whitespace-nowrap ${
                      citadelTaxLevyUsedToday
                        ? 'bg-[#1D222B] text-[#6B7280] cursor-not-allowed'
                        : 'bg-[#7A3528] hover:bg-[#944233] text-[#FFE8DF] cursor-pointer'
                    }`}
                  >
                    {citadelTaxLevyUsedToday ? '금일 징수 완료' : '군자금 징수'}
                  </button>
                </div>

                <div className="p-3 rounded-lg bg-[#14171D] border border-[#2C4739] flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-[#8CF0BF] flex items-center gap-1">
                      <HeartHandshake className="w-3.5 h-3.5 text-[#5ED098]" />
                      <span>개창 민심 진휼</span>
                    </div>
                    <div className="text-[11px] font-mono-num text-[#75D488] mt-1">
                      민심 +12 · 치안 +6 · 위명 +25
                    </div>
                    <div className="text-[10.5px] text-[#AEB5C2]">필요: 목재 35 · 은화 120</div>
                  </div>
                  <button
                    type="button"
                    disabled={citadelReliefUsedToday || wood < 35 || gold < 120 || !onPerformCitadelCivicAction}
                    onClick={() => {
                      if (!onPerformCitadelCivicAction) return;
                      setAffairFeedback(onPerformCitadelCivicAction('GRAIN_RELIEF'));
                    }}
                    className={`w-full py-1.5 px-3 rounded text-xs font-bold whitespace-nowrap ${
                      citadelReliefUsedToday
                        ? 'bg-[#1D222B] text-[#6B7280] cursor-not-allowed'
                        : wood >= 35 && gold >= 120
                        ? 'bg-[#2E7D5B] hover:bg-[#38966E] text-white cursor-pointer'
                        : 'bg-[#222730] text-[#6B7280] cursor-not-allowed'
                    }`}
                  >
                    {citadelReliefUsedToday ? '금일 진휼 완료' : '민심 진휼 집행'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 2F. 성채 발전 마일스톤 (6단계 성채 축성 목표) */}
          <div
            data-testid="citadel-milestones-section"
            className="rounded-xl bg-[#1B1F26] border border-[#353C4A] p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-[#F5D689]" />
                <h2 className="text-sm font-bold text-[#F3EFE8]">치소 발전 목표 (축성 · 내정 6단계 업적)</h2>
              </div>
              <span className="text-xs font-mono-num text-[#DFCAA2]">
                달성 {claimedCitadelMilestones.length}/{CITADEL_MILESTONES.length}
                {claimableMilestoneCount > 0 ? ` · 수령 가능 ${claimableMilestoneCount}` : ''}
              </span>
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-2.5">
              {CITADEL_MILESTONES.map((ms) => {
                const claimed = claimedCitadelMilestones.includes(ms.id);
                const cur = milestoneProgress[ms.id] ?? 0;
                const ready = !claimed && cur >= ms.target;
                const pct = Math.min(100, Math.round((cur / ms.target) * 100));
                return (
                  <div
                    key={ms.id}
                    className={`p-3 rounded-lg border flex flex-col justify-between gap-2.5 ${
                      claimed
                        ? 'bg-[#13161B] border-[#262C37] opacity-75'
                        : ready
                        ? 'bg-[#251E12] border-[#D4A853]'
                        : 'bg-[#15181F] border-[#2C3340]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#F5ECD9]">{ms.title}</span>
                        <span className="text-[11px] font-mono-num text-[#DFCAA2]">
                          {Math.min(cur, ms.target)}/{ms.target}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#9EA4B0]">{ms.description}</p>
                      <div className="h-1.5 rounded-full bg-[#0D1015] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: claimed ? '#4CA97E' : ready ? '#F5D689' : '#4F94D4',
                          }}
                        />
                      </div>
                      <div className="text-[11px] font-medium text-[#75D488]">
                        보상: {formatRewardBundleLabel(ms.reward)}
                      </div>
                    </div>

                    {claimed ? (
                      <div className="text-center text-xs font-bold text-[#5ED098] py-1">수령 완료</div>
                    ) : (
                      <button
                        type="button"
                        disabled={!ready || !onClaimCitadelMilestone}
                        onClick={() => {
                          if (!onClaimCitadelMilestone) return;
                          setAffairFeedback(onClaimCitadelMilestone(ms.id));
                        }}
                        className={`w-full py-1.5 px-3 rounded text-xs font-bold whitespace-nowrap ${
                          ready && onClaimCitadelMilestone
                            ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                            : 'bg-[#222730] text-[#666F7E] cursor-not-allowed'
                        }`}
                      >
                        {ready ? '목표 보상 수령' : `진행 중 (${pct}%)`}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2G. 군현 장수 파견 임무 (최대 2분견대 · 일과 결산 시 자동 회군) */}
          <div
            data-testid="citadel-dispatch-section"
            className="rounded-xl bg-[#1B1F26] border border-[#353C4A] p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#5ED098]" />
                <h2 className="text-sm font-bold text-[#F3EFE8]">군현 장수 파견 임무 (일과 결산 시 자동 회군)</h2>
              </div>
              <span className="text-xs font-mono-num text-[#DFCAA2]">
                출동 분견대 <strong className="text-[#5ED098]">{citadelDispatches.length}</strong> / 2
              </span>
            </div>
            <p className="text-[11px] text-[#9EA4B0]">
              보유 장수를 군현 외곽 임무에 파견하면 다음 날(하루 보내기) 자동으로 자원·제련석·병서 수련 경험치를 획득하며 복귀합니다.
            </p>
            <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
              {(() => {
                const dispatchedIds = new Set(citadelDispatches.map((d) => d.heroId));
                const idleHeroes = heroList.filter((h) => !dispatchedIds.has(h.id));
                return CITADEL_DISPATCH_DEFS.map((def) => {
                  const activeSlot = citadelDispatches.find((d) => d.missionId === def.id);
                  const chosenHeroId =
                    dispatchHeroByMission[def.id] && roster[dispatchHeroByMission[def.id]!] && !dispatchedIds.has(dispatchHeroByMission[def.id]!)
                      ? dispatchHeroByMission[def.id]!
                      : (idleHeroes[0]?.id ?? '');
                  const previewHero = activeSlot ? roster[activeSlot.heroId] : chosenHeroId ? roster[chosenHeroId] : undefined;
                  const reward = getCitadelDispatchRewards(def.id, previewHero);
                  return (
                  <div
                    key={def.id}
                    className={`p-3 rounded-lg border space-y-2 ${
                      activeSlot ? 'bg-[#172821] border-[#4CA97E]/80' : 'bg-[#15181F] border-[#2C3340]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#FAF0DC]">
                        [{def.hanja}] {def.name}
                      </span>
                      <span className="text-[10.5px] font-semibold text-[#D4A853]">{def.focusLabel}</span>
                    </div>
                    <p className="text-[11px] text-[#B8C0CE]">{def.summary}</p>
                    <div className="text-[10.5px] font-mono-num text-[#86EFAC]">
                      예상 성과: 은+{reward.gold}
                      {reward.wood > 0 ? ` · 목+${reward.wood}` : ''}
                      {reward.iron > 0 ? ` · 철+${reward.iron}` : ''}
                      {reward.stone > 0 ? ` · 석+${reward.stone}` : ''}
                      {reward.stones > 0 ? ` · 제련석+${reward.stones}` : ''}
                      {reward.lowBooks > 0 ? ` · 하급병서+${reward.lowBooks}` : ''} · 병서EXP +{reward.bookExp}
                    </div>

                    {activeSlot ? (
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#2E4B3B]">
                        <span className="text-xs font-bold text-[#9CF0C4]">
                          파견 중: {HERO_TEMPLATES[activeSlot.heroId]?.name ?? activeSlot.heroId}
                        </span>
                        {onCancelCitadelDispatch && (
                          <button
                            type="button"
                            onClick={() => setAffairFeedback(onCancelCitadelDispatch(activeSlot.heroId))}
                            className="px-2.5 py-1 rounded bg-[#4A201D] hover:bg-[#662B26] border border-[#E05A47]/70 text-[11px] font-bold text-[#FFDAD4] cursor-pointer"
                          >
                            귀환 소환
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 pt-1">
                        <select
                          value={chosenHeroId}
                          onChange={(e) =>
                            setDispatchHeroByMission((prev) => ({ ...prev, [def.id]: e.target.value }))
                          }
                          className="flex-1 min-w-0 rounded bg-[#101318] border border-[#3E4656] px-2 py-1 text-xs text-[#F3EFE8]"
                        >
                          {idleHeroes.length === 0 ? (
                            <option value="">가용 장수 없음</option>
                          ) : (
                            idleHeroes.map((h) => (
                              <option key={h.id} value={h.id}>
                                {HERO_TEMPLATES[h.id]?.name ?? h.id} (Lv.{h.level})
                              </option>
                            ))
                          )}
                        </select>
                        <button
                          type="button"
                          disabled={citadelDispatches.length >= 2 || !chosenHeroId || !onAssignCitadelDispatch}
                          onClick={() => {
                            if (!onAssignCitadelDispatch || !chosenHeroId) return;
                            setAffairFeedback(onAssignCitadelDispatch(def.id, chosenHeroId));
                          }}
                          className={`px-3 py-1 rounded text-xs font-bold whitespace-nowrap ${
                            citadelDispatches.length < 2 && chosenHeroId && onAssignCitadelDispatch
                              ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                              : 'bg-[#222730] text-[#666F7E] cursor-not-allowed'
                          }`}
                        >
                          파견 출동
                        </button>
                      </div>
                    )}
                  </div>
                );
              });
              })()}
            </div>
          </div>

          {/* 2H. 천하 전쟁 연대기 최근 사초 */}
          <div className="rounded-xl bg-gradient-to-b from-[#231A12] to-[#16100B] border-2 border-[#6B5030] p-4 space-y-2.5 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#5A442A]">
              <div>
                <h2 className="text-sm font-extrabold text-[#FFE9B8] flex items-center gap-1.5">
                  <ScrollText className="w-4 h-4 text-[#E5B85C]" />
                  <span>천하 전쟁 연대기 · 사초 기록</span>
                  <span className="text-[11px] font-mono-num text-[#DFCAA2]">
                    ({warChronicle.length}건)
                  </span>
                </h2>
                <p className="text-[11px] text-[#CEBA93] mt-0.5">
                  거병부터 영웅 등용, 주 점령, 비무탑 등정, 조정 삼공 확립까지 패업의 역사가 자동 편찬됩니다.
                </p>
              </div>
              {onOpenLedger && (
                <button
                  type="button"
                  onClick={onOpenLedger}
                  className="px-3 py-1.5 rounded-lg bg-[#3B2A15] hover:bg-[#4F391D] border border-[#9E7840] text-xs font-bold text-[#FFE8B3] cursor-pointer"
                >
                  군정록 연대기 전체 보기 →
                </button>
              )}
            </div>

            {warChronicle.length === 0 ? (
              <div className="text-xs text-[#9C8B6E] py-3 text-center">
                아직 기록된 주요 사초가 없습니다. 전투와 내정을 이어가며 대업의 기록을 남겨 보세요.
              </div>
            ) : (
              <div className="grid grid-cols-1 @lg:grid-cols-2 gap-2">
                {warChronicle.slice(0, 4).map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-lg bg-[#150F0A] border border-[#4E3C27] px-3 py-2 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-[#2D2216] text-[#E5C17B] border border-[#6E5433]">
                          제{entry.day}일
                        </span>
                        {entry.eraBadge && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#3A1E1A] text-[#FCA5A5] border border-[#7F3D34]">
                            {entry.eraBadge}
                          </span>
                        )}
                        <span className="text-xs font-bold text-[#FFF0CE] truncate">
                          {entry.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#BDA984] mt-1 line-clamp-2">{entry.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* DISTRICT 3: 치소 제작 · 공방 (공방 / 특수 진형 전당 / 극살 제련 / 특성강화) */}
      {/* ===================================================================== */}
      {activeTab === 'CRAFT' && (
        <div className="space-y-3">
          {/* Sub-navigation inside Citadel Arsenal */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-1.5 rounded-xl bg-[#18120D] border border-[#684E2E]">
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'WORKSHOP', label: `군기·명장·보주 공방 (${masterTreasures.length})` },
                  {
                    id: 'SPECIAL_FORMATIONS',
                    label: `치소 특수 진형 전당 (${CITADEL_SPECIAL_FORMATIONS.filter((f) => unlockedFormations.includes(f)).length}/${CITADEL_SPECIAL_FORMATIONS.length})`,
                  },
                  {
                    id: 'GEUKSAL',
                    label: `천공 극살 제련방 (${FORMATION_WEAPON_DEFS.filter((w) => formationWeaponGeuksal[w.id]).length}/${FORMATION_WEAPON_DEFS.length})`,
                  },
                  {
                    id: 'RPG_TRAITS',
                    label: `치소 군정 특성강화 (${Object.values(rpgTraitLevels).reduce((s, v) => s + (v ?? 0), 0)})`,
                  },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  data-testid={`citadel-craft-subtab-${st.id}`}
                  onClick={() => setCraftSubTab(st.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap cursor-pointer transition-all border ${
                    craftSubTab === st.id
                      ? 'bg-gradient-to-b from-[#5E4221] to-[#362410] border-[#E7BC66] text-[#FFF3D4] shadow'
                      : 'bg-[#1D1611] border-[#382C1E] text-[#BBA88C] hover:text-[#FFE9C2] hover:border-[#6C5232]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono-num tabular-nums text-[#E5CFA8] px-2">
              <span>진형 조각 {formationFragments.toLocaleString()}</span>
              <span>·</span>
              <span>연무 증표 {trainingTokens.toLocaleString()}</span>
            </div>
          </div>

          {craftSectionFeedback && (
            <div className="px-3.5 py-2 rounded-lg border border-[#D4A853]/75 bg-[#2A1E11] flex items-center justify-between gap-2 text-xs font-semibold text-[#FFE8BA]">
              <span>{craftSectionFeedback}</span>
              <button
                type="button"
                onClick={() => setCraftSectionFeedback(null)}
                className="text-[11px] text-[#DFC8AA] hover:text-white cursor-pointer"
              >
                닫기
              </button>
            </div>
          )}

          {craftSubTab === 'WORKSHOP' && (
            <Suspense fallback={null}>
            <CitadelCraftPanel
              gold={gold}
              wood={wood}
              iron={iron}
              stone={stone}
              promotionSeals={promotionSeals}
              masterBooks={masterBooks}
              warlordFactionTokens={warlordFactionTokens}
              refinementStones={refinementStones}
              classManuals={classManuals}
              giftWine={giftWine}
              buildings={buildings}
              inventory={inventory}
              citadelWorkshopMaterials={citadelWorkshopMaterials}
              weaponCraftMaterials={weaponCraftMaterials}
              formationWeaponLevels={formationWeaponLevels}
              formationWeaponGeuksal={formationWeaponGeuksal}
              formationId={formationId}
              orbBag={orbBag}
              droppedMilitaryBooks={droppedMilitaryBooks}
              horseItems={horseItems}
              citadelMasterForgeInvestment={citadelMasterForgeInvestment}
              masterTreasureMaterials={masterTreasureMaterials}
              masterTreasures={masterTreasures}
              equippedMasterTreasures={equippedMasterTreasures}
              onCraftWorkshopRecipe={onCraftWorkshopRecipe}
              onCraftWeaponMaterial={onCraftWeaponMaterial}
              onUpgradeFormationWeapon={onUpgradeFormationWeapon}
              onProduceOrbs={onProduceOrbs}
              onExchangeMaterial={onExchangeMaterial}
              onSynthesizeMilitaryBook={onSynthesizeMilitaryBook}
              onBuySupply={onBuySupply}
              onBuyHorseItem={onBuyHorseItem}
              onInvestMasterForge={onInvestMasterForge}
              onCraftMasterTreasure={onCraftMasterTreasure}
              onEnhanceMasterTreasure={onEnhanceMasterTreasure}
              onSublimateMasterTreasure={onSublimateMasterTreasure}
              onEquipMasterTreasure={onEquipMasterTreasure}
              onAutoEquipMasterTreasures={onAutoEquipMasterTreasures}
              jinhaeNamMokCount={jinhaeNamMokCount}
              jinhaeChangryongUpgraded={jinhaeChangryongUpgraded}
              onUpgradeJinhaeChangryong={onUpgradeJinhaeChangryong}
              onMythicEnhanceItem={onMythicEnhanceItem}
              onInspectTemplate={(tpl) => setCraftDetailTemplate(tpl)}
            />
            </Suspense>
          )}

          {craftSubTab === 'SPECIAL_FORMATIONS' && (
            <div
              data-testid="citadel-special-formations-hall"
              className="rounded-xl bg-gradient-to-b from-[#201610] to-[#130D09] border-2 border-[#7E5E36] p-4 space-y-4 shadow-xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A3823] pb-3">
                <div>
                  <h2 className="text-sm @lg:text-base font-extrabold text-[#FFE9B8] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#E5B85C]" />
                    <span>치소 특수 진형 전당 (육화·팔괘·철통 + 신규 3대 진형)</span>
                  </h2>
                  <p className="text-xs text-[#C7B396] mt-0.5">
                    특수 진형은 연무장에서 획득할 수 없으며, 치소 시설 증축·천하 영토 평정·국기 연구·생활 공방 비약을 갖추어 이곳에서 직접 해금 및 업그레이드해야 합니다.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num tabular-nums">
                  <span className="px-2.5 py-1 rounded bg-[#271C12] border border-[#735733] text-[#F5D689]">
                    진형 조각 {formationFragments.toLocaleString()}
                  </span>
                  <span className="px-2.5 py-1 rounded bg-[#271C12] border border-[#735733] text-[#FFE8B3]">
                    평정 영토 {conqueredProvinceIds.length}주
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 @lg:grid-cols-2 gap-3.5">
                {CITADEL_SPECIAL_FORMATIONS.map((fid) => {
                  const def = FORMATIONS[fid];
                  const criteria = CITADEL_SPECIAL_FORMATION_CRITERIA[fid];
                  const isUnlocked = unlockedFormations.includes(fid);
                  const fLv = formationLevels[fid] ?? 1;
                  const fGrade: FormationGradeTier = formationGrades[fid] ?? 'JIN';
                  const hasGeuk = geukUnlockedFormations.includes(fid);
                  const evalRes = evaluateCitadelSpecialFormationUnlock(fid, {
                    unlockedFormations,
                    buildings,
                    conqueredProvinceIds,
                    strategyTechLevels,
                    gold,
                    formationFragments,
                    iron,
                    stone,
                    citadelWorkshopMaterials,
                    itemEconomy: fullSave?.itemEconomy,
                  });
                  const upgCost = getFormationUpgradeCost(fLv);

                  return (
                    <div
                      key={fid}
                      data-testid={`citadel-special-formation-${fid}`}
                      className={`rounded-xl border-2 p-3.5 space-y-2.5 flex flex-col justify-between ${
                        isUnlocked
                          ? 'bg-gradient-to-b from-[#1D2820] to-[#121914] border-[#54946B]'
                          : 'bg-[#17120E] border-[#5E482D]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-10 h-10 rounded-lg border border-[#8E6A3D]/80 bg-[#110D0A] flex items-center justify-center shrink-0">
                              <FormationShapeIcon formationId={fid} active={fGrade === 'GEUK'} className="w-7 h-7" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-sm font-extrabold text-[#FFF2D4] truncate">
                                  {def.name}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-[#2B2014] border border-[#7D5E38] text-[10px] font-bold text-[#F5D689]">
                                  {def.roleTag}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#C8B598] mt-0.5">
                                {criteria?.title ?? '특수 진형'} · {def.subtitle}
                              </div>
                            </div>
                          </div>

                          <span
                            className={`px-2 py-0.5 rounded text-[10.5px] font-mono-num font-bold shrink-0 ${
                              isUnlocked
                                ? 'bg-[#163624] border border-[#58C496] text-[#8FEBC0]'
                                : 'bg-[#2A1B16] border border-[#885244] text-[#F5B09E]'
                            }`}
                          >
                            {isUnlocked
                              ? `해금 Lv.${fLv} · ${fGrade === 'GEUK' ? '극(極)' : '진(眞)'}`
                              : '미해금'}
                          </span>
                        </div>

                        <p className="text-[11.5px] text-[#DDD0BA] leading-relaxed">
                          {def.description}
                        </p>

                        <div className="text-[10.5px] font-mono-num text-[#9EE8BF] bg-[#101613]/85 border border-[#2D4738] rounded px-2.5 py-1.5">
                          전열: {def.frontBonusLabel} · 후열: {def.backBonusLabel}
                        </div>

                        {!isUnlocked && (
                          <div className="rounded-lg bg-[#120E0B] border border-[#473623] p-2.5 space-y-1.5">
                            <div className="text-[10.5px] font-extrabold text-[#F5D689]">
                              치소 해금 선행 조건 ({evalRes.checks.filter((c) => c.met).length}/{evalRes.checks.length})
                            </div>
                            <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1">
                              {evalRes.checks.map((chk) => (
                                <div
                                  key={chk.id}
                                  className={`px-2 py-1 rounded text-[10.5px] flex items-center justify-between gap-1 font-mono-num tabular-nums border ${
                                    chk.met
                                      ? 'bg-[#13291E] border-[#3C865D]/70 text-[#9CF2C4]'
                                      : 'bg-[#1C1211] border-[#663E38]/70 text-[#E5B8B0]'
                                  }`}
                                >
                                  <span className="truncate font-sans font-bold">
                                    {chk.met ? '✓ ' : '· '}
                                    {chk.label}
                                  </span>
                                  <span className="shrink-0 text-[10px]">{chk.detail}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#3A2D1E]">
                        {!isUnlocked ? (
                          <button
                            type="button"
                            data-testid={`unlock-citadel-special-formation-${fid}`}
                            disabled={!onUnlockCitadelSpecialFormation || !evalRes.canUnlock}
                            onClick={() => {
                              if (!onUnlockCitadelSpecialFormation) return;
                              setCraftSectionFeedback(onUnlockCitadelSpecialFormation(fid).message);
                            }}
                            className={`w-full py-2 px-3 rounded-lg text-xs font-extrabold whitespace-nowrap border ${
                              evalRes.canUnlock
                                ? 'bg-gradient-to-b from-[#B88635] to-[#7B551A] hover:brightness-110 border-[#FFE199] text-[#FFF8E6] cursor-pointer shadow'
                                : 'bg-[#1B1612] border-[#3D3124] text-[#80705E] cursor-not-allowed'
                            }`}
                          >
                            {evalRes.canUnlock
                              ? `치소 전당 해금 (은화 ${(criteria?.goldCost ?? 0).toLocaleString()} · 조각 ${criteria?.fragmentCost ?? 0})`
                              : evalRes.reasons[0] ?? '선행 조건 미달'}
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              data-testid={`upgrade-citadel-special-formation-${fid}`}
                              disabled={
                                !onUpgradeFormationDoctrine ||
                                !upgCost ||
                                fLv >= MAX_FORMATION_LEVEL ||
                                gold < upgCost.gold ||
                                wood < upgCost.wood ||
                                stone < upgCost.stone
                              }
                              onClick={() => {
                                if (!onUpgradeFormationDoctrine) return;
                                setCraftSectionFeedback(onUpgradeFormationDoctrine(fid).message);
                              }}
                              className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-bold border whitespace-nowrap ${
                                !upgCost || fLv >= MAX_FORMATION_LEVEL
                                  ? 'bg-[#163322] border-[#54946B] text-[#9CF2C1] cursor-default'
                                  : gold >= upgCost.gold && wood >= upgCost.wood && stone >= upgCost.stone
                                  ? 'bg-[#2C4B72] hover:brightness-110 border-[#7AB8F5] text-white cursor-pointer'
                                  : 'bg-[#1A1612] border-[#3D3226] text-[#7D6E5C] cursor-not-allowed'
                              }`}
                            >
                              {!upgCost || fLv >= MAX_FORMATION_LEVEL
                                ? `진형 Lv.${MAX_FORMATION_LEVEL} MAX`
                                : `진형 승급 Lv.${fLv + 1} (${upgCost.gold.toLocaleString()}은 · 목${upgCost.wood} · 석${upgCost.stone})`}
                            </button>

                            <button
                              type="button"
                              data-testid={`toggle-geuk-citadel-special-${fid}`}
                              disabled={!onSetFormationGradeTier}
                              onClick={() => {
                                if (!onSetFormationGradeTier) return;
                                const nextTier: FormationGradeTier = fGrade === 'GEUK' ? 'JIN' : 'GEUK';
                                setCraftSectionFeedback(onSetFormationGradeTier(fid, nextTier).message);
                              }}
                              className={`py-1.5 px-2.5 rounded-lg text-[11px] font-extrabold border whitespace-nowrap cursor-pointer ${
                                fGrade === 'GEUK'
                                  ? 'bg-[#461E18] border-[#E87A62] text-[#FFD0C4]'
                                  : hasGeuk
                                  ? 'bg-[#352614] border-[#D4A853] text-[#F5D689]'
                                  : 'bg-[#2D1F12] border-[#D4A853]/80 text-[#FFE5A3]'
                              }`}
                            >
                              {fGrade === 'GEUK'
                                ? '진(眞) 등급 전환'
                                : hasGeuk
                                ? '극(極) 등급 적용'
                                : `극(極) 개방 (${GEUK_GRADE_UNLOCK_GOLD.toLocaleString()}은 · 조각 ${GEUK_GRADE_UNLOCK_FRAGMENTS})`}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {craftSubTab === 'GEUKSAL' && (() => {
            const prereq = evaluateGeuksalWorkshopPrerequisites({
              buildings,
              iron,
              refinementStones,
              citadelWorkshopMaterials,
              itemEconomy: fullSave?.itemEconomy,
            });
            const remainingGeuksal = FORMATION_WEAPON_DEFS.filter(
              (w) => !formationWeaponGeuksal[w.id]
            );
            const cnt = remainingGeuksal.length;
            const allFragCost = cnt * Math.max(15, GEUKSAL_WEAPON_FRAGMENT_COST - 4);
            const allGoldCost = cnt * Math.max(3800, GEUKSAL_WEAPON_GOLD_COST - 500);
            const allIronCost = cnt * GEUKSAL_CONVERSION_REQUIREMENTS.ironPerWeapon;
            const allStonesCost = cnt * GEUKSAL_CONVERSION_REQUIREMENTS.stonesPerWeapon;
            const allHeavenlyCost = cnt * GEUKSAL_CONVERSION_REQUIREMENTS.heavenlyIronPerWeapon;
            const allEssenceCost = cnt * GEUKSAL_CONVERSION_REQUIREMENTS.granaryEssencePerWeapon;
            const allSilkCost = cnt * GEUKSAL_CONVERSION_REQUIREMENTS.temperedSilkPerWeapon;
            const bag = fullSave?.itemEconomy?.bag ?? {};
            const haveHeavenly = citadelWorkshopMaterials.heavenly_iron_ingot ?? 0;
            const haveEssence = bag.craft_mat_imperial_granary_essence ?? 0;
            const haveSilk = bag.craft_mat_geuksal_tempered_silk ?? 0;
            const canConvertAll =
              Boolean(onConvertFormationWeaponGeuksal) &&
              prereq.buildingsMet &&
              cnt > 0 &&
              formationFragments >= allFragCost &&
              gold >= allGoldCost &&
              iron >= allIronCost &&
              refinementStones >= allStonesCost &&
              haveHeavenly >= allHeavenlyCost &&
              haveEssence >= allEssenceCost &&
              haveSilk >= allSilkCost;
            const weaponBonusSummary = getArmyFormationWeaponBonuses(
              formationWeaponLevels,
              formationId,
              formationWeaponGeuksal
            );

            return (
              <div
                data-testid="citadel-geuksal-workshop"
                className="rounded-xl bg-gradient-to-b from-[#231412] to-[#130C0B] border-2 border-[#7E4335] p-4 space-y-4 shadow-xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#522D24] pb-3">
                  <div>
                    <h2 className="text-sm @lg:text-base font-extrabold text-[#FFDCD2] flex items-center gap-2">
                      <Flame className="w-4 h-4 text-[#FF8C5A]" />
                      <span>치소 천공 극살(極殺流) 무기 제련방</span>
                    </h2>
                    <p className="text-xs text-[#DFBEB4] mt-0.5">
                      고레벨 치소 공방과 생활 공예(태평 둔전 비약정 · 천공 백련 강철사) 투자가 선행되어야 개방되는 최상위 진형 병기 변환 공방입니다.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num tabular-nums">
                    <span className="px-2.5 py-1 rounded bg-[#1A100E] border border-[#6E4438] text-[#FDE047]">
                      조각 {formationFragments.toLocaleString()}
                    </span>
                    <span className="px-2.5 py-1 rounded bg-[#1A100E] border border-[#6E4438] text-[#9EE8BF]">
                      둔전 비약정 {haveEssence} · 백련 강철사 {haveSilk}
                    </span>
                    <span className="px-2.5 py-1 rounded bg-[#1A100E] border border-[#6E4438] text-[#A8C9F0]">
                      현철괴 {haveHeavenly}
                    </span>
                  </div>
                </div>

                {/* Endgame Building & Lifestyle Prerequisites Strip */}
                <div className="rounded-lg bg-[#160E0D] border border-[#5C3229] p-3 space-y-2">
                  <div className="text-[11px] font-extrabold text-[#FFB8A8]">
                    극살 제련방 선행 시설 및 1종당 필요 특수 재료 (생활·경제 투자 연동)
                  </div>
                  <div className="grid grid-cols-1 @sm:grid-cols-2 @xl:grid-cols-3 gap-1.5">
                    {prereq.checks.map((chk) => (
                      <div
                        key={chk.id}
                        className={`px-2 py-1 rounded border text-[11px] flex items-center justify-between gap-2 font-mono-num tabular-nums ${
                          chk.met
                            ? 'bg-[#12281D] border-[#3C8B69]/70 text-[#9CF2C4]'
                            : 'bg-[#211312] border-[#6E3D36]/70 text-[#E5B8B0]'
                        }`}
                      >
                        <span className="truncate font-sans font-bold">
                          {chk.met ? '✓ ' : '· '}
                          {chk.label}
                        </span>
                        <span className="shrink-0 text-[10px]">{chk.detail}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-[#1A100F] border border-[#6A382E] p-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num">
                    <span className="px-2.5 py-1 rounded bg-[#2A1715] border border-[#E86D52]/50 text-[#FFB8A8] font-bold">
                      공명 위력 ×{weaponBonusSummary.geuksalCount > 0 ? '1.28' : '1.00'}
                    </span>
                    <span className="text-[#F5C469] font-bold">
                      무기 치명 +{weaponBonusSummary.critBonus.toFixed(1)}%
                    </span>
                    <span className="text-[#7BE3B0] font-bold">
                      무기 방관 +{weaponBonusSummary.armorPiercePct.toFixed(1)}%
                    </span>
                    <span className="text-[#A8C9F0]">
                      공+{weaponBonusSummary.atkPct.toFixed(1)}% · 책+{weaponBonusSummary.magPct.toFixed(1)}%
                    </span>
                  </div>

                  <button
                    type="button"
                    data-testid="convert-geuksal-all"
                    disabled={!canConvertAll}
                    onClick={() => {
                      if (!onConvertFormationWeaponGeuksal) return;
                      setCraftSectionFeedback(onConvertFormationWeaponGeuksal('ALL').message);
                    }}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap border ${
                      cnt === 0
                        ? 'bg-[#251E12] border-[#E5BC66]/70 text-[#F5D689] cursor-default'
                        : canConvertAll
                        ? 'bg-gradient-to-b from-[#B93C2C] to-[#7A2016] hover:brightness-110 border-[#FCA5A5] text-[#FFF3EC] cursor-pointer shadow'
                        : 'bg-[#1D1514] border-[#3F2B28] text-[#7D6662] cursor-not-allowed'
                    }`}
                  >
                    {cnt === 0
                      ? '전 진형 무기 극살류 변환 완료'
                      : `전 종 일괄 변환 (조각 ${allFragCost} · ${allGoldCost.toLocaleString()}은 · 비약정/강철사 각 ${allEssenceCost})`}
                  </button>
                </div>

                {/* Filter Bar */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'ALL', label: `전체 (${FORMATION_WEAPON_DEFS.length}종)` },
                      { id: 'CONVERTED', label: `극살류 완료 (${weaponBonusSummary.geuksalCount})` },
                      { id: 'PENDING', label: `미변환 (${cnt})` },
                    ] as const
                  ).map((gf) => (
                    <button
                      key={gf.id}
                      type="button"
                      onClick={() => setGeuksalFilter(gf.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                        geuksalFilter === gf.id
                          ? 'bg-[#C94836] text-white shadow'
                          : 'bg-[#160F0E] border border-[#4D302A] text-[#CBB0A8] hover:border-[#A85B4C]'
                      }`}
                    >
                      {gf.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-4 gap-3">
                  {FORMATION_WEAPON_DEFS.filter((w) => {
                    const isConv = Boolean(formationWeaponGeuksal[w.id]);
                    if (geuksalFilter === 'CONVERTED') return isConv;
                    if (geuksalFilter === 'PENDING') return !isConv;
                    return true;
                  }).map((w) => {
                    const isConverted = Boolean(formationWeaponGeuksal[w.id]);
                    const wLv = formationWeaponLevels[w.id] ?? 0;
                    const canConvert =
                      Boolean(onConvertFormationWeaponGeuksal) &&
                      prereq.buildingsMet &&
                      !isConverted &&
                      formationFragments >= GEUKSAL_WEAPON_FRAGMENT_COST &&
                      gold >= GEUKSAL_WEAPON_GOLD_COST &&
                      iron >= GEUKSAL_CONVERSION_REQUIREMENTS.ironPerWeapon &&
                      refinementStones >= GEUKSAL_CONVERSION_REQUIREMENTS.stonesPerWeapon &&
                      haveHeavenly >= GEUKSAL_CONVERSION_REQUIREMENTS.heavenlyIronPerWeapon &&
                      haveEssence >= GEUKSAL_CONVERSION_REQUIREMENTS.granaryEssencePerWeapon &&
                      haveSilk >= GEUKSAL_CONVERSION_REQUIREMENTS.temperedSilkPerWeapon;
                    const matchedLabels = w.matchedFormations
                      .map((fid) => FORMATIONS[fid]?.name.split(' ')[0] ?? fid)
                      .join(' · ');

                    return (
                      <div
                        key={w.id}
                        data-testid={`geuksal-weapon-${w.id}`}
                        className={`rounded-xl border-2 overflow-hidden flex flex-col justify-between shadow-lg ${
                          isConverted
                            ? 'bg-gradient-to-b from-[#2F1815] to-[#1A100F] border-[#E86D52]'
                            : 'bg-[#19130E] border-[#5D432B]'
                        }`}
                      >
                        <div
                          onClick={() => inspectFormationWeapon(w.id)}
                          className="px-3 py-2 flex items-center justify-between gap-1.5 border-b border-black/40 cursor-pointer hover:brightness-110"
                          style={{
                            background: isConverted
                              ? 'linear-gradient(135deg, #B93224 0%, #681810 100%)'
                              : 'linear-gradient(135deg, #564028 0%, #342617 100%)',
                          }}
                        >
                          <span className="text-xs font-extrabold text-[#FFF5E2] truncate">
                            {isConverted ? `극살 · ${w.name}` : w.name}
                          </span>
                          <span className="text-[10.5px] font-mono-num font-black px-1.5 py-0.5 rounded bg-black/40 text-[#FFE2BD] shrink-0">
                            {isConverted ? `극살 Lv.${wLv}` : `일반 Lv.${wLv}`}
                          </span>
                        </div>

                        <div
                          onClick={() => inspectFormationWeapon(w.id)}
                          className="p-3 flex items-start gap-2.5 flex-1 cursor-pointer hover:bg-white/[0.02]"
                        >
                          <ItemArt
                            name={w.name}
                            slot="WEAPON"
                            rarity={isConverted ? 'MYTHIC' : 'EPIC'}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="text-[11px] font-bold text-[#E5BC66] truncate">
                              공명: {matchedLabels}
                            </div>
                            <p className="text-[11px] text-[#C8B598] leading-snug line-clamp-2">
                              {w.description}
                            </p>
                            <div className="text-[10px] font-mono-num text-[#FFB8A8]">
                              {isConverted
                                ? '공명 ×1.28 · 치명 +1.0% · 방관 +1.5%'
                                : `필요: 조각${GEUKSAL_WEAPON_FRAGMENT_COST} · ${GEUKSAL_WEAPON_GOLD_COST.toLocaleString()}은 · 철${GEUKSAL_CONVERSION_REQUIREMENTS.ironPerWeapon} · 제련${GEUKSAL_CONVERSION_REQUIREMENTS.stonesPerWeapon} · 현철괴${GEUKSAL_CONVERSION_REQUIREMENTS.heavenlyIronPerWeapon} · 생활특수2종`}
                            </div>
                          </div>
                        </div>

                        <div className="px-3 pb-3">
                          <button
                            type="button"
                            data-testid={`convert-geuksal-${w.id}`}
                            disabled={!canConvert}
                            onClick={() => {
                              if (!onConvertFormationWeaponGeuksal) return;
                              setCraftSectionFeedback(onConvertFormationWeaponGeuksal(w.id).message);
                            }}
                            className={`w-full py-2 px-2 rounded-lg text-xs font-bold border whitespace-nowrap ${
                              isConverted
                                ? 'bg-[#2B1B18] border-[#E86D52]/70 text-[#FFB8A8] cursor-default'
                                : canConvert
                                ? 'bg-[#8F2B1E] hover:bg-[#B03526] border-[#FCA5A5]/70 text-white cursor-pointer shadow'
                                : 'bg-[#171210] border-[#382C26] text-[#7D6C58] cursor-not-allowed'
                            }`}
                          >
                            {isConverted
                              ? '극살류 형태 적용 중'
                              : prereq.buildingsMet
                              ? `극살류 변환 (${GEUKSAL_WEAPON_GOLD_COST.toLocaleString()}은)`
                              : '치소 선행 시설 미달'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {craftSubTab === 'RPG_TRAITS' && (() => {
            const armyTraitTotals = getArmyRpgTraitTotals(rpgTraitLevels);
            const globalCost = getTrainingArmySystemGlobalUnlockCost(
              'RPG_TRAITS',
              rpgTraitLevels as Record<string, number>
            );
            const isGlobalUnlocked = Boolean(trainingGlobalUnlocks?.rpgTraitsGlobal);
            return (
              <div
                data-testid="citadel-rpg-traits-panel"
                className="rounded-xl bg-gradient-to-b from-[#1F160F] to-[#150F0B] border-2 border-[#6E5333] overflow-hidden shadow-xl"
              >
                <div className="relative p-4 border-b border-[#4D3A27] flex flex-wrap items-center justify-between gap-2">
                  <div className="relative z-10 flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#5ED098]/75 bg-[#111D16] shrink-0 shadow flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5 text-[#5ED098]" />
                    </div>
                    <div>
                      <h2 className="text-sm font-extrabold text-[#FFF1D6]">
                        치소 군정 특성강화 연마
                      </h2>
                      <p className="text-[11px] text-[#C8B598] mt-0.5">
                        회피·치명·마방·피해 경감·스턴·흡혈 등 영구 전투 특성을 치소 군정에서 직접 연마합니다.
                      </p>
                    </div>
                  </div>
                  <div className="relative z-10 flex items-center gap-2 flex-wrap">
                    <div className="rounded-lg bg-[#11241A]/95 border border-[#5ED098]/70 px-3 py-1.5 text-xs font-mono-num">
                      보유 증표 <strong className="text-[#5ED098] tabular-nums">{trainingTokens}</strong>
                    </div>
                    {onUnlockTrainingArmySystemGlobal &&
                      (isGlobalUnlocked ? (
                        <span className="px-2.5 py-1.5 rounded-lg bg-[#1A3B29] border border-[#5ED098] text-[11px] font-bold text-[#86EFAC] whitespace-nowrap">
                          전장·시나리오 해금 완료
                        </span>
                      ) : (
                        <button
                          type="button"
                          data-testid="unlock-rpg-traits-global"
                          onClick={() =>
                            setCraftSectionFeedback(
                              onUnlockTrainingArmySystemGlobal('RPG_TRAITS').message
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#3A2713] hover:bg-[#52381C] border border-[#E5B85C] text-[11px] font-extrabold text-[#FFE099] whitespace-nowrap cursor-pointer shadow"
                        >
                          전장·시나리오 전체 해금 ({globalCost.gold.toLocaleString()}은 · 증표 {globalCost.tokens})
                        </button>
                      ))}
                  </div>
                </div>

                {/* Live Army Trait Summary Bar */}
                <div className="px-4 py-2 bg-[#120D0A] border-b border-[#3A2C1E] flex flex-wrap items-center gap-3 text-[11px] font-mono-num tabular-nums text-[#8EE6B4]">
                  <span>회피 +{armyTraitTotals.evadePct}%</span>
                  <span>치명 +{armyTraitTotals.critRatePct}%</span>
                  <span>치피 +{armyTraitTotals.critDmgPct}%</span>
                  <span>피해경감 +{armyTraitTotals.dmgReductionPct}%</span>
                  <span>마법방어 +{armyTraitTotals.magDef}</span>
                  <span>흡혈 +{armyTraitTotals.lifeStealPct}%</span>
                </div>

                <div className="px-4 pt-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'ALL', label: `전체 (${RPG_TRAIT_DEFS.length})` },
                      { id: 'OFFENSE', label: '공격 · 치명 · 흡혈' },
                      { id: 'DEFENSE', label: '방어 · 회피 · 경감' },
                      { id: 'CONTROL', label: '제어 · 스턴 저항' },
                    ] as const
                  ).map((cf) => (
                    <button
                      key={cf.id}
                      type="button"
                      onClick={() => setTraitCategoryFilter(cf.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                        traitCategoryFilter === cf.id
                          ? 'bg-[#5ED098] text-[#0D1E15]'
                          : 'bg-[#140E0A] border border-[#4D3A27] text-[#CBB89A] hover:border-[#8E6A3D]'
                      }`}
                    >
                      {cf.label}
                    </button>
                  ))}
                </div>

                <div className="p-4 grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-3">
                  {RPG_TRAIT_DEFS.filter(
                    (def) => traitCategoryFilter === 'ALL' || def.category === traitCategoryFilter
                  ).map((def) => {
                    const tid = def.id;
                    const lv = rpgTraitLevels[tid] ?? 0;
                    const maxed = lv >= def.maxLevel;
                    const tokenCost = getRpgTraitUpgradeCost(tid, lv);
                    const canUp = Boolean(onUpgradeRpgTrait) && tokenCost !== null && trainingTokens >= tokenCost;
                    const curVal = Math.round(lv * def.perLevelBonus * 10) / 10;
                    const TraitIcon =
                      tid.includes('CRIT')
                        ? Flame
                        : tid.includes('EVADE')
                        ? Zap
                        : tid.includes('MAG')
                        ? Sparkles
                        : tid.includes('STUN_ACC')
                        ? Target
                        : tid.includes('LIFESTEAL')
                        ? HeartPulse
                        : Shield;

                    return (
                      <div
                        key={tid}
                        data-testid={`rpg-trait-${tid}`}
                        className="rounded-xl bg-[#140E0A] border-2 border-[#59412A] overflow-hidden flex flex-col justify-between shadow-md"
                      >
                        <div
                          className="px-3 py-1.5 flex items-center justify-between gap-2 border-b border-black/35"
                          style={{
                            background: maxed
                              ? 'linear-gradient(135deg, #215739 0%, #123320 100%)'
                              : 'linear-gradient(135deg, #4E3720 0%, #2C1E12 100%)',
                          }}
                        >
                          <span className="text-xs font-extrabold text-[#FFF6DE] truncate flex items-center gap-1.5">
                            <TraitIcon className="w-3.5 h-3.5 text-[#F5C469] shrink-0" />
                            <span className="truncate">{def.name}</span>
                          </span>
                          <span className="text-[11px] font-mono-num font-black text-[#7BE3B0] tabular-nums shrink-0">
                            Lv.{lv}/{def.maxLevel}
                          </span>
                        </div>

                        <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                          <div className="flex items-start gap-2.5">
                            <div className="w-10 h-10 rounded-lg border border-[#8E6A3D]/80 bg-gradient-to-b from-[#2A1D12] to-[#17100A] flex flex-col items-center justify-center shrink-0">
                              <TraitIcon className="w-4 h-4 text-[#F5C469]" />
                              <span className="text-[9px] font-mono-num font-black text-[#5ED098] tabular-nums">
                                +{curVal}{def.unitSuffix}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="text-[11px] font-semibold text-[#E5D3B3] leading-snug line-clamp-2">
                                {def.description}
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-[#241A12] overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-[#34D399] to-[#F5B041]"
                                  style={{ width: `${Math.min(100, (lv / def.maxLevel) * 100)}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#2E2217]">
                            <span className="text-[10.5px] font-mono-num text-[#DFC8AA]">
                              단계당 +{def.perLevelBonus}{def.unitSuffix}
                            </span>
                            {maxed ? (
                              <span className="px-2.5 py-1 rounded bg-[#23392D] text-[11px] font-bold text-[#86EFAC]">
                                MAX 달성
                              </span>
                            ) : (
                              <button
                                type="button"
                                data-testid={`upgrade-rpg-trait-${tid}`}
                                disabled={!canUp}
                                onClick={() => {
                                  if (!onUpgradeRpgTrait) return;
                                  setCraftSectionFeedback(onUpgradeRpgTrait(tid).message);
                                }}
                                className={`px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                                  canUp
                                    ? 'bg-gradient-to-b from-[#2C7B53] to-[#1B5336] hover:brightness-110 border border-[#5ED098]/70 text-[#E6FFF1] shadow'
                                    : 'bg-[#1D1611] text-[#6B5D4D] cursor-not-allowed'
                                }`}
                              >
                                강화 (증표 {tokenCost})
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ===================================================================== */}
      {/* DISTRICT 3-B: 군령 · 모략 · 외교 전략실 (삼국지 전장 전략 연동)        */}
      {/* ===================================================================== */}
      {activeTab === 'STRATEGY' && (
        <div data-testid="citadel-strategy-warroom" className="space-y-4">
          {strategyFeedback && (
            <div className="px-3.5 py-2 rounded-lg border border-[#D4A853]/75 bg-[#2A1E11] text-xs font-semibold text-[#FFE8BA]">
              {strategyFeedback}
            </div>
          )}

          {/* 1. 전군 군령 동원 태세 */}
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-b from-[#241A12] to-[#16100B] border-2 border-[#7A5C36] p-4 space-y-3 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-[#D4A853]" />
                  <span>① 전군 군령 동원 태세 (전투 보정 · 일일 내정 트레이드오프)</span>
                </h2>
                <p className="text-xs text-[#9EA4B0] mt-0.5">
                  치소에서 발령한 군령 태세에 따라 전 아군의 스탯·기동·개전 기력이 달라지며, 하루 결산 시 내정 치안·민심·군비가 변동합니다.
                </p>
              </div>
              <span className="text-xs font-mono-num text-[#F5D689] font-bold">
                현재 태세: {activeReadinessDef.name} ({activeReadinessDef.hanja})
              </span>
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-2.5">
              {CITADEL_READINESS_STANCES.map((st) => {
                const isActive = citadelReadinessStance === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    data-testid={`citadel-stance-${st.id}`}
                    onClick={() => {
                      if (onChangeCitadelReadinessStance) {
                        setStrategyFeedback(onChangeCitadelReadinessStance(st.id));
                      }
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                      isActive
                        ? 'bg-[#282014] border-[#F5D689] ring-1 ring-[#D4A853]/50 shadow'
                        : 'bg-[#13171D] border-[#2A313E] hover:border-[#5D4C34]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5">
                        <span className={`text-xs font-extrabold ${isActive ? 'text-[#F5D689]' : 'text-[#F3EFE8]'}`}>
                          {st.name}
                        </span>
                        <span className="text-[10px] font-serif text-[#9EA4B0]">
                          {st.hanja} {isActive ? '· 발령 중' : ''}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#9EA4B0] mt-1 leading-snug">{st.subtitle}</p>
                    </div>
                    <div className="space-y-0.5 pt-1.5 border-t border-white/10">
                      <div className="text-[11px] font-semibold text-[#75D488]">{st.effectLabel}</div>
                      <div className="text-[10.5px] text-[#E08A7B]">{st.tradeoffLabel}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. 삼국지 모략 · 첩보 공작실 */}
          <div className="rounded-xl bg-[#191D24] border border-[#343C4A] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-[#F59E0B]" />
                  <span>② 군사 모략 · 첩보 공작실 (차회 출진 개전 즉시 발동)</span>
                </h2>
                <p className="text-xs text-[#9EA4B0] mt-0.5">
                  임명된 정청 군사 지력(현재 {strategistHero ? `${HERO_TEMPLATES[strategistHero.id]?.name} 지력 ${stratagemOpEval.strategistInt}` : `미배속 기본 ${stratagemOpEval.strategistInt}`})과 병법연구원 Lv.{stratagemOpEval.academyLv}에 따라 계책 위력이 상승합니다.
                </p>
              </div>
              <div className="text-xs font-mono-num">
                {stratagemOpEval.opDef ? (
                  <span className="font-bold text-[#FF9E7D]">
                    작전 대기 중: {stratagemOpEval.opDef.name} (적 약화 {stratagemOpEval.enemyDebuffPct}% · 화공 {stratagemOpEval.fireDamagePct}% · 전리품 +{stratagemOpEval.lootBonusPct}%)
                  </span>
                ) : (
                  <span className="text-[#8E96A4]">준비된 선제 모략 없음</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-2.5">
              {CITADEL_STRATAGEM_OPS.map((op) => {
                const isArmed = activeCitadelStratagemOp === op.id;
                const canAfford =
                  gold >= op.goldCost &&
                  wood >= (op.woodCost ?? 0) &&
                  iron >= (op.ironCost ?? 0);
                return (
                  <div
                    key={op.id}
                    data-testid={`citadel-stratagem-${op.id}`}
                    className={`p-3 rounded-xl border flex flex-col justify-between gap-2.5 ${
                      isArmed
                        ? 'bg-[#2C1914] border-[#FF7B54] shadow'
                        : 'bg-[#13171D] border-[#2B323E]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-extrabold text-[#F5D689]">{op.name}</span>
                        <span className="text-[10px] font-serif text-[#9EA4B0]">{op.hanja}</span>
                      </div>
                      <p className="text-[11px] text-[#B7C0CE] leading-snug">{op.subtitle}</p>
                      <div className="text-[11px] text-[#75D488] leading-snug">{op.effectDesc}</div>
                      <div className="text-[10.5px] text-[#93C5FD] leading-snug">{op.strategistScalingDesc}</div>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-white/10">
                      <div className="text-[10.5px] font-mono-num text-[#DFCAA2]">
                        비용: 은화 {op.goldCost}
                        {op.woodCost ? ` · 목재 ${op.woodCost}` : ''}
                        {op.ironCost ? ` · 철광 ${op.ironCost}` : ''}
                      </div>
                      <button
                        type="button"
                        disabled={!onLaunchCitadelStratagemOp || isArmed || !canAfford}
                        onClick={() => {
                          if (onLaunchCitadelStratagemOp) {
                            setStrategyFeedback(onLaunchCitadelStratagemOp(op.id));
                          }
                        }}
                        className={`w-full py-1.5 px-3 rounded-lg text-xs font-bold whitespace-nowrap ${
                          isArmed
                            ? 'bg-[#462118] border border-[#FF7B54] text-[#FFB89E] cursor-default'
                            : onLaunchCitadelStratagemOp && canAfford
                            ? 'bg-gradient-to-b from-[#A83A20] to-[#782312] hover:brightness-110 text-[#FFF2E2] cursor-pointer'
                            : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                        }`}
                      >
                        {isArmed ? '작전 준비 완료 (출진 시 발동)' : '모략 공작 착수'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. 천하 외교 · 조공 사절 (1일 1회) */}
          <div className="rounded-xl bg-[#191D24] border border-[#343C4A] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#F3EFE8] flex items-center gap-1.5">
                  <HeartHandshake className="w-4 h-4 text-[#5ED098]" />
                  <span>③ 천하 외교 · 조공 사절 (1일 1회 실행)</span>
                </h2>
                <p className="text-xs text-[#9EA4B0] mt-0.5">
                  제후 견제·투항 권유·천자 알현을 통해 위명, 등용패, 교본, 진영 인장 등 희귀 전략 자원을 즉시 조달합니다.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-xs font-bold ${
                    citadelDiplomacyUsedToday ? 'text-[#8E96A4]' : 'text-[#75D488]'
                  }`}
                >
                  {citadelDiplomacyUsedToday ? '금일 외교 사절 파견 완료' : '금일 사절 파견 가능 (1회)'}
                </span>
                {onOpenTab && (
                  <button
                    type="button"
                    data-testid="citadel-open-faction-diplomacy"
                    onClick={() => onOpenTab('INTERACTION')}
                    className="px-2.5 py-1 rounded-lg bg-[#1A3528] hover:bg-[#234736] border border-[#5ED098]/80 text-[11px] font-bold text-[#C8FCE0] whitespace-nowrap cursor-pointer"
                  >
                    12주 세력 외교 협상·조약 열기 →
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-3 gap-2.5">
              {CITADEL_DIPLOMACY_ACTIONS.map((act) => {
                const canAfford =
                  !citadelDiplomacyUsedToday &&
                  gold >= act.goldCost &&
                  wood >= (act.woodCost ?? 0);
                return (
                  <div
                    key={act.id}
                    data-testid={`citadel-diplomacy-${act.id}`}
                    className="p-3 rounded-xl bg-[#13171D] border border-[#2B323E] flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-extrabold text-[#F5D689]">{act.name}</span>
                        <span className="text-[10px] font-serif text-[#9EA4B0]">{act.hanja}</span>
                      </div>
                      <p className="text-[11px] text-[#9EA4B0] leading-snug">{act.subtitle}</p>
                      <div className="text-[11px] font-semibold text-[#75D488]">{act.rewardSummary}</div>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-white/10">
                      <div className="text-[10.5px] font-mono-num text-[#DFCAA2]">
                        외교비: 은화 {act.goldCost}
                        {act.woodCost ? ` · 목재 ${act.woodCost}` : ''}
                      </div>
                      <button
                        type="button"
                        disabled={!onPerformCitadelDiplomacy || !canAfford}
                        onClick={() => {
                          if (onPerformCitadelDiplomacy) {
                            setStrategyFeedback(onPerformCitadelDiplomacy(act.id));
                          }
                        }}
                        className={`w-full py-1.5 px-3 rounded-lg text-xs font-bold whitespace-nowrap ${
                          onPerformCitadelDiplomacy && canAfford
                            ? 'bg-[#264E38] hover:bg-[#316649] text-[#E6FFF0] cursor-pointer'
                            : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                        }`}
                      >
                        {citadelDiplomacyUsedToday ? '금일 파견 완료' : '외교 사절 파견'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* DISTRICT 4: 성채 마구간                                               */}
      {/* ===================================================================== */}
      {activeTab === 'INDUSTRY' && (
        <ChisoIndustryPanel
          save={fullSave}
          onGather={onChisoGather}
          onCraft={onChisoCraft}
          onMaterialAction={onChisoMaterialAction}
          onAssignOfficer={onAssignChisoFieldOfficer}
          onRemovePlacedFurniture={onRemovePlacedFurniture}
        />
      )}

      {activeTab === 'HOMESTEAD' && fullSave && (
        <CitadelHomesteadPanel
          save={fullSave}
          onAdoptAnimal={onHomesteadAdoptAnimal ?? (() => '연동 준비 중입니다.')}
          onFeedAnimal={onHomesteadFeedAnimal ?? (() => '연동 준비 중입니다.')}
          onWaterAnimal={onHomesteadWaterAnimal ?? (() => '연동 준비 중입니다.')}
          onPetAnimal={onHomesteadPetAnimal ?? (() => '연동 준비 중입니다.')}
          onTreatAnimal={onHomesteadTreatAnimal ?? (() => '연동 준비 중입니다.')}
          onHarvestAnimal={onHomesteadHarvestAnimal ?? (() => '연동 준비 중입니다.')}
          onBreedAnimals={onHomesteadBreedAnimals ?? (() => '연동 준비 중입니다.')}
          onFeedAll={onHomesteadFeedAll ?? (() => '연동 준비 중입니다.')}
          onHarvestAll={onHomesteadHarvestAll ?? (() => '연동 준비 중입니다.')}
          onCleanPen={onHomesteadCleanPen ?? (() => '연동 준비 중입니다.')}
          onGatherWater={onHomesteadGatherWater ?? (() => '연동 준비 중입니다.')}
          onStokeHearth={onHomesteadStokeHearth ?? (() => '연동 준비 중입니다.')}
          onCraftFeed={onHomesteadCraftFeed ?? (() => '연동 준비 중입니다.')}
          onCookDish={onHomesteadCookDish ?? (() => '연동 준비 중입니다.')}
          onConsumeDish={onHomesteadConsumeDish ?? (() => '연동 준비 중입니다.')}
          onUpgradeFacility={onHomesteadUpgradeFacility ?? (() => '연동 준비 중입니다.')}
        />
      )}

      {activeTab === 'CARAVAN' && (
        <CaravanRivalryPreviewPanel
          save={fullSave}
          onSettleTax={onSettleCaravanTax}
          onConvertDishToRation={onConvertDishToRation}
          onBuyCaravanSupply={onBuyCaravanSupply}
          onUpdateCaravanSettings={onUpdateCaravanSettings}
          onChangeTaxRateTier={onChangeTaxRateTier}
          onChisoMaterialAction={onChisoMaterialAction}
          onOpenGukgiBenefits={() => {
            setGukgiInitialTab('BENEFIT');
            setActiveChisoModal('GUKGI');
          }}
        />
      )}

      {activeTab === 'STABLE' && (
        <div
          data-testid="citadel-stable-section"
          className={`rounded-xl bg-gradient-to-b from-[#231A12] to-[#16100B] border-2 border-[#8F7043]/75 overflow-hidden shadow-lg`}
        >
          {/* Stable Banner Header */}
          <div className="relative overflow-hidden border-b-2 border-[#6B5030]">
            <SmartImg
              src={BACKDROP_TRAINING_COURTYARD}
              alt="치소 마정감"
              className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
            />
            <div className={`relative bg-gradient-to-r from-[#1A120B]/88 via-[#231910]/68 to-[#140E09]/88 ${compact ? 'p-3' : 'p-4'} flex flex-wrap items-center justify-between gap-2`}>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => (selectedHorse ? inspectHorse(selectedHorse) : inspectItem('hrs_chitu_redhare'))}
                  title="명마 상세 정보 보기"
                  className="w-11 h-11 rounded-lg border-2 border-[#D4A853] hover:border-[#FFF0B8] bg-[#24170E] overflow-hidden shrink-0 shadow cursor-pointer transition-transform hover:scale-105"
                >
                  <SmartImg src={ITEM_TEMPLATES.hrs_chitu_redhare?.imageUrl ?? '/src/assets/images/tr_horse_chitu_full_1797428629669.jpg'} alt="명마" className="w-full h-full object-cover" />
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm @sm:text-base font-extrabold text-[#FFEBC4] font-display">
                      치소 마정감(馬政監) · 수용 {horses.length}/{getMaxStableCapacity(buildings)}필
                    </h2>
                  </div>
                  <p className="text-xs text-[#DFCAA2] mt-0.5">
                    일마(逸馬)·명마(名馬)·천마(天馬) 3계통 · 옥토끼 특훈 진화 · 국의 전용 천마 보상
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num tabular-nums px-2.5 py-1 rounded bg-[#14171D] border border-[#2C333F]">
                  <span className="text-[#E5B85C]">식량 {food}</span>
                  <span>·</span>
                  <span className="text-[#66A6E3]">소환령 {horseItems.summonTicket}</span>
                  <span>·</span>
                  <span className="text-[#4CA97E]">건초 {horseItems.feed}</span>
                  <span>·</span>
                  <span className="text-[#6EE7B7]">선초 {horseItems.seoncho ?? 0}</span>
                  <span>·</span>
                  <span className="text-[#FB923C]">당근 {horseItems.carrot ?? 0}</span>
                  <span>·</span>
                  <span className="text-[#FBBF24]">대박동전 {horseItems.daebakCoin ?? 0}</span>
                  <span>·</span>
                  <span className="text-[#8DA2FB]">편자 {horseItems.hoof}</span>
                  <span>·</span>
                  <span className="text-[#BA85E8]">각인석 {horseItems.retrainScroll}</span>
                </div>
                <button
                  type="button"
                  disabled={
                    !onSummonHorse ||
                    horseItems.summonTicket <= 0 ||
                    horses.length >= getMaxStableCapacity(buildings)
                  }
                  onClick={() => {
                    onSummonHorse?.();
                    setStableFeedback('일마·명마 소환을 진행했습니다.');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                    onSummonHorse &&
                    horseItems.summonTicket > 0 &&
                    horses.length < getMaxStableCapacity(buildings)
                      ? 'bg-gradient-to-r from-[#C99C4A] to-[#E2B75B] hover:brightness-110 text-[#1A120A] cursor-pointer shadow'
                      : 'bg-[#232833] text-[#666F7E] cursor-not-allowed'
                  }`}
                >
                  {horses.length >= getMaxStableCapacity(buildings) ? '마구간 포화' : '일마·명마 소환 (소환령 1)'}
                </button>
                {onRecruitOktokki && !horses.some((h) => h.templateId === 'horse_oktokki') && (
                  <button
                    type="button"
                    disabled={horses.length >= getMaxStableCapacity(buildings)}
                    onClick={() => setStableFeedback(onRecruitOktokki())}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                      horses.length < getMaxStableCapacity(buildings)
                        ? 'bg-gradient-to-r from-[#7E3AF2] to-[#A855F7] hover:brightness-110 text-white cursor-pointer shadow'
                        : 'bg-[#232833] text-[#666F7E] cursor-not-allowed'
                    }`}
                  >
                    명마·옥토끼 영입
                  </button>
                )}
                {onCreateFirstCheonma && !horses.some((h) => resolveHorseTier(h) === 'CHEONMA') && (
                  <button
                    type="button"
                    disabled={horses.length >= getMaxStableCapacity(buildings)}
                    onClick={() => setStableFeedback(onCreateFirstCheonma())}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                      horses.length < getMaxStableCapacity(buildings)
                        ? 'bg-gradient-to-r from-[#D97706] to-[#F59E0B] hover:brightness-110 text-[#1B1004] cursor-pointer shadow'
                        : 'bg-[#232833] text-[#666F7E] cursor-not-allowed'
                    }`}
                  >
                    첫 천마·옥토천마 생성
                  </button>
                )}
                {onOpenPetModal && (
                  <button
                    type="button"
                    onClick={onOpenPetModal}
                    className="px-3 py-1.5 rounded-lg border border-[#7C3AED] bg-gradient-to-b from-[#3B1E64] to-[#23113D] hover:brightness-110 text-xs font-bold text-[#F3E8FF] whitespace-nowrap cursor-pointer shadow"
                  >
                    영수 펫 육성 (전군 가호)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowHorseCodex((v) => !v)}
                  className="px-3 py-1.5 rounded-lg border border-[#4D3D2A] bg-[#14171D] hover:border-[#D4A853] text-xs font-semibold text-[#E8D5B3] whitespace-nowrap cursor-pointer"
                >
                  {showHorseCodex ? '명마 스킬 도감 닫기' : '명마·특훈 스킬 도감'}
                </button>
              </div>
            </div>
          </div>
          <div className={`${compact ? 'p-3' : 'p-4'} space-y-3`}>

          {stableFeedback && (
            <div className="px-3 py-2 rounded-lg border border-[#D4A853]/70 bg-[#241D14] text-xs font-semibold text-[#F6E4BA]">
              {stableFeedback}
            </div>
          )}

          <StableFeedStoragePanel
            day={day}
            gold={gold}
            food={food}
            bagHayCount={horseItems.feed}
            horses={horses}
            selectedHorse={selectedHorse}
            storage={fullSave?.stableFeedStorage}
            gukgiBenefitLevels={fullSave?.gukgiBenefitLevels}
            strategyTechLevels={strategyTechLevels}
            onDepositFeed={onDepositStableFeed}
            onFeedFromStorage={onFeedHorsesFromStorage}
            onUpdateSettings={onUpdateStableFeedSettings}
            onOpenGukgiBenefits={() => {
              setGukgiInitialTab('BENEFIT');
              setActiveChisoModal('GUKGI');
            }}
          />

          {showHorseCodex && (
            <div className="space-y-2.5 p-2.5 rounded-lg bg-[#14171D] border border-[#323947]">
              <div className="text-xs font-bold text-[#F5D689]">10대 명마 고유 스킬</div>
              <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-5 gap-2">
                {HORSE_SKILLS.map((hs) => (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() =>
                      inspectGeneric({
                        title: hs.name,
                        hanja: hs.hanja,
                        badge: `명마 고유 스킬 (${hs.originHorse})`,
                        accentColor: '#F5D689',
                        summary: hs.summary,
                      })
                    }
                    className="text-left p-2 rounded bg-[#1A1F28] border border-[#2C3442] hover:border-[#D4A853] space-y-1 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#F5D689]">{hs.name}</span>
                      <span className="text-[10px] text-[#75D488]">{hs.originHorse}</span>
                    </div>
                    <p className="text-[10.5px] text-[#9EA4B0] leading-snug">{hs.summary}</p>
                  </button>
                ))}
              </div>
              <div className="text-xs font-bold text-[#C084FC] pt-1 border-t border-[#262E3B]">
                특훈 진화 · 천마 비전 스킬 (비연·질행·돌위·답파·치사·강궁·분사·천마비상)
              </div>
              <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-2">
                {HORSE_EVOLUTION_SKILLS.map((hs) => (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() =>
                      inspectGeneric({
                        title: hs.name,
                        hanja: hs.hanja,
                        badge: hs.originHorse,
                        accentColor: '#C084FC',
                        summary: hs.summary,
                      })
                    }
                    className="text-left p-2 rounded bg-[#18212A] border border-[#3B3054] hover:border-[#A855F7] space-y-1 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#E9D5FF]">{hs.name} ({hs.hanja})</span>
                      <span className="text-[10px] text-[#6EE7B7]">특훈</span>
                    </div>
                    <p className="text-[10.5px] text-[#A8B2C2] leading-snug">{hs.summary}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {horses.length === 0 ? (
            <div className="p-4 rounded-lg bg-[#14171D] border border-dashed border-[#363E4D] text-center text-xs text-[#8E96A4] space-y-2">
              <p>
                보유 중인 군마가 없습니다. 상단 [일마·명마 소환]으로 소환하거나 [명마·옥토끼 영입] / [첫 천마·옥토천마 생성]으로 명마·천마를 즉시 들이세요.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 @xl:grid-cols-[270px_1fr] gap-3">
              <div className="space-y-1.5 max-h-[620px] overflow-y-auto pr-1">
                {horses.map((horse) => {
                  const tier = resolveHorseTier(horse);
                  const tierMeta = HORSE_TIER_META[tier];
                  const gMeta = HORSE_GRADE_META[horse.grade];
                  const ownerName = horse.assignedHeroId ? HERO_TEMPLATES[horse.assignedHeroId]?.name : null;
                  const isSel = selectedHorse?.id === horse.id;
                  return (
                    <button
                      key={horse.id}
                      type="button"
                      onClick={() => setSelectedHorseId(horse.id)}
                      className={`w-full p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-[#281E14] border-[#D4A853]'
                          : 'bg-[#14171D] border-[#2C333F] hover:border-[#4F5B70]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5 text-xs">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="px-1.5 py-0.5 rounded text-[9.5px] font-bold border shrink-0"
                            style={{ color: tierMeta.color, backgroundColor: tierMeta.badgeBg, borderColor: tierMeta.borderColor }}
                          >
                            {tierMeta.label}
                          </span>
                          <span className="font-bold truncate" style={{ color: gMeta.color }}>
                            {horse.name}
                          </span>
                        </div>
                        <span className="font-mono-num text-[10.5px] text-[#D4A853] shrink-0">
                          Lv.{horse.level} · +{horse.hoofLevel}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10.5px] text-[#9EA4B0] mt-1">
                        <span>
                          {gMeta.label} · 신행+{horse.shinhaeng ?? 0}/관행+{horse.gwanhaeng ?? 0} · ♥{horse.affinity ?? 0}
                        </span>
                        <span className={ownerName ? 'text-[#65D16E] font-semibold' : ''}>
                          {ownerName ? `${ownerName}` : '미배치'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedHorse &&
                (() => {
                  const tier = resolveHorseTier(selectedHorse);
                  const tierMeta = HORSE_TIER_META[tier];
                  const gMeta = HORSE_GRADE_META[selectedHorse.grade];
                  const hb = getHeroHorseBonuses(selectedHorse, 0, selectedHorse.assignedHeroId);
                  const reqExp = getHorseRequiredExp(selectedHorse.level);
                  const curStamina = selectedHorse.stamina ?? 100;
                  const curMood = selectedHorse.mood ?? 80;
                  const drills = selectedHorse.drillBonuses ?? { atk: 0, def: 0, spd: 0 };
                  const tack = selectedHorse.tack ?? { saddleLv: 0, bardingLv: 0, stirrupLv: 0 };
                  const evoPreview = getHorseEvolutionPreview(selectedHorse);
                  const nextGradeMeta = evoPreview.nextGrade ? HORSE_GRADE_META[evoPreview.nextGrade] : null;
                  const horseThumb =
                    tier === 'CHEONMA'
                      ? '/src/assets/images/tr_horse_celestial_dragon_1797428629541.jpg'
                      : tier === 'MYEONGMA' || selectedHorse.grade === 'LEGENDARY'
                        ? '/src/assets/images/tr_horse_feidian_1796004458018.jpg'
                        : selectedHorse.grade === 'HEROIC'
                          ? '/src/assets/images/tr_horse_dilu_1797428630539.jpg'
                          : selectedHorse.grade === 'RARE'
                            ? '/src/assets/images/tr_horse_fergana_1797428630164.jpg'
                            : '/src/assets/images/tr_horse_ilma_steed_1797428633086.jpg';
                  const evoTargetThumb =
                    evoPreview.transformsToCheonma
                      ? '/src/assets/images/tr_horse_celestial_dragon_1797428629541.jpg'
                      : evoPreview.nextGrade === 'LEGENDARY'
                        ? '/src/assets/images/tr_horse_feidian_1796004458018.jpg'
                        : evoPreview.nextGrade === 'HEROIC'
                          ? '/src/assets/images/tr_horse_dilu_1797428630539.jpg'
                          : evoPreview.nextGrade === 'RARE'
                            ? '/src/assets/images/tr_horse_fergana_1797428630164.jpg'
                            : horseThumb;
                  const affinityRatio =
                    evoPreview.requiredAffinity > 0
                      ? Math.min(100, Math.round((evoPreview.currentAffinity / evoPreview.requiredAffinity) * 100))
                      : 100;
                  const daebakOwned = horseItems.daebakCoin ?? 0;
                  const hasCoinForEvo = daebakOwned >= evoPreview.daebakCoinCost;
                  const hasGoldForEvo = gold >= evoPreview.goldFallbackCost;
                  const canAffordEvo = evoPreview.canEvolve && (hasCoinForEvo || hasGoldForEvo);
                  const juyiExists = Boolean(roster['juyi']);
                  const exclusiveHeroTpl = selectedHorse.exclusiveHeroId ? HERO_TEMPLATES[selectedHorse.exclusiveHeroId] : null;
                  const combatGrantedIds = getHeroHorseGrantedSkillIds(
                    selectedHorse,
                    selectedHorse.exclusiveHeroId ?? selectedHorse.assignedHeroId
                  );

                  return (
                    <div className="p-3.5 rounded-lg bg-[#14171D] border border-[#343C4A] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                            <span
                              className="px-2 py-0.5 rounded text-[11px] border"
                              style={{ color: tierMeta.color, backgroundColor: tierMeta.badgeBg, borderColor: tierMeta.borderColor }}
                            >
                              {tierMeta.label}({tierMeta.hanja})
                            </span>
                            <button
                              type="button"
                              onClick={() => inspectHorse(selectedHorse)}
                              className="hover:underline cursor-pointer text-left"
                              style={{ color: gMeta.color }}
                            >
                              {selectedHorse.name}
                            </button>
                            <span className="text-xs font-mono-num text-[#F3EFE8]">
                              {gMeta.label} · Lv.{selectedHorse.level}/{MAX_HORSE_LEVEL}
                            </span>
                            <span className="text-xs font-mono-num text-[#F5D689]">
                              발굽 +{selectedHorse.hoofLevel}/{MAX_HOOF_LEVEL}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono-num text-[#65D16E] mt-1">
                            공격 +{hb.atkPct}% · 방어 +{hb.defPct}% · 병력 +{hb.hpPct}% · 이동 +{hb.moveBonus} · 치명 +
                            {hb.critBonus}% · 관통 +{hb.defPiercePct}% · 신행 +{selectedHorse.shinhaeng ?? 0} · 관행 +
                            {selectedHorse.gwanhaeng ?? 0}
                          </div>
                        </div>

                        <div className="text-[11px] font-mono-num text-[#9EA4B0] text-right">
                          <div>EXP {selectedHorse.exp} / {reqExp} · 출전 {selectedHorse.battleUses ?? 0}회</div>
                          <div className="text-[#8AC4FF]">
                            체력 {curStamina}/100 · 컨디션 {curMood}/100 · ♥호감도 {selectedHorse.affinity ?? 0}
                          </div>
                        </div>
                      </div>

                      {/* 특훈 진화 (옥토끼 · 일마/명마 진화 패널) */}
                      <div
                        data-testid="horse-special-training-panel"
                        className="p-3 rounded-lg bg-gradient-to-b from-[#2A1D16] to-[#1B1410] border border-[#8F683D]/80 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-[#FFE5A8]">
                              {selectedHorse.name} 특훈 진화
                            </span>
                            <span className="text-[10.5px] px-2 py-0.5 rounded bg-[#14100C] border border-[#5B442A] text-[#DFCAA2]">
                              {tier === 'ILMA'
                                ? '일마 계통: 일반 → 고급 → 희귀 → 영웅'
                                : tier === 'MYEONGMA'
                                ? '명마 계통: 일반 → 고급 → 희귀 → 영웅 → 전설(천마 승천)'
                                : '천마 계통: 최상위 신수 · 국의 전용 공명'}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono-num text-[#FBBF24]">
                            ♥ 호감도 {evoPreview.currentAffinity}
                            {evoPreview.requiredAffinity > 0 ? ` / ${evoPreview.requiredAffinity}` : ' (최고 단계)'}
                          </span>
                        </div>

                        {!evoPreview.isMaxForTier && nextGradeMeta ? (
                          <>
                            <div className="grid grid-cols-1 @md:grid-cols-[1fr_auto_1fr] items-center gap-2.5">
                              {/* 현재 상태 카드 */}
                              <div className="p-2.5 rounded-lg bg-[#18120E] border border-[#4D3A28] space-y-2 text-center">
                                <div className="text-[10.5px] font-bold text-[#C8B290]">현재 ({gMeta.label})</div>
                                <div className="mx-auto w-16 h-16 rounded-lg overflow-hidden border-2" style={{ borderColor: gMeta.color }}>
                                  <SmartImg src={horseThumb} alt={selectedHorse.name} className="w-full h-full object-cover" />
                                </div>
                                <div className="text-xs font-extrabold" style={{ color: gMeta.color }}>
                                  {selectedHorse.name}
                                </div>
                                <div className="flex justify-center gap-1.5 text-[10.5px] font-bold">
                                  <span className="px-2 py-0.5 rounded bg-[#2A1D12] border border-[#8E5B2D] text-[#FDBA74]">
                                    신행 +{evoPreview.currentShinhaeng}
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-[#2A1D12] border border-[#8E5B2D] text-[#FDE68A]">
                                    관행 +{evoPreview.currentGwanhaeng}
                                  </span>
                                </div>
                                <div className="flex flex-wrap justify-center gap-1">
                                  {evoPreview.currentSkills.map((sid) => {
                                    const sk = HORSE_SKILL_MAP[sid];
                                    if (!sk) return null;
                                    return (
                                      <span
                                        key={sid}
                                        className="px-2 py-0.5 rounded bg-[#163122] border border-[#3B8F63] text-[10.5px] font-bold text-[#86EFAC]"
                                      >
                                        {sk.name}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="text-center text-xl font-extrabold text-[#65D16E]">→</div>

                              {/* 진화 후 미리보기 카드 */}
                              <div className="p-2.5 rounded-lg bg-[#1C1410] border-2 space-y-2 text-center" style={{ borderColor: nextGradeMeta.color }}>
                                <div className="text-[10.5px] font-bold" style={{ color: nextGradeMeta.color }}>
                                  진화 후 ({evoPreview.transformsToCheonma ? '전설 · 천마 각성' : nextGradeMeta.label})
                                </div>
                                <div className="mx-auto w-16 h-16 rounded-lg overflow-hidden border-2" style={{ borderColor: nextGradeMeta.color }}>
                                  <SmartImg src={evoTargetThumb} alt="진화 후" className="w-full h-full object-cover" />
                                </div>
                                <div className="text-xs font-extrabold" style={{ color: nextGradeMeta.color }}>
                                  {evoPreview.transformsToCheonma ? '옥토천마(玉兎天馬)' : selectedHorse.name}
                                </div>
                                <div className="flex justify-center gap-1.5 text-[10.5px] font-bold">
                                  <span className="px-2 py-0.5 rounded bg-[#3A2210] border border-[#D97706] text-[#FDBA74]">
                                    신행 +{evoPreview.nextShinhaeng}
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-[#3A2210] border border-[#D97706] text-[#FDE68A]">
                                    관행 +{evoPreview.nextGwanhaeng}
                                  </span>
                                </div>
                                <div className="flex flex-wrap justify-center gap-1">
                                  {evoPreview.nextSkills.map((sid) => {
                                    const sk = HORSE_SKILL_MAP[sid];
                                    if (!sk) return null;
                                    const isNew = evoPreview.newlyUnlockedSkills.includes(sid);
                                    return (
                                      <span
                                        key={sid}
                                        className={`px-2 py-0.5 rounded border text-[10.5px] font-bold ${
                                          isNew
                                            ? 'bg-[#214B33] border-[#4ADE80] text-[#ECFDF5]'
                                            : 'bg-[#163122] border-[#3B8F63] text-[#86EFAC]'
                                        }`}
                                      >
                                        {isNew ? `+${sk.name}` : sk.name}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>

                            {/* 호감도 게이지 & 특식 급여 / 진화 실행 */}
                            <div className="space-y-2">
                              <div className="space-y-1">
                                <div className="flex justify-between text-[10.5px] text-[#DFCAA2]">
                                  <span>진화 호감도 조건</span>
                                  <span className="font-mono-num text-[#F5D689]">
                                    ♥ {evoPreview.currentAffinity} / {evoPreview.requiredAffinity}
                                  </span>
                                </div>
                                <div className="h-2 rounded-full bg-[#130E0A] border border-[#4A3826] overflow-hidden">
                                  <div
                                    className="h-full bg-gradient-to-r from-[#D97706] to-[#F59E0B] transition-all"
                                    style={{ width: `${affinityRatio}%` }}
                                  />
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={!onFeedHorseSnack || (horseItems.seoncho ?? 0) <= 0}
                                    onClick={() =>
                                      onFeedHorseSnack &&
                                      setStableFeedback(onFeedHorseSnack(selectedHorse.id, 'SEONCHO'))
                                    }
                                    className={`px-2.5 py-1.5 rounded text-xs font-bold ${
                                      onFeedHorseSnack && (horseItems.seoncho ?? 0) > 0
                                        ? 'bg-[#295B3E] hover:bg-[#34734E] text-[#ECFDF5] cursor-pointer'
                                        : 'bg-[#211B16] text-[#6B645D] cursor-not-allowed'
                                    }`}
                                  >
                                    선초 먹이기 x1 (보유 {horseItems.seoncho ?? 0})
                                  </button>
                                  <button
                                    type="button"
                                    disabled={!onFeedHorseSnack || (horseItems.carrot ?? 0) <= 0}
                                    onClick={() =>
                                      onFeedHorseSnack &&
                                      setStableFeedback(onFeedHorseSnack(selectedHorse.id, 'CARROT'))
                                    }
                                    className={`px-2.5 py-1.5 rounded text-xs font-bold ${
                                      onFeedHorseSnack && (horseItems.carrot ?? 0) > 0
                                        ? 'bg-[#9A4B16] hover:bg-[#B85A1B] text-[#FFF7ED] cursor-pointer'
                                        : 'bg-[#211B16] text-[#6B645D] cursor-not-allowed'
                                    }`}
                                  >
                                    당근 먹이기 x1 (보유 {horseItems.carrot ?? 0})
                                  </button>
                                  <span className="text-[10px] text-[#C8B290]">
                                    *옥토끼·명마는 선초보다 당근을 더 좋아합니다 (호감도 +30)
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  data-testid="horse-evolve-button"
                                  disabled={!onEvolveHorse || !canAffordEvo}
                                  onClick={() =>
                                    onEvolveHorse && setStableFeedback(onEvolveHorse(selectedHorse.id))
                                  }
                                  className={`px-4 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap ${
                                    onEvolveHorse && canAffordEvo
                                      ? 'bg-gradient-to-r from-[#D4A853] to-[#F59E0B] hover:brightness-110 text-[#1A1107] cursor-pointer shadow'
                                      : 'bg-[#272320] text-[#7D756D] cursor-not-allowed'
                                  }`}
                                >
                                  {evoPreview.transformsToCheonma ? '천마 승천 특훈' : '특훈 진화'} (
                                  {hasCoinForEvo
                                    ? `대박동전 ${evoPreview.daebakCoinCost}`
                                    : `대박동전 ${evoPreview.daebakCoinCost} / 은화 ${evoPreview.goldFallbackCost}`}
                                  )
                                </button>
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="p-2.5 rounded bg-[#18120E] border border-[#5B442A] flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div>
                              <span className="font-bold text-[#FBBF24]">
                                {evoPreview.reason ?? '최고 특훈 단계 도달'}
                              </span>
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {evoPreview.currentSkills.map((sid) => {
                                  const sk = HORSE_SKILL_MAP[sid];
                                  if (!sk) return null;
                                  return (
                                    <span
                                      key={sid}
                                      className="px-2 py-0.5 rounded bg-[#163122] border border-[#3B8F63] text-[10.5px] font-bold text-[#86EFAC]"
                                    >
                                      {sk.name}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {onFeedHorseSnack && (
                                <>
                                  <button
                                    type="button"
                                    disabled={(horseItems.seoncho ?? 0) <= 0}
                                    onClick={() => setStableFeedback(onFeedHorseSnack(selectedHorse.id, 'SEONCHO'))}
                                    className="px-2.5 py-1 rounded text-[11px] font-bold bg-[#295B3E] disabled:bg-[#211B16] disabled:text-[#6B645D] text-white cursor-pointer"
                                  >
                                    선초 ({horseItems.seoncho ?? 0})
                                  </button>
                                  <button
                                    type="button"
                                    disabled={(horseItems.carrot ?? 0) <= 0}
                                    onClick={() => setStableFeedback(onFeedHorseSnack(selectedHorse.id, 'CARROT'))}
                                    className="px-2.5 py-1 rounded text-[11px] font-bold bg-[#9A4B16] disabled:bg-[#211B16] disabled:text-[#6B645D] text-white cursor-pointer"
                                  >
                                    당근 ({horseItems.carrot ?? 0})
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 호감도 보상 & 첫 천마(국의) 전용 스킬 보상 */}
                      <div className="grid grid-cols-1 @lg:grid-cols-2 gap-2.5">
                        <div className="p-2.5 rounded bg-[#181D26] border border-[#2C3545] space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#F5D689]">호감도 마일스톤 보상</span>
                            <span className="text-[10.5px] text-[#9EA4B0]">
                              현재 ♥{selectedHorse.affinity ?? 0} · 출전 {selectedHorse.battleUses ?? 0}회
                            </span>
                          </div>
                          <div className="space-y-1.5">
                            {HORSE_AFFINITY_REWARD_TIERS.map((rt) => {
                              const claimed = (selectedHorse.claimedAffinityRewards ?? []).includes(rt.id);
                              const ready =
                                !claimed &&
                                ((selectedHorse.affinity ?? 0) >= rt.requiredAffinity ||
                                  (typeof rt.requiredBattleUses === 'number' &&
                                    (selectedHorse.battleUses ?? 0) >= rt.requiredBattleUses));
                              return (
                                <div
                                  key={rt.id}
                                  className="p-2 rounded bg-[#13171F] border border-[#283140] flex items-center justify-between gap-2"
                                >
                                  <div className="min-w-0">
                                    <div className="text-[11px] font-bold text-[#FAF0DC]">{rt.title}</div>
                                    <div className="text-[10px] text-[#9EA4B0] truncate">{rt.summary}</div>
                                  </div>
                                  {claimed ? (
                                    <span className="px-2 py-0.5 rounded bg-[#163122] text-[#86EFAC] text-[10px] font-bold shrink-0">
                                      수령 완료
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={!onClaimHorseAffinityReward || !ready}
                                      onClick={() =>
                                        onClaimHorseAffinityReward &&
                                        setStableFeedback(onClaimHorseAffinityReward(selectedHorse.id, rt.id))
                                      }
                                      className={`px-2 py-1 rounded text-[10.5px] font-bold shrink-0 ${
                                        onClaimHorseAffinityReward && ready
                                          ? 'bg-[#D97706] hover:bg-[#F59E0B] text-[#1A1005] cursor-pointer'
                                          : 'bg-[#1F242E] text-[#6B7280] cursor-not-allowed'
                                      }`}
                                    >
                                      {ready ? '보상 수령' : `♥${rt.requiredAffinity}`}
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* 천마 · 국의 전용 스킬 보상 패널 */}
                        <div className="p-2.5 rounded bg-[#1D1610] border border-[#785328] space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#FBBF24]">
                              천마(天馬) · 국의(선등도독) 전용 스킬 보상
                            </span>
                            {tier === 'CHEONMA' && juyiExists && selectedHorse.assignedHeroId !== 'juyi' && onAssignHorse && (
                              <button
                                type="button"
                                onClick={() => {
                                  onAssignHorse(selectedHorse.id, 'juyi');
                                  setStableFeedback('최초의 천마 [옥토천마]를 국의에게 즉시 기승시켰습니다!');
                                }}
                                className="px-2 py-0.5 rounded bg-[#B45309] hover:bg-[#D97706] text-[10.5px] font-bold text-[#FFFBEB] cursor-pointer"
                              >
                                국의 즉시 기승
                              </button>
                            )}
                          </div>
                          {tier === 'CHEONMA' ? (
                            <div className="space-y-1.5">
                              <div className="text-[11px] text-[#E6CFA8]">
                                전용 장수: <strong className="text-[#FDE68A]">{exclusiveHeroTpl?.name ?? '국의'}</strong> ·{' '}
                                {selectedHorse.assignedHeroId === 'juyi'
                                  ? '공명 발동 중 (사거리 +1 · 연주화살 +1)'
                                  : '국의에게 기승 시 전용 궁병/노병 천마 공명 및 스킬 부여'}
                              </div>
                              {(['hrs_cheonma_ganggung', 'hrs_cheonma_bunsa'] as const).map((sid, idx) => {
                                const sk = HORSE_COMBAT_SKILLS[sid] ?? SKILLS[sid];
                                const unlocked = combatGrantedIds.includes(sid);
                                return (
                                  <div
                                    key={sid}
                                    className={`p-2 rounded border ${
                                      unlocked
                                        ? 'bg-[#291D10] border-[#D97706]/80'
                                        : 'bg-[#171310] border-[#382F26]'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between text-[11px] font-bold">
                                      <span className={unlocked ? 'text-[#FDE68A]' : 'text-[#8D857B]'}>
                                        {sk?.name ?? sid}
                                      </span>
                                      <span className={unlocked ? 'text-[#86EFAC]' : 'text-[#9EA4B0]'}>
                                        {unlocked ? '개방됨 (전투 사용 가능)' : idx === 0 ? '국의 기승 즉시 개방' : '출전 2회 또는 호감도 80 해금'}
                                      </span>
                                    </div>
                                    <p className="text-[10px] text-[#C8B290] mt-0.5">{sk?.description}</p>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="space-y-2 text-[11px] text-[#C8B290]">
                              <p>
                                첫 천마 <strong className="text-[#FBBF24]">[옥토천마(玉兎天馬)]</strong>는 기존 장수{' '}
                                <strong className="text-[#FFE5A8]">국의(선등도독)</strong>의 전용 신수로 설계되었습니다.
                                기승 후 전투에 출전할수록 전용 원거리 비전(<span className="text-[#FDE68A]">천마 강궁·파갑시</span>,{' '}
                                <span className="text-[#FDE68A]">천마 분사·만노천우</span>)과 대박 동전 보상이 해금됩니다.
                              </p>
                              <p className="text-[10.5px] text-[#9EA4B0]">
                                명마(옥토끼)를 영웅 → 전설 등급으로 특훈 승천시키거나 상단 [첫 천마·옥토천마 생성]으로 즉시 영입할 수 있습니다.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 체력 / 컨디션 게이지 */}
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-[#9EA4B0]">
                            <span>군마 체력</span>
                            <span className="font-mono-num text-[#6EE7B7]">{curStamina}%</span>
                          </div>
                          <div className="h-1.5 rounded bg-[#1B202A] overflow-hidden">
                            <div className="h-full bg-[#4CA97E]" style={{ width: `${curStamina}%` }} />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-[#9EA4B0]">
                            <span>컨디션 · 사기</span>
                            <span className="font-mono-num text-[#F5D689]">{curMood}%</span>
                          </div>
                          <div className="h-1.5 rounded bg-[#1B202A] overflow-hidden">
                            <div className="h-full bg-[#D4A853]" style={{ width: `${curMood}%` }} />
                          </div>
                        </div>
                      </div>

                      {/* 3대 집중 조련 & 마구(안장/마갑/등자) 장착 강화 */}
                      <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
                        <div className="p-2.5 rounded bg-[#181D26] border border-[#2C3545] space-y-2">
                          <div className="text-xs font-bold text-[#93C5FD]">3대 집중 조련 (체력 25 소모 · 최대 +10)</div>
                          <div className="grid grid-cols-3 gap-1.5">
                            {(
                              [
                                { id: 'atk' as const, label: '돌격 조련', val: drills.atk ?? 0, desc: '공 +2%' },
                                { id: 'def' as const, label: '지구 조련', val: drills.def ?? 0, desc: '방·병 +2%' },
                                { id: 'spd' as const, label: '쾌속 조련', val: drills.spd ?? 0, desc: '치명 +1.5%' },
                              ]
                            ).map((d) => (
                              <button
                                key={d.id}
                                type="button"
                                disabled={!onTrainHorseDrill || curStamina < 25 || d.val >= 10}
                                onClick={() => onTrainHorseDrill && setStableFeedback(onTrainHorseDrill(selectedHorse.id, d.id))}
                                className={`p-1.5 rounded border text-center ${
                                  onTrainHorseDrill && curStamina >= 25 && d.val < 10
                                    ? 'bg-[#202B3D] border-[#4F94D4]/60 hover:bg-[#2A3950] text-[#EAF2FF] cursor-pointer'
                                    : 'bg-[#171A21] border-[#262B36] text-[#666F7E] cursor-not-allowed'
                                }`}
                              >
                                <div className="text-[11px] font-bold">{d.label}</div>
                                <div className="text-[10px] font-mono-num text-[#75D488]">{d.val}/10 ({d.desc})</div>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="p-2.5 rounded bg-[#181D26] border border-[#2C3545] space-y-1.5">
                          <div className="text-xs font-bold text-[#F5D689]">전용 마구 장착 · 강화 (최대 Lv.5)</div>
                          <div className="space-y-1">
                            {(
                              [
                                { slot: 'SADDLE' as const, lv: tack.saddleLv },
                                { slot: 'BARDING' as const, lv: tack.bardingLv },
                                { slot: 'STIRRUP' as const, lv: tack.stirrupLv },
                              ]
                            ).map(({ slot, lv }) => {
                              const def = HORSE_TACK_DEFS[slot];
                              const cost = getHorseTackUpgradeCost(slot, lv);
                              const isMax = lv >= def.maxLevel;
                              const canAfford =
                                !isMax &&
                                Boolean(onUpgradeHorseTack) &&
                                gold >= cost.gold &&
                                iron >= cost.iron &&
                                food >= cost.food;
                              return (
                                <div key={slot} className="flex items-center justify-between gap-2 text-[10.5px]">
                                  <div className="min-w-0">
                                    <span className="font-bold text-[#FAF0DC]">
                                      {def.name} Lv.{lv}
                                    </span>
                                    <span className="ml-1.5 text-[#9EA4B0]">{def.effectPerLvLabel}</span>
                                  </div>
                                  {isMax ? (
                                    <span className="text-[#75D488] font-bold shrink-0">MAX</span>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={!canAfford}
                                      onClick={() =>
                                        onUpgradeHorseTack &&
                                        setStableFeedback(onUpgradeHorseTack(selectedHorse.id, slot))
                                      }
                                      className={`px-2 py-0.5 rounded font-bold shrink-0 ${
                                        canAfford
                                          ? 'bg-[#B4832E] hover:bg-[#CA9537] text-[#14110B] cursor-pointer'
                                          : 'bg-[#22252E] text-[#6B7280] cursor-not-allowed'
                                      }`}
                                    >
                                      강화 (은{cost.gold} 철{cost.iron} 식{cost.food})
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 @md:grid-cols-2 gap-1.5">
                        {selectedHorse.skillIds.map((sid) => {
                          const hs = HORSE_SKILL_MAP[sid];
                          if (!hs) return null;
                          return (
                            <button
                              key={sid}
                              type="button"
                              onClick={() =>
                                inspectGeneric({
                                  title: hs.name,
                                  hanja: hs.hanja,
                                  badge: `군마 스킬 (${hs.originHorse})`,
                                  accentColor: '#F5D689',
                                  summary: hs.summary,
                                })
                              }
                              className="text-left p-2 rounded bg-[#1B202A] border border-[#2F3747] hover:border-[#D4A853] text-xs cursor-pointer transition-colors"
                            >
                              <div className="flex items-center justify-between font-bold">
                                <span className="text-[#F5D689]">{hs.name}</span>
                                <span className="text-[10px] text-[#75D488]">
                                  {hs.originHorse} ({hs.hanja})
                                </span>
                              </div>
                              <p className="text-[10.5px] text-[#9EA4B0] mt-0.5">{hs.summary}</p>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#262C37]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={!onFeedHorse || horseItems.feed <= 0 || selectedHorse.level >= MAX_HORSE_LEVEL}
                            onClick={() => onFeedHorse?.(selectedHorse.id)}
                            className={`px-2.5 py-1.5 rounded text-xs font-semibold whitespace-nowrap ${
                              onFeedHorse && horseItems.feed > 0 && selectedHorse.level < MAX_HORSE_LEVEL
                                ? 'bg-[#2E7D46] hover:bg-[#389454] text-white cursor-pointer'
                                : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                            }`}
                          >
                            건초 급여 (레벨업)
                          </button>
                          {onFeedHorseWithFood && (
                            <button
                              type="button"
                              disabled={food < 25}
                              onClick={() => setStableFeedback(onFeedHorseWithFood(selectedHorse.id))}
                              className={`px-2.5 py-1.5 rounded text-xs font-semibold whitespace-nowrap ${
                                food >= 25
                                  ? 'bg-[#6F5726] hover:bg-[#876B30] text-[#FFF4DC] cursor-pointer'
                                  : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                              }`}
                            >
                              둔전 식량 급여 (식량 25)
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={
                              !onUpgradeHorseHoof ||
                              horseItems.hoof <= 0 ||
                              selectedHorse.hoofLevel >= MAX_HOOF_LEVEL
                            }
                            onClick={() => onUpgradeHorseHoof?.(selectedHorse.id)}
                            className={`px-2.5 py-1.5 rounded text-xs font-semibold whitespace-nowrap ${
                              onUpgradeHorseHoof &&
                              horseItems.hoof > 0 &&
                              selectedHorse.hoofLevel < MAX_HOOF_LEVEL
                                ? 'bg-[#364A6E] hover:bg-[#445C88] text-white cursor-pointer'
                                : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                            }`}
                          >
                            발굽 제련 (편자 1)
                          </button>
                          <button
                            type="button"
                            disabled={!onRetrainHorseSkills || horseItems.retrainScroll <= 0}
                            onClick={() => onRetrainHorseSkills?.(selectedHorse.id)}
                            className={`px-2.5 py-1.5 rounded text-xs font-semibold whitespace-nowrap ${
                              onRetrainHorseSkills && horseItems.retrainScroll > 0
                                ? 'bg-[#5A397A] hover:bg-[#6E4794] text-white cursor-pointer'
                                : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                            }`}
                          >
                            스킬 각인 (각인석 1)
                          </button>
                          {onAscendHorse && selectedHorse.grade !== 'LEGENDARY' && (
                            <button
                              type="button"
                              onClick={() => setStableFeedback(onAscendHorse(selectedHorse.id))}
                              className="px-2.5 py-1.5 rounded text-xs font-semibold whitespace-nowrap bg-[#7D4D1A] hover:bg-[#965D20] text-[#FFE8B5] cursor-pointer"
                            >
                              혈통 등급 승급 (은화 600·인장 1)
                            </button>
                          )}
                          {onRetireHorse && (
                            <button
                              type="button"
                              onClick={() => setStableFeedback(onRetireHorse(selectedHorse.id))}
                              className="px-2.5 py-1.5 rounded text-xs font-semibold whitespace-nowrap bg-[#4A2020] hover:bg-[#632B2B] text-[#F5B0A8] cursor-pointer"
                            >
                              군마 은퇴 (보상 환급)
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="text-[#9EA4B0]">탑승 장수:</span>
                          <select
                            value={selectedHorse.assignedHeroId ?? ''}
                            onChange={(e) => onAssignHorse?.(selectedHorse.id, e.target.value || undefined)}
                            className="px-2 py-1 rounded bg-[#1D222B] border border-[#343C4A] text-xs text-[#F3EFE8] cursor-pointer"
                          >
                            <option value="">미배치</option>
                            {heroList.map((h) => (
                              <option key={h.id} value={h.id}>
                                {HERO_TEMPLATES[h.id]?.name ?? h.id}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })()}
            </div>
          )}
        </div>
        </div>
      )}
      <Suspense fallback={null}>
      {activeTab === 'GOVERNANCE' && (
        <CitadelGovernancePanel
          day={day}
          gold={gold}
          wood={wood}
          food={food}
          buildings={buildings}
          roster={roster}
          strategyTechLevels={strategyTechLevels}
          conqueredProvinceIds={conqueredProvinceIds}
          provinceStates={provinceStates}
          rebelliousProvinceIds={rebelliousProvinceIds}
          nationalPolicyId={nationalPolicyId}
          nationalPolicyCooldownDays={nationalPolicyCooldownDays}
          taxRateTier={taxRateTier}
          monarchHeroId={monarchHeroId}
          chancellorHeroId={chancellorHeroId}
          citadelCouncilStrategistId={citadelCouncilStrategistId}
          citadelPublicOrder={citadelPublicOrder}
          citadelPopularSupport={citadelPopularSupport}
          nationalMilitary={nationalMilitary}
          lastDailyLedger={lastDailyLedger}
          overview={nationalOverview}
          onAssignHeroDomesticJob={onAssignHeroDomesticJob}
          onAppointHighOffice={onAppointHighOffice}
          onEnactNationalPolicy={onEnactNationalPolicy}
          onChangeTaxRateTier={onChangeTaxRateTier}
          onConscriptTroops={onConscriptTroops}
          onDrillTroops={onDrillTroops}
          onAppointProvinceGovernor={onAppointProvinceGovernor}
          onUpgradeProvinceSector={onUpgradeProvinceSector}
          onPatrolProvince={onPatrolProvince}
          onPacifyProvince={onPacifyProvince}
          onDevelopProvince={onDevelopProvince}
          fullSave={fullSave}
          onReplenishHeroTroops={onReplenishHeroTroops}
          onReplenishAllHeroTroops={onReplenishAllHeroTroops}
          onCraftMunitions={onCraftMunitions}
          onTreatWoundedHero={onTreatWoundedHero}
          onReviveFallenHero={onReviveFallenHero}
        />
      )}
      {activeTab === 'ECONOMY' && fullSave && onBuyChisoItem && onCraftLifeItem && onBuyRegionalItem && onSellRegionalItem && onListAuctionItem && onBidAuctionItem && onBuyoutAuctionItem && onCancelAuctionListing && (
        <CitadelEconomyPanel
          save={fullSave}
          initialSubTab={economyInitialSubTab}
          initialCraftField={economyInitialCraftField}
          jumpNonce={economyJumpNonce}
          onBuyChisoItem={onBuyChisoItem}
          onCraftLifeItem={onCraftLifeItem}
          onBuyRegionalItem={onBuyRegionalItem}
          onSellRegionalItem={onSellRegionalItem}
          onListAuctionItem={onListAuctionItem}
          onBidAuctionItem={onBidAuctionItem}
          onBuyoutAuctionItem={onBuyoutAuctionItem}
          onCancelAuctionListing={onCancelAuctionListing}
          onUseBagItem={onUseBagItem}
        />
      )}
      {activeTab === 'CASTLES' && fullSave && (
        <CitadelCastlePanel
          save={fullSave}
          initialProvinceId={focusedCastleProvinceId ?? initialCastleProvinceId}
          onAssignRole={(pid, roleId, hid) => onAssignCastleRole?.(pid, roleId, hid) ?? '준비 중입니다.'}
          onAutoAssignRoles={(pid) => onAutoAssignCastleRoles?.(pid) ?? '준비 중입니다.'}
          onUpgradeFacility={(pid, key) => onUpgradeCastleFacility?.(pid, key) ?? '준비 중입니다.'}
          onRecruitTroops={(pid, amt) => onRecruitCastleTroops?.(pid, amt) ?? '준비 중입니다.'}
          onTrainTroops={(pid, mode) => onTrainCastleTroops?.(pid, mode) ?? '준비 중입니다.'}
          onRepairWall={(pid) => onRepairCastleWall?.(pid) ?? '준비 중입니다.'}
          onTransferSupply={(pid, res, dir, amt) =>
            onTransferCastleSupply?.(pid, res, dir, amt) ?? '준비 중입니다.'
          }
          onPerformDuty={(pid) => onPerformCastleDuty?.(pid) ?? '준비 중입니다.'}
          onRunDefenseSim={(pid) =>
            onRunCastleDefenseSim?.(pid) ?? { message: '시뮬레이션 준비 중입니다.' }
          }
          onToggleAutoDefend={(pid) => onToggleCastleAutoDefend?.(pid) ?? '준비 중입니다.'}
          onScoutThreat={(pid) => onScoutCastleThreat?.(pid) ?? '준비 중입니다.'}
          onTransferTroops={onTransferCastleTroops}
          onReinforceFromCitadel={onReinforceCastleFromCitadel}
          onAutoAssignAllRoles={onAutoAssignAllCastlesRoles}
          onPerformAllDuty={onPerformAllCastlesDuty}
          onRunAllDefenseSim={onRunAllCastlesDefenseSim}
          onRepairAllWalls={onRepairAllCastlesWall}
          onUpgradeLandmark={onUpgradeCastleLandmark}
          onEnactDecree={onEnactCastleDecree}
          onUpgradeTrap={onUpgradeCastleTrap}
          onRollEvent={onRollCastleEvent}
          onResolveEvent={onResolveCastleEvent}
          onClaimMilestone={onClaimCastleMilestone}
          onOpenUnification={onOpenUnification}
        />
      )}
      </Suspense>
      </div>
        </div>
      )}

      <Suspense fallback={null}>
      {craftDetailTemplate && (
        <TreasureDetailModal
          template={craftDetailTemplate}
          ownedCount={ownedTemplateCounts[craftDetailTemplate.id] ?? 0}
          gold={gold}
          onClose={() => setCraftDetailTemplate(null)}
          onInspectSkill={(skillId) => setCraftSkillModalState({ template: craftDetailTemplate, skillId })}
        />
      )}

      {craftSkillModalState && (
        <TreasureSkillModal
          template={craftSkillModalState.template}
          initialSkillId={craftSkillModalState.skillId}
          onClose={() => setCraftSkillModalState(null)}
        />
      )}
      </Suspense>

      {renderChisoModals()}
    </div>
  );
};
