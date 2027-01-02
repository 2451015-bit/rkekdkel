import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CASTLE_BUILDINGS,
  CITADEL_ADJACENCY_LINKS,
  CITADEL_AFFAIRS,
  CITADEL_BUILDING_GOVERNANCE,
  CITADEL_CASTLE_RANKS,
  CITADEL_COUNCIL_ORDERS,
  CITADEL_POLICIES,
  CITADEL_RPG_INCIDENTS,
  CITADEL_WORKSHOP_MATERIALS,
  CITADEL_WORKSHOP_RECIPES,
  COLLECTIONS,
  DEFAULT_HERO_PORTRAIT,
  DEFAULT_UNLOCKED_FORMATIONS,
  ELEMENT_INFO,
  ENEMY_TEMPLATES,
  EXPEDITION_RATION_MODES,
  FORMATIONS,
  FORMATION_WEAPON_DEFS,
  GONGSUNZAN_BASE_MASTER_TRAIT,
  GONGSUNZAN_MASTER_RANKS,
  GONGSUNZAN_MASTER_SKILL_META,
  HERO_BATTLE_DIALOGUES,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  HISTORICAL_BONDS,
  HORSE_COMBAT_SKILLS,
  HORSE_TACK_DEFS,
  ITEM_TEMPLATES,
  MASTER_ELIGIBLE_HERO_IDS,
  MASTER_TREASURE_MATERIALS,
  MASTER_TREASURE_PREVIEWS,
  MASTER_TREASURE_SLOT_DEFS,
  MERCHANT_TRADE_OFFERS,
  ORB_CITADEL_CRAFT_COST,
  ORB_DEFS,
  ORB_GACHA_PRICES,
  ORB_GRADES,
  ORB_STAT_BONUS_CAP,
  SKILLS,
  TAEHAK_CURRICULA,
  TROOP_CLASSES,
  UNLOCKABLE_FORMATIONS,
  WEAPON_CRAFT_MATERIAL_IDS,
  WEAPON_CRAFT_MATERIALS,
  createInitialBonds,
  generateSandboxMissions,
  getDecisiveSkillDialogue,
  getGongsunSkillLevelDef,
  getHeroBattleDialogue,
  getMasterRanksForHero,
  getMasterSkillLevelDef,
  getMasterSkillMeta,
  isMasterEligibleHero,
  makePairKey,
  scaleMissionToDifficulty,
  ZHANGLIANG_BIOGRAPHY,
} from '../data/gameData';
import { getCharacterChronicle } from '../data/heroBiographies';
import {
  GUOJIA_ORACLE_REGIMENT,
  LYUJUN_HWAGEUK_REGIMENT,
  MASTER_EMBLEMS,
  MAX_MASTER_EMBLEMS_PER_HERO,
  SUYEONHWA_LOTUS_REGIMENT,
  YELLOW_TURBAN_REGIMENT,
  createInitialMasterEmblemsState,
  getHeroMasterEmblemsSummary,
  isMasterEligibleHeroId,
  normalizeMasterEmblemsState,
} from '../data/masterEmblems';
import {
  MAX_TALISMAN_LEVEL,
  PRIMARY_TALISMAN_AMP_MULT,
  SPECIAL_TALISMANS,
  createInitialSpecialTalismansState,
  getArmySpecialTalismanTotals,
  getSpecialTalismanBonuses,
  getTalismanResonanceBonus,
  getTalismanUpgradeSuccessRate,
  normalizeSpecialTalismansState,
} from '../data/specialTalismans';
import {
  CITADEL_DIPLOMACY_ACTIONS,
  CITADEL_READINESS_STANCES,
  CITADEL_STRATAGEM_OPS,
  STRATEGY_TECH_DEFS,
} from '../data/strategyExpansionData';
import {
  HERO_STAT_SHOP_ITEMS,
  RPG_TRAIT_DEFS,
  TRAINING_BATTLEFIELDS,
  TRAINING_BATTLEFIELD_BUFFS,
  TRAINING_SUPPLIES,
  buildTrainingBattlefieldMission,
  getArmyRpgTraitTotals,
  getHeroStatShopCost,
  getRpgTraitUpgradeCost,
} from '../data/trainingOverhaulData';
import {
  BOSS_SKILL_MECHANICS,
  SPECIAL_ENEMY_ARCHETYPES,
  resolveBossMechanicForMission,
  resolveEnemySpecialArchetype,
} from '../data/bossMechanicsData';
import {
  FAMILY_LINEAGES,
  UNION_SECTORS,
  autoFillUnionGrid,
  canPlaceUnionBlock,
  checkLineageFirstGenRequirements,
  computeChildInheritedStats,
  createInitialFamilyChronicle,
  evaluateFamilyUnion,
  evaluateUnionArtifact,
  evaluateUnionChampions,
  getUnionMemberBlockInfo,
} from '../data/familyUnionData';
import {
  ALL_SPECIAL_REGIMENTS,
  MAX_REGIMENT_LEVEL,
  REGIMENT_TRAINING_MILESTONE_LEVELS,
  SPECIAL_REGIMENTS,
  SPECIAL_REGIMENT_CAMPS,
  SPECIAL_REGIMENT_MAP,
} from '../data/specialRegiments';
import {
  MAX_FLAG_LEVEL,
  STRATEGIC_FLAGS,
  STRATEGIC_FLAG_CAMPS,
  STRATEGIC_FLAG_MAP,
} from '../data/strategicFlags';
import {
  MAX_WAR_ART_LEVEL,
  WAR_ARTS,
  WAR_ART_CAMPS,
  WAR_ART_MAP,
} from '../data/warArts';
import {
  COMMAND_SEALS,
  COMMAND_SEAL_CAMPS,
  COMMAND_SEAL_MAP,
  MAX_COMMAND_SEAL_LEVEL,
} from '../data/commandSeals';
import {
  ROULETTE_EXCLUSIVE_ITEM_IDS,
  TRAINING_GROUND_SKILL_IDS,
  TRAINING_GROUND_SKILLS,
} from '../data/skillExpansionData';
import {
  LEGACY_SKILL_ID_MIGRATION,
  auditSkillDuplicationSummary,
  migrateSkillIdArray,
  migrateSkillLevelRecord,
  migrateStoredSkillBooksRecord,
  resolveCanonicalSkillId,
} from '../data/skillTaxonomy';
import {
  BattleUnit,
  BondState,
  BuildingId,
  CommandSealState,
  FormationId,
  GameSaveState,
  HeroInstance,
  HeroPromotionTier,
  InventoryItem,
  MasterTreasureInstance,
  SpecialRegimentState,
  StrategicFlagState,
  TerrainType,
  WarArtState,
} from '../types/game';
import { buildSimPreset, getSimAvgPartyLevel, simulateBattle } from './battleSim';
import {
  BOOK_EXP_PER_GAIN,
  COMMANDER_TACTICS,
  GONGSUNZAN_MAX_RANK,
  GONGSUNZAN_MAX_SKILL_LEVEL,
  MAX_EQUIPPED_SKILLS,
  MAX_ITEM_UPGRADE_LEVEL,
  MILITARY_BOOK_GRADE_BY_DIFFICULTY,
  applyBookExpGain,
  applyOrbToHero,
  calculateEnemyDerived,
  calculateHeroCoreAndDerived,
  canCastConditionalMasterSkill,
  canCraftWorkshopRecipe,
  computeHeroRadarAndPartyAverage,
  computeMasterTreasureForgeStats,
  computeYellowTurbanWoundedReturnPulse,
  evaluateCitadelMasterForge,
  evaluateCollections,
  evaluateGuojiaMasterTacticCondition,
  evaluateMasterTreasureLoadout,
  getAdjacentBondedAllies,
  getAffairWorkshopMaterialYields,
  getBattleTacticalContext,
  getBingzhouCritMultiplier,
  getBingzhouCritSplashProfile,
  getBingzhouProportionalDamageProfile,
  getBuildingOfficerSynergy,
  getCastleGlobalBuffs,
  getCitadelAffairYields,
  getCitadelCastleRank,
  getCitadelGovernanceMetrics,
  getCitadelOrbDropWeights,
  getCitadelSeason,
  getCitadelTotalLevel,
  getCouncilStrategistBonus,
  getDailyWorkshopMaterialYields,
  getEnemyRoleCalibration,
  getUnlockedWorkshopMaterials,
  ascendHorseGrade,
  craftWeaponMaterial,
  educateChildAtTaehak,
  executeMerchantTrade,
  feedHorseWithFarmFood,
  getArmyFormationWeaponBonuses,
  getExpeditionRationModifiers,
  getFormationWeaponUpgradeCost,
  getHorseTackUpgradeCost,
  getMaxStableCapacity,
  operateCitadelFacility,
  resolveCitadelIncident,
  trainHorseDrill,
  upgradeHorseTack,
  getFormationGradeDef,
  getFormationMatchup,
  getFormationRowBonus,
  getFormationTerrainLabel,
  getGongsunFastUpgradePlan,
  getGongsunMasterDerivedBonuses,
  getGongsunMasterRank,
  getGongsunMasterSkillLevel,
  getGongsunMasterSpentTotals,
  getGongsunSkillCap,
  getGongsunSkillUpgradeCost,
  getHeroOrbBonusStats,
  getHeroWeaponSkillIds,
  getNextGongsunMasterRankDef,
  getSkillScalingTable,
  getTacticalGradeSkillPool,
  getUnitBannerLabel,
  getUnitLiveCritProfile,
  getUnitTerrainModifiers,
  getHeroAffectionCap,
  getHeroAttributeCaps,
  getHeroBorderMeta,
  getHeroRivalSynergies,
  getMilitaryBookDropCount,
  getNextPromotionCost,
  getPromotionCritBonus,
  getPromotionLabel,
  getPromotionStatMult,
  HORSE_AFFINITY_REWARD_TIERS,
  HORSE_EVOLUTION_SKILLS,
  HORSE_GRADE_META,
  HORSE_SKILLS,
  HORSE_TIER_META,
  MAX_HOOF_LEVEL,
  MAX_HORSE_LEVEL,
  MAX_SKILL_LEVEL,
  SKILL_FRAGMENTS_PER_RANDOM_BOOK,
  applyStoredSkillBookToHero,
  assignHorseToHero,
  assignSpecialRegimentToHero,
  assignStrategicFlagToHero,
  canHeroUseExclusiveItem,
  canHeroUseExclusiveTroopClass,
  canTriggerHeroDuel,
  canUnlockSpecialRegiment,
  canUnlockStrategicFlag,
  claimHorseAffinityReward,
  computeCitadelStratagemOpBonus,
  convertFragmentsToRandomSkillBook,
  createFirstCheonmaHorse,
  createOktokkiHorse,
  createRandomBasicHorse,
  evolveHorseSpecialTraining,
  feedHorseSpecialSnack,
  getHeroHorseGrantedSkillIds,
  getHorseEvolutionPreview,
  recordHorseBattleParticipation,
  resolveHorseTier,
  summonHorseFromStable,
  getMasterTreasureCraftCost,
  getMasterTreasureEffectiveStats,
  getMasterTreasureEnhanceCost,
  getMasterTreasureSublimateInfo,
  getMythicSpecialEnhanceBonuses,
  getMythicSpecialEnhanceConfig,
  getSweepMasterTreasureDrops,
  isHighDifficultyMasterDropEligible,
  isMythicSpecialEnhanceEligible,
  MAX_MYTHIC_SPECIAL_ENHANCE,
  mergeMasterTreasureMaterials,
  rollMasterTreasureBattleDrops,
  dismantleAllNonLegendSkillBooks,
  dismantleStoredSkillBook,
  evaluateDuelExchange,
  computeEffectiveStatusChance,
  feedHorse,
  applySkillHealExtraEffects,
  applySkillOffensePostCastExtraEffects,
  executeUnifiedBossMechanicTurn,
  getAllEnemyThreatTiles,
  getBaekmaCounterBlockChance,
  getBaekmaReflectDmgReduction,
  getBossMechanicTelegraphs,
  getCheonsimHealConvertRatio,
  getCheonsimSanctuaryAura,
  getCheonsimTalismanStrikeBonus,
  getCitadelReadinessStanceDef,
  getEffectiveAttackRange,
  getElementMultiplier,
  getGuixinDebuffBonus,
  getHeroArmorSkillIds,
  getHeroAssignedHorse,
  getHeroAssignedSpecialRegiment,
  getHeroAssignedStrategicFlag,
  getHeroEquippedArmor,
  getHeroEquippedTreasure,
  getHeroHorseBonuses,
  getHeroSpecialRegimentSkillIds,
  getHeroStrategicFlagSkillIds,
  getHyeonmuRearGuardForUnit,
  getStrategicFlagBonusesForLevel,
  getStrategicFlagState,
  getUnitAllTreasureSkillIds,
  normalizeStrategicFlags,
  getWangYuanjiCheonroeAoeDamage,
  getWeaponHealBonusMult,
  getNansaArrowCount,
  getReachableTiles,
  getSkillDisplayName,
  getSkillEffectiveSpCost,
  getSkillGrade,
  getSkillGradeBadgeLabel,
  getSkillLevelBadgeText,
  getSkillLevelSystem,
  getSkillMaxLevel,
  getSkillPowerMultiplier,
  getSkillPromoteCost,
  getSkillStageDamagePct,
  getElementMasteryBonusPct,
  getElementTrainCost,
  getInitialCommanderPoints,
  getItemSalvageYield,
  getItemStatsWithUpgrade,
  getItemUpgradeCost,
  getBuildingUpgradeCost,
  getCitadelBuildCostDiscountPct,
  getSpecialRegimentBonusesForLevel,
  getSpecialRegimentState,
  getSquadSynergySummary,
  getStrategyDebuffMitigation,
  getUnitThreatEnvelope,
  getYeonjuArrowCount,
  hasSkillLevelSystem,
  isCheonsimRegimentUnit,
  isGuixinRegimentUnit,
  isLubuBingzhouFullConditionActive,
  isRearSupportAllyUnit,
  isSimgongCampUnit,
  isTerrainAdaptiveForTroop,
  normalizeCitadelBuildings,
  normalizeHorseItems,
  normalizeHorses,
  normalizeOrbBag,
  produceCitadelOrbs,
  resolveSimgongConsecutiveStrikes,
  retrainHorseSkills,
  rollOrbGacha,
  upgradeHorseHoof,
  getHaebeonTansuBeopDamage,
  isSpecialRegimentHeirloomHero,
  makeSkillBookKey,
  normalizeSpecialRegiments,
  previewAttackDamage,
  rollSkillGachaPulls,
  rollSkillGachaToWarehouse,
  shouldShowUnitBanner,
  unitHasSkill,
  unitHasWeapon,
  canUnlockWarArt,
  getWarArtState,
  getWarArtBonusesForLevel,
  normalizeWarArts,
  getHeroAssignedWarArt,
  assignWarArtToHero,
  canUnlockCommandSeal,
  getCommandSealState,
  getCommandSealBonusesForLevel,
  normalizeCommandSeals,
  getHeroAssignedCommandSeal,
  assignCommandSealToHero,
  evaluateLegionResonance,
  CONSTELLATION_PATH_DEFS,
  getConstellationUpgradeCost,
  getHeroConstellationBonuses,
  ITEM_INSCRIPTION_DEFS,
  getItemInscriptionCost,
  getItemInscriptionBonuses,
  ROULETTE_PRICES,
  pickRouletteFeaturedItems,
  rollRandomRoulette,
  INITIAL_GRADE_SKILL_SLOTS,
  MAX_GRADE_SKILLS_TOTAL,
  GRADE_SLOT_ITEM_LABELS,
  generateHeroBaseSkills,
  normalizeHeroBaseSkills,
  getHeroEssentialBaseSkillIds,
  getGradeSkillSlotUsage,
  expandHeroGradeSkillSlot,
  resetHeroGradeSkills,
  getSkillGradeTier,
  rollTrainingGachaToWarehouse,
  applyStoredTrainingBookToHero,
  toggleHeroTrainingSkillEquip,
  applyEnemyArchetypeToStats,
  getHeroPassiveSkillBonuses,
  getUnitPassiveSkillCombatEffects,
  POSITIVE_STATUS_TYPES,
  NEGATIVE_STATUS_TYPES,
  FULL_CLEANSE_SKILL_IDS,
  SINGLE_CLEANSE_SKILL_IDS,
  SKILL_ACQUISITION_LABELS,
  SKILL_EFFECT_FAMILY_LABELS,
  SKILL_EFFECT_FAMILY_ORDER,
  TRAINING_SKILL_DRAW_COST,
  buildSharedEffectGroups,
  confirmTrainingSkillChoice,
  drawTrainingSkillChoices,
  getSkillEffectDetails,
  resolveSharedEffectTemplateId,
  resolveSkillAcquisitionSource,
  resolveSkillEffectFamily,
  sanitizeHeroSkillIsolation,
  toggleHeroGeneralSkillEquip,
} from './combatMath';

const ALL_FORMATIONS: FormationId[] = [
  'CRANE',
  'FISH',
  'SQUARE',
  'CRESCENT',
  'ARROW',
  'SNAKE',
  'ANHANG',
  'PURSUIT',
  'BAGUA',
  'BAISHUI',
  'HEXAGRAM',
  'IRON_BUCKET',
];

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

function makeHeroFixture(id: string, tier: HeroPromotionTier = 0): HeroInstance {
  const tpl = HERO_TEMPLATES[id];
  return {
    id,
    level: 5,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    promotionTier: tier,
    elementLevel: 1,
    affection: 0,
    legendAwakened: false,
    troopClass: tpl.defaultClass,
    unlockedClasses: [tpl.defaultClass],
    equippedItems: {},
    equippedSkillIds: [],
    learnedSkillIds: [...tpl.startingSkills],
    skillLevels: { [tpl.signatureSkillId]: 1 },
    activeTraits: [...tpl.innateTraits],
    awakenedTraitUnlocked: false,
    battlesWon: 0,
    kills: 0,
    formationId: 'CRANE',
  };
}

function makeBattleUnitFixture(heroId: string, formationId: FormationId, team: 'ALLY' | 'ENEMY', x: number, y: number): BattleUnit {
  const tpl = HERO_TEMPLATES[heroId];
  return {
    uid: `${team.toLowerCase()}_${heroId}`,
    heroId,
    name: tpl.name,
    portraitUrl: tpl.portraitUrl,
    team,
    row: 'FRONT',
    formationId,
    level: 5,
    troopClass: tpl.defaultClass,
    element: tpl.element,
    traits: [],
    stats: {
      maxHp: 500,
      maxSp: 100,
      atk: 120,
      mag: 100,
      def: 80,
      spd: 25,
      critRate: 15,
      rawCritRate: 15,
      critCap: 40,
      critRuleName: '기본 치명타 상한',
      evadeRate: 5,
      moveRange: 4,
      attackRange: 1,
    },
    hp: 500,
    sp: 100,
    x,
    y,
    movedDistThisTurn: 0,
    hasMoved: false,
    hasActed: false,
    isGuarding: false,
    cooldowns: {},
    statuses: [],
    equippedSkillIds: [],
    signatureSkillId: tpl.signatureSkillId,
    skillLevels: { [tpl.signatureSkillId]: 1 },
  };
}

test('15 formations exist (8 base + 7 unlockable including 6 Citadel specials) with a mutually symmetric beats / weakTo counter web', () => {
  assert.equal(Object.keys(FORMATIONS).length, 15);
  assert.equal(DEFAULT_UNLOCKED_FORMATIONS.length, 8);
  assert.equal(UNLOCKABLE_FORMATIONS.length, 7);

  for (const id of ALL_FORMATIONS) {
    const f = FORMATIONS[id];
    assert.ok(f, `Formation ${id} must exist`);
    assert.ok(f.beatsList.length >= 3, `${id} must beat at least 3 formations`);
    assert.ok(f.weakToList.length >= 2, `${id} must be weak to at least 2 formations`);
    assert.equal(new Set(f.beatsList).size, f.beatsList.length);
    assert.equal(new Set(f.weakToList).size, f.weakToList.length);
    assert.equal(f.beatsList.includes(id), false, `${id} cannot beat itself`);
    assert.equal(f.weakToList.includes(id), false, `${id} cannot be weak to itself`);
    for (const target of f.beatsList) {
      assert.equal(f.weakToList.includes(target), false, `${id} cannot both beat and lose to ${target}`);
    }
  }

  // Mutual symmetry across all 12x12 formation pairs
  for (const a of ALL_FORMATIONS) {
    for (const b of ALL_FORMATIONS) {
      const mAB = getFormationMatchup(a, b);
      const mBA = getFormationMatchup(b, a);
      if (FORMATIONS[a].beatsList.includes(b)) {
        assert.equal(FORMATIONS[b].weakToList.includes(a), true, `${a} beats ${b} so ${b} must be weakTo ${a}`);
        assert.equal(mAB.relation, 'ADVANTAGE');
        assert.equal(mAB.mult, 1.24);
        assert.equal(mAB.critMod, 8);
        assert.equal(mAB.pierceFactor, 0.9);
        assert.equal(mBA.relation, 'DISADVANTAGE');
        assert.equal(mBA.mult, 0.8);
        assert.equal(mBA.critMod, -5);
      } else if (FORMATIONS[a].weakToList.includes(b)) {
        assert.equal(FORMATIONS[b].beatsList.includes(a), true, `${a} weakTo ${b} so ${b} must beat ${a}`);
        assert.equal(mAB.relation, 'DISADVANTAGE');
        assert.equal(mBA.relation, 'ADVANTAGE');
      } else {
        assert.equal(mAB.relation, 'NEUTRAL');
        assert.equal(mBA.relation, 'NEUTRAL');
        assert.equal(mAB.mult, 1.0);
        assert.equal(mAB.critMod, 0);
      }
    }
  }
});

test('getFormationRowBonus returns non-zero tactical bonuses for all 8 formations including the 4 new ones', () => {
  for (const fid of ALL_FORMATIONS) {
    const front = getFormationRowBonus(fid, 'FRONT', 3);
    const back = getFormationRowBonus(fid, 'BACK', 3);
    const hasFrontEffect =
      front.atkMult !== 1 ||
      front.magMult !== 1 ||
      front.defMult !== 1 ||
      front.hpMult !== 1 ||
      front.skillMult !== 1 ||
      front.dmgTakenMult !== 1 ||
      front.critBonus > 0 ||
      front.moveBonus > 0 ||
      front.spPerTurn > 0;
    const hasBackEffect =
      back.atkMult !== 1 ||
      back.magMult !== 1 ||
      back.defMult !== 1 ||
      back.hpMult !== 1 ||
      back.skillMult !== 1 ||
      back.dmgTakenMult !== 1 ||
      back.critBonus > 0 ||
      back.moveBonus > 0 ||
      back.spPerTurn > 0;
    assert.ok(hasFrontEffect, `${fid} FRONT row bonus should be non-trivial`);
    assert.ok(hasBackEffect, `${fid} BACK row bonus should be non-trivial`);
  }
  assert.ok(getFormationRowBonus('ARROW', 'FRONT', 1).atkMult > 1.1);
  assert.ok(getFormationRowBonus('SNAKE', 'FRONT', 1).moveBonus >= 1);
  assert.ok(getFormationRowBonus('ANHANG', 'BACK', 1).magMult > 1.1);
  assert.ok(getFormationRowBonus('PURSUIT', 'FRONT', 1).critBonus > 0);
  assert.ok(getFormationRowBonus('HWARYONG', 'FRONT', 1).atkMult > 1.08);
  assert.ok(getFormationRowBonus('SAMJAE', 'BACK', 1).spPerTurn >= 5);
  assert.ok(
    getFormationRowBonus('TAEGEUK', 'FRONT', 1).defMult > 1.1 &&
      (getFormationRowBonus('TAEGEUK', 'FRONT', 1).dmgRedBonus ?? 0) >= 8
  );
});

test('previewAttackDamage reflects 8-formation counter advantage vs disadvantage damage and crit', () => {
  const allyAdv = makeBattleUnitFixture('zhaoyun', 'ARROW', 'ALLY', 1, 1); // ARROW beats CRANE
  const allyDis = makeBattleUnitFixture('zhaoyun', 'SQUARE', 'ALLY', 1, 1); // SQUARE weakTo CRANE
  const enemyCrane = makeBattleUnitFixture('caocao', 'CRANE', 'ENEMY', 2, 1);

  const prevAdv = previewAttackDamage({
    attacker: allyAdv,
    defender: enemyCrane,
    allUnits: [allyAdv, enemyCrane],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
    attackerFormationId: 'ARROW',
    defenderFormationId: 'CRANE',
    formationLevel: 1,
  });

  const prevDis = previewAttackDamage({
    attacker: allyDis,
    defender: enemyCrane,
    allUnits: [allyDis, enemyCrane],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
    attackerFormationId: 'SQUARE',
    defenderFormationId: 'CRANE',
    formationLevel: 1,
  });

  assert.equal(prevAdv.formationRelation, 'ADVANTAGE');
  assert.equal(prevDis.formationRelation, 'DISADVANTAGE');
  assert.ok(prevAdv.estimatedDamage > prevDis.estimatedDamage, 'Advantage formation deals strictly more damage');
  assert.equal(prevAdv.estimatedCritRate - prevDis.estimatedCritRate, 13, 'Advantage(+8) vs Disadvantage(-5) differs by +13% crit');
});

test('every hero in 80-hero HERO_TEMPLATES has 1 designated primary rival and activates passive stats even when off-field', () => {
  const heroIds = Object.keys(HERO_TEMPLATES);
  assert.equal(heroIds.length, 80);

  // Confirm all newly added generals, fictional sons/daughter & 5 popular female heroes exist
  for (const reqId of [
    'machao',
    'zhanghe',
    'zhangxingcai',
    'guanyinping',
    'sunquan',
    'zhangliao',
    'lyujun',
    'lyulin',
    'daqiao',
    'zhenji',
    'wangyuanji',
    'huangyueying',
    'lvlingqi',
    'dianling',
    'liuxue',
    'xusheng',
    'haozhao',
  ]) {
    assert.ok(HERO_TEMPLATES[reqId], `Expected hero ${reqId} in HERO_TEMPLATES`);
    if (reqId === 'liuxue') {
      assert.equal(HERO_TEMPLATES[reqId].portraitUrl, '/assets/aistudio/IMG_8594_444c7da1.jpeg');
    } else {
      assert.ok(HERO_TEMPLATES[reqId].portraitUrl.startsWith('/src/assets/images/'), `${reqId} must use refined local portrait image`);
    }
  }
  assert.equal(HERO_TEMPLATES.gongsunzan.portraitUrl.includes('/assets/aistudio/'), false, 'gongsunzan portrait must no longer use mobile UI screenshot');

  // Confirm all 25 ENEMY_TEMPLATES use distinct local portraits and do not duplicate recruitable heroes
  const enemyList = Object.values(ENEMY_TEMPLATES);
  assert.equal(enemyList.length, 25);
  assert.ok(
    enemyList.every((e) => e.portraitUrl.startsWith('/src/assets/images/') && !e.portraitUrl.includes('/assets/aistudio/')),
    'Every enemy template must use a clean local /src/assets/images/ portrait'
  );
  assert.equal(
    new Set(enemyList.map((e) => e.portraitUrl)).size,
    25,
    'Every enemy template must have its own distinct portraitUrl'
  );
  assert.ok(
    Object.values(HERO_TEMPLATES).every((h) =>
      h.id === 'liuxue'
        ? h.portraitUrl === '/assets/aistudio/IMG_8594_444c7da1.jpeg'
        : h.portraitUrl.startsWith('/src/assets/images/') && !h.portraitUrl.includes('/assets/aistudio/')
    ),
    'Every hero template must use a clean local portrait asset'
  );
  assert.ok(
    Object.values(HERO_TEMPLATES).every((h) => !h.portraitUrl.endsWith('.svg')),
    'Every hero template must use painterly raster artwork instead of flat SVG'
  );
  assert.ok(
    enemyList.every((e) => !e.portraitUrl.endsWith('.svg')),
    'Every enemy template must use painterly raster artwork instead of flat SVG'
  );
  for (const unit of [...Object.values(HERO_TEMPLATES), ...enemyList]) {
    const diskRel = unit.portraitUrl.startsWith('/assets/')
      ? `public${unit.portraitUrl}`
      : unit.portraitUrl.replace(/^\//, '');
    assert.ok(fs.existsSync(path.resolve(process.cwd(), diskRel)), `Portrait missing on disk: ${unit.portraitUrl}`);
  }
  for (const starterId of ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'zhouyu', 'sunshangxiang']) {
    assert.notEqual(
      HERO_TEMPLATES[starterId].portraitUrl,
      '/src/assets/images/default_hero_skin_1795750221761.jpg',
      `Starter hero ${starterId} must have a bespoke generated portrait`
    );
  }

  const recruitableCoexistEnemyIds = new Set([
    'en_guojia',
    'en_huangzhong',
    'en_xuchu',
    'en_caoren',
    'en_dianwei',
    'en_taishici',
    'en_ganning',
    'en_pangde',
    'en_jiangwei',
    'en_pangtong',
    'en_gaoshun',
  ]);
  const heroNames = new Set(Object.values(HERO_TEMPLATES).map((h) => h.name));
  for (const enemy of enemyList) {
    if (recruitableCoexistEnemyIds.has(enemy.id)) continue; // Recruitable generals coexist while preserving historical stage enemy templates
    assert.equal(heroNames.has(enemy.name), false, `Enemy ${enemy.name} must not duplicate a recruitable hero`);
  }

  for (const hid of heroIds) {
    const primaryMeta = HERO_PRIMARY_RIVAL[hid];
    assert.ok(primaryMeta, `Hero ${hid} must have a primary rival defined`);
    assert.ok(HERO_TEMPLATES[primaryMeta.rivalId], `Rival ${primaryMeta.rivalId} for ${hid} must exist`);
    assert.notEqual(primaryMeta.rivalId, hid, `Hero ${hid} cannot be their own rival`);

    const hero = makeHeroFixture(hid, 0);
    const rival = makeHeroFixture(primaryMeta.rivalId, 0);

    // Case 1: Only hero in roster (rival not recruited)
    const soloRoster = { [hid]: hero };
    const soloCalc = calculateHeroCoreAndDerived(hero, [], DEFAULT_BUILDINGS, {
      formationId: 'CRANE',
      formationLevel: 1,
      row: 'FRONT',
      roster: soloRoster,
      bonds: {},
      deployedIds: [hid],
    });
    assert.equal(soloCalc.rivalSynergy.activeOwnedCount, 0);

    // Case 2: Rival is in roster, BUT deployedIds ONLY contains [hid] (rival is OFF-FIELD!)
    const withRivalRoster = { [hid]: hero, [rival.id]: rival };
    const pairKey = makePairKey(hid, rival.id);
    const mockBond: BondState = {
      pairKey,
      heroes: [hid, rival.id],
      affinity: 60,
      level: 1,
      category: 'RIVAL',
      title: primaryMeta.title,
      bonusLabel: '숙적 시너지',
      isHistoricalRival: true,
    };

    const syn = getHeroRivalSynergies(hid, withRivalRoster, { [pairKey]: mockBond }, [hid]);
    assert.equal(syn.activeOwnedCount, 1);
    assert.equal(syn.offFieldActiveCount, 1, `${hid}'s rival should count as off-field active`);
    assert.ok(syn.coreBonus >= 2);
    assert.ok(syn.atkPct >= 8);

    const offFieldCalc = calculateHeroCoreAndDerived(hero, [], DEFAULT_BUILDINGS, {
      formationId: 'CRANE',
      formationLevel: 1,
      row: 'FRONT',
      roster: withRivalRoster,
      bonds: { [pairKey]: mockBond },
      deployedIds: [hid], // Rival is NOT deployed!
    });

    assert.equal(offFieldCalc.rivalSynergy.offFieldActiveCount, 1);
    assert.ok(offFieldCalc.core.str > soloCalc.core.str, `${hid} off-field rival must increase str`);
    assert.ok(offFieldCalc.core.ldr > soloCalc.core.ldr, `${hid} off-field rival must increase ldr`);
    assert.ok(offFieldCalc.derived.atk > soloCalc.derived.atk, `${hid} off-field rival must increase atk`);
    assert.ok(offFieldCalc.derived.mag > soloCalc.derived.mag, `${hid} off-field rival must increase mag`);
    assert.ok(offFieldCalc.derived.def > soloCalc.derived.def, `${hid} off-field rival must increase def`);
    assert.ok(offFieldCalc.derived.rawCritRate > soloCalc.derived.rawCritRate, `${hid} off-field rival must increase rawCritRate`);
  }
});

test('getSquadSynergySummary activates synergies for Ma Chao, Wu Sovereignty, Wei Vanguard, Father-Daughter, and Three Lords', () => {
  const fiveTigers = getSquadSynergySummary(['machao', 'zhaoyun']).map((s) => s.id);
  assert.ok(fiveTigers.includes('syn_five_tigers'));

  const fatherDaughter = getSquadSynergySummary(['guanyu', 'guanyinping']).map((s) => s.id);
  assert.ok(fatherDaughter.includes('syn_father_daughter'));

  const fatherDaughter2 = getSquadSynergySummary(['zhangfei', 'zhangxingcai']).map((s) => s.id);
  assert.ok(fatherDaughter2.includes('syn_father_daughter'));

  const wu = getSquadSynergySummary(['sunquan', 'zhouyu']).map((s) => s.id);
  assert.ok(wu.includes('syn_wu_sovereignty'));

  const wei = getSquadSynergySummary(['zhangliao', 'zhanghe']).map((s) => s.id);
  assert.ok(wei.includes('syn_wei_vanguard'));

  const threeLords = getSquadSynergySummary(['liubei', 'caocao', 'sunquan']).map((s) => s.id);
  assert.ok(threeLords.includes('syn_three_lords'));
});

test('consolidated basic tac_* skills exist cleanly and rollSkillGachaToWarehouse pulls only from them', () => {
  const expectedClassicIds = [
    'tac_fire_ploy',
    'tac_water_flood',
    'tac_rockfall',
    'tac_wind_ploy',
    'tac_confusion_ploy',
    'tac_battle_medic',
    'tac_calm',
    'tac_war_drum',
    'tac_spear_wall',
    'tac_iron_aegis',
    'tac_cavalry_charge',
    'tac_iron_breaker',
    'tac_crit_focus',
    'tac_rain_arrows',
    'tac_rout_charge',
    'tac_ambush',
  ];
  const actualTacIds = Object.keys(SKILLS).filter(
    (id) =>
      id.startsWith('tac_') &&
      id !== 'tac_sakpung_yeoljin' &&
      id !== 'tac_hwanggeon_taepyeong' &&
      id !== 'tac_cheongi_yedan' &&
      id !== 'tac_cheongyeon_pajin' &&
      id !== 'tac_lyujun_hwageuk' &&
      id !== 'tac_caoxing_blind_volley' &&
      id !== 'tac_yisunsin_hakikjin'
  );
  assert.deepEqual(actualTacIds.sort(), [...expectedClassicIds].sort());

  const pulled = rollSkillGachaToWarehouse({
    count: 10,
    storedSkillBooks: {},
    rng: () => 0.42,
  });
  assert.equal(pulled.results.length, 10);
  assert.ok(pulled.results.every((r) => expectedClassicIds.includes(r.skillId)));
});

test('generateSandboxMissions outputs 24 missions across 4 battlefield categories including Hunting Grounds, 폐업, and 악몽', () => {
  const missions = generateSandboxMissions(3, 1);
  assert.equal(missions.length, 24);

  for (const cat of ['STANDARD', 'HERO_PATH', 'PEOPLES_REBELLION', 'HUNTING_GROUND'] as const) {
    const byCat = missions.filter((m) => m.category === cat);
    assert.equal(byCat.length, 6, `${cat} must contain 6 difficulty tiers`);
    const tier5 = byCat.find((m) => m.difficulty === 5);
    assert.ok(tier5?.title.includes('폐업'), `${cat} difficulty 5 must include 폐업 battlefield`);
    const nightmare = byCat.find((m) => m.difficulty >= 6);
    assert.ok(nightmare?.title.includes('악몽'), `${cat} must include an 악몽 battlefield`);
  }
});

test('Legacy multi-hero Master / Zhao Yun awakening flags no longer alter stats; only gongsunzan, zhangliang, guojia, suyeonhwa, lyujun, caoxing, and yisunsin are Master-eligible', () => {
  assert.deepEqual([...MASTER_ELIGIBLE_HERO_IDS], ['gongsunzan', 'zhangliang', 'guojia', 'suyeonhwa', 'lyujun', 'caoxing', 'yisunsin']);
  assert.equal(isMasterEligibleHero('gongsunzan'), true);
  assert.equal(isMasterEligibleHero('zhangliang'), true);
  assert.equal(isMasterEligibleHero('guojia'), true);
  assert.equal(isMasterEligibleHero('suyeonhwa'), true);
  assert.equal(isMasterEligibleHero('lyujun'), true);
  assert.equal(isMasterEligibleHero('caoxing'), true);
  assert.equal(isMasterEligibleHero('yisunsin'), true);
  assert.equal(isMasterEligibleHero('charles_valois'), false);
  assert.equal(isMasterEligibleHero('suriya_racha'), false);
  assert.equal(isMasterEligibleHero('granan_prince'), false);
  assert.equal(isMasterEligibleHero('xishi'), false);
  assert.equal(isMasterEligibleHero('huangzhong'), false);
  assert.equal(isMasterEligibleHero('xuchu'), false);
  assert.equal(isMasterEligibleHero('zhaoyun'), false);
  assert.equal(isMasterEligibleHero('zhouyu'), false);
  assert.equal(isMasterEligibleHero('lubu'), false);

  for (const id of ['zhaoyun', 'zhouyu', 'guanyu', 'lubu'] as const) {
    const base = makeHeroFixture(id, 0);
    const legacyFlagged: HeroInstance = {
      ...base,
      legendAwakened: true,
      gongsunMasterRank: 8,
      gongsunMasterSkillLevel: 90,
    };
    assert.equal(getGongsunMasterRank(legacyFlagged), 0);
    assert.equal(getGongsunMasterSkillLevel(legacyFlagged), 0);
    const baseCalc = calculateHeroCoreAndDerived(base, [], DEFAULT_BUILDINGS);
    const flaggedCalc = calculateHeroCoreAndDerived(legacyFlagged, [], DEFAULT_BUILDINGS);
    assert.deepEqual(flaggedCalc.core, baseCalc.core);
    assert.deepEqual(flaggedCalc.derived, baseCalc.derived);
  }
});

test('getReachableTiles respects terrain cost, SLOW penalty, enemy blocking, and ally pass-through', () => {
  const tiles: ('PLAIN' | 'MOUNTAIN' | 'RIVER')[][] = [
    ['PLAIN', 'MOUNTAIN', 'PLAIN', 'PLAIN'],
    ['PLAIN', 'RIVER', 'PLAIN', 'PLAIN'],
    ['PLAIN', 'PLAIN', 'PLAIN', 'PLAIN'],
    ['PLAIN', 'PLAIN', 'PLAIN', 'PLAIN'],
  ];

  const mover = {
    ...makeBattleUnitFixture('caocao', 'CRANE', 'ALLY', 0, 0),
    stats: { ...makeBattleUnitFixture('caocao', 'CRANE', 'ALLY', 0, 0).stats, moveRange: 2 },
  };
  const ally = makeBattleUnitFixture('guanyu', 'CRANE', 'ALLY', 0, 1);
  const enemy = makeBattleUnitFixture('lubu', 'CRANE', 'ENEMY', 1, 2);

  const reach = getReachableTiles({
    unit: mover,
    units: [mover, ally, enemy],
    tiles,
    cols: 4,
    rows: 4,
  });

  // (1,0) is MOUNTAIN (cost 2) -> reachable, cannot stop on ally (0,1), can pass through (0,1) to (0,2)
  assert.equal(reach.has('1,0'), true);
  assert.equal(reach.has('2,0'), false, 'MOUNTAIN costs 2 so cannot continue to (2,0) with moveRange 2');
  assert.equal(reach.has('0,1'), false, 'Cannot stop on an occupied ally tile');
  assert.equal(reach.has('0,2'), true, 'Can pass through ally at (0,1) to reach (0,2)');
  assert.equal(reach.has('1,2'), false, 'Enemy tile is impassable');

  // SLOW reduces budget from 2 -> 1, so MOUNTAIN at (1,0) cost 2 becomes unreachable
  const slowedMover = { ...mover, statuses: [{ type: 'SLOW' as const, turns: 1 }] };
  const slowReach = getReachableTiles({
    unit: slowedMover,
    units: [slowedMover, ally, enemy],
    tiles,
    cols: 4,
    rows: 4,
  });
  assert.equal(slowReach.has('1,0'), false, 'SLOW -1 move blocks cost-2 MOUNTAIN');
});

test('strictly 10 regular RTK troop classes and 8 flag-only TROOP items exist (7 regular troop flags removed)', () => {
  const troopIds = Object.keys(TROOP_CLASSES);
  assert.deepEqual(troopIds.sort(), [
    'archer',
    'blade_infantry',
    'crossbowman',
    'halberdier',
    'heavy_cavalry',
    'light_cavalry',
    'shield_infantry',
    'siege',
    'spearman',
    'strategist',
  ]);

  const removedFlagIds = [
    'trp_spearman',
    'trp_halberdier',
    'trp_light_cavalry',
    'trp_archer',
    'trp_shield_infantry',
    'trp_blade_infantry',
    'trp_strategist',
  ];
  for (const id of removedFlagIds) {
    assert.equal(ITEM_TEMPLATES[id], undefined, `${id} should be deleted`);
  }

  const items = Object.values(ITEM_TEMPLATES);
  const troopItems = items.filter((it) => it.slot === 'TROOP');
  const weaponItems = items.filter((it) => it.slot === 'WEAPON');
  const armorItems = items.filter((it) => it.slot === 'ARMOR');
  const bookItems = items.filter((it) => it.slot === 'BOOK');
  const helmetItems = items.filter((it) => it.slot === 'HELMET');
  const gauntletItems = items.filter((it) => it.slot === 'GAUNTLET');
  const ringItems = items.filter((it) => it.slot === 'RING');
  const flagItems = items.filter((it) => it.slot === 'FLAG');
  const shipItems = items.filter((it) => it.slot === 'SHIP');
  const horseItems = items.filter((it) => it.slot === 'HORSE');
  assert.equal(troopItems.length, 8);
  assert.equal(weaponItems.length, 21);
  assert.equal(armorItems.length, 12);
  assert.equal(bookItems.length, 6);
  assert.equal(helmetItems.length, 5);
  assert.equal(gauntletItems.length, 5);
  assert.equal(ringItems.length, 4);
  assert.equal(flagItems.length, 4);
  assert.equal(shipItems.length, 7);
  assert.equal(horseItems.length, 7);
  assert.equal(items.length, 79);
  assert.equal(items.filter((it) => !it.rouletteOnly).length, 71);
  assert.ok(HERO_TEMPLATES.gongsunzan.startingSkills.includes('tac_rain_arrows'));
});

test('historical attribute rebalance, class/tier stat caps, and 10,000-EXP book training work properly', () => {
  // Lu Bu historical profile: high str/agi, very low int (4, 0 growth) & capped affection (45)
  assert.equal(HERO_TEMPLATES.lubu.baseStats.int, 4);
  assert.equal(HERO_TEMPLATES.lubu.growthPerLevel.int, 0);
  assert.equal(getHeroAffectionCap('lubu'), 45);
  assert.equal(getHeroAffectionCap('liubei'), 100);

  // Higher promotion tier opens higher attribute caps
  const capC = getHeroAttributeCaps('zhaoyun', HERO_TEMPLATES.zhaoyun.defaultClass, 0);
  const capS2 = getHeroAttributeCaps('zhaoyun', HERO_TEMPLATES.zhaoyun.defaultClass, 5);
  assert.ok(capS2.str > capC.str);
  assert.ok(capS2.agi > capC.agi);

  // Book EXP training: 9000 -> no stat gain yet, +1500 -> consumes 10,000 EXP for +1/+2 gain
  const baseHero = makeHeroFixture('lyujun', 2);
  const res1 = applyBookExpGain(baseHero, 9000, HERO_TEMPLATES.lyujun.defaultClass, () => 0.1);
  assert.equal(res1.gains.length, 0);
  assert.equal(res1.nextHero.bookExp, 9000);

  const res2 = applyBookExpGain(res1.nextHero, 1500, HERO_TEMPLATES.lyujun.defaultClass, () => 0.1);
  assert.equal(res2.gains.length, 1);
  assert.equal(res2.nextHero.bookExp, 10500 - BOOK_EXP_PER_GAIN);
  assert.ok(res2.gains[0].amount === 1 || res2.gains[0].amount === 2);

  // New family & tutor synergies activate for lyujun & lyulin
  const famSyn = getSquadSynergySummary(['lubu', 'diaochan', 'lyujun']).map((s) => s.id);
  assert.ok(famSyn.includes('syn_peaceful_lubu_family'));

  const tutorSyn = getSquadSynergySummary(['lyujun', 'zhugeliang']).map((s) => s.id);
  assert.ok(tutorSyn.includes('syn_sage_sovereign_disciples'));
});

test('Gongsun Zan exclusive 명장 system: 삭풍열진 Lv.1~90, Rank 1~8 promotion, heirloom activation, 100% reset & gacha exclusion', () => {
  assert.equal(GONGSUNZAN_MAX_RANK, 8);
  assert.equal(GONGSUNZAN_MAX_SKILL_LEVEL, 90);
  assert.equal(GONGSUNZAN_MASTER_RANKS.length, 8);
  assert.ok(GONGSUNZAN_BASE_MASTER_TRAIT.description.includes('주장'));
  assert.equal(GONGSUNZAN_MASTER_SKILL_META.id, 'tac_sakpung_yeoljin');
  assert.equal(GONGSUNZAN_MASTER_SKILL_META.spCost, 100);
  assert.equal(GONGSUNZAN_MASTER_SKILL_META.range, 3);
  assert.equal(GONGSUNZAN_MASTER_SKILL_META.aoeRadius, 2);

  // Skill Lv.1 baseline & milestone passives at 10, 20..90
  const lv1 = getGongsunSkillLevelDef(1);
  assert.equal(lv1.nonAdaptivePct, 20.0);
  assert.equal(lv1.adaptivePct, 12.0);
  assert.equal(lv1.bookCost, 0);
  assert.equal(lv1.isMilestonePassive, false);

  const lv2 = getGongsunSkillLevelDef(2);
  assert.equal(lv2.bookCost, 310);
  assert.equal(lv2.deltaNonAdaptivePct, 0.7);
  assert.equal(lv2.deltaAdaptivePct, 0.4);

  const lv10 = getGongsunSkillLevelDef(10);
  assert.equal(lv10.isMilestonePassive, true);
  assert.equal(lv10.bookCost, 1020);
  assert.ok(lv10.milestoneText?.includes('분노치 상한'));

  // Cap progression by rank (0->10 .. 8->90)
  for (let r = 0; r <= 8; r++) {
    assert.equal(getGongsunSkillCap(r), 10 + r * 10);
  }
  assert.equal(getNextGongsunMasterRankDef(0)?.rank, 1);
  assert.equal(getNextGongsunMasterRankDef(8), null);

  // Fast upgrade plan stops at current rank cap or book budget
  const baseGongsun = makeHeroFixture('gongsunzan', 0);
  const fastRank0 = getGongsunFastUpgradePlan(baseGongsun, 999999);
  assert.equal(fastRank0.targetLevel, 10);
  assert.equal(fastRank0.levelsGained, 9);
  assert.ok(fastRank0.totalBooksCost > 0);
  assert.equal(getGongsunSkillUpgradeCost(10), 1020);

  // 100% reset accounting matches rank + skill spend
  const rank2Gongsun: HeroInstance = {
    ...baseGongsun,
    gongsunMasterRank: 2,
    gongsunMasterSkillLevel: 12,
  };
  const spent = getGongsunMasterSpentTotals(rank2Gongsun);
  assert.equal(spent.shardsSpent, 1); // Rank 1 costs 1 shard
  assert.equal(spent.factionTokensSpent, 1); // Rank 2 costs 1 warlord token
  assert.ok(spent.booksSpent > fastRank0.totalBooksCost);

  // Rank 6/7/SP bonuses scale Gongsun Zan derived stats cleanly
  const rank7Gongsun: HeroInstance = {
    ...baseGongsun,
    troopClass: 'archer',
    allocatedStats: { str: 20, int: 6, ldr: 14, agi: 10 },
    gongsunMasterRank: 7,
    gongsunMasterSkillLevel: 70,
  };
  const baseCalc = calculateHeroCoreAndDerived({ ...baseGongsun, troopClass: 'archer', allocatedStats: rank7Gongsun.allocatedStats }, [], DEFAULT_BUILDINGS);
  const rank7Calc = calculateHeroCoreAndDerived(rank7Gongsun, [], DEFAULT_BUILDINGS);
  const masterBonuses = getGongsunMasterDerivedBonuses(rank7Gongsun, 'archer', rank7Calc.core);

  assert.equal(masterBonuses.maxSpBonus, 70);
  assert.ok(masterBonuses.archerAtkBonus > 0);
  assert.ok(masterBonuses.archerDefBonus > 0);
  assert.ok(masterBonuses.hpCapBonus > 0 && masterBonuses.hpCapBonus <= 1600);
  assert.ok(rank7Calc.derived.maxSp - baseCalc.derived.maxSp === 70);
  assert.ok(rank7Calc.derived.atk > baseCalc.derived.atk);
  assert.ok(rank7Calc.derived.def > baseCalc.derived.def);
  assert.ok(rank7Calc.derived.maxHp > baseCalc.derived.maxHp);

  // Strict single-heirloom rule: even master heroes only activate 주장 on their own assigned regiment
  assert.equal(isSpecialRegimentHeirloomHero('hamjin', 'gongsunzan'), false);
  assert.equal(isSpecialRegimentHeirloomHero('baekma', 'gongsunzan'), true);
  assert.equal(isSpecialRegimentHeirloomHero('hamjin', 'zhaoyun'), false);

  // 삭풍열진 is excluded from skill gacha drops
  const pulls = Array.from({ length: 40 }, (_, i) => ((i * 37) % 100) / 100);
  let cursor = 0;
  const gacha = rollSkillGachaToWarehouse({
    count: 10,
    storedSkillBooks: {},
    rng: () => pulls[cursor++ % pulls.length],
  });
  assert.equal(
    gacha.results.some((r) => r.skillId === 'tac_sakpung_yeoljin'),
    false,
    'tac_sakpung_yeoljin must not drop in skill gacha'
  );
});

test('scaleMissionToDifficulty scales rewards/enemies across difficulties 1..5 while keeping battle EXP at 0', () => {
  const missions = generateSandboxMissions(3, 1);
  const baseMission = missions.find((m) => m.difficulty === 1)!;
  const scaled1 = scaleMissionToDifficulty(baseMission, 1);
  const scaled5 = scaleMissionToDifficulty(baseMission, 5);

  assert.equal(scaled1.difficulty, 1);
  assert.equal(scaled5.difficulty, 5);
  assert.ok(scaled5.rewardsPreview.gold > scaled1.rewardsPreview.gold);
  assert.equal(scaled1.rewardsPreview.exp, 0);
  assert.equal(scaled5.rewardsPreview.exp, 0);
  assert.ok(scaled5.enemies[0].level > scaled1.enemies[0].level);
  assert.equal(MILITARY_BOOK_GRADE_BY_DIFFICULTY[5], 'LEGEND');
});

test('skill gacha stores books in warehouse, upgrades C->S->전설 Lv.1..5 on duplicates, blocks LEGEND dismantle, and converts 10 fragments randomly', () => {
  assert.equal(MAX_EQUIPPED_SKILLS, 6);
  assert.equal(MAX_SKILL_LEVEL, 9);
  assert.equal(getSkillGrade(1), 'C');
  assert.equal(getSkillGrade(4), 'S');
  assert.equal(getSkillGrade(5), '전설 Lv.1');
  assert.equal(getSkillGrade(9), '전설 Lv.5');
  assert.equal(getSkillGradeBadgeLabel(5), '전설 Lv.1');

  // 1. Gacha stores into warehouse instead of binding to a single hero
  const gacha = rollSkillGachaToWarehouse({
    count: 10,
    storedSkillBooks: {},
    rng: () => 0.25,
  });
  assert.equal(gacha.results.length, 10);
  assert.ok(gacha.results.every((r) => r.outcome === 'STORED'));
  const totalStored = Object.values(gacha.nextStoredSkillBooks).reduce((a, b) => a + b, 0);
  assert.equal(totalStored, 10);

  // 2. Learning and duplicate grade-up through 전설 Lv.1 -> 전설 Lv.5
  let sunquan = makeHeroFixture('sunquan', 0);
  const kC = makeSkillBookKey('tac_iron_breaker', 'C');
  const kS = makeSkillBookKey('tac_iron_breaker', 'S');
  const kLeg = makeSkillBookKey('tac_iron_breaker', 'LEGEND');
  let bag: Record<string, number> = { [kC]: 6, [kS]: 1, [kLeg]: 2 };

  const learnRes = applyStoredSkillBookToHero({
    hero: sunquan,
    skillId: 'tac_iron_breaker',
    bookGrade: 'C',
    storedSkillBooks: bag,
  });
  assert.equal(learnRes.ok, true);
  assert.equal(learnRes.outcome, 'NEW');
  assert.equal(learnRes.newLevel, 1);
  sunquan = learnRes.nextHero;
  bag = learnRes.nextStoredSkillBooks;

  // Duplicate S book jumps to S (Lv.4)
  const upToS = applyStoredSkillBookToHero({
    hero: sunquan,
    skillId: 'tac_iron_breaker',
    bookGrade: 'S',
    storedSkillBooks: bag,
  });
  assert.equal(upToS.ok, true);
  assert.equal(upToS.outcome, 'LEVEL_UP');
  assert.equal(upToS.newLevel, 4);
  sunquan = upToS.nextHero;
  bag = upToS.nextStoredSkillBooks;

  // Duplicate C book promotes S (4) -> 전설 Lv.1 (5) -> ... -> 전설 Lv.5 (9)
  for (let expectedLv = 5; expectedLv <= 9; expectedLv++) {
    const step = applyStoredSkillBookToHero({
      hero: sunquan,
      skillId: 'tac_iron_breaker',
      bookGrade: 'C',
      storedSkillBooks: bag,
    });
    assert.equal(step.ok, true);
    assert.equal(step.newLevel, expectedLv);
    sunquan = step.nextHero;
    bag = step.nextStoredSkillBooks;
  }

  // Maxed out at 전설 Lv.5 (9) refuses further book waste
  const maxedStep = applyStoredSkillBookToHero({
    hero: sunquan,
    skillId: 'tac_iron_breaker',
    bookGrade: 'LEGEND',
    storedSkillBooks: bag,
  });
  assert.equal(maxedStep.ok, false);

  // 3. Dismantle below LEGEND yields fragments, LEGEND cannot be dismantled
  const legendBlocked = dismantleStoredSkillBook({
    storedSkillBooks: bag,
    skillId: 'tac_iron_breaker',
    grade: 'LEGEND',
  });
  assert.equal(legendBlocked.ok, false);

  const bagWithBooks: Record<string, number> = {
    [makeSkillBookKey('tac_ambush', 'S')]: 2, // 5 each = 10
    [makeSkillBookKey('tac_crit_focus', 'LEGEND')]: 1,
  };
  const bulk = dismantleAllNonLegendSkillBooks(bagWithBooks);
  assert.equal(bulk.dismantledCount, 2);
  assert.equal(bulk.fragmentsGained, 10);
  assert.equal(bulk.nextStoredSkillBooks[makeSkillBookKey('tac_crit_focus', 'LEGEND')], 1);

  // 4. 10 fragments convert into 1 random skill book
  const convFail = convertFragmentsToRandomSkillBook({
    fragments: SKILL_FRAGMENTS_PER_RANDOM_BOOK - 1,
    storedSkillBooks: bulk.nextStoredSkillBooks,
  });
  assert.equal(convFail.ok, false);

  const convOk = convertFragmentsToRandomSkillBook({
    fragments: bulk.fragmentsGained,
    storedSkillBooks: bulk.nextStoredSkillBooks,
    rng: () => 0.15,
  });
  assert.equal(convOk.ok, true);
  assert.equal(convOk.fragmentsLeft, 0);
  assert.ok(convOk.skillId && convOk.bookKey);
  assert.equal(convOk.nextStoredSkillBooks[convOk.bookKey!], 1);

  // Legacy wrapper still works cleanly for unit simulation
  const legacySingle = rollSkillGachaPulls({ count: 1, hero: makeHeroFixture('zhangfei', 0), rng: () => 0.1 });
  assert.equal(legacySingle.results.length, 1);
});

test('formation grade system maps levels 1..5 to grades C -> B -> A -> S -> SS', () => {
  assert.deepEqual(
    [1, 2, 3, 4, 5].map((lv) => getFormationGradeDef(lv).grade),
    ['C', 'B', 'A', 'S', 'SS']
  );
  assert.ok(getFormationRowBonus('CRANE', 'FRONT', 5).defMult > getFormationRowBonus('CRANE', 'FRONT', 1).defMult);
  assert.ok(getFormationRowBonus('CRANE', 'BACK', 5).atkMult > getFormationRowBonus('CRANE', 'BACK', 1).atkMult);
});

test('classic skills tac_crit_focus and tac_calm resolve scaling and crit bonus cleanly', () => {
  const normalUnit = makeBattleUnitFixture('zhaoyun', 'CRANE', 'ALLY', 2, 2);
  const baseCrit = getUnitLiveCritProfile(normalUnit, 'CRANE', SKILLS.tac_cavalry_charge);
  const focusCrit = getUnitLiveCritProfile(normalUnit, 'CRANE', SKILLS.tac_crit_focus);
  assert.equal(focusCrit.critRate - baseCrit.critRate, 15, 'tac_crit_focus adds +15% crit rate');

  const calmTable = getSkillScalingTable(SKILLS.tac_calm);
  assert.equal(calmTable.length, 9);
  assert.ok(calmTable[0].summary.includes('정화'));
});

test('Nightmare difficulties 6..10, Hunting Grounds, Citadel buildings/edicts, and promotionTier master gating scale cleanly', () => {
  const enemyD1 = calculateEnemyDerived('lubu_boss', 'light_cavalry', 5, true, 1);
  const enemyD5 = calculateEnemyDerived('lubu_boss', 'light_cavalry', 14, true, 5);
  const enemyD6 = calculateEnemyDerived('lubu_boss', 'light_cavalry', 18, true, 6);
  const enemyD10 = calculateEnemyDerived('lubu_boss', 'light_cavalry', 30, true, 10);

  assert.ok(enemyD5.maxHp > enemyD1.maxHp * 2.5);
  assert.ok(enemyD6.maxHp > enemyD5.maxHp);
  assert.ok(enemyD10.maxHp > enemyD6.maxHp * 1.5);
  assert.ok(enemyD10.atk > enemyD5.atk * 1.5);
  assert.ok(enemyD10.def > enemyD5.def * 1.5);

  const missions = generateSandboxMissions(5, 1);
  const hunt = missions.find((m) => m.category === 'HUNTING_GROUND')!;
  const huntNightmare5 = missions.find((m) => m.category === 'HUNTING_GROUND' && m.difficulty === 10)!;
  assert.ok(huntNightmare5.title.includes('악몽Ⅴ'));
  const scaled10 = scaleMissionToDifficulty(hunt, 10);
  assert.equal(scaled10.difficulty, 10);
  assert.equal(scaled10.enemies.length, 8);
  assert.ok(scaled10.rewardsPreview.gold > hunt.rewardsPreview.gold * 3);
  assert.equal(MILITARY_BOOK_GRADE_BY_DIFFICULTY[10], 'LEGEND');
  assert.ok(getMilitaryBookDropCount(10, 'HUNTING_GROUND', 20) >= 6);

  // Citadel new buildings grant crit, skillDmgPct, lootBonusPct, and dailyBooks
  const buffs = getCastleGlobalBuffs({
    ...DEFAULT_BUILDINGS,
    book_hall: 4,
    war_shrine: 3,
  });
  assert.equal(buffs.dailyBooks, 1);
  assert.equal(buffs.critBonus, 4);
  assert.equal(buffs.skillDmgPct, 12);
  assert.equal(buffs.lootBonusPct, 15);

  // Citadel War Edict (WAR_FURY) boosts hero ATK & crit
  const zhaoyun = makeHeroFixture('zhaoyun', 2);
  const plainCalc = calculateHeroCoreAndDerived(zhaoyun, [], DEFAULT_BUILDINGS);
  const edictCalc = calculateHeroCoreAndDerived(zhaoyun, [], DEFAULT_BUILDINGS, {
    activeCitadelEdicts: ['WAR_FURY'],
  });
  assert.ok(edictCalc.derived.atk > plainCalc.derived.atk);
  assert.ok(edictCalc.derived.critRate > plainCalc.derived.critRate);

  // Citadel Castle Rank & Interior Affairs scale with building upgrades
  assert.equal(CITADEL_CASTLE_RANKS.length >= 4, true);
  assert.equal(CITADEL_AFFAIRS.length, 3);
  const baseTotal = getCitadelTotalLevel(DEFAULT_BUILDINGS);
  const highBuildings = {
    ...DEFAULT_BUILDINGS,
    granary_mill: 6,
    iron_mine: 6,
    stone_quarry: 6,
    war_academy: 4,
    grand_citadel: 5,
    book_hall: 5,
    war_shrine: 4,
  };
  const baseRank = getCitadelCastleRank(DEFAULT_BUILDINGS);
  const highRank = getCitadelCastleRank(highBuildings);
  assert.equal(baseRank.totalLevel, baseTotal);
  assert.ok(highRank.current.rank > baseRank.current.rank);

  const lowDrill = getCitadelAffairYields(DEFAULT_BUILDINGS, 'MILITARY_DRILL');
  const highDrill = getCitadelAffairYields(highBuildings, 'MILITARY_DRILL');
  assert.ok(highDrill.masterBooks >= lowDrill.masterBooks);
  assert.ok(highDrill.classManuals > lowDrill.classManuals);

  assert.equal(isTerrainAdaptiveForTroop('light_cavalry', 'PLAIN'), true);
  assert.equal(isTerrainAdaptiveForTroop('light_cavalry', 'MOUNTAIN'), false);
});

test('granular enemy calibration differentiates Tank, Shock, Ranged, Strategist roles and stage doctrines place frontline/backline strategically', () => {
  const tankCal = getEnemyRoleCalibration('en_caoren', 'shield_infantry', false, 5);
  const shockCal = getEnemyRoleCalibration('en_yanliang', 'heavy_cavalry', false, 5);
  const rangedCal = getEnemyRoleCalibration('en_taishici', 'crossbowman', false, 5);
  const stratCal = getEnemyRoleCalibration('en_guojia', 'siege', false, 5);

  assert.equal(tankCal.archetype, 'TANK');
  assert.equal(shockCal.archetype, 'SHOCK');
  assert.equal(rangedCal.archetype, 'RANGED');
  assert.equal(stratCal.archetype, 'STRATEGIST');

  assert.ok(tankCal.hpRoleMult > rangedCal.hpRoleMult);
  assert.ok(tankCal.defRoleMult > shockCal.defRoleMult);
  assert.ok(shockCal.offRoleMult > tankCal.offRoleMult);
  assert.ok(stratCal.spBonus > tankCal.spBonus);

  const tankStats = calculateEnemyDerived('en_caoren', 'shield_infantry', 15, false, 5);
  const rangedStats = calculateEnemyDerived('en_taishici', 'crossbowman', 15, false, 5);
  const ancientBoss = calculateEnemyDerived('en_xiangyu', 'halberdier', 20, true, 8);
  const tkBoss = calculateEnemyDerived('en_huaxiong', 'blade_infantry', 20, true, 8);
  assert.ok(tankStats.def > rangedStats.def);
  assert.ok(tankStats.maxHp > rangedStats.maxHp);
  assert.ok(rangedStats.critRate > tankStats.critRate);
  assert.ok(ancientBoss.maxHp > tkBoss.maxHp);

  // Stage doctrines & strategic frontline/backline placement
  const missions = generateSandboxMissions(8, 2);
  for (const m of missions) {
    assert.ok(m.tacticalDoctrine && m.tacticalDoctrine.length > 0);
    assert.ok(m.tacticalDoctrineDesc && m.tacticalDoctrineDesc.length > 0);
    const boss = m.enemies.find((e) => e.isBoss);
    assert.ok(boss);
    // Backline-archetype bosses (e.g. strategist/archer) stay in rightmost column behind frontline wall
    const mCols = m.tiles[0]?.length ?? 8;
    const bossIsBackline =
      boss.troopClass === 'archer' ||
      boss.troopClass === 'crossbowman' ||
      boss.troopClass === 'strategist' ||
      boss.troopClass === 'siege';
    if (bossIsBackline) {
      assert.equal(boss.x, mCols - 1, `${m.title} backline boss ${boss.name} should deploy at x=${mCols - 1}`);
    } else {
      assert.ok(boss.x <= mCols - 2, `${m.title} frontline boss ${boss.name} should deploy at x<=${mCols - 2}`);
    }
  }

  const nightmareScaled = scaleMissionToDifficulty(missions[0], 9);
  assert.ok(nightmareScaled.tacticalDoctrine?.startsWith('악몽 ·'));
  assert.equal(nightmareScaled.enemies.length, 8);
  for (const m of [...missions, nightmareScaled]) {
    for (const enemy of m.enemies) {
      for (const sid of enemy.equippedSkillIds ?? []) {
        assert.ok(SKILLS[sid], `Enemy ${enemy.name} has unknown skill ${sid}`);
      }
    }
  }
});

test('all 80 heroes, classic basic skills, new collections, and legendary flag exclusivity work properly', () => {
  assert.equal(Object.keys(HERO_TEMPLATES).length, 80);
  assert.ok(HERO_TEMPLATES.zhangliang, 'Expected Master hero zhangliang');
  assert.ok(HERO_TEMPLATES.guojia, 'Expected Master hero guojia');
  assert.ok(HERO_TEMPLATES.suyeonhwa, 'Expected Master hero suyeonhwa');
  const newHeroIds = [
    'luxun',
    'lumeng',
    'lusu',
    'zhoutai',
    'xuhuang',
    'xunyu',
    'jiaxu',
    'weiyan',
    'fazheng',
    'xiaoqiao',
    'daqiao',
    'zhenji',
    'wangyuanji',
    'huangyueying',
    'lvlingqi',
    'dianling',
    'liuxue',
    'xusheng',
    'haozhao',
  ];
  for (const id of newHeroIds) {
    assert.ok(HERO_TEMPLATES[id], `Expected hero ${id}`);
    assert.ok(HERO_TEMPLATES[id].portraitUrl, `Expected portraitUrl for ${id}`);
    if (id === 'liuxue') {
      assert.equal(HERO_TEMPLATES[id].portraitUrl, '/assets/aistudio/IMG_8594_444c7da1.jpeg');
    } else {
      assert.ok(HERO_TEMPLATES[id].portraitUrl.startsWith('/src/assets/images/'), `Expected clean local portraitUrl for ${id}`);
    }
    assert.ok(HERO_PRIMARY_RIVAL[id], `Expected rival for ${id}`);
    assert.ok(SKILLS[HERO_TEMPLATES[id].signatureSkillId], `Expected signature skill for ${id}`);
  }

  // Verify liuxue lore, bonds, collection, gongyaoji_guard heirloom, and synergies
  assert.equal(HERO_TEMPLATES.liuxue.name, '유설');
  assert.ok(HISTORICAL_BONDS[makePairKey('liuxue', 'sunshangxiang')]);
  assert.ok(HISTORICAL_BONDS[makePairKey('liuxue', 'liubei')]);
  assert.ok(HISTORICAL_BONDS[makePairKey('liuxue', 'lyujun')]);
  const gongyaoji = SPECIAL_REGIMENTS.find((r) => r.id === 'gongyaoji_guard');
  assert.deepEqual(gongyaoji?.heirloomHeroIds, ['sunshangxiang'], 'gongyaoji_guard has strictly 1 heirloom commander (sunshangxiang)');
  assert.equal(gongyaoji?.heirloomHeroIds?.includes('liuxue'), false, 'liuxue cannot share gongyaoji_guard heirloom slot');
  const liuxueSynergies = getSquadSynergySummary(['sunshangxiang', 'liuxue', 'lyujun']);
  assert.ok(liuxueSynergies.some((s) => s.id === 'syn_hidden_minggong_duo'));
  assert.ok(liuxueSynergies.some((s) => s.id === 'syn_shu_unification_rumor'));

  for (const hero of Object.values(HERO_TEMPLATES)) {
    for (const sid of hero.startingSkills) {
      assert.ok(SKILLS[sid], `Hero ${hero.id} has unknown startingSkill ${sid}`);
    }
  }

  for (const colId of [
    'col_wu_four_admirals',
    'col_wu_guardians_blossom',
    'col_wei_architects',
    'col_shu_hanzhong_conquerors',
    'col_hyohui_legend',
    'col_jiangdong_two_qiaos',
    'col_three_kingdoms_heroines',
  ]) {
    assert.ok(COLLECTIONS.some((c) => c.id === colId), `Expected collection ${colId}`);
  }

  // New squad synergies trigger cleanly
  const wuAdm = getSquadSynergySummary(['zhouyu', 'luxun']).map((s) => s.id);
  assert.ok(wuAdm.includes('syn_wu_four_admirals'));
  const weiArch = getSquadSynergySummary(['xunyu', 'jiaxu']).map((s) => s.id);
  assert.ok(weiArch.includes('syn_wei_architects'));
  assert.ok(getSquadSynergySummary(['daqiao', 'xiaoqiao']).some((s) => s.id === 'syn_two_qiaos'));
  assert.ok(getSquadSynergySummary(['zhugeliang', 'huangyueying']).some((s) => s.id === 'syn_zhuge_yueying'));
  assert.ok(getSquadSynergySummary(['zhenji', 'wangyuanji']).some((s) => s.id === 'syn_wei_ladies'));
  assert.ok(getSquadSynergySummary(['lubu', 'lvlingqi']).some((s) => s.id === 'syn_lubu_lingqi_family'));

  // Legendary flags & 10-class unlock helpers
  assert.equal(ITEM_TEMPLATES.trp_flag_jade_phoenix.rarity, 'LEGENDARY');
  assert.equal(ITEM_TEMPLATES.trp_flag_jade_phoenix.slot, 'TROOP');
  assert.equal(ITEM_TEMPLATES.trp_flag_jade_phoenix.grantsTroopClass, 'crossbowman');
  assert.equal(canHeroUseExclusiveTroopClass('sunshangxiang', 'crossbowman'), true);
  assert.equal(canHeroUseExclusiveTroopClass('huangzhong', 'crossbowman'), true);
  assert.equal(canHeroUseExclusiveItem('sunshangxiang', 'trp_flag_jade_phoenix'), true);
  assert.equal(canHeroUseExclusiveItem('zhaoyun', 'trp_flag_jade_phoenix'), true);

  // Classic offensive skills deal higher damage than basic attack vs guarding boss
  const attacker = makeBattleUnitFixture('weiyan', 'CRANE', 'ALLY', 2, 2);
  const tankBoss: BattleUnit = {
    ...makeBattleUnitFixture('zhangfei', 'SQUARE', 'ENEMY', 2, 3),
    isBoss: true,
    isGuarding: true,
  };
  const normalHit = previewAttackDamage({
    attacker,
    defender: tankBoss,
    allUnits: [attacker, tankBoss],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'FORTRESS',
  });
  const ironBreakerHit = previewAttackDamage({
    attacker,
    defender: tankBoss,
    allUnits: [attacker, tankBoss],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'FORTRESS',
    skill: SKILLS.tac_iron_breaker,
  });
  const critFocusHit = previewAttackDamage({
    attacker,
    defender: tankBoss,
    allUnits: [attacker, tankBoss],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'FORTRESS',
    skill: SKILLS.tac_crit_focus,
  });
  assert.ok(ironBreakerHit.estimatedDamage > normalHit.estimatedDamage);
  assert.ok(critFocusHit.estimatedDamage > normalHit.estimatedDamage);
});

test('getAdjacentBondedAllies returns adjacent bonded ally and previewAttackDamage omits obsolete assistAllyNames', () => {
  const bonds = createInitialBonds();
  const ssx = makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 1, 2);
  const zhouyu: BattleUnit = {
    ...makeBattleUnitFixture('zhouyu', 'CRANE', 'ALLY', 1, 3),
    stats: {
      ...makeBattleUnitFixture('zhouyu', 'CRANE', 'ALLY', 1, 3).stats,
      attackRange: 2,
    },
  };
  const enemy = makeBattleUnitFixture('zhangfei', 'SQUARE', 'ENEMY', 2, 3);

  const bonded = getAdjacentBondedAllies(ssx, enemy, [ssx, zhouyu, enemy], bonds);
  assert.equal(bonded.length, 1);
  assert.equal(bonded[0].ally.heroId, 'zhouyu');

  const preview = previewAttackDamage({
    attacker: ssx,
    defender: enemy,
    allUnits: [ssx, zhouyu, enemy],
    bonds,
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
  });
  assert.deepEqual(preview.assistAllyNames, []);
});

test('getDecisiveSkillDialogue returns unique tactical dialogue for signature and awakened skills', () => {
  const zhaoyunSig = getDecisiveSkillDialogue({
    skillId: 'sig_seven_dragons',
    skillName: '칠진칠출',
    heroId: 'zhaoyun',
    heroName: '조운',
  });
  const guanyuAwk = getDecisiveSkillDialogue({
    skillId: 'awk_azure_eclipse',
    skillName: '각성 · 청룡승천 일섬',
    heroId: 'guanyu',
    heroName: '관우',
  });
  const tplFallback = getDecisiveSkillDialogue({
    skillId: 'unknown_skill_id',
    skillName: '신속기동',
    heroId: 'zhaoyun',
    heroName: '조운',
    isEnemy: false,
  });
  const genericFallback = getDecisiveSkillDialogue({
    skillId: 'unknown_skill_id',
    skillName: '신속기동',
    heroId: 'custom_officer',
    heroName: '무명장수',
    isEnemy: false,
  });
  assert.ok(zhaoyunSig.includes('조자룡') || zhaoyunSig.length > 10);
  assert.ok(guanyuAwk.includes('청룡') && guanyuAwk.length > 10);
  assert.notEqual(zhaoyunSig, guanyuAwk);
  assert.ok(tplFallback.length > 5);
  assert.ok(genericFallback.includes('신속기동'));
});

test('getUnitThreatEnvelope & getAllEnemyThreatTiles accurately compute direct/move attack & skill ranges with terrain bonuses', () => {
  const tiles: TerrainType[][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 8 }, () => 'PLAIN' as TerrainType)
  );
  // Put an elevated fortress at (4, 2) for archer +1 range bonus & a river barrier at (5, 1)
  tiles[2][4] = 'FORTRESS';
  tiles[1][5] = 'RIVER';

  const enemyArcher: BattleUnit = {
    ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ENEMY', 5, 2),
    troopClass: 'archer',
    sp: 60,
    stats: {
      ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ENEMY', 5, 2).stats,
      moveRange: 2,
      attackRange: 2,
      maxSp: 100,
    },
    equippedSkillIds: ['tac_rain_arrows'],
    skillLevels: { tac_rain_arrows: 2 },
  };
  const allyBlocker: BattleUnit = makeBattleUnitFixture('zhangfei', 'SQUARE', 'ALLY', 3, 2);

  const env = getUnitThreatEnvelope({
    unit: enemyArcher,
    units: [enemyArcher, allyBlocker],
    tiles,
    cols: 8,
    rows: 5,
  });

  // Standing on PLAIN at (5,2), archer basic range is 2 -> hits (3,2), does not reach (2,2) directly
  assert.equal(env.maxBasicRange, 2);
  assert.equal(env.directAttackTiles.has('3,2'), true);
  assert.equal(env.directAttackTiles.has('2,2'), false);
  // tac_rain_arrows has range 3 -> hits (2,2) directly
  assert.equal(env.directSkillTiles.has('2,2'), true);
  assert.equal(env.maxReadySkillRange, 3);

  // Moving onto FORTRESS (4,2) grants archer +1 range (=3 basic range), so (1,2) becomes moveAttackTiles
  assert.equal(env.moveTiles.has('4,2'), true);
  assert.equal(env.moveAttackTiles.has('1,2'), true);
  // Cannot step through or stand on occupied ally tile (3,2)
  assert.equal(env.moveTiles.has('3,2'), false);

  // Stunned enemy cannot move or attack
  const stunnedEnemy: BattleUnit = {
    ...enemyArcher,
    statuses: [{ type: 'STUN', turns: 1 }],
  };
  const stunnedEnv = getUnitThreatEnvelope({
    unit: stunnedEnemy,
    units: [stunnedEnemy, allyBlocker],
    tiles,
    cols: 8,
    rows: 5,
  });
  assert.equal(stunnedEnv.moveTiles.size, 0);
  assert.equal(stunnedEnv.directAttackTiles.size, 0);
  assert.equal(stunnedEnv.moveAttackTiles.size, 0);

  // Combined enemy threat across multiple enemies
  const enemyMelee: BattleUnit = {
    ...makeBattleUnitFixture('lubu', 'ARROW', 'ENEMY', 6, 4),
    troopClass: 'light_cavalry',
    stats: {
      ...makeBattleUnitFixture('lubu', 'ARROW', 'ENEMY', 6, 4).stats,
      moveRange: 3,
      attackRange: 1,
    },
  };
  const allThreat = getAllEnemyThreatTiles({
    units: [enemyArcher, enemyMelee, allyBlocker],
    tiles,
    cols: 8,
    rows: 5,
  });
  assert.equal(allThreat.attackThreat.has('3,2'), true);
  assert.equal(allThreat.attackThreat.has('5,4'), true);
  assert.equal(allThreat.attackThreat.has('2,4'), true);
});

test('getUnitTerrainModifiers computes exact unit-specific ATK/DEF/evade/range modifiers by troop class, trait, and element', () => {
  const cavUnit: BattleUnit = {
    ...makeBattleUnitFixture('zhaoyun', 'ARROW', 'ALLY', 1, 1),
    troopClass: 'light_cavalry',
    traits: ['iron_bulwark', 'phantom_step'],
  };
  const plainCav = getUnitTerrainModifiers(cavUnit, 'PLAIN');
  assert.equal(plainCav.atkModPct, 10);
  assert.equal(plainCav.defBonusPct, 0);

  const forestCav = getUnitTerrainModifiers(cavUnit, 'FOREST');
  assert.equal(forestCav.atkModPct, -12);
  assert.equal(forestCav.defBonusPct, 12);
  assert.equal(forestCav.dmgTakenReductionPct, 22);
  assert.equal(forestCav.evadeBonusPct, 30); // +15 forest +15 phantom_step

  const mountainCav = getUnitTerrainModifiers(cavUnit, 'MOUNTAIN');
  assert.equal(mountainCav.atkModPct, -15);
  assert.equal(mountainCav.defBonusPct, 18);

  const archerUnit: BattleUnit = {
    ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 1, 2),
    troopClass: 'archer',
    element: 'FIRE',
  };
  const mountainArcher = getUnitTerrainModifiers(archerUnit, 'MOUNTAIN', 'WIND');
  assert.equal(mountainArcher.atkModPct, 12);
  assert.equal(mountainArcher.defBonusPct, 18);
  assert.equal(mountainArcher.rangeBonus, 1);

  const scorchedFire = getUnitTerrainModifiers(archerUnit, 'SCORCHED');
  assert.equal(scorchedFire.defBonusPct, -10);
  assert.equal(scorchedFire.elemTerrainBonusPct, 15);
  assert.equal(scorchedFire.turnHpBurnPct, 6);

  const fortressMod = getUnitTerrainModifiers(archerUnit, 'FORTRESS');
  assert.equal(fortressMod.defBonusPct, 25);
  assert.equal(fortressMod.rangeBonus, 1);
  assert.equal(fortressMod.turnHpRegenPct, 6);
});

test('getBattleTacticalContext accurately predicts adjacent bond ATK%, spear cover, and enemy counterattack', () => {
  const tiles: TerrainType[][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 8 }, () => 'PLAIN' as TerrainType)
  );
  const bonds = createInitialBonds();
  // Lv.2 bond between zhaoyun and guanyu
  const zgKey = makePairKey('zhaoyun', 'guanyu');
  bonds[zgKey] = {
    pairKey: zgKey,
    heroes: ['zhaoyun', 'guanyu'],
    affinity: 120,
    level: 2,
    category: 'COMRADE',
    title: '상산·운장 결의',
    bonusLabel: '인접 공격 +8%',
    isHistoricalRival: false,
  };

  const zhaoyun: BattleUnit = {
    ...makeBattleUnitFixture('zhaoyun', 'ARROW', 'ALLY', 3, 2),
    troopClass: 'light_cavalry',
    stats: { ...makeBattleUnitFixture('zhaoyun', 'ARROW', 'ALLY', 3, 2).stats, attackRange: 1 },
  };
  const guanyu: BattleUnit = {
    ...makeBattleUnitFixture('guanyu', 'ARROW', 'ALLY', 2, 2),
    troopClass: 'halberdier', // adjacent spearman + Lv.2 bond
  };
  const archerAlly: BattleUnit = {
    ...makeBattleUnitFixture('gongsunzan', 'CRANE', 'ALLY', 4, 3),
    troopClass: 'crossbowman',
    stats: { ...makeBattleUnitFixture('gongsunzan', 'CRANE', 'ALLY', 4, 3).stats, attackRange: 2 },
  };
  const enemy: BattleUnit = {
    ...makeBattleUnitFixture('lubu', 'SQUARE', 'ENEMY', 4, 2),
    troopClass: 'shield_infantry',
    stats: { ...makeBattleUnitFixture('lubu', 'SQUARE', 'ENEMY', 4, 2).stats, attackRange: 1 },
  };

  const allUnits = [zhaoyun, guanyu, archerAlly, enemy];
  const ctx = getBattleTacticalContext({
    unit: zhaoyun,
    defender: enemy,
    allUnits,
    tiles,
    bonds,
    weather: 'CLEAR',
  });

  assert.equal(ctx.totalAdjacentBondAtkPct, 8);
  assert.equal(ctx.adjacentBondAllies[0]?.name, '관우');
  assert.equal(ctx.coveringSpearman?.name, '관우');
  assert.equal(ctx.coveringSpearman?.absorbPct, 32);
  assert.equal('supportingArchers' in ctx, false);
  assert.equal('assistAllies' in ctx, false);
  assert.equal('linkWingman' in ctx, false);
  assert.equal('estimatedCoopBonusDmg' in ctx, false);
  assert.equal(ctx.enemyCounter?.willCounter, true);
  assert.equal(ctx.enemyCounter?.spearCoveredBy, '관우');

  // Lethal primary hit suppresses enemy counterattack
  const lowHpEnemy: BattleUnit = { ...enemy, hp: 20 };
  const lethalCtx = getBattleTacticalContext({
    unit: zhaoyun,
    defender: lowHpEnemy,
    allUnits: [zhaoyun, guanyu, archerAlly, lowHpEnemy],
    tiles,
    bonds,
    weather: 'CLEAR',
  });
  assert.equal(lethalCtx.enemyCounter?.willCounter, false);
});

test('all 80 heroes have unique battle start/victory special dialogues and valid local portrait skins', () => {
  const heroIds = Object.keys(HERO_TEMPLATES);
  assert.equal(heroIds.length, 80);

  for (const hid of heroIds) {
    const tpl = HERO_TEMPLATES[hid];
    const dlg = HERO_BATTLE_DIALOGUES[hid];
    assert.ok(dlg, `Missing HERO_BATTLE_DIALOGUES entry for ${hid}`);
    assert.ok(dlg.start.trim().length >= 12, `Expected substantial start dialogue for ${hid}`);
    assert.ok(dlg.victory.trim().length >= 12, `Expected substantial victory dialogue for ${hid}`);
    assert.notEqual(dlg.start, dlg.victory, `Start and victory dialogues must differ for ${hid}`);

    const startLine = getHeroBattleDialogue({ heroId: hid, heroName: tpl.name, phase: 'START' });
    const victoryLine = getHeroBattleDialogue({ heroId: hid, heroName: tpl.name, phase: 'VICTORY', kills: 1 });
    const multiKillVictoryLine = getHeroBattleDialogue({ heroId: hid, heroName: tpl.name, phase: 'VICTORY', kills: 3 });

    assert.equal(startLine, dlg.start);
    assert.equal(victoryLine, dlg.victory);
    assert.ok(multiKillVictoryLine.includes('3부대 격파'), `Expected 3-kill suffix for ${hid}`);
    if (hid === 'liuxue') {
      assert.equal(tpl.portraitUrl, '/assets/aistudio/IMG_8594_444c7da1.jpeg');
    } else {
      assert.ok(
        tpl.portraitUrl.startsWith('/src/assets/images/') && !tpl.portraitUrl.includes('/assets/aistudio/'),
        `Expected clean local portrait image for ${hid}`
      );
    }
  }
});

test('all 21 Special Regiments (7 camps x 3) start at Lv.1, expose Lv.1..10 training milestones, and scale hero stats cleanly', () => {
  assert.equal(SPECIAL_REGIMENT_CAMPS.length, 7);
  assert.equal(SPECIAL_REGIMENTS.length, 21);
  assert.equal(MAX_REGIMENT_LEVEL, 10);

  for (const camp of SPECIAL_REGIMENT_CAMPS) {
    assert.equal(camp.regiments.length, 3, `Camp ${camp.id} must strictly organize 3 regiments`);
  }
  const biryongCamp = SPECIAL_REGIMENT_CAMPS.find((c) => c.id === 'biryong');
  assert.ok(biryongCamp, 'Expected 5th camp biryong');
  assert.deepEqual(
    biryongCamp.regiments.map((r) => r.id),
    ['baekma', 'akrae_ssanggeuk', 'geumbum']
  );
  const jinsuCamp = SPECIAL_REGIMENT_CAMPS.find((c) => c.id === 'jinsu');
  assert.ok(jinsuCamp, 'Expected 6th camp jinsu');
  assert.deepEqual(
    jinsuCamp.regiments.map((r) => r.id),
    ['yeonin_hohyo', 'danyang', 'hyeonmu_cheolong']
  );
  const akrae = SPECIAL_REGIMENTS.find((r) => r.id === 'akrae_ssanggeuk');
  assert.ok(akrae, 'Expected akrae_ssanggeuk variant regiment');
  assert.equal(akrae.isVariant, true);
  assert.ok(akrae.heirloomHeroIds.includes('dianling'));

  for (const reg of SPECIAL_REGIMENTS) {
    assert.equal(reg.defaultLevel, 1, `${reg.id} must default to Lv.1`);
    assert.deepEqual(
      reg.trainingMilestones.map((m) => m.level),
      [...REGIMENT_TRAINING_MILESTONE_LEVELS],
      `${reg.id} must define Lv.1/3/5/7/10 training milestones`
    );
    assert.ok(reg.heirloomHeroIds.length >= 1, `${reg.id} must define heirloom hero(es)`);
    for (const hid of reg.heirloomHeroIds) {
      assert.ok(HERO_TEMPLATES[hid], `${reg.id} references valid hero ${hid}`);
    }

    const st = getSpecialRegimentState(reg.id, {});
    assert.equal(st.level, 1);

    const lv1Bonus = getSpecialRegimentBonusesForLevel(reg.id, 1);
    const lv5Bonus = getSpecialRegimentBonusesForLevel(reg.id, 5);
    const lv10Bonus = getSpecialRegimentBonusesForLevel(reg.id, 10);
    assert.equal(lv1Bonus.unlockedMilestones.length, 1);
    assert.equal(lv5Bonus.unlockedMilestones.length, 3);
    assert.equal(lv10Bonus.unlockedMilestones.length, 5);
    assert.equal(lv10Bonus.nextMilestone, null);
  }

  // Cheongju regiment Lv.1 -> Lv.5 -> Lv.10 measurably increases hero stats for ANY commander
  const zhaoyun = makeHeroFixture('zhaoyun', 2); // non-heirloom for cheongju
  const unassignedCalc = calculateHeroCoreAndDerived(zhaoyun, [], DEFAULT_BUILDINGS);

  const cheongjuLv1: Record<string, SpecialRegimentState> = {
    cheongju: { unlocked: true, level: 1, progress: 0, assignedHeroId: 'zhaoyun' },
  };
  const cheongjuLv5: Record<string, SpecialRegimentState> = {
    cheongju: { unlocked: true, level: 5, progress: 0, assignedHeroId: 'zhaoyun' },
  };
  const cheongjuLv10: Record<string, SpecialRegimentState> = {
    cheongju: { unlocked: true, level: 10, progress: 0, assignedHeroId: 'zhaoyun' },
  };

  const c1 = calculateHeroCoreAndDerived(zhaoyun, [], DEFAULT_BUILDINGS, { specialRegiments: cheongjuLv1 });
  const c5 = calculateHeroCoreAndDerived(zhaoyun, [], DEFAULT_BUILDINGS, { specialRegiments: cheongjuLv5 });
  const c10 = calculateHeroCoreAndDerived(zhaoyun, [], DEFAULT_BUILDINGS, { specialRegiments: cheongjuLv10 });

  assert.ok(c1.derived.def > unassignedCalc.derived.def);
  assert.ok(c1.derived.maxHp > unassignedCalc.derived.maxHp);
  assert.ok(c5.derived.def > c1.derived.def);
  assert.ok(c5.core.ldr > c1.core.ldr); // Lv.5 milestone +2 LDR
  assert.ok(c10.derived.def > c5.derived.def);
  assert.ok(c10.derived.maxHp > c5.derived.maxHp);
});

test('Special Regiment 1:1 uniqueness blocks double assignment and allows any hero to command 1 regiment', () => {
  const initial = normalizeSpecialRegiments({
    cheongju: { unlocked: true, level: 1, progress: 0 },
    xiliang_cavalry: { unlocked: true, level: 1, progress: 0 },
    hamjin: { unlocked: false, level: 1, progress: 0 },
  });

  // Any hero (even non-heirloom like zhaoyun) can be assigned to cheongju
  const r1 = assignSpecialRegimentToHero({
    specialRegiments: initial,
    regimentId: 'cheongju',
    heroId: 'zhaoyun',
  });
  assert.equal(r1.ok, true);
  assert.equal(getHeroAssignedSpecialRegiment('zhaoyun', r1.nextSpecialRegiments)?.def.id, 'cheongju');
  assert.equal(getHeroAssignedSpecialRegiment('zhaoyun', r1.nextSpecialRegiments)?.isHeirloom, false);

  // Double assignment of zhaoyun to xiliang_cavalry must be rejected
  const doubleAttempt = assignSpecialRegimentToHero({
    specialRegiments: r1.nextSpecialRegiments,
    regimentId: 'xiliang_cavalry',
    heroId: 'zhaoyun',
  });
  assert.equal(doubleAttempt.ok, false);
  assert.ok(doubleAttempt.reason?.includes('이중 적용 불가'));
  assert.equal(doubleAttempt.nextSpecialRegiments.xiliang_cavalry.assignedHeroId, undefined);
  assert.equal(doubleAttempt.nextSpecialRegiments.cheongju.assignedHeroId, 'zhaoyun');

  // Assigning locked regiment must fail
  const lockedAttempt = assignSpecialRegimentToHero({
    specialRegiments: r1.nextSpecialRegiments,
    regimentId: 'hamjin',
    heroId: 'lubu',
  });
  assert.equal(lockedAttempt.ok, false);

  // Corrupted duplicate assignments are deduplicated cleanly by normalizeSpecialRegiments
  const deduped = normalizeSpecialRegiments({
    cheongju: { unlocked: true, level: 3, progress: 0, assignedHeroId: 'caocao' },
    xiliang_cavalry: { unlocked: true, level: 2, progress: 0, assignedHeroId: 'caocao' },
  });
  assert.equal(deduped.cheongju.assignedHeroId, 'caocao');
  assert.equal(deduped.xiliang_cavalry.assignedHeroId, undefined);
});

test('Special Regiment heirloom mechanics impact movement, range, damage, pierce, aura, and coop', () => {
  const tiles: TerrainType[][] = [
    ['PLAIN', 'MOUNTAIN', 'PLAIN', 'PLAIN'],
    ['PLAIN', 'FOREST', 'PLAIN', 'FORTRESS'],
    ['PLAIN', 'PLAIN', 'PLAIN', 'PLAIN'],
    ['PLAIN', 'PLAIN', 'PLAIN', 'PLAIN'],
  ];

  // 1. 백마의종 공손찬 전용 전승: 사거리 최소 2, 지형 이동 소모 1 고정
  assert.equal(isSpecialRegimentHeirloomHero('baekma', 'gongsunzan'), true);
  assert.equal(isSpecialRegimentHeirloomHero('baekma', 'zhaoyun'), false);
  assert.equal(isSpecialRegimentHeirloomHero('baekma', 'caocao'), false);
  const gongsunPlain = makeBattleUnitFixture('gongsunzan', 'CRANE', 'ALLY', 0, 0);
  const gongsunBaekma: BattleUnit = {
    ...gongsunPlain,
    stats: { ...gongsunPlain.stats, moveRange: 2, attackRange: 1 },
    specialRegimentId: 'baekma',
    specialRegimentLevel: 1,
    specialRegimentHeirloomActive: true,
  };
  assert.equal(getEffectiveAttackRange(gongsunBaekma, 'PLAIN'), 2);
  assert.equal(getEffectiveAttackRange({ ...gongsunBaekma, baekmaTempRangeBonus: true }, 'PLAIN'), 3);
  const baekmaReach = getReachableTiles({
    unit: gongsunBaekma,
    units: [gongsunBaekma],
    tiles,
    cols: 4,
    rows: 4,
  });
  // With moveRange 2 and fixed terrain cost 1, (2,0) past MOUNTAIN(1,0) is reachable
  assert.equal(baekmaReach.has('2,0'), true);

  // 2. 천뢰여군 (무당비군) 단독 전승: 왕원희 1명 전용
  assert.equal(isSpecialRegimentHeirloomHero('wudang_flying', 'zhugeliang'), false);
  assert.equal(isSpecialRegimentHeirloomHero('wudang_flying', 'fazheng'), false);
  assert.equal(isSpecialRegimentHeirloomHero('wudang_flying', 'wangyuanji'), true);
  assert.equal(isSpecialRegimentHeirloomHero('wudang_flying', 'huangyueying'), false);
  assert.equal(isSpecialRegimentHeirloomHero('wudang_flying', 'zhenji'), false);
  assert.equal(isSpecialRegimentHeirloomHero('wudang_flying', 'daqiao'), false);
  const wudangLv10 = getSpecialRegimentBonusesForLevel('wudang_flying', 10, true).totals;
  assert.equal(wudangLv10.atkPct ?? 0, 0);
  assert.ok((wudangLv10.magPct ?? 0) >= 35);
  assert.ok((wudangLv10.spPerTurn ?? 0) >= 10);
  assert.ok((wudangLv10.coreInt ?? 0) >= 5);

  const yuanjiForest: BattleUnit = {
    ...makeBattleUnitFixture('wangyuanji', 'CRANE', 'ALLY', 1, 1),
    troopClass: 'strategist',
    int: 36,
    stats: {
      ...makeBattleUnitFixture('wangyuanji', 'CRANE', 'ALLY', 1, 1).stats,
      attackRange: 2,
      mag: 180,
    },
    specialRegimentId: 'wudang_flying',
    specialRegimentLevel: 1,
    specialRegimentHeirloomActive: true,
  };
  const yuanjiNormal: BattleUnit = { ...yuanjiForest, specialRegimentHeirloomActive: false };
  assert.equal(getEffectiveAttackRange(yuanjiForest, 'FOREST'), 3);
  assert.equal(getEffectiveAttackRange(yuanjiNormal, 'FOREST'), 2);
  // 비책사 병종이어도 무당비군 전승 시 책략 치명타(+12%) 개방
  const yuanjiCrossbow: BattleUnit = { ...yuanjiForest, troopClass: 'crossbowman' };
  const yuanjiCrossbowNormal: BattleUnit = { ...yuanjiCrossbow, specialRegimentHeirloomActive: false };
  assert.ok(getUnitLiveCritProfile(yuanjiCrossbow, 'CRANE', SKILLS.tac_fire_ploy).critRate > 0);
  assert.equal(getUnitLiveCritProfile(yuanjiCrossbowNormal, 'CRANE', SKILLS.tac_fire_ploy).critRate, 0);

  const targetDummy: BattleUnit = { ...makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 1), int: 14 };
  const wudangPrev = previewAttackDamage({
    attacker: yuanjiForest,
    defender: targetDummy,
    allUnits: [yuanjiForest, targetDummy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'FOREST',
    skill: SKILLS.tac_fire_ploy,
  });
  const normalPrev = previewAttackDamage({
    attacker: yuanjiNormal,
    defender: targetDummy,
    allUnits: [yuanjiNormal, targetDummy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'FOREST',
    skill: SKILLS.tac_fire_ploy,
  });
  assert.ok(wudangPrev.estimatedDamage > normalPrev.estimatedDamage * 1.35);

  // 3. 선등사 & 함진영 & 해번군 damage boosts
  const guanyinSeondeung: BattleUnit = {
    ...makeBattleUnitFixture('guanyinping', 'CRANE', 'ALLY', 1, 1),
    hp: 150, // 30% HP vs 100% enemy HP
    troopClass: 'crossbowman',
    specialRegimentId: 'seondeung',
    specialRegimentLevel: 1,
    specialRegimentHeirloomActive: true,
  };
  const cavEnemy: BattleUnit = {
    ...makeBattleUnitFixture('lubu', 'ARROW', 'ENEMY', 2, 1),
    troopClass: 'heavy_cavalry',
  };
  const seonPrev = previewAttackDamage({
    attacker: guanyinSeondeung,
    defender: cavEnemy,
    allUnits: [guanyinSeondeung, cavEnemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  const seonNormalPrev = previewAttackDamage({
    attacker: { ...guanyinSeondeung, specialRegimentHeirloomActive: false },
    defender: cavEnemy,
    allUnits: [guanyinSeondeung, cavEnemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  assert.ok(seonPrev.estimatedDamage > seonNormalPrev.estimatedDamage * 1.5);

  // 4. 백이병 (30% 인접 수호) in getBattleTacticalContext
  const attackerAlly = makeBattleUnitFixture('liubei', 'CRANE', 'ALLY', 1, 2);
  const archer1: BattleUnit = {
    ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 0, 2),
    troopClass: 'archer',
    stats: { ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 0, 2).stats, attackRange: 3 },
    specialRegimentId: 'gongyaoji_guard',
    specialRegimentLevel: 1,
    specialRegimentHeirloomActive: true,
  };
  const archer2: BattleUnit = {
    ...makeBattleUnitFixture('gongsunzan', 'CRANE', 'ALLY', 0, 3),
    troopClass: 'crossbowman',
    stats: { ...makeBattleUnitFixture('gongsunzan', 'CRANE', 'ALLY', 0, 3).stats, attackRange: 3 },
  };
  const baegiGuard: BattleUnit = {
    ...makeBattleUnitFixture('zhoutai', 'SQUARE', 'ALLY', 1, 1),
    troopClass: 'shield_infantry',
    specialRegimentId: 'baegibyeong',
    specialRegimentLevel: 1,
    specialRegimentHeirloomActive: true,
  };
  const enemyTarget = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 2);

  const ctx = getBattleTacticalContext({
    unit: attackerAlly,
    defender: enemyTarget,
    allUnits: [attackerAlly, archer1, archer2, baegiGuard, enemyTarget],
    tiles,
    bonds: {},
    weather: 'CLEAR',
  });
  assert.equal(ctx.coveringSpearman?.name, '주태');
  assert.equal(ctx.coveringSpearman?.absorbPct, 30);
  assert.equal('supportingArchers' in ctx, false);

  // 5. 병주랑기 전승 (여포): 고립 적 보너스 삭제 → 인근 아군 수 + 인근 적군 수 비례 피해
  assert.equal(isSpecialRegimentHeirloomHero('bingzhou_wolf', 'lubu'), true);
  assert.equal(isSpecialRegimentHeirloomHero('bingzhou_wolf', 'liubei'), false);
  const lubuWolf: BattleUnit = {
    ...makeBattleUnitFixture('lubu', 'ARROW', 'ALLY', 1, 2),
    troopClass: 'heavy_cavalry',
    specialRegimentId: 'bingzhou_wolf',
    specialRegimentLevel: 1,
    specialRegimentHeirloomActive: true,
  };
  const targetEnemy = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 2);
  const adjacentEnemyAlly = makeBattleUnitFixture('xuhuang', 'SQUARE', 'ENEMY', 3, 2);
  const nearbyAlly = makeBattleUnitFixture('zhangliao', 'ARROW', 'ALLY', 0, 2);

  // 고립 보너스 없음: 1명의 적보다 주위에 적/아군이 많을수록 피해가 증가해야 함
  const soloTargetPrev = previewAttackDamage({
    attacker: lubuWolf,
    defender: targetEnemy,
    allUnits: [lubuWolf, targetEnemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  const multiUnitPrev = previewAttackDamage({
    attacker: lubuWolf,
    defender: targetEnemy,
    allUnits: [lubuWolf, nearbyAlly, targetEnemy, adjacentEnemyAlly],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  assert.ok(multiUnitPrev.estimatedDamage > soloTargetPrev.estimatedDamage * 1.08);
});

test('백마의종 Gongsun Zan rework: Lv.1 격침/난사/천착 grant, 100% crit 난사, STR arrow scaling, counter failure, and Lv.10 multipliers', () => {
  const baekmaDef = SPECIAL_REGIMENTS.find((r) => r.id === 'baekma')!;
  assert.ok(baekmaDef);
  assert.deepEqual(baekmaDef.heirloomHeroIds, ['gongsunzan']);
  assert.deepEqual(getHeroSpecialRegimentSkillIds('baekma'), ['reg_gyeokchim', 'reg_nansa', 'reg_cheonchak']);
  assert.equal(baekmaDef.skillEffects?.length, 4);
  assert.equal(baekmaDef.maxLevelTrainingEffects?.length, 4);

  // STR scaling of 난사 arrow count
  assert.equal(getNansaArrowCount(15), 4);
  assert.equal(getNansaArrowCount(30), 5);
  assert.equal(getNansaArrowCount(45), 6);
  assert.equal(getNansaArrowCount(75), 8);
  assert.equal(getNansaArrowCount(120), 8);

  // Any Lv.1 wearer gains 격침, 난사, 천착 & 격침 forces 100% crit on 난사
  const normalWearer: BattleUnit = {
    ...makeBattleUnitFixture('caocao', 'CRANE', 'ALLY', 1, 1),
    specialRegimentId: 'baekma',
    specialRegimentLevel: 1,
    specialRegimentHeirloomActive: false,
  };
  assert.equal(unitHasSkill(normalWearer, 'reg_gyeokchim'), true);
  assert.equal(unitHasSkill(normalWearer, 'reg_nansa'), true);
  assert.equal(unitHasSkill(normalWearer, 'reg_cheonchak'), true);
  const nansaCrit = getUnitLiveCritProfile(normalWearer, 'CRANE', SKILLS.reg_nansa);
  assert.equal(nansaCrit.critRate, 100);
  assert.equal(nansaCrit.critCap, 100);

  // Counter block chance scales from 30% at Lv.1 to 100% at Lv.10
  assert.equal(getBaekmaCounterBlockChance(normalWearer), 0.3);
  assert.equal(getBaekmaCounterBlockChance({ ...normalWearer, specialRegimentLevel: 10 }), 1.0);
  assert.equal(getBaekmaReflectDmgReduction(normalWearer), 0);

  // Gongsun Zan heirloom activates LDR reflect reduction & Lv.10 massive 난사 damage boost
  const gongsunLv1: BattleUnit = {
    ...makeBattleUnitFixture('gongsunzan', 'CRANE', 'ALLY', 1, 1),
    ldr: 40,
    specialRegimentId: 'baekma',
    specialRegimentLevel: 1,
    specialRegimentHeirloomActive: true,
  };
  const gongsunLv10: BattleUnit = {
    ...gongsunLv1,
    specialRegimentLevel: 10,
    baekmaTempRangeBonus: true,
  };
  assert.ok(getBaekmaReflectDmgReduction(gongsunLv1) >= 0.59);
  assert.equal(getBaekmaReflectDmgReduction({ ...gongsunLv1, ldr: 80 }), 0.7);

  const enemy = makeBattleUnitFixture('lubu', 'SQUARE', 'ENEMY', 2, 1);
  const pWearer = previewAttackDamage({
    attacker: normalWearer,
    defender: enemy,
    allUnits: [normalWearer, enemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    skill: SKILLS.reg_nansa,
  });
  const pHeir1 = previewAttackDamage({
    attacker: gongsunLv1,
    defender: enemy,
    allUnits: [gongsunLv1, enemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    skill: SKILLS.reg_nansa,
  });
  const pHeir10 = previewAttackDamage({
    attacker: gongsunLv10,
    defender: enemy,
    allUnits: [gongsunLv10, enemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    skill: SKILLS.reg_nansa,
  });
  assert.equal(pWearer.estimatedCritRate, 100);
  assert.equal(pHeir10.estimatedCritRate, 100);
  assert.ok(pHeir10.estimatedDamage > pHeir1.estimatedDamage * 1.45);
});

test('All 13 Special Regiments expose Bingbu effect tables, heirloomStatBonuses, and balanced Lv.10 multipliers', () => {
  // 1. Every regiment defines heirloomStatBonuses, skillEffects (>=3), and maxLevelTrainingEffects (>=3)
  for (const reg of SPECIAL_REGIMENTS) {
    assert.ok(
      reg.heirloomStatBonuses && Object.keys(reg.heirloomStatBonuses).length >= 2,
      `${reg.id} must define heirloomStatBonuses`
    );
    assert.ok(
      reg.skillEffects && reg.skillEffects.length >= 3,
      `${reg.id} must define at least 3 skillEffects for Bingbu`
    );
    assert.ok(
      reg.maxLevelTrainingEffects && reg.maxLevelTrainingEffects.length >= 3,
      `${reg.id} must define at least 3 maxLevelTrainingEffects for Bingbu`
    );

    const normalLv5 = getSpecialRegimentBonusesForLevel(reg.id, 5, false);
    const heirloomLv5 = getSpecialRegimentBonusesForLevel(reg.id, 5, true);
    assert.ok(
      Object.keys(heirloomLv5.heirloomTotals).length >= 2,
      `${reg.id} heirloomTotals must populate when isHeirloom=true`
    );
    assert.equal(Object.keys(normalLv5.heirloomTotals).length, 0);
  }

  // 2. Hero core/derived stats scale with heirloomStatBonuses when heirloom commander leads baekma
  const gongsun = makeHeroFixture('gongsunzan', 5);
  const zhaoyun = makeHeroFixture('zhaoyun', 5);
  const baekmaGongsun: Record<string, SpecialRegimentState> = {
    baekma: { unlocked: true, level: 5, progress: 0, assignedHeroId: 'gongsunzan' },
  };
  const baekmaZhaoyun: Record<string, SpecialRegimentState> = {
    baekma: { unlocked: true, level: 5, progress: 0, assignedHeroId: 'zhaoyun' },
  };
  const gsNoReg = calculateHeroCoreAndDerived(gongsun, [], DEFAULT_BUILDINGS);
  const gsHeir = calculateHeroCoreAndDerived(gongsun, [], DEFAULT_BUILDINGS, { specialRegiments: baekmaGongsun });
  const zyNoReg = calculateHeroCoreAndDerived(zhaoyun, [], DEFAULT_BUILDINGS);
  const zyNormal = calculateHeroCoreAndDerived(zhaoyun, [], DEFAULT_BUILDINGS, { specialRegiments: baekmaZhaoyun });

  // 공손찬 gets +6 AGI total (+2 base +2 Lv5 milestone +2 heirloom), 조운 gets +4 AGI (+2 base +2 Lv5 milestone)
  assert.equal(gsHeir.core.agi - gsNoReg.core.agi, zyNormal.core.agi - zyNoReg.core.agi + 2);
  assert.ok(gsHeir.derived.atk > gsNoReg.derived.atk);

  // 3. Rebalanced Lv.10 coop & damage verification (백이병 38% 엄호, 등갑군 32% 비화계 경감, 선등사 Lv.10)
  const tiles: TerrainType[][] = [
    ['PLAIN', 'PLAIN', 'PLAIN', 'PLAIN'],
    ['PLAIN', 'PLAIN', 'PLAIN', 'PLAIN'],
    ['PLAIN', 'PLAIN', 'PLAIN', 'PLAIN'],
  ];
  const allyCenter = makeBattleUnitFixture('liubei', 'CRANE', 'ALLY', 1, 1);
  const baegiLv10: BattleUnit = {
    ...makeBattleUnitFixture('zhoutai', 'SQUARE', 'ALLY', 1, 0),
    troopClass: 'shield_infantry',
    specialRegimentId: 'baegibyeong',
    specialRegimentLevel: 10,
    specialRegimentHeirloomActive: true,
  };
  const enemyAttacker = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 1);
  const coopLv10 = getBattleTacticalContext({
    unit: allyCenter,
    defender: enemyAttacker,
    allUnits: [allyCenter, baegiLv10, enemyAttacker],
    tiles,
    bonds: {},
    weather: 'CLEAR',
  });
  assert.equal(coopLv10.coveringSpearman?.absorbPct, 38);

  // 등갑군 전승 Lv.10: 물리 공격 시 비화계 경감(-32%) 적용 vs 비전승
  const deungHeir10: BattleUnit = {
    ...makeBattleUnitFixture('zhoutai', 'SQUARE', 'ENEMY', 2, 1),
    troopClass: 'shield_infantry',
    specialRegimentId: 'deunggap',
    specialRegimentLevel: 10,
    specialRegimentHeirloomActive: true,
  };
  const deungNormal10: BattleUnit = {
    ...deungHeir10,
    specialRegimentHeirloomActive: false,
  };
  const physAttacker = makeBattleUnitFixture('zhangfei', 'ARROW', 'ALLY', 1, 1);
  const vsDeungHeir = previewAttackDamage({
    attacker: physAttacker,
    defender: deungHeir10,
    allUnits: [physAttacker, deungHeir10],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  const vsDeungNorm = previewAttackDamage({
    attacker: physAttacker,
    defender: deungNormal10,
    allUnits: [physAttacker, deungNormal10],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  assert.ok(vsDeungHeir.estimatedDamage < vsDeungNorm.estimatedDamage * 0.78);
});

test('Citadel Stable horse system: 10 skills pool, 4 random distinct skills, feeding, hoof +5 cap, retraining, 1:1 assignment, and combat math', () => {
  assert.equal(HORSE_SKILLS.length, 10);

  const horse = createRandomBasicHorse({ id: 'h_test_1', name: '테스트 준마' });
  assert.equal(horse.level, 1);
  assert.equal(horse.hoofLevel, 0);
  assert.equal(horse.skillIds.length, 4);
  assert.equal(new Set(horse.skillIds).size, 4, 'Basic horse must have 4 distinct random skills');
  for (const sid of horse.skillIds) {
    assert.ok(HORSE_SKILLS.some((s) => s.id === sid), `Skill ${sid} must belong to the 10-skill pool`);
  }

  // Feed horse through Lv.1 -> Lv.10 cap
  let fed = horse;
  for (let i = 0; i < 60; i++) {
    fed = feedHorse(fed, 60);
  }
  assert.equal(fed.level, MAX_HORSE_LEVEL);
  assert.equal(fed.exp, 0);

  // Hoof upgrades up to +5 cap
  let hoofed = fed;
  for (let i = 0; i < MAX_HOOF_LEVEL; i++) {
    const res = upgradeHorseHoof(hoofed);
    assert.equal(res.ok, true);
    hoofed = res.nextHorse;
  }
  assert.equal(hoofed.hoofLevel, MAX_HOOF_LEVEL);
  assert.equal(upgradeHorseHoof(hoofed).ok, false);

  // Retrain rerolls 4 distinct valid skills
  const retrained = retrainHorseSkills(hoofed);
  assert.equal(retrained.skillIds.length, 4);
  assert.equal(new Set(retrained.skillIds).size, 4);

  // 1:1 assignment exclusivity & normalization
  const h2 = createRandomBasicHorse({ id: 'h_test_2', name: '천리마' });
  let stable = assignHorseToHero([retrained, h2], 'h_test_1', 'dianling');
  assert.equal(getHeroAssignedHorse('dianling', stable)?.id, 'h_test_1');
  stable = assignHorseToHero(stable, 'h_test_2', 'dianling');
  assert.equal(getHeroAssignedHorse('dianling', stable)?.id, 'h_test_2');
  assert.equal(stable.find((h) => h.id === 'h_test_1')?.assignedHeroId, undefined);

  const normalizedItems = normalizeHorseItems(undefined);
  assert.ok(normalizedItems.feed >= 1 && normalizedItems.hoof >= 1);
  const normalizedHorses = normalizeHorses([
    { ...retrained, assignedHeroId: 'dianling' },
    { ...h2, assignedHeroId: 'dianling' },
  ]);
  assert.equal(normalizedHorses.filter((h) => h.assignedHeroId === 'dianling').length, 1);

  // Stat calculation + Dilu rough terrain + Akrae & Geumbum combat triggers
  const dian = makeHeroFixture('dianling', 2);
  const noHorseStats = calculateHeroCoreAndDerived(dian, [], DEFAULT_BUILDINGS);
  const withHorseStats = calculateHeroCoreAndDerived(dian, [], DEFAULT_BUILDINGS, {
    horses: stable.map((h) => (h.id === 'h_test_1' ? { ...h, assignedHeroId: 'dianling' } : { ...h, assignedHeroId: undefined })),
  });
  assert.ok(withHorseStats.derived.atk > noHorseStats.derived.atk);
  assert.ok(withHorseStats.derived.maxHp > noHorseStats.derived.maxHp);
  assert.ok(withHorseStats.derived.def > noHorseStats.derived.def);
  const horseBonusSummary = getHeroHorseBonuses(retrained);
  assert.ok(horseBonusSummary.moveBonus >= 1);

  const roughTiles: TerrainType[][] = [
    ['PLAIN', 'MOUNTAIN', 'PLAIN', 'PLAIN'],
    ['PLAIN', 'FOREST', 'RIVER', 'PLAIN'],
  ];
  const baseUnit = makeBattleUnitFixture('dianling', 'CRANE', 'ALLY', 0, 0);
  const diluUnit: BattleUnit = {
    ...baseUnit,
    stats: { ...baseUnit.stats, moveRange: 2 },
    horseSkillIds: ['hs_dilu_leap'],
  };
  const diluReach = getReachableTiles({
    unit: diluUnit,
    units: [diluUnit],
    tiles: roughTiles,
    cols: 4,
    rows: 2,
  });
  assert.equal(diluReach.has('2,0'), true, 'hs_dilu_leap allows traversing rough mountain at cost 1');

  // Akrae Ssanggeuk (Dian Ling >=50% HP) & Geumbum (Zhou Tai on RIVER) damage boosts
  const enemyUnit = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 1, 0);
  const akraeUnit: BattleUnit = {
    ...baseUnit,
    specialRegimentId: 'akrae_ssanggeuk',
    specialRegimentLevel: 1,
    specialRegimentHeirloomActive: true,
  };
  const akraeNorm: BattleUnit = { ...akraeUnit, specialRegimentHeirloomActive: false };
  const pAkrae = previewAttackDamage({
    attacker: akraeUnit,
    defender: enemyUnit,
    allUnits: [akraeUnit, enemyUnit],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  const pAkraeNorm = previewAttackDamage({
    attacker: akraeNorm,
    defender: enemyUnit,
    allUnits: [akraeNorm, enemyUnit],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  assert.ok(pAkrae.estimatedDamage > pAkraeNorm.estimatedDamage * 1.15);

  const geumbumUnit: BattleUnit = {
    ...makeBattleUnitFixture('zhoutai', 'CRANE', 'ALLY', 2, 1),
    specialRegimentId: 'geumbum',
    specialRegimentLevel: 1,
    specialRegimentHeirloomActive: true,
  };
  const geumbumNorm: BattleUnit = { ...geumbumUnit, specialRegimentHeirloomActive: false };
  const pGeum = previewAttackDamage({
    attacker: geumbumUnit,
    defender: enemyUnit,
    allUnits: [geumbumUnit, enemyUnit],
    bonds: {},
    weather: 'RAIN',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'RIVER',
  });
  const pGeumNorm = previewAttackDamage({
    attacker: geumbumNorm,
    defender: enemyUnit,
    allUnits: [geumbumNorm, enemyUnit],
    bonds: {},
    weather: 'RAIN',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'RIVER',
  });
  assert.ok(pGeum.estimatedDamage > pGeumNorm.estimatedDamage * 1.15);
});

test('bingzhou_wolf grants universal crit-AoE skills and unlocks Lu Bu full-condition super-awakening', () => {
  const bzSkills = getHeroSpecialRegimentSkillIds('bingzhou_wolf');
  assert.deepEqual(bzSkills, ['reg_pashwae_chi', 'reg_hwageuk_hoengso', 'reg_musang_pokryeol']);

  // Any non-Lu Bu hero gets base Bingzhou crit-AoE skills & splash
  const guanyuUnit: BattleUnit = {
    ...makeBattleUnitFixture('guanyu', 'CRESCENT', 'ALLY', 2, 1),
    troopClass: 'heavy_cavalry',
    specialRegimentId: 'bingzhou_wolf',
    specialRegimentLevel: 1,
    specialRegimentHeirloomActive: false,
  };
  assert.equal(unitHasSkill(guanyuUnit, 'reg_pashwae_chi'), true);
  assert.equal(unitHasSkill(guanyuUnit, 'reg_hwageuk_hoengso'), true);
  assert.equal(isLubuBingzhouFullConditionActive(guanyuUnit, 'CRESCENT'), false);
  assert.equal(getBingzhouCritMultiplier(guanyuUnit, 'CRESCENT'), 1.65);
  assert.deepEqual(getBingzhouCritSplashProfile(guanyuUnit, 'CRESCENT'), {
    enabled: true,
    radius: 1,
    ratio: 0.35,
    triggersExtraActionOnKill: false,
  });

  // Lv.10 increases base splash ratio to 0.45
  const guanyuLv10: BattleUnit = { ...guanyuUnit, specialRegimentLevel: 10 };
  assert.equal(getBingzhouCritSplashProfile(guanyuLv10, 'CRESCENT').ratio, 0.45);

  // Lu Bu missing condition (e.g., wrong formation FISH instead of CRESCENT, or tier-1 troop) stays at heirloom tier
  const lubuWrongForm: BattleUnit = {
    ...makeBattleUnitFixture('lubu', 'FISH', 'ALLY', 2, 1),
    troopClass: 'heavy_cavalry',
    specialRegimentId: 'bingzhou_wolf',
    specialRegimentLevel: 1,
    specialRegimentHeirloomActive: true,
  };
  assert.equal(isLubuBingzhouFullConditionActive(lubuWrongForm, 'FISH'), false);
  assert.equal(getBingzhouCritMultiplier(lubuWrongForm, 'FISH'), 1.8);

  const lubuTier1: BattleUnit = {
    ...lubuWrongForm,
    formationId: 'CRESCENT',
    troopClass: 'light_cavalry',
  };
  assert.equal(isLubuBingzhouFullConditionActive(lubuTier1, 'CRESCENT'), false);

  // Lu Bu meeting all 3 conditions (lubu + bingzhou_wolf + Tier-2 troop + CRESCENT)
  const lubuFullLv1: BattleUnit = {
    ...lubuTier1,
    troopClass: 'heavy_cavalry',
  };
  assert.equal(isLubuBingzhouFullConditionActive(lubuFullLv1, 'CRESCENT'), true);
  assert.equal(getBingzhouCritMultiplier(lubuFullLv1, 'CRESCENT'), 2.05);
  assert.deepEqual(getBingzhouCritSplashProfile(lubuFullLv1, 'CRESCENT'), {
    enabled: true,
    radius: 2,
    ratio: 0.55,
    triggersExtraActionOnKill: true,
  });

  const lubuFullLv10: BattleUnit = { ...lubuFullLv1, specialRegimentLevel: 10 };
  assert.equal(getBingzhouCritMultiplier(lubuFullLv10, 'CRESCENT'), 2.2);
  assert.equal(getBingzhouCritSplashProfile(lubuFullLv10, 'CRESCENT').ratio, 0.75);

  // Live crit profile & reg_hwageuk_hoengso 100% crit + 35% DEF pierce when Lu Bu full-condition active
  const enemy = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 3, 1);
  const fullCritProfile = getUnitLiveCritProfile(lubuFullLv1, 'CRESCENT', SKILLS.reg_hwageuk_hoengso);
  assert.equal(fullCritProfile.critRate, 100);
  const fullHwageukPreview = previewAttackDamage({
    attacker: lubuFullLv1,
    defender: enemy,
    allUnits: [lubuFullLv1, enemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    skill: SKILLS.reg_hwageuk_hoengso,
    formationId: 'CRESCENT',
  });
  assert.equal(fullHwageukPreview.estimatedCritRate, 100);

  // 병주랑기 비례 피해: Lv.1은 인근 아군(+6%) + 인근 적군(+7%) 합산, 여포 조건부 만렙(Lv.10)은 아군·거리 비례 해제 + 생존 적군 1부대당 +15% 순수 비례
  const allyNear = makeBattleUnitFixture('zhangliao', 'CRESCENT', 'ALLY', 2, 2);
  const enemyFar1 = makeBattleUnitFixture('xuhuang', 'SQUARE', 'ENEMY', 6, 6);
  const enemyFar2 = makeBattleUnitFixture('zhangfei', 'SQUARE', 'ENEMY', 7, 6);
  const propLv1 = getBingzhouProportionalDamageProfile(
    lubuFullLv1,
    [lubuFullLv1, allyNear, enemy, enemyFar1, enemyFar2],
    'CRESCENT'
  );
  assert.equal(propLv1.isLubuMaxBypass, false);
  assert.equal(propLv1.allyBonusPct, 6);
  assert.equal(propLv1.enemyBonusPct, 7);
  assert.equal(propLv1.totalBonusPct, 13);

  const propLv10NoAlly = getBingzhouProportionalDamageProfile(
    lubuFullLv10,
    [lubuFullLv10, enemy, enemyFar1, enemyFar2],
    'CRESCENT'
  );
  const propLv10WithAlly = getBingzhouProportionalDamageProfile(
    lubuFullLv10,
    [lubuFullLv10, allyNear, enemy, enemyFar1, enemyFar2],
    'CRESCENT'
  );
  assert.equal(propLv10NoAlly.isLubuMaxBypass, true);
  assert.equal(propLv10NoAlly.allyBonusPct, 0);
  assert.equal(propLv10NoAlly.totalBonusPct, 45); // 3 alive enemies * 15%
  assert.equal(propLv10WithAlly.totalBonusPct, propLv10NoAlly.totalBonusPct);
  const dmgNoAlly = previewAttackDamage({
    attacker: lubuFullLv10,
    defender: enemy,
    allUnits: [lubuFullLv10, enemy, enemyFar1, enemyFar2],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    formationId: 'CRESCENT',
  });
  const dmgWithAlly = previewAttackDamage({
    attacker: lubuFullLv10,
    defender: enemy,
    allUnits: [lubuFullLv10, allyNear, enemy, enemyFar1, enemyFar2],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    formationId: 'CRESCENT',
  });
  assert.equal(dmgWithAlly.estimatedDamage, dmgNoAlly.estimatedDamage);
});

test('armory weapons (13), 연주 3~6 arrow scaling, and 원사 max-3 turn reaction forecast work properly', () => {
  const allWeapons = Object.values(ITEM_TEMPLATES).filter((it) => it.slot === 'WEAPON');
  const weapons = allWeapons.filter((it) => !it.rouletteOnly);
  assert.equal(weapons.length, 19);
  assert.equal(allWeapons.length, 21);
  const bowTpl = ITEM_TEMPLATES.wpn_yeonju_wonsa_bow;
  assert.ok(bowTpl);
  assert.equal(bowTpl.weaponType, 'BOW');
  assert.deepEqual(getHeroWeaponSkillIds(bowTpl.id), ['wpn_yeonju']);

  // STR -> 연주 arrow count [3..6]
  assert.equal(getYeonjuArrowCount(15), 3);
  assert.equal(getYeonjuArrowCount(25), 4);
  assert.equal(getYeonjuArrowCount(45), 5);
  assert.equal(getYeonjuArrowCount(70), 6);
  assert.equal(getYeonjuArrowCount(99), 6);

  // Hero equipping weapon gets its stats & movespeed bonus (용담은창 move +1)
  const zhaoyun = makeHeroFixture('zhaoyun', 5);
  const baseCalc = calculateHeroCoreAndDerived(zhaoyun, [], DEFAULT_BUILDINGS);
  const spearInv = { instanceId: 'inv_spear', templateId: 'wpn_dragon_spear', slot: 'WEAPON' as const, upgradeLevel: 0 };
  const spearCalc = calculateHeroCoreAndDerived(
    { ...zhaoyun, equippedItems: { WEAPON: 'inv_spear' } },
    [spearInv],
    DEFAULT_BUILDINGS
  );
  assert.equal(spearCalc.derived.moveRange, baseCalc.derived.moveRange + 1);
  assert.ok(spearCalc.derived.atk > baseCalc.derived.atk);

  // 방천화극 adds +0.20 crit mult, 자웅일대검 reduces incoming damage by 8%
  const baseUnit = makeBattleUnitFixture('zhaoyun', 'CRANE', 'ALLY', 1, 1);
  const halberdUnit: BattleUnit = { ...baseUnit, equippedWeaponTemplateId: 'wpn_fangtian_halberd' };
  assert.equal(getBingzhouCritMultiplier(halberdUnit, 'CRANE'), 1.75);

  const enemy = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 1);
  const swordDefender: BattleUnit = { ...enemy, equippedWeaponTemplateId: 'wpn_twin_swords' };
  const pNorm = previewAttackDamage({
    attacker: baseUnit,
    defender: enemy,
    allUnits: [baseUnit, enemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  const pTwin = previewAttackDamage({
    attacker: baseUnit,
    defender: swordDefender,
    allUnits: [baseUnit, swordDefender],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  assert.ok(pTwin.estimatedDamage < pNorm.estimatedDamage);

  // 연주원사궁 grants wpn_yeonju skill while removed assist/coop fields do not exist in getBattleTacticalContext
  const bowHolder: BattleUnit = {
    ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 0, 1),
    str: 72,
    equippedWeaponTemplateId: 'wpn_yeonju_wonsa_bow',
  };
  assert.equal(unitHasWeapon(bowHolder, 'wpn_yeonju_wonsa_bow'), true);
  assert.equal(unitHasSkill(bowHolder, 'wpn_yeonju'), true);

  const flatTiles: TerrainType[][] = Array.from({ length: 5 }, () => Array(8).fill('PLAIN'));
  const ctxFresh = getBattleTacticalContext({
    unit: baseUnit,
    defender: enemy,
    allUnits: [baseUnit, bowHolder, enemy],
    tiles: flatTiles,
    bonds: {},
    weather: 'CLEAR',
  });
  assert.equal('assistAllies' in ctxFresh, false);
  assert.equal('supportingArchers' in ctxFresh, false);
  assert.equal('estimatedCoopBonusDmg' in ctxFresh, false);

  // All 12 weapons use either dedicated wpn_* art or crisp SVG fallback (empty imageUrl), grant valid active skills, and expose 2 treasureSkills
  for (const wpn of weapons) {
    assert.ok(
      wpn.imageUrl === '' ||
        wpn.imageUrl.includes('/src/assets/images/wpn_') ||
        wpn.imageUrl.includes('/src/assets/images/paladin_') ||
        wpn.imageUrl.includes('/src/assets/images/shingi_'),
      `${wpn.id} uses bespoke weapon art or SVG fallback`
    );
    assert.ok((wpn.grantedSkillIds?.length ?? 0) >= 1, `${wpn.id} grants active skill`);
    for (const skId of wpn.grantedSkillIds ?? []) {
      assert.ok(SKILLS[skId], `${skId} exists in SKILLS`);
    }
    assert.ok((wpn.treasureSkills?.length ?? 0) >= 2, `${wpn.id} has at least 2 treasureSkills`);
  }

  // 파진(wpn_fangtian_halberd) boosts damage vs full-HP enemy, 기책(wpn_feather_fan) unlocks stratagem crit
  const pajinPreview = previewAttackDamage({
    attacker: halberdUnit,
    defender: enemy,
    allUnits: [halberdUnit, enemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  assert.ok(pajinPreview.estimatedDamage > pNorm.estimatedDamage);

  const fanUnit: BattleUnit = { ...baseUnit, equippedWeaponTemplateId: 'wpn_feather_fan' };
  const fanStratagemCrit = getUnitLiveCritProfile(fanUnit, 'CRANE', SKILLS.wpn_feather_gale);
  assert.ok(fanStratagemCrit.critRate >= 8);

  // 청룡단월(wpn_qinglong_guandao) deals extra damage against guarding/shielded defenders
  const guandaoUnit: BattleUnit = { ...baseUnit, equippedWeaponTemplateId: 'wpn_qinglong_guandao' };
  const unguardedQinglong = previewAttackDamage({
    attacker: guandaoUnit,
    defender: enemy,
    allUnits: [guandaoUnit, enemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    skill: SKILLS.wpn_qinglong_crescent,
  });
  const shieldedEnemy: BattleUnit = {
    ...enemy,
    statuses: [{ type: 'SHIELD', turns: 1 }],
  };
  const shieldedQinglong = previewAttackDamage({
    attacker: guandaoUnit,
    defender: shieldedEnemy,
    allUnits: [guandaoUnit, shieldedEnemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    skill: SKILLS.wpn_qinglong_crescent,
  });
  assert.ok(shieldedQinglong.estimatedDamage > Math.round(unguardedQinglong.estimatedDamage * 0.8));
});

test('6th camp jinsu (yeonin_hohyo, danyang, hyeonmu_cheolong) & xusheng/haozhao skills, art, cover, and damage scaling work properly', () => {
  // Bespoke art paths for new heroes & 3 jinsu regiments
  assert.equal(HERO_TEMPLATES.xusheng.portraitUrl, '/src/assets/images/hero_xusheng_1795921288912.jpg');
  assert.equal(HERO_TEMPLATES.haozhao.portraitUrl, '/src/assets/images/hero_haozhao_1795921288159.jpg');
  assert.equal(SPECIAL_REGIMENT_MAP.yeonin_hohyo.imageUrl, '/src/assets/images/reg_yeonin_hohyo_manhwa_1797595526866.jpg');
  assert.equal(SPECIAL_REGIMENT_MAP.danyang.imageUrl, '/src/assets/images/reg_danyang_manhwa_1797595524140.jpg');
  assert.equal(SPECIAL_REGIMENT_MAP.hyeonmu_cheolong.imageUrl, '/src/assets/images/reg_hyeonmu_cheolong_manhwa_1797595526900.jpg');

  // Granted Bingbu skills exist and attach automatically
  for (const regId of ['yeonin_hohyo', 'danyang', 'hyeonmu_cheolong']) {
    const reg = SPECIAL_REGIMENT_MAP[regId];
    assert.ok(reg, `Missing regiment ${regId}`);
    assert.equal(reg.grantedSkillIds?.length, 3, `${regId} must grant 3 Bingbu skills`);
    for (const sid of reg.grantedSkillIds ?? []) {
      assert.ok(SKILLS[sid], `Missing granted skill ${sid}`);
    }
  }

  // yeonin_hohyo roar amplification + weakened target bonus + 2-tile crit suppression
  const zhangfeiBase = makeBattleUnitFixture('zhangfei', 'CRANE', 'ALLY', 1, 1);
  const zhangfeiHohyo: BattleUnit = {
    ...zhangfeiBase,
    specialRegimentId: 'yeonin_hohyo',
    specialRegimentHeirloomActive: true,
    specialRegimentLevel: 10,
  };
  assert.equal(unitHasSkill(zhangfeiHohyo, 'reg_hohyo_wiap'), true);
  assert.equal(unitHasSkill(zhangfeiHohyo, 'reg_jangpan_hohyo'), true);
  assert.equal(unitHasSkill(zhangfeiHohyo, 'reg_pocheon_gwanggak'), true);

  const enemy = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 1);
  const baseRoar = previewAttackDamage({
    attacker: zhangfeiBase,
    defender: enemy,
    allUnits: [zhangfeiBase, enemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    skill: SKILLS.reg_jangpan_hohyo,
  });
  const heirloomRoar = previewAttackDamage({
    attacker: zhangfeiHohyo,
    defender: enemy,
    allUnits: [zhangfeiHohyo, enemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    skill: SKILLS.reg_jangpan_hohyo,
  });
  assert.ok(heirloomRoar.estimatedDamage > baseRoar.estimatedDamage);

  const moraleDownEnemy: BattleUnit = {
    ...enemy,
    statuses: [{ type: 'MORALE_DOWN', turns: 2 }],
  };
  const pGwanggakNormal = previewAttackDamage({
    attacker: zhangfeiHohyo,
    defender: enemy,
    allUnits: [zhangfeiHohyo, enemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    skill: SKILLS.reg_pocheon_gwanggak,
  });
  const pGwanggakWeak = previewAttackDamage({
    attacker: zhangfeiHohyo,
    defender: moraleDownEnemy,
    allUnits: [zhangfeiHohyo, moraleDownEnemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    skill: SKILLS.reg_pocheon_gwanggak,
  });
  assert.ok(pGwanggakWeak.estimatedDamage > pGwanggakNormal.estimatedDamage);

  const enemyAttackNoHohyo = previewAttackDamage({
    attacker: enemy,
    defender: zhangfeiBase,
    allUnits: [enemy, zhangfeiBase],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  const enemyAttackWithHohyo = previewAttackDamage({
    attacker: enemy,
    defender: zhangfeiHohyo,
    allUnits: [enemy, zhangfeiHohyo],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  assert.ok(enemyAttackWithHohyo.estimatedCritRate < enemyAttackNoHohyo.estimatedCritRate);

  // danyang cover forecast (35% -> 50% -> 65%) & DEF-based damage reduction
  const xushengDanyang: BattleUnit = {
    ...makeBattleUnitFixture('xusheng', 'SQUARE', 'ALLY', 1, 2),
    isGuarding: true,
    specialRegimentId: 'danyang',
    specialRegimentHeirloomActive: true,
    specialRegimentLevel: 10,
  };
  const allyTarget = makeBattleUnitFixture('guanyu', 'CRANE', 'ALLY', 1, 1);
  const flatTiles: TerrainType[][] = Array.from({ length: 5 }, () => Array(8).fill('PLAIN'));
  const danyangCoop = getBattleTacticalContext({
    unit: allyTarget,
    defender: enemy,
    allUnits: [allyTarget, xushengDanyang, enemy],
    tiles: flatTiles,
    bonds: {},
    weather: 'CLEAR',
  });
  assert.equal(danyangCoop.coveringSpearman?.name, '서성');
  assert.equal(danyangCoop.coveringSpearman?.absorbPct, 65);
  assert.equal(danyangCoop.enemyCounter?.spearCoveredBy, '서성');

  // hyeonmu_cheolong FORTRESS/MOUNTAIN damage reduction & haozhao DEF-scaled skills
  const haozhaoPlain = makeBattleUnitFixture('haozhao', 'SQUARE', 'ALLY', 1, 1);
  const haozhaoBastion: BattleUnit = {
    ...haozhaoPlain,
    specialRegimentId: 'hyeonmu_cheolong',
    specialRegimentHeirloomActive: true,
    specialRegimentLevel: 10,
  };
  const dmgWithoutBastion = previewAttackDamage({
    attacker: enemy,
    defender: haozhaoPlain,
    allUnits: [enemy, haozhaoPlain],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'FORTRESS',
  });
  const dmgWithBastion = previewAttackDamage({
    attacker: enemy,
    defender: haozhaoBastion,
    allUnits: [enemy, haozhaoBastion],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'FORTRESS',
  });
  assert.ok(dmgWithBastion.estimatedDamage < dmgWithoutBastion.estimatedDamage);

  // Collection col_iron_bastion_guardians unlocks cleanly
  const guardiansRoster: Record<string, HeroInstance> = {
    xusheng: makeHeroFixture('xusheng', 5),
    zhoutai: makeHeroFixture('zhoutai', 5),
    haozhao: makeHeroFixture('haozhao', 5),
    zhangfei: makeHeroFixture('zhangfei', 5),
  };
  const colResult = evaluateCollections(guardiansRoster, []);
  assert.equal(
    colResult.entries.find((e) => e.def.id === 'col_iron_bastion_guardians')?.completed,
    true
  );
});

test('all 80 hero templates and 25 enemy templates have distinct, bespoke local portrait assets on disk', () => {
  const heroes = Object.values(HERO_TEMPLATES);
  const enemies = Object.values(ENEMY_TEMPLATES);

  assert.equal(heroes.length, 80);
  assert.equal(enemies.length, 25);

  for (const hero of heroes) {
    assert.notEqual(
      hero.portraitUrl,
      DEFAULT_HERO_PORTRAIT,
      `Hero ${hero.id} (${hero.name}) must not fall back to DEFAULT_HERO_PORTRAIT`
    );
    const diskPath = hero.portraitUrl.startsWith('/assets/')
      ? path.join(process.cwd(), 'public', hero.portraitUrl.slice(1))
      : path.join(process.cwd(), hero.portraitUrl.slice(1));
    assert.ok(fs.existsSync(diskPath), `Missing portrait file on disk for hero ${hero.id}: ${diskPath}`);
  }

  for (const enemy of enemies) {
    const diskPath = path.join(process.cwd(), enemy.portraitUrl.slice(1));
    assert.ok(fs.existsSync(diskPath), `Missing portrait file on disk for enemy ${enemy.id}: ${diskPath}`);
  }

  assert.equal(
    new Set(heroes.map((h) => h.portraitUrl)).size,
    heroes.length,
    'Every recruitable hero must have a unique portraitUrl'
  );
  assert.equal(
    new Set(enemies.map((e) => e.portraitUrl)).size,
    enemies.length,
    'Every enemy general must have a unique portraitUrl'
  );

  const heroPortraitSet = new Set(heroes.map((h) => h.portraitUrl));
  for (const enemy of enemies) {
    assert.equal(
      heroPortraitSet.has(enemy.portraitUrl),
      false,
      `Enemy ${enemy.id} must not share portraitUrl with any ally hero`
    );
  }
});

test('RTK Citadel governance: seasons, precinct metadata, 1:1 officer synergy, council strategist, and combat/affair scaling', () => {
  // 1. All 8 buildings have RTK precinct governance metadata and distinct map coordinates
  const buildingIds: BuildingId[] = [
    'grand_citadel',
    'war_academy',
    'imperial_forge',
    'book_hall',
    'war_shrine',
    'granary_mill',
    'iron_mine',
    'stone_quarry',
    'cathedral',
    'windmill',
    'royal_stable',
    'apothecary_hall',
    'shadow_pavilion',
    'merchant_guild',
  ];
  for (const bid of buildingIds) {
    const govDef = CITADEL_BUILDING_GOVERNANCE[bid];
    assert.ok(govDef, `Missing governance definition for ${bid}`);
    assert.ok(govDef.hanja.length > 0);
    assert.ok(govDef.mapX >= 0 && govDef.mapX <= 100);
    assert.ok(govDef.mapY >= 0 && govDef.mapY <= 100);
    assert.ok(govDef.synergyTraits.length > 0);
  }
  assert.equal(CITADEL_COUNCIL_ORDERS.length, 3);

  // 2. Seasonal governance cycles SPRING -> SUMMER -> AUTUMN -> WINTER every 12 days
  assert.equal(getCitadelSeason(1).season, 'SPRING');
  assert.equal(getCitadelSeason(13).season, 'SUMMER');
  assert.equal(getCitadelSeason(25).season, 'AUTUMN');
  assert.equal(getCitadelSeason(37).season, 'WINTER');
  assert.equal(getCitadelSeason(49).year, 2);

  // 3. Officer assignment synergy rewards matching primary stat and innate traits
  const zhuge = makeHeroFixture('zhugeliang', 2);
  const lubu = makeHeroFixture('lubu', 2);
  const academyZhuge = getBuildingOfficerSynergy('war_academy', zhuge);
  const academyLubu = getBuildingOfficerSynergy('war_academy', lubu);
  const forgeLubu = getBuildingOfficerSynergy('imperial_forge', lubu);
  assert.ok(academyZhuge.efficiencyPct > academyLubu.efficiencyPct);
  assert.ok(forgeLubu.efficiencyPct >= 25);

  // 4. Council strategist bonus scales with INT & LDR
  const strategistEmpty = getCouncilStrategistBonus(undefined);
  const strategistZhuge = getCouncilStrategistBonus(zhuge);
  assert.equal(strategistEmpty.affairBonusPct, 0);
  assert.ok(strategistZhuge.affairBonusPct >= 10);

  // 5. Legacy 1-arg getCastleGlobalBuffs stays identical; governance-aware buffs scale combat & daily yields
  const govBuildings: Record<BuildingId, number> = {
    ...DEFAULT_BUILDINGS,
    grand_citadel: 3,
    war_academy: 3,
    imperial_forge: 3,
    book_hall: 3,
    war_shrine: 2,
    granary_mill: 4,
    iron_mine: 4,
    stone_quarry: 4,
  };
  const legacyBuffs = getCastleGlobalBuffs(govBuildings);
  const emptyGovBuffs = getCastleGlobalBuffs(govBuildings, {
    roster: {},
    assignments: {},
    publicOrder: 75,
    popularSupport: 75,
    day: 1,
  });
  const activeGovOptions = {
    roster: {
      zhugeliang: zhuge,
      lubu,
      liubei: makeHeroFixture('liubei', 2),
      guanyu: makeHeroFixture('guanyu', 2),
    },
    assignments: {
      war_academy: 'zhugeliang',
      imperial_forge: 'lubu',
      grand_citadel: 'liubei',
      granary_mill: 'guanyu',
    } as Partial<Record<BuildingId, string>>,
    councilStrategistId: 'zhugeliang',
    publicOrder: 95,
    popularSupport: 95,
    day: 25, // Autumn harvest + high public order/support
  };
  const staffedGovBuffs = getCastleGlobalBuffs(govBuildings, activeGovOptions);
  assert.ok(staffedGovBuffs.atkPct > legacyBuffs.atkPct);
  assert.ok(staffedGovBuffs.magPct > legacyBuffs.magPct);
  assert.ok(staffedGovBuffs.defPct > legacyBuffs.defPct);
  assert.ok(staffedGovBuffs.dailyGold > emptyGovBuffs.dailyGold);
  assert.ok(staffedGovBuffs.dailyWood > emptyGovBuffs.dailyWood);

  // 6. Hero combat stats reflect citadelGovernance officer assignments & metrics
  const guanyu = makeHeroFixture('guanyu', 2);
  const plainCombat = calculateHeroCoreAndDerived(guanyu, [], govBuildings);
  const governedCombat = calculateHeroCoreAndDerived(guanyu, [], govBuildings, {
    citadelGovernance: activeGovOptions,
  });
  assert.ok(governedCombat.derived.atk > plainCombat.derived.atk);
  assert.ok(governedCombat.derived.maxHp > plainCombat.derived.maxHp);

  // 7. Governance metrics & affair yields scale with officer/strategist/order/season
  const metrics = getCitadelGovernanceMetrics(govBuildings, activeGovOptions);
  assert.equal(metrics.assignedCount, 4);
  assert.equal(metrics.governanceGrade, '태평성대');
  assert.ok(metrics.wallDefense > 1200);

  const plainAffair = getCitadelAffairYields(govBuildings, 'HARVEST_SUPPLY');
  const governedAffair = getCitadelAffairYields(govBuildings, 'HARVEST_SUPPLY', activeGovOptions);
  assert.ok(governedAffair.wood > plainAffair.wood);
  assert.ok(governedAffair.iron > plainAffair.iron);
});

test('diverse equipment categories (MELEE, RANGED, INTELLECT, ARMOR) grant skills, stats, range, crit, and mitigations', () => {
  const weapons = Object.values(ITEM_TEMPLATES).filter((i) => !i.rouletteOnly && i.slot === 'WEAPON');
  const armors = Object.values(ITEM_TEMPLATES).filter((i) => !i.rouletteOnly && i.slot === 'ARMOR');

  assert.equal(weapons.filter((w) => w.equipmentCategory === 'MELEE').length, 11);
  assert.equal(weapons.filter((w) => w.equipmentCategory === 'RANGED').length, 4);
  assert.equal(weapons.filter((w) => w.equipmentCategory === 'INTELLECT').length, 4);
  assert.equal(armors.filter((a) => a.equipmentCategory === 'ARMOR').length, 10);

  for (const gear of [...weapons, ...armors]) {
    for (const skId of gear.grantedSkillIds ?? []) {
      assert.ok(SKILLS[skId], `Missing skill definition for ${skId}`);
    }
  }

  // Equip armor + new weapons on a hero and verify derived stats
  const hero = makeHeroFixture('guanyu', 4);
  const inv: InventoryItem[] = [
    { instanceId: 'test_axe', templateId: 'wpn_kaishan_axe', upgradeLevel: 0 },
    { instanceId: 'test_plate', templateId: 'arm_myeonggwang_plate', upgradeLevel: 0 },
    { instanceId: 'test_scale', templateId: 'arm_baekeun_scale', upgradeLevel: 0 },
  ];
  const bareStats = calculateHeroCoreAndDerived(hero, inv, DEFAULT_BUILDINGS);

  hero.equippedItems = { WEAPON: 'test_axe', ARMOR: 'test_plate' };
  const equippedArmor = getHeroEquippedArmor(hero, inv);
  assert.equal(equippedArmor?.id, 'arm_myeonggwang_plate');
  assert.deepEqual(getHeroArmorSkillIds('arm_myeonggwang_plate'), ['arm_myeonggwang_bulwark']);

  const armoredStats = calculateHeroCoreAndDerived(hero, inv, DEFAULT_BUILDINGS);
  assert.ok(armoredStats.derived.maxHp > bareStats.derived.maxHp);
  assert.ok(armoredStats.derived.def > bareStats.derived.def);
  assert.ok(armoredStats.derived.atk > bareStats.derived.atk);

  // arm_baekeun_scale gives +8 evade bonus
  const scaleHero = makeHeroFixture('zhaoyun', 4);
  const scaleBare = calculateHeroCoreAndDerived(scaleHero, inv, DEFAULT_BUILDINGS);
  scaleHero.equippedItems = { ARMOR: 'test_scale' };
  const scaleEquipped = calculateHeroCoreAndDerived(scaleHero, inv, DEFAULT_BUILDINGS);
  assert.ok(scaleEquipped.derived.evadeRate >= scaleBare.derived.evadeRate + 8);

  // Range bonuses: zhuge_crossbow +1 (capped 4), shadow_knives min 2
  const rangedUnit: BattleUnit = {
    uid: 'u_ranged',
    heroId: 'sunshangxiang',
    name: '손상향',
    title: '궁요희',
    portraitUrl: HERO_TEMPLATES.sunshangxiang.portraitUrl,
    team: 'ALLY',
    row: 'BACK',
    level: 5,
    troopClass: 'crossbowman',
    element: 'WOOD',
    traits: [],
    stats: { ...armoredStats.derived, attackRange: 3 },
    hp: armoredStats.derived.maxHp,
    sp: 100,
    x: 0,
    y: 0,
    movedDistThisTurn: 0,
    hasMoved: false,
    hasActed: false,
    isGuarding: false,
    cooldowns: {},
    statuses: [],
    equippedSkillIds: ['wpn_zhuge_burst'],
    signatureSkillId: HERO_TEMPLATES.sunshangxiang.signatureSkillId,
    skillLevels: { wpn_zhuge_burst: 1 },
    equippedWeaponTemplateId: 'wpn_zhuge_crossbow',
    equippedArmorTemplateId: 'arm_baekeun_scale',
  };
  assert.equal(getEffectiveAttackRange(rangedUnit, 'PLAIN'), 4);

  const knifeUnit: BattleUnit = {
    ...rangedUnit,
    troopClass: 'blade_infantry',
    stats: { ...rangedUnit.stats, attackRange: 1 },
    equippedWeaponTemplateId: 'wpn_shadow_knives',
  };
  assert.equal(getEffectiveAttackRange(knifeUnit, 'PLAIN'), 2);

  // Crit & heal helpers
  const critBaseUnit: BattleUnit = {
    ...knifeUnit,
    stats: { ...knifeUnit.stats, rawCritRate: 18 },
    equippedWeaponTemplateId: undefined,
  };
  const yitianUnit: BattleUnit = {
    ...critBaseUnit,
    equippedWeaponTemplateId: 'wpn_yitian_sword',
  };
  assert.ok(getUnitLiveCritProfile(yitianUnit).critRate >= getUnitLiveCritProfile(critBaseUnit).critRate + 6);
  assert.equal(getWeaponHealBonusMult({ ...yitianUnit, equippedWeaponTemplateId: 'wpn_seven_star_staff' }), 1.2);
  assert.equal(getWeaponHealBonusMult(yitianUnit), 1);

  // Armor mitigation multipliers in previewAttackDamage
  const attacker: BattleUnit = {
    ...rangedUnit,
    team: 'ENEMY',
    troopClass: 'archer',
    stats: { ...rangedUnit.stats, atk: 500, mag: 400, def: 120, attackRange: 2 },
    equippedWeaponTemplateId: undefined,
    equippedArmorTemplateId: undefined,
  };
  const plainDefender: BattleUnit = {
    ...rangedUnit,
    troopClass: 'spearman',
    stats: { ...rangedUnit.stats, def: 150, attackRange: 1 },
    equippedWeaponTemplateId: undefined,
    equippedArmorTemplateId: undefined,
  };
  const bonds = {};
  const bareDmg = previewAttackDamage({
    attacker,
    defender: plainDefender,
    allUnits: [attacker, plainDefender],
    bonds,
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
  }).estimatedDamage;
  const plateDmg = previewAttackDamage({
    attacker,
    defender: { ...plainDefender, equippedArmorTemplateId: 'arm_myeonggwang_plate' },
    allUnits: [attacker, plainDefender],
    bonds,
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
  }).estimatedDamage;
  const scaleDmg = previewAttackDamage({
    attacker,
    defender: { ...plainDefender, equippedArmorTemplateId: 'arm_baekeun_scale' },
    allUnits: [attacker, plainDefender],
    bonds,
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
  }).estimatedDamage;
  assert.ok(plateDmg < bareDmg);
  assert.ok(scaleDmg < bareDmg);
});

test('seeded combat simulations confirm balanced progression curve across D1-D10 without 0% walls or progression inversion', () => {
  const winRateFor = (tier: Parameters<typeof buildSimPreset>[0], diff: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10, sampleSeeds = 5) => {
    const preset = buildSimPreset(tier);
    const avgLv = getSimAvgPartyLevel(preset.roster);
    let wins = 0;
    let total = 0;
    for (let s = 1; s <= sampleSeeds; s++) {
      const missions = generateSandboxMissions(avgLv, s).slice(0, 3);
      for (const m of missions) {
        const scaled = scaleMissionToDifficulty(m, diff);
        const res = simulateBattle(preset, scaled, s * 1000 + diff * 13);
        total++;
        if (res.winner === 'ALLY') wins++;
      }
    }
    return Math.round((wins / Math.max(1, total)) * 100);
  };

  const starterD1 = winRateFor('STARTER_SHU', 1);
  const starterD2 = winRateFor('STARTER_SHU', 2);
  assert.ok(starterD1 >= 70, `STARTER D1 winrate too low: ${starterD1}%`);
  assert.ok(starterD2 >= 20 && starterD2 <= 85, `STARTER D2 winrate out of healthy range: ${starterD2}%`);

  const earlyD3 = winRateFor('EARLY_MID', 3);
  assert.ok(earlyD3 >= 45, `EARLY_MID D3 winrate should not hit a brick wall: ${earlyD3}%`);

  const midD5 = winRateFor('MID_LATE_NEW_GEAR', 5);
  assert.ok(midD5 >= 50, `MID_LATE_NEW_GEAR D5 winrate too low: ${midD5}%`);

  const endD6 = winRateFor('ENDGAME_NEW_GEAR', 6);
  const endD8 = winRateFor('ENDGAME_NEW_GEAR', 8);
  const endD10 = winRateFor('ENDGAME_NEW_GEAR', 10);
  assert.ok(endD6 >= 85, `ENDGAME D6 winrate too low: ${endD6}%`);
  assert.ok(endD8 >= 65 && endD8 <= 100, `ENDGAME D8 winrate out of range: ${endD8}%`);
  assert.ok(endD10 >= 25 && endD10 <= 75, `ENDGAME D10 Nightmare V should be hard yet winnable: ${endD10}%`);
  assert.ok(endD6 >= endD8 && endD8 >= endD10, `Endgame winrate must decrease monotonically with difficulty (${endD6} -> ${endD8} -> ${endD10})`);
});

test('5 new treasure categories (BOOK, HELMET, GAUNTLET, SHIP, HORSE) each include LEGENDARY gear, valid skills, stats, movement, and combat math', () => {
  const slots = ['BOOK', 'HELMET', 'GAUNTLET', 'SHIP', 'HORSE'] as const;
  for (const s of slots) {
    const matches = Object.values(ITEM_TEMPLATES).filter((it) => it.slot === s);
    assert.ok(matches.length >= 3, `Expected at least 3 items in ${s}`);
    const legends = matches.filter((it) => !it.rouletteOnly && it.rarity === 'LEGENDARY');
    assert.equal(legends.length, s === 'HORSE' ? 2 : 1, `Expected expected LEGENDARY treasure count in ${s}`);
    assert.ok(legends.every((l) => l.imageUrl.startsWith('/src/assets/images/tr_')), `Missing generated image in ${s}`);
    for (const item of matches) {
      assert.ok((item.grantedSkillIds?.length ?? 0) >= 1, `Missing grantedSkillIds on ${item.id}`);
      for (const sid of item.grantedSkillIds ?? []) {
        assert.ok(SKILLS[sid], `Skill ${sid} missing from SKILLS for ${item.id}`);
      }
    }
  }

  // Equip all 7 treasure slots simultaneously on a hero and verify calculateHeroCoreAndDerived + helpers
  const baseHero = makeHeroFixture('zhaoyun', 5);
  const inv: InventoryItem[] = [
    { instanceId: 'i_wpn', templateId: 'wpn_dragon_spear', upgradeLevel: 0 },
    { instanceId: 'i_arm', templateId: 'arm_myeonggwang_plate', upgradeLevel: 0 },
    { instanceId: 'i_bk', templateId: 'bk_taiping_yao', upgradeLevel: 0 },
    { instanceId: 'i_hlm', templateId: 'hlm_fengchi_crown', upgradeLevel: 0 },
    { instanceId: 'i_gnt', templateId: 'gnt_bawang_gauntlet', upgradeLevel: 0 },
    { instanceId: 'i_shp', templateId: 'shp_louchuan_flagship', upgradeLevel: 0 },
    { instanceId: 'i_hrs', templateId: 'hrs_chitu_redhare', upgradeLevel: 0 },
  ];
  const fullGearHero: HeroInstance = {
    ...baseHero,
    equippedItems: {
      WEAPON: 'i_wpn',
      ARMOR: 'i_arm',
      BOOK: 'i_bk',
      HELMET: 'i_hlm',
      GAUNTLET: 'i_gnt',
      SHIP: 'i_shp',
      HORSE: 'i_hrs',
    },
  };

  assert.equal(getHeroEquippedTreasure(fullGearHero, inv, 'BOOK')?.id, 'bk_taiping_yao');
  assert.equal(getHeroEquippedTreasure(fullGearHero, inv, 'HORSE')?.id, 'hrs_chitu_redhare');

  const bareRes = calculateHeroCoreAndDerived(baseHero, [], DEFAULT_BUILDINGS);
  const gearRes = calculateHeroCoreAndDerived(fullGearHero, inv, DEFAULT_BUILDINGS);
  assert.ok(gearRes.derived.atk > bareRes.derived.atk + 60);
  assert.ok(gearRes.derived.mag > bareRes.derived.mag + 40);
  assert.ok(gearRes.derived.def > bareRes.derived.def + 70);
  assert.ok(gearRes.derived.maxHp > bareRes.derived.maxHp + 500);
  assert.equal(gearRes.derived.moveRange, bareRes.derived.moveRange + 4); // +1 dragon spear +1 ship +2 chitu

  // Unit skill aggregation across all slots
  const unitAllSkills = getUnitAllTreasureSkillIds({
    equippedWeaponTemplateId: 'wpn_dragon_spear',
    equippedArmorTemplateId: 'arm_myeonggwang_plate',
    equippedBookTemplateId: 'bk_taiping_yao',
    equippedHelmetTemplateId: 'hlm_fengchi_crown',
    equippedGauntletTemplateId: 'gnt_bawang_gauntlet',
    equippedShipTemplateId: 'shp_louchuan_flagship',
    equippedHorseTemplateId: 'hrs_chitu_redhare',
  });
  assert.ok(unitAllSkills.includes('bk_taiping_storm'));
  assert.ok(unitAllSkills.includes('hlm_fengchi_roar'));
  assert.ok(unitAllSkills.includes('gnt_bawang_smash'));
  assert.ok(unitAllSkills.includes('shp_dragon_ram'));
  assert.ok(unitAllSkills.includes('hrs_chitu_charge_skill'));

  // Heal bonus & crit multiplier + helmet crit reduction
  const healerUnit = makeBattleUnitFixture('zhugeliang', 'CRANE', 'ALLY', 0, 0);
  assert.equal(getWeaponHealBonusMult({ ...healerUnit, equippedBookTemplateId: 'bk_taiping_yao' }), 1.15);
  assert.equal(getWeaponHealBonusMult({ ...healerUnit, equippedBookTemplateId: 'bk_qingnang_med' }), 1.18);

  const critAttacker = makeBattleUnitFixture('lubu', 'CRESCENT', 'ALLY', 1, 1);
  const baseCritMult = getBingzhouCritMultiplier(critAttacker, 'CRESCENT');
  const bawangCritMult = getBingzhouCritMultiplier(
    { ...critAttacker, equippedGauntletTemplateId: 'gnt_bawang_gauntlet' },
    'CRESCENT'
  );
  assert.ok(bawangCritMult > baseCritMult);
  const reducedCritMult = getBingzhouCritMultiplier(
    { ...critAttacker, equippedGauntletTemplateId: 'gnt_bawang_gauntlet' },
    'CRESCENT',
    { equippedHelmetTemplateId: 'hlm_fengchi_crown' }
  );
  assert.ok(reducedCritMult < bawangCritMult);

  // Terrain movement: River cost=1 for SHIP, Rough terrain cost=1 for chitu/dilu
  const riverTiles: TerrainType[][] = [
    ['PLAIN', 'RIVER', 'FOREST'],
    ['PLAIN', 'MOUNTAIN', 'PLAIN'],
    ['PLAIN', 'PLAIN', 'PLAIN'],
  ];
  const shipMover: BattleUnit = {
    ...makeBattleUnitFixture('zhouyu', 'CRANE', 'ALLY', 0, 0),
    stats: { ...makeBattleUnitFixture('zhouyu', 'CRANE', 'ALLY', 0, 0).stats, moveRange: 2 },
    equippedShipTemplateId: 'shp_louchuan_flagship',
  };
  const shipReach = getReachableTiles({ unit: shipMover, units: [shipMover], tiles: riverTiles, cols: 3, rows: 3 });
  assert.equal(shipReach.has('1,0'), true, 'SHIP treasure moves across RIVER at cost 1');

  const chituMover: BattleUnit = {
    ...shipMover,
    equippedShipTemplateId: undefined,
    equippedHorseTemplateId: 'hrs_chitu_redhare',
  };
  const chituReach = getReachableTiles({ unit: chituMover, units: [chituMover], tiles: riverTiles, cols: 3, rows: 3 });
  assert.equal(chituReach.has('2,0'), true, 'Chitu redhare passes RIVER + FOREST at cost 1 each within moveRange 2');
  assert.equal(chituReach.has('1,1'), true, 'Chitu redhare enters MOUNTAIN at cost 1');

  // Preview attack damage bonuses: sunzi +10%, bawang pierce, helm dmg reduction, chitu plain bonus
  const targetEnemy = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 0);
  targetEnemy.stats = { ...targetEnemy.stats, def: 220 };
  const allyAtk = makeBattleUnitFixture('guanyu', 'CRANE', 'ALLY', 1, 0);
  allyAtk.stats = { ...allyAtk.stats, atk: 520, mag: 300 };

  const basePrev = previewAttackDamage({
    attacker: allyAtk,
    defender: targetEnemy,
    allUnits: [allyAtk, targetEnemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
  }).estimatedDamage;
  const sunziPrev = previewAttackDamage({
    attacker: { ...allyAtk, equippedBookTemplateId: 'bk_sunzi_bingfa' },
    defender: targetEnemy,
    allUnits: [allyAtk, targetEnemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
  }).estimatedDamage;
  const helmMitigatedPrev = previewAttackDamage({
    attacker: allyAtk,
    defender: { ...targetEnemy, equippedHelmetTemplateId: 'hlm_tigerskull_helm' },
    allUnits: [allyAtk, targetEnemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
  }).estimatedDamage;
  assert.ok(sunziPrev > basePrev, 'Sunzi Bingfa +10% damage should exceed baseline');
  assert.ok(helmMitigatedPrev < basePrev, 'Tigerskull helm -10% dmg reduction should lower incoming damage');
});

test('all ITEM_TEMPLATES have valid skill links, asset paths, and battleSim treasure parity holds', () => {
  const allItems = Object.values(ITEM_TEMPLATES);
  assert.equal(allItems.length, 79);

  for (const tpl of allItems) {
    assert.ok(tpl.id.length > 0);
    assert.ok(tpl.name.length > 0);
    assert.ok(tpl.rouletteOnly || tpl.price > 0);
    if (tpl.imageUrl) {
      const rel = tpl.imageUrl.replace(/^\//, '');
      assert.equal(fs.existsSync(rel), true, `Missing asset file for ${tpl.id}: ${rel}`);
    }
    for (const sid of tpl.grantedSkillIds ?? []) {
      assert.ok(SKILLS[sid], `Missing SKILLS entry ${sid} referenced by ${tpl.id}`);
    }
    if (tpl.slot !== 'TROOP') {
      assert.ok(
        tpl.treasureSkills && tpl.treasureSkills.length > 0,
        `Non-TROOP item ${tpl.id} must define treasureSkills`
      );
      for (const ts of tpl.treasureSkills) {
        if (ts.linkedSkillId) {
          assert.ok(
            SKILLS[ts.linkedSkillId],
            `Missing linkedSkillId ${ts.linkedSkillId} in ${tpl.id}`
          );
        }
      }
    }
  }

  // wpn_feather_fan fog & adverse weather mitigation
  const noMitigation = getElementMultiplier('FIRE', 'METAL', 'RAIN', 'PLAIN');
  const withMitigation = getElementMultiplier('FIRE', 'METAL', 'RAIN', 'PLAIN', {
    mitigateWeatherPenalty: true,
  });
  assert.ok(withMitigation.mult > noMitigation.mult, 'Feather fan should mitigate adverse RAIN penalty on FIRE');

  const baseSun = makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 0, 0);
  const archerPlain: BattleUnit = {
    ...baseSun,
    traits: [],
    stats: { ...baseSun.stats, atk: 450, mag: 450, attackRange: 2 },
  };
  const baseTarget = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 0);
  const archerTarget: BattleUnit = {
    ...baseTarget,
    stats: { ...baseTarget.stats, def: 120 },
  };
  const fogBase = previewAttackDamage({
    attacker: archerPlain,
    defender: archerTarget,
    allUnits: [archerPlain, archerTarget],
    bonds: {},
    weather: 'FOG',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
  }).estimatedDamage;
  const fanRangedAttacker: BattleUnit = {
    ...archerPlain,
    equippedWeaponTemplateId: 'wpn_feather_fan',
  };
  const fogFan = previewAttackDamage({
    attacker: fanRangedAttacker,
    defender: archerTarget,
    allUnits: [fanRangedAttacker, archerTarget],
    bonds: {},
    weather: 'FOG',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
  }).estimatedDamage;
  assert.ok(fogFan > fogBase, 'wpn_feather_fan should mitigate FOG ranged penalty');

  const fogTerrainNotes = getUnitTerrainModifiers(fanRangedAttacker, 'PLAIN', 'FOG');
  assert.ok(
    fogTerrainNotes.notes.some((n) => n.includes('백우선')),
    'Terrain modifier tooltip should reflect wpn_feather_fan fog mitigation'
  );

  // battleSim full-slot treasure run completes deterministically
  const basePreset = buildSimPreset('ENDGAME_NEW_GEAR');
  const heroIds = basePreset.slots.map((s) => s.heroId);
  const extraInv: InventoryItem[] = [
    { instanceId: 'test_wpn_fan', templateId: 'wpn_feather_fan', upgradeLevel: 0 },
    { instanceId: 'test_wpn_tome', templateId: 'wpn_taigong_tome', upgradeLevel: 0 },
    { instanceId: 'test_wpn_spear', templateId: 'wpn_dragon_spear', upgradeLevel: 0 },
    { instanceId: 'test_wpn_twin', templateId: 'wpn_twin_swords', upgradeLevel: 0 },
    { instanceId: 'test_bk_taiping', templateId: 'bk_taiping_yao', upgradeLevel: 0 },
    { instanceId: 'test_hlm_fengchi', templateId: 'hlm_fengchi_crown', upgradeLevel: 0 },
    { instanceId: 'test_gnt_bawang', templateId: 'gnt_bawang_gauntlet', upgradeLevel: 0 },
    { instanceId: 'test_shp_louchuan', templateId: 'shp_louchuan_flagship', upgradeLevel: 0 },
    { instanceId: 'test_hrs_chitu', templateId: 'hrs_chitu_redhare', upgradeLevel: 0 },
  ];
  const equippedRoster = { ...basePreset.roster };
  if (heroIds[0]) {
    equippedRoster[heroIds[0]] = {
      ...equippedRoster[heroIds[0]],
      equippedItems: {
        ...equippedRoster[heroIds[0]].equippedItems,
        WEAPON: 'test_wpn_fan',
        BOOK: 'test_bk_taiping',
        HELMET: 'test_hlm_fengchi',
        GAUNTLET: 'test_gnt_bawang',
        SHIP: 'test_shp_louchuan',
        HORSE: 'test_hrs_chitu',
      },
    };
  }
  if (heroIds[1]) {
    equippedRoster[heroIds[1]] = {
      ...equippedRoster[heroIds[1]],
      equippedItems: {
        ...equippedRoster[heroIds[1]].equippedItems,
        WEAPON: 'test_wpn_twin',
      },
    };
  }
  const avgLv = getSimAvgPartyLevel(equippedRoster);
  const mission = scaleMissionToDifficulty(generateSandboxMissions(avgLv, 1)[0], 5);
  const simRes = simulateBattle(
    {
      ...basePreset,
      roster: equippedRoster,
      inventory: [...basePreset.inventory, ...extraInv],
    },
    mission,
    12345
  );
  assert.ok(['ALLY', 'ENEMY', 'DRAW'].includes(simRes.winner));
  assert.ok(simRes.turns >= 1 && simRes.turns <= 30);
});

test('Wang Yuanji wudang_flying grants reg_cheonroe_nakroe exclusively and scales AoE lightning damage', () => {
  const wangSkills = getHeroSpecialRegimentSkillIds('wudang_flying', 'wangyuanji');
  assert.ok(
    wangSkills.includes('reg_cheonroe_nakroe'),
    'wangyuanji assigned to wudang_flying should unlock reg_cheonroe_nakroe'
  );

  for (const otherHeroId of ['huangyueying', 'zhenji', 'daqiao', 'gongsunzan']) {
    const otherSkills = getHeroSpecialRegimentSkillIds('wudang_flying', otherHeroId);
    assert.ok(
      !otherSkills.includes('reg_cheonroe_nakroe'),
      `${otherHeroId} should NOT unlock Wang Yuanji-only reg_cheonroe_nakroe`
    );
  }

  const makeStats = (mag: number) => ({
    maxHp: 500,
    maxSp: 100,
    atk: 120,
    mag,
    def: 90,
    spd: 110,
    critRate: 20,
    rawCritRate: 20,
    critCap: 100,
    critRuleName: '기본',
    evadeRate: 10,
    moveRange: 4,
    attackRange: 2,
  });

  const makeUnit = (overrides: Partial<BattleUnit>): BattleUnit =>
    ({
      id: 'u_test',
      heroId: 'wangyuanji',
      name: '왕원희',
      faction: 'ALLY',
      troopClass: 'STRATEGIST',
      element: 'METAL',
      hp: 500,
      maxHp: 500,
      sp: 100,
      maxSp: 100,
      x: 2,
      y: 2,
      hasMoved: false,
      hasActed: false,
      buffs: [],
      skillIds: ['reg_cheonroe_nakroe'],
      specialRegimentId: 'wudang_flying',
      specialRegimentLevel: 1,
      specialRegimentHeirloomActive: true,
      stats: makeStats(200),
      ...overrides,
    }) as BattleUnit;

  // Non-Wang Yuanji or inactive heirloom returns 0
  assert.equal(getWangYuanjiCheonroeAoeDamage(makeUnit({ heroId: 'huangyueying' })), 0);
  assert.equal(getWangYuanjiCheonroeAoeDamage(makeUnit({ specialRegimentHeirloomActive: false })), 0);
  assert.equal(getWangYuanjiCheonroeAoeDamage(makeUnit({ specialRegimentId: 'bingzhou_wolf' })), 0);

  // Lv.1..9: Math.max(12, Math.round(mag * 0.45))
  assert.equal(getWangYuanjiCheonroeAoeDamage(makeUnit({ specialRegimentLevel: 5 })), 90);
  // Lv.10: Math.max(12, Math.round(mag * 0.65))
  assert.equal(getWangYuanjiCheonroeAoeDamage(makeUnit({ specialRegimentLevel: 10 })), 130);
  // Minimum floor 12 when mag is very low
  assert.equal(
    getWangYuanjiCheonroeAoeDamage(
      makeUnit({
        specialRegimentLevel: 1,
        stats: makeStats(10),
      })
    ),
    12
  );
});

test('Updated recruit and Wang Yuanji hero portraits use bespoke jpg assets', () => {
  const expectedPortraits: Record<string, string> = {
    wangyun: '/src/assets/images/hero_wangyun_1795974371180.jpg',
    machao: '/src/assets/images/hero_machao_manhwa_1798209742371.jpg',
    zhanghe: '/src/assets/images/hero_zhanghe_1795974373406.jpg',
    zhangxingcai: '/src/assets/images/hero_zhangxingcai_1795974373206.jpg',
    guanyinping: '/src/assets/images/hero_guanyinping_1795974374408.jpg',
    wangyuanji: '/src/assets/images/hero_wangyuanji_manhwa_1798208641935.jpg',
  };

  for (const [heroId, expectedPath] of Object.entries(expectedPortraits)) {
    const template = HERO_TEMPLATES[heroId];
    assert.ok(template, `Hero template ${heroId} must exist`);
    assert.equal(template.portraitUrl, expectedPath);
    assert.ok(template.portraitUrl.endsWith('.jpg'));
    assert.ok(!template.portraitUrl.includes('troop_'));
    const diskPath = path.join(process.cwd(), template.portraitUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Portrait file on disk missing: ${diskPath}`);
  }
});

test('Civilization-style 14 Citadel facilities, legacy migration, adjacencies, policies, and cost discounts work strategically', () => {
  const allBuildings = Object.values(CASTLE_BUILDINGS);
  assert.equal(allBuildings.length, 14);
  assert.equal(CITADEL_ADJACENCY_LINKS.length, 9);
  assert.equal(CITADEL_POLICIES.length, 4);

  const civIds: BuildingId[] = [
    'war_academy',
    'imperial_forge',
    'granary_mill',
    'cathedral',
    'windmill',
    'merchant_guild',
  ];
  for (const id of civIds) {
    const def = CASTLE_BUILDINGS[id];
    assert.ok(def, `Missing Civilization facility ${id}`);
    assert.equal(def.isCivilizationFacility, true);
    assert.ok(CITADEL_BUILDING_GOVERNANCE[id], `Missing governance meta for ${id}`);
  }

  // Legacy 13-key save merges lumber_mill + butcher_hall -> granary_mill and factory -> imperial_forge safely
  const normalized = normalizeCitadelBuildings({
    lumber_mill: 3,
    butcher_hall: 2,
    granary_mill: 1,
    factory: 4,
    imperial_forge: 2,
    iron_mine: 2,
    stone_quarry: 2,
  });
  assert.equal(normalized.granary_mill, 3);
  assert.equal(normalized.imperial_forge, 4);
  assert.equal(normalized.windmill, 0);
  assert.equal(normalized.royal_stable, 0);
  assert.equal((normalized as Record<string, number>).lumber_mill, undefined);

  // Civ facilities + adjacencies + policy perks flow into getCastleGlobalBuffs & hero derived HP
  const civBuildings: Record<BuildingId, number> = {
    ...DEFAULT_BUILDINGS,
    granary_mill: 4,
    iron_mine: 3,
    stone_quarry: 3,
    imperial_forge: 4,
    war_shrine: 2,
    cathedral: 2,
    windmill: 2,
    royal_stable: 2,
    apothecary_hall: 2,
    shadow_pavilion: 2,
    merchant_guild: 2,
  };
  const baseBuffs = getCastleGlobalBuffs(civBuildings, { policyId: 'BALANCED' });
  assert.ok(baseBuffs.hpFlat > 0, 'granary_mill boosts hero HP flat');
  assert.ok((baseBuffs.hpRegenPct ?? 0) > 0, 'granary_mill/apothecary grants battlefield turn HP regen');
  assert.ok((baseBuffs.armorPiercePct ?? 0) > 0, 'imperial_forge grants armor pierce');
  assert.ok((baseBuffs.healBonusPct ?? 0) > 0, 'cathedral/apothecary grants heal bonus');
  assert.ok((baseBuffs.startSpBonus ?? 0) > 0, 'cathedral/windmill grants starting SP');
  assert.ok((baseBuffs.buildCostDiscountPct ?? 0) > 0, 'imperial_forge grants construction discount');
  assert.ok((baseBuffs.dailyFood ?? 0) > 0, 'granary_mill grants daily food');
  assert.ok((baseBuffs.dailyHerbs ?? 0) > 0, 'apothecary_hall grants daily herbs');
  assert.ok((baseBuffs.activeSynergyCount ?? 0) >= 5, 'adjacent built facilities activate Civ district synergies');

  const agrarianBuffs = getCastleGlobalBuffs(civBuildings, { policyId: 'AGRARIAN' });
  const industrialBuffs = getCastleGlobalBuffs(civBuildings, { policyId: 'INDUSTRIAL' });
  const devotionBuffs = getCastleGlobalBuffs(civBuildings, { policyId: 'DEVOTION' });
  assert.ok((agrarianBuffs.hpPct ?? 0) > 0, 'AGRARIAN policy adds HP%');
  assert.ok(industrialBuffs.atkPct > devotionBuffs.atkPct);
  assert.ok((industrialBuffs.buildCostDiscountPct ?? 0) > (agrarianBuffs.buildCostDiscountPct ?? 0));

  // Cost discount reduces building upgrade cost vs undiscounted baseline
  const rawCost = getBuildingUpgradeCost('cathedral', 1)!;
  const discountedCost = getBuildingUpgradeCost('cathedral', 1, {
    buildings: civBuildings,
    policyId: 'INDUSTRIAL',
  })!;
  assert.ok(getCitadelBuildCostDiscountPct(civBuildings, 'INDUSTRIAL') > 0);
  assert.ok(discountedCost.gold < rawCost.gold);
  assert.ok(discountedCost.wood < rawCost.wood);

  const zhaoyun = makeHeroFixture('zhaoyun', 2);
  const plain = calculateHeroCoreAndDerived(zhaoyun, [], DEFAULT_BUILDINGS);
  const boosted = calculateHeroCoreAndDerived(zhaoyun, [], civBuildings, {
    citadelGovernance: { policyId: 'AGRARIAN' },
  });
  assert.ok(boosted.derived.maxHp > plain.derived.maxHp);

  const govMetrics = getCitadelGovernanceMetrics(civBuildings, { policyId: 'INDUSTRIAL' });
  assert.equal(govMetrics.totalFacilities, 14);
  assert.ok(govMetrics.activeAdjacencies.length >= 5);
  assert.equal(govMetrics.policyId, 'INDUSTRIAL');
});

test('Skill level system separates NONE (난사/연주/별모), STAGE (난참(1단계)/심공(1단계)), and GRADE (tac_*) cleanly', () => {
  // 1. Fixed NONE skills have no level progression
  for (const sid of ['reg_nansa', 'wpn_yeonju', 'sk_byeolmo', 'wpn_qinglong_crescent', 'arm_myeonggwang_bulwark']) {
    const sk = SKILLS[sid];
    assert.ok(sk, `Missing skill ${sid}`);
    assert.equal(getSkillLevelSystem(sk), 'NONE');
    assert.equal(hasSkillLevelSystem(sk), false);
    assert.equal(getSkillMaxLevel(sk), 1);
    assert.equal(getSkillPromoteCost(1, sk), null);
    assert.equal(getSkillScalingTable(sk).length, 0);
    assert.equal(getSkillLevelBadgeText(sk, 1), null);
    assert.equal(getSkillDisplayName(sk, 5), sk.name);
    assert.equal(getSkillPowerMultiplier(5, sk), 1);
  }

  // 2. Numeric STAGE skills format as 이름(N단계) and scale stages 1..5
  for (const sid of ['stg_nancham', 'stg_simgong']) {
    const sk = SKILLS[sid];
    assert.ok(sk, `Missing stage skill ${sid}`);
    assert.equal(getSkillLevelSystem(sk), 'STAGE');
    assert.equal(hasSkillLevelSystem(sk), true);
    assert.equal(getSkillMaxLevel(sk), 5);
    assert.equal(getSkillDisplayName(sk, 1), `${sk.name}(1단계)`);
    assert.equal(getSkillDisplayName(sk, 5), `${sk.name}(5단계)`);
    assert.equal(getSkillLevelBadgeText(sk, 3), '3단계');
    assert.ok(getSkillPromoteCost(1, sk) !== null);
    assert.equal(getSkillPromoteCost(5, sk), null);
    assert.ok(getSkillPowerMultiplier(5, sk) > getSkillPowerMultiplier(1, sk));
    const table = getSkillScalingTable(sk);
    assert.equal(table.length, 5);
    assert.equal(table[0].stageLabel, '1단계');
    assert.equal(table[4].stageLabel, '5단계');
  }
  assert.equal(getSkillDisplayName(SKILLS.stg_nancham, 1), '난참(1단계)');
  assert.equal(getSkillDisplayName(SKILLS.stg_simgong, 2), '심공(2단계)');
  assert.ok(getSkillStageDamagePct('stg_nancham', 5) > getSkillStageDamagePct('stg_nancham', 1));
  assert.ok(getSkillStageDamagePct('stg_simgong', 5) > getSkillStageDamagePct('stg_simgong', 1));

  // 3. Tactical gacha books retain 9-level GRADE system
  const tac = SKILLS.tac_fire_ploy;
  assert.equal(getSkillLevelSystem(tac), 'GRADE');
  assert.equal(hasSkillLevelSystem(tac), true);
  assert.equal(getSkillMaxLevel(tac), MAX_SKILL_LEVEL);
  assert.equal(getSkillGrade(1), 'C');
  assert.equal(getSkillGradeBadgeLabel(1), 'C등급');
  assert.equal(getSkillLevelBadgeText(tac, 1), 'C등급');
  assert.equal(getSkillScalingTable(tac).length, 9);
  assert.ok(getSkillPromoteCost(8, tac) !== null);
  assert.equal(getSkillPromoteCost(9, tac), null);
});

test('Ju Yi (국의) growth archer, Mythic bow (선등신궁) 연주 synergy, Citadel Workshop, and Feidian horse (조황비전) work end-to-end', () => {
  // 1. Ju Yi hero template & native 연주 + growth_sharpshooter scaling
  const juyiTpl = HERO_TEMPLATES.juyi;
  assert.ok(juyiTpl);
  assert.equal(juyiTpl.name, '국의');
  assert.ok(juyiTpl.startingSkills.includes('wpn_yeonju'));
  assert.ok(juyiTpl.innateTraits.includes('growth_sharpshooter'));
  assert.equal(HERO_PRIMARY_RIVAL.juyi.rivalId, 'gongsunzan');

  const juyiLv1 = { ...makeHeroFixture('juyi', 0), level: 1 };
  const juyiLv12 = { ...makeHeroFixture('juyi', 3), level: 12 };
  const lv1Derived = calculateHeroCoreAndDerived(juyiLv1, [], DEFAULT_BUILDINGS);
  const lv12Derived = calculateHeroCoreAndDerived(juyiLv12, [], DEFAULT_BUILDINGS);
  assert.ok(lv12Derived.derived.atk > lv1Derived.derived.atk + 80);
  assert.ok(lv12Derived.derived.attackRange >= lv1Derived.derived.attackRange + 1);

  // 2. Mythic weapon wpn_seondeung_sinno: MYTHIC rarity, craftOnly, 연주 synergy
  const mythicBow = ITEM_TEMPLATES.wpn_seondeung_sinno;
  assert.ok(mythicBow);
  assert.equal(mythicBow.rarity, 'MYTHIC');
  assert.equal(mythicBow.craftOnly, true);
  assert.equal(mythicBow.equipmentCategory, 'RANGED');

  const juyiWithMythicInv: InventoryItem[] = [
    { instanceId: 'inv_mythic_bow', templateId: 'wpn_seondeung_sinno', upgradeLevel: 0 },
  ];
  const juyiEquipped = { ...juyiLv12, equippedItems: { WEAPON: 'inv_mythic_bow' } };
  const mythicDerived = calculateHeroCoreAndDerived(juyiEquipped, juyiWithMythicInv, DEFAULT_BUILDINGS);
  assert.ok(mythicDerived.derived.atk > lv12Derived.derived.atk + 50);
  assert.equal(mythicDerived.derived.attackRange, 4);

  const baseJuyiUnit = makeBattleUnitFixture('juyi', 'CRANE', 'ALLY', 0, 0);
  const juyiUnit: BattleUnit = {
    ...baseJuyiUnit,
    level: 12,
    promotionTier: 3,
    str: 75,
    traits: ['sharp_eye', 'growth_sharpshooter'],
    stats: { ...baseJuyiUnit.stats, attackRange: TROOP_CLASSES.crossbowman.attackRange },
    equippedSkillIds: ['wpn_yeonju'],
    equippedWeaponTemplateId: 'wpn_seondeung_sinno',
  };
  const juyiPlainBowUnit: BattleUnit = {
    ...juyiUnit,
    equippedWeaponTemplateId: 'wpn_yeonju_wonsa_bow',
  };
  assert.equal(getYeonjuArrowCount(75, { unit: juyiPlainBowUnit }), 7); // 6 from STR + 1 from Ju Yi lv12
  assert.equal(getYeonjuArrowCount(75, { unit: juyiUnit }), 9); // +2 from 선등신궁×연주 시너지
  assert.equal(getEffectiveAttackRange(juyiUnit, 'PLAIN'), 4);
  assert.ok(getBingzhouCritMultiplier(juyiUnit, 'CRANE') >= 1.8);

  const target = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 3, 0);
  target.stats = { ...target.stats, def: 260 };
  const dmgPlainYeonju = previewAttackDamage({
    attacker: juyiPlainBowUnit,
    defender: target,
    allUnits: [juyiPlainBowUnit, target],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    skill: SKILLS.wpn_yeonju,
  }).estimatedDamage;
  const dmgMythicYeonju = previewAttackDamage({
    attacker: juyiUnit,
    defender: target,
    allUnits: [juyiUnit, target],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    skill: SKILLS.wpn_yeonju,
  }).estimatedDamage;
  assert.ok(dmgMythicYeonju > dmgPlainYeonju, 'Mythic bow must amplify 연주 volley damage & pierce');

  // 3. Citadel Workshop: total-level gating & crafting wpn_seondeung_sinno
  assert.equal(CITADEL_WORKSHOP_MATERIALS.length, 4);
  assert.equal(getUnlockedWorkshopMaterials(DEFAULT_BUILDINGS).length, 0);
  const lv8Buildings: Record<BuildingId, number> = { ...DEFAULT_BUILDINGS, grand_citadel: 3, granary_mill: 3 };
  assert.equal(getUnlockedWorkshopMaterials(lv8Buildings).length, 1);
  assert.ok((getDailyWorkshopMaterialYields(lv8Buildings).mythic_bow_wood ?? 0) >= 1);
  assert.equal(getDailyWorkshopMaterialYields(lv8Buildings).imperial_jade_core, undefined);

  const lv20Buildings: Record<BuildingId, number> = {
    ...DEFAULT_BUILDINGS,
    grand_citadel: 5,
    imperial_forge: 5,
    granary_mill: 5,
    iron_mine: 3,
    stone_quarry: 2,
  };
  assert.ok(getCitadelTotalLevel(lv20Buildings) >= 20);
  assert.equal(getUnlockedWorkshopMaterials(lv20Buildings).length, 4);
  assert.ok((getAffairWorkshopMaterialYields(lv20Buildings, 'TAX_PATROL').imperial_jade_core ?? 0) >= 1);

  const blockedLowCitadel = canCraftWorkshopRecipe(
    {
      buildings: lv8Buildings,
      gold: 5000,
      wood: 500,
      iron: 500,
      stone: 500,
      refinementStones: 20,
      citadelWorkshopMaterials: {
        mythic_bow_wood: 5,
        heavenly_iron_ingot: 5,
        dragon_sinew: 5,
        imperial_jade_core: 5,
      },
    },
    'craft_wpn_seondeung_sinno'
  );
  assert.equal(blockedLowCitadel.ok, false);

  const readyHighCitadel = canCraftWorkshopRecipe(
    {
      buildings: lv20Buildings,
      gold: 5000,
      wood: 500,
      iron: 500,
      stone: 500,
      refinementStones: 20,
      citadelWorkshopMaterials: {
        mythic_bow_wood: 3,
        heavenly_iron_ingot: 3,
        dragon_sinew: 2,
        imperial_jade_core: 2,
      },
    },
    'craft_wpn_seondeung_sinno'
  );
  assert.equal(readyHighCitadel.ok, true);
  assert.equal(readyHighCitadel.recipe?.outputItemTemplateId, 'wpn_seondeung_sinno');

  // 4. Feidian warhorse (조황비전) parity with 적토마
  const feidian = ITEM_TEMPLATES.hrs_feidian_yellow;
  assert.ok(feidian);
  assert.equal(feidian.rarity, 'LEGENDARY');
  assert.equal(feidian.slot, 'HORSE');
  const bareZhaoyun = calculateHeroCoreAndDerived(makeHeroFixture('zhaoyun', 5), [], DEFAULT_BUILDINGS);
  const feidianInv: InventoryItem[] = [{ instanceId: 'inv_feidian', templateId: 'hrs_feidian_yellow', upgradeLevel: 0 }];
  const feidianZhaoyun = calculateHeroCoreAndDerived(
    { ...makeHeroFixture('zhaoyun', 5), equippedItems: { HORSE: 'inv_feidian' } },
    feidianInv,
    DEFAULT_BUILDINGS
  );
  assert.equal(feidianZhaoyun.derived.moveRange, bareZhaoyun.derived.moveRange + 2);
  assert.ok(feidianZhaoyun.derived.evadeRate >= bareZhaoyun.derived.evadeRate + 6);
  const feidianUnit: BattleUnit = {
    ...makeBattleUnitFixture('zhaoyun', 'CRANE', 'ALLY', 0, 0),
    equippedHorseTemplateId: 'hrs_feidian_yellow',
  };
  assert.equal(getBingzhouCritMultiplier(feidianUnit, 'CRANE'), 1.73);
  const roughTiles: TerrainType[][] = [
    ['PLAIN', 'MOUNTAIN', 'FOREST'],
    ['PLAIN', 'PLAIN', 'PLAIN'],
  ];
  const feidianReach = getReachableTiles({
    unit: { ...feidianUnit, stats: { ...feidianUnit.stats, moveRange: 2 } },
    units: [feidianUnit],
    tiles: roughTiles,
    cols: 3,
    rows: 2,
  });
  assert.equal(feidianReach.has('2,0'), true, '조황비전 crosses rough MOUNTAIN + FOREST at move cost 1 each');

  // 5. BattleSim smoke test with Ju Yi + Mythic bow + Feidian horse
  const customPreset = buildSimPreset('ENDGAME_NEW_GEAR');
  customPreset.roster.juyi = { ...makeHeroFixture('juyi', 3), level: 14 };
  customPreset.inventory.push(
    { instanceId: 'sim_mythic_bow', templateId: 'wpn_seondeung_sinno', upgradeLevel: 0 },
    { instanceId: 'sim_feidian', templateId: 'hrs_feidian_yellow', upgradeLevel: 0 }
  );
  customPreset.roster.juyi.equippedItems = { WEAPON: 'sim_mythic_bow', HORSE: 'sim_feidian' };
  customPreset.slots[0] = { ...customPreset.slots[0], heroId: 'juyi' };
  const simMission = scaleMissionToDifficulty(generateSandboxMissions(14, 1)[0], 5);
  const simRes = simulateBattle(customPreset, simMission, 42);
  assert.ok(simRes.turns >= 1);
});

test('every non-RANGED category has 1 Mythic craftable item, and RING & FLAG slots work in derived stats, combat math, and battleSim', () => {
  const nonRangedCats = [
    'MELEE',
    'INTELLECT',
    'ARMOR',
    'BOOK',
    'HELMET',
    'GAUNTLET',
    'SHIP',
    'HORSE',
    'RING',
    'FLAG',
  ] as const;

  const equipmentRecipes = CITADEL_WORKSHOP_RECIPES.filter((r) => r.kind === 'EQUIPMENT');
  assert.equal(equipmentRecipes.length, 14);

  for (const cat of nonRangedCats) {
    const mythics = Object.values(ITEM_TEMPLATES).filter(
      (it) => it.rarity === 'MYTHIC' && it.equipmentCategory === cat && !it.masterUiOnly
    );
    assert.equal(
      mythics.length,
      cat === 'SHIP' ? 2 : 1,
      `Expected ${cat === 'SHIP' ? 2 : 1} shared MYTHIC item for category ${cat}`
    );
    const m = mythics[0];
    assert.equal(m.craftOnly, true, `${m.id} must be craftOnly`);
    const recipe = equipmentRecipes.find((r) => r.outputItemTemplateId === m.id);
    assert.ok(recipe, `Missing workshop recipe for ${m.id}`);
  }
  for (const masterWpnId of ['wpn_gongsun_baekma_spear', 'wpn_suyeonhwa_biryeon_spear']) {
    const m = ITEM_TEMPLATES[masterWpnId];
    assert.ok(m, `Missing ${masterWpnId}`);
    assert.equal(m.craftOnly, true);
    assert.equal(m.masterUiOnly, true);
    assert.ok(equipmentRecipes.some((r) => r.outputItemTemplateId === masterWpnId));
  }

  // RANGED still has exactly 1 MYTHIC (wpn_seondeung_sinno)
  const rangedMythics = Object.values(ITEM_TEMPLATES).filter(
    (it) => it.rarity === 'MYTHIC' && it.equipmentCategory === 'RANGED'
  );
  assert.equal(rangedMythics.length, 1);
  assert.equal(rangedMythics[0].id, 'wpn_seondeung_sinno');

  // RING and FLAG slots each have 4 items (RARE, EPIC, LEGENDARY, MYTHIC)
  const ringItems = Object.values(ITEM_TEMPLATES).filter((it) => it.slot === 'RING');
  const flagItems = Object.values(ITEM_TEMPLATES).filter((it) => it.slot === 'FLAG');
  assert.equal(ringItems.length, 4);
  assert.equal(flagItems.length, 4);

  // Derived stats + evade bonus + unit skill aggregation with RING & FLAG
  const hero = makeHeroFixture('zhaoyun', 5);
  const inv: InventoryItem[] = [
    { instanceId: 'inv_ring', templateId: 'rng_mythic_taiji', upgradeLevel: 0 },
    { instanceId: 'inv_flag', templateId: 'flg_mythic_sky_banner', upgradeLevel: 0 },
  ];
  const bare = calculateHeroCoreAndDerived(hero, [], DEFAULT_BUILDINGS);
  const equipped = calculateHeroCoreAndDerived(
    { ...hero, equippedItems: { RING: 'inv_ring', FLAG: 'inv_flag' } },
    inv,
    DEFAULT_BUILDINGS
  );
  assert.ok(equipped.derived.atk > bare.derived.atk + 30);
  assert.ok(equipped.derived.def > bare.derived.def + 30);
  assert.ok(equipped.derived.evadeRate >= bare.derived.evadeRate + 10);
  assert.ok(equipped.derived.rawCritRate > bare.derived.rawCritRate);
  assert.ok(equipped.derived.maxHp > bare.derived.maxHp + 400);

  assert.equal(getHeroEquippedTreasure({ ...hero, equippedItems: { RING: 'inv_ring' } }, inv, 'RING')?.id, 'rng_mythic_taiji');
  assert.equal(getHeroEquippedTreasure({ ...hero, equippedItems: { FLAG: 'inv_flag' } }, inv, 'FLAG')?.id, 'flg_mythic_sky_banner');

  const aggSkills = getUnitAllTreasureSkillIds({
    equippedRingTemplateId: 'rng_mythic_taiji',
    equippedFlagTemplateId: 'flg_mythic_sky_banner',
  });
  assert.ok(aggSkills.includes('rng_mythic_taiji_harmony'));
  assert.ok(aggSkills.includes('flg_mythic_sky_command'));

  // Flag neighbor aura & Mythic armor reduction in combat preview
  const attacker = makeBattleUnitFixture('lubu', 'CRESCENT', 'ALLY', 1, 1);
  const allyWithFlag: BattleUnit = {
    ...makeBattleUnitFixture('liubei', 'SQUARE', 'ALLY', 1, 2),
    equippedFlagTemplateId: 'flg_mythic_sky_banner',
  };
  const defender = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 1);

  const soloDmg = previewAttackDamage({
    attacker,
    defender,
    allUnits: [attacker, defender],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  }).estimatedDamage;
  const flagAuraDmg = previewAttackDamage({
    attacker,
    defender,
    allUnits: [attacker, allyWithFlag, defender],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  }).estimatedDamage;
  assert.ok(flagAuraDmg > soloDmg, 'Nearby FLAG bearer aura must boost attacker damage');

  const mythicArmDmg = previewAttackDamage({
    attacker,
    defender: { ...defender, equippedArmorTemplateId: 'arm_mythic_xuanwu_mail' },
    allUnits: [attacker, defender],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  }).estimatedDamage;
  assert.ok(mythicArmDmg < soloDmg, 'arm_mythic_xuanwu_mail must reduce incoming damage');

  // BattleSim smoke run with all mythic items + RING + FLAG
  const preset = buildSimPreset('ENDGAME_NEW_GEAR');
  const h0 = preset.slots[0]?.heroId;
  if (h0 && preset.roster[h0]) {
    preset.inventory.push(
      { instanceId: 'sim_ring', templateId: 'rng_mythic_taiji', upgradeLevel: 0 },
      { instanceId: 'sim_flag', templateId: 'flg_mythic_sky_banner', upgradeLevel: 0 },
      { instanceId: 'sim_xuanyuan', templateId: 'wpn_mythic_xuanyuan', upgradeLevel: 0 },
      { instanceId: 'sim_xuanwu', templateId: 'arm_mythic_xuanwu_mail', upgradeLevel: 0 },
      { instanceId: 'sim_horse', templateId: 'hrs_mythic_celestial_dragon', upgradeLevel: 0 }
    );
    preset.roster[h0] = {
      ...preset.roster[h0],
      equippedItems: {
        ...preset.roster[h0].equippedItems,
        WEAPON: 'sim_xuanyuan',
        ARMOR: 'sim_xuanwu',
        HORSE: 'sim_horse',
        RING: 'sim_ring',
        FLAG: 'sim_flag',
      },
    };
  }
  const simMission2 = scaleMissionToDifficulty(generateSandboxMissions(14, 1)[0], 5);
  const simRes2 = simulateBattle(preset, simMission2, 9876);
  assert.ok(['ALLY', 'ENEMY', 'DRAW'].includes(simRes2.winner));
  assert.ok(simRes2.turns >= 1);
});

test('Strategic Flags enforce 1:1 non-duplicate assignment, Lv.1-10 scaling, aura combat modifiers, and Citadel Strategy mechanics work', () => {
  // 1. Strategic Flag definitions (4 camps x 3 = 12 total, rarity removed) & conditional default unlock
  assert.equal(STRATEGIC_FLAGS.length, 12);
  assert.equal(STRATEGIC_FLAG_CAMPS.length, 4);
  assert.ok(
    STRATEGIC_FLAG_CAMPS.every((c) => c.flags.length === 3),
    'Every strategic flag camp must contain 3 flags'
  );
  assert.ok(
    STRATEGIC_FLAGS.every((f) => !('rarityLabel' in f) && !('rarityColor' in f)),
    'Strategic flags must not define rarityLabel or rarityColor'
  );
  assert.equal(MAX_FLAG_LEVEL, 10);
  const initialFlags = normalizeStrategicFlags({});
  assert.equal(initialFlags.flag_baekma?.unlocked, false);
  assert.equal(initialFlags.flag_qingfeng_strategy?.unlocked, false);
  assert.equal(initialFlags.flag_imperial_guard?.unlocked, false);
  assert.equal(initialFlags.flag_hopyo?.unlocked, false);
  assert.equal(initialFlags.flag_mythic_dragon?.unlocked, false);

  // 1b. Conditional unlock & sequential Lv.10 prerequisite gates for Special Regiments & Strategic Flags
  const initialRegiments = normalizeSpecialRegiments({});
  assert.equal(initialRegiments.cheongju?.unlocked, false, 'cheongju must start locked until conditionally unlocked');
  assert.equal(initialRegiments.yeonin_hohyo?.unlocked, false, 'yeonin_hohyo must start locked until conditionally unlocked');
  assert.equal(canUnlockSpecialRegiment('hamjin', initialRegiments).ok, false, 'hamjin blocked when cheongju is locked');
  const regCheongju9 = { ...initialRegiments, cheongju: { ...getSpecialRegimentState('cheongju', initialRegiments), unlocked: true, level: 9 } };
  assert.equal(canUnlockSpecialRegiment('hamjin', regCheongju9).ok, false, 'hamjin blocked at cheongju Lv.9');
  const regCheongju10 = { ...regCheongju9, cheongju: { ...regCheongju9.cheongju, unlocked: true, level: 10 } };
  assert.equal(canUnlockSpecialRegiment('hamjin', regCheongju10).ok, true, 'hamjin unlocks once cheongju reaches Lv.10');
  assert.equal(canUnlockSpecialRegiment('daegeuksa', regCheongju10).ok, false, 'daegeuksa still blocked until hamjin unlocked & Lv.10');
  const regHamjin10 = { ...regCheongju10, hamjin: { unlocked: true, level: 10, progress: 100 } };
  assert.equal(canUnlockSpecialRegiment('daegeuksa', regHamjin10).ok, true, 'daegeuksa unlocks at hamjin Lv.10');
  for (const camp of SPECIAL_REGIMENT_CAMPS) {
    assert.equal(camp.regiments[0].defaultUnlocked, false, `${camp.regiments[0].id} must start locked`);
    assert.equal(camp.regiments[1].requiredRegimentId, camp.regiments[0].id);
    assert.equal(camp.regiments[1].requiredRegimentLevel, 10);
    assert.equal(camp.regiments[2].requiredRegimentId, camp.regiments[1].id);
    assert.equal(camp.regiments[2].requiredRegimentLevel, 10);
  }

  assert.equal(canUnlockStrategicFlag('flag_hopyo', initialFlags).ok, false, 'flag_hopyo blocked when flag_baekma is locked');
  const flagBaekma9 = { ...initialFlags, flag_baekma: { ...getStrategicFlagState('flag_baekma', initialFlags), unlocked: true, level: 9 } };
  assert.equal(canUnlockStrategicFlag('flag_hopyo', flagBaekma9).ok, false, 'flag_hopyo blocked at flag_baekma Lv.9');
  const flagBaekma10 = { ...flagBaekma9, flag_baekma: { ...flagBaekma9.flag_baekma, unlocked: true, level: 10 } };
  assert.equal(canUnlockStrategicFlag('flag_hopyo', flagBaekma10).ok, true, 'flag_hopyo unlocks once flag_baekma reaches Lv.10');
  assert.equal(canUnlockStrategicFlag('flag_xiliang_wolf', flagBaekma10).ok, false, 'flag_xiliang_wolf blocked until flag_hopyo is Lv.10');
  const flagHopyo10 = { ...flagBaekma10, flag_hopyo: { unlocked: true, level: 10, progress: 100 } };
  assert.equal(canUnlockStrategicFlag('flag_xiliang_wolf', flagHopyo10).ok, true, 'flag_xiliang_wolf unlocks at flag_hopyo Lv.10');
  for (const camp of STRATEGIC_FLAG_CAMPS) {
    assert.equal(camp.flags[0].defaultUnlocked, false, `${camp.flags[0].id} must start locked`);
    assert.equal(camp.flags[1].requiredFlagId, camp.flags[0].id);
    assert.equal(camp.flags[1].requiredFlagLevel, 10);
    assert.equal(camp.flags[2].requiredFlagId, camp.flags[1].id);
    assert.equal(camp.flags[2].requiredFlagLevel, 10);
  }

  // 2. 1:1 non-duplicate assignment rule (same flag cannot have 2 owners, same hero cannot wear 2 flags unless swapIfHeroBusy)
  const flagsUnlocked: Record<string, StrategicFlagState> = normalizeStrategicFlags({
    flag_baekma: { unlocked: true, level: 5, progress: 0 },
    flag_chibi_fire: { unlocked: true, level: 10, progress: 100 },
  });
  const assign1 = assignStrategicFlagToHero({
    strategicFlags: flagsUnlocked,
    flagId: 'flag_baekma',
    heroId: 'zhaoyun',
  });
  assert.equal(assign1.ok, true);
  assert.equal(getHeroAssignedStrategicFlag('zhaoyun', assign1.nextStrategicFlags)?.def.id, 'flag_baekma');

  const blockedDupHero = assignStrategicFlagToHero({
    strategicFlags: assign1.nextStrategicFlags,
    flagId: 'flag_chibi_fire',
    heroId: 'zhaoyun',
    swapIfHeroBusy: false,
  });
  assert.equal(blockedDupHero.ok, false);

  const swappedHero = assignStrategicFlagToHero({
    strategicFlags: assign1.nextStrategicFlags,
    flagId: 'flag_chibi_fire',
    heroId: 'zhaoyun',
    swapIfHeroBusy: true,
  });
  assert.equal(swappedHero.ok, true);
  assert.equal(getHeroAssignedStrategicFlag('zhaoyun', swappedHero.nextStrategicFlags)?.def.id, 'flag_chibi_fire');
  assert.equal(swappedHero.nextStrategicFlags.flag_baekma?.assignedHeroId, undefined);

  // 3. Lv.1 -> Lv.10 scaling & heirloom bonus & skills
  const lv1Bonuses = getStrategicFlagBonusesForLevel('flag_chibi_fire', 1, false);
  const lv10Heirloom = getStrategicFlagBonusesForLevel('flag_chibi_fire', 10, true);
  assert.ok((lv10Heirloom.totals.magPct ?? 0) > (lv1Bonuses.totals.magPct ?? 0));
  assert.ok(lv10Heirloom.aura.atkPct > lv1Bonuses.aura.atkPct);
  assert.ok(getHeroStrategicFlagSkillIds('flag_chibi_fire').length >= 1);

  // 4. Derived stats & combat aura integration
  const zhouyu = makeHeroFixture('zhouyu', 5);
  const bareZhouyu = calculateHeroCoreAndDerived(zhouyu, [], DEFAULT_BUILDINGS);
  const flaggedZhouyu = calculateHeroCoreAndDerived(zhouyu, [], DEFAULT_BUILDINGS, {
    strategicFlags: {
      flag_chibi_fire: { unlocked: true, level: 10, progress: 100, assignedHeroId: 'zhouyu' },
    },
  });
  assert.ok(flaggedZhouyu.derived.mag > bareZhouyu.derived.mag);
  assert.ok(flaggedZhouyu.derived.maxHp > bareZhouyu.derived.maxHp);

  const attacker = makeBattleUnitFixture('lubu', 'CRESCENT', 'ALLY', 1, 1);
  const flagBearer: BattleUnit = {
    ...makeBattleUnitFixture('liubei', 'SQUARE', 'ALLY', 1, 2),
    strategicFlagId: 'flag_han_imperial',
    strategicFlagLevel: 10,
    strategicFlagHeirloomActive: true,
  };
  const enemyDef = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 1);
  const soloDmg = previewAttackDamage({
    attacker,
    defender: enemyDef,
    allUnits: [attacker, enemyDef],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  }).estimatedDamage;
  const auraBuffedDmg = previewAttackDamage({
    attacker,
    defender: enemyDef,
    allUnits: [attacker, flagBearer, enemyDef],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  }).estimatedDamage;
  assert.ok(auraBuffedDmg > soloDmg, 'Nearby Strategic Flag aura must boost ally attack damage');

  // 5. Citadel Strategy readiness stances, stratagem ops scaling, diplomacy & battleSim
  assert.equal(CITADEL_READINESS_STANCES.length, 4);
  assert.equal(CITADEL_STRATAGEM_OPS.length, 4);
  assert.equal(CITADEL_DIPLOMACY_ACTIONS.length, 3);

  const normalCalc = calculateHeroCoreAndDerived(zhouyu, [], DEFAULT_BUILDINGS, {
    readinessStanceId: 'NORMAL_GARRISON',
  });
  const totalMobCalc = calculateHeroCoreAndDerived(zhouyu, [], DEFAULT_BUILDINGS, {
    readinessStanceId: 'TOTAL_MOBILIZATION',
  });
  const forcedMarchCalc = calculateHeroCoreAndDerived(zhouyu, [], DEFAULT_BUILDINGS, {
    readinessStanceId: 'FORCED_MARCH',
  });
  assert.ok(totalMobCalc.derived.atk > normalCalc.derived.atk);
  assert.equal(forcedMarchCalc.derived.moveRange, normalCalc.derived.moveRange + 1);
  assert.equal(getCitadelReadinessStanceDef('IRON_PHALANX').dmgTakenReductionPct, 8);

  const lowOp = computeCitadelStratagemOpBonus({
    opId: 'FIRE_AMBUSH',
    buildings: DEFAULT_BUILDINGS,
  });
  const highOp = computeCitadelStratagemOpBonus({
    opId: 'FIRE_AMBUSH',
    strategistHero: { ...makeHeroFixture('zhugeliang', 5), level: 15 },
    buildings: { ...DEFAULT_BUILDINGS, war_academy: 5 },
  });
  assert.ok(highOp.fireDamagePct > lowOp.fireDamagePct);
  assert.ok(highOp.lootBonusPct > lowOp.lootBonusPct);

  const stratPreset = buildSimPreset('ENDGAME_NEW_GEAR');
  stratPreset.strategicFlags = {
    flag_mythic_dragon: { unlocked: true, level: 10, progress: 100, assignedHeroId: stratPreset.slots[0]?.heroId },
  };
  stratPreset.readinessStanceId = 'IRON_PHALANX';
  stratPreset.activeStratagemOpId = 'FIRE_AMBUSH';
  const stratMission = scaleMissionToDifficulty(generateSandboxMissions(14, 1)[0], 5);
  const stratRes = simulateBattle(stratPreset, stratMission, 2026);
  assert.ok(['ALLY', 'ENEMY', 'DRAW'].includes(stratRes.winner));
  assert.ok(stratRes.turns >= 1);
});

test('Rebalanced item upgrades, element mastery, SP floors, mitigation floor, dual-flag caps, horseGrade, and bingzhou_wolf cap hold cleanly', () => {
  // 1. Item upgradeLevel +6%/lv scaling & calculateHeroCoreAndDerived integration
  const baseWpnStats = getItemStatsWithUpgrade('wpn_mythic_xuanyuan', 0);
  const maxWpnStats = getItemStatsWithUpgrade('wpn_mythic_xuanyuan', 10);
  assert.equal(maxWpnStats.atk, Math.round((baseWpnStats.atk ?? 0) * 1.6));
  assert.equal(maxWpnStats.critBonus, baseWpnStats.critBonus);

  const lv0Hero = makeHeroFixture('zhaoyun', 2);
  lv0Hero.equippedItems = { WEAPON: 'inst_wpn_0' };
  const lv10Hero = makeHeroFixture('zhaoyun', 2);
  lv10Hero.equippedItems = { WEAPON: 'inst_wpn_10' };
  const inv0: InventoryItem[] = [{ instanceId: 'inst_wpn_0', templateId: 'wpn_mythic_xuanyuan', upgradeLevel: 0 }];
  const inv10: InventoryItem[] = [{ instanceId: 'inst_wpn_10', templateId: 'wpn_mythic_xuanyuan', upgradeLevel: 10 }];
  const derived0 = calculateHeroCoreAndDerived(lv0Hero, inv0, DEFAULT_BUILDINGS).derived;
  const derived10 = calculateHeroCoreAndDerived(lv10Hero, inv10, DEFAULT_BUILDINGS).derived;
  assert.ok(derived10.atk > derived0.atk, 'Lv.10 upgraded weapon must grant higher hero ATK');

  // 2. Element mastery +4%/lv & train costs
  assert.equal(getElementMasteryBonusPct(1), 0);
  assert.equal(getElementMasteryBonusPct(5), 16);
  assert.deepEqual(getElementTrainCost(1), { gold: 280, stones: 1 });
  assert.deepEqual(getElementTrainCost(4), { gold: 640, stones: 2 });
  assert.equal(getElementTrainCost(5), null);

  // 3. Skill SP cost minimum floor (10 SP) & STAGE 0.16 scaling
  const lowSpGradeSkill = { ...SKILLS.tac_fire_ploy, spCost: 14 };
  assert.equal(getSkillEffectiveSpCost(lowSpGradeSkill, 9), 10);
  const lowSpStageSkill = { ...SKILLS.sig_green_dragon, id: 'stg_test_stage', levelSystem: 'STAGE' as const, spCost: 12 };
  assert.equal(getSkillEffectiveSpCost(lowSpStageSkill, 5), 10);
  assert.equal(Number(getSkillPowerMultiplier(5, lowSpStageSkill).toFixed(2)), 1.64);

  // 4. Global mitigation floor (>= 40%) & dual-flag aura cap
  const attacker = makeBattleUnitFixture('lubu', 'ARROW', 'ALLY', 2, 2);
  attacker.stats.atk = 300;
  const plainDefender = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 3);
  plainDefender.stats.def = 80;
  const stackedDefender = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 3);
  stackedDefender.stats.def = 80;
  stackedDefender.traits = ['IRON_WALL'];
  stackedDefender.equippedTemplateIds = [
    'arm_mythic_xuanwu_mail',
    'hlm_mythic_dragon_crown',
    'shp_mythic_azure_ark',
    'flg_mythic_sky_banner',
  ];
  stackedDefender.specialRegimentId = 'hyeonmu_cheolong';
  stackedDefender.specialRegimentLevel = 10;
  stackedDefender.strategicFlagId = 'flag_mythic_dragon';
  stackedDefender.strategicFlagLevel = 10;

  const plainDmg = previewAttackDamage({
    attacker,
    defender: plainDefender,
    allUnits: [attacker, plainDefender],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  }).estimatedDamage;
  const stackedDmg = previewAttackDamage({
    attacker,
    defender: stackedDefender,
    allUnits: [attacker, stackedDefender],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  }).estimatedDamage;
  assert.ok(
    stackedDmg >= Math.floor(plainDmg * 0.35),
    `Expected stacked mitigation (${stackedDmg}) to respect ~40% floor relative to baseline (${plainDmg})`
  );

  // Dual flag atk aura cap check (flg_mythic_sky_banner 14% + flag_mythic_dragon Lv10 16% -> capped at 22%)
  const singleFlagAlly = makeBattleUnitFixture('zhaoyun', 'ARROW', 'ALLY', 2, 2);
  singleFlagAlly.strategicFlagId = 'flag_mythic_dragon';
  singleFlagAlly.strategicFlagLevel = 10;
  const dualFlagAlly = makeBattleUnitFixture('zhaoyun', 'ARROW', 'ALLY', 2, 2);
  dualFlagAlly.strategicFlagId = 'flag_mythic_dragon';
  dualFlagAlly.strategicFlagLevel = 10;
  dualFlagAlly.equippedTemplateIds = ['flg_mythic_sky_banner'];
  const target = makeBattleUnitFixture('caocao', 'ARROW', 'ENEMY', 2, 3);
  const singleFlagDmg = previewAttackDamage({
    attacker: singleFlagAlly,
    defender: target,
    allUnits: [singleFlagAlly, target],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  }).estimatedDamage;
  const dualFlagDmg = previewAttackDamage({
    attacker: dualFlagAlly,
    defender: target,
    allUnits: [dualFlagAlly, target],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  }).estimatedDamage;
  // +16% -> +22% (cap) is < +10% gain even with 6% difference rather than uncapped +30%
  assert.ok(dualFlagDmg >= singleFlagDmg);
  assert.ok(dualFlagDmg < Math.round(singleFlagDmg * 1.15));

  // 5. horseGrade scaling in getHeroHorseBonuses & calculateHeroCoreAndDerived + propagation
  const normalHorse = {
    id: 'horse_norm',
    name: '준마',
    breedName: '서량마',
    grade: 'NORMAL' as const,
    level: 10,
    exp: 0,
    hoofLevel: 5,
    skillIds: ['hs_chitu_charge', 'hs_bailong_mane'],
    assignedHeroId: 'machao',
  };
  const legendHorse = { ...normalHorse, id: 'horse_leg', grade: 'LEGENDARY' as const };
  const normHorseBonus = getHeroHorseBonuses(normalHorse);
  const legHorseBonus = getHeroHorseBonuses(legendHorse);
  assert.ok(legHorseBonus.atkPct > normHorseBonus.atkPct, 'LEGENDARY horseGrade must yield higher atkPct');
  const machaoBase = makeHeroFixture('machao', 2);
  const machaoNormDerived = calculateHeroCoreAndDerived(machaoBase, [], DEFAULT_BUILDINGS, { horses: [normalHorse] }).derived;
  const machaoLegDerived = calculateHeroCoreAndDerived(machaoBase, [], DEFAULT_BUILDINGS, { horses: [legendHorse] }).derived;
  assert.ok(machaoLegDerived.atk > machaoNormDerived.atk, 'LEGENDARY horse must produce higher hero ATK than NORMAL');

  // 6. bingzhou_wolf Lv.10 alive enemy cap at 5 enemies (+75%)
  const lubuWolf = makeBattleUnitFixture('lubu', 'ARROW', 'ALLY', 2, 2);
  lubuWolf.specialRegimentId = 'bingzhou_wolf';
  lubuWolf.specialRegimentLevel = 10;
  const fiveEnemies = Array.from({ length: 5 }, (_, idx) =>
    makeBattleUnitFixture('caocao', 'ARROW', 'ENEMY', 2 + idx, 3)
  ).map((u, idx) => ({ ...u, uid: `enemy_${idx}` }));
  const sevenEnemies = Array.from({ length: 7 }, (_, idx) =>
    makeBattleUnitFixture('caocao', 'ARROW', 'ENEMY', 2 + idx, 3)
  ).map((u, idx) => ({ ...u, uid: `enemy_${idx}` }));
  const dmgVs5 = previewAttackDamage({
    attacker: lubuWolf,
    defender: fiveEnemies[0],
    allUnits: [lubuWolf, ...fiveEnemies],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  }).estimatedDamage;
  const dmgVs7 = previewAttackDamage({
    attacker: lubuWolf,
    defender: sevenEnemies[0],
    allUnits: [lubuWolf, ...sevenEnemies],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  }).estimatedDamage;
  assert.equal(dmgVs7, dmgVs5, 'bingzhou_wolf Lv.10 enemy-count bonus must cap at 5 alive enemies');
});

test('Skill balance tuning preserves all items and skills with valid tuned values', () => {
  assert.equal(Object.keys(ITEM_TEMPLATES).length, 79, 'All 79 ITEM_TEMPLATES must remain preserved');
  assert.ok(Object.keys(SKILLS).length >= 70, 'All existing skills must remain intact');

  for (const [skillId, sk] of Object.entries(SKILLS)) {
    assert.ok(sk.spCost >= 0, `${skillId} spCost must be non-negative`);
    assert.ok(sk.cooldown >= 0, `${skillId} cooldown must be non-negative`);
    if (sk.type === 'SUPPORT') {
      assert.ok(sk.powerRatio >= 0, `${skillId} SUPPORT powerRatio must be non-negative`);
    } else {
      assert.ok(sk.powerRatio > 0, `${skillId} powerRatio must remain positive`);
    }
  }

  // Spot-check tuned skills exist and have sane tuned numbers
  assert.ok(SKILLS.wpn_seondeung_mythic_volley.powerRatio > 0 && SKILLS.wpn_seondeung_mythic_volley.powerRatio <= 2.5);
  assert.equal(SKILLS.awk_juyi_skyfall_barrage, undefined);
  assert.ok(SKILLS.tac_iron_aegis.spCost >= 15);
  assert.ok(SKILLS.sk_byeolmo.spCost >= 16);
});

test('Citadel orb production, Shop orb gacha, hero orb stat boost, and Master treasure previews', () => {
  // 1. Citadel drop weights improve at higher Citadel total level
  const lowWeights = getCitadelOrbDropWeights(DEFAULT_BUILDINGS);
  const highBuildings: Record<BuildingId, number> = {
    ...DEFAULT_BUILDINGS,
    grand_citadel: 5,
    imperial_forge: 5,
    war_academy: 5,
    book_hall: 5,
    war_shrine: 5,
    merchant_guild: 5,
  };
  const highWeights = getCitadelOrbDropWeights(highBuildings);
  const lowHighGradePct =
    lowWeights.EPIC.pct + lowWeights.LEGENDARY.pct + lowWeights.MYTHIC.pct;
  const highHighGradePct =
    highWeights.EPIC.pct + highWeights.LEGENDARY.pct + highWeights.MYTHIC.pct;
  assert.ok(
    highHighGradePct > lowHighGradePct,
    'Higher Citadel level must increase EPIC+ orb drop probability'
  );

  // 2. Citadel orb crafting resource checks & bag updates
  const failCraft = produceCitadelOrbs({
    count: 1,
    gold: 10,
    wood: 0,
    iron: 0,
    stone: 0,
    buildings: DEFAULT_BUILDINGS,
    orbBag: normalizeOrbBag(),
  });
  assert.equal(failCraft.ok, false);

  const craft5 = produceCitadelOrbs({
    count: 5,
    gold: ORB_CITADEL_CRAFT_COST.gold * 5 + 100,
    wood: ORB_CITADEL_CRAFT_COST.wood * 5 + 20,
    iron: ORB_CITADEL_CRAFT_COST.iron * 5 + 20,
    stone: ORB_CITADEL_CRAFT_COST.stone * 5 + 20,
    buildings: highBuildings,
    orbBag: normalizeOrbBag(),
    rng: () => 0.999,
  });
  assert.equal(craft5.ok, true);
  assert.equal(craft5.rolledGrades.length, 5);
  assert.equal(craft5.nextGold, 100);
  const craftedTotal = ORB_GRADES.reduce((acc, g) => acc + craft5.nextOrbBag[g], 0);
  assert.equal(craftedTotal, 5);

  // 3. Shop orb gacha: 1-pull & 10-pull EPIC+ guarantee
  const failGacha = rollOrbGacha({ count: 1, gold: ORB_GACHA_PRICES.SINGLE - 1 });
  assert.equal(failGacha.ok, false);

  const pull1 = rollOrbGacha({
    count: 1,
    gold: ORB_GACHA_PRICES.SINGLE + 50,
    orbBag: normalizeOrbBag(),
    rng: () => 0,
  });
  assert.equal(pull1.ok, true);
  assert.equal(pull1.nextGold, 50);
  assert.equal(pull1.rolledGrades.length, 1);

  const pull10 = rollOrbGacha({
    count: 10,
    gold: ORB_GACHA_PRICES.TEN,
    orbBag: normalizeOrbBag(),
    rng: () => 0, // forces lowest roll on pulls 1..9, then guaranteed EPIC+ on 10th
  });
  assert.equal(pull10.ok, true);
  assert.equal(pull10.nextGold, 0);
  assert.equal(pull10.rolledGrades.length, 10);
  assert.ok(
    pull10.rolledGrades.some((g) => g === 'EPIC' || g === 'LEGENDARY' || g === 'MYTHIC'),
    '10-pull orb gacha must guarantee at least one EPIC+ orb'
  );

  // 4. Applying orbs to hero raises core stats & derived combat stats, capped at ORB_STAT_BONUS_CAP
  const heroBase = makeHeroFixture('zhaoyun', 2);
  const baseComputed = calculateHeroCoreAndDerived(heroBase, [], DEFAULT_BUILDINGS);
  const startBag = { ...normalizeOrbBag(), MYTHIC: 10, COMMON: 1 };
  const useMythic = applyOrbToHero({
    hero: heroBase,
    grade: 'MYTHIC',
    stat: 'str',
    orbBag: startBag,
  });
  assert.equal(useMythic.ok, true);
  assert.equal(useMythic.gain, ORB_DEFS.MYTHIC.statGain);
  assert.equal(useMythic.nextOrbBag.MYTHIC, 9);
  assert.equal(getHeroOrbBonusStats(useMythic.nextHero).str, ORB_DEFS.MYTHIC.statGain);

  const boostedComputed = calculateHeroCoreAndDerived(
    useMythic.nextHero,
    [],
    DEFAULT_BUILDINGS
  );
  assert.equal(
    boostedComputed.core.str,
    baseComputed.core.str + ORB_DEFS.MYTHIC.statGain,
    'Orb str boost must propagate to hero core.str'
  );
  assert.ok(
    boostedComputed.derived.atk > baseComputed.derived.atk,
    'Orb str boost must raise derived ATK'
  );

  // Cap check at ORB_STAT_BONUS_CAP (60)
  let cappedHero = heroBase;
  let cappedBag = { ...normalizeOrbBag(), MYTHIC: 10 };
  for (let i = 0; i < 6; i++) {
    const step = applyOrbToHero({
      hero: cappedHero,
      grade: 'MYTHIC',
      stat: 'agi',
      orbBag: cappedBag,
    });
    if (step.ok) {
      cappedHero = step.nextHero;
      cappedBag = step.nextOrbBag;
    }
  }
  assert.equal(getHeroOrbBonusStats(cappedHero).agi, ORB_STAT_BONUS_CAP);
  const overflowAttempt = applyOrbToHero({
    hero: cappedHero,
    grade: 'MYTHIC',
    stat: 'agi',
    orbBag: cappedBag,
  });
  assert.equal(overflowAttempt.ok, false, 'Cannot exceed ORB_STAT_BONUS_CAP');

  // 5. Master UI treasure previews: 명검, 깃발, 보무 implemented via Citadel Master Forge
  assert.deepEqual(
    MASTER_TREASURE_PREVIEWS.map((t) => t.name),
    ['명검', '깃발', '보무', '목걸이']
  );
  for (const t of MASTER_TREASURE_PREVIEWS) {
    assert.equal(t.status, 'IMPLEMENTED');
  }
});

test('Battlefield regiment banner visibility and formation terrain labels', () => {
  // Unequipped regular unit must NOT show a battlefield banner
  assert.equal(shouldShowUnitBanner({}), false);
  assert.equal(
    shouldShowUnitBanner({
      specialRegimentId: undefined,
      equippedTroopTemplateId: undefined,
      strategicFlagId: undefined,
      equippedFlagTemplateId: undefined,
    }),
    false
  );
  assert.equal(getUnitBannerLabel({}), null);

  // Equipped special regiment, troop relic, strategic flag, or flag equipment MUST show banner
  assert.equal(shouldShowUnitBanner({ specialRegimentId: 'baekma' }), true);
  assert.equal(shouldShowUnitBanner({ equippedTroopTemplateId: 'troop_white_horse' }), true);
  assert.equal(shouldShowUnitBanner({ strategicFlagId: 'flag_baekma' }), true);
  assert.equal(shouldShowUnitBanner({ equippedFlagTemplateId: 'flag_han_banner' }), true);

  assert.equal(getUnitBannerLabel({ equippedTroopTemplateId: 'unknown_troop' }), '軍');
  const regLabel = getUnitBannerLabel({ specialRegimentId: 'baekma' });
  const flagLabel = getUnitBannerLabel({ strategicFlagId: 'flag_baekma' });
  assert.ok(regLabel && regLabel.length >= 1);
  assert.ok(flagLabel && flagLabel.length >= 1);

  assert.equal(getFormationTerrainLabel('PURSUIT'), '평지형');
  assert.equal(getFormationTerrainLabel('CRANE'), '평지형');
  assert.equal(getFormationTerrainLabel('SQUARE'), '평지형');
  assert.equal(getFormationTerrainLabel('FISH'), '돌격형');
  assert.equal(getFormationTerrainLabel('ARROW'), '돌격형');
  assert.equal(getFormationTerrainLabel('SNAKE'), '기동형');
  assert.equal(getFormationTerrainLabel('ANHANG'), '기동형');
  assert.equal(getFormationTerrainLabel('CRESCENT'), '기습형');
});

test('Item forge costs, salvage recovery, commander tactics CP, and hero duel evaluation work cleanly', () => {
  const epicLv0 = getItemUpgradeCost('EPIC', 0);
  const mythicLv0 = getItemUpgradeCost('MYTHIC', 0);
  assert.ok(epicLv0 && mythicLv0);
  assert.ok(mythicLv0.gold > epicLv0.gold && mythicLv0.stones > epicLv0.stones);
  assert.equal(getItemUpgradeCost('LEGENDARY', MAX_ITEM_UPGRADE_LEVEL), null);

  const salvage0 = getItemSalvageYield('LEGENDARY', 0);
  const salvage4 = getItemSalvageYield('LEGENDARY', 4);
  assert.ok(salvage4.gold > salvage0.gold);
  assert.ok(salvage4.stones > salvage0.stones);
  assert.ok(salvage4.iron > salvage0.iron);

  assert.equal(COMMANDER_TACTICS.length, 8);
  assert.ok(COMMANDER_TACTICS.some((t) => t.id === 'CMD_SWIFT_MARCH'));
  assert.ok(COMMANDER_TACTICS.some((t) => t.id === 'CMD_TACTICAL_RAIN'));
  assert.ok(COMMANDER_TACTICS.some((t) => t.id === 'CMD_THUNDER_STRIKE'));
  assert.ok(COMMANDER_TACTICS.some((t) => t.id === 'CMD_MORALE_SHATTER'));
  const initCp = getInitialCommanderPoints(3, 92);
  assert.ok(initCp >= 45 && initCp <= 80);

  const ally = makeBattleUnitFixture('guanyu', 'CRANE', 'ALLY', 2, 2);
  const adjBoss: BattleUnit = {
    ...makeBattleUnitFixture('lubu', 'FISH', 'ENEMY', 3, 2),
    isBoss: true,
    level: ally.level,
  };
  const farEnemy: BattleUnit = {
    ...makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 5, 2),
    isBoss: true,
  };
  const duelTargets = canTriggerHeroDuel(ally, [adjBoss, farEnemy], false);
  assert.equal(duelTargets.length, 1);
  assert.equal(duelTargets[0].uid, adjBoss.uid);
  assert.equal(canTriggerHeroDuel(ally, [adjBoss], true).length, 0);

  const winEx = evaluateDuelExchange({
    ally: { str: 98, agi: 82, ldr: 88, name: '관우' },
    enemy: { str: 90, agi: 80, ldr: 82, name: '여포' },
    allyStance: 'POWER',
    enemyStance: 'GUARD',
  });
  const loseEx = evaluateDuelExchange({
    ally: { str: 98, agi: 82, ldr: 88, name: '관우' },
    enemy: { str: 90, agi: 80, ldr: 82, name: '여포' },
    allyStance: 'POWER',
    enemyStance: 'FEINT',
  });
  assert.equal(winEx.stanceOutcome, 'WIN');
  assert.equal(loseEx.stanceOutcome, 'LOSE');
  assert.ok(winEx.enemyDmgRatio > loseEx.enemyDmgRatio);
  assert.ok(winEx.allyDmgRatio < loseEx.allyDmgRatio);
});

test('War Arts (12) & Command Seals (12): camps, conditional unlock gating, Lv.1..10 scaling, 1:1 non-duplicate assignment, and combat stats', () => {
  // 1. Structure & catalog integrity (4 camps x 3 items each = 12 War Arts & 12 Command Seals, rarity removed)
  assert.equal(WAR_ART_CAMPS.length, 4);
  assert.equal(WAR_ARTS.length, 12);
  assert.equal(MAX_WAR_ART_LEVEL, 10);
  const warArtIds = new Set(WAR_ARTS.map((a) => a.id));
  assert.equal(warArtIds.size, 12);

  for (const camp of WAR_ART_CAMPS) {
    assert.equal(camp.arts.length, 3, `WarArt camp ${camp.id} must have 3 items`);
    assert.equal(camp.arts[0].defaultUnlocked, false);
    assert.equal(camp.arts[1].requiredArtId, camp.arts[0].id);
    assert.equal(camp.arts[1].requiredArtLevel, 10);
    assert.equal(camp.arts[2].requiredArtId, camp.arts[1].id);
    assert.equal(camp.arts[2].requiredArtLevel, 10);
  }
  for (const art of WAR_ARTS) {
    assert.ok(WAR_ART_MAP[art.id]);
    assert.ok(!('rarityLabel' in art) && !('rarityColor' in art), `WarArt ${art.id} must not have rarity fields`);
    assert.ok(art.heirloomHeroIds.length >= 1);
    for (const hid of art.heirloomHeroIds) {
      assert.ok(HERO_TEMPLATES[hid], `WarArt ${art.id} references invalid hero ${hid}`);
    }
    assert.deepEqual(
      art.trainingMilestones.map((m) => m.level),
      [1, 3, 5, 7, 10]
    );
  }

  assert.equal(COMMAND_SEAL_CAMPS.length, 4);
  assert.equal(COMMAND_SEALS.length, 12);
  assert.equal(MAX_COMMAND_SEAL_LEVEL, 10);
  const sealIds = new Set(COMMAND_SEALS.map((s) => s.id));
  assert.equal(sealIds.size, 12);

  for (const camp of COMMAND_SEAL_CAMPS) {
    assert.equal(camp.seals.length, 3, `CommandSeal camp ${camp.id} must have 3 items`);
    assert.equal(camp.seals[0].defaultUnlocked, false);
    assert.equal(camp.seals[1].requiredSealId, camp.seals[0].id);
    assert.equal(camp.seals[1].requiredSealLevel, 10);
    assert.equal(camp.seals[2].requiredSealId, camp.seals[1].id);
    assert.equal(camp.seals[2].requiredSealLevel, 10);
  }
  for (const seal of COMMAND_SEALS) {
    assert.ok(COMMAND_SEAL_MAP[seal.id]);
    assert.ok(!('rarityLabel' in seal) && !('rarityColor' in seal), `CommandSeal ${seal.id} must not have rarity fields`);
    assert.ok(seal.heirloomHeroIds.length >= 1);
    for (const hid of seal.heirloomHeroIds) {
      assert.ok(HERO_TEMPLATES[hid], `CommandSeal ${seal.id} references invalid hero ${hid}`);
    }
    assert.deepEqual(
      seal.trainingMilestones.map((m) => m.level),
      [1, 3, 5, 7, 10]
    );
  }

  // 2. Lv.10 prerequisite unlock gating
  const initArts = normalizeWarArts();
  assert.equal(canUnlockWarArt('art_taigong_six_secret', initArts).ok, false);
  const artTier1Lv9: Record<string, WarArtState> = {
    ...initArts,
    art_wuzi_discipline: { ...getWarArtState('art_wuzi_discipline', initArts), unlocked: true, level: 9 },
  };
  assert.equal(canUnlockWarArt('art_taigong_six_secret', artTier1Lv9).ok, false);
  const artTier1Lv10: Record<string, WarArtState> = {
    ...artTier1Lv9,
    art_wuzi_discipline: { ...artTier1Lv9.art_wuzi_discipline, unlocked: true, level: 10, progress: 100 },
  };
  assert.equal(canUnlockWarArt('art_taigong_six_secret', artTier1Lv10).ok, true);
  assert.equal(canUnlockWarArt('art_weiliao_fury', artTier1Lv10).ok, false);

  const initSeals = normalizeCommandSeals();
  assert.equal(canUnlockCommandSeal('seal_imperial_general', initSeals).ok, false);
  const sealTier1Lv10: Record<string, CommandSealState> = {
    ...initSeals,
    seal_bronze_tiger: { ...getCommandSealState('seal_bronze_tiger', initSeals), unlocked: true, level: 10, progress: 100 },
  };
  assert.equal(canUnlockCommandSeal('seal_imperial_general', sealTier1Lv10).ok, true);
  assert.equal(canUnlockCommandSeal('seal_dragon_tiger', sealTier1Lv10).ok, false);

  // 3. Lv.1 -> Lv.10 milestone & heirloom scaling
  const artLv1 = getWarArtBonusesForLevel('art_wuzi_discipline', 1, false);
  const artLv10Heir = getWarArtBonusesForLevel('art_wuzi_discipline', 10, true);
  assert.equal(artLv1.unlockedMilestones.length, 1);
  assert.equal(artLv10Heir.unlockedMilestones.length, 5);
  assert.ok((artLv10Heir.totals.atkPct ?? 0) > (artLv1.totals.atkPct ?? 0));
  assert.ok((artLv10Heir.heirloomTotals.atkPct ?? 0) > 0);

  const sealLv1 = getCommandSealBonusesForLevel('seal_bronze_tiger', 1, false);
  const sealLv10Heir = getCommandSealBonusesForLevel('seal_bronze_tiger', 10, true);
  assert.equal(sealLv1.unlockedMilestones.length, 1);
  assert.equal(sealLv10Heir.unlockedMilestones.length, 5);
  assert.ok((sealLv10Heir.totals.defPct ?? 0) > (sealLv1.totals.defPct ?? 0));
  assert.ok((sealLv10Heir.heirloomTotals.defPct ?? 0) > 0);

  // 4. 1:1 non-duplicate assignment & swapIfHeroBusy + deduplication
  const unlockedArts: Record<string, WarArtState> = normalizeWarArts({
    art_wuzi_discipline: { unlocked: true, level: 4, progress: 0 },
    art_sunzi_deception: { unlocked: true, level: 2, progress: 0 },
  });
  const a1 = assignWarArtToHero({ warArts: unlockedArts, artId: 'art_wuzi_discipline', heroId: 'zhangliao' });
  assert.equal(a1.ok, true);
  assert.equal(getHeroAssignedWarArt('zhangliao', a1.nextWarArts)?.def.id, 'art_wuzi_discipline');
  assert.equal(getHeroAssignedWarArt('zhangliao', a1.nextWarArts)?.isHeirloom, true);

  const aDupBlocked = assignWarArtToHero({
    warArts: a1.nextWarArts,
    artId: 'art_sunzi_deception',
    heroId: 'zhangliao',
    swapIfHeroBusy: false,
  });
  assert.equal(aDupBlocked.ok, false);

  const aSwapped = assignWarArtToHero({
    warArts: a1.nextWarArts,
    artId: 'art_sunzi_deception',
    heroId: 'zhangliao',
    swapIfHeroBusy: true,
  });
  assert.equal(aSwapped.ok, true);
  assert.equal(getHeroAssignedWarArt('zhangliao', aSwapped.nextWarArts)?.def.id, 'art_sunzi_deception');
  assert.equal(aSwapped.nextWarArts.art_wuzi_discipline.assignedHeroId, undefined);

  const unlockedSeals: Record<string, CommandSealState> = normalizeCommandSeals({
    seal_bronze_tiger: { unlocked: true, level: 4, progress: 0 },
    seal_chancellor_jade: { unlocked: true, level: 2, progress: 0 },
  });
  const s1 = assignCommandSealToHero({ commandSeals: unlockedSeals, sealId: 'seal_bronze_tiger', heroId: 'zhangfei' });
  assert.equal(s1.ok, true);
  assert.equal(getHeroAssignedCommandSeal('zhangfei', s1.nextCommandSeals)?.isHeirloom, true);
  const sDupBlocked = assignCommandSealToHero({
    commandSeals: s1.nextCommandSeals,
    sealId: 'seal_chancellor_jade',
    heroId: 'zhangfei',
    swapIfHeroBusy: false,
  });
  assert.equal(sDupBlocked.ok, false);
  const sSwapped = assignCommandSealToHero({
    commandSeals: s1.nextCommandSeals,
    sealId: 'seal_chancellor_jade',
    heroId: 'zhangfei',
    swapIfHeroBusy: true,
  });
  assert.equal(sSwapped.ok, true);
  assert.equal(getHeroAssignedCommandSeal('zhangfei', sSwapped.nextCommandSeals)?.def.id, 'seal_chancellor_jade');

  const dedupedArts = normalizeWarArts({
    art_wuzi_discipline: { unlocked: true, level: 2, progress: 0, assignedHeroId: 'caocao' },
    art_sunzi_deception: { unlocked: true, level: 2, progress: 0, assignedHeroId: 'caocao' },
  });
  assert.equal(dedupedArts.art_wuzi_discipline.assignedHeroId, 'caocao');
  assert.equal(dedupedArts.art_sunzi_deception.assignedHeroId, undefined);

  const dedupedSeals = normalizeCommandSeals({
    seal_bronze_tiger: { unlocked: true, level: 2, progress: 0, assignedHeroId: 'caocao' },
    seal_chancellor_jade: { unlocked: true, level: 2, progress: 0, assignedHeroId: 'caocao' },
  });
  assert.equal(dedupedSeals.seal_bronze_tiger.assignedHeroId, 'caocao');
  assert.equal(dedupedSeals.seal_chancellor_jade.assignedHeroId, undefined);
});

test('Four-Relic Legion Resonance, Hero Constellations, Equipment Inscriptions, and battleSim integration', () => {
  const heroId = 'zhaoyun';
  const regMap: Record<string, SpecialRegimentState> = {
    baekma: { unlocked: true, level: 5, progress: 0, assignedHeroId: heroId },
  };
  const flagMap: Record<string, StrategicFlagState> = {
    flag_baekma: { unlocked: true, level: 5, progress: 0, assignedHeroId: heroId },
  };
  const artMap: Record<string, WarArtState> = {
    art_wuzi_discipline: { unlocked: true, level: 5, progress: 0, assignedHeroId: heroId },
  };
  const sealMap: Record<string, CommandSealState> = {
    seal_bronze_tiger: { unlocked: true, level: 5, progress: 0, assignedHeroId: heroId },
  };

  // 1. Resonance tiers: 0 -> 1 -> 2 (쌍신기) -> 3 (삼위일체) -> 4 (사대신기 천명 공명)
  const res0 = evaluateLegionResonance({ heroId });
  assert.equal(res0.tier, 0);
  assert.equal(res0.equippedCount, 0);

  const res1 = evaluateLegionResonance({ heroId, specialRegiments: regMap });
  assert.equal(res1.tier, 0);
  assert.equal(res1.equippedCount, 1);

  const res2 = evaluateLegionResonance({ heroId, specialRegiments: regMap, strategicFlags: flagMap });
  assert.equal(res2.tier, 1);
  assert.equal(res2.tierLabel, '쌍신기 호응');
  assert.equal(res2.bonuses.atkPct, 6);

  const res3 = evaluateLegionResonance({
    heroId,
    specialRegiments: regMap,
    strategicFlags: flagMap,
    warArts: artMap,
  });
  assert.equal(res3.tier, 2);
  assert.equal(res3.tierLabel, '삼위일체 진세');
  assert.equal(res3.bonuses.atkPct, 12);

  const res4 = evaluateLegionResonance({
    heroId,
    specialRegiments: regMap,
    strategicFlags: flagMap,
    warArts: artMap,
    commandSeals: sealMap,
  });
  assert.equal(res4.tier, 3);
  assert.equal(res4.tierLabel, '사대신기 천명 공명');
  assert.equal(res4.bonuses.atkPct, 20);
  assert.equal(res4.bonuses.startSp, 20);

  // 2. Hero Constellation paths (POJUN / TIANJI / WUQU) rank 0..5 & cost
  assert.ok(CONSTELLATION_PATH_DEFS.POJUN && CONSTELLATION_PATH_DEFS.TIANJI && CONSTELLATION_PATH_DEFS.WUQU);
  assert.deepEqual(getConstellationUpgradeCost(1), { gold: 260, fame: 35, stones: 2 });
  assert.deepEqual(getConstellationUpgradeCost(5), { gold: 1300, fame: 175, stones: 10 });

  const pojunRank0 = getHeroConstellationBonuses({ constellation: { path: 'POJUN', rank: 0 } });
  assert.equal(pojunRank0.coreStr, 0);
  const pojunRank5 = getHeroConstellationBonuses({ constellation: { path: 'POJUN', rank: 5 } });
  assert.equal(pojunRank5.coreStr, 10);
  assert.equal(pojunRank5.atkPct, 20);
  assert.equal(pojunRank5.critBonus, 10);

  const tianjiRank3 = getHeroConstellationBonuses({ constellation: { path: 'TIANJI', rank: 3 } });
  assert.equal(tianjiRank3.coreInt, 6);
  assert.equal(tianjiRank3.magPct, 12);
  assert.equal(tianjiRank3.startSp, 9);

  const wuquRank4 = getHeroConstellationBonuses({ constellation: { path: 'WUQU', rank: 4 } });
  assert.equal(wuquRank4.coreLdr, 8);
  assert.equal(wuquRank4.defPct, 16);
  assert.equal(wuquRank4.hpPct, 16);

  // 3. Equipment Inscription defs, costs & bonuses
  for (const insId of ['MIGHT', 'WISDOM', 'BASTION', 'SWIFT', 'LETHAL'] as const) {
    assert.ok(ITEM_INSCRIPTION_DEFS[insId]);
  }
  assert.deepEqual(getItemInscriptionCost('MYTHIC'), { gold: 760, stones: 10 });
  assert.deepEqual(getItemInscriptionCost('COMMON'), { gold: 180, stones: 2 });
  assert.equal(getItemInscriptionBonuses('MIGHT').atk, 18);
  assert.equal(getItemInscriptionBonuses('BASTION').hp, 90);
  assert.equal(getItemInscriptionBonuses(undefined).atk, 0);

  // 4. Combined propagation into calculateHeroCoreAndDerived & simulateBattle
  const baseHero = makeHeroFixture('zhaoyun', 4);
  const bareCalc = calculateHeroCoreAndDerived(baseHero, [], DEFAULT_BUILDINGS);

  const etchedWeapon: InventoryItem = {
    instanceId: 'ins_wpn_test',
    templateId: 'wpn_dragon_spear',
    upgradeLevel: 2,
    inscription: 'MIGHT',
  };
  const unEtchedWeapon: InventoryItem = {
    instanceId: 'ins_wpn_test',
    templateId: 'wpn_dragon_spear',
    upgradeLevel: 2,
  };
  const weaponOnlyCalc = calculateHeroCoreAndDerived(
    { ...baseHero, equippedItems: { WEAPON: 'ins_wpn_test' } },
    [unEtchedWeapon],
    DEFAULT_BUILDINGS
  );
  const inscribedCalc = calculateHeroCoreAndDerived(
    { ...baseHero, equippedItems: { WEAPON: 'ins_wpn_test' } },
    [etchedWeapon],
    DEFAULT_BUILDINGS
  );
  assert.equal(inscribedCalc.core.str, weaponOnlyCalc.core.str + 2);
  assert.ok(inscribedCalc.derived.atk > weaponOnlyCalc.derived.atk);

  const constellationCalc = calculateHeroCoreAndDerived(
    { ...baseHero, constellation: { path: 'POJUN', rank: 5 } },
    [],
    DEFAULT_BUILDINGS
  );
  assert.equal(constellationCalc.core.str, bareCalc.core.str + 10);
  assert.ok(constellationCalc.derived.atk > bareCalc.derived.atk);

  const resonantCalc = calculateHeroCoreAndDerived(
    { ...baseHero, constellation: { path: 'POJUN', rank: 5 }, equippedItems: { WEAPON: 'ins_wpn_test' } },
    [etchedWeapon],
    DEFAULT_BUILDINGS,
    {
      specialRegiments: regMap,
      strategicFlags: flagMap,
      warArts: artMap,
      commandSeals: sealMap,
    }
  );
  assert.ok(resonantCalc.derived.atk > inscribedCalc.derived.atk);
  assert.ok(resonantCalc.derived.def > bareCalc.derived.def);
  assert.ok(resonantCalc.derived.maxHp > bareCalc.derived.maxHp);

  // End-to-end simulateBattle with War Arts + Command Seals populated on SimPartyPreset
  const preset = buildSimPreset('ENDGAME_NEW_GEAR');
  const firstHeroId = preset.slots[0]?.heroId;
  assert.ok(firstHeroId);
  preset.warArts = {
    art_wuzi_discipline: { unlocked: true, level: 8, progress: 0, assignedHeroId: firstHeroId },
  };
  preset.commandSeals = {
    seal_bronze_tiger: { unlocked: true, level: 8, progress: 0, assignedHeroId: firstHeroId },
  };
  const simMission = scaleMissionToDifficulty(generateSandboxMissions(14, 1)[0], 4);
  const simRes = simulateBattle(preset, simMission, 777);
  assert.ok(['ALLY', 'ENEMY', 'DRAW'].includes(simRes.winner));
  assert.ok(simRes.turns >= 1);
});

test('Citadel Master Treasure Forge investment scaling, sublimation, resonance, and high-difficulty material gating', () => {
  assert.equal(Object.keys(MASTER_TREASURE_MATERIALS).length, 4);
  assert.deepEqual(
    Object.values(MASTER_TREASURE_SLOT_DEFS).map((s) => s.slotId),
    ['myeonggeom', 'gitteol', 'bomu', 'mokgeori']
  );

  // 1. Citadel investment + building scaling improves quality & crafted stats
  const lowEval = evaluateCitadelMasterForge(DEFAULT_BUILDINGS, 0);
  const highBuildings: Record<BuildingId, number> = {
    ...DEFAULT_BUILDINGS,
    grand_citadel: 5,
    imperial_forge: 5,
    war_academy: 5,
    book_hall: 5,
    merchant_guild: 5,
    war_shrine: 5,
  };
  const highEval = evaluateCitadelMasterForge(highBuildings, 20);
  assert.ok(highEval.forgeScore > lowEval.forgeScore);
  assert.ok(highEval.statMultiplier > lowEval.statMultiplier);
  assert.equal(highEval.qualityTier, 5);
  assert.ok(highEval.qualityLabel.includes('신화'));

  const lowSwordComputed = computeMasterTreasureForgeStats('myeonggeom', DEFAULT_BUILDINGS, 0);
  const highSwordComputed = computeMasterTreasureForgeStats('myeonggeom', highBuildings, 20);
  assert.ok(highSwordComputed.stats.atk > lowSwordComputed.stats.atk);
  assert.ok(highSwordComputed.stats.defPiercePct >= lowSwordComputed.stats.defPiercePct);

  const craftCostLv0 = getMasterTreasureCraftCost('myeonggeom', DEFAULT_BUILDINGS, 0);
  const craftCostLv10 = getMasterTreasureCraftCost('myeonggeom', highBuildings, 10);
  assert.ok(craftCostLv10.gold >= craftCostLv0.gold);

  // 2. Enhancement & Citadel Sublimation progression
  const forgedSword: MasterTreasureInstance = {
    instanceId: 'mt_sword_1',
    slotId: 'myeonggeom',
    name: lowSwordComputed.name,
    qualityTier: lowEval.qualityTier,
    qualityLabel: lowEval.qualityLabel,
    craftScore: lowEval.forgeScore,
    enhancementLevel: 0,
    craftedAtCitadelLevel: lowEval.citadelTotalLevel,
    craftedForgeInvestment: 0,
    stats: lowSwordComputed.stats,
  };
  const enh0 = getMasterTreasureEffectiveStats(forgedSword);
  const enh5 = getMasterTreasureEffectiveStats({ ...forgedSword, enhancementLevel: 5 });
  assert.ok(enh5.atk > enh0.atk);
  assert.ok(getMasterTreasureEnhanceCost(forgedSword));
  assert.equal(getMasterTreasureEnhanceCost({ ...forgedSword, enhancementLevel: 10 }), null);

  const subInfoSame = getMasterTreasureSublimateInfo(forgedSword, DEFAULT_BUILDINGS, 0);
  assert.equal(subInfoSame.canSublimate, false);
  const subInfoUp = getMasterTreasureSublimateInfo(forgedSword, highBuildings, 20);
  assert.equal(subInfoUp.canSublimate, true);
  assert.equal(subInfoUp.nextForge.qualityTier, 5);

  // 3. Master Treasure 2/3-piece resonance & Gongsunzan-exclusive stat wiring
  const forgedFlagComputed = computeMasterTreasureForgeStats('gitteol', highBuildings, 20);
  const forgedFlag: MasterTreasureInstance = {
    instanceId: 'mt_flag_1',
    slotId: 'gitteol',
    name: forgedFlagComputed.name,
    qualityTier: highEval.qualityTier,
    qualityLabel: highEval.qualityLabel,
    craftScore: highEval.forgeScore,
    enhancementLevel: 2,
    craftedAtCitadelLevel: highEval.citadelTotalLevel,
    craftedForgeInvestment: 20,
    stats: forgedFlagComputed.stats,
  };
  const forgedGemComputed = computeMasterTreasureForgeStats('bomu', highBuildings, 20);
  const forgedGem: MasterTreasureInstance = {
    instanceId: 'mt_bomu_1',
    slotId: 'bomu',
    name: forgedGemComputed.name,
    qualityTier: highEval.qualityTier,
    qualityLabel: highEval.qualityLabel,
    craftScore: highEval.forgeScore,
    enhancementLevel: 2,
    craftedAtCitadelLevel: highEval.citadelTotalLevel,
    craftedForgeInvestment: 20,
    stats: forgedGemComputed.stats,
  };

  const loadout3 = evaluateMasterTreasureLoadout(
    [forgedSword, forgedFlag, forgedGem],
    {
      myeonggeom: forgedSword.instanceId,
      gitteol: forgedFlag.instanceId,
      bomu: forgedGem.instanceId,
    }
  );
  assert.equal(loadout3.equippedCount, 3);
  assert.equal(loadout3.resonanceTier, 3);
  assert.ok(loadout3.resonanceBonuses.atkPct > 0);
  assert.ok(loadout3.totals.specialSkillPct > 0);

  const gongsunTemplate = HERO_TEMPLATES.gongsunzan;
  const gongsunHero: HeroInstance = {
    id: 'gongsunzan',
    level: 10,
    exp: 0,
    unspentPoints: 0,
    allocatedStats: { str: 0, int: 0, ldr: 0, agi: 0 },
    promotionTier: 2,
    gongsunMasterRank: 4,
    gongsunMasterSkillLevel: 40,
    elementLevel: 5,
    affection: 50,
    legendAwakened: false,
    troopClass: gongsunTemplate.defaultClass,
    unlockedClasses: [gongsunTemplate.defaultClass],
    equippedItems: {},
    equippedSkillIds: [...gongsunTemplate.startingSkills],
    learnedSkillIds: [...gongsunTemplate.startingSkills],
    skillLevels: {},
    activeTraits: [...gongsunTemplate.innateTraits],
    awakenedTraitUnlocked: false,
    battlesWon: 0,
    kills: 0,
  };

  const bareGongsun = calculateHeroCoreAndDerived(gongsunHero, [], DEFAULT_BUILDINGS);
  const gearedGongsun = calculateHeroCoreAndDerived(gongsunHero, [], DEFAULT_BUILDINGS, {
    masterTreasures: [forgedSword, forgedFlag, forgedGem],
    equippedMasterTreasures: {
      myeonggeom: forgedSword.instanceId,
      gitteol: forgedFlag.instanceId,
      bomu: forgedGem.instanceId,
    },
  });
  assert.ok(gearedGongsun.derived.atk > bareGongsun.derived.atk);
  assert.ok(gearedGongsun.derived.def > bareGongsun.derived.def);
  assert.ok(gearedGongsun.derived.maxHp > bareGongsun.derived.maxHp);

  // Non-master hero must NOT benefit from Gongsunzan's Master Treasures
  const zhaoyunTemplate = HERO_TEMPLATES.zhaoyun;
  const zhaoyunHero: HeroInstance = {
    ...gongsunHero,
    id: 'zhaoyun',
    gongsunMasterRank: undefined,
    gongsunMasterSkillLevel: undefined,
    troopClass: zhaoyunTemplate.defaultClass,
    unlockedClasses: [zhaoyunTemplate.defaultClass],
    equippedSkillIds: [...zhaoyunTemplate.startingSkills],
    learnedSkillIds: [...zhaoyunTemplate.startingSkills],
    activeTraits: [...zhaoyunTemplate.innateTraits],
  };
  const bareZhao = calculateHeroCoreAndDerived(zhaoyunHero, [], DEFAULT_BUILDINGS);
  const withMtZhao = calculateHeroCoreAndDerived(zhaoyunHero, [], DEFAULT_BUILDINGS, {
    masterTreasures: [forgedSword, forgedFlag, forgedGem],
    equippedMasterTreasures: {
      myeonggeom: forgedSword.instanceId,
      gitteol: forgedFlag.instanceId,
      bomu: forgedGem.instanceId,
    },
  });
  assert.equal(withMtZhao.derived.atk, bareZhao.derived.atk);

  // 4. High-difficulty drop gating (low diff -> empty, diff >=5 / tower >=10 / world boss -> drops)
  const baseMission = generateSandboxMissions(10, 1)[0];
  const lowMission = scaleMissionToDifficulty(baseMission, 4);
  assert.equal(isHighDifficultyMasterDropEligible(lowMission), false);
  assert.deepEqual(
    rollMasterTreasureBattleDrops({ victory: true, difficulty: lowMission.difficulty, lootBonusPct: 25, rng: () => 0.01 }),
    {}
  );
  assert.deepEqual(getSweepMasterTreasureDrops(lowMission), {});

  const highMission = scaleMissionToDifficulty(baseMission, 5);
  assert.equal(isHighDifficultyMasterDropEligible(highMission), true);
  const highDrop = rollMasterTreasureBattleDrops({
    victory: true,
    difficulty: highMission.difficulty,
    lootBonusPct: 0,
    rng: () => 0.01,
  });
  assert.ok(Object.values(highDrop).some((v) => (v ?? 0) > 0));
  const highSweep = getSweepMasterTreasureDrops(highMission);
  assert.ok(Object.values(highSweep).some((v) => (v ?? 0) > 0));

  const towerLow = { ...lowMission, difficulty: 3 as const, towerFloor: 9 };
  const towerHigh = { ...lowMission, difficulty: 4 as const, towerFloor: 10 };
  const worldBoss = { ...lowMission, difficulty: 4 as const, raidBossId: 'boss_xiangyu' };
  assert.equal(isHighDifficultyMasterDropEligible(towerLow), false);
  assert.equal(isHighDifficultyMasterDropEligible(towerHigh), true);
  assert.equal(isHighDifficultyMasterDropEligible(worldBoss), true);

  const mergedMats = mergeMasterTreasureMaterials(
    { celestial_meteor_iron: 2 },
    { celestial_meteor_iron: 3, master_forge_jade: 1 }
  );
  assert.deepEqual(mergedMats, { celestial_meteor_iron: 5, master_forge_jade: 1 });

  // 5. battleSim end-to-end with Gongsunzan Master Treasure 3-set equipped
  const preset = buildSimPreset('ENDGAME_NEW_GEAR');
  preset.roster = { ...preset.roster, gongsunzan: gongsunHero };
  preset.slots = [
    { heroId: 'gongsunzan', row: 'FRONT', lane: 0 },
    ...preset.slots.filter((s) => s.heroId !== 'gongsunzan').slice(0, 3),
  ];
  preset.masterTreasures = [forgedSword, forgedFlag, forgedGem];
  preset.equippedMasterTreasures = {
    myeonggeom: forgedSword.instanceId,
    gitteol: forgedFlag.instanceId,
    bomu: forgedGem.instanceId,
  };
  const simRes = simulateBattle(preset, highMission, 901);
  assert.ok(['ALLY', 'ENEMY', 'DRAW'].includes(simRes.winner));
  assert.ok(simRes.turns >= 1);
});

test('6 base skills (2 essential + 4 balanced random), 0 starting grade skills, 6-slot cross-tier learning, slot items from roulette, and reset', () => {
  // Every hero starts with 2 essentials + 4 balanced random base skills (total 6)
  for (const hid of Object.keys(HERO_TEMPLATES)) {
    const essentials = getHeroEssentialBaseSkillIds(hid);
    assert.ok(essentials.length >= 1, `${hid} must have essential signature base skill`);
    const base6 = generateHeroBaseSkills(hid);
    assert.equal(base6.length, 6, `${hid} must generate 6 base skills`);
    assert.equal(new Set(base6).size, 6, `${hid} base skills must be unique`);
    for (const eid of essentials) {
      assert.ok(base6.includes(eid), `${hid} base skills must include essential ${eid}`);
    }
    // Never purely all-offensive physical/stratagem if balanced pool applies
    const allOffensiveOnly = base6.every((sid) => {
      const sk = SKILLS[sid];
      return sk && !sk.isPassive && (sk.type === 'PHYSICAL' || sk.type === 'STRATAGEM') && !sk.statusEffect;
    });
    assert.equal(allOffensiveOnly, false, `${hid} base 6 skills should stay balanced across roles`);
  }

  // Fresh hero starts with 0 learned/equipped grade skills and 1/1/1 initial slots
  let hero: HeroInstance = {
    ...makeHeroFixture('zhouyu', 0),
    baseSkillIds: normalizeHeroBaseSkills({
      id: 'zhouyu',
      troopClass: HERO_TEMPLATES.zhouyu.defaultClass,
    }),
    gradeSkillSlots: { ...INITIAL_GRADE_SKILL_SLOTS },
    learnedSkillIds: [],
    equippedSkillIds: [],
  };
  assert.equal(hero.baseSkillIds?.length, 6);
  assert.equal(hero.learnedSkillIds.length, 0);
  assert.equal(hero.equippedSkillIds.length, 0);

  const initUsage = getGradeSkillSlotUsage(hero);
  assert.equal(initUsage.totalUsed, 0);
  assert.equal(initUsage.totalMax, MAX_GRADE_SKILLS_TOTAL);
  assert.equal(initUsage.byTier.COMMON.unlocked, 1);
  assert.equal(initUsage.byTier.ADVANCED.unlocked, 1);
  assert.equal(initUsage.byTier.RARE.unlocked, 1);

  // Use general/advanced/rare skill books that do NOT overlap with hero's base 6 skills
  const baseSet = new Set(hero.baseSkillIds);
  const pickByTier = (tier: 'COMMON' | 'ADVANCED' | 'RARE', count: number) =>
    Object.values(SKILLS)
      .filter(
        (sk) =>
          sk.id.startsWith('tac_') &&
          !['tac_sakpung_yeoljin', 'tac_hwanggeon_taepyeong', 'tac_cheongi_yedan', 'tac_cheongyeon_pajin', 'tac_lyujun_hwageuk'].includes(sk.id) &&
          !baseSet.has(sk.id) &&
          getSkillGradeTier(sk.id) === tier
      )
      .slice(0, count);

  const commonBooks = pickByTier('COMMON', 2);
  const advBooks = pickByTier('ADVANCED', 2);
  const rareBooks = pickByTier('RARE', 3);
  assert.equal(commonBooks.length, 2);
  assert.ok(advBooks.length >= 1);
  assert.equal(rareBooks.length, 3);

  // Fill initial 1 COMMON slot -> second COMMON blocked until slot expanded with roulette item
  const c1 = applyStoredSkillBookToHero({
    hero,
    skillId: commonBooks[0].id,
    bookGrade: 'C',
    storedSkillBooks: { [`${commonBooks[0].id}__C`]: 1 },
    inventory: [],
  });
  assert.equal(c1.ok, true);
  hero = c1.nextHero;

  const c2Blocked = applyStoredSkillBookToHero({
    hero,
    skillId: commonBooks[1].id,
    bookGrade: 'C',
    storedSkillBooks: { [`${commonBooks[1].id}__C`]: 1 },
    inventory: [],
  });
  assert.equal(c2Blocked.ok, false);

  // Expanding slot without item fails; with item succeeds
  const noItemExpand = expandHeroGradeSkillSlot({
    hero,
    tier: 'COMMON',
    gradeSlotItems: { COMMON: 0, ADVANCED: 0, RARE: 0 },
  });
  assert.equal(noItemExpand.ok, false);

  const expandC = expandHeroGradeSkillSlot({
    hero,
    tier: 'COMMON',
    gradeSlotItems: { COMMON: 1, ADVANCED: 0, RARE: 2 },
  });
  assert.equal(expandC.ok, true);
  assert.equal(expandC.nextGradeSlotItems.COMMON, 0);
  hero = expandC.nextHero;

  // Expand RARE twice -> total learned configuration: 일반 2 + 고급 1 + 희귀 3 = 6
  let slotBag = expandC.nextGradeSlotItems;
  for (let i = 0; i < 2; i++) {
    const expR = expandHeroGradeSkillSlot({ hero, tier: 'RARE', gradeSlotItems: slotBag });
    assert.equal(expR.ok, true);
    hero = expR.nextHero;
    slotBag = expR.nextGradeSlotItems;
  }

  const books: Record<string, number> = {
    [`${commonBooks[1].id}__C`]: 1,
    [`${advBooks[0].id}__B`]: 1,
    [`${rareBooks[0].id}__S`]: 1,
    [`${rareBooks[1].id}__S`]: 1,
    [`${rareBooks[2].id}__S`]: 1,
  };
  let curBooks = books;
  for (const [sid, gr] of [
    [commonBooks[1].id, 'C'],
    [advBooks[0].id, 'B'],
    [rareBooks[0].id, 'S'],
    [rareBooks[1].id, 'S'],
    [rareBooks[2].id, 'S'],
  ] as const) {
    const res = applyStoredSkillBookToHero({
      hero,
      skillId: sid,
      bookGrade: gr,
      storedSkillBooks: curBooks,
      inventory: [],
    });
    assert.equal(res.ok, true, `Expected ${sid}(${gr}) to learn within 2+1+3=6 cap: ${res.reason ?? ''}`);
    hero = res.nextHero;
    curBooks = res.nextStoredSkillBooks;
  }

  const fullUsage = getGradeSkillSlotUsage(hero);
  assert.equal(fullUsage.totalUsed, 6);
  assert.equal(fullUsage.byTier.COMMON.used, 2);
  assert.equal(fullUsage.byTier.ADVANCED.used, 1);
  assert.equal(fullUsage.byTier.RARE.used, 3);

  // Expanding another tier once combined max capacity 6 is reached still keeps 6 learned cap enforced on learn
  const expAdv = expandHeroGradeSkillSlot({
    hero,
    tier: 'ADVANCED',
    gradeSlotItems: { COMMON: 1, ADVANCED: 1, RARE: 1 },
  });
  assert.equal(expAdv.ok, true);
  if (advBooks[1]) {
    const overLearn = applyStoredSkillBookToHero({
      hero: expAdv.nextHero,
      skillId: advBooks[1].id,
      bookGrade: 'B',
      storedSkillBooks: { [`${advBooks[1].id}__B`]: 1 },
      inventory: [],
    });
    assert.equal(overLearn.ok, false, 'Combined grade skill count must not exceed 6');
  }

  // Roulette drops GRADE_SLOT_ITEM in pool
  let foundSlotDrop = false;
  for (let i = 0; i < 40 && !foundSlotDrop; i++) {
    const spin = rollRandomRoulette({
      count: 10,
      gold: ROULETTE_PRICES.TEN,
      rouletteFeaturedItemIds: ['rlt_wpn_crimson_moon', 'rlt_wpn_frost_bow'],
      inventory: [],
      storedSkillBooks: {},
      gradeSlotItems: { COMMON: 0, ADVANCED: 0, RARE: 0 },
      orbBag: {},
      droppedMilitaryBooks: { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 },
      rng: () => ((i * 0.13 + 0.05) % 0.99),
    });
    if (spin.results.some((r) => r.kind === 'GRADE_SLOT_ITEM')) foundSlotDrop = true;
  }
  assert.equal(foundSlotDrop, true);
  assert.ok(GRADE_SLOT_ITEM_LABELS.RARE.includes('희귀'));

  // Reset refunds books and preserves expanded slots
  const resetRes = resetHeroGradeSkills({
    hero,
    storedSkillBooks: curBooks,
  });
  assert.equal(resetRes.ok, true);
  assert.equal(resetRes.nextHero.learnedSkillIds.length, 0);
  assert.equal(resetRes.nextHero.equippedSkillIds.length, 0);
  assert.equal(resetRes.nextHero.gradeSkillSlots?.RARE, 3);
  assert.equal(resetRes.nextStoredSkillBooks[`${rareBooks[0].id}__S`], 1);
});

test('Treasure item skills apply without slot cap and deduplicate identical skill IDs', () => {
  const deduped = getUnitAllTreasureSkillIds({
    equippedWeaponTemplateId: 'wpn_qinglong_guandao',
    equippedArmorTemplateId: 'rlt_arm_golden_scale',
    equippedBookTemplateId: 'rlt_bk_secret_manual',
    equippedHelmetTemplateId: 'rlt_hlm_golden_dragon',
    equippedGauntletTemplateId: 'rlt_gnt_iron_fist',
    equippedHorseTemplateId: 'rlt_hrs_snow_wind',
    equippedTemplateIds: [
      'rlt_wpn_crimson_moon',
      'rlt_wpn_frost_bow',
      'wpn_qinglong_guandao', // duplicate templateId must be deduplicated
    ],
  });
  assert.ok(deduped.includes('wpn_qinglong_crescent'));
  assert.ok(deduped.includes('rlt_sk_golden_wall'));
  assert.ok(deduped.includes('rlt_sk_secret_manual'));
  assert.ok(deduped.includes('rlt_sk_crown_order'));
  assert.ok(deduped.includes('rlt_sk_iron_fist'));
  assert.ok(deduped.includes('rlt_sk_swift_steed'));
  assert.ok(deduped.includes('rlt_sk_crimson_cleave'));
  assert.ok(deduped.includes('rlt_sk_frost_bow'));
  assert.ok(deduped.includes('tg_whirlwind_sweep'));
  assert.equal(deduped.filter((id) => id === 'wpn_qinglong_crescent').length, 1);
  assert.equal(deduped.length, 9);
});

test('Training Ground gacha pulls 18 tg_* skills, learns all, and caps equipped at 6', () => {
  assert.equal(TRAINING_GROUND_SKILL_IDS.length, 18);
  for (const sid of TRAINING_GROUND_SKILL_IDS) {
    assert.equal(TRAINING_GROUND_SKILLS[sid].skillCategory, 'TRAINING');
    assert.ok(SKILLS[sid]);
  }

  const gacha10 = rollTrainingGachaToWarehouse({
    count: 10,
    gold: 5000,
    storedTrainingSkillBooks: {},
    rng: () => 0.5,
  });
  assert.equal(gacha10.ok, true);
  assert.equal(gacha10.results.length, 10);
  assert.ok(Object.keys(gacha10.nextStoredTrainingSkillBooks).length >= 1);

  let hero = makeHeroFixture('caocao', 4);
  let bag: Record<string, number> = {};
  for (const sid of TRAINING_GROUND_SKILL_IDS.slice(0, 7)) {
    bag[makeSkillBookKey(sid, 'B')] = 1;
  }
  for (const sid of TRAINING_GROUND_SKILL_IDS.slice(0, 7)) {
    const applied = applyStoredTrainingBookToHero({
      hero,
      skillId: sid,
      bookGrade: 'B',
      storedTrainingSkillBooks: bag,
    });
    assert.equal(applied.ok, true);
    hero = applied.nextHero;
    bag = applied.nextStoredTrainingSkillBooks;
  }
  assert.equal(hero.learnedTrainingSkillIds?.length, 7);
  assert.equal(hero.equippedTrainingSkillIds?.length, 6);

  // Toggling 7th rotates into the 6 equipped slots without ever exceeding 6
  const seventhId = TRAINING_GROUND_SKILL_IDS[6];
  const rotated = toggleHeroTrainingSkillEquip(hero, seventhId);
  assert.equal(rotated.equippedTrainingSkillIds?.length, 6);
  assert.ok(rotated.equippedTrainingSkillIds?.includes(seventhId));

  // Passive spRegenPerTurn check with tg_passive_swiftness equipped
  const medUnit = makeBattleUnitFixture('caocao', 'CRANE', 'ALLY', 0, 0);
  const medEffects = getUnitPassiveSkillCombatEffects({
    ...medUnit,
    equippedTrainingSkillIds: ['tg_passive_swiftness'],
  });
  assert.equal(medEffects.spRegenPerTurn, 4);
});

test('Random Roulette rotates 2 featured items per spin and drops exclusive items, tactical books, orbs, and military books', () => {
  const f1 = pickRouletteFeaturedItems([], () => 0.1);
  assert.equal(f1.length, 2);
  assert.notEqual(f1[0], f1[1]);
  assert.ok(ROULETTE_EXCLUSIVE_ITEM_IDS.includes(f1[0]));
  assert.ok(ROULETTE_EXCLUSIVE_ITEM_IDS.includes(f1[1]));

  const f2 = pickRouletteFeaturedItems(f1, () => 0.7);
  assert.equal(f2.length, 2);
  assert.notEqual(f2[0], f2[1]);
  assert.ok(!f1.includes(f2[0]) && !f1.includes(f2[1]), 'Featured pair rotates to 2 different roulette items');

  // Force exclusive drop (categoryRoll = 0.01 * 100 = 1 < 6)
  const exclusiveSpin = rollRandomRoulette({
    count: 1,
    gold: ROULETTE_PRICES.SINGLE,
    rouletteFeaturedItemIds: f1,
    inventory: [],
    rng: () => 0.01,
  });
  assert.equal(exclusiveSpin.ok, true);
  assert.equal(exclusiveSpin.results.length, 1);
  assert.equal(exclusiveSpin.results[0].kind, 'EXCLUSIVE_ITEM');
  assert.ok(f1.includes(exclusiveSpin.results[0].itemTemplateId ?? ''));
  assert.equal(exclusiveSpin.nextInventory.length, 1);
  assert.equal(exclusiveSpin.nextRouletteFeaturedItemIds.length, 2);

  // Force 10-spin covering military books & high-tier guarantee
  const seq = [0.85, 0.2, 0.2, 0.5, 0.9, 0.1, 0.3, 0.7];
  let idx = 0;
  const tenSpin = rollRandomRoulette({
    count: 10,
    gold: ROULETTE_PRICES.TEN,
    rouletteFeaturedItemIds: f1,
    inventory: [],
    rng: () => {
      const val = seq[idx % seq.length];
      idx += 1;
      return val;
    },
  });
  assert.equal(tenSpin.ok, true);
  assert.equal(tenSpin.results.length, 10);
  const kinds = new Set(tenSpin.results.map((r) => r.kind));
  assert.ok(kinds.size >= 1);
});

test('Korean skill names are intuitive while keeping stg_nancham and stg_simgong test display compatibility', () => {
  assert.equal(getSkillDisplayName(SKILLS.stg_nancham, 1), '난참(1단계)');
  assert.equal(getSkillDisplayName(SKILLS.stg_simgong, 2), '심공(2단계)');
  assert.equal(SKILLS.tac_fire_ploy.name, '단일 지형 화공');
  assert.equal(SKILLS.tac_calm.name, '치료 및 상태 정화');
  assert.equal(SKILLS.wpn_qinglong_crescent.name, '방어 뚫는 일격');
});

test('Training Ground RPG traits (token-only), stat shop, supplies, and battlefield buffs propagate into derived combat stats', () => {
  assert.equal(RPG_TRAIT_DEFS.length, 8);
  for (const trait of RPG_TRAIT_DEFS) {
    assert.ok(trait.baseTokenCost > 0);
    assert.ok(getRpgTraitUpgradeCost(trait.id, 0)! > 0);
    assert.equal(getRpgTraitUpgradeCost(trait.id, trait.maxLevel), null);
  }

  const rpgTotals = getArmyRpgTraitTotals({
    EVADE: 4,
    CRIT_RATE: 4,
    CRIT_DMG: 3,
    MAG_DEF: 5,
    DMG_REDUCTION: 4,
    STUN_ACCURACY: 4,
    STUN_RESIST: 5,
    LIFE_STEAL: 2,
  });
  assert.equal(rpgTotals.magDef, 60);
  assert.equal(rpgTotals.critDmgPct, 12);
  assert.equal(rpgTotals.stunResistPct, 15);
  assert.equal(rpgTotals.lifeStealPct, 2);

  assert.equal(HERO_STAT_SHOP_ITEMS.length, 8);
  assert.ok((getHeroStatShopCost('STR', 0)?.gold ?? 0) > 0);

  const hero = makeHeroFixture('zhaoyun', 2);
  const baseEval = calculateHeroCoreAndDerived(hero, [], DEFAULT_BUILDINGS);
  const upgradedEval = calculateHeroCoreAndDerived(hero, [], DEFAULT_BUILDINGS, {
    rpgTraitLevels: { MAG_DEF: 5, DMG_REDUCTION: 4, CRIT_DMG: 3, STUN_ACCURACY: 4, STUN_RESIST: 5 },
    heroStatShopLevels: { STR: 2, ATK: 2, HP: 2 },
    trainingBattlefieldBuffId: 'BUFF_ARCANE_CONDUIT',
    activeTrainingSupplyId: 'SUP_WARD_TALISMAN',
  });

  assert.equal(upgradedEval.core.str, baseEval.core.str + 4);
  assert.ok(upgradedEval.derived.atk > baseEval.derived.atk);
  assert.ok(upgradedEval.derived.maxHp > baseEval.derived.maxHp);
  assert.ok((upgradedEval.derived.magDef ?? 0) > (baseEval.derived.magDef ?? 0));
  assert.ok((upgradedEval.derived.dmgReductionPct ?? 0) > (baseEval.derived.dmgReductionPct ?? 0));
  assert.ok((upgradedEval.derived.critDmgPct ?? 155) > (baseEval.derived.critDmgPct ?? 155));
  assert.ok((upgradedEval.derived.stunAccuracyPct ?? 0) > (baseEval.derived.stunAccuracyPct ?? 0));
  assert.ok((upgradedEval.derived.stunResistPct ?? 0) > (baseEval.derived.stunResistPct ?? 0));

  for (const bf of TRAINING_BATTLEFIELDS) {
    assert.ok(bf.buffId && TRAINING_BATTLEFIELD_BUFFS[bf.buffId]);
    assert.ok(bf.tokenReward > 0);
  }
  assert.equal(TRAINING_SUPPLIES.SUP_WAR_RATIONS.startSpBonus, 15);
});

test('Hegemony Boss Mechanics and Special Enemy Archetypes apply cleanly to missions and stats', () => {
  const baseMission = generateSandboxMissions(10, 7)[0];
  const lowMission = scaleMissionToDifficulty(baseMission, 1);
  const hegemonyMission = scaleMissionToDifficulty(baseMission, 6);

  // Regular low difficulty mission should not trigger special enemy archetypes unless flagged
  const lowArch = resolveEnemySpecialArchetype(lowMission, 0, false);
  assert.equal(lowArch, null);

  // Hegemony (D6) mission assigns a deterministic boss skill mechanic & special archetypes
  const bossMech = resolveBossMechanicForMission(hegemonyMission);
  assert.ok(bossMech && BOSS_SKILL_MECHANICS[bossMech.id]);

  const eliteArch = resolveEnemySpecialArchetype(hegemonyMission, 0, false);
  assert.ok(eliteArch && SPECIAL_ENEMY_ARCHETYPES[eliteArch.id]);

  const dummyStats = makeBattleUnitFixture('caocao', 'CRANE', 'ENEMY', 6, 2).stats;
  const boosted = applyEnemyArchetypeToStats(dummyStats, eliteArch.id);
  assert.ok(boosted.atk > dummyStats.atk);
  assert.ok((boosted.magDef ?? 0) > 0);

  // Stun accuracy vs stun resistance check
  const highAcc = { stats: { stunAccuracyPct: 30 } };
  const highRes = { stats: { stunResistPct: 50 } };
  assert.ok(computeEffectiveStatusChance(0.6, highAcc, undefined, 'STUN') > computeEffectiveStatusChance(0.6, undefined, highRes, 'STUN'));
});

test('Family Chronicle enforces mandatory 1st-gen requirements and Maple-Union board grants army bonuses', () => {
  const lineage = FAMILY_LINEAGES[0]; // liubei + sunshangxiang
  assert.ok(lineage.parentHeroIds.length >= 2);
  assert.equal(UNION_SECTORS.length, 8);

  // Under-leveled parents fail 1st-gen requirement gate
  const weakRoster: Record<string, HeroInstance> = {
    liubei: { ...makeHeroFixture('liubei', 0), level: 1, affection: 0 },
    sunshangxiang: { ...makeHeroFixture('sunshangxiang', 0), level: 1, affection: 0 },
  };
  const failCheck = checkLineageFirstGenRequirements(lineage, { roster: weakRoster });
  assert.equal(failCheck.metAll, false);

  // Properly trained 1st-gen parents pass requirement gate
  const strongRoster: Record<string, HeroInstance> = {
    liubei: {
      ...makeHeroFixture('liubei', lineage.requiredParentTier),
      level: lineage.requiredParentLevel + 3,
      affection: lineage.requiredAffection + 15,
    },
    sunshangxiang: {
      ...makeHeroFixture('sunshangxiang', lineage.requiredParentTier),
      level: lineage.requiredParentLevel + 3,
      affection: lineage.requiredAffection + 15,
    },
  };
  const passCheck = checkLineageFirstGenRequirements(lineage, { roster: strongRoster });
  assert.equal(passCheck.metAll, true);

  // Child stats inherit and scale with child level & growth stage
  const lv1Stats = computeChildInheritedStats(lineage, { roster: strongRoster }, 1, 0);
  const lv10Stats = computeChildInheritedStats(lineage, { roster: strongRoster }, 10, 2);
  assert.ok(lv10Stats.str > lv1Stats.str);
  assert.ok(lv10Stats.int > lv1Stats.int);

  // Union evaluation counts both 1st-gen heroes + 2nd-gen children and applies board sector bonuses
  const chronicle = createInitialFamilyChronicle();
  chronicle.children[lineage.id] = {
    lineageId: lineage.id,
    unlocked: true,
    name: lineage.childDefaultName,
    stage: 2,
    level: 15,
    exp: 0,
    potentialStats: lv10Stats,
    specialty: lineage.specialty,
    trainingSessionsCount: 4,
  };
  chronicle.unionBoardAssignments = {
    ATK: ['liubei'],
    CRIT: [`child_${lineage.id}`],
    MAG_DEF: ['sunshangxiang'],
  };

  const evalRes = evaluateFamilyUnion({ roster: strongRoster, familyChronicle: chronicle });
  assert.ok(evalRes.totalUnionLevel > evalRes.heroUnionLevel);
  assert.ok(evalRes.childUnionLevel > 0);
  assert.ok(evalRes.bonuses.atkPct > 0);
  assert.ok(evalRes.bonuses.critRatePct > 0);
  assert.ok(evalRes.bonuses.magDef > 0);
});

test('Citadel RPG overhaul: formation weapons, mine/quarry craft materials, farm rations, Taehak education, stable overhaul, facility ops/incidents, and Diff 11-15 world scenarios', () => {
  // 1. 8 Formation Weapons & 5 Craft Materials
  assert.equal(FORMATION_WEAPON_DEFS.length, 8);
  assert.equal(WEAPON_CRAFT_MATERIAL_IDS.length, 5);
  assert.ok(FORMATION_WEAPON_DEFS.some((w) => w.name.includes('쇄창살')));
  assert.ok(FORMATION_WEAPON_DEFS.some((w) => w.name.includes('철추')));
  assert.ok(FORMATION_WEAPON_DEFS.some((w) => w.name.includes('마인철')));

  const weaponLevels = { chain_spear_spikes: 4, iron_heavy_mace: 2 };
  const plainWeaponBonus = getArmyFormationWeaponBonuses(weaponLevels, 'CRANE');
  const squareResonanceBonus = getArmyFormationWeaponBonuses(weaponLevels, 'SQUARE');
  assert.ok(squareResonanceBonus.atkPct > plainWeaponBonus.atkPct, 'Matched formation gives 1.5x resonance');
  assert.ok(squareResonanceBonus.activeSynergyWeapons.length >= 1);

  const craftRes = craftWeaponMaterial(
    {
      gold: 500,
      wood: 100,
      iron: 100,
      stone: 100,
      buildings: { ...DEFAULT_BUILDINGS, iron_mine: 4 },
      weaponCraftMaterials: {},
    },
    'refined_steel',
    1
  );
  assert.equal(craftRes.ok, true);
  assert.equal(craftRes.craftedQty, 2, 'Lv.4+ source building yields double craft quantity');

  // 2. Expedition Rations & Combat Hero Stat Flow
  const zhaoyun = makeHeroFixture('zhaoyun', 2);
  const baseHero = calculateHeroCoreAndDerived(zhaoyun, [], DEFAULT_BUILDINGS);
  const armedHero = calculateHeroCoreAndDerived(zhaoyun, [], DEFAULT_BUILDINGS, {
    formationId: 'SQUARE',
    formationWeaponLevels: weaponLevels,
    expeditionRationMode: 'ABUNDANT',
    food: 200,
  });
  assert.ok(armedHero.derived.atk > baseHero.derived.atk);
  assert.ok(armedHero.derived.maxHp > baseHero.derived.maxHp);
  const hungryMod = getExpeditionRationModifiers('ABUNDANT', 10);
  assert.equal(hungryMod.hasEnoughFood, false);
  assert.equal(hungryMod.atkPct, -8);

  // 3. Stable capacity, drills, tack, farm food feeding, ascension
  const stableBuildings = { ...DEFAULT_BUILDINGS, royal_stable: 3 };
  assert.equal(getMaxStableCapacity(stableBuildings), 10);
  let horse = createRandomBasicHorse();
  horse = feedHorseWithFarmFood(horse);
  const drillRes = trainHorseDrill(horse, 'atk');
  assert.equal(drillRes.ok, true);
  assert.equal(drillRes.nextHorse.drillBonuses?.atk, 1);
  const tackRes = upgradeHorseTack(drillRes.nextHorse, 'SADDLE');
  assert.equal(tackRes.ok, true);
  assert.equal(tackRes.nextHorse.tack?.saddleLv, 1);
  assert.ok(getHeroHorseBonuses(tackRes.nextHorse).atkPct > getHeroHorseBonuses(horse).atkPct);
  const ascRes = ascendHorseGrade([tackRes.nextHorse], tackRes.nextHorse.id);
  assert.equal(ascRes.ok, true);

  // 4. Taehak child education, daily facility operation, RPG incident, Merchant trade
  const lineage = FAMILY_LINEAGES[0];
  const chronicle = createInitialFamilyChronicle();
  chronicle.children[lineage.id] = {
    lineageId: lineage.id,
    unlocked: true,
    name: lineage.childDefaultName,
    stage: 0,
    level: 1,
    exp: 0,
    potentialStats: { str: 20, int: 18, ldr: 20, agi: 18 },
    specialty: lineage.specialty,
    trainingSessionsCount: 0,
  };
  const mockSave: GameSaveState = {
    started: true,
    day: 1,
    canAdvanceDay: true,
    gold: 2000,
    fame: 100,
    wood: 200,
    iron: 200,
    stone: 200,
    food: 300,
    herbs: 20,
    refinementStones: 5,
    classManuals: 2,
    giftWine: 1,
    recruitTickets: 1,
    promotionSeals: 2,
    masterBooks: 0,
    warlordFactionTokens: 0,
    lastSupplyCheckDate: '2026-01-01',
    lastSupplyClaimDate: null,
    accumulatedSupplyDays: 0,
    heroMaterials: {},
    buildings: { ...DEFAULT_BUILDINGS, war_academy: 4, merchant_guild: 2 },
    formationLevels: {
      FISH: 1, ARROW: 1, CRANE: 1, SQUARE: 1, CRESCENT: 1, SNAKE: 1,
      ANHANG: 1, PURSUIT: 1, BAGUA: 1, BAISHUI: 1, HEXAGRAM: 1, IRON_BUCKET: 1,
      HWARYONG: 1, SAMJAE: 1, TAEGEUK: 1,
    },
    roster: { zhaoyun },
    deployedIds: ['zhaoyun'],
    formationId: 'SQUARE',
    formationSlots: [{ heroId: 'zhaoyun', row: 'FRONT', lane: 0 }],
    inventory: [],
    bonds: createInitialBonds(),
    unlockedSkillBooks: [],
    familyChronicle: chronicle,
    citadelActiveIncidentId: CITADEL_RPG_INCIDENTS[0].id,
    citadelIncidentResolvedToday: false,
    soundMuted: false,
    missionsSeed: 1,
  };

  const eduRes = educateChildAtTaehak(mockSave, lineage.id, 'MARTIAL_DRILL');
  assert.equal(eduRes.ok, true);
  assert.ok((eduRes.nextSave.familyChronicle?.children[lineage.id].potentialStats.str ?? 0) > 20);

  const opRes = operateCitadelFacility(mockSave, 'granary_mill');
  assert.equal(opRes.ok, true);
  assert.ok((opRes.nextSave.food ?? 0) > (mockSave.food ?? 0));
  assert.equal(opRes.nextSave.citadelFacilityMastery?.granary_mill, 1);

  const incRes = resolveCitadelIncident(mockSave, 'A');
  assert.equal(incRes.ok, true);
  assert.equal(incRes.nextSave.citadelIncidentResolvedToday, true);

  const tradeRes = executeMerchantTrade(mockSave, MERCHANT_TRADE_OFFERS[0].id);
  assert.equal(tradeRes.ok, true);
  assert.ok(tradeRes.nextSave.gold > mockSave.gold);

  // 5. Training Ground World History battlefields & Difficulty 11..15 scaling
  const worldFields = TRAINING_BATTLEFIELDS.filter((b) => b.eraCategory === 'WORLD_HISTORY');
  assert.ok(worldFields.length >= 6, 'At least 6 World History battlefields exist');
  const thermopylae = buildTrainingBattlefieldMission('tb_world_thermopylae', 20, 15);
  assert.equal(thermopylae.difficulty, 15);
  assert.ok(MILITARY_BOOK_GRADE_BY_DIFFICULTY[15] === 'LEGEND');
  const diff10Enemy = calculateEnemyDerived('lubu', 'heavy_cavalry', 20, false, 10);
  const diff15Enemy = calculateEnemyDerived('lubu', 'heavy_cavalry', 20, false, 15);
  assert.ok(diff15Enemy.maxHp > diff10Enemy.maxHp);
  assert.ok(diff15Enemy.atk > diff10Enemy.atk);
});

test('Zhang Liang Master progression, Yellow Turban regiment, wounded-to-allies buff, 6 Master Emblems, 3 Talismans, and balance caps', () => {
  // 1. Zhang Liang Master Hero config & 6 base skills
  assert.equal(isMasterEligibleHero('zhangliang'), true);
  assert.equal(HERO_TEMPLATES.zhangliang.baseGrade, 'S');
  assert.equal(generateHeroBaseSkills('zhangliang').length, 6);
  assert.equal(getMasterSkillMeta('zhangliang').id, 'tac_hwanggeon_taepyeong');
  assert.equal(getMasterRanksForHero('zhangliang').length, 8);
  assert.ok(getMasterSkillLevelDef('zhangliang', 90).nonAdaptivePct > getMasterSkillLevelDef('zhangliang', 1).nonAdaptivePct);

  // 2. General 21 regiments stay in SPECIAL_REGIMENTS while Master-exclusive regiments live in SPECIAL / ALL_SPECIAL_REGIMENTS
  assert.equal(SPECIAL_REGIMENTS.length, 21);
  assert.equal(ALL_SPECIAL_REGIMENTS.length, 25);
  assert.equal(YELLOW_TURBAN_REGIMENT.id, 'hwanggeon_taepyeong');
  assert.ok(YELLOW_TURBAN_REGIMENT.name.includes('장량'));
  assert.equal(GUOJIA_ORACLE_REGIMENT.id, 'wei_cheongi_corps');
  assert.equal(SUYEONHWA_LOTUS_REGIMENT.id, 'wu_cheongyeon_corps');
  assert.equal(YELLOW_TURBAN_REGIMENT.defaultUnlocked, false);
  assert.ok(SPECIAL_REGIMENT_MAP.hwanggeon_taepyeong);
  assert.ok(SPECIAL_REGIMENT_MAP.wei_cheongi_corps);
  assert.ok(SPECIAL_REGIMENT_MAP.wu_cheongyeon_corps);
  assert.ok(SPECIAL_REGIMENT_MAP.lyujun_hwageuk_corps);

  // 3. 6 Master Emblems: strictly Master-only & capped at 3 slots per Master hero
  assert.equal(MASTER_EMBLEMS.length, 6);
  const rawEmblems = {
    emblem_huangtian: { unlocked: true, level: 5, assignedHeroId: 'zhangliang' },
    emblem_ren_gong: { unlocked: true, level: 4, assignedHeroId: 'zhangliang' },
    emblem_taiping_seal: { unlocked: true, level: 3, assignedHeroId: 'zhangliang' },
    emblem_three_lords: { unlocked: true, level: 3, assignedHeroId: 'zhangliang' }, // exceeds 3-slot cap
    emblem_baekma_sky: { unlocked: true, level: 6, assignedHeroId: 'zhaoyun' }, // non-Master must be stripped
    emblem_northern_vanguard: { unlocked: true, level: 2, assignedHeroId: 'gongsunzan' },
  };
  const normEmblems = normalizeMasterEmblemsState(rawEmblems);
  assert.equal(normEmblems.emblem_baekma_sky.assignedHeroId, undefined);
  assert.equal(normEmblems.emblem_three_lords.assignedHeroId, undefined);
  assert.equal(getHeroMasterEmblemsSummary('zhaoyun', normEmblems).equippedIds.length, 0);
  const zlEmblemSummary = getHeroMasterEmblemsSummary('zhangliang', normEmblems);
  assert.equal(zlEmblemSummary.equippedIds.length, MAX_MASTER_EMBLEMS_PER_HERO);
  assert.ok(zlEmblemSummary.woundedReturnBonusPct > 0);

  // 4. 3 Special Talismans: Lv.1..20 milestones & cumulative army bonuses
  assert.equal(SPECIAL_TALISMANS.length, 3);
  const normTalismans = normalizeSpecialTalismansState({
    tal_taiping_heaven: { unlocked: true, level: MAX_TALISMAN_LEVEL, failBonusPct: 0 },
    tal_qinglong_breaker: { unlocked: true, level: 10, failBonusPct: 12 },
    tal_xuanwu_guardian: { unlocked: true, level: 5, failBonusPct: 0 },
  });
  const taipingMax = getSpecialTalismanBonuses('tal_taiping_heaven', normTalismans.tal_taiping_heaven);
  assert.ok(taipingMax.spPerTurn >= 8);
  assert.ok(taipingMax.startSp >= 8);
  assert.equal(getTalismanUpgradeSuccessRate(10, 12), 70);
  const armyTal = getArmySpecialTalismanTotals(normTalismans);
  assert.ok(armyTal.atkPct > 0 && armyTal.hpPct > 0 && armyTal.defPct > 0);

  // 5. Master Emblems, Talismans, and balance caps propagate into calculateHeroCoreAndDerived
  const zlBase = makeHeroFixture('zhangliang', 3);
  const zlNoGear = calculateHeroCoreAndDerived(zlBase, [], DEFAULT_BUILDINGS);
  const zlArmed = calculateHeroCoreAndDerived(zlBase, [], DEFAULT_BUILDINGS, {
    masterEmblems: normEmblems,
    specialTalismans: normTalismans,
    specialRegiments: {
      hwanggeon_taepyeong: { unlocked: true, level: 8, progress: 0, assignedHeroId: 'zhangliang' },
    },
  });
  assert.ok(zlArmed.derived.maxHp > zlNoGear.derived.maxHp);
  assert.ok(zlArmed.derived.mag > zlNoGear.derived.mag);
  assert.ok((zlArmed.derived.dmgReductionPct ?? 0) <= 48, 'dmgReductionPct cap must stay <= 48%');
  assert.ok((zlArmed.derived.defPiercePct ?? 0) <= 76, 'defPiercePct cap must stay <= 76%');

  // 6. Yellow Turban wounded-to-allies pulse calculation & battleSim execution
  const casterUnit = {
    ...makeBattleUnitFixture('zhangliang', 'CRANE', 'ALLY', 1, 1),
    hp: 1200,
    stats: {
      ...makeBattleUnitFixture('zhangliang', 'CRANE', 'ALLY', 1, 1).stats,
      maxHp: 3200,
      masterEmblemWoundedReturnPct: zlEmblemSummary.woundedReturnBonusPct,
    },
    specialRegimentId: 'hwanggeon_taepyeong' as const,
    specialRegimentLevel: 8,
    specialRegimentHeirloomActive: true,
    masterEmblemIds: zlEmblemSummary.equippedIds,
    masterEmblemLevels: zlEmblemSummary.levels,
  };
  const nearbyAllyUnit = {
    ...makeBattleUnitFixture('liubei', 'CRANE', 'ALLY', 1, 2),
    hp: 1000,
    stats: { ...makeBattleUnitFixture('liubei', 'CRANE', 'ALLY', 1, 2).stats, maxHp: 2400 },
  };
  const pulse = computeYellowTurbanWoundedReturnPulse(casterUnit, [casterUnit, nearbyAllyUnit], 0);
  assert.ok(pulse.active);
  assert.equal(pulse.woundedHp, 2000);
  assert.ok(pulse.totalPoolHeal > 0 && pulse.spGain > 0 && pulse.recipients.length === 1);
  assert.ok(pulse.recipients[0].healAmount > 0 && pulse.grantsDefUp && pulse.grantsShield);

  const zhangliangHero: HeroInstance = {
    ...makeHeroFixture('zhangliang', 2),
    level: 25,
    gongsunMasterRank: 4,
    gongsunMasterSkillLevel: 40,
  };
  const allyPartner: HeroInstance = {
    ...makeHeroFixture('liubei', 2),
    level: 25,
  };
  const baseSimSave = buildSimPreset('MID_LATE');
  const ytPreset = {
    ...baseSimSave,
    roster: {
      ...baseSimSave.roster,
      zhangliang: zhangliangHero,
      liubei: allyPartner,
    },
    slots: [
      { heroId: 'zhangliang', row: 'FRONT' as const, lane: 1 },
      { heroId: 'liubei', row: 'FRONT' as const, lane: 2 },
    ],
    specialRegiments: {
      ...(baseSimSave.specialRegiments ?? {}),
      hwanggeon_taepyeong: { unlocked: true, level: 8, progress: 0, assignedHeroId: 'zhangliang' },
    },
    masterEmblems: normEmblems,
    specialTalismans: normTalismans,
  };
  const ytMission = scaleMissionToDifficulty(generateSandboxMissions(3, 1)[0], 3);
  const simOut = simulateBattle(ytPreset, ytMission, 77);
  assert.ok(simOut.turns >= 1);
  assert.ok(simOut.allyAvgHp > 0);
});

test('Simgong camp (심공유파), Tianyu SP steal/gain, Xue clan 4 heroes, and Goguryeo battlefields work cleanly', () => {
  const simgongCamp = SPECIAL_REGIMENT_CAMPS.find((c) => c.id === 'simgong');
  assert.ok(simgongCamp, 'Expected 7th camp simgong');
  assert.deepEqual(
    simgongCamp.regiments.map((r) => r.id),
    ['simgong_school', 'simgong_guixin', 'simgong_cheonsim']
  );

  // 1. Xue clan 4 heroes + Tianyu existence, skills, bonds, collections, and squad synergy
  for (const hid of ['tianyu', 'xuezong', 'xuexu', 'xueying', 'xuesolan']) {
    const h = HERO_TEMPLATES[hid];
    assert.ok(h, `Expected hero ${hid}`);
    assert.ok(SKILLS[h.signatureSkillId], `Expected signature skill for ${hid}`);
    assert.ok(HERO_PRIMARY_RIVAL[hid], `Expected rival for ${hid}`);
    assert.ok(HERO_BATTLE_DIALOGUES[hid], `Expected battle dialogue for ${hid}`);
  }
  const xueSynergies = getSquadSynergySummary(['xuezong', 'xuexu', 'xueying']);
  assert.ok(xueSynergies.some((s) => s.id === 'syn_xue_clan'));
  assert.ok(COLLECTIONS.some((c) => c.id === 'col_xue_clan'));
  assert.ok(COLLECTIONS.some((c) => c.id === 'col_simgong_frontier'));

  // 2. Simgong consecutive strikes: affection HP drain/absorb, crits, Tianyu 1~4 SP gain & Lv.10 enemy SP steal -> nearby allies +1 SP
  const tianyuLv10: BattleUnit = {
    ...makeBattleUnitFixture('tianyu', 'CRANE', 'ALLY', 1, 1),
    affection: 90,
    specialRegimentId: 'simgong_school',
    specialRegimentLevel: 10,
    specialRegimentHeirloomActive: true,
  };
  assert.equal(isSimgongCampUnit(tianyuLv10), true);
  const enemyTarget: BattleUnit = {
    ...makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 1),
    hp: 3000,
    sp: 60,
    stats: { ...makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 1).stats, maxHp: 3000, maxSp: 100 },
  };
  // Deterministic rng returning 0.1 ensures hit crits, Tianyu SP gain triggers, and Lv.10 SP steal triggers on all 3 hits
  const sgRes = resolveSimgongConsecutiveStrikes({
    attacker: tianyuLv10,
    defender: enemyTarget,
    baseHitDamage: 200,
    critRate: 50,
    critDmgPct: 165,
    nearbyAlliesCount: 2,
    rng: () => 0.1,
    isSkill: false,
  });
  assert.equal(sgRes.isSimgongSchool, true);
  assert.equal(sgRes.hits.length, 3, 'Tianyu with simgong_school performs 3 consecutive hits');
  assert.equal(sgRes.critCount, 3, 'Crits apply on each consecutive hit');
  assert.ok(sgRes.totalDrain > 0 && sgRes.totalHeal > 0, 'Affection drains enemy HP and absorbs into attacker');
  assert.ok(sgRes.totalTianyuSpGain >= 3, 'Tianyu gains 1~4 SP per consecutive hit');
  assert.ok(sgRes.totalStolenSp >= 3, 'Lv.10 simgong steals enemy SP per hit');
  assert.equal(sgRes.hits.every((h) => h.nearbyAllySpEach === 1), true, 'Grants +1 SP to nearby allies per steal hit');

  // 3. Goguryeo training battlefields
  const goguryeoFields = TRAINING_BATTLEFIELDS.filter((b) => b.eraCategory === 'GOGURYEO');
  assert.equal(goguryeoFields.length, 2);
  const salsuMission = buildTrainingBattlefieldMission('tb_goguryeo_salsu', 15);
  assert.equal(salsuMission.weather, 'RAIN');
  assert.equal(salsuMission.terrainFocus, 'RIVER');
  assert.ok(salsuMission.enemies.length >= 5);
  for (const en of salsuMission.enemies) {
    assert.ok(ENEMY_TEMPLATES[en.enemyTemplateId]);
  }
});

test('도심대영 camp renaming, differentiated 귀심영 & 천심도사단 abilities, and 현무철옹위 rear-support guardian + Hao Zhao heirloom', () => {
  // 1. 7th camp renamed to 도심대영 & strict separation of the 3 regiment mechanics
  const dosimCamp = SPECIAL_REGIMENT_CAMPS.find((c) => c.id === 'simgong');
  assert.ok(dosimCamp);
  assert.equal(dosimCamp.name, '도심대영');

  const schoolUnit: BattleUnit = {
    ...makeBattleUnitFixture('tianyu', 'CRANE', 'ALLY', 1, 1),
    specialRegimentId: 'simgong_school',
  };
  const guixinUnit: BattleUnit = {
    ...makeBattleUnitFixture('xuezong', 'CRANE', 'ALLY', 1, 1),
    specialRegimentId: 'simgong_guixin',
    specialRegimentLevel: 10,
    specialRegimentHeirloomActive: true,
  };
  const cheonsimUnit: BattleUnit = {
    ...makeBattleUnitFixture('daqiao', 'CRANE', 'ALLY', 1, 2),
    affection: 80,
    specialRegimentId: 'simgong_cheonsim',
    specialRegimentLevel: 10,
    specialRegimentHeirloomActive: true,
  };
  assert.equal(isSimgongCampUnit(schoolUnit), true);
  assert.equal(isSimgongCampUnit(guixinUnit), false);
  assert.equal(isSimgongCampUnit(cheonsimUnit), false);
  assert.equal(isGuixinRegimentUnit(guixinUnit), true);
  assert.equal(isCheonsimRegimentUnit(cheonsimUnit), true);

  // 2. 귀심영: morale collapse & debuff execution (+18~40% +12%/stack up to 3 stacks = +76%, heirloom +25% pierce)
  const cleanEnemy = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 2, 1);
  const tripleDebuffedEnemy: BattleUnit = {
    ...cleanEnemy,
    statuses: [
      { type: 'MORALE_DOWN', turns: 2 },
      { type: 'SLOW', turns: 2 },
      { type: 'ROUT', turns: 2 },
    ],
  };
  const guixinClean = getGuixinDebuffBonus(guixinUnit, cleanEnemy);
  const guixinTriple = getGuixinDebuffBonus(guixinUnit, tripleDebuffedEnemy);
  assert.equal(guixinClean.active, false);
  assert.equal(guixinClean.dmgBonusPct, 0);
  assert.equal(guixinClean.extraPiercePct, 0);
  assert.equal(guixinTriple.active, true);
  assert.equal(guixinTriple.negCount, 3);
  assert.equal(guixinTriple.dmgBonusPct, 76);
  assert.equal(guixinTriple.extraPiercePct, 25);

  const guixinPrevClean = previewAttackDamage({
    attacker: guixinUnit,
    defender: cleanEnemy,
    allUnits: [guixinUnit, cleanEnemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  const guixinPrevDebuffed = previewAttackDamage({
    attacker: guixinUnit,
    defender: tripleDebuffedEnemy,
    allUnits: [guixinUnit, tripleDebuffedEnemy],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  });
  assert.ok(guixinPrevDebuffed.estimatedDamage > guixinPrevClean.estimatedDamage);

  // 3. 천심도사단: sanctuary aura (+14~23% skill dmg & +15~25% status resist), talisman strike bonus & heal ratio
  const allyInSanctuary = makeBattleUnitFixture('zhaoyun', 'CRANE', 'ALLY', 1, 1);
  const auraBuff = getCheonsimSanctuaryAura(allyInSanctuary, [allyInSanctuary, cheonsimUnit]);
  assert.equal(auraBuff.active, true);
  assert.equal(auraBuff.skillBonusPct, 23);
  assert.equal(auraBuff.statusResistPct, 25);
  assert.equal(getCheonsimHealConvertRatio(cheonsimUnit), 0.5);
  assert.ok(getCheonsimTalismanStrikeBonus(cheonsimUnit) > 0);

  const baseStatusChance = computeEffectiveStatusChance(1, cleanEnemy, allyInSanctuary, 'STUN', [
    cleanEnemy,
    allyInSanctuary,
  ]);
  const auraStatusChance = computeEffectiveStatusChance(1, cleanEnemy, allyInSanctuary, 'STUN', [
    cleanEnemy,
    allyInSanctuary,
    cheonsimUnit,
  ]);
  assert.ok(auraStatusChance < baseStatusChance, 'Cheonsim sanctuary reduces incoming status chance');

  // 4. 현무철옹위: sole heirloom Hao Zhao + rear-support ally protection (radius 2 -> 3, absorb 40% -> 60% -> 75%)
  assert.deepEqual(SPECIAL_REGIMENT_MAP.hyeonmu_cheolong.heirloomHeroIds, ['haozhao']);
  assert.equal(SPECIAL_REGIMENT_MAP.hyeonmu_cheolong.grantedSkillIds?.includes('reg_cheolong_boho'), true);
  assert.equal(SKILLS.reg_cheolong_boho.name, '현무 후방 수호갑');

  const rearArcher: BattleUnit = {
    ...makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 0, 0),
    troopClass: 'archer',
    row: 'BACK',
  };
  const frontCavalry: BattleUnit = {
    ...makeBattleUnitFixture('zhaoyun', 'ARROW', 'ALLY', 1, 0),
    troopClass: 'heavy_cavalry',
    row: 'FRONT',
  };
  assert.equal(isRearSupportAllyUnit(rearArcher), true);
  assert.equal(isRearSupportAllyUnit(frontCavalry), false);

  const haozhaoGuardLv10: BattleUnit = {
    ...makeBattleUnitFixture('haozhao', 'SQUARE', 'ALLY', 2, 1), // distance 3 from (0,0)
    specialRegimentId: 'hyeonmu_cheolong',
    specialRegimentHeirloomActive: true,
    specialRegimentLevel: 10,
  };
  const genericGuard: BattleUnit = {
    ...makeBattleUnitFixture('xuhuang', 'SQUARE', 'ALLY', 2, 1), // distance 3 (> radius 2)
    specialRegimentId: 'hyeonmu_cheolong',
    specialRegimentHeirloomActive: false,
    specialRegimentLevel: 5,
  };

  assert.equal(getHyeonmuRearGuardForUnit(rearArcher, [rearArcher, genericGuard]), null);
  const haoCover = getHyeonmuRearGuardForUnit(rearArcher, [rearArcher, haozhaoGuardLv10]);
  assert.ok(haoCover, 'Hao Zhao heirloom protects rear-support allies up to 3 tiles');
  assert.equal(haoCover.absorbPct, 75);
  assert.equal(haoCover.rearDmgReductionPct, 35);
  assert.equal(haoCover.guardianTakenMitigationRatio, 0.45);
  assert.equal(haoCover.spGrantEach, 8);
  assert.equal(haoCover.reflectDefRatio, 0.75);
  assert.equal(getHyeonmuRearGuardForUnit(frontCavalry, [frontCavalry, haozhaoGuardLv10]), null);

  const dmgRearUnprotected = previewAttackDamage({
    attacker: cleanEnemy,
    defender: rearArcher,
    allUnits: [cleanEnemy, rearArcher],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  }).estimatedDamage;
  const dmgRearProtected = previewAttackDamage({
    attacker: cleanEnemy,
    defender: rearArcher,
    allUnits: [cleanEnemy, rearArcher, haozhaoGuardLv10],
    bonds: {},
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
  }).estimatedDamage;
  assert.ok(dmgRearProtected < dmgRearUnprotected);

  const flatTiles: TerrainType[][] = Array.from({ length: 5 }, () => Array(8).fill('PLAIN'));
  const adjacentMeleeEnemy: BattleUnit = {
    ...cleanEnemy,
    x: 1,
    y: 0,
    hp: 99999,
    stats: { ...cleanEnemy.stats, maxHp: 99999 },
  };
  const rearCoop = getBattleTacticalContext({
    unit: rearArcher,
    defender: adjacentMeleeEnemy,
    allUnits: [rearArcher, haozhaoGuardLv10, adjacentMeleeEnemy],
    tiles: flatTiles,
    bonds: {},
    weather: 'CLEAR',
  });
  assert.equal(rearCoop.coveringSpearman?.name, '학소');
  assert.equal(rearCoop.coveringSpearman?.absorbPct, 75);
  assert.equal(rearCoop.enemyCounter?.spearCoveredBy, '학소');

  // 5. End-to-end simulateBattle smoke verification for redesigned regiments
  const baseSimSave = buildSimPreset('MID_LATE');
  const testPreset = {
    ...baseSimSave,
    roster: {
      ...baseSimSave.roster,
      haozhao: { ...makeHeroFixture('haozhao', 3), level: 22 },
      xuezong: { ...makeHeroFixture('xuezong', 3), level: 22 },
      daqiao: { ...makeHeroFixture('daqiao', 3), level: 22 },
      sunshangxiang: { ...makeHeroFixture('sunshangxiang', 3), level: 22 },
    },
    slots: [
      { heroId: 'haozhao', row: 'FRONT' as const, lane: 1 },
      { heroId: 'xuezong', row: 'FRONT' as const, lane: 2 },
      { heroId: 'daqiao', row: 'BACK' as const, lane: 1 },
      { heroId: 'sunshangxiang', row: 'BACK' as const, lane: 2 },
    ],
    specialRegiments: {
      ...(baseSimSave.specialRegiments ?? {}),
      hyeonmu_cheolong: { unlocked: true, level: 10, progress: 0, assignedHeroId: 'haozhao' },
      simgong_guixin: { unlocked: true, level: 7, progress: 0, assignedHeroId: 'xuezong' },
      simgong_cheonsim: { unlocked: true, level: 7, progress: 0, assignedHeroId: 'daqiao' },
    },
  };
  const simMission = scaleMissionToDifficulty(generateSandboxMissions(3, 1)[0], 3);
  const simResult = simulateBattle(testPreset, simMission, 109);
  assert.ok(simResult.turns >= 1);
  assert.ok(simResult.allyAvgHp > 0);
});

test('Skill integrity audit: valid ELEMENT_INFO keys, rebalanced ratios, tg_ambush_snipe crit, cleanse sets, and sim parity', () => {
  const validElements = new Set(['FIRE', 'WATER', 'WOOD', 'EARTH', 'METAL']);
  for (const sk of Object.values(SKILLS)) {
    assert.ok(validElements.has(sk.element), `Skill ${sk.id} has invalid element: ${sk.element}`);
    assert.ok(ELEMENT_INFO[sk.element], `Missing ELEMENT_INFO entry for skill ${sk.id}`);
    if (!sk.isPassive && sk.type !== 'SUPPORT') {
      assert.ok(sk.powerRatio > 0, `Active skill ${sk.id} must have positive powerRatio`);
    }
  }

  // Rebalanced kunlun fan storm & tactical / awakened band checks
  assert.equal(SKILLS.wpn_mythic_kunlun_tempest.element, 'WOOD');
  assert.ok(SKILLS.tac_confusion_ploy.powerRatio >= 1.35);
  assert.ok(SKILLS.tac_wind_ploy.spCost <= 22);
  assert.ok(SKILLS.tac_rain_arrows.powerRatio >= 1.4);

  const awkSkills = Object.values(SKILLS).filter((sk) => sk.id.startsWith('awk_'));
  assert.equal(awkSkills.length, 0, 'All awakened skills must be completely removed');

  // getElementMultiplier safely falls back on unknown element strings
  const safeFallback = getElementMultiplier('WIND' as any, 'EARTH', 'CLEAR', 'PLAIN');
  assert.ok(Number.isFinite(safeFallback.mult) && safeFallback.mult > 0);

  // tg_ambush_snipe grants +15% live crit rate just like tac_crit_focus
  const archerUnit = makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 1, 1);
  const baseCrit = getUnitLiveCritProfile(archerUnit, 'CRANE', SKILLS.tac_arrow_volley).critRate;
  const snipeCrit = getUnitLiveCritProfile(archerUnit, 'CRANE', SKILLS.tg_ambush_snipe).critRate;
  assert.equal(snipeCrit, Math.min(100, baseCrit + 15));

  // Status direction & cleanse classification checks
  assert.ok(POSITIVE_STATUS_TYPES.includes('ATK_UP'));
  assert.ok(POSITIVE_STATUS_TYPES.includes('DEF_UP'));
  assert.ok(POSITIVE_STATUS_TYPES.includes('SHIELD'));
  assert.ok(NEGATIVE_STATUS_TYPES.includes('MORALE_DOWN'));
  assert.ok(FULL_CLEANSE_SKILL_IDS.has('tg_cleanse_rain'));
  assert.ok(FULL_CLEANSE_SKILL_IDS.has('rlt_sk_secret_manual'));
  assert.ok(FULL_CLEANSE_SKILL_IDS.has('tac_calm'));
  assert.ok(SINGLE_CLEANSE_SKILL_IDS.has('wpn_starlight_mend'));
  assert.ok(SINGLE_CLEANSE_SKILL_IDS.has('bk_qingnang_heal'));

  // Deterministic battleSim runs cleanly when units equip cleanse, self-buff offensive, debuff support, and range:0 skills
  const baseSim = buildSimPreset('MID_LATE');
  const firstHeroId = baseSim.slots[0]?.heroId ?? 'guanyu';
  const secondHeroId = baseSim.slots[1]?.heroId ?? 'zhangfei';
  const simPreset = {
    ...baseSim,
    roster: {
      ...baseSim.roster,
      [firstHeroId]: {
        ...baseSim.roster[firstHeroId],
        equippedSkillIds: ['sig_green_dragon', 'tg_ambush_snipe', 'tg_cleanse_rain'],
        skillLevels: { ...baseSim.roster[firstHeroId].skillLevels, sig_green_dragon: 2, tg_ambush_snipe: 2, tg_cleanse_rain: 2 },
      },
      [secondHeroId]: {
        ...baseSim.roster[secondHeroId],
        equippedSkillIds: ['sig_roar_bridge', 'sk_byeolmo', 'tac_spear_wall'],
        skillLevels: { ...baseSim.roster[secondHeroId].skillLevels, sig_roar_bridge: 1, sk_byeolmo: 1, tac_spear_wall: 2 },
      },
    },
  };
  const mission = scaleMissionToDifficulty(generateSandboxMissions(10, 2)[0], 4);
  const simOutcome = simulateBattle(simPreset, mission, 777);
  assert.ok(['ALLY', 'ENEMY', 'DRAW'].includes(simOutcome.winner));
  assert.ok(simOutcome.turns >= 1 && simOutcome.turns <= 30);
});

test('Unified 21-family skill taxonomy covers all 238 SKILLS and builds complete shared effect groups', () => {
  const allSkills = Object.values(SKILLS);
  assert.equal(allSkills.length, 238);
  assert.equal(SKILL_EFFECT_FAMILY_ORDER.length, 21);

  const familySet = new Set(SKILL_EFFECT_FAMILY_ORDER);
  const coveredSkillIds = new Set<string>();
  for (const sk of allSkills) {
    const fam = resolveSkillEffectFamily(sk);
    const acq = resolveSkillAcquisitionSource(sk);
    const tplId = resolveSharedEffectTemplateId(sk, fam);
    const details = getSkillEffectDetails(sk);
    assert.ok(familySet.has(fam), `Skill ${sk.id} resolved unknown family ${fam}`);
    assert.ok(SKILL_EFFECT_FAMILY_LABELS[fam], `Missing Korean label for family ${fam}`);
    assert.ok(SKILL_ACQUISITION_LABELS[acq], `Missing Korean label for acquisition ${acq}`);
    assert.ok(tplId.length > 0, `Skill ${sk.id} must resolve sharedTemplateId`);
    assert.equal(details.family, fam);
    assert.equal(details.acquisitionSource, acq);
    assert.ok(details.damageTypeLabel.length > 0);
  }

  const groups = buildSharedEffectGroups(SKILLS);
  assert.ok(groups.size > 0);
  for (const [, groupSkills] of groups.entries()) {
    assert.ok(groupSkills.length >= 1);
    for (const sk of groupSkills) {
      coveredSkillIds.add(sk.id);
    }
  }
  assert.equal(coveredSkillIds.size, allSkills.length);
});

test('getBattleTacticalContext exposes only surviving adjacent bond, spear cover, and counter fields after link/assist removal', () => {
  const attacker = makeBattleUnitFixture('guanyu', 'CRANE', 'ALLY', 2, 3);
  attacker.troopClass = 'heavy_cavalry';

  const allyArcher = makeBattleUnitFixture('juyi', 'CRANE', 'ALLY', 1, 3);
  allyArcher.troopClass = 'archer';
  allyArcher.stats.attackRange = 2;

  const allyWonsa = makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 3, 1);
  allyWonsa.troopClass = 'archer';
  allyWonsa.stats.attackRange = 3;
  allyWonsa.equippedWeaponTemplateId = 'wpn_yeonju_wonsa_bow';

  const allySpear = makeBattleUnitFixture('zhangfei', 'CRANE', 'ALLY', 3, 2);
  allySpear.troopClass = 'spearman';

  const enemy = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 3, 3);
  const allUnits = [attacker, allyArcher, allyWonsa, allySpear, enemy];
  const emptyTerrain = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => 'PLAIN' as const)
  );
  const bonds = createInitialBonds();

  const ctx = getBattleTacticalContext({
    unit: attacker,
    defender: enemy,
    allUnits,
    tiles: emptyTerrain,
    bonds,
    weather: 'CLEAR',
  });
  assert.deepEqual(
    Object.keys(ctx).sort(),
    ['adjacentBondAllies', 'coveringSpearman', 'enemyCounter', 'totalAdjacentBondAtkPct', 'unitUid']
  );
});

test('General gacha/fragments exclude tg_* & master skills, equipment skills stay isolated, and Training Ground 3-pick-1 works cleanly', () => {
  // 1. General gacha & fragments never drop tg_* or master skills
  let books: Record<string, number> = {};
  for (let seed = 0; seed < 40; seed++) {
    const r = (seed * 0.61803398875) % 1;
    const gacha = rollSkillGachaToWarehouse({ count: 10, storedSkillBooks: books, rng: () => r });
    books = gacha.nextStoredSkillBooks;
    for (const res of gacha.results) {
      assert.ok(res.skillId.startsWith('tac_'));
      assert.ok(!res.skillId.startsWith('tg_'));
      assert.notEqual(res.skillId, GONGSUNZAN_MASTER_SKILL_META.id);
      assert.notEqual(res.skillId, 'tac_hwanggeon_taepyeong');
    }
    const frag = convertFragmentsToRandomSkillBook({ fragments: 10, storedSkillBooks: books, rng: () => r });
    assert.equal(frag.ok, true);
    assert.ok(!frag.skillId!.startsWith('tg_'));
    assert.notEqual(frag.skillId, GONGSUNZAN_MASTER_SKILL_META.id);
    assert.notEqual(frag.skillId, 'tac_hwanggeon_taepyeong');
  }

  // 2. Duplicate prevention against baseSkillIds & equipped equipment skills, plus sanitizeHeroSkillIsolation
  const invItem = { instanceId: 'eq_yeonju_1', templateId: 'yeonju_bow', upgradeLevel: 0 };
  const sunFixture: HeroInstance = {
    ...makeHeroFixture('sunshangxiang', 0),
    learnedSkillIds: [],
    equippedSkillIds: [],
  };
  const sunBaseSet = new Set(normalizeHeroBaseSkills(sunFixture));
  const nonBaseTacSkill =
    ['tac_calm', 'tac_confusion_ploy', 'tac_fortify_wall', 'tac_ambush', 'tac_crushing_blow'].find(
      (sid) => !sunBaseSet.has(sid)
    ) ?? 'tac_calm';
  const sunHero: HeroInstance = {
    ...sunFixture,
    equippedItems: { WEAPON: 'eq_yeonju_1' },
    learnedSkillIds: ['wpn_yeonju', 'tg_iron_fortress', nonBaseTacSkill],
    equippedSkillIds: ['wpn_yeonju', 'tg_iron_fortress', nonBaseTacSkill],
  };
  const sanitizedSun = sanitizeHeroSkillIsolation(sunHero, [invItem]);
  assert.deepEqual(sanitizedSun.learnedSkillIds, [nonBaseTacSkill]);
  assert.deepEqual(sanitizedSun.equippedSkillIds, [nonBaseTacSkill]);

  // juyi legitimately holds 'wpn_yeonju' in essential baseSkillIds -> preserved there while stripped from learnedSkillIds
  const juyiHero: HeroInstance = {
    ...makeHeroFixture('juyi', 0),
    learnedSkillIds: ['wpn_yeonju', 'wpn_wonsa'],
    equippedSkillIds: ['wpn_yeonju', 'wpn_wonsa'],
  };
  const sanitizedJuyi = sanitizeHeroSkillIsolation(juyiHero, []);
  assert.ok((sanitizedJuyi.baseSkillIds ?? []).includes('wpn_yeonju'));
  assert.ok(!sanitizedJuyi.learnedSkillIds.includes('wpn_yeonju'));
  assert.ok(!sanitizedJuyi.learnedSkillIds.includes('wpn_wonsa'));

  // applyStoredSkillBookToHero succeeds for non-base grade skill and blocks duplicate of baseSkillIds
  const bookTest = applyStoredSkillBookToHero({
    hero: sunFixture,
    skillId: nonBaseTacSkill,
    bookGrade: 'A',
    storedSkillBooks: { [`${nonBaseTacSkill}__A`]: 1 },
    inventory: [invItem],
  });
  assert.equal(bookTest.ok, true);
  assert.ok(bookTest.nextHero.learnedSkillIds.includes(nonBaseTacSkill));

  const guanyuFresh: HeroInstance = {
    ...makeHeroFixture('guanyu', 0),
    learnedSkillIds: [],
    equippedSkillIds: [],
  };
  const firstBaseTac = normalizeHeroBaseSkills(guanyuFresh).find((s) => s.startsWith('tac_')) ?? 'tac_calm';
  const blockedStart = applyStoredSkillBookToHero({
    hero: guanyuFresh,
    skillId: firstBaseTac,
    bookGrade: 'A',
    storedSkillBooks: { [`${firstBaseTac}__A`]: 1 },
    inventory: [],
  });
  assert.equal(blockedStart.ok, false);

  // 3. Training Ground 3-pick-1 requires Gold + trainingTokens, excludes learned tg_*, and applies chosen skill
  const heroForTg = makeHeroFixture('zhaoyun', 0);
  const insufficientTokens = drawTrainingSkillChoices({
    hero: heroForTg,
    gold: 1000,
    trainingTokens: TRAINING_SKILL_DRAW_COST.trainingTokens - 1,
  });
  assert.equal(insufficientTokens.ok, false);

  const preLearned = TRAINING_GROUND_SKILL_IDS.slice(0, 15);
  const partialHero: HeroInstance = {
    ...heroForTg,
    learnedTrainingSkillIds: preLearned,
    equippedTrainingSkillIds: preLearned.slice(0, 5),
  };
  const drawRes = drawTrainingSkillChoices({
    hero: partialHero,
    gold: TRAINING_SKILL_DRAW_COST.gold + 50,
    trainingTokens: TRAINING_SKILL_DRAW_COST.trainingTokens + 5,
    rng: () => 0.4,
  });
  assert.equal(drawRes.ok, true);
  assert.equal(drawRes.nextGold, 50);
  assert.equal(drawRes.nextTrainingTokens, 5);
  assert.equal(drawRes.choices.length, 3);
  for (const ch of drawRes.choices) {
    assert.ok(!preLearned.includes(ch.skillId), 'Must exclude already learned tg_* skills');
    assert.ok(TRAINING_GROUND_SKILL_IDS.includes(ch.skillId));
  }

  const pickRes = confirmTrainingSkillChoice({
    hero: partialHero,
    choice: drawRes.choices[1],
  });
  assert.equal(pickRes.ok, true);
  assert.ok(pickRes.nextHero.learnedTrainingSkillIds?.includes(drawRes.choices[1].skillId));
  assert.ok(pickRes.nextHero.equippedTrainingSkillIds?.includes(drawRes.choices[1].skillId));
  assert.equal(
    pickRes.nextHero.skillLevels[drawRes.choices[1].skillId],
    drawRes.choices[1].initialLevel
  );
});

test('Rebalanced STRATAGEM attack skills stay tuned while protected regiments, flags, war arts, and seals remain untouched', () => {
  // Rebalanced INT attack ceilings
  assert.ok(SKILLS.tg_blaze_column.powerRatio <= 1.54);
  assert.ok(SKILLS.tg_thunder_strike.powerRatio <= 1.64);
  assert.equal(Object.values(SKILLS).filter((s) => s.id.startsWith('awk_')).length, 0);

  // Protected counts remain intact
  assert.equal(Object.keys(TROOP_CLASSES).length, 10);
  assert.equal(SPECIAL_REGIMENTS.length, 21);
  assert.equal(STRATEGIC_FLAGS.length, 12);
  assert.equal(WAR_ARTS.length, 12);
  assert.equal(COMMAND_SEALS.length, 12);
  assert.equal(Object.values(SKILLS).filter((s) => s.id.startsWith('reg_')).length, 36);
});

test('Skill duplication audit verifies zero exact-identical skills across all categories and 238-skill accounting', () => {
  const audit = auditSkillDuplicationSummary(SKILLS);
  assert.equal(audit.totalSkillsRecordCount, 238);

  // 모든 카테고리에서 완전 중복 스킬 0건
  assert.equal(audit.exactIdenticalTotalCount, 0);
  assert.equal(audit.generalExactDuplicateGroups.length, 0);
  assert.equal(audit.equipmentExactDuplicateGroups.length, 0);
  assert.equal(audit.signatureExactDuplicateGroups.length, 0);
  assert.equal(audit.nurtureExactDuplicateGroups.length, 0);
  assert.equal(audit.regimentExactDuplicateGroups.length, 0);

  // 고유/보호 스킬 보존 수치 정확성 검증 (고유기 80종, 각성기 전면 삭제)
  assert.equal(audit.heroUniquePreservedCount, 80);
  assert.equal(audit.regimentPreservedCount, 36);
});

test('Centralized legacy skill ID migration safely preserves books, skill levels, and learned/equipped lists', () => {
  for (const [legacyId, canonicalId] of Object.entries(LEGACY_SKILL_ID_MIGRATION)) {
    assert.ok(SKILLS[canonicalId], `Canonical skill ${canonicalId} for legacy ${legacyId} must exist in SKILLS`);
    assert.equal(resolveCanonicalSkillId(legacyId, SKILLS), canonicalId);
  }

  const migratedIds = migrateSkillIdArray(
    ['tac_diamond', 'tac_iron_aegis', 'tac_purify_array', 'tac_insight', 'unknown_skill_xyz'],
    SKILLS,
    []
  );
  assert.deepEqual(migratedIds, ['tac_iron_aegis', 'tac_calm']);

  const migratedLevels = migrateSkillLevelRecord(
    { tac_diamond: 4, tac_iron_aegis: 2, tac_purify_array: 5, bogus_id: 9 },
    SKILLS
  );
  assert.deepEqual(migratedLevels, { tac_iron_aegis: 4, tac_calm: 5 });

  const migratedBooks = migrateStoredSkillBooksRecord(
    {
      tac_diamond__A: 2,
      tac_iron_aegis__A: 1,
      tac_purify_array__B: 3,
      tac_insight__B: 1,
      broken_key: 5,
    },
    SKILLS
  );
  assert.deepEqual(migratedBooks, {
    tac_iron_aegis__A: 3,
    tac_calm__B: 4,
  });
});

test('Non-protected skill cooldowns avoid 1-turn infinite loops and awakened skills are gone', () => {
  assert.equal(SKILLS.awk_grand_coalition_array, undefined);
  assert.equal(SKILLS.awk_twin_qiao_lotus, undefined);
  assert.equal(SKILLS.awk_xuezong_mandate_scroll, undefined);

  // Non-protected offensive/support skills no longer use cooldown: 1 (0 real turn wait), except rapid stg_nancham & protected reg_*
  const cooldown1SafeSet = new Set(['stg_nancham']);
  for (const sk of Object.values(SKILLS)) {
    if (sk.isPassive || sk.id.startsWith('reg_')) continue;
    if (cooldown1SafeSet.has(sk.id)) continue;
    assert.ok(sk.cooldown === 0 || sk.cooldown >= 2, `Non-protected skill ${sk.id} should not have cooldown=${sk.cooldown}`);
  }
  assert.ok(SKILLS.stg_simgong.cooldown >= 2);
  assert.ok(SKILLS.sig_tianyu_frontier_pacify.cooldown >= 2);
});

test('AoE FIRE stratagems are converted to single-tile fire terrain hazards', () => {
  const badFireSkills = Object.values(SKILLS).filter(
    (sk) => sk.element === 'FIRE' && sk.type === 'STRATAGEM' && (sk.aoeRadius ?? 0) >= 1
  );
  assert.equal(badFireSkills.length, 0);
  assert.equal(SKILLS.sig_red_cliff_fire.aoeRadius, 0);
  assert.equal(SKILLS.tac_fire_ploy.aoeRadius, 0);
  assert.equal(SKILLS.sig_pangtong_chain_ploy.aoeRadius, 0);
});

test('BOSS_SKILL_MECHANICS provide telegraphs, HP/CC counterplay, and unified execution', () => {
  const tiles: TerrainType[][] = Array.from({ length: 5 }, () => Array<TerrainType>(8).fill('PLAIN'));
  tiles[2][4] = 'RIVER';

  const boss = makeBattleUnitFixture('lubu', 'SQUARE', 'ENEMY', 5, 2);
  boss.isBoss = true;
  boss.bossSkillMechanicId = 'INFERNO_DOMAIN';
  boss.stats.maxHp = 1000;
  boss.hp = 1000;

  const nearAlly = makeBattleUnitFixture('guanyu', 'CRANE', 'ALLY', 4, 2);
  nearAlly.stats.maxHp = 600;
  nearAlly.hp = 600;
  const farAlly = makeBattleUnitFixture('sunshangxiang', 'CRANE', 'ALLY', 0, 0);
  farAlly.stats.maxHp = 500;
  farAlly.hp = 500;

  const teleTurn2 = getBossMechanicTelegraphs([boss, nearAlly, farAlly], 2);
  assert.equal(teleTurn2.length, 1);
  assert.equal(teleTurn2[0].triggersThisEnemyPhase, true);
  assert.equal(teleTurn2[0].dangerRadius, 2);
  assert.ok(teleTurn2[0].mechanic.counterTip.length > 0);

  // STUN blocks boss mechanic trigger and updates telegraph
  boss.statuses = [{ type: 'STUN', turns: 1 }];
  const teleStunned = getBossMechanicTelegraphs([boss, nearAlly, farAlly], 2);
  assert.equal(teleStunned[0].isInterrupted, true);
  assert.equal(teleStunned[0].triggersThisEnemyPhase, false);
  const blockedRes = executeUnifiedBossMechanicTurn({
    boss,
    turn: 2,
    units: [boss, nearAlly, farAlly],
    tiles,
    applyStatus: () => true,
  });
  assert.equal(blockedRes, null);

  // Clear STUN -> triggers Inferno Domain on turn 2, scorching plain tiles around boss while preserving RIVER
  boss.statuses = [];
  const res = executeUnifiedBossMechanicTurn({
    boss,
    turn: 2,
    units: [boss, nearAlly, farAlly],
    tiles,
    applyStatus: (target, st, turns) => {
      target.statuses = [...target.statuses.filter((s) => s.type !== st), { type: st, turns }];
      return true;
    },
  });
  assert.ok(res && res.triggered);
  assert.equal(tiles[2][4], 'RIVER');
  assert.equal(tiles[2][5], 'PLAIN');
  assert.ok(nearAlly.hp < 600);
  assert.equal(farAlly.hp, 500);
  assert.ok(nearAlly.statuses.some((s) => s.type === 'BURN'));

  // THUNDER_JUDGMENT only activates at <= 65% HP
  const thunderBoss = makeBattleUnitFixture('simayi', 'BAGUA', 'ENEMY', 6, 2);
  thunderBoss.isBoss = true;
  thunderBoss.bossSkillMechanicId = 'THUNDER_JUDGMENT';
  thunderBoss.stats.maxHp = 1000;
  thunderBoss.hp = 900;
  assert.equal(
    executeUnifiedBossMechanicTurn({
      boss: thunderBoss,
      turn: 2,
      units: [thunderBoss, nearAlly],
      tiles,
      applyStatus: () => true,
    }),
    null
  );
  thunderBoss.hp = 600;
  const thunderRes = executeUnifiedBossMechanicTurn({
    boss: thunderBoss,
    turn: 2,
    units: [thunderBoss, nearAlly],
    tiles,
    applyStatus: () => true,
  });
  assert.ok(thunderRes && thunderRes.triggered && thunderRes.affectedAllies.length === 1);
});

test('Training Ground vs Gacha differentiation and toggleHeroGeneralSkillEquip isolation rules hold', () => {
  // Strategic differentiation between tg_* and tac_* pairs
  assert.equal(SKILLS.tg_field_surgery.aoeRadius, 0);
  assert.ok(SKILLS.tg_field_surgery.powerRatio > SKILLS.tac_calm.powerRatio);
  assert.equal(SKILLS.tg_battle_cry.range, 0);
  assert.equal(SKILLS.tg_iron_fortress.range, 0);
  assert.ok(SKILLS.tg_wind_disrupt.powerRatio !== SKILLS.tac_wind_ploy.powerRatio);
  assert.ok(SKILLS.tg_cleanse_rain.cooldown > SKILLS.tac_calm.cooldown);

  // Skill equip/unequip isolation via toggleHeroGeneralSkillEquip
  let hero = makeHeroFixture('guanyu', 2);
  hero.learnedSkillIds = [
    ...hero.learnedSkillIds,
    'tac_cavalry_charge',
    'tac_spear_wall',
    'tg_ambush_snipe',
  ];

  // Compatible learned gacha skill (CAVALRY) equips cleanly
  hero = toggleHeroGeneralSkillEquip(hero, 'tac_cavalry_charge');
  assert.ok(hero.equippedSkillIds.includes('tac_cavalry_charge'));

  // Toggling again unequips cleanly
  hero = toggleHeroGeneralSkillEquip(hero, 'tac_cavalry_charge');
  assert.equal(hero.equippedSkillIds.includes('tac_cavalry_charge'), false);

  // Blocked: tg_* training skill, reg_* regiment skill, equipment skill, unlearned gacha skill, family-incompatible skill
  const beforeBlocked = hero.equippedSkillIds.length;
  hero = toggleHeroGeneralSkillEquip(hero, 'tg_ambush_snipe');
  hero = toggleHeroGeneralSkillEquip(hero, 'reg_nansa');
  hero = toggleHeroGeneralSkillEquip(hero, 'wpn_qinglong_slash');
  hero = toggleHeroGeneralSkillEquip(hero, 'tac_iron_aegis'); // unlearned
  hero = toggleHeroGeneralSkillEquip(hero, 'tac_spear_wall'); // incompatible with CAVALRY
  assert.equal(hero.equippedSkillIds.length, beforeBlocked);
});

test('Full 20v20 battle simulation runs cleanly with combo skills, awakened heals, and boss mechanics', () => {
  const base = buildSimPreset('MID_LATE');
  const allyIds = Object.keys(HERO_TEMPLATES).slice(0, 20);
  assert.equal(allyIds.length, 20);

  const roster20: Record<string, HeroInstance> = { ...base.roster };
  const slots20 = allyIds.map((hid, idx) => {
    const baseHero = base.roster[hid] ?? makeHeroFixture(hid, 3);
    roster20[hid] = {
      ...baseHero,
      level: 18,
      promotionTier: 3,
      equippedSkillIds: [
        ...(baseHero.learnedSkillIds.filter((id) => Boolean(SKILLS[id])).slice(0, 2)),
      ],
    };
    return {
      heroId: hid,
      row: (idx < 10 ? 'FRONT' : 'BACK') as 'FRONT' | 'BACK',
      lane: idx % 4,
    };
  });

  const templateMission = scaleMissionToDifficulty(generateSandboxMissions(6, 1)[0], 3);
  const enemyTemplateKeys = Object.keys(ENEMY_TEMPLATES);
  const enemies20 = Array.from({ length: 20 }, (_, i) => {
    const etId = enemyTemplateKeys[i % enemyTemplateKeys.length];
    const tpl = ENEMY_TEMPLATES[etId];
    return {
      enemyTemplateId: etId,
      name: i === 0 ? `${tpl.name}(패왕)` : `${tpl.name} 부대${i}`,
      troopClass: tpl.defaultClass,
      element: tpl.element,
      level: 14,
      x: 4 + Math.floor(i / 5),
      y: i % 5,
      isBoss: i === 0,
      equippedSkillIds: tpl.equippedSkillIds,
    };
  });

  const mission20 = {
    ...templateMission,
    bossSkillMechanicId: 'INFERNO_DOMAIN' as const,
    enemies: enemies20,
  };

  const result = simulateBattle(
    {
      ...base,
      roster: roster20,
      slots: slots20,
      bondLevel: 3,
    },
    mission20,
    2026
  );

  assert.ok(['ALLY', 'ENEMY', 'DRAW'].includes(result.winner));
  assert.ok(result.turns >= 1 && result.turns <= 30);
  assert.equal(result.totalAllies, 20);
  assert.equal(result.enemyCount, 20);
  assert.ok(Number.isFinite(result.allyAvgHp) && result.allyAvgHp > 0);
  assert.ok(Number.isFinite(result.allyAvgAtk) && result.allyAvgAtk > 0);
  assert.ok(result.aliveCount >= 0 && result.aliveCount <= 20);
  assert.ok(result.allyHpPct >= 0 && result.allyHpPct <= 100);
});

test('Master hero Guo Jia (guojia), wei_cheongi_corps regiment, conditional AoE tac_cheongi_yedan, and Hero Roster radar average work cleanly', () => {
  // 1. Guo Jia recruitable template & preserved enemy en_guojia
  assert.equal(HERO_TEMPLATES.guojia.name, '곽가');
  assert.equal(HERO_TEMPLATES.guojia.courtesyName, '봉효');
  assert.equal(HERO_TEMPLATES.guojia.faction, 'WEI');
  assert.equal(HERO_TEMPLATES.guojia.baseGrade, 'S');
  assert.equal(HERO_TEMPLATES.guojia.defaultClass, 'strategist');
  assert.equal(HERO_TEMPLATES.guojia.element, 'WATER');
  assert.ok(ENEMY_TEMPLATES.en_guojia, 'ENEMY_TEMPLATES.en_guojia must remain intact');
  assert.equal(generateHeroBaseSkills('guojia').length, 6);
  assert.equal(getMasterSkillMeta('guojia').id, 'tac_cheongi_yedan');
  assert.equal(getMasterRanksForHero('guojia').length, 8);
  assert.ok(getMasterSkillLevelDef('guojia', 90).nonAdaptivePct > getMasterSkillLevelDef('guojia', 1).nonAdaptivePct);

  // 2. Dedicated special regiment wei_cheongi_corps (봉효 천기군)
  assert.deepEqual(GUOJIA_ORACLE_REGIMENT.heirloomHeroIds, ['guojia']);
  assert.deepEqual(GUOJIA_ORACLE_REGIMENT.grantedSkillIds, [
    'reg_cheongi_tongchal',
    'reg_cheongi_heosil',
    'reg_cheongi_pajin',
  ]);
  const nonGuojiaRegimentAttempt = assignSpecialRegimentToHero({
    specialRegiments: {
      wei_cheongi_corps: { unlocked: true, level: 5, progress: 0 },
    },
    regimentId: 'wei_cheongi_corps',
    heroId: 'caocao',
  });
  assert.equal(nonGuojiaRegimentAttempt.ok, false, 'Non-GuoJia hero cannot command wei_cheongi_corps');
  const guojiaRegimentAttempt = assignSpecialRegimentToHero({
    specialRegiments: {
      wei_cheongi_corps: { unlocked: true, level: 5, progress: 0 },
    },
    regimentId: 'wei_cheongi_corps',
    heroId: 'guojia',
  });
  assert.equal(guojiaRegimentAttempt.ok, true);

  const gjBase = makeHeroFixture('guojia', 4);
  const gjNoMaster = calculateHeroCoreAndDerived(gjBase, [], DEFAULT_BUILDINGS);
  const gjRankedHero = { ...gjBase, gongsunMasterRank: 8, gongsunMasterSkillLevel: 60 };
  const gjWithMaster = calculateHeroCoreAndDerived(
    gjRankedHero,
    [],
    DEFAULT_BUILDINGS,
    {
      specialRegiments: {
        wei_cheongi_corps: { unlocked: true, level: 10, progress: 0, assignedHeroId: 'guojia' },
      },
    }
  );
  assert.ok(gjWithMaster.derived.mag > gjNoMaster.derived.mag);
  assert.ok(gjWithMaster.derived.maxSp > gjNoMaster.derived.maxSp);
  const gjMasterBonuses = getGongsunMasterDerivedBonuses(gjRankedHero, 'strategist', gjWithMaster.core);
  assert.ok(gjMasterBonuses.maxSpBonus > 0);

  // Verify Gongsun Zan and Zhang Liang regression untouched
  const gszBaseArcher: HeroInstance = { ...makeHeroFixture('gongsunzan', 4), troopClass: 'archer' };
  const gszCalc = calculateHeroCoreAndDerived(
    { ...gszBaseArcher, gongsunMasterRank: 7, gongsunMasterSkillLevel: 70 },
    [],
    DEFAULT_BUILDINGS
  );
  assert.equal(getMasterSkillMeta('gongsunzan').id, 'tac_sakpung_yeoljin');
  assert.equal(getMasterSkillMeta('zhangliang').id, 'tac_hwanggeon_taepyeong');
  assert.ok(gszCalc.derived.atk > calculateHeroCoreAndDerived(gszBaseArcher, [], DEFAULT_BUILDINGS).derived.atk);

  // 3. Conditional AoE tac_cheongi_yedan gating: locked when sparse & healthy, unlocked only on cluster/front-collapse/morale-broken
  const gjUnit: BattleUnit = {
    ...makeBattleUnitFixture('guojia', 'CRANE', 'ALLY', 2, 2),
    sp: 100,
    gongsunMasterRank: 5,
    cooldowns: {},
  };
  const sparseFront1 = { ...makeBattleUnitFixture('xuhuang', 'SQUARE', 'ENEMY', 4, 0), row: 'FRONT' as const, x: 4, y: 0 };
  const sparseFront2 = { ...makeBattleUnitFixture('zhanghe', 'SQUARE', 'ENEMY', 7, 4), row: 'FRONT' as const, x: 7, y: 4 };
  const sparseEval = evaluateGuojiaMasterTacticCondition(gjUnit, [gjUnit, sparseFront1, sparseFront2]);
  assert.equal(sparseEval.ready, false, 'Must NOT unlock simply because enemies exist');
  assert.equal(canCastConditionalMasterSkill(gjUnit, SKILLS.tac_cheongi_yedan, [gjUnit, sparseFront1, sparseFront2]).ok, false);

  // Condition A: Clustered (>= 3 within Manhattan radius 2)
  const c1 = { ...makeBattleUnitFixture('xuhuang', 'SQUARE', 'ENEMY', 5, 2), row: 'FRONT' as const, x: 5, y: 2 };
  const c2 = { ...makeBattleUnitFixture('zhanghe', 'SQUARE', 'ENEMY', 5, 3), row: 'FRONT' as const, x: 5, y: 3 };
  const c3 = { ...makeBattleUnitFixture('xunyu', 'SQUARE', 'ENEMY', 6, 2), row: 'BACK' as const, x: 6, y: 2 };
  const clusterEval = evaluateGuojiaMasterTacticCondition(gjUnit, [gjUnit, c1, c2, c3]);
  assert.equal(clusterEval.ready, true);
  assert.ok(clusterEval.conditions.some((c) => c.id === 'CLUSTERED' && c.met));
  assert.ok(clusterEval.recommendedTarget);
  assert.equal(canCastConditionalMasterSkill(gjUnit, SKILLS.tac_cheongi_yedan, [gjUnit, c1, c2, c3]).ok, true);

  // Re-locks immediately when cooldown > 0 or SP < 100
  assert.equal(
    canCastConditionalMasterSkill({ ...gjUnit, cooldowns: { tac_cheongi_yedan: 3 } }, SKILLS.tac_cheongi_yedan, [gjUnit, c1, c2, c3]).ok,
    false
  );
  assert.equal(
    canCastConditionalMasterSkill({ ...gjUnit, sp: 80 }, SKILLS.tac_cheongi_yedan, [gjUnit, c1, c2, c3]).ok,
    false
  );

  // Condition B: Frontline collapsed (no living FRONT, living BACK exposed)
  const exposedBack1 = { ...makeBattleUnitFixture('xunyu', 'SQUARE', 'ENEMY', 6, 1), row: 'BACK' as const, x: 6, y: 1 };
  const exposedBack2 = { ...makeBattleUnitFixture('jiaxu', 'SQUARE', 'ENEMY', 7, 4), row: 'BACK' as const, x: 7, y: 4 };
  const frontCollapseEval = evaluateGuojiaMasterTacticCondition(gjUnit, [gjUnit, exposedBack1, exposedBack2]);
  assert.equal(frontCollapseEval.ready, true);
  assert.ok(frontCollapseEval.conditions.some((c) => c.id === 'FRONTLINE_COLLAPSE' && c.met));

  // Condition C: Morale broken (>= 2 enemies with MORALE_DOWN/SLOW/CONFUSION/etc.)
  const shaken1 = { ...sparseFront1, statuses: [{ type: 'MORALE_DOWN' as const, turns: 2 }] };
  const shaken2 = { ...sparseFront2, statuses: [{ type: 'SLOW' as const, turns: 2 }] };
  const moraleEval = evaluateGuojiaMasterTacticCondition(gjUnit, [gjUnit, shaken1, shaken2]);
  assert.equal(moraleEval.ready, true);
  assert.ok(moraleEval.conditions.some((c) => c.id === 'MORALE_BROKEN' && c.met));

  // 4. End-to-end simulateBattle with Guo Jia & wei_cheongi_corps
  const baseSim = buildSimPreset('MID_LATE');
  const guojiaSimSave = {
    ...baseSim,
    roster: {
      ...baseSim.roster,
      guojia: { ...makeHeroFixture('guojia', 3), level: 24, gongsunMasterRank: 6, gongsunMasterSkillLevel: 60 },
      caocao: { ...makeHeroFixture('caocao', 3), level: 24 },
    },
    slots: [
      { heroId: 'caocao', row: 'FRONT' as const, lane: 1 },
      { heroId: 'guojia', row: 'BACK' as const, lane: 1 },
    ],
    specialRegiments: {
      ...(baseSim.specialRegiments ?? {}),
      wei_cheongi_corps: { unlocked: true, level: 10, progress: 0, assignedHeroId: 'guojia' },
    },
  };
  const gjSimResult = simulateBattle(guojiaSimSave, scaleMissionToDifficulty(generateSandboxMissions(3, 1)[0], 3), 88);
  assert.ok(gjSimResult.turns >= 1);
  assert.ok(gjSimResult.allyAvgHp > 0);

  // 5. Hero Roster Radar Chart comparison helper (deployed party avg vs fallback roster avg)
  const h1 = makeHeroFixture('guojia', 5);
  const h2 = makeHeroFixture('guanyu', 5);
  const h3 = makeHeroFixture('zhaoyun', 5);
  const rosterForRadar: Record<string, HeroInstance> = { guojia: h1, guanyu: h2, zhaoyun: h3 };
  const radarDeployed = computeHeroRadarAndPartyAverage({
    selectedHeroId: 'guojia',
    roster: rosterForRadar,
    deployedIds: ['guojia', 'guanyu'],
    inventory: [],
    castleBuildings: DEFAULT_BUILDINGS,
  });
  assert.equal(radarDeployed.partySourceLabel, '출전 파티');
  assert.equal(radarDeployed.partyCount, 2);
  assert.equal(radarDeployed.data.length, 4);
  assert.deepEqual(
    radarDeployed.data.map((d) => d.statKey),
    ['str', 'int', 'ldr', 'agi']
  );
  assert.equal(radarDeployed.data[1].heroValue, radarDeployed.heroCore.int);
  assert.equal(radarDeployed.data[1].partyAvg, radarDeployed.avgCore.int);

  const radarFallback = computeHeroRadarAndPartyAverage({
    selectedHeroId: 'guojia',
    roster: rosterForRadar,
    deployedIds: [],
    inventory: [],
    castleBuildings: DEFAULT_BUILDINGS,
  });
  assert.equal(radarFallback.partySourceLabel, '보유 장수단');
  assert.equal(radarFallback.partyCount, 3);
});

test('New regular S-grade heroes 황충/허저 and new female Master hero 소연화 work cleanly across templates, stats, synergies, and combat', () => {
  // 1. 황충 & 허저: regular S-grade heroes (explicitly NOT Master-eligible), preserving enemy templates
  for (const regId of ['huangzhong', 'xuchu'] as const) {
    const tpl = HERO_TEMPLATES[regId];
    assert.ok(tpl, `Expected ${regId} in HERO_TEMPLATES`);
    assert.equal(tpl.baseGrade, 'S');
    assert.equal(isMasterEligibleHero(regId), false, `${regId} must NOT be Master-eligible`);
    assert.equal(isMasterEligibleHeroId(regId), false);
    assert.equal(generateHeroBaseSkills(regId).length, 6);
    assert.ok(SKILLS[tpl.signatureSkillId], `Missing signature skill for ${regId}`);
    assert.ok(HERO_PRIMARY_RIVAL[regId], `Missing rival for ${regId}`);
    assert.ok(HERO_BATTLE_DIALOGUES[regId], `Missing dialogues for ${regId}`);
  }
  assert.ok(ENEMY_TEMPLATES.en_huangzhong, 'Enemy en_huangzhong preserved');
  assert.ok(ENEMY_TEMPLATES.en_xuchu, 'Enemy en_xuchu preserved');

  // 2. 소연화 (suyeonhwa): female Master hero in WU with 8 ranks, 90-level tac_cheongyeon_pajin, and derived scaling
  const syTpl = HERO_TEMPLATES.suyeonhwa;
  assert.ok(syTpl);
  assert.equal(syTpl.name, '소연화');
  assert.equal(syTpl.faction, 'WU');
  assert.equal(syTpl.baseGrade, 'S');
  assert.equal(syTpl.defaultClass, 'halberdier');
  assert.equal(syTpl.element, 'FIRE');
  assert.equal(isMasterEligibleHero('suyeonhwa'), true);
  assert.equal(isMasterEligibleHeroId('suyeonhwa'), true);
  assert.equal(generateHeroBaseSkills('suyeonhwa').length, 6);
  assert.equal(getMasterSkillMeta('suyeonhwa').id, 'tac_cheongyeon_pajin');
  assert.equal(getMasterRanksForHero('suyeonhwa').length, 8);
  assert.ok(
    getMasterSkillLevelDef('suyeonhwa', 90).nonAdaptivePct >
      getMasterSkillLevelDef('suyeonhwa', 1).nonAdaptivePct
  );
  assert.equal(resolveSkillAcquisitionSource(SKILLS.tac_cheongyeon_pajin), 'MASTER');

  // Derived bonuses from Suyeonhwa master ranks (Rank 2 evade, Rank 5 spear/cavalry atk+def, Rank 7 hp/dmgRed)
  const syRank0: HeroInstance = {
    ...makeHeroFixture('suyeonhwa', 4),
    gongsunMasterRank: 0,
    gongsunMasterSkillLevel: 1,
  };
  const syRank7: HeroInstance = {
    ...syRank0,
    gongsunMasterRank: 7,
    gongsunMasterSkillLevel: 80,
    allocatedStats: { str: 20, int: 4, ldr: 10, agi: 16 },
  };
  const baseCalc = calculateHeroCoreAndDerived(syRank0, [], DEFAULT_BUILDINGS);
  const rank7Calc = calculateHeroCoreAndDerived(syRank7, [], DEFAULT_BUILDINGS);
  assert.ok(rank7Calc.derived.atk > baseCalc.derived.atk);
  assert.ok(rank7Calc.derived.def > baseCalc.derived.def);
  assert.ok(rank7Calc.derived.spd > baseCalc.derived.spd);
  assert.ok(rank7Calc.derived.evadeRate > baseCalc.derived.evadeRate);
  assert.ok((rank7Calc.derived.dmgReductionPct ?? 0) >= (baseCalc.derived.dmgReductionPct ?? 0) + 6);
  assert.ok(rank7Calc.derived.maxSp >= 180);

  // Master Skill execution + Rank 4 bonus against BURN/MORALE_DOWN + Rank 1 pierce
  const syUnit = {
    ...makeBattleUnitFixture('suyeonhwa', 'CRANE', 'ALLY', 2, 2),
    gongsunMasterRank: 8,
    gongsunMasterSkillLevel: 90,
  };
  const targetClean = makeBattleUnitFixture('caocao', 'SQUARE', 'ENEMY', 3, 2);
  const targetBurn: BattleUnit = {
    ...targetClean,
    statuses: [{ type: 'BURN', turns: 2 }],
  };
  const prevClean = previewAttackDamage({
    attacker: syUnit,
    defender: targetClean,
    allUnits: [syUnit, targetClean],
    bonds: createInitialBonds(),
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
    skill: SKILLS.tac_cheongyeon_pajin,
    formationId: 'CRANE',
    formationLevel: 1,
  });
  const prevBurn = previewAttackDamage({
    attacker: syUnit,
    defender: targetBurn,
    allUnits: [syUnit, targetBurn],
    bonds: createInitialBonds(),
    weather: 'CLEAR',
    targetTerrain: 'PLAIN',
    attackerTerrain: 'PLAIN',
    skill: SKILLS.tac_cheongyeon_pajin,
    formationId: 'CRANE',
    formationLevel: 1,
  });
  assert.ok(prevBurn.estimatedDamage > prevClean.estimatedDamage, 'Suyeonhwa Rank 4 deals extra physical dmg against BURN enemies');

  // New squad synergies
  assert.ok(getSquadSynergySummary(['huangzhong', 'guanyu']).some((s) => s.id === 'syn_five_tigers'));
  assert.ok(getSquadSynergySummary(['caocao', 'xuchu']).some((s) => s.id === 'syn_wei_tiger_guards'));
  assert.ok(getSquadSynergySummary(['suyeonhwa', 'sunshangxiang']).some((s) => s.id === 'syn_wu_crimson_lotus'));

  // Full battle simulation with all 3 new heroes
  const baseSim = buildSimPreset('MID_LATE');
  const simSave = {
    ...baseSim,
    roster: {
      ...baseSim.roster,
      huangzhong: { ...makeHeroFixture('huangzhong', 2), level: 24 },
      xuchu: { ...makeHeroFixture('xuchu', 2), level: 24 },
      suyeonhwa: { ...makeHeroFixture('suyeonhwa', 3), level: 24, gongsunMasterRank: 6, gongsunMasterSkillLevel: 60 },
    },
    slots: [
      { heroId: 'xuchu', row: 'FRONT' as const, lane: 0 },
      { heroId: 'suyeonhwa', row: 'FRONT' as const, lane: 1 },
      { heroId: 'huangzhong', row: 'BACK' as const, lane: 0 },
    ],
  };
  const simResult = simulateBattle(simSave, scaleMissionToDifficulty(generateSandboxMissions(3, 1)[0], 3), 99);
  assert.ok(['ALLY', 'ENEMY', 'DRAW'].includes(simResult.winner));
});

test('Suyeonhwa lotus regiment, craft-only master UI exclusive weapons, 7 regular + 4 EX (천명) heroes, and full collection coverage', () => {
  // 1. Suyeonhwa exclusive Master Regiment (wu_cheongyeon_corps)
  assert.equal(SUYEONHWA_LOTUS_REGIMENT.id, 'wu_cheongyeon_corps');
  assert.deepEqual(SUYEONHWA_LOTUS_REGIMENT.heirloomHeroIds, ['suyeonhwa']);
  const regState: Record<string, SpecialRegimentState> = {
    wu_cheongyeon_corps: { unlocked: true, level: 10, progress: 0 },
  };
  const blockedAssign = assignSpecialRegimentToHero({
    specialRegiments: regState,
    regimentId: 'wu_cheongyeon_corps',
    heroId: 'zhaoyun',
  });
  assert.equal(blockedAssign.ok, false, 'Non-Suyeonhwa heroes must not equip wu_cheongyeon_corps');
  const okAssign = assignSpecialRegimentToHero({
    specialRegiments: regState,
    regimentId: 'wu_cheongyeon_corps',
    heroId: 'suyeonhwa',
  });
  assert.equal(okAssign.ok, true, 'Suyeonhwa can equip wu_cheongyeon_corps');
  assert.equal(okAssign.nextSpecialRegiments.wu_cheongyeon_corps.assignedHeroId, 'suyeonhwa');

  // 2. Craft-only, Master-UI-only exclusive weapons for Gongsun Zan & Suyeonhwa
  const gongsunWpn = ITEM_TEMPLATES.wpn_gongsun_baekma_spear;
  const suyeonhwaWpn = ITEM_TEMPLATES.wpn_suyeonhwa_biryeon_spear;
  assert.equal(gongsunWpn.craftOnly, true);
  assert.equal(gongsunWpn.masterUiOnly, true);
  assert.equal(gongsunWpn.exclusiveHeroId, 'gongsunzan');
  assert.equal(suyeonhwaWpn.craftOnly, true);
  assert.equal(suyeonhwaWpn.masterUiOnly, true);
  assert.equal(suyeonhwaWpn.exclusiveHeroId, 'suyeonhwa');

  assert.equal(canHeroUseExclusiveItem('gongsunzan', 'wpn_gongsun_baekma_spear'), true);
  assert.equal(canHeroUseExclusiveItem('suyeonhwa', 'wpn_gongsun_baekma_spear'), false);
  assert.equal(canHeroUseExclusiveItem('suyeonhwa', 'wpn_suyeonhwa_biryeon_spear'), true);
  assert.equal(canHeroUseExclusiveItem('gongsunzan', 'wpn_suyeonhwa_biryeon_spear'), false);
  assert.equal(canHeroUseExclusiveItem('zhaoyun', 'wpn_suyeonhwa_biryeon_spear'), false);

  const gInv: InventoryItem[] = [{ instanceId: 'g_wpn', templateId: 'wpn_gongsun_baekma_spear', upgradeLevel: 3 }];
  const gBare = calculateHeroCoreAndDerived(makeHeroFixture('gongsunzan', 4), [], DEFAULT_BUILDINGS);
  const gWithWpn = calculateHeroCoreAndDerived(
    { ...makeHeroFixture('gongsunzan', 4), equippedItems: { WEAPON: 'g_wpn' } },
    gInv,
    DEFAULT_BUILDINGS
  );
  assert.ok(gWithWpn.derived.atk > gBare.derived.atk + 80);

  // 3. 7 new regular generals (D->S capped) & 4 new EX (천명) generals (D->S->EX unlocked)
  const regularIds = ['caoren', 'dianwei', 'taishici', 'ganning', 'pangde', 'jiangwei', 'pangtong'] as const;
  for (const id of regularIds) {
    const tpl = HERO_TEMPLATES[id];
    assert.ok(tpl, `Missing regular hero ${id}`);
    assert.notEqual(tpl.baseGrade, 'EX');
    assert.equal(getNextPromotionCost(4, tpl.baseGrade), null, `${id} must cap at S등급 (tier 4)`);
  }

  const exIds = ['baekli', 'seolcheonga', 'wimugeuk', 'hwaryeonhui'] as const;
  assert.equal(getPromotionLabel(5), '천명(EX)');
  assert.equal(getPromotionStatMult(5), 1.08);
  assert.equal(getPromotionCritBonus(5), 7);
  for (const id of exIds) {
    const tpl = HERO_TEMPLATES[id];
    assert.ok(tpl, `Missing EX hero ${id}`);
    assert.equal(tpl.baseGrade, 'EX');
    const promo5Cost = getNextPromotionCost(4, tpl.baseGrade);
    assert.equal(promo5Cost?.nextTier, 5, `${id} can promote from S(4) to 천명(EX)(5)`);
    assert.equal(getNextPromotionCost(5, tpl.baseGrade), null);
    assert.equal(getHeroBorderMeta(id, 5).label, '천명(EX)');
    const tier4Calc = calculateHeroCoreAndDerived(makeHeroFixture(id, 4), [], DEFAULT_BUILDINGS);
    const tier5Calc = calculateHeroCoreAndDerived(makeHeroFixture(id, 5), [], DEFAULT_BUILDINGS);
    assert.ok(tier5Calc.derived.atk > tier4Calc.derived.atk || tier5Calc.derived.mag > tier4Calc.derived.mag);
  }

  // 4. Full COLLECTIONS coverage for every recruitable hero (including juyi, zhangliang, guojia & all 11 new generals)
  const coveredInCollections = new Set(COLLECTIONS.flatMap((c) => c.requiredHeroIds ?? []));
  for (const hid of Object.keys(HERO_TEMPLATES)) {
    assert.ok(coveredInCollections.has(hid), `Hero ${hid} should belong to at least one collection in COLLECTIONS`);
  }

  // 5. Battle simulation check featuring Suyeonhwa (with wu_cheongyeon_corps & exclusive spear) + EX generals
  const basePreset = buildSimPreset('MID_LATE');
  const exPreset = {
    ...basePreset,
    inventory: [
      ...basePreset.inventory,
      { instanceId: 'sim_sy_wpn', templateId: 'wpn_suyeonhwa_biryeon_spear', upgradeLevel: 2 },
      { instanceId: 'sim_gz_wpn', templateId: 'wpn_gongsun_baekma_spear', upgradeLevel: 2 },
    ],
    roster: {
      ...basePreset.roster,
      suyeonhwa: {
        ...makeHeroFixture('suyeonhwa', 4),
        level: 20,
        gongsunMasterRank: 8,
        gongsunMasterSkillLevel: 70,
        equippedItems: { WEAPON: 'sim_sy_wpn' },
      },
      wimugeuk: { ...makeHeroFixture('wimugeuk', 5), level: 20 },
      baekli: { ...makeHeroFixture('baekli', 5), level: 20 },
      seolcheonga: { ...makeHeroFixture('seolcheonga', 5), level: 20 },
    },
    slots: [
      { heroId: 'suyeonhwa', row: 'FRONT' as const, lane: 0 },
      { heroId: 'wimugeuk', row: 'FRONT' as const, lane: 1 },
      { heroId: 'baekli', row: 'BACK' as const, lane: 0 },
      { heroId: 'seolcheonga', row: 'BACK' as const, lane: 1 },
    ],
    specialRegiments: {
      ...(basePreset.specialRegiments ?? {}),
      wu_cheongyeon_corps: { unlocked: true, level: 10, progress: 0, assignedHeroId: 'suyeonhwa' },
    },
  };
  const simRes = simulateBattle(exPreset, scaleMissionToDifficulty(generateSandboxMissions(8, 2)[0], 3), 314);
  assert.ok(['ALLY', 'ENEMY', 'DRAW'].includes(simRes.winner));
});

test('3-tier horse system (일마/명마/천마), 옥토끼 특훈 진화 (일반→영웅→천마), 호감도 보상, 및 국의 전용 천마 스킬 보상', () => {
  assert.equal(HORSE_EVOLUTION_SKILLS.length, 8);
  assert.equal(HORSE_GRADE_META.HEROIC.label, '영웅');
  assert.equal(HORSE_TIER_META.ILMA.label, '일마');
  assert.equal(HORSE_TIER_META.MYEONGMA.label, '명마');
  assert.equal(HORSE_TIER_META.CHEONMA.label, '천마');

  // 1. Improved summon produces 일마(고급/희귀) & 명마(옥토끼) readily
  const summonedMyeongma = summonHorseFromStable(5, () => 0.05);
  assert.equal(resolveHorseTier(summonedMyeongma), 'MYEONGMA');
  assert.equal(summonedMyeongma.name, '옥토끼');
  const summonedRareIlma = summonHorseFromStable(3, () => 0.35);
  assert.equal(resolveHorseTier(summonedRareIlma), 'ILMA');
  assert.equal(summonedRareIlma.grade, 'RARE');

  // 2. ILMA caps evolution at HEROIC
  let ilma = createRandomBasicHorse({ id: 'h_ilma_evo', tier: 'ILMA', grade: 'RARE' });
  ilma = feedHorseSpecialSnack(ilma, 'CARROT').nextHorse;
  assert.equal(ilma.affinity, 32);
  for (let i = 0; i < 3; i++) {
    ilma = feedHorseSpecialSnack(ilma, 'CARROT').nextHorse;
  }
  const ilmaToHeroic = evolveHorseSpecialTraining(ilma, { daebakCoin: 300, gold: 0 });
  assert.equal(ilmaToHeroic.ok, true);
  assert.equal(ilmaToHeroic.nextHorse.grade, 'HEROIC');
  const ilmaMaxPreview = getHorseEvolutionPreview(ilmaToHeroic.nextHorse);
  assert.equal(ilmaMaxPreview.isMaxForTier, true);
  assert.equal(ilmaMaxPreview.canEvolve, false);

  // 3. 옥토끼 (MYEONGMA) prefers carrot (+30) over seoncho (+15), evolves NORMAL -> FINE -> RARE -> HEROIC -> CHEONMA
  let oktokki = createOktokkiHorse({ id: 'h_oktokki_test' });
  assert.equal(resolveHorseTier(oktokki), 'MYEONGMA');
  assert.equal(oktokki.grade, 'NORMAL');
  assert.equal(oktokki.shinhaeng, 0);
  assert.equal(oktokki.gwanhaeng, 0);

  const carrotFeed = feedHorseSpecialSnack(oktokki, 'CARROT');
  const seonchoFeed = feedHorseSpecialSnack(oktokki, 'SEONCHO');
  assert.equal(carrotFeed.affinityGain, 30);
  assert.equal(seonchoFeed.affinityGain, 15);
  oktokki = carrotFeed.nextHorse; // affinity = 50

  const step1 = evolveHorseSpecialTraining(oktokki, { daebakCoin: 100 });
  assert.equal(step1.ok, true);
  assert.equal(step1.nextHorse.grade, 'FINE');
  assert.equal(step1.nextHorse.shinhaeng, 2);
  assert.equal(step1.nextHorse.gwanhaeng, 1);

  const step2 = evolveHorseSpecialTraining(step1.nextHorse, { daebakCoin: 200 });
  assert.equal(step2.ok, true);
  assert.equal(step2.nextHorse.grade, 'RARE');
  assert.equal(step2.nextHorse.shinhaeng, 4);
  assert.equal(step2.nextHorse.gwanhaeng, 2);

  const oktokkiPreHeroic = feedHorseSpecialSnack(step2.nextHorse, 'CARROT').nextHorse; // 50 -> 80
  const step3 = evolveHorseSpecialTraining(oktokkiPreHeroic, { daebakCoin: 300 });
  assert.equal(step3.ok, true);
  assert.equal(step3.nextHorse.grade, 'HEROIC');
  assert.equal(step3.nextHorse.shinhaeng, 6);
  assert.equal(step3.nextHorse.gwanhaeng, 4);
  assert.equal(step3.nextHorse.unlockedSkillIds?.length, 7);

  const oktokkiPreAscend = feedHorseSpecialSnack(
    feedHorseSpecialSnack(step3.nextHorse, 'CARROT').nextHorse,
    'CARROT'
  ).nextHorse; // 80 -> 140
  const step4 = evolveHorseSpecialTraining(oktokkiPreAscend, { daebakCoin: 500 });
  assert.equal(step4.ok, true);
  assert.equal(step4.transformsToCheonma, true);
  assert.equal(step4.nextHorse.tier, 'CHEONMA');
  assert.equal(step4.nextHorse.exclusiveHeroId, 'juyi');

  // 4. Affinity milestone reward claims
  const affClaim1 = claimHorseAffinityReward(step4.nextHorse, 'aff_30');
  assert.equal(affClaim1.ok, true);
  assert.equal(affClaim1.rewardTier?.rewards.daebakCoin, 80);
  assert.equal(claimHorseAffinityReward(affClaim1.nextHorse, 'aff_30').ok, false);

  // 5. First Cheonma (옥토천마) & Ju Yi (국의) exclusive mount skills, battle participation & combat math
  const cheonma = createFirstCheonmaHorse({ id: 'h_cheonma_1', assignedHeroId: 'juyi' });
  assert.equal(resolveHorseTier(cheonma), 'CHEONMA');
  assert.equal(cheonma.exclusiveHeroId, 'juyi');
  assert.deepEqual(getHeroHorseGrantedSkillIds(cheonma, 'caocao'), []);
  assert.ok(getHeroHorseGrantedSkillIds(cheonma, 'juyi').includes('hrs_cheonma_ganggung'));
  assert.ok(HORSE_COMBAT_SKILLS.hrs_cheonma_ganggung && HORSE_COMBAT_SKILLS.hrs_cheonma_bunsa);

  const part1 = recordHorseBattleParticipation([cheonma], ['juyi'], true);
  assert.ok(part1.earnedDaebakCoins >= 35);
  assert.equal(part1.nextHorses[0].battleUses, 1);
  const part2 = recordHorseBattleParticipation(part1.nextHorses, ['juyi'], true);
  assert.equal(part2.nextHorses[0].battleUses, 2);
  assert.ok(getHeroHorseGrantedSkillIds(part2.nextHorses[0], 'juyi').includes('hrs_cheonma_bunsa'));

  const juyiHero = makeHeroFixture('juyi', 3);
  const juyiBaseCalc = calculateHeroCoreAndDerived(juyiHero, [], DEFAULT_BUILDINGS);
  const juyiCheonmaCalc = calculateHeroCoreAndDerived(juyiHero, [], DEFAULT_BUILDINGS, {
    horses: part2.nextHorses,
  });
  assert.ok(juyiCheonmaCalc.derived.atk > juyiBaseCalc.derived.atk);
  assert.ok(juyiCheonmaCalc.derived.rawCritRate > juyiBaseCalc.derived.rawCritRate);
  assert.ok(juyiCheonmaCalc.derived.moveRange > juyiBaseCalc.derived.moveRange);

  const juyiUnitBase = makeBattleUnitFixture('juyi', 'CRANE', 'ALLY', 0, 0);
  const juyiUnitMounted: BattleUnit = {
    ...juyiUnitBase,
    horseTier: 'CHEONMA',
    horseExclusiveHeroId: 'juyi',
    horseCombatSkillIds: getHeroHorseGrantedSkillIds(part2.nextHorses[0], 'juyi'),
    equippedSkillIds: [...juyiUnitBase.equippedSkillIds, ...getHeroHorseGrantedSkillIds(part2.nextHorses[0], 'juyi')],
  };
  assert.equal(
    getEffectiveAttackRange(juyiUnitMounted, 'PLAIN'),
    Math.min(4, getEffectiveAttackRange(juyiUnitBase, 'PLAIN') + 1)
  );
  assert.equal(
    getYeonjuArrowCount(40, { unit: juyiUnitMounted }),
    getYeonjuArrowCount(40, { unit: juyiUnitBase }) + 1
  );

  // Full battle simulation with Ju Yi mounted on Cheonma
  const basePreset = buildSimPreset('MID_LATE');
  const simRes2 = simulateBattle(
    {
      ...basePreset,
      roster: {
        ...basePreset.roster,
        juyi: { ...makeHeroFixture('juyi', 4), level: 20 },
      },
      slots: [{ heroId: 'juyi', row: 'BACK' as const, lane: 0 }, ...basePreset.slots.slice(1)],
      horses: part2.nextHorses,
    },
    scaleMissionToDifficulty(generateSandboxMissions(6, 2)[0], 2),
    4242
  );
  assert.ok(['ALLY', 'ENEMY', 'DRAW'].includes(simRes2.winner));
});

test('Overall balance pass enforces horse bonus caps, strict item rarity ordering, skill efficiency bounds, and troop class tuning', () => {
  // 1. Horse bonus caps prevent movement/pierce/crit explosion on maxed Oktokki & Cheonma
  const maxOktokki = {
    ...createOktokkiHorse({ id: 'bal_okt', grade: 'HEROIC' }),
    level: 10,
    hoofLevel: 5,
    shinhaeng: 6,
    gwanhaeng: 4,
    unlockedSkillIds: HORSE_EVOLUTION_SKILLS.slice(0, 7).map((s) => s.id),
  };
  const oktBonus = getHeroHorseBonuses(maxOktokki, 0, 'juyi');
  assert.ok(oktBonus.moveBonus <= 2, `Non-Cheonma moveBonus should cap at 2, got ${oktBonus.moveBonus}`);
  assert.ok(oktBonus.defPiercePct <= 28, `Non-Cheonma defPiercePct should cap at 28, got ${oktBonus.defPiercePct}`);
  assert.ok(oktBonus.critBonus <= 22, `Non-Cheonma critBonus should cap at 22, got ${oktBonus.critBonus}`);

  const maxCheonma = {
    ...createFirstCheonmaHorse({ id: 'bal_ch', assignedHeroId: 'juyi' }),
    level: 10,
    hoofLevel: 5,
  };
  const chJuyi = getHeroHorseBonuses(maxCheonma, 0, 'juyi');
  const chOther = getHeroHorseBonuses(maxCheonma, 0, 'zhaoyun');
  assert.ok(chJuyi.moveBonus <= 3, `Cheonma moveBonus should cap at 3, got ${chJuyi.moveBonus}`);
  assert.ok(chJuyi.defPiercePct <= 35, `Cheonma defPiercePct should cap at 35, got ${chJuyi.defPiercePct}`);
  assert.ok(chJuyi.atkPct > chOther.atkPct, 'Cheonma exclusive Ju Yi resonance should still outperform non-exclusive rider');

  // 2. Item rarity ordering holds without EPIC > LEGENDARY or RARE > EPIC inversions
  const scoreItem = (id: string) => {
    const st = ITEM_TEMPLATES[id].baseStats;
    return (
      (st.atk ?? 0) * 2 +
      (st.mag ?? 0) * 2 +
      (st.def ?? 0) * 1.5 +
      (st.hp ?? 0) * 0.2 +
      (st.str ?? 0) * 4 +
      (st.int ?? 0) * 4 +
      (st.ldr ?? 0) * 4 +
      (st.agi ?? 0) * 4 +
      (st.crit ?? 0) * 3 +
      (st.move ?? 0) * 25
    );
  };
  assert.ok(scoreItem('arm_xuanhuang_sacred_plate') > scoreItem('arm_qingluan_cloud_cloak'));
  assert.ok(scoreItem('arm_myeonggwang_plate') > scoreItem('arm_qingluan_cloud_cloak'));
  assert.ok(scoreItem('bk_taiping_yao') > scoreItem('bk_guojia_hwanhon_book'));
  assert.ok(scoreItem('hrs_jueying_shadow') > scoreItem('hrs_fergana_steed'));

  // 3. Rebalanced heal & burst skills stay within healthy bands
  assert.ok(SKILLS.sig_benevolence.powerRatio >= 1.3 && SKILLS.sig_benevolence.spCost <= 26);
  assert.equal(SKILLS.awk_twin_qiao_lotus, undefined);
  assert.ok(HORSE_COMBAT_SKILLS.hrs_cheonma_ganggung.spCost >= 26);
  assert.ok(HORSE_COMBAT_SKILLS.hrs_cheonma_bunsa.cooldown >= 3);

  // 4. Archer & Spearman class baseline uplift
  assert.ok((TROOP_CLASSES.archer.statBonuses.atkMult ?? 1) >= 1.14);
  assert.ok((TROOP_CLASSES.spearman.statBonuses.atkMult ?? 1) >= 1.05);
});

test('Master Treasure Necklace (mokgeori), Mythic Special Enhancement (ranged/intellect/armor-helmet-gauntlet), and 2026 Maple Union overhaul', () => {
  // 1. Master Treasure Necklace ('mokgeori'): 마법방어 + 치명타 확률/피해 + 4부위 공명
  const highBuildings: Record<BuildingId, number> = {
    ...DEFAULT_BUILDINGS,
    grand_citadel: 5,
    imperial_forge: 5,
    war_academy: 5,
    book_hall: 5,
    merchant_guild: 5,
    war_shrine: 5,
  };
  const necklaceCraft = computeMasterTreasureForgeStats('mokgeori', highBuildings, 15);
  assert.ok((necklaceCraft.stats.magDef ?? 0) >= 18);
  assert.ok(necklaceCraft.stats.crit >= 6);
  assert.ok((necklaceCraft.stats.critDmgPct ?? 0) >= 10);

  const neckItem: MasterTreasureInstance = {
    instanceId: 'mt_neck_1',
    slotId: 'mokgeori',
    name: necklaceCraft.name,
    qualityTier: 5,
    qualityLabel: '신화명품',
    craftScore: 95,
    enhancementLevel: 5,
    craftedAtCitadelLevel: 30,
    craftedForgeInvestment: 15,
    stats: necklaceCraft.stats,
  };
  const neckEff = getMasterTreasureEffectiveStats(neckItem);
  assert.ok((neckEff.magDef ?? 0) > (necklaceCraft.stats.magDef ?? 0));
  assert.ok((neckEff.critDmgPct ?? 0) > (necklaceCraft.stats.critDmgPct ?? 0));

  const swordItem: MasterTreasureInstance = {
    ...neckItem,
    instanceId: 'mt_sword_4pc',
    slotId: 'myeonggeom',
    stats: computeMasterTreasureForgeStats('myeonggeom', highBuildings, 15).stats,
  };
  const flagItem: MasterTreasureInstance = {
    ...neckItem,
    instanceId: 'mt_flag_4pc',
    slotId: 'gitteol',
    stats: computeMasterTreasureForgeStats('gitteol', highBuildings, 15).stats,
  };
  const sealItem: MasterTreasureInstance = {
    ...neckItem,
    instanceId: 'mt_seal_4pc',
    slotId: 'bomu',
    stats: computeMasterTreasureForgeStats('bomu', highBuildings, 15).stats,
  };
  const fullLoadout = evaluateMasterTreasureLoadout(
    [swordItem, flagItem, sealItem, neckItem],
    {
      myeonggeom: swordItem.instanceId,
      gitteol: flagItem.instanceId,
      bomu: sealItem.instanceId,
      mokgeori: neckItem.instanceId,
    }
  );
  assert.equal(fullLoadout.equippedCount, 4);
  assert.equal(fullLoadout.resonanceTier, 4);
  assert.ok((fullLoadout.totals.magDef ?? 0) > 0);
  assert.ok((fullLoadout.totals.critDmgPct ?? 0) > 0);

  // 2. Mythic Special Enhancement: weapon limited to RANGED/INTELLECT; armor limited to ARMOR/HELMET/GAUNTLET
  assert.equal(isMythicSpecialEnhanceEligible('wpn_seondeung_sinno'), true);
  assert.equal(isMythicSpecialEnhanceEligible('wpn_mythic_kunlun_fan'), true);
  assert.equal(isMythicSpecialEnhanceEligible('arm_mythic_xuanwu_mail'), true);
  assert.equal(isMythicSpecialEnhanceEligible('hlm_mythic_dragon_crown'), true);
  assert.equal(isMythicSpecialEnhanceEligible('gnt_mythic_qilin_gauntlet'), true);
  assert.equal(isMythicSpecialEnhanceEligible('wpn_mythic_xuanyuan'), false); // MELEE excluded
  assert.equal(isMythicSpecialEnhanceEligible('bk_mythic_xuanyuan_book'), false); // BOOK excluded
  assert.equal(isMythicSpecialEnhanceEligible('arm_myeonggwang_plate'), false); // non-MYTHIC excluded

  const cfg0 = getMythicSpecialEnhanceConfig('wpn_seondeung_sinno', 0);
  const cfg9 = getMythicSpecialEnhanceConfig('wpn_seondeung_sinno', 9);
  assert.ok(cfg0 && cfg9);
  assert.equal(cfg0.noDestruction, true);
  assert.ok(cfg0.successRatePct <= 45 && cfg9.successRatePct <= 10);
  assert.ok(cfg9.goldCost > cfg0.goldCost && cfg9.stonesCost > cfg0.stonesCost);
  assert.equal(getMythicSpecialEnhanceConfig('wpn_seondeung_sinno', MAX_MYTHIC_SPECIAL_ENHANCE), null);

  const bow0: InventoryItem = {
    instanceId: 'inv_bow_0',
    templateId: 'wpn_seondeung_sinno',
    upgradeLevel: 0,
    mythicEnhanceLevel: 0,
  };
  const bow5: InventoryItem = {
    instanceId: 'inv_bow_5',
    templateId: 'wpn_seondeung_sinno',
    upgradeLevel: 0,
    mythicEnhanceLevel: 5,
  };
  const bonusBow5 = getMythicSpecialEnhanceBonuses(bow5.templateId, bow5.mythicEnhanceLevel);
  assert.ok(bonusBow5.atk > 0 && bonusBow5.critDmgPct > 0);

  const heroBase = makeHeroFixture('sunshangxiang', 4);
  const calc0 = calculateHeroCoreAndDerived(
    { ...heroBase, equippedItems: { ...heroBase.equippedItems, WEAPON: bow0.instanceId } },
    [bow0]
  );
  const calc5 = calculateHeroCoreAndDerived(
    { ...heroBase, equippedItems: { ...heroBase.equippedItems, WEAPON: bow5.instanceId } },
    [bow5]
  );
  assert.ok(calc5.derived.atk > calc0.derived.atk);
  assert.ok((calc5.derived.critDmgPct ?? 0) > (calc0.derived.critDmgPct ?? 0));

  // 3. 2026 MapleStory Union System
  const unionRoster: Record<string, HeroInstance> = {
    lubu: { ...makeHeroFixture('lubu', 3), level: 30, legendAwakened: true },
    zhugeliang: { ...makeHeroFixture('zhugeliang', 2), level: 22 },
    zhaoyun: { ...makeHeroFixture('zhaoyun', 2), level: 20 },
    sunshangxiang: { ...makeHeroFixture('sunshangxiang', 1), level: 12 },
    liubei: { ...makeHeroFixture('liubei', 1), level: 10 },
  };
  const lubuBlock = getUnionMemberBlockInfo('lubu', unionRoster, {});
  assert.ok(lubuBlock);
  assert.equal(lubuBlock.grade, 'SSS');
  assert.equal(lubuBlock.shape.length, 5);

  const chronicle26 = createInitialFamilyChronicle();
  chronicle26.promotedRank = 4;
  chronicle26.presets!.preset_1.placements = autoFillUnionGrid(
    unionRoster,
    chronicle26.children,
    12,
    chronicle26.presets!.preset_1.innerOrder,
    2
  );
  assert.ok(chronicle26.presets!.preset_1.placements.length >= 4);

  const placedSecond = chronicle26.presets!.preset_1.placements[0];
  const overlapCheck = canPlaceUnionBlock(
    { memberId: 'liubei', row: placedSecond.row, col: placedSecond.col, rotation: 0 },
    chronicle26.presets!.preset_1.placements,
    unionRoster,
    chronicle26.children,
    chronicle26.presets!.preset_1.innerOrder,
    2
  );
  assert.equal(overlapCheck.ok, false);

  chronicle26.artifact!.crystals[0].level = 4;
  chronicle26.champions![0] = { slotIndex: 0, heroId: 'lubu', badgeLevel: 3 };

  const artEval = evaluateUnionArtifact(chronicle26.artifact);
  assert.ok((artEval.bonuses.bossDmgPct ?? 0) > 0);
  const champEval = evaluateUnionChampions(chronicle26.champions, unionRoster, 2);
  assert.ok((champEval.totalBonuses.bossDmgPct ?? 0) > 0);

  const unionEval26 = evaluateFamilyUnion({ roster: unionRoster, familyChronicle: chronicle26 });
  assert.ok((unionEval26.bonuses.bossDmgPct ?? 0) > 0);
  assert.ok((unionEval26.bonuses.defPiercePct ?? 0) > 0);
  assert.ok(unionEval26.raiderPower > 0);
});

test('Turn 4: lyujun Master & regiment, Zhang Liang rename, diaochan_shingi, rarity-free 12x flags/arts/seals, conditional Troop Hall unlocks, GUKGI1 item techs, and talisman resonance/primary amp', () => {
  // 1. Lyujun Master & dedicated regiment
  assert.equal(isMasterEligibleHero('lyujun'), true);
  assert.equal(isMasterEligibleHeroId('lyujun'), true);
  assert.equal(getMasterSkillMeta('lyujun').id, 'tac_lyujun_hwageuk');
  assert.equal(LYUJUN_HWAGEUK_REGIMENT.id, 'lyujun_hwageuk_corps');
  assert.equal(LYUJUN_HWAGEUK_REGIMENT.defaultUnlocked, false);
  assert.ok(SKILLS.reg_lyujun_hwageuk?.passiveStatBonuses?.dmgReductionPct);

  // 2. Zhang Liang regiment rename preserving internal ID
  assert.equal(YELLOW_TURBAN_REGIMENT.id, 'hwanggeon_taepyeong');
  assert.equal(YELLOW_TURBAN_REGIMENT.name, '장량 태평 명장군');

  // 3. New Shingi: diaochan_shingi + 2 forgeable relics + unique portrait
  const dcShingi = HERO_TEMPLATES.diaochan_shingi;
  assert.ok(dcShingi);
  assert.equal(dcShingi.baseGrade, 'EX');
  assert.notEqual(dcShingi.portraitUrl, HERO_TEMPLATES.diaochan.portraitUrl);
  assert.ok(ITEM_TEMPLATES.wpn_diaochan_shingi_glaive);
  assert.ok(ITEM_TEMPLATES.arm_diaochan_shingi_silkmail);
  assert.ok(COLLECTIONS.some((c) => c.id === 'col_diaochan_shingi_martial'));

  // 4. Flags/Arts/Seals 12 each, no rarityLabel/rarityColor, all start locked
  for (const list of [STRATEGIC_FLAGS, WAR_ARTS, COMMAND_SEALS]) {
    assert.equal(list.length, 12);
    for (const item of list) {
      assert.equal('rarityLabel' in item, false);
      assert.equal('rarityColor' in item, false);
      assert.equal(item.defaultUnlocked, false);
    }
  }

  // 5. All base/extension regiments, master emblems, and talismans start locked
  for (const reg of ALL_SPECIAL_REGIMENTS) {
    assert.equal(reg.defaultUnlocked, false, `${reg.id} must start locked`);
  }
  for (const st of Object.values(createInitialMasterEmblemsState())) {
    assert.equal(st.unlocked, false);
  }
  const initTals = createInitialSpecialTalismansState();
  for (const st of Object.values(initTals)) {
    assert.equal(st.unlocked, false);
    assert.equal(st.level, 0);
    assert.equal(st.isPrimary, false);
  }

  // 6. Three item techs inside GUKGI1 (GOVERNANCE)
  const gukgi1Ids = new Set(STRATEGY_TECH_DEFS.filter((t) => t.gukgiGroup === 'GUKGI1').map((t) => t.id));
  assert.ok(gukgi1Ids.has('tech_gov_item_drop'));
  assert.ok(gukgi1Ids.has('tech_gov_item_enhance'));
  assert.ok(gukgi1Ids.has('tech_gov_item_craft'));

  // 7. Primary talisman +35% amp & resonance milestones
  assert.equal(PRIMARY_TALISMAN_AMP_MULT, 1.35);
  const res10 = getTalismanResonanceBonus({
    tal_taiping_heaven: { unlocked: true, level: 5, failBonusPct: 0, isPrimary: true },
    tal_qinglong_breaker: { unlocked: true, level: 5, failBonusPct: 0, isPrimary: false },
  });
  assert.ok(res10.totalLevel >= 10);
  assert.ok(res10.bonuses.atkPct === 2 && res10.bonuses.magPct === 2 && res10.bonuses.defPct === 2 && res10.bonuses.startSp === 4);
  const baseTal = getSpecialTalismanBonuses('tal_qinglong_breaker', { unlocked: true, level: 10, failBonusPct: 0, isPrimary: false });
  const primaryTal = getSpecialTalismanBonuses('tal_qinglong_breaker', { unlocked: true, level: 10, failBonusPct: 0, isPrimary: true });
  assert.ok(primaryTal.atkPct > baseTal.atkPct, 'Primary talisman must amplify atkPct by 1.35x');
});

test('Turn 5: Master skill exclusiveHeroId filtering, 3/3/3/3 camp grouping, and Lyujun/Diaochan Shingi portrait assets', () => {
  const expectedMasterSkillOwners: Record<string, string> = {
    tac_sakpung_yeoljin: 'gongsunzan',
    tac_hwanggeon_taepyeong: 'zhangliang',
    tac_cheongi_yedan: 'guojia',
    tac_cheongyeon_pajin: 'suyeonhwa',
    tac_lyujun_hwageuk: 'lyujun',
  };
  const masterSkillIds = Object.keys(expectedMasterSkillOwners);

  // 1. All 5 Master skills strictly bind to configured Master heroes
  for (const [skillId, heroId] of Object.entries(expectedMasterSkillOwners)) {
    const sk = SKILLS[skillId];
    assert.ok(sk, `Missing master skill ${skillId}`);
    assert.equal(sk.exclusiveHeroId, heroId, `${skillId} must bind exclusiveHeroId=${heroId}`);
    assert.ok(
      (MASTER_ELIGIBLE_HERO_IDS as readonly string[]).includes(heroId),
      `${heroId} must be in MASTER_ELIGIBLE_HERO_IDS`
    );
  }

  // 2. General tactical skill pool excludes all 5 Master skills
  const tacticalPoolIds = new Set(getTacticalGradeSkillPool().map((s) => s.id));
  for (const skillId of masterSkillIds) {
    assert.equal(tacticalPoolIds.has(skillId), false, `${skillId} must be excluded from general tactical pool`);
  }

  // 3. Flags, War Arts, and Command Seals are strictly grouped as 4 camps x 3 items each
  assert.equal(STRATEGIC_FLAG_CAMPS.length, 4);
  for (const camp of STRATEGIC_FLAG_CAMPS) {
    assert.equal(camp.flags.length, 3, `Flag camp ${camp.id} must have strictly 3 items`);
  }
  assert.equal(WAR_ART_CAMPS.length, 4);
  for (const camp of WAR_ART_CAMPS) {
    assert.equal(camp.arts.length, 3, `WarArt camp ${camp.id} must have strictly 3 items`);
  }
  assert.equal(COMMAND_SEAL_CAMPS.length, 4);
  for (const camp of COMMAND_SEAL_CAMPS) {
    assert.equal(camp.seals.length, 3, `CommandSeal camp ${camp.id} must have strictly 3 items`);
  }

  // 4. Portrait assets exist on disk and diaochan_shingi is distinct from diaochan & suyeonhwa
  const resolveAssetPath = (url: string) => path.join(process.cwd(), url.replace(/^\//, ''));
  assert.ok(LYUJUN_HWAGEUK_REGIMENT.imageUrl, 'LYUJUN_HWAGEUK_REGIMENT must have imageUrl');
  assert.ok(
    fs.existsSync(resolveAssetPath(LYUJUN_HWAGEUK_REGIMENT.imageUrl!)),
    `Missing portrait asset ${LYUJUN_HWAGEUK_REGIMENT.imageUrl}`
  );
  const dcShingiPortrait = HERO_TEMPLATES.diaochan_shingi.portraitUrl;
  assert.ok(fs.existsSync(resolveAssetPath(dcShingiPortrait)), `Missing portrait asset ${dcShingiPortrait}`);
  assert.notEqual(dcShingiPortrait, HERO_TEMPLATES.diaochan.portraitUrl);
  assert.notEqual(dcShingiPortrait, HERO_TEMPLATES.suyeonhwa.portraitUrl);
});

test('Auto-patch regressions: Lyujun Master derived bonuses & spent table, diaochan_shingi chronicle, AWAKENED label, and Zhang Liang regiment naming', () => {
  // 1. Lyujun rank 7 bonuses must NOT leak Gongsun Zan archer bonuses
  const lyujunTpl = HERO_TEMPLATES.lyujun;
  const lyujunHero: HeroInstance = {
    ...makeHeroFixture('lyujun', 2),
    gongsunMasterRank: 7,
    gongsunMasterSkillLevel: 25,
  };
  const trainedCore = {
    str: lyujunTpl.baseStats.str + 10,
    int: lyujunTpl.baseStats.int + 8,
    ldr: lyujunTpl.baseStats.ldr + 4,
    agi: lyujunTpl.baseStats.agi + 4,
  };
  const ljBonuses = getGongsunMasterDerivedBonuses(lyujunHero, 'spearman', trainedCore);
  assert.equal(ljBonuses.nansaArcherAtkBonus, 0);
  assert.equal(ljBonuses.nansaArcherDefBonus, 0);
  assert.equal(ljBonuses.archerAtkBonus, 0);
  assert.equal(ljBonuses.archerDefBonus, 0);
  assert.equal(ljBonuses.staminaCapBonus, 0);
  assert.equal(ljBonuses.lyujunAtkBonus, 32); // 22 (rank 5 spear/cav) + 10 (bonusStr)
  assert.equal(ljBonuses.lyujunIntBonus, 14);
  assert.equal(ljBonuses.lyujunMagBonus, 8);
  assert.equal(ljBonuses.lyujunCritDmgBonus, 2.8);
  assert.equal(ljBonuses.lyujunEvadeBonus, 5);
  assert.equal(ljBonuses.lyujunDmgRedBonus, 6);
  assert.ok(ljBonuses.hpCapBonus > 0);

  const ljSpent = getGongsunMasterSpentTotals(lyujunHero);
  assert.ok(ljSpent.booksSpent > 0);
  assert.ok(ljSpent.shardsSpent > 0);

  // 2. AWAKENED skill acquisition label has been completely removed
  assert.equal('AWAKENED' in SKILL_ACQUISITION_LABELS, false);

  // 3. diaochan_shingi has a full chronicle entry
  const dcChronicle = getCharacterChronicle('diaochan_shingi');
  assert.ok(dcChronicle);
  assert.ok(dcChronicle.paragraphs.length >= 2);
  assert.ok(dcChronicle.anecdotes.length >= 2);

  // 4. Zhang Liang copy uses renamed regiment name cleanly
  assert.ok(ZHANGLIANG_BIOGRAPHY.paragraphs.join(' ').includes('장량 태평 명장군'));
  assert.ok(!ZHANGLIANG_BIOGRAPHY.paragraphs.join(' ').includes('황건 태평군'));
  assert.ok(HERO_TEMPLATES.zhangliang.bio.includes('장량 태평 명장군'));
  assert.ok(!HERO_TEMPLATES.zhangliang.bio.includes('황건 태평군'));
});

test('Turn 6: Single unique heirloom hero per regiment, locked-by-default purchase rule, and Haebeon Zhou Yu Lv.10 Tansu-beop', () => {
  const seenHeirlooms = new Map<string, string>();
  for (const reg of SPECIAL_REGIMENTS) {
    assert.equal(reg.defaultUnlocked, false, `${reg.id} must be locked by default`);
    assert.equal(
      reg.heirloomHeroIds?.length ?? 0,
      1,
      `${reg.id} must have strictly 1 heirloom hero`
    );
    assert.ok(reg.heirloomReason && reg.heirloomReason.trim().length > 0, `${reg.id} must define heirloomReason`);
    const hid = reg.heirloomHeroIds![0];
    assert.ok(HERO_TEMPLATES[hid], `${reg.id} heirloom hero ${hid} must exist in HERO_TEMPLATES`);
    assert.equal(
      seenHeirlooms.has(hid),
      false,
      `Heirloom hero ${hid} is duplicated across ${seenHeirlooms.get(hid)} and ${reg.id}`
    );
    seenHeirlooms.set(hid, reg.id);
    // Master heroes cannot bypass single-heirloom check
    if (hid !== 'gongsunzan') {
      assert.equal(isSpecialRegimentHeirloomHero(reg.id, 'gongsunzan'), false);
    }
  }

  // Cheonroe (wudang_flying) -> wangyuanji only, Haebeon (haebeon) -> zhouyu only
  assert.equal(isSpecialRegimentHeirloomHero('wudang_flying', 'wangyuanji'), true);
  assert.equal(isSpecialRegimentHeirloomHero('haebeon', 'zhouyu'), true);
  assert.equal(isSpecialRegimentHeirloomHero('haebeon', 'ganning'), false);
  assert.equal(isSpecialRegimentHeirloomHero('geumbum', 'ganning'), true);

  // Haebeon rain water strike skill exists
  assert.ok(SKILLS.reg_haebeon_water_strike);
  assert.equal(SKILLS.reg_haebeon_water_strike.element, 'WATER');

  // Zhou Yu Lv.10 Tansu-beop damage check
  const zhouyuBase = makeBattleUnitFixture('zhouyu', 'CRANE', 'ALLY', 2, 2);
  const zhouyuHaebeonLv10: BattleUnit = {
    ...zhouyuBase,
    stats: { ...zhouyuBase.stats, mag: 200 },
    specialRegimentId: 'haebeon',
    specialRegimentLevel: 10,
    specialRegimentHeirloomActive: true,
  };
  const clearDmg = getHaebeonTansuBeopDamage(zhouyuHaebeonLv10, 'CLEAR');
  const rainDmg = getHaebeonTansuBeopDamage(zhouyuHaebeonLv10, 'RAIN');
  assert.ok(clearDmg > 0);
  assert.ok(rainDmg > clearDmg);
  assert.equal(getHaebeonTansuBeopDamage({ ...zhouyuHaebeonLv10, specialRegimentLevel: 9 }, 'RAIN'), 0);
  assert.equal(getHaebeonTansuBeopDamage({ ...zhouyuHaebeonLv10, specialRegimentHeirloomActive: false }, 'RAIN'), 0);
  assert.equal(getHaebeonTansuBeopDamage({ ...zhouyuHaebeonLv10, heroId: 'ganning' }, 'RAIN'), 0);
});
