import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Coins,
  Flag,
  HelpCircle,
  Layers,
  Scroll,
  Shield,
  Sparkles,
  Star,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  BACKDROP_HERO_HALL,
  ELEMENT_INFO,
  FORMATIONS,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  SKILLS,
  TROOP_CLASSES,
  TROOP_FAMILY_NAMES,
  getMasterBiography,
  getMasterRanksForHero,
  getMasterSkillLevelDef,
  getMasterSkillMeta,
} from '../data/gameData';
import { getHeroMasterCategory } from '../data/heroGrowthData';
import { SPECIAL_REGIMENTS } from '../data/specialRegiments';
import { STRATEGIC_FLAGS } from '../data/strategicFlags';
import { WAR_ARTS } from '../data/warArts';
import { COMMAND_SEALS } from '../data/commandSeals';
import { getHeroTacticalEpithet } from '../utils/rpgBalanceAndPolish2027';
import {
  BondState,
  BuildingId,
  CommandSealState,
  CoreStats,
  FamilyUnionBonuses,
  FormationDoctrineProgress,
  FormationGradeTier,
  FormationId,
  FormationPreset,
  FormationSlot,
  HeroConstellationPath,
  HeroInstance,
  HeroPromotionTier,
  HeroStatShopKey,
  HorseInstance,
  InventoryItem,
  ItemSlot,
  ItemTemplate,
  MasterEmblemState,
  MasterTreasureInstance,
  MasterTreasureMaterialId,
  MasterTreasureSlotId,
  MilitaryBookGrade,
  RpgTraitId,
  SkillBookGrade,
  SkillDef,
  SkillGradeTier,
  SpecialRegimentState,
  SpecialTalismanState,
  SacredRelicId,
  SacredRelicState,
  StrategicFlagState,
  ThreeExcellenciesState,
  TrainingGlobalUnlocks,
  TroopClassId,
  WarArtState,
  PaladinSanctuaryState,
  PetSystemState,
  UnifiedBonusSummary,
} from '../types/game';
import { computeActivePetBonuses } from '../data/petData';
import {
  CitadelGovernanceOptions,
  GONGSUNZAN_MAX_SKILL_LEVEL,
  MAX_ITEM_UPGRADE_LEVEL,
  calculateHeroCoreAndDerived,
  canHeroUseExclusiveItem,
  canHeroUseExclusiveTroopClass,
  computeHeroRadarAndPartyAverage,
  evaluateCollections,
  evaluateGuojiaRegimentRejuvenation,
  getCommandSealState,
  getFormationGradeDef,
  getGongsunMasterRank,
  getGongsunMasterSkillLevel,
  getHeroActiveTroopClass,
  getHeroAssignedCommandSeal,
  getHeroAssignedSpecialRegiment,
  getHeroAssignedStrategicFlag,
  getHeroAssignedWarArt,
  getHeroBaseTrainedStats,
  getHeroEquippedTreasure,
  getHeroOrbBonusStats,
  getHeroSpecialRegimentSkillIds,
  getItemStatsWithUpgrade,
  getItemUpgradeCost,
  getSkillDisplayName,
  getSkillEffectDetails,
  getSkillEffectiveSpCost,
  getSkillGrade,
  getSkillGradeBadgeLabel,
  getSkillGradeColor,
  getSkillLevelBadgeText,
  getSkillLevelSystem,
  getSkillPowerMultiplier,
  getSkillPromoteCost,
  getSkillScalingTable,
  getSpecialRegimentState,
  getSquadSynergySummary,
  getStrategicFlagState,
  getWarArtState,
  hasSkillLevelSystem,
  getHeroActiveBaseSkills,
  normalizeHeroBaseSkills,
  resolveHeroEffectiveFormation,
  resolveHeroPortraitUrl,
} from '../utils/combatMath';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { PromotionTierBadge } from './PromotionTierBadge';
import { SmartImg } from './SmartImg';
import { TreasureDetailModal, TreasureSkillModal } from './TreasureModals';
import { HeroCompareModal } from './HeroCompareModal';
import { useDetailInspect } from '../context/DetailInspectContext';
import { getCharacterChronicle } from '../data/heroBiographies';
import { resolveHeroArchetype } from '../utils/rpgPolish2026';
import {
  computeHeroMoraleStatus,
  computeHeroNextMilestone,
  evaluateEquipmentReadiness,
} from '../utils/rpgMajorWave2';
import { HeroShowcasePane } from './hero-growth/HeroShowcasePane';
const LazyHeroRadarModal = React.lazy(() =>
  import('./hero-growth/HeroRadarModal').then((m) => ({ default: m.HeroRadarModal }))
);
import { OverviewTabPanel } from './hero-growth/OverviewTabPanel';
import { MasterSubView, MasterTabPanel } from './hero-growth/MasterTabPanel';
import { AttrSubTab, AttributesTabPanel } from './hero-growth/AttributesTabPanel';
import { SkillsTabPanel } from './hero-growth/SkillsTabPanel';
import { FormationSubTab, FormationTabPanel } from './hero-growth/FormationTabPanel';

export interface HeroRosterViewProps {
  roster: Record<string, HeroInstance>;
  inventory: InventoryItem[];
  buildings: Record<BuildingId, number>;
  bonds: Record<string, BondState>;
  formationId: FormationId;
  formationSlots: FormationSlot[];
  formationLevels: Record<FormationId, number>;
  gold: number;
  wood: number;
  iron?: number;
  stone: number;
  stones: number;
  classManuals?: number;
  promotionSeals: number;
  heroMaterials: Record<string, number>;
  masterBooks?: number;
  warlordFactionTokens?: number;
  droppedMilitaryBooks?: Record<MilitaryBookGrade, number>;
  specialRegiments?: Record<string, SpecialRegimentState>;
  strategicFlags?: Record<string, StrategicFlagState>;
  warArts?: Record<string, WarArtState>;
  commandSeals?: Record<string, CommandSealState>;
  masterEmblems?: Record<string, MasterEmblemState>;
  specialTalismans?: Record<string, SpecialTalismanState>;
  sacredRelics?: Partial<Record<SacredRelicId, SacredRelicState>>;
  horses?: HorseInstance[];
  citadelGovernance?: CitadelGovernanceOptions;
  threeExcellencies?: ThreeExcellenciesState;
  formationPresets?: Record<number, FormationPreset>;
  compact?: boolean;
  compactLandscape?: boolean;
  day?: number;
  onChangeOrPromoteClass: (heroId: string, classId: TroopClassId) => void;
  onPromoteHero: (heroId: string, useSeals?: boolean) => void;
  onEquipItem: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onUpgradeItem?: (instanceId: string) => { ok: boolean; message: string };
  onSaveFormationPreset?: (slotIdx: 0 | 1 | 2) => string;
  onLoadFormationPreset?: (slotIdx: 0 | 1 | 2) => string;
  onTrainElement: (heroId: string) => void;
  onToggleSkill: (heroId: string, skillId: string) => void;
  storedSkillBooks?: Record<string, number>;
  gradeSlotItems?: Partial<Record<SkillGradeTier, number>>;
  onUseStoredSkillBook?: (skillId: string, grade: SkillBookGrade, targetHeroId: string) => string;
  onExpandGradeSlot?: (heroId: string, tier: SkillGradeTier) => string;
  onResetHeroGradeSkills?: (heroId: string) => string;
  onToggleTrainingSkill?: (heroId: string, skillId: string) => void;
  onUpgradeSkill: (heroId: string, skillId: string) => void;
  onAwakenTrait: (heroId: string, traitId: string) => void;
  onChangeFormation: (id: FormationId) => void;
  onChangeHeroFormation: (heroId: string, id: FormationId) => void;
  onAssignHeroExtraFormation?: (heroId: string, id: FormationId) => { ok: boolean; message: string };
  onAssignSlot: (heroId: string, row: 'FRONT' | 'BACK', lane: number) => void;
  onRemoveFromFormation: (heroId: string) => void;
  onAutoFillFormation: () => void;
  unlockedFormations?: FormationId[];
  formationGrades?: Partial<Record<FormationId, FormationGradeTier>>;
  rpgTraitLevels?: Partial<Record<RpgTraitId, number>>;
  heroStatShopLevels?: Partial<Record<HeroStatShopKey, number>>;
  trainingGlobalUnlocks?: TrainingGlobalUnlocks;
  familyUnionBonuses?: FamilyUnionBonuses;
  unifiedCollectionBonuses?: UnifiedBonusSummary;
  onAutoEquipHeroGear?: (heroId: string) => string;
  onUnequipAllHeroGear?: (heroId: string) => void;
  onUpgradeGongsunSkill?: (mode: 'ONE' | 'FAST', heroId?: string) => string;
  onPromoteGongsunRank?: (heroId?: string) => string;
  onResetGongsunMaster?: (heroId?: string) => string;
  onConsumeMilitaryBook?: (heroId: string, grade: MilitaryBookGrade) => string;
  onAssignRegiment?: (regimentId: string, heroId: string | undefined) => { ok: boolean; reason?: string };
  onAssignFlag?: (flagId: string, heroId: string | undefined) => { ok: boolean; reason?: string };
  onAssignWarArt?: (artId: string, heroId: string | undefined) => { ok: boolean; reason?: string };
  onAssignCommandSeal?: (sealId: string, heroId: string | undefined) => { ok: boolean; reason?: string };
  onOpenTroopHall?: () => void;
  onOpenSpecialTroopHall?: () => void;
  onOpenFlagHall?: () => void;
  onOpenWarArtHall?: () => void;
  onOpenCommandSealHall?: () => void;
  citadelMasterForgeInvestment?: number;
  masterTreasureMaterials?: Partial<Record<MasterTreasureMaterialId, number>>;
  masterTreasures?: MasterTreasureInstance[];
  equippedMasterTreasures?: Partial<Record<MasterTreasureSlotId, string>>;
  onEquipMasterTreasure?: (slotId: MasterTreasureSlotId, treasureId: string | undefined) => string;
  onAutoEquipMasterTreasures?: () => string;
  onOpenCitadelCraft?: () => void;
  onChangeConstellationPath?: (
    heroId: string,
    path: HeroConstellationPath
  ) => { ok: boolean; message: string };
  onUpgradeConstellation?: (heroId: string) => { ok: boolean; message: string };
  onOpenSkillCodex?: () => void;
  onOpenSkillGacha?: () => void;
  onOpenTreasureShop?: () => void;
  onOpenTrainingGround?: () => void;
  // New Hero Growth Overhaul Props
  formationDoctrineBooks?: number;
  formationDoctrineStates?: Partial<Record<FormationId, FormationDoctrineProgress>>;
  onAcquireAttrKeywords?: (heroId: string, count: 1 | 10) => string;
  onResetAttrKeywords?: (heroId: string) => string;
  onAcquireCritTraits?: (heroId: string, count: 1 | 10) => string;
  onResetCritTraits?: (heroId: string) => string;
  onTrainFormationDoctrine?: (formationId: FormationId, booksCount: 1 | 5) => string;
  onCycleFormationDoctrineVariant?: (formationId: FormationId) => string;
  onSetFormationAcquisitionSlot?: (
    heroId: string,
    slotIdx: 0 | 1 | 2,
    fId: FormationId
  ) => { ok: boolean; message: string };
  onUnlockFormationSlot?: (
    heroId: string,
    slotIdx: 0 | 1 | 2
  ) => { ok: boolean; message: string };
  highestDifficultyCleared?: number;
  clearedDifficulties?: number[];
  highestTowerFloor?: number;
  strategyTechLevels?: Record<string, number>;
  trainingTokens?: number;
  formationFragments?: number;
  geukUnlockedFormations?: FormationId[];
  onUnlockFormation?: (fid: FormationId) => { ok: boolean; message: string };
  onCraftFormationWithFragments?: (fid: FormationId) => { ok: boolean; message: string };
  onUpgradeFormationDoctrine?: (fid: FormationId) => void;
  onSetFormationGradeTier?: (fid: FormationId, grade: FormationGradeTier) => { ok: boolean; message: string };
  onTranscendAwakenHero?: (heroId: string) => { ok: boolean; message: string };
  paladinSanctuary?: PaladinSanctuaryState;
  pets?: PetSystemState;
  jinhaeChangryongUpgraded?: boolean;
}

type RailTab = 'OVERVIEW' | 'MASTER' | 'ATTR' | 'SKILL' | 'FORMATION' | 'TREASURE';

const RARITY_COLORS: Record<string, string> = {
  COMMON: '#B8B0A2',
  RARE: '#66A6E3',
  EPIC: '#BA85E8',
  LEGENDARY: '#E5BC66',
  MYTHIC: '#FF6B4A',
};

const TREASURE_STAT_LABEL_KO: Record<string, string> = {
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

const SLOT_LABELS: Record<ItemSlot, { label: string; subtitle: string; emptyHint: string }> = {
  HELMET: { label: '투구', subtitle: '두부 보호', emptyHint: '피격·치명타 피해를 경감하고 상태이상 저항을 높입니다.' },
  GAUNTLET: { label: '장갑', subtitle: '완갑 · 악력', emptyHint: '방어 관통·치명타·반격 등 공격 특화 효과를 부여합니다.' },
  RING: { label: '반지', subtitle: '옥지환 · 인장', emptyHint: '회피·명중·책략 저항과 부대 능력치를 두루 강화합니다.' },
  WEAPON: { label: '무기', subtitle: '근접 · 원거리 · 지력', emptyHint: '명품 병기를 장착해 주력 화력과 보물 스킬을 개방합니다.' },
  ARMOR: { label: '방어구', subtitle: '중갑 · 경갑 · 도포', emptyHint: '방어구를 착용해 피격 경감과 호신술을 얻습니다.' },
  BOOK: { label: '서적', subtitle: '병서 · 의서', emptyHint: '책략·치유 위력과 턴당 기력(SP) 회복을 강화합니다.' },
  SHIP: { label: '전선', subtitle: '전선 · 수군', emptyHint: '여울 이동 비용을 줄이고 수전 공방을 강화합니다.' },
  HORSE: { label: '전마', subtitle: '탈것 · 명마', emptyHint: '이동력을 높이고 험지 돌파와 돌격 위력을 강화합니다.' },
  TROOP: { label: '병종', subtitle: '특수 병종', emptyHint: '특수 병종을 장착하세요.' },
  FLAG: { label: '깃발', subtitle: '전장 군기', emptyHint: '전장 군기를 장착하세요.' },
};

const HeroRosterViewInner: React.FC<HeroRosterViewProps> = ({
  roster,
  inventory,
  buildings,
  bonds,
  formationId,
  day = 1,
  formationSlots,
  formationLevels,
  gold,
  wood,
  iron = 0,
  stone,
  stones,
  classManuals = 0,
  promotionSeals,
  heroMaterials,
  masterBooks = 0,
  warlordFactionTokens = 0,
  droppedMilitaryBooks = { LOW: 0, MID: 0, HIGH: 0, LEGEND: 0 },
  specialRegiments,
  strategicFlags,
  warArts,
  commandSeals,
  horses = [],
  citadelGovernance,
  threeExcellencies,
  formationPresets,
  compact = false,
  compactLandscape = false,
  onChangeOrPromoteClass,
  onPromoteHero,
  onEquipItem,
  onUpgradeItem,
  onSaveFormationPreset,
  onLoadFormationPreset,
  onTrainElement,
  onToggleSkill,
  storedSkillBooks = {},
  gradeSlotItems = {},
  onUseStoredSkillBook,
  onExpandGradeSlot,
  onResetHeroGradeSkills,
  onToggleTrainingSkill,
  onUpgradeSkill,
  onAwakenTrait,
  onChangeHeroFormation,
  onAssignSlot,
  onRemoveFromFormation,
  onAutoFillFormation,
  unlockedFormations = [],
  formationGrades = {},
  rpgTraitLevels,
  heroStatShopLevels,
  trainingGlobalUnlocks,
  familyUnionBonuses,
  unifiedCollectionBonuses,
  onAutoEquipHeroGear,
  onUnequipAllHeroGear,
  onUpgradeGongsunSkill,
  onPromoteGongsunRank,
  onResetGongsunMaster,
  onConsumeMilitaryBook,
  onAssignRegiment,
  onAssignFlag,
  onAssignWarArt,
  onAssignCommandSeal,
  onOpenTroopHall,
  onOpenSpecialTroopHall,
  onOpenFlagHall,
  onOpenWarArtHall,
  onOpenCommandSealHall,
  masterEmblems,
  specialTalismans,
  sacredRelics,
  citadelMasterForgeInvestment = 0,
  masterTreasureMaterials = {},
  masterTreasures = [],
  equippedMasterTreasures = {},
  onEquipMasterTreasure,
  onAutoEquipMasterTreasures,
  onOpenCitadelCraft,
  onChangeConstellationPath,
  onUpgradeConstellation,
  onOpenSkillCodex,
  onOpenSkillGacha,
  onOpenTreasureShop,
  onOpenTrainingGround,
  formationDoctrineBooks = 0,
  formationDoctrineStates = {},
  onAcquireAttrKeywords,
  onResetAttrKeywords,
  onAcquireCritTraits,
  onResetCritTraits,
  onTrainFormationDoctrine,
  onCycleFormationDoctrineVariant,
  onSetFormationAcquisitionSlot,
  onUnlockFormationSlot,
  highestDifficultyCleared = 1,
  clearedDifficulties = [],
  highestTowerFloor = 0,
  strategyTechLevels = {},
  trainingTokens = 0,
  formationFragments = 0,
  geukUnlockedFormations = [],
  onUnlockFormation,
  onCraftFormationWithFragments,
  onUpgradeFormationDoctrine,
  onSetFormationGradeTier,
  onTranscendAwakenHero,
  paladinSanctuary,
  pets,
  jinhaeChangryongUpgraded = false,
}) => {
  const {
    inspectHero,
    inspectTroopClass,
    inspectRegiment,
    inspectFlag,
    inspectWarArt,
    inspectCommandSeal,
    inspectHorse,
  } = useDetailInspect();

  const heroes = useMemo(() => Object.values(roster), [roster]);
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroes[0]?.id ?? '');
  const [railTab, setRailTab] = useState<RailTab>('OVERVIEW');
  const [overviewSubTab, setOverviewSubTab] = useState<'BASIC' | 'DETAIL' | 'TRAIT'>('BASIC');
  const [masterSubView, setMasterSubView] = useState<MasterSubView>('SKILL');
  const [attrSubTab, setAttrSubTab] = useState<AttrSubTab>('ATTR');
  const [formationSubTab, setFormationSubTab] = useState<FormationSubTab>('FORMATION');

  const [showRosterDrawer, setShowRosterDrawer] = useState(false);
  const [showHelpPopover, setShowHelpPopover] = useState(false);
  const [showRadarModal, setShowRadarModal] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [showBioModal, setShowBioModal] = useState(false);
  const [showSquadModal, setShowSquadModal] = useState(false);
  const [showSkillPreviewModal, setShowSkillPreviewModal] = useState(false);
  const [skillPreviewPage, setSkillPreviewPage] = useState(1);
  const [showRankPreviewModal, setShowRankPreviewModal] = useState(false);
  const [skillModalId, setSkillModalId] = useState<string | null>(null);
  const [equippingSlot, setEquippingSlot] = useState<ItemSlot | null>(null);
  const [showTroopManageModal, setShowTroopManageModal] = useState(false);
  const [showFlagManageModal, setShowFlagManageModal] = useState(false);
  const [showWarArtManageModal, setShowWarArtManageModal] = useState(false);
  const [showCommandSealManageModal, setShowCommandSealManageModal] = useState(false);

  const [presetFeedback, setPresetFeedback] = useState<string | null>(null);
  const [pickingSlotCoord, setPickingSlotCoord] = useState<{ row: 'FRONT' | 'BACK'; lane: number } | null>(null);
  const [masterFeedback, setMasterFeedback] = useState<string | null>(null);
  const [attrFeedback, setAttrFeedback] = useState<string | null>(null);
  const [formationFeedback, setFormationFeedback] = useState<string | null>(null);
  const [constellationFeedback, setConstellationFeedback] = useState<string | null>(null);
  const [nurtureFeedback, setNurtureFeedback] = useState<string | null>(null);
  const [equipForgeFeedback, setEquipForgeFeedback] = useState<string | null>(null);

  const [failedPortraitSrc, setFailedPortraitSrc] = useState<string | null>(null);
  const [justPromotedHeroId, setJustPromotedHeroId] = useState<string | null>(null);
  const [treasureDetailTpl, setTreasureDetailTpl] = useState<ItemTemplate | null>(null);
  const [treasureSkillState, setTreasureSkillState] = useState<{
    template: ItemTemplate;
    skillId?: string;
  } | null>(null);

  useEffect(() => {
    setConstellationFeedback(null);
    setNurtureFeedback(null);
    setMasterFeedback(null);
    setAttrFeedback(null);
    setFormationFeedback(null);
  }, [selectedHeroId]);

  useEffect(() => {
    if (!justPromotedHeroId) return;
    const timer = window.setTimeout(() => setJustPromotedHeroId(null), 900);
    return () => window.clearTimeout(timer);
  }, [justPromotedHeroId]);

  const hero = roster[selectedHeroId] ?? heroes[0];
  const colEval = useMemo(() => evaluateCollections(roster, inventory), [roster, inventory]);

  const currentIndex = Math.max(0, heroes.findIndex((h) => h.id === hero.id));
  const tpl = HERO_TEMPLATES[hero.id];
  const activeTroopClass = getHeroActiveTroopClass(hero, inventory);
  const cls = TROOP_CLASSES[activeTroopClass];
  const promoTier: HeroPromotionTier = hero.promotionTier ?? 0;
  const mats = heroMaterials[hero.id] ?? 0;

  const masterCategory = getHeroMasterCategory(hero.id);
  const masterEligible = masterCategory === 'SKILL_AND_RANK';
  const showMasterTab = masterCategory !== 'NONE';

  // Clamp invalid tab when switching to a general without Master tab
  const resolvedRailTab: RailTab =
    !showMasterTab && railTab === 'MASTER' ? 'OVERVIEW' : railTab;

  const heroFormId: FormationId = resolveHeroEffectiveFormation(hero);
  const docLv = formationLevels?.[heroFormId] ?? 1;
  const heroSlot = useMemo(
    () => formationSlots.find((s) => s.heroId === hero.id),
    [formationSlots, hero.id]
  );
  const deployedIds = useMemo(() => formationSlots.map((s) => s.heroId), [formationSlots]);

  const petBonuses = useMemo(() => computeActivePetBonuses(pets), [pets]);
  const { core, derived, rivalSynergy } = useMemo(
    () =>
      calculateHeroCoreAndDerived(hero, inventory, buildings, {
        formationId: heroFormId,
        formationLevel: docLv,
        formationGrades,
        formationDoctrineStates,
        row: heroSlot?.row ?? cls.recommendedRow,
        collectionBonuses: colEval.bonuses,
        roster,
        bonds,
        deployedIds,
        specialRegiments,
        strategicFlags,
        warArts,
        commandSeals,
        masterEmblems,
        specialTalismans,
        sacredRelics,
        masterTreasures,
        equippedMasterTreasures,
        horses,
        citadelGovernance,
        threeExcellencies,
        rpgTraitLevels,
        heroStatShopLevels,
        familyUnionBonuses,
        unifiedCollectionBonuses,
        battleScope: 'GLOBAL',
        trainingGlobalUnlocks,
        unlockedFormations,
        formationLevels,
        paladinSanctuary,
        petBonuses,
        jinhaeChangryongUpgraded,
      }),
    [
      hero,
      inventory,
      buildings,
      heroFormId,
      docLv,
      formationGrades,
      formationDoctrineStates,
      heroSlot?.row,
      cls.recommendedRow,
      colEval.bonuses,
      roster,
      bonds,
      deployedIds,
      specialRegiments,
      strategicFlags,
      warArts,
      commandSeals,
      masterEmblems,
      specialTalismans,
      sacredRelics,
      masterTreasures,
      equippedMasterTreasures,
      horses,
      citadelGovernance,
      threeExcellencies,
      rpgTraitLevels,
      heroStatShopLevels,
      trainingGlobalUnlocks,
      unlockedFormations,
      formationLevels,
      familyUnionBonuses,
      paladinSanctuary,
      petBonuses,
      jinhaeChangryongUpgraded,
    ]
  );

  // Lazy radar calculation: only runs when modal is actually opened (saves CPU!)
  const radarInfo = useMemo(() => {
    if (!showRadarModal) return null;
    return computeHeroRadarAndPartyAverage({
      selectedHeroId: hero.id,
      roster,
      deployedIds,
      inventory,
      castleBuildings: buildings,
      calcOptions: {
        formationId: heroFormId,
        formationLevel: docLv,
        formationGrades,
        row: heroSlot?.row ?? cls.recommendedRow,
        collectionBonuses: colEval.bonuses,
        bonds,
        specialRegiments,
        strategicFlags,
        warArts,
        commandSeals,
        masterEmblems,
        specialTalismans,
        sacredRelics,
        masterTreasures,
        equippedMasterTreasures,
        horses,
        citadelGovernance,
        rpgTraitLevels,
        heroStatShopLevels,
        familyUnionBonuses,
        unifiedCollectionBonuses,
        petBonuses,
        jinhaeChangryongUpgraded,
      },
    });
  }, [
    showRadarModal,
    hero.id,
    roster,
    deployedIds,
    inventory,
    buildings,
    heroFormId,
    docLv,
    formationGrades,
    heroSlot?.row,
    cls.recommendedRow,
    colEval.bonuses,
    bonds,
    specialRegiments,
    strategicFlags,
    warArts,
    commandSeals,
    masterEmblems,
    specialTalismans,
    sacredRelics,
    masterTreasures,
    equippedMasterTreasures,
    horses,
    citadelGovernance,
    rpgTraitLevels,
    heroStatShopLevels,
    familyUnionBonuses,
  ]);

  const inventoryById = useMemo(() => {
    const map = new Map<string, InventoryItem>();
    for (const item of inventory) map.set(item.instanceId, item);
    return map;
  }, [inventory]);

  const inventoryBySlot = useMemo(() => {
    const map = new Map<ItemSlot, InventoryItem[]>();
    for (const item of inventory) {
      const itemTpl = ITEM_TEMPLATES[item.templateId];
      if (!itemTpl || itemTpl.masterUiOnly) continue;
      const list = map.get(itemTpl.slot);
      if (list) list.push(item);
      else map.set(itemTpl.slot, [item]);
    }
    return map;
  }, [inventory]);

  const equippedOwnerMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const h of heroes) {
      for (const instId of Object.values(h.equippedItems)) {
        if (instId) map.set(instId, h.id);
      }
    }
    return map;
  }, [heroes]);

  const assignedSpecialReg = useMemo(
    () => getHeroAssignedSpecialRegiment(hero.id, specialRegiments),
    [hero.id, specialRegiments]
  );
  const assignedStrategicFlag = useMemo(
    () => getHeroAssignedStrategicFlag(hero.id, strategicFlags),
    [hero.id, strategicFlags]
  );
  const assignedWarArt = useMemo(
    () => getHeroAssignedWarArt(hero.id, warArts),
    [hero.id, warArts]
  );
  const assignedCommandSeal = useMemo(
    () => getHeroAssignedCommandSeal(hero.id, commandSeals),
    [hero.id, commandSeals]
  );

  const trained = useMemo(
    () => getHeroBaseTrainedStats(hero, activeTroopClass),
    [hero, activeTroopClass]
  );
  const heroOrbBonus = useMemo(() => getHeroOrbBonusStats(hero), [hero]);
  const trainedWithOrbs: CoreStats = useMemo(
    () => ({
      str: trained.capped.str + heroOrbBonus.str,
      int: trained.capped.int + heroOrbBonus.int,
      ldr: trained.capped.ldr + heroOrbBonus.ldr,
      agi: trained.capped.agi + heroOrbBonus.agi,
    }),
    [trained, heroOrbBonus]
  );

  const masterMeta = getMasterSkillMeta(hero.id);
  const masterRanks = getMasterRanksForHero(hero.id);
  const gongsunRank = masterEligible ? getGongsunMasterRank(hero) : 0;
  const gongsunSkillLv = masterEligible ? getGongsunMasterSkillLevel(hero) : 1;
  const gongsunSkillCap = masterEligible ? (gongsunRank >= 8 ? 90 : 10 + gongsunRank * 10) : 10;
  const gongsunSkillDef = getMasterSkillLevelDef(hero.id, gongsunSkillLv);

  const regimentSkillIds = useMemo(
    () => getHeroSpecialRegimentSkillIds(assignedSpecialReg?.def.id, hero.id),
    [assignedSpecialReg?.def.id, hero.id]
  );

  const allItemSkillEntries = useMemo(() => {
    const entries: { skillId: string; itemNames: string[] }[] = [];
    const seen = new Map<string, string[]>();
    for (const eqSlot of ['WEAPON', 'ARMOR', 'HELMET', 'GAUNTLET', 'BOOK', 'SHIP', 'HORSE', 'RING', 'FLAG'] as const) {
      const tTpl = getHeroEquippedTreasure(hero, inventory, eqSlot);
      if (!tTpl) continue;
      for (const sid of tTpl.grantedSkillIds ?? []) {
        if (!SKILLS[sid]) continue;
        const list = seen.get(sid);
        if (list) {
          if (!list.includes(tTpl.name)) list.push(tTpl.name);
        } else {
          const arr = [tTpl.name];
          seen.set(sid, arr);
          entries.push({ skillId: sid, itemNames: arr });
        }
      }
    }
    return entries;
  }, [hero, inventory]);

  const allItemSkillIds = useMemo(() => allItemSkillEntries.map((e) => e.skillId), [allItemSkillEntries]);
  const baseSkillIds = useMemo(() => normalizeHeroBaseSkills(hero), [hero]);
  const learnedTrainingIds = hero.learnedTrainingSkillIds ?? [];
  const equippedTrainingIds = hero.equippedTrainingSkillIds ?? [];

  const tacticalSkillIds = useMemo(
    () =>
      [
        ...baseSkillIds,
        ...(masterEligible ? [masterMeta.id] : []),
        ...regimentSkillIds,
        ...hero.learnedSkillIds,
      ].filter((id, idx, arr) => Boolean(SKILLS[id]) && arr.indexOf(id) === idx),
    [baseSkillIds, masterEligible, masterMeta.id, regimentSkillIds, hero.learnedSkillIds]
  );

  const activeBaseSkillIds = useMemo(() => getHeroActiveBaseSkills(hero), [hero]);
  const heroSkillIds = useMemo(
    () =>
      [
        ...activeBaseSkillIds,
        ...(masterEligible ? [masterMeta.id] : []),
        ...regimentSkillIds,
        ...hero.equippedSkillIds,
        ...equippedTrainingIds,
        ...allItemSkillIds,
      ].filter((id, idx, arr) => Boolean(SKILLS[id]) && arr.indexOf(id) === idx),
    [
      activeBaseSkillIds,
      masterEligible,
      masterMeta.id,
      regimentSkillIds,
      hero.equippedSkillIds,
      equippedTrainingIds,
      allItemSkillIds,
    ]
  );

  const guojiaRejuv = useMemo(
    () => evaluateGuojiaRegimentRejuvenation(hero, inventory, specialRegiments),
    [hero, inventory, specialRegiments]
  );
  const heroPortraitSrc = resolveHeroPortraitUrl(hero, {
    inventory,
    specialRegiments,
    fallbackUrl: tpl.portraitUrl,
  });

  const heroBonds = useMemo(
    () =>
      Object.values(bonds).filter(
        (b) =>
          (b.heroes[0] === hero.id || b.heroes[1] === hero.id) &&
          (b.level >= 1 || b.isHistoricalRival) &&
          roster[b.heroes[0]] &&
          roster[b.heroes[1]]
      ),
    [bonds, hero.id, roster]
  );
  const activeSynergies = useMemo(() => getSquadSynergySummary(deployedIds), [deployedIds]);
  const primaryRivalMeta = HERO_PRIMARY_RIVAL[hero.id];
  const primaryRivalTpl = primaryRivalMeta ? HERO_TEMPLATES[primaryRivalMeta.rivalId] : undefined;
  const inspectedSkill = skillModalId ? SKILLS[skillModalId] : null;

  const handleSelectHero = (hid: string) => {
    setSelectedHeroId(hid);
    const nextCat = getHeroMasterCategory(hid);
    if (nextCat === 'NONE' && railTab === 'MASTER') {
      setRailTab('OVERVIEW');
    }
    setSkillModalId(null);
    setEquippingSlot(null);
    setShowTroopManageModal(false);
    setShowRosterDrawer(false);
  };

  const handleCycleHero = (dir: -1 | 1) => {
    if (heroes.length <= 1) return;
    const nextIdx = (currentIndex + dir + heroes.length) % heroes.length;
    handleSelectHero(heroes[nextIdx].id);
  };

  const handleTriggerPromote = (useSeals: boolean) => {
    onPromoteHero(hero.id, useSeals);
    setJustPromotedHeroId(hero.id);
  };

  const railTabs: { id: RailTab; label: string; short: string }[] = [
    { id: 'OVERVIEW', label: '전체\n보기', short: '전체 보기' },
    ...(showMasterTab ? [{ id: 'MASTER' as const, label: '명장', short: '명장' }] : []),
    { id: 'ATTR', label: '속성', short: '속성' },
    { id: 'SKILL', label: '스킬', short: '스킬' },
    { id: 'FORMATION', label: '진형', short: '진형' },
    { id: 'TREASURE', label: '보물', short: '보물' },
  ];

  // Dynamic context-aware top currency indicators matching screenshots
  const showSkillBookCurrency = resolvedRailTab === 'SKILL';
  const showDoctrineBookCurrency =
    resolvedRailTab === 'FORMATION' && formationSubTab === 'DOCTRINE';
  const showMasterBookCurrency =
    resolvedRailTab === 'MASTER' && masterCategory === 'SKILL_AND_RANK';

  return (
    <div className="hero-growth-root w-full flex-1 min-h-0 h-full @xl:max-h-[750px] flex flex-col">
      <div className="flex-1 min-h-0 h-full rounded-lg bg-gradient-to-b from-[#2F2218] via-[#261B13] to-[#1C140E] border-2 border-[#8F7043] shadow-2xl overflow-hidden flex flex-col">
        {/* Top Window Header Bar ("무장 육성 ?" + Context Currencies + Quick Actions) */}
        <header
          className={`relative shrink-0 bg-[#1B130C] border-b border-[#7E5D36] flex items-center justify-between gap-2 ${
            compact ? 'px-2.5 py-1' : 'px-4 py-1.5'
          }`}
        >
          <SmartImg
            src={BACKDROP_HERO_HALL}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A120B]/95 via-[#2C1E12]/78 to-[#1A120B]/95" />

          {/* Left: 무장 육성 + ? */}
          <div className="relative z-10 flex items-center gap-2 min-w-0">
            <h1
              className={`${
                compact ? 'text-xs' : 'text-sm @xl:text-base'
              } font-extrabold text-[#F6D585] tracking-wider whitespace-nowrap drop-shadow`}
            >
              무장 육성
            </h1>
            {(!compact || compactLandscape) && hero && (() => {
              const arch = resolveHeroArchetype(hero);
              const morale = computeHeroMoraleStatus(hero, day);
              const readiness = evaluateEquipmentReadiness(hero);
              const milestone = computeHeroNextMilestone(hero);
              const epithet = getHeroTacticalEpithet(hero, heroBonds.length);
              return (
                <span
                  className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold whitespace-nowrap truncate"
                  title={`${epithet.title} | ${arch.description} | 사기: ${morale.label}(${morale.flavor}) | 무장 ${readiness.filledSlots}/${readiness.totalSlots} | 다음 목표: ${milestone.title} — ${milestone.reason}`}
                >
                  <span style={{ color: epithet.color }}>· {epithet.title}</span>
                  <span style={{ color: arch.accentColor }}>· {arch.label}</span>
                  <span style={{ color: morale.accentColor }}>· {morale.label}</span>
                  <span className="hidden @xl:inline font-mono-num text-[#CBB898]">
                    · 무장 {readiness.filledSlots}/{readiness.totalSlots}
                  </span>
                  <span className="hidden @2xl:inline text-[#F5D689]">
                    · 목표: {milestone.title}
                  </span>
                </span>
              );
            })()}
            <button
              type="button"
              onClick={() => setShowHelpPopover((p) => !p)}
              className="w-5 h-5 rounded-full border border-[#8F7043] bg-[#2D2117] hover:border-[#F5D689] text-[#E6CE9E] flex items-center justify-center cursor-pointer shrink-0"
              aria-label="육성 도움말"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowRosterDrawer((p) => !p)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#6E5333] bg-[#241A12]/90 hover:border-[#D4A853] text-[10.5px] font-bold text-[#E6CE9E] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Users className="w-3 h-3 text-[#D4A853]" />
              <span>휘하 {heroes.length}</span>
            </button>
          </div>

          {/* Right: Context Currencies + 전력 비교 + 전투 레이더 */}
          <div className="relative z-10 flex items-center gap-2 flex-wrap justify-end">
            {showMasterBookCurrency && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#140F0B]/90 border border-[#5B4532] text-[11px] font-mono-num text-[#9AD3FF]">
                <BookOpen className="w-3.5 h-3.5 text-[#7CB7F2]" />
                <strong>{masterBooks.toLocaleString()}</strong>
              </span>
            )}
            {showSkillBookCurrency && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#140F0B]/90 border border-[#5B4532] text-[11px] font-mono-num text-[#E6D4A8]">
                <Scroll className="w-3.5 h-3.5 text-[#D4A853]" />
                <strong>{stones.toLocaleString()}</strong>
              </span>
            )}
            {showDoctrineBookCurrency && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#140F0B]/90 border border-[#5B4532] text-[11px] font-mono-num text-[#F5D689]">
                <BookOpen className="w-3.5 h-3.5 text-[#D4A853]" />
                <strong>{formationDoctrineBooks.toLocaleString()}</strong>
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#140F0B]/90 border border-[#5B4532] text-[11px] font-mono-num text-[#F5CF6E]">
              <Coins className="w-3.5 h-3.5 text-[#E5B85C]" />
              <strong>{gold.toLocaleString()}</strong>
            </span>

            <button
              type="button"
              onClick={() => setShowRadarModal(true)}
              className="inline-flex items-center gap-1 rounded border border-[#7E613B] bg-[#2D2116]/90 hover:border-[#D4A853] px-2 py-0.5 text-[10.5px] font-bold text-[#E6CE9E] cursor-pointer whitespace-nowrap"
            >
              <BarChart3 className="w-3 h-3 text-[#D4A853]" />
              <span className="hidden @sm:inline">레이더</span>
            </button>

            {heroes.length >= 2 && (
              <button
                type="button"
                data-testid="open-hero-compare-btn"
                onClick={() => setShowCompareModal(true)}
                className="inline-flex items-center gap-1 rounded border border-[#A68148] bg-[#2D2116]/90 hover:bg-[#3D2D1E] px-2 py-0.5 text-[10.5px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
              >
                <Swords className="w-3 h-3" />
                <span>전력 비교</span>
              </button>
            )}
          </div>
        </header>

        {showHelpPopover && (
          <div className="shrink-0 px-4 py-2 bg-[#1D150F] border-b border-[#6E5333] flex items-center justify-between gap-2 text-xs text-[#E3D6BE]">
            <span>
              장수 등급에 따라 일반 장수(4탭) · 명장(전용 스킬/보물/무기)으로 육성 경로가 구분되며, 각 진형마다 고유 진법 보너스를 학습할 수 있습니다.
            </span>
            <button
              type="button"
              onClick={() => setShowHelpPopover(false)}
              className="text-[#C8B18B] hover:text-white shrink-0 cursor-pointer"
            >
              닫기
            </button>
          </div>
        )}

        {/* Collapsible Slim Roster Strip (data-testid="integrated-hero-list") */}
        {showRosterDrawer && (
          <div
            data-testid="integrated-hero-list"
            className="shrink-0 px-2.5 py-1.5 bg-[#16100B] border-b border-[#4B392A] flex items-center gap-1.5 overflow-x-auto no-scrollbar"
          >
            {heroes.map((h) => {
              const ht = HERO_TEMPLATES[h.id];
              const hCat = getHeroMasterCategory(h.id);
              const active = h.id === hero.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => handleSelectHero(h.id)}
                  className={`shrink-0 px-2.5 py-1 rounded border text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                    active
                      ? 'border-[#F0C869] bg-[#3E2B19] text-[#FFF4DA]'
                      : hCat === 'SKILL_AND_RANK'
                      ? 'border-[#96582D] bg-[#251811] text-[#F5C69A] hover:border-[#D4A853]'
                      : 'border-[#4D3A28] bg-[#1F1711] text-[#D7C7B2] hover:border-[#8F7043]'
                  }`}
                >
                  <span>{ht.name}</span>
                  <span className="text-[10px] font-mono-num opacity-80">Lv.{h.level}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Main Content: [HeroShowcasePane] + [Active Card + Right Vertical Rail] */}
        <div
          className={`flex-1 min-h-0 flex overflow-hidden ${
            compactLandscape ? 'flex-row' : 'flex-col @md:flex-row'
          }`}
        >
          <HeroShowcasePane
            hero={hero}
            heroPortraitSrc={heroPortraitSrc}
            failedPortraitSrc={failedPortraitSrc}
            onPortraitError={(src) => setFailedPortraitSrc(src)}
            onInspectHero={(id) => inspectHero(id)}
            onCycleHero={handleCycleHero}
            heroesCount={heroes.length}
            heroMaterialsCount={mats}
            warlordFactionTokens={warlordFactionTokens}
            gold={gold}
            guojiaRejuvActive={guojiaRejuv.active}
            justPromoted={justPromotedHeroId === hero.id}
            compact={compact}
            compactLandscape={compactLandscape}
            onOpenBio={() => setShowBioModal(true)}
            onOpenExpInfo={() => setShowRadarModal(true)}
            onGoToMaster={() => {
              setMasterSubView('SKILL');
              setRailTab('MASTER');
            }}
            onToggleRosterDrawer={() => setShowRosterDrawer((p) => !p)}
            showRosterDrawer={showRosterDrawer}
          />

          {/* Narrow Portrait Horizontal Rail (hidden on @md+ and compact landscape) */}
          <nav
            className={`shrink-0 ${
              compactLandscape ? 'hidden' : 'flex @md:hidden'
            } items-center gap-1 px-2 py-1 border-y border-[#5C4532] bg-[#1A120D] overflow-x-auto no-scrollbar`}
          >
            {railTabs.map((t) => {
              const active = resolvedRailTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  data-testid={`roster-rail-mobile-${t.id.toLowerCase()}`}
                  onClick={() => setRailTab(t.id)}
                  className={`px-3 py-1 rounded-sm border text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#F0CF7B] bg-gradient-to-b from-[#B38834] to-[#7B5B1A] text-[#FFF6D6]'
                      : 'border-[#574230] bg-[#291E16] text-[#C8B8A0]'
                  }`}
                >
                  {t.short}
                </button>
              );
            })}
          </nav>

          {/* Right Pane: Main Bronze Card + Vertical Rail (@md+ or Compact Landscape) */}
          <div
            className={`flex-1 min-h-0 flex ${
              compactLandscape ? 'gap-1.5 p-1.5' : 'gap-2 p-2 @xl:p-3'
            } overflow-hidden`}
          >
            {/* Active Tab Card */}
            <div
              className={`flex-1 min-w-0 min-h-0 rounded-sm border border-[#7E603A]/85 bg-gradient-to-b from-[#2A1F18]/92 via-[#231912]/95 to-[#1B130D]/95 ${
                compactLandscape ? 'p-1.5' : 'p-2.5 @xl:p-3.5'
              } flex flex-col overflow-hidden shadow-inner`}
            >
              {resolvedRailTab === 'OVERVIEW' && (
                <OverviewTabPanel
                  hero={hero}
                  roster={roster}
                  subTab={overviewSubTab}
                  onChangeSubTab={setOverviewSubTab}
                  core={core}
                  derived={derived}
                  heroRow={heroSlot?.row ?? cls.recommendedRow}
                  rivalSynergy={rivalSynergy}
                  heroSkillIds={heroSkillIds}
                  heroFormId={heroFormId}
                  unlockedFormations={unlockedFormations}
                  formationLevels={formationLevels}
                  formationGrades={formationGrades}
                  formationDoctrineStates={formationDoctrineStates}
                  gold={gold}
                  stones={stones}
                  promotionSeals={promotionSeals}
                  mats={mats}
                  justPromoted={justPromotedHeroId === hero.id}
                  compact={compact}
                  onPromoteHero={handleTriggerPromote}
                  onTrainElement={() => onTrainElement(hero.id)}
                  onAwakenTrait={(tid) => onAwakenTrait(hero.id, tid)}
                  onChangeHeroFormation={(fId) => onChangeHeroFormation(hero.id, fId)}
                  onOpenSkillModal={(sid) => setSkillModalId(sid)}
                  onOpenFormationTab={() => {
                    setFormationSubTab('FORMATION');
                    setRailTab('FORMATION');
                  }}
                  onOpenSquadModal={() => setShowSquadModal(true)}
                  onOpenRadarModal={() => setShowRadarModal(true)}
                  onChangeConstellationPath={onChangeConstellationPath}
                  onUpgradeConstellation={onUpgradeConstellation}
                  constellationFeedback={constellationFeedback}
                  onSetConstellationFeedback={setConstellationFeedback}
                  onResetOverview={() => onChangeHeroFormation(hero.id, 'PURSUIT')}
                  strategicFlags={strategicFlags}
                  commandSeals={commandSeals}
                  highestDifficultyCleared={highestDifficultyCleared}
                  clearedDifficulties={clearedDifficulties}
                  highestTowerFloor={highestTowerFloor}
                  strategyTechLevels={strategyTechLevels}
                  onTranscendAwakenHero={onTranscendAwakenHero}
                />
              )}

              {resolvedRailTab === 'MASTER' && showMasterTab && (
                <MasterTabPanel
                  hero={hero}
                  heroPortraitSrc={heroPortraitSrc}
                  activeTroopClass={activeTroopClass}
                  trainedWithOrbs={trainedWithOrbs}
                  inventory={inventory}
                  inventoryById={inventoryById}
                  gold={gold}
                  iron={iron}
                  stones={stones}
                  mats={mats}
                  masterBooks={masterBooks}
                  warlordFactionTokens={warlordFactionTokens}
                  citadelMasterForgeInvestment={citadelMasterForgeInvestment}
                  masterTreasureMaterials={masterTreasureMaterials}
                  masterTreasures={masterTreasures}
                  equippedMasterTreasures={equippedMasterTreasures}
                  masterEmblems={masterEmblems}
                  guojiaRejuv={guojiaRejuv}
                  subView={masterSubView}
                  onChangeSubView={setMasterSubView}
                  masterFeedback={masterFeedback}
                  onSetMasterFeedback={setMasterFeedback}
                  onUpgradeGongsunSkill={onUpgradeGongsunSkill}
                  onPromoteGongsunRank={onPromoteGongsunRank}
                  onResetGongsunMaster={onResetGongsunMaster}
                  onEquipMasterTreasure={onEquipMasterTreasure}
                  onAutoEquipMasterTreasures={onAutoEquipMasterTreasures}
                  onEquipItem={onEquipItem}
                  onUpgradeItem={onUpgradeItem}
                  onOpenCitadelCraft={onOpenCitadelCraft}
                  onOpenSpecialTroopHall={onOpenSpecialTroopHall}
                  onOpenSkillPreview={(page) => {
                    setSkillPreviewPage(page);
                    setShowSkillPreviewModal(true);
                  }}
                  onOpenRankPreview={() => setShowRankPreviewModal(true)}
                  onOpenTreasureDetail={(t) => setTreasureDetailTpl(t)}
                  onOpenTreasureSkill={(t, skillId) => setTreasureSkillState({ template: t, skillId })}
                />
              )}

              {resolvedRailTab === 'ATTR' && (
                <AttributesTabPanel
                  hero={hero}
                  subTab={attrSubTab}
                  onChangeSubTab={setAttrSubTab}
                  core={core}
                  gold={gold}
                  droppedMilitaryBooks={droppedMilitaryBooks}
                  onConsumeMilitaryBook={onConsumeMilitaryBook}
                  onAcquireAttrKeywords={onAcquireAttrKeywords}
                  onResetAttrKeywords={onResetAttrKeywords}
                  onAcquireCritTraits={onAcquireCritTraits}
                  onResetCritTraits={onResetCritTraits}
                  feedback={attrFeedback}
                  onSetFeedback={setAttrFeedback}
                />
              )}

              {resolvedRailTab === 'SKILL' && (
                <SkillsTabPanel
                  hero={hero}
                  heroSkillIds={heroSkillIds}
                  tacticalSkillIds={tacticalSkillIds}
                  allItemSkillEntries={allItemSkillEntries}
                  allItemSkillIds={allItemSkillIds}
                  assignedRegimentName={assignedSpecialReg?.def.name}
                  regimentSkillIds={regimentSkillIds}
                  gold={gold}
                  stones={stones}
                  storedSkillBooks={storedSkillBooks}
                  gradeSlotItems={gradeSlotItems}
                  nurtureFeedback={nurtureFeedback}
                  onSetNurtureFeedback={setNurtureFeedback}
                  onOpenSkillModal={(sid) => setSkillModalId(sid)}
                  onToggleSkill={onToggleSkill}
                  onToggleTrainingSkill={onToggleTrainingSkill}
                  onUpgradeSkill={onUpgradeSkill}
                  onUseStoredSkillBook={onUseStoredSkillBook}
                  onExpandGradeSlot={onExpandGradeSlot}
                  onResetHeroGradeSkills={onResetHeroGradeSkills}
                  onOpenSkillGacha={onOpenSkillGacha}
                  onOpenSkillCodex={onOpenSkillCodex}
                  onOpenTreasureShop={onOpenTreasureShop}
                  onOpenTrainingGround={onOpenTrainingGround}
                  onJumpToMasterSkill={
                    masterEligible
                      ? () => {
                          setMasterSubView('SKILL');
                          setRailTab('MASTER');
                        }
                      : undefined
                  }
                />
              )}

              {(resolvedRailTab === 'FORMATION' || resolvedRailTab === 'TREASURE') && (
                <FormationTabPanel
                  hero={hero}
                  subTab={resolvedRailTab === 'TREASURE' ? 'APPEARANCE' : formationSubTab}
                  lockedTreasureMode={resolvedRailTab === 'TREASURE'}
                  onChangeSubTab={setFormationSubTab}
                  heroFormId={heroFormId}
                  unlockedFormations={unlockedFormations}
                  formationLevels={formationLevels}
                  formationGrades={formationGrades}
                  formationDoctrineBooks={formationDoctrineBooks}
                  formationDoctrineStates={formationDoctrineStates}
                  inventory={inventory}
                  inventoryById={inventoryById}
                  inventoryBySlot={inventoryBySlot}
                  specialRegiments={specialRegiments}
                  strategicFlags={strategicFlags}
                  warArts={warArts}
                  commandSeals={commandSeals}
                  horses={horses}
                  gold={gold}
                  wood={wood}
                  stone={stone}
                  trainingTokens={trainingTokens}
                  formationFragments={formationFragments}
                  geukUnlockedFormations={geukUnlockedFormations}
                  compact={compact}
                  compactLandscape={compactLandscape}
                  feedback={formationFeedback}
                  onSetFeedback={setFormationFeedback}
                  gradeSlotItems={gradeSlotItems}
                  onChangeHeroFormation={onChangeHeroFormation}
                  onSetFormationAcquisitionSlot={onSetFormationAcquisitionSlot}
                  onUnlockFormationSlot={onUnlockFormationSlot}
                  onTrainFormationDoctrine={onTrainFormationDoctrine}
                  onCycleFormationDoctrineVariant={onCycleFormationDoctrineVariant}
                  onUnlockFormation={onUnlockFormation}
                  onCraftFormationWithFragments={onCraftFormationWithFragments}
                  onUpgradeFormationDoctrine={onUpgradeFormationDoctrine}
                  onSetFormationGradeTier={onSetFormationGradeTier}
                  onOpenSquadModal={() => setShowSquadModal(true)}
                  onOpenEquipSlot={(slot) => setEquippingSlot(slot)}
                  onAutoEquipHeroGear={onAutoEquipHeroGear}
                  onUnequipAllHeroGear={onUnequipAllHeroGear}
                  onOpenTreasureShop={onOpenTreasureShop}
                  onOpenTroopHall={onOpenTroopHall}
                  onOpenMasterTreasure={
                    masterEligible
                      ? () => {
                          setMasterSubView('TREASURE');
                          setRailTab('MASTER');
                        }
                      : undefined
                  }
                  onOpenTroopManage={() => setShowTroopManageModal(true)}
                  onOpenFlagManage={() => setShowFlagManageModal(true)}
                  onOpenWarArtManage={() => setShowWarArtManageModal(true)}
                  onOpenCommandSealManage={() => setShowCommandSealManageModal(true)}
                  onOpenTreasureSkill={(t, skillId) => setTreasureSkillState({ template: t, skillId })}
                />
              )}
            </div>

            {/* Right Vertical Rail (@md+ / Landscape) */}
            <aside
              className={`${
                compactLandscape
                  ? 'flex flex-col gap-1 w-[44px]'
                  : 'hidden @md:flex flex-col gap-1.5 w-[54px] @xl:w-[62px]'
              } shrink-0 min-h-0`}
            >
              {railTabs.map((t) => {
                const active = resolvedRailTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    data-testid={`roster-rail-${t.id.toLowerCase()}`}
                    onClick={() => setRailTab(t.id)}
                    className={`flex-1 ${
                      compactLandscape
                        ? 'min-h-0 py-0.5 text-[10.5px]'
                        : 'min-h-[42px] @xl:min-h-[54px] text-[11.5px] @xl:text-xs'
                    } px-1 rounded-xs border flex items-center justify-center text-center font-extrabold leading-tight whitespace-pre-line cursor-pointer transition-all ${
                      active
                        ? 'border-[#F0CF7B] bg-gradient-to-b from-[#C49A3E] via-[#A9822D] to-[#7B5D1C] text-[#FFF7DA] shadow-[0_0_10px_rgba(218,176,78,0.45)]'
                        : 'border-[#6A523B] bg-gradient-to-b from-[#3A2B20] to-[#291E16] text-[#C8B8A0] hover:text-[#FFF0CF] hover:border-[#A68148]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </aside>
          </div>
        </div>
      </div>

      {/* On-Demand Radar Modal */}
      {showRadarModal && radarInfo && (
        <React.Suspense fallback={null}>
          <LazyHeroRadarModal
            heroName={tpl.name}
            radarInfo={radarInfo}
            derived={derived}
            compact={compact}
            onClose={() => setShowRadarModal(false)}
          />
        </React.Suspense>
      )}

      {/* Skill Detail Modal */}
      {inspectedSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 @xl:p-4">
          <div className="w-full max-w-md max-h-[92%] flex flex-col rounded-lg bg-[#271D15] border-2 border-[#8F7043] shadow-2xl overflow-hidden">
            {(() => {
              const isSig = inspectedSkill.id === tpl.signatureSkillId;
              const isMasterSkill = masterEligible && inspectedSkill.id === masterMeta.id;
              const lv = isMasterSkill ? 5 : hero.skillLevels[inspectedSkill.id] ?? 1;
              const levelMode = getSkillLevelSystem(inspectedSkill);
              const hasLvSys = hasSkillLevelSystem(inspectedSkill);
              const isStageSkill = levelMode === 'STAGE';
              const grade = getSkillGrade(lv);
              const gradeLabel =
                getSkillLevelBadgeText(inspectedSkill, lv, {
                  gongsunSkillLv: masterEligible ? gongsunSkillLv : undefined,
                }) ?? inspectedSkill.gradeLabel ?? null;
              const gradeColor = isMasterSkill
                ? '#F5D689'
                : isStageSkill
                ? '#F5D07B'
                : inspectedSkill.gradeLabel
                ? '#BA85E8'
                : hasLvSys
                ? getSkillGradeColor(grade)
                : '#9FD8B4';
              const effSp = inspectedSkill.isPassive ? 0 : getSkillEffectiveSpCost(inspectedSkill, lv);
              const multPct = Math.round(
                inspectedSkill.powerRatio * getSkillPowerMultiplier(lv, inspectedSkill) * 100
              );
              const promoCost = !isMasterSkill && hasLvSys ? getSkillPromoteCost(lv, inspectedSkill) : null;
              const canPromo = promoCost !== null && gold >= promoCost.gold && stones >= promoCost.books;
              const isBaseSk = baseSkillIds.includes(inspectedSkill.id);
              const isTrainingSk = learnedTrainingIds.includes(inspectedSkill.id);
              const isItemSk = allItemSkillIds.includes(inspectedSkill.id);
              const isRegimentSk = regimentSkillIds.includes(inspectedSkill.id);
              const equipped = isTrainingSk
                ? equippedTrainingIds.includes(inspectedSkill.id)
                : isBaseSk || isItemSk || isSig || isMasterSkill || isRegimentSk || hero.equippedSkillIds.includes(inspectedSkill.id);
              const compatible =
                inspectedSkill.learnableFamilies === 'ALL' ||
                inspectedSkill.learnableFamilies.includes(cls.family);
              const elemS = ELEMENT_INFO[inspectedSkill.element] ?? ELEMENT_INFO.FIRE;
              const scalingRows = getSkillScalingTable(inspectedSkill);
              const details = getSkillEffectDetails(inspectedSkill);

              return (
                <>
                  <div className="shrink-0 px-4 py-2.5 bg-[#36281C] border-b border-[#6E5333] flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#F3DFB1]">
                      <Swords className="w-4 h-4 text-[#D4A853]" />
                      <span>{getSkillDisplayName(inspectedSkill, lv)}</span>
                      {gradeLabel && (
                        <span className="font-mono-num" style={{ color: gradeColor }}>
                          [{gradeLabel}]
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSkillModalId(null)}
                      className="text-[#C8B18B] hover:text-white cursor-pointer"
                      aria-label="닫기"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex-1 min-h-0 overflow-y-auto p-3 @xl:p-4 space-y-2.5 text-xs overscroll-contain">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span style={{ color: elemS.color }} className="font-semibold">
                        {elemS.name}({elemS.hanja}) · {details.damageTypeLabel}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#1B2C24] text-[#8CE6B4] text-[10.5px] font-semibold">
                        {details.familyLabel}
                      </span>
                    </div>
                    <div className="font-mono-num text-[11px] text-[#C5B49C]">
                      {isMasterSkill
                        ? `분노치 ${masterMeta.spCost} · 비적응 ${gongsunSkillDef.nonAdaptivePct.toFixed(1)}% / 적응 ${gongsunSkillDef.adaptivePct.toFixed(1)}%`
                        : inspectedSkill.isPassive
                        ? `전투 자동 지원 · 위력 ${Math.round(inspectedSkill.powerRatio * 100)}%`
                        : `기력 ${effSp} · 쿨 ${inspectedSkill.cooldown}T · 사거리 ${inspectedSkill.range} · 위력 ${multPct}%`}
                    </div>
                    <p className="text-[#E3DAC8] leading-relaxed">{inspectedSkill.description}</p>
                    {!inspectedSkill.isPassive && scalingRows.length > 0 && (
                      <div className="p-2 rounded bg-[#1A130E] border border-[#493728] text-[11px] font-mono-num text-[#74C886]">
                        {scalingRows.map((r) => `${r.stageLabel ?? r.grade}:${r.multiplierText}`).join(' · ')}
                      </div>
                    )}
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#4B392A]">
                      {!isItemSk && !isBaseSk && !isSig && !isMasterSkill && !isRegimentSk && (
                        <button
                          type="button"
                          disabled={!compatible && !equipped}
                          onClick={() => {
                            if (isTrainingSk) onToggleTrainingSkill?.(hero.id, inspectedSkill.id);
                            else onToggleSkill(hero.id, inspectedSkill.id);
                          }}
                          className={`px-3 py-1.5 rounded text-xs font-bold ${
                            equipped
                              ? 'bg-[#2E7D46] text-white cursor-pointer'
                              : compatible
                              ? 'bg-[#3A2B1F] border border-[#745939] text-[#F2E4C8] cursor-pointer'
                              : 'bg-[#261D16] text-[#6E5C4A] cursor-not-allowed'
                          }`}
                        >
                          {equipped ? '장착 중 (해제)' : compatible ? '장착하기' : '병종 불일치'}
                        </button>
                      )}
                      {!isMasterSkill && hasLvSys && promoCost && (
                        <button
                          type="button"
                          disabled={!canPromo}
                          onClick={() => onUpgradeSkill(hero.id, inspectedSkill.id)}
                          className="px-3 py-1.5 rounded text-xs font-bold bg-gradient-to-b from-[#C79E4D] to-[#98722B] text-[#191108] disabled:opacity-45 cursor-pointer"
                        >
                          {isStageSkill ? '연마' : '승급'} ({promoCost.gold}은)
                        </button>
                      )}
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Squad Placement Modal */}
      {showSquadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 @xl:p-4">
          <div className="w-full max-w-3xl max-h-[92%] flex flex-col rounded-lg bg-[#271D15] border-2 border-[#8F7043] shadow-2xl overflow-hidden">
            <div className="shrink-0 px-4 py-2.5 bg-[#36281C] border-b border-[#6E5333] flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#F3DFB1] flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#D4A853]" />
                출정 진형 배치 · 프리셋
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onAutoFillFormation}
                  className="px-2.5 py-1 rounded border border-[#745939] bg-[#2D2118] text-xs font-semibold text-[#F0D9AC] cursor-pointer"
                >
                  적성 자동 편성
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSquadModal(false);
                    setPickingSlotCoord(null);
                  }}
                  className="text-[#C8B18B] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0 p-3 space-y-3 overflow-y-auto overscroll-contain">
              {(onSaveFormationPreset || onLoadFormationPreset) && (
                <div className="rounded-lg border border-[#5C4530] bg-[#1C140E] p-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#F5D689]">출정 진형 프리셋</span>
                    {presetFeedback && <span className="text-[11px] text-[#75D488]">{presetFeedback}</span>}
                  </div>
                  <div className="grid grid-cols-1 @sm:grid-cols-3 gap-2">
                    {([0, 1, 2] as const).map((idx) => {
                      const preset = formationPresets?.[idx];
                      return (
                        <div key={idx} className="p-2 rounded border border-[#453425] bg-[#140E0A] flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold text-[#F3E9D4] truncate">
                            {preset ? preset.name : `제${idx + 1}진`}
                          </span>
                          <div className="flex items-center gap-1">
                            {onSaveFormationPreset && (
                              <button
                                type="button"
                                data-testid={`formation-preset-save-${idx}`}
                                onClick={() => setPresetFeedback(onSaveFormationPreset(idx))}
                                className="px-2 py-1 rounded bg-[#2B2014] border border-[#7A5E3B] text-[10px] font-bold text-[#F5D689] cursor-pointer"
                              >
                                저장
                              </button>
                            )}
                            {onLoadFormationPreset && (
                              <button
                                type="button"
                                data-testid={`formation-preset-load-${idx}`}
                                disabled={!preset}
                                onClick={() => setPresetFeedback(onLoadFormationPreset(idx))}
                                className="px-2 py-1 rounded border border-[#4CA97E] bg-[#1D352A] text-[10px] font-bold text-[#9AF0C4] disabled:opacity-40 cursor-pointer"
                              >
                                적용
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
                {(['FRONT', 'BACK'] as const).map((row) => (
                  <div key={row} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className={row === 'FRONT' ? 'text-[#E87664]' : 'text-[#6FAEE8]'}>
                        {row === 'FRONT' ? '전열' : '후열'}
                      </span>
                      <span className="font-mono-num text-[#A3917B]">
                        {formationSlots.filter((s) => s.row === row).length}/10
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((lane) => {
                        const slot = formationSlots.find((s) => s.row === row && s.lane === lane);
                        const slotHero = slot ? roster[slot.heroId] : undefined;
                        const slotTpl = slotHero ? HERO_TEMPLATES[slotHero.id] : undefined;
                        return (
                          <div key={`${row}-${lane}`} className="rounded border border-[#574230] bg-[#241B14] flex items-center justify-between gap-1 text-xs">
                            <button
                              type="button"
                              onClick={() => setPickingSlotCoord({ row, lane })}
                              className="flex-1 min-w-0 p-2 text-left cursor-pointer"
                            >
                              {slotHero && slotTpl ? (
                                <div className="font-bold text-[#F3E9D4] truncate">{slotTpl.name}</div>
                              ) : (
                                <div className="text-[11px] text-[#7D6C58]">{row === 'FRONT' ? '전열' : '후열'} {lane + 1}</div>
                              )}
                            </button>
                            {slotHero && (
                              <button
                                type="button"
                                onClick={() => onRemoveFromFormation(slotHero.id)}
                                className="p-1 text-[#9C8B76] hover:text-[#E86B5A] cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {pickingSlotCoord && (
                <div className="p-2.5 rounded border border-[#A6844E] bg-[#241B14] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#F0D9AC]">
                    <span>{pickingSlotCoord.row === 'FRONT' ? '전열' : '후열'} {pickingSlotCoord.lane + 1}번 칸 배치</span>
                    <button type="button" onClick={() => setPickingSlotCoord(null)} className="text-[#9E8B74] cursor-pointer">
                      닫기
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {heroes.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => {
                          onAssignSlot(h.id, pickingSlotCoord.row, pickingSlotCoord.lane);
                          setPickingSlotCoord(null);
                        }}
                        className="px-2 py-1 rounded border border-[#5B4532] bg-[#19120D] text-[11px] font-semibold text-[#EDE1CB] cursor-pointer"
                      >
                        {HERO_TEMPLATES[h.id].name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bio Modal */}
      {showBioModal && (() => {
        const chronicle = getCharacterChronicle(hero.id);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 @xl:p-4">
            <div className="w-full max-w-2xl max-h-[92%] flex flex-col rounded-lg bg-[#271D15] border-2 border-[#8F7043] shadow-2xl overflow-hidden">
              <div className="shrink-0 px-4 py-2.5 bg-[#36281C] border-b border-[#6E5333] flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#F3DFB1] flex items-center gap-1.5 truncate">
                  <Scroll className="w-4 h-4 text-[#D4A853] shrink-0" />
                  <span className="truncate">{tpl.name} · 전기 및 인연 ({tpl.title})</span>
                </h3>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setShowBioModal(false);
                      inspectHero(hero.id);
                    }}
                    className="px-2.5 py-1 rounded bg-[#4A3622] border border-[#C89B4F] text-[11px] font-bold text-[#FFF3D4] cursor-pointer"
                  >
                    백과 상세
                  </button>
                  <button type="button" onClick={() => setShowBioModal(false)} className="text-[#C8B18B] cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex-1 min-h-0 p-4 space-y-3 overflow-y-auto text-xs overscroll-contain">
                <div className="p-3 rounded border border-[#5B4532] bg-[#1C140F] italic text-[#F3DFB1]">
                  “{tpl.quote}”
                </div>
                {chronicle ? (
                  <div className="p-3 rounded border border-[#5B4532] bg-[#1E150F] space-y-2">
                    <div className="font-bold text-[#F5D689]">{chronicle.summaryLead}</div>
                    {chronicle.paragraphs.map((p, idx) => (
                      <p key={idx} className="text-[#E4D8C3] leading-relaxed">{p}</p>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#D8CBB8] leading-relaxed">{tpl.bio}</p>
                )}
                {masterEligible && (() => {
                  const bio = getMasterBiography(hero.id);
                  return (
                    <div className="p-3 rounded border border-[#8F7043]/80 bg-[#231910] space-y-1.5">
                      <div className="font-bold text-[#F5D689]">{bio.title}</div>
                      {bio.paragraphs.map((p, idx) => (
                        <p key={idx} className="text-[#E3DAC8] leading-relaxed">{p}</p>
                      ))}
                    </div>
                  );
                })()}
                {primaryRivalMeta && primaryRivalTpl && (
                  <div className="p-2.5 rounded border border-[#E05A47]/50 bg-[#231814] text-[#E8C987]">
                    지정 숙적: {primaryRivalTpl.name} ({primaryRivalMeta.title})
                  </div>
                )}
                {heroBonds.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="font-bold text-[#EBD39D]">인연 관계 ({heroBonds.length})</div>
                    {heroBonds.map((b) => (
                      <div key={b.pairKey} className="p-2 rounded border border-[#4B392A] bg-[#211812]">
                        {b.title} Lv.{b.level} — {b.bonusLabel}
                      </div>
                    ))}
                  </div>
                )}
                {activeSynergies.length > 0 && (
                  <div className="space-y-1">
                    <div className="font-bold text-[#75D488]">출정 시너지 ({activeSynergies.length})</div>
                    {activeSynergies.map((syn) => (
                      <div key={syn.id} className="p-2 rounded border border-[#3E5840] bg-[#1B261C]">
                        {syn.name}: {syn.desc}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Treasure Slot Picker Modal */}
      {equippingSlot && (() => {
        const slotMeta = SLOT_LABELS[equippingSlot];
        const eqInstId = hero.equippedItems[equippingSlot];
        const eqInst = eqInstId ? inventoryById.get(eqInstId) : undefined;
        const eqTpl = eqInst ? ITEM_TEMPLATES[eqInst.templateId] : undefined;
        const eqUpLv = eqInst?.upgradeLevel ?? 0;
        const eqStats = eqTpl ? getItemStatsWithUpgrade(eqTpl.id, eqUpLv) : null;
        const eqUpgradeCost = eqTpl && eqTpl.slot !== 'TROOP' ? getItemUpgradeCost(eqTpl.rarity, eqUpLv) : null;
        const ownedSlotItems = inventoryBySlot.get(equippingSlot) ?? [];

        return (
          <div className="fixed inset-0 z-[105] bg-black/75 flex items-center justify-center p-2 @sm:p-4" onClick={() => setEquippingSlot(null)}>
            <div data-testid={`treasure-slot-picker-${equippingSlot}`} className="w-full max-w-lg max-h-[90%] flex flex-col rounded-lg bg-[#241B14] border-2 border-[#8F7043] shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="shrink-0 px-4 py-2.5 bg-[#2D2016] border-b border-[#6E5333] flex items-center justify-between">
                <span className="text-sm font-extrabold text-[#F5D689]">{slotMeta.label} 장착 · {tpl.name}</span>
                <button type="button" onClick={() => setEquippingSlot(null)} className="text-[#C8B18B] cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 space-y-3">
                {equipForgeFeedback && (
                  <div className="px-3 py-1.5 rounded border border-[#D4A853]/70 bg-[#2A1F14] text-xs font-semibold text-[#F6E4BA]">
                    {equipForgeFeedback}
                  </div>
                )}
                {eqInst && eqTpl && eqStats ? (
                  <div className="rounded-lg border border-[#D4A853] bg-[#2C2014] p-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ItemArt src={eqTpl.imageUrl} slot={equippingSlot} weaponType={eqTpl.weaponType} name={eqTpl.name} rarity={eqTpl.rarity} size="sm" />
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold truncate" style={{ color: RARITY_COLORS[eqTpl.rarity] }}>
                          {eqTpl.name}{eqUpLv > 0 ? ` +${eqUpLv}` : ''}{(eqInst.mythicEnhanceLevel ?? 0) > 0 ? ` [극한+${eqInst.mythicEnhanceLevel}]` : ''}
                        </div>
                        <div className="flex flex-wrap gap-1 text-[10px] font-mono-num text-[#EFE2C6]">
                          {Object.entries(eqStats).map(([k, v]) => (
                            <span key={k}>{TREASURE_STAT_LABEL_KO[k] ?? k}+{v}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      {onUpgradeItem && eqUpgradeCost && (
                        <button
                          type="button"
                          disabled={gold < eqUpgradeCost.gold || stones < eqUpgradeCost.stones || iron < eqUpgradeCost.iron}
                          onClick={() => setEquipForgeFeedback(onUpgradeItem(eqInst.instanceId).message)}
                          className="px-2.5 py-1 rounded border border-[#4CA97E] bg-[#1B3328] text-[10.5px] font-bold text-[#9AF0C4] disabled:opacity-45 cursor-pointer"
                        >
                          제련 +{eqUpLv + 1}
                        </button>
                      )}
                      <button type="button" onClick={() => onEquipItem(hero.id, equippingSlot, undefined)} className="px-2.5 py-1 rounded border border-[#6E3D3A] bg-[#2B1717] text-[10.5px] font-bold text-[#F5A89D] cursor-pointer">
                        해제
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-[#5D4632] bg-[#19120D] px-3 py-2 text-xs text-[#B7A68F]">
                    {slotMeta.emptyHint}
                  </div>
                )}

                <div className="space-y-2">
                  {ownedSlotItems.map((sItem) => {
                    const sTpl = ITEM_TEMPLATES[sItem.templateId];
                    if (!sTpl) return null;
                    const allowed = canHeroUseExclusiveItem(hero.id, sTpl.id);
                    const ownerId = equippedOwnerMap.get(sItem.instanceId);
                    const isEquippedHere = ownerId === hero.id;
                    return (
                      <div key={sItem.instanceId} className="rounded-lg border border-[#4A3829] bg-[#1A130E] p-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <ItemArt src={sTpl.imageUrl} slot={equippingSlot} weaponType={sTpl.weaponType} name={sTpl.name} rarity={sTpl.rarity} size="sm" />
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold truncate" style={{ color: RARITY_COLORS[sTpl.rarity] }}>
                              {sTpl.name}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!allowed && !isEquippedHere}
                          onClick={() => {
                            onEquipItem(hero.id, equippingSlot, isEquippedHere ? undefined : sItem.instanceId);
                            if (!isEquippedHere) setEquippingSlot(null);
                          }}
                          className="px-3 py-1 rounded bg-[#C99C4A] text-[#1A120A] text-xs font-extrabold disabled:opacity-45 cursor-pointer"
                        >
                          {isEquippedHere ? '해제' : '장착'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Troop Manage Modal */}
      {showTroopManageModal && (() => {
        const unlockedRegiments = SPECIAL_REGIMENTS.filter((r) => getSpecialRegimentState(r.id, specialRegiments).unlocked);
        return (
          <div className="fixed inset-0 z-[105] bg-black/75 flex items-center justify-center p-2 @sm:p-4" onClick={() => setShowTroopManageModal(false)}>
            <div data-testid="hero-troop-manage-modal" className="w-full max-w-2xl max-h-[90%] flex flex-col rounded-lg bg-[#241B14] border-2 border-[#8F7043] shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="shrink-0 px-4 py-2.5 bg-[#2D2016] border-b border-[#6E5333] flex items-center justify-between">
                <span className="text-sm font-extrabold text-[#F5D689]">{tpl.name} · 병종 관리</span>
                <button type="button" onClick={() => setShowTroopManageModal(false)} className="text-[#C8B18B] cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
                <div className="rounded border border-[#8E6D3B]/75 bg-[#1B130B] px-2.5 py-1.5 text-[11px] text-[#F5D689]">
                  모든 장수(명장 포함)는 처음부터 병종을 자유 선택할 수 없으며, <strong>구매·제작·조건부 달성</strong>으로 해금한 병종만 착용할 수 있습니다. (단독 전승 장수 1명 규칙 적용)
                </div>
                {unlockedRegiments.length === 0 && (
                  <div className="rounded border border-[#4A3828] bg-[#16100B] px-3 py-2 text-[11px] text-[#B9A78A]">
                    아직 해금된 특수 병종이 없습니다. [병영]에서 은화·교본 구매 또는 선행 조건을 달성해 획득하세요.
                  </div>
                )}
                <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2">
                  {unlockedRegiments.map((reg) => {
                    const st = getSpecialRegimentState(reg.id, specialRegiments);
                    const isAssignedHere = st.assignedHeroId === hero.id;
                    return (
                      <div key={reg.id} data-testid={`hero-regiment-option-${reg.id}`} className="rounded border border-[#4A3828] bg-[#1F1711] p-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <SmartImg src={reg.imageUrl} alt={reg.name} onClick={() => inspectRegiment(reg.id)} className="w-10 h-10 rounded object-cover cursor-pointer" />
                          <span className="text-xs font-bold text-[#F5E6C8] truncate">{reg.name} Lv.{st.level}</span>
                        </div>
                        {onAssignRegiment && (
                          <button type="button" onClick={() => onAssignRegiment(reg.id, isAssignedHere ? undefined : hero.id)} className="px-2.5 py-1 rounded bg-[#C99C4A] text-[#191109] text-[11px] font-extrabold cursor-pointer">
                            {isAssignedHere ? '해제' : '착용'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 @sm:grid-cols-5 gap-1.5">
                  {Object.values(TROOP_CLASSES).map((c) => {
                    const isCurrent = activeTroopClass === c.id;
                    const isUnlocked = hero.unlockedClasses.includes(c.id);
                    const allowed = canHeroUseExclusiveTroopClass(hero.id, c.id);
                    const canAfford = gold >= c.goldCost && classManuals >= c.manualCost;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        disabled={isCurrent || !allowed || (!isUnlocked && !canAfford)}
                        onClick={() => onChangeOrPromoteClass(hero.id, c.id)}
                        className={`px-2 py-1.5 rounded border text-left text-[11px] font-bold flex flex-col gap-0.5 ${
                          isCurrent ? 'bg-[#362717] border-[#F2CE74] text-[#F5E6C8]' : 'bg-[#211811] border-[#5D4632] text-[#DFD1BC] cursor-pointer disabled:opacity-45'
                        }`}
                      >
                        <span className="truncate">{c.name}</span>
                        <span className="text-[9px] font-mono-num opacity-80">
                          {isCurrent ? '장착 중' : isUnlocked ? '보유' : !allowed ? '전용 불가' : `구매 ${c.goldCost}/${c.manualCost}권`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Flag Manage Modal */}
      {showFlagManageModal && (() => {
        const unlockedFlags = STRATEGIC_FLAGS.filter((f) => getStrategicFlagState(f.id, strategicFlags).unlocked);
        return (
          <div className="fixed inset-0 z-[105] bg-black/75 flex items-center justify-center p-2 @sm:p-4" onClick={() => setShowFlagManageModal(false)}>
            <div data-testid="hero-flag-manage-modal" className="w-full max-w-2xl max-h-[90%] flex flex-col rounded-lg bg-[#241B14] border-2 border-[#8F7043] shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="shrink-0 px-4 py-2.5 bg-[#2D2016] border-b border-[#6E5333] flex items-center justify-between">
                <span className="text-sm font-extrabold text-[#F5D689]">{tpl.name} · 전장 군기 관리</span>
                <button type="button" onClick={() => setShowFlagManageModal(false)} className="text-[#C8B18B] cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto p-3 grid grid-cols-1 @sm:grid-cols-2 gap-2">
                {unlockedFlags.map((flag) => {
                  const st = getStrategicFlagState(flag.id, strategicFlags);
                  const isAssignedHere = st.assignedHeroId === hero.id;
                  return (
                    <div key={flag.id} data-testid={`hero-flag-option-${flag.id}`} className="rounded border border-[#4A3828] bg-[#1F1711] p-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <SmartImg src={flag.imageUrl} alt={flag.name} onClick={() => inspectFlag(flag.id)} className="w-10 h-10 rounded object-cover cursor-pointer" />
                        <span className="text-xs font-bold text-[#F5E6C8] truncate">{flag.name} Lv.{st.level}</span>
                      </div>
                      {onAssignFlag && (
                        <button type="button" onClick={() => onAssignFlag(flag.id, isAssignedHere ? undefined : hero.id)} className="px-2.5 py-1 rounded bg-[#C99C4A] text-[#191109] text-[11px] font-extrabold cursor-pointer">
                          {isAssignedHere ? '해제' : '착용'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* War Art Manage Modal */}
      {showWarArtManageModal && (() => {
        const unlockedArts = WAR_ARTS.filter((a) => getWarArtState(a.id, warArts).unlocked);
        return (
          <div className="fixed inset-0 z-[105] bg-black/75 flex items-center justify-center p-2 @sm:p-4" onClick={() => setShowWarArtManageModal(false)}>
            <div data-testid="hero-war-art-manage-modal" className="w-full max-w-2xl max-h-[90%] flex flex-col rounded-lg bg-[#241B14] border-2 border-[#588F68] shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="shrink-0 px-4 py-2.5 bg-[#13261B] border-b border-[#467755] flex items-center justify-between">
                <span className="text-sm font-extrabold text-[#9CF2C1]">{tpl.name} · 전술 서책 관리</span>
                <button type="button" onClick={() => setShowWarArtManageModal(false)} className="text-[#C8B18B] cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto p-3 grid grid-cols-1 @sm:grid-cols-2 gap-2">
                {unlockedArts.map((art) => {
                  const st = getWarArtState(art.id, warArts);
                  const isAssignedHere = st.assignedHeroId === hero.id;
                  return (
                    <div key={art.id} className="rounded border border-[#4A3828] bg-[#1F1711] p-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <SmartImg src={art.imageUrl} alt={art.name} onClick={() => inspectWarArt(art.id)} className="w-10 h-10 rounded object-cover cursor-pointer" />
                        <span className="text-xs font-bold text-[#9CF2C1] truncate">{art.name} Lv.{st.level}</span>
                      </div>
                      {onAssignWarArt && (
                        <button type="button" onClick={() => onAssignWarArt(art.id, isAssignedHere ? undefined : hero.id)} className="px-2.5 py-1 rounded bg-[#6AD19E] text-[#0B1C13] text-[11px] font-extrabold cursor-pointer">
                          {isAssignedHere ? '해제' : '전수'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Command Seal Manage Modal */}
      {showCommandSealManageModal && (() => {
        const unlockedSeals = COMMAND_SEALS.filter((s) => getCommandSealState(s.id, commandSeals).unlocked);
        return (
          <div className="fixed inset-0 z-[105] bg-black/75 flex items-center justify-center p-2 @sm:p-4" onClick={() => setShowCommandSealManageModal(false)}>
            <div data-testid="hero-command-seal-manage-modal" className="w-full max-w-2xl max-h-[90%] flex flex-col rounded-lg bg-[#241B14] border-2 border-[#D4A853] shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="shrink-0 px-4 py-2.5 bg-[#2D2016] border-b border-[#6E5333] flex items-center justify-between">
                <span className="text-sm font-extrabold text-[#F5D689]">{tpl.name} · 군령 도작 관리</span>
                <button type="button" onClick={() => setShowCommandSealManageModal(false)} className="text-[#C8B18B] cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto p-3 grid grid-cols-1 @sm:grid-cols-2 gap-2">
                {unlockedSeals.map((seal) => {
                  const st = getCommandSealState(seal.id, commandSeals);
                  const isAssignedHere = st.assignedHeroId === hero.id;
                  return (
                    <div key={seal.id} className="rounded border border-[#4A3828] bg-[#1F1711] p-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <SmartImg src={seal.imageUrl} alt={seal.name} onClick={() => inspectCommandSeal(seal.id)} className="w-10 h-10 rounded object-cover cursor-pointer" />
                        <span className="text-xs font-bold text-[#F5E6C8] truncate">{seal.name} Lv.{st.level}</span>
                      </div>
                      {onAssignCommandSeal && (
                        <button type="button" onClick={() => onAssignCommandSeal(seal.id, isAssignedHere ? undefined : hero.id)} className="px-2.5 py-1 rounded bg-[#D4A853] text-[#191109] text-[11px] font-extrabold cursor-pointer">
                          {isAssignedHere ? '해제' : '수여'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {treasureDetailTpl && (
        <TreasureDetailModal
          template={treasureDetailTpl}
          ownedCount={inventory.filter((i) => i.templateId === treasureDetailTpl.id).length}
          onInspectSkill={(skillId) => setTreasureSkillState({ template: treasureDetailTpl, skillId })}
          onClose={() => setTreasureDetailTpl(null)}
          compact={compact}
        />
      )}

      {treasureSkillState && (
        <TreasureSkillModal
          template={treasureSkillState.template}
          initialSkillId={treasureSkillState.skillId}
          onClose={() => setTreasureSkillState(null)}
          compact={compact}
        />
      )}

      {/* Skill Preview Modal (SKILL_AND_RANK) */}
      {showSkillPreviewModal && masterEligible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 @xl:p-4">
          <div className="w-full max-w-2xl max-h-[92%] flex flex-col rounded-lg bg-[#241A12] border-2 border-[#9A7A49] shadow-2xl overflow-hidden">
            <div className="shrink-0 px-4 py-2.5 bg-[#2D2016] border-b border-[#7C603A] flex items-center justify-between">
              <span className="text-sm font-bold text-[#F5D689]">명장 스킬 레벨 미리보기</span>
              <button type="button" onClick={() => setShowSkillPreviewModal(false)} className="text-[#D4B88A] cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#3D2E21] px-2">
              {Array.from({ length: 10 }, (_, idx) => (skillPreviewPage - 1) * 10 + 2 + idx)
                .filter((lv) => lv <= GONGSUNZAN_MAX_SKILL_LEVEL)
                .map((lv) => {
                  const row = getMasterSkillLevelDef(hero.id, lv);
                  return (
                    <div key={lv} className="grid grid-cols-[64px_74px_1fr] items-center gap-2 py-2 px-2 text-xs">
                      <span className="font-mono-num font-bold text-[#4BE07A]">LV.{row.level}</span>
                      <span className="font-mono-num text-[#F5ECD9]">비결 {row.bookCost}</span>
                      <span className="text-[#EDE1CB]">
                        비적응 {row.nonAdaptivePct.toFixed(1)}% / 적응 {row.adaptivePct.toFixed(1)}%
                      </span>
                    </div>
                  );
                })}
            </div>
            <div className="shrink-0 px-4 py-2 bg-[#1B130D] border-t border-[#5B4532] flex items-center justify-between text-xs">
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => setSkillPreviewPage(1)} disabled={skillPreviewPage <= 1} className="p-1 border border-[#5B4532] rounded disabled:opacity-35 cursor-pointer"><ChevronsLeft className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => setSkillPreviewPage((p) => Math.max(1, p - 1))} disabled={skillPreviewPage <= 1} className="p-1 border border-[#5B4532] rounded disabled:opacity-35 cursor-pointer"><ChevronLeft className="w-3.5 h-3.5" /></button>
                <span className="px-2 font-mono-num">{skillPreviewPage} / 9</span>
                <button type="button" onClick={() => setSkillPreviewPage((p) => Math.min(9, p + 1))} disabled={skillPreviewPage >= 9} className="p-1 border border-[#5B4532] rounded disabled:opacity-35 cursor-pointer"><ChevronRight className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => setSkillPreviewPage(9)} disabled={skillPreviewPage >= 9} className="p-1 border border-[#5B4532] rounded disabled:opacity-35 cursor-pointer"><ChevronsRight className="w-3.5 h-3.5" /></button>
              </div>
              <button type="button" onClick={() => setSkillPreviewPage(9)} className="px-3 py-1 rounded border border-[#9A7A49] bg-[#36281C] font-bold text-[#F5D689] cursor-pointer">만</button>
            </div>
          </div>
        </div>
      )}

      {/* Rank Preview Modal (SKILL_AND_RANK 1..8) */}
      {showRankPreviewModal && masterEligible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 @xl:p-4">
          <div className="w-full max-w-3xl max-h-[92%] flex flex-col rounded-lg bg-[#241A12] border-2 border-[#9A7A49] shadow-2xl overflow-hidden">
            <div className="shrink-0 px-4 py-2.5 bg-[#2D2016] border-b border-[#7C603A] flex items-center justify-between">
              <span className="text-sm font-bold text-[#F5D689]">승급 미리보기</span>
              <button type="button" onClick={() => setShowRankPreviewModal(false)} className="text-[#D4B88A] cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#473626] px-3">
              {masterRanks.map((rk) => (
                <div key={rk.rank} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <span className="font-bold text-[#F5D689] shrink-0">{rk.badgeLabel}</span>
                  <span className="text-[#EDE1CB] flex-1">{rk.traitDescription}</span>
                  <span className="font-mono-num text-[#4BE07A] shrink-0">LV.{rk.nextSkillCap}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showCompareModal && (
        <HeroCompareModal
          heroes={heroes}
          initialLeftId={hero.id}
          roster={roster}
          inventory={inventory}
          buildings={buildings}
          bonds={bonds}
          formationId={formationId}
          formationLevels={formationLevels}
          formationSlots={formationSlots}
          specialRegiments={specialRegiments}
          strategicFlags={strategicFlags}
          warArts={warArts}
          commandSeals={commandSeals}
          masterEmblems={masterEmblems}
          specialTalismans={specialTalismans}
          sacredRelics={sacredRelics}
          masterTreasures={masterTreasures}
          equippedMasterTreasures={equippedMasterTreasures}
          horses={horses}
          citadelGovernance={citadelGovernance}
          rpgTraitLevels={rpgTraitLevels}
          heroStatShopLevels={heroStatShopLevels}
          familyUnionBonuses={familyUnionBonuses}
          onSelectHeroInRoster={handleSelectHero}
          onClose={() => setShowCompareModal(false)}
        />
      )}
    </div>
  );
};

export const HeroRosterView: React.FC<HeroRosterViewProps> = (props) => {
  if (Object.keys(props.roster).length === 0) return null;
  return <HeroRosterViewInner {...props} />;
};

