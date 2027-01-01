import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  UserPlus,
  BookOpen,
  X,
  Coins,
  Award,
  Trees,
  Pickaxe,
  Mountain,
  Ticket,
  Medal,
  SunMedium,
  ScrollText,
  Trophy,
  Compass,
  Castle,
  Swords,
  Users,
  Package,
  HeartHandshake,
  Shield,
  Store,
  RotateCw,
  Target,
  Wheat,
  Sparkles,
  Gem,
  Gift,
} from 'lucide-react';
import {
  BACKDROP_IMPERIAL_SCROLL,
  CASTLE_BUILDINGS,
  CITADEL_AFFAIRS,
  CITADEL_COUNCIL_ORDERS,
  CITADEL_EDICTS,
  CITADEL_POLICIES,
  CITADEL_RPG_INCIDENTS,
  CITADEL_WORKSHOP_MATERIALS,
  CITADEL_WORKSHOP_RECIPES,
  DEFAULT_UNLOCKED_FORMATIONS,
  STARTER_UNLOCKED_FORMATIONS,
  EXPEDITION_RATION_MODES,
  FORMATIONS,
  FORMATION_WEAPON_DEFS,
  GONGSUNZAN_MASTER_SKILL_META,
  HERO_TEMPLATES,
  HISTORICAL_BONDS,
  HORSE_TACK_DEFS,
  ITEM_TEMPLATES,
  MASTER_TREASURE_MATERIALS,
  MASTER_TREASURE_SLOT_DEFS,
  MILITARY_BOOK_DROPS,
  ORB_CITADEL_CRAFT_COST,
  ORB_DEFS,
  SKILLS,
  TROOP_CLASSES,
  WEAPON_CRAFT_MATERIAL_IDS,
  WEAPON_CRAFT_MATERIALS,
  createInitialBonds,
  generateSandboxMissions,
  getGongsunSkillLevelDef,
  getMasterSkillLevelDef,
  getMasterSkillMeta,
  isMasterEligibleHero,
  makePairKey,
  randomizeMissionTerrainOnEntry,
  CITADEL_SPECIAL_FORMATIONS,
  PALADIN_SANCTUARY_MAX_LEVEL,
  PALADIN_SANCTUARY_VOWS,
} from './data/gameData';
import { resolveMasterPackageById } from './utils/masterPackages';

const ALL_HERO_TEMPLATES = Object.values(HERO_TEMPLATES);
const GACHA_MASTER_POOL = ALL_HERO_TEMPLATES.filter((h) => isMasterEligibleHero(h.id));
const GACHA_UR_POOL = ALL_HERO_TEMPLATES.filter(
  (h) => !isMasterEligibleHero(h.id) && h.baseGrade === 'UR'
);
const GACHA_EX_POOL = ALL_HERO_TEMPLATES.filter(
  (h) => !isMasterEligibleHero(h.id) && h.baseGrade === 'EX'
);
const GACHA_ELITE_POOL = ALL_HERO_TEMPLATES.filter(
  (h) => !isMasterEligibleHero(h.id) && (h.baseGrade === 'S' || h.baseGrade === 'A')
);
const GACHA_STANDARD_POOL = ALL_HERO_TEMPLATES.filter(
  (h) => !isMasterEligibleHero(h.id) && h.baseGrade === 'B'
);
import {
  MASTER_EMBLEM_MAP,
  MAX_MASTER_EMBLEMS_PER_HERO,
  MAX_MASTER_EMBLEM_LEVEL,
  normalizeMasterEmblemsState,
} from './data/masterEmblems';
import {
  MAX_TALISMAN_LEVEL,
  SPECIAL_TALISMANS,
  SPECIAL_TALISMAN_MAP,
  getTalismanUpgradeCosts,
  getTalismanUpgradeSuccessRate,
  normalizeSpecialTalismansState,
} from './data/specialTalismans';
import {
  SACRED_RELIC_GRADE_META,
  SACRED_RELIC_MAP,
  SACRED_RELIC_MAX_LEVEL,
  canAffordRelicCost,
  getRelicEngravingRollCost,
  getRelicNextGrade,
  getRelicPromoteCost,
  getRelicUnlockedEngravingSlotCount,
  getRelicUpgradeCost,
  normalizeSacredRelicsState,
  rollSacredRelicEngravingSlots,
} from './data/sacredRelics';
import type { RelicRollFeedback } from './components/RelicHallView';
import {
  CHRISTMAS_GIFT_POOL,
  GOLD_CHARIOT_SPIN_POOL,
  GOLD_CHARIOT_STAMP_MILESTONES,
  IMPERIAL_BANQUET_DRAW_POOL,
  IMPERIAL_BANQUET_MILESTONES,
  SEASONAL_CHECKINS,
  SEASONAL_EVENT_META,
  SEASONAL_MISSIONS,
  SEASONAL_SHOP_ITEMS,
  SPECIAL_TROOP_DRAW_POOL,
  SPECIAL_TROOP_MILESTONES,
  STAR_FESTIVAL_DRAW_POOL,
  WELCOME_EVENT_REWARD,
  WINTER_FEVER_DRAW_POOL,
  WINTER_FEVER_MILESTONES,
  applySeasonalRewardToSave,
  canClaimEventCheckin,
  countClaimableSeasonalEventBadges,
  formatRewardBundleSummary,
  getUnlockedSpecialRegimentCountForEvents,
  mergeRewardBundles,
  normalizeSeasonalEventsState,
  rollNewYearFortune,
  rollWeightedEntry,
} from './data/seasonalEvents';
import {
  FORMATION_GRID_ORDER,
  HERO_STAT_SHOP_ITEMS,
  MAX_TRAINING_ATTR_RAISE_COUNT,
  MAX_TRAINING_FORMATION_LEVEL,
  RPG_TRAIT_DEFS,
  TRAINING_ATTR_BOOK_DEFS,
  TRAINING_ATTR_BOOK_ORDER,
  TRAINING_BATTLEFIELDS,
  TRAINING_DAILY_DRILLS,
  TRAINING_FORMATION_NURTURE_GOLD_COST,
  TRAINING_FORMATION_SCROLL_SHOP_COST,
  TRAINING_MARKET_EXCHANGES,
  TRAINING_MASTERY_RANKS,
  TRAINING_SUPPLIES,
  TrainingMarketBoxId,
  TrainingMarketExchangeId,
  TrainingMarketPurchaseOutcome,
  buildTrainingBattlefieldMission,
  createDefaultTrainingNurtureInventory,
  createDefaultTrainingSeasonState,
  createEmptyDailyTrainingDrills,
  deduplicateSkillIdsPreservingOrder,
  evaluateTrainingMasteryRank,
  getDailyTrainingDrillProgress,
  getHeroStatShopCost,
  getRpgTraitUpgradeCost,
  getSyncedHeroBookAttrRaises,
  getTrainingArmySystemGlobalUnlockCost,
  getTrainingAttrGlobalUnlockCost,
  getTrainingBattlefieldMastery,
  getTrainingFormationGlobalUnlockCost,
  getTrainingSkillDirectCost,
  getTrainingSkillGlobalUnlockCost,
  normalizeDailyTrainingDrills,
  normalizeTrainingNurtureInventory,
  normalizeTrainingSeasonState,
  resolveTrainingMarketBoxRoll,
} from './data/trainingOverhaulData';
import {
  CHILD_STAGE_NAMES,
  FAMILY_LINEAGES,
  UNION_COIN_SHOP_ITEMS,
  UNION_SECTORS,
  autoFillUnionGrid,
  canPlaceUnionBlock,
  checkLineageFirstGenRequirements,
  computeChildInheritedStats,
  createInitialFamilyChronicle,
  evaluateFamilyUnion,
  getArtifactCrystalUpgradeCost,
  getChampionBadgeUpgradeCost,
  normalizeFamilyChronicle,
} from './data/familyUnionData';
import {
  claimCollectionReward,
  claimUnionReward,
  computeUnifiedCollectionBonuses,
  normalizeUnifiedCollectionState,
  recordHeroFirstAcquisition,
  registerHeroToBondSlot,
} from './utils/collectionSystem';
import {
  MAX_TRAINING_SKILLS,
  ROULETTE_EXCLUSIVE_ITEM_IDS,
  TRAINING_GROUND_SKILL_IDS,
  TRAINING_GROUND_SKILLS,
} from './data/skillExpansionData';
import {
  migrateSkillIdArray,
  migrateSkillLevelRecord,
  migrateStoredSkillBooksRecord,
} from './data/skillTaxonomy';
import { DUEL_STAGES, MAX_DAILY_DUEL_WINS } from './data/duelArenaData';
import {
  claimBattleLootOnSave,
  rollBattleLootDrops,
  rollDuelVictoryLootDrops,
} from './systems/items/itemDropSystem';
import {
  buyChisoExclusiveItem,
  buyFromRegionalMarket,
  buyoutAuctionListing,
  cancelAuctionListing,
  listItemOnAuction,
  placeAuctionBid,
  sellToRegionalMarket,
} from './systems/items/itemEconomySystem';
import { executeCraftingRecipe } from './systems/items/itemCraftingSystem';
import {
  createDefaultItemEconomyState,
  normalizeItemEconomyState,
  useCatalogItemOnHeroOrArmy,
} from './systems/items/itemInventorySystem';
import {
  INITIAL_MILITARY_FUND,
  INITIAL_MUNITIONS,
  appendFinanceLedgerEntry,
  applyBattleTroopLossesToRoster,
  canAffordFinanceCost,
  computeBattleLordFinanceLoot,
  computeExpeditionSupplyCost,
  craftMunitionsFromCitadelOnSave,
  getHeroTroopResources,
  getHeroStatShopFinanceCost,
  getJointTrainingFinanceCost,
  getFormationNurtureFinanceCost,
  getSpecialRegimentDevCost,
  getTrainingActionCost,
  getTroopClassDevCost,
  migrateLegacyFinanceSave,
  replenishAllHeroTroopsOnSave,
  replenishHeroTroopsOnSave,
} from './systems/domestic/lordFinanceSystem';
import {
  TreatmentMode,
  applyHeroDeathCostsOnSave,
  buildBattleRecoveryReport,
  reviveFallenHeroOnSave,
  treatHeroWoundedTroopsOnSave,
} from './systems/domestic/battleRecoverySystem';
import {
  BattleResultSummary,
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
  DiplomacyActionId,
  DiplomacyFactionId,
  DuelRewardPayload,
  ExpeditionRationMode,
  FamilyChildState,
  FamilyChronicleState,
  FormationDoctrineProgress,
  FormationGradeTier,
  FormationId,
  FormationPreset,
  FormationSlot,
  FormationWeaponId,
  GachaBannerId,
  GachaHistoryEntry,
  GameSaveState,
  HeroConstellationPath,
  HeroInstance,
  HeroStatShopKey,
  HorseInstance,
  HorseItemBag,
  HorseItemType,
  InventoryItem,
  ItemInscriptionId,
  ItemSlot,
  MasterEmblemId,
  MasterEmblemState,
  MasterTreasureInstance,
  MasterTreasureMaterialId,
  MasterTreasureSlotId,
  MilitaryBookGrade,
  MissionDef,
  MissionDifficulty,
  OrbGrade,
  PetId,
  RouletteSpinResult,
  RpgTraitId,
  SkillBookGrade,
  SkillGradeTier,
  SpecialRegimentState,
  SpecialTalismanId,
  SpecialTalismanState,
  SacredRelicId,
  SeasonalEventId,
  SeasonalEventRewardBundle,
  StrategicFlagState,
  TaehakCurriculumId,
  ThreeExcellencySeatId,
  TrainingAttrBookId,
  TrainingAttrStatKey,
  TrainingAttrUnlockKey,
  TrainingBattlefieldId,
  TrainingDrillId,
  TrainingGlobalUnlocks,
  TrainingNurtureInventory,
  TrainingNurturePlanHeroConfig,
  TrainingSeasonState,
  TrainingSkillChoiceOption,
  TrainingSkillGachaResult,
  TrainingSupplyId,
  TreatyType,
  TroopClassId,
  UnionGridPlacement,
  UnionInnerStatId,
  UnionSectorId,
  WarArtState,
  WarChronicleEntry,
  WeaponCraftMaterialId,
  BattleHistoryRecord,
  DailyQuestId,
  HeroJobId,
  CaravanGuildState,
  ChisoPrimaryFieldId,
  GukgiBenefitOptionId,
  NationalPolicyId,
  NationalTaxRateTier,
  ProvinceControlState,
  PaladinSanctuaryState,
  PaladinVowId,
  StableFeedStorageState,
  StableFeedType,
  LegendarySecretArtId,
} from './types/game';
import {
  LEGENDARY_SECRET_ART_MAP,
  MAX_LEGENDARY_SECRET_ART_LEVEL,
  createDefaultLegendarySecretArtsState,
  normalizeLegendarySecretArtsState,
} from './data/legendarySecretArts';
import {
  ensureThreeSuppressionAffixes,
  evaluateFlagOrSealExtremeAwakening,
  evaluateHeroTranscendentEligibility,
  getSuppressionAffixRerollCost,
  getTranscendentTierLabel,
  rollThreeSuppressionAffixes,
  scaleAffixesToCurrentState,
} from './utils/debuffSuppressionAffixes';
import {
  assignHeroDomesticJob,
  createDefaultHeroDomesticProfile,
  HERO_JOB_DEFS,
  normalizeHeroDomesticProfile,
} from './systems/rpg/heroJobSystem';
import {
  appointNationalHighOffice,
} from './systems/governance/officerSystem';
import { enactNationalPolicyOnSave, NATIONAL_POLICY_MAP } from './systems/governance/policySystem';
import { TAX_RATE_DEFS } from './systems/domestic/taxationSystem';
import {
  adoptBabyAnimalOnSave,
  applyHomesteadDailyTurn,
  breedAnimalsOnSave,
  cleanPenOnSave,
  consumeDishOnSave,
  cookDishOnSave,
  craftFeedOnSave,
  feedAllAnimalsOnSave,
  feedAnimalOnSave,
  gatherWaterOnSave,
  harvestAllAnimalsOnSave,
  harvestAnimalOnSave,
  petAnimalOnSave,
  stokeHearthOnSave,
  treatAnimalOnSave,
  upgradeHomesteadFacilityOnSave,
  waterAnimalOnSave,
} from './systems/domestic/homesteadSurvivalSystem';
import {
  conscriptNationalTroopsOnSave,
  drillNationalTroopsOnSave,
  normalizeNationalMilitary,
} from './systems/military/militarySystem';
import {
  appointProvinceGovernor,
  normalizeExtendedProvinceStates,
  upgradeProvinceSector,
} from './systems/territory/territorySystem';
import {
  appendRegionalTrendSnapshot,
  applyCastlesDailyTurn,
  assignCastleRoleOnSave,
  autoAssignAllCastlesRolesOnSave,
  autoAssignCastleRolesOnSave,
  claimCastleMilestoneOnSave,
  enactCastleDecreeOnSave,
  performAllCastlesDutyOnSave,
  performCastleOfficerDutyOnSave,
  recruitCastleTroopsOnSave,
  reinforceCastleFromCitadelOnSave,
  repairAllCastlesWallOnSave,
  repairCastleWallOnSave,
  resolveCastleEventOnSave,
  rollCastleEventOnSave,
  runAllCastlesDefenseSimOnSave,
  runCastleDefenseSimulationOnSave,
  scoutCastleThreatOnSave,
  toggleCastleAutoDefendOnSave,
  trainCastleTroopsOnSave,
  transferCastleSupplyOnSave,
  transferCastleTroopsOnSave,
  upgradeCastleFacilityOnSave,
  upgradeCastleLandmarkOnSave,
  upgradeCastleTrapOnSave,
} from './systems/territory/castleManagementSystem';
import { applyIntegratedGovernanceTurnStep } from './systems/simulation/dailyTurnSystem';
import { upgradeGukgiBenefitOnSave } from './systems/domestic/gukgiBenefitSystem';
import {
  buyCaravanSupplyOnSave,
  convertDishToRationOnSave,
  createDefaultCaravanGuildState,
  normalizeCaravanGuildState,
  settleCaravanTaxOnSave,
  updateCaravanGuildSettingsOnSave,
} from './systems/domestic/caravanTaxSystem';
import {
  createDefaultStableFeedStorage,
  depositFeedToStorageOnSave,
  feedHorsesFromStorageOnSave,
  normalizeStableFeedStorage,
  updateStableFeedSettingsOnSave,
} from './systems/domestic/stableFeedSystem';
import {
  assignChisoFieldOfficerOnSave,
  craftChisoIndustryRecipeOnSave,
  createDefaultChisoIndustryState,
  normalizeChisoIndustryState,
  performChisoGatherOnSave,
  removePlacedFurnitureOnSave,
  useChisoMaterialActionOnSave,
} from './systems/domestic/chisoIndustrySystem';
import {
  ACHIEVEMENT_DEFS,
  DAILY_QUEST_DEFS,
  TOWER_FLOOR_SPECS,
  formatRewardBundleLabel,
} from './data/progressionData';
import {
  CITADEL_DIPLOMACY_ACTIONS,
  CITADEL_MILESTONES,
  CITADEL_READINESS_STANCES,
  CITADEL_STRATAGEM_OPS,
  IMPERIAL_EVENT_DEFS,
  PROVINCE_DEFS,
  STRATEGY_TECH_DEFS,
  WORLD_BOSS_MILESTONES,
} from './data/strategyExpansionData';
import {
  MAX_FLAG_LEVEL,
  STRATEGIC_FLAG_MAP,
} from './data/strategicFlags';
import {
  MAX_WAR_ART_LEVEL,
  WAR_ART_MAP,
} from './data/warArts';
import {
  COMMAND_SEAL_MAP,
  MAX_COMMAND_SEAL_LEVEL,
} from './data/commandSeals';
import {
  applyProgressionReward,
  applyResearchTech,
  assignStrategyTechOfficer,
  autoAssignBestCitadelOfficers,
  buildQuickSweepOutcome,
  canResearchTech,
  canSweepMission,
  computeAchievementProgress,
  computeCitadelMilestoneProgress,
  createEmptyDailyQuestState,
  executeCitadelCivicAction,
  getClaimableRewardsCount,
  getProvinceDomesticConfig,
  getTodayWorldBoss,
  getTotalDailyTribute,
  incrementDailyQuest,
  normalizeDailyQuestState,
  normalizeProvinceStates,
  pickNextImperialEventId,
  resolveCitadelDispatchesOnAdvanceDay,
  resolveImperialEventChoice,
  resolveProvinceDailyTurn,
  appendWarChronicleEntry,
  createWarChronicleEntry,
  syncWarChronicleMilestones,
  validateImportedSaveJson,
  CITADEL_DISPATCH_DEFS,
} from './utils/progressionLogic';
import {
  ATTR_KEYWORD_COST_ONE,
  ATTR_KEYWORD_COST_TEN,
  CRIT_TRAIT_COST_ONE,
  CRIT_TRAIT_COST_TEN,
  DOCTRINE_EXP_PER_BOOK,
  FORMATION_DOCTRINE_DEFS,
  MAX_FORMATION_DOCTRINE_LEVEL,
  areCritTraitsMaxed,
  getDoctrineNextLevelExp,
  getFormationDoctrineProgress,
  rollHeroAttrKeywords,
  rollHeroCritTraits,
} from './data/heroGrowthData';
import {
  CONSTELLATION_PATH_DEFS,
  HORSE_GRADE_META,
  HORSE_ITEM_DEFS,
  ITEM_INSCRIPTION_DEFS,
  MAX_CITADEL_MASTER_FORGE_INVESTMENT,
  MAX_CONSTELLATION_RANK,
  MAX_DEPLOY_UNITS,
  MAX_ELEMENT_LEVEL,
  MAX_EQUIPPED_SKILLS,
  MAX_FORMATION_LEVEL,
  MAX_HORSE_LEVEL,
  MAX_ITEM_UPGRADE_LEVEL,
  MAX_MASTER_TREASURE_ENHANCE,
  MAX_REGIMENT_LEVEL,
  MAX_SKILL_LEVEL,
  SKILL_FRAGMENT_NAME,
  STARTING_PROMOTION_TIER,
  applyBookExpGain,
  applyOrbToHero,
  applyStoredSkillBookToHero,
  assignCommandSealToHero,
  assignHorseToHero,
  assignSpecialRegimentToHero,
  assignStrategicFlagToHero,
  assignWarArtToHero,
  canHeroUseExclusiveItem,
  canHeroUseExclusiveTroopClass,
  canUnlockCommandSeal,
  canUnlockSpecialRegiment,
  canUnlockStrategicFlag,
  canUnlockWarArt,
  claimHorseAffinityReward,
  computeMasterTreasureForgeStats,
  convertFragmentsToRandomSkillBook,
  createFirstCheonmaHorse,
  createOktokkiHorse,
  createRandomBasicHorse,
  dismantleAllNonLegendSkillBooks,
  dismantleStoredSkillBook,
  evaluateCitadelMasterForge,
  evolveHorseSpecialTraining,
  feedHorse,
  feedHorseSpecialSnack,
  recordHorseBattleParticipation,
  summonHorseFromStable,
  canCraftWorkshopRecipe,
  getAffairWorkshopMaterialYields,
  getBuildingOfficerSynergy,
  getBuildingUpgradeCost,
  getCastleGlobalBuffs,
  getCitadelAffairYields,
  getCitadelGovernanceMetrics,
  getCitadelReadinessStanceDef,
  getCitadelSeason,
  getCommandSealState,
  getConstellationUpgradeCost,
  getCouncilStrategistBonus,
  getDailyWorkshopMaterialYields,
  getElementTrainCost,
  getFormationUpgradeCost,
  getGongsunFastUpgradePlan,
  getGongsunMasterRank,
  getGongsunMasterSkillLevel,
  getGongsunMasterSpentTotals,
  getGongsunSkillCap,
  getGongsunSkillUpgradeCost,
  getHeroActiveTroopClass,
  getHeroAffectionCap,
  getHeroOrbBonusStats,
  getItemInscriptionCost,
  getItemSalvageYield,
  getItemStatsWithUpgrade,
  getItemUpgradeCost,
  getMythicSpecialEnhanceConfig,
  isMythicSpecialEnhanceEligible,
  MAX_MYTHIC_SPECIAL_ENHANCE,
  getMasterTreasureCraftCost,
  getMasterTreasureEffectiveStats,
  getMasterTreasureEnhanceCost,
  getMasterTreasureSublimateInfo,
  getNextGongsunMasterRankDef,
  getNextPromotionCost,
  getPromotionLabel,
  getRequiredExpForNextLevel,
  getSkillBookGradeLabel,
  getSkillGradeBadgeLabel,
  getSkillMaxLevel,
  getSkillPromoteCost,
  getSpecialRegimentState,
  getStrategicFlagState,
  getWarArtState,
  hasSkillLevelSystem,
  mergeMasterTreasureMaterials,
  normalizeCommandSeals,
  normalizeHorseItems,
  normalizeHorses,
  normalizeOrbBag,
  normalizeSpecialRegiments,
  normalizeStrategicFlags,
  normalizeWarArts,
  produceCitadelOrbs,
  retrainHorseSkills,
  ROULETTE_PRICES,
  TRAINING_SKILL_DRAW_COST,
  applyStoredTrainingBookToHero,
  confirmTrainingSkillChoice,
  drawTrainingSkillChoices,
  makeSkillBookKey,
  parseSkillBookKey,
  GRADE_SLOT_ITEM_LABELS,
  INITIAL_GRADE_SKILL_SLOTS,
  SKILL_GRADE_TIER_LABELS,
  expandHeroGradeSkillSlot,
  generateHeroBaseSkills,
  getSkillGradeTier,
  normalizeGradeSlotItems,
  normalizeHeroBaseSkills,
  normalizeHeroGradeSkillSlots,
  pickRouletteFeaturedItems,
  resetHeroGradeSkills,
  rollRandomRoulette,
  rollTrainingGachaToWarehouse,
  sanitizeHeroSkillIsolation,
  syncAutoUnlockedNurtureSkills,
  toggleHeroGeneralSkillEquip,
  toggleHeroTrainingSkillEquip,
  upgradeHorseHoof,
  ascendHorseGrade,
  craftWeaponMaterial,
  educateChildAtTaehak,
  executeMerchantTrade,
  feedHorseWithFarmFood,
  getFormationWeaponUpgradeCost,
  getHorseTackUpgradeCost,
  getMaxStableCapacity,
  normalizeCitadelBuildings,
  operateCitadelFacility,
  resolveCitadelIncident,
  trainHorseDrill,
  upgradeHorseTack,
  advanceDiplomacyOnNewDay,
  assignHeroExtraFormation,
  breakDiplomacyTreaty,
  convertFormationWeaponToGeuksal,
  craftFormationWithFragments,
  createInitialDiplomacyState,
  getDiplomacyActiveBonuses,
  normalizeDiplomacyState,
  performDiplomacyNegotiation,
  resolveHeroEffectiveFormation,
  signDiplomacyTreaty,
  unlockOrToggleFormationGrade,
  THREE_EXCELLENCY_DEFS,
  appointThreeExcellency,
  createDefaultThreeExcellencies,
  evaluateThreeExcellencies,
  normalizeThreeExcellencies,
  promoteThreeExcellencyRank,
  createDefaultPaladinSanctuaryState,
  normalizePaladinSanctuaryState,
  getPaladinSanctuaryUpgradeCost,
  getPaladinSanctuaryVowDef,
  PALADIN_SANCTUARY_UNLOCK_REQUIREMENTS,
  evaluatePaladinSanctuaryUnlock,
  unlockCitadelSpecialFormation,
} from './utils/combatMath';
import {
  getBgmEnabled,
  getBgmVolume,
  getSfxVolume,
  playSfx,
  setBgmEnabled,
  setBgmVolume,
  setSfxVolume,
  setSoundMuted,
  stopAmbientBgm,
  unlockAudioOnGesture,
} from './utils/sound';
import {
  analyzeDeployedTeamBalance,
  evaluateWarlordRank,
  getDailyMilitaryOmen,
  getResourceHealthStatus,
  getThreeKingdomsSeason,
} from './utils/rpgPolish2026';
import { RpgToastItem, RpgToastStack, RpgToastTone } from './components/RpgToastStack';
import { WarlordCommandModal } from './components/WarlordCommandModal';
import { PatchNotesTimelineModal } from './components/PatchNotesTimelineModal';
import { WarCouncilBriefingModal } from './components/WarCouncilBriefingModal';
import { AppHeaderBar } from './components/AppHeaderBar';
import { deduplicateMissionEnemies } from './utils/enemyDeduplication';
import {
  WARLORD_GAUNTLET_CAMPAIGNS,
  loadWarlordGauntletProgress,
  saveWarlordGauntletProgress,
  type WarlordGauntletCampaignDef,
} from './data/warlordGauntletData';
import type { EventRewardReveal } from './components/SeasonalEventsModal';
import {
  getUnreadPatchCount,
  readLastReadPatchWaveId,
  writeLastReadPatchWaveId,
} from './data/patchNotesData';
import type { CitadelCraftSubTab, CitadelTab } from './components/CitadelView';
import type { TrainingSubTab } from './components/TrainingGroundView';
import type { ScenarioSubTab } from './components/ScenarioView';
import type { CodexSectionTab } from './components/CodexView';
import type { GachaPullResult } from './components/RecruitModal';

const CitadelView = React.lazy(() => import('./components/CitadelView').then((m) => ({ default: m.CitadelView })));
const ExpeditionView = React.lazy(() => import('./components/ExpeditionView').then((m) => ({ default: m.ExpeditionView })));
const HeroRosterView = React.lazy(() => import('./components/HeroRosterView').then((m) => ({ default: m.HeroRosterView })));
const WarehouseView = React.lazy(() => import('./components/WarehouseView').then((m) => ({ default: m.WarehouseView })));
const InteractionView = React.lazy(() => import('./components/InteractionView').then((m) => ({ default: m.InteractionView })));
const TroopHallView = React.lazy(() => import('./components/TroopHallView').then((m) => ({ default: m.TroopHallView })));
const RelicHallView = React.lazy(() => import('./components/RelicHallView').then((m) => ({ default: m.RelicHallView })));
const ArmoryShopView = React.lazy(() => import('./components/ArmoryShopView').then((m) => ({ default: m.ArmoryShopView })));
const TrainingGroundView = React.lazy(() => import('./components/TrainingGroundView').then((m) => ({ default: m.TrainingGroundView })));
const CodexView = React.lazy(() => import('./components/CodexView').then((m) => ({ default: m.CodexView })));
const BattleView = React.lazy(() => import('./components/BattleView').then((m) => ({ default: m.BattleView })));
const RecruitModal = React.lazy(() => import('./components/RecruitModal').then((m) => ({ default: m.RecruitModal })));
const StarterCampModal = React.lazy(() => import('./components/RecruitModal').then((m) => ({ default: m.StarterCampModal })));
const QuestsAchievementsModal = React.lazy(() => import('./components/QuestsAchievementsModal').then((m) => ({ default: m.QuestsAchievementsModal })));
const SeasonalEventsModal = React.lazy(() => import('./components/SeasonalEventsModal').then((m) => ({ default: m.SeasonalEventsModal })));
const WarLedgerModal = React.lazy(() => import('./components/WarLedgerModal').then((m) => ({ default: m.WarLedgerModal })));
const StrategyTechModal = React.lazy(() => import('./components/StrategyTechModal').then((m) => ({ default: m.StrategyTechModal })));
const ImperialEventModal = React.lazy(() => import('./components/ImperialEventModal').then((m) => ({ default: m.ImperialEventModal })));
const PetNurtureModal = React.lazy(() => import('./components/PetNurtureModal').then((m) => ({ default: m.PetNurtureModal })));
const DestinySoulModal = React.lazy(() => import('./components/DestinySoulModal').then((m) => ({ default: m.DestinySoulModal })));
const MoonlightBondEventModal = React.lazy(() => import('./components/MoonlightBondEventModal').then((m) => ({ default: m.MoonlightBondEventModal })));
import {
  MOONLIGHT_CHAPTERS,
  MOONLIGHT_EVENT_PAIR_IDS,
  MOONLIGHT_GRAND_REWARD,
  MoonlightRewardBundle,
  computeMoonlightEnding,
  formatMoonlightRewardSummary,
  getMoonlightUnclaimedCount,
  normalizeMoonlightBondState,
} from './data/specialBondEventData';
import type { MoonlightBondChoiceKey, MoonlightBondEndingId } from './types/game';
import {
  DESTINY_SOUL_HERO_IDS,
  DESTINY_SOUL_RING_BY_TEMPLATE_ID,
  DestinySoulPairId,
  evaluateAllDestinySoulPairs,
  getDestinySoulPairById,
  getDestinySoulUpgradeCost,
  normalizeDestinySoulState,
} from './data/destinySoulData';
import {
  PET_DAILY_NURTURE_LIMIT,
  PET_DEFS,
  PET_MILESTONE_REWARDS,
  createInitialPetSystemState,
  feedPetSnackOnState,
  normalizePetSystemState,
} from './data/petData';
import { SmartImg } from './components/SmartImg';
import { DetailInspectProvider } from './context/DetailInspectContext';
import { GlobalDetailModal } from './components/GlobalDetailModal';
import { shouldFlushSaveImmediately, writeSaveToStorage } from './utils/savePersistence';
import {
  createUniqueItemInstanceId,
  dedupeAndSanitizeInventory,
  isProtectedNonSalvageableItem,
  sanitizeEquippedItemsForRoster,
  sanitizeNonNegInt,
} from './utils/itemIntegrity';

type NavTab =
  | 'CITADEL'
  | 'EXPEDITION'
  | 'ROSTER'
  | 'WAREHOUSE'
  | 'INTERACTION'
  | 'TROOP_HALL'
  | 'RELIC_HALL'
  | 'TRAINING_GROUND'
  | 'ARMORY'
  | 'ENCYCLOPEDIA';

const STORAGE_KEY = 'gunwoongjeon_save_v1';

const NAV_ITEMS: { id: NavTab; label: string; compactLabel: string; icon: React.ReactNode }[] = [
  { id: 'CITADEL', label: '치소 경영', compactLabel: '치소', icon: <Castle className="w-4 h-4" /> },
  { id: 'EXPEDITION', label: '출정 작전', compactLabel: '출정', icon: <Swords className="w-4 h-4" /> },
  { id: 'ROSTER', label: '장수 육성', compactLabel: '장수', icon: <Users className="w-4 h-4" /> },
  { id: 'WAREHOUSE', label: '창고', compactLabel: '창고', icon: <Package className="w-4 h-4" /> },
  { id: 'INTERACTION', label: '인연 교류', compactLabel: '인연', icon: <HeartHandshake className="w-4 h-4" /> },
  { id: 'TROOP_HALL', label: '병영', compactLabel: '병영', icon: <Shield className="w-4 h-4" /> },
  { id: 'RELIC_HALL', label: '성물', compactLabel: '성물', icon: <Gem className="w-4 h-4" /> },
  { id: 'TRAINING_GROUND', label: '연무장', compactLabel: '연무', icon: <Target className="w-4 h-4" /> },
  { id: 'ARMORY', label: '상점', compactLabel: '상점', icon: <Store className="w-4 h-4" /> },
  { id: 'ENCYCLOPEDIA', label: '백과사전', compactLabel: '백과', icon: <BookOpen className="w-4 h-4" /> },
];

const TOTAL_STRATEGY_TECH_MAX_LEVELS = STRATEGY_TECH_DEFS.reduce((s, t) => s + t.maxLevel, 0);

const DEFAULT_BUILDINGS: Record<BuildingId, number> = {
  granary_mill: 1,
  iron_mine: 1,
  stone_quarry: 1,
  imperial_forge: 0,
  war_academy: 0,
  grand_citadel: 0,
  book_hall: 0,
  war_shrine: 0,
  cathedral: 0,
  windmill: 0,
  royal_stable: 0,
  apothecary_hall: 0,
  shadow_pavilion: 0,
  merchant_guild: 0,
};

function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatThreeKingdomsCalendar(day: number): string {
  const safeDay = Math.max(1, day);
  const year = Math.floor((safeDay - 1) / 48) + 1;
  const seasonIdx = Math.floor(((safeDay - 1) % 48) / 12);
  const seasons = ['춘(春)', '하(夏)', '추(秋)', '동(冬)'];
  const month = (Math.floor((safeDay - 1) / 4) % 12) + 1;
  return `건안 ${year}년 ${month}월 ${seasons[seasonIdx]}`;
}

function parseDateKeyMs(dateKey: string): number {
  const parts = dateKey.split('-').map((n) => Number(n));
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return Date.now();
  return new Date(parts[0], parts[1] - 1, parts[2]).getTime();
}

function diffCalendarDays(fromKey: string, toKey: string): number {
  const diffMs = parseDateKeyMs(toKey) - parseDateKeyMs(fromKey);
  return Math.max(0, Math.round(diffMs / 86400000));
}

function syncDailySupplyState(state: GameSaveState): GameSaveState {
  const today = getTodayDateKey();
  const lastCheck = state.lastSupplyCheckDate || today;
  if (lastCheck === today) return state;
  const elapsedDays = diffCalendarDays(lastCheck, today);
  if (elapsedDays <= 0) {
    return { ...state, lastSupplyCheckDate: today };
  }
  return {
    ...state,
    lastSupplyCheckDate: today,
    accumulatedSupplyDays: Math.min(30, (state.accumulatedSupplyDays ?? 0) + elapsedDays),
  };
}

const DEFAULT_FORMATION_LEVELS: Record<FormationId, number> = {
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
};

function createHeroInstance(heroId: string): HeroInstance {
  const tpl = HERO_TEMPLATES[heroId];
  const baseSkillIds = generateHeroBaseSkills(heroId, tpl.defaultClass);
  return syncAutoUnlockedNurtureSkills({
    id: heroId,
    level: 1,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    promotionTier: STARTING_PROMOTION_TIER,
    gongsunMasterRank: isMasterEligibleHero(heroId) ? 0 : undefined,
    gongsunMasterSkillLevel: isMasterEligibleHero(heroId) ? 1 : undefined,
    masterRankOnlyLevel: undefined,
    attrKeywords: [],
    attrKeywordSpendGold: 0,
    critTraits: {},
    critSpendGold: 0,
    formationAcquisitionSlots: [null, null, null],
    elementLevel: 1,
    affection: 0,
    legendAwakened: false,
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
    equippedItems: {},
    baseSkillIds,
    gradeSkillSlots: { ...INITIAL_GRADE_SKILL_SLOTS },
    equippedSkillIds: [],
    learnedSkillIds: [],
    skillLevels: Object.fromEntries(baseSkillIds.map((s) => [s, 1])),
    activeTraits: [...tpl.innateTraits],
    awakenedTraitUnlocked: false,
    battlesWon: 0,
    kills: 0,
    formationId: 'PURSUIT',
    loyalty: 75,
    domesticProfile: createDefaultHeroDomesticProfile(),
  });
}

function buildAutoFormationSlots(roster: Record<string, HeroInstance>, priorityIds?: string[]): FormationSlot[] {
  const allIds = priorityIds
    ? [...new Set([...priorityIds, ...Object.keys(roster)])].filter((id) => Boolean(roster[id]))
    : Object.keys(roster);

  const slots: FormationSlot[] = [];
  const halfSlots = Math.ceil(MAX_DEPLOY_UNITS / 2);
  const frontTaken = Array.from({ length: halfSlots }, () => false);
  const backTaken = Array.from({ length: halfSlots }, () => false);

  for (const hid of allIds.slice(0, MAX_DEPLOY_UNITS)) {
    const hero = roster[hid];
    if (!hero) continue;
    const pref = TROOP_CLASSES[hero.troopClass].recommendedRow;
    let placed = false;

    if (pref === 'FRONT') {
      const idx = frontTaken.findIndex((t) => !t);
      if (idx !== -1) {
        frontTaken[idx] = true;
        slots.push({ heroId: hid, row: 'FRONT', lane: idx });
        placed = true;
      }
    } else {
      const idx = backTaken.findIndex((t) => !t);
      if (idx !== -1) {
        backTaken[idx] = true;
        slots.push({ heroId: hid, row: 'BACK', lane: idx });
        placed = true;
      }
    }

    if (!placed) {
      const fIdx = frontTaken.findIndex((t) => !t);
      if (fIdx !== -1) {
        frontTaken[fIdx] = true;
        slots.push({ heroId: hid, row: 'FRONT', lane: fIdx });
      } else {
        const bIdx = backTaken.findIndex((t) => !t);
        if (bIdx !== -1) {
          backTaken[bIdx] = true;
          slots.push({ heroId: hid, row: 'BACK', lane: bIdx });
        }
      }
    }
  }
  return slots;
}

function createEmptySave(): GameSaveState {
  const today = getTodayDateKey();
  return {
    started: false,
    day: 1,
    canAdvanceDay: false,
    gold: 750,
    fame: 60,
    wood: 85,
    iron: 65,
    stone: 75,
    refinementStones: 6,
    classManuals: 2,
    giftWine: 3,
    recruitTickets: 5,
    promotionSeals: 4,
    lastSupplyCheckDate: today,
    lastSupplyClaimDate: null,
    accumulatedSupplyDays: 1,
    heroMaterials: {},
    gachaPityCount: 0,
    gachaHighPityCount: 0,
    gachaHistory: [],
    masterBooks: 500,
    warlordFactionTokens: 1,
    citadelMasterForgeInvestment: 0,
    masterTreasureMaterials: {},
    masterTreasures: [],
    equippedMasterTreasures: {},
    citadelWorkshopMaterials: {},
    citadelAffairsUsed: {},
    citadelCouncilUsed: {},
    citadelAssignments: {},
    citadelCouncilStrategistId: undefined,
    citadelPublicOrder: 75,
    citadelPopularSupport: 75,
    citadelChronicle: [
      {
        id: 'init_citadel_1',
        day: 1,
        title: '치소 정청 개청',
        detail: '치소 내정과 삼군 군비 정비를 개시했습니다. 각 시설에 관원을 배속하면 효율이 크게 오릅니다.',
        tone: 'INFO',
      },
    ],
    buildings: { ...DEFAULT_BUILDINGS },
    citadelPolicy: 'BALANCED',
    formationLevels: { ...DEFAULT_FORMATION_LEVELS },
    formationDoctrineBooks: 60,
    formationDoctrineStates: {},
    roster: {},
    deployedIds: [],
    formationId: 'PURSUIT',
    formationSlots: [],
    inventory: [],
    bonds: createInitialBonds(),
    unlockedSkillBooks: [],
    storedSkillBooks: {},
    gradeSlotItems: { COMMON: 0, ADVANCED: 0, RARE: 0 },
    storedTrainingSkillBooks: {},
    rouletteFeaturedItemIds: pickRouletteFeaturedItems(),
    trainingGachaPullCount: 0,
    dismantledSkillFragments: 0,
    droppedMilitaryBooks: { LOW: 1, MID: 0, HIGH: 0, LEGEND: 0 },
    specialRegiments: normalizeSpecialRegiments({}),
    strategicFlags: normalizeStrategicFlags({}),
    warArts: normalizeWarArts({}),
    commandSeals: normalizeCommandSeals({}),
    masterEmblems: normalizeMasterEmblemsState(undefined),
    specialTalismans: normalizeSpecialTalismansState(undefined),
    sacredRelics: normalizeSacredRelicsState(undefined),
    seasonalEvents: normalizeSeasonalEventsState(undefined),
    paladinSanctuary: createDefaultPaladinSanctuaryState(),
    legendarySecretArts: createDefaultLegendarySecretArtsState(),
    horses: [],
    horseItems: normalizeHorseItems(undefined),
    orbBag: normalizeOrbBag(),
    activeCitadelEdicts: [],
    citadelReadinessStance: 'NORMAL_GARRISON',
    activeCitadelStratagemOp: null,
    citadelDiplomacyUsedToday: false,
    highestTowerFloor: 0,
    towerClaimedFloors: [],
    dailySweepsUsed: 0,
    clearedDifficulties: [],
    totalBattles: 0,
    totalVictories: 0,
    totalKills: 0,
    highestDifficultyCleared: 0,
    battleHistory: [],
    dailyQuests: createEmptyDailyQuestState(),
    claimedAchievementIds: [],
    strategyTechLevels: {},
    strategyTechOfficers: [null, null],
    conqueredProvinceIds: [],
    provinceStates: {},
    rebelliousProvinceIds: [],
    worldBossPoints: 0,
    worldBossWins: 0,
    claimedWorldBossMilestones: [],
    worldBossAttemptsToday: 0,
    pendingImperialEventId: IMPERIAL_EVENT_DEFS[0].id,
    imperialEventsResolved: 0,
    claimedCitadelMilestones: [],
    citadelTaxLevyUsedToday: false,
    citadelReliefUsedToday: false,
    citadelDefenseDoneToday: false,
    formationPresets: {},
    citadelDispatches: [],
    lastArenaRewardDay: 0,
    claimedAffectionRewardKeys: [],
    lastJointTrainingDay: 0,
    trainingTokens: 0,
    trainingSupplies: {},
    activeTrainingSupplyId: null,
    trainingBattlefieldClears: {},
    trainingMasteryClaims: [],
    dailyTrainingDrills: createEmptyDailyTrainingDrills(),
    trainingDummyRecords: { totalHits: 0, bestSingleHit: 0, totalKnockdowns: 0 },
    trainingSeasonState: createDefaultTrainingSeasonState({}, []),
    trainingNurtureInventory: createDefaultTrainingNurtureInventory(),
    trainingGlobalUnlocks: { rpgTraitsGlobal: false, statShopGlobal: false },
    rpgTraitLevels: {},
    heroStatShopLevels: {},
    unlockedFormations: [...STARTER_UNLOCKED_FORMATIONS],
    formationFragments: 0,
    formationGrades: {},
    geukUnlockedFormations: [],
    formationWeaponGeuksal: {},
    diplomacy: createInitialDiplomacyState(1),
    familyChronicle: createInitialFamilyChronicle(),
    food: 240,
    herbs: 20,
    expeditionRationMode: 'STANDARD',
    weaponCraftMaterials: {},
    formationWeaponLevels: {},
    citadelFacilityOpsUsed: {},
    citadelFacilityMastery: {},
    citadelActiveIncidentId: CITADEL_RPG_INCIDENTS[0].id,
    citadelIncidentResolvedToday: false,
    duelClearedStages: [],
    duelDailyWinsToday: 0,
    duelTotalWins: 0,
    threeExcellencies: createDefaultThreeExcellencies(),
    warChronicle: [],
    commanderTacticUsageCount: 0,
    soundMuted: false,
    missionsSeed: 1,
    saveSchemaVersion: 3,
    nationalPolicyId: 'ENCOURAGE_FARMING',
    nationalPolicyCooldownDays: 0,
    nationalPolicyEnactedDay: 1,
    taxRateTier: 'NORMAL',
    monarchHeroId: null,
    chancellorHeroId: null,
    nationalPopulation: 18000,
    nationalMilitary: normalizeNationalMilitary({
      buildings: { ...DEFAULT_BUILDINGS },
      conqueredProvinceIds: [],
      provinceStates: {},
      rebelliousProvinceIds: [],
      roster: {},
      nationalPolicyId: 'ENCOURAGE_FARMING',
      food: 240,
    }),
    transcendentTrialsCleared: [],
    itemEconomy: createDefaultItemEconomyState(1),
    pets: createInitialPetSystemState(),
    gukgiBenefitLevels: {},
    caravanGuild: createDefaultCaravanGuildState(1),
    stableFeedStorage: createDefaultStableFeedStorage(1),
    chisoIndustry: createDefaultChisoIndustryState(1),
    jinhaeNamMokCount: 0,
    jinhaeChangryongUpgraded: false,
    rouletteSpinCount: 0,
    militaryFund: INITIAL_MILITARY_FUND,
    munitions: INITIAL_MUNITIONS,
    lastFinanceSettleDay: 1,
    financeLedger: [],
    financeShortageState: {
      stipendShortageDays: 0,
      supplyShortageDays: 0,
    },
  };
}

function hydrateParsedSave(parsed: Partial<GameSaveState>): GameSaveState {
  const base = createEmptySave();

    const LEGACY_CLASS_MIGRATION: Record<string, TroopClassId> = {
      cavalry: 'light_cavalry',
      tiger_cavalry: 'heavy_cavalry',
      cheongnyong_gisa: 'heavy_cavalry',
      guardian: 'shield_infantry',
      peerless_blade: 'blade_infantry',
      geuksalgeuk: 'blade_infantry',
      hamjin: 'halberdier',
      seondeung_sa: 'halberdier',
      baekui_changbyeong: 'halberdier',
      white_horse: 'crossbowman',
      hyohui_archers: 'crossbowman',
      shin_guno: 'crossbowman',
      crouching_sage: 'strategist',
      cheonsa_bokryong: 'siege',
    };
    const normalizeTroopClass = (cls: string | undefined, fallback: TroopClassId): TroopClassId => {
      if (cls && cls in TROOP_CLASSES) return cls as TroopClassId;
      if (cls && LEGACY_CLASS_MIGRATION[cls]) return LEGACY_CLASS_MIGRATION[cls];
      return fallback;
    };

    const nextInventory = dedupeAndSanitizeInventory(parsed.inventory);
    const rawEquippedByHero: Record<string, HeroInstance['equippedItems'] | undefined> = {};
    const rawRosterPre = parsed.roster ?? {};
    for (const [hid, h] of Object.entries(rawRosterPre)) {
      if (HERO_TEMPLATES[hid] && h) {
        rawEquippedByHero[hid] = h.equippedItems;
      }
    }
    const sanitizedEquippedMap = sanitizeEquippedItemsForRoster(
      rawEquippedByHero,
      nextInventory,
      canHeroUseExclusiveItem
    );

    const rawRoster = parsed.roster ?? {};
    const hydratedRoster: Record<string, HeroInstance> = {};
    for (const [hid, h] of Object.entries(rawRoster)) {
      const tpl = HERO_TEMPLATES[hid];
      if (!tpl || !h) continue;
      const safeTroopClass = normalizeTroopClass(h.troopClass, tpl.defaultClass);
      const safeUnlockedClasses = Array.from(
        new Set([
          tpl.defaultClass,
          safeTroopClass,
          ...(Array.isArray(h.unlockedClasses)
            ? h.unlockedClasses.map((c) => normalizeTroopClass(c, tpl.defaultClass))
            : []),
        ])
      );
      const eq: HeroInstance['equippedItems'] = sanitizedEquippedMap[hid] ?? {};
      const rawTier = typeof h.promotionTier === 'number' ? h.promotionTier : 0;
      const maxTier = tpl.baseGrade === 'UR' ? 6 : tpl.baseGrade === 'EX' ? 5 : 4;
      const safeTier = Math.max(0, Math.min(maxTier, rawTier)) as HeroInstance['promotionTier'];
      const gongsunMasterRank = isMasterEligibleHero(hid)
        ? getGongsunMasterRank({ id: hid, gongsunMasterRank: h.gongsunMasterRank })
        : undefined;
      const gongsunMasterSkillLevel = isMasterEligibleHero(hid)
        ? getGongsunMasterSkillLevel({
            id: hid,
            gongsunMasterRank,
            gongsunMasterSkillLevel: h.gongsunMasterSkillLevel,
          })
        : undefined;
      const baseSkillIds = normalizeHeroBaseSkills({
        id: hid,
        troopClass: safeTroopClass,
        baseSkillIds: h.baseSkillIds,
      });
      const nextGradeSkillSlots = normalizeHeroGradeSkillSlots(h.gradeSkillSlots);
      const hasMigratedBase = Array.isArray(h.baseSkillIds) && h.baseSkillIds.length > 0;
      const startingSet = new Set(tpl.startingSkills ?? []);
      const baseSet = new Set(baseSkillIds);
      const rawLearned = migrateSkillIdArray(h.learnedSkillIds, SKILLS, []);
      const rawEquipped = migrateSkillIdArray(h.equippedSkillIds, SKILLS, []);
      const nextLearned = rawLearned.filter((sid) => {
        if (baseSet.has(sid)) return false;
        if (!getSkillGradeTier(sid)) return false;
        if (!hasMigratedBase && startingSet.has(sid)) return false;
        return true;
      });
      const nextEquipped = rawEquipped
        .filter((sid) => nextLearned.includes(sid))
        .slice(0, MAX_EQUIPPED_SKILLS);
      const nextSkillLevels = migrateSkillLevelRecord(h.skillLevels, SKILLS);

      const {
        classVariantLevels: _legacyVar,
        equippedSpecialTroopId: _legacySpId,
        specialTroopLevels: _legacySpLv,
        equippedBookIds: _legacyEqBooks,
        bookLevels: _legacyBookLvs,
        masterGrade: _legacyMasterGrade,
        zhaoyunMasterGrade: _legacyZyMasterGrade,
        unlockedMasterFeatureIds: _legacyMasterFeatures,
        ...cleanHeroFields
      } = h as HeroInstance & {
        classVariantLevels?: unknown;
        equippedSpecialTroopId?: unknown;
        specialTroopLevels?: unknown;
        equippedBookIds?: unknown;
        bookLevels?: unknown;
        masterGrade?: unknown;
        zhaoyunMasterGrade?: unknown;
        unlockedMasterFeatureIds?: unknown;
      };

      hydratedRoster[hid] = sanitizeHeroSkillIsolation(
        syncAutoUnlockedNurtureSkills({
          ...cleanHeroFields,
          troopClass: safeTroopClass,
          unlockedClasses: safeUnlockedClasses,
          unspentPoints: 0,
          baseSkillIds,
          gradeSkillSlots: nextGradeSkillSlots,
          learnedSkillIds: nextLearned,
          equippedSkillIds: nextEquipped,
          skillLevels: nextSkillLevels,
          promotionTier: safeTier,
          gongsunMasterRank,
          gongsunMasterSkillLevel,
          masterRankOnlyLevel: undefined,
          attrKeywords: Array.isArray(h.attrKeywords) ? h.attrKeywords.slice(0, 6) : [],
          attrKeywordSpendGold:
            typeof h.attrKeywordSpendGold === 'number' && Number.isFinite(h.attrKeywordSpendGold)
              ? Math.max(0, Math.floor(h.attrKeywordSpendGold))
              : 0,
          critTraits: h.critTraits && typeof h.critTraits === 'object' ? { ...h.critTraits } : {},
          critSpendGold:
            typeof h.critSpendGold === 'number' && Number.isFinite(h.critSpendGold)
              ? Math.max(0, Math.floor(h.critSpendGold))
              : 0,
          formationAcquisitionSlots: (() => {
            if (Array.isArray(h.formationAcquisitionSlots) && h.formationAcquisitionSlots.length === 3) {
              return h.formationAcquisitionSlots.map((fid) =>
                fid && fid in FORMATIONS ? fid : null
              ) as [FormationId | null, FormationId | null, FormationId | null];
            }
            return [null, null, null] as [FormationId | null, FormationId | null, FormationId | null];
          })(),
          elementLevel: typeof h.elementLevel === 'number' ? Math.max(1, Math.min(5, h.elementLevel)) : 1,
          affection:
            typeof h.affection === 'number'
              ? Math.max(0, Math.min(getHeroAffectionCap(hid), h.affection))
              : 0,
          bookExp: typeof h.bookExp === 'number' ? Math.max(0, h.bookExp) : 0,
          bookBonusStats: {
            str: h.bookBonusStats?.str ?? 0,
            int: h.bookBonusStats?.int ?? 0,
            ldr: h.bookBonusStats?.ldr ?? 0,
            agi: h.bookBonusStats?.agi ?? 0,
          },
          orbBonusStats: getHeroOrbBonusStats(h),
          legendAwakened: false,
          equippedItems: eq,
          extraFormationId:
            h.extraFormationId && h.extraFormationId !== 'PURSUIT' && h.extraFormationId in FORMATIONS
              ? h.extraFormationId
              : undefined,
          formationId: resolveHeroEffectiveFormation({
            formationId: h.formationId,
            extraFormationId:
              h.extraFormationId && h.extraFormationId !== 'PURSUIT' && h.extraFormationId in FORMATIONS
                ? h.extraFormationId
                : undefined,
            formationAcquisitionSlots:
              Array.isArray(h.formationAcquisitionSlots) && h.formationAcquisitionSlots.length === 3
                ? (h.formationAcquisitionSlots.map((fid) =>
                    fid && fid in FORMATIONS ? fid : null
                  ) as [FormationId | null, FormationId | null, FormationId | null])
                : [null, null, null],
          }),
          ...(h.constellation &&
          h.constellation.path in CONSTELLATION_PATH_DEFS
            ? {
                constellation: {
                  path: h.constellation.path,
                  rank: Math.max(
                    0,
                    Math.min(MAX_CONSTELLATION_RANK, Math.floor(h.constellation.rank ?? 0))
                  ),
                },
              }
            : {}),
          trainingGlobalUnlockedSkillIds: Array.isArray(h.trainingGlobalUnlockedSkillIds)
            ? Array.from(
                new Set(
                  h.trainingGlobalUnlockedSkillIds.filter(
                    (sid): sid is string => typeof sid === 'string' && TRAINING_GROUND_SKILL_IDS.includes(sid)
                  )
                )
              )
            : [],
          trainingFormationLevels: (() => {
            const out: Partial<Record<FormationId, number>> = {};
            const rawMap = h.trainingFormationLevels;
            if (rawMap && typeof rawMap === 'object') {
              for (const fid of FORMATION_GRID_ORDER) {
                const lv = Number(rawMap[fid] ?? 0);
                if (Number.isFinite(lv) && lv > 0) {
                  out[fid] = Math.min(MAX_TRAINING_FORMATION_LEVEL, Math.floor(lv));
                }
              }
            }
            return out;
          })(),
          trainingGlobalUnlockedFormations: Array.isArray(h.trainingGlobalUnlockedFormations)
            ? Array.from(
                new Set(
                  h.trainingGlobalUnlockedFormations.filter(
                    (fid): fid is FormationId => typeof fid === 'string' && fid in FORMATIONS
                  )
                )
              )
            : [],
          trainingAttrCounts: (() => {
            const out: Partial<Record<TrainingAttrStatKey, number>> = {};
            const raw = h.trainingAttrCounts;
            if (raw && typeof raw === 'object') {
              for (const k of ['ldr', 'str', 'int', 'agi', 'aff'] as const) {
                const v = Number(raw[k] ?? 0);
                if (Number.isFinite(v) && v > 0) {
                  out[k] = Math.min(MAX_TRAINING_ATTR_RAISE_COUNT, Math.floor(v));
                }
              }
            }
            return out;
          })(),
          trainingAttrBonusStats: (() => {
            const raw = h.trainingAttrBonusStats;
            if (!raw || typeof raw !== 'object') return {};
            const out: Partial<CoreStats> & { aff?: number } = {};
            for (const k of ['ldr', 'str', 'int', 'agi', 'aff'] as const) {
              const v = Number(raw[k] ?? 0);
              if (Number.isFinite(v) && v > 0) out[k] = Math.floor(v);
            }
            return out;
          })(),
          trainingAttrGlobalUnlocked: (() => {
            const raw = h.trainingAttrGlobalUnlocked;
            if (!raw || typeof raw !== 'object') return {};
            const out: Partial<Record<TrainingAttrUnlockKey, boolean>> = {};
            for (const k of ['ldr', 'str', 'int', 'agi', 'aff', 'fame', 'exp'] as const) {
              if (raw[k]) out[k] = true;
            }
            return out;
          })(),
          trainingFameLevel:
            typeof h.trainingFameLevel === 'number' && Number.isFinite(h.trainingFameLevel)
              ? Math.max(1, Math.floor(h.trainingFameLevel))
              : 1,
          trainingFameExp:
            typeof h.trainingFameExp === 'number' && Number.isFinite(h.trainingFameExp)
              ? Math.max(0, Math.floor(h.trainingFameExp))
              : 0,
          trainingExpBonus:
            typeof h.trainingExpBonus === 'number' && Number.isFinite(h.trainingExpBonus)
              ? Math.max(0, Math.floor(h.trainingExpBonus))
              : 0,
          ...(h.transcendentAwakening?.awakened
            ? {
                transcendentAwakening: {
                  awakened: true,
                  tier: Math.max(1, Math.min(3, Math.floor(h.transcendentAwakening.tier ?? 1))) as 1 | 2 | 3,
                  pathLabel:
                    typeof h.transcendentAwakening.pathLabel === 'string' && h.transcendentAwakening.pathLabel
                      ? h.transcendentAwakening.pathLabel
                      : getTranscendentTierLabel(
                          Math.max(1, Math.min(3, Math.floor(h.transcendentAwakening.tier ?? 1))) as 1 | 2 | 3
                        ),
                  unlockedDay:
                    typeof h.transcendentAwakening.unlockedDay === 'number'
                      ? h.transcendentAwakening.unlockedDay
                      : 1,
                  resolvedTrialIds: Array.isArray(h.transcendentAwakening.resolvedTrialIds)
                    ? h.transcendentAwakening.resolvedTrialIds.filter((s): s is string => typeof s === 'string')
                    : [],
                },
              }
            : {}),
          loyalty:
            typeof h.loyalty === 'number' && Number.isFinite(h.loyalty)
              ? Math.max(0, Math.min(100, Math.round(h.loyalty)))
              : 75,
          domesticProfile: normalizeHeroDomesticProfile(h.domesticProfile),
          ...(h.officialOfficeId ? { officialOfficeId: h.officialOfficeId } : {}),
        }),
        nextInventory
      );
    }

    const formationSlots =
      Array.isArray(parsed.formationSlots) && parsed.formationSlots.length > 0
        ? parsed.formationSlots.filter((s) => Boolean(hydratedRoster[s.heroId])).slice(0, MAX_DEPLOY_UNITS)
        : buildAutoFormationSlots(hydratedRoster, parsed.deployedIds);

    const mergedBonds = { ...createInitialBonds(), ...parsed.bonds };
    for (const [pk, canonical] of Object.entries(HISTORICAL_BONDS)) {
      const existing = mergedBonds[pk];
      if (existing) {
        mergedBonds[pk] = {
          ...existing,
          category: canonical.category,
          title: canonical.title,
          bonusLabel: canonical.bonusLabel,
          isHistoricalRival: canonical.isRival,
        };
      }
    }

    const merged: GameSaveState = {
      ...base,
      ...parsed,
      canAdvanceDay: Boolean(parsed.canAdvanceDay),
      gold: sanitizeNonNegInt(parsed.gold, base.gold),
      fame: sanitizeNonNegInt(parsed.fame, base.fame),
      classManuals: sanitizeNonNegInt(parsed.classManuals, base.classManuals),
      giftWine: sanitizeNonNegInt(parsed.giftWine, base.giftWine),
      refinementStones: sanitizeNonNegInt(parsed.refinementStones, base.refinementStones),
      wood: sanitizeNonNegInt(parsed.wood, base.wood),
      iron: sanitizeNonNegInt(parsed.iron, base.iron),
      stone: sanitizeNonNegInt(parsed.stone, base.stone),
      recruitTickets: sanitizeNonNegInt(parsed.recruitTickets, base.recruitTickets),
      promotionSeals: sanitizeNonNegInt(parsed.promotionSeals, base.promotionSeals),
      lastSupplyCheckDate: parsed.lastSupplyCheckDate ?? base.lastSupplyCheckDate,
      lastSupplyClaimDate: parsed.lastSupplyClaimDate ?? null,
      accumulatedSupplyDays: sanitizeNonNegInt(parsed.accumulatedSupplyDays, base.accumulatedSupplyDays),
      heroMaterials: { ...(parsed.heroMaterials ?? {}) },
      collectionState: normalizeUnifiedCollectionState(
        parsed.collectionState,
        hydratedRoster,
        parsed.bonds
      ),
      gachaPityCount: sanitizeNonNegInt(parsed.gachaPityCount, 0),
      gachaHighPityCount: sanitizeNonNegInt(parsed.gachaHighPityCount, 0),
      gachaHistory: Array.isArray(parsed.gachaHistory) ? parsed.gachaHistory.slice(0, 50) : [],
      masterBooks: sanitizeNonNegInt(parsed.masterBooks, base.masterBooks),
      warlordFactionTokens:
        typeof parsed.warlordFactionTokens === 'number'
          ? Math.max(0, parsed.warlordFactionTokens)
          : base.warlordFactionTokens,
      citadelAffairsUsed:
        parsed.citadelAffairsUsed && typeof parsed.citadelAffairsUsed === 'object'
          ? { ...parsed.citadelAffairsUsed }
          : {},
      citadelCouncilUsed:
        parsed.citadelCouncilUsed && typeof parsed.citadelCouncilUsed === 'object'
          ? { ...parsed.citadelCouncilUsed }
          : {},
      citadelAssignments: (() => {
        const out: Partial<Record<BuildingId, string>> = {};
        const seen = new Set<string>();
        const rawAssign = parsed.citadelAssignments ?? {};
        for (const bid of Object.keys(CASTLE_BUILDINGS) as BuildingId[]) {
          const hid = rawAssign[bid];
          if (hid && hydratedRoster[hid] && !seen.has(hid)) {
            out[bid] = hid;
            seen.add(hid);
          }
        }
        return out;
      })(),
      citadelCouncilStrategistId:
        parsed.citadelCouncilStrategistId && hydratedRoster[parsed.citadelCouncilStrategistId]
          ? parsed.citadelCouncilStrategistId
          : undefined,
      citadelPublicOrder:
        typeof parsed.citadelPublicOrder === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsed.citadelPublicOrder)))
          : 75,
      citadelPopularSupport:
        typeof parsed.citadelPopularSupport === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsed.citadelPopularSupport)))
          : 75,
      citadelChronicle: Array.isArray(parsed.citadelChronicle)
        ? parsed.citadelChronicle.slice(0, 8)
        : base.citadelChronicle,
      citadelWorkshopMaterials: (() => {
        const rawMats = (parsed.citadelWorkshopMaterials ?? {}) as Record<string, unknown>;
        const out: Partial<Record<CitadelWorkshopMaterialId, number>> = {};
        for (const mat of CITADEL_WORKSHOP_MATERIALS) {
          const v = Number(rawMats[mat.id] ?? 0);
          if (Number.isFinite(v) && v > 0) out[mat.id] = Math.floor(v);
        }
        return out;
      })(),
      buildings: normalizeCitadelBuildings(parsed.buildings),
      citadelPolicy: CITADEL_POLICIES.some((p) => p.id === parsed.citadelPolicy)
        ? (parsed.citadelPolicy as CitadelPolicyId)
        : 'BALANCED',
      formationLevels: { ...DEFAULT_FORMATION_LEVELS, ...(parsed.formationLevels ?? {}) },
      droppedMilitaryBooks: {
        LOW: 0,
        MID: 0,
        HIGH: 0,
        LEGEND: 0,
        ...(parsed.droppedMilitaryBooks ?? {}),
      },
      specialRegiments: normalizeSpecialRegiments(
        parsed.specialRegiments,
        new Set(Object.keys(hydratedRoster))
      ),
      strategicFlags: normalizeStrategicFlags(
        parsed.strategicFlags,
        new Set(Object.keys(hydratedRoster))
      ),
      warArts: normalizeWarArts(parsed.warArts, new Set(Object.keys(hydratedRoster))),
      commandSeals: normalizeCommandSeals(
        parsed.commandSeals,
        new Set(Object.keys(hydratedRoster))
      ),
      masterEmblems: normalizeMasterEmblemsState(parsed.masterEmblems),
      specialTalismans: normalizeSpecialTalismansState(parsed.specialTalismans),
      sacredRelics: normalizeSacredRelicsState(parsed.sacredRelics),
      seasonalEvents: normalizeSeasonalEventsState(parsed.seasonalEvents),
      citadelMasterForgeInvestment:
        typeof parsed.citadelMasterForgeInvestment === 'number' &&
        Number.isFinite(parsed.citadelMasterForgeInvestment)
          ? Math.max(
              0,
              Math.min(
                MAX_CITADEL_MASTER_FORGE_INVESTMENT,
                Math.floor(parsed.citadelMasterForgeInvestment)
              )
            )
          : 0,
      masterTreasureMaterials: (() => {
        const raw = (parsed.masterTreasureMaterials ?? {}) as Record<string, unknown>;
        const out: Partial<Record<MasterTreasureMaterialId, number>> = {};
        for (const mid of Object.keys(MASTER_TREASURE_MATERIALS) as MasterTreasureMaterialId[]) {
          const v = Number(raw[mid] ?? 0);
          if (Number.isFinite(v) && v > 0) out[mid] = Math.floor(v);
        }
        return out;
      })(),
      masterTreasures: (() => {
        const validSlots = new Set<MasterTreasureSlotId>(['myeonggeom', 'gitteol', 'bomu', 'mokgeori']);
        const rawList = Array.isArray(parsed.masterTreasures) ? parsed.masterTreasures : [];
        const out: MasterTreasureInstance[] = [];
        for (const t of rawList) {
          if (!t || typeof t !== 'object' || typeof t.instanceId !== 'string' || !validSlots.has(t.slotId)) {
            continue;
          }
          const rawStats = (t.stats ?? {}) as Partial<MasterTreasureInstance['stats']>;
          const rawTier = typeof t.qualityTier === 'number' && Number.isFinite(t.qualityTier)
            ? Math.max(1, Math.min(5, Math.floor(t.qualityTier))) as 1 | 2 | 3 | 4 | 5
            : 1;
          out.push({
            instanceId: t.instanceId,
            slotId: t.slotId,
            name: typeof t.name === 'string' && t.name ? t.name : '명장 보물',
            qualityTier: rawTier,
            qualityLabel: typeof t.qualityLabel === 'string' && t.qualityLabel ? t.qualityLabel : '정품 (正品)',
            craftScore:
              typeof t.craftScore === 'number' && Number.isFinite(t.craftScore)
                ? Math.max(0, Math.floor(t.craftScore))
                : 0,
            enhancementLevel:
              typeof t.enhancementLevel === 'number' && Number.isFinite(t.enhancementLevel)
                ? Math.max(0, Math.min(MAX_MASTER_TREASURE_ENHANCE, Math.floor(t.enhancementLevel)))
                : 0,
            craftedAtCitadelLevel:
              typeof t.craftedAtCitadelLevel === 'number' && Number.isFinite(t.craftedAtCitadelLevel)
                ? Math.max(0, Math.floor(t.craftedAtCitadelLevel))
                : 0,
            craftedForgeInvestment:
              typeof t.craftedForgeInvestment === 'number' && Number.isFinite(t.craftedForgeInvestment)
                ? Math.max(0, Math.floor(t.craftedForgeInvestment))
                : 0,
            stats: {
              atk: Number(rawStats.atk ?? 0) || 0,
              mag: Number(rawStats.mag ?? 0) || 0,
              def: Number(rawStats.def ?? 0) || 0,
              magDef: Number(rawStats.magDef ?? 0) || 0,
              hp: Number(rawStats.hp ?? 0) || 0,
              str: Number(rawStats.str ?? 0) || 0,
              int: Number(rawStats.int ?? 0) || 0,
              ldr: Number(rawStats.ldr ?? 0) || 0,
              agi: Number(rawStats.agi ?? 0) || 0,
              crit: Number(rawStats.crit ?? 0) || 0,
              critDmgPct: Number(rawStats.critDmgPct ?? 0) || 0,
              evade: Number(rawStats.evade ?? 0) || 0,
              move: Number(rawStats.move ?? 0) || 0,
              startSp: Number(rawStats.startSp ?? 0) || 0,
              defPiercePct: Number(rawStats.defPiercePct ?? 0) || 0,
              dmgTakenReductionPct: Number(rawStats.dmgTakenReductionPct ?? 0) || 0,
              counterDmgPct: Number(rawStats.counterDmgPct ?? 0) || 0,
              lifestealPct: Number(rawStats.lifestealPct ?? 0) || 0,
              specialSkillPct: Number(rawStats.specialSkillPct ?? 0) || 0,
            },
          });
        }
        return out;
      })(),
      equippedMasterTreasures: (() => {
        const out: Partial<Record<MasterTreasureSlotId, string>> = {};
        const rawEq = parsed.equippedMasterTreasures;
        if (!rawEq || typeof rawEq !== 'object') return out;
        const validSlots: MasterTreasureSlotId[] = ['myeonggeom', 'gitteol', 'bomu', 'mokgeori'];
        const list = Array.isArray(parsed.masterTreasures) ? parsed.masterTreasures : [];
        for (const sid of validSlots) {
          const tid = (rawEq as Partial<Record<MasterTreasureSlotId, string>>)[sid];
          if (typeof tid === 'string' && list.some((t) => t && t.instanceId === tid && t.slotId === sid)) {
            out[sid] = tid;
          }
        }
        return out;
      })(),
      horses:
        parsed.horses === undefined
          ? base.horses
          : normalizeHorses(parsed.horses, new Set(Object.keys(hydratedRoster))),
      horseItems: normalizeHorseItems(parsed.horseItems),
      orbBag: normalizeOrbBag(parsed.orbBag),
      activeCitadelEdicts: Array.isArray(parsed.activeCitadelEdicts)
        ? parsed.activeCitadelEdicts
            .filter((id): id is CitadelEdictId => CITADEL_EDICTS.some((e) => e.id === id))
            .slice(0, 2)
        : [],
      citadelReadinessStance: CITADEL_READINESS_STANCES.some((s) => s.id === parsed.citadelReadinessStance)
        ? (parsed.citadelReadinessStance as CitadelReadinessStanceId)
        : 'NORMAL_GARRISON',
      activeCitadelStratagemOp: CITADEL_STRATAGEM_OPS.some((o) => o.id === parsed.activeCitadelStratagemOp)
        ? (parsed.activeCitadelStratagemOp as CitadelStratagemOpId)
        : null,
      citadelDiplomacyUsedToday: Boolean(parsed.citadelDiplomacyUsedToday),
      storedSkillBooks: migrateStoredSkillBooksRecord(parsed.storedSkillBooks, SKILLS),
      gradeSlotItems: normalizeGradeSlotItems(parsed.gradeSlotItems),
      storedTrainingSkillBooks: (() => {
        const out: Record<string, number> = {};
        const validSet = new Set(TRAINING_GROUND_SKILL_IDS);
        for (const [key, qty] of Object.entries(parsed.storedTrainingSkillBooks ?? {})) {
          if (typeof qty !== 'number' || qty <= 0) continue;
          const parsedKey = parseSkillBookKey(key);
          if (!parsedKey || !validSet.has(parsedKey.skillId)) continue;
          out[key] = (out[key] ?? 0) + Math.floor(qty);
        }
        return out;
      })(),
      rouletteFeaturedItemIds: (() => {
        const rawFeatured = parsed.rouletteFeaturedItemIds;
        if (
          Array.isArray(rawFeatured) &&
          rawFeatured.length === 2 &&
          ROULETTE_EXCLUSIVE_ITEM_IDS.includes(rawFeatured[0]) &&
          ROULETTE_EXCLUSIVE_ITEM_IDS.includes(rawFeatured[1]) &&
          rawFeatured[0] !== rawFeatured[1]
        ) {
          return [rawFeatured[0], rawFeatured[1]] as [string, string];
        }
        return pickRouletteFeaturedItems();
      })(),
      trainingGachaPullCount:
        typeof parsed.trainingGachaPullCount === 'number' && Number.isFinite(parsed.trainingGachaPullCount)
          ? Math.max(0, Math.floor(parsed.trainingGachaPullCount))
          : 0,
      unlockedSkillBooks: migrateSkillIdArray(parsed.unlockedSkillBooks, SKILLS, []),
      dismantledSkillFragments:
        typeof parsed.dismantledSkillFragments === 'number'
          ? Math.max(0, parsed.dismantledSkillFragments)
          : 0,
      inventory: nextInventory,
      roster: hydratedRoster,
      bonds: mergedBonds,
      formationId:
        parsed.formationId &&
        parsed.formationId in FORMATIONS &&
        (!Array.isArray(parsed.unlockedFormations) || parsed.unlockedFormations.includes(parsed.formationId))
          ? parsed.formationId
          : 'PURSUIT',
      formationSlots,
      deployedIds: formationSlots.map((s) => s.heroId),
      highestTowerFloor:
        typeof parsed.highestTowerFloor === 'number'
          ? Math.max(0, Math.min(30, Math.floor(parsed.highestTowerFloor)))
          : 0,
      towerClaimedFloors: Array.isArray(parsed.towerClaimedFloors)
        ? parsed.towerClaimedFloors.filter((n): n is number => typeof n === 'number')
        : [],
      dailySweepsUsed:
        typeof parsed.dailySweepsUsed === 'number'
          ? Math.max(0, Math.floor(parsed.dailySweepsUsed))
          : 0,
      clearedDifficulties: Array.isArray(parsed.clearedDifficulties)
        ? parsed.clearedDifficulties.filter((n): n is number => typeof n === 'number')
        : [],
      totalBattles: typeof parsed.totalBattles === 'number' ? Math.max(0, parsed.totalBattles) : 0,
      totalVictories:
        typeof parsed.totalVictories === 'number' ? Math.max(0, parsed.totalVictories) : 0,
      totalKills: typeof parsed.totalKills === 'number' ? Math.max(0, parsed.totalKills) : 0,
      highestDifficultyCleared:
        typeof parsed.highestDifficultyCleared === 'number'
          ? Math.max(0, parsed.highestDifficultyCleared)
          : 0,
      battleHistory: Array.isArray(parsed.battleHistory) ? parsed.battleHistory.slice(0, 25) : [],
      dailyQuests: normalizeDailyQuestState(parsed.dailyQuests),
      claimedAchievementIds: Array.isArray(parsed.claimedAchievementIds)
        ? parsed.claimedAchievementIds.filter((s): s is string => typeof s === 'string')
        : [],
      strategyTechLevels:
        parsed.strategyTechLevels && typeof parsed.strategyTechLevels === 'object'
          ? Object.fromEntries(
              Object.entries(parsed.strategyTechLevels).filter(
                ([k, v]) => typeof k === 'string' && typeof v === 'number' && v > 0
              )
            )
          : {},
      strategyTechOfficers: (() => {
        const raw = Array.isArray(parsed.strategyTechOfficers) ? parsed.strategyTechOfficers : [null, null];
        const first = typeof raw[0] === 'string' && hydratedRoster[raw[0]] ? raw[0] : null;
        const secondRaw = typeof raw[1] === 'string' && hydratedRoster[raw[1]] ? raw[1] : null;
        const second = secondRaw && secondRaw !== first ? secondRaw : null;
        return [first, second] as [string | null, string | null];
      })(),
      conqueredProvinceIds: Array.isArray(parsed.conqueredProvinceIds)
        ? Array.from(
            new Set(
              parsed.conqueredProvinceIds.filter(
                (id): id is string =>
                  typeof id === 'string' && PROVINCE_DEFS.some((p) => p.id === id)
              )
            )
          )
        : [],
      provinceStates: normalizeExtendedProvinceStates(
        Array.isArray(parsed.conqueredProvinceIds)
          ? parsed.conqueredProvinceIds.filter(
              (id): id is string =>
                typeof id === 'string' && PROVINCE_DEFS.some((p) => p.id === id)
            )
          : [],
        parsed.provinceStates,
        hydratedRoster
      ),
      rebelliousProvinceIds: Array.isArray(parsed.rebelliousProvinceIds)
        ? Array.from(
            new Set(
              parsed.rebelliousProvinceIds.filter(
                (id): id is string =>
                  typeof id === 'string' &&
                  Array.isArray(parsed.conqueredProvinceIds) &&
                  parsed.conqueredProvinceIds.includes(id)
              )
            )
          )
        : [],
      worldBossPoints:
        typeof parsed.worldBossPoints === 'number' ? Math.max(0, Math.floor(parsed.worldBossPoints)) : 0,
      worldBossWins:
        typeof parsed.worldBossWins === 'number' ? Math.max(0, Math.floor(parsed.worldBossWins)) : 0,
      claimedWorldBossMilestones: Array.isArray(parsed.claimedWorldBossMilestones)
        ? parsed.claimedWorldBossMilestones.filter((id): id is string => typeof id === 'string')
        : [],
      worldBossAttemptsToday:
        typeof parsed.worldBossAttemptsToday === 'number'
          ? Math.max(0, Math.floor(parsed.worldBossAttemptsToday))
          : 0,
      pendingImperialEventId:
        typeof parsed.pendingImperialEventId === 'string' ? parsed.pendingImperialEventId : null,
      imperialEventsResolved:
        typeof parsed.imperialEventsResolved === 'number'
          ? Math.max(0, Math.floor(parsed.imperialEventsResolved))
          : 0,
      claimedCitadelMilestones: Array.isArray(parsed.claimedCitadelMilestones)
        ? parsed.claimedCitadelMilestones.filter((id): id is string => typeof id === 'string')
        : [],
      citadelTaxLevyUsedToday: Boolean(parsed.citadelTaxLevyUsedToday),
      citadelReliefUsedToday: Boolean(parsed.citadelReliefUsedToday),
      citadelDefenseDoneToday: Boolean(parsed.citadelDefenseDoneToday),
      formationPresets: (() => {
        const out: Record<number, FormationPreset> = {};
        const raw = parsed.formationPresets;
        if (raw && typeof raw === 'object') {
          for (const key of [0, 1, 2] as const) {
            const p = (raw as Record<number, Partial<FormationPreset> | undefined>)[key];
            if (!p || typeof p !== 'object') continue;
            const fid = p.formationId && p.formationId in FORMATIONS ? p.formationId : mergedBaseFormationId(parsed.formationId);
            const rawSlots = Array.isArray(p.slots) ? p.slots : [];
            const validSlots = rawSlots
              .filter(
                (s): s is FormationSlot =>
                  Boolean(
                    s &&
                      typeof s.heroId === 'string' &&
                      hydratedRoster[s.heroId] &&
                      (s.row === 'FRONT' || s.row === 'BACK') &&
                      typeof s.lane === 'number'
                  )
              )
              .slice(0, MAX_DEPLOY_UNITS);
            const heroFormations: Record<string, FormationId> = {};
            if (p.heroFormations && typeof p.heroFormations === 'object') {
              for (const [hid, hFid] of Object.entries(p.heroFormations)) {
                if (hydratedRoster[hid] && hFid && hFid in FORMATIONS) {
                  heroFormations[hid] = hFid;
                }
              }
            }
            out[key] = {
              name: typeof p.name === 'string' && p.name.trim() ? p.name.trim() : `제${key + 1}진`,
              formationId: fid,
              slots: validSlots,
              heroFormations,
            };
          }
        }
        return out;
      })(),
      citadelDispatches: (() => {
        const validMissionIds = new Set(CITADEL_DISPATCH_DEFS.map((d) => d.id));
        const rawList = Array.isArray(parsed.citadelDispatches) ? parsed.citadelDispatches : [];
        const seenHeroes = new Set<string>();
        const out: CitadelDispatchSlot[] = [];
        for (const d of rawList) {
          if (
            !d ||
            typeof d.heroId !== 'string' ||
            !hydratedRoster[d.heroId] ||
            seenHeroes.has(d.heroId) ||
            !validMissionIds.has(d.missionId)
          ) {
            continue;
          }
          seenHeroes.add(d.heroId);
          out.push({
            missionId: d.missionId,
            heroId: d.heroId,
            assignedDay:
              typeof d.assignedDay === 'number' && Number.isFinite(d.assignedDay)
                ? Math.max(1, Math.floor(d.assignedDay))
                : typeof parsed.day === 'number'
                ? Math.max(1, Math.floor(parsed.day))
                : 1,
          });
          if (out.length >= 2) break;
        }
        return out;
      })(),
      lastArenaRewardDay:
        typeof parsed.lastArenaRewardDay === 'number' && Number.isFinite(parsed.lastArenaRewardDay)
          ? Math.max(0, Math.floor(parsed.lastArenaRewardDay))
          : 0,
      claimedAffectionRewardKeys: Array.isArray(parsed.claimedAffectionRewardKeys)
        ? parsed.claimedAffectionRewardKeys.filter((k): k is string => typeof k === 'string')
        : [],
      lastJointTrainingDay:
        typeof parsed.lastJointTrainingDay === 'number' && Number.isFinite(parsed.lastJointTrainingDay)
          ? Math.max(0, Math.floor(parsed.lastJointTrainingDay))
          : 0,
      trainingTokens:
        typeof parsed.trainingTokens === 'number' && Number.isFinite(parsed.trainingTokens)
          ? Math.max(0, Math.floor(parsed.trainingTokens))
          : 0,
      trainingSupplies:
        parsed.trainingSupplies && typeof parsed.trainingSupplies === 'object'
          ? { ...parsed.trainingSupplies }
          : {},
      activeTrainingSupplyId:
        parsed.activeTrainingSupplyId && parsed.activeTrainingSupplyId in TRAINING_SUPPLIES
          ? parsed.activeTrainingSupplyId
          : null,
      trainingBattlefieldClears:
        parsed.trainingBattlefieldClears && typeof parsed.trainingBattlefieldClears === 'object'
          ? { ...parsed.trainingBattlefieldClears }
          : {},
      trainingMasteryClaims: Array.isArray(parsed.trainingMasteryClaims)
        ? parsed.trainingMasteryClaims.filter((k): k is string => typeof k === 'string')
        : [],
      dailyTrainingDrills: normalizeDailyTrainingDrills(parsed.dailyTrainingDrills),
      trainingDummyRecords:
        parsed.trainingDummyRecords && typeof parsed.trainingDummyRecords === 'object'
          ? {
              totalHits: Math.max(0, Math.floor(parsed.trainingDummyRecords.totalHits ?? 0)),
              bestSingleHit: Math.max(0, Math.floor(parsed.trainingDummyRecords.bestSingleHit ?? 0)),
              totalKnockdowns: Math.max(0, Math.floor(parsed.trainingDummyRecords.totalKnockdowns ?? 0)),
            }
          : { totalHits: 0, bestSingleHit: 0, totalKnockdowns: 0 },
      rpgTraitLevels:
        parsed.rpgTraitLevels && typeof parsed.rpgTraitLevels === 'object'
          ? { ...parsed.rpgTraitLevels }
          : {},
      heroStatShopLevels:
        parsed.heroStatShopLevels && typeof parsed.heroStatShopLevels === 'object'
          ? { ...parsed.heroStatShopLevels }
          : {},
      unlockedFormations: Array.from(
        new Set<FormationId>([
          ...STARTER_UNLOCKED_FORMATIONS,
          ...(Array.isArray(parsed.unlockedFormations)
            ? parsed.unlockedFormations.filter((fid): fid is FormationId => fid in FORMATIONS)
            : []),
        ])
      ),
      formationFragments:
        typeof parsed.formationFragments === 'number' && Number.isFinite(parsed.formationFragments)
          ? Math.max(0, Math.floor(parsed.formationFragments))
          : 0,
      formationGrades: (() => {
        const out: Partial<Record<FormationId, FormationGradeTier>> = {};
        if (parsed.formationGrades && typeof parsed.formationGrades === 'object') {
          for (const [k, v] of Object.entries(parsed.formationGrades)) {
            if (k in FORMATIONS && (v === 'JIN' || v === 'GEUK')) {
              out[k as FormationId] = v;
            }
          }
        }
        return out;
      })(),
      geukUnlockedFormations: Array.isArray(parsed.geukUnlockedFormations)
        ? Array.from(
            new Set(
              parsed.geukUnlockedFormations.filter((fid): fid is FormationId => fid in FORMATIONS)
            )
          )
        : [],
      formationWeaponGeuksal: (() => {
        const out: Partial<Record<FormationWeaponId, boolean>> = {};
        if (parsed.formationWeaponGeuksal && typeof parsed.formationWeaponGeuksal === 'object') {
          for (const def of FORMATION_WEAPON_DEFS) {
            if (parsed.formationWeaponGeuksal[def.id]) out[def.id] = true;
          }
        }
        return out;
      })(),
      diplomacy: normalizeDiplomacyState(parsed.diplomacy, parsed.day ?? 1),
      familyChronicle: normalizeFamilyChronicle(
        parsed.familyChronicle && typeof parsed.familyChronicle === 'object'
          ? parsed.familyChronicle
          : undefined
      ),
      food:
        typeof parsed.food === 'number' && Number.isFinite(parsed.food)
          ? Math.max(0, Math.floor(parsed.food))
          : base.food ?? 240,
      herbs:
        typeof parsed.herbs === 'number' && Number.isFinite(parsed.herbs)
          ? Math.max(0, Math.floor(parsed.herbs))
          : base.herbs ?? 20,
      expeditionRationMode:
        parsed.expeditionRationMode === 'FRUGAL' ||
        parsed.expeditionRationMode === 'STANDARD' ||
        parsed.expeditionRationMode === 'ABUNDANT'
          ? parsed.expeditionRationMode
          : 'STANDARD',
      weaponCraftMaterials: (() => {
        const rawMats = (parsed.weaponCraftMaterials ?? {}) as Record<string, unknown>;
        const out: Partial<Record<WeaponCraftMaterialId, number>> = {};
        for (const mid of WEAPON_CRAFT_MATERIAL_IDS) {
          const v = Number(rawMats[mid] ?? 0);
          if (Number.isFinite(v) && v > 0) out[mid] = Math.floor(v);
        }
        return out;
      })(),
      formationWeaponLevels: (() => {
        const rawLv = (parsed.formationWeaponLevels ?? {}) as Record<string, unknown>;
        const out: Partial<Record<FormationWeaponId, number>> = {};
        for (const def of FORMATION_WEAPON_DEFS) {
          const v = Number(rawLv[def.id] ?? 0);
          if (Number.isFinite(v) && v > 0) {
            out[def.id] = Math.max(0, Math.min(def.maxLevel, Math.floor(v)));
          }
        }
        return out;
      })(),
      citadelFacilityOpsUsed:
        parsed.citadelFacilityOpsUsed && typeof parsed.citadelFacilityOpsUsed === 'object'
          ? { ...parsed.citadelFacilityOpsUsed }
          : {},
      citadelFacilityMastery:
        parsed.citadelFacilityMastery && typeof parsed.citadelFacilityMastery === 'object'
          ? { ...parsed.citadelFacilityMastery }
          : {},
      citadelActiveIncidentId:
        typeof parsed.citadelActiveIncidentId === 'string' &&
        CITADEL_RPG_INCIDENTS.some((inc) => inc.id === parsed.citadelActiveIncidentId)
          ? parsed.citadelActiveIncidentId
          : CITADEL_RPG_INCIDENTS[0].id,
      citadelIncidentResolvedToday: Boolean(parsed.citadelIncidentResolvedToday),
      duelClearedStages: Array.isArray(parsed.duelClearedStages)
        ? Array.from(
            new Set(
              parsed.duelClearedStages.filter(
                (sid): sid is string =>
                  typeof sid === 'string' && DUEL_STAGES.some((st) => st.id === sid)
              )
            )
          )
        : [],
      duelDailyWinsToday:
        typeof parsed.duelDailyWinsToday === 'number' && Number.isFinite(parsed.duelDailyWinsToday)
          ? Math.max(0, Math.floor(parsed.duelDailyWinsToday))
          : 0,
      duelTotalWins:
        typeof parsed.duelTotalWins === 'number' && Number.isFinite(parsed.duelTotalWins)
          ? Math.max(0, Math.floor(parsed.duelTotalWins))
          : 0,
      threeExcellencies: normalizeThreeExcellencies(parsed.threeExcellencies),
      commanderTacticUsageCount:
        typeof parsed.commanderTacticUsageCount === 'number' &&
        Number.isFinite(parsed.commanderTacticUsageCount)
          ? Math.max(0, Math.floor(parsed.commanderTacticUsageCount))
          : 0,
      warChronicle: Array.isArray(parsed.warChronicle) ? parsed.warChronicle.slice(0, 80) : [],
      formationDoctrineBooks:
        typeof parsed.formationDoctrineBooks === 'number' &&
        Number.isFinite(parsed.formationDoctrineBooks)
          ? Math.max(0, Math.floor(parsed.formationDoctrineBooks))
          : (base.formationDoctrineBooks ?? 60),
      formationDoctrineStates: (() => {
        const out: Partial<Record<FormationId, FormationDoctrineProgress>> = {};
        const raw = parsed.formationDoctrineStates;
        if (raw && typeof raw === 'object') {
          for (const [k, v] of Object.entries(raw)) {
            if (k in FORMATIONS && v && typeof v === 'object') {
              const fid = k as FormationId;
              out[fid] = getFormationDoctrineProgress(fid, { [fid]: v as FormationDoctrineProgress });
            }
          }
        }
        return out;
      })(),
      trainingSeasonState: normalizeTrainingSeasonState(
        parsed.trainingSeasonState,
        hydratedRoster,
        formationSlots.map((s) => s.heroId)
      ),
      trainingNurtureInventory: normalizeTrainingNurtureInventory(parsed.trainingNurtureInventory),
      trainingGlobalUnlocks: {
        rpgTraitsGlobal: Boolean(parsed.trainingGlobalUnlocks?.rpgTraitsGlobal),
        statShopGlobal: Boolean(parsed.trainingGlobalUnlocks?.statShopGlobal),
      },
      saveSchemaVersion: 3,
      itemEconomy: normalizeItemEconomyState(
        parsed.itemEconomy,
        typeof parsed.day === 'number' && Number.isFinite(parsed.day)
          ? Math.max(1, Math.floor(parsed.day))
          : 1
      ),
      nationalPolicyId:
        parsed.nationalPolicyId && parsed.nationalPolicyId in NATIONAL_POLICY_MAP
          ? parsed.nationalPolicyId
          : 'ENCOURAGE_FARMING',
      nationalPolicyCooldownDays:
        typeof parsed.nationalPolicyCooldownDays === 'number' && Number.isFinite(parsed.nationalPolicyCooldownDays)
          ? Math.max(0, Math.floor(parsed.nationalPolicyCooldownDays))
          : 0,
      nationalPolicyEnactedDay:
        typeof parsed.nationalPolicyEnactedDay === 'number' && Number.isFinite(parsed.nationalPolicyEnactedDay)
          ? Math.max(1, Math.floor(parsed.nationalPolicyEnactedDay))
          : 1,
      taxRateTier:
        parsed.taxRateTier && parsed.taxRateTier in TAX_RATE_DEFS
          ? parsed.taxRateTier
          : 'NORMAL',
      monarchHeroId:
        parsed.monarchHeroId && hydratedRoster[parsed.monarchHeroId] ? parsed.monarchHeroId : null,
      chancellorHeroId:
        parsed.chancellorHeroId && hydratedRoster[parsed.chancellorHeroId] ? parsed.chancellorHeroId : null,
      nationalPopulation:
        typeof parsed.nationalPopulation === 'number' && Number.isFinite(parsed.nationalPopulation)
          ? Math.max(10000, Math.round(parsed.nationalPopulation))
          : 18000,
      transcendentTrialsCleared: Array.isArray(parsed.transcendentTrialsCleared)
        ? parsed.transcendentTrialsCleared.filter((s): s is string => typeof s === 'string')
        : [],
      lastDailyLedger: parsed.lastDailyLedger,
      paladinSanctuary: normalizePaladinSanctuaryState(parsed.paladinSanctuary),
      legendarySecretArts: normalizeLegendarySecretArtsState(parsed.legendarySecretArts),
      pets: normalizePetSystemState(parsed.pets),
      gukgiBenefitLevels: parsed.gukgiBenefitLevels ?? {},
      caravanGuild: normalizeCaravanGuildState(parsed.caravanGuild, parsed.day ?? 1),
      stableFeedStorage: normalizeStableFeedStorage(parsed.stableFeedStorage, parsed.day ?? 1),
      chisoIndustry: normalizeChisoIndustryState(parsed.chisoIndustry, parsed.day ?? 1),
      jinhaeNamMokCount:
        typeof parsed.jinhaeNamMokCount === 'number' && Number.isFinite(parsed.jinhaeNamMokCount)
          ? Math.max(0, Math.floor(parsed.jinhaeNamMokCount))
          : 0,
      jinhaeChangryongUpgraded: Boolean(parsed.jinhaeChangryongUpgraded),
      rouletteSpinCount:
        typeof parsed.rouletteSpinCount === 'number' && Number.isFinite(parsed.rouletteSpinCount)
          ? Math.max(0, Math.floor(parsed.rouletteSpinCount))
          : 0,
    };

    merged.nationalMilitary = normalizeNationalMilitary({
      nationalMilitary: parsed.nationalMilitary,
      buildings: merged.buildings,
      conqueredProvinceIds: merged.conqueredProvinceIds,
      provinceStates: merged.provinceStates,
      rebelliousProvinceIds: merged.rebelliousProvinceIds,
      roster: merged.roster,
      nationalPolicyId: merged.nationalPolicyId,
      food: merged.food,
    });

  const withChronicle: GameSaveState = {
    ...merged,
    warChronicle: syncWarChronicleMilestones(merged),
  };

  return migrateLegacyFinanceSave(syncDailySupplyState(withChronicle));
}

function mergedBaseFormationId(fid: FormationId | undefined): FormationId {
  return fid && fid in FORMATIONS ? fid : 'PURSUIT';
}

function loadSave(): GameSaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptySave();
    const parsed = JSON.parse(raw) as Partial<GameSaveState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.bonds) return createEmptySave();
    return hydrateParsedSave(parsed);
  } catch {
    return createEmptySave();
  }
}

export default function App() {
  const [save, setSave] = useState<GameSaveState>(loadSave);
  const [activeTab, setActiveTab] = useState<NavTab>('EXPEDITION');
  const [expeditionViewMode, setExpeditionViewMode] = useState<'THEATER' | 'TOWER' | 'UNIFICATION' | undefined>(undefined);
  const [warehouseTab, setWarehouseTab] = useState<'EQUIPMENT' | 'SKILL_BOOKS'>('EQUIPMENT');
  const [activeBattle, setActiveBattle] = useState<MissionDef | null>(null);
  const [showRecruit, setShowRecruit] = useState(false);
  const [showQuestsModal, setShowQuestsModal] = useState(false);
  const [showLedgerModal, setShowLedgerModal] = useState(false);
  const [showTechModal, setShowTechModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showPetModal, setShowPetModal] = useState(false);
  const [showDestinySoul, setShowDestinySoul] = useState(false);
  const [showMoonlightBondModal, setShowMoonlightBondModal] = useState(false);
  const [showCommandModal, setShowCommandModal] = useState(false);
  const [showPatchNotesModal, setShowPatchNotesModal] = useState(false);
  const [showWarCouncilModal, setShowWarCouncilModal] = useState(false);
  const [showSeasonalEventsModal, setShowSeasonalEventsModal] = useState(false);
  const [lastEventReveal, setLastEventReveal] = useState<EventRewardReveal | null>(null);
  const eventRevealSeqRef = useRef(0);
  const [lastReadPatchWaveId, setLastReadPatchWaveId] = useState<string | null>(() =>
    readLastReadPatchWaveId()
  );
  const [codexTab, setCodexTab] = useState<CodexSectionTab | null>(null);
  const [sfxVol, setSfxVol] = useState<number>(() => getSfxVolume());
  const [bgmOn, setBgmOn] = useState<boolean>(() => getBgmEnabled());
  const [bgmVol, setBgmVol] = useState<number>(() => getBgmVolume());
  const [lastSavedLabel, setLastSavedLabel] = useState<string | null>(null);
  const [toasts, setToasts] = useState<RpgToastItem[]>([]);
  const toastTimersRef = useRef<Map<string, number>>(new Map());
  const toastSeqRef = useRef(0);

  const dismissToast = (id: string) => {
    const timer = toastTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const pushToast = (message: string, tone: RpgToastTone = 'info', durationMs = 3000) => {
    toastSeqRef.current += 1;
    const id = `t_${Date.now()}_${toastSeqRef.current}`;
    setToasts((prev) => {
      const next = [...prev, { id, message, tone, durationMs }];
      if (next.length > 4) {
        const evicted = next.slice(0, next.length - 4);
        for (const e of evicted) {
          const oldTimer = toastTimersRef.current.get(e.id);
          if (oldTimer !== undefined) {
            window.clearTimeout(oldTimer);
            toastTimersRef.current.delete(e.id);
          }
        }
        return next.slice(-4);
      }
      return next;
    });
    const timer = window.setTimeout(() => {
      toastTimersRef.current.delete(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, durationMs);
    toastTimersRef.current.set(id, timer);
  };

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, []);
  const [armoryTreasureShopNonce, setArmoryTreasureShopNonce] = useState(0);
  const [scenarioInitialSubTab, setScenarioInitialSubTab] = useState<ScenarioSubTab>('SPECIAL_BATTLEFIELD');
  const [scenarioSubTabNonce, setScenarioSubTabNonce] = useState(0);
  const [trainingInitialSubTab, setTrainingInitialSubTab] = useState<TrainingSubTab>('COURTYARD');
  const [trainingSubTabNonce, setTrainingSubTabNonce] = useState(0);
  const [troopHallInitialMode, setTroopHallInitialMode] = useState<'TROOP' | 'FLAG' | 'BOOK' | 'SEAL'>('TROOP');
  const [troopHallModeNonce, setTroopHallModeNonce] = useState(0);
  const [troopHallInitialPillar, setTroopHallInitialPillar] = useState<'TROOP_UI' | 'SHINGI_UI' | 'DESTINY_SOUL_UI' | 'SECRET_ARTS_UI'>('TROOP_UI');
  const [troopHallPillarNonce, setTroopHallPillarNonce] = useState(0);
  const [troopHallInitialScope, setTroopHallInitialScope] = useState<'NORMAL' | 'SPECIAL'>('NORMAL');
  const [troopHallScopeNonce, setTroopHallScopeNonce] = useState(0);
  const [citadelInitialTab, setCitadelInitialTab] = useState<CitadelTab>('MAP');
  const [citadelTabNonce, setCitadelTabNonce] = useState(0);
  const [citadelInitialCastleProvinceId, setCitadelInitialCastleProvinceId] = useState<string | null>(null);
  const [relicRollFeedback, setRelicRollFeedback] = useState<RelicRollFeedback | null>(null);
  const relicRollSeqRef = useRef(0);
  const [citadelCraftSubTab, setCitadelCraftSubTab] = useState<CitadelCraftSubTab>('WORKSHOP');
  const [citadelCraftSubTabNonce, setCitadelCraftSubTabNonce] = useState(0);
  const [viewportSize, setViewportSize] = useState(() => ({
    w: typeof window !== 'undefined' ? Math.round(window.visualViewport?.width ?? window.innerWidth) : 1280,
    h: typeof window !== 'undefined' ? Math.round(window.visualViewport?.height ?? window.innerHeight) : 720,
  }));

  useEffect(() => {
    let rafId = 0;
    const updateSize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const nextW = Math.round(window.visualViewport?.width ?? window.innerWidth);
        const nextH = Math.round(window.visualViewport?.height ?? window.innerHeight);
        setViewportSize((prev) => (prev.w === nextW && prev.h === nextH ? prev : { w: nextW, h: nextH }));
      });
    };
    window.addEventListener('resize', updateSize);
    window.addEventListener('orientationchange', updateSize);
    window.visualViewport?.addEventListener('resize', updateSize);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('orientationchange', updateSize);
      window.visualViewport?.removeEventListener('resize', updateSize);
    };
  }, []);

  const [forcedLandscape, setForcedLandscape] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('samguk_forced_landscape_v1');
      return saved === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('samguk_forced_landscape_v1', forcedLandscape ? 'true' : 'false');
    } catch {
      // ignore storage errors
    }
    const orientationApi = typeof screen !== 'undefined'
      ? (screen.orientation as { lock?: (orientation: string) => Promise<void>; unlock?: () => void } | undefined)
      : undefined;
    if (forcedLandscape) {
      orientationApi?.lock?.('landscape').catch(() => {});
    } else {
      try {
        orientationApi?.unlock?.();
      } catch {
        // ignore unsupported unlock
      }
    }
  }, [forcedLandscape]);

  const shouldRotateLandscape =
    (forcedLandscape || Boolean(activeBattle)) && viewportSize.h > viewportSize.w;
  const logicalW = shouldRotateLandscape
    ? Math.max(viewportSize.w, viewportSize.h)
    : forcedLandscape
    ? Math.max(viewportSize.w, viewportSize.h)
    : viewportSize.w;
  const logicalH = shouldRotateLandscape
    ? Math.min(viewportSize.w, viewportSize.h)
    : forcedLandscape
    ? Math.min(viewportSize.w, viewportSize.h)
    : viewportSize.h;

  const isNarrowMobile = logicalW < 768;
  const isCompactLandscape = logicalH < 520;
  const isPortraitPhone = isNarrowMobile && !isCompactLandscape;
  const isPhoneViewport = logicalW < 960 || logicalH < 520;

  const latestSaveRef = useRef<GameSaveState>(save);
  latestSaveRef.current = save;
  const lastPersistedSaveRef = useRef<GameSaveState | null>(null);
  const forceImmediateSaveRef = useRef(false);
  const saveDebounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setSoundMuted(save.soundMuted);
  }, [save.soundMuted]);

  // 2026 Audio gesture unlock + BGM lifecycle (mount-only so modal toggles never kill BGM)
  useEffect(() => {
    const handleFirstGesture = () => unlockAudioOnGesture();
    window.addEventListener('pointerdown', handleFirstGesture, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      stopAmbientBgm();
    };
  }, []);

  // Global keyboard shortcuts (1-9, P, N, B, L, Q, M, Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Escape') {
        if (showSeasonalEventsModal) { setShowSeasonalEventsModal(false); return; }
        if (showPatchNotesModal) { setShowPatchNotesModal(false); return; }
        if (showWarCouncilModal) { setShowWarCouncilModal(false); return; }
        if (showCommandModal) { setShowCommandModal(false); return; }
        if (codexTab) { setCodexTab(null); return; }
        if (showRecruit) { setShowRecruit(false); return; }
        if (showQuestsModal) { setShowQuestsModal(false); return; }
        if (showLedgerModal) { setShowLedgerModal(false); return; }
        if (showTechModal) { setShowTechModal(false); return; }
        if (showEventModal) { setShowEventModal(false); return; }
        if (showPetModal) { setShowPetModal(false); return; }
        if (showDestinySoul) { setShowDestinySoul(false); return; }
        if (showMoonlightBondModal) { setShowMoonlightBondModal(false); return; }
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower === 'm') {
        setSave((prev) => {
          const nextMuted = !prev.soundMuted;
          pushToast(nextMuted ? '효과음을 음소거했습니다.' : '효과음을 켰습니다.', 'info', 2000);
          return { ...prev, soundMuted: nextMuted };
        });
        return;
      }
      if (activeBattle) return;

      if (lower === 'p') {
        playSfx('scroll_open');
        setShowCommandModal((v) => !v);
        return;
      }
      if (lower === 'n') {
        playSfx('scroll_open');
        setShowPatchNotesModal((v) => !v);
        return;
      }
      if (lower === 'b') {
        playSfx('scroll_open');
        setShowWarCouncilModal((v) => !v);
        return;
      }
      if (lower === 'l') {
        playSfx('scroll_open');
        setShowLedgerModal((v) => !v);
        return;
      }
      if (lower === 'q') {
        playSfx('scroll_open');
        setShowQuestsModal((v) => !v);
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        const idx = e.key === '0' ? 9 : Number(e.key) - 1;
        const targetNav = NAV_ITEMS[idx];
        if (targetNav) {
          playSfx('tab_switch');
          if (targetNav.id === 'EXPEDITION') setExpeditionViewMode(undefined);
          setActiveTab(targetNav.id);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    activeBattle,
    codexTab,
    showCommandModal,
    showEventModal,
    showLedgerModal,
    showPatchNotesModal,
    showPetModal,
    showDestinySoul,
    showMoonlightBondModal,
    showQuestsModal,
    showRecruit,
    showSeasonalEventsModal,
    showTechModal,
    showWarCouncilModal,
  ]);

  const unclaimedSeasonalEventCount = useMemo(
    () => countClaimableSeasonalEventBadges(save),
    [
      save.seasonalEvents,
      save.day,
      save.totalVictories,
      save.totalBattles,
      save.roster,
      save.conqueredProvinceIds,
      save.specialRegiments,
      save.sacredRelics,
    ]
  );

  const unreadPatchCount = useMemo(
    () => getUnreadPatchCount(lastReadPatchWaveId),
    [lastReadPatchWaveId]
  );

  const seasonInfo = useMemo(() => getThreeKingdomsSeason(save.day), [save.day]);
  const dailyOmen = useMemo(() => getDailyMilitaryOmen(save.day), [save.day]);
  const teamBalance = useMemo(
    () => analyzeDeployedTeamBalance(save.roster, save.deployedIds),
    [save.roster, save.deployedIds]
  );
  const resourceHealth = useMemo(
    () => getResourceHealthStatus(save.gold, save.food ?? 0),
    [save.gold, save.food]
  );
  const warlordRank = useMemo(() => {
    const heroes = Object.values(save.roster);
    const avgLv =
      heroes.length > 0
        ? heroes.reduce((s, h) => s + (h.level || 1), 0) / heroes.length
        : 1;
    return evaluateWarlordRank({
      wins: save.totalVictories ?? 0,
      heroCount: heroes.length,
      avgHeroLevel: avgLv,
      bestTowerFloor: save.highestTowerFloor ?? 0,
      achievementsUnlocked: save.claimedAchievementIds?.length ?? 0,
      capturedRegions: save.conqueredProvinceIds?.length ?? 0,
      totalDay: save.day,
    });
  }, [
    save.roster,
    save.totalVictories,
    save.highestTowerFloor,
    save.claimedAchievementIds,
    save.conqueredProvinceIds,
    save.day,
  ]);

  useEffect(() => {
    if (lastPersistedSaveRef.current === save && !forceImmediateSaveRef.current) {
      return;
    }
    const formatNow = () => {
      const d = new Date();
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
    };
    const shouldFlushNow =
      forceImmediateSaveRef.current ||
      shouldFlushSaveImmediately(lastPersistedSaveRef.current, save);

    if (shouldFlushNow) {
      if (saveDebounceTimerRef.current !== null) {
        window.clearTimeout(saveDebounceTimerRef.current);
        saveDebounceTimerRef.current = null;
      }
      forceImmediateSaveRef.current = false;
      writeSaveToStorage(STORAGE_KEY, save);
      lastPersistedSaveRef.current = save;
      if (!document.hidden) {
        const nextLabel = formatNow();
        setLastSavedLabel((prev) => (prev === nextLabel ? prev : nextLabel));
      }
      return;
    }

    if (saveDebounceTimerRef.current !== null) {
      window.clearTimeout(saveDebounceTimerRef.current);
    }
    saveDebounceTimerRef.current = window.setTimeout(() => {
      saveDebounceTimerRef.current = null;
      writeSaveToStorage(STORAGE_KEY, latestSaveRef.current);
      lastPersistedSaveRef.current = latestSaveRef.current;
      if (!document.hidden) {
        const nextLabel = formatNow();
        setLastSavedLabel((prev) => (prev === nextLabel ? prev : nextLabel));
      }
    }, 900);
  }, [save]);

  useEffect(() => {
    const flushPendingSave = () => {
      if (saveDebounceTimerRef.current !== null) {
        window.clearTimeout(saveDebounceTimerRef.current);
        saveDebounceTimerRef.current = null;
      }
      if (lastPersistedSaveRef.current !== latestSaveRef.current) {
        writeSaveToStorage(STORAGE_KEY, latestSaveRef.current);
        lastPersistedSaveRef.current = latestSaveRef.current;
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushPendingSave();
      }
    };
    window.addEventListener('pagehide', flushPendingSave);
    window.addEventListener('beforeunload', flushPendingSave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', flushPendingSave);
      window.removeEventListener('beforeunload', flushPendingSave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      flushPendingSave();
    };
  }, []);

  // Periodically check calendar day rollover for Citadel daily supply accumulation
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.hidden) return;
      setSave((prev) => syncDailySupplyState(prev));
    }, 30000);
    return () => window.clearInterval(interval);
  }, []);

  const avgPartyLevel = useMemo(() => {
    const list = Object.values(save.roster);
    if (list.length === 0) return 1;
    const total = list.reduce((acc, h) => {
      const b = h.bookBonusStats;
      const bookSum = (b?.str ?? 0) + (b?.int ?? 0) + (b?.ldr ?? 0) + (b?.agi ?? 0);
      return (
        acc +
        h.level +
        Math.min(8, (h.promotionTier ?? 0) * 1.5) +
        Math.min(6, Math.floor(bookSum / 14))
      );
    }, 0);
    return total / list.length;
  }, [save.roster]);

  const rosterIdsKey = useMemo(
    () => Object.keys(save.roster).sort().join(','),
    [save.roster]
  );

  const missions = useMemo(
    () =>
      generateSandboxMissions(avgPartyLevel, save.missionsSeed).map((m) =>
        deduplicateMissionEnemies(m, save.roster)
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [avgPartyLevel, save.missionsSeed, rosterIdsKey]
  );

  // Choose initial 3-hero starter camp (All allies start at C등급 without starter troop flags)
  const handleSelectStarter = (heroIds: string[]) => {
    playSfx('levelup');
    const roster: Record<string, HeroInstance> = {};
    heroIds.forEach((id) => {
      roster[id] = createHeroInstance(id);
    });

    const slots = buildAutoFormationSlots(roster, heroIds);

    setSave((prev) => {
      const next: GameSaveState = {
        ...prev,
        started: true,
        roster,
        collectionState: normalizeUnifiedCollectionState(undefined, roster),
        formationSlots: slots,
        deployedIds: slots.map((s) => s.heroId),
      };
      return {
        ...next,
        warChronicle: syncWarChronicleMilestones(next),
      };
    });
  };

  // Gacha Pull Handler (Single Unified STANDARD banner — ALL heroes including 명장, 설화(UR), 천명(EX), 정예, 편장)
  const handleGachaPull = (
    count: 1 | 5,
    currency: 'GOLD' | 'TICKET',
    _bannerId: GachaBannerId = 'STANDARD'
  ): GachaPullResult[] => {
    const bannerId: GachaBannerId = 'STANDARD';
    const ticketCost = count === 5 ? 5 : 1;
    const goldCost = count === 5 ? 1150 : 250;

    if (currency === 'TICKET' && save.recruitTickets < ticketCost) return [];
    if (currency === 'GOLD' && save.gold < goldCost) return [];

    const allHeroes = ALL_HERO_TEMPLATES;
    const masterPool = GACHA_MASTER_POOL;
    const urPool = GACHA_UR_POOL;
    const exPool = GACHA_EX_POOL;
    const elitePool = GACHA_ELITE_POOL;
    const standardPool = GACHA_STANDARD_POOL;

    const results: GachaPullResult[] = [];
    const simOwnedIds = new Set<string>(Object.keys(save.roster));
    const newlyRecruitedIds: string[] = [];
    const materialDeltas: Record<string, number> = {};
    let bonusSeals = 0;
    let pityCount = save.gachaPityCount ?? 0;
    let highPityCount = save.gachaHighPityCount ?? 0;

    const masterRate = 2.0;
    const urRate = 2.0;
    const exRate = 4.5;
    const eliteRate = 29.5;

    const newHistoryEntries: GachaHistoryEntry[] = [];

    for (let i = 0; i < count; i++) {
      pityCount += 1;
      highPityCount += 1;

      const roll = Math.random() * 100;
      let pickedMaster = false;
      let pickedUr = false;
      let pickedEx = false;
      let pickedElite = false;

      if (pityCount >= 60 && masterPool.length > 0) {
        pickedMaster = true;
      } else if (roll < masterRate && masterPool.length > 0) {
        pickedMaster = true;
      } else if (roll < masterRate + urRate && urPool.length > 0) {
        pickedUr = true;
      } else if (roll < masterRate + urRate + exRate && exPool.length > 0) {
        pickedEx = true;
      } else if (highPityCount >= 5 || roll < masterRate + urRate + exRate + eliteRate) {
        pickedElite = true;
      }

      if (pickedMaster) {
        pityCount = 0;
        highPityCount = 0;
      } else if (pickedUr || pickedEx || pickedElite) {
        highPityCount = 0;
      }

      let picked = standardPool[0] ?? elitePool[0] ?? exPool[0] ?? urPool[0] ?? allHeroes[0];
      if (pickedMaster && masterPool.length > 0) {
        picked = masterPool[Math.floor(Math.random() * masterPool.length)] ?? picked;
      } else if (pickedUr && urPool.length > 0) {
        picked = urPool[Math.floor(Math.random() * urPool.length)] ?? picked;
      } else if (pickedEx && exPool.length > 0) {
        picked = exPool[Math.floor(Math.random() * exPool.length)] ?? picked;
      } else {
        const candidatePool = pickedElite
          ? elitePool.length > 0
            ? elitePool
            : standardPool
          : standardPool.length > 0
          ? standardPool
          : elitePool;
        if (candidatePool.length > 0) {
          picked = candidatePool[Math.floor(Math.random() * candidatePool.length)] ?? picked;
        }
      }
      const alreadyOwned = simOwnedIds.has(picked.id);
      const isMaster = isMasterEligibleHero(picked.id);

      let materialGain = 0;
      let sealGain = 0;

      if (!alreadyOwned) {
        simOwnedIds.add(picked.id);
        newlyRecruitedIds.push(picked.id);
        sealGain = isMaster
          ? 3
          : picked.baseGrade === 'UR'
          ? 4
          : picked.baseGrade === 'EX'
          ? 3
          : picked.baseGrade === 'S'
          ? 2
          : picked.baseGrade === 'A'
          ? 1
          : 0;
        bonusSeals += sealGain;
      } else {
        materialGain = 1;
        sealGain = 1;
        materialDeltas[picked.id] = (materialDeltas[picked.id] ?? 0) + 1;
        bonusSeals += 1;
      }

      results.push({
        heroId: picked.id,
        isNew: !alreadyOwned,
        isMaster,
        materialGain,
        sealGain,
        baseGrade: picked.baseGrade,
      });

      newHistoryEntries.unshift({
        id: `gh_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
        day: save.day,
        bannerId,
        heroId: picked.id,
        isMaster,
        isNew: !alreadyOwned,
        materialGain,
        sealGain,
      });
    }

    playSfx(
      results.some((r) => r.isMaster || r.baseGrade === 'UR' || r.baseGrade === 'EX' || r.isNew)
        ? 'levelup'
        : 'skill'
    );

    setSave((prev) => {
      if (currency === 'TICKET' && prev.recruitTickets < ticketCost) return prev;
      if (currency === 'GOLD' && prev.gold < goldCost) return prev;

      const nextRoster = { ...prev.roster };
      const nextMaterials = { ...prev.heroMaterials };
      let nextSlots = [...prev.formationSlots];
      let actualBonusSeals = bonusSeals;

      for (const hid of newlyRecruitedIds) {
        if (!nextRoster[hid]) {
          nextRoster[hid] = createHeroInstance(hid);
          if (nextSlots.length < MAX_DEPLOY_UNITS && !nextSlots.some((s) => s.heroId === hid)) {
            nextSlots = buildAutoFormationSlots(nextRoster, [
              ...nextSlots.map((s) => s.heroId),
              hid,
            ]);
          }
        } else {
          nextMaterials[hid] = (nextMaterials[hid] ?? 0) + 1;
          actualBonusSeals += 1;
        }
      }
      for (const [hid, gain] of Object.entries(materialDeltas)) {
        nextMaterials[hid] = (nextMaterials[hid] ?? 0) + gain;
      }

      let nextChronicle: WarChronicleEntry[] = prev.warChronicle ?? [];
      for (const r of results) {
        if (
          r.isNew &&
          (r.isMaster || r.baseGrade === 'UR' || r.baseGrade === 'EX' || r.baseGrade === 'S')
        ) {
          const tpl = HERO_TEMPLATES[r.heroId];
          const heroTitle = r.isMaster
            ? '천하 명장'
            : r.baseGrade === 'UR'
            ? '설화(UR) 인연 영웅'
            : r.baseGrade === 'EX'
            ? '천명(EX) 영웅'
            : 'S급 명장';
          nextChronicle = appendWarChronicleEntry(
            nextChronicle,
            createWarChronicleEntry({
              day: prev.day,
              category: 'RECRUIT',
              title: `${tpl?.name ?? r.heroId} 등용`,
              detail: `${heroTitle} ${tpl?.name ?? r.heroId} 장수가 막하에 합류했습니다.`,
              eraBadge: r.isMaster
                ? '명장 등용'
                : r.baseGrade === 'UR'
                ? '설화 강림'
                : r.baseGrade === 'EX'
                ? '천명 강림'
                : '호걸 귀순',
              milestoneKey: `recruit_${r.heroId}`,
            })
          );
        }
      }
      const nextSave: GameSaveState = {
        ...prev,
        gold: currency === 'GOLD' ? Math.max(0, prev.gold - goldCost) : prev.gold,
        recruitTickets: currency === 'TICKET' ? Math.max(0, prev.recruitTickets - ticketCost) : prev.recruitTickets,
        promotionSeals: prev.promotionSeals + actualBonusSeals,
        gachaPityCount: pityCount,
        gachaHighPityCount: highPityCount,
        gachaHistory: [...newHistoryEntries, ...(prev.gachaHistory ?? [])].slice(0, 50),
        roster: nextRoster,
        heroMaterials: nextMaterials,
        collectionState: (() => {
          let cs = normalizeUnifiedCollectionState(prev.collectionState, prev.roster, prev.bonds);
          for (const r of results) {
            cs = recordHeroFirstAcquisition(cs, r.heroId);
          }
          return cs;
        })(),
        formationSlots: nextSlots,
        deployedIds: nextSlots.map((s) => s.heroId),
        warChronicle: nextChronicle,
      };
      return {
        ...nextSave,
        warChronicle: syncWarChronicleMilestones(nextSave),
      };
    });

    return results;
  };

  const handleBuyMasterPackage = (packageId: string): string => {
    const pkg = resolveMasterPackageById(packageId);
    if (!pkg) return '설정된 명장 전용 패키지만 구매할 수 있습니다.';
    if (save.gold < pkg.goldCost) {
      return `은화가 부족합니다. (필요 ${pkg.goldCost.toLocaleString()})`;
    }

    const wasOwnedTarget = pkg.targetHeroId ? Boolean(save.roster[pkg.targetHeroId]) : false;
    playSfx('levelup');

    setSave((prev) => {
      if (prev.gold < pkg.goldCost) return prev;
      const nextRoster = { ...prev.roster };
      const nextMaterials = { ...prev.heroMaterials };
      let nextSlots = [...prev.formationSlots];
      let nextChronicle: WarChronicleEntry[] = prev.warChronicle ?? [];
      let cs = normalizeUnifiedCollectionState(prev.collectionState, prev.roster, prev.bonds);

      if (pkg.kind === 'HERO_EXCLUSIVE' && pkg.targetHeroId && isMasterEligibleHero(pkg.targetHeroId)) {
        const heroId = pkg.targetHeroId;
        const tpl = HERO_TEMPLATES[heroId];
        const alreadyOwned = Boolean(nextRoster[heroId]);
        if (!alreadyOwned) {
          nextRoster[heroId] = createHeroInstance(heroId);
          cs = recordHeroFirstAcquisition(cs, heroId);
          if (nextSlots.length < MAX_DEPLOY_UNITS) {
            nextSlots = buildAutoFormationSlots(nextRoster, [
              ...nextSlots.map((s) => s.heroId),
              heroId,
            ]);
          }
          nextChronicle = appendWarChronicleEntry(
            nextChronicle,
            createWarChronicleEntry({
              day: prev.day,
              category: 'RECRUIT',
              title: `${tpl?.name ?? heroId} 전용 패키지 등용`,
              detail: `천하 명장 ${tpl?.name ?? heroId} 장수가 전용 패키지로 막하에 합류했습니다.`,
              eraBadge: '명장 패키지',
              milestoneKey: `recruit_${heroId}`,
            })
          );
          nextMaterials[heroId] = (nextMaterials[heroId] ?? 0) + pkg.shardsPerHero;
        } else {
          const totalGain = pkg.shardsPerHero + (pkg.extraShardsIfOwned ?? 0);
          nextMaterials[heroId] = (nextMaterials[heroId] ?? 0) + totalGain;
        }
      } else {
        for (const heroId of pkg.heroIds) {
          if (!isMasterEligibleHero(heroId)) continue;
          if (pkg.shardsPerHero > 0) {
            nextMaterials[heroId] = (nextMaterials[heroId] ?? 0) + pkg.shardsPerHero;
          }
        }
      }

      const nextSave: GameSaveState = {
        ...prev,
        gold: Math.max(0, prev.gold - pkg.goldCost),
        recruitTickets: prev.recruitTickets + pkg.recruitTickets,
        masterBooks: (prev.masterBooks ?? 0) + pkg.masterBooks,
        promotionSeals: prev.promotionSeals + pkg.promotionSeals,
        warlordFactionTokens: (prev.warlordFactionTokens ?? 0) + pkg.warlordFactionTokens,
        roster: nextRoster,
        heroMaterials: nextMaterials,
        collectionState: cs,
        formationSlots: nextSlots,
        deployedIds: nextSlots.map((s) => s.heroId),
        warChronicle: nextChronicle,
      };
      return {
        ...nextSave,
        warChronicle: syncWarChronicleMilestones(nextSave),
      };
    });

    if (pkg.kind === 'HERO_EXCLUSIVE' && pkg.targetHeroId) {
      const heroName = HERO_TEMPLATES[pkg.targetHeroId]?.name ?? pkg.targetHeroId;
      return wasOwnedTarget
        ? `${heroName} 전용 패키지 구매 완료! (전용 조각 +${pkg.shardsPerHero + (pkg.extraShardsIfOwned ?? 0)} · 비전서 +${pkg.masterBooks} · 인장 +${pkg.promotionSeals})`
        : `${heroName} 명장 확정 합류! (전용 조각 +${pkg.shardsPerHero} · 비전서 +${pkg.masterBooks} · 인장 +${pkg.promotionSeals})`;
    }
    if (pkg.kind === 'ALLSTAR_5') {
      return `${pkg.title} 구매 완료! (명장 5인 조각 각 +${pkg.shardsPerHero} · 등용패 +${pkg.recruitTickets} · 비전서 +${pkg.masterBooks})`;
    }
    return `${pkg.title} 구매 완료! (비전서 +${pkg.masterBooks} · 인장 +${pkg.promotionSeals} · 군 증표 +${pkg.warlordFactionTokens})`;
  };

  const handleDismantleMasterShards = (heroId: string, count = 1): string => {
    if (!isMasterEligibleHero(heroId)) return '명장 조각만 명장각에서 분해할 수 있습니다.';
    const owned = save.heroMaterials[heroId] ?? 0;
    const qty = Math.max(1, Math.floor(count));
    if (owned < qty) return '보유 조각이 부족합니다.';
    playSfx('select');
    setSave((prev) => {
      const cur = prev.heroMaterials[heroId] ?? 0;
      if (cur < qty) return prev;
      return {
        ...prev,
        heroMaterials: {
          ...prev.heroMaterials,
          [heroId]: cur - qty,
        },
        warlordFactionTokens: (prev.warlordFactionTokens ?? 0) + qty,
        promotionSeals: prev.promotionSeals + qty * 2,
      };
    });
    const hName = HERO_TEMPLATES[heroId]?.name ?? heroId;
    return `${hName} 조각 ${qty}개 분해 완료! (동일 진영(군) +${qty} · 공훈 인장 +${qty * 2})`;
  };

  const handleBuyRecruitTicket = (count: 1 | 5): string => {
    const cost = count === 5 ? 1150 : 250;
    if (save.gold < cost) return `은화가 부족합니다. (필요 ${cost.toLocaleString()})`;
    playSfx('select');
    setSave((prev) => {
      if (prev.gold < cost) return prev;
      return {
        ...prev,
        gold: prev.gold - cost,
        recruitTickets: prev.recruitTickets + count,
      };
    });
    return `등용패 ${count}장 교환 완료! (은화 ${cost.toLocaleString()} 소모)`;
  };

  // Promote hero grade: D -> C -> B -> A -> S (using Hero Material OR Promotion Seals)
  const handlePromoteHeroGrade = (heroId: string, useSeals = false) => {
    setSave((prev) => {
      const h = prev.roster[heroId];
      const tpl = HERO_TEMPLATES[heroId];
      if (!h || !tpl) return prev;
      const currentTier = h.promotionTier ?? 0;
      const cost = getNextPromotionCost(currentTier, tpl.baseGrade);
      if (!cost || prev.gold < cost.goldCost) return prev;

      const mats = prev.heroMaterials[heroId] ?? 0;
      const canUseMat = mats >= cost.materialCost;
      const canUseSeal = prev.promotionSeals >= cost.sealCost;

      if (useSeals && !canUseSeal) return prev;
      if (!useSeals && !canUseMat && !canUseSeal) return prev;

      const payWithSeals = useSeals || !canUseMat;

      playSfx('combo');
      let nextChronicle = prev.warChronicle ?? [];
      if (cost.nextTier >= 3) {
        const gradeLabel = getPromotionLabel(cost.nextTier);
        nextChronicle = appendWarChronicleEntry(
          nextChronicle,
          createWarChronicleEntry({
            day: prev.day,
            category: 'PROMOTE',
            title: `${tpl.name} ${gradeLabel} 승급`,
            detail: `${tpl.name} 장수가 ${gradeLabel} 경지에 올라 막하의 중핵으로 거듭났습니다.`,
            eraBadge: `${gradeLabel} 각성`,
            milestoneKey: `promote_${heroId}_${cost.nextTier}`,
          })
        );
      }
      return {
        ...prev,
        gold: prev.gold - cost.goldCost,
        promotionSeals: payWithSeals ? prev.promotionSeals - cost.sealCost : prev.promotionSeals,
        heroMaterials: payWithSeals
          ? prev.heroMaterials
          : {
              ...prev.heroMaterials,
              [heroId]: mats - cost.materialCost,
            },
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_growth'),
        roster: {
          ...prev.roster,
          [heroId]: syncAutoUnlockedNurtureSkills({
            ...h,
            promotionTier: cost.nextTier,
          }),
        },
        warChronicle: nextChronicle,
      };
    });
  };

  const appendCitadelChronicle = (
    list: CitadelChronicleEntry[] | undefined,
    dayNum: number,
    title: string,
    detail: string,
    tone: CitadelChronicleEntry['tone'] = 'INFO'
  ): CitadelChronicleEntry[] => {
    const entry: CitadelChronicleEntry = {
      id: `cit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      day: dayNum,
      title,
      detail,
      tone,
    };
    return [entry, ...(list ?? [])].slice(0, 8);
  };

  const handleAssignCitadelOfficer = (buildingId: BuildingId, heroId: string | undefined) => {
    playSfx('select');
    setSave((prev) => {
      const next: Partial<Record<BuildingId, string>> = { ...(prev.citadelAssignments ?? {}) };
      if (heroId) {
        for (const bid of Object.keys(next) as BuildingId[]) {
          if (next[bid] === heroId) {
            delete next[bid];
          }
        }
        if (prev.roster[heroId]) {
          next[buildingId] = heroId;
        }
      } else {
        delete next[buildingId];
      }
      const bName = CASTLE_BUILDINGS[buildingId]?.name ?? buildingId;
      const hName = heroId ? HERO_TEMPLATES[heroId]?.name : null;
      return {
        ...prev,
        citadelAssignments: next,
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          hName ? `관원 임명 · ${bName}` : `관원 해임 · ${bName}`,
          hName ? `${hName} 장수를 ${bName} 담당 관원으로 배속했습니다.` : `${bName} 관원 배속을 해제했습니다.`,
          'INFO'
        ),
      };
    });
  };

  const handleAssignCouncilStrategist = (heroId: string | undefined) => {
    playSfx('select');
    setSave((prev) => {
      const validId = heroId && prev.roster[heroId] ? heroId : undefined;
      const hName = validId ? HERO_TEMPLATES[validId]?.name : null;
      return {
        ...prev,
        citadelCouncilStrategistId: validId,
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          hName ? '정청 군사 임명' : '정청 군사 해임',
          hName ? `${hName} 장수를 정청 군사로 임명해 내정과 탐색을 총괄합니다.` : '정청 군사 직위를 공석으로 두었습니다.',
          'INFO'
        ),
      };
    });
  };

  const handleAutoAssignCitadelOfficers = (): string => {
    const res = autoAssignBestCitadelOfficers(save);
    if (res.assignedCount === 0) return res.summaryLabel;
    playSfx('levelup');
    setSave((prev) => {
      const latest = autoAssignBestCitadelOfficers(prev);
      return {
        ...prev,
        citadelAssignments: latest.nextAssignments,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel'),
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          '관원 최적 일괄 배속',
          latest.summaryLabel,
          'GOOD'
        ),
      };
    });
    return res.summaryLabel;
  };

  const handleCitadelCivicAction = (actionId: CitadelCivicActionId): string => {
    const res = executeCitadelCivicAction(save, actionId);
    if (!res.ok) return res.message;
    playSfx(actionId === 'GRAIN_RELIEF' ? 'heal' : 'select');
    setSave((prev) => {
      const latest = executeCitadelCivicAction(prev, actionId);
      if (!latest.ok) return prev;
      return {
        ...latest.nextSave,
        dailyQuests: incrementDailyQuest(latest.nextSave.dailyQuests, 'daily_citadel'),
        citadelChronicle: appendCitadelChronicle(
          latest.nextSave.citadelChronicle,
          prev.day,
          actionId === 'TAX_LEVY' ? '긴급 군자금 징수' : '개창 민심 진휼',
          latest.message,
          actionId === 'TAX_LEVY' ? 'WARN' : 'GOOD'
        ),
      };
    });
    return res.message;
  };

  const handleClaimCitadelMilestone = (milestoneId: string): string => {
    const ms = CITADEL_MILESTONES.find((m) => m.id === milestoneId);
    if (!ms) return '유효하지 않은 치소 발전 목표입니다.';
    if ((save.claimedCitadelMilestones ?? []).includes(milestoneId)) {
      return '이미 수령한 목표 보상입니다.';
    }
    const gov = getCitadelGovernanceMetrics(save.buildings, {
      assignments: save.citadelAssignments,
      roster: save.roster,
      councilStrategistId: save.citadelCouncilStrategistId,
      publicOrder: save.citadelPublicOrder,
      popularSupport: save.citadelPopularSupport,
      day: save.day,
      policyId: save.citadelPolicy ?? 'BALANCED',
      strategyTechLevels: save.strategyTechLevels,
      conqueredProvinceIds: save.conqueredProvinceIds,
    });
    const prog = computeCitadelMilestoneProgress(save.buildings, gov);
    if ((prog[milestoneId] ?? 0) < ms.target) {
      return `목표 달성 조건(${ms.target})을 아직 충족하지 못했습니다.`;
    }
    playSfx('combo');
    setSave((prev) => {
      if ((prev.claimedCitadelMilestones ?? []).includes(milestoneId)) return prev;
      const latestGov = getCitadelGovernanceMetrics(prev.buildings, {
        assignments: prev.citadelAssignments,
        roster: prev.roster,
        councilStrategistId: prev.citadelCouncilStrategistId,
        publicOrder: prev.citadelPublicOrder,
        popularSupport: prev.citadelPopularSupport,
        day: prev.day,
        policyId: prev.citadelPolicy ?? 'BALANCED',
        strategyTechLevels: prev.strategyTechLevels,
        conqueredProvinceIds: prev.conqueredProvinceIds,
      });
      const latestProg = computeCitadelMilestoneProgress(prev.buildings, latestGov);
      if ((latestProg[milestoneId] ?? 0) < ms.target) return prev;
      const rewarded = applyProgressionReward(prev, ms.reward);
      return {
        ...rewarded,
        claimedCitadelMilestones: [...(rewarded.claimedCitadelMilestones ?? []), milestoneId],
        citadelChronicle: appendCitadelChronicle(
          rewarded.citadelChronicle,
          prev.day,
          `치소 발전 목표 달성 · ${ms.title}`,
          `${formatRewardBundleLabel(ms.reward)} 수령 완료`,
          'GOOD'
        ),
      };
    });
    return `[${ms.title}] 치소 발전 보상 수령 완료! (${formatRewardBundleLabel(ms.reward)})`;
  };

  const handleStartCitadelDefense = (mission: MissionDef) => {
    if (save.citadelDefenseDoneToday || save.formationSlots.length === 0) return;
    playSfx('skill');
    setActiveBattle(
      deduplicateMissionEnemies(randomizeMissionTerrainOnEntry(mission), save.roster)
    );
  };

  const handleChangeCitadelPolicy = (policyId: CitadelPolicyId) => {
    const pDef = CITADEL_POLICIES.find((p) => p.id === policyId);
    if (!pDef) return;
    playSfx('select');
    setSave((prev) => {
      if ((prev.citadelPolicy ?? 'BALANCED') === policyId) return prev;
      return {
        ...prev,
        citadelPolicy: policyId,
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          `도시 방침 전환 · ${pDef.name}`,
          `${pDef.effectLabel} (${pDef.tradeoffLabel})`,
          'INFO'
        ),
      };
    });
  };

  const handleUpgradeBuilding = (id: BuildingId) => {
    setSave((prev) => {
      const lv = prev.buildings[id] ?? 0;
      const def = CASTLE_BUILDINGS[id];
      if (lv >= def.maxLevel) return prev;
      const cost = getBuildingUpgradeCost(id, lv, {
        buildings: prev.buildings,
        policyId: prev.citadelPolicy ?? 'BALANCED',
        threeExcellencies: prev.threeExcellencies,
        roster: prev.roster,
      });
      if (
        prev.gold < cost.gold ||
        prev.wood < cost.wood ||
        prev.iron < cost.iron ||
        prev.stone < cost.stone
      ) {
        return prev;
      }
      playSfx('levelup');
      const nextLv = lv + 1;
      const nextOrder = Math.min(100, (prev.citadelPublicOrder ?? 75) + 2);
      const nextSupport = Math.min(100, (prev.citadelPopularSupport ?? 75) + 2);
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        wood: prev.wood - cost.wood,
        iron: prev.iron - cost.iron,
        stone: prev.stone - cost.stone,
        citadelPublicOrder: nextOrder,
        citadelPopularSupport: nextSupport,
        buildings: { ...prev.buildings, [id]: nextLv },
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          `${def.name} Lv.${nextLv} 증축`,
          `${def.name} 시설을 Lv.${nextLv}(으)로 증축하여 성방과 치안·민심이 상승했습니다.`,
          'GOOD'
        ),
      };
    });
  };

  const handleAppointSamgong = (seatId: ThreeExcellencySeatId, heroId: string | null): string => {
    const def = THREE_EXCELLENCY_DEFS.find((d) => d.id === seatId);
    if (!def) return '삼공 관직 정보를 찾을 수 없습니다.';
    if (heroId && !save.roster[heroId]) return '보유 중인 장수만 삼공에 임명할 수 있습니다.';
    playSfx('select');
    const heroName = heroId ? HERO_TEMPLATES[heroId]?.name ?? heroId : null;
    setSave((prev) => {
      const nextSamgong = appointThreeExcellency(prev.threeExcellencies, seatId, heroId, prev.roster);
      let nextChronicle = prev.warChronicle ?? [];
      if (heroId && heroName) {
        nextChronicle = appendWarChronicleEntry(
          nextChronicle,
          createWarChronicleEntry({
            day: prev.day,
            category: 'GOVERNANCE',
            title: `${heroName}, ${def.title} 배수`,
            detail: `${heroName} 장수를 조정 삼공의 하나인 ${def.title} 직위에 임명했습니다.`,
            eraBadge: def.hanja,
          })
        );
      }
      const nextSave: GameSaveState = {
        ...prev,
        threeExcellencies: nextSamgong,
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          heroName ? `${def.title} 임명 · ${heroName}` : `${def.title} 해임`,
          heroName
            ? `${heroName} 장수가 ${def.title} 관직을 맡아 ${def.armySummary} 효과가 발동합니다.`
            : `${def.title} 자리가 공석으로 변경되었습니다.`,
          heroName ? 'GOOD' : 'INFO'
        ),
        warChronicle: nextChronicle,
      };
      return {
        ...nextSave,
        warChronicle: syncWarChronicleMilestones(nextSave),
      };
    });
    return heroName
      ? `${heroName} 장수를 ${def.title} 관직에 임명했습니다.`
      : `${def.title} 관직을 공석으로 전환했습니다.`;
  };

  const handlePromoteSamgongRank = (seatId: ThreeExcellencySeatId): string => {
    const def = THREE_EXCELLENCY_DEFS.find((d) => d.id === seatId);
    if (!def) return '삼공 관직 정보를 찾을 수 없습니다.';
    const res = promoteThreeExcellencyRank(
      save.threeExcellencies,
      seatId,
      save.gold,
      save.fame
    );
    if (!res.ok) return res.error;
    const seatHeroId = res.nextState.seats[seatId].heroId;
    const heroName = seatHeroId ? HERO_TEMPLATES[seatHeroId]?.name ?? seatHeroId : '관직';
    playSfx('combo');
    setSave((prev) => {
      const inner = promoteThreeExcellencyRank(
        prev.threeExcellencies,
        seatId,
        prev.gold,
        prev.fame
      );
      if (!inner.ok) return prev;
      let nextChronicle = prev.warChronicle ?? [];
      if (inner.newRank >= 5) {
        nextChronicle = appendWarChronicleEntry(
          nextChronicle,
          createWarChronicleEntry({
            day: prev.day,
            category: 'GOVERNANCE',
            title: `${def.title} 5품 극품 승급`,
            detail: `${heroName} 장수가 ${def.title} 최고 품계(5품)에 올라 조정을 반석 위에 세웠습니다.`,
            eraBadge: `${def.hanja} 5품`,
            milestoneKey: `samgong_max_${seatId}`,
          })
        );
      }
      const nextSave: GameSaveState = {
        ...prev,
        gold: prev.gold - inner.goldCost,
        fame: prev.fame - inner.fameCost,
        threeExcellencies: inner.nextState,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel'),
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          `${def.title} ${inner.newRank}품 승급`,
          `${heroName}(${def.title})의 관직 품계가 ${inner.newRank}품으로 승급되었습니다.`,
          'GOOD'
        ),
        warChronicle: nextChronicle,
      };
      return {
        ...nextSave,
        warChronicle: syncWarChronicleMilestones(nextSave),
      };
    });
    return `${heroName}(${def.title}) 품계를 ${res.newRank}품으로 승급했습니다!`;
  };

  // Daily supply claimable 1x/real calendar day; accumulates unclaimed days automatically
  const handleCollectDailySupply = () => {
    setSave((prev) => {
      const synced = syncDailySupplyState(prev);
      const daysToClaim = synced.accumulatedSupplyDays;
      if (daysToClaim <= 0) return synced;
      playSfx('heal');
      const buffs = getCastleGlobalBuffs(synced.buildings, {
        assignments: synced.citadelAssignments,
        roster: synced.roster,
        councilStrategistId: synced.citadelCouncilStrategistId,
        publicOrder: synced.citadelPublicOrder,
        popularSupport: synced.citadelPopularSupport,
        day: synced.day,
        policyId: synced.citadelPolicy ?? 'BALANCED',
        strategyTechLevels: synced.strategyTechLevels,
        conqueredProvinceIds: synced.conqueredProvinceIds,
        threeExcellencies: synced.threeExcellencies,
        gukgiBenefitLevels: synced.gukgiBenefitLevels,
      });
      const today = getTodayDateKey();
      const prevBooks = synced.droppedMilitaryBooks ?? { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 };
      const dailyWorkshop = getDailyWorkshopMaterialYields(synced.buildings);
      const nextWorkshopMats: Partial<Record<CitadelWorkshopMaterialId, number>> = {
        ...(synced.citadelWorkshopMaterials ?? {}),
      };
      const workshopParts: string[] = [];
      for (const mat of CITADEL_WORKSHOP_MATERIALS) {
        const gain = (dailyWorkshop[mat.id] ?? 0) * daysToClaim;
        if (gain > 0) {
          nextWorkshopMats[mat.id] = (nextWorkshopMats[mat.id] ?? 0) + gain;
          workshopParts.push(`${mat.name} +${gain}`);
        }
      }
      const dailyFoodGain = (buffs.dailyFood ?? 0) * daysToClaim;
      const dailyHerbsGain = (buffs.dailyHerbs ?? 0) * daysToClaim;
      return {
        ...synced,
        wood: synced.wood + buffs.dailyWood * daysToClaim,
        iron: synced.iron + buffs.dailyIron * daysToClaim,
        stone: synced.stone + buffs.dailyStone * daysToClaim,
        gold: synced.gold + buffs.dailyGold * daysToClaim,
        food: (synced.food ?? 0) + dailyFoodGain,
        herbs: (synced.herbs ?? 0) + dailyHerbsGain,
        recruitTickets: synced.recruitTickets + daysToClaim,
        citadelWorkshopMaterials: nextWorkshopMats,
        droppedMilitaryBooks: {
          ...prevBooks,
          LOW: (prevBooks.LOW ?? 0) + buffs.dailyBooks * daysToClaim,
        },
        citadelChronicle: appendCitadelChronicle(
          synced.citadelChronicle,
          synced.day,
          `일일 보급 수령 (${daysToClaim}일분)`,
          `목재 +${buffs.dailyWood * daysToClaim}, 철광 +${buffs.dailyIron * daysToClaim}, 석재 +${buffs.dailyStone * daysToClaim}, 은화 +${buffs.dailyGold * daysToClaim}${
            dailyFoodGain > 0 ? `, 식량 +${dailyFoodGain}` : ''
          }${dailyHerbsGain > 0 ? `, 약초 +${dailyHerbsGain}` : ''}${
            workshopParts.length > 0 ? ` · 치소 공방 재료(${workshopParts.join(', ')})` : ''
          }을 수령했습니다.`,
          'GOOD'
        ),
        lastSupplyClaimDate: today,
        lastSupplyCheckDate: today,
        accumulatedSupplyDays: 0,
      };
    });
  };

  const handlePerformCitadelAffair = (affairId: CitadelAffairId): string => {
    const def = CITADEL_AFFAIRS.find((a) => a.id === affairId);
    if (!def) return '내정 정무를 찾을 수 없습니다.';
    if (save.citadelAffairsUsed?.[affairId]) {
      return `금일 [${def.name}] 집무는 이미 완료되었습니다. 전투 후 하루 보내기로 초기화됩니다.`;
    }
    const govOpts = {
      assignments: save.citadelAssignments,
      roster: save.roster,
      councilStrategistId: save.citadelCouncilStrategistId,
      publicOrder: save.citadelPublicOrder,
      popularSupport: save.citadelPopularSupport,
      day: save.day,
      policyId: save.citadelPolicy ?? 'BALANCED',
      strategyTechLevels: save.strategyTechLevels,
      conqueredProvinceIds: save.conqueredProvinceIds,
    };
    const yields = getCitadelAffairYields(save.buildings, affairId, govOpts);
    if (save.gold < yields.goldCost) {
      return `은화가 부족합니다. (은화 ${yields.goldCost} 필요)`;
    }
    playSfx('heal');
    const parts: string[] = [];
    if (yields.gold > 0) parts.push(`은화 +${yields.gold}`);
    if (yields.wood > 0) parts.push(`목재 +${yields.wood}`);
    if (yields.iron > 0) parts.push(`철광 +${yields.iron}`);
    if (yields.stone > 0) parts.push(`석재 +${yields.stone}`);
    if (yields.masterBooks > 0) parts.push(`명장비결 +${yields.masterBooks}`);
    if (yields.refinementStones > 0) parts.push(`제련석 +${yields.refinementStones}`);
    if (yields.classManuals > 0) parts.push(`병종교본 +${yields.classManuals}`);
    if (yields.promotionSeals > 0) parts.push(`공훈인장 +${yields.promotionSeals}`);
    const affairWorkshop = getAffairWorkshopMaterialYields(save.buildings, affairId);
    if (yields.fame > 0) parts.push(`명성 +${yields.fame}`);
    if ((yields.food ?? 0) > 0) parts.push(`식량 +${yields.food}`);
    for (const mat of CITADEL_WORKSHOP_MATERIALS) {
      const gain = affairWorkshop[mat.id] ?? 0;
      if (gain > 0) parts.push(`${mat.name} +${gain}`);
    }
    setSave((prev) => {
      if (prev.citadelAffairsUsed?.[affairId] || prev.gold < yields.goldCost) return prev;
      const nextOrder = Math.max(0, Math.min(100, (prev.citadelPublicOrder ?? 75) + (yields.publicOrderDelta ?? 0)));
      const nextSupport = Math.max(0, Math.min(100, (prev.citadelPopularSupport ?? 75) + (yields.popularSupportDelta ?? 0)));
      const nextWorkshopMats: Partial<Record<CitadelWorkshopMaterialId, number>> = {
        ...(prev.citadelWorkshopMaterials ?? {}),
      };
      for (const [matId, gain] of Object.entries(affairWorkshop) as [CitadelWorkshopMaterialId, number][]) {
        if (gain > 0) {
          nextWorkshopMats[matId] = (nextWorkshopMats[matId] ?? 0) + gain;
        }
      }
      return {
        ...prev,
        gold: prev.gold - yields.goldCost + yields.gold,
        food: (prev.food ?? 0) + (yields.food ?? 0),
        wood: prev.wood + yields.wood,
        iron: prev.iron + yields.iron,
        stone: prev.stone + yields.stone,
        fame: prev.fame + yields.fame,
        masterBooks: (prev.masterBooks ?? 0) + yields.masterBooks,
        refinementStones: prev.refinementStones + yields.refinementStones,
        classManuals: prev.classManuals + yields.classManuals,
        promotionSeals: prev.promotionSeals + yields.promotionSeals,
        citadelWorkshopMaterials: nextWorkshopMats,
        citadelPublicOrder: nextOrder,
        citadelPopularSupport: nextSupport,
        citadelAffairsUsed: {
          ...(prev.citadelAffairsUsed ?? {}),
          [affairId]: true,
        },
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel'),
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          `집무 완료 · ${def.name}`,
          parts.join(' · '),
          'GOOD'
        ),
      };
    });
    return `[${def.name}] 집무 완료! (${parts.join(' · ')})`;
  };

  const handleOperateCitadelFacility = (buildingId: BuildingId): string => {
    const preview = operateCitadelFacility(save, buildingId);
    if (!preview.ok) return preview.message;
    playSfx('heal');
    setSave((prev) => {
      const res = operateCitadelFacility(prev, buildingId);
      if (!res.ok) return prev;
      return {
        ...res.nextSave,
        dailyQuests: incrementDailyQuest(res.nextSave.dailyQuests, 'daily_citadel'),
        citadelChronicle: appendCitadelChronicle(
          res.nextSave.citadelChronicle,
          res.nextSave.day,
          `시설 가동 · ${CASTLE_BUILDINGS[buildingId].name.split(' · ')[0]}`,
          res.message,
          'GOOD'
        ),
      };
    });
    return preview.message;
  };

  const handleOperateAllCitadelFacilities = (): string => {
    let cur = save;
    let opsCount = 0;
    const msgs: string[] = [];
    for (const bid of Object.keys(CASTLE_BUILDINGS) as BuildingId[]) {
      const res = operateCitadelFacility(cur, bid);
      if (res.ok) {
        cur = res.nextSave;
        opsCount += 1;
        msgs.push(CASTLE_BUILDINGS[bid].name.split(' · ')[0]);
      }
    }
    if (opsCount === 0) {
      return '오늘 가동 가능한 치소 시설이 모두 완료되었거나 아직 축조된 시설이 없습니다.';
    }
    playSfx('levelup');
    setSave((prev) => {
      let next = prev;
      let count = 0;
      for (const bid of Object.keys(CASTLE_BUILDINGS) as BuildingId[]) {
        const res = operateCitadelFacility(next, bid);
        if (res.ok) {
          next = res.nextSave;
          count += 1;
        }
      }
      if (count === 0) return prev;
      return {
        ...next,
        dailyQuests: incrementDailyQuest(next.dailyQuests, 'daily_citadel'),
        citadelChronicle: appendCitadelChronicle(
          next.citadelChronicle,
          next.day,
          `전 시설 일괄 가동 (${count}개)`,
          `${msgs.join(', ')} 가동으로 보급·재료를 수확했습니다.`,
          'GOOD'
        ),
      };
    });
    return `${opsCount}개 치소 시설 일괄 가동 완료! (${msgs.join(' · ')})`;
  };

  const handleResolveCitadelIncident = (choice: 'A' | 'B'): string => {
    const preview = resolveCitadelIncident(save, choice);
    if (!preview.ok) return preview.message;
    playSfx('select');
    setSave((prev) => {
      const res = resolveCitadelIncident(prev, choice);
      if (!res.ok) return prev;
      return {
        ...res.nextSave,
        citadelChronicle: appendCitadelChronicle(
          res.nextSave.citadelChronicle,
          res.nextSave.day,
          '치소 돌발 사건 결단',
          res.message,
          'INFO'
        ),
      };
    });
    return preview.message;
  };

  const handleCraftWeaponMaterial = (materialId: WeaponCraftMaterialId, qty = 1): string => {
    const preview = craftWeaponMaterial(save, materialId, qty);
    if (!preview.ok) return preview.reason ?? '재료 정련에 실패했습니다.';
    const mDef = WEAPON_CRAFT_MATERIALS[materialId];
    playSfx('combo');
    setSave((prev) => {
      const res = craftWeaponMaterial(prev, materialId, qty);
      if (!res.ok) return prev;
      return {
        ...prev,
        gold: prev.gold - res.goldSpent,
        wood: prev.wood - res.woodSpent,
        iron: prev.iron - res.ironSpent,
        stone: prev.stone - res.stoneSpent,
        weaponCraftMaterials: res.nextMaterials,
      };
    });
    return `[${mDef.name}] ${preview.craftedQty}개 정련 완료!`;
  };

  const handleUpgradeFormationWeapon = (weaponId: FormationWeaponId): string => {
    const def = FORMATION_WEAPON_DEFS.find((w) => w.id === weaponId);
    if (!def) return '진형 무기를 찾을 수 없습니다.';
    if ((save.buildings.imperial_forge ?? 0) <= 0) {
      return '천공병기감을 Lv.1 이상 축조해야 진형 무기를 강화할 수 있습니다.';
    }
    const curLv = save.formationWeaponLevels?.[weaponId] ?? 0;
    if (curLv >= def.maxLevel) return `${def.name}은(는) 이미 최고 강도(Lv.${def.maxLevel})입니다.`;
    const cost = getFormationWeaponUpgradeCost(weaponId, curLv);
    const bag = save.weaponCraftMaterials ?? {};
    if (save.gold < cost.gold) return `은화 ${cost.gold}이(가) 필요합니다.`;
    if ((bag[cost.primaryMatId] ?? 0) < cost.primaryQty || (bag[cost.secondaryMatId] ?? 0) < cost.secondaryQty) {
      return '필요한 무기 재료가 부족합니다. 야철광/석공소에서 정련하세요.';
    }
    playSfx('levelup');
    setSave((prev) => {
      const prevLv = prev.formationWeaponLevels?.[weaponId] ?? 0;
      if (prevLv >= def.maxLevel || (prev.buildings.imperial_forge ?? 0) <= 0) return prev;
      const c = getFormationWeaponUpgradeCost(weaponId, prevLv);
      const b = prev.weaponCraftMaterials ?? {};
      if (prev.gold < c.gold || (b[c.primaryMatId] ?? 0) < c.primaryQty || (b[c.secondaryMatId] ?? 0) < c.secondaryQty) {
        return prev;
      }
      return {
        ...prev,
        gold: prev.gold - c.gold,
        weaponCraftMaterials: {
          ...b,
          [c.primaryMatId]: Math.max(0, (b[c.primaryMatId] ?? 0) - c.primaryQty),
          [c.secondaryMatId]: Math.max(0, (b[c.secondaryMatId] ?? 0) - c.secondaryQty),
        },
        formationWeaponLevels: {
          ...(prev.formationWeaponLevels ?? {}),
          [weaponId]: prevLv + 1,
        },
      };
    });
    return `[${def.name}] 강도 Lv.${curLv + 1} 강화 완료!`;
  };

  const handleEducateChildAtTaehak = (lineageId: string, curriculumId?: TaehakCurriculumId): string => {
    const preview = educateChildAtTaehak(save, lineageId, curriculumId);
    if (!preview.ok) return preview.message;
    playSfx('levelup');
    setSave((prev) => {
      const res = educateChildAtTaehak(prev, lineageId, curriculumId);
      return res.ok ? res.nextSave : prev;
    });
    return preview.message;
  };

  const handleChangeRationMode = (mode: ExpeditionRationMode) => {
    playSfx('select');
    setSave((prev) => ({
      ...prev,
      expeditionRationMode: mode,
    }));
  };

  const handleConvertFoodToHorseFeed = (): string => {
    if ((save.food ?? 0) < 30) return '둔전 식량 30이 필요합니다.';
    playSfx('heal');
    setSave((prev) => {
      if ((prev.food ?? 0) < 30) return prev;
      const bag = normalizeHorseItems(prev.horseItems);
      return {
        ...prev,
        food: (prev.food ?? 0) - 30,
        horseItems: {
          ...bag,
          feed: bag.feed + 2,
        },
      };
    });
    return '식량 30을 가공해 군마 건초 +2개를 비축했습니다!';
  };

  const handleExecuteMerchantTrade = (offerId: string): string => {
    const preview = executeMerchantTrade(save, offerId);
    if (!preview.ok) return preview.message;
    playSfx('combo');
    setSave((prev) => {
      const res = executeMerchantTrade(prev, offerId);
      return res.ok ? res.nextSave : prev;
    });
    return preview.message;
  };

  // ============================================================
  // 통합 경제 · 치소 상점 · 생활 생산 · 12주 교역 · 경매 · 물품 사용
  // ============================================================
  const handleBuyChisoItem = (itemId: string, quantity: number): string => {
    const preview = buyChisoExclusiveItem(save, { itemId, quantity });
    if (!preview.ok) return preview.message;
    playSfx('select');
    setSave((prev) => {
      const res = buyChisoExclusiveItem(prev, { itemId, quantity });
      return res.ok ? { ...res.save, dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel') } : prev;
    });
    return preview.message;
  };

  const handleCraftLifeItem = (recipeId: string, crafterHeroId: string | null): string => {
    const fixedRoll = Math.random();
    const preview = executeCraftingRecipe(save, { recipeId, crafterHeroId, rng: () => fixedRoll });
    if (!preview.ok) return preview.message;
    playSfx(preview.quality === 'MASTERWORK' ? 'combo' : 'levelup');
    setSave((prev) => {
      const res = executeCraftingRecipe(prev, { recipeId, crafterHeroId, rng: () => fixedRoll });
      return res.ok ? { ...res.save, dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel') } : prev;
    });
    return preview.message;
  };

  const handleBuyRegionalItem = (provinceId: string, itemId: string, quantity: number): string => {
    const preview = buyFromRegionalMarket(save, { provinceId, itemId, quantity });
    if (!preview.ok) return preview.message;
    playSfx('select');
    setSave((prev) => {
      const res = buyFromRegionalMarket(prev, { provinceId, itemId, quantity });
      return res.ok ? res.save : prev;
    });
    return preview.message;
  };

  const handleSellRegionalItem = (provinceId: string, itemId: string, quantity: number): string => {
    const preview = sellToRegionalMarket(save, { provinceId, itemId, quantity });
    if (!preview.ok) return preview.message;
    playSfx('combo');
    setSave((prev) => {
      const res = sellToRegionalMarket(prev, { provinceId, itemId, quantity });
      return res.ok ? res.save : prev;
    });
    return preview.message;
  };

  const handleListAuctionItem = (params: {
    itemId: string;
    quantity: number;
    startingBid: number;
    buyoutPrice: number;
    durationDays: number;
    regionId: string;
  }): string => {
    const preview = listItemOnAuction(save, params);
    if (!preview.ok) return preview.message;
    playSfx('select');
    setSave((prev) => {
      const res = listItemOnAuction(prev, params);
      return res.ok ? res.save : prev;
    });
    return preview.message;
  };

  const handleBidAuctionItem = (listingId: string, bidAmount: number): string => {
    const preview = placeAuctionBid(save, { listingId, bidAmount });
    if (!preview.ok) return preview.message;
    playSfx('select');
    setSave((prev) => {
      const res = placeAuctionBid(prev, { listingId, bidAmount });
      return res.ok ? res.save : prev;
    });
    return preview.message;
  };

  const handleBuyoutAuctionItem = (listingId: string): string => {
    const preview = buyoutAuctionListing(save, { listingId });
    if (!preview.ok) return preview.message;
    playSfx('levelup');
    setSave((prev) => {
      const res = buyoutAuctionListing(prev, { listingId });
      return res.ok ? res.save : prev;
    });
    return preview.message;
  };

  const handleCancelAuctionListing = (listingId: string): string => {
    const preview = cancelAuctionListing(save, { listingId });
    if (!preview.ok) return preview.message;
    playSfx('select');
    setSave((prev) => {
      const res = cancelAuctionListing(prev, { listingId });
      return res.ok ? res.save : prev;
    });
    return preview.message;
  };

  const handleUseBagItem = (itemId: string, targetHeroId?: string): string => {
    const preview = useCatalogItemOnHeroOrArmy(save, { itemId, targetHeroId });
    if (!preview.ok) return preview.message;
    playSfx('heal');
    setSave((prev) => {
      const res = useCatalogItemOnHeroOrArmy(prev, { itemId, targetHeroId });
      return res.ok ? { ...res.save, dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_growth') } : prev;
    });
    return preview.message;
  };

  const handlePerformCitadelCouncilOrder = (orderId: CitadelCouncilOrderId): string => {
    const def = CITADEL_COUNCIL_ORDERS.find((o) => o.id === orderId);
    if (!def) return '군의 명령을 찾을 수 없습니다.';
    if (save.citadelCouncilUsed?.[orderId]) {
      return `금일 [${def.name}] 군의는 이미 집행되었습니다.`;
    }
    if (save.gold < def.goldCost) {
      return `은화가 부족합니다. (은화 ${def.goldCost} 필요)`;
    }
    playSfx('levelup');
    const strategistHero = save.citadelCouncilStrategistId
      ? save.roster[save.citadelCouncilStrategistId]
      : undefined;
    const councilBonus = getCouncilStrategistBonus(strategistHero);
    let summary = '';

    setSave((prev) => {
      if (prev.citadelCouncilUsed?.[orderId] || prev.gold < def.goldCost) return prev;
      const curOrder = prev.citadelPublicOrder ?? 75;
      const curSupport = prev.citadelPopularSupport ?? 75;
      if (orderId === 'PATROL_ORDER') {
        const orderGain = 10 + (councilBonus.heroId ? 3 : 0);
        const supportGain = 5 + (councilBonus.heroId ? 2 : 0);
        const nextOrder = Math.min(100, curOrder + orderGain);
        const nextSupport = Math.min(100, curSupport + supportGain);
        summary = `치안 +${orderGain}, 민심 +${supportGain}, 명성 +4`;
        return {
          ...prev,
          gold: prev.gold - def.goldCost,
          fame: prev.fame + 4,
          citadelPublicOrder: nextOrder,
          citadelPopularSupport: nextSupport,
          citadelCouncilUsed: { ...(prev.citadelCouncilUsed ?? {}), [orderId]: true },
          dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel'),
          citadelChronicle: appendCitadelChronicle(prev.citadelChronicle, prev.day, '치안 순찰 집행', summary, 'GOOD'),
        };
      }
      if (orderId === 'HOST_BANQUET') {
        const supportGain = 12 + (councilBonus.heroId ? 3 : 0);
        const nextRoster: Record<string, HeroInstance> = {};
        for (const [hid, h] of Object.entries(prev.roster)) {
          nextRoster[hid] = {
            ...h,
            affection: Math.min(getHeroAffectionCap(hid), (h.affection ?? 0) + 4),
          };
        }
        const nextBonds = { ...prev.bonds };
        const activePairs = Object.keys(nextBonds).filter((pk) => {
          const b = nextBonds[pk];
          return prev.roster[b.heroes[0]] && prev.roster[b.heroes[1]] && b.affinity < 300;
        });
        for (const pk of activePairs.slice(0, 3)) {
          const b = nextBonds[pk];
          const nextAff = Math.min(300, b.affinity + 18);
          const nextLv = (nextAff >= 220 ? 3 : nextAff >= 120 ? 2 : nextAff >= 60 ? 1 : 0) as 0 | 1 | 2 | 3;
          nextBonds[pk] = { ...b, affinity: nextAff, level: nextLv };
        }
        summary = `민심 +${supportGain}, 휘하 장수 호감 +4, 인연 결속 +18, 명성 +6`;
        return {
          ...prev,
          gold: prev.gold - def.goldCost,
          fame: prev.fame + 6,
          roster: nextRoster,
          bonds: nextBonds,
          citadelPublicOrder: Math.min(100, curOrder + 3),
          citadelPopularSupport: Math.min(100, curSupport + supportGain),
          citadelCouncilUsed: { ...(prev.citadelCouncilUsed ?? {}), [orderId]: true },
          dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel'),
          citadelChronicle: appendCitadelChronicle(prev.citadelChronicle, prev.day, '치소 대연회 개최', summary, 'GOOD'),
        };
      }
      // SCOUT_TALENT
      const stonesGain = 2 + councilBonus.extraScoutStones;
      const booksGain = councilBonus.affairBonusPct >= 18 ? 2 : 1;
      const prevBooks = prev.droppedMilitaryBooks ?? { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 };
      summary = `등용패 +1, 공훈인장 +1, 제련석 +${stonesGain}, 초급병서 +${booksGain}, 명성 +5`;
      return {
        ...prev,
        gold: prev.gold - def.goldCost,
        fame: prev.fame + 5,
        recruitTickets: prev.recruitTickets + 1,
        promotionSeals: prev.promotionSeals + 1,
        refinementStones: prev.refinementStones + stonesGain,
        droppedMilitaryBooks: {
          ...prevBooks,
          LOW: (prevBooks.LOW ?? 0) + booksGain,
        },
        citadelCouncilUsed: { ...(prev.citadelCouncilUsed ?? {}), [orderId]: true },
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel'),
        citadelChronicle: appendCitadelChronicle(prev.citadelChronicle, prev.day, '재야 인재 탐색 완료', summary, 'GOOD'),
      };
    });

    if (orderId === 'PATROL_ORDER') {
      return `[성내 치안 순찰] 집행 완료! (치안 +${10 + (councilBonus.heroId ? 3 : 0)} · 민심 +${5 + (councilBonus.heroId ? 2 : 0)} · 명성 +4)`;
    }
    if (orderId === 'HOST_BANQUET') {
      return `[치소 대연회] 성료! (민심 +${12 + (councilBonus.heroId ? 3 : 0)} · 휘하 장수 호감도 +4 · 인연 결속 강화)`;
    }
    return `[재야 인재 탐색] 보고 도착! (등용패 +1 · 공훈인장 +1 · 제련석 +${2 + councilBonus.extraScoutStones} · 초급병서 +${councilBonus.affairBonusPct >= 18 ? 2 : 1})`;
  };

  const handleExchangeMaterial = (
    kind:
      | 'CRAFT_STONE'
      | 'CRAFT_MANUAL'
      | 'SELL_BUNDLE'
      | 'CRAFT_BOOK_LOW'
      | 'CRAFT_SEALS'
      | 'CRAFT_MASTER_BOOKS'
      | 'CRAFT_WARLORD_TOKEN',
    qty = 1
  ) => {
    const safeQty = Math.max(1, Math.min(200, Math.floor(qty)));
    setSave((prev) => {
      if (kind === 'CRAFT_STONE' && prev.iron >= 25 * safeQty && prev.stone >= 20 * safeQty) {
        playSfx('select');
        return {
          ...prev,
          iron: prev.iron - 25 * safeQty,
          stone: prev.stone - 20 * safeQty,
          refinementStones: prev.refinementStones + 2 * safeQty,
        };
      }
      if (kind === 'CRAFT_MANUAL' && prev.wood >= 35 * safeQty && prev.gold >= 80 * safeQty) {
        playSfx('select');
        return {
          ...prev,
          wood: prev.wood - 35 * safeQty,
          gold: prev.gold - 80 * safeQty,
          classManuals: prev.classManuals + safeQty,
        };
      }
      if (
        kind === 'CRAFT_SEALS' &&
        prev.iron >= 30 * safeQty &&
        prev.stone >= 30 * safeQty &&
        prev.gold >= 140 * safeQty
      ) {
        playSfx('select');
        return {
          ...prev,
          iron: prev.iron - 30 * safeQty,
          stone: prev.stone - 30 * safeQty,
          gold: prev.gold - 140 * safeQty,
          promotionSeals: prev.promotionSeals + 2 * safeQty,
        };
      }
      if (kind === 'CRAFT_BOOK_LOW' && prev.wood >= 40 * safeQty && prev.gold >= 120 * safeQty) {
        playSfx('select');
        const prevBooks = prev.droppedMilitaryBooks ?? { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 };
        return {
          ...prev,
          wood: prev.wood - 40 * safeQty,
          gold: prev.gold - 120 * safeQty,
          droppedMilitaryBooks: {
            ...prevBooks,
            LOW: (prevBooks.LOW ?? 0) + safeQty,
          },
        };
      }
      if (
        kind === 'CRAFT_MASTER_BOOKS' &&
        prev.gold >= 160 * safeQty &&
        prev.wood >= 20 * safeQty &&
        prev.stone >= 20 * safeQty
      ) {
        playSfx('levelup');
        return {
          ...prev,
          gold: prev.gold - 160 * safeQty,
          wood: prev.wood - 20 * safeQty,
          stone: prev.stone - 20 * safeQty,
          masterBooks: (prev.masterBooks ?? 0) + 320 * safeQty,
        };
      }
      if (
        kind === 'CRAFT_WARLORD_TOKEN' &&
        prev.gold >= 300 * safeQty &&
        prev.promotionSeals >= 4 * safeQty
      ) {
        playSfx('levelup');
        return {
          ...prev,
          gold: prev.gold - 300 * safeQty,
          promotionSeals: prev.promotionSeals - 4 * safeQty,
          warlordFactionTokens: (prev.warlordFactionTokens ?? 0) + safeQty,
        };
      }
      if (
        kind === 'SELL_BUNDLE' &&
        prev.wood >= 20 * safeQty &&
        prev.iron >= 15 * safeQty &&
        prev.stone >= 15 * safeQty
      ) {
        playSfx('select');
        return {
          ...prev,
          wood: prev.wood - 20 * safeQty,
          iron: prev.iron - 15 * safeQty,
          stone: prev.stone - 15 * safeQty,
          gold: prev.gold + 180 * safeQty,
        };
      }
      return prev;
    });
  };

  const handleCraftWorkshopRecipe = (recipeId: string, qty = 1): string => {
    const safeQty = Math.max(1, Math.min(200, Math.floor(qty)));
    const check = canCraftWorkshopRecipe(save, recipeId);
    if (!check.ok || !check.recipe) {
      return check.reason ?? '제작 조건을 충족하지 못했습니다.';
    }
    const recipe = check.recipe;
    if (
      save.gold < recipe.goldCost * safeQty ||
      save.wood < (recipe.woodCost ?? 0) * safeQty ||
      save.iron < (recipe.ironCost ?? 0) * safeQty ||
      save.stone < (recipe.stoneCost ?? 0) * safeQty ||
      save.refinementStones < (recipe.refinementStonesCost ?? 0) * safeQty
    ) {
      return `${safeQty}회 제작에 필요한 자원이 부족합니다.`;
    }
    for (const [matId, needPer] of Object.entries(recipe.requiredWorkshopMaterials ?? {}) as [
      CitadelWorkshopMaterialId,
      number
    ][]) {
      if ((save.citadelWorkshopMaterials?.[matId] ?? 0) < needPer * safeQty) {
        return `${safeQty}회 제작에 필요한 전용 재료가 부족합니다.`;
      }
    }
    playSfx('levelup');
    setSave((prev) => {
      const recheck = canCraftWorkshopRecipe(prev, recipeId);
      if (!recheck.ok || !recheck.recipe) return prev;
      if (
        prev.gold < recipe.goldCost * safeQty ||
        prev.wood < (recipe.woodCost ?? 0) * safeQty ||
        prev.iron < (recipe.ironCost ?? 0) * safeQty ||
        prev.stone < (recipe.stoneCost ?? 0) * safeQty ||
        prev.refinementStones < (recipe.refinementStonesCost ?? 0) * safeQty
      ) {
        return prev;
      }
      const nextMats: Partial<Record<CitadelWorkshopMaterialId, number>> = {
        ...(prev.citadelWorkshopMaterials ?? {}),
      };
      for (const [matId, needPer] of Object.entries(recipe.requiredWorkshopMaterials ?? {}) as [
        CitadelWorkshopMaterialId,
        number
      ][]) {
        const have = nextMats[matId] ?? 0;
        if (have < needPer * safeQty) return prev;
        nextMats[matId] = Math.max(0, have - needPer * safeQty);
      }
      if (recipe.kind === 'MATERIAL' && recipe.outputMaterialId) {
        nextMats[recipe.outputMaterialId] =
          (nextMats[recipe.outputMaterialId] ?? 0) + (recipe.outputMaterialCount ?? 1) * safeQty;
      }
      const nextInventory = [...prev.inventory];
      if (recipe.kind === 'EQUIPMENT' && recipe.outputItemTemplateId) {
        for (let i = 0; i < safeQty; i++) {
          nextInventory.push({
            instanceId: createUniqueItemInstanceId(`workshop_${i}`),
            templateId: recipe.outputItemTemplateId,
            upgradeLevel: 0,
          });
        }
      }

      const outputLabel =
        recipe.kind === 'EQUIPMENT' && recipe.outputItemTemplateId
          ? ITEM_TEMPLATES[recipe.outputItemTemplateId]?.name ?? recipe.title
          : recipe.title;

      return {
        ...prev,
        gold: Math.max(0, prev.gold - recipe.goldCost * safeQty),
        wood: Math.max(0, prev.wood - (recipe.woodCost ?? 0) * safeQty),
        iron: Math.max(0, prev.iron - (recipe.ironCost ?? 0) * safeQty),
        stone: Math.max(0, prev.stone - (recipe.stoneCost ?? 0) * safeQty),
        refinementStones: Math.max(0, prev.refinementStones - (recipe.refinementStonesCost ?? 0) * safeQty),
        citadelWorkshopMaterials: nextMats,
        inventory: nextInventory,
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          recipe.kind === 'EQUIPMENT' ? `신화 병기 단조 · ${outputLabel}` : `공방 재료 정제 · ${outputLabel}`,
          recipe.kind === 'EQUIPMENT'
            ? `치소 공방에서 [${outputLabel}] ${safeQty}점을 단조해 보물 창고에 보관했습니다.`
            : `치소 전용 재료 [${outputLabel}] ${safeQty}회 정제를 완료했습니다.`,
          'GOOD'
        ),
      };
    });
    if (recipe.kind === 'EQUIPMENT' && recipe.outputItemTemplateId) {
      const itemName = ITEM_TEMPLATES[recipe.outputItemTemplateId]?.name ?? recipe.title;
      return `신화 무기 [${itemName}] ${safeQty}점 단조 성공! 보물 창고에 지급되었습니다.`;
    }
    return `[${recipe.title}] ×${safeQty} 완료!`;
  };

  const handleSynthesizeMilitaryBook = (fromGrade: 'LOW' | 'MID' | 'HIGH', qty = 1) => {
    const safeQty = Math.max(1, Math.min(100, Math.floor(qty)));
    const recipeMap = {
      LOW: { toGrade: 'MID' as const, goldCost: 120 },
      MID: { toGrade: 'HIGH' as const, goldCost: 240 },
      HIGH: { toGrade: 'LEGEND' as const, goldCost: 480 },
    };
    const recipe = recipeMap[fromGrade];
    setSave((prev) => {
      const books = prev.droppedMilitaryBooks ?? { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 };
      if ((books[fromGrade] ?? 0) < 3 * safeQty || prev.gold < recipe.goldCost * safeQty) return prev;
      playSfx('levelup');
      return {
        ...prev,
        gold: prev.gold - recipe.goldCost * safeQty,
        droppedMilitaryBooks: {
          ...books,
          [fromGrade]: (books[fromGrade] ?? 0) - 3 * safeQty,
          [recipe.toGrade]: (books[recipe.toGrade] ?? 0) + safeQty,
        },
      };
    });
  };

  const handleToggleCitadelEdict = (edictId: CitadelEdictId) => {
    const def = CITADEL_EDICTS.find((e) => e.id === edictId);
    if (!def) return;
    playSfx('select');
    setSave((prev) => {
      const current = prev.activeCitadelEdicts ?? [];
      if (current.includes(edictId)) {
        return {
          ...prev,
          gold: prev.gold + def.goldCost,
          activeCitadelEdicts: current.filter((id) => id !== edictId),
        };
      }
      if (current.length >= 2 || prev.gold < def.goldCost) return prev;
      return {
        ...prev,
        gold: prev.gold - def.goldCost,
        activeCitadelEdicts: [...current, edictId],
      };
    });
  };

  const handleChangeCitadelReadinessStance = (stanceId: CitadelReadinessStanceId): string => {
    const def = CITADEL_READINESS_STANCES.find((s) => s.id === stanceId);
    if (!def) return '유효하지 않은 군령 태세입니다.';
    if ((save.citadelReadinessStance ?? 'NORMAL_GARRISON') === stanceId) {
      return `현재 [${def.name}] 군령이 이미 발령 중입니다.`;
    }
    playSfx('select');
    setSave((prev) => {
      if ((prev.citadelReadinessStance ?? 'NORMAL_GARRISON') === stanceId) return prev;
      return {
        ...prev,
        citadelReadinessStance: stanceId,
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          `전군 군령 전환 · ${def.name}`,
          `${def.effectLabel} (${def.tradeoffLabel})`,
          'INFO'
        ),
      };
    });
    return `[${def.name}] 전군 군령 발령 완료! (${def.effectLabel})`;
  };

  const handleLaunchCitadelStratagemOp = (opId: CitadelStratagemOpId): string => {
    const def = CITADEL_STRATAGEM_OPS.find((o) => o.id === opId);
    if (!def) return '유효하지 않은 모략 공작입니다.';
    if (save.activeCitadelStratagemOp) {
      const curDef = CITADEL_STRATAGEM_OPS.find((o) => o.id === save.activeCitadelStratagemOp);
      return `이미 [${curDef?.name ?? save.activeCitadelStratagemOp}] 작전이 대기 중입니다. 다음 전투 후 새로 착수할 수 있습니다.`;
    }
    if (
      save.gold < def.goldCost ||
      save.wood < (def.woodCost ?? 0) ||
      save.iron < (def.ironCost ?? 0)
    ) {
      return '모략 공작 착수에 필요한 은화 또는 자재가 부족합니다.';
    }
    playSfx('skill');
    setSave((prev) => {
      if (
        prev.activeCitadelStratagemOp ||
        prev.gold < def.goldCost ||
        prev.wood < (def.woodCost ?? 0) ||
        prev.iron < (def.ironCost ?? 0)
      ) {
        return prev;
      }
      const nextOrder =
        opId === 'COUNTER_INTEL'
          ? Math.min(100, (prev.citadelPublicOrder ?? 75) + 6)
          : prev.citadelPublicOrder ?? 75;
      return {
        ...prev,
        gold: prev.gold - def.goldCost,
        wood: prev.wood - (def.woodCost ?? 0),
        iron: prev.iron - (def.ironCost ?? 0),
        citadelPublicOrder: nextOrder,
        activeCitadelStratagemOp: opId,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel'),
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          `모략 공작 착수 · ${def.name}`,
          def.effectDesc,
          'GOOD'
        ),
      };
    });
    return `[${def.name}] 공작 준비 완료! 다음 출진 개전 즉시 발동합니다.${opId === 'COUNTER_INTEL' ? ' (치안 +6 즉시 반영)' : ''}`;
  };

  const handlePerformCitadelDiplomacy = (actionId: CitadelDiplomacyActionId): string => {
    const def = CITADEL_DIPLOMACY_ACTIONS.find((a) => a.id === actionId);
    if (!def) return '유효하지 않은 외교 사절입니다.';
    if (save.citadelDiplomacyUsedToday) {
      return '오늘의 외교 사절 파견은 이미 완료했습니다. (하루 1회)';
    }
    if (save.gold < def.goldCost || save.wood < (def.woodCost ?? 0)) {
      return '외교 사절 파견에 필요한 자원이 부족합니다.';
    }
    playSfx('heal');
    setSave((prev) => {
      if (
        prev.citadelDiplomacyUsedToday ||
        prev.gold < def.goldCost ||
        prev.wood < (def.woodCost ?? 0)
      ) {
        return prev;
      }
      let nextFame = prev.fame;
      let nextTickets = prev.recruitTickets;
      let nextSeals = prev.promotionSeals;
      let nextManuals = prev.classManuals;
      let nextStones = prev.refinementStones;
      let nextMasterBooks = prev.masterBooks ?? 0;
      let nextTokens = prev.warlordFactionTokens ?? 0;
      let nextOrder = prev.citadelPublicOrder ?? 75;
      let nextSupport = prev.citadelPopularSupport ?? 75;

      if (actionId === 'ALLIANCE_TRIBUTE') {
        nextFame += 14;
        nextTickets += 1;
        nextSeals += 1;
        nextSupport = Math.min(100, nextSupport + 4);
      } else if (actionId === 'RECRUIT_DEFECTORS') {
        nextManuals += 2;
        nextStones += 3;
        nextOrder = Math.min(100, nextOrder + 4);
        nextFame += 8;
      } else {
        nextFame += 20;
        nextMasterBooks += 150;
        nextTokens += 1;
        nextSupport = Math.min(100, nextSupport + 6);
      }

      return {
        ...prev,
        gold: prev.gold - def.goldCost,
        wood: prev.wood - (def.woodCost ?? 0),
        fame: nextFame,
        recruitTickets: nextTickets,
        promotionSeals: nextSeals,
        classManuals: nextManuals,
        refinementStones: nextStones,
        masterBooks: nextMasterBooks,
        warlordFactionTokens: nextTokens,
        citadelPublicOrder: nextOrder,
        citadelPopularSupport: nextSupport,
        citadelDiplomacyUsedToday: true,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel'),
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          `천하 외교 · ${def.name}`,
          def.rewardSummary,
          'GOOD'
        ),
      };
    });
    return `[${def.name}] 사절 파견 성사! (${def.rewardSummary})`;
  };

  const handleChangeFormation = (id: FormationId) => {
    playSfx('select');
    setSave((prev) => {
      const unlocked = prev.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS;
      if (id !== 'PURSUIT' && !unlocked.includes(id)) return prev;
      const nextRoster: Record<string, HeroInstance> = {};
      for (const [hid, h] of Object.entries(prev.roster)) {
        if (id === 'PURSUIT') {
          nextRoster[hid] = { ...h, formationId: 'PURSUIT' };
        } else if (h.extraFormationId === id || h.formationAcquisitionSlots?.includes(id)) {
          nextRoster[hid] = { ...h, formationId: id };
        } else {
          nextRoster[hid] = h;
        }
      }
      return { ...prev, formationId: id, roster: nextRoster };
    });
  };

  const handleChangeHeroFormation = (heroId: string, id: FormationId) => {
    playSfx('select');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const unlocked = prev.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS;
      if (
        id === 'PURSUIT' ||
        (id in FORMATIONS && unlocked.includes(id) && h.formationAcquisitionSlots?.includes(id))
      ) {
        return {
          ...prev,
          roster: {
            ...prev.roster,
            [heroId]: {
              ...h,
              formationId: id,
            },
          },
        };
      }
      const res = assignHeroExtraFormation(h, id, unlocked);
      if (!res.ok) return prev;
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: res.nextHero,
        },
      };
    });
  };

  const handleAssignHeroExtraFormation = (
    heroId: string,
    id: FormationId
  ): { ok: boolean; message: string } => {
    const h = save.roster[heroId];
    if (!h) return { ok: false, message: '장수를 찾을 수 없습니다.' };
    const unlocked = save.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS;
    const res = assignHeroExtraFormation(h, id, unlocked);
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('select');
    setSave((prev) => {
      const curHero = prev.roster[heroId];
      if (!curHero) return prev;
      const curUnlocked = prev.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS;
      const r = assignHeroExtraFormation(curHero, id, curUnlocked);
      if (!r.ok) return prev;
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: r.nextHero,
        },
      };
    });
    return { ok: true, message: res.message };
  };

  const handleUpgradeFormationDoctrine = (
    formationId: FormationId
  ): { ok: boolean; message: string } => {
    const fName = FORMATIONS[formationId]?.name ?? formationId;
    const curLv = save.formationLevels?.[formationId] ?? 1;
    if (curLv >= MAX_FORMATION_LEVEL) {
      return { ok: false, message: `[${fName}] 진형은 이미 최고 단계(Lv.${MAX_FORMATION_LEVEL})입니다.` };
    }
    const cost = getFormationUpgradeCost(curLv);
    if (!cost) {
      return { ok: false, message: '더 이상 진형을 승급할 수 없습니다.' };
    }
    if (save.gold < cost.gold || save.wood < cost.wood || save.stone < cost.stone) {
      return {
        ok: false,
        message: `[${fName}] 승급에는 은화 ${cost.gold.toLocaleString()} · 목재 ${cost.wood} · 석재 ${cost.stone}이 필요합니다.`,
      };
    }
    playSfx('levelup');
    setSave((prev) => {
      const latestLv = prev.formationLevels?.[formationId] ?? 1;
      if (latestLv >= MAX_FORMATION_LEVEL) return prev;
      const latestCost = getFormationUpgradeCost(latestLv);
      if (
        !latestCost ||
        prev.gold < latestCost.gold ||
        prev.wood < latestCost.wood ||
        prev.stone < latestCost.stone
      ) {
        return prev;
      }
      const curDrills = normalizeDailyTrainingDrills(prev.dailyTrainingDrills);
      return {
        ...prev,
        gold: prev.gold - latestCost.gold,
        wood: prev.wood - latestCost.wood,
        stone: prev.stone - latestCost.stone,
        formationLevels: {
          ...prev.formationLevels,
          [formationId]: latestLv + 1,
        },
        dailyTrainingDrills: {
          ...curDrills,
          upgradesDone: curDrills.upgradesDone + 1,
        },
      };
    });
    return {
      ok: true,
      message: `[${fName}] 진형을 Lv.${curLv + 1}(으)로 승급했습니다!`,
    };
  };

  const handleTrainElement = (heroId: string) => {
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const curLv = h.elementLevel ?? 1;
      if (curLv >= MAX_ELEMENT_LEVEL) return prev;
      const cost = getElementTrainCost(curLv);
      if (!cost || prev.gold < cost.gold || prev.refinementStones < cost.stones) return prev;
      playSfx('levelup');
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        refinementStones: prev.refinementStones - cost.stones,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_growth'),
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            elementLevel: curLv + 1,
          },
        },
      };
    });
  };

  const handleAssignSlot = (heroId: string, row: 'FRONT' | 'BACK', lane: number) => {
    playSfx('select');
    setSave((prev) => {
      const existingOfHero = prev.formationSlots.find((s) => s.heroId === heroId);
      const occupantAtTarget = prev.formationSlots.find((s) => s.row === row && s.lane === lane);

      const filtered = prev.formationSlots.filter(
        (s) => s.heroId !== heroId && !(s.row === row && s.lane === lane)
      );

      const nextSlots: FormationSlot[] = [...filtered, { heroId, row, lane }];

      if (occupantAtTarget && occupantAtTarget.heroId !== heroId && existingOfHero) {
        nextSlots.push({
          heroId: occupantAtTarget.heroId,
          row: existingOfHero.row,
          lane: existingOfHero.lane,
        });
      }

      const capped = nextSlots.slice(0, MAX_DEPLOY_UNITS);
      return {
        ...prev,
        formationSlots: capped,
        deployedIds: capped.map((s) => s.heroId),
      };
    });
  };

  const handleRemoveFromFormation = (heroId: string) => {
    playSfx('select');
    setSave((prev) => {
      if (prev.formationSlots.length <= 1) return prev;
      const nextSlots = prev.formationSlots.filter((s) => s.heroId !== heroId);
      return {
        ...prev,
        formationSlots: nextSlots,
        deployedIds: nextSlots.map((s) => s.heroId),
      };
    });
  };

  const handleAutoFillFormation = () => {
    playSfx('select');
    setSave((prev) => {
      const nextSlots = buildAutoFormationSlots(prev.roster);
      return {
        ...prev,
        formationSlots: nextSlots,
        deployedIds: nextSlots.map((s) => s.heroId),
      };
    });
  };

  const handleChangeOrPromoteClass = (heroId: string, classId: TroopClassId) => {
    const cls = TROOP_CLASSES[classId];
    if (!cls || !canHeroUseExclusiveTroopClass(heroId, classId)) return;
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const already = h.unlockedClasses.includes(classId);
      const devCost = getTroopClassDevCost(classId, prev);
      if (!already) {
        if (prev.classManuals < devCost.manualCost) return prev;
        const afford = canAffordFinanceCost(prev, {
          gold: devCost.goldCost,
          militaryFund: devCost.militaryFundCost,
          munitions: devCost.munitionsCost,
        });
        if (!afford.ok) return prev;
      }
      playSfx('levelup');
      const nextEq = { ...h.equippedItems };
      if (nextEq.TROOP) {
        delete nextEq.TROOP;
      }
      const res = getHeroTroopResources(prev);
      return {
        ...prev,
        gold: already ? prev.gold : Math.max(0, res.gold - devCost.goldCost),
        militaryFund: already ? res.militaryFund : Math.max(0, res.militaryFund - devCost.militaryFundCost),
        munitions: already ? res.munitions : Math.max(0, res.munitions - devCost.munitionsCost),
        classManuals: already ? prev.classManuals : prev.classManuals - devCost.manualCost,
        financeLedger: already
          ? prev.financeLedger
          : appendFinanceLedgerEntry(prev.financeLedger, {
              day: prev.day,
              category: 'TROOP_DEVELOPMENT',
              label: `${HERO_TEMPLATES[heroId]?.name ?? heroId} · ${cls.name} 해금 (${devCost.tierLabel})`,
              goldDelta: devCost.goldCost > 0 ? -devCost.goldCost : undefined,
              militaryFundDelta: devCost.militaryFundCost > 0 ? -devCost.militaryFundCost : undefined,
              munitionsDelta: devCost.munitionsCost > 0 ? -devCost.munitionsCost : undefined,
            }),
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            troopClass: classId,
            equippedItems: nextEq,
            unlockedClasses: already ? h.unlockedClasses : [...h.unlockedClasses, classId],
          },
        },
      };
    });
  };

  const handleUnlockSpecialRegiment = (regimentId: string, goldCost: number, manualCost: number): boolean => {
    const prereq = canUnlockSpecialRegiment(regimentId, save.specialRegiments);
    if (!prereq.ok) return false;
    const devCost = getSpecialRegimentDevCost(regimentId, true, 1, save);
    const effGold = Math.min(goldCost, devCost.goldCost || goldCost);
    const effManuals = manualCost;
    if (save.classManuals < effManuals) return false;
    const afford = canAffordFinanceCost(save, {
      gold: effGold,
      militaryFund: devCost.militaryFundCost,
      munitions: devCost.munitionsCost,
    });
    if (!afford.ok) return false;
    playSfx('levelup');
    setSave((prev) => {
      if (!canUnlockSpecialRegiment(regimentId, prev.specialRegiments).ok) return prev;
      const pCost = getSpecialRegimentDevCost(regimentId, true, 1, prev);
      const pGold = Math.min(goldCost, pCost.goldCost || goldCost);
      if (prev.classManuals < effManuals) return prev;
      if (
        !canAffordFinanceCost(prev, {
          gold: pGold,
          militaryFund: pCost.militaryFundCost,
          munitions: pCost.munitionsCost,
        }).ok
      ) {
        return prev;
      }
      const res = getHeroTroopResources(prev);
      return {
        ...prev,
        gold: Math.max(0, res.gold - pGold),
        militaryFund: Math.max(0, res.militaryFund - pCost.militaryFundCost),
        munitions: Math.max(0, res.munitions - pCost.munitionsCost),
        classManuals: prev.classManuals - effManuals,
        financeLedger: appendFinanceLedgerEntry(prev.financeLedger, {
          day: prev.day,
          category: 'TROOP_DEVELOPMENT',
          label: `특수 병종 해금 (${regimentId})`,
          goldDelta: pGold > 0 ? -pGold : undefined,
          militaryFundDelta: pCost.militaryFundCost > 0 ? -pCost.militaryFundCost : undefined,
          munitionsDelta: pCost.munitionsCost > 0 ? -pCost.munitionsCost : undefined,
        }),
        specialRegiments: normalizeSpecialRegiments({
          ...(prev.specialRegiments ?? {}),
          [regimentId]: { unlocked: true, level: 1, progress: 0 },
        }),
      };
    });
    return true;
  };

  const handleTrainSpecialRegiment = (regimentId: string, goldCost: number, steps = 1): boolean => {
    const count = Math.max(1, Math.min(4, Math.floor(steps)));
    const devCost = getSpecialRegimentDevCost(regimentId, false, count, save);
    const totalGold = Math.min(goldCost * count, devCost.goldCost || goldCost * count);
    const afford = canAffordFinanceCost(save, {
      gold: totalGold,
      militaryFund: devCost.militaryFundCost,
      munitions: devCost.munitionsCost,
    });
    if (!afford.ok) return false;
    const initialCur = getSpecialRegimentState(regimentId, save.specialRegiments);
    if (!initialCur.unlocked) return false;
    if (initialCur.level >= MAX_REGIMENT_LEVEL && initialCur.progress >= 100) return false;
    playSfx('select');
    setSave((prev) => {
      const pCost = getSpecialRegimentDevCost(regimentId, false, count, prev);
      const pGold = Math.min(goldCost * count, pCost.goldCost || goldCost * count);
      if (
        !canAffordFinanceCost(prev, {
          gold: pGold,
          militaryFund: pCost.militaryFundCost,
          munitions: pCost.munitionsCost,
        }).ok
      ) {
        return prev;
      }
      const cur = getSpecialRegimentState(regimentId, prev.specialRegiments);
      if (!cur.unlocked) return prev;
      if (cur.level >= MAX_REGIMENT_LEVEL && cur.progress >= 100) return prev;
      const rawNext = cur.progress + 25 * count;
      const nextLevel =
        cur.level < MAX_REGIMENT_LEVEL
          ? Math.min(MAX_REGIMENT_LEVEL, cur.level + Math.floor(rawNext / 100))
          : cur.level;
      const nextProgress =
        nextLevel >= MAX_REGIMENT_LEVEL
          ? cur.level >= MAX_REGIMENT_LEVEL
            ? Math.min(100, rawNext)
            : 0
          : rawNext % 100;
      const res = getHeroTroopResources(prev);
      return {
        ...prev,
        gold: Math.max(0, res.gold - pGold),
        militaryFund: Math.max(0, res.militaryFund - pCost.militaryFundCost),
        munitions: Math.max(0, res.munitions - pCost.munitionsCost),
        financeLedger: appendFinanceLedgerEntry(prev.financeLedger, {
          day: prev.day,
          category: 'TROOP_DEVELOPMENT',
          label: `특수 병종 조련 (${regimentId} ×${count})`,
          goldDelta: pGold > 0 ? -pGold : undefined,
          militaryFundDelta: pCost.militaryFundCost > 0 ? -pCost.militaryFundCost : undefined,
          munitionsDelta: pCost.munitionsCost > 0 ? -pCost.munitionsCost : undefined,
        }),
        specialRegiments: normalizeSpecialRegiments({
          ...(prev.specialRegiments ?? {}),
          [regimentId]: {
            unlocked: true,
            level: nextLevel,
            progress: nextProgress,
            ...(cur.assignedHeroId ? { assignedHeroId: cur.assignedHeroId } : {}),
          },
        }),
      };
    });
    return true;
  };

  const handleAssignSpecialRegiment = (
    regimentId: string,
    heroId: string | undefined
  ): { ok: boolean; reason?: string } => {
    const check = assignSpecialRegimentToHero({
      specialRegiments: save.specialRegiments,
      regimentId,
      heroId,
    });
    if (!check.ok) {
      return { ok: false, reason: check.reason };
    }
    playSfx('select');
    setSave((prev) => {
      const latest = assignSpecialRegimentToHero({
        specialRegiments: prev.specialRegiments,
        regimentId,
        heroId,
      });
      if (!latest.ok) return prev;
      return {
        ...prev,
        specialRegiments: latest.nextSpecialRegiments,
      };
    });
    return { ok: true };
  };

  const handleEquipSpecialRegimentFromRoster = (
    regimentId: string,
    heroId: string | undefined
  ): { ok: boolean; reason?: string } => {
    playSfx('select');
    let result: { ok: boolean; reason?: string } = { ok: true };
    setSave((prev) => {
      const baseNormalized = normalizeSpecialRegiments(prev.specialRegiments);
      const cleared: Record<string, SpecialRegimentState> = {};
      for (const [rid, st] of Object.entries(baseNormalized)) {
        if (heroId && rid !== regimentId && st.assignedHeroId === heroId) {
          cleared[rid] = {
            unlocked: st.unlocked,
            level: st.level,
            progress: st.progress,
          };
        } else {
          cleared[rid] = st;
        }
      }
      const latest = assignSpecialRegimentToHero({
        specialRegiments: cleared,
        regimentId,
        heroId,
      });
      if (!latest.ok) {
        result = { ok: false, reason: latest.reason };
        return prev;
      }
      return {
        ...prev,
        specialRegiments: latest.nextSpecialRegiments,
      };
    });
    return result;
  };

  // ============================================================
  // 비기(秘技) · 사대 전설 습득 / 연마 / 전장 발동 기록 핸들러
  // ============================================================
  const handleUnlockSecretArt = (id: LegendarySecretArtId): { ok: boolean; message: string } => {
    const def = LEGENDARY_SECRET_ART_MAP[id];
    const cur = normalizeLegendarySecretArtsState(save.legendarySecretArts);
    if (cur[id]?.unlocked) {
      return { ok: false, message: `${def.name}의 비기는 이미 습득했습니다.` };
    }
    if (save.gold < def.unlockCostGold) {
      return { ok: false, message: `은화가 부족합니다. (${def.unlockCostGold.toLocaleString()} 필요)` };
    }
    if (save.classManuals < def.unlockCostManuals) {
      return { ok: false, message: `병종 교본이 부족합니다. (${def.unlockCostManuals} 필요)` };
    }
    if (save.refinementStones < def.unlockCostStones) {
      return { ok: false, message: `연마석이 부족합니다. (${def.unlockCostStones} 필요)` };
    }
    setSave((prev) => {
      const latest = normalizeLegendarySecretArtsState(prev.legendarySecretArts);
      if (latest[id]?.unlocked) return prev;
      return {
        ...prev,
        gold: prev.gold - def.unlockCostGold,
        classManuals: prev.classManuals - def.unlockCostManuals,
        refinementStones: prev.refinementStones - def.unlockCostStones,
        legendarySecretArts: {
          ...latest,
          [id]: { ...latest[id], id, unlocked: true, level: 1, totalActivations: 0 },
        },
      };
    });
    return {
      ok: true,
      message: `${def.title} ${def.name}의 [${def.secretArtName}] 비기를 습득했습니다! 전장 좌하단에서 발동 가능합니다.`,
    };
  };

  const handleUpgradeSecretArt = (id: LegendarySecretArtId): { ok: boolean; message: string } => {
    const def = LEGENDARY_SECRET_ART_MAP[id];
    const cur = normalizeLegendarySecretArtsState(save.legendarySecretArts);
    const st = cur[id];
    if (!st?.unlocked) {
      return { ok: false, message: '먼저 해당 전설의 비기를 습득해야 합니다.' };
    }
    if (st.level >= MAX_LEGENDARY_SECRET_ART_LEVEL) {
      return { ok: false, message: '이미 최고 경지(Lv.5)에 도달했습니다.' };
    }
    const nextLv = st.level + 1;
    const cost = def.upgradeCosts[nextLv];
    if (!cost) return { ok: false, message: '연마 비용 정보를 찾을 수 없습니다.' };
    if (save.gold < cost.gold) {
      return { ok: false, message: `은화가 부족합니다. (${cost.gold.toLocaleString()} 필요)` };
    }
    if (save.classManuals < cost.manuals) {
      return { ok: false, message: `병종 교본이 부족합니다. (${cost.manuals} 필요)` };
    }
    if (save.refinementStones < cost.stones) {
      return { ok: false, message: `연마석이 부족합니다. (${cost.stones} 필요)` };
    }
    setSave((prev) => {
      const latest = normalizeLegendarySecretArtsState(prev.legendarySecretArts);
      const latestSt = latest[id];
      if (!latestSt?.unlocked || latestSt.level >= MAX_LEGENDARY_SECRET_ART_LEVEL) return prev;
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        classManuals: prev.classManuals - cost.manuals,
        refinementStones: prev.refinementStones - cost.stones,
        legendarySecretArts: {
          ...latest,
          [id]: { ...latestSt, level: latestSt.level + 1 },
        },
      };
    });
    return {
      ok: true,
      message: `${def.title} ${def.name}의 비기가 Lv.${nextLv}로 연마되어 특수 기능이 개방되었습니다!`,
    };
  };

  const handleRecordSecretArtActivation = (id: LegendarySecretArtId) => {
    setSave((prev) => {
      const latest = normalizeLegendarySecretArtsState(prev.legendarySecretArts);
      const cur = latest[id];
      if (!cur?.unlocked) return prev;
      return {
        ...prev,
        legendarySecretArts: {
          ...latest,
          [id]: { ...cur, totalActivations: (cur.totalActivations ?? 0) + 1 },
        },
      };
    });
  };

  // ============================================================
  // 성약 신기 제단 · 이계 성기사 허저 전용 신기 핸들러
  // ============================================================
  const handleUnlockPaladinSanctuary = (): { ok: boolean; message: string } => {
    const cur = normalizePaladinSanctuaryState(save.paladinSanctuary);
    if (cur.unlocked) {
      return { ok: false, message: '성약 신기 제단은 이미 봉헌 개방되었습니다.' };
    }
    const gate = evaluatePaladinSanctuaryUnlock({
      roster: save.roster,
      buildings: save.buildings,
      conqueredProvinceIds: save.conqueredProvinceIds,
      highestDifficultyCleared: save.highestDifficultyCleared,
      gold: save.gold,
      refinementStones: save.refinementStones,
      iron: save.iron,
      citadelWorkshopMaterials: save.citadelWorkshopMaterials,
    });
    if (!gate.canUnlock) {
      return {
        ok: false,
        message: gate.reasons[0] ?? '성약 신기 제단 봉헌 선행 조건을 아직 충족하지 못했습니다.',
      };
    }
    const req = PALADIN_SANCTUARY_UNLOCK_REQUIREMENTS;
    const heavenlyCost = req.workshopMaterials.heavenly_iron_ingot ?? 4;
    playSfx('levelup');
    setSave((prev) => {
      const latest = normalizePaladinSanctuaryState(prev.paladinSanctuary);
      if (latest.unlocked) return prev;
      const recheck = evaluatePaladinSanctuaryUnlock({
        roster: prev.roster,
        buildings: prev.buildings,
        conqueredProvinceIds: prev.conqueredProvinceIds,
        highestDifficultyCleared: prev.highestDifficultyCleared,
        gold: prev.gold,
        refinementStones: prev.refinementStones,
        iron: prev.iron,
        citadelWorkshopMaterials: prev.citadelWorkshopMaterials,
      });
      if (!recheck.canUnlock) return prev;
      return {
        ...prev,
        gold: prev.gold - req.goldCost,
        refinementStones: prev.refinementStones - req.stonesCost,
        iron: prev.iron - req.ironCost,
        citadelWorkshopMaterials: {
          ...(prev.citadelWorkshopMaterials ?? {}),
          heavenly_iron_ingot: Math.max(
            0,
            (prev.citadelWorkshopMaterials?.heavenly_iron_ingot ?? 0) - heavenlyCost
          ),
        },
        paladinSanctuary: {
          ...latest,
          unlocked: true,
          consecrationLevel: 1,
          activeVowId: latest.activeVowId ?? PALADIN_SANCTUARY_VOWS[0].id,
        },
      };
    });
    return {
      ok: true,
      message: '성약 신기 제단 봉헌 완료! 허저(팔라딘)의 현실 기사도 맹세와 신기 성유물 단조가 개방되었습니다.',
    };
  };

  const handleUpgradePaladinSanctuary = (): { ok: boolean; message: string } => {
    const cur = normalizePaladinSanctuaryState(save.paladinSanctuary);
    if (!cur.unlocked) {
      return { ok: false, message: '먼저 성약 신기 제단을 봉헌 개방해 주세요.' };
    }
    if (cur.consecrationLevel >= PALADIN_SANCTUARY_MAX_LEVEL) {
      return { ok: false, message: `이미 최고 성약 단계(Lv.${PALADIN_SANCTUARY_MAX_LEVEL})에 도달했습니다.` };
    }
    const cost = getPaladinSanctuaryUpgradeCost(cur.consecrationLevel);
    if (save.gold < cost.gold || save.refinementStones < cost.stones || save.iron < cost.iron) {
      return {
        ok: false,
        message: `승급에는 은화 ${cost.gold} · 연마석 ${cost.stones} · 철광석 ${cost.iron}이 필요합니다.`,
      };
    }
    const nextLv = cur.consecrationLevel + 1;
    playSfx('combo');
    setSave((prev) => {
      const latest = normalizePaladinSanctuaryState(prev.paladinSanctuary);
      if (!latest.unlocked || latest.consecrationLevel >= PALADIN_SANCTUARY_MAX_LEVEL) return prev;
      const need = getPaladinSanctuaryUpgradeCost(latest.consecrationLevel);
      if (prev.gold < need.gold || prev.refinementStones < need.stones || prev.iron < need.iron) return prev;
      return {
        ...prev,
        gold: prev.gold - need.gold,
        refinementStones: prev.refinementStones - need.stones,
        iron: prev.iron - need.iron,
        paladinSanctuary: {
          ...latest,
          consecrationLevel: latest.consecrationLevel + 1,
          oathExp: (latest.oathExp ?? 0) + 100,
        },
      };
    });
    return {
      ok: true,
      message: `성약 신기 축성 Lv.${nextLv} 달성! 허저(팔라딘)의 맹세 위력과 장비 단조 권한이 강화되었습니다.`,
    };
  };

  const handleSelectPaladinVow = (vowId: PaladinVowId): { ok: boolean; message: string } => {
    const cur = normalizePaladinSanctuaryState(save.paladinSanctuary);
    if (!cur.unlocked) {
      return { ok: false, message: '먼저 성약 신기 제단을 봉헌 개방해 주세요.' };
    }
    const vowDef = getPaladinSanctuaryVowDef(vowId);
    playSfx('select');
    setSave((prev) => {
      const latest = normalizePaladinSanctuaryState(prev.paladinSanctuary);
      if (!latest.unlocked) return prev;
      return {
        ...prev,
        paladinSanctuary: {
          ...latest,
          activeVowId: vowDef.id,
        },
      };
    });
    return {
      ok: true,
      message: `[${vowDef.name}] 태세로 전환했습니다. (${vowDef.subtitle})`,
    };
  };

  const handleForgePaladinRelic = (templateId: string): { ok: boolean; message: string } => {
    const cur = normalizePaladinSanctuaryState(save.paladinSanctuary);
    if (!cur.unlocked) {
      return { ok: false, message: '먼저 성약 신기 제단을 봉헌 개방해 주세요.' };
    }
    const FORGEABLE_RELICS: Record<string, { reqLv: number; gold: number; iron: number; stone: number; ownerLabel: string }> = {
      wpn_paladin_oath_hammer: { reqLv: 2, gold: 1200, iron: 40, stone: 12, ownerLabel: '허저(팔라딘)' },
      arm_paladin_crusade_plate: { reqLv: 3, gold: 1400, iron: 50, stone: 16, ownerLabel: '허저(팔라딘)' },
      wpn_diaochan_shingi_glaive: { reqLv: 2, gold: 1200, iron: 40, stone: 12, ownerLabel: '초선(신기)' },
      arm_diaochan_shingi_silkmail: { reqLv: 3, gold: 1400, iron: 50, stone: 16, ownerLabel: '초선(신기)' },
      wpn_tianfeng_shingi_scroll: { reqLv: 2, gold: 1200, iron: 40, stone: 12, ownerLabel: '전풍(신기)' },
      arm_tianfeng_shingi_robe: { reqLv: 3, gold: 1400, iron: 50, stone: 16, ownerLabel: '전풍(신기)' },
      wpn_jushou_shingi_sword: { reqLv: 2, gold: 1200, iron: 40, stone: 12, ownerLabel: '저수(신기)' },
      arm_jushou_shingi_mail: { reqLv: 3, gold: 1400, iron: 50, stone: 16, ownerLabel: '저수(신기)' },
    };
    const spec = FORGEABLE_RELICS[templateId];
    const tpl = ITEM_TEMPLATES[templateId];
    if (!tpl || !spec) {
      return { ok: false, message: '단조할 수 없는 신기 장비입니다.' };
    }
    const reqLv = spec.reqLv;
    if (cur.consecrationLevel < reqLv) {
      return {
        ok: false,
        message: `${tpl.name} 단조에는 성약 축성 Lv.${reqLv} 이상이 필요합니다.`,
      };
    }
    const alreadyOwned =
      cur.forgedRelicIds.includes(templateId) ||
      save.inventory.some((it) => it.templateId === templateId);
    if (alreadyOwned) {
      return { ok: false, message: `${tpl.name}은(는) 이미 단조하여 보유 중입니다.` };
    }
    const goldCost = spec.gold;
    const ironCost = spec.iron;
    const stoneCost = spec.stone;
    if (save.gold < goldCost || save.iron < ironCost || save.refinementStones < stoneCost) {
      return {
        ok: false,
        message: `단조에는 은화 ${goldCost} · 철광석 ${ironCost} · 연마석 ${stoneCost}이 필요합니다.`,
      };
    }
    playSfx('combo');
    setSave((prev) => {
      const latest = normalizePaladinSanctuaryState(prev.paladinSanctuary);
      if (!latest.unlocked || latest.consecrationLevel < reqLv) return prev;
      if (
        latest.forgedRelicIds.includes(templateId) ||
        prev.inventory.some((it) => it.templateId === templateId)
      ) {
        return prev;
      }
      if (prev.gold < goldCost || prev.iron < ironCost || prev.refinementStones < stoneCost) return prev;
      const nextItem: InventoryItem = {
        instanceId: createUniqueItemInstanceId(`paladin_${templateId}`),
        templateId,
        upgradeLevel: 0,
      };
      return {
        ...prev,
        gold: prev.gold - goldCost,
        iron: prev.iron - ironCost,
        refinementStones: prev.refinementStones - stoneCost,
        inventory: [...prev.inventory, nextItem],
        paladinSanctuary: {
          ...latest,
          forgedRelicIds: Array.from(new Set([...latest.forgedRelicIds, templateId])),
        },
      };
    });
    return {
      ok: true,
      message: `영웅 등급 신기 [${tpl.name}] 단조 완료! 창고 또는 장수 육성에서 ${spec.ownerLabel}에게 장착할 수 있습니다.`,
    };
  };

  const handleUnlockMasterEmblem = (emblemId: string): { ok: boolean; message: string } => {
    const def = MASTER_EMBLEM_MAP[emblemId as MasterEmblemId];
    if (!def) return { ok: false, message: '존재하지 않는 명장 증표입니다.' };
    const norm = normalizeMasterEmblemsState(save.masterEmblems);
    if (norm[emblemId]?.unlocked) {
      return { ok: false, message: `${def.name}은(는) 이미 해금되어 있습니다.` };
    }
    if (save.gold < def.unlockGold || save.classManuals < def.unlockManuals) {
      return {
        ok: false,
        message: `${def.name} 해금에는 은화 ${def.unlockGold} · 병종 교본 ${def.unlockManuals}개가 필요합니다.`,
      };
    }
    playSfx('levelup');
    setSave((prev) => {
      const latest = normalizeMasterEmblemsState(prev.masterEmblems);
      if (latest[emblemId]?.unlocked) return prev;
      if (prev.gold < def.unlockGold || prev.classManuals < def.unlockManuals) return prev;
      return {
        ...prev,
        gold: prev.gold - def.unlockGold,
        classManuals: prev.classManuals - def.unlockManuals,
        masterEmblems: normalizeMasterEmblemsState({
          ...latest,
          [emblemId]: { unlocked: true, level: 1, assignedHeroId: undefined },
        }),
      };
    });
    return {
      ok: true,
      message: `${def.name} (${def.hanja}) 증표를 Lv.1로 해금했습니다. 명장에게 장착해 주세요!`,
    };
  };

  const handleUpgradeMasterEmblem = (emblemId: string): { ok: boolean; message: string } => {
    const def = MASTER_EMBLEM_MAP[emblemId as MasterEmblemId];
    if (!def) return { ok: false, message: '존재하지 않는 명장 증표입니다.' };
    const norm = normalizeMasterEmblemsState(save.masterEmblems);
    const cur = norm[emblemId];
    if (!cur?.unlocked) {
      return { ok: false, message: `${def.name}을(를) 먼저 해금하세요.` };
    }
    if (cur.level >= MAX_MASTER_EMBLEM_LEVEL) {
      return { ok: false, message: `${def.name}은(는) 이미 최고 Lv.${MAX_MASTER_EMBLEM_LEVEL}입니다.` };
    }
    const costGold = def.upgradeGoldBase + (cur.level - 1) * 90;
    if (save.gold < costGold) {
      return { ok: false, message: `증표 강화에는 은화 ${costGold.toLocaleString()}가 필요합니다.` };
    }
    playSfx('levelup');
    const nextLv = cur.level + 1;
    setSave((prev) => {
      const latest = normalizeMasterEmblemsState(prev.masterEmblems);
      const st = latest[emblemId];
      if (!st?.unlocked || st.level >= MAX_MASTER_EMBLEM_LEVEL) return prev;
      const needGold = def.upgradeGoldBase + (st.level - 1) * 90;
      if (prev.gold < needGold) return prev;
      return {
        ...prev,
        gold: prev.gold - needGold,
        masterEmblems: normalizeMasterEmblemsState({
          ...latest,
          [emblemId]: { ...st, level: st.level + 1 },
        }),
      };
    });
    return { ok: true, message: `${def.name} Lv.${nextLv} 강화 완료!` };
  };

  const handleAssignMasterEmblem = (
    emblemId: string,
    heroId: string | undefined
  ): { ok: boolean; message: string } => {
    const def = MASTER_EMBLEM_MAP[emblemId as MasterEmblemId];
    if (!def) return { ok: false, message: '존재하지 않는 명장 증표입니다.' };
    const norm = normalizeMasterEmblemsState(save.masterEmblems);
    const cur = norm[emblemId];
    if (!cur?.unlocked) {
      return { ok: false, message: `${def.name}을(를) 먼저 해금해야 장착할 수 있습니다.` };
    }
    if (heroId) {
      if (!isMasterEligibleHero(heroId)) {
        const hName = HERO_TEMPLATES[heroId]?.name ?? heroId;
        return {
          ok: false,
          message: `${hName} 장수는 명장이 아니므로 명장 전용 증표를 장착할 수 없습니다.`,
        };
      }
      if (!save.roster[heroId]) {
        return { ok: false, message: '보유하지 않은 명장에는 장착할 수 없습니다.' };
      }
      const equippedCount = Object.values(norm).filter(
        (s) => s.unlocked && s.assignedHeroId === heroId
      ).length;
      if (cur.assignedHeroId !== heroId && equippedCount >= MAX_MASTER_EMBLEMS_PER_HERO) {
        const mName = HERO_TEMPLATES[heroId]?.name ?? heroId;
        return {
          ok: false,
          message: `${mName}은(는) 이미 명장 증표 ${MAX_MASTER_EMBLEMS_PER_HERO}개를 모두 장착했습니다.`,
        };
      }
    }
    playSfx('select');
    setSave((prev) => {
      const latest = normalizeMasterEmblemsState(prev.masterEmblems);
      const st = latest[emblemId];
      if (!st?.unlocked) return prev;
      if (heroId && (!isMasterEligibleHero(heroId) || !prev.roster[heroId])) return prev;
      if (heroId && st.assignedHeroId !== heroId) {
        const cnt = Object.values(latest).filter(
          (s) => s.unlocked && s.assignedHeroId === heroId
        ).length;
        if (cnt >= MAX_MASTER_EMBLEMS_PER_HERO) return prev;
      }
      return {
        ...prev,
        masterEmblems: normalizeMasterEmblemsState({
          ...latest,
          [emblemId]: { ...st, assignedHeroId: heroId },
        }),
      };
    });
    if (!heroId) {
      return { ok: true, message: `${def.name} 장착을 해제했습니다.` };
    }
    const mName = HERO_TEMPLATES[heroId]?.name ?? heroId;
    return { ok: true, message: `${mName}(명장)에게 ${def.name} 장착 완료!` };
  };

  const handleUnlockSpecialTalisman = (
    talismanId: string
  ): { ok: boolean; message: string } => {
    const def = SPECIAL_TALISMAN_MAP[talismanId as SpecialTalismanId];
    if (!def) return { ok: false, message: '존재하지 않는 탈리스만입니다.' };
    const norm = normalizeSpecialTalismansState(save.specialTalismans);
    if (norm[talismanId]?.unlocked) {
      return { ok: false, message: `${def.name}은(는) 이미 개방되어 있습니다.` };
    }
    if (save.gold < def.unlockGold || save.classManuals < def.unlockManuals) {
      return {
        ok: false,
        message: `${def.name} 개방에는 은화 ${def.unlockGold} · 병종 교본 ${def.unlockManuals}개가 필요합니다.`,
      };
    }
    playSfx('levelup');
    setSave((prev) => {
      const latest = normalizeSpecialTalismansState(prev.specialTalismans);
      if (latest[talismanId]?.unlocked) return prev;
      if (prev.gold < def.unlockGold || prev.classManuals < def.unlockManuals) return prev;
      const hasAnyPrimary = Object.values(latest).some((t) => t.unlocked && t.isPrimary);
      return {
        ...prev,
        gold: prev.gold - def.unlockGold,
        classManuals: prev.classManuals - def.unlockManuals,
        specialTalismans: normalizeSpecialTalismansState({
          ...latest,
          [talismanId]: { unlocked: true, level: 1, failBonusPct: 0, isPrimary: !hasAnyPrimary },
        }),
      };
    });
    return { ok: true, message: `${def.name} (+1강) 개방 완료! 전군에 효과가 즉시 누적됩니다.` };
  };

  const handleSetPrimaryTalisman = (talismanId: string): { ok: boolean; message: string } => {
    const def = SPECIAL_TALISMAN_MAP[talismanId as SpecialTalismanId];
    if (!def) return { ok: false, message: '존재하지 않는 탈리스만입니다.' };
    const norm = normalizeSpecialTalismansState(save.specialTalismans);
    if (!norm[talismanId]?.unlocked) {
      return { ok: false, message: `${def.name}을(를) 먼저 개방해야 주력 부적으로 지정할 수 있습니다.` };
    }
    playSfx('select');
    setSave((prev) => {
      const latest = normalizeSpecialTalismansState(prev.specialTalismans);
      if (!latest[talismanId]?.unlocked) return prev;
      const nextMap: Record<string, SpecialTalismanState> = {};
      for (const d of SPECIAL_TALISMANS) {
        nextMap[d.id] = {
          ...latest[d.id],
          isPrimary: d.id === talismanId,
        };
      }
      return {
        ...prev,
        specialTalismans: normalizeSpecialTalismansState(nextMap),
      };
    });
    return { ok: true, message: `[${def.name}]을(를) 주력 공명 부적(+35% 증폭)으로 지정했습니다.` };
  };

  const handleUpgradeSpecialTalisman = (
    talismanId: string
  ): { ok: boolean; message: string } => {
    const def = SPECIAL_TALISMAN_MAP[talismanId as SpecialTalismanId];
    if (!def) return { ok: false, message: '존재하지 않는 탈리스만입니다.' };
    const norm = normalizeSpecialTalismansState(save.specialTalismans);
    const cur = norm[talismanId];
    if (!cur?.unlocked) {
      return { ok: false, message: `${def.name}을(를) 먼저 개방하세요.` };
    }
    if (cur.level >= MAX_TALISMAN_LEVEL) {
      return { ok: false, message: `${def.name}은(는) 이미 최고 +${MAX_TALISMAN_LEVEL}강입니다.` };
    }
    const { goldCost, manualCost } = getTalismanUpgradeCosts(def, cur.level);
    if (save.gold < goldCost || save.classManuals < manualCost) {
      return {
        ok: false,
        message: `강화에는 은화 ${goldCost.toLocaleString()}${
          manualCost > 0 ? ` · 병종 교본 ${manualCost}개` : ''
        }가 필요합니다.`,
      };
    }
    const successRate = getTalismanUpgradeSuccessRate(cur.level, cur.failBonusPct);
    const succeeded = Math.random() * 100 < successRate;
    playSfx(succeeded ? 'combo' : 'select');

    setSave((prev) => {
      const latest = normalizeSpecialTalismansState(prev.specialTalismans);
      const st = latest[talismanId];
      if (!st?.unlocked || st.level >= MAX_TALISMAN_LEVEL) return prev;
      const latestCost = getTalismanUpgradeCosts(def, st.level);
      if (prev.gold < latestCost.goldCost || prev.classManuals < latestCost.manualCost) {
        return prev;
      }
      const nextSt: SpecialTalismanState = succeeded
        ? {
            unlocked: true,
            level: Math.min(MAX_TALISMAN_LEVEL, st.level + 1),
            failBonusPct: 0,
            isPrimary: st.isPrimary,
          }
        : {
            unlocked: true,
            level: st.level,
            failBonusPct: Math.min(100, (st.failBonusPct ?? 0) + 12),
            isPrimary: st.isPrimary,
          };
      return {
        ...prev,
        gold: prev.gold - latestCost.goldCost,
        classManuals: prev.classManuals - latestCost.manualCost,
        specialTalismans: normalizeSpecialTalismansState({
          ...latest,
          [talismanId]: nextSt,
        }),
      };
    });

    if (succeeded) {
      const nextLv = cur.level + 1;
      const milestone = def.milestones.find((m) => m.level === nextLv);
      return {
        ok: true,
        message: milestone
          ? `${def.name} +${nextLv}강 강화 성공! [${milestone.title}] 추가 개방!`
          : `${def.name} +${nextLv}강 강화 성공! (확률 ${successRate}%)`,
      };
    }
    const nextBonus = Math.min(100, (cur.failBonusPct ?? 0) + 12);
    return {
      ok: false,
      message: `${def.name} 강화 실패 (+${cur.level}강 유지 · 다음 성공 확률 보정 +${nextBonus}%)`,
    };
  };

  const handleUpgradeSacredRelic = (relicId: SacredRelicId) => {
    const def = SACRED_RELIC_MAP[relicId];
    if (!def) return;
    const norm = normalizeSacredRelicsState(save.sacredRelics);
    const cur = norm[relicId];
    if (cur.level >= SACRED_RELIC_MAX_LEVEL) {
      playSfx('select');
      pushToast(`${def.name}이(가) 이미 만랩입니다.`, 'warning');
      return;
    }
    const cost = getRelicUpgradeCost(relicId, cur);
    const res = {
      gold: save.gold,
      refinementStones: save.refinementStones,
      iron: save.iron,
      wood: save.wood,
      stone: save.stone,
      classManuals: save.classManuals,
    };
    if (!canAffordRelicCost(cost, res)) {
      playSfx('select');
      pushToast(`${def.name} 강화에 필요한 재화가 부족합니다.`, 'warning');
      return;
    }
    const nextLv = cur.level + 1;
    const newlyUnlocked = !cur.engravingUnlocked && nextLv >= SACRED_RELIC_MAX_LEVEL;
    setSave((prev) => {
      const pNorm = normalizeSacredRelicsState(prev.sacredRelics);
      const pCur = pNorm[relicId];
      if (pCur.level >= SACRED_RELIC_MAX_LEVEL) return prev;
      const pCost = getRelicUpgradeCost(relicId, pCur);
      if (
        !canAffordRelicCost(pCost, {
          gold: prev.gold,
          refinementStones: prev.refinementStones,
          iron: prev.iron,
          wood: prev.wood,
          stone: prev.stone,
          classManuals: prev.classManuals,
        })
      ) {
        return prev;
      }
      const pNextLv = pCur.level + 1;
      const pUnlock = !pCur.engravingUnlocked && pNextLv >= SACRED_RELIC_MAX_LEVEL;
      return {
        ...prev,
        gold: prev.gold - pCost.gold,
        refinementStones: prev.refinementStones - pCost.refinementStones,
        iron: prev.iron - pCost.iron,
        wood: prev.wood - pCost.wood,
        stone: prev.stone - pCost.stone,
        classManuals: prev.classManuals - pCost.classManuals,
        sacredRelics: {
          ...pNorm,
          [relicId]: {
            ...pCur,
            level: pNextLv,
            engravingUnlocked: pCur.engravingUnlocked || pUnlock,
          },
        },
      };
    });
    playSfx(newlyUnlocked ? 'levelup' : 'combo');
    pushToast(
      newlyUnlocked
        ? `${def.name} 만랩(Lv.${nextLv}) 달성! 세공작 3슬롯이 개방되었습니다!`
        : `${def.name} Lv.${nextLv} 강화 성공!`,
      newlyUnlocked ? 'success' : 'info'
    );
  };

  const handleMaxUpgradeSacredRelic = (relicId: SacredRelicId) => {
    const def = SACRED_RELIC_MAP[relicId];
    if (!def) return;
    const norm0 = normalizeSacredRelicsState(save.sacredRelics);
    let sim = { ...norm0[relicId] };
    let simG = save.gold;
    let simRs = save.refinementStones;
    let simIr = save.iron;
    let simWd = save.wood;
    let simSt = save.stone;
    let simCm = save.classManuals;
    let gained = 0;
    let newlyUnlocked = false;
    while (sim.level < SACRED_RELIC_MAX_LEVEL) {
      const cost = getRelicUpgradeCost(relicId, sim);
      if (
        !canAffordRelicCost(cost, {
          gold: simG,
          refinementStones: simRs,
          iron: simIr,
          wood: simWd,
          stone: simSt,
          classManuals: simCm,
        })
      ) {
        break;
      }
      simG -= cost.gold;
      simRs -= cost.refinementStones;
      simIr -= cost.iron;
      simWd -= cost.wood;
      simSt -= cost.stone;
      simCm -= cost.classManuals;
      sim.level += 1;
      gained += 1;
      if (!sim.engravingUnlocked && sim.level >= SACRED_RELIC_MAX_LEVEL) {
        sim.engravingUnlocked = true;
        newlyUnlocked = true;
      }
    }
    if (gained === 0) {
      playSfx('select');
      pushToast(`${def.name} 연속 강화에 필요한 재화가 부족합니다.`, 'warning');
      return;
    }
    setSave((prev) => {
      const norm = normalizeSacredRelicsState(prev.sacredRelics);
      const cur = { ...norm[relicId] };
      let g = prev.gold;
      let rs = prev.refinementStones;
      let ir = prev.iron;
      let wd = prev.wood;
      let st = prev.stone;
      let cm = prev.classManuals;
      let cnt = 0;
      while (cur.level < SACRED_RELIC_MAX_LEVEL) {
        const cost = getRelicUpgradeCost(relicId, cur);
        if (
          !canAffordRelicCost(cost, {
            gold: g,
            refinementStones: rs,
            iron: ir,
            wood: wd,
            stone: st,
            classManuals: cm,
          })
        ) {
          break;
        }
        g -= cost.gold;
        rs -= cost.refinementStones;
        ir -= cost.iron;
        wd -= cost.wood;
        st -= cost.stone;
        cm -= cost.classManuals;
        cur.level += 1;
        cnt += 1;
        if (!cur.engravingUnlocked && cur.level >= SACRED_RELIC_MAX_LEVEL) {
          cur.engravingUnlocked = true;
        }
      }
      if (cnt === 0) return prev;
      return {
        ...prev,
        gold: g,
        refinementStones: rs,
        iron: ir,
        wood: wd,
        stone: st,
        classManuals: cm,
        sacredRelics: { ...norm, [relicId]: cur },
      };
    });
    playSfx(newlyUnlocked ? 'levelup' : 'combo');
    pushToast(
      newlyUnlocked
        ? `${def.name} +${gained}강 연속 강화 → Lv.${sim.level} 만랩! 세공작 3슬롯 개방!`
        : `${def.name} +${gained}강 연속 강화 완료! (Lv.${sim.level})`,
      'success'
    );
  };

  const handlePromoteSacredRelic = (relicId: SacredRelicId) => {
    const def = SACRED_RELIC_MAP[relicId];
    if (!def) return;
    const norm = normalizeSacredRelicsState(save.sacredRelics);
    const cur = norm[relicId];
    const nextGrade = getRelicNextGrade(cur.grade);
    if (cur.level < SACRED_RELIC_MAX_LEVEL || !nextGrade) {
      playSfx('select');
      pushToast('만랩 달성 후 승급할 수 있습니다.', 'warning');
      return;
    }
    const cost = getRelicPromoteCost(relicId, cur);
    if (
      !cost ||
      !canAffordRelicCost(cost, {
        gold: save.gold,
        refinementStones: save.refinementStones,
        iron: save.iron,
        wood: save.wood,
        stone: save.stone,
        classManuals: save.classManuals,
      })
    ) {
      playSfx('select');
      pushToast(`${def.name} 등급 승급 재화가 부족합니다.`, 'warning');
      return;
    }
    const prevMeta = SACRED_RELIC_GRADE_META[cur.grade];
    const nextMeta = SACRED_RELIC_GRADE_META[nextGrade];
    const slotMsg =
      nextMeta.engravingSlots > prevMeta.engravingSlots
        ? ` (세공 슬롯 ${prevMeta.engravingSlots}→${nextMeta.engravingSlots}개 확장!)`
        : '';
    setSave((prev) => {
      const pNorm = normalizeSacredRelicsState(prev.sacredRelics);
      const pCur = pNorm[relicId];
      const pNext = getRelicNextGrade(pCur.grade);
      if (pCur.level < SACRED_RELIC_MAX_LEVEL || !pNext) return prev;
      const pCost = getRelicPromoteCost(relicId, pCur);
      if (
        !pCost ||
        !canAffordRelicCost(pCost, {
          gold: prev.gold,
          refinementStones: prev.refinementStones,
          iron: prev.iron,
          wood: prev.wood,
          stone: prev.stone,
          classManuals: prev.classManuals,
        })
      ) {
        return prev;
      }
      return {
        ...prev,
        gold: prev.gold - pCost.gold,
        refinementStones: prev.refinementStones - pCost.refinementStones,
        iron: prev.iron - pCost.iron,
        wood: prev.wood - pCost.wood,
        stone: prev.stone - pCost.stone,
        classManuals: prev.classManuals - pCost.classManuals,
        sacredRelics: {
          ...pNorm,
          [relicId]: {
            ...pCur,
            grade: pNext,
            level: 1,
            engravingUnlocked: true,
          },
        },
      };
    });
    playSfx('levelup');
    pushToast(`${def.name} [${nextMeta.label}] 등급 승급 성공!${slotMsg}`, 'success', 4000);
  };

  const handleToggleSacredRelicEngravingLock = (relicId: SacredRelicId, slotIndex: number) => {
    setSave((prev) => {
      const norm = normalizeSacredRelicsState(prev.sacredRelics);
      const cur = norm[relicId];
      const unlockedCount = getRelicUnlockedEngravingSlotCount(cur);
      if (!cur.engravingUnlocked || slotIndex < 0 || slotIndex >= unlockedCount) return prev;
      const slot = cur.engravingSlots[slotIndex];
      if (!slot) return prev;
      const nextSlots = cur.engravingSlots.map((s, idx) =>
        idx === slotIndex && s ? { ...s, locked: !s.locked } : s
      );
      return {
        ...prev,
        sacredRelics: {
          ...norm,
          [relicId]: { ...cur, engravingSlots: nextSlots },
        },
      };
    });
  };

  const handleUnlockAllSacredRelicEngravings = (relicId: SacredRelicId) => {
    setSave((prev) => {
      const norm = normalizeSacredRelicsState(prev.sacredRelics);
      const cur = norm[relicId];
      return {
        ...prev,
        sacredRelics: {
          ...norm,
          [relicId]: {
            ...cur,
            engravingSlots: cur.engravingSlots.map((s) => (s ? { ...s, locked: false } : null)),
          },
        },
      };
    });
  };

  const handleRollSacredRelicEngraving = (relicId: SacredRelicId) => {
    const def = SACRED_RELIC_MAP[relicId];
    if (!def) return;
    const norm = normalizeSacredRelicsState(save.sacredRelics);
    const cur = norm[relicId];
    if (!cur.engravingUnlocked) {
      playSfx('select');
      pushToast('만랩 달성 후 세공작이 개방됩니다.', 'warning');
      return;
    }
    const cost = getRelicEngravingRollCost(cur);
    if (!cost.canRoll) {
      playSfx('select');
      pushToast('최소 1개 슬롯은 잠금 해제 상태여야 합니다.', 'warning');
      return;
    }
    if (save.gold < cost.totalGold || save.refinementStones < cost.totalStones) {
      playSfx('select');
      pushToast(
        `세공 비용이 부족합니다. (필요: 금화 ${cost.totalGold.toLocaleString()} / 제련석 ${cost.totalStones})`,
        'warning'
      );
      return;
    }
    const { nextSlots, changedIndices, hitPlus4Indices } = rollSacredRelicEngravingSlots(relicId, cur);
    setSave((prev) => {
      const pNorm = normalizeSacredRelicsState(prev.sacredRelics);
      const pCur = pNorm[relicId];
      if (!pCur.engravingUnlocked) return prev;
      const pCost = getRelicEngravingRollCost(pCur);
      if (!pCost.canRoll) return prev;
      if (prev.gold < pCost.totalGold || prev.refinementStones < pCost.totalStones) return prev;
      return {
        ...prev,
        gold: prev.gold - pCost.totalGold,
        refinementStones: prev.refinementStones - pCost.totalStones,
        sacredRelics: {
          ...pNorm,
          [relicId]: {
            ...pCur,
            engravingSlots: nextSlots,
            totalRerolls: pCur.totalRerolls + 1,
          },
        },
      };
    });
    relicRollSeqRef.current += 1;
    setRelicRollFeedback({
      relicId,
      changedIndices,
      hitPlus4Indices,
      nonce: relicRollSeqRef.current,
    });
    playSfx(hitPlus4Indices.length > 0 ? 'levelup' : 'combo');
    pushToast(
      hitPlus4Indices.length > 0
        ? `${def.name} 대박! 보너스 극옵 +4 세공이 출현했습니다!`
        : `${def.name} 세공 완료 (${changedIndices.length}개 슬롯 갱신)`,
      hitPlus4Indices.length > 0 ? 'success' : 'info',
      hitPlus4Indices.length > 0 ? 4000 : 2400
    );
  };

  const pushEventReveal = (
    title: string,
    rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY',
    rewards: SeasonalEventRewardBundle,
    subtitle?: string
  ) => {
    eventRevealSeqRef.current += 1;
    setLastEventReveal({
      title,
      rarity,
      rewards,
      subtitle,
      nonce: eventRevealSeqRef.current,
    });
  };

  const applyMoonlightRewardBundle = (
    prev: GameSaveState,
    rewards: MoonlightRewardBundle
  ): GameSaveState => {
    const pairKey = makePairKey(MOONLIGHT_EVENT_PAIR_IDS.sunshangxiang, MOONLIGHT_EVENT_PAIR_IDS.lyujun);
    const nextRoster = { ...prev.roster };
    if (rewards.heroAffection && rewards.heroAffection > 0) {
      for (const hid of [MOONLIGHT_EVENT_PAIR_IDS.sunshangxiang, MOONLIGHT_EVENT_PAIR_IDS.lyujun]) {
        const hero = nextRoster[hid];
        if (!hero) continue;
        const cap = getHeroAffectionCap(hid);
        nextRoster[hid] = {
          ...hero,
          affection: Math.min(cap, (hero.affection ?? 0) + rewards.heroAffection),
        };
      }
    }

    const existingBond = prev.bonds[pairKey];
    const baseAffinity = existingBond?.affinity ?? 150;
    const nextAffinity = Math.min(300, baseAffinity + (rewards.bondAffinity ?? 0));
    const nextBondLevel: 0 | 1 | 2 | 3 =
      nextAffinity >= 240 ? 3 : nextAffinity >= 150 ? 2 : nextAffinity >= 70 ? 1 : 0;
    const nextBonds = rewards.bondAffinity
      ? {
          ...prev.bonds,
          [pairKey]: existingBond
            ? { ...existingBond, affinity: nextAffinity, level: nextBondLevel }
            : {
                pairKey,
                heroes: [MOONLIGHT_EVENT_PAIR_IDS.lyujun, MOONLIGHT_EVENT_PAIR_IDS.sunshangxiang] as [string, string],
                affinity: nextAffinity,
                level: nextBondLevel,
                category: 'OATH' as const,
                title: '홍염과 백봉 · 월하의 맹세',
                bonusLabel: '동시 출정 시 공격·치명타 +9% · 화속성 공명 상승',
              },
        }
      : prev.bonds;

    return {
      ...prev,
      gold: prev.gold + (rewards.gold ?? 0),
      food: (prev.food ?? 0) + (rewards.food ?? 0),
      fame: prev.fame + (rewards.fame ?? 0),
      giftWine: prev.giftWine + (rewards.giftWine ?? 0),
      refinementStones: prev.refinementStones + (rewards.refinementStones ?? 0),
      recruitTickets: prev.recruitTickets + (rewards.recruitTickets ?? 0),
      promotionSeals: prev.promotionSeals + (rewards.promotionSeals ?? 0),
      masterBooks: prev.masterBooks + (rewards.masterBooks ?? 0),
      roster: nextRoster,
      bonds: nextBonds,
    };
  };

  const handleCompleteMoonlightChapter = (
    chapterId: string,
    choice: MoonlightBondChoiceKey
  ): {
    ok: boolean;
    firstClear: boolean;
    unlockedNewEndingId?: MoonlightBondEndingId;
    message: string;
  } => {
    const ch = MOONLIGHT_CHAPTERS.find((c) => c.id === chapterId);
    if (!ch) {
      return { ok: false, firstClear: false, message: '해당 막을 찾을 수 없습니다.' };
    }
    const prevState = normalizeMoonlightBondState(save.moonlightBondEvent);
    const firstClear = !prevState.clearedChapterIds.includes(chapterId);
    const nextChoices = { ...prevState.choicesByChapter, [chapterId]: choice };
    const nextCleared = firstClear
      ? [...prevState.clearedChapterIds, chapterId]
      : prevState.clearedChapterIds;
    const allDone = nextCleared.length >= MOONLIGHT_CHAPTERS.length;
    const computedEnding = allDone ? computeMoonlightEnding(nextChoices) : undefined;
    const unlockedNewEndingId =
      computedEnding && !prevState.unlockedEndingIds.includes(computedEnding)
        ? computedEnding
        : undefined;
    const nextUnlockedEndings =
      computedEnding && !prevState.unlockedEndingIds.includes(computedEnding)
        ? [...prevState.unlockedEndingIds, computedEnding]
        : prevState.unlockedEndingIds;
    const storyAffinityGain = firstClear ? ch.choices[choice].affinityGain : 0;

    setSave((prev) => {
      const cur = normalizeMoonlightBondState(prev.moonlightBondEvent);
      const isFirst = !cur.clearedChapterIds.includes(chapterId);
      const updatedChoices = { ...cur.choicesByChapter, [chapterId]: choice };
      const updatedCleared = isFirst
        ? [...cur.clearedChapterIds, chapterId]
        : cur.clearedChapterIds;
      const doneAll = updatedCleared.length >= MOONLIGHT_CHAPTERS.length;
      const ending = doneAll ? computeMoonlightEnding(updatedChoices) : undefined;
      const updatedEndings =
        ending && !cur.unlockedEndingIds.includes(ending)
          ? [...cur.unlockedEndingIds, ending]
          : cur.unlockedEndingIds;
      const base = isFirst ? applyMoonlightRewardBundle(prev, ch.firstClearRewards) : prev;
      return {
        ...base,
        moonlightBondEvent: {
          ...cur,
          clearedChapterIds: updatedCleared,
          choicesByChapter: updatedChoices,
          unlockedEndingIds: updatedEndings,
          activeEndingId: ending ?? cur.activeEndingId,
          storyAffinity: cur.storyAffinity + (isFirst ? ch.choices[choice].affinityGain : 0),
          lastPlayedChapterId: chapterId,
        },
      };
    });

    const msg = firstClear
      ? `최초 보상 수령: ${formatMoonlightRewardSummary(ch.firstClearRewards)} (서사 인연도 +${storyAffinityGain})`
      : `선택 기록이 [${ch.choices[choice].toneBadge}](으)로 갱신되었습니다.`;
    pushToast(
      firstClear
        ? `월하 인연전 제${ch.actNumber}막 완료! ${formatMoonlightRewardSummary(ch.firstClearRewards)}`
        : `월하 인연전 제${ch.actNumber}막 선택지가 갱신되었습니다.`,
      'success',
      3800
    );
    playSfx(firstClear ? 'victory' : 'seal_stamp');
    return { ok: true, firstClear, unlockedNewEndingId, message: msg };
  };

  const handleClaimMoonlightGrandReward = (): { ok: boolean; message: string } => {
    const cur = normalizeMoonlightBondState(save.moonlightBondEvent);
    if (cur.clearedChapterIds.length < MOONLIGHT_CHAPTERS.length) {
      return { ok: false, message: '다섯 막을 모두 완료한 뒤 수령할 수 있습니다.' };
    }
    if (cur.grandRewardClaimed) {
      return { ok: false, message: '이미 완주 특전을 수령했습니다.' };
    }
    setSave((prev) => {
      const p = normalizeMoonlightBondState(prev.moonlightBondEvent);
      if (p.grandRewardClaimed || p.clearedChapterIds.length < MOONLIGHT_CHAPTERS.length) return prev;
      const rewarded = applyMoonlightRewardBundle(prev, MOONLIGHT_GRAND_REWARD);
      return {
        ...rewarded,
        moonlightBondEvent: {
          ...p,
          grandRewardClaimed: true,
        },
      };
    });
    const summary = formatMoonlightRewardSummary(MOONLIGHT_GRAND_REWARD);
    pushToast(`월하 인연전 완주 특전 수령! ${summary}`, 'success', 4500);
    return { ok: true, message: summary };
  };

  const handleMarkMoonlightLetterRead = (letterId: string) => {
    setSave((prev) => {
      const cur = normalizeMoonlightBondState(prev.moonlightBondEvent);
      if (cur.readLetterIds.includes(letterId)) return prev;
      return {
        ...prev,
        moonlightBondEvent: {
          ...cur,
          readLetterIds: [...cur.readLetterIds, letterId],
        },
      };
    });
  };

  const handleClaimEventWelcome = () => {
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.welcomeClaimed) {
      playSfx('select');
      pushToast('이미 이벤트 개막 기념 선물을 수령했습니다.', 'warning');
      return;
    }
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.welcomeClaimed) return prev;
      const rewarded = applySeasonalRewardToSave(prev, WELCOME_EVENT_REWARD);
      return {
        ...rewarded,
        seasonalEvents: {
          ...normalizeSeasonalEventsState(rewarded.seasonalEvents),
          welcomeClaimed: true,
        },
      };
    });
    pushEventReveal(
      '이벤트 시스템 개막 기념 선물',
      'LEGENDARY',
      WELCOME_EVENT_REWARD,
      '성야의 종·황금 복주머니·사열 훈장 각 60개 및 군자금을 받았습니다!'
    );
    playSfx('levelup');
    pushToast(
      `개막 선물 수령! ${formatRewardBundleSummary(WELCOME_EVENT_REWARD).slice(0, 3).join(' · ')}`,
      'loot',
      3800
    );
  };

  const handleClaimEventCheckin = (eventId: SeasonalEventId) => {
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    const meta = SEASONAL_EVENT_META[eventId];
    const check = canClaimEventCheckin(ev, eventId, save.day);
    if (!check.canClaim || !check.nextDayIndex) {
      playSfx('select');
      pushToast(
        check.nextDayIndex === null
          ? `${meta.title} 7일 출석을 모두 완료했습니다.`
          : '오늘은 이미 출석 보상을 수령했습니다. 다음 날 다시 확인하세요.',
        'warning'
      );
      return;
    }
    const dayIndex = check.nextDayIndex;
    const reward = SEASONAL_CHECKINS[eventId][dayIndex - 1];
    if (!reward) return;
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      const pCheck = canClaimEventCheckin(pEv, eventId, prev.day);
      if (!pCheck.canClaim || !pCheck.nextDayIndex) return prev;
      const pReward = SEASONAL_CHECKINS[eventId][pCheck.nextDayIndex - 1];
      if (!pReward) return prev;
      const rewarded = applySeasonalRewardToSave(prev, pReward);
      const nextEv = normalizeSeasonalEventsState(rewarded.seasonalEvents);
      return {
        ...rewarded,
        seasonalEvents: {
          ...nextEv,
          checkinsClaimed: {
            ...nextEv.checkinsClaimed,
            [eventId]: [...(nextEv.checkinsClaimed[eventId] ?? []), pCheck.nextDayIndex],
          },
          lastCheckinDayByEvent: {
            ...nextEv.lastCheckinDayByEvent,
            [eventId]: prev.day,
          },
        },
      };
    });
    pushEventReveal(
      `${meta.title} · ${dayIndex}일차 출석 보상`,
      dayIndex === 7 ? 'LEGENDARY' : dayIndex >= 5 ? 'EPIC' : 'RARE',
      reward
    );
    playSfx(dayIndex === 7 ? 'levelup' : 'seal_stamp');
    pushToast(`${dayIndex}일차 출석 보상 수령!`, 'loot', 3000);
  };

  const handleClaimEventMission = (missionId: string) => {
    const mission = SEASONAL_MISSIONS.find((m) => m.id === missionId);
    if (!mission) return;
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.claimedMissionIds.includes(missionId)) {
      playSfx('select');
      pushToast('이미 수령한 임무 보상입니다.', 'warning');
      return;
    }
    if (mission.getProgress(save) < mission.target) {
      playSfx('select');
      pushToast('아직 임무 목표를 달성하지 못했습니다.', 'warning');
      return;
    }
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.claimedMissionIds.includes(missionId)) return prev;
      if (mission.getProgress(prev) < mission.target) return prev;
      const rewarded = applySeasonalRewardToSave(prev, mission.rewards);
      const nextEv = normalizeSeasonalEventsState(rewarded.seasonalEvents);
      return {
        ...rewarded,
        seasonalEvents: {
          ...nextEv,
          claimedMissionIds: [...nextEv.claimedMissionIds, missionId],
        },
      };
    });
    pushEventReveal(`임무 완료 · ${mission.title}`, 'RARE', mission.rewards, mission.description);
    playSfx('seal_stamp');
    pushToast(`${mission.title} 보상 수령!`, 'loot', 3000);
  };

  const handleBuyEventShopItem = (itemId: string) => {
    const item = SEASONAL_SHOP_ITEMS.find((x) => x.id === itemId);
    if (!item) return;
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    const meta = SEASONAL_EVENT_META[item.eventId];
    const bought = ev.shopPurchases[itemId] ?? 0;
    if (item.maxPurchases > 0 && bought >= item.maxPurchases) {
      playSfx('select');
      pushToast('구매 제한 횟수에 도달했습니다.', 'warning');
      return;
    }
    if ((ev.currencies[item.costCurrency] ?? 0) < item.costAmount) {
      playSfx('select');
      pushToast(`${meta.currencyLabel}이(가) 부족합니다.`, 'warning');
      return;
    }
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      const pBought = pEv.shopPurchases[itemId] ?? 0;
      if (item.maxPurchases > 0 && pBought >= item.maxPurchases) return prev;
      if ((pEv.currencies[item.costCurrency] ?? 0) < item.costAmount) return prev;
      const deducted: GameSaveState = {
        ...prev,
        seasonalEvents: {
          ...pEv,
          currencies: {
            ...pEv.currencies,
            [item.costCurrency]: pEv.currencies[item.costCurrency] - item.costAmount,
          },
          shopPurchases: {
            ...pEv.shopPurchases,
            [itemId]: pBought + 1,
          },
        },
      };
      return applySeasonalRewardToSave(deducted, item.rewards);
    });
    pushEventReveal(`교환 완료 · ${item.title}`, item.rarity, item.rewards, item.description);
    playSfx('seal_stamp');
    pushToast(`${item.title} 교환 완료!`, 'loot', 2800);
  };

  const RARITY_ORDER: Record<'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY', number> = {
    COMMON: 0,
    RARE: 1,
    EPIC: 2,
    LEGENDARY: 3,
  };

  const handleDrawChristmasGift = (count: 1 | 5) => {
    const meta = SEASONAL_EVENT_META.christmas;
    const cost = count === 5 ? meta.drawCostFive : meta.drawCostSingle;
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.currencies.bells < cost) {
      playSfx('select');
      pushToast(`성야의 종이 부족합니다. (필요 ${cost})`, 'warning');
      return;
    }
    const rolled = Array.from({ length: count }, () => rollWeightedEntry(CHRISTMAS_GIFT_POOL));
    let merged: SeasonalEventRewardBundle = {};
    let bestRarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' = 'COMMON';
    for (const r of rolled) {
      merged = mergeRewardBundles(merged, r.rewards);
      if (RARITY_ORDER[r.rarity] > RARITY_ORDER[bestRarity]) bestRarity = r.rarity;
    }
    const summaryLabel =
      count === 1 ? rolled[0].label : rolled.map((r) => r.label).join(' · ');
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.currencies.bells < cost) return prev;
      const afterSpend: GameSaveState = {
        ...prev,
        seasonalEvents: {
          ...pEv,
          currencies: { ...pEv.currencies, bells: pEv.currencies.bells - cost },
          christmasDrawCount: pEv.christmasDrawCount + count,
        },
      };
      return applySeasonalRewardToSave(afterSpend, merged);
    });
    pushEventReveal(
      count === 1 ? `성야의 선물 · ${rolled[0].label}` : '성야의 선물 5회 뽑기 결과',
      bestRarity,
      merged,
      summaryLabel
    );
    playSfx(bestRarity === 'LEGENDARY' ? 'levelup' : 'combo');
    pushToast(
      bestRarity === 'LEGENDARY'
        ? `성탄 대박! ${rolled.find((r) => r.rarity === 'LEGENDARY')?.label ?? '전설 보상'} 획득!`
        : `성야의 선물 ${count}회 뽑기 완료!`,
      bestRarity === 'LEGENDARY' ? 'success' : 'loot',
      3400
    );
  };

  const handleDrawNewYearFortune = () => {
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.newYearLastFortuneDay >= save.day) {
      playSfx('select');
      pushToast('오늘은 이미 신년 운세 죽통을 뽑았습니다. 다음 날 다시 뽑을 수 있습니다.', 'warning');
      return;
    }
    const fortune = rollNewYearFortune();
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.newYearLastFortuneDay >= prev.day) return prev;
      const rewarded = applySeasonalRewardToSave(prev, fortune.rewards);
      const nextEv = normalizeSeasonalEventsState(rewarded.seasonalEvents);
      return {
        ...rewarded,
        seasonalEvents: {
          ...nextEv,
          newYearLastFortuneDay: prev.day,
          newYearLastFortuneId: fortune.id,
          newYearFortuneCount: pEv.newYearFortuneCount + 1,
        },
      };
    });
    const rarity =
      fortune.id === 'DAEGIL'
        ? 'LEGENDARY'
        : fortune.id === 'SANGGIL'
        ? 'EPIC'
        : fortune.id === 'JUNGGIL'
        ? 'RARE'
        : 'COMMON';
    pushEventReveal(
      `오늘의 신년 운세 · ${fortune.label} (${fortune.hanja})`,
      rarity,
      fortune.rewards,
      fortune.quote
    );
    playSfx(fortune.id === 'DAEGIL' ? 'levelup' : 'seal_stamp');
    pushToast(`오늘의 운세: [${fortune.label}]! 보상이 지급되었습니다.`, 'loot', 3600);
  };

  const handleClaimNewYearSebae = () => {
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.newYearLastSebaeDay >= save.day) {
      playSfx('select');
      pushToast('오늘은 이미 새해 세배 덕담 포상을 받았습니다.', 'warning');
      return;
    }
    const sebaeReward: SeasonalEventRewardBundle = {
      luckyBags: 25,
      gold: 1000,
      food: 200,
    };
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.newYearLastSebaeDay >= prev.day) return prev;
      const rewarded = applySeasonalRewardToSave(prev, sebaeReward);
      const nextEv = normalizeSeasonalEventsState(rewarded.seasonalEvents);
      return {
        ...rewarded,
        seasonalEvents: {
          ...nextEv,
          newYearLastSebaeDay: prev.day,
        },
      };
    });
    pushEventReveal(
      '새해 세배 & 덕담 포상',
      'RARE',
      sebaeReward,
      '새해 복 많이 받으세요! 장수들이 군주께 세배를 올리고 축복을 전합니다.'
    );
    playSfx('seal_stamp');
    pushToast('새해 세배 덕담 포상을 수령했습니다!', 'loot', 3000);
  };

  const handleClaimTroopMilestone = (milestoneCount: number) => {
    const ms = SPECIAL_TROOP_MILESTONES.find((m) => m.count === milestoneCount);
    if (!ms) return;
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.claimedTroopMilestones.includes(milestoneCount)) {
      playSfx('select');
      pushToast('이미 수령한 특수병종 업적 보상입니다.', 'warning');
      return;
    }
    const unlockedCnt = getUnlockedSpecialRegimentCountForEvents(save);
    if (unlockedCnt < milestoneCount) {
      playSfx('select');
      pushToast(`특수병종 ${milestoneCount}종 해금 후 수령할 수 있습니다.`, 'warning');
      return;
    }
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.claimedTroopMilestones.includes(milestoneCount)) return prev;
      if (getUnlockedSpecialRegimentCountForEvents(prev) < milestoneCount) return prev;
      const rewarded = applySeasonalRewardToSave(prev, ms.rewards);
      const nextEv = normalizeSeasonalEventsState(rewarded.seasonalEvents);
      return {
        ...rewarded,
        seasonalEvents: {
          ...nextEv,
          claimedTroopMilestones: [...nextEv.claimedTroopMilestones, milestoneCount],
        },
      };
    });
    pushEventReveal(
      `특수병종 업적 달성 · ${ms.title}`,
      milestoneCount >= 6 ? 'LEGENDARY' : milestoneCount >= 4 ? 'EPIC' : 'RARE',
      ms.rewards
    );
    playSfx(milestoneCount >= 6 ? 'levelup' : 'seal_stamp');
    pushToast(`${ms.title} 보상 수령!`, 'loot', 3200);
  };

  const handleDrawTroopSupply = (count: 1 | 5) => {
    const meta = SEASONAL_EVENT_META.special_troop;
    const cost = count === 5 ? meta.drawCostFive : meta.drawCostSingle;
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.currencies.drillMedals < cost) {
      playSfx('select');
      pushToast(`사열 훈장이 부족합니다. (필요 ${cost})`, 'warning');
      return;
    }
    const rolled = Array.from({ length: count }, () => rollWeightedEntry(SPECIAL_TROOP_DRAW_POOL));
    let merged: SeasonalEventRewardBundle = {};
    let bestRarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' = 'COMMON';
    for (const r of rolled) {
      merged = mergeRewardBundles(merged, r.rewards);
      if (RARITY_ORDER[r.rarity] > RARITY_ORDER[bestRarity]) bestRarity = r.rarity;
    }
    const summaryLabel =
      count === 1 ? rolled[0].label : rolled.map((r) => r.label).join(' · ');
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.currencies.drillMedals < cost) return prev;
      const afterSpend: GameSaveState = {
        ...prev,
        seasonalEvents: {
          ...pEv,
          currencies: { ...pEv.currencies, drillMedals: pEv.currencies.drillMedals - cost },
          troopDrawCount: pEv.troopDrawCount + count,
        },
      };
      return applySeasonalRewardToSave(afterSpend, merged);
    });
    pushEventReveal(
      count === 1 ? `정예 보급 · ${rolled[0].label}` : '정예 보급 5회 뽑기 결과',
      bestRarity,
      merged,
      summaryLabel
    );
    playSfx(bestRarity === 'LEGENDARY' ? 'levelup' : 'combo');
    pushToast(
      bestRarity === 'LEGENDARY'
        ? `사열 대박! ${rolled.find((r) => r.rarity === 'LEGENDARY')?.label ?? '전설 보급'} 획득!`
        : `정예 보급 ${count}회 뽑기 완료!`,
      bestRarity === 'LEGENDARY' ? 'success' : 'loot',
      3400
    );
  };

  const handleClaimWinterFeverBoost = () => {
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.winterFeverLastBoostDay >= save.day) {
      playSfx('select');
      pushToast('오늘은 이미 하이퍼 버닝 부스트를 수령했습니다.', 'warning');
      return;
    }
    const reward: SeasonalEventRewardBundle = {
      feverCores: 45,
      gold: 2500,
      masterBooks: 120,
      trainingTokens: 40,
    };
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.winterFeverLastBoostDay >= prev.day) return prev;
      const rewarded = applySeasonalRewardToSave(prev, reward);
      const nextEv = normalizeSeasonalEventsState(rewarded.seasonalEvents);
      return {
        ...rewarded,
        seasonalEvents: { ...nextEv, winterFeverLastBoostDay: prev.day },
      };
    });
    pushEventReveal('일일 하이퍼 버닝 부스트', 'EPIC', reward, '방학 폭풍 성장 에너지가 지급되었습니다!');
    playSfx('levelup');
    pushToast('오늘의 하이퍼 버닝 부스트 수령 완료!', 'loot', 3200);
  };

  const handleDrawWinterFeverCube = (count: 1 | 5) => {
    const meta = SEASONAL_EVENT_META.winter_fever;
    const cost = count === 5 ? meta.drawCostFive : meta.drawCostSingle;
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.currencies.feverCores < cost) {
      playSfx('select');
      pushToast(`버닝 코어가 부족합니다. (필요 ${cost})`, 'warning');
      return;
    }
    const rolled = Array.from({ length: count }, () => rollWeightedEntry(WINTER_FEVER_DRAW_POOL));
    let merged: SeasonalEventRewardBundle = {};
    let bestRarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' = 'COMMON';
    for (const r of rolled) {
      merged = mergeRewardBundles(merged, r.rewards);
      if (RARITY_ORDER[r.rarity] > RARITY_ORDER[bestRarity]) bestRarity = r.rarity;
    }
    const summaryLabel = count === 1 ? rolled[0].label : rolled.map((r) => r.label).join(' · ');
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.currencies.feverCores < cost) return prev;
      const afterSpend: GameSaveState = {
        ...prev,
        seasonalEvents: {
          ...pEv,
          currencies: { ...pEv.currencies, feverCores: pEv.currencies.feverCores - cost },
          winterFeverDrawCount: pEv.winterFeverDrawCount + count,
        },
      };
      return applySeasonalRewardToSave(afterSpend, merged);
    });
    pushEventReveal(
      count === 1 ? `버닝 큐브 · ${rolled[0].label}` : '하이퍼 버닝 큐브 5회 결과',
      bestRarity,
      merged,
      summaryLabel
    );
    playSfx(bestRarity === 'LEGENDARY' ? 'levelup' : 'combo');
    pushToast(
      bestRarity === 'LEGENDARY'
        ? `하이퍼 버닝 대박! ${rolled.find((r) => r.rarity === 'LEGENDARY')?.label ?? '전설 보상'} 획득!`
        : `하이퍼 버닝 큐브 ${count}회 개방 완료!`,
      bestRarity === 'LEGENDARY' ? 'success' : 'loot',
      3400
    );
  };

  const handleClaimWinterFeverMilestone = (milestoneCount: number) => {
    const ms = WINTER_FEVER_MILESTONES.find((m) => m.count === milestoneCount);
    if (!ms) return;
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.claimedFeverMilestones.includes(milestoneCount) || ev.winterFeverDrawCount < milestoneCount) {
      playSfx('select');
      pushToast('아직 달성하지 않았거나 이미 수령한 보상입니다.', 'warning');
      return;
    }
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.claimedFeverMilestones.includes(milestoneCount) || pEv.winterFeverDrawCount < milestoneCount) return prev;
      const rewarded = applySeasonalRewardToSave(prev, ms.rewards);
      const nextEv = normalizeSeasonalEventsState(rewarded.seasonalEvents);
      return {
        ...rewarded,
        seasonalEvents: {
          ...nextEv,
          claimedFeverMilestones: [...nextEv.claimedFeverMilestones, milestoneCount],
        },
      };
    });
    pushEventReveal(`버닝 마일스톤 · ${ms.title}`, milestoneCount >= 10 ? 'LEGENDARY' : 'EPIC', ms.rewards);
    playSfx('levelup');
    pushToast(`${ms.title} 보상 수령!`, 'loot', 3200);
  };

  const handleClaimGoldChariotStamp = () => {
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.goldChariotLastStampDay >= save.day) {
      playSfx('select');
      pushToast('오늘은 이미 황금 도장을 찍었습니다.', 'warning');
      return;
    }
    const nextStampCount = ev.goldChariotStampCount + 1;
    let totalReward: SeasonalEventRewardBundle = { goldenCoins: 50, gold: 2000 };
    const bonusMs = GOLD_CHARIOT_STAMP_MILESTONES.find((m) => m.count === nextStampCount);
    if (bonusMs) {
      totalReward = mergeRewardBundles(totalReward, bonusMs.rewards);
    }
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.goldChariotLastStampDay >= prev.day) return prev;
      const pNextStamp = pEv.goldChariotStampCount + 1;
      const pBonus = GOLD_CHARIOT_STAMP_MILESTONES.find((m) => m.count === pNextStamp);
      const pReward = pBonus
        ? mergeRewardBundles({ goldenCoins: 50, gold: 2000 }, pBonus.rewards)
        : { goldenCoins: 50, gold: 2000 };
      const rewarded = applySeasonalRewardToSave(prev, pReward);
      const nextEv = normalizeSeasonalEventsState(rewarded.seasonalEvents);
      return {
        ...rewarded,
        seasonalEvents: {
          ...nextEv,
          goldChariotLastStampDay: prev.day,
          goldChariotStampCount: pNextStamp,
        },
      };
    });
    pushEventReveal(
      bonusMs ? `황금 도장 ${nextStampCount}회 + 누적 특전!` : `황금 도장 ${nextStampCount}회 완료`,
      bonusMs ? 'LEGENDARY' : 'RARE',
      totalReward,
      bonusMs ? `${bonusMs.title} 추가 보상이 함께 지급되었습니다!` : '내일도 황금 도장을 찍어보세요.'
    );
    playSfx(bonusMs ? 'levelup' : 'seal_stamp');
    pushToast(bonusMs ? `황금 도장 ${nextStampCount}회! 누적 대보상 획득!` : `황금 도장 ${nextStampCount}회 완료!`, 'loot', 3400);
  };

  const handleSpinGoldChariot = (count: 1 | 5) => {
    const meta = SEASONAL_EVENT_META.gold_chariot;
    const cost = count === 5 ? meta.drawCostFive : meta.drawCostSingle;
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.currencies.goldenCoins < cost) {
      playSfx('select');
      pushToast(`황금 주화가 부족합니다. (필요 ${cost})`, 'warning');
      return;
    }
    const rolled = Array.from({ length: count }, () => rollWeightedEntry(GOLD_CHARIOT_SPIN_POOL));
    let merged: SeasonalEventRewardBundle = {};
    let bestRarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' = 'COMMON';
    for (const r of rolled) {
      merged = mergeRewardBundles(merged, r.rewards);
      if (RARITY_ORDER[r.rarity] > RARITY_ORDER[bestRarity]) bestRarity = r.rarity;
    }
    const summaryLabel = count === 1 ? rolled[0].label : rolled.map((r) => r.label).join(' · ');
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.currencies.goldenCoins < cost) return prev;
      const afterSpend: GameSaveState = {
        ...prev,
        seasonalEvents: {
          ...pEv,
          currencies: { ...pEv.currencies, goldenCoins: pEv.currencies.goldenCoins - cost },
          goldChariotSpinCount: pEv.goldChariotSpinCount + count,
        },
      };
      return applySeasonalRewardToSave(afterSpend, merged);
    });
    pushEventReveal(
      count === 1 ? `황금 룰렛 · ${rolled[0].label}` : '황금 룰렛 5회 스핀 결과',
      bestRarity,
      merged,
      summaryLabel
    );
    playSfx(bestRarity === 'LEGENDARY' ? 'levelup' : 'combo');
    pushToast(
      bestRarity === 'LEGENDARY'
        ? `황금 대마차 잭팟! ${rolled.find((r) => r.rarity === 'LEGENDARY')?.label ?? '전설 보상'} 획득!`
        : `황금 룰렛 ${count}회 완료!`,
      bestRarity === 'LEGENDARY' ? 'success' : 'loot',
      3400
    );
  };

  const handleClaimStarFestivalWish = () => {
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.starFestivalLastWishDay >= save.day) {
      playSfx('select');
      pushToast('오늘은 이미 별자리 소원을 빌었습니다.', 'warning');
      return;
    }
    const reward: SeasonalEventRewardBundle = {
      starShards: 45,
      recruitTickets: 2,
      promotionSeals: 2,
      gold: 2000,
    };
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.starFestivalLastWishDay >= prev.day) return prev;
      const rewarded = applySeasonalRewardToSave(prev, reward);
      const nextEv = normalizeSeasonalEventsState(rewarded.seasonalEvents);
      return {
        ...rewarded,
        seasonalEvents: { ...nextEv, starFestivalLastWishDay: prev.day },
      };
    });
    pushEventReveal('오늘의 별자리 소원 성취', 'EPIC', reward, '은하 성좌가 군주님의 앞날을 축복합니다!');
    playSfx('levelup');
    pushToast('오늘의 별자리 소원 보상을 받았습니다!', 'loot', 3200);
  };

  const handleDrawStarFestival = (count: 1 | 5) => {
    const meta = SEASONAL_EVENT_META.star_festival;
    const cost = count === 5 ? meta.drawCostFive : meta.drawCostSingle;
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.currencies.starShards < cost) {
      playSfx('select');
      pushToast(`별빛 조각이 부족합니다. (필요 ${cost})`, 'warning');
      return;
    }
    const rolled = Array.from({ length: count }, () => rollWeightedEntry(STAR_FESTIVAL_DRAW_POOL));
    let merged: SeasonalEventRewardBundle = {};
    let bestRarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' = 'COMMON';
    for (const r of rolled) {
      merged = mergeRewardBundles(merged, r.rewards);
      if (RARITY_ORDER[r.rarity] > RARITY_ORDER[bestRarity]) bestRarity = r.rarity;
    }
    const summaryLabel = count === 1 ? rolled[0].label : rolled.map((r) => r.label).join(' · ');
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.currencies.starShards < cost) return prev;
      const afterSpend: GameSaveState = {
        ...prev,
        seasonalEvents: {
          ...pEv,
          currencies: { ...pEv.currencies, starShards: pEv.currencies.starShards - cost },
          starFestivalDrawCount: pEv.starFestivalDrawCount + count,
        },
      };
      return applySeasonalRewardToSave(afterSpend, merged);
    });
    pushEventReveal(
      count === 1 ? `성좌 신물 · ${rolled[0].label}` : '은하 성좌 5회 소환 결과',
      bestRarity,
      merged,
      summaryLabel
    );
    playSfx(bestRarity === 'LEGENDARY' ? 'levelup' : 'combo');
    pushToast(
      bestRarity === 'LEGENDARY'
        ? `은하 성좌 대박! ${rolled.find((r) => r.rarity === 'LEGENDARY')?.label ?? '신화 보상'} 획득!`
        : `은하 성좌 소환 ${count}회 완료!`,
      bestRarity === 'LEGENDARY' ? 'success' : 'loot',
      3400
    );
  };

  const handleClaimBanquetToast = () => {
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.imperialBanquetLastToastDay >= save.day) {
      playSfx('select');
      pushToast('오늘은 이미 건배 진연을 올렸습니다.', 'warning');
      return;
    }
    const reward: SeasonalEventRewardBundle = {
      banquetSeals: 45,
      food: 600,
      gold: 3000,
      masterBooks: 100,
    };
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.imperialBanquetLastToastDay >= prev.day) return prev;
      const rewarded = applySeasonalRewardToSave(prev, reward);
      const nextEv = normalizeSeasonalEventsState(rewarded.seasonalEvents);
      return {
        ...rewarded,
        seasonalEvents: { ...nextEv, imperialBanquetLastToastDay: prev.day },
      };
    });
    pushEventReveal('군주 건배 진연 포상', 'EPIC', reward, '만군과 함께 승리의 축배를 높이 들었습니다!');
    playSfx('seal_stamp');
    pushToast('오늘의 건배 진연 포상을 받았습니다!', 'loot', 3200);
  };

  const handleDrawBanquetFeast = (count: 1 | 5) => {
    const meta = SEASONAL_EVENT_META.imperial_banquet;
    const cost = count === 5 ? meta.drawCostFive : meta.drawCostSingle;
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.currencies.banquetSeals < cost) {
      playSfx('select');
      pushToast(`연회 인장이 부족합니다. (필요 ${cost})`, 'warning');
      return;
    }
    const rolled = Array.from({ length: count }, () => rollWeightedEntry(IMPERIAL_BANQUET_DRAW_POOL));
    let merged: SeasonalEventRewardBundle = {};
    let bestRarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' = 'COMMON';
    for (const r of rolled) {
      merged = mergeRewardBundles(merged, r.rewards);
      if (RARITY_ORDER[r.rarity] > RARITY_ORDER[bestRarity]) bestRarity = r.rarity;
    }
    const summaryLabel = count === 1 ? rolled[0].label : rolled.map((r) => r.label).join(' · ');
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.currencies.banquetSeals < cost) return prev;
      const afterSpend: GameSaveState = {
        ...prev,
        seasonalEvents: {
          ...pEv,
          currencies: { ...pEv.currencies, banquetSeals: pEv.currencies.banquetSeals - cost },
          imperialBanquetFeastCount: pEv.imperialBanquetFeastCount + count,
        },
      };
      return applySeasonalRewardToSave(afterSpend, merged);
    });
    pushEventReveal(
      count === 1 ? `진수성찬 · ${rolled[0].label}` : '진수성찬 보따리 5회 결과',
      bestRarity,
      merged,
      summaryLabel
    );
    playSfx(bestRarity === 'LEGENDARY' ? 'levelup' : 'combo');
    pushToast(
      bestRarity === 'LEGENDARY'
        ? `만한전석 대박! ${rolled.find((r) => r.rarity === 'LEGENDARY')?.label ?? '특상 보상'} 획득!`
        : `진수성찬 보따리 ${count}회 개봉 완료!`,
      bestRarity === 'LEGENDARY' ? 'success' : 'loot',
      3400
    );
  };

  const handleClaimBanquetMilestone = (milestoneCount: number) => {
    const ms = IMPERIAL_BANQUET_MILESTONES.find((m) => m.count === milestoneCount);
    if (!ms) return;
    const ev = normalizeSeasonalEventsState(save.seasonalEvents);
    if (ev.claimedBanquetMilestones.includes(milestoneCount) || ev.imperialBanquetFeastCount < milestoneCount) {
      playSfx('select');
      pushToast('아직 달성하지 않았거나 이미 수령한 보상입니다.', 'warning');
      return;
    }
    setSave((prev) => {
      const pEv = normalizeSeasonalEventsState(prev.seasonalEvents);
      if (pEv.claimedBanquetMilestones.includes(milestoneCount) || pEv.imperialBanquetFeastCount < milestoneCount) return prev;
      const rewarded = applySeasonalRewardToSave(prev, ms.rewards);
      const nextEv = normalizeSeasonalEventsState(rewarded.seasonalEvents);
      return {
        ...rewarded,
        seasonalEvents: {
          ...nextEv,
          claimedBanquetMilestones: [...nextEv.claimedBanquetMilestones, milestoneCount],
        },
      };
    });
    pushEventReveal(`대연회 마일스톤 · ${ms.title}`, milestoneCount >= 10 ? 'LEGENDARY' : 'EPIC', ms.rewards);
    playSfx('levelup');
    pushToast(`${ms.title} 보상 수령!`, 'loot', 3200);
  };

  const handleUnlockStrategicFlag = (flagId: string, goldCost: number, manualCost: number): boolean => {
    if (!STRATEGIC_FLAG_MAP[flagId]) return false;
    if (!canUnlockStrategicFlag(flagId, save.strategicFlags).ok) return false;
    if (save.gold < goldCost || save.classManuals < manualCost) return false;
    playSfx('levelup');
    setSave((prev) => {
      if (!canUnlockStrategicFlag(flagId, prev.strategicFlags).ok) return prev;
      if (prev.gold < goldCost || prev.classManuals < manualCost) return prev;
      return {
        ...prev,
        gold: prev.gold - goldCost,
        classManuals: prev.classManuals - manualCost,
        strategicFlags: normalizeStrategicFlags({
          ...(prev.strategicFlags ?? {}),
          [flagId]: { unlocked: true, level: 1, progress: 0 },
        }),
      };
    });
    return true;
  };

  const handleTrainStrategicFlag = (flagId: string, goldCost: number, steps = 1): boolean => {
    const count = Math.max(1, Math.min(4, Math.floor(steps)));
    const totalGold = goldCost * count;
    if (save.gold < totalGold) return false;
    const initialCur = getStrategicFlagState(flagId, save.strategicFlags);
    if (!initialCur.unlocked) return false;
    if (initialCur.level >= MAX_FLAG_LEVEL && initialCur.progress >= 100) return false;
    playSfx('select');
    setSave((prev) => {
      if (prev.gold < totalGold) return prev;
      const cur = getStrategicFlagState(flagId, prev.strategicFlags);
      if (!cur.unlocked) return prev;
      if (cur.level >= MAX_FLAG_LEVEL && cur.progress >= 100) return prev;
      const rawNext = cur.progress + 25 * count;
      const nextLevel =
        cur.level < MAX_FLAG_LEVEL
          ? Math.min(MAX_FLAG_LEVEL, cur.level + Math.floor(rawNext / 100))
          : cur.level;
      const nextProgress =
        nextLevel >= MAX_FLAG_LEVEL
          ? cur.level >= MAX_FLAG_LEVEL
            ? Math.min(100, rawNext)
            : 0
          : rawNext % 100;
      const baseAffixes = ensureThreeSuppressionAffixes(
        'FLAG',
        cur.randomAffixes,
        nextLevel,
        Boolean(cur.extremeAwakened),
        flagId
      );
      return {
        ...prev,
        gold: prev.gold - totalGold,
        strategicFlags: normalizeStrategicFlags({
          ...(prev.strategicFlags ?? {}),
          [flagId]: {
            ...cur,
            unlocked: true,
            level: nextLevel,
            progress: nextProgress,
            randomAffixes: scaleAffixesToCurrentState(
              'FLAG',
              baseAffixes,
              nextLevel,
              Boolean(cur.extremeAwakened)
            ),
            ...(cur.assignedHeroId ? { assignedHeroId: cur.assignedHeroId } : {}),
          },
        }),
      };
    });
    return true;
  };

  const handleAssignStrategicFlag = (
    flagId: string,
    heroId: string | undefined
  ): { ok: boolean; reason?: string } => {
    const check = assignStrategicFlagToHero({
      strategicFlags: save.strategicFlags,
      flagId,
      heroId,
      swapIfHeroBusy: false,
    });
    if (!check.ok) {
      return { ok: false, reason: check.reason };
    }
    playSfx('select');
    setSave((prev) => {
      const latest = assignStrategicFlagToHero({
        strategicFlags: prev.strategicFlags,
        flagId,
        heroId,
        swapIfHeroBusy: false,
      });
      if (!latest.ok) return prev;
      return {
        ...prev,
        strategicFlags: latest.nextStrategicFlags,
      };
    });
    return { ok: true };
  };

  const handleEquipStrategicFlagFromRoster = (
    flagId: string,
    heroId: string | undefined
  ): { ok: boolean; reason?: string } => {
    const check = assignStrategicFlagToHero({
      strategicFlags: save.strategicFlags,
      flagId,
      heroId,
      swapIfHeroBusy: true,
    });
    if (!check.ok) {
      return { ok: false, reason: check.reason };
    }
    playSfx('select');
    setSave((prev) => {
      const latest = assignStrategicFlagToHero({
        strategicFlags: prev.strategicFlags,
        flagId,
        heroId,
        swapIfHeroBusy: true,
      });
      if (!latest.ok) return prev;
      return {
        ...prev,
        strategicFlags: latest.nextStrategicFlags,
      };
    });
    return { ok: true };
  };

  // ============================================================
  // 전술 병법 (WAR_ART) · 군령 병부 (COMMAND_SEAL) · 성좌 각성 · 명문 각인
  // ============================================================
  const handleUnlockWarArt = (artId: string, goldCost: number, manualCost: number): boolean => {
    if (!WAR_ART_MAP[artId]) return false;
    if (!canUnlockWarArt(artId, save.warArts).ok) return false;
    if (save.gold < goldCost || save.classManuals < manualCost) return false;
    playSfx('levelup');
    setSave((prev) => {
      if (!canUnlockWarArt(artId, prev.warArts).ok) return prev;
      if (prev.gold < goldCost || prev.classManuals < manualCost) return prev;
      return {
        ...prev,
        gold: prev.gold - goldCost,
        classManuals: prev.classManuals - manualCost,
        warArts: normalizeWarArts({
          ...(prev.warArts ?? {}),
          [artId]: { unlocked: true, level: 1, progress: 0 },
        }),
      };
    });
    return true;
  };

  const handleTrainWarArt = (artId: string, goldCost: number, steps = 1): boolean => {
    const count = Math.max(1, Math.min(4, Math.floor(steps)));
    const totalGold = goldCost * count;
    if (save.gold < totalGold) return false;
    const initialCur = getWarArtState(artId, save.warArts);
    if (!initialCur.unlocked) return false;
    if (initialCur.level >= MAX_WAR_ART_LEVEL && initialCur.progress >= 100) return false;
    playSfx('select');
    setSave((prev) => {
      if (prev.gold < totalGold) return prev;
      const cur = getWarArtState(artId, prev.warArts);
      if (!cur.unlocked) return prev;
      if (cur.level >= MAX_WAR_ART_LEVEL && cur.progress >= 100) return prev;
      const rawNext = cur.progress + 25 * count;
      const nextLevel =
        cur.level < MAX_WAR_ART_LEVEL
          ? Math.min(MAX_WAR_ART_LEVEL, cur.level + Math.floor(rawNext / 100))
          : cur.level;
      const nextProgress =
        nextLevel >= MAX_WAR_ART_LEVEL
          ? cur.level >= MAX_WAR_ART_LEVEL
            ? Math.min(100, rawNext)
            : 0
          : rawNext % 100;
      return {
        ...prev,
        gold: prev.gold - totalGold,
        warArts: normalizeWarArts({
          ...(prev.warArts ?? {}),
          [artId]: {
            unlocked: true,
            level: nextLevel,
            progress: nextProgress,
            ...(cur.assignedHeroId ? { assignedHeroId: cur.assignedHeroId } : {}),
          },
        }),
      };
    });
    return true;
  };

  const handleAssignWarArt = (
    artId: string,
    heroId: string | undefined
  ): { ok: boolean; reason?: string } => {
    const check = assignWarArtToHero({
      warArts: save.warArts,
      artId,
      heroId,
      swapIfHeroBusy: false,
    });
    if (!check.ok) {
      return { ok: false, reason: check.reason };
    }
    playSfx('select');
    setSave((prev) => {
      const latest = assignWarArtToHero({
        warArts: prev.warArts,
        artId,
        heroId,
        swapIfHeroBusy: false,
      });
      if (!latest.ok) return prev;
      return {
        ...prev,
        warArts: latest.nextWarArts,
      };
    });
    return { ok: true };
  };

  const handleEquipWarArtFromRoster = (
    artId: string,
    heroId: string | undefined
  ): { ok: boolean; reason?: string } => {
    const check = assignWarArtToHero({
      warArts: save.warArts,
      artId,
      heroId,
      swapIfHeroBusy: true,
    });
    if (!check.ok) {
      return { ok: false, reason: check.reason };
    }
    playSfx('select');
    setSave((prev) => {
      const latest = assignWarArtToHero({
        warArts: prev.warArts,
        artId,
        heroId,
        swapIfHeroBusy: true,
      });
      if (!latest.ok) return prev;
      return {
        ...prev,
        warArts: latest.nextWarArts,
      };
    });
    return { ok: true };
  };

  const handleUnlockCommandSeal = (
    sealId: string,
    goldCost: number,
    manualCost: number
  ): boolean => {
    if (!COMMAND_SEAL_MAP[sealId]) return false;
    if (!canUnlockCommandSeal(sealId, save.commandSeals).ok) return false;
    if (save.gold < goldCost || save.classManuals < manualCost) return false;
    playSfx('levelup');
    setSave((prev) => {
      if (!canUnlockCommandSeal(sealId, prev.commandSeals).ok) return prev;
      if (prev.gold < goldCost || prev.classManuals < manualCost) return prev;
      return {
        ...prev,
        gold: prev.gold - goldCost,
        classManuals: prev.classManuals - manualCost,
        commandSeals: normalizeCommandSeals({
          ...(prev.commandSeals ?? {}),
          [sealId]: { unlocked: true, level: 1, progress: 0 },
        }),
      };
    });
    return true;
  };

  const handleTrainCommandSeal = (sealId: string, goldCost: number, steps = 1): boolean => {
    const count = Math.max(1, Math.min(4, Math.floor(steps)));
    const totalGold = goldCost * count;
    if (save.gold < totalGold) return false;
    const initialCur = getCommandSealState(sealId, save.commandSeals);
    if (!initialCur.unlocked) return false;
    if (initialCur.level >= MAX_COMMAND_SEAL_LEVEL && initialCur.progress >= 100) return false;
    playSfx('select');
    setSave((prev) => {
      if (prev.gold < totalGold) return prev;
      const cur = getCommandSealState(sealId, prev.commandSeals);
      if (!cur.unlocked) return prev;
      if (cur.level >= MAX_COMMAND_SEAL_LEVEL && cur.progress >= 100) return prev;
      const rawNext = cur.progress + 25 * count;
      const nextLevel =
        cur.level < MAX_COMMAND_SEAL_LEVEL
          ? Math.min(MAX_COMMAND_SEAL_LEVEL, cur.level + Math.floor(rawNext / 100))
          : cur.level;
      const nextProgress =
        nextLevel >= MAX_COMMAND_SEAL_LEVEL
          ? cur.level >= MAX_COMMAND_SEAL_LEVEL
            ? Math.min(100, rawNext)
            : 0
          : rawNext % 100;
      const baseAffixes = ensureThreeSuppressionAffixes(
        'SEAL',
        cur.randomAffixes,
        nextLevel,
        Boolean(cur.extremeAwakened),
        sealId
      );
      return {
        ...prev,
        gold: prev.gold - totalGold,
        commandSeals: normalizeCommandSeals({
          ...(prev.commandSeals ?? {}),
          [sealId]: {
            ...cur,
            unlocked: true,
            level: nextLevel,
            progress: nextProgress,
            randomAffixes: scaleAffixesToCurrentState(
              'SEAL',
              baseAffixes,
              nextLevel,
              Boolean(cur.extremeAwakened)
            ),
            ...(cur.assignedHeroId ? { assignedHeroId: cur.assignedHeroId } : {}),
          },
        }),
      };
    });
    return true;
  };

  const handleAssignCommandSeal = (
    sealId: string,
    heroId: string | undefined
  ): { ok: boolean; reason?: string } => {
    const check = assignCommandSealToHero({
      commandSeals: save.commandSeals,
      sealId,
      heroId,
      swapIfHeroBusy: false,
    });
    if (!check.ok) {
      return { ok: false, reason: check.reason };
    }
    playSfx('select');
    setSave((prev) => {
      const latest = assignCommandSealToHero({
        commandSeals: prev.commandSeals,
        sealId,
        heroId,
        swapIfHeroBusy: false,
      });
      if (!latest.ok) return prev;
      return {
        ...prev,
        commandSeals: latest.nextCommandSeals,
      };
    });
    return { ok: true };
  };

  const handleEquipCommandSealFromRoster = (
    sealId: string,
    heroId: string | undefined
  ): { ok: boolean; reason?: string } => {
    const check = assignCommandSealToHero({
      commandSeals: save.commandSeals,
      sealId,
      heroId,
      swapIfHeroBusy: true,
    });
    if (!check.ok) {
      return { ok: false, reason: check.reason };
    }
    playSfx('select');
    setSave((prev) => {
      const latest = assignCommandSealToHero({
        commandSeals: prev.commandSeals,
        sealId,
        heroId,
        swapIfHeroBusy: true,
      });
      if (!latest.ok) return prev;
      return {
        ...prev,
        commandSeals: latest.nextCommandSeals,
      };
    });
    return { ok: true };
  };

  // ============================================================
  // 깃발·도작 3대 디버프 역제 옵션 재연마 · 최상위 난이도 초월 각성
  // ============================================================
  const handleRerollFlagAffixes = (flagId: string): { ok: boolean; message: string } => {
    const cur = getStrategicFlagState(flagId, save.strategicFlags);
    if (!cur.unlocked) {
      return { ok: false, message: '해금된 깃발만 역제 옵션을 재연마할 수 있습니다.' };
    }
    const cost = getSuppressionAffixRerollCost(cur.affixRerollCount ?? 0);
    if (save.gold < cost.gold || save.refinementStones < cost.refinementStones) {
      return { ok: false, message: `은화 ${cost.gold} · 제련석 ${cost.refinementStones}개가 필요합니다.` };
    }
    const rolled = rollThreeSuppressionAffixes('FLAG', cur.level, Boolean(cur.extremeAwakened));
    playSfx('select');
    setSave((prev) => {
      const latest = getStrategicFlagState(flagId, prev.strategicFlags);
      if (!latest.unlocked) return prev;
      const latestCost = getSuppressionAffixRerollCost(latest.affixRerollCount ?? 0);
      if (prev.gold < latestCost.gold || prev.refinementStones < latestCost.refinementStones) return prev;
      return {
        ...prev,
        gold: prev.gold - latestCost.gold,
        refinementStones: prev.refinementStones - latestCost.refinementStones,
        strategicFlags: normalizeStrategicFlags({
          ...(prev.strategicFlags ?? {}),
          [flagId]: {
            ...latest,
            randomAffixes: rolled,
            affixRerollCount: (latest.affixRerollCount ?? 0) + 1,
          },
        }),
      };
    });
    const defName = STRATEGIC_FLAG_MAP[flagId]?.name ?? flagId;
    return { ok: true, message: `[${defName}] 적 디버프 역제 3종 옵션이 새롭게 재연마되었습니다.` };
  };

  const handleRerollCommandSealAffixes = (sealId: string): { ok: boolean; message: string } => {
    const cur = getCommandSealState(sealId, save.commandSeals);
    if (!cur.unlocked) {
      return { ok: false, message: '해금된 도작만 역제 옵션을 재연마할 수 있습니다.' };
    }
    const cost = getSuppressionAffixRerollCost(cur.affixRerollCount ?? 0);
    if (save.gold < cost.gold || save.refinementStones < cost.refinementStones) {
      return { ok: false, message: `은화 ${cost.gold} · 제련석 ${cost.refinementStones}개가 필요합니다.` };
    }
    const rolled = rollThreeSuppressionAffixes('SEAL', cur.level, Boolean(cur.extremeAwakened));
    playSfx('select');
    setSave((prev) => {
      const latest = getCommandSealState(sealId, prev.commandSeals);
      if (!latest.unlocked) return prev;
      const latestCost = getSuppressionAffixRerollCost(latest.affixRerollCount ?? 0);
      if (prev.gold < latestCost.gold || prev.refinementStones < latestCost.refinementStones) return prev;
      return {
        ...prev,
        gold: prev.gold - latestCost.gold,
        refinementStones: prev.refinementStones - latestCost.refinementStones,
        commandSeals: normalizeCommandSeals({
          ...(prev.commandSeals ?? {}),
          [sealId]: {
            ...latest,
            randomAffixes: rolled,
            affixRerollCount: (latest.affixRerollCount ?? 0) + 1,
          },
        }),
      };
    });
    const defName = COMMAND_SEAL_MAP[sealId]?.name ?? sealId;
    return { ok: true, message: `[${defName}] 적 디버프 역제 3종 옵션이 새롭게 재연마되었습니다.` };
  };

  const handleAwakenExtremeFlag = (flagId: string): { ok: boolean; message: string } => {
    const cur = getStrategicFlagState(flagId, save.strategicFlags);
    const evalRes = evaluateFlagOrSealExtremeAwakening({
      kind: 'FLAG',
      itemState: cur,
      highestDifficultyCleared: save.highestDifficultyCleared,
      clearedDifficulties: save.clearedDifficulties,
      highestTowerFloor: save.highestTowerFloor,
    });
    if (evalRes.alreadyAwakened) return { ok: false, message: '이미 천명 극의 각성을 완료한 깃발입니다.' };
    if (!evalRes.eligible) return { ok: false, message: '최상위 난이도 조건 및 Lv.10 만렙 조건이 충족되지 않았습니다.' };
    if (save.gold < evalRes.goldCost || save.refinementStones < evalRes.stoneCost || save.classManuals < evalRes.manualCost) {
      return { ok: false, message: `은화 ${evalRes.goldCost} · 제련석 ${evalRes.stoneCost} · 병종교본 ${evalRes.manualCost}이 필요합니다.` };
    }
    playSfx('levelup');
    setSave((prev) => {
      const latest = getStrategicFlagState(flagId, prev.strategicFlags);
      const check = evaluateFlagOrSealExtremeAwakening({
        kind: 'FLAG',
        itemState: latest,
        highestDifficultyCleared: prev.highestDifficultyCleared,
        clearedDifficulties: prev.clearedDifficulties,
        highestTowerFloor: prev.highestTowerFloor,
      });
      if (!check.eligible) return prev;
      if (prev.gold < check.goldCost || prev.refinementStones < check.stoneCost || prev.classManuals < check.manualCost) return prev;
      const baseAffixes = ensureThreeSuppressionAffixes('FLAG', latest.randomAffixes, latest.level, true, flagId);
      return {
        ...prev,
        gold: prev.gold - check.goldCost,
        refinementStones: prev.refinementStones - check.stoneCost,
        classManuals: prev.classManuals - check.manualCost,
        strategicFlags: normalizeStrategicFlags({
          ...(prev.strategicFlags ?? {}),
          [flagId]: {
            ...latest,
            extremeAwakened: true,
            randomAffixes: scaleAffixesToCurrentState('FLAG', baseAffixes, latest.level, true),
          },
        }),
      };
    });
    const defName = STRATEGIC_FLAG_MAP[flagId]?.name ?? flagId;
    return { ok: true, message: `[${defName}] 최상위 난이도 시련을 돌파하여 천명 극의 각성(+45% 역제 증폭)을 달성했습니다!` };
  };

  const handleAwakenExtremeCommandSeal = (sealId: string): { ok: boolean; message: string } => {
    const cur = getCommandSealState(sealId, save.commandSeals);
    const evalRes = evaluateFlagOrSealExtremeAwakening({
      kind: 'SEAL',
      itemState: cur,
      highestDifficultyCleared: save.highestDifficultyCleared,
      clearedDifficulties: save.clearedDifficulties,
      highestTowerFloor: save.highestTowerFloor,
    });
    if (evalRes.alreadyAwakened) return { ok: false, message: '이미 천명 극의 각성을 완료한 도작입니다.' };
    if (!evalRes.eligible) return { ok: false, message: '최상위 난이도 조건 및 Lv.10 만렙 조건이 충족되지 않았습니다.' };
    if (save.gold < evalRes.goldCost || save.refinementStones < evalRes.stoneCost || save.classManuals < evalRes.manualCost) {
      return { ok: false, message: `은화 ${evalRes.goldCost} · 제련석 ${evalRes.stoneCost} · 병종교본 ${evalRes.manualCost}이 필요합니다.` };
    }
    playSfx('levelup');
    setSave((prev) => {
      const latest = getCommandSealState(sealId, prev.commandSeals);
      const check = evaluateFlagOrSealExtremeAwakening({
        kind: 'SEAL',
        itemState: latest,
        highestDifficultyCleared: prev.highestDifficultyCleared,
        clearedDifficulties: prev.clearedDifficulties,
        highestTowerFloor: prev.highestTowerFloor,
      });
      if (!check.eligible) return prev;
      if (prev.gold < check.goldCost || prev.refinementStones < check.stoneCost || prev.classManuals < check.manualCost) return prev;
      const baseAffixes = ensureThreeSuppressionAffixes('SEAL', latest.randomAffixes, latest.level, true, sealId);
      return {
        ...prev,
        gold: prev.gold - check.goldCost,
        refinementStones: prev.refinementStones - check.stoneCost,
        classManuals: prev.classManuals - check.manualCost,
        commandSeals: normalizeCommandSeals({
          ...(prev.commandSeals ?? {}),
          [sealId]: {
            ...latest,
            extremeAwakened: true,
            randomAffixes: scaleAffixesToCurrentState('SEAL', baseAffixes, latest.level, true),
          },
        }),
      };
    });
    const defName = COMMAND_SEAL_MAP[sealId]?.name ?? sealId;
    return { ok: true, message: `[${defName}] 최상위 난이도 시련을 돌파하여 천명 극의 각성(+45% 역제 증폭)을 달성했습니다!` };
  };

  const handleTranscendAwakenHero = (heroId: string): { ok: boolean; message: string } => {
    const hero = save.roster[heroId];
    if (!hero) return { ok: false, message: '보유하지 않은 장수입니다.' };
    const evalRes = evaluateHeroTranscendentEligibility({
      hero,
      highestDifficultyCleared: save.highestDifficultyCleared,
      clearedDifficulties: save.clearedDifficulties,
      highestTowerFloor: save.highestTowerFloor,
      strategicFlags: save.strategicFlags,
      commandSeals: save.commandSeals,
      strategyTechLevels: save.strategyTechLevels,
    });
    if (!evalRes.nextTier) return { ok: false, message: '이미 최고 단계(천명 지존 명장) 각성을 완료했습니다.' };
    if (!evalRes.canAwakenNext) return { ok: false, message: '최상위 난이도 시련 및 깃발·도작 조건을 먼저 충족해야 합니다.' };
    if (
      save.gold < evalRes.goldCost ||
      save.promotionSeals < evalRes.sealCost ||
      (save.masterBooks ?? 0) < evalRes.masterBookCost
    ) {
      return {
        ok: false,
        message: `은화 ${evalRes.goldCost} · 공훈인장 ${evalRes.sealCost} · 명장비결 ${evalRes.masterBookCost}이 필요합니다.`,
      };
    }
    playSfx('levelup');
    const heroName = HERO_TEMPLATES[heroId]?.name ?? heroId;
    const tierLabel = getTranscendentTierLabel(evalRes.nextTier);
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const check = evaluateHeroTranscendentEligibility({
        hero: h,
        highestDifficultyCleared: prev.highestDifficultyCleared,
        clearedDifficulties: prev.clearedDifficulties,
        highestTowerFloor: prev.highestTowerFloor,
        strategicFlags: prev.strategicFlags,
        commandSeals: prev.commandSeals,
        strategyTechLevels: prev.strategyTechLevels,
      });
      if (!check.canAwakenNext || !check.nextTier) return prev;
      if (
        prev.gold < check.goldCost ||
        prev.promotionSeals < check.sealCost ||
        (prev.masterBooks ?? 0) < check.masterBookCost
      ) {
        return prev;
      }
      const resolvedTrialIds = Array.from(
        new Set([...(h.transcendentAwakening?.resolvedTrialIds ?? []), `tier_${check.nextTier}`])
      );
      const nextChronicle = appendWarChronicleEntry(
        prev.warChronicle ?? [],
        createWarChronicleEntry({
          day: prev.day,
          category: 'PROMOTE',
          title: `${heroName} ${tierLabel} 각성`,
          detail: `${heroName} 장수가 최상위 난이도 조건과 깃발·도작 역제 시련을 돌파해 [${tierLabel}] 경지에 도달했습니다.`,
          eraBadge: `초월 ${check.nextTier}단`,
          milestoneKey: `transcend_${heroId}_${check.nextTier}`,
        })
      );
      return {
        ...prev,
        gold: prev.gold - check.goldCost,
        promotionSeals: prev.promotionSeals - check.sealCost,
        masterBooks: Math.max(0, (prev.masterBooks ?? 0) - check.masterBookCost),
        transcendentTrialsCleared: Array.from(
          new Set([...(prev.transcendentTrialsCleared ?? []), `${heroId}_t${check.nextTier}`])
        ),
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            transcendentAwakening: {
              awakened: true,
              tier: check.nextTier,
              pathLabel: getTranscendentTierLabel(check.nextTier),
              unlockedDay: prev.day,
              resolvedTrialIds,
            },
          },
        },
        warChronicle: nextChronicle,
      };
    });
    return { ok: true, message: `${heroName} 장수가 [${tierLabel}] 경지로 각성했습니다!` };
  };

  // ============================================================
  // 삼국지 11~14 통합 내정·관직·정책·세율·군정·영토 핸들러
  // ============================================================
  const handleAssignHeroDomesticJob = (
    heroId: string,
    jobId: HeroJobId | null
  ): { ok: boolean; message: string } => {
    const res = assignHeroDomesticJob(save.roster, heroId, jobId, save.day);
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('select');
    setSave((prev) => {
      const inner = assignHeroDomesticJob(prev.roster, heroId, jobId, prev.day);
      if (!inner.ok) return prev;
      return {
        ...prev,
        roster: inner.nextRoster,
        citadelChronicle: jobId
          ? appendCitadelChronicle(
              prev.citadelChronicle,
              prev.day,
              `내정 직무 임명 · ${HERO_JOB_DEFS[jobId].name}`,
              inner.message,
              'INFO'
            )
          : prev.citadelChronicle,
      };
    });
    return { ok: true, message: res.message };
  };

  const handleAppointHighOffice = (
    role: 'MONARCH' | 'CHANCELLOR',
    heroId: string | null
  ): { ok: boolean; message: string } => {
    const res = appointNationalHighOffice(save, role, heroId);
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('select');
    setSave((prev) => {
      const inner = appointNationalHighOffice(prev, role, heroId);
      if (!inner.ok) return prev;
      return {
        ...inner.nextSave,
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          role === 'MONARCH' ? '군주 추대' : '승상 임명',
          inner.message,
          'GOOD'
        ),
      };
    });
    return { ok: true, message: res.message };
  };

  const handleEnactNationalPolicy = (
    policyId: NationalPolicyId
  ): { ok: boolean; message: string } => {
    const res = enactNationalPolicyOnSave(save, policyId);
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('combo');
    setSave((prev) => {
      const inner = enactNationalPolicyOnSave(prev, policyId);
      if (!inner.ok) return prev;
      return {
        ...inner.nextSave,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel'),
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          `국가 정책 반포 · ${NATIONAL_POLICY_MAP[policyId].name}`,
          inner.message,
          'GOOD'
        ),
      };
    });
    return { ok: true, message: res.message };
  };

  const handleChangeTaxRateTier = (tier: NationalTaxRateTier): { ok: boolean; message: string } => {
    if (!(tier in TAX_RATE_DEFS)) return { ok: false, message: '올바르지 않은 세율 단계입니다.' };
    const def = TAX_RATE_DEFS[tier];
    playSfx('select');
    setSave((prev) => ({
      ...prev,
      taxRateTier: tier,
      citadelChronicle: appendCitadelChronicle(
        prev.citadelChronicle,
        prev.day,
        `세율 조정 · ${def.name}`,
        `국가 세율을 [${def.name}](${def.summary})로 조정했습니다.`,
        tier === 'HEAVY' ? 'WARN' : 'INFO'
      ),
    }));
    return { ok: true, message: `국가 세율을 [${def.name}] 단계로 변경했습니다.` };
  };

  const handleUpgradeGukgiBenefit = (optionId: GukgiBenefitOptionId): string => {
    const preview = upgradeGukgiBenefitOnSave(save, optionId);
    if (!preview.ok) return preview.message;
    playSfx('levelup');
    setSave((prev) => {
      const inner = upgradeGukgiBenefitOnSave(prev, optionId);
      return inner.ok ? inner.nextSave : prev;
    });
    return preview.message;
  };

  const handleSettleCaravanTax = (
    mode: 'FULL' | 'PREPAY' | 'DEFER',
    daysOverride?: number
  ): string => {
    const preview = settleCaravanTaxOnSave(save, mode, daysOverride);
    if (!preview.ok) return preview.message;
    playSfx(mode === 'DEFER' ? 'select' : 'combo');
    setSave((prev) => {
      const inner = settleCaravanTaxOnSave(prev, mode, daysOverride);
      return inner.ok ? inner.nextSave : prev;
    });
    return preview.message;
  };

  const handleConvertDishToRation = (itemId: string, qty: number): string => {
    const preview = convertDishToRationOnSave(save, itemId, qty);
    if (!preview.ok) return preview.message;
    playSfx('heal');
    setSave((prev) => {
      const inner = convertDishToRationOnSave(prev, itemId, qty);
      return inner.ok ? inner.nextSave : prev;
    });
    return preview.message;
  };

  const handleBuyCaravanSupply = (packId: string): string => {
    const preview = buyCaravanSupplyOnSave(save, packId);
    if (!preview.ok) return preview.message;
    playSfx('combo');
    setSave((prev) => {
      const inner = buyCaravanSupplyOnSave(prev, packId);
      return inner.ok ? inner.nextSave : prev;
    });
    return preview.message;
  };

  const handleUpdateCaravanSettings = (
    patch: Partial<Pick<CaravanGuildState, 'autoSettleOnDay' | 'settlementCycleDays'>>
  ) => {
    playSfx('select');
    setSave((prev) => updateCaravanGuildSettingsOnSave(prev, patch));
  };

  const handleDepositStableFeed = (
    feedType: StableFeedType,
    qty: number,
    source: 'GOLD' | 'FOOD' | 'BAG_HAY'
  ): string => {
    const preview = depositFeedToStorageOnSave(save, feedType, qty, source);
    if (!preview.ok) return preview.message;
    playSfx('heal');
    setSave((prev) => {
      const inner = depositFeedToStorageOnSave(prev, feedType, qty, source);
      return inner.ok ? inner.nextSave : prev;
    });
    return preview.message;
  };

  const handleFeedHorsesFromStorage = (
    targetHorseId?: string,
    preferredFeedType?: StableFeedType
  ): string => {
    const preview = feedHorsesFromStorageOnSave(save, targetHorseId, preferredFeedType);
    if (!preview.ok) return preview.message;
    playSfx('heal');
    setSave((prev) => {
      const inner = feedHorsesFromStorageOnSave(prev, targetHorseId, preferredFeedType);
      return inner.ok ? inner.nextSave : prev;
    });
    return preview.message;
  };

  const handleUpdateStableFeedSettings = (
    patch: Partial<
      Pick<StableFeedStorageState, 'autoFeedEnabled' | 'autoFeedIntervalDays' | 'feedPriority'>
    >
  ) => {
    playSfx('select');
    setSave((prev) => updateStableFeedSettingsOnSave(prev, patch));
  };

  const handleChisoGather = (fieldId: ChisoPrimaryFieldId): string => {
    const preview = performChisoGatherOnSave(save, fieldId);
    if (!preview.ok) return preview.message;
    playSfx('select');
    setSave((prev) => {
      const inner = performChisoGatherOnSave(prev, fieldId);
      return inner.ok ? inner.nextSave : prev;
    });
    return preview.message;
  };

  const handleChisoCraft = (recipeId: string, qty = 1): string => {
    const preview = craftChisoIndustryRecipeOnSave(save, recipeId, qty);
    if (!preview.ok) return preview.message;
    playSfx('skill');
    setSave((prev) => {
      const inner = craftChisoIndustryRecipeOnSave(prev, recipeId, qty);
      return inner.ok ? inner.nextSave : prev;
    });
    return preview.message;
  };

  const handleChisoMaterialAction = (
    materialId: string,
    action: 'TO_RATION' | 'TO_FEED' | 'SELL_GOLD' | 'TRIBUTE_FAME' | 'PLACE_FURNISHING',
    qty = 1
  ): string => {
    const preview = useChisoMaterialActionOnSave(save, materialId, action, qty);
    if (!preview.ok) return preview.message;
    playSfx(action === 'SELL_GOLD' ? 'select' : 'heal');
    setSave((prev) => {
      const inner = useChisoMaterialActionOnSave(prev, materialId, action, qty);
      return inner.ok ? inner.nextSave : prev;
    });
    return preview.message;
  };

  const handleAssignChisoFieldOfficer = (
    fieldId: ChisoPrimaryFieldId,
    heroId: string | null
  ) => {
    playSfx('select');
    setSave((prev) => assignChisoFieldOfficerOnSave(prev, fieldId, heroId));
  };

  const handleRemovePlacedFurniture = (materialId: string) => {
    playSfx('select');
    setSave((prev) => removePlacedFurnitureOnSave(prev, materialId));
  };

  const handleConscriptTroops = (batchSize = 500): { ok: boolean; message: string } => {
    const res = conscriptNationalTroopsOnSave(save, batchSize);
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('skill');
    setSave((prev) => {
      const inner = conscriptNationalTroopsOnSave(prev, batchSize);
      if (!inner.ok) return prev;
      return {
        ...inner.nextSave,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel'),
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          '삼군 징병 실행',
          inner.message,
          'INFO'
        ),
      };
    });
    return { ok: true, message: res.message };
  };

  const handleDrillTroops = (): { ok: boolean; message: string } => {
    const res = drillNationalTroopsOnSave(save);
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('levelup');
    setSave((prev) => {
      const inner = drillNationalTroopsOnSave(prev);
      if (!inner.ok) return prev;
      return {
        ...inner.nextSave,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel'),
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          '삼군 합동 훈련',
          inner.message,
          'GOOD'
        ),
      };
    });
    return { ok: true, message: res.message };
  };

  const handleAppointProvinceGovernor = (
    provinceId: string,
    heroId: string | null
  ): { ok: boolean; message: string } => {
    const res = appointProvinceGovernor(save, provinceId, heroId);
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('select');
    setSave((prev) => {
      const inner = appointProvinceGovernor(prev, provinceId, heroId);
      if (!inner.ok) return prev;
      return {
        ...inner.nextSave,
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          '지역 태수 임면',
          inner.message,
          'GOOD'
        ),
      };
    });
    return { ok: true, message: res.message };
  };

  const handleUpgradeProvinceSector = (
    provinceId: string,
    sector: 'AGRICULTURE' | 'COMMERCE'
  ): { ok: boolean; message: string } => {
    const res = upgradeProvinceSector(save, provinceId, sector);
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('levelup');
    setSave((prev) => {
      const inner = upgradeProvinceSector(prev, provinceId, sector);
      if (!inner.ok) return prev;
      return {
        ...inner.nextSave,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel'),
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          sector === 'AGRICULTURE' ? '영토 농업 개발' : '영토 상업 진흥',
          inner.message,
          'GOOD'
        ),
      };
    });
    return { ok: true, message: res.message };
  };

  // ============================================================
  // 성채 독점 명장 보물 공방 (투자 · 제작 · 연마 · 승화 · 장착)
  // ============================================================
  const handleInvestMasterForge = (): string => {
    const evalForge = evaluateCitadelMasterForge(
      save.buildings,
      save.citadelMasterForgeInvestment ?? 0
    );
    if (
      evalForge.investmentLevel >= MAX_CITADEL_MASTER_FORGE_INVESTMENT ||
      !evalForge.nextInvestCost
    ) {
      return '치소 명장 보물 공방 투자가 이미 최대 레벨입니다.';
    }
    const cost = evalForge.nextInvestCost;
    if (
      save.gold < cost.gold ||
      save.wood < cost.wood ||
      save.iron < cost.iron ||
      save.stone < cost.stone
    ) {
      return `자원이 부족합니다. (필요: 은화 ${cost.gold.toLocaleString()} · 목재 ${cost.wood} · 철 ${cost.iron} · 석재 ${cost.stone})`;
    }
    playSfx('levelup');
    const nextLv = evalForge.investmentLevel + 1;
    setSave((prev) => {
      const latest = evaluateCitadelMasterForge(
        prev.buildings,
        prev.citadelMasterForgeInvestment ?? 0
      );
      if (
        latest.investmentLevel >= MAX_CITADEL_MASTER_FORGE_INVESTMENT ||
        !latest.nextInvestCost
      ) {
        return prev;
      }
      const c = latest.nextInvestCost;
      if (
        prev.gold < c.gold ||
        prev.wood < c.wood ||
        prev.iron < c.iron ||
        prev.stone < c.stone
      ) {
        return prev;
      }
      return {
        ...prev,
        gold: prev.gold - c.gold,
        wood: prev.wood - c.wood,
        iron: prev.iron - c.iron,
        stone: prev.stone - c.stone,
        citadelMasterForgeInvestment: latest.investmentLevel + 1,
      };
    });
    const nextEval = evaluateCitadelMasterForge(save.buildings, nextLv);
    return `명장 보물 공방 투자 Lv.${nextLv} 달성! (현재 단조 등급: ${nextEval.qualityLabel} · 배율 ×${nextEval.statMultiplier.toFixed(2)})`;
  };

  const handleCraftMasterTreasure = (slotId: MasterTreasureSlotId): string => {
    const slotDef = MASTER_TREASURE_SLOT_DEFS[slotId];
    if (!slotDef) return '알 수 없는 보물 슬롯입니다.';
    const invLv = save.citadelMasterForgeInvestment ?? 0;
    const cost = getMasterTreasureCraftCost(slotId, save.buildings, invLv);
    if (
      save.gold < cost.gold ||
      save.wood < cost.wood ||
      save.iron < cost.iron ||
      save.stone < cost.stone
    ) {
      return `자원이 부족합니다. (필요: 은화 ${cost.gold.toLocaleString()} · 목재 ${cost.wood} · 철 ${cost.iron} · 석재 ${cost.stone})`;
    }
    const mats = save.masterTreasureMaterials ?? {};
    for (const [mid, qty] of Object.entries(cost.materials) as [MasterTreasureMaterialId, number][]) {
      if ((mats[mid] ?? 0) < qty) {
        const matName = MASTER_TREASURE_MATERIALS[mid]?.name ?? mid;
        return `${matName} 재료가 부족합니다. (고난이도 전장 5★+/비무탑 10층+/월드보스에서 획득)`;
      }
    }
    const computed = computeMasterTreasureForgeStats(slotId, save.buildings, invLv);
    const newId = `mt_${slotId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const craftedItem: MasterTreasureInstance = {
      instanceId: newId,
      slotId,
      name: computed.name,
      qualityTier: computed.forge.qualityTier,
      qualityLabel: computed.forge.qualityLabel,
      craftScore: computed.forge.forgeScore,
      enhancementLevel: 0,
      craftedAtCitadelLevel: computed.forge.citadelTotalLevel,
      craftedForgeInvestment: computed.forge.investmentLevel,
      stats: computed.stats,
    };
    playSfx('levelup');
    setSave((prev) => {
      const latestInv = prev.citadelMasterForgeInvestment ?? 0;
      const latestCost = getMasterTreasureCraftCost(slotId, prev.buildings, latestInv);
      if (
        prev.gold < latestCost.gold ||
        prev.wood < latestCost.wood ||
        prev.iron < latestCost.iron ||
        prev.stone < latestCost.stone
      ) {
        return prev;
      }
      const curMats = { ...(prev.masterTreasureMaterials ?? {}) };
      for (const [mid, qty] of Object.entries(latestCost.materials) as [
        MasterTreasureMaterialId,
        number,
      ][]) {
        if ((curMats[mid] ?? 0) < qty) return prev;
        curMats[mid] = Math.max(0, (curMats[mid] ?? 0) - qty);
      }
      const nextList = [craftedItem, ...(prev.masterTreasures ?? [])];
      const nextEq = { ...(prev.equippedMasterTreasures ?? {}) };
      if (!nextEq[slotId]) {
        nextEq[slotId] = craftedItem.instanceId;
      }
      return {
        ...prev,
        gold: prev.gold - latestCost.gold,
        wood: prev.wood - latestCost.wood,
        iron: prev.iron - latestCost.iron,
        stone: prev.stone - latestCost.stone,
        masterTreasureMaterials: curMats,
        masterTreasures: nextList,
        equippedMasterTreasures: nextEq,
      };
    });
    return `[${craftedItem.name}] 단조 완료!`;
  };

  const handleEnhanceMasterTreasure = (treasureId: string): string => {
    const item = (save.masterTreasures ?? []).find((t) => t.instanceId === treasureId);
    if (!item) return '대상 보물을 찾을 수 없습니다.';
    const cost = getMasterTreasureEnhanceCost(item);
    if (!cost) return `이미 최대 연마(+${MAX_MASTER_TREASURE_ENHANCE})에 도달했습니다.`;
    const mats = save.masterTreasureMaterials ?? {};
    const lackingMat = (Object.entries(cost.materials) as [MasterTreasureMaterialId, number][]).find(
      ([mid, qty]) => (mats[mid] ?? 0) < qty
    );
    if (
      save.gold < cost.gold ||
      save.refinementStones < cost.stones ||
      save.iron < cost.iron ||
      lackingMat
    ) {
      const matSummary = (Object.entries(cost.materials) as [MasterTreasureMaterialId, number][])
        .map(([mid, qty]) => `${MASTER_TREASURE_MATERIALS[mid]?.name ?? mid} ${qty}`)
        .join(' · ');
      return `연마 자원이 부족합니다. (은화 ${cost.gold.toLocaleString()} · 제련석 ${cost.stones} · 철 ${cost.iron} · ${matSummary})`;
    }
    playSfx('levelup');
    setSave((prev) => {
      const list = prev.masterTreasures ?? [];
      const curItem = list.find((t) => t.instanceId === treasureId);
      if (!curItem) return prev;
      const latestCost = getMasterTreasureEnhanceCost(curItem);
      if (!latestCost) return prev;
      const curMats = { ...(prev.masterTreasureMaterials ?? {}) };
      if (
        prev.gold < latestCost.gold ||
        prev.refinementStones < latestCost.stones ||
        prev.iron < latestCost.iron
      ) {
        return prev;
      }
      for (const [mid, qty] of Object.entries(latestCost.materials) as [MasterTreasureMaterialId, number][]) {
        if ((curMats[mid] ?? 0) < qty) return prev;
        curMats[mid] = Math.max(0, (curMats[mid] ?? 0) - qty);
      }
      return {
        ...prev,
        gold: prev.gold - latestCost.gold,
        refinementStones: prev.refinementStones - latestCost.stones,
        iron: prev.iron - latestCost.iron,
        masterTreasureMaterials: curMats,
        masterTreasures: list.map((t) =>
          t.instanceId === treasureId ? { ...t, enhancementLevel: t.enhancementLevel + 1 } : t
        ),
      };
    });
    return `${item.name} +${item.enhancementLevel + 1} 연마 성공!`;
  };

  const handleSublimateMasterTreasure = (treasureId: string): string => {
    const item = (save.masterTreasures ?? []).find((t) => t.instanceId === treasureId);
    if (!item) return '대상 보물을 찾을 수 없습니다.';
    const info = getMasterTreasureSublimateInfo(
      item,
      save.buildings,
      save.citadelMasterForgeInvestment ?? 0
    );
    if (!info.canSublimate) {
      return '현재 치소 공방 수준보다 높은 잠재력이 이미 반영되어 있습니다.';
    }
    const mats = save.masterTreasureMaterials ?? {};
    const lackingMat = (Object.entries(info.cost.materials) as [MasterTreasureMaterialId, number][]).find(
      ([mid, qty]) => (mats[mid] ?? 0) < qty
    );
    if (save.gold < info.cost.gold || lackingMat) {
      const matSummary = (Object.entries(info.cost.materials) as [MasterTreasureMaterialId, number][])
        .map(([mid, qty]) => `${MASTER_TREASURE_MATERIALS[mid]?.name ?? mid} ${qty}`)
        .join(' · ');
      return `치소 승화 재료가 부족합니다. (은화 ${info.cost.gold.toLocaleString()} · ${matSummary})`;
    }
    playSfx('levelup');
    setSave((prev) => {
      const list = prev.masterTreasures ?? [];
      const curItem = list.find((t) => t.instanceId === treasureId);
      if (!curItem) return prev;
      const latestInfo = getMasterTreasureSublimateInfo(
        curItem,
        prev.buildings,
        prev.citadelMasterForgeInvestment ?? 0
      );
      if (!latestInfo.canSublimate) return prev;
      const curMats = { ...(prev.masterTreasureMaterials ?? {}) };
      if (prev.gold < latestInfo.cost.gold) return prev;
      for (const [mid, qty] of Object.entries(latestInfo.cost.materials) as [MasterTreasureMaterialId, number][]) {
        if ((curMats[mid] ?? 0) < qty) return prev;
        curMats[mid] = Math.max(0, (curMats[mid] ?? 0) - qty);
      }
      return {
        ...prev,
        gold: prev.gold - latestInfo.cost.gold,
        masterTreasureMaterials: curMats,
        masterTreasures: list.map((t) =>
          t.instanceId === treasureId
            ? {
                ...t,
                name: latestInfo.nextName,
                qualityTier: latestInfo.nextForge.qualityTier,
                qualityLabel: latestInfo.nextForge.qualityLabel,
                craftScore: latestInfo.nextForge.forgeScore,
                craftedAtCitadelLevel: latestInfo.nextForge.citadelTotalLevel,
                craftedForgeInvestment: latestInfo.nextForge.investmentLevel,
                stats: latestInfo.nextBaseStats,
              }
            : t
        ),
      };
    });
    return `[${item.name}] 치소 수준 승화 완료! (${info.nextForge.qualityLabel} · 공방 지수 ${info.nextForge.forgeScore})`;
  };

  const handleEquipMasterTreasure = (
    slotId: MasterTreasureSlotId,
    treasureId: string | undefined
  ): string => {
    if (treasureId) {
      const found = (save.masterTreasures ?? []).find(
        (t) => t.instanceId === treasureId && t.slotId === slotId
      );
      if (!found) return '장착할 보물을 찾을 수 없습니다.';
      playSfx('select');
      setSave((prev) => ({
        ...prev,
        equippedMasterTreasures: {
          ...(prev.equippedMasterTreasures ?? {}),
          [slotId]: treasureId,
        },
      }));
      return `[${found.name}] 장착 완료!`;
    }
    playSfx('select');
    setSave((prev) => {
      const nextEq = { ...(prev.equippedMasterTreasures ?? {}) };
      delete nextEq[slotId];
      return {
        ...prev,
        equippedMasterTreasures: nextEq,
      };
    });
    return '보물 장착을 해제했습니다.';
  };

  const handleAutoEquipMasterTreasures = (): string => {
    const owned = save.masterTreasures ?? [];
    if (owned.length === 0) return '보유한 명장 보물이 없습니다.';
    const scoreItem = (t: MasterTreasureInstance) => {
      const s = getMasterTreasureEffectiveStats(t);
      return (
        s.atk +
        s.mag +
        s.def +
        (s.magDef ?? 0) * 2 +
        s.hp * 0.25 +
        (s.str + s.int + s.ldr + s.agi) * 3 +
        s.crit * 8 +
        (s.critDmgPct ?? 0) * 3 +
        s.defPiercePct * 4 +
        s.dmgTakenReductionPct * 5 +
        s.startSp * 3 +
        s.specialSkillPct * 4
      );
    };
    const nextEq: Partial<Record<MasterTreasureSlotId, string>> = {};
    let equippedCount = 0;
    for (const slotId of ['myeonggeom', 'gitteol', 'bomu', 'mokgeori'] as MasterTreasureSlotId[]) {
      const candidates = owned.filter((t) => t.slotId === slotId);
      if (candidates.length > 0) {
        candidates.sort((a, b) => scoreItem(b) - scoreItem(a));
        nextEq[slotId] = candidates[0].instanceId;
        equippedCount += 1;
      }
    }
    playSfx('select');
    setSave((prev) => ({
      ...prev,
      equippedMasterTreasures: nextEq,
    }));
    return `최적 명장 보물 ${equippedCount}종을 일괄 장착했습니다.`;
  };

  const handleChangeHeroConstellationPath = (
    heroId: string,
    path: HeroConstellationPath
  ): { ok: boolean; message: string } => {
    const hero = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    if (!hero || !tpl) return { ok: false, message: '장수를 찾을 수 없습니다.' };
    const curRank = hero.constellation?.rank ?? 0;
    playSfx('select');
    setSave((prev) => {
      const target = prev.roster[heroId];
      if (!target) return prev;
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...target,
            constellation: {
              path,
              rank: target.constellation?.rank ?? 0,
            },
          },
        },
      };
    });
    const pName = CONSTELLATION_PATH_DEFS[path].name;
    return {
      ok: true,
      message: `${tpl.name}의 성좌를 [${pName}] (${curRank}성)으로 전환했습니다.`,
    };
  };

  const handleUpgradeHeroConstellation = (heroId: string): { ok: boolean; message: string } => {
    const hero = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    if (!hero || !tpl) return { ok: false, message: '장수를 찾을 수 없습니다.' };
    const curRank = hero.constellation?.rank ?? 0;
    if (curRank >= MAX_CONSTELLATION_RANK) {
      return { ok: false, message: `${tpl.name}은(는) 이미 성좌 5성 각성을 완료했습니다.` };
    }
    const cost = getConstellationUpgradeCost(curRank + 1);
    if (save.gold < cost.gold || save.refinementStones < cost.stones) {
      return {
        ok: false,
        message: `은화 ${cost.gold} 또는 제련석 ${cost.stones}개가 부족합니다.`,
      };
    }
    const path = hero.constellation?.path ?? 'POJUN';
    playSfx('levelup');
    setSave((prev) => {
      const target = prev.roster[heroId];
      if (!target) return prev;
      const latestRank = target.constellation?.rank ?? 0;
      if (latestRank >= MAX_CONSTELLATION_RANK) return prev;
      const latestCost = getConstellationUpgradeCost(latestRank + 1);
      if (prev.gold < latestCost.gold || prev.refinementStones < latestCost.stones) return prev;
      return {
        ...prev,
        gold: prev.gold - latestCost.gold,
        refinementStones: prev.refinementStones - latestCost.stones,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...target,
            constellation: {
              path: target.constellation?.path ?? 'POJUN',
              rank: Math.min(MAX_CONSTELLATION_RANK, latestRank + 1),
            },
          },
        },
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_growth'),
      };
    });
    return {
      ok: true,
      message: `${tpl.name} [${CONSTELLATION_PATH_DEFS[path].name}] ${curRank + 1}성 각성 성공!`,
    };
  };

  const handleEtchItemInscription = (
    instanceId: string,
    inscription: ItemInscriptionId
  ): { ok: boolean; message: string } => {
    const idx = save.inventory.findIndex((i) => i.instanceId === instanceId);
    if (idx === -1) return { ok: false, message: '각인할 보물을 찾을 수 없습니다.' };
    const item = save.inventory[idx];
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (!tpl || tpl.slot === 'TROOP') {
      return { ok: false, message: '각인할 수 없는 아이템입니다.' };
    }
    if (item.inscription === inscription) {
      return {
        ok: false,
        message: `이미 [${ITEM_INSCRIPTION_DEFS[inscription].label}] 명문이 각인되어 있습니다.`,
      };
    }
    const cost = getItemInscriptionCost(tpl.rarity);
    if (save.gold < cost.gold || save.refinementStones < cost.stones) {
      return {
        ok: false,
        message: `은화 ${cost.gold} 또는 제련석 ${cost.stones}개가 부족합니다.`,
      };
    }
    playSfx('levelup');
    setSave((prev) => {
      const targetIdx = prev.inventory.findIndex((i) => i.instanceId === instanceId);
      if (targetIdx === -1) return prev;
      const target = prev.inventory[targetIdx];
      const targetTpl = ITEM_TEMPLATES[target.templateId];
      if (!targetTpl || targetTpl.slot === 'TROOP') return prev;
      const latestCost = getItemInscriptionCost(targetTpl.rarity);
      if (prev.gold < latestCost.gold || prev.refinementStones < latestCost.stones) return prev;
      const nextInv = [...prev.inventory];
      nextInv[targetIdx] = { ...target, inscription };
      return {
        ...prev,
        gold: prev.gold - latestCost.gold,
        refinementStones: prev.refinementStones - latestCost.stones,
        inventory: nextInv,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_growth'),
      };
    });
    return {
      ok: true,
      message: `${tpl.name}에 [${ITEM_INSCRIPTION_DEFS[inscription].label}] 명문 각인 완료!`,
    };
  };

  const handleEquipItem = (heroId: string, slot: ItemSlot, instanceId: string | undefined) => {
    if (instanceId) {
      const itemCheck = save.inventory.find((i) => i.instanceId === instanceId);
      if (!itemCheck) return;
      const tplCheck = ITEM_TEMPLATES[itemCheck.templateId];
      if (!tplCheck || tplCheck.slot !== slot) return;
      if (!canHeroUseExclusiveItem(heroId, itemCheck.templateId)) {
        return;
      }
    }
    playSfx('select');
    setSave((prev) => {
      const nextRoster = { ...prev.roster };
      let resolvedItem: InventoryItem | undefined;
      let resolvedTpl: (typeof ITEM_TEMPLATES)[string] | undefined;
      if (instanceId) {
        resolvedItem = prev.inventory.find((i) => i.instanceId === instanceId);
        if (!resolvedItem) return prev;
        resolvedTpl = ITEM_TEMPLATES[resolvedItem.templateId];
        if (!resolvedTpl || resolvedTpl.slot !== slot) return prev;
        if (!canHeroUseExclusiveItem(heroId, resolvedItem.templateId)) {
          return prev;
        }
        // Remove this instanceId from ANY slot of ANY hero to guarantee uniqueness
        for (const [hid, h] of Object.entries(nextRoster)) {
          let removed = false;
          let removedTroop = false;
          const copy = { ...h.equippedItems };
          for (const [eqSlot, eqId] of Object.entries(copy) as [ItemSlot, string | undefined][]) {
            if (eqId === instanceId) {
              delete copy[eqSlot];
              removed = true;
              if (eqSlot === 'TROOP') removedTroop = true;
            }
          }
          if (removed) {
            nextRoster[hid] = sanitizeHeroSkillIsolation(
              {
                ...h,
                equippedItems: copy,
                troopClass: removedTroop ? HERO_TEMPLATES[hid].defaultClass : h.troopClass,
              },
              prev.inventory
            );
          }
        }
      }
      const target = nextRoster[heroId];
      if (!target) return prev;
      const nextEq = { ...target.equippedItems };
      let nextTroopClass = target.troopClass;
      let nextUnlocked = target.unlockedClasses;

      if (instanceId && resolvedTpl) {
        nextEq[slot] = instanceId;
        if (slot === 'TROOP' && resolvedTpl.grantsTroopClass) {
          nextTroopClass = resolvedTpl.grantsTroopClass;
          if (!nextUnlocked.includes(nextTroopClass)) {
            nextUnlocked = [...nextUnlocked, nextTroopClass];
          }
        }
      } else {
        delete nextEq[slot];
        if (slot === 'TROOP') {
          nextTroopClass = HERO_TEMPLATES[heroId].defaultClass;
        }
      }

      nextRoster[heroId] = sanitizeHeroSkillIsolation(
        {
          ...target,
          equippedItems: nextEq,
          troopClass: nextTroopClass,
          unlockedClasses: nextUnlocked,
        },
        prev.inventory
      );
      return { ...prev, roster: nextRoster };
    });
  };

  const handleAutoEquipHeroGear = (heroId: string): string => {
    const hero = save.roster[heroId];
    const heroTpl = HERO_TEMPLATES[heroId];
    if (!hero || !heroTpl) return '장수를 찾을 수 없습니다.';

    const allSlots: ItemSlot[] = [
      'WEAPON',
      'HELMET',
      'ARMOR',
      'GAUNTLET',
      'RING',
      'BOOK',
      'HORSE',
      'SHIP',
      'FLAG',
      'TROOP',
    ];
    const rarityScore: Record<string, number> = {
      MYTHIC: 500,
      LEGENDARY: 300,
      EPIC: 160,
      RARE: 80,
      COMMON: 30,
    };

    const occupiedByOthers = new Set<string>();
    for (const [hid, other] of Object.entries(save.roster)) {
      if (hid === heroId) continue;
      for (const instId of Object.values(other.equippedItems)) {
        if (instId) occupiedByOthers.add(instId);
      }
    }

    const nextEq: HeroInstance['equippedItems'] = {};
    let nextTroopClass = heroTpl.defaultClass;
    let nextUnlocked = [...hero.unlockedClasses];
    let equippedCount = 0;

    for (const slot of allSlots) {
      const candidates = save.inventory.filter((item) => {
        if (occupiedByOthers.has(item.instanceId)) return false;
        const tpl = ITEM_TEMPLATES[item.templateId];
        if (!tpl || tpl.slot !== slot || tpl.masterUiOnly) return false;
        return canHeroUseExclusiveItem(heroId, item.templateId);
      });
      if (candidates.length === 0) continue;

      candidates.sort((a, b) => {
        const ta = ITEM_TEMPLATES[a.templateId];
        const tb = ITEM_TEMPLATES[b.templateId];
        const sa = getItemStatsWithUpgrade(a.templateId, a.upgradeLevel ?? 0);
        const sb = getItemStatsWithUpgrade(b.templateId, b.upgradeLevel ?? 0);
        const sumStats = (s: typeof sa) =>
          (s.atk ?? 0) * 1.4 +
          (s.mag ?? 0) * 1.4 +
          (s.def ?? 0) * 1.2 +
          (s.hp ?? 0) * 0.25 +
          (s.str ?? 0) * 6 +
          (s.int ?? 0) * 6 +
          (s.ldr ?? 0) * 5 +
          (s.agi ?? 0) * 5 +
          (s.crit ?? 0) * 10 +
          (s.move ?? 0) * 20;
        const scoreA = (rarityScore[ta.rarity] ?? 0) + sumStats(sa) + (a.upgradeLevel ?? 0) * 18;
        const scoreB = (rarityScore[tb.rarity] ?? 0) + sumStats(sb) + (b.upgradeLevel ?? 0) * 18;
        return scoreB - scoreA;
      });

      const best = candidates[0];
      nextEq[slot] = best.instanceId;
      equippedCount += 1;
      if (slot === 'TROOP') {
        const tpl = ITEM_TEMPLATES[best.templateId];
        if (tpl?.grantsTroopClass) {
          nextTroopClass = tpl.grantsTroopClass;
          if (!nextUnlocked.includes(nextTroopClass)) {
            nextUnlocked.push(nextTroopClass);
          }
        }
      }
    }

    playSfx('select');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const prevOccupied = new Set<string>();
      for (const [hid, other] of Object.entries(prev.roster)) {
        if (hid === heroId) continue;
        for (const instId of Object.values(other.equippedItems)) {
          if (instId) prevOccupied.add(instId);
        }
      }
      const freshEq: HeroInstance['equippedItems'] = {};
      let freshTroopClass = heroTpl.defaultClass;
      const freshUnlocked = [...h.unlockedClasses];
      const bySlot = new Map<ItemSlot, InventoryItem[]>();
      for (const item of prev.inventory) {
        if (prevOccupied.has(item.instanceId)) continue;
        const tpl = ITEM_TEMPLATES[item.templateId];
        if (!tpl || tpl.masterUiOnly) continue;
        if (!canHeroUseExclusiveItem(heroId, item.templateId)) continue;
        let bucket = bySlot.get(tpl.slot);
        if (!bucket) {
          bucket = [];
          bySlot.set(tpl.slot, bucket);
        }
        bucket.push(item);
      }
      for (const slot of allSlots) {
        const slotCandidates = bySlot.get(slot);
        if (!slotCandidates || slotCandidates.length === 0) continue;
        let best = slotCandidates[0];
        let bestScore = -Infinity;
        for (const cand of slotCandidates) {
          const tc = ITEM_TEMPLATES[cand.templateId];
          const sc = getItemStatsWithUpgrade(cand.templateId, cand.upgradeLevel ?? 0);
          const score =
            (rarityScore[tc.rarity] ?? 0) +
            (sc.atk ?? 0) * 1.4 +
            (sc.mag ?? 0) * 1.4 +
            (sc.def ?? 0) * 1.2 +
            (sc.hp ?? 0) * 0.25 +
            (sc.str ?? 0) * 6 +
            (sc.int ?? 0) * 6 +
            (sc.ldr ?? 0) * 5 +
            (sc.agi ?? 0) * 5 +
            (sc.crit ?? 0) * 10 +
            (sc.move ?? 0) * 20 +
            (cand.upgradeLevel ?? 0) * 18;
          if (score > bestScore) {
            bestScore = score;
            best = cand;
          }
        }
        freshEq[slot] = best.instanceId;
        if (slot === 'TROOP') {
          const bestTpl = ITEM_TEMPLATES[best.templateId];
          if (bestTpl?.grantsTroopClass) {
            freshTroopClass = bestTpl.grantsTroopClass;
            if (!freshUnlocked.includes(freshTroopClass)) {
              freshUnlocked.push(freshTroopClass);
            }
          }
        }
      }
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: sanitizeHeroSkillIsolation(
            {
              ...h,
              equippedItems: freshEq,
              troopClass: freshTroopClass,
              unlockedClasses: freshUnlocked,
            },
            prev.inventory
          ),
        },
      };
    });

    return `${heroTpl.name}의 최적 장비·신기 ${equippedCount}종을 일괄 장착했습니다.`;
  };

  const handleUnequipAllHeroGear = (heroId: string) => {
    const heroTpl = HERO_TEMPLATES[heroId];
    if (!heroTpl) return;
    playSfx('select');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: sanitizeHeroSkillIsolation(
            {
              ...h,
              equippedItems: {},
              troopClass: heroTpl.defaultClass,
            },
            prev.inventory
          ),
        },
      };
    });
  };

  const handleToggleSkill = (heroId: string, skillId: string) => {
    playSfx('select');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const nextHero = toggleHeroGeneralSkillEquip(h, skillId);
      if (nextHero === h) return prev;
      return {
        ...prev,
        roster: { ...prev.roster, [heroId]: nextHero },
      };
    });
  };

  const handleExpandGradeSkillSlot = (heroId: string, tier: SkillGradeTier): string => {
    const h = save.roster[heroId];
    if (!h) return '장수를 찾을 수 없습니다.';
    const preview = expandHeroGradeSkillSlot({
      hero: h,
      tier,
      gradeSlotItems: save.gradeSlotItems,
    });
    if (!preview.ok) return preview.reason ?? '슬롯을 확장할 수 없습니다.';
    playSfx('levelup');
    setSave((prev) => {
      const cur = prev.roster[heroId];
      if (!cur) return prev;
      const latest = expandHeroGradeSkillSlot({
        hero: cur,
        tier,
        gradeSlotItems: prev.gradeSlotItems,
      });
      if (!latest.ok) return prev;
      return {
        ...prev,
        gradeSlotItems: latest.nextGradeSlotItems,
        roster: {
          ...prev.roster,
          [heroId]: latest.nextHero,
        },
      };
    });
    const newSlots = preview.nextHero.gradeSkillSlots?.[tier] ?? 2;
    return `${HERO_TEMPLATES[heroId]?.name ?? heroId} ${SKILL_GRADE_TIER_LABELS[tier]} 슬롯 확장 완료! (${newSlots}슬롯 · ${GRADE_SLOT_ITEM_LABELS[tier]} 1개 소모)`;
  };

  const handleResetHeroGradeSkills = (heroId: string): string => {
    const h = save.roster[heroId];
    if (!h) return '장수를 찾을 수 없습니다.';
    const preview = resetHeroGradeSkills({
      hero: h,
      storedSkillBooks: save.storedSkillBooks ?? {},
    });
    if (!preview.ok) return preview.reason ?? '초기화할 등급 스킬이 없습니다.';
    playSfx('select');
    setSave((prev) => {
      const cur = prev.roster[heroId];
      if (!cur) return prev;
      const latest = resetHeroGradeSkills({
        hero: cur,
        storedSkillBooks: prev.storedSkillBooks ?? {},
      });
      if (!latest.ok) return prev;
      return {
        ...prev,
        storedSkillBooks: latest.nextStoredSkillBooks,
        roster: {
          ...prev.roster,
          [heroId]: latest.nextHero,
        },
      };
    });
    return `${HERO_TEMPLATES[heroId]?.name ?? heroId} 등급 스킬 ${preview.refundedCount}개 초기화 완료! (비서로 창고 반환)`;
  };

  const handleToggleTrainingSkill = (heroId: string, skillId: string) => {
    playSfx('select');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: toggleHeroTrainingSkillEquip(h, skillId),
        },
      };
    });
  };

  const handleUpgradeSkill = (heroId: string, skillId: string) => {
    const sk = SKILLS[skillId];
    if (!hasSkillLevelSystem(sk)) return;
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const lv = h.skillLevels[skillId] ?? 1;
      const maxLv = getSkillMaxLevel(sk);
      const cost = getSkillPromoteCost(lv, sk);
      if (lv >= maxLv || !cost || prev.gold < cost.gold || prev.refinementStones < cost.books) return prev;
      playSfx('levelup');
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        refinementStones: prev.refinementStones - cost.books,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_growth'),
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            skillLevels: { ...h.skillLevels, [skillId]: lv + 1 },
          },
        },
      };
    });
  };

  const handleAwakenTrait = (heroId: string, traitId: string) => {
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h || ((h.promotionTier ?? 0) < 1 && h.level < 4) || h.awakenedTraitUnlocked) return prev;
      playSfx('levelup');
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            activeTraits: [...h.activeTraits, traitId],
            awakenedTraitUnlocked: true,
          },
        },
      };
    });
  };

  const handleTalkOrGiftHero = (heroId: string, kind: 'TALK' | 'GIFT'): string => {
    const h = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    if (!h || !tpl) return '장수를 찾을 수 없습니다.';
    const cap = getHeroAffectionCap(heroId);
    const situAffPct = evaluateThreeExcellencies(save.threeExcellencies, save.roster).civicBonuses
      .affectionGainBonusPct;

    if (kind === 'TALK') {
      if (save.gold < 100) return '은화가 부족합니다. (은화 100 필요)';
      const talkGain = Math.round(18 * (1 + situAffPct / 100));
      playSfx('select');
      setSave((prev) => {
        const target = prev.roster[heroId];
        if (!target) return prev;
      return {
        ...prev,
        gold: prev.gold - 100,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_bond'),
        roster: {
          ...prev.roster,
          [heroId]: {
            ...target,
            affection: Math.min(cap, (target.affection ?? 0) + talkGain),
          },
        },
      };
    });
    return `${tpl.name}와(과) 천하 대세와 군략을 논하며 깊은 신뢰를 쌓았습니다. (친화 +${talkGain} · 최대 ${cap})`;
  }

  if (save.giftWine < 1) return '두강주(선물)가 부족합니다.';
  const giftGain = Math.round(35 * (1 + situAffPct / 100));
  playSfx('heal');
  setSave((prev) => {
    const target = prev.roster[heroId];
    if (!target) return prev;
    return {
      ...prev,
      giftWine: prev.giftWine - 1,
      dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_bond'),
      roster: {
        ...prev.roster,
        [heroId]: {
          ...target,
          affection: Math.min(cap, (target.affection ?? 0) + giftGain),
        },
      },
    };
  });
  return `${tpl.name}에게 귀한 두강주를 올렸습니다! 진심 어린 충의를 다짐합니다. (친화 +${giftGain} · 최대 ${cap})`;
};

  const handleUpgradeInventoryItem = (instanceId: string): { ok: boolean; message: string } => {
    const item = save.inventory.find((i) => i.instanceId === instanceId);
    if (!item) return { ok: false, message: '대상 보물을 찾을 수 없습니다.' };
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (!tpl) return { ok: false, message: '보물 도감 정보를 찾을 수 없습니다.' };
    const curLv = item.upgradeLevel ?? 0;
    const cost = getItemUpgradeCost(tpl.rarity, curLv);
    if (!cost) {
      return { ok: false, message: `${tpl.name}은(는) 이미 최고 제련 단계(+${MAX_ITEM_UPGRADE_LEVEL})입니다.` };
    }
    if (save.gold < cost.gold || save.refinementStones < cost.stones || save.iron < cost.iron) {
      return {
        ok: false,
        message: `제련 재료 부족 (은화 ${cost.gold} · 제련석 ${cost.stones} · 철광 ${cost.iron} 필요)`,
      };
    }
    playSfx('levelup');
    setSave((prev) => {
      const idx = prev.inventory.findIndex((i) => i.instanceId === instanceId);
      if (idx === -1) return prev;
      const target = prev.inventory[idx];
      const targetTpl = ITEM_TEMPLATES[target.templateId];
      if (!targetTpl) return prev;
      const targetCost = getItemUpgradeCost(targetTpl.rarity, target.upgradeLevel ?? 0);
      if (!targetCost) return prev;
      if (prev.gold < targetCost.gold || prev.refinementStones < targetCost.stones || prev.iron < targetCost.iron) {
        return prev;
      }
      const nextInv = [...prev.inventory];
      nextInv[idx] = { ...target, upgradeLevel: Math.min(MAX_ITEM_UPGRADE_LEVEL, (target.upgradeLevel ?? 0) + 1) };
      return {
        ...prev,
        gold: prev.gold - targetCost.gold,
        refinementStones: prev.refinementStones - targetCost.stones,
        iron: prev.iron - targetCost.iron,
        inventory: nextInv,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_growth'),
      };
    });
    return { ok: true, message: `${tpl.name} 제련 +${curLv + 1} 강화 성공!` };
  };

  const handleMythicEnhanceInventoryItem = (instanceId: string): { ok: boolean; success: boolean; message: string } => {
    const item = save.inventory.find((i) => i.instanceId === instanceId);
    if (!item) return { ok: false, success: false, message: '대상 신화 장비를 찾을 수 없습니다.' };
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (!tpl) return { ok: false, success: false, message: '장비 도감 정보를 찾을 수 없습니다.' };
    if (!isMythicSpecialEnhanceEligible(item.templateId)) {
      return {
        ok: false,
        success: false,
        message: '치소 신화 강화는 원거리·지력 신화 무기 및 신화 갑옷·투구·장갑만 가능합니다.',
      };
    }
    const curLv = item.mythicEnhanceLevel ?? 0;
    const cfg = getMythicSpecialEnhanceConfig(item.templateId, curLv);
    if (!cfg) {
      return {
        ok: false,
        success: false,
        message: `${tpl.name}은(는) 이미 치소 신화 극한 강화 최고 단계(+${MAX_MYTHIC_SPECIAL_ENHANCE})입니다.`,
      };
    }
    const curWorkshopMats = save.citadelWorkshopMaterials ?? {};
    const missingWorkshop = (Object.entries(cfg.workshopMaterials) as [CitadelWorkshopMaterialId, number][])
      .filter(([mid, qty]) => (curWorkshopMats[mid] ?? 0) < qty);
    if (
      save.gold < cfg.goldCost ||
      save.refinementStones < cfg.stonesCost ||
      save.iron < cfg.ironCost ||
      missingWorkshop.length > 0
    ) {
      const wsLabel = (Object.entries(cfg.workshopMaterials) as [CitadelWorkshopMaterialId, number][])
        .map(([mid, qty]) => `${CITADEL_WORKSHOP_MATERIALS.find((m) => m.id === mid)?.name ?? mid} ${qty}`)
        .join(' · ');
      return {
        ok: false,
        success: false,
        message: `신화 강화 재료 부족 (은화 ${cfg.goldCost} · 제련석 ${cfg.stonesCost} · 철광 ${cfg.ironCost} · ${wsLabel} 필요)`,
      };
    }

    const rolled = Math.random() * 100 < cfg.successRatePct;
    playSfx(rolled ? 'levelup' : 'select');
    setSave((prev) => {
      const idx = prev.inventory.findIndex((i) => i.instanceId === instanceId);
      if (idx === -1) return prev;
      const target = prev.inventory[idx];
      const targetCfg = getMythicSpecialEnhanceConfig(target.templateId, target.mythicEnhanceLevel ?? 0);
      if (!targetCfg) return prev;
      const prevWs = prev.citadelWorkshopMaterials ?? {};
      const lackWs = (Object.entries(targetCfg.workshopMaterials) as [CitadelWorkshopMaterialId, number][])
        .some(([mid, qty]) => (prevWs[mid] ?? 0) < qty);
      if (
        prev.gold < targetCfg.goldCost ||
        prev.refinementStones < targetCfg.stonesCost ||
        prev.iron < targetCfg.ironCost ||
        lackWs
      ) {
        return prev;
      }
      const nextWs: Partial<Record<CitadelWorkshopMaterialId, number>> = { ...prevWs };
      for (const [mid, qty] of Object.entries(targetCfg.workshopMaterials) as [CitadelWorkshopMaterialId, number][]) {
        nextWs[mid] = Math.max(0, (nextWs[mid] ?? 0) - qty);
      }
      const nextInv = [...prev.inventory];
      nextInv[idx] = rolled
        ? {
            ...target,
            mythicEnhanceLevel: Math.min(MAX_MYTHIC_SPECIAL_ENHANCE, (target.mythicEnhanceLevel ?? 0) + 1),
          }
        : {
            ...target,
            mythicEnhanceFails: (target.mythicEnhanceFails ?? 0) + 1,
          };
      return {
        ...prev,
        gold: prev.gold - targetCfg.goldCost,
        refinementStones: prev.refinementStones - targetCfg.stonesCost,
        iron: prev.iron - targetCfg.ironCost,
        citadelWorkshopMaterials: nextWs,
        inventory: nextInv,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_growth'),
      };
    });

    if (rolled) {
      return {
        ok: true,
        success: true,
        message: `[성공!] ${tpl.name} 치소 신화 극한 강화 +${curLv + 1} 달성! (확률 ${cfg.successRatePct}%)`,
      };
    }
    return {
      ok: true,
      success: false,
      message: `[강화 실패] ${tpl.name} 신화 강화에 실패했으나 파괴·하락 없이 +${curLv} 단계가 보존되었습니다. (성공확률 ${cfg.successRatePct}%)`,
    };
  };

  const handleSalvageInventoryItem = (instanceId: string): { ok: boolean; message: string } => {
    const item = save.inventory.find((i) => i.instanceId === instanceId);
    if (!item) return { ok: false, message: '분해할 보물을 찾을 수 없습니다.' };
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (!tpl) return { ok: false, message: '보물 정보를 찾을 수 없습니다.' };
    if (isProtectedNonSalvageableItem(tpl.id)) {
      return { ok: false, message: '병종 영장·신화 보물 및 고유 성유물·연혼 가락지는 분해할 수 없습니다.' };
    }
    const equippedOwner = Object.values(save.roster).find((h) =>
      Object.values(h.equippedItems).includes(instanceId)
    );
    if (equippedOwner) {
      return { ok: false, message: `${HERO_TEMPLATES[equippedOwner.id]?.name ?? equippedOwner.id}이(가) 장착 중인 장비입니다.` };
    }
    const yieldRes = getItemSalvageYield(tpl.rarity, item.upgradeLevel ?? 0);
    playSfx('select');
    setSave((prev) => {
      const target = prev.inventory.find((i) => i.instanceId === instanceId);
      if (!target) return prev;
      const targetTpl = ITEM_TEMPLATES[target.templateId];
      if (!targetTpl || isProtectedNonSalvageableItem(targetTpl.id)) return prev;
      const busy = Object.values(prev.roster).some((h) =>
        Object.values(h.equippedItems).includes(instanceId)
      );
      if (busy) return prev;
      const y = getItemSalvageYield(targetTpl.rarity, target.upgradeLevel ?? 0);
      return {
        ...prev,
        gold: prev.gold + y.gold,
        refinementStones: prev.refinementStones + y.stones,
        iron: prev.iron + y.iron,
        inventory: prev.inventory.filter((i) => i.instanceId !== instanceId),
      };
    });
    return {
      ok: true,
      message: `${tpl.name} 분해 완료! 은화 +${yieldRes.gold} · 제련석 +${yieldRes.stones} · 철광 +${yieldRes.iron}`,
    };
  };

  const handleSalvageBulkNormalRare = (): { ok: boolean; count: number; message: string } => {
    const equippedSet = new Set<string>();
    for (const h of Object.values(save.roster)) {
      for (const instId of Object.values(h.equippedItems)) {
        if (instId) equippedSet.add(instId);
      }
    }
    const targets = save.inventory.filter((it) => {
      if (equippedSet.has(it.instanceId)) return false;
      if ((it.upgradeLevel ?? 0) !== 0) return false;
      const tpl = ITEM_TEMPLATES[it.templateId];
      if (!tpl) return false;
      if (isProtectedNonSalvageableItem(tpl.id) || tpl.slot === 'FLAG') return false;
      return tpl.rarity === 'COMMON' || tpl.rarity === 'RARE';
    });
    if (targets.length === 0) {
      return { ok: false, count: 0, message: '미장착 일반·희귀(+0) 보물이 없습니다.' };
    }
    let addGold = 0;
    let addStones = 0;
    let addIron = 0;
    for (const t of targets) {
      const tpl = ITEM_TEMPLATES[t.templateId];
      if (!tpl) continue;
      const y = getItemSalvageYield(tpl.rarity, 0);
      addGold += y.gold;
      addStones += y.stones;
      addIron += y.iron;
    }
    const removeIds = new Set(targets.map((t) => t.instanceId));
    playSfx('select');
    setSave((prev) => {
      const prevEquipped = new Set<string>();
      for (const h of Object.values(prev.roster)) {
        for (const instId of Object.values(h.equippedItems)) {
          if (instId) prevEquipped.add(instId);
        }
      }
      let g = 0;
      let s = 0;
      let ir = 0;
      const nextInv: InventoryItem[] = [];
      for (const it of prev.inventory) {
        const tpl = ITEM_TEMPLATES[it.templateId];
        const canRemove =
          removeIds.has(it.instanceId) &&
          !prevEquipped.has(it.instanceId) &&
          (it.upgradeLevel ?? 0) === 0 &&
          tpl &&
          !isProtectedNonSalvageableItem(tpl.id) &&
          tpl.slot !== 'FLAG' &&
          (tpl.rarity === 'COMMON' || tpl.rarity === 'RARE');
        if (canRemove && tpl) {
          const y = getItemSalvageYield(tpl.rarity, 0);
          g += y.gold;
          s += y.stones;
          ir += y.iron;
        } else {
          nextInv.push(it);
        }
      }
      return {
        ...prev,
        gold: prev.gold + g,
        refinementStones: prev.refinementStones + s,
        iron: prev.iron + ir,
        inventory: nextInv,
      };
    });
    return {
      ok: true,
      count: targets.length,
      message: `일반·희귀 ${targets.length}점 일괄 분해! 은화 +${addGold} · 제련석 +${addStones} · 철광 +${addIron}`,
    };
  };

  const handleSaveFormationPreset = (slotIdx: 0 | 1 | 2): string => {
    const formName = FORMATIONS[save.formationId]?.name.split(' ')[0] ?? save.formationId;
    const presetName = `제${slotIdx + 1}진 · ${formName}`;
    playSfx('select');
    setSave((prev) => {
      const heroFormations: Record<string, FormationId> = {};
      for (const [hid, h] of Object.entries(prev.roster)) {
        if (h.formationId) {
          heroFormations[hid] = h.formationId;
        }
      }
      return {
        ...prev,
        formationPresets: {
          ...(prev.formationPresets ?? {}),
          [slotIdx]: {
            name: presetName,
            formationId: prev.formationId,
            slots: prev.formationSlots.map((s) => ({ ...s })),
            heroFormations,
          },
        },
      };
    });
    return `${presetName} 진형 프리셋 저장 완료 (${save.formationSlots.length}인)`;
  };

  const handleLoadFormationPreset = (slotIdx: 0 | 1 | 2): string => {
    const preset = save.formationPresets?.[slotIdx];
    if (!preset) return `제${slotIdx + 1}진 프리셋이 비어 있습니다.`;
    const validSlots = preset.slots.filter((s) => Boolean(save.roster[s.heroId])).slice(0, MAX_DEPLOY_UNITS);
    if (validSlots.length === 0) return '프리셋에 유효한 출정 장수가 없습니다.';
    playSfx('levelup');
    setSave((prev) => {
      const p = prev.formationPresets?.[slotIdx];
      if (!p) return prev;
      const filteredSlots = p.slots.filter((s) => Boolean(prev.roster[s.heroId])).slice(0, MAX_DEPLOY_UNITS);
      if (filteredSlots.length === 0) return prev;
      const nextRoster: Record<string, HeroInstance> = { ...prev.roster };
      for (const [hid, h] of Object.entries(nextRoster)) {
        const savedHeroForm = p.heroFormations?.[hid];
        if (savedHeroForm && savedHeroForm in FORMATIONS) {
          nextRoster[hid] = { ...h, formationId: savedHeroForm };
        }
      }
      return {
        ...prev,
        formationId: p.formationId in FORMATIONS ? p.formationId : prev.formationId,
        formationSlots: filteredSlots.map((s) => ({ ...s })),
        deployedIds: filteredSlots.map((s) => s.heroId),
        roster: nextRoster,
      };
    });
    return `${preset.name} 진형 적용 완료 (${validSlots.length}인 출정)`;
  };

  const handleAssignCitadelDispatch = (missionId: CitadelDispatchMissionId, heroId: string): string => {
    const hero = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    const def = CITADEL_DISPATCH_DEFS.find((d) => d.id === missionId);
    if (!hero || !tpl || !def) return '파견 대상 장수 또는 임무를 찾을 수 없습니다.';
    const current = save.citadelDispatches ?? [];
    if (current.length >= 2) return '일일 군현 파견은 최대 2명까지 동시 진행할 수 있습니다.';
    if (current.some((d) => d.heroId === heroId)) return `${tpl.name} 장수는 이미 다른 파견 임무 중입니다.`;
    playSfx('select');
    setSave((prev) => {
      const prevDispatches = prev.citadelDispatches ?? [];
      if (prevDispatches.length >= 2 || prevDispatches.some((d) => d.heroId === heroId)) return prev;
      if (!prev.roster[heroId]) return prev;
      return {
        ...prev,
        citadelDispatches: [
          ...prevDispatches,
          { missionId, heroId, assignedDay: prev.day },
        ],
      };
    });
    return `${tpl.name} 장수를 [${def.name}] 임무에 파견했습니다. (다음 날 결산 시 회군)`;
  };

  const handleCancelCitadelDispatch = (heroId: string): string => {
    const tpl = HERO_TEMPLATES[heroId];
    const exists = (save.citadelDispatches ?? []).some((d) => d.heroId === heroId);
    if (!exists) return '파견 중인 임무를 찾을 수 없습니다.';
    playSfx('select');
    setSave((prev) => ({
      ...prev,
      citadelDispatches: (prev.citadelDispatches ?? []).filter((d) => d.heroId !== heroId),
    }));
    return `${tpl?.name ?? heroId} 장수의 파견 임무를 철회했습니다.`;
  };

  const handleBuyHonorBundle = (bundleId: string): { ok: boolean; message: string } => {
    const catalog: Record<
      string,
      { cost: number; label: string; apply: (prev: GameSaveState) => GameSaveState }
    > = {
      honor_seals: {
        cost: 120,
        label: '공훈 승급 인장 팩 (승급 인장 ×3)',
        apply: (prev) => ({ ...prev, promotionSeals: prev.promotionSeals + 3 }),
      },
      honor_master: {
        cost: 150,
        label: '명장 비결 서고함 (명장비결 +120)',
        apply: (prev) => ({ ...prev, masterBooks: (prev.masterBooks ?? 0) + 120 }),
      },
      honor_manuals: {
        cost: 110,
        label: '병법 교본 보급함 (병종 교본 ×2)',
        apply: (prev) => ({ ...prev, classManuals: prev.classManuals + 2 }),
      },
      honor_wine: {
        cost: 100,
        label: '궁중 두강주 하사품 (두강주 ×2)',
        apply: (prev) => ({ ...prev, giftWine: prev.giftWine + 2 }),
      },
      honor_stones: {
        cost: 140,
        label: '공방 제련 철강 팩 (제련석 ×12 · 철광 +45)',
        apply: (prev) => ({
          ...prev,
          refinementStones: prev.refinementStones + 12,
          iron: prev.iron + 45,
        }),
      },
      honor_high_books: {
        cost: 180,
        label: '상급 병서 고전함 (상급 병서 ×2)',
        apply: (prev) => {
          const prevBooks = prev.droppedMilitaryBooks ?? { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 };
          return {
            ...prev,
            droppedMilitaryBooks: { ...prevBooks, HIGH: (prevBooks.HIGH ?? 0) + 2 },
          };
        },
      },
    };
    const item = catalog[bundleId];
    if (!item) return { ok: false, message: '유효하지 않은 공훈 상품입니다.' };
    if (save.fame < item.cost) {
      return { ok: false, message: `위명이 부족합니다. (필요: ${item.cost}, 보유: ${save.fame})` };
    }
    playSfx('levelup');
    setSave((prev) => {
      if (prev.fame < item.cost) return prev;
      return item.apply({ ...prev, fame: prev.fame - item.cost });
    });
    return { ok: true, message: `${item.label} 교환 완료!` };
  };

  const handleClaimAffectionReward = (heroId: string, milestone: 30 | 60 | 90): string => {
    const hero = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    if (!hero || !tpl) return '장수를 찾을 수 없습니다.';
    if ((hero.affection ?? 0) < milestone) {
      return `${tpl.name} 친화도가 ${milestone} 미만입니다.`;
    }
    const key = `${heroId}::${milestone}`;
    if ((save.claimedAffectionRewardKeys ?? []).includes(key)) {
      return `${tpl.name} 친화 ${milestone} 답례는 이미 수령했습니다.`;
    }
    playSfx('levelup');
    setSave((prev) => {
      const target = prev.roster[heroId];
      if (!target || (target.affection ?? 0) < milestone) return prev;
      const keys = prev.claimedAffectionRewardKeys ?? [];
      if (keys.includes(key)) return prev;
      const prevBooks = prev.droppedMilitaryBooks ?? { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 };
      if (milestone === 30) {
        return {
          ...prev,
          gold: prev.gold + 150,
          refinementStones: prev.refinementStones + 3,
          claimedAffectionRewardKeys: [...keys, key],
        };
      }
      if (milestone === 60) {
        return {
          ...prev,
          gold: prev.gold + 300,
          promotionSeals: prev.promotionSeals + 1,
          droppedMilitaryBooks: { ...prevBooks, LOW: (prevBooks.LOW ?? 0) + 2 },
          claimedAffectionRewardKeys: [...keys, key],
        };
      }
      const activeCls = getHeroActiveTroopClass(target, prev.inventory);
      const { nextHero } = applyBookExpGain(target, 2000, activeCls);
      return {
        ...prev,
        gold: prev.gold + 500,
        giftWine: prev.giftWine + 1,
        droppedMilitaryBooks: { ...prevBooks, HIGH: (prevBooks.HIGH ?? 0) + 1 },
        roster: { ...prev.roster, [heroId]: nextHero },
        claimedAffectionRewardKeys: [...keys, key],
      };
    });
    if (milestone === 30) return `${tpl.name} 친화 30 답례 서신 수령! (은화 +150 · 제련석 +3)`;
    if (milestone === 60) return `${tpl.name} 친화 60 답례 서신 수령! (은화 +300 · 하급병서 +2 · 승급 인장 +1)`;
    return `${tpl.name} 친화 90 충의 답례 수령! (은화 +500 · 상급병서 +1 · 두강주 +1 · 병서EXP +2,000)`;
  };

  const applyExpeditionSupplyToSave = (prev: GameSaveState, m: MissionDef): GameSaveState => {
    const supply = computeExpeditionSupplyCost(m, prev);
    const prevShortage = prev.financeShortageState ?? {
      stipendShortageDays: 0,
      supplyShortageDays: 0,
    };
    const nextShortage = supply.isFreeStarterSupply
      ? {
          ...prevShortage,
          lastEmergencySupplyDay: prev.day,
          emergencySupplyCountToday:
            prevShortage.lastEmergencySupplyDay === prev.day
              ? (prevShortage.emergencySupplyCountToday ?? 0) + 1
              : 1,
        }
      : prevShortage;
    const nextMilitary =
      supply.repeatEmptyFoodPenalty && prev.nationalMilitary
        ? {
            ...prev.nationalMilitary,
            morale: Math.max(20, prev.nationalMilitary.morale - 3),
          }
        : prev.nationalMilitary;
    return {
      ...prev,
      food: Math.max(0, (prev.food ?? 0) - supply.foodCost),
      financeShortageState: nextShortage,
      nationalMilitary: nextMilitary,
      financeLedger:
        supply.foodCost > 0 || supply.isFreeStarterSupply || supply.repeatEmptyFoodPenalty
          ? appendFinanceLedgerEntry(prev.financeLedger, {
              day: prev.day,
              category: 'EXPEDITION_SUPPLY',
              label: `${m.title} 출정 보급`,
              foodDelta: supply.foodCost > 0 ? -supply.foodCost : undefined,
              detail: supply.reason,
            })
          : prev.financeLedger,
    };
  };

  const handleJointTraining = (heroA: string, heroB: string): string => {
    if (heroA === heroB || !save.roster[heroA] || !save.roster[heroB]) {
      return '서로 다른 두 명의 아군 장수를 선택해 주세요.';
    }
    if ((save.lastJointTrainingDay ?? 0) >= save.day) {
      return '오늘의 합동 특훈은 이미 실시했습니다. (일일 1회)';
    }
    const jtCost = getJointTrainingFinanceCost(
      save.roster[heroA]?.level ?? 1,
      save.roster[heroB]?.level ?? 1,
      save
    );
    const munitionsCost = jtCost.munitions;
    const afford = canAffordFinanceCost(save, { gold: jtCost.gold, munitions: munitionsCost });
    if (!afford.ok) {
      return `합동 특훈 자원 부족 — ${afford.message}`;
    }
    playSfx('combo');
    setSave((prev) => {
      if ((prev.lastJointTrainingDay ?? 0) >= prev.day) return prev;
      const hA = prev.roster[heroA];
      const hB = prev.roster[heroB];
      if (!hA || !hB) return prev;
      const pJt = getJointTrainingFinanceCost(hA.level ?? 1, hB.level ?? 1, prev);
      const pMun = pJt.munitions;
      if (!canAffordFinanceCost(prev, { gold: pJt.gold, munitions: pMun }).ok) return prev;
      const res = getHeroTroopResources(prev);
      const trainedA = applyBookExpGain(hA, 1500, getHeroActiveTroopClass(hA, prev.inventory)).nextHero;
      const trainedB = applyBookExpGain(hB, 1500, getHeroActiveTroopClass(hB, prev.inventory)).nextHero;
      const nextA: HeroInstance = {
        ...trainedA,
        affection: Math.min(getHeroAffectionCap(heroA), (trainedA.affection ?? 0) + 8),
      };
      const nextB: HeroInstance = {
        ...trainedB,
        affection: Math.min(getHeroAffectionCap(heroB), (trainedB.affection ?? 0) + 8),
      };
      const pairKey = makePairKey(heroA, heroB);
      const existingBond = prev.bonds[pairKey] ?? {
        pairKey,
        heroes: [heroA, heroB] as [string, string],
        affinity: 0,
        level: 0 as const,
        category: 'COMRADE' as const,
        title: '전우 결속',
        bonusLabel: '합동 수련',
      };
      const nextAff = Math.min(300, existingBond.affinity + 20);
      const nextLv = (nextAff >= 220 ? 3 : nextAff >= 120 ? 2 : nextAff >= 60 ? 1 : 0) as 0 | 1 | 2 | 3;
      return {
        ...prev,
        gold: Math.max(0, res.gold - 100),
        munitions: Math.max(0, res.munitions - pMun),
        lastJointTrainingDay: prev.day,
        financeLedger: appendFinanceLedgerEntry(prev.financeLedger, {
          day: prev.day,
          category: 'TRAINING',
          label: `합동 특훈 (${HERO_TEMPLATES[heroA]?.name ?? heroA}·${HERO_TEMPLATES[heroB]?.name ?? heroB})`,
          goldDelta: -100,
          munitionsDelta: pMun > 0 ? -pMun : undefined,
        }),
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_bond'),
        roster: { ...prev.roster, [heroA]: nextA, [heroB]: nextB },
        bonds: {
          ...prev.bonds,
          [pairKey]: { ...existingBond, affinity: nextAff, level: nextLv },
        },
      };
    });
    return `${HERO_TEMPLATES[heroA]?.name ?? heroA} · ${HERO_TEMPLATES[heroB]?.name ?? heroB} 합동 특훈 완료! (은전 -100 · 군수품 -${munitionsCost} · 양측 병서EXP +1,500 · 친화 +8 · 인연 +20)`;
  };

  const handleLaunchTrainingBattle = (
    battlefieldId: TrainingBattlefieldId,
    overrideDifficulty?: MissionDifficulty
  ) => {
    const def = TRAINING_BATTLEFIELDS.find((b) => b.id === battlefieldId);
    if (!def) return;
    const partyLevels = save.formationSlots
      .map((s) => save.roster[s.heroId]?.level ?? 1);
    const avgLv =
      partyLevels.length > 0
        ? partyLevels.reduce((sum, v) => sum + v, 0) / partyLevels.length
        : 5;
    const mission = randomizeMissionTerrainOnEntry(
      buildTrainingBattlefieldMission(def.id, avgLv, overrideDifficulty)
    );
    setSave((prev) => applyExpeditionSupplyToSave(prev, mission));
    playSfx('skill');
    setActiveBattle(mission);
  };

  const handleBuyTrainingSupply = (
    supplyId: TrainingSupplyId
  ): { ok: boolean; message: string } => {
    const def = TRAINING_SUPPLIES[supplyId];
    if (!def) return { ok: false, message: '유효하지 않은 연무 보급품입니다.' };
    if (save.gold < def.goldCost || (save.trainingTokens ?? 0) < def.tokenCost) {
      return {
        ok: false,
        message: `은화 ${def.goldCost}${def.tokenCost > 0 ? ` 및 연무 증표 ${def.tokenCost}` : ''}가 필요합니다.`,
      };
    }
    playSfx('select');
    setSave((prev) => {
      if (prev.gold < def.goldCost || (prev.trainingTokens ?? 0) < def.tokenCost) return prev;
      const curOwned = prev.trainingSupplies?.[supplyId] ?? 0;
      return {
        ...prev,
        gold: prev.gold - def.goldCost,
        trainingTokens: (prev.trainingTokens ?? 0) - def.tokenCost,
        trainingSupplies: {
          ...(prev.trainingSupplies ?? {}),
          [supplyId]: curOwned + 1,
        },
        activeTrainingSupplyId: prev.activeTrainingSupplyId ?? supplyId,
      };
    });
    return { ok: true, message: `[${def.name}] 1개 보급 완료! 다음 출정/연무전 투입 대기 가능합니다.` };
  };

  const handleSelectTrainingSupply = (supplyId: TrainingSupplyId | null) => {
    playSfx('select');
    setSave((prev) => {
      if (supplyId && (prev.trainingSupplies?.[supplyId] ?? 0) <= 0) return prev;
      return {
        ...prev,
        activeTrainingSupplyId: supplyId,
      };
    });
  };

  const handleUpgradeRpgTrait = (traitId: RpgTraitId): { ok: boolean; message: string } => {
    const def = RPG_TRAIT_DEFS.find((t) => t.id === traitId);
    if (!def) return { ok: false, message: '알 수 없는 특성입니다.' };
    const curLv = save.rpgTraitLevels?.[traitId] ?? 0;
    const cost = getRpgTraitUpgradeCost(traitId, curLv);
    if (cost === null) {
      return { ok: false, message: `[${def.name}] 특성은 이미 최고 단계(Lv.${def.maxLevel})입니다.` };
    }
    if ((save.trainingTokens ?? 0) < cost) {
      return {
        ok: false,
        message: `연무 증표 ${cost}개가 필요합니다. (연무장 전장에서만 획득 가능)`,
      };
    }
    playSfx('levelup');
    setSave((prev) => {
      const lvNow = prev.rpgTraitLevels?.[traitId] ?? 0;
      const req = getRpgTraitUpgradeCost(traitId, lvNow);
      if (req === null || (prev.trainingTokens ?? 0) < req) return prev;
      const curDrills = normalizeDailyTrainingDrills(prev.dailyTrainingDrills);
      return {
        ...prev,
        trainingTokens: (prev.trainingTokens ?? 0) - req,
        rpgTraitLevels: {
          ...(prev.rpgTraitLevels ?? {}),
          [traitId]: lvNow + 1,
        },
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_growth'),
        dailyTrainingDrills: {
          ...curDrills,
          upgradesDone: curDrills.upgradesDone + 1,
        },
      };
    });
    return {
      ok: true,
      message: `[${def.name}] Lv.${curLv + 1} 강화 완료! (+${def.perLevelBonus}${def.unitSuffix} 영구 적용)`,
    };
  };

  const handleBuyHeroStatShopItem = (
    key: HeroStatShopKey
  ): { ok: boolean; message: string } => {
    const def = HERO_STAT_SHOP_ITEMS.find((i) => i.key === key);
    if (!def) return { ok: false, message: '유효하지 않은 상점 품목입니다.' };
    const curLv = save.heroStatShopLevels?.[key] ?? 0;
    const cost = getHeroStatShopCost(key, curLv);
    if (!cost) return { ok: false, message: `[${def.name}] 최대 단계에 도달했습니다.` };
    const finCost = getHeroStatShopFinanceCost(cost.gold, cost.fame, curLv, save);
    const fundCost = finCost.militaryFund;
    if (save.fame < finCost.fame) {
      return {
        ok: false,
        message: `은전 ${finCost.gold} · 군자금 ${fundCost} · 위명 ${finCost.fame}이 필요합니다.`,
      };
    }
    const afford = canAffordFinanceCost(save, { gold: finCost.gold, militaryFund: fundCost });
    if (!afford.ok) {
      return { ok: false, message: afford.message };
    }
    playSfx('levelup');
    setSave((prev) => {
      const lvNow = prev.heroStatShopLevels?.[key] ?? 0;
      const req = getHeroStatShopCost(key, lvNow);
      if (!req) return prev;
      const pFin = getHeroStatShopFinanceCost(req.gold, req.fame, lvNow, prev);
      if (prev.fame < pFin.fame) return prev;
      const pFund = pFin.militaryFund;
      if (!canAffordFinanceCost(prev, { gold: pFin.gold, militaryFund: pFund }).ok) return prev;
      const res = getHeroTroopResources(prev);
      const curDrills = normalizeDailyTrainingDrills(prev.dailyTrainingDrills);
      return {
        ...prev,
        gold: Math.max(0, res.gold - pFin.gold),
        militaryFund: Math.max(0, res.militaryFund - pFund),
        fame: prev.fame - req.fame,
        financeLedger: appendFinanceLedgerEntry(prev.financeLedger, {
          day: prev.day,
          category: 'TRAINING',
          label: `연무장 훈련 강화 (${def.name} Lv.${lvNow + 1})`,
          goldDelta: req.gold > 0 ? -req.gold : undefined,
          militaryFundDelta: -pFund,
        }),
        heroStatShopLevels: {
          ...(prev.heroStatShopLevels ?? {}),
          [key]: lvNow + 1,
        },
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_growth'),
        dailyTrainingDrills: {
          ...curDrills,
          upgradesDone: curDrills.upgradesDone + 1,
        },
      };
    });
    return {
      ok: true,
      message: `[${def.name}] Lv.${curLv + 1} 구매 완료! (${def.perLevelLabel} 영구 적용)`,
    };
  };

  const handleBuyTrainingMarketBox = (
    boxId: TrainingMarketBoxId,
    targetHeroId?: string
  ): TrainingMarketPurchaseOutcome => {
    const targetHero = targetHeroId ? save.roster[targetHeroId] : undefined;
    const outcome = resolveTrainingMarketBoxRoll({
      boxId,
      trainingTokens: save.trainingTokens ?? 0,
      targetHero,
    });
    if (!outcome.ok) return outcome;

    playSfx(
      outcome.grantedSkillGrade === 'LEGEND' ||
        outcome.grantedSkillGrade === 'S' ||
        Boolean(outcome.conscriptHeroId)
        ? 'combo'
        : 'levelup'
    );

    setSave((prev) => {
      if ((prev.trainingTokens ?? 0) < outcome.costTokens) return prev;
      const curInv = normalizeTrainingNurtureInventory(prev.trainingNurtureInventory);
      const nextAttrBooks = { ...curInv.attrBooks };
      const nextFormationScrolls = { ...curInv.formationScrolls };
      const nextStoredSkillBooks = { ...(prev.storedTrainingSkillBooks ?? {}) };
      let nextRoster = prev.roster;
      let nextFame = prev.fame;

      if (outcome.grantedAttrBookId) {
        nextAttrBooks[outcome.grantedAttrBookId] =
          (nextAttrBooks[outcome.grantedAttrBookId] ?? 0) + 1;
      }
      if (outcome.grantedFormationId) {
        nextFormationScrolls[outcome.grantedFormationId] =
          (nextFormationScrolls[outcome.grantedFormationId] ?? 0) + 1;
      }
      if (outcome.grantedSkillId && outcome.grantedSkillGrade) {
        const key = makeSkillBookKey(outcome.grantedSkillId, outcome.grantedSkillGrade);
        nextStoredSkillBooks[key] = (nextStoredSkillBooks[key] ?? 0) + 1;
      }
      if (outcome.grantedFame) {
        nextFame += outcome.grantedFame;
      }
      if (outcome.conscriptHeroId && outcome.conscriptNewCount) {
        const prevHero = prev.roster[outcome.conscriptHeroId];
        if (!prevHero) return prev;
        const curBoost = Math.max(0, Math.floor(prevHero.trainingTroopBoostCount ?? 0));
        if (curBoost >= 6) return prev;
        nextRoster = {
          ...prev.roster,
          [prevHero.id]: {
            ...prevHero,
            trainingTroopBoostCount: curBoost + 1,
          },
        };
      }

      const curDrills = normalizeDailyTrainingDrills(prev.dailyTrainingDrills);
      return {
        ...prev,
        trainingTokens: (prev.trainingTokens ?? 0) - outcome.costTokens,
        fame: nextFame,
        roster: nextRoster,
        trainingNurtureInventory: {
          formationScrolls: nextFormationScrolls,
          attrBooks: nextAttrBooks,
        },
        storedTrainingSkillBooks: nextStoredSkillBooks,
        dailyTrainingDrills: {
          ...curDrills,
          upgradesDone: curDrills.upgradesDone + 1,
        },
      };
    });

    return outcome;
  };

  const handleExchangeTrainingMarketCurrency = (
    exchangeId: TrainingMarketExchangeId
  ): { ok: boolean; message: string } => {
    const def = TRAINING_MARKET_EXCHANGES.find((e) => e.id === exchangeId);
    if (!def) return { ok: false, message: '유효하지 않은 교환 항목입니다.' };
    if (def.goldCost && save.gold < def.goldCost) {
      return { ok: false, message: `은화 ${def.goldCost.toLocaleString()}이 필요합니다.` };
    }
    if (def.fameCost && save.fame < def.fameCost) {
      return { ok: false, message: `위명 ${def.fameCost.toLocaleString()}이 필요합니다.` };
    }
    if (def.tokenCost && (save.trainingTokens ?? 0) < def.tokenCost) {
      return { ok: false, message: `연무 증표 ${def.tokenCost}개가 필요합니다.` };
    }

    playSfx('select');
    setSave((prev) => {
      if (def.goldCost && prev.gold < def.goldCost) return prev;
      if (def.fameCost && prev.fame < def.fameCost) return prev;
      if (def.tokenCost && (prev.trainingTokens ?? 0) < def.tokenCost) return prev;
      return {
        ...prev,
        gold: prev.gold - (def.goldCost ?? 0),
        fame: prev.fame - (def.fameCost ?? 0),
        trainingTokens:
          (prev.trainingTokens ?? 0) - (def.tokenCost ?? 0) + (def.tokenGain ?? 0),
        formationFragments: (prev.formationFragments ?? 0) + (def.fragmentGain ?? 0),
      };
    });
    return { ok: true, message: `[${def.title}] 완료! (${def.getLabel})` };
  };

  const handleUnlockFormation = (fid: FormationId): { ok: boolean; message: string } => {
    const fDef = FORMATIONS[fid];
    if (!fDef) return { ok: false, message: '알 수 없는 진형입니다.' };
    if (CITADEL_SPECIAL_FORMATIONS.includes(fid)) {
      return {
        ok: false,
        message: `[${fDef.name}]은(는) 치소 특수 진형입니다. 치소 > 특수 진형 전당에서 조건 달성 후 해금하세요.`,
      };
    }
    const curUnlocked = save.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS;
    if (curUnlocked.includes(fid)) {
      return { ok: false, message: `[${fDef.name}]은(는) 이미 해금되었습니다.` };
    }
    const goldCost = fDef.unlockCostGold ?? 2400;
    const tokenCost = fDef.unlockCostTokens ?? 120;
    if (save.gold < goldCost || (save.trainingTokens ?? 0) < tokenCost) {
      return {
        ok: false,
        message: `은화 ${goldCost} 및 연무 증표 ${tokenCost}개가 필요합니다.`,
      };
    }
    playSfx('combo');
    setSave((prev) => {
      const list = prev.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS;
      if (list.includes(fid) || prev.gold < goldCost || (prev.trainingTokens ?? 0) < tokenCost) {
        return prev;
      }
      return {
        ...prev,
        gold: prev.gold - goldCost,
        trainingTokens: (prev.trainingTokens ?? 0) - tokenCost,
        unlockedFormations: [...list, fid],
        formationLevels: {
          ...prev.formationLevels,
          [fid]: Math.max(1, prev.formationLevels?.[fid] ?? 1),
        },
      };
    });
    return { ok: true, message: `신규 진형 [${fDef.name}] 해금 완료! 장수 육성에서 선택할 수 있습니다.` };
  };

  const handleCraftFormationWithFragments = (
    fid: FormationId
  ): { ok: boolean; message: string } => {
    const res = craftFormationWithFragments({
      formationId: fid,
      unlockedFormations: save.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS,
      formationFragments: save.formationFragments ?? 0,
    });
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('levelup');
    setSave((prev) => ({
      ...prev,
      unlockedFormations: res.nextUnlockedFormations,
      formationFragments: res.nextFormationFragments,
      formationLevels: {
        ...prev.formationLevels,
        [fid]: Math.max(1, prev.formationLevels?.[fid] ?? 1),
      },
    }));
    return { ok: true, message: res.message };
  };

  const handleUnlockCitadelSpecialFormation = (
    fid: FormationId
  ): { ok: boolean; message: string } => {
    const res = unlockCitadelSpecialFormation({
      formationId: fid,
      unlockedFormations: save.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS,
      buildings: save.buildings,
      conqueredProvinceIds: save.conqueredProvinceIds,
      strategyTechLevels: save.strategyTechLevels,
      gold: save.gold,
      formationFragments: save.formationFragments ?? 0,
      iron: save.iron,
      stone: save.stone,
      citadelWorkshopMaterials: save.citadelWorkshopMaterials ?? {},
      itemEconomy: save.itemEconomy,
      day: save.day,
    });
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('combo');
    setSave((prev) => ({
      ...prev,
      unlockedFormations: res.nextUnlockedFormations,
      formationLevels: {
        ...prev.formationLevels,
        [fid]: Math.max(1, prev.formationLevels?.[fid] ?? 1),
      },
      gold: res.nextGold,
      formationFragments: res.nextFormationFragments,
      iron: res.nextIron,
      stone: res.nextStone,
      citadelWorkshopMaterials: res.nextCitadelWorkshopMaterials,
      ...(res.nextItemEconomy ? { itemEconomy: res.nextItemEconomy } : {}),
    }));
    return { ok: true, message: res.message };
  };

  const handleSetFormationGradeTier = (
    fid: FormationId,
    targetGrade: FormationGradeTier
  ): { ok: boolean; message: string } => {
    const res = unlockOrToggleFormationGrade({
      formationId: fid,
      targetGrade,
      gold: save.gold,
      formationFragments: save.formationFragments ?? 0,
      geukUnlockedFormations: save.geukUnlockedFormations ?? [],
      formationGrades: save.formationGrades ?? {},
    });
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('levelup');
    setSave((prev) => ({
      ...prev,
      gold: res.nextGold,
      formationFragments: res.nextFormationFragments,
      geukUnlockedFormations: res.nextGeukUnlockedFormations,
      formationGrades: res.nextFormationGrades,
    }));
    return { ok: true, message: res.message };
  };

  const handleConvertFormationWeaponGeuksal = (
    weaponId: FormationWeaponId | 'ALL'
  ): { ok: boolean; message: string } => {
    const res = convertFormationWeaponToGeuksal({
      weaponId,
      gold: save.gold,
      formationFragments: save.formationFragments ?? 0,
      formationWeaponGeuksal: save.formationWeaponGeuksal ?? {},
      buildings: save.buildings,
      iron: save.iron,
      refinementStones: save.refinementStones,
      citadelWorkshopMaterials: save.citadelWorkshopMaterials ?? {},
      itemEconomy: save.itemEconomy,
      day: save.day,
    });
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('combo');
    setSave((prev) => ({
      ...prev,
      gold: res.nextGold,
      formationFragments: res.nextFormationFragments,
      iron: res.nextIron,
      refinementStones: res.nextRefinementStones,
      citadelWorkshopMaterials: res.nextCitadelWorkshopMaterials,
      ...(res.nextItemEconomy ? { itemEconomy: res.nextItemEconomy } : {}),
      formationWeaponGeuksal: res.nextFormationWeaponGeuksal,
    }));
    return { ok: true, message: res.message };
  };

  const handleClaimBattlefieldMilestone = (
    bfId: string,
    tier: 'FIRST' | 'MASTER'
  ): { ok: boolean; message: string } => {
    const bf = TRAINING_BATTLEFIELDS.find((b) => b.id === bfId);
    if (!bf) return { ok: false, message: '전장 정보를 찾을 수 없습니다.' };
    const clears = save.trainingBattlefieldClears?.[bfId] ?? 0;
    const claims = save.trainingMasteryClaims ?? [];
    const mastery = getTrainingBattlefieldMastery(bf, clears, claims);
    const eligible = tier === 'FIRST' ? mastery.canClaimFirst : mastery.canClaimMaster;
    if (!eligible) {
      return { ok: false, message: '이미 수령했거나 돌파 조건을 아직 충족하지 못했습니다.' };
    }
    const reward = tier === 'FIRST' ? mastery.firstReward : mastery.masterReward;
    const claimKey = tier === 'FIRST' ? mastery.firstClaimKey : mastery.masterClaimKey;
    playSfx(tier === 'MASTER' ? 'combo' : 'victory');
    setSave((prev) => {
      const curClaims = prev.trainingMasteryClaims ?? [];
      if (curClaims.includes(claimKey)) return prev;
      const nextBag = normalizeOrbBag(prev.orbBag);
      if (reward.orbGrade) {
        nextBag[reward.orbGrade] = (nextBag[reward.orbGrade] ?? 0) + 1;
      }
      return {
        ...prev,
        trainingTokens: (prev.trainingTokens ?? 0) + reward.tokens,
        gold: prev.gold + reward.gold,
        formationFragments: (prev.formationFragments ?? 0) + reward.formationFragments,
        orbBag: nextBag,
        trainingMasteryClaims: [...curClaims, claimKey],
      };
    });
    return {
      ok: true,
      message: `[${bf.name}] ${tier === 'FIRST' ? '초회 돌파' : '10회 제패'} 포상 수령! (증표 +${reward.tokens} · 은화 +${reward.gold.toLocaleString()} · 조각 +${reward.formationFragments}${
        reward.orbGrade ? ` · ${ORB_DEFS[reward.orbGrade].name} +1` : ''
      })`,
    };
  };

  const handleClaimTrainingRankReward = (rankId: string): { ok: boolean; message: string } => {
    const rank = TRAINING_MASTERY_RANKS.find((r) => r.id === rankId);
    if (!rank) return { ok: false, message: '알 수 없는 연무 단위입니다.' };
    const evalRank = evaluateTrainingMasteryRank(save);
    const claimKey = `rank_${rank.id}`;
    if (evalRank.score < rank.minScore) {
      return { ok: false, message: `${rank.title} 단위 점수(${rank.minScore}점)에 아직 도달하지 못했습니다.` };
    }
    if ((save.trainingMasteryClaims ?? []).includes(claimKey)) {
      return { ok: false, message: '이미 수령한 단위 승급 포상입니다.' };
    }
    playSfx('combo');
    setSave((prev) => {
      const curClaims = prev.trainingMasteryClaims ?? [];
      if (curClaims.includes(claimKey)) return prev;
      const nextBag = normalizeOrbBag(prev.orbBag);
      if (rank.reward.orbGrade) {
        nextBag[rank.reward.orbGrade] = (nextBag[rank.reward.orbGrade] ?? 0) + 1;
      }
      return {
        ...prev,
        trainingTokens: (prev.trainingTokens ?? 0) + rank.reward.tokens,
        gold: prev.gold + rank.reward.gold,
        formationFragments: (prev.formationFragments ?? 0) + rank.reward.formationFragments,
        orbBag: nextBag,
        trainingMasteryClaims: [...curClaims, claimKey],
      };
    });
    return {
      ok: true,
      message: `연무 [${rank.title} (${rank.hanja})] 승급 포상 수령! (증표 +${rank.reward.tokens} · 은화 +${rank.reward.gold.toLocaleString()} · 조각 +${rank.reward.formationFragments}${
        rank.reward.orbGrade ? ` · ${ORB_DEFS[rank.reward.orbGrade].name} +1` : ''
      })`,
    };
  };

  const handleRecordDummyStrike = (damageDealt: number, knockedDown: boolean) => {
    setSave((prev) => {
      const curDrills = normalizeDailyTrainingDrills(prev.dailyTrainingDrills);
      const curRec = prev.trainingDummyRecords ?? {
        totalHits: 0,
        bestSingleHit: 0,
        totalKnockdowns: 0,
      };
      return {
        ...prev,
        dailyTrainingDrills: {
          ...curDrills,
          dummyHits: curDrills.dummyHits + 1,
        },
        trainingDummyRecords: {
          totalHits: curRec.totalHits + 1,
          bestSingleHit: Math.max(curRec.bestSingleHit, Math.round(damageDealt)),
          totalKnockdowns: curRec.totalKnockdowns + (knockedDown ? 1 : 0),
        },
      };
    });
  };

  const handleRecordSimRun = () => {
    setSave((prev) => {
      const curDrills = normalizeDailyTrainingDrills(prev.dailyTrainingDrills);
      return {
        ...prev,
        dailyTrainingDrills: {
          ...curDrills,
          simRuns: curDrills.simRuns + 1,
        },
      };
    });
  };

  const handleClaimDailyTrainingDrill = (
    drillId: TrainingDrillId
  ): { ok: boolean; message: string } => {
    const def = TRAINING_DAILY_DRILLS.find((d) => d.id === drillId);
    if (!def) return { ok: false, message: '유효하지 않은 연무 일과입니다.' };
    const drills = normalizeDailyTrainingDrills(save.dailyTrainingDrills);
    if (drills.claimed[drillId]) {
      return { ok: false, message: '이미 수령한 일일 연무 교련 보상입니다.' };
    }
    const progress = getDailyTrainingDrillProgress(drills, drillId);
    if (progress < def.target) {
      return { ok: false, message: `교련 목표(${progress}/${def.target})를 먼저 달성하세요.` };
    }
    playSfx('victory');
    setSave((prev) => {
      const latestDrills = normalizeDailyTrainingDrills(prev.dailyTrainingDrills);
      if (latestDrills.claimed[drillId]) return prev;
      const nextBag = normalizeOrbBag(prev.orbBag);
      if (def.reward.orbGrade) {
        nextBag[def.reward.orbGrade] = (nextBag[def.reward.orbGrade] ?? 0) + 1;
      }
      return {
        ...prev,
        trainingTokens: (prev.trainingTokens ?? 0) + def.reward.tokens,
        gold: prev.gold + def.reward.gold,
        fame: prev.fame + (def.reward.fame ?? 0),
        formationFragments: (prev.formationFragments ?? 0) + def.reward.formationFragments,
        orbBag: nextBag,
        dailyTrainingDrills: {
          ...latestDrills,
          claimed: {
            ...latestDrills.claimed,
            [drillId]: true,
          },
        },
      };
    });
    return {
      ok: true,
      message: `[${def.title}] 완료 보상 수령! (증표 +${def.reward.tokens} · 은화 +${def.reward.gold.toLocaleString()} · 조각 +${def.reward.formationFragments}${
        def.reward.orbGrade ? ` · ${ORB_DEFS[def.reward.orbGrade].name} +1` : ''
      })`,
    };
  };

  const handleUpdateTrainingSeasonUi = (patch: Partial<TrainingSeasonState>) => {
    setSave((prev) => {
      const cur = normalizeTrainingSeasonState(prev.trainingSeasonState, prev.roster, prev.deployedIds);
      return {
        ...prev,
        trainingSeasonState: {
          ...cur,
          ...patch,
        },
      };
    });
  };

  const handleToggleTrainingSquadHero = (squadIdx: 1 | 2 | 3 | 4, heroId: string): { ok: boolean; message: string } => {
    const hero = save.roster[heroId];
    const hName = HERO_TEMPLATES[heroId]?.name ?? heroId;
    if (!hero) return { ok: false, message: '장수를 찾을 수 없습니다.' };
    const curSeason = normalizeTrainingSeasonState(save.trainingSeasonState, save.roster, save.deployedIds);
    const curList = curSeason.squads[squadIdx] ?? [];
    const exists = curList.includes(heroId);
    if (!exists && curList.length >= 5) {
      return { ok: false, message: `제${squadIdx}편대는 최대 5명까지 편성할 수 있습니다.` };
    }
    playSfx('select');
    setSave((prev) => {
      const s = normalizeTrainingSeasonState(prev.trainingSeasonState, prev.roster, prev.deployedIds);
      const list = s.squads[squadIdx] ?? [];
      const nextList = list.includes(heroId)
        ? list.filter((id) => id !== heroId)
        : list.length < 5
        ? [...list, heroId]
        : list;
      return {
        ...prev,
        trainingSeasonState: {
          ...s,
          squads: {
            ...s.squads,
            [squadIdx]: nextList,
          },
        },
      };
    });
    return {
      ok: true,
      message: exists
        ? `[${hName}] 장수를 ${squadIdx}편대에서 제외했습니다.`
        : `[${hName}] 장수를 ${squadIdx}편대에 편성했습니다.`,
    };
  };

  const handleClaimTrainingTreasury = (): { ok: boolean; message: string } => {
    const cur = normalizeTrainingSeasonState(save.trainingSeasonState, save.roster, save.deployedIds);
    if (cur.treasuryClaimCount <= 0) {
      return { ok: false, message: '현재 수령 가능한 화수분 보상이 없습니다. (리셋 또는 전장 승리로 충전)' };
    }
    const rewardGold = 450 + cur.weekIndex * 50;
    const rewardTokens = 20 + cur.weekIndex * 4;
    playSfx('victory');
    setSave((prev) => {
      const s = normalizeTrainingSeasonState(prev.trainingSeasonState, prev.roster, prev.deployedIds);
      if (s.treasuryClaimCount <= 0) return prev;
      const inv = normalizeTrainingNurtureInventory(prev.trainingNurtureInventory);
      const scrollFid = FORMATION_GRID_ORDER[(prev.day + s.weekIndex) % FORMATION_GRID_ORDER.length];
      return {
        ...prev,
        gold: prev.gold + rewardGold,
        trainingTokens: (prev.trainingTokens ?? 0) + rewardTokens,
        trainingNurtureInventory: {
          ...inv,
          formationScrolls: {
            ...inv.formationScrolls,
            [scrollFid]: (inv.formationScrolls[scrollFid] ?? 0) + 1,
          },
          attrBooks: {
            ...inv.attrBooks,
            attr_ldr_low: (inv.attrBooks.attr_ldr_low ?? 0) + 1,
            attr_fame_low: (inv.attrBooks.attr_fame_low ?? 0) + 1,
          },
        },
        trainingSeasonState: {
          ...s,
          treasuryClaimCount: Math.max(0, s.treasuryClaimCount - 1),
        },
      };
    });
    return {
      ok: true,
      message: `화수분 보상 수령! (은화 +${rewardGold.toLocaleString()} · 연무 증표 +${rewardTokens} · 진형서·속성서 각 +1)`,
    };
  };

  const handleResetTrainingSeason = (): { ok: boolean; message: string } => {
    playSfx('combo');
    setSave((prev) => {
      const s = normalizeTrainingSeasonState(prev.trainingSeasonState, prev.roster, prev.deployedIds);
      const inv = normalizeTrainingNurtureInventory(prev.trainingNurtureInventory);
      return {
        ...prev,
        trainingSeasonState: {
          ...s,
          weekIndex: s.weekIndex + 1,
          lastResetDay: prev.day,
          treasuryClaimCount: Math.min(s.treasuryCap, s.treasuryClaimCount + 1),
        },
        trainingNurtureInventory: {
          ...inv,
          attrBooks: {
            ...inv.attrBooks,
            attr_exp_low: (inv.attrBooks.attr_exp_low ?? 0) + 1,
          },
        },
      };
    });
    return {
      ok: true,
      message: '연무장 시즌 회차 갱신! 화수분 보상 충전 및 초급 경험서 +1 지급 완료.',
    };
  };

  const handleLearnOrUpgradeTrainingSkillDirect = (
    heroId: string,
    skillId: string,
    mode: 'BOOK' | 'BUY' = 'BOOK'
  ): { ok: boolean; message: string } => {
    const hero = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    const sk = SKILLS[skillId] ?? TRAINING_GROUND_SKILLS[skillId];
    if (!hero || !tpl || !sk) {
      return { ok: false, message: '대상 장수 또는 연무장 스킬을 찾을 수 없습니다.' };
    }
    const stored = save.storedTrainingSkillBooks ?? {};
    const gradeOrder: SkillBookGrade[] = ['LEGEND', 'S', 'A', 'B', 'C'];
    const ownedGrade = gradeOrder.find((g) => (stored[makeSkillBookKey(skillId, g)] ?? 0) > 0);
    if (mode === 'BOOK' && ownedGrade) {
      const msg = handleUseStoredTrainingBook(skillId, ownedGrade, heroId);
      return { ok: true, message: msg };
    }
    const directCost = getTrainingSkillDirectCost(skillId);
    if (save.gold < directCost.gold || (save.trainingTokens ?? 0) < directCost.tokens) {
      return {
        ok: false,
        message: `[${sk.name}] 직접 연마 비용이 부족합니다. (필요: 은화 ${directCost.gold} · 증표 ${directCost.tokens})`,
      };
    }
    const learned = hero.learnedTrainingSkillIds ?? [];
    const equipped = hero.equippedTrainingSkillIds ?? [];
    const alreadyLearned = learned.includes(skillId);
    const curLv = hero.skillLevels?.[skillId] ?? 1;
    const maxLv = getSkillMaxLevel(sk);
    if (alreadyLearned && curLv >= maxLv) {
      return { ok: false, message: `[${sk.name}] 스킬은 이미 최대 등급(LV.${maxLv})입니다.` };
    }
    playSfx(alreadyLearned ? 'levelup' : 'combo');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h || prev.gold < directCost.gold || (prev.trainingTokens ?? 0) < directCost.tokens) return prev;
      const nextLearned = deduplicateSkillIdsPreservingOrder([...(h.learnedTrainingSkillIds ?? []), skillId]);
      const prevEq = h.equippedTrainingSkillIds ?? [];
      const nextEquipped = prevEq.includes(skillId)
        ? prevEq
        : prevEq.length < MAX_TRAINING_SKILLS
        ? deduplicateSkillIdsPreservingOrder([...prevEq, skillId])
        : prevEq;
      const prevLv = h.skillLevels?.[skillId] ?? 0;
      const nextLv = alreadyLearned ? Math.min(maxLv, Math.max(1, prevLv) + 1) : Math.max(1, prevLv);
      const curDrills = normalizeDailyTrainingDrills(prev.dailyTrainingDrills);
      return {
        ...prev,
        gold: prev.gold - directCost.gold,
        trainingTokens: (prev.trainingTokens ?? 0) - directCost.tokens,
        dailyTrainingDrills: {
          ...curDrills,
          upgradesDone: curDrills.upgradesDone + 1,
        },
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            learnedTrainingSkillIds: nextLearned,
            equippedTrainingSkillIds: nextEquipped,
            skillLevels: {
              ...(h.skillLevels ?? {}),
              [skillId]: nextLv,
            },
          },
        },
      };
    });
    return {
      ok: true,
      message: alreadyLearned
        ? `${tpl.name}의 연무 스킬 [${sk.name}] 강화 완료! (연무장 전용)`
        : `${tpl.name}에게 연무 스킬 [${sk.name}] 배양 완료! (연무장 전용)`,
    };
  };

  const handleSaveCustomSkillCategory = (
    categoryId: string,
    name: string,
    skillIds: string[]
  ): { ok: boolean; message: string } => {
    const cleanName = name.trim() || '커스텀 분류';
    const cleanIds = Array.from(new Set(skillIds)).filter((id) => TRAINING_GROUND_SKILL_IDS.includes(id));
    playSfx('select');
    setSave((prev) => {
      const cur = normalizeTrainingSeasonState(prev.trainingSeasonState, prev.roster, prev.deployedIds);
      const exists = cur.customSkillCategories.some((c) => c.id === categoryId);
      const nextCats = exists
        ? cur.customSkillCategories.map((c) =>
            c.id === categoryId ? { ...c, name: cleanName, skillIds: cleanIds } : c
          )
        : [...cur.customSkillCategories, { id: categoryId, name: cleanName, skillIds: cleanIds }];
      return {
        ...prev,
        trainingSeasonState: {
          ...cur,
          customSkillCategories: nextCats,
        },
      };
    });
    return { ok: true, message: `[${cleanName}] 분류 저장 완료 (${cleanIds.length}종)` };
  };

  const handleAddCustomSkillCategory = (name?: string): { ok: boolean; categoryId: string; message: string } => {
    const cur = normalizeTrainingSeasonState(save.trainingSeasonState, save.roster, save.deployedIds);
    const nextIdx = cur.customSkillCategories.length + 1;
    const nextId = `custom_${Date.now().toString(36)}_${nextIdx}`;
    const nextName = (name?.trim() || `커스텀 분류${nextIdx}`);
    playSfx('select');
    setSave((prev) => {
      const s = normalizeTrainingSeasonState(prev.trainingSeasonState, prev.roster, prev.deployedIds);
      return {
        ...prev,
        trainingSeasonState: {
          ...s,
          customSkillCategories: [
            ...s.customSkillCategories,
            { id: nextId, name: nextName, skillIds: [] },
          ],
        },
      };
    });
    return { ok: true, categoryId: nextId, message: `[${nextName}] 분류를 추가했습니다.` };
  };

  const handleNurtureTrainingFormation = (
    heroId: string,
    fid: FormationId,
    mode: 'SCROLL' | 'BUY' = 'SCROLL'
  ): { ok: boolean; message: string } => {
    const hero = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    const fDef = FORMATIONS[fid];
    if (!hero || !tpl || !fDef) {
      return { ok: false, message: '대상 장수 또는 진형을 찾을 수 없습니다.' };
    }
    const curLv = Math.max(0, Math.floor(hero.trainingFormationLevels?.[fid] ?? 0));
    if (curLv >= MAX_TRAINING_FORMATION_LEVEL) {
      return { ok: false, message: `[${fDef.name}]은(는) 이미 연무장 최고 등급(Lv.${MAX_TRAINING_FORMATION_LEVEL})입니다.` };
    }
    const inv = normalizeTrainingNurtureInventory(save.trainingNurtureInventory);
    const scrollQty = inv.formationScrolls[fid] ?? 0;
    const useScroll = mode === 'SCROLL' && scrollQty > 0;
    const goldCost = useScroll ? TRAINING_FORMATION_NURTURE_GOLD_COST : TRAINING_FORMATION_SCROLL_SHOP_COST.gold;
    const tokenCost = useScroll ? 0 : TRAINING_FORMATION_SCROLL_SHOP_COST.tokens;
    const finCost = getFormationNurtureFinanceCost(
      curLv,
      useScroll ? 'SCROLL' : 'BUY',
      goldCost,
      tokenCost,
      save
    );
    const advFundCost = finCost.militaryFund;
    if ((save.trainingTokens ?? 0) < finCost.tokens || !canAffordFinanceCost(save, { gold: finCost.gold, militaryFund: advFundCost }).ok) {
      return {
        ok: false,
        message: `[${fDef.name}] 배양·강화 비용이 부족합니다. (은전 ${finCost.gold}${advFundCost > 0 ? ` · 군자금 ${advFundCost}` : ''}${finCost.tokens > 0 ? ` · 증표 ${finCost.tokens}` : ''})`,
      };
    }
    playSfx('levelup');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const curInv = normalizeTrainingNurtureInventory(prev.trainingNurtureInventory);
      const curQty = curInv.formationScrolls[fid] ?? 0;
      const reallyUseScroll = mode === 'SCROLL' && curQty > 0;
      const pBaseGold = reallyUseScroll ? TRAINING_FORMATION_NURTURE_GOLD_COST : TRAINING_FORMATION_SCROLL_SHOP_COST.gold;
      const pBaseTokens = reallyUseScroll ? 0 : TRAINING_FORMATION_SCROLL_SHOP_COST.tokens;
      const hLv = Math.max(0, Math.floor(h.trainingFormationLevels?.[fid] ?? 0));
      if (hLv >= MAX_TRAINING_FORMATION_LEVEL) return prev;
      const pFin = getFormationNurtureFinanceCost(hLv, reallyUseScroll ? 'SCROLL' : 'BUY', pBaseGold, pBaseTokens, prev);
      const gReq = pFin.gold;
      const tReq = pFin.tokens;
      const pFund = pFin.militaryFund;
      if ((prev.trainingTokens ?? 0) < tReq || !canAffordFinanceCost(prev, { gold: gReq, militaryFund: pFund }).ok) return prev;
      const nextScrolls = { ...curInv.formationScrolls };
      if (reallyUseScroll) {
        nextScrolls[fid] = Math.max(0, curQty - 1);
      }
      const res = getHeroTroopResources(prev);
      const curDrills = normalizeDailyTrainingDrills(prev.dailyTrainingDrills);
      return {
        ...prev,
        gold: Math.max(0, res.gold - gReq),
        militaryFund: Math.max(0, res.militaryFund - pFund),
        trainingTokens: (prev.trainingTokens ?? 0) - tReq,
        financeLedger: appendFinanceLedgerEntry(prev.financeLedger, {
          day: prev.day,
          category: 'TRAINING',
          label: `연무 진형 수련 (${fDef.name})`,
          goldDelta: gReq > 0 ? -gReq : undefined,
          militaryFundDelta: pFund > 0 ? -pFund : undefined,
        }),
        trainingNurtureInventory: {
          ...curInv,
          formationScrolls: nextScrolls,
        },
        dailyTrainingDrills: {
          ...curDrills,
          upgradesDone: curDrills.upgradesDone + 1,
        },
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            trainingFormationLevels: {
              ...(h.trainingFormationLevels ?? {}),
              [fid]: hLv + 1,
            },
          },
        },
      };
    });
    const nextLv = curLv + 1;
    return {
      ok: true,
      message: `${tpl.name}의 [${fDef.name}] ${curLv === 0 ? '배양' : '강화'} 완료! (연무 Lv.${nextLv}/${MAX_TRAINING_FORMATION_LEVEL} · 연무장 전용)`,
    };
  };

  const handleUseTrainingAttrBook = (
    heroId: string,
    bookId: TrainingAttrBookId,
    mode: 'OWNED' | 'BUY' = 'OWNED'
  ): { ok: boolean; message: string } => {
    const hero = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    const def = TRAINING_ATTR_BOOK_DEFS[bookId];
    if (!hero || !tpl || !def) {
      return { ok: false, message: '대상 장수 또는 속성서를 찾을 수 없습니다.' };
    }
    if (def.statKey !== 'fame' && def.statKey !== 'exp') {
      const raiseInfo = getSyncedHeroBookAttrRaises(hero, def.statKey);
      if (raiseInfo.remainingRaises <= 0) {
        return {
          ok: false,
          message: `해당 속성은 이미 최대 ${MAX_TRAINING_ATTR_RAISE_COUNT}회까지 배양했습니다. (병서 육성 ${raiseInfo.syncedBookRaises}회 + 연무장 ${raiseInfo.trainingRaises}회)`,
        };
      }
    }
    const inv = normalizeTrainingNurtureInventory(save.trainingNurtureInventory);
    const ownedQty = inv.attrBooks[bookId] ?? 0;
    const useOwned = mode === 'OWNED' && ownedQty > 0;
    const goldCost = useOwned ? 0 : def.goldCost;
    const tokenCost = useOwned ? 0 : def.tokenCost;
    if (save.gold < goldCost || (save.trainingTokens ?? 0) < tokenCost) {
      return {
        ok: false,
        message: `[${def.name}] 구매 비용이 부족합니다. (은화 ${goldCost} · 증표 ${tokenCost})`,
      };
    }

    playSfx('levelup');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h) return prev;
      const curInv = normalizeTrainingNurtureInventory(prev.trainingNurtureInventory);
      const qtyNow = curInv.attrBooks[bookId] ?? 0;
      const reallyUseOwned = mode === 'OWNED' && qtyNow > 0;
      const gReq = reallyUseOwned ? 0 : def.goldCost;
      const tReq = reallyUseOwned ? 0 : def.tokenCost;
      if (prev.gold < gReq || (prev.trainingTokens ?? 0) < tReq) return prev;

      const nextAttrBooks = { ...curInv.attrBooks };
      if (reallyUseOwned) {
        nextAttrBooks[bookId] = Math.max(0, qtyNow - 1);
      }

      let nextHero: HeroInstance = { ...h };
      if (def.statKey === 'fame') {
        let totalFameExp = (h.trainingFameExp ?? 0) + def.gainAmount;
        let fameLv = h.trainingFameLevel ?? 1;
        while (totalFameExp >= 100) {
          totalFameExp -= 100;
          fameLv += 1;
        }
        nextHero = {
          ...nextHero,
          trainingFameLevel: fameLv,
          trainingFameExp: totalFameExp,
        };
      } else if (def.statKey === 'exp') {
        const nextExpBonus = (h.trainingExpBonus ?? 0) + def.gainAmount;
        nextHero = {
          ...nextHero,
          trainingExpBonus: nextExpBonus,
        };
      } else {
        const info = getSyncedHeroBookAttrRaises(h, def.statKey);
        if (info.remainingRaises <= 0) return prev;
        nextHero = {
          ...nextHero,
          trainingAttrCounts: {
            ...(h.trainingAttrCounts ?? {}),
            [def.statKey]: (h.trainingAttrCounts?.[def.statKey] ?? 0) + 1,
          },
          trainingAttrBonusStats: {
            ...(h.trainingAttrBonusStats ?? {}),
            [def.statKey]: (h.trainingAttrBonusStats?.[def.statKey] ?? 0) + def.gainAmount,
          },
        };
      }

      const curDrills = normalizeDailyTrainingDrills(prev.dailyTrainingDrills);
      return {
        ...prev,
        gold: prev.gold - gReq,
        trainingTokens: (prev.trainingTokens ?? 0) - tReq,
        trainingNurtureInventory: {
          ...curInv,
          attrBooks: nextAttrBooks,
        },
        dailyTrainingDrills: {
          ...curDrills,
          upgradesDone: curDrills.upgradesDone + 1,
        },
        roster: {
          ...prev.roster,
          [heroId]: nextHero,
        },
      };
    });

    return {
      ok: true,
      message: `${tpl.name}에게 [${def.name}] 적용 완료! (${def.statKey === 'fame' ? `명성 경험 +${def.gainAmount}` : def.statKey === 'exp' ? `연무 경험 +${def.gainAmount}` : `+${def.gainAmount} 배양`} · 연무장 전용)`,
    };
  };

  const handleQuickNurtureTrainingAttrs = (heroId: string): { ok: boolean; message: string } => {
    const hero = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    if (!hero || !tpl) return { ok: false, message: '대상 장수를 찾을 수 없습니다.' };

    const inv = normalizeTrainingNurtureInventory(save.trainingNurtureInventory);
    const nextAttrBooks = { ...inv.attrBooks };
    let workingHero: HeroInstance = {
      ...hero,
      trainingAttrCounts: { ...(hero.trainingAttrCounts ?? {}) },
      trainingAttrBonusStats: { ...(hero.trainingAttrBonusStats ?? {}) },
    };
    let appliedCount = 0;

    // Prefer highest-tier owned core attribute books up to remaining 3-raise cap
    const sortedBooks = [...TRAINING_ATTR_BOOK_ORDER].sort((a, b) => {
      const defA = TRAINING_ATTR_BOOK_DEFS[a];
      const defB = TRAINING_ATTR_BOOK_DEFS[b];
      const tierRank = { HIGH: 3, MID: 2, LOW: 1 };
      return tierRank[defB.tier] - tierRank[defA.tier];
    });

    for (const bid of sortedBooks) {
      const def = TRAINING_ATTR_BOOK_DEFS[bid];
      if (def.statKey === 'fame' || def.statKey === 'exp') continue;
      while ((nextAttrBooks[bid] ?? 0) > 0) {
        const info = getSyncedHeroBookAttrRaises(workingHero, def.statKey);
        if (info.remainingRaises <= 0) break;
        nextAttrBooks[bid] = (nextAttrBooks[bid] ?? 0) - 1;
        workingHero = {
          ...workingHero,
          trainingAttrCounts: {
            ...(workingHero.trainingAttrCounts ?? {}),
            [def.statKey]: (workingHero.trainingAttrCounts?.[def.statKey] ?? 0) + 1,
          },
          trainingAttrBonusStats: {
            ...(workingHero.trainingAttrBonusStats ?? {}),
            [def.statKey]: (workingHero.trainingAttrBonusStats?.[def.statKey] ?? 0) + def.gainAmount,
          },
        };
        appliedCount += 1;
      }
    }

    if (appliedCount === 0) {
      return { ok: false, message: '보유 중인 속성서로 추가 배양할 수 있는 속성이 없습니다.' };
    }

    playSfx('combo');
    setSave((prev) => {
      const curDrills = normalizeDailyTrainingDrills(prev.dailyTrainingDrills);
      return {
        ...prev,
        trainingNurtureInventory: {
          ...normalizeTrainingNurtureInventory(prev.trainingNurtureInventory),
          attrBooks: nextAttrBooks,
        },
        dailyTrainingDrills: {
          ...curDrills,
          upgradesDone: curDrills.upgradesDone + appliedCount,
        },
        roster: {
          ...prev.roster,
          [heroId]: workingHero,
        },
      };
    });
    return {
      ok: true,
      message: `${tpl.name} 단축 육성 완료! 보유 속성서 ${appliedCount}권 일괄 반영 (연무장 전용)`,
    };
  };

  const handleUnlockTrainingSkillGlobal = (
    heroId: string,
    skillId: string
  ): { ok: boolean; message: string } => {
    const hero = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    const sk = SKILLS[skillId] ?? TRAINING_GROUND_SKILLS[skillId];
    if (!hero || !tpl || !sk) return { ok: false, message: '대상 장수 또는 스킬을 찾을 수 없습니다.' };
    if (hero.trainingGlobalUnlockedSkillIds?.includes(skillId)) {
      return { ok: false, message: `[${sk.name}]은(는) 이미 전장·시나리오 전체 해금 상태입니다.` };
    }
    const cost = getTrainingSkillGlobalUnlockCost(skillId, hero.skillLevels?.[skillId] ?? 1);
    if (save.gold < cost.gold || (save.trainingTokens ?? 0) < cost.tokens) {
      return {
        ok: false,
        message: `전장·시나리오 해금 비용 부족 (필요: 은화 ${cost.gold.toLocaleString()} · 연무 증표 ${cost.tokens})`,
      };
    }
    playSfx('combo');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h || h.trainingGlobalUnlockedSkillIds?.includes(skillId)) return prev;
      if (prev.gold < cost.gold || (prev.trainingTokens ?? 0) < cost.tokens) return prev;
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        trainingTokens: (prev.trainingTokens ?? 0) - cost.tokens,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            trainingGlobalUnlockedSkillIds: [...(h.trainingGlobalUnlockedSkillIds ?? []), skillId],
          },
        },
      };
    });
    return {
      ok: true,
      message: `${tpl.name}의 [${sk.name}] 전장·시나리오 해금 완료! (모든 전장/시나리오 적용)`,
    };
  };

  const handleUnlockTrainingFormationGlobal = (
    heroId: string,
    fid: FormationId
  ): { ok: boolean; message: string } => {
    const hero = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    const fDef = FORMATIONS[fid];
    if (!hero || !tpl || !fDef) return { ok: false, message: '대상 장수 또는 진형을 찾을 수 없습니다.' };
    const tgLv = hero.trainingFormationLevels?.[fid] ?? 0;
    if (tgLv <= 0) {
      return { ok: false, message: `먼저 연무장에서 [${fDef.name}]을(를) 배양하세요.` };
    }
    if (hero.trainingGlobalUnlockedFormations?.includes(fid)) {
      return { ok: false, message: `[${fDef.name}]은(는) 이미 전장·시나리오 전체 해금 상태입니다.` };
    }
    const cost = getTrainingFormationGlobalUnlockCost(fid, tgLv);
    if (save.gold < cost.gold || (save.trainingTokens ?? 0) < cost.tokens) {
      return {
        ok: false,
        message: `진형 전장 해금 비용 부족 (필요: 은화 ${cost.gold.toLocaleString()} · 연무 증표 ${cost.tokens})`,
      };
    }
    playSfx('combo');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h || h.trainingGlobalUnlockedFormations?.includes(fid)) return prev;
      if (prev.gold < cost.gold || (prev.trainingTokens ?? 0) < cost.tokens) return prev;
      const curUnlocked = prev.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS;
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        trainingTokens: (prev.trainingTokens ?? 0) - cost.tokens,
        unlockedFormations: curUnlocked.includes(fid) ? curUnlocked : [...curUnlocked, fid],
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            trainingGlobalUnlockedFormations: [...(h.trainingGlobalUnlockedFormations ?? []), fid],
          },
        },
      };
    });
    return {
      ok: true,
      message: `${tpl.name}의 [${fDef.name}] 전장·시나리오 해금 완료! (모든 전장/시나리오 적용)`,
    };
  };

  const handleUnlockTrainingAttrGlobal = (
    heroId: string,
    key: TrainingAttrUnlockKey
  ): { ok: boolean; message: string } => {
    const hero = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    if (!hero || !tpl) return { ok: false, message: '대상 장수를 찾을 수 없습니다.' };
    if (hero.trainingAttrGlobalUnlocked?.[key]) {
      return { ok: false, message: '이미 전장·시나리오 전체 해금 완료된 항목입니다.' };
    }
    const curAmount =
      key === 'fame'
        ? Math.max(0, (hero.trainingFameLevel ?? 1) - 1)
        : key === 'exp'
        ? Math.floor((hero.trainingExpBonus ?? 0) / 600)
        : hero.trainingAttrBonusStats?.[key] ?? 0;
    if (curAmount <= 0) {
      return { ok: false, message: '먼저 연무장에서 해당 속성을 1회 이상 배양하세요.' };
    }
    const cost = getTrainingAttrGlobalUnlockCost(key, curAmount);
    if (save.gold < cost.gold || (save.trainingTokens ?? 0) < cost.tokens) {
      return {
        ok: false,
        message: `속성 전장 해금 비용 부족 (필요: 은화 ${cost.gold.toLocaleString()} · 연무 증표 ${cost.tokens})`,
      };
    }
    playSfx('combo');
    setSave((prev) => {
      const h = prev.roster[heroId];
      if (!h || h.trainingAttrGlobalUnlocked?.[key]) return prev;
      if (prev.gold < cost.gold || (prev.trainingTokens ?? 0) < cost.tokens) return prev;
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        trainingTokens: (prev.trainingTokens ?? 0) - cost.tokens,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...h,
            trainingAttrGlobalUnlocked: {
              ...(h.trainingAttrGlobalUnlocked ?? {}),
              [key]: true,
            },
          },
        },
      };
    });
    return {
      ok: true,
      message: `${tpl.name}의 연무 속성 전장·시나리오 해금 완료!`,
    };
  };

  const handleUnlockTrainingArmySystemGlobal = (
    system: 'RPG_TRAITS' | 'STAT_SHOP'
  ): { ok: boolean; message: string } => {
    const curFlags: TrainingGlobalUnlocks = save.trainingGlobalUnlocks ?? {};
    const already = system === 'RPG_TRAITS' ? curFlags.rpgTraitsGlobal : curFlags.statShopGlobal;
    if (already) {
      return { ok: false, message: '이미 모든 전장·시나리오에 해금 적용 중입니다.' };
    }
    const levelsMap = system === 'RPG_TRAITS' ? save.rpgTraitLevels : save.heroStatShopLevels;
    const cost = getTrainingArmySystemGlobalUnlockCost(system, levelsMap as Record<string, number>);
    if (save.gold < cost.gold || (save.trainingTokens ?? 0) < cost.tokens) {
      return {
        ok: false,
        message: `전군 해금 비용 부족 (필요: 은화 ${cost.gold.toLocaleString()} · 연무 증표 ${cost.tokens})`,
      };
    }
    playSfx('combo');
    setSave((prev) => {
      const flags = prev.trainingGlobalUnlocks ?? {};
      const isDone = system === 'RPG_TRAITS' ? flags.rpgTraitsGlobal : flags.statShopGlobal;
      if (isDone || prev.gold < cost.gold || (prev.trainingTokens ?? 0) < cost.tokens) return prev;
      return {
        ...prev,
        gold: prev.gold - cost.gold,
        trainingTokens: (prev.trainingTokens ?? 0) - cost.tokens,
        trainingGlobalUnlocks: {
          ...flags,
          ...(system === 'RPG_TRAITS' ? { rpgTraitsGlobal: true } : { statShopGlobal: true }),
        },
      };
    });
    return {
      ok: true,
      message:
        system === 'RPG_TRAITS'
          ? '전군 특성강화 전장·시나리오 전체 해금 완료! (모든 전장/시나리오 적용)'
          : '능력 상점 강화 수치 전장·시나리오 전체 해금 완료! (모든 전장/시나리오 적용)',
    };
  };

  const handleSaveTrainingPlan = (planName?: string): { ok: boolean; message: string } => {
    const curSeason = normalizeTrainingSeasonState(save.trainingSeasonState, save.roster, save.deployedIds);
    const activeIds = curSeason.squads[curSeason.activeSquadTab] ?? [];
    const heroConfigs: Record<string, TrainingNurturePlanHeroConfig> = {};
    for (const hid of activeIds) {
      const h = save.roster[hid];
      if (!h) continue;
      heroConfigs[hid] = {
        equippedTrainingSkillIds: [...(h.equippedTrainingSkillIds ?? [])],
        formationId: h.formationId,
      };
    }
    const idx = curSeason.savedPlans.length + 1;
    const finalName = (planName?.trim() || `${curSeason.activeSquadTab}편대 육성 방안 ${idx}`);
    const newPlan = {
      id: `plan_${Date.now().toString(36)}_${idx}`,
      name: finalName,
      createdDay: save.day,
      squadHeroIds: [...activeIds],
      heroConfigs,
    };
    playSfx('select');
    setSave((prev) => {
      const s = normalizeTrainingSeasonState(prev.trainingSeasonState, prev.roster, prev.deployedIds);
      return {
        ...prev,
        trainingSeasonState: {
          ...s,
          savedPlans: [newPlan, ...s.savedPlans].slice(0, 6),
        },
      };
    });
    return { ok: true, message: `[${finalName}] 편대·육성 방안 저장 완료!` };
  };

  const handleLoadTrainingPlan = (planId: string): { ok: boolean; message: string } => {
    const curSeason = normalizeTrainingSeasonState(save.trainingSeasonState, save.roster, save.deployedIds);
    const plan = curSeason.savedPlans.find((p) => p.id === planId);
    if (!plan) return { ok: false, message: '저장된 방안을 찾을 수 없습니다.' };
    playSfx('levelup');
    setSave((prev) => {
      const s = normalizeTrainingSeasonState(prev.trainingSeasonState, prev.roster, prev.deployedIds);
      const nextRoster = { ...prev.roster };
      for (const [hid, cfg] of Object.entries(plan.heroConfigs)) {
        const h = nextRoster[hid];
        if (!h) continue;
        const learnedSet = new Set(h.learnedTrainingSkillIds ?? []);
        const validEq = cfg.equippedTrainingSkillIds
          .filter((sid) => learnedSet.has(sid))
          .slice(0, MAX_TRAINING_SKILLS);
        nextRoster[hid] = {
          ...h,
          equippedTrainingSkillIds: validEq,
          ...(cfg.formationId && cfg.formationId in FORMATIONS ? { formationId: cfg.formationId } : {}),
        };
      }
      const sourceIds = plan.squadHeroIds ?? Object.keys(plan.heroConfigs);
      const validSquad = sourceIds.filter((id: string) => Boolean(nextRoster[id])).slice(0, 5);
      return {
        ...prev,
        roster: nextRoster,
        trainingSeasonState: {
          ...s,
          squads: {
            ...s.squads,
            [s.activeSquadTab]: validSquad.length > 0 ? validSquad : s.squads[s.activeSquadTab],
          },
        },
      };
    });
    return { ok: true, message: `[${plan.name}] 육성 방안 불러오기 완료!` };
  };

  const handleDiplomacyNegotiate = (
    factionId: DiplomacyFactionId,
    actionId: DiplomacyActionId
  ): { ok: boolean; message: string } => {
    const curDip = normalizeDiplomacyState(save.diplomacy, save.day);
    const res = performDiplomacyNegotiation({
      diplomacy: curDip,
      factionId,
      actionId,
      gold: save.gold,
      food: save.food ?? 0,
      fame: save.fame,
      day: save.day,
    });
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('select');
    setSave((prev) => ({
      ...prev,
      diplomacy: res.nextDiplomacy,
      gold: res.nextGold,
      food: res.nextFood,
      fame: res.nextFame,
    }));
    return { ok: true, message: res.message };
  };

  const handleDiplomacySignTreaty = (
    factionId: DiplomacyFactionId,
    treatyType: Exclude<TreatyType, 'NONE'>
  ): { ok: boolean; message: string } => {
    const curDip = normalizeDiplomacyState(save.diplomacy, save.day);
    const res = signDiplomacyTreaty({
      diplomacy: curDip,
      factionId,
      treatyType,
      gold: save.gold,
      fame: save.fame,
      day: save.day,
    });
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('combo');
    setSave((prev) => {
      let nextChronicle = prev.warChronicle ?? [];
      if (treatyType === 'MILITARY_ALLIANCE') {
        nextChronicle = appendWarChronicleEntry(
          nextChronicle,
          createWarChronicleEntry({
            day: prev.day,
            category: 'DIPLOMACY',
            title: `${factionId} 세력과 동맹 결의`,
            detail: `${factionId} 군벌과 혈맹을 맺고 전선 지원과 교역의 길을 열었습니다.`,
            eraBadge: '외교 동맹',
            milestoneKey: `ally_${factionId}_${prev.day}`,
          })
        );
      }
      return {
        ...prev,
        diplomacy: res.nextDiplomacy,
        gold: res.nextGold,
        fame: res.nextFame,
        warChronicle: nextChronicle,
      };
    });
    return { ok: true, message: res.message };
  };

  const handleDiplomacyBreakTreaty = (
    factionId: DiplomacyFactionId
  ): { ok: boolean; message: string } => {
    const curDip = normalizeDiplomacyState(save.diplomacy, save.day);
    const res = breakDiplomacyTreaty({
      diplomacy: curDip,
      factionId,
      day: save.day,
    });
    playSfx('select');
    setSave((prev) => ({
      ...prev,
      diplomacy: res.nextDiplomacy,
    }));
    return { ok: true, message: res.message };
  };

  const handleUnlockFamilyChild = (lineageId: string): { ok: boolean; message: string } => {
    const lin = FAMILY_LINEAGES.find((l) => l.id === lineageId);
    if (!lin) return { ok: false, message: '유효하지 않은 가문 혈통입니다.' };
    const curChronicle = save.familyChronicle ?? createInitialFamilyChronicle();
    if (curChronicle.children?.[lineageId]?.unlocked) {
      return { ok: false, message: `[${lin.childDefaultName}] 후계는 이미 가문에 등재되어 있습니다.` };
    }
    const req = checkLineageFirstGenRequirements(lin, save);
    if (!req.metAll) {
      return {
        ok: false,
        message: `1세대 부모(${req.checks.map((c) => c.heroName).join('·')})의 레벨·승급·친화 조건을 먼저 충족해야 합니다.`,
      };
    }
    if (save.gold < 500) {
      return { ok: false, message: '2세 맞이 비용 은화 500이 부족합니다.' };
    }
    playSfx('combo');
    setSave((prev) => {
      const fc = prev.familyChronicle ?? createInitialFamilyChronicle();
      if (fc.children?.[lineageId]?.unlocked || prev.gold < 500) return prev;
      const recheck = checkLineageFirstGenRequirements(lin, prev);
      if (!recheck.metAll) return prev;
      const childState: FamilyChildState = {
        lineageId: lin.id,
        unlocked: true,
        name: lin.childDefaultName,
        stage: 0,
        level: 1,
        exp: 0,
        potentialStats: computeChildInheritedStats(lin, prev, 1, 0),
        specialty: lin.specialty,
        trainingSessionsCount: 0,
      };
      return {
        ...prev,
        gold: prev.gold - 500,
        familyChronicle: {
          ...fc,
          children: {
            ...fc.children,
            [lin.id]: childState,
          },
        },
      };
    });
    return {
      ok: true,
      message: `[${lin.houseName}] 2세 후계 [${lin.childDefaultName}] 해금 완료! 가문 유니온에 배치해 전군 버프를 얻으세요.`,
    };
  };

  const handleTrainFamilyChild = (lineageId: string): { ok: boolean; message: string } => {
    const lin = FAMILY_LINEAGES.find((l) => l.id === lineageId);
    const fc = save.familyChronicle ?? createInitialFamilyChronicle();
    const child = fc.children?.[lineageId];
    if (!lin || !child || !child.unlocked) {
      return { ok: false, message: '해금된 2세 후계를 찾을 수 없습니다.' };
    }
    if (child.level >= 30) {
      return { ok: false, message: `[${child.name}]은(는) 이미 최고 단계(Lv.30)에 도달했습니다.` };
    }
    const goldCost = 250 + child.level * 60;
    const stoneCost = 2 + Math.floor(child.level / 4);
    if (save.gold < goldCost || save.refinementStones < stoneCost) {
      return {
        ok: false,
        message: `은화 ${goldCost} 및 수련석 ${stoneCost}개가 필요합니다.`,
      };
    }
    const nextLv = Math.min(30, child.level + 1);
    const nextStage = (nextLv >= 22 ? 3 : nextLv >= 14 ? 2 : nextLv >= 7 ? 1 : 0) as 0 | 1 | 2 | 3;
    playSfx('levelup');
    setSave((prev) => {
      const curFc = prev.familyChronicle ?? createInitialFamilyChronicle();
      const curChild = curFc.children?.[lineageId];
      if (!curChild || !curChild.unlocked || curChild.level >= 30) return prev;
      const gCost = 250 + curChild.level * 60;
      const sCost = 2 + Math.floor(curChild.level / 4);
      if (prev.gold < gCost || prev.refinementStones < sCost) return prev;
      const lv2 = Math.min(30, curChild.level + 1);
      const st2 = (lv2 >= 22 ? 3 : lv2 >= 14 ? 2 : lv2 >= 7 ? 1 : 0) as 0 | 1 | 2 | 3;
      return {
        ...prev,
        gold: prev.gold - gCost,
        refinementStones: prev.refinementStones - sCost,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_growth'),
        familyChronicle: {
          ...curFc,
          children: {
            ...curFc.children,
            [lineageId]: {
              ...curChild,
              level: lv2,
              stage: st2,
              potentialStats: computeChildInheritedStats(lin, prev, lv2, st2),
              trainingSessionsCount: (curChild.trainingSessionsCount ?? 0) + 1,
            },
          },
        },
      };
    });
    return {
      ok: true,
      message: `[${child.name}] Lv.${nextLv} (${CHILD_STAGE_NAMES[nextStage]}) 성장! 유니온 총 레벨이 상승했습니다.`,
    };
  };

  const handleAssignUnionMember = (
    memberId: string,
    sectorId: UnionSectorId | null
  ): { ok: boolean; message: string } => {
    const fc = save.familyChronicle ?? createInitialFamilyChronicle();
    const evalNow = evaluateFamilyUnion(save);
    const alreadyAssigned = UNION_SECTORS.some((s) =>
      (fc.unionBoardAssignments?.[s.id] ?? []).includes(memberId)
    );
    if (sectorId && !alreadyAssigned && evalNow.totalAssignedCount >= evalNow.maxBoardSlots) {
      return {
        ok: false,
        message: `현재 유니온 슬롯 한도(${evalNow.maxBoardSlots}명)가 가득 찼습니다. 1세대·2세 레벨을 올려 유니온 등급을 승급하세요.`,
      };
    }
    playSfx('select');
    setSave((prev) => {
      const curFc = prev.familyChronicle ?? createInitialFamilyChronicle();
      const nextAssignments: Partial<Record<UnionSectorId, string[]>> = {};
      for (const sec of UNION_SECTORS) {
        const filtered = (curFc.unionBoardAssignments?.[sec.id] ?? []).filter(
          (id) => id !== memberId
        );
        if (filtered.length > 0) {
          nextAssignments[sec.id] = filtered;
        }
      }
      if (sectorId) {
        nextAssignments[sectorId] = [...(nextAssignments[sectorId] ?? []), memberId];
      }
      return {
        ...prev,
        familyChronicle: {
          ...curFc,
          unionBoardAssignments: nextAssignments,
        },
      };
    });
    const secName = sectorId
      ? UNION_SECTORS.find((s) => s.id === sectorId)?.name ?? sectorId
      : '구역';
    return {
      ok: true,
      message: sectorId
        ? `[${secName}]에 가문 원로/후계를 배치했습니다.`
        : '가문 유니온 구역 배치를 해제했습니다.',
    };
  };

  const handleRegisterBondSlot = (bondId: string, heroId: string): { ok: boolean; message: string } => {
    const curState = normalizeUnifiedCollectionState(save.collectionState, save.roster, save.bonds);
    const check = registerHeroToBondSlot(curState, save.heroMaterials, bondId, heroId);
    if (!check.ok) {
      return { ok: false, message: check.message };
    }
    playSfx(check.completedBond ? 'levelup' : 'select');
    setSave((prev) => {
      const prevState = normalizeUnifiedCollectionState(prev.collectionState, prev.roster, prev.bonds);
      const res = registerHeroToBondSlot(prevState, prev.heroMaterials, bondId, heroId);
      if (!res.ok) return prev;
      return {
        ...prev,
        collectionState: res.nextState,
        heroMaterials: res.nextMaterials,
        gold: prev.gold + (res.completedBond?.rewardGold ?? 0),
        promotionSeals: prev.promotionSeals + (res.completedBond?.rewardSeals ?? 0),
        recruitTickets: prev.recruitTickets + (res.completedBond?.rewardTickets ?? 0),
      };
    });
    return { ok: true, message: check.message };
  };

  const handleClaimCollectionReward = (collectionId: string): { ok: boolean; message: string } => {
    const curState = normalizeUnifiedCollectionState(save.collectionState, save.roster, save.bonds);
    const check = claimCollectionReward(curState, collectionId);
    if (!check.ok) return { ok: false, message: check.message };
    playSfx('levelup');
    setSave((prev) => {
      const prevState = normalizeUnifiedCollectionState(prev.collectionState, prev.roster, prev.bonds);
      const res = claimCollectionReward(prevState, collectionId);
      if (!res.ok) return prev;
      return {
        ...prev,
        collectionState: res.nextState,
        gold: prev.gold + res.rewardGold,
        giftWine: prev.giftWine + res.rewardWine,
      };
    });
    return { ok: true, message: check.message };
  };

  const handleClaimUnionReward = (unionId: string): { ok: boolean; message: string } => {
    const curState = normalizeUnifiedCollectionState(save.collectionState, save.roster, save.bonds);
    const check = claimUnionReward(curState, unionId);
    if (!check.ok) return { ok: false, message: check.message };
    playSfx('levelup');
    setSave((prev) => {
      const prevState = normalizeUnifiedCollectionState(prev.collectionState, prev.roster, prev.bonds);
      const res = claimUnionReward(prevState, unionId);
      if (!res.ok) return prev;
      return {
        ...prev,
        collectionState: res.nextState,
        gold: prev.gold + res.rewardGold,
        promotionSeals: prev.promotionSeals + res.rewardSeals,
      };
    });
    return { ok: true, message: check.message };
  };

  const handleClaimUnionRaidCoins = (): { ok: boolean; message: string } => {
    const fc = normalizeFamilyChronicle(save.familyChronicle);
    const pending = fc.pendingRaidCoins ?? 0;
    if (pending <= 0) {
      return { ok: false, message: '정산할 유니온 레이드 코인이 없습니다. 일자를 진행하거나 전투에서 승리하세요.' };
    }
    playSfx('select');
    setSave((prev) => {
      const curFc = normalizeFamilyChronicle(prev.familyChronicle);
      const gain = curFc.pendingRaidCoins ?? 0;
      if (gain <= 0) return prev;
      return {
        ...prev,
        familyChronicle: {
          ...curFc,
          unionCoins: (curFc.unionCoins ?? 0) + gain,
          pendingRaidCoins: 0,
          totalRaidCoinsClaimed: (curFc.totalRaidCoinsClaimed ?? 0) + gain,
        },
      };
    });
    return { ok: true, message: `유니온 레이드 코인 ${pending}개를 정산 수령했습니다!` };
  };

  const handleBuyUnionShopItem = (shopItemId: string): { ok: boolean; message: string } => {
    const item = UNION_COIN_SHOP_ITEMS.find((i) => i.id === shopItemId);
    if (!item) return { ok: false, message: '유니온 상점 상품을 찾을 수 없습니다.' };
    const fc = normalizeFamilyChronicle(save.familyChronicle);
    if ((fc.unionCoins ?? 0) < item.coinCost) {
      return { ok: false, message: `유니온 코인이 부족합니다. (${item.coinCost} 코인 필요)` };
    }
    playSfx('select');
    setSave((prev) => {
      const curFc = normalizeFamilyChronicle(prev.familyChronicle);
      if ((curFc.unionCoins ?? 0) < item.coinCost) return prev;
      const curArtifact = curFc.artifact!;
      const nextArtifact = item.reward.artifactExp
        ? {
            ...curArtifact,
            exp: (curArtifact.exp ?? 0) + item.reward.artifactExp,
            level: (curArtifact.level ?? 1) + Math.floor(((curArtifact.exp ?? 0) + item.reward.artifactExp) / 150),
          }
        : curArtifact;
      return {
        ...prev,
        gold: prev.gold + (item.reward.gold ?? 0),
        refinementStones: prev.refinementStones + (item.reward.refinementStones ?? 0),
        promotionSeals: prev.promotionSeals + (item.reward.promotionSeals ?? 0),
        masterBooks: (prev.masterBooks ?? 0) + (item.reward.masterBooks ?? 0),
        classManuals: prev.classManuals + (item.reward.classManuals ?? 0),
        trainingTokens: (prev.trainingTokens ?? 0) + (item.reward.trainingTokens ?? 0),
        familyChronicle: {
          ...curFc,
          unionCoins: curFc.unionCoins - item.coinCost,
          artifact: nextArtifact,
          unionShopPurchases: {
            ...(curFc.unionShopPurchases ?? {}),
            [shopItemId]: ((curFc.unionShopPurchases ?? {})[shopItemId] ?? 0) + 1,
          },
        },
      };
    });
    return { ok: true, message: `[${item.name}] 구매 완료! (${item.subtitle})` };
  };

  const handleAutoFillUnionGrid = (): { ok: boolean; message: string } => {
    const evalNow = evaluateFamilyUnion(save);
    const fc = normalizeFamilyChronicle(save.familyChronicle);
    const activeId = fc.activePresetId ?? 'preset_1';
    const preset = fc.presets?.[activeId] ?? evalNow.activePreset;
    const placements = autoFillUnionGrid(
      save.roster,
      fc.children,
      evalNow.maxBoardSlots,
      preset.innerOrder,
      evalNow.currentRank.unlockedOuterTier
    );
    playSfx('combo');
    setSave((prev) => {
      const curFc = normalizeFamilyChronicle(prev.familyChronicle);
      const pid = curFc.activePresetId ?? 'preset_1';
      const curPreset = curFc.presets?.[pid] ?? evalNow.activePreset;
      return {
        ...prev,
        familyChronicle: {
          ...curFc,
          presets: {
            ...(curFc.presets ?? {}),
            [pid]: {
              ...curPreset,
              placements,
            },
          },
        },
      };
    });
    return {
      ok: true,
      message: `공격대원 ${placements.length}명을 [${preset.name}] 보드에 자동 최적 배치했습니다!`,
    };
  };

  const handlePlaceUnionMemberOnGrid = (
    memberId: string,
    row: number,
    col: number,
    rotation: 0 | 1 | 2 | 3
  ): { ok: boolean; message: string } => {
    const evalNow = evaluateFamilyUnion(save);
    const fc = normalizeFamilyChronicle(save.familyChronicle);
    const pid = fc.activePresetId ?? 'preset_1';
    const preset = fc.presets?.[pid] ?? evalNow.activePreset;
    const alreadyOnBoard = preset.placements.some((p) => p.memberId === memberId);
    if (!alreadyOnBoard && preset.placements.length >= evalNow.maxBoardSlots) {
      return {
        ok: false,
        message: `최대 배치 가능 인원(${evalNow.maxBoardSlots}명)에 도달했습니다. 유니온 등급을 승급하세요.`,
      };
    }
    const candidate: UnionGridPlacement = { memberId, row, col, rotation };
    const check = canPlaceUnionBlock(
      candidate,
      preset.placements,
      save.roster,
      fc.children,
      preset.innerOrder,
      evalNow.currentRank.unlockedOuterTier
    );
    if (!check.ok) {
      return { ok: false, message: check.reason ?? '해당 위치에 블록을 배치할 수 없습니다.' };
    }
    playSfx('select');
    setSave((prev) => {
      const curFc = normalizeFamilyChronicle(prev.familyChronicle);
      const activeId = curFc.activePresetId ?? 'preset_1';
      const curPreset = curFc.presets?.[activeId] ?? evalNow.activePreset;
      const nextPlacements = [
        ...curPreset.placements.filter((p) => p.memberId !== memberId),
        candidate,
      ];
      return {
        ...prev,
        familyChronicle: {
          ...curFc,
          presets: {
            ...(curFc.presets ?? {}),
            [activeId]: {
              ...curPreset,
              placements: nextPlacements,
            },
          },
        },
      };
    });
    return { ok: true, message: `유니온 보드 (${row + 1}행 ${col + 1}열)에 공격대원을 배치했습니다.` };
  };

  const handleRemoveUnionGridMember = (memberId: string): { ok: boolean; message: string } => {
    playSfx('select');
    setSave((prev) => {
      const curFc = normalizeFamilyChronicle(prev.familyChronicle);
      const pid = curFc.activePresetId ?? 'preset_1';
      const curPreset = curFc.presets?.[pid];
      if (!curPreset) return prev;
      return {
        ...prev,
        familyChronicle: {
          ...curFc,
          presets: {
            ...(curFc.presets ?? {}),
            [pid]: {
              ...curPreset,
              placements: curPreset.placements.filter((p) => p.memberId !== memberId),
            },
          },
        },
      };
    });
    return { ok: true, message: '선택한 공격대원을 보드에서 회수했습니다.' };
  };

  const handleSwapUnionInnerSectors = (idxA: number, idxB: number): { ok: boolean; message: string } => {
    if (idxA === idxB || idxA < 0 || idxA > 3 || idxB < 0 || idxB > 3) {
      return { ok: false, message: '교체할 내부 구역을 선택하세요.' };
    }
    playSfx('select');
    setSave((prev) => {
      const curFc = normalizeFamilyChronicle(prev.familyChronicle);
      const pid = curFc.activePresetId ?? 'preset_1';
      const curPreset = curFc.presets?.[pid];
      if (!curPreset) return prev;
      const nextOrder: [UnionInnerStatId, UnionInnerStatId, UnionInnerStatId, UnionInnerStatId] = [
        ...curPreset.innerOrder,
      ] as [UnionInnerStatId, UnionInnerStatId, UnionInnerStatId, UnionInnerStatId];
      const tmp = nextOrder[idxA];
      nextOrder[idxA] = nextOrder[idxB];
      nextOrder[idxB] = tmp;
      return {
        ...prev,
        familyChronicle: {
          ...curFc,
          presets: {
            ...(curFc.presets ?? {}),
            [pid]: {
              ...curPreset,
              innerOrder: nextOrder,
            },
          },
        },
      };
    });
    return { ok: true, message: '유니온 중앙 내부 능력치 구역 배치를 교체했습니다.' };
  };

  const handleSwitchUnionPreset = (presetId: string): { ok: boolean; message: string } => {
    const fc = normalizeFamilyChronicle(save.familyChronicle);
    const target = fc.presets?.[presetId];
    if (!target) return { ok: false, message: '프리셋을 찾을 수 없습니다.' };
    playSfx('select');
    setSave((prev) => {
      const curFc = normalizeFamilyChronicle(prev.familyChronicle);
      return {
        ...prev,
        familyChronicle: {
          ...curFc,
          activePresetId: presetId,
        },
      };
    });
    return { ok: true, message: `[${target.name}] 프리셋을 적용했습니다.` };
  };

  const handlePromoteUnionRank = (): { ok: boolean; message: string } => {
    const evalNow = evaluateFamilyUnion(save);
    if (!evalNow.nextRank) {
      return { ok: false, message: '이미 최고 유니온 등급(슈프림 유니온)입니다.' };
    }
    const fc = normalizeFamilyChronicle(save.familyChronicle);
    const cost = evalNow.nextRank.promoteCoinCost;
    if ((fc.unionCoins ?? 0) < cost) {
      return { ok: false, message: `유니온 승급에 코인 ${cost}개가 필요합니다.` };
    }
    playSfx('levelup');
    setSave((prev) => {
      const curFc = normalizeFamilyChronicle(prev.familyChronicle);
      const nextEval = evaluateFamilyUnion(prev);
      if (!nextEval.nextRank || (curFc.unionCoins ?? 0) < nextEval.nextRank.promoteCoinCost) {
        return prev;
      }
      return {
        ...prev,
        familyChronicle: {
          ...curFc,
          unionCoins: curFc.unionCoins - nextEval.nextRank.promoteCoinCost,
          promotedRank: nextEval.nextRank.rank,
        },
      };
    });
    return {
      ok: true,
      message: `[${evalNow.nextRank.title}] 승급 완료! 최대 배치 ${evalNow.nextRank.maxBoardSlots}명 · 챔피언 슬롯 ${evalNow.nextRank.championSlots}칸 개방!`,
    };
  };

  const handleUpgradeUnionArtifactCrystal = (crystalId: string): { ok: boolean; message: string } => {
    const fc = normalizeFamilyChronicle(save.familyChronicle);
    const art = fc.artifact!;
    const crys = art.crystals.find((c) => c.id === crystalId);
    if (!crys) return { ok: false, message: '아티팩트 수정을 찾을 수 없습니다.' };
    const cost = getArtifactCrystalUpgradeCost(crys.level);
    if (cost === null) return { ok: false, message: `[${crys.name}]은(는) 이미 최고 Lv.5입니다.` };
    if ((fc.unionCoins ?? 0) < cost) {
      return { ok: false, message: `아티팩트 성장에 유니온 코인 ${cost}개가 필요합니다.` };
    }
    playSfx('levelup');
    setSave((prev) => {
      const curFc = normalizeFamilyChronicle(prev.familyChronicle);
      const curArt = curFc.artifact!;
      const target = curArt.crystals.find((c) => c.id === crystalId);
      if (!target) return prev;
      const cCost = getArtifactCrystalUpgradeCost(target.level);
      if (cCost === null || (curFc.unionCoins ?? 0) < cCost) return prev;
      const nextCrystals = curArt.crystals.map((c) =>
        c.id === crystalId ? { ...c, level: Math.min(5, c.level + 1) } : c
      );
      return {
        ...prev,
        familyChronicle: {
          ...curFc,
          unionCoins: curFc.unionCoins - cCost,
          artifact: {
            ...curArt,
            level: curArt.level + 1,
            exp: curArt.exp + 100,
            crystals: nextCrystals,
          },
        },
      };
    });
    return { ok: true, message: `[${crys.name}] Lv.${crys.level + 1} 성장 완료!` };
  };

  const handleAssignUnionChampion = (
    slotIndex: number,
    heroId: string | null
  ): { ok: boolean; message: string } => {
    const evalNow = evaluateFamilyUnion(save);
    if (slotIndex < 0 || slotIndex >= evalNow.currentRank.championSlots) {
      return { ok: false, message: '유니온 등급 승급 후 개방되는 챔피언 슬롯입니다.' };
    }
    if (heroId && !save.roster[heroId]) {
      return { ok: false, message: '보유 중인 장수만 유니온 챔피언으로 지정할 수 있습니다.' };
    }
    playSfx('select');
    setSave((prev) => {
      const curFc = normalizeFamilyChronicle(prev.familyChronicle);
      const nextChamps = (curFc.champions ?? []).map((c) => {
        if (heroId && c.heroId === heroId && c.slotIndex !== slotIndex) {
          return { ...c, heroId: null };
        }
        if (c.slotIndex === slotIndex) {
          return { ...c, heroId };
        }
        return c;
      });
      return {
        ...prev,
        familyChronicle: {
          ...curFc,
          champions: nextChamps,
        },
      };
    });
    return {
      ok: true,
      message: heroId
        ? `${HERO_TEMPLATES[heroId]?.name ?? heroId}을(를) 유니온 챔피언 슬롯 ${slotIndex + 1}에 등록했습니다.`
        : `챔피언 슬롯 ${slotIndex + 1} 배치를 해제했습니다.`,
    };
  };

  const handleUpgradeUnionChampionBadge = (slotIndex: number): { ok: boolean; message: string } => {
    const fc = normalizeFamilyChronicle(save.familyChronicle);
    const slot = fc.champions?.[slotIndex];
    if (!slot || !slot.heroId) {
      return { ok: false, message: '먼저 해당 슬롯에 유니온 챔피언 장수를 배치하세요.' };
    }
    const cost = getChampionBadgeUpgradeCost(slot.badgeLevel);
    if (cost === null) return { ok: false, message: '이미 최고 휘장 단계(Lv.5)입니다.' };
    if ((fc.unionCoins ?? 0) < cost) {
      return { ok: false, message: `휘장 강화에 유니온 코인 ${cost}개가 필요합니다.` };
    }
    playSfx('levelup');
    setSave((prev) => {
      const curFc = normalizeFamilyChronicle(prev.familyChronicle);
      const curSlot = curFc.champions?.[slotIndex];
      if (!curSlot || !curSlot.heroId) return prev;
      const cCost = getChampionBadgeUpgradeCost(curSlot.badgeLevel);
      if (cCost === null || (curFc.unionCoins ?? 0) < cCost) return prev;
      const nextChamps = (curFc.champions ?? []).map((c) =>
        c.slotIndex === slotIndex ? { ...c, badgeLevel: Math.min(5, c.badgeLevel + 1) } : c
      );
      return {
        ...prev,
        familyChronicle: {
          ...curFc,
          unionCoins: curFc.unionCoins - cCost,
          champions: nextChamps,
        },
      };
    });
    return {
      ok: true,
      message: `챔피언 슬롯 ${slotIndex + 1} 휘장을 Lv.${slot.badgeLevel + 1}로 강화했습니다!`,
    };
  };

  const handleConsumeMilitaryBook = (heroId: string, grade: MilitaryBookGrade): string => {
    const h = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    const def = MILITARY_BOOK_DROPS[grade];
    if (!h || !tpl || !def) return '대상을 찾을 수 없습니다.';
    const owned = save.droppedMilitaryBooks?.[grade] ?? 0;
    if (owned <= 0) return `${def.name}가 부족합니다. 전장 승리를 통해 획득하세요.`;

    const activeCls = getHeroActiveTroopClass(h, save.inventory);
    const techExpMult = 1 + ((save.strategyTechLevels?.tech_gov_academy ?? 0) * 8) / 100;
    const boostedExpGain = Math.round(def.expGain * techExpMult);
    const outcome = applyBookExpGain(h, boostedExpGain, activeCls);
    const STAT_KO: Record<keyof CoreStats, string> = {
      str: '무력',
      int: '지력',
      ldr: '통솔',
      agi: '민첩',
    };

    playSfx(outcome.gains.length > 0 ? 'levelup' : 'select');
    setSave((prev) => {
      const curCount = prev.droppedMilitaryBooks?.[grade] ?? 0;
      const target = prev.roster[heroId];
      if (curCount <= 0 || !target) return prev;
      return {
        ...prev,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_growth'),
        droppedMilitaryBooks: {
          LOW: prev.droppedMilitaryBooks?.LOW ?? 0,
          MID: prev.droppedMilitaryBooks?.MID ?? 0,
          HIGH: prev.droppedMilitaryBooks?.HIGH ?? 0,
          LEGEND: prev.droppedMilitaryBooks?.LEGEND ?? 0,
          [grade]: curCount - 1,
        },
        roster: {
          ...prev.roster,
          [heroId]: outcome.nextHero,
        },
      };
    });

    if (outcome.gains.length > 0) {
      const gainText = outcome.gains.map((g) => `${STAT_KO[g.stat]} +${g.amount}`).join(', ');
      return `${tpl.name}에게 [${def.name}] 수련 적용! (+${boostedExpGain.toLocaleString()} EXP) → 10,000 EXP 돌파로 [${gainText}] 상승!`;
    }
    if (outcome.allCapped) {
      return `${tpl.name}의 현재 병종·등급 속성 상한에 모두 도달했습니다. 장수 승급이나 상위 병종으로 상한을 열어주세요!`;
    }
    return `${tpl.name}에게 [${def.name}] 수련 적용! (병서 EXP +${boostedExpGain.toLocaleString()} · 현재 ${(outcome.nextHero.bookExp ?? 0).toLocaleString()}/10,000)`;
  };

  const handleUpgradeGongsunSkill = (
    mode: 'ONE' | 'FAST',
    heroId = 'gongsunzan'
  ): string => {
    if (!isMasterEligibleHero(heroId)) return '명장 등급 장수만 명장 스킬을 연마할 수 있습니다.';
    const hero = save.roster[heroId];
    const hName = HERO_TEMPLATES[heroId]?.name ?? heroId;
    if (!hero) return `${hName}을(를) 아직 등용하지 않았습니다.`;
    const masterMeta = getMasterSkillMeta(heroId);
    const rank = getGongsunMasterRank(hero);
    const cap = getGongsunSkillCap(rank);
    const curLv = getGongsunMasterSkillLevel(hero);
    if (curLv >= cap) {
      return `현재 명장 등급 레벨 상한(LV.${cap})에 도달했습니다. 등급을 승급해 상한을 해방하세요.`;
    }
    const available = save.masterBooks ?? 0;

    if (mode === 'ONE') {
      const nextLv = curLv + 1;
      const cost = getGongsunSkillUpgradeCost(nextLv, heroId);
      if (available < cost) {
        return `명장비결이 부족합니다. (필요 ${cost} · 보유 ${available})`;
      }
      playSfx(nextLv % 10 === 0 ? 'combo' : 'levelup');
      setSave((prev) => {
        const curHero = prev.roster[heroId];
        if (!curHero) return prev;
        const r = getGongsunMasterRank(curHero);
        const c = getGongsunSkillCap(r);
        const lv = getGongsunMasterSkillLevel(curHero);
        if (lv >= c) return prev;
        const nLv = lv + 1;
        const nCost = getGongsunSkillUpgradeCost(nLv, heroId);
        if ((prev.masterBooks ?? 0) < nCost) return prev;
        return {
          ...prev,
          masterBooks: (prev.masterBooks ?? 0) - nCost,
          roster: {
            ...prev.roster,
            [heroId]: {
              ...curHero,
              gongsunMasterSkillLevel: nLv,
            },
          },
        };
      });
      const def = getMasterSkillLevelDef(heroId, nextLv);
      return def.isMilestonePassive
        ? `${masterMeta.name} Lv.${nextLv} 달성! (분노치 상한 +10 해금)`
        : `${masterMeta.name} Lv.${nextLv} 업그레이드 완료! (비적응 ${def.nonAdaptivePct}% / 적응 ${def.adaptivePct}%)`;
    }

    const plan = getGongsunFastUpgradePlan(hero, available);
    if (plan.levelsGained <= 0) {
      const needCost = getGongsunSkillUpgradeCost(curLv + 1, heroId);
      return `명장비결이 부족하여 빠른 업그레이드를 진행할 수 없습니다. (다음 레벨 필요 ${needCost})`;
    }
    playSfx('combo');
    setSave((prev) => {
      const curHero = prev.roster[heroId];
      if (!curHero) return prev;
      const latestPlan = getGongsunFastUpgradePlan(curHero, prev.masterBooks ?? 0);
      if (latestPlan.levelsGained <= 0) return prev;
      return {
        ...prev,
        masterBooks: (prev.masterBooks ?? 0) - latestPlan.totalBooksCost,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...curHero,
            gongsunMasterSkillLevel: latestPlan.targetLevel,
          },
        },
      };
    });
    return `${masterMeta.name} 빠른 업그레이드! Lv.${curLv} → Lv.${plan.targetLevel} (명장비결 ${plan.totalBooksCost} 소모)`;
  };

  const handlePromoteGongsunRank = (heroId = 'gongsunzan'): string => {
    if (!isMasterEligibleHero(heroId)) return '명장 등급 장수만 승급할 수 있습니다.';
    const hero = save.roster[heroId];
    const hName = HERO_TEMPLATES[heroId]?.name ?? heroId;
    if (!hero) return `${hName}을(를) 아직 등용하지 않았습니다.`;
    const curRank = getGongsunMasterRank(hero);
    const nextRankDef = getNextGongsunMasterRankDef(curRank, heroId);
    if (!nextRankDef) return `${hName} 명장 등급이 이미 최고 단계(적 2성 · LV.90)에 도달했습니다.`;

    if (nextRankDef.costType === 'SHARD') {
      const ownedShards = save.heroMaterials[heroId] ?? 0;
      if (ownedShards < nextRankDef.costCount) {
        return `${hName} 조각이 부족합니다. (필요 ${nextRankDef.costCount}개 · 보유 ${ownedShards}개)`;
      }
    } else {
      const ownedTokens = save.warlordFactionTokens ?? 0;
      if (ownedTokens < nextRankDef.costCount) {
        return `동일 진영(군) 인장이 부족합니다. (필요 ${nextRankDef.costCount}개 · 보유 ${ownedTokens}개)`;
      }
    }

    playSfx('combo');
    setSave((prev) => {
      const curHero = prev.roster[heroId];
      if (!curHero) return prev;
      const r = getGongsunMasterRank(curHero);
      const nextDef = getNextGongsunMasterRankDef(r, heroId);
      if (!nextDef) return prev;

      if (nextDef.costType === 'SHARD') {
        const shards = prev.heroMaterials[heroId] ?? 0;
        if (shards < nextDef.costCount) return prev;
        return {
          ...prev,
          heroMaterials: {
            ...prev.heroMaterials,
            [heroId]: shards - nextDef.costCount,
          },
          roster: {
            ...prev.roster,
            [heroId]: {
              ...curHero,
              gongsunMasterRank: nextDef.rank,
            },
          },
        };
      }

      const tokens = prev.warlordFactionTokens ?? 0;
      if (tokens < nextDef.costCount) return prev;
      return {
        ...prev,
        warlordFactionTokens: tokens - nextDef.costCount,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...curHero,
            gongsunMasterRank: nextDef.rank,
          },
        },
      };
    });

    return `[${nextRankDef.displayName}] 승급 완료! (스킬 상한 LV.${nextRankDef.prevSkillCap} → LV.${nextRankDef.nextSkillCap})`;
  };

  const handleResetGongsunMaster = (heroId = 'gongsunzan'): string => {
    if (!isMasterEligibleHero(heroId)) return '명장 등급 장수만 초기화할 수 있습니다.';
    const hero = save.roster[heroId];
    const hName = HERO_TEMPLATES[heroId]?.name ?? heroId;
    if (!hero) return `${hName}을(를) 아직 등용하지 않았습니다.`;
    const totals = getGongsunMasterSpentTotals(hero);
    if (totals.booksSpent === 0 && totals.shardsSpent === 0 && totals.factionTokensSpent === 0) {
      return `초기화할 ${hName} 명장 강화 내역이 없습니다.`;
    }
    playSfx('select');
    setSave((prev) => {
      const curHero = prev.roster[heroId];
      if (!curHero) return prev;
      const refund = getGongsunMasterSpentTotals(curHero);
      return {
        ...prev,
        masterBooks: (prev.masterBooks ?? 0) + refund.booksSpent,
        warlordFactionTokens: (prev.warlordFactionTokens ?? 0) + refund.factionTokensSpent,
        heroMaterials: {
          ...prev.heroMaterials,
          [heroId]: (prev.heroMaterials[heroId] ?? 0) + refund.shardsSpent,
        },
        roster: {
          ...prev.roster,
          [heroId]: {
            ...curHero,
            gongsunMasterRank: 0,
            gongsunMasterSkillLevel: 1,
          },
        },
      };
    });
    return `${hName} 명장 초기화 완료! 명장비결 +${totals.booksSpent} · ${hName} 조각 +${totals.shardsSpent} · 동일 진영(군) +${totals.factionTokensSpent} 반환`;
  };

  const handleAcquireAttrKeywords = (heroId: string, count: 1 | 10): string => {
    const hero = save.roster[heroId];
    if (!hero) return '장수를 찾을 수 없습니다.';
    const cost = count === 10 ? ATTR_KEYWORD_COST_TEN : ATTR_KEYWORD_COST_ONE;
    if (save.gold < cost) {
      return `금화가 부족합니다. (필요 ${cost} · 보유 ${save.gold})`;
    }
    const preview = rollHeroAttrKeywords(hero, count, Date.now());
    if (preview.gainedText.includes('최고치')) {
      return preview.gainedText;
    }
    playSfx(count === 10 ? 'combo' : 'levelup');
    setSave((prev) => {
      const curHero = prev.roster[heroId];
      if (!curHero || prev.gold < cost) return prev;
      const rolled = rollHeroAttrKeywords(curHero, count, Date.now() + prev.day);
      return {
        ...prev,
        gold: prev.gold - cost,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...curHero,
            attrKeywords: rolled.nextKeywords,
            attrKeywordSpendGold: (curHero.attrKeywordSpendGold ?? 0) + cost,
          },
        },
      };
    });
    return preview.gainedText;
  };

  const handleResetAttrKeywords = (heroId: string): string => {
    const hero = save.roster[heroId];
    if (!hero) return '장수를 찾을 수 없습니다.';
    const spent = hero.attrKeywordSpendGold ?? 0;
    if (spent === 0 && (hero.attrKeywords?.length ?? 0) === 0) {
      return '초기화할 속성 키워드가 없습니다.';
    }
    playSfx('select');
    setSave((prev) => {
      const curHero = prev.roster[heroId];
      if (!curHero) return prev;
      const refund = curHero.attrKeywordSpendGold ?? 0;
      return {
        ...prev,
        gold: prev.gold + refund,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...curHero,
            attrKeywords: [],
            attrKeywordSpendGold: 0,
          },
        },
      };
    });
    return `${HERO_TEMPLATES[heroId]?.name ?? heroId} 속성 키워드 초기화 완료! (금화 +${spent} 반환)`;
  };

  const handleAcquireCritTraits = (heroId: string, count: 1 | 10): string => {
    const hero = save.roster[heroId];
    if (!hero) return '장수를 찾을 수 없습니다.';
    if (areCritTraitsMaxed(hero.critTraits)) {
      return '모든 군쟁·치명타 효과가 이미 최대치(만)에 도달했습니다.';
    }
    const cost = count === 10 ? CRIT_TRAIT_COST_TEN : CRIT_TRAIT_COST_ONE;
    if (save.gold < cost) {
      return `금화가 부족합니다. (필요 ${cost} · 보유 ${save.gold})`;
    }
    const rolledPreview = rollHeroCritTraits(hero.critTraits, count, Date.now());
    if (rolledPreview.gainedCount <= 0) {
      return '모든 군쟁·치명타 효과가 이미 최대치입니다.';
    }
    playSfx(count === 10 ? 'combo' : 'levelup');
    setSave((prev) => {
      const curHero = prev.roster[heroId];
      if (!curHero || prev.gold < cost) return prev;
      const rolled = rollHeroCritTraits(curHero.critTraits, count, Date.now() + prev.day);
      if (rolled.gainedCount <= 0) return prev;
      return {
        ...prev,
        gold: prev.gold - cost,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...curHero,
            critTraits: rolled.nextCrit,
            critSpendGold: (curHero.critSpendGold ?? 0) + cost,
          },
        },
      };
    });
    return `군쟁·치명타 ${count}회 습득 완료!`;
  };

  const handleResetCritTraits = (heroId: string): string => {
    const hero = save.roster[heroId];
    if (!hero) return '장수를 찾을 수 없습니다.';
    const spent = hero.critSpendGold ?? 0;
    const hasCrit = Boolean(
      hero.critTraits &&
        ((hero.critTraits.normalCritPct ?? 0) > 0 ||
          (hero.critTraits.rangedCritPct ?? 0) > 0 ||
          (hero.critTraits.skillCritPct ?? 0) > 0 ||
          (hero.critTraits.critHealTroopsChance ?? 0) > 0 ||
          (hero.critTraits.critHealHpChance ?? 0) > 0)
    );
    if (spent === 0 && !hasCrit) {
      return '초기화할 군쟁·치명타 효과가 없습니다.';
    }
    playSfx('select');
    setSave((prev) => {
      const curHero = prev.roster[heroId];
      if (!curHero) return prev;
      const refund = curHero.critSpendGold ?? 0;
      return {
        ...prev,
        gold: prev.gold + refund,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...curHero,
            critTraits: {},
            critSpendGold: 0,
          },
        },
      };
    });
    return `${HERO_TEMPLATES[heroId]?.name ?? heroId} 치명타 초기화 완료! (금화 +${spent} 반환)`;
  };

  const handleTrainFormationDoctrine = (formationId: FormationId, booksCount: 1 | 5): string => {
    const owned = save.formationDoctrineBooks ?? 0;
    if (owned <= 0) {
      return '진법서가 부족합니다. 전투에서 승리하면 진법서를 획득할 수 있습니다.';
    }
    const curProg = getFormationDoctrineProgress(formationId, save.formationDoctrineStates);
    if (curProg.level >= MAX_FORMATION_DOCTRINE_LEVEL) {
      return `${FORMATION_DOCTRINE_DEFS[formationId]?.name ?? formationId} 진법이 이미 최고 레벨(Lv.${MAX_FORMATION_DOCTRINE_LEVEL})입니다.`;
    }
    const useCount = Math.min(booksCount, owned);
    let nextLv = curProg.level;
    let nextExp = curProg.exp + useCount * DOCTRINE_EXP_PER_BOOK;
    while (nextLv < MAX_FORMATION_DOCTRINE_LEVEL) {
      const req = getDoctrineNextLevelExp(nextLv);
      if (nextExp < req) break;
      nextExp -= req;
      nextLv += 1;
    }
    if (nextLv >= MAX_FORMATION_DOCTRINE_LEVEL) {
      nextExp = 0;
    }
    playSfx(nextLv > curProg.level ? 'combo' : 'levelup');
    setSave((prev) => {
      const prevOwned = prev.formationDoctrineBooks ?? 0;
      if (prevOwned <= 0) return prev;
      const actualUse = Math.min(booksCount, prevOwned);
      const p = getFormationDoctrineProgress(formationId, prev.formationDoctrineStates);
      if (p.level >= MAX_FORMATION_DOCTRINE_LEVEL) return prev;
      let lv = p.level;
      let exp = p.exp + actualUse * DOCTRINE_EXP_PER_BOOK;
      while (lv < MAX_FORMATION_DOCTRINE_LEVEL) {
        const req = getDoctrineNextLevelExp(lv);
        if (exp < req) break;
        exp -= req;
        lv += 1;
      }
      if (lv >= MAX_FORMATION_DOCTRINE_LEVEL) exp = 0;
      return {
        ...prev,
        formationDoctrineBooks: prevOwned - actualUse,
        formationDoctrineStates: {
          ...(prev.formationDoctrineStates ?? {}),
          [formationId]: {
            level: lv,
            exp,
            variant: p.variant ?? 0,
          },
        },
      };
    });
    const fName = FORMATION_DOCTRINE_DEFS[formationId]?.name ?? formationId;
    return nextLv > curProg.level
      ? `${fName} 진법 레벨 상승! (Lv.${curProg.level} → Lv.${nextLv})`
      : `${fName} 진법 학습 +${useCount * DOCTRINE_EXP_PER_BOOK} EXP`;
  };

  const handleCycleFormationDoctrineVariant = (formationId: FormationId): string => {
    const curProg = getFormationDoctrineProgress(formationId, save.formationDoctrineStates);
    const nextVariant = curProg.variant === 1 ? 0 : 1;
    playSfx('select');
    setSave((prev) => {
      const p = getFormationDoctrineProgress(formationId, prev.formationDoctrineStates);
      return {
        ...prev,
        formationDoctrineStates: {
          ...(prev.formationDoctrineStates ?? {}),
          [formationId]: {
            ...p,
            variant: p.variant === 1 ? 0 : 1,
          },
        },
      };
    });
    return `${FORMATION_DOCTRINE_DEFS[formationId]?.name ?? formationId} 진법 효과를 [${nextVariant === 1 ? '변형 진법' : '정석 진법'}]으로 전환했습니다.`;
  };

  const handleUnlockFormationSlot = (
    heroId: string,
    slotIdx: 0 | 1 | 2
  ): { ok: boolean; message: string } => {
    const hero = save.roster[heroId];
    if (!hero) return { ok: false, message: '장수를 찾을 수 없습니다.' };
    const tier: SkillGradeTier = slotIdx === 0 ? 'COMMON' : slotIdx === 1 ? 'ADVANCED' : 'RARE';
    const slotBag = normalizeGradeSlotItems(save.gradeSlotItems);
    if ((slotBag[tier] ?? 0) <= 0) {
      return {
        ok: false,
        message: `${GRADE_SLOT_ITEM_LABELS[tier]}이(가) 부족합니다. (필요 1개)`,
      };
    }
    const curSlots: [FormationId | null, FormationId | null, FormationId | null] =
      hero.formationAcquisitionSlots && hero.formationAcquisitionSlots.length === 3
        ? [...hero.formationAcquisitionSlots]
        : [null, null, null];
    if (curSlots[slotIdx]) {
      return { ok: false, message: `슬롯${slotIdx + 1}은 이미 개방되어 있습니다.` };
    }
    const unlocked = save.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS;
    const basePool = Array.from(
      new Set<FormationId>([
        ...DEFAULT_UNLOCKED_FORMATIONS.filter((f) => f !== 'PURSUIT'),
        ...unlocked.filter((f) => f !== 'PURSUIT' && !CITADEL_SPECIAL_FORMATIONS.includes(f)),
      ])
    );
    const availablePool = basePool.filter((f) => !curSlots.includes(f));
    const drawPool = availablePool.length > 0 ? availablePool : basePool;
    const picked = drawPool[Math.floor(Math.random() * drawPool.length)] ?? 'CRANE';

    playSfx('levelup');
    setSave((prev) => {
      const curHero = prev.roster[heroId];
      if (!curHero) return prev;
      const latestBag = normalizeGradeSlotItems(prev.gradeSlotItems);
      if ((latestBag[tier] ?? 0) <= 0) return prev;
      const nextSlots: [FormationId | null, FormationId | null, FormationId | null] =
        curHero.formationAcquisitionSlots && curHero.formationAcquisitionSlots.length === 3
          ? [...curHero.formationAcquisitionSlots]
          : [null, null, null];
      if (nextSlots[slotIdx]) return prev;
      nextSlots[slotIdx] = picked;
      const prevUnlocked = prev.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS;
      const nextUnlocked = prevUnlocked.includes(picked) ? prevUnlocked : [...prevUnlocked, picked];
      return {
        ...prev,
        unlockedFormations: nextUnlocked,
        gradeSlotItems: {
          ...latestBag,
          [tier]: Math.max(0, (latestBag[tier] ?? 0) - 1),
        },
        roster: {
          ...prev.roster,
          [heroId]: {
            ...curHero,
            formationAcquisitionSlots: nextSlots,
            formationId: picked,
          },
        },
      };
    });
    return {
      ok: true,
      message: `${HERO_TEMPLATES[heroId]?.name ?? heroId} 슬롯${slotIdx + 1} 개방! [${FORMATIONS[picked]?.name ?? picked}]을(를) 랜덤 습득했습니다. (${GRADE_SLOT_ITEM_LABELS[tier]} 1개 소모)`,
    };
  };

  const handleSetFormationAcquisitionSlot = (
    heroId: string,
    slotIdx: 0 | 1 | 2,
    fId: FormationId
  ): { ok: boolean; message: string } => {
    const hero = save.roster[heroId];
    if (!hero) return { ok: false, message: '장수를 찾을 수 없습니다.' };
    const unlocked = save.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS;
    if (fId !== 'PURSUIT' && !unlocked.includes(fId)) {
      return { ok: false, message: `${FORMATIONS[fId]?.name ?? fId} 진형을 아직 해방하지 않았습니다.` };
    }
    playSfx('select');
    setSave((prev) => {
      const curHero = prev.roster[heroId];
      if (!curHero) return prev;
      const curSlots: [FormationId | null, FormationId | null, FormationId | null] =
        curHero.formationAcquisitionSlots && curHero.formationAcquisitionSlots.length === 3
          ? [...curHero.formationAcquisitionSlots]
          : [null, null, null];
      curSlots[slotIdx] = fId;
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: {
            ...curHero,
            formationAcquisitionSlots: curSlots,
            formationId: resolveHeroEffectiveFormation({
              formationId: fId,
              extraFormationId: curHero.extraFormationId,
              formationAcquisitionSlots: curSlots,
            }),
          },
        },
      };
    });
    return {
      ok: true,
      message: `${HERO_TEMPLATES[heroId]?.name ?? heroId} 슬롯${slotIdx + 1}에 [${FORMATIONS[fId]?.name ?? fId}]을(를) 장착했습니다.`,
    };
  };

  const handlePerformInteraction = (
    heroA: string,
    heroB: string,
    action: 'SPAR' | 'DEBATE' | 'BANQUET' | 'OATH'
  ): string => {
    const key = makePairKey(heroA, heroB);
    const nameA = HERO_TEMPLATES[heroA].name;
    const nameB = HERO_TEMPLATES[heroB].name;

    if (action === 'SPAR') {
      if (save.gold < 120) return '은화가 부족합니다.';
      playSfx('hit');
      setSave((prev) => {
        const b = prev.bonds[key];
        const nextAff = Math.min(300, b.affinity + 20);
        const nextLv = (nextAff >= 220 ? 3 : nextAff >= 120 ? 2 : nextAff >= 60 ? 1 : 0) as 0 | 1 | 2 | 3;
        const hA = prev.roster[heroA];
        const hB = prev.roster[heroB];
        return {
          ...prev,
          gold: prev.gold - 120,
          dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_bond'),
          roster: {
            ...prev.roster,
            [heroA]: { ...hA, affection: Math.min(getHeroAffectionCap(heroA), (hA.affection ?? 0) + 15) },
            [heroB]: { ...hB, affection: Math.min(getHeroAffectionCap(heroB), (hB.affection ?? 0) + 15) },
          },
          bonds: { ...prev.bonds, [key]: { ...b, affinity: nextAff, level: nextLv } },
        };
      });
      return `${nameA}와(과) ${nameB}이(가) 연무장에서 비무 대련을 펼쳤습니다! (인연 +20 · 친화 +15)`;
    }

    if (action === 'DEBATE') {
      if (save.gold < 120) return '은화가 부족합니다.';
      playSfx('skill');
      setSave((prev) => {
        const b = prev.bonds[key];
        const nextAff = Math.min(300, b.affinity + 20);
        const nextLv = (nextAff >= 220 ? 3 : nextAff >= 120 ? 2 : nextAff >= 60 ? 1 : 0) as 0 | 1 | 2 | 3;
        const hA = prev.roster[heroA];
        const hB = prev.roster[heroB];
        return {
          ...prev,
          gold: prev.gold - 120,
          dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_bond'),
          roster: {
            ...prev.roster,
            [heroA]: { ...hA, affection: Math.min(getHeroAffectionCap(heroA), (hA.affection ?? 0) + 15) },
            [heroB]: { ...hB, affection: Math.min(getHeroAffectionCap(heroB), (hB.affection ?? 0) + 15) },
          },
          bonds: { ...prev.bonds, [key]: { ...b, affinity: nextAff, level: nextLv } },
        };
      });
      return `${nameA}와(과) ${nameB}이(가) 병법과 오행의 이치를 토론했습니다! (인연 +20 · 친화 +15)`;
    }

    if (action === 'BANQUET') {
      if (save.giftWine < 1) return '두강주가 부족합니다.';
      playSfx('heal');
      setSave((prev) => {
        const b = prev.bonds[key];
        const nextAff = Math.min(300, b.affinity + 45);
        const nextLv = (nextAff >= 220 ? 3 : nextAff >= 120 ? 2 : nextAff >= 60 ? 1 : 0) as 0 | 1 | 2 | 3;
        const hA = prev.roster[heroA];
        const hB = prev.roster[heroB];
        return {
          ...prev,
          giftWine: prev.giftWine - 1,
          dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_bond'),
          roster: {
            ...prev.roster,
            [heroA]: { ...hA, affection: Math.min(getHeroAffectionCap(heroA), (hA.affection ?? 0) + 28) },
            [heroB]: { ...hB, affection: Math.min(getHeroAffectionCap(heroB), (hB.affection ?? 0) + 28) },
          },
          bonds: { ...prev.bonds, [key]: { ...b, affinity: nextAff, level: nextLv } },
        };
      });
      return `${nameA}와(과) ${nameB}이(가) 두강주를 나누며 난세의 회포를 풀었습니다! (인연 +45 · 친화 +28)`;
    }

    playSfx('combo');
    setSave((prev) => {
      const b = prev.bonds[key];
      const hA = prev.roster[heroA];
      const hB = prev.roster[heroB];
      return {
        ...prev,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_bond'),
        roster: {
          ...prev.roster,
          [heroA]: { ...hA, affection: getHeroAffectionCap(heroA) },
          [heroB]: { ...hB, affection: getHeroAffectionCap(heroB) },
        },
        bonds: {
          ...prev.bonds,
          [key]: { ...b, affinity: 300, level: 3, title: '천하 결의' },
        },
      };
    });
    return `${nameA}와(과) ${nameB}이(가) 생사를 함께하는 결의를 맺었습니다! (인연 Lv.3 · 친화 MAX 달성!)`;
  };

  const handleBuyItem = (templateId: string) => {
    const tpl = ITEM_TEMPLATES[templateId];
    if (!tpl || tpl.craftOnly || tpl.rouletteOnly || tpl.rarity === 'MYTHIC') return;
    setSave((prev) => {
      if (prev.gold < tpl.price) return prev;
      playSfx('select');
      const newItem: InventoryItem = {
        instanceId: createUniqueItemInstanceId('shop'),
        templateId,
        upgradeLevel: 0,
      };
      return {
        ...prev,
        gold: prev.gold - tpl.price,
        inventory: [...prev.inventory, newItem],
      };
    });
  };

  const handleBuySupply = (type: 'MANUAL' | 'WINE' | 'STONES', qty = 1) => {
    const safeQty = Math.max(1, Math.min(200, Math.floor(qty)));
    setSave((prev) => {
      if (type === 'MANUAL' && prev.gold >= 220 * safeQty) {
        playSfx('select');
        return {
          ...prev,
          gold: prev.gold - 220 * safeQty,
          classManuals: prev.classManuals + safeQty,
        };
      }
      if (type === 'WINE' && prev.gold >= 180 * safeQty) {
        playSfx('select');
        return { ...prev, gold: prev.gold - 180 * safeQty, giftWine: prev.giftWine + safeQty };
      }
      if (type === 'STONES' && prev.gold >= 240 * safeQty) {
        playSfx('select');
        return {
          ...prev,
          gold: prev.gold - 240 * safeQty,
          refinementStones: prev.refinementStones + 3 * safeQty,
        };
      }
      return prev;
    });
  };

  const handleBuyHorseItem = (type: HorseItemType, qty = 1) => {
    const def = HORSE_ITEM_DEFS[type];
    if (!def) return;
    const safeQty = Math.max(1, Math.min(200, Math.floor(qty)));
    setSave((prev) => {
      if (prev.gold < def.price * safeQty) return prev;
      playSfx('select');
      const bag = normalizeHorseItems(prev.horseItems);
      return {
        ...prev,
        gold: prev.gold - def.price * safeQty,
        horseItems: {
          ...bag,
          [def.bagKey]: (bag[def.bagKey] ?? 0) + safeQty,
        },
      };
    });
  };

  const handleSummonHorse = () => {
    setSave((prev) => {
      const cap = getMaxStableCapacity(prev.buildings);
      if ((prev.horses ?? []).length >= cap) return prev;
      const bag = normalizeHorseItems(prev.horseItems);
      const useTicket = bag.summonTicket >= 1;
      const goldCost = 320;
      if (!useTicket && prev.gold < goldCost) return prev;
      playSfx('levelup');
      const newHorse = summonHorseFromStable(prev.buildings?.royal_stable ?? 0);
      return {
        ...prev,
        gold: useTicket ? prev.gold : prev.gold - goldCost,
        horseItems: useTicket
          ? { ...bag, summonTicket: bag.summonTicket - 1 }
          : bag,
        horses: [...(prev.horses ?? []), newHorse],
      };
    });
  };

  const handleFeedHorse = (horseId: string) => {
    setSave((prev) => {
      const bag = normalizeHorseItems(prev.horseItems);
      const list = prev.horses ?? [];
      const target = list.find((h) => h.id === horseId);
      if (!target || target.level >= MAX_HORSE_LEVEL || bag.feed < 1) return prev;
      playSfx('heal');
      return {
        ...prev,
        horseItems: { ...bag, feed: bag.feed - 1 },
        horses: list.map((h) => (h.id === horseId ? feedHorse(h, 60) : h)),
      };
    });
  };

  const handleUpgradeHorseHoof = (horseId: string) => {
    setSave((prev) => {
      const bag = normalizeHorseItems(prev.horseItems);
      const list = prev.horses ?? [];
      const target = list.find((h) => h.id === horseId);
      if (!target || bag.hoof < 1) return prev;
      const res = upgradeHorseHoof(target);
      if (!res.ok) return prev;
      playSfx('combo');
      return {
        ...prev,
        horseItems: { ...bag, hoof: bag.hoof - 1 },
        horses: list.map((h) => (h.id === horseId ? res.nextHorse : h)),
      };
    });
  };

  const handleRetrainHorseSkills = (horseId: string) => {
    setSave((prev) => {
      const bag = normalizeHorseItems(prev.horseItems);
      const list = prev.horses ?? [];
      const target = list.find((h) => h.id === horseId);
      if (!target || bag.retrainScroll < 1) return prev;
      playSfx('skill');
      return {
        ...prev,
        horseItems: { ...bag, retrainScroll: bag.retrainScroll - 1 },
        horses: list.map((h) => (h.id === horseId ? retrainHorseSkills(h) : h)),
      };
    });
  };

  const handleAssignHorse = (horseId: string, heroId: string | undefined) => {
    playSfx('select');
    setSave((prev) => {
      const list = prev.horses ?? [];
      return {
        ...prev,
        horses: assignHorseToHero(list, horseId, heroId),
      };
    });
  };

  const handleFeedHorseWithFood = (horseId: string): string => {
    if ((save.food ?? 0) < 25) return '둔전 식량 25가 필요합니다.';
    const target = (save.horses ?? []).find((h) => h.id === horseId);
    if (!target) return '군마를 찾을 수 없습니다.';
    playSfx('heal');
    setSave((prev) => {
      if ((prev.food ?? 0) < 25) return prev;
      return {
        ...prev,
        food: (prev.food ?? 0) - 25,
        horses: (prev.horses ?? []).map((h) => (h.id === horseId ? feedHorseWithFarmFood(h) : h)),
      };
    });
    return `[${target.name}] 둔전 식량 급여 완료! (체력 +45 · 컨디션 +12 · 경험치 +45)`;
  };

  const handleTrainHorseDrill = (horseId: string, drillType: 'atk' | 'def' | 'spd'): string => {
    const target = (save.horses ?? []).find((h) => h.id === horseId);
    if (!target) return '군마를 찾을 수 없습니다.';
    const preview = trainHorseDrill(target, drillType);
    if (!preview.ok) return preview.reason ?? '조련에 실패했습니다.';
    playSfx('combo');
    setSave((prev) => ({
      ...prev,
      horses: (prev.horses ?? []).map((h) => {
        if (h.id !== horseId) return h;
        const r = trainHorseDrill(h, drillType);
        return r.ok ? r.nextHorse : h;
      }),
    }));
    const label = drillType === 'atk' ? '돌격 조련' : drillType === 'def' ? '지구 조련' : '쾌속 조련';
    return `[${target.name}] ${label} 완료!`;
  };

  const handleUpgradeHorseTack = (
    horseId: string,
    slot: 'SADDLE' | 'BARDING' | 'STIRRUP'
  ): string => {
    const target = (save.horses ?? []).find((h) => h.id === horseId);
    if (!target) return '군마를 찾을 수 없습니다.';
    const curLv =
      slot === 'SADDLE'
        ? target.tack?.saddleLv ?? 0
        : slot === 'BARDING'
        ? target.tack?.bardingLv ?? 0
        : target.tack?.stirrupLv ?? 0;
    const cost = getHorseTackUpgradeCost(slot, curLv);
    if (save.gold < cost.gold || save.iron < cost.iron || (save.food ?? 0) < cost.food) {
      return `마구 강화 비용이 부족합니다. (은화 ${cost.gold} · 철광 ${cost.iron} · 식량 ${cost.food})`;
    }
    const preview = upgradeHorseTack(target, slot);
    if (!preview.ok) return preview.reason ?? '강화할 수 없습니다.';
    playSfx('levelup');
    setSave((prev) => {
      const list = prev.horses ?? [];
      const cur = list.find((h) => h.id === horseId);
      if (!cur) return prev;
      const lv =
        slot === 'SADDLE'
          ? cur.tack?.saddleLv ?? 0
          : slot === 'BARDING'
          ? cur.tack?.bardingLv ?? 0
          : cur.tack?.stirrupLv ?? 0;
      const c = getHorseTackUpgradeCost(slot, lv);
      if (prev.gold < c.gold || prev.iron < c.iron || (prev.food ?? 0) < c.food) return prev;
      const r = upgradeHorseTack(cur, slot);
      if (!r.ok) return prev;
      return {
        ...prev,
        gold: prev.gold - c.gold,
        iron: prev.iron - c.iron,
        food: Math.max(0, (prev.food ?? 0) - c.food),
        horses: list.map((h) => (h.id === horseId ? r.nextHorse : h)),
      };
    });
    return `[${target.name}] ${HORSE_TACK_DEFS[slot].name} Lv.${curLv + 1} 강화 완료!`;
  };

  const handleAscendHorse = (horseId: string): string => {
    if (save.gold < 600 || save.promotionSeals < 1) {
      return '혈통 등급 승급에는 은화 600과 공훈 인장 1개가 필요합니다.';
    }
    const preview = ascendHorseGrade(save.horses ?? [], horseId);
    if (!preview.ok) return preview.reason ?? '등급 승급할 수 없습니다.';
    playSfx('levelup');
    setSave((prev) => {
      if (prev.gold < 600 || prev.promotionSeals < 1) return prev;
      const r = ascendHorseGrade(prev.horses ?? [], horseId);
      if (!r.ok) return prev;
      return {
        ...prev,
        gold: prev.gold - 600,
        promotionSeals: prev.promotionSeals - 1,
        horses: r.nextHorses,
      };
    });
    return `군마 혈통 승급 성공! (${preview.nextGrade} 등급 달성)`;
  };

  const handleRetireHorse = (horseId: string): string => {
    const target = (save.horses ?? []).find((h) => h.id === horseId);
    if (!target) return '군마를 찾을 수 없습니다.';
    const goldBonus = 180 + target.level * 45 + target.hoofLevel * 40;
    playSfx('select');
    setSave((prev) => ({
      ...prev,
      gold: prev.gold + goldBonus,
      food: (prev.food ?? 0) + 40,
      horses: (prev.horses ?? []).filter((h) => h.id !== horseId),
    }));
    return `[${target.name}] 명예 은퇴! 은화 +${goldBonus} · 식량 +40 환급`;
  };

  const handleRecruitOktokki = (): string => {
    const cap = getMaxStableCapacity(save.buildings);
    if ((save.horses ?? []).length >= cap) {
      return `마구간 수용량(${cap}필)이 가득 찼습니다. 마정감을 증축하거나 군마를 정리하세요.`;
    }
    const bag = normalizeHorseItems(save.horseItems);
    const useTicket = bag.summonTicket >= 1;
    const goldCost = 360;
    if (!useTicket && save.gold < goldCost) {
      return `명마 [옥토끼] 영입에는 마패 1장 또는 은화 ${goldCost}이 필요합니다.`;
    }
    playSfx('levelup');
    const oktokki = createOktokkiHorse({ grade: 'NORMAL' });
    setSave((prev) => {
      const c = getMaxStableCapacity(prev.buildings);
      if ((prev.horses ?? []).length >= c) return prev;
      const b = normalizeHorseItems(prev.horseItems);
      const t = b.summonTicket >= 1;
      if (!t && prev.gold < goldCost) return prev;
      return {
        ...prev,
        gold: t ? prev.gold : prev.gold - goldCost,
        horseItems: t ? { ...b, summonTicket: b.summonTicket - 1 } : b,
        horses: [...(prev.horses ?? []), oktokki],
      };
    });
    return `월궁 명마 [옥토끼 (일반 등급)]를 마굿관에 영입했습니다! 당근·선초를 먹여 영웅 등급까지 특훈 진화시키세요.`;
  };

  const handleCreateFirstCheonma = (): string => {
    const cap = getMaxStableCapacity(save.buildings);
    if ((save.horses ?? []).length >= cap) {
      return `마구간 수용량(${cap}필)이 가득 찼습니다. 마정감을 증축하거나 군마를 정리하세요.`;
    }
    const alreadyHasCheonma = (save.horses ?? []).some((h) => h.tier === 'CHEONMA');
    if (alreadyHasCheonma) {
      return '최초의 천마 [옥토천마]는 이미 마굿관에 보유 중입니다.';
    }
    const goldCost = 750;
    if (save.gold < goldCost) {
      return `첫 천마 [옥토천마] 생성 의식에는 은화 ${goldCost}이 필요합니다.`;
    }
    const hasJuyi = Boolean(save.roster?.juyi);
    const juyiBusy = (save.horses ?? []).some((h) => h.assignedHeroId === 'juyi');
    playSfx('levelup');
    const cheonma = createFirstCheonmaHorse({
      assignedHeroId: hasJuyi && !juyiBusy ? 'juyi' : undefined,
    });
    setSave((prev) => {
      if (prev.gold < goldCost) return prev;
      if ((prev.horses ?? []).some((h) => h.tier === 'CHEONMA')) return prev;
      return {
        ...prev,
        gold: prev.gold - goldCost,
        horses: [...(prev.horses ?? []), cheonma],
      };
    });
    return hasJuyi && !juyiBusy
      ? '최초의 천마 [옥토천마(玉兎天馬)] 탄생! 국의(선등도독)에게 자동 기승되어 천마 전용 강궁 스킬이 개방되었습니다.'
      : '최초의 천마 [옥토천마(玉兎天馬)] 탄생! 장수 [국의]에게 기승시키면 전용 천마 강궁·분사 스킬이 개방됩니다.';
  };

  const handleFeedHorseSnack = (horseId: string, snackType: 'SEONCHO' | 'CARROT'): string => {
    const bag = normalizeHorseItems(save.horseItems);
    const bagKey = snackType === 'CARROT' ? 'carrot' : 'seoncho';
    const label = snackType === 'CARROT' ? '황금 당근' : '선초';
    const target = (save.horses ?? []).find((h) => h.id === horseId);
    if (!target) return '대상 군마를 찾을 수 없습니다.';
    const have = bag[bagKey] ?? 0;
    if (have <= 0) {
      return `${label}이(가) 부족합니다. 상점이나 호감도 보상에서 획득할 수 있습니다.`;
    }
    const preview = feedHorseSpecialSnack(target, snackType);
    playSfx('heal');
    setSave((prev) => {
      const b = normalizeHorseItems(prev.horseItems);
      if ((b[bagKey] ?? 0) <= 0) return prev;
      return {
        ...prev,
        horseItems: {
          ...b,
          [bagKey]: (b[bagKey] ?? 0) - 1,
        },
        horses: (prev.horses ?? []).map((h) =>
          h.id === horseId ? feedHorseSpecialSnack(h, snackType).nextHorse : h
        ),
      };
    });
    return `[${target.name}] ${label} 급여 완료! 호감도 +${preview.affinityGain} · 경험치 +${preview.expGain}`;
  };

  const handleEvolveHorse = (horseId: string): string => {
    const target = (save.horses ?? []).find((h) => h.id === horseId);
    if (!target) return '대상 군마를 찾을 수 없습니다.';
    const bag = normalizeHorseItems(save.horseItems);
    const preview = evolveHorseSpecialTraining(target, {
      daebakCoin: bag.daebakCoin ?? 0,
      gold: save.gold,
    });
    if (!preview.ok) return preview.reason ?? '특훈 진화에 실패했습니다.';
    playSfx('levelup');
    setSave((prev) => {
      const b = normalizeHorseItems(prev.horseItems);
      const cur = (prev.horses ?? []).find((h) => h.id === horseId);
      if (!cur) return prev;
      const res = evolveHorseSpecialTraining(cur, {
        daebakCoin: b.daebakCoin ?? 0,
        gold: prev.gold,
      });
      if (!res.ok) return prev;
      return {
        ...prev,
        gold: prev.gold - res.goldSpent,
        horseItems: {
          ...b,
          daebakCoin: Math.max(0, (b.daebakCoin ?? 0) - res.daebakCoinSpent),
        },
        horses: (prev.horses ?? []).map((h) => (h.id === horseId ? res.nextHorse : h)),
      };
    });
    const gradeLabel = HORSE_GRADE_META[preview.nextHorse.grade]?.label ?? preview.nextHorse.grade;
    if (preview.transformsToCheonma) {
      return `특훈 승천 대성공! [${target.name}]이(가) 최초의 천마 [옥토천마]로 각성했습니다!`;
    }
    return `[${target.name}] 특훈 진화 성공! [${gradeLabel}] 등급 달성 (신행 +${preview.nextHorse.shinhaeng ?? 0} · 관행 +${preview.nextHorse.gwanhaeng ?? 0})`;
  };

  const handleClaimHorseAffinityReward = (horseId: string, tierId: string): string => {
    const target = (save.horses ?? []).find((h) => h.id === horseId);
    if (!target) return '대상 군마를 찾을 수 없습니다.';
    const preview = claimHorseAffinityReward(target, tierId);
    if (!preview.ok || !preview.rewardTier) {
      return preview.reason ?? '보상을 수령할 수 없습니다.';
    }
    playSfx('levelup');
    setSave((prev) => {
      const cur = (prev.horses ?? []).find((h) => h.id === horseId);
      if (!cur) return prev;
      const res = claimHorseAffinityReward(cur, tierId);
      if (!res.ok || !res.rewardTier) return prev;
      const rw = res.rewardTier.rewards;
      const b = normalizeHorseItems(prev.horseItems);
      return {
        ...prev,
        gold: prev.gold + (rw.gold ?? 0),
        horseItems: {
          ...b,
          daebakCoin: (b.daebakCoin ?? 0) + (rw.daebakCoin ?? 0),
          seoncho: (b.seoncho ?? 0) + (rw.seoncho ?? 0),
          carrot: (b.carrot ?? 0) + (rw.carrot ?? 0),
          feed: (b.feed ?? 0) + (rw.feed ?? 0),
          hoof: (b.hoof ?? 0) + (rw.hoof ?? 0),
          retrainScroll: (b.retrainScroll ?? 0) + (rw.retrainScroll ?? 0),
          summonTicket: (b.summonTicket ?? 0) + (rw.summonTicket ?? 0),
        },
        horses: (prev.horses ?? []).map((h) => (h.id === horseId ? res.nextHorse : h)),
      };
    });
    return `[${target.name}] ${preview.rewardTier.title} 보상 수령 완료! (${preview.rewardTier.summary})`;
  };

  const handleSpinRoulette = (count: 1 | 10): {
    ok: boolean;
    reason?: string;
    results: RouletteSpinResult[];
    usedFeaturedItemIds: [string, string];
    nextRouletteFeaturedItemIds: [string, string];
  } => {
    const preview = rollRandomRoulette({
      count,
      gold: save.gold,
      rouletteFeaturedItemIds: save.rouletteFeaturedItemIds,
      inventory: save.inventory,
      storedSkillBooks: save.storedSkillBooks ?? {},
      gradeSlotItems: save.gradeSlotItems,
      orbBag: save.orbBag,
      droppedMilitaryBooks: save.droppedMilitaryBooks,
    });
    if (!preview.ok) {
      return {
        ok: false,
        reason: preview.reason,
        results: [],
        usedFeaturedItemIds: preview.usedFeaturedItemIds,
        nextRouletteFeaturedItemIds: preview.nextRouletteFeaturedItemIds,
      };
    }

    const hasTop = preview.results.some((r) => r.kind === 'EXCLUSIVE_ITEM' || r.isHighlight);
    playSfx(hasTop ? 'combo' : 'skill');

    const price = count === 10 ? ROULETTE_PRICES.TEN : ROULETTE_PRICES.SINGLE;
    setSave((prev) => {
      if (prev.gold < price) return prev;
      const nextInv = [...prev.inventory];
      const nextBooks = { ...(prev.storedSkillBooks ?? {}) };
      const nextGradeSlotItems = normalizeGradeSlotItems(prev.gradeSlotItems);
      const nextBag = normalizeOrbBag(prev.orbBag);
      const nextMbs = {
        LOW: prev.droppedMilitaryBooks?.LOW ?? 0,
        MID: prev.droppedMilitaryBooks?.MID ?? 0,
        HIGH: prev.droppedMilitaryBooks?.HIGH ?? 0,
        LEGEND: prev.droppedMilitaryBooks?.LEGEND ?? 0,
      };

      for (let i = 0; i < preview.results.length; i++) {
        const res = preview.results[i];
        if (res.kind === 'EXCLUSIVE_ITEM' && res.itemTemplateId) {
          nextInv.push({
            instanceId: createUniqueItemInstanceId(`rlt_${i}`),
            templateId: res.itemTemplateId,
            upgradeLevel: 0,
          });
        } else if (res.kind === 'SKILL_BOOK' && res.skillId && res.skillGrade) {
          const bk = `${res.skillId}__${res.skillGrade}`;
          nextBooks[bk] = (nextBooks[bk] ?? 0) + 1;
        } else if (res.kind === 'GRADE_SLOT_ITEM' && res.slotTier) {
          nextGradeSlotItems[res.slotTier] = (nextGradeSlotItems[res.slotTier] ?? 0) + 1;
        } else if (res.kind === 'ORB' && res.orbGrade) {
          nextBag[res.orbGrade] = (nextBag[res.orbGrade] ?? 0) + 1;
        } else if (res.kind === 'MILITARY_BOOK' && res.militaryBookGrade) {
          nextMbs[res.militaryBookGrade] = (nextMbs[res.militaryBookGrade] ?? 0) + 1;
        }
      }

      return {
        ...prev,
        gold: prev.gold - price,
        inventory: nextInv,
        storedSkillBooks: nextBooks,
        gradeSlotItems: nextGradeSlotItems,
        orbBag: nextBag,
        droppedMilitaryBooks: nextMbs,
        rouletteFeaturedItemIds: preview.nextRouletteFeaturedItemIds,
        rouletteSpinCount: (prev.rouletteSpinCount ?? 0) + count,
      };
    });

    return {
      ok: true,
      results: preview.results,
      usedFeaturedItemIds: preview.usedFeaturedItemIds,
      nextRouletteFeaturedItemIds: preview.nextRouletteFeaturedItemIds,
    };
  };

  const handleExchangeDaebakItem = (
    kind: 'JINHAE_NAMMOK' | 'PET_HERB' | 'PET_TREAT'
  ): { ok: boolean; message: string } => {
    const cost = kind === 'JINHAE_NAMMOK' ? 2500 : kind === 'PET_HERB' ? 400 : 550;
    if (save.gold < cost) {
      return { ok: false, message: `은화가 부족합니다. (${cost.toLocaleString()}은 필요)` };
    }
    playSfx('select');
    setSave((prev) => {
      if (prev.gold < cost) return prev;
      const curPets = normalizePetSystemState(prev.pets);
      if (kind === 'JINHAE_NAMMOK') {
        return {
          ...prev,
          gold: prev.gold - cost,
          jinhaeNamMokCount: (prev.jinhaeNamMokCount ?? 0) + 1,
        };
      }
      return {
        ...prev,
        gold: prev.gold - cost,
        pets: {
          ...curPets,
          herbFeedCount: curPets.herbFeedCount + (kind === 'PET_HERB' ? 3 : 0),
          treatFeedCount: curPets.treatFeedCount + (kind === 'PET_TREAT' ? 3 : 0),
        },
      };
    });
    if (kind === 'JINHAE_NAMMOK') {
      return { ok: true, message: '대박 상점에서 『진해 남목 ×1』을 교환했습니다!' };
    }
    return {
      ok: true,
      message:
        kind === 'PET_HERB'
          ? '대박 상점에서 『영수 선초 ×3』을 교환했습니다!'
          : '대박 상점에서 『영수 당근 ×3』을 교환했습니다!',
    };
  };

  const handleUpgradeJinhaeChangryong = (): string => {
    const hasShip = save.inventory.some((it) => it.templateId === 'shp_jinhae_changryong');
    if (!hasShip) {
      return '먼저 치소 공방에서 『진해창룡』을 제작해야 선착장 승급을 진행할 수 있습니다.';
    }
    if (save.jinhaeChangryongUpgraded) {
      return '진해창룡은 이미 【열공 · 병장+10】 승급이 완료되었습니다.';
    }
    if ((save.jinhaeNamMokCount ?? 0) < 1) {
      return '『진해 남목』이 부족합니다. 상점 대박 상점에서 교환할 수 있습니다.';
    }
    playSfx('levelup');
    setSave((prev) => {
      if (prev.jinhaeChangryongUpgraded || (prev.jinhaeNamMokCount ?? 0) < 1) return prev;
      if (!prev.inventory.some((it) => it.templateId === 'shp_jinhae_changryong')) return prev;
      return {
        ...prev,
        jinhaeNamMokCount: (prev.jinhaeNamMokCount ?? 0) - 1,
        jinhaeChangryongUpgraded: true,
      };
    });
    return '치소 선착장 승급 완료! 『진해창룡』이 【열공】 스킬과 【병장+10】 가호를 해금했습니다!';
  };

  const handleSelectPet = (petId: PetId) => {
    const norm = normalizePetSystemState(save.pets);
    if (!norm.pets[petId]?.unlocked) return;
    playSfx('select');
    setSave((prev) => {
      const cur = normalizePetSystemState(prev.pets);
      if (!cur.pets[petId]?.unlocked) return prev;
      return {
        ...prev,
        pets: { ...cur, activePetId: petId },
      };
    });
  };

  const handleUnlockPet = (petId: PetId): { ok: boolean; message: string } => {
    const def = PET_DEFS[petId];
    const norm = normalizePetSystemState(save.pets);
    if (norm.pets[petId]?.unlocked) {
      return { ok: false, message: `${def.name}은(는) 이미 해금되어 있습니다.` };
    }
    if (save.gold < def.unlockCostGold) {
      return { ok: false, message: `은화가 부족합니다. (${def.unlockCostGold.toLocaleString()}은 필요)` };
    }
    playSfx('levelup');
    setSave((prev) => {
      const cur = normalizePetSystemState(prev.pets);
      if (cur.pets[petId]?.unlocked || prev.gold < def.unlockCostGold) return prev;
      return {
        ...prev,
        gold: prev.gold - def.unlockCostGold,
        pets: {
          ...cur,
          activePetId: petId,
          pets: {
            ...cur.pets,
            [petId]: {
              ...cur.pets[petId],
              unlocked: true,
              level: Math.max(1, cur.pets[petId].level),
            },
          },
        },
      };
    });
    return { ok: true, message: `[${def.name}] 영수 소환 해금 완료! 전군 패시브 가호가 활성화되었습니다.` };
  };

  const handleFeedPet = (
    petId: PetId,
    feedType: 'HERB' | 'TREAT'
  ): { ok: boolean; message: string } => {
    const cur = normalizePetSystemState(save.pets);
    const preview = feedPetSnackOnState(cur, petId, feedType, save.day);
    if (!preview.ok) return { ok: false, message: preview.message };
    playSfx(preview.leveledUp ? 'levelup' : 'heal');
    setSave((prev) => {
      const latest = normalizePetSystemState(prev.pets);
      const res = feedPetSnackOnState(latest, petId, feedType, prev.day);
      if (!res.ok) return prev;
      return { ...prev, pets: res.nextState };
    });
    return { ok: true, message: preview.message };
  };

  const handleClaimPetTimedSupply = (): { ok: boolean; message: string } => {
    const cur = normalizePetSystemState(save.pets);
    const cooldownLeft = Math.max(0, 3 - (save.day - cur.lastSupplyClaimDay));
    if (cooldownLeft > 0) {
      return { ok: false, message: `정기 보급까지 ${cooldownLeft}일 남았습니다.` };
    }
    playSfx('heal');
    setSave((prev) => {
      const latest = normalizePetSystemState(prev.pets);
      if (prev.day - latest.lastSupplyClaimDay < 3) return prev;
      return {
        ...prev,
        gold: prev.gold + 150,
        pets: {
          ...latest,
          herbFeedCount: latest.herbFeedCount + 2,
          treatFeedCount: latest.treatFeedCount + 2,
          lastSupplyClaimDay: prev.day,
          dailyRemainingActions: PET_DAILY_NURTURE_LIMIT,
        },
      };
    });
    return { ok: true, message: '정기 영수 보급 수령! 은화 +150 · 선초 +2 · 당근 +2 · 돌봄 횟수 회복!' };
  };

  const handleClaimPetMilestone = (
    petId: PetId,
    tier: number
  ): { ok: boolean; message: string } => {
    const def = PET_DEFS[petId];
    const rw = PET_MILESTONE_REWARDS.find((m) => m.tier === tier);
    const cur = normalizePetSystemState(save.pets);
    const inst = cur.pets[petId];
    if (!rw || !inst?.unlocked) return { ok: false, message: '수령할 수 없는 보상입니다.' };
    if (inst.affinity < rw.requiredAffinity) {
      return { ok: false, message: `호감도 ${rw.requiredAffinity} 이상 달성 후 수령할 수 있습니다.` };
    }
    if (inst.claimedMilestoneTiers.includes(tier)) {
      return { ok: false, message: '이미 수령한 호감도 보상입니다.' };
    }
    playSfx('levelup');
    setSave((prev) => {
      const latest = normalizePetSystemState(prev.pets);
      const p = latest.pets[petId];
      if (!p?.unlocked || p.affinity < rw.requiredAffinity || p.claimedMilestoneTiers.includes(tier)) {
        return prev;
      }
      return {
        ...prev,
        gold: prev.gold + rw.gold,
        refinementStones: prev.refinementStones + rw.stones,
        jinhaeNamMokCount: (prev.jinhaeNamMokCount ?? 0) + (rw.jinhaeNamMok ?? 0),
        pets: {
          ...latest,
          herbFeedCount: latest.herbFeedCount + rw.herbs,
          treatFeedCount: latest.treatFeedCount + rw.treats,
          pets: {
            ...latest.pets,
            [petId]: {
              ...p,
              claimedMilestoneTiers: [...p.claimedMilestoneTiers, tier],
            },
          },
        },
      };
    });
    return {
      ok: true,
      message: `[${def.name}] ${rw.title} 수령! 은화 +${rw.gold} · 제련석 +${rw.stones} · 선초 +${rw.herbs} · 당근 +${rw.treats}${
        rw.jinhaeNamMok ? ` · 진해 남목 +${rw.jinhaeNamMok}` : ''
      }`,
    };
  };

  const handlePullTrainingGacha = (count: 1 | 10): {
    ok: boolean;
    reason?: string;
    results: TrainingSkillGachaResult[];
  } => {
    const preview = rollTrainingGachaToWarehouse({
      count,
      gold: save.gold,
      storedTrainingSkillBooks: save.storedTrainingSkillBooks ?? {},
    });
    if (!preview.ok) {
      return { ok: false, reason: preview.reason, results: [] };
    }
    playSfx(
      preview.results.some((r) => r.pulledGrade === 'LEGEND' || r.pulledGrade === 'S')
        ? 'combo'
        : 'levelup'
    );
    const price = count === 10 ? 1800 : 200;
    setSave((prev) => {
      if (prev.gold < price) return prev;
      const nextStored = { ...(prev.storedTrainingSkillBooks ?? {}) };
      for (const r of preview.results) {
        nextStored[r.bookKey] = (nextStored[r.bookKey] ?? 0) + 1;
      }
      return {
        ...prev,
        gold: prev.gold - price,
        storedTrainingSkillBooks: nextStored,
        trainingGachaPullCount: (prev.trainingGachaPullCount ?? 0) + count,
      };
    });
    return { ok: true, results: preview.results };
  };

  const handleUseStoredTrainingBook = (
    skillId: string,
    bookGrade: SkillBookGrade,
    targetHeroId: string
  ): string => {
    const targetHero = save.roster[targetHeroId];
    const tpl = HERO_TEMPLATES[targetHeroId];
    const sk = SKILLS[skillId];
    if (!targetHero || !tpl || !sk) return '전수할 장수 또는 연무장 스킬을 찾을 수 없습니다.';
    const res = applyStoredTrainingBookToHero({
      hero: targetHero,
      skillId,
      bookGrade,
      storedTrainingSkillBooks: save.storedTrainingSkillBooks ?? {},
    });
    if (!res.ok) return res.reason ?? '연무장 비서 전수에 실패했습니다.';

    playSfx(res.newLevel >= 5 ? 'combo' : 'levelup');
    setSave((prev) => {
      const h = prev.roster[targetHeroId];
      if (!h) return prev;
      const latest = applyStoredTrainingBookToHero({
        hero: h,
        skillId,
        bookGrade,
        storedTrainingSkillBooks: prev.storedTrainingSkillBooks ?? {},
      });
      if (!latest.ok) return prev;
      return {
        ...prev,
        storedTrainingSkillBooks: latest.nextStoredTrainingSkillBooks,
        roster: {
          ...prev.roster,
          [targetHeroId]: latest.nextHero,
        },
      };
    });

    const newLabel = getSkillGradeBadgeLabel(res.newLevel);
    if (res.outcome === 'NEW') {
      return `${tpl.name}에게 연무장 비전 [${sk.name}] (${getSkillBookGradeLabel(bookGrade)}) 습득 완료! (${newLabel})`;
    }
    const prevLabel = getSkillGradeBadgeLabel(res.prevLevel);
    return `${tpl.name}의 연무장 비전 [${sk.name}] 중복 강화! (${prevLabel} → ${newLabel})`;
  };

  const handleDrawTrainingSkillChoices = (
    heroId: string
  ): {
    ok: boolean;
    reason?: string;
    choices: TrainingSkillChoiceOption[];
  } => {
    const targetHero = save.roster[heroId];
    if (!targetHero) {
      return { ok: false, reason: '대상 장수를 찾을 수 없습니다.', choices: [] };
    }
    const res = drawTrainingSkillChoices({
      hero: targetHero,
      gold: save.gold,
      trainingTokens: save.trainingTokens ?? 0,
    });
    if (!res.ok) {
      return { ok: false, reason: res.reason, choices: [] };
    }
    playSfx('skill');
    setSave((prev) => {
      if (
        prev.gold < TRAINING_SKILL_DRAW_COST.gold ||
        (prev.trainingTokens ?? 0) < TRAINING_SKILL_DRAW_COST.trainingTokens
      ) {
        return prev;
      }
      return {
        ...prev,
        gold: prev.gold - TRAINING_SKILL_DRAW_COST.gold,
        trainingTokens: (prev.trainingTokens ?? 0) - TRAINING_SKILL_DRAW_COST.trainingTokens,
        trainingGachaPullCount: (prev.trainingGachaPullCount ?? 0) + 1,
      };
    });
    return { ok: true, choices: res.choices };
  };

  const handleConfirmTrainingSkillChoice = (
    heroId: string,
    choice: TrainingSkillChoiceOption
  ): { ok: boolean; message: string } => {
    const targetHero = save.roster[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    const sk = SKILLS[choice.skillId];
    if (!targetHero || !tpl || !sk) {
      return { ok: false, message: '습득할 장수 또는 스킬 정보를 찾을 수 없습니다.' };
    }
    const preview = confirmTrainingSkillChoice({ hero: targetHero, choice });
    if (!preview.ok) {
      return { ok: false, message: preview.reason ?? '연무장 스킬 습득에 실패했습니다.' };
    }
    playSfx(choice.initialLevel >= 5 ? 'combo' : 'levelup');
    setSave((prev) => {
      const latestHero = prev.roster[heroId];
      if (!latestHero) return prev;
      const latest = confirmTrainingSkillChoice({ hero: latestHero, choice });
      if (!latest.ok) return prev;
      return {
        ...prev,
        roster: {
          ...prev.roster,
          [heroId]: latest.nextHero,
        },
      };
    });
    const gradeLabel = getSkillGradeBadgeLabel(choice.initialLevel);
    return {
      ok: true,
      message: `${tpl.name}에게 연무장 비전 [${sk.name}] (${gradeLabel}) 직접 전수 완료!`,
    };
  };

  const handleProduceCitadelOrbs = (
    count: number
  ): { ok: boolean; rolledGrades: OrbGrade[]; reason?: string } => {
    const safeCount = Math.max(1, Math.min(999, Math.floor(count)));
    const res = produceCitadelOrbs({
      count: safeCount,
      gold: save.gold,
      wood: save.wood,
      iron: save.iron,
      stone: save.stone,
      buildings: save.buildings,
      orbBag: save.orbBag,
    });
    if (!res.ok) {
      return { ok: false, rolledGrades: [], reason: res.reason };
    }
    const hasHigh = res.rolledGrades.some(
      (g) => g === 'EPIC' || g === 'LEGENDARY' || g === 'MYTHIC'
    );
    playSfx(hasHigh ? 'levelup' : 'skill');

    const needGold = ORB_CITADEL_CRAFT_COST.gold * safeCount;
    const needWood = ORB_CITADEL_CRAFT_COST.wood * safeCount;
    const needIron = ORB_CITADEL_CRAFT_COST.iron * safeCount;
    const needStone = ORB_CITADEL_CRAFT_COST.stone * safeCount;
    const summaryText = res.rolledGrades.slice(0, 5).map((g) => ORB_DEFS[g].name).join(', ');

    setSave((prev) => {
      if (
        prev.gold < needGold ||
        prev.wood < needWood ||
        prev.iron < needIron ||
        prev.stone < needStone
      ) {
        return prev;
      }
      const nextBag = normalizeOrbBag(prev.orbBag);
      for (const g of res.rolledGrades) {
        nextBag[g] += 1;
      }
      return {
        ...prev,
        gold: prev.gold - needGold,
        wood: prev.wood - needWood,
        iron: prev.iron - needIron,
        stone: prev.stone - needStone,
        orbBag: nextBag,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_citadel'),
        citadelChronicle: appendCitadelChronicle(
          prev.citadelChronicle,
          prev.day,
          `성혼보주 연성 (${safeCount}회)`,
          `연성단에서 [${summaryText}${res.rolledGrades.length > 5 ? ` 외 ${res.rolledGrades.length - 5}개` : ''}] 보주를 획득했습니다.`,
          hasHigh ? 'GOOD' : 'INFO'
        ),
      };
    });

    return { ok: true, rolledGrades: res.rolledGrades };
  };

  const handleUseOrbOnHero = (
    heroId: string,
    grade: OrbGrade,
    stat: keyof CoreStats,
    count = 1
  ): { ok: boolean; gain: number; usedCount?: number; reason?: string } => {
    const targetHero = save.roster[heroId];
    if (!targetHero) {
      return { ok: false, gain: 0, reason: '대상 장수를 찾을 수 없습니다.' };
    }
    const res = applyOrbToHero({
      hero: targetHero,
      grade,
      stat,
      orbBag: save.orbBag,
      count,
    });
    if (!res.ok) {
      return { ok: false, gain: 0, reason: res.reason };
    }
    playSfx(res.usedCount >= 3 ? 'combo' : 'levelup');
    setSave((prev) => {
      const latestHero = prev.roster[heroId];
      if (!latestHero) return prev;
      const latest = applyOrbToHero({
        hero: latestHero,
        grade,
        stat,
        orbBag: prev.orbBag,
        count,
      });
      if (!latest.ok) return prev;
      const curDrills = normalizeDailyTrainingDrills(prev.dailyTrainingDrills);
      return {
        ...prev,
        orbBag: latest.nextOrbBag,
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_growth'),
        dailyTrainingDrills: {
          ...curDrills,
          upgradesDone: curDrills.upgradesDone + 1,
        },
        roster: {
          ...prev.roster,
          [heroId]: latest.nextHero,
        },
      };
    });
    return { ok: true, gain: res.gain, usedCount: res.usedCount };
  };

  const handleUseStoredSkillBook = (
    skillId: string,
    bookGrade: SkillBookGrade,
    targetHeroId: string
  ): string => {
    const targetHero = save.roster[targetHeroId];
    const tpl = HERO_TEMPLATES[targetHeroId];
    const sk = SKILLS[skillId];
    if (!targetHero || !tpl || !sk) return '전수할 장수 또는 스킬을 찾을 수 없습니다.';

    const res = applyStoredSkillBookToHero({
      hero: targetHero,
      skillId,
      bookGrade,
      storedSkillBooks: save.storedSkillBooks ?? {},
      inventory: save.inventory,
    });
    if (!res.ok) return res.reason ?? '스킬 전수에 실패했습니다.';

    playSfx(res.newLevel >= 5 ? 'combo' : 'levelup');
    setSave((prev) => {
      const h = prev.roster[targetHeroId];
      if (!h) return prev;
      const latest = applyStoredSkillBookToHero({
        hero: h,
        skillId,
        bookGrade,
        storedSkillBooks: prev.storedSkillBooks ?? {},
        inventory: prev.inventory,
      });
      if (!latest.ok) return prev;
      return {
        ...prev,
        storedSkillBooks: latest.nextStoredSkillBooks,
        roster: {
          ...prev.roster,
          [targetHeroId]: latest.nextHero,
        },
      };
    });

    const newLabel = getSkillGradeBadgeLabel(res.newLevel);
    if (res.outcome === 'NEW') {
      return `${tpl.name}에게 [${sk.name}] (${getSkillBookGradeLabel(bookGrade)}) 전수 완료! (${newLabel} 습득)`;
    }
    const prevLabel = getSkillGradeBadgeLabel(res.prevLevel);
    return `${tpl.name}의 [${sk.name}] 중복 승급! (${prevLabel} → ${newLabel})`;
  };

  const handleDismantleSkillBook = (
    skillId: string,
    bookGrade: SkillBookGrade,
    count = 1
  ): string => {
    const sk = SKILLS[skillId];
    const res = dismantleStoredSkillBook({
      storedSkillBooks: save.storedSkillBooks ?? {},
      skillId,
      grade: bookGrade,
      count,
    });
    if (!res.ok) return res.reason ?? '분해할 수 없습니다.';

    playSfx('select');
    setSave((prev) => {
      const latest = dismantleStoredSkillBook({
        storedSkillBooks: prev.storedSkillBooks ?? {},
        skillId,
        grade: bookGrade,
        count,
      });
      if (!latest.ok) return prev;
      return {
        ...prev,
        storedSkillBooks: latest.nextStoredSkillBooks,
        dismantledSkillFragments: (prev.dismantledSkillFragments ?? 0) + latest.fragmentsGained,
      };
    });

    return `[${sk?.name ?? skillId}] (${getSkillBookGradeLabel(bookGrade)}) ${res.dismantledCount}권 분해 → ${SKILL_FRAGMENT_NAME} +${res.fragmentsGained}개 획득!`;
  };

  const handleDismantleAllNonLegendBooks = (): string => {
    const res = dismantleAllNonLegendSkillBooks(save.storedSkillBooks ?? {});
    if (res.dismantledCount <= 0) {
      return '분해 가능한 전설 미만 스킬 비서가 없습니다.';
    }
    playSfx('select');
    setSave((prev) => {
      const latest = dismantleAllNonLegendSkillBooks(prev.storedSkillBooks ?? {});
      if (latest.dismantledCount <= 0) return prev;
      return {
        ...prev,
        storedSkillBooks: latest.nextStoredSkillBooks,
        dismantledSkillFragments: (prev.dismantledSkillFragments ?? 0) + latest.fragmentsGained,
      };
    });
    return `전설 미만 비서 ${res.dismantledCount}권 일괄 분해 완료! (${SKILL_FRAGMENT_NAME} +${res.fragmentsGained}개)`;
  };

  const handleConvertSkillFragments = (): {
    ok: boolean;
    message: string;
    skillId?: string;
    grade?: SkillBookGrade;
  } => {
    const res = convertFragmentsToRandomSkillBook({
      fragments: save.dismantledSkillFragments ?? 0,
      storedSkillBooks: save.storedSkillBooks ?? {},
    });
    if (!res.ok || !res.skillId || !res.grade) {
      return { ok: false, message: res.reason ?? `${SKILL_FRAGMENT_NAME}이 부족합니다.` };
    }
    playSfx(res.grade === 'LEGEND' || res.grade === 'S' ? 'combo' : 'levelup');
    setSave((prev) => ({
      ...prev,
      dismantledSkillFragments: Math.max(0, (prev.dismantledSkillFragments ?? 0) - 10),
      storedSkillBooks: {
        ...(prev.storedSkillBooks ?? {}),
        [res.bookKey!]: ((prev.storedSkillBooks ?? {})[res.bookKey!] ?? 0) + 1,
      },
    }));
    return {
      ok: true,
      message: `${SKILL_FRAGMENT_NAME} 10개 변환 성공! [${res.skillName}] (${getSkillBookGradeLabel(res.grade)}) 창고 보관 완료!`,
      skillId: res.skillId,
      grade: res.grade,
    };
  };

  const applyAdvanceDayState = (prev: GameSaveState): GameSaveState => {
    const nextDay = prev.day + 1;
    const policyId = prev.citadelPolicy ?? 'BALANCED';
    const buffs = getCastleGlobalBuffs(prev.buildings, {
      assignments: prev.citadelAssignments,
      roster: prev.roster,
      councilStrategistId: prev.citadelCouncilStrategistId,
      publicOrder: prev.citadelPublicOrder,
      popularSupport: prev.citadelPopularSupport,
      day: prev.day,
      policyId,
      strategyTechLevels: prev.strategyTechLevels,
      conqueredProvinceIds: prev.conqueredProvinceIds,
      threeExcellencies: prev.threeExcellencies,
      gukgiBenefitLevels: prev.gukgiBenefitLevels,
    });
    const prevBooks = prev.droppedMilitaryBooks ?? { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 };
    const keepHero = prev.citadelAssignments?.grand_citadel
      ? prev.roster[prev.citadelAssignments.grand_citadel]
      : undefined;
    const keepEff = keepHero ? getBuildingOfficerSynergy('grand_citadel', keepHero).efficiencyPct : 0;
    const orderRecovery = keepEff > 0 ? Math.max(1, Math.floor(keepEff / 20)) : -1;
    const cathedralBonus = Math.floor((prev.buildings.cathedral ?? 0) / 2);
    const granarySupportBonus = Math.floor((prev.buildings.granary_mill ?? 0) / 3);
    const policyStabilityDelta = policyId === 'DEVOTION' ? 3 : policyId === 'BALANCED' ? 1 : policyId === 'INDUSTRIAL' ? -1 : 0;
    const peaceStabilityBonus =
      ((prev.strategyTechLevels?.tech_gov_peace ?? 0) +
        (prev.strategyTechLevels?.tech_gov_composure ?? 0)) *
      2;
    const seasonInfo = getCitadelSeason(nextDay);
    const springSupportBonus = seasonInfo.season === 'SPRING' ? 2 : 0;
    const winterOrderBonus = seasonInfo.season === 'WINTER' ? 2 : 0;
    const stanceDef = getCitadelReadinessStanceDef(prev.citadelReadinessStance);
    const nextOrder = Math.max(
      25,
      Math.min(
        100,
        (prev.citadelPublicOrder ?? 75) +
          orderRecovery +
          winterOrderBonus +
          cathedralBonus +
          policyStabilityDelta +
          peaceStabilityBonus +
          stanceDef.dailyOrderDelta
      )
    );
    const nextSupport = Math.max(
      25,
      Math.min(
        100,
        (prev.citadelPopularSupport ?? 75) +
          springSupportBonus +
          cathedralBonus +
          granarySupportBonus +
          policyStabilityDelta +
          peaceStabilityBonus +
          stanceDef.dailySupportDelta
      )
    );
    const conqueredIds = prev.conqueredProvinceIds ?? [];
    const provinceTurn = resolveProvinceDailyTurn({
      conqueredProvinceIds: conqueredIds,
      provinceStates: prev.provinceStates,
      rebelliousProvinceIds: prev.rebelliousProvinceIds,
      citadelOrderBonus:
        (prev.strategyTechLevels?.tech_gov_peace ?? 0) +
        (prev.strategyTechLevels?.tech_gov_composure ?? 0),
      seedDay: nextDay,
    });
    const mergedProvinceStatesRaw: Record<string, ProvinceControlState> = {};
    for (const [pid, st] of Object.entries(provinceTurn.nextStates)) {
      const oldSt = prev.provinceStates?.[pid];
      mergedProvinceStatesRaw[pid] = {
        ...(oldSt ?? {}),
        ...st,
      };
    }
    const normalizedExtendedProvinces = normalizeExtendedProvinceStates(
      provinceTurn.nextConqueredIds,
      mergedProvinceStatesRaw,
      prev.roster
    );
    const tribute = getTotalDailyTribute(
      provinceTurn.nextConqueredIds,
      normalizedExtendedProvinces,
      provinceTurn.nextRebelliousIds
    );
    const dailyWorkshop = getDailyWorkshopMaterialYields(prev.buildings);
    const nextWorkshopMats: Partial<Record<CitadelWorkshopMaterialId, number>> = {
      ...(prev.citadelWorkshopMaterials ?? {}),
    };
    const workshopParts: string[] = [];
    for (const mat of CITADEL_WORKSHOP_MATERIALS) {
      const gain = dailyWorkshop[mat.id] ?? 0;
      if (gain > 0) {
        nextWorkshopMats[mat.id] = (nextWorkshopMats[mat.id] ?? 0) + gain;
        workshopParts.push(`${mat.name} +${gain}`);
      }
    }
    const dipAdvance = advanceDiplomacyOnNewDay(prev.diplomacy, nextDay);
    const nextGold = Math.max(
      0,
      prev.gold + buffs.dailyGold + tribute.gold + dipAdvance.tributeGold - stanceDef.dailyGoldCost
    );
    const academyLv = prev.buildings.war_academy ?? 0;
    const unionEvalForDay = evaluateFamilyUnion(prev);
    const nextFamilyChronicle = (() => {
      const curFc = normalizeFamilyChronicle(prev.familyChronicle);
      const passiveExp = academyLv > 0 ? 20 * academyLv : 0;
      const updatedChildren: Record<string, FamilyChildState> = {};
      for (const [cid, ch] of Object.entries(curFc.children ?? {})) {
        if (!ch.unlocked || passiveExp <= 0) {
          updatedChildren[cid] = ch;
          continue;
        }
        let nextLv = Math.max(1, ch.level);
        let nextExp = (ch.exp ?? 0) + passiveExp;
        while (nextLv < 30 && nextExp >= 100 + nextLv * 30) {
          nextExp -= 100 + nextLv * 30;
          nextLv += 1;
        }
        const nextStudyExp = (ch.citadelStudyExp ?? 0) + passiveExp;
        updatedChildren[cid] = {
          ...ch,
          level: nextLv,
          exp: nextExp,
          citadelStudyExp: nextStudyExp,
          scholarRank: Math.min(5, Math.floor(nextStudyExp / 160)),
        };
      }
      return {
        ...curFc,
        children: updatedChildren,
        pendingRaidCoins: (curFc.pendingRaidCoins ?? 0) + unionEvalForDay.dailyRaidCoins,
        lastUnionSettleDay: nextDay,
      };
    })();

    const baseNextSave: GameSaveState = {
      ...prev,
      day: nextDay,
      canAdvanceDay: false,
      gold: nextGold,
      food: (prev.food ?? 0) + (buffs.dailyFood ?? 0) + dipAdvance.tributeFood,
      herbs: (prev.herbs ?? 0) + (buffs.dailyHerbs ?? 0),
      wood: prev.wood + buffs.dailyWood + tribute.wood + dipAdvance.tributeWood,
      iron: prev.iron + buffs.dailyIron + tribute.iron,
      stone: prev.stone + buffs.dailyStone + tribute.stoneMat,
      fame: prev.fame + tribute.fame,
      recruitTickets: prev.recruitTickets + 1,
      promotionSeals: prev.promotionSeals + 2 + tribute.seals,
      masterBooks: (prev.masterBooks ?? 0) + 80 + tribute.masterBooks,
      citadelWorkshopMaterials: nextWorkshopMats,
      citadelAffairsUsed: {},
      citadelCouncilUsed: {},
      citadelFacilityOpsUsed: {},
      citadelActiveIncidentId: CITADEL_RPG_INCIDENTS[nextDay % CITADEL_RPG_INCIDENTS.length].id,
      citadelIncidentResolvedToday: false,
      citadelTaxLevyUsedToday: false,
      citadelReliefUsedToday: false,
      citadelDefenseDoneToday: false,
      citadelDiplomacyUsedToday: false,
      dailySweepsUsed: 0,
      worldBossAttemptsToday: 0,
      duelDailyWinsToday: 0,
      pendingImperialEventId: pickNextImperialEventId(nextDay),
      dailyQuests: createEmptyDailyQuestState(),
      dailyTrainingDrills: createEmptyDailyTrainingDrills(),
      pets: {
        ...normalizePetSystemState(prev.pets),
        dailyRemainingActions: PET_DAILY_NURTURE_LIMIT,
      },
      citadelPublicOrder: nextOrder,
      citadelPopularSupport: nextSupport,
      conqueredProvinceIds: provinceTurn.nextConqueredIds,
      provinceStates: normalizedExtendedProvinces,
      rebelliousProvinceIds: provinceTurn.nextRebelliousIds,
      familyChronicle: nextFamilyChronicle,
      diplomacy: dipAdvance.nextDiplomacy,
      citadelChronicle: appendCitadelChronicle(
        prev.citadelChronicle,
        nextDay,
        `제 ${nextDay}일 · ${seasonInfo.calendarText} (${seasonInfo.hanja})`,
        `일일 세수·자재·군량(+${buffs.dailyFood ?? 0}) 보급이 결산되고 치소 시설 가동·돌발 사건·일일 군무·외교 협상 횟수가 갱신되었습니다.${
          stanceDef.id !== 'NORMAL_GARRISON' ? ` [군령: ${stanceDef.name}]` : ''
        }${
          conqueredIds.length > 0 ? ` 영토 ${conqueredIds.length}주 조공(은화 +${tribute.gold}) 수납` : ''
        }${
          provinceTurn.rebelledProvinceNames.length > 0
            ? ` · [경고] 반란 발생(${provinceTurn.rebelledProvinceNames.join(', ')})`
            : ''
        }${
          dipAdvance.tributeGold > 0
            ? ` · 외교 조약 지원(은화 +${dipAdvance.tributeGold}, 군량 +${dipAdvance.tributeFood})`
            : ''
        }${
          workshopParts.length > 0 ? ` · 치소 공방 수급: ${workshopParts.join(', ')}` : ''
        }`,
        provinceTurn.rebelledProvinceNames.length > 0 ? 'WARN' : 'INFO'
      ),
      droppedMilitaryBooks: {
        ...prevBooks,
        LOW: (prevBooks.LOW ?? 0) + buffs.dailyBooks,
      },
      missionsSeed: prev.missionsSeed + 1,
    };
    const dispatchOutcome = resolveCitadelDispatchesOnAdvanceDay(baseNextSave);
    let finalNextSave = dispatchOutcome.nextSave;
    if (dispatchOutcome.summaryLines.length > 0) {
      finalNextSave = {
        ...finalNextSave,
        citadelChronicle: appendCitadelChronicle(
          finalNextSave.citadelChronicle,
          nextDay,
          `군현 파견 회군 결산 (${dispatchOutcome.summaryLines.length}건)`,
          dispatchOutcome.summaryLines.join(' | '),
          'GOOD'
        ),
      };
    }

    const integratedTurn = applyIntegratedGovernanceTurnStep({
      save: finalNextSave,
      nextDay,
      alreadyPaidCitadelGold: buffs.dailyGold + tribute.gold + dipAdvance.tributeGold - stanceDef.dailyGoldCost,
      alreadyPaidCitadelFood: (buffs.dailyFood ?? 0) + dipAdvance.tributeFood,
      alreadyPaidWood: buffs.dailyWood + tribute.wood + dipAdvance.tributeWood,
      alreadyPaidIron: buffs.dailyIron + tribute.iron,
      alreadyPaidStone: buffs.dailyStone + tribute.stoneMat,
      alreadyPaidHerbs: buffs.dailyHerbs ?? 0,
      rebelledProvinceNames: provinceTurn.rebelledProvinceNames,
    });
    finalNextSave = integratedTurn.nextSave;
    const ledger = integratedTurn.ledger;
    if (ledger.jobGrowthEvents.length > 0 || ledger.shortageWarnings.length > 0) {
      const growthMsg =
        ledger.jobGrowthEvents.length > 0
          ? `직무 성장: ${ledger.jobGrowthEvents.slice(0, 3).join(' / ')}`
          : '';
      const warnMsg =
        ledger.shortageWarnings.length > 0
          ? `경고: ${ledger.shortageWarnings[0]}`
          : '';
      finalNextSave = {
        ...finalNextSave,
        citadelChronicle: appendCitadelChronicle(
          finalNextSave.citadelChronicle,
          nextDay,
          `국가 수지 · 내정 결산 (순은화 ${ledger.netGold >= 0 ? '+' : ''}${ledger.netGold}, 순군량 ${ledger.netFood >= 0 ? '+' : ''}${ledger.netFood})`,
          [growthMsg, warnMsg].filter(Boolean).join(' | ') || '국가 경제와 군정 보급이 정상 결산되었습니다.',
          ledger.shortageWarnings.length > 0 ? 'WARN' : 'GOOD'
        ),
      };
    }
    // 군현 성채 도독부 일일 운영비 정산 · 관직 장수 육성 · 자동 방어전 시뮬레이션
    const castleTurn = applyCastlesDailyTurn(finalNextSave, nextDay);
    finalNextSave = castleTurn.nextSave;
    if (castleTurn.summaryLines.length > 0 || castleTurn.autoBattlesCount > 0) {
      finalNextSave = {
        ...finalNextSave,
        citadelChronicle: appendCitadelChronicle(
          finalNextSave.citadelChronicle,
          nextDay,
          `성채 도독부 결산 (순수지 ${castleTurn.netGoldTotal >= 0 ? '+' : ''}${castleTurn.netGoldTotal}은 · 자동방어 ${castleTurn.autoBattlesCount}건)`,
          castleTurn.summaryLines.slice(0, 4).join(' / ') || '장악 성 운영비 정산 및 배속 장수 육성이 완료되었습니다.',
          castleTurn.summaryLines.some((s) => s.includes('패배') || s.includes('적자') || s.includes('부족'))
            ? 'WARN'
            : 'GOOD'
        ),
      };
    }

    // 생활목장 · 축산 · 생존 요리 일일 결산(계절 부패 · 아기 가축 성장 · 생산)
    const homesteadTurn = applyHomesteadDailyTurn(finalNextSave, nextDay);
    finalNextSave = homesteadTurn.nextSave;
    if (homesteadTurn.summary) {
      finalNextSave = {
        ...finalNextSave,
        citadelChronicle: appendCitadelChronicle(
          finalNextSave.citadelChronicle,
          nextDay,
          '생활목장 · 생존 결산',
          homesteadTurn.summary,
          homesteadTurn.summary.includes('질병') || homesteadTurn.summary.includes('부패')
            ? 'WARN'
            : 'GOOD'
        ),
      };
    }

    finalNextSave = {
      ...finalNextSave,
      regionalTrendHistory: appendRegionalTrendSnapshot(finalNextSave),
    };

    return finalNextSave;
  };

  const handleAdvanceDay = () => {
    if (!save.canAdvanceDay) return;
    playSfx('heal');
    setSave((prev) => {
      if (!prev.canAdvanceDay) return prev;
      return applyAdvanceDayState(prev);
    });
    setShowEventModal(true);
  };

  // ===== 군현 성채 도독부(장악 성 관리 · 관직 육성 · 방어전 시뮬) 핸들러 =====
  const handleAssignCastleRole = (
    provinceId: string,
    roleId: import('./types/game').CastleRoleId,
    heroId: string | null
  ): string => {
    const res = assignCastleRoleOnSave(save, provinceId, roleId, heroId);
    if (res.ok) {
      playSfx('select');
      setSave((prev) => assignCastleRoleOnSave(prev, provinceId, roleId, heroId).nextSave);
    }
    return res.message;
  };

  const handleAutoAssignCastleRoles = (provinceId: string): string => {
    const res = autoAssignCastleRolesOnSave(save, provinceId);
    if (res.ok) {
      playSfx('select');
      setSave((prev) => autoAssignCastleRolesOnSave(prev, provinceId).nextSave);
    }
    return res.message;
  };

  const handleUpgradeCastleFacility = (
    provinceId: string,
    facilityKey: import('./types/game').CastleFacilityKey
  ): string => {
    const res = upgradeCastleFacilityOnSave(save, provinceId, facilityKey);
    if (res.ok) {
      playSfx('levelup');
      setSave((prev) => upgradeCastleFacilityOnSave(prev, provinceId, facilityKey).nextSave);
    }
    return res.message;
  };

  const handleRecruitCastleTroops = (provinceId: string, amount: number): string => {
    const res = recruitCastleTroopsOnSave(save, provinceId, amount);
    if (res.ok) {
      playSfx('select');
      setSave((prev) => recruitCastleTroopsOnSave(prev, provinceId, amount).nextSave);
    }
    return res.message;
  };

  const handleTrainCastleTroops = (provinceId: string, mode: 'DRILL' | 'FEAST'): string => {
    const res = trainCastleTroopsOnSave(save, provinceId, mode);
    if (res.ok) {
      playSfx(mode === 'DRILL' ? 'skill' : 'heal');
      setSave((prev) => trainCastleTroopsOnSave(prev, provinceId, mode).nextSave);
    }
    return res.message;
  };

  const handleRepairCastleWall = (provinceId: string): string => {
    const res = repairCastleWallOnSave(save, provinceId);
    if (res.ok) {
      playSfx('heal');
      setSave((prev) => repairCastleWallOnSave(prev, provinceId).nextSave);
    }
    return res.message;
  };

  const handleTransferCastleSupply = (
    provinceId: string,
    resource: keyof import('./types/game').CastleWarehouseStock,
    direction: 'TO_CASTLE' | 'TO_CITADEL',
    amount: number
  ): string => {
    const res = transferCastleSupplyOnSave(save, provinceId, resource, direction, amount);
    if (res.ok) {
      playSfx('select');
      setSave((prev) => transferCastleSupplyOnSave(prev, provinceId, resource, direction, amount).nextSave);
    }
    return res.message;
  };

  const handlePerformCastleDuty = (provinceId: string): string => {
    const res = performCastleOfficerDutyOnSave(save, provinceId);
    if (res.ok) {
      playSfx('levelup');
      setSave((prev) => performCastleOfficerDutyOnSave(prev, provinceId).nextSave);
    }
    return res.message;
  };

  const handleRunCastleDefenseSim = (provinceId: string) => {
    const res = runCastleDefenseSimulationOnSave(save, provinceId);
    if (res.ok) {
      playSfx(res.result?.victory ? 'levelup' : 'hit');
      setSave(res.nextSave);
    }
    return { message: res.message, result: res.result };
  };

  const handleToggleCastleAutoDefend = (provinceId: string): string => {
    const res = toggleCastleAutoDefendOnSave(save, provinceId);
    if (res.ok) {
      playSfx('select');
      setSave((prev) => toggleCastleAutoDefendOnSave(prev, provinceId).nextSave);
    }
    return res.message;
  };

  const handleScoutCastleThreat = (provinceId: string): string => {
    const res = scoutCastleThreatOnSave(save, provinceId);
    if (res.ok) {
      playSfx('scroll_open');
      setSave(res.nextSave);
    }
    return res.message;
  };

  const handleTransferCastleTroops = (
    fromProvinceId: string,
    toProvinceId: string,
    amount: number
  ): string => {
    const res = transferCastleTroopsOnSave(save, fromProvinceId, toProvinceId, amount);
    if (res.ok) {
      playSfx('select');
      setSave((prev) => transferCastleTroopsOnSave(prev, fromProvinceId, toProvinceId, amount).nextSave);
    }
    return res.message;
  };

  const handleReinforceCastleFromCitadel = (provinceId: string, amount: number): string => {
    const res = reinforceCastleFromCitadelOnSave(save, provinceId, amount);
    if (res.ok) {
      playSfx('select');
      setSave((prev) => reinforceCastleFromCitadelOnSave(prev, provinceId, amount).nextSave);
    }
    return res.message;
  };

  const handleAutoAssignAllCastlesRoles = (): string => {
    const res = autoAssignAllCastlesRolesOnSave(save);
    if (res.ok) {
      playSfx('levelup');
      setSave((prev) => autoAssignAllCastlesRolesOnSave(prev).nextSave);
    }
    return res.message;
  };

  const handlePerformAllCastlesDuty = (): string => {
    const res = performAllCastlesDutyOnSave(save);
    if (res.ok) {
      playSfx('levelup');
      setSave((prev) => performAllCastlesDutyOnSave(prev).nextSave);
    }
    return res.message;
  };

  const handleRunAllCastlesDefenseSim = (): string => {
    const res = runAllCastlesDefenseSimOnSave(save);
    if (res.ok) {
      playSfx(res.wins >= res.losses ? 'levelup' : 'hit');
      setSave(res.nextSave);
    }
    return res.message;
  };

  const handleRepairAllCastlesWall = (): string => {
    const res = repairAllCastlesWallOnSave(save);
    if (res.ok) {
      playSfx('forge_hammer');
      setSave(res.nextSave);
    }
    return res.message;
  };

  const handleUpgradeCastleLandmark = (provinceId: string): string => {
    const res = upgradeCastleLandmarkOnSave(save, provinceId);
    if (res.ok) {
      playSfx('levelup');
      setSave(res.nextSave);
    }
    return res.message;
  };

  const handleEnactCastleDecree = (
    provinceId: string,
    decreeId: import('./types/game').CastleDecreeId
  ): string => {
    const res = enactCastleDecreeOnSave(save, provinceId, decreeId);
    if (res.ok) {
      playSfx('seal_stamp');
      setSave(res.nextSave);
    }
    return res.message;
  };

  const handleUpgradeCastleTrap = (
    provinceId: string,
    trapId: import('./types/game').CastleTrapId
  ): string => {
    const res = upgradeCastleTrapOnSave(save, provinceId, trapId);
    if (res.ok) {
      playSfx('forge_hammer');
      setSave(res.nextSave);
    }
    return res.message;
  };

  const handleRollCastleEvent = (provinceId: string): string => {
    const res = rollCastleEventOnSave(save, provinceId);
    if (res.ok) {
      playSfx('scroll_open');
      setSave(res.nextSave);
    }
    return res.message;
  };

  const handleResolveCastleEvent = (provinceId: string, option: 'A' | 'B'): string => {
    const res = resolveCastleEventOnSave(save, provinceId, option);
    if (res.ok) {
      playSfx('seal_stamp');
      setSave(res.nextSave);
    }
    return res.message;
  };

  const handleClaimCastleMilestone = (milestoneId: string): string => {
    const res = claimCastleMilestoneOnSave(save, milestoneId);
    if (res.ok) {
      playSfx('levelup');
      setSave(res.nextSave);
    }
    return res.message;
  };

  // ===== 치소 생활목장(아기 가축 육성 · 축산 · 생존 요리) 핸들러 =====
  const handleHomesteadAdoptAnimal = (
    speciesId: import('./types/game').LivestockSpeciesId
  ): string => {
    const res = adoptBabyAnimalOnSave(save, speciesId);
    if (res.ok) {
      playSfx('coin_clink');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadFeedAnimal = (
    animalId: string,
    preferredFeed?: import('./types/game').HomesteadFeedKind
  ): string => {
    const res = feedAnimalOnSave(save, animalId, preferredFeed);
    if (res.ok) {
      playSfx('select');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadWaterAnimal = (animalId: string): string => {
    const res = waterAnimalOnSave(save, animalId);
    if (res.ok) {
      playSfx('select');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadPetAnimal = (animalId: string): string => {
    const res = petAnimalOnSave(save, animalId);
    if (res.ok) {
      playSfx('heal');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadTreatAnimal = (animalId: string): string => {
    const res = treatAnimalOnSave(save, animalId);
    if (res.ok) {
      playSfx('heal');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadHarvestAnimal = (animalId: string): string => {
    const res = harvestAnimalOnSave(save, animalId);
    if (res.ok) {
      playSfx('coin_clink');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadBreedAnimals = (
    speciesId: import('./types/game').LivestockSpeciesId
  ): string => {
    const res = breedAnimalsOnSave(save, speciesId);
    if (res.ok) {
      playSfx('levelup');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadFeedAll = (): string => {
    const res = feedAllAnimalsOnSave(save);
    if (res.ok) {
      playSfx('buff_cast');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadHarvestAll = (): string => {
    const res = harvestAllAnimalsOnSave(save);
    if (res.ok) {
      playSfx('coin_clink');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadCleanPen = (): string => {
    const res = cleanPenOnSave(save);
    if (res.ok) {
      playSfx('heal');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadGatherWater = (): string => {
    const res = gatherWaterOnSave(save);
    if (res.ok) {
      playSfx('select');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadStokeHearth = (): string => {
    const res = stokeHearthOnSave(save);
    if (res.ok) {
      playSfx('forge_hammer');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadCraftFeed = (
    feedKind: import('./types/game').HomesteadFeedKind
  ): string => {
    const res = craftFeedOnSave(save, feedKind);
    if (res.ok) {
      playSfx('forge_hammer');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadCookDish = (dishId: string): string => {
    const res = cookDishOnSave(save, dishId);
    if (res.ok) {
      playSfx('buff_cast');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadConsumeDish = (
    batchId: string,
    mode: 'EAT' | 'RATION' | 'HERO_BUFF' | 'SELL'
  ): string => {
    const res = consumeDishOnSave(save, batchId, mode);
    if (res.ok) {
      playSfx(mode === 'SELL' ? 'coin_clink' : mode === 'HERO_BUFF' ? 'buff_cast' : 'heal');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };
  const handleHomesteadUpgradeFacility = (
    facilityId: import('./types/game').HomesteadFacilityId
  ): string => {
    const res = upgradeHomesteadFacilityOnSave(save, facilityId);
    if (res.ok) {
      playSfx('levelup');
      setSave(res.nextSave);
    } else {
      playSfx('error_thud');
    }
    return res.message;
  };

  const handleOpenCastleManagerFromMap = (provinceId: string) => {
    playSfx('scroll_open');
    setCitadelInitialCastleProvinceId(provinceId);
    setCitadelInitialTab('CASTLES');
    setCitadelTabNonce((n) => n + 1);
    setActiveTab('CITADEL');
  };

  const handleReplenishHeroTroops = (heroId: string, amount?: number): { ok: boolean; message: string } => {
    const check = replenishHeroTroopsOnSave(save, heroId, amount);
    if (!check.ok) return { ok: false, message: check.message };
    playSfx('select');
    setSave((prev) => replenishHeroTroopsOnSave(prev, heroId, amount).nextSave);
    return { ok: true, message: check.message };
  };

  const handleReplenishAllHeroTroops = (): { ok: boolean; message: string } => {
    const check = replenishAllHeroTroopsOnSave(save);
    if (!check.ok) return { ok: false, message: check.message };
    playSfx('levelup');
    setSave((prev) => replenishAllHeroTroopsOnSave(prev).nextSave);
    return { ok: true, message: check.message };
  };

  const handleCraftMunitions = (mode: 'IRON_WOOD' | 'GOLD_RATION'): { ok: boolean; message: string } => {
    const check = craftMunitionsFromCitadelOnSave(save, mode);
    if (!check.ok) return { ok: false, message: check.message };
    playSfx('levelup');
    setSave((prev) => craftMunitionsFromCitadelOnSave(prev, mode).nextSave);
    return { ok: true, message: check.message };
  };

  const handleTreatWoundedHero = (
    heroId: string,
    mode: TreatmentMode = 'FULL',
    options?: { amount?: number; useHerbs?: boolean }
  ): { ok: boolean; message: string } => {
    const check = treatHeroWoundedTroopsOnSave(save, heroId, mode, options);
    if (!check.ok) return { ok: false, message: check.message };
    if (check.treated > 0) playSfx('heal');
    setSave((prev) => treatHeroWoundedTroopsOnSave(prev, heroId, mode, options).nextSave);
    return { ok: true, message: check.message };
  };

  const handleReviveFallenHero = (heroId: string): { ok: boolean; message: string } => {
    const check = reviveFallenHeroOnSave(save, heroId);
    if (!check.ok) return { ok: false, message: check.message };
    playSfx('heal');
    setSave((prev) => reviveFallenHeroOnSave(prev, heroId).nextSave);
    return { ok: true, message: check.message };
  };

  const handleFinishBattle = (result: BattleResultSummary, advanceDayNow = false) => {
    setSave((prev) => {
      if (result.battleRunId && prev.lastAppliedBattleRunId === result.battleRunId) {
        return prev;
      }
      const nextRoster = { ...prev.roster };
      const situAffPct = evaluateThreeExcellencies(prev.threeExcellencies, prev.roster).civicBonuses
        .affectionGainBonusPct;
      const battleAffGain = Math.round((result.victory ? 8 : 3) * (1 + situAffPct / 100));
      let battleKills = 0;
      let mvpHeroId: string | undefined;
      let mvpKills = -1;
      result.heroExpGains.forEach((g) => {
        battleKills += g.kills;
        if (g.kills > mvpKills) {
          mvpKills = g.kills;
          mvpHeroId = g.heroId;
        }
        const h = nextRoster[g.heroId];
        if (h) {
          nextRoster[g.heroId] = {
            ...h,
            kills: h.kills + g.kills,
            battlesWon: h.battlesWon + (result.victory ? 1 : 0),
            affection: Math.min(
              getHeroAffectionCap(g.heroId),
              (h.affection ?? 0) + battleAffGain
            ),
          };
        }
      });

      const nextBonds = { ...prev.bonds };
      result.bondGains.forEach((bg) => {
        const b = nextBonds[bg.pairKey];
        if (b) {
          const nextAff = Math.min(300, b.affinity + bg.delta);
          const nextLv = (nextAff >= 220 ? 3 : nextAff >= 120 ? 2 : nextAff >= 60 ? 1 : 0) as 0 | 1 | 2 | 3;
          nextBonds[bg.pairKey] = { ...b, affinity: nextAff, level: nextLv };
        }
      });

      const nextDroppedBooks = {
        LOW: prev.droppedMilitaryBooks?.LOW ?? 0,
        MID: prev.droppedMilitaryBooks?.MID ?? 0,
        HIGH: prev.droppedMilitaryBooks?.HIGH ?? 0,
        LEGEND: prev.droppedMilitaryBooks?.LEGEND ?? 0,
      };
      if (result.droppedBookGrade && (result.droppedBookCount ?? 0) > 0) {
        nextDroppedBooks[result.droppedBookGrade] =
          (nextDroppedBooks[result.droppedBookGrade] ?? 0) + (result.droppedBookCount ?? 0);
      }

      const techLevels = prev.strategyTechLevels ?? {};
      const commerceLv = techLevels.tech_gov_commerce ?? 0;
      const imperialTaxLv = techLevels.tech_gov_imperial_tax ?? 0;
      const academyLvTech = techLevels.tech_gov_academy ?? 0;
      const fameLv = techLevels.tech_gov_fame ?? 0;
      const spoilsLv = techLevels.tech_tac_spoils ?? 0;
      const unionEvalBattle = evaluateFamilyUnion(prev);
      const unionGoldPct = unionEvalBattle.bonuses.goldBonusPct ?? 0;
      const unionExpPct = unionEvalBattle.bonuses.expBonusPct ?? 0;
      const finalGoldEarned = Math.round(
        result.goldEarned * (1 + commerceLv * 0.1 + imperialTaxLv * 0.06 + unionGoldPct / 100)
      );
      const battleUnionCoins = result.victory ? 5 + Math.floor((result.mission.difficulty ?? 1) / 2) : 1;
      const battleArtifactExp = Math.round((result.victory ? 30 + (result.mission.difficulty ?? 1) * 8 : 8) * (1 + unionExpPct / 100));
      const curFcBattle = normalizeFamilyChronicle(prev.familyChronicle);
      const nextFcAfterBattle: FamilyChronicleState = {
        ...curFcBattle,
        unionCoins: (curFcBattle.unionCoins ?? 0) + battleUnionCoins,
        artifact: curFcBattle.artifact
          ? {
              ...curFcBattle.artifact,
              exp: (curFcBattle.artifact.exp ?? 0) + battleArtifactExp,
            }
          : curFcBattle.artifact,
      };
      const finalFameEarned = Math.round(result.fameEarned * (1 + fameLv * 0.15));
      const finalMasterBooksEarned = Math.round(
        (result.masterBooksEarned ?? 0) * (1 + academyLvTech * 0.08)
      );
      const bonusStones = result.victory ? Math.floor(spoilsLv / 2) : 0;
      const trainingTokensEarned = result.trainingTokensEarned ?? 0;
      const nextTrainingSupplies = { ...(prev.trainingSupplies ?? {}) };
      if (prev.activeTrainingSupplyId) {
        nextTrainingSupplies[prev.activeTrainingSupplyId] = Math.max(
          0,
          (nextTrainingSupplies[prev.activeTrainingSupplyId] ?? 0) - 1
        );
      }
      const nextBfClears = { ...(prev.trainingBattlefieldClears ?? {}) };
      const curTrainingDrills = normalizeDailyTrainingDrills(prev.dailyTrainingDrills);
      let nextTrainingDrills = curTrainingDrills;
      if (result.victory && result.mission.trainingBattlefieldId) {
        nextBfClears[result.mission.trainingBattlefieldId] =
          (nextBfClears[result.mission.trainingBattlefieldId] ?? 0) + 1;
        nextTrainingDrills = {
          ...curTrainingDrills,
          trainingWins: curTrainingDrills.trainingWins + 1,
        };
      }

      const historyEntry: BattleHistoryRecord = {
        id: `bh_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        day: prev.day,
        missionId: result.mission.id,
        missionTitle: result.mission.title,
        difficulty: result.mission.difficulty,
        victory: result.victory,
        turnsTaken: result.turnsTaken,
        mvpHeroId,
        mvpKills: Math.max(0, mvpKills),
        goldEarned: finalGoldEarned,
        towerFloor: result.mission.towerFloor,
      };

      const prevClearedDiffs = prev.clearedDifficulties ?? [];
      const nextClearedDiffs =
        result.victory &&
        !result.mission.towerFloor &&
        !result.mission.raidBossId &&
        !result.mission.isTrainingBattlefield &&
        !prevClearedDiffs.includes(result.mission.difficulty)
          ? [...prevClearedDiffs, result.mission.difficulty]
          : prevClearedDiffs;

      const towerFloor = result.mission.towerFloor;
      const prevTowerHighest = prev.highestTowerFloor ?? 0;
      const prevTowerClaimed = prev.towerClaimedFloors ?? [];
      let nextTowerHighest = prevTowerHighest;
      let nextTowerClaimed = prevTowerClaimed;

      const horseBattleRes = recordHorseBattleParticipation(
        prev.horses ?? [],
        result.heroExpGains.map((g) => g.heroId),
        result.victory
      );
      const curHorseBag = normalizeHorseItems(prev.horseItems);

      const healedMap: Record<string, number> = {};
      const fallenIdsFromResult: string[] = [];
      for (const hr of result.recoveryReport?.heroReports ?? []) {
        if (hr.inBattleHealed > 0) healedMap[hr.heroId] = hr.inBattleHealed;
        if (hr.isFallen) fallenIdsFromResult.push(hr.heroId);
      }
      const effectiveBattleRunId = result.battleRunId ?? result.recoveryReport?.battleRunId ?? '';
      const hasEndRatios =
        Boolean(result.heroEndTroopRatios) && Object.keys(result.heroEndTroopRatios ?? {}).length > 0;
      const recoveryReport = hasEndRatios
        ? buildBattleRecoveryReport({
            save: { ...prev, roster: nextRoster },
            battleRunId: effectiveBattleRunId,
            heroEndTroopRatios: result.heroEndTroopRatios ?? {},
            heroInBattleHealedMap: healedMap,
            fallenHeroIds: fallenIdsFromResult,
          })
        : result.recoveryReport;

      let troopSyncedRoster = nextRoster;
      if (recoveryReport && recoveryReport.heroReports.length > 0) {
        troopSyncedRoster = { ...nextRoster };
        for (const hr of recoveryReport.heroReports) {
          const prevHero = troopSyncedRoster[hr.heroId];
          if (!prevHero) continue;
          if (effectiveBattleRunId && prevHero.lastCasualtyBattleRunId === effectiveBattleRunId) {
            continue;
          }
          const maxCap = Math.max(prevHero.maxTroops ?? hr.startTroops, hr.startTroops, hr.survivingTroops);
          const nextWounded = Math.min(
            Math.max(0, maxCap - hr.survivingTroops),
            Math.max(0, (prevHero.woundedTroops ?? 0) + hr.woundedTroops)
          );
          troopSyncedRoster[hr.heroId] = {
            ...prevHero,
            currentTroops: hr.survivingTroops,
            woundedTroops: nextWounded,
            battleDeadTroops: Math.max(0, (prevHero.battleDeadTroops ?? 0) + hr.deadTroops),
            lastCasualtyBattleRunId: effectiveBattleRunId || prevHero.lastCasualtyBattleRunId,
          };
        }
      } else {
        troopSyncedRoster = applyBattleTroopLossesToRoster(
          nextRoster,
          prev,
          result.heroEndTroopRatios
        );
      }

      const financeLoot =
        typeof result.militaryFundEarned === 'number' || typeof result.munitionsEarned === 'number'
          ? {
              militaryFundEarned: Math.max(0, result.militaryFundEarned ?? 0),
              munitionsEarned: Math.max(0, result.munitionsEarned ?? 0),
            }
          : computeBattleLordFinanceLoot(result.mission, result.victory);
      const curFinRes = getHeroTroopResources(prev);

      let afterBattle: GameSaveState = {
        ...prev,
        canAdvanceDay: true,
        lastAppliedBattleRunId: result.battleRunId ?? prev.lastAppliedBattleRunId,
        gold: prev.gold + finalGoldEarned,
        militaryFund: curFinRes.militaryFund + financeLoot.militaryFundEarned,
        munitions: curFinRes.munitions + financeLoot.munitionsEarned,
        financeLedger: appendFinanceLedgerEntry(prev.financeLedger, {
          day: prev.day,
          category: 'BATTLE_REWARD',
          label: `${result.mission.title} 전리품 (${result.victory ? '승리' : '교전'})`,
          goldDelta: finalGoldEarned > 0 ? finalGoldEarned : undefined,
          militaryFundDelta: financeLoot.militaryFundEarned > 0 ? financeLoot.militaryFundEarned : undefined,
          munitionsDelta: financeLoot.munitionsEarned > 0 ? financeLoot.munitionsEarned : undefined,
        }),
        fame: prev.fame + finalFameEarned,
        wood: prev.wood + result.woodEarned,
        iron: prev.iron + result.ironEarned,
        stone: prev.stone + result.stoneMatEarned,
        refinementStones: prev.refinementStones + result.stonesEarned + bonusStones,
        recruitTickets: prev.recruitTickets + (result.ticketsEarned ?? 0),
        promotionSeals: prev.promotionSeals + (result.sealsEarned ?? 0),
        masterBooks: (prev.masterBooks ?? 0) + finalMasterBooksEarned,
        formationDoctrineBooks:
          (prev.formationDoctrineBooks ?? 0) +
          (result.victory ? 3 + Math.min(7, Math.floor((result.mission.difficulty ?? 1) * 1.1)) : 1),
        trainingTokens: (prev.trainingTokens ?? 0) + trainingTokensEarned,
        trainingSupplies: nextTrainingSupplies,
        activeTrainingSupplyId: null,
        trainingBattlefieldClears: nextBfClears,
        dailyTrainingDrills: nextTrainingDrills,
        masterTreasureMaterials: result.masterTreasureMaterials
          ? mergeMasterTreasureMaterials(
              prev.masterTreasureMaterials,
              result.masterTreasureMaterials
            )
          : prev.masterTreasureMaterials,
        droppedMilitaryBooks: nextDroppedBooks,
        activeCitadelEdicts: [],
        activeCitadelStratagemOp: null,
        roster: troopSyncedRoster,
        lastBattleRecoveryReport: recoveryReport ?? prev.lastBattleRecoveryReport,
        bonds: nextBonds,
        horses: horseBattleRes.nextHorses,
        horseItems:
          horseBattleRes.earnedDaebakCoins > 0
            ? {
                ...curHorseBag,
                daebakCoin: (curHorseBag.daebakCoin ?? 0) + horseBattleRes.earnedDaebakCoins,
              }
            : curHorseBag,
        inventory: [...prev.inventory, ...result.droppedItems],
        familyChronicle: nextFcAfterBattle,
        totalBattles: (prev.totalBattles ?? 0) + 1,
        totalVictories: (prev.totalVictories ?? 0) + (result.victory ? 1 : 0),
        totalKills: (prev.totalKills ?? 0) + battleKills,
        commanderTacticUsageCount:
          (prev.commanderTacticUsageCount ?? 0) + (result.commanderTacticsUsed ?? 0),
        highestDifficultyCleared: result.victory
          ? Math.max(prev.highestDifficultyCleared ?? 0, result.mission.difficulty)
          : prev.highestDifficultyCleared ?? 0,
        clearedDifficulties: nextClearedDiffs,
        battleHistory: [historyEntry, ...(prev.battleHistory ?? [])].slice(0, 25),
        dailyQuests: result.victory
          ? incrementDailyQuest(prev.dailyQuests, 'daily_battle')
          : prev.dailyQuests,
        missionsSeed: prev.missionsSeed + 1,
      };
      if (recoveryReport && recoveryReport.deathCosts.length > 0 && effectiveBattleRunId) {
        afterBattle = applyHeroDeathCostsOnSave(
          afterBattle,
          recoveryReport.deathCosts.map((d) => d.heroId),
          effectiveBattleRunId
        ).nextSave;
      }

      let nextChronicle = afterBattle.warChronicle ?? [];
      if (
        result.victory &&
        result.mission.difficulty >= 10 &&
        (prev.highestDifficultyCleared ?? 0) < 10
      ) {
        nextChronicle = appendWarChronicleEntry(
          nextChronicle,
          createWarChronicleEntry({
            day: prev.day,
            category: 'MILESTONE',
            title: '극한 전장(난이도 10+) 첫 제패',
            detail: `${result.mission.title}에서 천하 최강의 적진을 격파하고 위명을 천하에 떨쳤습니다.`,
            eraBadge: `난이도 ${result.mission.difficulty}`,
            milestoneKey: 'ms_diff_10',
          })
        );
      }

      if (result.victory && towerFloor) {
        nextTowerHighest = Math.max(prevTowerHighest, towerFloor);
        if (!prevTowerClaimed.includes(towerFloor)) {
          const spec = TOWER_FLOOR_SPECS[towerFloor - 1];
          if (spec) {
            afterBattle = applyProgressionReward(afterBattle, spec.firstClearReward);
          }
          nextTowerClaimed = [...prevTowerClaimed, towerFloor];
        }
        afterBattle = {
          ...afterBattle,
          highestTowerFloor: nextTowerHighest,
          towerClaimedFloors: nextTowerClaimed,
        };
      }

      if (result.victory && result.mission.provinceId) {
        const provId = result.mission.provinceId;
        const prov = PROVINCE_DEFS.find((p) => p.id === provId);
        const prevConquered = afterBattle.conqueredProvinceIds ?? [];
        const prevRebellious = afterBattle.rebelliousProvinceIds ?? [];
        const wasRebellious = prevRebellious.includes(provId);
        const nextProvStates = normalizeExtendedProvinceStates(
          prevConquered.includes(provId) ? prevConquered : [...prevConquered, provId],
          afterBattle.provinceStates,
          nextRoster
        );
        nextProvStates[provId] = {
          ...(nextProvStates[provId] ?? { domesticLv: 1 }),
          order: 82,
          domesticLv: nextProvStates[provId]?.domesticLv ?? 1,
        };
        if (!prevConquered.includes(provId)) {
          if (prov) {
            afterBattle = applyProgressionReward(afterBattle, prov.captureReward);
            nextChronicle = appendWarChronicleEntry(
              nextChronicle,
              createWarChronicleEntry({
                day: prev.day,
                category: 'CONQUEST',
                title: `${prov.name} 점령`,
                detail: `${prov.name}의 수비군을 격파하고 영토를 편입하여 일일 조공 기반을 넓혔습니다.`,
                eraBadge: '영토 점령',
                milestoneKey: `prov_${provId}`,
              })
            );
          }
          afterBattle = {
            ...afterBattle,
            conqueredProvinceIds: [...prevConquered, provId],
            provinceStates: nextProvStates,
            rebelliousProvinceIds: prevRebellious.filter((id) => id !== provId),
          };
        } else {
          if (wasRebellious && prov) {
            nextChronicle = appendWarChronicleEntry(
              nextChronicle,
              createWarChronicleEntry({
                day: prev.day,
                category: 'CONQUEST',
                title: `${prov.name} 반란 진압`,
                detail: `${prov.name}의 반란군을 평정하고 치안과 일일 조공을 정상화했습니다.`,
                eraBadge: '반란 진압',
              })
            );
          }
          afterBattle = {
            ...afterBattle,
            provinceStates: nextProvStates,
            rebelliousProvinceIds: prevRebellious.filter((id) => id !== provId),
          };
        }
      }

      if (result.mission.raidBossId) {
        const tierWeight =
          result.mission.difficulty >= 14
            ? 760
            : result.mission.difficulty >= 12
            ? 560
            : result.mission.difficulty >= 10
            ? 400
            : result.mission.difficulty >= 7
            ? 240
            : 130;
        const isFeaturedToday =
          result.mission.raidBossId === getTodayWorldBoss(prev.day).id;
        const basePoints = result.victory
          ? tierWeight + battleKills * 15
          : 40 + battleKills * 12;
        const gainedPoints = isFeaturedToday
          ? Math.round(basePoints * 1.25)
          : basePoints;
        if (result.victory) {
          nextChronicle = appendWarChronicleEntry(
            nextChronicle,
            createWarChronicleEntry({
              day: prev.day,
              category: 'BOSS',
              title: `${result.mission.title} 토벌 성공`,
              detail: `천하 거악 토벌전에서 승리를 거두고 토벌 점수 ${gainedPoints}점${
                isFeaturedToday ? '(금일 수배 +25%)' : ''
              }을 획득했습니다.`,
              eraBadge: '거악 토벌',
              milestoneKey:
                (afterBattle.worldBossWins ?? 0) === 0 ? 'ms_first_boss_win' : undefined,
            })
          );
        }
        afterBattle = {
          ...afterBattle,
          worldBossAttemptsToday: (afterBattle.worldBossAttemptsToday ?? 0) + 1,
          worldBossPoints: (afterBattle.worldBossPoints ?? 0) + gainedPoints,
          worldBossWins: (afterBattle.worldBossWins ?? 0) + (result.victory ? 1 : 0),
        };
      }

      if (result.mission.isCitadelDefense) {
        afterBattle = {
          ...afterBattle,
          citadelDefenseDoneToday: true,
          citadelPublicOrder: result.victory
            ? Math.min(100, (afterBattle.citadelPublicOrder ?? 75) + 6)
            : afterBattle.citadelPublicOrder,
          citadelPopularSupport: result.victory
            ? Math.min(100, (afterBattle.citadelPopularSupport ?? 75) + 4)
            : afterBattle.citadelPopularSupport,
          citadelChronicle: appendCitadelChronicle(
            afterBattle.citadelChronicle,
            prev.day,
            result.victory ? '치소 외곽 방어전 승리' : '치소 방어전 교전 종료',
            result.victory
              ? '치소 성벽에서 침략군을 격퇴해 치안(+6)·민심(+4)과 치소 자재를 수호했습니다.'
              : '치소 외곽에서 적의 공세를 저지하고 군세를 정비했습니다.',
            result.victory ? 'GOOD' : 'WARN'
          ),
        };
      }

      if (result.victory && result.battleLootRewards && result.battleLootRewards.length > 0) {
        const runId =
          result.battleRunId ??
          `battle_${result.mission.id}_${prev.day}_${prev.totalBattles ?? 0}`;
        afterBattle = claimBattleLootOnSave(afterBattle, {
          battleRunId: runId,
          drops: result.battleLootRewards,
        }).save;
      }

      afterBattle = {
        ...afterBattle,
        warChronicle: syncWarChronicleMilestones({
          ...afterBattle,
          warChronicle: nextChronicle,
        }),
      };

      return advanceDayNow ? applyAdvanceDayState(afterBattle) : afterBattle;
    });
    if (result.victory && result.mission.id.startsWith('wg_')) {
      const m = result.mission.id.match(/^wg_(.+)_w(\d+)$/);
      if (m) {
        const campId = m[1];
        const waveIdx = Number(m[2]);
        const cur = loadWarlordGauntletProgress();
        const prevCleared = cur.clearedWaves[campId] ?? 0;
        const campDef = WARLORD_GAUNTLET_CAMPAIGNS.find((c) => c.id === campId);
        const maxWaves = campDef?.waves.length ?? 5;
        if (waveIdx + 1 > prevCleared) {
          saveWarlordGauntletProgress({
            ...cur,
            clearedWaves: {
              ...cur.clearedWaves,
              [campId]: Math.min(maxWaves, waveIdx + 1),
            },
          });
        }
      }
    }
    setActiveBattle(null);
    if (advanceDayNow) {
      setShowEventModal(true);
    }
  };

  const handleRecordDuelResult = (payload: DuelRewardPayload) => {
    playSfx(payload.victory ? 'victory' : 'hit');
    setSave((prev) => {
      let next = applyProgressionReward(prev, payload.reward);
      const prevCleared = prev.duelClearedStages ?? [];
      const nextCleared =
        payload.victory && !prevCleared.includes(payload.stageId)
          ? [...prevCleared, payload.stageId]
          : prevCleared;

      const prevDailyWins = prev.duelDailyWinsToday ?? 0;
      const shouldIncrementDaily =
        payload.victory && !payload.isFirstClear && prevDailyWins < MAX_DAILY_DUEL_WINS;

      const hero = next.roster[payload.heroId];
      if (hero) {
        let nextLevel = hero.level;
        let nextExp = (hero.exp ?? 0) + (payload.heroExp ?? 0);
        while (nextLevel < 60 && nextExp >= getRequiredExpForNextLevel(nextLevel)) {
          nextExp -= getRequiredExpForNextLevel(nextLevel);
          nextLevel += 1;
        }
        const heroPreBook: HeroInstance = {
          ...hero,
          level: nextLevel,
          exp: nextExp,
          battlesWon: (hero.battlesWon ?? 0) + (payload.victory ? 1 : 0),
          kills: (hero.kills ?? 0) + (payload.victory ? 1 : 0),
          affection: Math.min(
            getHeroAffectionCap(payload.heroId),
            (hero.affection ?? 0) + (payload.victory ? 6 : 2)
          ),
        };
        const activeCls = getHeroActiveTroopClass(heroPreBook, next.inventory);
        const updatedHero = applyBookExpGain(heroPreBook, payload.bookExp ?? 0, activeCls).nextHero;
        next = {
          ...next,
          roster: {
            ...next.roster,
            [payload.heroId]: updatedHero,
          },
        };
      }

      let duelNext: GameSaveState = {
        ...next,
        duelClearedStages: nextCleared,
        duelDailyWinsToday: shouldIncrementDaily ? prevDailyWins + 1 : prevDailyWins,
        duelTotalWins: (prev.duelTotalWins ?? 0) + (payload.victory ? 1 : 0),
        totalVictories: (prev.totalVictories ?? 0) + (payload.victory ? 1 : 0),
        dailyQuests: payload.victory
          ? incrementDailyQuest(next.dailyQuests, 'daily_battle')
          : next.dailyQuests,
        citadelChronicle: payload.isFirstClear
          ? appendCitadelChronicle(
              next.citadelChronicle,
              prev.day,
              `천하 일기토 제패 · ${payload.stageTitle}`,
              `${HERO_TEMPLATES[payload.heroId]?.name ?? '장수'}가 ${payload.turnsTaken}합 접전 끝에 승리했습니다.`,
              'GOOD'
            )
          : next.citadelChronicle,
      };
      if (payload.victory) {
        const duelRunId = `duel_${payload.stageId}_${prev.day}_${prev.duelTotalWins ?? 0}`;
        const duelDrops = rollDuelVictoryLootDrops({
          victory: true,
          stageTitle: payload.stageTitle,
          day: prev.day,
          turnsTaken: payload.turnsTaken,
          battleRunId: duelRunId,
          isFirstClear: payload.isFirstClear,
        });
        duelNext = claimBattleLootOnSave(duelNext, {
          battleRunId: duelRunId,
          drops: duelDrops,
        }).save;
      }
      return duelNext;
    });
  };

  const handleSweepMission = (mission: MissionDef): string => {
    const check = canSweepMission(save, mission);
    if (!check.ok) return check.reason ?? '소탕할 수 없습니다.';
    const buffs = getCastleGlobalBuffs(save.buildings, {
      assignments: save.citadelAssignments,
      roster: save.roster,
      councilStrategistId: save.citadelCouncilStrategistId,
      publicOrder: save.citadelPublicOrder,
      popularSupport: save.citadelPopularSupport,
      day: save.day,
      policyId: save.citadelPolicy ?? 'BALANCED',
      strategyTechLevels: save.strategyTechLevels,
      conqueredProvinceIds: save.conqueredProvinceIds,
      gukgiBenefitLevels: save.gukgiBenefitLevels,
    });
    const baseOut = buildQuickSweepOutcome({
      mission,
      activeCitadelEdicts: save.activeCitadelEdicts ?? [],
      lootBonusPct: buffs.lootBonusPct,
    });
    const commerceLv = save.strategyTechLevels?.tech_gov_commerce ?? 0;
    const fameLv = save.strategyTechLevels?.tech_gov_fame ?? 0;
    const out = {
      ...baseOut,
      gold: Math.round(baseOut.gold * (1 + commerceLv * 0.1)),
      fame: Math.round(baseOut.fame * (1 + fameLv * 0.15)),
    };
    playSfx('heal');
    setSave((prev) => {
      const recheck = canSweepMission(prev, mission);
      if (!recheck.ok) return prev;
      const prevBooks = prev.droppedMilitaryBooks ?? { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 };
      const historyEntry: BattleHistoryRecord = {
        id: `bh_sweep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        day: prev.day,
        missionId: mission.id,
        missionTitle: `${mission.title} (소탕)`,
        difficulty: mission.difficulty,
        victory: true,
        turnsTaken: 1,
        mvpKills: 0,
        goldEarned: out.gold,
        towerFloor: mission.towerFloor,
      };
      const sweepRunId = `sweep_${mission.id}_${prev.day}_${prev.dailySweepsUsed ?? 0}_${prev.totalBattles ?? 0}`;
      const sweepLoot = rollBattleLootDrops({
        victory: true,
        mission,
        day: prev.day,
        turnsTaken: 5,
        defeatedEnemyIds: [],
        lootBonusPct: buffs.lootBonusPct,
        battleRunId: sweepRunId,
        save: prev,
        isSweep: true,
      });
      const sweptBase: GameSaveState = {
        ...prev,
        canAdvanceDay: true,
        dailySweepsUsed: (prev.dailySweepsUsed ?? 0) + 1,
        gold: prev.gold + out.gold,
        fame: prev.fame + out.fame,
        refinementStones: prev.refinementStones + out.stones,
        wood: prev.wood + out.wood,
        iron: prev.iron + out.iron,
        stone: prev.stone + out.stoneMat,
        masterBooks: (prev.masterBooks ?? 0) + out.masterBooks,
        masterTreasureMaterials: out.masterTreasureMaterials
          ? mergeMasterTreasureMaterials(
              prev.masterTreasureMaterials,
              out.masterTreasureMaterials
            )
          : prev.masterTreasureMaterials,
        droppedMilitaryBooks: {
          ...prevBooks,
          [out.bookGrade]: (prevBooks[out.bookGrade] ?? 0) + out.bookCount,
        },
        totalBattles: (prev.totalBattles ?? 0) + 1,
        totalVictories: (prev.totalVictories ?? 0) + 1,
        battleHistory: [historyEntry, ...(prev.battleHistory ?? [])].slice(0, 25),
        dailyQuests: incrementDailyQuest(prev.dailyQuests, 'daily_battle'),
      };
      return claimBattleLootOnSave(sweptBase, {
        battleRunId: sweepRunId,
        drops: sweepLoot,
      }).save;
    });
    const bkName = MILITARY_BOOK_DROPS[out.bookGrade]?.name ?? '병서';
    const matLabel = out.masterTreasureMaterials
      ? (Object.entries(out.masterTreasureMaterials) as [MasterTreasureMaterialId, number][])
          .filter(([, q]) => q > 0)
          .map(([mid, q]) => {
            const mDef = MASTER_TREASURE_MATERIALS[mid];
            return `${mDef?.name ?? mid}×${q}`;
          })
          .join(' ')
      : '';
    return `[${mission.title}] 소탕 완료! 은화 +${out.gold} · 위명 +${out.fame} · 제련석 +${out.stones} · ${bkName} ×${out.bookCount}${
      out.masterBooks > 0 ? ` · 명장비결 +${out.masterBooks}` : ''
    }${matLabel ? ` · 보물재료(${matLabel})` : ''}`;
  };

  const handleClaimDailyQuest = (questId: DailyQuestId) => {
    const def = DAILY_QUEST_DEFS.find((q) => q.id === questId);
    if (!def) return;
    playSfx('levelup');
    setSave((prev) => {
      const dq = normalizeDailyQuestState(prev.dailyQuests);
      if (dq.claimed[questId] || (dq.progress[questId] ?? 0) < def.target) return prev;
      const rewarded = applyProgressionReward(prev, def.reward);
      return {
        ...rewarded,
        dailyQuests: {
          progress: dq.progress,
          claimed: { ...dq.claimed, [questId]: true },
        },
      };
    });
  };

  const handleClaimAchievement = (achievementId: string) => {
    const def = ACHIEVEMENT_DEFS.find((a) => a.id === achievementId);
    if (!def) return;
    playSfx('combo');
    setSave((prev) => {
      const claimedSet = new Set(prev.claimedAchievementIds ?? []);
      if (claimedSet.has(achievementId)) return prev;
      const prog = computeAchievementProgress(prev);
      if ((prog[achievementId] ?? 0) < def.target) return prev;
      const rewarded = applyProgressionReward(prev, def.reward);
      return {
        ...rewarded,
        claimedAchievementIds: [...claimedSet, achievementId],
      };
    });
  };

  const handleClaimAllRewards = (): number => {
    const counts = getClaimableRewardsCount(save);
    if (counts.total <= 0) return 0;
    playSfx('combo');
    setSave((prev) => {
      let next = prev;
      const dq = normalizeDailyQuestState(next.dailyQuests);
      const nextClaimedDaily = { ...dq.claimed };
      for (const q of DAILY_QUEST_DEFS) {
        if (!nextClaimedDaily[q.id] && (dq.progress[q.id] ?? 0) >= q.target) {
          next = applyProgressionReward(next, q.reward);
          nextClaimedDaily[q.id] = true;
        }
      }
      next = {
        ...next,
        dailyQuests: { progress: dq.progress, claimed: nextClaimedDaily },
      };

      const achProg = computeAchievementProgress(next);
      const claimedSet = new Set(next.claimedAchievementIds ?? []);
      for (const ach of ACHIEVEMENT_DEFS) {
        if (!claimedSet.has(ach.id) && (achProg[ach.id] ?? 0) >= ach.target) {
          next = applyProgressionReward(next, ach.reward);
          claimedSet.add(ach.id);
        }
      }
      return {
        ...next,
        claimedAchievementIds: Array.from(claimedSet),
      };
    });
    return counts.total;
  };

  const handleImportSaveJson = (rawJson: string): { ok: boolean; message: string } => {
    const res = validateImportedSaveJson(rawJson);
    if (!res.ok) return { ok: false, message: res.error };
    const hydrated = hydrateParsedSave(res.data);
    playSfx('levelup');
    forceImmediateSaveRef.current = true;
    setSave(hydrated);
    return {
      ok: true,
      message: `세이브 복원 완료! (제 ${hydrated.day}일차 · 보유 장수 ${Object.keys(hydrated.roster).length}명)`,
    };
  };

  const handleResearchTech = (techId: string): string => {
    const check = canResearchTech(save, techId);
    if (!check.ok) return check.reason ?? '연구를 진행할 수 없습니다.';
    const def = STRATEGY_TECH_DEFS.find((t) => t.id === techId);
    playSfx('levelup');
    setSave((prev) => applyResearchTech(prev, techId));
    return `[${def?.title ?? techId}] Lv.${check.currentLevel + 1} 연구를 완료했습니다! (${def?.effectPerLevelLabel ?? ''})`;
  };

  const handleAssignTechOfficer = (slotIndex: 0 | 1, heroId: string | null): string => {
    const res = assignStrategyTechOfficer(save, slotIndex, heroId);
    if (!res.ok) return res.message;
    playSfx('select');
    setSave((prev) => assignStrategyTechOfficer(prev, slotIndex, heroId).nextSave);
    return res.message;
  };

  const handleClaimWorldBossMilestone = (milestoneId: string): string => {
    const ms = WORLD_BOSS_MILESTONES.find((m) => m.id === milestoneId);
    if (!ms) return '유효하지 않은 토벌 전공 보상입니다.';
    if ((save.worldBossPoints ?? 0) < ms.pointsRequired) {
      return `누적 토벌 점수 ${ms.pointsRequired}점 이상이 필요합니다.`;
    }
    if ((save.claimedWorldBossMilestones ?? []).includes(milestoneId)) {
      return '이미 수령한 토벌 보상입니다.';
    }
    playSfx('combo');
    setSave((prev) => {
      if ((prev.claimedWorldBossMilestones ?? []).includes(milestoneId)) return prev;
      if ((prev.worldBossPoints ?? 0) < ms.pointsRequired) return prev;
      const rewarded = applyProgressionReward(prev, ms.reward);
      return {
        ...rewarded,
        claimedWorldBossMilestones: [...(rewarded.claimedWorldBossMilestones ?? []), milestoneId],
      };
    });
    return `[${ms.label}] 토벌 전공 보상을 수령했습니다!`;
  };

  const handlePatrolProvince = (provinceId: string): string => {
    const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
    if (!prov || !(save.conqueredProvinceIds ?? []).includes(provinceId)) {
      return '점령한 영지만 치안 순찰을 실행할 수 있습니다.';
    }
    if ((save.rebelliousProvinceIds ?? []).includes(provinceId)) {
      return '반란 발생 중인 영지는 먼저 무력 진압해야 합니다.';
    }
    const cfg = getProvinceDomesticConfig(prov);
    const patrolOrderGain = 18;
    const curState = normalizeExtendedProvinceStates(save.conqueredProvinceIds, save.provinceStates, save.roster)[provinceId];
    if (curState.order >= 100) return `${prov.name}의 치안은 이미 최고(100) 상태입니다.`;
    if (save.gold < cfg.patrolCost.gold || (save.food ?? 0) < cfg.patrolCost.food) {
      return `은화 ${cfg.patrolCost.gold} 및 군량 ${cfg.patrolCost.food}가 필요합니다.`;
    }
    playSfx('select');
    setSave((prev) => {
      const states = normalizeExtendedProvinceStates(prev.conqueredProvinceIds, prev.provinceStates, prev.roster);
      const target = states[provinceId];
      if (!target || target.order >= 100) return prev;
      if (prev.gold < cfg.patrolCost.gold || (prev.food ?? 0) < cfg.patrolCost.food) return prev;
      return {
        ...prev,
        gold: prev.gold - cfg.patrolCost.gold,
        food: Math.max(0, (prev.food ?? 0) - cfg.patrolCost.food),
        provinceStates: {
          ...states,
          [provinceId]: {
            ...target,
            order: Math.min(100, target.order + patrolOrderGain),
            patrolledToday: true,
          },
        },
      };
    });
    return `[${prov.name}] 치안 순찰 완료! 치안 +${patrolOrderGain} (은화 -${cfg.patrolCost.gold} · 군량 -${cfg.patrolCost.food})`;
  };

  const handlePacifyProvince = (provinceId: string): string => {
    const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
    if (!prov || !(save.conqueredProvinceIds ?? []).includes(provinceId)) {
      return '점령한 영지만 민심 안무를 실행할 수 있습니다.';
    }
    if ((save.rebelliousProvinceIds ?? []).includes(provinceId)) {
      return '반란 발생 중인 영지는 먼저 무력 진압해야 합니다.';
    }
    const cfg = getProvinceDomesticConfig(prov);
    const pacifyOrderGain = 25;
    const curState = normalizeExtendedProvinceStates(save.conqueredProvinceIds, save.provinceStates, save.roster)[provinceId];
    if (curState.order >= 100) return `${prov.name}의 치안·민심은 이미 최고(100) 상태입니다.`;
    if (
      save.gold < cfg.pacifyCost.gold ||
      save.giftWine < cfg.pacifyCost.giftWine ||
      (save.herbs ?? 0) < cfg.pacifyCost.herbs
    ) {
      return `은화 ${cfg.pacifyCost.gold}, 두강주 ${cfg.pacifyCost.giftWine}병, 약초 ${cfg.pacifyCost.herbs}개가 필요합니다.`;
    }
    playSfx('heal');
    setSave((prev) => {
      const states = normalizeExtendedProvinceStates(prev.conqueredProvinceIds, prev.provinceStates, prev.roster);
      const target = states[provinceId];
      if (!target || target.order >= 100) return prev;
      if (
        prev.gold < cfg.pacifyCost.gold ||
        prev.giftWine < cfg.pacifyCost.giftWine ||
        (prev.herbs ?? 0) < cfg.pacifyCost.herbs
      ) {
        return prev;
      }
      return {
        ...prev,
        gold: prev.gold - cfg.pacifyCost.gold,
        giftWine: prev.giftWine - cfg.pacifyCost.giftWine,
        herbs: Math.max(0, (prev.herbs ?? 0) - cfg.pacifyCost.herbs),
        provinceStates: {
          ...states,
          [provinceId]: {
            ...target,
            order: Math.min(100, target.order + pacifyOrderGain),
            pacifiedToday: true,
          },
        },
      };
    });
    return `[${prov.name}] 민심 안무 완료! 치안 +${pacifyOrderGain} (은화 -${cfg.pacifyCost.gold} · 두강주 -${cfg.pacifyCost.giftWine} · 약초 -${cfg.pacifyCost.herbs})`;
  };

  const handleDevelopProvince = (provinceId: string): string => {
    const prov = PROVINCE_DEFS.find((p) => p.id === provinceId);
    if (!prov || !(save.conqueredProvinceIds ?? []).includes(provinceId)) {
      return '점령한 영지만 내정 개발을 진행할 수 있습니다.';
    }
    if ((save.rebelliousProvinceIds ?? []).includes(provinceId)) {
      return '반란 발생 중인 영지는 먼저 무력 진압해야 합니다.';
    }
    const cfg = getProvinceDomesticConfig(prov);
    const maxDomesticLv = 5;
    const curState = normalizeExtendedProvinceStates(save.conqueredProvinceIds, save.provinceStates, save.roster)[provinceId];
    if (curState.domesticLv >= maxDomesticLv) {
      return `${prov.name}의 내정은 이미 최대 단계(Lv.${maxDomesticLv})입니다.`;
    }
    if (
      save.gold < cfg.developCost.gold ||
      save.wood < cfg.developCost.wood ||
      save.iron < cfg.developCost.iron ||
      save.stone < cfg.developCost.stoneMat
    ) {
      return `은화 ${cfg.developCost.gold}, 목재 ${cfg.developCost.wood}, 철광 ${cfg.developCost.iron}, 석재 ${cfg.developCost.stoneMat}가 필요합니다.`;
    }
    playSfx('levelup');
    setSave((prev) => {
      const states = normalizeExtendedProvinceStates(prev.conqueredProvinceIds, prev.provinceStates, prev.roster);
      const target = states[provinceId];
      if (!target || target.domesticLv >= maxDomesticLv) return prev;
      if (
        prev.gold < cfg.developCost.gold ||
        prev.wood < cfg.developCost.wood ||
        prev.iron < cfg.developCost.iron ||
        prev.stone < cfg.developCost.stoneMat
      ) {
        return prev;
      }
      return {
        ...prev,
        gold: prev.gold - cfg.developCost.gold,
        wood: prev.wood - cfg.developCost.wood,
        iron: prev.iron - cfg.developCost.iron,
        stone: prev.stone - cfg.developCost.stoneMat,
        provinceStates: {
          ...states,
          [provinceId]: {
            ...target,
            domesticLv: Math.min(maxDomesticLv, target.domesticLv + 1),
            order: Math.min(100, target.order + 4),
            developedToday: true,
          },
        },
      };
    });
    return `[${prov.name}] 내정 Lv.${curState.domesticLv + 1} 개발 완료! 일일 조공·전리품 배율 상승`;
  };

  const handleResolveImperialEvent = (
    eventId: string,
    choice: 'A' | 'B'
  ): { ok: boolean; message: string } => {
    const res = resolveImperialEventChoice(save, eventId, choice);
    if (!res.ok) return { ok: false, message: res.message };
    playSfx('heal');
    setSave((prev) => {
      const nextRes = resolveImperialEventChoice(prev, eventId, choice);
      if (!nextRes.ok) return prev;
      return {
        ...nextRes.nextSave,
        citadelChronicle: appendCitadelChronicle(
          nextRes.nextSave.citadelChronicle,
          prev.day,
          '군주 칙령 · 천하 동향 결단',
          nextRes.message,
          'GOOD'
        ),
      };
    });
    return { ok: true, message: res.message };
  };

  const handleResetGame = () => {
    const fresh = createEmptySave();
    forceImmediateSaveRef.current = true;
    setSave(fresh);
    setActiveBattle(null);
    setActiveTab('EXPEDITION');
  };

  const stageStyle: React.CSSProperties = shouldRotateLandscape
    ? {
        width: '100dvh',
        height: '100vw',
        position: 'fixed',
        top: '50%',
        left: '50%',
        overflow: 'hidden',
        transform: 'translate(-50%, -50%) rotate(90deg)',
        transformOrigin: 'center center',
        paddingLeft: 'env(safe-area-inset-top, 0px)',
        paddingRight: 'env(safe-area-inset-bottom, 0px)',
        boxSizing: 'border-box',
      }
    : {
        width: '100vw',
        height: '100dvh',
        overflow: 'hidden',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
        boxSizing: 'border-box',
      };

  const handleClaimGauntletReward = useCallback((campaign: WarlordGauntletCampaignDef) => {
    playSfx('victory');
    setSave((prev) => ({
      ...prev,
      gold: prev.gold + campaign.grandReward.gold,
      trainingTokens: (prev.trainingTokens ?? 0) + campaign.grandReward.tokens,
      fame: prev.fame + campaign.grandReward.fame,
      refinementStones: prev.refinementStones + campaign.grandReward.stones,
    }));
  }, []);

  const isInBattleRef = useRef(Boolean(activeBattle));
  isInBattleRef.current = Boolean(activeBattle);
  const handleHeaderBrandClick = useCallback(() => {
    if (!isInBattleRef.current) setActiveTab('CITADEL');
  }, []);

  const handleHeaderSelectTab = useCallback((tabId: NavTab) => {
    playSfx('tab_switch');
    if (tabId === 'EXPEDITION') setExpeditionViewMode(undefined);
    setActiveTab(tabId);
  }, []);

  const handleHeaderNavigateReadiness = useCallback(
    (tab: 'ROSTER' | 'TROOP_HALL' | 'RELIC_HALL' | 'EXPEDITION') => {
      setActiveTab(tab);
    },
    []
  );

  const handleHeaderOpenEvents = useCallback(() => {
    playSfx('scroll_open');
    setShowSeasonalEventsModal(true);
  }, []);

  const handleHeaderOpenDestinySoul = useCallback(() => {
    playSfx('scroll_open');
    setShowDestinySoul(false);
    setActiveTab('TROOP_HALL');
    setTroopHallInitialPillar('DESTINY_SOUL_UI');
    setTroopHallPillarNonce((n) => n + 1);
  }, []);

  const handleUpgradeDestinySoul = useCallback((_pairId?: DestinySoulPairId): string => {
    const snap = latestSaveRef.current;
    const curState = normalizeDestinySoulState(snap.destinySoul);
    const allStatuses = evaluateAllDestinySoulPairs({
      roster: snap.roster,
      deployedIds: snap.deployedIds,
      bonds: snap.bonds,
      soulState: curState,
      inventory: snap.inventory,
    });
    const anyReady = allStatuses.some((s) => s.canUpgradeSoul);
    if (!anyReady) {
      return allStatuses[0]?.inactiveReasons[0] ?? '동심연혼 강화 조건이 충족되지 않았습니다.';
    }
    const cost = getDestinySoulUpgradeCost(curState.level);
    if (!cost) return '이미 천년연혼(Lv.10) 최고 경지입니다.';
    const combinedShards = DESTINY_SOUL_HERO_IDS.reduce(
      (sum, hid) => sum + (snap.heroMaterials[hid] ?? 0),
      0
    );
    if (snap.gold < cost.goldCost) {
      return `은화가 부족합니다. (필요: ${cost.goldCost.toLocaleString()})`;
    }
    if (snap.promotionSeals < cost.sealCost) {
      return `공훈 인장이 부족합니다. (필요: ${cost.sealCost})`;
    }
    if (combinedShards < cost.shardCost) {
      return `설화(UR) 연혼 장수 합산 조각이 부족합니다. (필요: ${cost.shardCost})`;
    }
    playSfx('levelup');
    setSave((prev) => {
      const latestSoul = normalizeDestinySoulState(prev.destinySoul);
      const nextMats = { ...prev.heroMaterials };
      let remain = cost.shardCost;
      if (remain > 0) {
        for (const hid of DESTINY_SOUL_HERO_IDS) {
          if (remain <= 0) break;
          const useCount = Math.min(nextMats[hid] ?? 0, remain);
          if (useCount > 0) {
            nextMats[hid] = Math.max(0, (nextMats[hid] ?? 0) - useCount);
            remain -= useCount;
          }
        }
      }
      return {
        ...prev,
        gold: Math.max(0, prev.gold - cost.goldCost),
        promotionSeals: Math.max(0, prev.promotionSeals - cost.sealCost),
        heroMaterials: nextMats,
        destinySoul: {
          ...latestSoul,
          level: cost.nextLevel,
          unlocked: true,
          upgradesCount: latestSoul.upgradesCount + 1,
          lastUpgradedDay: prev.day,
        },
      };
    });
    return `동심연혼 Lv.${cost.nextLevel} 강화 완료! 새로운 공명 능력이 개방되었습니다.`;
  }, []);

  const handleDeployDestinySoulPair = useCallback((pairId: DestinySoulPairId = 'nakrang_hodong'): string => {
    const pairDef = getDestinySoulPairById(pairId);
    const snap = latestSaveRef.current;
    if (!snap.roster[pairDef.heroAId] || !snap.roster[pairDef.heroBId]) {
      return `${pairDef.name} 두 장수를 모두 보유해야 동시 출진할 수 있습니다.`;
    }
    setSave((prev) => {
      const keep = prev.deployedIds.filter(
        (id) => id !== pairDef.heroAId && id !== pairDef.heroBId
      );
      const nextIds = [
        pairDef.heroAId,
        pairDef.heroBId,
        ...keep.slice(0, Math.max(0, MAX_DEPLOY_UNITS - 2)),
      ];
      const nextSlots = buildAutoFormationSlots(prev.roster, nextIds);
      return {
        ...prev,
        formationSlots: nextSlots,
        deployedIds: nextSlots.map((s) => s.heroId),
      };
    });
    playSfx('tab_switch');
    return `${pairDef.name} 두 장수를 출진 부대에 동시 배치했습니다!`;
  }, []);

  const handleForgeDestinyRing = useCallback((templateId: string): string => {
    const spec = DESTINY_SOUL_RING_BY_TEMPLATE_ID[templateId];
    const tpl = ITEM_TEMPLATES[templateId];
    if (!spec || !tpl) return '단조할 수 없는 연혼 가락지입니다.';
    const snap = latestSaveRef.current;
    const curSoul = normalizeDestinySoulState(snap.destinySoul);
    const alreadyOwned =
      snap.inventory.some((it) => it.templateId === templateId) ||
      (curSoul.forgedRingIds ?? []).includes(templateId);
    if (alreadyOwned) return `${tpl.name}은(는) 이미 단조하여 보유 중입니다.`;
    if (
      snap.gold < spec.forgeGold ||
      snap.iron < spec.forgeIron ||
      snap.refinementStones < spec.forgeStones
    ) {
      return `가락지 단조에는 은화 ${spec.forgeGold.toLocaleString()} · 철 ${spec.forgeIron} · 강화석 ${spec.forgeStones}이 필요합니다.`;
    }
    playSfx('combo');
    setSave((prev) => {
      const latestSoul = normalizeDestinySoulState(prev.destinySoul);
      if (
        prev.inventory.some((it) => it.templateId === templateId) ||
        (latestSoul.forgedRingIds ?? []).includes(templateId)
      ) {
        return prev;
      }
      if (
        prev.gold < spec.forgeGold ||
        prev.iron < spec.forgeIron ||
        prev.refinementStones < spec.forgeStones
      ) {
        return prev;
      }
      const nextItem: InventoryItem = {
        instanceId: createUniqueItemInstanceId(`destiny_ring_${templateId}`),
        templateId,
        upgradeLevel: 0,
      };
      return {
        ...prev,
        gold: Math.max(0, prev.gold - spec.forgeGold),
        iron: Math.max(0, prev.iron - spec.forgeIron),
        refinementStones: Math.max(0, prev.refinementStones - spec.forgeStones),
        inventory: [...prev.inventory, nextItem],
        destinySoul: {
          ...latestSoul,
          forgedRingIds: Array.from(new Set([...(latestSoul.forgedRingIds ?? []), templateId])),
        },
      };
    });
    return `${tpl.name} 단조 완료! 미착용 시에도 기본 능력이 발현되며 양장 동시 착용 시 쌍환 공명이 발동합니다.`;
  }, []);

  const handleAutoEquipDestinyRings = useCallback((pairId: DestinySoulPairId): string => {
    const pairDef = getDestinySoulPairById(pairId);
    const snap = latestSaveRef.current;
    if (!snap.roster[pairDef.heroAId] || !snap.roster[pairDef.heroBId]) {
      return `${pairDef.name} 두 장수를 모두 보유해야 전용 가락지를 장착할 수 있습니다.`;
    }
    const ringAItem = snap.inventory.find((it) => it.templateId === pairDef.ringA.templateId);
    const ringBItem = snap.inventory.find((it) => it.templateId === pairDef.ringB.templateId);
    if (!ringAItem && !ringBItem) {
      return '먼저 전용 가락지를 단조해 주세요.';
    }
    setSave((prev) => {
      const nextRoster = { ...prev.roster };
      const equipOne = (heroId: string, templateId: string) => {
        const hero = nextRoster[heroId];
        const ringObj = prev.inventory.find((it) => it.templateId === templateId);
        const tpl = ringObj ? ITEM_TEMPLATES[ringObj.templateId] : undefined;
        if (!hero || !ringObj || !tpl || tpl.slot !== 'RING') return false;
        // Clear from any previous wearer (delete key cleanly)
        for (const [otherId, otherHero] of Object.entries(nextRoster)) {
          if (otherId !== heroId && otherHero.equippedItems?.RING === ringObj.instanceId) {
            const copy = { ...otherHero.equippedItems };
            delete copy.RING;
            nextRoster[otherId] = sanitizeHeroSkillIsolation(
              { ...otherHero, equippedItems: copy },
              prev.inventory
            );
          }
        }
        nextRoster[heroId] = sanitizeHeroSkillIsolation(
          {
            ...nextRoster[heroId],
            equippedItems: { ...(nextRoster[heroId].equippedItems ?? {}), RING: ringObj.instanceId },
          },
          prev.inventory
        );
        return true;
      };
      equipOne(pairDef.heroAId, pairDef.ringA.templateId);
      equipOne(pairDef.heroBId, pairDef.ringB.templateId);
      return {
        ...prev,
        roster: nextRoster,
      };
    });
    playSfx('equip');
    return ringAItem && ringBItem
      ? `${pairDef.name} 쌍환 가락지 장착 완료! 쌍환 공명이 활성화되었습니다.`
      : `보유 중인 전용 가락지를 장착했습니다. 나머지 가락지도 단조하면 쌍환 공명이 발동합니다.`;
  }, []);

  const handleHeaderOpenCouncil = useCallback(() => {
    playSfx('scroll_open');
    setShowWarCouncilModal(true);
  }, []);

  const handleHeaderOpenPatch = useCallback(() => {
    playSfx('scroll_open');
    setShowPatchNotesModal(true);
  }, []);

  const handleHeaderOpenCommand = useCallback(() => {
    playSfx('scroll_open');
    setShowCommandModal(true);
  }, []);

  const handleHeaderToggleLandscape = useCallback(() => {
    setForcedLandscape((v) => !v);
  }, []);

  const saveRefForHeader = useRef(save);
  saveRefForHeader.current = save;
  const getSaveForHeader = useCallback(() => saveRefForHeader.current, []);

  const headerReadiness = useMemo(() => {
    const deployedSlots = (save.formationSlots ?? []).filter((s) => Boolean(save.roster?.[s.heroId]));
    const deployedCount = deployedSlots.length;
    const maxSlots = Math.max(save.formationSlots?.length ?? 0, 5);
    const targetSlots = Math.min(5, maxSlots);
    const food = save.food ?? 0;
    const rationMode = save.expeditionRationMode ?? 'STANDARD';
    const foodCost = EXPEDITION_RATION_MODES[rationMode]?.foodCostPerBattle ?? 0;
    const foodEnough = food >= foodCost || foodCost === 0;
    const hasFront = deployedSlots.some((s) => s.row === 'FRONT');
    const fillRatio = deployedCount > 0 ? Math.min(1, deployedCount / targetSlots) : 0;
    const approxScore =
      deployedCount === 0
        ? 0
        : Math.round(fillRatio * 60 + (hasFront ? 20 : 8) + (foodEnough ? 20 : 10));
    const status: 'READY' | 'CAUTION' | 'LOW' =
      approxScore >= 85 && deployedCount > 0
        ? 'READY'
        : approxScore >= 50 && deployedCount > 0
        ? 'CAUTION'
        : 'LOW';
    return { deployedCount, targetSlots, status };
  }, [save.formationSlots, save.roster, save.food, save.expeditionRationMode]);

  const handleHeaderOpenRecruit = useCallback(() => {
    setShowRecruit(true);
  }, []);

  const formationSummaryLabel = useMemo(() => {
    const usedForms = new Set(
      save.formationSlots
        .map((s) => save.roster[s.heroId]?.formationId ?? save.formationId)
        .filter(Boolean)
    );
    const rawName =
      usedForms.size === 1
        ? FORMATIONS[Array.from(usedForms)[0]].name
        : usedForms.size > 1
        ? `개별진형(${usedForms.size}종)`
        : FORMATIONS[save.formationId].name;
    return isPhoneViewport ? rawName.replace(/\s*\(.*?\)/, '') : rawName;
  }, [save.formationSlots, save.roster, save.formationId, isPhoneViewport]);

  const diplomacyBonuses = useMemo(
    () => getDiplomacyActiveBonuses(save.diplomacy),
    [save.diplomacy]
  );

  const citadelGovernance = useMemo(
    () => ({
      assignments: save.citadelAssignments,
      roster: save.roster,
      councilStrategistId: save.citadelCouncilStrategistId,
      publicOrder: save.citadelPublicOrder,
      popularSupport: save.citadelPopularSupport,
      day: save.day,
      policyId: save.citadelPolicy ?? 'BALANCED',
      strategyTechLevels: save.strategyTechLevels,
      conqueredProvinceIds: save.conqueredProvinceIds,
      readinessStanceId: save.citadelReadinessStance ?? 'NORMAL_GARRISON',
      threeExcellencies: save.threeExcellencies,
    }),
    [
      save.citadelAssignments,
      save.roster,
      save.citadelCouncilStrategistId,
      save.citadelPublicOrder,
      save.citadelPopularSupport,
      save.day,
      save.citadelPolicy,
      save.strategyTechLevels,
      save.conqueredProvinceIds,
      save.citadelReadinessStance,
      save.threeExcellencies,
    ]
  );

  const claimableRewards = useMemo(() => getClaimableRewardsCount(save), [save]);
  const familyUnionEval = useMemo(
    () => evaluateFamilyUnion({ roster: save.roster, familyChronicle: save.familyChronicle }),
    [save.roster, save.familyChronicle]
  );
  const unifiedCollectionBonuses = useMemo(
    () =>
      computeUnifiedCollectionBonuses(
        normalizeUnifiedCollectionState(save.collectionState, save.roster, save.bonds)
      ),
    [save.collectionState, save.roster, save.bonds]
  );

  const isFixedViewportContent = Boolean(
    activeBattle || (!isPortraitPhone && save.started)
  );

  return (
    <DetailInspectProvider
      save={save}
      onSelectHeroInRoster={() => {
        if (!activeBattle) setActiveTab('ROSTER');
      }}
    >
      <div className="fixed inset-0 overflow-hidden bg-[#100D0A]">
      <div
        data-testid="app-landscape-shell"
        data-forced-landscape={forcedLandscape ? 'true' : 'false'}
        data-rotated={shouldRotateLandscape ? 'true' : 'false'}
        data-compact-landscape={isCompactLandscape ? 'true' : 'false'}
        style={stageStyle}
        className="@container overflow-hidden bg-[#100D0A] text-[#EAE2D6] flex flex-col"
      >
        {/* Top Bar: Memoized Header preventing unnecessary imperial-seal-emblem & nav re-renders */}
        {!(activeBattle && isCompactLandscape) && (
          <AppHeaderBar
            navItems={NAV_ITEMS}
            activeTab={activeTab}
            activeBattle={Boolean(activeBattle)}
            isCompactLandscape={isCompactLandscape}
            isPhoneViewport={isPhoneViewport}
            isPortraitPhone={isPortraitPhone}
            hideCompactBrandDetails={isCompactLandscape && logicalW < 820}
            day={save.day}
            accumulatedSupplyDays={save.accumulatedSupplyDays}
            formationSummaryLabel={formationSummaryLabel}
            unclaimedSeasonalEventCount={unclaimedSeasonalEventCount}
            unreadPatchCount={unreadPatchCount}
            seasonLabel={seasonInfo.label}
            seasonAccentColor={seasonInfo.accentColor}
            warlordRankTitle={warlordRank.current.title}
            forcedLandscape={forcedLandscape}
            readinessDeployedCount={headerReadiness.deployedCount}
            readinessTargetSlots={headerReadiness.targetSlots}
            readinessStatus={headerReadiness.status}
            getSave={getSaveForHeader}
            onBrandClick={handleHeaderBrandClick}
            onSelectTab={handleHeaderSelectTab}
            onNavigateReadinessTab={handleHeaderNavigateReadiness}
            onOpenSeasonalEvents={handleHeaderOpenEvents}
            onOpenWarCouncil={handleHeaderOpenCouncil}
            onOpenPatchNotes={handleHeaderOpenPatch}
            onOpenCommandHub={handleHeaderOpenCommand}
            onToggleForcedLandscape={handleHeaderToggleLandscape}
            onOpenRecruit={handleHeaderOpenRecruit}
            onOpenDestinySoul={handleHeaderOpenDestinySoul}
          />
        )}

      {/* Clean Economy & Utility Sub-bar (Shown only on 치소/상점; wraps cleanly in compact landscape so zero buttons clip) */}
      {!activeBattle && (activeTab === 'CITADEL' || activeTab === 'ARMORY') && (
        <div className="border-b border-[#463421] bg-gradient-to-r from-[#130E0A] via-[#1B140E] to-[#130E0A] shrink-0">
          <div
            className={`max-w-[1360px] mx-auto flex ${
              isPortraitPhone
                ? 'flex-col items-stretch px-2.5 py-1 gap-1 text-[11px]'
                : isCompactLandscape
                ? 'flex-nowrap items-center justify-between px-2 py-0.5 gap-2 text-[10px] overflow-x-auto no-scrollbar'
                : 'flex-wrap items-center justify-between px-5 py-1.5 gap-2 text-xs'
            }`}
          >
            <div
              className={`flex items-center font-mono-num text-[#CBB99F] ${
                isPortraitPhone
                  ? 'flex-wrap gap-1.5'
                  : isCompactLandscape
                  ? 'flex-nowrap shrink-0 gap-1'
                  : 'flex-wrap gap-1.5'
              }`}
            >
              {!isPortraitPhone && (
                <span className={`inline-flex items-center gap-1 rounded bg-[#211810] border border-[#4E3B25] ${isCompactLandscape ? 'px-1 py-0' : 'px-1.5 py-0.5'}`}>
                  {!isPhoneViewport && (
                    <span className="text-[#D4A853] font-sans font-bold">
                      {formatThreeKingdomsCalendar(save.day)} ·
                    </span>
                  )}
                  <span>
                    {isPhoneViewport ? '' : '제 '}
                    <strong className="text-[#FAF0DC]">{save.day}</strong>일 ·{' '}
                    <span className="text-[#E7BC66] font-sans font-semibold">{formationSummaryLabel}</span>
                  </span>
                </span>
              )}
              <span className={`inline-flex items-center gap-0.5 rounded bg-[#1E160F] border border-[#493722] ${isCompactLandscape ? 'px-1 py-0' : 'px-1.5 py-0.5 gap-1'}`}>
                <Coins className={isCompactLandscape ? 'w-3 h-3 text-[#E5B85C]' : 'w-3.5 h-3.5 text-[#E5B85C]'} />
                <strong className="text-[#F5CF6E]">{save.gold.toLocaleString()}</strong>
              </span>
              <span className={`inline-flex items-center gap-0.5 rounded bg-[#181B22] border border-[#34445B] ${isCompactLandscape ? 'px-1 py-0' : 'px-1.5 py-0.5 gap-1'}`}>
                <Ticket className={isCompactLandscape ? 'w-3 h-3 text-[#69AEEB]' : 'w-3.5 h-3.5 text-[#69AEEB]'} />
                <strong className="text-[#8AC4FF]">{save.recruitTickets}</strong>
              </span>
              <span className={`inline-flex items-center gap-0.5 rounded bg-[#211810] border border-[#594022] ${isCompactLandscape ? 'px-1 py-0' : 'px-1.5 py-0.5 gap-1'}`}>
                <Medal className={isCompactLandscape ? 'w-3 h-3 text-[#F5B041]' : 'w-3.5 h-3.5 text-[#F5B041]'} />
                <strong className="text-[#FFD078]">{save.promotionSeals}</strong>
              </span>
              <span className={`inline-flex items-center gap-0.5 rounded bg-[#14201A] border border-[#2C4E3C] ${isCompactLandscape ? 'px-1 py-0' : 'px-1.5 py-0.5 gap-1'}`}>
                <Award className={isCompactLandscape ? 'w-3 h-3 text-[#5ED098]' : 'w-3.5 h-3.5 text-[#5ED098]'} />
                <strong className="text-[#7CE2AC]">{save.fame.toLocaleString()}</strong>
              </span>
              <span className={`inline-flex items-center gap-0.5 rounded bg-[#181510] border border-[#3E3224] ${isCompactLandscape ? 'px-1 py-0' : 'px-1.5 py-0.5 gap-1'}`}>
                <Trees className={isCompactLandscape ? 'w-3 h-3 text-[#58B385]' : 'w-3.5 h-3.5 text-[#58B385]'} />
                <strong className="text-[#EAE2D6]">{save.wood.toLocaleString()}</strong>
              </span>
              <span className={`inline-flex items-center gap-0.5 rounded bg-[#151821] border border-[#323B50] ${isCompactLandscape ? 'px-1 py-0' : 'px-1.5 py-0.5 gap-1'}`}>
                <Pickaxe className={isCompactLandscape ? 'w-3 h-3 text-[#8DA2FB]' : 'w-3.5 h-3.5 text-[#8DA2FB]'} />
                <strong className="text-[#EAE2D6]">{save.iron.toLocaleString()}</strong>
              </span>
              <span className={`inline-flex items-center gap-0.5 rounded bg-[#1B1611] border border-[#443525] ${isCompactLandscape ? 'px-1 py-0' : 'px-1.5 py-0.5 gap-1'}`}>
                <Mountain className={isCompactLandscape ? 'w-3 h-3 text-[#C6A278]' : 'w-3.5 h-3.5 text-[#C6A278]'} />
                <strong className="text-[#EAE2D6]">{save.stone.toLocaleString()}</strong>
              </span>
              <span className={`inline-flex items-center gap-0.5 rounded bg-[#1E1A11] border border-[#4D4023] ${isCompactLandscape ? 'px-1 py-0' : 'px-1.5 py-0.5 gap-1'}`} title="둔전 군량(식량)">
                <Wheat className={isCompactLandscape ? 'w-3 h-3 text-[#E5B85C]' : 'w-3.5 h-3.5 text-[#E5B85C]'} />
                <strong className="text-[#E5B85C]">{(save.food ?? 0).toLocaleString()}</strong>
              </span>
            </div>

            <div
              className={`flex items-center ${
                isPortraitPhone
                  ? 'flex-wrap gap-1.5 py-0.5'
                  : isCompactLandscape
                  ? 'flex-nowrap shrink-0 gap-1'
                  : 'flex-wrap gap-1.5'
              }`}
            >
              {save.canAdvanceDay && (
                <button
                  onClick={handleAdvanceDay}
                  className={`inline-flex items-center gap-1 rounded-md bg-gradient-to-b from-[#2A5E45] to-[#1A3D2C] border border-[#5ED098] text-[#B7F7D6] hover:brightness-110 font-bold whitespace-nowrap shrink-0 cursor-pointer shadow-sm ${
                    isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
                  }`}
                >
                  <SunMedium className={isCompactLandscape ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                  <span>{isPhoneViewport ? '하루' : '하루 보내기'}</span>
                </button>
              )}

              {save.pendingImperialEventId && (
                <button
                  onClick={() => setShowEventModal(true)}
                  data-testid="open-event-btn"
                  className={`inline-flex items-center gap-1 rounded-md bg-gradient-to-b from-[#7C4C1D] to-[#4F2D0F] border border-[#E7BC66] text-[#FFE9B8] hover:brightness-110 font-bold whitespace-nowrap shrink-0 cursor-pointer shadow-sm ${
                    isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
                  }`}
                >
                  <ScrollText className={isCompactLandscape ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                  <span>{isPhoneViewport ? '칙령' : '군주 결단'}</span>
                </button>
              )}

              <button
                onClick={() => setShowTechModal(true)}
                data-testid="open-tech-btn"
                className={`inline-flex items-center gap-1 rounded border border-[#5E472A] bg-[#241B12] hover:border-[#D4A853] text-[#F5CB70] hover:text-[#FFE7A6] transition-colors whitespace-nowrap shrink-0 cursor-pointer font-semibold ${
                  isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1'
                }`}
              >
                <Compass className={isCompactLandscape ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                <span>{isPhoneViewport ? '연구' : '패도 연구'}</span>
                <span className="font-mono-num text-[10px] text-[#DFCAA2]">
                  ({Object.values(save.strategyTechLevels ?? {}).reduce((s, lv) => s + (lv ?? 0), 0)}/{TOTAL_STRATEGY_TECH_MAX_LEVELS})
                </span>
              </button>

              <button
                onClick={() => setShowQuestsModal(true)}
                data-testid="open-quests-btn"
                className={`inline-flex items-center gap-1 rounded border border-[#5E472A] bg-[#241B12] hover:border-[#D4A853] text-[#F5DFAD] hover:text-[#FFF5DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer font-semibold ${
                  isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1'
                }`}
              >
                <ScrollText className={`${isCompactLandscape ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-[#F2C15A]`} />
                <span>{isPhoneViewport ? '군무' : '군공·업적'}</span>
                {claimableRewards.total > 0 && (
                  <span className="font-mono-num text-[10px] font-extrabold text-[#66E3A6]">
                    +{claimableRewards.total}
                  </span>
                )}
              </button>

              <button
                onClick={() => setShowLedgerModal(true)}
                data-testid="open-ledger-btn"
                className={`inline-flex items-center gap-1 rounded border border-[#3B526E] bg-[#18202B] hover:border-[#78B5EE] text-[#99D6FF] hover:text-[#D5EEFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer font-semibold ${
                  isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1'
                }`}
              >
                <Trophy className={isCompactLandscape ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                <span>{isPhoneViewport ? '전적' : '군부 전적'}</span>
              </button>

              <button
                onClick={() => setShowPetModal(true)}
                data-testid="open-pets-btn"
                className={`inline-flex items-center gap-1 rounded border border-[#7C3AED] bg-[#241438] hover:border-[#C084FC] text-[#E9D5FF] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer font-semibold ${
                  isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1'
                }`}
              >
                <Sparkles className={isCompactLandscape ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                <span>{isPhoneViewport ? '펫' : '영수 펫'}</span>
              </button>

              <button
                onClick={() => setSave((p) => ({ ...p, soundMuted: !p.soundMuted }))}
                className={`inline-flex items-center gap-1 rounded border border-[#3E3327] bg-[#18130E] text-[#B8A890] hover:text-[#FAF0DC] whitespace-nowrap shrink-0 cursor-pointer ${
                  isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1'
                }`}
              >
                {save.soundMuted ? (
                  <VolumeX className={isCompactLandscape ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                ) : (
                  <Volume2 className={isCompactLandscape ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                )}
                <span>{save.soundMuted ? '음소거' : '효과음'}</span>
              </button>

              <button
                onClick={handleResetGame}
                className={`inline-flex items-center gap-1 rounded border border-[#4A2E2A] bg-[#1D1311] text-[#C89C94] hover:text-[#FF8A7A] whitespace-nowrap shrink-0 cursor-pointer ${
                  isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1'
                }`}
              >
                <RotateCcw className={isCompactLandscape ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                <span>{isPhoneViewport ? '새로시작' : '새로 시작'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content: Fixed single-screen shell for all tabs on desktop/landscape; scrollable on portrait phone */}
      <main
        className={`flex-1 min-h-0 w-full ${
          isFixedViewportContent
            ? 'flex flex-col overflow-hidden'
            : 'overflow-y-auto overflow-x-hidden overscroll-contain'
        }`}
      >
        <div
          className={
            activeBattle
              ? `flex-1 min-h-0 w-full flex flex-col ${isPhoneViewport ? 'px-0.5 py-0.5' : 'px-1 py-0.5'}`
              : save.started && !isPortraitPhone
              ? `flex-1 min-h-0 h-full w-full max-w-[1360px] mx-auto flex flex-col overflow-hidden ${
                  isCompactLandscape
                    ? 'px-1.5 py-1'
                    : isPhoneViewport
                    ? 'px-2.5 py-1.5'
                    : 'px-4 @3xl:px-6 py-2.5 @3xl:py-3'
                }`
              : `w-full max-w-[1360px] mx-auto ${
                  isCompactLandscape
                    ? 'px-2 py-1.5'
                    : isPhoneViewport
                    ? 'px-2.5 py-2'
                    : 'px-4 @3xl:px-6 py-4 @3xl:py-5'
                }`
          }
        >
          <Suspense fallback={null}>
          {!save.started ? (
            <StarterCampModal onSelectStarter={handleSelectStarter} compact={isPhoneViewport} />
          ) : activeBattle ? (
            <BattleView
              key={activeBattle.id}
              mission={activeBattle}
              formationId={save.formationId}
              formationLevel={save.formationLevels?.[save.formationId] ?? 1}
              formationLevels={save.formationLevels}
              formationSlots={save.formationSlots}
              deployedIds={save.deployedIds}
              roster={save.roster}
              inventory={save.inventory}
              buildings={save.buildings}
              bonds={save.bonds}
              activeCitadelEdicts={save.activeCitadelEdicts ?? []}
              specialRegiments={save.specialRegiments}
              strategicFlags={save.strategicFlags}
              warArts={save.warArts}
              commandSeals={save.commandSeals}
              masterEmblems={save.masterEmblems}
              specialTalismans={save.specialTalismans}
              sacredRelics={save.sacredRelics}
              masterTreasures={save.masterTreasures ?? []}
              equippedMasterTreasures={save.equippedMasterTreasures ?? {}}
              horses={save.horses ?? []}
              citadelReadinessStance={save.citadelReadinessStance ?? 'NORMAL_GARRISON'}
              activeCitadelStratagemOp={save.activeCitadelStratagemOp ?? null}
              rpgTraitLevels={save.rpgTraitLevels}
              heroStatShopLevels={save.heroStatShopLevels}
              familyUnionBonuses={familyUnionEval.bonuses}
              unifiedCollectionBonuses={unifiedCollectionBonuses}
              activeTrainingSupplyId={save.activeTrainingSupplyId ?? null}
              formationWeaponLevels={save.formationWeaponLevels}
              formationWeaponGeuksal={save.formationWeaponGeuksal}
              formationGrades={save.formationGrades}
              diplomacyBonuses={diplomacyBonuses}
              expeditionRationMode={save.expeditionRationMode ?? 'STANDARD'}
              food={save.food ?? 0}
              citadelGovernance={citadelGovernance}
              threeExcellencies={save.threeExcellencies}
              formationDoctrineStates={save.formationDoctrineStates}
              trainingGlobalUnlocks={save.trainingGlobalUnlocks}
              unlockedFormations={save.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS}
              nationalPolicyId={save.nationalPolicyId}
              nationalMilitary={save.nationalMilitary}
              paladinSanctuary={save.paladinSanctuary}
              destinySoul={save.destinySoul}
              legendarySecretArts={save.legendarySecretArts}
              onRecordSecretArtActivation={handleRecordSecretArtActivation}
              pets={save.pets}
              jinhaeChangryongUpgraded={Boolean(save.jinhaeChangryongUpgraded)}
              compact={isPhoneViewport}
              compactLandscape={isCompactLandscape}
              forcedLandscape={forcedLandscape}
              isStageRotated={shouldRotateLandscape}
              onToggleForcedLandscape={() => setForcedLandscape((v) => !v)}
              onFinishBattle={handleFinishBattle}
              onRetreat={() => setActiveBattle(null)}
            />
          ) : (
            <>
              {activeTab === 'CITADEL' && (
                <CitadelView
                  day={save.day}
                  canAdvanceDay={save.canAdvanceDay}
                  gold={save.gold}
                  wood={save.wood}
                  iron={save.iron}
                  stone={save.stone}
                  promotionSeals={save.promotionSeals}
                  masterBooks={save.masterBooks ?? 0}
                  warlordFactionTokens={save.warlordFactionTokens ?? 0}
                  refinementStones={save.refinementStones ?? 0}
                  citadelWorkshopMaterials={save.citadelWorkshopMaterials ?? {}}
                  citadelMasterForgeInvestment={save.citadelMasterForgeInvestment ?? 0}
                  masterTreasureMaterials={save.masterTreasureMaterials ?? {}}
                  masterTreasures={save.masterTreasures ?? []}
                  equippedMasterTreasures={save.equippedMasterTreasures ?? {}}
                  initialTab={citadelInitialTab}
                  tabNonce={citadelTabNonce}
                  citadelAffairsUsed={save.citadelAffairsUsed ?? {}}
                  citadelCouncilUsed={save.citadelCouncilUsed ?? {}}
                  citadelAssignments={save.citadelAssignments ?? {}}
                  citadelCouncilStrategistId={save.citadelCouncilStrategistId}
                  citadelPublicOrder={save.citadelPublicOrder ?? 75}
                  citadelPopularSupport={save.citadelPopularSupport ?? 75}
                  citadelChronicle={save.citadelChronicle ?? []}
                  citadelPolicy={save.citadelPolicy ?? 'BALANCED'}
                  buildings={save.buildings}
                  heroCount={Object.keys(save.roster).length}
                  roster={save.roster}
                  horses={save.horses ?? []}
                  horseItems={save.horseItems ?? normalizeHorseItems(undefined)}
                  orbBag={save.orbBag ?? normalizeOrbBag()}
                  accumulatedSupplyDays={save.accumulatedSupplyDays}
                  lastSupplyClaimDate={save.lastSupplyClaimDate}
                  droppedMilitaryBooks={save.droppedMilitaryBooks}
                  activeCitadelEdicts={save.activeCitadelEdicts ?? []}
                  strategyTechLevels={save.strategyTechLevels ?? {}}
                  conqueredProvinceIds={save.conqueredProvinceIds ?? []}
                  pendingImperialEventId={save.pendingImperialEventId ?? null}
                  claimedCitadelMilestones={save.claimedCitadelMilestones ?? []}
                  citadelTaxLevyUsedToday={Boolean(save.citadelTaxLevyUsedToday)}
                  citadelReliefUsedToday={Boolean(save.citadelReliefUsedToday)}
                  citadelDefenseDoneToday={Boolean(save.citadelDefenseDoneToday)}
                  citadelReadinessStance={save.citadelReadinessStance ?? 'NORMAL_GARRISON'}
                  activeCitadelStratagemOp={save.activeCitadelStratagemOp ?? null}
                  citadelDiplomacyUsedToday={Boolean(save.citadelDiplomacyUsedToday)}
                  citadelDispatches={save.citadelDispatches ?? []}
                  compact={isPhoneViewport}
                  compactLandscape={isCompactLandscape}
                  onUpgradeBuilding={handleUpgradeBuilding}
                  onChangeCitadelPolicy={handleChangeCitadelPolicy}
                  onCollectDailySupply={handleCollectDailySupply}
                  onAdvanceDay={handleAdvanceDay}
                  onPerformCitadelAffair={handlePerformCitadelAffair}
                  onPerformCitadelCouncilOrder={handlePerformCitadelCouncilOrder}
                  onAssignCitadelOfficer={handleAssignCitadelOfficer}
                  onAssignCouncilStrategist={handleAssignCouncilStrategist}
                  onAutoAssignOfficers={handleAutoAssignCitadelOfficers}
                  onPerformCitadelCivicAction={handleCitadelCivicAction}
                  onClaimCitadelMilestone={handleClaimCitadelMilestone}
                  onStartCitadelDefense={handleStartCitadelDefense}
                  onOpenTechModal={() => setShowTechModal(true)}
                  onOpenEventModal={() => setShowEventModal(true)}
                  onOpenUnification={() => {
                    setExpeditionViewMode('UNIFICATION');
                    setActiveTab('EXPEDITION');
                  }}
                  onExchangeMaterial={handleExchangeMaterial}
                  onCraftWorkshopRecipe={handleCraftWorkshopRecipe}
                  onSynthesizeMilitaryBook={handleSynthesizeMilitaryBook}
                  onProduceOrbs={handleProduceCitadelOrbs}
                  onInvestMasterForge={handleInvestMasterForge}
                  onCraftMasterTreasure={handleCraftMasterTreasure}
                  onEnhanceMasterTreasure={handleEnhanceMasterTreasure}
                  onSublimateMasterTreasure={handleSublimateMasterTreasure}
                  onEquipMasterTreasure={handleEquipMasterTreasure}
                  onMythicEnhanceItem={handleMythicEnhanceInventoryItem}
                  onToggleCitadelEdict={handleToggleCitadelEdict}
                  onChangeCitadelReadinessStance={handleChangeCitadelReadinessStance}
                  onLaunchCitadelStratagemOp={handleLaunchCitadelStratagemOp}
                  onPerformCitadelDiplomacy={handlePerformCitadelDiplomacy}
                  onAssignCitadelDispatch={handleAssignCitadelDispatch}
                  onCancelCitadelDispatch={handleCancelCitadelDispatch}
                  onSummonHorse={handleSummonHorse}
                  onFeedHorse={handleFeedHorse}
                  onUpgradeHorseHoof={handleUpgradeHorseHoof}
                  onRetrainHorseSkills={handleRetrainHorseSkills}
                  onAssignHorse={handleAssignHorse}
                  food={save.food ?? 0}
                  herbs={save.herbs ?? 0}
                  expeditionRationMode={save.expeditionRationMode ?? 'STANDARD'}
                  weaponCraftMaterials={save.weaponCraftMaterials ?? {}}
                  formationWeaponLevels={save.formationWeaponLevels ?? {}}
                  formationWeaponGeuksal={save.formationWeaponGeuksal ?? {}}
                  formationId={save.formationId}
                  citadelFacilityOpsUsed={save.citadelFacilityOpsUsed ?? {}}
                  citadelFacilityMastery={save.citadelFacilityMastery ?? {}}
                  citadelActiveIncidentId={save.citadelActiveIncidentId ?? null}
                  citadelIncidentResolvedToday={Boolean(save.citadelIncidentResolvedToday)}
                  familyChronicle={save.familyChronicle}
                  onOperateCitadelFacility={handleOperateCitadelFacility}
                  onOperateAllCitadelFacilities={handleOperateAllCitadelFacilities}
                  onResolveCitadelIncident={handleResolveCitadelIncident}
                  onCraftWeaponMaterial={handleCraftWeaponMaterial}
                  onUpgradeFormationWeapon={handleUpgradeFormationWeapon}
                  onEducateChildAtTaehak={handleEducateChildAtTaehak}
                  onChangeRationMode={handleChangeRationMode}
                  onConvertFoodToHorseFeed={handleConvertFoodToHorseFeed}
                  onExecuteMerchantTrade={handleExecuteMerchantTrade}
                  onFeedHorseWithFood={handleFeedHorseWithFood}
                  onTrainHorseDrill={handleTrainHorseDrill}
                  onUpgradeHorseTack={handleUpgradeHorseTack}
                  onAscendHorse={handleAscendHorse}
                  onRetireHorse={handleRetireHorse}
                  onRecruitOktokki={handleRecruitOktokki}
                  onCreateFirstCheonma={handleCreateFirstCheonma}
                  onFeedHorseSnack={handleFeedHorseSnack}
                  onEvolveHorse={handleEvolveHorse}
                  onClaimHorseAffinityReward={handleClaimHorseAffinityReward}
                  fame={save.fame}
                  recruitTickets={save.recruitTickets}
                  classManuals={save.classManuals}
                  giftWine={save.giftWine}
                  trainingTokens={save.trainingTokens ?? 0}
                  inventory={save.inventory}
                  heroMaterials={save.heroMaterials}
                  storedSkillBooks={save.storedSkillBooks ?? {}}
                  dismantledSkillFragments={save.dismantledSkillFragments ?? 0}
                  specialRegiments={save.specialRegiments}
                  strategicFlags={save.strategicFlags}
                  warArts={save.warArts}
                  commandSeals={save.commandSeals}
                  soundMuted={save.soundMuted}
                  forcedLandscape={forcedLandscape}
                  onToggleSoundMuted={() => setSave((p) => ({ ...p, soundMuted: !p.soundMuted }))}
                  onToggleForcedLandscape={() => setForcedLandscape((v) => !v)}
                  onOpenTab={(tab) => setActiveTab(tab)}
                  onOpenWarehouse={(subTab) => {
                    if (subTab) setWarehouseTab(subTab);
                    setActiveTab('WAREHOUSE');
                  }}
                  onOpenRecruit={() => setShowRecruit(true)}
                  onOpenQuests={() => setShowQuestsModal(true)}
                  onOpenLedger={() => setShowLedgerModal(true)}
                  onOpenCodex={(tab) => setCodexTab(tab)}
                  onOpenWarCouncil={() => {
                    playSfx('scroll_open');
                    setShowWarCouncilModal(true);
                  }}
                  onOpenSeasonalEvents={handleHeaderOpenEvents}
                  unclaimedSeasonalEventCount={unclaimedSeasonalEventCount}
                  onOpenCommandModal={handleHeaderOpenCommand}
                  onOpenPatchNotes={handleHeaderOpenPatch}
                  unreadPatchCount={unreadPatchCount}
                  claimableRewardsCount={claimableRewards.total}
                  strategyTechOfficers={save.strategyTechOfficers ?? [null, null]}
                  onAssignTechOfficer={handleAssignTechOfficer}
                  onResearchTech={handleResearchTech}
                  onBuyItem={handleBuyItem}
                  onBuySupply={handleBuySupply}
                  onBuyHorseItem={handleBuyHorseItem}
                  onBuyHonorBundle={handleBuyHonorBundle}
                  onEquipItem={handleEquipItem}
                  onConsumeMilitaryBook={handleConsumeMilitaryBook}
                  onUseStoredSkillBook={handleUseStoredSkillBook}
                  onDismantleSkillBook={handleDismantleSkillBook}
                  onDismantleAllNonLegendBooks={handleDismantleAllNonLegendBooks}
                  onConvertSkillFragments={handleConvertSkillFragments}
                  threeExcellencies={save.threeExcellencies}
                  warChronicle={save.warChronicle ?? []}
                  onAppointSamgong={handleAppointSamgong}
                  onPromoteSamgongRank={handlePromoteSamgongRank}
                  provinceStates={save.provinceStates}
                  rebelliousProvinceIds={save.rebelliousProvinceIds}
                  nationalPolicyId={save.nationalPolicyId}
                  nationalPolicyCooldownDays={save.nationalPolicyCooldownDays}
                  taxRateTier={save.taxRateTier}
                  monarchHeroId={save.monarchHeroId}
                  chancellorHeroId={save.chancellorHeroId}
                  nationalMilitary={save.nationalMilitary}
                  lastDailyLedger={save.lastDailyLedger}
                  onAssignHeroDomesticJob={handleAssignHeroDomesticJob}
                  onAppointHighOffice={handleAppointHighOffice}
                  onEnactNationalPolicy={handleEnactNationalPolicy}
                  onChangeTaxRateTier={handleChangeTaxRateTier}
                  onConscriptTroops={handleConscriptTroops}
                  onDrillTroops={handleDrillTroops}
                  onAppointProvinceGovernor={handleAppointProvinceGovernor}
                  onUpgradeProvinceSector={handleUpgradeProvinceSector}
                  onPatrolProvince={handlePatrolProvince}
                  onPacifyProvince={handlePacifyProvince}
                  onDevelopProvince={handleDevelopProvince}
                  onAutoEquipMasterTreasures={handleAutoEquipMasterTreasures}
                  onOpenTroopHallMode={(mode, scope) => {
                    setTroopHallInitialMode(mode);
                    if (scope) {
                      setTroopHallInitialScope(scope);
                      setTroopHallScopeNonce((n) => n + 1);
                    }
                    setTroopHallModeNonce((n) => n + 1);
                    setActiveTab('TROOP_HALL');
                  }}
                  onOpenTrainingSubTab={(subTab) => {
                    setTrainingInitialSubTab(subTab);
                    setActiveTab('TRAINING_GROUND');
                  }}
                  onUpgradeGukgiBenefit={handleUpgradeGukgiBenefit}
                  onSettleCaravanTax={handleSettleCaravanTax}
                  onConvertDishToRation={handleConvertDishToRation}
                  onBuyCaravanSupply={handleBuyCaravanSupply}
                  onUpdateCaravanSettings={handleUpdateCaravanSettings}
                  onDepositStableFeed={handleDepositStableFeed}
                  onFeedHorsesFromStorage={handleFeedHorsesFromStorage}
                  onUpdateStableFeedSettings={handleUpdateStableFeedSettings}
                  onChisoGather={handleChisoGather}
                  onChisoCraft={handleChisoCraft}
                  onChisoMaterialAction={handleChisoMaterialAction}
                  onAssignChisoFieldOfficer={handleAssignChisoFieldOfficer}
                  onRemovePlacedFurniture={handleRemovePlacedFurniture}
                  fullSave={save}
                  onBuyChisoItem={handleBuyChisoItem}
                  onCraftLifeItem={handleCraftLifeItem}
                  onBuyRegionalItem={handleBuyRegionalItem}
                  onSellRegionalItem={handleSellRegionalItem}
                  onListAuctionItem={handleListAuctionItem}
                  onBidAuctionItem={handleBidAuctionItem}
                  onBuyoutAuctionItem={handleBuyoutAuctionItem}
                  onCancelAuctionListing={handleCancelAuctionListing}
                  onUseBagItem={handleUseBagItem}
                  unlockedFormations={save.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS}
                  formationLevels={save.formationLevels}
                  formationFragments={save.formationFragments ?? 0}
                  formationGrades={save.formationGrades ?? {}}
                  geukUnlockedFormations={save.geukUnlockedFormations ?? []}
                  rpgTraitLevels={save.rpgTraitLevels ?? {}}
                  trainingGlobalUnlocks={save.trainingGlobalUnlocks ?? { rpgTraitsGlobal: false, statShopGlobal: false }}
                  initialCraftSubTab={citadelCraftSubTab}
                  craftSubTabNonce={citadelCraftSubTabNonce}
                  onUnlockCitadelSpecialFormation={handleUnlockCitadelSpecialFormation}
                  onUpgradeFormationDoctrine={handleUpgradeFormationDoctrine}
                  onSetFormationGradeTier={handleSetFormationGradeTier}
                  onConvertFormationWeaponGeuksal={handleConvertFormationWeaponGeuksal}
                  onUpgradeRpgTrait={handleUpgradeRpgTrait}
                  onUnlockTrainingArmySystemGlobal={handleUnlockTrainingArmySystemGlobal}
                  jinhaeNamMokCount={save.jinhaeNamMokCount ?? 0}
                  jinhaeChangryongUpgraded={Boolean(save.jinhaeChangryongUpgraded)}
                  onUpgradeJinhaeChangryong={handleUpgradeJinhaeChangryong}
                  onReplenishHeroTroops={handleReplenishHeroTroops}
                  onReplenishAllHeroTroops={handleReplenishAllHeroTroops}
                  onCraftMunitions={handleCraftMunitions}
                  onTreatWoundedHero={handleTreatWoundedHero}
                  onReviveFallenHero={handleReviveFallenHero}
                  onOpenPetModal={() => setShowPetModal(true)}
                  initialCastleProvinceId={citadelInitialCastleProvinceId}
                  onAssignCastleRole={handleAssignCastleRole}
                  onAutoAssignCastleRoles={handleAutoAssignCastleRoles}
                  onUpgradeCastleFacility={handleUpgradeCastleFacility}
                  onRecruitCastleTroops={handleRecruitCastleTroops}
                  onTrainCastleTroops={handleTrainCastleTroops}
                  onRepairCastleWall={handleRepairCastleWall}
                  onTransferCastleSupply={handleTransferCastleSupply}
                  onPerformCastleDuty={handlePerformCastleDuty}
                  onRunCastleDefenseSim={handleRunCastleDefenseSim}
                  onToggleCastleAutoDefend={handleToggleCastleAutoDefend}
                  onScoutCastleThreat={handleScoutCastleThreat}
                  onTransferCastleTroops={handleTransferCastleTroops}
                  onReinforceCastleFromCitadel={handleReinforceCastleFromCitadel}
                  onAutoAssignAllCastlesRoles={handleAutoAssignAllCastlesRoles}
                  onPerformAllCastlesDuty={handlePerformAllCastlesDuty}
                  onRunAllCastlesDefenseSim={handleRunAllCastlesDefenseSim}
                  onRepairAllCastlesWall={handleRepairAllCastlesWall}
                  onUpgradeCastleLandmark={handleUpgradeCastleLandmark}
                  onEnactCastleDecree={handleEnactCastleDecree}
                  onUpgradeCastleTrap={handleUpgradeCastleTrap}
                  onRollCastleEvent={handleRollCastleEvent}
                  onResolveCastleEvent={handleResolveCastleEvent}
                  onClaimCastleMilestone={handleClaimCastleMilestone}
                  onHomesteadAdoptAnimal={handleHomesteadAdoptAnimal}
                  onHomesteadFeedAnimal={handleHomesteadFeedAnimal}
                  onHomesteadWaterAnimal={handleHomesteadWaterAnimal}
                  onHomesteadPetAnimal={handleHomesteadPetAnimal}
                  onHomesteadTreatAnimal={handleHomesteadTreatAnimal}
                  onHomesteadHarvestAnimal={handleHomesteadHarvestAnimal}
                  onHomesteadBreedAnimals={handleHomesteadBreedAnimals}
                  onHomesteadFeedAll={handleHomesteadFeedAll}
                  onHomesteadHarvestAll={handleHomesteadHarvestAll}
                  onHomesteadCleanPen={handleHomesteadCleanPen}
                  onHomesteadGatherWater={handleHomesteadGatherWater}
                  onHomesteadStokeHearth={handleHomesteadStokeHearth}
                  onHomesteadCraftFeed={handleHomesteadCraftFeed}
                  onHomesteadCookDish={handleHomesteadCookDish}
                  onHomesteadConsumeDish={handleHomesteadConsumeDish}
                  onHomesteadUpgradeFacility={handleHomesteadUpgradeFacility}
                />
              )}

              {activeTab === 'EXPEDITION' && (
                <ExpeditionView
                  missions={missions}
                  formationSlots={save.formationSlots}
                  activeCitadelEdicts={save.activeCitadelEdicts ?? []}
                  saveState={save}
                  initialViewMode={expeditionViewMode}
                  compact={isPhoneViewport}
                  compactLandscape={isCompactLandscape}
                  onChangeRationMode={handleChangeRationMode}
                  onRefreshMissions={() => {
                    playSfx('select');
                    setSave((p) => ({ ...p, missionsSeed: p.missionsSeed + 1 }));
                  }}
                  onStartBattle={(m) => {
                    setSave((prev) => applyExpeditionSupplyToSave(prev, m));
                    playSfx('skill');
                    setActiveBattle(
                      deduplicateMissionEnemies(randomizeMissionTerrainOnEntry(m), save.roster)
                    );
                  }}
                  onSweepMission={handleSweepMission}
                  onPatrolProvince={handlePatrolProvince}
                  onPacifyProvince={handlePacifyProvince}
                  onDevelopProvince={handleDevelopProvince}
                  onOpenCastleManager={handleOpenCastleManagerFromMap}
                />
              )}

              {activeTab === 'ROSTER' && (
                <HeroRosterView
                  day={save.day}
                  roster={save.roster}
                  inventory={save.inventory}
                  buildings={save.buildings}
                  bonds={save.bonds}
                  formationId={save.formationId}
                  formationSlots={save.formationSlots}
                  formationLevels={save.formationLevels}
                  gold={save.gold}
                  wood={save.wood}
                  iron={save.iron}
                  stone={save.stone}
                  stones={save.refinementStones}
                  classManuals={save.classManuals}
                  promotionSeals={save.promotionSeals}
                  heroMaterials={save.heroMaterials}
                  masterBooks={save.masterBooks ?? 0}
                  warlordFactionTokens={save.warlordFactionTokens ?? 0}
                  droppedMilitaryBooks={save.droppedMilitaryBooks}
                  specialRegiments={save.specialRegiments}
                  strategicFlags={save.strategicFlags}
                  warArts={save.warArts}
                  commandSeals={save.commandSeals}
                  masterEmblems={save.masterEmblems}
                  specialTalismans={save.specialTalismans}
                  sacredRelics={save.sacredRelics}
                  horses={save.horses ?? []}
                  formationPresets={save.formationPresets}
                  unlockedFormations={save.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS}
                  formationGrades={save.formationGrades ?? {}}
                  rpgTraitLevels={save.rpgTraitLevels}
                  heroStatShopLevels={save.heroStatShopLevels}
                  familyUnionBonuses={familyUnionEval.bonuses}
                  unifiedCollectionBonuses={unifiedCollectionBonuses}
                  citadelGovernance={citadelGovernance}
                  threeExcellencies={save.threeExcellencies}
                  trainingGlobalUnlocks={save.trainingGlobalUnlocks}
                  pets={save.pets}
                  jinhaeChangryongUpgraded={Boolean(save.jinhaeChangryongUpgraded)}
                  compact={isPhoneViewport}
                  compactLandscape={isCompactLandscape}
                  onChangeOrPromoteClass={handleChangeOrPromoteClass}
                  onPromoteHero={handlePromoteHeroGrade}
                  onEquipItem={handleEquipItem}
                  onAutoEquipHeroGear={handleAutoEquipHeroGear}
                  onUnequipAllHeroGear={handleUnequipAllHeroGear}
                  onUpgradeItem={handleUpgradeInventoryItem}
                  onSaveFormationPreset={handleSaveFormationPreset}
                  onLoadFormationPreset={handleLoadFormationPreset}
                  onTrainElement={handleTrainElement}
                  onToggleSkill={handleToggleSkill}
                  storedSkillBooks={save.storedSkillBooks ?? {}}
                  gradeSlotItems={normalizeGradeSlotItems(save.gradeSlotItems)}
                  onUseStoredSkillBook={handleUseStoredSkillBook}
                  onExpandGradeSlot={handleExpandGradeSkillSlot}
                  onResetHeroGradeSkills={handleResetHeroGradeSkills}
                  onToggleTrainingSkill={handleToggleTrainingSkill}
                  onUpgradeSkill={handleUpgradeSkill}
                  onAwakenTrait={handleAwakenTrait}
                  onChangeFormation={handleChangeFormation}
                  onChangeHeroFormation={handleChangeHeroFormation}
                  onAssignHeroExtraFormation={handleAssignHeroExtraFormation}
                  onAssignSlot={handleAssignSlot}
                  onRemoveFromFormation={handleRemoveFromFormation}
                  onAutoFillFormation={handleAutoFillFormation}
                  onUpgradeGongsunSkill={handleUpgradeGongsunSkill}
                  onPromoteGongsunRank={handlePromoteGongsunRank}
                  onResetGongsunMaster={handleResetGongsunMaster}
                  onConsumeMilitaryBook={handleConsumeMilitaryBook}
                  onAssignRegiment={handleEquipSpecialRegimentFromRoster}
                  onAssignFlag={handleEquipStrategicFlagFromRoster}
                  onAssignWarArt={handleEquipWarArtFromRoster}
                  onAssignCommandSeal={handleEquipCommandSealFromRoster}
                  onOpenTroopHall={() => {
                    setTroopHallInitialMode('TROOP');
                    setTroopHallInitialScope('NORMAL');
                    setTroopHallModeNonce((n) => n + 1);
                    setActiveTab('TROOP_HALL');
                  }}
                  onOpenSpecialTroopHall={() => {
                    setTroopHallInitialMode('TROOP');
                    setTroopHallInitialScope('SPECIAL');
                    setTroopHallModeNonce((n) => n + 1);
                    setTroopHallScopeNonce((n) => n + 1);
                    setActiveTab('TROOP_HALL');
                  }}
                  onOpenFlagHall={() => {
                    setTroopHallInitialMode('FLAG');
                    setTroopHallModeNonce((n) => n + 1);
                    setActiveTab('TROOP_HALL');
                  }}
                  onOpenWarArtHall={() => {
                    setTroopHallInitialMode('BOOK');
                    setTroopHallModeNonce((n) => n + 1);
                    setActiveTab('TROOP_HALL');
                  }}
                  onOpenCommandSealHall={() => {
                    setTroopHallInitialMode('SEAL');
                    setTroopHallModeNonce((n) => n + 1);
                    setActiveTab('TROOP_HALL');
                  }}
                  citadelMasterForgeInvestment={save.citadelMasterForgeInvestment ?? 0}
                  masterTreasureMaterials={save.masterTreasureMaterials ?? {}}
                  masterTreasures={save.masterTreasures ?? []}
                  equippedMasterTreasures={save.equippedMasterTreasures ?? {}}
                  onEquipMasterTreasure={handleEquipMasterTreasure}
                  onAutoEquipMasterTreasures={handleAutoEquipMasterTreasures}
                  onOpenCitadelCraft={() => {
                    setCitadelInitialTab('CRAFT');
                    setCitadelTabNonce((n) => n + 1);
                    setActiveTab('CITADEL');
                  }}
                  onChangeConstellationPath={handleChangeHeroConstellationPath}
                  onUpgradeConstellation={handleUpgradeHeroConstellation}
                  onOpenSkillCodex={() => setCodexTab('SKILLS')}
                  onOpenSkillGacha={() => {
                    setTrainingInitialSubTab('COURTYARD');
                    setTrainingSubTabNonce((n) => n + 1);
                    setActiveTab('TRAINING_GROUND');
                  }}
                  onOpenTreasureShop={() => {
                    setArmoryTreasureShopNonce((n) => n + 1);
                    setActiveTab('ARMORY');
                  }}
                  onOpenTrainingGround={() => setActiveTab('TRAINING_GROUND')}
                  trainingTokens={save.trainingTokens ?? 0}
                  formationFragments={save.formationFragments ?? 0}
                  geukUnlockedFormations={save.geukUnlockedFormations ?? []}
                  onUnlockFormation={handleUnlockFormation}
                  onCraftFormationWithFragments={handleCraftFormationWithFragments}
                  onUpgradeFormationDoctrine={handleUpgradeFormationDoctrine}
                  onSetFormationGradeTier={handleSetFormationGradeTier}
                  formationDoctrineBooks={save.formationDoctrineBooks ?? 0}
                  formationDoctrineStates={save.formationDoctrineStates ?? {}}
                  onAcquireAttrKeywords={handleAcquireAttrKeywords}
                  onResetAttrKeywords={handleResetAttrKeywords}
                  onAcquireCritTraits={handleAcquireCritTraits}
                  onResetCritTraits={handleResetCritTraits}
                  onTrainFormationDoctrine={handleTrainFormationDoctrine}
                  onCycleFormationDoctrineVariant={handleCycleFormationDoctrineVariant}
                  onSetFormationAcquisitionSlot={handleSetFormationAcquisitionSlot}
                  onUnlockFormationSlot={handleUnlockFormationSlot}
                  highestDifficultyCleared={save.highestDifficultyCleared}
                  clearedDifficulties={save.clearedDifficulties}
                  highestTowerFloor={save.highestTowerFloor}
                  strategyTechLevels={save.strategyTechLevels}
                  onTranscendAwakenHero={handleTranscendAwakenHero}
                  paladinSanctuary={save.paladinSanctuary}
                />
              )}

              {activeTab === 'WAREHOUSE' && (
                <WarehouseView
                  inventory={save.inventory}
                  roster={save.roster}
                  gold={save.gold}
                  wood={save.wood}
                  iron={save.iron}
                  stone={save.stone}
                  stones={save.refinementStones}
                  classManuals={save.classManuals}
                  giftWine={save.giftWine}
                  recruitTickets={save.recruitTickets}
                  promotionSeals={save.promotionSeals}
                  masterBooks={save.masterBooks ?? 0}
                  warlordFactionTokens={save.warlordFactionTokens ?? 0}
                  trainingTokens={save.trainingTokens ?? 0}
                  heroMaterials={save.heroMaterials}
                  droppedMilitaryBooks={
                    save.droppedMilitaryBooks ?? { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 }
                  }
                  storedSkillBooks={save.storedSkillBooks ?? {}}
                  gradeSlotItems={normalizeGradeSlotItems(save.gradeSlotItems)}
                  dismantledSkillFragments={save.dismantledSkillFragments ?? 0}
                  specialRegiments={save.specialRegiments}
                  strategicFlags={save.strategicFlags}
                  warArts={save.warArts}
                  commandSeals={save.commandSeals}
                  initialSubTab={warehouseTab}
                  compact={isPhoneViewport || isCompactLandscape}
                  onEquipItem={handleEquipItem}
                  onConsumeMilitaryBook={handleConsumeMilitaryBook}
                  onUseStoredSkillBook={handleUseStoredSkillBook}
                  onDismantleSkillBook={handleDismantleSkillBook}
                  onDismantleAllNonLegendBooks={handleDismantleAllNonLegendBooks}
                  onConvertSkillFragments={handleConvertSkillFragments}
                  onPromoteHero={handlePromoteHeroGrade}
                  onUpgradeItem={handleUpgradeInventoryItem}
                  onEtchInscription={handleEtchItemInscription}
                  onSalvageItem={handleSalvageInventoryItem}
                  onSalvageBulkRare={handleSalvageBulkNormalRare}
                  fullSave={save}
                  onUseBagItem={handleUseBagItem}
                />
              )}

              {activeTab === 'INTERACTION' && (
                <InteractionView
                  roster={save.roster}
                  bonds={save.bonds}
                  gold={save.gold}
                  food={save.food ?? 0}
                  fame={save.fame}
                  giftWine={save.giftWine}
                  day={save.day}
                  diplomacy={normalizeDiplomacyState(save.diplomacy, save.day)}
                  lastJointTrainingDay={save.lastJointTrainingDay ?? 0}
                  claimedAffectionRewardKeys={save.claimedAffectionRewardKeys ?? []}
                  saveSnapshot={save}
                  familyChronicle={save.familyChronicle}
                  heroMaterials={save.heroMaterials}
                  collectionState={save.collectionState}
                  compact={isPhoneViewport || isCompactLandscape}
                  onPerformInteraction={handlePerformInteraction}
                  onTalkOrGiftHero={handleTalkOrGiftHero}
                  onClaimAffectionReward={handleClaimAffectionReward}
                  onJointTraining={handleJointTraining}
                  onUnlockFamilyChild={handleUnlockFamilyChild}
                  onTrainFamilyChild={handleTrainFamilyChild}
                  onAssignUnionMember={handleAssignUnionMember}
                  onClaimUnionRaidCoins={handleClaimUnionRaidCoins}
                  onBuyUnionShopItem={handleBuyUnionShopItem}
                  onAutoFillUnionGrid={handleAutoFillUnionGrid}
                  onPlaceUnionMemberOnGrid={handlePlaceUnionMemberOnGrid}
                  onRemoveUnionGridMember={handleRemoveUnionGridMember}
                  onSwapUnionInnerSectors={handleSwapUnionInnerSectors}
                  onSwitchUnionPreset={handleSwitchUnionPreset}
                  onPromoteUnionRank={handlePromoteUnionRank}
                  onUpgradeUnionArtifactCrystal={handleUpgradeUnionArtifactCrystal}
                  onAssignUnionChampion={handleAssignUnionChampion}
                  onUpgradeUnionChampionBadge={handleUpgradeUnionChampionBadge}
                  onDiplomacyNegotiate={handleDiplomacyNegotiate}
                  onDiplomacySignTreaty={handleDiplomacySignTreaty}
                  onDiplomacyBreakTreaty={handleDiplomacyBreakTreaty}
                  onRegisterBondSlot={handleRegisterBondSlot}
                  onClaimCollectionReward={handleClaimCollectionReward}
                  onClaimUnionReward={handleClaimUnionReward}
                  onOpenRecruit={() => setShowRecruit(true)}
                  onOpenMoonlightEvent={() => {
                    playSfx('scroll_open');
                    setShowMoonlightBondModal(true);
                  }}
                  moonlightBadgeCount={getMoonlightUnclaimedCount(save.moonlightBondEvent)}
                />
              )}

              {activeTab === 'TROOP_HALL' && (
                <TroopHallView
                  gold={save.gold}
                  militaryFund={save.militaryFund}
                  munitions={save.munitions}
                  saveSnapshot={save}
                  classManuals={save.classManuals}
                  roster={save.roster}
                  inventory={save.inventory}
                  specialRegiments={save.specialRegiments}
                  strategicFlags={save.strategicFlags}
                  warArts={save.warArts}
                  commandSeals={save.commandSeals}
                  masterEmblems={save.masterEmblems}
                  specialTalismans={save.specialTalismans}
                  initialHallMode={troopHallInitialMode}
                  hallModeNonce={troopHallModeNonce}
                  initialTroopScope={troopHallInitialScope}
                  troopScopeNonce={troopHallScopeNonce}
                  compact={isPhoneViewport || isCompactLandscape}
                  onUnlockRegiment={handleUnlockSpecialRegiment}
                  onTrainRegiment={handleTrainSpecialRegiment}
                  onAssignRegiment={handleAssignSpecialRegiment}
                  onEquipItem={handleEquipItem}
                  onUnlockFlag={handleUnlockStrategicFlag}
                  onTrainFlag={handleTrainStrategicFlag}
                  onAssignFlag={handleAssignStrategicFlag}
                  onUnlockWarArt={handleUnlockWarArt}
                  onTrainWarArt={handleTrainWarArt}
                  onAssignWarArt={handleAssignWarArt}
                  onUnlockCommandSeal={handleUnlockCommandSeal}
                  onTrainCommandSeal={handleTrainCommandSeal}
                  onAssignCommandSeal={handleAssignCommandSeal}
                  onUnlockMasterEmblem={handleUnlockMasterEmblem}
                  onUpgradeMasterEmblem={handleUpgradeMasterEmblem}
                  onAssignMasterEmblem={handleAssignMasterEmblem}
                  onUnlockSpecialTalisman={handleUnlockSpecialTalisman}
                  onUpgradeSpecialTalisman={handleUpgradeSpecialTalisman}
                  onSetPrimaryTalisman={handleSetPrimaryTalisman}
                  refinementStones={save.refinementStones}
                  highestDifficultyCleared={save.highestDifficultyCleared}
                  clearedDifficulties={save.clearedDifficulties}
                  highestTowerFloor={save.highestTowerFloor}
                  onRerollFlagAffixes={handleRerollFlagAffixes}
                  onRerollCommandSealAffixes={handleRerollCommandSealAffixes}
                  onAwakenExtremeFlag={handleAwakenExtremeFlag}
                  onAwakenExtremeCommandSeal={handleAwakenExtremeCommandSeal}
                  iron={save.iron}
                  buildings={save.buildings}
                  conqueredProvinceIds={save.conqueredProvinceIds}
                  citadelWorkshopMaterials={save.citadelWorkshopMaterials}
                  paladinSanctuary={save.paladinSanctuary}
                  onUnlockPaladinSanctuary={handleUnlockPaladinSanctuary}
                  onUpgradePaladinSanctuary={handleUpgradePaladinSanctuary}
                  onSelectPaladinVow={handleSelectPaladinVow}
                  onForgePaladinRelic={handleForgePaladinRelic}
                  legendarySecretArts={save.legendarySecretArts}
                  onUnlockSecretArt={handleUnlockSecretArt}
                  onUpgradeSecretArt={handleUpgradeSecretArt}
                  initialHallPillar={troopHallInitialPillar}
                  hallPillarNonce={troopHallPillarNonce}
                  bonds={save.bonds}
                  deployedIds={save.deployedIds}
                  promotionSeals={save.promotionSeals}
                  heroMaterials={save.heroMaterials}
                  destinySoul={save.destinySoul}
                  onUpgradeDestinySoul={handleUpgradeDestinySoul}
                  onDeployDestinySoulPair={handleDeployDestinySoulPair}
                  onForgeDestinyRing={handleForgeDestinyRing}
                  onAutoEquipDestinyRings={handleAutoEquipDestinyRings}
                  onOpenRecruit={() => setShowRecruit(true)}
                />
              )}

              {activeTab === 'RELIC_HALL' && (
                <RelicHallView
                  gold={save.gold}
                  refinementStones={save.refinementStones}
                  iron={save.iron}
                  wood={save.wood}
                  stone={save.stone}
                  classManuals={save.classManuals}
                  sacredRelics={save.sacredRelics}
                  compact={isPhoneViewport || isCompactLandscape}
                  lastRollFeedback={relicRollFeedback}
                  onUpgradeRelic={handleUpgradeSacredRelic}
                  onMaxUpgradeRelic={handleMaxUpgradeSacredRelic}
                  onPromoteRelic={handlePromoteSacredRelic}
                  onRollEngraving={handleRollSacredRelicEngraving}
                  onToggleEngravingLock={handleToggleSacredRelicEngravingLock}
                  onUnlockAllEngravings={handleUnlockAllSacredRelicEngravings}
                />
              )}

              {activeTab === 'TRAINING_GROUND' && (
                <TrainingGroundView
                  roster={save.roster}
                  gold={save.gold}
                  fame={save.fame}
                  wood={save.wood}
                  stone={save.stone}
                  stones={save.refinementStones}
                  trainingTokens={save.trainingTokens ?? 0}
                  rpgTraitLevels={save.rpgTraitLevels ?? {}}
                  heroStatShopLevels={save.heroStatShopLevels ?? {}}
                  trainingSupplies={save.trainingSupplies ?? {}}
                  activeTrainingSupplyId={save.activeTrainingSupplyId ?? null}
                  unlockedFormations={save.unlockedFormations ?? STARTER_UNLOCKED_FORMATIONS}
                  formationLevels={save.formationLevels}
                  formationFragments={save.formationFragments ?? 0}
                  formationGrades={save.formationGrades ?? {}}
                  geukUnlockedFormations={save.geukUnlockedFormations ?? []}
                  formationWeaponLevels={save.formationWeaponLevels ?? {}}
                  formationWeaponGeuksal={save.formationWeaponGeuksal ?? {}}
                  orbBag={save.orbBag ?? normalizeOrbBag()}
                  storedTrainingSkillBooks={save.storedTrainingSkillBooks ?? {}}
                  trainingGachaPullCount={save.trainingGachaPullCount ?? 0}
                  trainingBattlefieldClears={save.trainingBattlefieldClears ?? {}}
                  trainingMasteryClaims={save.trainingMasteryClaims ?? []}
                  dailyTrainingDrills={normalizeDailyTrainingDrills(save.dailyTrainingDrills)}
                  trainingDummyRecords={save.trainingDummyRecords}
                  trainingSeasonState={normalizeTrainingSeasonState(
                    save.trainingSeasonState,
                    save.roster,
                    save.deployedIds
                  )}
                  trainingNurtureInventory={normalizeTrainingNurtureInventory(save.trainingNurtureInventory)}
                  trainingGlobalUnlocks={save.trainingGlobalUnlocks ?? { rpgTraitsGlobal: false, statShopGlobal: false }}
                  saveSnapshot={save}
                  compact={isPhoneViewport || isCompactLandscape}
                  onLaunchTrainingBattle={handleLaunchTrainingBattle}
                  onBuyTrainingSupply={handleBuyTrainingSupply}
                  onSelectTrainingSupply={handleSelectTrainingSupply}
                  onUpgradeRpgTrait={handleUpgradeRpgTrait}
                  onBuyHeroStatShopItem={handleBuyHeroStatShopItem}
                  onUnlockFormation={handleUnlockFormation}
                  onUpgradeFormationDoctrine={handleUpgradeFormationDoctrine}
                  onCraftFormationWithFragments={handleCraftFormationWithFragments}
                  onSetFormationGradeTier={handleSetFormationGradeTier}
                  onConvertFormationWeaponGeuksal={handleConvertFormationWeaponGeuksal}
                  onUseOrbOnHero={handleUseOrbOnHero}
                  onPullTrainingGacha={handlePullTrainingGacha}
                  onDrawTrainingSkillChoices={handleDrawTrainingSkillChoices}
                  onConfirmTrainingSkillChoice={handleConfirmTrainingSkillChoice}
                  onUseStoredTrainingBook={handleUseStoredTrainingBook}
                  onToggleTrainingSkill={handleToggleTrainingSkill}
                  onUpgradeSkill={handleUpgradeSkill}
                  onClaimBattlefieldMilestone={handleClaimBattlefieldMilestone}
                  onClaimTrainingRankReward={handleClaimTrainingRankReward}
                  onRecordDummyStrike={handleRecordDummyStrike}
                  onRecordSimRun={handleRecordSimRun}
                  onClaimDailyTrainingDrill={handleClaimDailyTrainingDrill}
                  onUpdateTrainingSeasonUi={handleUpdateTrainingSeasonUi}
                  onToggleTrainingSquadHero={handleToggleTrainingSquadHero}
                  onClaimTrainingTreasury={handleClaimTrainingTreasury}
                  onResetTrainingSeason={handleResetTrainingSeason}
                  onLearnOrUpgradeTrainingSkillDirect={handleLearnOrUpgradeTrainingSkillDirect}
                  onSaveCustomSkillCategory={handleSaveCustomSkillCategory}
                  onAddCustomSkillCategory={handleAddCustomSkillCategory}
                  onNurtureTrainingFormation={handleNurtureTrainingFormation}
                  onUseTrainingAttrBook={handleUseTrainingAttrBook}
                  onQuickNurtureTrainingAttrs={handleQuickNurtureTrainingAttrs}
                  onUnlockTrainingSkillGlobal={handleUnlockTrainingSkillGlobal}
                  onUnlockTrainingFormationGlobal={handleUnlockTrainingFormationGlobal}
                  onUnlockTrainingAttrGlobal={handleUnlockTrainingAttrGlobal}
                  onUnlockTrainingArmySystemGlobal={handleUnlockTrainingArmySystemGlobal}
                  onSaveTrainingPlan={handleSaveTrainingPlan}
                  onLoadTrainingPlan={handleLoadTrainingPlan}
                  onLaunchWorldBossMission={(m) => {
                    setSave((prev) => applyExpeditionSupplyToSave(prev, m));
                    playSfx('skill');
                    setActiveBattle(randomizeMissionTerrainOnEntry(m));
                  }}
                  onClaimWorldBossMilestone={handleClaimWorldBossMilestone}
                  onRecordDuelResult={handleRecordDuelResult}
                  onClaimGauntletReward={handleClaimGauntletReward}
                  onBuyTrainingMarketBox={handleBuyTrainingMarketBox}
                  onExchangeTrainingMarketCurrency={handleExchangeTrainingMarketCurrency}
                  initialSubTab={trainingInitialSubTab}
                  subTabNonce={trainingSubTabNonce}
                  scenarioInitialSubTab={scenarioInitialSubTab}
                  scenarioSubTabNonce={scenarioSubTabNonce}
                  onBackToCitadel={() => setActiveTab('CITADEL')}
                  onOpenCitadelCraft={(sub) => {
                    setCitadelInitialTab('CRAFT');
                    setCitadelTabNonce((n) => n + 1);
                    setCitadelCraftSubTab(sub ?? 'WORKSHOP');
                    setCitadelCraftSubTabNonce((n) => n + 1);
                    setActiveTab('CITADEL');
                  }}
                  onOpenHeroRoster={() => setActiveTab('ROSTER')}
                  onOpenExpedition={() => setActiveTab('EXPEDITION')}
                  onOpenScenario={(sub) => {
                    setScenarioInitialSubTab(sub ?? 'SPECIAL_BATTLEFIELD');
                    setScenarioSubTabNonce((n) => n + 1);
                    setTrainingInitialSubTab('SCENARIO');
                    setTrainingSubTabNonce((n) => n + 1);
                    setActiveTab('TRAINING_GROUND');
                  }}
                />
              )}

              {activeTab === 'ARMORY' && (
                <ArmoryShopView
                  gold={save.gold}
                  stones={save.refinementStones}
                  fame={save.fame}
                  inventory={save.inventory}
                  storedSkillBooks={save.storedSkillBooks ?? {}}
                  gradeSlotItems={normalizeGradeSlotItems(save.gradeSlotItems)}
                  orbBag={save.orbBag ?? normalizeOrbBag()}
                  rouletteFeaturedItemIds={save.rouletteFeaturedItemIds}
                  rouletteSpinCount={save.rouletteSpinCount ?? 0}
                  jinhaeNamMokCount={save.jinhaeNamMokCount ?? 0}
                  petHerbCount={normalizePetSystemState(save.pets).herbFeedCount}
                  petTreatCount={normalizePetSystemState(save.pets).treatFeedCount}
                  droppedMilitaryBooks={save.droppedMilitaryBooks}
                  openTreasureShopNonce={armoryTreasureShopNonce}
                  compact={isPhoneViewport || isCompactLandscape}
                  onBuyItem={handleBuyItem}
                  onBuyHonorBundle={handleBuyHonorBundle}
                  onSpinRoulette={handleSpinRoulette}
                  onExchangeDaebakItem={handleExchangeDaebakItem}
                  onOpenWarehouseSkillBooks={() => {
                    setWarehouseTab('SKILL_BOOKS');
                    setActiveTab('WAREHOUSE');
                  }}
                  onOpenHeroRoster={() => setActiveTab('ROSTER')}
                  onOpenTrainingGround={() => setActiveTab('TRAINING_GROUND')}
                />
              )}

              {activeTab === 'ENCYCLOPEDIA' && (
                <div className={isPortraitPhone ? 'space-y-3' : 'flex-1 min-h-0 h-full flex flex-col gap-2 overflow-hidden'}>
                  <div className={`relative overflow-hidden rounded-xl border-2 border-[#7E613B] bg-[#17110B] shadow-lg flex items-center justify-between gap-2 shrink-0 ${
                    isCompactLandscape ? 'px-3 py-1.5' : 'px-4 py-2'
                  }`}>
                    <SmartImg
                      src={BACKDROP_IMPERIAL_SCROLL}
                      alt="군웅전 백과사전"
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#17110B]/95 via-[#21170E]/85 to-[#17110B]/95" />
                    <div className="relative z-10 flex items-center gap-2.5 min-w-0 flex-1">
                      <span className={`${isCompactLandscape ? 'w-7 h-7 text-sm' : 'w-8 h-8 text-base'} rounded-lg bg-gradient-to-b from-[#9E2B20] to-[#631710] border border-[#E7B963] flex items-center justify-center font-display font-black text-[#FFF2CF] shadow shrink-0`}>
                        典
                      </span>
                      <div className="min-w-0 flex-1">
                        <h1 className={`${isCompactLandscape ? 'text-xs @xl:text-sm' : 'text-sm @xl:text-base'} font-extrabold text-[#FFF0CE] font-display truncate`}>
                          군웅전 백과사전 · 인물 열전 · 스킬 · 전술 통합 서고
                        </h1>
                        {!isCompactLandscape && (
                          <p className="text-[11px] text-[#DFCAA2] truncate">
                            역사 실존 및 창작 명장의 전기·일화·사서 평전부터 컬렉션, 보물·신기, 전체 스킬, 약점·전술·병종 도감까지 한곳에서 열람합니다.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <CodexView
                    roster={save.roster}
                    inventory={save.inventory}
                    itemEconomy={save.itemEconomy}
                    initialTab="HEROES"
                    compact={isPhoneViewport || isCompactLandscape}
                  />
                </div>
              )}
            </>
          )}
          </Suspense>
        </div>
      </main>

      {/* Portrait Mobile Sticky Bottom Navigation Bar (never in compact landscape) */}
      {isPortraitPhone && save.started && !activeBattle && (
        <nav
          data-testid="mobile-bottom-nav"
          className="shrink-0 grid grid-cols-5 border-t border-[#4B3926] bg-[#14100C] z-30 pb-[env(safe-area-inset-bottom)]"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  playSfx('tab_switch');
                  if (item.id === 'EXPEDITION') setExpeditionViewMode(undefined);
                  setActiveTab(item.id);
                }}
                className={`relative flex flex-col items-center justify-center min-h-[48px] py-1 px-0.5 text-[10px] font-bold transition-colors cursor-pointer ${
                  active ? 'text-[#F5D689] bg-[#241B12]' : 'text-[#A89882] hover:text-[#EAE2D6]'
                }`}
              >
                {item.icon}
                <span className="mt-0.5 truncate max-w-full leading-tight">{item.compactLabel}</span>
                {item.id === 'CITADEL' && save.accumulatedSupplyDays > 0 && (
                  <span className="absolute top-1 right-1 text-[10px] font-mono-num font-bold text-[#5ED098] leading-none">
                    {save.accumulatedSupplyDays}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}

      <Suspense fallback={null}>
      {showRecruit && (
        <RecruitModal
          roster={save.roster}
          gold={save.gold}
          recruitTickets={save.recruitTickets}
          promotionSeals={save.promotionSeals}
          masterBooks={save.masterBooks ?? 0}
          warlordFactionTokens={save.warlordFactionTokens ?? 0}
          heroMaterials={save.heroMaterials}
          gachaPityCount={save.gachaPityCount ?? 0}
          gachaHighPityCount={save.gachaHighPityCount ?? 0}
          gachaHistory={save.gachaHistory ?? []}
          compact={isPhoneViewport}
          onGachaPull={handleGachaPull}
          onPromoteHero={handlePromoteHeroGrade}
          onPromoteGongsunRank={handlePromoteGongsunRank}
          onUpgradeGongsunSkill={handleUpgradeGongsunSkill}
          onResetGongsunMaster={handleResetGongsunMaster}
          onDismantleMasterShards={handleDismantleMasterShards}
          onBuyRecruitTicket={handleBuyRecruitTicket}
          onBuyMasterPackage={handleBuyMasterPackage}
          onOpenDestinySoul={handleHeaderOpenDestinySoul}
          onClose={() => setShowRecruit(false)}
        />
      )}

      {codexTab && (
        <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/86 ${isPhoneViewport ? 'p-1.5' : 'p-2 @xl:p-4'}`}>
          <div className="w-full max-w-6xl max-h-[94%] flex flex-col rounded-xl bg-[#16100B] border-2 border-[#8F6E3E] shadow-[0_24px_60px_rgba(0,0,0,0.85)] overflow-hidden">
            <div
              className={`relative overflow-hidden flex items-center justify-between border-b-2 border-[#6B4E2B] shrink-0 ${
                isPhoneViewport ? 'px-3 py-2' : 'px-4 @xl:px-5 py-3'
              }`}
            >
              <SmartImg
                src={BACKDROP_IMPERIAL_SCROLL}
                alt="황실 병법 서고"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1A120B]/92 via-[#241910]/82 to-[#140E09]/92 pointer-events-none" />
              <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-gradient-to-b from-[#9E2B20] to-[#631710] border border-[#E7B963] flex items-center justify-center font-display font-black text-sm text-[#FFF2CF] shadow shrink-0">
                  典
                </span>
                <div className="min-w-0">
                  <h2 className={`${isPhoneViewport ? 'text-sm' : 'text-base @xl:text-lg'} font-extrabold text-[#FFF0CE] font-display truncate`}>
                    천하 병법 · 컬렉션 · 스킬 · 진형 · 오행 도감
                  </h2>
                  {!isPhoneViewport && (
                    <p className="text-[11px] text-[#DFCAA2] mt-0.5 truncate">
                      전체 스킬 · 컬렉션 전집 달성 현황 · 치명타 상한 · 병종 상성
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => setCodexTab(null)}
                className="relative z-10 p-1.5 rounded-lg border border-[#6E5331] bg-[#241A11]/90 text-[#DFCAA2] hover:text-white hover:border-[#D4A853] transition-colors cursor-pointer shrink-0"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className={`${isPhoneViewport ? 'p-2.5' : 'p-3 @xl:p-5'} overflow-y-auto overscroll-contain bg-gradient-to-b from-[#17110B] to-[#110D08]`}>
              <CodexView
                key={codexTab}
                roster={save.roster}
                inventory={save.inventory}
                itemEconomy={save.itemEconomy}
                initialTab={codexTab}
                compact={isPhoneViewport}
              />
            </div>
          </div>
        </div>
      )}
      {showQuestsModal && (
        <QuestsAchievementsModal
          save={save}
          compact={isPhoneViewport}
          onClaimDailyQuest={handleClaimDailyQuest}
          onClaimAchievement={handleClaimAchievement}
          onClaimAllRewards={handleClaimAllRewards}
          onClose={() => setShowQuestsModal(false)}
        />
      )}

      {showLedgerModal && (
        <WarLedgerModal
          save={save}
          compact={isPhoneViewport}
          onImportSaveJson={handleImportSaveJson}
          onClose={() => setShowLedgerModal(false)}
        />
      )}

      {showTechModal && (
        <StrategyTechModal
          save={save}
          compact={isPhoneViewport}
          onResearchTech={handleResearchTech}
          onAssignTechOfficer={handleAssignTechOfficer}
          onUpgradeGukgiBenefit={handleUpgradeGukgiBenefit}
          onClose={() => setShowTechModal(false)}
        />
      )}

      {showEventModal && save.pendingImperialEventId && (
        <ImperialEventModal
          day={save.day}
          gold={save.gold}
          eventId={save.pendingImperialEventId}
          compact={isPhoneViewport}
          onResolve={handleResolveImperialEvent}
          onClose={() => setShowEventModal(false)}
        />
      )}
      {showPetModal && (
        <PetNurtureModal
          petState={normalizePetSystemState(save.pets)}
          currentDay={save.day}
          gold={save.gold}
          jinhaeNamMokCount={save.jinhaeNamMokCount ?? 0}
          onSelectPet={handleSelectPet}
          onUnlockPet={handleUnlockPet}
          onFeedPet={handleFeedPet}
          onClaimTimedSupply={handleClaimPetTimedSupply}
          onClaimMilestoneReward={handleClaimPetMilestone}
          onOpenDaebakShop={() => {
            setShowPetModal(false);
            setActiveTab('ARMORY');
          }}
          onClose={() => setShowPetModal(false)}
        />
      )}
      {showDestinySoul && (
        <DestinySoulModal
          roster={save.roster}
          deployedIds={save.deployedIds}
          bonds={save.bonds}
          soulState={save.destinySoul}
          inventory={save.inventory}
          gold={save.gold}
          iron={save.iron}
          enhanceStones={save.refinementStones}
          promotionSeals={save.promotionSeals}
          heroMaterials={save.heroMaterials}
          compact={isPhoneViewport}
          onUpgradeSoul={handleUpgradeDestinySoul}
          onDeployPair={handleDeployDestinySoulPair}
          onForgeRing={handleForgeDestinyRing}
          onAutoEquipRings={handleAutoEquipDestinyRings}
          onOpenRecruit={() => setShowRecruit(true)}
          onClose={() => setShowDestinySoul(false)}
        />
      )}
      </Suspense>
      <GlobalDetailModal />
      <WarlordCommandModal
        open={showCommandModal}
        onClose={() => setShowCommandModal(false)}
        season={seasonInfo}
        warlordRank={warlordRank}
        dailyOmen={dailyOmen}
        teamBalance={teamBalance}
        resourceHealth={resourceHealth}
        muted={save.soundMuted}
        sfxVolume={sfxVol}
        bgmEnabled={bgmOn}
        bgmVolume={bgmVol}
        lastSavedLabel={lastSavedLabel}
        onToggleMute={() =>
          setSave((prev) => ({ ...prev, soundMuted: !prev.soundMuted }))
        }
        onChangeSfxVolume={(v) => {
          setSfxVol(v);
          setSfxVolume(v);
        }}
        onToggleBgm={() => {
          const next = !bgmOn;
          setBgmOn(next);
          setBgmEnabled(next);
          pushToast(
            next ? '5음계 배경음악을 켰습니다.' : '배경음악을 껐습니다.',
            'info',
            2000
          );
        }}
        onChangeBgmVolume={(v) => {
          setBgmVol(v);
          setBgmVolume(v);
        }}
        onQuickNavigate={(focus) => {
          if (activeBattle) return;
          if (focus === 'BATTLE') setActiveTab('EXPEDITION');
          else if (focus === 'CITADEL') setActiveTab('CITADEL');
          else if (focus === 'TRAINING') setActiveTab('TRAINING_GROUND');
          else if (focus === 'RECRUIT') setShowRecruit(true);
        }}
        onOpenPatchTimeline={() => {
          playSfx('scroll_open');
          setShowPatchNotesModal(true);
        }}
        onOpenWarCouncil={() => {
          playSfx('scroll_open');
          setShowWarCouncilModal(true);
        }}
        unreadPatchCount={unreadPatchCount}
      />
      <PatchNotesTimelineModal
        open={showPatchNotesModal}
        onClose={() => setShowPatchNotesModal(false)}
        lastReadWaveId={lastReadPatchWaveId}
        onMarkAllRead={(latestWaveId) => {
          writeLastReadPatchWaveId(latestWaveId);
          setLastReadPatchWaveId(latestWaveId);
          playSfx('seal_stamp');
          pushToast('모든 패치노트를 확인 완료로 기록했습니다.', 'success', 2400);
        }}
      />
      <WarCouncilBriefingModal
        open={showWarCouncilModal}
        onClose={() => setShowWarCouncilModal(false)}
        save={save}
        claimableRewardsTotal={claimableRewards.total}
        onActionJump={(target) => {
          if (activeBattle) return;
          playSfx('seal_stamp');
          if (target === 'CITADEL') setActiveTab('CITADEL');
          else if (target === 'EXPEDITION') setActiveTab('EXPEDITION');
          else if (target === 'ROSTER') setActiveTab('ROSTER');
          else if (target === 'TRAINING') setActiveTab('TRAINING_GROUND');
          else if (target === 'QUESTS') setShowQuestsModal(true);
          else if (target === 'RECRUIT') setShowRecruit(true);
          else if (target === 'EVENT') setShowEventModal(true);
        }}
        onSelectHero={() => {
          if (activeBattle) return;
          playSfx('tab_switch');
          setActiveTab('ROSTER');
        }}
      />
      <Suspense fallback={null}>
        <SeasonalEventsModal
          open={showSeasonalEventsModal}
          save={save}
          lastReveal={lastEventReveal}
          onClose={() => setShowSeasonalEventsModal(false)}
          onClaimWelcome={handleClaimEventWelcome}
          onClaimCheckin={handleClaimEventCheckin}
          onClaimMission={handleClaimEventMission}
          onBuyShopItem={handleBuyEventShopItem}
          onDrawChristmasGift={handleDrawChristmasGift}
          onDrawNewYearFortune={handleDrawNewYearFortune}
          onClaimNewYearSebae={handleClaimNewYearSebae}
          onClaimTroopMilestone={handleClaimTroopMilestone}
          onDrawTroopSupply={handleDrawTroopSupply}
          onClaimWinterFeverBoost={handleClaimWinterFeverBoost}
          onDrawWinterFeverCube={handleDrawWinterFeverCube}
          onClaimWinterFeverMilestone={handleClaimWinterFeverMilestone}
          onClaimGoldChariotStamp={handleClaimGoldChariotStamp}
          onSpinGoldChariot={handleSpinGoldChariot}
          onClaimStarFestivalWish={handleClaimStarFestivalWish}
          onDrawStarFestival={handleDrawStarFestival}
          onClaimBanquetToast={handleClaimBanquetToast}
          onDrawBanquetFeast={handleDrawBanquetFeast}
          onClaimBanquetMilestone={handleClaimBanquetMilestone}
          onOpenTroopHall={() => {
            setShowSeasonalEventsModal(false);
            setTroopHallInitialMode('TROOP');
            setTroopHallModeNonce((n) => n + 1);
            setTroopHallInitialScope('SPECIAL');
            setTroopHallScopeNonce((n) => n + 1);
            setActiveTab('TROOP_HALL');
          }}
          onOpenMoonlightEvent={() => {
            setShowSeasonalEventsModal(false);
            playSfx('scroll_open');
            setShowMoonlightBondModal(true);
          }}
        />
      </Suspense>
      <Suspense fallback={null}>
        <MoonlightBondEventModal
          open={showMoonlightBondModal}
          save={save}
          compact={isPhoneViewport || isCompactLandscape}
          onClose={() => setShowMoonlightBondModal(false)}
          onCompleteChapter={handleCompleteMoonlightChapter}
          onClaimGrandReward={handleClaimMoonlightGrandReward}
          onMarkLetterRead={handleMarkMoonlightLetterRead}
          onOpenRecruit={() => setShowRecruit(true)}
          onOpenInteractionCamp={() => setActiveTab('INTERACTION')}
        />
      </Suspense>
      <RpgToastStack
        toasts={toasts}
        onDismiss={dismissToast}
      />
      </div>
    </div>
    </DetailInspectProvider>
  );
}
