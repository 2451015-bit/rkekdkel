import React, { useEffect, useMemo, useState } from 'react';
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
} from 'lucide-react';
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
  DEFAULT_HERO_PORTRAIT,
  EXPEDITION_RATION_MODES,
  FORMATIONS,
  FORMATION_WEAPON_DEFS,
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
import { FAMILY_LINEAGES } from '../data/familyUnionData';
import {
  Wand2,
  Flag,
  Gift,
  Coins as CoinsIcon,
  HeartHandshake,
} from 'lucide-react';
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
  SkillBookGrade,
  SpecialRegimentState,
  StrategicFlagState,
  TaehakCurriculumId,
  ThreeExcellenciesState,
  ThreeExcellencySeatId,
  WarArtState,
  WarChronicleEntry,
  WeaponCraftMaterialId,
} from '../types/game';
import { computeNationalOverview } from '../systems/simulation/dailyTurnSystem';
import { CitadelGovernancePanel } from './CitadelGovernancePanel';
import { CitadelEconomyPanel } from './CitadelEconomyPanel';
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
  HORSE_AFFINITY_REWARD_TIERS,
  HORSE_EVOLUTION_SKILLS,
  HORSE_GRADE_META,
  HORSE_SKILL_MAP,
  HORSE_SKILLS,
  HORSE_TIER_META,
  MAX_CITADEL_MASTER_FORGE_INVESTMENT,
  MAX_HOOF_LEVEL,
  MAX_HORSE_LEVEL,
  MAX_MASTER_TREASURE_ENHANCE,
  MAX_SAMGONG_RANK,
  THREE_EXCELLENCY_DEFS,
  canCraftWorkshopRecipe,
  computeCitadelStratagemOpBonus,
  computeMasterTreasureForgeStats,
  evaluateCitadelMasterForge,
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
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { SmartImg } from './SmartImg';
import { OrbArt } from './OrbArt';
import { TreasureDetailModal, TreasureSkillModal } from './TreasureModals';
import {
  ChisoGijingakModal,
  ChisoNationalRelicModal,
  ChisoSeonoModal,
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
      | 'CRAFT_WARLORD_TOKEN'
  ) => void;
  onCraftWorkshopRecipe?: (recipeId: string) => string;
  onSynthesizeMilitaryBook?: (fromGrade: 'LOW' | 'MID' | 'HIGH') => void;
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
  onProduceOrbs?: (count: 1 | 5) => { ok: boolean; rolledGrades: OrbGrade[]; reason?: string };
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
      | 'TRAINING_GROUND'
      | 'ARMORY'
  ) => void;
  onOpenWarehouse?: (subTab?: 'EQUIPMENT' | 'SKILL_BOOKS') => void;
  onOpenRecruit?: () => void;
  onOpenQuests?: () => void;
  onOpenLedger?: () => void;
  onOpenCodex?: (tab: 'COLLECTION' | 'SKILLS' | 'WEAKNESS') => void;
  strategyTechOfficers?: [string | null, string | null];
  onAssignTechOfficer?: (slotIndex: 0 | 1, heroId: string | null) => string;
  onResearchTech?: (techId: string) => string;
  onBuyItem?: (templateId: string) => void;
  onBuySupply?: (type: 'MANUAL' | 'WINE' | 'STONES') => void;
  onBuyHorseItem?: (type: HorseItemType) => void;
  onBuyHonorBundle?: (bundleId: string) => { ok: boolean; message: string };
  onEquipItem?: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onConsumeMilitaryBook?: (heroId: string, grade: MilitaryBookGrade) => string;
  onUseStoredSkillBook?: (skillId: string, grade: SkillBookGrade, targetHeroId: string) => string;
  onDismantleSkillBook?: (skillId: string, grade: SkillBookGrade, count?: number) => string;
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
  compact?: boolean;
  compactLandscape?: boolean;
}

export type CitadelTab = 'MAP' | 'GOVERNANCE' | 'ECONOMY' | 'COUNCIL' | 'STRATEGY' | 'CRAFT' | 'STABLE';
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
    null | 'GUKGI' | 'GIJINGAK' | 'SEONO'
  >(null);
  const [gijingakInitialSection, setGijingakInitialSection] = useState<
    'TREASURE' | 'WORKSHOP' | 'COUNCIL' | 'MYTHIC' | 'LIFE' | 'FORGE'
  >('WORKSHOP');
  const [seonoInitialSection, setSeonoInitialSection] = useState<
    'GOVERNANCE' | 'TAEHAK' | 'DISPATCH' | 'COMMAND' | 'STABLE'
  >('GOVERNANCE');
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [showBenefitMenu, setShowBenefitMenu] = useState(false);
  const [promoSlide, setPromoSlide] = useState(0);
  const [showGovDetails, setShowGovDetails] = useState(false);

  const [activeTab, setActiveTab] = useState<CitadelTab>(initialTab ?? 'MAP');
  const [buildingFilter, setBuildingFilter] = useState<BuildingCategoryFilter>('ALL');
  const [selectedBuildingId, setSelectedBuildingId] = useState<BuildingId>('grand_citadel');
  const [affairFeedback, setAffairFeedback] = useState<string | null>(null);
  const [mapFeedback, setMapFeedback] = useState<string | null>(null);
  const [strategyFeedback, setStrategyFeedback] = useState<string | null>(null);
  const [workshopFeedback, setWorkshopFeedback] = useState<string | null>(null);
  const [masterForgeFeedback, setMasterForgeFeedback] = useState<string | null>(null);
  const [stableFeedback, setStableFeedback] = useState<string | null>(null);
  const [selectedTaehakCurrByChild, setSelectedTaehakCurrByChild] = useState<Record<string, TaehakCurriculumId>>({});
  const [orbCraftResult, setOrbCraftResult] = useState<{
    grades: OrbGrade[];
    message: string;
  } | null>(null);
  const [selectedHorseId, setSelectedHorseId] = useState<string>(horses[0]?.id ?? '');
  const [showHorseCodex, setShowHorseCodex] = useState(false);
  const [dispatchHeroByMission, setDispatchHeroByMission] = useState<Partial<Record<CitadelDispatchMissionId, string>>>({});
  const [craftSectionFilter, setCraftSectionFilter] = useState<'ALL' | 'MYTHIC' | 'MASTER' | 'FORGE'>('ALL');
  const [craftDetailTemplate, setCraftDetailTemplate] = useState<ItemTemplate | null>(null);
  const [craftSkillModalState, setCraftSkillModalState] = useState<{
    template: ItemTemplate;
    skillId?: string;
  } | null>(null);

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

  const citadelTotalLevel = useMemo(() => getCitadelTotalLevel(buildings), [buildings]);
  const masterForgeEval = useMemo(
    () => evaluateCitadelMasterForge(buildings, citadelMasterForgeInvestment),
    [buildings, citadelMasterForgeInvestment]
  );
  const unlockedWorkshopMats = useMemo(() => getUnlockedWorkshopMaterials(buildings), [buildings]);
  const dailyWorkshopYields = useMemo(() => getDailyWorkshopMaterialYields(buildings), [buildings]);
  const normalizedOrbBag = useMemo(() => normalizeOrbBag(orbBag), [orbBag]);
  const orbDropTable = useMemo(() => getCitadelOrbDropWeights(buildings), [buildings]);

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
          compact={compact}
          onResearchTech={onResearchTech}
          onAssignTechOfficer={onAssignTechOfficer}
          onUpgradeBuilding={onUpgradeBuilding}
          onOpenTechModal={onOpenTechModal}
          onOpenTroopHall={onOpenTab ? () => onOpenTab('TROOP_HALL') : undefined}
          onClose={() => setActiveChisoModal(null)}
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
          onOpenInteraction={() => onOpenTab?.('INTERACTION')}
          onJumpToCitadelTab={(tab) => jumpToDetailTab(tab)}
          onClose={() => setActiveChisoModal(null)}
        />
      )}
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
                    {govMetrics.popularSupport}
                  </div>
                </div>

                {/* 3 Quick Buttons under nameplate */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="chiso-quick-council"
                    onClick={() => jumpToDetailTab('COUNCIL')}
                    className="px-2 @xl:px-2.5 py-1 rounded bg-[#2B2016]/92 hover:bg-[#3F2E1F] border border-[#8C6A3D] text-[11px] font-bold text-[#FFE7B3] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer shadow"
                  >
                    <Castle className="w-3 h-3 text-[#F2C15A]" />
                    <span>정청</span>
                  </button>
                  <button
                    type="button"
                    data-testid="chiso-quick-ledger"
                    onClick={() => onOpenLedger?.()}
                    className="px-2 @xl:px-2.5 py-1 rounded bg-[#2B2016]/92 hover:bg-[#3F2E1F] border border-[#8C6A3D] text-[11px] font-bold text-[#99D6FF] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer shadow"
                  >
                    <Trophy className="w-3 h-3 text-[#6BB5F5]" />
                    <span>전적</span>
                  </button>
                  <button
                    type="button"
                    data-testid="chiso-quick-codex"
                    onClick={() => onOpenCodex?.('COLLECTION')}
                    className="px-2 @xl:px-2.5 py-1 rounded bg-[#2B2016]/92 hover:bg-[#3F2E1F] border border-[#8C6A3D] text-[11px] font-bold text-[#7BE3B0] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer shadow"
                  >
                    <BookOpen className="w-3 h-3 text-[#5ED098]" />
                    <span>도감</span>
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
                    icon: <ScrollText className="w-3.5 h-3.5 @xl:w-4 @xl:h-4 text-[#99D6FF]" />,
                    onClick: () => onOpenQuests?.(),
                  },
                  {
                    id: 'event',
                    label: '이벤트',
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
                posClass: compactLandscape ? 'left-[10%] top-[44%]' : 'left-[10%] top-[44%]',
                onClick: () => {
                  setGijingakInitialSection('TREASURE');
                  setActiveChisoModal('GIJINGAK');
                },
              },
              {
                id: 'training',
                label: '연무장',
                posClass: compactLandscape ? 'left-[28%] top-[54%]' : 'left-[28%] top-[24%]',
                onClick: () => onOpenTab?.('TRAINING_GROUND'),
              },
              {
                id: 'gukgi',
                label: '국기',
                posClass: compactLandscape ? 'left-[46%] top-[32%]' : 'left-[46%] top-[46%]',
                onClick: () => setActiveChisoModal('GUKGI'),
              },
              {
                id: 'gijingak',
                label: '제작',
                posClass: compactLandscape ? 'left-[63%] top-[56%]' : 'left-[63%] top-[24%]',
                onClick: () => {
                  setGijingakInitialSection('WORKSHOP');
                  setActiveChisoModal('GIJINGAK');
                },
              },
              {
                id: 'seono',
                label: '생활',
                posClass: compactLandscape ? 'left-[77%] top-[42%]' : 'left-[77%] top-[44%]',
                onClick: () => {
                  setSeonoInitialSection('GOVERNANCE');
                  setActiveChisoModal('SEONO');
                },
              },
              {
                id: 'recruit',
                label: '모집',
                posClass: compactLandscape ? 'left-[90%] top-[60%]' : 'left-[90%] top-[54%]',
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
                    id: 'life',
                    label: '생활·국정',
                    icon: <Landmark className="w-3.5 h-3.5 text-[#F5D689]" />,
                    onClick: () => {
                      setSeonoInitialSection('GOVERNANCE');
                      setActiveChisoModal('SEONO');
                    },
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
                    label: '지휘 스킬',
                    icon: <Flame className="w-3.5 h-3.5 text-[#F5B041]" />,
                    onClick: () => {
                      setSeonoInitialSection('COMMAND');
                      setActiveChisoModal('SEONO');
                    },
                  },
                  {
                    id: 'stable',
                    label: '마구',
                    icon: <Shield className="w-3.5 h-3.5 text-[#F2C15A]" />,
                    onClick: () => {
                      setSeonoInitialSection('STABLE');
                      setActiveChisoModal('SEONO');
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
                    className={`inline-flex items-center gap-1 @xl:gap-1.5 rounded-lg bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:from-[#59412C] hover:to-[#3A2A1B] border border-[#9E7B48] font-extrabold text-[#FFF0CE] whitespace-nowrap shrink-0 cursor-pointer shadow ${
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
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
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
                  className="px-2 py-0.5 rounded bg-[#5A2D18] border border-[#E7BC66] text-[#FFE9B8] font-sans font-bold cursor-pointer whitespace-nowrap animate-pulse"
                >
                  ! 돌발 사건 결재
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
      {/* DISTRICT 3: 군기공방 · 신화 대장간 · 서고                              */}
      {/* ===================================================================== */}
      {activeTab === 'CRAFT' && (
        <div className="space-y-4">
          {/* 치소 공방 제국 대장간 포털 배너 (보물상점과 통일된 삼국지 제국 공방 UI) */}
          <div className="rounded-xl border-2 border-[#D4A853]/70 bg-gradient-to-b from-[#3A1612] via-[#28110F] to-[#1A0D0C] shadow-[0_14px_34px_rgba(0,0,0,0.65)] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#7B4F2B]/70 bg-gradient-to-r from-[#4C1A14]/90 via-[#351310]/95 to-[#4C1A14]/90 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                  {['치', '소', '공', '방'].map((ch) => (
                    <span
                      key={ch}
                      className="w-7 h-7 rounded bg-gradient-to-b from-[#A82A22] to-[#681610] border border-[#E7BC66] flex items-center justify-center text-xs font-black text-[#FFF2CF] shadow"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm @sm:text-base font-extrabold text-[#FFEBC4] font-display truncate">
                      황실 치소 공방 · 신화 보물 단조소
                    </h2>
                    <span className="px-2 py-0.5 rounded bg-[#7F1D1D] border border-[#FCA5A5]/80 text-[10.5px] font-black text-[#FEE2E2]">
                      신화 등급 제작 전용
                    </span>
                  </div>
                  <p className="text-[11px] text-[#E6C7A3] truncate">
                    신화(MYTHIC) 보물은 상점에서 판매하지 않으며 오직 치소 공방에서 재료를 모아 직접 단조합니다.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono-num tabular-nums">
                <span className="px-2 py-1 rounded bg-[#231510] border border-[#7E5A2F] text-[#F5D689]">
                  치소 총 Lv.{citadelTotalLevel}
                </span>
                <span className="px-2 py-1 rounded bg-[#231510] border border-[#7E5A2F] text-[#FFE4A0]">
                  은화 {gold.toLocaleString()}
                </span>
                <span className="px-2 py-1 rounded bg-[#18202C] border border-[#4D6D9E] text-[#A8CCFF]">
                  제련석 {refinementStones}
                </span>
                <span className="px-2 py-1 rounded bg-[#1A241E] border border-[#457D5D] text-[#9EE8BF]">
                  목 {wood} · 철 {iron} · 석 {stone}
                </span>
              </div>
            </div>

            {/* 공방 공정 전환 필터 (기본 전체 표시로 모든 단조 공정 동시 탐색 가능) */}
            <div className="px-4 py-2.5 bg-[#1B0D0C]/90 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'ALL' as const, label: '전체 공방 보기', icon: <Layers className="w-3.5 h-3.5" /> },
                    { id: 'MYTHIC' as const, label: '신화 보물 단조 (제작 전용)', icon: <Flame className="w-3.5 h-3.5 text-[#FF7A59]" /> },
                    { id: 'MASTER' as const, label: '명장 보물 공방', icon: <Crown className="w-3.5 h-3.5 text-[#F5D689]" /> },
                    { id: 'FORGE' as const, label: '진형 병기 · 보주 · 군수', icon: <Hammer className="w-3.5 h-3.5 text-[#8AC4FF]" /> },
                  ] as const
                ).map((tab) => {
                  const active = craftSectionFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCraftSectionFilter(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-gradient-to-b from-[#9E2B20] to-[#6E1A12] border-[#E7BC66] text-[#FFF3D4] shadow'
                          : 'bg-[#261614] border-[#5D3D2B] text-[#C9B39B] hover:text-[#FFF0D6]'
                      }`}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
              <span className="text-[11px] text-[#D7BFA0]">
                보물 아이콘·스킬을 누르면 상세 성능과 전용/연무 스킬 정보를 확인할 수 있습니다.
              </span>
            </div>
          </div>

          {/* 1. 신화 공방: 치소 레벨 연동 전용 재료 수급 및 상점형 신화 보물 단조 카드 */}
          {(craftSectionFilter === 'ALL' || craftSectionFilter === 'MYTHIC') && (
            <div
              data-testid="citadel-mythic-workshop"
              className="rounded-xl border-2 border-[#EF4444]/65 bg-gradient-to-b from-[#2B1210] via-[#1E1011] to-[#150E10] p-4 space-y-4 shadow-[0_12px_30px_rgba(185,28,28,0.25)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#7D2B22]/70">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#991B1B] border border-[#FCA5A5] text-[10.5px] font-black text-[#FEE2E2]">
                    MYTHIC · 제작 전용
                  </span>
                  <h2 className="text-sm @sm:text-base font-extrabold text-[#FFE8DF]">
                    치소 신화 공방 · 신화 재료 정제 &amp; 신화 보물 단조
                  </h2>
                </div>
                <div className="text-xs font-mono-num tabular-nums text-[#E5C9BE]">
                  치소 총 레벨 <strong className="text-[#FF8566]">Lv.{citadelTotalLevel}</strong> · 개방 재료{' '}
                  <strong className="text-[#F5D689]">
                    {unlockedWorkshopMats.length}/{CITADEL_WORKSHOP_MATERIALS.length}종
                  </strong>{' '}
                  · 수련 제련석 <strong className="text-[#8DA2FB]">{refinementStones}</strong>
                </div>
              </div>

              {workshopFeedback && (
                <div className="px-3 py-2 rounded-lg bg-[#2A1916] border border-[#E5B85C]/75 text-xs font-semibold text-[#FFE9B8] flex items-center justify-between gap-2">
                  <span>{workshopFeedback}</span>
                  <button
                    type="button"
                    onClick={() => setWorkshopFeedback(null)}
                    className="text-[11px] text-[#D8C19A] hover:text-white cursor-pointer"
                  >
                    닫기
                  </button>
                </div>
              )}

              {/* 4 Citadel-Only Material Cards + Refining Recipes */}
              <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-2.5">
                {CITADEL_WORKSHOP_MATERIALS.map((mat) => {
                  const unlocked = citadelTotalLevel >= mat.requiredCitadelLevel;
                  const ownedQty = citadelWorkshopMaterials[mat.id] ?? 0;
                  const dailyYield = dailyWorkshopYields[mat.id] ?? 0;
                  const refineRecipe = CITADEL_WORKSHOP_RECIPES.find(
                    (r) => r.kind === 'MATERIAL' && r.outputMaterialId === mat.id
                  );
                  const refineCheck = refineRecipe
                    ? canCraftWorkshopRecipe(
                        {
                          buildings,
                          gold,
                          wood,
                          iron,
                          stone,
                          refinementStones,
                          citadelWorkshopMaterials,
                        },
                        refineRecipe.id
                      )
                    : { ok: false, reason: '' };

                  return (
                    <div
                      key={mat.id}
                      data-testid={`workshop-mat-${mat.id}`}
                      className={`rounded-lg border-2 overflow-hidden flex flex-col justify-between transition-all ${
                        unlocked
                          ? 'bg-gradient-to-b from-[#2B1B19] to-[#1A1314] border-[#8F4A39] shadow'
                          : 'bg-[#15151A] border-[#2E323D] opacity-80'
                      }`}
                    >
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() =>
                          inspectGeneric({
                            title: mat.name,
                            hanja: mat.hanja,
                            badge: '치소 신화 재료',
                            accentColor: mat.accentColor,
                            summary: mat.description,
                            details: [
                              `보유 수량: ${ownedQty}개`,
                              unlocked
                                ? `해금 완료 · 치소 일일 수급 +${dailyYield}/일`
                                : `해금 조건: 치소 총 Lv.${mat.requiredCitadelLevel} 필요`,
                            ],
                          })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            inspectGeneric({
                              title: mat.name,
                              hanja: mat.hanja,
                              badge: '치소 신화 재료',
                              accentColor: mat.accentColor,
                              summary: mat.description,
                              details: [
                                `보유 수량: ${ownedQty}개`,
                                unlocked
                                  ? `해금 완료 · 치소 일일 수급 +${dailyYield}/일`
                                  : `해금 조건: 치소 총 Lv.${mat.requiredCitadelLevel} 필요`,
                              ],
                            });
                          }
                        }}
                        className="px-3 py-1.5 bg-black/35 hover:bg-black/50 border-b border-white/10 flex items-center justify-between gap-1.5 cursor-pointer"
                      >
                        <span className="text-xs font-extrabold truncate" style={{ color: unlocked ? mat.accentColor : '#8A92A0' }}>
                          {mat.name} ({mat.hanja})
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-black/50 text-[10.5px] font-mono-num font-black text-[#FFF3D6] shrink-0">
                          보유 {ownedQty}
                        </span>
                      </div>

                      <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                        <div className="space-y-1">
                          <div className="text-[11px] font-mono-num tabular-nums text-[#E2C2AC]">
                            {unlocked
                              ? `해금 완료 · 치소 일일 수급 +${dailyYield}/일`
                              : `잠금 · 치소 총 Lv.${mat.requiredCitadelLevel} 필요 (현재 Lv.${citadelTotalLevel})`}
                          </div>
                          <p className="text-[11px] text-[#BFB6C2] leading-snug">{mat.description}</p>
                        </div>

                        {refineRecipe && (
                          <div className="pt-1.5 border-t border-white/10 space-y-2">
                            <div className="text-[10.5px] font-mono-num tabular-nums text-[#F2D5B8]">
                              정제: 은 {refineRecipe.goldCost}
                              {refineRecipe.woodCost ? ` · 목 ${refineRecipe.woodCost}` : ''}
                              {refineRecipe.ironCost ? ` · 철 ${refineRecipe.ironCost}` : ''}
                              {refineRecipe.stoneCost ? ` · 석 ${refineRecipe.stoneCost}` : ''}
                              {refineRecipe.refinementStonesCost ? ` · 제련석 ${refineRecipe.refinementStonesCost}` : ''}
                            </div>
                            <button
                              type="button"
                              disabled={!refineCheck.ok || !onCraftWorkshopRecipe}
                              onClick={() => {
                                if (!onCraftWorkshopRecipe) return;
                                setWorkshopFeedback(onCraftWorkshopRecipe(refineRecipe.id));
                              }}
                              className={`w-full py-1.5 px-3 rounded text-xs font-extrabold whitespace-nowrap transition-colors ${
                                refineCheck.ok && onCraftWorkshopRecipe
                                  ? 'bg-gradient-to-b from-[#9E5224] to-[#6E3412] hover:brightness-110 border border-[#F5B841] text-[#FFF3D6] cursor-pointer shadow'
                                  : 'bg-[#22252E] border border-[#323644] text-[#666E80] cursor-not-allowed'
                              }`}
                            >
                              {unlocked ? `${mat.name} 정제 (+1)` : `총 Lv.${mat.requiredCitadelLevel} 잠금`}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Shop-Style Mythic Equipment Forge Cards (All Categories) */}
              {(() => {
                const mythicRecipes = CITADEL_WORKSHOP_RECIPES.filter((r) => r.kind === 'EQUIPMENT');
                if (mythicRecipes.length === 0) return null;

                return (
                  <div
                    data-testid="workshop-mythic-forge-card"
                    className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-3 gap-3"
                  >
                    {mythicRecipes.map((mythicRecipe) => {
                      const mythicItem = mythicRecipe.outputItemTemplateId
                        ? ITEM_TEMPLATES[mythicRecipe.outputItemTemplateId]
                        : undefined;
                      if (!mythicItem) return null;
                      const mythicCheck = canCraftWorkshopRecipe(
                        {
                          buildings,
                          gold,
                          wood,
                          iron,
                          stone,
                          refinementStones,
                          citadelWorkshopMaterials,
                        },
                        mythicRecipe.id
                      );
                      const ownedCount = ownedTemplateCounts[mythicItem.id] ?? 0;
                      const treasureSkills = mythicItem.treasureSkills ?? [];
                      const statChips = Object.entries(mythicItem.baseStats)
                        .filter(([, v]) => typeof v === 'number' && v !== 0)
                        .slice(0, 4)
                        .map(
                          ([k, v]) =>
                            `${CRAFT_STAT_LABEL_KO[k] ?? k.toUpperCase()}+${v}${k === 'crit' ? '%' : ''}`
                        );
                      const hasSharedTrainingSkill = treasureSkills.some((sk) =>
                        Boolean(sk.linkedSkillId?.startsWith('tg_'))
                      );
                      const hasItemExclusiveSkill = treasureSkills.some(
                        (sk) => !sk.linkedSkillId?.startsWith('tg_')
                      );
                      const unlockedLevelOk = citadelTotalLevel >= mythicRecipe.requiredCitadelLevel;

                      return (
                        <div
                          key={mythicRecipe.id}
                          className="relative rounded-[8px] overflow-hidden border-2 flex flex-col justify-between transition-transform hover:-translate-y-0.5"
                          style={{
                            borderColor: CRAFT_MYTHIC_THEME.borderColor,
                            boxShadow: CRAFT_MYTHIC_THEME.glowShadow,
                            background: CRAFT_MYTHIC_THEME.cardTint,
                          }}
                        >
                          {/* Top Crimson Rarity Header + Hanging "신화" Corner Ribbon */}
                          <div
                            className="relative px-3 py-1.5 flex items-center justify-between gap-2 border-b"
                            style={{
                              background: CRAFT_MYTHIC_THEME.headerBg,
                              borderColor: CRAFT_MYTHIC_THEME.headerBorder,
                            }}
                          >
                            <span
                              className="px-1.5 py-0.5 rounded text-[10px] font-black border shrink-0 shadow-xs"
                              style={{
                                backgroundColor: CRAFT_MYTHIC_THEME.badgeBg,
                                color: CRAFT_MYTHIC_THEME.badgeText,
                                borderColor: CRAFT_MYTHIC_THEME.headerBorder,
                              }}
                            >
                              {CRAFT_RARITY_KO[mythicItem.rarity]} · 제작
                            </span>
                            <button
                              type="button"
                              onClick={() => setCraftDetailTemplate(mythicItem)}
                              className="text-[13px] @sm:text-sm font-extrabold text-[#FFF8E6] tracking-wide truncate pr-7 hover:underline cursor-pointer text-center flex-1"
                            >
                              {mythicItem.name}
                            </button>

                            <div
                              className="absolute top-0 right-1.5 px-1.5 pt-1 pb-1.5 text-[10px] leading-tight font-black text-[#FFF7E6] rounded-b-xs border-x border-b shadow-md flex flex-col items-center"
                              style={{
                                background: CRAFT_MYTHIC_THEME.ribbonBg,
                                borderColor: CRAFT_MYTHIC_THEME.headerBorder,
                              }}
                            >
                              <span>신</span>
                              <span>화</span>
                            </div>
                          </div>

                          {/* Card Body (Parchment Game Card Style matching ArmoryShopView) */}
                          <div className="px-3 pt-3.5 pb-2.5 gap-2 flex flex-col items-center text-center flex-1">
                            <button
                              type="button"
                              onClick={() => setCraftDetailTemplate(mythicItem)}
                              title={`${mythicItem.name} 상세 보기`}
                              className="relative group p-1 rounded-lg bg-[#27190E] border-2 shadow-[0_4px_12px_rgba(0,0,0,0.45)] cursor-pointer transition-transform hover:scale-[1.03] active:scale-95"
                              style={{ borderColor: CRAFT_MYTHIC_THEME.artFrameBorder }}
                            >
                              <ItemArt
                                src={mythicItem.imageUrl}
                                name={mythicItem.name}
                                rarity={mythicItem.rarity}
                                slot={mythicItem.slot}
                                weaponType={mythicItem.weaponType}
                                isFlag={mythicItem.slot === 'FLAG'}
                                size="lg"
                              />
                              <span className="absolute top-0.5 left-0.5 w-4 h-4 rounded-xs bg-[#A82A22] border border-[#F2C96B]/70 flex items-center justify-center shadow">
                                <User className="w-2.5 h-2.5 text-[#FFF2CE]" />
                              </span>
                              <span className="absolute bottom-0.5 right-1 px-1 rounded bg-black/75 text-[10px] font-mono-num font-black text-[#FFF2CC] leading-tight">
                                보유 {ownedCount}
                              </span>
                            </button>

                            {/* Core Stat Chips */}
                            <div className="flex flex-wrap items-center justify-center gap-1">
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-mono-num font-black border ${
                                  unlockedLevelOk
                                    ? 'bg-[#1D4E35] border-[#4CA97E] text-[#DCFFE9]'
                                    : 'bg-[#5A1D18] border-[#E06A5A] text-[#FFD8D2]'
                                }`}
                              >
                                치소 Lv.{mythicRecipe.requiredCitadelLevel}
                              </span>
                              {mythicItem.masterUiOnly && (
                                <span className="px-1.5 py-0.5 rounded bg-[#5C3D0E] border border-[#E5BC66] text-[10px] font-black text-[#FFF2CE]">
                                  명장 UI 전용 · {HERO_TEMPLATES[mythicItem.exclusiveHeroId ?? '']?.name ?? '명장'}
                                </span>
                              )}
                              {statChips.map((chip) => (
                                <span
                                  key={chip}
                                  className="px-1.5 py-0.5 rounded bg-[#D7C9AA] border border-[#B09D76] text-[10px] font-mono-num font-bold text-[#2D2114]"
                                >
                                  {chip}
                                </span>
                              ))}
                            </div>

                            {/* Skills Info */}
                            {treasureSkills.length > 0 && (
                              <div className="w-full space-y-1 pt-0.5">
                                <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-[#4A3B2B]">
                                  <span className="flex-1 h-px bg-[#C4B493]" />
                                  <span>스킬 정보 ({treasureSkills.length}종)</span>
                                  {hasItemExclusiveSkill && (
                                    <span className="px-1.5 py-[1px] rounded bg-[#5D1C14] text-[#FFE0B5] text-[9.5px] font-black">
                                      아이템 전용
                                    </span>
                                  )}
                                  {hasSharedTrainingSkill && (
                                    <span className="px-1.5 py-[1px] rounded bg-[#1E3A5F] text-[#DBEAFE] text-[9.5px] font-black">
                                      연무 호환
                                    </span>
                                  )}
                                  <span className="flex-1 h-px bg-[#C4B493]" />
                                </div>
                                <div className="w-full rounded bg-[#D6CAB0] border border-[#BEB091] px-2 py-1.5 flex flex-wrap items-center justify-center gap-1.5">
                                  {treasureSkills.map((sk) => {
                                    const isTgSkill = Boolean(sk.linkedSkillId?.startsWith('tg_'));
                                    return (
                                      <button
                                        key={sk.id}
                                        type="button"
                                        onClick={() =>
                                          setCraftSkillModalState({ template: mythicItem, skillId: sk.id })
                                        }
                                        className={`px-2 py-0.5 rounded text-[10.5px] font-extrabold shadow-xs hover:brightness-115 active:scale-95 cursor-pointer transition-all border ${
                                          isTgSkill
                                            ? 'text-[#EFF6FF] border-[#60A5FA]'
                                            : 'text-[#F5FFF7] border-[#4FA872]'
                                        }`}
                                        style={{
                                          background: isTgSkill
                                            ? 'linear-gradient(180deg, #1E4E8C 0%, #143561 100%)'
                                            : 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                                        }}
                                      >
                                        {sk.name}
                                        {isTgSkill ? ' · 연무' : ''}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            {/* Forging Material Cost Tray */}
                            <div className="w-full rounded bg-[#2A1914] border border-[#7E4335] px-2.5 py-2 text-left space-y-1">
                              <div className="flex items-center justify-between text-[10px] font-bold text-[#F5D689]">
                                <span>단조 재료 요구량</span>
                                <button
                                  type="button"
                                  onClick={() => setCraftDetailTemplate(mythicItem)}
                                  className="text-[#FFD6B8] hover:underline cursor-pointer"
                                >
                                  열전·상세 &gt;
                                </button>
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-mono-num tabular-nums">
                                <span
                                  className={`px-1.5 py-0.5 rounded ${
                                    gold >= mythicRecipe.goldCost
                                      ? 'bg-[#1D3B2B] text-[#98F0BF]'
                                      : 'bg-[#4B1A18] text-[#FFB8AE]'
                                  }`}
                                >
                                  은화 {gold.toLocaleString()}/{mythicRecipe.goldCost.toLocaleString()}
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded ${
                                    refinementStones >= (mythicRecipe.refinementStonesCost ?? 0)
                                      ? 'bg-[#1D3B2B] text-[#98F0BF]'
                                      : 'bg-[#4B1A18] text-[#FFB8AE]'
                                  }`}
                                >
                                  제련석 {refinementStones}/{mythicRecipe.refinementStonesCost ?? 0}
                                </span>
                                {CITADEL_WORKSHOP_MATERIALS.map((mat) => {
                                  const reqQty = mythicRecipe.requiredWorkshopMaterials?.[mat.id] ?? 0;
                                  if (!reqQty) return null;
                                  const ownedMat = citadelWorkshopMaterials[mat.id] ?? 0;
                                  return (
                                    <span
                                      key={mat.id}
                                      className={`px-1.5 py-0.5 rounded ${
                                        ownedMat >= reqQty
                                          ? 'bg-[#1D3B2B] text-[#98F0BF]'
                                          : 'bg-[#4B1A18] text-[#FFB8AE]'
                                      }`}
                                    >
                                      {mat.name} {ownedMat}/{reqQty}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* Imperial Forge Action Footer */}
                          <button
                            type="button"
                            data-testid={`forge-${mythicItem.id}`}
                            disabled={!mythicCheck.ok || !onCraftWorkshopRecipe}
                            onClick={() => {
                              if (!onCraftWorkshopRecipe) return;
                              setWorkshopFeedback(onCraftWorkshopRecipe(mythicRecipe.id));
                            }}
                            className={`w-full px-3 py-2.5 flex items-center justify-center gap-2 border-t text-xs font-extrabold whitespace-nowrap transition-all ${
                              mythicCheck.ok && onCraftWorkshopRecipe
                                ? 'bg-gradient-to-b from-[#C83525] to-[#7F1D1D] hover:brightness-110 border-[#FCA5A5] text-[#FFF6EA] cursor-pointer shadow-inner'
                                : 'bg-[#3C2E2B] border-[#66514C] text-[#BDB0AA] cursor-not-allowed'
                            }`}
                          >
                            <Hammer className="w-3.5 h-3.5" />
                            <span>
                              {citadelTotalLevel < mythicRecipe.requiredCitadelLevel
                                ? `치소 총 Lv.${mythicRecipe.requiredCitadelLevel} 필요`
                                : mythicCheck.ok
                                ? `${mythicItem.name} 단조하기`
                                : '단조 재료 부족'}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

          {/* 2. 성채 독점: 명장 전용 보물 공방 (명검 · 깃발 · 보무) */}
          {(craftSectionFilter === 'ALL' || craftSectionFilter === 'MASTER') && (
            <div
              data-testid="citadel-master-treasure-forge"
              className="rounded-xl bg-gradient-to-b from-[#251A13] to-[#17120E] border-2 border-[#D4A853]/70 p-4 space-y-3.5 shadow-lg"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#6E5436]/60">
                <div className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-[#F5D689]" />
                  <h2 className="text-sm font-extrabold text-[#FAF0DC]">
                    [치소 독점] 명장 보물 공방 · 명검 · 깃발 · 보무 단조
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num tabular-nums">
                  <span className="px-2 py-0.5 rounded bg-[#231B12] border border-[#7E6137] text-[#F5D689]">
                    공방 투자 Lv.{masterForgeEval.investmentLevel}/{MAX_CITADEL_MASTER_FORGE_INVESTMENT}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded border font-bold"
                    style={{
                      color: masterForgeEval.qualityColor,
                      borderColor: `${masterForgeEval.qualityColor}80`,
                      backgroundColor: '#14110D',
                    }}
                  >
                    현재 품질: {masterForgeEval.qualityLabel} (배율 ×{masterForgeEval.statMultiplier.toFixed(2)})
                  </span>
                  <span className="text-[#CBBBA0]">공방 지수 {masterForgeEval.forgeScore}</span>
                </div>
              </div>

              <div className="rounded-lg border border-[#4D3B26] bg-[#13100C] p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 text-xs min-w-0 flex-1">
                  <p className="text-[#E6DAC5] leading-relaxed">
                    명장 전용 3대 보물은 <strong>오직 치소 공방</strong>에서만 제작·연마·승화할 수 있습니다.
                    치소 시설 레벨(본진·철공소·서고·대장간)과 <strong>공방 투자</strong>가 높을수록 보물의 등급과 능력치가 상승합니다.
                  </p>
                  <div className="text-[11px] text-[#B8A58B] font-mono-num">
                    고난이도 전용 재료 수급처: <strong className="text-[#F5B041]">패업 정벌 5★ 이상 · 무한 비무탑 10층 이상 · 천하 거수(월드보스)</strong> 승리 또는 소탕
                  </div>
                </div>
                {masterForgeEval.investmentLevel < MAX_CITADEL_MASTER_FORGE_INVESTMENT && masterForgeEval.nextInvestCost ? (
                  <button
                    type="button"
                    data-testid="citadel-master-forge-invest-btn"
                    disabled={
                      !onInvestMasterForge ||
                      gold < masterForgeEval.nextInvestCost.gold ||
                      wood < masterForgeEval.nextInvestCost.wood ||
                      iron < masterForgeEval.nextInvestCost.iron ||
                      stone < masterForgeEval.nextInvestCost.stone
                    }
                    onClick={() => {
                      if (!onInvestMasterForge) return;
                      setMasterForgeFeedback(onInvestMasterForge());
                    }}
                    className={`shrink-0 px-3.5 py-2 rounded-lg border text-xs font-bold whitespace-nowrap transition-colors ${
                      gold >= masterForgeEval.nextInvestCost.gold &&
                      wood >= masterForgeEval.nextInvestCost.wood &&
                      iron >= masterForgeEval.nextInvestCost.iron &&
                      stone >= masterForgeEval.nextInvestCost.stone
                        ? 'border-[#D4A853] bg-gradient-to-b from-[#6B4E24] to-[#463114] hover:brightness-110 text-[#FFF4DA] cursor-pointer shadow'
                        : 'border-[#3E3225] bg-[#1A1510] text-[#7D6C58] cursor-not-allowed'
                    }`}
                  >
                    <div>공방 투자 +1 (Lv.{masterForgeEval.investmentLevel + 1})</div>
                    <div className="text-[10px] font-mono-num text-[#E8D5B0]">
                      은화 {masterForgeEval.nextInvestCost.gold.toLocaleString()} · 목 {masterForgeEval.nextInvestCost.wood} · 철 {masterForgeEval.nextInvestCost.iron} · 석 {masterForgeEval.nextInvestCost.stone}
                    </div>
                  </button>
                ) : (
                  <span className="shrink-0 px-3 py-1.5 rounded-lg border border-[#D4A853] bg-[#2D2214] text-xs font-bold text-[#F5D689]">
                    공방 투자 최대 (Lv.{MAX_CITADEL_MASTER_FORGE_INVESTMENT})
                  </span>
                )}
              </div>

              {masterForgeFeedback && (
                <div className="px-3 py-2 rounded-lg bg-[#241B12] border border-[#D4A853]/65 text-xs font-semibold text-[#FFE9B8]">
                  {masterForgeFeedback}
                </div>
              )}

              {/* 4 High-Difficulty Exclusive Materials */}
              <div className="grid grid-cols-2 @2xl:grid-cols-4 gap-2">
                {Object.values(MASTER_TREASURE_MATERIALS).map((mat) => {
                  const owned = masterTreasureMaterials[mat.id] ?? 0;
                  const matColor =
                    mat.rarity === 'MYTHIC'
                      ? '#F472B6'
                      : mat.rarity === 'LEGENDARY'
                      ? '#F5B041'
                      : mat.rarity === 'EPIC'
                      ? '#BA85E8'
                      : '#60A5FA';
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      data-testid={`master-mat-${mat.id}`}
                      onClick={() =>
                        inspectGeneric({
                          title: mat.name,
                          hanja: mat.hanja,
                          badge: '명장 전용 보물 재료',
                          accentColor: matColor,
                          summary: mat.description,
                          details: [`보유 수량: ${owned}개`, `등급: ${mat.rarity}`],
                          sourceText: mat.sourceDesc,
                        })
                      }
                      className="text-left rounded-lg border border-[#5D462C] hover:border-[#D4A853] bg-[#16110C] p-2.5 space-y-1 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-bold" style={{ color: matColor }}>
                          {mat.name} ({mat.hanja})
                        </span>
                        <span className="text-xs font-mono-num font-extrabold text-[#FAF0DC]">
                          보유 {owned}
                        </span>
                      </div>
                      <div className="text-[10.5px] text-[#B7A68F]">{mat.description}</div>
                      <div className="text-[10px] text-[#8F7F6B]">수급: {mat.sourceDesc}</div>
                    </button>
                  );
                })}
              </div>

              {/* 3 Master Treasure Craft Recipes (명검 / 깃발 / 보무) */}
              <div className="grid grid-cols-1 @xl:grid-cols-3 gap-3">
                {Object.values(MASTER_TREASURE_SLOT_DEFS).map((slotDef) => {
                  const previewInfo = MASTER_TREASURE_PREVIEWS.find((p) => p.id === slotDef.slotId);
                  const computed = computeMasterTreasureForgeStats(
                    slotDef.slotId,
                    buildings,
                    citadelMasterForgeInvestment
                  );
                  const previewStats = computed.stats;
                  const cost = getMasterTreasureCraftCost(
                    slotDef.slotId,
                    buildings,
                    citadelMasterForgeInvestment
                  );
                  const canAffordResources =
                    gold >= cost.gold && wood >= cost.wood && iron >= cost.iron && stone >= cost.stone;
                  const canAffordMats = (Object.entries(cost.materials) as [MasterTreasureMaterialId, number][]).every(
                    ([mid, qty]) => (masterTreasureMaterials[mid] ?? 0) >= qty
                  );
                  const canCraft = canAffordResources && canAffordMats && Boolean(onCraftMasterTreasure);
                  return (
                    <div
                      key={slotDef.slotId}
                      data-testid={`master-craft-card-${slotDef.slotId}`}
                      className="rounded-lg border-2 border-[#7E5D36] bg-gradient-to-b from-[#231A12] to-[#14100B] p-3 flex flex-col justify-between gap-2.5 shadow"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => inspectMasterTreasure(undefined, slotDef.slotId)}
                            className="text-sm font-extrabold text-[#F5E6C8] hover:text-[#FFF1CF] hover:underline cursor-pointer text-left"
                          >
                            {slotDef.name} <span className="text-[11px] font-normal text-[#B89F7D]">({slotDef.hanja})</span>
                          </button>
                          <span
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold border"
                            style={{
                              color: masterForgeEval.qualityColor,
                              borderColor: `${masterForgeEval.qualityColor}77`,
                              backgroundColor: '#1B150E',
                            }}
                          >
                            {masterForgeEval.qualityLabel}
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-[#F5D689]">{computed.name}</div>
                        <p className="text-[11px] text-[#C8B8A0] leading-relaxed">
                          {previewInfo?.description ?? slotDef.roleSummary}
                        </p>
                        <div className="p-2 rounded bg-[#1B150E] border border-[#3E3022] text-[10.5px] font-mono-num text-[#7CE4AF] space-y-0.5">
                          <div>
                            공 +{previewStats.atk} · 책 +{previewStats.mag} · 방 +{previewStats.def} · 병력 +{previewStats.hp}
                          </div>
                          <div>
                            치명 +{previewStats.crit}% · 관통 +{previewStats.defPiercePct}% · 경감 +{previewStats.dmgTakenReductionPct}% · 개전SP +{previewStats.startSp} · 명장 비전 +{previewStats.specialSkillPct}%
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-[10.5px] font-mono-num">
                          <span className={gold >= cost.gold ? 'text-[#F5D689]' : 'text-[#E06A5A]'}>
                            은화 {cost.gold.toLocaleString()}
                          </span>
                          <span className={wood >= cost.wood && iron >= cost.iron && stone >= cost.stone ? 'text-[#CBBBA0]' : 'text-[#E06A5A]'}>
                            · 목 {cost.wood} / 철 {cost.iron} / 석 {cost.stone}
                          </span>
                          {(Object.entries(cost.materials) as [MasterTreasureMaterialId, number][]).map(([mid, qty]) => {
                            const mDef = MASTER_TREASURE_MATERIALS[mid];
                            const have = masterTreasureMaterials[mid] ?? 0;
                            return (
                              <span
                                key={mid}
                                className={have >= qty ? 'text-[#8FE0B5]' : 'text-[#E06A5A]'}
                              >
                                · {mDef?.name ?? mid} {have}/{qty}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="button"
                        data-testid={`master-craft-btn-${slotDef.slotId}`}
                        disabled={!canCraft}
                        onClick={() => {
                          if (!onCraftMasterTreasure) return;
                          setMasterForgeFeedback(onCraftMasterTreasure(slotDef.slotId));
                        }}
                        className={`w-full py-2 px-3 rounded border text-xs font-bold transition-colors ${
                          canCraft
                            ? 'border-[#D4A853] bg-gradient-to-b from-[#7E5D30] to-[#563D1C] hover:brightness-110 text-[#FFF5DC] cursor-pointer shadow'
                            : 'border-[#3E3024] bg-[#1C1610] text-[#6E5C4A] cursor-not-allowed'
                        }`}
                      >
                        {slotDef.name} 제작하기
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Crafted Master Treasures Inventory & Enhance/Sublimate/Equip */}
              <div className="pt-2 border-t border-[#3E3022] space-y-2">
                <div className="flex items-center justify-between text-xs flex-wrap gap-1">
                  <span className="font-bold text-[#F5D689]">
                    보유 명장 보물 ({masterTreasures.length}점) · 명장 장착 {Object.values(equippedMasterTreasures).filter(Boolean).length}/3
                  </span>
                  <span className="text-[11px] text-[#A8967E]">
                    공방 지수 상승 시 [치소 승화]로 기존 보물 기본 성능을 현재 치소 수준으로 끌어올릴 수 있습니다.
                  </span>
                </div>
                {masterTreasures.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-[#463626] bg-[#130F0B] p-3 text-center text-xs text-[#9E8B74]">
                    아직 제작한 명장 보물이 없습니다. 고난이도 전장에서 재료를 수집해 명검 · 깃발 · 보무를 제작하세요.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 @xl:grid-cols-2 gap-2.5">
                    {masterTreasures.map((item) => {
                      const effStats = getMasterTreasureEffectiveStats(item);
                      const sublimate = getMasterTreasureSublimateInfo(item, buildings, citadelMasterForgeInvestment);
                      const enhCost = getMasterTreasureEnhanceCost(item);
                      const isEquipped = equippedMasterTreasures[item.slotId] === item.instanceId;
                      const qualityColor =
                        item.qualityTier === 5
                          ? '#F472B6'
                          : item.qualityTier === 4
                          ? '#F5B041'
                          : item.qualityTier === 3
                          ? '#A78BFA'
                          : item.qualityTier === 2
                          ? '#60A5FA'
                          : '#5ED098';
                      const canEnhance =
                        Boolean(enhCost) &&
                        Boolean(onEnhanceMasterTreasure) &&
                        gold >= (enhCost?.gold ?? 0) &&
                        refinementStones >= (enhCost?.stones ?? 0) &&
                        iron >= (enhCost?.iron ?? 0) &&
                        (Object.entries(enhCost?.materials ?? {}) as [MasterTreasureMaterialId, number][]).every(
                          ([mid, qty]) => (masterTreasureMaterials[mid] ?? 0) >= qty
                        );
                      const canSublimate =
                        sublimate.canSublimate &&
                        Boolean(onSublimateMasterTreasure) &&
                        gold >= sublimate.cost.gold &&
                        (Object.entries(sublimate.cost.materials) as [MasterTreasureMaterialId, number][]).every(
                          ([mid, qty]) => (masterTreasureMaterials[mid] ?? 0) >= qty
                        );
                      const enhMatLabel = enhCost
                        ? (Object.entries(enhCost.materials) as [MasterTreasureMaterialId, number][])
                            .map(([mid, qty]) => `${MASTER_TREASURE_MATERIALS[mid]?.name ?? mid} ${qty}`)
                            .join(' · ')
                        : '';
                      const subMatLabel = (Object.entries(sublimate.cost.materials) as [MasterTreasureMaterialId, number][])
                        .map(([mid, qty]) => `${MASTER_TREASURE_MATERIALS[mid]?.name ?? mid} ${qty}`)
                        .join(' · ');
                      return (
                        <div
                          key={item.instanceId}
                          data-testid={`master-treasure-item-${item.instanceId}`}
                          className={`rounded-lg border p-3 space-y-2 ${
                            isEquipped
                              ? 'border-[#D4A853] bg-[#211A10]'
                              : 'border-[#453526] bg-[#13100B]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="px-1.5 py-0.5 rounded text-[10px] font-bold border shrink-0"
                                style={{
                                  color: qualityColor,
                                  borderColor: `${qualityColor}80`,
                                  backgroundColor: '#1B150E',
                                }}
                              >
                                {item.qualityLabel}
                              </span>
                              <button
                                type="button"
                                onClick={() => inspectMasterTreasure(item, item.slotId)}
                                className="text-xs font-extrabold text-[#F5E6C8] hover:text-[#FFF1CF] hover:underline truncate cursor-pointer text-left"
                              >
                                {item.name} {item.enhancementLevel > 0 ? `+${item.enhancementLevel}` : ''}
                              </button>
                            </div>
                            {isEquipped && (
                              <span className="px-1.5 py-0.5 rounded bg-[#193322] border border-[#4EA770] text-[10px] font-bold text-[#88F0B4]">
                                명장 장착 중
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono-num text-[#9ADCB6]">
                            공 +{effStats.atk} · 책 +{effStats.mag} · 방 +{effStats.def} · 병력 +{effStats.hp} · 치명 +{effStats.crit}% · 관통 +{effStats.defPiercePct}% · 경감 +{effStats.dmgTakenReductionPct}% · 개전SP +{effStats.startSp} · 명장 비전 +{effStats.specialSkillPct}%
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {onEquipMasterTreasure && (
                              <button
                                type="button"
                                onClick={() =>
                                  setMasterForgeFeedback(
                                    onEquipMasterTreasure(item.slotId, isEquipped ? undefined : item.instanceId)
                                  )
                                }
                                className={`px-2.5 py-1 rounded border text-[11px] font-bold cursor-pointer ${
                                  isEquipped
                                    ? 'border-[#8D4B46] bg-[#361C1B] text-[#F5ACA3]'
                                    : 'border-[#58916C] bg-[#173021] text-[#9CF2C1]'
                                }`}
                              >
                                {isEquipped ? '장착 해제' : '명장 장착'}
                              </button>
                            )}
                            {enhCost ? (
                              <button
                                type="button"
                                disabled={!canEnhance}
                                onClick={() => {
                                  if (!onEnhanceMasterTreasure) return;
                                  setMasterForgeFeedback(onEnhanceMasterTreasure(item.instanceId));
                                }}
                                className={`px-2.5 py-1 rounded border text-[11px] font-bold ${
                                  canEnhance
                                    ? 'border-[#D4A853] bg-[#302312] text-[#F5D689] cursor-pointer hover:brightness-110'
                                    : 'border-[#3A2F24] bg-[#18130E] text-[#6F6050] cursor-not-allowed'
                                }`}
                                title={`은화 ${enhCost.gold} · 제련석 ${enhCost.stones} · 철 ${enhCost.iron} · ${enhMatLabel}`}
                              >
                                연마 +1 (은화 {enhCost.gold.toLocaleString()} · 제련석 {enhCost.stones} · 철 {enhCost.iron} · {enhMatLabel})
                              </button>
                            ) : (
                              <span className="px-2 py-1 rounded border border-[#5D4927] bg-[#211A10] text-[10.5px] font-bold text-[#F5D689]">
                                +{MAX_MASTER_TREASURE_ENHANCE} 최대 연마
                              </span>
                            )}
                            {sublimate.canSublimate && (
                              <button
                                type="button"
                                disabled={!canSublimate}
                                onClick={() => {
                                  if (!onSublimateMasterTreasure) return;
                                  setMasterForgeFeedback(onSublimateMasterTreasure(item.instanceId));
                                }}
                                className={`px-2.5 py-1 rounded border text-[11px] font-bold ${
                                  canSublimate
                                    ? 'border-[#BA85E8] bg-[#2A1C3A] text-[#E6C7FF] cursor-pointer hover:brightness-110'
                                    : 'border-[#3D2E4D] bg-[#191420] text-[#7D6E8F] cursor-not-allowed'
                                }`}
                              >
                                치소 승화 (은화 {sublimate.cost.gold.toLocaleString()} · {subMatLabel})
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. 천공병기감 · 성혼보주 · 군수 · 서고 */}
          {(craftSectionFilter === 'ALL' || craftSectionFilter === 'FORGE') && (
            <>
              {/* 천공병기감: 진형 연계 무기 강도 체계 */}
              {(() => {
                const activeFormationWeaponBonuses = getArmyFormationWeaponBonuses(
                  formationWeaponLevels,
                  formationId,
                  formationWeaponGeuksal
                );
                const activeFormationName = formationId ? FORMATIONS[formationId]?.name : undefined;
                return (
                  <div
                    data-testid="citadel-formation-weapons"
                    className="rounded-xl bg-[#141923] border-2 border-[#4F94D4]/70 p-4 space-y-3.5 shadow-lg"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Hammer className="w-4 h-4 text-[#8AC4FF]" />
                        <h2 className="text-sm font-bold text-[#EAF2FF]">
                          천공병기감(天工兵器監) · 진형 연계 무기 강도 강화 (8대 병기)
                        </h2>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num">
                        <span className="px-2 py-0.5 rounded bg-[#1B2536] border border-[#4F94D4]/60 text-[#93C5FD]">
                          총 병기 강도 Lv.{activeFormationWeaponBonuses.totalWeaponStrengthScore}
                        </span>
                        {activeFormationWeaponBonuses.geuksalCount > 0 && (
                          <span className="px-2 py-0.5 rounded bg-[#361A16] border border-[#E86D52]/70 text-[#FFA896]">
                            극살류 {activeFormationWeaponBonuses.geuksalCount}/8종 적용
                          </span>
                        )}
                        {activeFormationName && (
                          <span className="px-2 py-0.5 rounded bg-[#1A2A22] border border-[#5ED098]/60 text-[#86EFAC]">
                            현재 진형 [{activeFormationName}] 공명: {activeFormationWeaponBonuses.activeSynergyWeapons.length > 0 ? `${activeFormationWeaponBonuses.activeSynergyWeapons.join('·')} (+50%)` : '기본 적용'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="rounded-lg bg-[#0F141C] border border-[#2D394D] p-2.5 text-[11px] font-mono-num text-[#7CE4AF] flex flex-wrap gap-x-3 gap-y-1">
                      <span>전군 합산 효과:</span>
                      <span>공격 +{activeFormationWeaponBonuses.atkPct}%</span>
                      <span>책략 +{activeFormationWeaponBonuses.magPct}%</span>
                      <span>방어 +{activeFormationWeaponBonuses.defPct}%</span>
                      <span>병력 +{activeFormationWeaponBonuses.hpPct}%</span>
                      <span>치명 +{activeFormationWeaponBonuses.critBonus}%</span>
                      <span>방관 +{activeFormationWeaponBonuses.armorPiercePct}%</span>
                      <span>피해경감 +{activeFormationWeaponBonuses.dmgReductionPct}%</span>
                      {activeFormationWeaponBonuses.speedBonus > 0 && <span>속도 +{activeFormationWeaponBonuses.speedBonus}</span>}
                    </div>

                    {/* 현철 야철광 · 화강 석공소 무기 재료 정련소 (5종) */}
                    <div className="rounded-lg bg-[#10141B] border border-[#2C3545] p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#F5D689]">
                          현철 야철광 · 화강 석공소 무기 재료 정련소
                        </span>
                        <span className="text-[11px] text-[#9EA4B0]">
                          광산/석공소 Lv.4 이상 시 1회 정련당 2개 산출
                        </span>
                      </div>
                      <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-5 gap-2">
                        {WEAPON_CRAFT_MATERIAL_IDS.map((mid) => {
                          const mDef = WEAPON_CRAFT_MATERIALS[mid];
                          const owned = weaponCraftMaterials[mid] ?? 0;
                          const srcLv = buildings[mDef.sourceBuilding] ?? 0;
                          const canCraftMat =
                            Boolean(onCraftWeaponMaterial) &&
                            gold >= (mDef.craftCost.gold ?? 0) &&
                            wood >= (mDef.craftCost.wood ?? 0) &&
                            iron >= (mDef.craftCost.iron ?? 0) &&
                            stone >= (mDef.craftCost.stone ?? 0);
                          return (
                            <div
                              key={mid}
                              className="p-2.5 rounded-lg bg-[#171C26] border border-[#2E384A] flex flex-col justify-between gap-2"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center justify-between gap-1 text-xs">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      inspectGeneric({
                                        title: mDef.name,
                                        badge: '병기 정련 재료',
                                        accentColor: mDef.accentColor,
                                        summary: mDef.description,
                                        details: [`보유 수량: ${owned}개`],
                                      })
                                    }
                                    className="font-bold truncate hover:underline cursor-pointer text-left"
                                    style={{ color: mDef.accentColor }}
                                  >
                                    {mDef.name}
                                  </button>
                                  <span className="font-mono-num font-bold text-white shrink-0">보유 {owned}</span>
                                </div>
                                <p className="text-[10px] text-[#9EA4B0] leading-snug">{mDef.description}</p>
                                <div className="text-[10px] font-mono-num text-[#DFCAA2]">
                                  은 {mDef.craftCost.gold ?? 0}
                                  {mDef.craftCost.iron ? ` 철 ${mDef.craftCost.iron}` : ''}
                                  {mDef.craftCost.stone ? ` 석 ${mDef.craftCost.stone}` : ''}
                                  {mDef.craftCost.wood ? ` 목 ${mDef.craftCost.wood}` : ''}
                                </div>
                              </div>
                              {onCraftWeaponMaterial && (
                                <button
                                  type="button"
                                  disabled={!canCraftMat}
                                  onClick={() => setWorkshopFeedback(onCraftWeaponMaterial(mid, 1))}
                                  className={`w-full py-1.5 rounded text-[11px] font-bold ${
                                    canCraftMat
                                      ? 'bg-[#2C456B] hover:bg-[#385785] text-white cursor-pointer'
                                      : 'bg-[#20242E] text-[#6B7280] cursor-not-allowed'
                                  }`}
                                >
                                  정련 (+{srcLv >= 4 ? 2 : 1})
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 8대 진형 무기 강도 강화 그리드 */}
                    <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-2.5">
                      {FORMATION_WEAPON_DEFS.map((wDef) => {
                        const lv = formationWeaponLevels[wDef.id] ?? 0;
                        const isMax = lv >= wDef.maxLevel;
                        const cost = getFormationWeaponUpgradeCost(wDef.id, lv);
                        const pMat = WEAPON_CRAFT_MATERIALS[cost.primaryMatId];
                        const sMat = WEAPON_CRAFT_MATERIALS[cost.secondaryMatId];
                        const haveP = weaponCraftMaterials[cost.primaryMatId] ?? 0;
                        const haveS = weaponCraftMaterials[cost.secondaryMatId] ?? 0;
                        const isResonating = Boolean(formationId && wDef.matchedFormations.includes(formationId));
                        const canUpgrade =
                          !isMax &&
                          Boolean(onUpgradeFormationWeapon) &&
                          (buildings.imperial_forge ?? 0) >= 1 &&
                          gold >= cost.gold &&
                          haveP >= cost.primaryQty &&
                          haveS >= cost.secondaryQty;
                        return (
                          <div
                            key={wDef.id}
                            className={`p-3 rounded-lg border flex flex-col justify-between gap-2 ${
                              isResonating
                                ? 'bg-[#18222C] border-[#5ED098]'
                                : 'bg-[#10141C] border-[#2C3648]'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-1">
                                <button
                                  type="button"
                                  onClick={() => inspectFormationWeapon(wDef.id)}
                                  className="text-xs font-bold truncate hover:underline cursor-pointer text-left"
                                  style={{ color: wDef.accentColor }}
                                >
                                  {wDef.name}
                                </button>
                                <span className="text-xs font-mono-num font-bold text-[#F5D689] shrink-0">
                                  Lv.{lv}/{wDef.maxLevel}
                                </span>
                              </div>
                              <div className="text-[10px] text-[#93C5FD] flex items-center justify-between gap-1">
                                <span>{wDef.categoryLabel}</span>
                                {isResonating && <span className="text-[#86EFAC] font-bold">진형 공명 ×1.5</span>}
                              </div>
                              <p className="text-[10.5px] text-[#AEB5C2] leading-snug">{wDef.description}</p>
                              <div className="text-[10px] font-mono-num text-[#DFCAA2]">
                                연계 진형: {wDef.matchedFormations.map((fid) => FORMATIONS[fid]?.name ?? fid).join('·')}
                              </div>
                            </div>
                            {isMax ? (
                              <div className="py-1.5 text-center rounded bg-[#1B2219] border border-[#5ED098]/50 text-[11px] font-bold text-[#86EFAC]">
                                최고 강도 (Lv.{wDef.maxLevel}) 도달
                              </div>
                            ) : (
                              <div className="space-y-1.5">
                                <div className="text-[10px] font-mono-num space-y-0.5">
                                  <div className={gold >= cost.gold ? 'text-[#F5D689]' : 'text-[#E06A5A]'}>
                                    은화 {cost.gold}
                                  </div>
                                  <div className={haveP >= cost.primaryQty ? 'text-[#93C5FD]' : 'text-[#E06A5A]'}>
                                    {pMat?.name} {haveP}/{cost.primaryQty}
                                  </div>
                                  <div className={haveS >= cost.secondaryQty ? 'text-[#6EE7B7]' : 'text-[#E06A5A]'}>
                                    {sMat?.name} {haveS}/{cost.secondaryQty}
                                  </div>
                                </div>
                                {onUpgradeFormationWeapon && (
                                  <button
                                    type="button"
                                    disabled={!canUpgrade}
                                    onClick={() => setWorkshopFeedback(onUpgradeFormationWeapon(wDef.id))}
                                    className={`w-full py-1.5 rounded text-xs font-bold ${
                                      canUpgrade
                                        ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#14110B] cursor-pointer'
                                        : 'bg-[#20242E] text-[#6B7280] cursor-not-allowed'
                                    }`}
                                  >
                                    {(buildings.imperial_forge ?? 0) <= 0 ? '천공병기감 Lv.1 필요' : `병기 강도 +1 (Lv.${lv + 1})`}
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* 성혼보주 연성단: 구슬 형태의 장수 능력치 영구 강화 보주 생산 */}
              <div
                data-testid="citadel-orb-forge"
                className="rounded-xl bg-gradient-to-br from-[#191A24] via-[#171923] to-[#13151C] border-2 border-[#7C3AED]/70 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#D8B4FE]" />
                    <h2 className="text-sm font-bold text-[#F3E8FF]">
                      성혼보주 연성단 · 보주 생산 (능력치 강화 구슬)
                    </h2>
                  </div>
                  <span className="text-xs font-mono-num tabular-nums text-[#C4B5FD]">
                    치소 총 Lv.{citadelTotalLevel} 보정 적용 · 보유 총{' '}
                    <strong className="text-[#FDE047]">
                      {ORB_GRADES.reduce((acc, g) => acc + normalizedOrbBag[g], 0)}개
                    </strong>
                  </span>
                </div>

                <p className="text-xs text-[#C7C2DC] leading-relaxed">
                  성혼보주는 장수 육성 화면에서 사용해 원하는 핵심 능력치(무력·지력·통솔·민첩)를 영구 상승시키는 영롱한 구슬입니다. 치소 시설 총 레벨이 높을수록 상급·전설·신화 보주 연성 확률이 상승합니다.
                </p>

                <div className="grid grid-cols-2 @md:grid-cols-5 gap-2">
                  {ORB_GRADES.map((grade) => {
                    const def = ORB_DEFS[grade];
                    const ratePct = orbDropTable[grade].pct;
                    const qty = normalizedOrbBag[grade];
                    return (
                      <div
                        key={grade}
                        className="p-2.5 rounded-lg bg-[#12141B] border border-[#3B3558] flex items-center gap-2.5"
                      >
                        <OrbArt grade={grade} size="xs" onClick={() => inspectOrb(grade)} />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-[#F3EFE8] truncate">{def.name}</div>
                          <div className="text-[10.5px] font-mono-num text-[#9EE493]">
                            능력치 +{def.statGain} · {ratePct}%
                          </div>
                          <div className="text-[10px] font-mono-num text-[#CBD5E1]">보유 {qty}개</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="text-[11px] font-mono-num tabular-nums text-[#C6CBD4]">
                    1회 연성 비용: 은화 {ORB_CITADEL_CRAFT_COST.gold} · 목재 {ORB_CITADEL_CRAFT_COST.wood} · 철광{' '}
                    {ORB_CITADEL_CRAFT_COST.iron} · 석재 {ORB_CITADEL_CRAFT_COST.stone}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {([1, 5] as const).map((cnt) => {
                      const needGold = ORB_CITADEL_CRAFT_COST.gold * cnt;
                      const needWood = ORB_CITADEL_CRAFT_COST.wood * cnt;
                      const needIron = ORB_CITADEL_CRAFT_COST.iron * cnt;
                      const needStone = ORB_CITADEL_CRAFT_COST.stone * cnt;
                      const canCraft =
                        Boolean(onProduceOrbs) &&
                        gold >= needGold &&
                        wood >= needWood &&
                        iron >= needIron &&
                        stone >= needStone;
                      return (
                        <button
                          key={cnt}
                          type="button"
                          data-testid={`citadel-produce-orb-${cnt}`}
                          disabled={!canCraft}
                          onClick={() => {
                            if (!onProduceOrbs) return;
                            const res = onProduceOrbs(cnt);
                            if (res.ok) {
                              const label = res.rolledGrades
                                .map((g) => `${ORB_DEFS[g].name}(+${ORB_DEFS[g].statGain})`)
                                .join(', ');
                              setOrbCraftResult({
                                grades: res.rolledGrades,
                                message: `성혼보주 ${cnt}개 연성 완료: ${label}`,
                              });
                            } else {
                              setOrbCraftResult({
                                grades: [],
                                message: res.reason ?? '자원이 부족합니다.',
                              });
                            }
                          }}
                          className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                            canCraft
                              ? cnt === 5
                                ? 'bg-gradient-to-b from-[#7C3AED] to-[#5B21B6] hover:brightness-110 border border-[#C4B5FD]/70 text-[#FAF5FF] cursor-pointer shadow'
                                : 'bg-[#2C2447] hover:bg-[#3B3060] border border-[#9F7AEA]/65 text-[#F3E8FF] cursor-pointer'
                              : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                          }`}
                        >
                          {cnt === 1 ? '보주 1개 연성' : `보주 5개 일괄 연성 (${needGold}은)`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {orbCraftResult && (
                  <div
                    data-testid="citadel-orb-result"
                    className="p-2.5 rounded-lg bg-[#141122] border border-[#8B5CF6]/60 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#E9D5FF]">
                      <span>{orbCraftResult.message}</span>
                      <button
                        type="button"
                        onClick={() => setOrbCraftResult(null)}
                        className="text-[11px] text-[#A5B4FC] hover:text-white cursor-pointer"
                      >
                        닫기
                      </button>
                    </div>
                    {orbCraftResult.grades.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        {orbCraftResult.grades.map((g, idx) => (
                          <div
                            key={`${g}_${idx}`}
                            className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[#1E1A30] border border-[#4C3D75]"
                          >
                            <OrbArt grade={g} size="xs" onClick={() => inspectOrb(g)} />
                            <span className="text-[11px] font-bold text-[#F5F3FF]">
                              {ORB_DEFS[g].name} (+{ORB_DEFS[g].statGain})
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 군기공방: 상점형 물자 제작 카드 */}
              <div className="rounded-xl bg-gradient-to-b from-[#231B14] to-[#17120E] border-2 border-[#A6834B]/65 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#6E5436]/55">
                  <div className="flex items-center gap-2">
                    <Hammer className="w-4 h-4 text-[#F5D689]" />
                    <h2 className="text-sm font-extrabold text-[#FFEBC4]">군기공방 · 군수 물자 및 명장 재화 제작</h2>
                  </div>
                  <span className="text-xs font-mono-num tabular-nums text-[#E2C79A]">
                    명장비결 <strong className="text-[#7CB7F2]">{masterBooks.toLocaleString()}</strong> · 동일 진영(군){' '}
                    <strong className="text-[#FF7A59]">{warlordFactionTokens}</strong> · 공훈인장{' '}
                    <strong className="text-[#F5B041]">{promotionSeals}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 @sm:grid-cols-2 @3xl:grid-cols-3 gap-3">
                  {(
                    [
                      {
                        key: 'CRAFT_MASTER_BOOKS' as const,
                        title: '명장비결 편찬',
                        tag: '전설',
                        accent: '#F59E0B',
                        headerBg: 'linear-gradient(180deg, #B97316 0%, #7C4B0A 100%)',
                        img: SUPPLY_ART.book,
                        badge: `보유 ${masterBooks.toLocaleString()}`,
                        desc: '공손찬 명장 스킬 [삭풍열진] 강화에 필요한 명장비결을 대량 필사합니다.',
                        costText: '은화 160 · 목재 20 · 석재 20',
                        btnLabel: '명장비결 +320 편찬',
                        canCraft: gold >= 160 && wood >= 20 && stone >= 20,
                      },
                      {
                        key: 'CRAFT_WARLORD_TOKEN' as const,
                        title: '동일 진영(군) 주조',
                        tag: '영웅',
                        accent: '#A855F7',
                        headerBg: 'linear-gradient(180deg, #742EB0 0%, #4C1B78 100%)',
                        img: SUPPLY_ART.jadeSeal,
                        badge: `보유 ${warlordFactionTokens}`,
                        desc: '공손찬 명장 등급 승급(동 2성·금 1성·적 2성)에 소모되는 군웅 진영 승급 인장입니다.',
                        costText: '은화 300 · 공훈 인장 4',
                        btnLabel: '동일 진영(군) +1 제작',
                        canCraft: gold >= 300 && promotionSeals >= 4,
                      },
                      {
                        key: 'CRAFT_STONE' as const,
                        title: '수련 제련석 제련',
                        tag: '희귀',
                        accent: '#3B82F6',
                        headerBg: 'linear-gradient(180deg, #255AA3 0%, #173B6E 100%)',
                        img: SUPPLY_ART.supply,
                        badge: `보유 ${refinementStones}`,
                        desc: '무기·전술 스킬·오행 단련에 쓰이는 제련석을 제련합니다.',
                        costText: '철광 25 · 석재 20',
                        btnLabel: '제련석 +2 제작',
                        canCraft: iron >= 25 && stone >= 20,
                      },
                      {
                        key: 'CRAFT_MANUAL' as const,
                        title: '병종 교본 편찬',
                        tag: '희귀',
                        accent: '#3B82F6',
                        headerBg: 'linear-gradient(180deg, #255AA3 0%, #173B6E 100%)',
                        img: SUPPLY_ART.scroll,
                        badge: `보유 ${classManuals}`,
                        desc: '장수의 병종 전직 및 상위 병종 해금에 필요합니다.',
                        costText: '목재 35 · 은화 80',
                        btnLabel: '병종 교본 +1 편찬',
                        canCraft: wood >= 35 && gold >= 80,
                      },
                      {
                        key: 'CRAFT_SEALS' as const,
                        title: '공훈 인장 주조',
                        tag: '영웅',
                        accent: '#A855F7',
                        headerBg: 'linear-gradient(180deg, #742EB0 0%, #4C1B78 100%)',
                        img: SUPPLY_ART.jadeSeal,
                        badge: `보유 ${promotionSeals}`,
                        desc: '장수 등급 승급(D→S등급)과 진영 인장 제작에 쓰입니다.',
                        costText: '철광 30 · 석재 30 · 은화 140',
                        btnLabel: '공훈 인장 +2 주조',
                        canCraft: iron >= 30 && stone >= 30 && gold >= 140,
                      },
                      {
                        key: 'SELL_BUNDLE' as const,
                        title: '군수 물자 매각',
                        tag: '일반',
                        accent: '#8D96A5',
                        headerBg: 'linear-gradient(180deg, #565F6D 0%, #3C424D 100%)',
                        img: SUPPLY_ART.supply,
                        badge: '+180 은화',
                        desc: '여유 목재·철광·석재를 군자금으로 환전합니다.',
                        costText: '목재 20 · 철광 15 · 석재 15',
                        btnLabel: '은화 +180 환전',
                        canCraft: wood >= 20 && iron >= 15 && stone >= 15,
                      },
                    ] as const
                  ).map((card) => (
                    <div
                      key={card.key}
                      className="rounded-lg overflow-hidden border-2 flex flex-col justify-between bg-gradient-to-b from-[#EDE6D6] to-[#DDD2BC] text-[#24180B] shadow"
                      style={{ borderColor: card.accent }}
                    >
                      <div
                        className="px-3 py-1.5 flex items-center justify-between gap-2 text-[#FFF7E2]"
                        style={{ background: card.headerBg }}
                      >
                        <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-black/35 border border-white/25">
                          {card.tag}
                        </span>
                        <span className="text-xs font-extrabold truncate flex-1 text-center">{card.title}</span>
                        <span className="text-[10px] font-mono-num font-bold shrink-0">{card.badge}</span>
                      </div>

                      <div className="p-3 flex items-center gap-2.5 flex-1">
                        <button
                          type="button"
                          onClick={() =>
                            inspectGeneric({
                              title: card.title,
                              badge: card.tag,
                              imageUrl: card.img,
                              accentColor: card.accent,
                              summary: card.desc,
                              details: [`제작 비용: ${card.costText}`, `보상: ${card.badge}`],
                            })
                          }
                          title={`${card.title} 상세 정보`}
                          className="w-12 h-12 rounded-lg border-2 border-[#7E5A2F] hover:border-[#D4A853] bg-[#24160D] overflow-hidden shrink-0 cursor-pointer transition-transform hover:scale-105"
                        >
                          <SmartImg src={card.img} alt={card.title} className="w-full h-full object-cover" />
                        </button>
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-[11px] text-[#3F2E1E] leading-snug">{card.desc}</p>
                          <div className="text-[10.5px] font-mono-num font-bold text-[#6E441A]">{card.costText}</div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!card.canCraft}
                        onClick={() => onExchangeMaterial(card.key)}
                        className={`w-full py-2 px-3 border-t text-xs font-extrabold whitespace-nowrap transition-colors ${
                          card.canCraft
                            ? 'bg-gradient-to-b from-[#9E2B20] to-[#6E1A12] hover:brightness-110 border-[#E7BC66] text-[#FFF3D4] cursor-pointer'
                            : 'bg-[#B7AE9D] border-[#8F8573] text-[#5C5346] cursor-not-allowed'
                        }`}
                      >
                        {card.btnLabel}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 서고 · 속성 병서 편찬 및 상위 합성 */}
              <div className="rounded-xl bg-[#1C2026] border-2 border-[#7E589F]/65 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ScrollText className="w-4 h-4 text-[#BA85E8]" />
                    <h2 className="text-sm font-bold text-[#F3EFE8]">서고 · 속성 병서 편찬 및 상위 합성</h2>
                  </div>
                  <span className="text-xs font-mono-num tabular-nums text-[#9EA4B0]">
                    하급 {droppedMilitaryBooks.LOW ?? 0} · 중급 {droppedMilitaryBooks.MID ?? 0} · 상급{' '}
                    {droppedMilitaryBooks.HIGH ?? 0} · 전설 {droppedMilitaryBooks.LEGEND ?? 0}
                  </span>
                </div>

                <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-2.5">
                  <div className="p-3 rounded-lg bg-[#16191E] border border-[#3B4252] flex flex-col justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-[#9BD9A6]">하급 병서 (+1권)</div>
                      <div className="text-[11px] font-mono-num text-[#9EA4B0] mt-1">목재 40 · 은화 120</div>
                    </div>
                    <button
                      type="button"
                      disabled={wood < 40 || gold < 120}
                      onClick={() => onExchangeMaterial('CRAFT_BOOK_LOW')}
                      className={`py-1.5 px-3 rounded text-xs font-semibold whitespace-nowrap ${
                        wood >= 40 && gold >= 120
                          ? 'bg-[#2D384B] hover:bg-[#3A4860] text-[#EAE6DF] cursor-pointer'
                          : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                      }`}
                    >
                      하급 병서 +1 필사
                    </button>
                  </div>

                  {(
                    [
                      { from: 'LOW' as const, to: 'MID' as const, cost: 120 },
                      { from: 'MID' as const, to: 'HIGH' as const, cost: 240 },
                      { from: 'HIGH' as const, to: 'LEGEND' as const, cost: 480 },
                    ] as const
                  ).map((rec) => {
                    const ownedFrom = droppedMilitaryBooks[rec.from] ?? 0;
                    const canSynth = Boolean(onSynthesizeMilitaryBook) && ownedFrom >= 3 && gold >= rec.cost;
                    return (
                      <div
                        key={rec.from}
                        className="p-3 rounded-lg bg-[#16191E] border border-[#3B4252] flex flex-col justify-between gap-2"
                      >
                        <div>
                          <div className="text-xs font-bold text-[#EAE6DF]">
                            {MILITARY_BOOK_DROPS[rec.from].name} 3 → {MILITARY_BOOK_DROPS[rec.to].name}
                          </div>
                          <div className="text-[11px] font-mono-num text-[#9EA4B0] mt-1">
                            보유 {ownedFrom}/3 · 은화 {rec.cost}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!canSynth}
                          onClick={() => onSynthesizeMilitaryBook?.(rec.from)}
                          className={`py-1.5 px-3 rounded text-xs font-semibold whitespace-nowrap ${
                            canSynth
                              ? 'bg-[#463063] hover:bg-[#5B3E82] text-[#F1E4FF] cursor-pointer'
                              : 'bg-[#20242C] text-[#5C6473] cursor-not-allowed'
                          }`}
                        >
                          상위 병서 합성
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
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
              <span
                className={`text-xs font-bold ${
                  citadelDiplomacyUsedToday ? 'text-[#8E96A4]' : 'text-[#75D488]'
                }`}
              >
                {citadelDiplomacyUsedToday ? '금일 외교 사절 파견 완료' : '금일 사절 파견 가능 (1회)'}
              </span>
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
              className="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none"
            />
            <div className={`relative bg-gradient-to-r from-[#1A120B]/92 via-[#231910]/85 to-[#140E09]/92 ${compact ? 'p-3' : 'p-4'} flex flex-wrap items-center justify-between gap-2`}>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => (selectedHorse ? inspectHorse(selectedHorse) : inspectItem('tr_red_hare'))}
                  title="명마 상세 정보 보기"
                  className="w-11 h-11 rounded-lg border-2 border-[#D4A853] hover:border-[#FFF0B8] bg-[#24170E] overflow-hidden shrink-0 shadow cursor-pointer transition-transform hover:scale-105"
                >
                  <SmartImg src={ITEM_TEMPLATES.tr_red_hare?.imageUrl ?? SUPPLY_ART.flagLightCav} alt="명마" className="w-full h-full object-cover" />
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
                    tier === 'CHEONMA' || tier === 'MYEONGMA' || selectedHorse.grade === 'HEROIC' || selectedHorse.grade === 'LEGENDARY'
                      ? '/src/assets/images/tr_horse_feidian_1796004458018.jpg'
                      : '/src/assets/images/troop_unit_white_cavalry_1795879317343.jpg';
                  const evoTargetThumb =
                    evoPreview.transformsToCheonma || evoPreview.nextGrade === 'HEROIC' || evoPreview.nextGrade === 'LEGENDARY'
                      ? '/src/assets/images/tr_horse_feidian_1796004458018.jpg'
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
        />
      )}
      {activeTab === 'ECONOMY' && fullSave && onBuyChisoItem && onCraftLifeItem && onBuyRegionalItem && onSellRegionalItem && onListAuctionItem && onBidAuctionItem && onBuyoutAuctionItem && onCancelAuctionListing && (
        <CitadelEconomyPanel
          save={fullSave}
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
      </div>
        </div>
      )}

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

      {renderChisoModals()}
    </div>
  );
};
