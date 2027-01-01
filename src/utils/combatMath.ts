import { buildInventoryMap } from './itemIntegrity';
import {
  WINTER_SKIN_SET_LDR_CAP_BONUS,
  getActiveEquippedSkinUrl,
  isWinterSkinSetCompleteRuntime,
} from '../data/skinsData';
import {
  CASTLE_BUILDINGS,
  CITADEL_ADJACENCY_LINKS,
  CITADEL_BUILDING_GOVERNANCE,
  CITADEL_CASTLE_RANKS,
  CITADEL_POLICIES,
  CITADEL_RPG_INCIDENTS,
  CITADEL_SEASON_EFFECTS,
  CITADEL_WORKSHOP_MATERIALS,
  CITADEL_WORKSHOP_RECIPES,
  COLLECTIONS,
  DIPLOMACY_FACTIONS,
  DIPLOMACY_NEGOTIATION_ACTIONS,
  DIPLOMACY_TREATY_DEFS,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  EXPEDITION_RATION_MODES,
  CITADEL_SPECIAL_FORMATIONS,
  FORMATIONS,
  FORMATION_CRAFT_FRAGMENT_COST,
  FORMATION_GACHA_POOL,
  FORMATION_GACHA_SINGLE_COST,
  FORMATION_GACHA_TEN_COST,
  FORMATION_WEAPON_DEFS,
  GEUK_GRADE_UNLOCK_FRAGMENTS,
  GEUK_GRADE_UNLOCK_GOLD,
  GEUKSAL_WEAPON_FRAGMENT_COST,
  GEUKSAL_WEAPON_GOLD_COST,
  GONGSUNZAN_MASTER_RANKS,
  GONGSUNZAN_MASTER_SKILL_LEVELS,
  GONGSUNZAN_MASTER_SKILL_META,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  HISTORICAL_BONDS,
  HORSE_COMBAT_SKILLS,
  HORSE_TACK_DEFS,
  ITEM_TEMPLATES,
  MASTER_TREASURE_MATERIALS,
  MASTER_TREASURE_SLOT_DEFS,
  MERCHANT_TRADE_OFFERS,
  MILITARY_BOOK_DROPS,
  ORB_CITADEL_CRAFT_COST,
  ORB_DEFS,
  ORB_GACHA_PRICES,
  ORB_GRADES,
  ORB_STAT_BONUS_CAP,
  SKILLS,
  TAEHAK_CURRICULA,
  TERRAIN_INFO,
  TRAITS,
  TROOP_CLASSES,
  WEAPON_CRAFT_MATERIALS,
  WEAPON_CRAFT_MATERIAL_IDS,
  WEATHER_INFO,
  FORMATION_GRADE_DEFS,
  ZHANGLIANG_MASTER_RANKS,
  ZHANGLIANG_MASTER_SKILL_LEVELS,
  ZHANGLIANG_MASTER_SKILL_META,
  GUOJIA_MASTER_RANKS,
  GUOJIA_MASTER_SKILL_LEVELS,
  GUOJIA_MASTER_SKILL_META,
  SUYEONHWA_MASTER_SKILL_LEVELS,
  SUYEONHWA_MASTER_SKILL_META,
  LYUJUN_MASTER_SKILL_LEVELS,
  LYUJUN_MASTER_SKILL_META,
  CAOXING_MASTER_SKILL_LEVELS,
  CAOXING_MASTER_SKILL_META,
  YISUNSIN_MASTER_SKILL_LEVELS,
  YISUNSIN_MASTER_SKILL_META,
  GUOJIA_REJUVENATED_PORTRAIT_URL,
  GUOJIA_REJUVENATION_ITEM_ID,
  GUOJIA_REJUVENATION_SKILL_ID,
  DEFAULT_HERO_PORTRAIT,
  getGongsunSkillLevelDef,
  getMasterRanksForHero,
  getMasterSkillLevelDef,
  getMasterSkillMeta,
  isMasterEligibleHero,
  makePairKey,
  PALADIN_SANCTUARY_MAX_LEVEL,
  PALADIN_SANCTUARY_VOWS,
} from '../data/gameData';
import {
  MAX_TRAINING_SKILLS,
  ROULETTE_EXCLUSIVE_ITEM_IDS,
  TRAINING_GROUND_SKILL_IDS,
} from '../data/skillExpansionData';
import {
  ALL_SPECIAL_REGIMENTS,
  MAX_REGIMENT_LEVEL,
  SPECIAL_REGIMENTS,
  SPECIAL_REGIMENT_MAP,
} from '../data/specialRegiments';
import {
  getHeroMasterEmblemsSummary,
  MASTER_EMBLEMS,
  normalizeMasterEmblemsState,
} from '../data/masterEmblems';
import {
  getArmySpecialTalismanTotals,
  SPECIAL_TALISMANS,
  normalizeSpecialTalismansState,
} from '../data/specialTalismans';
import { getArmySacredRelicTotals } from '../data/sacredRelics';
import {
  MAX_FLAG_LEVEL,
  STRATEGIC_FLAGS,
  STRATEGIC_FLAG_MAP,
} from '../data/strategicFlags';
import {
  MAX_WAR_ART_LEVEL,
  WAR_ARTS,
  WAR_ART_MAP,
} from '../data/warArts';
import {
  COMMAND_SEALS,
  COMMAND_SEAL_MAP,
  MAX_COMMAND_SEAL_LEVEL,
} from '../data/commandSeals';
import {
  CITADEL_READINESS_STANCES,
  CITADEL_STRATAGEM_OPS,
} from '../data/strategyExpansionData';
import {
  deduplicateSkillIdsPreservingOrder,
  getArmyRpgTraitTotals,
  getEffectiveHeroFormationTierForScope,
  getHeroActiveTrainingSkillIdsForScope,
  getHeroTrainingAttrBonusForScope,
  HERO_STAT_SHOP_ITEMS,
  TRAINING_BATTLEFIELD_BUFFS,
  TRAINING_SUPPLIES,
} from '../data/trainingOverhaulData';
import {
  getFormationDoctrineComputed,
  getHeroAttrKeywordBonusStats,
  getRankOnlyMasterBonuses,
} from '../data/heroGrowthData';
import { computeDestinySoulRingOwnerPassive } from '../data/destinySoulData';
import {
  BOSS_SKILL_MECHANICS,
  BossSkillMechanicDef,
  SPECIAL_ENEMY_ARCHETYPES,
} from '../data/bossMechanicsData';
import {
  EXTRA_EFFECTS_BY_SKILL_ID,
  FULL_CLEANSE_IDS_LIST,
  RANGED_ATTACK_SKILL_IDS,
  SINGLE_CLEANSE_IDS_LIST,
  SKILL_ACQUISITION_LABELS,
  SKILL_EFFECT_FAMILY_LABELS,
  SKILL_EFFECT_FAMILY_ORDER,
  buildSharedEffectGroups,
  resolveCanonicalSkillId,
  resolveSharedEffectTemplateId,
  resolveSkillAcquisitionSource,
  resolveSkillEffectFamily,
} from '../data/skillTaxonomy';
import {
  AutoBattleDoctrine,
  BattleUnit,
  BondState,
  BossSkillMechanicId,
  BuildingId,
  CitadelAdjacencyDef,
  CitadelAffairId,
  CitadelCastleRankDef,
  CitadelEdictId,
  CitadelIncidentDef,
  CitadelPolicyId,
  CitadelReadinessStanceDef,
  CitadelReadinessStanceId,
  CitadelSeason,
  CitadelStratagemOpDef,
  CitadelStratagemOpId,
  CitadelWorkshopCraftRecipeDef,
  CitadelWorkshopMaterialDef,
  CitadelWorkshopMaterialId,
  CollectionDef,
  CommandSealDef,
  CommandSealId,
  CommandSealState,
  CommanderTacticId,
  CoreStats,
  DerivedStats,
  DiplomacyActionId,
  DiplomacyActiveBonuses,
  DiplomacyFactionId,
  DiplomacyFactionState,
  DiplomacyLogEntry,
  DiplomacyState,
  ElementType,
  EquipmentSetActiveEntry,
  EquipmentSetBonus,
  EquipmentSetDef,
  EquipmentSetEvaluation,
  EquipmentSetId,
  EquipmentSetTierDef,
  ExpeditionRationMode,
  FamilyChildState,
  FormationDoctrineProgress,
  FormationGachaPullEntry,
  FormationGachaResult,
  FormationGradeTier,
  FormationId,
  FormationSlot,
  FormationWeaponDef,
  FormationWeaponId,
  GameSaveState,
  GlobalCastleBuffs,
  GongsunMasterRankDef,
  GradeSkillSlots,
  HeroConstellationPath,
  HeroInstance,
  TreatyType,
  HeroPromotionTier,
  HeroStatShopKey,
  HorseGrade,
  HorseInstance,
  HorseItemBag,
  HorseItemType,
  HorseSkillDef,
  HorseTier,
  InventoryItem,
  ItemInscriptionId,
  ItemSlot,
  ItemTemplate,
  MasterEmblemState,
  MasterTreasureInstance,
  MissionDef,
  MasterTreasureMaterialId,
  MasterTreasureSlotId,
  MasterTreasureStats,
  MilitaryBookGrade,
  MissionCategory,
  MissionDifficulty,
  OrbBag,
  OrbGrade,
  PaladinSanctuaryState,
  PaladinVowDef,
  PaladinVowId,
  Rarity,
  RouletteSpinResult,
  RpgTraitId,
  SkillAcquisitionSource,
  SkillDef,
  SkillBookGrade,
  SkillEffectFamily,
  SkillExtraEffect,
  SkillGachaPullResult,
  SkillGrade,
  SkillGradeTier,
  SkillLevelSystemMode,
  SkillPassiveStatBonuses,
  SpecialRegimentDef,
  SpecialRegimentMilestone,
  SpecialRegimentScalingStats,
  SpecialRegimentState,
  SpecialTalismanState,
  SacredRelicId,
  SacredRelicState,
  StrategicFlagDef,
  StrategicFlagId,
  StrategicFlagMilestone,
  StrategicFlagScalingStats,
  StrategicFlagState,
  StatusEffectType,
  StrategyDebuffMitigation,
  TaehakCurriculumId,
  TerrainType,
  ThreeExcellenciesState,
  ThreeExcellencySeatDef,
  ThreeExcellencySeatId,
  ThreeExcellencySeatState,
  TrainingBattlefieldBuffId,
  TrainingGlobalUnlocks,
  TrainingSkillChoiceOption,
  TrainingSkillGachaResult,
  TrainingSupplyId,
  TroopClassId,
  TroopFamily,
  WarArtDef,
  WarArtId,
  WarArtState,
  WeaponCraftMaterialId,
  WeatherType,
  NationalMilitaryState,
  NationalPolicyId,
  UnifiedBonusSummary,
} from '../types/game';
import {
  ensureThreeSuppressionAffixes,
  getTranscendentAwakeningBonuses,
  mergeUnitDebuffMitigation,
  summarizeSuppressionAffixes,
} from './debuffSuppressionAffixes';
import { getNationalMilitaryCombatModifiers } from '../systems/military/militarySystem';
import { getHeroDomesticStats } from '../systems/rpg/heroGrowthSystem';
import { getCatalogItem } from '../systems/items/itemCatalog';
import { consumeBagItem, ensureItemEconomy } from '../systems/items/itemInventorySystem';
import type { ItemEconomySaveState } from '../systems/items/itemTypes';

export {
  EXTRA_EFFECTS_BY_SKILL_ID,
  RANGED_ATTACK_SKILL_IDS,
  SKILL_ACQUISITION_LABELS,
  SKILL_EFFECT_FAMILY_LABELS,
  SKILL_EFFECT_FAMILY_ORDER,
  buildSharedEffectGroups,
  resolveSharedEffectTemplateId,
  resolveSkillAcquisitionSource,
  resolveSkillEffectFamily,
};

export const MAX_ELEMENT_LEVEL = 5;
export const MAX_FORMATION_LEVEL = 5;
export const MAX_SKILL_LEVEL = 9;
export const MAX_EQUIPPED_SKILLS = 6;
export const MAX_BASE_SKILLS = 6;
export const MAX_GRADE_SKILLS_TOTAL = 6;
export const MAX_GRADE_TIER_SLOTS = 6;
export {
  MAX_TRAINING_SKILLS,
  ROULETTE_EXCLUSIVE_ITEM_IDS,
  TRAINING_GROUND_SKILL_IDS,
};
export const AFFECTION_MAX = 100;
export const BOOK_EXP_PER_GAIN = 10000;
export const MILITARY_BOOK_GRADE_BY_DIFFICULTY: Record<MissionDifficulty, MilitaryBookGrade> = {
  1: 'LOW',
  2: 'MID',
  3: 'HIGH',
  4: 'LEGEND',
  5: 'LEGEND',
  6: 'LEGEND',
  7: 'LEGEND',
  8: 'LEGEND',
  9: 'LEGEND',
  10: 'LEGEND',
  11: 'LEGEND',
  12: 'LEGEND',
  13: 'LEGEND',
  14: 'LEGEND',
  15: 'LEGEND',
};

export function getMilitaryBookDropCount(
  difficulty: number,
  category?: MissionCategory,
  lootBonusPct = 0
): number {
  let base =
    difficulty >= 13
      ? 7
      : difficulty >= 11
      ? 6
      : difficulty >= 9
      ? 5
      : difficulty >= 7
      ? 4
      : difficulty >= 5
      ? 3
      : difficulty >= 3
      ? 2
      : 1;
  if (category === 'HUNTING_GROUND') base += 1;
  if (lootBonusPct >= 30) base += 1;
  return base;
}

export const BASE_CRIT_CAP = 40;
export const STARTING_PROMOTION_TIER: HeroPromotionTier = 0; // 무조건 D등급부터 시작
export const GONGSUNZAN_MAX_RANK = 8;
export const GONGSUNZAN_MAX_SKILL_LEVEL = 90;

export function getGongsunMasterRank(
  hero?: { id?: string; heroId?: string; gongsunMasterRank?: number } | null
): number {
  if (!hero) return 0;
  const heroId = hero.id ?? hero.heroId ?? '';
  if (!isMasterEligibleHero(heroId)) return 0;
  return Math.max(0, Math.min(GONGSUNZAN_MAX_RANK, Math.floor(hero.gongsunMasterRank ?? 0)));
}

export function getGongsunSkillCap(rank = 0): number {
  const safeRank = Math.max(0, Math.min(GONGSUNZAN_MAX_RANK, Math.floor(rank || 0)));
  return Math.min(GONGSUNZAN_MAX_SKILL_LEVEL, 10 + safeRank * 10);
}

export function getGongsunMasterSkillLevel(
  hero?: { id?: string; heroId?: string; gongsunMasterRank?: number; gongsunMasterSkillLevel?: number } | null
): number {
  if (!hero) return 0;
  const heroId = hero.id ?? hero.heroId ?? '';
  if (!isMasterEligibleHero(heroId)) return 0;
  const cap = getGongsunSkillCap(getGongsunMasterRank(hero));
  return Math.max(1, Math.min(cap, Math.floor(hero.gongsunMasterSkillLevel ?? 1)));
}

export function getNextGongsunMasterRankDef(
  currentRank = 0,
  heroId = 'gongsunzan'
): GongsunMasterRankDef | null {
  const next = Math.floor(currentRank || 0) + 1;
  if (next < 1 || next > GONGSUNZAN_MAX_RANK) return null;
  const ranks = getMasterRanksForHero(heroId);
  return ranks[next - 1] ?? null;
}

export function getGongsunSkillUpgradeCost(nextLevel: number, heroId = 'gongsunzan'): number {
  if (nextLevel <= 1 || nextLevel > GONGSUNZAN_MAX_SKILL_LEVEL) return 0;
  return getMasterSkillLevelDef(heroId, nextLevel).bookCost;
}

export function getGongsunFastUpgradePlan(
  hero: Pick<HeroInstance, 'id' | 'gongsunMasterRank' | 'gongsunMasterSkillLevel'>,
  availableBooks: number
): { targetLevel: number; totalBooksCost: number; levelsGained: number } {
  if (!isMasterEligibleHero(hero.id)) {
    return { targetLevel: 0, totalBooksCost: 0, levelsGained: 0 };
  }
  const rank = getGongsunMasterRank(hero);
  const cap = getGongsunSkillCap(rank);
  const curLv = getGongsunMasterSkillLevel(hero);
  let totalCost = 0;
  let targetLevel = curLv;
  const books = Math.max(0, Math.floor(availableBooks || 0));

  for (let next = curLv + 1; next <= cap; next++) {
    const cost = getGongsunSkillUpgradeCost(next, hero.id);
    if (totalCost + cost > books) break;
    totalCost += cost;
    targetLevel = next;
  }
  return {
    targetLevel,
    totalBooksCost: totalCost,
    levelsGained: targetLevel - curLv,
  };
}

export function getGongsunMasterSpentTotals(
  hero?: Pick<HeroInstance, 'id' | 'gongsunMasterRank' | 'gongsunMasterSkillLevel'> | null
): {
  booksSpent: number;
  shardsSpent: number;
  factionTokensSpent: number;
} {
  if (!hero || !isMasterEligibleHero(hero.id)) {
    return { booksSpent: 0, shardsSpent: 0, factionTokensSpent: 0 };
  }
  const rank = getGongsunMasterRank(hero);
  const skillLv = getGongsunMasterSkillLevel(hero);
  const levelDefs =
    hero.id === 'zhangliang'
      ? ZHANGLIANG_MASTER_SKILL_LEVELS
      : hero.id === 'guojia'
      ? GUOJIA_MASTER_SKILL_LEVELS
      : hero.id === 'suyeonhwa'
      ? SUYEONHWA_MASTER_SKILL_LEVELS
      : hero.id === 'lyujun'
      ? LYUJUN_MASTER_SKILL_LEVELS
      : hero.id === 'caoxing'
      ? CAOXING_MASTER_SKILL_LEVELS
      : hero.id === 'yisunsin'
      ? YISUNSIN_MASTER_SKILL_LEVELS
      : GONGSUNZAN_MASTER_SKILL_LEVELS;
  const rankDefs = getMasterRanksForHero(hero.id);

  let booksSpent = 0;
  for (let lv = 2; lv <= skillLv; lv++) {
    booksSpent += levelDefs[lv - 1]?.bookCost ?? 0;
  }

  let shardsSpent = 0;
  let factionTokensSpent = 0;
  for (let r = 1; r <= rank; r++) {
    const def = rankDefs[r - 1];
    if (!def) continue;
    if (def.costType === 'SHARD') shardsSpent += def.costCount;
    else factionTokensSpent += def.costCount;
  }
  return { booksSpent, shardsSpent, factionTokensSpent };
}

export function getGongsunMasterDerivedBonuses(
  hero: HeroInstance,
  activeTroopClass: TroopClassId,
  trainedCore: CoreStats,
  emblemWoundedBonusPct = 0
): {
  rank: number;
  skillLevel: number;
  maxSpBonus: number;
  archerAtkBonus: number;
  archerDefBonus: number;
  nansaArcherAtkBonus: number;
  nansaArcherDefBonus: number;
  hpCapBonus: number;
  staminaCapBonus: number;
  strategistMagBonus: number;
  zhangliangHpBonus: number;
  zhangliangDmgRedBonus: number;
  woundedReturnPctBonus: number;
  guojiaSpdBonus: number;
  guojiaCritBonus: number;
  guojiaMagDefBonus: number;
  guojiaDmgRedBonus: number;
  suyeonhwaAtkBonus: number;
  suyeonhwaDefBonus: number;
  suyeonhwaSpdBonus: number;
  suyeonhwaCritBonus: number;
  suyeonhwaEvadeBonus: number;
  suyeonhwaDmgRedBonus: number;
  lyujunAtkBonus: number;
  lyujunIntBonus: number;
  lyujunMagBonus: number;
  lyujunCritDmgBonus: number;
  lyujunEvadeBonus: number;
  lyujunDmgRedBonus: number;
  caoxingAtkBonus: number;
  caoxingCritBonus: number;
  caoxingEvadeBonus: number;
  caoxingDefPierceBonus: number;
  caoxingDmgRedBonus: number;
  yisunsinDefBonus: number;
  yisunsinMagBonus: number;
  yisunsinEvadeBonus: number;
  yisunsinDefPierceBonus: number;
  yisunsinDmgRedBonus: number;
} {
  if (!isMasterEligibleHero(hero.id)) {
    return {
      rank: 0,
      skillLevel: 0,
      maxSpBonus: 0,
      archerAtkBonus: 0,
      archerDefBonus: 0,
      nansaArcherAtkBonus: 0,
      nansaArcherDefBonus: 0,
      hpCapBonus: 0,
      staminaCapBonus: 0,
      strategistMagBonus: 0,
      zhangliangHpBonus: 0,
      zhangliangDmgRedBonus: 0,
      woundedReturnPctBonus: 0,
      guojiaSpdBonus: 0,
      guojiaCritBonus: 0,
      guojiaMagDefBonus: 0,
      guojiaDmgRedBonus: 0,
      suyeonhwaAtkBonus: 0,
      suyeonhwaDefBonus: 0,
      suyeonhwaSpdBonus: 0,
      suyeonhwaCritBonus: 0,
      suyeonhwaEvadeBonus: 0,
      suyeonhwaDmgRedBonus: 0,
      lyujunAtkBonus: 0,
      lyujunIntBonus: 0,
      lyujunMagBonus: 0,
      lyujunCritDmgBonus: 0,
      lyujunEvadeBonus: 0,
      lyujunDmgRedBonus: 0,
      caoxingAtkBonus: 0,
      caoxingCritBonus: 0,
      caoxingEvadeBonus: 0,
      caoxingDefPierceBonus: 0,
      caoxingDmgRedBonus: 0,
      yisunsinDefBonus: 0,
      yisunsinMagBonus: 0,
      yisunsinEvadeBonus: 0,
      yisunsinDefPierceBonus: 0,
      yisunsinDmgRedBonus: 0,
    };
  }
  const tpl = HERO_TEMPLATES[hero.id];
  const rank = getGongsunMasterRank(hero);
  const skillLevel = getGongsunMasterSkillLevel(hero);
  const maxSpBonus = Math.floor(skillLevel / 10) * 10;

  const bonusStr = Math.max(0, trainedCore.str - (tpl?.baseStats.str ?? 0));
  const bonusInt = Math.max(0, trainedCore.int - (tpl?.baseStats.int ?? 0));
  const bonusLdr = Math.max(0, trainedCore.ldr - (tpl?.baseStats.ldr ?? 0));
  const bonusAgi = Math.max(0, trainedCore.agi - (tpl?.baseStats.agi ?? 0));
  const totalBonusCore = bonusStr + bonusInt + bonusLdr + bonusAgi;

  if (hero.id === 'zhangliang') {
    const strategistMagBonus = rank >= 6 ? bonusInt : 0;
    const zhangliangHpBonus = rank >= 6 ? bonusLdr * 14 : 0;
    const hpCapBonus = rank >= 7 ? Math.min(1760, Math.floor(totalBonusCore / 2) * 110) : 0;
    const zhangliangDmgRedBonus = rank >= 7 ? 6 : 0;
    const woundedReturnPctBonus =
      (rank >= 1 ? 6 : 0) + (rank >= 4 ? 6 : 0) + Math.max(0, emblemWoundedBonusPct);
    return {
      rank,
      skillLevel,
      maxSpBonus,
      archerAtkBonus: 0,
      archerDefBonus: 0,
      nansaArcherAtkBonus: 0,
      nansaArcherDefBonus: 0,
      hpCapBonus,
      staminaCapBonus: 0,
      strategistMagBonus,
      zhangliangHpBonus,
      zhangliangDmgRedBonus,
      woundedReturnPctBonus,
      guojiaSpdBonus: 0,
      guojiaCritBonus: 0,
      guojiaMagDefBonus: 0,
      guojiaDmgRedBonus: 0,
      suyeonhwaAtkBonus: 0,
      suyeonhwaDefBonus: 0,
      suyeonhwaSpdBonus: 0,
      suyeonhwaCritBonus: 0,
      suyeonhwaEvadeBonus: 0,
      suyeonhwaDmgRedBonus: 0,
      lyujunAtkBonus: 0,
      lyujunIntBonus: 0,
      lyujunMagBonus: 0,
      lyujunCritDmgBonus: 0,
      lyujunEvadeBonus: 0,
      lyujunDmgRedBonus: 0,
      caoxingAtkBonus: 0,
      caoxingCritBonus: 0,
      caoxingEvadeBonus: 0,
      caoxingDefPierceBonus: 0,
      caoxingDmgRedBonus: 0,
      yisunsinDefBonus: 0,
      yisunsinMagBonus: 0,
      yisunsinEvadeBonus: 0,
      yisunsinDefPierceBonus: 0,
      yisunsinDmgRedBonus: 0,
    };
  }

  if (hero.id === 'guojia') {
    const strategistMagBonus = rank >= 6 ? bonusInt : 0;
    const guojiaSpdBonus = rank >= 6 ? Math.round(bonusAgi * 0.6) : 0;
    const guojiaCritBonus = rank >= 6 ? Number((bonusAgi * 0.2).toFixed(1)) : 0;
    const hpCapBonus = rank >= 7 ? Math.min(1520, Math.floor(totalBonusCore / 2) * 95) : 0;
    const guojiaMagDefBonus = rank >= 7 ? 24 : 0;
    const guojiaDmgRedBonus = rank >= 7 ? 5 : 0;
    return {
      rank,
      skillLevel,
      maxSpBonus,
      archerAtkBonus: 0,
      archerDefBonus: 0,
      nansaArcherAtkBonus: 0,
      nansaArcherDefBonus: 0,
      hpCapBonus,
      staminaCapBonus: 0,
      strategistMagBonus,
      zhangliangHpBonus: 0,
      zhangliangDmgRedBonus: 0,
      woundedReturnPctBonus: Math.max(0, emblemWoundedBonusPct),
      guojiaSpdBonus,
      guojiaCritBonus,
      guojiaMagDefBonus,
      guojiaDmgRedBonus,
      suyeonhwaAtkBonus: 0,
      suyeonhwaDefBonus: 0,
      suyeonhwaSpdBonus: 0,
      suyeonhwaCritBonus: 0,
      suyeonhwaEvadeBonus: 0,
      suyeonhwaDmgRedBonus: 0,
      lyujunAtkBonus: 0,
      lyujunIntBonus: 0,
      lyujunMagBonus: 0,
      lyujunCritDmgBonus: 0,
      lyujunEvadeBonus: 0,
      lyujunDmgRedBonus: 0,
      caoxingAtkBonus: 0,
      caoxingCritBonus: 0,
      caoxingEvadeBonus: 0,
      caoxingDefPierceBonus: 0,
      caoxingDmgRedBonus: 0,
      yisunsinDefBonus: 0,
      yisunsinMagBonus: 0,
      yisunsinEvadeBonus: 0,
      yisunsinDefPierceBonus: 0,
      yisunsinDmgRedBonus: 0,
    };
  }

  if (hero.id === 'suyeonhwa') {
    const troopFamily = TROOP_CLASSES[activeTroopClass]?.family;
    const isSpearOrCav = troopFamily === 'SPEAR' || troopFamily === 'CAVALRY';
    const suyeonhwaAtkBonus = (rank >= 5 && isSpearOrCav ? 20 : 0) + (rank >= 6 ? bonusStr : 0);
    const suyeonhwaDefBonus = rank >= 5 && isSpearOrCav ? 16 : 0;
    const suyeonhwaSpdBonus = rank >= 6 ? Math.round(bonusAgi * 0.8) : 0;
    const suyeonhwaCritBonus = rank >= 6 ? Number((bonusAgi * 0.25).toFixed(1)) : 0;
    const suyeonhwaEvadeBonus = rank >= 2 ? 5 : 0;
    const hpCapBonus = rank >= 7 ? Math.min(1600, Math.floor(totalBonusCore / 2) * 100) : 0;
    const suyeonhwaDmgRedBonus = rank >= 7 ? 6 : 0;
    return {
      rank,
      skillLevel,
      maxSpBonus,
      archerAtkBonus: 0,
      archerDefBonus: 0,
      nansaArcherAtkBonus: 0,
      nansaArcherDefBonus: 0,
      hpCapBonus,
      staminaCapBonus: 0,
      strategistMagBonus: 0,
      zhangliangHpBonus: 0,
      zhangliangDmgRedBonus: 0,
      woundedReturnPctBonus: Math.max(0, emblemWoundedBonusPct),
      guojiaSpdBonus: 0,
      guojiaCritBonus: 0,
      guojiaMagDefBonus: 0,
      guojiaDmgRedBonus: 0,
      suyeonhwaAtkBonus,
      suyeonhwaDefBonus,
      suyeonhwaSpdBonus,
      suyeonhwaCritBonus,
      suyeonhwaEvadeBonus,
      suyeonhwaDmgRedBonus,
      lyujunAtkBonus: 0,
      lyujunIntBonus: 0,
      lyujunMagBonus: 0,
      lyujunCritDmgBonus: 0,
      lyujunEvadeBonus: 0,
      lyujunDmgRedBonus: 0,
      caoxingAtkBonus: 0,
      caoxingCritBonus: 0,
      caoxingEvadeBonus: 0,
      caoxingDefPierceBonus: 0,
      caoxingDmgRedBonus: 0,
      yisunsinDefBonus: 0,
      yisunsinMagBonus: 0,
      yisunsinEvadeBonus: 0,
      yisunsinDefPierceBonus: 0,
      yisunsinDmgRedBonus: 0,
    };
  }

  if (hero.id === 'lyujun') {
    const troopFamily = TROOP_CLASSES[activeTroopClass]?.family;
    const isSpearOrCav = troopFamily === 'SPEAR' || troopFamily === 'CAVALRY';
    const lyujunAtkBonus = (rank >= 5 && isSpearOrCav ? 22 : 0) + (rank >= 6 ? bonusStr : 0);
    const lyujunIntBonus = rank >= 5 && isSpearOrCav ? 14 : 0;
    const lyujunMagBonus = rank >= 6 ? bonusInt : 0;
    const lyujunCritDmgBonus = rank >= 6 ? Number((bonusInt * 0.35).toFixed(1)) : 0;
    const lyujunEvadeBonus = rank >= 2 ? 5 : 0;
    const hpCapBonus = rank >= 7 ? Math.min(1600, Math.floor(totalBonusCore / 2) * 100) : 0;
    const lyujunDmgRedBonus = rank >= 7 ? 6 : 0;
    return {
      rank,
      skillLevel,
      maxSpBonus,
      archerAtkBonus: 0,
      archerDefBonus: 0,
      nansaArcherAtkBonus: 0,
      nansaArcherDefBonus: 0,
      hpCapBonus,
      staminaCapBonus: 0,
      strategistMagBonus: 0,
      zhangliangHpBonus: 0,
      zhangliangDmgRedBonus: 0,
      woundedReturnPctBonus: Math.max(0, emblemWoundedBonusPct),
      guojiaSpdBonus: 0,
      guojiaCritBonus: 0,
      guojiaMagDefBonus: 0,
      guojiaDmgRedBonus: 0,
      suyeonhwaAtkBonus: 0,
      suyeonhwaDefBonus: 0,
      suyeonhwaSpdBonus: 0,
      suyeonhwaCritBonus: 0,
      suyeonhwaEvadeBonus: 0,
      suyeonhwaDmgRedBonus: 0,
      lyujunAtkBonus,
      lyujunIntBonus,
      lyujunMagBonus,
      lyujunCritDmgBonus,
      lyujunEvadeBonus,
      lyujunDmgRedBonus,
      caoxingAtkBonus: 0,
      caoxingCritBonus: 0,
      caoxingEvadeBonus: 0,
      caoxingDefPierceBonus: 0,
      caoxingDmgRedBonus: 0,
      yisunsinDefBonus: 0,
      yisunsinMagBonus: 0,
      yisunsinEvadeBonus: 0,
      yisunsinDefPierceBonus: 0,
      yisunsinDmgRedBonus: 0,
    };
  }

  if (hero.id === 'caoxing') {
    const troopFamily = TROOP_CLASSES[activeTroopClass]?.family;
    const isArcher = troopFamily === 'ARCHER';
    const caoxingAtkBonus = (rank >= 5 && isArcher ? 24 : 0) + (rank >= 6 && isArcher ? bonusAgi : 0);
    const caoxingCritBonus = (rank >= 2 ? 6 : 0) + (rank >= 6 ? Number((bonusAgi * 0.25).toFixed(1)) : 0);
    const caoxingEvadeBonus = rank >= 2 ? 5 : 0;
    const caoxingDefPierceBonus = rank >= 6 ? 12 : rank >= 4 ? 6 : 0;
    const hpCapBonus = rank >= 7 ? Math.min(1600, Math.floor(totalBonusCore / 2) * 100) : 0;
    const caoxingDmgRedBonus = rank >= 7 ? 5 : 0;
    return {
      rank,
      skillLevel,
      maxSpBonus,
      archerAtkBonus: 0,
      archerDefBonus: 0,
      nansaArcherAtkBonus: 0,
      nansaArcherDefBonus: 0,
      hpCapBonus,
      staminaCapBonus: 0,
      strategistMagBonus: 0,
      zhangliangHpBonus: 0,
      zhangliangDmgRedBonus: 0,
      woundedReturnPctBonus: Math.max(0, emblemWoundedBonusPct),
      guojiaSpdBonus: 0,
      guojiaCritBonus: 0,
      guojiaMagDefBonus: 0,
      guojiaDmgRedBonus: 0,
      suyeonhwaAtkBonus: 0,
      suyeonhwaDefBonus: 0,
      suyeonhwaSpdBonus: 0,
      suyeonhwaCritBonus: 0,
      suyeonhwaEvadeBonus: 0,
      suyeonhwaDmgRedBonus: 0,
      lyujunAtkBonus: 0,
      lyujunIntBonus: 0,
      lyujunMagBonus: 0,
      lyujunCritDmgBonus: 0,
      lyujunEvadeBonus: 0,
      lyujunDmgRedBonus: 0,
      caoxingAtkBonus,
      caoxingCritBonus,
      caoxingEvadeBonus,
      caoxingDefPierceBonus,
      caoxingDmgRedBonus,
      yisunsinDefBonus: 0,
      yisunsinMagBonus: 0,
      yisunsinEvadeBonus: 0,
      yisunsinDefPierceBonus: 0,
      yisunsinDmgRedBonus: 0,
    };
  }

  if (hero.id === 'yisunsin') {
    const yisunsinDefBonus =
      (rank >= 2 ? 18 : 0) + (rank >= 5 ? 28 : 0) + (rank >= 6 ? Math.round(bonusLdr * 1.2) : 0);
    const yisunsinMagBonus =
      (rank >= 5 ? 24 : 0) + (rank >= 6 ? Math.round(bonusLdr * 0.8) : 0);
    const yisunsinEvadeBonus = rank >= 2 ? 6 : 0;
    const yisunsinDefPierceBonus = rank >= 1 ? 12 : 0;
    const hpCapBonus = rank >= 7 ? Math.min(1800, Math.floor(totalBonusCore / 2) * 110) : 0;
    const yisunsinDmgRedBonus =
      (rank >= 4 ? 8 : 0) + (rank >= 7 ? 6 : 0) + (rank >= 6 ? Number((bonusLdr * 0.1).toFixed(1)) : 0);
    return {
      rank,
      skillLevel,
      maxSpBonus,
      archerAtkBonus: 0,
      archerDefBonus: 0,
      nansaArcherAtkBonus: 0,
      nansaArcherDefBonus: 0,
      hpCapBonus,
      staminaCapBonus: 0,
      strategistMagBonus: 0,
      zhangliangHpBonus: 0,
      zhangliangDmgRedBonus: 0,
      woundedReturnPctBonus: Math.max(0, emblemWoundedBonusPct),
      guojiaSpdBonus: 0,
      guojiaCritBonus: 0,
      guojiaMagDefBonus: 0,
      guojiaDmgRedBonus: 0,
      suyeonhwaAtkBonus: 0,
      suyeonhwaDefBonus: 0,
      suyeonhwaSpdBonus: 0,
      suyeonhwaCritBonus: 0,
      suyeonhwaEvadeBonus: 0,
      suyeonhwaDmgRedBonus: 0,
      lyujunAtkBonus: 0,
      lyujunIntBonus: 0,
      lyujunMagBonus: 0,
      lyujunCritDmgBonus: 0,
      lyujunEvadeBonus: 0,
      lyujunDmgRedBonus: 0,
      caoxingAtkBonus: 0,
      caoxingCritBonus: 0,
      caoxingEvadeBonus: 0,
      caoxingDefPierceBonus: 0,
      caoxingDmgRedBonus: 0,
      yisunsinDefBonus,
      yisunsinMagBonus,
      yisunsinEvadeBonus,
      yisunsinDefPierceBonus,
      yisunsinDmgRedBonus,
    };
  }

  const isArcher = TROOP_CLASSES[activeTroopClass]?.family === 'ARCHER';
  const nansaArcherAtkBonus = rank >= 5 ? 20 : 0;
  const nansaArcherDefBonus = rank >= 5 ? 20 : 0;
  const archerAtkBonus = rank >= 6 && isArcher ? bonusStr : 0;
  const archerDefBonus = rank >= 6 && isArcher ? bonusLdr : 0;
  const staminaCapBonus = rank >= 7 ? Math.min(16, Math.floor(totalBonusCore / 2)) : 0;
  const hpCapBonus = rank >= 7 ? Math.min(1600, Math.floor(totalBonusCore / 2) * 100) : 0;

  return {
    rank,
    skillLevel,
    maxSpBonus,
    archerAtkBonus,
    archerDefBonus,
    nansaArcherAtkBonus,
    nansaArcherDefBonus,
    hpCapBonus,
    staminaCapBonus,
    strategistMagBonus: 0,
    zhangliangHpBonus: 0,
    zhangliangDmgRedBonus: 0,
    woundedReturnPctBonus: Math.max(0, emblemWoundedBonusPct),
    guojiaSpdBonus: 0,
    guojiaCritBonus: 0,
    guojiaMagDefBonus: 0,
    guojiaDmgRedBonus: 0,
    suyeonhwaAtkBonus: 0,
    suyeonhwaDefBonus: 0,
    suyeonhwaSpdBonus: 0,
    suyeonhwaCritBonus: 0,
    suyeonhwaEvadeBonus: 0,
    suyeonhwaDmgRedBonus: 0,
    lyujunAtkBonus: 0,
    lyujunIntBonus: 0,
    lyujunMagBonus: 0,
    lyujunCritDmgBonus: 0,
    lyujunEvadeBonus: 0,
    lyujunDmgRedBonus: 0,
    caoxingAtkBonus: 0,
    caoxingCritBonus: 0,
    caoxingEvadeBonus: 0,
    caoxingDefPierceBonus: 0,
    caoxingDmgRedBonus: 0,
    yisunsinDefBonus: 0,
    yisunsinMagBonus: 0,
    yisunsinEvadeBonus: 0,
    yisunsinDefPierceBonus: 0,
    yisunsinDmgRedBonus: 0,
  };
}

export function isTerrainAdaptiveForTroop(troopClass: TroopClassId, terrain: TerrainType): boolean {
  const fam = TROOP_CLASSES[troopClass]?.family;
  if (fam === 'CAVALRY') return terrain === 'PLAIN';
  if (fam === 'ARCHER') return terrain === 'MOUNTAIN' || terrain === 'FOREST' || terrain === 'PLAIN';
  if (fam === 'SPEAR') return terrain === 'MOUNTAIN' || terrain === 'FOREST';
  if (fam === 'STRATEGIST') return terrain === 'FOREST' || terrain === 'RIVER' || terrain === 'WATERSIDE';
  if (fam === 'GUARDIAN') return terrain === 'FORTRESS' || terrain === 'FOREST';
  return terrain === 'PLAIN';
}

export const SKILL_FRAGMENT_NAME = '병서 잔편';
export const SKILL_FRAGMENTS_PER_RANDOM_BOOK = 10;
export const SKILL_BOOK_GRADE_ORDER: SkillBookGrade[] = ['C', 'B', 'A', 'S', 'LEGEND'];

export function makeSkillBookKey(skillId: string, grade: SkillBookGrade): string {
  return `${skillId}__${grade}`;
}

export function parseSkillBookKey(key: string): { skillId: string; grade: SkillBookGrade } | null {
  const idx = key.lastIndexOf('__');
  if (idx <= 0) return null;
  const skillId = key.slice(0, idx);
  const grade = key.slice(idx + 2) as SkillBookGrade;
  if (!SKILL_BOOK_GRADE_ORDER.includes(grade)) return null;
  if (!SKILLS[skillId]) return null;
  return { skillId, grade };
}

export function getSkillBookGradeLabel(grade: SkillBookGrade): string {
  switch (grade) {
    case 'LEGEND':
      return '전설등급';
    case 'S':
      return 'S등급';
    case 'A':
      return 'A등급';
    case 'B':
      return 'B등급';
    default:
      return 'C등급';
  }
}

export function getSkillBookGradeColor(grade: SkillBookGrade): string {
  switch (grade) {
    case 'LEGEND':
      return '#FF6B4A';
    case 'S':
      return '#F5B041';
    case 'A':
      return '#9B72CF';
    case 'B':
      return '#4F94D4';
    default:
      return '#9EA4B0';
  }
}

export function getSkillBookInitialLevel(grade: SkillBookGrade): number {
  switch (grade) {
    case 'LEGEND':
      return 5; // 전설 Lv.1
    case 'S':
      return 4;
    case 'A':
      return 3;
    case 'B':
      return 2;
    default:
      return 1;
  }
}

export function getSkillDismantleYield(grade: SkillBookGrade): number {
  switch (grade) {
    case 'LEGEND':
      return 0; // 전설 등급 이상은 분해 불가
    case 'S':
      return 5;
    case 'A':
      return 3;
    case 'B':
      return 2;
    default:
      return 1;
  }
}

export function canHeroUseExclusiveItem(heroId: string, templateId?: string): boolean {
  if (!templateId) return true;
  const tpl = ITEM_TEMPLATES[templateId];
  if (!tpl?.exclusiveHeroId) return true;
  return tpl.exclusiveHeroId === heroId;
}

export function canHeroUseExclusiveTroopClass(heroId: string, classId: TroopClassId): boolean {
  const cls = TROOP_CLASSES[classId];
  if (!cls?.exclusiveHeroId) return true;
  return cls.exclusiveHeroId === heroId;
}

export const SKILL_GRADE_TIER_ORDER: SkillGradeTier[] = ['COMMON', 'ADVANCED', 'RARE'];

export const SKILL_GRADE_TIER_LABELS: Record<SkillGradeTier, string> = {
  COMMON: '일반 스킬',
  ADVANCED: '고급 스킬',
  RARE: '희귀 스킬',
};

export const GRADE_SLOT_ITEM_LABELS: Record<SkillGradeTier, string> = {
  COMMON: '일반 슬롯 확장권',
  ADVANCED: '고급 슬롯 확장권',
  RARE: '희귀 슬롯 확장권',
};

export const INITIAL_GRADE_SKILL_SLOTS: GradeSkillSlots = {
  COMMON: 1,
  ADVANCED: 1,
  RARE: 1,
};

export const ROULETTE_SLOT_TIER_WEIGHTS: Record<SkillGradeTier, number> = {
  COMMON: 55,
  ADVANCED: 31,
  RARE: 14,
};

export function getSkillGradeTier(skillOrId: SkillDef | string | undefined): SkillGradeTier | null {
  const sk = typeof skillOrId === 'string' ? SKILLS[skillOrId] : skillOrId;
  if (!sk) return null;
  if (sk.skillGradeTier) return sk.skillGradeTier;
  if (sk.id.startsWith('tac_') && resolveSkillAcquisitionSource(sk) === 'GACHA') {
    return 'COMMON';
  }
  return null;
}

export function getTacticalGradeSkillPool(): SkillDef[] {
  return Object.values(SKILLS).filter(
    (s) =>
      s.id.startsWith('tac_') &&
      !s.id.startsWith('tg_') &&
      s.id !== GONGSUNZAN_MASTER_SKILL_META.id &&
      s.id !== ZHANGLIANG_MASTER_SKILL_META.id &&
      s.id !== GUOJIA_MASTER_SKILL_META.id &&
      s.id !== SUYEONHWA_MASTER_SKILL_META.id &&
      s.id !== LYUJUN_MASTER_SKILL_META.id &&
      s.id !== CAOXING_MASTER_SKILL_META.id &&
      resolveSkillAcquisitionSource(s) === 'GACHA'
  );
}

export function getGradeSkillsByTier(tier: SkillGradeTier): SkillDef[] {
  return getTacticalGradeSkillPool().filter((s) => getSkillGradeTier(s) === tier);
}

export function normalizeHeroGradeSkillSlots(
  slots?: Partial<GradeSkillSlots> | null
): GradeSkillSlots {
  const clampSlot = (v: unknown) => {
    const n = typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : 1;
    return Math.max(1, Math.min(MAX_GRADE_TIER_SLOTS, n));
  };
  return {
    COMMON: clampSlot(slots?.COMMON),
    ADVANCED: clampSlot(slots?.ADVANCED),
    RARE: clampSlot(slots?.RARE),
  };
}

export function normalizeGradeSlotItems(
  bag?: Partial<Record<SkillGradeTier, number>> | null
): Record<SkillGradeTier, number> {
  const clampCount = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
  return {
    COMMON: clampCount(bag?.COMMON),
    ADVANCED: clampCount(bag?.ADVANCED),
    RARE: clampCount(bag?.RARE),
  };
}

const BASE_SKILL_BUCKETS: readonly (readonly string[])[] = [
  ['tac_war_drum', 'tac_spear_wall', 'tac_iron_aegis', 'sk_byeolmo'], // 지원·방어
  ['tac_battle_medic', 'tac_calm'], // 치유·정화
  ['tac_fire_ploy', 'tac_water_flood', 'tac_rockfall', 'tac_wind_ploy', 'tac_confusion_ploy'], // 책략·제어
  ['tac_cavalry_charge', 'tac_iron_breaker', 'tac_crit_focus', 'tac_rain_arrows', 'tac_rout_charge', 'tac_ambush'], // 물리·기동
];

function createSeededHeroRng(seedText: string): () => number {
  let state = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    state ^= seedText.charCodeAt(i);
    state = Math.imul(state, 16777619);
  }
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function getHeroEssentialBaseSkillIds(heroId: string): string[] {
  const tpl = HERO_TEMPLATES[heroId];
  if (!tpl) return [];
  const essentials: string[] = [];
  if (tpl.signatureSkillId && SKILLS[tpl.signatureSkillId]) {
    essentials.push(tpl.signatureSkillId);
  }
  const uniqueNonTac = (tpl.startingSkills ?? []).find(
    (sid) => sid && !sid.startsWith('tac_') && !essentials.includes(sid) && Boolean(SKILLS[sid])
  );
  if (uniqueNonTac) {
    essentials.push(uniqueNonTac);
  }
  return essentials;
}

export function generateHeroBaseSkills(
  heroId: string,
  troopClass?: TroopClassId,
  rng: () => number = Math.random
): string[] {
  const tpl = HERO_TEMPLATES[heroId];
  const family = TROOP_CLASSES[troopClass ?? tpl?.defaultClass ?? 'spearman']?.family;
  const result = [...getHeroEssentialBaseSkillIds(heroId)];
  const used = new Set(result);

  const isCompatible = (sid: string): boolean => {
    const sk = SKILLS[sid];
    if (!sk) return false;
    if (!family || sk.learnableFamilies === 'ALL') return true;
    return sk.learnableFamilies.includes(family);
  };

  for (const bucket of BASE_SKILL_BUCKETS) {
    if (result.length >= MAX_BASE_SKILLS) break;
    const eligible = bucket.filter((sid) => !used.has(sid) && isCompatible(sid));
    if (eligible.length > 0) {
      const picked = eligible[Math.floor(rng() * eligible.length) % eligible.length];
      result.push(picked);
      used.add(picked);
    }
  }

  if (result.length < MAX_BASE_SKILLS) {
    const fallbackPool = BASE_SKILL_BUCKETS.flat().filter((sid) => !used.has(sid) && isCompatible(sid));
    while (result.length < MAX_BASE_SKILLS && fallbackPool.length > 0) {
      const idx = Math.floor(rng() * fallbackPool.length) % fallbackPool.length;
      const [picked] = fallbackPool.splice(idx, 1);
      if (picked && !used.has(picked)) {
        result.push(picked);
        used.add(picked);
      }
    }
  }

  if (result.length < MAX_BASE_SKILLS) {
    for (const sk of getTacticalGradeSkillPool()) {
      if (result.length >= MAX_BASE_SKILLS) break;
      if (!used.has(sk.id)) {
        result.push(sk.id);
        used.add(sk.id);
      }
    }
  }

  return result.slice(0, MAX_BASE_SKILLS);
}

export function normalizeHeroBaseSkills(
  hero: Pick<HeroInstance, 'id' | 'troopClass' | 'baseSkillIds'>
): string[] {
  const essentials = getHeroEssentialBaseSkillIds(hero.id);
  const cleanedExisting = Array.isArray(hero.baseSkillIds)
    ? Array.from(
        new Set(
          hero.baseSkillIds
            .map((sid) => resolveCanonicalSkillId(sid, SKILLS) ?? sid)
            .filter((sid) => Boolean(SKILLS[sid]) && !sid.startsWith('nur_') && !sid.startsWith('tg_'))
        )
      )
    : [];

  if (
    cleanedExisting.length === MAX_BASE_SKILLS &&
    essentials.every((eid) => cleanedExisting.includes(eid))
  ) {
    return cleanedExisting;
  }

  const seeded = generateHeroBaseSkills(
    hero.id,
    hero.troopClass,
    createSeededHeroRng(`base_${hero.id}`)
  );
  if (cleanedExisting.length === 0) return seeded;

  const merged = [...essentials];
  const used = new Set(merged);
  for (const sid of cleanedExisting) {
    if (merged.length >= MAX_BASE_SKILLS) break;
    if (!used.has(sid)) {
      merged.push(sid);
      used.add(sid);
    }
  }
  for (const sid of seeded) {
    if (merged.length >= MAX_BASE_SKILLS) break;
    if (!used.has(sid)) {
      merged.push(sid);
      used.add(sid);
    }
  }
  return merged.slice(0, MAX_BASE_SKILLS);
}

export function getGradeSkillSlotUsage(
  hero: Pick<HeroInstance, 'learnedSkillIds' | 'gradeSkillSlots'>
): {
  slots: GradeSkillSlots;
  learnedIds: string[];
  totalUsed: number;
  totalMax: number;
  totalRemaining: number;
  byTier: Record<SkillGradeTier, { used: number; unlocked: number; remaining: number; skillIds: string[] }>;
} {
  const slots = normalizeHeroGradeSkillSlots(hero.gradeSkillSlots);
  const learnedIds = (hero.learnedSkillIds ?? []).filter(
    (sid) => Boolean(SKILLS[sid]) && getSkillGradeTier(sid) !== null
  );
  const byTier: Record<SkillGradeTier, { used: number; unlocked: number; remaining: number; skillIds: string[] }> = {
    COMMON: { used: 0, unlocked: slots.COMMON, remaining: slots.COMMON, skillIds: [] },
    ADVANCED: { used: 0, unlocked: slots.ADVANCED, remaining: slots.ADVANCED, skillIds: [] },
    RARE: { used: 0, unlocked: slots.RARE, remaining: slots.RARE, skillIds: [] },
  };
  for (const sid of learnedIds) {
    const tier = getSkillGradeTier(sid);
    if (!tier) continue;
    byTier[tier].skillIds.push(sid);
  }
  for (const tier of SKILL_GRADE_TIER_ORDER) {
    byTier[tier].used = byTier[tier].skillIds.length;
    byTier[tier].remaining = Math.max(0, byTier[tier].unlocked - byTier[tier].used);
  }
  const totalUsed = learnedIds.length;
  return {
    slots,
    learnedIds,
    totalUsed,
    totalMax: MAX_GRADE_SKILLS_TOTAL,
    totalRemaining: Math.max(0, MAX_GRADE_SKILLS_TOTAL - totalUsed),
    byTier,
  };
}

export function expandHeroGradeSkillSlot(params: {
  hero: HeroInstance;
  tier: SkillGradeTier;
  gradeSlotItems?: Partial<Record<SkillGradeTier, number>>;
}): {
  ok: boolean;
  reason?: string;
  nextHero: HeroInstance;
  nextGradeSlotItems: Record<SkillGradeTier, number>;
} {
  const { hero, tier, gradeSlotItems } = params;
  const slots = normalizeHeroGradeSkillSlots(hero.gradeSkillSlots);
  const bag = normalizeGradeSlotItems(gradeSlotItems);
  if (slots[tier] >= MAX_GRADE_TIER_SLOTS) {
    return {
      ok: false,
      reason: `${SKILL_GRADE_TIER_LABELS[tier]} 슬롯이 이미 최대(${MAX_GRADE_TIER_SLOTS}개)입니다.`,
      nextHero: hero,
      nextGradeSlotItems: bag,
    };
  }
  if (bag[tier] <= 0) {
    return {
      ok: false,
      reason: `${GRADE_SLOT_ITEM_LABELS[tier]}이(가) 부족합니다. 상점 뽑기에서 획득하세요.`,
      nextHero: hero,
      nextGradeSlotItems: bag,
    };
  }
  return {
    ok: true,
    nextHero: {
      ...hero,
      gradeSkillSlots: {
        ...slots,
        [tier]: slots[tier] + 1,
      },
    },
    nextGradeSlotItems: {
      ...bag,
      [tier]: bag[tier] - 1,
    },
  };
}

export function skillLevelToBookGrade(level: number): SkillBookGrade {
  if (level >= 5) return 'LEGEND';
  if (level >= 4) return 'S';
  if (level >= 3) return 'A';
  if (level >= 2) return 'B';
  return 'C';
}

export function resetHeroGradeSkills(params: {
  hero: HeroInstance;
  storedSkillBooks?: Record<string, number>;
}): {
  ok: boolean;
  reason?: string;
  refundedCount: number;
  nextHero: HeroInstance;
  nextStoredSkillBooks: Record<string, number>;
} {
  const { hero, storedSkillBooks = {} } = params;
  const usage = getGradeSkillSlotUsage(hero);
  if (usage.learnedIds.length === 0) {
    return {
      ok: false,
      reason: '초기화할 등급 스킬이 없습니다.',
      refundedCount: 0,
      nextHero: hero,
      nextStoredSkillBooks: { ...storedSkillBooks },
    };
  }
  const nextStored = { ...storedSkillBooks };
  for (const sid of usage.learnedIds) {
    const lv = Math.max(1, hero.skillLevels?.[sid] ?? 1);
    const grade = skillLevelToBookGrade(lv);
    const key = makeSkillBookKey(sid, grade);
    nextStored[key] = (nextStored[key] ?? 0) + 1;
  }
  const nextLevels = { ...(hero.skillLevels ?? {}) };
  for (const sid of usage.learnedIds) {
    delete nextLevels[sid];
  }
  return {
    ok: true,
    refundedCount: usage.learnedIds.length,
    nextHero: {
      ...hero,
      learnedSkillIds: [],
      equippedSkillIds: [],
      skillLevels: nextLevels,
      gradeSkillSlots: usage.slots,
    },
    nextStoredSkillBooks: nextStored,
  };
}

function rollRandomSkillBookGrade(rng: () => number, guaranteeHigh = false): SkillBookGrade {
  const r = rng() * 100;
  let grade: SkillBookGrade =
    r < 3 ? 'LEGEND' : r < 15 ? 'S' : r < 39 ? 'A' : r < 69 ? 'B' : 'C';
  if (guaranteeHigh && (grade === 'B' || grade === 'C')) {
    const hr = rng();
    grade = hr < 0.08 ? 'LEGEND' : hr < 0.4 ? 'S' : 'A';
  }
  return grade;
}

function rollSkillGradeTier(rng: () => number, guaranteeHigh = false): SkillGradeTier {
  const r = rng() * 100;
  if (guaranteeHigh) {
    return r < 30 ? 'RARE' : r < 72 ? 'ADVANCED' : 'COMMON';
  }
  return r < 14 ? 'RARE' : r < 45 ? 'ADVANCED' : 'COMMON';
}

function pickWeightedGradeSkill(
  tacticalPool: SkillDef[],
  rng: () => number,
  guaranteeHigh = false
): SkillDef {
  const tier = rollSkillGradeTier(rng, guaranteeHigh);
  const tierPool = tacticalPool.filter((s) => getSkillGradeTier(s) === tier);
  const candidates = tierPool.length > 0 ? tierPool : tacticalPool;
  return candidates[Math.floor(rng() * candidates.length)] ?? tacticalPool[0];
}

export function rollSkillGachaToWarehouse(params: {
  count: 1 | 10;
  storedSkillBooks: Record<string, number>;
  rng?: () => number;
}): {
  results: SkillGachaPullResult[];
  nextStoredSkillBooks: Record<string, number>;
} {
  const { count, storedSkillBooks, rng = Math.random } = params;
  const tacticalPool = getTacticalGradeSkillPool();
  const nextStored: Record<string, number> = { ...(storedSkillBooks ?? {}) };
  const results: SkillGachaPullResult[] = [];
  let hadHigh = false;

  for (let i = 0; i < count; i++) {
    const isPitySlot = count === 10 && i === 9 && !hadHigh;
    const pulledGrade = rollRandomSkillBookGrade(rng, isPitySlot);
    if (pulledGrade === 'LEGEND' || pulledGrade === 'S' || pulledGrade === 'A') {
      hadHigh = true;
    }

    const picked = pickWeightedGradeSkill(tacticalPool, rng, isPitySlot || pulledGrade === 'LEGEND' || pulledGrade === 'S');
    const bookKey = makeSkillBookKey(picked.id, pulledGrade);
    nextStored[bookKey] = (nextStored[bookKey] ?? 0) + 1;

    results.push({
      skillId: picked.id,
      skillName: picked.name,
      baseGrade: picked.baseGrade,
      pulledGrade,
      bookKey,
      addedCount: 1,
      outcome: 'STORED',
      newLevel: getSkillBookInitialLevel(pulledGrade),
      bonusStones: 0,
      bonusGold: 0,
    });
  }

  return {
    results,
    nextStoredSkillBooks: nextStored,
  };
}

export function applyStoredSkillBookToHero(params: {
  hero: HeroInstance;
  skillId: string;
  bookGrade: SkillBookGrade;
  storedSkillBooks: Record<string, number>;
  inventory?: InventoryItem[];
}): {
  ok: boolean;
  reason?: string;
  outcome?: 'NEW' | 'LEVEL_UP';
  prevLevel: number;
  newLevel: number;
  nextHero: HeroInstance;
  nextStoredSkillBooks: Record<string, number>;
} {
  const { hero, skillId, bookGrade, storedSkillBooks, inventory = [] } = params;
  const skill = SKILLS[skillId];
  if (!skill) {
    return {
      ok: false,
      reason: '존재하지 않는 스킬입니다.',
      prevLevel: 0,
      newLevel: 0,
      nextHero: hero,
      nextStoredSkillBooks: storedSkillBooks,
    };
  }
  if (skill.id.startsWith('tg_') || resolveSkillAcquisitionSource(skill) === 'TRAINING') {
    return {
      ok: false,
      reason: '연무장 전용 스킬은 연무장에서만 습득할 수 있습니다.',
      prevLevel: 0,
      newLevel: 0,
      nextHero: hero,
      nextStoredSkillBooks: storedSkillBooks,
    };
  }
  if (resolveSkillAcquisitionSource(skill) === 'EQUIPMENT' && !hero.learnedSkillIds.includes(skillId)) {
    return {
      ok: false,
      reason: '장비 착용 전용 스킬은 비서로 습득할 수 없습니다.',
      prevLevel: 0,
      newLevel: 0,
      nextHero: hero,
      nextStoredSkillBooks: storedSkillBooks,
    };
  }
  const key = makeSkillBookKey(skillId, bookGrade);
  const ownedCount = storedSkillBooks[key] ?? 0;
  if (ownedCount <= 0) {
    return {
      ok: false,
      reason: '보유 중인 스킬 비서가 부족합니다.',
      prevLevel: 0,
      newLevel: 0,
      nextHero: hero,
      nextStoredSkillBooks: storedSkillBooks,
    };
  }

  const baseSkillIds = normalizeHeroBaseSkills(hero);
  const ownedMap = getHeroOwnedSkillMap({ ...hero, baseSkillIds }, inventory);
  const alreadyLearned = hero.learnedSkillIds.includes(skillId);
  const initLv = getSkillBookInitialLevel(bookGrade);

  if (!alreadyLearned) {
    if (baseSkillIds.includes(skillId) || ownedMap.equippedItemIds.has(skillId)) {
      return {
        ok: false,
        reason: `${skill.name}은(는) 이미 기본 스킬(6종) 또는 장착 장비로 보유 중입니다.`,
        prevLevel: 0,
        newLevel: 0,
        nextHero: hero,
        nextStoredSkillBooks: storedSkillBooks,
      };
    }

    const tier = getSkillGradeTier(skill) ?? 'COMMON';
    const usage = getGradeSkillSlotUsage(hero);
    if (usage.totalUsed >= MAX_GRADE_SKILLS_TOTAL) {
      return {
        ok: false,
        reason: `등급 스킬은 총 ${MAX_GRADE_SKILLS_TOTAL}개까지만 습득할 수 있습니다. (초기화 후 재습득 가능)`,
        prevLevel: 0,
        newLevel: 0,
        nextHero: hero,
        nextStoredSkillBooks: storedSkillBooks,
      };
    }
    if (usage.byTier[tier].used >= usage.byTier[tier].unlocked) {
      return {
        ok: false,
        reason: `${SKILL_GRADE_TIER_LABELS[tier]} 슬롯(${usage.byTier[tier].unlocked}칸)이 가득 찼습니다. 상점 뽑기에서 ${GRADE_SLOT_ITEM_LABELS[tier]}을(를) 획득해 확장하세요.`,
        prevLevel: 0,
        newLevel: 0,
        nextHero: hero,
        nextStoredSkillBooks: storedSkillBooks,
      };
    }

    const nextLearned = [...hero.learnedSkillIds, skillId];
    const nextEquipped =
      hero.equippedSkillIds.length < MAX_EQUIPPED_SKILLS
        ? [...hero.equippedSkillIds, skillId]
        : [...hero.equippedSkillIds];
    const nextLevels = { ...hero.skillLevels, [skillId]: initLv };
    const nextStored = { ...storedSkillBooks };
    if (ownedCount <= 1) delete nextStored[key];
    else nextStored[key] = ownedCount - 1;

    return {
      ok: true,
      outcome: 'NEW',
      prevLevel: 0,
      newLevel: initLv,
      nextHero: {
        ...hero,
        baseSkillIds,
        gradeSkillSlots: usage.slots,
        learnedSkillIds: nextLearned,
        equippedSkillIds: nextEquipped,
        skillLevels: nextLevels,
      },
      nextStoredSkillBooks: nextStored,
    };
  }

  const curLv = Math.max(1, hero.skillLevels[skillId] ?? 1);
  if (curLv >= MAX_SKILL_LEVEL) {
    return {
      ok: false,
      reason: `${skill.name}은(는) 이미 최고 등급(${getSkillGrade(MAX_SKILL_LEVEL)})입니다.`,
      prevLevel: curLv,
      newLevel: curLv,
      nextHero: hero,
      nextStoredSkillBooks: storedSkillBooks,
    };
  }

  const nextLv = Math.min(MAX_SKILL_LEVEL, Math.max(curLv + 1, initLv));
  const nextLevels = { ...hero.skillLevels, [skillId]: nextLv };
  const nextStored = { ...storedSkillBooks };
  if (ownedCount <= 1) delete nextStored[key];
  else nextStored[key] = ownedCount - 1;

  return {
    ok: true,
    outcome: 'LEVEL_UP',
    prevLevel: curLv,
    newLevel: nextLv,
    nextHero: {
      ...hero,
      skillLevels: nextLevels,
    },
    nextStoredSkillBooks: nextStored,
  };
}

export function dismantleStoredSkillBook(params: {
  storedSkillBooks: Record<string, number>;
  skillId: string;
  grade: SkillBookGrade;
  count?: number;
}): {
  ok: boolean;
  reason?: string;
  fragmentsGained: number;
  dismantledCount: number;
  nextStoredSkillBooks: Record<string, number>;
} {
  const { storedSkillBooks, skillId, grade, count = 1 } = params;
  if (grade === 'LEGEND') {
    return {
      ok: false,
      reason: '전설 등급 이상 스킬 비서는 분해할 수 없습니다.',
      fragmentsGained: 0,
      dismantledCount: 0,
      nextStoredSkillBooks: storedSkillBooks,
    };
  }
  const key = makeSkillBookKey(skillId, grade);
  const owned = storedSkillBooks[key] ?? 0;
  const used = Math.min(owned, Math.max(1, Math.floor(count)));
  if (owned <= 0 || used <= 0) {
    return {
      ok: false,
      reason: '분해할 스킬 비서가 없습니다.',
      fragmentsGained: 0,
      dismantledCount: 0,
      nextStoredSkillBooks: storedSkillBooks,
    };
  }

  const nextStored = { ...storedSkillBooks };
  if (owned - used <= 0) delete nextStored[key];
  else nextStored[key] = owned - used;

  return {
    ok: true,
    fragmentsGained: used * getSkillDismantleYield(grade),
    dismantledCount: used,
    nextStoredSkillBooks: nextStored,
  };
}

export function dismantleAllNonLegendSkillBooks(storedSkillBooks: Record<string, number>): {
  fragmentsGained: number;
  dismantledCount: number;
  nextStoredSkillBooks: Record<string, number>;
} {
  const nextStored: Record<string, number> = {};
  let fragmentsGained = 0;
  let dismantledCount = 0;

  for (const [key, qty] of Object.entries(storedSkillBooks ?? {})) {
    if (!qty || qty <= 0) continue;
    const parsed = parseSkillBookKey(key);
    if (!parsed) continue;
    if (parsed.grade === 'LEGEND') {
      nextStored[key] = qty;
    } else {
      dismantledCount += qty;
      fragmentsGained += qty * getSkillDismantleYield(parsed.grade);
    }
  }

  return { fragmentsGained, dismantledCount, nextStoredSkillBooks: nextStored };
}

export function convertFragmentsToRandomSkillBook(params: {
  fragments: number;
  storedSkillBooks: Record<string, number>;
  rng?: () => number;
}): {
  ok: boolean;
  reason?: string;
  fragmentsLeft: number;
  nextStoredSkillBooks: Record<string, number>;
  skillId?: string;
  skillName?: string;
  grade?: SkillBookGrade;
  bookKey?: string;
} {
  const { fragments, storedSkillBooks, rng = Math.random } = params;
  if (fragments < SKILL_FRAGMENTS_PER_RANDOM_BOOK) {
    return {
      ok: false,
      reason: `${SKILL_FRAGMENT_NAME} ${SKILL_FRAGMENTS_PER_RANDOM_BOOK}개가 필요합니다.`,
      fragmentsLeft: fragments,
      nextStoredSkillBooks: storedSkillBooks,
    };
  }
  const tacticalPool = getTacticalGradeSkillPool();
  const grade = rollRandomSkillBookGrade(rng, false);
  const picked = pickWeightedGradeSkill(tacticalPool, rng, grade === 'LEGEND' || grade === 'S');
  const bookKey = makeSkillBookKey(picked.id, grade);
  const nextStored = { ...(storedSkillBooks ?? {}), [bookKey]: (storedSkillBooks?.[bookKey] ?? 0) + 1 };

  return {
    ok: true,
    fragmentsLeft: fragments - SKILL_FRAGMENTS_PER_RANDOM_BOOK,
    nextStoredSkillBooks: nextStored,
    skillId: picked.id,
    skillName: picked.name,
    grade,
    bookKey,
  };
}

// === 기본 6스킬 & 등급 슬롯 정규화 (연무장 전용 스킬과 분리) ===
export function syncAutoUnlockedNurtureSkills(hero: HeroInstance): HeroInstance {
  const nextBaseSkillIds = normalizeHeroBaseSkills(hero);
  const nextGradeSkillSlots = normalizeHeroGradeSkillSlots(hero.gradeSkillSlots);
  const nextSkillLevels = { ...(hero.skillLevels ?? {}) };
  for (const sid of nextBaseSkillIds) {
    if (!nextSkillLevels[sid]) nextSkillLevels[sid] = 1;
  }

  const trainingSet = new Set(TRAINING_GROUND_SKILL_IDS);
  const nextLearnedTraining = Array.isArray(hero.learnedTrainingSkillIds)
    ? Array.from(new Set(hero.learnedTrainingSkillIds.filter((id) => trainingSet.has(id) && Boolean(SKILLS[id]))))
    : [];
  const learnedTrainingSet = new Set(nextLearnedTraining);
  const nextEquippedTraining = Array.isArray(hero.equippedTrainingSkillIds)
    ? Array.from(
        new Set(hero.equippedTrainingSkillIds.filter((id) => learnedTrainingSet.has(id)))
      ).slice(0, MAX_TRAINING_SKILLS)
    : [];

  return {
    ...hero,
    baseSkillIds: nextBaseSkillIds,
    gradeSkillSlots: nextGradeSkillSlots,
    unlockedNurtureSkillIds: [],
    equippedNurtureSkillIds: [],
    learnedTrainingSkillIds: nextLearnedTraining,
    equippedTrainingSkillIds: nextEquippedTraining,
    skillLevels: nextSkillLevels,
  };
}

export function toggleHeroTrainingSkillEquip(hero: HeroInstance, skillId: string): HeroInstance {
  const learned = hero.learnedTrainingSkillIds ?? [];
  if (!learned.includes(skillId)) return hero;
  const current = hero.equippedTrainingSkillIds ?? [];
  const nextEquipped = current.includes(skillId)
    ? current.filter((id) => id !== skillId)
    : current.length >= MAX_TRAINING_SKILLS
    ? [...current.slice(1), skillId]
    : [...current, skillId];
  return {
    ...hero,
    equippedTrainingSkillIds: nextEquipped,
  };
}

export function getHeroPassiveSkillBonuses(
  hero: Pick<
    HeroInstance,
    | 'id'
    | 'troopClass'
    | 'baseSkillIds'
    | 'equippedTrainingSkillIds'
    | 'trainingGlobalUnlockedSkillIds'
    | 'equippedSkillIds'
    | 'skillLevels'
    | 'equippedItems'
  > &
    Partial<Pick<HeroInstance, 'level' | 'promotionTier' | 'allocatedStats' | 'bookBonusStats' | 'bookExp'>>,
  inventory: InventoryItem[] = [],
  battleScope: 'TRAINING' | 'GLOBAL' = 'TRAINING'
): Required<SkillPassiveStatBonuses> {
  const out: Required<SkillPassiveStatBonuses> = {
    str: 0,
    int: 0,
    ldr: 0,
    agi: 0,
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    evadeBonus: 0,
    spRegenPerTurn: 0,
    dmgReductionPct: 0,
  };
  const itemGrantedIds: string[] = [];
  if (hero.equippedItems && inventory.length > 0) {
    const invMap = buildInventoryMap(inventory);
    for (const instId of Object.values(hero.equippedItems)) {
      if (!instId) continue;
      const inv = invMap.get(instId);
      if (!inv) continue;
      const tpl = ITEM_TEMPLATES[inv.templateId];
      if (tpl?.grantedSkillIds?.length) {
        itemGrantedIds.push(...tpl.grantedSkillIds);
      }
    }
  }
  const activeTrainingIds = getHeroActiveTrainingSkillIdsForScope(hero, battleScope);
  const rawBaseIds = hero.id ? normalizeHeroBaseSkills(hero) : (hero.baseSkillIds ?? []);
  const unlockedSlotCount = getHeroUnlockedBaseSkillSlotCount({
    level: hero.level ?? 1,
    promotionTier: hero.promotionTier ?? 0,
    allocatedStats: hero.allocatedStats ?? { str: 0, int: 0, ldr: 0, agi: 0 },
    bookBonusStats: hero.bookBonusStats ?? { str: 0, int: 0, ldr: 0, agi: 0 },
    bookExp: hero.bookExp,
  });
  const baseIds = rawBaseIds.slice(0, unlockedSlotCount);
  const activeIds = deduplicateSkillIdsPreservingOrder([
    ...baseIds,
    ...activeTrainingIds,
    ...(hero.equippedSkillIds ?? []),
    ...itemGrantedIds,
  ]);
  for (const sid of activeIds) {
    const sk = SKILLS[sid];
    if (!sk?.isPassive || !sk.passiveStatBonuses) continue;
    const lv = Math.max(1, hero.skillLevels?.[sid] ?? 1);
    const scale = 1 + (lv - 1) * 0.08;
    const b = sk.passiveStatBonuses;
    out.str += Math.round((b.str ?? 0) * scale);
    out.int += Math.round((b.int ?? 0) * scale);
    out.ldr += Math.round((b.ldr ?? 0) * scale);
    out.agi += Math.round((b.agi ?? 0) * scale);
    out.atkPct += Math.round((b.atkPct ?? 0) * scale);
    out.magPct += Math.round((b.magPct ?? 0) * scale);
    out.defPct += Math.round((b.defPct ?? 0) * scale);
    out.hpPct += Math.round((b.hpPct ?? 0) * scale);
    out.critBonus += Math.round((b.critBonus ?? 0) * scale);
    out.evadeBonus += Math.round((b.evadeBonus ?? 0) * scale);
    out.spRegenPerTurn += Math.round((b.spRegenPerTurn ?? 0) * scale);
    out.dmgReductionPct += Math.round((b.dmgReductionPct ?? 0) * scale);
  }
  return out;
}

export function getUnitPassiveSkillCombatEffects(
  unit: Pick<
    BattleUnit,
    | 'equippedSkillIds'
    | 'equippedTrainingSkillIds'
    | 'equippedWeaponTemplateId'
    | 'equippedArmorTemplateId'
    | 'equippedHelmetTemplateId'
    | 'equippedGauntletTemplateId'
    | 'equippedBookTemplateId'
    | 'equippedShipTemplateId'
    | 'equippedHorseTemplateId'
    | 'equippedRingTemplateId'
    | 'equippedFlagTemplateId'
    | 'equippedTemplateIds'
    | 'skillLevels'
  >
): { spRegenPerTurn: number; dmgReductionPct: number } {
  let spRegenPerTurn = 0;
  let dmgReductionPct = 0;
  const activeIds = new Set<string>([
    ...(unit.equippedSkillIds ?? []),
    ...(unit.equippedTrainingSkillIds ?? []),
    ...getUnitAllTreasureSkillIds(unit),
  ]);
  for (const sid of activeIds) {
    const sk = SKILLS[sid];
    if (!sk?.isPassive || !sk.passiveStatBonuses) continue;
    const lv = Math.max(1, unit.skillLevels?.[sid] ?? 1);
    const scale = 1 + (lv - 1) * 0.08;
    spRegenPerTurn += Math.round((sk.passiveStatBonuses.spRegenPerTurn ?? 0) * scale);
    dmgReductionPct += Math.round((sk.passiveStatBonuses.dmgReductionPct ?? 0) * scale);
  }
  return { spRegenPerTurn, dmgReductionPct };
}

export const TRAINING_GACHA_PRICES = {
  SINGLE: 200,
  TEN: 1800,
} as const;

export function rollTrainingGachaToWarehouse(params: {
  count: 1 | 10;
  gold: number;
  storedTrainingSkillBooks?: Record<string, number>;
  rng?: () => number;
}): {
  ok: boolean;
  reason?: string;
  results: TrainingSkillGachaResult[];
  nextGold: number;
  nextStoredTrainingSkillBooks: Record<string, number>;
} {
  const { count, gold, storedTrainingSkillBooks = {}, rng = Math.random } = params;
  const price = count === 10 ? TRAINING_GACHA_PRICES.TEN : TRAINING_GACHA_PRICES.SINGLE;
  if (gold < price) {
    return {
      ok: false,
      reason: `은화가 부족합니다. (필요: ${price.toLocaleString()}은)`,
      results: [],
      nextGold: gold,
      nextStoredTrainingSkillBooks: { ...storedTrainingSkillBooks },
    };
  }
  const trainingPool = TRAINING_GROUND_SKILL_IDS.map((id) => SKILLS[id]).filter(Boolean);
  const nextStored: Record<string, number> = { ...storedTrainingSkillBooks };
  const results: TrainingSkillGachaResult[] = [];
  let hadHigh = false;

  for (let i = 0; i < count; i++) {
    const isPitySlot = count === 10 && i === 9 && !hadHigh;
    const pulledGrade = rollRandomSkillBookGrade(rng, isPitySlot);
    if (pulledGrade === 'LEGEND' || pulledGrade === 'S' || pulledGrade === 'A') {
      hadHigh = true;
    }
    const preferred =
      pulledGrade === 'LEGEND' || pulledGrade === 'S'
        ? trainingPool.filter((s) => s.baseGrade === 'S' || s.baseGrade === 'A')
        : trainingPool.filter((s) => s.baseGrade === pulledGrade || s.baseGrade === 'A' || s.baseGrade === 'B');
    const candidates = preferred.length > 0 ? preferred : trainingPool;
    const picked = candidates[Math.floor(rng() * candidates.length)] ?? trainingPool[0];
    const bookKey = makeSkillBookKey(picked.id, pulledGrade);
    nextStored[bookKey] = (nextStored[bookKey] ?? 0) + 1;

    results.push({
      skillId: picked.id,
      skillName: picked.name,
      baseGrade: picked.baseGrade,
      pulledGrade,
      bookKey,
      addedCount: 1,
      newLevel: getSkillBookInitialLevel(pulledGrade),
    });
  }

  return {
    ok: true,
    results,
    nextGold: gold - price,
    nextStoredTrainingSkillBooks: nextStored,
  };
}

export function applyStoredTrainingBookToHero(params: {
  hero: HeroInstance;
  skillId: string;
  bookGrade: SkillBookGrade;
  storedTrainingSkillBooks: Record<string, number>;
}): {
  ok: boolean;
  reason?: string;
  outcome?: 'NEW' | 'LEVEL_UP';
  prevLevel: number;
  newLevel: number;
  nextHero: HeroInstance;
  nextStoredTrainingSkillBooks: Record<string, number>;
} {
  const { hero, skillId, bookGrade, storedTrainingSkillBooks } = params;
  const skill = SKILLS[skillId];
  if (!skill || !TRAINING_GROUND_SKILL_IDS.includes(skillId)) {
    return {
      ok: false,
      reason: '유효한 연무장 스킬이 아닙니다.',
      prevLevel: 0,
      newLevel: 0,
      nextHero: hero,
      nextStoredTrainingSkillBooks: storedTrainingSkillBooks,
    };
  }
  const key = makeSkillBookKey(skillId, bookGrade);
  const ownedCount = storedTrainingSkillBooks[key] ?? 0;
  if (ownedCount <= 0) {
    return {
      ok: false,
      reason: '보유 중인 연무장 비서가 부족합니다.',
      prevLevel: 0,
      newLevel: 0,
      nextHero: hero,
      nextStoredTrainingSkillBooks: storedTrainingSkillBooks,
    };
  }

  const prevLearned = hero.learnedTrainingSkillIds ?? [];
  const prevEquipped = hero.equippedTrainingSkillIds ?? [];
  const alreadyLearned = prevLearned.includes(skillId);
  const initLv = getSkillBookInitialLevel(bookGrade);

  if (!alreadyLearned) {
    const nextLearned = [...prevLearned, skillId];
    const nextEquipped =
      prevEquipped.length < MAX_TRAINING_SKILLS && !prevEquipped.includes(skillId)
        ? [...prevEquipped, skillId]
        : [...prevEquipped];
    const nextLevels = { ...hero.skillLevels, [skillId]: initLv };
    const nextStored = { ...storedTrainingSkillBooks };
    if (ownedCount <= 1) delete nextStored[key];
    else nextStored[key] = ownedCount - 1;

    return {
      ok: true,
      outcome: 'NEW',
      prevLevel: 0,
      newLevel: initLv,
      nextHero: {
        ...hero,
        learnedTrainingSkillIds: nextLearned,
        equippedTrainingSkillIds: nextEquipped,
        skillLevels: nextLevels,
      },
      nextStoredTrainingSkillBooks: nextStored,
    };
  }

  const curLv = Math.max(1, hero.skillLevels[skillId] ?? 1);
  if (curLv >= MAX_SKILL_LEVEL) {
    return {
      ok: false,
      reason: `${skill.name}은(는) 이미 최고 등급(${getSkillGrade(MAX_SKILL_LEVEL)})입니다.`,
      prevLevel: curLv,
      newLevel: curLv,
      nextHero: hero,
      nextStoredTrainingSkillBooks: storedTrainingSkillBooks,
    };
  }

  const nextLv = Math.min(MAX_SKILL_LEVEL, Math.max(curLv + 1, initLv));
  const nextLevels = { ...hero.skillLevels, [skillId]: nextLv };
  const nextStored = { ...storedTrainingSkillBooks };
  if (ownedCount <= 1) delete nextStored[key];
  else nextStored[key] = ownedCount - 1;

  return {
    ok: true,
    outcome: 'LEVEL_UP',
    prevLevel: curLv,
    newLevel: nextLv,
    nextHero: {
      ...hero,
      skillLevels: nextLevels,
    },
    nextStoredTrainingSkillBooks: nextStored,
  };
}

export function rollSkillGachaPulls(params: {
  count: 1 | 10;
  hero: HeroInstance;
  inventory?: InventoryItem[];
  rng?: () => number;
}): {
  results: SkillGachaPullResult[];
  nextHero: HeroInstance;
  totalBonusStones: number;
  totalBonusGold: number;
} {
  const { count, hero, inventory = [], rng = Math.random } = params;
  const ownedMap = getHeroOwnedSkillMap(hero, inventory);
  const externalBlocked = new Set<string>([
    ...ownedMap.startingIds,
    ...ownedMap.equippedItemIds,
  ]);
  const fullTacticalPool = Object.values(SKILLS).filter(
    (s) =>
      s.id.startsWith('tac_') &&
      !s.id.startsWith('tg_') &&
      s.id !== GONGSUNZAN_MASTER_SKILL_META.id &&
      s.id !== ZHANGLIANG_MASTER_SKILL_META.id &&
      s.id !== GUOJIA_MASTER_SKILL_META.id &&
      s.id !== SUYEONHWA_MASTER_SKILL_META.id &&
      s.id !== LYUJUN_MASTER_SKILL_META.id &&
      s.id !== CAOXING_MASTER_SKILL_META.id &&
      resolveSkillAcquisitionSource(s) === 'GACHA'
  );
  const eligiblePool = fullTacticalPool.filter((s) => !externalBlocked.has(s.id));
  const tacticalPool = eligiblePool.length > 0 ? eligiblePool : fullTacticalPool;

  const nextLearned = [...hero.learnedSkillIds];
  const nextEquipped = [...hero.equippedSkillIds];
  const nextLevels = { ...hero.skillLevels };
  let totalBonusStones = 0;
  let totalBonusGold = 0;
  const results: SkillGachaPullResult[] = [];
  let hadHigh = false;

  for (let i = 0; i < count; i++) {
    const isPity = count === 10 && i === 9 && !hadHigh;
    const pulledGrade = rollRandomSkillBookGrade(rng, isPity);
    if (pulledGrade === 'LEGEND' || pulledGrade === 'S' || pulledGrade === 'A') hadHigh = true;

    const picked = tacticalPool[Math.floor(rng() * tacticalPool.length)] ?? tacticalPool[0];
    const bookKey = makeSkillBookKey(picked.id, pulledGrade);
    const alreadyLearned = nextLearned.includes(picked.id);

    if (!alreadyLearned) {
      const initLv = getSkillBookInitialLevel(pulledGrade);
      nextLearned.push(picked.id);
      nextLevels[picked.id] = initLv;
      if (nextEquipped.length < MAX_EQUIPPED_SKILLS) {
        nextEquipped.push(picked.id);
      }
      results.push({
        skillId: picked.id,
        skillName: picked.name,
        baseGrade: picked.baseGrade,
        pulledGrade,
        bookKey,
        addedCount: 1,
        outcome: 'NEW',
        newLevel: initLv,
        bonusStones: 0,
        bonusGold: 0,
      });
    } else {
      const curLv = nextLevels[picked.id] ?? 1;
      if (curLv < MAX_SKILL_LEVEL) {
        const upLv = Math.min(MAX_SKILL_LEVEL, Math.max(curLv + 1, getSkillBookInitialLevel(pulledGrade)));
        nextLevels[picked.id] = upLv;
        results.push({
          skillId: picked.id,
          skillName: picked.name,
          baseGrade: picked.baseGrade,
          pulledGrade,
          bookKey,
          addedCount: 1,
          outcome: 'LEVEL_UP',
          newLevel: upLv,
          bonusStones: 0,
          bonusGold: 0,
        });
      } else {
        const bonusStones = picked.baseGrade === 'S' ? 2 : 1;
        const bonusGold = picked.baseGrade === 'S' ? 120 : 80;
        totalBonusStones += bonusStones;
        totalBonusGold += bonusGold;
        results.push({
          skillId: picked.id,
          skillName: picked.name,
          baseGrade: picked.baseGrade,
          pulledGrade,
          bookKey,
          addedCount: 1,
          outcome: 'CONVERTED',
          newLevel: curLv,
          bonusStones,
          bonusGold,
        });
      }
    }
  }

  return {
    results,
    nextHero: {
      ...hero,
      learnedSkillIds: nextLearned,
      equippedSkillIds: nextEquipped,
      skillLevels: nextLevels,
    },
    totalBonusStones,
    totalBonusGold,
  };
}

export const SKILL_GRADES: SkillGrade[] = [
  'C',
  'B',
  'A',
  'S',
  '전설 Lv.1',
  '전설 Lv.2',
  '전설 Lv.3',
  '전설 Lv.4',
  '전설 Lv.5',
];

export const ALL_TROOP_CLASS_IDS: TroopClassId[] = [
  'spearman',
  'halberdier',
  'light_cavalry',
  'heavy_cavalry',
  'archer',
  'crossbowman',
  'shield_infantry',
  'blade_infantry',
  'strategist',
  'siege',
];

export function gradeToTier(_grade?: 'B' | 'A' | 'S' | 'EX' | 'UR'): HeroPromotionTier {
  // 모든 아군 영웅은 무조건 D등급(0)부터 시작하여 성장합니다.
  return 0;
}

export function getMaxPromotionTierForGrade(baseGrade?: 'B' | 'A' | 'S' | 'EX' | 'UR'): HeroPromotionTier {
  if (baseGrade === 'UR') return 6;
  if (baseGrade === 'EX') return 5;
  return 4;
}

export function getPromotionLabel(tier: HeroPromotionTier): string {
  switch (tier) {
    case 0:
      return 'D등급';
    case 1:
      return 'C등급';
    case 2:
      return 'B등급';
    case 3:
      return 'A등급';
    case 4:
      return 'S등급';
    case 5:
      return '천명(EX)';
    case 6:
      return '설화(UR)';
    default:
      return 'D등급';
  }
}

export const RECRUIT_GRADE_PROFILES: Record<
  'C' | 'B' | 'A' | 'S' | 'EX' | 'UR',
  { startStatBonus: number; baseCapOffset: number; label: string }
> = {
  C: { startStatBonus: 0, baseCapOffset: 46, label: 'C등급' },
  B: { startStatBonus: 3, baseCapOffset: 52, label: 'B등급' },
  A: { startStatBonus: 6, baseCapOffset: 58, label: 'A등급' },
  S: { startStatBonus: 10, baseCapOffset: 64, label: 'S등급' },
  EX: { startStatBonus: 14, baseCapOffset: 68, label: 'EX등급' },
  UR: { startStatBonus: 18, baseCapOffset: 72, label: 'UR등급' },
};

export function getPromotionCapBonus(tier: HeroPromotionTier): number {
  switch (tier) {
    case 0:
      return 0;
    case 1:
      return 10;
    case 2:
      return 20;
    case 3:
      return 32;
    case 4:
      return 46;
    case 5:
      return 60;
    case 6:
      return 75;
    default:
      return 0;
  }
}

export function getPromotionBonusModeLabel(tier: HeroPromotionTier): string {
  return tier >= 4 ? '상한 확장 + 고등급 보너스' : '최대 능력치 상한 확장 전용';
}

export function getPromotionStatMult(tier: HeroPromotionTier): number {
  // D~A등급 승급은 최대 능력치 상한만 확장(1.00 고정), S·EX·UR 고등급부터 전용 보너스 부여
  switch (tier) {
    case 4:
      return 1.04;
    case 5:
      return 1.08;
    case 6:
      return 1.12;
    default:
      return 1.0;
  }
}

export function getPromotionCritBonus(tier: HeroPromotionTier): number {
  // 고등급(S/EX/UR) 승급 시에만 추가 치명타 보너스 부여
  if (tier >= 6) return 10;
  if (tier >= 5) return 7;
  if (tier >= 4) return 4;
  return 0;
}

export function getNextPromotionCost(
  currentTier: HeroPromotionTier,
  baseGrade?: 'B' | 'A' | 'S' | 'EX' | 'UR'
): { nextTier: HeroPromotionTier; materialCost: number; sealCost: number; goldCost: number } | null {
  switch (currentTier) {
    case 0:
      return { nextTier: 1, materialCost: 1, sealCost: 3, goldCost: 280 };
    case 1:
      return { nextTier: 2, materialCost: 2, sealCost: 5, goldCost: 520 };
    case 2:
      return { nextTier: 3, materialCost: 3, sealCost: 8, goldCost: 880 };
    case 3:
      return { nextTier: 4, materialCost: 4, sealCost: 12, goldCost: 1350 };
    case 4:
      return baseGrade === 'EX' || baseGrade === 'UR'
        ? { nextTier: 5, materialCost: 5, sealCost: 16, goldCost: 2100 }
        : null;
    case 5:
      return baseGrade === 'UR'
        ? { nextTier: 6, materialCost: 6, sealCost: 22, goldCost: 3200 }
        : null;
    default:
      return null;
  }
}

export interface HeroBorderMeta {
  isMaster: boolean;
  code: '명장' | '설화' | '천명' | 'D' | 'C' | 'B' | 'A' | 'S';
  label: string;
  borderColor: string;
  glowColor: string;
  badgeBg: string;
  badgeText: string;
}

export function getHeroBorderMeta(
  heroId: string,
  promotionTier: HeroPromotionTier = 0,
  gongsunMasterRank = 0
): HeroBorderMeta {
  if (isMasterEligibleHero(heroId)) {
    const rank = Math.max(0, Math.min(GONGSUNZAN_MAX_RANK, Math.floor(gongsunMasterRank || 0)));
    return {
      isMaster: true,
      code: '명장',
      label: rank > 0 ? `명장 ${rank}성` : '명장',
      borderColor: '#E5BC66',
      glowColor: 'rgba(229, 188, 102, 0.48)',
      badgeBg: 'linear-gradient(180deg, #8B6520 0%, #573C0E 100%)',
      badgeText: '#FFF3CC',
    };
  }
  switch (promotionTier) {
    case 6:
      return {
        isMaster: false,
        code: '설화',
        label: '설화(UR)',
        borderColor: '#F472B6',
        glowColor: 'rgba(244, 114, 182, 0.68)',
        badgeBg: 'linear-gradient(180deg, #BE185D 0%, #581C87 100%)',
        badgeText: '#FCE7F3',
      };
    case 5:
      return {
        isMaster: false,
        code: '천명',
        label: '천명(EX)',
        borderColor: '#22D3EE',
        glowColor: 'rgba(34, 211, 238, 0.58)',
        badgeBg: 'linear-gradient(180deg, #0E7490 0%, #083344 100%)',
        badgeText: '#CFFAFE',
      };
    case 4:
      return {
        isMaster: false,
        code: 'S',
        label: 'S등급',
        borderColor: '#FF6B4A',
        glowColor: 'rgba(255, 107, 74, 0.45)',
        badgeBg: 'linear-gradient(180deg, #8D2B1D 0%, #56180F 100%)',
        badgeText: '#FFD8CC',
      };
    case 3:
      return {
        isMaster: false,
        code: 'A',
        label: 'A등급',
        borderColor: '#9B72CF',
        glowColor: 'rgba(155, 114, 207, 0.42)',
        badgeBg: 'linear-gradient(180deg, #563487 0%, #341E54 100%)',
        badgeText: '#EAD9FF',
      };
    case 2:
      return {
        isMaster: false,
        code: 'B',
        label: 'B등급',
        borderColor: '#4F94D4',
        glowColor: 'rgba(79, 148, 212, 0.38)',
        badgeBg: 'linear-gradient(180deg, #214B75 0%, #132D47 100%)',
        badgeText: '#CBE6FF',
      };
    case 1:
      return {
        isMaster: false,
        code: 'C',
        label: 'C등급',
        borderColor: '#4CA97E',
        glowColor: 'rgba(76, 169, 126, 0.35)',
        badgeBg: 'linear-gradient(180deg, #1E5A3E 0%, #113826 100%)',
        badgeText: '#CCF5DF',
      };
    default:
      return {
        isMaster: false,
        code: 'D',
        label: 'D등급',
        borderColor: '#8E96A4',
        glowColor: 'rgba(142, 150, 164, 0.28)',
        badgeBg: 'linear-gradient(180deg, #3D434E 0%, #242830 100%)',
        badgeText: '#E2E6EE',
      };
  }
}

export function getSkillGrade(level: number): SkillGrade {
  const idx = Math.max(0, Math.min(SKILL_GRADES.length - 1, Math.round(level) - 1));
  return SKILL_GRADES[idx];
}

export function getSkillGradeBadgeLabel(level: number): string {
  const grade = getSkillGrade(level);
  return grade.startsWith('전설') || grade === 'SS' ? grade : `${grade}등급`;
}

export function getSkillGradeColor(grade: SkillGrade): string {
  if ((grade as string) === 'MYTHIC') return '#FF5E3A';
  if (grade === 'SS' || grade.startsWith('전설')) return '#FF6B4A';
  switch (grade) {
    case 'S':
      return '#F5B041';
    case 'A':
      return '#9B72CF';
    case 'B':
      return '#4F94D4';
    default:
      return '#9EA4B0';
  }
}

export function getSkillLevelSystem(skill?: SkillDef): SkillLevelSystemMode {
  if (!skill) return 'NONE';
  if (skill.levelSystem) return skill.levelSystem;
  if (
    skill.id === GONGSUNZAN_MASTER_SKILL_META.id ||
    skill.id === ZHANGLIANG_MASTER_SKILL_META.id ||
    skill.id === GUOJIA_MASTER_SKILL_META.id ||
    skill.id === SUYEONHWA_MASTER_SKILL_META.id ||
    skill.id === LYUJUN_MASTER_SKILL_META.id ||
    skill.id === CAOXING_MASTER_SKILL_META.id
  ) {
    return 'NONE';
  }
  if (skill.id.startsWith('tac_')) return 'GRADE';
  if (
    skill.id.startsWith('reg_') ||
    skill.id.startsWith('wpn_') ||
    skill.id.startsWith('arm_') ||
    skill.id.startsWith('bk_') ||
    skill.id.startsWith('hlm_') ||
    skill.id.startsWith('gnt_') ||
    skill.id.startsWith('shp_') ||
    skill.id.startsWith('hrs_') ||
    Boolean(skill.gradeLabel)
  ) {
    return 'NONE';
  }
  if (skill.id.startsWith('stg_')) return 'STAGE';
  return 'GRADE';
}

export function hasSkillLevelSystem(skill?: SkillDef): boolean {
  return getSkillLevelSystem(skill) !== 'NONE';
}

export function getSkillMaxLevel(skill?: SkillDef): number {
  const mode = getSkillLevelSystem(skill);
  if (mode === 'NONE') return 1;
  if (mode === 'STAGE') return Math.max(1, skill?.maxStage ?? 5);
  return MAX_SKILL_LEVEL;
}

export function getSkillStageDamagePct(skillId: string, level: number): number {
  const clamped = Math.max(1, Math.min(5, Math.round(level || 1)));
  if (skillId === 'stg_nancham') {
    return [15, 20, 26, 33, 42][clamped - 1];
  }
  if (skillId === 'stg_simgong') {
    return [20, 28, 36, 44, 52][clamped - 1];
  }
  return 15 + (clamped - 1) * 5;
}

export function getSkillDisplayName(skill: SkillDef, level = 1): string {
  const mode = getSkillLevelSystem(skill);
  if (mode === 'STAGE') {
    const clamped = Math.max(1, Math.min(getSkillMaxLevel(skill), Math.round(level || 1)));
    return `${skill.name}(${clamped}단계)`;
  }
  return skill.name;
}

export function getSkillLevelBadgeText(
  skill: SkillDef,
  level = 1,
  extra?: { gongsunSkillLv?: number }
): string | null {
  if (
    (skill.id === GONGSUNZAN_MASTER_SKILL_META.id ||
      skill.id === ZHANGLIANG_MASTER_SKILL_META.id ||
      skill.id === GUOJIA_MASTER_SKILL_META.id ||
      skill.id === SUYEONHWA_MASTER_SKILL_META.id ||
      skill.id === LYUJUN_MASTER_SKILL_META.id ||
      skill.id === CAOXING_MASTER_SKILL_META.id) &&
    extra?.gongsunSkillLv
  ) {
    return `명장 LV.${extra.gongsunSkillLv}`;
  }
  const mode = getSkillLevelSystem(skill);
  if (mode === 'NONE') return null;
  if (mode === 'STAGE') {
    const clamped = Math.max(1, Math.min(getSkillMaxLevel(skill), Math.round(level || 1)));
    return `${clamped}단계`;
  }
  return getSkillGradeBadgeLabel(level);
}

export function getSkillPowerMultiplier(level: number, skill?: SkillDef): number {
  const mode = skill ? getSkillLevelSystem(skill) : 'GRADE';
  if (mode === 'NONE') return 1;
  const maxLv = skill ? getSkillMaxLevel(skill) : MAX_SKILL_LEVEL;
  const clamped = Math.max(1, Math.min(maxLv, level || 1));
  const step = mode === 'STAGE' ? 0.16 : 0.14;
  return Number((1 + (clamped - 1) * step).toFixed(2));
}

export function getSkillEffectiveSpCost(skill: SkillDef, level: number): number {
  if (skill.isPassive || skill.spCost <= 0) return 0;
  const mode = getSkillLevelSystem(skill);
  if (mode === 'NONE') return skill.spCost;
  if (mode === 'STAGE') {
    const reduction = level >= 5 ? 4 : level >= 3 ? 2 : 0;
    return Math.max(10, skill.spCost - reduction);
  }
  const reduction = level >= 8 ? 8 : level >= 6 ? 6 : level >= 4 ? 3 : 0;
  return Math.max(10, skill.spCost - reduction);
}

export function getSkillPromoteCost(
  currentLevel: number,
  skill?: SkillDef
): { gold: number; books: number } | null {
  const mode = skill ? getSkillLevelSystem(skill) : 'GRADE';
  if (mode === 'NONE') return null;
  const maxLv = skill ? getSkillMaxLevel(skill) : MAX_SKILL_LEVEL;
  if (currentLevel >= maxLv) return null;
  if (mode === 'STAGE') {
    return {
      gold: 220 + currentLevel * 200,
      books: currentLevel + 1,
    };
  }
  return {
    gold: 220 + currentLevel * 180,
    books: currentLevel >= 6 ? 3 : currentLevel >= 3 ? 2 : 1,
  };
}

export function getElementTrainCost(currentLevel: number): { gold: number; stones: number } | null {
  if (currentLevel >= MAX_ELEMENT_LEVEL) return null;
  return {
    gold: 160 + currentLevel * 120,
    stones: Math.ceil(currentLevel / 2),
  };
}

export function getElementMasteryBonusPct(elementLevel: number): number {
  return Math.max(0, Math.min(MAX_ELEMENT_LEVEL - 1, (elementLevel || 1) - 1)) * 4;
}

export function getFormationUpgradeCost(
  currentLevel: number
): { gold: number; wood: number; stone: number } | null {
  if (currentLevel >= MAX_FORMATION_LEVEL) return null;
  return {
    gold: 200 + currentLevel * 160,
    wood: 18 + currentLevel * 16,
    stone: 16 + currentLevel * 14,
  };
}

const FAMILY_BASE_ATTRIBUTE_CAPS: Record<TroopFamily, CoreStats> = {
  SPEAR: { str: 76, int: 56, ldr: 82, agi: 68 },
  CAVALRY: { str: 84, int: 54, ldr: 75, agi: 82 },
  ARCHER: { str: 74, int: 60, ldr: 68, agi: 86 },
  STRATEGIST: { str: 48, int: 88, ldr: 76, agi: 70 },
  GUARDIAN: { str: 82, int: 62, ldr: 84, agi: 66 },
};

export function getHeroAffectionCap(heroId?: string): number {
  if (!heroId) return AFFECTION_MAX;
  return HERO_TEMPLATES[heroId]?.affectionCap ?? AFFECTION_MAX;
}

export const INITIAL_OPEN_BASE_SKILL_SLOTS = 2;
export const MAX_EXTRA_BASE_SKILL_UNLOCKS = 3;
export const MAX_ACTIVE_BASE_SKILL_SLOTS =
  INITIAL_OPEN_BASE_SKILL_SLOTS + MAX_EXTRA_BASE_SKILL_UNLOCKS; // 5 active out of 6 candidate slots
export const BASE_SKILL_SLOT_EXP_THRESHOLDS = [120, 260, 420] as const;

export const NATURAL_ELITE_STAT_CAP = 98;
export const BREAKTHROUGH_STAT_CAP_MAX = 150;
export const BREAKTHROUGH_STEP_GAIN = 4;
export const STAT_BREAKTHROUGH_ITEM_ID = 'mat_celestial_breakthrough_pill';

export function getHeroAbilityExpScore(
  hero: Pick<HeroInstance, 'level' | 'promotionTier' | 'allocatedStats' | 'bookBonusStats' | 'bookExp'>
): number {
  const lvlPart = Math.max(0, (hero.level ?? 1) - 1) * 12;
  const promoPart = Math.max(0, hero.promotionTier ?? 0) * 35;
  const alloc = hero.allocatedStats ?? { str: 0, int: 0, ldr: 0, agi: 0 };
  const book = hero.bookBonusStats ?? { str: 0, int: 0, ldr: 0, agi: 0 };
  const allocSum = (alloc.str ?? 0) + (alloc.int ?? 0) + (alloc.ldr ?? 0) + (alloc.agi ?? 0);
  const bookSum = (book.str ?? 0) + (book.int ?? 0) + (book.ldr ?? 0) + (book.agi ?? 0);
  return lvlPart + promoPart + allocSum + bookSum + Math.floor((hero.bookExp ?? 0) / 10);
}

export function getHeroUnlockedBaseSkillSlotCount(
  hero: Pick<HeroInstance, 'level' | 'promotionTier' | 'allocatedStats' | 'bookBonusStats' | 'bookExp'>
): number {
  const score = getHeroAbilityExpScore(hero);
  let unlocked = INITIAL_OPEN_BASE_SKILL_SLOTS;
  for (const th of BASE_SKILL_SLOT_EXP_THRESHOLDS) {
    if (score >= th) unlocked += 1;
  }
  return Math.min(MAX_ACTIVE_BASE_SKILL_SLOTS, unlocked);
}

export function getHeroActiveBaseSkills(hero: HeroInstance): string[] {
  return normalizeHeroBaseSkills(hero).slice(0, getHeroUnlockedBaseSkillSlotCount(hero));
}

export interface CoreStatThresholdBonuses {
  strSteps: number;
  intSteps: number;
  ldrSteps: number;
  agiSteps: number;
  totalSteps: number;
  atkPct: number;
  defPiercePct: number;
  critDmgPct: number;
  magPct: number;
  spBonus: number;
  defPct: number;
  hpPct: number;
  dmgReductionPct: number;
  critRate: number;
  evadePct: number;
  spdBonus: number;
}

/**
 * 핵심 능력치(무력·지력·통솔·민첩)가 70 이상일 때 5단위(70/75/80/85/...)마다 보너스 능력을 계산합니다.
 */
export function computeCoreStatThresholdBonuses(core: CoreStats): CoreStatThresholdBonuses {
  const stepOf = (v: number) => (v >= 70 ? Math.floor((Math.floor(v) - 65) / 5) : 0);
  const strSteps = stepOf(core.str);
  const intSteps = stepOf(core.int);
  const ldrSteps = stepOf(core.ldr);
  const agiSteps = stepOf(core.agi);
  return {
    strSteps,
    intSteps,
    ldrSteps,
    agiSteps,
    totalSteps: strSteps + intSteps + ldrSteps + agiSteps,
    atkPct: Number((strSteps * 2.5).toFixed(1)),
    defPiercePct: Number((strSteps * 1.2).toFixed(1)),
    critDmgPct: strSteps * 3,
    magPct: Number((intSteps * 2.5).toFixed(1)),
    spBonus: intSteps * 2,
    defPct: Number((ldrSteps * 2.5).toFixed(1)),
    hpPct: Number((ldrSteps * 2.5).toFixed(1)),
    dmgReductionPct: Number((ldrSteps * 1.0).toFixed(1)),
    critRate: Number((agiSteps * 1.2).toFixed(1)),
    evadePct: Number((agiSteps * 1.2).toFixed(1)),
    spdBonus: core.agi >= 80 ? Math.floor((Math.floor(core.agi) - 65) / 15) : 0,
  };
}

function getHeroTier0NaturalCap(heroId: string, statKey: keyof CoreStats): number {
  const tpl = HERO_TEMPLATES[heroId];
  const rawGrade = (tpl?.baseGrade ?? 'A') as keyof typeof RECRUIT_GRADE_PROFILES;
  const profile = RECRUIT_GRADE_PROFILES[rawGrade] ?? RECRUIT_GRADE_PROFILES.A;
  const base = tpl?.baseStats[statKey] ?? 12;
  const capBonus = Math.max(0, tpl?.statCapBonus?.[statKey] ?? 0);
  return Math.round(profile.baseCapOffset + Math.max(0, base - 18) * 1.5 + capBonus * 0.5);
}

export function getHeroNaturalStatCapAtTier(
  heroId: string,
  statKey: keyof CoreStats,
  promotionTier: HeroPromotionTier
): number {
  const tier0 = getHeroTier0NaturalCap(heroId, statKey);
  const skinLdrBonus =
    statKey === 'ldr' && isWinterSkinSetCompleteRuntime() ? WINTER_SKIN_SET_LDR_CAP_BONUS : 0;
  return tier0 + getPromotionCapBonus(promotionTier) + skinLdrBonus;
}

export function getHeroNaturalStatCapForBase(baseStat: number): number {
  if (baseStat >= 25) return NATURAL_ELITE_STAT_CAP;
  if (baseStat >= 23) return 94;
  if (baseStat >= 21) return 90;
  if (baseStat >= 18) return 85;
  if (baseStat >= 15) return 79;
  if (baseStat >= 12) return 73;
  if (baseStat >= 9) return 67;
  return Math.max(55, Math.min(64, baseStat * 4 + 36));
}

export function canHeroBreakthroughStat(heroId: string, statKey: keyof CoreStats): boolean {
  const tpl = HERO_TEMPLATES[heroId];
  if (!tpl) return false;
  return (
    getHeroNaturalStatCapAtTier(heroId, statKey, 4) >= 120 ||
    getHeroNaturalStatCapForBase(tpl.baseStats[statKey] ?? 0) >= NATURAL_ELITE_STAT_CAP
  );
}

export function applyStatBreakthroughItem(
  hero: HeroInstance,
  statKey: keyof CoreStats
): { ok: boolean; nextHero: HeroInstance; newCap: number; message: string } {
  const tpl = HERO_TEMPLATES[hero.id];
  if (!tpl) {
    return { ok: false, nextHero: hero, newCap: 0, message: '장수 정보를 찾을 수 없습니다.' };
  }
  const promoTier = (hero.promotionTier ?? 0) as HeroPromotionTier;
  const natCap = getHeroNaturalStatCapAtTier(hero.id, statKey, promoTier);
  if (!canHeroBreakthroughStat(hero.id, statKey)) {
    return {
      ok: false,
      nextHero: hero,
      newCap: natCap,
      message: `${tpl.name}의 해당 능력치는 상한 ${natCap} 고정이므로 한계 돌파 대상이 아닙니다.`,
    };
  }
  const maxTierCap = getHeroNaturalStatCapAtTier(hero.id, statKey, 4);
  const curBonus = Math.max(0, hero.statBreakthroughBonus?.[statKey] ?? 0);
  if (maxTierCap + curBonus >= BREAKTHROUGH_STAT_CAP_MAX) {
    return {
      ok: false,
      nextHero: hero,
      newCap: BREAKTHROUGH_STAT_CAP_MAX,
      message: `${tpl.name}의 해당 능력치는 이미 최종 돌파 상한(${BREAKTHROUGH_STAT_CAP_MAX})에 도달했습니다.`,
    };
  }
  const nextBonus = Math.min(
    Math.max(0, BREAKTHROUGH_STAT_CAP_MAX - maxTierCap),
    curBonus + BREAKTHROUGH_STEP_GAIN
  );
  const newCap = Math.min(BREAKTHROUGH_STAT_CAP_MAX, natCap + nextBonus);
  return {
    ok: true,
    nextHero: {
      ...hero,
      statBreakthroughBonus: {
        ...(hero.statBreakthroughBonus ?? {}),
        [statKey]: nextBonus,
      },
    },
    newCap,
    message: `${tpl.name}의 한계를 돌파해 상한이 ${newCap}(으)로 확장되었습니다!`,
  };
}

export function getHeroAttributeCaps(
  heroId: string,
  _troopClass: TroopClassId,
  promotionTier: HeroPromotionTier,
  statBreakthroughBonus?: Partial<CoreStats>
): CoreStats {
  const tpl = HERO_TEMPLATES[heroId];
  const safeTier = Math.max(0, Math.min(6, Math.floor(promotionTier ?? 0))) as HeroPromotionTier;
  const computeOne = (k: keyof CoreStats): number => {
    const base = tpl?.baseStats[k] ?? 12;
    const natCapAtTier = getHeroNaturalStatCapAtTier(heroId, k, safeTier);
    const btEligible = canHeroBreakthroughStat(heroId, k);
    const btBonus =
      btEligible && safeTier >= 4
        ? Math.max(0, Math.min(BREAKTHROUGH_STAT_CAP_MAX - natCapAtTier, statBreakthroughBonus?.[k] ?? 0))
        : 0;
    return Math.min(BREAKTHROUGH_STAT_CAP_MAX, Math.max(base, natCapAtTier + btBonus));
  };

  return {
    str: computeOne('str'),
    int: computeOne('int'),
    ldr: computeOne('ldr'),
    agi: computeOne('agi'),
  };
}

export function getHeroBaseTrainedStats(
  hero: HeroInstance,
  activeTroopClass?: TroopClassId
): {
  raw: CoreStats;
  capped: CoreStats;
  caps: CoreStats;
  cappedFlags: Record<keyof CoreStats, boolean>;
} {
  const tpl = HERO_TEMPLATES[hero.id];
  const clsId = activeTroopClass ?? hero.troopClass ?? tpl.defaultClass;
  const promoTier = (hero.promotionTier ?? 0) as HeroPromotionTier;
  const promoMult = getPromotionStatMult(promoTier);
  const gradeKey = (tpl?.baseGrade ?? 'A') as keyof typeof RECRUIT_GRADE_PROFILES;
  const startBonus = (RECRUIT_GRADE_PROFILES[gradeKey] ?? RECRUIT_GRADE_PROFILES.A).startStatBonus;
  const caps = getHeroAttributeCaps(hero.id, clsId, promoTier, hero.statBreakthroughBonus);
  const bookStats: CoreStats = hero.bookBonusStats ?? { str: 0, int: 0, ldr: 0, agi: 0 };

  const raw: CoreStats = {
    str: Math.round(
      (tpl.baseStats.str + startBonus + (hero.level - 1) * tpl.growthPerLevel.str) * promoMult +
        (hero.allocatedStats?.str ?? 0) +
        (bookStats.str ?? 0)
    ),
    int: Math.round(
      (tpl.baseStats.int + startBonus + (hero.level - 1) * tpl.growthPerLevel.int) * promoMult +
        (hero.allocatedStats?.int ?? 0) +
        (bookStats.int ?? 0)
    ),
    ldr: Math.round(
      (tpl.baseStats.ldr + startBonus + (hero.level - 1) * tpl.growthPerLevel.ldr) * promoMult +
        (hero.allocatedStats?.ldr ?? 0) +
        (bookStats.ldr ?? 0)
    ),
    agi: Math.round(
      (tpl.baseStats.agi + startBonus + (hero.level - 1) * tpl.growthPerLevel.agi) * promoMult +
        (hero.allocatedStats?.agi ?? 0) +
        (bookStats.agi ?? 0)
    ),
  };

  const capped: CoreStats = {
    str: Math.min(caps.str, raw.str),
    int: Math.min(caps.int, raw.int),
    ldr: Math.min(caps.ldr, raw.ldr),
    agi: Math.min(caps.agi, raw.agi),
  };

  return {
    raw,
    capped,
    caps,
    cappedFlags: {
      str: capped.str >= caps.str,
      int: capped.int >= caps.int,
      ldr: capped.ldr >= caps.ldr,
      agi: capped.agi >= caps.agi,
    },
  };
}

export function applyBookExpGain(
  hero: HeroInstance,
  expGain: number,
  activeTroopClass: TroopClassId,
  rng: () => number = Math.random
): {
  nextHero: HeroInstance;
  gains: Array<{ stat: keyof CoreStats; amount: number }>;
  allCapped: boolean;
} {
  let bookExp = (hero.bookExp ?? 0) + Math.max(0, expGain);
  const bookBonusStats: CoreStats = {
    str: hero.bookBonusStats?.str ?? 0,
    int: hero.bookBonusStats?.int ?? 0,
    ldr: hero.bookBonusStats?.ldr ?? 0,
    agi: hero.bookBonusStats?.agi ?? 0,
  };
  let workingHero: HeroInstance = { ...hero, bookExp, bookBonusStats };
  const gains: Array<{ stat: keyof CoreStats; amount: number }> = [];
  let allCapped = false;

  const statKeys: (keyof CoreStats)[] = ['str', 'int', 'ldr', 'agi'];
  while (bookExp >= BOOK_EXP_PER_GAIN) {
    const trained = getHeroBaseTrainedStats(workingHero, activeTroopClass);
    const uncappedKeys = statKeys.filter((k) => trained.capped[k] < trained.caps[k]);
    if (uncappedKeys.length === 0) {
      allCapped = true;
      break;
    }
    bookExp -= BOOK_EXP_PER_GAIN;
    const chosen = uncappedKeys[Math.floor(rng() * uncappedKeys.length)] ?? uncappedKeys[0];
    const roll = rng() < 0.45 ? 2 : 1;
    const headroom = Math.max(1, trained.caps[chosen] - trained.capped[chosen]);
    const actualGain = Math.min(roll, headroom);
    bookBonusStats[chosen] = (bookBonusStats[chosen] ?? 0) + actualGain;
    gains.push({ stat: chosen, amount: actualGain });
    workingHero = { ...workingHero, bookExp, bookBonusStats: { ...bookBonusStats } };
  }

  if (!allCapped) {
    const finalTrained = getHeroBaseTrainedStats(workingHero, activeTroopClass);
    allCapped = statKeys.every((k) => finalTrained.capped[k] >= finalTrained.caps[k]);
  }

  return {
    nextHero: {
      ...workingHero,
      bookExp,
      bookBonusStats,
    },
    gains,
    allCapped,
  };
}

export function getAffectionLevel(
  affection: number,
  heroId?: string
): {
  level: 1 | 2 | 3 | 4 | 5;
  label: string;
  isMax: boolean;
  cap: number;
} {
  const cap = getHeroAffectionCap(heroId);
  const val = Math.max(0, Math.min(cap, affection || 0));
  if (val >= cap) {
    return {
      level: cap >= 85 ? 5 : cap >= 65 ? 4 : 3,
      label: cap < AFFECTION_MAX ? `성정 한계 (MAX ${cap})` : '지극한 충의 (MAX)',
      isMax: true,
      cap,
    };
  }
  if (val >= 70) return { level: 4, label: '신뢰의 심복', isMax: false, cap };
  if (val >= 45) return { level: 3, label: '전장의 교감', isMax: false, cap };
  if (val >= 20) return { level: 2, label: '신뢰 형성', isMax: false, cap };
  return { level: 1, label: '초면', isMax: false, cap };
}

export function getFormationGradeDef(level = 1) {
  const idx = Math.max(0, Math.min(FORMATION_GRADE_DEFS.length - 1, Math.round(level || 1) - 1));
  return FORMATION_GRADE_DEFS[idx];
}

export function getFormationMatchup(
  attackerForm?: FormationId,
  defenderForm?: FormationId
): {
  mult: number;
  critMod: number;
  pierceFactor: number;
  relation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
  label: string;
} {
  if (!attackerForm || !defenderForm || attackerForm === defenderForm) {
    return { mult: 1.0, critMod: 0, pierceFactor: 1.0, relation: 'NEUTRAL', label: '대등' };
  }
  const atkDef = FORMATIONS[attackerForm];
  const beats = atkDef?.beatsList ?? (atkDef?.beats ? [atkDef.beats] : []);
  const weakTo = atkDef?.weakToList ?? (atkDef?.weakTo ? [atkDef.weakTo] : []);

  if (beats.includes(defenderForm)) {
    return {
      mult: 1.24,
      critMod: 8,
      pierceFactor: 0.9,
      relation: 'ADVANTAGE',
      label: '진형 우위(+24%·치명+8%)',
    };
  }
  if (weakTo.includes(defenderForm)) {
    return {
      mult: 0.8,
      critMod: -5,
      pierceFactor: 1.0,
      relation: 'DISADVANTAGE',
      label: '진형 불리(-20%·치명-5%)',
    };
  }
  return { mult: 1.0, critMod: 0, pierceFactor: 1.0, relation: 'NEUTRAL', label: '대등' };
}

export interface CollectionProgress {
  def: CollectionDef;
  completed: boolean;
  currentStep: number;
  targetStep: number;
  missingLabels: string[];
}

export interface CollectionEvaluation {
  entries: CollectionProgress[];
  completedCount: number;
  totalCount: number;
  hasLubuMasterAoe: boolean;
  bonuses: {
    atkPct: number;
    magPct: number;
    defPct: number;
    hpPct: number;
    critBonus: number;
    startSp: number;
  };
}

export function evaluateCollections(
  roster: Record<string, HeroInstance>,
  inventory: InventoryItem[]
): CollectionEvaluation {
  const ownedItemIds = new Set(inventory.map((i) => i.templateId));
  const unlockedTroopClasses = new Set<TroopClassId>();
  for (const h of Object.values(roster)) {
    if (TROOP_CLASSES[h.troopClass]) {
      unlockedTroopClasses.add(h.troopClass);
    }
    for (const cid of h.unlockedClasses) {
      if (TROOP_CLASSES[cid]) {
        unlockedTroopClasses.add(cid);
      }
    }
  }
  for (const item of inventory) {
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (tpl?.grantsTroopClass && TROOP_CLASSES[tpl.grantsTroopClass]) {
      unlockedTroopClasses.add(tpl.grantsTroopClass);
    }
  }

  const entries: CollectionProgress[] = COLLECTIONS.map((def) => {
    const missingLabels: string[] = [];
    let currentStep = 0;
    let targetStep = 0;

    if (def.requiredHeroIds && def.requiredHeroIds.length > 0) {
      targetStep += def.requiredHeroIds.length;
      for (const hid of def.requiredHeroIds) {
        if (roster[hid]) {
          currentStep += 1;
        } else {
          missingLabels.push(HERO_TEMPLATES[hid]?.name ?? hid);
        }
      }
    }

    if (def.requiredItemIds && def.requiredItemIds.length > 0) {
      targetStep += def.requiredItemIds.length;
      for (const iid of def.requiredItemIds) {
        if (ownedItemIds.has(iid)) {
          currentStep += 1;
        } else {
          missingLabels.push(ITEM_TEMPLATES[iid]?.name ?? iid);
        }
      }
    }

    if (typeof def.requiredTroopClassCount === 'number') {
      targetStep += def.requiredTroopClassCount;
      const clampedCls = Math.min(def.requiredTroopClassCount, unlockedTroopClasses.size);
      currentStep += clampedCls;
      if (clampedCls < def.requiredTroopClassCount) {
        missingLabels.push(`10대 병종 ${def.requiredTroopClassCount - clampedCls}종 더 해금`);
      }
    }

    const completed = targetStep > 0 && currentStep >= targetStep;
    return {
      def,
      completed,
      currentStep,
      targetStep,
      missingLabels,
    };
  });

  const bonuses = {
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    startSp: 0,
  };

  for (const e of entries) {
    if (!e.completed) continue;
    bonuses.atkPct += e.def.bonuses.atkPct ?? 0;
    bonuses.magPct += e.def.bonuses.magPct ?? 0;
    bonuses.defPct += e.def.bonuses.defPct ?? 0;
    bonuses.hpPct += e.def.bonuses.hpPct ?? 0;
    bonuses.critBonus += e.def.bonuses.critBonus ?? 0;
    bonuses.startSp += e.def.bonuses.startSp ?? 0;
  }

  const lubuCols = entries.filter((e) => e.def.category === 'LUBU_MASTER');
  const hasLubuMasterAoe = lubuCols.length > 0 && lubuCols.every((e) => e.completed);

  return {
    entries,
    completedCount: entries.filter((e) => e.completed).length,
    totalCount: entries.length,
    hasLubuMasterAoe,
    bonuses,
  };
}

export function getSkillScalingTable(
  skill: SkillDef
): {
  level: number;
  grade: SkillGrade;
  stageLabel?: string;
  multiplierText: string;
  summary: string;
}[] {
  const mode = getSkillLevelSystem(skill);
  if (mode === 'NONE') return [];

  if (mode === 'STAGE') {
    const maxStage = getSkillMaxLevel(skill);
    return Array.from({ length: maxStage }, (_, idx) => {
      const lv = idx + 1;
      const spCost = getSkillEffectiveSpCost(skill, lv);
      const mult = skill.powerRatio * getSkillPowerMultiplier(lv, skill);
      const pct = Math.round(mult * 100);
      let summary = `${skill.type === 'STRATAGEM' ? '책략' : '물리공격'}의 ${pct}% 위력`;
      if (skill.id === 'stg_nancham') {
        summary = `물리 ${pct}% 참격 · 첫 교전 추가 참격 ${getSkillStageDamagePct('stg_nancham', lv)}%`;
      } else if (skill.id === 'stg_simgong') {
        summary = `책략 ${pct}% · 방어 관통 ${getSkillStageDamagePct('stg_simgong', lv)}% + 사기 저하`;
      }
      return {
        level: lv,
        grade: getSkillGrade(lv),
        stageLabel: `${lv}단계`,
        multiplierText: `${pct}% · SP ${spCost}`,
        summary,
      };
    });
  }

  return [1, 2, 3, 4, 5, 6, 7, 8, 9].map((lv) => {
    const grade = getSkillGrade(lv);
    const spCost = getSkillEffectiveSpCost(skill, lv);
    if (skill.isPassive) {
      return {
        level: lv,
        grade,
        multiplierText: '패시브 · SP 0',
        summary: '패시브 상시 발동',
      };
    }
    if (skill.type === 'SUPPORT') {
      const bonusSp =
        skill.id === 'sig_hegemon_command' || skill.id === 'sig_minister_scheme'
          ? (lv - 1) * 5
          : skill.id === 'tac_spear_wall'
          ? (lv - 1) * 4
          : (lv - 1) * 3;
      return {
        level: lv,
        grade,
        multiplierText: `지속 ${skill.statusDuration ?? 2}턴 · SP ${spCost}`,
        summary: bonusSp > 0 ? `전술 버프 + 아군 기력 +${bonusSp}` : '기본 전술 버프 적용',
      };
    }
    const mult = skill.powerRatio * getSkillPowerMultiplier(lv, skill);
    const pct = Math.round(mult * 100);
    return {
      level: lv,
      grade,
      multiplierText: `${pct}% · SP ${spCost}`,
      summary:
        skill.type === 'HEAL'
          ? skill.id === 'tac_calm'
            ? `아군 집단 회복(책략 ${pct}% × 0.9 + 45) + 상태이상 정화`
            : `책략 ${pct}% × 0.9 + 45 회복`
          : `${skill.type === 'STRATAGEM' ? '책략' : '물리공격'}의 ${pct}% 위력`,
    };
  });
}

export interface FormationRowBonus {
  atkMult: number;
  magMult: number;
  defMult: number;
  hpMult: number;
  critBonus: number;
  dmgTakenMult: number;
  moveBonus: number;
  spPerTurn: number;
  skillMult: number;
  evadeBonus?: number;
  magDefBonus?: number;
  dmgRedBonus?: number;
  critDmgBonus?: number;
  stunAccBonus?: number;
  stunResBonus?: number;
}

export function getFormationRowBonus(
  formationId: FormationId | undefined,
  row: 'FRONT' | 'BACK',
  doctrineLevel = 1,
  gradeTier: FormationGradeTier = 'JIN'
): FormationRowBonus {
  const base: FormationRowBonus = {
    atkMult: 1,
    magMult: 1,
    defMult: 1,
    hpMult: 1,
    critBonus: 0,
    dmgTakenMult: 1,
    moveBonus: 0,
    spPerTurn: 0,
    skillMult: 1,
    evadeBonus: 0,
    magDefBonus: 0,
    dmgRedBonus: 0,
    critDmgBonus: 0,
    stunAccBonus: 0,
    stunResBonus: 0,
  };

  const docLv = Math.max(1, Math.min(MAX_FORMATION_LEVEL, doctrineLevel || 1));
  const docScale = 1 + (docLv - 1) * 0.05;

  const form = formationId ? FORMATIONS[formationId] : undefined;
  if (form) {
    base.critBonus = (row === 'FRONT' ? form.critBonusFront : form.critBonusBack) + (docLv - 1);
  }

  switch (formationId) {
    case 'CRANE':
      if (row === 'FRONT') {
        base.defMult = 1.08 * docScale;
      } else {
        base.atkMult = 1.14 * docScale;
        base.magMult = 1.14 * docScale;
      }
      break;
    case 'FISH':
      if (row === 'FRONT') {
        base.atkMult = 1.14 * docScale;
      } else {
        base.skillMult = 1.08 * docScale;
      }
      break;
    case 'SQUARE':
      if (row === 'FRONT') {
        base.defMult = 1.16 * docScale;
        base.hpMult = 1.08 * (1 + (docLv - 1) * 0.02);
      } else {
        base.dmgTakenMult = Math.max(0.75, 0.88 - (docLv - 1) * 0.02);
        base.spPerTurn = 4 + (docLv - 1);
      }
      break;
    case 'CRESCENT':
      if (row === 'FRONT') {
        base.moveBonus = 1;
        base.atkMult = 1.08 * docScale;
      } else {
        base.skillMult = 1.12 * docScale;
      }
      break;
    case 'ARROW':
      if (row === 'FRONT') {
        base.atkMult = 1.18 * docScale;
        base.defMult = 0.94;
      } else {
        base.skillMult = 1.1 * docScale;
      }
      break;
    case 'SNAKE':
      if (row === 'FRONT') {
        base.moveBonus = 1;
        base.defMult = 1.1 * docScale;
      } else {
        base.magMult = 1.12 * docScale;
      }
      break;
    case 'ANHANG':
      if (row === 'FRONT') {
        base.defMult = 1.1 * docScale;
        base.atkMult = 1.08 * docScale;
      } else {
        base.atkMult = 1.16 * docScale;
        base.magMult = 1.16 * docScale;
        base.spPerTurn = 4 + (docLv - 1);
      }
      break;
    case 'PURSUIT':
      if (row === 'FRONT') {
        base.moveBonus = 1;
        base.atkMult = 1.12 * docScale;
      } else {
        base.skillMult = 1.12 * docScale;
      }
      break;
    case 'BAGUA':
      if (row === 'FRONT') {
        base.defMult = 1.12 * docScale;
        base.magDefBonus = 18 + (docLv - 1) * 4;
        base.dmgRedBonus = 6 + (docLv - 1) * 1.5;
      } else {
        base.magMult = 1.18 * docScale;
        base.skillMult = 1.12 * docScale;
        base.spPerTurn = 5 + (docLv - 1);
      }
      break;
    case 'BAISHUI':
      if (row === 'FRONT') {
        base.atkMult = 1.22 * docScale;
        base.defMult = 0.94;
        base.critDmgBonus = 20 + (docLv - 1) * 4;
      } else {
        base.atkMult = 1.16 * docScale;
        base.magMult = 1.16 * docScale;
        base.stunAccBonus = 8 + (docLv - 1) * 2;
      }
      break;
    case 'HEXAGRAM':
      if (row === 'FRONT') {
        base.atkMult = 1.1 * docScale;
        base.defMult = 1.1 * docScale;
        base.hpMult = 1.1 * (1 + (docLv - 1) * 0.02);
        base.evadeBonus = 6 + (docLv - 1);
      } else {
        base.atkMult = 1.12 * docScale;
        base.magMult = 1.12 * docScale;
        base.skillMult = 1.1 * docScale;
        base.spPerTurn = 4 + (docLv - 1);
      }
      break;
    case 'IRON_BUCKET':
      if (row === 'FRONT') {
        base.defMult = 1.2 * docScale;
        base.hpMult = 1.12 * (1 + (docLv - 1) * 0.02);
        base.dmgRedBonus = 10 + (docLv - 1) * 2;
        base.stunResBonus = 15 + (docLv - 1) * 3;
      } else {
        base.dmgTakenMult = Math.max(0.72, 0.86 - (docLv - 1) * 0.02);
        base.magDefBonus = 20 + (docLv - 1) * 4;
        base.spPerTurn = 5 + (docLv - 1);
      }
      break;
    case 'HWARYONG':
      if (row === 'FRONT') {
        base.atkMult = 1.16 * docScale;
        base.critBonus = 8 + (docLv - 1) * 2;
        base.spPerTurn = 3;
      } else {
        base.magMult = 1.2 * docScale;
        base.skillMult = 1.15 * docScale;
        base.critDmgBonus = 18 + (docLv - 1) * 3;
      }
      break;
    case 'SAMJAE':
      if (row === 'FRONT') {
        base.atkMult = 1.12 * docScale;
        base.defMult = 1.12 * docScale;
        base.hpMult = 1.08 * (1 + (docLv - 1) * 0.02);
        base.spPerTurn = 3 + (docLv - 1);
      } else {
        base.magMult = 1.14 * docScale;
        base.skillMult = 1.12 * docScale;
        base.spPerTurn = 5 + (docLv - 1);
      }
      break;
    case 'TAEGEUK':
      if (row === 'FRONT') {
        base.defMult = 1.16 * docScale;
        base.hpMult = 1.12 * (1 + (docLv - 1) * 0.02);
        base.dmgRedBonus = 8 + (docLv - 1) * 1.5;
        base.stunResBonus = 14 + (docLv - 1) * 2;
      } else {
        base.atkMult = 1.15 * docScale;
        base.magMult = 1.15 * docScale;
        base.skillMult = 1.12 * docScale;
        base.critBonus = 8 + (docLv - 1) * 2;
        base.spPerTurn = 5 + (docLv - 1);
      }
      break;
    default:
      break;
  }

  // 극(極) 등급 진형: 기존 진(眞) 등급보다 아주 약간 높은 미세 강화
  if (gradeTier === 'GEUK' && form) {
    if (base.atkMult > 1) base.atkMult = Number((base.atkMult * 1.025).toFixed(4));
    if (base.magMult > 1) base.magMult = Number((base.magMult * 1.025).toFixed(4));
    if (base.defMult > 1) base.defMult = Number((base.defMult * 1.025).toFixed(4));
    if (base.hpMult > 1) base.hpMult = Number((base.hpMult * 1.02).toFixed(4));
    if (base.skillMult > 1) base.skillMult = Number((base.skillMult * 1.025).toFixed(4));
    if (base.dmgTakenMult < 1) {
      base.dmgTakenMult = Math.max(0.7, Number((base.dmgTakenMult - 0.015).toFixed(4)));
    }
    base.critBonus += 1;
    if (base.spPerTurn > 0) base.spPerTurn += 1;
    if ((base.magDefBonus ?? 0) > 0) base.magDefBonus = (base.magDefBonus ?? 0) + 2;
    if ((base.dmgRedBonus ?? 0) > 0) {
      base.dmgRedBonus = Number(((base.dmgRedBonus ?? 0) + 0.5).toFixed(1));
    }
    if ((base.critDmgBonus ?? 0) > 0) base.critDmgBonus = (base.critDmgBonus ?? 0) + 2;
    if ((base.evadeBonus ?? 0) > 0) base.evadeBonus = (base.evadeBonus ?? 0) + 1;
    if ((base.stunAccBonus ?? 0) > 0) base.stunAccBonus = (base.stunAccBonus ?? 0) + 1;
    if ((base.stunResBonus ?? 0) > 0) base.stunResBonus = (base.stunResBonus ?? 0) + 1;
  }

  return base;
}

export interface RivalLinkInfo {
  rivalId: string;
  rivalName: string;
  title: string;
  offFieldFlavor: string;
  isPrimary: boolean;
  ownedInRoster: boolean;
  deployedInBattle: boolean;
  rivalLevel: number;
  rivalTier: HeroPromotionTier;
  bonusCore: number;
  atkPct: number;
  magPct: number;
  defPct: number;
  critBonus: number;
}

export interface HeroRivalSynergyResult {
  primaryRival: RivalLinkInfo | null;
  allRivals: RivalLinkInfo[];
  activeOwnedCount: number;
  offFieldActiveCount: number;
  coreBonus: number;
  atkPct: number;
  magPct: number;
  defPct: number;
  critBonus: number;
}

export function getHeroRivalSynergies(
  heroId: string,
  roster?: Record<string, HeroInstance>,
  bonds?: Record<string, BondState>,
  deployedIds?: string[],
  completedBondPairs?: Iterable<string>
): HeroRivalSynergyResult {
  const suppressedPairs = completedBondPairs ? new Set(completedBondPairs) : null;
  const primaryMeta = HERO_PRIMARY_RIVAL[heroId];
  const candidateIds: string[] = [];
  if (primaryMeta?.rivalId && HERO_TEMPLATES[primaryMeta.rivalId]) {
    candidateIds.push(primaryMeta.rivalId);
  }
  for (const [pairKey, meta] of Object.entries(HISTORICAL_BONDS)) {
    if (!meta.isRival) continue;
    const [a, b] = pairKey.split('::');
    if (a === heroId && b && HERO_TEMPLATES[b] && !candidateIds.includes(b)) {
      candidateIds.push(b);
    } else if (b === heroId && a && HERO_TEMPLATES[a] && !candidateIds.includes(a)) {
      candidateIds.push(a);
    }
  }

  let extraOwnedIdx = 0;
  const allRivals: RivalLinkInfo[] = candidateIds.map((rivalId) => {
    const isPrimary = primaryMeta?.rivalId === rivalId;
    const rTpl = HERO_TEMPLATES[rivalId];
    const rInst = roster?.[rivalId];
    const ownedInRoster = Boolean(rInst);
    const deployedInBattle = Boolean(ownedInRoster && deployedIds?.includes(rivalId));
    const pairKey = makePairKey(heroId, rivalId);
    const bondTitle = HISTORICAL_BONDS[pairKey]?.title ?? primaryMeta?.title ?? '숙적';
    const bondLv = bonds?.[pairKey]?.level ?? 1;
    // 통합 역사 인연(HISTORICAL_BOND_DEFS)에서 완성된 숙적 쌍은 중복 적립하지 않는다.
    const absorbedByUnifiedBond = Boolean(suppressedPairs?.has(pairKey));

    let bonusCore = 0;
    let atkPct = 0;
    let magPct = 0;
    let defPct = 0;
    let critBonus = 0;

    if (ownedInRoster && rInst && !absorbedByUnifiedBond) {
      const tierBonus = (rInst.promotionTier ?? 0) >= 2 ? 1 : 0;
      const coDeployAtk = deployedInBattle ? 4 : 0;
      if (isPrimary) {
        bonusCore = 2 + tierBonus + (bondLv >= 3 ? 1 : 0);
        atkPct = 8 + coDeployAtk;
        magPct = 8 + coDeployAtk;
        defPct = 5;
        critBonus = 4;
      } else if (extraOwnedIdx < 2) {
        extraOwnedIdx += 1;
        bonusCore = 1;
        atkPct = 3 + (deployedInBattle ? 2 : 0);
        magPct = 3 + (deployedInBattle ? 2 : 0);
        defPct = 2;
        critBonus = 2;
      }
    }

    return {
      rivalId,
      rivalName: rTpl?.name ?? rivalId,
      title: bondTitle,
      offFieldFlavor:
        isPrimary && primaryMeta
          ? primaryMeta.offFieldFlavor
          : `${rTpl?.name ?? rivalId}과의 경쟁심이 전장 밖에서도 실력을 끌어올립니다.`,
      isPrimary,
      ownedInRoster,
      deployedInBattle,
      rivalLevel: rInst?.level ?? 0,
      rivalTier: rInst?.promotionTier ?? 0,
      bonusCore,
      atkPct,
      magPct,
      defPct,
      critBonus,
    };
  });

  const ownedRivals = allRivals.filter((r) => r.ownedInRoster);
  return {
    primaryRival: allRivals.find((r) => r.isPrimary) ?? allRivals[0] ?? null,
    allRivals,
    activeOwnedCount: ownedRivals.length,
    offFieldActiveCount: ownedRivals.filter((r) => !r.deployedInBattle).length,
    coreBonus: ownedRivals.reduce((s, r) => s + r.bonusCore, 0),
    atkPct: ownedRivals.reduce((s, r) => s + r.atkPct, 0),
    magPct: ownedRivals.reduce((s, r) => s + r.magPct, 0),
    defPct: ownedRivals.reduce((s, r) => s + r.defPct, 0),
    critBonus: ownedRivals.reduce((s, r) => s + r.critBonus, 0),
  };
}

export interface SquadSynergyBonus {
  id: string;
  name: string;
  desc: string;
  atkPct: number;
  magPct: number;
  defPct: number;
  hpPct: number;
  startSp: number;
  critBonus: number;
}

export function getSquadSynergySummary(heroIds: string[]): SquadSynergyBonus[] {
  const set = new Set(heroIds);
  const active: SquadSynergyBonus[] = [];

  if (set.has('liubei') && set.has('guanyu') && set.has('zhangfei')) {
    active.push({
      id: 'syn_peach_oath',
      name: '도원삼결의',
      desc: '유비·관우·장비 동시 출정 — 전 아군 최대병력 +8% · 공격력 +8%',
      atkPct: 8,
      magPct: 0,
      defPct: 5,
      hpPct: 8,
      startSp: 6,
      critBonus: 3,
    });
  }

  const shuVanguardCount = ['guanyu', 'zhangfei', 'zhaoyun', 'machao', 'huangzhong'].filter((id) =>
    set.has(id)
  ).length;
  if (shuVanguardCount >= 2) {
    active.push({
      id: 'syn_five_tigers',
      name: '오호대장군의 기개',
      desc: '관우·장비·조운·마초·황충 중 2인 이상 편성 — 전 아군 공격 +8% · 치명타 +5%',
      atkPct: 8,
      magPct: 0,
      defPct: 0,
      hpPct: 0,
      startSp: 0,
      critBonus: 5,
    });
  }

  if (set.has('caocao') && set.has('xuchu')) {
    active.push({
      id: 'syn_wei_tiger_guards',
      name: '조위 호위 무위대',
      desc: '조조·허저 동시 출정 — 전 아군 공격 +7% · 방어 +9% · 최대병력 +6% · 개전 기력 +4',
      atkPct: 7,
      magPct: 0,
      defPct: 9,
      hpPct: 6,
      startSp: 4,
      critBonus: 3,
    });
  }

  if (
    set.has('suyeonhwa') &&
    (set.has('sunshangxiang') ||
      set.has('daqiao') ||
      set.has('xiaoqiao') ||
      set.has('sunquan') ||
      set.has('xuesolan'))
  ) {
    active.push({
      id: 'syn_wu_crimson_lotus',
      name: '강동 청련화진',
      desc: '소연화와 손상향·대교·소교·손권·설소란 중 1인 이상 출정 — 전 아군 공격 +7% · 책략 +5% · 치명타 +5% · 개전 기력 +6',
      atkPct: 7,
      magPct: 5,
      defPct: 0,
      hpPct: 4,
      startSp: 6,
      critBonus: 5,
    });
  }

  if (set.has('caocao') && set.has('simayi')) {
    active.push({
      id: 'syn_wei_strategists',
      name: '위나라 패업군',
      desc: '조조·사마의 동시 출정 — 전 아군 책략 +10% · 방어 +8%',
      atkPct: 0,
      magPct: 10,
      defPct: 8,
      hpPct: 0,
      startSp: 6,
      critBonus: 0,
    });
  }

  if (set.has('zhouyu') && set.has('sunshangxiang')) {
    active.push({
      id: 'syn_wu_fire',
      name: '강동 적벽 화공단',
      desc: '주유·손상향 동시 출정 — 전 아군 책략 +8% · 치명타 +6%',
      atkPct: 4,
      magPct: 8,
      defPct: 0,
      hpPct: 0,
      startSp: 5,
      critBonus: 6,
    });
  }

  if (set.has('lubu') && set.has('diaochan') && (set.has('wangyun') || set.has('dongzhuo'))) {
    active.push({
      id: 'syn_chain_plot',
      name: '봉의정 연환지계',
      desc: '여포·초선과 왕윤/동탁 동시 출정 — 전 아군 공격 +8% · 치명타 +5% · 개전 기력 +8',
      atkPct: 8,
      magPct: 6,
      defPct: 0,
      hpPct: 4,
      startSp: 8,
      critBonus: 5,
    });
  }

  if (set.has('gongsunzan') && set.has('zhaoyun')) {
    active.push({
      id: 'syn_white_horse_corps',
      name: '유주 백마의종단',
      desc: '공손찬·조운 동시 출정 — 전 아군 물리공격 +7% · 치명타 +7% · 개전 기력 +6',
      atkPct: 7,
      magPct: 0,
      defPct: 0,
      hpPct: 0,
      startSp: 6,
      critBonus: 7,
    });
  }

  if ((set.has('guanyu') && set.has('guanyinping')) || (set.has('zhangfei') && set.has('zhangxingcai'))) {
    active.push({
      id: 'syn_father_daughter',
      name: '명장의 혈통 · 부녀 동반출정',
      desc: '관우·관은병 또는 장비·장성채 동시 출정 — 전 아군 공 +6% · 방 +6% · 치명 +4%',
      atkPct: 6,
      magPct: 0,
      defPct: 6,
      hpPct: 0,
      startSp: 0,
      critBonus: 4,
    });
  }

  if ((set.has('sunquan') && set.has('zhouyu')) || (set.has('sunquan') && set.has('sunshangxiang'))) {
    active.push({
      id: 'syn_wu_sovereignty',
      name: '동오 제왕의 수호',
      desc: '손권과 주유/손상향 동시 출정 — 전 아군 공 +5% · 책 +8% · 개전 기력 +6 · 치명 +4%',
      atkPct: 5,
      magPct: 8,
      defPct: 0,
      hpPct: 0,
      startSp: 6,
      critBonus: 4,
    });
  }

  if (set.has('zhangliao') && set.has('zhanghe')) {
    active.push({
      id: 'syn_wei_vanguard',
      name: '위 오자양장 철기창진',
      desc: '장료·장합 동시 출정 — 전 아군 물리공격 +8% · 방어 +6% · 치명 +6%',
      atkPct: 8,
      magPct: 0,
      defPct: 6,
      hpPct: 0,
      startSp: 0,
      critBonus: 6,
    });
  }

  if (set.has('liubei') && set.has('caocao') && set.has('sunquan')) {
    active.push({
      id: 'syn_three_lords',
      name: '삼국 정립의 패자들',
      desc: '유비·조조·손권 삼국 군주 동시 출정 — 전 아군 병력 +10% · 공/책/방 +7% · 기력 +10',
      atkPct: 7,
      magPct: 7,
      defPct: 7,
      hpPct: 10,
      startSp: 10,
      critBonus: 0,
    });
  }

  if (set.has('lubu') && set.has('diaochan') && (set.has('lyujun') || set.has('lyulin'))) {
    active.push({
      id: 'syn_peaceful_lubu_family',
      name: '여포 가문의 평화',
      desc: '여포·초선과 두 아들(여준/여린) 동시 출정 — 전 아군 공 +8% · 책 +6% · 방 +6% · 병력 +8% · 치명 +6%',
      atkPct: 8,
      magPct: 6,
      defPct: 6,
      hpPct: 8,
      startSp: 8,
      critBonus: 6,
    });
  }

  if ((set.has('lyujun') && set.has('zhugeliang')) || (set.has('lyulin') && set.has('sunquan'))) {
    active.push({
      id: 'syn_sage_sovereign_disciples',
      name: '와룡·강동의 사제지교',
      desc: '여준·제갈량 또는 여린·손권 스승과 제자 동시 출정 — 전 아군 공 +6% · 책 +10% · 방 +5% · 치명 +5%',
      atkPct: 6,
      magPct: 10,
      defPct: 5,
      hpPct: 0,
      startSp: 8,
      critBonus: 5,
    });
  }

  const wuAdmiralsCount = ['zhouyu', 'lusu', 'lumeng', 'luxun'].filter((id) => set.has(id)).length;
  if (wuAdmiralsCount >= 2) {
    active.push({
      id: 'syn_wu_four_admirals',
      name: '동오 사대도독 연대',
      desc: '주유·노숙·여몽·육손 중 2인 이상 편성 — 전 아군 책략 +10% · 방어 +6% · 기력 +8',
      atkPct: 4,
      magPct: 10,
      defPct: 6,
      hpPct: 4,
      startSp: 8,
      critBonus: 3,
    });
  }

  if ((set.has('zhoutai') || set.has('xiaoqiao')) && (set.has('sunquan') || set.has('zhouyu'))) {
    active.push({
      id: 'syn_wu_blossom',
      name: '강동 혈맹과 풍류',
      desc: '주태/소교와 손권/주유 동시 출정 — 전 아군 병력 +8% · 치명 +5% · 책략 +6%',
      atkPct: 5,
      magPct: 6,
      defPct: 6,
      hpPct: 8,
      startSp: 6,
      critBonus: 5,
    });
  }

  if (set.has('xunyu') && (set.has('caocao') || set.has('jiaxu'))) {
    active.push({
      id: 'syn_wei_architects',
      name: '조위 천하 모사단',
      desc: '순욱과 조조/가후 동시 출정 — 전 아군 책략 +10% · 방어 +6% · 기력 +8',
      atkPct: 4,
      magPct: 10,
      defPct: 6,
      hpPct: 0,
      startSp: 8,
      critBonus: 3,
    });
  }

  if (set.has('weiyan') && set.has('fazheng')) {
    active.push({
      id: 'syn_shu_hanzhong',
      name: '한중 대첩의 칼과 꾀',
      desc: '위연·법정 동시 출정 — 전 아군 물리공격 +8% · 책략 +8% · 치명 +6%',
      atkPct: 8,
      magPct: 8,
      defPct: 0,
      hpPct: 4,
      startSp: 6,
      critBonus: 6,
    });
  }

  if (set.has('daqiao') && set.has('xiaoqiao')) {
    active.push({
      id: 'syn_two_qiaos',
      name: '강동 이교 연대',
      desc: '대교·소교 동시 출정 — 전 아군 책략 +8% · 최대병력 +6% · 기력 +6 · 치명 +4%',
      atkPct: 0,
      magPct: 8,
      defPct: 4,
      hpPct: 6,
      startSp: 6,
      critBonus: 4,
    });
  }

  if (set.has('zhugeliang') && set.has('huangyueying')) {
    active.push({
      id: 'syn_zhuge_yueying',
      name: '와룡·월영 금슬기관',
      desc: '제갈량·황월영 부부 동시 출정 — 전 아군 책략 +10% · 방어 +6% · 개전 기력 +8',
      atkPct: 0,
      magPct: 10,
      defPct: 6,
      hpPct: 4,
      startSp: 8,
      critBonus: 3,
    });
  }

  if (set.has('zhenji') && set.has('wangyuanji')) {
    active.push({
      id: 'syn_wei_ladies',
      name: '위진 쌍규의 혜안',
      desc: '견희·왕원희 동시 출정 — 전 아군 책략 +8% · 물리공격 +5% · 치명 +5%',
      atkPct: 5,
      magPct: 8,
      defPct: 0,
      hpPct: 0,
      startSp: 6,
      critBonus: 5,
    });
  }

  if (set.has('lvlingqi') && (set.has('lubu') || set.has('diaochan') || set.has('lyujun'))) {
    active.push({
      id: 'syn_lubu_lingqi_family',
      name: '비장 가문의 천하무쌍',
      desc: '여령기와 여포/초선/여준 동시 출정 — 전 아군 물리공격 +8% · 치명 +6% · 개전 기력 +6',
      atkPct: 8,
      magPct: 0,
      defPct: 4,
      hpPct: 4,
      startSp: 6,
      critBonus: 6,
    });
  }

  if (set.has('liuxue') && set.has('sunshangxiang')) {
    active.push({
      id: 'syn_hidden_minggong_duo',
      name: '잠적의 모녀 명궁',
      desc: '손상향·유설 모녀 동시 출정 — 전 아군 물리공격 +7% · 치명타 +7% · 개전 기력 +6',
      atkPct: 7,
      magPct: 0,
      defPct: 0,
      hpPct: 4,
      startSp: 6,
      critBonus: 7,
    });
  }

  if (set.has('liuxue') && (set.has('lyujun') || set.has('liubei'))) {
    active.push({
      id: 'syn_shu_unification_rumor',
      name: '비사의 일등공신 · 숨겨진 연분',
      desc: '유설과 여준/유비 동시 출정 — 전 아군 물리공격 +7% · 책략 +5% · 치명타 +6% · 기력 +6',
      atkPct: 7,
      magPct: 5,
      defPct: 4,
      hpPct: 0,
      startSp: 6,
      critBonus: 6,
    });
  }

  const xueClanCount = ['xuezong', 'xuexu', 'xueying', 'xuesolan'].filter((id) => set.has(id)).length;
  if (xueClanCount >= 2) {
    active.push({
      id: 'syn_xue_clan',
      name: '오군 설씨 문무명가',
      desc: '설씨 집안(설종·설후·설영·설소란) 2인 이상 동시 출정 — 전 아군 공 +6% · 책 +8% · 방 +6% · 개전 기력 +8 · 치명 +4%',
      atkPct: 6,
      magPct: 8,
      defPct: 6,
      hpPct: 5,
      startSp: 8,
      critBonus: 4,
    });
  }

  if (heroIds.length >= 6) {
    active.push({
      id: 'syn_grand_army',
      name: '팔진 대군단 사기',
      desc: '6인 이상 대편성 출정 — 전 아군 공·책·방 +6% · 개전 기력 +10',
      atkPct: 6,
      magPct: 6,
      defPct: 6,
      hpPct: 5,
      startSp: 10,
      critBonus: 0,
    });
  }

  const shuChancellorsCount = ['zhugeliang', 'jiangwan', 'feiyi'].filter((id) => set.has(id)).length;
  if (shuChancellorsCount >= 2) {
    active.push({
      id: 'syn_shu_four_chancellors',
      name: '촉한 사상의 명맥',
      desc: '제갈량·장완·비의 중 2인 이상 출정 — 전 아군 책략 +9% · 방 +6% · 병력 +6% · 기력 +8 · 치명 +3%',
      atkPct: 4,
      magPct: 9,
      defPct: 6,
      hpPct: 6,
      startSp: 8,
      critBonus: 3,
    });
  }

  if (set.has('guanyu') && (set.has('guanping') || set.has('zhoucang'))) {
    active.push({
      id: 'syn_azure_heirs',
      name: '청룡의 후예 · 관씨 호위대',
      desc: '관우와 관평/주창 동시 출정 — 전 아군 물리공격 +8% · 방 +6% · 병력 +6% · 기력 +6 · 치명 +5%',
      atkPct: 8,
      magPct: 0,
      defPct: 6,
      hpPct: 6,
      startSp: 6,
      critBonus: 5,
    });
  }

  const weiFiveCount = ['zhangliao', 'xuhuang', 'zhanghe', 'yuejin', 'yujin'].filter((id) => set.has(id)).length;
  if (weiFiveCount >= 3) {
    active.push({
      id: 'syn_wei_five_generals',
      name: '조위 오자양장 진군',
      desc: '장료·서황·장합·악진·우금 중 3인 이상 출정 — 전 아군 공격 +9% · 방 +8% · 병력 +6% · 기력 +6 · 치명 +6%',
      atkPct: 9,
      magPct: 0,
      defPct: 8,
      hpPct: 6,
      startSp: 6,
      critBonus: 6,
    });
  }

  const wuVeteransCount = ['zhouyu', 'chengpu', 'dingfeng', 'xusheng', 'huanggai', 'lingtong'].filter((id) =>
    set.has(id)
  ).length;
  if (wuVeteransCount >= 2) {
    active.push({
      id: 'syn_wu_veterans',
      name: '강동 노장 백전군단',
      desc: '주유·정보·정봉·서성·황개·능통 중 2인 이상 출정 — 전 아군 공·책 +7% · 방 +5% · 병력 +5% · 기력 +6 · 치명 +5%',
      atkPct: 7,
      magPct: 7,
      defPct: 5,
      hpPct: 5,
      startSp: 6,
      critBonus: 5,
    });
  }

  const xiaoyaoTrioCount = ['zhangliao', 'lidian', 'yuejin'].filter((id) => set.has(id)).length;
  if (xiaoyaoTrioCount >= 2) {
    active.push({
      id: 'syn_wei_xiaoyao_hefei',
      name: '합비 소요진 · 조위 삼걸',
      desc: '장료·이전·악진 중 2인 이상 출정 — 전 아군 공격 +8% · 방어 +7% · 개전 기력 +7 · 치명타 +5%',
      atkPct: 8,
      magPct: 4,
      defPct: 7,
      hpPct: 5,
      startSp: 7,
      critBonus: 5,
    });
  }

  if (set.has('wangping') && (set.has('zhugeliang') || set.has('jiangwei') || set.has('machao'))) {
    active.push({
      id: 'syn_hanzhong_wudang',
      name: '한중 수성과 무당비군',
      desc: '왕평과 제갈량/강유/마초 동시 출정 — 전 아군 방어 +8% · 최대병력 +7% · 공격 +6% · 기력 +6',
      atkPct: 6,
      magPct: 4,
      defPct: 8,
      hpPct: 7,
      startSp: 6,
      critBonus: 3,
    });
  }

  if (set.has('gaoshun') && (set.has('lubu') || set.has('chengong'))) {
    active.push({
      id: 'syn_xiapi_camp_breakers',
      name: '백문루 · 함진영 돌격대',
      desc: '고순과 여포/진궁 동시 출정 — 전 아군 물리공격 +9% · 방어 +6% · 치명타 +6% · 개전 기력 +7',
      atkPct: 9,
      magPct: 3,
      defPct: 6,
      hpPct: 5,
      startSp: 7,
      critBonus: 6,
    });
  }

  return active;
}

export function getRequiredExpForNextLevel(level: number): number {
  return 100 + (level - 1) * 55;
}

export const DEFAULT_CITADEL_BUILDINGS: Record<BuildingId, number> = {
  grand_citadel: 0,
  war_academy: 0,
  imperial_forge: 0,
  granary_mill: 1,
  iron_mine: 1,
  stone_quarry: 1,
  book_hall: 0,
  war_shrine: 0,
  cathedral: 0,
  windmill: 0,
  royal_stable: 0,
  apothecary_hall: 0,
  shadow_pavilion: 0,
  merchant_guild: 0,
};

export function normalizeCitadelBuildings(
  buildings?: Partial<Record<BuildingId, number>> & Record<string, number | undefined>
): Record<BuildingId, number> {
  const raw = (buildings ?? {}) as Record<string, number | undefined>;
  const legacyLumber = typeof raw.lumber_mill === 'number' ? raw.lumber_mill : 0;
  const legacyButcher = typeof raw.butcher_hall === 'number' ? raw.butcher_hall : 0;
  const legacyFactory = typeof raw.factory === 'number' ? raw.factory : 0;

  const out: Record<BuildingId, number> = {
    grand_citadel: Math.max(0, Math.min(10, Math.round(raw.grand_citadel ?? DEFAULT_CITADEL_BUILDINGS.grand_citadel))),
    war_academy: Math.max(0, Math.min(10, Math.round(raw.war_academy ?? DEFAULT_CITADEL_BUILDINGS.war_academy))),
    imperial_forge: Math.max(
      0,
      Math.min(10, Math.round(Math.max(raw.imperial_forge ?? DEFAULT_CITADEL_BUILDINGS.imperial_forge, legacyFactory)))
    ),
    granary_mill: Math.max(
      0,
      Math.min(
        10,
        Math.round(Math.max(raw.granary_mill ?? DEFAULT_CITADEL_BUILDINGS.granary_mill, legacyLumber, legacyButcher))
      )
    ),
    iron_mine: Math.max(0, Math.min(10, Math.round(raw.iron_mine ?? DEFAULT_CITADEL_BUILDINGS.iron_mine))),
    stone_quarry: Math.max(0, Math.min(10, Math.round(raw.stone_quarry ?? DEFAULT_CITADEL_BUILDINGS.stone_quarry))),
    book_hall: Math.max(0, Math.min(10, Math.round(raw.book_hall ?? DEFAULT_CITADEL_BUILDINGS.book_hall))),
    war_shrine: Math.max(0, Math.min(10, Math.round(raw.war_shrine ?? DEFAULT_CITADEL_BUILDINGS.war_shrine))),
    cathedral: Math.max(0, Math.min(10, Math.round(raw.cathedral ?? DEFAULT_CITADEL_BUILDINGS.cathedral))),
    windmill: Math.max(0, Math.min(10, Math.round(raw.windmill ?? DEFAULT_CITADEL_BUILDINGS.windmill))),
    royal_stable: Math.max(0, Math.min(10, Math.round(raw.royal_stable ?? DEFAULT_CITADEL_BUILDINGS.royal_stable))),
    apothecary_hall: Math.max(
      0,
      Math.min(10, Math.round(raw.apothecary_hall ?? DEFAULT_CITADEL_BUILDINGS.apothecary_hall))
    ),
    shadow_pavilion: Math.max(
      0,
      Math.min(10, Math.round(raw.shadow_pavilion ?? DEFAULT_CITADEL_BUILDINGS.shadow_pavilion))
    ),
    merchant_guild: Math.max(
      0,
      Math.min(10, Math.round(raw.merchant_guild ?? DEFAULT_CITADEL_BUILDINGS.merchant_guild))
    ),
  };
  return out;
}

export function getActiveCitadelAdjacencies(
  buildings?: Partial<Record<BuildingId, number>>
): CitadelAdjacencyDef[] {
  const b = normalizeCitadelBuildings(buildings);
  return CITADEL_ADJACENCY_LINKS.filter(
    (link) => (b[link.pair[0]] ?? 0) >= 1 && (b[link.pair[1]] ?? 0) >= 1
  );
}

export function getCitadelBuildCostDiscountPct(
  buildings?: Partial<Record<BuildingId, number>>,
  policyId?: CitadelPolicyId
): number {
  const b = normalizeCitadelBuildings(buildings);
  const activeAdj = getActiveCitadelAdjacencies(b);
  const forgeDiscount = Math.min(20, (b.imperial_forge ?? 0) * 2);
  const quarrySynergyDiscount = activeAdj.some((a) => a.id === 'adj_forge_quarry') ? 5 : 0;
  const policyDiscount = policyId === 'INDUSTRIAL' ? 8 : 0;
  return Math.min(30, forgeDiscount + quarrySynergyDiscount + policyDiscount);
}

export function getBuildingUpgradeCost(
  id: BuildingId,
  currentLevel: number,
  options?: {
    buildings?: Partial<Record<BuildingId, number>>;
    policyId?: CitadelPolicyId;
    extraDiscountPct?: number;
    threeExcellencies?: ThreeExcellenciesState;
    roster?: Record<string, HeroInstance>;
  }
) {
  const def = CASTLE_BUILDINGS[id];
  const factor = Math.pow(def.costScale, currentLevel);
  const baseDiscountPct = options
    ? getCitadelBuildCostDiscountPct(options.buildings, options.policyId)
    : 0;
  const samgongDiscount =
    options?.extraDiscountPct ??
    (options?.threeExcellencies
      ? evaluateThreeExcellencies(options.threeExcellencies, options.roster).civicBonuses.buildingDiscountPct
      : 0);
  const discountPct = Math.min(45, baseDiscountPct + Math.max(0, samgongDiscount));
  const costMult = Math.max(0.55, 1 - discountPct / 100);
  return {
    gold: Math.max(1, Math.round(def.baseCost.gold * factor * costMult)),
    wood: Math.max(1, Math.round(def.baseCost.wood * factor * costMult)),
    iron: Math.max(1, Math.round(def.baseCost.iron * factor * costMult)),
    stone: Math.max(1, Math.round(def.baseCost.stone * factor * costMult)),
  };
}

export interface CitadelGovernanceOptions {
  assignments?: Partial<Record<BuildingId, string>>;
  roster?: Record<string, HeroInstance>;
  councilStrategistId?: string;
  publicOrder?: number;
  popularSupport?: number;
  day?: number;
  policyId?: CitadelPolicyId;
  strategyTechLevels?: Record<string, number>;
  conqueredProvinceIds?: string[];
  readinessStanceId?: CitadelReadinessStanceId;
  threeExcellencies?: ThreeExcellenciesState;
  gukgiBenefitLevels?: Partial<Record<string, number>>;
}

export function getCitadelSeason(day: number) {
  const safeDay = Math.max(1, day);
  const year = Math.floor((safeDay - 1) / 48) + 1;
  const seasonIdx = Math.floor(((safeDay - 1) % 48) / 12);
  const seasons: CitadelSeason[] = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'];
  const season = seasons[seasonIdx] ?? 'SPRING';
  const month = (Math.floor((safeDay - 1) / 4) % 12) + 1;
  return {
    season,
    year,
    month,
    calendarText: `건안 ${year}년 ${month}월`,
    ...CITADEL_SEASON_EFFECTS[season],
  };
}

export function getBuildingOfficerSynergy(buildingId: BuildingId, hero?: HeroInstance): {
  heroId: string | null;
  heroName: string | null;
  efficiencyPct: number;
  matchedTraitIds: string[];
  matchedTraitNames: string[];
  primaryStatValue: number;
  secondaryStatValue: number;
  bonusSummary: string;
} {
  const gov = CITADEL_BUILDING_GOVERNANCE[buildingId];
  if (!hero || !HERO_TEMPLATES[hero.id]) {
    return {
      heroId: null,
      heroName: null,
      efficiencyPct: 0,
      matchedTraitIds: [],
      matchedTraitNames: [],
      primaryStatValue: 0,
      secondaryStatValue: 0,
      bonusSummary: `${gov.officerRoleTitle} 미배속 (관원 배속 시 효율 +15%~85%)`,
    };
  }
  const tpl = HERO_TEMPLATES[hero.id];
  const { capped } = getHeroBaseTrainedStats(hero, hero.troopClass);
  const primaryVal = capped[gov.primaryStat] ?? 0;
  const secondaryVal = capped[gov.secondaryStat] ?? 0;
  const weighted = primaryVal * 0.72 + secondaryVal * 0.28;
  const activeTraits = hero.activeTraits ?? tpl.innateTraits ?? [];
  const matchedTraitIds = activeTraits.filter((tid) => gov.synergyTraits.includes(tid));
  const matchedTraitNames = matchedTraitIds.map((tid) => TRAITS[tid]?.name ?? tid);
  const efficiencyPct = Math.min(85, Math.max(10, Math.round(weighted * 0.85) + matchedTraitIds.length * 10));
  return {
    heroId: hero.id,
    heroName: tpl.name,
    efficiencyPct,
    matchedTraitIds,
    matchedTraitNames,
    primaryStatValue: primaryVal,
    secondaryStatValue: secondaryVal,
    bonusSummary:
      matchedTraitNames.length > 0
        ? `${tpl.name} · 효율 +${efficiencyPct}% (특기 ${matchedTraitNames.join('·')} 일치)`
        : `${tpl.name} · 효율 +${efficiencyPct}%`,
  };
}

export function getCouncilStrategistBonus(strategistHero?: HeroInstance): {
  heroId: string | null;
  heroName: string | null;
  intVal: number;
  ldrVal: number;
  affairBonusPct: number;
  extraScoutStones: number;
} {
  if (!strategistHero || !HERO_TEMPLATES[strategistHero.id]) {
    return {
      heroId: null,
      heroName: null,
      intVal: 0,
      ldrVal: 0,
      affairBonusPct: 0,
      extraScoutStones: 0,
    };
  }
  const { capped } = getHeroBaseTrainedStats(strategistHero, strategistHero.troopClass);
  const affairBonusPct = Math.min(40, Math.max(6, Math.round(capped.int * 0.45 + capped.ldr * 0.15)));
  const extraScoutStones = capped.int >= 40 ? 2 : capped.int >= 20 ? 1 : 0;
  return {
    heroId: strategistHero.id,
    heroName: HERO_TEMPLATES[strategistHero.id].name,
    intVal: capped.int,
    ldrVal: capped.ldr,
    affairBonusPct,
    extraScoutStones,
  };
}

export function getCitadelGovernanceMetrics(
  buildings?: Partial<Record<BuildingId, number>>,
  options?: CitadelGovernanceOptions
) {
  const b = normalizeCitadelBuildings(buildings);
  const publicOrder = Math.max(0, Math.min(100, Math.round(options?.publicOrder ?? 75)));
  const popularSupport = Math.max(0, Math.min(100, Math.round(options?.popularSupport ?? 75)));
  const totalLevel = getCitadelTotalLevel(b);
  const rankInfo = getCitadelCastleRank(b);
  const seasonInfo = getCitadelSeason(options?.day ?? 1);
  const activeAdjacencies = getActiveCitadelAdjacencies(b);
  const policyId: CitadelPolicyId = options?.policyId ?? 'BALANCED';
  const buildCostDiscountPct = getCitadelBuildCostDiscountPct(b, options?.policyId);

  const assignments = options?.assignments ?? {};
  const roster = options?.roster ?? {};
  let assignedCount = 0;
  for (const bid of Object.keys(CASTLE_BUILDINGS) as BuildingId[]) {
    const hid = assignments[bid];
    if (hid && roster[hid]) assignedCount += 1;
  }

  const keepOfficer = assignments.grand_citadel ? roster[assignments.grand_citadel] : undefined;
  const keepSynergy = getBuildingOfficerSynergy('grand_citadel', keepOfficer);
  const quarryOfficer = assignments.stone_quarry ? roster[assignments.stone_quarry] : undefined;
  const quarrySynergy = getBuildingOfficerSynergy('stone_quarry', quarryOfficer);
  const cathedralOfficer = assignments.cathedral ? roster[assignments.cathedral] : undefined;
  const cathedralSynergy = getBuildingOfficerSynergy('cathedral', cathedralOfficer);

  const baseWall =
    600 +
    (b.grand_citadel ?? 0) * 160 +
    (b.stone_quarry ?? 0) * 50 +
    (b.war_shrine ?? 0) * 60 +
    (b.cathedral ?? 0) * 35 +
    (b.merchant_guild ?? 0) * 25 +
    rankInfo.current.rank * 180;
  const officerWallBonus = Math.round(
    (b.grand_citadel ?? 0) * 80 * (keepSynergy.efficiencyPct / 100) +
      (b.stone_quarry ?? 0) * 25 * (quarrySynergy.efficiencyPct / 100) +
      (b.cathedral ?? 0) * 20 * (cathedralSynergy.efficiencyPct / 100)
  );
  const hasMerchantCitadelAdj = activeAdjacencies.some((a) => a.id === 'adj_merchant_citadel');
  const hasFarmCitadelAdj = activeAdjacencies.some((a) => a.id === 'adj_farm_citadel');
  const wallAdjMult = (hasMerchantCitadelAdj ? 1.2 : 1) * (hasFarmCitadelAdj ? 1.08 : 1);
  const seasonWallMult = seasonInfo.season === 'WINTER' ? 1.15 : 1;
  const wallDefense = Math.round((baseWall + officerWallBonus) * wallAdjMult * seasonWallMult);

  const governanceAvg = Math.round((publicOrder + popularSupport) / 2);
  const governanceGrade =
    governanceAvg >= 90
      ? '태평성대'
      : governanceAvg >= 75
      ? '치세안정'
      : governanceAvg >= 55
      ? '평온'
      : '민심동요';
  const governanceSupplyMult = Number((0.85 + (governanceAvg / 100) * 0.35).toFixed(3));
  const totalFacilities = Object.keys(CASTLE_BUILDINGS).length;
  const prosperityPct = Math.min(100, Math.round((totalLevel / (totalFacilities * 10)) * 100));

  return {
    publicOrder,
    popularSupport,
    governanceAvg,
    governanceGrade,
    governanceSupplyMult,
    wallDefense,
    prosperityPct,
    assignedCount,
    totalFacilities,
    seasonInfo,
    rankInfo,
    activeAdjacencies,
    policyId,
    policyDef: CITADEL_POLICIES.find((p) => p.id === policyId) ?? CITADEL_POLICIES[0],
    buildCostDiscountPct,
  };
}

export function getCastleGlobalBuffs(
  buildings?: Partial<Record<BuildingId, number>>,
  options?: CitadelGovernanceOptions
): GlobalCastleBuffs {
  const b = normalizeCitadelBuildings(buildings);
  const activeAdj = getActiveCitadelAdjacencies(b);
  const adjSet = new Set(activeAdj.map((a) => a.id));

  const granaryLv = b.granary_mill ?? 0;
  const forgeLv = b.imperial_forge ?? 0;
  const cathedralLv = b.cathedral ?? 0;
  const windmillLv = b.windmill ?? 0;
  const stableLv = b.royal_stable ?? 0;
  const apothecaryLv = b.apothecary_hall ?? 0;
  const shadowLv = b.shadow_pavilion ?? 0;
  const merchantLv = b.merchant_guild ?? 0;

  let armorPiercePct = Number((forgeLv * 1.5 + shadowLv * 1.2).toFixed(1));
  let hpRegenPct = Number((granaryLv * 1.2 + apothecaryLv * 0.8).toFixed(1));
  let healBonusPct = cathedralLv * 4 + apothecaryLv * 3;
  let startSpBonus = Math.floor(windmillLv / 3) * 6 + stableLv * 2;
  let hpPct = 0;

  const adjWoodMult = 1 + windmillLv * 0.04 + (adjSet.has('adj_wind_mill') ? 0.2 : 0);
  const adjFoodMult = 1 + windmillLv * 0.05 + (adjSet.has('adj_wind_mill') ? 0.2 : 0);
  const adjIronMult = 1 + windmillLv * 0.04 + (adjSet.has('adj_forge_iron') ? 0.25 : 0);
  const adjStoneMult = 1 + windmillLv * 0.04;
  const adjGoldMult =
    1 + (adjSet.has('adj_wind_mill') ? 0.2 : 0) + (adjSet.has('adj_merchant_citadel') ? 0.2 : 0);

  if (adjSet.has('adj_wind_mill')) hpRegenPct += 2;
  if (adjSet.has('adj_forge_iron')) armorPiercePct += 4;
  if (adjSet.has('adj_apothecary_shadow')) {
    armorPiercePct += 4;
    hpRegenPct += 1.5;
  }
  if (adjSet.has('adj_cathedral_shrine')) healBonusPct += 10;
  if (adjSet.has('adj_stable_farm')) startSpBonus += 8;

  const horsePowerPct = stableLv * 6 + (adjSet.has('adj_stable_farm') ? 15 : 0);
  const shopDiscountPct = Math.min(25, merchantLv * 2 + (adjSet.has('adj_merchant_citadel') ? 5 : 0));

  const baseBuffs: GlobalCastleBuffs = {
    str: forgeLv + Math.floor(granaryLv / 3),
    int: (b.war_academy ?? 0) + Math.floor(cathedralLv / 2) + (adjSet.has('adj_cathedral_academy') ? 3 : 0),
    ldr: b.grand_citadel ?? 0,
    agi: (b.grand_citadel ?? 0) + Math.floor(windmillLv / 2) + (adjSet.has('adj_stable_farm') ? 3 : 0),
    hpFlat:
      (b.grand_citadel ?? 0) * 28 +
      (b.war_shrine ?? 0) * 18 +
      granaryLv * 32 +
      apothecaryLv * 18 +
      (adjSet.has('adj_wind_mill') ? 70 : 0) +
      (adjSet.has('adj_farm_citadel') ? 85 : 0),
    spFlat: (b.war_academy ?? 0) * 4 + cathedralLv * 3 + (adjSet.has('adj_cathedral_academy') ? 12 : 0),
    atkPct: forgeLv * 5 + Math.floor(granaryLv * 1.5) + (adjSet.has('adj_forge_iron') ? 7 : 0),
    magPct: (b.war_academy ?? 0) * 4 + Math.floor(forgeLv * 1.5) + shadowLv * 2,
    defPct:
      (b.grand_citadel ?? 0) * 3 +
      cathedralLv * 2 +
      apothecaryLv * 1 +
      (adjSet.has('adj_farm_citadel') ? 5 : 0) +
      (adjSet.has('adj_cathedral_shrine') ? 5 : 0),
    critBonus:
      (b.book_hall ?? 0) +
      Math.floor(windmillLv / 2) +
      shadowLv +
      (adjSet.has('adj_forge_quarry') ? 3 : 0) +
      (adjSet.has('adj_apothecary_shadow') ? 4 : 0),
    skillDmgPct: (b.book_hall ?? 0) * 3 + (adjSet.has('adj_forge_quarry') ? 6 : 0),
    lootBonusPct: (b.war_shrine ?? 0) * 5 + shadowLv * 4 + (adjSet.has('adj_cathedral_shrine') ? 10 : 0),
    dailyWood: Math.round((14 + granaryLv * 14 + windmillLv * 4) * adjWoodMult),
    dailyIron: Math.round((10 + (b.iron_mine ?? 0) * 13 + forgeLv * 4) * adjIronMult),
    dailyStone: Math.round((10 + (b.stone_quarry ?? 0) * 13 + forgeLv * 4) * adjStoneMult),
    dailyGold: Math.round(
      (70 +
        (granaryLv + (b.iron_mine ?? 0) + (b.stone_quarry ?? 0)) * 20 +
        (b.war_shrine ?? 0) * 35 +
        merchantLv * 45) *
        adjGoldMult
    ),
    dailyBooks: Math.floor((b.book_hall ?? 0) / 3) + (adjSet.has('adj_cathedral_academy') ? 1 : 0),
    dailyFood: Math.round((35 + granaryLv * 24 + stableLv * 4) * adjFoodMult),
    dailyHerbs: 3 + apothecaryLv * 4,
    horsePowerPct,
    shopDiscountPct,
    armorPiercePct: Number(armorPiercePct.toFixed(1)),
    hpRegenPct: Number(hpRegenPct.toFixed(1)),
    healBonusPct,
    startSpBonus,
    buildCostDiscountPct: getCitadelBuildCostDiscountPct(b),
    hpPct,
    activeSynergyCount: activeAdj.length,
    activeSynergyLabels: activeAdj.map((a) => a.name),
  };

  if (!options) return baseBuffs;

  const roster = options.roster ?? {};
  const assignments = options.assignments ?? {};
  const gov = getCitadelGovernanceMetrics(b, options);
  const season = gov.seasonInfo;

  const eff = (id: BuildingId) =>
    getBuildingOfficerSynergy(id, assignments[id] ? roster[assignments[id]!] : undefined).efficiencyPct / 100;

  const forgeEff = eff('imperial_forge');
  const academyEff = eff('war_academy');
  const citadelEff = eff('grand_citadel');
  const bookEff = eff('book_hall');
  const shrineEff = eff('war_shrine');
  const ironEff = eff('iron_mine');
  const quarryEff = eff('stone_quarry');
  const granaryEff = eff('granary_mill');
  const cathedralEff = eff('cathedral');
  const windmillEff = eff('windmill');
  const stableEff = eff('royal_stable');
  const apothecaryEff = eff('apothecary_hall');
  const shadowEff = eff('shadow_pavilion');
  const merchantEff = eff('merchant_guild');

  const strBonus =
    (forgeLv > 0 && forgeEff > 0 ? Math.max(1, Math.floor(forgeEff * 4)) : 0) +
    (granaryLv > 0 && granaryEff >= 0.4 ? 1 : 0);
  const intBonus =
    ((b.war_academy ?? 0) > 0 && academyEff > 0 ? Math.max(1, Math.floor(academyEff * 4)) : 0) +
    (cathedralLv > 0 && cathedralEff >= 0.35 ? 1 : 0);
  const ldrBonus = (b.grand_citadel ?? 0) > 0 && citadelEff > 0 ? Math.max(1, Math.floor(citadelEff * 3)) : 0;

  let policyWoodMult = 1;
  let policyIronMult = 1;
  let policyStoneMult = 1;
  let policyGoldMult = 1;
  let policyFoodMult = 1;
  let policyAtk = 0;
  let policyMag = 0;
  let policySkillDmg = 0;
  let policyPierce = 0;
  let policyStartSp = 0;
  if (options.policyId === 'BALANCED') {
    policyWoodMult = 1.08;
    policyIronMult = 1.08;
    policyStoneMult = 1.08;
    policyGoldMult = 1.08;
    policyFoodMult = 1.08;
  } else if (options.policyId === 'AGRARIAN') {
    policyWoodMult = 1.22;
    policyGoldMult = 1.22;
    policyFoodMult = 1.28;
    hpPct += 8;
    policyMag = -4;
  } else if (options.policyId === 'INDUSTRIAL') {
    policyIronMult = 1.25;
    policyStoneMult = 1.25;
    policyAtk = 8;
    policyPierce = 6;
  } else if (options.policyId === 'DEVOTION') {
    policyMag = 8;
    policySkillDmg = 8;
    policyStartSp = 10;
    policyAtk = -4;
  }

  const windSupplyBoost = 1 + windmillEff * (windmillLv > 0 ? 0.25 : 0);
  const rawWood =
    (14 + granaryLv * 14 * (1 + granaryEff * 0.7) + windmillLv * 4 * (1 + windmillEff * 0.5)) *
    adjWoodMult *
    windSupplyBoost *
    gov.governanceSupplyMult *
    (1 + season.woodBonusPct / 100) *
    policyWoodMult;
  const rawFood =
    (35 + granaryLv * 24 * (1 + granaryEff * 0.75) + stableLv * 4 * (1 + stableEff * 0.4)) *
    adjFoodMult *
    windSupplyBoost *
    gov.governanceSupplyMult *
    (1 + (season.woodBonusPct * 0.8) / 100) *
    policyFoodMult;
  const rawIron =
    (10 + (b.iron_mine ?? 0) * 13 * (1 + ironEff * 0.7) + forgeLv * 4 * (1 + forgeEff * 0.6)) *
    adjIronMult *
    windSupplyBoost *
    gov.governanceSupplyMult *
    (1 + season.ironBonusPct / 100) *
    policyIronMult;
  const rawStone =
    (10 + (b.stone_quarry ?? 0) * 13 * (1 + quarryEff * 0.7) + forgeLv * 4 * (1 + forgeEff * 0.6)) *
    adjStoneMult *
    windSupplyBoost *
    gov.governanceSupplyMult *
    (1 + season.stoneBonusPct / 100) *
    policyStoneMult;
  const rawGold =
    (70 +
      (granaryLv * (1 + granaryEff * 0.5) +
        (b.iron_mine ?? 0) * (1 + ironEff * 0.5) +
        (b.stone_quarry ?? 0) * (1 + quarryEff * 0.5)) *
        20 +
      (b.war_shrine ?? 0) * 35 * (1 + shrineEff * 0.6) +
      merchantLv * 45 * (1 + merchantEff * 0.6)) *
    adjGoldMult *
    gov.governanceSupplyMult *
    (1 + season.goldBonusPct / 100) *
    policyGoldMult;

  const tech = options.strategyTechLevels ?? {};
  const provCount = options.conqueredProvinceIds?.length ?? 0;
  const rankStatPct =
    provCount >= 12
      ? 22
      : provCount >= 10
      ? 16
      : provCount >= 8
      ? 12
      : provCount >= 6
      ? 9
      : provCount >= 4
      ? 6
      : provCount >= 2
      ? 3
      : 0;
  const techHpPct = (tech.tech_mil_hp ?? 0) * 5 + (tech.tech_gov_granary ?? 0) * 2;
  const techAtkPct = (tech.tech_mil_atk ?? 0) * 4 + rankStatPct;
  const techDefPct = (tech.tech_mil_def ?? 0) * 5 + rankStatPct;
  const techCrit = (tech.tech_mil_sp ?? 0) * 3;
  const techStartSp = (tech.tech_mil_sp ?? 0) * 10;
  const techSkillDmg = (tech.tech_tac_skill ?? 0) * 8;
  const techLoot = (tech.tech_tac_spoils ?? 0) * 15 + (tech.tech_gov_item_drop ?? 0) * 8;
  const techHegemonCore = (tech.tech_tac_hegemon ?? 0) * 2;
  const techFarmMult = 1 + (tech.tech_gov_farming ?? 0) * 0.15;
  const techCommMult = 1 + (tech.tech_gov_commerce ?? 0) * 0.1;
  const techGranaryFoodMult = 1 + (tech.tech_gov_granary ?? 0) * 0.18;
  const techAcademyLv = tech.tech_gov_academy ?? 0;
  const techHerbsLv = tech.tech_gov_herbs ?? 0;
  const techForgeLv = tech.tech_gov_forge ?? 0;
  const techPosthorseLv = tech.tech_gov_posthorse ?? 0;
  const techImperialTaxLv = tech.tech_gov_imperial_tax ?? 0;
  const techIrrigationLv = tech.tech_gov_irrigation ?? 0;
  const techItemEnhanceLv = tech.tech_gov_item_enhance ?? 0;
  const techItemCraftLv = tech.tech_gov_item_craft ?? 0;
  const techMilPierceLv = tech.tech_mil_pierce ?? 0;

  return {
    str: baseBuffs.str + strBonus + techHegemonCore,
    int: baseBuffs.int + intBonus + techHegemonCore + techAcademyLv,
    ldr: baseBuffs.ldr + ldrBonus + techHegemonCore + techImperialTaxLv,
    agi:
      baseBuffs.agi +
      (citadelEff > 0.35 && (b.grand_citadel ?? 0) > 0 ? 1 : 0) +
      (windmillLv > 0 && windmillEff >= 0.4 ? 1 : 0) +
      (stableLv > 0 && stableEff >= 0.35 ? 1 : 0) +
      techHegemonCore +
      techPosthorseLv,
    hpFlat:
      baseBuffs.hpFlat +
      Math.round(
        (b.grand_citadel ?? 0) * 28 * citadelEff +
          (b.war_shrine ?? 0) * 18 * shrineEff +
          granaryLv * 28 * granaryEff +
          apothecaryLv * 16 * apothecaryEff
      ),
    spFlat: baseBuffs.spFlat + Math.round((b.war_academy ?? 0) * 4 * academyEff + cathedralLv * 3 * cathedralEff),
    atkPct:
      baseBuffs.atkPct +
      Math.round(forgeLv * 5 * forgeEff + granaryLv * 1.5 * granaryEff) +
      policyAtk +
      techAtkPct,
    magPct:
      baseBuffs.magPct +
      Math.round((b.war_academy ?? 0) * 4 * academyEff + forgeLv * 1.5 * forgeEff + shadowLv * 2 * shadowEff) +
      policyMag +
      techAtkPct,
    defPct:
      baseBuffs.defPct +
      Math.round((b.grand_citadel ?? 0) * 3 * citadelEff + cathedralLv * 2 * cathedralEff + apothecaryLv * apothecaryEff) +
      techDefPct,
    critBonus:
      baseBuffs.critBonus +
      ((b.book_hall ?? 0) > 0 && bookEff >= 0.25 ? Math.max(1, Math.floor(bookEff * 3)) : 0) +
      (windmillLv > 0 && windmillEff >= 0.35 ? 1 : 0) +
      (shadowLv > 0 && shadowEff >= 0.3 ? 1 : 0) +
      techCrit,
    skillDmgPct: baseBuffs.skillDmgPct + Math.round((b.book_hall ?? 0) * 3 * bookEff) + policySkillDmg + techSkillDmg,
    lootBonusPct:
      baseBuffs.lootBonusPct + Math.round((b.war_shrine ?? 0) * 5 * shrineEff + shadowLv * 4 * shadowEff) + techLoot,
    dailyWood: Math.round(
      rawWood *
        techFarmMult *
        (1 +
          (options.threeExcellencies
            ? evaluateThreeExcellencies(options.threeExcellencies, options.roster).civicBonuses.dailyResourcePct / 100
            : 0))
    ),
    dailyIron: Math.round(
      rawIron *
        techFarmMult *
        (1 + techForgeLv * 0.06) *
        (1 +
          (options.threeExcellencies
            ? evaluateThreeExcellencies(options.threeExcellencies, options.roster).civicBonuses.dailyResourcePct / 100
            : 0))
    ),
    dailyStone: Math.round(
      rawStone *
        techFarmMult *
        (1 +
          (options.threeExcellencies
            ? evaluateThreeExcellencies(options.threeExcellencies, options.roster).civicBonuses.dailyResourcePct / 100
            : 0))
    ),
    dailyGold: Math.round(
      rawGold *
        techCommMult *
        (1 + techImperialTaxLv * 0.06) *
        (1 +
          (options.threeExcellencies
            ? evaluateThreeExcellencies(options.threeExcellencies, options.roster).civicBonuses.dailyGoldPct / 100
            : 0))
    ),
    dailyBooks: baseBuffs.dailyBooks + (bookEff >= 0.4 && (b.book_hall ?? 0) >= 2 ? 1 : 0),
    dailyFood: Math.round(
      rawFood *
        techFarmMult *
        techGranaryFoodMult *
        (1 + techIrrigationLv * 0.15) *
        (1 +
          (options.threeExcellencies
            ? evaluateThreeExcellencies(options.threeExcellencies, options.roster).civicBonuses.dailyResourcePct / 100
            : 0))
    ),
    dailyHerbs: Math.round(
      (3 + Math.round(apothecaryLv * 4 * (1 + apothecaryEff * 0.5)) + techHerbsLv * 3) *
        (1 + techIrrigationLv * 0.15)
    ),
    horsePowerPct:
      horsePowerPct +
      Math.round(stableLv * 3 * stableEff) +
      techPosthorseLv * 4 +
      (options.gukgiBenefitLevels?.gb_horse_cavalry_might ?? 0) * 3,
    shopDiscountPct: Math.min(35, shopDiscountPct + techImperialTaxLv * 2),
    armorPiercePct: Number(
      (
        armorPiercePct +
        Number((forgeLv * 1.5 * forgeEff + shadowLv * shadowEff).toFixed(1)) +
        policyPierce +
        techForgeLv * 1.5 +
        techMilPierceLv * 2
      ).toFixed(1)
    ),
    hpRegenPct: Number(
      (
        hpRegenPct +
        Number((granaryLv * 1.2 * granaryEff + apothecaryLv * 0.8 * apothecaryEff).toFixed(1)) +
        techHerbsLv * 0.4
      ).toFixed(1)
    ),
    healBonusPct: healBonusPct + Math.round(cathedralLv * 4 * cathedralEff + apothecaryLv * 3 * apothecaryEff) + techHerbsLv * 4,
    startSpBonus: startSpBonus + Math.round(windmillLv * windmillEff * 1.5 + stableLv * stableEff * 2) + policyStartSp + techStartSp,
    buildCostDiscountPct: Math.min(
      45,
      getCitadelBuildCostDiscountPct(b, options.policyId) +
        (options.threeExcellencies
          ? evaluateThreeExcellencies(options.threeExcellencies, options.roster).civicBonuses.buildingDiscountPct
          : 0)
    ),
    hpPct: hpPct + techHpPct,
    expBonusPct: techAcademyLv * 8,
    activeSynergyCount: activeAdj.length,
    activeSynergyLabels: activeAdj.map((a) => a.name),
  };
}

export function getStrategyDebuffMitigation(
  strategyTechLevels?: Record<string, number>
): StrategyDebuffMitigation {
  const t = strategyTechLevels ?? {};
  const burnLv = t.tech_debuff_burn_ward ?? 0;
  const stunLv = t.tech_debuff_stun_clear ?? 0;
  const confLv = t.tech_debuff_confusion_ward ?? 0;
  const routLv = t.tech_debuff_rout_anchor ?? 0;
  const slowLv = t.tech_debuff_slow_march ?? 0;
  const moraleLv = t.tech_debuff_morale_rally ?? 0;
  const weatherLv = t.tech_debuff_weather_adapt ?? 0;
  const terrainLv = t.tech_debuff_terrain_tread ?? 0;
  const bossLv = t.tech_debuff_boss_seal ?? 0;
  const panaceaLv = t.tech_debuff_panacea ?? 0;
  const composureLv = t.tech_gov_composure ?? 0;

  return {
    burnDmgMult: Math.max(0.25, 1 - burnLv * 0.1),
    scorchedDmgMult: Math.max(0.2, 1 - burnLv * 0.12),
    burnApplyReduction: Math.min(0.65, burnLv * 0.05 + composureLv * 0.03),
    stunEarlyClearChance: Math.min(0.85, stunLv * 0.1),
    confusionResistPct: confLv * 9 + composureLv * 3,
    debuffDurationReduceChance: Math.min(0.75, confLv * 0.12),
    routResistPct: routLv * 8 + composureLv * 3,
    routDmgMult: Math.max(0.25, 1 - routLv * 0.12),
    routDmgReductionBonusPct: routLv * 1.5,
    slowApplyReduction: Math.min(0.75, slowLv * 0.1 + composureLv * 0.03),
    slowPenaltyIgnore: slowLv >= 3,
    moraleApplyReduction: Math.min(0.75, moraleLv * 0.1),
    moralePenaltyReductionRatio: Math.min(0.9, moraleLv * 0.15),
    moraleSpPerTurn: Math.floor(moraleLv / 2),
    weatherPenaltyReductionRatio: Math.min(0.9, weatherLv * 0.18),
    terrainDefBonusPct: terrainLv * 3,
    roughTerrainCostDiscount: terrainLv >= 5 ? 2 : terrainLv >= 3 ? 1 : 0,
    bossMechanicMitigationRatio: Math.min(0.77, bossLv * 0.11),
    turnCleanseChance: Math.min(0.75, panaceaLv * 0.08),
    turnCleanseHealRatio: Math.min(0.12, panaceaLv * 0.01),
    isActive:
      burnLv +
        stunLv +
        confLv +
        routLv +
        slowLv +
        moraleLv +
        weatherLv +
        terrainLv +
        bossLv +
        panaceaLv +
        composureLv >
      0,
  };
}

export function getCitadelTotalLevel(buildings?: Partial<Record<BuildingId, number>>): number {
  const b = normalizeCitadelBuildings(buildings);
  return (Object.keys(DEFAULT_CITADEL_BUILDINGS) as BuildingId[]).reduce(
    (sum, key) => sum + (b[key] ?? 0),
    0
  );
}

export function getUnlockedWorkshopMaterials(
  buildings?: Partial<Record<BuildingId, number>>
): CitadelWorkshopMaterialDef[] {
  const totalLevel = getCitadelTotalLevel(buildings);
  return CITADEL_WORKSHOP_MATERIALS.filter((mat) => totalLevel >= mat.requiredCitadelLevel);
}

export function getDailyWorkshopMaterialYields(
  buildings?: Partial<Record<BuildingId, number>>
): Partial<Record<CitadelWorkshopMaterialId, number>> {
  const b = normalizeCitadelBuildings(buildings);
  const totalLevel = getCitadelTotalLevel(b);
  const out: Partial<Record<CitadelWorkshopMaterialId, number>> = {};
  if (totalLevel >= 8) {
    out.mythic_bow_wood = totalLevel >= 16 || b.granary_mill >= 4 ? 2 : 1;
  }
  if (totalLevel >= 12) {
    out.heavenly_iron_ingot = totalLevel >= 20 || b.iron_mine >= 4 || b.imperial_forge >= 4 ? 2 : 1;
  }
  if (totalLevel >= 16) {
    out.dragon_sinew = totalLevel >= 24 || b.royal_stable >= 3 || b.imperial_forge >= 5 ? 2 : 1;
  }
  if (totalLevel >= 20) {
    out.imperial_jade_core = totalLevel >= 28 || b.grand_citadel >= 4 ? 2 : 1;
  }
  return out;
}

export function getAffairWorkshopMaterialYields(
  buildings: Partial<Record<BuildingId, number>> | undefined,
  affairId: CitadelAffairId
): Partial<Record<CitadelWorkshopMaterialId, number>> {
  const totalLevel = getCitadelTotalLevel(buildings);
  const out: Partial<Record<CitadelWorkshopMaterialId, number>> = {};
  if (affairId === 'HARVEST_SUPPLY') {
    if (totalLevel >= 8) out.mythic_bow_wood = 1;
    if (totalLevel >= 12) out.heavenly_iron_ingot = 1;
  } else if (affairId === 'MILITARY_DRILL') {
    if (totalLevel >= 12) out.heavenly_iron_ingot = 1;
    if (totalLevel >= 16) out.dragon_sinew = 1;
  } else if (affairId === 'TAX_PATROL') {
    if (totalLevel >= 8) out.mythic_bow_wood = 1;
    if (totalLevel >= 20) out.imperial_jade_core = 1;
  }
  return out;
}

export function canCraftWorkshopRecipe(
  save: {
    buildings?: Partial<Record<BuildingId, number>>;
    gold: number;
    wood: number;
    iron: number;
    stone: number;
    refinementStones: number;
    citadelWorkshopMaterials?: Partial<Record<CitadelWorkshopMaterialId, number>>;
  },
  recipeId: string
): {
  ok: boolean;
  reason?: string;
  recipe?: CitadelWorkshopCraftRecipeDef;
  totalLevel: number;
} {
  const totalLevel = getCitadelTotalLevel(save.buildings);
  const recipe = CITADEL_WORKSHOP_RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return { ok: false, reason: '제작 레시피를 찾을 수 없습니다.', totalLevel };
  if (totalLevel < recipe.requiredCitadelLevel) {
    return {
      ok: false,
      reason: `치소 총 레벨 Lv.${recipe.requiredCitadelLevel} 달성 시 해금됩니다. (현재 Lv.${totalLevel})`,
      recipe,
      totalLevel,
    };
  }
  if (save.gold < recipe.goldCost) {
    return { ok: false, reason: `은화 ${recipe.goldCost}이(가) 필요합니다.`, recipe, totalLevel };
  }
  if ((recipe.woodCost ?? 0) > 0 && save.wood < (recipe.woodCost ?? 0)) {
    return { ok: false, reason: `목재 ${recipe.woodCost}이(가) 필요합니다.`, recipe, totalLevel };
  }
  if ((recipe.ironCost ?? 0) > 0 && save.iron < (recipe.ironCost ?? 0)) {
    return { ok: false, reason: `철광 ${recipe.ironCost}이(가) 필요합니다.`, recipe, totalLevel };
  }
  if ((recipe.stoneCost ?? 0) > 0 && save.stone < (recipe.stoneCost ?? 0)) {
    return { ok: false, reason: `석재 ${recipe.stoneCost}이(가) 필요합니다.`, recipe, totalLevel };
  }
  if ((recipe.refinementStonesCost ?? 0) > 0 && save.refinementStones < (recipe.refinementStonesCost ?? 0)) {
    return { ok: false, reason: `수련 제련석 ${recipe.refinementStonesCost}개가 필요합니다.`, recipe, totalLevel };
  }
  const bag = save.citadelWorkshopMaterials ?? {};
  for (const [matId, qty] of Object.entries(recipe.requiredWorkshopMaterials ?? {}) as [
    CitadelWorkshopMaterialId,
    number
  ][]) {
    if ((bag[matId] ?? 0) < qty) {
      const matName = CITADEL_WORKSHOP_MATERIALS.find((m) => m.id === matId)?.name ?? matId;
      return { ok: false, reason: `치소 전용 재료 [${matName}] ${qty}개가 필요합니다.`, recipe, totalLevel };
    }
  }
  return { ok: true, recipe, totalLevel };
}

export function getCitadelCastleRank(buildings?: Partial<Record<BuildingId, number>>): {
  current: CitadelCastleRankDef;
  next: CitadelCastleRankDef | null;
  totalLevel: number;
  progressPct: number;
} {
  const totalLevel = getCitadelTotalLevel(buildings);
  let current = CITADEL_CASTLE_RANKS[0];
  let next: CitadelCastleRankDef | null = null;
  for (let i = 0; i < CITADEL_CASTLE_RANKS.length; i++) {
    if (totalLevel >= CITADEL_CASTLE_RANKS[i].minTotalLevel) {
      current = CITADEL_CASTLE_RANKS[i];
      next = CITADEL_CASTLE_RANKS[i + 1] ?? null;
    }
  }
  const progressPct = next
    ? Math.min(
        100,
        Math.max(
          0,
          Math.round(
            ((totalLevel - current.minTotalLevel) /
              Math.max(1, next.minTotalLevel - current.minTotalLevel)) *
              100
          )
        )
      )
    : 100;
  return { current, next, totalLevel, progressPct };
}

export function getCitadelAffairYields(
  buildings: Partial<Record<BuildingId, number>> | undefined,
  affairId: CitadelAffairId,
  options?: CitadelGovernanceOptions
): {
  goldCost: number;
  gold: number;
  wood: number;
  iron: number;
  stone: number;
  food?: number;
  fame: number;
  masterBooks: number;
  refinementStones: number;
  classManuals: number;
  promotionSeals: number;
  publicOrderDelta?: number;
  popularSupportDelta?: number;
  bonusLabel?: string;
} {
  const b = normalizeCitadelBuildings(buildings);
  const activeAdj = new Set(getActiveCitadelAdjacencies(b).map((a) => a.id));

  let base: {
    goldCost: number;
    gold: number;
    wood: number;
    iron: number;
    stone: number;
    food: number;
    fame: number;
    masterBooks: number;
    refinementStones: number;
    classManuals: number;
    promotionSeals: number;
  };

  if (affairId === 'HARVEST_SUPPLY') {
    base = {
      goldCost: 0,
      gold: 0,
      wood: 24 + b.granary_mill * 12 + b.windmill * 4,
      iron: 20 + b.iron_mine * 10 + b.imperial_forge * 5 + b.windmill * 3,
      stone: 20 + b.stone_quarry * 10 + b.imperial_forge * 5 + b.windmill * 3,
      food: 36 + b.granary_mill * 18 + b.windmill * 6,
      fame: 3,
      masterBooks: 0,
      refinementStones: 0,
      classManuals: 0,
      promotionSeals: 0,
    };
  } else if (affairId === 'TAX_PATROL') {
    base = {
      goldCost: 0,
      gold: 160 + b.grand_citadel * 45 + b.war_shrine * 30 + b.granary_mill * 20 + b.cathedral * 20 + b.merchant_guild * 35,
      wood: 0,
      iron: 0,
      stone: 0,
      food: 0,
      fame: 5,
      masterBooks: 120 + b.book_hall * 35 + b.cathedral * 15,
      refinementStones: 0,
      classManuals: 0,
      promotionSeals: 0,
    };
  } else {
    base = {
      goldCost: 80,
      gold: 0,
      wood: 0,
      iron: 0,
      stone: 0,
      food: 0,
      fame: 2,
      masterBooks: 60 + b.war_academy * 20 + b.royal_stable * 10,
      refinementStones: 2 + Math.floor(b.imperial_forge / 2),
      classManuals: 1 + Math.floor(b.war_academy / 3) + Math.floor(b.granary_mill / 4),
      promotionSeals: (b.war_academy >= 2 ? 1 : 0) + (activeAdj.has('adj_farm_citadel') ? 1 : 0),
    };
  }

  if (!options) return base;

  const roster = options.roster ?? {};
  const assignments = options.assignments ?? {};
  const gov = getCitadelGovernanceMetrics(b, options);
  const council = getCouncilStrategistBonus(
    options.councilStrategistId ? roster[options.councilStrategistId] : undefined
  );
  const season = gov.seasonInfo;
  const eff = (id: BuildingId) =>
    getBuildingOfficerSynergy(id, assignments[id] ? roster[assignments[id]!] : undefined).efficiencyPct / 100;

  const councilMult = 1 + council.affairBonusPct / 100;
  const policySupplyMult = options.policyId === 'AGRARIAN' ? 1.25 : 1;
  const combinedMult = gov.governanceSupplyMult * season.supplyMult * councilMult;

  if (affairId === 'HARVEST_SUPPLY') {
    return {
      ...base,
      wood: Math.round(base.wood * combinedMult * policySupplyMult * (1 + eff('granary_mill') * 0.5) * (1 + season.woodBonusPct / 100)),
      iron: Math.round(base.iron * combinedMult * policySupplyMult * (1 + eff('iron_mine') * 0.5) * (1 + season.ironBonusPct / 100)),
      stone: Math.round(base.stone * combinedMult * policySupplyMult * (1 + eff('stone_quarry') * 0.5) * (1 + season.stoneBonusPct / 100)),
      food: Math.round(base.food * combinedMult * policySupplyMult * (1 + eff('granary_mill') * 0.6)),
      fame: base.fame + (council.heroId ? 1 : 0),
      publicOrderDelta: 2,
      popularSupportDelta: 3,
      bonusLabel: `치안·민심 x${gov.governanceSupplyMult.toFixed(2)} · 계절 · 관원/문명 보정 반영`,
    };
  }
  if (affairId === 'TAX_PATROL') {
    return {
      ...base,
      gold: Math.round(
        base.gold *
          combinedMult *
          (1 + (eff('grand_citadel') + eff('war_shrine') + eff('merchant_guild')) * 0.22) *
          (1 + season.goldBonusPct / 100)
      ),
      masterBooks: Math.round(base.masterBooks * combinedMult * (1 + eff('book_hall') * 0.45)),
      fame: base.fame + (council.heroId ? 2 : 0),
      publicOrderDelta: 5,
      popularSupportDelta: -1,
      bonusLabel: `치안 +5 · 민심 -1 · 세수 보정 +${Math.round((combinedMult - 1) * 100)}%`,
    };
  }
  return {
    ...base,
    masterBooks: Math.round(base.masterBooks * combinedMult * (1 + eff('war_academy') * 0.45)),
    refinementStones: base.refinementStones + (eff('imperial_forge') >= 0.3 ? 1 : 0),
    classManuals: base.classManuals + (eff('war_academy') >= 0.35 ? 1 : 0),
    promotionSeals: base.promotionSeals + (council.affairBonusPct >= 20 ? 1 : 0),
    fame: base.fame + (council.heroId ? 1 : 0),
    publicOrderDelta: 3,
    popularSupportDelta: 1,
    bonusLabel: `치안 +3 · 민심 +1 · 군사/문명·관원 보너스 반영`,
  };
}

export function getItemStatsWithUpgrade(templateId: string, upgradeLevel = 0) {
  const tpl = ITEM_TEMPLATES[templateId];
  if (!tpl) return {};
  const clampedLv = Math.max(0, Math.min(10, Math.round(upgradeLevel || 0)));
  const combatStatMult = clampedLv > 0 ? 1 + clampedLv * 0.06 : 1;
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(tpl.baseStats)) {
    if (typeof v === 'number') {
      const scalesWithUpgrade = k === 'atk' || k === 'mag' || k === 'def' || k === 'hp';
      result[k] = scalesWithUpgrade && clampedLv > 0 ? Math.round(v * combatStatMult) : v;
    }
  }
  return result;
}

export const MAX_MYTHIC_SPECIAL_ENHANCE = 10;

export function isMythicSpecialEnhanceEligible(templateId: string): boolean {
  const tpl = ITEM_TEMPLATES[templateId];
  if (!tpl || tpl.rarity !== 'MYTHIC') return false;
  if (tpl.slot === 'WEAPON') {
    return tpl.equipmentCategory === 'RANGED' || tpl.equipmentCategory === 'INTELLECT';
  }
  return tpl.slot === 'ARMOR' || tpl.slot === 'HELMET' || tpl.slot === 'GAUNTLET';
}

export interface MythicSpecialEnhanceConfig {
  currentLevel: number;
  nextLevel: number;
  maxLevel: number;
  successRatePct: number;
  noDestruction: true;
  goldCost: number;
  stonesCost: number;
  ironCost: number;
  workshopMaterials: Partial<Record<'heavenly_iron_ingot' | 'mythic_bow_wood' | 'dragon_sinew' | 'imperial_jade_core', number>>;
  categoryLabel: string;
}

const MYTHIC_SPECIAL_SUCCESS_RATES = [42, 36, 30, 25, 20, 16, 13, 10, 8, 5];

export function getMythicSpecialEnhanceConfig(
  templateId: string,
  currentLevel = 0
): MythicSpecialEnhanceConfig | null {
  if (!isMythicSpecialEnhanceEligible(templateId)) return null;
  const curLv = Math.max(0, Math.floor(currentLevel || 0));
  if (curLv >= MAX_MYTHIC_SPECIAL_ENHANCE) return null;
  const tpl = ITEM_TEMPLATES[templateId]!;
  const nextLevel = curLv + 1;
  const successRatePct =
    MYTHIC_SPECIAL_SUCCESS_RATES[nextLevel - 1] ?? 5;

  const workshopMaterials: Partial<
    Record<'heavenly_iron_ingot' | 'mythic_bow_wood' | 'dragon_sinew' | 'imperial_jade_core', number>
  > = {};

  let categoryLabel = '신화 방어구';
  if (tpl.slot === 'WEAPON' && tpl.equipmentCategory === 'RANGED') {
    categoryLabel = '신화 원거리 무기';
    workshopMaterials.mythic_bow_wood = 4 + nextLevel * 2;
    workshopMaterials.dragon_sinew = 4 + nextLevel * 2;
    if (nextLevel >= 6) {
      workshopMaterials.imperial_jade_core = nextLevel - 4;
    }
  } else if (tpl.slot === 'WEAPON' && tpl.equipmentCategory === 'INTELLECT') {
    categoryLabel = '신화 지력 무기';
    workshopMaterials.imperial_jade_core = 4 + nextLevel * 2;
    workshopMaterials.dragon_sinew = 3 + nextLevel * 2;
    if (nextLevel >= 6) {
      workshopMaterials.heavenly_iron_ingot = nextLevel - 4;
    }
  } else {
    categoryLabel =
      tpl.slot === 'ARMOR'
        ? '신화 갑옷'
        : tpl.slot === 'HELMET'
        ? '신화 투구'
        : '신화 장갑';
    workshopMaterials.heavenly_iron_ingot = 4 + nextLevel * 2;
    workshopMaterials.dragon_sinew = 3 + nextLevel * 2;
    if (nextLevel >= 6) {
      workshopMaterials.imperial_jade_core = nextLevel - 4;
    }
  }

  return {
    currentLevel: curLv,
    nextLevel,
    maxLevel: MAX_MYTHIC_SPECIAL_ENHANCE,
    successRatePct,
    noDestruction: true,
    goldCost: 2200 + nextLevel * 1200,
    stonesCost: 18 + nextLevel * 10,
    ironCost: 160 + nextLevel * 75,
    workshopMaterials,
    categoryLabel,
  };
}

export interface MythicSpecialEnhanceBonuses {
  atk: number;
  mag: number;
  def: number;
  hp: number;
  str: number;
  int: number;
  ldr: number;
  agi: number;
  crit: number;
  critDmgPct: number;
  magDef: number;
  defPiercePct: number;
  dmgReductionPct: number;
  stunResistPct: number;
}

export function getMythicSpecialEnhanceBonuses(
  templateId: string,
  mythicEnhanceLevel = 0
): MythicSpecialEnhanceBonuses {
  const zero: MythicSpecialEnhanceBonuses = {
    atk: 0,
    mag: 0,
    def: 0,
    hp: 0,
    str: 0,
    int: 0,
    ldr: 0,
    agi: 0,
    crit: 0,
    critDmgPct: 0,
    magDef: 0,
    defPiercePct: 0,
    dmgReductionPct: 0,
    stunResistPct: 0,
  };
  if (!isMythicSpecialEnhanceEligible(templateId)) return zero;
  const lv = Math.max(0, Math.min(MAX_MYTHIC_SPECIAL_ENHANCE, Math.floor(mythicEnhanceLevel || 0)));
  if (lv <= 0) return zero;
  const tpl = ITEM_TEMPLATES[templateId]!;

  if (tpl.slot === 'WEAPON' && tpl.equipmentCategory === 'RANGED') {
    return {
      ...zero,
      atk: lv * 18,
      agi: lv * 2,
      crit: Number((lv * 1.5).toFixed(1)),
      critDmgPct: lv * 5,
      defPiercePct: lv * 2,
    };
  }
  if (tpl.slot === 'WEAPON' && tpl.equipmentCategory === 'INTELLECT') {
    return {
      ...zero,
      mag: lv * 18,
      int: lv * 2,
      crit: Number((lv * 1.2).toFixed(1)),
      critDmgPct: lv * 4,
      defPiercePct: lv * 2,
      magDef: lv * 6,
    };
  }
  if (tpl.slot === 'ARMOR') {
    return {
      ...zero,
      hp: lv * 95,
      def: lv * 14,
      ldr: lv * 2,
      magDef: lv * 12,
      dmgReductionPct: Number((lv * 1.2).toFixed(1)),
      stunResistPct: lv * 2,
    };
  }
  if (tpl.slot === 'HELMET') {
    return {
      ...zero,
      hp: lv * 75,
      def: lv * 10,
      ldr: lv * 1,
      int: lv * 1,
      magDef: lv * 14,
      critDmgPct: Number((lv * 2.5).toFixed(1)),
      dmgReductionPct: Number((lv * 0.8).toFixed(1)),
      stunResistPct: lv * 3,
    };
  }
  // GAUNTLET
  return {
    ...zero,
    atk: lv * 13,
    def: lv * 8,
    str: lv * 2,
    crit: Number((lv * 1.5).toFixed(1)),
    critDmgPct: lv * 4,
    defPiercePct: Number((lv * 1.5).toFixed(1)),
    magDef: lv * 6,
  };
}

export function getHeroActiveTroopClass(hero: HeroInstance, inventory: InventoryItem[]): TroopClassId {
  const troopInstId = hero.equippedItems?.TROOP;
  if (troopInstId) {
    const item = inventory.find((i) => i.instanceId === troopInstId);
    const tpl = item ? ITEM_TEMPLATES[item.templateId] : undefined;
    if (tpl?.grantsTroopClass && TROOP_CLASSES[tpl.grantsTroopClass]) {
      return tpl.grantsTroopClass;
    }
  }
  if (TROOP_CLASSES[hero.troopClass]) return hero.troopClass;
  const fallback = HERO_TEMPLATES[hero.id]?.defaultClass ?? 'spearman';
  return TROOP_CLASSES[fallback] ? fallback : 'spearman';
}

/**
 * 치명타 확률 & 40% 기본 상한 (특정 조건 달성 시 명칭 부여 예외 적용)
 */
export function resolveHeroCritProfile(params: {
  heroId: string;
  troopClass: TroopClassId;
  promotionTier: HeroPromotionTier;
  traits: string[];
  rawCritRate: number;
  formationId?: FormationId;
  hpRatio?: number;
}): {
  critRate: number;
  rawCritRate: number;
  critCap: number;
  critRuleName: string;
} {
  const {
    heroId,
    troopClass,
    promotionTier,
    traits,
    rawCritRate,
    formationId,
    hpRatio,
  } = params;
  const cls = TROOP_CLASSES[troopClass];

  // 1. 여포 + 2티어 돌격 병종 + 언월진 사용 시: 치명타 발생 확률 80% 고정!
  if (heroId === 'lubu' && cls?.tier === 2 && formationId === 'CRESCENT') {
    return {
      critRate: 80,
      rawCritRate,
      critCap: 80,
      critRuleName: '천하무쌍 · 월아천충 (80% 고정)',
    };
  }

  let critCap = BASE_CRIT_CAP; // 40% 기본 상한
  let critRuleName = '기본 치명타 상한 (40%)';
  let effectiveRaw = rawCritRate;

  // 2. 언월진 + S★(tier>=4) 이상 또는 정예 2티어 병종 -> 「파죽지세 · 월영쇄」 상한 55%
  if (formationId === 'CRESCENT' && (promotionTier >= 4 || cls?.tier === 2)) {
    critCap = 55;
    critRuleName = '파죽지세 · 월영쇄 (상한 55%)';
  }

  // 3. 불굴의 투지(HP 50% 이하) -> 「사생결단 · 배수진」 상한 60%
  if (traits.includes('fighting_spirit') && hpRatio !== undefined && hpRatio <= 0.5) {
    effectiveRaw += 25;
    if (critCap < 60) {
      critCap = 60;
      critRuleName = '사생결단 · 배수진 (상한 60%)';
    }
  }

  // 4. 정예 2티어(중기병·노병·극병·도보병) -> 상한 50%
  if (cls?.tier === 2 && critCap < 50) {
    critCap = 50;
    critRuleName = `${cls.name} 정예 예기 (상한 50%)`;
  }

  return {
    critRate: Math.min(critCap, Math.max(0, Math.round(effectiveRaw))),
    rawCritRate: Math.round(effectiveRaw),
    critCap,
    critRuleName,
  };
}

export { MAX_REGIMENT_LEVEL };

const REGIMENT_STAT_KEYS: (keyof SpecialRegimentScalingStats)[] = [
  'atkPct',
  'magPct',
  'defPct',
  'hpPct',
  'critBonus',
  'evadeBonus',
  'defPiercePct',
  'counterDmgPct',
  'dmgTakenReductionPct',
  'antiCavPct',
  'siegeDmgPct',
  'fireDmgPct',
  'spPerTurn',
  'startSp',
  'moveBonus',
  'coreLdr',
  'coreStr',
  'coreInt',
  'coreAgi',
];

export function getSpecialRegimentDef(regimentId?: string): SpecialRegimentDef | undefined {
  if (!regimentId) return undefined;
  return SPECIAL_REGIMENT_MAP[regimentId];
}

export function getSpecialRegimentState(
  regimentId: string,
  specialRegiments?: Record<string, SpecialRegimentState>
): SpecialRegimentState {
  const def = SPECIAL_REGIMENT_MAP[regimentId];
  const saved = specialRegiments?.[regimentId];
  const defaultUnlocked = def?.defaultUnlocked ?? false;
  const defaultLevel = def?.defaultLevel ?? 1;
  if (!saved) {
    return {
      unlocked: defaultUnlocked,
      level: defaultLevel,
      progress: 0,
      assignedHeroId: undefined,
    };
  }
  return {
    unlocked: defaultUnlocked ? true : (saved.unlocked ?? false),
    level: Math.max(1, Math.min(MAX_REGIMENT_LEVEL, Math.round(saved.level || defaultLevel))),
    progress: Math.max(0, Math.min(100, Math.round(saved.progress || 0))),
    assignedHeroId: saved.assignedHeroId,
  };
}

export function canUnlockSpecialRegiment(
  regimentId: string,
  specialRegiments?: Record<string, SpecialRegimentState>
): {
  ok: boolean;
  reason?: string;
  requiredRegimentId?: string;
  requiredName?: string;
  requiredLevel?: number;
  currentLevel?: number;
  requiredUnlocked?: boolean;
} {
  const def = SPECIAL_REGIMENT_MAP[regimentId];
  if (!def) {
    return { ok: false, reason: '존재하지 않는 특수 병종입니다.' };
  }
  const curState = getSpecialRegimentState(regimentId, specialRegiments);
  if (curState.unlocked) {
    return { ok: false, reason: `${def.name} 편제는 이미 해금되어 있습니다.` };
  }
  if (def.requiredRegimentId) {
    const reqDef = SPECIAL_REGIMENT_MAP[def.requiredRegimentId];
    const reqLv = def.requiredRegimentLevel ?? MAX_REGIMENT_LEVEL;
    const reqState = getSpecialRegimentState(def.requiredRegimentId, specialRegiments);
    if (!reqState.unlocked || reqState.level < reqLv) {
      const reqName = reqDef?.name ?? def.requiredRegimentId;
      return {
        ok: false,
        requiredRegimentId: def.requiredRegimentId,
        requiredName: reqName,
        requiredLevel: reqLv,
        currentLevel: reqState.unlocked ? reqState.level : 0,
        requiredUnlocked: reqState.unlocked,
        reason: `${reqName} Lv.${reqLv}(만렙) 달성 후 ${def.name} 해금이 열립니다. (현재: ${
          reqState.unlocked ? `Lv.${reqState.level}` : '미해금'
        })`,
      };
    }
  }
  return { ok: true };
}

export function isSpecialRegimentHeirloomHero(regimentId?: string, heroId?: string): boolean {
  if (!regimentId || !heroId) return false;
  const def = SPECIAL_REGIMENT_MAP[regimentId];
  if (!def) return false;
  // 전승 장수 단일 지정 원칙: 병종당 단 1명의 전승 장수만 주장(전승) 효과를 획득합니다.
  return def.heirloomHeroIds.length > 0 && def.heirloomHeroIds[0] === heroId;
}

export function getHeroSpecialRegimentSkillIds(regimentId?: string, heroId?: string): string[] {
  if (!regimentId) return [];
  const def = SPECIAL_REGIMENT_MAP[regimentId];
  if (!def) return [];
  const skillIds = def.grantedSkillIds ?? [];
  if (!heroId) return skillIds;
  const restrictions = def.grantedSkillHeroRestrictions;
  if (!restrictions) return skillIds;
  return skillIds.filter((sid) => {
    const allowed = restrictions[sid];
    return !allowed || allowed.includes(heroId);
  });
}

export function getWangYuanjiCheonroeAoeDamage(
  unit: Pick<
    BattleUnit,
    'heroId' | 'specialRegimentId' | 'specialRegimentHeirloomActive' | 'specialRegimentLevel' | 'stats'
  >
): number {
  if (
    unit.heroId !== 'wangyuanji' ||
    unit.specialRegimentId !== 'wudang_flying' ||
    !unit.specialRegimentHeirloomActive
  ) {
    return 0;
  }
  const ratio = (unit.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL ? 0.65 : 0.45;
  return Math.max(12, Math.round(unit.stats.mag * ratio));
}

export function getHaebeonTansuBeopDamage(
  unit: Pick<
    BattleUnit,
    'heroId' | 'specialRegimentId' | 'specialRegimentHeirloomActive' | 'specialRegimentLevel' | 'stats'
  >,
  weather: WeatherType
): number {
  if (
    unit.heroId !== 'zhouyu' ||
    unit.specialRegimentId !== 'haebeon' ||
    !unit.specialRegimentHeirloomActive ||
    (unit.specialRegimentLevel ?? 1) < MAX_REGIMENT_LEVEL
  ) {
    return 0;
  }
  const weatherMult = weather === 'RAIN' ? 1.25 : 1.0;
  return Math.max(18, Math.round(unit.stats.mag * 0.58 * weatherMult));
}

export function getHeroWeaponSkillIds(weaponTemplateId?: string): string[] {
  if (!weaponTemplateId) return [];
  return ITEM_TEMPLATES[weaponTemplateId]?.grantedSkillIds ?? [];
}

export function getHeroArmorSkillIds(armorTemplateId?: string): string[] {
  if (!armorTemplateId) return [];
  return ITEM_TEMPLATES[armorTemplateId]?.grantedSkillIds ?? [];
}

export function getHeroTreasureSkillIds(templateId?: string): string[] {
  if (!templateId) return [];
  return ITEM_TEMPLATES[templateId]?.grantedSkillIds ?? [];
}

export function getUnitAllTreasureSkillIds(
  unit: Pick<
    BattleUnit,
    | 'equippedWeaponTemplateId'
    | 'equippedArmorTemplateId'
    | 'equippedHelmetTemplateId'
    | 'equippedGauntletTemplateId'
    | 'equippedBookTemplateId'
    | 'equippedShipTemplateId'
    | 'equippedHorseTemplateId'
    | 'equippedRingTemplateId'
    | 'equippedFlagTemplateId'
    | 'equippedTemplateIds'
  >
): string[] {
  const tplIds = [
    unit.equippedWeaponTemplateId,
    unit.equippedArmorTemplateId,
    unit.equippedHelmetTemplateId,
    unit.equippedGauntletTemplateId,
    unit.equippedBookTemplateId,
    unit.equippedShipTemplateId,
    unit.equippedHorseTemplateId,
    unit.equippedRingTemplateId,
    unit.equippedFlagTemplateId,
    ...(unit.equippedTemplateIds ?? []),
  ].filter((id): id is string => Boolean(id));
  const out: string[] = [];
  for (const tid of tplIds) {
    for (const skId of ITEM_TEMPLATES[tid]?.grantedSkillIds ?? []) {
      if (!out.includes(skId)) out.push(skId);
    }
  }
  return out;
}

export function getHeroEquippedTreasure(
  hero: HeroInstance,
  inventory: InventoryItem[],
  slot: ItemSlot
): ItemTemplate | undefined {
  const instId = hero.equippedItems?.[slot];
  if (!instId) return undefined;
  const item = inventory.find((i) => i.instanceId === instId);
  if (!item) return undefined;
  const tpl = ITEM_TEMPLATES[item.templateId];
  return tpl?.slot === slot ? tpl : undefined;
}

export function getHeroEquippedWeapon(
  hero: HeroInstance,
  inventory: InventoryItem[]
): ItemTemplate | undefined {
  return getHeroEquippedTreasure(hero, inventory, 'WEAPON');
}

export function getHeroEquippedArmor(
  hero: HeroInstance,
  inventory: InventoryItem[]
): ItemTemplate | undefined {
  return getHeroEquippedTreasure(hero, inventory, 'ARMOR');
}

export function unitHasTreasure(
  unit: Pick<
    BattleUnit,
    | 'equippedTroopTemplateId'
    | 'equippedWeaponTemplateId'
    | 'equippedArmorTemplateId'
    | 'equippedHelmetTemplateId'
    | 'equippedGauntletTemplateId'
    | 'equippedBookTemplateId'
    | 'equippedShipTemplateId'
    | 'equippedHorseTemplateId'
    | 'equippedRingTemplateId'
    | 'equippedFlagTemplateId'
    | 'equippedTemplateIds'
  >,
  templateId: string
): boolean {
  if (
    unit.equippedTroopTemplateId === templateId ||
    unit.equippedWeaponTemplateId === templateId ||
    unit.equippedArmorTemplateId === templateId ||
    unit.equippedHelmetTemplateId === templateId ||
    unit.equippedGauntletTemplateId === templateId ||
    unit.equippedBookTemplateId === templateId ||
    unit.equippedShipTemplateId === templateId ||
    unit.equippedHorseTemplateId === templateId ||
    unit.equippedRingTemplateId === templateId ||
    unit.equippedFlagTemplateId === templateId
  ) {
    return true;
  }
  return Boolean(unit.equippedTemplateIds?.includes(templateId));
}

export function unitHasWeapon(
  unit: Pick<BattleUnit, 'equippedWeaponTemplateId' | 'equippedTemplateIds'>,
  templateId: string
): boolean {
  if (unit.equippedWeaponTemplateId === templateId) return true;
  return Boolean(unit.equippedTemplateIds?.includes(templateId));
}

export function unitHasArmor(
  unit: Pick<BattleUnit, 'equippedArmorTemplateId' | 'equippedTemplateIds'>,
  templateId: string
): boolean {
  if (unit.equippedArmorTemplateId === templateId) return true;
  return Boolean(unit.equippedTemplateIds?.includes(templateId));
}

export function getWeaponHealBonusMult(
  unit: Pick<
    BattleUnit,
    | 'equippedWeaponTemplateId'
    | 'equippedBookTemplateId'
    | 'equippedRingTemplateId'
    | 'equippedTemplateIds'
  >
): number {
  let mult = 1.0;
  if (unitHasWeapon(unit, 'wpn_taigong_tome')) mult += 0.16;
  if (unitHasWeapon(unit, 'wpn_seven_star_staff')) mult += 0.2;
  if (unitHasWeapon(unit, 'wpn_mythic_kunlun_fan')) mult += 0.22;
  if (unitHasTreasure(unit, 'bk_taiping_yao')) mult += 0.15;
  if (unitHasTreasure(unit, 'bk_qingnang_med')) mult += 0.18;
  if (unitHasTreasure(unit, 'bk_mythic_hetu_luoshu')) mult += 0.2;
  if (unitHasTreasure(unit, 'rng_qilin_signet')) mult += 0.14;
  if (unitHasTreasure(unit, 'rng_mythic_taiji')) mult += 0.16;
  return Number(mult.toFixed(4));
}

/**
 * 연주원사궁 · 선등신궁 [연주 / 신궁 만연주] 화살 수: 무력 대비 3~6발 + 국의 성장(+1) + 선등신궁×연주 시너지(+2)
 */
export function getYeonjuArrowCount(
  str = 18,
  options?: {
    unit?: Pick<
      BattleUnit,
      | 'heroId'
      | 'level'
      | 'promotionTier'
      | 'equippedWeaponTemplateId'
      | 'equippedSkillIds'
      | 'equippedTemplateIds'
      | 'horseTier'
    >;
  }
): number {
  const s = Math.max(0, Math.round(str));
  let hits = 3;
  if (s >= 25) hits += 1;
  if (s >= 45) hits += 1;
  if (s >= 70) hits += 1;
  hits = Math.min(6, Math.max(3, hits));

  const unit = options?.unit;
  if (!unit) return hits;

  let bonusHits = 0;
  const hasYeonju = Boolean(unit.equippedSkillIds?.includes('wpn_yeonju'));
  const hasSeondeungBow =
    unit.equippedWeaponTemplateId === 'wpn_seondeung_sinno' ||
    Boolean(unit.equippedTemplateIds?.includes('wpn_seondeung_sinno'));
  if (hasSeondeungBow && hasYeonju) {
    bonusHits += 2;
  }
  if (unit.heroId === 'juyi' && ((unit.level ?? 1) >= 8 || (unit.promotionTier ?? 0) >= 3)) {
    bonusHits += 1;
  }
  if (unit.heroId === 'juyi' && unit.horseTier === 'CHEONMA') {
    bonusHits += 1;
  }
  return Math.min(10, hits + bonusHits);
}

/**
 * 여포 병주랑기 조건부 완전 각성 판정 (여포 전승 배속 + 2차 정예 병종 + 언월진)
 */
export function isLubuBingzhouFullConditionActive(
  unit: Pick<BattleUnit, 'team' | 'heroId' | 'specialRegimentId' | 'troopClass' | 'formationId'>,
  formationId?: FormationId
): boolean {
  if (unit.team !== 'ALLY') return false;
  if (unit.heroId !== 'lubu') return false;
  if (unit.specialRegimentId !== 'bingzhou_wolf') return false;
  if (TROOP_CLASSES[unit.troopClass]?.tier !== 2) return false;
  return (unit.formationId ?? formationId) === 'CRESCENT';
}

export function getBingzhouCritMultiplier(
  unit: Pick<
    BattleUnit,
    | 'team'
    | 'heroId'
    | 'specialRegimentId'
    | 'specialRegimentHeirloomActive'
    | 'specialRegimentLevel'
    | 'troopClass'
    | 'formationId'
    | 'equippedWeaponTemplateId'
    | 'equippedGauntletTemplateId'
    | 'equippedHorseTemplateId'
    | 'equippedSkillIds'
    | 'equippedTemplateIds'
  > & { stats?: Partial<Pick<DerivedStats, 'critDmgPct'>> },
  formationId?: FormationId,
  defender?: Pick<BattleUnit, 'equippedHelmetTemplateId' | 'equippedTemplateIds'>
): number {
  let mult = 1.55;
  if (unit.specialRegimentId === 'bingzhou_wolf') {
    const lv = unit.specialRegimentLevel ?? 1;
    if (isLubuBingzhouFullConditionActive(unit, formationId)) {
      mult = lv >= MAX_REGIMENT_LEVEL ? 2.2 : 2.05;
    } else if (unit.specialRegimentHeirloomActive) {
      mult = 1.8;
    } else {
      mult = 1.65;
    }
  }
  if (unitHasWeapon(unit, 'wpn_fangtian_halberd')) {
    mult += 0.2;
  }
  if (unitHasWeapon(unit, 'wpn_mythic_xuanyuan')) {
    mult += 0.22;
  }
  if (unitHasWeapon(unit, 'wpn_mythic_pancheon_blade')) {
    mult += 0.24;
  }
  if (unitHasWeapon(unit, 'wpn_mythic_houyi_bow')) {
    mult += 0.26;
  }
  if (unitHasWeapon(unit, 'wpn_gongsun_baekma_spear')) {
    mult += 0.24;
  }
  if (unitHasWeapon(unit, 'wpn_suyeonhwa_biryeon_spear')) {
    mult += 0.24;
  }
  if (
    unitHasWeapon(unit, 'wpn_seondeung_sinno') &&
    Boolean(unit.equippedSkillIds?.includes('wpn_yeonju'))
  ) {
    mult += 0.25;
  }
  if (unitHasTreasure(unit, 'gnt_mythic_qilin_gauntlet')) {
    mult += 0.22;
  } else if (unitHasTreasure(unit, 'gnt_bawang_gauntlet')) {
    mult += 0.2;
  }
  if (unitHasTreasure(unit, 'hrs_mythic_celestial_dragon')) {
    mult += 0.18;
  } else if (unitHasTreasure(unit, 'hrs_mythic_chitu_sovereign')) {
    mult += 0.22;
  } else if (unitHasTreasure(unit, 'hrs_feidian_yellow')) {
    mult += 0.18;
  }
  const extraCritDmgPct = Math.max(0, (unit.stats?.critDmgPct ?? 155) - 155);
  if (extraCritDmgPct > 0) {
    mult += extraCritDmgPct / 100;
  }
  if (defender) {
    if (unitHasTreasure(defender, 'hlm_mythic_dragon_crown')) {
      mult = 1 + (mult - 1) * 0.7;
    } else if (unitHasTreasure(defender, 'hlm_fengchi_crown')) {
      mult = 1 + (mult - 1) * 0.75;
    } else if (unitHasTreasure(defender, 'hlm_tigerskull_helm')) {
      mult = 1 + (mult - 1) * 0.8;
    }
    if (unitHasArmor(defender, 'arm_mythic_baihu_plate')) {
      mult = 1 + (mult - 1) * 0.72;
    }
  }
  return Number(mult.toFixed(2));
}

export function getBingzhouCritSplashProfile(
  unit: Pick<
    BattleUnit,
    | 'team'
    | 'heroId'
    | 'specialRegimentId'
    | 'specialRegimentLevel'
    | 'troopClass'
    | 'formationId'
    | 'equippedSkillIds'
    | 'signatureSkillId'
    | 'legendAwakened'
    | 'equippedTroopTemplateId'
    | 'equippedTemplateIds'
  >,
  formationId?: FormationId
): {
  enabled: boolean;
  radius: number;
  ratio: number;
  triggersExtraActionOnKill: boolean;
} {
  const hasPass =
    unit.specialRegimentId === 'bingzhou_wolf' || unitHasSkill(unit, 'reg_pashwae_chi');
  if (!hasPass) {
    return { enabled: false, radius: 0, ratio: 0, triggersExtraActionOnKill: false };
  }
  const lv = unit.specialRegimentLevel ?? 1;
  if (isLubuBingzhouFullConditionActive(unit, formationId)) {
    return {
      enabled: true,
      radius: 2,
      ratio: lv >= MAX_REGIMENT_LEVEL ? 0.75 : 0.55,
      triggersExtraActionOnKill: true,
    };
  }
  return {
    enabled: true,
    radius: 1,
    ratio: lv >= MAX_REGIMENT_LEVEL ? 0.45 : 0.35,
    triggersExtraActionOnKill: false,
  };
}

/**
 * 병주랑기 비례 피해 보정:
 * - 기본 전승: 주위 2칸 인근 아군 1부대당 +6%(최대 +24%) + 주위 2칸 인근 적군 1부대당 +7%(최대 +28%)
 * - 여포 조건부 만렙(여포 + 병주랑기 Lv.10 + 2차 병종 + 언월진): 인근 아군·거리 비례 제약이 모두 사라지고
 *   전장 내 생존 적군 1부대당 피해 +15%가 순수 비례 증가
 */
export function getBingzhouProportionalDamageProfile(
  attacker: Pick<
    BattleUnit,
    | 'team'
    | 'uid'
    | 'heroId'
    | 'x'
    | 'y'
    | 'specialRegimentId'
    | 'specialRegimentHeirloomActive'
    | 'specialRegimentLevel'
    | 'troopClass'
    | 'formationId'
  >,
  allUnits: BattleUnit[],
  formationId?: FormationId
): {
  active: boolean;
  isLubuMaxBypass: boolean;
  nearbyAllyCount: number;
  nearbyEnemyCount: number;
  totalAliveEnemyCount: number;
  allyBonusPct: number;
  enemyBonusPct: number;
  totalBonusPct: number;
} {
  if (attacker.specialRegimentId !== 'bingzhou_wolf' || !attacker.specialRegimentHeirloomActive) {
    return {
      active: false,
      isLubuMaxBypass: false,
      nearbyAllyCount: 0,
      nearbyEnemyCount: 0,
      totalAliveEnemyCount: 0,
      allyBonusPct: 0,
      enemyBonusPct: 0,
      totalBonusPct: 0,
    };
  }

  const totalAliveEnemyCount = allUnits.filter(
    (u) => u.team !== attacker.team && u.hp > 0
  ).length;
  const isLubuMaxBypass =
    isLubuBingzhouFullConditionActive(attacker, formationId) &&
    (attacker.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL;

  if (isLubuMaxBypass) {
    const enemyBonusPct = Math.min(5, totalAliveEnemyCount) * 15;
    return {
      active: true,
      isLubuMaxBypass: true,
      nearbyAllyCount: 0,
      nearbyEnemyCount: 0,
      totalAliveEnemyCount,
      allyBonusPct: 0,
      enemyBonusPct,
      totalBonusPct: enemyBonusPct,
    };
  }

  const nearbyAllyCount = allUnits.filter(
    (u) =>
      u.team === attacker.team &&
      u.uid !== attacker.uid &&
      u.hp > 0 &&
      manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 2
  ).length;
  const nearbyEnemyCount = allUnits.filter(
    (u) =>
      u.team !== attacker.team &&
      u.hp > 0 &&
      manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 2
  ).length;
  const allyBonusPct = Math.min(24, nearbyAllyCount * 6);
  const enemyBonusPct = Math.min(28, nearbyEnemyCount * 7);
  return {
    active: true,
    isLubuMaxBypass: false,
    nearbyAllyCount,
    nearbyEnemyCount,
    totalAliveEnemyCount,
    allyBonusPct,
    enemyBonusPct,
    totalBonusPct: allyBonusPct + enemyBonusPct,
  };
}

/**
 * 난사 화살 발사 횟수: 기본 3발 + 무력 15당 +1발 (최대 8발)
 */
export function getNansaArrowCount(str = 18): number {
  return Math.min(8, 3 + Math.floor(Math.max(0, str) / 15));
}

/**
 * 백마의종 반사/반격 실패 확률 (돌격·기사 계열 스킬 보유 시 기본 30%, 만렙 Lv.10 시 +70% = 100%)
 */
export function getBaekmaCounterBlockChance(
  unit: Pick<
    BattleUnit,
    | 'heroId'
    | 'specialRegimentId'
    | 'specialRegimentLevel'
    | 'equippedSkillIds'
    | 'signatureSkillId'
    | 'legendAwakened'
    | 'equippedTroopTemplateId'
    | 'equippedTemplateIds'
  >
): number {
  if (unit.specialRegimentId !== 'baekma') return 0;
  const hasCavalryChargeSkill =
    unitHasSkill(unit, 'tac_cavalry_charge') ||
    unitHasSkill(unit, 'reg_cheonchak') ||
    unitHasSkill(unit, 'tac_rout_charge') ||
    unitHasSkill(unit, 'sig_white_horse_raid');
  if (!hasCavalryChargeSkill) return 0;
  const lv = unit.specialRegimentLevel ?? 1;
  return lv >= MAX_REGIMENT_LEVEL ? 1.0 : 0.3;
}

/**
 * 백마의종 공손찬 주장 시 천착/돌격 반사 피해 감소율 (통솔력 LDR 비례, 최대 70%)
 */
export function getBaekmaReflectDmgReduction(
  unit: Pick<BattleUnit, 'specialRegimentId' | 'specialRegimentHeirloomActive' | 'ldr'>
): number {
  if (unit.specialRegimentId !== 'baekma' || !unit.specialRegimentHeirloomActive) return 0;
  return Math.min(0.7, Math.max(0, (unit.ldr ?? 15) * 0.015));
}

export function getSpecialRegimentBonusesForLevel(
  regimentId: string,
  level: number,
  isHeirloom = false
): {
  level: number;
  baseAndGrowth: SpecialRegimentScalingStats;
  milestoneTotals: SpecialRegimentScalingStats;
  heirloomTotals: SpecialRegimentScalingStats;
  totals: SpecialRegimentScalingStats;
  unlockedMilestones: SpecialRegimentMilestone[];
  nextMilestone: SpecialRegimentMilestone | null;
} {
  const def = SPECIAL_REGIMENT_MAP[regimentId];
  const clampedLv = Math.max(1, Math.min(MAX_REGIMENT_LEVEL, Math.round(level || 1)));
  if (!def) {
    return {
      level: clampedLv,
      baseAndGrowth: {},
      milestoneTotals: {},
      heirloomTotals: {},
      totals: {},
      unlockedMilestones: [],
      nextMilestone: null,
    };
  }

  const baseAndGrowth: SpecialRegimentScalingStats = {};
  const milestoneTotals: SpecialRegimentScalingStats = {};
  const heirloomTotals: SpecialRegimentScalingStats = {};
  const totals: SpecialRegimentScalingStats = {};

  const unlockedMilestones = def.trainingMilestones.filter((m) => clampedLv >= m.level);
  const nextMilestone = def.trainingMilestones.find((m) => m.level > clampedLv) ?? null;

  for (const key of REGIMENT_STAT_KEYS) {
    const rawBase = (def.baseStatsLv1[key] ?? 0) + (clampedLv - 1) * (def.perLevelGain[key] ?? 0);
    const roundedBase = Math.round(rawBase);
    if (roundedBase !== 0) baseAndGrowth[key] = roundedBase;

    let mSum = 0;
    for (const ms of unlockedMilestones) {
      mSum += ms.bonuses[key] ?? 0;
    }
    const roundedMs = Math.round(mSum);
    if (roundedMs !== 0) milestoneTotals[key] = roundedMs;

    const hVal = isHeirloom ? def.heirloomStatBonuses?.[key] ?? 0 : 0;
    const roundedHeir = Math.round(hVal);
    if (roundedHeir !== 0) heirloomTotals[key] = roundedHeir;

    const combined = Math.round(rawBase + mSum + hVal);
    if (combined !== 0) totals[key] = combined;
  }

  return {
    level: clampedLv,
    baseAndGrowth,
    milestoneTotals,
    heirloomTotals,
    totals,
    unlockedMilestones,
    nextMilestone,
  };
}

export function normalizeSpecialRegiments(
  specialRegiments?: Record<string, SpecialRegimentState>,
  validHeroIds?: Set<string>
): Record<string, SpecialRegimentState> {
  const out: Record<string, SpecialRegimentState> = {};
  const seenHeroIds = new Set<string>();

  for (const reg of ALL_SPECIAL_REGIMENTS) {
    const st = getSpecialRegimentState(reg.id, specialRegiments);
    let assigned = st.assignedHeroId;
    if (!st.unlocked || !assigned) {
      assigned = undefined;
    } else if (validHeroIds && !validHeroIds.has(assigned)) {
      assigned = undefined;
    } else if (seenHeroIds.has(assigned)) {
      // 이중 적용 방지: 동일 장수가 2개 이상 병종에 배속되어 있으면 첫 번째만 유지
      assigned = undefined;
    } else {
      seenHeroIds.add(assigned);
    }
    out[reg.id] = {
      unlocked: st.unlocked,
      level: st.level,
      progress: st.progress,
      ...(assigned ? { assignedHeroId: assigned } : {}),
    };
  }
  return out;
}

export function getHeroAssignedSpecialRegiment(
  heroId: string,
  specialRegiments?: Record<string, SpecialRegimentState>
): {
  def: SpecialRegimentDef;
  state: SpecialRegimentState;
  bonuses: ReturnType<typeof getSpecialRegimentBonusesForLevel>;
  isHeirloom: boolean;
} | null {
  if (!heroId || !specialRegiments) return null;
  for (const reg of ALL_SPECIAL_REGIMENTS) {
    const st = getSpecialRegimentState(reg.id, specialRegiments);
    if (st.unlocked && st.assignedHeroId === heroId) {
      // 전승 장수 단일 지정 원칙: 병종당 지정된 단 1명의 전승 장수만 주장(전승) 효과 획득
      const isHeirloom = reg.heirloomHeroIds.length > 0 && reg.heirloomHeroIds[0] === heroId;
      return {
        def: reg,
        state: st,
        bonuses: getSpecialRegimentBonusesForLevel(reg.id, st.level, isHeirloom),
        isHeirloom,
      };
    }
  }
  return null;
}

export const GUOJIA_REJUVENATION_REGIMENT_ID = 'wei_cheongi_corps';

export interface GuojiaRejuvenationStatus {
  active: boolean;
  hasRegiment: boolean;
  hasEquippedRelic: boolean;
  ownsRelicInInventory: boolean;
}

export function evaluateGuojiaRegimentRejuvenation(
  heroOrId: string | Pick<HeroInstance, 'id' | 'equippedItems'> | null | undefined,
  inventory: InventoryItem[] = [],
  specialRegiments?: Record<string, SpecialRegimentState>
): GuojiaRejuvenationStatus {
  const heroId = typeof heroOrId === 'string' ? heroOrId : heroOrId?.id;
  if (heroId !== 'guojia') {
    return { active: false, hasRegiment: false, hasEquippedRelic: false, ownsRelicInInventory: false };
  }
  const assignedReg = getHeroAssignedSpecialRegiment('guojia', specialRegiments);
  const hasRegiment = assignedReg?.def.id === GUOJIA_REJUVENATION_REGIMENT_ID;
  const ownsRelicInInventory = inventory.some((i) => i.templateId === GUOJIA_REJUVENATION_ITEM_ID);
  let hasEquippedRelic = false;
  if (typeof heroOrId === 'object' && heroOrId && heroOrId.equippedItems && inventory.length > 0) {
    const invMap = buildInventoryMap(inventory);
    for (const instId of Object.values(heroOrId.equippedItems)) {
      if (!instId) continue;
      const inv = invMap.get(instId);
      if (inv?.templateId === GUOJIA_REJUVENATION_ITEM_ID) {
        hasEquippedRelic = true;
        break;
      }
    }
  }
  return {
    active: hasRegiment && hasEquippedRelic,
    hasRegiment,
    hasEquippedRelic,
    ownsRelicInInventory,
  };
}

export function evaluateGuojiaUnitRejuvenation(
  unit:
    | Pick<
        BattleUnit,
        'heroId' | 'specialRegimentId' | 'equippedBookTemplateId' | 'equippedTemplateIds' | 'equippedSkillIds'
      >
    | null
    | undefined
): boolean {
  if (!unit || unit.heroId !== 'guojia') return false;
  const hasRegiment = unit.specialRegimentId === GUOJIA_REJUVENATION_REGIMENT_ID;
  const hasRelic =
    unit.equippedBookTemplateId === GUOJIA_REJUVENATION_ITEM_ID ||
    Boolean(unit.equippedTemplateIds?.includes(GUOJIA_REJUVENATION_ITEM_ID)) ||
    Boolean(unit.equippedSkillIds?.includes(GUOJIA_REJUVENATION_SKILL_ID));
  return hasRegiment && hasRelic;
}

export function resolveHeroPortraitUrl(
  heroOrId: string | Pick<HeroInstance, 'id' | 'equippedItems'> | null | undefined,
  ctx?: {
    inventory?: InventoryItem[];
    specialRegiments?: Record<string, SpecialRegimentState>;
    fallbackUrl?: string;
    equippedSkinUrls?: Record<string, string>;
  }
): string {
  const heroId = typeof heroOrId === 'string' ? heroOrId : heroOrId?.id;
  if (!heroId) return ctx?.fallbackUrl ?? DEFAULT_HERO_PORTRAIT;
  const equippedSkinUrl = ctx?.equippedSkinUrls?.[heroId] ?? getActiveEquippedSkinUrl(heroId);
  if (equippedSkinUrl) {
    return equippedSkinUrl;
  }
  const rejuv = evaluateGuojiaRegimentRejuvenation(
    heroOrId,
    ctx?.inventory ?? [],
    ctx?.specialRegiments
  );
  if (rejuv.active) {
    return GUOJIA_REJUVENATED_PORTRAIT_URL;
  }
  return (
    HERO_TEMPLATES[heroId]?.portraitUrl ??
    ENEMY_TEMPLATES[heroId]?.portraitUrl ??
    ctx?.fallbackUrl ??
    DEFAULT_HERO_PORTRAIT
  );
}

export function getAoeDamageBalanceMultiplier(
  skill: Pick<SkillDef, 'id' | 'aoeRadius'> | undefined,
  targetX: number,
  targetY: number,
  centerX: number,
  centerY: number
): number {
  if (!skill || skill.aoeRadius <= 0 || skill.id === 'reg_nansa') return 1.0;
  const dist = manhattanDist(targetX, targetY, centerX, centerY);
  if (skill.aoeRadius === 1) {
    return dist === 0 ? 0.94 : 0.78;
  }
  return dist === 0 ? 0.88 : dist === 1 ? 0.74 : 0.62;
}

export function assignSpecialRegimentToHero(params: {
  specialRegiments?: Record<string, SpecialRegimentState>;
  regimentId: string;
  heroId: string | undefined;
}): {
  ok: boolean;
  reason?: string;
  nextSpecialRegiments: Record<string, SpecialRegimentState>;
} {
  const { specialRegiments, regimentId, heroId } = params;
  const def = SPECIAL_REGIMENT_MAP[regimentId];
  const normalized = normalizeSpecialRegiments(specialRegiments);
  if (!def) {
    return { ok: false, reason: '존재하지 않는 특수 병종입니다.', nextSpecialRegiments: normalized };
  }
  const curState = normalized[regimentId] ?? getSpecialRegimentState(regimentId, normalized);
  if (!curState.unlocked) {
    return {
      ok: false,
      reason: `${def.name} 편제를 먼저 해금해야 장수를 배속할 수 있습니다.`,
      nextSpecialRegiments: normalized,
    };
  }

  if (!heroId) {
    return {
      ok: true,
      nextSpecialRegiments: {
        ...normalized,
        [regimentId]: {
          unlocked: curState.unlocked,
          level: curState.level,
          progress: curState.progress,
        },
      },
    };
  }

  if (regimentId === 'wei_cheongi_corps' && heroId !== 'guojia') {
    return {
      ok: false,
      reason: `[${def.name}]은(는) 명장 곽가 전용 특수 병종입니다. 곽가만 배속할 수 있습니다.`,
      nextSpecialRegiments: normalized,
    };
  }

  if (regimentId === 'wu_cheongyeon_corps' && heroId !== 'suyeonhwa') {
    return {
      ok: false,
      reason: `[${def.name}]은(는) 명장 소연화 전용 특수 병종입니다. 소연화만 배속할 수 있습니다.`,
      nextSpecialRegiments: normalized,
    };
  }

  // 이중 배속 차단: 대상 장수가 이미 다른 특수 병종을 지휘 중이면 거부
  for (const otherReg of ALL_SPECIAL_REGIMENTS) {
    if (otherReg.id === regimentId) continue;
    const otherSt = normalized[otherReg.id];
    if (otherSt?.unlocked && otherSt.assignedHeroId === heroId) {
      const heroName = HERO_TEMPLATES[heroId]?.name ?? heroId;
      return {
        ok: false,
        reason: `${heroName} 장수는 이미 [${otherReg.name}] 병종에 배속되어 있습니다. 한 장수는 하나의 특수 병종만 전담할 수 있습니다(이중 적용 불가).`,
        nextSpecialRegiments: normalized,
      };
    }
  }

  return {
    ok: true,
    nextSpecialRegiments: {
      ...normalized,
      [regimentId]: {
        unlocked: curState.unlocked,
        level: curState.level,
        progress: curState.progress,
        assignedHeroId: heroId,
      },
    },
  };
}

// ============================================================
// 전장 군기 (Strategic Flags) & 성채 전략 군령·모략 시스템
// ============================================================
export { MAX_FLAG_LEVEL };

const FLAG_STAT_KEYS: (keyof StrategicFlagScalingStats)[] = [
  'atkPct',
  'magPct',
  'defPct',
  'hpPct',
  'critBonus',
  'evadeBonus',
  'defPiercePct',
  'counterDmgPct',
  'dmgTakenReductionPct',
  'fireDmgPct',
  'spPerTurn',
  'startSp',
  'moveBonus',
  'coreLdr',
  'coreStr',
  'coreInt',
  'coreAgi',
];

export function getStrategicFlagDef(flagId?: string): StrategicFlagDef | undefined {
  if (!flagId) return undefined;
  return STRATEGIC_FLAG_MAP[flagId];
}

export function getStrategicFlagState(
  flagId: string,
  strategicFlags?: Record<string, StrategicFlagState>
): StrategicFlagState {
  const def = STRATEGIC_FLAG_MAP[flagId];
  const saved = strategicFlags?.[flagId];
  const defaultUnlocked = def?.defaultUnlocked ?? false;
  const defaultLevel = def?.defaultLevel ?? 1;
  if (!saved) {
    return {
      unlocked: defaultUnlocked,
      level: defaultLevel,
      progress: 0,
      assignedHeroId: undefined,
    };
  }
  return {
    unlocked: defaultUnlocked ? true : (saved.unlocked ?? false),
    level: Math.max(1, Math.min(MAX_FLAG_LEVEL, Math.round(saved.level || defaultLevel))),
    progress: Math.max(0, Math.min(100, Math.round(saved.progress || 0))),
    assignedHeroId: saved.assignedHeroId,
    ...(saved.randomAffixes ? { randomAffixes: saved.randomAffixes } : {}),
    ...(typeof saved.affixRerollCount === 'number' ? { affixRerollCount: saved.affixRerollCount } : {}),
    ...(saved.extremeAwakened ? { extremeAwakened: true } : {}),
  };
}

export function canUnlockStrategicFlag(
  flagId: string,
  strategicFlags?: Record<string, StrategicFlagState>
): {
  ok: boolean;
  reason?: string;
  requiredFlagId?: StrategicFlagId;
  requiredName?: string;
  requiredLevel?: number;
  currentLevel?: number;
  requiredUnlocked?: boolean;
} {
  const def = STRATEGIC_FLAG_MAP[flagId];
  if (!def) {
    return { ok: false, reason: '존재하지 않는 전장 군기입니다.' };
  }
  const curState = getStrategicFlagState(flagId, strategicFlags);
  if (curState.unlocked) {
    return { ok: false, reason: `${def.name} 군기는 이미 해금되어 있습니다.` };
  }
  if (def.requiredFlagId) {
    const reqDef = STRATEGIC_FLAG_MAP[def.requiredFlagId];
    const reqLv = def.requiredFlagLevel ?? MAX_FLAG_LEVEL;
    const reqState = getStrategicFlagState(def.requiredFlagId, strategicFlags);
    if (!reqState.unlocked || reqState.level < reqLv) {
      const reqName = reqDef?.name ?? def.requiredFlagId;
      return {
        ok: false,
        requiredFlagId: def.requiredFlagId,
        requiredName: reqName,
        requiredLevel: reqLv,
        currentLevel: reqState.unlocked ? reqState.level : 0,
        requiredUnlocked: reqState.unlocked,
        reason: `${reqName} Lv.${reqLv}(만렙) 달성 후 ${def.name} 해금이 열립니다. (현재: ${
          reqState.unlocked ? `Lv.${reqState.level}` : '미해금'
        })`,
      };
    }
  }
  return { ok: true };
}

export function isStrategicFlagHeirloomHero(flagId?: string, heroId?: string): boolean {
  if (!flagId || !heroId) return false;
  const def = STRATEGIC_FLAG_MAP[flagId];
  if (!def) return false;
  return Boolean(def.heirloomHeroIds.includes(heroId));
}

export function getHeroStrategicFlagSkillIds(flagId?: string): string[] {
  if (!flagId) return [];
  return STRATEGIC_FLAG_MAP[flagId]?.grantedSkillIds ?? [];
}

export function getStrategicFlagAuraStats(
  flagId?: string,
  level = 1
): { radius: number; atkPct: number; dmgReducePct: number } {
  const def = flagId ? STRATEGIC_FLAG_MAP[flagId] : undefined;
  if (!def) return { radius: 0, atkPct: 0, dmgReducePct: 0 };
  const lv = Math.max(1, Math.min(MAX_FLAG_LEVEL, Math.round(level || 1)));
  const ratio = (lv - 1) / (MAX_FLAG_LEVEL - 1);
  return {
    radius: def.auraRadius,
    atkPct: Math.round(def.auraAtkPctBase + (def.auraAtkPctLv10 - def.auraAtkPctBase) * ratio),
    dmgReducePct: Math.round(
      def.auraDmgReducePctBase + (def.auraDmgReducePctLv10 - def.auraDmgReducePctBase) * ratio
    ),
  };
}

export function getStrategicFlagBonusesForLevel(
  flagId: string,
  level: number,
  isHeirloom = false
): {
  level: number;
  baseAndGrowth: StrategicFlagScalingStats;
  milestoneTotals: StrategicFlagScalingStats;
  heirloomTotals: StrategicFlagScalingStats;
  totals: StrategicFlagScalingStats;
  aura: { radius: number; atkPct: number; dmgReducePct: number };
  unlockedMilestones: StrategicFlagMilestone[];
  nextMilestone: StrategicFlagMilestone | null;
} {
  const def = STRATEGIC_FLAG_MAP[flagId];
  const clampedLv = Math.max(1, Math.min(MAX_FLAG_LEVEL, Math.round(level || 1)));
  if (!def) {
    return {
      level: clampedLv,
      baseAndGrowth: {},
      milestoneTotals: {},
      heirloomTotals: {},
      totals: {},
      aura: { radius: 0, atkPct: 0, dmgReducePct: 0 },
      unlockedMilestones: [],
      nextMilestone: null,
    };
  }

  const baseAndGrowth: StrategicFlagScalingStats = {};
  const milestoneTotals: StrategicFlagScalingStats = {};
  const heirloomTotals: StrategicFlagScalingStats = {};
  const totals: StrategicFlagScalingStats = {};

  const unlockedMilestones = def.trainingMilestones.filter((m) => clampedLv >= m.level);
  const nextMilestone = def.trainingMilestones.find((m) => m.level > clampedLv) ?? null;

  for (const key of FLAG_STAT_KEYS) {
    const rawBase = (def.baseStatsLv1[key] ?? 0) + (clampedLv - 1) * (def.perLevelGain[key] ?? 0);
    const roundedBase = Math.round(rawBase);
    if (roundedBase !== 0) baseAndGrowth[key] = roundedBase;

    let mSum = 0;
    for (const ms of unlockedMilestones) {
      mSum += ms.bonuses[key] ?? 0;
    }
    const roundedMs = Math.round(mSum);
    if (roundedMs !== 0) milestoneTotals[key] = roundedMs;

    const hVal = isHeirloom ? def.heirloomStatBonuses?.[key] ?? 0 : 0;
    const roundedHeir = Math.round(hVal);
    if (roundedHeir !== 0) heirloomTotals[key] = roundedHeir;

    const combined = Math.round(rawBase + mSum + hVal);
    if (combined !== 0) totals[key] = combined;
  }

  return {
    level: clampedLv,
    baseAndGrowth,
    milestoneTotals,
    heirloomTotals,
    totals,
    aura: getStrategicFlagAuraStats(flagId, clampedLv),
    unlockedMilestones,
    nextMilestone,
  };
}

export function normalizeStrategicFlags(
  strategicFlags?: Record<string, StrategicFlagState>,
  validHeroIds?: Set<string>
): Record<string, StrategicFlagState> {
  const out: Record<string, StrategicFlagState> = {};
  const seenHeroIds = new Set<string>();

  for (const flag of STRATEGIC_FLAGS) {
    const st = getStrategicFlagState(flag.id, strategicFlags);
    let assigned = st.assignedHeroId;
    if (!st.unlocked || !assigned) {
      assigned = undefined;
    } else if (validHeroIds && !validHeroIds.has(assigned)) {
      assigned = undefined;
    } else if (seenHeroIds.has(assigned)) {
      // 중복 착용 방지: 1명의 장수는 1개의 전장 군기만 착용 가능
      assigned = undefined;
    } else {
      seenHeroIds.add(assigned);
    }
    const randomAffixes = st.unlocked
      ? ensureThreeSuppressionAffixes(
          'FLAG',
          st.randomAffixes,
          st.level,
          Boolean(st.extremeAwakened),
          flag.id
        )
      : st.randomAffixes;
    out[flag.id] = {
      unlocked: st.unlocked,
      level: st.level,
      progress: st.progress,
      ...(assigned ? { assignedHeroId: assigned } : {}),
      ...(randomAffixes ? { randomAffixes } : {}),
      ...(typeof st.affixRerollCount === 'number' ? { affixRerollCount: st.affixRerollCount } : {}),
      ...(st.extremeAwakened ? { extremeAwakened: true } : {}),
    };
  }
  return out;
}

export function getHeroAssignedStrategicFlag(
  heroId: string,
  strategicFlags?: Record<string, StrategicFlagState>
): {
  def: StrategicFlagDef;
  state: StrategicFlagState;
  bonuses: ReturnType<typeof getStrategicFlagBonusesForLevel>;
  isHeirloom: boolean;
} | null {
  if (!heroId || !strategicFlags) return null;
  for (const flag of STRATEGIC_FLAGS) {
    const st = getStrategicFlagState(flag.id, strategicFlags);
    if (st.unlocked && st.assignedHeroId === heroId) {
      const isHeirloom = flag.heirloomHeroIds.includes(heroId);
      return {
        def: flag,
        state: st,
        bonuses: getStrategicFlagBonusesForLevel(flag.id, st.level, isHeirloom),
        isHeirloom,
      };
    }
  }
  return null;
}

export function assignStrategicFlagToHero(params: {
  strategicFlags?: Record<string, StrategicFlagState>;
  flagId: string;
  heroId: string | undefined;
  swapIfHeroBusy?: boolean;
}): {
  ok: boolean;
  reason?: string;
  nextStrategicFlags: Record<string, StrategicFlagState>;
} {
  const { strategicFlags, flagId, heroId, swapIfHeroBusy = false } = params;
  const def = STRATEGIC_FLAG_MAP[flagId];
  const normalized = normalizeStrategicFlags(strategicFlags);
  if (!def) {
    return { ok: false, reason: '존재하지 않는 전장 군기입니다.', nextStrategicFlags: normalized };
  }
  const curState = normalized[flagId] ?? getStrategicFlagState(flagId, normalized);
  if (!curState.unlocked) {
    return {
      ok: false,
      reason: `${def.name} 군기를 먼저 해금해야 장수에게 수여할 수 있습니다.`,
      nextStrategicFlags: normalized,
    };
  }

  if (!heroId) {
    const { assignedHeroId: _drop, ...restCur } = curState;
    return {
      ok: true,
      nextStrategicFlags: {
        ...normalized,
        [flagId]: { ...restCur },
      },
    };
  }

  const nextMap: Record<string, StrategicFlagState> = { ...normalized };
  for (const otherFlag of STRATEGIC_FLAGS) {
    if (otherFlag.id === flagId) continue;
    const otherSt = nextMap[otherFlag.id];
    if (otherSt?.unlocked && otherSt.assignedHeroId === heroId) {
      if (!swapIfHeroBusy) {
        const heroName = HERO_TEMPLATES[heroId]?.name ?? heroId;
        return {
          ok: false,
          reason: `${heroName} 장수는 이미 [${otherFlag.name}] 깃발을 착용 중입니다. 깃발은 장수당 1개, 종류당 1명만 착용 가능합니다.`,
          nextStrategicFlags: normalized,
        };
      }
      const { assignedHeroId: _dropOther, ...restOther } = otherSt;
      nextMap[otherFlag.id] = { ...restOther };
    }
  }

  nextMap[flagId] = {
    ...curState,
    assignedHeroId: heroId,
  };

  return {
    ok: true,
    nextStrategicFlags: nextMap,
  };
}

// ============================================================
// 전술 병법 (War Arts) & 군령 병부 (Command Seals) & 사대신기 공명
// & 장수 성좌 각성 (Constellations) & 장비 명문 각인 (Inscriptions)
// ============================================================
export { MAX_WAR_ART_LEVEL, MAX_COMMAND_SEAL_LEVEL };

const RELIC_SCALING_KEYS: (keyof SpecialRegimentScalingStats)[] = [
  'atkPct',
  'magPct',
  'defPct',
  'hpPct',
  'critBonus',
  'evadeBonus',
  'defPiercePct',
  'counterDmgPct',
  'dmgTakenReductionPct',
  'antiCavPct',
  'siegeDmgPct',
  'fireDmgPct',
  'spPerTurn',
  'startSp',
  'moveBonus',
  'coreLdr',
  'coreStr',
  'coreInt',
  'coreAgi',
];

export function getWarArtDef(artId?: string): WarArtDef | undefined {
  if (!artId) return undefined;
  return WAR_ART_MAP[artId];
}

export function getWarArtState(
  artId: string,
  warArts?: Record<string, WarArtState>
): WarArtState {
  const def = WAR_ART_MAP[artId];
  const saved = warArts?.[artId];
  const defaultUnlocked = def?.defaultUnlocked ?? false;
  const defaultLevel = def?.defaultLevel ?? 1;
  if (!saved) {
    return {
      unlocked: defaultUnlocked,
      level: defaultLevel,
      progress: 0,
      assignedHeroId: undefined,
    };
  }
  return {
    unlocked: defaultUnlocked ? true : (saved.unlocked ?? false),
    level: Math.max(1, Math.min(MAX_WAR_ART_LEVEL, Math.round(saved.level || defaultLevel))),
    progress: Math.max(0, Math.min(100, Math.round(saved.progress || 0))),
    assignedHeroId: saved.assignedHeroId,
  };
}

export function canUnlockWarArt(
  artId: string,
  warArts?: Record<string, WarArtState>
): {
  ok: boolean;
  reason?: string;
  requiredArtId?: WarArtId;
  requiredName?: string;
  requiredLevel?: number;
  currentLevel?: number;
  requiredUnlocked?: boolean;
} {
  const def = WAR_ART_MAP[artId];
  if (!def) {
    return { ok: false, reason: '존재하지 않는 전술 서책입니다.' };
  }
  const curState = getWarArtState(artId, warArts);
  if (curState.unlocked) {
    return { ok: false, reason: `${def.name} 서책은 이미 해금되어 있습니다.` };
  }
  if (def.requiredArtId) {
    const reqDef = WAR_ART_MAP[def.requiredArtId];
    const reqLv = def.requiredArtLevel ?? MAX_WAR_ART_LEVEL;
    const reqState = getWarArtState(def.requiredArtId, warArts);
    if (!reqState.unlocked || reqState.level < reqLv) {
      const reqName = reqDef?.name ?? def.requiredArtId;
      return {
        ok: false,
        requiredArtId: def.requiredArtId,
        requiredName: reqName,
        requiredLevel: reqLv,
        currentLevel: reqState.unlocked ? reqState.level : 0,
        requiredUnlocked: reqState.unlocked,
        reason: `${reqName} Lv.${reqLv}(만렙) 달성 후 ${def.name} 해금이 열립니다. (현재: ${
          reqState.unlocked ? `Lv.${reqState.level}` : '미해금'
        })`,
      };
    }
  }
  return { ok: true };
}

export function isWarArtHeirloomHero(artId?: string, heroId?: string): boolean {
  if (!artId || !heroId) return false;
  const def = WAR_ART_MAP[artId];
  if (!def) return false;
  return Boolean(def.heirloomHeroIds.includes(heroId));
}

export function getWarArtBonusesForLevel(
  artId: string,
  level: number,
  isHeirloom = false
): {
  level: number;
  baseAndGrowth: SpecialRegimentScalingStats;
  milestoneTotals: SpecialRegimentScalingStats;
  heirloomTotals: SpecialRegimentScalingStats;
  totals: SpecialRegimentScalingStats;
  unlockedMilestones: SpecialRegimentMilestone[];
  nextMilestone: SpecialRegimentMilestone | null;
} {
  const def = WAR_ART_MAP[artId];
  const clampedLv = Math.max(1, Math.min(MAX_WAR_ART_LEVEL, Math.round(level || 1)));
  if (!def) {
    return {
      level: clampedLv,
      baseAndGrowth: {},
      milestoneTotals: {},
      heirloomTotals: {},
      totals: {},
      unlockedMilestones: [],
      nextMilestone: null,
    };
  }

  const baseAndGrowth: SpecialRegimentScalingStats = {};
  const milestoneTotals: SpecialRegimentScalingStats = {};
  const heirloomTotals: SpecialRegimentScalingStats = {};
  const totals: SpecialRegimentScalingStats = {};

  const unlockedMilestones = def.trainingMilestones.filter((m) => clampedLv >= m.level);
  const nextMilestone = def.trainingMilestones.find((m) => m.level > clampedLv) ?? null;

  for (const key of RELIC_SCALING_KEYS) {
    const rawBase = (def.baseStatsLv1[key] ?? 0) + (clampedLv - 1) * (def.perLevelGain[key] ?? 0);
    const roundedBase = Math.round(rawBase);
    if (roundedBase !== 0) baseAndGrowth[key] = roundedBase;

    let mSum = 0;
    for (const ms of unlockedMilestones) {
      mSum += ms.bonuses[key] ?? 0;
    }
    const roundedMs = Math.round(mSum);
    if (roundedMs !== 0) milestoneTotals[key] = roundedMs;

    const hVal = isHeirloom ? def.heirloomStatBonuses?.[key] ?? 0 : 0;
    const roundedHeir = Math.round(hVal);
    if (roundedHeir !== 0) heirloomTotals[key] = roundedHeir;

    const combined = Math.round(rawBase + mSum + hVal);
    if (combined !== 0) totals[key] = combined;
  }

  return {
    level: clampedLv,
    baseAndGrowth,
    milestoneTotals,
    heirloomTotals,
    totals,
    unlockedMilestones,
    nextMilestone,
  };
}

export function normalizeWarArts(
  warArts?: Record<string, WarArtState>,
  validHeroIds?: Set<string>
): Record<string, WarArtState> {
  const out: Record<string, WarArtState> = {};
  const seenHeroIds = new Set<string>();

  for (const art of WAR_ARTS) {
    const st = getWarArtState(art.id, warArts);
    let assigned = st.assignedHeroId;
    if (!st.unlocked || !assigned) {
      assigned = undefined;
    } else if (validHeroIds && !validHeroIds.has(assigned)) {
      assigned = undefined;
    } else if (seenHeroIds.has(assigned)) {
      assigned = undefined;
    } else {
      seenHeroIds.add(assigned);
    }
    out[art.id] = {
      unlocked: st.unlocked,
      level: st.level,
      progress: st.progress,
      ...(assigned ? { assignedHeroId: assigned } : {}),
    };
  }
  return out;
}

export function getHeroAssignedWarArt(
  heroId: string,
  warArts?: Record<string, WarArtState>
): {
  def: WarArtDef;
  state: WarArtState;
  bonuses: ReturnType<typeof getWarArtBonusesForLevel>;
  isHeirloom: boolean;
} | null {
  if (!heroId || !warArts) return null;
  for (const art of WAR_ARTS) {
    const st = getWarArtState(art.id, warArts);
    if (st.unlocked && st.assignedHeroId === heroId) {
      const isHeirloom = art.heirloomHeroIds.includes(heroId);
      return {
        def: art,
        state: st,
        bonuses: getWarArtBonusesForLevel(art.id, st.level, isHeirloom),
        isHeirloom,
      };
    }
  }
  return null;
}

export function assignWarArtToHero(params: {
  warArts?: Record<string, WarArtState>;
  artId: string;
  heroId: string | undefined;
  swapIfHeroBusy?: boolean;
}): {
  ok: boolean;
  reason?: string;
  nextWarArts: Record<string, WarArtState>;
} {
  const { warArts, artId, heroId, swapIfHeroBusy = false } = params;
  const def = WAR_ART_MAP[artId];
  const normalized = normalizeWarArts(warArts);
  if (!def) {
    return { ok: false, reason: '존재하지 않는 전술 서책입니다.', nextWarArts: normalized };
  }
  const curState = normalized[artId] ?? getWarArtState(artId, normalized);
  if (!curState.unlocked) {
    return {
      ok: false,
      reason: `${def.name} 서책을 먼저 해금해야 장수에게 전수할 수 있습니다.`,
      nextWarArts: normalized,
    };
  }

  if (!heroId) {
    return {
      ok: true,
      nextWarArts: {
        ...normalized,
        [artId]: {
          unlocked: curState.unlocked,
          level: curState.level,
          progress: curState.progress,
        },
      },
    };
  }

  const nextMap: Record<string, WarArtState> = { ...normalized };
  for (const otherArt of WAR_ARTS) {
    if (otherArt.id === artId) continue;
    const otherSt = nextMap[otherArt.id];
    if (otherSt?.unlocked && otherSt.assignedHeroId === heroId) {
      if (!swapIfHeroBusy) {
        const heroName = HERO_TEMPLATES[heroId]?.name ?? heroId;
        return {
          ok: false,
          reason: `${heroName} 장수는 이미 [${otherArt.name}] 서책을 연마 중입니다. 장수당 1권, 서책당 1명만 전수할 수 있습니다.`,
          nextWarArts: normalized,
        };
      }
      nextMap[otherArt.id] = {
        unlocked: otherSt.unlocked,
        level: otherSt.level,
        progress: otherSt.progress,
      };
    }
  }

  nextMap[artId] = {
    unlocked: curState.unlocked,
    level: curState.level,
    progress: curState.progress,
    assignedHeroId: heroId,
  };

  return {
    ok: true,
    nextWarArts: nextMap,
  };
}

export function getCommandSealDef(sealId?: string): CommandSealDef | undefined {
  if (!sealId) return undefined;
  return COMMAND_SEAL_MAP[sealId];
}

export function getCommandSealState(
  sealId: string,
  commandSeals?: Record<string, CommandSealState>
): CommandSealState {
  const def = COMMAND_SEAL_MAP[sealId];
  const saved = commandSeals?.[sealId];
  const defaultUnlocked = def?.defaultUnlocked ?? false;
  const defaultLevel = def?.defaultLevel ?? 1;
  if (!saved) {
    return {
      unlocked: defaultUnlocked,
      level: defaultLevel,
      progress: 0,
      assignedHeroId: undefined,
    };
  }
  return {
    unlocked: defaultUnlocked ? true : (saved.unlocked ?? false),
    level: Math.max(1, Math.min(MAX_COMMAND_SEAL_LEVEL, Math.round(saved.level || defaultLevel))),
    progress: Math.max(0, Math.min(100, Math.round(saved.progress || 0))),
    assignedHeroId: saved.assignedHeroId,
    ...(saved.randomAffixes ? { randomAffixes: saved.randomAffixes } : {}),
    ...(typeof saved.affixRerollCount === 'number' ? { affixRerollCount: saved.affixRerollCount } : {}),
    ...(saved.extremeAwakened ? { extremeAwakened: true } : {}),
  };
}

export function canUnlockCommandSeal(
  sealId: string,
  commandSeals?: Record<string, CommandSealState>
): {
  ok: boolean;
  reason?: string;
  requiredSealId?: CommandSealId;
  requiredName?: string;
  requiredLevel?: number;
  currentLevel?: number;
  requiredUnlocked?: boolean;
} {
  const def = COMMAND_SEAL_MAP[sealId];
  if (!def) {
    return { ok: false, reason: '존재하지 않는 군령 도작입니다.' };
  }
  const curState = getCommandSealState(sealId, commandSeals);
  if (curState.unlocked) {
    return { ok: false, reason: `${def.name} 도작은 이미 해금되어 있습니다.` };
  }
  if (def.requiredSealId) {
    const reqDef = COMMAND_SEAL_MAP[def.requiredSealId];
    const reqLv = def.requiredSealLevel ?? MAX_COMMAND_SEAL_LEVEL;
    const reqState = getCommandSealState(def.requiredSealId, commandSeals);
    if (!reqState.unlocked || reqState.level < reqLv) {
      const reqName = reqDef?.name ?? def.requiredSealId;
      return {
        ok: false,
        requiredSealId: def.requiredSealId,
        requiredName: reqName,
        requiredLevel: reqLv,
        currentLevel: reqState.unlocked ? reqState.level : 0,
        requiredUnlocked: reqState.unlocked,
        reason: `${reqName} Lv.${reqLv}(만렙) 달성 후 ${def.name} 해금이 열립니다. (현재: ${
          reqState.unlocked ? `Lv.${reqState.level}` : '미해금'
        })`,
      };
    }
  }
  return { ok: true };
}

export function isCommandSealHeirloomHero(sealId?: string, heroId?: string): boolean {
  if (!sealId || !heroId) return false;
  const def = COMMAND_SEAL_MAP[sealId];
  if (!def) return false;
  return Boolean(def.heirloomHeroIds.includes(heroId));
}

export function getCommandSealBonusesForLevel(
  sealId: string,
  level: number,
  isHeirloom = false
): {
  level: number;
  baseAndGrowth: SpecialRegimentScalingStats;
  milestoneTotals: SpecialRegimentScalingStats;
  heirloomTotals: SpecialRegimentScalingStats;
  totals: SpecialRegimentScalingStats;
  unlockedMilestones: SpecialRegimentMilestone[];
  nextMilestone: SpecialRegimentMilestone | null;
} {
  const def = COMMAND_SEAL_MAP[sealId];
  const clampedLv = Math.max(1, Math.min(MAX_COMMAND_SEAL_LEVEL, Math.round(level || 1)));
  if (!def) {
    return {
      level: clampedLv,
      baseAndGrowth: {},
      milestoneTotals: {},
      heirloomTotals: {},
      totals: {},
      unlockedMilestones: [],
      nextMilestone: null,
    };
  }

  const baseAndGrowth: SpecialRegimentScalingStats = {};
  const milestoneTotals: SpecialRegimentScalingStats = {};
  const heirloomTotals: SpecialRegimentScalingStats = {};
  const totals: SpecialRegimentScalingStats = {};

  const unlockedMilestones = def.trainingMilestones.filter((m) => clampedLv >= m.level);
  const nextMilestone = def.trainingMilestones.find((m) => m.level > clampedLv) ?? null;

  for (const key of RELIC_SCALING_KEYS) {
    const rawBase = (def.baseStatsLv1[key] ?? 0) + (clampedLv - 1) * (def.perLevelGain[key] ?? 0);
    const roundedBase = Math.round(rawBase);
    if (roundedBase !== 0) baseAndGrowth[key] = roundedBase;

    let mSum = 0;
    for (const ms of unlockedMilestones) {
      mSum += ms.bonuses[key] ?? 0;
    }
    const roundedMs = Math.round(mSum);
    if (roundedMs !== 0) milestoneTotals[key] = roundedMs;

    const hVal = isHeirloom ? def.heirloomStatBonuses?.[key] ?? 0 : 0;
    const roundedHeir = Math.round(hVal);
    if (roundedHeir !== 0) heirloomTotals[key] = roundedHeir;

    const combined = Math.round(rawBase + mSum + hVal);
    if (combined !== 0) totals[key] = combined;
  }

  return {
    level: clampedLv,
    baseAndGrowth,
    milestoneTotals,
    heirloomTotals,
    totals,
    unlockedMilestones,
    nextMilestone,
  };
}

export function normalizeCommandSeals(
  commandSeals?: Record<string, CommandSealState>,
  validHeroIds?: Set<string>
): Record<string, CommandSealState> {
  const out: Record<string, CommandSealState> = {};
  const seenHeroIds = new Set<string>();

  for (const seal of COMMAND_SEALS) {
    const st = getCommandSealState(seal.id, commandSeals);
    let assigned = st.assignedHeroId;
    if (!st.unlocked || !assigned) {
      assigned = undefined;
    } else if (validHeroIds && !validHeroIds.has(assigned)) {
      assigned = undefined;
    } else if (seenHeroIds.has(assigned)) {
      assigned = undefined;
    } else {
      seenHeroIds.add(assigned);
    }
    const randomAffixes = st.unlocked
      ? ensureThreeSuppressionAffixes(
          'SEAL',
          st.randomAffixes,
          st.level,
          Boolean(st.extremeAwakened),
          seal.id
        )
      : st.randomAffixes;
    out[seal.id] = {
      unlocked: st.unlocked,
      level: st.level,
      progress: st.progress,
      ...(assigned ? { assignedHeroId: assigned } : {}),
      ...(randomAffixes ? { randomAffixes } : {}),
      ...(typeof st.affixRerollCount === 'number' ? { affixRerollCount: st.affixRerollCount } : {}),
      ...(st.extremeAwakened ? { extremeAwakened: true } : {}),
    };
  }
  return out;
}

export function getHeroAssignedCommandSeal(
  heroId: string,
  commandSeals?: Record<string, CommandSealState>
): {
  def: CommandSealDef;
  state: CommandSealState;
  bonuses: ReturnType<typeof getCommandSealBonusesForLevel>;
  isHeirloom: boolean;
} | null {
  if (!heroId || !commandSeals) return null;
  for (const seal of COMMAND_SEALS) {
    const st = getCommandSealState(seal.id, commandSeals);
    if (st.unlocked && st.assignedHeroId === heroId) {
      const isHeirloom = seal.heirloomHeroIds.includes(heroId);
      return {
        def: seal,
        state: st,
        bonuses: getCommandSealBonusesForLevel(seal.id, st.level, isHeirloom),
        isHeirloom,
      };
    }
  }
  return null;
}

export function assignCommandSealToHero(params: {
  commandSeals?: Record<string, CommandSealState>;
  sealId: string;
  heroId: string | undefined;
  swapIfHeroBusy?: boolean;
}): {
  ok: boolean;
  reason?: string;
  nextCommandSeals: Record<string, CommandSealState>;
} {
  const { commandSeals, sealId, heroId, swapIfHeroBusy = false } = params;
  const def = COMMAND_SEAL_MAP[sealId];
  const normalized = normalizeCommandSeals(commandSeals);
  if (!def) {
    return { ok: false, reason: '존재하지 않는 군령 도작입니다.', nextCommandSeals: normalized };
  }
  const curState = normalized[sealId] ?? getCommandSealState(sealId, normalized);
  if (!curState.unlocked) {
    return {
      ok: false,
      reason: `${def.name} 도작을 먼저 해금해야 장수에게 수여할 수 있습니다.`,
      nextCommandSeals: normalized,
    };
  }

  if (!heroId) {
    const { assignedHeroId: _drop, ...restCur } = curState;
    return {
      ok: true,
      nextCommandSeals: {
        ...normalized,
        [sealId]: { ...restCur },
      },
    };
  }

  const nextMap: Record<string, CommandSealState> = { ...normalized };
  for (const otherSeal of COMMAND_SEALS) {
    if (otherSeal.id === sealId) continue;
    const otherSt = nextMap[otherSeal.id];
    if (otherSt?.unlocked && otherSt.assignedHeroId === heroId) {
      if (!swapIfHeroBusy) {
        const heroName = HERO_TEMPLATES[heroId]?.name ?? heroId;
        return {
          ok: false,
          reason: `${heroName} 장수는 이미 [${otherSeal.name}] 도작을 패용 중입니다. 도작은 장수당 1개, 종류당 1명만 패용 가능합니다.`,
          nextCommandSeals: normalized,
        };
      }
      const { assignedHeroId: _dropOther, ...restOther } = otherSt;
      nextMap[otherSeal.id] = { ...restOther };
    }
  }

  nextMap[sealId] = {
    ...curState,
    assignedHeroId: heroId,
  };

  return {
    ok: true,
    nextCommandSeals: nextMap,
  };
}

export interface LegionResonanceEvaluation {
  equippedCount: 0 | 1 | 2 | 3 | 4;
  tier: 0 | 1 | 2 | 3;
  tierLabel: string;
  tierHanja: string;
  hasRegiment: boolean;
  hasFlag: boolean;
  hasWarArt: boolean;
  hasCommandSeal: boolean;
  summary: string;
  bonuses: {
    atkPct: number;
    magPct: number;
    defPct: number;
    hpPct: number;
    critBonus: number;
    dmgTakenReductionPct: number;
    startSp: number;
  };
}

export function evaluateLegionResonance(params: {
  heroId: string;
  specialRegiments?: Record<string, SpecialRegimentState>;
  strategicFlags?: Record<string, StrategicFlagState>;
  warArts?: Record<string, WarArtState>;
  commandSeals?: Record<string, CommandSealState>;
}): LegionResonanceEvaluation {
  const hasRegiment = Boolean(getHeroAssignedSpecialRegiment(params.heroId, params.specialRegiments));
  const hasFlag = Boolean(getHeroAssignedStrategicFlag(params.heroId, params.strategicFlags));
  const hasWarArt = Boolean(getHeroAssignedWarArt(params.heroId, params.warArts));
  const hasCommandSeal = Boolean(getHeroAssignedCommandSeal(params.heroId, params.commandSeals));

  const count = ([hasRegiment, hasFlag, hasWarArt, hasCommandSeal].filter(Boolean).length as
    | 0
    | 1
    | 2
    | 3
    | 4);

  if (count >= 4) {
    return {
      equippedCount: 4,
      tier: 3,
      tierLabel: '사대신기 천명 공명',
      tierHanja: '四大神器 天命共鳴',
      hasRegiment,
      hasFlag,
      hasWarArt,
      hasCommandSeal,
      summary: '공·책 +20% · 방·병력 +18% · 치명 +8% · 피격 -8% · 개전 SP +20',
      bonuses: {
        atkPct: 20,
        magPct: 20,
        defPct: 18,
        hpPct: 18,
        critBonus: 8,
        dmgTakenReductionPct: 8,
        startSp: 20,
      },
    };
  }
  if (count === 3) {
    return {
      equippedCount: 3,
      tier: 2,
      tierLabel: '삼위일체 진세',
      tierHanja: '三位一體 陣勢',
      hasRegiment,
      hasFlag,
      hasWarArt,
      hasCommandSeal,
      summary: '공·책·방·병력 +12% · 치명 +4% · 피격 -4% · 개전 SP +12',
      bonuses: {
        atkPct: 12,
        magPct: 12,
        defPct: 12,
        hpPct: 12,
        critBonus: 4,
        dmgTakenReductionPct: 4,
        startSp: 12,
      },
    };
  }
  if (count === 2) {
    return {
      equippedCount: 2,
      tier: 1,
      tierLabel: '쌍신기 호응',
      tierHanja: '雙神器 呼應',
      hasRegiment,
      hasFlag,
      hasWarArt,
      hasCommandSeal,
      summary: '공·책·방·병력 +6% · 개전 SP +6',
      bonuses: {
        atkPct: 6,
        magPct: 6,
        defPct: 6,
        hpPct: 6,
        critBonus: 0,
        dmgTakenReductionPct: 0,
        startSp: 6,
      },
    };
  }
  return {
    equippedCount: count,
    tier: 0,
    tierLabel: count === 1 ? '단일 신기 장착 (2종부터 공명)' : '신기 미장착',
    tierHanja: '未共鳴',
    hasRegiment,
    hasFlag,
    hasWarArt,
    hasCommandSeal,
    summary: '병종·군기·서책·도작 중 2종 이상 장착 시 공명 발동',
    bonuses: {
      atkPct: 0,
      magPct: 0,
      defPct: 0,
      hpPct: 0,
      critBonus: 0,
      dmgTakenReductionPct: 0,
      startSp: 0,
    },
  };
}

// ============================================================
// 장수 성좌 잠재 각성 (Constellations) & 장비 명문 각인 (Inscriptions)
// ============================================================
export const MAX_CONSTELLATION_RANK = 5;

export const CONSTELLATION_PATH_DEFS: Record<
  HeroConstellationPath,
  {
    id: HeroConstellationPath;
    name: string;
    hanja: string;
    roleLabel: string;
    accentColor: string;
    summary: string;
    perRank: {
      coreStr: number;
      coreInt: number;
      coreLdr: number;
      coreAgi: number;
      atkPct: number;
      magPct: number;
      defPct: number;
      hpPct: number;
      critBonus: number;
      evadeBonus: number;
      startSp: number;
    };
  }
> = {
  POJUN: {
    id: 'POJUN',
    name: '파군성',
    hanja: '破軍星',
    roleLabel: '돌파 · 무쌍 · 치명 특화',
    accentColor: '#E55A4A',
    summary: '성좌 1단계당 무력 +2 · 민첩 +1 · 공격 +4% · 치명 +2%',
    perRank: {
      coreStr: 2,
      coreInt: 0,
      coreLdr: 0,
      coreAgi: 1,
      atkPct: 4,
      magPct: 0,
      defPct: 0,
      hpPct: 0,
      critBonus: 2,
      evadeBonus: 0,
      startSp: 1,
    },
  },
  TIANJI: {
    id: 'TIANJI',
    name: '천기성',
    hanja: '天機星',
    roleLabel: '책략 · 지략 · 기력 순환 특화',
    accentColor: '#56D6A7',
    summary: '성좌 1단계당 지력 +2 · 민첩 +1 · 책략 +4% · 회피 +2% · 개전 SP +3',
    perRank: {
      coreStr: 0,
      coreInt: 2,
      coreLdr: 0,
      coreAgi: 1,
      atkPct: 0,
      magPct: 4,
      defPct: 0,
      hpPct: 0,
      critBonus: 1,
      evadeBonus: 2,
      startSp: 3,
    },
  },
  WUQU: {
    id: 'WUQU',
    name: '무곡성',
    hanja: '武曲星',
    roleLabel: '통솔 · 철벽 · 군단 생존 특화',
    accentColor: '#E5B85C',
    summary: '성좌 1단계당 통솔 +2 · 무력 +1 · 방어 +4% · 병력 +4%',
    perRank: {
      coreStr: 1,
      coreInt: 0,
      coreLdr: 2,
      coreAgi: 0,
      atkPct: 0,
      magPct: 0,
      defPct: 4,
      hpPct: 4,
      critBonus: 0,
      evadeBonus: 1,
      startSp: 2,
    },
  },
};

export function getConstellationUpgradeCost(nextRank: number): {
  gold: number;
  fame: number;
  stones: number;
} {
  const r = Math.max(1, Math.min(MAX_CONSTELLATION_RANK, Math.round(nextRank)));
  return {
    gold: 260 * r,
    fame: 35 * r,
    stones: 2 * r,
  };
}

export function getHeroConstellationBonuses(hero: Pick<HeroInstance, 'constellation'>) {
  const rank = Math.max(0, Math.min(MAX_CONSTELLATION_RANK, Math.round(hero.constellation?.rank ?? 0)));
  const path = hero.constellation?.path;
  if (!path || rank <= 0 || !CONSTELLATION_PATH_DEFS[path]) {
    return {
      path: path ?? ('POJUN' as HeroConstellationPath),
      rank: 0,
      coreStr: 0,
      coreInt: 0,
      coreLdr: 0,
      coreAgi: 0,
      atkPct: 0,
      magPct: 0,
      defPct: 0,
      hpPct: 0,
      critBonus: 0,
      evadeBonus: 0,
      startSp: 0,
    };
  }
  const p = CONSTELLATION_PATH_DEFS[path].perRank;
  return {
    path,
    rank,
    coreStr: p.coreStr * rank,
    coreInt: p.coreInt * rank,
    coreLdr: p.coreLdr * rank,
    coreAgi: p.coreAgi * rank,
    atkPct: p.atkPct * rank,
    magPct: p.magPct * rank,
    defPct: p.defPct * rank,
    hpPct: p.hpPct * rank,
    critBonus: p.critBonus * rank,
    evadeBonus: p.evadeBonus * rank,
    startSp: p.startSp * rank,
  };
}

export const ITEM_INSCRIPTION_DEFS: Record<
  ItemInscriptionId,
  {
    id: ItemInscriptionId;
    label: string;
    hanja: string;
    color: string;
    summary: string;
    stats: {
      str?: number;
      int?: number;
      ldr?: number;
      agi?: number;
      atk?: number;
      mag?: number;
      def?: number;
      hp?: number;
      crit?: number;
      evade?: number;
    };
  }
> = {
  MIGHT: {
    id: 'MIGHT',
    label: '패왕 명문',
    hanja: '霸王銘',
    color: '#E55A4A',
    summary: '무력 +2 · 공격력 +18 · 치명 +2%',
    stats: { str: 2, atk: 18, crit: 2 },
  },
  WISDOM: {
    id: 'WISDOM',
    label: '천기 명문',
    hanja: '天機銘',
    color: '#56D6A7',
    summary: '지력 +2 · 책략력 +20 · 치명 +2%',
    stats: { int: 2, mag: 20, crit: 2 },
  },
  BASTION: {
    id: 'BASTION',
    label: '철벽 명문',
    hanja: '鐵壁銘',
    color: '#69B5FF',
    summary: '통솔 +2 · 방어력 +16 · 체력 +90',
    stats: { ldr: 2, def: 16, hp: 90 },
  },
  SWIFT: {
    id: 'SWIFT',
    label: '질풍 명문',
    hanja: '疾風銘',
    color: '#A78BFA',
    summary: '민첩 +3 · 공격 +10 · 회피 +4%',
    stats: { agi: 3, atk: 10, evade: 4 },
  },
  LETHAL: {
    id: 'LETHAL',
    label: '필살 명문',
    hanja: '必殺銘',
    color: '#E5B85C',
    summary: '치명 +5% · 공격 +12 · 책략 +12',
    stats: { crit: 5, atk: 12, mag: 12 },
  },
};

export function getItemInscriptionCost(rarity: Rarity): { gold: number; stones: number } {
  switch (rarity) {
    case 'MYTHIC':
      return { gold: 760, stones: 10 };
    case 'LEGENDARY':
      return { gold: 560, stones: 7 };
    case 'EPIC':
      return { gold: 400, stones: 5 };
    case 'RARE':
      return { gold: 280, stones: 3 };
    default:
      return { gold: 180, stones: 2 };
  }
}

export function getItemInscriptionBonuses(inscription?: ItemInscriptionId) {
  const def = inscription ? ITEM_INSCRIPTION_DEFS[inscription] : undefined;
  return {
    str: def?.stats.str ?? 0,
    int: def?.stats.int ?? 0,
    ldr: def?.stats.ldr ?? 0,
    agi: def?.stats.agi ?? 0,
    atk: def?.stats.atk ?? 0,
    mag: def?.stats.mag ?? 0,
    def: def?.stats.def ?? 0,
    hp: def?.stats.hp ?? 0,
    crit: def?.stats.crit ?? 0,
    evade: def?.stats.evade ?? 0,
  };
}

export function getCitadelReadinessStanceDef(
  stanceId?: CitadelReadinessStanceId
): CitadelReadinessStanceDef {
  return (
    CITADEL_READINESS_STANCES.find((s) => s.id === stanceId) ?? CITADEL_READINESS_STANCES[0]
  );
}

export function computeCitadelStratagemOpBonus(params: {
  opId?: CitadelStratagemOpId | null;
  strategistHero?: HeroInstance;
  buildings?: Partial<Record<BuildingId, number>>;
}): {
  opDef: CitadelStratagemOpDef | null;
  strategistInt: number;
  academyLv: number;
  enemyDebuffPct: number;
  fireDamagePct: number;
  lootBonusPct: number;
  allyStartSpBonus: number;
} {
  const opDef = params.opId
    ? CITADEL_STRATAGEM_OPS.find((o) => o.id === params.opId) ?? null
    : null;
  const tpl = params.strategistHero ? HERO_TEMPLATES[params.strategistHero.id] : undefined;
  const strategistInt = params.strategistHero
    ? (tpl?.baseStats.int ?? 16) +
      Math.floor((params.strategistHero.level - 1) * (tpl?.growthPerLevel.int ?? 1)) +
      (params.strategistHero.allocatedStats.int ?? 0)
    : 15;
  const academyLv = Math.max(0, params.buildings?.war_academy ?? 0);
  const scaleFactor = Math.min(1, Math.max(0, (strategistInt - 16) / 36 + academyLv * 0.08));

  return {
    opDef,
    strategistInt,
    academyLv,
    enemyDebuffPct: Math.round(10 + scaleFactor * 8),
    fireDamagePct: Math.round(12 + scaleFactor * 8),
    lootBonusPct: Math.round(20 + scaleFactor * 12),
    allyStartSpBonus: Math.round(10 + scaleFactor * 10),
  };
}

// ============================================================
// 성채 마구간 (Stable) & 삼국지 명마 스킬 10종 시스템
// ============================================================
export const MAX_HORSE_LEVEL = 10;
export const MAX_HOOF_LEVEL = 5;

export const HORSE_TIER_META: Record<
  HorseTier,
  { label: string; hanja: string; color: string; badgeBg: string; borderColor: string; summary: string }
> = {
  ILMA: {
    label: '일마',
    hanja: '逸馬',
    color: '#60A5FA',
    badgeBg: '#172536',
    borderColor: '#3B82F6',
    summary: '전장 기동과 돌격을 맡는 준마 계열. 일반에서 영웅 등급까지 특훈 진화가 가능합니다.',
  },
  MYEONGMA: {
    label: '명마',
    hanja: '名馬',
    color: '#C084FC',
    badgeBg: '#271A3A',
    borderColor: '#A855F7',
    summary: '옥토끼 등 이름난 명마 계열. 일반 등급에서 영웅 등급(최대 전설)까지 특훈 진화하며 비전 마술을 개방합니다.',
  },
  CHEONMA: {
    label: '천마',
    hanja: '天馬',
    color: '#FBBF24',
    badgeBg: '#34220B',
    borderColor: '#F59E0B',
    summary: '하늘의 영기를 품은 신수 천마. 전용 장수 기승 공명과 전투 사용·호감도 스킬 보상을 제공합니다.',
  },
};

export const HORSE_GRADE_META: Record<HorseGrade, { label: string; color: string; statScale: number }> = {
  NORMAL: { label: '일반', color: '#A8B2C2', statScale: 1.0 },
  FINE: { label: '고급', color: '#4F94D4', statScale: 1.15 },
  RARE: { label: '희귀', color: '#2DD4BF', statScale: 1.3 },
  HEROIC: { label: '영웅', color: '#B277E0', statScale: 1.44 },
  LEGENDARY: { label: '전설', color: '#F5B041', statScale: 1.55 },
};

export const HORSE_BREED_TEMPLATES: {
  breedName: string;
  defaultNames: string[];
  grade: HorseGrade;
  tier: HorseTier;
}[] = [
  { breedName: '서량 일마', defaultNames: ['한혈총', '적풍', '질뢰총'], grade: 'NORMAL', tier: 'ILMA' },
  { breedName: '유주 백마', defaultNames: ['백설', '은풍', '설비총'], grade: 'FINE', tier: 'ILMA' },
  { breedName: '오환 천리마', defaultNames: ['천리풍', '삭풍', '현운'], grade: 'FINE', tier: 'ILMA' },
  { breedName: '강동 철제마', defaultNames: ['청류총', '화풍', '창해'], grade: 'RARE', tier: 'ILMA' },
  { breedName: '월궁 명마', defaultNames: ['옥토끼', '은월옥토'], grade: 'NORMAL', tier: 'MYEONGMA' },
];

export const HORSE_ITEM_DEFS: Record<
  HorseItemType,
  {
    type: HorseItemType;
    name: string;
    price: number;
    bagKey: keyof HorseItemBag;
    summary: string;
    detail: string;
  }
> = {
  HORSE_SUMMON: {
    type: 'HORSE_SUMMON',
    name: '군마 소환패 (마패)',
    price: 300,
    bagKey: 'summonTicket',
    summary: '마구간에서 일마·명마 소환 (마정감 Lv에 따라 확률↑)',
    detail: '역참의 마패를 사용해 일마(일반~희귀) 또는 명마(옥토끼 등)를 마구간에 들입니다.',
  },
  HORSE_FEED: {
    type: 'HORSE_FEED',
    name: '특제 건초 · 말 먹이',
    price: 75,
    bagKey: 'feed',
    summary: '마구간에서 말 경험치 +60 · 호감도 +6',
    detail: '마구간에서 선택된 군마에게 먹이를 주면 경험치 +60과 호감도를 획득합니다.',
  },
  HORSE_HOOF: {
    type: 'HORSE_HOOF',
    name: '강철 편자 · 말굽',
    price: 150,
    bagKey: 'hoof',
    summary: '마구간에서 말굽 +1 단련 (최대 +5강)',
    detail: '강철 말굽(편자)을 교체해 방어·회피·민첩 보너스를 영구 강화하고 +3/+5강에서 이동/관통 보너스를 얻습니다.',
  },
  HORSE_RETRAIN: {
    type: 'HORSE_RETRAIN',
    name: '백락 조교서',
    price: 180,
    bagKey: 'retrainScroll',
    summary: '마구간에서 말의 4개 기본 스킬을 랜덤 재부여',
    detail: '10종의 삼국지 명마 스킬 풀에서 4개의 고유 스킬을 새롭게 랜덤 추첨하여 말에 부여합니다.',
  },
  HORSE_SEONCHO: {
    type: 'HORSE_SEONCHO',
    name: '선초(仙草) · 명마 영약',
    price: 110,
    bagKey: 'seoncho',
    summary: '호감도 +15 · 경험치 +50 · 체력 +35',
    detail: '옥토끼·명마·천마의 기력을 북돋워 호감도를 크게 올리는 약초 먹이입니다.',
  },
  HORSE_CARROT: {
    type: 'HORSE_CARROT',
    name: '황금 당근 · 옥토 특식',
    price: 140,
    bagKey: 'carrot',
    summary: '호감도 +22(명마·옥토끼 +30) · 경험치 +65',
    detail: '옥토끼와 천마가 선초보다 더욱 좋아하는 특식! 특훈 진화에 필요한 호감도를 빠르게 채웁니다.',
  },
  HORSE_DAEBAK_COIN: {
    type: 'HORSE_DAEBAK_COIN',
    name: '대박 동전 · 특훈 주화',
    price: 240,
    bagKey: 'daebakCoin',
    summary: '마굿관 명마·천마 특훈 진화 전용 주화',
    detail: '호감도를 채운 명마·일마를 상위 등급(일반→고급→희귀→영웅→전설)으로 특훈 진화할 때 사용합니다.',
  },
};

export const HORSE_SKILLS: HorseSkillDef[] = [
  {
    id: 'hs_chitu_charge',
    name: '적토 질풍',
    hanja: '赤兎疾風',
    originHorse: '적토마 (여포·관우)',
    category: 'OFFENSE',
    summary: '장수 공격력 +8%, 평지 타일에서 공격 시 피해 +12%',
    bonuses: { atkPct: 8, plainAtkPct: 12 },
  },
  {
    id: 'hs_dilu_leap',
    name: '적로 험지도약',
    hanja: '的盧躍溪',
    originHorse: '적로마 (유비)',
    category: 'MOBILITY',
    summary: '장수 회피 +7%, 숲·산악·강가 등 모든 험지 이동 비용 1 고정',
    bonuses: { evadeBonus: 7, ignoreRoughTerrainMove: true },
  },
  {
    id: 'hs_jueying_phantom',
    name: '절영 무영보',
    hanja: '絕影無影',
    originHorse: '절영 (조조)',
    category: 'MOBILITY',
    summary: '장수 이동력 +1, 민첩(AGI) +3, 회피율 +5%',
    bonuses: { moveBonus: 1, coreAgi: 3, evadeBonus: 5 },
  },
  {
    id: 'hs_feidian_flash',
    name: '조황비전 섬광',
    hanja: '爪黃飛電',
    originHorse: '조황비전 (조조)',
    category: 'OFFENSE',
    summary: '장수 치명타 확률 +8%, 통솔(LDR) +2',
    bonuses: { critBonus: 8, coreLdr: 2 },
  },
  {
    id: 'hs_dahwan_bulwark',
    name: '대완 철갑마',
    hanja: '大宛鐵甲',
    originHorse: '대완 한혈마',
    category: 'DEFENSE',
    summary: '장수 방어력 +9%, 최대 병력(HP) +6%',
    bonuses: { defPct: 9, hpPct: 6 },
  },
  {
    id: 'hs_bailong_mane',
    name: '야조 쇄도',
    hanja: '夜照碎濤',
    originHorse: '야조옥사자 (조운)',
    category: 'OFFENSE',
    summary: '장수 무력(STR) +2, 방어 관통 +10%',
    bonuses: { coreStr: 2, defPiercePct: 10 },
  },
  {
    id: 'hs_wuzhui_cry',
    name: '오추 패왕기',
    hanja: '烏騅霸氣',
    originHorse: '오추마 (항우)',
    category: 'TACTIC',
    summary: '장수 개전 기력(SP) +12, 매 턴 기력(SP) 회복 +4',
    bonuses: { startSp: 12, spPerTurn: 4 },
  },
  {
    id: 'hs_taixu_stratagem',
    name: '백학 팔진보',
    hanja: '白鶴八陣',
    originHorse: '백학 (사마의/책사)',
    category: 'TACTIC',
    summary: '장수 지력(INT) +3, 책략 위력(MAG) +9%',
    bonuses: { coreInt: 3, magPct: 9 },
  },
  {
    id: 'hs_sanguo_vital',
    name: '선혈 구주혼',
    hanja: '鮮血救主',
    originHorse: '구주 명마',
    category: 'DEFENSE',
    summary: '장수 공격 명중 시 최대 병력 5% 회복, 피격 피해 -4%',
    bonuses: { lifestealPct: 5, dmgTakenReductionPct: 4 },
  },
  {
    id: 'hs_breeze_counter',
    name: '천리 역습각',
    hanja: '千里逆襲',
    originHorse: '화류·절진마',
    category: 'OFFENSE',
    summary: '장수 반격 피해 +18%, 치명타 확률 +4%',
    bonuses: { counterDmgPct: 18, critBonus: 4 },
  },
];

export const HORSE_EVOLUTION_SKILLS: HorseSkillDef[] = [
  {
    id: 'hs_evo_biyeon',
    name: '비연',
    hanja: '飛燕',
    originHorse: '명마 특훈 비전',
    category: 'MOBILITY',
    summary: '회피율 +4%, 민첩(AGI) +2',
    bonuses: { evadeBonus: 4, coreAgi: 2 },
  },
  {
    id: 'hs_evo_jilhaeng',
    name: '질행',
    hanja: '疾行',
    originHorse: '명마 특훈 비전',
    category: 'MOBILITY',
    summary: '개전 기력(SP) +8, 이동력 +1, 치명타 +3%',
    bonuses: { startSp: 8, moveBonus: 1, critBonus: 3 },
  },
  {
    id: 'hs_evo_dolwi',
    name: '돌위',
    hanja: '突圍',
    originHorse: '명마 특훈 비전',
    category: 'DEFENSE',
    summary: '공격력 +5%, 방어 관통 +6%, 피격 피해 -3%',
    bonuses: { atkPct: 5, defPiercePct: 6, dmgTakenReductionPct: 3 },
  },
  {
    id: 'hs_evo_dappa',
    name: '답파',
    hanja: '踏破',
    originHorse: '명마 특훈 비전',
    category: 'MOBILITY',
    summary: '모든 험지 이동 비용 1 고정, 평지 피해 +6%, 회피 +3%',
    bonuses: { ignoreRoughTerrainMove: true, plainAtkPct: 6, evadeBonus: 3 },
  },
  {
    id: 'hs_evo_chisa',
    name: '치사',
    hanja: '致死',
    originHorse: '명마 특훈 비전',
    category: 'OFFENSE',
    summary: '치명타 확률 +5%, 치명타 피해 +10%, 무력(STR) +2',
    bonuses: { critBonus: 5, critDmgPct: 10, coreStr: 2 },
  },
  {
    id: 'hs_evo_ganggung',
    name: '강궁',
    hanja: '強弓',
    originHorse: '옥토·천마 명궁 특훈',
    category: 'OFFENSE',
    summary: '장수 공격력 +6%, 방어 관통 +6%, 치명타 피해 +8%',
    bonuses: { atkPct: 6, defPiercePct: 6, critDmgPct: 8 },
  },
  {
    id: 'hs_evo_bunsa',
    name: '분사',
    hanja: '噴射',
    originHorse: '옥토·천마 연사 특훈',
    category: 'TACTIC',
    summary: '매 턴 기력(SP) +3, 공격력 +4%, 치명타 +3%',
    bonuses: { spPerTurn: 3, atkPct: 4, critBonus: 3 },
  },
  {
    id: 'hs_evo_cheonma_soar',
    name: '천마비상',
    hanja: '天馬飛翔',
    originHorse: '최초의 천마 · 옥토천마',
    category: 'TACTIC',
    summary: '무·지·통·민 +2, 공·책·방·병 +6%, 개전 기력 +10, 험지 돌파',
    bonuses: {
      coreStr: 2,
      coreInt: 2,
      coreLdr: 2,
      coreAgi: 2,
      atkPct: 6,
      magPct: 6,
      defPct: 6,
      hpPct: 6,
      startSp: 10,
      ignoreRoughTerrainMove: true,
    },
  },
];

export const HORSE_ALL_SKILLS: HorseSkillDef[] = [...HORSE_SKILLS, ...HORSE_EVOLUTION_SKILLS];

export const HORSE_SKILL_MAP: Record<string, HorseSkillDef> = Object.fromEntries(
  HORSE_ALL_SKILLS.map((s) => [s.id, s])
);

export interface HorseEvolutionStepSpec {
  fromGrade: HorseGrade;
  toGrade: HorseGrade;
  requiredAffinity: number;
  daebakCoinCost: number;
  goldFallbackCost: number;
  nextShinhaeng: number;
  nextGwanhaeng: number;
  grantSkillIds: string[];
  label: string;
}

export const HORSE_EVOLUTION_STEP_SPECS: HorseEvolutionStepSpec[] = [
  {
    fromGrade: 'NORMAL',
    toGrade: 'FINE',
    requiredAffinity: 30,
    daebakCoinCost: 60,
    goldFallbackCost: 200,
    nextShinhaeng: 2,
    nextGwanhaeng: 1,
    grantSkillIds: ['hs_evo_biyeon', 'hs_evo_jilhaeng', 'hs_evo_dolwi'],
    label: '일반 → 고급 특훈',
  },
  {
    fromGrade: 'FINE',
    toGrade: 'RARE',
    requiredAffinity: 50,
    daebakCoinCost: 140,
    goldFallbackCost: 380,
    nextShinhaeng: 4,
    nextGwanhaeng: 2,
    grantSkillIds: ['hs_evo_biyeon', 'hs_evo_jilhaeng', 'hs_evo_dolwi', 'hs_evo_dappa', 'hs_evo_chisa'],
    label: '고급 → 희귀 특훈',
  },
  {
    fromGrade: 'RARE',
    toGrade: 'HEROIC',
    requiredAffinity: 80,
    daebakCoinCost: 260,
    goldFallbackCost: 640,
    nextShinhaeng: 6,
    nextGwanhaeng: 4,
    grantSkillIds: [
      'hs_evo_biyeon',
      'hs_evo_jilhaeng',
      'hs_evo_dolwi',
      'hs_evo_dappa',
      'hs_evo_chisa',
      'hs_evo_ganggung',
      'hs_evo_bunsa',
    ],
    label: '희귀 → 영웅 각성 특훈',
  },
  {
    fromGrade: 'HEROIC',
    toGrade: 'LEGENDARY',
    requiredAffinity: 120,
    daebakCoinCost: 420,
    goldFallbackCost: 1100,
    nextShinhaeng: 8,
    nextGwanhaeng: 6,
    grantSkillIds: [
      'hs_evo_biyeon',
      'hs_evo_jilhaeng',
      'hs_evo_dolwi',
      'hs_evo_dappa',
      'hs_evo_chisa',
      'hs_evo_ganggung',
      'hs_evo_bunsa',
      'hs_evo_cheonma_soar',
    ],
    label: '영웅 → 전설(천마 승천)',
  },
];

export interface HorseAffinityRewardTier {
  id: string;
  requiredAffinity: number;
  requiredBattleUses?: number;
  title: string;
  summary: string;
  rewards: {
    daebakCoin?: number;
    seoncho?: number;
    carrot?: number;
    feed?: number;
    hoof?: number;
    retrainScroll?: number;
    summonTicket?: number;
    gold?: number;
  };
  unlocksCombatSkillId?: string;
}

export const HORSE_AFFINITY_REWARD_TIERS: HorseAffinityRewardTier[] = [
  {
    id: 'aff_30',
    requiredAffinity: 30,
    requiredBattleUses: 1,
    title: '호감도 30 · 첫 교감',
    summary: '대박 동전 +80 · 특제 건초 +2 (천마 시 국의 전용 [천마 강궁·파갑시] 개방)',
    rewards: { daebakCoin: 80, feed: 2 },
    unlocksCombatSkillId: 'hrs_cheonma_ganggung',
  },
  {
    id: 'aff_60',
    requiredAffinity: 60,
    requiredBattleUses: 2,
    title: '호감도 60 · 혈통 각성',
    summary: '대박 동전 +140 · 선초 +3 · 황금 당근 +3 · 강철 편자 +2',
    rewards: { daebakCoin: 140, seoncho: 3, carrot: 3, hoof: 2 },
  },
  {
    id: 'aff_100',
    requiredAffinity: 100,
    requiredBattleUses: 3,
    title: '호감도 100 · 인마일체',
    summary: '대박 동전 +200 · 명마 소환패 +1 · 각인석 +2 (천마 시 [천마 분사·만노천우] 보상 해금)',
    rewards: { daebakCoin: 200, summonTicket: 1, retrainScroll: 2 },
    unlocksCombatSkillId: 'hrs_cheonma_bunsa',
  },
  {
    id: 'aff_150',
    requiredAffinity: 150,
    requiredBattleUses: 5,
    title: '호감도 150 · 천하제일 명마',
    summary: '대박 동전 +320 · 황금 당근 +5 · 강철 편자 +3 · 은화 +500',
    rewards: { daebakCoin: 320, carrot: 5, hoof: 3, gold: 500 },
  },
];

export function getHorseRequiredExp(level: number): number {
  const lv = Math.max(1, Math.min(MAX_HORSE_LEVEL, Math.round(level || 1)));
  return 60 + (lv - 1) * 40;
}

export function rollRandomHorseSkillIds(count = 4, rng: () => number = Math.random): string[] {
  const pool = HORSE_SKILLS.map((s) => s.id);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

export function resolveHorseTier(
  horse?: Partial<Pick<HorseInstance, 'tier' | 'grade' | 'templateId' | 'exclusiveHeroId'>> | null
): HorseTier {
  if (!horse) return 'ILMA';
  if (horse.tier === 'ILMA' || horse.tier === 'MYEONGMA' || horse.tier === 'CHEONMA') {
    return horse.tier;
  }
  if (horse.templateId === 'horse_cheonma_juyi' || horse.exclusiveHeroId) return 'CHEONMA';
  if (horse.templateId === 'horse_oktokki' || horse.grade === 'LEGENDARY') return 'MYEONGMA';
  return 'ILMA';
}

export function createOktokkiHorse(opts?: {
  id?: string;
  grade?: HorseGrade;
  assignedHeroId?: string;
  rng?: () => number;
}): HorseInstance {
  const rng = opts?.rng ?? Math.random;
  return {
    id: opts?.id ?? `horse_oktokki_${Date.now()}_${Math.floor(rng() * 10000)}`,
    name: '옥토끼',
    breedName: '월궁 명마',
    tier: 'MYEONGMA',
    templateId: 'horse_oktokki',
    grade: opts?.grade ?? 'NORMAL',
    level: 1,
    exp: 0,
    hoofLevel: 0,
    skillIds: ['hs_jueying_phantom', 'hs_dilu_leap', 'hs_feidian_flash', 'hs_bailong_mane'],
    unlockedSkillIds: ['hs_evo_biyeon', 'hs_evo_jilhaeng'],
    affinity: 20,
    evolutionStage: 0,
    shinhaeng: 0,
    gwanhaeng: 0,
    stamina: 100,
    mood: 90,
    ...(opts?.assignedHeroId ? { assignedHeroId: opts.assignedHeroId } : {}),
  };
}

export function createFirstCheonmaHorse(opts?: {
  id?: string;
  assignedHeroId?: string;
  affinity?: number;
  battleUses?: number;
  rng?: () => number;
}): HorseInstance {
  const rng = opts?.rng ?? Math.random;
  const affinity = opts?.affinity ?? 50;
  const battleUses = opts?.battleUses ?? 0;
  const unlockedCombatSkillIds = ['hrs_cheonma_ganggung'];
  if (affinity >= 100 || battleUses >= 3) {
    unlockedCombatSkillIds.push('hrs_cheonma_bunsa');
  }
  return {
    id: opts?.id ?? `horse_cheonma_juyi_${Date.now()}_${Math.floor(rng() * 10000)}`,
    name: '옥토천마(玉兎天馬)',
    breedName: '최초의 천마 · 선등신구',
    tier: 'CHEONMA',
    templateId: 'horse_cheonma_juyi',
    exclusiveHeroId: 'juyi',
    grade: 'LEGENDARY',
    level: 1,
    exp: 0,
    hoofLevel: 0,
    skillIds: ['hs_chitu_charge', 'hs_bailong_mane', 'hs_feidian_flash', 'hs_wuzhui_cry'],
    unlockedSkillIds: [
      'hs_evo_biyeon',
      'hs_evo_jilhaeng',
      'hs_evo_dolwi',
      'hs_evo_dappa',
      'hs_evo_chisa',
      'hs_evo_ganggung',
      'hs_evo_bunsa',
      'hs_evo_cheonma_soar',
    ],
    unlockedCombatSkillIds,
    affinity,
    evolutionStage: 4,
    shinhaeng: 6,
    gwanhaeng: 4,
    battleUses,
    claimedAffinityRewards: [],
    stamina: 100,
    mood: 100,
    ...(opts?.assignedHeroId ? { assignedHeroId: opts.assignedHeroId } : {}),
  };
}

export function createRandomBasicHorse(opts?: {
  id?: string;
  name?: string;
  breedName?: string;
  tier?: HorseTier;
  grade?: HorseGrade;
  assignedHeroId?: string;
  rng?: () => number;
}): HorseInstance {
  const rng = opts?.rng ?? Math.random;
  const ilmaTemplates = HORSE_BREED_TEMPLATES.filter((t) => t.tier === 'ILMA');
  const tpl = ilmaTemplates[Math.floor(rng() * ilmaTemplates.length)] ?? HORSE_BREED_TEMPLATES[0];
  const pickName = tpl.defaultNames[Math.floor(rng() * tpl.defaultNames.length)] ?? '서량 준마';
  return {
    id: opts?.id ?? `horse_${Date.now()}_${Math.floor(rng() * 100000)}`,
    name: opts?.name ?? pickName,
    breedName: opts?.breedName ?? tpl.breedName,
    tier: opts?.tier ?? 'ILMA',
    grade: opts?.grade ?? 'NORMAL',
    level: 1,
    exp: 0,
    hoofLevel: 0,
    skillIds: rollRandomHorseSkillIds(4, rng),
    unlockedSkillIds: ['hs_evo_biyeon', 'hs_evo_jilhaeng'],
    affinity: 10,
    evolutionStage: 0,
    shinhaeng: 0,
    gwanhaeng: 0,
    ...(opts?.assignedHeroId ? { assignedHeroId: opts.assignedHeroId } : {}),
  };
}

/**
 * 개선된 마굿관 소환:
 * 기존처럼 일반 군마만 나오지 않고, 일마(고급~희귀)와 명마(옥토끼 등)까지 마정감 레벨에 비례해 쉽게 획득 가능
 */
export function summonHorseFromStable(
  royalStableLevel = 0,
  rng: () => number = Math.random
): HorseInstance {
  const lv = Math.max(0, Math.round(royalStableLevel));
  const myeongmaChance = Math.min(0.32, 0.14 + lv * 0.04);
  const rareIlmaChance = Math.min(0.35, 0.2 + lv * 0.03);
  const fineIlmaChance = 0.38;
  const roll = rng();

  if (roll < myeongmaChance) {
    // 명마 옥토끼는 일반~고급 등급으로 소환되어 영웅 등급까지 특훈 진화 가능
    const startGrade: HorseGrade = rng() < 0.35 ? 'FINE' : 'NORMAL';
    return createOktokkiHorse({ grade: startGrade, rng });
  }
  if (roll < myeongmaChance + rareIlmaChance) {
    return createRandomBasicHorse({ tier: 'ILMA', grade: 'RARE', rng });
  }
  if (roll < myeongmaChance + rareIlmaChance + fineIlmaChance) {
    return createRandomBasicHorse({ tier: 'ILMA', grade: 'FINE', rng });
  }
  return createRandomBasicHorse({ tier: 'ILMA', grade: 'NORMAL', rng });
}

export function getHorseEvolutionPreview(horse: HorseInstance): {
  canEvolve: boolean;
  isMaxForTier: boolean;
  reason?: string;
  tier: HorseTier;
  currentGrade: HorseGrade;
  nextGrade: HorseGrade | null;
  currentShinhaeng: number;
  nextShinhaeng: number;
  currentGwanhaeng: number;
  nextGwanhaeng: number;
  currentSkills: string[];
  nextSkills: string[];
  newlyUnlockedSkills: string[];
  currentAffinity: number;
  requiredAffinity: number;
  daebakCoinCost: number;
  goldFallbackCost: number;
  transformsToCheonma: boolean;
} {
  const tier = resolveHorseTier(horse);
  const currentShinhaeng = horse.shinhaeng ?? 0;
  const currentGwanhaeng = horse.gwanhaeng ?? 0;
  const currentAffinity = horse.affinity ?? 0;
  const currentSkills = Array.from(
    new Set(
      (horse.unlockedSkillIds && horse.unlockedSkillIds.length > 0
        ? horse.unlockedSkillIds
        : ['hs_evo_biyeon', 'hs_evo_jilhaeng']
      ).filter((id) => Boolean(HORSE_SKILL_MAP[id]))
    )
  );

  // 일마는 일반 -> 고급 -> 희귀 -> 영웅까지 진화 가능
  // 명마(옥토끼 등)는 일반 -> 고급 -> 희귀 -> 영웅 -> 전설(천마 승천)까지 진화 가능
  if (tier === 'CHEONMA' || horse.grade === 'LEGENDARY') {
    return {
      canEvolve: false,
      isMaxForTier: true,
      reason: '최고 경지(전설 · 천마)에 도달했습니다.',
      tier,
      currentGrade: horse.grade,
      nextGrade: null,
      currentShinhaeng,
      nextShinhaeng: currentShinhaeng,
      currentGwanhaeng,
      nextGwanhaeng: currentGwanhaeng,
      currentSkills,
      nextSkills: currentSkills,
      newlyUnlockedSkills: [],
      currentAffinity,
      requiredAffinity: 0,
      daebakCoinCost: 0,
      goldFallbackCost: 0,
      transformsToCheonma: false,
    };
  }
  if (tier === 'ILMA' && horse.grade === 'HEROIC') {
    return {
      canEvolve: false,
      isMaxForTier: true,
      reason: '일마 계통 최고 등급(영웅)에 도달했습니다.',
      tier,
      currentGrade: horse.grade,
      nextGrade: null,
      currentShinhaeng,
      nextShinhaeng: currentShinhaeng,
      currentGwanhaeng,
      nextGwanhaeng: currentGwanhaeng,
      currentSkills,
      nextSkills: currentSkills,
      newlyUnlockedSkills: [],
      currentAffinity,
      requiredAffinity: 0,
      daebakCoinCost: 0,
      goldFallbackCost: 0,
      transformsToCheonma: false,
    };
  }

  const spec = HORSE_EVOLUTION_STEP_SPECS.find((s) => s.fromGrade === horse.grade);
  if (!spec) {
    return {
      canEvolve: false,
      isMaxForTier: true,
      reason: '더 이상 진화할 수 없습니다.',
      tier,
      currentGrade: horse.grade,
      nextGrade: null,
      currentShinhaeng,
      nextShinhaeng: currentShinhaeng,
      currentGwanhaeng,
      nextGwanhaeng: currentGwanhaeng,
      currentSkills,
      nextSkills: currentSkills,
      newlyUnlockedSkills: [],
      currentAffinity,
      requiredAffinity: 0,
      daebakCoinCost: 0,
      goldFallbackCost: 0,
      transformsToCheonma: false,
    };
  }

  const nextSkills = Array.from(new Set([...currentSkills, ...spec.grantSkillIds]));
  const newlyUnlockedSkills = nextSkills.filter((id) => !currentSkills.includes(id));
  const transformsToCheonma = tier === 'MYEONGMA' && spec.toGrade === 'LEGENDARY';

  return {
    canEvolve: currentAffinity >= spec.requiredAffinity,
    isMaxForTier: false,
    ...(currentAffinity < spec.requiredAffinity
      ? { reason: `호감도가 ${spec.requiredAffinity} 이상 필요합니다. (현재 ${currentAffinity})` }
      : {}),
    tier,
    currentGrade: horse.grade,
    nextGrade: spec.toGrade,
    currentShinhaeng,
    nextShinhaeng: Math.max(currentShinhaeng, spec.nextShinhaeng),
    currentGwanhaeng,
    nextGwanhaeng: Math.max(currentGwanhaeng, spec.nextGwanhaeng),
    currentSkills,
    nextSkills,
    newlyUnlockedSkills,
    currentAffinity,
    requiredAffinity: spec.requiredAffinity,
    daebakCoinCost: spec.daebakCoinCost,
    goldFallbackCost: spec.goldFallbackCost,
    transformsToCheonma,
  };
}

export function evolveHorseSpecialTraining(
  horse: HorseInstance,
  options?: {
    daebakCoin?: number;
    gold?: number;
  }
): {
  ok: boolean;
  reason?: string;
  nextHorse: HorseInstance;
  daebakCoinSpent: number;
  goldSpent: number;
  transformsToCheonma: boolean;
} {
  const preview = getHorseEvolutionPreview(horse);
  if (!preview.nextGrade || preview.isMaxForTier) {
    return {
      ok: false,
      reason: preview.reason ?? '더 이상 진화할 수 없습니다.',
      nextHorse: horse,
      daebakCoinSpent: 0,
      goldSpent: 0,
      transformsToCheonma: false,
    };
  }
  if (!preview.canEvolve) {
    return {
      ok: false,
      reason: preview.reason,
      nextHorse: horse,
      daebakCoinSpent: 0,
      goldSpent: 0,
      transformsToCheonma: false,
    };
  }
  const coinHave = options?.daebakCoin ?? 0;
  const goldHave = options?.gold ?? 0;
  let daebakCoinSpent = 0;
  let goldSpent = 0;
  if (coinHave >= preview.daebakCoinCost) {
    daebakCoinSpent = preview.daebakCoinCost;
  } else if (goldHave >= preview.goldFallbackCost) {
    goldSpent = preview.goldFallbackCost;
  } else {
    return {
      ok: false,
      reason: `대박 동전 ${preview.daebakCoinCost}개(또는 은화 ${preview.goldFallbackCost})가 필요합니다.`,
      nextHorse: horse,
      daebakCoinSpent: 0,
      goldSpent: 0,
      transformsToCheonma: false,
    };
  }

  const transformsToCheonma = preview.transformsToCheonma;
  const nextHorse: HorseInstance = {
    ...horse,
    tier: transformsToCheonma ? 'CHEONMA' : preview.tier,
    ...(transformsToCheonma
      ? {
          name: '옥토천마(玉兎天馬)',
          breedName: '최초의 천마 · 선등신구',
          templateId: 'horse_cheonma_juyi',
          exclusiveHeroId: 'juyi',
          unlockedCombatSkillIds: Array.from(
            new Set([...(horse.unlockedCombatSkillIds ?? []), 'hrs_cheonma_ganggung', 'hrs_cheonma_bunsa'])
          ),
        }
      : {}),
    grade: preview.nextGrade,
    evolutionStage: Math.max((horse.evolutionStage ?? 0) + 1, 1),
    shinhaeng: preview.nextShinhaeng,
    gwanhaeng: preview.nextGwanhaeng,
    unlockedSkillIds: preview.nextSkills,
    mood: 100,
    stamina: 100,
  };

  return {
    ok: true,
    nextHorse,
    daebakCoinSpent,
    goldSpent,
    transformsToCheonma,
  };
}

export function feedHorseSpecialSnack(
  horse: HorseInstance,
  snackType: 'SEONCHO' | 'CARROT'
): { nextHorse: HorseInstance; affinityGain: number; expGain: number } {
  const tier = resolveHorseTier(horse);
  const isOktokkiOrCheonma =
    horse.templateId === 'horse_oktokki' ||
    horse.templateId === 'horse_cheonma_juyi' ||
    horse.name.includes('옥토') ||
    tier === 'MYEONGMA' ||
    tier === 'CHEONMA';
  const affinityGain =
    snackType === 'CARROT' ? (isOktokkiOrCheonma ? 30 : 22) : 15;
  const expGain = snackType === 'CARROT' ? 65 : 50;
  const fed = feedHorse(horse, expGain);
  return {
    nextHorse: {
      ...fed,
      affinity: Math.min(300, (horse.affinity ?? 0) + affinityGain),
      stamina: Math.min(100, (horse.stamina ?? 100) + (snackType === 'CARROT' ? 45 : 35)),
      mood: Math.min(100, (horse.mood ?? 80) + (snackType === 'CARROT' ? 20 : 15)),
    },
    affinityGain,
    expGain,
  };
}

export function claimHorseAffinityReward(
  horse: HorseInstance,
  tierId: string
): {
  ok: boolean;
  reason?: string;
  nextHorse: HorseInstance;
  rewardTier?: HorseAffinityRewardTier;
} {
  const spec = HORSE_AFFINITY_REWARD_TIERS.find((t) => t.id === tierId);
  if (!spec) {
    return { ok: false, reason: '존재하지 않는 호감도 보상 단계입니다.', nextHorse: horse };
  }
  const claimed = horse.claimedAffinityRewards ?? [];
  if (claimed.includes(tierId)) {
    return { ok: false, reason: '이미 수령한 호감도 보상입니다.', nextHorse: horse };
  }
  const curAff = horse.affinity ?? 0;
  const curUses = horse.battleUses ?? 0;
  const condMet =
    curAff >= spec.requiredAffinity ||
    (typeof spec.requiredBattleUses === 'number' && curUses >= spec.requiredBattleUses);
  if (!condMet) {
    return {
      ok: false,
      reason: `호감도 ${spec.requiredAffinity}${
        spec.requiredBattleUses ? ` 또는 출전 ${spec.requiredBattleUses}회` : ''
      } 달성이 필요합니다.`,
      nextHorse: horse,
    };
  }
  const horseTier = resolveHorseTier(horse);
  const nextCombatSkills =
    spec.unlocksCombatSkillId && horseTier === 'CHEONMA'
      ? Array.from(new Set([...(horse.unlockedCombatSkillIds ?? []), spec.unlocksCombatSkillId]))
      : horse.unlockedCombatSkillIds ?? [];

  return {
    ok: true,
    nextHorse: {
      ...horse,
      claimedAffinityRewards: [...claimed, tierId],
      ...(nextCombatSkills.length > 0 ? { unlockedCombatSkillIds: nextCombatSkills } : {}),
    },
    rewardTier: spec,
  };
}

/**
 * 전투 종료 시 출전 장수가 기승한 군마의 경험치·호감도·천마 사용 횟수 및 전용 스킬 보상 갱신
 */
export function recordHorseBattleParticipation(
  horses: HorseInstance[],
  deployedHeroIds: string[],
  victory: boolean
): {
  nextHorses: HorseInstance[];
  newlyUnlockedCombatSkills: { horseName: string; heroId: string; skillId: string }[];
  earnedDaebakCoins: number;
} {
  if (!Array.isArray(horses) || horses.length === 0 || deployedHeroIds.length === 0) {
    return { nextHorses: horses ?? [], newlyUnlockedCombatSkills: [], earnedDaebakCoins: 0 };
  }
  const heroSet = new Set(deployedHeroIds);
  const newlyUnlockedCombatSkills: { horseName: string; heroId: string; skillId: string }[] = [];
  let earnedDaebakCoins = 0;

  const nextHorses = horses.map((h) => {
    if (!h.assignedHeroId || !heroSet.has(h.assignedHeroId)) return h;
    const tier = resolveHorseTier(h);
    const expGain = victory ? 30 : 12;
    const affGain = victory ? 14 : 6;
    const fed = feedHorse(h, expGain);
    const nextUses = (h.battleUses ?? 0) + 1;
    const nextAffinity = Math.min(300, (h.affinity ?? 0) + affGain);

    if (victory) {
      earnedDaebakCoins += tier === 'CHEONMA' ? 35 : tier === 'MYEONGMA' ? 22 : 12;
    }

    const prevCombat = new Set(h.unlockedCombatSkillIds ?? []);
    if (tier === 'CHEONMA' && (!h.exclusiveHeroId || h.assignedHeroId === h.exclusiveHeroId)) {
      if (!prevCombat.has('hrs_cheonma_ganggung')) {
        prevCombat.add('hrs_cheonma_ganggung');
        newlyUnlockedCombatSkills.push({
          horseName: h.name,
          heroId: h.assignedHeroId,
          skillId: 'hrs_cheonma_ganggung',
        });
      }
      if ((nextUses >= 2 || nextAffinity >= 80) && !prevCombat.has('hrs_cheonma_bunsa')) {
        prevCombat.add('hrs_cheonma_bunsa');
        newlyUnlockedCombatSkills.push({
          horseName: h.name,
          heroId: h.assignedHeroId,
          skillId: 'hrs_cheonma_bunsa',
        });
      }
    }

    return {
      ...fed,
      affinity: nextAffinity,
      battleUses: nextUses,
      ...(prevCombat.size > 0 ? { unlockedCombatSkillIds: Array.from(prevCombat) } : {}),
    };
  });

  return { nextHorses, newlyUnlockedCombatSkills, earnedDaebakCoins };
}

/**
 * 천마/전용말 기승 시 장수에게 즉시 부여되는 전투 액티브 스킬 목록 반환
 */
export function getHeroHorseGrantedSkillIds(
  horse?: Pick<
    HorseInstance,
    'tier' | 'templateId' | 'exclusiveHeroId' | 'unlockedCombatSkillIds' | 'battleUses' | 'affinity'
  > | null,
  heroId?: string
): string[] {
  if (!horse) return [];
  const tier = resolveHorseTier(horse);
  if (tier !== 'CHEONMA') return [];
  if (horse.exclusiveHeroId && heroId && horse.exclusiveHeroId !== heroId) {
    return [];
  }
  const out = new Set<string>(horse.unlockedCombatSkillIds ?? []);
  // 국의(juyi)가 천마 옥토천마에 기승 시 1차 전용 스킬은 즉시 사용 가능
  if (!horse.exclusiveHeroId || horse.exclusiveHeroId === heroId) {
    out.add('hrs_cheonma_ganggung');
    if ((horse.battleUses ?? 0) >= 2 || (horse.affinity ?? 0) >= 80) {
      out.add('hrs_cheonma_bunsa');
    }
  }
  return Array.from(out);
}

export function normalizeHorseItems(bag?: Partial<HorseItemBag> | null): HorseItemBag {
  return {
    feed: Math.max(0, Math.round(bag?.feed ?? 2)),
    hoof: Math.max(0, Math.round(bag?.hoof ?? 1)),
    summonTicket: Math.max(0, Math.round(bag?.summonTicket ?? 1)),
    retrainScroll: Math.max(0, Math.round(bag?.retrainScroll ?? 1)),
    seoncho: Math.max(0, Math.round(bag?.seoncho ?? 3)),
    carrot: Math.max(0, Math.round(bag?.carrot ?? 3)),
    daebakCoin: Math.max(0, Math.round(bag?.daebakCoin ?? 120)),
  };
}

export function normalizeHorses(
  horses?: HorseInstance[] | null,
  validHeroIds?: Set<string>
): HorseInstance[] {
  if (!Array.isArray(horses) || horses.length === 0) return [];
  const seenHeroIds = new Set<string>();
  const seenIds = new Set<string>();
  const out: HorseInstance[] = [];

  for (let idx = 0; idx < horses.length; idx++) {
    const h = horses[idx];
    if (!h || typeof h !== 'object') continue;
    let id = typeof h.id === 'string' && h.id.trim() ? h.id.trim() : `horse_migrated_${idx}`;
    if (seenIds.has(id)) id = `${id}_${idx}`;
    seenIds.add(id);

    const validSkills = Array.isArray(h.skillIds)
      ? Array.from(new Set(h.skillIds.filter((sid) => Boolean(HORSE_SKILL_MAP[sid]))))
      : [];
    while (validSkills.length < 4) {
      const nextPool = HORSE_SKILLS.filter((s) => !validSkills.includes(s.id));
      if (nextPool.length === 0) break;
      validSkills.push(nextPool[0].id);
    }

    const validUnlockedSkills = Array.isArray(h.unlockedSkillIds)
      ? Array.from(new Set(h.unlockedSkillIds.filter((sid) => Boolean(HORSE_SKILL_MAP[sid]))))
      : ['hs_evo_biyeon', 'hs_evo_jilhaeng'];

    let assigned =
      typeof h.assignedHeroId === 'string' && h.assignedHeroId.trim().length > 0
        ? h.assignedHeroId.trim()
        : undefined;
    if (assigned && validHeroIds && !validHeroIds.has(assigned)) {
      assigned = undefined;
    }
    if (assigned && seenHeroIds.has(assigned)) {
      assigned = undefined;
    }
    if (assigned) seenHeroIds.add(assigned);

    const grade: HorseGrade =
      h.grade && HORSE_GRADE_META[h.grade] ? h.grade : 'NORMAL';
    const tier = resolveHorseTier({
      tier: h.tier,
      grade,
      templateId: h.templateId,
      exclusiveHeroId: h.exclusiveHeroId,
    });

    out.push({
      id,
      name: typeof h.name === 'string' && h.name.trim() ? h.name.trim() : '준마',
      breedName: typeof h.breedName === 'string' && h.breedName.trim() ? h.breedName.trim() : '서량 일마',
      tier,
      ...(h.templateId ? { templateId: h.templateId } : {}),
      ...(h.exclusiveHeroId ? { exclusiveHeroId: h.exclusiveHeroId } : {}),
      grade,
      level: Math.max(1, Math.min(MAX_HORSE_LEVEL, Math.round(h.level || 1))),
      exp: Math.max(0, Math.round(h.exp || 0)),
      hoofLevel: Math.max(0, Math.min(MAX_HOOF_LEVEL, Math.round(h.hoofLevel || 0))),
      skillIds: validSkills.slice(0, 4),
      unlockedSkillIds: validUnlockedSkills,
      ...(Array.isArray(h.unlockedCombatSkillIds) && h.unlockedCombatSkillIds.length > 0
        ? { unlockedCombatSkillIds: Array.from(new Set(h.unlockedCombatSkillIds)) }
        : tier === 'CHEONMA'
        ? { unlockedCombatSkillIds: ['hrs_cheonma_ganggung'] }
        : {}),
      stamina: typeof h.stamina === 'number' ? Math.max(0, Math.min(100, Math.round(h.stamina))) : 100,
      mood: typeof h.mood === 'number' ? Math.max(0, Math.min(100, Math.round(h.mood))) : 80,
      affinity: typeof h.affinity === 'number' ? Math.max(0, Math.min(300, Math.round(h.affinity))) : 10,
      evolutionStage:
        typeof h.evolutionStage === 'number'
          ? Math.max(0, Math.min(4, Math.round(h.evolutionStage)))
          : grade === 'LEGENDARY'
          ? 4
          : grade === 'HEROIC'
          ? 3
          : grade === 'RARE'
          ? 2
          : grade === 'FINE'
          ? 1
          : 0,
      shinhaeng: typeof h.shinhaeng === 'number' ? Math.max(0, Math.round(h.shinhaeng)) : 0,
      gwanhaeng: typeof h.gwanhaeng === 'number' ? Math.max(0, Math.round(h.gwanhaeng)) : 0,
      battleUses: typeof h.battleUses === 'number' ? Math.max(0, Math.round(h.battleUses)) : 0,
      ...(Array.isArray(h.claimedAffinityRewards) ? { claimedAffinityRewards: h.claimedAffinityRewards } : {}),
      drillBonuses: {
        atk: Math.max(0, Math.min(10, Math.round(h.drillBonuses?.atk ?? 0))),
        def: Math.max(0, Math.min(10, Math.round(h.drillBonuses?.def ?? 0))),
        spd: Math.max(0, Math.min(10, Math.round(h.drillBonuses?.spd ?? 0))),
      },
      tack: {
        saddleLv: Math.max(0, Math.min(5, Math.round(h.tack?.saddleLv ?? 0))),
        bardingLv: Math.max(0, Math.min(5, Math.round(h.tack?.bardingLv ?? 0))),
        stirrupLv: Math.max(0, Math.min(5, Math.round(h.tack?.stirrupLv ?? 0))),
      },
      ...(assigned ? { assignedHeroId: assigned } : {}),
    });
  }
  return out;
}

export function getHeroAssignedHorse(
  heroId: string,
  horses?: HorseInstance[]
): HorseInstance | undefined {
  if (!heroId || !Array.isArray(horses)) return undefined;
  return horses.find((h) => h.assignedHeroId === heroId);
}

export function getHeroHorseBonuses(
  horse?: Pick<
    HorseInstance,
    | 'grade'
    | 'tier'
    | 'exclusiveHeroId'
    | 'level'
    | 'hoofLevel'
    | 'skillIds'
    | 'unlockedSkillIds'
    | 'shinhaeng'
    | 'gwanhaeng'
    | 'drillBonuses'
    | 'tack'
    | 'mood'
    | 'stamina'
  > | null,
  horsePowerBonusPct = 0,
  riderHeroId?: string
): {
  coreStr: number;
  coreInt: number;
  coreLdr: number;
  coreAgi: number;
  atkPct: number;
  magPct: number;
  defPct: number;
  hpPct: number;
  critBonus: number;
  critDmgPct: number;
  evadeBonus: number;
  defPiercePct: number;
  counterDmgPct: number;
  dmgTakenReductionPct: number;
  plainAtkPct: number;
  lifestealPct: number;
  spPerTurn: number;
  startSp: number;
  moveBonus: number;
  ignoreRoughTerrainMove: boolean;
} {
  const out = {
    coreStr: 0,
    coreInt: 0,
    coreLdr: 0,
    coreAgi: 0,
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    critDmgPct: 0,
    evadeBonus: 0,
    defPiercePct: 0,
    counterDmgPct: 0,
    dmgTakenReductionPct: 0,
    plainAtkPct: 0,
    lifestealPct: 0,
    spPerTurn: 0,
    startSp: 0,
    moveBonus: 0,
    ignoreRoughTerrainMove: false,
  };
  if (!horse) return out;

  const lv = Math.max(1, Math.min(MAX_HORSE_LEVEL, Math.round(horse.level || 1)));
  const hoofLv = Math.max(0, Math.min(MAX_HOOF_LEVEL, Math.round(horse.hoofLevel || 0)));
  const gradeMult = HORSE_GRADE_META[horse.grade ?? 'NORMAL']?.statScale ?? 1.0;

  // 말 레벨 성장 기본 지원 스탯 (Lv.1 공방 +2%·체력 +3%, 레벨당 공·방 +1.3%·체력 +1.7%)
  out.atkPct += Math.round((2 + (lv - 1) * 1.3) * gradeMult);
  out.defPct += Math.round((2 + (lv - 1) * 1.3) * gradeMult);
  out.hpPct += Math.round((3 + (lv - 1) * 1.7) * gradeMult);
  if (lv >= 5) out.coreAgi += 1;
  if (lv >= 10) {
    out.coreStr += 1;
    out.coreLdr += 1;
  }

  // 말굽(편자) 단련 보너스 (+0~+5)
  if (hoofLv > 0) {
    out.evadeBonus += hoofLv * 2;
    out.defPct += hoofLv * 2;
    out.coreAgi += Math.ceil(hoofLv / 2);
    if (hoofLv >= 3) out.defPiercePct += 4;
    if (hoofLv >= 5) out.moveBonus += 1;
  }

  // 특훈 신행 / 관행 보너스 (밸런스 상한 적용)
  const shinhaeng = horse.shinhaeng ?? 0;
  const gwanhaeng = horse.gwanhaeng ?? 0;
  if (shinhaeng > 0) {
    out.evadeBonus += shinhaeng;
    out.coreAgi += Math.floor(shinhaeng / 2);
    if (shinhaeng >= 6) out.moveBonus += 1;
  }
  if (gwanhaeng > 0) {
    out.defPiercePct += Number((gwanhaeng * 1.5).toFixed(1));
    out.atkPct += Math.round(gwanhaeng * 1.5);
    out.critBonus += Math.floor(gwanhaeng * 0.75);
  }

  // 집중 조련(공격/방어/민첩) & 3종 마구(안장/마갑/등자)
  const drills = horse.drillBonuses;
  if (drills) {
    out.atkPct += (drills.atk ?? 0) * 1.5;
    out.defPct += (drills.def ?? 0) * 1.5;
    out.evadeBonus += (drills.spd ?? 0) * 0.8;
    out.coreAgi += Math.floor((drills.spd ?? 0) / 3);
  }
  const tack = horse.tack;
  if (tack) {
    out.atkPct += (tack.saddleLv ?? 0) * 3;
    out.critBonus += Number(((tack.saddleLv ?? 0) * 1.5).toFixed(1));
    out.defPct += (tack.bardingLv ?? 0) * 3;
    out.hpPct += (tack.bardingLv ?? 0) * 3;
    out.defPiercePct += (tack.stirrupLv ?? 0) * 2;
    if ((tack.stirrupLv ?? 0) >= 5) out.moveBonus += 1;
  }
  if ((horse.mood ?? 80) >= 85) {
    out.atkPct += 2;
    out.defPct += 2;
  }

  // 기본 4개 + 특훈 진화로 개방된 마필 스킬 보너스 합산
  const allSkillIds = Array.from(new Set([...(horse.skillIds ?? []), ...(horse.unlockedSkillIds ?? [])]));
  for (const sid of allSkillIds) {
    const def = HORSE_SKILL_MAP[sid];
    if (!def) continue;
    const b = def.bonuses;
    out.coreStr += b.coreStr ?? 0;
    out.coreInt += b.coreInt ?? 0;
    out.coreLdr += b.coreLdr ?? 0;
    out.coreAgi += b.coreAgi ?? 0;
    out.atkPct += b.atkPct ?? 0;
    out.magPct += b.magPct ?? 0;
    out.defPct += b.defPct ?? 0;
    out.hpPct += b.hpPct ?? 0;
    out.critBonus += b.critBonus ?? 0;
    out.critDmgPct += b.critDmgPct ?? 0;
    out.evadeBonus += b.evadeBonus ?? 0;
    out.defPiercePct += b.defPiercePct ?? 0;
    out.counterDmgPct += b.counterDmgPct ?? 0;
    out.dmgTakenReductionPct += b.dmgTakenReductionPct ?? 0;
    out.plainAtkPct += b.plainAtkPct ?? 0;
    out.lifestealPct += b.lifestealPct ?? 0;
    out.spPerTurn += b.spPerTurn ?? 0;
    out.startSp += b.startSp ?? 0;
    out.moveBonus += b.moveBonus ?? 0;
    if (b.ignoreRoughTerrainMove) out.ignoreRoughTerrainMove = true;
  }

  // 천마 · 전용 장수(국의 juyi) 기승 전용 공명 보너스
  const isCheonma = horse.tier === 'CHEONMA';
  if (
    isCheonma &&
    riderHeroId &&
    (!horse.exclusiveHeroId || horse.exclusiveHeroId === riderHeroId)
  ) {
    out.atkPct += 10;
    out.defPiercePct += 8;
    out.critBonus += 5;
    out.critDmgPct += 10;
    out.moveBonus += 1;
    out.startSp += 8;
  }

  // 마필 보너스 과도 누적 방지 상한 (일마·명마 vs 천마 계급 격차 유지)
  out.moveBonus = Math.min(isCheonma ? 3 : 2, out.moveBonus);
  out.defPiercePct = Math.min(isCheonma ? 35 : 28, Math.round(out.defPiercePct));
  out.critBonus = Math.min(isCheonma ? 28 : 22, Number(out.critBonus.toFixed(1)));
  out.evadeBonus = Math.min(isCheonma ? 28 : 24, Math.round(out.evadeBonus));
  out.critDmgPct = Math.min(isCheonma ? 32 : 24, out.critDmgPct);

  if (horsePowerBonusPct > 0) {
    const scale = 1 + horsePowerBonusPct / 100;
    out.atkPct = Math.round(out.atkPct * scale);
    out.magPct = Math.round(out.magPct * scale);
    out.defPct = Math.round(out.defPct * scale);
    out.hpPct = Math.round(out.hpPct * scale);
  }

  return out;
}

export function feedHorse(horse: HorseInstance, expGain = 60): HorseInstance {
  let lv = Math.max(1, Math.min(MAX_HORSE_LEVEL, horse.level));
  let exp = Math.max(0, horse.exp) + Math.max(0, expGain);
  while (lv < MAX_HORSE_LEVEL) {
    const req = getHorseRequiredExp(lv);
    if (exp >= req) {
      exp -= req;
      lv += 1;
    } else {
      break;
    }
  }
  if (lv >= MAX_HORSE_LEVEL) {
    exp = 0;
  }
  return {
    ...horse,
    level: lv,
    exp,
    affinity: Math.min(300, (horse.affinity ?? 0) + 6),
  };
}

export function upgradeHorseHoof(horse: HorseInstance): {
  ok: boolean;
  reason?: string;
  nextHorse: HorseInstance;
} {
  if (horse.hoofLevel >= MAX_HOOF_LEVEL) {
    return { ok: false, reason: '이미 최대 말굽 강화(+5)에 도달했습니다.', nextHorse: horse };
  }
  return {
    ok: true,
    nextHorse: {
      ...horse,
      hoofLevel: horse.hoofLevel + 1,
    },
  };
}

export function retrainHorseSkills(
  horse: HorseInstance,
  rng: () => number = Math.random
): HorseInstance {
  return {
    ...horse,
    skillIds: rollRandomHorseSkillIds(4, rng),
  };
}

export function assignHorseToHero(
  horses: HorseInstance[],
  horseId: string,
  heroId: string | undefined
): HorseInstance[] {
  return horses.map((h) => {
    if (h.id === horseId) {
      if (!heroId) {
        const { assignedHeroId: _removed, ...rest } = h;
        return rest;
      }
      return { ...h, assignedHeroId: heroId };
    }
    if (heroId && h.assignedHeroId === heroId) {
      const { assignedHeroId: _removed, ...rest } = h;
      return rest;
    }
    return h;
  });
}

export function calculateHeroCoreAndDerived(
  hero: HeroInstance,
  inventory: InventoryItem[],
  buildings?: Partial<Record<BuildingId, number>>,
  options?: {
    formationId?: FormationId;
    formationLevel?: number;
    row?: 'FRONT' | 'BACK';
    collectionBonuses?: CollectionEvaluation['bonuses'];
    squadCritBonus?: number;
    squadAtkPct?: number;
    squadMagPct?: number;
    squadDefPct?: number;
    squadHpPct?: number;
    roster?: Record<string, HeroInstance>;
    bonds?: Record<string, BondState>;
    deployedIds?: string[];
    activeCitadelEdicts?: CitadelEdictId[];
    specialRegiments?: Record<string, SpecialRegimentState>;
    strategicFlags?: Record<string, StrategicFlagState>;
    warArts?: Record<string, WarArtState>;
    commandSeals?: Record<string, CommandSealState>;
    readinessStanceId?: CitadelReadinessStanceId;
    horses?: HorseInstance[];
    citadelGovernance?: CitadelGovernanceOptions;
    masterTreasures?: MasterTreasureInstance[];
    equippedMasterTreasures?: Partial<Record<MasterTreasureSlotId, string>>;
    rpgTraitLevels?: Partial<Record<RpgTraitId, number>>;
    heroStatShopLevels?: Partial<Record<HeroStatShopKey, number>>;
    familyUnionBonuses?: {
      atkPct: number;
      magPct: number;
      defPct: number;
      hpPct: number;
      critRatePct: number;
      critDmgPct: number;
      evadePct: number;
      magDef: number;
      dmgReductionPct: number;
      stunAccuracyPct: number;
      stunResistPct: number;
      defPiercePct?: number;
      bossDmgPct?: number;
      expBonusPct?: number;
    };
    trainingBattlefieldBuffId?: TrainingBattlefieldBuffId;
    activeTrainingSupplyId?: TrainingSupplyId | null;
    formationWeaponLevels?: Partial<Record<FormationWeaponId, number>>;
    formationWeaponGeuksal?: Partial<Record<FormationWeaponId, boolean>>;
    formationGrades?: Partial<Record<FormationId, FormationGradeTier>>;
    diplomacyBonuses?: DiplomacyActiveBonuses;
    expeditionRationMode?: ExpeditionRationMode;
    food?: number;
    masterEmblems?: Record<string, MasterEmblemState>;
    specialTalismans?: Record<string, SpecialTalismanState>;
    sacredRelics?: Partial<Record<SacredRelicId, SacredRelicState>>;
    threeExcellencies?: ThreeExcellenciesState;
    formationDoctrineStates?: Partial<Record<FormationId, FormationDoctrineProgress>>;
    battleScope?: 'TRAINING' | 'GLOBAL';
    trainingGlobalUnlocks?: TrainingGlobalUnlocks;
    unlockedFormations?: FormationId[];
    formationLevels?: Partial<Record<FormationId, number>>;
    nationalPolicyId?: NationalPolicyId;
    nationalMilitary?: NationalMilitaryState;
    paladinSanctuary?: PaladinSanctuaryState;
    destinySoul?: Parameters<typeof computeDestinySoulRingOwnerPassive>[0]['soulState'];
    petBonuses?: {
      atkPct?: number;
      magPct?: number;
      defPct?: number;
      hpPct?: number;
      critBonus?: number;
      critDmgPct?: number;
      evadeBonus?: number;
      magDef?: number;
      dmgReductionPct?: number;
    };
    jinhaeChangryongUpgraded?: boolean;
    unifiedCollectionBonuses?: UnifiedBonusSummary;
  }
): {
  core: CoreStats;
  derived: DerivedStats;
  castleBuffs: GlobalCastleBuffs;
  rivalSynergy: HeroRivalSynergyResult;
} {
  const tpl = HERO_TEMPLATES[hero.id];
  const activeTroopClass = getHeroActiveTroopClass(hero, inventory);
  const cls = TROOP_CLASSES[activeTroopClass] ?? TROOP_CLASSES.spearman;
  const castleBuffs = getCastleGlobalBuffs(buildings, options?.citadelGovernance);
  const unifiedCol = options?.unifiedCollectionBonuses;
  const rivalSynergy = getHeroRivalSynergies(
    hero.id,
    options?.roster,
    options?.bonds,
    options?.deployedIds,
    unifiedCol?.completedBondPairs
  );
  const edicts = new Set(options?.activeCitadelEdicts ?? []);
  const edictAtkPct = edicts.has('WAR_FURY') ? 15 : 0;
  const edictMagPct = edicts.has('WAR_FURY') ? 15 : 0;
  const edictCritBonus = edicts.has('WAR_FURY') ? 6 : 0;
  const edictDefPct = edicts.has('IRON_GUARD') ? 18 : 0;
  const edictHpPct = edicts.has('IRON_GUARD') ? 12 : 0;
  const edictMove = edicts.has('SWIFT_MARCH') ? 1 : 0;

  const assignedReg = getHeroAssignedSpecialRegiment(hero.id, options?.specialRegiments);
  const regTotals = assignedReg?.bonuses.totals ?? {};
  const assignedFlag = getHeroAssignedStrategicFlag(hero.id, options?.strategicFlags);
  const flagTotals = assignedFlag?.bonuses.totals ?? {};
  const flagAffixSummary = assignedFlag?.state.unlocked
    ? summarizeSuppressionAffixes(
        assignedFlag.state.randomAffixes ?? [],
        Boolean(assignedFlag.state.extremeAwakened)
      )
    : null;
  const assignedWarArt = getHeroAssignedWarArt(hero.id, options?.warArts);
  const artTotals = assignedWarArt?.bonuses.totals ?? {};
  const assignedSeal = getHeroAssignedCommandSeal(hero.id, options?.commandSeals);
  const sealTotals = assignedSeal?.bonuses.totals ?? {};
  const sealAffixSummary = assignedSeal?.state.unlocked
    ? summarizeSuppressionAffixes(
        assignedSeal.state.randomAffixes ?? [],
        Boolean(assignedSeal.state.extremeAwakened)
      )
    : null;
  const transBonuses = getTranscendentAwakeningBonuses(hero.transcendentAwakening);
  const domesticGrowthActive = Boolean(
    hero.domesticProfile &&
      ((hero.domesticProfile.polBonus ?? 0) > 0 ||
        (hero.domesticProfile.chrBonus ?? 0) > 0 ||
        (hero.domesticProfile.jobLevel ?? 1) > 1 ||
        Boolean(hero.domesticProfile.jobId))
  );
  const domesticStats = domesticGrowthActive ? getHeroDomesticStats(hero) : null;
  const domesticAtkMagPct = domesticGrowthActive
    ? Math.min(12, Math.floor(((hero.domesticProfile?.jobLevel ?? 1) - 1) * 1.5) + Math.floor((hero.domesticProfile?.polBonus ?? 0) / 4))
    : 0;
  const domesticMagDefBonus = domesticStats
    ? Math.min(24, Math.floor(Math.max(0, domesticStats.pol - 50) / 5) + (hero.domesticProfile?.polBonus ?? 0))
    : 0;
  const domesticCritBonus = domesticGrowthActive
    ? Math.min(6, Math.floor((hero.domesticProfile?.chrBonus ?? 0) / 3))
    : 0;
  const nationalMilMods =
    options?.nationalMilitary || options?.nationalPolicyId
      ? getNationalMilitaryCombatModifiers({
          nationalMilitary: options?.nationalMilitary,
          nationalPolicyId: options?.nationalPolicyId,
          food: options?.food,
        })
      : null;
  const legionResonance = evaluateLegionResonance({
    heroId: hero.id,
    specialRegiments: options?.specialRegiments,
    strategicFlags: options?.strategicFlags,
    warArts: options?.warArts,
    commandSeals: options?.commandSeals,
  });
  const resBonuses = legionResonance.bonuses;
  const constellationBonuses = getHeroConstellationBonuses(hero);
  const paladinBonuses = getPaladinSanctuaryBonuses(options?.paladinSanctuary, hero.id);
  const destinyRingPassive = computeDestinySoulRingOwnerPassive({
    heroId: hero.id,
    inventory,
    soulState: options?.destinySoul,
  });

  const stanceDef = getCitadelReadinessStanceDef(
    options?.readinessStanceId ?? options?.citadelGovernance?.readinessStanceId
  );
  const assignedHorse = getHeroAssignedHorse(hero.id, options?.horses);
  const horseBonuses = getHeroHorseBonuses(assignedHorse, castleBuffs.horsePowerPct ?? 0, hero.id);
  const fwBonuses = getArmyFormationWeaponBonuses(
    options?.formationWeaponLevels,
    options?.formationId,
    options?.formationWeaponGeuksal
  );
  const dipBonuses = options?.diplomacyBonuses;
  const rationMods = options?.expeditionRationMode
    ? getExpeditionRationModifiers(options.expeditionRationMode, options.food)
    : null;
  const masterTreasureEval = isMasterEligibleHero(hero.id)
    ? evaluateMasterTreasureLoadout(options?.masterTreasures, options?.equippedMasterTreasures)
    : null;
  const mtStats = masterTreasureEval?.totals;
  const mtRes = masterTreasureEval?.resonanceBonuses;

  const battleScope: 'TRAINING' | 'GLOBAL' = options?.battleScope ?? 'TRAINING';
  const allowRpgTraits =
    battleScope === 'TRAINING' || Boolean(options?.trainingGlobalUnlocks?.rpgTraitsGlobal);
  const allowStatShop =
    battleScope === 'TRAINING' || Boolean(options?.trainingGlobalUnlocks?.statShopGlobal);
  const rpgTotals = getArmyRpgTraitTotals(allowRpgTraits ? options?.rpgTraitLevels : undefined);
  const statShopLv = (allowStatShop ? options?.heroStatShopLevels : undefined) ?? {};
  const getShopAmt = (k: HeroStatShopKey) => {
    const def = HERO_STAT_SHOP_ITEMS.find((i) => i.key === k);
    return (statShopLv[k] ?? 0) * (def?.perLevelAmount ?? 0);
  };
  const unionBonuses = options?.familyUnionBonuses;
  const tbBuff = options?.trainingBattlefieldBuffId
    ? TRAINING_BATTLEFIELD_BUFFS[options.trainingBattlefieldBuffId]
    : undefined;
  const supBuff = options?.activeTrainingSupplyId
    ? TRAINING_SUPPLIES[options.activeTrainingSupplyId]
    : undefined;

  const promotionTier = hero.promotionTier ?? 0;
  const promoCrit = getPromotionCritBonus(promotionTier);
  const { capped: trainedCore } = getHeroBaseTrainedStats(hero, activeTroopClass);
  const orbStats = getHeroOrbBonusStats(hero);
  const trainingAttrBonus = getHeroTrainingAttrBonusForScope(hero, battleScope);
  const trainedWithOrbs: CoreStats = {
    str: trainedCore.str + orbStats.str + trainingAttrBonus.str,
    int: trainedCore.int + orbStats.int + trainingAttrBonus.int,
    ldr: trainedCore.ldr + orbStats.ldr + trainingAttrBonus.ldr,
    agi: trainedCore.agi + orbStats.agi + trainingAttrBonus.agi,
  };

  const elemBonusPct = getElementMasteryBonusPct(hero.elementLevel ?? 1);
  const emblemSummary = isMasterEligibleHero(hero.id)
    ? getHeroMasterEmblemsSummary(hero.id, options?.masterEmblems)
    : null;
  const emblemTotals = emblemSummary?.totals ?? {};
  const talismanTotals = options?.specialTalismans
    ? getArmySpecialTalismanTotals(options.specialTalismans)
    : null;
  const relicTotals = options?.sacredRelics
    ? getArmySacredRelicTotals(options.sacredRelics)
    : null;
  const gongsunBonuses = getGongsunMasterDerivedBonuses(
    hero,
    activeTroopClass,
    trainedWithOrbs,
    emblemSummary?.woundedReturnBonusPct ?? 0
  );
  const passiveBonuses = getHeroPassiveSkillBonuses(hero, inventory, battleScope);
  const guojiaRejuv = evaluateGuojiaRegimentRejuvenation(hero, inventory, options?.specialRegiments);
  const equipSetEval = evaluateEquipmentSetResonance(hero, inventory);
  const effectiveThreeExcellencies =
    options?.threeExcellencies ?? options?.citadelGovernance?.threeExcellencies;
  const samgongEval = effectiveThreeExcellencies
    ? evaluateThreeExcellencies(
        effectiveThreeExcellencies,
        options?.roster ?? options?.citadelGovernance?.roster
      )
    : null;
  const attrKeywordBonus = getHeroAttrKeywordBonusStats(hero);
  const rankOnlyBonuses = getRankOnlyMasterBonuses(hero);
  const effectiveFormationTier = options?.formationId
    ? Math.max(
        options.formationLevel ?? 1,
        getEffectiveHeroFormationTierForScope(
          hero,
          options.formationId,
          options.unlockedFormations ?? [options.formationId],
          options.formationLevels ?? {},
          battleScope
        )
      )
    : options?.formationLevel ?? 1;
  const effectiveFormationLevelsForDoc: Partial<Record<FormationId, number>> | undefined =
    options?.formationId
      ? { ...(options.formationLevels ?? {}), [options.formationId]: effectiveFormationTier }
      : options?.formationLevels;
  const docBonus =
    options?.formationId && options?.formationDoctrineStates
      ? getFormationDoctrineComputed(
          options.formationId,
          options.formationDoctrineStates,
          effectiveFormationLevelsForDoc
        )
      : null;

  const core: CoreStats = {
    str:
      trainedWithOrbs.str +
      attrKeywordBonus.str +
      (cls.statBonuses.str ?? 0) +
      castleBuffs.str +
      rivalSynergy.coreBonus +
      (regTotals.coreStr ?? 0) +
      (flagTotals.coreStr ?? 0) +
      (artTotals.coreStr ?? 0) +
      (sealTotals.coreStr ?? 0) +
      Math.round(emblemTotals.coreStr ?? 0) +
      constellationBonuses.coreStr +
      horseBonuses.coreStr +
      (mtStats?.str ?? 0) +
      passiveBonuses.str +
      transBonuses.coreAll +
      paladinBonuses.coreStr +
      getShopAmt('STR') +
      Math.round(relicTotals?.coreStr ?? 0) +
      (unifiedCol?.coreStr ?? 0),
    int:
      trainedWithOrbs.int +
      attrKeywordBonus.int +
      (cls.statBonuses.int ?? 0) +
      castleBuffs.int +
      rivalSynergy.coreBonus +
      (regTotals.coreInt ?? 0) +
      (flagTotals.coreInt ?? 0) +
      (artTotals.coreInt ?? 0) +
      (sealTotals.coreInt ?? 0) +
      Math.round(emblemTotals.coreInt ?? 0) +
      constellationBonuses.coreInt +
      horseBonuses.coreInt +
      (mtStats?.int ?? 0) +
      passiveBonuses.int +
      transBonuses.coreAll +
      getShopAmt('INT') +
      gongsunBonuses.lyujunIntBonus +
      Math.round(relicTotals?.coreInt ?? 0) +
      (unifiedCol?.coreInt ?? 0),
    ldr:
      trainedWithOrbs.ldr +
      attrKeywordBonus.ldr +
      (cls.statBonuses.ldr ?? 0) +
      castleBuffs.ldr +
      rivalSynergy.coreBonus +
      (regTotals.coreLdr ?? 0) +
      (flagTotals.coreLdr ?? 0) +
      (artTotals.coreLdr ?? 0) +
      (sealTotals.coreLdr ?? 0) +
      Math.round(emblemTotals.coreLdr ?? 0) +
      constellationBonuses.coreLdr +
      horseBonuses.coreLdr +
      (mtStats?.ldr ?? 0) +
      passiveBonuses.ldr +
      transBonuses.coreAll +
      paladinBonuses.coreLdr +
      getShopAmt('LDR') +
      Math.round(relicTotals?.coreLdr ?? 0) +
      (unifiedCol?.coreLdr ?? 0),
    agi:
      trainedWithOrbs.agi +
      attrKeywordBonus.agi +
      (cls.statBonuses.agi ?? 0) +
      castleBuffs.agi +
      rivalSynergy.coreBonus +
      (regTotals.coreAgi ?? 0) +
      (flagTotals.coreAgi ?? 0) +
      (artTotals.coreAgi ?? 0) +
      (sealTotals.coreAgi ?? 0) +
      Math.round(emblemTotals.coreAgi ?? 0) +
      constellationBonuses.coreAgi +
      horseBonuses.coreAgi +
      (mtStats?.agi ?? 0) +
      passiveBonuses.agi +
      transBonuses.coreAll +
      getShopAmt('AGI') +
      Math.round(relicTotals?.coreAgi ?? 0) +
      (unifiedCol?.coreAgi ?? 0),
  };

  // 생활 의복 · 거처 가구 · 일시적 생활 요리/약주 버프 반영
  const clothDef = hero.equippedClothingId ? getCatalogItem(hero.equippedClothingId) : undefined;
  const furnDef = hero.equippedFurnishingId ? getCatalogItem(hero.equippedFurnishingId) : undefined;
  if (clothDef?.statBonuses) {
    core.str += clothDef.statBonuses.str ?? 0;
    core.int += clothDef.statBonuses.int ?? 0;
    core.ldr += clothDef.statBonuses.ldr ?? 0;
    core.agi += clothDef.statBonuses.agi ?? 0;
  }
  if (furnDef?.statBonuses) {
    core.str += furnDef.statBonuses.str ?? 0;
    core.int += furnDef.statBonuses.int ?? 0;
    core.ldr += furnDef.statBonuses.ldr ?? 0;
    core.agi += furnDef.statBonuses.agi ?? 0;
  }
  const activeDay = options?.citadelGovernance?.day ?? 1;
  const lifestyleBuffActive =
    hero.lifestyleBuff && activeDay <= hero.lifestyleBuff.expiresDay ? hero.lifestyleBuff : null;
  const lifeAtkPct = (clothDef?.useEffect?.atkPctBuff ?? 0) + (lifestyleBuffActive?.atkPct ?? 0);
  const lifeMagPct = (clothDef?.useEffect?.magPctBuff ?? 0) + (lifestyleBuffActive?.magPct ?? 0);
  const lifeDefPct = lifestyleBuffActive?.defPct ?? 0;
  const lifeHpPct = lifestyleBuffActive?.hpPct ?? 0;

  const coreThresholds = computeCoreStatThresholdBonuses(core);

  let bonusAtk =
    gongsunBonuses.archerAtkBonus +
    gongsunBonuses.suyeonhwaAtkBonus +
    gongsunBonuses.lyujunAtkBonus +
    gongsunBonuses.caoxingAtkBonus +
    (cls.family === 'ARCHER' ? rankOnlyBonuses.bowAtkBonus : rankOnlyBonuses.meleeAtkBonus) +
    (docBonus ? (cls.family === 'ARCHER' ? docBonus.bowAtkBonus : docBonus.atkBonus) : 0) +
    (mtStats?.atk ?? 0) +
    trainingAttrBonus.fameLevelBonus * 2 +
    getShopAmt('ATK');
  let bonusMag =
    gongsunBonuses.strategistMagBonus +
    gongsunBonuses.lyujunMagBonus +
    gongsunBonuses.yisunsinMagBonus +
    (mtStats?.mag ?? 0) +
    trainingAttrBonus.fameLevelBonus * 2 +
    getShopAmt('MAG');
  let bonusDef =
    gongsunBonuses.archerDefBonus +
    gongsunBonuses.suyeonhwaDefBonus +
    gongsunBonuses.yisunsinDefBonus +
    (cls.family === 'ARCHER' ? rankOnlyBonuses.bowDefBonus : rankOnlyBonuses.defBonus) +
    (docBonus ? (cls.family === 'ARCHER' ? docBonus.bowDefBonus : docBonus.defBonus) : 0) +
    (mtStats?.def ?? 0) +
    trainingAttrBonus.fameLevelBonus * 2 +
    getShopAmt('DEF');
  let bonusHp =
    (cls.statBonuses.hpBonus ?? 0) +
    castleBuffs.hpFlat +
    gongsunBonuses.zhangliangHpBonus +
    (mtStats?.hp ?? 0) +
    trainingAttrBonus.fameLevelBonus * 18 +
    getShopAmt('HP');
  let bonusCrit =
    (cls.statBonuses.critBonus ?? 0) +
    promoCrit +
    rankOnlyBonuses.critBonus +
    rivalSynergy.critBonus +
    castleBuffs.critBonus +
    edictCritBonus +
    (regTotals.critBonus ?? 0) +
    (flagTotals.critBonus ?? 0) +
    (artTotals.critBonus ?? 0) +
    (sealTotals.critBonus ?? 0) +
    (emblemTotals.critBonus ?? 0) +
    (talismanTotals?.critBonus ?? 0) +
    (relicTotals?.critBonus ?? 0) +
    resBonuses.critBonus +
    constellationBonuses.critBonus +
    stanceDef.critBonus +
    horseBonuses.critBonus +
    (mtStats?.crit ?? 0) +
    (mtRes?.critBonus ?? 0) +
    rpgTotals.critRatePct +
    fwBonuses.critBonus +
    (unionBonuses?.critRatePct ?? 0) +
    (tbBuff?.critBonus ?? 0) +
    (supBuff?.critBonus ?? 0) +
    (guojiaRejuv.active ? 8 : 0) +
    equipSetEval.bonuses.critBonus +
    (samgongEval?.armyBonuses.critBonus ?? 0) +
    transBonuses.critBonus +
    domesticCritBonus +
    paladinBonuses.critBonus +
    destinyRingPassive.critRate +
    (unifiedCol?.critBonus ?? 0);
  let bonusMove =
    edictMove +
    (regTotals.moveBonus ?? 0) +
    (flagTotals.moveBonus ?? 0) +
    (artTotals.moveBonus ?? 0) +
    (sealTotals.moveBonus ?? 0) +
    Math.round(emblemTotals.moveBonus ?? 0) +
    stanceDef.moveBonus +
    horseBonuses.moveBonus +
    (mtStats?.move ?? 0) +
    (tbBuff?.moveBonus ?? 0) +
    (guojiaRejuv.active ? 1 : 0);

  // Apply aptitude bonus (+2 core class synergy if S)
  const apt = tpl.aptitude[cls.family];
  if (apt === 'S') {
    core.str += 2;
    core.int += 2;
    core.ldr += 2;
  }

  const techMobilityLv = options?.citadelGovernance?.strategyTechLevels?.tech_tac_mobility ?? 0;
  let bonusEvade =
    techMobilityLv * 4 +
    (flagTotals.evadeBonus ?? 0) +
    (artTotals.evadeBonus ?? 0) +
    (sealTotals.evadeBonus ?? 0) +
    (emblemTotals.evadeBonus ?? 0) +
    (talismanTotals?.evadeBonus ?? 0) +
    (relicTotals?.evadeBonus ?? 0) +
    constellationBonuses.evadeBonus +
    (mtStats?.evade ?? 0) +
    passiveBonuses.evadeBonus +
    rpgTotals.evadePct +
    (unionBonuses?.evadePct ?? 0) +
    (tbBuff?.evadeBonus ?? 0) +
    (supBuff?.evadeBonus ?? 0) +
    gongsunBonuses.suyeonhwaEvadeBonus +
    gongsunBonuses.lyujunEvadeBonus +
    equipSetEval.bonuses.evadeBonus +
    (flagAffixSummary?.statBonuses.evadeBonus ?? 0) +
    (sealAffixSummary?.statBonuses.evadeBonus ?? 0);
  if (techMobilityLv >= 2) {
    bonusMove += 1;
  }
  let equippedWeaponId: string | undefined;
  let equippedArmorId: string | undefined;

  if (hero.id === 'juyi' || hero.activeTraits.includes('growth_sharpshooter')) {
    bonusAtk += hero.level * 4 + promotionTier * 14;
    bonusCrit += Math.min(18, Math.floor(hero.level * 0.8) + promotionTier * 2);
  }

  // 장착한 깃발(TROOP/FLAG), 무기(WEAPON), 방어구(ARMOR), 서적(BOOK), 투구(HELMET), 장갑(GAUNTLET), 배(SHIP), 전마(HORSE), 반지(RING) 반영
  const inventoryById = new Map<string, InventoryItem>();
  for (const invIt of inventory) {
    inventoryById.set(invIt.instanceId, invIt);
  }
  let armorMagDefBonus = 0;
  let mythicCritDmgPct = 0;
  let mythicDefPiercePct = 0;
  let mythicDmgReductionPct = 0;
  let mythicStunResistPct = 0;
  for (const eqSlot of ['TROOP', 'WEAPON', 'ARMOR', 'HELMET', 'GAUNTLET', 'BOOK', 'SHIP', 'HORSE', 'RING', 'FLAG'] as const) {
    const eqInstId = hero.equippedItems?.[eqSlot];
    if (!eqInstId) continue;
    const item = inventoryById.get(eqInstId);
    if (!item) continue;
    if (eqSlot === 'WEAPON') equippedWeaponId = item.templateId;
    if (eqSlot === 'ARMOR') equippedArmorId = item.templateId;
    const st = getItemStatsWithUpgrade(item.templateId, item.upgradeLevel ?? 0);
    const insc = getItemInscriptionBonuses(item.inscription);
    const mb = getMythicSpecialEnhanceBonuses(item.templateId, item.mythicEnhanceLevel ?? 0);
    core.str += (st.str ?? 0) + insc.str + mb.str;
    core.int += (st.int ?? 0) + insc.int + mb.int;
    core.ldr += (st.ldr ?? 0) + insc.ldr + mb.ldr;
    core.agi += (st.agi ?? 0) + insc.agi + mb.agi;
    bonusAtk += (st.atk ?? 0) + insc.atk + mb.atk;
    bonusMag += (st.mag ?? 0) + insc.mag + mb.mag;
    bonusDef += (st.def ?? 0) + insc.def + mb.def;
    bonusHp += (st.hp ?? 0) + insc.hp + mb.hp;
    bonusCrit += (st.crit ?? 0) + insc.crit + mb.crit;
    bonusMove += st.move ?? 0;
    bonusEvade += insc.evade;
    armorMagDefBonus += mb.magDef;
    mythicCritDmgPct += mb.critDmgPct;
    mythicDefPiercePct += mb.defPiercePct;
    mythicDmgReductionPct += mb.dmgReductionPct;
    mythicStunResistPct += mb.stunResistPct;
    if (eqSlot === 'ARMOR' || eqSlot === 'BOOK' || eqSlot === 'RING') {
      armorMagDefBonus += Math.round(((st.def ?? 0) + (st.mag ?? 0)) * 0.18);
    }
    if (item.templateId === 'arm_baekeun_scale') {
      bonusEvade += 8;
    } else if (item.templateId === 'shp_jinhae_changryong') {
      bonusEvade += 12;
      if (eqSlot === 'SHIP' && options?.jinhaeChangryongUpgraded) {
        // 치소 선착장 진해 남목 승급: 병장+10
        bonusAtk += 10;
        bonusDef += 10;
        core.ldr += 6;
      }
    } else if (item.templateId === 'shp_zouge_skiff') {
      bonusEvade += 6;
    } else if (item.templateId === 'shp_flying_dragon_cutter') {
      bonusEvade += 10;
    } else if (item.templateId === 'hrs_dilu_white') {
      bonusEvade += 9;
    } else if (item.templateId === 'hrs_jueying_shadow') {
      bonusEvade += 8;
    } else if (item.templateId === 'hrs_feidian_yellow') {
      bonusEvade += 6;
    } else if (item.templateId === 'hrs_mythic_celestial_dragon') {
      bonusEvade += 10;
    } else if (item.templateId === 'hrs_mythic_chitu_sovereign') {
      bonusEvade += 9;
    } else if (item.templateId === 'hrs_mythic_xuanwu_steed') {
      bonusEvade += 14;
      mythicDmgReductionPct += 12;
      mythicStunResistPct += 25;
    } else if (item.templateId === 'wpn_mythic_yulong_spear') {
      bonusEvade += 10;
    } else if (item.templateId === 'arm_mythic_zhuque_robe') {
      bonusEvade += 10;
      mythicDmgReductionPct += 14;
    } else if (item.templateId === 'arm_mythic_baihu_plate') {
      mythicDmgReductionPct += 18;
    } else if (item.templateId === 'rng_jade_seal_ring') {
      bonusEvade += 5;
    } else if (item.templateId === 'rng_qilin_signet') {
      bonusEvade += 6;
    } else if (item.templateId === 'rng_imperial_dragon_ring') {
      bonusEvade += 8;
    } else if (item.templateId === 'rng_mythic_taiji') {
      bonusEvade += 10;
    }
  }

  const colBonuses = options?.collectionBonuses;
  const formGradeTier: FormationGradeTier =
    options?.formationId && options?.formationGrades?.[options.formationId] === 'GEUK' ? 'GEUK' : 'JIN';
  const fBonus = options?.formationId
    ? getFormationRowBonus(
        options.formationId,
        options.row ?? cls.recommendedRow,
        effectiveFormationTier,
        formGradeTier
      )
    : null;

  const atkMult =
    (cls.statBonuses.atkMult ?? 1) *
    (1 +
      (castleBuffs.atkPct +
        elemBonusPct +
        rivalSynergy.atkPct +
        edictAtkPct +
        (regTotals.atkPct ?? 0) +
        (flagTotals.atkPct ?? 0) +
        (artTotals.atkPct ?? 0) +
        (sealTotals.atkPct ?? 0) +
        (emblemTotals.atkPct ?? 0) +
        (talismanTotals?.atkPct ?? 0) +
        (relicTotals?.atkPct ?? 0) +
        resBonuses.atkPct +
        constellationBonuses.atkPct +
        stanceDef.atkPct +
        horseBonuses.atkPct +
        (mtRes?.atkPct ?? 0) +
        (colBonuses?.atkPct ?? 0) +
        (options?.squadAtkPct ?? 0) +
        passiveBonuses.atkPct +
        fwBonuses.atkPct +
        (dipBonuses?.atkPct ?? 0) +
        (rationMods?.atkPct ?? 0) +
        (unionBonuses?.atkPct ?? 0) +
        (tbBuff?.atkPct ?? 0) +
        (supBuff?.atkPct ?? 0) +
        trainingAttrBonus.expPowerPct +
        equipSetEval.bonuses.atkPct +
        (samgongEval?.armyBonuses.atkPct ?? 0) +
        (flagAffixSummary?.statBonuses.atkPct ?? 0) +
        (sealAffixSummary?.statBonuses.atkPct ?? 0) +
        transBonuses.atkPct +
        domesticAtkMagPct +
        lifeAtkPct +
        paladinBonuses.atkPct +
        destinyRingPassive.atkPct +
        (options?.petBonuses?.atkPct ?? 0) +
        (nationalMilMods?.atkPct ?? 0) +
        coreThresholds.atkPct +
        (unifiedCol?.atkPct ?? 0)) /
        100) *
    (fBonus?.atkMult ?? 1);
  const magMult =
    (cls.statBonuses.magMult ?? 1) *
    (1 +
      (castleBuffs.magPct +
        elemBonusPct +
        rivalSynergy.magPct +
        edictMagPct +
        (regTotals.magPct ?? 0) +
        (flagTotals.magPct ?? 0) +
        (artTotals.magPct ?? 0) +
        (sealTotals.magPct ?? 0) +
        (emblemTotals.magPct ?? 0) +
        (talismanTotals?.magPct ?? 0) +
        (relicTotals?.magPct ?? 0) +
        resBonuses.magPct +
        constellationBonuses.magPct +
        stanceDef.magPct +
        horseBonuses.magPct +
        (mtRes?.magPct ?? 0) +
        (colBonuses?.magPct ?? 0) +
        (options?.squadMagPct ?? 0) +
        passiveBonuses.magPct +
        fwBonuses.magPct +
        (dipBonuses?.magPct ?? 0) +
        (rationMods?.magPct ?? 0) +
        (unionBonuses?.magPct ?? 0) +
        (tbBuff?.magPct ?? 0) +
        (supBuff?.magPct ?? 0) +
        trainingAttrBonus.expPowerPct +
        (guojiaRejuv.active ? 15 : 0) +
        equipSetEval.bonuses.magPct +
        (samgongEval?.armyBonuses.magPct ?? 0) +
        (flagAffixSummary?.statBonuses.magPct ?? 0) +
        (sealAffixSummary?.statBonuses.magPct ?? 0) +
        transBonuses.magPct +
        domesticAtkMagPct +
        lifeMagPct +
        destinyRingPassive.magPct +
        (options?.petBonuses?.magPct ?? 0) +
        (nationalMilMods?.magPct ?? 0) +
        coreThresholds.magPct +
        (unifiedCol?.magPct ?? 0)) /
        100) *
    (fBonus?.magMult ?? 1);
  const defMult =
    (cls.statBonuses.defMult ?? 1) *
    (1 +
      (castleBuffs.defPct +
        elemBonusPct +
        rivalSynergy.defPct +
        edictDefPct +
        (regTotals.defPct ?? 0) +
        (flagTotals.defPct ?? 0) +
        (artTotals.defPct ?? 0) +
        (sealTotals.defPct ?? 0) +
        (emblemTotals.defPct ?? 0) +
        (talismanTotals?.defPct ?? 0) +
        (relicTotals?.defPct ?? 0) +
        resBonuses.defPct +
        constellationBonuses.defPct +
        stanceDef.defPct +
        horseBonuses.defPct +
        (mtRes?.defPct ?? 0) +
        (colBonuses?.defPct ?? 0) +
        (options?.squadDefPct ?? 0) +
        passiveBonuses.defPct +
        fwBonuses.defPct +
        (dipBonuses?.defPct ?? 0) +
        (rationMods?.defPct ?? 0) +
        (unionBonuses?.defPct ?? 0) +
        (tbBuff?.defPct ?? 0) +
        (supBuff?.defPct ?? 0) +
        equipSetEval.bonuses.defPct +
        (samgongEval?.armyBonuses.defPct ?? 0) +
        (flagAffixSummary?.statBonuses.defPct ?? 0) +
        (sealAffixSummary?.statBonuses.defPct ?? 0) +
        transBonuses.defPct +
        lifeDefPct +
        paladinBonuses.defPct +
        destinyRingPassive.defPct +
        (options?.petBonuses?.defPct ?? 0) +
        (nationalMilMods?.defPct ?? 0) +
        coreThresholds.defPct +
        (unifiedCol?.defPct ?? 0)) /
        100) *
    (fBonus?.defMult ?? 1);
  const hpMult =
    (fBonus?.hpMult ?? 1) *
    (1 +
      ((castleBuffs.hpPct ?? 0) +
        (colBonuses?.hpPct ?? 0) +
        edictHpPct +
        (regTotals.hpPct ?? 0) +
        (flagTotals.hpPct ?? 0) +
        (artTotals.hpPct ?? 0) +
        (sealTotals.hpPct ?? 0) +
        (emblemTotals.hpPct ?? 0) +
        (talismanTotals?.hpPct ?? 0) +
        (relicTotals?.hpPct ?? 0) +
        resBonuses.hpPct +
        constellationBonuses.hpPct +
        stanceDef.hpPct +
        horseBonuses.hpPct +
        (mtRes?.hpPct ?? 0) +
        (options?.squadHpPct ?? 0) +
        passiveBonuses.hpPct +
        fwBonuses.hpPct +
        (rationMods?.hpPct ?? 0) +
        (unionBonuses?.hpPct ?? 0) +
        equipSetEval.bonuses.hpPct +
        (samgongEval?.armyBonuses.hpPct ?? 0) +
        (flagAffixSummary?.statBonuses.hpPct ?? 0) +
        (sealAffixSummary?.statBonuses.hpPct ?? 0) +
        transBonuses.hpPct +
        lifeHpPct +
        paladinBonuses.hpPct +
        destinyRingPassive.hpPct +
        (options?.petBonuses?.hpPct ?? 0) +
        (nationalMilMods?.hpPct ?? 0) +
        coreThresholds.hpPct +
        (unifiedCol?.hpPct ?? 0)) /
        100);

  const critTraitRateBonus = hero.critTraits
    ? cls.family === 'ARCHER'
      ? hero.critTraits.rangedCritPct ?? 0
      : hero.critTraits.normalCritPct ?? 0
    : 0;
  const rawCrit =
    5 +
    core.agi * 0.4 +
    bonusCrit +
    critTraitRateBonus +
    (hero.activeTraits.includes('unstoppable_might') ? 14 : 0) +
    (fBonus?.critBonus ?? 0) +
    (colBonuses?.critBonus ?? 0) +
    (options?.squadCritBonus ?? 0) +
    (options?.petBonuses?.critBonus ?? 0) +
    passiveBonuses.critBonus;

  const critProfile = resolveHeroCritProfile({
    heroId: hero.id,
    troopClass: activeTroopClass,
    promotionTier,
    traits: hero.activeTraits,
    rawCritRate: rawCrit,
    formationId: options?.formationId,
  });

  let baseAttackRange =
    assignedReg?.def.id === 'baekma' && assignedReg.isHeirloom
      ? Math.max(cls.attackRange, 2)
      : cls.attackRange;
  if (
    (hero.id === 'juyi' || hero.activeTraits.includes('growth_sharpshooter')) &&
    cls.family === 'ARCHER' &&
    (hero.level >= 6 || promotionTier >= 2)
  ) {
    baseAttackRange = Math.min(4, baseAttackRange + 1);
  }
  const baseSkillIdsForRange = normalizeHeroBaseSkills(hero);
  const hasHeroYeonju =
    hero.equippedSkillIds.includes('wpn_yeonju') ||
    baseSkillIdsForRange.includes('wpn_yeonju');
  if (equippedWeaponId === 'wpn_seondeung_sinno' && hasHeroYeonju) {
    baseAttackRange = Math.min(4, Math.max(3, baseAttackRange + 1));
  }
  if (equippedWeaponId === 'wpn_mythic_houyi_bow') {
    baseAttackRange = Math.min(5, baseAttackRange + 1);
  }

  const baseMaxSp = 80 + Math.round(core.int * 1.4) + castleBuffs.spFlat + coreThresholds.spBonus;
  // 명장(공손찬·장량)은 명장 스킬(분노치 100 소모)을 기본 구사할 수 있도록 최소 분노치 100 보장 + Lv.10 배수마다 +10 증가
  const maxSp = isMasterEligibleHero(hero.id)
    ? Math.max(100, baseMaxSp) + gongsunBonuses.maxSpBonus
    : baseMaxSp;

  const techLevels = options?.citadelGovernance?.strategyTechLevels ?? {};
  const techMilPierceLv = techLevels.tech_mil_pierce ?? 0;
  const techTacInsightLv = techLevels.tech_tac_insight ?? 0;
  const techDebuffStunLv = techLevels.tech_debuff_stun_clear ?? 0;
  const techDebuffRoutLv = techLevels.tech_debuff_rout_anchor ?? 0;

  const magDef = Math.round(
    core.int * 1.1 +
      armorMagDefBonus +
      (cls.family === 'STRATEGIST' ? 18 : 0) +
      rpgTotals.magDef +
      gongsunBonuses.guojiaMagDefBonus +
      (mtStats?.magDef ?? 0) +
      (talismanTotals?.magDef ?? 0) +
      Math.round(relicTotals?.magDef ?? 0) +
      (unionBonuses?.magDef ?? 0) +
      (fBonus?.magDefBonus ?? 0) +
      (tbBuff?.magDefBonus ?? 0) +
      (supBuff?.magDefBonus ?? 0) +
      techTacInsightLv * 8 +
      equipSetEval.bonuses.magDef +
      (samgongEval?.armyBonuses.magDef ?? 0) +
      (options?.petBonuses?.magDef ?? 0) +
      domesticMagDefBonus +
      (unifiedCol?.magDef ?? 0)
  );
  const dmgRedCap = transBonuses.tier > 0 ? 58 : 48;
  const dmgReductionPct = Math.min(
    dmgRedCap,
    Math.round(
      (rpgTotals.dmgReductionPct +
        rankOnlyBonuses.dmgRedBonus +
        fwBonuses.dmgReductionPct +
        (emblemTotals.dmgTakenReductionPct ?? 0) +
        (talismanTotals?.dmgTakenReductionPct ?? 0) +
        (relicTotals?.dmgTakenReductionPct ?? 0) +
        gongsunBonuses.zhangliangDmgRedBonus +
        gongsunBonuses.guojiaDmgRedBonus +
        gongsunBonuses.suyeonhwaDmgRedBonus +
        gongsunBonuses.lyujunDmgRedBonus +
        gongsunBonuses.caoxingDmgRedBonus +
        gongsunBonuses.yisunsinDmgRedBonus +
        (unionBonuses?.dmgReductionPct ?? 0) +
        (fBonus?.dmgRedBonus ?? 0) +
        (tbBuff?.dmgRedBonus ?? 0) +
        (supBuff?.dmgRedBonus ?? 0) +
        techDebuffRoutLv * 1.5 +
        equipSetEval.bonuses.dmgReductionPct +
        (samgongEval?.armyBonuses.dmgReductionPct ?? 0) +
        (flagAffixSummary?.statBonuses.dmgTakenReductionPct ?? 0) +
        (sealAffixSummary?.statBonuses.dmgTakenReductionPct ?? 0) +
        transBonuses.dmgReductionPct +
        paladinBonuses.dmgReductionPct +
        mythicDmgReductionPct +
        coreThresholds.dmgReductionPct +
        (options?.petBonuses?.dmgReductionPct ?? 0) +
        (unifiedCol?.dmgReductionPct ?? 0)) *
        10
    ) / 10
  );
  const critDmgPct = Math.round(
    155 +
      rpgTotals.critDmgPct +
      rankOnlyBonuses.critDmgBonus +
      (mtStats?.critDmgPct ?? 0) +
      (talismanTotals?.critDmgPct ?? 0) +
      (relicTotals?.critDmgPct ?? 0) +
      (unionBonuses?.critDmgPct ?? 0) +
      (fBonus?.critDmgBonus ?? 0) +
      (tbBuff?.critDmgBonus ?? 0) +
      techMilPierceLv * 6 +
      equipSetEval.bonuses.critDmgPct +
      mythicCritDmgPct +
      gongsunBonuses.lyujunCritDmgBonus +
      coreThresholds.critDmgPct +
      (options?.petBonuses?.critDmgPct ?? 0) +
      (unifiedCol?.critDmgPct ?? 0)
  );
  const stunAccuracyPct = Math.round(
    (rpgTotals.stunAccuracyPct +
      (unionBonuses?.stunAccuracyPct ?? 0) +
      (fBonus?.stunAccBonus ?? 0) +
      (tbBuff?.stunAccBonus ?? 0) +
      (supBuff?.stunAccBonus ?? 0) +
      techTacInsightLv * 4 +
      equipSetEval.bonuses.stunAccuracyPct) *
      10
  ) / 10;
  const stunResCap = transBonuses.tier > 0 ? 85 : 75;
  const stunResistPct = Math.min(
    stunResCap,
    Math.round(
      (promotionTier * 3 +
        rpgTotals.stunResistPct +
        (talismanTotals?.stunResistPct ?? 0) +
        (relicTotals?.stunResistPct ?? 0) +
        (unionBonuses?.stunResistPct ?? 0) +
        (fBonus?.stunResBonus ?? 0) +
        (tbBuff?.stunResBonus ?? 0) +
        (supBuff?.stunResBonus ?? 0) +
        techDebuffStunLv * 8 +
        equipSetEval.bonuses.stunResistPct +
        (flagAffixSummary?.statBonuses.stunResistPct ?? 0) +
        (sealAffixSummary?.statBonuses.stunResistPct ?? 0) +
        mythicStunResistPct +
        transBonuses.stunResistPct) *
        10
    ) / 10
  );

  const trainingTroopHpBonus =
    battleScope === 'TRAINING'
      ? Math.min(6, Math.max(0, Math.floor(hero.trainingTroopBoostCount ?? 0))) * 1000
      : 0;

  const derived: DerivedStats = {
    maxHp:
      Math.round((150 + core.ldr * 11 + hero.level * 18 + bonusHp) * hpMult) +
      gongsunBonuses.hpCapBonus +
      rankOnlyBonuses.hpCapBonus +
      trainingTroopHpBonus,
    maxSp,
    atk: Math.round((core.str * 3.1 + bonusAtk) * atkMult),
    mag: Math.round((core.int * 3.2 + bonusMag) * magMult),
    def: Math.round((core.ldr * 1.85 + core.str * 0.35 + bonusDef) * defMult),
    spd: Math.round(
      core.agi * 1.8 +
        hero.level +
        fwBonuses.speedBonus +
        gongsunBonuses.guojiaSpdBonus +
        gongsunBonuses.suyeonhwaSpdBonus +
        equipSetEval.bonuses.spdBonus +
        coreThresholds.spdBonus
    ),
    critRate: Math.min(
      critProfile.critCap,
      Number(
        (
          critProfile.critRate +
          gongsunBonuses.guojiaCritBonus +
          gongsunBonuses.suyeonhwaCritBonus +
          gongsunBonuses.caoxingCritBonus +
          coreThresholds.critRate
        ).toFixed(1)
      )
    ),
    rawCritRate: critProfile.rawCritRate,
    critCap: critProfile.critCap,
    critRuleName: critProfile.critRuleName,
    evadeRate: Math.min(
      65,
      Math.round(
        4 +
          core.agi * 0.4 +
          (regTotals.evadeBonus ?? 0) +
          horseBonuses.evadeBonus +
          bonusEvade +
          gongsunBonuses.suyeonhwaEvadeBonus +
          gongsunBonuses.lyujunEvadeBonus +
          gongsunBonuses.caoxingEvadeBonus +
          gongsunBonuses.yisunsinEvadeBonus +
          coreThresholds.evadePct +
          (fBonus?.evadeBonus ?? 0) +
          (options?.petBonuses?.evadeBonus ?? 0) +
          (unifiedCol?.evadeBonus ?? 0)
      )
    ),
    moveRange: cls.moveRange + bonusMove + (fBonus?.moveBonus ?? 0),
    attackRange: baseAttackRange,
    magDef,
    dmgReductionPct,
    critDmgPct,
    stunAccuracyPct,
    stunResistPct,
    masterEmblemWoundedReturnPct: gongsunBonuses.woundedReturnPctBonus,
    defPiercePct: Math.round(
      (emblemTotals.defPiercePct ?? 0) +
        (talismanTotals?.defPiercePct ?? 0) +
        (relicTotals?.defPiercePct ?? 0) +
        equipSetEval.bonuses.defPiercePct +
        (samgongEval?.armyBonuses.defPiercePct ?? 0) +
        transBonuses.defPiercePct +
        paladinBonuses.defPiercePct +
        mythicDefPiercePct +
        gongsunBonuses.caoxingDefPierceBonus +
        gongsunBonuses.yisunsinDefPierceBonus +
        coreThresholds.defPiercePct +
        (unionBonuses?.defPiercePct ?? 0) +
        (unifiedCol?.armorPiercePct ?? 0)
    ),
    bossDmgPct: Math.round((unionBonuses?.bossDmgPct ?? 0) * 10) / 10,
    counterDmgPct: Math.round(
      (emblemTotals.counterDmgPct ?? 0) +
        (talismanTotals?.counterDmgPct ?? 0) +
        (relicTotals?.counterDmgPct ?? 0) +
        equipSetEval.bonuses.counterDmgPct +
        paladinBonuses.counterDmgPct +
        (equippedArmorId === 'arm_mythic_baihu_plate' ? 30 : 0)
    ),
  };

  return { core, derived, castleBuffs, rivalSynergy };
}

export type EnemyRoleArchetype = 'TANK' | 'SHOCK' | 'RANGED' | 'STRATEGIST';

export interface EnemyRoleCalibration {
  archetype: EnemyRoleArchetype;
  roleLabel: string;
  eraLabel: string;
  hpRoleMult: number;
  offRoleMult: number;
  defRoleMult: number;
  diffHpMult: number;
  diffOffMult: number;
  diffDefMult: number;
  bossHpScale: number;
  bossOffScale: number;
  bossDefScale: number;
  eraHpMult: number;
  eraOffMult: number;
  eraDefMult: number;
  spdBonus: number;
  critBonus: number;
  evadeBonus: number;
  spBonus: number;
}

export function getEnemyRoleCalibration(
  enemyTemplateId: string,
  troopClass: TroopClassId,
  isBoss = false,
  difficulty = 1
): EnemyRoleCalibration {
  const tpl = ENEMY_TEMPLATES[enemyTemplateId] ?? Object.values(ENEMY_TEMPLATES)[0];
  const cls = TROOP_CLASSES[troopClass];
  const d = Math.max(1, Math.min(15, Math.floor(difficulty || 1)));

  let archetype: EnemyRoleArchetype = 'TANK';
  if (cls.family === 'ARCHER') {
    archetype = 'RANGED';
  } else if (cls.family === 'STRATEGIST') {
    archetype = 'STRATEGIST';
  } else if (cls.family === 'CAVALRY' || troopClass === 'blade_infantry' || troopClass === 'halberdier') {
    archetype = 'SHOCK';
  } else {
    archetype = 'TANK';
  }

  const roleTuning: Record<
    EnemyRoleArchetype,
    {
      roleLabel: string;
      hpRoleMult: number;
      offRoleMult: number;
      defRoleMult: number;
      spdBonus: number;
      critBonus: number;
      evadeBonus: number;
      spBonus: number;
    }
  > = {
    TANK: {
      roleLabel: '철벽 선봉',
      hpRoleMult: 1.18,
      offRoleMult: 0.94,
      defRoleMult: 1.16,
      spdBonus: -2,
      critBonus: -2,
      evadeBonus: -2,
      spBonus: 0,
    },
    SHOCK: {
      roleLabel: '돌격 파쇄',
      hpRoleMult: 0.98,
      offRoleMult: 1.14,
      defRoleMult: 0.92,
      spdBonus: 4,
      critBonus: 6,
      evadeBonus: 4,
      spBonus: 6,
    },
    RANGED: {
      roleLabel: '원거리 저격',
      hpRoleMult: 0.86,
      offRoleMult: 1.12,
      defRoleMult: 0.84,
      spdBonus: 3,
      critBonus: 8,
      evadeBonus: 5,
      spBonus: 6,
    },
    STRATEGIST: {
      roleLabel: '전술 책사',
      hpRoleMult: 0.88,
      offRoleMult: 1.16,
      defRoleMult: 0.86,
      spdBonus: 2,
      critBonus: 0,
      evadeBonus: 2,
      spBonus: 26,
    },
  };

  const diffTable: Record<number, { hp: number; off: number; def: number }> = {
    1: { hp: 0.92, off: 0.86, def: 0.88 },
    2: { hp: 1.12, off: 1.0, def: 1.01 },
    3: { hp: 1.3, off: 1.12, def: 1.12 },
    4: { hp: 1.68, off: 1.35, def: 1.34 },
    5: { hp: 2.4, off: 1.78, def: 1.72 },
    6: { hp: 3.8, off: 2.56, def: 2.4 },
    7: { hp: 5.15, off: 3.18, def: 2.9 },
    8: { hp: 7.4, off: 4.15, def: 3.72 },
    9: { hp: 8.9, off: 4.8, def: 4.05 },
    10: { hp: 9.5, off: 5.0, def: 4.2 },
    11: { hp: 11.4, off: 5.8, def: 4.75 },
    12: { hp: 13.8, off: 6.75, def: 5.4 },
    13: { hp: 16.6, off: 7.85, def: 6.1 },
    14: { hp: 19.9, off: 9.1, def: 6.9 },
    15: { hp: 23.8, off: 10.5, def: 7.8 },
  };
  const dScale = diffTable[d] ?? diffTable[15];

  const isAncient = tpl.era === 'ANCIENT_LEGEND';
  const tier2Lift = cls.tier === 2 && d >= 4 ? 0.05 : 0;
  const eraHpMult = isAncient ? 1.1 : 1.0;
  const eraOffMult = (isAncient ? 1.08 : 1.0) + tier2Lift;
  const eraDefMult = (isAncient ? 1.06 : 1.0) + (cls.tier === 2 && d >= 4 ? 0.04 : 0);

  const bossHpScale = isBoss
    ? d <= 2
      ? 1.26
      : d === 3
      ? 1.32
      : d === 4
      ? 1.38
      : 1.44 + (d - 5) * 0.08
    : 1.0;
  const bossOffScale = isBoss
    ? d <= 3
      ? 1.12
      : 1.18 + (d >= 5 ? (d - 4) * 0.03 : 0)
    : 1.0;
  const bossDefScale = isBoss
    ? d <= 3
      ? 1.1
      : 1.15 + (d >= 5 ? (d - 4) * 0.025 : 0)
    : 1.0;

  const rt = roleTuning[archetype];
  return {
    archetype,
    roleLabel: isBoss ? `총수 · ${rt.roleLabel}` : rt.roleLabel,
    eraLabel: isAncient ? '고대 전설' : '삼국 정예',
    hpRoleMult: rt.hpRoleMult,
    offRoleMult: rt.offRoleMult,
    defRoleMult: rt.defRoleMult,
    diffHpMult: dScale.hp,
    diffOffMult: dScale.off,
    diffDefMult: dScale.def,
    bossHpScale,
    bossOffScale,
    bossDefScale,
    eraHpMult,
    eraOffMult,
    eraDefMult,
    spdBonus: rt.spdBonus + (isBoss ? 3 : 0),
    critBonus: rt.critBonus + (isBoss ? 5 : 0) + (isAncient ? 3 : 0),
    evadeBonus: rt.evadeBonus,
    spBonus: rt.spBonus + (isBoss ? 15 : 0),
  };
}

export function calculateEnemyDerived(
  enemyTemplateId: string,
  troopClass: TroopClassId,
  level: number,
  isBoss?: boolean,
  difficulty = 1,
  options?: {
    formationId?: FormationId;
    row?: 'FRONT' | 'BACK';
    formationLevel?: number;
    formationGrade?: FormationGradeTier;
  }
): DerivedStats {
  const tpl = ENEMY_TEMPLATES[enemyTemplateId] ?? Object.values(ENEMY_TEMPLATES)[0];
  const cls = TROOP_CLASSES[troopClass] ?? TROOP_CLASSES.spearman;
  const d = Math.max(1, Math.min(15, Math.floor(difficulty || 1)));
  const cal = getEnemyRoleCalibration(enemyTemplateId, troopClass, Boolean(isBoss), d);
  const fBonus = options?.formationId
    ? getFormationRowBonus(
        options.formationId,
        options.row ?? cls.recommendedRow,
        options.formationLevel ?? Math.max(1, Math.min(5, Math.ceil(d / 3))),
        options.formationGrade ?? 'JIN'
      )
    : null;

  const rawLvDelta = Math.max(0, level - 1);
  const effGrowthLv = rawLvDelta <= 15 ? rawLvDelta : 15 + (rawLvDelta - 15) * 0.48;
  const str = tpl.baseStats.str + effGrowthLv * tpl.growthPerLevel.str + (cls.statBonuses.str ?? 0);
  const int = tpl.baseStats.int + effGrowthLv * tpl.growthPerLevel.int + (cls.statBonuses.int ?? 0);
  const ldr = tpl.baseStats.ldr + effGrowthLv * tpl.growthPerLevel.ldr + (cls.statBonuses.ldr ?? 0);
  const agi = tpl.baseStats.agi + effGrowthLv * tpl.growthPerLevel.agi + (cls.statBonuses.agi ?? 0);

  const rawCrit = Math.max(
    4,
    Math.round(
      6 +
        agi * 0.38 +
        (cls.statBonuses.critBonus ?? 0) * 0.7 +
        cal.critBonus +
        (fBonus?.critBonus ?? 0) +
        (d >= 4 ? (d - 3) * 3.5 : 0)
    )
  );
  const critCap =
    d >= 11
      ? 72
      : d >= 8
      ? 65
      : d >= 6
      ? 55
      : isBoss && cls.tier === 2
      ? 50
      : d >= 5
      ? 48
      : BASE_CRIT_CAP;

  return {
    maxHp: Math.round(
      (155 + ldr * 10.5 + level * 20 + (cls.statBonuses.hpBonus ?? 0)) *
        cal.hpRoleMult *
        cal.eraHpMult *
        cal.bossHpScale *
        cal.diffHpMult *
        (fBonus?.hpMult ?? 1)
    ),
    maxSp: 90 + Math.round(int * 1.45) + cal.spBonus + (d >= 4 ? (d - 3) * 8 : 0),
    atk: Math.round(
      str *
        2.95 *
        (cls.statBonuses.atkMult ?? 1) *
        cal.offRoleMult *
        cal.eraOffMult *
        cal.bossOffScale *
        cal.diffOffMult *
        (fBonus?.atkMult ?? 1)
    ),
    mag: Math.round(
      int *
        3.0 *
        (cls.statBonuses.magMult ?? 1) *
        cal.offRoleMult *
        cal.eraOffMult *
        cal.bossOffScale *
        cal.diffOffMult *
        (fBonus?.magMult ?? 1)
    ),
    def: Math.round(
      (ldr * 1.75 + str * 0.35) *
        (cls.statBonuses.defMult ?? 1) *
        cal.defRoleMult *
        cal.eraDefMult *
        cal.bossDefScale *
        cal.diffDefMult *
        (fBonus?.defMult ?? 1)
    ),
    spd: Math.max(8, Math.round(agi * 1.7 + level + cal.spdBonus + (d >= 5 ? d - 3 : 0))),
    critRate: Math.min(critCap, rawCrit),
    rawCritRate: rawCrit,
    critCap,
    critRuleName:
      d >= 14
        ? `초월 위압 · ${cal.roleLabel} (상한 ${critCap}%)`
        : d >= 11
        ? `신화 위압 · ${cal.roleLabel} (상한 ${critCap}%)`
        : d >= 6
        ? `악몽 위압 · ${cal.roleLabel} (상한 ${critCap}%)`
        : isBoss
        ? `적장 위압 · ${cal.roleLabel} (상한 ${critCap}%)`
        : `${cal.roleLabel} (상한 ${critCap}%)`,
    evadeRate: Math.max(
      2,
      Math.min(48, Math.round(4 + agi * 0.34 + cal.evadeBonus + (fBonus?.evadeBonus ?? 0) + (d >= 5 ? (d - 4) * 2 : 0)))
    ),
    moveRange: cls.moveRange + (d >= 7 && isBoss ? 1 : 0) + (fBonus?.moveBonus ?? 0),
    attackRange: cls.attackRange,
    magDef:
      (d >= 4
        ? Math.round(int * 0.85 + (cls.family === 'STRATEGIST' ? 16 : 4) + (isBoss ? 12 : 0) + (d - 3) * 8)
        : Math.round(int * 0.5 + (cls.family === 'STRATEGIST' ? 10 : 3) + (isBoss ? 6 : 0))) +
      (fBonus?.magDefBonus ?? 0),
    dmgReductionPct: Math.min(
      36,
      (isBoss && d >= 5 ? Math.min(28, (d - 4) * 3) : 0) + (fBonus?.dmgRedBonus ?? 0)
    ),
    critDmgPct: 155 + (d >= 5 ? (d - 4) * 6 : 0) + (fBonus?.critDmgBonus ?? 0),
    stunAccuracyPct: (d >= 5 ? (d - 4) * 4 : 0) + (fBonus?.stunAccBonus ?? 0),
    stunResistPct: Math.min(
      65,
      (isBoss && d >= 4 ? 12 : 0) + (d >= 4 ? (d - 3) * 5 : 0) + (fBonus?.stunResBonus ?? 0)
    ),
  };
}

export function applyEnemyArchetypeToStats(
  stats: DerivedStats,
  archetypeId?: string
): DerivedStats {
  if (!archetypeId || !SPECIAL_ENEMY_ARCHETYPES[archetypeId]) return stats;
  const arch = SPECIAL_ENEMY_ARCHETYPES[archetypeId];
  return {
    ...stats,
    atk: Math.round(stats.atk * (1 + arch.atkBonusPct / 100)),
    magDef: (stats.magDef ?? 0) + arch.magDefBonus,
    dmgReductionPct: Math.min(40, (stats.dmgReductionPct ?? 0) + arch.dmgRedPct),
    stunAccuracyPct: (stats.stunAccuracyPct ?? 0) + arch.stunAccPct,
    stunResistPct: Math.min(70, (stats.stunResistPct ?? 0) + arch.stunResPct),
  };
}

export function computeEffectiveStatusChance(
  baseChance: number,
  attacker: { stats?: Partial<Pick<DerivedStats, 'stunAccuracyPct'>> } | undefined,
  defender:
    | {
        team?: BattleUnit['team'];
        x?: number;
        y?: number;
        stats?: Partial<Pick<DerivedStats, 'stunResistPct'>>;
        debuffMitigation?: StrategyDebuffMitigation;
      }
    | undefined,
  statusType: StatusEffectType,
  allUnits?: Pick<BattleUnit, 'team' | 'hp' | 'x' | 'y' | 'statuses' | 'specialRegimentId' | 'specialRegimentLevel'>[]
): number {
  const cheonsimAuraResRatio =
    allUnits && defender && defender.team && typeof defender.x === 'number' && typeof defender.y === 'number'
      ? getCheonsimSanctuaryAura(
          { team: defender.team, x: defender.x, y: defender.y },
          allUnits
        ).statusResistPct / 100
      : 0;
  const mit = defender?.debuffMitigation;
  if (statusType === 'BURN') {
    return Math.max(0.05, Math.min(1, baseChance - (mit?.burnApplyReduction ?? 0) - cheonsimAuraResRatio));
  }
  if (statusType === 'SLOW') {
    return Math.max(0.05, Math.min(1, baseChance - (mit?.slowApplyReduction ?? 0) - cheonsimAuraResRatio));
  }
  if (statusType === 'MORALE_DOWN') {
    return Math.max(0.05, Math.min(1, baseChance - (mit?.moraleApplyReduction ?? 0) - cheonsimAuraResRatio));
  }
  if (statusType !== 'STUN' && statusType !== 'CONFUSION' && statusType !== 'ROUT') {
    return Math.max(0, Math.min(1, baseChance));
  }
  const acc = attacker?.stats?.stunAccuracyPct ?? 0;
  let res = (defender?.stats?.stunResistPct ?? 0) + cheonsimAuraResRatio * 100;
  if (statusType === 'CONFUSION') res += mit?.confusionResistPct ?? 0;
  if (statusType === 'ROUT') res += mit?.routResistPct ?? 0;
  return Math.max(0.08, Math.min(1, baseChance + (acc - res) / 100));
}

export function getEffectiveAttackRange(unit: BattleUnit, terrain: TerrainType): number {
  let range = unit.stats.attackRange;
  if (unit.specialRegimentId === 'baekma' && unit.specialRegimentHeirloomActive) {
    range = Math.max(range, 2);
  }
  if (unit.baekmaTempRangeBonus) {
    range += 1;
  }
  const fam = TROOP_CLASSES[unit.troopClass].family;
  if (fam === 'ARCHER' && (terrain === 'FOREST' || terrain === 'FORTRESS' || terrain === 'MOUNTAIN')) {
    range += 1;
  }
  if (
    unit.specialRegimentId === 'wudang_flying' &&
    unit.specialRegimentHeirloomActive &&
    (terrain === 'FOREST' || terrain === 'FORTRESS' || terrain === 'MOUNTAIN')
  ) {
    range += 1;
  }
  if (
    (unit.heroId === 'juyi' || unit.traits.includes('growth_sharpshooter')) &&
    fam === 'ARCHER' &&
    ((unit.level ?? 1) >= 6 || (unit.promotionTier ?? 0) >= 2)
  ) {
    range = Math.min(4, range + 1);
  }
  if (
    unitHasWeapon(unit, 'wpn_seondeung_sinno') &&
    (unitHasSkill(unit, 'wpn_yeonju') || unit.equippedSkillIds.includes('wpn_yeonju'))
  ) {
    range = Math.min(4, Math.max(3, range + 1));
  } else if (unitHasWeapon(unit, 'wpn_zhuge_crossbow')) {
    range = Math.min(4, Math.max(2, range + 1));
  } else if (unitHasWeapon(unit, 'wpn_shadow_knives')) {
    range = Math.max(2, range);
  }
  if (unit.heroId === 'juyi' && unit.horseTier === 'CHEONMA') {
    range = Math.min(4, range + 1);
  }
  if (
    terrain === 'RIVER' &&
    unit.jinhaeChangryongUpgraded &&
    unitHasTreasure(unit, 'shp_jinhae_changryong')
  ) {
    // [열공]: 물 위에 있을 때 사격 범위 +2 증가
    range = Math.min(6, range + 2);
  }
  return range;
}

export function getTroopMultiplier(attackerClass: TroopClassId, defenderClass: TroopClassId): {
  mult: number;
  relation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
} {
  const atkDef = TROOP_CLASSES[attackerClass];
  const defDef = TROOP_CLASSES[defenderClass];
  if (atkDef.strongAgainst.includes(defDef.family)) {
    return { mult: atkDef.tier === 2 ? 1.35 : 1.3, relation: 'ADVANTAGE' };
  }
  if (atkDef.weakAgainst.includes(defDef.family)) {
    return { mult: 0.78, relation: 'DISADVANTAGE' };
  }
  return { mult: 1.0, relation: 'NEUTRAL' };
}

export function getElementMultiplier(
  attackElement: ElementType,
  defenderElement: ElementType,
  weather: WeatherType,
  targetTerrain: TerrainType,
  options?: { mitigateWeatherPenalty?: boolean; weatherPenaltyReductionRatio?: number }
): { mult: number; relation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL' } {
  const elem = ELEMENT_INFO[attackElement] ?? ELEMENT_INFO.FIRE;
  let mult = 1.0;
  let relation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL' = 'NEUTRAL';

  if (elem.beats === defenderElement) {
    mult *= 1.3;
    relation = 'ADVANTAGE';
  } else if (elem.weakTo === defenderElement) {
    mult *= 0.8;
    relation = 'DISADVANTAGE';
  }

  // Weather modifiers (백우선 [기책] 및 국기3 [천기 순응]으로 악천후 약화 패널티 완화)
  const w = WEATHER_INFO[weather];
  const mitigationRatio = Math.max(
    options?.mitigateWeatherPenalty ? 0.5 : 0,
    Math.min(0.95, options?.weatherPenaltyReductionRatio ?? 0)
  );
  const adjustWeatherMod = (mod: number) =>
    mitigationRatio > 0 && mod < 1 ? 1 - (1 - mod) * (1 - mitigationRatio) : mod;
  if (attackElement === 'FIRE') mult *= adjustWeatherMod(w.fireMod);
  if (attackElement === 'WATER') mult *= adjustWeatherMod(w.waterMod);

  // Terrain synergy
  if (attackElement === 'FIRE' && (targetTerrain === 'FOREST' || targetTerrain === 'SCORCHED')) {
    mult *= 1.15;
  } else if (attackElement === 'FIRE' && targetTerrain === 'WATERSIDE') {
    mult *= 0.85;
  } else if (attackElement === 'FIRE' && targetTerrain === 'SWAMP') {
    mult *= 0.8;
  }
  if (attackElement === 'WATER' && targetTerrain === 'RIVER') {
    mult *= 1.15;
  } else if (attackElement === 'WATER' && targetTerrain === 'WATERSIDE') {
    mult *= 1.12;
  } else if (attackElement === 'WATER' && targetTerrain === 'SWAMP') {
    mult *= 1.1;
  }

  return { mult, relation };
}

export function getWeatherHealMultiplier(weather: WeatherType): number {
  if (weather === 'RAIN') return 1.1;
  if (weather === 'SNOW') return 0.9;
  return 1.0;
}

export function manhattanDist(ax: number, ay: number, bx: number, by: number): number {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

export function getAdjacentBondedAllies(
  attacker: BattleUnit,
  target: BattleUnit,
  allUnits: BattleUnit[],
  bonds: Record<string, BondState>
): { ally: BattleUnit; bond: BondState }[] {
  const results: { ally: BattleUnit; bond: BondState }[] = [];
  for (const unit of allUnits) {
    if (unit.team !== attacker.team || unit.uid === attacker.uid || unit.hp <= 0) continue;
    if (unit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) continue;
    const distToAttacker = manhattanDist(unit.x, unit.y, attacker.x, attacker.y);
    const distToTarget = manhattanDist(unit.x, unit.y, target.x, target.y);
    if (distToAttacker <= 1 && distToTarget <= unit.stats.attackRange) {
      const key = makePairKey(attacker.heroId, unit.heroId);
      const bond = bonds[key];
      if (bond && bond.level >= 1) {
        results.push({ ally: unit, bond });
      }
    }
  }
  return results;
}

export function getCoveringSpearman(defender: BattleUnit, allUnits: BattleUnit[]): BattleUnit | null {
  const candidates = allUnits.filter((u) => {
    if (u.team !== defender.team || u.uid === defender.uid || u.hp <= 0) return false;
    if (u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) return false;
    if (TROOP_CLASSES[u.troopClass].family !== 'SPEAR') return false;
    return manhattanDist(u.x, u.y, defender.x, defender.y) <= 1;
  });
  return candidates[0] ?? null;
}

export function getUnitLiveCritProfile(unit: BattleUnit, formationId?: FormationId, skill?: SkillDef) {
  const cls = TROOP_CLASSES[unit.troopClass];
  if (
    skill?.id === 'reg_nansa' &&
    (unitHasSkill(unit, 'reg_gyeokchim') || unit.specialRegimentId === 'baekma')
  ) {
    return {
      critRate: 100,
      critCap: 100,
      critRuleName: '격침 · 난사 100% 치명타',
    };
  }

  const isLubuBingzhouAwakened = isLubuBingzhouFullConditionActive(unit, formationId);
  if (
    isLubuBingzhouAwakened &&
    (skill?.id === 'reg_hwageuk_hoengso' || skill?.id === 'reg_musang_pokryeol')
  ) {
    return {
      critRate: 100,
      critCap: 100,
      critRuleName: '여포 병주각성 · 무쌍 100% 확정 치명타',
    };
  }

  const isLubuFixed =
    unit.team === 'ALLY' &&
    unit.heroId === 'lubu' &&
    cls?.tier === 2 &&
    formationId === 'CRESCENT';

  if (isLubuFixed) {
    return {
      critRate: 80,
      critCap: 80,
      critRuleName: isLubuBingzhouAwakened
        ? '여포 병주각성 · 월아천충 (80% 고정 · 2칸 파열)'
        : '천하무쌍 · 월아천충 (80% 고정)',
    };
  }

  let raw = unit.stats.rawCritRate;
  if (unitHasWeapon(unit, 'wpn_yitian_sword')) {
    raw += 6;
  }
  if (unitHasTreasure(unit, 'gnt_archer_bracer')) {
    raw += 6;
  }
  if (unitHasTreasure(unit, 'hrs_jueying_shadow')) {
    raw += 7;
  }
  if (skill?.critRateBonus) {
    raw += skill.critRateBonus;
  } else if (skill?.id === 'tac_crit_focus' || skill?.id === 'tg_ambush_snipe') {
    raw += 15;
  } else if (skill?.id === 'wpn_yitian_verdict') {
    raw += 15;
  } else if (skill?.id === 'hrs_jueying_dash') {
    raw += 15;
  } else if (skill?.id === 'reg_hwageuk_hoengso') {
    raw += 25;
  } else if (skill?.id === 'reg_musang_pokryeol') {
    raw += 35;
  }

  const profile = resolveHeroCritProfile({
    heroId: unit.heroId,
    troopClass: unit.troopClass,
    promotionTier: unit.promotionTier ?? 1,
    traits: unit.traits,
    rawCritRate: raw,
    formationId: unit.team === 'ALLY' ? formationId : undefined,
    hpRatio: unit.hp / Math.max(1, unit.stats.maxHp),
  });

  // Strategist/Siege can crit on stratagems (or 백우선 [기책] +8% / 천뢰여군 전승 +12% unlocks stratagem crit)
  if (skill && skill.type === 'STRATAGEM') {
    const hasFeatherFan = unitHasWeapon(unit, 'wpn_feather_fan');
    const hasWudangHeirloom =
      unit.specialRegimentId === 'wudang_flying' && Boolean(unit.specialRegimentHeirloomActive);
    const stratagemCritBonus = (hasFeatherFan ? 8 : 0) + (hasWudangHeirloom ? 12 : 0);
    if (cls?.family !== 'STRATEGIST') {
      if (stratagemCritBonus > 0) {
        const label =
          hasFeatherFan && hasWudangHeirloom
            ? `백우선·천뢰여군 책략 치명 (+${stratagemCritBonus}%)`
            : hasWudangHeirloom
            ? '천뢰여군 · 여걸 지략 책략 치명 (+12%)'
            : '백우선 · 기책 책략 치명 (+8%)';
        return {
          critRate: Math.min(
            profile.critCap,
            Math.max(stratagemCritBonus, Math.round(profile.critRate * 0.5) + stratagemCritBonus)
          ),
          critCap: profile.critCap,
          critRuleName: label,
        };
      }
      return {
        critRate: 0,
        critCap: profile.critCap,
        critRuleName: '일반 책략 (책사·공성병 전용 치명)',
      };
    }
    if (stratagemCritBonus > 0) {
      return {
        ...profile,
        critRate: Math.min(profile.critCap, profile.critRate + stratagemCritBonus),
        critRuleName: `${profile.critRuleName} + 책략(+${stratagemCritBonus}%)`,
      };
    }
  }

  return profile;
}

export function previewAttackDamage(params: {
  attacker: BattleUnit;
  defender: BattleUnit;
  allUnits: BattleUnit[];
  bonds: Record<string, BondState>;
  weather: WeatherType;
  targetTerrain: TerrainType;
  attackerTerrain?: TerrainType;
  skill?: SkillDef;
  formationId?: FormationId;
  formationLevel?: number;
  formationLevels?: Record<FormationId, number>;
  formationGrades?: Partial<Record<FormationId, FormationGradeTier>>;
  attackerFormationId?: FormationId;
  defenderFormationId?: FormationId;
}): {
  estimatedDamage: number;
  estimatedCritRate: number;
  critCap: number;
  critRuleName: string;
  troopRelation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
  elementRelation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
  formationRelation: 'ADVANTAGE' | 'DISADVANTAGE' | 'NEUTRAL';
  assistAllyNames: string[];
  hasRivalryBonus: boolean;
  momentumPct: number;
  cavalryIntercepted: boolean;
} {
  const {
    attacker,
    defender,
    allUnits,
    bonds,
    weather,
    targetTerrain,
    attackerTerrain = 'PLAIN',
    skill,
    formationId,
    formationLevel,
    formationLevels,
    formationGrades,
    attackerFormationId,
    defenderFormationId,
  } = params;

  const atkCls = TROOP_CLASSES[attacker.troopClass];
  const defCls = TROOP_CLASSES[defender.troopClass];

  const atkRegTotals = attacker.specialRegimentId
    ? getSpecialRegimentBonusesForLevel(
        attacker.specialRegimentId,
        attacker.specialRegimentLevel ?? 1,
        Boolean(attacker.specialRegimentHeirloomActive)
      ).totals
    : null;
  const defRegTotals = defender.specialRegimentId
    ? getSpecialRegimentBonusesForLevel(
        defender.specialRegimentId,
        defender.specialRegimentLevel ?? 1,
        Boolean(defender.specialRegimentHeirloomActive)
      ).totals
    : null;
  const atkFlagTotals = attacker.strategicFlagId
    ? getStrategicFlagBonusesForLevel(
        attacker.strategicFlagId,
        attacker.strategicFlagLevel ?? 1,
        Boolean(attacker.strategicFlagHeirloomActive)
      ).totals
    : null;
  const defFlagTotals = defender.strategicFlagId
    ? getStrategicFlagBonusesForLevel(
        defender.strategicFlagId,
        defender.strategicFlagLevel ?? 1,
        Boolean(defender.strategicFlagHeirloomActive)
      ).totals
    : null;
  const atkWarArtTotals = attacker.warArtId
    ? getWarArtBonusesForLevel(
        attacker.warArtId,
        attacker.warArtLevel ?? 1,
        Boolean(attacker.warArtHeirloomActive)
      ).totals
    : null;
  const defWarArtTotals = defender.warArtId
    ? getWarArtBonusesForLevel(
        defender.warArtId,
        defender.warArtLevel ?? 1,
        Boolean(defender.warArtHeirloomActive)
      ).totals
    : null;
  const atkSealTotals = attacker.commandSealId
    ? getCommandSealBonusesForLevel(
        attacker.commandSealId,
        attacker.commandSealLevel ?? 1,
        Boolean(attacker.commandSealHeirloomActive)
      ).totals
    : null;
  const defSealTotals = defender.commandSealId
    ? getCommandSealBonusesForLevel(
        defender.commandSealId,
        defender.commandSealLevel ?? 1,
        Boolean(defender.commandSealHeirloomActive)
      ).totals
    : null;
  const atkHorseBonuses =
    attacker.horseSkillIds?.length || attacker.horseUnlockedSkillIds?.length || attacker.horseTier === 'CHEONMA'
      ? getHeroHorseBonuses(
          {
            grade: attacker.horseGrade ?? 'NORMAL',
            tier: attacker.horseTier,
            exclusiveHeroId: attacker.horseExclusiveHeroId,
            level: attacker.horseLevel ?? 1,
            hoofLevel: attacker.horseHoofLevel ?? 0,
            skillIds: attacker.horseSkillIds ?? [],
            unlockedSkillIds: attacker.horseUnlockedSkillIds,
            shinhaeng: attacker.horseShinhaeng,
            gwanhaeng: attacker.horseGwanhaeng,
          },
          0,
          attacker.heroId
        )
      : null;
  const defHorseBonuses =
    defender.horseSkillIds?.length || defender.horseUnlockedSkillIds?.length || defender.horseTier === 'CHEONMA'
      ? getHeroHorseBonuses(
          {
            grade: defender.horseGrade ?? 'NORMAL',
            tier: defender.horseTier,
            exclusiveHeroId: defender.horseExclusiveHeroId,
            level: defender.horseLevel ?? 1,
            hoofLevel: defender.horseHoofLevel ?? 0,
            skillIds: defender.horseSkillIds ?? [],
            unlockedSkillIds: defender.horseUnlockedSkillIds,
            shinhaeng: defender.horseShinhaeng,
            gwanhaeng: defender.horseGwanhaeng,
          },
          0,
          defender.heroId
        )
      : null;

  const isMagic = skill ? skill.type === 'STRATAGEM' : atkCls.family === 'STRATEGIST';
  const attackElement = skill ? skill.element : attacker.element;
  let basePower = isMagic ? attacker.stats.mag : attacker.stats.atk;
  if (skill?.id === 'reg_banseok_eungho') {
    basePower = Math.round(attacker.stats.atk * 0.85 + attacker.stats.def * 1.15);
  } else if (skill?.id === 'reg_geumseong_tangji') {
    basePower = Math.round(attacker.stats.atk * 1.1 + attacker.stats.def * 0.95);
  } else if (skill?.id === 'sig_haozhao_chencang_wall') {
    basePower = Math.round(attacker.stats.atk * 0.9 + attacker.stats.def * 1.0);
  }
  const gongsunRank = attacker.team === 'ALLY' && attacker.heroId === 'gongsunzan' ? getGongsunMasterRank(attacker) : 0;
  const guojiaRank = attacker.team === 'ALLY' && attacker.heroId === 'guojia' ? getGongsunMasterRank(attacker) : 0;
  const suyeonhwaRank = attacker.team === 'ALLY' && attacker.heroId === 'suyeonhwa' ? getGongsunMasterRank(attacker) : 0;
  const isNansaSkill = skill?.id === 'tac_rain_arrows' || skill?.id === 'reg_nansa';
  if (gongsunRank >= 5 && isNansaSkill) {
    basePower += 20;
  }
  if (!isMagic && attacker.team === 'ALLY' && attacker.heroId === 'gongsunzan' && attacker.sakpungBuffThisTurn) {
    basePower += 20;
  }

  const skillLv = skill ? attacker.skillLevels[skill.id] ?? 1 : 1;
  let skillScale = skill ? skill.powerRatio * getSkillPowerMultiplier(skillLv, skill) : 1.0;
  if (
    skill?.id === GONGSUNZAN_MASTER_SKILL_META.id ||
    skill?.id === ZHANGLIANG_MASTER_SKILL_META.id ||
    skill?.id === GUOJIA_MASTER_SKILL_META.id ||
    skill?.id === SUYEONHWA_MASTER_SKILL_META.id ||
    skill?.id === LYUJUN_MASTER_SKILL_META.id ||
    skill?.id === CAOXING_MASTER_SKILL_META.id
  ) {
    const gLv = getGongsunMasterSkillLevel(attacker);
    const gDef = getMasterSkillLevelDef(attacker.heroId, gLv);
    const adaptive = isTerrainAdaptiveForTroop(attacker.troopClass, targetTerrain);
    const pct = adaptive ? gDef.adaptivePct : gDef.nonAdaptivePct;
    const mtSkillBoost = attacker.masterTreasureBonuses?.specialSkillPct ?? 0;
    const rejuvSkillBoost =
      skill?.id === GUOJIA_MASTER_SKILL_META.id && evaluateGuojiaUnitRejuvenation(attacker)
        ? 15
        : 0;
    skillScale = 1 + (pct + mtSkillBoost + rejuvSkillBoost) / 100;
  }

  let atkBonusMult = 1.0;
  if (attacker.statuses.some((s) => s.type === 'ATK_UP')) atkBonusMult += 0.22;
  if (attacker.statuses.some((s) => s.type === 'MORALE_DOWN')) {
    const moraleMitRatio = attacker.debuffMitigation?.moralePenaltyReductionRatio ?? 0;
    atkBonusMult = Math.max(0.55, atkBonusMult - 0.2 * (1 - moraleMitRatio));
  }

  // Formation bonuses (supports individual per-unit formation & enemy tactical formations)
  const resolvedAtkForm = attackerFormationId ?? attacker.formationId ?? (attacker.team === 'ALLY' ? formationId : undefined);
  const resolvedDefForm = defenderFormationId ?? defender.formationId ?? (defender.team === 'ALLY' ? formationId : undefined);
  const atkDocLv = resolvedAtkForm ? (formationLevels?.[resolvedAtkForm] ?? formationLevel ?? 1) : (formationLevel ?? 1);
  const defDocLv = resolvedDefForm ? (formationLevels?.[resolvedDefForm] ?? formationLevel ?? 1) : (formationLevel ?? 1);
  const atkFormGrade = resolvedAtkForm ? (formationGrades?.[resolvedAtkForm] ?? 'JIN') : 'JIN';
  const defFormGrade = resolvedDefForm ? (formationGrades?.[resolvedDefForm] ?? 'JIN') : 'JIN';

  if (resolvedAtkForm) {
    const fAtk = getFormationRowBonus(resolvedAtkForm, attacker.row, atkDocLv, atkFormGrade);
    if (skill) {
      atkBonusMult *= fAtk.skillMult;
    } else if (attacker.team === 'ENEMY' && !attacker.formationRowApplied) {
      atkBonusMult *= fAtk.atkMult;
    }
  }

  // Terrain & Weather troop synergy (unified single source of truth via getTerrainTacticalMod)
  const attackerTerrainTactical = getTerrainTacticalMod(attacker, attackerTerrain);
  atkBonusMult += attackerTerrainTactical.atkModPct / 100;
  if (atkCls.family === 'ARCHER' && weather === 'WIND') {
    atkBonusMult += 0.1;
  }

  // Cavalry Momentum Charge (intercepted if target is SPEAR, disabled in SWAMP)
  let momentumPct = 0;
  let cavalryIntercepted = false;
  if (!skill && atkCls.family === 'CAVALRY' && attacker.movedDistThisTurn > 0 && attackerTerrain !== 'SWAMP') {
    if (defCls.family === 'SPEAR') {
      cavalryIntercepted = true;
    } else {
      const isXiliangHeirloom =
        attacker.specialRegimentId === 'xiliang_cavalry' && Boolean(attacker.specialRegimentHeirloomActive);
      const isXiliangLv10 =
        attacker.specialRegimentId === 'xiliang_cavalry' && (attacker.specialRegimentLevel ?? 1) >= 10;
      const perTile = isXiliangHeirloom ? 14 : attacker.troopClass === 'heavy_cavalry' ? 9 : 7;
      const cap = isXiliangHeirloom
        ? 56
        : (attacker.troopClass === 'heavy_cavalry' ? 36 : 28) + (isXiliangLv10 ? 12 : 0);
      const terrainPenalty = attackerTerrain === 'MOUNTAIN' ? 0.8 : attackerTerrain === 'WATERSIDE' ? 0.9 : 1.0;
      momentumPct = Math.round(Math.min(cap, attacker.movedDistThisTurn * perTile) * terrainPenalty);
      atkBonusMult += momentumPct / 100;
    }
  }

  // 공성병: 성루/방어 태세 적 대상 피해 +25%
  if (attacker.troopClass === 'siege' && (targetTerrain === 'FORTRESS' || defender.isGuarding)) {
    atkBonusMult += 0.25;
  }

  // 특수 병종 조건부 전투 보너스 및 전승 무장 특수 전술
  if (atkRegTotals) {
    if (defCls.family === 'CAVALRY' && (atkRegTotals.antiCavPct ?? 0) > 0) {
      atkBonusMult += (atkRegTotals.antiCavPct ?? 0) / 100;
    }
    if ((targetTerrain === 'FORTRESS' || defender.isGuarding) && (atkRegTotals.siegeDmgPct ?? 0) > 0) {
      atkBonusMult += (atkRegTotals.siegeDmgPct ?? 0) / 100;
    }
    if (attackElement === 'FIRE' && (atkRegTotals.fireDmgPct ?? 0) > 0) {
      atkBonusMult += (atkRegTotals.fireDmgPct ?? 0) / 100;
    }
  }

  // 해번군 전승: 지휘관 생존 시 전 아군 화상 대상 +22% (만렙 +28%) 피해
  if (defender.statuses.some((s) => s.type === 'BURN')) {
    const haebeonLeader = allUnits.find(
      (u) =>
        u.team === attacker.team &&
        u.hp > 0 &&
        u.specialRegimentId === 'haebeon' &&
        u.specialRegimentHeirloomActive
    );
    if (haebeonLeader) {
      atkBonusMult += (haebeonLeader.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL ? 0.28 : 0.22;
    }
  }

  // 귀심영 (도심대영 2군단): 상태이상 적 디버프 처형 특공 (기본 +18~40% + 중첩당 +12%, 최대 +76%)
  const guixinBonus = getGuixinDebuffBonus(attacker, defender);
  if (guixinBonus.active && guixinBonus.dmgBonusPct > 0) {
    atkBonusMult += guixinBonus.dmgBonusPct / 100;
  }

  // 천심도사단 (도심대영 3군단): 2칸 아군 스킬·책략 위력 결계 (+14~23%)
  if (skill) {
    const cheonsimAura = getCheonsimSanctuaryAura(attacker, allUnits);
    if (cheonsimAura.skillBonusPct > 0) {
      atkBonusMult += cheonsimAura.skillBonusPct / 100;
    }
  }

  // 천뢰여군 전승 (지력 특화): 숲·산악·성관 배치 시 책략 피해 +28%(만렙 +35%) + 지력차 비례 추가 피해(최대 +24%→만렙 +32%)
  if (
    attacker.specialRegimentId === 'wudang_flying' &&
    attacker.specialRegimentHeirloomActive &&
    isMagic
  ) {
    const isWudangMax = (attacker.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL;
    if (attackerTerrain === 'FOREST' || attackerTerrain === 'MOUNTAIN' || attackerTerrain === 'FORTRESS') {
      atkBonusMult += isWudangMax ? 0.35 : 0.28;
    }
    const attInt = attacker.int ?? 15;
    const defInt = defender.int ?? 15;
    if (attInt > defInt) {
      const intGapBonus = Math.min(isWudangMax ? 0.32 : 0.24, (attInt - defInt) * 0.012);
      atkBonusMult += intGapBonus;
    }
  }

  // 선등사 전승: 기병 상대 +35% (만렙 +45%) 및 자신 체력 비율이 적보다 낮을수록 +15~35%
  if (attacker.specialRegimentId === 'seondeung' && attacker.specialRegimentHeirloomActive) {
    if (defCls.family === 'CAVALRY') {
      atkBonusMult += (attacker.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL ? 0.45 : 0.35;
    }
    const atkRatio = attacker.hp / Math.max(1, attacker.stats.maxHp);
    const defRatio = defender.hp / Math.max(1, defender.stats.maxHp);
    if (atkRatio < defRatio) {
      const gapBonus = Math.min(0.35, Math.max(0.15, (defRatio - atkRatio) * 0.8));
      atkBonusMult += gapBonus;
    }
  }

  // 병주랑기 전승: 주위 인근 아군 수 비례 + 인근 적군 수 비례 피해량 (여포 조건부 만렙 달성 시 모든 비례 제약 해제 & 생존 적군 수 순수 비례)
  const bingzhouProp = getBingzhouProportionalDamageProfile(
    attacker,
    allUnits,
    resolvedAtkForm ?? formationId
  );
  if (bingzhouProp.active && bingzhouProp.totalBonusPct > 0) {
    atkBonusMult += bingzhouProp.totalBonusPct / 100;
  }

  // 백마의종 공손찬 주장: 천착·돌격·난사 피해 +30% (만렙 Lv.10 추가 +60%), 천착·돌격 후 화살 피해 +35%
  if (attacker.specialRegimentId === 'baekma' && attacker.specialRegimentHeirloomActive) {
    const isBaekmaLv10 = (attacker.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL;
    const isBaekmaChargeOrNansa =
      skill?.id === 'reg_nansa' ||
      skill?.id === 'reg_cheonchak' ||
      skill?.id === 'tac_cavalry_charge';
    if (isBaekmaChargeOrNansa) {
      atkBonusMult += 0.3;
      if (isBaekmaLv10) {
        atkBonusMult += 0.48;
      }
    }
    if (
      isBaekmaLv10 &&
      attacker.baekmaTempRangeBonus &&
      (!skill ||
        skill.id === 'reg_nansa' ||
        skill.id === 'tac_rain_arrows' ||
        skill.id === 'sig_white_horse_raid' ||
        atkCls.family === 'ARCHER')
    ) {
      atkBonusMult += 0.35;
    }
  }

  // 악래쌍극위 (여성 변종) 전승: 체력 50% 이상인 적 공격 시 쌍극 연격 피해 +24%(만렙 +32%)
  if (
    attacker.specialRegimentId === 'akrae_ssanggeuk' &&
    attacker.specialRegimentHeirloomActive &&
    defender.hp >= defender.stats.maxHp * 0.5
  ) {
    atkBonusMult += (attacker.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL ? 0.32 : 0.24;
  }

  // 금범군 전승: 강(RIVER) 타일 또는 우천(RAIN) 날씨에서 기습 피해 +22%(만렙 +30%)
  if (
    attacker.specialRegimentId === 'geumbum' &&
    attacker.specialRegimentHeirloomActive &&
    (attackerTerrain === 'RIVER' || targetTerrain === 'RIVER' || weather === 'RAIN')
  ) {
    atkBonusMult += (attacker.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL ? 0.3 : 0.22;
  }

  // 연인호효군 전승: 호통/포효 계열 스킬 피해 +25%(만렙 +40%) & 만인적 패왕 호통 약화 적 +35%(전승 +55%)
  const isRoarSkill =
    skill?.id === 'reg_jangpan_hohyo' ||
    skill?.id === 'reg_pocheon_gwanggak' ||
    skill?.id === 'sig_roar_bridge';
  if (isRoarSkill && attacker.specialRegimentId === 'yeonin_hohyo' && attacker.specialRegimentHeirloomActive) {
    atkBonusMult += (attacker.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL ? 0.4 : 0.25;
  }
  if (
    skill?.id === 'reg_pocheon_gwanggak' &&
    defender.statuses.some((s) => s.type === 'MORALE_DOWN' || s.type === 'CONFUSION')
  ) {
    atkBonusMult +=
      attacker.specialRegimentId === 'yeonin_hohyo' && attacker.specialRegimentHeirloomActive ? 0.55 : 0.35;
  }

  // 봉효 천기군 & 곽가 명장 등급 4: 방어 취약·사기 저하 적 대상 책략 피해 증폭
  const defenderVulnerable =
    hasNegativeStatus(defender) ||
    (!defender.isGuarding &&
      !defender.statuses.some((s) => s.type === 'DEF_UP' || s.type === 'SHIELD') &&
      defender.hp <= defender.stats.maxHp * 0.65);
  if (
    isMagic &&
    attacker.specialRegimentId === 'wei_cheongi_corps' &&
    attacker.specialRegimentHeirloomActive &&
    defenderVulnerable
  ) {
    atkBonusMult += (attacker.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL ? 0.2 : 0.12;
  }
  if (isMagic && guojiaRank >= 4 && defenderVulnerable) {
    atkBonusMult += 0.14;
  }
  if (
    !isMagic &&
    suyeonhwaRank >= 4 &&
    defender.statuses.some((s) => s.type === 'BURN' || s.type === 'MORALE_DOWN')
  ) {
    atkBonusMult += 0.14;
  }
  if (
    !isMagic &&
    attacker.specialRegimentId === 'wu_cheongyeon_corps' &&
    attacker.specialRegimentHeirloomActive &&
    defender.statuses.some((s) => s.type === 'BURN' || s.type === 'MORALE_DOWN')
  ) {
    atkBonusMult += (attacker.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL ? 0.24 : 0.14;
  }
  if (
    !isMagic &&
    unitHasWeapon(attacker, 'wpn_gongsun_baekma_spear') &&
    defender.statuses.some((s) => s.type === 'MORALE_DOWN' || s.type === 'ROUT')
  ) {
    atkBonusMult += 0.14;
  }
  if (
    !isMagic &&
    unitHasWeapon(attacker, 'wpn_suyeonhwa_biryeon_spear') &&
    defender.statuses.some((s) => s.type === 'BURN' || s.type === 'MORALE_DOWN')
  ) {
    atkBonusMult += 0.16;
  }

  // 명마 스킬 보너스: 평지 돌격(적토 질풍) 및 보물 전마·배·서적·장갑 공격 보정
  if (atkHorseBonuses && attackerTerrain === 'PLAIN' && atkHorseBonuses.plainAtkPct > 0) {
    atkBonusMult += atkHorseBonuses.plainAtkPct / 100;
  }
  if (attackerTerrain === 'PLAIN') {
    if (unitHasTreasure(attacker, 'hrs_mythic_celestial_dragon')) atkBonusMult += 0.15;
    else if (unitHasTreasure(attacker, 'hrs_mythic_chitu_sovereign')) atkBonusMult += 0.16;
    else if (unitHasTreasure(attacker, 'hrs_chitu_redhare')) atkBonusMult += 0.14;
    if (unitHasTreasure(attacker, 'hrs_feidian_yellow')) atkBonusMult += 0.12;
    if (unitHasTreasure(attacker, 'hrs_fergana_steed')) atkBonusMult += 0.08;
  } else if (attackerTerrain === 'FORTRESS') {
    if (unitHasTreasure(attacker, 'hrs_mythic_celestial_dragon')) atkBonusMult += 0.15;
    else if (unitHasTreasure(attacker, 'hrs_mythic_chitu_sovereign')) atkBonusMult += 0.16;
    else if (unitHasTreasure(attacker, 'hrs_feidian_yellow')) atkBonusMult += 0.12;
  }
  if (attackerTerrain === 'RIVER' || targetTerrain === 'RIVER') {
    if (unitHasTreasure(attacker, 'shp_jinhae_changryong')) {
      atkBonusMult += 0.24;
      const isRangedShotUnit =
        atkCls.family === 'ARCHER' || getEffectiveAttackRange(attacker, attackerTerrain) >= 2;
      if (isRangedShotUnit && resolvedAtkForm !== 'BAISHUI') {
        // [천랑]: 수진(배수진)이 아닌 진형으로 물 위에서 원거리 공격 시 피해 +18%
        atkBonusMult += 0.18;
      }
      if (
        !skill &&
        attackerTerrain === 'RIVER' &&
        (attacker.movedDistThisTurn ?? 0) > 0 &&
        isRangedShotUnit
      ) {
        // [비시]: 이동 후 물 위에서 목표 사격 시 첫 화살 피해 +50%
        atkBonusMult += 0.5;
      }
      if (
        attackerTerrain === 'RIVER' &&
        manhattanDist(attacker.x, attacker.y, defender.x, defender.y) >= 3
      ) {
        // [만현]: 물 위 장거리 사격 시 거리 감쇠 무시 및 위력 보정
        atkBonusMult += 0.1;
      }
    } else if (unitHasTreasure(attacker, 'shp_mythic_azure_ark')) {
      atkBonusMult += 0.24;
    } else if (unitHasTreasure(attacker, 'shp_ironclad_fire_barge')) {
      atkBonusMult += isMagic ? 0.22 : 0.16;
    } else if (unitHasTreasure(attacker, 'shp_louchuan_flagship')) {
      atkBonusMult += 0.2;
    } else if (unitHasTreasure(attacker, 'shp_flying_dragon_cutter')) {
      atkBonusMult += 0.15;
    } else if (unitHasTreasure(attacker, 'shp_mengchong_ram')) {
      atkBonusMult += 0.14;
    }
  }
  if (unitHasTreasure(attacker, 'bk_mythic_hetu_luoshu')) {
    atkBonusMult += 0.13;
  } else if (unitHasTreasure(attacker, 'bk_sunzi_bingfa')) {
    atkBonusMult += 0.1;
  }
  if (unitHasTreasure(attacker, 'bk_taiping_yao') && isMagic) {
    atkBonusMult += 0.15;
  }
  if (unitHasTreasure(attacker, 'rng_mythic_taiji')) {
    atkBonusMult += 0.1;
  } else if (unitHasTreasure(attacker, 'rng_imperial_dragon_ring')) {
    atkBonusMult += 0.1;
  }
  if (!isMagic && unitHasTreasure(attacker, 'gnt_archer_bracer')) {
    atkBonusMult += 0.08;
  }
  if (
    unitHasTreasure(attacker, 'flg_dragon_standard') &&
    manhattanDist(attacker.x, attacker.y, defender.x, defender.y) <= 1
  ) {
    atkBonusMult += 0.08;
  }
  // 깃발 오라 & 전장 군기 공격 오라 (이중 깃발 오라 상한 +22%)
  const hasMythicFlagAura = allUnits.some(
    (u) =>
      u.team === attacker.team &&
      u.hp > 0 &&
      manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 1 &&
      unitHasTreasure(u, 'flg_mythic_sky_banner')
  );
  const hasImperialFlagAura =
    !hasMythicFlagAura &&
    unitHasTreasure(attacker, 'flg_han_imperial_banner') &&
    allUnits.some(
      (u) =>
        u.team === attacker.team &&
        u.uid !== attacker.uid &&
        u.hp > 0 &&
        manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 1
    );
  const equipFlagAtkBonus = hasMythicFlagAura ? 0.12 : hasImperialFlagAura ? 0.08 : 0;

  // 전장 군기·전술 병법·군령 병부 화속성 보너스 & 반경 내 아군 공격·책략 오라
  const extraFireBonus =
    (atkFlagTotals?.fireDmgPct ?? 0) +
    (atkWarArtTotals?.fireDmgPct ?? 0) +
    (atkSealTotals?.fireDmgPct ?? 0);
  if (attackElement === 'FIRE' && extraFireBonus > 0) {
    atkBonusMult += extraFireBonus / 100;
  }
  const strategicFlagAtkAuraPct = allUnits.reduce((best, u) => {
    if (u.team === attacker.team && u.hp > 0 && u.strategicFlagId) {
      const aura = getStrategicFlagAuraStats(u.strategicFlagId, u.strategicFlagLevel ?? 1);
      if (aura.radius > 0 && manhattanDist(u.x, u.y, attacker.x, attacker.y) <= aura.radius) {
        return Math.max(best, aura.atkPct);
      }
    }
    return best;
  }, 0);
  const totalFlagAtkAuraBonus = Math.min(0.22, equipFlagAtkBonus + strategicFlagAtkAuraPct / 100);
  if (totalFlagAtkAuraBonus > 0) {
    atkBonusMult += totalFlagAtkAuraBonus;
  }

  // 무기 고유 전투 보너스 (용담은창 돌격·대기병 +15%, 백우선 책략 +12%, 곤륜태청선 책략 +20%, 청룡단월 방어파쇄 +25%, 방천화극 파진 +15%)
  if (
    unitHasWeapon(attacker, 'wpn_dragon_spear') &&
    (!skill || skill.id === 'wpn_dragon_dash') &&
    (momentumPct > 0 || defCls.family === 'CAVALRY' || skill?.id === 'wpn_dragon_dash')
  ) {
    atkBonusMult += 0.15;
  }
  if (unitHasWeapon(attacker, 'wpn_mythic_kunlun_fan') && isMagic) {
    atkBonusMult += 0.2;
  } else if (unitHasWeapon(attacker, 'wpn_feather_fan') && isMagic) {
    atkBonusMult += 0.12;
  }
  if (unitHasWeapon(attacker, 'wpn_taigong_tome') && isMagic) {
    atkBonusMult += 0.16;
  }
  if (
    skill?.id === 'wpn_qinglong_crescent' &&
    (defender.isGuarding || defender.statuses.some((s) => s.type === 'DEF_UP' || s.type === 'SHIELD'))
  ) {
    atkBonusMult += 0.25;
  }
  if (
    !isMagic &&
    unitHasWeapon(attacker, 'wpn_kaishan_axe') &&
    (defender.isGuarding || defender.statuses.some((s) => s.type === 'DEF_UP' || s.type === 'SHIELD'))
  ) {
    atkBonusMult += 0.15;
  }
  if (
    skill?.id === 'wpn_kaishan_cleave' &&
    (defender.isGuarding || defender.statuses.some((s) => s.type === 'DEF_UP' || s.type === 'SHIELD'))
  ) {
    atkBonusMult += 0.18;
  }
  if (
    !isMagic &&
    unitHasWeapon(attacker, 'wpn_yitian_sword') &&
    (defender.isBoss || defender.hp >= defender.stats.maxHp * 0.7)
  ) {
    atkBonusMult += 0.12;
  }
  if (
    !isMagic &&
    unitHasWeapon(attacker, 'wpn_shadow_knives') &&
    (!defender.isGuarding || defender.statuses.some((s) => s.type === 'SLOW' || s.type === 'MORALE_DOWN'))
  ) {
    atkBonusMult += 0.14;
  }

  const hasSeondeungBow = unitHasWeapon(attacker, 'wpn_seondeung_sinno');
  const hasYeonjuSkill =
    unitHasSkill(attacker, 'wpn_yeonju') || attacker.equippedSkillIds.includes('wpn_yeonju');
  if (
    hasSeondeungBow &&
    hasYeonjuSkill &&
    (skill?.id === 'wpn_yeonju' || skill?.id === 'wpn_seondeung_mythic_volley')
  ) {
    atkBonusMult += 0.2;
  }

  // Trait effects
  const nearbyEnemies = allUnits.filter(
    (u) => u.team !== attacker.team && u.hp > 0 && manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 1
  ).length;
  const pajinTriggered =
    unitHasWeapon(attacker, 'wpn_fangtian_halberd') &&
    (defender.hp >= defender.stats.maxHp * 0.8 || nearbyEnemies >= 2);
  if (pajinTriggered) atkBonusMult += 0.15;
  if (attacker.traits.includes('one_vs_thousand') && nearbyEnemies >= 2) atkBonusMult += 0.18;
  if (attacker.traits.includes('divine_stratagem') && isMagic) atkBonusMult += 0.2;
  if (attacker.traits.includes('fire_master') && attackElement === 'FIRE') atkBonusMult += 0.25;
  if (attacker.traits.includes('cold_calculation') && defender.hp <= defender.stats.maxHp * 0.6) atkBonusMult += 0.22;
  if (attacker.traits.includes('sharp_eye') && attacker.stats.attackRange >= 2) atkBonusMult += 0.12;
  if (attacker.traits.includes('growth_sharpshooter') && attacker.stats.attackRange >= 2) {
    atkBonusMult += Math.min(0.45, attacker.level * 0.025 + (attacker.promotionTier ?? 0) * 0.04);
  }

  // Bond adjacent passive bonus
  for (const u of allUnits) {
    if (u.team === attacker.team && u.uid !== attacker.uid && u.hp > 0 && manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 1) {
      const bond = bonds[makePairKey(attacker.heroId, u.heroId)];
      if (bond && bond.level >= 2) {
        atkBonusMult += 0.08;
      }
      if (attacker.traits.includes('loyal_guardian') && bond && bond.level >= 1) {
        atkBonusMult += 0.14;
      }
    }
  }

  // Rivalry clash & Maple Union boss damage bonus
  const pairBond = bonds[makePairKey(attacker.heroId, defender.heroId)];
  const hasRivalryBonus = Boolean(pairBond?.isHistoricalRival);
  if (hasRivalryBonus) atkBonusMult += 0.15;
  if (defender.isBoss && (attacker.stats.bossDmgPct ?? 0) > 0) {
    atkBonusMult += (attacker.stats.bossDmgPct ?? 0) / 100;
  }

  // Weather fog/wind/rain/snow & adverse-weather mitigation (명사수 특성 · 백우선·곤륜태청선 · 국기3 천기순응)
  const hasFeatherFan =
    unitHasWeapon(attacker, 'wpn_feather_fan') ||
    unitHasWeapon(attacker, 'wpn_mythic_kunlun_fan');
  const weatherReductionRatio = attacker.debuffMitigation?.weatherPenaltyReductionRatio ?? 0;
  if (
    weather === 'FOG' &&
    attacker.stats.attackRange >= 2 &&
    !attacker.traits.includes('sharp_eye') &&
    !hasFeatherFan
  ) {
    atkBonusMult *= 0.9 + 0.1 * weatherReductionRatio;
  }
  if (weather === 'WIND' && isMagic) {
    atkBonusMult += 0.05;
  }
  if (weather === 'RAIN') {
    if (isMagic) {
      atkBonusMult += 0.08;
    } else if (atkCls.family === 'CAVALRY' && !hasFeatherFan) {
      atkBonusMult *= 0.9 + 0.1 * weatherReductionRatio;
    }
  }
  if (weather === 'SNOW' && !isMagic && !hasFeatherFan) {
    atkBonusMult *= 0.92 + 0.08 * weatherReductionRatio;
  }

  const troopCheck = getTroopMultiplier(attacker.troopClass, defender.troopClass);
  const elemCheck = getElementMultiplier(attackElement, defender.element, weather, targetTerrain, {
    mitigateWeatherPenalty: hasFeatherFan,
    weatherPenaltyReductionRatio: weatherReductionRatio,
  });
  const formMatchup = getFormationMatchup(resolvedAtkForm, resolvedDefForm);

  // Strategist amplifies elemental advantage slightly
  let elemMult = elemCheck.mult;
  if (atkCls.family === 'STRATEGIST' && elemCheck.relation === 'ADVANTAGE') {
    elemMult += attacker.troopClass === 'siege' ? 0.1 : 0.08;
  }
  if (attackElement === 'FIRE' && targetTerrain === 'FOREST') {
    elemMult *= 1.1; // 숲 지형 추가 화공 증폭 (총 ~+25%)
  }

  const isHamjinHeirloom =
    attacker.specialRegimentId === 'hamjin' && Boolean(attacker.specialRegimentHeirloomActive);
  const roughTerrainDefExtra =
    targetTerrain === 'MOUNTAIN' ||
    targetTerrain === 'RIVER' ||
    targetTerrain === 'WATERSIDE' ||
    targetTerrain === 'SWAMP' ||
    targetTerrain === 'FOREST' ||
    targetTerrain === 'SCORCHED'
      ? defender.debuffMitigation?.terrainDefBonusPct ?? 0
      : 0;
  const terrainDef =
    (TERRAIN_INFO[targetTerrain].defBonus + roughTerrainDefExtra) * (isHamjinHeirloom ? 0.5 : 1);
  let defReduction = defender.stats.def * (1 + terrainDef / 100);
  if (defender.statuses.some((s) => s.type === 'DEF_UP')) defReduction *= 1.25;
  if (defender.statuses.some((s) => s.type === 'ROUT')) defReduction *= 0.6; // 궤주: 방어력 -40%
  if (defender.statuses.some((s) => s.type === 'MORALE_DOWN')) {
    const defMoraleMit = defender.debuffMitigation?.moralePenaltyReductionRatio ?? 0;
    defReduction *= 1 - 0.2 * (1 - defMoraleMit); // 사기 저하: 방어력 -20% (국기3 완화 가능)
  }
  const isSakpungIgnoreFacing = Boolean(
    attacker.team === 'ALLY' &&
      attacker.heroId === 'gongsunzan' &&
      attacker.sakpungBuffThisTurn &&
      getGongsunMasterRank(attacker) >= 3
  );
  if (defender.isGuarding && !isSakpungIgnoreFacing) {
    defReduction *= isHamjinHeirloom ? 1.175 : 1.35;
  }

  // 공손찬 5등급: 난사 발동 시 궁병 방어 +20
  if (
    defender.team === 'ALLY' &&
    defender.heroId === 'gongsunzan' &&
    getGongsunMasterRank(defender) >= 5 &&
    TROOP_CLASSES[defender.troopClass]?.family === 'ARCHER'
  ) {
    defReduction += 20;
  }

  // 공손찬 4등급: 난사 발동 시 자신보다 병력이 적은 타깃에게 최대 +100% 추가 피해
  if (gongsunRank >= 4 && isNansaSkill && defender.hp < attacker.hp) {
    const ratioBonus = Math.min(1, (attacker.hp - defender.hp) / Math.max(1, attacker.hp));
    atkBonusMult += ratioBonus;
  }

  // 노병(20% 관통) · 특수 병종 관통 · 호표기 전승 · 신화 보물 관통을 통합 상한(최대 76%) 내 합산
  const hopyogiHeirloomBonus =
    attacker.specialRegimentId === 'hopyogi' &&
    attacker.specialRegimentHeirloomActive &&
    (defender.hp <= defender.stats.maxHp * 0.65 || hasNegativeStatus(defender))
      ? 25
      : 0;
  if (targetTerrain === 'RIVER') {
    if (unitHasTreasure(defender, 'shp_jinhae_changryong')) defReduction *= 1.24;
    else if (unitHasTreasure(defender, 'shp_mythic_azure_ark')) defReduction *= 1.24;
    else if (unitHasTreasure(defender, 'shp_louchuan_flagship')) defReduction *= 1.2;
    else if (unitHasTreasure(defender, 'shp_ironclad_fire_barge')) defReduction *= 1.18;
    else if (unitHasTreasure(defender, 'shp_mengchong_ram')) defReduction *= 1.14;
    else if (unitHasTreasure(defender, 'shp_flying_dragon_cutter')) defReduction *= 1.12;
  }
  if (attacker.team === 'ALLY') {
    const guojiaSkillPierce =
      skill?.id === GUOJIA_MASTER_SKILL_META.id && guojiaRank >= 1 ? 12 : 0;
    const suyeonhwaSkillPierce =
      skill?.id === SUYEONHWA_MASTER_SKILL_META.id && suyeonhwaRank >= 1 ? 10 : 0;
    const underLevelPhysPierce =
      !isMagic && defender.level > attacker.level
        ? Math.min(18, (defender.level - attacker.level) * 5)
        : 0;
    const totalPierce = Math.min(
      76,
      (attacker.troopClass === 'crossbowman' ? 20 : 0) +
        underLevelPhysPierce +
        (atkRegTotals?.defPiercePct ?? 0) +
        (atkFlagTotals?.defPiercePct ?? 0) +
        (atkWarArtTotals?.defPiercePct ?? 0) +
        (atkSealTotals?.defPiercePct ?? 0) +
        (atkHorseBonuses?.defPiercePct ?? 0) +
        (attacker.masterTreasureBonuses?.defPiercePct ?? 0) +
        (attacker.stats.defPiercePct ?? 0) +
        (attacker.castleArmorPiercePct ?? 0) +
        guojiaSkillPierce +
        suyeonhwaSkillPierce +
        (skill?.id === 'stg_simgong' ? getSkillStageDamagePct('stg_simgong', skillLv) : 0) +
        (unitHasWeapon(attacker, 'wpn_qinglong_guandao') ? 12 : 0) +
        (!isMagic && unitHasWeapon(attacker, 'wpn_mythic_xuanyuan') ? 16 : 0) +
        (skill?.id === 'wpn_mythic_xuanyuan_slash' ? 25 : 0) +
        (!isMagic && unitHasWeapon(attacker, 'wpn_mythic_pancheon_blade') ? 20 : 0) +
        (skill?.id === 'wpn_mythic_pancheon_cleave' ? 26 : 0) +
        (!isMagic && unitHasWeapon(attacker, 'wpn_mythic_yulong_spear') ? 16 : 0) +
        (skill?.id === 'wpn_mythic_yulong_thunder_thrust' ? 22 : 0) +
        (!isMagic && unitHasWeapon(attacker, 'wpn_mythic_houyi_bow') ? 18 : 0) +
        (skill?.id === 'wpn_mythic_houyi_sundrop' ? 24 : 0) +
        (!isMagic && unitHasWeapon(attacker, 'wpn_mythic_qilin_crossbow') ? 22 : 0) +
        (skill?.id === 'wpn_mythic_qilin_gale_bolts' ? 26 : 0) +
        (!isMagic && unitHasWeapon(attacker, 'wpn_gongsun_baekma_spear') ? 18 : 0) +
        (skill?.id === 'wpn_baekma_silver_thrust' ? 25 : 0) +
        (!isMagic && unitHasWeapon(attacker, 'wpn_suyeonhwa_biryeon_spear') ? 18 : 0) +
        (skill?.id === 'wpn_biryeon_crimson_bloom' ? 25 : 0) +
        (!isMagic && unitHasWeapon(attacker, 'wpn_kaishan_axe') ? 15 : 0) +
        (skill?.id === 'wpn_kaishan_cleave' ? 18 : 0) +
        (!isMagic && unitHasWeapon(attacker, 'wpn_zhuge_crossbow') ? 16 : 0) +
        (skill?.id === 'wpn_zhuge_burst' ? 22 : 0) +
        (!isMagic && hasSeondeungBow ? 15 : 0) +
        (hasSeondeungBow &&
        hasYeonjuSkill &&
        (skill?.id === 'wpn_yeonju' || skill?.id === 'wpn_seondeung_mythic_volley')
          ? 22
          : 0) +
        (attacker.traits.includes('growth_sharpshooter') && attacker.stats.attackRange >= 2
          ? Math.min(25, Math.floor(attacker.level * 1.1) + (attacker.promotionTier ?? 0) * 3)
          : 0) +
        (!isMagic && unitHasTreasure(attacker, 'gnt_mythic_qilin_gauntlet') ? 16 : 0) +
        (!isMagic && unitHasTreasure(attacker, 'gnt_bawang_gauntlet') ? 14 : 0) +
        (skill?.id === 'gnt_mythic_qilin_breaker' ? 26 : 0) +
        (skill?.id === 'gnt_bawang_smash' ? 25 : 0) +
        (skill?.id === 'hrs_mythic_celestial_rush' ? 20 : 0) +
        (skill?.id === 'hrs_chitu_charge_skill' ? 18 : 0) +
        (isSakpungIgnoreFacing ? 15 : 0) +
        (skill?.id === 'reg_hwageuk_hoengso' &&
        isLubuBingzhouFullConditionActive(attacker, resolvedAtkForm ?? formationId)
          ? 28
          : 0) +
        hopyogiHeirloomBonus +
        guixinBonus.extraPiercePct
    );
    if (totalPierce > 0) {
      defReduction *= 1 - totalPierce / 100;
    }
  } else if (attacker.team === 'ENEMY') {
    const enemyPierce = Math.min(
      36,
      (attacker.troopClass === 'crossbowman' ? 15 : 0) +
        (attacker.era === 'ANCIENT_LEGEND' ? 10 : 0) +
        (attacker.isBoss ? 10 : 0) +
        (attacker.level >= 14 ? 8 : 0)
    );
    if (enemyPierce > 0) {
      defReduction *= 1 - enemyPierce / 100;
    }
  }
  defReduction *= formMatchup.pierceFactor;

  const magDefenseBonus = isMagic ? Math.max(0, defender.stats.magDef ?? 0) : 0;
  const cheonsimTalismanBonus = getCheonsimTalismanStrikeBonus(attacker);
  let raw = Math.max(
    12,
    basePower * skillScale * atkBonusMult +
      cheonsimTalismanBonus -
      (defReduction * (isMagic ? 0.48 : 0.6) + magDefenseBonus * 0.65)
  );
  raw *= troopCheck.mult * elemMult * formMatchup.mult;

  if (resolvedDefForm) {
    raw *= getFormationRowBonus(resolvedDefForm, defender.row, defDocLv, defFormGrade).dmgTakenMult;
  }
  if (defCls.family === 'SPEAR' && atkCls.family === 'CAVALRY') {
    raw *= 0.85;
  }
  if (defender.traits.includes('iron_bulwark') && (defender.isGuarding || targetTerrain === 'FOREST' || targetTerrain === 'FORTRESS')) {
    raw *= 0.78;
  }
  if (defender.traits.includes('fighting_spirit') && defender.hp <= defender.stats.maxHp * 0.5) {
    raw *= 0.85;
  }
  if (defender.statuses.some((s) => s.type === 'SHIELD')) {
    raw *= isHamjinHeirloom ? 0.875 : 0.75;
  }
  if (defender.statuses.some((s) => s.type === 'ROUT')) {
    raw *= 1.25; // 궤주: 받는 피해 +25%
  }

  // 장비·병종·군기·진형 피격 경감 누적 (글로벌 최소 피해 하한 40% 보장)
  let mitigationMult = 1.0;

  // 방패병(shield_infantry) 특수: 받는 피해 -18% 경감
  if (defender.troopClass === 'shield_infantry') {
    mitigationMult *= 0.82;
  }

  // 자웅일대검(wpn_twin_swords) 및 방어구(ARMOR) 피해 경감 보정
  if (unitHasWeapon(defender, 'wpn_twin_swords')) {
    mitigationMult *= 0.92;
  }
  if (unitHasArmor(defender, 'arm_mythic_xuanwu_mail')) {
    mitigationMult *= 0.84;
  }
  if (unitHasArmor(defender, 'arm_mythic_zhuque_robe')) {
    mitigationMult *= 0.86;
  }
  if (unitHasArmor(defender, 'arm_mythic_baihu_plate')) {
    mitigationMult *= 0.82;
  }
  if (unitHasArmor(defender, 'arm_xuanhuang_sacred_plate')) {
    mitigationMult *= 0.85;
  }
  if (unitHasArmor(defender, 'arm_myeonggwang_plate')) {
    mitigationMult *= 0.86;
  }
  if (unitHasArmor(defender, 'arm_qingluan_cloud_cloak')) {
    mitigationMult *= isMagic ? 0.8 : 0.9;
  }
  if (unitHasArmor(defender, 'arm_bagua_robe')) {
    mitigationMult *= isMagic ? 0.78 : 0.9;
  }
  if (unitHasArmor(defender, 'arm_baekeun_scale')) {
    const isRangedOrAoe =
      Boolean(skill && skill.aoeRadius > 0) ||
      Boolean(skill && skill.range >= 2) ||
      getEffectiveAttackRange(attacker, attackerTerrain) >= 2;
    if (isRangedOrAoe) {
      mitigationMult *= 0.88;
    }
  }
  if (unitHasArmor(defender, 'arm_rattan_bulwark') && !isMagic) {
    mitigationMult *= 0.82;
  }
  if (unitHasArmor(defender, 'arm_iron_brigandine')) {
    mitigationMult *= 0.92;
  }
  // 투구(HELMET)·배(SHIP)·깃발(FLAG) 및 전마(HORSE) 피격 경감 보정
  if (unitHasTreasure(defender, 'hlm_mythic_dragon_crown')) {
    mitigationMult *= 0.88;
  } else if (unitHasTreasure(defender, 'hlm_tigerskull_helm')) {
    mitigationMult *= 0.9;
  } else if (unitHasTreasure(defender, 'hlm_bronze_cap')) {
    mitigationMult *= 0.94;
  }
  if (unitHasTreasure(defender, 'shp_jinhae_changryong') || unitHasTreasure(defender, 'shp_mythic_azure_ark')) {
    mitigationMult *= 0.9;
  } else if (unitHasTreasure(defender, 'shp_ironclad_fire_barge')) {
    mitigationMult *= 0.93;
  }
  if (unitHasTreasure(defender, 'hrs_fergana_steed')) {
    mitigationMult *= 0.93;
  }
  const equipFlagDefReducePct = allUnits.reduce((best, u) => {
    if (
      u.team === defender.team &&
      u.hp > 0 &&
      manhattanDist(u.x, u.y, defender.x, defender.y) <= 1
    ) {
      if (unitHasTreasure(u, 'flg_mythic_sky_banner')) return Math.max(best, 10);
      if (unitHasTreasure(u, 'flg_han_imperial_banner')) return Math.max(best, 8);
      if (unitHasTreasure(u, 'flg_iron_command')) return Math.max(best, 6);
    }
    return best;
  }, 0);

  // 특수 병종·전장 군기·성채 수비진·명마 피격 감소
  if ((defRegTotals?.dmgTakenReductionPct ?? 0) > 0) {
    mitigationMult *= Math.max(0.5, 1 - (defRegTotals?.dmgTakenReductionPct ?? 0) / 100);
  }
  if ((defFlagTotals?.dmgTakenReductionPct ?? 0) > 0) {
    mitigationMult *= Math.max(0.55, 1 - (defFlagTotals?.dmgTakenReductionPct ?? 0) / 100);
  }
  const relicDmgReduce =
    (defWarArtTotals?.dmgTakenReductionPct ?? 0) +
    (defSealTotals?.dmgTakenReductionPct ?? 0) +
    (defender.masterTreasureBonuses?.dmgTakenReductionPct ?? 0) +
    (defender.legionResonanceTier === 3 ? 8 : defender.legionResonanceTier === 2 ? 4 : 0);
  if (relicDmgReduce > 0) {
    mitigationMult *= Math.max(0.55, 1 - Math.min(35, relicDmgReduce) / 100);
  }
  const strategicFlagDefAuraPct = allUnits.reduce((best, u) => {
    if (u.team === defender.team && u.hp > 0 && u.strategicFlagId) {
      const aura = getStrategicFlagAuraStats(u.strategicFlagId, u.strategicFlagLevel ?? 1);
      if (aura.radius > 0 && manhattanDist(u.x, u.y, defender.x, defender.y) <= aura.radius) {
        return Math.max(best, aura.dmgReducePct);
      }
    }
    return best;
  }, 0);
  const combinedFlagDefReducePct = Math.min(16, equipFlagDefReducePct + strategicFlagDefAuraPct);
  if (combinedFlagDefReducePct > 0) {
    mitigationMult *= 1 - combinedFlagDefReducePct / 100;
  }
  if (defender.team === 'ALLY' && defender.readinessStanceId === 'IRON_PHALANX') {
    mitigationMult *= 0.92;
  }
  if ((defHorseBonuses?.dmgTakenReductionPct ?? 0) > 0) {
    mitigationMult *= Math.max(0.55, 1 - (defHorseBonuses?.dmgTakenReductionPct ?? 0) / 100);
  }
  if (defender.specialRegimentId === 'deunggap' && defender.specialRegimentHeirloomActive && !isMagic) {
    mitigationMult *= (defender.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL ? 0.68 : 0.75;
  }
  // 단양병 전승: 보호막/방어상승/방어태세 시 받는 피해 추가 -20%
  if (
    defender.specialRegimentId === 'danyang' &&
    defender.specialRegimentHeirloomActive &&
    (defender.isGuarding || defender.statuses.some((s) => s.type === 'SHIELD' || s.type === 'DEF_UP'))
  ) {
    mitigationMult *= 0.8;
  }
  // 현무철옹위 자체 피격 경감 + 반경 2~3칸 후방지원 아군 보호 경감 (-18%, 학소 -28%, 만렙 -35%)
  if (
    defender.specialRegimentId === 'hyeonmu_cheolong' &&
    defender.specialRegimentHeirloomActive &&
    (targetTerrain === 'FORTRESS' ||
      targetTerrain === 'MOUNTAIN' ||
      defender.isGuarding ||
      defender.statuses.some((s) => s.type === 'SHIELD' || s.type === 'DEF_UP'))
  ) {
    mitigationMult *= (defender.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL ? 0.72 : 0.78;
  }
  const hyeonmuRearGuard = getHyeonmuRearGuardForUnit(defender, allUnits);
  if (hyeonmuRearGuard && hyeonmuRearGuard.rearDmgReductionPct > 0) {
    mitigationMult *= 1 - hyeonmuRearGuard.rearDmgReductionPct / 100;
  }
  const passiveCombatEffects = getUnitPassiveSkillCombatEffects(defender);
  if (passiveCombatEffects.dmgReductionPct > 0) {
    mitigationMult *= Math.max(0.65, 1 - Math.min(35, passiveCombatEffects.dmgReductionPct) / 100);
  }
  if ((defender.stats.dmgReductionPct ?? 0) > 0) {
    mitigationMult *= Math.max(0.52, 1 - Math.min(48, defender.stats.dmgReductionPct ?? 0) / 100);
  }
  raw *= Math.max(0.36, mitigationMult);

  const assistNames: string[] = [];

  const liveCrit = getUnitLiveCritProfile(attacker, resolvedAtkForm ?? formationId, skill);
  const hopyogiCritMod = hopyogiHeirloomBonus;
  const regSkillCapBoost =
    skill?.id === 'reg_hwageuk_hoengso' || skill?.id === 'reg_musang_pokryeol'
      ? Math.max(liveCrit.critCap, 75)
      : liveCrit.critCap;
  const pajinCritMod = pajinTriggered ? 10 : 0;
  // 연인호효군 [호통 위압] 오라: 반경 2칸 적 치명타 억제 (-12%, 전승 -18%)
  let hohyoCritSuppress = 0;
  for (const u of allUnits) {
    if (
      u.team !== attacker.team &&
      u.hp > 0 &&
      manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 2 &&
      (u.specialRegimentId === 'yeonin_hohyo' || unitHasSkill(u, 'reg_hohyo_wiap'))
    ) {
      const sup = u.specialRegimentId === 'yeonin_hohyo' && u.specialRegimentHeirloomActive ? 18 : 12;
      if (sup > hohyoCritSuppress) hohyoCritSuppress = sup;
    }
  }
  const windCritBonus = weather === 'WIND' ? 3 : 0;
  const adjustedCritRate =
    liveCrit.critRate === 100 || liveCrit.critRate === 80 || liveCrit.critRate === 0
      ? liveCrit.critRate
      : Math.max(
          0,
          Math.min(
            regSkillCapBoost,
            liveCrit.critRate + windCritBonus + formMatchup.critMod + hopyogiCritMod + pajinCritMod - hohyoCritSuppress
          )
        );

  return {
    estimatedDamage: Math.max(10, Math.round(raw)),
    estimatedCritRate: adjustedCritRate,
    critCap: regSkillCapBoost,
    critRuleName: liveCrit.critRuleName,
    troopRelation: troopCheck.relation,
    elementRelation: elemCheck.relation,
    formationRelation: formMatchup.relation,
    assistAllyNames: assistNames,
    hasRivalryBonus,
    momentumPct,
    cavalryIntercepted,
  };
}

export function getFormationName(id: FormationId): string {
  return FORMATIONS[id]?.name ?? '학익진';
}

export function getReachableTiles(params: {
  unit: Pick<
    BattleUnit,
    | 'team'
    | 'troopClass'
    | 'element'
    | 'x'
    | 'y'
    | 'stats'
    | 'statuses'
    | 'specialRegimentId'
    | 'specialRegimentHeirloomActive'
    | 'horseSkillIds'
    | 'horseUnlockedSkillIds'
    | 'horseTier'
    | 'equippedShipTemplateId'
    | 'equippedHorseTemplateId'
    | 'equippedTemplateIds'
    | 'debuffMitigation'
  >;
  units: Pick<BattleUnit, 'team' | 'hp' | 'x' | 'y'>[];
  tiles: TerrainType[][];
  cols: number;
  rows: number;
  budgetOverride?: number;
  weather?: WeatherType;
}): Set<string> {
  const { unit, units, tiles, cols, rows, budgetOverride, weather } = params;
  const set = new Set<string>();
  if (unit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) return set;

  const hasSlow = unit.statuses.some((s) => s.type === 'SLOW');
  const slowPenalty = hasSlow && !unit.debuffMitigation?.slowPenaltyIgnore ? 1 : 0;
  const startTerrain = tiles[unit.y]?.[unit.x] ?? 'PLAIN';
  const xiliangPlainBonus =
    unit.specialRegimentId === 'xiliang_cavalry' &&
    unit.specialRegimentHeirloomActive &&
    startTerrain === 'PLAIN'
      ? 1
      : 0;
  const isBaekmaFreeMove =
    unit.specialRegimentId === 'baekma' && Boolean(unit.specialRegimentHeirloomActive);
  const isHorseRoughIgnore = Boolean(
    unit.horseTier === 'CHEONMA' ||
      unit.horseSkillIds?.some((id) => HORSE_SKILL_MAP[id]?.bonuses.ignoreRoughTerrainMove) ||
      unit.horseUnlockedSkillIds?.some((id) => HORSE_SKILL_MAP[id]?.bonuses.ignoreRoughTerrainMove)
  );
  const hasRoughTreasureMove =
    unitHasTreasure(unit, 'hrs_mythic_celestial_dragon') ||
    unitHasTreasure(unit, 'hrs_mythic_chitu_sovereign') ||
    unitHasTreasure(unit, 'hrs_mythic_xuanwu_steed') ||
    unitHasTreasure(unit, 'hrs_chitu_redhare') ||
    unitHasTreasure(unit, 'hrs_feidian_yellow') ||
    unitHasTreasure(unit, 'hrs_dilu_white');
  const hasShipRiverMove =
    unitHasTreasure(unit, 'shp_jinhae_changryong') ||
    unitHasTreasure(unit, 'shp_mythic_azure_ark') ||
    unitHasTreasure(unit, 'shp_ironclad_fire_barge') ||
    unitHasTreasure(unit, 'shp_louchuan_flagship') ||
    unitHasTreasure(unit, 'shp_flying_dragon_cutter') ||
    unitHasTreasure(unit, 'shp_mengchong_ram') ||
    unitHasTreasure(unit, 'shp_zouge_skiff');

  const snowPenalty =
    weather === 'SNOW' &&
    !isBaekmaFreeMove &&
    !isHorseRoughIgnore &&
    !hasRoughTreasureMove &&
    !unit.debuffMitigation?.slowPenaltyIgnore
      ? 1
      : 0;

  const budget =
    typeof budgetOverride === 'number'
      ? Math.max(0, budgetOverride)
      : Math.max(1, unit.stats.moveRange + xiliangPlainBonus - slowPenalty - snowPenalty);

  if (budget <= 0) return set;

  const distMap = new Map<string, number>();
  const queue: { x: number; y: number; cost: number }[] = [{ x: unit.x, y: unit.y, cost: 0 }];
  distMap.set(`${unit.x},${unit.y}`, 0);

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;

      const occupant = units.find((u) => u.hp > 0 && u.x === nx && u.y === ny);
      if (occupant && occupant.team !== unit.team) continue;

      const terrain = tiles[ny]?.[nx] ?? 'PLAIN';
      const terrainMod = getTerrainTacticalMod(unit, terrain);
      const isGeumbumRiverMove =
        unit.specialRegimentId === 'geumbum' &&
        Boolean(unit.specialRegimentHeirloomActive) &&
        (terrain === 'RIVER' || terrain === 'WATERSIDE' || terrain === 'SWAMP');
      const isShipRiverFree =
        hasShipRiverMove && (terrain === 'RIVER' || terrain === 'WATERSIDE' || terrain === 'SWAMP');
      const baseCost =
        isBaekmaFreeMove || isHorseRoughIgnore || hasRoughTreasureMove || isGeumbumRiverMove || isShipRiverFree
          ? 1
          : terrainMod.moveCost;
      const roughDiscount = unit.debuffMitigation?.roughTerrainCostDiscount ?? 0;
      const stepCost =
        roughDiscount > 0 && baseCost > 1 ? Math.max(1, baseCost - roughDiscount) : baseCost;
      const newCost = cur.cost + stepCost;
      if (newCost <= budget) {
        const key = `${nx},${ny}`;
        if (!distMap.has(key) || distMap.get(key)! > newCost) {
          distMap.set(key, newCost);
          queue.push({ x: nx, y: ny, cost: newCost });
          if (!occupant) set.add(key);
        }
      }
    }
  }

  return set;
}

export interface SimgongStrikeResult {
  isSimgongSchool: boolean;
  hitCount: number;
  hits: {
    hitIndex: number;
    isCrit: boolean;
    strikeDamage: number;
    affectionDrain: number;
    healAmount: number;
    tianyuSpGain: number;
    tianyuStealSp: number;
    nearbyAllySpEach: number;
  }[];
  totalDamage: number;
  totalDrain: number;
  totalHeal: number;
  totalTianyuSpGain: number;
  totalStolenSp: number;
  nearbyAlliesRewardedCount: number;
  critCount: number;
}

export function isSimgongCampUnit(
  unit: Pick<BattleUnit, 'specialRegimentId'>
): boolean {
  return unit.specialRegimentId === 'simgong_school';
}

export function isGuixinRegimentUnit(
  unit: Pick<BattleUnit, 'specialRegimentId'>
): boolean {
  return unit.specialRegimentId === 'simgong_guixin';
}

export function isCheonsimRegimentUnit(
  unit: Pick<BattleUnit, 'specialRegimentId'>
): boolean {
  return unit.specialRegimentId === 'simgong_cheonsim';
}

export function getGuixinDebuffBonus(
  attacker: Pick<BattleUnit, 'specialRegimentId' | 'specialRegimentLevel' | 'specialRegimentHeirloomActive'>,
  defender: Pick<BattleUnit, 'statuses'>
): { active: boolean; negCount: number; dmgBonusPct: number; extraPiercePct: number } {
  if (attacker.specialRegimentId !== 'simgong_guixin') {
    return { active: false, negCount: 0, dmgBonusPct: 0, extraPiercePct: 0 };
  }
  const negCount = defender.statuses.filter((s) => NEGATIVE_STATUS_TYPES.includes(s.type)).length;
  if (negCount <= 0) {
    return { active: false, negCount: 0, dmgBonusPct: 0, extraPiercePct: 0 };
  }
  const capped = Math.min(3, negCount);
  const lv = Math.min(MAX_REGIMENT_LEVEL, Math.max(1, attacker.specialRegimentLevel ?? 1));
  const basePct = 18 + Math.round(((lv - 1) * 22) / (MAX_REGIMENT_LEVEL - 1)); // Lv1: +18%, Lv10: +40%
  const dmgBonusPct = basePct + capped * 12; // Max at Lv10 with 3 stacks = +76%
  const extraPiercePct = attacker.specialRegimentHeirloomActive ? 25 : 0;
  return { active: true, negCount: capped, dmgBonusPct, extraPiercePct };
}

export function getCheonsimSanctuaryAura(
  unit: Pick<BattleUnit, 'team' | 'x' | 'y'>,
  allUnits: Pick<BattleUnit, 'team' | 'hp' | 'x' | 'y' | 'statuses' | 'specialRegimentId' | 'specialRegimentLevel'>[]
): { active: boolean; skillBonusPct: number; statusResistPct: number } {
  let bestLv = 0;
  for (const u of allUnits) {
    if (
      u.team === unit.team &&
      u.hp > 0 &&
      u.specialRegimentId === 'simgong_cheonsim' &&
      !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
      manhattanDist(u.x, u.y, unit.x, unit.y) <= 2
    ) {
      const lv = Math.min(MAX_REGIMENT_LEVEL, Math.max(1, u.specialRegimentLevel ?? 1));
      if (lv > bestLv) bestLv = lv;
    }
  }
  if (bestLv <= 0) {
    return { active: false, skillBonusPct: 0, statusResistPct: 0 };
  }
  return {
    active: true,
    skillBonusPct: 14 + (bestLv - 1), // Lv1: +14%, Lv10: +23%
    statusResistPct: 15 + Math.round(((bestLv - 1) * 10) / (MAX_REGIMENT_LEVEL - 1)), // Lv1: +15%, Lv10: +25%
  };
}

export function getCheonsimTalismanStrikeBonus(
  attacker: Pick<BattleUnit, 'specialRegimentId' | 'specialRegimentLevel' | 'stats' | 'affection'>
): number {
  if (attacker.specialRegimentId !== 'simgong_cheonsim') return 0;
  const lv = Math.min(MAX_REGIMENT_LEVEL, Math.max(1, attacker.specialRegimentLevel ?? 1));
  const aff = Math.max(0, attacker.affection ?? 0);
  return Math.round((attacker.stats.mag * 0.24 + aff * 0.55) * (1 + lv * 0.05));
}

export function getCheonsimHealConvertRatio(
  attacker: Pick<BattleUnit, 'specialRegimentLevel'>
): number {
  const lv = Math.min(MAX_REGIMENT_LEVEL, Math.max(1, attacker.specialRegimentLevel ?? 1));
  return 0.35 + ((lv - 1) * 0.15) / (MAX_REGIMENT_LEVEL - 1); // 35% -> 50%
}

export function isRearSupportAllyUnit(
  unit: Pick<BattleUnit, 'troopClass' | 'row'>
): boolean {
  const cls = TROOP_CLASSES[unit.troopClass];
  if (!cls) return unit.row === 'BACK';
  return (
    cls.family === 'ARCHER' ||
    cls.family === 'STRATEGIST' ||
    unit.troopClass === 'siege' ||
    unit.row === 'BACK'
  );
}

export interface HyeonmuRearGuardResult<T = BattleUnit> {
  guardian: T;
  absorbPct: number;
  guardianTakenMitigationRatio: number;
  rearDmgReductionPct: number;
  reflectDefRatio: number;
  spGrantEach: number;
  isHeirloom: boolean;
}

export function getHyeonmuRearGuardForUnit<
  T extends Pick<
    BattleUnit,
    | 'uid'
    | 'name'
    | 'team'
    | 'hp'
    | 'x'
    | 'y'
    | 'row'
    | 'troopClass'
    | 'statuses'
    | 'specialRegimentId'
    | 'specialRegimentLevel'
    | 'specialRegimentHeirloomActive'
    | 'equippedSkillIds'
    | 'equippedNurtureSkillIds'
    | 'equippedTrainingSkillIds'
    | 'signatureSkillId'
    | 'legendAwakened'
    | 'heroId'
    | 'equippedTroopTemplateId'
    | 'equippedWeaponTemplateId'
    | 'equippedArmorTemplateId'
    | 'equippedHelmetTemplateId'
    | 'equippedGauntletTemplateId'
    | 'equippedBookTemplateId'
    | 'equippedShipTemplateId'
    | 'equippedHorseTemplateId'
    | 'equippedRingTemplateId'
    | 'equippedFlagTemplateId'
    | 'equippedTemplateIds'
  >
>(defender: Pick<BattleUnit, 'uid' | 'team' | 'x' | 'y' | 'row' | 'troopClass'>, allUnits: T[]): HyeonmuRearGuardResult<T> | null {
  if (!isRearSupportAllyUnit(defender)) return null;
  let bestGuardian: T | null = null;
  let bestScore = -1;
  for (const u of allUnits) {
    if (u.team !== defender.team || u.uid === defender.uid || u.hp <= 0) continue;
    if (u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) continue;
    const hasHyeonmu = u.specialRegimentId === 'hyeonmu_cheolong' || unitHasSkill(u, 'reg_cheolong_boho');
    if (!hasHyeonmu) continue;
    const isHeirloom = u.specialRegimentId === 'hyeonmu_cheolong' && Boolean(u.specialRegimentHeirloomActive);
    const radius = isHeirloom ? 3 : 2;
    const dist = manhattanDist(u.x, u.y, defender.x, defender.y);
    if (dist > radius) continue;
    const score = (isHeirloom ? 100 : 0) + (u.specialRegimentLevel ?? 1) * 5 - dist;
    if (score > bestScore) {
      bestScore = score;
      bestGuardian = u;
    }
  }
  if (!bestGuardian) return null;
  const isHeirloom =
    bestGuardian.specialRegimentId === 'hyeonmu_cheolong' &&
    Boolean(bestGuardian.specialRegimentHeirloomActive);
  const isLv10 = (bestGuardian.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL;
  return {
    guardian: bestGuardian,
    absorbPct: isHeirloom ? (isLv10 ? 75 : 60) : 40,
    guardianTakenMitigationRatio: isHeirloom ? (isLv10 ? 0.45 : 0.35) : 0.15,
    rearDmgReductionPct: isHeirloom ? (isLv10 ? 35 : 28) : 18,
    reflectDefRatio: isHeirloom ? (isLv10 ? 0.75 : 0.55) : 0.35,
    spGrantEach: isHeirloom ? (isLv10 ? 8 : 6) : 5,
    isHeirloom,
  };
}

export function resolveSimgongConsecutiveStrikes(params: {
  attacker: BattleUnit;
  defender: BattleUnit;
  baseHitDamage: number;
  critRate: number;
  critDmgPct?: number;
  nearbyAlliesCount: number;
  rng?: () => number;
  isSkill?: boolean;
}): SimgongStrikeResult {
  const {
    attacker,
    defender,
    baseHitDamage,
    critRate,
    critDmgPct = 155,
    nearbyAlliesCount,
    rng = Math.random,
    isSkill = false,
  } = params;

  const isSchool = isSimgongCampUnit(attacker);
  if (!isSchool) {
    return {
      isSimgongSchool: false,
      hitCount: 1,
      hits: [],
      totalDamage: 0,
      totalDrain: 0,
      totalHeal: 0,
      totalTianyuSpGain: 0,
      totalStolenSp: 0,
      nearbyAlliesRewardedCount: 0,
      critCount: 0,
    };
  }

  const lv = Math.max(1, attacker.specialRegimentLevel ?? 1);
  const isMaxLv = lv >= MAX_REGIMENT_LEVEL;
  const affection = Math.max(0, attacker.affection ?? 0);
  const critMult = 1.55 + Math.max(0, critDmgPct - 155) / 100;
  // 심공유파: 기본 2연격, Lv.5+ 또는 전승(전예) 시 3연격, 전예 만렙 시 기본공격 3연격
  const hitCount =
    attacker.specialRegimentId === 'simgong_school'
      ? lv >= 5 || attacker.heroId === 'tianyu'
        ? 3
        : 2
      : 2;

  const isTianyuPrimary =
    attacker.heroId === 'tianyu' && attacker.specialRegimentId === 'simgong_school';

  let remainingTargetHp = Math.max(0, defender.hp);
  let remainingTargetSp = Math.max(0, defender.sp);
  let totalDamage = 0;
  let totalDrain = 0;
  let totalHeal = 0;
  let totalTianyuSpGain = 0;
  let totalStolenSp = 0;
  let critCount = 0;
  let nearbyAlliesRewarded = 0;

  const hits: SimgongStrikeResult['hits'] = [];

  for (let i = 0; i < hitCount; i++) {
    if (remainingTargetHp <= 0) break;
    const hitCritRate = Math.min(100, Math.max(10, critRate + (i > 0 ? 5 : 0)));
    const isCrit = rng() * 100 < hitCritRate;
    if (isCrit) critCount += 1;

    // 첫 타는 기본 피해 100% (스킬의 경우 추가 연격분은 42~48%로 스케일), 연속타는 58% + 레벨*2%
    const strikeScale =
      i === 0
        ? isSkill
          ? 0.45
          : 1.0
        : isSkill
        ? 0.36 + lv * 0.015
        : 0.56 + lv * 0.02;

    const rawStrike = Math.max(8, Math.round(baseHitDamage * strikeScale * (isCrit ? critMult : 1)));
    // 친화 스탯 비례 적 병력 감소 및 아군 흡수
    const drainRatio = 0.018 + Math.min(120, affection) * 0.0007 + lv * 0.002;
    const rawDrain = Math.round(
      (defender.stats.maxHp * drainRatio + affection * (0.65 + lv * 0.08)) *
        (isCrit ? Math.min(1.85, critMult * 0.85) : 1)
    );
    const actualStrike = Math.min(remainingTargetHp, rawStrike);
    remainingTargetHp = Math.max(0, remainingTargetHp - actualStrike);
    const actualDrain = Math.min(remainingTargetHp, rawDrain);
    remainingTargetHp = Math.max(0, remainingTargetHp - actualDrain);
    const healRatio = isMaxLv ? 1.0 : 0.8;
    const healAmount = Math.max(actualDrain > 0 ? 1 : 0, Math.round(actualDrain * healRatio));

    let tianyuSpGain = 0;
    let tianyuStealSp = 0;
    let nearbyAllySpEach = 0;

    if (isTianyuPrimary) {
      const spGainChance = Math.min(0.9, 0.65 + lv * 0.02);
      if (rng() < spGainChance) {
        tianyuSpGain = Math.floor(rng() * 4) + 1; // 1~4 SP
      }
      if (isMaxLv && remainingTargetSp > 0) {
        const stealChance = 0.65;
        if (rng() < stealChance) {
          const desiredSteal = Math.max(1, Math.min(4, Math.max(1, nearbyAlliesCount)));
          tianyuStealSp = Math.min(remainingTargetSp, desiredSteal);
          remainingTargetSp = Math.max(0, remainingTargetSp - tianyuStealSp);
          if (nearbyAlliesCount > 0 && tianyuStealSp > 0) {
            nearbyAllySpEach = 1;
            nearbyAlliesRewarded = Math.max(nearbyAlliesRewarded, nearbyAlliesCount);
          } else if (tianyuStealSp > 0) {
            tianyuSpGain += tianyuStealSp;
          }
        }
      }
    }

    totalDamage += actualStrike + actualDrain;
    totalDrain += actualDrain;
    totalHeal += healAmount;
    totalTianyuSpGain += tianyuSpGain;
    totalStolenSp += tianyuStealSp;

    hits.push({
      hitIndex: i + 1,
      isCrit,
      strikeDamage: actualStrike,
      affectionDrain: actualDrain,
      healAmount,
      tianyuSpGain,
      tianyuStealSp,
      nearbyAllySpEach,
    });
  }

  return {
    isSimgongSchool: true,
    hitCount: hits.length,
    hits,
    totalDamage,
    totalDrain,
    totalHeal,
    totalTianyuSpGain,
    totalStolenSp,
    nearbyAlliesRewardedCount: nearbyAlliesRewarded,
    critCount,
  };
}

export const POSITIVE_STATUS_TYPES: StatusEffectType[] = [
  'ATK_UP',
  'DEF_UP',
  'SHIELD',
];

export const NEGATIVE_STATUS_TYPES: StatusEffectType[] = [
  'BURN',
  'CONFUSION',
  'ROUT',
  'STUN',
  'SLOW',
  'MORALE_DOWN',
];

export const FULL_CLEANSE_SKILL_IDS = new Set<string>(FULL_CLEANSE_IDS_LIST);

export const SINGLE_CLEANSE_SKILL_IDS = new Set<string>(SINGLE_CLEANSE_IDS_LIST);

export function getEffectiveSkillAoeRadius(
  unit: BattleUnit,
  sk: SkillDef,
  unitFormationId?: FormationId
): number {
  if (
    sk.id === 'reg_musang_pokryeol' &&
    isLubuBingzhouFullConditionActive(unit, unitFormationId ?? unit.formationId)
  ) {
    return 1;
  }
  if (
    sk.id === 'reg_eumseong_gucho' &&
    unit.specialRegimentId === 'hyeonmu_cheolong' &&
    unit.specialRegimentHeirloomActive
  ) {
    return 3;
  }
  return sk.aoeRadius;
}

export function unitHasItem(
  unit: Pick<BattleUnit, 'equippedTroopTemplateId' | 'equippedTemplateIds'>,
  templateId: string
): boolean {
  return (
    unit.equippedTroopTemplateId === templateId ||
    Boolean(unit.equippedTemplateIds?.includes(templateId))
  );
}

export function unitHasSkill(
  unit: Pick<
    BattleUnit,
    | 'heroId'
    | 'equippedSkillIds'
    | 'equippedNurtureSkillIds'
    | 'equippedTrainingSkillIds'
    | 'signatureSkillId'
    | 'legendAwakened'
    | 'equippedTroopTemplateId'
    | 'equippedWeaponTemplateId'
    | 'equippedArmorTemplateId'
    | 'equippedHelmetTemplateId'
    | 'equippedGauntletTemplateId'
    | 'equippedBookTemplateId'
    | 'equippedShipTemplateId'
    | 'equippedHorseTemplateId'
    | 'equippedRingTemplateId'
    | 'equippedFlagTemplateId'
    | 'equippedTemplateIds'
    | 'specialRegimentId'
    | 'horseCombatSkillIds'
  >,
  skillId: string
): boolean {
  if (
    unit.signatureSkillId === skillId ||
    unit.equippedSkillIds.includes(skillId) ||
    unit.equippedNurtureSkillIds?.includes(skillId) ||
    unit.equippedTrainingSkillIds?.includes(skillId) ||
    unit.horseCombatSkillIds?.includes(skillId) ||
    (isMasterEligibleHero(unit.heroId) && skillId === getMasterSkillMeta(unit.heroId).id) ||
    getHeroSpecialRegimentSkillIds(unit.specialRegimentId, unit.heroId).includes(skillId) ||
    getUnitAllTreasureSkillIds(unit).includes(skillId)
  ) {
    return true;
  }
  return false;
}

export function hasNegativeStatus(unit: Pick<BattleUnit, 'statuses'>): boolean {
  return unit.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
}

export function isRangedIncomingAttack(
  attacker: Pick<BattleUnit, 'x' | 'y' | 'troopClass'>,
  defender: Pick<BattleUnit, 'x' | 'y'>,
  skill?: Pick<SkillDef, 'id' | 'range' | 'isRangedAttackSkill' | 'extraEffects'>
): boolean {
  const dist = manhattanDist(attacker.x, attacker.y, defender.x, defender.y);
  if (skill) {
    if (
      skill.isRangedAttackSkill ||
      skill.extraEffects?.some((e) => e.kind === 'MULTI_HIT') ||
      RANGED_ATTACK_SKILL_IDS.has(skill.id)
    ) {
      return true;
    }
    return skill.range >= 2 && dist >= 2;
  }
  const atkCls = TROOP_CLASSES[attacker.troopClass];
  return atkCls.family === 'ARCHER' || atkCls.attackRange >= 2 || dist >= 2;
}

export function isEnemyAdjacentToTroopAlly<
  T extends Pick<BattleUnit, 'team' | 'hp' | 'x' | 'y' | 'troopClass'>
>(enemy: T, allUnits: T[], allyTeam: 'ALLY' | 'ENEMY' = 'ALLY'): boolean {
  return allUnits.some(
    (u) =>
      u.team === allyTeam &&
      u.hp > 0 &&
      Boolean(u.troopClass) &&
      manhattanDist(u.x, u.y, enemy.x, enemy.y) === 1
  );
}

export interface UnitThreatEnvelope {
  moveTiles: Set<string>;
  directAttackTiles: Set<string>;
  directSkillTiles: Set<string>;
  moveAttackTiles: Set<string>;
  moveSkillTiles: Set<string>;
  maxBasicRange: number;
  maxReadySkillRange: number;
}

export function getUnitThreatEnvelope(params: {
  unit: BattleUnit;
  units: BattleUnit[];
  tiles: TerrainType[][];
  cols: number;
  rows: number;
  weather?: WeatherType;
}): UnitThreatEnvelope {
  const { unit, units, tiles, cols, rows, weather } = params;
  const curTerrain = tiles[unit.y]?.[unit.x] ?? 'PLAIN';
  const maxBasicRange = getEffectiveAttackRange(unit, curTerrain);
  const isIncapacitated = unit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION');
  const moveTiles = isIncapacitated
    ? new Set<string>()
    : getReachableTiles({ unit, units, tiles, cols, rows, weather });

  const skillIds = [
    ...(isMasterEligibleHero(unit.heroId) ? [getMasterSkillMeta(unit.heroId).id] : []),
    unit.signatureSkillId,
    ...unit.equippedSkillIds,
    ...getHeroSpecialRegimentSkillIds(unit.specialRegimentId, unit.heroId),
    ...getUnitAllTreasureSkillIds(unit),
  ];
  const readyOffensiveSkills = [...new Set(skillIds)]
    .map((id) => SKILLS[id] ?? HORSE_COMBAT_SKILLS[id])
    .filter((sk): sk is SkillDef => {
      if (!sk || sk.isPassive) return false;
      if (sk.type !== 'PHYSICAL' && sk.type !== 'STRATAGEM') return false;
      const lv = unit.skillLevels[sk.id] ?? 1;
      return (unit.cooldowns[sk.id] ?? 0) === 0 && unit.sp >= getSkillEffectiveSpCost(sk, lv);
    });

  const maxReadySkillRange =
    readyOffensiveSkills.length > 0
      ? Math.max(...readyOffensiveSkills.map((sk) => sk.range))
      : 0;

  const directAttackTiles = new Set<string>();
  const directSkillTiles = new Set<string>();
  const moveAttackTiles = new Set<string>();
  const moveSkillTiles = new Set<string>();

  const stampFrom = (
    ox: number,
    oy: number,
    isOrigin: boolean
  ) => {
    const t = tiles[oy]?.[ox] ?? 'PLAIN';
    const effRange = getEffectiveAttackRange(unit, t);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (x === ox && y === oy) continue;
        const dist = manhattanDist(ox, oy, x, y);
        const key = `${x},${y}`;
        if (dist <= effRange) {
          moveAttackTiles.add(key);
          if (isOrigin) directAttackTiles.add(key);
        }
        if (readyOffensiveSkills.length > 0) {
          const canSkillReach = readyOffensiveSkills.some((sk) => dist <= sk.range);
          if (canSkillReach) {
            moveSkillTiles.add(key);
            if (isOrigin) directSkillTiles.add(key);
          }
        }
      }
    }
  };

  if (!isIncapacitated) {
    stampFrom(unit.x, unit.y, true);
    for (const key of moveTiles) {
      const [mx, my] = key.split(',').map(Number);
      stampFrom(mx, my, false);
    }
  }

  return {
    moveTiles,
    directAttackTiles,
    directSkillTiles,
    moveAttackTiles,
    moveSkillTiles,
    maxBasicRange,
    maxReadySkillRange,
  };
}

export function getAllEnemyThreatTiles(params: {
  units: BattleUnit[];
  tiles: TerrainType[][];
  cols: number;
  rows: number;
  weather?: WeatherType;
}): {
  attackThreat: Set<string>;
  skillThreat: Set<string>;
} {
  const { units, tiles, cols, rows, weather } = params;
  const attackThreat = new Set<string>();
  const skillThreat = new Set<string>();

  for (const u of units) {
    if (u.team !== 'ENEMY' || u.hp <= 0) continue;
    if (u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) continue;
    const env = getUnitThreatEnvelope({ unit: u, units, tiles, cols, rows, weather });
    for (const k of env.moveAttackTiles) attackThreat.add(k);
    for (const k of env.moveSkillTiles) skillThreat.add(k);
  }

  return { attackThreat, skillThreat };
}

export interface UnitTerrainModifiers {
  terrain: TerrainType;
  terrainName: string;
  atkModPct: number;
  defBonusPct: number;
  dmgTakenReductionPct: number;
  evadeBonusPct: number;
  rangeBonus: number;
  moveCost: number;
  turnHpRegenPct: number;
  turnHpBurnPct: number;
  elemTerrainBonusPct: number;
  notes: string[];
  shortBadge: string;
  tooltipText: string;
}

export interface TerrainTacticalMod {
  atkModPct: number;
  moveCost: number;
  notes: string[];
}

/**
 * Single source of truth for troop-specific movement cost & attack modifier on each terrain.
 * Covers 평지(PLAIN), 숲(FOREST), 물가(WATERSIDE), 여울(RIVER), 안개 낀 늪(SWAMP), 산악(MOUNTAIN), 성채(FORTRESS), 화염지대(SCORCHED).
 */
export function getTerrainTacticalMod(
  unit: Pick<BattleUnit, 'troopClass' | 'element'> &
    Partial<Pick<BattleUnit, 'equippedShipTemplateId' | 'equippedTemplateIds'>>,
  terrain: TerrainType
): TerrainTacticalMod {
  const tInfo = TERRAIN_INFO[terrain];
  const fam = TROOP_CLASSES[unit.troopClass]?.family ?? 'SPEAR';
  const isWaterUnit = unit.element === 'WATER';
  const hasShip = Boolean(
    unit.equippedShipTemplateId || unit.equippedTemplateIds?.some((id) => id.includes('ship'))
  );
  let atkModPct = 0;
  let moveCost = tInfo.moveCost;
  const notes: string[] = [];

  if (terrain === 'PLAIN') {
    moveCost = 1;
    if (fam === 'CAVALRY') {
      atkModPct = 10;
      notes.push('기병 평지 돌격: 공격 +10% · 이동 소모 1');
    } else if (fam === 'ARCHER') {
      atkModPct = 5;
      notes.push('궁병 개활지 사격: 공격 +5% · 이동 소모 1');
    } else {
      notes.push('평지 표준 행군: 이동 소모 1');
    }
  } else if (terrain === 'FOREST') {
    if (fam === 'CAVALRY') {
      moveCost = 2;
      atkModPct = -12;
      notes.push('기병 숲 감속: 공격 -12% · 이동 소모 2');
    } else if (fam === 'SPEAR') {
      moveCost = 1;
      atkModPct = 8;
      notes.push('창병 숲 매복: 공격 +8% · 이동 소모 1');
    } else if (fam === 'ARCHER') {
      moveCost = 1;
      atkModPct = 8;
      notes.push('궁병 숲 저격: 공격 +8% · 이동 소모 1');
    } else if (fam === 'STRATEGIST') {
      moveCost = 1;
      atkModPct = 6;
      notes.push('책사 숲 은신: 공격 +6% · 이동 소모 1');
    } else {
      moveCost = 1;
      atkModPct = 4;
      notes.push('보병 숲 방진: 공격 +4% · 이동 소모 1');
    }
  } else if (terrain === 'WATERSIDE') {
    if (isWaterUnit || hasShip) {
      moveCost = 1;
      atkModPct = 12;
      notes.push('수(水)/전선 물가 적응: 공격 +12% · 이동 소모 1');
    } else if (fam === 'CAVALRY') {
      moveCost = 2;
      atkModPct = -5;
      notes.push('기병 물가 진군: 공격 -5% · 이동 소모 2 · 돌격 보너스 -10%');
    } else if (fam === 'STRATEGIST') {
      moveCost = 1;
      atkModPct = 8;
      notes.push('책사 물가 수계 유리: 공격 +8% · 이동 소모 1');
    } else {
      moveCost = 1;
      notes.push('물가 행군: 이동 소모 1');
    }
  } else if (terrain === 'RIVER') {
    if (isWaterUnit || hasShip) {
      moveCost = 1;
      atkModPct = 15;
      notes.push('수(水)/전선 도하 우세: 공격 +15% · 이동 소모 1');
    } else if (fam === 'CAVALRY') {
      moveCost = 3;
      atkModPct = -12;
      notes.push('기병 강 도하 난관: 공격 -12% · 이동 소모 3');
    } else if (fam === 'STRATEGIST') {
      moveCost = 2;
      atkModPct = 10;
      notes.push('책사 여울 수계 유리: 공격 +10% · 이동 소모 2');
    } else {
      moveCost = 2;
      atkModPct = -5;
      notes.push('여울 도하 감속: 공격 -5% · 이동 소모 2');
    }
  } else if (terrain === 'SWAMP') {
    if (isWaterUnit || hasShip) {
      moveCost = 2;
      atkModPct = 6;
      notes.push('수(水)/전선 늪지(안개) 적응: 공격 +6% · 이동 소모 2');
    } else if (fam === 'CAVALRY') {
      moveCost = 3;
      atkModPct = -20;
      notes.push('기병 늪지(안개) 침수: 공격 -20% · 이동 소모 3 · 돌격 불가');
    } else if (fam === 'STRATEGIST') {
      moveCost = 3;
      atkModPct = 4;
      notes.push('책사 안개 늪지 기습: 공격 +4% · 이동 소모 3');
    } else {
      moveCost = 3;
      atkModPct = -10;
      notes.push('늪지(안개) 진흙 감속: 공격 -10% · 이동 소모 3');
    }
  } else if (terrain === 'MOUNTAIN') {
    moveCost = 2;
    if (fam === 'CAVALRY') {
      atkModPct = -15;
      notes.push('기병 산악 난관: 공격 -15% · 이동 소모 2 · 돌격 보너스 -20%');
    } else if (fam === 'ARCHER') {
      atkModPct = 12;
      notes.push('궁병 고지 제압: 공격 +12% · 이동 소모 2');
    } else if (fam === 'SPEAR') {
      atkModPct = 12;
      notes.push('창병 협로 방진: 공격 +12% · 이동 소모 2');
    }
  }

  return { atkModPct, moveCost, notes };
}

export function getUnitTerrainModifiers(
  unit: Pick<BattleUnit, 'troopClass' | 'element' | 'traits'> &
    Partial<Pick<BattleUnit, 'equippedWeaponTemplateId' | 'equippedShipTemplateId' | 'equippedTemplateIds' | 'debuffMitigation'>>,
  terrain: TerrainType,
  weather: WeatherType = 'CLEAR'
): UnitTerrainModifiers {
  const tInfo = TERRAIN_INFO[terrain];
  const fam = TROOP_CLASSES[unit.troopClass]?.family ?? 'SPEAR';
  const tactical = getTerrainTacticalMod(unit, terrain);
  let atkModPct = tactical.atkModPct;
  let defBonusPct = tInfo.defBonus + ((terrain === 'MOUNTAIN' || terrain === 'RIVER' || terrain === 'WATERSIDE' || terrain === 'SWAMP' || terrain === 'FOREST' || terrain === 'SCORCHED') ? (unit.debuffMitigation?.terrainDefBonusPct ?? 0) : 0);
  let dmgTakenReductionPct = 0;
  let evadeBonusPct = tInfo.evadeBonus;
  let rangeBonus = 0;
  const moveCost = Math.max(1, tactical.moveCost - (tactical.moveCost > 1 ? (unit.debuffMitigation?.roughTerrainCostDiscount ?? 0) : 0));
  const turnHpRegenPct =
    terrain === 'FORTRESS'
      ? 6
      : terrain === 'WATERSIDE' && (unit.element === 'WATER' || Boolean(unit.equippedTemplateIds?.some((id) => id.includes('ship'))))
      ? 3
      : 0;
  const scorchWeatherMult =
    weather === 'WIND' ? 1.2 : weather === 'RAIN' || weather === 'SNOW' ? 0.65 : 1.0;
  const turnHpBurnPct =
    terrain === 'SCORCHED'
      ? Math.max(1, Math.min(10, Math.round(6 * scorchWeatherMult * (unit.debuffMitigation?.scorchedDmgMult ?? 1))))
      : terrain === 'SWAMP' && unit.element !== 'WATER'
      ? 3
      : 0;
  let elemTerrainBonusPct = 0;
  const notes: string[] = [...tactical.notes];

  if (fam === 'ARCHER' && (terrain === 'FOREST' || terrain === 'MOUNTAIN' || terrain === 'FORTRESS')) {
    rangeBonus = 1;
    notes.push(`${tInfo.name} 사격 고지: 사거리 +1`);
  }

  if (unit.traits.includes('iron_bulwark') && (terrain === 'FOREST' || terrain === 'FORTRESS')) {
    dmgTakenReductionPct += 22;
    notes.push(`철벽 특성(${tInfo.name}): 받는 피해 -22%`);
  }
  if (unit.traits.includes('phantom_step') && terrain === 'FOREST') {
    evadeBonusPct += 15;
    notes.push('허보 특성(숲): 회피 +15% 추가');
  }

  if (unit.element === 'FIRE' && terrain === 'SCORCHED') {
    elemTerrainBonusPct = 15;
    notes.push('화(火) 속성 화염지대 공명: 화계 위력 +15%');
  } else if (unit.element === 'WATER' && terrain === 'RIVER') {
    elemTerrainBonusPct = 15;
    notes.push('수(水) 속성 여울 공명: 수계 위력 +15%');
  } else if (unit.element === 'WATER' && terrain === 'WATERSIDE') {
    elemTerrainBonusPct = 12;
    notes.push('수(水) 속성 물가 공명: 수계 위력 +12% · 턴 회복 +3%');
  } else if (unit.element === 'WATER' && terrain === 'SWAMP') {
    elemTerrainBonusPct = 10;
    notes.push('수(水) 속성 늪지 적응: 수계 위력 +10% · 침수 면제');
  } else if (terrain === 'WATERSIDE') {
    notes.push('습윤한 물가: 화공(火) 피격 피해 -15%');
  } else if (terrain === 'SWAMP') {
    notes.push('진흙 늪지: 화공(火) 피격 피해 -20% · 비수속성 병력 -3%');
  } else if (terrain === 'FOREST' && unit.element === 'WOOD') {
    notes.push('숲 지형 엄폐 · 단 화계 피격 시 화상 취약(+25%)');
  }

  const hasFeatherFan = unitHasWeapon(unit, 'wpn_feather_fan') || unitHasWeapon(unit, 'wpn_mythic_kunlun_fan');
  if (weather === 'WIND') {
    if (fam === 'ARCHER') notes.push('강풍 기상: 궁병 공격 +10% · 치명 +3%');
    else notes.push('강풍 기상: 화계 +30% · 책략 +5% · 치명 +3%');
  } else if (weather === 'FOG' && fam === 'ARCHER' && !unit.traits.includes('sharp_eye')) {
    notes.push(
      hasFeatherFan
        ? '안개 기상: 백우선 [기책]으로 원거리 패널티 완화'
        : '안개 기상: 원거리 공격 -10%'
    );
  } else if (weather === 'RAIN') {
    if (fam === 'CAVALRY' && !hasFeatherFan) {
      notes.push('우천 기상: 기병 물리 -10% · 수계 +25% · 치유 +10%');
    } else {
      notes.push('우천 기상: 수계 +25% · 책략 +8% · 치유 +10% · 화계 -30%');
    }
  } else if (weather === 'SNOW') {
    evadeBonusPct = Math.max(0, evadeBonusPct - 5);
    notes.push('폭설 기상: 이동력 -1(최소 1) · 물리 -8% · 회피 -5% · 치유 -10%');
  }

  if (defBonusPct !== 0) {
    notes.unshift(`${tInfo.name} 기본 방어 ${defBonusPct > 0 ? `+${defBonusPct}` : defBonusPct}%${tInfo.evadeBonus > 0 ? ` · 회피 +${tInfo.evadeBonus}%` : ''}`);
  } else if (tInfo.evadeBonus > 0) {
    notes.unshift(`${tInfo.name} 회피 +${tInfo.evadeBonus}%`);
  }
  if (turnHpRegenPct > 0) notes.push(`성관 거점 보급: 턴 종료 시 병력 +${turnHpRegenPct}% 회복`);
  if (turnHpBurnPct > 0) notes.push(`화염 지형 피해: 턴 종료 시 병력 -${turnHpBurnPct}%`);

  const parts: string[] = [];
  if (atkModPct !== 0) parts.push(`공${atkModPct > 0 ? `+${atkModPct}` : atkModPct}%`);
  if (defBonusPct !== 0) parts.push(`방${defBonusPct > 0 ? `+${defBonusPct}` : defBonusPct}%`);
  if (dmgTakenReductionPct > 0) parts.push(`피격-${dmgTakenReductionPct}%`);
  if (evadeBonusPct > 0) parts.push(`회+${evadeBonusPct}%`);
  if (rangeBonus > 0) parts.push(`사+${rangeBonus}`);
  if (elemTerrainBonusPct > 0) parts.push(`${(ELEMENT_INFO[unit.element] ?? ELEMENT_INFO.FIRE).hanja}+${elemTerrainBonusPct}%`);
  if (turnHpRegenPct > 0) parts.push(`회복+${turnHpRegenPct}%`);
  if (turnHpBurnPct > 0) parts.push(`화상-${turnHpBurnPct}%`);

  const shortBadge = parts.length > 0 ? parts.slice(0, 2).join(' · ') : `${tInfo.name} 일반`;
  const tooltipText = `${tInfo.name} 지형 효과 — ${notes.length > 0 ? notes.join(' / ') : tInfo.desc}`;

  return {
    terrain,
    terrainName: tInfo.name,
    atkModPct,
    defBonusPct,
    dmgTakenReductionPct,
    evadeBonusPct,
    rangeBonus,
    moveCost,
    turnHpRegenPct,
    turnHpBurnPct,
    elemTerrainBonusPct,
    notes,
    shortBadge,
    tooltipText,
  };
}

export interface AdjacentBondAllyInfo {
  uid: string;
  heroId: string;
  name: string;
  bondLevel: number;
  atkBonusPct: number;
  loyalGuardianApplied: boolean;
}

export interface BattleTacticalContext {
  unitUid: string;
  adjacentBondAllies: AdjacentBondAllyInfo[];
  totalAdjacentBondAtkPct: number;
  coveringSpearman: { uid: string; name: string; absorbPct: number } | null;
  enemyCounter: {
    willCounter: boolean;
    reason: string;
    estDmg: number;
    spearCoveredBy?: string;
  } | null;
}

export function getBattleTacticalContext(params: {
  unit: BattleUnit;
  defender?: BattleUnit | null;
  allUnits: BattleUnit[];
  tiles: TerrainType[][];
  bonds: Record<string, BondState>;
  weather: WeatherType;
  formationId?: FormationId;
  enemyFormationId?: FormationId;
  formationLevel?: number;
  formationLevels?: Record<FormationId, number>;
  primaryEstimatedDamage?: number;
}): BattleTacticalContext {
  const {
    unit,
    defender = null,
    allUnits,
    tiles,
    bonds,
    weather,
    formationId,
    enemyFormationId,
    formationLevel,
    formationLevels,
    primaryEstimatedDamage,
  } = params;

  // 1. Adjacent bond passives
  const adjacentBondAllies: AdjacentBondAllyInfo[] = [];
  let totalAdjacentBondAtkPct = 0;
  for (const u of allUnits) {
    if (u.team === unit.team && u.uid !== unit.uid && u.hp > 0 && manhattanDist(u.x, u.y, unit.x, unit.y) <= 1) {
      const bond = bonds[makePairKey(unit.heroId, u.heroId)];
      if (!bond) continue;
      let pct = 0;
      let loyalApplied = false;
      if (bond.level >= 2) pct += 8;
      if (unit.traits.includes('loyal_guardian') && bond.level >= 1) {
        pct += 14;
        loyalApplied = true;
      }
      if (pct > 0) {
        totalAdjacentBondAtkPct += pct;
        adjacentBondAllies.push({
          uid: u.uid,
          heroId: u.heroId,
          name: u.name,
          bondLevel: bond.level,
          atkBonusPct: pct,
          loyalGuardianApplied: loyalApplied,
        });
      }
    }
  }

  // 2. Spearman / Heirloom Regiment Cover (hyeonmu_cheolong rear-support + danyang / baegibyeong / spear / cheongju heirloom)
  const hyeonmuRear = getHyeonmuRearGuardForUnit(unit, allUnits);
  const spear = getCoveringSpearman(unit, allUnits);
  const danyangGuard = allUnits.find(
    (u) =>
      u.team === unit.team &&
      u.uid !== unit.uid &&
      u.hp > 0 &&
      !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
      (u.specialRegimentId === 'danyang' || unitHasSkill(u, 'reg_danyang_cheolbyeok')) &&
      (u.isGuarding || u.statuses.some((s) => s.type === 'SHIELD' || s.type === 'DEF_UP')) &&
      manhattanDist(u.x, u.y, unit.x, unit.y) <= 1
  );
  const baegibyeongGuard = allUnits.find(
    (u) =>
      u.team === unit.team &&
      u.uid !== unit.uid &&
      u.hp > 0 &&
      !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
      u.specialRegimentId === 'baegibyeong' &&
      Boolean(u.specialRegimentHeirloomActive) &&
      manhattanDist(u.x, u.y, unit.x, unit.y) <= 1
  );
  const cheongjuGuard = allUnits.find(
    (u) =>
      u.team === unit.team &&
      u.uid !== unit.uid &&
      u.hp > 0 &&
      !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
      u.specialRegimentId === 'cheongju' &&
      Boolean(u.specialRegimentHeirloomActive) &&
      manhattanDist(u.x, u.y, unit.x, unit.y) <= 1
  );
  const coveringUnit =
    (hyeonmuRear ? hyeonmuRear.guardian : null) ??
    danyangGuard ??
    baegibyeongGuard ??
    spear ??
    cheongjuGuard;
  const coveringAbsorbPct = hyeonmuRear
    ? hyeonmuRear.absorbPct
    : danyangGuard
    ? danyangGuard.specialRegimentHeirloomActive
      ? (danyangGuard.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL
        ? 65
        : 50
      : 35
    : baegibyeongGuard
    ? (baegibyeongGuard.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL
      ? 38
      : 30
    : spear
    ? spear.troopClass === 'halberdier'
      ? 32
      : 25
    : cheongjuGuard
    ? (cheongjuGuard.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL
      ? 28
      : 20
    : 0;
  const coveringSpearman = coveringUnit
    ? {
        uid: coveringUnit.uid,
        name: coveringUnit.name,
        absorbPct: coveringAbsorbPct,
      }
    : null;

  // 3. Direct expected basic damage
  let directTotalEstDmg = 0;
  if (defender && defender.hp > 0) {
    const unitForm = unit.formationId ?? formationId;
    const defForm = defender.team === 'ALLY' ? (defender.formationId ?? formationId) : enemyFormationId;
    directTotalEstDmg =
      primaryEstimatedDamage ??
      previewAttackDamage({
        attacker: unit,
        defender,
        allUnits,
        bonds,
        weather,
        targetTerrain: tiles[defender.y]?.[defender.x] ?? 'PLAIN',
        attackerTerrain: tiles[unit.y]?.[unit.x] ?? 'PLAIN',
        formationId: unitForm,
        attackerFormationId: unitForm,
        defenderFormationId: defForm,
        formationLevel: unitForm ? formationLevels?.[unitForm] ?? formationLevel : formationLevel,
        formationLevels,
      }).estimatedDamage;
  }

  // 4. Enemy counterattack forecast (with melee spear/regiment cover absorption)
  let enemyCounter: BattleTacticalContext['enemyCounter'] = null;
  if (defender && unit.team === 'ALLY') {
    const defEffRange = getEffectiveAttackRange(defender, tiles[defender.y]?.[defender.x] ?? 'PLAIN');
    const inDefRange = manhattanDist(unit.x, unit.y, defender.x, defender.y) <= defEffRange;
    if (directTotalEstDmg >= defender.hp) {
      enemyCounter = { willCounter: false, reason: '일격 격파(반격 없음)', estDmg: 0 };
    } else if (unit.traits.includes('phantom_step')) {
      enemyCounter = { willCounter: false, reason: '허보 특성(반격 불가)', estDmg: 0 };
    } else if (defender.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) {
      enemyCounter = { willCounter: false, reason: '적 기절/혼란 상태', estDmg: 0 };
    } else if (!inDefRange) {
      enemyCounter = { willCounter: false, reason: `적 사거리 밖(사거리 ${defEffRange})`, estDmg: 0 };
    } else {
      const attForm = unit.formationId ?? formationId;
      const counterPreview = previewAttackDamage({
        attacker: defender,
        defender: unit,
        allUnits,
        bonds,
        weather,
        targetTerrain: tiles[unit.y]?.[unit.x] ?? 'PLAIN',
        attackerTerrain: tiles[defender.y]?.[defender.x] ?? 'PLAIN',
        formationId: enemyFormationId,
        attackerFormationId: enemyFormationId,
        defenderFormationId: attForm,
        formationLevel: enemyFormationId ? formationLevels?.[enemyFormationId] ?? formationLevel : formationLevel,
        formationLevels,
      });
      const defIsSpearVsCav =
        TROOP_CLASSES[defender.troopClass]?.family === 'SPEAR' &&
        TROOP_CLASSES[unit.troopClass]?.family === 'CAVALRY';
      const counterMult = defIsSpearVsCav
        ? defender.troopClass === 'halberdier'
          ? 1.15
          : 1.0
        : defender.traits.includes('unstoppable_might')
        ? 0.65
        : 0.5;
      const rawCounter = Math.max(8, Math.round(counterPreview.estimatedDamage * counterMult));
      const isMeleeCounter = defEffRange === 1;
      const netCounter =
        isMeleeCounter && coveringSpearman
          ? Math.max(4, rawCounter - Math.max(4, Math.round(rawCounter * (coveringSpearman.absorbPct / 100))))
          : rawCounter;
      const baekmaBlockChance = getBaekmaCounterBlockChance(unit);
      enemyCounter = {
        willCounter: baekmaBlockChance < 1,
        reason:
          baekmaBlockChance >= 1
            ? '백마의종 만렙 · 적 반사/반격 100% 차단'
            : baekmaBlockChance > 0
            ? `${defIsSpearVsCav ? '창병 기병 저지 반격' : '적 반격 가능'} (백마 30% 반격 실패)`
            : defIsSpearVsCav
            ? '창병 기병 저지 반격'
            : '적 반격 가능',
        estDmg: baekmaBlockChance >= 1 ? 0 : netCounter,
        spearCoveredBy: baekmaBlockChance >= 1 ? undefined : isMeleeCounter && coveringSpearman ? coveringSpearman.name : undefined,
      };
    }
  }

  return {
    unitUid: unit.uid,
    adjacentBondAllies,
    totalAdjacentBondAtkPct,
    coveringSpearman,
    enemyCounter,
  };
}

// === 성혼보주 (장수 영구 능력치 상승 구슬) 생산·뽑기·각인 유틸 ===
export function normalizeOrbBag(bag?: Partial<OrbBag>): OrbBag {
  return {
    COMMON: Math.max(0, Math.floor(bag?.COMMON ?? 0)),
    RARE: Math.max(0, Math.floor(bag?.RARE ?? 0)),
    EPIC: Math.max(0, Math.floor(bag?.EPIC ?? 0)),
    LEGENDARY: Math.max(0, Math.floor(bag?.LEGENDARY ?? 0)),
    MYTHIC: Math.max(0, Math.floor(bag?.MYTHIC ?? 0)),
  };
}

export function getHeroOrbBonusStats(hero?: Pick<HeroInstance, 'orbBonusStats'>): CoreStats {
  const b = hero?.orbBonusStats;
  return {
    str: Math.max(0, Math.min(ORB_STAT_BONUS_CAP, Math.floor(b?.str ?? 0))),
    int: Math.max(0, Math.min(ORB_STAT_BONUS_CAP, Math.floor(b?.int ?? 0))),
    ldr: Math.max(0, Math.min(ORB_STAT_BONUS_CAP, Math.floor(b?.ldr ?? 0))),
    agi: Math.max(0, Math.min(ORB_STAT_BONUS_CAP, Math.floor(b?.agi ?? 0))),
  };
}

export function getCitadelOrbDropWeights(
  buildings?: Partial<Record<BuildingId, number>>
): Record<OrbGrade, { weight: number; pct: number }> {
  const totalLv = getCitadelTotalLevel(buildings);
  const boost = Math.min(20, Math.floor(totalLv / 2));
  const rawWeights: Record<OrbGrade, number> = {
    COMMON: Math.max(24, Number((ORB_DEFS.COMMON.citadelWeightBase - boost * 1.2).toFixed(2))),
    RARE: Number((ORB_DEFS.RARE.citadelWeightBase + boost * 0.45).toFixed(2)),
    EPIC: Number((ORB_DEFS.EPIC.citadelWeightBase + boost * 0.4).toFixed(2)),
    LEGENDARY: Number((ORB_DEFS.LEGENDARY.citadelWeightBase + boost * 0.25).toFixed(2)),
    MYTHIC: Number((ORB_DEFS.MYTHIC.citadelWeightBase + boost * 0.1).toFixed(2)),
  };
  const sum = ORB_GRADES.reduce((acc, g) => acc + rawWeights[g], 0) || 100;
  return {
    COMMON: { weight: rawWeights.COMMON, pct: Number(((rawWeights.COMMON / sum) * 100).toFixed(1)) },
    RARE: { weight: rawWeights.RARE, pct: Number(((rawWeights.RARE / sum) * 100).toFixed(1)) },
    EPIC: { weight: rawWeights.EPIC, pct: Number(((rawWeights.EPIC / sum) * 100).toFixed(1)) },
    LEGENDARY: { weight: rawWeights.LEGENDARY, pct: Number(((rawWeights.LEGENDARY / sum) * 100).toFixed(1)) },
    MYTHIC: { weight: rawWeights.MYTHIC, pct: Number(((rawWeights.MYTHIC / sum) * 100).toFixed(1)) },
  };
}

function pickWeightedOrbGrade(
  weights: Record<OrbGrade, number>,
  rng: () => number = Math.random
): OrbGrade {
  const total = ORB_GRADES.reduce((acc, g) => acc + Math.max(0, weights[g] ?? 0), 0);
  if (total <= 0) return 'COMMON';
  let cursor = rng() * total;
  let lastPositive: OrbGrade = 'COMMON';
  for (const grade of ORB_GRADES) {
    const w = Math.max(0, weights[grade] ?? 0);
    if (w <= 0) continue;
    lastPositive = grade;
    cursor -= w;
    if (cursor <= 0) return grade;
  }
  return lastPositive;
}

export function produceCitadelOrbs(params: {
  count: number;
  gold: number;
  wood: number;
  iron: number;
  stone: number;
  buildings?: Partial<Record<BuildingId, number>>;
  orbBag?: Partial<OrbBag>;
  rng?: () => number;
}): {
  ok: boolean;
  reason?: string;
  rolledGrades: OrbGrade[];
  nextGold: number;
  nextWood: number;
  nextIron: number;
  nextStone: number;
  nextOrbBag: OrbBag;
} {
  const { count, gold, wood, iron, stone, buildings, orbBag, rng = Math.random } = params;
  const safeCount = Math.max(1, Math.min(999, Math.floor(count)));
  const needGold = ORB_CITADEL_CRAFT_COST.gold * safeCount;
  const needWood = ORB_CITADEL_CRAFT_COST.wood * safeCount;
  const needIron = ORB_CITADEL_CRAFT_COST.iron * safeCount;
  const needStone = ORB_CITADEL_CRAFT_COST.stone * safeCount;

  if (gold < needGold || wood < needWood || iron < needIron || stone < needStone) {
    return {
      ok: false,
      reason: `자원이 부족합니다 (필요: 은화 ${needGold} · 목재 ${needWood} · 철광 ${needIron} · 석재 ${needStone})`,
      rolledGrades: [],
      nextGold: gold,
      nextWood: wood,
      nextIron: iron,
      nextStone: stone,
      nextOrbBag: normalizeOrbBag(orbBag),
    };
  }

  const dropTable = getCitadelOrbDropWeights(buildings);
  const weightMap: Record<OrbGrade, number> = {
    COMMON: dropTable.COMMON.weight,
    RARE: dropTable.RARE.weight,
    EPIC: dropTable.EPIC.weight,
    LEGENDARY: dropTable.LEGENDARY.weight,
    MYTHIC: dropTable.MYTHIC.weight,
  };

  const nextBag = normalizeOrbBag(orbBag);
  const rolledGrades: OrbGrade[] = [];
  for (let i = 0; i < safeCount; i++) {
    const grade = pickWeightedOrbGrade(weightMap, rng);
    rolledGrades.push(grade);
    nextBag[grade] += 1;
  }

  return {
    ok: true,
    rolledGrades,
    nextGold: gold - needGold,
    nextWood: wood - needWood,
    nextIron: iron - needIron,
    nextStone: stone - needStone,
    nextOrbBag: nextBag,
  };
}

export function rollOrbGacha(params: {
  count: 1 | 10;
  gold: number;
  orbBag?: Partial<OrbBag>;
  rng?: () => number;
}): {
  ok: boolean;
  reason?: string;
  rolledGrades: OrbGrade[];
  nextGold: number;
  nextOrbBag: OrbBag;
} {
  const { count, gold, orbBag, rng = Math.random } = params;
  const price = count === 10 ? ORB_GACHA_PRICES.TEN : ORB_GACHA_PRICES.SINGLE;
  if (gold < price) {
    return {
      ok: false,
      reason: `은화가 부족합니다 (필요: ${price}은)`,
      rolledGrades: [],
      nextGold: gold,
      nextOrbBag: normalizeOrbBag(orbBag),
    };
  }

  const gachaWeights: Record<OrbGrade, number> = {
    COMMON: ORB_DEFS.COMMON.gachaWeight,
    RARE: ORB_DEFS.RARE.gachaWeight,
    EPIC: ORB_DEFS.EPIC.gachaWeight,
    LEGENDARY: ORB_DEFS.LEGENDARY.gachaWeight,
    MYTHIC: ORB_DEFS.MYTHIC.gachaWeight,
  };
  const guaranteedHighWeights: Record<OrbGrade, number> = {
    COMMON: 0,
    RARE: 0,
    EPIC: 72,
    LEGENDARY: 22,
    MYTHIC: 6,
  };

  const nextBag = normalizeOrbBag(orbBag);
  const rolledGrades: OrbGrade[] = [];
  let hasHighGrade = false;

  for (let i = 0; i < count; i++) {
    const isGuaranteedLast = count === 10 && i === 9 && !hasHighGrade;
    const grade = pickWeightedOrbGrade(isGuaranteedLast ? guaranteedHighWeights : gachaWeights, rng);
    if (grade === 'EPIC' || grade === 'LEGENDARY' || grade === 'MYTHIC') {
      hasHighGrade = true;
    }
    rolledGrades.push(grade);
    nextBag[grade] += 1;
  }

  return {
    ok: true,
    rolledGrades,
    nextGold: gold - price,
    nextOrbBag: nextBag,
  };
}

// === 상점 통합 랜덤 룰렛 (전용 보물 2종 로테이션 + 전술 비서 + 성혼보주 + 능력 병서) ===
export const ROULETTE_PRICES = {
  SINGLE: 200,
  TEN: 1800,
} as const;

export const ROULETTE_CATEGORY_WEIGHTS = {
  EXCLUSIVE_ITEM: 5,
  SKILL_BOOK: 34,
  GRADE_SLOT_ITEM: 14,
  ORB: 25,
  MILITARY_BOOK: 22,
} as const;

export const ROULETTE_MILITARY_BOOK_WEIGHTS: Record<MilitaryBookGrade, number> = {
  LOW: 36,
  MID: 32,
  HIGH: 22,
  LEGEND: 10,
};

export function pickRouletteFeaturedItems(
  excludeIds?: string[],
  rng: () => number = Math.random
): [string, string] {
  const pool = [...ROULETTE_EXCLUSIVE_ITEM_IDS];
  const excluded = new Set(excludeIds ?? []);
  const fresh = pool.filter((id) => !excluded.has(id));
  const shuffle = (arr: string[]) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1)) % (i + 1);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  };
  const prioritized = [...shuffle(fresh), ...shuffle(pool.filter((id) => excluded.has(id)))];
  const first = prioritized[0] ?? pool[0];
  const second = prioritized.find((id) => id !== first) ?? pool[1] ?? first;
  return [first, second];
}

export function rollRandomRoulette(params: {
  count: 1 | 10;
  gold: number;
  rouletteFeaturedItemIds?: [string, string];
  inventory: InventoryItem[];
  storedSkillBooks?: Record<string, number>;
  gradeSlotItems?: Partial<Record<SkillGradeTier, number>>;
  orbBag?: Partial<OrbBag>;
  droppedMilitaryBooks?: Partial<Record<MilitaryBookGrade, number>>;
  rng?: () => number;
}): {
  ok: boolean;
  reason?: string;
  results: RouletteSpinResult[];
  usedFeaturedItemIds: [string, string];
  nextRouletteFeaturedItemIds: [string, string];
  nextGold: number;
  nextInventory: InventoryItem[];
  nextStoredSkillBooks: Record<string, number>;
  nextGradeSlotItems: Record<SkillGradeTier, number>;
  nextOrbBag: OrbBag;
  nextDroppedMilitaryBooks: Record<MilitaryBookGrade, number>;
} {
  const {
    count,
    gold,
    rouletteFeaturedItemIds,
    inventory,
    storedSkillBooks = {},
    gradeSlotItems,
    orbBag,
    droppedMilitaryBooks = {},
    rng = Math.random,
  } = params;

  const price = count === 10 ? ROULETTE_PRICES.TEN : ROULETTE_PRICES.SINGLE;
  const normalizedBag = normalizeOrbBag(orbBag);
  const nextGradeSlotItems = normalizeGradeSlotItems(gradeSlotItems);
  const normalizedBooks: Record<MilitaryBookGrade, number> = {
    LOW: droppedMilitaryBooks.LOW ?? 0,
    MID: droppedMilitaryBooks.MID ?? 0,
    HIGH: droppedMilitaryBooks.HIGH ?? 0,
    LEGEND: droppedMilitaryBooks.LEGEND ?? 0,
  };
  const validFeatured =
    rouletteFeaturedItemIds &&
    rouletteFeaturedItemIds.length === 2 &&
    ROULETTE_EXCLUSIVE_ITEM_IDS.includes(rouletteFeaturedItemIds[0]) &&
    ROULETTE_EXCLUSIVE_ITEM_IDS.includes(rouletteFeaturedItemIds[1]) &&
    rouletteFeaturedItemIds[0] !== rouletteFeaturedItemIds[1]
      ? ([rouletteFeaturedItemIds[0], rouletteFeaturedItemIds[1]] as [string, string])
      : pickRouletteFeaturedItems([], rng);

  if (gold < price) {
    return {
      ok: false,
      reason: `은화가 부족합니다. (필요: ${price.toLocaleString()}은)`,
      results: [],
      usedFeaturedItemIds: validFeatured,
      nextRouletteFeaturedItemIds: validFeatured,
      nextGold: gold,
      nextInventory: [...inventory],
      nextStoredSkillBooks: { ...storedSkillBooks },
      nextGradeSlotItems,
      nextOrbBag: normalizedBag,
      nextDroppedMilitaryBooks: normalizedBooks,
    };
  }

  const tacticalPool = getTacticalGradeSkillPool();
  const orbWeights: Record<OrbGrade, number> = {
    COMMON: ORB_DEFS.COMMON.gachaWeight,
    RARE: ORB_DEFS.RARE.gachaWeight,
    EPIC: ORB_DEFS.EPIC.gachaWeight,
    LEGENDARY: ORB_DEFS.LEGENDARY.gachaWeight,
    MYTHIC: ORB_DEFS.MYTHIC.gachaWeight,
  };
  const highOrbWeights: Record<OrbGrade, number> = {
    COMMON: 0,
    RARE: 0,
    EPIC: 72,
    LEGENDARY: 22,
    MYTHIC: 6,
  };

  const nextInventory: InventoryItem[] = [...inventory];
  const nextStoredSkillBooks: Record<string, number> = { ...storedSkillBooks };
  const results: RouletteSpinResult[] = [];
  let hadHighTier = false;

  for (let i = 0; i < count; i++) {
    const isPitySlot = count === 10 && i === 9 && !hadHighTier;
    let kind: RouletteSpinResult['kind'];
    if (isPitySlot) {
      const hr = rng() * 100;
      kind =
        hr < 15
          ? 'EXCLUSIVE_ITEM'
          : hr < 48
          ? 'SKILL_BOOK'
          : hr < 64
          ? 'GRADE_SLOT_ITEM'
          : hr < 84
          ? 'ORB'
          : 'MILITARY_BOOK';
    } else {
      const r = rng() * 100;
      const wEx = ROULETTE_CATEGORY_WEIGHTS.EXCLUSIVE_ITEM;
      const wSk = wEx + ROULETTE_CATEGORY_WEIGHTS.SKILL_BOOK;
      const wSlot = wSk + ROULETTE_CATEGORY_WEIGHTS.GRADE_SLOT_ITEM;
      const wOrb = wSlot + ROULETTE_CATEGORY_WEIGHTS.ORB;
      kind =
        r < wEx
          ? 'EXCLUSIVE_ITEM'
          : r < wSk
          ? 'SKILL_BOOK'
          : r < wSlot
          ? 'GRADE_SLOT_ITEM'
          : r < wOrb
          ? 'ORB'
          : 'MILITARY_BOOK';
    }

    if (kind === 'EXCLUSIVE_ITEM') {
      hadHighTier = true;
      const tplId = rng() < 0.5 ? validFeatured[0] : validFeatured[1];
      const tpl = ITEM_TEMPLATES[tplId];
      const instanceId = `rlt_${Date.now()}_${i}_${Math.floor(rng() * 1e6)}`;
      nextInventory.push({
        instanceId,
        templateId: tplId,
        upgradeLevel: 0,
      });
      results.push({
        kind: 'EXCLUSIVE_ITEM',
        title: tpl?.name ?? tplId,
        subtitle: '룰렛 전용 보물 (무제한 스킬)',
        rarityLabel: tpl?.rarity === 'EPIC' ? '영웅 한정' : '전설 한정',
        accentColor: '#F5C469',
        itemTemplateId: tplId,
        isHighlight: true,
      });
    } else if (kind === 'SKILL_BOOK') {
      const bookGrade = rollRandomSkillBookGrade(rng, isPitySlot);
      if (bookGrade === 'LEGEND' || bookGrade === 'S') hadHighTier = true;
      const picked = pickWeightedGradeSkill(
        tacticalPool,
        rng,
        isPitySlot || bookGrade === 'LEGEND' || bookGrade === 'S'
      );
      const key = makeSkillBookKey(picked.id, bookGrade);
      nextStoredSkillBooks[key] = (nextStoredSkillBooks[key] ?? 0) + 1;
      const tier = getSkillGradeTier(picked) ?? 'COMMON';
      results.push({
        kind: 'SKILL_BOOK',
        title: picked.name,
        subtitle: `${SKILL_GRADE_TIER_LABELS[tier]} · ${getSkillBookGradeLabel(bookGrade)} 비서`,
        rarityLabel: `${SKILL_GRADE_TIER_LABELS[tier].replace(' 스킬', '')} · ${getSkillBookGradeLabel(bookGrade)}`,
        accentColor: getSkillBookGradeColor(bookGrade),
        skillId: picked.id,
        skillGrade: bookGrade,
        slotTier: tier,
        isHighlight: bookGrade === 'LEGEND' || bookGrade === 'S' || tier === 'RARE',
      });
    } else if (kind === 'GRADE_SLOT_ITEM') {
      const slotTier = rollSkillGradeTier(rng, isPitySlot);
      if (slotTier === 'RARE' || slotTier === 'ADVANCED') hadHighTier = true;
      nextGradeSlotItems[slotTier] = (nextGradeSlotItems[slotTier] ?? 0) + 1;
      const accent =
        slotTier === 'RARE' ? '#C084FC' : slotTier === 'ADVANCED' ? '#60A5FA' : '#7DD3A8';
      results.push({
        kind: 'GRADE_SLOT_ITEM',
        title: GRADE_SLOT_ITEM_LABELS[slotTier],
        subtitle: `${SKILL_GRADE_TIER_LABELS[slotTier]} 습득 슬롯 +1 확장`,
        rarityLabel: SKILL_GRADE_TIER_LABELS[slotTier],
        accentColor: accent,
        slotTier,
        isHighlight: slotTier === 'RARE',
      });
    } else if (kind === 'ORB') {
      const orbGrade = pickWeightedOrbGrade(isPitySlot ? highOrbWeights : orbWeights, rng);
      if (orbGrade === 'EPIC' || orbGrade === 'LEGENDARY' || orbGrade === 'MYTHIC') {
        hadHighTier = true;
      }
      normalizedBag[orbGrade] += 1;
      const orbDef = ORB_DEFS[orbGrade];
      results.push({
        kind: 'ORB',
        title: orbDef.name,
        subtitle: `능력치 +${orbDef.statGain} 성혼보주`,
        rarityLabel: orbDef.hanja,
        accentColor: orbDef.accentColor,
        orbGrade,
        isHighlight: orbGrade === 'LEGENDARY' || orbGrade === 'MYTHIC',
      });
    } else {
      let mbGrade: MilitaryBookGrade;
      if (isPitySlot) {
        mbGrade = rng() < 0.35 ? 'LEGEND' : 'HIGH';
      } else {
        const mr = rng() * 100;
        mbGrade =
          mr < ROULETTE_MILITARY_BOOK_WEIGHTS.LEGEND
            ? 'LEGEND'
            : mr < ROULETTE_MILITARY_BOOK_WEIGHTS.LEGEND + ROULETTE_MILITARY_BOOK_WEIGHTS.HIGH
            ? 'HIGH'
            : mr <
              ROULETTE_MILITARY_BOOK_WEIGHTS.LEGEND +
                ROULETTE_MILITARY_BOOK_WEIGHTS.HIGH +
                ROULETTE_MILITARY_BOOK_WEIGHTS.MID
            ? 'MID'
            : 'LOW';
      }
      if (mbGrade === 'HIGH' || mbGrade === 'LEGEND') hadHighTier = true;
      normalizedBooks[mbGrade] = (normalizedBooks[mbGrade] ?? 0) + 1;
      const mbDef = MILITARY_BOOK_DROPS[mbGrade];
      const mbRarityLabel =
        mbGrade === 'LEGEND' ? '전설 병서' : mbGrade === 'HIGH' ? '상급 병서' : mbGrade === 'MID' ? '중급 병서' : '초급 병서';
      results.push({
        kind: 'MILITARY_BOOK',
        title: mbDef.name,
        subtitle: `병서 수련 EXP +${mbDef.expGain.toLocaleString()}`,
        rarityLabel: mbRarityLabel,
        accentColor: mbDef.color,
        militaryBookGrade: mbGrade,
        isHighlight: mbGrade === 'LEGEND' || mbGrade === 'HIGH',
      });
    }
  }

  // 매 회전마다 룰렛 전용 보물 2종을 새로운 2종으로 로테이션
  const nextRouletteFeaturedItemIds = pickRouletteFeaturedItems(validFeatured, rng);

  return {
    ok: true,
    results,
    usedFeaturedItemIds: validFeatured,
    nextRouletteFeaturedItemIds,
    nextGold: gold - price,
    nextInventory,
    nextStoredSkillBooks,
    nextGradeSlotItems,
    nextOrbBag: normalizedBag,
    nextDroppedMilitaryBooks: normalizedBooks,
  };
}

export function applyOrbToHero(params: {
  hero: HeroInstance;
  grade: OrbGrade;
  stat: keyof CoreStats;
  orbBag?: Partial<OrbBag>;
  count?: number;
}): {
  ok: boolean;
  reason?: string;
  gain: number;
  usedCount: number;
  nextHero: HeroInstance;
  nextOrbBag: OrbBag;
} {
  const { hero, grade, stat, orbBag, count = 1 } = params;
  const nextBag = normalizeOrbBag(orbBag);
  if (nextBag[grade] <= 0) {
    return {
      ok: false,
      reason: `${ORB_DEFS[grade].name} 보유 수량이 부족합니다.`,
      gain: 0,
      usedCount: 0,
      nextHero: hero,
      nextOrbBag: nextBag,
    };
  }

  const curBonus = getHeroOrbBonusStats(hero);
  let headroom = ORB_STAT_BONUS_CAP - curBonus[stat];
  if (headroom <= 0) {
    return {
      ok: false,
      reason: `해당 능력치의 보주 각인 상한(+${ORB_STAT_BONUS_CAP})에 도달했습니다.`,
      gain: 0,
      usedCount: 0,
      nextHero: hero,
      nextOrbBag: nextBag,
    };
  }

  const targetCount = Math.max(1, Math.min(Math.floor(count), nextBag[grade]));
  const rawGain = ORB_DEFS[grade].statGain;
  let totalGain = 0;
  let usedCount = 0;
  while (usedCount < targetCount && headroom > 0) {
    const stepGain = Math.min(rawGain, headroom);
    totalGain += stepGain;
    headroom -= stepGain;
    usedCount += 1;
    nextBag[grade] -= 1;
  }

  const nextOrbBonus: CoreStats = {
    ...curBonus,
    [stat]: curBonus[stat] + totalGain,
  };

  return {
    ok: true,
    gain: totalGain,
    usedCount,
    nextHero: {
      ...hero,
      orbBonusStats: nextOrbBonus,
    },
    nextOrbBag: nextBag,
  };
}

export function shouldShowUnitBanner(unit: {
  specialRegimentId?: string;
  equippedTroopTemplateId?: string;
  strategicFlagId?: string;
  equippedFlagTemplateId?: string;
}): boolean {
  return Boolean(
    unit.specialRegimentId ||
      unit.equippedTroopTemplateId ||
      unit.strategicFlagId ||
      unit.equippedFlagTemplateId
  );
}

export function getUnitBannerLabel(unit: {
  specialRegimentId?: string;
  equippedTroopTemplateId?: string;
  strategicFlagId?: string;
  equippedFlagTemplateId?: string;
}): string | null {
  if (!shouldShowUnitBanner(unit)) return null;
  if (unit.specialRegimentId) {
    const reg = SPECIAL_REGIMENT_MAP[unit.specialRegimentId];
    if (reg?.hanja) return reg.hanja.slice(0, 2);
    if (reg?.name) return reg.name.slice(0, 2);
  }
  if (unit.strategicFlagId) {
    const flag = STRATEGIC_FLAG_MAP[unit.strategicFlagId];
    if (flag?.hanja) return flag.hanja.slice(0, 2);
    if (flag?.name) return flag.name.slice(0, 2);
  }
  const flagTplId = unit.equippedFlagTemplateId ?? unit.equippedTroopTemplateId;
  if (flagTplId && ITEM_TEMPLATES[flagTplId]) {
    return ITEM_TEMPLATES[flagTplId].name.slice(0, 2);
  }
  return '軍';
}

export function getFormationTerrainLabel(formationId: FormationId): string {
  switch (formationId) {
    case 'PURSUIT':
    case 'CRANE':
    case 'SQUARE':
    case 'HEXAGRAM':
    case 'SAMJAE':
      return '평지형';
    case 'FISH':
    case 'ARROW':
    case 'BAISHUI':
    case 'HWARYONG':
      return '돌격형';
    case 'SNAKE':
    case 'ANHANG':
      return '기동형';
    case 'CRESCENT':
    case 'BAGUA':
      return '기습형';
    case 'IRON_BUCKET':
    case 'TAEGEUK':
      return '수성형';
    default:
      return '평지형';
  }
}

export const MAX_ITEM_UPGRADE_LEVEL = 10;

export function getItemUpgradeCost(
  rarity: Rarity,
  currentLevel: number
): { gold: number; stones: number; iron: number } | null {
  const lv = Math.max(0, Math.floor(currentLevel || 0));
  if (lv >= MAX_ITEM_UPGRADE_LEVEL) return null;
  const rarityMult =
    rarity === 'MYTHIC'
      ? 2.2
      : rarity === 'LEGENDARY'
      ? 1.75
      : rarity === 'EPIC'
      ? 1.35
      : rarity === 'RARE'
      ? 1.05
      : 0.8;
  const step = lv + 1;
  return {
    gold: Math.round((85 + step * 55) * rarityMult),
    stones: Math.max(1, Math.round((1 + Math.floor(step / 2)) * (rarity === 'MYTHIC' ? 2 : rarity === 'LEGENDARY' ? 1.5 : 1))),
    iron: Math.round((8 + step * 5) * rarityMult),
  };
}

export function getItemSalvageYield(
  rarity: Rarity,
  upgradeLevel = 0
): { gold: number; stones: number; iron: number } {
  const lv = Math.max(0, Math.min(MAX_ITEM_UPGRADE_LEVEL, Math.floor(upgradeLevel || 0)));
  const baseMap: Record<Rarity, { gold: number; stones: number; iron: number }> = {
    COMMON: { gold: 45, stones: 1, iron: 6 },
    RARE: { gold: 95, stones: 2, iron: 12 },
    EPIC: { gold: 185, stones: 4, iron: 22 },
    LEGENDARY: { gold: 340, stones: 7, iron: 38 },
    MYTHIC: { gold: 600, stones: 12, iron: 60 },
  };
  const base = baseMap[rarity] ?? baseMap.COMMON;
  let investedGold = 0;
  let investedStones = 0;
  let investedIron = 0;
  for (let i = 0; i < lv; i += 1) {
    const c = getItemUpgradeCost(rarity, i);
    if (c) {
      investedGold += c.gold;
      investedStones += c.stones;
      investedIron += c.iron;
    }
  }
  return {
    gold: base.gold + Math.round(investedGold * 0.5),
    stones: base.stones + Math.round(investedStones * 0.55),
    iron: base.iron + Math.round(investedIron * 0.55),
  };
}

export interface CommanderTacticDef {
  id: CommanderTacticId;
  name: string;
  hanja: string;
  cpCost: number;
  targetMode: 'INSTANT' | 'TILE_3X3';
  targetTeam?: 'ALLY' | 'ENEMY';
  summary: string;
  accentColor: string;
}

export const COMMANDER_TACTICS: CommanderTacticDef[] = [
  {
    id: 'CMD_WAR_DRUM',
    name: '고취 북소리',
    hanja: '鼓吹',
    cpCost: 30,
    targetMode: 'INSTANT',
    targetTeam: 'ALLY',
    summary: '생존 전 아군 기력 +20 · 공격력 증가(2턴)',
    accentColor: '#E5BC66',
  },
  {
    id: 'CMD_IRON_WALL',
    name: '철벽 방진령',
    hanja: '鐵壁',
    cpCost: 35,
    targetMode: 'INSTANT',
    targetTeam: 'ALLY',
    summary: '전 아군 보호막·방어 강화(2턴) + 병력 14% 회복',
    accentColor: '#6BB5F5',
  },
  {
    id: 'CMD_SWIFT_MARCH',
    name: '신속 행군령',
    hanja: '疾行',
    cpCost: 30,
    targetMode: 'INSTANT',
    targetTeam: 'ALLY',
    summary: '전 아군 기력 +15 · 공격 강화(1턴) · 기동 태세 재정비(이동 초기화)',
    accentColor: '#5ED39B',
  },
  {
    id: 'CMD_TACTICAL_RAIN',
    name: '감우 기우령',
    hanja: '甘雨',
    cpCost: 35,
    targetMode: 'TILE_3X3',
    targetTeam: 'ALLY',
    summary: '지정 3×3 아군 해독·병력 20% 회복·기력 +12 + 초토 지형 진화',
    accentColor: '#48C4E8',
  },
  {
    id: 'CMD_CHAIN_FIRE',
    name: '단일 화계 진지',
    hanja: '火陣',
    cpCost: 35,
    targetMode: 'TILE_3X3',
    targetTeam: 'ENEMY',
    summary: '지정한 1개 지형(평지·숲)에 화계 진지 설치 · 진입 적 화상(1~2턴) 견제',
    accentColor: '#E05A47',
  },
  {
    id: 'CMD_AMBUSH_CHAOS',
    name: '기습 혼란령',
    hanja: '混亂',
    cpCost: 40,
    targetMode: 'TILE_3X3',
    targetTeam: 'ENEMY',
    summary: '지정 3×3 적 사기저하·둔화(2턴) · 중심 적 1턴 혼란',
    accentColor: '#B277E0',
  },
  {
    id: 'CMD_THUNDER_STRIKE',
    name: '구천 낙뢰진',
    hanja: '落雷',
    cpCost: 50,
    targetMode: 'TILE_3X3',
    targetTeam: 'ENEMY',
    summary: '지정 3×3 적 고위력 뇌전 계략(방무) · 중심 적 1턴 기절',
    accentColor: '#F3D25B',
  },
  {
    id: 'CMD_MORALE_SHATTER',
    name: '사면초가 공성계',
    hanja: '楚歌',
    cpCost: 45,
    targetMode: 'TILE_3X3',
    targetTeam: 'ENEMY',
    summary: '지정 3×3 적 사기저하·와해(2턴) + 기력 -25 붕괴',
    accentColor: '#E48264',
  },
];

export function getInitialCommanderPoints(
  warAcademyLevel: number,
  councilStrategistInt = 0
): number {
  const academyBonus = Math.max(0, warAcademyLevel) * 4;
  const intBonus = councilStrategistInt >= 45 ? 12 : councilStrategistInt >= 30 ? 8 : councilStrategistInt >= 20 ? 4 : 0;
  return Math.min(80, 25 + academyBonus + intBonus);
}

export function canTriggerHeroDuel(
  ally: BattleUnit,
  enemies: BattleUnit[],
  alreadyUsedThisBattle: boolean
): BattleUnit[] {
  if (alreadyUsedThisBattle) return [];
  if (ally.team !== 'ALLY' || ally.hp <= 0 || ally.hasActed) return [];
  const incapacitated = ally.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION');
  if (incapacitated) return [];
  return enemies.filter((e) => {
    if (e.hp <= 0) return false;
    const dist = Math.abs(e.x - ally.x) + Math.abs(e.y - ally.y);
    if (dist !== 1) return false;
    return Boolean(e.isBoss || e.level >= ally.level);
  });
}

export function evaluateDuelExchange(params: {
  ally: { str: number; agi: number; ldr: number; name: string };
  enemy: { str: number; agi: number; ldr: number; name: string };
  allyStance: 'POWER' | 'GUARD' | 'FEINT';
  enemyStance: 'POWER' | 'GUARD' | 'FEINT';
}): {
  allyDmgRatio: number;
  enemyDmgRatio: number;
  stanceOutcome: 'WIN' | 'LOSE' | 'DRAW';
  log: string;
} {
  const { ally, enemy, allyStance, enemyStance } = params;
  let stanceOutcome: 'WIN' | 'LOSE' | 'DRAW' = 'DRAW';
  if (
    (allyStance === 'POWER' && enemyStance === 'GUARD') ||
    (allyStance === 'GUARD' && enemyStance === 'FEINT') ||
    (allyStance === 'FEINT' && enemyStance === 'POWER')
  ) {
    stanceOutcome = 'WIN';
  } else if (allyStance !== enemyStance) {
    stanceOutcome = 'LOSE';
  }

  const allyScore = ally.str * 1.15 + ally.agi * 0.65 + ally.ldr * 0.45;
  const enemyScore = enemy.str * 1.15 + enemy.agi * 0.65 + enemy.ldr * 0.45;
  const diffFactor = Math.max(0.7, Math.min(1.45, allyScore / Math.max(40, enemyScore)));

  const stanceMultEnemy = stanceOutcome === 'WIN' ? 1.45 : stanceOutcome === 'DRAW' ? 1.0 : 0.72;
  const stanceMultAlly = stanceOutcome === 'WIN' ? 0.55 : stanceOutcome === 'DRAW' ? 0.92 : 1.32;

  const enemyDmgRatio = Number(Math.min(0.42, Math.max(0.14, 0.22 * diffFactor * stanceMultEnemy)).toFixed(3));
  const allyDmgRatio = Number(Math.min(0.32, Math.max(0.06, (0.14 / diffFactor) * stanceMultAlly)).toFixed(3));

  const stanceLabelMap: Record<'POWER' | 'GUARD' | 'FEINT', string> = {
    POWER: '맹공 강타',
    GUARD: '견수 반격',
    FEINT: '허실 간파',
  };
  const outcomeKo = stanceOutcome === 'WIN' ? '우세 제압!' : stanceOutcome === 'LOSE' ? '역습 허용' : '호각 교전';
  return {
    allyDmgRatio,
    enemyDmgRatio,
    stanceOutcome,
    log: `${ally.name}[${stanceLabelMap[allyStance]}] vs ${enemy.name}[${stanceLabelMap[enemyStance]}] → ${outcomeKo}`,
  };
}

// ============================================================
// 성채 독보 · 명장 전용 보물(명검·깃발·보무) 단조/투자 & 고난이도 드랍 엔진
// ============================================================

export const MAX_CITADEL_MASTER_FORGE_INVESTMENT = 20;
export const MAX_MASTER_TREASURE_ENHANCE = 10;

export interface CitadelMasterForgeEvaluation {
  citadelTotalLevel: number;
  forgeBuildingScore: number;
  investmentLevel: number;
  forgeScore: number;
  qualityTier: 1 | 2 | 3 | 4 | 5;
  qualityLabel: string;
  qualityColor: string;
  statMultiplier: number;
  nextInvestCost: {
    gold: number;
    wood: number;
    iron: number;
    stone: number;
  } | null;
}

const QUALITY_TIER_META: Record<1 | 2 | 3 | 4 | 5, { label: string; color: string }> = {
  1: { label: '정품 (正品)', color: '#5ED098' },
  2: { label: '명품 (名品)', color: '#60A5FA' },
  3: { label: '보물 (寶物)', color: '#A78BFA' },
  4: { label: '전설 (傳說)', color: '#F5B041' },
  5: { label: '신화 (神話)', color: '#F472B6' },
};

export function evaluateCitadelMasterForge(
  buildings?: Partial<Record<BuildingId, number>>,
  investmentLevel = 0
): CitadelMasterForgeEvaluation {
  const citadelTotalLevel = getCitadelTotalLevel(buildings);
  const inv = Math.max(0, Math.min(MAX_CITADEL_MASTER_FORGE_INVESTMENT, Math.floor(investmentLevel || 0)));
  const b = buildings ?? {};
  const forgeBuildingScore =
    (b.imperial_forge ?? 0) * 4 +
    (b.grand_citadel ?? 0) * 2 +
    (b.war_shrine ?? 0) * 2 +
    (b.iron_mine ?? 0) +
    (b.merchant_guild ?? 0) +
    (b.war_academy ?? 0);

  const forgeScore = Math.round(citadelTotalLevel * 1.1 + forgeBuildingScore * 2 + inv * 6);
  let qualityTier: 1 | 2 | 3 | 4 | 5 = 1;
  if (forgeScore >= 160) qualityTier = 5;
  else if (forgeScore >= 115) qualityTier = 4;
  else if (forgeScore >= 75) qualityTier = 3;
  else if (forgeScore >= 40) qualityTier = 2;

  const statMultiplier = Number(
    (1 + citadelTotalLevel * 0.012 + forgeBuildingScore * 0.014 + inv * 0.045 + (qualityTier - 1) * 0.08).toFixed(3)
  );
  const meta = QUALITY_TIER_META[qualityTier];

  const nextInvestCost =
    inv >= MAX_CITADEL_MASTER_FORGE_INVESTMENT
      ? null
      : {
          gold: 380 + inv * 160,
          wood: 28 + inv * 12,
          iron: 36 + inv * 16,
          stone: 28 + inv * 12,
        };

  return {
    citadelTotalLevel,
    forgeBuildingScore,
    investmentLevel: inv,
    forgeScore,
    qualityTier,
    qualityLabel: meta.label,
    qualityColor: meta.color,
    statMultiplier,
    nextInvestCost,
  };
}

export function computeMasterTreasureForgeStats(
  slotId: MasterTreasureSlotId,
  buildings?: Partial<Record<BuildingId, number>>,
  investmentLevel = 0
): {
  forge: CitadelMasterForgeEvaluation;
  name: string;
  stats: MasterTreasureStats;
} {
  const forge = evaluateCitadelMasterForge(buildings, investmentLevel);
  const def = MASTER_TREASURE_SLOT_DEFS[slotId];
  const m = forge.statMultiplier;
  const b = def.baseStats;

  const scaleInt = (v: number, pct = false) => {
    if (v <= 0) return 0;
    const raw = v * (pct ? 1 + (m - 1) * 0.65 : m);
    return Math.round(raw);
  };

  const stats: MasterTreasureStats = {
    atk: scaleInt(b.atk),
    mag: scaleInt(b.mag),
    def: scaleInt(b.def),
    hp: scaleInt(b.hp),
    str: scaleInt(b.str, true),
    int: scaleInt(b.int, true),
    ldr: scaleInt(b.ldr, true),
    agi: scaleInt(b.agi, true),
    crit: scaleInt(b.crit, true),
    evade: scaleInt(b.evade, true),
    move: b.move,
    startSp: scaleInt(b.startSp, true),
    defPiercePct: scaleInt(b.defPiercePct, true),
    dmgTakenReductionPct: scaleInt(b.dmgTakenReductionPct, true),
    counterDmgPct: scaleInt(b.counterDmgPct, true),
    lifestealPct: scaleInt(b.lifestealPct, true),
    specialSkillPct: scaleInt(b.specialSkillPct, true),
    magDef: scaleInt(b.magDef ?? 0, true),
    critDmgPct: scaleInt(b.critDmgPct ?? 0, true),
  };

  return {
    forge,
    name: def.tierNames[forge.qualityTier],
    stats,
  };
}

export function getMasterTreasureEffectiveStats(treasure: MasterTreasureInstance): MasterTreasureStats {
  const def = MASTER_TREASURE_SLOT_DEFS[treasure.slotId];
  const enh = Math.max(0, Math.min(MAX_MASTER_TREASURE_ENHANCE, Math.floor(treasure.enhancementLevel || 0)));
  const p = def.perEnhanceStats;
  const s = treasure.stats;
  return {
    atk: s.atk + Math.round((p.atk ?? 0) * enh),
    mag: s.mag + Math.round((p.mag ?? 0) * enh),
    def: s.def + Math.round((p.def ?? 0) * enh),
    hp: s.hp + Math.round((p.hp ?? 0) * enh),
    str: s.str + Math.round((p.str ?? 0) * enh),
    int: s.int + Math.round((p.int ?? 0) * enh),
    ldr: s.ldr + Math.round((p.ldr ?? 0) * enh),
    agi: s.agi + Math.round((p.agi ?? 0) * enh),
    crit: s.crit + Math.round((p.crit ?? 0) * enh),
    evade: s.evade + Math.round((p.evade ?? 0) * enh),
    move: s.move + Math.round((p.move ?? 0) * enh),
    startSp: s.startSp + Math.round((p.startSp ?? 0) * enh),
    defPiercePct: s.defPiercePct + Math.round((p.defPiercePct ?? 0) * enh),
    dmgTakenReductionPct: s.dmgTakenReductionPct + Math.round((p.dmgTakenReductionPct ?? 0) * enh),
    counterDmgPct: s.counterDmgPct + Math.round((p.counterDmgPct ?? 0) * enh),
    lifestealPct: s.lifestealPct + Math.round((p.lifestealPct ?? 0) * enh),
    specialSkillPct: s.specialSkillPct + Math.round((p.specialSkillPct ?? 0) * enh),
    magDef: (s.magDef ?? 0) + Math.round((p.magDef ?? 0) * enh),
    critDmgPct: (s.critDmgPct ?? 0) + Math.round((p.critDmgPct ?? 0) * enh),
  };
}

export function getMasterTreasureCraftCost(
  slotId: MasterTreasureSlotId,
  buildings?: Partial<Record<BuildingId, number>>,
  investmentLevel = 0
): {
  gold: number;
  wood: number;
  iron: number;
  stone: number;
  materials: Partial<Record<MasterTreasureMaterialId, number>>;
} {
  const forge = evaluateCitadelMasterForge(buildings, investmentLevel);
  const t = forge.qualityTier;
  const jadeNeed = t >= 4 || investmentLevel >= 8 ? 1 : 0;
  const materials: Partial<Record<MasterTreasureMaterialId, number>> =
    slotId === 'myeonggeom'
      ? {
          celestial_meteor_iron: 2 + (t >= 3 ? 1 : 0),
          taiji_spirit_core: 1,
          ...(jadeNeed > 0 ? { master_forge_jade: jadeNeed } : {}),
        }
      : slotId === 'gitteol'
      ? {
          crimson_cloud_silk: 2 + (t >= 3 ? 1 : 0),
          taiji_spirit_core: 1,
          ...(jadeNeed > 0 ? { master_forge_jade: jadeNeed } : {}),
        }
      : slotId === 'mokgeori'
      ? {
          taiji_spirit_core: 2 + (t >= 3 ? 1 : 0),
          crimson_cloud_silk: 1,
          celestial_meteor_iron: 1,
          ...(jadeNeed > 0 ? { master_forge_jade: jadeNeed } : {}),
        }
      : {
          celestial_meteor_iron: 1,
          crimson_cloud_silk: 1,
          taiji_spirit_core: 2 + (t >= 3 ? 1 : 0),
          ...(jadeNeed > 0 ? { master_forge_jade: jadeNeed } : {}),
        };

  return {
    gold: 520 + t * 140,
    wood: 45 + t * 12,
    iron: 55 + t * 15,
    stone: 45 + t * 12,
    materials,
  };
}

export function getMasterTreasureEnhanceCost(treasure: MasterTreasureInstance): {
  gold: number;
  stones: number;
  iron: number;
  materials: Partial<Record<MasterTreasureMaterialId, number>>;
} | null {
  const curLv = Math.max(0, Math.floor(treasure.enhancementLevel || 0));
  if (curLv >= MAX_MASTER_TREASURE_ENHANCE) return null;
  const step = curLv + 1;
  const primaryMat: MasterTreasureMaterialId =
    treasure.slotId === 'myeonggeom'
      ? 'celestial_meteor_iron'
      : treasure.slotId === 'gitteol'
      ? 'crimson_cloud_silk'
      : 'taiji_spirit_core';
  const secondaryMat: MasterTreasureMaterialId =
    treasure.slotId === 'bomu'
      ? 'celestial_meteor_iron'
      : treasure.slotId === 'mokgeori'
      ? 'crimson_cloud_silk'
      : 'taiji_spirit_core';

  const materials: Partial<Record<MasterTreasureMaterialId, number>> = {
    [primaryMat]: 1 + Math.floor(step / 4),
  };
  if (step >= 4) {
    materials[secondaryMat] = 1;
  }
  if (step >= 7) {
    materials.master_forge_jade = 1;
  }

  return {
    gold: 320 + step * 130,
    stones: 2 + Math.floor(step / 2),
    iron: 18 + step * 6,
    materials,
  };
}

export function getMasterTreasureSublimateInfo(
  treasure: MasterTreasureInstance,
  buildings?: Partial<Record<BuildingId, number>>,
  investmentLevel = 0
): {
  canSublimate: boolean;
  nextForge: CitadelMasterForgeEvaluation;
  nextName: string;
  nextBaseStats: MasterTreasureStats;
  cost: {
    gold: number;
    materials: Partial<Record<MasterTreasureMaterialId, number>>;
  };
} {
  const computed = computeMasterTreasureForgeStats(treasure.slotId, buildings, investmentLevel);
  const canSublimate = computed.forge.forgeScore > treasure.craftScore;
  const materials: Partial<Record<MasterTreasureMaterialId, number>> = {
    taiji_spirit_core: 1,
  };
  if (computed.forge.qualityTier >= 4) {
    materials.master_forge_jade = 1;
  }
  return {
    canSublimate,
    nextForge: computed.forge,
    nextName: computed.name,
    nextBaseStats: computed.stats,
    cost: {
      gold: 420 + computed.forge.qualityTier * 150,
      materials,
    },
  };
}

export interface MasterTreasureLoadoutEvaluation {
  equippedBySlot: Partial<Record<MasterTreasureSlotId, MasterTreasureInstance>>;
  equippedCount: 0 | 1 | 2 | 3 | 4;
  resonanceTier: 0 | 2 | 3 | 4;
  resonanceLabel: string;
  resonanceSummary: string;
  totals: MasterTreasureStats;
  resonanceBonuses: {
    atkPct: number;
    magPct: number;
    defPct: number;
    hpPct: number;
    critBonus: number;
    critDmgPct: number;
    magDef: number;
    defPiercePct: number;
    dmgTakenReductionPct: number;
    startSp: number;
    specialSkillPct: number;
  };
}

export function evaluateMasterTreasureLoadout(
  masterTreasures: MasterTreasureInstance[] = [],
  equippedMasterTreasures: Partial<Record<MasterTreasureSlotId, string>> = {}
): MasterTreasureLoadoutEvaluation {
  const byId = new Map(masterTreasures.map((t) => [t.instanceId, t]));
  const equippedBySlot: Partial<Record<MasterTreasureSlotId, MasterTreasureInstance>> = {};
  const totals: MasterTreasureStats = {
    atk: 0,
    mag: 0,
    def: 0,
    hp: 0,
    str: 0,
    int: 0,
    ldr: 0,
    agi: 0,
    crit: 0,
    evade: 0,
    move: 0,
    startSp: 0,
    defPiercePct: 0,
    dmgTakenReductionPct: 0,
    counterDmgPct: 0,
    lifestealPct: 0,
    specialSkillPct: 0,
    magDef: 0,
    critDmgPct: 0,
  };

  for (const slotId of ['myeonggeom', 'gitteol', 'bomu', 'mokgeori'] as MasterTreasureSlotId[]) {
    const instId = equippedMasterTreasures[slotId];
    if (!instId) continue;
    const item = byId.get(instId);
    if (!item || item.slotId !== slotId) continue;
    equippedBySlot[slotId] = item;
    const eff = getMasterTreasureEffectiveStats(item);
    totals.atk += eff.atk;
    totals.mag += eff.mag;
    totals.def += eff.def;
    totals.hp += eff.hp;
    totals.str += eff.str;
    totals.int += eff.int;
    totals.ldr += eff.ldr;
    totals.agi += eff.agi;
    totals.crit += eff.crit;
    totals.evade += eff.evade;
    totals.move += eff.move;
    totals.startSp += eff.startSp;
    totals.defPiercePct += eff.defPiercePct;
    totals.dmgTakenReductionPct += eff.dmgTakenReductionPct;
    totals.counterDmgPct += eff.counterDmgPct;
    totals.lifestealPct += eff.lifestealPct;
    totals.specialSkillPct += eff.specialSkillPct;
    totals.magDef += eff.magDef;
    totals.critDmgPct += eff.critDmgPct;
  }

  const equippedCount = Object.keys(equippedBySlot).length as 0 | 1 | 2 | 3 | 4;
  const resonanceTier: 0 | 2 | 3 | 4 =
    equippedCount >= 4 ? 4 : equippedCount === 3 ? 3 : equippedCount === 2 ? 2 : 0;
  const resonanceBonuses =
    resonanceTier === 4
      ? {
          atkPct: 26,
          magPct: 26,
          defPct: 22,
          hpPct: 24,
          critBonus: 12,
          critDmgPct: 24,
          magDef: 32,
          defPiercePct: 12,
          dmgTakenReductionPct: 9,
          startSp: 22,
          specialSkillPct: 28,
        }
      : resonanceTier === 3
      ? {
          atkPct: 18,
          magPct: 18,
          defPct: 15,
          hpPct: 16,
          critBonus: 8,
          critDmgPct: 10,
          magDef: 14,
          defPiercePct: 8,
          dmgTakenReductionPct: 6,
          startSp: 16,
          specialSkillPct: 20,
        }
      : resonanceTier === 2
      ? {
          atkPct: 8,
          magPct: 8,
          defPct: 8,
          hpPct: 8,
          critBonus: 4,
          critDmgPct: 0,
          magDef: 0,
          defPiercePct: 0,
          dmgTakenReductionPct: 0,
          startSp: 8,
          specialSkillPct: 8,
        }
      : {
          atkPct: 0,
          magPct: 0,
          defPct: 0,
          hpPct: 0,
          critBonus: 0,
          critDmgPct: 0,
          magDef: 0,
          defPiercePct: 0,
          dmgTakenReductionPct: 0,
          startSp: 0,
          specialSkillPct: 0,
        };

  totals.startSp += resonanceBonuses.startSp;
  totals.defPiercePct += resonanceBonuses.defPiercePct;
  totals.dmgTakenReductionPct += resonanceBonuses.dmgTakenReductionPct;
  totals.specialSkillPct += resonanceBonuses.specialSkillPct;
  totals.magDef += resonanceBonuses.magDef;
  totals.critDmgPct += resonanceBonuses.critDmgPct;

  const resonanceLabel =
    resonanceTier === 4
      ? '명장 사보 천명 극공명 (4/4)'
      : resonanceTier === 3
      ? '명장 삼보 천명 공명 (3/4)'
      : resonanceTier === 2
      ? '명장 쌍보 공명 (2/4)'
      : equippedCount === 1
      ? '단일 보물 장착 (2종부터 공명)'
      : '명장 보물 미장착';

  const resonanceSummary =
    resonanceTier === 4
      ? '공·책 +26% · 방 +22% · 병력 +24% · 치명 +12% · 치피 +24% · 마방 +32 · 관통 +12% · 피격 -9% · 개전 SP +22 · 비전 +28%'
      : resonanceTier === 3
      ? '공·책 +18% · 방 +15% · 병력 +16% · 치명 +8% · 치피 +10% · 마방 +14 · 관통 +8% · 피격 -6% · 개전 SP +16 · 비전 +20%'
      : resonanceTier === 2
      ? '공·책·방·병력 +8% · 치명 +4% · 개전 SP +8 · 명장 비전 +8%'
      : '명검·깃발·보무·목걸이 중 2종 이상 장착 시 명장 공명이 발동합니다.';

  return {
    equippedBySlot,
    equippedCount,
    resonanceTier,
    resonanceLabel,
    resonanceSummary,
    totals,
    resonanceBonuses,
  };
}

export function isHighDifficultyMasterDropEligible(params: {
  difficulty: number;
  towerFloor?: number;
  raidBossId?: string;
}): boolean {
  const { difficulty, towerFloor = 0, raidBossId } = params;
  return Boolean(raidBossId) || difficulty >= 5 || towerFloor >= 10;
}

export function getMissionMasterTreasureDropInfo(params: {
  difficulty: number;
  towerFloor?: number;
  raidBossId?: string;
}): {
  eligible: boolean;
  jadeEligible: boolean;
  materialIds: MasterTreasureMaterialId[];
  label: string;
} {
  const { difficulty, towerFloor = 0, raidBossId } = params;
  const eligible = isHighDifficultyMasterDropEligible({ difficulty, towerFloor, raidBossId });
  if (!eligible) {
    return {
      eligible: false,
      jadeEligible: false,
      materialIds: [],
      label: '고난이도(패업 5★ 이상 · 비무탑 10층+)에서만 보물 재료 습득 가능',
    };
  }
  const jadeEligible = Boolean(raidBossId) || difficulty >= 7 || towerFloor >= 20;
  const materialIds: MasterTreasureMaterialId[] = jadeEligible
    ? ['celestial_meteor_iron', 'crimson_cloud_silk', 'taiji_spirit_core', 'master_forge_jade']
    : ['celestial_meteor_iron', 'crimson_cloud_silk', 'taiji_spirit_core'];
  const names = materialIds.map((id) => MASTER_TREASURE_MATERIALS[id].name).join('·');
  return {
    eligible: true,
    jadeEligible,
    materialIds,
    label: `보물 재료 드랍: ${names}`,
  };
}

export function rollMasterTreasureBattleDrops(params: {
  victory: boolean;
  difficulty: number;
  towerFloor?: number;
  raidBossId?: string;
  lootBonusPct?: number;
  rng?: () => number;
}): Partial<Record<MasterTreasureMaterialId, number>> {
  const { victory, difficulty, towerFloor = 0, raidBossId, lootBonusPct = 0, rng = Math.random } = params;
  if (!victory) return {};
  if (!isHighDifficultyMasterDropEligible({ difficulty, towerFloor, raidBossId })) {
    return {};
  }

  const out: Partial<Record<MasterTreasureMaterialId, number>> = {};
  const corePool: MasterTreasureMaterialId[] = [
    'celestial_meteor_iron',
    'crimson_cloud_silk',
    'taiji_spirit_core',
  ];

  // 고난이도 기본 확정 드랍 수량 (패업 5★: 1~2개, 악몽 6~8★: 2~3개, 극한 9~10★/토벌전: 3~4개)
  const effectiveDiff = raidBossId ? Math.max(8, difficulty) : Math.max(difficulty, towerFloor >= 20 ? 7 : 5);
  const baseRolls = effectiveDiff >= 9 ? 3 : effectiveDiff >= 6 ? 2 : 1;
  const bonusExtra = rng() < Math.min(0.65, 0.22 + (effectiveDiff - 5) * 0.08 + lootBonusPct / 400) ? 1 : 0;
  const totalPicks = baseRolls + bonusExtra;

  for (let i = 0; i < totalPicks; i++) {
    const picked = corePool[Math.floor(rng() * corePool.length) % corePool.length];
    out[picked] = (out[picked] ?? 0) + 1;
  }

  // 악몽 2단계(난이도 7★+) · 비무탑 20층+ · 군웅 토벌전 전용 명장선옥 드랍
  if (effectiveDiff >= 7 || towerFloor >= 20 || raidBossId) {
    const jadeChance = raidBossId
      ? 0.9
      : effectiveDiff >= 9
      ? 0.85
      : effectiveDiff >= 8
      ? 0.65
      : 0.45;
    if (rng() < jadeChance) {
      out.master_forge_jade = (out.master_forge_jade ?? 0) + (effectiveDiff >= 9 && rng() < 0.35 ? 2 : 1);
    }
  }

  return out;
}

export function getSweepMasterTreasureDrops(mission: {
  difficulty: number;
  towerFloor?: number;
  raidBossId?: string;
}): Partial<Record<MasterTreasureMaterialId, number>> {
  if (!isHighDifficultyMasterDropEligible(mission)) {
    return {};
  }
  const diff = Math.max(mission.difficulty, (mission.towerFloor ?? 0) >= 20 ? 7 : 5);
  const out: Partial<Record<MasterTreasureMaterialId, number>> = {
    celestial_meteor_iron: diff >= 8 ? 2 : 1,
    crimson_cloud_silk: diff >= 8 ? 2 : 1,
    taiji_spirit_core: diff >= 7 ? 2 : 1,
  };
  if (diff >= 7 || (mission.towerFloor ?? 0) >= 20 || mission.raidBossId) {
    out.master_forge_jade = diff >= 9 ? 2 : 1;
  }
  return out;
}

export function mergeMasterTreasureMaterials(
  bag: Partial<Record<MasterTreasureMaterialId, number>> = {},
  gained: Partial<Record<MasterTreasureMaterialId, number>> = {}
): Partial<Record<MasterTreasureMaterialId, number>> {
  const next: Partial<Record<MasterTreasureMaterialId, number>> = { ...bag };
  for (const k of [
    'celestial_meteor_iron',
    'crimson_cloud_silk',
    'taiji_spirit_core',
    'master_forge_jade',
  ] as MasterTreasureMaterialId[]) {
    const add = gained[k] ?? 0;
    if (add > 0) {
      next[k] = (next[k] ?? 0) + add;
    }
  }
  return next;
}

// ============================================================
// 성채 RPG 개편 시스템 (진형 무기 · 둔전 식량 · 태학 교육 · 마정감 · 시설 가동 · 돌발 사건)
// ============================================================

export function getFormationWeaponUpgradeCost(weaponId: FormationWeaponId, currentLv: number): {
  gold: number;
  primaryMatId: WeaponCraftMaterialId;
  primaryQty: number;
  secondaryMatId: WeaponCraftMaterialId;
  secondaryQty: number;
} {
  const def = FORMATION_WEAPON_DEFS.find((w) => w.id === weaponId) ?? FORMATION_WEAPON_DEFS[0];
  const lv = Math.max(0, Math.min(def.maxLevel, Math.floor(currentLv || 0)));
  return {
    gold: 160 + lv * 95,
    primaryMatId: def.primaryMatId,
    primaryQty: 1 + Math.floor(lv / 2),
    secondaryMatId: def.secondaryMatId,
    secondaryQty: lv >= 3 ? 1 + Math.floor((lv - 2) / 3) : 1,
  };
}

export function getArmyFormationWeaponBonuses(
  levels?: Partial<Record<FormationWeaponId, number>>,
  activeFormationId?: FormationId,
  formationWeaponGeuksal?: Partial<Record<FormationWeaponId, boolean>>
): {
  atkPct: number;
  magPct: number;
  defPct: number;
  hpPct: number;
  critBonus: number;
  armorPiercePct: number;
  dmgReductionPct: number;
  speedBonus: number;
  activeSynergyWeapons: string[];
  totalWeaponStrengthScore: number;
  geuksalCount: number;
} {
  const out = {
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    armorPiercePct: 0,
    dmgReductionPct: 0,
    speedBonus: 0,
    activeSynergyWeapons: [] as string[],
    totalWeaponStrengthScore: 0,
    geuksalCount: 0,
  };
  const hasLevels = Boolean(levels);
  const hasGeuksal = Boolean(formationWeaponGeuksal && Object.values(formationWeaponGeuksal).some(Boolean));
  if (!hasLevels && !hasGeuksal) return out;

  for (const def of FORMATION_WEAPON_DEFS) {
    const lv = Math.max(0, Math.min(def.maxLevel, Math.floor(levels?.[def.id] ?? 0)));
    const isGeuksal = Boolean(formationWeaponGeuksal?.[def.id]);
    if (lv <= 0 && !isGeuksal) continue;
    if (isGeuksal) {
      out.geuksalCount += 1;
    }
    out.totalWeaponStrengthScore += lv + (isGeuksal ? 2 : 0);
    const isMatched = Boolean(activeFormationId && def.matchedFormations.includes(activeFormationId));
    if (isMatched) {
      const baseShort = def.name.split(' ')[0];
      out.activeSynergyWeapons.push(isGeuksal ? `극살·${baseShort}` : baseShort);
    }
    const mult = (isMatched ? 1.5 : 1.0) * (isGeuksal ? 1.28 : 1.0);
    const effectiveLv = lv > 0 ? lv : 0.6;
    out.atkPct += Number(((def.perLevelBonuses.atkPct ?? 0) * effectiveLv * mult).toFixed(1));
    out.magPct += Number(((def.perLevelBonuses.magPct ?? 0) * effectiveLv * mult).toFixed(1));
    out.defPct += Number(((def.perLevelBonuses.defPct ?? 0) * effectiveLv * mult).toFixed(1));
    out.hpPct += Number(((def.perLevelBonuses.hpPct ?? 0) * effectiveLv * mult).toFixed(1));
    out.critBonus += Number(((def.perLevelBonuses.critBonus ?? 0) * effectiveLv * mult + (isGeuksal ? 1.0 : 0)).toFixed(1));
    out.armorPiercePct += Number(((def.perLevelBonuses.armorPiercePct ?? 0) * effectiveLv * mult + (isGeuksal ? 1.5 : 0)).toFixed(1));
    out.dmgReductionPct += Number(((def.perLevelBonuses.dmgReductionPct ?? 0) * effectiveLv * mult).toFixed(1));
    out.speedBonus += Math.round((def.perLevelBonuses.speedBonus ?? 0) * effectiveLv * mult);
  }
  return out;
}

export function getExpeditionRationModifiers(
  mode: ExpeditionRationMode = 'STANDARD',
  currentFood = 999
): {
  mode: ExpeditionRationMode;
  foodCost: number;
  hasEnoughFood: boolean;
  atkPct: number;
  magPct: number;
  defPct: number;
  hpPct: number;
  startSpBonus: number;
  label: string;
} {
  const def = EXPEDITION_RATION_MODES[mode] ?? EXPEDITION_RATION_MODES.STANDARD;
  const hasEnoughFood = currentFood >= def.foodCostPerBattle;
  if (!hasEnoughFood) {
    return {
      mode,
      foodCost: def.foodCostPerBattle,
      hasEnoughFood: false,
      atkPct: -8,
      magPct: -8,
      defPct: -8,
      hpPct: -8,
      startSpBonus: 0,
      label: '군량 부족 (전투력 -8%)',
    };
  }
  return {
    mode,
    foodCost: def.foodCostPerBattle,
    hasEnoughFood: true,
    atkPct: def.atkPct,
    magPct: def.magPct,
    defPct: def.defPct,
    hpPct: def.hpPct,
    startSpBonus: def.startSpBonus,
    label: def.name,
  };
}

export function getMaxStableCapacity(buildings?: Partial<Record<BuildingId, number>>): number {
  const b = normalizeCitadelBuildings(buildings);
  return 4 + (b.royal_stable ?? 0) * 2;
}

export function getHorseTackUpgradeCost(
  slot: 'SADDLE' | 'BARDING' | 'STIRRUP',
  currentLv: number
): { gold: number; iron: number; food: number } {
  const def = HORSE_TACK_DEFS[slot];
  const lv = Math.max(0, Math.min(def.maxLevel, Math.floor(currentLv || 0)));
  return {
    gold: def.baseGold + lv * 110,
    iron: def.baseIron + lv * 8,
    food: def.baseFood + lv * 10,
  };
}

export function upgradeHorseTack(
  horse: HorseInstance,
  slot: 'SADDLE' | 'BARDING' | 'STIRRUP'
): { ok: boolean; reason?: string; nextHorse: HorseInstance } {
  const tack = {
    saddleLv: horse.tack?.saddleLv ?? 0,
    bardingLv: horse.tack?.bardingLv ?? 0,
    stirrupLv: horse.tack?.stirrupLv ?? 0,
  };
  const key = slot === 'SADDLE' ? 'saddleLv' : slot === 'BARDING' ? 'bardingLv' : 'stirrupLv';
  const def = HORSE_TACK_DEFS[slot];
  if (tack[key] >= def.maxLevel) {
    return { ok: false, reason: `${def.name}은(는) 이미 최고 단계(Lv.${def.maxLevel})입니다.`, nextHorse: horse };
  }
  tack[key] += 1;
  return {
    ok: true,
    nextHorse: {
      ...horse,
      tack,
      mood: Math.min(100, (horse.mood ?? 80) + 5),
    },
  };
}

export function trainHorseDrill(
  horse: HorseInstance,
  drillType: 'atk' | 'def' | 'spd'
): { ok: boolean; reason?: string; nextHorse: HorseInstance } {
  const stamina = horse.stamina ?? 100;
  if (stamina < 25) {
    return { ok: false, reason: '군마의 체력이 부족합니다. 둔전 식량이나 건초로 체력을 회복하세요.', nextHorse: horse };
  }
  const drills = {
    atk: horse.drillBonuses?.atk ?? 0,
    def: horse.drillBonuses?.def ?? 0,
    spd: horse.drillBonuses?.spd ?? 0,
  };
  if (drills[drillType] >= 10) {
    return { ok: false, reason: '해당 집중 조련 분야는 이미 최대치(+10)입니다.', nextHorse: horse };
  }
  drills[drillType] += 1;
  return {
    ok: true,
    nextHorse: {
      ...horse,
      stamina: Math.max(0, stamina - 25),
      mood: Math.min(100, (horse.mood ?? 80) + 4),
      drillBonuses: drills,
    },
  };
}

export function feedHorseWithFarmFood(horse: HorseInstance): HorseInstance {
  const fed = feedHorse(horse, 45);
  return {
    ...fed,
    stamina: Math.min(100, (horse.stamina ?? 100) + 45),
    mood: Math.min(100, (horse.mood ?? 80) + 12),
  };
}

export function ascendHorseGrade(
  horses: HorseInstance[],
  targetHorseId: string
): { ok: boolean; reason?: string; nextHorses: HorseInstance[]; nextGrade?: HorseGrade } {
  const idx = horses.findIndex((h) => h.id === targetHorseId);
  if (idx < 0) return { ok: false, reason: '대상 군마를 찾을 수 없습니다.', nextHorses: horses };
  const target = horses[idx];
  const tier = resolveHorseTier(target);
  const order: HorseGrade[] =
    tier === 'ILMA'
      ? ['NORMAL', 'FINE', 'RARE', 'HEROIC']
      : ['NORMAL', 'FINE', 'RARE', 'HEROIC', 'LEGENDARY'];
  const gradeIdx = order.indexOf(target.grade);
  if (gradeIdx < 0 || gradeIdx >= order.length - 1) {
    return {
      ok: false,
      reason:
        tier === 'ILMA'
          ? '일마 최고 등급(영웅)에 도달했습니다.'
          : '이미 최고 혈통(전설 · 천하명마) 등급입니다.',
      nextHorses: horses,
    };
  }
  const nextGrade = order[gradeIdx + 1];
  const spec = HORSE_EVOLUTION_STEP_SPECS.find((s) => s.fromGrade === target.grade);
  const nextUnlocked = spec
    ? Array.from(new Set([...(target.unlockedSkillIds ?? []), ...spec.grantSkillIds]))
    : target.unlockedSkillIds;
  const transformsToCheonma = tier === 'MYEONGMA' && nextGrade === 'LEGENDARY';
  const updated: HorseInstance = {
    ...target,
    grade: nextGrade,
    tier: transformsToCheonma ? 'CHEONMA' : tier,
    ...(transformsToCheonma
      ? {
          name: '옥토천마(玉兎天馬)',
          breedName: '최초의 천마 · 선등신구',
          templateId: 'horse_cheonma_juyi',
          exclusiveHeroId: 'juyi',
          unlockedCombatSkillIds: Array.from(
            new Set([...(target.unlockedCombatSkillIds ?? []), 'hrs_cheonma_ganggung', 'hrs_cheonma_bunsa'])
          ),
        }
      : {}),
    evolutionStage: Math.max((target.evolutionStage ?? 0) + 1, gradeIdx + 1),
    ...(spec
      ? {
          shinhaeng: Math.max(target.shinhaeng ?? 0, spec.nextShinhaeng),
          gwanhaeng: Math.max(target.gwanhaeng ?? 0, spec.nextGwanhaeng),
        }
      : {}),
    ...(nextUnlocked ? { unlockedSkillIds: nextUnlocked } : {}),
    mood: 100,
    stamina: 100,
  };
  const nextHorses = horses.map((h, i) => (i === idx ? updated : h));
  return { ok: true, nextHorses, nextGrade };
}

export function craftWeaponMaterial(
  save: Pick<GameSaveState, 'gold' | 'wood' | 'iron' | 'stone' | 'buildings' | 'weaponCraftMaterials'>,
  materialId: WeaponCraftMaterialId,
  quantity = 1
): {
  ok: boolean;
  reason?: string;
  nextMaterials: Partial<Record<WeaponCraftMaterialId, number>>;
  goldSpent: number;
  woodSpent: number;
  ironSpent: number;
  stoneSpent: number;
  craftedQty: number;
} {
  const def = WEAPON_CRAFT_MATERIALS[materialId];
  if (!def) {
    return {
      ok: false,
      reason: '알 수 없는 무기 재료입니다.',
      nextMaterials: save.weaponCraftMaterials ?? {},
      goldSpent: 0,
      woodSpent: 0,
      ironSpent: 0,
      stoneSpent: 0,
      craftedQty: 0,
    };
  }
  const qty = Math.max(1, Math.min(10, Math.floor(quantity)));
  const goldCost = (def.craftCost.gold ?? 0) * qty;
  const woodCost = (def.craftCost.wood ?? 0) * qty;
  const ironCost = (def.craftCost.iron ?? 0) * qty;
  const stoneCost = (def.craftCost.stone ?? 0) * qty;
  if (save.gold < goldCost) {
    return {
      ok: false,
      reason: `은화 ${goldCost}이(가) 필요합니다.`,
      nextMaterials: save.weaponCraftMaterials ?? {},
      goldSpent: 0,
      woodSpent: 0,
      ironSpent: 0,
      stoneSpent: 0,
      craftedQty: 0,
    };
  }
  if (save.wood < woodCost || save.iron < ironCost || save.stone < stoneCost) {
    return {
      ok: false,
      reason: `기초 자재가 부족합니다. (목 ${woodCost} / 철 ${ironCost} / 석 ${stoneCost})`,
      nextMaterials: save.weaponCraftMaterials ?? {},
      goldSpent: 0,
      woodSpent: 0,
      ironSpent: 0,
      stoneSpent: 0,
      craftedQty: 0,
    };
  }
  const b = normalizeCitadelBuildings(save.buildings);
  const srcLv = b[def.sourceBuilding] ?? 0;
  const bonusYield = srcLv >= 4 ? qty : 0;
  const craftedQty = qty + bonusYield;
  const prevBag = save.weaponCraftMaterials ?? {};
  return {
    ok: true,
    nextMaterials: {
      ...prevBag,
      [materialId]: (prevBag[materialId] ?? 0) + craftedQty,
    },
    goldSpent: goldCost,
    woodSpent: woodCost,
    ironSpent: ironCost,
    stoneSpent: stoneCost,
    craftedQty,
  };
}

export function operateCitadelFacility(
  save: GameSaveState,
  buildingId: BuildingId
): { ok: boolean; nextSave: GameSaveState; message: string } {
  const b = normalizeCitadelBuildings(save.buildings);
  const lv = b[buildingId] ?? 0;
  if (lv <= 0) {
    return {
      ok: false,
      nextSave: save,
      message: `${CASTLE_BUILDINGS[buildingId].name.split(' · ')[0]}을(를) 먼저 Lv.1 이상 축조해야 가동할 수 있습니다.`,
    };
  }
  if (save.citadelFacilityOpsUsed?.[buildingId]) {
    return {
      ok: false,
      nextSave: save,
      message: `금일 [${CASTLE_BUILDINGS[buildingId].name.split(' · ')[0]}] 시설 가동을 이미 완료했습니다.`,
    };
  }
  const officerId = save.citadelAssignments?.[buildingId];
  const officer = officerId ? save.roster[officerId] : undefined;
  const effPct = getBuildingOfficerSynergy(buildingId, officer).efficiencyPct;
  const mastery = (save.citadelFacilityMastery?.[buildingId] ?? 0) + 1;
  const mult = 1 + lv * 0.18 + effPct / 150 + Math.min(0.5, mastery * 0.03);

  let nextGold = save.gold;
  let nextFood = save.food ?? 240;
  let nextWood = save.wood;
  let nextIron = save.iron;
  let nextStone = save.stone;
  let nextHerbs = save.herbs ?? 20;
  let nextStones = save.refinementStones;
  let nextFame = save.fame;
  let nextMasterBooks = save.masterBooks;
  let nextOrder = save.citadelPublicOrder ?? 75;
  let nextSupport = save.citadelPopularSupport ?? 75;
  let nextMaterials = { ...(save.weaponCraftMaterials ?? {}) };
  let nextBooks = { ...(save.droppedMilitaryBooks ?? { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 }) };
  let nextHorses = save.horses ? [...save.horses] : [];
  let detailMsg = '';

  switch (buildingId) {
    case 'grand_citadel': {
      const g = Math.round(110 * mult);
      nextGold += g;
      nextOrder = Math.min(100, nextOrder + 4);
      nextSupport = Math.min(100, nextSupport + 4);
      nextFame += Math.round(12 * mult);
      detailMsg = `은화 +${g} · 치안/민심 +4 · 위명 +${Math.round(12 * mult)}`;
      break;
    }
    case 'war_academy': {
      const mb = Math.round(45 * mult);
      nextMasterBooks += mb;
      nextFame += 10;
      detailMsg = `태학 강론 완료 · 명장비결 +${mb} · 위명 +10`;
      break;
    }
    case 'imperial_forge': {
      const matId: WeaponCraftMaterialId = mastery % 2 === 0 ? 'caltrop_shards' : 'refined_steel';
      const qty = Math.max(1, Math.floor(1 + lv / 3));
      nextMaterials[matId] = (nextMaterials[matId] ?? 0) + qty;
      nextStones += 1;
      detailMsg = `${WEAPON_CRAFT_MATERIALS[matId].name} +${qty} · 제련석 +1 단조`;
      break;
    }
    case 'granary_mill': {
      const fd = Math.round(48 * mult);
      const wd = Math.round(16 * mult);
      nextFood += fd;
      nextWood += wd;
      detailMsg = `군량 +${fd} · 목재 +${wd} 수확`;
      break;
    }
    case 'iron_mine': {
      const ir = Math.round(22 * mult);
      nextIron += ir;
      nextMaterials.refined_steel = (nextMaterials.refined_steel ?? 0) + 1;
      detailMsg = `철광 +${ir} · 정련 강철 +1 채굴`;
      break;
    }
    case 'stone_quarry': {
      const st = Math.round(22 * mult);
      nextStone += st;
      nextMaterials.granite_blocks = (nextMaterials.granite_blocks ?? 0) + 1;
      detailMsg = `석재 +${st} · 화강 연마석 +1 채석`;
      break;
    }
    case 'book_hall': {
      const bQty = lv >= 4 ? 2 : 1;
      nextBooks = { ...nextBooks, LOW: (nextBooks.LOW ?? 0) + bQty };
      nextMasterBooks += Math.round(35 * mult);
      detailMsg = `하급 병서 +${bQty} · 명장비결 +${Math.round(35 * mult)}`;
      break;
    }
    case 'war_shrine': {
      const fm = Math.round(20 * mult);
      nextFame += fm;
      nextOrder = Math.min(100, nextOrder + 3);
      detailMsg = `무묘 제사 · 위명 +${fm} · 치안 +3`;
      break;
    }
    case 'cathedral': {
      nextSupport = Math.min(100, nextSupport + 5);
      nextOrder = Math.min(100, nextOrder + 4);
      nextMasterBooks += Math.round(25 * mult);
      detailMsg = `축복 의식 · 민심 +5 · 치안 +4 · 명장비결 +${Math.round(25 * mult)}`;
      break;
    }
    case 'windmill': {
      const wd = Math.round(14 * mult);
      const fd = Math.round(24 * mult);
      nextWood += wd;
      nextFood += fd;
      detailMsg = `제분·풍력 가동 · 식량 +${fd} · 목재 +${wd}`;
      break;
    }
    case 'royal_stable': {
      nextHorses = nextHorses.map((h) => ({
        ...h,
        stamina: Math.min(100, (h.stamina ?? 100) + 35),
        mood: Math.min(100, (h.mood ?? 80) + 15),
      }));
      const fd = Math.round(15 * mult);
      nextFood += fd;
      detailMsg = `전 군마 체력 +35 · 컨디션 +15 · 목초 군량 +${fd}`;
      break;
    }
    case 'apothecary_hall': {
      const hb = Math.round(8 * mult);
      nextHerbs += hb;
      nextSupport = Math.min(100, nextSupport + 3);
      detailMsg = `진귀 약초 +${hb} 채집 · 민심 +3`;
      break;
    }
    case 'shadow_pavilion': {
      const g = Math.round(95 * mult);
      nextGold += g;
      nextStones += 1;
      detailMsg = `첩보 포상 · 은화 +${g} · 제련석 +1`;
      break;
    }
    case 'merchant_guild': {
      const g = Math.round(150 * mult);
      nextGold += g;
      detailMsg = `상단 관세 결산 · 은화 +${g}`;
      break;
    }
  }

  return {
    ok: true,
    nextSave: {
      ...save,
      gold: nextGold,
      food: nextFood,
      wood: nextWood,
      iron: nextIron,
      stone: nextStone,
      herbs: nextHerbs,
      refinementStones: nextStones,
      fame: nextFame,
      masterBooks: nextMasterBooks,
      citadelPublicOrder: nextOrder,
      citadelPopularSupport: nextSupport,
      weaponCraftMaterials: nextMaterials,
      droppedMilitaryBooks: nextBooks,
      horses: nextHorses,
      citadelFacilityOpsUsed: {
        ...(save.citadelFacilityOpsUsed ?? {}),
        [buildingId]: true,
      },
      citadelFacilityMastery: {
        ...(save.citadelFacilityMastery ?? {}),
        [buildingId]: mastery,
      },
    },
    message: `[${CASTLE_BUILDINGS[buildingId].name.split(' · ')[0]} 숙련 ${mastery}회] ${detailMsg}`,
  };
}

export function resolveCitadelIncident(
  save: GameSaveState,
  choice: 'A' | 'B'
): { ok: boolean; nextSave: GameSaveState; message: string } {
  if (save.citadelIncidentResolvedToday) {
    return { ok: false, nextSave: save, message: '오늘의 치소 돌발 사건은 이미 처리했습니다.' };
  }
  const inc: CitadelIncidentDef =
    CITADEL_RPG_INCIDENTS.find((i) => i.id === save.citadelActiveIncidentId) ?? CITADEL_RPG_INCIDENTS[0];
  const opt = choice === 'A' ? inc.optionA : inc.optionB;
  const curFood = save.food ?? 0;
  if ((opt.goldDelta ?? 0) < 0 && save.gold < Math.abs(opt.goldDelta!)) {
    return { ok: false, nextSave: save, message: `은화 ${Math.abs(opt.goldDelta!)}이(가) 필요합니다.` };
  }
  if ((opt.foodDelta ?? 0) < 0 && curFood < Math.abs(opt.foodDelta!)) {
    return { ok: false, nextSave: save, message: `군량(식량) ${Math.abs(opt.foodDelta!)}이(가) 필요합니다.` };
  }
  return {
    ok: true,
    nextSave: {
      ...save,
      gold: Math.max(0, save.gold + (opt.goldDelta ?? 0)),
      food: Math.max(0, curFood + (opt.foodDelta ?? 0)),
      wood: Math.max(0, save.wood + (opt.woodDelta ?? 0)),
      iron: Math.max(0, save.iron + (opt.ironDelta ?? 0)),
      stone: Math.max(0, save.stone + (opt.stoneDelta ?? 0)),
      herbs: Math.max(0, (save.herbs ?? 0) + (opt.herbsDelta ?? 0)),
      refinementStones: Math.max(0, save.refinementStones + (opt.stonesDelta ?? 0)),
      fame: Math.max(0, save.fame + (opt.fameDelta ?? 0)),
      citadelPublicOrder: Math.max(0, Math.min(100, (save.citadelPublicOrder ?? 75) + (opt.orderDelta ?? 0))),
      citadelPopularSupport: Math.max(0, Math.min(100, (save.citadelPopularSupport ?? 75) + (opt.supportDelta ?? 0))),
      citadelIncidentResolvedToday: true,
    },
    message: `[${inc.title}] ${opt.label} 완료 (${opt.effectSummary})`,
  };
}

export function executeMerchantTrade(
  save: GameSaveState,
  offerId: string
): { ok: boolean; nextSave: GameSaveState; message: string } {
  const b = normalizeCitadelBuildings(save.buildings);
  if ((b.merchant_guild ?? 0) <= 0) {
    return { ok: false, nextSave: save, message: '천하 상단 교역소를 Lv.1 이상 축조해야 교역할 수 있습니다.' };
  }
  const offer = MERCHANT_TRADE_OFFERS.find((o) => o.id === offerId);
  if (!offer) return { ok: false, nextSave: save, message: '존재하지 않는 교역 상품입니다.' };

  const curFood = save.food ?? 0;
  const curHerbs = save.herbs ?? 0;
  if ((offer.cost.gold ?? 0) > save.gold) return { ok: false, nextSave: save, message: '은화가 부족합니다.' };
  if ((offer.cost.food ?? 0) > curFood) return { ok: false, nextSave: save, message: '군량(식량)이 부족합니다.' };
  if ((offer.cost.wood ?? 0) > save.wood) return { ok: false, nextSave: save, message: '목재가 부족합니다.' };
  if ((offer.cost.stone ?? 0) > save.stone) return { ok: false, nextSave: save, message: '석재가 부족합니다.' };
  if ((offer.cost.herbs ?? 0) > curHerbs) return { ok: false, nextSave: save, message: '약초가 부족합니다.' };

  const prevHorseItems = normalizeHorseItems(save.horseItems);
  const goldBonusMult = 1 + (b.merchant_guild ?? 0) * 0.05;
  const earnedGold = offer.reward.gold ? Math.round(offer.reward.gold * goldBonusMult) : 0;

  return {
    ok: true,
    nextSave: {
      ...save,
      gold: save.gold - (offer.cost.gold ?? 0) + earnedGold,
      food: curFood - (offer.cost.food ?? 0) + (offer.reward.food ?? 0),
      wood: save.wood - (offer.cost.wood ?? 0),
      stone: save.stone - (offer.cost.stone ?? 0),
      iron: save.iron + (offer.reward.iron ?? 0),
      herbs: curHerbs - (offer.cost.herbs ?? 0),
      refinementStones: save.refinementStones + (offer.reward.stones ?? 0),
      promotionSeals: save.promotionSeals + (offer.reward.seals ?? 0),
      horseItems: {
        ...prevHorseItems,
        feed: prevHorseItems.feed + (offer.reward.horseFeed ?? 0),
      },
    },
    message: `[${offer.title}] 교역 체결 완료! (${offer.getLabel})`,
  };
}

export function educateChildAtTaehak(
  save: GameSaveState,
  lineageId: string,
  curriculumId?: TaehakCurriculumId
): { ok: boolean; nextSave: GameSaveState; message: string } {
  const b = normalizeCitadelBuildings(save.buildings);
  const academyLv = b.war_academy ?? 0;
  if (academyLv <= 0) {
    return { ok: false, nextSave: save, message: '태학 · 영재교육관을 Lv.1 이상 축조해야 교육할 수 있습니다.' };
  }
  const fc = save.familyChronicle;
  const child = fc?.children?.[lineageId];
  if (!fc || !child || !child.unlocked) {
    return { ok: false, nextSave: save, message: '해금된 후계자 자녀를 먼저 선택하세요.' };
  }
  const activeCurrId: TaehakCurriculumId = curriculumId ?? child.curriculumId ?? 'MARTIAL_DRILL';
  const curr = TAEHAK_CURRICULA[activeCurrId] ?? TAEHAK_CURRICULA.MARTIAL_DRILL;
  const curFood = save.food ?? 0;
  if (save.gold < curr.goldCost) {
    return { ok: false, nextSave: save, message: `수업 비용 은화 ${curr.goldCost}이(가) 필요합니다.` };
  }
  if (curFood < curr.foodCost) {
    return { ok: false, nextSave: save, message: `태학 급식용 식량 ${curr.foodCost}이(가) 필요합니다.` };
  }

  const tutorId = save.citadelAssignments?.war_academy;
  const tutor = tutorId ? save.roster[tutorId] : undefined;
  const tutorEff = getBuildingOfficerSynergy('war_academy', tutor).efficiencyPct;
  const expGain = Math.round(55 + academyLv * 18 + tutorEff * 0.7);

  let nextLv = Math.max(1, child.level);
  let nextExp = (child.exp ?? 0) + expGain;
  let nextStage = child.stage;
  let nextStudyExp = (child.citadelStudyExp ?? 0) + expGain;

  while (nextLv < 30 && nextExp >= 100 + nextLv * 30) {
    nextExp -= 100 + nextLv * 30;
    nextLv += 1;
  }
  if (nextLv >= 20) nextStage = 3;
  else if (nextLv >= 12 && nextStage < 2) nextStage = 2;
  else if (nextLv >= 6 && nextStage < 1) nextStage = 1;

  const scholarRank = Math.min(5, Math.floor(nextStudyExp / 160));
  const statMul = academyLv >= 4 ? 2 : 1;
  const nextPotential: CoreStats = {
    str: child.potentialStats.str + (curr.statWeights.str ?? 0) * statMul,
    int: child.potentialStats.int + (curr.statWeights.int ?? 0) * statMul,
    ldr: child.potentialStats.ldr + (curr.statWeights.ldr ?? 0) * statMul,
    agi: child.potentialStats.agi + (curr.statWeights.agi ?? 0) * statMul,
  };

  const updatedChild: FamilyChildState = {
    ...child,
    level: nextLv,
    exp: nextExp,
    stage: nextStage,
    potentialStats: nextPotential,
    trainingSessionsCount: (child.trainingSessionsCount ?? 0) + 1,
    curriculumId: activeCurrId,
    scholarRank,
    citadelStudyExp: nextStudyExp,
  };

  return {
    ok: true,
    nextSave: {
      ...save,
      gold: save.gold - curr.goldCost,
      food: curFood - curr.foodCost,
      familyChronicle: {
        ...fc,
        children: {
          ...fc.children,
          [lineageId]: updatedChild,
        },
      },
    },
    message: `[태학 · ${curr.name}] ${child.name} 수업 완료! Lv.${nextLv} · 품계 ${scholarRank}품 (EXP +${expGain})`,
  };
}

export interface YellowTurbanWoundedReturnPulseResult {
  active: boolean;
  woundedHp: number;
  returnRatioPct: number;
  totalPoolHeal: number;
  grantsDefUp: boolean;
  grantsShield: boolean;
  grantsAtkUp: boolean;
  spGain: number;
  recipients: {
    uid: string;
    name: string;
    healAmount: number;
    shieldFallback: boolean;
  }[];
}

/**
 * 황건적의 난 버프:
 * 장량(명장) 또는 장량 태평 명장군 특수 병종 보유 유닛이 입은 자신의 부상 병력(maxHp - hp) 일부를
 * 주변 2칸 내 아군(자신 제외)에게 병력 치유 및 보호막·공격/방어 상승·SP 회복 버프로 환원합니다.
 */
export function computeYellowTurbanWoundedReturnPulse(
  caster: Pick<
    BattleUnit,
    | 'uid'
    | 'heroId'
    | 'team'
    | 'hp'
    | 'x'
    | 'y'
    | 'stats'
    | 'specialRegimentId'
    | 'specialRegimentLevel'
    | 'specialRegimentHeirloomActive'
    | 'gongsunMasterRank'
    | 'traits'
    | 'equippedSkillIds'
    | 'signatureSkillId'
    | 'masterEmblemIds'
    | 'masterEmblemLevels'
  >,
  allUnits: Pick<BattleUnit, 'uid' | 'name' | 'team' | 'hp' | 'x' | 'y' | 'stats'>[],
  extraWoundedReference = 0
): YellowTurbanWoundedReturnPulseResult {
  const isYellowTurban =
    caster.heroId === 'zhangliang' ||
    caster.specialRegimentId === 'hwanggeon_taepyeong' ||
    caster.traits.includes('yellow_turban_vow') ||
    caster.equippedSkillIds.includes('reg_hwanggeon_hwanwon') ||
    caster.signatureSkillId === 'sig_zhangliang_taiping_edict';

  if (!isYellowTurban || caster.hp <= 0) {
    return {
      active: false,
      woundedHp: 0,
      returnRatioPct: 0,
      totalPoolHeal: 0,
      grantsDefUp: false,
      grantsShield: false,
      grantsAtkUp: false,
      spGain: 0,
      recipients: [],
    };
  }

  const masterRank = caster.heroId === 'zhangliang' ? getGongsunMasterRank(caster) : 0;
  const regLv = caster.specialRegimentId === 'hwanggeon_taepyeong' ? (caster.specialRegimentLevel ?? 1) : 0;
  const isHeirloom = Boolean(
    caster.specialRegimentId === 'hwanggeon_taepyeong' && caster.specialRegimentHeirloomActive
  );
  const emblemBonusPct = caster.stats.masterEmblemWoundedReturnPct ?? 0;

  let returnRatioPct = 20; // 기본 부상 환원율 20%
  if (regLv >= 10) returnRatioPct += 12;
  else if (regLv >= 5) returnRatioPct += 6;
  if (isHeirloom) returnRatioPct += 6;
  if (masterRank >= 1) returnRatioPct += 6;
  if (masterRank >= 4) returnRatioPct += 6;
  returnRatioPct += Math.min(24, Math.max(0, Math.round(emblemBonusPct)));
  returnRatioPct = Math.min(60, returnRatioPct);

  const ownWounded = Math.max(0, caster.stats.maxHp - caster.hp);
  const effectiveWounded = Math.max(ownWounded, Math.round(extraWoundedReference));
  const nearbyAllies = allUnits.filter(
    (u) =>
      u.team === caster.team &&
      u.uid !== caster.uid &&
      u.hp > 0 &&
      manhattanDist(u.x, u.y, caster.x, caster.y) <= 2
  );

  if (effectiveWounded <= 0 || nearbyAllies.length === 0) {
    return {
      active: false,
      woundedHp: effectiveWounded,
      returnRatioPct,
      totalPoolHeal: 0,
      grantsDefUp: false,
      grantsShield: false,
      grantsAtkUp: false,
      spGain: 0,
      recipients: [],
    };
  }

  const totalPoolHeal = Math.max(12, Math.round(effectiveWounded * (returnRatioPct / 100)));
  const perAllyRaw = Math.max(10, Math.round(totalPoolHeal / nearbyAllies.length));

  const recipients = nearbyAllies.map((ally) => {
    const capPerPulse = Math.max(18, Math.round(ally.stats.maxHp * 0.36));
    const missing = Math.max(0, ally.stats.maxHp - ally.hp);
    const desired = Math.min(capPerPulse, perAllyRaw);
    const healAmount = Math.min(missing, desired);
    const shieldFallback = missing < desired || healAmount > 0;
    return {
      uid: ally.uid,
      name: ally.name,
      healAmount,
      shieldFallback,
    };
  });

  return {
    active: true,
    woundedHp: effectiveWounded,
    returnRatioPct,
    totalPoolHeal,
    grantsDefUp: masterRank >= 1 || isHeirloom,
    grantsShield: isHeirloom || masterRank >= 5 || caster.heroId === 'zhangliang',
    grantsAtkUp: masterRank >= 5 || isHeirloom,
    spGain: masterRank >= 2 || isHeirloom ? 6 : 3,
    recipients,
  };
}

export interface GuojiaTacticConditionItem {
  id: 'CLUSTERED' | 'FRONTLINE_COLLAPSE' | 'MORALE_BROKEN';
  label: string;
  detail: string;
  met: boolean;
  progressText: string;
}

export interface GuojiaTacticEvaluation {
  isConditionalSkill: boolean;
  ready: boolean;
  metCount: number;
  conditions: GuojiaTacticConditionItem[];
  bestClusterCount: number;
  vulnerableCount: number;
  disruptedCount: number;
  frontlineRemaining: number;
  recommendedTarget: { x: number; y: number } | null;
  blockReason: string | null;
}

/**
 * 곽가 전용 조건부 광역 지력 전술 [십승십패 · 천기예단] 발동 조건 평가:
 * 1) 적군 3명 이상이 반경 2칸 내 밀집
 * 2) 적 전열이 전멸(후열 노출)하거나 2명 이상이 방어 취약 상태
 * 3) 적군 사기 저하·진형 동요 상태가 2명 이상이거나 생존 적의 40% 이상
 * 단순 생존 적 존재만으로는 절대 발동하지 않으며, 조건이 사라지면 즉시 비활성화됩니다.
 */
export function evaluateGuojiaMasterTacticCondition(
  caster: Pick<BattleUnit, 'uid' | 'team' | 'heroId' | 'x' | 'y' | 'sp' | 'cooldowns' | 'skillLevels'>,
  allUnits: Pick<BattleUnit, 'uid' | 'team' | 'hp' | 'x' | 'y' | 'row' | 'isGuarding' | 'statuses' | 'stats'>[],
  skillId: string = GUOJIA_MASTER_SKILL_META.id
): GuojiaTacticEvaluation {
  if (skillId !== GUOJIA_MASTER_SKILL_META.id) {
    return {
      isConditionalSkill: false,
      ready: true,
      metCount: 0,
      conditions: [],
      bestClusterCount: 0,
      vulnerableCount: 0,
      disruptedCount: 0,
      frontlineRemaining: 0,
      recommendedTarget: null,
      blockReason: null,
    };
  }

  const enemies = allUnits.filter((u) => u.team !== caster.team && u.hp > 0);
  const range = GUOJIA_MASTER_SKILL_META.range;
  const aoe = GUOJIA_MASTER_SKILL_META.aoeRadius;

  if (enemies.length === 0) {
    return {
      isConditionalSkill: true,
      ready: false,
      metCount: 0,
      conditions: [
        { id: 'CLUSTERED', label: '적 3인+ 밀집', detail: '반경 2칸 내 적군 3부대 이상 집결', met: false, progressText: '0/3' },
        { id: 'FRONTLINE_COLLAPSE', label: '전열 붕괴·방어 취약', detail: '전열 전멸 또는 방어 취약 2부대+', met: false, progressText: '0/2' },
        { id: 'MORALE_BROKEN', label: '사기 저하·진형 동요', detail: '사기 저하·혼란·둔화 2부대+ (또는 40%+)', met: false, progressText: '0%' },
      ],
      bestClusterCount: 0,
      vulnerableCount: 0,
      disruptedCount: 0,
      frontlineRemaining: 0,
      recommendedTarget: null,
      blockReason: '생존한 적이 없습니다.',
    };
  }

  let bestClusterCount = 0;
  let bestTargetInRange: { x: number; y: number; score: number } | null = null;
  let bestClusterOverallTarget: { x: number; y: number; count: number } | null = null;

  for (const e of enemies) {
    const clusterHits = enemies.filter((o) => manhattanDist(o.x, o.y, e.x, e.y) <= aoe).length;
    if (clusterHits > bestClusterCount) {
      bestClusterCount = clusterHits;
      bestClusterOverallTarget = { x: e.x, y: e.y, count: clusterHits };
    }
    const dist = manhattanDist(caster.x, caster.y, e.x, e.y);
    if (dist <= range) {
      const hasDebuff = e.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
      const score = clusterHits * 100 + (hasDebuff ? 15 : 0) - dist;
      if (!bestTargetInRange || score > bestTargetInRange.score) {
        bestTargetInRange = { x: e.x, y: e.y, score };
      }
    }
  }

  const frontlineRemaining = enemies.filter((e) => e.row === 'FRONT').length;
  const backlineExposed = frontlineRemaining === 0 && enemies.some((e) => e.row === 'BACK');
  const vulnerableCount = enemies.filter((e) => {
    const hasDefenseBuff = e.isGuarding || e.statuses.some((s) => s.type === 'DEF_UP' || s.type === 'SHIELD');
    const hasBreakDebuff = e.statuses.some(
      (s) => s.type === 'ROUT' || s.type === 'MORALE_DOWN' || s.type === 'STUN' || s.type === 'CONFUSION'
    );
    return hasBreakDebuff || (!hasDefenseBuff && e.hp <= e.stats.maxHp * 0.65);
  }).length;

  const disruptedCount = enemies.filter((e) =>
    e.statuses.some(
      (s) =>
        s.type === 'MORALE_DOWN' ||
        s.type === 'ROUT' ||
        s.type === 'CONFUSION' ||
        s.type === 'STUN' ||
        s.type === 'SLOW'
    )
  ).length;
  const disruptedPct = Math.round((disruptedCount / enemies.length) * 100);

  const clusterMet = bestClusterCount >= 3;
  const collapseMet = backlineExposed || vulnerableCount >= 2;
  const moraleMet =
    disruptedCount >= 2 ||
    (enemies.length >= 2 && disruptedCount / enemies.length >= 0.4) ||
    (enemies.length === 1 && disruptedCount === 1);

  const conditions: GuojiaTacticConditionItem[] = [
    {
      id: 'CLUSTERED',
      label: '적군 밀집 대형',
      detail: '반경 2칸 내에 적 3부대 이상 밀집',
      met: clusterMet,
      progressText: `${bestClusterCount}/3부대`,
    },
    {
      id: 'FRONTLINE_COLLAPSE',
      label: '전열 붕괴·방어 취약',
      detail: '전열 붕괴(후열 노출) 또는 방어 취약 적 2부대+',
      met: collapseMet,
      progressText: backlineExposed ? '전열 붕괴' : `취약 ${vulnerableCount}/2`,
    },
    {
      id: 'MORALE_BROKEN',
      label: '사기 저하·진형 동요',
      detail: '사기저하·둔화·제어 2부대+ 또는 40% 이상',
      met: moraleMet,
      progressText: `${disruptedCount}부대 (${disruptedPct}%)`,
    },
  ];

  const metCount = conditions.filter((c) => c.met).length;
  const cd = caster.cooldowns?.[GUOJIA_MASTER_SKILL_META.id] ?? 0;
  const effSp = GUOJIA_MASTER_SKILL_META.spCost;
  const hasEnemyInCastSpan = enemies.some((e) => manhattanDist(caster.x, caster.y, e.x, e.y) <= range + aoe);
  const conditionsReady = metCount > 0;

  let blockReason: string | null = null;
  if (!conditionsReady) {
    blockReason = '발동 조건 미충족 (적 밀집 3+ / 전열 붕괴·방어 취약 / 사기 저하 중 1개 이상 필요)';
  } else if (cd > 0) {
    blockReason = `재사용 대기 중 (${cd}턴 남음)`;
  } else if (caster.sp < effSp) {
    blockReason = `기력 부족 (SP ${caster.sp}/${effSp})`;
  } else if (!hasEnemyInCastSpan) {
    blockReason = `사거리(${range}칸+범위${aoe}) 내 타격 가능한 적이 없습니다.`;
  }

  return {
    isConditionalSkill: true,
    ready: conditionsReady && hasEnemyInCastSpan,
    metCount,
    conditions,
    bestClusterCount,
    vulnerableCount,
    disruptedCount,
    frontlineRemaining,
    recommendedTarget:
      bestTargetInRange
        ? { x: bestTargetInRange.x, y: bestTargetInRange.y }
        : bestClusterOverallTarget
        ? { x: bestClusterOverallTarget.x, y: bestClusterOverallTarget.y }
        : null,
    blockReason,
  };
}

export function canCastConditionalMasterSkill(
  caster: Pick<BattleUnit, 'uid' | 'team' | 'heroId' | 'x' | 'y' | 'sp' | 'cooldowns' | 'skillLevels'>,
  skill: SkillDef,
  allUnits: Pick<BattleUnit, 'uid' | 'team' | 'hp' | 'x' | 'y' | 'row' | 'isGuarding' | 'statuses' | 'stats'>[]
): { ok: boolean; reason: string | null; evaluation: GuojiaTacticEvaluation } {
  const lv = caster.skillLevels?.[skill.id] ?? 1;
  const cd = caster.cooldowns?.[skill.id] ?? 0;
  const effSp = getSkillEffectiveSpCost(skill, lv);
  const evaluation = evaluateGuojiaMasterTacticCondition(caster, allUnits, skill.id);

  if (skill.id === GUOJIA_MASTER_SKILL_META.id && !evaluation.ready) {
    return { ok: false, reason: evaluation.blockReason, evaluation };
  }
  if (cd > 0) {
    return { ok: false, reason: `재사용 대기 중 (${cd}턴)`, evaluation };
  }
  if (caster.sp < effSp) {
    return { ok: false, reason: `기력 부족 (SP ${caster.sp}/${effSp})`, evaluation };
  }
  return { ok: true, reason: null, evaluation };
}

export interface HeroRadarDatum {
  statKey: 'str' | 'int' | 'ldr' | 'agi';
  subject: string;
  heroValue: number;
  partyAvg: number;
  fullMark: number;
}

/**
 * 영웅 목록 보기 레이더 차트용: 선택한 장수의 4대 핵심 능력치(무력·지력·통솔·민첩)와
 * 출전 파티(미출전 시 전체 보유 장수) 평균 비교 데이터를 계산합니다.
 */
export function computeHeroRadarAndPartyAverage(params: {
  selectedHeroId: string;
  roster: Record<string, HeroInstance>;
  deployedIds: string[];
  inventory: InventoryItem[];
  castleBuildings: Record<BuildingId, number>;
  calcOptions?: Parameters<typeof calculateHeroCoreAndDerived>[3];
}): {
  data: HeroRadarDatum[];
  partyCount: number;
  partySourceLabel: string;
  heroCore: CoreStats;
  avgCore: CoreStats;
} {
  const { selectedHeroId, roster, deployedIds, inventory, castleBuildings, calcOptions } = params;
  const validDeployed = deployedIds.filter((id) => Boolean(roster[id]));
  const partyIds = validDeployed.length > 0 ? validDeployed : Object.keys(roster);
  const partySourceLabel = validDeployed.length > 0 ? '출전 파티' : '보유 장수단';

  const coreByHero = new Map<string, CoreStats>();
  const allCalcIds = new Set<string>([...partyIds, selectedHeroId]);
  for (const id of allCalcIds) {
    const h = roster[id];
    if (!h) continue;
    coreByHero.set(
      id,
      calculateHeroCoreAndDerived(h, inventory, castleBuildings, calcOptions).core
    );
  }

  const heroCore = coreByHero.get(selectedHeroId) ?? { str: 0, int: 0, ldr: 0, agi: 0 };
  const partyCores = partyIds
    .map((id) => coreByHero.get(id))
    .filter((c): c is CoreStats => Boolean(c));
  const cnt = Math.max(1, partyCores.length);
  const sum = partyCores.reduce(
    (acc, c) => ({
      str: acc.str + c.str,
      int: acc.int + c.int,
      ldr: acc.ldr + c.ldr,
      agi: acc.agi + c.agi,
    }),
    { str: 0, int: 0, ldr: 0, agi: 0 }
  );

  const avgCore: CoreStats = {
    str: Number((sum.str / cnt).toFixed(1)),
    int: Number((sum.int / cnt).toFixed(1)),
    ldr: Number((sum.ldr / cnt).toFixed(1)),
    agi: Number((sum.agi / cnt).toFixed(1)),
  };

  const rawMax = Math.max(
    40,
    heroCore.str,
    heroCore.int,
    heroCore.ldr,
    heroCore.agi,
    avgCore.str,
    avgCore.int,
    avgCore.ldr,
    avgCore.agi
  );
  const fullMark = Math.ceil(rawMax / 10) * 10;

  const data: HeroRadarDatum[] = [
    { statKey: 'str', subject: '무력 (힘)', heroValue: heroCore.str, partyAvg: avgCore.str, fullMark },
    { statKey: 'int', subject: '지력 (지능)', heroValue: heroCore.int, partyAvg: avgCore.int, fullMark },
    { statKey: 'ldr', subject: '통솔 (지휘)', heroValue: heroCore.ldr, partyAvg: avgCore.ldr, fullMark },
    { statKey: 'agi', subject: '민첩', heroValue: heroCore.agi, partyAvg: avgCore.agi, fullMark },
  ];

  return {
    data,
    partyCount: partyCores.length,
    partySourceLabel,
    heroCore,
    avgCore,
  };
}

// ============================================================================
// 스킬 통합 시스템: 소유권 분리 · 연무장 3택1 · 조건부 물리 연계 · 선언형 효과 실행기
// ============================================================================

export const TRAINING_SKILL_DRAW_COST = {
  gold: 300,
  trainingTokens: 15,
} as const;

const ALL_EQUIPMENT_GRANTED_SKILL_IDS: Set<string> = (() => {
  const out = new Set<string>();
  for (const tpl of Object.values(ITEM_TEMPLATES)) {
    for (const sid of tpl.grantedSkillIds ?? []) {
      out.add(sid);
    }
  }
  return out;
})();

export function getHeroOwnedSkillMap(
  hero: HeroInstance,
  inventory: InventoryItem[] = []
): {
  startingIds: Set<string>;
  gachaIds: Set<string>;
  trainingIds: Set<string>;
  equippedItemIds: Set<string>;
  allOwnedIds: Set<string>;
} {
  const baseIds = normalizeHeroBaseSkills(hero);
  const startingIds = new Set<string>(baseIds);
  const gachaIds = new Set<string>(hero.learnedSkillIds ?? []);
  const trainingIds = new Set<string>(hero.learnedTrainingSkillIds ?? []);
  const equippedItemIds = new Set<string>();

  if (hero.equippedItems && inventory.length > 0) {
    const invMap = buildInventoryMap(inventory);
    for (const instId of Object.values(hero.equippedItems)) {
      if (!instId) continue;
      const item = invMap.get(instId);
      if (!item) continue;
      const itemTpl = ITEM_TEMPLATES[item.templateId];
      for (const sid of itemTpl?.grantedSkillIds ?? []) {
        equippedItemIds.add(sid);
      }
    }
  }

  const allOwnedIds = new Set<string>([
    ...startingIds,
    ...gachaIds,
    ...trainingIds,
    ...equippedItemIds,
  ]);

  return {
    startingIds,
    gachaIds,
    trainingIds,
    equippedItemIds,
    allOwnedIds,
  };
}

export function sanitizeHeroSkillIsolation(
  hero: HeroInstance,
  inventory: InventoryItem[] = []
): HeroInstance {
  const baseSkillIds = normalizeHeroBaseSkills(hero);
  const baseSet = new Set<string>(baseSkillIds);
  const trainingSet = new Set<string>(TRAINING_GROUND_SKILL_IDS);
  const masterSet = new Set<string>([
    GONGSUNZAN_MASTER_SKILL_META.id,
    ZHANGLIANG_MASTER_SKILL_META.id,
    GUOJIA_MASTER_SKILL_META.id,
    SUYEONHWA_MASTER_SKILL_META.id,
  ]);
  const ownedByEquip = getHeroOwnedSkillMap({ ...hero, baseSkillIds }, inventory).equippedItemIds;

  const isDisallowedInLearned = (sid: string): boolean => {
    const sk = SKILLS[sid];
    if (!sk) return true;
    if (baseSet.has(sid)) return true;
    if (trainingSet.has(sid)) return true;
    if (masterSet.has(sid)) return true;
    if (ALL_EQUIPMENT_GRANTED_SKILL_IDS.has(sid) || ownedByEquip.has(sid)) return true;
    if (getSkillGradeTier(sk) === null) return true;
    return false;
  };

  const prevLearned = hero.learnedSkillIds ?? [];
  const prevEquipped = hero.equippedSkillIds ?? [];
  const nextLearned = Array.from(
    new Set(prevLearned.filter((sid) => !isDisallowedInLearned(sid)))
  ).slice(0, MAX_GRADE_SKILLS_TOTAL);
  const nextLearnedSet = new Set(nextLearned);
  const nextEquipped = Array.from(
    new Set(prevEquipped.filter((sid) => nextLearnedSet.has(sid)))
  ).slice(0, MAX_EQUIPPED_SKILLS);

  if (
    nextLearned.length === prevLearned.length &&
    nextEquipped.length === prevEquipped.length &&
    Array.isArray(hero.baseSkillIds) &&
    hero.baseSkillIds.length === MAX_BASE_SKILLS
  ) {
    return hero;
  }

  return {
    ...hero,
    baseSkillIds,
    gradeSkillSlots: normalizeHeroGradeSkillSlots(hero.gradeSkillSlots),
    learnedSkillIds: nextLearned,
    equippedSkillIds: nextEquipped,
  };
}

export function drawTrainingSkillChoices(params: {
  hero: HeroInstance;
  gold: number;
  trainingTokens: number;
  rng?: () => number;
}): {
  ok: boolean;
  reason?: string;
  choices: TrainingSkillChoiceOption[];
  nextGold: number;
  nextTrainingTokens: number;
} {
  const { hero, gold, trainingTokens, rng = Math.random } = params;
  if (gold < TRAINING_SKILL_DRAW_COST.gold) {
    return {
      ok: false,
      reason: `은화가 부족합니다. (필요: ${TRAINING_SKILL_DRAW_COST.gold.toLocaleString()}은)`,
      choices: [],
      nextGold: gold,
      nextTrainingTokens: trainingTokens,
    };
  }
  if (trainingTokens < TRAINING_SKILL_DRAW_COST.trainingTokens) {
    return {
      ok: false,
      reason: `연무 증표가 부족합니다. (필요: ${TRAINING_SKILL_DRAW_COST.trainingTokens}개)`,
      choices: [],
      nextGold: gold,
      nextTrainingTokens: trainingTokens,
    };
  }

  const learnedSet = new Set<string>(hero.learnedTrainingSkillIds ?? []);
  const unlearnedPool = TRAINING_GROUND_SKILL_IDS.filter(
    (id) => !learnedSet.has(id) && Boolean(SKILLS[id])
  );
  if (unlearnedPool.length === 0) {
    return {
      ok: false,
      reason: '해당 장수는 이미 모든 연무장 전용 스킬을 습득했습니다.',
      choices: [],
      nextGold: gold,
      nextTrainingTokens: trainingTokens,
    };
  }

  const shuffled = [...unlearnedPool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }

  const pickedIds = shuffled.slice(0, Math.min(3, shuffled.length));
  const choices: TrainingSkillChoiceOption[] = pickedIds.map((skillId) => {
    const r = rng() * 100;
    const pulledGrade: SkillBookGrade =
      r < 8 ? 'LEGEND' : r < 30 ? 'S' : r < 62 ? 'A' : r < 86 ? 'B' : 'C';
    const initialLevel = getSkillBookInitialLevel(pulledGrade);
    return {
      skillId,
      grade: pulledGrade,
      initialLevel,
    };
  });

  return {
    ok: true,
    choices,
    nextGold: gold - TRAINING_SKILL_DRAW_COST.gold,
    nextTrainingTokens: trainingTokens - TRAINING_SKILL_DRAW_COST.trainingTokens,
  };
}

export function confirmTrainingSkillChoice(params: {
  hero: HeroInstance;
  choice: TrainingSkillChoiceOption;
}): {
  ok: boolean;
  reason?: string;
  nextHero: HeroInstance;
} {
  const { hero, choice } = params;
  if (!TRAINING_GROUND_SKILL_IDS.includes(choice.skillId) || !SKILLS[choice.skillId]) {
    return {
      ok: false,
      reason: '유효한 연무장 전용 스킬이 아닙니다.',
      nextHero: hero,
    };
  }
  const prevLearned = hero.learnedTrainingSkillIds ?? [];
  if (prevLearned.includes(choice.skillId)) {
    return {
      ok: false,
      reason: '이미 습득한 연무장 스킬입니다.',
      nextHero: hero,
    };
  }

  const prevEquipped = hero.equippedTrainingSkillIds ?? [];
  const nextLearned = [...prevLearned, choice.skillId];
  const nextEquipped =
    prevEquipped.length < MAX_TRAINING_SKILLS
      ? [...prevEquipped, choice.skillId]
      : [...prevEquipped];
  const nextLevels = {
    ...(hero.skillLevels ?? {}),
    [choice.skillId]: Math.max(1, Math.min(MAX_SKILL_LEVEL, choice.initialLevel)),
  };

  return {
    ok: true,
    nextHero: {
      ...hero,
      learnedTrainingSkillIds: nextLearned,
      equippedTrainingSkillIds: nextEquipped,
      skillLevels: nextLevels,
    },
  };
}

export const STATUS_KOREAN_NAMES: Record<StatusEffectType, string> = {
  BURN: '화상',
  CONFUSION: '혼란',
  ROUT: '궤주',
  STUN: '기절',
  SLOW: '둔화',
  MORALE_DOWN: '사기 저하',
  ATK_UP: '공격 상승',
  DEF_UP: '방어 상승',
  SHIELD: '보호막',
};

export function getSkillEffectDetails(skill: SkillDef): {
  damageTypeLabel: string;
  family: SkillEffectFamily;
  familyLabel: string;
  acquisitionSource: SkillAcquisitionSource;
  acquisitionLabel: string;
  sharedTemplateId: string;
  statuses: Array<{
    key: string;
    label: string;
    turns?: number;
    chancePct?: number;
    target: 'ENEMY' | 'ALLY' | 'SELF';
  }>;
  extraNotes: string[];
} {
  const family = resolveSkillEffectFamily(skill);
  const acquisitionSource = resolveSkillAcquisitionSource(skill);
  const sharedTemplateId = resolveSharedEffectTemplateId(skill, family);
  const extras = skill.extraEffects ?? EXTRA_EFFECTS_BY_SKILL_ID[skill.id] ?? [];

  const damageTypeLabel = skill.isPassive
    ? '패시브 (상시)'
    : skill.type === 'PHYSICAL'
    ? '물리 공격 (ATK)'
    : skill.type === 'STRATAGEM'
    ? '책략 공격 (MAG)'
    : skill.type === 'HEAL'
    ? '회복술 (MAG)'
    : '전술 지원';

  const statuses: Array<{
    key: string;
    label: string;
    turns?: number;
    chancePct?: number;
    target: 'ENEMY' | 'ALLY' | 'SELF';
  }> = [];
  const extraNotes: string[] = [];

  const replacesPrimary = extras.some(
    (e) => e.kind === 'ENEMY_STATUS' && e.replacesPrimaryStatus
  );

  if (skill.statusEffect && !replacesPrimary) {
    const isPos = POSITIVE_STATUS_TYPES.includes(skill.statusEffect);
    const target: 'ENEMY' | 'ALLY' | 'SELF' =
      skill.type === 'HEAL' || (skill.type === 'SUPPORT' && isPos)
        ? 'ALLY'
        : isPos
        ? 'SELF'
        : 'ENEMY';
    statuses.push({
      key: `primary_${skill.statusEffect}`,
      label: STATUS_KOREAN_NAMES[skill.statusEffect],
      turns: skill.statusDuration ?? 2,
      target,
    });
  }

  for (let i = 0; i < extras.length; i++) {
    const ef = extras[i];
    if (ef.kind === 'ENEMY_STATUS') {
      statuses.push({
        key: `ex_en_${i}_${ef.status}`,
        label: STATUS_KOREAN_NAMES[ef.status],
        turns: ef.turns,
        chancePct: ef.chance ? Math.round(ef.chance * 100) : undefined,
        target: 'ENEMY',
      });
    } else if (ef.kind === 'NEARBY_ENEMY_STATUS') {
      statuses.push({
        key: `ex_nen_${i}_${ef.status}`,
        label: `주변 ${ef.radius}칸 ${STATUS_KOREAN_NAMES[ef.status]}`,
        turns: ef.turns,
        target: 'ENEMY',
      });
    } else if (ef.kind === 'ALLY_STATUS') {
      statuses.push({
        key: `ex_al_${i}_${ef.status}`,
        label: STATUS_KOREAN_NAMES[ef.status],
        turns: ef.turns,
        target: 'ALLY',
      });
    } else if (ef.kind === 'SELF_STATUS') {
      statuses.push({
        key: `ex_sf_${i}_${ef.status}`,
        label: `${STATUS_KOREAN_NAMES[ef.status]}${ef.condition === 'ON_CRIT_OR_KILL' ? ' (치명/격파 시)' : ''}`,
        turns: ef.turns,
        target: 'SELF',
      });
    } else if (ef.kind === 'CLEANSE_ALLY') {
      statuses.push({
        key: `ex_cl_${i}`,
        label: ef.mode === 'FULL' ? '전체 상태이상 정화' : '상태이상 1건 정화',
        target: 'ALLY',
      });
    } else if (ef.kind === 'SELF_CLEANSE_FULL') {
      statuses.push({
        key: `ex_scl_${i}`,
        label: '자가 전체 정화',
        target: 'SELF',
      });
    } else if (ef.kind === 'DISPEL_ENEMY_BUFFS') {
      statuses.push({
        key: `ex_dsp_${i}`,
        label: '적 강화 효과 해제',
        target: 'ENEMY',
      });
    } else if (ef.kind === 'ALLY_SP') {
      extraNotes.push(`아군 SP +${ef.amount}`);
    } else if (ef.kind === 'SELF_SP') {
      extraNotes.push(`시전자 SP +${ef.amount}`);
    } else if (ef.kind === 'ALLY_HEAL_PCT') {
      extraNotes.push(`아군 최대병력 ${Math.round(ef.pct * 100)}% 회복`);
    } else if (ef.kind === 'ALLY_HEAL_MAG') {
      extraNotes.push(`부상 아군 지력 ${Math.round(ef.ratio * 100)}% 보조 치료`);
    } else if (ef.kind === 'SELF_HEAL_PCT') {
      extraNotes.push(`자가 병력 ${Math.round(ef.pct * 100)}% 회복`);
    } else if (ef.kind === 'ADJACENT_ALLY_HEAL_PCT') {
      extraNotes.push(`인접 아군 ${Math.round(ef.pct * 100)}% 회복`);
    } else if (ef.kind === 'MULTI_HIT') {
      extraNotes.push(ef.useYeonjuFormula ? '무력 비례 다단 연사' : `${ef.fixedHits ?? 3}연발 사격`);
    } else if (ef.kind === 'SCORCH_TILE') {
      extraNotes.push('피격 지형 화염 지대화');
    } else if (ef.kind === 'SELF_GUARD') {
      extraNotes.push('시전자 방어 자세 전환');
    }
  }

  return {
    damageTypeLabel,
    family,
    familyLabel: SKILL_EFFECT_FAMILY_LABELS[family],
    acquisitionSource,
    acquisitionLabel: SKILL_ACQUISITION_LABELS[acquisitionSource],
    sharedTemplateId,
    statuses,
    extraNotes,
  };
}

export interface ExtraEffectCallbacks {
  applyStatus: (target: BattleUnit, status: StatusEffectType, turns: number, source?: BattleUnit) => void;
  rng?: () => number;
  onPopup?: (x: number, y: number, text: string, kind: 'INFO' | 'HEAL' | 'DAMAGE' | 'CRIT') => void;
  onLog?: (msg: string, kind?: 'INFO' | 'HEAL' | 'SYNERGY' | 'WARN' | 'DAMAGE' | 'CRIT') => void;
}

export function getSkillExtraEffects(skill: SkillDef): SkillExtraEffect[] {
  return skill.extraEffects ?? EXTRA_EFFECTS_BY_SKILL_ID[skill.id] ?? [];
}

export function applySkillHealExtraEffects(params: {
  caster: BattleUnit;
  skill: SkillDef;
  affectedAllies: BattleUnit[];
  callbacks: ExtraEffectCallbacks;
}): { cleansedCount: number } {
  const { caster, skill, affectedAllies, callbacks } = params;
  const extras = getSkillExtraEffects(skill);
  let cleansedCount = 0;

  for (const ally of affectedAllies) {
    for (const ef of extras) {
      if (ef.kind === 'CLEANSE_ALLY') {
        const hadHardCcBefore = ally.statuses.some((s) => isHardCcStatus(s.type));
        if (ef.mode === 'FULL') {
          const debuffs = ally.statuses.filter((s) => NEGATIVE_STATUS_TYPES.includes(s.type)).length;
          if (debuffs > 0) {
            ally.statuses = ally.statuses.filter((s) => !NEGATIVE_STATUS_TYPES.includes(s.type));
            syncPostHardCcImmunityOnStatusClear(ally, hadHardCcBefore);
            cleansedCount += debuffs;
            callbacks.onPopup?.(ally.x, ally.y, `정화(${debuffs})`, 'INFO');
          }
        } else {
          const negIdx = ally.statuses.findIndex((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
          if (negIdx >= 0) {
            ally.statuses = ally.statuses.filter((_, idx) => idx !== negIdx);
            syncPostHardCcImmunityOnStatusClear(ally, hadHardCcBefore);
            cleansedCount += 1;
            callbacks.onPopup?.(ally.x, ally.y, '정화(1)', 'INFO');
          }
        }
      } else if (ef.kind === 'ALLY_SP') {
        ally.sp = Math.min(ally.stats.maxSp, ally.sp + ef.amount);
        if (ef.popupLabel) callbacks.onPopup?.(ally.x, ally.y, ef.popupLabel, 'INFO');
      } else if (ef.kind === 'ALLY_STATUS') {
        callbacks.applyStatus(ally, ef.status, ef.turns, caster);
      }
    }
    if (skill.statusEffect && !NEGATIVE_STATUS_TYPES.includes(skill.statusEffect)) {
      callbacks.applyStatus(ally, skill.statusEffect, skill.statusDuration ?? 2, caster);
    }
  }
  return { cleansedCount };
}

export function computeSupportSkillSpBonuses(skill: SkillDef, skillLv: number): {
  allyBonusSp: number;
  casterBonusSp: number;
  flatAllySp: number;
} {
  const extras = getSkillExtraEffects(skill);
  const spRule = extras.find(
    (e): e is Extract<SkillExtraEffect, { kind: 'SUPPORT_LEVEL_SP_BONUS' }> =>
      e.kind === 'SUPPORT_LEVEL_SP_BONUS'
  );
  let allyBonusSp = 0;
  let casterBonusSp = 0;
  if (spRule) {
    const val =
      spRule.fixedAmount !== undefined ? spRule.fixedAmount : (skillLv - 1) * spRule.perLevel;
    if (spRule.target === 'CASTER') casterBonusSp = val;
    else allyBonusSp = val;
  } else {
    allyBonusSp = (skillLv - 1) * 4;
  }

  let flatAllySp = 0;
  for (const ef of extras) {
    if (ef.kind === 'ALLY_SP' && ef.targetScope === 'AFFECTED') {
      flatAllySp += ef.amount;
    }
  }
  return { allyBonusSp, casterBonusSp, flatAllySp };
}

export function applySkillSupportAllyExtraEffects(params: {
  caster: BattleUnit;
  skill: SkillDef;
  ally: BattleUnit;
  allyBonusSp: number;
  flatAllySp: number;
  callbacks: ExtraEffectCallbacks;
}) {
  const { caster, skill, ally, allyBonusSp, flatAllySp, callbacks } = params;
  const extras = getSkillExtraEffects(skill);

  for (const ef of extras) {
    if (ef.kind === 'CLEANSE_ALLY') {
      const hadHardCcBefore = ally.statuses.some((s) => isHardCcStatus(s.type));
      if (ef.mode === 'FULL') {
        ally.statuses = ally.statuses.filter((s) => !NEGATIVE_STATUS_TYPES.includes(s.type));
        syncPostHardCcImmunityOnStatusClear(ally, hadHardCcBefore);
      } else {
        const negIdx = ally.statuses.findIndex((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
        if (negIdx >= 0) {
          ally.statuses = ally.statuses.filter((_, idx) => idx !== negIdx);
          syncPostHardCcImmunityOnStatusClear(ally, hadHardCcBefore);
          callbacks.onPopup?.(ally.x, ally.y, '정화(1)', 'INFO');
        }
      }
    } else if (ef.kind === 'ALLY_HEAL_PCT' && ef.targetScope === 'AFFECTED') {
      const amt = Math.max(ef.minAmt ?? 1, Math.round(ally.stats.maxHp * ef.pct));
      ally.hp = Math.min(ally.stats.maxHp, ally.hp + amt);
      if (ef.popupLabel) callbacks.onPopup?.(ally.x, ally.y, `${ef.popupLabel} ↑${amt}`, 'HEAL');
    } else if (ef.kind === 'ALLY_STATUS' && ef.targetScope === 'AFFECTED') {
      callbacks.applyStatus(ally, ef.status, ef.turns, caster);
    }
  }
  if (skill.statusEffect && !NEGATIVE_STATUS_TYPES.includes(skill.statusEffect)) {
    callbacks.applyStatus(ally, skill.statusEffect, skill.statusDuration ?? 2, caster);
  }
  if (flatAllySp > 0) {
    ally.sp = Math.min(ally.stats.maxSp, ally.sp + flatAllySp);
  }
  if (allyBonusSp > 0) {
    ally.sp = Math.min(ally.stats.maxSp, ally.sp + allyBonusSp);
  }
}

export function applySkillSupportPostCastExtraEffects(params: {
  caster: BattleUnit;
  skill: SkillDef;
  casterBonusSp: number;
  allUnits: BattleUnit[];
  callbacks: ExtraEffectCallbacks;
}) {
  const { caster, skill, casterBonusSp, allUnits, callbacks } = params;
  const extras = getSkillExtraEffects(skill);

  for (const ef of extras) {
    if (ef.kind === 'SELF_CLEANSE_FULL' && caster.hp > 0) {
      const hadHardCcBefore = caster.statuses.some((s) => isHardCcStatus(s.type));
      caster.statuses = caster.statuses.filter((s) => !NEGATIVE_STATUS_TYPES.includes(s.type));
      syncPostHardCcImmunityOnStatusClear(caster, hadHardCcBefore);
    } else if (ef.kind === 'SELF_HEAL_PCT' && caster.hp > 0) {
      const amt = Math.max(ef.minAmt ?? 10, Math.round(caster.stats.maxHp * ef.pct));
      caster.hp = Math.min(caster.stats.maxHp, caster.hp + amt);
      if (ef.popupLabel) callbacks.onPopup?.(caster.x, caster.y, `${ef.popupLabel} ↑${amt}`, 'HEAL');
    } else if (ef.kind === 'SELF_SP' && caster.hp > 0) {
      caster.sp = Math.min(caster.stats.maxSp, caster.sp + ef.amount);
      if (ef.popupLabel) callbacks.onPopup?.(caster.x, caster.y, ef.popupLabel, 'INFO');
    } else if (ef.kind === 'SELF_GUARD' && caster.hp > 0) {
      caster.isGuarding = true;
    } else if (ef.kind === 'NEARBY_ENEMY_STATUS') {
      for (const e of allUnits) {
        if (
          e.team !== caster.team &&
          e.hp > 0 &&
          manhattanDist(e.x, e.y, caster.x, caster.y) <= ef.radius
        ) {
          callbacks.applyStatus(e, ef.status, ef.turns, caster);
        }
      }
    }
  }
  if (casterBonusSp > 0 && caster.hp > 0) {
    caster.sp = Math.min(caster.stats.maxSp, caster.sp + casterBonusSp);
  }
}

export function applySkillOffenseTargetExtraEffects(params: {
  caster: BattleUnit;
  skill: SkillDef;
  enemy: BattleUnit;
  tiles: TerrainType[][];
  callbacks: ExtraEffectCallbacks;
}) {
  const { caster, skill, enemy, tiles, callbacks } = params;
  const rng = callbacks.rng ?? Math.random;
  const extras = getSkillExtraEffects(skill);
  const replacesPrimary = extras.some(
    (e) => e.kind === 'ENEMY_STATUS' && e.replacesPrimaryStatus
  );

  if (
    enemy.hp > 0 &&
    skill.statusEffect &&
    !POSITIVE_STATUS_TYPES.includes(skill.statusEffect) &&
    !replacesPrimary
  ) {
    callbacks.applyStatus(enemy, skill.statusEffect, skill.statusDuration ?? 2, caster);
  }

  for (const ef of extras) {
    if (ef.kind === 'ENEMY_STATUS' && enemy.hp > 0) {
      if (ef.chance === undefined || rng() < ef.chance) {
        callbacks.applyStatus(enemy, ef.status, ef.turns, caster);
        if (ef.logLabel) {
          callbacks.onLog?.(`[${skill.name}] ${enemy.name}에게 ${ef.logLabel} 부여!`, 'SYNERGY');
        }
      }
    } else if (ef.kind === 'SCORCH_TILE' && enemy.hp > 0) {
      const cur = tiles[enemy.y]?.[enemy.x];
      if (cur && cur !== 'RIVER' && cur !== 'FORTRESS') {
        tiles[enemy.y][enemy.x] = 'SCORCHED';
      }
    } else if (ef.kind === 'DISPEL_ENEMY_BUFFS' && enemy.hp > 0) {
      const had = enemy.statuses.some((s) => POSITIVE_STATUS_TYPES.includes(s.type));
      if (had) {
        enemy.statuses = enemy.statuses.filter((s) => !POSITIVE_STATUS_TYPES.includes(s.type));
        callbacks.onPopup?.(enemy.x, enemy.y, '버프 해제!', 'INFO');
      }
    }
  }
}

export function applySkillOffensePostCastExtraEffects(params: {
  caster: BattleUnit;
  skill: SkillDef;
  tx: number;
  ty: number;
  affectedAllies: BattleUnit[];
  allUnits: BattleUnit[];
  hadCrit: boolean;
  kills: number;
  callbacks: ExtraEffectCallbacks;
}) {
  const { caster, skill, tx, ty, affectedAllies, allUnits, hadCrit, kills, callbacks } = params;
  if (caster.hp <= 0) return;
  const extras = getSkillExtraEffects(skill);

  if (
    skill.statusEffect &&
    POSITIVE_STATUS_TYPES.includes(skill.statusEffect) &&
    skill.id !== 'reg_cheonsim_cataclysm'
  ) {
    callbacks.applyStatus(caster, skill.statusEffect, skill.statusDuration ?? 2, caster);
  }

  for (const ef of extras) {
    if (ef.kind === 'ALLY_STATUS') {
      const targets =
        ef.targetScope === 'AROUND_CASTER'
          ? allUnits.filter(
              (u) =>
                u.team === caster.team &&
                u.hp > 0 &&
                manhattanDist(u.x, u.y, caster.x, caster.y) <= (ef.radius ?? 1)
            )
          : affectedAllies;
      for (const ally of targets) {
        callbacks.applyStatus(ally, ef.status, ef.turns, caster);
        if (ef.popupLabel) callbacks.onPopup?.(ally.x, ally.y, ef.popupLabel, 'INFO');
      }
    } else if (ef.kind === 'ALLY_SP') {
      const targets =
        ef.targetScope === 'AROUND_CASTER'
          ? allUnits.filter(
              (u) =>
                u.team === caster.team &&
                u.hp > 0 &&
                manhattanDist(u.x, u.y, caster.x, caster.y) <= (ef.radius ?? 2)
            )
          : affectedAllies;
      for (const ally of targets) {
        ally.sp = Math.min(ally.stats.maxSp, ally.sp + ef.amount);
        if (ef.popupLabel) callbacks.onPopup?.(ally.x, ally.y, ef.popupLabel, 'INFO');
      }
    } else if (ef.kind === 'ALLY_HEAL_PCT') {
      const targets =
        ef.targetScope === 'AROUND_CASTER'
          ? allUnits.filter(
              (u) =>
                u.team === caster.team &&
                u.hp > 0 &&
                manhattanDist(u.x, u.y, caster.x, caster.y) <= (ef.radius ?? 2)
            )
          : affectedAllies;
      for (const ally of targets) {
        const amt = Math.max(ef.minAmt ?? 6, Math.round(ally.stats.maxHp * ef.pct));
        ally.hp = Math.min(ally.stats.maxHp, ally.hp + amt);
        if (ef.popupLabel) callbacks.onPopup?.(ally.x, ally.y, `${ef.popupLabel} ↑${amt}`, 'HEAL');
      }
    } else if (ef.kind === 'ALLY_HEAL_MAG' && caster.team === 'ALLY') {
      const radius = ef.radius ?? 2;
      const minAmt = ef.minAmt ?? 10;
      const wounded = allUnits.filter(
        (u) =>
          u.team === 'ALLY' &&
          u.hp > 0 &&
          (!ef.woundedOnly || u.hp < u.stats.maxHp) &&
          (manhattanDist(u.x, u.y, tx, ty) <= radius ||
            (Boolean(ef.aroundTargetOrCaster) &&
              manhattanDist(u.x, u.y, caster.x, caster.y) <= radius))
      );
      if (wounded.length > 0) {
        const healAmt = Math.max(minAmt, Math.round(caster.stats.mag * ef.ratio));
        for (const wa of wounded) {
          wa.hp = Math.min(wa.stats.maxHp, wa.hp + healAmt);
          callbacks.onPopup?.(wa.x, wa.y, `${ef.popupLabel ?? '치료'} ↑${healAmt}`, 'HEAL');
        }
        callbacks.onLog?.(
          `[${skill.name}] 주변 아군 ${wounded.length}부대 병력 ${healAmt} 보조 치료!`,
          'HEAL'
        );
      }
    } else if (ef.kind === 'ADJACENT_ALLY_HEAL_PCT' && caster.team === 'ALLY') {
      const adjAlly = allUnits.find(
        (u) =>
          u.team === 'ALLY' &&
          u.uid !== caster.uid &&
          u.hp > 0 &&
          manhattanDist(u.x, u.y, caster.x, caster.y) <= 1
      );
      if (adjAlly) {
        const amt = Math.max(ef.minAmt ?? 10, Math.round(adjAlly.stats.maxHp * ef.pct));
        adjAlly.hp = Math.min(adjAlly.stats.maxHp, adjAlly.hp + amt);
        callbacks.onPopup?.(adjAlly.x, adjAlly.y, `인의 ↑${amt}`, 'HEAL');
      }
    } else if (ef.kind === 'SELF_STATUS') {
      if (ef.condition === 'ON_CRIT_OR_KILL' && !hadCrit && kills <= 0) continue;
      callbacks.applyStatus(caster, ef.status, ef.turns, caster);
      if (ef.popupLabel) callbacks.onPopup?.(caster.x, caster.y, ef.popupLabel, 'INFO');
      if (ef.logLabel) callbacks.onLog?.(ef.logLabel, 'SYNERGY');
    } else if (ef.kind === 'SELF_HEAL_PCT') {
      const amt = Math.max(ef.minAmt ?? 10, Math.round(caster.stats.maxHp * ef.pct));
      caster.hp = Math.min(caster.stats.maxHp, caster.hp + amt);
      callbacks.onPopup?.(caster.x, caster.y, `${ef.popupLabel ?? '회복'} ↑${amt}`, 'HEAL');
    } else if (ef.kind === 'SELF_SP') {
      caster.sp = Math.min(caster.stats.maxSp, caster.sp + ef.amount);
      if (ef.popupLabel) callbacks.onPopup?.(caster.x, caster.y, ef.popupLabel, 'INFO');
    }
  }
}

export function toggleHeroGeneralSkillEquip(hero: HeroInstance, skillId: string): HeroInstance {
  const isEquipped = hero.equippedSkillIds.includes(skillId);
  if (isEquipped) {
    return {
      ...hero,
      equippedSkillIds: hero.equippedSkillIds.filter((id) => id !== skillId),
    };
  }
  const sk = SKILLS[skillId];
  if (!sk) return hero;

  const acq = resolveSkillAcquisitionSource(sk);
  const allowedCategory = acq === 'GACHA' || acq === 'BASIC' || acq === 'MASTER';
  if (!allowedCategory) return hero;

  if (!hero.learnedSkillIds.includes(skillId)) {
    return hero;
  }

  const cls = TROOP_CLASSES[hero.troopClass];
  if (!cls) return hero;
  const compatible =
    sk.learnableFamilies === 'ALL' || sk.learnableFamilies.includes(cls.family);
  if (!compatible) return hero;

  const nextIds =
    hero.equippedSkillIds.length >= MAX_EQUIPPED_SKILLS
      ? [...hero.equippedSkillIds.slice(1), skillId]
      : [...hero.equippedSkillIds, skillId];

  return {
    ...hero,
    equippedSkillIds: nextIds,
  };
}

export interface BossTelegraphInfo {
  bossUid: string;
  bossName: string;
  bossX: number;
  bossY: number;
  mechanic: BossSkillMechanicDef;
  triggersThisEnemyPhase: boolean;
  conditionMet: boolean;
  isInterrupted: boolean;
  dangerRadius: number;
  telegraphText: string;
}

export function getBossMechanicTelegraphs(
  units: BattleUnit[],
  currentTurn: number
): BossTelegraphInfo[] {
  const out: BossTelegraphInfo[] = [];
  const triggersThisTurn = currentTurn % 2 === 0;

  for (const boss of units) {
    if (boss.team !== 'ENEMY' || boss.hp <= 0 || !boss.isBoss || !boss.bossSkillMechanicId) {
      continue;
    }
    const mechanic = BOSS_SKILL_MECHANICS[boss.bossSkillMechanicId];
    if (!mechanic) continue;

    const isInterrupted = boss.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION');
    let conditionMet = true;
    let dangerRadius = 0;

    if (boss.bossSkillMechanicId === 'HEGEMON_BARRIER') {
      conditionMet = true;
      dangerRadius = isHpAtOrBelowPct(boss.hp, boss.stats.maxHp, 60) ? 2 : 0;
    } else if (boss.bossSkillMechanicId === 'INFERNO_DOMAIN') {
      dangerRadius = 2;
    } else if (boss.bossSkillMechanicId === 'PHANTOM_DOPPEL') {
      dangerRadius = 4;
    } else if (boss.bossSkillMechanicId === 'THUNDER_JUDGMENT') {
      conditionMet = isHpAtOrBelowPct(boss.hp, boss.stats.maxHp, 65);
      dangerRadius = conditionMet ? 99 : 0;
    } else if (boss.bossSkillMechanicId === 'BLOOD_BERSERK') {
      conditionMet = isHpAtOrBelowPct(boss.hp, boss.stats.maxHp, 75);
      dangerRadius = conditionMet ? 2 : 0;
    } else if (boss.bossSkillMechanicId === 'FROST_SHACKLE') {
      dangerRadius = 5;
    }

    const timingLabel = isInterrupted
      ? '행동 불가 상태 — 패턴 봉쇄됨'
      : triggersThisTurn
      ? conditionMet
        ? '이번 적 턴 발동 예고!'
        : '짝수 턴 · HP 조건 미충족(대기)'
      : '다음 짝수 턴 발동 예고';

    const rangeLabel =
      dangerRadius >= 99
        ? '전장 전체'
        : dangerRadius > 0
        ? `보스 반경 ${dangerRadius}칸`
        : '자가 결계';

    out.push({
      bossUid: boss.uid,
      bossName: boss.name,
      bossX: boss.x,
      bossY: boss.y,
      mechanic,
      triggersThisEnemyPhase: triggersThisTurn && conditionMet && !isInterrupted,
      conditionMet,
      isInterrupted,
      dangerRadius,
      telegraphText: `[${mechanic.name}] ${timingLabel} (${rangeLabel}) · 대응: ${mechanic.counterTip}`,
    });
  }
  return out;
}

export interface BossMechanicExecutionResult {
  triggered: boolean;
  mechanicId: BossSkillMechanicId;
  logMessage: string;
  scorchCoords: { x: number; y: number }[];
  affectedAllies: {
    uid: string;
    x: number;
    y: number;
    dmg: number;
    spDrain: number;
    popup?: string;
    popupKind?: 'INFO' | 'DAMAGE' | 'CRIT';
  }[];
  bossHealAmt: number;
  bossSpGain: number;
}

export function executeUnifiedBossMechanicTurn(params: {
  boss: BattleUnit;
  turn: number;
  units: BattleUnit[];
  tiles: TerrainType[][];
  applyStatus: (
    target: BattleUnit,
    status: StatusEffectType,
    turns: number,
    attacker?: BattleUnit,
    baseChance?: number
  ) => boolean;
}): BossMechanicExecutionResult | null {
  const { boss, turn, units, tiles, applyStatus } = params;
  if (!boss.isBoss || !boss.bossSkillMechanicId || boss.hp <= 0 || turn % 2 !== 0) {
    return null;
  }
  if (boss.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) {
    return null;
  }

  const mech = boss.bossSkillMechanicId;
  const mechDef = BOSS_SKILL_MECHANICS[mech];
  const aliveAllies = units.filter((u) => u.team === 'ALLY' && u.hp > 0);

  const scorchCoords: { x: number; y: number }[] = [];
  const affectedAllies: BossMechanicExecutionResult['affectedAllies'] = [];
  let bossHealAmt = 0;
  let bossSpGain = 0;
  let logMessage = '';

  if (mech === 'HEGEMON_BARRIER') {
    applyStatus(boss, 'SHIELD', 2);
    applyStatus(boss, 'DEF_UP', 2);
    if (isHpAtOrBelowPct(boss.hp, boss.stats.maxHp, 60)) {
      for (const a of aliveAllies) {
        if (manhattanDist(boss.x, boss.y, a.x, a.y) <= 2) {
          const bossMit = 1 - (a.debuffMitigation?.bossMechanicMitigationRatio ?? 0);
          const redMult = 1 - Math.min(0.45, (a.stats.dmgReductionPct ?? 0) / 100);
          const shockDmg = Math.max(
            8,
            Math.round((boss.stats.def * 0.65 - (a.stats.magDef ?? 0) * 0.25) * redMult * bossMit)
          );
          a.hp = Math.max(0, a.hp - shockDmg);
          affectedAllies.push({
            uid: a.uid,
            x: a.x,
            y: a.y,
            dmg: shockDmg,
            spDrain: 0,
            popup: `패왕충격 ↓${shockDmg}`,
            popupKind: 'DAMAGE',
          });
        }
      }
    }
    logMessage = `[보스 패턴 · ${mechDef.name}] ${boss.name}이(가) 2턴 패왕 결계를 전개${
      affectedAllies.length > 0 ? `하고 충격파로 ${affectedAllies.length}부대를 타격` : ''
    }했습니다!`;
  } else if (mech === 'INFERNO_DOMAIN') {
    const targetAlly = [...aliveAllies].sort(
      (a, b) => manhattanDist(boss.x, boss.y, a.x, a.y) - manhattanDist(boss.x, boss.y, b.x, b.y)
    )[0];
    if (targetAlly) {
      const cur = tiles[targetAlly.y]?.[targetAlly.x];
      if (cur && cur !== 'RIVER' && cur !== 'FORTRESS' && cur !== 'SCORCHED') {
        tiles[targetAlly.y][targetAlly.x] = 'SCORCHED';
        scorchCoords.push({ x: targetAlly.x, y: targetAlly.y });
      }
      const bossMit = 1 - (targetAlly.debuffMitigation?.bossMechanicMitigationRatio ?? 0);
      const redMult = 1 - Math.min(0.45, (targetAlly.stats.dmgReductionPct ?? 0) / 100);
      const burnDmg = Math.max(
        8,
        Math.round(targetAlly.stats.maxHp * 0.1 * redMult * bossMit)
      );
      targetAlly.hp = Math.max(0, targetAlly.hp - burnDmg);
      if (targetAlly.hp > 0) {
        applyStatus(targetAlly, 'BURN', 2, boss);
      }
      affectedAllies.push({
        uid: targetAlly.uid,
        x: targetAlly.x,
        y: targetAlly.y,
        dmg: burnDmg,
        spDrain: 0,
        popup: `화계 ↓${burnDmg}`,
        popupKind: 'DAMAGE',
      });
      logMessage = `[보스 패턴 · ${mechDef.name}] ${boss.name}이(가) ${targetAlly.name}의 단일 지형(1칸)에 화계 진지를 설치했습니다!`;
    } else {
      logMessage = `[보스 패턴 · ${mechDef.name}] ${boss.name}의 화계가 빗나갔습니다.`;
    }
  } else if (mech === 'PHANTOM_DOPPEL') {
    applyStatus(boss, 'SHIELD', 1);
    applyStatus(boss, 'ATK_UP', 2);
    bossSpGain = 20;
    boss.sp = Math.min(boss.stats.maxSp, boss.sp + bossSpGain);
    const nearAlly = aliveAllies
      .filter((a) => manhattanDist(boss.x, boss.y, a.x, a.y) <= 4)
      .sort((a, b) => manhattanDist(boss.x, boss.y, a.x, a.y) - manhattanDist(boss.x, boss.y, b.x, b.y))[0];
    if (nearAlly) {
      const bossMit = 1 - (nearAlly.debuffMitigation?.bossMechanicMitigationRatio ?? 0);
      const spDrain = Math.max(4, Math.min(nearAlly.sp, Math.round(20 * bossMit)));
      nearAlly.sp = Math.max(0, nearAlly.sp - spDrain);
      if (nearAlly.hp > 0) applyStatus(nearAlly, 'STUN', 1, boss, 0.45);
      affectedAllies.push({
        uid: nearAlly.uid,
        x: nearAlly.x,
        y: nearAlly.y,
        dmg: 0,
        spDrain,
        popup: `기력탈취 -${spDrain}`,
        popupKind: 'INFO',
      });
    }
    logMessage = `[보스 패턴 · ${mechDef.name}] ${boss.name}의 환영분신술 발동 (보호막·공격↑·SP+20${
      nearAlly ? `, ${nearAlly.name} SP 탈취` : ''
    })!`;
  } else if (mech === 'THUNDER_JUDGMENT') {
    if (!isHpAtOrBelowPct(boss.hp, boss.stats.maxHp, 65)) {
      return null;
    }
    for (const a of aliveAllies) {
      const magDef = a.stats.magDef ?? 0;
      const bossMit = 1 - (a.debuffMitigation?.bossMechanicMitigationRatio ?? 0);
      const redMult = 1 - Math.min(0.45, (a.stats.dmgReductionPct ?? 0) / 100);
      const shockDmg = Math.max(
        8,
        Math.round(boss.stats.mag * 0.58 * (1 - Math.min(0.6, magDef / (magDef + 140))) * redMult * bossMit)
      );
      a.hp = Math.max(0, a.hp - shockDmg);
      if (a.hp > 0) {
        applyStatus(a, 'STUN', 1, boss, 0.35);
        applyStatus(a, 'MORALE_DOWN', 1, boss, 0.5);
      }
      affectedAllies.push({
        uid: a.uid,
        x: a.x,
        y: a.y,
        dmg: shockDmg,
        spDrain: 0,
        popup: `뇌벌 ↓${shockDmg}`,
        popupKind: 'CRIT',
      });
    }
    logMessage = `[보스 패턴 · ${mechDef.name}] ${boss.name}의 천벌 강림으로 전 아군에게 낙뢰 타격!`;
  } else if (mech === 'BLOOD_BERSERK') {
    if (!isHpAtOrBelowPct(boss.hp, boss.stats.maxHp, 75)) {
      return null;
    }
    applyStatus(boss, 'ATK_UP', 2);
    const drainRate = isHpAtOrBelowPct(boss.hp, boss.stats.maxHp, 40) ? 0.14 : 0.1;
    let totalDrained = 0;
    for (const a of aliveAllies) {
      if (manhattanDist(boss.x, boss.y, a.x, a.y) <= 2) {
        const bossMit = 1 - (a.debuffMitigation?.bossMechanicMitigationRatio ?? 0);
        const drain = Math.max(6, Math.round(a.stats.maxHp * drainRate * bossMit));
        a.hp = Math.max(0, a.hp - drain);
        totalDrained += drain;
        affectedAllies.push({
          uid: a.uid,
          x: a.x,
          y: a.y,
          dmg: drain,
          spDrain: 0,
          popup: `혈흡 ↓${drain}`,
          popupKind: 'DAMAGE',
        });
      }
    }
    bossHealAmt = totalDrained > 0 ? Math.round(totalDrained * 0.6) : Math.round(boss.stats.maxHp * 0.04);
    boss.hp = Math.min(boss.stats.maxHp, boss.hp + bossHealAmt);
    logMessage = `[보스 패턴 · ${mechDef.name}] ${boss.name}의 혈전 광기 발동 (공격↑, 병력 +${bossHealAmt} 회복)!`;
  } else if (mech === 'FROST_SHACKLE') {
    applyStatus(boss, 'DEF_UP', 2);
    for (const a of aliveAllies) {
      if (manhattanDist(boss.x, boss.y, a.x, a.y) <= 5) {
        const bossMit = 1 - (a.debuffMitigation?.bossMechanicMitigationRatio ?? 0);
        const spDrain = Math.max(3, Math.round(12 * bossMit));
        applyStatus(a, 'SLOW', 2, boss);
        a.sp = Math.max(0, a.sp - spDrain);
        affectedAllies.push({
          uid: a.uid,
          x: a.x,
          y: a.y,
          dmg: 0,
          spDrain,
          popup: `빙결·SP-${spDrain}`,
          popupKind: 'INFO',
        });
      }
    }
    logMessage = `[보스 패턴 · ${mechDef.name}] ${boss.name}의 빙결 속박으로 반경 5칸 아군 ${affectedAllies.length}부대가 둔화·냉각되었습니다!`;
  }

  return {
    triggered: true,
    mechanicId: mech,
    logMessage,
    scorchCoords,
    affectedAllies,
    bossHealAmt,
    bossSpGain,
  };
}

export const MAX_DEPLOY_UNITS = 20;

export function isHpAtOrBelowPct(hp: number, maxHp: number, pct: number): boolean {
  if (maxHp <= 0) return hp <= 0;
  return Math.max(0, hp) * 100 <= maxHp * pct;
}

const CLASSIC_ALLY_LANE_Y = [0, 1, 3, 4];

export function resolveBattleSpawnPositions(params: {
  allySlots: FormationSlot[];
  enemies: Pick<MissionDef['enemies'][number], 'x' | 'y'>[];
  cols?: number;
  rows?: number;
}): {
  allyCoords: { x: number; y: number }[];
  enemyCoords: { x: number; y: number; row: 'FRONT' | 'BACK' }[];
} {
  const cols = Math.max(2, params.cols ?? 8);
  const rows = Math.max(2, params.rows ?? 5);
  const occupied = new Set<string>();
  const isInBounds = (x: number, y: number) => x >= 0 && x < cols && y >= 0 && y < rows;
  const keyOf = (x: number, y: number) => `${x},${y}`;

  // Reserve enemy coordinates first so enemy formation is preserved and allies never overlap enemies.
  const rightHalfStart = Math.floor(cols / 2);
  const enemyColOrder: number[] = [];
  for (let x = cols - 1; x >= rightHalfStart; x--) enemyColOrder.push(x);
  for (let x = rightHalfStart - 1; x >= 0; x--) enemyColOrder.push(x);

  const frontLineThreshold = cols >= 12 ? cols - 2 : Math.floor(cols / 2) + 2;
  const enemyCoords: { x: number; y: number; row: 'FRONT' | 'BACK' }[] = [];

  for (let i = 0; i < params.enemies.length; i++) {
    const e = params.enemies[i];
    const ex = Math.trunc(e.x);
    const ey = Math.trunc(e.y);
    let chosen: { x: number; y: number } | null = null;
    if (isInBounds(ex, ey) && !occupied.has(keyOf(ex, ey))) {
      chosen = { x: ex, y: ey };
    } else {
      const clampedX = Math.max(0, Math.min(cols - 1, ex));
      const clampedY = Math.max(0, Math.min(rows - 1, ey));
      const candidates: { x: number; y: number; dist: number; rightSide: number }[] = [];
      for (let y = 0; y < rows; y++) {
        for (const x of enemyColOrder) {
          if (occupied.has(keyOf(x, y))) continue;
          candidates.push({
            x,
            y,
            dist: Math.abs(x - clampedX) + Math.abs(y - clampedY),
            rightSide: x >= rightHalfStart ? 0 : 1,
          });
        }
      }
      candidates.sort((a, b) => a.rightSide - b.rightSide || a.dist - b.dist || b.x - a.x || a.y - b.y);
      if (candidates[0]) {
        chosen = { x: candidates[0].x, y: candidates[0].y };
      } else {
        chosen = { x: clampedX, y: clampedY };
      }
    }
    occupied.add(keyOf(chosen.x, chosen.y));
    enemyCoords.push({
      x: chosen.x,
      y: chosen.y,
      row: chosen.x <= frontLineThreshold ? 'FRONT' : 'BACK',
    });
  }

  const leftHalfEnd = Math.max(0, rightHalfStart - 1);
  const frontCols: number[] = [];
  for (let x = Math.min(1, leftHalfEnd); x >= 0; x--) frontCols.push(x);
  for (let x = 2; x <= leftHalfEnd; x++) frontCols.push(x);
  for (let x = leftHalfEnd + 1; x < cols; x++) frontCols.push(x);
  const dedupFrontCols = [...new Set(frontCols)];

  const backCols: number[] = [];
  for (let x = 0; x <= leftHalfEnd; x++) backCols.push(x);
  for (let x = leftHalfEnd + 1; x < cols; x++) backCols.push(x);
  const dedupBackCols = [...new Set(backCols)];

  const allyCoords: { x: number; y: number }[] = [];
  for (let i = 0; i < params.allySlots.length; i++) {
    const slot = params.allySlots[i];
    const lane = Math.max(0, Math.floor(slot.lane));
    let chosen: { x: number; y: number } | null = null;

    // Preserve classic 8-slot LANE_Y coordinates whenever lane < 4 and slot is free.
    if (lane < CLASSIC_ALLY_LANE_Y.length && rows >= 5) {
      const prefX = slot.row === 'FRONT' ? Math.min(1, cols - 1) : 0;
      const prefY = CLASSIC_ALLY_LANE_Y[lane];
      if (isInBounds(prefX, prefY) && !occupied.has(keyOf(prefX, prefY))) {
        chosen = { x: prefX, y: prefY };
      }
    }

    if (!chosen) {
      const colPref = slot.row === 'FRONT' ? dedupFrontCols : dedupBackCols;
      const preferredStartY = lane < CLASSIC_ALLY_LANE_Y.length && rows >= 5
        ? CLASSIC_ALLY_LANE_Y[lane]
        : lane % rows;
      const yOrder: number[] = [];
      for (let off = 0; off < rows; off++) {
        yOrder.push((preferredStartY + off) % rows);
      }

      outer: for (const x of colPref) {
        for (const y of yOrder) {
          if (!occupied.has(keyOf(x, y))) {
            chosen = { x, y };
            break outer;
          }
        }
      }
      if (!chosen) {
        chosen = {
          x: Math.max(0, Math.min(cols - 1, slot.row === 'FRONT' ? 1 : 0)),
          y: i % rows,
        };
      }
    }

    occupied.add(keyOf(chosen.x, chosen.y));
    allyCoords.push(chosen);
  }

  return { allyCoords, enemyCoords };
}

export const HARD_CC_STATUS_TYPES: readonly StatusEffectType[] = ['STUN', 'CONFUSION'];

export function isHardCcStatus(statusType: StatusEffectType): boolean {
  return statusType === 'STUN' || statusType === 'CONFUSION';
}

export function syncPostHardCcImmunityOnStatusClear(
  unit: BattleUnit,
  hadHardCcBefore: boolean
): void {
  if (!hadHardCcBefore) return;
  const hasHardCcNow = unit.statuses.some((s) => isHardCcStatus(s.type));
  if (!hasHardCcNow) {
    unit.hardCcImmunityTurns = Math.max(unit.hardCcImmunityTurns ?? 0, unit.isBoss ? 2 : 1);
  }
}

export function evaluateAndApplyUnitStatus(params: {
  unit: BattleUnit;
  statusType: StatusEffectType;
  turns: number;
  attacker?: BattleUnit;
  allUnits?: BattleUnit[];
  baseChance?: number;
  rng?: () => number;
}): {
  applied: boolean;
  effectiveTurns: number;
  reason?: 'DEAD' | 'CC_IMMUNE' | 'CC_DR_BLOCKED' | 'TREASURE_RESIST' | 'RESISTED';
  popupText?: string;
  reversed?: boolean;
  reversalSpGain?: number;
  reversalBuffType?: 'ATK_UP' | 'DEF_UP' | 'SHIELD';
} {
  const {
    unit,
    statusType,
    turns,
    attacker,
    allUnits,
    baseChance = 1,
    rng = Math.random,
  } = params;

  if (unit.hp <= 0) {
    return { applied: false, effectiveTurns: 0, reason: 'DEAD' };
  }

  let effectiveTurns = Math.max(1, Math.floor(turns));
  if (!NEGATIVE_STATUS_TYPES.includes(statusType)) {
    unit.statuses = [
      ...unit.statuses.filter((s) => s.type !== statusType),
      { type: statusType, turns: effectiveTurns },
    ];
    return { applied: true, effectiveTurns };
  }

  const triggerDebuffReversalIfEligible = (
    reason: 'CC_IMMUNE' | 'CC_DR_BLOCKED' | 'TREASURE_RESIST' | 'RESISTED',
    defaultPopup: string
  ) => {
    const revChance = unit.debuffMitigation?.enemyDebuffReversalChance ?? 0;
    if (unit.team === 'ALLY' && revChance > 0 && rng() < revChance) {
      const spGain = Math.max(4, unit.debuffMitigation?.reversalSpGain ?? 8);
      const buffType = unit.debuffMitigation?.reversalBuffType ?? 'ATK_UP';
      unit.sp = Math.min(unit.stats.maxSp, unit.sp + spGain);
      unit.statuses = [
        ...unit.statuses.filter((s) => s.type !== buffType),
        { type: buffType, turns: 2 },
      ];
      return {
        applied: false,
        effectiveTurns: 0,
        reason,
        popupText: `디버프 역제! +${spGain}SP`,
        reversed: true,
        reversalSpGain: spGain,
        reversalBuffType: buffType,
      };
    }
    return {
      applied: false,
      effectiveTurns: 0,
      reason,
      popupText: defaultPopup,
    };
  };

  const hardCc = isHardCcStatus(statusType);
  const chain = Math.max(0, unit.hardCcChainCount ?? 0);

  if (hardCc) {
    if ((unit.hardCcImmunityTurns ?? 0) > 0) {
      return triggerDebuffReversalIfEligible('CC_IMMUNE', '제어 면역!');
    }
    if (chain >= 2) {
      unit.hardCcImmunityTurns = Math.max(unit.hardCcImmunityTurns ?? 0, unit.isBoss ? 2 : 1);
      return triggerDebuffReversalIfEligible('CC_DR_BLOCKED', '제어 내성!');
    }
  }

  if (unitHasTreasure(unit, 'hlm_mythic_dragon_crown') && rng() < 0.48) {
    return triggerDebuffReversalIfEligible('TREASURE_RESIST', '진룡 저항!');
  }
  if (unitHasTreasure(unit, 'hlm_fengchi_crown') && rng() < 0.4) {
    return triggerDebuffReversalIfEligible('TREASURE_RESIST', '자금 저항!');
  }

  let effChance = computeEffectiveStatusChance(baseChance, attacker, unit, statusType, allUnits);

  // Boss resistance & consecutive hard CC diminishing returns (SLOW stays completely separate)
  if (hardCc) {
    if (unit.isBoss) {
      effChance = Math.max(0.08, effChance * (chain === 0 ? 0.72 : 0.35));
    } else if (chain === 1) {
      effChance = Math.max(0.08, effChance * 0.5);
    }
  }

  if (effChance < 1 && rng() >= effChance) {
    return triggerDebuffReversalIfEligible('RESISTED', '상태 저항!');
  }

  if (
    attacker &&
    attacker.specialRegimentId === 'simgong_guixin' &&
    attacker.specialRegimentHeirloomActive &&
    (statusType === 'MORALE_DOWN' || statusType === 'ROUT' || statusType === 'CONFUSION')
  ) {
    effectiveTurns += 1;
  }
  if (
    effectiveTurns > 1 &&
    unit.team === 'ALLY' &&
    (unit.debuffMitigation?.debuffDurationReduceChance ?? 0) > 0 &&
    rng() < (unit.debuffMitigation?.debuffDurationReduceChance ?? 0)
  ) {
    effectiveTurns = Math.max(1, effectiveTurns - 1);
  }

  if (hardCc) {
    if (chain >= 1) {
      effectiveTurns = Math.max(1, Math.floor(effectiveTurns * 0.5));
    }
    if (unit.isBoss) {
      effectiveTurns = 1;
    }
    const existingHardCc = unit.statuses.find((s) => isHardCcStatus(s.type));
    if (existingHardCc && unit.isBoss) {
      // Prevent locking a boss beyond 1 turn via chained re-application
      effectiveTurns = 1;
    }
    unit.hardCcChainCount = chain + 1;
    unit.hardCcDrResetTurns = 2;
  }

  unit.statuses = [
    ...unit.statuses.filter((s) => s.type !== statusType),
    { type: statusType, turns: effectiveTurns },
  ];
  return { applied: true, effectiveTurns };
}

export function tickUnitCcStateOnTurnEnd(params: {
  unit: BattleUnit;
  prevStatuses: BattleUnit['statuses'];
  nextStatuses: BattleUnit['statuses'];
}): {
  hardCcImmunityTurns: number;
  hardCcChainCount: number;
  hardCcDrResetTurns: number;
} {
  const { unit, prevStatuses, nextStatuses } = params;
  let immunity = Math.max(0, (unit.hardCcImmunityTurns ?? 0) - 1);
  let chain = Math.max(0, unit.hardCcChainCount ?? 0);
  let drReset = Math.max(0, unit.hardCcDrResetTurns ?? 0);

  const hadHardCcBefore = prevStatuses.some((s) => isHardCcStatus(s.type));
  const hasHardCcNow = nextStatuses.some((s) => isHardCcStatus(s.type));

  if (hadHardCcBefore && !hasHardCcNow) {
    immunity = Math.max(immunity, unit.isBoss ? 2 : 1);
  }

  if (!hasHardCcNow) {
    if (drReset > 0) {
      drReset -= 1;
    }
    if (drReset <= 0) {
      chain = 0;
    }
  }

  return {
    hardCcImmunityTurns: immunity,
    hardCcChainCount: chain,
    hardCcDrResetTurns: drReset,
  };
}

// =====================================================================
// 1. 장수 추행진 통일 & 타 진형 최대 1개 추가 시스템
// =====================================================================

export function getHeroSelectableFormations(
  hero?: Pick<HeroInstance, 'extraFormationId' | 'formationAcquisitionSlots'>
): FormationId[] {
  const out: FormationId[] = ['PURSUIT'];
  if (hero?.extraFormationId && hero.extraFormationId !== 'PURSUIT' && hero.extraFormationId in FORMATIONS) {
    out.push(hero.extraFormationId);
  }
  for (const sf of hero?.formationAcquisitionSlots ?? []) {
    if (sf && sf in FORMATIONS && !out.includes(sf)) {
      out.push(sf);
    }
  }
  return out;
}

export function resolveHeroEffectiveFormation(
  hero?: Pick<HeroInstance, 'formationId' | 'extraFormationId' | 'formationAcquisitionSlots'>
): FormationId {
  if (!hero) return 'PURSUIT';
  if (hero.formationId === 'PURSUIT') return 'PURSUIT';
  if (hero.extraFormationId && hero.formationId === hero.extraFormationId && hero.extraFormationId in FORMATIONS) {
    return hero.extraFormationId;
  }
  if (
    hero.formationId &&
    hero.formationId in FORMATIONS &&
    hero.formationAcquisitionSlots?.includes(hero.formationId)
  ) {
    return hero.formationId;
  }
  return 'PURSUIT';
}

const CITADEL_SPECIAL_FORMATION_SET = new Set<FormationId>(CITADEL_SPECIAL_FORMATIONS);

export function assignHeroExtraFormation(
  hero: HeroInstance,
  targetFormationId: FormationId,
  unlockedFormations: FormationId[]
): { ok: boolean; message: string; nextHero: HeroInstance } {
  if (targetFormationId === 'PURSUIT') {
    return {
      ok: true,
      message: '기본 진형 추행진(錐行陣)으로 전환했습니다.',
      nextHero: { ...hero, formationId: 'PURSUIT' },
    };
  }
  if (!unlockedFormations.includes(targetFormationId)) {
    return {
      ok: false,
      message: CITADEL_SPECIAL_FORMATION_SET.has(targetFormationId)
        ? `${FORMATIONS[targetFormationId]?.name ?? targetFormationId} 진형은 [치소 > 특수 진형 전당]에서 조건 달성 후 먼저 해금해야 합니다.`
        : `${FORMATIONS[targetFormationId]?.name ?? targetFormationId} 진형은 군수상점 진형 뽑기 또는 연무장 제작으로 먼저 해금해야 합니다.`,
      nextHero: hero,
    };
  }
  const replacedOld = hero.extraFormationId && hero.extraFormationId !== targetFormationId;
  const fName = FORMATIONS[targetFormationId]?.name ?? targetFormationId;
  return {
    ok: true,
    message: replacedOld
      ? `추가 진형을 [${fName}](으)로 교체·장착했습니다. (추행진 외 최대 1개)`
      : `추가 진형 슬롯에 [${fName}]을(를) 장착했습니다.`,
    nextHero: {
      ...hero,
      extraFormationId: targetFormationId,
      formationId: targetFormationId,
    },
  };
}

// =====================================================================
// 2. 군수상점 진형 뽑기 · 진형 조각 제작 · 치소 특수 진형 해금 · 극살류 무기 변환
// =====================================================================

const ARCANE_FORMATION_SET = new Set<FormationId>(['BAISHUI']);

export function rollFormationGacha(params: {
  pullCount: 1 | 10;
  gold: number;
  unlockedFormations: FormationId[];
  formationFragments: number;
  rng?: () => number;
}): FormationGachaResult & {
  nextGold: number;
  nextUnlockedFormations: FormationId[];
  nextFormationFragments: number;
} {
  const { pullCount, gold, unlockedFormations, formationFragments, rng = Math.random } = params;
  const cost = pullCount === 10 ? FORMATION_GACHA_TEN_COST : FORMATION_GACHA_SINGLE_COST;
  if (gold < cost) {
    return {
      ok: false,
      message: `은화 ${cost.toLocaleString()}량이 필요합니다.`,
      pullCount,
      totalFragmentsGained: 0,
      newlyUnlockedFormations: [],
      entries: [],
      nextGold: gold,
      nextUnlockedFormations: unlockedFormations,
      nextFormationFragments: formationFragments,
    };
  }

  const nextUnlocked = Array.from(new Set<FormationId>(['PURSUIT', ...unlockedFormations]));
  const newlyUnlocked: FormationId[] = [];
  const entries: FormationGachaPullEntry[] = [];
  let totalFragmentsGained = 0;

  for (let i = 0; i < pullCount; i++) {
    // 24% 비전 진형, 76% 일반 7대 진형
    const isArcaneRoll = rng() < 0.24;
    const pool = isArcaneRoll
      ? FORMATION_GACHA_POOL.filter((f) => ARCANE_FORMATION_SET.has(f))
      : FORMATION_GACHA_POOL.filter((f) => !ARCANE_FORMATION_SET.has(f));
    const fid = pool[Math.floor(rng() * pool.length) % pool.length] ?? 'CRANE';
    const fName = FORMATIONS[fid]?.name ?? fid;

    // 확률적 진형 조각 드롭 (약 60% 확률로 2~5조각 획득)
    const fragRoll = rng();
    const dropFragments = fragRoll < 0.6 ? 2 + Math.floor(rng() * 4) : 0;

    let isNewUnlock = false;
    let bonusFragments = 0;
    if (!nextUnlocked.includes(fid)) {
      nextUnlocked.push(fid);
      newlyUnlocked.push(fid);
      isNewUnlock = true;
    } else {
      // 이미 해금된 진형 중복 시 진형 조각으로 전환
      bonusFragments = ARCANE_FORMATION_SET.has(fid) ? 6 : 4;
    }

    const rowTotal = dropFragments + bonusFragments;
    totalFragmentsGained += rowTotal;

    entries.push({
      index: i + 1,
      formationId: fid,
      formationName: fName,
      isNewUnlock,
      fragmentsGained: dropFragments,
      bonusFragments,
      rarityLabel: isNewUnlock
        ? ARCANE_FORMATION_SET.has(fid)
          ? '비전 진형'
          : '정예 진형'
        : '조각 입수',
    });
  }

  // 10연 보정: 신규 진형도 없고 조각 합계가 18 미만이면 보너스 조각 지급
  if (pullCount === 10 && newlyUnlocked.length === 0 && totalFragmentsGained < 18) {
    const pad = 18 - totalFragmentsGained;
    totalFragmentsGained += pad;
    if (entries[0]) entries[0].bonusFragments += pad;
  }

  const msgParts: string[] = [];
  if (newlyUnlocked.length > 0) {
    msgParts.push(
      `신규 진형 해금: ${newlyUnlocked.map((id) => FORMATIONS[id]?.name ?? id).join(', ')}`
    );
  }
  if (totalFragmentsGained > 0) {
    msgParts.push(`진형 조각 +${totalFragmentsGained}`);
  }

  return {
    ok: true,
    message: msgParts.length > 0 ? msgParts.join(' · ') : '진형 소환 완료!',
    pullCount,
    totalFragmentsGained,
    newlyUnlockedFormations: newlyUnlocked,
    entries,
    nextGold: gold - cost,
    nextUnlockedFormations: nextUnlocked,
    nextFormationFragments: formationFragments + totalFragmentsGained,
  };
}

export function craftFormationWithFragments(params: {
  formationId: FormationId;
  unlockedFormations: FormationId[];
  formationFragments: number;
}): {
  ok: boolean;
  message: string;
  nextUnlockedFormations: FormationId[];
  nextFormationFragments: number;
} {
  const { formationId, unlockedFormations, formationFragments } = params;
  const fDef = FORMATIONS[formationId];
  if (!fDef) {
    return {
      ok: false,
      message: '알 수 없는 진형입니다.',
      nextUnlockedFormations: unlockedFormations,
      nextFormationFragments: formationFragments,
    };
  }
  if (unlockedFormations.includes(formationId)) {
    return {
      ok: false,
      message: `[${fDef.name}]은(는) 이미 해금되어 있습니다.`,
      nextUnlockedFormations: unlockedFormations,
      nextFormationFragments: formationFragments,
    };
  }
  if (CITADEL_SPECIAL_FORMATION_SET.has(formationId)) {
    return {
      ok: false,
      message: `[${fDef.name}]은(는) 치소 특수 진형으로 연무장에서 제작할 수 없습니다. [치소 > 특수 진형 전당]에서 조건 달성 후 해금하세요.`,
      nextUnlockedFormations: unlockedFormations,
      nextFormationFragments: formationFragments,
    };
  }
  const cost = ARCANE_FORMATION_SET.has(formationId)
    ? FORMATION_CRAFT_FRAGMENT_COST + 10
    : FORMATION_CRAFT_FRAGMENT_COST;
  if (formationFragments < cost) {
    return {
      ok: false,
      message: `진형 조각 ${cost}개가 필요합니다. (보유 ${formationFragments}개)`,
      nextUnlockedFormations: unlockedFormations,
      nextFormationFragments: formationFragments,
    };
  }
  return {
    ok: true,
    message: `진형 조각 ${cost}개로 [${fDef.name}] 제작 완료! 장수의 추가 진형 슬롯에 장착할 수 있습니다.`,
    nextUnlockedFormations: Array.from(new Set([...unlockedFormations, formationId])),
    nextFormationFragments: formationFragments - cost,
  };
}

export interface CitadelSpecialFormationCriteriaDef {
  formationId: (typeof CITADEL_SPECIAL_FORMATIONS)[number];
  title: string;
  requiredBuildings: Partial<Record<BuildingId, number>>;
  minConqueredProvinces: number;
  requiredTechs?: Partial<Record<string, number>>;
  goldCost: number;
  fragmentCost: number;
  ironCost: number;
  stoneCost: number;
  workshopMaterials: Partial<Record<CitadelWorkshopMaterialId, number>>;
  bagItems: Record<string, number>;
  summary: string;
}

export const CITADEL_SPECIAL_FORMATION_CRITERIA: Partial<
  Record<FormationId, CitadelSpecialFormationCriteriaDef>
> = {
  HEXAGRAM: {
    formationId: 'HEXAGRAM',
    title: '육화 영지 전수',
    requiredBuildings: { grand_citadel: 4, war_academy: 3 },
    minConqueredProvinces: 2,
    goldCost: 3200,
    fragmentCost: 25,
    ironCost: 45,
    stoneCost: 30,
    workshopMaterials: {},
    bagItems: {},
    summary: '대치소 Lv.4 · 병법서원 Lv.3 · 2개 주 이상 평정',
  },
  BAGUA: {
    formationId: 'BAGUA',
    title: '팔괘 비전 강론',
    requiredBuildings: { war_academy: 5, book_hall: 4 },
    minConqueredProvinces: 3,
    goldCost: 3600,
    fragmentCost: 30,
    ironCost: 40,
    stoneCost: 40,
    workshopMaterials: { imperial_jade_core: 1 },
    bagItems: {},
    summary: '병법서원 Lv.5 · 장서각 Lv.4 · 3개 주 이상 평정 · 옥핵 1',
  },
  IRON_BUCKET: {
    formationId: 'IRON_BUCKET',
    title: '철통 성벽 요새화',
    requiredBuildings: { grand_citadel: 6, imperial_forge: 5 },
    minConqueredProvinces: 4,
    goldCost: 3800,
    fragmentCost: 35,
    ironCost: 90,
    stoneCost: 90,
    workshopMaterials: { heavenly_iron_ingot: 1 },
    bagItems: {},
    summary: '대치소 Lv.6 · 천공병기감 Lv.5 · 4개 주 이상 평정 · 현철괴 1',
  },
  HWARYONG: {
    formationId: 'HWARYONG',
    title: '화룡 화공 병법',
    requiredBuildings: { imperial_forge: 6, war_academy: 6 },
    minConqueredProvinces: 5,
    requiredTechs: { tech_mil_atk: 3 },
    goldCost: 4400,
    fragmentCost: 40,
    ironCost: 110,
    stoneCost: 50,
    workshopMaterials: { heavenly_iron_ingot: 2 },
    bagItems: { craft_mat_geuksal_tempered_silk: 1 },
    summary: '천공병기감 Lv.6 · 병법서원 Lv.6 · 맹장 무예 Lv.3 · 5개 주 이상 · 백련 강철사 1',
  },
  SAMJAE: {
    formationId: 'SAMJAE',
    title: '삼재 천지인 조화',
    requiredBuildings: { grand_citadel: 7, granary_mill: 5 },
    minConqueredProvinces: 6,
    requiredTechs: { tech_gov_irrigation: 2 },
    goldCost: 4600,
    fragmentCost: 42,
    ironCost: 80,
    stoneCost: 80,
    workshopMaterials: { imperial_jade_core: 2 },
    bagItems: { craft_mat_imperial_granary_essence: 1 },
    summary: '대치소 Lv.7 · 둔전 대농장 Lv.5 · 농정 수리 Lv.2 · 6개 주 이상 · 둔전 비약정 1',
  },
  TAEGEUK: {
    formationId: 'TAEGEUK',
    title: '태극 음양 순환 오의',
    requiredBuildings: { grand_citadel: 8, cathedral: 5 },
    minConqueredProvinces: 8,
    requiredTechs: { tech_gov_composure: 2 },
    goldCost: 5200,
    fragmentCost: 50,
    ironCost: 120,
    stoneCost: 120,
    workshopMaterials: { heavenly_iron_ingot: 2, imperial_jade_core: 2 },
    bagItems: {
      craft_mat_imperial_granary_essence: 1,
      craft_mat_geuksal_tempered_silk: 1,
    },
    summary: '대치소 Lv.8 · 만신전 Lv.5 · 경세 냉정 Lv.2 · 8개 주 이상 · 생활 특수재료 각 1',
  },
};

export interface CitadelSpecialUnlockEvaluation {
  canUnlock: boolean;
  alreadyUnlocked: boolean;
  checks: Array<{ id: string; label: string; met: boolean; detail: string }>;
  reasons: string[];
}

export function evaluateCitadelSpecialFormationUnlock(
  formationId: FormationId,
  saveLike: {
    unlockedFormations?: FormationId[];
    buildings?: Partial<Record<BuildingId, number>>;
    conqueredProvinceIds?: string[];
    strategyTechLevels?: Record<string, number>;
    gold: number;
    formationFragments: number;
    iron: number;
    stone: number;
    citadelWorkshopMaterials?: Partial<Record<CitadelWorkshopMaterialId, number>>;
    itemEconomy?: GameSaveState['itemEconomy'];
  }
): CitadelSpecialUnlockEvaluation {
  if (!CITADEL_SPECIAL_FORMATION_SET.has(formationId)) {
    return {
      canUnlock: false,
      alreadyUnlocked: false,
      checks: [],
      reasons: ['치소 특수 진형이 아닙니다.'],
    };
  }
  const criteria = CITADEL_SPECIAL_FORMATION_CRITERIA[formationId];
  if (!criteria) {
    return {
      canUnlock: false,
      alreadyUnlocked: false,
      checks: [],
      reasons: ['특수 진형 기준이 정의되지 않았습니다.'],
    };
  }
  const alreadyUnlocked = Boolean(saveLike.unlockedFormations?.includes(formationId));
  const checks: Array<{ id: string; label: string; met: boolean; detail: string }> = [];
  const reasons: string[] = [];

  for (const [bid, reqLv] of Object.entries(criteria.requiredBuildings) as [BuildingId, number][]) {
    const curLv = saveLike.buildings?.[bid] ?? 0;
    const bName = CASTLE_BUILDINGS[bid]?.name ?? bid;
    const met = curLv >= reqLv;
    checks.push({
      id: `bld_${bid}`,
      label: `${bName} Lv.${reqLv}+`,
      met,
      detail: `현재 Lv.${curLv}`,
    });
    if (!met) reasons.push(`${bName} Lv.${reqLv} 이상 필요 (현재 Lv.${curLv})`);
  }

  const provCount = saveLike.conqueredProvinceIds?.length ?? 0;
  const provMet = provCount >= criteria.minConqueredProvinces;
  checks.push({
    id: 'provinces',
    label: `천하 영토 ${criteria.minConqueredProvinces}개 주+ 평정`,
    met: provMet,
    detail: `현재 ${provCount}주`,
  });
  if (!provMet) reasons.push(`영토 ${criteria.minConqueredProvinces}개 주 이상 평정 필요`);

  for (const [tid, reqLv] of Object.entries(criteria.requiredTechs ?? {})) {
    const minLv = reqLv ?? 0;
    const curLv = saveLike.strategyTechLevels?.[tid] ?? 0;
    const met = curLv >= minLv;
    const labelMap: Record<string, string> = {
      tech_mil_atk: '국기 · 맹장 무예',
      tech_gov_irrigation: '국기 · 농정 수리',
      tech_gov_composure: '국기 · 경세 냉정',
    };
    const tName = labelMap[tid] ?? tid;
    checks.push({
      id: `tech_${tid}`,
      label: `${tName} Lv.${reqLv}+`,
      met,
      detail: `현재 Lv.${curLv}`,
    });
    if (!met) reasons.push(`${tName} Lv.${reqLv} 이상 필요`);
  }

  const goldMet = saveLike.gold >= criteria.goldCost;
  checks.push({
    id: 'gold',
    label: `은화 ${criteria.goldCost.toLocaleString()}량`,
    met: goldMet,
    detail: `보유 ${saveLike.gold.toLocaleString()}`,
  });
  if (!goldMet) reasons.push(`은화 ${criteria.goldCost.toLocaleString()}량 필요`);

  const fragMet = saveLike.formationFragments >= criteria.fragmentCost;
  checks.push({
    id: 'frags',
    label: `진형 조각 ${criteria.fragmentCost}개`,
    met: fragMet,
    detail: `보유 ${saveLike.formationFragments}개`,
  });
  if (!fragMet) reasons.push(`진형 조각 ${criteria.fragmentCost}개 필요`);

  if (criteria.ironCost > 0) {
    const met = saveLike.iron >= criteria.ironCost;
    checks.push({
      id: 'iron',
      label: `철광 ${criteria.ironCost}`,
      met,
      detail: `보유 ${saveLike.iron}`,
    });
    if (!met) reasons.push(`철광 ${criteria.ironCost} 필요`);
  }
  if (criteria.stoneCost > 0) {
    const met = saveLike.stone >= criteria.stoneCost;
    checks.push({
      id: 'stone',
      label: `석재 ${criteria.stoneCost}`,
      met,
      detail: `보유 ${saveLike.stone}`,
    });
    if (!met) reasons.push(`석재 ${criteria.stoneCost} 필요`);
  }

  const wsBag = saveLike.citadelWorkshopMaterials ?? {};
  for (const [mid, need] of Object.entries(criteria.workshopMaterials) as [
    CitadelWorkshopMaterialId,
    number
  ][]) {
    const have = wsBag[mid] ?? 0;
    const matName = CITADEL_WORKSHOP_MATERIALS.find((m) => m.id === mid)?.name ?? mid;
    const met = have >= need;
    checks.push({
      id: `ws_${mid}`,
      label: `${matName} ${need}개`,
      met,
      detail: `보유 ${have}개`,
    });
    if (!met) reasons.push(`치소 재료 [${matName}] ${need}개 필요`);
  }

  const bag = saveLike.itemEconomy?.bag ?? {};
  for (const [iid, need] of Object.entries(criteria.bagItems)) {
    const have = bag[iid] ?? 0;
    const itemName = getCatalogItem(iid)?.name ?? iid;
    const met = have >= need;
    checks.push({
      id: `bag_${iid}`,
      label: `${itemName} ${need}개`,
      met,
      detail: `보유 ${have}개`,
    });
    if (!met) reasons.push(`생활 제작품 [${itemName}] ${need}개 필요`);
  }

  return {
    canUnlock: !alreadyUnlocked && reasons.length === 0,
    alreadyUnlocked,
    checks,
    reasons,
  };
}

export function unlockCitadelSpecialFormation(params: {
  formationId: FormationId;
  unlockedFormations: FormationId[];
  buildings?: Partial<Record<BuildingId, number>>;
  conqueredProvinceIds?: string[];
  strategyTechLevels?: Record<string, number>;
  gold: number;
  formationFragments: number;
  iron: number;
  stone: number;
  citadelWorkshopMaterials?: Partial<Record<CitadelWorkshopMaterialId, number>>;
  itemEconomy?: ItemEconomySaveState;
  day?: number;
}): {
  ok: boolean;
  message: string;
  nextUnlockedFormations: FormationId[];
  nextGold: number;
  nextFormationFragments: number;
  nextIron: number;
  nextStone: number;
  nextCitadelWorkshopMaterials: Partial<Record<CitadelWorkshopMaterialId, number>>;
  nextItemEconomy?: ItemEconomySaveState;
} {
  const {
    formationId,
    unlockedFormations,
    buildings,
    conqueredProvinceIds,
    strategyTechLevels,
    gold,
    formationFragments,
    iron,
    stone,
    citadelWorkshopMaterials = {},
    itemEconomy,
    day = 1,
  } = params;

  const evalRes = evaluateCitadelSpecialFormationUnlock(formationId, {
    unlockedFormations,
    buildings,
    conqueredProvinceIds,
    strategyTechLevels,
    gold,
    formationFragments,
    iron,
    stone,
    citadelWorkshopMaterials,
    itemEconomy,
  });

  const fDef = FORMATIONS[formationId];
  if (evalRes.alreadyUnlocked) {
    return {
      ok: false,
      message: `[${fDef?.name ?? formationId}]은(는) 이미 치소 전당에서 해금되어 있습니다.`,
      nextUnlockedFormations: unlockedFormations,
      nextGold: gold,
      nextFormationFragments: formationFragments,
      nextIron: iron,
      nextStone: stone,
      nextCitadelWorkshopMaterials: citadelWorkshopMaterials,
      nextItemEconomy: itemEconomy,
    };
  }
  if (!evalRes.canUnlock) {
    return {
      ok: false,
      message: evalRes.reasons[0] ?? '치소 특수 진형 해금 조건이 부족합니다.',
      nextUnlockedFormations: unlockedFormations,
      nextGold: gold,
      nextFormationFragments: formationFragments,
      nextIron: iron,
      nextStone: stone,
      nextCitadelWorkshopMaterials: citadelWorkshopMaterials,
      nextItemEconomy: itemEconomy,
    };
  }

  const criteria = CITADEL_SPECIAL_FORMATION_CRITERIA[formationId];
  if (!criteria) {
    return {
      ok: false,
      message: '특수 진형 기준이 정의되지 않았습니다.',
      nextUnlockedFormations: unlockedFormations,
      nextGold: gold,
      nextFormationFragments: formationFragments,
      nextIron: iron,
      nextStone: stone,
      nextCitadelWorkshopMaterials: citadelWorkshopMaterials,
      nextItemEconomy: itemEconomy,
    };
  }
  const nextWs: Partial<Record<CitadelWorkshopMaterialId, number>> = { ...citadelWorkshopMaterials };
  for (const [mid, need] of Object.entries(criteria.workshopMaterials) as [
    CitadelWorkshopMaterialId,
    number
  ][]) {
    nextWs[mid] = Math.max(0, (nextWs[mid] ?? 0) - need);
  }

  let nextEco: ItemEconomySaveState | undefined = itemEconomy;
  if (Object.keys(criteria.bagItems).length > 0) {
    let working = ensureItemEconomy({ day, itemEconomy } as unknown as GameSaveState);
    for (const [iid, need] of Object.entries(criteria.bagItems)) {
      const consumed = consumeBagItem(working, iid, need);
      if (!consumed) {
        return {
          ok: false,
          message: '생활 제작 특수 재료가 부족합니다.',
          nextUnlockedFormations: unlockedFormations,
          nextGold: gold,
          nextFormationFragments: formationFragments,
          nextIron: iron,
          nextStone: stone,
          nextCitadelWorkshopMaterials: citadelWorkshopMaterials,
          nextItemEconomy: itemEconomy,
        };
      }
      working = consumed;
    }
    nextEco = working;
  }

  return {
    ok: true,
    message: `[치소 특수 진형 전당]에서 [${fDef?.name ?? formationId}]을(를) 해금했습니다!`,
    nextUnlockedFormations: Array.from(new Set([...unlockedFormations, formationId])),
    nextGold: gold - criteria.goldCost,
    nextFormationFragments: formationFragments - criteria.fragmentCost,
    nextIron: iron - criteria.ironCost,
    nextStone: stone - criteria.stoneCost,
    nextCitadelWorkshopMaterials: nextWs,
    nextItemEconomy: nextEco,
  };
}

export function unlockOrToggleFormationGrade(params: {
  formationId: FormationId;
  targetGrade: FormationGradeTier;
  gold: number;
  formationFragments: number;
  geukUnlockedFormations: FormationId[];
  formationGrades: Partial<Record<FormationId, FormationGradeTier>>;
}): {
  ok: boolean;
  message: string;
  nextGold: number;
  nextFormationFragments: number;
  nextGeukUnlockedFormations: FormationId[];
  nextFormationGrades: Partial<Record<FormationId, FormationGradeTier>>;
} {
  const {
    formationId,
    targetGrade,
    gold,
    formationFragments,
    geukUnlockedFormations,
    formationGrades,
  } = params;
  const fDef = FORMATIONS[formationId];
  if (!fDef) {
    return {
      ok: false,
      message: '유효하지 않은 진형입니다.',
      nextGold: gold,
      nextFormationFragments: formationFragments,
      nextGeukUnlockedFormations: geukUnlockedFormations,
      nextFormationGrades: formationGrades,
    };
  }

  if (targetGrade === 'JIN') {
    return {
      ok: true,
      message: `[${fDef.name}]을(를) 진(眞) 등급으로 전환했습니다.`,
      nextGold: gold,
      nextFormationFragments: formationFragments,
      nextGeukUnlockedFormations: geukUnlockedFormations,
      nextFormationGrades: { ...formationGrades, [formationId]: 'JIN' },
    };
  }

  const alreadyUnlocked = geukUnlockedFormations.includes(formationId);
  if (alreadyUnlocked) {
    return {
      ok: true,
      message: `[${fDef.name}]을(를) 극(極) 등급으로 전환했습니다. (기존 진형 대비 소폭 상승)`,
      nextGold: gold,
      nextFormationFragments: formationFragments,
      nextGeukUnlockedFormations: geukUnlockedFormations,
      nextFormationGrades: { ...formationGrades, [formationId]: 'GEUK' },
    };
  }

  if (gold < GEUK_GRADE_UNLOCK_GOLD || formationFragments < GEUK_GRADE_UNLOCK_FRAGMENTS) {
    return {
      ok: false,
      message: `극(極) 등급 개방에는 은화 ${GEUK_GRADE_UNLOCK_GOLD.toLocaleString()} · 진형 조각 ${GEUK_GRADE_UNLOCK_FRAGMENTS}개가 필요합니다.`,
      nextGold: gold,
      nextFormationFragments: formationFragments,
      nextGeukUnlockedFormations: geukUnlockedFormations,
      nextFormationGrades: formationGrades,
    };
  }

  return {
    ok: true,
    message: `[${fDef.name} · 극(極)] 등급 개방 및 적용 완료!`,
    nextGold: gold - GEUK_GRADE_UNLOCK_GOLD,
    nextFormationFragments: formationFragments - GEUK_GRADE_UNLOCK_FRAGMENTS,
    nextGeukUnlockedFormations: [...geukUnlockedFormations, formationId],
    nextFormationGrades: { ...formationGrades, [formationId]: 'GEUK' },
  };
}

export const GEUKSAL_CONVERSION_REQUIREMENTS = {
  requiredBuildings: {
    imperial_forge: 6,
    granary_mill: 5,
    apothecary_hall: 4,
  } as Partial<Record<BuildingId, number>>,
  ironPerWeapon: 60,
  stonesPerWeapon: 10,
  heavenlyIronPerWeapon: 2,
  granaryEssencePerWeapon: 1,
  temperedSilkPerWeapon: 1,
} as const;

export function evaluateGeuksalWorkshopPrerequisites(saveLike: {
  buildings?: Partial<Record<BuildingId, number>>;
  iron?: number;
  refinementStones?: number;
  citadelWorkshopMaterials?: Partial<Record<CitadelWorkshopMaterialId, number>>;
  itemEconomy?: GameSaveState['itemEconomy'];
}): {
  buildingsMet: boolean;
  checks: Array<{ id: string; label: string; met: boolean; detail: string }>;
  reasons: string[];
} {
  const checks: Array<{ id: string; label: string; met: boolean; detail: string }> = [];
  const reasons: string[] = [];
  let buildingsMet = true;

  for (const [bid, reqLv] of Object.entries(GEUKSAL_CONVERSION_REQUIREMENTS.requiredBuildings) as [
    BuildingId,
    number
  ][]) {
    const curLv = saveLike.buildings?.[bid] ?? 0;
    const bName = CASTLE_BUILDINGS[bid]?.name ?? bid;
    const met = curLv >= reqLv;
    if (!met) {
      buildingsMet = false;
      reasons.push(`${bName} Lv.${reqLv} 필요 (현재 Lv.${curLv})`);
    }
    checks.push({
      id: `bld_${bid}`,
      label: `${bName} Lv.${reqLv}+`,
      met,
      detail: `Lv.${curLv}`,
    });
  }

  const haveHeavenly = saveLike.citadelWorkshopMaterials?.heavenly_iron_ingot ?? 0;
  checks.push({
    id: 'ws_heavenly',
    label: `현철괴 ${GEUKSAL_CONVERSION_REQUIREMENTS.heavenlyIronPerWeapon}+`,
    met: haveHeavenly >= GEUKSAL_CONVERSION_REQUIREMENTS.heavenlyIronPerWeapon,
    detail: `보유 ${haveHeavenly}`,
  });

  const bag = saveLike.itemEconomy?.bag ?? {};
  const haveEssence = bag.craft_mat_imperial_granary_essence ?? 0;
  const haveSilk = bag.craft_mat_geuksal_tempered_silk ?? 0;
  checks.push({
    id: 'bag_essence',
    label: `태평 둔전 비약정 ${GEUKSAL_CONVERSION_REQUIREMENTS.granaryEssencePerWeapon}+`,
    met: haveEssence >= GEUKSAL_CONVERSION_REQUIREMENTS.granaryEssencePerWeapon,
    detail: `보유 ${haveEssence}`,
  });
  checks.push({
    id: 'bag_silk',
    label: `천공 백련 강철사 ${GEUKSAL_CONVERSION_REQUIREMENTS.temperedSilkPerWeapon}+`,
    met: haveSilk >= GEUKSAL_CONVERSION_REQUIREMENTS.temperedSilkPerWeapon,
    detail: `보유 ${haveSilk}`,
  });

  return { buildingsMet, checks, reasons };
}

export function convertFormationWeaponToGeuksal(params: {
  weaponId: FormationWeaponId | 'ALL';
  gold: number;
  formationFragments: number;
  formationWeaponGeuksal: Partial<Record<FormationWeaponId, boolean>>;
  buildings?: Partial<Record<BuildingId, number>>;
  iron?: number;
  refinementStones?: number;
  citadelWorkshopMaterials?: Partial<Record<CitadelWorkshopMaterialId, number>>;
  itemEconomy?: ItemEconomySaveState;
  day?: number;
}): {
  ok: boolean;
  message: string;
  nextGold: number;
  nextFormationFragments: number;
  nextIron: number;
  nextRefinementStones: number;
  nextCitadelWorkshopMaterials: Partial<Record<CitadelWorkshopMaterialId, number>>;
  nextItemEconomy?: ItemEconomySaveState;
  nextFormationWeaponGeuksal: Partial<Record<FormationWeaponId, boolean>>;
  convertedCount: number;
} {
  const {
    weaponId,
    gold,
    formationFragments,
    formationWeaponGeuksal,
    buildings,
    iron = 0,
    refinementStones = 0,
    citadelWorkshopMaterials = {},
    itemEconomy,
    day = 1,
  } = params;

  const prereq = evaluateGeuksalWorkshopPrerequisites({
    buildings,
    iron,
    refinementStones,
    citadelWorkshopMaterials,
    itemEconomy,
  });

  const fail = (message: string) => ({
    ok: false,
    message,
    nextGold: gold,
    nextFormationFragments: formationFragments,
    nextIron: iron,
    nextRefinementStones: refinementStones,
    nextCitadelWorkshopMaterials: citadelWorkshopMaterials,
    nextItemEconomy: itemEconomy,
    nextFormationWeaponGeuksal: formationWeaponGeuksal,
    convertedCount: 0,
  });

  if (!prereq.buildingsMet) {
    return fail(`치소 천공 극살 제련방 미개방: ${prereq.reasons[0]}`);
  }

  const bag = itemEconomy?.bag ?? {};
  const haveHeavenly = citadelWorkshopMaterials.heavenly_iron_ingot ?? 0;
  const haveEssence = bag.craft_mat_imperial_granary_essence ?? 0;
  const haveSilk = bag.craft_mat_geuksal_tempered_silk ?? 0;

  if (weaponId === 'ALL') {
    const remaining = FORMATION_WEAPON_DEFS.filter((w) => !formationWeaponGeuksal[w.id]);
    if (remaining.length === 0) {
      return fail('모든 진형 무기가 이미 극살(極殺) 형태로 변환되어 있습니다.');
    }
    const cnt = remaining.length;
    const fragCost = cnt * Math.max(15, GEUKSAL_WEAPON_FRAGMENT_COST - 4);
    const goldCost = cnt * Math.max(3800, GEUKSAL_WEAPON_GOLD_COST - 500);
    const ironCost = cnt * GEUKSAL_CONVERSION_REQUIREMENTS.ironPerWeapon;
    const stonesCost = cnt * GEUKSAL_CONVERSION_REQUIREMENTS.stonesPerWeapon;
    const heavenlyCost = cnt * GEUKSAL_CONVERSION_REQUIREMENTS.heavenlyIronPerWeapon;
    const essenceCost = cnt * GEUKSAL_CONVERSION_REQUIREMENTS.granaryEssencePerWeapon;
    const silkCost = cnt * GEUKSAL_CONVERSION_REQUIREMENTS.temperedSilkPerWeapon;

    if (
      formationFragments < fragCost ||
      gold < goldCost ||
      iron < ironCost ||
      refinementStones < stonesCost ||
      haveHeavenly < heavenlyCost ||
      haveEssence < essenceCost ||
      haveSilk < silkCost
    ) {
      return fail(
        `전체 극살류 변환(${cnt}종) 필요 자원: 진형 조각 ${fragCost} · 은화 ${goldCost.toLocaleString()} · 철광 ${ironCost} · 제련석 ${stonesCost} · 현철괴 ${heavenlyCost} · 태평 둔전 비약정 ${essenceCost} · 천공 백련 강철사 ${silkCost}`
      );
    }

    let working = ensureItemEconomy({ day, itemEconomy } as unknown as GameSaveState);
    const afterEss = consumeBagItem(working, 'craft_mat_imperial_granary_essence', essenceCost);
    if (!afterEss) return fail('태평 둔전 비약정이 부족합니다.');
    working = afterEss;
    const afterSilk = consumeBagItem(working, 'craft_mat_geuksal_tempered_silk', silkCost);
    if (!afterSilk) return fail('천공 백련 강철사가 부족합니다.');
    working = afterSilk;

    const nextMap: Partial<Record<FormationWeaponId, boolean>> = { ...formationWeaponGeuksal };
    for (const w of remaining) {
      nextMap[w.id] = true;
    }
    return {
      ok: true,
      message: `진형 무기 ${remaining.length}종을 모두 극살류(極殺流) 형태로 변환했습니다!`,
      nextGold: gold - goldCost,
      nextFormationFragments: formationFragments - fragCost,
      nextIron: iron - ironCost,
      nextRefinementStones: refinementStones - stonesCost,
      nextCitadelWorkshopMaterials: {
        ...citadelWorkshopMaterials,
        heavenly_iron_ingot: Math.max(0, haveHeavenly - heavenlyCost),
      },
      nextItemEconomy: working,
      nextFormationWeaponGeuksal: nextMap,
      convertedCount: remaining.length,
    };
  }

  const def = FORMATION_WEAPON_DEFS.find((w) => w.id === weaponId);
  if (!def) {
    return fail('알 수 없는 진형 무기입니다.');
  }
  if (formationWeaponGeuksal[weaponId]) {
    return fail(`극살 · ${def.name}은(는) 이미 변환 완료되었습니다.`);
  }

  const ironCost = GEUKSAL_CONVERSION_REQUIREMENTS.ironPerWeapon;
  const stonesCost = GEUKSAL_CONVERSION_REQUIREMENTS.stonesPerWeapon;
  const heavenlyCost = GEUKSAL_CONVERSION_REQUIREMENTS.heavenlyIronPerWeapon;
  const essenceCost = GEUKSAL_CONVERSION_REQUIREMENTS.granaryEssencePerWeapon;
  const silkCost = GEUKSAL_CONVERSION_REQUIREMENTS.temperedSilkPerWeapon;

  if (
    formationFragments < GEUKSAL_WEAPON_FRAGMENT_COST ||
    gold < GEUKSAL_WEAPON_GOLD_COST ||
    iron < ironCost ||
    refinementStones < stonesCost ||
    haveHeavenly < heavenlyCost ||
    haveEssence < essenceCost ||
    haveSilk < silkCost
  ) {
    return fail(
      `극살류 변환 필요: 조각 ${GEUKSAL_WEAPON_FRAGMENT_COST} · 은화 ${GEUKSAL_WEAPON_GOLD_COST.toLocaleString()} · 철광 ${ironCost} · 제련석 ${stonesCost} · 현철괴 ${heavenlyCost} · 둔전 비약정 ${essenceCost} · 백련 강철사 ${silkCost}`
    );
  }

  let working = ensureItemEconomy({ day, itemEconomy } as unknown as GameSaveState);
  const afterEss = consumeBagItem(working, 'craft_mat_imperial_granary_essence', essenceCost);
  if (!afterEss) return fail('태평 둔전 비약정이 부족합니다.');
  working = afterEss;
  const afterSilk = consumeBagItem(working, 'craft_mat_geuksal_tempered_silk', silkCost);
  if (!afterSilk) return fail('천공 백련 강철사가 부족합니다.');
  working = afterSilk;

  return {
    ok: true,
    message: `[극살 · ${def.name}] 극살류 형태로 변환 완료! (공명·관통·치명타 대폭 강화)`,
    nextGold: gold - GEUKSAL_WEAPON_GOLD_COST,
    nextFormationFragments: formationFragments - GEUKSAL_WEAPON_FRAGMENT_COST,
    nextIron: iron - ironCost,
    nextRefinementStones: refinementStones - stonesCost,
    nextCitadelWorkshopMaterials: {
      ...citadelWorkshopMaterials,
      heavenly_iron_ingot: Math.max(0, haveHeavenly - heavenlyCost),
    },
    nextItemEconomy: working,
    nextFormationWeaponGeuksal: { ...formationWeaponGeuksal, [weaponId]: true },
    convertedCount: 1,
  };
}

// =====================================================================
// 3. 주변 세력 일일 외교 협상 & 동맹 조약 시스템
// =====================================================================

export function createInitialDiplomacyState(day = 1): DiplomacyState {
  const factions = {} as Record<DiplomacyFactionId, DiplomacyFactionState>;
  for (const def of DIPLOMACY_FACTIONS) {
    factions[def.id] = {
      factionId: def.id,
      relation: 42,
      treaty: 'NONE',
      treatyRemainingDays: 0,
      negotiatedToday: false,
    };
  }
  return {
    factions,
    dailyActionsUsed: 0,
    maxDailyActions: 3,
    lastResetDay: day,
    logs: [
      {
        id: `dip_init_${day}`,
        day,
        factionId: DIPLOMACY_FACTIONS[0].id,
        text: '주변 6대 세력과 외교 창구가 개설되었습니다. 일일 협상과 동맹 조약으로 군수·전투 지원을 확보하세요.',
        tone: 'INFO',
      },
    ],
  };
}

export function normalizeDiplomacyState(raw: DiplomacyState | undefined, currentDay = 1): DiplomacyState {
  const base = createInitialDiplomacyState(currentDay);
  if (!raw || typeof raw !== 'object') return base;
  const factions = { ...base.factions };
  for (const def of DIPLOMACY_FACTIONS) {
    const src = raw.factions?.[def.id];
    if (src) {
      const treaty: TreatyType =
        src.treaty === 'NON_AGGRESSION' ||
        src.treaty === 'TRADE_PACT' ||
        src.treaty === 'MILITARY_ALLIANCE'
          ? src.treaty
          : 'NONE';
      factions[def.id] = {
        factionId: def.id,
        relation: Math.max(0, Math.min(100, Math.round(src.relation ?? 42))),
        treaty,
        treatyRemainingDays: treaty === 'NONE' ? 0 : Math.max(1, Math.floor(src.treatyRemainingDays ?? 1)),
        negotiatedToday: Boolean(src.negotiatedToday),
      };
    }
  }
  return {
    factions,
    dailyActionsUsed: Math.max(0, Math.floor(raw.dailyActionsUsed ?? 0)),
    maxDailyActions: Math.max(1, Math.floor(raw.maxDailyActions ?? 3)),
    lastResetDay: typeof raw.lastResetDay === 'number' ? raw.lastResetDay : currentDay,
    logs: Array.isArray(raw.logs) ? raw.logs.slice(0, 18) : base.logs,
  };
}

export function getDiplomacyActiveBonuses(diplomacy?: DiplomacyState): DiplomacyActiveBonuses {
  const out: DiplomacyActiveBonuses = {
    dailyGold: 0,
    dailyFood: 0,
    dailyWood: 0,
    atkPct: 0,
    defPct: 0,
    magPct: 0,
    startSp: 0,
    activeTreatiesCount: 0,
    allianceCount: 0,
  };
  if (!diplomacy) return out;
  for (const def of DIPLOMACY_FACTIONS) {
    const st = diplomacy.factions?.[def.id];
    if (!st || st.treaty === 'NONE') continue;
    const tDef = DIPLOMACY_TREATY_DEFS.find((t) => t.id === st.treaty);
    if (!tDef) continue;
    out.activeTreatiesCount += 1;
    if (st.treaty === 'MILITARY_ALLIANCE') out.allianceCount += 1;
    out.dailyGold += Math.round(def.dailyGold * tDef.tributeMultiplier);
    out.dailyFood += Math.round(def.dailyFood * tDef.tributeMultiplier);
    out.dailyWood += Math.round(def.dailyWood * tDef.tributeMultiplier);
    out.atkPct = Number((out.atkPct + def.combatAtkPct * tDef.combatMultiplier).toFixed(1));
    out.defPct = Number((out.defPct + def.combatDefPct * tDef.combatMultiplier).toFixed(1));
    out.magPct = Number((out.magPct + def.combatMagPct * tDef.combatMultiplier).toFixed(1));
    out.startSp += Math.round(def.combatStartSp * tDef.combatMultiplier);
  }
  return out;
}

export function performDiplomacyNegotiation(params: {
  diplomacy: DiplomacyState;
  factionId: DiplomacyFactionId;
  actionId: DiplomacyActionId;
  gold: number;
  food: number;
  fame: number;
  day: number;
}): {
  ok: boolean;
  message: string;
  nextDiplomacy: DiplomacyState;
  nextGold: number;
  nextFood: number;
  nextFame: number;
} {
  const { diplomacy, factionId, actionId, gold, food, fame, day } = params;
  const fDef = DIPLOMACY_FACTIONS.find((f) => f.id === factionId);
  const aDef = DIPLOMACY_NEGOTIATION_ACTIONS.find((a) => a.id === actionId);
  const fState = diplomacy.factions[factionId];
  if (!fDef || !aDef || !fState) {
    return {
      ok: false,
      message: '외교 대상을 찾을 수 없습니다.',
      nextDiplomacy: diplomacy,
      nextGold: gold,
      nextFood: food,
      nextFame: fame,
    };
  }
  if (diplomacy.dailyActionsUsed >= diplomacy.maxDailyActions) {
    return {
      ok: false,
      message: `오늘의 일일 외교 협상 횟수(${diplomacy.maxDailyActions}회)를 모두 사용했습니다.`,
      nextDiplomacy: diplomacy,
      nextGold: gold,
      nextFood: food,
      nextFame: fame,
    };
  }
  if (fState.negotiatedToday) {
    return {
      ok: false,
      message: `[${fDef.name}]와는 오늘 이미 협상을 진행했습니다.`,
      nextDiplomacy: diplomacy,
      nextGold: gold,
      nextFood: food,
      nextFame: fame,
    };
  }
  if (gold < aDef.goldCost || food < aDef.foodCost) {
    return {
      ok: false,
      message: `은화 ${aDef.goldCost}량${aDef.foodCost > 0 ? ` · 군량 ${aDef.foodCost}` : ''}이 필요합니다.`,
      nextDiplomacy: diplomacy,
      nextGold: gold,
      nextFood: food,
      nextFame: fame,
    };
  }

  const nextRel = Math.min(100, fState.relation + aDef.relationGain);
  const logEntry: DiplomacyLogEntry = {
    id: `dip_neg_${day}_${factionId}_${Date.now()}`,
    day,
    factionId,
    text: `[${fDef.name}] ${aDef.name} 성사 — 우호도 ${fState.relation}→${nextRel}, 위명 +${aDef.fameGain}`,
    tone: 'GOOD',
  };

  return {
    ok: true,
    message: logEntry.text,
    nextDiplomacy: {
      ...diplomacy,
      dailyActionsUsed: diplomacy.dailyActionsUsed + 1,
      factions: {
        ...diplomacy.factions,
        [factionId]: {
          ...fState,
          relation: nextRel,
          negotiatedToday: true,
        },
      },
      logs: [logEntry, ...diplomacy.logs].slice(0, 18),
    },
    nextGold: gold - aDef.goldCost,
    nextFood: food - aDef.foodCost,
    nextFame: fame + aDef.fameGain,
  };
}

export function signDiplomacyTreaty(params: {
  diplomacy: DiplomacyState;
  factionId: DiplomacyFactionId;
  treatyType: Exclude<TreatyType, 'NONE'>;
  gold: number;
  fame: number;
  day: number;
}): {
  ok: boolean;
  message: string;
  nextDiplomacy: DiplomacyState;
  nextGold: number;
  nextFame: number;
} {
  const { diplomacy, factionId, treatyType, gold, fame, day } = params;
  const fDef = DIPLOMACY_FACTIONS.find((f) => f.id === factionId);
  const tDef = DIPLOMACY_TREATY_DEFS.find((t) => t.id === treatyType);
  const fState = diplomacy.factions[factionId];
  if (!fDef || !tDef || !fState) {
    return {
      ok: false,
      message: '조약 정보를 찾을 수 없습니다.',
      nextDiplomacy: diplomacy,
      nextGold: gold,
      nextFame: fame,
    };
  }
  if (fState.relation < tDef.minRelation) {
    return {
      ok: false,
      message: `[${tDef.name}] 체결에는 우호도 ${tDef.minRelation} 이상이 필요합니다. (현재 ${fState.relation})`,
      nextDiplomacy: diplomacy,
      nextGold: gold,
      nextFame: fame,
    };
  }
  if (gold < tDef.goldCost || fame < tDef.fameCost) {
    return {
      ok: false,
      message: `은화 ${tDef.goldCost}량${tDef.fameCost > 0 ? ` · 위명 ${tDef.fameCost}` : ''}이 필요합니다.`,
      nextDiplomacy: diplomacy,
      nextGold: gold,
      nextFame: fame,
    };
  }

  const logEntry: DiplomacyLogEntry = {
    id: `dip_tr_${day}_${factionId}_${Date.now()}`,
    day,
    factionId,
    text: `[${fDef.name}]와(과) ${tDef.name}(${tDef.durationDays}일간) 체결 완료!`,
    tone: 'GOOD',
  };

  return {
    ok: true,
    message: logEntry.text,
    nextDiplomacy: {
      ...diplomacy,
      factions: {
        ...diplomacy.factions,
        [factionId]: {
          ...fState,
          treaty: treatyType,
          treatyRemainingDays: tDef.durationDays,
        },
      },
      logs: [logEntry, ...diplomacy.logs].slice(0, 18),
    },
    nextGold: gold - tDef.goldCost,
    nextFame: fame - tDef.fameCost,
  };
}

export function breakDiplomacyTreaty(params: {
  diplomacy: DiplomacyState;
  factionId: DiplomacyFactionId;
  day: number;
}): { nextDiplomacy: DiplomacyState; message: string } {
  const { diplomacy, factionId, day } = params;
  const fDef = DIPLOMACY_FACTIONS.find((f) => f.id === factionId);
  const fState = diplomacy.factions[factionId];
  if (!fDef || !fState || fState.treaty === 'NONE') {
    return { nextDiplomacy: diplomacy, message: '파기할 조약이 없습니다.' };
  }
  const nextRel = Math.max(0, fState.relation - 12);
  const logEntry: DiplomacyLogEntry = {
    id: `dip_brk_${day}_${factionId}_${Date.now()}`,
    day,
    factionId,
    text: `[${fDef.name}]와의 조약을 파기했습니다. (우호도 -12)`,
    tone: 'WARN',
  };
  return {
    message: logEntry.text,
    nextDiplomacy: {
      ...diplomacy,
      factions: {
        ...diplomacy.factions,
        [factionId]: {
          ...fState,
          relation: nextRel,
          treaty: 'NONE',
          treatyRemainingDays: 0,
        },
      },
      logs: [logEntry, ...diplomacy.logs].slice(0, 18),
    },
  };
}

export function advanceDiplomacyOnNewDay(
  diplomacy: DiplomacyState | undefined,
  nextDay: number
): {
  nextDiplomacy: DiplomacyState;
  tributeGold: number;
  tributeFood: number;
  tributeWood: number;
  expiredNames: string[];
} {
  const cur = normalizeDiplomacyState(diplomacy, nextDay - 1);
  const activeBonuses = getDiplomacyActiveBonuses(cur);
  const nextFactions = { ...cur.factions };
  const expiredNames: string[] = [];
  const nextLogs = [...cur.logs];

  for (const def of DIPLOMACY_FACTIONS) {
    const st = nextFactions[def.id];
    if (!st) continue;
    let treaty = st.treaty;
    let rem = st.treatyRemainingDays;
    if (treaty !== 'NONE') {
      rem -= 1;
      if (rem <= 0) {
        expiredNames.push(def.name);
        nextLogs.unshift({
          id: `dip_exp_${nextDay}_${def.id}`,
          day: nextDay,
          factionId: def.id,
          text: `[${def.name}]와의 조약 기간이 만료되었습니다.`,
          tone: 'WARN',
        });
        treaty = 'NONE';
        rem = 0;
      }
    }
    nextFactions[def.id] = {
      ...st,
      treaty,
      treatyRemainingDays: rem,
      negotiatedToday: false,
    };
  }

  return {
    nextDiplomacy: {
      ...cur,
      factions: nextFactions,
      dailyActionsUsed: 0,
      lastResetDay: nextDay,
      logs: nextLogs.slice(0, 18),
    },
    tributeGold: activeBonuses.dailyGold,
    tributeFood: activeBonuses.dailyFood,
    tributeWood: activeBonuses.dailyWood,
    expiredNames,
  };
}

// ---------------------------------------------------------------------------
// Equipment Set Resonance System (장비 세트 공명)
// ---------------------------------------------------------------------------
export const EQUIPMENT_SET_DEFS: EquipmentSetDef[] = [
  {
    id: 'set_oath_peach',
    name: '도원결의 세트',
    hanja: '桃園',
    subtitle: '유비·관우·장비 의형제의 신물 — 돌격 물리·치명·기력 공명',
    accentColor: '#E59F52',
    itemIds: [
      'wpn_twin_swords',
      'wpn_qinglong_guandao',
      'wpn_dragon_spear',
      'gnt_qinglong_bracer',
      'hrs_dilu_white',
      'trp_flag_azure_dragon',
    ],
    tiers: [
      { piecesRequired: 2, label: '2세트 · 결의의 시작', bonuses: { atkPct: 8, hpPct: 6, critBonus: 4 } },
      { piecesRequired: 3, label: '3세트 · 형제의 창칼', bonuses: { atkPct: 12, startSp: 8, defPiercePct: 6 } },
      { piecesRequired: 4, label: '4세트 · 천하삼분 결의', bonuses: { atkPct: 16, critDmgPct: 22, hpPct: 10, counterDmgPct: 12 } },
    ],
  },
  {
    id: 'set_celestial_strategist',
    name: '와룡봉추 세트',
    hanja: '臥龍',
    subtitle: '제갈량·방통·군사의 신기 — 책략 위력·마법방어·기력 가속',
    accentColor: '#66C3E8',
    itemIds: [
      'wpn_feather_fan',
      'wpn_taigong_tome',
      'wpn_zhuge_crossbow',
      'arm_bagua_robe',
      'bk_taiping_yao',
      'bk_sunzi_bingfa',
      'trp_flag_wulong_bagua',
      'wpn_mythic_kunlun_fan',
      'bk_mythic_hetu_luoshu',
    ],
    tiers: [
      { piecesRequired: 2, label: '2세트 · 병법의 혜안', bonuses: { magPct: 9, magDef: 14, startSp: 8 } },
      { piecesRequired: 3, label: '3세트 · 팔진 기문둔갑', bonuses: { magPct: 14, stunAccuracyPct: 8, critBonus: 5 } },
      { piecesRequired: 4, label: '4세트 · 신산귀모 공명', bonuses: { magPct: 20, critDmgPct: 24, startSp: 14, magDef: 22 } },
    ],
  },
  {
    id: 'set_unrivaled_vanguard',
    name: '비장무쌍 세트',
    hanja: '無雙',
    subtitle: '여포와 천하 맹장의 무구 — 극강 치명·관통·속도 압살',
    accentColor: '#E45C68',
    itemIds: [
      'wpn_fangtian_halberd',
      'wpn_kaishan_axe',
      'hlm_fengchi_crown',
      'gnt_bawang_gauntlet',
      'hrs_chitu_redhare',
      'trp_flag_crimson_halberd',
      'wpn_mythic_xuanyuan',
      'wpn_mythic_pancheon_blade',
      'wpn_mythic_yulong_spear',
      'gnt_mythic_qilin_gauntlet',
      'hrs_mythic_celestial_dragon',
      'hrs_mythic_chitu_sovereign',
    ],
    tiers: [
      { piecesRequired: 2, label: '2세트 · 패왕의 위압', bonuses: { atkPct: 10, critBonus: 6, spdBonus: 4 } },
      { piecesRequired: 3, label: '3세트 · 일기당천', bonuses: { atkPct: 15, critDmgPct: 20, defPiercePct: 10 } },
      { piecesRequired: 4, label: '4세트 · 귀신무쌍 극의', bonuses: { atkPct: 22, critBonus: 10, critDmgPct: 30, spdBonus: 8 } },
    ],
  },
  {
    id: 'set_xuanwu_bastion',
    name: '현무철옹 세트',
    hanja: '玄武',
    subtitle: '중장갑과 철벽 영기 — 피해감소·반격·기절저항 철통 방어',
    accentColor: '#7FA9D6',
    itemIds: [
      'arm_myeonggwang_plate',
      'arm_xuanhuang_sacred_plate',
      'arm_rattan_bulwark',
      'hlm_tigerskull_helm',
      'flg_iron_command',
      'trp_flag_xuanwu_iron',
      'arm_mythic_xuanwu_mail',
      'arm_mythic_baihu_plate',
      'hrs_mythic_xuanwu_steed',
      'hlm_mythic_dragon_crown',
    ],
    tiers: [
      { piecesRequired: 2, label: '2세트 · 부동의 방패', bonuses: { defPct: 10, hpPct: 8, dmgReductionPct: 3 } },
      { piecesRequired: 3, label: '3세트 · 강철 반격진', bonuses: { defPct: 14, counterDmgPct: 18, stunResistPct: 10 } },
      { piecesRequired: 4, label: '4세트 · 현무 불락성채', bonuses: { defPct: 20, hpPct: 14, dmgReductionPct: 7, stunResistPct: 16 } },
    ],
  },
  {
    id: 'set_jiangdong_phoenix',
    name: '강동주작 세트',
    hanja: '朱雀',
    subtitle: '손오의 궁기·누선·수군 비보 — 회피·치명·원거리 연격',
    accentColor: '#EA7D4C',
    itemIds: [
      'wpn_yeonju_wonsa_bow',
      'wpn_seondeung_sinno',
      'wpn_mythic_houyi_bow',
      'wpn_mythic_qilin_crossbow',
      'arm_mythic_zhuque_robe',
      'gnt_archer_bracer',
      'shp_louchuan_flagship',
      'shp_mengchong_ram',
      'arm_qingluan_cloud_cloak',
      'trp_flag_jade_phoenix',
      'shp_mythic_azure_ark',
    ],
    tiers: [
      { piecesRequired: 2, label: '2세트 · 장강의 순풍', bonuses: { atkPct: 7, magPct: 7, evadeBonus: 6, spdBonus: 3 } },
      { piecesRequired: 3, label: '3세트 · 적벽 화공진', bonuses: { critBonus: 7, critDmgPct: 18, evadeBonus: 8 } },
      { piecesRequired: 4, label: '4세트 · 주작 비천강림', bonuses: { atkPct: 14, magPct: 14, startSp: 12, spdBonus: 7 } },
    ],
  },
  {
    id: 'set_imperial_mandate',
    name: '천명옥새 세트',
    hanja: '天命',
    subtitle: '옥새와 제왕의 조서·기치 — 전 능력 균형·군단 공명 극대화',
    accentColor: '#E9C46A',
    itemIds: [
      'wpn_yitian_sword',
      'rng_jade_seal_ring',
      'rng_qilin_signet',
      'rng_imperial_dragon_ring',
      'flg_han_imperial_banner',
      'flg_dragon_standard',
      'rng_mythic_taiji',
      'flg_mythic_sky_banner',
    ],
    tiers: [
      { piecesRequired: 2, label: '2세트 · 제왕의 품격', bonuses: { atkPct: 6, magPct: 6, defPct: 6, hpPct: 6 } },
      { piecesRequired: 3, label: '3세트 · 구주 칙령', bonuses: { startSp: 10, magDef: 16, dmgReductionPct: 4, critBonus: 5 } },
      { piecesRequired: 4, label: '4세트 · 수명우천 영생', bonuses: { atkPct: 12, magPct: 12, defPct: 12, hpPct: 12, defPiercePct: 8 } },
    ],
  },
];

export function evaluateEquipmentSetResonance(
  hero: HeroInstance,
  inventory: InventoryItem[]
): EquipmentSetEvaluation {
  const equippedTemplateIds = new Set<string>();
  const slots: ItemSlot[] = [
    'TROOP',
    'WEAPON',
    'ARMOR',
    'HELMET',
    'GAUNTLET',
    'BOOK',
    'SHIP',
    'HORSE',
    'RING',
    'FLAG',
  ];
  if (hero.equippedItems && inventory.length > 0) {
    const invMap = buildInventoryMap(inventory);
    for (const slot of slots) {
      const instId = hero.equippedItems[slot];
      if (!instId) continue;
      const item = invMap.get(instId);
      if (item?.templateId) equippedTemplateIds.add(item.templateId);
    }
  }

  const bonuses: Required<EquipmentSetBonus> = {
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    critDmgPct: 0,
    evadeBonus: 0,
    spdBonus: 0,
    magDef: 0,
    dmgReductionPct: 0,
    defPiercePct: 0,
    counterDmgPct: 0,
    stunAccuracyPct: 0,
    stunResistPct: 0,
    startSp: 0,
  };

  let totalActivePieces = 0;
  let maxActiveTierPieces = 0;
  const entries: EquipmentSetActiveEntry[] = EQUIPMENT_SET_DEFS.map((def) => {
    const equippedItemIds = def.itemIds.filter((id) => equippedTemplateIds.has(id));
    const equippedCount = equippedItemIds.length;
    const activeTiers = def.tiers.filter((t) => equippedCount >= t.piecesRequired);
    const nextTier = def.tiers.find((t) => equippedCount < t.piecesRequired) ?? null;

    if (activeTiers.length > 0) {
      totalActivePieces += equippedCount;
      const highestReq = activeTiers[activeTiers.length - 1].piecesRequired;
      if (highestReq > maxActiveTierPieces) maxActiveTierPieces = highestReq;
      for (const tier of activeTiers) {
        bonuses.atkPct += tier.bonuses.atkPct ?? 0;
        bonuses.magPct += tier.bonuses.magPct ?? 0;
        bonuses.defPct += tier.bonuses.defPct ?? 0;
        bonuses.hpPct += tier.bonuses.hpPct ?? 0;
        bonuses.critBonus += tier.bonuses.critBonus ?? 0;
        bonuses.critDmgPct += tier.bonuses.critDmgPct ?? 0;
        bonuses.evadeBonus += tier.bonuses.evadeBonus ?? 0;
        bonuses.spdBonus += tier.bonuses.spdBonus ?? 0;
        bonuses.magDef += tier.bonuses.magDef ?? 0;
        bonuses.dmgReductionPct += tier.bonuses.dmgReductionPct ?? 0;
        bonuses.defPiercePct += tier.bonuses.defPiercePct ?? 0;
        bonuses.counterDmgPct += tier.bonuses.counterDmgPct ?? 0;
        bonuses.stunAccuracyPct += tier.bonuses.stunAccuracyPct ?? 0;
        bonuses.stunResistPct += tier.bonuses.stunResistPct ?? 0;
        bonuses.startSp += tier.bonuses.startSp ?? 0;
      }
    }

    return {
      def,
      equippedItemIds,
      equippedCount,
      activeTiers,
      nextTier,
    };
  });

  return {
    entries,
    activeSets: entries.filter((e) => e.activeTiers.length > 0),
    totalActivePieces,
    maxActiveTierPieces,
    bonuses,
  };
}

// ---------------------------------------------------------------------------
// Three Excellencies Cabinet (조정 삼공 내각: 태위 · 사도 · 사공)
// ---------------------------------------------------------------------------
export const MAX_SAMGONG_RANK = 5;

export const THREE_EXCELLENCY_DEFS: ThreeExcellencySeatDef[] = [
  {
    id: 'TAIWEI',
    title: '태위 (太尉)',
    hanja: '太尉',
    subtitle: '천하 병권과 군령을 총괄하는 무관 최고위',
    primaryStat: 'str',
    secondaryStat: 'ldr',
    accentColor: '#E56B6F',
    armySummary: '전 아군 물리공격 · 방어력 · 치명타율 · 방어관통 강화',
    civicSummary: '무력·통솔 비례 출정군 전투력 극대화',
  },
  {
    id: 'SITU',
    title: '사도 (司徒)',
    hanja: '司徒',
    subtitle: '민정·교화·재정과 인심을 다스리는 문관 수장',
    primaryStat: 'int',
    secondaryStat: 'ldr',
    accentColor: '#5EBCE8',
    armySummary: '전 아군 책략 위력 · 최대병력 · 책략방어 강화',
    civicSummary: '일일 금화·자원 산출 증가 & 교류 호감도 보너스',
  },
  {
    id: 'SIKONG',
    title: '사공 (司空)',
    hanja: '司空',
    subtitle: '토목·축성·군수 보급을 총괄하는 공병 수장',
    primaryStat: 'ldr',
    secondaryStat: 'int',
    accentColor: '#E5B95C',
    armySummary: '전 아군 방어력 · 최대병력 · 피해감소 강화',
    civicSummary: '성채 건설 비용 절감 & 일일 군수 자원 증산',
  },
];

export function createDefaultThreeExcellencies(): ThreeExcellenciesState {
  return {
    seats: {
      TAIWEI: { seatId: 'TAIWEI', heroId: null, rank: 1 },
      SITU: { seatId: 'SITU', heroId: null, rank: 1 },
      SIKONG: { seatId: 'SIKONG', heroId: null, rank: 1 },
    },
  };
}

export function normalizeThreeExcellencies(
  raw?: ThreeExcellenciesState | null
): ThreeExcellenciesState {
  const defaults = createDefaultThreeExcellencies();
  const usedHeroes = new Set<string>();
  const out: Record<ThreeExcellencySeatId, ThreeExcellencySeatState> = {
    TAIWEI: { ...defaults.seats.TAIWEI },
    SITU: { ...defaults.seats.SITU },
    SIKONG: { ...defaults.seats.SIKONG },
  };
  for (const seatId of ['TAIWEI', 'SITU', 'SIKONG'] as ThreeExcellencySeatId[]) {
    const src = raw?.seats?.[seatId];
    const rank = Math.max(1, Math.min(MAX_SAMGONG_RANK, Math.round(src?.rank ?? 1)));
    let heroId = typeof src?.heroId === 'string' && src.heroId.trim() ? src.heroId : null;
    if (heroId) {
      if (usedHeroes.has(heroId)) {
        heroId = null;
      } else {
        usedHeroes.add(heroId);
      }
    }
    out[seatId] = { seatId, heroId, rank };
  }
  return { seats: out };
}

export function getSamgongPromotionCost(currentRank: number): {
  gold: number;
  fame: number;
} | null {
  if (currentRank >= MAX_SAMGONG_RANK) return null;
  const rank = Math.max(1, Math.min(MAX_SAMGONG_RANK - 1, Math.round(currentRank)));
  const goldTable = [0, 600, 1200, 2000, 3200];
  const fameTable = [0, 80, 160, 280, 450];
  return {
    gold: goldTable[rank] ?? 3200,
    fame: fameTable[rank] ?? 450,
  };
}

export function appointThreeExcellency(
  state: ThreeExcellenciesState | undefined,
  seatId: ThreeExcellencySeatId,
  heroId: string | null,
  roster: Record<string, HeroInstance>
): ThreeExcellenciesState {
  const cur = normalizeThreeExcellencies(state);
  if (heroId !== null && !roster[heroId]) return cur;
  const nextSeats = { ...cur.seats };
  if (heroId) {
    for (const sid of ['TAIWEI', 'SITU', 'SIKONG'] as ThreeExcellencySeatId[]) {
      if (sid !== seatId && nextSeats[sid].heroId === heroId) {
        nextSeats[sid] = { ...nextSeats[sid], heroId: null };
      }
    }
  }
  nextSeats[seatId] = {
    ...nextSeats[seatId],
    heroId: heroId ?? null,
  };
  return { seats: nextSeats };
}

export function promoteThreeExcellencyRank(
  state: ThreeExcellenciesState | undefined,
  seatId: ThreeExcellencySeatId,
  gold: number,
  fame: number
):
  | {
      ok: true;
      nextState: ThreeExcellenciesState;
      goldCost: number;
      fameCost: number;
      newRank: number;
    }
  | { ok: false; error: string } {
  const cur = normalizeThreeExcellencies(state);
  const seat = cur.seats[seatId];
  if (!seat.heroId) {
    return { ok: false, error: '임명된 무장이 없는 관직은 품계를 승급할 수 없습니다.' };
  }
  const cost = getSamgongPromotionCost(seat.rank);
  if (!cost) {
    return { ok: false, error: '이미 최고 품계(5품)에 도달했습니다.' };
  }
  if (gold < cost.gold || fame < cost.fame) {
    return {
      ok: false,
      error: `승급 자원이 부족합니다. (필요: 금화 ${cost.gold.toLocaleString()} · 명성 ${cost.fame.toLocaleString()})`,
    };
  }
  const newRank = seat.rank + 1;
  return {
    ok: true,
    nextState: {
      seats: {
        ...cur.seats,
        [seatId]: {
          ...seat,
          rank: newRank,
        },
      },
    },
    goldCost: cost.gold,
    fameCost: cost.fame,
    newRank,
  };
}

export interface ThreeExcellenciesEvaluation {
  state: ThreeExcellenciesState;
  appointedCount: number;
  totalRank: number;
  seatReports: Record<
    ThreeExcellencySeatId,
    {
      def: ThreeExcellencySeatDef;
      seat: ThreeExcellencySeatState;
      hero: HeroInstance | null;
      statScore: number;
      bonusSummary: string;
    }
  >;
  armyBonuses: {
    atkPct: number;
    magPct: number;
    defPct: number;
    hpPct: number;
    critBonus: number;
    magDef: number;
    dmgReductionPct: number;
    defPiercePct: number;
  };
  civicBonuses: {
    dailyGoldPct: number;
    dailyResourcePct: number;
    buildingDiscountPct: number;
    affectionGainBonusPct: number;
  };
}

export function evaluateThreeExcellencies(
  rawState?: ThreeExcellenciesState | null,
  roster?: Record<string, HeroInstance>
): ThreeExcellenciesEvaluation {
  const state = normalizeThreeExcellencies(rawState);
  const safeRoster = roster ?? {};

  const armyBonuses = {
    atkPct: 0,
    magPct: 0,
    defPct: 0,
    hpPct: 0,
    critBonus: 0,
    magDef: 0,
    dmgReductionPct: 0,
    defPiercePct: 0,
  };
  const civicBonuses = {
    dailyGoldPct: 0,
    dailyResourcePct: 0,
    buildingDiscountPct: 0,
    affectionGainBonusPct: 0,
  };

  let appointedCount = 0;
  let totalRank = 0;
  const seatReports = {} as ThreeExcellenciesEvaluation['seatReports'];

  for (const def of THREE_EXCELLENCY_DEFS) {
    const seat = state.seats[def.id];
    const hero = seat.heroId ? safeRoster[seat.heroId] ?? null : null;
    if (!hero) {
      seatReports[def.id] = {
        def,
        seat,
        hero: null,
        statScore: 0,
        bonusSummary: '공석 — 장수를 임명하면 전군 및 치소 효과가 발동합니다.',
      };
      continue;
    }

    appointedCount += 1;
    totalRank += seat.rank;
    const { capped } = getHeroBaseTrainedStats(hero, hero.troopClass);
    const pVal = capped[def.primaryStat] ?? 10;
    const sVal = capped[def.secondaryStat] ?? 10;
    const statScore = Math.round(
      pVal * 0.6 + sVal * 0.4 + hero.level * 1.2 + (hero.promotionTier ?? 0) * 6
    );
    const rank = seat.rank;

    if (def.id === 'TAIWEI') {
      const atkPct = Math.round(3 + rank * 2.5 + statScore * 0.22);
      const defPct = Math.round(2 + rank * 1.5 + statScore * 0.14);
      const critBonus = Math.min(10, Math.round(1 + rank + statScore * 0.06));
      const defPiercePct = Math.min(14, Math.round(2 + rank * 1.5 + statScore * 0.08));
      armyBonuses.atkPct += atkPct;
      armyBonuses.defPct += defPct;
      armyBonuses.critBonus += critBonus;
      armyBonuses.defPiercePct += defPiercePct;
      seatReports[def.id] = {
        def,
        seat,
        hero,
        statScore,
        bonusSummary: `공격 +${atkPct}% · 방어 +${defPct}% · 치명 +${critBonus}% · 방관 +${defPiercePct}%`,
      };
    } else if (def.id === 'SITU') {
      const magPct = Math.round(3 + rank * 2.5 + statScore * 0.22);
      const hpPct = Math.round(2 + rank * 1.5 + statScore * 0.14);
      const magDef = Math.round(8 + rank * 5 + statScore * 0.35);
      const dailyGoldPct = Math.round(5 + rank * 4 + statScore * 0.25);
      const dailyResourcePct = Math.round(4 + rank * 3 + statScore * 0.18);
      const affectionGainBonusPct = Math.min(60, Math.round(8 + rank * 6 + statScore * 0.25));
      armyBonuses.magPct += magPct;
      armyBonuses.hpPct += hpPct;
      armyBonuses.magDef += magDef;
      civicBonuses.dailyGoldPct += dailyGoldPct;
      civicBonuses.dailyResourcePct += dailyResourcePct;
      civicBonuses.affectionGainBonusPct += affectionGainBonusPct;
      seatReports[def.id] = {
        def,
        seat,
        hero,
        statScore,
        bonusSummary: `책략 +${magPct}% · 병력 +${hpPct}% · 마방 +${magDef} · 일일 금화 +${dailyGoldPct}% · 호감도 +${affectionGainBonusPct}%`,
      };
    } else {
      const defPct = Math.round(3 + rank * 2 + statScore * 0.18);
      const hpPct = Math.round(3 + rank * 2 + statScore * 0.18);
      const dmgReductionPct = Number(Math.min(12, 1.5 + rank * 1.1 + statScore * 0.06).toFixed(1));
      const buildingDiscountPct = Math.min(20, Math.round(3 + rank * 2.2 + statScore * 0.14));
      const dailyResourcePct = Math.round(5 + rank * 3.5 + statScore * 0.22);
      armyBonuses.defPct += defPct;
      armyBonuses.hpPct += hpPct;
      armyBonuses.dmgReductionPct = Number((armyBonuses.dmgReductionPct + dmgReductionPct).toFixed(1));
      civicBonuses.buildingDiscountPct += buildingDiscountPct;
      civicBonuses.dailyResourcePct += dailyResourcePct;
      seatReports[def.id] = {
        def,
        seat,
        hero,
        statScore,
        bonusSummary: `방어 +${defPct}% · 병력 +${hpPct}% · 피해감소 +${dmgReductionPct}% · 건설할인 ${buildingDiscountPct}% · 자원 +${dailyResourcePct}%`,
      };
    }
  }

  return {
    state,
    appointedCount,
    totalRank,
    seatReports,
    armyBonuses,
    civicBonuses,
  };
}

// ============================================================
// 성약 신기 제단 · 이계 성기사 허저 전용 신기 헬퍼
// ============================================================
export function createDefaultPaladinSanctuaryState(): PaladinSanctuaryState {
  return {
    unlocked: false,
    consecrationLevel: 1,
    activeVowId: 'OATH_GUARDIAN',
    forgedRelicIds: [],
    oathExp: 0,
  };
}

export function normalizePaladinSanctuaryState(
  raw?: Partial<PaladinSanctuaryState> | null
): PaladinSanctuaryState {
  const validVowIds = new Set<PaladinVowId>(PALADIN_SANCTUARY_VOWS.map((v) => v.id));
  const rawLevel =
    typeof raw?.consecrationLevel === 'number' && Number.isFinite(raw.consecrationLevel)
      ? Math.floor(raw.consecrationLevel)
      : 1;
  const consecrationLevel = Math.max(1, Math.min(PALADIN_SANCTUARY_MAX_LEVEL, rawLevel));
  const activeVowId: PaladinVowId =
    raw?.activeVowId && validVowIds.has(raw.activeVowId) ? raw.activeVowId : 'OATH_GUARDIAN';
  const allowedRelics = new Set([
    'wpn_paladin_oath_hammer',
    'arm_paladin_crusade_plate',
    'wpn_diaochan_shingi_glaive',
    'arm_diaochan_shingi_silkmail',
    'wpn_tianfeng_shingi_scroll',
    'arm_tianfeng_shingi_robe',
    'wpn_jushou_shingi_sword',
    'arm_jushou_shingi_mail',
  ]);
  const forgedRelicIds = Array.isArray(raw?.forgedRelicIds)
    ? Array.from(new Set(raw.forgedRelicIds.filter((id) => allowedRelics.has(id))))
    : [];
  const oathExp =
    typeof raw?.oathExp === 'number' && Number.isFinite(raw.oathExp)
      ? Math.max(0, Math.floor(raw.oathExp))
      : 0;
  return {
    unlocked: Boolean(raw?.unlocked),
    consecrationLevel,
    activeVowId,
    forgedRelicIds,
    oathExp,
  };
}

export function getPaladinSanctuaryVowDef(vowId: PaladinVowId): PaladinVowDef {
  return (
    PALADIN_SANCTUARY_VOWS.find((v) => v.id === vowId) ??
    PALADIN_SANCTUARY_VOWS[0]
  );
}

export const PALADIN_SANCTUARY_UNLOCK_REQUIREMENTS = {
  minLevel: 25,
  minPromotionTier: 3, // A등급 이상
  minProvinces: 6,
  minDifficultyCleared: 5,
  requiredBuildings: {
    grand_citadel: 6,
    cathedral: 4,
  } as Partial<Record<BuildingId, number>>,
  goldCost: 8000,
  stonesCost: 60,
  ironCost: 250,
  workshopMaterials: {
    heavenly_iron_ingot: 4,
  } as Partial<Record<CitadelWorkshopMaterialId, number>>,
} as const;

export function evaluatePaladinSanctuaryUnlock(saveLike: {
  roster?: Record<string, HeroInstance>;
  buildings?: Partial<Record<BuildingId, number>>;
  conqueredProvinceIds?: string[];
  highestDifficultyCleared?: number;
  gold: number;
  refinementStones: number;
  iron: number;
  citadelWorkshopMaterials?: Partial<Record<CitadelWorkshopMaterialId, number>>;
}): {
  canUnlock: boolean;
  checks: Array<{ id: string; label: string; met: boolean; detail: string }>;
  reasons: string[];
} {
  const paladin = saveLike.roster?.xuchu_paladin;
  const req = PALADIN_SANCTUARY_UNLOCK_REQUIREMENTS;
  const checks: Array<{ id: string; label: string; met: boolean; detail: string }> = [];
  const reasons: string[] = [];

  const heroOwned = Boolean(paladin);
  checks.push({
    id: 'hero_owned',
    label: '성기사 허저 보유',
    met: heroOwned,
    detail: heroOwned ? '영입 완료' : '미보유',
  });
  if (!heroOwned) reasons.push('성기사 허저 장수를 먼저 영입해야 합니다.');

  const heroLv = paladin?.level ?? 0;
  const lvMet = heroLv >= req.minLevel;
  checks.push({
    id: 'hero_level',
    label: `허저(팔라딘) Lv.${req.minLevel}+`,
    met: lvMet,
    detail: `Lv.${heroLv}`,
  });
  if (!lvMet) reasons.push(`허저(팔라딘) Lv.${req.minLevel} 달성 필요 (현재 Lv.${heroLv})`);

  const promoTier = paladin?.promotionTier ?? 0;
  const promoMet = promoTier >= req.minPromotionTier;
  checks.push({
    id: 'hero_promo',
    label: '허저(팔라딘) 승급 A등급 이상',
    met: promoMet,
    detail: promoMet ? '충족' : '승급 부족',
  });
  if (!promoMet) reasons.push('허저(팔라딘) A등급(3단계) 이상 승급 필요');

  const provCount = saveLike.conqueredProvinceIds?.length ?? 0;
  const diffCleared = saveLike.highestDifficultyCleared ?? 0;
  const progressMet = provCount >= req.minProvinces || diffCleared >= req.minDifficultyCleared;
  checks.push({
    id: 'campaign_progress',
    label: `${req.minProvinces}개 주 평정 또는 난이도 ${req.minDifficultyCleared}+ 클리어`,
    met: progressMet,
    detail: `${provCount}주 / 난이도 ${diffCleared}`,
  });
  if (!progressMet) reasons.push(`${req.minProvinces}개 주 평정 또는 난이도 ${req.minDifficultyCleared} 이상 돌파 필요`);

  for (const [bid, reqLv] of Object.entries(req.requiredBuildings) as [BuildingId, number][]) {
    const curLv = saveLike.buildings?.[bid] ?? 0;
    const bName = CASTLE_BUILDINGS[bid]?.name ?? bid;
    const met = curLv >= reqLv;
    checks.push({
      id: `bld_${bid}`,
      label: `치소 ${bName} Lv.${reqLv}+`,
      met,
      detail: `Lv.${curLv}`,
    });
    if (!met) reasons.push(`치소 ${bName} Lv.${reqLv} 이상 필요 (현재 Lv.${curLv})`);
  }

  const goldMet = saveLike.gold >= req.goldCost;
  checks.push({
    id: 'gold',
    label: `은화 ${req.goldCost.toLocaleString()}량`,
    met: goldMet,
    detail: `${saveLike.gold.toLocaleString()}`,
  });
  if (!goldMet) reasons.push(`은화 ${req.goldCost.toLocaleString()}량 필요`);

  const stoneMet = saveLike.refinementStones >= req.stonesCost;
  checks.push({
    id: 'stones',
    label: `수련 제련석 ${req.stonesCost}개`,
    met: stoneMet,
    detail: `${saveLike.refinementStones}`,
  });
  if (!stoneMet) reasons.push(`수련 제련석 ${req.stonesCost}개 필요`);

  const ironMet = saveLike.iron >= req.ironCost;
  checks.push({
    id: 'iron',
    label: `철광 ${req.ironCost}`,
    met: ironMet,
    detail: `${saveLike.iron}`,
  });
  if (!ironMet) reasons.push(`철광 ${req.ironCost} 필요`);

  const haveHeavenly = saveLike.citadelWorkshopMaterials?.heavenly_iron_ingot ?? 0;
  const needHeavenly = req.workshopMaterials.heavenly_iron_ingot ?? 0;
  const heavenlyMet = haveHeavenly >= needHeavenly;
  checks.push({
    id: 'ws_heavenly',
    label: `치소 현철괴 ${needHeavenly}개`,
    met: heavenlyMet,
    detail: `${haveHeavenly}`,
  });
  if (!heavenlyMet) reasons.push(`치소 현철괴 ${needHeavenly}개 필요`);

  return {
    canUnlock: reasons.length === 0,
    checks,
    reasons,
  };
}

export function getPaladinSanctuaryUpgradeCost(currentLevel: number): {
  gold: number;
  stones: number;
  iron: number;
} {
  const lv = Math.max(1, Math.min(PALADIN_SANCTUARY_MAX_LEVEL, Math.floor(currentLevel || 1)));
  return {
    gold: 3500 + (lv - 1) * 2800,
    stones: 25 + (lv - 1) * 18,
    iron: 120 + (lv - 1) * 80,
  };
}

export function getPaladinSanctuaryBonuses(
  sanctuary?: Partial<PaladinSanctuaryState> | null,
  heroId?: string
): {
  active: boolean;
  consecrationLevel: number;
  vowId: PaladinVowId;
  coreStr: number;
  coreLdr: number;
  atkPct: number;
  defPct: number;
  hpPct: number;
  critBonus: number;
  dmgReductionPct: number;
  counterDmgPct: number;
  defPiercePct: number;
  startSp: number;
} {
  const norm = normalizePaladinSanctuaryState(sanctuary);
  const SHINGI_SANCTUARY_HERO_IDS = new Set([
    'xuchu_paladin',
    'diaochan_shingi',
    'tianfeng_shingi',
    'jushou_shingi',
  ]);
  if (!norm.unlocked || !heroId || !SHINGI_SANCTUARY_HERO_IDS.has(heroId)) {
    return {
      active: false,
      consecrationLevel: norm.consecrationLevel,
      vowId: norm.activeVowId,
      coreStr: 0,
      coreLdr: 0,
      atkPct: 0,
      defPct: 0,
      hpPct: 0,
      critBonus: 0,
      dmgReductionPct: 0,
      counterDmgPct: 0,
      defPiercePct: 0,
      startSp: 0,
    };
  }
  const vow = getPaladinSanctuaryVowDef(norm.activeVowId);
  const lv = norm.consecrationLevel;
  const lvScale = 1 + (lv - 1) * 0.25;
  return {
    active: true,
    consecrationLevel: lv,
    vowId: vow.id,
    coreStr: 6 + lv * 3,
    coreLdr: 6 + lv * 3,
    atkPct: Math.round(vow.atkPct * lvScale),
    defPct: Math.round(vow.defPct * lvScale),
    hpPct: Math.round(vow.hpPct * lvScale),
    critBonus: Math.round(vow.critBonus * (1 + (lv - 1) * 0.15)),
    dmgReductionPct: Number((vow.dmgReductionPct * (1 + (lv - 1) * 0.12)).toFixed(1)),
    counterDmgPct: Math.round(vow.counterDmgPct * lvScale),
    defPiercePct: Math.round(vow.defPiercePct * lvScale),
    startSp: vow.startSp + (lv - 1) * 3,
  };
}












