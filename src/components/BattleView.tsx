import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildInventoryMap } from '../utils/itemIntegrity';
import {
  Flame,
  Droplets,
  Trees,
  Castle,
  Swords,
  Shield,
  Sparkles,
  SkipForward,
  LogOut,
  Zap,
  Bot,
  Undo2,
  Gauge,
  SunMedium,
  Mountain,
  Info,
  X,
  BookOpen,
  Star,
  ScrollText,
  Eye,
  Compass,
  Crosshair,
  AlertTriangle,
  Users,
  ShieldCheck,
  TrendingUp,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  MapPin,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import {
  BACKDROP_WAR_MAP,
  ELEMENT_INFO,
  VFX_SKILL_AZURE_TEMPEST,
  VFX_SKILL_DRAGON_FLAME,
  VFX_SKILL_JADE_BLOOM,
  ENEMY_TEMPLATES,
  FORMATIONS,
  GONGSUNZAN_BASE_MASTER_TRAIT,
  GONGSUNZAN_MASTER_RANKS,
  GONGSUNZAN_MASTER_SKILL_META,
  GUOJIA_MASTER_SKILL_META,
  SUYEONHWA_MASTER_SKILL_META,
  HERO_TEMPLATES,
  HORSE_COMBAT_SKILLS,
  ITEM_TEMPLATES,
  MASTER_TREASURE_MATERIALS,
  MILITARY_BOOK_DROPS,
  SKILLS,
  TERRAIN_INFO,
  TRAITS,
  TROOP_CLASSES,
  TROOP_FAMILY_NAMES,
  WEATHER_INFO,
  getDecisiveSkillDialogue,
  getGongsunSkillLevelDef,
  getMasterBaseTrait,
  getMasterRanksForHero,
  getMasterSkillLevelDef,
  getMasterSkillMeta,
  isMasterEligibleHero,
  makePairKey,
  pickBattleStartWeather,
  rollNextTurnWeather,
} from '../data/gameData';
import { getHeroMasterEmblemsSummary } from '../data/masterEmblems';
import { getArmySpecialTalismanTotals } from '../data/specialTalismans';
import { getArmySacredRelicTotals } from '../data/sacredRelics';
import {
  computeDestinySoulBattleBonuses,
  evaluateAllDestinySoulPairs,
  getDestinySoulPairByHeroId,
  getDestinySoulPairById,
} from '../data/destinySoulData';
import { SPECIAL_REGIMENT_MAP } from '../data/specialRegiments';
import { getEnemyDifficultyMilitiaInfo } from '../data/strategyExpansionData';
import {
  getArmyRpgTraitTotals,
  getHeroActiveTrainingSkillIdsForScope,
  TRAINING_BATTLEFIELD_BUFFS,
  TRAINING_SUPPLIES,
} from '../data/trainingOverhaulData';
import {
  BOSS_SKILL_MECHANICS,
  isBossSupremeSkillActive,
  resolveEnemyBossMechanicId,
  resolveEnemySpecialArchetype,
  SPECIAL_ENEMY_ARCHETYPES,
} from '../data/bossMechanicsData';
import {
  DEFAULT_BATTLE_ZOOM,
  INITIAL_TACTICAL_ZOOM,
  INITIAL_COMPACT_ZOOM,
  BATTLE_ZOOM_STEP,
  clampBattleZoom,
  computeBattleBoardLayout,
  transformPointerDeltaToBoardLocal,
} from '../utils/battleBoardCamera';
import { resolveOptimizedAssetUrl } from '../utils/assetUrl';
import {
  AutoBattleDoctrine,
  BattleResultSummary,
  BattleUnit,
  BondState,
  BuildingId,
  CitadelEdictId,
  CitadelReadinessStanceId,
  CitadelStratagemOpId,
  CommandSealState,
  CommanderTacticId,
  DiplomacyActiveBonuses,
  DuelStance,
  ExpeditionRationMode,
  Faction,
  FamilyUnionBonuses,
  FormationGradeTier,
  FormationId,
  FormationSlot,
  FormationWeaponId,
  HeroInstance,
  HeroStatShopKey,
  HorseInstance,
  InventoryItem,
  MasterEmblemState,
  MasterTreasureInstance,
  MasterTreasureMaterialId,
  MasterTreasureSlotId,
  MissionDef,
  Rarity,
  RpgTraitId,
  SkillDef,
  SpecialRegimentState,
  SpecialTalismanState,
  SacredRelicId,
  SacredRelicState,
  StatusEffectType,
  StrategicFlagState,
  TerrainType,
  ThreeExcellenciesState,
  TrainingGlobalUnlocks,
  TrainingSupplyId,
  TroopFamily,
  WarArtState,
  WeatherType,
  NationalMilitaryState,
  NationalPolicyId,
  PaladinSanctuaryState,
  PetSystemState,
  UnifiedBonusSummary,
  LegendarySecretArtId,
  LegendarySecretArtState,
} from '../types/game';
import {
  LEGENDARY_SECRET_ART_MAP,
  getLegendArtLevelSpec,
  normalizeLegendarySecretArtsState,
} from '../data/legendarySecretArts';
import { BattleSecretArtsDock } from './BattleSecretArtsDock';
import {
  BattleVictoryFireworks,
  VictoryFireworkBurstRequest,
  computeVictoryRankMeta,
} from './BattleVictoryFireworks';
import { computeActivePetBonuses } from '../data/petData';
import {
  getTranscendentAwakeningBonuses,
  mergeUnitDebuffMitigation,
} from '../utils/debuffSuppressionAffixes';
import { getNationalMilitaryCombatModifiers } from '../systems/military/militarySystem';
import {
  computeBattleLordFinanceLoot,
  getHeroTroopCounts,
} from '../systems/domestic/lordFinanceSystem';
import {
  buildBattleRecoveryReport,
  computeBattleHealAmount,
} from '../systems/domestic/battleRecoverySystem';
import {
  BattleTacticalContext,
  COMMANDER_TACTICS,
  CitadelGovernanceOptions,
  FULL_CLEANSE_SKILL_IDS,
  MAX_DEPLOY_UNITS,
  MAX_REGIMENT_LEVEL,
  MILITARY_BOOK_GRADE_BY_DIFFICULTY,
  NEGATIVE_STATUS_TYPES,
  POSITIVE_STATUS_TYPES,
  SINGLE_CLEANSE_SKILL_IDS,
  UnitTerrainModifiers,
  UnitThreatEnvelope,
  applyEnemyArchetypeToStats,
  applySkillHealExtraEffects,
  applySkillOffensePostCastExtraEffects,
  applySkillOffenseTargetExtraEffects,
  applySkillSupportAllyExtraEffects,
  applySkillSupportPostCastExtraEffects,
  calculateEnemyDerived,
  calculateHeroCoreAndDerived,
  canCastConditionalMasterSkill,
  canTriggerHeroDuel,
  computeCitadelStratagemOpBonus,
  computeSupportSkillSpBonuses,
  computeYellowTurbanWoundedReturnPulse,
  evaluateAndApplyUnitStatus,
  evaluateCollections,
  evaluateDuelExchange,
  evaluateEquipmentSetResonance,
  evaluateGuojiaMasterTacticCondition,
  evaluateGuojiaRegimentRejuvenation,
  evaluateLegionResonance,
  evaluateMasterTreasureLoadout,
  executeUnifiedBossMechanicTurn,
  getAdjacentBondedAllies,
  getAllEnemyThreatTiles,
  getAoeDamageBalanceMultiplier,
  getBaekmaCounterBlockChance,
  getBaekmaReflectDmgReduction,
  getBattleTacticalContext,
  getBingzhouCritMultiplier,
  getBingzhouCritSplashProfile,
  getBossMechanicTelegraphs,
  getCastleGlobalBuffs,
  getCitadelReadinessStanceDef,
  getCoveringSpearman,
  getEffectiveAttackRange,
  getElementMultiplier,
  getFormationMatchup,
  getFormationRowBonus,
  getCheonsimHealConvertRatio,
  GONGSUNZAN_MAX_RANK,
  getGongsunMasterRank,
  getGongsunMasterSkillLevel,
  getGongsunSkillCap,
  getHeroActiveTroopClass,
  getHeroAffectionCap,
  getHeroAssignedCommandSeal,
  getHeroAssignedHorse,
  getHeroAssignedSpecialRegiment,
  getHeroAssignedStrategicFlag,
  getHeroAssignedWarArt,
  getHeroHorseBonuses,
  getHeroHorseGrantedSkillIds,
  getHeroSpecialRegimentSkillIds,
  getHeroStrategicFlagSkillIds,
  getHyeonmuRearGuardForUnit,
  getPaladinSanctuaryBonuses,
  getInitialCommanderPoints,
  getMilitaryBookDropCount,
  getNansaArrowCount,
  getPromotionLabel,
  getReachableTiles,
  getRequiredExpForNextLevel,
  getSkillDisplayName,
  getSkillEffectiveSpCost,
  getSkillGrade,
  getSkillGradeBadgeLabel,
  getSkillGradeColor,
  getSkillLevelBadgeText,
  getSkillLevelSystem,
  getSkillPowerMultiplier,
  getSkillStageDamagePct,
  getSpecialRegimentBonusesForLevel,
  getSpecialRegimentDef,
  getSquadSynergySummary,
  getStrategicFlagBonusesForLevel,
  getStrategicFlagDef,
  getStrategyDebuffMitigation,
  getTroopMultiplier,
  getUnitAllTreasureSkillIds,
  getUnitBannerLabel,
  getUnitLiveCritProfile,
  getUnitPassiveSkillCombatEffects,
  getUnitTerrainModifiers,
  getUnitThreatEnvelope,
  getHaebeonTansuBeopDamage,
  getWangYuanjiCheonroeAoeDamage,
  getWeaponHealBonusMult,
  getWeatherHealMultiplier,
  getYeonjuArrowCount,
  isCheonsimRegimentUnit,
  isGuixinRegimentUnit,
  isHardCcStatus,
  isHpAtOrBelowPct,
  isLubuBingzhouFullConditionActive,
  isRearSupportAllyUnit,
  isSimgongCampUnit,
  manhattanDist,
  getHeroActiveBaseSkills,
  normalizeHeroBaseSkills,
  previewAttackDamage,
  resolveBattleSpawnPositions,
  resolveHeroEffectiveFormation,
  resolveHeroPortraitUrl,
  resolveSimgongConsecutiveStrikes,
  rollMasterTreasureBattleDrops,
  shouldShowUnitBanner,
  syncPostHardCcImmunityOnStatusClear,
  tickUnitCcStateOnTurnEnd,
  unitHasArmor,
  unitHasSkill,
  unitHasTreasure,
  unitHasWeapon,
  getFormationTerrainLabel,
} from '../utils/combatMath';
import { playSfx } from '../utils/sound';
import { evaluateBattlePerformance, getContextBattleTip } from '../utils/rpgPolish2026';
import {
  computeCampaignModifiers,
  evaluateBattleObjectives,
  formatCampaignModifierBadge,
  loadCampaignTactics,
} from '../utils/tacticalExpansion2026';
import {
  ACQUISITION_PATH_LABELS,
  LOOT_GRADE_LABELS,
  getCatalogItem,
} from '../systems/items/itemCatalog';
import { rollBattleLootDrops } from '../systems/items/itemDropSystem';
import { useDetailInspect } from '../context/DetailInspectContext';
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { BattleFormationSprite, FormationShapeIcon } from './BattleFormationSprite';
import {
  BoardTrajectory,
  BoardTrajectoryKind,
  BoardTrajectoryOverlay,
  CellVfx,
  CellVfxKind,
  CellVfxRenderer,
  CritParticleBurst,
  CritSkillParticleOverlay,
  getTroopAttackVfxProfile,
} from './BattleVfxLayer';
import { SmartImg } from './SmartImg';
import {
  BattleTerrainBackdrop,
  OpenWorldBiome,
  pickRandomOpenWorldBiome,
  syncTilesToOpenWorldBiome,
} from './BattleTerrainBackdrop';
import { BattlePuyangMinimap } from './BattlePuyangMinimap';
import { BattlePuyangCanvas } from './BattlePuyangCanvas';
import { BattleMountedUnitToken } from './BattleMountedUnitToken';
import { PuyangUnitLabelOverlay } from './PuyangUnitLabelOverlay';
import { clearPuyangRendererCache } from './PuyangCanvasRenderer';
import { clearSquadSpriteCache } from './BattleSquadSprite';
import {
  getEnemyCorpsDamageReductionPct,
  isSpecialFormation,
  pickEnemyFormationForDifficulty,
  resolveEnemyCorps,
} from '../data/enemySystemData';
import { getHeroPrestigeBadge, getSpecialRegimentBannerTheme } from '../utils/battleUnitVisuals';
import { HighResGeneralPortrait } from './HighResGeneralPortrait';
import {
  PUYANG_COLS,
  PUYANG_INITIAL_CAMERA_CENTER,
  PUYANG_ROWS,
  PUYANG_TILE_SIZE,
  PUYANG_WORLD_H,
  PUYANG_WORLD_W,
  PuyangMapMeta,
  WorldRect,
  buildPuyangMapMeta,
  mapWorldRectToFreeTiles,
  resolvePuyangSpawnPositions,
  selectWave2SpawnRect,
} from './puyangMapData';
import {
  BattleAuraLegendModal,
} from './BattleAuraOverlays';
import {
  AURA_SYSTEM_STORAGE_KEY,
  BattleAuraDef,
  FactionNameplateTheme,
  TacticalChevronTone,
  computeHeroGradeBonusStats,
  computeUnitRankOrb,
  countBattlefieldAuras,
  isTileVisibleInViewport,
  isTurtleShipUnit,
  isUnitNavalVisual,
  readBattleBooleanSetting,
  resolveClanBannerChar,
  resolveFactionNameplateTheme,
  resolveHeroGradePatchMeta,
  resolveUnitBattleAura,
  resolveUnitTacticalChevron,
  shouldShowVortexRing,
  writeBattleBooleanSetting,
} from '../utils/battleAuraSystem';

interface BattleViewProps {
  mission: MissionDef;
  formationId: FormationId;
  formationLevel?: number;
  formationLevels?: Record<FormationId, number>;
  formationSlots: FormationSlot[];
  deployedIds: string[];
  roster: Record<string, HeroInstance>;
  inventory: InventoryItem[];
  buildings: Record<BuildingId, number>;
  activeCitadelEdicts?: CitadelEdictId[];
  bonds: Record<string, BondState>;
  specialRegiments?: Record<string, SpecialRegimentState>;
  strategicFlags?: Record<string, StrategicFlagState>;
  warArts?: Record<string, WarArtState>;
  commandSeals?: Record<string, CommandSealState>;
  masterEmblems?: Record<string, MasterEmblemState>;
  specialTalismans?: Record<string, SpecialTalismanState>;
  sacredRelics?: Partial<Record<SacredRelicId, SacredRelicState>>;
  masterTreasures?: MasterTreasureInstance[];
  equippedMasterTreasures?: Partial<Record<MasterTreasureSlotId, string>>;
  horses?: HorseInstance[];
  citadelGovernance?: CitadelGovernanceOptions;
  citadelReadinessStance?: CitadelReadinessStanceId;
  activeCitadelStratagemOp?: CitadelStratagemOpId | null;
  rpgTraitLevels?: Partial<Record<RpgTraitId, number>>;
  heroStatShopLevels?: Partial<Record<HeroStatShopKey, number>>;
  familyUnionBonuses?: FamilyUnionBonuses;
  unifiedCollectionBonuses?: UnifiedBonusSummary;
  activeTrainingSupplyId?: TrainingSupplyId | null;
  formationWeaponLevels?: Partial<Record<FormationWeaponId, number>>;
  formationWeaponGeuksal?: Partial<Record<FormationWeaponId, boolean>>;
  formationGrades?: Partial<Record<FormationId, FormationGradeTier>>;
  diplomacyBonuses?: DiplomacyActiveBonuses;
  expeditionRationMode?: ExpeditionRationMode;
  food?: number;
  threeExcellencies?: ThreeExcellenciesState;
  formationDoctrineStates?: Partial<Record<FormationId, import('../types/game').FormationDoctrineProgress>>;
  trainingGlobalUnlocks?: TrainingGlobalUnlocks;
  unlockedFormations?: FormationId[];
  nationalPolicyId?: NationalPolicyId;
  nationalMilitary?: NationalMilitaryState;
  paladinSanctuary?: PaladinSanctuaryState;
  destinySoul?: import('../types/game').DestinySoulState;
  legendarySecretArts?: Partial<Record<LegendarySecretArtId, LegendarySecretArtState>>;
  onRecordSecretArtActivation?: (id: LegendarySecretArtId) => void;
  pets?: PetSystemState;
  jinhaeChangryongUpgraded?: boolean;
  compact?: boolean;
  compactLandscape?: boolean;
  forcedLandscape?: boolean;
  isStageRotated?: boolean;
  onToggleForcedLandscape?: () => void;
  onFinishBattle: (result: BattleResultSummary, advanceDayNow?: boolean) => void;
  onRetreat: () => void;
}

type ActionMode =
  | { kind: 'MOVE_OR_ATTACK' }
  | { kind: 'SKILL'; skill: SkillDef }
  | { kind: 'COMMANDER_TACTIC'; tacticId: CommanderTacticId };

type InfoModalTab = 'ABILITY' | 'TREASURE' | 'MASTER';

interface FloatingPopup {
  id: string;
  x: number;
  y: number;
  text: string;
  tone: 'DAMAGE' | 'CRIT' | 'HEAL' | 'INFO';
}

interface UndoMoveSnapshot {
  uid: string;
  x: number;
  y: number;
  movedDistThisTurn: number;
}

type ActingAnimKind = 'LUNGE_R' | 'LUNGE_L' | 'LUNGE_U' | 'LUNGE_D' | 'CAST';
type HitAnimKind = 'HIT' | 'CRIT';
type BoardShakeKind =
  | 'NONE'
  | 'LIGHT'
  | 'HEAVY'
  | 'ULTIMATE'
  | 'QUAKE'
  | 'SLASH_JOLT'
  | 'SKILL_BURST'
  | 'SUPER_QUAKE'
  | 'CRIT_CATACLYSM';
type SkillVfxIntensity = 'HIGH' | 'NORMAL' | 'LOW';
type ScreenFlashKind =
  | 'CRIT'
  | 'KILL'
  | 'ULT'
  | 'ENEMY'
  | 'FIRE'
  | 'WATER'
  | 'WOOD'
  | 'METAL'
  | 'EARTH';
type SkillCutInLayoutStyle = 'MARTIAL' | 'STRATAGEM' | 'ENEMY';

interface PhaseCurtainState {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
}

interface ImpactBannerState {
  id: string;
  title: string;
  subtitle: string;
  color: string;
}

interface SkillDialogueCutInState {
  id: string;
  heroName: string;
  heroTitle?: string;
  portraitUrl: string;
  element: BattleUnit['element'];
  team: 'ALLY' | 'ENEMY';
  skillName: string;
  skillGradeLabel?: string;
  isAwakened?: boolean;
  layoutStyle: SkillCutInLayoutStyle;
  troopFamily?: TroopFamily;
  quote: string;
  durationMs: number;
}

interface TroopBannerCutInState {
  id: string;
  title: string;
  subtitle?: string;
}

interface HorseChargeCutInState {
  id: string;
  title: string;
}

interface ActiveActorRibbonState {
  id: string;
  text: string;
  team: 'ALLY' | 'ENEMY';
}

function getDirectionalLunge(fromX: number, fromY: number, toX: number, toY: number): ActingAnimKind {
  const dx = toX - fromX;
  const dy = toY - fromY;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? 'LUNGE_R' : 'LUNGE_L';
  }
  return dy >= 0 ? 'LUNGE_D' : 'LUNGE_U';
}

function getSkillVfxKind(skill: SkillDef): CellVfxKind {
  if (skill.type === 'HEAL') return 'HEAL';
  switch (skill.element) {
    case 'FIRE':
      return 'FIRE';
    case 'WATER':
      return 'WATER';
    case 'WOOD':
      return 'WOOD';
    case 'METAL':
      return 'METAL';
    case 'EARTH':
      return 'EARTH';
    default:
      return 'BURST';
  }
}

const TERRAIN_ICONS: Record<TerrainType, React.ReactNode> = {
  PLAIN: null,
  FOREST: <Trees className="w-3 h-3 text-[#6FE3A8]" />,
  MOUNTAIN: <Mountain className="w-3 h-3 text-[#DFBA8C]" />,
  RIVER: <Droplets className="w-3 h-3 text-[#63B3ED]" />,
  WATERSIDE: <Droplets className="w-3 h-3 text-[#5EEAD4]" />,
  SWAMP: <Trees className="w-3 h-3 text-[#9BB05C]" />,
  FORTRESS: <Castle className="w-3 h-3 text-[#F2C15A]" />,
  SCORCHED: <Flame className="w-3 h-3 text-[#FF7664]" />,
};

const TERRAIN_SHORT_BADGE: Record<TerrainType, string> = {
  PLAIN: '기병+10%',
  FOREST: '방+12·회+15',
  MOUNTAIN: '방+18·고지',
  RIVER: '수+15%·이동2',
  WATERSIDE: '방+4·수+12%',
  SWAMP: '이동3·늪-3%',
  FORTRESS: '방+25·회복6%',
  SCORCHED: '화계-6%',
};

/**
 * Expands every battlefield vertically by +2 rows (1 row prepended above, 1 appended below)
 * while preserving river/forest/mountain continuity and keeping fortress tiles unique.
 */
function expandMissionTilesByTwoRows(rawTiles: TerrainType[][]): TerrainType[][] {
  if (!rawTiles || rawTiles.length === 0) return rawTiles;
  const sanitizeEdge = (row: TerrainType[]): TerrainType[] =>
    row.map((t) => (t === 'FORTRESS' || t === 'SCORCHED' ? 'PLAIN' : t));
  const topRow = sanitizeEdge(rawTiles[0]);
  const bottomRow = sanitizeEdge(rawTiles[rawTiles.length - 1]);
  return [topRow, ...rawTiles.map((row) => [...row]), bottomRow];
}

const TERRAIN_MAP_LABEL: Record<TerrainType, string> = {
  PLAIN: '초원',
  FOREST: '숲',
  MOUNTAIN: '산',
  RIVER: '강',
  WATERSIDE: '물가',
  SWAMP: '늪',
  FORTRESS: '성채',
  SCORCHED: '화계',
};

const TERRAIN_BADGE_ICON: Record<TerrainType, React.ReactNode> = {
  PLAIN: <span className="w-2 h-2 rounded-full bg-[#92B066] inline-block shrink-0" />,
  FOREST: <Trees className="w-2.5 h-2.5 text-[#5D9454] shrink-0" />,
  MOUNTAIN: <Mountain className="w-2.5 h-2.5 text-[#9C8462] shrink-0" />,
  RIVER: <Droplets className="w-2.5 h-2.5 text-[#4A89A8] shrink-0" />,
  WATERSIDE: <Droplets className="w-2.5 h-2.5 text-[#5EEAD4] shrink-0" />,
  SWAMP: <Trees className="w-2.5 h-2.5 text-[#8AA058] shrink-0" />,
  FORTRESS: <Castle className="w-2.5 h-2.5 text-[#9E7830] shrink-0" />,
  SCORCHED: <Flame className="w-2.5 h-2.5 text-[#B84A3A] shrink-0" />,
};

const TerrainTileArt: React.FC<{
  terrain: TerrainType;
  bridgeOrientation?: 'H' | 'V' | null;
  roadHint?: boolean;
  tileX?: number;
  tileY?: number;
}> = React.memo(({ terrain }) => {
  // Seamless 2D open-world landscape renders cleanly underneath via BattleTerrainBackdrop.
  // No formal boxes or bridge overlays — only active fire-scorched cracks when ignited.
  if (terrain === 'SCORCHED') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 80 60" preserveAspectRatio="none" className="w-full h-full">
          <path d="M16 20 Q30 31 24 44 M28 30 Q48 22 64 36 M48 24 L44 12" stroke="rgba(249, 115, 22, 0.56)" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <circle cx="28" cy="30" r="2.1" fill="rgba(251, 191, 36, 0.7)" />
          <circle cx="52" cy="25" r="1.6" fill="rgba(248, 113, 113, 0.72)" />
        </svg>
      </div>
    );
  }
  return null;
});

const STATUS_SHORT: Record<string, string> = {
  BURN: '화상',
  CONFUSION: '혼란',
  ROUT: '궤주',
  STUN: '기절',
  SLOW: '둔화',
  MORALE_DOWN: '사기↓',
  ATK_UP: '공↑',
  DEF_UP: '방↑',
  SHIELD: '보호막',
};

const STATUS_TILE_COMPACT: Record<string, string> = {
  BURN: '화상',
  CONFUSION: '혼란',
  ROUT: '궤주',
  STUN: '기절',
  SLOW: '둔화',
  MORALE_DOWN: '사↓',
  ATK_UP: '공↑',
  DEF_UP: '방↑',
  SHIELD: '보호',
};

function formatTileStatusLabel(statuses: BattleUnit['statuses'], isCompactTile: boolean): string {
  if (statuses.length === 0) return '';
  const firstType = statuses[0].type;
  const base = isCompactTile
    ? STATUS_TILE_COMPACT[firstType] ?? STATUS_SHORT[firstType] ?? firstType
    : STATUS_SHORT[firstType] ?? firstType;
  return statuses.length > 1 ? `${base}+${statuses.length - 1}` : base;
}

const FACTION_BADGE: Record<Faction | 'ENEMY', { label: string; bg: string; border: string; text: string }> = {
  SHU: { label: '촉', bg: '#1F4F37', border: '#55B985', text: '#DFFFEA' },
  WEI: { label: '위', bg: '#1D3E69', border: '#5D9CEC', text: '#E4F1FF' },
  WU: { label: '오', bg: '#6E2222', border: '#E06B6B', text: '#FFE8E8' },
  WARLORD: { label: '군', bg: '#5C451C', border: '#E4B85B', text: '#FFF4D6' },
  ENEMY: { label: '적', bg: '#5C1B1B', border: '#E05A47', text: '#FFE4E0' },
};

const BattleAmbientOverlay: React.FC<{ weather: WeatherType }> = React.memo(({ weather }) => {
  if (weather === 'CLEAR' || weather === 'WIND') return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-[15] overflow-hidden rounded-lg">
      {weather === 'RAIN' && <div className="absolute inset-0 bg-[#0D1E33]/18" />}
      {weather === 'SNOW' && <div className="absolute inset-0 bg-[#E0F2FE]/10" />}
      {weather === 'FOG' && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 30% 45%, rgba(203,213,225,0.14), transparent 55%), radial-gradient(circle at 75% 60%, rgba(148,163,184,0.16), transparent 60%)',
          }}
        />
      )}
    </div>
  );
});

interface UnitContributionStats {
  uid: string;
  heroId: string;
  name: string;
  team: 'ALLY' | 'ENEMY';
  damageDealt: number;
  healingDone: number;
}

const BattleLogModal: React.FC<{
  missionTitle: string;
  battleLogs: { id: string; text: string; tone: string; turn: number }[];
  units: BattleUnit[];
  contributions: Record<string, UnitContributionStats>;
  killTracker: Record<string, number>;
  onClose: () => void;
}> = React.memo(({ missionTitle, battleLogs, units, contributions, killTracker, onClose }) => {
  const [modalTab, setModalTab] = useState<'LOGS' | 'METER'>('LOGS');
  const [visibleLogCount, setVisibleLogCount] = useState(25);
  const visibleLogs = useMemo(
    () => battleLogs.slice(0, visibleLogCount),
    [battleLogs, visibleLogCount]
  );

  const sortedAllies = useMemo(() => {
    const seenHero = new Set<string>();
    const list: {
      uid: string;
      heroId: string;
      name: string;
      damageDealt: number;
      healingDone: number;
      kills: number;
      alive: boolean;
    }[] = [];
    for (const u of units) {
      if (u.team !== 'ALLY' || seenHero.has(u.heroId)) continue;
      seenHero.add(u.heroId);
      const stat = contributions[u.uid];
      list.push({
        uid: u.uid,
        heroId: u.heroId,
        name: u.name,
        damageDealt: stat?.damageDealt ?? 0,
        healingDone: stat?.healingDone ?? 0,
        kills: killTracker[u.heroId] ?? 0,
        alive: u.hp > 0,
      });
    }
    return list.sort((a, b) => b.damageDealt - a.damageDealt || b.healingDone - a.healingDone);
  }, [units, contributions, killTracker]);

  const maxDamage = Math.max(1, ...sortedAllies.map((a) => a.damageDealt));
  const maxHeal = Math.max(1, ...sortedAllies.map((a) => a.healingDone));
  const totalAllyDamage = sortedAllies.reduce((sum, a) => sum + a.damageDealt, 0);
  const totalAllyHeal = sortedAllies.reduce((sum, a) => sum + a.healingDone, 0);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 p-2 @xl:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[82%] flex flex-col rounded-xl bg-[#19140F] border-2 border-[#7A5E39] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-[#493725] bg-gradient-to-r from-[#241A12] via-[#312418] to-[#241A12]">
          <h3 className="text-sm @xl:text-base font-bold text-[#F5E6C8] flex items-center gap-2 truncate">
            <ScrollText className="w-4 h-4 text-[#D4A853] shrink-0" />
            <span className="truncate">{missionTitle} · 전황 분석</span>
          </h3>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setModalTab('LOGS')}
              className={`px-2 py-1 rounded text-[11px] font-bold border cursor-pointer ${
                modalTab === 'LOGS'
                  ? 'bg-[#36281A] border-[#7C6A52] text-[#F5EFE2]'
                  : 'bg-[#17120D] border-[#3B2D1F] text-[#A89780]'
              }`}
            >
              전황 기록
            </button>
            <button
              type="button"
              data-testid="battle-contribution-tab"
              onClick={() => setModalTab('METER')}
              className={`px-2 py-1 rounded text-[11px] font-bold border cursor-pointer ${
                modalTab === 'METER'
                  ? 'bg-[#36281A] border-[#7C6A52] text-[#F5EFE2]'
                  : 'bg-[#17120D] border-[#3B2D1F] text-[#A89780]'
              }`}
            >
              부대 기여도
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded text-[#D4A853] hover:text-white cursor-pointer"
              aria-label="닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {modalTab === 'LOGS' ? (
          <div className="p-3 @xl:p-4 overflow-y-auto space-y-1.5 text-xs">
            {battleLogs.length === 0 ? (
              <div className="text-center py-6 text-[#9E8E78]">아직 기록된 전황이 없습니다.</div>
            ) : (
              <>
                {visibleLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className="cv-auto-sm flex items-baseline gap-2 px-2.5 py-1.5 rounded bg-[#130F0B] border border-[#322619]"
                  >
                    <span className="font-mono-num text-[10.5px] font-bold text-[#D4A853] shrink-0">
                      제{entry.turn}턴
                    </span>
                    <span
                      className={
                        entry.tone === 'VICTORY' || entry.tone === 'HEAL'
                          ? 'text-[#6FE3A8]'
                          : entry.tone === 'WARN'
                          ? 'text-[#FF8C7A]'
                          : entry.tone === 'CRIT' || entry.tone === 'SYNERGY'
                          ? 'text-[#F5D689]'
                          : 'text-[#E3D7C3]'
                      }
                    >
                      {entry.text}
                    </span>
                  </div>
                ))}
                {battleLogs.length > visibleLogCount && (
                  <button
                    type="button"
                    onClick={() => setVisibleLogCount((prev) => Math.min(battleLogs.length, prev + 25))}
                    className="w-full py-1.5 rounded bg-[#1F1710] hover:bg-[#2B2016] border border-[#4A3824] text-[11px] font-bold text-[#D4A853] cursor-pointer"
                  >
                    이전 전황 더 보기 ({battleLogs.length - visibleLogCount}건)
                  </button>
                )}
              </>
            )}
          </div>
        ) : (
          <div
            data-testid="battle-contribution-panel"
            className="p-3 @xl:p-4 overflow-y-auto space-y-2.5 text-xs"
          >
            <div className="flex items-center justify-between text-[11px] font-mono-num text-[#C4B49C] border-b border-[#322619] pb-2">
              <span>아군 총 피해 <strong className="text-[#FF8C7A]">{totalAllyDamage.toLocaleString()}</strong></span>
              <span>총 회복 <strong className="text-[#6FE3A8]">{totalAllyHeal.toLocaleString()}</strong></span>
            </div>
            {sortedAllies.map((entry, idx) => {
              const dmgPct = Math.round((entry.damageDealt / maxDamage) * 100);
              const healPct = Math.round((entry.healingDone / maxHeal) * 100);
              const sharePct =
                totalAllyDamage > 0 ? Math.round((entry.damageDealt / totalAllyDamage) * 100) : 0;

              return (
                <div
                  key={entry.uid}
                  className="rounded-lg bg-[#130F0B] border border-[#322619] p-2.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#FAF0DC]">
                      {idx + 1}. {entry.name}
                      {!entry.alive && <span className="ml-1.5 text-[10px] text-[#E05A47]">(퇴각)</span>}
                    </span>
                    <span className="font-mono-num text-[11px] text-[#DFC48C]">
                      피해 {entry.damageDealt.toLocaleString()} ({sharePct}%) · 치유 {entry.healingDone.toLocaleString()} · 격파 {entry.kills}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 rounded bg-[#221814] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#C84B31] to-[#F06A59]"
                        style={{ width: `${dmgPct}%` }}
                      />
                    </div>
                    {entry.healingDone > 0 && (
                      <div className="h-1 rounded bg-[#14221A] overflow-hidden">
                        <div
                          className="h-full bg-[#5ED098]"
                          style={{ width: `${healPct}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});

type AdjacencyBadgeTone = 'BOND' | 'COVER';
type BattleUnitTileStyle =
  | 'MEDALLION'
  | 'WARLORD_CUTOUT'
  | 'BOSS_OBSIDIAN'
  | 'ENEMY_YELLOW_TURBAN'
  | 'ENEMY_WESTERN_FURY'
  | 'ENEMY_HEBEI_NOBLE'
  | 'ENEMY_ANCIENT_LEGEND'
  | 'ENEMY_STRATEGIST'
  | 'ENEMY_ELITE_GUARD'
  | 'SOVEREIGN_BRONZE'
  | 'TACTICIAN_INK'
  | 'EMERALD_SCROLL'
  | 'AZURE_BANNER'
  | 'VERMILION_SEAL';

interface TileFramePalette {
  outerBorder: string;
  innerRing: string;
  bg: string;
  cornerHex: string;
  formationBg: string;
  formationBorder: string;
  formationText: string;
  scrimTop: string;
  scrimBottom: string;
  nameColor: string;
  hpTextColor: string;
  shadow: string;
  hasCrownRidge?: boolean;
  topAccentLine?: string;
  enemyCrest?: { label: string; bg: string; text: string };
}

const TILE_FRAME_PALETTES: Record<Exclude<BattleUnitTileStyle, 'MEDALLION' | 'WARLORD_CUTOUT'>, TileFramePalette> = {
  BOSS_OBSIDIAN: {
    outerBorder: 'border-[#E06443]',
    innerRing: 'rgba(255, 168, 92, 0.36)',
    bg: '#160B0B',
    cornerHex: '#F59E0B',
    formationBg: 'rgba(72, 18, 16, 0.94)',
    formationBorder: '#E5964F',
    formationText: '#FFEFD4',
    scrimTop: 'rgba(20, 8, 8, 0.68)',
    scrimBottom: 'rgba(14, 6, 6, 0.94)',
    nameColor: '#FFE5D9',
    hpTextColor: '#FFC98A',
    shadow: '0 2px 6px rgba(80, 12, 8, 0.5)',
    hasCrownRidge: true,
    topAccentLine: '#F59E0B',
    enemyCrest: { label: '패', bg: '#6E1D14', text: '#FFE4A3' },
  },
  ENEMY_YELLOW_TURBAN: {
    outerBorder: 'border-[#C99B3B]',
    innerRing: 'rgba(245, 200, 92, 0.28)',
    bg: '#1A150A',
    cornerHex: '#EAB308',
    formationBg: 'rgba(66, 48, 12, 0.94)',
    formationBorder: '#D4A53B',
    formationText: '#FEF3C7',
    scrimTop: 'rgba(26, 18, 8, 0.62)',
    scrimBottom: 'rgba(18, 13, 6, 0.93)',
    nameColor: '#FEF3C7',
    hpTextColor: '#FDE047',
    shadow: '0 2px 5px rgba(0, 0, 0, 0.45)',
    topAccentLine: '#EAB308',
    enemyCrest: { label: '황', bg: '#6B4E11', text: '#FEF3C7' },
  },
  ENEMY_WESTERN_FURY: {
    outerBorder: 'border-[#B8683C]',
    innerRing: 'rgba(232, 132, 78, 0.26)',
    bg: '#19110D',
    cornerHex: '#E07A47',
    formationBg: 'rgba(64, 28, 14, 0.94)',
    formationBorder: '#CC7B4E',
    formationText: '#FFEAD9',
    scrimTop: 'rgba(24, 14, 10, 0.62)',
    scrimBottom: 'rgba(16, 10, 8, 0.93)',
    nameColor: '#FFECDE',
    hpTextColor: '#FDBA74',
    shadow: '0 2px 5px rgba(0, 0, 0, 0.45)',
    topAccentLine: '#D97745',
    enemyCrest: { label: '서', bg: '#692C16', text: '#FFE8D6' },
  },
  ENEMY_HEBEI_NOBLE: {
    outerBorder: 'border-[#9B6378]',
    innerRing: 'rgba(216, 152, 178, 0.26)',
    bg: '#181016',
    cornerHex: '#D8A4B8',
    formationBg: 'rgba(54, 24, 38, 0.94)',
    formationBorder: '#BD7E95',
    formationText: '#FCE7F3',
    scrimTop: 'rgba(22, 12, 18, 0.62)',
    scrimBottom: 'rgba(16, 9, 13, 0.93)',
    nameColor: '#FCEBF3',
    hpTextColor: '#F5C2D6',
    shadow: '0 2px 5px rgba(0, 0, 0, 0.45)',
    topAccentLine: '#D8A4B8',
    enemyCrest: { label: '원', bg: '#57243A', text: '#FCE7F3' },
  },
  ENEMY_ANCIENT_LEGEND: {
    outerBorder: 'border-[#B8925A]',
    innerRing: 'rgba(224, 192, 134, 0.3)',
    bg: '#151210',
    cornerHex: '#D9B67A',
    formationBg: 'rgba(46, 36, 24, 0.94)',
    formationBorder: '#C7A266',
    formationText: '#FAF0DC',
    scrimTop: 'rgba(20, 16, 12, 0.62)',
    scrimBottom: 'rgba(14, 11, 9, 0.93)',
    nameColor: '#F9EED8',
    hpTextColor: '#E5CA94',
    shadow: '0 2px 5px rgba(0, 0, 0, 0.45)',
    topAccentLine: '#D9B67A',
    enemyCrest: { label: '고', bg: '#473621', text: '#FAF0DC' },
  },
  ENEMY_STRATEGIST: {
    outerBorder: 'border-[#6E6C9E]',
    innerRing: 'rgba(170, 168, 224, 0.25)',
    bg: '#11111C',
    cornerHex: '#B4B2DF',
    formationBg: 'rgba(30, 28, 56, 0.94)',
    formationBorder: '#908EC2',
    formationText: '#ECEBFF',
    scrimTop: 'rgba(14, 14, 24, 0.62)',
    scrimBottom: 'rgba(10, 10, 18, 0.93)',
    nameColor: '#EFEEFF',
    hpTextColor: '#C7C5F5',
    shadow: '0 2px 5px rgba(0, 0, 0, 0.45)',
    topAccentLine: '#9E9CD4',
    enemyCrest: { label: '책', bg: '#2F2C57', text: '#ECEBFF' },
  },
  ENEMY_ELITE_GUARD: {
    outerBorder: 'border-[#8C4540]',
    innerRing: 'rgba(224, 108, 94, 0.22)',
    bg: '#171213',
    cornerHex: '#C95A4C',
    formationBg: 'rgba(46, 20, 22, 0.94)',
    formationBorder: '#B06A60',
    formationText: '#FDE8E4',
    scrimTop: 'rgba(18, 12, 14, 0.62)',
    scrimBottom: 'rgba(14, 10, 11, 0.92)',
    nameColor: '#FDE8E4',
    hpTextColor: '#FFB7AB',
    shadow: '0 2px 5px rgba(0, 0, 0, 0.45)',
    enemyCrest: { label: '적', bg: '#5C1B1B', text: '#FFE4E0' },
  },
  SOVEREIGN_BRONZE: {
    outerBorder: 'border-[#E0B556]',
    innerRing: 'rgba(255, 232, 166, 0.36)',
    bg: '#1A130B',
    cornerHex: '#FDE68A',
    formationBg: 'rgba(84, 52, 16, 0.94)',
    formationBorder: '#F0CA73',
    formationText: '#FFF8DF',
    scrimTop: 'rgba(22, 14, 6, 0.58)',
    scrimBottom: 'rgba(16, 11, 6, 0.92)',
    nameColor: '#FFF7DF',
    hpTextColor: '#FFE59A',
    shadow: '0 2px 6px rgba(90, 62, 14, 0.4)',
    hasCrownRidge: true,
    topAccentLine: '#FDE68A',
  },
  TACTICIAN_INK: {
    outerBorder: 'border-[#6B8E8A]',
    innerRing: 'rgba(176, 214, 206, 0.26)',
    bg: '#101819',
    cornerHex: '#C9B382',
    formationBg: 'rgba(22, 42, 46, 0.94)',
    formationBorder: '#8DB3AD',
    formationText: '#EAF7F4',
    scrimTop: 'rgba(12, 20, 22, 0.6)',
    scrimBottom: 'rgba(9, 15, 16, 0.92)',
    nameColor: '#EEF8F5',
    hpTextColor: '#B8ECE3',
    shadow: '0 2px 5px rgba(0, 0, 0, 0.42)',
    topAccentLine: '#9AC5BE',
  },
  EMERALD_SCROLL: {
    outerBorder: 'border-[#4D9C74]',
    innerRing: 'rgba(134, 224, 178, 0.26)',
    bg: '#0E1A14',
    cornerHex: '#DFB968',
    formationBg: 'rgba(20, 56, 40, 0.94)',
    formationBorder: '#76C29B',
    formationText: '#E9FFF3',
    scrimTop: 'rgba(10, 22, 16, 0.58)',
    scrimBottom: 'rgba(8, 17, 13, 0.92)',
    nameColor: '#EEFFF6',
    hpTextColor: '#9EF0C4',
    shadow: '0 2px 5px rgba(10, 42, 28, 0.42)',
    topAccentLine: '#DFB968',
  },
  AZURE_BANNER: {
    outerBorder: 'border-[#5483BA]',
    innerRing: 'rgba(150, 198, 248, 0.28)',
    bg: '#0E1520',
    cornerHex: '#C9D8EC',
    formationBg: 'rgba(20, 42, 72, 0.94)',
    formationBorder: '#7FA9DA',
    formationText: '#ECF4FF',
    scrimTop: 'rgba(10, 18, 28, 0.6)',
    scrimBottom: 'rgba(8, 14, 22, 0.92)',
    nameColor: '#EEF5FF',
    hpTextColor: '#A8D0FF',
    shadow: '0 2px 5px rgba(12, 28, 52, 0.42)',
    topAccentLine: '#A9C8EC',
  },
  VERMILION_SEAL: {
    outerBorder: 'border-[#D49F4E]',
    innerRing: 'rgba(244, 198, 120, 0.28)',
    bg: '#1B0E0D',
    cornerHex: '#F3C874',
    formationBg: 'rgba(92, 23, 18, 0.94)',
    formationBorder: '#E3B962',
    formationText: '#FFF2CC',
    scrimTop: 'rgba(26, 13, 11, 0.62)',
    scrimBottom: 'rgba(20, 11, 9, 0.92)',
    nameColor: '#FFF6DE',
    hpTextColor: '#FFE8B3',
    shadow: '0 2px 5px rgba(64, 14, 10, 0.42)',
    topAccentLine: '#E3B962',
  },
};

function resolveBattleUnitVisualStyle(unit: BattleUnit, hasShingi: boolean): BattleUnitTileStyle {
  if (unit.heroId === 'sunshangxiang') return 'MEDALLION';
  if (unit.portraitUrl && unit.portraitUrl.endsWith('.png')) return 'WARLORD_CUTOUT';
  if (unit.team === 'ENEMY') {
    const meta = `${unit.title ?? ''} ${unit.name ?? ''}`;
    if (unit.isBoss || unit.heroId === 'en_xiangyu' || meta.includes('패왕')) {
      return 'BOSS_OBSIDIAN';
    }
    if (meta.includes('황건') || unit.heroId === 'en_zhangjiao') {
      return 'ENEMY_YELLOW_TURBAN';
    }
    if (
      meta.includes('서량') ||
      meta.includes('사수관') ||
      meta.includes('여포') ||
      meta.includes('남만') ||
      meta.includes('백마장') ||
      unit.heroId === 'en_huaxiong' ||
      unit.heroId === 'en_pangde' ||
      unit.heroId === 'en_menghuo' ||
      unit.heroId === 'en_gaoshun'
    ) {
      return 'ENEMY_WESTERN_FURY';
    }
    if (
      meta.includes('하북') ||
      meta.includes('원소') ||
      meta.includes('사세삼공') ||
      unit.heroId === 'en_yuanshao' ||
      unit.heroId === 'en_yanliang' ||
      unit.heroId === 'en_wenchou'
    ) {
      return 'ENEMY_HEBEI_NOBLE';
    }
    if (unit.era === 'ANCIENT_LEGEND') {
      return 'ENEMY_ANCIENT_LEGEND';
    }
    if (
      TROOP_CLASSES[unit.troopClass].family === 'STRATEGIST' ||
      meta.includes('모사') ||
      meta.includes('봉추') ||
      meta.includes('지략')
    ) {
      return 'ENEMY_STRATEGIST';
    }
    return 'ENEMY_ELITE_GUARD';
  }
  const tpl = HERO_TEMPLATES[unit.heroId];
  const isSovereign = Boolean(
    hasShingi ||
      unit.legendAwakened ||
      unit.era === 'ANCIENT_LEGEND' ||
      (unit.gongsunMasterRank ?? 0) >= 1 ||
      tpl?.faction === 'WARLORD'
  );
  if (isSovereign) return 'SOVEREIGN_BRONZE';
  if (TROOP_CLASSES[unit.troopClass].family === 'STRATEGIST') return 'TACTICIAN_INK';
  if (tpl?.faction === 'SHU') return 'EMERALD_SCROLL';
  if (tpl?.faction === 'WEI') return 'AZURE_BANNER';
  if (tpl?.faction === 'WU') return 'VERMILION_SEAL';
  return 'EMERALD_SCROLL';
}

interface TileBuffChip {
  key: string;
  label: string;
  tone: 'BUFF' | 'DEBUFF' | 'SHINGI' | 'BOND' | 'TERRAIN';
  title: string;
}

function buildTileBuffChips(params: {
  unit: BattleUnit;
  ultraCompact: boolean;
  shingiLabel: string | null;
  isCoopLinkedUnit: boolean;
  coopRole?: string;
  unitTerrainDefBonusPct?: number;
  fireTurnsLeft?: number;
}): TileBuffChip[] {
  const { unit, ultraCompact, shingiLabel, isCoopLinkedUnit, coopRole, unitTerrainDefBonusPct, fireTurnsLeft } = params;
  const chips: TileBuffChip[] = [];

  for (let i = 0; i < unit.statuses.length; i++) {
    const st = unit.statuses[i];
    const isNeg = NEGATIVE_STATUS_TYPES.includes(st.type);
    const shortName = ultraCompact
      ? STATUS_TILE_COMPACT[st.type] ?? STATUS_SHORT[st.type] ?? st.type
      : STATUS_SHORT[st.type] ?? st.type;
    chips.push({
      key: `st-${st.type}-${i}`,
      label: st.turns > 0 ? `${shortName}${st.turns}` : shortName,
      tone: isNeg ? 'DEBUFF' : 'BUFF',
      title: `${STATUS_SHORT[st.type] ?? st.type} (${st.turns}턴 남음)`,
    });
  }

  if (fireTurnsLeft && fireTurnsLeft > 0) {
    chips.push({
      key: 'tile-fire',
      label: `화계${fireTurnsLeft}`,
      tone: 'DEBUFF',
      title: `화계 지형 피해 (${fireTurnsLeft}턴)`,
    });
  }

  if (shingiLabel) {
    chips.push({
      key: 'shingi',
      label: `✦${shingiLabel}`,
      tone: 'SHINGI',
      title: '신기/전설 보물 적용 중',
    });
  }

  if (isCoopLinkedUnit && coopRole) {
    chips.push({
      key: 'coop',
      label: coopRole,
      tone: 'BOND',
      title: `협공/인연 효과: ${coopRole}`,
    });
  }

  if (typeof unitTerrainDefBonusPct === 'number' && unitTerrainDefBonusPct >= 12) {
    chips.push({
      key: 'terrain-def',
      label: `지방+${unitTerrainDefBonusPct}%`,
      tone: 'TERRAIN',
      title: `지형 방어 보너스 +${unitTerrainDefBonusPct}%`,
    });
  }

  return chips;
}

function getBuffChipClasses(tone: TileBuffChip['tone']): string {
  switch (tone) {
    case 'BUFF':
      return 'bg-[#1B4268]/95 border-[#6FA8DC]/85 text-[#E8F4FF]';
    case 'DEBUFF':
      return 'bg-[#7A1E1A]/95 border-[#E87C72]/85 text-[#FFE8E5]';
    case 'SHINGI':
      return 'bg-[#6F4C14]/95 border-[#E8BE5E]/90 text-[#FFF3CA]';
    case 'BOND':
      return 'bg-[#194734]/95 border-[#66CFA0]/85 text-[#E2FFF0]';
    case 'TERRAIN':
      return 'bg-[#2C2318]/92 border-[#A88C5C]/80 text-[#F2E5C8]';
  }
}

function getShortFormationLabel(formationId: FormationId, ultraCompact: boolean): string {
  const full = FORMATIONS[formationId]?.name.replace(/\s*\(.*?\)/, '').trim() ?? '';
  if (!ultraCompact) return full;
  return full.length >= 3 && full.endsWith('진') ? full.slice(0, -1) : full;
}

function getUnitTroopBadgeLabel(unit: BattleUnit, ultraCompact: boolean): string {
  if (unit.specialRegimentId) {
    const regName = SPECIAL_REGIMENT_MAP[unit.specialRegimentId]?.name;
    if (regName) {
      const cleaned = regName.replace(/\s*\(.*?\)/, '').replace(/\s+/g, '');
      return ultraCompact && cleaned.length > 3 ? cleaned.slice(0, 3) : cleaned.slice(0, 5);
    }
  }
  const baseName = TROOP_CLASSES[unit.troopClass]?.name ?? '';
  return ultraCompact && baseName.length > 2 ? baseName.slice(0, 2) : baseName;
}

function getUnitShingiBadgeLabel(unit: BattleUnit): string | null {
  if (unit.heroId === 'diaochan_shingi') return '신기';
  const equippedIds = [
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
  ].filter(Boolean) as string[];
  const hasShingiItem = equippedIds.some((id) => {
    if (id.includes('shingi')) return true;
    const tpl = ITEM_TEMPLATES[id];
    return Boolean(tpl && (tpl.name.includes('신기') || tpl.rarity === 'MYTHIC'));
  });
  const hasShingiDoctrine =
    Boolean(unit.strategicFlagId?.includes('shingi')) ||
    Boolean(unit.warArtId?.includes('shingi')) ||
    Boolean(unit.commandSealId?.includes('shingi')) ||
    Boolean(unit.paladinVowId);
  const treasureCount = unit.masterTreasureIds?.length ?? 0;
  if (treasureCount > 0) {
    return treasureCount > 1 ? `신기${treasureCount}` : '신기';
  }
  if (hasShingiItem || hasShingiDoctrine) return '신기';
  return null;
}

interface UnitMilitiaInfo {
  militiaHp: number;
  baseHp: number;
  militiaRatio: number;
  sourceLabel: string;
  isMilitiaLineage: boolean;
}

const MILITIA_REGIMENT_IDS = new Set([
  'cheongju',
  'baegibyeong',
  'hyeonmu_cheolong',
  'danyang',
]);

const MILITIA_SKILL_NAME_RE = /의병|민병|구휼|황건|수호진|수호 보호막/;

/**
 * Computes auxiliary militia (의병) soldiers ONLY when actually active:
 * - Enemies: Difficulty-scaled militia injected at battle spawn (Diff 4+).
 * - Allies: Explicitly granted by a militia troop/regiment (병종), militia/relief skill (스킬),
 *   or militia/relief item — never unconditionally from generic base troop class hpBonus.
 */
function computeUnitMilitiaInfo(unit: BattleUnit): UnitMilitiaInfo {
  const maxHp = Math.max(1, unit.stats.maxHp);

  if (unit.team === 'ENEMY') {
    const enemyMil = Math.max(0, Math.min(Math.round(maxHp * 0.45), unit.enemyMilitiaHp ?? 0));
    if (enemyMil <= 0) {
      return { militiaHp: 0, baseHp: maxHp, militiaRatio: 0, sourceLabel: '', isMilitiaLineage: false };
    }
    return {
      militiaHp: enemyMil,
      baseHp: Math.max(1, maxHp - enemyMil),
      militiaRatio: Math.max(0, Math.min(0.45, enemyMil / maxHp)),
      sourceLabel: unit.enemyMilitiaLabel || '난이도 의병',
      isMilitiaLineage: false,
    };
  }

  const regId = unit.specialRegimentId;
  const regDef = regId ? SPECIAL_REGIMENT_MAP[regId] : undefined;
  const hasMilitiaRegiment = Boolean(regId && MILITIA_REGIMENT_IDS.has(regId));
  const regHpPct = hasMilitiaRegiment && regId
    ? Math.max(
        regId === 'cheongju' ? 6 : 0,
        getSpecialRegimentBonusesForLevel(regId, unit.specialRegimentLevel ?? 1).totals.hpPct ?? 0
      )
    : 0;

  const militiaSkillIds = [...(unit.equippedSkillIds ?? []), unit.signatureSkillId].filter(
    (sid): sid is string => Boolean(sid && SKILLS[sid] && MILITIA_SKILL_NAME_RE.test(SKILLS[sid].name))
  );
  const hasMilitiaItem = Boolean(
    unit.equippedTemplateIds?.some((id) => id.includes('militia') || id.includes('relief'))
  );
  const skillMilitiaPct = militiaSkillIds.length > 0 ? Math.min(12, militiaSkillIds.length * 6) : 0;
  const itemMilitiaPct = hasMilitiaItem ? 6 : 0;

  const totalPct = regHpPct + skillMilitiaPct + itemMilitiaPct;
  if (totalPct <= 0) {
    return { militiaHp: 0, baseHp: maxHp, militiaRatio: 0, sourceLabel: '', isMilitiaLineage: false };
  }

  const totalMilitia = Math.min(
    Math.round(maxHp * 0.45),
    Math.max(1, Math.round((maxHp * totalPct) / (100 + totalPct)))
  );
  const sources: string[] = [];
  if (hasMilitiaRegiment && regDef) sources.push(`${regDef.name} Lv.${unit.specialRegimentLevel ?? 1}`);
  if (militiaSkillIds.length > 0) sources.push(SKILLS[militiaSkillIds[0]].name);
  if (hasMilitiaItem) sources.push('구휼 장비');

  return {
    militiaHp: totalMilitia,
    baseHp: Math.max(1, maxHp - totalMilitia),
    militiaRatio: Math.max(0, Math.min(0.45, totalMilitia / maxHp)),
    sourceLabel: sources.join(' + '),
    isMilitiaLineage: true,
  };
}

interface UnitMasterBuffInfo {
  shortLabel: string;
  label: string;
  tooltip: string;
  isActiveBuff: boolean;
}

/**
 * Resolves a unit's Master General (명장) status and active buff summary
 * for battlefield card crests and the Tactical Inspector panel.
 */
function getUnitMasterBuffInfo(unit: BattleUnit): UnitMasterBuffInfo | null {
  const rank = unit.gongsunMasterRank ?? 0;
  const isMasterHero = isMasterEligibleHero(unit.heroId);
  const transTier = unit.transcendentTier ?? 0;
  const treasureCount = unit.masterTreasureIds?.length ?? 0;
  const emblemCount = unit.masterEmblemIds?.length ?? 0;
  const parts: string[] = [];

  if (rank >= 1) parts.push(`명장 등급 ${rank}`);
  else if (isMasterHero) parts.push('명장 장수');
  if (transTier >= 1) parts.push(`초월 ${transTier}단`);
  if (unit.sakpungBuffThisTurn) parts.push('삭풍 활성');
  if (unit.legendAwakened) parts.push('전설 각성');
  if (treasureCount > 0) parts.push(`명장 보물 ${treasureCount}종`);
  if (emblemCount > 0) parts.push(`명장 문양 ${emblemCount}종`);

  if (parts.length === 0) return null;

  const isActiveBuff = Boolean(unit.sakpungBuffThisTurn || transTier >= 1 || rank >= 1);
  const shortLabel = unit.sakpungBuffThisTurn
    ? '삭풍★'
    : transTier >= 1
    ? `초월${transTier}`
    : rank >= 1
    ? `명장${rank}`
    : isMasterHero
    ? '명장'
    : treasureCount > 0
    ? `명보${treasureCount}`
    : '각성';
  const label = rank >= 1 ? `명장 ★${rank}` : isMasterHero ? '명장 버프' : parts[0];

  return {
    shortLabel,
    label,
    tooltip: `명장 버프: ${parts.join(' · ')}`,
    isActiveBuff,
  };
}

interface BattleGridCellProps {
  x: number;
  y: number;
  terrain: TerrainType;
  fireTurnsLeft?: number;
  unit: BattleUnit | undefined;
  isSelected: boolean;
  isReachable: boolean;
  isSelectedCantoActive: boolean;
  isInspectedEnemyTile: boolean;
  isEnemyDirectRange: boolean;
  isEnemyMoveThreat: boolean;
  isEnemyMoveOnly: boolean;
  isGlobalThreat: boolean;
  isBossDangerTile: boolean;
  isAttackable: boolean;
  isSkillRange: boolean;
  isAoePreview: boolean;
  isFlashing: boolean;
  actingKind: ActingAnimKind | undefined;
  hitKind: HitAnimKind | undefined;
  cellVfxList: CellVfx[] | undefined;
  cellPopups: FloatingPopup[] | undefined;
  coopRole: string | undefined;
  coopTone: AdjacencyBadgeTone | undefined;
  hasUnitTerrainMod: boolean;
  unitTerrainDefBonusPct?: number;
  unitTerrainAtkModPct?: number;
  unitTerrainMoveCost?: number;
  hoveredEmptyModShortBadge: string | undefined;
  unitFormIdForTile: FormationId;
  isUnitFocused: boolean;
  unitHasActedVisual: boolean;
  isHoveredCell: boolean;
  compact: boolean;
  compactLandscape: boolean;
  forcedLandscape: boolean;
  isDenseBoard: boolean;
  isVeryDenseBoard: boolean;
  isAzureDragonTest: boolean;
  auraDef: BattleAuraDef | null;
  showAuraInViewport: boolean;
  isNaval: boolean;
  isTurtleShip: boolean;
  clanBannerChar: string | null;
  rankOrb: number | null;
  factionTheme: FactionNameplateTheme | null;
  chevronTone: TacticalChevronTone;
  showVortex: boolean;
  attackPreviewDmg?: number;
  attackIsRanged?: boolean;
  bridgeOrientation?: 'H' | 'V' | null;
  roadHint?: boolean;
  moveDir?: 'U' | 'D' | 'L' | 'R' | null;
  isEnemySpawnZone?: boolean;
  isAllySpawnZone?: boolean;
  useMountedTokenStyle?: boolean;
  onCellClick: (x: number, y: number) => void;
  onCellHover: (x: number, y: number) => void;
  onCellLeave: () => void;
}

function areIdArraysEqual<T extends { id: string }>(a: T[] | undefined, b: T[] | undefined): boolean {
  if (a === b) return true;
  if (!a || !b) return a === b;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].id !== b[i].id) return false;
  }
  return true;
}

function areBattleGridCellPropsEqual(prev: BattleGridCellProps, next: BattleGridCellProps): boolean {
  if (prev.x !== next.x || prev.y !== next.y || prev.terrain !== next.terrain) return false;
  if (prev.fireTurnsLeft !== next.fireTurnsLeft) return false;
  if (prev.unit !== next.unit) return false;
  if (
    prev.isSelected !== next.isSelected ||
    prev.isReachable !== next.isReachable ||
    prev.isSelectedCantoActive !== next.isSelectedCantoActive ||
    prev.isInspectedEnemyTile !== next.isInspectedEnemyTile ||
    prev.isEnemyDirectRange !== next.isEnemyDirectRange ||
    prev.isEnemyMoveThreat !== next.isEnemyMoveThreat ||
    prev.isEnemyMoveOnly !== next.isEnemyMoveOnly ||
    prev.isGlobalThreat !== next.isGlobalThreat ||
    prev.isBossDangerTile !== next.isBossDangerTile ||
    prev.isAttackable !== next.isAttackable ||
    prev.isSkillRange !== next.isSkillRange ||
    prev.isAoePreview !== next.isAoePreview ||
    prev.isFlashing !== next.isFlashing ||
    prev.actingKind !== next.actingKind ||
    prev.hitKind !== next.hitKind ||
    prev.coopRole !== next.coopRole ||
    prev.coopTone !== next.coopTone ||
    prev.hasUnitTerrainMod !== next.hasUnitTerrainMod ||
    prev.unitTerrainDefBonusPct !== next.unitTerrainDefBonusPct ||
    prev.unitTerrainAtkModPct !== next.unitTerrainAtkModPct ||
    prev.unitTerrainMoveCost !== next.unitTerrainMoveCost ||
    prev.hoveredEmptyModShortBadge !== next.hoveredEmptyModShortBadge ||
    prev.unitFormIdForTile !== next.unitFormIdForTile ||
    prev.isUnitFocused !== next.isUnitFocused ||
    prev.unitHasActedVisual !== next.unitHasActedVisual ||
    prev.isHoveredCell !== next.isHoveredCell ||
    prev.compact !== next.compact ||
    prev.compactLandscape !== next.compactLandscape ||
    prev.forcedLandscape !== next.forcedLandscape ||
    prev.isDenseBoard !== next.isDenseBoard ||
    prev.isVeryDenseBoard !== next.isVeryDenseBoard ||
    prev.isAzureDragonTest !== next.isAzureDragonTest ||
    prev.auraDef?.id !== next.auraDef?.id ||
    prev.showAuraInViewport !== next.showAuraInViewport ||
    prev.isNaval !== next.isNaval ||
    prev.isTurtleShip !== next.isTurtleShip ||
    prev.clanBannerChar !== next.clanBannerChar ||
    prev.rankOrb !== next.rankOrb ||
    prev.factionTheme?.headerBg !== next.factionTheme?.headerBg ||
    prev.chevronTone !== next.chevronTone ||
    prev.showVortex !== next.showVortex ||
    prev.attackPreviewDmg !== next.attackPreviewDmg ||
    prev.attackIsRanged !== next.attackIsRanged ||
    prev.bridgeOrientation !== next.bridgeOrientation ||
    prev.roadHint !== next.roadHint ||
    prev.moveDir !== next.moveDir ||
    prev.isEnemySpawnZone !== next.isEnemySpawnZone ||
    prev.isAllySpawnZone !== next.isAllySpawnZone ||
    prev.useMountedTokenStyle !== next.useMountedTokenStyle ||
    prev.onCellClick !== next.onCellClick ||
    prev.onCellHover !== next.onCellHover ||
    prev.onCellLeave !== next.onCellLeave
  ) {
    return false;
  }
  return (
    areIdArraysEqual(prev.cellVfxList, next.cellVfxList) &&
    areIdArraysEqual(prev.cellPopups, next.cellPopups)
  );
}

const BattleGridCell: React.FC<BattleGridCellProps> = React.memo(({
  x,
  y,
  terrain,
  fireTurnsLeft,
  unit,
  isSelected,
  isReachable,
  isSelectedCantoActive,
  isInspectedEnemyTile,
  isEnemyDirectRange,
  isEnemyMoveThreat,
  isEnemyMoveOnly,
  isGlobalThreat,
  isBossDangerTile,
  isAttackable,
  isSkillRange,
  isAoePreview,
  isFlashing,
  actingKind,
  hitKind,
  cellVfxList,
  cellPopups,
  coopRole,
  coopTone,
  hasUnitTerrainMod,
  unitTerrainDefBonusPct,
  unitTerrainAtkModPct,
  unitTerrainMoveCost,
  hoveredEmptyModShortBadge,
  unitFormIdForTile,
  isUnitFocused,
  unitHasActedVisual,
  isHoveredCell,
  compact,
  compactLandscape,
  forcedLandscape,
  isDenseBoard,
  isVeryDenseBoard,
  isAzureDragonTest,
  auraDef,
  showAuraInViewport,
  isNaval,
  isTurtleShip,
  clanBannerChar,
  rankOrb,
  factionTheme,
  chevronTone,
  showVortex,
  attackPreviewDmg,
  attackIsRanged,
  bridgeOrientation,
  roadHint,
  moveDir,
  isEnemySpawnZone = false,
  isAllySpawnZone = false,
  useMountedTokenStyle = false,
  onCellClick,
  onCellHover,
  onCellLeave,
}) => {
  const tInfo = TERRAIN_INFO[terrain];
  const unitAnimClass =
    actingKind === 'LUNGE_R'
      ? 'anim-battle-lunge-r'
      : actingKind === 'LUNGE_L'
      ? 'anim-battle-lunge-l'
      : actingKind === 'LUNGE_U'
      ? 'anim-battle-lunge-u'
      : actingKind === 'LUNGE_D'
      ? 'anim-battle-lunge-d'
      : actingKind === 'CAST'
      ? 'anim-battle-cast'
      : hitKind === 'CRIT'
      ? 'anim-battle-crit-hit'
      : hitKind === 'HIT'
      ? 'anim-battle-hit'
      : '';

  const isCoopLinkedUnit = Boolean(unit && coopRole && coopTone);

  const isEmptyFortress = terrain === 'FORTRESS' && !unit;
  let borderClass = isHoveredCell && !isEmptyFortress ? 'border-[#E6C782]/75' : 'border-transparent';
  if (isSelected) borderClass = 'border-[#6EE7B7] ring-1 ring-[#A7F3D0]/90';
  else if (isInspectedEnemyTile) borderClass = 'border-[#F06856] ring-1 ring-[#FCA5A5]/85';
  else if (isAoePreview) borderClass = 'border-[#FB923C]/95 ring-1 ring-[#FDBA74]/85';
  else if (isAttackable) borderClass = 'border-[#EF4444] ring-1 ring-[#FCA5A5]/85';
  else if (coopTone) {
    borderClass = 'border-[#5EEAD4] ring-1 ring-[#6EE7B7]/75';
  } else if (isSkillRange && !isEmptyFortress) borderClass = 'border-[#F59E0B]/75';
  else if (isEnemyDirectRange) borderClass = 'border-[#DC2626]/85 ring-1 ring-[#F87171]/65';
  else if (isEnemyMoveThreat && !isEmptyFortress) borderClass = 'border-dashed border-[#F59E0B]/80';
  else if (isEnemyMoveOnly) borderClass = 'border-[#94A3B8]/55';
  else if (isReachable) borderClass = 'border-[#EBFDF3]/75';
  else if (isGlobalThreat) borderClass = 'border-[#E05A47]/65';
  else if (isBossDangerTile && !isEmptyFortress) borderClass = 'border-[#F97316]/75';

  const isCriticalLow = Boolean(unit && unit.hp > 0 && unit.hp <= unit.stats.maxHp * 0.35);

  const cellBg = isAoePreview
    ? 'rgba(234, 88, 12, 0.28)'
    : isReachable
    ? 'rgba(187, 247, 208, 0.11)'
    : isEnemyDirectRange
    ? 'rgba(220, 38, 38, 0.22)'
    : isEnemyMoveThreat
    ? 'rgba(234, 122, 24, 0.18)'
    : isEnemyMoveOnly
    ? 'rgba(100, 116, 139, 0.14)'
    : isGlobalThreat
    ? 'rgba(201, 59, 59, 0.16)'
    : isBossDangerTile
    ? 'rgba(234, 88, 12, 0.15)'
    : isSkillRange
    ? 'rgba(245, 158, 11, 0.16)'
    : 'transparent';

  const elemColor = unit ? ELEMENT_INFO[unit.element].color : '#94A3B8';
  const troopFam = unit ? TROOP_CLASSES[unit.troopClass].family : null;
  const troopFamChar =
    troopFam === 'CAVALRY'
      ? '기'
      : troopFam === 'ARCHER'
      ? '궁'
      : troopFam === 'SPEAR'
      ? '창'
      : troopFam === 'STRATEGIST'
      ? '책'
      : troopFam === 'GUARDIAN'
      ? '무'
      : '';

  const isNarrowTile = (compact && !forcedLandscape && !compactLandscape) || (compact && isDenseBoard);
  const primaryStatus = unit && unit.statuses.length > 0 ? unit.statuses[0] : null;
  const isPrimaryNeg = primaryStatus ? NEGATIVE_STATUS_TYPES.includes(primaryStatus.type) : false;
  const statusBadgeLabel = unit ? formatTileStatusLabel(unit.statuses, isNarrowTile || isVeryDenseBoard) : '';
  const statusSummaryTitle =
    unit && unit.statuses.length > 0
      ? unit.statuses
          .map((st) => `${STATUS_SHORT[st.type] ?? st.type}(${st.turns}턴)`)
          .join(', ')
      : undefined;

  return (
    <button
      data-battle-tile="true"
      onClick={() => onCellClick(x, y)}
      onMouseEnter={() => onCellHover(x, y)}
      onMouseLeave={onCellLeave}
      style={{
        backgroundColor: cellBg,
      }}
      className={`relative w-full h-full border flex flex-col justify-between text-left cursor-pointer touch-manipulation min-w-0 min-h-0 overflow-visible ${
        isReachable || isAttackable || isAoePreview ? 'rounded-[6px]' : 'rounded-none'
      } p-0 hover:z-[8] ${borderClass} ${
        isFlashing ? 'scale-[1.03] z-[15]' : ''
      } ${isCriticalLow ? 'ring-1 ring-inset ring-[#EF4444]/65' : ''} ${unit ? 'z-[2]' : 'z-[1]'}`}
    >
      {/* Terrain Atmospheric Feature Overlay (dynamic scorch only) */}
      <TerrainTileArt terrain={terrain} />

      {/* Red Glowing Enemy Respawn Zone Border (빨간칸 리스폰 장소 — matches IMG_8930, 8931, 8934) */}
      {isEnemySpawnZone && (
        <span
          aria-hidden="true"
          data-testid="enemy-spawn-red-tile"
          className="pointer-events-none absolute inset-[1px] z-[1] rounded-[5px] border-[2px] border-[#FF5A36]/92"
          style={{
            backgroundColor: 'rgba(220, 50, 32, 0.14)',
            boxShadow: 'inset 0 0 12px rgba(255, 76, 40, 0.44), 0 0 4px rgba(255, 90, 54, 0.35)',
          }}
        />
      )}

      {/* Subtle Ally Pursuit Deployment Zone Frame on Turn 1 */}
      {isAllySpawnZone && !isEnemySpawnZone && !isReachable && !isSelected && (
        <span
          aria-hidden="true"
          data-testid="ally-spawn-zone-tile"
          className="pointer-events-none absolute inset-[2px] z-[1] rounded-[5px] border border-[#93C5FD]/45"
          style={{
            backgroundColor: 'rgba(56, 189, 248, 0.06)',
            boxShadow: 'inset 0 0 8px rgba(56, 189, 248, 0.16)',
          }}
        />
      )}

      {/* Directional Orange Movement Arrow shown only along the hovered movement path */}
      {moveDir && isReachable && !unit && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[6] flex items-center justify-center opacity-80"
        >
          <svg
            viewBox="0 0 36 36"
            className="w-4 h-4"
            style={{
              transform:
                moveDir === 'R'
                  ? 'rotate(90deg)'
                  : moveDir === 'D'
                  ? 'rotate(180deg)'
                  : moveDir === 'L'
                  ? 'rotate(-90deg)'
                  : undefined,
            }}
          >
            <path
              d="M18 5 L30 19 L23 19 L23 31 L13 31 L13 19 L6 19 Z"
              fill="#F59E0B"
              stroke="#451A03"
              strokeWidth="1.5"
            />
          </svg>
        </span>
      )}

      {/* Translucent Vertical Rising Aura Flame Curtains (Viewport-culled & GPU-throttled on dense boards) */}
      {unit && auraDef && showAuraInViewport && (
        <span
          aria-hidden="true"
          data-testid="unit-aura-layer"
          data-aura-tier={auraDef.id}
          className="pointer-events-none absolute inset-0 z-[1] overflow-visible aura-curtain-blend"
        >
          {/* Isometric glowing ground/water reflection square */}
          <span
            className="aura-floor-diamond absolute left-1/2 bottom-[8%] -ml-[30%] w-[60%] h-[58%]"
            style={{
              background: `radial-gradient(circle, ${auraDef.primaryHex}6E 0%, ${auraDef.primaryHex}28 60%, transparent 100%)`,
            }}
          />
          {/* Translucent vertical flame curtain */}
          <span
            className="absolute inset-x-[6%] -top-[14%] bottom-[4%] rounded-t-[45%]"
            style={{
              background: `linear-gradient(0deg, ${auraDef.glowHex} 0%, ${auraDef.primaryHex}52 40%, ${auraDef.streakHex}18 76%, transparent 100%)`,
            }}
          />
        </span>
      )}

      {/* Screenshot 5: Swirling Wind / Water Vortex Ring beneath buffed/shielded/naval units */}
      {unit && showVortex && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 bottom-2 top-3 z-[1] flex items-center justify-center"
        >
          <span
            className="anim-aura-vortex w-[88%] h-[62%] rounded-full border-2 border-dashed"
            style={{
              borderColor: terrain === 'RIVER' ? 'rgba(125, 211, 252, 0.72)' : 'rgba(94, 234, 212, 0.62)',
            }}
          />
        </span>
      )}

      {/* Video-Accurate Soft Cyan Corner Selection Highlight (ZERO gold dashed borders) */}
      {(isSelected || isInspectedEnemyTile) && (
        <>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-[1] ${
              isSelected
                ? 'ring-1 ring-inset ring-[#5EEAD4]/85 bg-[#2DD4BF]/12'
                : 'ring-1 ring-inset ring-[#FF7664]/85 bg-[#E05A47]/14'
            }`}
          />
          {isSelected ? (
            <>
              <span aria-hidden="true" className="pointer-events-none absolute top-0.5 left-0.5 w-2.5 h-2.5 z-[5] border-t-2 border-l-2 border-[#5EEAD4]" />
              <span aria-hidden="true" className="pointer-events-none absolute top-0.5 right-0.5 w-2.5 h-2.5 z-[5] border-t-2 border-r-2 border-[#5EEAD4]" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-0.5 left-0.5 w-2.5 h-2.5 z-[5] border-b-2 border-l-2 border-[#5EEAD4]" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-0.5 right-0.5 w-2.5 h-2.5 z-[5] border-b-2 border-r-2 border-[#5EEAD4]" />
            </>
          ) : (
            <>
              <span aria-hidden="true" className="pointer-events-none absolute top-0.5 left-0.5 w-2.5 h-2.5 z-[5] border-t-2 border-l-2 border-[#FF8C7A]" />
              <span aria-hidden="true" className="pointer-events-none absolute top-0.5 right-0.5 w-2.5 h-2.5 z-[5] border-t-2 border-r-2 border-[#FF8C7A]" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-0.5 left-0.5 w-2.5 h-2.5 z-[5] border-b-2 border-l-2 border-[#FF8C7A]" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-0.5 right-0.5 w-2.5 h-2.5 z-[5] border-b-2 border-r-2 border-[#FF8C7A]" />
            </>
          )}
        </>
      )}

      {/* Video-Accurate Attackable Enemy Lock-On Brackets + Crossed Swords / Bow Icon & ~Damage Float */}
      {isAttackable && unit && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-[16]">
          <span className="absolute top-0.5 left-0.5 w-2 h-2 border-t-2 border-l-2 border-[#FCA5A5]" />
          <span className="absolute top-0.5 right-0.5 w-2 h-2 border-t-2 border-r-2 border-[#FCA5A5]" />
          <span className="absolute bottom-0.5 left-0.5 w-2 h-2 border-b-2 border-l-2 border-[#FCA5A5]" />
          <span className="absolute bottom-0.5 right-0.5 w-2 h-2 border-b-2 border-r-2 border-[#FCA5A5]" />
          {/* Predicted ~damage float at top of tile like reference video */}
          {typeof attackPreviewDmg === 'number' && attackPreviewDmg > 0 && (
            <span
              className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono-num text-[10px] font-black text-[#FF8C7A] leading-none"
              style={{
                textShadow: '0 1px 2px #000',
              }}
            >
              ~{attackPreviewDmg}
            </span>
          )}
          {/* Center Weapon Target Graphic: Bow+Arrow for Ranged, Crossed Swords for Melee */}
          <span className="absolute inset-0 flex items-center justify-center">
            {attackIsRanged ? (
              <svg viewBox="0 0 40 40" className="w-8 h-8 opacity-95" aria-hidden="true">
                <path d="M12 7 Q28 20 12 33" fill="none" stroke="#854D27" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M12 7 Q28 20 12 33" fill="none" stroke="#C08552" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="12" y1="8" x2="12" y2="32" stroke="#E2E8F0" strokeWidth="1.0" />
                <line x1="8" y1="20" x2="32" y2="20" stroke="#F8FAFC" strokeWidth="2.0" />
                <polygon points="35,20 27,15 28.5,20 27,25" fill="#F1F5F9" stroke="#1E293B" strokeWidth="0.8" />
                <polygon points="8,20 12,17 11,20 12,23" fill="#FCA5A5" />
              </svg>
            ) : (
              <svg viewBox="0 0 40 40" className="w-8 h-8 opacity-95" aria-hidden="true">
                <g transform="rotate(42 20 20)">
                  <rect x="18.3" y="4" width="3.4" height="22" rx="1" fill="#E2E8F0" stroke="#1E293B" strokeWidth="0.9" />
                  <polygon points="20,1 17.5,6 22.5,6" fill="#F8FAFC" stroke="#1E293B" strokeWidth="0.7" />
                  <rect x="14" y="25" width="12" height="2.8" rx="1" fill="#9A3412" stroke="#1E140B" strokeWidth="0.7" />
                  <rect x="18.5" y="27.5" width="3" height="7" rx="0.8" fill="#451A03" />
                </g>
                <g transform="rotate(-42 20 20)">
                  <rect x="18.3" y="4" width="3.4" height="22" rx="1" fill="#CBD5E1" stroke="#1E293B" strokeWidth="0.9" />
                  <polygon points="20,1 17.5,6 22.5,6" fill="#F8FAFC" stroke="#1E293B" strokeWidth="0.7" />
                  <rect x="14" y="25" width="12" height="2.8" rx="1" fill="#9A3412" stroke="#1E140B" strokeWidth="0.7" />
                  <rect x="18.5" y="27.5" width="3" height="7" rx="0.8" fill="#451A03" />
                </g>
              </svg>
            )}
          </span>
        </span>
      )}

      {/* Fire badge on EMPTY scorched tiles only (units show fire/buffs in their dedicated buff strip) */}
      {!unit && terrain === 'SCORCHED' && fireTurnsLeft && fireTurnsLeft > 0 && (
        <div className="pointer-events-none absolute top-0.5 right-0.5 z-[6] flex items-center gap-0.5 leading-none">
          <span className="inline-flex items-center gap-0.5 px-1 py-[1px] rounded bg-[#2B1F19]/90 border border-[#8C5B40]/75 text-[7.5px] font-bold text-[#E6C7A8]">
            화계{fireTurnsLeft}
          </span>
        </div>
      )}

      {unit ? (() => {
        const shingiLabel = getUnitShingiBadgeLabel(unit);
        const unitStyle = resolveBattleUnitVisualStyle(unit, Boolean(shingiLabel));
        const formLabel = getShortFormationLabel(unitFormIdForTile, isVeryDenseBoard);
        const troopLabel = getUnitTroopBadgeLabel(unit, compact || isDenseBoard);
        const militiaInfo = computeUnitMilitiaInfo(unit);
        const masterBuffInfo = getUnitMasterBuffInfo(unit);
        const hasSpecialRegiment = Boolean(unit.specialRegimentId);
        const isHeirloomRegiment = Boolean(hasSpecialRegiment && unit.specialRegimentHeirloomActive);
        const hpRatio = Math.max(0, Math.min(1, unit.hp / Math.max(1, unit.stats.maxHp)));
        const spRatio = Math.max(0, Math.min(1, unit.sp / Math.max(1, unit.stats.maxSp || 100)));
        const isAllyUnit = unit.team === 'ALLY';
        const isHighOrMaster = Boolean(unit.isBoss || masterBuffInfo?.isActiveBuff || isHeirloomRegiment);
        const showReadyGlow = Boolean(isAllyUnit && !unitHasActedVisual && !isUnitFocused && !isCriticalLow);
        const hpBarColor = isAllyUnit
          ? hpRatio > 0.35
            ? 'linear-gradient(90deg, #1E8A82 0%, #3CD1C4 100%)'
            : 'linear-gradient(90deg, #B45309 0%, #FBBF24 100%)'
          : hpRatio > 0.35
          ? 'linear-gradient(90deg, #9F1D18 0%, #EF5350 100%)'
          : 'linear-gradient(90deg, #B45309 0%, #F59E0B 100%)';
        const militiaSegPct = militiaInfo.militiaHp > 0 ? Math.min(40, Math.round(militiaInfo.militiaRatio * 100)) : 0;
        const fac = isAllyUnit ? HERO_TEMPLATES[unit.heroId]?.faction ?? 'WARLORD' : 'ENEMY';
        const fb = FACTION_BADGE[fac];
        const enemyPalette = !isAllyUnit && unitStyle !== 'MEDALLION' && unitStyle !== 'WARLORD_CUTOUT' ? TILE_FRAME_PALETTES[unitStyle] : null;
        const crestLabel = !isAllyUnit && enemyPalette?.enemyCrest ? enemyPalette.enemyCrest.label : fb.label;
        const crestBg = !isAllyUnit && enemyPalette?.enemyCrest ? enemyPalette.enemyCrest.bg : fb.bg;
        const crestText = !isAllyUnit && enemyPalette?.enemyCrest ? enemyPalette.enemyCrest.text : fb.text;
        const isCutoutPortrait = Boolean(unit.portraitUrl && unit.portraitUrl.endsWith('.png'));
        const elemInfo = ELEMENT_INFO[unit.element];

        const buffChips = buildTileBuffChips({
          unit,
          ultraCompact: isDenseBoard || compact,
          shingiLabel,
          isCoopLinkedUnit,
          coopRole,
          unitTerrainDefBonusPct,
          fireTurnsLeft: terrain === 'SCORCHED' ? fireTurnsLeft : undefined,
        });
        const maxVisibleBuffs = isVeryDenseBoard ? 1 : isDenseBoard ? 2 : 3;
        const visibleBuffs = buffChips.slice(0, maxVisibleBuffs);
        const hiddenBuffCount = Math.max(0, buffChips.length - visibleBuffs.length);
        const allBuffTitle = buffChips.map((b) => b.title).join(' · ') || undefined;

        const renderPortraitFallback = () => (
          <div className="w-full h-full flex items-center justify-center scale-[0.88]">
            <BattleFormationSprite
              formationId={unitFormIdForTile}
              team={unit.team}
              troopFamily={TROOP_CLASSES[unit.troopClass].family}
              troopClass={unit.troopClass}
              element={unit.element}
              faction={isAllyUnit ? HERO_TEMPLATES[unit.heroId]?.faction : undefined}
              isNamedCommander={Boolean(
                unit.isBoss || isAllyUnit || unit.era === 'ANCIENT_LEGEND' || unit.legendAwakened
              )}
              isCriticalLow={isCriticalLow}
              isAttackable={isAttackable}
              isAzureDragon={false}
              isNaval={isNaval}
              isTurtleShip={isTurtleShip}
              seedIndex={x * 7 + y * 13}
              heroId={unit.heroId}
              terrain={terrain}
              hpRatio={hpRatio}
              showBanner={false}
              bannerLabel={clanBannerChar ?? getUnitBannerLabel(unit)}
              isBoss={unit.isBoss}
              hasActed={unitHasActedVisual}
              isSelected={isUnitFocused}
              compact={compact && !compactLandscape && !forcedLandscape}
            />
          </div>
        );

        /* TACTICAL RPG PORTRAIT CARD — Metallic Beveled Frame, Rim Light, Element Gem & Dual HP/SP Gauges */
        const outerBorderColor = isUnitFocused
          ? 'border-[#FDE047]'
          : masterBuffInfo?.isActiveBuff
          ? 'border-[#F2C14E]'
          : unit.isBoss
          ? 'border-[#E8A844]'
          : isAllyUnit
          ? 'border-[#7EC6F0]'
          : 'border-[#B8634E]';
        const portraitBg = isCutoutPortrait
          ? 'radial-gradient(circle at 52% 28%, #546F84 0%, #243544 58%, #10181F 100%)'
          : isAllyUnit
          ? 'radial-gradient(circle at 50% 24%, #203444 0%, #101A22 100%)'
          : 'radial-gradient(circle at 50% 24%, #3D201D 0%, #180E0D 100%)';
        const troopBadgeTitle = `병종 착용: ${
          hasSpecialRegiment
            ? `${SPECIAL_REGIMENT_MAP[unit.specialRegimentId!]?.name ?? ''} Lv.${unit.specialRegimentLevel ?? 1}${
                isHeirloomRegiment ? ' (전승)' : ''
              } · 기본 ${TROOP_CLASSES[unit.troopClass].name}`
            : TROOP_CLASSES[unit.troopClass].name
        }${militiaInfo.militiaHp > 0 ? ` · 의병 +${militiaInfo.militiaHp.toLocaleString()}` : ''}`;

        if (useMountedTokenStyle) {
          return (
            <BattleMountedUnitToken
              unit={unit}
              formationId={unitFormIdForTile}
              isSelected={isUnitFocused}
              isCriticalLow={isCriticalLow}
              isAttackable={isAttackable}
              hasActed={unitHasActedVisual}
              isDenseBoard={isDenseBoard}
              isVeryDenseBoard={isVeryDenseBoard}
              militiaHp={militiaInfo.militiaHp}
              isMilitiaLineage={militiaInfo.isMilitiaLineage}
              unitAnimClass={unitAnimClass}
              suppressOverlayLabel={true}
              terrainSummary={
                hasUnitTerrainMod
                  ? {
                      atkModPct: unitTerrainAtkModPct ?? 0,
                      moveCost: unitTerrainMoveCost ?? tInfo.moveCost,
                      terrainName: tInfo.name,
                    }
                  : null
              }
            />
          );
        }

        return (
          <div
            className={`relative z-[2] flex-1 min-h-0 w-full min-w-0 overflow-hidden flex items-center justify-center ${
              isVeryDenseBoard ? 'p-[0.5px]' : isDenseBoard ? 'p-[1px]' : 'p-[1.5px]'
            } ${unitAnimClass}`}
          >
            <div
              data-testid={isUnitFocused ? 'clicked-unit-name-badge' : undefined}
              data-battle-style="CLASSIC_UNIFIED"
              style={{
                backgroundColor: '#120E0A',
                boxShadow: isUnitFocused
                  ? '0 0 0 1.5px rgba(253,224,71,0.95), 0 4px 12px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,248,214,0.4)'
                  : masterBuffInfo?.isActiveBuff
                  ? '0 0 10px rgba(242,193,78,0.44), 0 3px 9px rgba(0,0,0,0.72), inset 0 1px 0 rgba(255,244,196,0.34)'
                  : '0 3px 8px rgba(0,0,0,0.68), inset 0 1px 0 rgba(255,244,218,0.22)',
              }}
              className={`relative w-full h-full max-w-[184px] mx-auto rounded-[6px] overflow-hidden border-[1.5px] ${outerBorderColor} flex flex-col justify-end transition-[opacity,filter] duration-150 ${
                showReadyGlow ? 'anim-unit-ready-glow' : ''
              } ${unitHasActedVisual ? 'opacity-72 grayscale-[0.32]' : ''}`}
            >
              {/* Filigree corner studs on Boss / Master / Heirloom RPG cards */}
              {isHighOrMaster && !isVeryDenseBoard && (
                <>
                  <span aria-hidden="true" className="pointer-events-none absolute top-[1px] left-[1px] w-[4px] h-[4px] z-[15] border-t border-l border-[#FFF2B2]/85 rounded-tl-[2px]" />
                  <span aria-hidden="true" className="pointer-events-none absolute top-[1px] right-[1px] w-[4px] h-[4px] z-[15] border-t border-r border-[#FFF2B2]/85 rounded-tr-[2px]" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-[1px] left-[1px] w-[4px] h-[4px] z-[15] border-b border-l border-[#F5C963]/80 rounded-bl-[2px]" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-[1px] right-[1px] w-[4px] h-[4px] z-[15] border-b border-r border-[#F5C963]/80 rounded-br-[2px]" />
                </>
              )}

              {/* FULL-BLEED PORTRAIT BODY — Face & bust take center stage right above the HP/SP footer */}
              <div
                className="relative flex-1 min-h-0 w-full overflow-hidden"
                style={{ background: portraitBg }}
              >
                {unit.portraitUrl ? (
                  <SmartImg
                    src={unit.portraitUrl}
                    alt={unit.name}
                    loading="eager"
                    decoding="async"
                    className={
                      isCutoutPortrait
                        ? `pointer-events-none absolute inset-0 w-full h-full object-contain object-bottom scale-[1.08] ${
                            isAllyUnit ? 'contrast-[1.07] saturate-[1.12]' : ''
                          }`
                        : `pointer-events-none absolute inset-0 w-full h-full object-cover object-[50%_18%] ${
                            isAllyUnit ? 'contrast-[1.07] saturate-[1.12]' : ''
                          }`
                    }
                    style={isCutoutPortrait ? undefined : getPortraitImgStyle(unit.portraitUrl, 'square')}
                  />
                ) : (
                  renderPortraitFallback()
                )}

                {/* Dynamic Action Rim-Light Sheen for Ally Hero Cards */}
                {isAllyUnit && !isVeryDenseBoard && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 82% 18%, rgba(253,224,71,0.14) 0%, transparent 42%), radial-gradient(circle at 18% 72%, rgba(96,165,250,0.14) 0%, transparent 45%)',
                    }}
                  />
                )}

                {/* Soft rim-light portrait vignette + top/bottom legibility fades (keeps center face crystal clear) */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[30%]"
                  style={{
                    background: isAllyUnit
                      ? 'linear-gradient(180deg, rgba(10, 24, 38, 0.88) 0%, rgba(10, 24, 38, 0.36) 58%, transparent 100%)'
                      : 'linear-gradient(180deg, rgba(46, 12, 10, 0.88) 0%, rgba(46, 12, 10, 0.36) 58%, transparent 100%)',
                  }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%]"
                  style={{
                    background: 'linear-gradient(180deg, transparent 0%, rgba(10, 8, 6, 0.86) 100%)',
                  }}
                />

                {/* Slim Floating Nameplate Bar (transparent gradient — never crops the hero's head) */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-[13] flex items-center justify-between gap-[2px] px-[3px] pt-[2px] pb-[1px] leading-none">
                  <div className="flex items-center gap-[2.5px] min-w-0">
                    <span
                      className="inline-flex items-center justify-center shrink-0 w-[13px] h-[13px] rounded-full text-[7px] font-black border border-[#F3DFA8]/90 shadow"
                      style={{
                        background: `radial-gradient(circle at 35% 30%, ${crestBg} 0%, #0E0C0A 130%)`,
                        color: crestText,
                      }}
                    >
                      {crestLabel}
                    </span>
                    <span
                      className={`truncate font-black tracking-tight text-[#FFF9EC] ${
                        isVeryDenseBoard ? 'text-[7.5px]' : isDenseBoard ? 'text-[8.8px]' : 'text-[10.5px]'
                      }`}
                      style={{ textShadow: '0 1px 3px rgba(0,0,0,0.98), 0 0 6px rgba(0,0,0,0.85)' }}
                    >
                      {unit.isBoss ? `♛${unit.name}` : unit.name}
                    </span>
                  </div>
                  {!isVeryDenseBoard && (
                    <span
                      title={`레벨 ${unit.level} · 장소: ${TERRAIN_INFO[terrain].name}`}
                      className={`shrink-0 px-[2.5px] py-[1px] rounded-[2px] font-mono-num font-black leading-none border ${
                        isHighOrMaster
                          ? 'bg-[#3D2B10]/92 border-[#E8B84A]/85 text-[#FFE899]'
                          : 'bg-[#10141A]/82 border-[#8CA0B4]/65 text-[#F1F5F9]'
                      }`}
                      style={{ fontSize: isDenseBoard ? '5.8px' : '6.6px' }}
                    >
                      Lv.{unit.level}
                    </span>
                  )}
                </div>

                {/* Edge-hugging micro-badges below top name so the hero's face remains completely clear */}
                {!isVeryDenseBoard && (
                  <div className="pointer-events-none absolute top-[17px] left-[2.5px] z-[11] flex flex-col gap-[1.5px] leading-none">
                    {troopLabel && (
                      <span
                        data-testid="tile-troop-badge"
                        title={troopBadgeTitle}
                        className={`inline-flex items-center gap-[1px] px-[2.5px] py-[1px] rounded-[2px] font-bold whitespace-nowrap border shadow-sm ${
                          isHeirloomRegiment
                            ? 'bg-[#5B2012]/92 border-[#F8CA62] text-[#FFF3C9]'
                            : hasSpecialRegiment
                            ? 'bg-[#361D14]/88 border-[#DC9E58]/85 text-[#FDE8BD]'
                            : 'bg-[#12161C]/82 border-[#8C7B5C]/70 text-[#F4E7CC]'
                        }`}
                        style={{ fontSize: isDenseBoard ? '5.8px' : '6.8px' }}
                      >
                        {hasSpecialRegiment && <span className="text-[#FDE047]">⚔</span>}
                        {troopLabel}
                        {hasSpecialRegiment && !isDenseBoard && (
                          <span className="font-mono-num text-[#FCD34D] opacity-95">
                            {unit.specialRegimentLevel ?? 1}
                          </span>
                        )}
                      </span>
                    )}
                    <span
                      title={`진형: ${FORMATIONS[unitFormIdForTile].name}`}
                      className="inline-flex items-center gap-[1px] px-[2.5px] py-[1px] rounded-[2px] bg-[#102230]/86 border border-[#72A2C4]/75 text-[#E0F2FE] font-bold whitespace-nowrap"
                      style={{ fontSize: isDenseBoard ? '5.6px' : '6.4px' }}
                    >
                      <FormationShapeIcon formationId={unitFormIdForTile} active className="w-2 h-2 shrink-0" />
                      {formLabel}
                    </span>
                  </div>
                )}

                {/* Top-right Radiant Master General Buff Crest (명장 버프) */}
                {masterBuffInfo && !isVeryDenseBoard && (
                  <div
                    data-testid="tile-master-buff-badge"
                    title={masterBuffInfo.tooltip}
                    className="pointer-events-none absolute top-[17px] right-[2.5px] z-[11] leading-none"
                  >
                    <span
                      className={`inline-flex items-center gap-[1px] px-[2.5px] py-[1px] rounded-[2px] border font-black whitespace-nowrap shadow ${
                        masterBuffInfo.isActiveBuff
                          ? 'bg-gradient-to-b from-[#8A5710]/94 to-[#4E2E06]/94 border-[#FDE047] text-[#FFF8D2]'
                          : 'bg-[#2C2111]/88 border-[#D4A853]/80 text-[#F6DF9C]'
                      }`}
                      style={{ fontSize: isDenseBoard ? '5.8px' : '6.6px' }}
                    >
                      ★{masterBuffInfo.shortLabel}
                    </span>
                  </div>
                )}

                {/* Right-bottom Glowing Element Gem Orb */}
                {!isVeryDenseBoard && (
                  <span
                    aria-hidden="true"
                    title={`오행 속성: ${elemInfo.name}(${elemInfo.hanja})`}
                    className="pointer-events-none absolute right-[2.5px] bottom-[2.5px] z-[12] inline-flex items-center justify-center rounded-full border border-[#FFF7E0]/85 font-black text-white leading-none shadow"
                    style={{
                      width: isDenseBoard ? '11px' : '13px',
                      height: isDenseBoard ? '11px' : '13px',
                      fontSize: isDenseBoard ? '6px' : '7px',
                      background: `radial-gradient(circle at 35% 30%, ${elemInfo.color} 0%, #0D0B09 125%)`,
                      boxShadow: `0 0 6px ${elemInfo.color}99`,
                    }}
                  >
                    {elemInfo.name}
                  </span>
                )}

                {/* Lower Buff Micro-Row (padded right so it clears Element Gem Orb) */}
                {visibleBuffs.length > 0 && (
                  <div
                    data-testid="tile-buff-strip"
                    title={allBuffTitle ?? statusSummaryTitle}
                    className={`pointer-events-none absolute left-[2px] bottom-[2px] z-[11] flex flex-wrap items-center gap-[1.5px] leading-none ${
                      isVeryDenseBoard ? 'right-[2px] justify-center' : 'right-[17px] justify-start'
                    }`}
                  >
                    {visibleBuffs.map((chip) => (
                      <span
                        key={chip.key}
                        data-testid={chip.tone === 'BUFF' || chip.tone === 'DEBUFF' ? 'tile-status-badge' : undefined}
                        title={chip.title}
                        className={`inline-flex items-center px-[2px] py-[1px] rounded-[2px] border font-bold whitespace-nowrap ${getBuffChipClasses(chip.tone)}`}
                        style={{ fontSize: isVeryDenseBoard ? '5.4px' : isDenseBoard ? '6px' : '6.6px' }}
                      >
                        {chip.label}
                      </span>
                    ))}
                    {hiddenBuffCount > 0 && (
                      <span
                        title={allBuffTitle}
                        className="inline-flex items-center px-[2px] py-[1px] rounded-[2px] bg-[#1A140E]/92 border border-[#9E8254]/75 text-[#FDE68A] font-mono-num font-bold whitespace-nowrap"
                        style={{ fontSize: isDenseBoard ? '5.6px' : '6.2px' }}
                      >
                        +{hiddenBuffCount}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Slim High-Contrast RPG Dual-Gauge Footer: 병력 + (conditional 의병+N) + HP + HP/SP Bars */}
              <div
                title={`기본 병력 ${militiaInfo.baseHp.toLocaleString()}${
                  militiaInfo.militiaHp > 0
                    ? ` + 의병(${militiaInfo.sourceLabel}) +${militiaInfo.militiaHp.toLocaleString()}`
                    : ''
                } = 총 최대 ${unit.stats.maxHp.toLocaleString()} · 기력 ${unit.sp}/${unit.stats.maxSp}`}
                className="relative z-[12] shrink-0 bg-gradient-to-b from-[#17120C] to-[#0D0A07] border-t border-[#B89452]/90 px-[4px] pt-[2px] pb-[2px] space-y-[1.5px] leading-none"
              >
                <div className="flex items-center justify-between gap-[2px]">
                  <div className="flex items-center gap-[2.5px] min-w-0">
                    <span
                      className="font-black text-[#F2DFB4] shrink-0 tracking-tight"
                      style={{
                        fontSize: isVeryDenseBoard ? '7.2px' : isDenseBoard ? '8.2px' : '9.5px',
                        textShadow: '0 1px 1px rgba(0,0,0,0.95)',
                      }}
                    >
                      병력
                    </span>
                    {militiaInfo.militiaHp > 0 && !isVeryDenseBoard && (
                      <span
                        data-testid="tile-militia-badge"
                        className={`inline-flex items-center px-[2.5px] py-[1px] rounded-[2px] font-mono-num font-bold whitespace-nowrap border ${
                          militiaInfo.isMilitiaLineage
                            ? 'bg-[#133829] border-[#4ADE80]/85 text-[#C2FCD6]'
                            : 'bg-[#2C2111] border-[#D8AC52]/80 text-[#FDE896]'
                        }`}
                        style={{ fontSize: isDenseBoard ? '5.8px' : '6.8px' }}
                      >
                        의병+{militiaInfo.militiaHp}
                      </span>
                    )}
                  </div>
                  <span
                    data-testid="tile-hp-number"
                    className={`font-mono-num font-black tabular-nums shrink-0 ${
                      isCriticalLow ? 'text-[#FF9E91]' : hpRatio <= 0.6 ? 'text-[#FDE68A]' : 'text-[#FFFFFF]'
                    } ${isVeryDenseBoard ? 'text-[8.8px]' : isDenseBoard ? 'text-[10px]' : 'text-[12px]'}`}
                    style={{ textShadow: '0 1px 2px rgba(0,0,0,0.98)' }}
                  >
                    {unit.hp.toLocaleString()}
                  </span>
                </div>
                {/* Thick Dual-Segment HP Bar */}
                <div className="relative h-[5px] w-full rounded-[1.5px] bg-[#070504] border border-[#6E5636] overflow-hidden">
                  <span
                    className="block w-full h-full origin-left"
                    style={{ transform: `scaleX(${Math.max(0.03, hpRatio)})`, background: hpBarColor }}
                  />
                  {/* Subtle top specular gloss */}
                  <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-white/22" />
                  {militiaSegPct > 0 && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 bottom-0 right-0 border-l border-[#FFF5C8]/85"
                      style={{
                        width: `${militiaSegPct}%`,
                        backgroundColor: militiaInfo.isMilitiaLineage
                          ? 'rgba(74, 222, 128, 0.34)'
                          : 'rgba(250, 204, 21, 0.30)',
                      }}
                    />
                  )}
                </div>
                {/* Thin Cyan SP / 기력 Gauge */}
                <div className="relative h-[2.5px] w-full rounded-[1px] bg-[#070B10] border border-[#2C4759]/80 overflow-hidden">
                  <span
                    className="block w-full h-full origin-left"
                    style={{
                      transform: `scaleX(${Math.max(0, spRatio)})`,
                      background: 'linear-gradient(90deg, #0284C7 0%, #38BDF8 65%, #BAE6FD 100%)',
                    }}
                  />
                </div>
              </div>
            </div>

            {isAttackable && (
              <div className="pointer-events-none absolute top-[2px] left-1/2 -translate-x-1/2 z-[17] px-1.5 py-[1px] rounded-[2px] bg-[#8C1D16]/96 border border-[#FCA5A5]/90 font-bold text-[8px] text-[#FFE8E8] leading-none shadow">
                공격
              </div>
            )}
          </div>
        );
      })() : (
        <div
          className={`relative z-[2] w-full h-full min-w-0 flex items-center justify-center ${
            compact ? 'text-[8px]' : 'text-[10px]'
          } font-mono-num leading-none`}
        >
          {isReachable ? null : isEnemyDirectRange ? (
            <span className="inline-block max-w-full truncate px-1 py-0.5 rounded bg-[#7A1D16]/88 font-sans font-bold text-[#FFE4E6]">사거리</span>
          ) : isEnemyMoveThreat ? (
            <span className="inline-block max-w-full truncate px-1 py-0.5 rounded bg-[#8C450E]/86 font-sans font-bold text-[#FEF3C7]">위협</span>
          ) : isEnemyMoveOnly ? (
            <span className="inline-block max-w-full truncate px-1 py-0.5 rounded bg-[#334155]/88 font-sans font-bold text-[#F8FAFC]">적이동</span>
          ) : isGlobalThreat ? (
            <span className="inline-block max-w-full truncate px-1 py-0.5 rounded bg-[#7F1D1D]/82 font-sans font-bold text-[#FEE2E2]">위험</span>
          ) : isBossDangerTile ? (
            <span className="inline-block max-w-full truncate px-1 py-0.5 rounded bg-[#7C2D12]/84 font-sans font-bold text-[#FFEDD5]">보스예고</span>
          ) : null}
        </div>
      )}

      {/* Immediate Multi-Layered Impact Shockwave, Blade Slash & Quilt Patch Shard Burst on Hit */}
      {hitKind && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[22] flex items-center justify-center overflow-visible">
          {/* Bright Core Impact Flash */}
          <span
            className="anim-quilt-hit-flash absolute rounded-full"
            style={{
              width: hitKind === 'CRIT' ? '56px' : '38px',
              height: hitKind === 'CRIT' ? '56px' : '38px',
              background:
                hitKind === 'CRIT'
                  ? 'radial-gradient(circle, rgba(255,253,235,0.82) 0%, rgba(250,204,21,0.48) 48%, transparent 78%)'
                  : 'radial-gradient(circle, rgba(255,248,235,0.72) 0%, rgba(248,113,113,0.38) 50%, transparent 78%)',
            }}
          />

          {/* Primary Inner Shockwave Ring */}
          <span
            className={`anim-battle-impact-ring absolute rounded-full border-2 ${
              hitKind === 'CRIT' ? 'w-12 h-12 border-[#FCA5A5] bg-[#DC2626]/28' : 'w-9 h-9 border-[#FFFFFF]/90 bg-[#F87171]/20'
            }`}
          />

          {/* Secondary Dashed Quilt-Stitched Outer Ripple */}
          <span
            className={`anim-quilt-shockwave-outer absolute rounded-full border-2 border-dashed ${
              hitKind === 'CRIT' ? 'w-14 h-14 border-[#FFE4E6]/90' : 'w-11 h-11 border-[#FDBA74]/85'
            }`}
          />

          {/* Crisp Diagonal Blade Slash Arc (Crossed Double X-Slash on CRIT) */}
          <span
            className="anim-quilt-slash-cut absolute rounded-full"
            style={{
              width: hitKind === 'CRIT' ? '74px' : '54px',
              height: hitKind === 'CRIT' ? '5px' : '3.5px',
              background:
                hitKind === 'CRIT'
                  ? 'linear-gradient(90deg, transparent 0%, #FDE047 22%, #FFFFFF 50%, #FDE047 78%, transparent 100%)'
                  : 'linear-gradient(90deg, transparent 0%, #FDBA74 22%, #FFFFFF 50%, #FDBA74 78%, transparent 100%)',
              ['--slash-angle' as string]: '-36deg',
            }}
          />
          {hitKind === 'CRIT' && (
            <span
              className="anim-quilt-slash-cut absolute rounded-full"
              style={{
                width: '68px',
                height: '4.5px',
                background: 'linear-gradient(90deg, transparent 0%, #FB7185 22%, #FFFBEB 50%, #FDE047 78%, transparent 100%)',
                animationDelay: '55ms',
                ['--slash-angle' as string]: '36deg',
              }}
            />
          )}

          {/* Diamond Quilt Patch Shards Bursting Outward */}
          {(hitKind === 'CRIT'
            ? [
                ['34px', '-30px', '#FEF08A'],
                ['-34px', '-26px', '#FB923C'],
                ['36px', '26px', '#FDE047'],
                ['-32px', '28px', '#FDA4AF'],
                ['0px', '-40px', '#FFFBEB'],
                ['42px', '0px', '#FACC15'],
                ['-42px', '0px', '#F59E0B'],
                ['0px', '36px', '#FDE68A'],
              ]
            : [
                ['24px', '-22px', '#FDE68A'],
                ['-24px', '-18px', '#FDBA74'],
                ['26px', '18px', '#FCA5A5'],
                ['-22px', '20px', '#FFFBEB'],
              ]
          ).map(([sx, sy, col], qIdx) => (
            <span
              key={`shard-${qIdx}`}
              className={`anim-quilt-patch-burst absolute border border-[#451a03]/80 ${
                hitKind === 'CRIT' ? 'w-2.5 h-2.5' : 'w-2 h-2'
              }`}
              style={{
                backgroundColor: col,
                animationDelay: `${qIdx * 18}ms`,
                ['--shard-x' as string]: sx,
                ['--shard-y' as string]: sy,
              }}
            />
          ))}

          {/* Fine Spark Particles */}
          {(hitKind === 'CRIT'
            ? [
                '28px,-24px',
                '-28px,-22px',
                '30px,20px',
                '-26px,22px',
                '0px,-34px',
                '34px,0px',
                '0px,30px',
                '-34px,0px',
              ]
            : ['18px,-18px', '-19px,-15px', '20px,14px', '-16px,17px']
          ).map((vec, sIdx) => {
            const [sx, sy] = vec.split(',');
            return (
              <span
                key={sIdx}
                className={`anim-battle-spark absolute rounded-full ${
                  hitKind === 'CRIT' ? 'w-2 h-2' : 'w-1.5 h-1.5'
                }`}
                style={{
                  backgroundColor:
                    hitKind === 'CRIT'
                      ? sIdx % 2 === 0
                        ? '#FFFBEB'
                        : '#FDE047'
                      : '#FDBA74',
                  ['--spark-x' as string]: sx,
                  ['--spark-y' as string]: sy,
                }}
              />
            );
          })}
        </div>
      )}

      {/* Troop-Specific / Skill / Arrow / Crit / Element Cell VFX Overlays */}
      {cellVfxList && cellVfxList.length > 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20 overflow-visible">
          {cellVfxList.map((v) => (
            <CellVfxRenderer key={v.id} v={v} />
          ))}
        </div>
      )}

      {/* Floating Damage / Heal / Crit Popups */}
      {cellPopups && cellPopups.length > 0 && (
        <div className="pointer-events-none absolute inset-x-0 -top-1 flex flex-col items-center z-30">
          {cellPopups.slice(-2).map((p) => {
            const match = p.text.match(/^([^\d↓↑+-]+)\s*([↓↑+-].+)$/);
            const isCritTone = p.tone === 'CRIT';
            return (
              <span
                key={p.id}
                className={`font-mono-num font-black whitespace-nowrap leading-none ${
                  isCritTone
                    ? 'text-[13px] @2xl:text-[14px] anim-battle-crit-float px-1 py-[1px] rounded bg-[#3B0D09]/88 border border-[#FCA5A5]/80'
                    : 'text-[11px] anim-battle-float'
                }`}
                style={{
                  textShadow: '0 1px 2px #000',
                }}
              >
                {match ? (
                  <>
                    <span
                      className="mr-0.5"
                      style={{
                        color:
                          p.tone === 'HEAL'
                            ? '#FFF6C8'
                            : isCritTone
                            ? '#FDE047'
                            : '#BCEBFF',
                        textShadow: '0 1px 2px #000',
                      }}
                    >
                      {isCritTone ? `치명! ${match[1].trim()}` : match[1].trim()}
                    </span>
                    <span
                      style={{
                        color:
                          p.tone === 'HEAL'
                            ? '#45F257'
                            : isCritTone
                            ? '#FF5722'
                            : p.tone === 'DAMAGE'
                            ? '#FF3B2F'
                            : '#93C5FD',
                      }}
                    >
                      {match[2]}
                    </span>
                  </>
                ) : (
                  <span
                    className={
                      isCritTone
                        ? 'text-[#FACC15]'
                        : p.tone === 'HEAL'
                        ? 'text-[#45F257]'
                        : p.tone === 'DAMAGE'
                        ? 'text-[#FF3B2F]'
                        : 'text-[#93C5FD]'
                    }
                  >
                    {p.text}
                  </span>
                )}
              </span>
            );
          })}
        </div>
      )}
    </button>
  );
}, areBattleGridCellPropsEqual);

export const BattleView: React.FC<BattleViewProps> = ({
  mission,
  formationId,
  formationLevel = 1,
  formationLevels,
  formationSlots,
  deployedIds,
  roster,
  inventory,
  buildings,
  activeCitadelEdicts = [],
  bonds,
  specialRegiments = {},
  strategicFlags = {},
  warArts = {},
  commandSeals = {},
  masterEmblems = {},
  specialTalismans = {},
  sacredRelics,
  masterTreasures = [],
  equippedMasterTreasures = {},
  horses = [],
  citadelGovernance,
  citadelReadinessStance = 'NORMAL_GARRISON',
  activeCitadelStratagemOp = null,
  rpgTraitLevels,
  heroStatShopLevels,
  familyUnionBonuses,
  unifiedCollectionBonuses,
  activeTrainingSupplyId = null,
  formationWeaponLevels,
  formationWeaponGeuksal,
  formationGrades,
  diplomacyBonuses,
  expeditionRationMode = 'STANDARD',
  food = 999,
  threeExcellencies,
  formationDoctrineStates,
  trainingGlobalUnlocks,
  unlockedFormations,
  nationalPolicyId,
  nationalMilitary,
  paladinSanctuary,
  destinySoul,
  legendarySecretArts,
  onRecordSecretArtActivation,
  pets,
  jinhaeChangryongUpgraded = false,
  compact = false,
  compactLandscape = false,
  forcedLandscape = true,
  isStageRotated = false,
  onToggleForcedLandscape,
  onFinishBattle,
  onRetreat,
}) => {
  const { inspectHero, inspectEnemy, inspectItem, inspectGeneric } = useDetailInspect();
  const battleScope: 'TRAINING' | 'GLOBAL' = mission.isTrainingBattlefield ? 'TRAINING' : 'GLOBAL';
  const allowRpgTraits =
    battleScope === 'TRAINING' || Boolean(trainingGlobalUnlocks?.rpgTraitsGlobal);
  const rpgTraitTotals = useMemo(
    () => getArmyRpgTraitTotals(allowRpgTraits ? rpgTraitLevels : undefined),
    [allowRpgTraits, rpgTraitLevels]
  );
  const activeTrainingBuff = mission.trainingBattlefieldBuffId
    ? TRAINING_BATTLEFIELD_BUFFS[mission.trainingBattlefieldBuffId]
    : null;
  const activeSupplyDef = activeTrainingSupplyId
    ? TRAINING_SUPPLIES[activeTrainingSupplyId]
    : null;
  const [openWorldBiome] = useState<OpenWorldBiome>(() =>
    pickRandomOpenWorldBiome(mission.tiles)
  );
  const [puyangMeta] = useState<PuyangMapMeta>(() => buildPuyangMapMeta(PUYANG_COLS, PUYANG_ROWS));
  const [useMountedTokenStyle, setUseMountedTokenStyle] = useState<boolean>(true);
  const [showPuyangMinimap, setShowPuyangMinimap] = useState<boolean>(true);
  const puyangInitCameraDoneRef = useRef(false);
  const [allySpawnRemaining, setAllySpawnRemaining] = useState<number>(() =>
    openWorldBiome === 'PUYANG' ? Math.max(1, formationSlots.length || deployedIds.length || 6) : 0
  );
  const [enemySpawnRemaining, setEnemySpawnRemaining] = useState<number>(() =>
    openWorldBiome === 'PUYANG' ? Math.max(1, mission.enemies.length || 6) : 0
  );
  // Wave 2 random outer enemy reinforcement timing (4~8 days/turns) & state
  const [wave2DaysLeft, setWave2DaysLeft] = useState<number>(() =>
    openWorldBiome === 'PUYANG' ? 4 + Math.floor(Math.random() * 5) : 0
  );
  const [wave2SpawnRect, setWave2SpawnRect] = useState<WorldRect | null>(null);
  const [wave2SpawnRemaining, setWave2SpawnRemaining] = useState<number>(0);
  const [wave2Spawned, setWave2Spawned] = useState<boolean>(false);
  const [activeSkillBanner, setActiveSkillBanner] = useState<string | null>(null);
  const skillBannerTimerRef = useRef<number | null>(null);
  const triggerSkillActiveBanner = useCallback((label = '스킬 발동중...') => {
    setActiveSkillBanner(label);
    if (skillBannerTimerRef.current !== null) {
      window.clearTimeout(skillBannerTimerRef.current);
    }
    skillBannerTimerRef.current = window.setTimeout(() => {
      skillBannerTimerRef.current = null;
      setActiveSkillBanner(null);
    }, 1700);
  }, []);
  const [tiles, setTiles] = useState<TerrainType[][]>(() =>
    openWorldBiome === 'PUYANG'
      ? puyangMeta.tiles.map((row) => [...row])
      : syncTilesToOpenWorldBiome(expandMissionTilesByTwoRows(mission.tiles), openWorldBiome)
  );
  const [fireTileTimers, setFireTileTimers] = useState<Record<string, number>>({});
  const originalTilesRef = useRef<Record<string, TerrainType>>({});
  const fireTileTimersRef = useRef<Record<string, number>>({});
  fireTileTimersRef.current = fireTileTimers;

  const igniteSingleTile = (
    nextTiles: TerrainType[][],
    tx: number,
    ty: number,
    weather: WeatherType = currentWeatherRef.current
  ): boolean => {
    const cur = nextTiles[ty]?.[tx];
    if (!cur || cur === 'RIVER' || cur === 'WATERSIDE' || cur === 'SWAMP' || cur === 'FORTRESS') return false;
    const key = `${tx},${ty}`;
    if (cur !== 'SCORCHED') {
      originalTilesRef.current[key] = cur;
    }
    const baseTurns = weather === 'WIND' ? 4 : weather === 'RAIN' || weather === 'SNOW' ? 2 : 3;
    const forestBonus = originalTilesRef.current[key] === 'FOREST' ? 1 : 0;
    const duration = Math.min(5, baseTurns + forestBonus);
    nextTiles[ty][tx] = 'SCORCHED';
    const nextTimers = { ...fireTileTimersRef.current, [key]: duration };
    fireTileTimersRef.current = nextTimers;
    setFireTileTimers(nextTimers);
    return true;
  };
  const rows = tiles.length || 5;
  const cols = tiles[0]?.length ?? 8;
  const gridCells = useMemo(
    () =>
      Array.from({ length: rows * cols }, (_, idx) => {
        const x = idx % cols;
        const y = Math.floor(idx / cols);
        return { x, y, tileKey: `${x},${y}` };
      }),
    [cols, rows]
  );
  const enemyFormationId: FormationId = mission.enemyFormationId ?? 'SQUARE';
  const enemyFormationLv = Math.min(5, Math.max(1, Math.ceil(mission.difficulty / 2)));
  const getDocLv = (fid: FormationId) => formationLevels?.[fid] ?? formationLevel;
  const readinessStanceDef = useMemo(
    () => getCitadelReadinessStanceDef(citadelReadinessStance),
    [citadelReadinessStance]
  );
  const stratagemEval = useMemo(() => {
    const strategistHero = citadelGovernance?.councilStrategistId
      ? roster[citadelGovernance.councilStrategistId]
      : undefined;
    return computeCitadelStratagemOpBonus({
      opId: activeCitadelStratagemOp,
      strategistHero,
      buildings,
    });
  }, [activeCitadelStratagemOp, citadelGovernance?.councilStrategistId, roster, buildings]);
  const castleBuffs = useMemo(
    () =>
      getCastleGlobalBuffs(buildings, {
        ...(citadelGovernance ?? {}),
        threeExcellencies: threeExcellencies ?? citadelGovernance?.threeExcellencies,
        readinessStanceId: citadelReadinessStance,
      }),
    [buildings, citadelGovernance, citadelReadinessStance, threeExcellencies]
  );
  const strategyDebuffMitigation = useMemo(
    () => getStrategyDebuffMitigation(citadelGovernance?.strategyTechLevels),
    [citadelGovernance?.strategyTechLevels]
  );
  const edictSet = useMemo(() => new Set(activeCitadelEdicts), [activeCitadelEdicts]);

  const activeHeroIds = useMemo(() => {
    const rawIds =
      formationSlots.length > 0
        ? formationSlots.slice(0, MAX_DEPLOY_UNITS).map((s) => s.heroId)
        : deployedIds.slice(0, MAX_DEPLOY_UNITS);
    return rawIds.filter((id) => Boolean(roster[id] && HERO_TEMPLATES[id]));
  }, [formationSlots, deployedIds, roster]);

  const squadSynergies = useMemo(() => getSquadSynergySummary(activeHeroIds), [activeHeroIds]);
  const squadSynergyTotals = useMemo(
    () => ({
      atkPct: squadSynergies.reduce((acc, s) => acc + s.atkPct, 0),
      magPct: squadSynergies.reduce((acc, s) => acc + s.magPct, 0),
      defPct: squadSynergies.reduce((acc, s) => acc + s.defPct, 0),
      hpPct: squadSynergies.reduce((acc, s) => acc + s.hpPct, 0),
      startSp: squadSynergies.reduce((acc, s) => acc + s.startSp, 0),
      crit: squadSynergies.reduce((acc, s) => acc + s.critBonus, 0),
    }),
    [squadSynergies]
  );
  const colEval = useMemo(() => evaluateCollections(roster, inventory), [roster, inventory]);
  const activePetBonuses = useMemo(() => computeActivePetBonuses(pets), [pets]);
  const campaignMods = useMemo(() => computeCampaignModifiers(loadCampaignTactics()), []);
  const destinySoulStatuses = useMemo(
    () =>
      evaluateAllDestinySoulPairs({
        roster,
        deployedIds: activeHeroIds,
        bonds,
        soulState: destinySoul,
        inventory,
      }),
    [roster, activeHeroIds, bonds, destinySoul, inventory]
  );
  const anyDestinySoulActive = useMemo(
    () => destinySoulStatuses.some((s) => s.isResonanceActive),
    [destinySoulStatuses]
  );
  const activeDestinyTierDef = useMemo(
    () => destinySoulStatuses.find((s) => s.isResonanceActive)?.tierDef,
    [destinySoulStatuses]
  );
  const destinySoulSavedRef = useRef<Set<string>>(new Set());

  // Initialize battle units
  const [units, setUnits] = useState<BattleUnit[]>(() => {
    const initRows = openWorldBiome === 'PUYANG' ? puyangMeta.rows : (mission.tiles.length || 5) + 2;
    const initCols = openWorldBiome === 'PUYANG' ? puyangMeta.cols : mission.tiles[0]?.length ?? 8;
    const slotsToSpawnRaw: FormationSlot[] =
      formationSlots.length > 0
        ? formationSlots.slice(0, MAX_DEPLOY_UNITS)
        : deployedIds.slice(0, MAX_DEPLOY_UNITS).map((hid, idx) => ({
            heroId: hid,
            row: idx < 10 ? 'FRONT' : 'BACK',
            lane: idx % 10,
          }));
    const slotsToSpawn = slotsToSpawnRaw.filter((s) => Boolean(roster[s.heroId] && HERO_TEMPLATES[s.heroId]));
    const spawnPositions =
      openWorldBiome === 'PUYANG'
        ? resolvePuyangSpawnPositions({
            meta: puyangMeta,
            allyCount: slotsToSpawn.length,
            enemies: mission.enemies,
          })
        : resolveBattleSpawnPositions({
            allySlots: slotsToSpawn,
            enemies: mission.enemies,
            cols: initCols,
            rows: initRows,
          });

    const {
      atkPct: synAtkPct,
      magPct: synMagPct,
      defPct: synDefPct,
      hpPct: synHpPct,
      startSp: synStartSp,
      crit: synCrit,
    } = squadSynergyTotals;

    const hasAuraTeam = slotsToSpawn.some((s) =>
      roster[s.heroId]?.activeTraits.includes('benevolent_aura')
    );

    const allies: BattleUnit[] = slotsToSpawn.map((slot, allyIdx) => {
        const hero = roster[slot.heroId];
        const tpl = HERO_TEMPLATES[slot.heroId];
        const activeTroopClass = getHeroActiveTroopClass(hero, inventory);
        const unitFormId: FormationId = resolveHeroEffectiveFormation(hero);
        const unitDocLv = getDocLv(unitFormId);
        const assignedReg = getHeroAssignedSpecialRegiment(slot.heroId, specialRegiments);
        const assignedFlag = getHeroAssignedStrategicFlag(slot.heroId, strategicFlags);
        const assignedWarArt = getHeroAssignedWarArt(slot.heroId, warArts);
        const assignedSeal = getHeroAssignedCommandSeal(slot.heroId, commandSeals);
        const legionRes = evaluateLegionResonance({
          heroId: slot.heroId,
          specialRegiments,
          strategicFlags,
          warArts,
          commandSeals,
        });
        const assignedHorse = getHeroAssignedHorse(slot.heroId, horses);
        const horseBonuses = getHeroHorseBonuses(assignedHorse, 0, slot.heroId);

        const { core, derived } = calculateHeroCoreAndDerived(hero, inventory, buildings, {
          formationId: unitFormId,
          formationLevel: unitDocLv,
          formationGrades,
          row: slot.row,
          collectionBonuses: colEval.bonuses,
          squadCritBonus: synCrit,
          squadAtkPct: synAtkPct,
          squadMagPct: synMagPct,
          squadDefPct: synDefPct,
          squadHpPct: synHpPct,
          roster,
          bonds,
          deployedIds: activeHeroIds,
          activeCitadelEdicts,
          specialRegiments,
          strategicFlags,
          warArts,
          commandSeals,
          masterTreasures,
          equippedMasterTreasures,
          masterEmblems,
          specialTalismans,
          sacredRelics,
          readinessStanceId: citadelReadinessStance,
          horses,
          citadelGovernance,
          rpgTraitLevels,
          heroStatShopLevels,
          familyUnionBonuses,
          unifiedCollectionBonuses,
          trainingBattlefieldBuffId: mission.trainingBattlefieldBuffId,
          activeTrainingSupplyId: activeTrainingSupplyId ?? undefined,
          formationWeaponLevels,
          formationWeaponGeuksal,
          diplomacyBonuses,
          expeditionRationMode,
          food,
          threeExcellencies,
          formationDoctrineStates,
          battleScope,
          trainingGlobalUnlocks,
          unlockedFormations,
          formationLevels,
          nationalPolicyId,
          nationalMilitary,
          paladinSanctuary,
          destinySoul,
          petBonuses: activePetBonuses,
          jinhaeChangryongUpgraded,
        });
        const matchedPairDef = getDestinySoulPairByHeroId(slot.heroId);
        const matchedSoulStatus = matchedPairDef
          ? destinySoulStatuses.find((s) => s.pairId === matchedPairDef.id)
          : undefined;
        const destinySoulBonus = matchedSoulStatus
          ? computeDestinySoulBattleBonuses({
              status: matchedSoulStatus,
              heroId: slot.heroId,
            })
          : {
              active: false,
              pairRingsActive: false,
              atkPct: 0,
              magPct: 0,
              hpPct: 0,
              defPct: 0,
              spdBonus: 0,
              critRate: 0,
              critDmgPct: 0,
              defPiercePct: 0,
              dmgReductionPct: 0,
              stunResistPct: 0,
              startSp: 0,
              lifestealPct: 0,
            };
        const adjustedDerived = destinySoulBonus.active
          ? {
              ...derived,
              maxHp: Math.max(1, Math.round(derived.maxHp * (1 + destinySoulBonus.hpPct / 100))),
              atk: Math.max(1, Math.round(derived.atk * (1 + destinySoulBonus.atkPct / 100))),
              mag: Math.max(1, Math.round(derived.mag * (1 + destinySoulBonus.magPct / 100))),
              def: Math.max(1, Math.round(derived.def * (1 + destinySoulBonus.defPct / 100))),
              spd: derived.spd + destinySoulBonus.spdBonus,
              critRate: Math.min(derived.critCap, derived.critRate + destinySoulBonus.critRate),
              critDmgPct: (derived.critDmgPct ?? 150) + destinySoulBonus.critDmgPct,
              defPiercePct: (derived.defPiercePct ?? 0) + destinySoulBonus.defPiercePct,
              dmgReductionPct: Math.min(75, (derived.dmgReductionPct ?? 0) + destinySoulBonus.dmgReductionPct),
              stunResistPct: Math.min(90, (derived.stunResistPct ?? 0) + destinySoulBonus.stunResistPct),
              lifestealPct: Math.min(45, destinySoulBonus.lifestealPct ?? 0),
            }
          : derived;
        const paladinBonuses = getPaladinSanctuaryBonuses(paladinSanctuary, slot.heroId);
        const transAwakening = getTranscendentAwakeningBonuses(hero.transcendentAwakening);
        const natMilMods =
          nationalMilitary || nationalPolicyId
            ? getNationalMilitaryCombatModifiers({
                nationalMilitary,
                nationalPolicyId,
                food,
              })
            : null;
        const unitDebuffMitigation = mergeUnitDebuffMitigation({
          base: strategyDebuffMitigation,
          flagState: assignedFlag?.state,
          sealState: assignedSeal?.state,
          transcendentTier: transAwakening.tier,
        });

        const masterEligible = isMasterEligibleHero(slot.heroId);
        const masterSkillId = masterEligible ? getMasterSkillMeta(slot.heroId).id : '';
        const emblemSummary = masterEligible ? getHeroMasterEmblemsSummary(slot.heroId, masterEmblems) : null;
        const talismanTotals = getArmySpecialTalismanTotals(specialTalismans);
        const relicTotals = getArmySacredRelicTotals(sacredRelics);
        const mtEval = masterEligible
          ? evaluateMasterTreasureLoadout(masterTreasures, equippedMasterTreasures)
          : null;
        const gongsunRank = masterEligible ? getGongsunMasterRank(hero) : 0;
        const gongsunSkillLv = masterEligible ? getGongsunMasterSkillLevel(hero) : 0;
        const regimentStartSp = assignedReg?.bonuses.totals.startSp ?? 0;
        const flagStartSpBonus = assignedFlag?.bonuses.totals.startSp ?? 0;
        const warArtStartSpBonus = assignedWarArt?.bonuses.totals.startSp ?? 0;
        const sealStartSpBonus = assignedSeal?.bonuses.totals.startSp ?? 0;
        const masterTreasureStartSp = mtEval?.totals.startSp ?? 0;
        const heroInvMap = buildInventoryMap(inventory);
        const resolveSlotTemplateId = (slotKey: keyof NonNullable<HeroInstance['equippedItems']>) => {
          const instId = hero.equippedItems?.[slotKey];
          return instId ? heroInvMap.get(instId)?.templateId : undefined;
        };
        const equippedTroopTemplateId = resolveSlotTemplateId('TROOP');
        const equippedWeaponTemplateId = resolveSlotTemplateId('WEAPON');
        const equippedArmorTemplateId = resolveSlotTemplateId('ARMOR');
        const equippedHelmetTemplateId = resolveSlotTemplateId('HELMET');
        const equippedGauntletTemplateId = resolveSlotTemplateId('GAUNTLET');
        const equippedBookTemplateId = resolveSlotTemplateId('BOOK');
        const equippedShipTemplateId = resolveSlotTemplateId('SHIP');
        const equippedHorseTemplateId = resolveSlotTemplateId('HORSE');
        const equippedRingTemplateId = resolveSlotTemplateId('RING');
        const equippedFlagTemplateId = resolveSlotTemplateId('FLAG');

        const weaponStartSp =
          equippedWeaponTemplateId === 'wpn_mythic_kunlun_fan'
            ? 20
            : equippedWeaponTemplateId === 'wpn_mythic_qilin_crossbow'
            ? 16
            : equippedWeaponTemplateId === 'wpn_taigong_tome'
            ? 15
            : 0;
        const bookStartSp =
          equippedBookTemplateId === 'bk_mythic_hetu_luoshu'
            ? 20
            : equippedBookTemplateId === 'bk_taiping_yao'
            ? 18
            : 0;
        const helmetStartSp =
          equippedHelmetTemplateId === 'hlm_mythic_dragon_crown'
            ? 16
            : equippedHelmetTemplateId === 'hlm_fengchi_crown'
            ? 12
            : 0;
        const horseTreasureStartSp =
          equippedHorseTemplateId === 'hrs_mythic_chitu_sovereign'
            ? 18
            : equippedHorseTemplateId === 'hrs_mythic_celestial_dragon'
            ? 16
            : equippedHorseTemplateId === 'hrs_feidian_yellow'
            ? 12
            : equippedHorseTemplateId === 'hrs_chitu_redhare'
            ? 10
            : 0;
        const armorStartSp = equippedArmorTemplateId === 'arm_mythic_zhuque_robe' ? 18 : 0;
        const ringStartSp =
          equippedRingTemplateId === 'rng_mythic_taiji'
            ? 18
            : equippedRingTemplateId === 'rng_imperial_dragon_ring'
            ? 14
            : 0;
        const flagStartSp =
          equippedFlagTemplateId === 'flg_mythic_sky_banner'
            ? 16
            : equippedFlagTemplateId === 'flg_han_imperial_banner'
            ? 12
            : equippedFlagTemplateId === 'flg_dragon_standard'
            ? 10
            : 0;
        const stratagemStartSp = activeCitadelStratagemOp === 'COUNTER_INTEL' ? stratagemEval.allyStartSpBonus : 0;
        const guojiaRejuv = evaluateGuojiaRegimentRejuvenation(hero, inventory, specialRegiments);
        const equipSetEval = evaluateEquipmentSetResonance(hero, inventory);
        const startSp = Math.min(
          derived.maxSp,
          50 +
            (hasAuraTeam ? 15 : 0) +
            synStartSp +
            colEval.bonuses.startSp +
            regimentStartSp +
            flagStartSpBonus +
            warArtStartSpBonus +
            sealStartSpBonus +
            legionRes.bonuses.startSp +
            masterTreasureStartSp +
            horseBonuses.startSp +
            weaponStartSp +
            bookStartSp +
            helmetStartSp +
            horseTreasureStartSp +
            armorStartSp +
            ringStartSp +
            flagStartSp +
            equipSetEval.bonuses.startSp +
            readinessStanceDef.startSp +
            Math.round(emblemSummary?.totals.startSp ?? 0) +
            Math.round(talismanTotals?.startSp ?? 0) +
            Math.round(relicTotals?.startSp ?? 0) +
            stratagemStartSp +
            (activeTrainingBuff?.startSpBonus ?? 0) +
            (activeSupplyDef?.startSpBonus ?? 0) +
            (castleBuffs.startSpBonus ?? 0) +
            (diplomacyBonuses?.startSp ?? 0) +
            (edictSet.has('SWIFT_MARCH') ? 25 : 0) +
            (slot.heroId === 'guojia' && gongsunRank >= 2 ? 15 : 0) +
            (slot.heroId === 'suyeonhwa' && gongsunRank >= 2 ? 15 : 0) +
            (guojiaRejuv.active ? 12 : 0) +
            transAwakening.startSp +
            paladinBonuses.startSp +
            destinySoulBonus.startSp +
            (anyDestinySoulActive && activeDestinyTierDef ? activeDestinyTierDef.armyOpeningSp : 0) +
            (natMilMods?.startSp ?? 0) +
            campaignMods.allyStartSpBonus
        );

        const initialStatuses: BattleUnit['statuses'] = [];
        const pushInitStatus = (type: StatusEffectType, turns: number) => {
          if (!initialStatuses.some((s) => s.type === type)) {
            initialStatuses.push({ type, turns });
          }
        };
        if (assignedReg?.def.id === 'cheongju' && assignedReg.bonuses.level >= 10) {
          pushInitStatus('DEF_UP', 2);
        }
        if (assignedReg?.def.id === 'danyang' && assignedReg.bonuses.level >= 10) {
          pushInitStatus('SHIELD', 2);
          pushInitStatus('DEF_UP', 2);
        }
        if (equippedArmorTemplateId === 'arm_mythic_xuanwu_mail') {
          pushInitStatus('SHIELD', 2);
          pushInitStatus('DEF_UP', 2);
        } else if (equippedArmorTemplateId === 'arm_mythic_baihu_plate') {
          pushInitStatus('ATK_UP', 2);
          pushInitStatus('DEF_UP', 2);
        } else if (equippedArmorTemplateId === 'arm_mythic_zhuque_robe') {
          pushInitStatus('SHIELD', 2);
        } else if (
          equippedArmorTemplateId === 'arm_myeonggwang_plate' ||
          equippedArmorTemplateId === 'arm_xuanhuang_sacred_plate'
        ) {
          pushInitStatus('DEF_UP', 2);
        }
        if (paladinBonuses.active) {
          if (paladinBonuses.vowId === 'OATH_GUARDIAN') pushInitStatus('SHIELD', 2);
          else if (paladinBonuses.vowId === 'OATH_RETRIBUTION') pushInitStatus('ATK_UP', 2);
          else if (paladinBonuses.vowId === 'OATH_BULWARK') pushInitStatus('DEF_UP', 2);
        }
        if (citadelReadinessStance === 'IRON_PHALANX') {
          pushInitStatus('DEF_UP', 2);
        }
        if (activeCitadelStratagemOp === 'COUNTER_INTEL') {
          pushInitStatus('SHIELD', 2);
          pushInitStatus('ATK_UP', 2);
        }
        if (campaignMods.allyOpeningShield) pushInitStatus('SHIELD', 2);
        if (campaignMods.allyOpeningAtkUp) pushInitStatus('ATK_UP', 2);
        if (campaignMods.allyOpeningDefUp) pushInitStatus('DEF_UP', 2);
        if (anyDestinySoulActive && activeDestinyTierDef?.armyOpeningBuff) {
          pushInitStatus('ATK_UP', 2);
          pushInitStatus('DEF_UP', 2);
        }

        const equippedItemNames: string[] = [];
        const equippedTemplateIds: string[] = [];
        for (const instId of Object.values(hero.equippedItems)) {
          if (!instId) continue;
          const inv = heroInvMap.get(instId);
          if (!inv) continue;
          equippedTemplateIds.push(inv.templateId);
          const it = ITEM_TEMPLATES[inv.templateId];
          if (it) {
            equippedItemNames.push(it.name);
          }
        }

        const regGrantedSkills = getHeroSpecialRegimentSkillIds(assignedReg?.def.id, slot.heroId);
        const flagGrantedSkills = getHeroStrategicFlagSkillIds(assignedFlag?.def.id);
        const treasureGrantedSkills = getUnitAllTreasureSkillIds({
          equippedWeaponTemplateId,
          equippedArmorTemplateId,
          equippedHelmetTemplateId,
          equippedGauntletTemplateId,
          equippedBookTemplateId,
          equippedShipTemplateId,
          equippedHorseTemplateId,
          equippedRingTemplateId,
          equippedFlagTemplateId,
          equippedTemplateIds,
        });
        const baseGrantedSkills = getHeroActiveBaseSkills(hero);
        const trainingGrantedSkills = getHeroActiveTrainingSkillIdsForScope(hero, battleScope);
        const horseGrantedSkills = getHeroHorseGrantedSkillIds(assignedHorse, slot.heroId);
        const mergedEquippedSkills = [
          ...new Set([
            ...baseGrantedSkills,
            ...hero.equippedSkillIds,
            ...trainingGrantedSkills,
            ...(masterEligible ? [masterSkillId] : []),
            ...regGrantedSkills,
            ...flagGrantedSkills,
            ...treasureGrantedSkills,
            ...horseGrantedSkills,
          ]),
        ];
        const heroSkillLevels = { ...hero.skillLevels };
        if (masterEligible && masterSkillId) {
          heroSkillLevels[masterSkillId] = 1;
        }
        for (const rsid of [
          ...baseGrantedSkills,
          ...trainingGrantedSkills,
          ...regGrantedSkills,
          ...flagGrantedSkills,
          ...treasureGrantedSkills,
          ...horseGrantedSkills,
        ]) {
          if (!heroSkillLevels[rsid]) heroSkillLevels[rsid] = 1;
        }

        return {
          uid: `ally_${slot.heroId}`,
          heroId: slot.heroId,
          name: tpl.name,
          title: tpl.title,
          portraitUrl: resolveHeroPortraitUrl(hero, {
            inventory,
            specialRegiments,
            fallbackUrl: tpl.portraitUrl,
          }),
          team: 'ALLY',
          row: slot.row,
          formationId: unitFormId,
          level: hero.level,
          promotionTier: hero.promotionTier ?? 0,
          gongsunMasterRank: gongsunRank,
          gongsunMasterSkillLevel: gongsunSkillLv,
          sakpungBuffThisTurn: false,
          legendAwakened: gongsunRank >= 8,
          hasLubuCollectionAoe: slot.heroId === 'lubu' && colEval.hasLubuMasterAoe,
          equippedItemNames,
          equippedTroopTemplateId,
          equippedWeaponTemplateId,
          equippedArmorTemplateId,
          equippedHelmetTemplateId,
          equippedGauntletTemplateId,
          equippedBookTemplateId,
          equippedShipTemplateId,
          equippedHorseTemplateId,
          equippedRingTemplateId,
          equippedFlagTemplateId,
          equippedTemplateIds,
          jinhaeChangryongUpgraded: Boolean(
            jinhaeChangryongUpgraded && equippedShipTemplateId === 'shp_jinhae_changryong'
          ),
          affection: hero.affection ?? 0,
          str: core.str,
          int: core.int,
          ldr: core.ldr,
          troopClass: activeTroopClass,
          element: tpl.element,
          elementLevel: hero.elementLevel ?? 1,
          inBattleHealedTotal: 0,
          traits: [...hero.activeTraits],
          stats: adjustedDerived,
          ...(() => {
            const baseStartHp = adjustedDerived.maxHp * (campaignMods.allyStartHpPct / 100);
            const initHp =
              typeof hero.currentTroops === 'number' && Number.isFinite(hero.currentTroops)
                ? Math.max(
                    1,
                    Math.round(
                      baseStartHp *
                        Math.max(0.25, Math.min(1, getHeroTroopCounts(hero, { buildings, specialRegiments }).ratio))
                    )
                  )
                : Math.max(1, Math.round(baseStartHp));
            return { hp: initHp, battleStartHp: initHp };
          })(),
          sp: startSp,
          x: spawnPositions.allyCoords[allyIdx]?.x ?? (slot.row === 'FRONT' ? 1 : 0),
          y: spawnPositions.allyCoords[allyIdx]?.y ?? (allyIdx % initRows),
          movedDistThisTurn: 0,
          hasMoved: false,
          hasActed: false,
          isGuarding: false,
          cooldowns: {},
          statuses: initialStatuses,
          equippedSkillIds: mergedEquippedSkills,
          equippedNurtureSkillIds: [],
          equippedTrainingSkillIds: [...trainingGrantedSkills],
          signatureSkillId: tpl.signatureSkillId,
          skillLevels: heroSkillLevels,
          specialRegimentId: assignedReg?.def.id,
          specialRegimentLevel: assignedReg?.bonuses.level,
          specialRegimentHeirloomActive: assignedReg?.isHeirloom,
          strategicFlagId: assignedFlag?.def.id,
          strategicFlagLevel: assignedFlag?.bonuses.level,
          strategicFlagHeirloomActive: assignedFlag?.isHeirloom,
          warArtId: assignedWarArt?.def.id,
          warArtLevel: assignedWarArt?.bonuses.level,
          warArtHeirloomActive: assignedWarArt?.isHeirloom,
          commandSealId: assignedSeal?.def.id,
          commandSealLevel: assignedSeal?.bonuses.level,
          commandSealHeirloomActive: assignedSeal?.isHeirloom,
          legionResonanceTier: legionRes.tier,
          readinessStanceId: citadelReadinessStance,
          specialRegimentExtraActionUsed: false,
          lubuBingzhouExtraActionUsed: false,
          baekmaTempRangeBonus: false,
          horseId: assignedHorse?.id,
          horseName: assignedHorse?.name,
          horseTier: assignedHorse?.tier,
          horseGrade: assignedHorse?.grade,
          horseLevel: assignedHorse?.level,
          horseHoofLevel: assignedHorse?.hoofLevel,
          horseSkillIds: assignedHorse?.skillIds,
          horseExclusiveHeroId: assignedHorse?.exclusiveHeroId,
          horseShinhaeng: assignedHorse?.shinhaeng,
          horseGwanhaeng: assignedHorse?.gwanhaeng,
          horseUnlockedSkillIds: assignedHorse?.unlockedSkillIds,
          horseCombatSkillIds: horseGrantedSkills,
          castleArmorPiercePct: castleBuffs.armorPiercePct ?? 0,
          debuffMitigation: unitDebuffMitigation,
          transcendentTier: transAwakening.tier,
          ...(paladinBonuses.active
            ? {
                paladinVowId: paladinBonuses.vowId,
                paladinSanctuaryLevel: paladinBonuses.consecrationLevel,
              }
            : {}),
          masterEmblemIds: emblemSummary?.equippedIds ?? [],
          masterEmblemLevels: emblemSummary?.levels ?? {},
          ...(mtEval && mtEval.equippedCount > 0
            ? {
                masterTreasureIds: Object.keys(mtEval.equippedBySlot) as MasterTreasureSlotId[],
                masterTreasureBonuses: {
                  defPiercePct: mtEval.totals.defPiercePct,
                  dmgTakenReductionPct: mtEval.totals.dmgTakenReductionPct,
                  counterDmgPct: mtEval.totals.counterDmgPct,
                  lifestealPct: mtEval.totals.lifestealPct,
                  specialSkillPct: mtEval.totals.specialSkillPct,
                  resonanceTier: mtEval.resonanceTier,
                },
              }
            : {}),
        };
      });

    const allEnemyTemplates = Object.values(ENEMY_TEMPLATES);
    const fallbackEnemy = allEnemyTemplates[0];
    const usedEnemyPortraitUrls = new Set<string>();
    const pickDistinctEnemyPortrait = (
      directTpl: (typeof allEnemyTemplates)[number] | undefined,
      eName: string,
      eTemplateId: string,
      eEra: BattleUnit['era'] | undefined,
      eTroopClass: BattleUnit['troopClass'],
      eIdx: number
    ): string => {
      if (directTpl?.portraitUrl && !usedEnemyPortraitUrls.has(directTpl.portraitUrl)) {
        usedEnemyPortraitUrls.add(directTpl.portraitUrl);
        return directTpl.portraitUrl;
      }
      const targetFamily = TROOP_CLASSES[eTroopClass].family;
      const hashKey = `${eName}|${eTemplateId}|${eIdx}`;
      let hash = 0;
      for (let i = 0; i < hashKey.length; i += 1) {
        hash = (hash * 31 + hashKey.charCodeAt(i)) >>> 0;
      }
      const pickFromPool = (pool: typeof allEnemyTemplates): string | null => {
        const unused = pool.filter((cand) => cand.portraitUrl && !usedEnemyPortraitUrls.has(cand.portraitUrl));
        if (unused.length === 0) return null;
        return unused[hash % unused.length].portraitUrl;
      };
      const sameEraAndFamily = allEnemyTemplates.filter(
        (cand) => (!eEra || cand.era === eEra) && TROOP_CLASSES[cand.defaultClass].family === targetFamily
      );
      const sameEra = allEnemyTemplates.filter((cand) => !eEra || cand.era === eEra);
      const sameFamily = allEnemyTemplates.filter((cand) => TROOP_CLASSES[cand.defaultClass].family === targetFamily);
      const picked =
        pickFromPool(sameEraAndFamily) ??
        pickFromPool(sameEra) ??
        pickFromPool(sameFamily) ??
        pickFromPool(allEnemyTemplates) ??
        allEnemyTemplates[hash % allEnemyTemplates.length].portraitUrl;
      usedEnemyPortraitUrls.add(picked);
      return picked;
    };

    let bossOrderCounter = 0;
    const enemies: BattleUnit[] = mission.enemies.map((e, idx) => {
      const directTpl = ENEMY_TEMPLATES[e.enemyTemplateId];
      const tpl = directTpl ?? fallbackEnemy;
      const assignedPortraitUrl = (() => {
        if (e.portraitUrl) {
          usedEnemyPortraitUrls.add(e.portraitUrl);
          return e.portraitUrl;
        }
        return pickDistinctEnemyPortrait(
          directTpl,
          e.name,
          e.enemyTemplateId,
          e.era ?? tpl.era,
          e.troopClass,
          idx
        );
      })();
      const spawnPos = spawnPositions.enemyCoords[idx] ?? {
        x: e.x,
        y: Math.min(initRows - 1, Math.max(0, e.y + 1)),
        row: (e.x <= Math.floor(initCols / 2) + 2 ? 'FRONT' : 'BACK') as 'FRONT' | 'BACK',
      };
      const unitEnemyFormPick = pickEnemyFormationForDifficulty(
        mission.difficulty,
        mission.difficulty * 31 + idx * 17 + (e.name?.length ?? 0) * 7,
        idx,
        Boolean(e.isBoss)
      );
      const unitEnemyFormationId = unitEnemyFormPick.formationId;
      const enemyCorps = resolveEnemyCorps({
        difficulty: mission.difficulty,
        troopFamily: TROOP_CLASSES[e.troopClass].family,
        isBoss: Boolean(e.isBoss),
        era: e.era ?? tpl.era,
        seed: mission.difficulty * 19 + idx * 13,
      });
      const baseDerived = calculateEnemyDerived(tpl.id, e.troopClass, e.level, e.isBoss, mission.difficulty, {
        formationId: unitEnemyFormationId,
        row: spawnPos.row,
      });
      const eqSkills = e.equippedSkillIds ?? tpl.equippedSkillIds ?? [];
      const skLv = e.skillGradeLevel ?? (mission.difficulty >= 5 ? 5 : e.isBoss ? 3 : 2);
      const allEnemySkills = [tpl.signatureSkillId, ...eqSkills];
      const skillLevels: Record<string, number> = {};
      for (const sid of allEnemySkills) {
        if (sid) skillLevels[sid] = skLv;
      }
      const enemyTraits = e.isBoss ? [...tpl.innateTraits] : tpl.innateTraits.slice(0, 1);
      if (mission.difficulty >= 5 && !enemyTraits.includes('iron_bulwark')) {
        enemyTraits.push('iron_bulwark');
      }
      if (mission.difficulty >= 7 && e.isBoss && !enemyTraits.includes('one_vs_thousand')) {
        enemyTraits.push('one_vs_thousand');
      }

      const archetypeDef = resolveEnemySpecialArchetype(mission, idx, e.isBoss);
      const archetypeId = archetypeDef?.id;
      const bossMechanicId = e.isBoss
        ? resolveEnemyBossMechanicId(mission, e, bossOrderCounter++)
        : undefined;
      const enemyStatsRaw = applyEnemyArchetypeToStats(baseDerived, archetypeId);
      const corpsHpMult = 1 + enemyCorps.statBonus.hpPct / 100;
      const corpsAtkMult = 1 + enemyCorps.statBonus.atkPct / 100;
      const corpsDefMult = 1 + enemyCorps.statBonus.defPct / 100;
      const corpsMagMult = 1 + enemyCorps.statBonus.magPct / 100;
      const preMilitiaMaxHp = Math.max(1, Math.round(enemyStatsRaw.maxHp * campaignMods.enemyHpMult * corpsHpMult));
      const enemyMilitiaSpec = getEnemyDifficultyMilitiaInfo(mission.difficulty, Boolean(e.isBoss));
      const enemyMilitiaHp =
        enemyMilitiaSpec.pct > 0
          ? Math.max(1, Math.round(preMilitiaMaxHp * (enemyMilitiaSpec.pct / 100)))
          : 0;
      const enemyStats = {
        ...enemyStatsRaw,
        maxHp: preMilitiaMaxHp + enemyMilitiaHp,
        atk: Math.max(
          1,
          Math.round(
            enemyStatsRaw.atk *
              campaignMods.enemyAtkMult *
              corpsAtkMult *
              (e.isBoss ? campaignMods.bossAtkMult : 1)
          )
        ),
        def: Math.max(1, Math.round(enemyStatsRaw.def * campaignMods.enemyDefMult * corpsDefMult)),
        mag: Math.max(1, Math.round(enemyStatsRaw.mag * corpsMagMult)),
        critRate: Math.min(95, Math.round((enemyStatsRaw.critRate ?? 10) + enemyCorps.statBonus.critBonus)),
      };
      const enemyStatuses: BattleUnit['statuses'] = [];
      let enemyHp = enemyStats.maxHp;
      let enemySp = Math.max(
        0,
        Math.min(
          enemyStats.maxSp,
          (e.isBoss ? 68 : 55) +
            (mission.difficulty >= 4 ? (mission.difficulty - 3) * 6 : 0) +
            campaignMods.enemyStartSpBonus
        )
      );
      if (campaignMods.enemyOpeningShield || (e.isBoss && campaignMods.bossOpeningShield)) {
        enemyStatuses.push({ type: 'SHIELD', turns: 2 });
      }
      if (campaignMods.enemyOpeningAtkUp) {
        enemyStatuses.push({ type: 'ATK_UP', turns: 2 });
      }
      if (campaignMods.enemyOpeningMoraleDown) {
        enemyStatuses.push({ type: 'MORALE_DOWN', turns: 2 });
      }
      if (anyDestinySoulActive && activeDestinyTierDef?.enemyOpeningDebuff) {
        enemyStats.def = Math.max(1, Math.round(enemyStats.def * 0.88));
        if (!enemyStatuses.some((s) => s.type === 'MORALE_DOWN')) {
          enemyStatuses.push({ type: 'MORALE_DOWN', turns: 2 });
        }
      }
      if (activeCitadelStratagemOp === 'DISCORD_SCHEME') {
        const mult = 1 - stratagemEval.enemyDebuffPct / 100;
        enemyStats.atk = Math.max(1, Math.round(enemyStats.atk * mult));
        enemyStats.def = Math.max(1, Math.round(enemyStats.def * mult));
        if (!enemyStatuses.some((s) => s.type === 'MORALE_DOWN')) {
          enemyStatuses.push({ type: 'MORALE_DOWN', turns: 2 });
        }
      } else if (activeCitadelStratagemOp === 'FIRE_AMBUSH') {
        const ambushDmg = Math.round(enemyStats.maxHp * (stratagemEval.fireDamagePct / 100));
        enemyHp = Math.max(1, enemyStats.maxHp - ambushDmg);
        enemyStatuses.push({ type: 'BURN', turns: 2 });
      } else if (activeCitadelStratagemOp === 'SUPPLY_RAID') {
        const mult = 1 - stratagemEval.enemyDebuffPct / 100;
        enemyStats.atk = Math.max(1, Math.round(enemyStats.atk * mult));
        enemySp = Math.max(0, enemySp - 25);
      }

      return {
        uid: `enemy_${idx}_${tpl.id}`,
        heroId: tpl.id,
        name: e.name,
        title: e.title ?? tpl.title,
        era: e.era ?? tpl.era,
        portraitUrl: assignedPortraitUrl,
        team: 'ENEMY',
        row: spawnPos.row,
        formationId: unitEnemyFormationId,
        formationRowApplied: true,
        isBoss: e.isBoss,
        specialEnemyArchetypeId: archetypeId,
        bossSkillMechanicId: bossMechanicId,
        enemyMilitiaHp: enemyMilitiaHp > 0 ? enemyMilitiaHp : undefined,
        enemyMilitiaLabel: enemyMilitiaHp > 0 ? enemyMilitiaSpec.label : undefined,
        enemyCorpsId: enemyCorps.id,
        enemyCorpsName: enemyCorps.name,
        enemyCorpsHanja: enemyCorps.hanja,
        enemyCorpsTier: enemyCorps.tier,
        enemyCorpsTierLabel: enemyCorps.tierLabel,
        enemyCorpsColor: enemyCorps.color,
        enemyCorpsDarkColor: enemyCorps.darkColor,
        enemyCorpsLightColor: enemyCorps.lightColor,
        enemyCorpsTrimColor: enemyCorps.trimColor,
        enemyCorpsTextColor: enemyCorps.textColor,
        enemyCorpsCrest: enemyCorps.crest,
        enemyDoctrineTag: enemyCorps.doctrineTag,
        enemyDoctrineSummary: enemyCorps.summary,
        enemyDoctrineTraits: enemyCorps.traits,
        enemyFormationTierLabel: unitEnemyFormPick.tierLabel,
        enemySpecialFormation: unitEnemyFormPick.isSpecial,
        enemyFormationNote: unitEnemyFormPick.note,
        level: e.level,
        troopClass: e.troopClass,
        element: e.element,
        traits: enemyTraits,
        int: Math.round(tpl.baseStats.int + (e.level - 1) * tpl.growthPerLevel.int),
        stats: enemyStats,
        hp: enemyHp,
        sp: enemySp,
        x: spawnPos.x,
        y: spawnPos.y,
        movedDistThisTurn: 0,
        hasMoved: false,
        hasActed: false,
        isGuarding: false,
        cooldowns: {},
        statuses: enemyStatuses,
        equippedSkillIds: eqSkills,
        signatureSkillId: tpl.signatureSkillId,
        skillLevels,
      };
    });

    // 현무철옹위 학소 전승 개전 수호: 자신 및 반경 3칸 후방지원 아군에게 2턴 SHIELD + DEF_UP
    for (const guardian of allies) {
      if (
        guardian.specialRegimentId === 'hyeonmu_cheolong' &&
        guardian.specialRegimentHeirloomActive
      ) {
        const pushStartStatus = (u: BattleUnit, type: StatusEffectType, turns: number) => {
          u.statuses = [...u.statuses.filter((s) => s.type !== type), { type, turns }];
        };
        pushStartStatus(guardian, 'SHIELD', 2);
        pushStartStatus(guardian, 'DEF_UP', 2);
        for (const ally of allies) {
          if (
            ally.uid !== guardian.uid &&
            isRearSupportAllyUnit(ally) &&
            manhattanDist(guardian.x, guardian.y, ally.x, ally.y) <= 3
          ) {
            pushStartStatus(ally, 'SHIELD', 2);
            pushStartStatus(ally, 'DEF_UP', 2);
          }
        }
      }
    }

    return [...allies, ...enemies];
  });

  const [turn, setTurn] = useState(1);

  const warStrengthSummary = useMemo(() => {
    let allyTotal = 0;
    let aliveAlliesCount = 0;
    let aliveEnemiesCount = 0;
    let allyTroops = 0;
    let lowHpAlliesCount = 0;
    let enemyTroops = 0;
    let enemyBossPresent = false;
    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      if (u.team === 'ALLY') {
        allyTotal++;
        if (u.hp > 0) {
          aliveAlliesCount++;
          allyTroops += u.hp;
          if (u.hp / Math.max(1, u.stats.maxHp) < 0.35) lowHpAlliesCount++;
        }
      } else if (u.hp > 0) {
        aliveEnemiesCount++;
        enemyTroops += u.hp;
        if (u.isBoss) enemyBossPresent = true;
      }
    }
    const totalTroops = Math.max(1, allyTroops + enemyTroops);
    const allySharePct = Math.max(6, Math.min(94, Math.round((allyTroops / totalTroops) * 100)));
    const verdict =
      allySharePct >= 70
        ? { label: '압도', color: '#4ADE80' }
        : allySharePct >= 56
        ? { label: '우세', color: '#86EFAC' }
        : allySharePct >= 44
        ? { label: '호각', color: '#FDE047' }
        : allySharePct >= 30
        ? { label: '열세', color: '#FB923C' }
        : { label: '위기', color: '#F87171' };
    const liveGrade = evaluateBattlePerformance({
      victory: aliveAlliesCount > 0,
      turns: turn,
      alliesAlive: aliveAlliesCount,
      alliesTotal: Math.max(1, allyTotal),
    });
    return {
      allyTroops,
      enemyTroops,
      aliveAlliesCount,
      aliveEnemiesCount,
      allySharePct,
      verdict,
      lowHpAlliesCount,
      enemyBossPresent,
      liveGrade,
    };
  }, [units, turn]);
  const [currentWeather, setCurrentWeather] = useState<WeatherType>(() => pickBattleStartWeather());
  const currentWeatherRef = useRef<WeatherType>(currentWeather);
  currentWeatherRef.current = currentWeather;
  const normalizedSecretArts = useMemo(
    () => normalizeLegendarySecretArtsState(legendarySecretArts),
    [legendarySecretArts]
  );
  const [secretArtChargesUsed, setSecretArtChargesUsed] = useState<Record<LegendarySecretArtId, number>>({
    yuji: 0,
    zuoci: 0,
    nanhua: 0,
    zixu: 0,
  });
  const [secretArtCooldowns, setSecretArtCooldowns] = useState<Record<LegendarySecretArtId, number>>({
    yuji: 0,
    zuoci: 0,
    nanhua: 0,
    zixu: 0,
  });
  const [lightningFlashKey, setLightningFlashKey] = useState<number>(0);
  const [phase, setPhase] = useState<'ALLY' | 'ENEMY' | 'ENDED'>('ALLY');
  const [selectedUid, setSelectedUid] = useState<string | null>(() =>
    activeHeroIds[0] ? `ally_${activeHeroIds[0]}` : null
  );
  const [focusedUnitUid, setFocusedUnitUid] = useState<string | null>(() =>
    activeHeroIds[0] ? `ally_${activeHeroIds[0]}` : null
  );
  const [ringUnitUid, setRingUnitUid] = useState<string | null>(null);
  const [showRingSkills, setShowRingSkills] = useState(false);
  const [infoModalUid, setInfoModalUid] = useState<string | null>(null);
  const [infoModalTab, setInfoModalTab] = useState<InfoModalTab>('ABILITY');
  const [selectedInfoSkillId, setSelectedInfoSkillId] = useState<string | null>(null);
  const [showInfoBio, setShowInfoBio] = useState(false);
  const [showBossSpecialSkillPopup, setShowBossSpecialSkillPopup] = useState(false);

  const [battleSpeed, setBattleSpeed] = useState<1 | 2 | 3>(1);
  const [continuousAuto, setContinuousAuto] = useState(false);
  const [autoRunning, setAutoRunning] = useState(false);
  const [autoDoctrine, setAutoDoctrine] = useState<AutoBattleDoctrine>('BALANCED');
  const [commanderPoints, setCommanderPoints] = useState<number>(() => {
    const stratId = citadelGovernance?.councilStrategistId;
    const stratHero = stratId ? roster[stratId] : undefined;
    const stratTpl = stratId ? HERO_TEMPLATES[stratId] : undefined;
    const strategistInt = stratHero && stratTpl
      ? (stratTpl.baseStats.int ?? 0) +
        (stratTpl.growthPerLevel?.int ?? 2) * Math.max(0, (stratHero.level ?? 1) - 1) +
        (stratHero.allocatedStats?.int ?? 0)
      : 0;
    return getInitialCommanderPoints(buildings?.war_academy ?? 0, strategistInt);
  });
  const commanderTacticsUsedRef = useRef(0);
  const [duelUsedThisBattle, setDuelUsedThisBattle] = useState(false);
  const [duelModalState, setDuelModalState] = useState<{
    allyUid: string;
    enemyUid: string;
    round: 1 | 2 | 3;
    logs: string[];
    allyHp: number;
    allyMaxHp: number;
    enemyHp: number;
    enemyMaxHp: number;
    allyWins: number;
    enemyWins: number;
    finished: boolean;
    outcomeLabel?: string;
  } | null>(null);

  const [actionMode, setActionMode] = useState<ActionMode>({ kind: 'MOVE_OR_ATTACK' });
  const [cantoUnitUid, setCantoUnitUid] = useState<string | null>(null);
  const [undoMove, setUndoMove] = useState<UndoMoveSnapshot | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{ x: number; y: number } | null>(null);
  const [pinnedTileCoords, setPinnedTileCoords] = useState<{ x: number; y: number } | null>(null);
  const [showRightInspector, setShowRightInspector] = useState(true);
  const [boardZoom, setBoardZoom] = useState<number>(() => {
    if (openWorldBiome === 'PUYANG') {
      return 1.0;
    }
    return compact || compactLandscape ? INITIAL_COMPACT_ZOOM : INITIAL_TACTICAL_ZOOM;
  });
  const [boardPan, setBoardPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [boardViewportSize, setBoardViewportSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const boardViewportRef = useRef<HTMLDivElement | null>(null);
  const activePointersRef = useRef<Map<number, { clientX: number; clientY: number }>>(new Map());
  const pinchRef = useRef<{ active: boolean; startDist: number; startZoom: number }>({
    active: false,
    startDist: 0,
    startZoom: compact || compactLandscape ? INITIAL_COMPACT_ZOOM : INITIAL_TACTICAL_ZOOM,
  });
  const boardDragRef = useRef<{
    pointerId: number | null;
    startClientX: number;
    startClientY: number;
    originPanX: number;
    originPanY: number;
    moved: boolean;
  }>({ pointerId: null, startClientX: 0, startClientY: 0, originPanX: 0, originPanY: 0, moved: false });
  const suppressCellClickRef = useRef(false);
  const suppressClickTimerRef = useRef<number | null>(null);
  const panRafRef = useRef<number | null>(null);
  const zoomRafRef = useRef<number | null>(null);
  const pendingPanRef = useRef<{ x: number; y: number } | null>(null);
  const pendingZoomRef = useRef<number | null>(null);
  const scheduleBoardPan = useCallback((nextPan: { x: number; y: number }) => {
    pendingPanRef.current = nextPan;
    if (panRafRef.current !== null) return;
    panRafRef.current = requestAnimationFrame(() => {
      panRafRef.current = null;
      const latest = pendingPanRef.current;
      pendingPanRef.current = null;
      if (latest) {
        setBoardPan((prev) => (prev.x === latest.x && prev.y === latest.y ? prev : latest));
      }
    });
  }, []);
  const scheduleBoardZoom = useCallback((nextZoom: number) => {
    pendingZoomRef.current = nextZoom;
    if (zoomRafRef.current !== null) return;
    zoomRafRef.current = requestAnimationFrame(() => {
      zoomRafRef.current = null;
      const latest = pendingZoomRef.current;
      pendingZoomRef.current = null;
      if (latest !== null) {
        setBoardZoom((prev) => (prev === latest ? prev : latest));
      }
    });
  }, []);

  useEffect(() => {
    const el = boardViewportRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setBoardViewportSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    const rafId = typeof requestAnimationFrame !== 'undefined' ? requestAnimationFrame(measure) : 0;
    const timerId = window.setTimeout(measure, 80);
    window.addEventListener('orientationchange', measure);
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => {
        ro.disconnect();
        window.removeEventListener('orientationchange', measure);
        if (rafId) cancelAnimationFrame(rafId);
        window.clearTimeout(timerId);
      };
    }
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [isStageRotated, compact, compactLandscape, cols, rows]);

  useEffect(() => {
    const resetPointers = () => {
      activePointersRef.current.clear();
      pinchRef.current.active = false;
      boardDragRef.current.pointerId = null;
      boardDragRef.current.moved = false;
    };
    window.addEventListener('blur', resetPointers);
    window.addEventListener('pointerup', resetPointers);
    window.addEventListener('pointercancel', resetPointers);
    return () => {
      window.removeEventListener('blur', resetPointers);
      window.removeEventListener('pointerup', resetPointers);
      window.removeEventListener('pointercancel', resetPointers);
    };
  }, []);

  // Staggered Turn-1 spawnRemaining countdown so both 6×3 red spawn borders display then fade out in 0.3s at 0
  useEffect(() => {
    if (openWorldBiome !== 'PUYANG') return;
    if (allySpawnRemaining <= 0 && enemySpawnRemaining <= 0) return;
    const timer = window.setTimeout(() => {
      setAllySpawnRemaining((v) => (v > 0 ? v - 1 : 0));
      setEnemySpawnRemaining((v) => (v > 0 ? v - 1 : 0));
    }, 110);
    return () => window.clearTimeout(timer);
  }, [openWorldBiome, allySpawnRemaining, enemySpawnRemaining]);

  // Fade out Wave 2 red 6×3 border automatically over 0.3s once reinforcement units finish emerging
  useEffect(() => {
    if (openWorldBiome !== 'PUYANG' || !wave2Spawned) return;
    if (wave2SpawnRemaining <= 0) return;
    const timer = window.setTimeout(() => {
      setWave2SpawnRemaining((v) => (v > 0 ? v - 1 : 0));
    }, 180);
    return () => window.clearTimeout(timer);
  }, [openWorldBiome, wave2Spawned, wave2SpawnRemaining]);

  // Free offscreen battlefield canvas caches when leaving battle to reduce memory footprint
  useEffect(() => {
    return () => {
      clearPuyangRendererCache();
      clearSquadSpriteCache();
    };
  }, []);

  const boardCameraLayout = useMemo(() => {
    if (openWorldBiome === 'PUYANG') {
      const vpW = Math.max(0, Math.floor(boardViewportSize.w));
      const vpH = Math.max(0, Math.floor(boardViewportSize.h));
      if (vpW <= 0 || vpH <= 0) {
        return {
          ready: false,
          zoom: boardZoom,
          layoutW: PUYANG_WORLD_W,
          layoutH: PUYANG_WORLD_H,
          renderScale: boardZoom,
          visualW: PUYANG_WORLD_W * boardZoom,
          visualH: PUYANG_WORLD_H * boardZoom,
          minPanX: 0,
          maxPanX: 0,
          minPanY: 0,
          maxPanY: 0,
          panX: 0,
          panY: 0,
        };
      }
      // Ensure zoom never exposes blank margins outside 1800×1320 world
      const minCoverZoom = Math.max(0.45, vpW / PUYANG_WORLD_W, vpH / PUYANG_WORLD_H);
      const safeZoom = Math.max(minCoverZoom, Math.min(2.2, boardZoom));
      const visualW = PUYANG_WORLD_W * safeZoom;
      const visualH = PUYANG_WORLD_H * safeZoom;
      const minPanX = Math.min(0, Math.floor(vpW - visualW));
      const maxPanX = 0;
      const minPanY = Math.min(0, Math.floor(vpH - visualH));
      const maxPanY = 0;
      const panX = Math.max(minPanX, Math.min(maxPanX, Number.isFinite(boardPan.x) ? boardPan.x : 0));
      const panY = Math.max(minPanY, Math.min(maxPanY, Number.isFinite(boardPan.y) ? boardPan.y : 0));
      return {
        ready: true,
        zoom: safeZoom,
        layoutW: PUYANG_WORLD_W,
        layoutH: PUYANG_WORLD_H,
        renderScale: safeZoom,
        visualW,
        visualH,
        minPanX,
        maxPanX,
        minPanY,
        maxPanY,
        panX,
        panY,
      };
    }
    return computeBattleBoardLayout({
      vpW: boardViewportSize.w,
      vpH: boardViewportSize.h,
      cols,
      rows,
      zoom: boardZoom,
      compact: compact || compactLandscape,
      panX: boardPan.x,
      panY: boardPan.y,
    });
  }, [openWorldBiome, boardViewportSize.w, boardViewportSize.h, cols, rows, boardZoom, compact, compactLandscape, boardPan.x, boardPan.y]);

  // Initial camera focus on battle start: southern ally spawn zone + wooden bridge (NOT map center)
  useEffect(() => {
    if (openWorldBiome !== 'PUYANG' || puyangInitCameraDoneRef.current) return;
    if (!boardCameraLayout.ready) return;
    puyangInitCameraDoneRef.current = true;
    const focusPanX = boardViewportSize.w / 2 - PUYANG_INITIAL_CAMERA_CENTER.x * boardCameraLayout.renderScale;
    const focusPanY = boardViewportSize.h / 2 - PUYANG_INITIAL_CAMERA_CENTER.y * boardCameraLayout.renderScale;
    setBoardPan({
      x: Math.max(boardCameraLayout.minPanX, Math.min(boardCameraLayout.maxPanX, focusPanX)),
      y: Math.max(boardCameraLayout.minPanY, Math.min(boardCameraLayout.maxPanY, focusPanY)),
    });
  }, [openWorldBiome, boardCameraLayout.ready, boardCameraLayout.renderScale, boardCameraLayout.minPanX, boardCameraLayout.maxPanX, boardCameraLayout.minPanY, boardCameraLayout.maxPanY, boardViewportSize.w, boardViewportSize.h]);

  useEffect(() => {
    if (!boardCameraLayout.ready) return;
    if (openWorldBiome === 'PUYANG' && !puyangInitCameraDoneRef.current) return;
    if (boardPan.x !== boardCameraLayout.panX || boardPan.y !== boardCameraLayout.panY) {
      setBoardPan({ x: boardCameraLayout.panX, y: boardCameraLayout.panY });
    }
  }, [openWorldBiome, boardCameraLayout.ready, boardCameraLayout.panX, boardCameraLayout.panY, boardPan.x, boardPan.y]);
  const [battleCry, setBattleCry] = useState<string | null>(null);
  const [floatingPopups, setFloatingPopups] = useState<FloatingPopup[]>([]);
  const [flashingUids, setFlashingUids] = useState<Record<string, boolean>>({});
  const [actingAnims, setActingAnims] = useState<Record<string, ActingAnimKind>>({});
  const [hitAnims, setHitAnims] = useState<Record<string, HitAnimKind>>({});
  const [cellVfx, setCellVfx] = useState<CellVfx[]>([]);
  const [trajectories, setTrajectories] = useState<BoardTrajectory[]>([]);
  const [critParticleBursts, setCritParticleBursts] = useState<CritParticleBurst[]>([]);
  const [boardShake, setBoardShake] = useState<BoardShakeKind>('NONE');
  const [skillVfxIntensity, setSkillVfxIntensity] = useState<SkillVfxIntensity>(() => {
    try {
      const saved = window.localStorage.getItem('gunungjeon_vfx_intensity');
      if (saved === 'HIGH' || saved === 'NORMAL' || saved === 'LOW') return saved;
    } catch {
      // ignore storage access issues
    }
    return 'LOW';
  });
  const skillVfxIntensityRef = useRef<SkillVfxIntensity>(skillVfxIntensity);
  skillVfxIntensityRef.current = skillVfxIntensity;
  const [skillBurstOverlay, setSkillBurstOverlay] = useState<{
    id: string;
    texture: string;
    color: string;
    size: 'MD' | 'LG';
    spin: boolean;
  } | null>(null);
  const [speedlineBurst, setSpeedlineBurst] = useState<{ id: string; color: string } | null>(null);
  const [hitWhiteFlash, setHitWhiteFlash] = useState<{ id: string; tint: string } | null>(null);
  const [hitStopActive, setHitStopActive] = useState(false);
  const [comboToast, setComboToast] = useState<{ id: string; title: string; subtitle: string; color: string } | null>(null);
  const [impactBanner, setImpactBanner] = useState<ImpactBannerState | null>(null);
  const [screenFlash, setScreenFlash] = useState<{ id: string; kind: ScreenFlashKind } | null>(null);
  const [phaseCurtain, setPhaseCurtain] = useState<PhaseCurtainState | null>(null);
  const [activeActorRibbon, setActiveActorRibbon] = useState<ActiveActorRibbonState | null>(null);
  const [skillDialogueCutIn, setSkillDialogueCutIn] = useState<SkillDialogueCutInState | null>(null);
  const [troopBannerCutIn, setTroopBannerCutIn] = useState<TroopBannerCutInState | null>(null);
  const [horseChargeCutIn, setHorseChargeCutIn] = useState<HorseChargeCutInState | null>(null);
  const [battleLogs, setBattleLogs] = useState<
    { id: string; text: string; tone: string; turn: number }[]
  >(() => {
    const opening: { id: string; text: string; tone: string; turn: number }[] = [
      {
        id: 'init_weather_log',
        text: `[전장 기상] 개전 기상: ${WEATHER_INFO[currentWeather].name} — ${WEATHER_INFO[currentWeather].effectDesc}`,
        tone: 'INFO',
        turn: 1,
      },
    ];
    if (citadelReadinessStance !== 'NORMAL_GARRISON') {
      opening.push({
        id: 'init_stance_log',
        text: `[치소 군령] ${readinessStanceDef.name} 발동 (${readinessStanceDef.effectLabel})`,
        tone: 'INFO',
        turn: 1,
      });
    }
    if (stratagemEval.opDef) {
      opening.push({
        id: 'init_stratagem_log',
        text: `[치소 모략] ${stratagemEval.opDef.name} 전장 발동! (${stratagemEval.opDef.effectDesc})`,
        tone: 'VICTORY',
        turn: 1,
      });
    }
    if (activeTrainingBuff) {
      opening.push({
        id: 'init_tb_buff_log',
        text: `[연무 전장 버프] ${activeTrainingBuff.name} 적용 — ${activeTrainingBuff.summary}`,
        tone: 'SYNERGY',
        turn: 1,
      });
    }
    if (activeSupplyDef) {
      opening.push({
        id: 'init_supply_log',
        text: `[연무 보급품] ${activeSupplyDef.name} 투입 (${activeSupplyDef.description})`,
        tone: 'SYNERGY',
        turn: 1,
      });
    }
    const deployedGuojiaHero = activeHeroIds.includes('guojia') ? roster.guojia : undefined;
    if (
      deployedGuojiaHero &&
      evaluateGuojiaRegimentRejuvenation(deployedGuojiaHero, inventory, specialRegiments).active
    ) {
      opening.push({
        id: 'init_guojia_rejuv_log',
        text: '[십승십패 · 회춘 천기군] 곽가가 회춘천기비록과 봉효 천기군을 동시 장착해 젊은 천재 모사로 각성 참전! (책략 +15% · 치명 +8% · 이동 +1 · 초기 SP +12)',
        tone: 'SYNERGY',
        turn: 1,
      });
    }
    let logBossIdx = 0;
    const bossUnitsWithMech = mission.enemies
      .map((e, idx) => {
        const bMechId = e.isBoss ? resolveEnemyBossMechanicId(mission, e, logBossIdx++) : undefined;
        return {
          name: e.name,
          mech: bMechId ? BOSS_SKILL_MECHANICS[bMechId] : null,
          arch: resolveEnemySpecialArchetype(mission, idx, e.isBoss),
        };
      })
      .filter((item) => item.mech || item.arch);
    bossUnitsWithMech.forEach((item, idx) => {
      if (item.mech) {
        opening.push({
          id: `init_boss_mech_${idx}`,
          text: `[패업 보스 패턴] ${item.name} · ${item.mech.name} — ${item.mech.effectSummary}`,
          tone: 'WARN',
          turn: 1,
        });
      } else if (item.arch) {
        opening.push({
          id: `init_arch_${idx}`,
          text: `[특수 정예] ${item.name} · ${item.arch.label} (${item.arch.summary})`,
          tone: 'WARN',
          turn: 1,
        });
      }
    });
    return opening;
  });
  const [showLogModal, setShowLogModal] = useState(false);
  const [showFieldGuideModal, setShowFieldGuideModal] = useState(false);
  const [auraEnabled, setAuraEnabled] = useState<boolean>(() =>
    readBattleBooleanSetting(AURA_SYSTEM_STORAGE_KEY, false)
  );
  const [showAuraLegendModal, setShowAuraLegendModal] = useState(false);
  const toggleAuraSystem = useCallback(() => {
    setAuraEnabled((prev) => {
      const next = !prev;
      writeBattleBooleanSetting(AURA_SYSTEM_STORAGE_KEY, next);
      return next;
    });
  }, []);
  const auraCounts = useMemo(() => countBattlefieldAuras(units), [units]);
  const totalAuraUnits = useMemo(
    () => Object.values(auraCounts).reduce((sum, n) => sum + n, 0),
    [auraCounts]
  );
  const panBoardToNormalized = useCallback(
    (normX: number, normY: number) => {
      if (!boardCameraLayout.ready) return;
      const targetContentX = normX * boardCameraLayout.layoutW * boardCameraLayout.renderScale;
      const targetContentY = normY * boardCameraLayout.layoutH * boardCameraLayout.renderScale;
      const desiredPanX = boardViewportSize.w / 2 - targetContentX;
      const desiredPanY = boardViewportSize.h / 2 - targetContentY;
      setBoardPan({
        x: Math.max(boardCameraLayout.minPanX, Math.min(boardCameraLayout.maxPanX, desiredPanX)),
        y: Math.max(boardCameraLayout.minPanY, Math.min(boardCameraLayout.maxPanY, desiredPanY)),
      });
    },
    [boardCameraLayout, boardViewportSize]
  );
  const [showMobileTacticalDrawer, setShowMobileTacticalDrawer] = useState(false);
  const [showCommanderTacticsModal, setShowCommanderTacticsModal] = useState(false);
  const [inspectedEnemyUid, setInspectedEnemyUid] = useState<string | null>(null);
  const [showAllEnemyThreat, setShowAllEnemyThreat] = useState(false);
  const [azureDragonTestUid, setAzureDragonTestUid] = useState<string | null>(null);
  const [inspectMode, setInspectMode] = useState(false);
  const [killTracker, setKillTracker] = useState<Record<string, number>>({});
  const contributionRef = useRef<Record<string, UnitContributionStats>>({});
  const [contributionSnapshot, setContributionSnapshot] = useState<Record<string, UnitContributionStats>>({});
  const [summary, setSummary] = useState<BattleResultSummary | null>(null);
  const [victoryBurst, setVictoryBurst] = useState<VictoryFireworkBurstRequest | null>(null);

  const timersRef = useRef<Set<number>>(new Set());
  const aiRafIdsRef = useRef<Set<number>>(new Set());
  const popupTimersRef = useRef<Map<string, number>>(new Map());
  const cellVfxTimersRef = useRef<Map<string, number>>(new Map());
  const trajTimersRef = useRef<Map<string, number>>(new Map());
  const critParticleTimersRef = useRef<Map<string, number>>(new Map());
  const actingAnimTimersRef = useRef<Map<string, number>>(new Map());
  const hitAnimTimersRef = useRef<Map<string, number>>(new Map());
  const flashTimersRef = useRef<Map<string, number>>(new Map());
  const shakeTimerRef = useRef<number | null>(null);
  const shakeRafRef = useRef<number | null>(null);
  const cryTimerRef = useRef<number | null>(null);
  const skillBurstTimerRef = useRef<number | null>(null);
  const speedlineTimerRef = useRef<number | null>(null);
  const hitWhiteFlashTimerRef = useRef<number | null>(null);
  const hitStopTimerRef = useRef<number | null>(null);
  const comboToastTimerRef = useRef<number | null>(null);

  // Preload 2026 painted skill VFX textures so the first skill cast has zero decode stutter; release on unmount
  useEffect(() => {
    const urls = [VFX_SKILL_DRAGON_FLAME, VFX_SKILL_AZURE_TEMPEST, VFX_SKILL_JADE_BLOOM];
    const imgs: HTMLImageElement[] = [];
    for (const url of urls) {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      imgs.push(img);
    }
    return () => {
      for (const img of imgs) {
        img.src = '';
      }
      imgs.length = 0;
    };
  }, []);
  const scheduleTimeout = (fn: () => void, delayMs: number): number => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, delayMs);
    timersRef.current.add(id);
    return id;
  };
  const yieldAiFrame = (fn: () => void) => {
    if (typeof window.requestAnimationFrame === 'function') {
      const rafId = window.requestAnimationFrame(() => {
        aiRafIdsRef.current.delete(rafId);
        scheduleTimeout(fn, 0);
      });
      aiRafIdsRef.current.add(rafId);
      return;
    }
    scheduleTimeout(fn, 0);
  };
  const cancelTrackedTimeout = (timerId: number | undefined | null) => {
    if (timerId == null) return;
    window.clearTimeout(timerId);
    timersRef.current.delete(timerId);
  };
  const clearAllBattleTimers = () => {
    aiRafIdsRef.current.forEach((rafId) => cancelAnimationFrame(rafId));
    aiRafIdsRef.current.clear();
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current.clear();
    popupTimersRef.current.clear();
    cellVfxTimersRef.current.clear();
    trajTimersRef.current.clear();
    critParticleTimersRef.current.clear();
    actingAnimTimersRef.current.clear();
    hitAnimTimersRef.current.clear();
    flashTimersRef.current.clear();
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    if (shakeRafRef.current !== null) {
      cancelAnimationFrame(shakeRafRef.current);
      shakeRafRef.current = null;
    }
    if (skillBurstTimerRef.current !== null) {
      window.clearTimeout(skillBurstTimerRef.current);
      skillBurstTimerRef.current = null;
    }
    if (speedlineTimerRef.current !== null) {
      window.clearTimeout(speedlineTimerRef.current);
      speedlineTimerRef.current = null;
    }
    if (hitWhiteFlashTimerRef.current !== null) {
      window.clearTimeout(hitWhiteFlashTimerRef.current);
      hitWhiteFlashTimerRef.current = null;
    }
    if (hitStopTimerRef.current !== null) {
      window.clearTimeout(hitStopTimerRef.current);
      hitStopTimerRef.current = null;
    }
    if (comboToastTimerRef.current !== null) {
      window.clearTimeout(comboToastTimerRef.current);
      comboToastTimerRef.current = null;
    }
    if (cryTimerRef.current !== null) {
      window.clearTimeout(cryTimerRef.current);
      cryTimerRef.current = null;
    }
    if (suppressClickTimerRef.current !== null) {
      window.clearTimeout(suppressClickTimerRef.current);
      suppressClickTimerRef.current = null;
    }
    if (panRafRef.current !== null) {
      cancelAnimationFrame(panRafRef.current);
      panRafRef.current = null;
    }
    if (zoomRafRef.current !== null) {
      cancelAnimationFrame(zoomRafRef.current);
      zoomRafRef.current = null;
    }
    pendingPanRef.current = null;
    pendingZoomRef.current = null;
    activePointersRef.current.clear();
  };
  const clearTransientBattleDom = () => {
    setFloatingPopups((prev) => (prev.length === 0 ? prev : []));
    setCellVfx((prev) => (prev.length === 0 ? prev : []));
    setTrajectories((prev) => (prev.length === 0 ? prev : []));
    setCritParticleBursts((prev) => (prev.length === 0 ? prev : []));
    setActingAnims((prev) => (Object.keys(prev).length === 0 ? prev : {}));
    setHitAnims((prev) => (Object.keys(prev).length === 0 ? prev : {}));
    setFlashingUids((prev) => (Object.keys(prev).length === 0 ? prev : {}));
    setBoardShake('NONE');
    setSkillBurstOverlay(null);
    setSpeedlineBurst(null);
    setHitWhiteFlash(null);
    setHitStopActive(false);
    setComboToast(null);
    setScreenFlash(null);
    setImpactBanner(null);
    setActiveActorRibbon(null);
    popupTimersRef.current.forEach((t) => cancelTrackedTimeout(t));
    popupTimersRef.current.clear();
    cellVfxTimersRef.current.forEach((t) => cancelTrackedTimeout(t));
    cellVfxTimersRef.current.clear();
    trajTimersRef.current.forEach((t) => cancelTrackedTimeout(t));
    trajTimersRef.current.clear();
    critParticleTimersRef.current.forEach((t) => cancelTrackedTimeout(t));
    critParticleTimersRef.current.clear();
    actingAnimTimersRef.current.forEach((t) => cancelTrackedTimeout(t));
    actingAnimTimersRef.current.clear();
    hitAnimTimersRef.current.forEach((t) => cancelTrackedTimeout(t));
    hitAnimTimersRef.current.clear();
    flashTimersRef.current.forEach((t) => cancelTrackedTimeout(t));
    flashTimersRef.current.clear();
    if (shakeTimerRef.current !== null) {
      cancelTrackedTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    if (shakeRafRef.current !== null) {
      cancelAnimationFrame(shakeRafRef.current);
      shakeRafRef.current = null;
    }
    if (skillBurstTimerRef.current !== null) {
      cancelTrackedTimeout(skillBurstTimerRef.current);
      skillBurstTimerRef.current = null;
    }
    if (speedlineTimerRef.current !== null) {
      cancelTrackedTimeout(speedlineTimerRef.current);
      speedlineTimerRef.current = null;
    }
    if (hitWhiteFlashTimerRef.current !== null) {
      cancelTrackedTimeout(hitWhiteFlashTimerRef.current);
      hitWhiteFlashTimerRef.current = null;
    }
    if (hitStopTimerRef.current !== null) {
      cancelTrackedTimeout(hitStopTimerRef.current);
      hitStopTimerRef.current = null;
    }
    if (comboToastTimerRef.current !== null) {
      cancelTrackedTimeout(comboToastTimerRef.current);
      comboToastTimerRef.current = null;
    }
  };
  const endedRef = useRef(false);
  const bossMechanicTurnUsedRef = useRef<Set<string>>(new Set());
  const continuousAutoRef = useRef(continuousAuto);
  continuousAutoRef.current = continuousAuto;
  const battleSpeedRef = useRef(battleSpeed);
  battleSpeedRef.current = battleSpeed;
  const summaryOpenRef = useRef(false);
  summaryOpenRef.current = Boolean(summary);

  // 2026 Battle keyboard shortcuts: Space (end turn), A (auto toggle), F (speed toggle)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || endedRef.current || summaryOpenRef.current) return;
      const lower = e.key.toLowerCase();
      if (lower === 'f') {
        playSfx('select');
        setBattleSpeed((s) => (s === 1 ? 2 : s === 2 ? 3 : 1));
      } else if (lower === 'a') {
        playSfx('select');
        setContinuousAuto((v) => !v);
      } else if (e.key === ' ') {
        const endBtn = document.querySelector<HTMLButtonElement>('[data-testid="battle-end-turn-btn"]');
        if (endBtn && !endBtn.disabled) {
          e.preventDefault();
          endBtn.click();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const enragedBossUidsRef = useRef<Set<string>>(new Set());
  const latestAutoTurnRef = useRef<() => void>(() => {});
  const nanchamUsedUnitUidsRef = useRef<Set<string>>(new Set());
  const josaengTurnUsedUidsRef = useRef<Set<string>>(new Set());
  const gwanlanTurnUsedUidsRef = useRef<Set<string>>(new Set());
  const yeolgongTurnUsesRef = useRef<Map<string, number>>(new Map());
  const [failedInfoSrc, setFailedInfoSrc] = useState<string | null>(null);
  const [failedCutInSrc, setFailedCutInSrc] = useState<string | null>(null);

  const recordContributionDiff = (
    beforeUnits: BattleUnit[],
    afterUnits: BattleUnit[],
    actor: BattleUnit | undefined,
    counterTarget?: BattleUnit
  ) => {
    if (!actor) return;
    const beforeMap = new Map(beforeUnits.map((u) => [u.uid, u]));
    let oppHpLost = 0;
    let sameHpGained = 0;
    let sameHpLost = 0;
    for (const afterU of afterUnits) {
      const beforeU = beforeMap.get(afterU.uid);
      if (!beforeU) continue;
      const delta = afterU.hp - beforeU.hp;
      if (afterU.team !== actor.team) {
        if (delta < 0) oppHpLost += -delta;
      } else {
        if (delta > 0) sameHpGained += delta;
        if (delta < 0) sameHpLost += -delta;
      }
    }
    if (oppHpLost === 0 && sameHpGained === 0 && sameHpLost === 0) return;

    const map = contributionRef.current;
    const ensureEntry = (u: BattleUnit) => {
      if (!map[u.uid]) {
        map[u.uid] = {
          uid: u.uid,
          heroId: u.heroId,
          name: u.name,
          team: u.team,
          damageDealt: 0,
          healingDone: 0,
        };
      }
      return map[u.uid];
    };

    if (oppHpLost > 0 || sameHpGained > 0) {
      const entry = ensureEntry(actor);
      entry.damageDealt += oppHpLost;
      entry.healingDone += sameHpGained;
    }
    if (sameHpLost > 0 && counterTarget && counterTarget.team !== actor.team) {
      const counterEntry = ensureEntry(counterTarget);
      counterEntry.damageDealt += sameHpLost;
    }
    setContributionSnapshot({ ...map });
  };

  const openUnitInfoModal = (uid: string) => {
    playSfx('select');
    setFailedInfoSrc(null);
    setInfoModalUid(uid);
    setInfoModalTab('ABILITY');
    setSelectedInfoSkillId(null);
    setShowInfoBio(false);
    setShowBossSpecialSkillPopup(false);
    setRingUnitUid(null);
    setShowRingSkills(false);
  };

  useEffect(() => {
    endedRef.current = false;
    playSfx('horn');
    scheduleTimeout(() => playSfx('war_drum'), 180);
    const id = `curtain_open_${Date.now()}`;
    setPhaseCurtain({
      id,
      title:
        mission.difficulty >= 11
          ? '신화·극한 전장 개전!'
          : mission.difficulty >= 6
          ? '악몽 전장 개전!'
          : '전군 개전!',
      subtitle: `${mission.title} · 기상 ${WEATHER_INFO[currentWeather].name}${mission.tacticalDoctrine ? ` · ${mission.tacticalDoctrine}` : ''}`,
      accent: mission.difficulty >= 6 ? '#FB7185' : '#D4A853',
    });
    scheduleTimeout(() => {
      setPhaseCurtain((cur) => (cur?.id === id ? null : cur));
    }, 1050);

    return () => {
      endedRef.current = true;
      clearAllBattleTimers();
      contributionRef.current = {};
      bossMechanicTurnUsedRef.current.clear();
      enragedBossUidsRef.current.clear();
      nanchamUsedUnitUidsRef.current.clear();
      josaengTurnUsedUidsRef.current.clear();
      gwanlanTurnUsedUidsRef.current.clear();
      yeolgongTurnUsesRef.current.clear();
      originalTilesRef.current = {};
      fireTileTimersRef.current = {};
    };
  }, []);

  const addLog = (text: string, tone = 'INFO', t?: number) => {
    setBattleLogs((prev) => [
      {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        text,
        tone,
        turn: t ?? turn,
      },
      ...prev.slice(0, 23),
    ]);
  };

  const spawnPopup = (x: number, y: number, text: string, tone: FloatingPopup['tone']) => {
    if (endedRef.current) return;
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setFloatingPopups((prev) => {
      const next = [...prev.slice(-7), { id, x, y, text, tone }];
      const evictedCount = prev.length + 1 - next.length;
      if (evictedCount > 0) {
        for (let i = 0; i < evictedCount; i++) {
          const evictedId = prev[i]?.id;
          if (evictedId) {
            cancelTrackedTimeout(popupTimersRef.current.get(evictedId));
            popupTimersRef.current.delete(evictedId);
          }
        }
      }
      return next;
    });
    const tId = scheduleTimeout(() => {
      popupTimersRef.current.delete(id);
      setFloatingPopups((prev) => prev.filter((p) => p.id !== id));
    }, 1050);
    popupTimersRef.current.set(id, tId);
  };

  // Live in-battle formation switch: immediately updates unit formation & battlefield squad shape
  const handleSwitchUnitFormation = (targetUid: string, nextFormationId: FormationId) => {
    setUnits((prev) => {
      const target = prev.find((u) => u.uid === targetUid);
      if (!target || target.team !== 'ALLY' || target.hp <= 0) return prev;
      if ((target.formationId ?? formationId) === nextFormationId) return prev;
      const formName = FORMATIONS[nextFormationId]?.name ?? nextFormationId;
      playSfx('select');
      addLog(`[진형 전환] ${target.name} 부대가 [${formName}] 진형으로 재편성했습니다.`, 'INFO');
      spawnPopup(target.x, target.y, `${formName.replace('진', '')}진!`, 'INFO');
      return prev.map((u) =>
        u.uid === targetUid ? { ...u, formationId: nextFormationId } : u
      );
    });
  };

  const triggerActingAnim = (uid: string, kind: ActingAnimKind) => {
    if (endedRef.current) return;
    cancelTrackedTimeout(actingAnimTimersRef.current.get(uid));
    setActingAnims((prev) => ({ ...prev, [uid]: kind }));
    const tId = scheduleTimeout(() => {
      actingAnimTimersRef.current.delete(uid);
      setActingAnims((prev) => {
        if (!(uid in prev)) return prev;
        const next = { ...prev };
        delete next[uid];
        return next;
      });
    }, 420);
    actingAnimTimersRef.current.set(uid, tId);
  };

  const triggerHitAnim = (uid: string, kind: HitAnimKind) => {
    if (endedRef.current) return;
    cancelTrackedTimeout(hitAnimTimersRef.current.get(uid));
    setHitAnims((prev) => ({ ...prev, [uid]: kind }));
    const tId = scheduleTimeout(() => {
      hitAnimTimersRef.current.delete(uid);
      setHitAnims((prev) => {
        if (!(uid in prev)) return prev;
        const next = { ...prev };
        delete next[uid];
        return next;
      });
    }, 430);
    hitAnimTimersRef.current.set(uid, tId);
  };

  const triggerCellVfx = (x: number, y: number, kind: CellVfxKind, color: string) => {
    if (endedRef.current) return;
    const id = `vfx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setCellVfx((prev) => {
      const next = [...prev.slice(-4), { id, x, y, kind, color }];
      const evictedCount = prev.length + 1 - next.length;
      if (evictedCount > 0) {
        for (let i = 0; i < evictedCount; i++) {
          const evictedId = prev[i]?.id;
          if (evictedId) {
            cancelTrackedTimeout(cellVfxTimersRef.current.get(evictedId));
            cellVfxTimersRef.current.delete(evictedId);
          }
        }
      }
      return next;
    });
    const tId = scheduleTimeout(() => {
      cellVfxTimersRef.current.delete(id);
      setCellVfx((prev) => prev.filter((v) => v.id !== id));
    }, 620);
    cellVfxTimersRef.current.set(id, tId);
  };

  const triggerCritSkillBurst = (x: number, y: number, color: string, isKill = false) => {
    if (endedRef.current || skillVfxIntensityRef.current === 'LOW') return;
    const id = `cpb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setCritParticleBursts((prev) => {
      const next = [{ id, x, y, color, isKill }];
      const evictedCount = prev.length + 1 - next.length;
      if (evictedCount > 0) {
        for (let i = 0; i < evictedCount; i++) {
          const evictedId = prev[i]?.id;
          if (evictedId) {
            cancelTrackedTimeout(critParticleTimersRef.current.get(evictedId));
            critParticleTimersRef.current.delete(evictedId);
          }
        }
      }
      return next;
    });
    const tId = scheduleTimeout(() => {
      critParticleTimersRef.current.delete(id);
      setCritParticleBursts((prev) => prev.filter((b) => b.id !== id));
    }, 760);
    critParticleTimersRef.current.set(id, tId);
  };

  const triggerBoardTrajectory = (
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    kind: BoardTrajectoryKind,
    color: string,
    isCrit = false
  ) => {
    if (endedRef.current || (fromX === toX && fromY === toY)) return;
    const id = `traj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setTrajectories((prev) => {
      const next = [...prev.slice(-2), { id, fromX, fromY, toX, toY, kind, color, isCrit }];
      const evictedCount = prev.length + 1 - next.length;
      if (evictedCount > 0) {
        for (let i = 0; i < evictedCount; i++) {
          const evictedId = prev[i]?.id;
          if (evictedId) {
            cancelTrackedTimeout(trajTimersRef.current.get(evictedId));
            trajTimersRef.current.delete(evictedId);
          }
        }
      }
      return next;
    });
    const tId = scheduleTimeout(() => {
      trajTimersRef.current.delete(id);
      setTrajectories((prev) => prev.filter((tr) => tr.id !== id));
    }, 460);
    trajTimersRef.current.set(id, tId);
  };

  const triggerBoardShake = (_kindOrHeavy: boolean | Exclude<BoardShakeKind, 'NONE'> = false) => {
    // Screen shake fully disabled to eliminate motion jitter and layout/compositor lag.
    return;
  };

  const triggerSkillSpectacle = (opts: {
    element: BattleUnit['element'];
    skillType: SkillDef['type'];
    color: string;
    isBig?: boolean;
  }) => {
    // Removed full-screen painted burst overlay for lag reduction
    void opts;
  };

  const triggerComboToast = (_title: string, _subtitle: string, _color: string) => {
    // Removed floating combo toast to reduce re-render churn
  };

  const triggerTroopStrikeVfx = (
    attacker: BattleUnit,
    defender: BattleUnit,
    isCrit: boolean,
    options?: { skipTrajectory?: boolean; showDeflect?: boolean }
  ) => {
    const profile = getTroopAttackVfxProfile(attacker, isCrit);
    if (!options?.skipTrajectory) {
      triggerBoardTrajectory(
        attacker.x,
        attacker.y,
        defender.x,
        defender.y,
        profile.trajectoryKind,
        profile.accentColor,
        isCrit
      );
    }
    triggerCellVfx(defender.x, defender.y, profile.primaryCellVfx, profile.accentColor);
    scheduleTimeout(() => {
      triggerCellVfx(defender.x, defender.y, profile.secondaryCellVfx, profile.accentColor);
    }, 65);

    const atkFamily = TROOP_CLASSES[attacker.troopClass]?.family;
    if (
      (options?.showDeflect ?? true) &&
      defender.isGuarding &&
      atkFamily !== 'STRATEGIST'
    ) {
      scheduleTimeout(() => {
        triggerCellVfx(defender.x, defender.y, 'ARMOR_DEFLECT', '#F5B041');
      }, 110);
    }

    if (profile.heavyShake || isCrit) {
      triggerBoardShake(isCrit ? 'SLASH_JOLT' : 'HEAVY');
    }
    return profile;
  };

  const triggerImpactBanner = (_title: string, _subtitle: string, _color: string) => {
    // Removed top tactic/skill popup banner per user request
  };

  const triggerScreenFlash = (_kind: ScreenFlashKind) => {
    // Removed full-board inset vignette flash for lag reduction
  };

  const triggerPhaseCurtain = (_title: string, _subtitle: string, _accent: string) => {
    // Removed center phase curtain overlay to keep battlefield unobstructed
  };

  const triggerActiveActorRibbon = (_unitName: string, _team: 'ALLY' | 'ENEMY') => {
    // Removed floating actor ribbon to eliminate per-action state churn
  };

  const isDecisiveSkillCast = (
    _caster: BattleUnit,
    skill: SkillDef,
    _skillLv: number,
    _opts?: { hadCrit?: boolean; killCount?: number; hitCount?: number }
  ) => {
    // 명장 대사·초상 컷인은 5대 명장 전용 스킬 시전 시에만 발동합니다
    return (
      skill.id === 'tac_sakpung_yeoljin' ||
      skill.id === 'tac_hwanggeon_taepyeong' ||
      skill.id === 'tac_cheongi_yedan' ||
      skill.id === 'tac_cheongyeon_pajin' ||
      skill.id === 'tac_lyujun_hwageuk' ||
      skill.id === 'tac_caoxing_blind_volley' ||
      skill.id === 'tac_yisunsin_hakikjin'
    );
  };

  const triggerSkillDialogueCutIn = (
    _caster: BattleUnit,
    _skillName: string,
    _opts?: {
      skillId?: string;
      skillGradeLabel?: string;
      isAwakened?: boolean;
      skillType?: SkillDef['type'];
      element?: BattleUnit['element'];
      troopFamily?: TroopFamily;
      customQuote?: string;
    }
  ) => {
    // Removed full-screen dialogue cut-in overlay for lag reduction
  };

  const triggerTroopBannerCutIn = (_title: string, _subtitle?: string) => {
    // Removed skewed golden troop cut-in overlay per user request
  };

  const triggerHorseChargeCutIn = (_title = '분습') => {
    // Removed horse charge cut-in overlay per user request
  };

  const triggerKillExplosion = (x: number, y: number, defeatedName: string, killerTeam: 'ALLY' | 'ENEMY', isBoss = false) => {
    triggerCellVfx(x, y, 'EXPLOSION', killerTeam === 'ALLY' ? '#F5B041' : '#EF4444');
    triggerCellVfx(x, y, 'SHOCKWAVE', killerTeam === 'ALLY' ? '#FFE08A' : '#FB7185');
    triggerCellVfx(x, y, 'SPARK_SHATTER', '#FEF08A');
    triggerBoardShake(true);
    triggerScreenFlash('KILL');
    playSfx('explosion');
    if (isBoss) {
      triggerImpactBanner(
        killerTeam === 'ALLY' ? '적장 격파!' : '주장 전멸!',
        `${defeatedName} 전선 붕괴`,
        killerTeam === 'ALLY' ? '#F5B041' : '#EF4444'
      );
    }
  };

  const triggerHitFlash = (uid: string, isCrit = false) => {
    triggerHitAnim(uid, isCrit ? 'CRIT' : 'HIT');
    cancelTrackedTimeout(flashTimersRef.current.get(uid));
    setFlashingUids((prev) => ({ ...prev, [uid]: true }));
    const tId = scheduleTimeout(() => {
      flashTimersRef.current.delete(uid);
      setFlashingUids((prev) => {
        if (!(uid in prev)) return prev;
        const next = { ...prev };
        delete next[uid];
        return next;
      });
    }, 280);
    flashTimersRef.current.set(uid, tId);
  };

  const showCry = (text: string) => {
    if (cryTimerRef.current !== null) {
      cancelTrackedTimeout(cryTimerRef.current);
    }
    setBattleCry(text);
    cryTimerRef.current = scheduleTimeout(() => {
      cryTimerRef.current = null;
      setBattleCry(null);
    }, 2200);
  };

  const selectedUnit = useMemo(
    () => units.find((u) => u.uid === selectedUid && u.hp > 0) ?? null,
    [units, selectedUid]
  );

  const ringUnit = useMemo(
    () => units.find((u) => u.uid === ringUnitUid && u.hp > 0) ?? null,
    [units, ringUnitUid]
  );

  const infoUnit = useMemo(
    () => units.find((u) => u.uid === infoModalUid && u.hp > 0) ?? null,
    [units, infoModalUid]
  );

  const isSelectedCantoActive = Boolean(
    selectedUnit && cantoUnitUid === selectedUnit.uid && phase === 'ALLY'
  );
  const isSelectedIncapacitated = Boolean(
    selectedUnit?.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
  );

  // Reachable tiles via shared BFS
  const reachableTiles = useMemo(() => {
    if (!selectedUnit || selectedUnit.team !== 'ALLY' || phase !== 'ALLY') return new Set<string>();
    if (actionMode.kind !== 'MOVE_OR_ATTACK') return new Set<string>();

    const cantoMode = cantoUnitUid === selectedUnit.uid;
    if (!cantoMode && (selectedUnit.hasMoved || selectedUnit.hasActed)) return new Set<string>();

    const cantoBudget = 2;
    return getReachableTiles({
      unit: selectedUnit,
      units,
      tiles,
      cols,
      rows,
      weather: currentWeather,
      budgetOverride: cantoMode ? cantoBudget : undefined,
    });
  }, [selectedUnit, phase, actionMode, units, tiles, cantoUnitUid, cols, rows, currentWeather]);

  // Boss Skill Mechanic Telegraphs & Danger Tiles (for counterplay visibility)
  const bossTelegraphs = useMemo(
    () => getBossMechanicTelegraphs(units, turn),
    [units, turn]
  );

  const hasGlobalBossTelegraph = useMemo(
    () => bossTelegraphs.some((t) => t.triggersThisEnemyPhase && t.dangerRadius >= 99),
    [bossTelegraphs]
  );

  const bossDangerTileKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const t of bossTelegraphs) {
      if (!t.triggersThisEnemyPhase || t.dangerRadius <= 0 || t.dangerRadius >= 99) continue;
      for (let ty = 0; ty < rows; ty++) {
        for (let tx = 0; tx < cols; tx++) {
          if (manhattanDist(tx, ty, t.bossX, t.bossY) <= t.dangerRadius) {
            keys.add(`${tx}_${ty}`);
          }
        }
      }
    }
    return keys;
  }, [bossTelegraphs, cols, rows]);

  // Auto-advance focus to next ready ally after acting
  const advanceFocusToNextReadyAlly = (nextUnits: BattleUnit[], justActedUid: string) => {
    if (continuousAutoRef.current) return;
    const nextReady = nextUnits.find(
      (u) =>
        u.team === 'ALLY' &&
        u.hp > 0 &&
        u.uid !== justActedUid &&
        !u.hasActed &&
        !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
    );
    if (nextReady) {
      scheduleTimeout(() => {
        setSelectedUid(nextReady.uid);
      }, 220);
    }
  };

  // Check Victory or Defeat
  const checkBattleEnd = (nextUnits: BattleUnit[], nextKills: Record<string, number>, currentTurn: number) => {
    if (endedRef.current || phase === 'ENDED') return false;
    const alliesAlive = nextUnits.some((u) => u.team === 'ALLY' && u.hp > 0);
    const enemiesAlive = nextUnits.some((u) => u.team === 'ENEMY' && u.hp > 0);

    if (!enemiesAlive || !alliesAlive) {
      endedRef.current = true;
      const victory = !enemiesAlive;
      setPhase('ENDED');
      setAutoRunning(false);
      setContinuousAuto(false);
      setCantoUnitUid(null);
      setUndoMove(null);
      scheduleTimeout(() => {
        clearTransientBattleDom();
      }, 1200);
      playSfx(victory ? 'victory' : 'defeat');

      const lootBonusTotal =
        castleBuffs.lootBonusPct +
        (edictSet.has('SPOILS_HUNTER') ? 40 : 0) +
        (activeCitadelStratagemOp === 'SUPPLY_RAID' ? stratagemEval.lootBonusPct : 0) +
        campaignMods.lootDropBonusPct;
      const aliveAlliesEnd = nextUnits.filter((u) => u.team === 'ALLY' && u.hp > 0).length;
      const totalAlliesEnd = Math.max(1, nextUnits.filter((u) => u.team === 'ALLY').length);
      const objectiveEvalEnd = evaluateBattleObjectives({
        mission,
        victory,
        turnsTaken: currentTurn,
        alliesAlive: aliveAlliesEnd,
        alliesTotal: totalAlliesEnd,
        mods: campaignMods,
      });
      const lootMult = victory ? 1 + lootBonusTotal / 100 : 1;
      const objectiveGoldMult = victory ? 1 + objectiveEvalEnd.totalBonusGoldPct / 100 : 1;
      const baseGold = victory
        ? Math.round(mission.rewardsPreview.gold * lootMult * campaignMods.rewardMult * objectiveGoldMult)
        : Math.round(mission.rewardsPreview.gold * 0.25);
      const baseFame = victory
        ? Math.round(mission.rewardsPreview.fame * lootMult * campaignMods.fameMult)
        : 5;
      const baseStones = victory ? Math.round(mission.rewardsPreview.stones * lootMult * campaignMods.rewardMult) : 0;
      const baseWood = victory
        ? Math.round(mission.rewardsPreview.wood * lootMult * campaignMods.rewardMult)
        : Math.round(mission.rewardsPreview.wood * 0.25);
      const baseIron = victory
        ? Math.round(mission.rewardsPreview.iron * lootMult * campaignMods.rewardMult)
        : Math.round(mission.rewardsPreview.iron * 0.25);
      const baseStoneMat = victory
        ? Math.round(mission.rewardsPreview.stoneMat * lootMult * campaignMods.rewardMult)
        : Math.round(mission.rewardsPreview.stoneMat * 0.25);
      const huntingTicketBonus = mission.category === 'HUNTING_GROUND' && mission.difficulty >= 4 ? 1 : 0;
      const ticketsEarned = victory
        ? (mission.difficulty >= 8 ? 5 : mission.difficulty >= 6 ? 4 : mission.difficulty >= 5 ? 3 : mission.difficulty >= 3 ? 2 : 1) +
          huntingTicketBonus
        : 0;
      const sealsEarned = victory
        ? mission.difficulty >= 8
          ? 12
          : mission.difficulty >= 6
          ? 9
          : mission.difficulty >= 5
          ? 7
          : mission.difficulty + 1
        : 1;

      // 전장에서는 경험치가 오르지 않으며 속성은 병서로만 육성
      const heroExpGains = activeHeroIds
        .filter((hid) => Boolean(roster[hid]))
        .map((hid) => {
          const hero = roster[hid];
          const kills = nextKills[hid] ?? 0;
          return {
            heroId: hid,
            expGained: 0,
            leveledUp: false,
            newLevel: hero.level,
            kills,
          };
        });

      const bondGains: BattleResultSummary['bondGains'] = [];
      if (victory) {
        for (let i = 0; i < activeHeroIds.length; i++) {
          for (let j = i + 1; j < activeHeroIds.length; j++) {
            const key = makePairKey(activeHeroIds[i], activeHeroIds[j]);
            const b = bonds[key];
            if (b) {
              const delta = mission.difficulty >= 6 ? 18 : 12;
              const newAff = Math.min(300, b.affinity + delta);
              const newLv = newAff >= 220 ? 3 : newAff >= 120 ? 2 : newAff >= 60 ? 1 : 0;
              bondGains.push({
                pairKey: key,
                heroes: b.heroes,
                delta,
                leveledUp: newLv > b.level,
              });
            }
          }
        }
      }

      const droppedItems: InventoryItem[] = [];
      if (victory) {
        const tierOrder: Rarity[] = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY'];
        const maxIdx = tierOrder.indexOf(mission.rewardsPreview.lootTier);
        const candidates = Object.values(ITEM_TEMPLATES).filter((it) => {
          if (it.craftOnly || it.rouletteOnly || it.rarity === 'MYTHIC') return false;
          const idx = tierOrder.indexOf(it.rarity);
          return idx >= 0 && idx <= maxIdx && idx >= Math.max(0, maxIdx - 1);
        });
        const dropRolls =
          mission.difficulty >= 7 || (mission.category === 'HUNTING_GROUND' && mission.difficulty >= 5) ? 2 : 1;
        for (let r = 0; r < dropRolls; r++) {
          if (r === 1 && Math.random() > 0.55) continue;
          if (candidates.length > 0) {
            const picked = candidates[Math.floor(Math.random() * candidates.length)];
            droppedItems.push({
              instanceId: `loot_${Date.now()}_${r}_${Math.random().toString(36).slice(2, 6)}`,
              templateId: picked.id,
              upgradeLevel: 0,
            });
          }
        }
      }

      const droppedBookGrade = victory ? MILITARY_BOOK_GRADE_BY_DIFFICULTY[mission.difficulty] : undefined;
      const droppedBookCount = victory
        ? getMilitaryBookDropCount(mission.difficulty, mission.category, lootBonusTotal)
        : 0;
      const masterBooksEarned = victory ? 120 + mission.difficulty * 30 : 30;
      const masterTreasureMaterials = victory
        ? rollMasterTreasureBattleDrops({
            victory: true,
            difficulty: mission.difficulty,
            towerFloor: mission.towerFloor,
            raidBossId: mission.raidBossId,
            lootBonusPct: lootBonusTotal,
          })
        : undefined;

      const trainingTokenMult = activeSupplyDef?.tokenYieldBonusPct
        ? 1 + activeSupplyDef.tokenYieldBonusPct / 100
        : 1;
      const trainingTokensEarned =
        mission.isTrainingBattlefield && victory
          ? Math.max(
              10,
              Math.round(
                (mission.trainingTokenReward ?? 16 + mission.difficulty * 6) *
                  trainingTokenMult
              )
            )
          : 0;

      const heroStatsAgg = new Map<string, { damageDealt: number; healingDone: number }>();
      for (const stat of Object.values(contributionRef.current)) {
        if (stat.team !== 'ALLY') continue;
        const cur = heroStatsAgg.get(stat.heroId) ?? { damageDealt: 0, healingDone: 0 };
        cur.damageDealt += stat.damageDealt;
        cur.healingDone += stat.healingDone;
        heroStatsAgg.set(stat.heroId, cur);
      }
      const heroDamageStats = activeHeroIds
        .map((hid) => ({
          heroId: hid,
          damageDealt: heroStatsAgg.get(hid)?.damageDealt ?? 0,
          healingDone: heroStatsAgg.get(hid)?.healingDone ?? 0,
          kills: nextKills[hid] ?? 0,
        }))
        .sort((a, b) => b.damageDealt - a.damageDealt || b.kills - a.kills);

      const battleRunId = `${mission.id}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      const defeatedEnemyIds = Array.from(
        new Set(
          nextUnits
            .filter((u) => u.team === 'ENEMY' && u.hp <= 0)
            .map((u) => u.heroId)
        )
      );
      const battleLootRewards = victory
        ? rollBattleLootDrops({
            victory: true,
            mission,
            day: citadelGovernance?.day ?? 1,
            turnsTaken: currentTurn,
            defeatedEnemyIds,
            lootBonusPct: lootBonusTotal,
            battleRunId,
          })
        : [];

      const heroEndTroopRatios: Record<string, number> = {};
      const heroInBattleHealedMap: Record<string, number> = {};
      const fallenHeroIds: string[] = [];
      for (const u of nextUnits) {
        if (u.team !== 'ALLY' || !u.heroId) continue;
        const ratio = Math.max(0, Math.min(1, u.hp / Math.max(1, u.stats.maxHp)));
        heroEndTroopRatios[u.heroId] = ratio;
        if ((u.inBattleHealedTotal ?? 0) > 0) {
          heroInBattleHealedMap[u.heroId] = Math.round(u.inBattleHealedTotal!);
        }
        if (u.hp <= 0) {
          fallenHeroIds.push(u.heroId);
        }
      }
      const lordFinanceLoot = computeBattleLordFinanceLoot(mission, victory);
      const recoveryReport = buildBattleRecoveryReport({
        save: {
          day: citadelGovernance?.day ?? 1,
          gold: 0,
          food: food ?? 0,
          roster,
          buildings,
          specialRegiments,
          warArts,
          strategicFlags,
          strategyTechLevels: citadelGovernance?.strategyTechLevels,
          bonds,
          conqueredProvinceIds: [],
        } as unknown as import('../types/game').GameSaveState,
        battleRunId,
        heroEndTroopRatios,
        heroInBattleHealedMap,
        fallenHeroIds,
      });

      const builtSummary: BattleResultSummary = {
        victory,
        mission,
        turnsTaken: currentTurn,
        goldEarned: baseGold,
        fameEarned: baseFame,
        stonesEarned: baseStones,
        woodEarned: baseWood,
        ironEarned: baseIron,
        stoneMatEarned: baseStoneMat,
        ticketsEarned,
        sealsEarned,
        trainingTokensEarned,
        heroExpGains,
        bondGains,
        droppedItems,
        droppedBookGrade,
        droppedBookCount,
        masterBooksEarned,
        masterTreasureMaterials,
        heroDamageStats,
        commanderTacticsUsed: commanderTacticsUsedRef.current,
        battleRunId,
        defeatedEnemyIds,
        battleLootRewards,
        heroEndTroopRatios,
        militaryFundEarned: lordFinanceLoot.militaryFundEarned,
        munitionsEarned: lordFinanceLoot.munitionsEarned,
        recoveryReport,
      };

      setSummary(builtSummary);
      return true;
    }
    return false;
  };

  // Handle Ally Move (normal or Canto)
  const moveSelectedUnitTo = (tx: number, ty: number) => {
    if (!selectedUnit || !reachableTiles.has(`${tx},${ty}`)) return;
    playSfx('move');
    const distMoved = manhattanDist(selectedUnit.x, selectedUnit.y, tx, ty);
    const wasCanto = cantoUnitUid === selectedUnit.uid;

    if (!wasCanto) {
      setUndoMove({
        uid: selectedUnit.uid,
        x: selectedUnit.x,
        y: selectedUnit.y,
        movedDistThisTurn: selectedUnit.movedDistThisTurn,
      });
    } else {
      setUndoMove(null);
    }

    const nextUnits = units.map((u) =>
      u.uid === selectedUnit.uid
        ? {
            ...u,
            x: tx,
            y: ty,
            hasMoved: true,
            movedDistThisTurn: wasCanto ? u.movedDistThisTurn : distMoved,
          }
        : u
    );
    setUnits(nextUnits);
    setPinnedTileCoords({ x: tx, y: ty });
    if (wasCanto) {
      setCantoUnitUid(null);
      setRingUnitUid(null);
      if (!endedRef.current) {
        advanceFocusToNextReadyAlly(nextUnits, selectedUnit.uid);
      }
    } else {
      setRingUnitUid(selectedUnit.uid);
      setShowRingSkills(false);
    }
  };

  const handleUndoMove = () => {
    if (phase !== 'ALLY' || autoRunning || !undoMove) return;
    const unit = units.find((u) => u.uid === undoMove.uid && u.hp > 0);
    if (!unit || unit.hasActed) {
      setUndoMove(null);
      return;
    }
    playSfx('select');
    setUnits((prev) =>
      prev.map((u) =>
        u.uid === undoMove.uid
          ? {
              ...u,
              x: undoMove.x,
              y: undoMove.y,
              hasMoved: false,
              movedDistThisTurn: undoMove.movedDistThisTurn,
            }
          : u
      )
    );
    setSelectedUid(undoMove.uid);
    setRingUnitUid(undoMove.uid);
    setShowRingSkills(false);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    setUndoMove(null);
  };

  // Helper: Yellow Turban / Zhang Liang Wounded-to-Allies Aura & Reaction Pulse
  const triggerYellowTurbanPulse = (
    caster: BattleUnit,
    extraWoundedRef: number,
    allUnits: BattleUnit[]
  ) => {
    const pulse = computeYellowTurbanWoundedReturnPulse(caster, allUnits, extraWoundedRef);
    if (!pulse.active) return;
    let totalReturned = 0;
    for (const rec of pulse.recipients) {
      const targetAlly = allUnits.find((u) => u.uid === rec.uid && u.hp > 0);
      if (!targetAlly) continue;
      if (rec.healAmount > 0) {
        targetAlly.hp = Math.min(targetAlly.stats.maxHp, targetAlly.hp + rec.healAmount);
        totalReturned += rec.healAmount;
        triggerCellVfx(targetAlly.x, targetAlly.y, 'HEAL_AURA', '#EAB308');
        spawnPopup(targetAlly.x, targetAlly.y, `태평 환원 ↑${rec.healAmount}`, 'HEAL');
      }
      if (pulse.grantsShield && rec.shieldFallback) {
        targetAlly.statuses = [
          ...targetAlly.statuses.filter((s) => s.type !== 'SHIELD'),
          { type: 'SHIELD', turns: 2 },
        ];
      }
      if (pulse.grantsDefUp) {
        targetAlly.statuses = [
          ...targetAlly.statuses.filter((s) => s.type !== 'DEF_UP'),
          { type: 'DEF_UP', turns: 1 },
        ];
      }
      if (pulse.grantsAtkUp) {
        targetAlly.statuses = [
          ...targetAlly.statuses.filter((s) => s.type !== 'ATK_UP'),
          { type: 'ATK_UP', turns: 2 },
        ];
      }
      if (pulse.spGain > 0) {
        targetAlly.sp = Math.min(targetAlly.stats.maxSp, targetAlly.sp + pulse.spGain);
      }
    }
    if (pulse.recipients.length > 0 && (totalReturned > 0 || pulse.grantsShield)) {
      addLog(
        `[황건 태평환원] ${caster.name}의 부상 병력 일부를 주변 아군 ${pulse.recipients.length}부대에 환원!${totalReturned > 0 ? ` (총 +${totalReturned} 회복)` : ''}`,
        'HEAL'
      );
    }
  };

  // Helper: Apply damage to a unit with Hyeonmu Rear-Guard / Spearman / Heirloom Regiment adjacent cover
  const applyDamageWithSpearCover = (
    targetRef: BattleUnit,
    rawDamage: number,
    allUnits: BattleUnit[],
    isMelee: boolean,
    logPrefix: string,
    tone: string,
    attackerRef?: BattleUnit,
    nextKillsRef?: Record<string, number>
  ) => {
    triggerHitFlash(targetRef.uid);
    if (targetRef.team === 'ALLY') {
      const hyeonmuRear = getHyeonmuRearGuardForUnit(targetRef, allUnits);
      if (hyeonmuRear) {
        const absorbed = Math.max(4, Math.round(rawDamage * (hyeonmuRear.absorbPct / 100)));
        const net = Math.max(4, rawDamage - absorbed);
        const guardianTaken = Math.max(
          3,
          Math.round(absorbed * (1 - hyeonmuRear.guardianTakenMitigationRatio))
        );
        targetRef.hp = Math.max(0, targetRef.hp - net);
        hyeonmuRear.guardian.hp = Math.max(0, hyeonmuRear.guardian.hp - guardianTaken);
        triggerHitFlash(hyeonmuRear.guardian.uid);
        triggerCellVfx(hyeonmuRear.guardian.x, hyeonmuRear.guardian.y, 'SHIELD_CLASH', '#7DD3FC');
        triggerCellVfx(targetRef.x, targetRef.y, 'ARMOR_DEFLECT', '#93C5FD');
        triggerBoardTrajectory(
          hyeonmuRear.guardian.x,
          hyeonmuRear.guardian.y,
          targetRef.x,
          targetRef.y,
          'SPEAR_LUNGE',
          '#7DD3FC'
        );
        spawnPopup(targetRef.x, targetRef.y, `사병 ↓${net}`, 'DAMAGE');
        spawnPopup(hyeonmuRear.guardian.x, hyeonmuRear.guardian.y, `현무 후방수호 ↓${guardianTaken}`, 'INFO');
        addLog(
          `${logPrefix} ${net} 피해! ([현무 후방수호] ${hyeonmuRear.guardian.name}이(가) ${hyeonmuRear.absorbPct}% 분담 → 감경 피해 ${guardianTaken})`,
          tone
        );
        if (hyeonmuRear.guardian.hp > 0) {
          hyeonmuRear.guardian.sp = Math.min(
            hyeonmuRear.guardian.stats.maxSp,
            hyeonmuRear.guardian.sp + hyeonmuRear.spGrantEach
          );
          if (hyeonmuRear.isHeirloom && targetRef.hp > 0) {
            targetRef.sp = Math.min(
              targetRef.stats.maxSp,
              targetRef.sp + hyeonmuRear.spGrantEach
            );
          }
          if (attackerRef && attackerRef.hp > 0) {
            const reflectDmg = Math.max(
              8,
              Math.round(hyeonmuRear.guardian.stats.def * hyeonmuRear.reflectDefRatio)
            );
            attackerRef.hp = Math.max(0, attackerRef.hp - reflectDmg);
            triggerHitFlash(attackerRef.uid);
            spawnPopup(attackerRef.x, attackerRef.y, `철옹 반탄 ↓${reflectDmg}`, 'DAMAGE');
            if (hyeonmuRear.isHeirloom && attackerRef.hp > 0) {
              applyStatusSafe(attackerRef, 'SLOW', 1, hyeonmuRear.guardian, allUnits);
            }
            addLog(
              `[현무철옹위 · 후방 수호 반탄] ${hyeonmuRear.guardian.name}이(가) ${attackerRef.name}에게 ${reflectDmg} 반탄 피해 & SP+${hyeonmuRear.spGrantEach}!`,
              'SYNERGY'
            );
            if (attackerRef.hp === 0) {
              if (nextKillsRef) {
                nextKillsRef[hyeonmuRear.guardian.heroId] =
                  (nextKillsRef[hyeonmuRear.guardian.heroId] ?? 0) + 1;
              }
              triggerKillExplosion(
                attackerRef.x,
                attackerRef.y,
                attackerRef.name,
                'ALLY',
                Boolean(attackerRef.isBoss)
              );
              addLog(`적 ${attackerRef.name} 반탄 격파!`, 'VICTORY');
            }
          }
        } else {
          triggerKillExplosion(
            hyeonmuRear.guardian.x,
            hyeonmuRear.guardian.y,
            hyeonmuRear.guardian.name,
            'ENEMY',
            false
          );
          addLog(`${hyeonmuRear.guardian.name} 후방 수호 중 전사!`, 'WARN');
        }
        if (targetRef.hp > 0) {
          triggerYellowTurbanPulse(targetRef, net, allUnits);
        }
        return;
      }

      const danyangGuard = allUnits.find(
        (u) =>
          u.team === 'ALLY' &&
          u.uid !== targetRef.uid &&
          u.hp > 0 &&
          !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
          (u.specialRegimentId === 'danyang' || unitHasSkill(u, 'reg_danyang_cheolbyeok')) &&
          (u.isGuarding || u.statuses.some((s) => s.type === 'SHIELD' || s.type === 'DEF_UP')) &&
          manhattanDist(u.x, u.y, targetRef.x, targetRef.y) <= 1
      );
      const baegibyeongGuard = allUnits.find(
        (u) =>
          u.team === 'ALLY' &&
          u.uid !== targetRef.uid &&
          u.hp > 0 &&
          !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
          u.specialRegimentId === 'baegibyeong' &&
          Boolean(u.specialRegimentHeirloomActive) &&
          manhattanDist(u.x, u.y, targetRef.x, targetRef.y) <= 1
      );
      const spear = isMelee ? getCoveringSpearman(targetRef, allUnits) : null;
      const cheongjuGuard = isMelee
        ? allUnits.find(
            (u) =>
              u.team === 'ALLY' &&
              u.uid !== targetRef.uid &&
              u.hp > 0 &&
              !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
              u.specialRegimentId === 'cheongju' &&
              Boolean(u.specialRegimentHeirloomActive) &&
              manhattanDist(u.x, u.y, targetRef.x, targetRef.y) <= 1
          )
        : undefined;
      const guard = danyangGuard ?? baegibyeongGuard ?? spear ?? cheongjuGuard;
      if (guard) {
        const absorbPct = danyangGuard
          ? danyangGuard.specialRegimentHeirloomActive
            ? (danyangGuard.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL
              ? 0.65
              : 0.5
            : 0.35
          : baegibyeongGuard
          ? (baegibyeongGuard.specialRegimentLevel ?? 1) >= 10
            ? 0.38
            : 0.3
          : spear
          ? spear.troopClass === 'halberdier'
            ? 0.32
            : 0.25
          : (cheongjuGuard?.specialRegimentLevel ?? 1) >= 10
          ? 0.28
          : 0.2;
        const guardTag = danyangGuard
          ? '단양 철벽 엄호'
          : baegibyeongGuard
          ? '백이 충의 수호'
          : spear
          ? '창진 엄호'
          : '청주 철벽 엄호';
        const absorbed = Math.max(4, Math.round(rawDamage * absorbPct));
        const net = Math.max(4, rawDamage - absorbed);
        targetRef.hp = Math.max(0, targetRef.hp - net);
        guard.hp = Math.max(0, guard.hp - absorbed);
        triggerHitFlash(guard.uid);
        triggerCellVfx(guard.x, guard.y, 'SHIELD_CLASH', '#7DD3FC');
        triggerCellVfx(targetRef.x, targetRef.y, 'ARMOR_DEFLECT', '#93C5FD');
        triggerBoardTrajectory(guard.x, guard.y, targetRef.x, targetRef.y, 'SPEAR_LUNGE', '#7DD3FC');
        spawnPopup(targetRef.x, targetRef.y, `사병 ↓${net}`, 'DAMAGE');
        spawnPopup(guard.x, guard.y, `${guardTag} ↓${absorbed}`, 'INFO');
        addLog(`${logPrefix} ${net} 피해! ([${guardTag}] ${guard.name}이(가) ${absorbed} 대신 감수)`, tone);
        if (targetRef.hp > 0) {
          triggerYellowTurbanPulse(targetRef, net, allUnits);
        }
        if (guard.hp === 0) {
          triggerKillExplosion(guard.x, guard.y, guard.name, 'ENEMY', false);
          addLog(`${guard.name} 엄호 중 전사!`, 'WARN');
        }
        return;
      }
    }
    targetRef.hp = Math.max(0, targetRef.hp - rawDamage);
    spawnPopup(targetRef.x, targetRef.y, `사병 ↓${rawDamage}`, 'DAMAGE');
    addLog(`${logPrefix} ${rawDamage} 피해.`, tone);
    if (targetRef.hp > 0 && targetRef.team === 'ALLY') {
      triggerYellowTurbanPulse(targetRef, rawDamage, allUnits);
    }
    // 신화 전선 진해창룡 [조생]: 물 위에서 피격 시 부상병 100~300 회복 (매 턴 1회)
    if (
      targetRef.hp > 0 &&
      tiles[targetRef.y]?.[targetRef.x] === 'RIVER' &&
      unitHasTreasure(targetRef, 'shp_jinhae_changryong') &&
      !josaengTurnUsedUidsRef.current.has(targetRef.uid)
    ) {
      josaengTurnUsedUidsRef.current.add(targetRef.uid);
      const josaengHeal = 100 + Math.floor(Math.random() * 201);
      targetRef.hp = Math.min(targetRef.stats.maxHp, targetRef.hp + josaengHeal);
      triggerCellVfx(targetRef.x, targetRef.y, 'HEAL_AURA', '#38BDF8');
      spawnPopup(targetRef.x, targetRef.y, `조생 ↑${josaengHeal}`, 'HEAL');
      addLog(`[진해창룡 · 조생] ${targetRef.name}이(가) 수상 피격 회복으로 부상병 ${josaengHeal}명 수습!`, 'HEAL');
    }
  };

  // Apply status effect cleanly
  const applyStatusSafe = (
    unitRef: BattleUnit,
    statusType: StatusEffectType,
    turns: number,
    attacker?: BattleUnit,
    allUnits?: BattleUnit[],
    baseChance = 1
  ): boolean => {
    const unitPool = allUnits ?? units;
    const bossSupremeActive = isBossSupremeSkillActive(mission);
    // 적 보스 전용 [이화]: 특수/고난이도(악몽+)·시나리오 보스전에서 자신이 의심·혼란·함락·패주 상태가 되면 70% 확률로 2칸 내 부하에게 전가
    if (
      bossSupremeActive &&
      unitRef.team === 'ENEMY' &&
      unitRef.isBoss &&
      unitRef.hp > 0 &&
      (statusType === 'CONFUSION' ||
        statusType === 'MORALE_DOWN' ||
        statusType === 'STUN' ||
        statusType === 'ROUT') &&
      Math.random() < 0.7
    ) {
      const subordinate = unitPool.find(
        (sub) =>
          sub.team === 'ENEMY' &&
          !sub.isBoss &&
          sub.uid !== unitRef.uid &&
          sub.hp > 0 &&
          manhattanDist(unitRef.x, unitRef.y, sub.x, sub.y) <= 2
      );
      if (subordinate) {
        const transRes = evaluateAndApplyUnitStatus({
          unit: subordinate,
          statusType,
          turns,
          attacker,
          allUnits: unitPool,
          baseChance,
          rng: Math.random,
        });
        spawnPopup(unitRef.x, unitRef.y, '이화 전가!', 'INFO');
        if (transRes.applied) {
          spawnPopup(subordinate.x, subordinate.y, STATUS_SHORT[statusType] ?? '', 'INFO');
        }
        addLog(
          `[적 보스 · 이화] ${unitRef.name}이(가) [${STATUS_SHORT[statusType] ?? statusType}] 효과를 2칸 내 부하 ${subordinate.name}에게 전가했습니다!`,
          'WARN'
        );
        return transRes.applied;
      }
    }

    const res = evaluateAndApplyUnitStatus({
      unit: unitRef,
      statusType,
      turns,
      attacker,
      allUnits: unitPool,
      baseChance,
      rng: Math.random,
    });
    if (!res.applied) {
      if (res.popupText) {
        spawnPopup(unitRef.x, unitRef.y, res.popupText, res.reversed ? 'HEAL' : 'INFO');
      }
      if (res.reversed) {
        addLog(
          `[적 디버프 역제 발동] ${unitRef.name}이(가) 깃발·도작의 역제 권능으로 상태이상을 무력화하고 기력 +${res.reversalSpGain ?? 8} 및 전술 버프를 획득했습니다!`,
          'SYNERGY'
        );
      }
      return false;
    }
    spawnPopup(unitRef.x, unitRef.y, STATUS_SHORT[statusType] ?? '', 'INFO');
    return true;
  };

  const applyGuixinPostHitUI = (
    attacker: BattleUnit,
    target: BattleUnit,
    prevHp: number,
    allUnits: BattleUnit[]
  ) => {
    if (!isGuixinRegimentUnit(attacker)) return;
    const lv = Math.max(1, attacker.specialRegimentLevel ?? 1);
    const isMax = lv >= 10;
    const hadCollapseTrigger =
      (prevHp > 0 && target.hp === 0) ||
      target.statuses.some((s) => s.type === 'ROUT' || s.type === 'CONFUSION');
    if (target.hp > 0 && target.statuses.some((s) => s.type === 'MORALE_DOWN')) {
      if (applyStatusSafe(target, 'ROUT', 2, attacker, allUnits)) {
        addLog(`[귀심영 · 사기 붕괴] ${target.name}의 사기가 무너져 궤주 상태에 빠졌습니다!`, 'SYNERGY');
      }
    }
    if (hadCollapseTrigger) {
      const spSteal = isMax ? 18 : 12;
      let stolenCount = 0;
      allUnits.forEach((foe) => {
        if (foe.team !== attacker.team && foe.hp > 0 && manhattanDist(foe.x, foe.y, target.x, target.y) <= 1) {
          const drained = Math.min(foe.sp, spSteal);
          foe.sp = Math.max(0, foe.sp - spSteal);
          if (drained > 0) stolenCount += 1;
        }
      });
      const allySp = isMax ? 10 : 6;
      let buffedAllies = 0;
      allUnits.forEach((ally) => {
        if (ally.team === attacker.team && ally.hp > 0 && manhattanDist(ally.x, ally.y, attacker.x, attacker.y) <= 2) {
          const healAmt = Math.max(5, Math.round(ally.stats.maxHp * 0.06));
          ally.sp = Math.min(ally.stats.maxSp, ally.sp + allySp);
          ally.hp = Math.min(ally.stats.maxHp, ally.hp + healAmt);
          spawnPopup(ally.x, ally.y, `귀심 공명 ↑${healAmt} +${allySp}SP`, 'HEAL');
          buffedAllies += 1;
        }
      });
      if (stolenCount > 0 || buffedAllies > 0) {
        addLog(
          `[귀심영 · 공포 파급] 궤주/혼란/격파 공명으로 주위 적 SP-${spSteal} 탈취 & 아군 ${buffedAllies}부대 기력 +${allySp}·병력 6% 회복!`,
          'SYNERGY'
        );
      }
    }
  };

  const applyCheonsimPostHitUI = (
    attacker: BattleUnit,
    target: BattleUnit,
    totalDmg: number,
    allUnits: BattleUnit[],
    nextKillsRef: Record<string, number>
  ) => {
    if (!isCheonsimRegimentUnit(attacker)) return;
    if (totalDmg > 0) {
      const healAmt = Math.max(6, Math.round(totalDmg * getCheonsimHealConvertRatio(attacker)));
      const injured = allUnits
        .filter(
          (u) =>
            u.team === attacker.team &&
            u.hp > 0 &&
            u.hp < u.stats.maxHp &&
            manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 3
        )
        .sort((a, b) => a.hp / Math.max(1, a.stats.maxHp) - b.hp / Math.max(1, b.stats.maxHp))[0];
      if (injured) {
        injured.hp = Math.min(injured.stats.maxHp, injured.hp + healAmt);
        triggerCellVfx(injured.x, injured.y, 'HEAL_AURA', '#4CA97E');
        spawnPopup(injured.x, injured.y, `태화 환원 ↑${healAmt}`, 'HEAL');
        addLog(`[천심도사단 · 태화 영부] ${attacker.name}의 타격 기운으로 ${injured.name} 병력 ${healAmt} 회복!`, 'HEAL');
      }
    }
    if (attacker.specialRegimentHeirloomActive) {
      if (target.hp > 0 && target.statuses.some((s) => s.type === 'SHIELD' || s.type === 'ATK_UP')) {
        target.statuses = target.statuses.filter((s) => s.type !== 'SHIELD' && s.type !== 'ATK_UP');
        spawnPopup(target.x, target.y, '영부 해제!', 'INFO');
      }
      const pulseDmg = Math.max(8, Math.round(attacker.stats.mag * 0.25));
      const splashFoes = allUnits.filter(
        (foe) =>
          foe.team !== attacker.team &&
          foe.uid !== target.uid &&
          foe.hp > 0 &&
          manhattanDist(foe.x, foe.y, target.x, target.y) <= 1
      );
      splashFoes.forEach((foe) => {
        foe.hp = Math.max(0, foe.hp - pulseDmg);
        triggerCellVfx(foe.x, foe.y, 'BAGUA_SEAL', '#38BDF8');
        triggerHitFlash(foe.uid);
        spawnPopup(foe.x, foe.y, `태화 파동 ↓${pulseDmg}`, 'DAMAGE');
        if (foe.hp === 0) {
          nextKillsRef[attacker.heroId] = (nextKillsRef[attacker.heroId] ?? 0) + 1;
          triggerKillExplosion(foe.x, foe.y, foe.name, 'ALLY', Boolean(foe.isBoss));
          addLog(`${foe.name} 격파!`, 'VICTORY');
        }
      });
    }
  };

  const getEffectiveSkillAoeRadius = (
    unit: BattleUnit,
    sk: SkillDef,
    unitFormationId?: FormationId
  ): number => {
    if (
      sk.id === 'reg_musang_pokryeol' &&
      isLubuBingzhouFullConditionActive(unit, unitFormationId ?? unit.formationId ?? formationId)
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
  };

  // 합동기·연계 공격·지원 사격·원사 반응 사격 시스템 전면 제거됨

  // Helper: Trigger 용담은창 [난참] once per turn per wielder after first attack or spear skill
  const triggerDragonSpearNancham = (
    wielder: BattleUnit,
    nextUnits: BattleUnit[],
    nextKills: Record<string, number>
  ) => {
    if (wielder.team !== 'ALLY' || wielder.hp <= 0) return;
    if (!unitHasWeapon(wielder, 'wpn_dragon_spear')) return;
    if (nanchamUsedUnitUidsRef.current.has(wielder.uid)) return;
    const adjacentEnemies = nextUnits.filter(
      (u) => u.team === 'ENEMY' && u.hp > 0 && manhattanDist(u.x, u.y, wielder.x, wielder.y) <= 1
    );
    if (adjacentEnemies.length === 0) return;
    nanchamUsedUnitUidsRef.current.add(wielder.uid);
    const nanchamLv = wielder.skillLevels['stg_nancham'] ?? 1;
    const nanchamPct = getSkillStageDamagePct('stg_nancham', nanchamLv);
    const nanchamDmg = Math.max(10, Math.round(wielder.stats.atk * (nanchamPct / 100)));
    adjacentEnemies.forEach((adj) => {
      adj.hp = Math.max(0, adj.hp - nanchamDmg);
      triggerCellVfx(adj.x, adj.y, 'SPEAR_THRUST', '#A855F7');
      triggerHitFlash(adj.uid, false);
      spawnPopup(adj.x, adj.y, `난참(${nanchamLv}단계) ↓${nanchamDmg}`, 'DAMAGE');
      if (adj.hp === 0) {
        nextKills[wielder.heroId] = (nextKills[wielder.heroId] ?? 0) + 1;
        triggerKillExplosion(adj.x, adj.y, adj.name, 'ALLY', Boolean(adj.isBoss));
        addLog(`[용담은창 · 난참(${nanchamLv}단계)] ${wielder.name}이(가) ${adj.name} 격파!`, 'VICTORY');
      }
    });
    addLog(
      `[용담은창 · 난참(${nanchamLv}단계)] ${wielder.name}의 은창 회전 참격(${nanchamPct}%)으로 주변 적 ${adjacentEnemies.length}부대에 각 ${nanchamDmg} 피해!`,
      'SYNERGY'
    );
  };

  // Handle Ally Basic Attack
  const executeBasicAttack = (
    attacker: BattleUnit,
    defender: BattleUnit,
    snapshotUnits: BattleUnit[] = units,
    snapshotKills: Record<string, number> = killTracker
  ) => {
    if (endedRef.current) {
      return { nextUnits: snapshotUnits, nextKills: snapshotKills };
    }
    setUndoMove(null);
    const targetTerrain = tiles[defender.y]?.[defender.x] ?? 'PLAIN';
    const attackerTerrain = tiles[attacker.y]?.[attacker.x] ?? 'PLAIN';
    const attFormation: FormationId = attacker.formationId ?? (attacker.team === 'ALLY' ? formationId : enemyFormationId);
    const defFormation: FormationId = defender.formationId ?? (defender.team === 'ALLY' ? formationId : enemyFormationId);
    const preview = previewAttackDamage({
      attacker,
      defender,
      allUnits: snapshotUnits,
      bonds,
      weather: currentWeatherRef.current,
      targetTerrain,
      attackerTerrain,
      formationId: attFormation,
      attackerFormationId: attFormation,
      defenderFormationId: defFormation,
      formationLevel: getDocLv(attFormation),
      formationLevels,
      formationGrades,
    });

    const evadeChance =
      defender.stats.evadeRate +
      TERRAIN_INFO[targetTerrain].evadeBonus +
      (currentWeatherRef.current === 'FOG' ? 10 : currentWeatherRef.current === 'SNOW' ? -5 : 0) +
      (defender.traits.includes('phantom_step') && targetTerrain === 'FOREST' ? 15 : 0);

    const liveCrit = getUnitLiveCritProfile(attacker, attacker.team === 'ALLY' ? attFormation : undefined);

    let dmg = preview.estimatedDamage;
    let isCrit = false;
    let simgongRes: ReturnType<typeof resolveSimgongConsecutiveStrikes> | null = null;

    const hitRoll = Math.random() * 100;
    const evaded = hitRoll < Math.max(0, Math.min(45, evadeChance - 12));
    if (attacker.team === 'ALLY' && isSimgongCampUnit(attacker)) {
      const baseHitDamage = evaded ? Math.round(preview.estimatedDamage * 0.45) : preview.estimatedDamage;
      const nearbyAlliesCount = snapshotUnits.filter(
        (u) =>
          u.team === attacker.team &&
          u.uid !== attacker.uid &&
          u.hp > 0 &&
          manhattanDist(u.x, u.y, attacker.x, attacker.y) <= 2
      ).length;
      simgongRes = resolveSimgongConsecutiveStrikes({
        attacker,
        defender,
        baseHitDamage,
        critRate: evaded ? 0 : preview.estimatedCritRate,
        critDmgPct: attacker.stats.critDmgPct,
        nearbyAlliesCount,
        isSkill: false,
      });
      dmg = simgongRes.totalDamage;
      isCrit = simgongRes.critCount > 0;
      if (evaded) {
        addLog(`${attacker.name}의 공격을 ${defender.name}이(가) 회피 자세로 흘렸으나 심공 연격이 이어집니다!`, 'WARN');
      }
    } else if (evaded) {
      dmg = Math.round(dmg * 0.45);
      addLog(`${attacker.name}의 공격을 ${defender.name}이(가) 회피 자세로 흘렸습니다 (${dmg})`, 'WARN');
    } else {
      const critRoll = Math.random() * 100;
      if (critRoll < preview.estimatedCritRate) {
        isCrit = true;
        const critMult = getBingzhouCritMultiplier(
          attacker,
          attacker.team === 'ALLY' ? attFormation : undefined,
          defender
        );
        dmg = Math.round(dmg * critMult);
      }
    }

    const nextUnits = snapshotUnits.map((u) => ({ ...u }));
    const attRef = nextUnits.find((u) => u.uid === attacker.uid)!;
    const defRef = nextUnits.find((u) => u.uid === defender.uid)!;
    const nextKills = { ...snapshotKills };

    const spReward = 12;

    const isRangedShot = TROOP_CLASSES[attRef.troopClass].family === 'ARCHER';
    triggerActiveActorRibbon(attRef.name, attRef.team);
    triggerActingAnim(attRef.uid, getDirectionalLunge(attRef.x, attRef.y, defRef.x, defRef.y));
    if (preview.momentumPct >= 14) {
      triggerHorseChargeCutIn('분습');
    }
    const troopVfxProfile = triggerTroopStrikeVfx(attRef, defRef, isCrit);

    const enemyCorpsMitigationPct =
      defRef.team === 'ENEMY' ? getEnemyCorpsDamageReductionPct(defRef.enemyCorpsId) : 0;
    const finalDmg =
      enemyCorpsMitigationPct > 0
        ? Math.max(1, Math.round(dmg * (1 - enemyCorpsMitigationPct / 100)))
        : dmg;
    if (isCrit) {
      triggerBoardShake('SUPER_QUAKE');
      triggerScreenFlash('CRIT');
      triggerCellVfx(defRef.x, defRef.y, 'GOLDEN_CROSS_SLASH', '#F5B041');
      triggerCritSkillBurst(defRef.x, defRef.y, troopVfxProfile.accentColor, false);
      triggerImpactBanner(
        simgongRes ? `심공 ${simgongRes.hits.length}연격 치명!` : troopVfxProfile.calloutText ?? '치명 일격!',
        `${attRef.name} → ${defRef.name} (${finalDmg} 피해)`,
        troopVfxProfile.accentColor
      );
    } else if (!isRangedShot) {
      triggerCellVfx(defRef.x, defRef.y, 'SHOCKWAVE', troopVfxProfile.accentColor);
    }

    playSfx(isCrit ? 'crit' : isRangedShot ? 'hit' : 'clash');
    triggerHitFlash(defRef.uid, isCrit);
    spawnPopup(
      defRef.x,
      defRef.y,
      simgongRes
        ? `심공 ${simgongRes.hits.length}연격 ↓${finalDmg}`
        : isCrit
        ? `치명타 ↓${finalDmg}`
        : `사병 ↓${finalDmg}`,
      isCrit ? 'CRIT' : 'DAMAGE'
    );

    const prevDefHp = defRef.hp;
    defRef.hp = Math.max(0, defRef.hp - finalDmg);
    attRef.hasActed = true;
    attRef.hasMoved = true;
    attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + spReward);

    const momLabel = preview.momentumPct > 0 ? ` [돌격 +${preview.momentumPct}%]` : preview.cavalryIntercepted ? ' [창진 저지]' : '';
    const corpMitLabel = enemyCorpsMitigationPct > 0 ? ` [적편제 -${enemyCorpsMitigationPct}%]` : '';
    const critTag = isCrit
      ? liveCrit.critRate === 80
        ? '치명타[월아천충 80%] '
        : '치명타 '
      : '';
    addLog(`${attRef.name} → ${defRef.name} ${critTag}${finalDmg} 피해${momLabel}${corpMitLabel}`, isCrit ? 'CRIT' : 'DAMAGE');

    if (simgongRes) {
      if (simgongRes.totalHeal > 0 && attRef.hp > 0) {
        attRef.hp = Math.min(attRef.stats.maxHp, attRef.hp + simgongRes.totalHeal);
        spawnPopup(attRef.x, attRef.y, `심공 흡수 ↑${simgongRes.totalHeal}`, 'HEAL');
      }
      if (simgongRes.totalTianyuSpGain > 0) {
        attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + simgongRes.totalTianyuSpGain);
        spawnPopup(attRef.x, attRef.y, `심공 SP+${simgongRes.totalTianyuSpGain}`, 'INFO');
      }
      if (simgongRes.totalStolenSp > 0) {
        defRef.sp = Math.max(0, defRef.sp - simgongRes.totalStolenSp);
        const nearbyGrantEach = simgongRes.hits.reduce((sum, h) => sum + h.nearbyAllySpEach, 0);
        if (nearbyGrantEach > 0) {
          nextUnits.forEach((ally) => {
            if (
              ally.team === attRef.team &&
              ally.uid !== attRef.uid &&
              ally.hp > 0 &&
              manhattanDist(attRef.x, attRef.y, ally.x, ally.y) <= 2
            ) {
              ally.sp = Math.min(ally.stats.maxSp, ally.sp + nearbyGrantEach);
              spawnPopup(ally.x, ally.y, `기력 공명 +${nearbyGrantEach}`, 'INFO');
            }
          });
        }
      }
      addLog(
        `[심공유파 ${simgongRes.hits.length}연격] 친화 병력 흡수 +${simgongRes.totalHeal}${
          simgongRes.critCount > 0 ? ` · 치명 ${simgongRes.critCount}회` : ''
        }${simgongRes.totalTianyuSpGain > 0 ? ` · 전예 SP+${simgongRes.totalTianyuSpGain}` : ''}${
          simgongRes.totalStolenSp > 0 ? ` · 적 SP ${simgongRes.totalStolenSp} 강탈(주변 아군 공급)` : ''
        }`,
        'SYNERGY'
      );
    }

    if (attRef.team === 'ALLY' && isGuixinRegimentUnit(attRef)) {
      applyGuixinPostHitUI(attRef, defRef, prevDefHp, nextUnits);
    }
    if (attRef.team === 'ALLY' && isCheonsimRegimentUnit(attRef)) {
      applyCheonsimPostHitUI(attRef, defRef, dmg, nextUnits, nextKills);
    }

    if (attRef.traits.includes('fire_master') && attRef.element === 'FIRE' && defRef.hp > 0) {
      applyStatusSafe(defRef, 'BURN', 2, attRef, nextUnits);
    }

    // 0-B. Special Regiment Heirloom Basic Attack Triggers
    const defenderWasGuarding = defender.isGuarding;
    const adjBondCount = getAdjacentBondedAllies(attRef, defRef, nextUnits, bonds).length;
    if (attRef.specialRegimentHeirloomActive && attRef.specialRegimentId) {
      if (attRef.specialRegimentId === 'seondeung') {
        if (defRef.statuses.some((s) => s.type === 'SHIELD')) {
          defRef.statuses = defRef.statuses.filter((s) => s.type !== 'SHIELD');
          spawnPopup(defRef.x, defRef.y, '보호막 파쇄!', 'INFO');
          addLog(`[선등사 · 결사 역전 파갑사] ${defRef.name}의 보호막을 즉시 제거했습니다!`, 'SYNERGY');
        }
        if (defRef.hp > 0 && Math.random() < 0.4) {
          const st = Math.random() < 0.5 ? 'STUN' : 'ROUT';
          if (applyStatusSafe(defRef, st, 1, attRef)) {
            addLog(`[선등사] 집중 노격으로 ${defRef.name}에게 ${STATUS_SHORT[st]} 부여!`, 'SYNERGY');
          }
        }
      }
      if (attRef.specialRegimentId === 'hamjin' && defRef.hp > 0) {
        const stunChance = defenderWasGuarding || targetTerrain === 'FORTRESS' ? 0.75 : 0.35;
        if (Math.random() < stunChance && applyStatusSafe(defRef, 'STUN', 1, attRef)) {
          addLog(`[함진영 · 함진 파성 돌격] ${defRef.name}이(가) 1턴 기절에 빠졌습니다!`, 'SYNERGY');
        }
      }
      if (attRef.specialRegimentId === 'xiliang_cavalry' && attRef.movedDistThisTurn >= 2 && defRef.hp > 0) {
        if (applyStatusSafe(defRef, 'ROUT', 2, attRef)) {
          addLog(`[서량철기 · 철갑 분습] 2칸 이상 질주 돌격으로 ${defRef.name}에게 2턴 궤주 부여!`, 'SYNERGY');
        }
      }
      if (attRef.specialRegimentId === 'wudang_flying') {
        if (defRef.hp > 0) {
          applyStatusSafe(defRef, 'SLOW', 2);
          applyStatusSafe(defRef, 'MORALE_DOWN', 2);
        }
        const spSteal = (attRef.specialRegimentLevel ?? 1) >= 10 ? 25 : 18;
        const drained = Math.min(defRef.sp, spSteal);
        defRef.sp = Math.max(0, defRef.sp - drained);
        attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + spSteal);
        spawnPopup(defRef.x, defRef.y, '둔화·사기↓·SP흡수', 'INFO');
        addLog(`[천뢰여군 · 여걸 지략] ${defRef.name}에게 둔화·사기 저하 부여 및 기력 ${drained} 흡수 (+${spSteal} SP)!`, 'SYNERGY');

        const cheonroeDmg = getWangYuanjiCheonroeAoeDamage(attRef);
        if (cheonroeDmg > 0) {
          const strikeTargets = nextUnits.filter(
            (u) =>
              u.team === 'ENEMY' &&
              u.hp > 0 &&
              manhattanDist(u.x, u.y, defRef.x, defRef.y) <= 1
          );
          if (strikeTargets.length > 0) {
            triggerBoardShake();
            strikeTargets.forEach((lt) => {
              const prevHp = lt.hp;
              lt.hp = Math.max(0, lt.hp - cheonroeDmg);
              triggerCellVfx(lt.x, lt.y, 'METAL', '#FACC15');
              triggerCellVfx(lt.x, lt.y, 'SHOCKWAVE', '#38BDF8');
              triggerHitFlash(lt.uid, true);
              spawnPopup(lt.x, lt.y, `천뢰 ↓${cheonroeDmg}`, 'CRIT');
              if (prevHp > 0 && lt.hp === 0) {
                nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
                triggerKillExplosion(lt.x, lt.y, lt.name, 'ALLY', Boolean(lt.isBoss));
                addLog(`${lt.name} 격파!`, 'VICTORY');
              }
            });
            addLog(
              `[천뢰여군 · 왕원희 뇌격] 하늘에서 내리친 뇌격으로 ${strikeTargets.length}부대에 각 ${cheonroeDmg} 광역 피해!`,
              'SYNERGY'
            );
          }
        }
      }
      if (attRef.specialRegimentId === 'gongyaoji_guard' && (isCrit || adjBondCount > 0)) {
        if (defRef.hp > 0) {
          applyStatusSafe(defRef, 'BURN', 2);
        }
        applyStatusSafe(attRef, 'SHIELD', 1);
        addLog(`[궁요희 친위대] 치명 연격으로 ${defRef.name} 화상 & ${attRef.name} 보호막 획득!`, 'SYNERGY');
      }
      if (attRef.specialRegimentId === 'daegeuksa') {
        const stepX = Math.sign(defRef.x - attRef.x);
        const stepY = Math.sign(defRef.y - attRef.y);
        if (stepX !== 0 || stepY !== 0) {
          const behindEnemy = nextUnits.find(
            (u) => u.team === 'ENEMY' && u.hp > 0 && u.x === defRef.x + stepX && u.y === defRef.y + stepY
          );
          if (behindEnemy) {
            const depthRatio = (attRef.specialRegimentLevel ?? 1) >= 10 ? 0.5 : 0.4;
            const pierceDmg = Math.max(8, Math.round(dmg * depthRatio));
            behindEnemy.hp = Math.max(0, behindEnemy.hp - pierceDmg);
            triggerBoardTrajectory(defRef.x, defRef.y, behindEnemy.x, behindEnemy.y, 'SPEAR_LUNGE', '#60A5FA', true);
            triggerHitFlash(behindEnemy.uid);
            spawnPopup(behindEnemy.x, behindEnemy.y, `종심 관통 ↓${pierceDmg}`, 'DAMAGE');
            addLog(`[대극사 · 종심 관통] 후방 ${behindEnemy.name}에게 ${pierceDmg} 관통 피해!`, 'SYNERGY');
            if (behindEnemy.hp === 0) {
              nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
              triggerKillExplosion(behindEnemy.x, behindEnemy.y, behindEnemy.name, 'ALLY', Boolean(behindEnemy.isBoss));
              addLog(`${behindEnemy.name} 격파!`, 'VICTORY');
            }
          }
        }
      }
      if (!isCrit && attRef.specialRegimentId === 'bingzhou_wolf') {
        attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 10);
        const wolfNearby = nextUnits.filter(
          (u) =>
            u.team === 'ENEMY' &&
            u.uid !== defRef.uid &&
            u.hp > 0 &&
            manhattanDist(u.x, u.y, defRef.x, defRef.y) <= 1
        );
        wolfNearby.forEach((adjEnemy) => {
          const shockDmg = Math.max(12, Math.round(dmg * 0.25));
          adjEnemy.hp = Math.max(0, adjEnemy.hp - shockDmg);
          triggerBoardTrajectory(defRef.x, defRef.y, adjEnemy.x, adjEnemy.y, 'BLADE_WAVE', '#EF4444', true);
          triggerCellVfx(adjEnemy.x, adjEnemy.y, 'HALBERD_CLEAVE', '#EF4444');
          triggerHitFlash(adjEnemy.uid, true);
          spawnPopup(adjEnemy.x, adjEnemy.y, `랑기 충격 ↓${shockDmg}`, 'CRIT');
          addLog(`[병주랑기 · 화극 충격파] ${adjEnemy.name}에게 ${shockDmg} 충격 피해!`, 'CRIT');
          if (adjEnemy.hp === 0) {
            nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
            triggerKillExplosion(adjEnemy.x, adjEnemy.y, adjEnemy.name, 'ALLY', Boolean(adjEnemy.isBoss));
            addLog(`${adjEnemy.name} 격파!`, 'VICTORY');
          }
        });
      }
      if (attRef.specialRegimentId === 'akrae_ssanggeuk' && defRef.hp > 0) {
        if ((defenderWasGuarding || defRef.statuses.some((s) => s.type === 'SHIELD')) && Math.random() < 0.4) {
          applyStatusSafe(defRef, 'STUN', 1);
          spawnPopup(defRef.x, defRef.y, '쌍극 파쇄!', 'INFO');
          addLog(`[악래쌍극위 · 쌍극 파쇄] ${defRef.name}의 방어진을 부수고 1턴 기절을 부여했습니다!`, 'SYNERGY');
        }
      }
      if (attRef.specialRegimentId === 'geumbum' && defRef.hp > 0) {
        applyStatusSafe(defRef, 'MORALE_DOWN', 2);
        attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 10);
        addLog(`[금범군 · 수전 강습] ${defRef.name}에게 2턴 사기저하를 부여하고 기력 +10을 확보했습니다!`, 'SYNERGY');
      }
    }

    // 0-B2. 연인호효군 [호통 위압] Lv.1+ 근접 적중 시 2턴 사기 저하 & SP+10 회복
    if (
      attRef.team === 'ALLY' &&
      !isRangedShot &&
      (attRef.specialRegimentId === 'yeonin_hohyo' || unitHasSkill(attRef, 'reg_hohyo_wiap'))
    ) {
      if (defRef.hp > 0) {
        applyStatusSafe(defRef, 'MORALE_DOWN', 2);
      }
      attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 10);
      spawnPopup(attRef.x, attRef.y, '호통 SP+10', 'INFO');
      addLog(
        `[연인호효군 · 호통 위압] ${attRef.name}의 위압 일격! ${
          defRef.hp > 0 ? `${defRef.name} 2턴 사기 저하 & ` : ''
        }기력 +10 회복.`,
        'SYNERGY'
      );
    }

    // 0-C. Equipped Horse & 장갑 On-Hit Lifesteal
    if (attRef.team === 'ALLY' && attRef.hp > 0 && dmg > 0) {
      if (unitHasTreasure(attRef, 'gnt_mythic_qilin_gauntlet')) {
        const bracerHeal = Math.max(8, Math.round(dmg * 0.06));
        attRef.hp = Math.min(attRef.stats.maxHp, attRef.hp + bracerHeal);
        spawnPopup(attRef.x, attRef.y, `기린 흡혈 ↑${bracerHeal}`, 'HEAL');
        addLog(`[기린파쇄천갑] ${attRef.name} 병력 ${bracerHeal} 흡혈!`, 'HEAL');
      } else if (unitHasTreasure(attRef, 'gnt_qinglong_bracer')) {
        const bracerHeal = Math.max(5, Math.round(dmg * 0.05));
        attRef.hp = Math.min(attRef.stats.maxHp, attRef.hp + bracerHeal);
        spawnPopup(attRef.x, attRef.y, `흡혼 ↑${bracerHeal}`, 'HEAL');
        addLog(`[청룡비수완갑 · 반격흡혼] ${attRef.name} 병력 ${bracerHeal} 흡혈!`, 'HEAL');
      }
    }
    if (attRef.team === 'ALLY' && attRef.hp > 0 && (attRef.horseSkillIds?.length || attRef.horseUnlockedSkillIds?.length)) {
      const hBonuses = getHeroHorseBonuses({
        grade: attRef.horseGrade ?? 'NORMAL',
        tier: attRef.horseTier,
        exclusiveHeroId: attRef.horseExclusiveHeroId,
        level: attRef.horseLevel ?? 1,
        hoofLevel: attRef.horseHoofLevel ?? 0,
        skillIds: attRef.horseSkillIds ?? [],
        unlockedSkillIds: attRef.horseUnlockedSkillIds,
        shinhaeng: attRef.horseShinhaeng,
        gwanhaeng: attRef.horseGwanhaeng,
      }, 0, attRef.heroId);
      if (hBonuses.lifestealPct > 0) {
        const healAmt = Math.max(6, Math.round(attRef.stats.maxHp * (hBonuses.lifestealPct / 100)));
        attRef.hp = Math.min(attRef.stats.maxHp, attRef.hp + healAmt);
        spawnPopup(attRef.x, attRef.y, `군마 회복 ↑${healAmt}`, 'HEAL');
        addLog(`[${attRef.horseName ?? '군마'} · 선혈 구주혼] ${attRef.name} 병력 ${healAmt} 회복!`, 'HEAL');
      }
    }
    if (attRef.team === 'ALLY' && attRef.hp > 0 && dmg > 0 && rpgTraitTotals.lifeStealPct > 0) {
      const traitHeal = Math.max(4, Math.round(dmg * (rpgTraitTotals.lifeStealPct / 100)));
      attRef.hp = Math.min(attRef.stats.maxHp, attRef.hp + traitHeal);
      spawnPopup(attRef.x, attRef.y, `연무 흡혈 ↑${traitHeal}`, 'HEAL');
    }

    // 1. Guardian Cleave Mechanic
    const atkFamily = TROOP_CLASSES[attRef.troopClass].family;
    if (atkFamily === 'GUARDIAN') {
      const cleaveRatio = attRef.troopClass === 'blade_infantry' ? 0.35 : 0.22;
      const adjacentEnemies = nextUnits.filter(
        (u) =>
          u.team === 'ENEMY' &&
          u.uid !== defRef.uid &&
          u.hp > 0 &&
          manhattanDist(u.x, u.y, defRef.x, defRef.y) <= 1
      );
      adjacentEnemies.forEach((adjEnemy) => {
        const splashDmg = Math.max(10, Math.round(dmg * cleaveRatio));
        adjEnemy.hp = Math.max(0, adjEnemy.hp - splashDmg);
        triggerBoardTrajectory(defRef.x, defRef.y, adjEnemy.x, adjEnemy.y, 'BLADE_WAVE', '#F59E0B', true);
        triggerCellVfx(adjEnemy.x, adjEnemy.y, 'HALBERD_CLEAVE', '#F59E0B');
        triggerCellVfx(adjEnemy.x, adjEnemy.y, 'SPARK_SHATTER', '#FEF08A');
        triggerHitFlash(adjEnemy.uid);
        spawnPopup(adjEnemy.x, adjEnemy.y, `참격 ↓${splashDmg}`, 'DAMAGE');
        addLog(`[연환 참격] ${adjEnemy.name}에게 ${splashDmg} 광역 피해!`, 'DAMAGE');
        if (adjEnemy.hp === 0) {
          nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
          triggerKillExplosion(adjEnemy.x, adjEnemy.y, adjEnemy.name, 'ALLY', Boolean(adjEnemy.isBoss));
          addLog(`${adjEnemy.name} 격파!`, 'VICTORY');
        }
      });
    }

    // 1-A. 신화 전선 진해창룡 [관란] & [열공]
    const isRangedAttackerUnit =
      TROOP_CLASSES[attRef.troopClass].family === 'ARCHER' ||
      getEffectiveAttackRange(attRef, attackerTerrain) >= 2;
    if (
      attRef.hp > 0 &&
      attackerTerrain === 'RIVER' &&
      isRangedAttackerUnit &&
      unitHasTreasure(attRef, 'shp_jinhae_changryong')
    ) {
      if (attRef.hp < attRef.stats.maxHp * 0.25 && !gwanlanTurnUsedUidsRef.current.has(attRef.uid)) {
        gwanlanTurnUsedUidsRef.current.add(attRef.uid);
        if (Math.random() < 0.8) {
          const gHeal = Math.max(5, Math.round(attRef.stats.maxHp * 0.05));
          attRef.hp = Math.min(attRef.stats.maxHp, attRef.hp + gHeal);
          triggerCellVfx(attRef.x, attRef.y, 'HEAL_AURA', '#38BDF8');
          spawnPopup(attRef.x, attRef.y, `관란 ↑${gHeal}`, 'HEAL');
          addLog(`[진해창룡 · 관란] ${attRef.name}이(가) 수상 사격으로 체력 5%(+${gHeal}) 회복!`, 'HEAL');
        }
      }
      if (attRef.jinhaeChangryongUpgraded) {
        const yUses = yeolgongTurnUsesRef.current.get(attRef.uid) ?? 0;
        if (yUses < 2 && Math.random() < 0.7) {
          yeolgongTurnUsesRef.current.set(attRef.uid, yUses + 1);
          const splashDmg = Math.max(12, Math.round(dmg * 0.4));
          const splashTargets = nextUnits.filter(
            (u) =>
              u.team !== attRef.team &&
              u.hp > 0 &&
              manhattanDist(u.x, u.y, defRef.x, defRef.y) <= 1
          );
          splashTargets.forEach((adjEnemy) => {
            adjEnemy.hp = Math.max(0, adjEnemy.hp - splashDmg);
            triggerBoardTrajectory(attRef.x, attRef.y, adjEnemy.x, adjEnemy.y, 'ARROW_VOLLEY', '#38BDF8', true);
            triggerCellVfx(adjEnemy.x, adjEnemy.y, 'WATER', '#38BDF8');
            triggerHitFlash(adjEnemy.uid, true);
            spawnPopup(adjEnemy.x, adjEnemy.y, `열공 ↓${splashDmg}`, 'CRIT');
            addLog(`[진해창룡 · 열공] ${adjEnemy.name}에게 화살 확산 피해 ${splashDmg}!`, 'CRIT');
            if (adjEnemy.hp === 0) {
              nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
              triggerKillExplosion(adjEnemy.x, adjEnemy.y, adjEnemy.name, 'ALLY', Boolean(adjEnemy.isBoss));
              addLog(`${adjEnemy.name} 격파!`, 'VICTORY');
            }
          });
        }
      }
    }

    // 1-B. Lu Bu Master Collection AoE
    if (attRef.hasLubuCollectionAoe) {
      const lubuNearbyEnemies = nextUnits.filter(
        (u) =>
          u.team === 'ENEMY' &&
          u.uid !== defRef.uid &&
          u.hp > 0 &&
          manhattanDist(u.x, u.y, defRef.x, defRef.y) <= 1
      );
      lubuNearbyEnemies.forEach((adjEnemy) => {
        const aoeDmg = Math.max(15, Math.round(dmg * 0.35));
        adjEnemy.hp = Math.max(0, adjEnemy.hp - aoeDmg);
        triggerBoardTrajectory(defRef.x, defRef.y, adjEnemy.x, adjEnemy.y, 'BLADE_WAVE', '#FB7185', true);
        triggerCellVfx(adjEnemy.x, adjEnemy.y, 'HALBERD_CLEAVE', '#FB7185');
        triggerCellVfx(adjEnemy.x, adjEnemy.y, 'SPARK_SHATTER', '#FEF08A');
        triggerHitFlash(adjEnemy.uid, true);
        spawnPopup(adjEnemy.x, adjEnemy.y, `무쌍 ↓${aoeDmg}`, 'CRIT');
        addLog(`[여포 무쌍 광역딜] ${adjEnemy.name}에게 ${aoeDmg} 추가 여파!`, 'CRIT');
        if (adjEnemy.hp === 0) {
          nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
          triggerKillExplosion(adjEnemy.x, adjEnemy.y, adjEnemy.name, 'ALLY', Boolean(adjEnemy.isBoss));
          addLog(`${adjEnemy.name} 격파!`, 'VICTORY');
        }
      });
    }

    // 1-C. 낭기 파쇄치 (병주랑기 Lv.1+ 기본 치명타 광역 파열 + 여포 완전 각성 시 2칸 확장 & 치명 격파 재행동)
    let lubuBingzhouExtraTriggered = false;
    let critSplashKills = 0;
    if (isCrit && attRef.team === 'ALLY') {
      const bzSplash = getBingzhouCritSplashProfile(attRef, attFormation);
      if (bzSplash.enabled) {
        attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 10);
        const isLubuAwk = isLubuBingzhouFullConditionActive(attRef, attFormation);
        const splashTargets = nextUnits.filter(
          (u) =>
            u.team === 'ENEMY' &&
            u.uid !== defRef.uid &&
            u.hp > 0 &&
            manhattanDist(u.x, u.y, defRef.x, defRef.y) <= bzSplash.radius
        );
        splashTargets.forEach((adjEnemy) => {
          const splashDmg = Math.max(14, Math.round(dmg * bzSplash.ratio));
          adjEnemy.hp = Math.max(0, adjEnemy.hp - splashDmg);
          triggerBoardTrajectory(defRef.x, defRef.y, adjEnemy.x, adjEnemy.y, 'BLADE_WAVE', '#EF4444', true);
          triggerCellVfx(adjEnemy.x, adjEnemy.y, 'HALBERD_CLEAVE', '#F97316');
          triggerCellVfx(adjEnemy.x, adjEnemy.y, 'SPARK_SHATTER', '#FDE047');
          triggerHitFlash(adjEnemy.uid, true);
          spawnPopup(
            adjEnemy.x,
            adjEnemy.y,
            isLubuAwk ? `패왕 파쇄 ↓${splashDmg}` : `파쇄치 ↓${splashDmg}`,
            'CRIT'
          );
          addLog(
            `[${isLubuAwk ? '여포 병주랑기 · 패왕 파쇄치' : '낭기 파쇄치'}] ${adjEnemy.name}에게 ${splashDmg} 광역 파열 피해!`,
            'CRIT'
          );
          if (adjEnemy.hp === 0) {
            critSplashKills += 1;
            nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
            triggerKillExplosion(adjEnemy.x, adjEnemy.y, adjEnemy.name, 'ALLY', Boolean(adjEnemy.isBoss));
            addLog(`${adjEnemy.name} 격파!`, 'VICTORY');
          }
        });
        if (
          bzSplash.triggersExtraActionOnKill &&
          !attRef.lubuBingzhouExtraActionUsed &&
          attRef.hp > 0 &&
          (defRef.hp === 0 || critSplashKills > 0)
        ) {
          attRef.lubuBingzhouExtraActionUsed = true;
          attRef.hasActed = false;
          attRef.hasMoved = false;
          lubuBingzhouExtraTriggered = true;
          spawnPopup(attRef.x, attRef.y, '패왕 재행동!', 'CRIT');
          addLog(
            `[여포 · 병주랑기 각성] 치명타 격파로 ${attRef.name}이(가) 즉시 재이동·재행동 기회를 획득했습니다!`,
            'SYNERGY'
          );
        }
      }
    }

    // Check primary kill by attacker BEFORE ally crossfires/assists
    let killedPrimaryByAttacker = false;
    let hopyogiExtraActionTriggered = false;
    if (defRef.hp === 0) {
      killedPrimaryByAttacker = true;
      nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
      triggerKillExplosion(defRef.x, defRef.y, defRef.name, 'ALLY', Boolean(defRef.isBoss));
      spawnPopup(defRef.x, defRef.y, '격파!', 'CRIT');
      addLog(`${defRef.name} 격파!`, 'VICTORY');
      if (attRef.traits.includes('swift_raid')) {
        attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 25);
        attRef.statuses = [
          ...attRef.statuses.filter((s) => s.type !== 'ATK_UP'),
          { type: 'ATK_UP', turns: 2 },
        ];
      }
      if (attRef.specialRegimentHeirloomActive && attRef.specialRegimentId === 'hamjin') {
        attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 30);
        if ((attRef.specialRegimentLevel ?? 1) >= 10 && attRef.hp > 0) {
          const killHeal = Math.max(10, Math.round(attRef.stats.maxHp * 0.08));
          attRef.hp = Math.min(attRef.stats.maxHp, attRef.hp + killHeal);
        }
        const shockEnemies = nextUnits.filter(
          (u) => u.team === 'ENEMY' && u.uid !== defRef.uid && u.hp > 0 && manhattanDist(u.x, u.y, defRef.x, defRef.y) <= 1
        );
        shockEnemies.forEach((se) => {
          const sDmg = Math.max(10, Math.round(dmg * 0.25));
          se.hp = Math.max(0, se.hp - sDmg);
          triggerCellVfx(se.x, se.y, 'SHOCKWAVE', '#F59E0B');
          triggerHitFlash(se.uid);
          spawnPopup(se.x, se.y, `함진 충격 ↓${sDmg}`, 'DAMAGE');
          if (se.hp === 0) {
            nextKills[attRef.heroId] = (nextKills[attRef.heroId] ?? 0) + 1;
            triggerKillExplosion(se.x, se.y, se.name, 'ALLY', Boolean(se.isBoss));
          }
        });
        addLog(`[함진영 격파 여파] ${attRef.name} SP+30${shockEnemies.length > 0 ? ` · 주변 적 ${shockEnemies.length}부대 25% 충격파` : ''}!`, 'SYNERGY');
      }
      if (attRef.specialRegimentHeirloomActive && attRef.specialRegimentId === 'baekma') {
        nextUnits.forEach((ally) => {
          if (ally.team === 'ALLY' && ally.hp > 0) {
            ally.sp = Math.min(ally.stats.maxSp, ally.sp + 10);
          }
        });
        spawnPopup(attRef.x, attRef.y, '전군 SP+10', 'INFO');
        addLog(`[백마의종 · 유격 보급] 생존한 전 아군 기력 +10 공급!`, 'SYNERGY');
      }
      if (
        attRef.specialRegimentHeirloomActive &&
        attRef.specialRegimentId === 'hopyogi' &&
        !attRef.specialRegimentExtraActionUsed &&
        attRef.hp > 0
      ) {
        attRef.specialRegimentExtraActionUsed = true;
        attRef.hasActed = false;
        attRef.hasMoved = false;
        if ((attRef.specialRegimentLevel ?? 1) >= 10) {
          attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 15);
        }
        applyStatusSafe(attRef, 'ATK_UP', 2);
        hopyogiExtraActionTriggered = true;
        spawnPopup(attRef.x, attRef.y, '호표 연쇄 재행동!', 'CRIT');
        addLog(`[호표기 · 섬멸 재기동] ${attRef.name}이(가) 적을 격파해 즉시 재이동·재행동 기회를 얻습니다!`, 'SYNERGY');
      }
      if (attRef.team === 'ALLY' && attRef.hp > 0) {
        if (unitHasWeapon(attRef, 'wpn_mythic_xuanyuan')) {
          const xuanyuanHeal = Math.max(15, Math.round(attRef.stats.maxHp * 0.12));
          attRef.hp = Math.min(attRef.stats.maxHp, attRef.hp + xuanyuanHeal);
          attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 15);
          spawnPopup(attRef.x, attRef.y, `헌원 ↑${xuanyuanHeal} SP+15`, 'HEAL');
          addLog(`[헌원파천극] ${attRef.name} 적 격파로 병력 ${xuanyuanHeal} · SP+15 회복!`, 'SYNERGY');
        } else if (unitHasWeapon(attRef, 'wpn_mythic_pancheon_blade')) {
          attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 15);
          spawnPopup(attRef.x, attRef.y, '반천도 SP+15', 'HEAL');
          addLog(`[반천도] ${attRef.name} 적 격파로 SP+15 회복!`, 'SYNERGY');
        } else if (unitHasWeapon(attRef, 'wpn_gongsun_baekma_spear')) {
          const baekmaHeal = Math.max(12, Math.round(attRef.stats.maxHp * 0.1));
          attRef.hp = Math.min(attRef.stats.maxHp, attRef.hp + baekmaHeal);
          attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 12);
          spawnPopup(attRef.x, attRef.y, `백마창 ↑${baekmaHeal} SP+12`, 'HEAL');
          addLog(`[백마은룡창] ${attRef.name} 적 격파로 병력 ${baekmaHeal} · SP+12 회복!`, 'SYNERGY');
        } else if (unitHasWeapon(attRef, 'wpn_suyeonhwa_biryeon_spear')) {
          const biryeonHeal = Math.max(12, Math.round(attRef.stats.maxHp * 0.1));
          attRef.hp = Math.min(attRef.stats.maxHp, attRef.hp + biryeonHeal);
          attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 12);
          spawnPopup(attRef.x, attRef.y, `청련창 ↑${biryeonHeal} SP+12`, 'HEAL');
          addLog(`[청련비화창] ${attRef.name} 적 격파로 병력 ${biryeonHeal} · SP+12 회복!`, 'SYNERGY');
        } else if (unitHasWeapon(attRef, 'wpn_qinglong_guandao')) {
          const danwolHeal = Math.max(12, Math.round(attRef.stats.maxHp * 0.1));
          attRef.hp = Math.min(attRef.stats.maxHp, attRef.hp + danwolHeal);
          attRef.sp = Math.min(attRef.stats.maxSp, attRef.sp + 10);
          spawnPopup(attRef.x, attRef.y, `단월 ↑${danwolHeal} SP+10`, 'HEAL');
          addLog(`[청룡언월도 · 단월] ${attRef.name} 적 격파로 병력 ${danwolHeal} · SP+10 회복!`, 'SYNERGY');
        }
      }
    }

    // 용담은창 [난참]: 매 턴 첫 교전 직후 주변 1칸 적에게 15% 회전 피해
    triggerDragonSpearNancham(attRef, nextUnits, nextKills);

    // 합동기·연계 공격·지원 사격·원사 반응 사격 시스템 전면 제거됨

    // 3. Enemy Counterattack (subject to 백마의종 counter-block chance)
    const defEffRange = getEffectiveAttackRange(defRef, tiles[defRef.y]?.[defRef.x] ?? 'PLAIN');
    if (
      defRef.hp > 0 &&
      !attRef.traits.includes('phantom_step') &&
      !defRef.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
      manhattanDist(attRef.x, attRef.y, defRef.x, defRef.y) <= defEffRange
    ) {
      const baekmaCounterFailChance = getBaekmaCounterBlockChance(attRef);
      if (baekmaCounterFailChance > 0 && Math.random() < baekmaCounterFailChance) {
        spawnPopup(attRef.x, attRef.y, '백마 반격 차단!', 'INFO');
        addLog(
          `[백마의종 · 반사 차단] ${attRef.name}이(가) ${defRef.name}의 반격을 실패시켰습니다!`,
          'SYNERGY'
        );
      } else {
        const counterPreview = previewAttackDamage({
          attacker: defRef,
          defender: attRef,
          allUnits: nextUnits,
          bonds,
          weather: currentWeatherRef.current,
          targetTerrain: tiles[attRef.y]?.[attRef.x] ?? 'PLAIN',
          attackerTerrain: tiles[defRef.y]?.[defRef.x] ?? 'PLAIN',
          formationId: defFormation,
          attackerFormationId: defFormation,
          defenderFormationId: attFormation,
          formationLevel: getDocLv(defFormation),
          formationLevels,
          formationGrades,
        });
        const defIsSpearVsCav =
          TROOP_CLASSES[defRef.troopClass].family === 'SPEAR' && atkFamily === 'CAVALRY';
        const counterMult = defIsSpearVsCav
          ? defRef.troopClass === 'halberdier'
            ? 1.15
            : 1.0
          : defRef.traits.includes('unstoppable_might')
          ? 0.65
          : 0.5;
        const counterDmg = Math.max(8, Math.round(counterPreview.estimatedDamage * counterMult));
        triggerActingAnim(defRef.uid, getDirectionalLunge(defRef.x, defRef.y, attRef.x, attRef.y));
        triggerTroopStrikeVfx(defRef, attRef, defIsSpearVsCav);
        applyDamageWithSpearCover(
          attRef,
          counterDmg,
          nextUnits,
          defEffRange === 1,
          `${defRef.name}의 ${defIsSpearVsCav ? '기병 저지 ' : ''}반격! ${attRef.name}에게`,
          'WARN',
          defRef,
          nextKills
        );
        if (attRef.hp === 0) {
          triggerKillExplosion(attRef.x, attRef.y, attRef.name, 'ENEMY', false);
          addLog(`${attRef.name} 적의 반격에 전사!`, 'WARN');
        }
      }
    }

    // 5. Cavalry Hit & Run (Canto) Mechanic
    const anyExtraActionTriggered = hopyogiExtraActionTriggered || lubuBingzhouExtraTriggered;
    const canCanto =
      !anyExtraActionTriggered &&
      attRef.hp > 0 &&
      atkFamily === 'CAVALRY' &&
      (killedPrimaryByAttacker || attRef.troopClass === 'heavy_cavalry');

    recordContributionDiff(snapshotUnits, nextUnits, attRef, defRef);
    setKillTracker(nextKills);
    setUnits(nextUnits);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });

    const ended = endedRef.current || checkBattleEnd(nextUnits, nextKills, turn);
    if (!ended && anyExtraActionTriggered) {
      setCantoUnitUid(null);
      setSelectedUid(attRef.uid);
    } else if (!ended && canCanto && !autoRunning && !continuousAutoRef.current) {
      setCantoUnitUid(attRef.uid);
      addLog(`[기병 재이동] ${attRef.name}이(가) 2칸 이내 재배치할 수 있습니다.`, 'SYNERGY');
    } else {
      setCantoUnitUid(null);
      if (!ended) advanceFocusToNextReadyAlly(nextUnits, attRef.uid);
    }

    if (attRef.team === 'ALLY') {
      const cpGain = 4 + (killedPrimaryByAttacker ? 6 : 0);
      setCommanderPoints((cp) => Math.min(100, cp + cpGain));
    }

    return { nextUnits, nextKills };
  };

  // Handle Skill Execution (Works cleanly for BOTH Allies and Enemies!)
  const executeSkill = (
    caster: BattleUnit,
    skill: SkillDef,
    tx: number,
    ty: number,
    snapshotUnits: BattleUnit[] = units,
    snapshotKills: Record<string, number> = killTracker,
    snapshotTiles: TerrainType[][] = tiles
  ) => {
    if (endedRef.current) {
      return { nextUnits: snapshotUnits, nextKills: snapshotKills, nextTiles: snapshotTiles };
    }
    // 해번군 전용 수중공격: 우천(RAIN) 시 전 지역 사용 가능, 그 외 기상에서는 강·물가·늪 지형 필요
    if (skill.id === 'reg_haebeon_water_strike' && currentWeatherRef.current !== 'RAIN') {
      const casterT = snapshotTiles[caster.y]?.[caster.x] ?? 'PLAIN';
      const targetT = snapshotTiles[ty]?.[tx] ?? 'PLAIN';
      const isWaterTile = (t: TerrainType) => t === 'RIVER' || t === 'WATERSIDE' || t === 'SWAMP';
      if (!isWaterTile(casterT) && !isWaterTile(targetT)) {
        addLog(
          `[해번군] 수중공격 · 파도격은 강·물가·늪 지형에서 발동 가능하며, 우천(비) 기상 시 어느 지역에서나 사용 가능합니다.`,
          'WARN'
        );
        spawnPopup(caster.x, caster.y, '우천/수변 필요', 'INFO');
        return { nextUnits: snapshotUnits, nextKills: snapshotKills, nextTiles: snapshotTiles };
      }
    }
    setUndoMove(null);
    triggerSkillActiveBanner('스킬 발동중...');
    const nextUnits = snapshotUnits.map((u) => ({ ...u }));
    const nextTiles = snapshotTiles.map((r) => [...r]);
    const casterRef = nextUnits.find((u) => u.uid === caster.uid)!;
    const skillLv = casterRef.skillLevels[skill.id] ?? 1;
    const skillDisplayName = getSkillDisplayName(skill, skillLv);
    const skillGrade =
      getSkillLevelBadgeText(skill, skillLv, {
        gongsunSkillLv: casterRef.gongsunMasterSkillLevel,
      }) ?? undefined;
    const skillTag =
      getSkillLevelSystem(skill) === 'STAGE'
        ? skillDisplayName
        : skillGrade
        ? `${skillDisplayName} ${skillGrade}`
        : skillDisplayName;
    const effSpCost = getSkillEffectiveSpCost(skill, skillLv);

    casterRef.sp = skill.consumesAllSp ? 0 : Math.max(0, casterRef.sp - effSpCost);
    casterRef.cooldowns = { ...casterRef.cooldowns, [skill.id]: skill.cooldown };
    casterRef.hasActed = true;
    casterRef.hasMoved = true;
    setCantoUnitUid(null);
    const skillVfxKind = getSkillVfxKind(skill);
    triggerActiveActorRibbon(casterRef.name, casterRef.team);
    triggerActingAnim(casterRef.uid, 'CAST');
      const skillElemInfo = ELEMENT_INFO[skill.element] ?? ELEMENT_INFO.FIRE;
      if (skill.type === 'PHYSICAL' || skill.type === 'STRATAGEM') {
        const castProfile = getTroopAttackVfxProfile(casterRef, false);
        triggerBoardTrajectory(
          casterRef.x,
          casterRef.y,
          tx,
          ty,
          skill.type === 'STRATAGEM' ? 'STRATAGEM_BEAM' : castProfile.trajectoryKind,
          skillElemInfo.color,
          false
        );
        if (TROOP_CLASSES[casterRef.troopClass].family === 'STRATEGIST') {
          triggerCellVfx(tx, ty, 'BAGUA_SEAL', skillElemInfo.color);
        }
      }
      triggerCellVfx(casterRef.x, casterRef.y, 'CAST_HALO', skillElemInfo.color);
      triggerCellVfx(
        tx,
        ty,
        skill.type === 'HEAL'
          ? 'JADE_BLOOM'
          : skill.type === 'STRATAGEM' && (skill.element === 'WATER' || skill.element === 'METAL')
          ? 'AZURE_TEMPEST'
          : skill.type === 'STRATAGEM' && skill.element === 'FIRE'
          ? 'CELESTIAL_FLAME'
          : skillVfxKind,
        skillElemInfo.color
      );
      if (skill.type === 'PHYSICAL' || skill.type === 'STRATAGEM') {
        const isHeavySkill = Boolean(
          skill.consumesAllSp ||
            getEffectiveSkillAoeRadius(casterRef, skill) >= 1 ||
            skill.powerRatio >= 1.5
        );
        triggerBoardShake(isHeavySkill ? 'ULTIMATE' : 'SKILL_BURST');
        triggerScreenFlash(skill.element ?? 'CRIT');
        triggerSkillSpectacle({
          element: skill.element ?? 'FIRE',
          skillType: skill.type,
          color: skillElemInfo.color,
          isBig: isHeavySkill,
        });
        playSfx(isHeavySkill ? 'ultimate' : 'skill');
      } else {
        triggerBoardShake('LIGHT');
        triggerSkillSpectacle({
          element: skill.element ?? 'WOOD',
          skillType: skill.type,
          color: skillElemInfo.color,
          isBig: false,
        });
      }
      const preDecisive = isDecisiveSkillCast(casterRef, skill, skillLv);
      let cutInFired = false;
      if (preDecisive) {
        cutInFired = true;
        setTroopBannerCutIn(null);
        setHorseChargeCutIn(null);
        triggerSkillDialogueCutIn(casterRef, skillDisplayName, {
          skillId: skill.id,
          skillGradeLabel: skillGrade,
          skillType: skill.type,
          element: skill.element,
          troopFamily: TROOP_CLASSES[casterRef.troopClass]?.family,
        });
      } else if (
        skill.id === 'tac_cavalry_charge' ||
        skill.id === 'sig_dragon_phoenix_spear'
      ) {
        triggerHorseChargeCutIn(skillDisplayName);
      } else if (TROOP_CLASSES[casterRef.troopClass].tier === 2) {
        triggerTroopBannerCutIn(TROOP_CLASSES[casterRef.troopClass].name, `${casterRef.name} · ${skillDisplayName}`);
      }
      triggerImpactBanner(
        skillGrade && getSkillLevelSystem(skill) !== 'STAGE'
          ? `${skillDisplayName} [${skillGrade}]`
          : skillDisplayName,
        `${casterRef.name} 전술 발동!`,
        skillElemInfo.color
      );

      const effectiveSkillAoe = getEffectiveSkillAoeRadius(casterRef, skill);
      const affected = nextUnits.filter(
        (u) => u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= effectiveSkillAoe
      );

    if (skill.type === 'HEAL') {
      playSfx('heal');
      if (!cutInFired && isDecisiveSkillCast(casterRef, skill, skillLv)) {
        cutInFired = true;
        setTroopBannerCutIn(null);
        setHorseChargeCutIn(null);
        triggerSkillDialogueCutIn(casterRef, skillDisplayName, {
          skillId: skill.id,
          skillGradeLabel: skillGrade,
          skillType: skill.type,
          element: skill.element,
          troopFamily: TROOP_CLASSES[casterRef.troopClass]?.family,
        });
      }
      const allies = affected.filter((u) => u.team === casterRef.team);
      const scaleMult = getSkillPowerMultiplier(skillLv, skill);
      let cleansedCount = 0;
      const healBonusMult =
        getWeaponHealBonusMult(casterRef) *
        getWeatherHealMultiplier(currentWeatherRef.current) *
        (casterRef.team === 'ALLY' ? 1 + (castleBuffs.healBonusPct ?? 0) / 100 : 1);
      allies.forEach((ally) => {
        const rawBase = Math.round(
          (casterRef.stats.mag * skill.powerRatio * scaleMult * 0.9 + 45) * healBonusMult
        );
        const healCalc = computeBattleHealAmount({
          caster: {
            id: casterRef.heroId,
            element: casterRef.element,
            elementLevel: casterRef.elementLevel ?? 1,
            affection: casterRef.affection ?? 10,
            activeTraits: casterRef.traits,
          },
          skill,
          skillLevel: 1, // scaleMult already baked into rawBase
          baseHeal: rawBase,
          targetCurrentHp: ally.hp,
          targetMaxHp: ally.stats.maxHp,
          targetBattleStartHp: ally.battleStartHp ?? ally.stats.maxHp,
        });
        const healAmt = healCalc.finalHeal;
        if (healAmt > 0) {
          ally.hp = Math.min(ally.stats.maxHp, ally.hp + healAmt);
          ally.inBattleHealedTotal = (ally.inBattleHealedTotal ?? 0) + healAmt;
        }
        triggerCellVfx(ally.x, ally.y, 'HEAL_AURA', '#4CA97E');
        spawnPopup(
          ally.x,
          ally.y,
          healAmt > 0
            ? `사병 ↑${healAmt}${healCalc.affinityMult !== 1 ? ` (${healCalc.affinityMult.toFixed(2)}x)` : ''}`
            : healCalc.blockedReason === 'START_CAP_REACHED'
            ? '시작병력 상한'
            : '완편',
          'HEAL'
        );
      });
      const healExtraRes = applySkillHealExtraEffects({
        caster: casterRef,
        skill,
        affectedAllies: allies,
        callbacks: {
          applyStatus: (target, st, turns, src) => applyStatusSafe(target, st, turns, src, nextUnits),
          onPopup: (x, y, text, kind) => spawnPopup(x, y, text, kind),
          onLog: (msg, kind) => addLog(msg, kind ?? 'INFO'),
        },
      });
      cleansedCount += healExtraRes.cleansedCount;
      if (isCheonsimRegimentUnit(casterRef)) {
        const cLv = Math.max(1, casterRef.specialRegimentLevel ?? 1);
        const healPct = (8 + (cLv - 1)) / 100;
        let sanctuaryAllies = 0;
        nextUnits.forEach((ally) => {
          if (ally.team === casterRef.team && ally.hp > 0 && manhattanDist(ally.x, ally.y, casterRef.x, casterRef.y) <= 2) {
            const negIdx = ally.statuses.findIndex((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
            if (negIdx >= 0) {
              const hadHardCcBefore = ally.statuses.some((s) => isHardCcStatus(s.type));
              ally.statuses = ally.statuses.filter((_, idx) => idx !== negIdx);
              syncPostHardCcImmunityOnStatusClear(ally, hadHardCcBefore);
              cleansedCount += 1;
            }
            ally.statuses = [...ally.statuses.filter((s) => s.type !== 'SHIELD'), { type: 'SHIELD', turns: 2 }];
            const rawSancHeal = Math.max(8, Math.round(ally.stats.maxHp * healPct));
            const maxAllowedHp = Math.min(ally.stats.maxHp, ally.battleStartHp ?? ally.stats.maxHp);
            const sancHeal = Math.max(0, Math.min(maxAllowedHp, ally.hp + rawSancHeal) - ally.hp);
            if (sancHeal > 0) {
              ally.hp += sancHeal;
              ally.inBattleHealedTotal = (ally.inBattleHealedTotal ?? 0) + sancHeal;
            }
            spawnPopup(ally.x, ally.y, sancHeal > 0 ? `천심 결계 ↑${sancHeal}` : '시작병력 상한', 'HEAL');
            sanctuaryAllies += 1;
          }
        });
        if (sanctuaryAllies > 0) {
          addLog(
            `[천심도사단 · 태화 영부 결계] 반경 2칸 아군 ${sanctuaryAllies}부대 정화·2턴 보호막·${Math.round(
              healPct * 100
            )}% 회복!`,
            'SYNERGY'
          );
        }
      }
      addLog(
        `${casterRef.team === 'ENEMY' ? '적 ' : ''}${casterRef.name} [${skillTag}] 발동! ${allies.length}부대 회복${
          cleansedCount > 0 ? ` · 상태이상 ${cleansedCount}건 정화` : ''
        }.`,
        'HEAL'
      );
      setUnits(nextUnits);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      if (casterRef.team === 'ALLY') advanceFocusToNextReadyAlly(nextUnits, casterRef.uid);
      return { nextUnits, nextKills: snapshotKills, nextTiles };
    }

    if (skill.type === 'SUPPORT') {
      playSfx('skill');
      if (!cutInFired && isDecisiveSkillCast(casterRef, skill, skillLv)) {
        cutInFired = true;
        setTroopBannerCutIn(null);
        setHorseChargeCutIn(null);
        triggerSkillDialogueCutIn(casterRef, skillDisplayName, {
          skillId: skill.id,
          skillGradeLabel: skillGrade,
          skillType: skill.type,
          element: skill.element,
          troopFamily: TROOP_CLASSES[casterRef.troopClass]?.family,
        });
      }
      const isNegativeSupport = Boolean(skill.statusEffect && NEGATIVE_STATUS_TYPES.includes(skill.statusEffect));
      const supportHostileTargets = isNegativeSupport
        ? nextUnits.filter(
            (u) =>
              u.team !== casterRef.team &&
              u.hp > 0 &&
              manhattanDist(u.x, u.y, tx, ty) <= Math.max(1, effectiveSkillAoe)
          )
        : [];
      const allies = isNegativeSupport ? [] : affected.filter((u) => u.team === casterRef.team);
      const { allyBonusSp, casterBonusSp, flatAllySp } = computeSupportSkillSpBonuses(skill, skillLv);
      const supportCallbacks = {
        applyStatus: (target: BattleUnit, st: StatusEffectType, turns: number, src?: BattleUnit) =>
          applyStatusSafe(target, st, turns, src, nextUnits),
        onPopup: (x: number, y: number, text: string, kind: 'INFO' | 'HEAL' | 'DAMAGE' | 'CRIT') =>
          spawnPopup(x, y, text, kind),
        onLog: (msg: string, kind?: 'INFO' | 'HEAL' | 'SYNERGY' | 'WARN' | 'DAMAGE' | 'CRIT') =>
          addLog(msg, kind ?? 'INFO'),
      };

      if (isNegativeSupport && skill.statusEffect) {
        const negType = skill.statusEffect;
        const negDur = skill.statusDuration ?? 2;
        supportHostileTargets.forEach((enemyUnit) => {
          triggerCellVfx(enemyUnit.x, enemyUnit.y, skillVfxKind, skillElemInfo.color);
          applyStatusSafe(enemyUnit, negType, negDur, casterRef, nextUnits);
          if (skill.id === 'reg_cheongi_heosil') {
            const hadDef = enemyUnit.statuses.some((s) => s.type === 'DEF_UP');
            if (hadDef) {
              enemyUnit.statuses = enemyUnit.statuses.filter((s) => s.type !== 'DEF_UP');
            }
            applyStatusSafe(enemyUnit, 'SLOW', 2, casterRef, nextUnits);
            spawnPopup(enemyUnit.x, enemyUnit.y, hadDef ? '방버프 해제·둔화' : '허실 간파', 'INFO');
          }
        });
      }

      allies.forEach((ally) => {
        triggerCellVfx(ally.x, ally.y, skillVfxKind, skillElemInfo.color);
        if (
          skill.id === 'tac_iron_aegis' ||
          skill.id === 'tg_iron_fortress' ||
          skill.id === 'rlt_sk_golden_wall' ||
          skill.id === 'tac_spear_wall' ||
          skill.id === 'reg_suho_bangpae' ||
          skill.id === 'reg_eumseong_gucho' ||
          skill.id === 'sig_xusheng_false_wall' ||
          skill.id === 'arm_myeonggwang_bulwark' ||
          skill.id === 'arm_mythic_xuanwu_aegis' ||
          skill.id === 'arm_bagua_sanctum' ||
          skill.id === 'arm_iron_thorns' ||
          skill.id === 'arm_steady_guard' ||
          skill.id === 'hlm_tiger_guard' ||
          skill.id === 'shp_swift_oar' ||
          skill.id === 'flg_mythic_sky_command'
        ) {
          triggerCellVfx(ally.x, ally.y, 'SHIELD_CLASH', '#7DD3FC');
          triggerCellVfx(ally.x, ally.y, 'ARMOR_DEFLECT', '#93C5FD');
        }
        applySkillSupportAllyExtraEffects({
          caster: casterRef,
          skill,
          ally,
          allyBonusSp,
          flatAllySp,
          callbacks: supportCallbacks,
        });
        if (skill.id === 'reg_suho_bangpae') {
          applyStatusSafe(ally, 'SHIELD', 2, casterRef, nextUnits);
        }
        if (skill.id === 'reg_eumseong_gucho') {
          applyStatusSafe(ally, 'ATK_UP', 2, casterRef, nextUnits);
          if (
            casterRef.specialRegimentHeirloomActive ||
            (casterRef.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL ||
            skillLv >= 10
          ) {
            applyStatusSafe(ally, 'SHIELD', 2, casterRef, nextUnits);
          }
          const guchoPct = isRearSupportAllyUnit(ally) ? 0.22 : 0.15;
          const healAmt = Math.max(12, Math.round(ally.stats.maxHp * guchoPct));
          ally.hp = Math.min(ally.stats.maxHp, ally.hp + healAmt);
          spawnPopup(ally.x, ally.y, `고수진 ↑${healAmt}`, 'HEAL');
        }
        if (skill.id === 'reg_taepyeong_bujeok') {
          applyStatusSafe(ally, 'SHIELD', 2, casterRef, nextUnits);
          ally.sp = Math.min(ally.stats.maxSp, ally.sp + 10);
        }
        if (skill.id !== 'reg_eumseong_gucho' && skill.id !== 'arm_steady_guard') {
          spawnPopup(
            ally.x,
            ally.y,
            skill.id === 'tac_iron_aegis' || skill.id === 'tg_iron_fortress' || skill.id === 'rlt_sk_golden_wall'
              ? '철벽 보호막!'
              : skill.id === 'reg_suho_bangpae'
              ? '철벽 수호!'
              : skill.id === 'sig_xusheng_false_wall'
              ? '의성 철벽!'
              : skill.id === 'reg_taepyeong_bujeok'
              ? '태평 부적!'
              : flatAllySp > 0
              ? `SP+${flatAllySp}`
              : skill.statusEffect
              ? STATUS_SHORT[skill.statusEffect]
              : '강화!',
            'INFO'
          );
        }
      });
      applySkillSupportPostCastExtraEffects({
        caster: casterRef,
        skill,
        casterBonusSp,
        allUnits: nextUnits,
        callbacks: supportCallbacks,
      });
      if (skill.id === 'reg_taepyeong_bujeok' && casterRef.team === 'ALLY' && casterRef.hp > 0) {
        triggerYellowTurbanPulse(casterRef, Math.round(casterRef.stats.maxHp * 0.18), nextUnits);
      }
      if (skill.id === 'reg_suho_bangpae') {
        casterRef.isGuarding = true;
      }
      if (isCheonsimRegimentUnit(casterRef)) {
        const cLv = Math.max(1, casterRef.specialRegimentLevel ?? 1);
        const healPct = (8 + (cLv - 1)) / 100;
        let sanctuaryAllies = 0;
        nextUnits.forEach((ally) => {
          if (ally.team === casterRef.team && ally.hp > 0 && manhattanDist(ally.x, ally.y, casterRef.x, casterRef.y) <= 2) {
            const negIdx = ally.statuses.findIndex((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
            if (negIdx >= 0) {
              const hadHardCcBefore = ally.statuses.some((s) => isHardCcStatus(s.type));
              ally.statuses = ally.statuses.filter((_, idx) => idx !== negIdx);
              syncPostHardCcImmunityOnStatusClear(ally, hadHardCcBefore);
            }
            ally.statuses = [...ally.statuses.filter((s) => s.type !== 'SHIELD'), { type: 'SHIELD', turns: 2 }];
            const sancHeal = Math.max(8, Math.round(ally.stats.maxHp * healPct));
            ally.hp = Math.min(ally.stats.maxHp, ally.hp + sancHeal);
            spawnPopup(ally.x, ally.y, `천심 결계 ↑${sancHeal}`, 'HEAL');
            sanctuaryAllies += 1;
          }
        });
        if (sanctuaryAllies > 0) {
          addLog(
            `[천심도사단 · 태화 영부 결계] 반경 2칸 아군 ${sanctuaryAllies}부대 정화·2턴 보호막·${Math.round(
              healPct * 100
            )}% 회복!`,
            'SYNERGY'
          );
        }
      }
      addLog(
        isNegativeSupport
          ? `${casterRef.team === 'ENEMY' ? '적 ' : ''}${casterRef.name} [${skillTag}]! 적 ${supportHostileTargets.length}부대 위압 약화.`
          : `${casterRef.team === 'ENEMY' ? '적 ' : ''}${casterRef.name} [${skillTag}]! 아군 ${allies.length}부대 전술 강화.`,
        casterRef.team === 'ALLY' ? 'SYNERGY' : 'WARN'
      );
      setUnits(nextUnits);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      if (casterRef.team === 'ALLY') advanceFocusToNextReadyAlly(nextUnits, casterRef.uid);
      return { nextUnits, nextKills: snapshotKills, nextTiles };
    }

    // Offensive Skill (PHYSICAL or STRATAGEM)
    playSfx('skill');
    const nextKills = { ...snapshotKills };
    const castFormation: FormationId = casterRef.formationId ?? (casterRef.team === 'ALLY' ? formationId : enemyFormationId);
    const casterTerrain = nextTiles[casterRef.y][casterRef.x];

    const enemies = affected.filter((u) => u.team !== casterRef.team);
    const casterGongsunRank = casterRef.team === 'ALLY' ? getGongsunMasterRank(casterRef) : 0;

    let maxPrimaryDmg = 0;
    let totalSkillDmg = 0;
    let hadSkillCrit = false;
    let killedBySkill = 0;
    const hitUids = new Set<string>();

    const fireNansaBarrage = (
      includeAllies: boolean,
      powerMultFactor: number,
      barrageLabel: string,
      onlySingleTarget = false,
      fixedShotCount?: number
    ) => {
      const nansaSkill = SKILLS.reg_nansa ?? skill;
      const shotCount = fixedShotCount ?? getNansaArrowCount(casterRef.str ?? 18);
      const aroundCaster = nextUnits.filter(
        (u) =>
          u.hp > 0 &&
          u.uid !== casterRef.uid &&
          (includeAllies || u.team !== casterRef.team) &&
          manhattanDist(u.x, u.y, casterRef.x, casterRef.y) <= 2
      );
      const pool =
        aroundCaster.length > 0
          ? aroundCaster
          : nextUnits.filter(
              (u) =>
                u.hp > 0 &&
                u.uid !== casterRef.uid &&
                (includeAllies || u.team !== casterRef.team) &&
                manhattanDist(u.x, u.y, tx, ty) <= 2
            );
      if (pool.length === 0) return;

      const fixedTarget = onlySingleTarget
        ? pool.find((u) => u.team !== casterRef.team && u.hp > 0) ?? pool[0]
        : null;

      for (let shotIdx = 0; shotIdx < shotCount; shotIdx++) {
        const aliveCandidates = onlySingleTarget
          ? fixedTarget && fixedTarget.hp > 0
            ? [fixedTarget]
            : []
          : pool.filter((u) => u.hp > 0);
        if (aliveCandidates.length === 0) break;

        const targetUnit =
          aliveCandidates[Math.floor(Math.random() * aliveCandidates.length)];
        hitUids.add(targetUnit.uid);
        const targetTerrain = nextTiles[targetUnit.y][targetUnit.x];
        const defFormation: FormationId =
          targetUnit.formationId ?? (targetUnit.team === 'ALLY' ? formationId : enemyFormationId);
        const preview = previewAttackDamage({
          attacker: casterRef,
          defender: targetUnit,
          allUnits: nextUnits,
          bonds,
          weather: currentWeatherRef.current,
          targetTerrain,
          attackerTerrain: casterTerrain,
          skill: nansaSkill,
          formationId: castFormation,
          attackerFormationId: castFormation,
          defenderFormationId: defFormation,
          formationLevel: getDocLv(castFormation),
          formationLevels,
          formationGrades,
        });
        let dmg = Math.max(
          8,
          Math.round(
            preview.estimatedDamage *
              powerMultFactor *
              (casterRef.team === 'ALLY' && castleBuffs.skillDmgPct > 0
                ? 1 + castleBuffs.skillDmgPct / 100
                : 1)
          )
        );
        let isCrit = false;
        if (preview.estimatedCritRate > 0 && Math.random() * 100 < preview.estimatedCritRate) {
          isCrit = true;
          hadSkillCrit = true;
          dmg = Math.round(
            dmg *
              getBingzhouCritMultiplier(
                casterRef,
                casterRef.team === 'ALLY' ? castFormation : undefined,
                targetUnit
              )
          );
          playSfx('crit');
        }
        if (dmg > maxPrimaryDmg) maxPrimaryDmg = dmg;
        totalSkillDmg += dmg;

        targetUnit.hp = Math.max(0, targetUnit.hp - dmg);
        triggerBoardTrajectory(casterRef.x, casterRef.y, targetUnit.x, targetUnit.y, 'ARROW_VOLLEY', '#F5B041', true);
        triggerCellVfx(targetUnit.x, targetUnit.y, isCrit ? 'GOLDEN_CROSS_SLASH' : 'ARROW_RAIN', '#F5B041');
        triggerHitFlash(targetUnit.uid, isCrit);
        spawnPopup(
          targetUnit.x,
          targetUnit.y,
          isCrit ? `${barrageLabel} 치명 ↓${dmg}` : `${barrageLabel} ↓${dmg}`,
          isCrit ? 'CRIT' : 'DAMAGE'
        );
        addLog(
          `[${barrageLabel}] ${casterRef.name} → ${
            targetUnit.team === casterRef.team ? '(아군) ' : ''
          }${targetUnit.name} ${isCrit ? '격침 치명타 ' : ''}${dmg} 피해!`,
          targetUnit.team === casterRef.team ? 'WARN' : isCrit ? 'CRIT' : 'DAMAGE'
        );
        if (casterGongsunRank >= 1 && targetUnit.team !== casterRef.team && targetUnit.hp > 0 && targetUnit.hp <= 2000) {
          targetUnit.hp = 0;
          spawnPopup(targetUnit.x, targetUnit.y, '난사 즉사!', 'CRIT');
          addLog(`[공손찬 명장] 난사 적중! 병력 2000 이하 ${targetUnit.name} 즉시 격파!`, 'CRIT');
        }
        if (targetUnit.hp === 0) {
          if (targetUnit.team !== casterRef.team) {
            killedBySkill += 1;
            if (casterRef.team === 'ALLY') {
              nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
            }
          }
          triggerKillExplosion(
            targetUnit.x,
            targetUnit.y,
            targetUnit.name,
            targetUnit.team === 'ENEMY' ? 'ALLY' : 'ENEMY',
            Boolean(targetUnit.isBoss)
          );
          addLog(`${targetUnit.name} 격파!`, targetUnit.team === 'ENEMY' ? 'VICTORY' : 'WARN');
        }
      }
    };

    if (skill.id === 'reg_nansa') {
      fireNansaBarrage(true, 1.0, '난사');
      if (
        casterRef.team === 'ALLY' &&
        casterRef.specialRegimentId === 'baekma' &&
        casterRef.specialRegimentHeirloomActive &&
        (casterRef.specialRegimentLevel ?? 1) >= 10 &&
        Math.random() < 0.65
      ) {
        const multiCount = 2 + Math.floor(Math.random() * 2);
        fireNansaBarrage(false, 0.55, '만렙 연쇄사격', true, multiCount);
      }
    } else if (
      skill.id === 'wpn_yeonju' ||
      skill.id === 'wpn_zhuge_burst' ||
      skill.id === 'wpn_seondeung_mythic_volley'
    ) {
      const isCrossbowBurst = skill.id === 'wpn_zhuge_burst';
      const isMythicVolley = skill.id === 'wpn_seondeung_mythic_volley';
      const targetEnemy =
        enemies.find((e) => e.x === tx && e.y === ty) ??
        enemies[0] ??
        nextUnits.find(
          (u) => u.team !== casterRef.team && u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= 1
        );
      if (targetEnemy) {
        hitUids.add(targetEnemy.uid);
        const arrowCount = isCrossbowBurst
          ? 3
          : getYeonjuArrowCount(casterRef.str ?? 18, { unit: casterRef });
        const shotLabel = isCrossbowBurst ? '연발노' : isMythicVolley ? '만연주' : '연주';
        const targetTerrain = nextTiles[targetEnemy.y][targetEnemy.x];
        const defFormation: FormationId =
          targetEnemy.formationId ?? (targetEnemy.team === 'ALLY' ? formationId : enemyFormationId);
        let volleyTotal = 0;
        let volleyCrits = 0;
        let arrowsFired = 0;
        for (let shot = 0; shot < arrowCount; shot++) {
          if (targetEnemy.hp <= 0) break;
          arrowsFired += 1;
          const preview = previewAttackDamage({
            attacker: casterRef,
            defender: targetEnemy,
            allUnits: nextUnits,
            bonds,
            weather: currentWeatherRef.current,
            targetTerrain,
            attackerTerrain: casterTerrain,
            skill,
            formationId: castFormation,
            attackerFormationId: castFormation,
            defenderFormationId: defFormation,
            formationLevel: getDocLv(castFormation),
            formationLevels,
            formationGrades,
          });
          let arrowDmg =
            casterRef.team === 'ALLY' && castleBuffs.skillDmgPct > 0
              ? Math.round(preview.estimatedDamage * (1 + castleBuffs.skillDmgPct / 100))
              : preview.estimatedDamage;
          let isCrit = false;
          if (preview.estimatedCritRate > 0 && Math.random() * 100 < preview.estimatedCritRate) {
            isCrit = true;
            hadSkillCrit = true;
            volleyCrits += 1;
            const critMult = getBingzhouCritMultiplier(
              casterRef,
              casterRef.team === 'ALLY' ? castFormation : undefined,
              targetEnemy
            );
            arrowDmg = Math.round(arrowDmg * critMult);
            playSfx('crit');
          }
          arrowDmg = Math.max(8, arrowDmg);
          volleyTotal += arrowDmg;
          if (arrowDmg > maxPrimaryDmg) maxPrimaryDmg = arrowDmg;
          totalSkillDmg += arrowDmg;
          targetEnemy.hp = Math.max(0, targetEnemy.hp - arrowDmg);
          triggerBoardTrajectory(
            casterRef.x,
            casterRef.y,
            targetEnemy.x,
            targetEnemy.y,
            'ARROW_VOLLEY',
            isMythicVolley ? '#FF7A59' : '#34D399',
            isCrit
          );
          triggerCellVfx(
            targetEnemy.x,
            targetEnemy.y,
            isCrit ? 'GOLDEN_CROSS_SLASH' : 'ARROW_RAIN',
            isCrit ? '#F5B041' : isMythicVolley ? '#FF7A59' : '#34D399'
          );
          triggerHitFlash(targetEnemy.uid, isCrit);
          spawnPopup(
            targetEnemy.x,
            targetEnemy.y,
            isCrit ? `${shotLabel}(${shot + 1}) 치명 ↓${arrowDmg}` : `${shotLabel}(${shot + 1}) ↓${arrowDmg}`,
            isCrit ? 'CRIT' : 'DAMAGE'
          );
        }
        if (isCrossbowBurst && targetEnemy.hp > 0) {
          applyStatusSafe(targetEnemy, 'SLOW', 1);
        } else if (isMythicVolley && targetEnemy.hp > 0) {
          applyStatusSafe(targetEnemy, 'BURN', skill.statusDuration ?? 2);
        }
        addLog(
          `[${isCrossbowBurst ? '제갈연노' : isMythicVolley ? '신궁 만연주' : '연주'} · ${arrowsFired}/${arrowCount}연사] ${casterRef.name} → ${targetEnemy.name} 총 ${volleyTotal} 피해${
            volleyCrits > 0 ? ` (치명 ${volleyCrits}회)` : ''
          }!`,
          volleyCrits > 0 ? 'CRIT' : 'DAMAGE'
        );
        if (targetEnemy.hp === 0) {
          killedBySkill += 1;
          if (casterRef.team === 'ALLY') {
            nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
          }
          triggerKillExplosion(targetEnemy.x, targetEnemy.y, targetEnemy.name, casterRef.team, Boolean(targetEnemy.isBoss));
          addLog(`${targetEnemy.name} 격파!`, casterRef.team === 'ALLY' ? 'VICTORY' : 'WARN');
        }
      }
    } else {
      let wudangDrainedThisCast = false;
      enemies.forEach((enemy) => {
        hitUids.add(enemy.uid);
        const wasGuarding = enemy.isGuarding;
        const targetTerrain = nextTiles[enemy.y][enemy.x];
        const defFormation: FormationId = enemy.formationId ?? (enemy.team === 'ALLY' ? formationId : enemyFormationId);
        const preview = previewAttackDamage({
          attacker: casterRef,
          defender: enemy,
          allUnits: nextUnits,
          bonds,
          weather: currentWeatherRef.current,
          targetTerrain,
          attackerTerrain: casterTerrain,
          skill,
          formationId: castFormation,
          attackerFormationId: castFormation,
          defenderFormationId: defFormation,
          formationLevel: getDocLv(castFormation),
          formationLevels,
          formationGrades,
        });

        const aoeBalanceMult = getAoeDamageBalanceMultiplier(skill, enemy.x, enemy.y, tx, ty);
        let dmg = Math.max(
          8,
          Math.round(
            (casterRef.team === 'ALLY' && castleBuffs.skillDmgPct > 0
              ? preview.estimatedDamage * (1 + castleBuffs.skillDmgPct / 100)
              : preview.estimatedDamage) * aoeBalanceMult
          )
        );
        let isCrit = false;
        if (preview.estimatedCritRate > 0 && Math.random() * 100 < preview.estimatedCritRate) {
          isCrit = true;
          hadSkillCrit = true;
          const skillCritMult = getBingzhouCritMultiplier(
            casterRef,
            casterRef.team === 'ALLY' ? castFormation : undefined,
            enemy
          );
          dmg = Math.round(dmg * skillCritMult);
          playSfx('crit');
        }
        if (dmg > maxPrimaryDmg) maxPrimaryDmg = dmg;
        totalSkillDmg += dmg;

        const prevEnemyHp = enemy.hp;
        enemy.hp = Math.max(0, enemy.hp - dmg);
        triggerTroopStrikeVfx(casterRef, enemy, isCrit, { skipTrajectory: true });
        triggerCellVfx(enemy.x, enemy.y, skillVfxKind, ELEMENT_INFO[skill.element].color);
        triggerCellVfx(
          enemy.x,
          enemy.y,
          isCrit
            ? 'GOLDEN_CROSS_SLASH'
            : skill.type === 'STRATAGEM'
            ? 'GOLDEN_RING_SLASH'
            : 'BLUE_SLASH',
          isCrit ? '#F5B041' : '#7DD3FC'
        );
        triggerHitFlash(enemy.uid, isCrit);
        spawnPopup(enemy.x, enemy.y, isCrit ? `폭격 ↓${dmg}` : `사병 ↓${dmg}`, isCrit ? 'CRIT' : 'DAMAGE');

        if (casterRef.team === 'ALLY' && isSimgongCampUnit(casterRef) && enemy.hp > 0) {
          const nearbyAlliesCount = nextUnits.filter(
            (u) =>
              u.team === casterRef.team &&
              u.uid !== casterRef.uid &&
              u.hp > 0 &&
              manhattanDist(u.x, u.y, casterRef.x, casterRef.y) <= 2
          ).length;
          const sgSkillRes = resolveSimgongConsecutiveStrikes({
            attacker: casterRef,
            defender: enemy,
            baseHitDamage: dmg,
            critRate: preview.estimatedCritRate,
            critDmgPct: casterRef.stats.critDmgPct,
            nearbyAlliesCount,
            isSkill: true,
          });
          if (sgSkillRes.totalDamage > 0) {
            enemy.hp = Math.max(0, enemy.hp - sgSkillRes.totalDamage);
            totalSkillDmg += sgSkillRes.totalDamage;
            if (dmg + sgSkillRes.totalDamage > maxPrimaryDmg) {
              maxPrimaryDmg = dmg + sgSkillRes.totalDamage;
            }
            if (sgSkillRes.critCount > 0) hadSkillCrit = true;
            spawnPopup(
              enemy.x,
              enemy.y,
              `심공 연격(${sgSkillRes.hits.length}회) ↓${sgSkillRes.totalDamage}`,
              sgSkillRes.critCount > 0 ? 'CRIT' : 'DAMAGE'
            );
          }
          if (sgSkillRes.totalHeal > 0 && casterRef.hp > 0) {
            casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + sgSkillRes.totalHeal);
            spawnPopup(casterRef.x, casterRef.y, `심공 흡수 ↑${sgSkillRes.totalHeal}`, 'HEAL');
          }
          if (sgSkillRes.totalTianyuSpGain > 0) {
            casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + sgSkillRes.totalTianyuSpGain);
          }
          if (sgSkillRes.totalStolenSp > 0) {
            enemy.sp = Math.max(0, enemy.sp - sgSkillRes.totalStolenSp);
            const nearbyGrantEach = sgSkillRes.hits.reduce((sum, h) => sum + h.nearbyAllySpEach, 0);
            if (nearbyGrantEach > 0) {
              nextUnits.forEach((ally) => {
                if (
                  ally.team === casterRef.team &&
                  ally.uid !== casterRef.uid &&
                  ally.hp > 0 &&
                  manhattanDist(casterRef.x, casterRef.y, ally.x, ally.y) <= 2
                ) {
                  ally.sp = Math.min(ally.stats.maxSp, ally.sp + nearbyGrantEach);
                }
              });
            }
          }
          addLog(
            `[심공유파 스킬 연격] ${casterRef.name} ${sgSkillRes.hits.length}연격 · 흡수 +${sgSkillRes.totalHeal}${
              sgSkillRes.totalTianyuSpGain > 0 ? ` · SP+${sgSkillRes.totalTianyuSpGain}` : ''
            }${sgSkillRes.totalStolenSp > 0 ? ` · 적 SP ${sgSkillRes.totalStolenSp} 강탈` : ''}`,
            'SYNERGY'
          );
        }

        applySkillOffenseTargetExtraEffects({
          caster: casterRef,
          skill,
          enemy,
          tiles: nextTiles,
          callbacks: {
            applyStatus: (target, st, turns, src) => applyStatusSafe(target, st, turns, src, nextUnits),
            onPopup: (x, y, text, kind) => spawnPopup(x, y, text, kind),
            onLog: (msg, kind) => addLog(msg, kind ?? 'INFO'),
          },
        });
        if (enemy.hp > 0 && skill.id === 'reg_cheonsim_cataclysm') {
          const hadBuffs = enemy.statuses.some((s) => POSITIVE_STATUS_TYPES.includes(s.type));
          if (hadBuffs) {
            enemy.statuses = enemy.statuses.filter((s) => !POSITIVE_STATUS_TYPES.includes(s.type));
            spawnPopup(enemy.x, enemy.y, '버프 해제!', 'INFO');
          }
        }

        // 진수대영 / 도심대영 스킬 적중 부가 효과
        if (enemy.hp > 0 && skill.id === 'reg_jangpan_hohyo') {
          const confChance =
            casterRef.specialRegimentId === 'yeonin_hohyo' && casterRef.specialRegimentHeirloomActive
              ? (casterRef.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL
                ? 1.0
                : 0.85
              : 0.5;
          if (Math.random() < confChance && applyStatusSafe(enemy, 'CONFUSION', 1, casterRef, nextUnits)) {
            addLog(`[장판 뇌성 호통] ${enemy.name}이(가) 1턴 혼란에 빠졌습니다!`, 'SYNERGY');
          }
        }
        if (skill.id === 'reg_pocheon_gwanggak') {
          const drained = Math.min(enemy.sp, 20);
          enemy.sp = Math.max(0, enemy.sp - 20);
          if (drained > 0) {
            spawnPopup(enemy.x, enemy.y, `기력 -${drained}`, 'INFO');
            addLog(`[만인적 패왕 호통] ${enemy.name}의 기력 SP ${drained}를 깎아냈습니다!`, 'SYNERGY');
          }
        }
        if (enemy.hp > 0 && skill.id === 'reg_banseok_eungho') {
          applyStatusSafe(enemy, 'SLOW', 2, casterRef, nextUnits);
        }
        if (skill.id === 'reg_cheonroe_nakroe') {
          if (enemy.hp > 0) {
            applyStatusSafe(enemy, 'SLOW', 1, casterRef, nextUnits);
          }
          triggerCellVfx(enemy.x, enemy.y, 'SHOCKWAVE', '#FACC15');
        }
        if (enemy.hp > 0 && skill.id === 'reg_geumseong_tangji') {
          const stunChance =
            casterRef.specialRegimentId === 'hyeonmu_cheolong' && casterRef.specialRegimentHeirloomActive
              ? 0.75
              : 0.45;
          if (Math.random() < stunChance && applyStatusSafe(enemy, 'STUN', 1, casterRef, nextUnits)) {
            addLog(`[금성탕지 쇄파] ${enemy.name}에게 1턴 기절 부여!`, 'SYNERGY');
          }
        }
        if (enemy.hp > 0 && skill.id === 'reg_guixin_seal') {
          const drained = Math.min(enemy.sp, 15);
          enemy.sp = Math.max(0, enemy.sp - 15);
          if (drained > 0) {
            spawnPopup(enemy.x, enemy.y, `귀심 SP-${drained}`, 'INFO');
          }
        }
        if (enemy.hp > 0 && skill.id === 'reg_cheongi_pajin') {
          const spDrain =
            casterRef.specialRegimentId === 'wei_cheongi_corps' && casterRef.specialRegimentHeirloomActive
              ? 18
              : 12;
          const drained = Math.min(enemy.sp, spDrain);
          enemy.sp = Math.max(0, enemy.sp - spDrain);
          if (drained > 0) {
            spawnPopup(enemy.x, enemy.y, `파진 SP-${drained}`, 'INFO');
          }
          if (
            casterRef.specialRegimentId === 'wei_cheongi_corps' &&
            casterRef.specialRegimentHeirloomActive &&
            (casterRef.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL &&
            enemy.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type))
          ) {
            casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 8);
            spawnPopup(casterRef.x, casterRef.y, '천기 환류 SP+8', 'INFO');
          }
        }
        if (enemy.hp > 0 && skill.id === GUOJIA_MASTER_SKILL_META.id) {
          const gRank = casterRef.heroId === 'guojia' ? getGongsunMasterRank(casterRef) : 0;
          const hadShieldOrDef = enemy.statuses.some((s) =>
            gRank >= 5 ? s.type === 'DEF_UP' || s.type === 'SHIELD' : s.type === 'DEF_UP'
          );
          if (hadShieldOrDef) {
            enemy.statuses = enemy.statuses.filter((s) =>
              gRank >= 5 ? s.type !== 'DEF_UP' && s.type !== 'SHIELD' : s.type !== 'DEF_UP'
            );
            spawnPopup(enemy.x, enemy.y, '방어 해제!', 'INFO');
          }
          applyStatusSafe(enemy, 'MORALE_DOWN', 2, casterRef, nextUnits);
          applyStatusSafe(enemy, 'SLOW', 2, casterRef, nextUnits);
          const confChance = enemy.isBoss ? (gRank >= 8 ? 0.14 : 0.1) : gRank >= 8 ? 0.36 : 0.28;
          if (applyStatusSafe(enemy, 'CONFUSION', 1, casterRef, nextUnits, confChance)) {
            addLog(`[천기예단 · 진형 붕괴] ${enemy.name}이(가) 제한적 혼란(1턴)에 빠졌습니다!`, 'SYNERGY');
          }
        }
        if (enemy.hp > 0 && skill.id === SUYEONHWA_MASTER_SKILL_META.id) {
          const syRank = casterRef.heroId === 'suyeonhwa' ? getGongsunMasterRank(casterRef) : 0;
          const hadRemovableBuff =
            syRank >= 1 &&
            enemy.statuses.some((s) =>
              syRank >= 5 ? s.type === 'ATK_UP' || s.type === 'SHIELD' : s.type === 'ATK_UP'
            );
          if (hadRemovableBuff) {
            enemy.statuses = enemy.statuses.filter((s) =>
              syRank >= 5 ? s.type !== 'ATK_UP' && s.type !== 'SHIELD' : s.type !== 'ATK_UP'
            );
            spawnPopup(enemy.x, enemy.y, syRank >= 5 ? '공격·보호막 해제!' : '공격 버프 해제!', 'INFO');
          }
          applyStatusSafe(enemy, 'BURN', 2, casterRef, nextUnits);
          applyStatusSafe(enemy, 'MORALE_DOWN', 2, casterRef, nextUnits);
        }
        if (
          casterRef.team === 'ALLY' &&
          casterRef.specialRegimentId === 'wei_cheongi_corps' &&
          casterRef.specialRegimentHeirloomActive &&
          (casterRef.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL &&
          skill.type === 'STRATAGEM' &&
          enemy.hp > 0 &&
          enemy.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type))
        ) {
          applyStatusSafe(enemy, 'MORALE_DOWN', 1, casterRef, nextUnits);
          if (!wudangDrainedThisCast) {
            wudangDrainedThisCast = true;
            casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 6);
          }
        }
        if (
          casterRef.team === 'ALLY' &&
          casterRef.specialRegimentId === 'wu_cheongyeon_corps' &&
          casterRef.specialRegimentHeirloomActive &&
          (casterRef.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL &&
          enemy.hp > 0 &&
          enemy.statuses.some((s) => s.type === 'BURN' || s.type === 'MORALE_DOWN')
        ) {
          applyStatusSafe(enemy, 'BURN', 1, casterRef, nextUnits);
          if (!wudangDrainedThisCast) {
            wudangDrainedThisCast = true;
            casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 6);
            spawnPopup(casterRef.x, casterRef.y, '청련 환류 SP+6', 'INFO');
          }
        }
        if (casterRef.team === 'ALLY' && isGuixinRegimentUnit(casterRef)) {
          applyGuixinPostHitUI(casterRef, enemy, prevEnemyHp, nextUnits);
        }
        if (casterRef.team === 'ALLY' && isCheonsimRegimentUnit(casterRef)) {
          applyCheonsimPostHitUI(casterRef, enemy, dmg, nextUnits, nextKills);
        }

        // 황건적 / 장량 부상 환원 반응: 적 공격 스킬 피격 시
        if (casterRef.team === 'ENEMY' && enemy.team === 'ALLY' && enemy.hp > 0) {
          triggerYellowTurbanPulse(enemy, dmg, nextUnits);
        }

        // 현무철옹위 [현무 후방 수호갑]: 적 공격 스킬 피격 시 방어력 비례 반탄 & SP 회복 (+학소 전승 1턴 둔화)
        if (
          casterRef.team === 'ENEMY' &&
          enemy.team === 'ALLY' &&
          enemy.hp > 0 &&
          casterRef.hp > 0 &&
          (enemy.specialRegimentId === 'hyeonmu_cheolong' || unitHasSkill(enemy, 'reg_cheolong_boho'))
        ) {
          const isHao =
            enemy.specialRegimentId === 'hyeonmu_cheolong' &&
            Boolean(enemy.specialRegimentHeirloomActive);
          const isLv10 = (enemy.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL;
          const reflectRatio = isHao ? (isLv10 ? 0.75 : 0.55) : 0.35;
          const spGrant = isHao ? (isLv10 ? 8 : 6) : 5;
          const reflectDmg = Math.max(8, Math.round(enemy.stats.def * reflectRatio));
          casterRef.hp = Math.max(0, casterRef.hp - reflectDmg);
          enemy.sp = Math.min(enemy.stats.maxSp, enemy.sp + spGrant);
          triggerHitFlash(casterRef.uid);
          spawnPopup(casterRef.x, casterRef.y, `철옹 반탄 ↓${reflectDmg}`, 'DAMAGE');
          if (isHao && casterRef.hp > 0) {
            applyStatusSafe(casterRef, 'SLOW', 1, enemy, nextUnits);
          }
          addLog(
            `[현무철옹위 · 후방 수호 반탄] ${enemy.name}의 반탄으로 적 ${casterRef.name}에게 ${reflectDmg} 피해 & SP+${spGrant} 회복!`,
            'SYNERGY'
          );
          if (casterRef.hp === 0) {
            nextKills[enemy.heroId] = (nextKills[enemy.heroId] ?? 0) + 1;
            triggerKillExplosion(casterRef.x, casterRef.y, casterRef.name, 'ALLY', Boolean(casterRef.isBoss));
            addLog(`적 ${casterRef.name} 격파!`, 'VICTORY');
          }
        }

        // Special Regiment Heirloom triggers on offensive skill hit
        if (casterRef.team === 'ALLY' && casterRef.specialRegimentHeirloomActive && casterRef.specialRegimentId) {
          if (
            casterRef.specialRegimentId === 'haebeon' &&
            skill.element === 'FIRE' &&
            skill.type === 'STRATAGEM'
          ) {
            if (igniteSingleTile(nextTiles, enemy.x, enemy.y, currentWeatherRef.current)) {
              addLog(`[해번군 · 단일 화계] ${enemy.name}의 지형(1칸)에 화계 진지를 설치했습니다!`, 'SYNERGY');
            }
          }
          if (casterRef.specialRegimentId === 'seondeung') {
            if (enemy.statuses.some((s) => s.type === 'SHIELD')) {
              enemy.statuses = enemy.statuses.filter((s) => s.type !== 'SHIELD');
              spawnPopup(enemy.x, enemy.y, '보호막 파쇄!', 'INFO');
            }
            if (enemy.hp > 0 && Math.random() < 0.4) {
              applyStatusSafe(enemy, Math.random() < 0.5 ? 'STUN' : 'ROUT', 1);
            }
          }
          if (casterRef.specialRegimentId === 'hamjin' && enemy.hp > 0) {
            const stunCh = wasGuarding || targetTerrain === 'FORTRESS' ? 0.75 : 0.35;
            if (Math.random() < stunCh) {
              applyStatusSafe(enemy, 'STUN', 1);
            }
          }
          if (casterRef.specialRegimentId === 'wudang_flying') {
            if (enemy.hp > 0) {
              applyStatusSafe(enemy, 'SLOW', 2);
              applyStatusSafe(enemy, 'MORALE_DOWN', 2);
            }
            const spSteal = (casterRef.specialRegimentLevel ?? 1) >= 10 ? 25 : 18;
            const drain = Math.min(enemy.sp, spSteal);
            enemy.sp = Math.max(0, enemy.sp - drain);
            if (!wudangDrainedThisCast) {
              wudangDrainedThisCast = true;
              casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + spSteal);
              addLog(
                `[천뢰여군 · 여걸 지략] 둔화·사기 저하 부여 및 적 기력 흡수 (+${spSteal} SP)!`,
                'SYNERGY'
              );
            }
          }
          if (
            casterRef.specialRegimentId === 'gongyaoji_guard' &&
            (isCrit || getAdjacentBondedAllies(casterRef, enemy, nextUnits, bonds).length > 0)
          ) {
            if (enemy.hp > 0) applyStatusSafe(enemy, 'BURN', 2);
            applyStatusSafe(casterRef, 'SHIELD', 1);
          }
        }

        addLog(
          `${casterRef.team === 'ENEMY' ? '적 ' : ''}${casterRef.name} [${skillTag}] → ${enemy.name} ${isCrit ? '치명타 ' : ''}${dmg} 피해!`,
          casterRef.team === 'ENEMY' ? 'WARN' : isCrit ? 'CRIT' : 'DAMAGE'
        );
        if (
          casterGongsunRank >= 1 &&
          skill.id === 'tac_rain_arrows' &&
          enemy.hp > 0 &&
          enemy.hp <= 2000
        ) {
          enemy.hp = 0;
          spawnPopup(enemy.x, enemy.y, '난사 즉사!', 'CRIT');
          addLog(`[공손찬 명장] 병력 2000 이하 ${enemy.name} 즉시 격파!`, 'CRIT');
        }
        if (enemy.hp === 0) {
          killedBySkill += 1;
          if (casterRef.team === 'ALLY') {
            nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
          }
          triggerKillExplosion(enemy.x, enemy.y, enemy.name, casterRef.team, Boolean(enemy.isBoss));
          addLog(`${enemy.name} 격파!`, casterRef.team === 'ALLY' ? 'VICTORY' : 'WARN');
        }
      });

      // 천심도사단 [태화 천심 대결계]: 반경 2칸 아군 정화·공격/보호막·14% 회복
      if (skill.id === 'reg_cheonsim_cataclysm' && casterRef.hp > 0) {
        let boostedAllies = 0;
        affected
          .filter((u) => u.team === casterRef.team)
          .forEach((ally) => {
            const negIdx = ally.statuses.findIndex((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
            if (negIdx >= 0) {
              const hadHardCcBefore = ally.statuses.some((s) => isHardCcStatus(s.type));
              ally.statuses = ally.statuses.filter((_, idx) => idx !== negIdx);
              syncPostHardCcImmunityOnStatusClear(ally, hadHardCcBefore);
            }
            ally.statuses = [
              ...ally.statuses.filter((s) => s.type !== 'ATK_UP' && s.type !== 'SHIELD'),
              { type: 'ATK_UP', turns: 2 },
              { type: 'SHIELD', turns: 2 },
            ];
            const cHeal = Math.max(14, Math.round(ally.stats.maxHp * 0.14));
            ally.hp = Math.min(ally.stats.maxHp, ally.hp + cHeal);
            triggerCellVfx(ally.x, ally.y, 'HEAL_AURA', '#38BDF8');
            spawnPopup(ally.x, ally.y, `대결계 ↑${cHeal}`, 'HEAL');
            boostedAllies += 1;
          });
        if (boostedAllies > 0) {
          addLog(`[태화 천심 대결계] 아군 ${boostedAllies}부대 정화·공격/보호막(2턴)·14% 치유 완료!`, 'SYNERGY');
        }
      }

      if (skill.id === 'reg_simgong_harmony' && casterRef.hp > 0) {
        nextUnits.forEach((ally) => {
          if (ally.team === casterRef.team && ally.hp > 0 && manhattanDist(ally.x, ally.y, casterRef.x, casterRef.y) <= 2) {
            const hAmt = Math.max(10, Math.round(ally.stats.maxHp * 0.1));
            ally.hp = Math.min(ally.stats.maxHp, ally.hp + hAmt);
            ally.sp = Math.min(ally.stats.maxSp, ally.sp + 8);
            spawnPopup(ally.x, ally.y, `동심 ↑${hAmt} SP+8`, 'HEAL');
          }
        });
      }

      // 천뢰여군 왕원희 전용: 책략/스킬 적중 시 하늘 뇌격 1칸 광역 추가 데미지
      if (casterRef.team === 'ALLY' && enemies.length > 0) {
        const cheonroeDmg = getWangYuanjiCheonroeAoeDamage(casterRef);
        if (cheonroeDmg > 0) {
          const anchor = enemies.find((e) => manhattanDist(e.x, e.y, tx, ty) <= 1) ?? enemies[0];
          const strikeX = manhattanDist(anchor.x, anchor.y, tx, ty) <= 1 ? tx : anchor.x;
          const strikeY = manhattanDist(anchor.x, anchor.y, tx, ty) <= 1 ? ty : anchor.y;
          const lightningTargets = nextUnits.filter(
            (u) =>
              u.team === 'ENEMY' &&
              u.hp > 0 &&
              manhattanDist(u.x, u.y, strikeX, strikeY) <= 1
          );
          if (lightningTargets.length > 0) {
            triggerBoardShake();
            lightningTargets.forEach((lt) => {
              const prevHp = lt.hp;
              lt.hp = Math.max(0, lt.hp - cheonroeDmg);
              triggerCellVfx(lt.x, lt.y, 'METAL', '#FACC15');
              triggerCellVfx(lt.x, lt.y, 'SHOCKWAVE', '#38BDF8');
              triggerHitFlash(lt.uid, true);
              spawnPopup(lt.x, lt.y, `천뢰 ↓${cheonroeDmg}`, 'CRIT');
              if (prevHp > 0 && lt.hp === 0) {
                killedBySkill += 1;
                nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
                triggerKillExplosion(lt.x, lt.y, lt.name, 'ALLY', Boolean(lt.isBoss));
                addLog(`${lt.name} 격파!`, 'VICTORY');
              }
            });
            addLog(
              `[천뢰여군 · 왕원희 뇌격] 하늘에서 내리친 천뢰로 ${lightningTargets.length}부대에 각 ${cheonroeDmg} 광역 피해!`,
              'SYNERGY'
            );
          }
        }
      }

      // 해번군 전승(주유) 만렙 특수옵션: 수중공격(WATER) 적중 시 [탄수법(彈水法)] 추가 연쇄 수류 탄격 발동
      if (casterRef.team === 'ALLY' && skill.element === 'WATER' && enemies.length > 0) {
        const tansuDmg = getHaebeonTansuBeopDamage(casterRef, currentWeatherRef.current);
        if (tansuDmg > 0) {
          const anchor = enemies.find((e) => manhattanDist(e.x, e.y, tx, ty) <= 1) ?? enemies[0];
          const tansuTargets = nextUnits.filter(
            (u) =>
              u.team === 'ENEMY' &&
              u.hp > 0 &&
              manhattanDist(u.x, u.y, anchor.x, anchor.y) <= 1
          );
          if (tansuTargets.length > 0) {
            triggerBoardShake();
            tansuTargets.forEach((tt) => {
              const prevHp = tt.hp;
              tt.hp = Math.max(0, tt.hp - tansuDmg);
              if (tt.hp > 0) {
                applyStatusSafe(tt, 'MORALE_DOWN', 1, casterRef, nextUnits);
              }
              triggerCellVfx(tt.x, tt.y, 'WATER', '#38BDF8');
              triggerHitFlash(tt.uid, true);
              spawnPopup(tt.x, tt.y, `탄수법 ↓${tansuDmg}`, 'CRIT');
              if (prevHp > 0 && tt.hp === 0) {
                killedBySkill += 1;
                nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
                triggerKillExplosion(tt.x, tt.y, tt.name, 'ALLY', Boolean(tt.isBoss));
                addLog(`${tt.name} 격파!`, 'VICTORY');
              }
            });
            addLog(
              `[해번군 · 주유 만렙 탄수법] ${
                currentWeatherRef.current === 'RAIN' ? '우천 증폭(+25%) ' : ''
              }수류 탄격이 ${tansuTargets.length}부대를 강타해 각 ${tansuDmg} 추가 피해 및 사기 저하 부여!`,
              'SYNERGY'
            );
          }
        }
      }

      // 진수대영 / 서성·학소 시전자 1회성 자기 버프·회복·호통 아군 고무 효과
      if (casterRef.hp > 0) {
        const isRoarCast =
          skill.id === 'reg_jangpan_hohyo' ||
          skill.id === 'reg_pocheon_gwanggak' ||
          skill.id === 'sig_roar_bridge';
        if (
          isRoarCast &&
          enemies.length > 0 &&
          (casterRef.specialRegimentId === 'yeonin_hohyo' || unitHasSkill(casterRef, 'reg_hohyo_wiap'))
        ) {
          casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 10);
          spawnPopup(casterRef.x, casterRef.y, '호통 SP+10', 'INFO');
          if (
            casterRef.team === 'ALLY' &&
            casterRef.specialRegimentId === 'yeonin_hohyo' &&
            casterRef.specialRegimentHeirloomActive &&
            (casterRef.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL
          ) {
            let inspired = 0;
            nextUnits.forEach((adj) => {
              if (
                adj.team === 'ALLY' &&
                adj.uid !== casterRef.uid &&
                adj.hp > 0 &&
                manhattanDist(adj.x, adj.y, casterRef.x, casterRef.y) <= 1
              ) {
                applyStatusSafe(adj, 'ATK_UP', 2);
                inspired++;
              }
            });
            if (inspired > 0) {
              addLog(`[연인호효군 만렙 · 호통 고무] ${casterRef.name}의 포효로 인접 아군 ${inspired}부대에 2턴 공격 상승 전파!`, 'SYNERGY');
            }
          }
        }
        if (skill.id === 'reg_jangpan_hohyo') {
          applyStatusSafe(casterRef, 'DEF_UP', 2);
        }
        if (skill.id === 'reg_banseok_eungho') {
          const healAmt = Math.max(8, Math.round(casterRef.stats.maxHp * 0.14));
          casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + healAmt);
          spawnPopup(casterRef.x, casterRef.y, `반석 회복 ↑${healAmt}`, 'HEAL');
          addLog(`[반석 철벽 반격] ${casterRef.name}이(가) 자가 병력 ${healAmt}을 회복했습니다.`, 'HEAL');
        }
      }

      // 공손찬 명장 등급 2: 꿰뚫기/돌격 시 추가 1명 관통 (주 타깃 피해 30%)
      if (
        casterGongsunRank >= 2 &&
        (skill.id === 'tac_cavalry_charge' || skill.id === 'reg_cheonchak') &&
        maxPrimaryDmg > 0
      ) {
        const pierceCandidates = nextUnits
          .filter((u) => u.team !== casterRef.team && u.hp > 0 && !hitUids.has(u.uid))
          .sort((a, b) => manhattanDist(a.x, a.y, tx, ty) - manhattanDist(b.x, b.y, tx, ty));
        const extraTarget = pierceCandidates[0];
        if (extraTarget) {
          hitUids.add(extraTarget.uid);
          const pierceDmg = Math.max(8, Math.round(maxPrimaryDmg * 0.3));
          extraTarget.hp = Math.max(0, extraTarget.hp - pierceDmg);
          totalSkillDmg += pierceDmg;
          triggerBoardTrajectory(tx, ty, extraTarget.x, extraTarget.y, 'SPEAR_LUNGE', '#F5D689', true);
          triggerHitFlash(extraTarget.uid, false);
          spawnPopup(extraTarget.x, extraTarget.y, `관통 ↓${pierceDmg}`, 'DAMAGE');
          addLog(`[공손찬 명장 · 관통] ${extraTarget.name}에게 주 피해 30% (${pierceDmg}) 관통 피해!`, 'SYNERGY');
          if (extraTarget.hp === 0) {
            killedBySkill += 1;
            nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
            triggerKillExplosion(extraTarget.x, extraTarget.y, extraTarget.name, casterRef.team, Boolean(extraTarget.isBoss));
            addLog(`${extraTarget.name} 격파!`, 'VICTORY');
          }
        }
      }

      // 공손찬 명장 등급 3: 삭풍열진 시전 시 방향 무시 + 근접 군장(공) +20 버프
      if (skill.id === GONGSUNZAN_MASTER_SKILL_META.id && casterGongsunRank >= 3) {
        casterRef.sakpungBuffThisTurn = true;
        spawnPopup(casterRef.x, casterRef.y, '방향무시·군장+20', 'INFO');
        addLog(`[공손찬 명장 · 삭풍열진] 이번 턴 적 방향 전환 무시 및 근접전 군장 +20 획득!`, 'SYNERGY');
      }

      // 공손찬 명장 등급 8: 삭풍열진으로 적 격파 시 주변 적 최대 2회 추가 연쇄 발동 (최종 피해 30%까지 점감)
      if (
        skill.id === GONGSUNZAN_MASTER_SKILL_META.id &&
        casterGongsunRank >= 8 &&
        killedBySkill > 0
      ) {
        const waveFactors = [0.65, 0.3];
        for (let wIdx = 0; wIdx < waveFactors.length; wIdx++) {
          const waveTargets = nextUnits.filter(
            (u) => u.team !== casterRef.team && u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= effectiveSkillAoe
          );
          if (waveTargets.length === 0) break;
          const factor = waveFactors[wIdx];
          addLog(
            `[공손찬 적2성 · 삭풍열진 추가발동 ${wIdx + 1}/2] 적 격파에 호응하여 ${Math.round(factor * 100)}% 위력으로 연속 강타!`,
            'SYNERGY'
          );
          waveTargets.forEach((wt) => {
            const defForm: FormationId = wt.formationId ?? enemyFormationId;
            const wPrev = previewAttackDamage({
              attacker: casterRef,
              defender: wt,
              allUnits: nextUnits,
              bonds,
              weather: currentWeatherRef.current,
              targetTerrain: nextTiles[wt.y][wt.x],
              attackerTerrain: casterTerrain,
              skill,
              formationId: castFormation,
              attackerFormationId: castFormation,
              defenderFormationId: defForm,
              formationLevel: getDocLv(castFormation),
              formationLevels,
              formationGrades,
            });
            const wDmg = Math.max(8, Math.round(wPrev.estimatedDamage * factor));
            wt.hp = Math.max(0, wt.hp - wDmg);
            totalSkillDmg += wDmg;
            triggerCellVfx(wt.x, wt.y, 'GOLDEN_CROSS_SLASH', '#FF7A59');
            triggerHitFlash(wt.uid, true);
            spawnPopup(wt.x, wt.y, `추가 삭풍 ↓${wDmg}`, 'CRIT');
            if (wt.hp === 0) {
              killedBySkill += 1;
              nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
              triggerKillExplosion(wt.x, wt.y, wt.name, casterRef.team, Boolean(wt.isBoss));
              addLog(`${wt.name} 격파!`, 'VICTORY');
            }
          });
        }
      }

      // 장량 / 장량 태평 명장군: 명장 전법 & 태평 스킬 발동 시 부상 환원 + 등급별 회복/보호막
      if (
        casterRef.team === 'ALLY' &&
        casterRef.hp > 0 &&
        (skill.id === 'tac_hwanggeon_taepyeong' ||
          skill.id === 'sig_zhangliang_taiping_edict' ||
          skill.id === 'reg_changcheon_pokryeol')
      ) {
        const zhangRank = casterRef.heroId === 'zhangliang' ? getGongsunMasterRank(casterRef) : 0;
        if (skill.id === 'tac_hwanggeon_taepyeong' && zhangRank >= 3) {
          const selfHeal = Math.max(12, Math.round(casterRef.stats.maxHp * 0.12));
          casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + selfHeal);
          casterRef.statuses = [
            ...casterRef.statuses.filter((s) => s.type !== 'SHIELD'),
            { type: 'SHIELD', turns: 2 },
          ];
          spawnPopup(casterRef.x, casterRef.y, `태평 자생 ↑${selfHeal}`, 'HEAL');
        }
        triggerYellowTurbanPulse(casterRef, Math.round(casterRef.stats.maxHp * 0.22), nextUnits);
        if (skill.id === 'tac_hwanggeon_taepyeong' && zhangRank >= 8) {
          let alliesShielded = 0;
          nextUnits.forEach((ua) => {
            if (ua.team === 'ALLY' && ua.hp > 0) {
              const allHeal = Math.max(15, Math.round(ua.stats.maxHp * 0.14));
              ua.hp = Math.min(ua.stats.maxHp, ua.hp + allHeal);
              ua.statuses = [
                ...ua.statuses.filter((s) => s.type !== 'SHIELD'),
                { type: 'SHIELD', turns: 2 },
              ];
              triggerCellVfx(ua.x, ua.y, 'HEAL_AURA', '#FACC15');
              spawnPopup(ua.x, ua.y, `황천 대사면 ↑${allHeal}`, 'HEAL');
              alliesShielded++;
            }
          });
          if (alliesShielded > 0) {
            addLog(`[장량 적2성 · 황천 대사면] 전 아군 ${alliesShielded}부대 14% 회복 + 2턴 보호막 전개!`, 'SYNERGY');
          }
          triggerYellowTurbanPulse(casterRef, Math.round(casterRef.stats.maxHp * 0.28), nextUnits);
        }
      }

      // 곽가: 십승십패 · 천기예단 명장 등급 효과 (3등급 보호막/SP환류, 8등급 적2성 후속 정밀 책략)
      if (casterRef.team === 'ALLY' && casterRef.hp > 0 && skill.id === GUOJIA_MASTER_SKILL_META.id) {
        const gRank = casterRef.heroId === 'guojia' ? getGongsunMasterRank(casterRef) : 0;
        if (gRank >= 3) {
          applyStatusSafe(casterRef, 'SHIELD', 2, casterRef, nextUnits);
          casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 12);
          spawnPopup(casterRef.x, casterRef.y, '천기 방진 · SP+12', 'INFO');
          addLog(`[곽가 명장 · 선견 보호막] ${casterRef.name} 2턴 보호막 전개 및 기력 +12 회수!`, 'SYNERGY');
        }
        if (gRank >= 8) {
          const secondWaveTargets = nextUnits.filter(
            (u) =>
              u.team !== casterRef.team &&
              u.hp > 0 &&
              manhattanDist(u.x, u.y, tx, ty) <= 1 &&
              (u.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type)) || u.hp <= Math.round(u.stats.maxHp * 0.65))
          );
          if (secondWaveTargets.length > 0) {
            addLog(`[곽가 적2성 · 십승십패 예단] 취약 적 ${secondWaveTargets.length}부대에 2차 천기 책략(45%) 발동!`, 'SYNERGY');
            secondWaveTargets.forEach((sw) => {
              const swPrev = previewAttackDamage({
                attacker: casterRef,
                defender: sw,
                allUnits: nextUnits,
                bonds,
                weather: currentWeatherRef.current,
                targetTerrain: nextTiles[sw.y][sw.x],
                attackerTerrain: casterTerrain,
                skill,
                formationId: castFormation,
                attackerFormationId: castFormation,
                defenderFormationId: sw.formationId ?? enemyFormationId,
                formationLevel: getDocLv(castFormation),
                formationLevels,
                formationGrades,
              });
              const swDmg = Math.max(8, Math.round(swPrev.estimatedDamage * 0.45));
              sw.hp = Math.max(0, sw.hp - swDmg);
              totalSkillDmg += swDmg;
              triggerCellVfx(sw.x, sw.y, 'BAGUA_SEAL', '#38BDF8');
              triggerHitFlash(sw.uid, true);
              spawnPopup(sw.x, sw.y, `천기 2차 ↓${swDmg}`, 'CRIT');
              if (sw.hp === 0) {
                killedBySkill += 1;
                nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
                triggerKillExplosion(sw.x, sw.y, sw.name, casterRef.team, Boolean(sw.isBoss));
                addLog(`${sw.name} 격파!`, 'VICTORY');
              }
            });
          }
        }
      }

      // 소연화: 청련월화 · 만화파진 명장 등급 효과 (3등급 회복/공격상승/보호막, 8등급 적2성 연화 회선참 + 아군 사기 고취)
      if (casterRef.team === 'ALLY' && casterRef.hp > 0 && skill.id === SUYEONHWA_MASTER_SKILL_META.id) {
        const syRank = casterRef.heroId === 'suyeonhwa' ? getGongsunMasterRank(casterRef) : 0;
        if (syRank >= 3) {
          const lostHp = Math.max(0, casterRef.stats.maxHp - casterRef.hp);
          const healAmt = Math.max(12, Math.round(lostHp * 0.15));
          casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + healAmt);
          applyStatusSafe(casterRef, 'ATK_UP', 2, casterRef, nextUnits);
          applyStatusSafe(casterRef, 'SHIELD', 2, casterRef, nextUnits);
          spawnPopup(casterRef.x, casterRef.y, `홍련 창무 ↑${healAmt}`, 'HEAL');
          addLog(`[소연화 명장 · 홍련 호신 창무] ${casterRef.name} 병력 ${healAmt} 회복 및 2턴 공격 상승·보호막 획득!`, 'SYNERGY');
        }
        if (syRank >= 8) {
          const secondWaveTargets = nextUnits.filter(
            (u) => u.team !== casterRef.team && u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= 1
          );
          if (secondWaveTargets.length > 0) {
            addLog(`[소연화 적2성 · 백련연무 극의] 적진 반경 1칸 내 ${secondWaveTargets.length}부대에 2차 연화 회선참(45%) 발동!`, 'SYNERGY');
            secondWaveTargets.forEach((sw) => {
              const swPrev = previewAttackDamage({
                attacker: casterRef,
                defender: sw,
                allUnits: nextUnits,
                bonds,
                weather: currentWeatherRef.current,
                targetTerrain: nextTiles[sw.y][sw.x],
                attackerTerrain: casterTerrain,
                skill,
                formationId: castFormation,
                attackerFormationId: castFormation,
                defenderFormationId: sw.formationId ?? enemyFormationId,
                formationLevel: getDocLv(castFormation),
                formationLevels,
                formationGrades,
              });
              const swDmg = Math.max(8, Math.round(swPrev.estimatedDamage * 0.45));
              sw.hp = Math.max(0, sw.hp - swDmg);
              totalSkillDmg += swDmg;
              triggerCellVfx(sw.x, sw.y, 'GOLDEN_CROSS_SLASH', '#F43F5E');
              triggerHitFlash(sw.uid, true);
              spawnPopup(sw.x, sw.y, `연화 회선 ↓${swDmg}`, 'CRIT');
              if (sw.hp === 0) {
                killedBySkill += 1;
                nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
                triggerKillExplosion(sw.x, sw.y, sw.name, casterRef.team, Boolean(sw.isBoss));
                addLog(`${sw.name} 격파!`, 'VICTORY');
              }
            });
          }
          let bolsteredAllies = 0;
          nextUnits.forEach((ally) => {
            if (ally.team === casterRef.team && ally.hp > 0 && manhattanDist(ally.x, ally.y, casterRef.x, casterRef.y) <= 2) {
              applyStatusSafe(ally, 'ATK_UP', 2, casterRef, nextUnits);
              ally.sp = Math.min(ally.stats.maxSp, ally.sp + 10);
              spawnPopup(ally.x, ally.y, '연화 고무 SP+10', 'INFO');
              bolsteredAllies++;
            }
          });
          if (bolsteredAllies > 0) {
            addLog(`[소연화 적2성 · 연화 사기 전파] 반경 2칸 아군 ${bolsteredAllies}부대 2턴 공격 상승 및 SP+10 부여!`, 'SYNERGY');
          }
        }
      }

      // 백마의종 천착/돌격 연계 난사, 사거리 +1, 만렙 연쇄, 반사 사격 및 LDR 피해 감소
      if (
        casterRef.team === 'ALLY' &&
        casterRef.specialRegimentId === 'baekma' &&
        (skill.id === 'reg_cheonchak' || skill.id === 'tac_cavalry_charge')
      ) {
        if (casterRef.specialRegimentHeirloomActive) {
          casterRef.baekmaTempRangeBonus = true;
          spawnPopup(casterRef.x, casterRef.y, '백마 사거리+1', 'INFO');
          addLog(`[백마의종 · 공손찬 전승] ${skill.name} 시전으로 사거리가 1칸 증가했습니다!`, 'SYNERGY');
        }

        if (casterTerrain !== 'RIVER' && unitHasSkill(casterRef, 'reg_nansa')) {
          const nansaCount = casterRef.specialRegimentHeirloomActive ? 2 : 1;
          for (let pass = 0; pass < nansaCount; pass++) {
            fireNansaBarrage(false, 0.3, pass === 0 ? '연쇄 난사(30%)' : '공손찬 추가 난사(30%)');
          }
        }

        if (
          casterRef.specialRegimentHeirloomActive &&
          (casterRef.specialRegimentLevel ?? 1) >= 10 &&
          killedBySkill > 0 &&
          Math.random() < 0.65
        ) {
          const multiCount = 2 + Math.floor(Math.random() * 2);
          fireNansaBarrage(false, 0.55, '만렙 연쇄사격', true, multiCount);
        }

        // 천착/돌격에 대한 생존 타깃 반사 사격/반격 체크 (30% -> Lv.10 100% 실패 + 공손찬 LDR 비례 최대 70% 감소)
        const survivingPrimary = enemies.find(
          (e) =>
            e.hp > 0 &&
            !e.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
            manhattanDist(casterRef.x, casterRef.y, e.x, e.y) <=
              getEffectiveAttackRange(e, nextTiles[e.y][e.x])
        );
        if (survivingPrimary && !casterRef.traits.includes('phantom_step')) {
          const blockChance = getBaekmaCounterBlockChance(casterRef);
          if (blockChance > 0 && Math.random() < blockChance) {
            spawnPopup(casterRef.x, casterRef.y, '반사 사격 차단!', 'INFO');
            addLog(`[백마의종] ${survivingPrimary.name}의 반사 사격이 실패했습니다!`, 'SYNERGY');
          } else {
            const cPreview = previewAttackDamage({
              attacker: survivingPrimary,
              defender: casterRef,
              allUnits: nextUnits,
              bonds,
              weather: currentWeatherRef.current,
              targetTerrain: casterTerrain,
              attackerTerrain: nextTiles[survivingPrimary.y][survivingPrimary.x],
              formationId: survivingPrimary.formationId ?? enemyFormationId,
              attackerFormationId: survivingPrimary.formationId ?? enemyFormationId,
              defenderFormationId: castFormation,
              formationLevel: enemyFormationLv,
              formationLevels,
              formationGrades,
            });
            const reflectRed = getBaekmaReflectDmgReduction(casterRef);
            const rawReflect = Math.max(8, Math.round(cPreview.estimatedDamage * 0.48));
            const finalReflect = Math.max(4, Math.round(rawReflect * (1 - reflectRed)));
            casterRef.hp = Math.max(0, casterRef.hp - finalReflect);
            triggerHitFlash(casterRef.uid);
            spawnPopup(casterRef.x, casterRef.y, `반사 ↓${finalReflect}`, 'DAMAGE');
            addLog(
              `${survivingPrimary.name}의 반사 사격! ${casterRef.name}에게 ${finalReflect} 피해${
                reflectRed > 0 ? ` (통솔 감소 -${Math.round(reflectRed * 100)}%)` : ''
              }.`,
              'WARN'
            );
            if (casterRef.hp === 0) {
              triggerKillExplosion(casterRef.x, casterRef.y, casterRef.name, 'ENEMY', false);
            }
          }
        }
      }
    }

    if (hadSkillCrit || effectiveSkillAoe > 0) {
      const skillImpactColor = (ELEMENT_INFO[skill.element] ?? ELEMENT_INFO.FIRE).color;
      triggerCellVfx(tx, ty, hadSkillCrit ? 'CRIT_SLASH' : 'SHOCKWAVE', skillImpactColor);
      if (effectiveSkillAoe > 0) {
        playSfx('explosion');
      }
    }

    // 여포 병주랑기 완전 각성 시 [화극 횡소] 2칸 2차 파열(45%) & [패왕 무쌍참] 만렙 2타 파동(60%)
    const isCasterLubuFullBingzhou =
      casterRef.team === 'ALLY' && isLubuBingzhouFullConditionActive(casterRef, castFormation);
    if (isCasterLubuFullBingzhou && maxPrimaryDmg > 0) {
      if (skill.id === 'reg_hwageuk_hoengso') {
        const waveTargets = nextUnits.filter(
          (u) =>
            u.team !== casterRef.team &&
            u.hp > 0 &&
            manhattanDist(u.x, u.y, tx, ty) <= 2
        );
        waveTargets.forEach((targetEnemy) => {
          const waveDmg = Math.max(18, Math.round(maxPrimaryDmg * 0.35));
          targetEnemy.hp = Math.max(0, targetEnemy.hp - waveDmg);
          triggerBoardTrajectory(tx, ty, targetEnemy.x, targetEnemy.y, 'BLADE_WAVE', '#FB7185', true);
          triggerCellVfx(targetEnemy.x, targetEnemy.y, 'HALBERD_CLEAVE', '#FB7185');
          triggerHitFlash(targetEnemy.uid, true);
          spawnPopup(targetEnemy.x, targetEnemy.y, `방천 파열 ↓${waveDmg}`, 'CRIT');
          addLog(`[병주랑기 각성 · 방천 화극 2차 파열] ${targetEnemy.name}에게 ${waveDmg} 광역 파열 피해!`, 'CRIT');
          if (targetEnemy.hp === 0) {
            killedBySkill += 1;
            nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
            triggerKillExplosion(targetEnemy.x, targetEnemy.y, targetEnemy.name, casterRef.team, Boolean(targetEnemy.isBoss));
            addLog(`${targetEnemy.name} 격파!`, 'VICTORY');
          }
        });
      }
      if (skill.id === 'reg_musang_pokryeol' && (casterRef.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL) {
        const secondWaveTargets = nextUnits.filter(
          (u) =>
            u.team !== casterRef.team &&
            u.hp > 0 &&
            manhattanDist(u.x, u.y, tx, ty) <= 1
        );
        secondWaveTargets.forEach((targetEnemy) => {
          const wave2Dmg = Math.max(22, Math.round(maxPrimaryDmg * 0.45));
          targetEnemy.hp = Math.max(0, targetEnemy.hp - wave2Dmg);
          triggerCellVfx(targetEnemy.x, targetEnemy.y, 'GOLDEN_CROSS_SLASH', '#F59E0B');
          triggerHitFlash(targetEnemy.uid, true);
          spawnPopup(targetEnemy.x, targetEnemy.y, `무쌍 2타 ↓${wave2Dmg}`, 'CRIT');
          addLog(`[병주랑기 만렙 · 무쌍 연쇄 2타] ${targetEnemy.name}에게 ${wave2Dmg} 추가 섬멸 피해!`, 'CRIT');
          if (targetEnemy.hp === 0) {
            killedBySkill += 1;
            nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
            triggerKillExplosion(targetEnemy.x, targetEnemy.y, targetEnemy.name, casterRef.team, Boolean(targetEnemy.isBoss));
            addLog(`${targetEnemy.name} 격파!`, 'VICTORY');
          }
        });
      }
    }

    // Lu Bu Master Collection AoE on skills
    if (casterRef.hasLubuCollectionAoe && maxPrimaryDmg > 0) {
      const splashTargets = nextUnits.filter(
        (u) =>
          u.team !== casterRef.team &&
          u.hp > 0 &&
          manhattanDist(u.x, u.y, tx, ty) <= 1 &&
          (effectiveSkillAoe > 0 || !hitUids.has(u.uid))
      );
      splashTargets.forEach((adjEnemy) => {
        const aoeDmg = Math.max(15, Math.round(maxPrimaryDmg * 0.3));
        adjEnemy.hp = Math.max(0, adjEnemy.hp - aoeDmg);
        triggerHitFlash(adjEnemy.uid);
        spawnPopup(adjEnemy.x, adjEnemy.y, `무쌍 -${aoeDmg}`, 'CRIT');
        addLog(`[여포 무쌍 광역딜] ${adjEnemy.name}에게 ${aoeDmg} 추가 여파!`, 'CRIT');
        if (adjEnemy.hp === 0) {
          killedBySkill += 1;
          if (casterRef.team === 'ALLY') {
            nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
          }
          triggerKillExplosion(adjEnemy.x, adjEnemy.y, adjEnemy.name, casterRef.team, Boolean(adjEnemy.isBoss));
          addLog(`${adjEnemy.name} 격파!`, casterRef.team === 'ALLY' ? 'VICTORY' : 'WARN');
        }
      });
    }

    // 낭기 파쇄치 (병주랑기 Lv.1+ 치명타 시 주위 1칸 35~45% / 여포 완전 각성 시 2칸 55~75% 광역 파열 + SP+10) & 비치명 전승 충격파
    let skillLubuBingzhouExtra = false;
    const bzSkillSplash = getBingzhouCritSplashProfile(casterRef, castFormation);
    if (hadSkillCrit && casterRef.team === 'ALLY' && maxPrimaryDmg > 0 && bzSkillSplash.enabled) {
      casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 10);
      const splashTargets = nextUnits.filter(
        (u) =>
          u.team !== casterRef.team &&
          u.hp > 0 &&
          manhattanDist(u.x, u.y, tx, ty) <= bzSkillSplash.radius &&
          (manhattanDist(u.x, u.y, tx, ty) > effectiveSkillAoe || !hitUids.has(u.uid))
      );
      splashTargets.forEach((adjEnemy) => {
        const sDmg = Math.max(14, Math.round(maxPrimaryDmg * bzSkillSplash.ratio));
        adjEnemy.hp = Math.max(0, adjEnemy.hp - sDmg);
        triggerBoardTrajectory(tx, ty, adjEnemy.x, adjEnemy.y, 'BLADE_WAVE', '#EF4444', true);
        triggerCellVfx(adjEnemy.x, adjEnemy.y, 'HALBERD_CLEAVE', '#F97316');
        triggerHitFlash(adjEnemy.uid, true);
        spawnPopup(
          adjEnemy.x,
          adjEnemy.y,
          isCasterLubuFullBingzhou ? `패왕 파쇄 ↓${sDmg}` : `파쇄치 ↓${sDmg}`,
          'CRIT'
        );
        addLog(
          `[${isCasterLubuFullBingzhou ? '여포 병주랑기 · 패왕 파쇄치' : '낭기 파쇄치'}] ${adjEnemy.name}에게 ${sDmg} 광역 파열 피해!`,
          'CRIT'
        );
        if (adjEnemy.hp === 0) {
          killedBySkill += 1;
          nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
          triggerKillExplosion(adjEnemy.x, adjEnemy.y, adjEnemy.name, casterRef.team, Boolean(adjEnemy.isBoss));
          addLog(`${adjEnemy.name} 격파!`, 'VICTORY');
        }
      });
      if (
        bzSkillSplash.triggersExtraActionOnKill &&
        !casterRef.lubuBingzhouExtraActionUsed &&
        casterRef.hp > 0 &&
        killedBySkill > 0
      ) {
        casterRef.lubuBingzhouExtraActionUsed = true;
        casterRef.hasActed = false;
        casterRef.hasMoved = false;
        skillLubuBingzhouExtra = true;
        spawnPopup(casterRef.x, casterRef.y, '패왕 재행동!', 'CRIT');
        addLog(
          `[여포 · 병주랑기 각성] 스킬 치명 격파로 ${casterRef.name} 즉시 재이동·재행동 가능!`,
          'SYNERGY'
        );
      }
    } else if (
      casterRef.team === 'ALLY' &&
      casterRef.specialRegimentId === 'bingzhou_wolf' &&
      casterRef.specialRegimentHeirloomActive &&
      maxPrimaryDmg > 0
    ) {
      casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 10);
      const wolfSplash = nextUnits.filter(
        (u) =>
          u.team !== casterRef.team &&
          u.hp > 0 &&
          manhattanDist(u.x, u.y, tx, ty) <= 1 &&
          (effectiveSkillAoe > 0 || !hitUids.has(u.uid))
      );
      wolfSplash.forEach((adjEnemy) => {
        const sDmg = Math.max(12, Math.round(maxPrimaryDmg * 0.25));
        adjEnemy.hp = Math.max(0, adjEnemy.hp - sDmg);
        triggerCellVfx(adjEnemy.x, adjEnemy.y, 'HALBERD_CLEAVE', '#EF4444');
        triggerHitFlash(adjEnemy.uid, true);
        spawnPopup(adjEnemy.x, adjEnemy.y, `랑기 충격 ↓${sDmg}`, 'CRIT');
        addLog(`[병주랑기 · 화극 충격파] ${adjEnemy.name}에게 ${sDmg} 추가 충격!`, 'CRIT');
        if (adjEnemy.hp === 0) {
          killedBySkill += 1;
          nextKills[casterRef.heroId] = (nextKills[casterRef.heroId] ?? 0) + 1;
          triggerKillExplosion(adjEnemy.x, adjEnemy.y, adjEnemy.name, casterRef.team, Boolean(adjEnemy.isBoss));
          addLog(`${adjEnemy.name} 격파!`, 'VICTORY');
        }
      });
    }

    // 합동기·연계 공격·지원 사격·원사 반응 사격 시스템 전면 제거됨

    let skillHopyogiExtra = false;
    if (killedBySkill > 0 && casterRef.team === 'ALLY' && casterRef.specialRegimentHeirloomActive) {
      if (casterRef.specialRegimentId === 'hamjin') {
        casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 30);
        if ((casterRef.specialRegimentLevel ?? 1) >= 10 && casterRef.hp > 0) {
          const killHeal = Math.max(10, Math.round(casterRef.stats.maxHp * 0.08));
          casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + killHeal);
        }
        addLog(`[함진영 격파] ${casterRef.name} 기력 +30 회복!`, 'SYNERGY');
      }
      if (casterRef.specialRegimentId === 'baekma') {
        nextUnits.forEach((ally) => {
          if (ally.team === 'ALLY' && ally.hp > 0) {
            ally.sp = Math.min(ally.stats.maxSp, ally.sp + 10);
          }
        });
        addLog(`[백마의종] 적 격파로 생존 전 아군 기력 +10 공급!`, 'SYNERGY');
      }
      if (
        casterRef.specialRegimentId === 'hopyogi' &&
        !casterRef.specialRegimentExtraActionUsed &&
        casterRef.hp > 0
      ) {
        casterRef.specialRegimentExtraActionUsed = true;
        casterRef.hasActed = false;
        casterRef.hasMoved = false;
        if ((casterRef.specialRegimentLevel ?? 1) >= 10) {
          casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 15);
        }
        applyStatusSafe(casterRef, 'ATK_UP', 2);
        skillHopyogiExtra = true;
        spawnPopup(casterRef.x, casterRef.y, '호표 연쇄 재행동!', 'CRIT');
        addLog(`[호표기 · 섬멸 재기동] ${casterRef.name} 즉시 재이동·재행동 가능!`, 'SYNERGY');
      }
    }

    if (killedBySkill > 0 && casterRef.team === 'ALLY' && casterRef.hp > 0) {
      if (unitHasWeapon(casterRef, 'wpn_mythic_xuanyuan')) {
        const xuanyuanHeal = Math.max(15, Math.round(casterRef.stats.maxHp * 0.12));
        casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + xuanyuanHeal);
        casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 15);
        spawnPopup(casterRef.x, casterRef.y, `헌원 ↑${xuanyuanHeal} SP+15`, 'HEAL');
        addLog(`[헌원파천극] ${casterRef.name} 적 격파로 병력 ${xuanyuanHeal} · SP+15 회복!`, 'SYNERGY');
      } else if (unitHasWeapon(casterRef, 'wpn_mythic_pancheon_blade')) {
        casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 15);
        spawnPopup(casterRef.x, casterRef.y, '반천도 SP+15', 'HEAL');
        addLog(`[반천도] ${casterRef.name} 적 격파로 SP+15 회복!`, 'SYNERGY');
      } else if (unitHasWeapon(casterRef, 'wpn_gongsun_baekma_spear')) {
        const baekmaHeal = Math.max(12, Math.round(casterRef.stats.maxHp * 0.1));
        casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + baekmaHeal);
        casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 12);
        spawnPopup(casterRef.x, casterRef.y, `백마창 ↑${baekmaHeal} SP+12`, 'HEAL');
        addLog(`[백마은룡창] ${casterRef.name} 적 격파로 병력 ${baekmaHeal} · SP+12 회복!`, 'SYNERGY');
      } else if (unitHasWeapon(casterRef, 'wpn_suyeonhwa_biryeon_spear')) {
        const biryeonHeal = Math.max(12, Math.round(casterRef.stats.maxHp * 0.1));
        casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + biryeonHeal);
        casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 12);
        spawnPopup(casterRef.x, casterRef.y, `청련창 ↑${biryeonHeal} SP+12`, 'HEAL');
        addLog(`[청련비화창] ${casterRef.name} 적 격파로 병력 ${biryeonHeal} · SP+12 회복!`, 'SYNERGY');
      } else if (unitHasWeapon(casterRef, 'wpn_qinglong_guandao')) {
        const danwolHeal = Math.max(12, Math.round(casterRef.stats.maxHp * 0.1));
        casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + danwolHeal);
        casterRef.sp = Math.min(casterRef.stats.maxSp, casterRef.sp + 10);
        spawnPopup(casterRef.x, casterRef.y, `단월 ↑${danwolHeal} SP+10`, 'HEAL');
        addLog(`[청룡언월도 · 단월] ${casterRef.name} 적 격파로 병력 ${danwolHeal} · SP+10 회복!`, 'SYNERGY');
      }
    }

    if (casterRef.team === 'ALLY' && casterRef.hp > 0 && totalSkillDmg > 0) {
      if (unitHasTreasure(casterRef, 'gnt_mythic_qilin_gauntlet')) {
        const bracerHeal = Math.max(8, Math.round(totalSkillDmg * 0.06));
        casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + bracerHeal);
        spawnPopup(casterRef.x, casterRef.y, `기린 흡혈 ↑${bracerHeal}`, 'HEAL');
        addLog(`[기린파쇄천갑] ${casterRef.name} 병력 ${bracerHeal} 흡혈!`, 'HEAL');
      } else if (unitHasTreasure(casterRef, 'gnt_qinglong_bracer')) {
        const bracerHeal = Math.max(5, Math.round(totalSkillDmg * 0.05));
        casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + bracerHeal);
        spawnPopup(casterRef.x, casterRef.y, `흡혼 ↑${bracerHeal}`, 'HEAL');
        addLog(`[청룡비수완갑 · 반격흡혼] ${casterRef.name} 병력 ${bracerHeal} 흡혈!`, 'HEAL');
      }
      if (rpgTraitTotals.lifeStealPct > 0) {
        const traitSkillHeal = Math.max(5, Math.round(totalSkillDmg * (rpgTraitTotals.lifeStealPct / 100)));
        casterRef.hp = Math.min(casterRef.stats.maxHp, casterRef.hp + traitSkillHeal);
        spawnPopup(casterRef.x, casterRef.y, `연무 흡혈 ↑${traitSkillHeal}`, 'HEAL');
      }
    }

    // 선언형 후처리 (시전자/주변 아군 버프·SP·회복 통합 처리)
    applySkillOffensePostCastExtraEffects({
      caster: casterRef,
      skill,
      tx,
      ty,
      affectedAllies: affected.filter((u) => u.team === casterRef.team),
      allUnits: nextUnits,
      hadCrit: hadSkillCrit,
      kills: killedBySkill,
      callbacks: {
        applyStatus: (target, st, turns, src) => applyStatusSafe(target, st, turns, src, nextUnits),
        onPopup: (x, y, text, kind) => spawnPopup(x, y, text, kind),
        onLog: (msg, kind) => addLog(msg, kind ?? 'INFO'),
      },
    });

    if (skill.type === 'PHYSICAL' && casterRef.team === 'ALLY') {
      triggerDragonSpearNancham(casterRef, nextUnits, nextKills);
    }

    if (
      !cutInFired &&
      isDecisiveSkillCast(casterRef, skill, skillLv, {
        hadCrit: hadSkillCrit,
        killCount: killedBySkill,
        hitCount: hitUids.size,
      })
    ) {
      cutInFired = true;
      setTroopBannerCutIn(null);
      setHorseChargeCutIn(null);
      triggerSkillDialogueCutIn(casterRef, skillDisplayName, {
        skillId: skill.id,
        skillGradeLabel: skillGrade,
        skillType: skill.type,
        element: skill.element,
        troopFamily: TROOP_CLASSES[casterRef.troopClass]?.family,
      });
    }

    if (skill.element === 'FIRE' && skill.type === 'STRATAGEM') {
      igniteSingleTile(nextTiles, tx, ty, currentWeatherRef.current);
    }

    if (skill.type === 'PHYSICAL' || skill.type === 'STRATAGEM') {
      const skillImpactColor = (ELEMENT_INFO[skill.element] ?? ELEMENT_INFO.FIRE).color;
      if (killedBySkill > 0) {
        triggerBoardShake(hadSkillCrit ? 'CRIT_CATACLYSM' : 'SUPER_QUAKE');
        triggerScreenFlash('KILL');
        triggerCritSkillBurst(tx, ty, skillImpactColor, true);
        playSfx('explosion');
        triggerComboToast(
          killedBySkill >= 2 ? `${killedBySkill}연속 격파!` : '격파 일격!',
          `${casterRef.name} · ${skillDisplayName}`,
          '#FDE047'
        );
      } else if (hadSkillCrit || hitUids.size >= 2) {
        triggerBoardShake(hadSkillCrit ? 'CRIT_CATACLYSM' : 'ULTIMATE');
        triggerScreenFlash(hadSkillCrit ? 'ULT' : skill.element ?? 'CRIT');
        if (hadSkillCrit) {
          triggerCritSkillBurst(tx, ty, skillImpactColor, false);
        }
        triggerComboToast(
          hitUids.size >= 2 ? `연쇄 타격 ×${hitUids.size}` : '치명타 작렬!',
          `${casterRef.name} · ${skillDisplayName}`,
          hadSkillCrit ? '#FB923C' : '#38BDF8'
        );
      }
    }

    recordContributionDiff(snapshotUnits, nextUnits, casterRef);
    setTiles(nextTiles);
    setKillTracker(nextKills);
    setUnits(nextUnits);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    const ended = endedRef.current || checkBattleEnd(nextUnits, nextKills, turn);
    if (!ended && casterRef.team === 'ALLY') {
      const cpGain = 4 + (killedBySkill > 0 ? 6 : 0);
      setCommanderPoints((cp) => Math.min(100, cp + cpGain));
      if (skillHopyogiExtra || skillLubuBingzhouExtra) {
        setSelectedUid(casterRef.uid);
      } else {
        advanceFocusToNextReadyAlly(nextUnits, casterRef.uid);
      }
    }
    return { nextUnits, nextKills, nextTiles };
  };

  // Guard / Wait
  const executeGuard = (unit: BattleUnit) => {
    setUndoMove(null);
    playSfx('select');
    setCantoUnitUid(null);
    const nextUnits = units.map((u) =>
      u.uid === unit.uid
        ? {
            ...u,
            hasActed: true,
            hasMoved: true,
            isGuarding: true,
            sp: Math.min(u.stats.maxSp, u.sp + 20),
          }
        : u
    );
    setUnits(nextUnits);
    spawnPopup(unit.x, unit.y, '방어 +20SP', 'INFO');
    addLog(`${unit.name} 방어 태세 정비 (기력 +20).`, 'INFO');
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    advanceFocusToNextReadyAlly(nextUnits, unit.uid);
  };

  // Commander Tactic (군주 책략)
  const executeCommanderTactic = (tacticId: CommanderTacticId, targetX?: number, targetY?: number) => {
    if (endedRef.current || phase !== 'ALLY' || autoRunning) return;
    const def = COMMANDER_TACTICS.find((t) => t.id === tacticId);
    if (!def || commanderPoints < def.cpCost) return;

    setUndoMove(null);
    setRingUnitUid(null);
    setShowRingSkills(false);
    setCommanderPoints((cp) => Math.max(0, cp - def.cpCost));
    commanderTacticsUsedRef.current += 1;
    triggerSkillActiveBanner('스킬 발동중...');
    playSfx('war_drum');

    const nextUnits = units.map((u) => ({ ...u, statuses: [...u.statuses] }));
    const nextTiles = tiles.map((r) => [...r]);
    const nextKills = { ...killTracker };

    if (tacticId === 'CMD_WAR_DRUM') {
      nextUnits.forEach((u) => {
        if (u.team === 'ALLY' && u.hp > 0) {
          u.sp = Math.min(u.stats.maxSp, u.sp + 20);
          applyStatusSafe(u, 'ATK_UP', 2);
          triggerCellVfx(u.x, u.y, 'CAST_HALO', '#E5BC66');
          spawnPopup(u.x, u.y, '고취 SP+20', 'INFO');
        }
      });
      triggerBoardShake('SKILL_BURST');
      triggerSkillSpectacle({ element: 'FIRE', skillType: 'SUPPORT', color: '#E5BC66', isBig: true });
      playSfx('ultimate');
      triggerImpactBanner('군주 책략 · 고취 북소리', '생존 전 아군 기력 +20 · 공격력 증가(2턴)', '#E5BC66');
      addLog('[군주 책략] 고취 북소리 발동 — 전 아군 기력 +20 · 공격력 증가(2턴)!', 'SYNERGY');
    } else if (tacticId === 'CMD_IRON_WALL') {
      nextUnits.forEach((u) => {
        if (u.team === 'ALLY' && u.hp > 0) {
          const heal = Math.max(12, Math.round(u.stats.maxHp * 0.14));
          u.hp = Math.min(u.stats.maxHp, u.hp + heal);
          applyStatusSafe(u, 'SHIELD', 2);
          applyStatusSafe(u, 'DEF_UP', 2);
          triggerCellVfx(u.x, u.y, 'SHIELD_CLASH', '#6BB5F5');
          spawnPopup(u.x, u.y, `철벽 ↑${heal}`, 'HEAL');
        }
      });
      triggerBoardShake('HEAVY');
      triggerSkillSpectacle({ element: 'WATER', skillType: 'SUPPORT', color: '#6BB5F5' });
      triggerImpactBanner('군주 책략 · 철벽 방진령', '전 아군 보호막·방어 강화(2턴) + 병력 14% 회복', '#6BB5F5');
      addLog('[군주 책략] 철벽 방진령 발동 — 전 아군 보호막·방어 강화(2턴) 및 병력 14% 회복!', 'HEAL');
    } else if (tacticId === 'CMD_SWIFT_MARCH') {
      let refreshedCount = 0;
      nextUnits.forEach((u) => {
        if (u.team === 'ALLY' && u.hp > 0) {
          u.sp = Math.min(u.stats.maxSp, u.sp + 15);
          applyStatusSafe(u, 'ATK_UP', 1);
          if (!u.hasActed && u.hasMoved) {
            u.hasMoved = false;
            u.movedDistThisTurn = 0;
            refreshedCount += 1;
          }
          triggerCellVfx(u.x, u.y, 'JADE_BLOOM', '#5ED39B');
          spawnPopup(u.x, u.y, '질행 SP+15', 'INFO');
        }
      });
      triggerBoardShake('LIGHT');
      triggerSkillSpectacle({ element: 'WOOD', skillType: 'SUPPORT', color: '#5ED39B' });
      triggerImpactBanner(
        '군주 책략 · 신속 행군령',
        `전 아군 기력 +15 · 공격(1턴)${refreshedCount > 0 ? ` · ${refreshedCount}부대 이동 재정비` : ''}`,
        '#5ED39B'
      );
      addLog('[군주 책략] 신속 행군령 발동 — 전 아군 기력 +15 · 기동 태세 재정비!', 'SYNERGY');
    } else if (tacticId === 'CMD_TACTICAL_RAIN' && targetX !== undefined && targetY !== undefined) {
      let healedAllies = 0;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const cx = targetX + dx;
          const cy = targetY + dy;
          if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) continue;
          if (nextTiles[cy][cx] === 'SCORCHED') {
            const k = `${cx},${cy}`;
            nextTiles[cy][cx] = originalTilesRef.current[k] ?? 'PLAIN';
            delete originalTilesRef.current[k];
            const nextTimers = { ...fireTileTimersRef.current };
            delete nextTimers[k];
            fireTileTimersRef.current = nextTimers;
            setFireTileTimers(nextTimers);
          }
          triggerCellVfx(cx, cy, 'HEAL_AURA', '#48C4E8');
        }
      }
      nextUnits.forEach((u) => {
        if (
          u.team === 'ALLY' &&
          u.hp > 0 &&
          Math.abs(u.x - targetX) <= 1 &&
          Math.abs(u.y - targetY) <= 1
        ) {
          healedAllies += 1;
          const heal = Math.max(20, Math.round(u.stats.maxHp * 0.2));
          u.hp = Math.min(u.stats.maxHp, u.hp + heal);
          u.sp = Math.min(u.stats.maxSp, u.sp + 12);
          u.statuses = u.statuses.filter((s) => !NEGATIVE_STATUS_TYPES.includes(s.type));
          spawnPopup(u.x, u.y, `감우 ↑${heal}`, 'HEAL');
        }
      });
      triggerCellVfx(targetX, targetY, 'AZURE_TEMPEST', '#48C4E8');
      triggerBoardShake('HEAVY');
      triggerSkillSpectacle({ element: 'WATER', skillType: 'HEAL', color: '#48C4E8', isBig: true });
      triggerImpactBanner(
        '군주 책략 · 감우 기우령',
        `지정 3×3 아군 ${healedAllies}부대 상태이상 정화 · 병력 20% 회복`,
        '#48C4E8'
      );
      addLog(`[군주 책략] 감우 기우령 — 3×3 내 아군 ${healedAllies}부대 해독 및 병력 20% 회복!`, 'HEAL');
    } else if (tacticId === 'CMD_CHAIN_FIRE' && targetX !== undefined && targetY !== undefined) {
      const livingAllies = nextUnits.filter((u) => u.team === 'ALLY' && u.hp > 0);
      const avgInt =
        livingAllies.length > 0
          ? livingAllies.reduce((acc, u) => acc + (u.int ?? 70), 0) / livingAllies.length
          : 70;
      const curTile = nextTiles[targetY]?.[targetX];
      const ignited = igniteSingleTile(nextTiles, targetX, targetY, currentWeatherRef.current);
      if (ignited) {
        triggerCellVfx(targetX, targetY, 'CELESTIAL_FLAME', '#F97316');
      }
      let hitCount = 0;
      let killCount = 0;
      const targetEnemy = nextUnits.find(
        (u) => u.team === 'ENEMY' && u.hp > 0 && u.x === targetX && u.y === targetY
      );
      if (targetEnemy) {
        hitCount = 1;
        const wMult =
          currentWeatherRef.current === 'WIND'
            ? 1.2
            : currentWeatherRef.current === 'RAIN' || currentWeatherRef.current === 'SNOW'
            ? 0.7
            : 1.0;
        const rawDmg = Math.round((85 + avgInt * 1.15) * wMult);
        const dmg = Math.max(30, rawDmg - Math.round(targetEnemy.stats.def * 0.25));
        targetEnemy.hp = Math.max(0, targetEnemy.hp - dmg);
        triggerHitFlash(targetEnemy.uid, true);
        spawnPopup(targetEnemy.x, targetEnemy.y, `화계 ↓${dmg}`, 'CRIT');
        if (targetEnemy.hp > 0) {
          applyStatusSafe(targetEnemy, 'BURN', 2);
        } else {
          killCount = 1;
          const leadAlly = livingAllies[0];
          if (leadAlly) nextKills[leadAlly.heroId] = (nextKills[leadAlly.heroId] ?? 0) + 1;
          triggerKillExplosion(targetEnemy.x, targetEnemy.y, targetEnemy.name, 'ALLY', Boolean(targetEnemy.isBoss));
        }
      }
      triggerBoardShake('SKILL_BURST');
      triggerSkillSpectacle({ element: 'FIRE', skillType: 'STRATAGEM', color: '#F97316', isBig: true });
      triggerScreenFlash('FIRE');
      playSfx('explosion');
      if (killCount > 0) triggerComboToast('화계 격파!', '화염 기습으로 적 부대 분쇄', '#F97316');
      triggerImpactBanner(
        '군주 책략 · 단일 화계 진지',
        ignited
          ? `지정 1칸 화계 설치${hitCount > 0 ? ` · 적 1부대 화상${killCount > 0 ? ' (격파)' : ''}` : ''}`
          : `강·성채 지형(${curTile})은 점화할 수 없습니다`,
        '#E05A47'
      );
      addLog(
        ignited
          ? `[군주 책략] 단일 화계 진지 — (${targetX + 1},${targetY + 1}) 1칸 점화 및 통제 설치!`
          : `[군주 책략] (${targetX + 1},${targetY + 1}) 지형은 점화 불가.`,
        'CRIT'
      );
    } else if (tacticId === 'CMD_AMBUSH_CHAOS' && targetX !== undefined && targetY !== undefined) {
      let affected = 0;
      nextUnits.forEach((u) => {
        if (
          u.team === 'ENEMY' &&
          u.hp > 0 &&
          Math.abs(u.x - targetX) <= 1 &&
          Math.abs(u.y - targetY) <= 1
        ) {
          affected += 1;
          applyStatusSafe(u, 'MORALE_DOWN', 2);
          applyStatusSafe(u, 'SLOW', 2);
          if (u.x === targetX && u.y === targetY) {
            applyStatusSafe(u, 'CONFUSION', 1);
          }
          triggerCellVfx(u.x, u.y, 'BAGUA_SEAL', '#B277E0');
        }
      });
      triggerCellVfx(targetX, targetY, 'AZURE_TEMPEST', '#B277E0');
      triggerBoardShake('HEAVY');
      triggerSkillSpectacle({ element: 'EARTH', skillType: 'STRATAGEM', color: '#B277E0' });
      triggerImpactBanner('군주 책략 · 기습 혼란령', `적 ${affected}부대 사기저하·둔화(2턴)`, '#B277E0');
      addLog(`[군주 책략] 기습 혼란령 — 3×3 지대 적 ${affected}부대 사기저하·둔화${affected > 0 ? ' · 중심 적 혼란!' : ''}`, 'SYNERGY');
    } else if (tacticId === 'CMD_THUNDER_STRIKE' && targetX !== undefined && targetY !== undefined) {
      const livingAllies = nextUnits.filter((u) => u.team === 'ALLY' && u.hp > 0);
      const avgInt =
        livingAllies.length > 0
          ? livingAllies.reduce((acc, u) => acc + (u.int ?? 70), 0) / livingAllies.length
          : 70;
      let hitCount = 0;
      let killCount = 0;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const cx = targetX + dx;
          const cy = targetY + dy;
          if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) continue;
          triggerCellVfx(cx, cy, 'SPARK_SHATTER', '#F3D25B');
        }
      }
      nextUnits.forEach((u) => {
        if (
          u.team === 'ENEMY' &&
          u.hp > 0 &&
          Math.abs(u.x - targetX) <= 1 &&
          Math.abs(u.y - targetY) <= 1
        ) {
          hitCount += 1;
          const rawDmg = Math.round((135 + avgInt * 1.65) * (currentWeatherRef.current === 'RAIN' ? 1.2 : 1));
          const dmg = Math.max(60, rawDmg - Math.round((u.stats.magDef ?? 20) * 0.15));
          u.hp = Math.max(0, u.hp - dmg);
          triggerHitFlash(u.uid, true);
          spawnPopup(u.x, u.y, `낙뢰 ↓${dmg}`, 'CRIT');
          if (u.hp > 0) {
            if (u.x === targetX && u.y === targetY) {
              applyStatusSafe(u, 'STUN', 1);
            }
          } else {
            killCount += 1;
            const leadAlly = livingAllies[0];
            if (leadAlly) nextKills[leadAlly.heroId] = (nextKills[leadAlly.heroId] ?? 0) + 1;
            triggerKillExplosion(u.x, u.y, u.name, 'ALLY', Boolean(u.isBoss));
          }
        }
      });
      triggerCellVfx(targetX, targetY, 'AZURE_TEMPEST', '#F3D25B');
      triggerBoardShake('SUPER_QUAKE');
      triggerSkillSpectacle({ element: 'METAL', skillType: 'STRATAGEM', color: '#F3D25B', isBig: true });
      triggerScreenFlash('ULT');
      playSfx('ultimate');
      if (killCount > 0 || hitCount >= 2) {
        triggerComboToast(
          killCount > 0 ? `낙뢰 ${killCount}격파!` : `뇌전 ×${hitCount} 연쇄!`,
          `적 ${hitCount}부대 방무 강타`,
          '#F3D25B'
        );
      }
      triggerImpactBanner('군주 책략 · 구천 낙뢰진', `적 ${hitCount}부대 방무 뇌전 타격${killCount > 0 ? ` · ${killCount}격파` : ''}`, '#F3D25B');
      addLog(`[군주 책략] 구천 낙뢰진 — 적 ${hitCount}부대 뇌전 강타 및 중심부 기절!`, 'CRIT');
    } else if (tacticId === 'CMD_MORALE_SHATTER' && targetX !== undefined && targetY !== undefined) {
      let affected = 0;
      nextUnits.forEach((u) => {
        if (
          u.team === 'ENEMY' &&
          u.hp > 0 &&
          Math.abs(u.x - targetX) <= 1 &&
          Math.abs(u.y - targetY) <= 1
        ) {
          affected += 1;
          u.sp = Math.max(0, u.sp - 25);
          applyStatusSafe(u, 'MORALE_DOWN', 2);
          applyStatusSafe(u, 'ROUT', 2);
          triggerCellVfx(u.x, u.y, 'BAGUA_SEAL', '#E48264');
          spawnPopup(u.x, u.y, '사면초가 SP-25', 'INFO');
        }
      });
      triggerCellVfx(targetX, targetY, 'CELESTIAL_FLAME', '#E48264');
      triggerBoardShake('SKILL_BURST');
      triggerSkillSpectacle({ element: 'FIRE', skillType: 'STRATAGEM', color: '#E48264', isBig: true });
      playSfx('explosion');
      triggerImpactBanner('군주 책략 · 사면초가 공성계', `적 ${affected}부대 사기붕괴·와해(2턴) · 기력 -25`, '#E48264');
      addLog(`[군주 책략] 사면초가 공성계 — 적 ${affected}부대 와해 및 기력 -25!`, 'SYNERGY');
    }

    recordContributionDiff(
      units,
      nextUnits,
      nextUnits.find((u) => u.team === 'ALLY' && u.hp > 0) ?? units[0]
    );
    setTiles(nextTiles);
    setKillTracker(nextKills);
    setUnits(nextUnits);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    checkBattleEnd(nextUnits, nextKills, turn);
  };

  // Interactive 3-Round Hero Duel (장수 일기토)
  const openHeroDuelModal = (ally: BattleUnit, enemy: BattleUnit) => {
    if (duelUsedThisBattle || endedRef.current) return;
    setDuelUsedThisBattle(true);
    setRingUnitUid(null);
    setShowRingSkills(false);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    playSfx('war_drum');
    setDuelModalState({
      allyUid: ally.uid,
      enemyUid: enemy.uid,
      round: 1,
      logs: [`${ally.name}이(가) ${enemy.name}에게 일기토를 신청했습니다!`],
      allyHp: ally.hp,
      allyMaxHp: ally.stats.maxHp,
      enemyHp: enemy.hp,
      enemyMaxHp: enemy.stats.maxHp,
      allyWins: 0,
      enemyWins: 0,
      finished: false,
    });
  };

  const handleDuelStance = (allyStance: DuelStance) => {
    if (!duelModalState || duelModalState.finished) return;
    const allyUnit = units.find((u) => u.uid === duelModalState.allyUid);
    const enemyUnit = units.find((u) => u.uid === duelModalState.enemyUid);
    if (!allyUnit || !enemyUnit) {
      setDuelModalState(null);
      return;
    }
    const stances: DuelStance[] = ['POWER', 'GUARD', 'FEINT'];
    const enemyStance = stances[Math.floor(Math.random() * stances.length)];
    const ex = evaluateDuelExchange({
      ally: {
        str: allyUnit.str ?? Math.round(allyUnit.stats.atk * 0.45),
        agi: Math.round(allyUnit.stats.spd * 0.7),
        ldr: allyUnit.ldr ?? Math.round(allyUnit.stats.def * 0.5),
        name: allyUnit.name,
      },
      enemy: {
        str: Math.round(enemyUnit.stats.atk * 0.45),
        agi: Math.round(enemyUnit.stats.spd * 0.7),
        ldr: Math.round(enemyUnit.stats.def * 0.5),
        name: enemyUnit.name,
      },
      allyStance,
      enemyStance,
    });
    const dmgToEnemy = Math.max(25, Math.round(duelModalState.enemyMaxHp * ex.enemyDmgRatio));
    const dmgToAlly = Math.max(10, Math.round(duelModalState.allyMaxHp * ex.allyDmgRatio));
    const nextEnemyHp = Math.max(0, duelModalState.enemyHp - dmgToEnemy);
    const nextAllyHp = Math.max(1, duelModalState.allyHp - dmgToAlly);
    const nextAllyWins = duelModalState.allyWins + (ex.stanceOutcome === 'WIN' ? 1 : 0);
    const nextEnemyWins = duelModalState.enemyWins + (ex.stanceOutcome === 'LOSE' ? 1 : 0);
    const isLastRound = duelModalState.round >= 3 || nextEnemyHp === 0;
    const roundLog = `[${duelModalState.round}합] ${ex.log} (적 -${dmgToEnemy} / 아군 -${dmgToAlly})`;

    if (!isLastRound) {
      playSfx(ex.stanceOutcome === 'WIN' ? 'crit' : 'hit');
      setDuelModalState({
        ...duelModalState,
        round: (duelModalState.round + 1) as 1 | 2 | 3,
        allyHp: nextAllyHp,
        enemyHp: nextEnemyHp,
        allyWins: nextAllyWins,
        enemyWins: nextEnemyWins,
        logs: [...duelModalState.logs, roundLog],
      });
      return;
    }

    const wonDuel = nextEnemyHp === 0 || nextAllyWins >= nextEnemyWins;
    const outcomeLabel = nextEnemyHp === 0
      ? `${enemyUnit.name} 일기토 격파!`
      : wonDuel
      ? `${allyUnit.name} 일기토 판정승! (사기 상승 · SP +25)`
      : `${enemyUnit.name}과 호각 접전 (경험·기력 +15)`;

    const nextUnits = units.map((u) => {
      if (u.uid === allyUnit.uid) {
        const nextStatuses = wonDuel
          ? [...u.statuses.filter((s) => s.type !== 'ATK_UP'), { type: 'ATK_UP' as StatusEffectType, turns: 2 }]
          : u.statuses;
        return {
          ...u,
          hp: nextAllyHp,
          sp: Math.min(u.stats.maxSp, u.sp + (wonDuel ? 25 : 15)),
          hasActed: true,
          hasMoved: true,
          statuses: nextStatuses,
        };
      }
      if (u.uid === enemyUnit.uid) {
        const nextStatuses =
          nextEnemyHp > 0 && wonDuel
            ? [...u.statuses.filter((s) => s.type !== 'MORALE_DOWN'), { type: 'MORALE_DOWN' as StatusEffectType, turns: 2 }]
            : u.statuses;
        return {
          ...u,
          hp: nextEnemyHp,
          statuses: nextStatuses,
        };
      }
      return u;
    });

    const nextKills = { ...killTracker };
    if (nextEnemyHp === 0) {
      nextKills[allyUnit.heroId] = (nextKills[allyUnit.heroId] ?? 0) + 1;
      triggerKillExplosion(enemyUnit.x, enemyUnit.y, enemyUnit.name, 'ALLY', Boolean(enemyUnit.isBoss));
    } else {
      triggerCellVfx(enemyUnit.x, enemyUnit.y, 'GOLDEN_CROSS_SLASH', '#F5B041');
      playSfx(wonDuel ? 'victory' : 'hit');
    }

    recordContributionDiff(units, nextUnits, allyUnit, enemyUnit);
    setKillTracker(nextKills);
    setUnits(nextUnits);
    setCommanderPoints((cp) => Math.min(100, cp + (wonDuel ? 15 : 8)));
    addLog(`[장수 일기토] ${outcomeLabel}`, wonDuel ? 'VICTORY' : 'INFO');

    setDuelModalState({
      ...duelModalState,
      allyHp: nextAllyHp,
      enemyHp: nextEnemyHp,
      allyWins: nextAllyWins,
      enemyWins: nextEnemyWins,
      logs: [...duelModalState.logs, roundLog, outcomeLabel],
      finished: true,
      outcomeLabel,
    });

    const ended = checkBattleEnd(nextUnits, nextKills, turn);
    if (!ended) {
      advanceFocusToNextReadyAlly(nextUnits, allyUnit.uid);
    }
  };

  // Run Enemy AI Phase (with active Enemy Skills, Boss Enrage & Role-Aware Positioning!)
  const runEnemyAiPhase = (initialUnits: BattleUnit[], currentKills: Record<string, number>) => {
    if (endedRef.current) return;
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    setRingUnitUid(null);
    setShowRingSkills(false);
    setCantoUnitUid(null);
    setUndoMove(null);
    clearTransientBattleDom();
    setPhase('ENEMY');
    playSfx('war_drum');
    triggerScreenFlash('ENEMY');
    triggerPhaseCurtain(
      mission.difficulty >= 5 ? '적군 총공세!' : '적군 행동 개시',
      `${mission.tacticalDoctrine ?? '전면 반격'} · 제 ${turn}턴`,
      '#E05A47'
    );
    addLog('적군 행동 개시...', 'WARN');

    let workingUnits = initialUnits.map((u) => ({ ...u }));
    let workingKills = { ...currentKills };
    let workingTiles = tiles.map((r) => [...r]);
    const activeEnemies = workingUnits.filter((u) => u.team === 'ENEMY' && u.hp > 0);
    const delayMs = Math.round(330 / battleSpeedRef.current);

    const stepEnemy = (index: number) => {
      if (endedRef.current) return;
      if (index >= activeEnemies.length) {
        const nextTurn = turn + 1;

        const livingStrategists = workingUnits.filter(
          (u) =>
            u.team === 'ALLY' &&
            u.hp > 0 &&
            !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
            TROOP_CLASSES[u.troopClass].family === 'STRATEGIST'
        );

        let conduitHits = 0;

        workingUnits = workingUnits.map((u) => {
          if (u.hp <= 0) return u;
          const prevHp = u.hp;
          let hp = u.hp;
          const tile = workingTiles[u.y][u.x];
          const isDeunggapHeirloom =
            u.team === 'ALLY' && u.specialRegimentId === 'deunggap' && Boolean(u.specialRegimentHeirloomActive);

          if (tile === 'FORTRESS') {
            hp = Math.min(u.stats.maxHp, hp + Math.round(u.stats.maxHp * 0.06));
          } else if (tile === 'WATERSIDE') {
            const isShip = Boolean(u.equippedShipTemplateId || u.specialRegimentId === 'geumbum');
            if (u.element === 'WATER' || isShip) {
              hp = Math.min(u.stats.maxHp, hp + Math.round(u.stats.maxHp * 0.03));
            }
          } else if (tile === 'SWAMP') {
            const isShip = Boolean(u.equippedShipTemplateId || u.specialRegimentId === 'geumbum');
            if (u.element !== 'WATER' && !isShip) {
              hp = Math.max(0, hp - Math.round(u.stats.maxHp * 0.03));
            }
          } else if (tile === 'SCORCHED') {
            const scorchScale = u.team === 'ALLY' ? (u.debuffMitigation?.scorchedDmgMult ?? 1) : 1;
            const wScale =
              currentWeatherRef.current === 'WIND'
                ? 1.2
                : currentWeatherRef.current === 'RAIN' || currentWeatherRef.current === 'SNOW'
                ? 0.65
                : 1.0;
            const burnPct = Math.min(0.1, 0.06 * wScale * scorchScale);
            hp = Math.max(0, hp - Math.round(u.stats.maxHp * burnPct));
          }

          if (u.statuses.some((s) => s.type === 'BURN')) {
            const burnMult =
              currentWeatherRef.current === 'WIND'
                ? 1.25
                : currentWeatherRef.current === 'RAIN'
                ? 0.65
                : currentWeatherRef.current === 'SNOW'
                ? 0.8
                : 1.0;
            const deunggapBurnScale = isDeunggapHeirloom ? 0.5 : 1.0;
            const techBurnScale = u.team === 'ALLY' ? (u.debuffMitigation?.burnDmgMult ?? 1) : 1;
            hp = Math.max(
              0,
              hp - Math.round(u.stats.maxHp * 0.08 * burnMult * deunggapBurnScale * techBurnScale)
            );
          }

          if (u.statuses.some((s) => s.type === 'ROUT')) {
            const routScale = u.team === 'ALLY' ? (u.debuffMitigation?.routDmgMult ?? 1) : 1;
            hp = Math.max(0, hp - Math.max(4, Math.round(u.stats.maxHp * 0.08 * routScale)));
          }

          if (isDeunggapHeirloom && hp > 0 && hp < u.stats.maxHp) {
            const regenRatio = (u.specialRegimentLevel ?? 1) >= 10 ? 0.14 : 0.1;
            const missingHeal = Math.max(6, Math.round((u.stats.maxHp - hp) * regenRatio));
            hp = Math.min(u.stats.maxHp, hp + missingHeal);
          }

          if (
            u.team === 'ALLY' &&
            (u.specialRegimentId === 'danyang' || unitHasSkill(u, 'reg_danyang_cheolbyeok')) &&
            hp > 0 &&
            hp < u.stats.maxHp
          ) {
            const danyangHeal = Math.max(6, Math.round(u.stats.maxHp * 0.06));
            hp = Math.min(u.stats.maxHp, hp + danyangHeal);
          }

          if (
            u.team === 'ALLY' &&
            unitHasArmor(u, 'arm_mythic_xuanwu_mail') &&
            hp > 0 &&
            hp < u.stats.maxHp
          ) {
            const xuanwuHeal = Math.max(8, Math.round(u.stats.maxHp * 0.05));
            hp = Math.min(u.stats.maxHp, hp + xuanwuHeal);
          }

          if (
            u.team === 'ALLY' &&
            unitHasArmor(u, 'arm_mythic_zhuque_robe') &&
            hp > 0 &&
            hp < u.stats.maxHp
          ) {
            hp = Math.min(u.stats.maxHp, hp + Math.max(8, Math.round(u.stats.maxHp * 0.04)));
          }

          if (
            u.team === 'ALLY' &&
            unitHasTreasure(u, 'hrs_mythic_xuanwu_steed') &&
            hp > 0 &&
            hp < u.stats.maxHp
          ) {
            hp = Math.min(u.stats.maxHp, hp + Math.max(8, Math.round(u.stats.maxHp * 0.04)));
          }

          if (
            u.team === 'ALLY' &&
            unitHasArmor(u, 'arm_bagua_robe') &&
            hp > 0 &&
            hp < u.stats.maxHp
          ) {
            const robeHeal = Math.max(6, Math.round(u.stats.maxHp * 0.06));
            hp = Math.min(u.stats.maxHp, hp + robeHeal);
          }

          if (
            u.team === 'ALLY' &&
            unitHasTreasure(u, 'bk_qingnang_med') &&
            hp > 0 &&
            hp < u.stats.maxHp
          ) {
            const qingnangHeal = Math.max(5, Math.round(u.stats.maxHp * 0.04));
            hp = Math.min(u.stats.maxHp, hp + qingnangHeal);
          }

          if (
            u.team === 'ALLY' &&
            (castleBuffs.hpRegenPct ?? 0) > 0 &&
            hp > 0 &&
            hp < u.stats.maxHp
          ) {
            const castleRegen = Math.max(4, Math.round(u.stats.maxHp * ((castleBuffs.hpRegenPct ?? 0) / 100)));
            hp = Math.min(u.stats.maxHp, hp + castleRegen);
          }

          if (prevHp > 0 && hp === 0) {
            triggerKillExplosion(u.x, u.y, u.name, u.team === 'ALLY' ? 'ENEMY' : 'ALLY', Boolean(u.isBoss));
            addLog(
              `${u.team === 'ENEMY' ? '적 ' : ''}${u.name}이(가) 화상·전장 지속 피해로 쓰러졌습니다.`,
              u.team === 'ALLY' ? 'WARN' : 'VICTORY'
            );
          }

          const nextCd: Record<string, number> = {};
          for (const [k, v] of Object.entries(u.cooldowns)) {
            if (v > 1) nextCd[k] = v - 1;
          }

          const prevStatuses = u.statuses;
          let nextStatuses = u.statuses
            .map((s) => ({ ...s, turns: s.turns - 1 }))
            .filter((s) => s.turns > 0);
          if (u.team === 'ALLY' && hp > 0 && u.debuffMitigation) {
            if (
              nextStatuses.some((s) => s.type === 'STUN') &&
              u.debuffMitigation.stunEarlyClearChance > 0 &&
              Math.random() < u.debuffMitigation.stunEarlyClearChance
            ) {
              nextStatuses = nextStatuses.filter((s) => s.type !== 'STUN');
              spawnPopup(u.x, u.y, '진정 기절해제', 'INFO');
            }
            const negIdx = nextStatuses.findIndex((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
            if (
              negIdx >= 0 &&
              u.debuffMitigation.turnCleanseChance > 0 &&
              Math.random() < u.debuffMitigation.turnCleanseChance
            ) {
              nextStatuses = nextStatuses.filter((_, sIdx) => sIdx !== negIdx);
              if (u.debuffMitigation.turnCleanseHealRatio > 0) {
                hp = Math.min(
                  u.stats.maxHp,
                  hp + Math.max(4, Math.round(u.stats.maxHp * u.debuffMitigation.turnCleanseHealRatio))
                );
              }
              spawnPopup(u.x, u.y, '국기 만병정화', 'HEAL');
            }
          }
          if (
            tile === 'SWAMP' &&
            hp > 0 &&
            TROOP_CLASSES[u.troopClass].family === 'CAVALRY' &&
            !u.equippedShipTemplateId &&
            u.specialRegimentId !== 'geumbum' &&
            !nextStatuses.some((s) => s.type === 'SLOW')
          ) {
            nextStatuses = [...nextStatuses, { type: 'SLOW', turns: 1 }];
            spawnPopup(u.x, u.y, '늪지 둔화', 'INFO');
          }
          const ccTick = tickUnitCcStateOnTurnEnd({ unit: u, prevStatuses, nextStatuses });

          const baseRegen = TROOP_CLASSES[u.troopClass].family === 'STRATEGIST' ? 18 : 12;
          const uForm: FormationId = u.formationId ?? formationId;
          const formRegen = u.team === 'ALLY' ? getFormationRowBonus(uForm, u.row, getDocLv(uForm), formationGrades?.[uForm] ?? 'JIN').spPerTurn : 0;
          const masterRegen = 0;
          const regimentSpRegen =
            u.team === 'ALLY' && u.specialRegimentId
              ? getSpecialRegimentBonusesForLevel(u.specialRegimentId, u.specialRegimentLevel ?? 1).totals.spPerTurn ?? 0
              : 0;
          const flagSpRegen =
            u.team === 'ALLY' && u.strategicFlagId
              ? getStrategicFlagBonusesForLevel(
                  u.strategicFlagId,
                  u.strategicFlagLevel ?? 1,
                  Boolean(u.strategicFlagHeirloomActive)
                ).totals.spPerTurn ?? 0
              : 0;
          const horseSpRegen =
            u.team === 'ALLY' && (u.horseSkillIds?.length || u.horseUnlockedSkillIds?.length)
              ? getHeroHorseBonuses({
                  grade: u.horseGrade ?? 'NORMAL',
                  tier: u.horseTier,
                  exclusiveHeroId: u.horseExclusiveHeroId,
                  level: u.horseLevel ?? 1,
                  hoofLevel: u.horseHoofLevel ?? 0,
                  skillIds: u.horseSkillIds ?? [],
                  unlockedSkillIds: u.horseUnlockedSkillIds,
                  shinhaeng: u.horseShinhaeng,
                  gwanhaeng: u.horseGwanhaeng,
                }, 0, u.heroId).spPerTurn
              : 0;
          const weaponSpRegen =
            u.team === 'ALLY'
              ? (unitHasWeapon(u, 'wpn_feather_fan') ? 6 : 0) +
                (unitHasWeapon(u, 'wpn_taigong_tome') ? 5 : 0) +
                (unitHasWeapon(u, 'wpn_seven_star_staff') ? 4 : 0) +
                (unitHasArmor(u, 'arm_bagua_robe') ? 5 : 0) +
                (unitHasTreasure(u, 'bk_mythic_hetu_luoshu') ? 8 : 0) +
                (unitHasTreasure(u, 'bk_taiping_yao') ? 5 : 0) +
                (unitHasTreasure(u, 'bk_sunzi_bingfa') ? 4 : 0) +
                (unitHasTreasure(u, 'rng_mythic_taiji') ? 7 : 0) +
                (unitHasTreasure(u, 'rng_imperial_dragon_ring') ? 6 : 0) +
                (unitHasTreasure(u, 'rng_qilin_signet') ? 4 : 0)
              : 0;

          let conduitRegen = 0;
          if (u.team === 'ALLY') {
            const nearbyStrat = livingStrategists.find(
              (st) => st.uid !== u.uid && manhattanDist(st.x, st.y, u.x, u.y) <= 2
            );
            if (nearbyStrat) {
              conduitRegen = nearbyStrat.troopClass === 'siege' ? 12 : 10;
              conduitHits++;
            }
          }

          const passiveSpRegen =
            u.team === 'ALLY' ? getUnitPassiveSkillCombatEffects(u).spRegenPerTurn : 0;
          const talismanSpRegen =
            u.team === 'ALLY' ? Math.round(getArmySpecialTalismanTotals(specialTalismans).spPerTurn) : 0;
          const relicSpRegen =
            u.team === 'ALLY' ? Math.round(getArmySacredRelicTotals(sacredRelics).spPerTurn) : 0;
          const emblemSpRegen =
            u.team === 'ALLY' && isMasterEligibleHero(u.heroId)
              ? Math.round(getHeroMasterEmblemsSummary(u.heroId, masterEmblems).totals.spPerTurn ?? 0)
              : 0;
          const debuffRallySpRegen =
            u.team === 'ALLY' ? (u.debuffMitigation?.moraleSpPerTurn ?? 0) : 0;
          const unifiedColSpRegen =
            u.team === 'ALLY' ? (unifiedCollectionBonuses?.spPerTurn ?? 0) : 0;

          return {
            ...u,
            hp,
            sp: Math.min(
              u.stats.maxSp,
              u.sp +
                baseRegen +
                formRegen +
                masterRegen +
                regimentSpRegen +
                flagSpRegen +
                horseSpRegen +
                weaponSpRegen +
                conduitRegen +
                passiveSpRegen +
                talismanSpRegen +
                relicSpRegen +
                emblemSpRegen +
                debuffRallySpRegen +
                unifiedColSpRegen
            ),
            movedDistThisTurn: 0,
            hasMoved: false,
            hasActed: false,
            isGuarding: false,
            sakpungBuffThisTurn: false,
            specialRegimentExtraActionUsed: false,
            lubuBingzhouExtraActionUsed: false,
            baekmaTempRangeBonus: false,
            cooldowns: nextCd,
            statuses: nextStatuses,
            ...ccTick,
          };
        });

        // Start-of-turn Special Regiment auras (백이병 정화, 등갑군 위압, 현무철옹위 후방지원 수호, 귀심영 사기붕괴, 천심도사단 영부 정화)
        const beforeTurnAuraUnits = workingUnits.map((u) => ({ ...u }));
        workingUnits.forEach((ally) => {
          if (ally.team !== 'ALLY' || ally.hp <= 0) return;
          if (ally.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) return;
          if (ally.specialRegimentHeirloomActive && ally.specialRegimentId === 'baegibyeong') {
            let cleansedAny = 0;
            workingUnits.forEach((adj) => {
              if (adj.team === 'ALLY' && adj.hp > 0 && manhattanDist(ally.x, ally.y, adj.x, adj.y) <= 1) {
                const negIdx = adj.statuses.findIndex((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
                if (negIdx >= 0) {
                  const hadHardCcBefore = adj.statuses.some((s) => isHardCcStatus(s.type));
                  adj.statuses = adj.statuses.filter((_, sIdx) => sIdx !== negIdx);
                  syncPostHardCcImmunityOnStatusClear(adj, hadHardCcBefore);
                  cleansedAny++;
                  spawnPopup(adj.x, adj.y, '백이 정화', 'INFO');
                }
              }
            });
            if (cleansedAny > 0) {
              addLog(`[백이병 · 충의 대수호] ${ally.name}이(가) 인접 아군 상태이상 ${cleansedAny}건을 정화했습니다.`, 'SYNERGY');
            }
          }
          if (ally.specialRegimentHeirloomActive && ally.specialRegimentId === 'deunggap') {
            workingUnits.forEach((enemyUnit) => {
              if (enemyUnit.team === 'ENEMY' && enemyUnit.hp > 0 && manhattanDist(ally.x, ally.y, enemyUnit.x, enemyUnit.y) <= 1) {
                enemyUnit.statuses = [
                  ...enemyUnit.statuses.filter((s) => s.type !== 'MORALE_DOWN'),
                  { type: 'MORALE_DOWN', turns: 1 },
                ];
              }
            });
          }
          if (ally.specialRegimentId === 'hyeonmu_cheolong') {
            const isHao = Boolean(ally.specialRegimentHeirloomActive);
            const radius = isHao ? 3 : 2;
            const healPct = isHao ? 0.12 : 0.06;
            let healedRear = 0;
            workingUnits.forEach((adj) => {
              if (
                adj.team === 'ALLY' &&
                adj.hp > 0 &&
                adj.uid !== ally.uid &&
                isRearSupportAllyUnit(adj) &&
                manhattanDist(ally.x, ally.y, adj.x, adj.y) <= radius
              ) {
                const healAmt = Math.max(6, Math.round(adj.stats.maxHp * healPct));
                adj.hp = Math.min(adj.stats.maxHp, adj.hp + healAmt);
                if (isHao) {
                  adj.statuses = [...adj.statuses.filter((s) => s.type !== 'DEF_UP'), { type: 'DEF_UP', turns: 1 }];
                }
                healedRear++;
                spawnPopup(adj.x, adj.y, isHao ? `철옹 후방수호 ↑${healAmt}` : `후방 치유 ↑${healAmt}`, 'HEAL');
              }
            });
            if (healedRear > 0) {
              addLog(
                `[현무철옹위 · 후방수호 오라] ${ally.name}이(가) 반경 ${radius}칸 후방·지원 아군 ${healedRear}부대 ${Math.round(
                  healPct * 100
                )}% 치유${isHao ? ' + 방어 상승' : ''}!`,
                'HEAL'
              );
            }
          } else if (ally.specialRegimentId === 'simgong_guixin') {
            const isHeir = Boolean(ally.specialRegimentHeirloomActive);
            const spAura = isHeir ? 8 : 5;
            let spSupplied = 0;
            let moraleHit = 0;
            workingUnits.forEach((u) => {
              if (u.hp <= 0 || manhattanDist(ally.x, ally.y, u.x, u.y) > 2) return;
              if (u.team === 'ALLY') {
                u.sp = Math.min(u.stats.maxSp, u.sp + spAura);
                spSupplied++;
              } else if (isHeir || (ally.specialRegimentLevel ?? 1) >= 5) {
                if (applyStatusSafe(u, 'MORALE_DOWN', 1, ally, workingUnits)) {
                  moraleHit++;
                }
              }
            });
            if (moraleHit > 0) {
              addLog(
                `[귀심영 · 사기 침식 오라] 아군 ${spSupplied}부대 SP+${spAura} · 주위 적 ${moraleHit}부대 사기 저하!`,
                'SYNERGY'
              );
            }
          } else if (ally.specialRegimentId === 'simgong_cheonsim' && ally.specialRegimentHeirloomActive) {
            const healPct = (ally.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL ? 0.14 : 0.1;
            const triageAllies = workingUnits
              .filter((u) => u.team === 'ALLY' && u.hp > 0)
              .sort((a, b) => a.hp / Math.max(1, a.stats.maxHp) - b.hp / Math.max(1, b.stats.maxHp))
              .slice(0, 2);
            triageAllies.forEach((tAlly) => {
              const healAmt = Math.max(8, Math.round(tAlly.stats.maxHp * healPct));
              tAlly.hp = Math.min(tAlly.stats.maxHp, tAlly.hp + healAmt);
              const negIdx = tAlly.statuses.findIndex((s) => NEGATIVE_STATUS_TYPES.includes(s.type));
              if (negIdx >= 0) {
                const hadHardCcBefore = tAlly.statuses.some((s) => isHardCcStatus(s.type));
                tAlly.statuses = tAlly.statuses.filter((_, i) => i !== negIdx);
                syncPostHardCcImmunityOnStatusClear(tAlly, hadHardCcBefore);
              }
              tAlly.sp = Math.min(tAlly.stats.maxSp, tAlly.sp + 6);
              triggerCellVfx(tAlly.x, tAlly.y, 'HEAL_AURA', '#38BDF8');
              spawnPopup(tAlly.x, tAlly.y, `천심 구휼 ↑${healAmt}`, 'HEAL');
            });
            if (triageAllies.length > 0) {
              addLog(
                `[천심도사단 · 태화 구휼] 아군 최약체 ${triageAllies.length}부대 ${Math.round(
                  healPct * 100
                )}% 치유·정화·SP+6!`,
                'HEAL'
              );
            }
          }
        });

        // Start-of-turn Yellow Turban / Zhang Liang Wounded-to-Allies Aura
        workingUnits.forEach((ytUnit) => {
          if (ytUnit.team === 'ALLY' && ytUnit.hp > 0) {
            triggerYellowTurbanPulse(ytUnit, 0, workingUnits);
          }
        });

        // Start-of-turn 동심연혼(同心緣魂) & 쌍환 가락지 공명 (4쌍 차별화 지원)
        let armyTurnHealPctMax = 0;
        destinySoulStatuses.forEach((pStatus) => {
          const pDef = getDestinySoulPairById(pStatus.pairId);
          if (!pStatus.isResonanceActive && !pStatus.pairRingsActive) return;
          const pairUnits = workingUnits.filter(
            (u) =>
              u.team === 'ALLY' &&
              u.hp > 0 &&
              (u.heroId === pDef.heroAId || u.heroId === pDef.heroBId)
          );
          const soulTier = pStatus.tierDef;
          const m = pStatus.heroLevelSynergyMult;
          const turnHealPct =
            (pStatus.isResonanceActive ? soulTier.turnHealPct * m : 0) +
            (pStatus.pairRingsActive ? pDef.pairRingTurnHealPct : 0);
          const spAdd = pStatus.isResonanceActive ? Math.round(soulTier.turnSpGain * m) : 0;
          const doCleanse = pStatus.isResonanceActive && soulTier.autoCleansePerTurn;
          const doAutoShield =
            (pStatus.isResonanceActive && Boolean(soulTier.autoShieldPerTurn)) ||
            (pStatus.pairRingsActive && Boolean(pDef.pairRingAutoShield));
          if (pairUnits.length > 0 && (turnHealPct > 0 || spAdd > 0 || doCleanse || doAutoShield)) {
            const healRatio = Math.min(0.2, turnHealPct / 100);
            pairUnits.forEach((pu) => {
              const healAmt = healRatio > 0 ? Math.max(1, Math.round(pu.stats.maxHp * healRatio)) : 0;
              if (healAmt > 0) pu.hp = Math.min(pu.stats.maxHp, pu.hp + healAmt);
              if (spAdd > 0) pu.sp = Math.min(pu.stats.maxSp, pu.sp + spAdd);
              if (doAutoShield && !pu.statuses.some((s) => s.type === 'SHIELD')) {
                pu.statuses.push({ type: 'SHIELD', turns: 1 });
              }
              if (doCleanse) {
                const debuffIdx = pu.statuses.findIndex((s) =>
                  ['BURN', 'POISON', 'STUN', 'CONFUSION', 'MORALE_DOWN', 'ROUT', 'SILENCE'].includes(s.type)
                );
                if (debuffIdx >= 0) pu.statuses.splice(debuffIdx, 1);
              }
              spawnPopup(
                pu.x,
                pu.y,
                `${pStatus.pairRingsActive ? '쌍환' : '연혼'}${healAmt > 0 ? ` ↑${healAmt}` : ''}${spAdd > 0 ? ` SP+${spAdd}` : ''}${doAutoShield ? ' 보호막' : ''}`,
                'HEAL'
              );
            });
            addLog(
              `[${pDef.name} ${pStatus.isResonanceActive ? `연혼 Lv.${soulTier.level}` : '쌍환 공명'}] ${doAutoShield ? '철벽 보호막 전개' : '공명 회복'}${doCleanse ? ' · 약화 정화' : ''}!`,
              'SYNERGY'
            );
          }
          if (pStatus.isResonanceActive && soulTier.armyTurnHealPct > armyTurnHealPctMax) {
            armyTurnHealPctMax = soulTier.armyTurnHealPct;
          }
          // Lv.7+ once-per-battle lethal-save safety net for active pair heroes
          if (pStatus.isResonanceActive && soulTier.lethalSavePct > 0) {
            workingUnits.forEach((u) => {
              if (
                u.team === 'ALLY' &&
                (u.heroId === pDef.heroAId || u.heroId === pDef.heroBId) &&
                u.hp <= 0 &&
                !destinySoulSavedRef.current.has(u.heroId)
              ) {
                destinySoulSavedRef.current.add(u.heroId);
                u.hp = Math.max(1, Math.round(u.stats.maxHp * (soulTier.lethalSavePct / 100)));
                if (!u.statuses.some((s) => s.type === 'SHIELD')) {
                  u.statuses.push({ type: 'SHIELD', turns: 1 });
                }
                spawnPopup(u.x, u.y, `연혼 불사!`, 'HEAL');
                addLog(`[동심연혼 Lv.${pStatus.soulLevel}] ${u.name}의 가락지가 치명상을 막아냈습니다!`, 'SYNERGY');
              }
            });
          }
        });
        if (armyTurnHealPctMax > 0) {
          workingUnits.forEach((au) => {
            if (au.team === 'ALLY' && au.hp > 0) {
              const aHeal = Math.max(1, Math.round(au.stats.maxHp * (armyTurnHealPctMax / 100)));
              au.hp = Math.min(au.stats.maxHp, au.hp + aHeal);
            }
          });
        }
        recordContributionDiff(
          beforeTurnAuraUnits,
          workingUnits,
          workingUnits.find((u) => u.team === 'ALLY' && u.hp > 0)
        );

        // Tick single-tile fire terrain durations & restore original terrain when extinguished
        const prevTimers = fireTileTimersRef.current;
        if (Object.keys(prevTimers).length > 0) {
          const nextTimers: Record<string, number> = {};
          let tilesRestored = false;
          for (const [k, turns] of Object.entries(prevTimers)) {
            const decay = currentWeatherRef.current === 'RAIN' ? 2 : 1;
            const rem = turns - decay;
            if (rem <= 0) {
              const [sx, sy] = k.split(',').map(Number);
              if (workingTiles[sy]?.[sx] === 'SCORCHED') {
                workingTiles[sy][sx] = originalTilesRef.current[k] ?? 'PLAIN';
                tilesRestored = true;
              }
              delete originalTilesRef.current[k];
            } else {
              nextTimers[k] = rem;
            }
          }
          fireTileTimersRef.current = nextTimers;
          setFireTileTimers(nextTimers);
          if (tilesRestored) {
            setTiles(workingTiles.map((r) => [...r]));
          }
        }

        // Puyang Enemy Wave 2 random outer reinforcement system (>=900px away from every living ally!)
        let unitsAfterWave2 = workingUnits;
        if (openWorldBiome === 'PUYANG' && !wave2Spawned) {
          const nextW2Days = Math.max(0, wave2DaysLeft - 1);
          setWave2DaysLeft(nextW2Days);
          if (nextW2Days === 1) {
            const livingAllies = workingUnits.filter((u) => u.team === 'ALLY' && u.hp > 0);
            const chosenRect = selectWave2SpawnRect(puyangMeta, livingAllies);
            setWave2SpawnRect(chosenRect);
            setWave2SpawnRemaining(3);
            addLog(`[정찰 보고] 적 2차 증원군이 다음 날 외곽에서 등장할 조짐입니다!`, 'WARN', nextTurn);
          } else if (nextW2Days === 0) {
            const livingAllies = workingUnits.filter((u) => u.team === 'ALLY' && u.hp > 0);
            const chosenRect = wave2SpawnRect ?? selectWave2SpawnRect(puyangMeta, livingAllies);
            const occupied = new Set(
              workingUnits.filter((u) => u.hp > 0).map((u) => `${u.x},${u.y}`)
            );
            const wave2Count = Math.min(3, Math.max(2, Math.floor(mission.enemies.length / 2) || 2));
            const spawnCoords = mapWorldRectToFreeTiles(puyangMeta, chosenRect, occupied, wave2Count);
            const templatePool = workingUnits.filter((u) => u.team === 'ENEMY');
            const spawnedUnits: BattleUnit[] = [];
            for (let i = 0; i < spawnCoords.length; i++) {
              const baseEnemy = templatePool[i % Math.max(1, templatePool.length)];
              if (!baseEnemy) break;
              const sc = spawnCoords[i];
              const w2FormPick = pickEnemyFormationForDifficulty(
                mission.difficulty,
                nextTurn * 53 + i * 29 + mission.difficulty * 11,
                i,
                Boolean(baseEnemy.isBoss)
              );
              const w2Corps = resolveEnemyCorps({
                difficulty: mission.difficulty,
                troopFamily: TROOP_CLASSES[baseEnemy.troopClass].family,
                isBoss: Boolean(baseEnemy.isBoss),
                era: baseEnemy.era,
                seed: nextTurn * 17 + i * 23,
              });
              spawnedUnits.push({
                ...baseEnemy,
                uid: `enemy_wave2_${nextTurn}_${i}_${baseEnemy.heroId}`,
                name: baseEnemy.isBoss ? `${baseEnemy.name} 증원` : `증원 ${baseEnemy.name}`,
                formationId: w2FormPick.formationId,
                enemyCorpsId: w2Corps.id,
                enemyCorpsName: w2Corps.name,
                enemyCorpsHanja: w2Corps.hanja,
                enemyCorpsTier: w2Corps.tier,
                enemyCorpsTierLabel: w2Corps.tierLabel,
                enemyCorpsColor: w2Corps.color,
                enemyCorpsDarkColor: w2Corps.darkColor,
                enemyCorpsLightColor: w2Corps.lightColor,
                enemyCorpsTrimColor: w2Corps.trimColor,
                enemyCorpsTextColor: w2Corps.textColor,
                enemyCorpsCrest: w2Corps.crest,
                enemyDoctrineTag: w2Corps.doctrineTag,
                enemyDoctrineSummary: w2Corps.summary,
                enemyDoctrineTraits: w2Corps.traits,
                enemyFormationTierLabel: w2FormPick.tierLabel,
                enemySpecialFormation: w2FormPick.isSpecial,
                enemyFormationNote: w2FormPick.note,
                hp: Math.round(baseEnemy.stats.maxHp * 0.92),
                sp: Math.min(baseEnemy.stats.maxSp, 60),
                x: sc.x,
                y: sc.y,
                hasMoved: false,
                hasActed: false,
                isGuarding: false,
                cooldowns: {},
                statuses: [],
              });
            }
            if (spawnedUnits.length > 0) {
              unitsAfterWave2 = [...workingUnits, ...spawnedUnits];
              setWave2SpawnRect(chosenRect);
              setWave2SpawnRemaining(spawnedUnits.length);
              setWave2Spawned(true);
              playSfx('war_drum');
              triggerSkillActiveBanner('적 증원군 등장!');
              addLog(`[적 2차 증원] 적 증원군 ${spawnedUnits.length}개 부대가 외곽에서 합류했습니다!`, 'WARN', nextTurn);
            }
          }
        }

        setUnits(unitsAfterWave2);
        setTurn(nextTurn);

        if (!endedRef.current && !checkBattleEnd(unitsAfterWave2, workingKills, nextTurn)) {
          const rolledWeather = rollNextTurnWeather(currentWeatherRef.current);
          currentWeatherRef.current = rolledWeather.weather;
          setCurrentWeather(rolledWeather.weather);
          const wInfo = WEATHER_INFO[rolledWeather.weather];
          if (rolledWeather.changed) {
            triggerImpactBanner(
              `기상 급변 · ${wInfo.name}`,
              wInfo.effectDesc,
              rolledWeather.weather === 'SNOW'
                ? '#7DD3FC'
                : rolledWeather.weather === 'RAIN'
                ? '#60A5FA'
                : rolledWeather.weather === 'WIND'
                ? '#F59E0B'
                : rolledWeather.weather === 'FOG'
                ? '#CBD5E1'
                : '#E2B75B'
            );
            addLog(`[기상 급변] 전장 기상이 ${wInfo.name}(으)로 바뀌었습니다! (${wInfo.effectDesc})`, 'WARN', nextTurn);
          } else if (rolledWeather.weather !== 'CLEAR') {
            addLog(`[기상 지속] ${wInfo.name} 기상이 이어집니다. (${wInfo.effectDesc})`, 'INFO', nextTurn);
          }

          nanchamUsedUnitUidsRef.current.clear();
          josaengTurnUsedUidsRef.current.clear();
          gwanlanTurnUsedUidsRef.current.clear();
          yeolgongTurnUsesRef.current.clear();
          setSecretArtCooldowns((prev) => ({
            yuji: Math.max(0, prev.yuji - 1),
            zuoci: Math.max(0, prev.zuoci - 1),
            nanhua: Math.max(0, prev.nanhua - 1),
            zixu: Math.max(0, prev.zixu - 1),
          }));

          // 우길(풍우신군) 습득 시 매 아군 턴 시작마다 확률적 자동 천뢰 낙뢰 발동
          const yujiState = normalizedSecretArts.yuji;
          if (yujiState?.unlocked) {
            const yujiSpec = getLegendArtLevelSpec('yuji', yujiState.level);
            const passiveChance = (yujiSpec.passiveLightningChancePct ?? 0) / 100;
            const livingEnemiesForBolt = workingUnits.filter((u) => u.team === 'ENEMY' && u.hp > 0);
            if (livingEnemiesForBolt.length > 0 && Math.random() < passiveChance) {
              const target =
                livingEnemiesForBolt[Math.floor(Math.random() * livingEnemiesForBolt.length)];
              const dmgPct = (yujiSpec.lightningMaxHpPct ?? 12) * 0.72;
              const boltDmg = Math.max(25, Math.round((target.stats.maxHp * dmgPct) / 100));
              const nextHp = Math.max(1, target.hp - boltDmg);
              const appliedStatuses = [...target.statuses];
              if (yujiSpec.lightningArmorShredPct) {
                const idx = appliedStatuses.findIndex((s) => s.type === 'MORALE_DOWN');
                if (idx >= 0) {
                  appliedStatuses[idx] = { type: 'MORALE_DOWN', turns: Math.max(appliedStatuses[idx].turns, 1) };
                } else {
                  appliedStatuses.push({ type: 'MORALE_DOWN', turns: 1 });
                }
              }
              workingUnits = workingUnits.map((u) =>
                u.uid === target.uid ? { ...u, hp: nextHp, statuses: appliedStatuses } : u
              );
              setUnits(workingUnits);
              setLightningFlashKey((k) => k + 1);
              spawnPopup(target.x, target.y, `⚡천뢰 -${boltDmg}`, 'CRIT');
              triggerImpactBanner(
                `우길 · 자동 천뢰 발동!`,
                `${target.name}에게 낙뢰 ${boltDmg.toLocaleString()} 피해`,
                '#38BDF8'
              );
              addLog(
                `[비기·우길] 하늘에서 자동 낙뢰가 떨어져 적 ${target.name}에게 ${boltDmg.toLocaleString()} 피해를 입혔습니다!`,
                'WARN',
                nextTurn
              );
            }
          }

          setCommanderPoints((cp) => Math.min(100, cp + 8));
          clearTransientBattleDom();
          setPhase('ALLY');
          setAutoRunning(false);
          const firstReady = workingUnits.find(
            (u) => u.team === 'ALLY' && u.hp > 0 && !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
          ) ?? workingUnits.find((u) => u.team === 'ALLY' && u.hp > 0);
          if (firstReady) {
            setSelectedUid(firstReady.uid);
          }
          addLog(
            `제 ${nextTurn}턴 아군 차례.${conduitHits > 0 ? ` [책사 기력 순환 ${conduitHits}부대]` : ''}`,
            'INFO',
            nextTurn
          );
        }
        return;
      }

      const enemyStub = activeEnemies[index];
      const enemy = workingUnits.find((u) => u.uid === enemyStub.uid);
      if (!enemy || enemy.hp <= 0) {
        yieldAiFrame(() => stepEnemy(index + 1));
        return;
      }

      triggerActiveActorRibbon(enemy.name, 'ENEMY');

      if (enemy.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')) {
        const isConf = enemy.statuses.some((s) => s.type === 'CONFUSION');
        spawnPopup(enemy.x, enemy.y, isConf ? '혼란!' : '기절!', 'INFO');
        addLog(`적 ${enemy.name}은(는) ${isConf ? '혼란' : '기절'} 상태여 행동 불가.`, 'INFO');
        scheduleTimeout(() => stepEnemy(index + 1), delayMs);
        return;
      }

      // 0. Boss War Enrage trigger (HP <= 58% on diff >= 3, once per battle)
      if (
        enemy.isBoss &&
        mission.difficulty >= 3 &&
        isHpAtOrBelowPct(enemy.hp, enemy.stats.maxHp, 58) &&
        !enragedBossUidsRef.current.has(enemy.uid)
      ) {
        enragedBossUidsRef.current.add(enemy.uid);
        enemy.statuses = [
          ...enemy.statuses.filter((s) => s.type !== 'ATK_UP' && (mission.difficulty < 5 || s.type !== 'SHIELD')),
          { type: 'ATK_UP', turns: 2 },
          ...(mission.difficulty >= 5 ? [{ type: 'SHIELD' as const, turns: 1 }] : []),
        ];
        enemy.sp =
          mission.difficulty >= 7
            ? enemy.stats.maxSp
            : Math.min(enemy.stats.maxSp, enemy.sp + 40);
        playSfx('horn');
        triggerBoardShake();
        triggerScreenFlash('ENEMY');
        triggerCellVfx(enemy.x, enemy.y, 'SHOCKWAVE', '#E05A47');
        triggerImpactBanner('적장 분노 각성!', `${enemy.name} · 전군 결사 돌격!`, '#E05A47');
        spawnPopup(enemy.x, enemy.y, '분노 각성!', 'CRIT');
      }

      // 0-A. 적 보스 전용 [은위] & 5턴 특수기(패주) — 특수/고난이도(악몽+)·시나리오 보스전 한정
      if (isBossSupremeSkillActive(mission) && enemy.team === 'ENEMY' && enemy.isBoss && enemy.hp > 0) {
        const beforeBossAuraUnits = workingUnits.map((u) => ({ ...u }));
        let eunwiHealCount = 0;
        let eunwiCleanseCount = 0;
        for (const comrade of workingUnits) {
          if (
            comrade.team === 'ENEMY' &&
            comrade.hp > 0 &&
            manhattanDist(enemy.x, enemy.y, comrade.x, comrade.y) <= 2
          ) {
            const healAmt = Math.max(10, Math.round(comrade.stats.maxHp * 0.8));
            const actualHeal = Math.min(comrade.stats.maxHp, comrade.hp + healAmt) - comrade.hp;
            comrade.hp = Math.min(comrade.stats.maxHp, comrade.hp + healAmt);
            const prevStCount = comrade.statuses.length;
            comrade.statuses = comrade.statuses.filter(
              (s) =>
                s.type !== 'MORALE_DOWN' &&
                s.type !== 'CONFUSION' &&
                s.type !== 'STUN' &&
                s.type !== 'ROUT'
            );
            const cleansed = comrade.statuses.length < prevStCount;
            if (actualHeal > 0 || cleansed) {
              triggerCellVfx(comrade.x, comrade.y, 'HEAL_AURA', '#F59E0B');
              if (actualHeal > 0) {
                eunwiHealCount++;
                spawnPopup(comrade.x, comrade.y, `은위 ↑${actualHeal}`, 'HEAL');
              } else if (cleansed) {
                eunwiCleanseCount++;
                spawnPopup(comrade.x, comrade.y, '상태해제!', 'INFO');
              }
            }
          }
        }
        if (eunwiHealCount > 0 || eunwiCleanseCount > 0) {
          addLog(
            `[적 보스 · 은위] ${enemy.name}이(가) 자신 및 2칸 내 적군의 병력을 80% 회복하고 의심·혼란·함락 상태를 해제했습니다!`,
            'WARN'
          );
          recordContributionDiff(beforeBossAuraUnits, workingUnits, enemy);
        }

        if (turn % 5 === 0) {
          const beforeRoutUnits = workingUnits.map((u) => ({ ...u }));
          const bossInt = enemy.int ?? 85;
          const nearbyCandidates = workingUnits.filter(
            (a) =>
              a.team === 'ALLY' &&
              a.hp > 0 &&
              manhattanDist(enemy.x, enemy.y, a.x, a.y) <= 5
          );
          for (let si = nearbyCandidates.length - 1; si > 0; si--) {
            const sj = Math.floor(Math.random() * (si + 1));
            const tmp = nearbyCandidates[si];
            nearbyCandidates[si] = nearbyCandidates[sj];
            nearbyCandidates[sj] = tmp;
          }
          const nearbyAllies = nearbyCandidates.slice(0, 3);
          if (nearbyAllies.length > 0) {
            playSfx('horn');
            triggerBoardShake('ULTIMATE');
            triggerScreenFlash('ENEMY');
            triggerImpactBanner(
              `수령 특수기 · 패주의 호령`,
              `${enemy.name} · 주변 5칸 아군 ${nearbyAllies.length}명 모략 2000 피해 & 패주 부여!`,
              '#E05A47'
            );
            triggerCellVfx(enemy.x, enemy.y, 'SHOCKWAVE', '#E05A47');
            for (const victim of nearbyAllies) {
              const intDiff = Math.max(0, bossInt - (victim.int ?? 60));
              const baseStacks = Math.max(1, Math.min(3, 1 + Math.floor(intDiff / 20)));
              const isLowHp = victim.hp < victim.stats.maxHp * 0.5;
              const routTurns = isLowHp ? baseStacks * 2 : baseStacks;
              triggerBoardTrajectory(enemy.x, enemy.y, victim.x, victim.y, 'STRATAGEM_BEAM', '#F97316', true);
              triggerCellVfx(victim.x, victim.y, 'FIRE', '#F97316');
              applyDamageWithSpearCover(
                victim,
                2000,
                workingUnits,
                false,
                `[보스 특수기] ${enemy.name} → ${victim.name}`,
                'WARN',
                enemy,
                workingKills
              );
              if (victim.hp > 0) {
                applyStatusSafe(victim, 'ROUT', routTurns, enemy, workingUnits);
              } else {
                triggerKillExplosion(victim.x, victim.y, victim.name, 'ENEMY', false);
                addLog(`${victim.name} 격파!`, 'WARN');
              }
            }
            recordContributionDiff(beforeRoutUnits, workingUnits, enemy);
            if (workingUnits.every((u) => u.team !== 'ALLY' || u.hp <= 0)) {
              setKillTracker(workingKills);
              setUnits([...workingUnits]);
              checkBattleEnd(workingUnits, workingKills, turn);
              return;
            }
          }
        }
      }

      // 0-B. Unified Boss Skill Mechanic trigger on even turns (counterplay & telegraph aligned)
      const bossMechKey = `${enemy.uid}_turn_${turn}`;
      if (
        enemy.isBoss &&
        enemy.bossSkillMechanicId &&
        turn % 2 === 0 &&
        !bossMechanicTurnUsedRef.current.has(bossMechKey)
      ) {
        const beforeBossMechUnits = workingUnits.map((u) => ({ ...u }));
        const mechResult = executeUnifiedBossMechanicTurn({
          boss: enemy,
          turn,
          units: workingUnits,
          tiles: workingTiles,
          applyStatus: (target, st, turns, src, baseChance = 1) =>
            applyStatusSafe(target, st, turns, src, workingUnits, baseChance),
        });
        if (mechResult) {
          bossMechanicTurnUsedRef.current.add(bossMechKey);
          const mechDef = BOSS_SKILL_MECHANICS[mechResult.mechanicId];
          triggerImpactBanner(`보스 고유기 · ${mechDef.name}`, `${enemy.name}: ${mechDef.effectSummary}`, mechDef.accentColor);
          triggerCellVfx(enemy.x, enemy.y, 'SHOCKWAVE', mechDef.accentColor);
          playSfx('horn');

          if (mechResult.scorchCoords.length > 0) {
            mechResult.scorchCoords.slice(0, 1).forEach((sc) => {
              igniteSingleTile(workingTiles, sc.x, sc.y, currentWeatherRef.current);
              triggerCellVfx(sc.x, sc.y, 'FIRE', '#EA580C');
            });
            setTiles(workingTiles.map((r) => [...r]));
          }

          const mechVfx =
            mechResult.mechanicId === 'INFERNO_DOMAIN'
              ? 'FIRE'
              : mechResult.mechanicId === 'THUNDER_JUDGMENT'
              ? 'METAL'
              : mechResult.mechanicId === 'FROST_SHACKLE'
              ? 'WATER'
              : 'SHOCKWAVE';

          mechResult.affectedAllies.forEach((aff) => {
            triggerCellVfx(aff.x, aff.y, mechVfx, mechDef.accentColor);
            if (aff.popup) spawnPopup(aff.x, aff.y, aff.popup, aff.popupKind ?? 'DAMAGE');
            const allyRef = workingUnits.find((u) => u.uid === aff.uid);
            if (allyRef && allyRef.hp === 0) {
              triggerKillExplosion(allyRef.x, allyRef.y, allyRef.name, 'ENEMY', false);
              addLog(`${allyRef.name} 격파!`, 'WARN');
            }
          });

          if (mechResult.bossHealAmt > 0) {
            spawnPopup(enemy.x, enemy.y, `혈흡 ↑${mechResult.bossHealAmt}`, 'HEAL');
          }
          addLog(mechResult.logMessage, 'WARN');

          recordContributionDiff(beforeBossMechUnits, workingUnits, enemy);
          if (workingUnits.every((u) => u.team !== 'ALLY' || u.hp <= 0)) {
            setKillTracker(workingKills);
            setUnits([...workingUnits]);
            checkBattleEnd(workingUnits, workingKills, turn);
            return;
          }
        }
      }

      const readyEnemySkills = [enemy.signatureSkillId, ...enemy.equippedSkillIds]
        .map((sid) => SKILLS[sid])
        .filter((sk): sk is SkillDef => {
          if (!sk || sk.isPassive) return false;
          const lv = enemy.skillLevels[sk.id] ?? 1;
          const effCost = getSkillEffectiveSpCost(sk, lv);
          return (enemy.cooldowns[sk.id] ?? 0) === 0 && enemy.sp >= effCost;
        });

      // 1. Enemy HEAL skill check (prioritize Boss or critically injured comrade, or debuffed if cleanse heal)
      const healSkill = readyEnemySkills.find((sk) => sk.type === 'HEAL');
      if (healSkill) {
        const isCleanseHeal = FULL_CLEANSE_SKILL_IDS.has(healSkill.id) || SINGLE_CLEANSE_SKILL_IDS.has(healSkill.id);
        const injuredComrade = workingUnits
          .filter(
            (u) =>
              u.team === 'ENEMY' &&
              u.hp > 0 &&
              (u.hp <= u.stats.maxHp * 0.72 ||
                (isCleanseHeal &&
                  u.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type)))) &&
              manhattanDist(enemy.x, enemy.y, u.x, u.y) <= healSkill.range
          )
          .sort((a, b) => {
            const aWeight = (a.isBoss ? -0.18 : 0) + a.hp / a.stats.maxHp;
            const bWeight = (b.isBoss ? -0.18 : 0) + b.hp / b.stats.maxHp;
            return aWeight - bWeight;
          })[0];
        if (injuredComrade) {
          const res = executeSkill(enemy, healSkill, injuredComrade.x, injuredComrade.y, workingUnits, workingKills, workingTiles);
          workingUnits = res.nextUnits;
          workingKills = res.nextKills;
          workingTiles = res.nextTiles;
          if (endedRef.current) return;
          const skillPauseMs = Math.round(760 / battleSpeedRef.current);
          scheduleTimeout(() => stepEnemy(index + 1), skillPauseMs);
          return;
        }
      }

      // 2. Enemy SUPPORT buff/debuff check
      const supportSkill = readyEnemySkills.find((sk) => sk.type === 'SUPPORT');
      if (supportSkill) {
        const isNegSupport = Boolean(supportSkill.statusEffect && NEGATIVE_STATUS_TYPES.includes(supportSkill.statusEffect));
        const supAoe = Math.max(1, getEffectiveSkillAoeRadius(enemy, supportSkill));
        const shouldCastEnemySupport = isNegSupport
          ? workingUnits.some(
              (a) =>
                a.team === 'ALLY' &&
                a.hp > 0 &&
                manhattanDist(enemy.x, enemy.y, a.x, a.y) <= supAoe &&
                !a.statuses.some((s) => s.type === supportSkill.statusEffect)
            )
          : !enemy.statuses.some((s) => s.type === (supportSkill.statusEffect ?? 'SHIELD'));
        if (shouldCastEnemySupport) {
          const res = executeSkill(enemy, supportSkill, enemy.x, enemy.y, workingUnits, workingKills, workingTiles);
          workingUnits = res.nextUnits;
          workingKills = res.nextKills;
          workingTiles = res.nextTiles;
          if (endedRef.current) return;
          const skillPauseMs = Math.round(760 / battleSpeedRef.current);
          scheduleTimeout(() => stepEnemy(index + 1), skillPauseMs);
          return;
        }
      }

      // 3. Pick highest tactical priority Ally target
      const allies = workingUnits.filter((u) => u.team === 'ALLY' && u.hp > 0);
      if (allies.length === 0) {
        yieldAiFrame(() => stepEnemy(activeEnemies.length));
        return;
      }

      const enemyBaseEffRange = getEffectiveAttackRange(enemy, workingTiles[enemy.y]?.[enemy.x] ?? 'PLAIN');
      let bestAlly = allies[0];
      let bestScore = -99999;
      for (const a of allies) {
        const d = manhattanDist(enemy.x, enemy.y, a.x, a.y);
        const troopMult = getTroopMultiplier(enemy.troopClass, a.troopClass).mult;
        const elemMult = getElementMultiplier(enemy.element, a.element, currentWeatherRef.current, workingTiles[a.y]?.[a.x] ?? 'PLAIN').mult;
        const targetFam = TROOP_CLASSES[a.troopClass].family;
        const fragileBonus = targetFam === 'ARCHER' || targetFam === 'STRATEGIST' ? 18 : 0;
        const finishBonus = a.hp <= a.stats.maxHp * 0.4 ? 42 : (1 - a.hp / a.stats.maxHp) * 32;
        const inReachBonus = d <= enemyBaseEffRange + enemy.stats.moveRange ? 26 : 0;
        const score = troopMult * 36 + elemMult * 18 + fragileBonus + finishBonus + inReachBonus - d * 10;
        if (score > bestScore) {
          bestScore = score;
          bestAlly = a;
        }
      }

      const enemyEffRange = enemyBaseEffRange;
      const offSkills = readyEnemySkills.filter((sk) => sk.type === 'PHYSICAL' || sk.type === 'STRATAGEM');
      const maxSkillRange = offSkills.length > 0 ? Math.max(...offSkills.map((s) => s.range)) : enemyEffRange;
      const desiredRange = Math.max(enemyEffRange, maxSkillRange);
      const curDist = manhattanDist(enemy.x, enemy.y, bestAlly.x, bestAlly.y);
      const isRangedEnemy = TROOP_CLASSES[enemy.troopClass].attackRange >= 2;
      const nearestMeleeThreatDist = Math.min(
        99,
        ...allies
          .filter((a) => TROOP_CLASSES[a.troopClass].attackRange === 1)
          .map((a) => manhattanDist(enemy.x, enemy.y, a.x, a.y))
      );

      // Role-aware tactical positioning: ranged/strategist kites out of melee & holds cover; melee closes gap
      if (
        (isRangedEnemy && (curDist > desiredRange || nearestMeleeThreatDist <= 1)) ||
        (!isRangedEnemy && curDist > enemyEffRange && (offSkills.length === 0 || curDist > desiredRange))
      ) {
        const terrainCoverScore = (t: TerrainType) =>
          t === 'FORTRESS'
            ? 24
            : t === 'MOUNTAIN'
            ? 18
            : t === 'FOREST'
            ? 14
            : t === 'WATERSIDE'
            ? enemy.element === 'WATER'
              ? 12
              : 6
            : t === 'SWAMP'
            ? TROOP_CLASSES[enemy.troopClass].family === 'CAVALRY'
              ? -38
              : enemy.element === 'WATER'
              ? 2
              : -26
            : t === 'SCORCHED'
            ? enemy.hp < enemy.stats.maxHp * 0.5
              ? -42
              : -28
            : 0;

        const scorePos = (px: number, py: number) => {
          const dToTarget = manhattanDist(px, py, bestAlly.x, bestAlly.y);
          const minThreat = Math.min(
            99,
            ...allies
              .filter((a) => TROOP_CLASSES[a.troopClass].attackRange === 1)
              .map((a) => manhattanDist(px, py, a.x, a.y))
          );
          if (isRangedEnemy) {
            const canHit = dToTarget <= desiredRange && dToTarget >= 1 ? 80 : 0;
            const optimalRangeBonus = dToTarget === enemyEffRange ? 26 : dToTarget >= 2 && dToTarget <= desiredRange ? 18 : 0;
            const safeDistBonus = minThreat >= 2 ? 32 : -22;
            return canHit + optimalRangeBonus + safeDistBonus - Math.abs(dToTarget - enemyEffRange) * 8 + terrainCoverScore(workingTiles[py]?.[px] ?? 'PLAIN');
          }
          const inHitRange = dToTarget <= enemyEffRange ? 90 : 0;
          const cavBonus =
            TROOP_CLASSES[enemy.troopClass].family === 'CAVALRY'
              ? Math.min(20, manhattanDist(enemy.x, enemy.y, px, py) * 5)
              : 0;
          return inHitRange - dToTarget * 22 + cavBonus + terrainCoverScore(workingTiles[py]?.[px] ?? 'PLAIN');
        };

        let bestPos = { x: enemy.x, y: enemy.y };
        let bestPosScore = scorePos(enemy.x, enemy.y);

        const enemyReach = getReachableTiles({
          unit: enemy,
          units: workingUnits,
          tiles: workingTiles,
          cols,
          rows,
          weather: currentWeatherRef.current,
        });
        for (const key of enemyReach) {
          const [x, y] = key.split(',').map(Number);
          const sc = scorePos(x, y);
          if (sc > bestPosScore + 2) {
            bestPosScore = sc;
            bestPos = { x, y };
          }
        }
        if (bestPos.x !== enemy.x || bestPos.y !== enemy.y) {
          enemy.movedDistThisTurn = manhattanDist(enemy.x, enemy.y, bestPos.x, bestPos.y);
          enemy.x = bestPos.x;
          enemy.y = bestPos.y;
          playSfx('move');
        }
      }

      // 4. Cast offensive skill if in range, otherwise basic attack + Ally counter
      const newDist = manhattanDist(enemy.x, enemy.y, bestAlly.x, bestAlly.y);
      const castableOffSkill = offSkills
        .filter((sk) => newDist <= sk.range)
        .sort((a, b) => b.powerRatio - a.powerRatio)[0];

      let castSkillFlag = false;
      if (castableOffSkill) {
        castSkillFlag = true;
        const res = executeSkill(enemy, castableOffSkill, bestAlly.x, bestAlly.y, workingUnits, workingKills, workingTiles);
        workingUnits = res.nextUnits;
        workingKills = res.nextKills;
        workingTiles = res.nextTiles;
      } else if (newDist <= getEffectiveAttackRange(enemy, workingTiles[enemy.y]?.[enemy.x] ?? 'PLAIN')) {
        const beforeEnemyMeleeUnits = workingUnits.map((u) => ({ ...u }));
        const bestAllyForm: FormationId = bestAlly.formationId ?? formationId;
        const isEnemyMelee = TROOP_CLASSES[enemy.troopClass].attackRange === 1;
        const isEnemyCavalry = TROOP_CLASSES[enemy.troopClass].family === 'CAVALRY';

        // 대극사 전승: 적 기병 근접 피격 직전 65% 선제 반격 + 기병 돌격 가속 무효화
        if (
          isEnemyMelee &&
          isEnemyCavalry &&
          bestAlly.specialRegimentId === 'daegeuksa' &&
          bestAlly.specialRegimentHeirloomActive &&
          !bestAlly.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
        ) {
          enemy.movedDistThisTurn = 0;
          const preForecast = previewAttackDamage({
            attacker: bestAlly,
            defender: enemy,
            allUnits: workingUnits,
            bonds,
            weather: currentWeatherRef.current,
            targetTerrain: workingTiles[enemy.y]?.[enemy.x] ?? 'PLAIN',
            attackerTerrain: workingTiles[bestAlly.y]?.[bestAlly.x] ?? 'PLAIN',
            formationId: bestAllyForm,
            attackerFormationId: bestAllyForm,
            defenderFormationId: enemy.formationId ?? enemyFormationId,
            formationLevel: getDocLv(bestAllyForm),
            formationLevels,
            formationGrades,
          });
          const preMult = (bestAlly.specialRegimentLevel ?? 1) >= 10 ? 0.8 : 0.65;
          const preDmg = Math.max(10, Math.round(preForecast.estimatedDamage * preMult));
          enemy.hp = Math.max(0, enemy.hp - preDmg);
          triggerActingAnim(bestAlly.uid, getDirectionalLunge(bestAlly.x, bestAlly.y, enemy.x, enemy.y));
          triggerTroopStrikeVfx(bestAlly, enemy, true);
          triggerHitFlash(enemy.uid, true);
          spawnPopup(enemy.x, enemy.y, `대극사 선제 ↓${preDmg}`, 'CRIT');
          addLog(`[대극사 · 장극 선제 제압진] ${bestAlly.name}이(가) 적 기병 ${enemy.name}의 돌격을 선제 차단하며 ${preDmg} 피해!`, 'SYNERGY');
          if (enemy.hp === 0) {
            workingKills[bestAlly.heroId] = (workingKills[bestAlly.heroId] ?? 0) + 1;
            triggerKillExplosion(enemy.x, enemy.y, enemy.name, 'ALLY', Boolean(enemy.isBoss));
            addLog(`선제 창진으로 적 ${enemy.name} 격파!`, 'VICTORY');
          }
        }

        if (enemy.hp > 0) {
          const forecast = previewAttackDamage({
            attacker: enemy,
            defender: bestAlly,
            allUnits: workingUnits,
            bonds,
            weather: currentWeatherRef.current,
            targetTerrain: workingTiles[bestAlly.y]?.[bestAlly.x] ?? 'PLAIN',
            attackerTerrain: workingTiles[enemy.y]?.[enemy.x] ?? 'PLAIN',
            formationId: enemy.formationId ?? enemyFormationId,
            attackerFormationId: enemy.formationId ?? enemyFormationId,
            defenderFormationId: bestAllyForm,
            formationLevel: enemyFormationLv,
            formationLevels,
            formationGrades,
          });
          let dmg = forecast.estimatedDamage;
          let enemyCrit = false;
          if (forecast.estimatedCritRate > 0 && Math.random() * 100 < forecast.estimatedCritRate) {
            enemyCrit = true;
            dmg = Math.round(dmg * getBingzhouCritMultiplier(enemy, undefined, bestAlly));
          }
          playSfx(enemyCrit ? 'crit' : isEnemyMelee ? 'clash' : 'hit');
          triggerActingAnim(enemy.uid, getDirectionalLunge(enemy.x, enemy.y, bestAlly.x, bestAlly.y));
          triggerTroopStrikeVfx(enemy, bestAlly, enemyCrit);
          if (enemyCrit) {
            triggerBoardShake(true);
            triggerScreenFlash('CRIT');
            triggerCellVfx(bestAlly.x, bestAlly.y, 'GOLDEN_CROSS_SLASH', '#F5B041');
          }
          applyDamageWithSpearCover(
            bestAlly,
            dmg,
            workingUnits,
            isEnemyMelee,
            `적 ${enemy.name} → ${bestAlly.name} ${enemyCrit ? '치명 ' : ''}공격!`,
            enemyCrit ? 'CRIT' : 'WARN',
            enemy,
            workingKills
          );
          if (bestAlly.hp === 0) {
            triggerKillExplosion(bestAlly.x, bestAlly.y, bestAlly.name, 'ENEMY', false);
          }
          if (bestAlly.hp > 0 && enemy.traits.includes('fire_master') && enemy.element === 'FIRE') {
            applyStatusSafe(bestAlly, 'BURN', 2);
          }

          // 백이병 전승: 피격 시 방어력 45% 반사 & 1턴 둔화
          if (
            bestAlly.hp > 0 &&
            enemy.hp > 0 &&
            bestAlly.specialRegimentId === 'baegibyeong' &&
            bestAlly.specialRegimentHeirloomActive
          ) {
            const reflectRatio = (bestAlly.specialRegimentLevel ?? 1) >= 10 ? 0.6 : 0.45;
            const reflectDmg = Math.max(8, Math.round(bestAlly.stats.def * reflectRatio));
            enemy.hp = Math.max(0, enemy.hp - reflectDmg);
            applyStatusSafe(enemy, 'SLOW', 1);
            triggerHitFlash(enemy.uid);
            spawnPopup(enemy.x, enemy.y, `충의 반사 ↓${reflectDmg}`, 'DAMAGE');
            addLog(`[백이병 반사] ${bestAlly.name}의 수호 반탄으로 적 ${enemy.name}에게 ${reflectDmg} 피해 & 1턴 둔화!`, 'SYNERGY');
            if (enemy.hp === 0) {
              workingKills[bestAlly.heroId] = (workingKills[bestAlly.heroId] ?? 0) + 1;
              triggerKillExplosion(enemy.x, enemy.y, enemy.name, 'ALLY', Boolean(enemy.isBoss));
              addLog(`적 ${enemy.name} 격파!`, 'VICTORY');
            }
          }

          // 단양병 전승: 근접 피격 시 방어력 45%(만렙 65%) 반탄 피해 & 1턴 둔화
          if (
            bestAlly.hp > 0 &&
            enemy.hp > 0 &&
            isEnemyMelee &&
            bestAlly.specialRegimentId === 'danyang' &&
            bestAlly.specialRegimentHeirloomActive
          ) {
            const reflectRatio = (bestAlly.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL ? 0.65 : 0.45;
            const reflectDmg = Math.max(8, Math.round(bestAlly.stats.def * reflectRatio));
            enemy.hp = Math.max(0, enemy.hp - reflectDmg);
            if (enemy.hp > 0) {
              applyStatusSafe(enemy, 'SLOW', 1);
            }
            triggerHitFlash(enemy.uid);
            spawnPopup(enemy.x, enemy.y, `단양 반탄 ↓${reflectDmg}`, 'DAMAGE');
            addLog(`[단양병 반탄] ${bestAlly.name}의 대방패 반탄으로 적 ${enemy.name}에게 ${reflectDmg} 피해 & 1턴 둔화!`, 'SYNERGY');
            if (enemy.hp === 0) {
              workingKills[bestAlly.heroId] = (workingKills[bestAlly.heroId] ?? 0) + 1;
              triggerKillExplosion(enemy.x, enemy.y, enemy.name, 'ALLY', Boolean(enemy.isBoss));
              addLog(`적 ${enemy.name} 격파!`, 'VICTORY');
            }
          }

          // 현무철옹위 [현무 후방 수호갑]: 피격 시 DEF 35%(학소 전승 55%, 만렙 75%) 반탄 & SP+5/6/8 & 1턴 둔화
          if (
            bestAlly.hp > 0 &&
            enemy.hp > 0 &&
            (bestAlly.specialRegimentId === 'hyeonmu_cheolong' || unitHasSkill(bestAlly, 'reg_cheolong_boho'))
          ) {
            const isHao =
              bestAlly.specialRegimentId === 'hyeonmu_cheolong' &&
              Boolean(bestAlly.specialRegimentHeirloomActive);
            const isLv10 = (bestAlly.specialRegimentLevel ?? 1) >= MAX_REGIMENT_LEVEL;
            const reflectRatio = isHao ? (isLv10 ? 0.75 : 0.55) : 0.35;
            const spGrant = isHao ? (isLv10 ? 8 : 6) : 5;
            const reflectDmg = Math.max(8, Math.round(bestAlly.stats.def * reflectRatio));
            enemy.hp = Math.max(0, enemy.hp - reflectDmg);
            bestAlly.sp = Math.min(bestAlly.stats.maxSp, bestAlly.sp + spGrant);
            triggerHitFlash(enemy.uid);
            spawnPopup(enemy.x, enemy.y, `철옹 반탄 ↓${reflectDmg}`, 'DAMAGE');
            if (isHao && enemy.hp > 0) {
              applyStatusSafe(enemy, 'SLOW', 1, bestAlly, workingUnits);
            }
            addLog(
              `[현무철옹위 · 후방 수호 반탄] ${bestAlly.name}의 반탄으로 적 ${enemy.name}에게 ${reflectDmg} 피해 & SP+${spGrant} 회복!`,
              'SYNERGY'
            );
            if (enemy.hp === 0) {
              workingKills[bestAlly.heroId] = (workingKills[bestAlly.heroId] ?? 0) + 1;
              triggerKillExplosion(enemy.x, enemy.y, enemy.name, 'ALLY', Boolean(enemy.isBoss));
              addLog(`적 ${enemy.name} 격파!`, 'VICTORY');
            }
          }

          // 방어구 반탄: 등갑철순갑 (DEF 35%), 현황곤륜성갑 (DEF 28%), 명광황금갑 (DEF 25%)
          if (bestAlly.hp > 0 && enemy.hp > 0 && isEnemyMelee) {
            const armorReflectRatio = unitHasArmor(bestAlly, 'arm_rattan_bulwark')
              ? 0.35
              : unitHasArmor(bestAlly, 'arm_xuanhuang_sacred_plate')
              ? 0.28
              : unitHasArmor(bestAlly, 'arm_myeonggwang_plate')
              ? 0.25
              : 0;
            if (armorReflectRatio > 0) {
              const reflectDmg = Math.max(6, Math.round(bestAlly.stats.def * armorReflectRatio));
              enemy.hp = Math.max(0, enemy.hp - reflectDmg);
              triggerHitFlash(enemy.uid);
              spawnPopup(enemy.x, enemy.y, `갑주 반탄 ↓${reflectDmg}`, 'DAMAGE');
              addLog(`[갑주 반탄] ${bestAlly.name}의 갑옷 반탄으로 적 ${enemy.name}에게 ${reflectDmg} 피해!`, 'SYNERGY');
              if (enemy.hp === 0) {
                workingKills[bestAlly.heroId] = (workingKills[bestAlly.heroId] ?? 0) + 1;
                triggerKillExplosion(enemy.x, enemy.y, enemy.name, 'ALLY', Boolean(enemy.isBoss));
                addLog(`적 ${enemy.name} 격파!`, 'VICTORY');
              }
            }
          }

          const allyEffRange = getEffectiveAttackRange(bestAlly, workingTiles[bestAlly.y][bestAlly.x]);
          const isBaekmaLandMeleeCounter =
            bestAlly.specialRegimentId === 'baekma' &&
            isEnemyMelee &&
            workingTiles[bestAlly.y][bestAlly.x] !== 'RIVER';
          if (
            enemy.hp > 0 &&
            bestAlly.hp > 0 &&
            (!enemy.traits.includes('phantom_step') || isBaekmaLandMeleeCounter) &&
            !bestAlly.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
            (isBaekmaLandMeleeCounter ||
              manhattanDist(bestAlly.x, bestAlly.y, enemy.x, enemy.y) <= allyEffRange)
          ) {
            const counterForecast = previewAttackDamage({
              attacker: bestAlly,
              defender: enemy,
              allUnits: workingUnits,
              bonds,
              weather: currentWeatherRef.current,
              targetTerrain: workingTiles[enemy.y][enemy.x],
              attackerTerrain: workingTiles[bestAlly.y][bestAlly.x],
              formationId: bestAllyForm,
              attackerFormationId: bestAllyForm,
              defenderFormationId: enemy.formationId ?? enemyFormationId,
              formationLevel: getDocLv(bestAllyForm),
              formationLevels,
              formationGrades,
            });
            const isSpearVsCav =
              TROOP_CLASSES[bestAlly.troopClass].family === 'SPEAR' &&
              TROOP_CLASSES[enemy.troopClass].family === 'CAVALRY';
            const cMult = isSpearVsCav
              ? bestAlly.troopClass === 'halberdier'
                ? 1.15
                : 1.0
              : 0.52;
            const allyRegTotals = bestAlly.specialRegimentId
              ? getSpecialRegimentBonusesForLevel(bestAlly.specialRegimentId, bestAlly.specialRegimentLevel ?? 1).totals
              : {};
            const allyHorseCounterPct =
              bestAlly.horseSkillIds?.length || bestAlly.horseUnlockedSkillIds?.length
                ? getHeroHorseBonuses({
                    grade: bestAlly.horseGrade ?? 'NORMAL',
                    tier: bestAlly.horseTier,
                    exclusiveHeroId: bestAlly.horseExclusiveHeroId,
                    level: bestAlly.horseLevel ?? 1,
                    hoofLevel: bestAlly.horseHoofLevel ?? 0,
                    skillIds: bestAlly.horseSkillIds ?? [],
                    unlockedSkillIds: bestAlly.horseUnlockedSkillIds,
                    shinhaeng: bestAlly.horseShinhaeng,
                    gwanhaeng: bestAlly.horseGwanhaeng,
                  }, 0, bestAlly.heroId).counterDmgPct
                : 0;
            const isAkraeHeirloom =
              bestAlly.specialRegimentId === 'akrae_ssanggeuk' && Boolean(bestAlly.specialRegimentHeirloomActive);
            const akraeCounterBonusPct = isAkraeHeirloom ? 55 : 0;
            const hasAdjacentAllyForCounter = workingUnits.some(
              (u) => u.team === 'ALLY' && u.uid !== bestAlly.uid && u.hp > 0 && manhattanDist(u.x, u.y, bestAlly.x, bestAlly.y) <= 1
            );
            const twinSwordCounterBonusPct =
              unitHasWeapon(bestAlly, 'wpn_twin_swords') && hasAdjacentAllyForCounter ? 15 : 0;
            const treasureCounterBonusPct =
              (unitHasTreasure(bestAlly, 'gnt_mythic_qilin_gauntlet') ? 28 : 0) +
              (unitHasTreasure(bestAlly, 'gnt_bawang_gauntlet') ? 22 : 0) +
              (unitHasTreasure(bestAlly, 'gnt_qinglong_bracer') ? 25 : 0);
            const counterBonusMult =
              1 +
              ((bestAlly.stats.counterDmgPct ?? 0) +
                (allyRegTotals.counterDmgPct ?? 0) +
                allyHorseCounterPct +
                akraeCounterBonusPct +
                twinSwordCounterBonusPct +
                treasureCounterBonusPct) /
                100;
            let cDmg = Math.max(10, Math.round(counterForecast.estimatedDamage * cMult * counterBonusMult));
            let counterCrit = false;
            const isCheongjuHeirloom =
              bestAlly.specialRegimentId === 'cheongju' && Boolean(bestAlly.specialRegimentHeirloomActive);
            if ((isCheongjuHeirloom || isAkraeHeirloom) && Math.random() * 100 < counterForecast.estimatedCritRate) {
              counterCrit = true;
              cDmg = Math.round(cDmg * getBingzhouCritMultiplier(bestAlly, bestAllyForm, enemy));
            }

            enemy.hp = Math.max(0, enemy.hp - cDmg);
            if (bestAlly.hp > 0) {
              if (unitHasTreasure(bestAlly, 'gnt_mythic_qilin_gauntlet')) {
                const bracerCounterHeal = Math.max(8, Math.round(cDmg * 0.06));
                bestAlly.hp = Math.min(bestAlly.stats.maxHp, bestAlly.hp + bracerCounterHeal);
                spawnPopup(bestAlly.x, bestAlly.y, `기린 흡혈 ↑${bracerCounterHeal}`, 'HEAL');
              } else if (unitHasTreasure(bestAlly, 'gnt_qinglong_bracer')) {
                const bracerCounterHeal = Math.max(5, Math.round(cDmg * 0.05));
                bestAlly.hp = Math.min(bestAlly.stats.maxHp, bestAlly.hp + bracerCounterHeal);
                spawnPopup(bestAlly.x, bestAlly.y, `흡혼 ↑${bracerCounterHeal}`, 'HEAL');
              }
            }
            triggerActingAnim(bestAlly.uid, getDirectionalLunge(bestAlly.x, bestAlly.y, enemy.x, enemy.y));
            triggerTroopStrikeVfx(bestAlly, enemy, counterCrit);
            triggerHitFlash(enemy.uid, counterCrit);
            spawnPopup(enemy.x, enemy.y, counterCrit ? `반격 치명 -${cDmg}!` : `반격 -${cDmg}`, counterCrit ? 'CRIT' : 'DAMAGE');
            addLog(
              `${bestAlly.name}의 ${isSpearVsCav ? '기병 저지 ' : ''}${counterCrit ? '치명 ' : ''}반격! 적 ${enemy.name}에게 ${cDmg} 피해.`,
              counterCrit ? 'CRIT' : 'DAMAGE'
            );
            if (isAkraeHeirloom && enemy.hp > 0) {
              applyStatusSafe(enemy, 'MORALE_DOWN', 2);
              addLog(`[악래쌍극위 · 쌍극 반격] 적 ${enemy.name}의 사기를 꺾었습니다!`, 'SYNERGY');
            }
            if (
              bestAlly.specialRegimentId === 'yeonin_hohyo' &&
              bestAlly.specialRegimentHeirloomActive &&
              enemy.hp > 0
            ) {
              applyStatusSafe(enemy, 'MORALE_DOWN', 2);
              applyStatusSafe(enemy, 'SLOW', 1);
              addLog(`[연인호효군 · 호통 반격] 적 ${enemy.name}에게 사기 저하 & 둔화를 부여했습니다!`, 'SYNERGY');
            }
            if (isCheongjuHeirloom) {
              if (enemy.hp > 0) {
                applyStatusSafe(enemy, 'MORALE_DOWN', 2);
              }
              const healRatio = (bestAlly.specialRegimentLevel ?? 1) >= 10 ? 0.12 : 0.08;
              const healAmt = Math.max(8, Math.round(bestAlly.stats.maxHp * healRatio));
              bestAlly.hp = Math.min(bestAlly.stats.maxHp, bestAlly.hp + healAmt);
              spawnPopup(bestAlly.x, bestAlly.y, `청주 회복 ↑${healAmt}`, 'HEAL');
              addLog(`[청주군 · 철벽 반격진] 적 사기 저하 & ${bestAlly.name} 병력 ${healAmt} 회복!`, 'SYNERGY');
            }
            if (enemy.hp === 0) {
              workingKills[bestAlly.heroId] = (workingKills[bestAlly.heroId] ?? 0) + 1;
              triggerKillExplosion(enemy.x, enemy.y, enemy.name, 'ALLY', Boolean(enemy.isBoss));
              addLog(`적 ${enemy.name} 격파!`, 'VICTORY');
            }
          }
        }
        recordContributionDiff(beforeEnemyMeleeUnits, workingUnits, enemy, bestAlly);
      }

      setKillTracker(workingKills);
      setUnits([...workingUnits]);
      if (endedRef.current || checkBattleEnd(workingUnits, workingKills, turn)) return;

      const nextPauseMs = castSkillFlag ? Math.round(760 / battleSpeedRef.current) : delayMs;
      scheduleTimeout(() => stepEnemy(index + 1), nextPauseMs);
    };

    scheduleTimeout(() => stepEnemy(0), delayMs);
  };

  // End Ally Turn -> Run Enemy AI Phase
  const handleEndAllyPhase = () => {
    if (endedRef.current || phase !== 'ALLY' || autoRunning) return;
    runEnemyAiPhase(units, killTracker);
  };

  // Auto-Command Remaining Ready Allies
  const handleAutoAllyTurn = () => {
    if (endedRef.current || phase !== 'ALLY' || autoRunning) return;
    setAutoRunning(true);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
    setRingUnitUid(null);
    setShowRingSkills(false);
    setCantoUnitUid(null);
    setUndoMove(null);

    let simUnits = units.map((u) => ({ ...u }));
    let simKills = { ...killTracker };
    let simTiles = tiles.map((r) => [...r]);
    const delayMs = Math.round(300 / battleSpeedRef.current);

    const readyAllies = simUnits.filter(
      (u) =>
        u.team === 'ALLY' &&
        u.hp > 0 &&
        !u.hasActed &&
        !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION')
    );

    const stepAlly = (idx: number) => {
      if (endedRef.current) return;
      if (idx >= readyAllies.length) {
        setUnits(simUnits);
        setKillTracker(simKills);
        if (!endedRef.current && !checkBattleEnd(simUnits, simKills, turn)) {
          scheduleTimeout(() => runEnemyAiPhase(simUnits, simKills), delayMs);
        }
        return;
      }

      const allyStub = readyAllies[idx];
      const ally = simUnits.find((u) => u.uid === allyStub.uid);
      if (!ally || ally.hp <= 0 || ally.hasActed) {
        yieldAiFrame(() => stepAlly(idx + 1));
        return;
      }

      const enemies = simUnits.filter((u) => u.team === 'ENEMY' && u.hp > 0);
      if (enemies.length === 0) {
        yieldAiFrame(() => stepAlly(readyAllies.length));
        return;
      }

      setSelectedUid(ally.uid);

      const allyAllSkillIds = [
        ...(isMasterEligibleHero(ally.heroId) ? [getMasterSkillMeta(ally.heroId).id] : []),
        ally.signatureSkillId,
        ...ally.equippedSkillIds,
        ...getHeroSpecialRegimentSkillIds(ally.specialRegimentId, ally.heroId),
        ...getHeroStrategicFlagSkillIds(ally.strategicFlagId),
        ...getUnitAllTreasureSkillIds(ally),
      ];

      // Check heal skill first if hurt or debuffed ally is nearby
      const healSk = allyAllSkillIds
        .map((sid) => SKILLS[sid] ?? HORSE_COMBAT_SKILLS[sid])
        .find((sk): sk is SkillDef => {
          if (!sk || sk.isPassive || sk.type !== 'HEAL') return false;
          const lv = ally.skillLevels[sk.id] ?? 1;
          return (ally.cooldowns[sk.id] ?? 0) === 0 && ally.sp >= getSkillEffectiveSpCost(sk, lv);
        });
      const healPct = autoDoctrine === 'AGGRESSIVE' ? 35 : autoDoctrine === 'DEFENSIVE' ? 78 : 58;
      if (healSk) {
        const isCleanseHeal = FULL_CLEANSE_SKILL_IDS.has(healSk.id) || SINGLE_CLEANSE_SKILL_IDS.has(healSk.id);
        const injured = simUnits.find(
          (u) =>
            u.team === 'ALLY' &&
            u.hp > 0 &&
            (isHpAtOrBelowPct(u.hp, u.stats.maxHp, healPct) ||
              (isCleanseHeal &&
                u.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type)) &&
                isHpAtOrBelowPct(u.hp, u.stats.maxHp, 90))) &&
            manhattanDist(ally.x, ally.y, u.x, u.y) <= healSk.range
        );
        if (injured) {
          const res = executeSkill(ally, healSk, injured.x, injured.y, simUnits, simKills, simTiles);
          simUnits = res.nextUnits;
          simKills = res.nextKills;
          simTiles = res.nextTiles;
          if (endedRef.current) return;
          const skillPauseMs = Math.round(760 / battleSpeedRef.current);
          scheduleTimeout(() => stepAlly(idx + 1), skillPauseMs);
          return;
        }
      }

      const supportSk = allyAllSkillIds
        .map((sid) => SKILLS[sid] ?? HORSE_COMBAT_SKILLS[sid])
        .find((sk): sk is SkillDef => {
          if (!sk || sk.isPassive || sk.type !== 'SUPPORT') return false;
          const lv = ally.skillLevels[sk.id] ?? 1;
          return (ally.cooldowns[sk.id] ?? 0) === 0 && ally.sp >= getSkillEffectiveSpCost(sk, lv);
        });
      const supportHpThreshold = autoDoctrine === 'DEFENSIVE' ? 0.92 : autoDoctrine === 'AGGRESSIVE' ? 0.45 : 0.72;
      const isNegAllySupport = Boolean(supportSk?.statusEffect && NEGATIVE_STATUS_TYPES.includes(supportSk.statusEffect));
      const shouldCastAutoSupport = Boolean(
        supportSk &&
          (isNegAllySupport
            ? simUnits.some(
                (e) =>
                  e.team === 'ENEMY' &&
                  e.hp > 0 &&
                  manhattanDist(ally.x, ally.y, e.x, e.y) <= Math.max(1, getEffectiveSkillAoeRadius(ally, supportSk)) &&
                  !e.statuses.some((s) => s.type === supportSk.statusEffect)
              )
            : (supportSk.id === 'hlm_clear_mind' && ally.statuses.some((s) => NEGATIVE_STATUS_TYPES.includes(s.type))) ||
              (ally.hp <= ally.stats.maxHp * supportHpThreshold &&
                !ally.statuses.some((s) => s.type === (supportSk.statusEffect ?? 'SHIELD'))))
      );
      if (supportSk && shouldCastAutoSupport) {
        const res = executeSkill(ally, supportSk, ally.x, ally.y, simUnits, simKills, simTiles);
        simUnits = res.nextUnits;
        simKills = res.nextKills;
        simTiles = res.nextTiles;
        if (endedRef.current) return;
        const skillPauseMs = Math.round(760 / battleSpeedRef.current);
        scheduleTimeout(() => stepAlly(idx + 1), skillPauseMs);
        return;
      }

      // Pick highest priority enemy modulated by autoDoctrine
      let bestTarget = enemies[0];
      let bestScore = -9999;
      for (const e of enemies) {
        const d = manhattanDist(ally.x, ally.y, e.x, e.y);
        const tm = getTroopMultiplier(ally.troopClass, e.troopClass).mult;
        const lowHpWeight = autoDoctrine === 'AGGRESSIVE' ? 45 : 30;
        const bossBonus = autoDoctrine === 'AGGRESSIVE' && e.isBoss ? 18 : 0;
        const distPenalty = autoDoctrine === 'AGGRESSIVE' ? d * 7 : autoDoctrine === 'DEFENSIVE' ? d * 13 : d * 10;
        const sc = tm * 45 - distPenalty + (1 - e.hp / e.stats.maxHp) * lowHpWeight + bossBonus;
        if (sc > bestScore) {
          bestScore = sc;
          bestTarget = e;
        }
      }

      // Move closer if needed using real terrain & blocking BFS
      const curEffRange = getEffectiveAttackRange(ally, simTiles[ally.y][ally.x]);
      const curDist = manhattanDist(ally.x, ally.y, bestTarget.x, bestTarget.y);
      if (curDist > curEffRange && !ally.hasMoved) {
        let bestPos = { x: ally.x, y: ally.y };
        let bestD = curDist;
        const allyReach = getReachableTiles({
          unit: ally,
          units: simUnits,
          tiles: simTiles,
          cols,
          rows,
          weather: currentWeatherRef.current,
        });
        for (const key of allyReach) {
          const [x, y] = key.split(',').map(Number);
          const dToEnemy = manhattanDist(x, y, bestTarget.x, bestTarget.y);
          if (dToEnemy >= curEffRange && dToEnemy < bestD) {
            bestD = dToEnemy;
            bestPos = { x, y };
          } else if (dToEnemy === curEffRange && bestD > curEffRange) {
            bestD = dToEnemy;
            bestPos = { x, y };
          }
        }
        if (bestPos.x !== ally.x || bestPos.y !== ally.y) {
          ally.movedDistThisTurn = manhattanDist(ally.x, ally.y, bestPos.x, bestPos.y);
          ally.x = bestPos.x;
          ally.y = bestPos.y;
          ally.hasMoved = true;
          playSfx('move');
        }
      }

      const distAfterMove = manhattanDist(ally.x, ally.y, bestTarget.x, bestTarget.y);
      const allySkills = allyAllSkillIds
        .map((sid) => SKILLS[sid] ?? HORSE_COMBAT_SKILLS[sid])
        .filter((sk): sk is SkillDef => {
          if (!sk || sk.isPassive || (sk.type !== 'PHYSICAL' && sk.type !== 'STRATAGEM')) return false;
          const lv = ally.skillLevels[sk.id] ?? 1;
          if ((ally.cooldowns[sk.id] ?? 0) !== 0 || ally.sp < getSkillEffectiveSpCost(sk, lv)) return false;
          const condCheck = canCastConditionalMasterSkill(ally, sk, simUnits);
          if (!condCheck.ok) return false;
          if (sk.id === GUOJIA_MASTER_SKILL_META.id && condCheck.evaluation?.recommendedTarget) {
            return manhattanDist(ally.x, ally.y, condCheck.evaluation.recommendedTarget.x, condCheck.evaluation.recommendedTarget.y) <= sk.range;
          }
          if (distAfterMove > sk.range) return false;
          return true;
        });

      const newEffRange = getEffectiveAttackRange(ally, simTiles[ally.y]?.[ally.x] ?? 'PLAIN');

      let castSkillFlag = false;
      if (allySkills.length > 0) {
        castSkillFlag = true;
        const rankedSkills = [...allySkills].sort(
          (a, b) => (b.powerRatio * 100 + b.aoeRadius * 20) - (a.powerRatio * 100 + a.aoeRadius * 20)
        );
        const chosenSkill = rankedSkills[0];
        let castTx = bestTarget.x;
        let castTy = bestTarget.y;
        if (chosenSkill.id === GUOJIA_MASTER_SKILL_META.id) {
          const condEval = evaluateGuojiaMasterTacticCondition(ally, simUnits, chosenSkill.id);
          if (condEval.recommendedTarget) {
            castTx = condEval.recommendedTarget.x;
            castTy = condEval.recommendedTarget.y;
          }
        }
        const res = executeSkill(ally, chosenSkill, castTx, castTy, simUnits, simKills, simTiles);
        simUnits = res.nextUnits;
        simKills = res.nextKills;
        simTiles = res.nextTiles;
      } else if (distAfterMove <= newEffRange) {
        const res = executeBasicAttack(ally, bestTarget, simUnits, simKills);
        simUnits = res.nextUnits;
        simKills = res.nextKills;
      } else {
        ally.hasActed = true;
        ally.hasMoved = true;
        ally.isGuarding = true;
        ally.sp = Math.min(ally.stats.maxSp, ally.sp + 20);
        addLog(`${ally.name} 전진 후 방어 대기 (기력 +20).`, 'INFO');
        setUnits([...simUnits]);
      }

      if (endedRef.current || checkBattleEnd(simUnits, simKills, turn)) return;

      const nextPauseMs = castSkillFlag ? Math.round(760 / battleSpeedRef.current) : delayMs;
      scheduleTimeout(() => stepAlly(idx + 1), nextPauseMs);
    };

    scheduleTimeout(() => stepAlly(0), Math.round(180 / battleSpeedRef.current));
  };

  latestAutoTurnRef.current = handleAutoAllyTurn;

  // Continuous auto-battle driver across turns
  useEffect(() => {
    if (continuousAuto && !endedRef.current && phase === 'ALLY' && !autoRunning && !summary) {
      const tId = window.setTimeout(() => {
        latestAutoTurnRef.current();
      }, 220);
      return () => window.clearTimeout(tId);
    }
  }, [continuousAuto, phase, autoRunning, summary]);

  const clearBoardSelection = () => {
    setSelectedUid(null);
    setFocusedUnitUid(null);
    setRingUnitUid(null);
    setShowRingSkills(false);
    setInspectedEnemyUid(null);
    setActionMode({ kind: 'MOVE_OR_ATTACK' });
  };

  // Click handler on Grid Cell
  const handleCellClick = (x: number, y: number) => {
    setPinnedTileCoords({ x, y });
    const unitHere = units.find((u) => u.hp > 0 && u.x === x && u.y === y);

    if (unitHere && (phase !== 'ALLY' || autoRunning || endedRef.current)) {
      playSfx('select');
      if (focusedUnitUid === unitHere.uid || inspectedEnemyUid === unitHere.uid) {
        setFocusedUnitUid(null);
        setInspectedEnemyUid(null);
      } else {
        setFocusedUnitUid(unitHere.uid);
        setInspectedEnemyUid(unitHere.team === 'ENEMY' ? unitHere.uid : null);
      }
      return;
    }

    if (endedRef.current || phase !== 'ALLY' || autoRunning) return;

    if (actionMode.kind === 'COMMANDER_TACTIC') {
      executeCommanderTactic(actionMode.tacticId, x, y);
      return;
    }

    if (actionMode.kind === 'SKILL' && selectedUnit) {
      if (isSelectedIncapacitated) {
        setActionMode({ kind: 'MOVE_OR_ATTACK' });
        return;
      }
      const condCheck = canCastConditionalMasterSkill(selectedUnit, actionMode.skill, units);
      if (!condCheck.ok) {
        addLog(`[조건 미충족] ${condCheck.reason ?? '전술 조건을 충족해야 사용할 수 있습니다.'}`, 'WARN');
        setActionMode({ kind: 'MOVE_OR_ATTACK' });
        return;
      }
      const dist = manhattanDist(selectedUnit.x, selectedUnit.y, x, y);
      if (dist <= actionMode.skill.range) {
        setRingUnitUid(null);
        setShowRingSkills(false);
        executeSkill(selectedUnit, actionMode.skill, x, y);
        return;
      }
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      return;
    }

    if (unitHere && unitHere.team === 'ALLY') {
      playSfx('select');
      if (ringUnitUid === unitHere.uid) {
        clearBoardSelection();
        return;
      }
      setSelectedUid(unitHere.uid);
      setFocusedUnitUid(unitHere.uid);
      setInspectedEnemyUid(null);
      setRingUnitUid(unitHere.uid);
      setShowRingSkills(false);
      setActionMode({ kind: 'MOVE_OR_ATTACK' });
      return;
    }

    if (unitHere && unitHere.team === 'ENEMY') {
      playSfx('select');
      if (
        inspectedEnemyUid === unitHere.uid ||
        ringUnitUid === unitHere.uid ||
        focusedUnitUid === unitHere.uid
      ) {
        clearBoardSelection();
        return;
      }
      setFocusedUnitUid(unitHere.uid);
      setInspectedEnemyUid(unitHere.uid);
      setRingUnitUid(unitHere.uid);
      setShowRingSkills(false);
      return;
    }

    if (!unitHere && selectedUnit && reachableTiles.has(`${x},${y}`)) {
      moveSelectedUnitTo(x, y);
      return;
    }

    clearBoardSelection();
  };

  const handleCellClickRef = useRef(handleCellClick);
  handleCellClickRef.current = handleCellClick;
  const autoRunningRef = useRef(autoRunning);
  autoRunningRef.current = autoRunning;
  const stableCellClick = useCallback((x: number, y: number) => {
    handleCellClickRef.current(x, y);
  }, []);
  const stableCellHover = useCallback((x: number, y: number) => {
    if (!autoRunningRef.current) {
      setHoveredCell((prev) => (prev && prev.x === x && prev.y === y ? prev : { x, y }));
    }
  }, []);
  const stableCellLeave = useCallback(() => {
    setHoveredCell((prev) => (prev === null ? prev : null));
  }, []);

  const ringUnitSkills: SkillDef[] = useMemo(() => {
    if (!ringUnit) return [];
    const ids = [
      ...(isMasterEligibleHero(ringUnit.heroId) ? [getMasterSkillMeta(ringUnit.heroId).id] : []),
      ringUnit.signatureSkillId,
      ...ringUnit.equippedSkillIds,
      ...getHeroSpecialRegimentSkillIds(ringUnit.specialRegimentId, ringUnit.heroId),
      ...getHeroStrategicFlagSkillIds(ringUnit.strategicFlagId),
      ...getUnitAllTreasureSkillIds(ringUnit),
    ];
    return [...new Set(ids)]
      .map((id) => SKILLS[id] ?? HORSE_COMBAT_SKILLS[id])
      .filter((sk): sk is SkillDef => Boolean(sk) && !sk.isPassive);
  }, [ringUnit]);

  const infoUnitSkills: SkillDef[] = useMemo(() => {
    if (!infoUnit) return [];
    const ids = [
      ...(isMasterEligibleHero(infoUnit.heroId) ? [getMasterSkillMeta(infoUnit.heroId).id] : []),
      infoUnit.signatureSkillId,
      ...infoUnit.equippedSkillIds,
      ...getHeroSpecialRegimentSkillIds(infoUnit.specialRegimentId, infoUnit.heroId),
      ...getHeroStrategicFlagSkillIds(infoUnit.strategicFlagId),
      ...getUnitAllTreasureSkillIds(infoUnit),
    ];
    return [...new Set(ids)].map((id) => SKILLS[id] ?? HORSE_COMBAT_SKILLS[id]).filter(Boolean);
  }, [infoUnit]);

  const aliveUnitByCoord = useMemo(() => {
    const map = new Map<string, BattleUnit>();
    for (const u of units) {
      if (u.hp > 0) map.set(`${u.x},${u.y}`, u);
    }
    return map;
  }, [units]);

  const unitTerrainModByUid = useMemo(() => {
    const map = new Map<string, UnitTerrainModifiers>();
    for (const u of units) {
      if (u.hp > 0) {
        const t = tiles[u.y]?.[u.x] ?? 'PLAIN';
        map.set(u.uid, getUnitTerrainModifiers(u, t, currentWeather));
      }
    }
    return map;
  }, [units, tiles, currentWeather]);

  const cellVfxByCoord = useMemo(() => {
    const map = new Map<string, CellVfx[]>();
    for (const v of cellVfx) {
      const k = `${v.x},${v.y}`;
      const list = map.get(k);
      if (list) list.push(v);
      else map.set(k, [v]);
    }
    return map;
  }, [cellVfx]);

  const popupsByCoord = useMemo(() => {
    const map = new Map<string, FloatingPopup[]>();
    for (const p of floatingPopups) {
      const k = `${p.x},${p.y}`;
      const list = map.get(k);
      if (list) list.push(p);
      else map.set(k, [p]);
    }
    return map;
  }, [floatingPopups]);

  const selectedUnitEffRange = useMemo(
    () => (selectedUnit ? getEffectiveAttackRange(selectedUnit, tiles[selectedUnit.y]?.[selectedUnit.x] ?? 'PLAIN') : 1),
    [selectedUnit, tiles]
  );

  const canUndoSelectedMove = Boolean(
    phase === 'ALLY' &&
      !autoRunning &&
      undoMove &&
      selectedUnit &&
      undoMove.uid === selectedUnit.uid &&
      !selectedUnit.hasActed
  );

  // AoE preview helper for hovered cell
  const activeAoeRadius =
    actionMode.kind === 'COMMANDER_TACTIC'
      ? actionMode.tacticId === 'CMD_CHAIN_FIRE'
        ? 0
        : 1
      : actionMode.kind === 'SKILL'
      ? selectedUnit
        ? getEffectiveSkillAoeRadius(selectedUnit, actionMode.skill)
        : actionMode.skill.aoeRadius
      : 0;
  const activeCastRange =
    actionMode.kind === 'COMMANDER_TACTIC'
      ? 99
      : actionMode.kind === 'SKILL'
      ? actionMode.skill.range
      : 0;
  const isHoverCellValidTarget = Boolean(
    hoveredCell &&
      (actionMode.kind === 'COMMANDER_TACTIC' ||
        (selectedUnit &&
          actionMode.kind === 'SKILL' &&
          manhattanDist(selectedUnit.x, selectedUnit.y, hoveredCell.x, hoveredCell.y) <= activeCastRange))
  );

  // Derived metadata for Screenshot 6 Modal (무장 정보)
  const infoUnitCore = useMemo(() => {
    if (!infoUnit) return null;
    if (infoUnit.team === 'ALLY' && roster[infoUnit.heroId]) {
      const hero = roster[infoUnit.heroId];
      const slotRow = formationSlots.find((s) => s.heroId === hero.id)?.row ?? infoUnit.row;
      const uForm: FormationId = hero.formationId ?? formationId;
      return {
        hero,
        tpl: HERO_TEMPLATES[hero.id],
        calc: calculateHeroCoreAndDerived(hero, inventory, buildings, {
          formationId: uForm,
          formationLevel: getDocLv(uForm),
          formationGrades,
          row: slotRow,
          collectionBonuses: colEval.bonuses,
          squadCritBonus: squadSynergyTotals.crit,
          squadAtkPct: squadSynergyTotals.atkPct,
          squadMagPct: squadSynergyTotals.magPct,
          squadDefPct: squadSynergyTotals.defPct,
          squadHpPct: squadSynergyTotals.hpPct,
          roster,
          bonds,
          deployedIds: activeHeroIds,
          activeCitadelEdicts,
          specialRegiments,
          strategicFlags,
          warArts,
          commandSeals,
          masterTreasures,
          equippedMasterTreasures,
          masterEmblems,
          specialTalismans,
          sacredRelics,
          readinessStanceId: citadelReadinessStance,
          horses,
          citadelGovernance,
          rpgTraitLevels,
          heroStatShopLevels,
          familyUnionBonuses,
          unifiedCollectionBonuses,
          trainingBattlefieldBuffId: mission.trainingBattlefieldBuffId,
          activeTrainingSupplyId: activeTrainingSupplyId ?? undefined,
          formationWeaponLevels,
          formationWeaponGeuksal,
          diplomacyBonuses,
          expeditionRationMode,
          food,
          threeExcellencies,
          formationDoctrineStates,
          battleScope,
          trainingGlobalUnlocks,
          unlockedFormations,
          formationLevels,
          nationalPolicyId,
          nationalMilitary,
          paladinSanctuary,
          petBonuses: activePetBonuses,
          jinhaeChangryongUpgraded,
        }),
      };
    }
    return null;
  }, [infoUnit, roster, formationSlots, formationId, formationGrades, inventory, buildings, colEval.bonuses, squadSynergyTotals, bonds, activeHeroIds, activeCitadelEdicts, specialRegiments, strategicFlags, warArts, commandSeals, masterTreasures, equippedMasterTreasures, masterEmblems, specialTalismans, sacredRelics, citadelReadinessStance, horses, citadelGovernance, rpgTraitLevels, heroStatShopLevels, familyUnionBonuses, mission.trainingBattlefieldBuffId, activeTrainingSupplyId, formationWeaponLevels, formationWeaponGeuksal, diplomacyBonuses, expeditionRationMode, food, threeExcellencies, formationDoctrineStates, battleScope, trainingGlobalUnlocks, unlockedFormations, formationLevels, nationalPolicyId, nationalMilitary, paladinSanctuary, activePetBonuses, jinhaeChangryongUpgraded]);

  const infoUnitAvgAffinity = useMemo(() => {
    if (!infoUnit) return 0;
    if (infoUnit.team !== 'ALLY') return 0;
    const related = Object.values(bonds).filter((b) => b.heroes.includes(infoUnit.heroId));
    if (related.length === 0) return roster[infoUnit.heroId]?.affection ?? 0;
    const maxAff = Math.max(...related.map((b) => Math.round((b.affinity / 300) * 100)));
    return Math.max(maxAff, roster[infoUnit.heroId]?.affection ?? 0);
  }, [infoUnit, bonds, roster]);

  // Live hovered enemy combat forecast when an ally can attack (includes full coop/assist/counter transparency)
  const hoveredCombatForecast = useMemo(() => {
    if (
      phase !== 'ALLY' ||
      autoRunning ||
      !selectedUnit ||
      selectedUnit.hasActed ||
      isSelectedIncapacitated ||
      actionMode.kind !== 'MOVE_OR_ATTACK' ||
      !hoveredCell
    ) {
      return null;
    }
    const target = units.find(
      (u) => u.hp > 0 && u.team === 'ENEMY' && u.x === hoveredCell.x && u.y === hoveredCell.y
    );
    if (!target) return null;
    const effRange = getEffectiveAttackRange(selectedUnit, tiles[selectedUnit.y]?.[selectedUnit.x] ?? 'PLAIN');
    if (manhattanDist(selectedUnit.x, selectedUnit.y, target.x, target.y) > effRange) return null;
    const attForm: FormationId = selectedUnit.formationId ?? formationId;
    const preview = previewAttackDamage({
      attacker: selectedUnit,
      defender: target,
      allUnits: units,
      bonds,
      weather: currentWeather,
      targetTerrain: tiles[target.y]?.[target.x] ?? 'PLAIN',
      attackerTerrain: tiles[selectedUnit.y]?.[selectedUnit.x] ?? 'PLAIN',
      formationId: attForm,
      attackerFormationId: attForm,
      defenderFormationId: target.formationId ?? enemyFormationId,
      formationLevel: getDocLv(attForm),
      formationLevels,
      formationGrades,
    });
    const tacticalContext = getBattleTacticalContext({
      unit: selectedUnit,
      defender: target,
      allUnits: units,
      tiles,
      bonds,
      weather: currentWeather,
      formationId: attForm,
      enemyFormationId: target.formationId ?? enemyFormationId,
      formationLevel: getDocLv(attForm),
      formationLevels,
      primaryEstimatedDamage: preview.estimatedDamage,
    });
    const effectiveDirectDmg = preview.estimatedDamage;
    const relScore =
      (preview.elementRelation === 'ADVANTAGE' ? 1 : preview.elementRelation === 'DISADVANTAGE' ? -1 : 0) +
      (preview.troopRelation === 'ADVANTAGE' ? 1 : preview.troopRelation === 'DISADVANTAGE' ? -1 : 0);
    return {
      attackerUid: selectedUnit.uid,
      attackerName: selectedUnit.name,
      targetUid: target.uid,
      targetName: target.name,
      targetHp: target.hp,
      estimatedDamage: effectiveDirectDmg,
      estimatedCritRate: preview.estimatedCritRate,
      isLethal: effectiveDirectDmg >= target.hp,
      advantage: relScore > 0 ? '유리' : relScore < 0 ? '불리' : '대등',
      momentumPct: preview.momentumPct,
      cavalryIntercepted: preview.cavalryIntercepted,
      hasRivalryBonus: preview.hasRivalryBonus,
      coop: tacticalContext,
    };
  }, [
    phase,
    autoRunning,
    selectedUnit,
    isSelectedIncapacitated,
    actionMode.kind,
    hoveredCell,
    units,
    tiles,
    formationId,
    bonds,
    currentWeather,
    enemyFormationId,
    formationLevels,
    formationGrades,
    turn,
  ]);

  // Live hovered skill / combo AoE forecast
  const hoveredSkillForecast = useMemo(() => {
    const isSelfOnlySkill = actionMode.kind === 'SKILL' && actionMode.skill.range === 0;
    if (
      phase !== 'ALLY' ||
      autoRunning ||
      !selectedUnit ||
      selectedUnit.hasActed ||
      isSelectedIncapacitated ||
      actionMode.kind === 'MOVE_OR_ATTACK' ||
      (!isSelfOnlySkill && (!hoveredCell || !isHoverCellValidTarget))
    ) {
      return null;
    }
    const tx = isSelfOnlySkill ? selectedUnit.x : hoveredCell!.x;
    const ty = isSelfOnlySkill ? selectedUnit.y : hoveredCell!.y;
    const attForm: FormationId = selectedUnit.formationId ?? formationId;
    const attackerTerrain = tiles[selectedUnit.y]?.[selectedUnit.x] ?? 'PLAIN';

    if (actionMode.kind === 'COMMANDER_TACTIC') {
      const tacticDef = COMMANDER_TACTICS.find((t) => t.id === actionMode.tacticId);
      const isAllyTactic = tacticDef?.targetTeam === 'ALLY';
      const targets = units.filter(
        (u) =>
          u.team === (isAllyTactic ? 'ALLY' : 'ENEMY') &&
          u.hp > 0 &&
          Math.abs(u.x - tx) <= 1 &&
          Math.abs(u.y - ty) <= 1
      );
      return {
        skillName: tacticDef?.name ?? '군주 책략',
        kind: isAllyTactic ? ('HEAL' as const) : ('OFFENSE' as const),
        targetCount: targets.length,
        primaryName: targets[0]?.name ?? '지정 3×3 지대',
        estimatedTotal:
          actionMode.tacticId === 'CMD_THUNDER_STRIKE'
            ? targets.length * 225
            : actionMode.tacticId === 'CMD_CHAIN_FIRE'
            ? 145
            : actionMode.tacticId === 'CMD_TACTICAL_RAIN'
            ? targets.reduce((s, u) => s + Math.round(u.stats.maxHp * 0.2), 0)
            : 0,
        maxCritRate: 0,
        lethalCount: 0,
      };
    }

    const sk = actionMode.skill;
    const skLv = selectedUnit.skillLevels[sk.id] ?? 1;
    const effSkAoe = getEffectiveSkillAoeRadius(selectedUnit, sk, attForm);
    if (sk.type === 'HEAL') {
      const alliesHit = units.filter(
        (u) => u.team === 'ALLY' && u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= effSkAoe
      );
      if (alliesHit.length === 0) return null;
      const scaleMult = getSkillPowerMultiplier(skLv, sk);
      const weaponHealMult = getWeaponHealBonusMult(selectedUnit);
      const castleHealMult = 1 + (castleBuffs.healBonusPct ?? 0) / 100;
      const weatherHealMult = getWeatherHealMultiplier(currentWeather);
      const totalHeal = alliesHit.reduce((acc, _ally) => {
        const h = Math.round((selectedUnit.stats.mag * sk.powerRatio * scaleMult * 0.9 + 45) * weaponHealMult * castleHealMult * weatherHealMult);
        return acc + h;
      }, 0);
      return {
        skillName: getSkillDisplayName(sk, skLv),
        kind: 'HEAL' as const,
        targetCount: alliesHit.length,
        primaryName: alliesHit[0].name,
        estimatedTotal: totalHeal,
        maxCritRate: 0,
        lethalCount: 0,
      };
    }

    if (sk.type === 'SUPPORT') {
      const isNegSupport = Boolean(sk.statusEffect && NEGATIVE_STATUS_TYPES.includes(sk.statusEffect));
      const targetsHit = isNegSupport
        ? units.filter(
            (u) => u.team === 'ENEMY' && u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= Math.max(1, effSkAoe)
          )
        : units.filter(
            (u) => u.team === 'ALLY' && u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= effSkAoe
          );
      return {
        skillName: sk.name,
        kind: 'SUPPORT' as const,
        targetCount: targetsHit.length,
        primaryName: targetsHit[0]?.name ?? selectedUnit.name,
        estimatedTotal: 0,
        maxCritRate: 0,
        lethalCount: 0,
      };
    }

    const enemiesHit = units.filter(
      (u) => u.team === 'ENEMY' && u.hp > 0 && manhattanDist(u.x, u.y, tx, ty) <= effSkAoe
    );
    if (enemiesHit.length === 0) return null;

    let totalDmg = 0;
    let maxCrit = 0;
    let lethalCount = 0;
    enemiesHit.forEach((enemy) => {
      const preview = previewAttackDamage({
        attacker: selectedUnit,
        defender: enemy,
        allUnits: units,
        bonds,
        weather: currentWeather,
        targetTerrain: tiles[enemy.y]?.[enemy.x] ?? 'PLAIN',
        attackerTerrain,
        skill: sk,
        formationId: attForm,
        attackerFormationId: attForm,
        defenderFormationId: enemy.formationId ?? enemyFormationId,
        formationLevel: getDocLv(attForm),
        formationLevels,
        formationGrades,
      });
      const aoeBalanceMult = getAoeDamageBalanceMultiplier(sk, enemy.x, enemy.y, tx, ty);
      const dmg = Math.max(
        8,
        Math.round(
          (castleBuffs.skillDmgPct > 0
            ? preview.estimatedDamage * (1 + castleBuffs.skillDmgPct / 100)
            : preview.estimatedDamage) * aoeBalanceMult
        )
      );
      totalDmg += dmg;
      if (preview.estimatedCritRate > maxCrit) maxCrit = preview.estimatedCritRate;
      if (dmg >= enemy.hp) lethalCount += 1;
    });
    return {
      skillName: sk.name,
      kind: 'OFFENSE' as const,
      targetCount: enemiesHit.length,
      primaryName: enemiesHit[0].name,
      estimatedTotal: totalDmg,
      maxCritRate: maxCrit,
      lethalCount,
    };
  }, [
    phase,
    autoRunning,
    selectedUnit,
    hoveredCell,
    isHoverCellValidTarget,
    actionMode,
    units,
    tiles,
    formationId,
    bonds,
    currentWeather,
    enemyFormationId,
    formationLevels,
    formationGrades,
    castleBuffs.skillDmgPct,
  ]);

  // Inspected enemy attack/threat envelope & global threat overlay
  const inspectedEnemy = useMemo(
    () => units.find((u) => u.uid === inspectedEnemyUid && u.team === 'ENEMY' && u.hp > 0) ?? null,
    [units, inspectedEnemyUid]
  );

  const inspectedEnemyEnvelope = useMemo<UnitThreatEnvelope | null>(() => {
    if (!inspectedEnemy) return null;
    return getUnitThreatEnvelope({
      unit: inspectedEnemy,
      units,
      tiles,
      cols,
      rows,
      weather: currentWeather,
    });
  }, [inspectedEnemy, units, tiles, cols, rows, currentWeather]);

  const allEnemyThreat = useMemo(() => {
    if (!showAllEnemyThreat) return null;
    return getAllEnemyThreatTiles({ units, tiles, cols, rows, weather: currentWeather });
  }, [showAllEnemyThreat, units, tiles, cols, rows, currentWeather]);

  const comparedEnemyFormationId: FormationId = inspectedEnemy?.formationId ?? enemyFormationId;
  const formationMatchup = useMemo(
    () => getFormationMatchup(selectedUnit?.formationId ?? formationId, comparedEnemyFormationId),
    [selectedUnit, formationId, comparedEnemyFormationId]
  );

  const activeTileCoords = pinnedTileCoords
    ? pinnedTileCoords
    : hoveredCell
    ? hoveredCell
    : inspectedEnemy
    ? { x: inspectedEnemy.x, y: inspectedEnemy.y }
    : selectedUnit
    ? { x: selectedUnit.x, y: selectedUnit.y }
    : { x: 0, y: 0 };
  const activeTileTerrain = tiles[activeTileCoords.y]?.[activeTileCoords.x] ?? 'PLAIN';
  const activeTileInfo = TERRAIN_INFO[activeTileTerrain];
  const activeTileUnit = aliveUnitByCoord.get(`${activeTileCoords.x},${activeTileCoords.y}`) ?? null;
  const activeTileUnitMod = useMemo(
    () => (activeTileUnit ? getUnitTerrainModifiers(activeTileUnit, activeTileTerrain, currentWeather) : null),
    [activeTileUnit, activeTileTerrain, currentWeather]
  );

  const focusedUnit = useMemo(
    () => units.find((u) => u.uid === focusedUnitUid && u.hp > 0) ?? null,
    [units, focusedUnitUid]
  );
  const displayUnit = focusedUnit ?? inspectedEnemy ?? selectedUnit;
  const displayUnitCrit = useMemo(() => {
    if (!displayUnit) return null;
    return getUnitLiveCritProfile(
      displayUnit,
      displayUnit.team === 'ALLY' ? (displayUnit.formationId ?? formationId) : undefined
    );
  }, [displayUnit, formationId]);

  const displayUnitSkills: SkillDef[] = useMemo(() => {
    if (!displayUnit) return [];
    const ids = [
      ...(isMasterEligibleHero(displayUnit.heroId) ? [getMasterSkillMeta(displayUnit.heroId).id] : []),
      displayUnit.signatureSkillId,
      ...displayUnit.equippedSkillIds,
      ...getHeroSpecialRegimentSkillIds(displayUnit.specialRegimentId, displayUnit.heroId),
      ...getHeroStrategicFlagSkillIds(displayUnit.strategicFlagId),
      ...getUnitAllTreasureSkillIds(displayUnit),
    ];
    return [...new Set(ids)].map((id) => SKILLS[id] ?? HORSE_COMBAT_SKILLS[id]).filter(Boolean);
  }, [displayUnit]);

  const guojiaAllyUnit = useMemo(
    () => units.find((u) => u.team === 'ALLY' && u.hp > 0 && u.heroId === 'guojia') ?? null,
    [units]
  );

  const guojiaConditionEval = useMemo(
    () =>
      guojiaAllyUnit
        ? evaluateGuojiaMasterTacticCondition(guojiaAllyUnit, units, GUOJIA_MASTER_SKILL_META.id)
        : null,
    [guojiaAllyUnit, units]
  );

  // Radial ring percentage coordinates clamped within grid
  const ringPos = ringUnit
    ? {
        leftPct: Math.min(88, Math.max(12, ((ringUnit.x + 0.5) / cols) * 100)),
        topPct: Math.min(82, Math.max(18, ((ringUnit.y + 0.5) / rows) * 100)),
        openLeft: ringUnit.x >= Math.ceil(cols / 2),
      }
    : null;

  const selectedAllyCoop = useMemo<BattleTacticalContext | null>(() => {
    if (!selectedUnit || selectedUnit.team !== 'ALLY') return null;
    const attForm: FormationId = selectedUnit.formationId ?? formationId;
    return getBattleTacticalContext({
      unit: selectedUnit,
      defender: null,
      allUnits: units,
      tiles,
      bonds,
      weather: currentWeather,
      formationId: attForm,
      enemyFormationId,
      formationLevel: getDocLv(attForm),
      formationLevels,
    });
  }, [selectedUnit, units, tiles, bonds, currentWeather, formationId, enemyFormationId, formationLevels, turn]);

  // Spatial map of passive adjacent bond & spear cover badges shown on grid cards
  const coopGridBadgeMap = useMemo(() => {
    const map = new Map<
      string,
      { role: string; tone: AdjacencyBadgeTone; detail: string }
    >();
    const activeCoop = hoveredCombatForecast?.coop ?? selectedAllyCoop;
    if (!activeCoop) return map;

    for (const b of activeCoop.adjacentBondAllies) {
      if (!map.has(b.uid)) {
        map.set(b.uid, {
          role: `인연 +${b.atkBonusPct}%`,
          tone: 'BOND',
          detail: `${b.name} 인접 인연(Lv.${b.bondLevel}) 공+${b.atkBonusPct}%`,
        });
      }
    }
    if (activeCoop.coveringSpearman && !map.has(activeCoop.coveringSpearman.uid)) {
      map.set(activeCoop.coveringSpearman.uid, {
        role: `창진 엄호`,
        tone: 'COVER',
        detail: `${activeCoop.coveringSpearman.name} 근접 반격 ${activeCoop.coveringSpearman.absorbPct}% 흡수`,
      });
    }
    return map;
  }, [hoveredCombatForecast, selectedAllyCoop]);

  // Live faction summary totals for the classic two-ribbon top banner
  const battleFactionTotals = useMemo(() => {
    let allyCount = 0;
    let allyTotalHp = 0;
    let enemyCount = 0;
    let enemyTotalHp = 0;
    for (const u of units) {
      if (u.hp <= 0) continue;
      if (u.team === 'ALLY') {
        allyCount += 1;
        allyTotalHp += u.hp;
      } else {
        enemyCount += 1;
        enemyTotalHp += u.hp;
      }
    }
    return { allyCount, allyTotalHp, enemyCount, enemyTotalHp };
  }, [units]);
  const aliveEnemyCount = battleFactionTotals.enemyCount;

  const meritScore = useMemo(() => {
    const kills = Object.values(killTracker).reduce((s, n) => s + (n || 0), 0);
    let dmg = 0;
    for (const c of Object.values(contributionRef.current)) {
      if (c?.team === 'ALLY') dmg += c.damageDealt ?? 0;
    }
    return kills * 30 + Math.round(dmg / 120);
  }, [killTracker, units]);

  const weatherForecast = useMemo<WeatherType[]>(() => {
    const cycle: WeatherType[] = ['CLEAR', 'WIND', 'RAIN', 'FOG', 'SNOW'];
    const baseIdx = Math.max(0, cycle.indexOf(currentWeather));
    const seedOffset = mission.id.length % cycle.length;
    return [1, 2, 3, 4].map((step) => {
      const idx = (baseIdx + ((turn + step + seedOffset) % 3 === 0 ? step : 0)) % cycle.length;
      return cycle[idx];
    });
  }, [currentWeather, mission.id, turn]);

  const displayUnitTerrainMod = useMemo<UnitTerrainModifiers | null>(() => {
    if (!displayUnit) return null;
    const t = tiles[displayUnit.y]?.[displayUnit.x] ?? 'PLAIN';
    return getUnitTerrainModifiers(displayUnit, t, currentWeather);
  }, [displayUnit, tiles, currentWeather]);

  const hoveredMoveTerrainMod = useMemo<UnitTerrainModifiers | null>(() => {
    if (!hoveredCell || !selectedUnit) return null;
    if (hoveredCell.x === selectedUnit.x && hoveredCell.y === selectedUnit.y) return null;
    const t = tiles[hoveredCell.y]?.[hoveredCell.x] ?? 'PLAIN';
    return getUnitTerrainModifiers(selectedUnit, t, currentWeather);
  }, [hoveredCell, selectedUnit, tiles, currentWeather]);

  const renderTacticalInspector = () => {
    const unit = displayUnit;
    const critProfile = displayUnitCrit;
    const isEnemyInspected = Boolean(unit && unit.team === 'ENEMY');
    const unitElementInfo = unit ? ELEMENT_INFO[unit.element] : null;
    const unitTroopDef = unit ? TROOP_CLASSES[unit.troopClass] : null;
    const unitFormId: FormationId | null = unit
      ? unit.formationId ?? (unit.team === 'ALLY' ? formationId : enemyFormationId)
      : null;

    const previewMod = hoveredMoveTerrainMod ?? displayUnitTerrainMod;
    const previewModUnit = hoveredMoveTerrainMod ? selectedUnit : unit;

    return (
      <div className="space-y-2 text-xs">
        {/* 1. Live Standing Terrain & Unit-Specific Modifier Intel */}
        <div className="rounded-lg bg-[#19130D]/95 border border-[#6E5233] p-2 space-y-1.5">
          <div className="flex items-center justify-between gap-1.5 border-b border-[#3A2B1D] pb-1">
            <div className="flex items-center gap-1.5 min-w-0">
              {TERRAIN_ICONS[activeTileTerrain] ?? <Compass className="w-3.5 h-3.5 text-[#D4A853] shrink-0" />}
              <span className="font-bold text-[#FAF0DC] truncate">
                {activeTileInfo.name}
              </span>
              <span className="font-mono-num text-[10px] text-[#B59D79] shrink-0">
                ({activeTileCoords.x + 1}열,{activeTileCoords.y + 1}행)
              </span>
            </div>
            <span className="px-1.5 py-0.5 rounded bg-[#241B13] border border-[#6C5133] text-[10px] font-semibold text-[#F5D689] shrink-0">
              {WEATHER_INFO[currentWeather].name}
            </span>
          </div>

          {previewMod && previewModUnit ? (
            <div className="rounded bg-[#120D09] border border-[#493725] p-1.5 space-y-1">
              <div className="flex items-center justify-between gap-1 text-[10px]">
                <span className="font-bold text-[#F5D689] truncate">
                  {hoveredMoveTerrainMod
                    ? `${previewModUnit.name} 이동 시 · ${previewMod.terrainName}`
                    : `${previewModUnit.name} 현재 거점 · ${previewMod.terrainName}`}
                </span>
                <span className="font-mono-num text-[#B59D79] shrink-0">
                  이동소모 {previewMod.moveCost}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1 font-mono-num text-[11px] text-center">
                <div className="rounded bg-[#19130D] border border-[#34271A] py-0.5 px-1">
                  <div className="text-[10px] text-[#9E8B6C]">공격력 보정</div>
                  <div
                    className={`font-bold ${
                      previewMod.atkModPct > 0
                        ? 'text-[#6FE3A8]'
                        : previewMod.atkModPct < 0
                        ? 'text-[#FF7664]'
                        : 'text-[#D8CBB8]'
                    }`}
                  >
                    {previewMod.atkModPct > 0
                      ? `+${previewMod.atkModPct}%`
                      : previewMod.atkModPct < 0
                      ? `${previewMod.atkModPct}%`
                      : '0%'}
                  </div>
                </div>
                <div className="rounded bg-[#19130D] border border-[#34271A] py-0.5 px-1">
                  <div className="text-[10px] text-[#9E8B6C]">방어력 보정</div>
                  <div
                    className={`font-bold ${
                      previewMod.defBonusPct > 0
                        ? 'text-[#6FE3A8]'
                        : previewMod.defBonusPct < 0
                        ? 'text-[#FF7664]'
                        : 'text-[#D8CBB8]'
                    }`}
                  >
                    {previewMod.defBonusPct > 0
                      ? `+${previewMod.defBonusPct}%`
                      : previewMod.defBonusPct < 0
                      ? `${previewMod.defBonusPct}%`
                      : '0%'}
                  </div>
                </div>
                <div className="rounded bg-[#19130D] border border-[#34271A] py-0.5 px-1">
                  <div className="text-[10px] text-[#9E8B6C]">회피 · 사거리</div>
                  <div
                    className={`font-bold ${
                      previewMod.evadeBonusPct > 0 || previewMod.rangeBonus > 0
                        ? 'text-[#7CC3F7]'
                        : 'text-[#D8CBB8]'
                    }`}
                  >
                    {previewMod.evadeBonusPct > 0 ? `+${previewMod.evadeBonusPct}%` : '0%'}
                    {previewMod.rangeBonus > 0 ? ` · 사+${previewMod.rangeBonus}` : ''}
                  </div>
                </div>
              </div>
              {previewMod.notes.length > 0 && (
                <div className="space-y-0.5 pt-0.5 border-t border-[#2B2016]">
                  {previewMod.notes.map((n, i) => (
                    <div key={i} className="text-[10.5px] text-[#DECBA8] leading-snug">
                      · {n}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1 font-mono-num text-[11px] text-center">
              <div className="rounded bg-[#120D09] border border-[#34271A] py-0.5 px-1">
                <div className="text-[10px] text-[#9E8B6C]">방어 보정</div>
                <div className={`font-bold ${activeTileInfo.defBonus > 0 ? 'text-[#6FE3A8]' : activeTileInfo.defBonus < 0 ? 'text-[#FF7664]' : 'text-[#D8CBB8]'}`}>
                  {activeTileInfo.defBonus > 0 ? `+${activeTileInfo.defBonus}%` : `${activeTileInfo.defBonus}%`}
                </div>
              </div>
              <div className="rounded bg-[#120D09] border border-[#34271A] py-0.5 px-1">
                <div className="text-[10px] text-[#9E8B6C]">회피 보정</div>
                <div className={`font-bold ${activeTileInfo.evadeBonus > 0 ? 'text-[#6FE3A8]' : 'text-[#D8CBB8]'}`}>
                  {activeTileInfo.evadeBonus > 0 ? `+${activeTileInfo.evadeBonus}%` : '0%'}
                </div>
              </div>
              <div className="rounded bg-[#120D09] border border-[#34271A] py-0.5 px-1">
                <div className="text-[10px] text-[#9E8B6C]">이동 소모</div>
                <div className={`font-bold ${activeTileInfo.moveCost > 1 ? 'text-[#F5B041]' : 'text-[#D8CBB8]'}`}>
                  {activeTileInfo.moveCost}
                </div>
              </div>
            </div>
          )}

          <p className="text-[11px] text-[#A8967B] leading-snug">
            기상: {WEATHER_INFO[currentWeather].effectDesc} (매 턴 기상 유지·변동 가능)
          </p>
        </div>

        {/* 2. Systematic Ally Cooperation & Assist Readiness (Allies only) */}
        {!isEnemyInspected && selectedAllyCoop && selectedUnit && (
          <div
            data-testid="ally-coop-intel-panel"
            className="rounded-lg bg-[#141A16]/95 border border-[#3E6A52] p-2 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-1 border-b border-[#294536] pb-1">
              <span className="font-bold text-[#88F0BC] flex items-center gap-1 text-xs">
                <Users className="w-3.5 h-3.5 text-[#5ED098]" />
                {selectedUnit.name} · 인접 진형 · 수비 현황
              </span>
              <span className="font-mono-num text-[10.5px] text-[#B7DEC8]">
                {selectedAllyCoop.totalAdjacentBondAtkPct > 0
                  ? `인연 공+${selectedAllyCoop.totalAdjacentBondAtkPct}%`
                  : '인접 인연 없음'}
              </span>
            </div>

            <div className="space-y-1 text-[11px]">
              {/* Adjacent Bond Passives */}
              <div className="flex items-start justify-between gap-1.5">
                <span className="text-[#9AC2AD] shrink-0">인접 인연</span>
                <span className="text-right font-semibold text-[#EAF8F0]">
                  {selectedAllyCoop.adjacentBondAllies.length > 0
                    ? selectedAllyCoop.adjacentBondAllies
                        .map((b) => `${b.name}(Lv.${b.bondLevel} +${b.atkBonusPct}%)`)
                        .join(', ')
                    : '1칸 내 Lv.2+ 아군 배치 시 공+8%'}
                </span>
              </div>

              {/* Spear Cover */}
              <div className="flex items-start justify-between gap-1.5">
                <span className="text-[#9AC2AD] shrink-0">창병 엄호</span>
                <span className="text-right font-semibold text-[#93C5FD]">
                  {selectedAllyCoop.coveringSpearman
                    ? `${selectedAllyCoop.coveringSpearman.name} (${selectedAllyCoop.coveringSpearman.absorbPct}% 흡수)`
                    : '인접 창병 없음'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 2-B. 곽가 명장 조건부 전술 발동 현황 패널 (자동 발동 금지 · 수동 활성화) */}
        {guojiaAllyUnit && guojiaConditionEval && (() => {
          const gjSkill = SKILLS[GUOJIA_MASTER_SKILL_META.id];
          if (!gjSkill) return null;
          const gjCd = guojiaAllyUnit.cooldowns[gjSkill.id] ?? 0;
          const gjCastCheck = canCastConditionalMasterSkill(guojiaAllyUnit, gjSkill, units);
          const gjIncapacitated = guojiaAllyUnit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION');
          const canActivateNow =
            phase === 'ALLY' &&
            !autoRunning &&
            !guojiaAllyUnit.hasActed &&
            !gjIncapacitated &&
            gjCastCheck.ok;
          const isAimingGuojia =
            actionMode.kind === 'SKILL' &&
            actionMode.skill.id === gjSkill.id &&
            selectedUnit?.uid === guojiaAllyUnit.uid;

          return (
            <div
              data-testid="guojia-tactic-condition-panel"
              className={`rounded-lg p-2 space-y-1.5 border ${
                gjCastCheck.ok
                  ? 'bg-[#0F1E2B]/95 border-[#4FA8D9]'
                  : 'bg-[#161311]/95 border-[#5B4532]'
              }`}
            >
              <div className="flex items-center justify-between gap-1 border-b border-[#2C475E] pb-1">
                <span className="font-bold text-[#88D8FF] flex items-center gap-1 text-xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" />
                  십승십패 · 천기예단
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded font-mono-num text-[10px] font-bold border ${
                    gjCastCheck.ok
                      ? 'bg-[#123326] border-[#5ED098] text-[#86F2BA]'
                      : gjCd > 0
                      ? 'bg-[#2C1814] border-[#E05A47] text-[#FFA598]'
                      : 'bg-[#241D16] border-[#785E3D] text-[#D8C6A8]'
                  }`}
                >
                  {gjCastCheck.ok
                    ? '활성화 가능'
                    : gjCd > 0
                    ? `쿨다운 ${gjCd}턴`
                    : guojiaAllyUnit.sp < gjSkill.spCost
                    ? `SP 부족 (${guojiaAllyUnit.sp}/${gjSkill.spCost})`
                    : '조건 미충족'}
                </span>
              </div>

              <div className="space-y-1 text-[10.5px]">
                {guojiaConditionEval.conditions.map((cond) => (
                  <div
                    key={cond.id}
                    className={`flex items-center justify-between gap-1.5 px-1.5 py-0.5 rounded border ${
                      cond.met
                        ? 'bg-[#112A22] border-[#3E8E68] text-[#C8FCE0]'
                        : 'bg-[#14100D] border-[#33271D] text-[#A8967B]'
                    }`}
                  >
                    <span className="font-semibold truncate">
                      {cond.met ? '✓ ' : '· '}
                      {cond.label}
                    </span>
                    <span className="font-mono-num shrink-0">{cond.progressText}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono-num text-[#B7C9D9]">
                <span>필요 SP {gjSkill.spCost} (현재 {guojiaAllyUnit.sp})</span>
                <span>재사용 대기 {gjSkill.cooldown}턴</span>
              </div>

              <button
                type="button"
                data-testid="activate-guojia-tactic-btn"
                disabled={!canActivateNow}
                onClick={() => {
                  if (!canActivateNow) return;
                  setSelectedUid(guojiaAllyUnit.uid);
                  setFocusedUnitUid(guojiaAllyUnit.uid);
                  setActionMode({ kind: 'SKILL', skill: gjSkill });
                  if (guojiaConditionEval.recommendedTarget) {
                    setHoveredCell(guojiaConditionEval.recommendedTarget);
                  }
                  setRingUnitUid(null);
                  setShowRingSkills(false);
                  setShowMobileTacticalDrawer(false);
                }}
                className={`w-full py-1.5 px-2 rounded border text-[11px] font-bold transition-colors ${
                  isAimingGuojia
                    ? 'bg-[#1E5C85] border-[#7DD3FC] text-white'
                    : canActivateNow
                    ? 'bg-gradient-to-b from-[#236A96] to-[#174666] hover:brightness-110 border-[#6EB4F2] text-[#E8F7FF] cursor-pointer'
                    : 'bg-[#17120E] border-[#3B2E22] text-[#7D6D5C] cursor-not-allowed'
                }`}
              >
                {isAimingGuojia
                  ? '전장 목표 지점을 클릭해 발동'
                  : canActivateNow
                  ? '십승십패 · 천기예단 수동 활성화'
                  : gjCastCheck.reason ?? '전장 조건 충족 시 수동 활성화'}
              </button>
            </div>
          );
        })()}

        {/* 2. Unselected Hint OR Selected Ally / Inspected Enemy Quick Dossier Card */}
        {!unit && (
          <div className="rounded-lg bg-[#16110C]/90 border border-[#4E3B28] px-2.5 py-2 text-[11px] text-[#B5A284] leading-snug">
            현재 선택된 부대가 없습니다. 전장의 아군이나 적 부대를 한 번 누르면 선택되고, 같은 부대를 한 번 더 누르면 선택이 해제됩니다.
          </div>
        )}
        {unit && unitElementInfo && unitTroopDef && (() => {
          const canSelectedAttackUnit = Boolean(
            isEnemyInspected &&
              phase === 'ALLY' &&
              !autoRunning &&
              !inspectMode &&
              selectedUnit &&
              !selectedUnit.hasActed &&
              !isSelectedIncapacitated &&
              manhattanDist(selectedUnit.x, selectedUnit.y, unit.x, unit.y) <=
                getEffectiveAttackRange(selectedUnit, tiles[selectedUnit.y]?.[selectedUnit.x] ?? 'PLAIN')
          );
          const gradePatch = resolveHeroGradePatchMeta(unit);
          const gradeBonus = computeHeroGradeBonusStats(unit, gradePatch);
          const quiltStyle = {
            '--quilt-a': gradePatch.fabricSwatchA,
            '--quilt-border': gradePatch.borderColor,
          } as React.CSSProperties;
          return (
          <div
            data-testid="battle-unit-dossier-card"
            className="quilt-patch-card rounded-lg p-2.5 space-y-1.5"
            style={quiltStyle}
          >
            {/* Grade Quilt Patch Ribbon & Stat Bonus Summary */}
            <div className="relative z-[2] flex items-center justify-between gap-1.5">
              <span
                data-testid="hero-grade-patch-badge"
                className="quilt-patch-badge inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10.5px] font-black tracking-wide whitespace-nowrap"
                style={{
                  background: gradePatch.badgeBg,
                  color: gradePatch.badgeText,
                }}
              >
                ✦ {gradePatch.patchTitle}
              </span>
              <span className="text-[9.5px] font-mono-num font-bold text-[#FDE68A] truncate">
                {gradeBonus.hasBonus
                  ? `공+${gradePatch.bonusAtkPct}% · 방+${gradePatch.bonusDefPct}% · 치명+${gradePatch.bonusCritPct}%`
                  : '기본 등급 패치'}
              </span>
            </div>

            <div className="flex items-start gap-2.5">
              <HeroPortrait
                src={unit.portraitUrl}
                name={unit.name}
                element={unit.element}
                promotionTier={unit.promotionTier}
                gongsunMasterRank={unit.gongsunMasterRank}
                size="md"
                isEnemy={isEnemyInspected}
                onClick={() => openUnitInfoModal(unit.uid)}
                title={`${unit.name} 상세정보`}
                className={`battle-portrait-crisp shrink-0 ${
                  isEnemyInspected ? 'border-[#C94B38]' : 'border-[#5D4933]'
                }`}
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-sm text-[#FAF0DC] truncate">
                    {unit.isBoss ? '★ ' : ''}
                    {unit.name}
                  </span>
                  <button
                    type="button"
                    data-testid="unit-card-info-btn"
                    onClick={() => openUnitInfoModal(unit.uid)}
                    className="px-2 py-1 rounded bg-[#2B2219] hover:bg-[#3A2E22] border border-[#5D4933] text-[11px] font-bold text-[#EDE2CE] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    상세정보
                  </button>
                </div>
                <div className="flex items-center justify-between gap-1 text-[11px] font-mono-num">
                  <span className={isEnemyInspected ? 'text-[#FFB5AA] font-bold' : 'text-[#9CF0C4] font-bold'}>
                    {isEnemyInspected ? (unit.isBoss ? '적 주장' : '적 부대') : '아군'} Lv.{unit.level}
                  </span>
                  <span className="text-[#FAF0DC]">
                    병력 <strong className="text-[#F5D689]">{unit.hp.toLocaleString()}</strong>
                  </span>
                </div>
                <div className="text-[11px] text-[#E6DAC4] truncate">
                  {unitTroopDef.name} ·{' '}
                  <span style={{ color: unitElementInfo.color }}>{unitElementInfo.name}({unitElementInfo.hanja})</span>
                </div>
                {gradeBonus.hasBonus && (
                  <div className="text-[10px] font-mono-num text-[#B7F7D4] bg-[#0F1812]/65 border border-dashed border-[#6EE7B7]/40 rounded px-1.5 py-0.5 truncate">
                    패치 보정: 지+{gradePatch.bonusMagPct}% · 회피+{gradePatch.bonusEvadePct}%
                  </div>
                )}
              </div>
            </div>

            {unitFormId && (
              <div className="flex items-center justify-between rounded bg-[#120D09]/88 border border-dashed border-[#7D603B]/75 px-2 py-1 text-[11.5px]">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#F5D68E]">
                  <FormationShapeIcon formationId={unitFormId} active className="w-3.5 h-3.5" />
                  {FORMATIONS[unitFormId].name.replace(/\s*\(.*?\)/, '')}
                </span>
                <span className="text-[#C7B390] font-semibold">
                  {getFormationTerrainLabel(unitFormId)} · {unit.row === 'FRONT' ? '전열' : '후열'}
                </span>
              </div>
            )}

            {/* Quick Attack Button when Inspecting Enemy in Attack Range */}
            {canSelectedAttackUnit && selectedUnit && (
              <button
                type="button"
                data-testid="unit-card-attack-btn"
                onClick={() => {
                  setRingUnitUid(null);
                  setShowRingSkills(false);
                  executeBasicAttack(selectedUnit, unit);
                }}
                className="w-full py-1.5 px-2 rounded-md bg-gradient-to-b from-[#9E2B22] to-[#6E1A13] hover:brightness-110 border border-[#F5B041] text-xs font-black text-[#FFF4DC] flex items-center justify-center gap-1.5 shadow cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5 text-[#FDE047]" />
                {selectedUnit.name} → {unit.name} 기본 공격
              </button>
            )}

            {/* Enemy Attack Range Summary & Quick Actions */}
            {isEnemyInspected && inspectedEnemyEnvelope && (
              <div
                data-testid="enemy-threat-summary"
                className="rounded bg-[#2A1311]/92 border border-[#E05A47]/70 px-2 py-1 space-y-0.5"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold text-[#FFB8AE] flex items-center gap-1">
                    <Crosshair className="w-3 h-3 text-[#FF7664]" />
                    적 사거리 표시중
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setInspectedEnemyUid(null);
                      setRingUnitUid(null);
                    }}
                    className="px-2 py-0.5 rounded bg-[#4A1C19] hover:bg-[#662622] border border-[#E05A47] text-[10.5px] font-bold text-[#FFDAD4] cursor-pointer whitespace-nowrap"
                  >
                    해제
                  </button>
                </div>
                <div className="font-mono-num text-[10.5px] text-[#F5D6CE] flex flex-wrap gap-x-2">
                  <span>이동 {unit.stats.moveRange}</span>
                  <span>기본 {inspectedEnemyEnvelope.maxBasicRange}</span>
                  <span>스킬 {inspectedEnemyEnvelope.maxReadySkillRange > 0 ? inspectedEnemyEnvelope.maxReadySkillRange : '-'}</span>
                </div>
              </div>
            )}

            {/* Matchup quick lines */}
            <div className="rounded bg-[#120D09]/85 border border-dashed border-[#5A442C]/70 px-2 py-1 text-[11px] text-[#D8C5A2] space-y-0.5">
              <div>
                병종: 유리[{unitTroopDef.strongAgainst.map((f) => TROOP_FAMILY_NAMES[f]).join('·') || '없음'}] · 약세[
                {unitTroopDef.weakAgainst.map((f) => TROOP_FAMILY_NAMES[f]).join('·') || '없음'}]
              </div>
              <div>
                오행: 강함[{ELEMENT_INFO[unitElementInfo.beats].name}] · 약함[
                {ELEMENT_INFO[unitElementInfo.weakTo].name}]
              </div>
            </div>

            {/* 8 Live Combat Stats with Video-Style S/A/B/C/D Letter Grades + Quilt Patchwork +Δ Bonus */}
            {(() => {
              const gradeOf = (val: number, s: number, a: number, b: number, c: number) =>
                val >= s
                  ? { label: 'S', color: '#FDE047' }
                  : val >= a
                  ? { label: 'A', color: '#FB923C' }
                  : val >= b
                  ? { label: 'B', color: '#38BDF8' }
                  : val >= c
                  ? { label: 'C', color: '#4ADE80' }
                  : { label: 'D', color: '#94A3B8' };
              const atkG = gradeOf(unit.stats.atk, 140, 105, 78, 55);
              const magG = gradeOf(unit.stats.mag, 140, 105, 78, 55);
              const defG = gradeOf(unit.stats.def, 120, 88, 62, 42);
              const spdG = gradeOf(unit.stats.spd, 110, 85, 65, 45);
              const critVal = critProfile ? critProfile.critRate : unit.stats.critRate;
              const critG = gradeOf(critVal, 30, 20, 12, 6);
              const evdG = gradeOf(unit.stats.evadeRate, 26, 18, 12, 6);
              return (
                <div className="grid grid-cols-4 gap-1 font-mono-num text-[11px]">
                  <div className="rounded bg-[#120D09]/90 border border-[#3E2E1D] px-1.5 py-0.5">
                    <div className="text-[10px] text-[#A89575]">병력</div>
                    <div className="font-bold text-[#FAF0DC]">
                      {unit.hp}/{unit.stats.maxHp}
                    </div>
                  </div>
                  <div className="rounded bg-[#120D09]/90 border border-[#3E2E1D] px-1.5 py-0.5">
                    <div className="text-[10px] text-[#A89575]">기력</div>
                    <div className="font-bold text-[#7CC3F7]">
                      {unit.sp}/{unit.stats.maxSp}
                    </div>
                  </div>
                  <div className="rounded bg-[#120D09]/90 border border-[#3E2E1D] px-1.5 py-0.5">
                    <div className="flex items-center justify-between text-[10px] text-[#A89575]">
                      <span>공격</span>
                      <span className="font-black" style={{ color: atkG.color }}>{atkG.label}</span>
                    </div>
                    <div className="font-bold text-[#FAF0DC] flex items-baseline gap-0.5">
                      <span>{unit.stats.atk}</span>
                      {gradeBonus.atkDelta > 0 && (
                        <span className="text-[9px] text-[#6EE7B7]">+{gradeBonus.atkDelta}</span>
                      )}
                    </div>
                  </div>
                  <div className="rounded bg-[#120D09]/90 border border-[#3E2E1D] px-1.5 py-0.5">
                    <div className="flex items-center justify-between text-[10px] text-[#A89575]">
                      <span>책략</span>
                      <span className="font-black" style={{ color: magG.color }}>{magG.label}</span>
                    </div>
                    <div className="font-bold text-[#FAF0DC] flex items-baseline gap-0.5">
                      <span>{unit.stats.mag}</span>
                      {gradeBonus.magDelta > 0 && (
                        <span className="text-[9px] text-[#6EE7B7]">+{gradeBonus.magDelta}</span>
                      )}
                    </div>
                  </div>
                  <div className="rounded bg-[#120D09]/90 border border-[#3E2E1D] px-1.5 py-0.5">
                    <div className="flex items-center justify-between text-[10px] text-[#A89575]">
                      <span>방어</span>
                      <span className="font-black" style={{ color: defG.color }}>{defG.label}</span>
                    </div>
                    <div className="font-bold text-[#FAF0DC] flex items-baseline gap-0.5">
                      <span>{unit.stats.def}</span>
                      {gradeBonus.defDelta > 0 && (
                        <span className="text-[9px] text-[#6EE7B7]">+{gradeBonus.defDelta}</span>
                      )}
                    </div>
                  </div>
                  <div className="rounded bg-[#120D09]/90 border border-[#3E2E1D] px-1.5 py-0.5">
                    <div className="flex items-center justify-between text-[10px] text-[#A89575]">
                      <span>속도</span>
                      <span className="font-black" style={{ color: spdG.color }}>{spdG.label}</span>
                    </div>
                    <div className="font-bold text-[#FAF0DC]">{unit.stats.spd}</div>
                  </div>
                  <div className="rounded bg-[#120D09]/90 border border-[#3E2E1D] px-1.5 py-0.5">
                    <div className="flex items-center justify-between text-[10px] text-[#A89575]">
                      <span>치명</span>
                      <span className="font-black" style={{ color: critG.color }}>{critG.label}</span>
                    </div>
                    <div className="font-bold text-[#F5B041] flex items-baseline gap-0.5">
                      <span>{critVal}%</span>
                      {gradeBonus.critDelta > 0 && (
                        <span className="text-[9px] text-[#FDE047]">+{gradeBonus.critDelta}</span>
                      )}
                    </div>
                  </div>
                  <div className="rounded bg-[#120D09]/90 border border-[#3E2E1D] px-1.5 py-0.5">
                    <div className="flex items-center justify-between text-[10px] text-[#A89575]">
                      <span>회피</span>
                      <span className="font-black" style={{ color: evdG.color }}>{evdG.label}</span>
                    </div>
                    <div className="font-bold text-[#6FE3A8] flex items-baseline gap-0.5">
                      <span>{unit.stats.evadeRate}%</span>
                      {gradeBonus.evadeDelta > 0 && (
                        <span className="text-[9px] text-[#FDE047]">+{gradeBonus.evadeDelta}</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Active Statuses */}
            {unit.statuses.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {unit.statuses.map((st, idx) => (
                  <span
                    key={`${st.type}_${idx}`}
                    className={`px-1.5 py-0.5 rounded border text-[11px] font-bold ${
                      NEGATIVE_STATUS_TYPES.includes(st.type)
                        ? 'bg-[#361513] border-[#E05A47]/70 text-[#FFA598]'
                        : 'bg-[#173226] border-[#4CA97E]/70 text-[#86F2BA]'
                    }`}
                  >
                    {STATUS_SHORT[st.type] ?? st.type} {st.turns}턴
                  </span>
                ))}
              </div>
            )}

            {/* Unit Skills List (Clickable for Ready Allies) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#CBB897]">
                <span>보유 스킬 ({displayUnitSkills.length})</span>
                {!isEnemyInspected && !unit.hasActed && phase === 'ALLY' && (
                  <span className="text-[#D4A853]">클릭 시 바로 조준</span>
                )}
              </div>
              <div className="space-y-1">
                {displayUnitSkills.map((sk) => {
                  const lv = unit.skillLevels[sk.id] ?? 1;
                  const gradeBadge =
                    getSkillLevelBadgeText(sk, lv, {
                      gongsunSkillLv: unit.gongsunMasterSkillLevel,
                    }) ?? sk.gradeLabel;
                  const effSp = getSkillEffectiveSpCost(sk, lv);
                  const cd = unit.cooldowns[sk.id] ?? 0;
                  const condCheck = canCastConditionalMasterSkill(unit, sk, units);
                  const canCastFromPanel =
                    !isEnemyInspected &&
                    !sk.isPassive &&
                    phase === 'ALLY' &&
                    !autoRunning &&
                    !unit.hasActed &&
                    !unit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
                    condCheck.ok;
                  const isActiveMode = actionMode.kind === 'SKILL' && actionMode.skill.id === sk.id;

                  return (
                    <button
                      key={sk.id}
                      type="button"
                      disabled={!canCastFromPanel}
                      onClick={() => {
                        if (!canCastFromPanel) return;
                        setSelectedUid(unit.uid);
                        setActionMode({ kind: 'SKILL', skill: sk });
                        if (sk.range === 0) {
                          setHoveredCell({ x: unit.x, y: unit.y });
                        }
                        setRingUnitUid(null);
                        setShowRingSkills(false);
                        setShowMobileTacticalDrawer(false);
                      }}
                      className={`w-full text-left px-2 py-1.5 rounded border transition-colors ${
                        isActiveMode
                          ? 'bg-[#4D3418] border-[#F5B041] text-[#FFF4D6]'
                          : canCastFromPanel
                          ? 'bg-[#221911] hover:bg-[#312316] border-[#6E5233] text-[#EFE3CC] cursor-pointer'
                          : 'bg-[#140F0B] border-[#2E2216] text-[#9E8B6C]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[11.5px]">
                        <span className="font-bold truncate text-[#FAF0DC]">
                          {getSkillDisplayName(sk, lv)}{' '}
                          {gradeBadge && getSkillLevelSystem(sk) !== 'STAGE' && (
                            <span className="font-mono-num text-[#D4A853]">[{gradeBadge}]</span>
                          )}
                        </span>
                        <span className="font-mono-num text-[10.5px] shrink-0">
                          {sk.isPassive
                            ? '패시브'
                            : cd > 0
                            ? `쿨${cd}`
                            : `SP${effSp} · 사거리${sk.range}${sk.aoeRadius > 0 ? `·범${sk.aoeRadius}` : ''}`}
                        </span>
                      </div>
                      <div className="text-[10.5px] text-[#B59D79] truncate">{sk.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          );
        })()}

        {/* 3. Formation Matchup & Squad Synergies */}
        <div className="rounded-lg bg-[#19130D]/95 border border-[#56402A] p-2 space-y-1.5">
          <div className="flex items-center justify-between gap-1 text-[11.5px]">
            <span className="font-bold text-[#D4A853]">진형 상성</span>
            <span
              className={`font-bold ${
                formationMatchup.relation === 'ADVANTAGE'
                  ? 'text-[#6FE3A8]'
                  : formationMatchup.relation === 'DISADVANTAGE'
                  ? 'text-[#FF7664]'
                  : 'text-[#C7B390]'
              }`}
            >
              {FORMATIONS[selectedUnit?.formationId ?? formationId].name} vs{' '}
              {isSpecialFormation(comparedEnemyFormationId) ? '[특수] ' : ''}
              {FORMATIONS[comparedEnemyFormationId].name} (
              {formationMatchup.relation === 'ADVANTAGE'
                ? '유리'
                : formationMatchup.relation === 'DISADVANTAGE'
                ? '불리'
                : '대등'}
              )
            </span>
          </div>
          <p className="text-[11px] text-[#B59D79] leading-snug">{formationMatchup.label}</p>
          {squadSynergies.length > 0 && (
            <div className="border-t border-[#34271A] pt-1 space-y-0.5">
              <div className="text-[11px] font-bold text-[#73D998]">활성 부대 시너지 ({squadSynergies.length})</div>
              {squadSynergies.map((syn) => (
                <div key={syn.id} className="text-[10.5px] text-[#D7C4A3] truncate">
                  · {syn.name}: {syn.desc}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 min-h-0 h-full flex flex-col relative overflow-hidden">
      {/* CLASSIC THREE KINGDOMS WALNUT & BRONZE TACTICAL BATTLEFIELD */}
      <div
        className={`flex-1 min-h-0 rounded-lg bg-[#1C1610] border-2 border-[#A88652] ${
          compact ? 'p-[2px]' : 'p-[3px]'
        } relative flex flex-col overflow-hidden shadow-2xl`}
      >
        {/* Top Classic Two-Faction Banner + Compact Bronze Control Bar */}
        <div
          className={`relative z-30 shrink-0 flex flex-col gap-0.5 ${
            compact || compactLandscape ? 'pb-[2px]' : 'pb-[3px]'
          }`}
        >
          {(() => {
            const isCompactBar = compact || compactLandscape;
            const btnPad = isCompactBar ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-[11px]';

            const factionCluster = openWorldBiome === 'PUYANG' ? (
              <div className="flex items-center gap-1.5 shrink-0 min-w-0 font-mono-num">
                <div className="flex items-center gap-1.5 px-2 py-[2px] rounded-sm bg-gradient-to-r from-[#1A3552] via-[#1B2B3F] to-[#1D1610] border border-[#9E7E4C] leading-none">
                  <span className="font-sans font-black text-[#DCEEFF] text-[10px] whitespace-nowrap">아군</span>
                  <span className="text-[8.5px] text-[#C8B288] font-sans">총병력</span>
                  <strong className="text-[10.5px] font-black text-[#FFF5E2] tabular-nums">{battleFactionTotals.allyTotalHp.toLocaleString()}</strong>
                  <span className="text-[8.5px] text-[#C8B288] font-sans">부대</span>
                  <strong className="text-[10px] font-bold text-[#E6F2FF] tabular-nums">{battleFactionTotals.allyCount}</strong>
                  <span className="text-[8.5px] text-[#C8B288] font-sans">군량</span>
                  <strong className="text-[10px] font-bold text-[#FDE68A] tabular-nums">{Math.max(0, food).toLocaleString()}</strong>
                  <span className="text-[8.5px] text-[#C8B288] font-sans">원군</span>
                  <strong className="text-[10px] font-bold text-[#86EFAC] tabular-nums">{Math.max(1, 3 - (turn % 3))}일</strong>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-[2px] rounded-sm bg-gradient-to-r from-[#5A1E1B] via-[#401815] to-[#1D1410] border border-[#A66A52] leading-none">
                  <span className="font-sans font-black text-[#FFE0D6] text-[10px] whitespace-nowrap">적군</span>
                  <span className="text-[8.5px] text-[#D8B498] font-sans">총병력</span>
                  <strong className="text-[10.5px] font-black text-[#FFF5E2] tabular-nums">{battleFactionTotals.enemyTotalHp.toLocaleString()}</strong>
                  <span className="text-[8.5px] text-[#D8B498] font-sans">부대</span>
                  <strong className="text-[10px] font-bold text-[#FFE8E2] tabular-nums">{battleFactionTotals.enemyCount}</strong>
                  <span className="text-[8.5px] text-[#D8B498] font-sans">원군</span>
                  <strong className="text-[10px] font-bold text-[#FCA5A5] tabular-nums">
                    {wave2Spawned ? '합류' : `${wave2DaysLeft}일`}
                  </strong>
                  <button
                    type="button"
                    data-testid="battle-commander-points"
                    onClick={() => {
                      if (phase === 'ALLY' && !autoRunning && !endedRef.current) {
                        setShowCommanderTacticsModal((v) => !v);
                      }
                    }}
                    title="군주 책략 사용 (클릭)"
                    className={`relative ml-0.5 overflow-hidden rounded-sm border px-1.5 py-[1.5px] inline-flex items-center gap-0.5 text-[9.5px] leading-none transition-colors whitespace-nowrap shrink-0 ${
                      phase === 'ALLY' && !autoRunning && !endedRef.current
                        ? 'bg-[#3A2B16] hover:brightness-110 border-[#D9AE5B] text-[#FFF3CE] cursor-pointer'
                        : 'bg-[#1D1812] border-[#59472E] text-[#9E8E78] cursor-default'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 bg-[#D4A853]/35 pointer-events-none"
                      style={{ width: `${Math.min(100, Math.max(0, commanderPoints))}%` }}
                    />
                    <Sparkles className="relative z-10 w-2.5 h-2.5 text-[#FDE047] shrink-0" />
                    <span className="relative z-10 font-sans font-bold">군략</span>
                    <span className="relative z-10 font-black tabular-nums">{commanderPoints}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1 shrink-0 min-w-0">
                <div className="flex items-center gap-1 px-1.5 py-[2px] rounded-sm bg-gradient-to-r from-[#6B231E] via-[#4A1A16] to-[#2B1210] border border-[#B86852]/85 leading-none font-mono-num">
                  <span className="font-sans font-black text-[#FFE2D6] text-[10px] whitespace-nowrap">적</span>
                  <strong className="text-[10.5px] font-black text-[#FFF5E8] tabular-nums">{battleFactionTotals.enemyTotalHp.toLocaleString()}</strong>
                  <span className="text-[9.5px] text-[#E6B8A6] whitespace-nowrap tabular-nums">({battleFactionTotals.enemyCount})</span>
                  <span className="text-[9px] text-[#D8B498] pl-0.5 whitespace-nowrap">
                    {turn}T·{phase === 'ALLY' ? '아군' : '적군'}
                  </span>
                </div>

                <div className="flex items-center gap-1 px-1.5 py-[2px] rounded-sm bg-gradient-to-r from-[#1A3952] via-[#172C40] to-[#121D28] border border-[#6E9BBF]/85 leading-none font-mono-num">
                  <span className="font-sans font-black text-[#DCF0FF] text-[10px] whitespace-nowrap">아</span>
                  <strong className="text-[10.5px] font-black text-[#F0F9FF] tabular-nums">{battleFactionTotals.allyTotalHp.toLocaleString()}</strong>
                  <span className="text-[9.5px] text-[#A8CBE6] whitespace-nowrap tabular-nums">({battleFactionTotals.allyCount})</span>
                  <button
                    type="button"
                    data-testid="battle-commander-points"
                    onClick={() => {
                      if (phase === 'ALLY' && !autoRunning && !endedRef.current) {
                        setShowCommanderTacticsModal((v) => !v);
                      }
                    }}
                    title="군주 책략 사용 (클릭)"
                    className={`relative ml-0.5 overflow-hidden rounded-sm border px-1.5 py-[1.5px] inline-flex items-center gap-0.5 text-[9.5px] leading-none transition-colors whitespace-nowrap shrink-0 ${
                      phase === 'ALLY' && !autoRunning && !endedRef.current
                        ? 'bg-[#3A2B16] hover:brightness-110 border-[#D9AE5B] text-[#FFF3CE] cursor-pointer'
                        : 'bg-[#1D1812] border-[#59472E] text-[#9E8E78] cursor-default'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 bg-[#D4A853]/35 pointer-events-none"
                      style={{ width: `${Math.min(100, Math.max(0, commanderPoints))}%` }}
                    />
                    <Sparkles className="relative z-10 w-2.5 h-2.5 text-[#FDE047] shrink-0" />
                    <span className="relative z-10 font-sans font-bold">군략</span>
                    <span className="relative z-10 font-black tabular-nums">{commanderPoints}</span>
                  </button>
                </div>
              </div>
            );

            const meritWeatherCluster = (
              <div className="flex items-center gap-1.5 font-mono-num text-[10px] shrink-0">
                <span className="text-[#93E5F8] font-bold whitespace-nowrap">
                  전공 {meritScore}
                </span>
                <div
                  className="flex items-center gap-1 px-1.5 py-[1px] rounded bg-[#15181C] border border-[#364150]"
                  title={`현재 기상: ${WEATHER_INFO[currentWeather].name} — 향후 4턴 기상 예보`}
                >
                  <span className="text-[9px] text-[#94A3B8] font-sans font-bold">예보</span>
                  {weatherForecast.map((w, idx) => {
                    const label =
                      w === 'CLEAR' ? '☀' : w === 'WIND' ? '風' : w === 'RAIN' ? '雨' : w === 'FOG' ? '霧' : '雪';
                    const color =
                      w === 'CLEAR'
                        ? '#FDE047'
                        : w === 'WIND'
                        ? '#5EEAD4'
                        : w === 'RAIN'
                        ? '#60A5FA'
                        : w === 'FOG'
                        ? '#CBD5E1'
                        : '#E0F2FE';
                    return (
                      <span
                        key={idx}
                        title={`${turn + idx + 1}턴 예보: ${WEATHER_INFO[w].name}`}
                        className="inline-flex items-center gap-0.5 text-[9.5px] font-bold whitespace-nowrap"
                        style={{ color }}
                      >
                        <span className="text-[8px] text-[#64748B]">{turn + idx + 1}</span>
                        <span>{label}</span>
                      </span>
                    );
                  })}
                </div>
                {!isCompactBar && hoveredCell && tiles[hoveredCell.y]?.[hoveredCell.x] && (() => {
                  const ht = tiles[hoveredCell.y][hoveredCell.x];
                  const suitLabel =
                    ht === 'PLAIN'
                      ? '평지·적합'
                      : ht === 'FOREST'
                      ? '산림·은신'
                      : ht === 'MOUNTAIN'
                      ? '산악·험지'
                      : ht === 'RIVER'
                      ? '수상·도하'
                      : ht === 'WATERSIDE'
                      ? '물가·수공+12%'
                      : ht === 'SWAMP'
                      ? '늪·기병-20%'
                      : ht === 'FORTRESS'
                      ? '성채·방어'
                      : '화계·피해';
                  return (
                    <span className="px-1.5 py-0.5 rounded bg-[#181512] border border-[#463A2E] text-[#DFD0B8] font-sans font-bold whitespace-nowrap">
                      {suitLabel}
                    </span>
                  );
                })()}
              </div>
            );

            const primaryControls = (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  data-testid="mobile-tactical-drawer-btn"
                  onClick={() => setShowMobileTacticalDrawer((v) => !v)}
                  className={`inline-flex items-center gap-0.5 ${btnPad} rounded font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                    showMobileTacticalDrawer
                      ? 'bg-[#2C241B] border border-[#7C6A52] text-[#F5EFE2]'
                      : 'bg-[#20252E] text-[#E6D6B8]'
                  }`}
                >
                  <Eye className="w-3 h-3" />
                  정보
                </button>

                {!compact && (
                  <button
                    type="button"
                    data-testid="toggle-right-inspector-btn"
                    onClick={() => setShowRightInspector((v) => !v)}
                    title={showRightInspector ? '우측 패널 접기 (전장 넓게 보기)' : '우측 장수 정보 패널 열기'}
                    className={`hidden xl:inline-flex items-center gap-1 px-1.5 py-1 text-[11px] rounded font-semibold cursor-pointer whitespace-nowrap shrink-0 border ${
                      showRightInspector
                        ? 'bg-[#261E16] border-[#6E5636] text-[#E6D6B8] hover:bg-[#33281E]'
                        : 'bg-[#1D352B] border-[#4CA97E]/80 text-[#9CF0C4] hover:brightness-110'
                    }`}
                  >
                    {showRightInspector ? (
                      <>
                        <PanelRightClose className="w-3 h-3" />
                        전장넓게
                      </>
                    ) : (
                      <>
                        <PanelRightOpen className="w-3 h-3" />
                        패널열기
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  data-testid="battle-speed-toggle"
                  onClick={() => setBattleSpeed((s) => (s === 1 ? 2 : s === 2 ? 3 : 1))}
                  className={`inline-flex items-center gap-0.5 ${btnPad} rounded font-mono-num font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                    battleSpeed === 3
                      ? 'bg-[#4B2014] text-[#FFB26B] border border-[#E07A47]'
                      : battleSpeed === 2
                      ? 'bg-[#362916] text-[#F5B041]'
                      : 'bg-[#20252E] text-[#C6CBD4]'
                  }`}
                >
                  <Gauge className="w-3 h-3" />
                  {battleSpeed}x
                </button>

                <button
                  type="button"
                  data-testid="battle-doctrine-btn"
                  onClick={() =>
                    setAutoDoctrine((prev) =>
                      prev === 'BALANCED' ? 'AGGRESSIVE' : prev === 'AGGRESSIVE' ? 'DEFENSIVE' : 'BALANCED'
                    )
                  }
                  title="자동전투 전술 교리 전환 (균형 / 맹공 / 수비)"
                  className={`inline-flex items-center gap-0.5 ${btnPad} rounded font-bold border cursor-pointer whitespace-nowrap shrink-0 ${
                    autoDoctrine === 'AGGRESSIVE'
                      ? 'bg-[#4E1B16] border-[#E05A47] text-[#FFD8D0]'
                      : autoDoctrine === 'DEFENSIVE'
                      ? 'bg-[#172F46] border-[#6BB5F5] text-[#DCEFFF]'
                      : 'bg-[#20252E] border-[#4A3B28] text-[#E5BC66]'
                  }`}
                >
                  {autoDoctrine === 'AGGRESSIVE' ? '맹공' : autoDoctrine === 'DEFENSIVE' ? '수비' : '균형'}
                </button>

                <button
                  type="button"
                  onClick={() => setContinuousAuto((v) => !v)}
                  className={`inline-flex items-center gap-0.5 ${btnPad} rounded font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                    continuousAuto ? 'bg-[#2E8B6E] text-white' : 'bg-[#20252E] text-[#4CA97E] hover:bg-[#27303D]'
                  }`}
                >
                  <Bot className="w-3 h-3" />
                  {continuousAuto ? '자동ON' : '자동'}
                </button>

                <button
                  type="button"
                  data-testid="battle-end-turn-btn"
                  disabled={phase !== 'ALLY' || autoRunning}
                  onClick={() => {
                    setRingUnitUid(null);
                    setShowRingSkills(false);
                    handleEndAllyPhase();
                  }}
                  className={`inline-flex items-center gap-0.5 ${btnPad} rounded font-bold whitespace-nowrap shrink-0 ${
                    phase === 'ALLY' && !autoRunning
                      ? 'bg-[#D4A853] hover:bg-[#E1B764] text-[#111317] cursor-pointer'
                      : 'bg-[#252A33] text-[#666F7E] cursor-not-allowed'
                  }`}
                >
                  <SkipForward className="w-3 h-3" />
                  턴종료
                </button>

                <button
                  type="button"
                  onClick={() => {
                    endedRef.current = true;
                    clearAllBattleTimers();
                    onRetreat();
                  }}
                  className={`inline-flex items-center gap-0.5 ${btnPad} rounded bg-[#232832] hover:bg-[#313846] font-medium text-[#C6CBD4] cursor-pointer whitespace-nowrap shrink-0`}
                >
                  <LogOut className="w-3 h-3" />
                  퇴각
                </button>
              </div>
            );

            const utilityControls = (
              <div className="flex items-center gap-1 shrink-0">
                {onToggleForcedLandscape && (
                  <button
                    type="button"
                    data-testid="battle-toggle-forced-landscape"
                    onClick={onToggleForcedLandscape}
                    title="강제 가로모드 전환"
                    className={`inline-flex items-center gap-0.5 ${btnPad} rounded border font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                      forcedLandscape
                        ? 'bg-[#1D352B] border-[#4CA97E]/75 text-[#9CF0C4]'
                        : 'bg-[#20252E] border-transparent text-[#B8A890]'
                    }`}
                  >
                    <RotateCw className="w-3 h-3" />
                    가로
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setInspectMode((v) => !v)}
                  data-testid="toggle-enemy-inspect-mode"
                  className={`inline-flex items-center gap-0.5 ${btnPad} rounded font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
                    inspectMode
                      ? 'bg-[#6A2B1D] border-[#F5B041] text-[#FFF3D1]'
                      : 'bg-[#20252E] border-transparent text-[#D6C4A6] hover:bg-[#2B313D]'
                  }`}
                >
                  <Crosshair className="w-3 h-3" />
                  정찰
                </button>

                <button
                  type="button"
                  onClick={() => setShowAllEnemyThreat((v) => !v)}
                  data-testid="toggle-all-enemy-threat"
                  className={`inline-flex items-center gap-0.5 ${btnPad} rounded font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
                    showAllEnemyThreat
                      ? 'bg-[#6E1F1B] border-[#FF7664] text-[#FFE4E0]'
                      : 'bg-[#20252E] border-transparent text-[#F0A095] hover:bg-[#2B313D]'
                  }`}
                >
                  <AlertTriangle className="w-3 h-3" />
                  위험
                </button>

                <button
                  type="button"
                  data-testid="battle-toggle-vfx-intensity"
                  onClick={() => {
                    const next: SkillVfxIntensity =
                      skillVfxIntensity === 'HIGH' ? 'NORMAL' : skillVfxIntensity === 'NORMAL' ? 'LOW' : 'HIGH';
                    setSkillVfxIntensity(next);
                    try {
                      window.localStorage.setItem('gunungjeon_vfx_intensity', next);
                    } catch {
                      // ignore storage errors
                    }
                  }}
                  title="전투 스킬 이펙트 및 화면 흔들림 강도 전환"
                  className={`inline-flex items-center gap-0.5 ${btnPad} rounded border font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                    skillVfxIntensity === 'HIGH'
                      ? 'bg-[#3B2111] border-[#F59E0B] text-[#FDE68A]'
                      : skillVfxIntensity === 'NORMAL'
                      ? 'bg-[#1D2B38] border-[#60A5FA] text-[#BFDBFE]'
                      : 'bg-[#20252E] border-transparent text-[#9CA3AF]'
                  }`}
                >
                  <Zap className="w-3 h-3" />
                  연출:{skillVfxIntensity === 'HIGH' ? '화려' : skillVfxIntensity === 'NORMAL' ? '기본' : '간소'}
                </button>

                <button
                  type="button"
                  data-testid="battle-toggle-aura-btn"
                  onClick={toggleAuraSystem}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setShowAuraLegendModal(true);
                  }}
                  title="전장 오라 표시 ON/OFF (군주·군사·통솔/무력/지력/매력 95+)"
                  className={`inline-flex items-center gap-0.5 ${btnPad} rounded border font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                    auraEnabled
                      ? 'bg-[#2C241B] border-[#7C6A52] text-[#F5EFE2]'
                      : 'bg-[#20252E] border-transparent text-[#9CA3AF]'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  오라:{auraEnabled ? 'ON' : 'OFF'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowAuraLegendModal(true)}
                  className={`inline-flex items-center gap-0.5 ${btnPad} rounded bg-[#20252E] hover:bg-[#2C3340] font-semibold text-[#FDE68A] cursor-pointer whitespace-nowrap shrink-0`}
                  title="오라 우선순위 및 색상 안내"
                >
                  오라규칙
                </button>

                <button
                  type="button"
                  onClick={() => setShowFieldGuideModal(true)}
                  className={`inline-flex items-center gap-0.5 ${btnPad} rounded bg-[#20252E] hover:bg-[#2C3340] font-semibold text-[#D4A853] cursor-pointer whitespace-nowrap shrink-0`}
                  title="전장 도감"
                >
                  <BookOpen className="w-3 h-3" />
                  {isCompactBar && <span>도감</span>}
                </button>

                <div className="inline-flex items-center gap-0.5 rounded border border-[#4E3B28] bg-[#19140E] px-1 py-[1px] shrink-0">
                  <button
                    type="button"
                    data-testid="battle-zoom-out"
                    onClick={() => setBoardZoom((z) => clampBattleZoom(z - BATTLE_ZOOM_STEP))}
                    title="전장 축소"
                    className="p-0.5 text-[#D6C4A6] hover:text-[#FFE8B3] cursor-pointer"
                  >
                    <ZoomOut className="w-3 h-3" />
                  </button>
                  <span className="font-mono-num text-[9.5px] font-bold text-[#E6D6B8] min-w-[28px] text-center">
                    {Math.round(boardZoom * 100)}%
                  </span>
                  <button
                    type="button"
                    data-testid="battle-zoom-in"
                    onClick={() => setBoardZoom((z) => clampBattleZoom(z + BATTLE_ZOOM_STEP))}
                    title="전장 확대"
                    className="p-0.5 text-[#D6C4A6] hover:text-[#FFE8B3] cursor-pointer"
                  >
                    <ZoomIn className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    data-testid="battle-zoom-reset"
                    onClick={() => {
                      if (openWorldBiome === 'PUYANG') {
                        setBoardZoom(1.0);
                        const fx = boardViewportSize.w / 2 - PUYANG_INITIAL_CAMERA_CENTER.x;
                        const fy = boardViewportSize.h / 2 - PUYANG_INITIAL_CAMERA_CENTER.y;
                        setBoardPan({
                          x: Math.max(boardCameraLayout.minPanX, Math.min(0, fx)),
                          y: Math.max(boardCameraLayout.minPanY, Math.min(0, fy)),
                        });
                      } else {
                        setBoardZoom(DEFAULT_BATTLE_ZOOM);
                        setBoardPan({ x: 0, y: 0 });
                      }
                    }}
                    title={openWorldBiome === 'PUYANG' ? '기본 확대 (100%)' : '전체 맞춤 (45%)'}
                    className="inline-flex items-center gap-0.5 px-1 py-[1px] rounded bg-[#262018] hover:bg-[#362C20] text-[9.5px] font-bold text-[#E5BC66] cursor-pointer whitespace-nowrap"
                  >
                    <Maximize2 className="w-2.5 h-2.5" />
                    {openWorldBiome === 'PUYANG' ? '100%' : '맞춤'}
                  </button>
                </div>
              </div>
            );

            if (openWorldBiome === 'PUYANG' || isCompactBar) {
              return (
                <div className="min-w-0 w-full h-[34px] max-h-[36px] flex items-center justify-between gap-1 rounded bg-gradient-to-b from-[#2B2219] to-[#1A140F] border border-[#9E7E4C] px-1 py-0 shadow-md overflow-x-auto no-scrollbar shrink-0">
                  <div className="flex items-center gap-1 shrink-0">
                    {factionCluster}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {utilityControls}
                    {primaryControls}
                  </div>
                </div>
              );
            }

            return (
              <div className="min-w-0 w-full h-[34px] max-h-[36px] flex items-center justify-between gap-1.5 rounded bg-gradient-to-b from-[#2B2219] to-[#1A140F] border border-[#9E7E4C] px-1.5 py-0 shadow-md overflow-x-auto no-scrollbar shrink-0">
                <div className="flex items-center gap-1.5 shrink-0">
                  {factionCluster}
                  <div className="hidden lg:flex items-center">{meritWeatherCluster}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {utilityControls}
                  {primaryControls}
                </div>
              </div>
            );
          })()}

          {/* Conditional Skill/Tactic Aiming Banner or Battle Cry */}
          {(actionMode.kind === 'SKILL' || actionMode.kind === 'COMMANDER_TACTIC') ? (
            <div className="min-w-0 flex items-center justify-between gap-1.5 rounded-md bg-[#231911]/95 border border-[#6E5D48] px-2.5 py-1 shadow">
              <div className="flex items-center gap-1.5 min-w-0">
                <Sparkles className="w-3.5 h-3.5 text-[#E6D5B8] shrink-0" />
                <span className="text-[11px] font-bold text-[#F5E6C8] truncate">
                  {actionMode.kind === 'COMMANDER_TACTIC'
                    ? COMMANDER_TACTICS.find((t) => t.id === actionMode.tacticId)?.name ?? '군주 책략'
                    : actionMode.skill.name}{' '}
                  · 대상 선택
                </span>
              </div>
              <button
                onClick={() => {
                  setActionMode({ kind: 'MOVE_OR_ATTACK' });
                  setShowRingSkills(false);
                }}
                className="px-2 py-0.5 rounded bg-[#9E2B22] hover:bg-[#B8352B] border border-[#FCA5A5]/70 text-[10.5px] font-bold text-[#FFF4F4] cursor-pointer whitespace-nowrap shrink-0"
              >
                조준 취소
              </button>
            </div>
          ) : battleCry ? (
            <div className="min-w-0 px-2.5 py-0.5 rounded-md bg-[#221D15]/95 border border-[#5D4933] text-[10.5px] font-bold text-[#F5E6C8] truncate shadow">
              {battleCry}
            </div>
          ) : null}

          {/* Boss Pattern Telegraph Warning Strip (Counterplay visibility) */}
          {phase === 'ALLY' && bossTelegraphs.length > 0 && !endedRef.current && (
            <div
              data-testid="boss-telegraph-strip"
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-md bg-[#24110D]/95 border border-[#C94B38]/80 px-2 py-0.5 shadow"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-[#FF9B6A] shrink-0" />
              {bossTelegraphs.map((t) => (
                <div
                  key={t.bossUid}
                  title={t.telegraphText}
                  className={`inline-flex items-center gap-1.5 text-[10.5px] whitespace-nowrap shrink-0 pr-2 border-r border-[#4E231C] last:border-r-0 ${
                    t.isInterrupted
                      ? 'text-[#6FE3A8]'
                      : t.triggersThisEnemyPhase
                      ? 'text-[#FFD1C4] font-bold'
                      : 'text-[#D6B89C]'
                  }`}
                >
                  <span
                    className="px-1 py-[1px] rounded text-[9.5px] font-bold border"
                    style={{
                      borderColor: t.mechanic.accentColor,
                      color: t.mechanic.accentColor,
                      backgroundColor: 'rgba(18, 12, 10, 0.85)',
                    }}
                  >
                    {t.bossName} · {t.mechanic.name}
                  </span>
                  <span>
                    {t.isInterrupted
                      ? '봉쇄됨'
                      : t.triggersThisEnemyPhase
                      ? '이번 적 턴 발동!'
                      : t.conditionMet
                      ? '다음 짝수 턴 예고'
                      : 'HP 조건 대기'}
                  </span>
                  <span className="text-[10px] text-[#E6C7A3]">({t.mechanic.counterTip})</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Main Battlefield Row: Dynamic Tactical Sandtable Grid (Left) + Collapsible Live Tactical Inspector Panel (Right on >=xl) */}
        <div className="relative z-10 flex-1 min-h-0 flex gap-1.5">
          {/* Brief Full-Viewport Lightning Flash VFX on Yuji 천뢰 */}
          {lightningFlashKey > 0 && (
            <div
              key={lightningFlashKey}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[45] rounded-lg"
              style={{
                background:
                  'radial-gradient(circle at 60% 35%, rgba(224,242,254,0.34) 0%, rgba(56,189,248,0.12) 38%, transparent 72%)',
              }}
            />
          )}

          {/* Unobtrusive Bottom-Left Legendary Secret Arts Dock (Only visible for unlocked legends) */}
          <BattleSecretArtsDock
            secretArts={normalizedSecretArts}
            chargesUsed={secretArtChargesUsed}
            cooldowns={secretArtCooldowns}
            currentWeather={currentWeather}
            disabled={phase !== 'ALLY' || autoRunning}
            compact={compact}
            onActivateLegend={(id, nextWeather) => {
              const st = normalizedSecretArts[id];
              if (!st?.unlocked || phase !== 'ALLY' || autoRunning) return;
              const def = LEGENDARY_SECRET_ART_MAP[id];
              const spec = getLegendArtLevelSpec(id, st.level);
              const remaining = spec.maxChargesPerBattle - (secretArtChargesUsed[id] ?? 0);
              if (remaining <= 0 || (secretArtCooldowns[id] ?? 0) > 0) return;

              setSecretArtChargesUsed((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
              setSecretArtCooldowns((prev) => ({ ...prev, [id]: spec.cooldownTurns }));
              onRecordSecretArtActivation?.(id);
              playSfx('skill');

              const nextUnits = units.map((u) => ({ ...u, statuses: [...u.statuses] }));

              if (id === 'yuji') {
                const chosenWeather = nextWeather ?? currentWeather;
                setCurrentWeather(chosenWeather);
                const wInfo = WEATHER_INFO[chosenWeather];
                const livingEnemies = nextUnits
                  .filter((u) => u.team === 'ENEMY' && u.hp > 0)
                  .sort((a, b) => Number(Boolean(b.isBoss)) - Number(Boolean(a.isBoss)) || b.hp - a.hp);
                const targets = livingEnemies.slice(0, spec.lightningTargets ?? 1);
                let totalBoltDmg = 0;
                const hitNames: string[] = [];
                for (const enemy of targets) {
                  const boltDmg = Math.max(
                    45,
                    Math.round((enemy.stats.maxHp * (spec.lightningMaxHpPct ?? 12)) / 100)
                  );
                  enemy.hp = Math.max(0, enemy.hp - boltDmg);
                  totalBoltDmg += boltDmg;
                  const stunned =
                    Boolean(spec.lightningStunChancePct) &&
                    enemy.hp > 0 &&
                    Math.random() * 100 < (spec.lightningStunChancePct ?? 0);
                  if (stunned && !enemy.statuses.some((s) => s.type === 'STUN')) {
                    enemy.statuses.push({ type: 'STUN', turns: 1 });
                  }
                  if (spec.lightningArmorShredPct && enemy.hp > 0 && !enemy.statuses.some((s) => s.type === 'MORALE_DOWN')) {
                    enemy.statuses.push({ type: 'MORALE_DOWN', turns: 1 });
                  }
                  spawnPopup(
                    enemy.x,
                    enemy.y,
                    `⚡${stunned ? '기절+' : '천뢰 '}-${boltDmg}`,
                    'CRIT'
                  );
                  hitNames.push(`${enemy.name}(${boltDmg})`);
                }
                if (spec.weatherAllyAtkMagBonusPct) {
                  for (const ally of nextUnits) {
                    if (ally.team === 'ALLY' && ally.hp > 0 && !ally.statuses.some((s) => s.type === 'ATK_UP')) {
                      ally.statuses.push({ type: 'ATK_UP', turns: 1 });
                    }
                  }
                }
                setLightningFlashKey((k) => k + 1);
                setUnits(nextUnits);
                triggerImpactBanner(
                  `${def.title} ${def.name} · ${wInfo.name} 전환 & 천뢰!`,
                  hitNames.length > 0 ? `${hitNames.join(', ')} 강타 (100% 낙뢰)` : '전장 기상 전환 완료',
                  '#38BDF8'
                );
                addLog(
                  `[비기·우길] 기상을 [${wInfo.name}](으)로 바꾸며 100% 천뢰 낙뢰 발동! 총 ${totalBoltDmg.toLocaleString()} 피해 (${hitNames.join(', ')})`,
                  'WARN',
                  turn
                );
                checkBattleEnd(nextUnits, killTracker, turn);
                return;
              }

              if (id === 'zuoci') {
                let healedCount = 0;
                for (const ally of nextUnits) {
                  if (ally.team !== 'ALLY' || ally.hp <= 0) continue;
                  const healAmt = Math.max(
                    30,
                    Math.round((ally.stats.maxHp * (spec.healMaxHpPct ?? 14)) / 100)
                  );
                  ally.hp = Math.min(ally.stats.maxHp, ally.hp + healAmt);
                  ally.sp = Math.min(ally.stats.maxSp, ally.sp + (spec.spRestore ?? 15));
                  if (spec.cleanseCount) {
                    let left = spec.cleanseCount;
                    ally.statuses = ally.statuses.filter((s) => {
                      if (left > 0 && NEGATIVE_STATUS_TYPES.includes(s.type)) {
                        left -= 1;
                        return false;
                      }
                      return true;
                    });
                  }
                  if (spec.defEvadeBoostPct) {
                    ally.statuses.push({ type: 'DEF_UP', turns: spec.buffDurationTurns ?? 1 });
                    ally.statuses.push({ type: 'SHIELD', turns: spec.buffDurationTurns ?? 1 });
                  }
                  if (spec.atkMagBoostPct && !ally.statuses.some((s) => s.type === 'ATK_UP')) {
                    ally.statuses.push({ type: 'ATK_UP', turns: spec.buffDurationTurns ?? 2 });
                  }
                  spawnPopup(ally.x, ally.y, `+${healAmt} 결계`, 'HEAL');
                  healedCount += 1;
                }
                setUnits(nextUnits);
                triggerImpactBanner(
                  `${def.title} ${def.name} · 영혼 결계!`,
                  `아군 ${healedCount}부대 치유·기력·결계 부여`,
                  '#34D399'
                );
                addLog(
                  `[비기·좌자] 둔갑천서 영혼 결계 발동! 아군 ${healedCount}부대 병력 ${spec.healMaxHpPct}% 회복 및 결계 강화.`,
                  'INFO',
                  turn
                );
                return;
              }

              if (id === 'nanhua') {
                const nextTiles = tiles.map((row) => [...row]);
                const livingEnemies = nextUnits
                  .filter((u) => u.team === 'ENEMY' && u.hp > 0)
                  .sort((a, b) => Number(Boolean(b.isBoss)) - Number(Boolean(a.isBoss)) || b.hp - a.hp);
                const targets = livingEnemies.slice(0, spec.infernoTargets ?? 2);
                let totalDmg = 0;
                const hitNames: string[] = [];
                for (const enemy of targets) {
                  const dmg = Math.max(
                    45,
                    Math.round((enemy.stats.maxHp * (spec.infernoMaxHpPct ?? 14)) / 100)
                  );
                  enemy.hp = Math.max(0, enemy.hp - dmg);
                  totalDmg += dmg;
                  if (spec.enemySpDrain) {
                    enemy.sp = Math.max(0, enemy.sp - spec.enemySpDrain);
                  }
                  if (enemy.hp > 0 && !enemy.statuses.some((s) => s.type === 'BURN')) {
                    enemy.statuses.push({ type: 'BURN', turns: 2 });
                  }
                  if (enemy.hp > 0 && spec.enemyAtkMagDebuffPct && !enemy.statuses.some((s) => s.type === 'MORALE_DOWN')) {
                    enemy.statuses.push({ type: 'MORALE_DOWN', turns: 1 });
                  }
                  igniteSingleTile(nextTiles, enemy.x, enemy.y, currentWeatherRef.current);
                  spawnPopup(enemy.x, enemy.y, `🔥업화 -${dmg}`, 'CRIT');
                  hitNames.push(`${enemy.name}(${dmg})`);
                }
                setTiles(nextTiles);
                setUnits(nextUnits);
                triggerImpactBanner(
                  `${def.title} ${def.name} · 태평요술 업화진!`,
                  hitNames.length > 0 ? `${hitNames.join(', ')} 화염 강타` : '적진 화계 점화',
                  '#F87171'
                );
                addLog(
                  `[비기·남화노선] 태평요술 업화진 발동! 총 ${totalDmg.toLocaleString()} 피해 및 화계 점화 (${hitNames.join(', ')})`,
                  'WARN',
                  turn
                );
                checkBattleEnd(nextUnits, killTracker, turn);
                return;
              }

              if (id === 'zixu') {
                const refreshedNames: string[] = [];
                for (const ally of nextUnits) {
                  if (ally.team !== 'ALLY' || ally.hp <= 0) continue;
                  if (!ally.statuses.some((s) => s.type === 'ATK_UP')) {
                    ally.statuses.push({ type: 'ATK_UP', turns: spec.buffDurationTurns ?? 2 });
                  }
                  if (spec.spRestore) {
                    ally.sp = Math.min(ally.stats.maxSp, ally.sp + spec.spRestore);
                  }
                  spawnPopup(ally.x, ally.y, '✦성수 강화', 'INFO');
                }
                if (spec.refreshActedCount) {
                  const actedAllies = nextUnits
                    .filter((u) => u.team === 'ALLY' && u.hp > 0 && u.hasActed)
                    .sort((a, b) => b.stats.atk + b.stats.mag - (a.stats.atk + a.stats.mag))
                    .slice(0, spec.refreshActedCount);
                  for (const ally of actedAllies) {
                    ally.hasActed = false;
                    refreshedNames.push(ally.name);
                    spawnPopup(ally.x, ally.y, '↻재행동!', 'HEAL');
                  }
                }
                setUnits(nextUnits);
                triggerImpactBanner(
                  `${def.title} ${def.name} · 성수천기 회천!`,
                  refreshedNames.length > 0
                    ? `전군 강화 + ${refreshedNames.join(', ')} 재행동 부여`
                    : '전군 공격·책략·기력 폭증',
                  '#C084FC'
                );
                addLog(
                  `[비기·자허상인] 성수천기 회천 발동! 전군 강화${refreshedNames.length > 0 ? ` 및 [${refreshedNames.join(', ')}] 재행동` : ''}.`,
                  'INFO',
                  turn
                );
              }
            }}
          />

          {/* Beveled Hanmal-Style Tactical Map Sandtable Viewport (Supports Free Zoom, Pinch & Bounded Touch Pan) */}
          <div
            ref={boardViewportRef}
            data-testid="battle-board-viewport"
            onWheel={(e) => {
              if (e.deltaY === 0) return;
              const delta = e.deltaY < 0 ? 0.1 : -0.1;
              setBoardZoom((z) => clampBattleZoom(z + delta));
            }}
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse' && e.button !== 0) return;
              activePointersRef.current.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
              if (activePointersRef.current.size === 2) {
                const pts = Array.from(activePointersRef.current.values());
                const dist = Math.hypot(pts[0].clientX - pts[1].clientX, pts[0].clientY - pts[1].clientY);
                pinchRef.current = { active: true, startDist: Math.max(10, dist), startZoom: boardZoom };
                boardDragRef.current.pointerId = null;
                return;
              }
              boardDragRef.current = {
                pointerId: e.pointerId,
                startClientX: e.clientX,
                startClientY: e.clientY,
                originPanX: boardCameraLayout.panX,
                originPanY: boardCameraLayout.panY,
                moved: false,
              };
            }}
            onPointerMove={(e) => {
              if (activePointersRef.current.has(e.pointerId)) {
                activePointersRef.current.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
              }
              if (pinchRef.current.active && activePointersRef.current.size >= 2) {
                const pts = Array.from(activePointersRef.current.values());
                const dist = Math.hypot(pts[0].clientX - pts[1].clientX, pts[0].clientY - pts[1].clientY);
                const nextZoom = clampBattleZoom(pinchRef.current.startZoom * (dist / pinchRef.current.startDist));
                scheduleBoardZoom(nextZoom);
                return;
              }
              const drag = boardDragRef.current;
              if (drag.pointerId !== e.pointerId) return;
              if (e.pointerType === 'mouse' && (e.buttons & 1) === 0) {
                drag.pointerId = null;
                drag.moved = false;
                return;
              }
              const canPan = boardCameraLayout.minPanX < 0 || boardCameraLayout.minPanY < 0;
              if (!canPan) return;
              const rotatedDom =
                isStageRotated || Boolean(boardViewportRef.current?.closest('[data-rotated="true"]'));
              const { dx, dy } = transformPointerDeltaToBoardLocal(
                e.clientX - drag.startClientX,
                e.clientY - drag.startClientY,
                rotatedDom
              );
              if (!drag.moved && Math.hypot(dx, dy) >= 7) {
                drag.moved = true;
              }
              if (drag.moved) {
                scheduleBoardPan({
                  x: Math.max(boardCameraLayout.minPanX, Math.min(boardCameraLayout.maxPanX, drag.originPanX + dx)),
                  y: Math.max(boardCameraLayout.minPanY, Math.min(boardCameraLayout.maxPanY, drag.originPanY + dy)),
                });
              }
            }}
            onPointerUp={(e) => {
              activePointersRef.current.delete(e.pointerId);
              if (activePointersRef.current.size < 2) {
                pinchRef.current.active = false;
              }
              if (boardDragRef.current.pointerId === e.pointerId && boardDragRef.current.moved) {
                suppressCellClickRef.current = true;
                if (suppressClickTimerRef.current !== null) {
                  window.clearTimeout(suppressClickTimerRef.current);
                }
                suppressClickTimerRef.current = window.setTimeout(() => {
                  suppressClickTimerRef.current = null;
                  suppressCellClickRef.current = false;
                }, 40);
              }
              if (boardDragRef.current.pointerId === e.pointerId) {
                boardDragRef.current.pointerId = null;
              }
            }}
            onPointerCancel={(e) => {
              activePointersRef.current.delete(e.pointerId);
              if (activePointersRef.current.size < 2) {
                pinchRef.current.active = false;
              }
              if (boardDragRef.current.pointerId === e.pointerId) {
                boardDragRef.current.pointerId = null;
              }
            }}
            onClickCapture={(e) => {
              if (suppressCellClickRef.current) {
                e.stopPropagation();
                e.preventDefault();
                suppressCellClickRef.current = false;
              }
            }}
            className="relative flex-1 min-w-0 min-h-0 overflow-hidden touch-none select-none rounded-md border-2 border-[#A88652] bg-[#1F261A]"
          >
            {/* Viewport-only DPR Canvas2D renderer for 1800×1320 Puyang world (Terrain -> 6×3 Respawn -> Fortresses) */}
            {openWorldBiome === 'PUYANG' && boardCameraLayout.ready && (
              <BattlePuyangCanvas
                meta={puyangMeta}
                camX={-boardCameraLayout.panX / boardCameraLayout.renderScale}
                camY={-boardCameraLayout.panY / boardCameraLayout.renderScale}
                zoom={boardCameraLayout.renderScale}
                vpW={boardViewportSize.w}
                vpH={boardViewportSize.h}
                allySpawnRemaining={allySpawnRemaining}
                enemySpawnRemaining={enemySpawnRemaining}
                wave2SpawnRect={wave2SpawnRect}
                wave2SpawnRemaining={wave2SpawnRemaining}
              />
            )}
            {/* Low-memory viewport-sized topmost unit label layer (skips offscreen units) */}
            {openWorldBiome === 'PUYANG' && boardCameraLayout.ready && (
              <PuyangUnitLabelOverlay
                units={units}
                worldW={PUYANG_WORLD_W}
                worldH={PUYANG_WORLD_H}
                tileSize={PUYANG_TILE_SIZE}
                selectedUid={selectedUid}
                camX={-boardCameraLayout.panX / boardCameraLayout.renderScale}
                camY={-boardCameraLayout.panY / boardCameraLayout.renderScale}
                zoom={boardCameraLayout.renderScale}
                vpW={boardViewportSize.w}
                vpH={boardViewportSize.h}
              />
            )}

            {/* Board wrapper (screen shake disabled for zero-jitter, lag-free rendering) */}
            <div className="relative z-[2] w-full h-full">
            <div
              data-testid="battle-board-grid"
              className={openWorldBiome === 'PUYANG' ? 'relative p-0' : 'relative grid gap-0 p-0'}
              style={
                boardCameraLayout.ready
                  ? openWorldBiome === 'PUYANG'
                    ? {
                        width: `${PUYANG_WORLD_W}px`,
                        height: `${PUYANG_WORLD_H}px`,
                        transform: `translate3d(${boardCameraLayout.panX}px, ${boardCameraLayout.panY}px, 0) scale(${boardCameraLayout.renderScale})`,
                        transformOrigin: '0 0',
                      }
                    : {
                        width: `${boardCameraLayout.layoutW}px`,
                        height: `${boardCameraLayout.layoutH}px`,
                        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                        transform: `translate3d(${boardCameraLayout.panX}px, ${boardCameraLayout.panY}px, 0) scale(${boardCameraLayout.renderScale})`,
                        transformOrigin: '0 0',
                      }
                  : {
                      width: '100%',
                      height: '100%',
                      gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                      gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                      transform: 'translate3d(0, 0, 0)',
                    }
              }
            >
              {/* Non-Puyang biomes keep their seamless painted terrain backdrop */}
              {openWorldBiome !== 'PUYANG' && (
                <BattleTerrainBackdrop
                  tiles={tiles}
                  cols={cols}
                  rows={rows}
                  biome={openWorldBiome}
                  puyangMeta={null}
                />
              )}
          {(() => {
              // Hoist viewport-cull bounds outside gridCells.map for smooth 30×22 panning
              const cullPuyang = openWorldBiome === 'PUYANG' && boardCameraLayout.ready;
              let minCol = 0;
              let maxCol = cols - 1;
              let minRow = 0;
              let maxRow = rows - 1;
              if (cullPuyang) {
                const camX = -boardCameraLayout.panX / boardCameraLayout.renderScale;
                const camY = -boardCameraLayout.panY / boardCameraLayout.renderScale;
                const visW = boardViewportSize.w / boardCameraLayout.renderScale;
                const visH = boardViewportSize.h / boardCameraLayout.renderScale;
                minCol = Math.max(0, Math.floor(camX / PUYANG_TILE_SIZE) - 1);
                maxCol = Math.min(cols - 1, Math.ceil((camX + visW) / PUYANG_TILE_SIZE) + 1);
                minRow = Math.max(0, Math.floor(camY / PUYANG_TILE_SIZE) - 1);
                maxRow = Math.min(rows - 1, Math.ceil((camY + visH) / PUYANG_TILE_SIZE) + 1);
              }
              return gridCells.map(({ x, y, tileKey }) => {
              if (cullPuyang) {
                const hasUnitHere = aliveUnitByCoord.has(tileKey);
                if (!hasUnitHere && (x < minCol || x > maxCol || y < minRow || y > maxRow)) {
                  return null;
                }
              }
              const terrain = tiles[y]?.[x] ?? 'PLAIN';
              const tInfo = TERRAIN_INFO[terrain];
              const unit = aliveUnitByCoord.get(tileKey);
              const isSelected = Boolean(unit && unit.uid === selectedUid);
              const isReachable = !unit && reachableTiles.has(tileKey);

              const isInspectedEnemyTile = Boolean(inspectedEnemy && inspectedEnemy.x === x && inspectedEnemy.y === y);
              const isEnemyDirectRange = Boolean(
                inspectedEnemyEnvelope &&
                  (inspectedEnemyEnvelope.directAttackTiles.has(tileKey) ||
                    inspectedEnemyEnvelope.directSkillTiles.has(tileKey))
              );
              const isEnemyMoveThreat = Boolean(
                !isEnemyDirectRange &&
                  inspectedEnemyEnvelope &&
                  (inspectedEnemyEnvelope.moveAttackTiles.has(tileKey) ||
                    inspectedEnemyEnvelope.moveSkillTiles.has(tileKey))
              );
              const isEnemyMoveOnly = Boolean(
                !isEnemyDirectRange &&
                  !isEnemyMoveThreat &&
                  inspectedEnemyEnvelope?.moveTiles.has(tileKey)
              );
              const isGlobalThreat = Boolean(
                !inspectedEnemyEnvelope &&
                  allEnemyThreat &&
                  (allEnemyThreat.attackThreat.has(tileKey) ||
                    allEnemyThreat.skillThreat.has(tileKey))
              );

              const isAttackable = Boolean(
                actionMode.kind === 'MOVE_OR_ATTACK' &&
                  selectedUnit &&
                  !selectedUnit.hasActed &&
                  unit &&
                  unit.team === 'ENEMY' &&
                  manhattanDist(selectedUnit.x, selectedUnit.y, x, y) <= selectedUnitEffRange
              );

              const isSkillRange = Boolean(
                actionMode.kind === 'COMMANDER_TACTIC' ||
                  (actionMode.kind === 'SKILL' &&
                    selectedUnit &&
                    manhattanDist(selectedUnit.x, selectedUnit.y, x, y) <= activeCastRange)
              );

              const isAoePreview = Boolean(
                isHoverCellValidTarget &&
                  hoveredCell &&
                  (actionMode.kind === 'COMMANDER_TACTIC'
                    ? actionMode.tacticId === 'CMD_CHAIN_FIRE'
                      ? hoveredCell.x === x && hoveredCell.y === y
                      : Math.max(Math.abs(hoveredCell.x - x), Math.abs(hoveredCell.y - y)) <= 1
                    : manhattanDist(hoveredCell.x, hoveredCell.y, x, y) <= activeAoeRadius)
              );

              const isFlashing = Boolean(unit && flashingUids[unit.uid]);
              const actingKind = unit ? actingAnims[unit.uid] : undefined;
              const hitKind = unit ? hitAnims[unit.uid] : undefined;
              const cellVfxList = cellVfxByCoord.get(tileKey);
              const cellPopups = popupsByCoord.get(tileKey);

              const coopBadge = unit ? coopGridBadgeMap.get(unit.uid) : undefined;
              const unitTerrainMod = unit
                ? unitTerrainModByUid.get(unit.uid) ?? null
                : null;
              const isHoveredEmptyMove = Boolean(!unit && isReachable && hoveredCell?.x === x && hoveredCell?.y === y && selectedUnit);
              const hoveredEmptyMod = isHoveredEmptyMove ? hoveredMoveTerrainMod : null;

              const isBossDangerTile = Boolean(
                phase === 'ALLY' && (bossDangerTileKeys.has(tileKey) || hasGlobalBossTelegraph)
              );

              const unitFormIdForTile: FormationId = unit
                ? unit.formationId ?? (unit.team === 'ALLY' ? formationId : enemyFormationId)
                : formationId;
              const isUnitFocused = Boolean(
                unit && (focusedUnitUid === unit.uid || isSelected || isInspectedEnemyTile)
              );
              const unitHasActedVisual = Boolean(
                unit && unit.team === 'ALLY' && unit.hasActed && cantoUnitUid !== unit.uid
              );
              const isHoveredCell = hoveredCell?.x === x && hoveredCell?.y === y;
              const tileVisualW = boardCameraLayout.ready
                ? (boardCameraLayout.layoutW * boardCameraLayout.renderScale) / Math.max(1, cols)
                : compact
                ? 60
                : 120;
              const tileVisualH = boardCameraLayout.ready
                ? (boardCameraLayout.layoutH * boardCameraLayout.renderScale) / Math.max(1, rows)
                : compact
                ? 48
                : 96;
              const isDenseBoard = tileVisualW < 96 || tileVisualH < 78;
              const isVeryDenseBoard = tileVisualW < 64 || tileVisualH < 52;

              const unitAura = unit && auraEnabled ? resolveUnitBattleAura(unit) : null;
              const unitAuraVisible = Boolean(
                unit &&
                  unitAura &&
                  isTileVisibleInViewport({
                    tileX: x,
                    tileY: y,
                    cols,
                    rows,
                    layoutW: boardCameraLayout.layoutW,
                    layoutH: boardCameraLayout.layoutH,
                    viewportW: boardViewportSize.w,
                    viewportH: boardViewportSize.h,
                    panX: boardCameraLayout.panX,
                    panY: boardCameraLayout.panY,
                    renderScale: boardCameraLayout.renderScale,
                  })
              );
              const unitFaction = unit && unit.team === 'ALLY' ? HERO_TEMPLATES[unit.heroId]?.faction : undefined;
              const unitFactionTheme = unit ? resolveFactionNameplateTheme(unit, unitFaction) : null;
              const unitRankOrb = unit ? computeUnitRankOrb(unit) : null;
              const unitBannerChar = unit ? resolveClanBannerChar(unit) : null;
              const unitIsNaval = unit ? isUnitNavalVisual(unit, terrain) : false;
              const unitIsTurtle = unit && unitIsNaval ? isTurtleShipUnit(unit) : false;
              const unitChevron = unit ? resolveUnitTacticalChevron(unit, isSelected, isAttackable) : 'NONE';
              const unitVortex = unit ? shouldShowVortexRing(unit, terrain) : false;
              let attackPreviewDmg: number | undefined;
              let attackIsRanged: boolean | undefined;
              if (phase === 'ALLY' && !autoRunning && isAttackable && selectedUnit && unit) {
                const distToTarget = manhattanDist(selectedUnit.x, selectedUnit.y, x, y);
                const selFam = TROOP_CLASSES[selectedUnit.troopClass].family;
                attackIsRanged = distToTarget > 1 || selFam === 'ARCHER' || selFam === 'STRATEGIST';
                const attForm: FormationId = selectedUnit.formationId ?? formationId;
                const est = previewAttackDamage({
                  attacker: selectedUnit,
                  defender: unit,
                  allUnits: units,
                  bonds,
                  weather: currentWeather,
                  targetTerrain: terrain,
                  attackerTerrain: tiles[selectedUnit.y]?.[selectedUnit.x] ?? 'PLAIN',
                  formationId: attForm,
                  attackerFormationId: attForm,
                  defenderFormationId: unit.formationId ?? enemyFormationId,
                  formationLevel: getDocLv(attForm),
                  formationLevels,
                  formationGrades,
                });
                attackPreviewDmg = Math.max(1, Math.round(est.estimatedDamage));
              }

              const bridgeOrientation: 'H' | 'V' | null = null;
              let moveDir: 'U' | 'D' | 'L' | 'R' | null = null;
              if (
                phase === 'ALLY' &&
                !autoRunning &&
                isReachable &&
                !unit &&
                selectedUnit &&
                manhattanDist(selectedUnit.x, selectedUnit.y, x, y) === 1
              ) {
                if (y < selectedUnit.y) moveDir = 'U';
                else if (y > selectedUnit.y) moveDir = 'D';
                else if (x < selectedUnit.x) moveDir = 'L';
                else if (x > selectedUnit.x) moveDir = 'R';
              }

              const cellNode = (
                <BattleGridCell
                  key={tileKey}
                  x={x}
                  y={y}
                  terrain={terrain}
                  fireTurnsLeft={terrain === 'SCORCHED' ? fireTileTimers[tileKey] : undefined}
                  unit={unit}
                  isSelected={isSelected}
                  isReachable={isReachable}
                  isSelectedCantoActive={isSelectedCantoActive}
                  isInspectedEnemyTile={isInspectedEnemyTile}
                  isEnemyDirectRange={isEnemyDirectRange}
                  isEnemyMoveThreat={isEnemyMoveThreat}
                  isEnemyMoveOnly={isEnemyMoveOnly}
                  isGlobalThreat={isGlobalThreat}
                  isBossDangerTile={isBossDangerTile}
                  isAttackable={isAttackable}
                  isSkillRange={isSkillRange}
                  isAoePreview={isAoePreview}
                  isFlashing={isFlashing}
                  actingKind={actingKind}
                  hitKind={hitKind}
                  cellVfxList={cellVfxList}
                  cellPopups={cellPopups}
                  coopRole={coopBadge?.role}
                  coopTone={coopBadge?.tone}
                  hasUnitTerrainMod={Boolean(unitTerrainMod)}
                  unitTerrainDefBonusPct={unitTerrainMod?.defBonusPct}
                  unitTerrainAtkModPct={unitTerrainMod?.atkModPct}
                  unitTerrainMoveCost={unitTerrainMod?.moveCost}
                  hoveredEmptyModShortBadge={hoveredEmptyMod?.shortBadge}
                  unitFormIdForTile={unitFormIdForTile}
                  isUnitFocused={isUnitFocused}
                  unitHasActedVisual={unitHasActedVisual}
                  isHoveredCell={isHoveredCell}
                  compact={compact}
                  compactLandscape={compactLandscape}
                  forcedLandscape={forcedLandscape}
                  isDenseBoard={isDenseBoard}
                  isVeryDenseBoard={isVeryDenseBoard}
                  isAzureDragonTest={false}
                  auraDef={unitAura}
                  showAuraInViewport={unitAuraVisible}
                  isNaval={unitIsNaval}
                  isTurtleShip={unitIsTurtle}
                  clanBannerChar={unitBannerChar}
                  rankOrb={unitRankOrb}
                  factionTheme={unitFactionTheme}
                  chevronTone={unitChevron}
                  showVortex={unitVortex}
                  attackPreviewDmg={attackPreviewDmg}
                  attackIsRanged={attackIsRanged}
                  bridgeOrientation={bridgeOrientation}
                  roadHint={
                    openWorldBiome !== 'PUYANG' &&
                    terrain === 'PLAIN' &&
                    (y === Math.floor(rows / 2) ||
                      tiles[y]?.[x - 1] === 'FORTRESS' ||
                      tiles[y]?.[x + 1] === 'FORTRESS')
                  }
                  moveDir={moveDir}
                  isEnemySpawnZone={false}
                  isAllySpawnZone={false}
                  useMountedTokenStyle={openWorldBiome === 'PUYANG'}
                  onCellClick={stableCellClick}
                  onCellHover={stableCellHover}
                  onCellLeave={stableCellLeave}
                />
              );
              if (openWorldBiome === 'PUYANG') {
                return (
                  <div
                    key={tileKey}
                    style={{
                      position: 'absolute',
                      left: `${x * PUYANG_TILE_SIZE}px`,
                      top: `${y * PUYANG_TILE_SIZE}px`,
                      width: `${PUYANG_TILE_SIZE}px`,
                      height: `${PUYANG_TILE_SIZE}px`,
                    }}
                  >
                    {cellNode}
                  </div>
                );
              }
              return cellNode;
          });
          })()}

          {/* Unit labels are rendered on the viewport-sized PuyangUnitLabelOverlay layer above */}

          {/* BOARD-WIDE ATTACK TRAJECTORIES (ARROW VOLLEYS, CAVALRY WAKES, SPEAR LANCES, BLADE WAVES, ARCANE BEAMS) */}
          <BoardTrajectoryOverlay trajectories={trajectories} cols={cols} rows={rows} />
          <CritSkillParticleOverlay bursts={critParticleBursts} cols={cols} rows={rows} />

          {/* Continuous open-world 2D battlefield — no artificial center seam line */}

          {/* AMBIENT WAR EMBERS & WEATHER ATMOSPHERE OVERLAYS (skipped in LOW VFX mode) */}
          {!compact && skillVfxIntensity !== 'LOW' && <BattleAmbientOverlay weather={currentWeather} />}

          {/* REFERENCE-STYLE CURVED ARC COMMAND MENU (dark red-brown brush-stroke circular badges) */}
          {ringUnit && ringPos && phase === 'ALLY' && !autoRunning && (
            <div
              className="absolute z-40 pointer-events-none"
              style={{
                left: `${ringPos.leftPct}%`,
                top: `${ringPos.topPct}%`,
              }}
            >
              <div
                className={`relative -translate-x-1/2 -translate-y-1/2 ${
                  compact ? 'w-[186px] h-[186px]' : 'w-[216px] h-[216px]'
                }`}
              >
                {/* Soft glowing cyan-sage arc guide path matching reference command wheel */}
                <svg
                  viewBox="0 0 220 220"
                  className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
                  aria-hidden="true"
                >
                  <circle
                    cx="110"
                    cy="110"
                    r="82"
                    fill="none"
                    stroke="rgba(167, 243, 208, 0.42)"
                    strokeWidth="2.4"
                    strokeDasharray="10 6"
                  />
                  <circle
                    cx="110"
                    cy="110"
                    r="82"
                    fill="none"
                    stroke="rgba(110, 231, 183, 0.2)"
                    strokeWidth="9"
                  />
                </svg>

                {ringUnit.team === 'ALLY' ? (() => {
                  const ringIncap = ringUnit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION');
                  const arrowSkill = ringUnitSkills.find((sk) =>
                    sk.id === 'tac_rain_arrows' ||
                    /화살|연주|화전|만연주|연노|arrow|bow/i.test(`${sk.id} ${sk.name}`)
                  ) ?? null;
                  const canActNow = (!ringUnit.hasActed || cantoUnitUid === ringUnit.uid) && !ringIncap;
                  const canCastNow = !ringUnit.hasActed && !ringIncap;

                  const badgeSize = compact ? 48 : 54;
                  const radius = compact ? 74 : 84;
                  const arcStyle = (deg: number): React.CSSProperties => {
                    const rad = (deg * Math.PI) / 180;
                    const x = 50 + (Math.cos(rad) * radius) / (compact ? 1.86 : 2.16);
                    const y = 50 + (Math.sin(rad) * radius) / (compact ? 1.86 : 2.16);
                    return {
                      left: `${x}%`,
                      top: `${y}%`,
                      width: `${badgeSize}px`,
                      height: `${badgeSize}px`,
                      transform: 'translate(-50%, -50%)',
                    };
                  };

                  const renderBrushRing = (active = false) => (
                    <svg
                      viewBox="0 0 64 64"
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-[3px] w-[calc(100%+6px)] h-[calc(100%+6px)]"
                    >
                      <circle
                        cx="32"
                        cy="32"
                        r="28.5"
                        fill="none"
                        stroke={active ? '#F6D38A' : '#B7845A'}
                        strokeWidth="2.8"
                        strokeDasharray="18 3 9 2.5 22 2"
                        opacity="0.92"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r="25.5"
                        fill="none"
                        stroke="#4A1A12"
                        strokeWidth="4.2"
                        opacity="0.95"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r="29.8"
                        fill="none"
                        stroke="rgba(36, 12, 8, 0.85)"
                        strokeWidth="1.6"
                        strokeDasharray="12 4 7 3"
                      />
                    </svg>
                  );

                  const brushBtnClass =
                    'pointer-events-auto absolute rounded-full flex flex-col items-center justify-center text-[#FFF4E0] transition-transform duration-150 hover:scale-110 cursor-pointer shadow-[0_6px_16px_rgba(0,0,0,0.68),inset_0_2px_6px_rgba(255,210,160,0.18)]';
                  const brushBg: React.CSSProperties = {
                    background: 'radial-gradient(circle at 36% 28%, #5B2B1E 0%, #33150E 64%, #1C0A07 100%)',
                  };
                  const brushActiveBg: React.CSSProperties = {
                    background: 'radial-gradient(circle at 36% 28%, #7D3322 0%, #4A1B12 64%, #240C08 100%)',
                  };

                  return (
                  <>
                    {/* 1) 일반 — top-left / 120° arc */}
                    {canActNow && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActionMode({ kind: 'MOVE_OR_ATTACK' });
                          setShowRingSkills(false);
                          setRingUnitUid(null);
                        }}
                        style={{ ...arcStyle(-138), ...brushBg }}
                        className={brushBtnClass}
                      >
                        {renderBrushRing(true)}
                        <Swords className="w-3.5 h-3.5 text-[#FBE1B5] drop-shadow" />
                        <span
                          className={`${compact ? 'text-[10.5px]' : 'text-[11.5px]'} font-black leading-none mt-0.5 tracking-tight`}
                          style={{ textShadow: '0 1px 3px #000' }}
                        >
                          {cantoUnitUid === ringUnit.uid ? '재이동' : '일반'}
                        </span>
                      </button>
                    )}

                    {/* 2) 화살 — mid-left / 180° arc */}
                    {canActNow && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          playSfx('select');
                          if (arrowSkill) {
                            setActionMode({ kind: 'SKILL', skill: arrowSkill });
                            setShowRingSkills(false);
                            setRingUnitUid(null);
                          } else {
                            setActionMode({ kind: 'MOVE_OR_ATTACK' });
                            setShowRingSkills(false);
                            setRingUnitUid(null);
                          }
                        }}
                        style={{ ...arcStyle(180), ...brushBg }}
                        className={brushBtnClass}
                        title={arrowSkill ? `${arrowSkill.name} 발사` : '사거리 일반 공격'}
                      >
                        {renderBrushRing(Boolean(arrowSkill))}
                        <Crosshair className="w-3.5 h-3.5 text-[#F5C59A] drop-shadow" />
                        <span
                          className={`${compact ? 'text-[10.5px]' : 'text-[11.5px]'} font-black leading-none mt-0.5 tracking-tight`}
                          style={{ textShadow: '0 1px 3px #000' }}
                        >
                          화살
                        </span>
                      </button>
                    )}

                    {/* 3) 스킬 — lower-left / 132° arc (with compact SP readout tucked underneath) */}
                    {canCastNow && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          playSfx('select');
                          setShowRingSkills((prev) => !prev);
                        }}
                        style={{ ...arcStyle(132), ...(showRingSkills ? brushActiveBg : brushBg) }}
                        className={brushBtnClass}
                      >
                        {renderBrushRing(showRingSkills)}
                        <Star className="w-3.5 h-3.5 text-[#FFE08A] fill-[#F59E0B] drop-shadow" />
                        <span
                          className={`${compact ? 'text-[10px]' : 'text-[11px]'} font-black leading-none mt-0.5 tracking-tight`}
                          style={{ textShadow: '0 1px 3px #000' }}
                        >
                          스킬
                        </span>
                        <span
                          className="pointer-events-none absolute -bottom-[11px] left-1/2 -translate-x-1/2 whitespace-nowrap font-mono-num text-[9px] font-bold text-[#FFF6DE]"
                          style={{ textShadow: '0 1px 2px #000, 0 0 3px #000' }}
                        >
                          기력 {ringUnit.sp}
                        </span>
                      </button>
                    )}

                    {/* 4) 방어 — bottom / 88° arc */}
                    {canCastNow && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowRingSkills(false);
                          setRingUnitUid(null);
                          executeGuard(ringUnit);
                        }}
                        style={{ ...arcStyle(88), ...brushBg }}
                        className={brushBtnClass}
                      >
                        {renderBrushRing(false)}
                        <Shield className="w-3.5 h-3.5 text-[#D8C2A2] drop-shadow" />
                        <span
                          className={`${compact ? 'text-[10.5px]' : 'text-[11.5px]'} font-black leading-none mt-0.5 tracking-tight`}
                          style={{ textShadow: '0 1px 3px #000' }}
                        >
                          방어
                        </span>
                      </button>
                    )}

                    {/* 5) 정보 — lower-right / 42° arc */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        playSfx('select');
                        setFailedInfoSrc(null);
                        setInfoModalUid(ringUnit.uid);
                        setInfoModalTab('ABILITY');
                        setSelectedInfoSkillId(null);
                        setShowInfoBio(false);
                        setRingUnitUid(null);
                        setShowRingSkills(false);
                      }}
                      style={{ ...arcStyle(42), ...brushBg }}
                      className={brushBtnClass}
                    >
                      {renderBrushRing(false)}
                      <Info className="w-3.5 h-3.5 text-[#EEDBB8] drop-shadow" />
                      <span
                        className={`${compact ? 'text-[10.5px]' : 'text-[11.5px]'} font-black leading-none mt-0.5 tracking-tight`}
                        style={{ textShadow: '0 1px 3px #000' }}
                      >
                        정보
                      </span>
                    </button>

                    {/* Optional contextual 일기토 on upper-right arc */}
                    {(() => {
                      const duelTargets = canTriggerHeroDuel(
                        ringUnit,
                        units.filter((u) => u.team === 'ENEMY'),
                        duelUsedThisBattle
                      );
                      if (duelTargets.length === 0) return null;
                      const primaryDuelTarget = duelTargets.find((e) => e.isBoss) ?? duelTargets[0];
                      return (
                        <button
                          data-testid="radial-duel-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            openHeroDuelModal(ringUnit, primaryDuelTarget);
                          }}
                          style={{ ...arcStyle(-42), ...brushActiveBg }}
                          className={brushBtnClass}
                        >
                          {renderBrushRing(true)}
                          <Swords className="w-3.5 h-3.5 text-[#FCA5A5]" />
                          <span
                            className={`${compact ? 'text-[9.5px]' : 'text-[10.5px]'} font-black leading-none mt-0.5`}
                            style={{ textShadow: '0 1px 3px #000' }}
                          >
                            일기토
                          </span>
                        </button>
                      );
                    })()}

                    {/* Optional contextual 이동취소 on mid-right arc */}
                    {canUndoSelectedMove && undoMove?.uid === ringUnit.uid && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUndoMove();
                        }}
                        style={{ ...arcStyle(-2), ...brushBg }}
                        className={brushBtnClass}
                      >
                        {renderBrushRing(true)}
                        <Undo2 className="w-3.5 h-3.5 text-[#BAE6FD]" />
                        <span
                          className={`${compact ? 'text-[9px]' : 'text-[9.5px]'} font-black leading-none mt-0.5`}
                          style={{ textShadow: '0 1px 3px #000' }}
                        >
                          취소
                        </span>
                      </button>
                    )}
                  </>
                  );
                })() : (() => {
                  const canAttackEnemyFromSelected = Boolean(
                    !inspectMode &&
                      selectedUnit &&
                      !selectedUnit.hasActed &&
                      !isSelectedIncapacitated &&
                      manhattanDist(selectedUnit.x, selectedUnit.y, ringUnit.x, ringUnit.y) <=
                        getEffectiveAttackRange(selectedUnit, tiles[selectedUnit.y]?.[selectedUnit.x] ?? 'PLAIN')
                  );
                  const badgeSize = compact ? 46 : 52;
                  const radius = compact ? 70 : 80;
                  const enemyArcStyle = (deg: number): React.CSSProperties => {
                    const rad = (deg * Math.PI) / 180;
                    const x = 50 + (Math.cos(rad) * radius) / (compact ? 1.86 : 2.16);
                    const y = 50 + (Math.sin(rad) * radius) / (compact ? 1.86 : 2.16);
                    return {
                      left: `${x}%`,
                      top: `${y}%`,
                      width: `${badgeSize}px`,
                      height: `${badgeSize}px`,
                      transform: 'translate(-50%, -50%)',
                    };
                  };
                  const renderBrushRing = (active = false) => (
                    <svg
                      viewBox="0 0 64 64"
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-[3px] w-[calc(100%+6px)] h-[calc(100%+6px)]"
                    >
                      <circle cx="32" cy="32" r="28.5" fill="none" stroke={active ? '#FCA5A5' : '#B7845A'} strokeWidth="2.8" strokeDasharray="18 3 9 2.5 22 2" opacity="0.92" />
                      <circle cx="32" cy="32" r="25.5" fill="none" stroke="#4A1A12" strokeWidth="4.2" opacity="0.95" />
                    </svg>
                  );
                  const enemyBrushBtn =
                    'pointer-events-auto absolute rounded-full flex flex-col items-center justify-center text-[#FFF4E0] hover:scale-110 transition-transform cursor-pointer shadow-[0_6px_16px_rgba(0,0,0,0.68)]';
                  return (
                    <>
                      {canAttackEnemyFromSelected && selectedUnit && (
                        <button
                          data-testid="enemy-radial-attack-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setRingUnitUid(null);
                            setShowRingSkills(false);
                            setInspectedEnemyUid(null);
                            executeBasicAttack(selectedUnit, ringUnit);
                          }}
                          style={{
                            ...enemyArcStyle(-90),
                            background: 'radial-gradient(circle at 36% 28%, #8F241A 0%, #4E130D 66%, #260805 100%)',
                          }}
                          className={enemyBrushBtn}
                        >
                          {renderBrushRing(true)}
                          <Swords className="w-3.5 h-3.5 text-[#FCA5A5]" />
                          <span className={`${compact ? 'text-[10.5px]' : 'text-[11px]'} font-black leading-none mt-0.5`}>공격</span>
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openUnitInfoModal(ringUnit.uid);
                        }}
                        style={{
                          ...enemyArcStyle(0),
                          background: 'radial-gradient(circle at 36% 28%, #5B2B1E 0%, #33150E 64%, #1C0A07 100%)',
                        }}
                        className={enemyBrushBtn}
                      >
                        {renderBrushRing(false)}
                        <Info className="w-3.5 h-3.5 text-[#EEDBB8]" />
                        <span className={`${compact ? 'text-[10.5px]' : 'text-[11px]'} font-black leading-none mt-0.5`}>정보</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setRingUnitUid(null);
                          setShowRingSkills(false);
                          setInspectedEnemyUid(null);
                          setFocusedUnitUid(selectedUid);
                        }}
                        style={{
                          ...enemyArcStyle(180),
                          background: 'radial-gradient(circle at 36% 28%, #47251B 0%, #26120C 64%, #140806 100%)',
                        }}
                        className={enemyBrushBtn}
                      >
                        {renderBrushRing(false)}
                        <X className="w-3.5 h-3.5 text-[#D8C2A2]" />
                        <span className={`${compact ? 'text-[10px]' : 'text-[10.5px]'} font-black leading-none mt-0.5`}>닫기</span>
                      </button>
                    </>
                  );
                })()}

                {/* SKILL SUB-SELECTOR PANEL (Triggered by clicking "스킬" medallion) */}
                {showRingSkills && ringUnit.team === 'ALLY' && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`pointer-events-auto absolute z-50 ${
                      compact ? 'w-[180px] p-2' : 'w-[210px] p-2.5'
                    } rounded-xl bg-[#1E1610]/96 border border-[#5D4933] shadow-2xl space-y-1.5 top-[104%] left-1/2 -translate-x-1/2 @md:top-1/2 @md:-translate-y-1/2 @md:translate-x-0 ${
                      ringPos.openLeft ? '@md:left-auto @md:right-[104%]' : '@md:left-[104%]'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-[#4A3826] pb-1">
                      <span className="text-[11px] font-bold text-[#F5E6C8] flex items-center gap-1">
                        <Zap className="w-3 h-3 text-[#F5B041]" />
                        {ringUnit.name} 스킬 선택
                      </span>
                      <span className="text-[10px] font-mono-num text-[#7CC3F7]">SP {ringUnit.sp}</span>
                    </div>

                    <div className={`${compact ? 'max-h-[110px]' : 'max-h-[155px]'} overflow-y-auto space-y-1 pr-0.5`}>
                      {ringUnitSkills.map((sk) => {
                        const lv = ringUnit.skillLevels[sk.id] ?? 1;
                        const mode = getSkillLevelSystem(sk);
                        const grade = getSkillGrade(lv);
                        const gColor = mode === 'STAGE' ? '#F5D07B' : getSkillGradeColor(grade);
                        const gradeBadge =
                          mode === 'STAGE'
                            ? null
                            : getSkillLevelBadgeText(sk, lv, {
                                gongsunSkillLv: ringUnit.gongsunMasterSkillLevel,
                              }) ?? sk.gradeLabel;
                        const effSp = getSkillEffectiveSpCost(sk, lv);
                        const cd = ringUnit.cooldowns[sk.id] ?? 0;
                        const condCheck = canCastConditionalMasterSkill(ringUnit, sk, units);
                        const canCast =
                          !ringUnit.hasActed &&
                          !ringUnit.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
                          condCheck.ok;
                        return (
                          <button
                            key={sk.id}
                            disabled={!canCast}
                            onClick={() => {
                              setActionMode({ kind: 'SKILL', skill: sk });
                              if (sk.range === 0) {
                                setHoveredCell({ x: ringUnit.x, y: ringUnit.y });
                              }
                              setRingUnitUid(null);
                              setShowRingSkills(false);
                            }}
                            className={`w-full flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg border text-left text-[11px] transition-colors ${
                              canCast
                                ? 'bg-[#362619] hover:bg-[#4B3421] border-[#8E6A38] text-[#FFF3D1] cursor-pointer'
                                : 'bg-[#191410] border-[#2E251C] text-[#706455] cursor-not-allowed'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: (ELEMENT_INFO[sk.element] ?? ELEMENT_INFO.FIRE).color }}
                              />
                              <span className="font-bold truncate">{getSkillDisplayName(sk, lv)}</span>
                              {gradeBadge && (
                                <span className="text-[10px] font-mono-num font-bold shrink-0" style={{ color: gColor }}>
                                  {gradeBadge}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] font-mono-num shrink-0 text-[#D7C4A3]">
                              {cd > 0
                                ? `쿨${cd}`
                                : `SP${effSp}`}
                            </span>
                          </button>
                        );
                      })}

                    </div>

                    <button
                      onClick={() => {
                        setShowRingSkills(false);
                        setActionMode({ kind: 'MOVE_OR_ATTACK' });
                      }}
                      className="w-full py-1 rounded-md bg-[#7D221B] hover:bg-[#9C2B22] border border-[#FCA5A5]/70 text-[11px] font-bold text-[#FFF4F4] cursor-pointer"
                    >
                      스킬 종료
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
            </div>
            </div>

          {/* Center announcement ribbon, bottom-left portrait strip, top-right status strip, and floating left unit drawer removed per user request */}

          {/* Floating bottom terrain description box removed for clean open-world view */}

          {/* Full-screen burst, speedlines, white flash, combo toast, and vignette flash removed for lag reduction */}

          {/* FLOATING HOVERED ATTACK & COOPERATION FORECAST CARD */}
          {hoveredCombatForecast && !compact && (
            <div
              data-testid="floating-combat-coop-card"
              className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-[32] w-max max-w-[92%]"
            >
              <div className="rounded-lg bg-[#120E0B]/95 border border-[#5D4933] px-3 py-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.85)] space-y-1">
                <div className="flex items-center justify-between gap-3 text-[11px]">
                  <span className="font-bold text-[#FAF0DC] flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-[#F5B041]" />
                    {hoveredCombatForecast.attackerName} → {hoveredCombatForecast.targetName}
                    <span className="font-mono-num text-[#B59D79]">(적 HP {hoveredCombatForecast.targetHp})</span>
                  </span>
                  <div className="flex items-center gap-2 font-mono-num">
                    <span className="font-bold text-[#FF8C7A]">
                      예상 피해 {hoveredCombatForecast.estimatedDamage}
                    </span>
                    <span className="text-[#F5B041]">치명 {hoveredCombatForecast.estimatedCritRate}%</span>
                    <span
                      className={`font-sans font-bold ${
                        hoveredCombatForecast.advantage === '유리'
                          ? 'text-[#6FE3A8]'
                          : hoveredCombatForecast.advantage === '불리'
                          ? 'text-[#FF7664]'
                          : 'text-[#C6BEB0]'
                      }`}
                    >
                      {hoveredCombatForecast.advantage}
                    </span>
                  </div>
                </div>

                {(hoveredCombatForecast.coop.totalAdjacentBondAtkPct > 0 ||
                  hoveredCombatForecast.momentumPct > 0 ||
                  hoveredCombatForecast.coop.enemyCounter) && (
                  <div className="flex flex-wrap items-center gap-1 text-[9.5px]">
                    {hoveredCombatForecast.momentumPct > 0 && (
                      <span className="px-1.5 py-[1px] rounded bg-[#182B20] border border-[#4CA97E]/70 text-[#88F0BC] font-semibold">
                        기병 돌격 +{hoveredCombatForecast.momentumPct}%
                      </span>
                    )}
                    {hoveredCombatForecast.coop.totalAdjacentBondAtkPct > 0 && (
                      <span className="px-1.5 py-[1px] rounded bg-[#152B23] border border-[#5ED098]/70 text-[#9CF0C4] font-semibold">
                        인접 인연 공+{hoveredCombatForecast.coop.totalAdjacentBondAtkPct}%
                      </span>
                    )}
                    {hoveredCombatForecast.coop.enemyCounter && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded bg-[#1E1915] border border-[#5A4834] text-[#DFD2BA]">
                        <ShieldCheck className="w-3 h-3 text-[#93C5FD]" />
                        {hoveredCombatForecast.coop.enemyCounter.willCounter
                          ? `적 반격 ~${hoveredCombatForecast.coop.enemyCounter.estDmg}${
                              hoveredCombatForecast.coop.enemyCounter.spearCoveredBy
                                ? ` (${hoveredCombatForecast.coop.enemyCounter.spearCoveredBy} 엄호)`
                                : ''
                            }`
                          : hoveredCombatForecast.coop.enemyCounter.reason}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Center phase curtain, tactic popup banner, actor ribbon, troop cut-in, horse cut-in, and skill dialogue cut-in removed per user request & lag optimization */}

          {/* Top-Center Red Brush-Stroke Skill Activation Banner matching reference screenshot */}
          {activeSkillBanner && (
            <div
              data-testid="skill-active-brush-banner"
              className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-[40] flex items-center justify-center"
            >
              <div className="relative px-8 py-2">
                <svg
                  viewBox="0 0 260 54"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M8,16 Q42,6 130,8 Q218,5 252,18 L244,27 L256,36 Q204,48 128,46 Q52,48 10,36 L16,25 Z"
                    fill="#7C261A"
                    opacity="0.93"
                  />
                  <path
                    d="M2,24 Q65,14 132,16 Q198,13 258,24 L250,33 Q192,40 128,39 Q62,41 8,33 Z"
                    fill="#9C2E20"
                    opacity="0.88"
                  />
                  <path
                    d="M14,19 Q128,11 244,20"
                    fill="none"
                    stroke="#F5B27A"
                    strokeWidth="1.2"
                    opacity="0.45"
                  />
                </svg>
                <span
                  className="relative z-10 font-display text-[17px] md:text-[20px] font-black tracking-[0.08em] text-[#FFF7E6] whitespace-nowrap"
                  style={{ textShadow: '0 2px 4px rgba(0,0,0,0.9), 0 0 8px rgba(40,8,4,0.85)' }}
                >
                  {activeSkillBanner}
                </span>
              </div>
            </div>
          )}

          {/* Top-Left 110×82px Antique Bronze Puyang Minimap + Enemy Wave 2 Countdown Card */}
          {openWorldBiome === 'PUYANG' && (
            showPuyangMinimap ? (
              <div className="pointer-events-auto absolute top-1.5 left-1.5 z-[30] flex flex-col gap-1.5 items-start">
                <BattlePuyangMinimap
                  meta={puyangMeta}
                  tiles={tiles}
                  units={units}
                  battleTitle={mission.title?.includes('복양') ? '복양' : mission.region || '복양'}
                  selectedUid={selectedUid}
                  allySpawnRemaining={allySpawnRemaining}
                  enemySpawnRemaining={enemySpawnRemaining}
                  wave2SpawnRect={wave2SpawnRect}
                  wave2SpawnRemaining={wave2SpawnRemaining}
                  daysRemainingText={`${Math.max(1, 61 - turn)}일 남음`}
                  viewportRect={
                    boardCameraLayout.ready && boardCameraLayout.visualW > 0 && boardCameraLayout.visualH > 0
                      ? {
                          xPct: Math.max(0, Math.min(1, -boardCameraLayout.panX / boardCameraLayout.visualW)),
                          yPct: Math.max(0, Math.min(1, -boardCameraLayout.panY / boardCameraLayout.visualH)),
                          wPct: Math.min(1, boardViewportSize.w / boardCameraLayout.visualW),
                          hPct: Math.min(1, boardViewportSize.h / boardCameraLayout.visualH),
                        }
                      : null
                  }
                  onJumpToNormalized={(normX, normY) => {
                    if (!boardCameraLayout.ready) return;
                    const targetPanX = boardViewportSize.w / 2 - normX * boardCameraLayout.visualW;
                    const targetPanY = boardViewportSize.h / 2 - normY * boardCameraLayout.visualH;
                    setBoardPan({
                      x: Math.max(boardCameraLayout.minPanX, Math.min(boardCameraLayout.maxPanX, targetPanX)),
                      y: Math.max(boardCameraLayout.minPanY, Math.min(boardCameraLayout.maxPanY, targetPanY)),
                    });
                  }}
                  onToggleCollapse={() => setShowPuyangMinimap(false)}
                />

                {/* Enemy Wave 2 Reinforcement Countdown Card ("N일 후 등장합니다") */}
                {(() => {
                  const bossUnit = units.find((u) => u.team === 'ENEMY' && u.isBoss) ?? units.find((u) => u.team === 'ENEMY');
                  return (
                    <div
                      data-testid="wave2-countdown-card"
                      className="flex flex-col items-start gap-1"
                    >
                      <div className="px-1.5 py-[2px] rounded-sm bg-[#2A1F14]/90 border border-[#7E6338] text-[9.5px] font-mono-num font-bold text-[#F5D689]">
                        전공: <span className="text-[#86EFAC]">{meritScore}</span>
                      </div>
                      <div className="flex flex-col items-center rounded-[4px] border-2 border-[#8E6C3E] bg-[#1E160F]/92 p-1 shadow-[0_6px_14px_rgba(0,0,0,0.75)]">
                        {bossUnit && (
                          <div className="w-[46px] h-[46px] rounded-[3px] border border-[#C9A668] overflow-hidden bg-[#120E0A] mb-1">
                            <HighResGeneralPortrait
                              heroId={bossUnit.heroId || bossUnit.uid}
                              name={bossUnit.name}
                              team="ENEMY"
                              isBoss={bossUnit.isBoss}
                              portraitUrl={bossUnit.portraitUrl}
                              className="w-full h-full object-cover"
                              imgStyle={getPortraitImgStyle(bossUnit.portraitUrl, 'square')}
                            />
                          </div>
                        )}
                        <div className="text-[9.5px] font-bold leading-tight whitespace-nowrap text-[#F4EAD2]" style={{ textShadow: '0 1px 2px #000' }}>
                          {wave2Spawned ? (
                            <span className="text-[#FCA5A5]">증원군 등장 완료</span>
                          ) : (
                            <>
                              <span className="font-mono-num font-black text-[#F87171] mr-0.5">{wave2DaysLeft}</span>
                              <span>일 후 등장합니다</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowPuyangMinimap(true)}
                className="pointer-events-auto absolute top-1.5 left-1.5 z-[30] px-2 py-1 rounded bg-[#2A2014]/92 border border-[#A88652] text-[10px] font-bold text-[#F2D591] hover:bg-[#3B2D1C] cursor-pointer shadow"
              >
                지도
              </button>
            )
          )}

          {/* Bottom-Center Selected Unit Terrain Guidance Strip matching screenshot ("나무(산악진형에 적합합니다.)") */}
          {openWorldBiome === 'PUYANG' && selectedUnit && (() => {
            const st = tiles[selectedUnit.y]?.[selectedUnit.x] ?? 'PLAIN';
            const terrainHintMap: Record<TerrainType, string> = {
              PLAIN: '평지(기병 돌격과 평야진형에 적합합니다.)',
              FOREST: '나무(산악진형에 적합합니다.)',
              MOUNTAIN: '산악(방어와 원거리 진형에 유리합니다.)',
              RIVER: '강(수군과 수공 계략에 적합합니다.)',
              WATERSIDE: '물가(수공 계략에 유리합니다.)',
              SWAMP: '늪(기병 이동이 제한됩니다.)',
              FORTRESS: '성채(방어력과 병력 회복이 상승합니다.)',
              SCORCHED: '화지(화계 피해 구역입니다.)',
            };
            return (
              <div
                data-testid="selected-unit-terrain-hint"
                className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-[28] px-3 py-1 rounded-sm bg-[#10110F]/82 border border-[#5B523F]/65 text-[11px] font-bold text-[#F5EFE0] whitespace-nowrap shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
                style={{ textShadow: '0 1px 2px #000' }}
              >
                {terrainHintMap[st] ?? TERRAIN_INFO[st]?.desc}
              </div>
            );
          })()}

          </div>

          {/* Fixed 56×56px Circular Dark-Emerald Retreat Button — auto-shifts outside left of the right inspector panel when open */}
          {openWorldBiome === 'PUYANG' && (
            <button
              type="button"
              data-testid="puyang-retreat-circle-btn"
              onClick={() => {
                endedRef.current = true;
                clearAllBattleTimers();
                onRetreat();
              }}
              title="전장 이탈(퇴각)"
              className={`pointer-events-auto absolute bottom-2 z-[30] w-[56px] h-[56px] rounded-full border-2 border-[#6BB25B] flex items-center justify-center text-[11px] font-bold text-[#F1F8EC] cursor-pointer shadow-[0_6px_16px_rgba(0,0,0,0.75),inset_0_2px_6px_rgba(140,220,120,0.3)] transition-[right,transform] duration-200 hover:scale-105 active:scale-95 ${
                displayUnit && !compact && showRightInspector
                  ? 'right-2 md:right-[218px] xl:right-[230px]'
                  : 'right-2'
              }`}
              style={{
                background: 'radial-gradient(circle at 35% 30%, #3F6F31 0%, #1F3E19 65%, #11240E 100%)',
                textShadow: '0 1px 2px #000',
              }}
            >
              떠나다
            </button>
          )}

          {/* Persistent Classic Right-Side Unit Inspector Card (Desktop >= xl, collapsible for wider battlefield) */}
          {displayUnit && !compact && showRightInspector && (() => {
            const u = displayUnit;
            const isEnemyCard = u.team === 'ENEMY';
            const uFormId: FormationId = u.formationId ?? (isEnemyCard ? enemyFormationId : formationId);
            const uRange = getEffectiveAttackRange(u, tiles[u.y]?.[u.x] ?? 'PLAIN');
            const gradeOf = (val: number, s: number, a: number, b: number, c: number, d: number) =>
              val >= s
                ? { label: 'S', color: '#FDE047' }
                : val >= a
                ? { label: 'A', color: '#FB923C' }
                : val >= b
                ? { label: 'B', color: '#38BDF8' }
                : val >= c
                ? { label: 'C', color: '#4ADE80' }
                : val >= d
                ? { label: 'D', color: '#A3B1C2' }
                : { label: 'F', color: '#94A3B8' };
            const atkG = gradeOf(u.stats.atk, 140, 105, 78, 55, 38);
            const defG = gradeOf(u.stats.def, 120, 88, 62, 42, 28);
            const magG = gradeOf(u.stats.mag, 140, 105, 78, 55, 38);
            const spdG = gradeOf(u.stats.spd, 110, 85, 65, 45, 30);
            const canQuickAtk = Boolean(
              isEnemyCard &&
                phase === 'ALLY' &&
                !inspectMode &&
                selectedUnit &&
                !selectedUnit.hasActed &&
                !isSelectedIncapacitated &&
                manhattanDist(selectedUnit.x, selectedUnit.y, u.x, u.y) <=
                  getEffectiveAttackRange(selectedUnit, tiles[selectedUnit.y]?.[selectedUnit.x] ?? 'PLAIN')
            );
            const isCutout = Boolean(u.portraitUrl && u.portraitUrl.endsWith('.png'));

            return (
              <aside className="hidden md:flex flex-col w-[204px] xl:w-[216px] shrink-0 rounded-md bg-gradient-to-b from-[#2A2118] to-[#1A140F] border-2 border-[#A88652] p-1.5 gap-1.5 overflow-y-auto shadow-xl text-xs">
                {/* Compact Header Bar with Collapse Toggle */}
                <div className="flex items-center justify-between border-b border-[#4D3D29]/75 pb-1">
                  <span className="text-[10.5px] font-black text-[#E8C984] tracking-wide">
                    {isEnemyCard ? '적장 정보' : '장수 정보'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowRightInspector(false)}
                    title="우측 패널 접기"
                    className="p-0.5 rounded hover:bg-[#3A2E20] text-[#CFC0A3] hover:text-[#FFE8B3] cursor-pointer"
                  >
                    <PanelRightClose className="w-3.5 h-3.5" />
                  </button>
                </div>
                {/* Portrait + Top Numbers */}
                <div className="flex items-start gap-1.5">
                  <div className="flex flex-col items-center gap-1 shrink-0 w-[80px]">
                    <div
                      className={`w-[80px] h-[80px] rounded-[4px] border-2 overflow-hidden ${
                        isEnemyCard ? 'border-[#C46650]' : 'border-[#C9A668]'
                      }`}
                      style={{
                        background: isCutout
                          ? 'radial-gradient(circle at 55% 32%, #475D6E 0%, #1F2B36 72%)'
                          : '#18120D',
                      }}
                    >
                      <HighResGeneralPortrait
                        heroId={u.heroId || u.uid}
                        name={u.name}
                        team={u.team}
                        isBoss={u.isBoss}
                        portraitUrl={u.portraitUrl}
                        className={isCutout ? 'w-full h-full object-contain object-bottom' : 'w-full h-full object-cover'}
                        imgStyle={isCutout ? undefined : getPortraitImgStyle(u.portraitUrl, 'square')}
                      />
                    </div>
                    <span className="font-bold text-[12.5px] text-[#FAF0DC] truncate max-w-full flex items-center gap-1 justify-center">
                      {(() => {
                        const pb = getHeroPrestigeBadge(u.heroId, u.team);
                        return pb ? (
                          <span
                            className="px-1 py-[0.5px] rounded-[2px] text-[8.5px] font-black shrink-0"
                            style={{ backgroundColor: pb.bg, color: pb.color, border: `1px solid ${pb.border}` }}
                          >
                            {pb.label}
                          </span>
                        ) : null;
                      })()}
                      <span className="truncate">{u.isBoss ? `♛${u.name}` : u.name}</span>
                    </span>
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5 pt-0.5 font-mono-num text-[11px]">
                    <div className="flex items-center justify-between border-b border-[#4D3D29]/70 pb-1">
                      <span className="font-sans text-[#CFC0A3]">병력</span>
                      <strong className="text-[#FAF0DC] tabular-nums">{u.hp.toLocaleString()}</strong>
                    </div>
                    <div className="flex items-center justify-between border-b border-[#4D3D29]/70 pb-1">
                      <span className="font-sans text-[#CFC0A3]">최대</span>
                      <strong className="text-[#E6D5B8] tabular-nums">{u.stats.maxHp.toLocaleString()}</strong>
                    </div>
                    <div className="flex items-center justify-between border-b border-[#4D3D29]/70 pb-1">
                      <span className="font-sans text-[#CFC0A3]">기력</span>
                      <strong className="text-[#7CC3F7] tabular-nums">{u.sp}/{u.stats.maxSp}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-sans text-[#CFC0A3]">레벨</span>
                      <strong className="text-[#F5D689] tabular-nums">Lv.{u.level}</strong>
                    </div>
                  </div>
                </div>

                {/* 2x3 Aptitude & Stat Grade Grid */}
                <div className="grid grid-cols-3 gap-x-2 gap-y-1.5 px-1.5 py-2 rounded bg-[#16110C]/90 border border-[#6E5636]/75 font-mono-num text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[#C4B395]">공격</span>
                    <span className="font-black" style={{ color: atkG.color }}>{atkG.label}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[#C4B395]">방어</span>
                    <span className="font-black" style={{ color: defG.color }}>{defG.label}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[#C4B395]">사정</span>
                    <span className="font-black text-[#F5D689]">{uRange}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[#C4B395]">책략</span>
                    <span className="font-black" style={{ color: magG.color }}>{magG.label}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[#C4B395]">속도</span>
                    <span className="font-black" style={{ color: spdG.color }}>{spdG.label}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-[#C4B395]">행동</span>
                    <span className={`font-sans font-bold text-[10px] ${u.hasActed ? 'text-[#9CA3AF]' : 'text-[#6FE3A8]'}`}>
                      {u.hasActed ? '완료' : '가능'}
                    </span>
                  </div>
                </div>

                {/* Centered Formation & Terrain Suitability Box + Live Formation Switcher for Allies */}
                <div className="space-y-1">
                  <div className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded bg-[#15100C]/95 border border-[#A88652]/80 text-[11.5px] font-bold text-[#FAF0DC]">
                    <span className="inline-flex items-center gap-1">
                      <FormationShapeIcon formationId={uFormId} active className="w-3.5 h-3.5" />
                      {FORMATIONS[uFormId].name.replace(/\s*\(.*?\)/, '')}
                    </span>
                    {isSpecialFormation(uFormId) && (
                      <span className="px-1 py-[0.5px] rounded-[2px] bg-[#78350F]/90 border border-[#FCD34D] text-[8.5px] font-black text-[#FEF3C7]">
                        특수
                      </span>
                    )}
                    <span className="text-[#8E7348]">·</span>
                    <span className="text-[#E6D2A2]">{getFormationTerrainLabel(uFormId)}</span>
                  </div>
                  {!isEnemyCard && phase === 'ALLY' && u.hp > 0 && (
                    <div
                      data-testid="live-formation-switcher"
                      className="rounded bg-[#12161A]/92 border border-[#3E6278]/80 p-1 space-y-1"
                    >
                      <div className="text-[9.5px] font-bold text-[#93C5FD] flex items-center justify-between px-0.5">
                        <span>전장 진형 전환</span>
                        <span className="text-[#64748B]">즉시 반영</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {Array.from(new Set<FormationId>(['PURSUIT', ...(unlockedFormations ?? []), uFormId])).map((fid) => {
                          const isCur = fid === uFormId;
                          return (
                            <button
                              key={`live_f_${fid}`}
                              type="button"
                              onClick={() => handleSwitchUnitFormation(u.uid, fid)}
                              className={`flex items-center justify-center gap-0.5 px-1 py-0.5 rounded border text-[9.5px] font-bold cursor-pointer transition-colors ${
                                isCur
                                  ? 'bg-[#1D6B99] border-[#7DD3FC] text-white'
                                  : 'bg-[#1E2730] border-[#384B5C] text-[#A8BDD1] hover:border-[#7DD3FC] hover:text-white'
                              }`}
                              title={`${FORMATIONS[fid].name} · ${FORMATIONS[fid].description}`}
                            >
                              <FormationShapeIcon formationId={fid} active={isCur} className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate">{FORMATIONS[fid].name.replace('진', '')}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Detailed Current Location / Terrain Tactical Panel */}
                {(() => {
                  const curTile: TerrainType = tiles[u.y]?.[u.x] ?? 'PLAIN';
                  const curTileInfo = TERRAIN_INFO[curTile];
                  return (
                    <div
                      data-testid="inspector-terrain-detail"
                      className="rounded bg-[#121614]/92 border border-[#5D7A63]/75 px-2 py-1.5 space-y-1 text-[10px]"
                    >
                      <div className="flex items-center justify-between gap-1 font-bold">
                        <span className="text-[#A7F3D0]">현재 지형 · {curTileInfo.name}</span>
                        <span className="font-mono-num text-[#E6D8B8]">
                          ({u.x + 1},{u.y + 1})
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1 font-mono-num text-[9.5px]">
                        {(() => {
                          const uMod = unitTerrainModByUid.get(u.uid);
                          if (!uMod) return null;
                          return uMod.atkModPct !== 0 ? (
                            <span className={`px-1 py-[1px] rounded border ${uMod.atkModPct > 0 ? 'bg-[#0F2F28] border-[#34D399]/75 text-[#A7F3D0]' : 'bg-[#361414] border-[#F87171]/75 text-[#FECACA]'}`}>
                              {curTileInfo.name} 공{uMod.atkModPct > 0 ? `+${uMod.atkModPct}` : uMod.atkModPct}%
                            </span>
                          ) : null;
                        })()}
                        <span className="px-1 py-[1px] rounded bg-black/45 border border-white/10 text-[#FDE68A]">
                          방어 {curTileInfo.defBonus >= 0 ? `+${curTileInfo.defBonus}` : curTileInfo.defBonus}%
                        </span>
                        <span className="px-1 py-[1px] rounded bg-black/45 border border-white/10 text-[#BAE6FD]">
                          회피 {curTileInfo.evadeBonus >= 0 ? `+${curTileInfo.evadeBonus}` : curTileInfo.evadeBonus}%
                        </span>
                        <span className="px-1 py-[1px] rounded bg-black/45 border border-white/10 text-[#E2E8F0]">
                          이동 {curTileInfo.moveCost}
                        </span>
                      </div>
                      <div className="text-[9.5px] text-[#CBD5E1] leading-snug">
                        {curTileInfo.desc}
                      </div>
                    </div>
                  );
                })()}

                {/* Classic Buff / Status (군세) Row */}
                <div className="rounded bg-[#15100C]/90 border border-[#6E5636]/75 px-2 py-1.5 space-y-1">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[10.5px] font-bold text-[#CBB692] mr-1">군세</span>
                    <span className="px-1.5 py-[1px] rounded-[2px] bg-[#7A1E1A] border border-[#E87C72]/70 text-[10px] font-bold text-[#FFE8E5]">
                      공격 {u.stats.atk}
                    </span>
                    <span className="px-1.5 py-[1px] rounded-[2px] bg-[#1B4268] border border-[#6FA8DC]/70 text-[10px] font-bold text-[#E8F4FF]">
                      방어 {u.stats.def}
                    </span>
                    <span className="px-1.5 py-[1px] rounded-[2px] bg-[#6F4C14] border border-[#E8BE5E]/70 text-[10px] font-bold text-[#FFF3CA]">
                      치명 {displayUnitCrit ? displayUnitCrit.critRate : u.stats.critRate}%
                    </span>
                  </div>
                  {u.statuses.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {u.statuses.map((st, idx) => (
                        <span
                          key={`${st.type}_${idx}`}
                          className={`px-1.5 py-[1px] rounded-[2px] border text-[9.5px] font-bold ${
                            NEGATIVE_STATUS_TYPES.includes(st.type)
                              ? 'bg-[#5A1815] border-[#E06458] text-[#FFD2CC]'
                              : 'bg-[#173D2B] border-[#56CC94] text-[#D4FCE8]'
                          }`}
                        >
                          {STATUS_SHORT[st.type] ?? st.type} {st.turns}턴
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Independent Enemy System Panel (enemies) vs Player Regiment/Prestige Panel (allies) */}
                {(() => {
                  if (u.team === 'ENEMY') {
                    return (
                      <div
                        data-testid="inspector-enemy-system-panel"
                        className="rounded bg-[#1B1011]/95 border px-2 py-1.5 space-y-1 text-[10px]"
                        style={{ borderColor: u.enemyCorpsColor ?? '#991B1B' }}
                      >
                        <div className="flex items-center justify-between gap-1 border-b border-white/10 pb-1">
                          <span className="font-black text-[#FCA5A5] tracking-wide">적군 고유 편제</span>
                          <span
                            className="px-1.5 py-[0.5px] rounded-[2px] text-[9px] font-black"
                            style={{
                              backgroundColor: u.enemyCorpsColor ?? '#7F1D1D',
                              color: u.enemyCorpsTextColor ?? '#FFF5F5',
                              border: `1px solid ${u.enemyCorpsTrimColor ?? '#FCA5A5'}`,
                            }}
                          >
                            {u.enemyCorpsCrest ? `${u.enemyCorpsCrest} · ` : ''}
                            {u.enemyCorpsTierLabel ?? '정규군'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[#D6B9B9] font-bold shrink-0">적 군단</span>
                          <span
                            className="font-black truncate"
                            style={{ color: u.enemyCorpsLightColor ?? '#FCA5A5' }}
                          >
                            {u.enemyCorpsName ?? '토벌 정규군'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[#D6B9B9] font-bold shrink-0">전술 교리</span>
                          <span className="font-bold text-[#FDE68A] truncate">
                            {u.enemyDoctrineTag ?? '전열 교전'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[#D6B9B9] font-bold shrink-0">진형 등급</span>
                          <span
                            className={`font-bold truncate ${
                              u.enemySpecialFormation ? 'text-[#FCD34D]' : 'text-[#E5E7EB]'
                            }`}
                          >
                            {u.enemyFormationTierLabel ?? '표준진형'}
                          </span>
                        </div>
                        {getEnemyCorpsDamageReductionPct(u.enemyCorpsId) > 0 && (
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[#D6B9B9] font-bold shrink-0">편제 피감</span>
                            <span className="font-mono-num font-bold text-[#93C5FD]">
                              -{getEnemyCorpsDamageReductionPct(u.enemyCorpsId)}%
                            </span>
                          </div>
                        )}
                        {u.enemyDoctrineTraits && u.enemyDoctrineTraits.length > 0 && (
                          <div className="pt-0.5 space-y-0.5 border-t border-white/10">
                            {u.enemyDoctrineTraits.map((tr, i) => (
                              <div key={`et_${i}`} className="text-[9px] text-[#F1DADA] leading-snug">
                                · <strong className="text-[#FDBA74]">{tr.name}</strong>: {tr.desc}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }
                  const uMilitia = computeUnitMilitiaInfo(u);
                  const uMaster = getUnitMasterBuffInfo(u);
                  const regDef = u.specialRegimentId ? SPECIAL_REGIMENT_MAP[u.specialRegimentId] : null;
                  const regTheme = getSpecialRegimentBannerTheme(u.specialRegimentId);
                  const prestige = getHeroPrestigeBadge(u.heroId, u.team);
                  return (
                    <div
                      data-testid="inspector-troop-master-panel"
                      className="rounded bg-[#15100C]/92 border border-[#7C613B]/80 px-2 py-1.5 space-y-1 text-[10.5px]"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[#CBB692] font-bold shrink-0">병영 착용</span>
                        <span
                          className="font-bold truncate flex items-center gap-1"
                          style={{
                            color: regDef && u.specialRegimentHeirloomActive
                              ? '#FDE047'
                              : regTheme
                              ? regTheme.light
                              : '#9CA3AF',
                          }}
                        >
                          {regTheme && (
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-[2px] border shrink-0"
                              style={{ backgroundColor: regTheme.main, borderColor: regTheme.trim }}
                            />
                          )}
                          {regDef
                            ? `${regDef.name} Lv.${u.specialRegimentLevel ?? 1}${u.specialRegimentHeirloomActive ? '·전승' : ''}`
                            : '미착용 (기본 병과)'}
                        </span>
                      </div>
                      {uMilitia.militiaHp > 0 && (
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[#CBB692] font-bold shrink-0">의병 추가</span>
                          <span
                            title={uMilitia.sourceLabel}
                            className="font-mono-num font-bold text-[#86EFAC]"
                          >
                            +{uMilitia.militiaHp.toLocaleString()}명 (기본 {uMilitia.baseHp.toLocaleString()})
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[#CBB692] font-bold shrink-0">특수 등급</span>
                        <span
                          title={uMaster?.tooltip}
                          className="font-bold truncate"
                          style={{
                            color: prestige ? prestige.border : uMaster ? '#FDE047' : '#9CA3AF',
                          }}
                        >
                          {prestige
                            ? `${prestige.label}${uMaster ? ` · ${uMaster.label}` : ''}`
                            : uMaster
                            ? `★${uMaster.label}`
                            : '일반 무장'}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* Quick Attack CTA */}
                {canQuickAtk && selectedUnit && (
                  <button
                    type="button"
                    onClick={() => {
                      setRingUnitUid(null);
                      setShowRingSkills(false);
                      executeBasicAttack(selectedUnit, u);
                    }}
                    className="w-full py-1.5 rounded bg-gradient-to-b from-[#9E2B22] to-[#6E1A13] hover:brightness-110 border border-[#E8BE5E] text-[11px] font-black text-[#FFF4DC] cursor-pointer"
                  >
                    {selectedUnit.name} → {u.name} 공격
                  </button>
                )}

                {/* Compact Skills Quick List */}
                {displayUnitSkills.length > 0 && (
                  <div className="flex-1 min-h-0 overflow-y-auto space-y-1">
                    <div className="text-[10.5px] font-bold text-[#CBB692]">보유 스킬 ({displayUnitSkills.length})</div>
                    {displayUnitSkills.slice(0, 4).map((sk) => {
                      const lv = u.skillLevels[sk.id] ?? 1;
                      const effSp = getSkillEffectiveSpCost(sk, lv);
                      const cd = u.cooldowns[sk.id] ?? 0;
                      const canCast =
                        !isEnemyCard &&
                        !sk.isPassive &&
                        phase === 'ALLY' &&
                        !autoRunning &&
                        !u.hasActed &&
                        !u.statuses.some((s) => s.type === 'STUN' || s.type === 'CONFUSION') &&
                        canCastConditionalMasterSkill(u, sk, units).ok;
                      return (
                        <button
                          key={sk.id}
                          type="button"
                          disabled={!canCast}
                          onClick={() => {
                            if (!canCast) return;
                            setSelectedUid(u.uid);
                            setActionMode({ kind: 'SKILL', skill: sk });
                            if (sk.range === 0) setHoveredCell({ x: u.x, y: u.y });
                            setRingUnitUid(null);
                            setShowRingSkills(false);
                          }}
                          className={`w-full text-left px-2 py-1 rounded border text-[10.5px] ${
                            canCast
                              ? 'bg-[#261D14] hover:bg-[#35281C] border-[#8E7348] text-[#FAF0DC] cursor-pointer'
                              : 'bg-[#16110C] border-[#3E3020] text-[#9E8B6C]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 font-bold">
                            <span className="truncate">{getSkillDisplayName(sk, lv)}</span>
                            <span className="font-mono-num text-[9.5px] shrink-0 text-[#D4A853]">
                              {sk.isPassive ? '패시브' : cd > 0 ? `쿨${cd}` : `SP${effSp}`}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => openUnitInfoModal(u.uid)}
                  className="shrink-0 w-full py-1 rounded bg-[#2B2219] hover:bg-[#3A2E22] border border-[#9E7E4C] text-[11px] font-bold text-[#F5E6C8] cursor-pointer"
                >
                  상세정보
                </button>
              </aside>
            );
          })()}

          {/* On-Demand Tactical Drawer Overlay (Triggered via '정보' button across all screen sizes) */}
          {showMobileTacticalDrawer && (
            <div
              onClick={() => setShowMobileTacticalDrawer(false)}
              className="absolute inset-0 z-[45] flex justify-end bg-black/55"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-[86%] max-w-[320px] h-full bg-[#130E0A]/98 border-l-2 border-[#7A5E39] p-2.5 overflow-y-auto overscroll-contain shadow-2xl space-y-2"
              >
                <div className="flex items-center justify-between border-b border-[#493725] pb-1.5">
                  <span className="text-xs font-bold text-[#F5D689]">전장 상세 정보</span>
                  <button
                    type="button"
                    onClick={() => setShowMobileTacticalDrawer(false)}
                    className="p-1 rounded text-[#D4A853] hover:text-white cursor-pointer"
                    aria-label="닫기"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {renderTacticalInspector()}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Slim Live Forecast, Cooperation Preview, Grid Legend & War Chronicle Ticker */}
        <div
          className={`relative z-30 shrink-0 flex items-center justify-between gap-2 border-t border-[#3E2F20] bg-[#120E0A]/94 rounded-b-lg ${
            compact ? 'mt-0.5 px-2 py-1 text-[10.5px]' : 'mt-1 px-2.5 py-1 text-xs'
          }`}
        >
          <div className="min-w-0 flex-1 flex items-center gap-2">
            {hoveredCombatForecast ? (
              <div
                data-testid="hovered-combat-forecast-bar"
                className="flex items-center gap-1.5 font-mono-num truncate"
              >
                <span className="font-sans font-bold text-[#F5B041] shrink-0">전투 예상</span>
                <span className="font-sans text-[#FAF0DC] shrink-0">
                  {hoveredCombatForecast.attackerName}→{hoveredCombatForecast.targetName}
                </span>
                <span className="text-[#FF7664] font-bold shrink-0">
                  피해 {hoveredCombatForecast.estimatedDamage}
                </span>
                <span className="text-[#F5B041] shrink-0">
                  치명 {hoveredCombatForecast.estimatedCritRate}%
                </span>
                {hoveredCombatForecast.coop.totalAdjacentBondAtkPct > 0 && (
                  <span className="font-sans text-[#7BE3B0] text-[10.5px] shrink-0">
                    인연+{hoveredCombatForecast.coop.totalAdjacentBondAtkPct}%
                  </span>
                )}
                {hoveredCombatForecast.coop.enemyCounter && (
                  <span className="font-sans text-[10.5px] text-[#C8BFB0] shrink-0">
                    {hoveredCombatForecast.coop.enemyCounter.willCounter
                      ? `반격~${hoveredCombatForecast.coop.enemyCounter.estDmg}${
                          hoveredCombatForecast.coop.enemyCounter.spearCoveredBy
                            ? `(${hoveredCombatForecast.coop.enemyCounter.spearCoveredBy}엄호)`
                            : ''
                        }`
                      : '반격없음'}
                  </span>
                )}
                {hoveredCombatForecast.isLethal && (
                  <span className="font-sans font-black text-[#FFE08A] shrink-0">
                    · 격파 가능!
                  </span>
                )}
              </div>
            ) : hoveredSkillForecast ? (
              <div className="flex items-center gap-2 font-mono-num truncate">
                <span className="font-sans font-bold text-[#6FE3A8] shrink-0">스킬 예상</span>
                <span className="font-sans text-[#FAF0DC] truncate">
                  {hoveredSkillForecast.skillName} → {hoveredSkillForecast.primaryName}
                  {hoveredSkillForecast.targetCount > 1 ? ` 외 ${hoveredSkillForecast.targetCount - 1}부대` : ''}
                </span>
                {hoveredSkillForecast.kind === 'HEAL' ? (
                  <span className="text-[#45F257] font-bold shrink-0">총 회복 +{hoveredSkillForecast.estimatedTotal}</span>
                ) : hoveredSkillForecast.kind === 'SUPPORT' ? (
                  <span className="text-[#7CC3F7] font-bold shrink-0">강화 {hoveredSkillForecast.targetCount}부대</span>
                ) : (
                  <>
                    <span className="text-[#FF7664] font-bold shrink-0">예상 피해 {hoveredSkillForecast.estimatedTotal}</span>
                    {hoveredSkillForecast.maxCritRate > 0 && (
                      <span className="text-[#F5B041] shrink-0">치명 {hoveredSkillForecast.maxCritRate}%</span>
                    )}
                    {hoveredSkillForecast.lethalCount > 0 && (
                      <span className="font-sans font-black text-[#FFE08A] shrink-0">
                        · {hoveredSkillForecast.lethalCount}부대 격파 예상!
                      </span>
                    )}
                  </>
                )}
              </div>
            ) : battleLogs.length > 0 ? (
              <div className="flex items-center gap-1.5 truncate">
                <span className="font-mono-num text-[#D4A853] font-bold shrink-0">
                  [{battleLogs[0].turn}턴]
                </span>
                <span
                  className={`truncate ${
                    battleLogs[0].tone === 'VICTORY' || battleLogs[0].tone === 'HEAL'
                      ? 'text-[#6FE3A8]'
                      : battleLogs[0].tone === 'WARN'
                      ? 'text-[#FF8C7A]'
                      : battleLogs[0].tone === 'CRIT' || battleLogs[0].tone === 'SYNERGY'
                      ? 'text-[#F5D689]'
                      : 'text-[#D8CBB8]'
                  }`}
                >
                  {battleLogs[0].text}
                </span>
              </div>
            ) : (
              <span className="text-[#9E8E78] truncate">
                적 부대 또는 상단 적 범위 버튼을 누르면 이동·공격 사거리와 위협 범위를 즉시 확인할 수 있습니다.
              </span>
            )}
          </div>

          <div className="hidden @2xl:flex items-center gap-2 text-[9.5px] text-[#C6CBD4] shrink-0">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#2E8B6E]/60 border border-[#4CA97E]" />
              진격
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#DC2626]/45 border border-[#FF5745]" />
              적 사거리
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#EA580C]/40 border border-dashed border-[#FB923C]" />
              적 위협
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowLogModal(true)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#5B442C] bg-[#1F1710] hover:bg-[#2C2016] text-[#DFCAA2] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ScrollText className="w-3 h-3 text-[#D4A853]" />
            <span>전황록 ({battleLogs.length})</span>
          </button>
        </div>
      </div>

      {/* Commander Tactics Modal (Triggered via clicking 군략 XX/100 in top toolbar) */}
      {showCommanderTacticsModal && phase === 'ALLY' && !autoRunning && !endedRef.current && (
        <div
          onClick={() => setShowCommanderTacticsModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-2 sm:p-4"
        >
          <div
            data-testid="commander-tactics-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[92%] flex flex-col rounded-xl bg-[#1A130D] border-2 border-[#8D6C3E] shadow-2xl overflow-hidden"
          >
            <div className="shrink-0 flex items-center justify-between px-3 py-2 bg-gradient-to-r from-[#3D2B1B] via-[#513A24] to-[#3D2B1B] border-b border-[#8D6C3E]">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#F7E5BF]">군주 책략</span>
                <span className="px-1.5 py-0.5 rounded bg-[#140F0A] border border-[#6E5233] font-mono-num text-[11px] font-bold text-[#FFE8B3]">
                  군략 {commanderPoints}/100
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowCommanderTacticsModal(false)}
                className="p-1 rounded text-[#E4C27D] hover:text-white cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-2.5 overflow-y-auto overscroll-contain space-y-1.5">
              {COMMANDER_TACTICS.map((t) => {
                const isAiming = actionMode.kind === 'COMMANDER_TACTIC' && actionMode.tacticId === t.id;
                const canAfford = commanderPoints >= t.cpCost;
                return (
                  <button
                    key={t.id}
                    type="button"
                    data-testid={`cmd-tactic-${t.id}`}
                    disabled={!canAfford}
                    onClick={() => {
                      if (!canAfford) return;
                      if (t.targetMode === 'INSTANT') {
                        executeCommanderTactic(t.id);
                        setShowCommanderTacticsModal(false);
                      } else if (isAiming) {
                        setActionMode({ kind: 'MOVE_OR_ATTACK' });
                        setShowCommanderTacticsModal(false);
                      } else {
                        setRingUnitUid(null);
                        setShowRingSkills(false);
                        setActionMode({ kind: 'COMMANDER_TACTIC', tacticId: t.id });
                        setShowCommanderTacticsModal(false);
                      }
                    }}
                    className={`w-full text-left rounded-lg border px-2.5 py-2 transition-colors flex items-center justify-between gap-2 ${
                      isAiming
                        ? 'bg-[#5A2418] border-[#FFE08A] text-[#FFF4DC] cursor-pointer'
                        : canAfford
                        ? 'bg-[#221912] hover:bg-[#322316] border-[#7A5E39] text-[#EFE3CC] cursor-pointer'
                        : 'bg-[#14100C] border-[#2C2319] text-[#6E6356] cursor-not-allowed'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-bold">
                        <span style={{ color: canAfford ? t.accentColor : '#6E6356' }}>[{t.hanja}]</span>
                        <span>{t.name}</span>
                        <span className="text-[10px] font-medium text-[#A89780]">
                          ({t.targetMode === 'INSTANT' ? '즉시 발동' : '대상 선택'})
                        </span>
                      </div>
                      <p className="text-[11px] text-[#C8B99E] mt-0.5 leading-snug">{t.summary}</p>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-1 rounded border font-mono-num text-[11px] font-bold ${
                        canAfford
                          ? 'bg-[#17110C] border-[#8D6C3E] text-[#F5D689]'
                          : 'bg-[#120E0B] border-[#2C2319] text-[#6E6356]'
                      }`}
                    >
                      {t.cpCost}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Battle Chronicle & Contribution Modal (전황록 / 부대 기여도) */}
      {showLogModal && (
        <BattleLogModal
          missionTitle={mission.title}
          battleLogs={battleLogs}
          units={units}
          contributions={contributionSnapshot}
          killTracker={killTracker}
          onClose={() => setShowLogModal(false)}
        />
      )}

      {/* "무장 정보" MODAL (Landscape Two-Column Patch per IMG_8737) */}
      {infoUnit && (
        <div
          onClick={() => setInfoModalUid(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-1.5 @2xl:p-3"
        >
          <div
            data-testid="hero-info-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[740px] max-h-[94%] flex flex-col rounded-xl bg-[#2A1F15] border-2 border-[#8D6C3E] shadow-[0_18px_50px_rgba(0,0,0,0.88)] overflow-hidden"
          >
            {/* Bronze Modal Header */}
            <div
              className={`shrink-0 relative flex items-center justify-center ${
                compact ? 'py-1 px-3' : 'py-1.5 px-4'
              } bg-gradient-to-r from-[#3D2B1B] via-[#594028] to-[#3D2B1B] border-b border-[#8D6C3E]`}
            >
              <h2 className="text-xs @2xl:text-sm font-bold text-[#F7E5BF] tracking-wider">무장 정보</h2>
              <button
                type="button"
                onClick={() => setInfoModalUid(null)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#E4C27D] hover:text-white hover:bg-black/25 cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Two-Column Body (always 2-column in landscape) */}
            <div
              className={`flex-1 min-h-0 overflow-y-auto overscroll-contain grid ${
                compact ? 'grid-cols-12 p-2 gap-2' : 'grid-cols-1 @sm:grid-cols-12 p-3 @2xl:p-4 gap-3'
              } text-[#EFE3CC]`}
            >
              {/* LEFT COLUMN: Portrait + Faction + Vertical Troop + 5 Core Stats + 전기 */}
              <div
                className={`${
                  compact
                    ? 'col-span-4 pr-2 border-r'
                    : '@sm:col-span-4 border-b pb-2.5 @sm:pb-0 @sm:border-b-0 @sm:border-r @sm:pr-3'
                } flex flex-col justify-between gap-1 border-[#493725]`}
              >
                <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
                  {/* Portrait + Vertical Troop Tag */}
                  <div className="flex items-start justify-center gap-1.5">
                    <div
                      className={`relative rounded-lg border-2 border-[#A67C46] bg-[#1A130D] overflow-hidden shadow-md ${
                        compact ? 'w-[72px]' : 'w-[90px] @2xl:w-[100px]'
                      }`}
                    >
                      {(() => {
                        const fKey: Faction | 'ENEMY' =
                          infoUnit.team === 'ALLY'
                            ? HERO_TEMPLATES[infoUnit.heroId]?.faction ?? 'WARLORD'
                            : 'ENEMY';
                        const fb = FACTION_BADGE[fKey];
                        return (
                          <span
                            className="absolute top-1 left-1 z-10 px-1 py-0.5 rounded text-[10px] font-black leading-none border"
                            style={{ backgroundColor: fb.bg, borderColor: fb.border, color: fb.text }}
                          >
                            {fb.label}
                          </span>
                        );
                      })()}

                      <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#140E0A]">
                        {infoUnit.portraitUrl && failedInfoSrc !== infoUnit.portraitUrl ? (
                          <>
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 pointer-events-none select-none bg-[radial-gradient(circle_at_50%_35%,rgba(212,168,83,0.18)_0%,rgba(18,13,9,0.58)_72%,#0E0A07_100%)]"
                            />
                            <SmartImg
                              src={infoUnit.portraitUrl}
                              alt={infoUnit.name}
                              loading="lazy"
                              onError={() => setFailedInfoSrc(infoUnit.portraitUrl)}
                              style={getPortraitImgStyle(infoUnit.portraitUrl, 'square')}
                              className="relative z-[1] w-full h-full object-contain"
                            />
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[#18120C] text-xs font-bold text-[#E8D5B3]">
                            {infoUnit.name.slice(0, 2)}
                          </div>
                        )}

                        {/* Star Rating Overlay */}
                        <div className="absolute bottom-1 inset-x-0 z-10 flex justify-center gap-0.5 pointer-events-none">
                          {Array.from({
                            length: Math.max(1, Math.min(3, (infoUnit.promotionTier ?? 0) >= 4 ? 3 : (infoUnit.promotionTier ?? 0) >= 2 ? 2 : 1)),
                          }).map((_, idx) => (
                            <Star key={idx} className="w-2.5 h-2.5 text-[#FACC15] fill-[#FACC15]" />
                          ))}
                        </div>
                      </div>

                      {/* Nameplate */}
                      <div className="bg-gradient-to-r from-[#8E3519] via-[#B44A24] to-[#8E3519] py-0.5 px-1 text-center border-t border-[#D69E56]">
                        <span className="text-[11px] font-bold text-[#FFF5DC] truncate block">
                          {infoUnit.name}
                        </span>
                      </div>
                    </div>

                    {/* Vertical Troop Tag + Boss Special Skill 「기」 Button */}
                    <div className="flex flex-col items-center gap-1.5">
                      <div className="rounded-lg bg-gradient-to-b from-[#694E2C] to-[#46331B] border border-[#B3894E] px-1 py-1.5 flex flex-col items-center justify-center shadow">
                        <span className="text-[10.5px] @2xl:text-xs font-bold text-[#F8E7C0] [writing-mode:vertical-rl] tracking-widest leading-none">
                          {TROOP_CLASSES[infoUnit.troopClass].name}
                        </span>
                      </div>
                      {isBossSupremeSkillActive(mission) && infoUnit.team === 'ENEMY' && infoUnit.isBoss && (
                        <button
                          type="button"
                          data-testid="boss-special-skill-btn"
                          onClick={() => setShowBossSpecialSkillPopup(true)}
                          title="적군 수령 특수기능 확인"
                          className="w-7 h-7 rounded-md bg-gradient-to-b from-[#D9B670] via-[#B48A42] to-[#7A5922] border border-[#FFE3A3] text-[#1A120A] text-xs font-black shadow-md hover:brightness-110 cursor-pointer flex items-center justify-center"
                        >
                          기
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 5 Stat Rows (통솔/무력/지력/민첩/친화) */}
                  {(() => {
                    const tpl = HERO_TEMPLATES[infoUnit.heroId];
                    const baseCore = tpl
                      ? {
                          ldr: tpl.baseStats.ldr + (infoUnit.level - 1) * tpl.growthPerLevel.ldr,
                          str: tpl.baseStats.str + (infoUnit.level - 1) * tpl.growthPerLevel.str,
                          int: tpl.baseStats.int + (infoUnit.level - 1) * tpl.growthPerLevel.int,
                          agi: tpl.baseStats.agi + (infoUnit.level - 1) * tpl.growthPerLevel.agi,
                        }
                      : null;
                    const finalCore = infoUnitCore?.calc.core;
                    const rows = [
                      {
                        label: '통솔',
                        val: finalCore?.ldr ?? Math.round(infoUnit.stats.def * 0.9),
                        bonus: finalCore && baseCore ? Math.max(0, finalCore.ldr - baseCore.ldr) : 0,
                      },
                      {
                        label: '무력',
                        val: finalCore?.str ?? Math.round(infoUnit.stats.atk * 0.85),
                        bonus: finalCore && baseCore ? Math.max(0, finalCore.str - baseCore.str) : 0,
                      },
                      {
                        label: '지력',
                        val: finalCore?.int ?? Math.round(infoUnit.stats.mag * 0.85),
                        bonus: finalCore && baseCore ? Math.max(0, finalCore.int - baseCore.int) : 0,
                      },
                      {
                        label: '민첩',
                        val: finalCore?.agi ?? Math.round(infoUnit.stats.spd * 1.4),
                        bonus: finalCore && baseCore ? Math.max(0, finalCore.agi - baseCore.agi) : 0,
                      },
                      {
                        label: '친화',
                        val: infoUnitAvgAffinity,
                        bonus: 0,
                      },
                    ];
                    return (
                      <div className={`${compact ? 'space-y-0.5 px-0.5 text-[10.5px]' : 'space-y-1 px-1 text-xs'}`}>
                        {rows.map((r) => (
                          <div key={r.label} className="flex items-center justify-between border-b border-[#3A2B1D] pb-0.5">
                            <span className="text-[#D4A853] font-semibold">{r.label}</span>
                            <div className="font-mono-num font-bold flex items-center gap-1">
                              <span className="text-[#FAF0DC]">{r.val}</span>
                              {r.bonus > 0 && <span className="text-[10px] text-[#5CE07E]">+{r.bonus}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* Bottom-Left 전기 Button */}
                <div className="pt-0.5 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowInfoBio((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10.5px] font-bold cursor-pointer transition-colors ${
                      showInfoBio
                        ? 'bg-[#6A4A23] border-[#E7C673] text-[#FFF4D6]'
                        : 'bg-[#392A1C] border-[#785B36] text-[#DFCCA8] hover:border-[#C8A165]'
                    }`}
                  >
                    <BookOpen className="w-3 h-3 text-[#E7C673]" />
                    전기
                  </button>
                  <span className="text-[10px] font-mono-num text-[#B59D79]">
                    {ELEMENT_INFO[infoUnit.element].name}({ELEMENT_INFO[infoUnit.element].hanja})
                  </span>
                </div>
              </div>

              {/* RIGHT COLUMN: Tab Content + Bottom Tab Bar */}
              <div className={`${compact ? 'col-span-8 gap-1.5' : '@sm:col-span-8 gap-2'} flex flex-col justify-between min-w-0`}>
                {showInfoBio ? (
                  <div className="flex-1 rounded-lg bg-[#20170F] border border-[#543F29] p-2.5 space-y-1.5 text-xs leading-relaxed text-[#E9DBC0]">
                    <div className="flex items-center justify-between border-b border-[#463422] pb-1">
                      <span className="font-bold text-[#F5D68E]">
                        {infoUnit.name} · {infoUnit.title ?? HERO_TEMPLATES[infoUnit.heroId]?.title ?? '무장'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowInfoBio(false)}
                        className="text-[11px] text-[#D4A853] underline cursor-pointer"
                      >
                        돌아가기
                      </button>
                    </div>
                    <p>
                      {HERO_TEMPLATES[infoUnit.heroId]?.bio ??
                        ENEMY_TEMPLATES[infoUnit.heroId]?.quote ??
                        '전장을 누비는 맹장입니다.'}
                    </p>
                  </div>
                ) : (
                  <div className={`flex-1 min-w-0 ${compact ? 'space-y-1.5' : 'space-y-2'}`}>
                    {infoModalTab === 'ABILITY' && (
                      <>
                        {/* Top 2x3 Combat Metrics */}
                        <div className={`grid grid-cols-3 gap-x-2 gap-y-1 rounded-lg bg-[#211810] border border-[#493624] ${compact ? 'px-2 py-1 text-[10.5px]' : 'px-3 py-1.5 text-xs'}`}>
                          <div className="flex items-center justify-between">
                            <span className="text-[#BEA884]">병력</span>
                            <span className="font-mono-num font-bold text-[#FAF0DC]">
                              {infoUnit.hp}/{infoUnit.stats.maxHp}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#BEA884]">방어</span>
                            <span className="font-mono-num font-bold text-[#FAF0DC]">{infoUnit.stats.def}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#BEA884]">기력</span>
                            <span className="font-mono-num font-bold text-[#FAF0DC]">
                              {infoUnit.sp}/{infoUnit.stats.maxSp}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#BEA884]">공격</span>
                            <span className="font-mono-num font-bold text-[#FAF0DC]">{infoUnit.stats.atk}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#BEA884]">책략</span>
                            <span className="font-mono-num font-bold text-[#FAF0DC]">{infoUnit.stats.mag}</span>
                          </div>
                          <div className="flex items-center justify-between gap-1 min-w-0">
                            <span className="text-[#BEA884] shrink-0">상태</span>
                            <span
                              className={`font-bold truncate ${
                                infoUnit.statuses.length > 0 ? 'text-[#F5B041]' : 'text-[#73D998]'
                              }`}
                            >
                              {infoUnit.statuses.length > 0
                                ? formatTileStatusLabel(infoUnit.statuses, false)
                                : '건강'}
                            </span>
                          </div>
                        </div>

                        {infoUnit.specialRegimentId && (() => {
                          const rDef = getSpecialRegimentDef(infoUnit.specialRegimentId);
                          if (!rDef) return null;
                          const rTheme = getSpecialRegimentBannerTheme(infoUnit.specialRegimentId);
                          return (
                            <div className="rounded bg-[#1D150E] border border-[#6E532F] px-2 py-1 text-[10.5px] flex items-center justify-between gap-2">
                              <span className="text-[#F5D68E] font-bold truncate flex items-center gap-1.5">
                                {rTheme && (
                                  <span
                                    className="inline-flex items-center justify-center w-4 h-4 rounded-[2px] border text-[9px] font-black shrink-0"
                                    style={{ backgroundColor: rTheme.main, borderColor: rTheme.trim, color: rTheme.text }}
                                  >
                                    {rTheme.crest}
                                  </span>
                                )}
                                <span className="truncate">
                                  특수 병종: {rDef.name} Lv.{infoUnit.specialRegimentLevel ?? 1}
                                </span>
                              </span>
                              <span className={`truncate ${infoUnit.specialRegimentHeirloomActive ? 'text-[#5CE07E] font-bold' : 'text-[#C7B390]'}`}>
                                {infoUnit.specialRegimentHeirloomActive ? `전승 · ${rDef.heirloomFeatureName}` : '일반 편제'}
                              </span>
                            </div>
                          );
                        })()}

                        {infoUnit.strategicFlagId && (() => {
                          const fDef = getStrategicFlagDef(infoUnit.strategicFlagId);
                          if (!fDef) return null;
                          const fBonuses = getStrategicFlagBonusesForLevel(
                            fDef.id,
                            infoUnit.strategicFlagLevel ?? 1,
                            Boolean(infoUnit.strategicFlagHeirloomActive)
                          );
                          return (
                            <div className="rounded bg-[#1D150E] border border-[#6E532F] px-2 py-1 text-[10.5px] flex items-center justify-between gap-2">
                              <span className="text-[#F5D68E] font-bold truncate">
                                전장 깃발: {fDef.name} Lv.{fBonuses.level}
                              </span>
                              <span className={`truncate ${infoUnit.strategicFlagHeirloomActive ? 'text-[#5CE07E] font-bold' : 'text-[#C7B390]'}`}>
                                {fBonuses.aura.radius}칸 오라 공+{fBonuses.aura.atkPct}%·피감{fBonuses.aura.dmgReducePct}%
                              </span>
                            </div>
                          );
                        })()}

                        {/* Independent Enemy Corps System Card in Detail Modal */}
                        {infoUnit.team === 'ENEMY' && (
                          <div
                            data-testid="modal-enemy-system-card"
                            className="rounded-lg bg-[#231214]/95 border p-2 space-y-1 text-[10.5px]"
                            style={{ borderColor: infoUnit.enemyCorpsColor ?? '#991B1B' }}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-black text-[#FCA5A5]">
                                적군 자체 편제 · {infoUnit.enemyCorpsName ?? '토벌 정규군'}
                                {infoUnit.enemyCorpsHanja ? ` (${infoUnit.enemyCorpsHanja})` : ''}
                              </span>
                              <span
                                className="px-1.5 py-[1px] rounded text-[9.5px] font-black"
                                style={{
                                  backgroundColor: infoUnit.enemyCorpsColor ?? '#7F1D1D',
                                  color: infoUnit.enemyCorpsTextColor ?? '#FFF5F5',
                                  border: `1px solid ${infoUnit.enemyCorpsTrimColor ?? '#FCA5A5'}`,
                                }}
                              >
                                {infoUnit.enemyCorpsTierLabel ?? '정규군'}
                              </span>
                            </div>
                            <p className="text-[10px] text-[#E6CFCF] leading-snug">
                              {infoUnit.enemyDoctrineSummary ?? '적군 고유 편제 및 전술 교리로 운용되는 독립 부대입니다.'}
                            </p>
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              <span className="px-1.5 py-[1px] rounded bg-black/40 border border-white/10 text-[9.5px] font-bold text-[#FDE68A]">
                                {infoUnit.enemyFormationTierLabel ?? '표준진형'}
                              </span>
                              {getEnemyCorpsDamageReductionPct(infoUnit.enemyCorpsId) > 0 && (
                                <span className="px-1.5 py-[1px] rounded bg-[#1E3A5F]/80 border border-[#60A5FA]/50 text-[9.5px] font-bold text-[#BFDBFE]">
                                  편제 피감 -{getEnemyCorpsDamageReductionPct(infoUnit.enemyCorpsId)}%
                                </span>
                              )}
                              {infoUnit.enemyDoctrineTraits?.map((tr, i) => (
                                <span
                                  key={`md_et_${i}`}
                                  className="px-1.5 py-[1px] rounded bg-[#3B181A] border border-[#F87171]/40 text-[9.5px] text-[#FED7AA]"
                                >
                                  {tr.name}: {tr.desc}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 진형 Section with Interactive Live Formation Switcher for Allies */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10.5px] font-bold text-[#D7C29D]">
                              진형 {infoUnit.team === 'ALLY' && phase === 'ALLY' ? '(클릭하여 즉시 전환)' : ''}
                            </span>
                            <span className="text-[10px] text-[#B79D74]">
                              {isSpecialFormation(infoUnit.formationId ?? (infoUnit.team === 'ENEMY' ? enemyFormationId : formationId)) ? '[특수] ' : ''}
                              {FORMATIONS[infoUnit.formationId ?? (infoUnit.team === 'ENEMY' ? enemyFormationId : formationId)].name} ·{' '}
                              {getFormationTerrainLabel(infoUnit.formationId ?? (infoUnit.team === 'ENEMY' ? enemyFormationId : formationId))}
                            </span>
                          </div>
                          <div className="grid grid-cols-4 gap-1">
                            {(Object.keys(FORMATIONS) as FormationId[]).map((fid) => {
                              const active = (infoUnit.formationId ?? formationId) === fid;
                              const isUnlocked =
                                infoUnit.team === 'ALLY'
                                  ? fid === 'PURSUIT' || (unlockedFormations ?? []).includes(fid) || active
                                  : false;
                              const canSwitch = infoUnit.team === 'ALLY' && phase === 'ALLY' && infoUnit.hp > 0 && isUnlocked;
                              return (
                                <button
                                  type="button"
                                  key={fid}
                                  disabled={!canSwitch}
                                  onClick={() => canSwitch && handleSwitchUnitFormation(infoUnit.uid, fid)}
                                  className={`flex items-center justify-center gap-1 px-1.5 ${
                                    compact ? 'py-0.5 text-[10px]' : 'py-1 text-[11px]'
                                  } rounded border font-bold truncate transition-colors ${
                                    active
                                      ? 'bg-gradient-to-b from-[#1A73A8] to-[#0E4A73] border-[#78D7FF] text-white shadow'
                                      : canSwitch
                                      ? 'bg-[#222B35] border-[#4A6078] text-[#CFE0F0] hover:border-[#78D7FF] hover:text-white cursor-pointer'
                                      : 'bg-[#1B2128] border-[#2C3642] text-[#64748B] opacity-70 cursor-default'
                                  }`}
                                  title={`${FORMATIONS[fid].name} · ${FORMATIONS[fid].description}`}
                                >
                                  <FormationShapeIcon
                                    formationId={fid}
                                    active={active}
                                    className="w-3.5 h-3.5 shrink-0"
                                  />
                                  <span className="truncate">{FORMATIONS[fid].name.replace('진', '')}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 스킬 Section */}
                        <div className="space-y-1">
                          <div className="text-[10.5px] font-bold text-[#D7C29D]">스킬</div>
                          <div className="flex flex-wrap gap-1">
                            {infoUnitSkills.map((sk) => {
                              const lv = infoUnit.skillLevels[sk.id] ?? 1;
                              const gradeBadge =
                                getSkillLevelSystem(sk) === 'STAGE'
                                  ? null
                                  : getSkillLevelBadgeText(sk, lv, {
                                      gongsunSkillLv: infoUnit.gongsunMasterSkillLevel,
                                    }) ?? sk.gradeLabel;
                              const isSelectedSk = selectedInfoSkillId === sk.id;
                              const btnTone = sk.isPassive
                                ? 'from-[#6A3F8E] to-[#44235E] border-[#BA85E8]'
                                : sk.type === 'PHYSICAL'
                                ? 'from-[#A84A24] to-[#742F13] border-[#D9824C]'
                                : sk.type === 'STRATAGEM'
                                ? 'from-[#22714C] to-[#14472F] border-[#5AC18E]'
                                : 'from-[#1F608E] to-[#123D5D] border-[#64B3EB]';
                              return (
                                <button
                                  type="button"
                                  key={sk.id}
                                  onClick={() => setSelectedInfoSkillId(isSelectedSk ? null : sk.id)}
                                  className={`px-2 ${compact ? 'py-0.5 text-[10px]' : 'py-1 text-[11px]'} rounded border bg-gradient-to-b font-bold text-[#FFF6E5] cursor-pointer transition-transform ${btnTone} ${
                                    isSelectedSk ? 'ring-2 ring-[#FACC15] scale-[1.03]' : ''
                                  }`}
                                >
                                  {getSkillDisplayName(sk, lv)}
                                  {gradeBadge ? ` (${gradeBadge})` : ''}
                                </button>
                              );
                            })}
                          </div>
                          {selectedInfoSkillId && (SKILLS[selectedInfoSkillId] ?? HORSE_COMBAT_SKILLS[selectedInfoSkillId]) && (() => {
                            const selSk = SKILLS[selectedInfoSkillId] ?? HORSE_COMBAT_SKILLS[selectedInfoSkillId];
                            return (
                              <div className="rounded bg-[#1D150E] border border-[#56402A] px-2 py-1 text-[10.5px] text-[#E6D6B8]">
                                <strong className="text-[#F5D68E] mr-1">
                                  {getSkillDisplayName(
                                    selSk,
                                    infoUnit.skillLevels[selectedInfoSkillId] ?? 1
                                  )}:
                                </strong>
                                {selSk.description}{' '}
                                {selSk.isPassive
                                  ? '(고정 지원 패시브)'
                                  : `(SP ${getSkillEffectiveSpCost(
                                      selSk,
                                      infoUnit.skillLevels[selectedInfoSkillId] ?? 1
                                    )}·사거리 ${selSk.range})`}
                              </div>
                            );
                          })()}
                        </div>

                        {/* 등급 & 경험 Progress Bars */}
                        {(() => {
                          const tier = infoUnit.promotionTier ?? 0;
                          const tierPct = Math.round(((tier + 1) / 6) * 100);
                          const heroExp = infoUnit.team === 'ALLY' ? roster[infoUnit.heroId]?.exp ?? 0 : 0;
                          const reqExp = getRequiredExpForNextLevel(infoUnit.level);
                          const expPct =
                            infoUnit.team === 'ALLY' ? Math.min(100, Math.round((heroExp / Math.max(1, reqExp)) * 100)) : 50;
                          return (
                            <div className="space-y-1 pt-1 border-t border-[#463422] text-[10.5px]">
                              <div className="flex items-center gap-2">
                                <span className="w-7 text-[#C7B390]">명성</span>
                                <span className="w-11 font-mono-num font-bold text-[#F5D68E]">
                                  {getPromotionLabel(tier)}
                                </span>
                                <div className="flex-1 h-1.5 rounded-full bg-[#19120C] border border-[#493725] overflow-hidden">
                                  <div className="h-full bg-[#D4A853]" style={{ width: `${tierPct}%` }} />
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="w-7 text-[#C7B390]">경험</span>
                                <span className="w-11 font-mono-num font-bold text-[#FAF0DC]">
                                  LV{infoUnit.level}
                                </span>
                                <div className="flex-1 h-1.5 rounded-full bg-[#19120C] border border-[#493725] overflow-hidden">
                                  <div className="h-full bg-[#6BB84D]" style={{ width: `${expPct}%` }} />
                                </div>
                                <span className="font-mono-num text-[10px] text-[#B59D79]">
                                  {infoUnit.team === 'ALLY' ? `${heroExp}/${reqExp}` : '적군'}
                                </span>
                              </div>
                            </div>
                          );
                        })()}
                      </>
                    )}

                    {infoModalTab === 'TREASURE' && (
                      <div className="rounded-lg bg-[#211810] border border-[#493624] p-2.5 space-y-2 text-xs">
                        <div className="font-bold text-[#F5D68E]">
                          장착 장비 (무기 · 방어구 · 서적 · 투구 · 장갑 · 배 · 전마 · 반지 · 깃발)
                        </div>
                        {infoUnit.equippedItemNames && infoUnit.equippedItemNames.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {infoUnit.equippedItemNames.map((nm, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 rounded bg-[#362619] border border-[#8E6A38] text-[#FAF0DC]"
                              >
                                {nm}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="text-[#9E8B6C]">장착한 보물 장비가 없습니다.</div>
                        )}
                      </div>
                    )}

                    {infoModalTab === 'MASTER' && infoUnit.team === 'ALLY' && isMasterEligibleHero(infoUnit.heroId) && (
                      <div className="rounded-lg bg-[#211810] border border-[#493624] p-2.5 space-y-1.5 text-xs">
                        {(() => {
                          const gRank = getGongsunMasterRank(infoUnit);
                          const gSkillLv = getGongsunMasterSkillLevel(infoUnit);
                          const gSkillCap = getGongsunSkillCap(gRank);
                          const mMeta = getMasterSkillMeta(infoUnit.heroId);
                          const mBaseTrait = getMasterBaseTrait(infoUnit.heroId);
                          const mRanks = getMasterRanksForHero(infoUnit.heroId);
                          const gDef = getMasterSkillLevelDef(infoUnit.heroId, gSkillLv);
                          const maxSpBonus = Math.floor(gSkillLv / 10) * 10;
                          const unlockedRanks = mRanks.filter((r) => gRank >= r.rank);
                          return (
                            <>
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-[#F5D68E]">
                                  {infoUnit.name} · 명장 {gRank}/{GONGSUNZAN_MAX_RANK}등급
                                </span>
                                <span className="font-mono-num text-[11px] text-[#75D488] shrink-0">
                                  {mMeta.name} LV.{gSkillLv}/{gSkillCap}
                                </span>
                              </div>
                              <div className="rounded bg-[#2C2015] border border-[#8E6A38] px-2 py-1 text-[10.5px] text-[#E9DBC0] space-y-0.5">
                                <div>{mBaseTrait.description}</div>
                                <div className="font-mono-num text-[#75D488]">
                                  비적응 {gDef.nonAdaptivePct.toFixed(1)}% / 적응 {gDef.adaptivePct.toFixed(1)}% · 분노치 상한 +
                                  {maxSpBonus}
                                </div>
                              </div>
                              {unlockedRanks.length > 0 && (
                                <div className="space-y-0.5">
                                  {unlockedRanks.map((rk) => (
                                    <div key={rk.rank} className="text-[10.5px] text-[#CBB897]">
                                      <strong className="text-[#F5D68E]">[{rk.displayName}]</strong> {rk.traitDescription}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </>
                          );
                        })()}
                        <div className="font-bold text-[#F5D68E] pt-1">보유 특성 · 오행</div>
                        <div className="space-y-1">
                          {infoUnit.traits.map((tid) => {
                            const tr = TRAITS[tid];
                            if (!tr) return null;
                            return (
                              <div key={tid} className="rounded bg-[#2C2015] border border-[#56402A] px-2 py-1">
                                <div className="font-bold text-[#FAF0DC]">{tr.name}</div>
                                <div className="text-[10.5px] text-[#CBB897]">{tr.combatEffectLabel}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Bottom Tab Bar */}
                {(() => {
                  const infoTabs: { id: InfoModalTab; label: string }[] =
                    infoUnit.team === 'ALLY' && isMasterEligibleHero(infoUnit.heroId)
                      ? [
                          { id: 'ABILITY', label: '능력' },
                          { id: 'TREASURE', label: '장비' },
                          { id: 'MASTER', label: '명장' },
                        ]
                      : [
                          { id: 'ABILITY', label: '능력' },
                          { id: 'TREASURE', label: '장비' },
                        ];
                  return (
                    <div className={`shrink-0 grid ${infoTabs.length === 3 ? 'grid-cols-3' : 'grid-cols-2'} gap-1.5 pt-0.5`}>
                      {infoTabs.map((t) => {
                        const active = !showInfoBio && infoModalTab === t.id;
                        return (
                          <button
                            type="button"
                            key={t.id}
                            onClick={() => {
                              setShowInfoBio(false);
                              setInfoModalTab(t.id);
                            }}
                            className={`${compact ? 'py-1 text-[11px]' : 'py-1.5 text-xs'} rounded border font-bold cursor-pointer transition-colors ${
                              active
                                ? 'bg-gradient-to-b from-[#B38642] to-[#785525] border-[#F0CE84] text-[#FFF4D6] shadow'
                                : 'bg-[#382A1D] border-[#664D32] text-[#C8B89A] hover:text-[#FAF0DC]'
                            }`}
                          >
                            {t.label}
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Boss Exclusive Special Skills Popup (특수기능) */}
      {showBossSpecialSkillPopup && isBossSupremeSkillActive(mission) && infoUnit && infoUnit.team === 'ENEMY' && infoUnit.isBoss && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/84 p-3">
          <div
            data-testid="boss-special-skill-modal"
            className="w-full max-w-md rounded-xl border-2 border-[#B8904C] bg-gradient-to-b from-[#241610] via-[#1B110C] to-[#130B08] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#3D2616] via-[#51341D] to-[#3D2616] border-b border-[#7E5D34]">
              <h4 className="text-sm font-display font-bold text-[#F8E3AE] tracking-wide">
                특수기능 · {infoUnit.name}
              </h4>
              <button
                type="button"
                onClick={() => setShowBossSpecialSkillPopup(false)}
                className="p-1 rounded hover:bg-[#5E4126] text-[#F5D68E] cursor-pointer"
                aria-label="특수기능 닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-4 text-xs leading-relaxed text-[#EFE3CA]">
              <div className="rounded-lg bg-[#1E140E]/90 border border-[#5B4128] p-3 text-[#F3E7CE]">
                5턴마다 자신의 주변 5칸 범위 내에서 무작위로 3명의 적에게 2000 모략 피해를 입히고 패주 상태를 부여합니다. 패주 중첩 수는 양측의 지력에 영향을 받으며, 적의 현재 병력이 50% 미만일 경우 패주 중첩 수가 두 배로 늘어납니다.
              </div>

              <div className="space-y-1.5 text-center">
                <div className="inline-flex items-center gap-2 px-5 py-1 rounded-full bg-[#312115] border border-[#8E6A39] text-xs font-bold text-[#FFE39A]">
                  은위
                </div>
                <p className="text-left text-[#E8DAC0] bg-[#1A110C]/80 rounded-lg border border-[#493320] px-3 py-2">
                  매 턴마다 자신과 2칸 내 아군의 병력을 80% 회복시키고, 의심·혼란·함락 상태를 해제한다.
                </p>
              </div>

              <div className="space-y-1.5 text-center">
                <div className="inline-flex items-center gap-2 px-5 py-1 rounded-full bg-[#312115] border border-[#8E6A39] text-xs font-bold text-[#FFE39A]">
                  이화
                </div>
                <p className="text-left text-[#E8DAC0] bg-[#1A110C]/80 rounded-lg border border-[#493320] px-3 py-2">
                  자신이 의심·혼란·함락 상태가 되면, 70% 확률로 이 효과를 2칸 내의 부하에게 전가한다.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Post-Battle RPG Result Summary Modal (승전보 / 철수 보고) */}
      {summary && (() => {
        const aliveCount = units.filter((u) => u.team === 'ALLY' && u.hp > 0).length;
        const totalCount = Math.max(1, units.filter((u) => u.team === 'ALLY').length);
        const objEval = evaluateBattleObjectives({
          mission: summary.mission,
          victory: summary.victory,
          turnsTaken: summary.turnsTaken,
          alliesAlive: aliveCount,
          alliesTotal: totalCount,
          mods: campaignMods,
        });
        const victoryRankMeta = summary.victory
          ? computeVictoryRankMeta(objEval.completedCount, objEval.items.length, summary.turnsTaken)
          : null;
        const triggerVictoryBurst = (xRatio: number, yRatio: number, intensity = 1.25) => {
          if (!summary.victory) return;
          setVictoryBurst({
            id: Date.now() + Math.random(),
            xRatio: Math.max(0.05, Math.min(0.95, xRatio)),
            yRatio: Math.max(0.06, Math.min(0.92, yRatio)),
            intensity,
          });
        };
        return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/86 p-2 @xl:p-4"
          onClick={(e) => {
            if (!summary.victory || e.target !== e.currentTarget) return;
            triggerVictoryBurst(
              e.clientX / Math.max(1, window.innerWidth),
              e.clientY / Math.max(1, window.innerHeight),
              1.15
            );
          }}
        >
          {summary.victory && victoryRankMeta && (
            <BattleVictoryFireworks
              rankGrade={victoryRankMeta.grade}
              burstRequest={victoryBurst}
            />
          )}
          <div
            className={`relative z-[52] w-full max-w-2xl max-h-[94%] overflow-y-auto overscroll-contain rounded-xl bg-gradient-to-b from-[#211912] to-[#15100C] border-2 ${
              summary.victory ? 'border-[#D4A853] victory-modal-glow' : 'border-[#8D6C3E]'
            } ${compact ? 'p-3 space-y-3' : 'p-3.5 @xl:p-6 space-y-3.5 @xl:space-y-5'} shadow-2xl`}
          >
            <div className="border-b border-[#493725] pb-3 flex flex-wrap items-center justify-between gap-2.5 @sm:gap-3">
              <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                {summary.victory && victoryRankMeta ? (
                  <div className="battle-rank-orb-wrap shrink-0" title="클릭하여 축하 폭죽 발사!">
                    <span
                      aria-hidden="true"
                      className="battle-rank-orb-halo"
                      style={{ background: victoryRankMeta.ringGradient }}
                    />
                    <span aria-hidden="true" className="battle-rank-orb-burst-ring" />
                    <span
                      aria-hidden="true"
                      className="battle-rank-orb-spark"
                      style={{ top: '-4px', left: '16%', animationDelay: '0s' }}
                    />
                    <span
                      aria-hidden="true"
                      className="battle-rank-orb-spark"
                      style={{ top: '12%', right: '-10px', animationDelay: '0.45s' }}
                    />
                    <span
                      aria-hidden="true"
                      className="battle-rank-orb-spark"
                      style={{ bottom: '-6px', left: '20%', animationDelay: '0.9s' }}
                    />
                    <span
                      aria-hidden="true"
                      className="battle-rank-orb-spark"
                      style={{ bottom: '4px', right: '-8px', animationDelay: '1.35s' }}
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        triggerVictoryBurst(
                          (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
                          (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
                          1.45
                        );
                      }}
                      className={`battle-rank-orb battle-rank-orb--victory ${
                        compact ? 'w-12 h-12 text-lg' : 'w-14 h-14 text-2xl'
                      } rounded-full flex flex-col items-center justify-center leading-none cursor-pointer`}
                      style={
                        {
                          background: victoryRankMeta.orbBg,
                          color: victoryRankMeta.accentHex,
                          ['--victory-orb-glow' as string]: victoryRankMeta.glowHex,
                        } as React.CSSProperties
                      }
                      aria-label={`전투 승리 랭크 ${victoryRankMeta.grade} ${victoryRankMeta.title}`}
                    >
                      <span className="font-display font-black tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                        {victoryRankMeta.grade}
                      </span>
                      <span className="text-[8px] font-bold tracking-wider opacity-95 mt-0.5">
                        勝戰
                      </span>
                    </button>
                  </div>
                ) : (
                  <div
                    className={`shrink-0 ${compact ? 'w-10 h-10 text-xs' : 'w-11 h-11 text-sm'} rounded-lg border-2 flex items-center justify-center font-display font-black shadow-inner bg-gradient-to-b from-[#8A2424] to-[#4E1212] border-[#E05A47] text-[#FFECEB]`}
                  >
                    撤收
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className={`text-xs font-bold ${summary.victory ? 'text-[#5ED098]' : 'text-[#F06A59]'}`}>
                      {summary.victory ? '전투 승전보' : '전술 철수 보고'} · 총 {summary.turnsTaken}턴 교전
                    </p>
                    {summary.victory && victoryRankMeta && (
                      <span
                        className="text-[10px] font-extrabold px-1.5 py-0.5 rounded border bg-[#19120A]/90"
                        style={{
                          color: victoryRankMeta.accentHex,
                          borderColor: `${victoryRankMeta.accentHex}70`,
                        }}
                      >
                        {victoryRankMeta.title} · {victoryRankMeta.subtitle}
                      </span>
                    )}
                  </div>
                  <h2 className={`${compact ? 'text-base' : 'text-lg @xl:text-2xl'} font-bold text-[#FAF0DC] mt-0.5 truncate`}>
                    {summary.mission.title}
                  </h2>
                </div>
              </div>
              <div className="text-left @sm:text-right font-mono-num text-[11px] @xl:text-xs text-[#DFD1BC] space-y-0.5 shrink-0">
                <div>
                  은화 +{summary.goldEarned} · 위명 +{summary.fameEarned} · 제련석 +{summary.stonesEarned} · 공훈인장{' '}
                  <strong className="text-[#F5B041]">+{summary.sealsEarned}</strong>
                </div>
                <div className="text-[#B7A68E]">
                  목재 +{summary.woodEarned} · 철광 +{summary.ironEarned} · 석재 +{summary.stoneMatEarned}
                  {(summary.masterBooksEarned ?? 0) > 0 && ` · 명장비결 +${summary.masterBooksEarned}`}
                  {summary.ticketsEarned > 0 && ` · 등용패 +${summary.ticketsEarned}`}
                  {(summary.trainingTokensEarned ?? 0) > 0 && (
                    <span className="text-[#5ED098] font-bold"> · 연무 증표 +{summary.trainingTokensEarned}</span>
                  )}
                </div>
              </div>
            </div>
            {/* Tactical Objectives Summary */}
            {(() => {
              return (
                <div className="rounded-lg border border-[#443525] bg-[#16110C] px-3 py-2.5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-[#F5E6C8]">
                      전술 목표 달성 {objEval.completedCount}/{objEval.items.length}
                      <span className="ml-2 font-normal text-[#A8967E]">
                        {formatCampaignModifierBadge(campaignMods)}
                      </span>
                    </span>
                    {objEval.totalBonusGoldPct > 0 && (
                      <span className="font-mono-num font-bold text-[#F2C15A]">
                        목표 추가 은화 +{objEval.totalBonusGoldPct}%
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 @sm:grid-cols-3 gap-1.5 text-[10.5px]">
                    {objEval.items.map((item) => (
                      <div
                        key={item.id}
                        className={`rounded border px-2 py-1.5 ${
                          item.achieved
                            ? 'border-[#3F7A5B] bg-[#13241B] text-[#C6F2DC]'
                            : 'border-[#382C20] bg-[#1A140F] text-[#9A8972]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 font-semibold">
                          <span>{item.label}</span>
                          <span className="font-mono-num">{item.progressText}</span>
                        </div>
                        <div className="text-[10px] opacity-80 truncate">{item.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Individual Hero Battle Record (EXP only comes from Military Books) */}
            <div className="space-y-2">
              {(() => {
                const topKill = Math.max(0, ...summary.heroExpGains.map((g) => g.kills));
                const mvpHero = topKill > 0 ? summary.heroExpGains.find((g) => g.kills === topKill) : null;
                return (
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs @xl:text-sm font-bold text-[#F5E6C8]">
                      참전 영웅 전공 기록
                      {mvpHero && (
                        <span className="ml-2 text-xs font-semibold text-[#F5B041]">
                          · 일등공신: {HERO_TEMPLATES[mvpHero.heroId]?.name ?? mvpHero.heroId} ({mvpHero.kills}격파)
                        </span>
                      )}
                    </h3>
                    <span className="text-[11px] text-[#B7A68E]">전장 경험치 없음 · 병서 수련으로 성장</span>
                  </div>
                );
              })()}
              <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2">
                {summary.heroExpGains.map((g) => {
                  const tpl = HERO_TEMPLATES[g.heroId];
                  if (!tpl) return null;
                  const heroRef = roster[g.heroId];
                  const topKill = Math.max(0, ...summary.heroExpGains.map((x) => x.kills));
                  const isMvp = topKill > 0 && g.kills === topKill;
                  const dmgStat = summary.heroDamageStats?.find((s) => s.heroId === g.heroId);
                  const maxSummaryDmg = Math.max(
                    1,
                    ...(summary.heroDamageStats ?? []).map((s) => s.damageDealt)
                  );
                  const dmgBarPct = dmgStat
                    ? Math.round((dmgStat.damageDealt / maxSummaryDmg) * 100)
                    : 0;
                  return (
                    <div
                      key={g.heroId}
                      className={`flex items-center gap-2.5 p-2.5 rounded-lg border ${
                        isMvp
                          ? 'bg-[#261C12] border-[#D4A853]'
                          : 'bg-[#17120D] border-[#3B2D1F]'
                      }`}
                    >
                      <HeroPortrait
                        src={resolveHeroPortraitUrl(heroRef ?? g.heroId, {
                          inventory,
                          specialRegiments,
                          fallbackUrl: tpl.portraitUrl,
                        })}
                        name={tpl.name}
                        element={tpl.element}
                        promotionTier={heroRef?.promotionTier ?? 0}
                        gongsunMasterRank={heroRef?.gongsunMasterRank}
                        size="xs"
                        onClick={() => inspectHero(g.heroId)}
                        title={`${tpl.name} 상세정보`}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#FAF0DC]">
                            {tpl.name}
                            {isMvp && <span className="ml-1 text-[10px] text-[#F5B041]">★수훈</span>}
                          </span>
                          <span className="font-mono-num text-[#D4A853]">{getPromotionLabel(heroRef?.promotionTier ?? 0)}</span>
                        </div>
                        <div className="text-[11px] font-mono-num text-[#5ED098] mt-0.5">
                          격파 {g.kills} · 피해 {(dmgStat?.damageDealt ?? 0).toLocaleString()}
                          {(dmgStat?.healingDone ?? 0) > 0 &&
                            ` · 치유 ${(dmgStat?.healingDone ?? 0).toLocaleString()}`}
                        </div>
                        <div className="mt-1 h-1 rounded bg-[#231914] overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#D4A853] to-[#F06A59]"
                            style={{ width: `${dmgBarPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4차 통합 개선: 병력 분류 · 회복 · 무료 치료 · 장수 사망 비용 요약 */}
            {summary.recoveryReport && summary.recoveryReport.heroReports.length > 0 && (
              <div
                data-testid="battle-recovery-summary"
                className="border-t border-[#3E2F20] pt-3 space-y-2 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-[#7AE0AC]">
                    병력 분류 · 전투 회복 · 부상병 치료 견적
                  </div>
                  <div className="font-mono-num text-[11px] text-[#DFCAA2]">
                    시작 {summary.recoveryReport.totalStartTroops.toLocaleString()}명 · 회복{' '}
                    <span className="text-[#7AE0AC]">+{summary.recoveryReport.totalInBattleHealed.toLocaleString()}</span> · 생존{' '}
                    <span className="text-[#FAF0DC]">{summary.recoveryReport.totalSurvivingTroops.toLocaleString()}</span> · 부상{' '}
                    <span className="text-[#F5B041]">{summary.recoveryReport.totalWoundedTroops.toLocaleString()}</span> · 전사{' '}
                    <span className="text-[#FCA5A5]">{summary.recoveryReport.totalDeadTroops.toLocaleString()}</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 @md:grid-cols-2 gap-1.5">
                  {summary.recoveryReport.heroReports.map((hr) => (
                    <div
                      key={hr.heroId}
                      className={`rounded-lg border px-2.5 py-2 space-y-0.5 text-[10.5px] ${
                        hr.isFallen
                          ? 'bg-[#281310] border-[#A84A3A]'
                          : 'bg-[#140F0A] border-[#3B2D1F]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#FAF0DC]">
                          {hr.heroName}
                          {hr.isFallen && (
                            <span className="ml-1 text-[10px] text-[#FCA5A5]">전상(쓰러짐)</span>
                          )}
                        </span>
                        <span className="font-mono-num text-[#FFE08A]">
                          오행친화 {hr.elementAffinityScore} ({hr.elementAffinityMult.toFixed(2)}x)
                        </span>
                      </div>
                      <div className="font-mono-num text-[#C8B290]">
                        시작 {hr.startTroops} → 생존 {hr.survivingTroops} · 부상{' '}
                        <span className="text-[#F5B041]">{hr.woundedTroops}</span> · 전사{' '}
                        <span className="text-[#FCA5A5]">{hr.deadTroops}</span>
                        {hr.inBattleHealed > 0 && (
                          <span className="text-[#7AE0AC]"> · 회복 +{hr.inBattleHealed}</span>
                        )}
                      </div>
                      {hr.woundedTroops > 0 && (
                        <div className="font-mono-num text-[#DFCAA2]">
                          치료 견적: 은 {hr.estimatedTreatmentGold} · 식 {hr.estimatedTreatmentFood}
                          {hr.estimatedTreatmentMunitions > 0 && ` · 군수 ${hr.estimatedTreatmentMunitions}`}
                          {hr.freeHealCoveredTroops > 0 && (
                            <span className="text-[#7AE0AC]"> · 무료 {hr.freeHealCoveredTroops}명</span>
                          )}
                        </div>
                      )}
                      {hr.treatmentDiscountReasons.length > 0 && (
                        <div className="text-[9.5px] text-[#9CF2C1] truncate">
                          할인/면제: {hr.treatmentDiscountReasons.join(' · ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {summary.recoveryReport.deathCosts.length > 0 && (
                  <div className="rounded-lg border border-[#A84A3A] bg-[#24120F] p-2.5 space-y-1">
                    <div className="font-bold text-[#FCA5A5] text-[11px]">
                      장수 전상·장례 관련 비용 (복귀/부활 비용과 분리 청구)
                    </div>
                    {summary.recoveryReport.deathCosts.map((dc) => (
                      <div key={dc.heroId} className="text-[10px] text-[#F5D6C6] font-mono-num space-y-0.5">
                        <div>
                          <strong>{dc.heroName}</strong> ({dc.baseGrade}등급{dc.officeTitle ? ` · ${dc.officeTitle}` : ''}):
                          은전 -{dc.totalGoldCost} · 군량 -{dc.totalFoodCost}
                          {dc.totalMunitionsCost > 0 ? ` · 군수품 -${dc.totalMunitionsCost}` : ''}
                          {' '}/ 복귀(부활) 별도: 은 {dc.revivalFeeGold} · 식 {dc.revivalFeeFood}
                        </div>
                        <div className="text-[9.5px] text-[#DFB8A6]">{dc.basisSummary}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Bond Gains, Book Drops & Loot */}
            {(summary.bondGains.length > 0 ||
              summary.droppedItems.length > 0 ||
              (summary.battleLootRewards && summary.battleLootRewards.length > 0) ||
              summary.droppedBookGrade ||
              (summary.masterTreasureMaterials &&
                Object.values(summary.masterTreasureMaterials).some((v) => (v ?? 0) > 0))) && (
              <div className="border-t border-[#3E2F20] pt-3 space-y-2 text-xs">
                {summary.bondGains.slice(0, 6).map((bg) => (
                  <div key={bg.pairKey} className="text-[#5ED098]">
                    인연 상승: {HERO_TEMPLATES[bg.heroes[0]].name} · {HERO_TEMPLATES[bg.heroes[1]].name} (+{bg.delta})
                    {bg.leveledUp && <strong className="text-[#D4A853] ml-1.5">인연 등급 상승!</strong>}
                  </div>
                ))}
                {summary.masterTreasureMaterials &&
                  Object.values(summary.masterTreasureMaterials).some((v) => (v ?? 0) > 0) && (
                    <div
                      data-testid="battle-victory-master-materials"
                      className="p-2.5 rounded-lg bg-[#1A140C] border border-[#D4A853]/65 space-y-1"
                    >
                      <div className="font-bold text-[#F5D689]">
                        명장 보물 희귀 재료 획득 (치소 군기공방 전용)
                      </div>
                      <div className="flex flex-wrap gap-2 text-[11px] font-mono-num">
                        {(Object.entries(summary.masterTreasureMaterials) as [MasterTreasureMaterialId, number][])
                          .filter(([, qty]) => qty > 0)
                          .map(([mid, qty]) => {
                            const mat = MASTER_TREASURE_MATERIALS[mid];
                            const matColor =
                              mat?.rarity === 'MYTHIC'
                                ? '#F472B6'
                                : mat?.rarity === 'LEGENDARY'
                                ? '#F5B041'
                                : mat?.rarity === 'EPIC'
                                ? '#BA85E8'
                                : '#F5D689';
                            return (
                              <button
                                key={mid}
                                type="button"
                                onClick={() =>
                                  inspectGeneric({
                                    title: mat?.name ?? mid,
                                    subtitle: `명장 보물 희귀 재료 · 획득 ${qty}개`,
                                    badge: mat?.rarity ?? 'RARE',
                                    accentColor: matColor,
                                    summary: mat?.description ?? '치소 군기공방에서 명장 보물 제작에 사용되는 재료입니다.',
                                    sourceText: '고난이도 전장 승전 전리품',
                                  })
                                }
                                className="px-2 py-0.5 rounded bg-[#140F0A] hover:bg-[#231B12] border border-[#5D482A] hover:border-[#D4A853] cursor-pointer transition-colors"
                                style={{ color: matColor }}
                              >
                                {mat?.name ?? mid} ×{qty}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  )}
                {summary.droppedBookGrade && (summary.droppedBookCount ?? 0) > 0 && (() => {
                  const bkDrop = MILITARY_BOOK_DROPS[summary.droppedBookGrade];
                  return (
                    <button
                      type="button"
                      onClick={() =>
                        inspectGeneric({
                          title: `${bkDrop.name} ×${summary.droppedBookCount}권`,
                          subtitle: `병서 수련 소모품 · 권당 EXP +${bkDrop.expGain.toLocaleString()}`,
                          badge: '병서 전리품',
                          accentColor: bkDrop.color,
                          summary: '장수 육성 > 병서 수련 또는 창고에서 사용해 병서 경험치를 쌓고 10,000 달성 시 무작위 기본 능력을 +1~2 상승시킵니다.',
                        })
                      }
                      className="w-full text-left flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[#16120E] hover:bg-[#211A13] border transition-colors cursor-pointer"
                      style={{ borderColor: `${bkDrop.color}88` }}
                    >
                      <div className="flex items-center gap-2.5">
                        <BookOpen className="w-5 h-5 shrink-0" style={{ color: bkDrop.color }} />
                        <div>
                          <div className="font-bold" style={{ color: bkDrop.color }}>
                            병서 획득: {bkDrop.name} ×{summary.droppedBookCount}권
                          </div>
                          <div className="text-[11px] text-[#B7A68E]">
                            창고 또는 장수 육성 &gt; 병서에서 수련 시 1권당 EXP +{bkDrop.expGain.toLocaleString()} (10,000 달성 시 랜덤 속성 +1~2)
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })()}
                {summary.droppedItems.map((it) => {
                  const itTpl = ITEM_TEMPLATES[it.templateId];
                  return (
                    <div
                      key={it.instanceId}
                      onClick={() => inspectItem(it.templateId, it)}
                      className="flex items-center gap-3 p-2.5 rounded-lg bg-[#17120D] hover:bg-[#221A12] border border-[#D4A853]/45 hover:border-[#F2C15A] cursor-pointer transition-colors"
                    >
                      <ItemArt src={itTpl.imageUrl} slot={itTpl.slot} name={itTpl.name} rarity={itTpl.rarity} size="xs" />
                      <div>
                        <div className="text-[#D4A853] font-semibold">
                          전리품 획득: {itTpl.name}
                        </div>
                        <div className="text-[11px] text-[#B7A68E]">{itTpl.description}</div>
                      </div>
                    </div>
                  );
                })}
                {summary.battleLootRewards && summary.battleLootRewards.length > 0 && (
                  <div className="p-2.5 rounded-lg bg-[#16110B] border border-[#D4A853]/55 space-y-1.5">
                    <div className="font-bold text-[#F5D689] text-[11px]">
                      전투 전리품 · 지역/시나리오 노획물
                    </div>
                    <div className="grid grid-cols-1 @lg:grid-cols-2 gap-1.5">
                      {summary.battleLootRewards.map((drop) => {
                        const def = getCatalogItem(drop.itemId);
                        if (!def) return null;
                        const gradeMeta = LOOT_GRADE_LABELS[drop.lootGrade];
                        const pathMeta = ACQUISITION_PATH_LABELS[drop.origin.acquisitionPath];
                        return (
                          <button
                            key={drop.itemId}
                            type="button"
                            onClick={() =>
                              inspectGeneric({
                                title: `${def.name} ×${drop.quantity}`,
                                subtitle: `${gradeMeta.label} 등급 · ${pathMeta.label}`,
                                badge: gradeMeta.label,
                                accentColor: gradeMeta.color,
                                summary: def.description,
                                sourceText: drop.origin.sourceLabel,
                              })
                            }
                            className="text-left flex items-center gap-2.5 p-2 rounded bg-[#1D160F] hover:bg-[#281E14] border border-[#4E3B25] hover:border-[#D4A853] cursor-pointer transition-colors"
                          >
                            <SmartImg
                              src={def.imageUrl}
                              alt={def.name}
                              className="w-8 h-8 rounded object-cover border border-[#5D472B] shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold truncate">
                                <span style={{ color: gradeMeta.color }}>[{gradeMeta.label}]</span>
                                <span className="text-[#F5EFE6] truncate">{def.name}</span>
                                <span className="text-[#D4A853] font-mono-num">×{drop.quantity}</span>
                              </div>
                              <div className="text-[10px] text-[#9E8B74] truncate">
                                {drop.origin.sourceLabel}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 @xl:grid-cols-2 gap-2.5 pt-1">
              <button
                onMouseEnter={(e) => {
                  if (!summary.victory) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  triggerVictoryBurst(
                    (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
                    (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
                    0.95
                  );
                }}
                onClick={() => onFinishBattle(summary, true)}
                className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#2E8B6E] hover:bg-[#38A381] text-white text-xs @xl:text-sm font-bold transition-all cursor-pointer ${
                  summary.victory ? 'victory-reward-sheen shadow-[0_0_16px_rgba(94,208,152,0.35)]' : ''
                }`}
              >
                <SunMedium className="w-4 h-4" />
                전투 종료 & 하루 보내기 (+1일·보급)
              </button>
              <button
                onMouseEnter={(e) => {
                  if (!summary.victory) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  triggerVictoryBurst(
                    (rect.left + rect.width / 2) / Math.max(1, window.innerWidth),
                    (rect.top + rect.height / 2) / Math.max(1, window.innerHeight),
                    1.05
                  );
                }}
                onClick={() => onFinishBattle(summary, false)}
                className={`py-2.5 px-3 rounded-lg bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] hover:brightness-110 text-[#17110A] text-xs @xl:text-sm font-bold cursor-pointer ${
                  summary.victory ? 'victory-reward-sheen shadow-[0_0_18px_rgba(245,197,94,0.45)]' : ''
                }`}
              >
                보상 수령 후 본영 복귀 (상단에서 하루 가능)
              </button>
            </div>
          </div>
        </div>
        );
      })()}
      {/* Hero Duel Modal (3합 장수 일기토 결전) */}
      {duelModalState && (() => {
        const dAlly = units.find((u) => u.uid === duelModalState.allyUid);
        const dEnemy = units.find((u) => u.uid === duelModalState.enemyUid);
        if (!dAlly || !dEnemy) return null;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3">
            <div className="w-full max-w-lg rounded-xl bg-[#19130D] border-2 border-[#D4A853] p-4 shadow-2xl space-y-3 text-xs text-[#F2E7CF]">
              <div className="flex items-center justify-between border-b border-[#493725] pb-2">
                <div className="flex items-center gap-2 font-black text-sm text-[#F5D689]">
                  <Swords className="w-4 h-4 text-[#F5B041]" />
                  장수 일기토 결전 · {duelModalState.finished ? '결산 완료' : `제 ${duelModalState.round} / 3 합`}
                </div>
                <span className="font-mono-num text-[11px] text-[#CBB897]">
                  승패 {duelModalState.allyWins} : {duelModalState.enemyWins}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-[#142219] border border-[#4CA97E]/70 p-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <HeroPortrait
                      src={dAlly.portraitUrl}
                      name={dAlly.name}
                      element={dAlly.element}
                      promotionTier={dAlly.promotionTier}
                      gongsunMasterRank={dAlly.gongsunMasterRank}
                      size="xs"
                      onClick={() => {
                        if (dAlly.heroId) inspectHero(dAlly.heroId);
                        else openUnitInfoModal(dAlly.uid);
                      }}
                      title={`${dAlly.name} 상세정보`}
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-[#EEFFF6] truncate">{dAlly.name}</div>
                      <div className="font-mono-num text-[10px] text-[#9CF0C4]">공 {dAlly.stats.atk} · 방 {dAlly.stats.def}</div>
                    </div>
                  </div>
                  <div className="h-2 rounded bg-[#0E1611] overflow-hidden border border-[#2C4B38]">
                    <div
                      className="h-full bg-[#4CA97E]"
                      style={{ width: `${Math.max(0, Math.round((duelModalState.allyHp / duelModalState.allyMaxHp) * 100))}%` }}
                    />
                  </div>
                  <div className="font-mono-num text-[10px] text-right text-[#D7F5E5]">
                    {duelModalState.allyHp} / {duelModalState.allyMaxHp}
                  </div>
                </div>

                <div className="rounded-lg bg-[#2A1514] border border-[#E05A47]/70 p-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <HeroPortrait
                      src={dEnemy.portraitUrl}
                      name={dEnemy.name}
                      element={dEnemy.element}
                      size="xs"
                      isEnemy
                      onClick={() => {
                        if (dEnemy.heroId && ENEMY_TEMPLATES[dEnemy.heroId]) {
                          inspectEnemy({
                            enemyId: dEnemy.heroId,
                            customName: dEnemy.name,
                            overridePortraitUrl: dEnemy.portraitUrl,
                            level: dEnemy.level,
                            isBoss: dEnemy.isBoss,
                          });
                        } else {
                          openUnitInfoModal(dEnemy.uid);
                        }
                      }}
                      title={`${dEnemy.name} 상세정보`}
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-[#FFF0ED] truncate">{dEnemy.isBoss ? '★ ' : ''}{dEnemy.name}</div>
                      <div className="font-mono-num text-[10px] text-[#FFB8AE]">공 {dEnemy.stats.atk} · 방 {dEnemy.stats.def}</div>
                    </div>
                  </div>
                  <div className="h-2 rounded bg-[#180C0B] overflow-hidden border border-[#5C2922]">
                    <div
                      className="h-full bg-[#E05A47]"
                      style={{ width: `${Math.max(0, Math.round((duelModalState.enemyHp / duelModalState.enemyMaxHp) * 100))}%` }}
                    />
                  </div>
                  <div className="font-mono-num text-[10px] text-right text-[#FFD8D2]">
                    {duelModalState.enemyHp} / {duelModalState.enemyMaxHp}
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-[#110D09] border border-[#3B2D1F] p-2 max-h-28 overflow-y-auto space-y-1 text-[11px] text-[#E6D7BA]">
                {duelModalState.logs.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>

              {!duelModalState.finished ? (
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    data-testid="duel-stance-power"
                    onClick={() => handleDuelStance('POWER')}
                    className="py-2 px-2 rounded-lg bg-[#6B2318] hover:bg-[#842C1F] border border-[#E05A47] font-bold text-[#FFF3D1] cursor-pointer"
                  >
                    <div>맹공 강타</div>
                    <div className="text-[11px] font-normal text-[#FFCAC0]">견수 제압</div>
                  </button>
                  <button
                    type="button"
                    data-testid="duel-stance-guard"
                    onClick={() => handleDuelStance('GUARD')}
                    className="py-2 px-2 rounded-lg bg-[#1C3854] hover:bg-[#25496E] border border-[#6BB5F5] font-bold text-[#E6F4FF] cursor-pointer"
                  >
                    <div>견수 반격</div>
                    <div className="text-[11px] font-normal text-[#B4DAFF]">허실 제압</div>
                  </button>
                  <button
                    type="button"
                    data-testid="duel-stance-feint"
                    onClick={() => handleDuelStance('FEINT')}
                    className="py-2 px-2 rounded-lg bg-[#38274F] hover:bg-[#493469] border border-[#B277E0] font-bold text-[#F5EAFF] cursor-pointer"
                  >
                    <div>허실 간파</div>
                    <div className="text-[11px] font-normal text-[#DEC2FF]">맹공 제압</div>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  data-testid="duel-close-btn"
                  onClick={() => setDuelModalState(null)}
                  className="w-full py-2 rounded-lg bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] font-black cursor-pointer"
                >
                  전장으로 복귀 ({duelModalState.outcomeLabel})
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* Tactical Field Guide Modal (전장 도감) */}
      {showFieldGuideModal && (
        <div
          onClick={() => setShowFieldGuideModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 @xl:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[88%] flex flex-col rounded-xl bg-[#19140F] border-2 border-[#7A5E39] shadow-2xl overflow-hidden text-xs text-[#EFE3CC]"
          >
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#493725] bg-gradient-to-r from-[#241A12] via-[#312418] to-[#241A12]">
              <h3 className="text-sm @xl:text-base font-bold text-[#F5E6C8] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#D4A853]" />
                전장 전술 도감 · 지형 · 기상 · 상성표
              </h3>
              <button
                type="button"
                onClick={() => setShowFieldGuideModal(false)}
                className="p-1 rounded text-[#D4A853] hover:text-white cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 @xl:p-4 overflow-y-auto space-y-4">
              {/* Terrain Table */}
              <div className="space-y-1.5">
                <div className="font-bold text-[#F5D689]">지형 전술 효과</div>
                <div className="grid grid-cols-1 @xl:grid-cols-2 gap-2">
                  {(Object.keys(TERRAIN_INFO) as TerrainType[]).map((tKey) => {
                    const info = TERRAIN_INFO[tKey];
                    return (
                      <div key={tKey} className="rounded-lg bg-[#130F0B] border border-[#3B2D1F] p-2.5 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#FAF0DC] flex items-center gap-1.5">
                            {TERRAIN_ICONS[tKey]}
                            {info.name}
                          </span>
                          <span className="font-mono-num text-[10.5px] text-[#D4A853]">
                            방 +{info.defBonus}% · 회 +{info.evadeBonus}% · 이동 {info.moveCost}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#CBB897]">{info.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Weather Effects */}
              <div className="space-y-1.5">
                <div className="font-bold text-[#F5D689]">기상 효과 (현재: {WEATHER_INFO[currentWeather].name} · 매 턴 변동 가능)</div>
                <div className="grid grid-cols-1 @xl:grid-cols-2 gap-2">
                  {(Object.keys(WEATHER_INFO) as (keyof typeof WEATHER_INFO)[]).map((wKey) => {
                    const w = WEATHER_INFO[wKey];
                    const isNow = currentWeather === wKey;
                    return (
                      <div
                        key={wKey}
                        className={`rounded-lg p-2 border ${
                          isNow ? 'bg-[#261D12] border-[#D4A853]' : 'bg-[#130F0B] border-[#322619]'
                        }`}
                      >
                        <div className="font-bold text-[#FAF0DC]">
                          {w.name} {isNow && <span className="text-[#5ED098] text-[10px]">(현재 전장)</span>}
                        </div>
                        <div className="text-[11px] text-[#CBB897]">{w.effectDesc}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Element Cycle & Troop Matchups */}
              <div className="grid grid-cols-1 @xl:grid-cols-2 gap-3">
                <div className="rounded-lg bg-[#130F0B] border border-[#3B2D1F] p-2.5 space-y-1.5">
                  <div className="font-bold text-[#F5D689]">오행 상극 순환</div>
                  <p className="text-[11px] text-[#E3D7C3]">
                    화(火) → 금(金) → 목(木) → 토(土) → 수(水) → 화(火)
                  </p>
                  <p className="text-[10.5px] text-[#B59D79]">
                    상극 우위 시 피해 증가, 열세 시 피해 감소. 숲은 화공 피해 증가/목계 강화, 수계는 하천에서 위력 상승.
                  </p>
                </div>
                <div className="rounded-lg bg-[#130F0B] border border-[#3B2D1F] p-2.5 space-y-1.5">
                  <div className="font-bold text-[#F5D689]">병종 상성</div>
                  <p className="text-[11px] text-[#E3D7C3]">
                    도보병·방패병 ↔ 궁병·노병·책사 · 기병 → 보병·궁병 · 창병·극병 → 기병 · 공성병 후방 지원
                  </p>
                  <p className="text-[10.5px] text-[#B59D79]">
                    적 클릭 또는 상단 적 정찰 토글로 모든 적의 이동·공격·스킬 범위를 확인하고 요격하세요.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAuraLegendModal && (
        <BattleAuraLegendModal
          auraEnabled={auraEnabled}
          onToggleAura={toggleAuraSystem}
          auraCounts={auraCounts}
          onClose={() => setShowAuraLegendModal(false)}
        />
      )}
    </div>
  );
};
