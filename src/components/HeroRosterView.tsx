import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Sparkles,
  Swords,
  Shield,
  Compass,
  Flag,
  Users,
  Layers,
  Wand2,
  X,
  Crown,
  Scroll,
  ArrowLeft,
  ArrowRight,
  Flame,
  ChevronLeft,
  ChevronRight,
  Search,
  RotateCcw,
  ChevronsLeft,
  ChevronsRight,
  Dices,
  Star,
  Plus,
  ShoppingBag,
  Feather,
  Gem,
  Award,
  Hammer,
  Target,
  Lock,
  Unlock,
} from 'lucide-react';
import {
  ELEMENT_INFO,
  FORMATIONS,
  GONGSUNZAN_BASE_MASTER_TRAIT,
  GONGSUNZAN_BIOGRAPHY,
  GONGSUNZAN_MASTER_RANKS,
  GONGSUNZAN_MASTER_SKILL_META,
  HERO_PRIMARY_RIVAL,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  MASTER_TREASURE_MATERIALS,
  MASTER_TREASURE_PREVIEWS,
  MASTER_TREASURE_SLOT_DEFS,
  MILITARY_BOOK_DROPS,
  ORB_DEFS,
  ORB_GRADES,
  ORB_STAT_BONUS_CAP,
  SKILLS,
  TRAITS,
  TROOP_CLASSES,
  TROOP_FAMILY_NAMES,
  getGongsunSkillLevelDef,
  isMasterEligibleHero,
} from '../data/gameData';
import {
  HERO_NURTURE_SKILL_SETS,
  MAX_NURTURE_SKILLS,
  MAX_TRAINING_SKILLS,
} from '../data/skillExpansionData';
import { SPECIAL_REGIMENTS } from '../data/specialRegiments';
import { STRATEGIC_FLAGS } from '../data/strategicFlags';
import { WAR_ARTS } from '../data/warArts';
import { COMMAND_SEALS } from '../data/commandSeals';
import {
  BondState,
  BuildingId,
  CommandSealState,
  CoreStats,
  Faction,
  FormationId,
  FormationPreset,
  FormationSlot,
  HeroConstellationPath,
  HeroInstance,
  HeroPromotionTier,
  HorseInstance,
  InventoryItem,
  ItemSlot,
  ItemTemplate,
  MasterTreasureInstance,
  MasterTreasureMaterialId,
  MasterTreasureSlotId,
  MilitaryBookGrade,
  OrbBag,
  OrbGrade,
  SkillDef,
  SpecialRegimentState,
  StrategicFlagState,
  TroopClassId,
  WarArtState,
} from '../types/game';
import {
  BOOK_EXP_PER_GAIN,
  CONSTELLATION_PATH_DEFS,
  CitadelGovernanceOptions,
  GONGSUNZAN_MAX_RANK,
  GONGSUNZAN_MAX_SKILL_LEVEL,
  MAX_CONSTELLATION_RANK,
  MAX_ELEMENT_LEVEL,
  MAX_EQUIPPED_SKILLS,
  MAX_FORMATION_LEVEL,
  calculateHeroCoreAndDerived,
  canHeroUseExclusiveItem,
  canHeroUseExclusiveTroopClass,
  evaluateLegionResonance,
  HORSE_GRADE_META,
  HORSE_SKILL_MAP,
  MAX_HOOF_LEVEL,
  MAX_ITEM_UPGRADE_LEVEL,
  evaluateCollections,
  evaluateMasterTreasureLoadout,
  getCommandSealState,
  getConstellationUpgradeCost,
  getElementMasteryBonusPct,
  getElementTrainCost,
  getFormationGradeDef,
  getFormationUpgradeCost,
  getGongsunFastUpgradePlan,
  getGongsunMasterDerivedBonuses,
  getGongsunMasterRank,
  getGongsunMasterSkillLevel,
  getGongsunSkillCap,
  getGongsunSkillUpgradeCost,
  getHeroActiveTroopClass,
  getHeroAffectionCap,
  getHeroArmorSkillIds,
  getHeroAssignedCommandSeal,
  getHeroAssignedHorse,
  getHeroAssignedSpecialRegiment,
  getHeroAssignedStrategicFlag,
  getHeroAssignedWarArt,
  getHeroBaseTrainedStats,
  getHeroConstellationBonuses,
  getHeroNurtureSkillIds,
  getNurtureSkillUnlockRequirement,
  getMasterTreasureEffectiveStats,
  getStrategicFlagState,
  getHeroEquippedArmor,
  getHeroEquippedTreasure,
  getHeroEquippedWeapon,
  getHeroHorseBonuses,
  getHeroOrbBonusStats,
  getHeroTreasureSkillIds,
  getHeroSpecialRegimentSkillIds,
  getHeroWeaponSkillIds,
  getSpecialRegimentState,
  getWarArtState,
  getItemStatsWithUpgrade,
  getItemUpgradeCost,
  getNextGongsunMasterRankDef,
  getNextPromotionCost,
  getPromotionLabel,
  getSkillDisplayName,
  getSkillEffectiveSpCost,
  getSkillGrade,
  getSkillGradeBadgeLabel,
  getSkillGradeColor,
  getSkillLevelBadgeText,
  getSkillLevelSystem,
  getSkillPowerMultiplier,
  getSkillPromoteCost,
  getSkillScalingTable,
  getSquadSynergySummary,
  hasSkillLevelSystem,
  normalizeOrbBag,
} from '../utils/combatMath';
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { OrbArt } from './OrbArt';
import { TROOP_ART_BY_CLASS } from './TroopArt';
import { PromotionTierBadge } from './PromotionTierBadge';
import { TreasureDetailModal, TreasureSkillModal } from './TreasureModals';

interface HeroRosterViewProps {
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
  horses?: HorseInstance[];
  citadelGovernance?: CitadelGovernanceOptions;
  formationPresets?: Record<number, FormationPreset>;
  compact?: boolean;
  onChangeOrPromoteClass: (heroId: string, classId: TroopClassId) => void;
  onPromoteHero: (heroId: string, useSeals?: boolean) => void;
  onEquipItem: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  onUpgradeItem?: (instanceId: string) => { ok: boolean; message: string };
  onSaveFormationPreset?: (slotIdx: 0 | 1 | 2) => string;
  onLoadFormationPreset?: (slotIdx: 0 | 1 | 2) => string;
  onTrainElement: (heroId: string) => void;
  onToggleSkill: (heroId: string, skillId: string) => void;
  onToggleNurtureSkill?: (heroId: string, skillId: string) => void;
  onUnlockNurtureSkillEarly?: (heroId: string, skillId: string) => { ok: boolean; message: string };
  onToggleTrainingSkill?: (heroId: string, skillId: string) => void;
  onUpgradeSkill: (heroId: string, skillId: string) => void;
  onAwakenTrait: (heroId: string, traitId: string) => void;
  onChangeFormation: (id: FormationId) => void;
  onChangeHeroFormation: (heroId: string, id: FormationId) => void;
  onAssignSlot: (heroId: string, row: 'FRONT' | 'BACK', lane: number) => void;
  onRemoveFromFormation: (heroId: string) => void;
  onAutoFillFormation: () => void;
  onUpgradeFormationDoctrine: (id: FormationId) => void;
  onUpgradeGongsunSkill?: (mode: 'ONE' | 'FAST') => string;
  onPromoteGongsunRank?: () => string;
  onResetGongsunMaster?: () => string;
  onConsumeMilitaryBook?: (heroId: string, grade: MilitaryBookGrade) => string;
  orbBag?: OrbBag;
  onUseOrbOnHero?: (
    heroId: string,
    grade: OrbGrade,
    stat: keyof CoreStats
  ) => { ok: boolean; gain: number; reason?: string };
  onAssignRegiment?: (regimentId: string, heroId: string | undefined) => { ok: boolean; reason?: string };
  onAssignFlag?: (flagId: string, heroId: string | undefined) => { ok: boolean; reason?: string };
  onAssignWarArt?: (artId: string, heroId: string | undefined) => { ok: boolean; reason?: string };
  onAssignCommandSeal?: (sealId: string, heroId: string | undefined) => { ok: boolean; reason?: string };
  onOpenTroopHall?: () => void;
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
}

type MainTab = 'ABILITY' | 'TREASURE' | 'MASTER' | 'BOOK';
type AbilitySubTab = 'BASIC' | 'TRAIT' | 'SKILL' | 'FORMATION';
type MasterSubView = 'SKILL' | 'RANK' | 'TREASURE';

const RARITY_COLORS: Record<string, string> = {
  COMMON: '#B8B0A2',
  RARE: '#66A6E3',
  EPIC: '#BA85E8',
  LEGENDARY: '#E5BC66',
  MYTHIC: '#FF6B4A',
};

const RARITY_KO: Record<string, string> = {
  COMMON: '일반',
  RARE: '희귀',
  EPIC: '영웅',
  LEGENDARY: '전설',
  MYTHIC: '신화',
};

const SKILL_TYPE_KO: Record<SkillDef['type'], string> = {
  PHYSICAL: '물리 필살',
  STRATAGEM: '오행 책략',
  HEAL: '치유 · 회복',
  SUPPORT: '전술 지원',
};

const TIER_COLORS: Record<HeroPromotionTier, string> = {
  0: '#B8AFA0',
  1: '#63B3ED',
  2: '#B589F2',
  3: '#E2B75B',
  4: '#F5B041',
  5: '#FF6B4A',
};

const FACTION_BADGE: Record<Faction, { label: string; bg: string; border: string; text: string }> = {
  SHU: { label: '촉', bg: '#215B34', border: '#54B974', text: '#E7FFF0' },
  WEI: { label: '위', bg: '#1E467A', border: '#569BE8', text: '#EBF5FF' },
  WU: { label: '오', bg: '#7E2424', border: '#DF6458', text: '#FFECEB' },
  WARLORD: { label: '군', bg: '#6E5120', border: '#DFB658', text: '#FFF5DA' },
};

const FORMATION_ORDER: FormationId[] = [
  'PURSUIT',
  'SQUARE',
  'FISH',
  'ANHANG',
  'CRANE',
  'SNAKE',
  'ARROW',
  'CRESCENT',
];

const FORMATION_SHORT_NAME: Record<FormationId, { label: string; glyph: string }> = {
  PURSUIT: { label: '추행', glyph: '▲' },
  SQUARE: { label: '방원', glyph: '◯' },
  FISH: { label: '어린', glyph: '︽' },
  ANHANG: { label: '안행', glyph: '∨' },
  CRANE: { label: '학익', glyph: 'Ψ' },
  SNAKE: { label: '장사', glyph: '§' },
  ARROW: { label: '봉시', glyph: '⬆' },
  CRESCENT: { label: '언월', glyph: '☽' },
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

interface TreasureSlotMeta {
  slot: ItemSlot;
  label: string;
  subtitle: string;
  emptyHint: string;
}

const TREASURE_SLOT_TOP_ROW: TreasureSlotMeta[] = [
  {
    slot: 'HELMET',
    label: '투구',
    subtitle: '두부 보호',
    emptyHint: '피격·치명타 피해를 경감하고 상태이상 저항을 높입니다.',
  },
  {
    slot: 'GAUNTLET',
    label: '장갑',
    subtitle: '완갑 · 악력',
    emptyHint: '방어 관통·치명타·반격·흡혈 등 공격 특화 효과를 부여합니다.',
  },
  {
    slot: 'RING',
    label: '반지',
    subtitle: '옥지환 · 인장',
    emptyHint: '회피·명중·책략 저항과 부대 능력치를 두루 강화합니다.',
  },
];

const TREASURE_SLOT_BOTTOM_ROW: TreasureSlotMeta[] = [
  {
    slot: 'WEAPON',
    label: '무기',
    subtitle: '근접 · 원거리 · 지력',
    emptyHint: '명품 병기를 장착해 주력 화력과 보물 스킬을 개방합니다.',
  },
  {
    slot: 'ARMOR',
    label: '방어구',
    subtitle: '중갑 · 경갑 · 도포',
    emptyHint: '중갑·경갑·도포·방패갑을 착용해 피격 경감과 호신술을 얻습니다.',
  },
  {
    slot: 'BOOK',
    label: '서적',
    subtitle: '병서 · 의서',
    emptyHint: '책략·치유 위력과 턴당 기력(SP) 회복을 대폭 강화합니다.',
  },
  {
    slot: 'SHIP',
    label: '배',
    subtitle: '전선 · 수군',
    emptyHint: '여울(강가) 이동 비용을 1로 고정하고 수전 공방을 강화합니다.',
  },
  {
    slot: 'HORSE',
    label: '전마',
    subtitle: '탈것 · 명마',
    emptyHint: '이동력을 높이고 험지 돌파와 평지 돌격 위력을 강화합니다.',
  },
];

const ALL_TREASURE_SLOT_METAS: TreasureSlotMeta[] = [
  ...TREASURE_SLOT_TOP_ROW,
  ...TREASURE_SLOT_BOTTOM_ROW,
];

const SlotSilhouetteIcon: React.FC<{ slot: ItemSlot }> = ({ slot }) => {
  switch (slot) {
    case 'TROOP':
    case 'FLAG':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10 @sm:w-12 @sm:h-12 text-[#5E4936]/55" fill="currentColor" aria-hidden="true">
          <path d="M16 11 H20 V54 H16 Z" />
          <path d="M21 13 L49 20 L43 29 L48 38 L21 37 Z" />
          <path d="M13 51 H24 V55 H13 Z" opacity="0.8" />
        </svg>
      );
    case 'RING':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10 @sm:w-12 @sm:h-12 text-[#5E4936]/55" fill="currentColor" aria-hidden="true">
          <path d="M32 10 L40 18 L32 25 L24 18 Z" opacity="0.9" />
          <path d="M32 23 C21 23 14 31 14 40 C14 49 21 55 32 55 C43 55 50 49 50 40 C50 31 43 23 32 23 Z M32 29 C39 29 44 34 44 40 C44 46 39 49 32 49 C25 49 20 46 20 40 C20 34 25 29 32 29 Z" />
        </svg>
      );
    case 'SHIP':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10 @sm:w-12 @sm:h-12 text-[#5E4936]/55" fill="currentColor" aria-hidden="true">
          <path d="M31 11 H34 V38 H31 Z" />
          <path d="M34 13 L50 23 L34 34 Z" />
          <path d="M18 19 L30 24 L30 35 L16 35 Z" opacity="0.85" />
          <path d="M11 39 H53 L45 50 H19 Z" />
        </svg>
      );
    case 'WEAPON':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10 @sm:w-12 @sm:h-12 text-[#5E4936]/55" fill="currentColor" aria-hidden="true">
          <path d="M46 11 L52 17 L25 43 L19 37 Z" />
          <path d="M15 41 L23 49 L19 52 L12 45 Z" />
          <path d="M18 11 L12 17 L39 43 L45 37 Z" />
          <path d="M49 41 L41 49 L45 52 L52 45 Z" />
        </svg>
      );
    case 'ARMOR':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10 @sm:w-12 @sm:h-12 text-[#5E4936]/55" fill="currentColor" aria-hidden="true">
          <path d="M29 10 C22 10 19 16 23 20 L31 18 Z" opacity="0.8" />
          <path d="M35 10 C42 10 45 16 41 20 L33 18 Z" opacity="0.8" />
          <path d="M18 22 L26 18 L32 23 L38 18 L46 22 L50 32 L44 35 L43 52 H21 L20 35 L14 32 Z" />
        </svg>
      );
    case 'HELMET':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10 @sm:w-12 @sm:h-12 text-[#5E4936]/55" fill="currentColor" aria-hidden="true">
          <path d="M32 10 C38 10 42 15 40 20 L24 20 C22 15 26 10 32 10 Z" opacity="0.85" />
          <path d="M16 36 C16 24 23 18 32 18 C41 18 48 24 48 36 L51 48 L40 50 L38 40 H26 L24 50 L13 48 Z" />
        </svg>
      );
    case 'GAUNTLET':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10 @sm:w-12 @sm:h-12 text-[#5E4936]/55" fill="currentColor" aria-hidden="true">
          <path d="M20 51 L21 31 L16 25 L20 15 L26 14 L28 23 L32 13 L38 14 L38 24 L43 17 L48 20 L45 34 L43 51 Z" />
        </svg>
      );
    case 'BOOK':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10 @sm:w-12 @sm:h-12 text-[#5E4936]/55" fill="currentColor" aria-hidden="true">
          <path d="M14 22 L40 12 L52 24 L26 36 Z" opacity="0.85" />
          <path d="M13 26 L26 38 L52 27 V43 L26 54 L13 42 Z" />
        </svg>
      );
    case 'HORSE':
      return (
        <svg viewBox="0 0 64 64" className="w-10 h-10 @sm:w-12 @sm:h-12 text-[#5E4936]/55" fill="currentColor" aria-hidden="true">
          <path d="M17 50 L21 32 L15 28 L23 15 L31 18 L39 12 L42 22 L50 27 L44 35 L37 34 L39 50 Z" />
        </svg>
      );
  }
};

export const HeroRosterView: React.FC<HeroRosterViewProps> = ({
  roster,
  inventory,
  buildings,
  bonds,
  formationId,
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
  formationPresets,
  compact = false,
  onChangeOrPromoteClass,
  onPromoteHero,
  onEquipItem,
  onUpgradeItem,
  onSaveFormationPreset,
  onLoadFormationPreset,
  onTrainElement,
  onToggleSkill,
  onToggleNurtureSkill,
  onUnlockNurtureSkillEarly,
  onToggleTrainingSkill,
  onUpgradeSkill,
  onAwakenTrait,
  onChangeHeroFormation,
  onAssignSlot,
  onRemoveFromFormation,
  onAutoFillFormation,
  onUpgradeFormationDoctrine,
  onUpgradeGongsunSkill,
  onPromoteGongsunRank,
  onResetGongsunMaster,
  onConsumeMilitaryBook,
  orbBag,
  onUseOrbOnHero,
  onAssignRegiment,
  onAssignFlag,
  onAssignWarArt,
  onAssignCommandSeal,
  onOpenTroopHall,
  onOpenFlagHall,
  onOpenWarArtHall,
  onOpenCommandSealHall,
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
}) => {
  const heroes = useMemo(() => Object.values(roster), [roster]);
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroes[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<MainTab>('ABILITY');
  const [abilitySubTab, setAbilitySubTab] = useState<AbilitySubTab>('BASIC');
  const [masterSubView, setMasterSubView] = useState<MasterSubView>('SKILL');
  const [selectedOrbStat, setSelectedOrbStat] = useState<keyof CoreStats>('str');
  const [orbFeedback, setOrbFeedback] = useState<string | null>(null);
  const [showSkillPreviewModal, setShowSkillPreviewModal] = useState(false);
  const [skillPreviewPage, setSkillPreviewPage] = useState<number>(1);
  const [showRankPreviewModal, setShowRankPreviewModal] = useState(false);
  const [skillModalId, setSkillModalId] = useState<string | null>(null);
  const [showSquadModal, setShowSquadModal] = useState(false);
  const [presetFeedback, setPresetFeedback] = useState<string | null>(null);
  const [pickingSlotCoord, setPickingSlotCoord] = useState<{ row: 'FRONT' | 'BACK'; lane: number } | null>(null);
  const [showBioModal, setShowBioModal] = useState(false);
  const [showExpInfo, setShowExpInfo] = useState(false);
  const [masterFeedback, setMasterFeedback] = useState<string | null>(null);
  const [bookFeedback, setBookFeedback] = useState<string | null>(null);
  const [equipForgeFeedback, setEquipForgeFeedback] = useState<string | null>(null);
  const [failedPortraitSrc, setFailedPortraitSrc] = useState<string | null>(null);
  const [equippingSlot, setEquippingSlot] = useState<ItemSlot | null>(null);
  const [showTroopManageModal, setShowTroopManageModal] = useState(false);
  const [showFlagManageModal, setShowFlagManageModal] = useState(false);
  const [showWarArtManageModal, setShowWarArtManageModal] = useState(false);
  const [showCommandSealManageModal, setShowCommandSealManageModal] = useState(false);
  const [constellationFeedback, setConstellationFeedback] = useState<string | null>(null);
  const [nurtureFeedback, setNurtureFeedback] = useState<string | null>(null);
  const [treasureDetailTpl, setTreasureDetailTpl] = useState<ItemTemplate | null>(null);
  const [treasureSkillState, setTreasureSkillState] = useState<{
    template: ItemTemplate;
    skillId?: string;
  } | null>(null);
  const [justPromotedHeroId, setJustPromotedHeroId] = useState<string | null>(null);
  const normalizedOrbBag = useMemo(() => normalizeOrbBag(orbBag), [orbBag]);
  const totalOrbsOwned = useMemo(
    () => ORB_GRADES.reduce((acc, g) => acc + normalizedOrbBag[g], 0),
    [normalizedOrbBag]
  );

  useEffect(() => {
    setOrbFeedback(null);
    setConstellationFeedback(null);
    setNurtureFeedback(null);
  }, [selectedHeroId]);

  useEffect(() => {
    if (!justPromotedHeroId) return;
    const timer = window.setTimeout(() => setJustPromotedHeroId(null), 900);
    return () => window.clearTimeout(timer);
  }, [justPromotedHeroId]);

  const hero = roster[selectedHeroId] ?? heroes[0];
  const colEval = useMemo(() => evaluateCollections(roster, inventory), [roster, inventory]);

  if (!hero) return null;

  const currentIndex = Math.max(0, heroes.findIndex((h) => h.id === hero.id));
  const tpl = HERO_TEMPLATES[hero.id];
  const factionMeta = FACTION_BADGE[tpl.faction];
  const activeTroopClass = getHeroActiveTroopClass(hero, inventory);
  const cls = TROOP_CLASSES[activeTroopClass];
  const elem = ELEMENT_INFO[tpl.element];
  const elemLv = hero.elementLevel ?? 1;
  const elemBonusPct = getElementMasteryBonusPct(elemLv);
  const elemCost = getElementTrainCost(elemLv);

  const promoTier: HeroPromotionTier = hero.promotionTier ?? 0;
  const mats = heroMaterials[hero.id] ?? 0;
  const nextPromoCost = getNextPromotionCost(promoTier);
  const canPromoteMat =
    nextPromoCost !== null && mats >= nextPromoCost.materialCost && gold >= nextPromoCost.goldCost;
  const canPromoteSeal =
    nextPromoCost !== null && promotionSeals >= nextPromoCost.sealCost && gold >= nextPromoCost.goldCost;

  const heroFormId: FormationId = hero.formationId ?? formationId;
  const docLv = formationLevels?.[heroFormId] ?? 1;
  const heroSlot = formationSlots.find((s) => s.heroId === hero.id);
  const deployedIds = formationSlots.map((s) => s.heroId);

  const { core, castleBuffs, rivalSynergy } = calculateHeroCoreAndDerived(
    hero,
    inventory,
    buildings,
    {
      formationId: heroFormId,
      formationLevel: docLv,
      row: heroSlot?.row ?? cls.recommendedRow,
      collectionBonuses: colEval.bonuses,
      roster,
      bonds,
      deployedIds,
      specialRegiments,
      strategicFlags,
      warArts,
      commandSeals,
      masterTreasures,
      equippedMasterTreasures,
      horses,
      citadelGovernance,
    }
  );
  const masterLoadout = useMemo(
    () => evaluateMasterTreasureLoadout(masterTreasures, equippedMasterTreasures),
    [masterTreasures, equippedMasterTreasures]
  );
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
  const legionResonance = useMemo(
    () =>
      evaluateLegionResonance({
        heroId: hero.id,
        specialRegiments,
        strategicFlags,
        warArts,
        commandSeals,
      }),
    [hero.id, specialRegiments, strategicFlags, warArts, commandSeals]
  );
  const constellationPath: HeroConstellationPath = hero.constellation?.path ?? 'POJUN';
  const constellationRank = hero.constellation?.rank ?? 0;
  const constellationBonuses = useMemo(
    () => getHeroConstellationBonuses(hero),
    [hero]
  );
  const constellationCost =
    constellationRank < MAX_CONSTELLATION_RANK
      ? getConstellationUpgradeCost(constellationRank + 1)
      : null;
  const assignedHorse = useMemo(
    () => getHeroAssignedHorse(hero.id, horses),
    [hero.id, horses]
  );
  const assignedHorseBonuses = useMemo(
    () => getHeroHorseBonuses(assignedHorse),
    [assignedHorse]
  );

  const bookExpCur = hero.bookExp ?? 0;
  const bookExpPct = Math.min(100, Math.round((bookExpCur / BOOK_EXP_PER_GAIN) * 100));
  const heroFormGrade = getFormationGradeDef(docLv);

  const equippedOwnerMap = new Map<string, string>();
  for (const h of heroes) {
    for (const instId of Object.values(h.equippedItems)) {
      if (instId) equippedOwnerMap.set(instId, h.id);
    }
  }

  const heroBonds = Object.values(bonds).filter(
    (b) =>
      (b.heroes[0] === hero.id || b.heroes[1] === hero.id) &&
      (b.level >= 1 || b.isHistoricalRival) &&
      roster[b.heroes[0]] &&
      roster[b.heroes[1]]
  );

  const activeSynergies = getSquadSynergySummary(deployedIds);

  const affCap = getHeroAffectionCap(hero.id);
  const affVal = Math.min(affCap, hero.affection ?? 0);
  const trained = getHeroBaseTrainedStats(hero, activeTroopClass);
  const heroOrbBonus = getHeroOrbBonusStats(hero);
  const trainedWithOrbs: CoreStats = {
    str: trained.capped.str + heroOrbBonus.str,
    int: trained.capped.int + heroOrbBonus.int,
    ldr: trained.capped.ldr + heroOrbBonus.ldr,
    agi: trained.capped.agi + heroOrbBonus.agi,
  };
  const masterEligible = isMasterEligibleHero(hero.id);
  const gongsunRank = masterEligible ? getGongsunMasterRank(hero) : 0;
  const gongsunSkillLv = masterEligible ? getGongsunMasterSkillLevel(hero) : 1;
  const gongsunSkillCap = masterEligible ? getGongsunSkillCap(gongsunRank) : 10;
  const gongsunSkillDef = getGongsunSkillLevelDef(gongsunSkillLv);
  const gongsunNextRankDef = masterEligible ? getNextGongsunMasterRankDef(gongsunRank) : null;
  const gongsunBonuses = masterEligible
    ? getGongsunMasterDerivedBonuses(hero, activeTroopClass, trainedWithOrbs)
    : null;
  const gongsunNextBookCost =
    gongsunSkillLv < gongsunSkillCap ? getGongsunSkillUpgradeCost(gongsunSkillLv + 1) : 0;
  const gongsunFastPlan = masterEligible
    ? getGongsunFastUpgradePlan(hero, masterBooks)
    : { levelsGained: 0, targetLevel: gongsunSkillLv, totalBooksCost: 0 };

  const regimentSkillIds = useMemo(
    () => getHeroSpecialRegimentSkillIds(assignedSpecialReg?.def.id, hero.id),
    [assignedSpecialReg?.def.id, hero.id]
  );

  const equippedWeaponTpl = useMemo(
    () => getHeroEquippedWeapon(hero, inventory),
    [hero, inventory]
  );
  const weaponSkillIds = useMemo(
    () => getHeroWeaponSkillIds(equippedWeaponTpl?.id),
    [equippedWeaponTpl?.id]
  );

  const equippedArmorTpl = useMemo(
    () => getHeroEquippedArmor(hero, inventory),
    [hero, inventory]
  );
  const armorSkillIds = useMemo(
    () => getHeroArmorSkillIds(equippedArmorTpl?.id),
    [equippedArmorTpl?.id]
  );

  const extraTreasureSkillIds = useMemo(() => {
    const out: string[] = [];
    for (const eqSlot of ['HELMET', 'GAUNTLET', 'BOOK', 'SHIP', 'HORSE', 'RING', 'FLAG'] as const) {
      const tTpl = getHeroEquippedTreasure(hero, inventory, eqSlot);
      for (const sid of getHeroTreasureSkillIds(tTpl?.id)) {
        if (!out.includes(sid)) out.push(sid);
      }
    }
    return out;
  }, [hero, inventory]);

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

  const allItemSkillIds = useMemo(
    () => allItemSkillEntries.map((e) => e.skillId),
    [allItemSkillEntries]
  );

  const nurtureSkillIds = useMemo(() => getHeroNurtureSkillIds(hero.id), [hero.id]);
  const unlockedNurtureIds = hero.unlockedNurtureSkillIds ?? [];
  const equippedNurtureIds = hero.equippedNurtureSkillIds ?? [];
  const learnedTrainingIds = hero.learnedTrainingSkillIds ?? [];
  const equippedTrainingIds = hero.equippedTrainingSkillIds ?? [];

  const tacticalSkillIds = [
    tpl.signatureSkillId,
    ...(masterEligible ? [GONGSUNZAN_MASTER_SKILL_META.id] : []),
    ...regimentSkillIds,
    ...hero.learnedSkillIds,
  ].filter((id, idx, arr) => Boolean(SKILLS[id]) && arr.indexOf(id) === idx);

  const heroSkillIds = [
    tpl.signatureSkillId,
    ...(masterEligible ? [GONGSUNZAN_MASTER_SKILL_META.id] : []),
    ...regimentSkillIds,
    ...equippedNurtureIds,
    ...hero.equippedSkillIds,
    ...equippedTrainingIds,
    ...allItemSkillIds,
  ].filter((id, idx, arr) => Boolean(SKILLS[id]) && arr.indexOf(id) === idx);

  const inspectedSkill = skillModalId ? SKILLS[skillModalId] : null;
  const primaryRivalMeta = HERO_PRIMARY_RIVAL[hero.id];
  const primaryRivalTpl = primaryRivalMeta ? HERO_TEMPLATES[primaryRivalMeta.rivalId] : undefined;

  const bottomTabs: { id: MainTab; label: string }[] = [
    { id: 'ABILITY', label: '능력' },
    { id: 'TREASURE', label: '보물' },
    ...(masterEligible ? [{ id: 'MASTER' as const, label: '명장' }] : []),
    { id: 'BOOK', label: '병서' },
  ];

  const resolvedActiveTab: MainTab =
    !masterEligible && activeTab === 'MASTER' ? 'ABILITY' : activeTab;

  const handleSelectHero = (hid: string) => {
    setSelectedHeroId(hid);
    if (!isMasterEligibleHero(hid) && activeTab === 'MASTER') {
      setActiveTab('ABILITY');
    }
    setSkillModalId(null);
    setEquippingSlot(null);
    setShowTroopManageModal(false);
    setMasterFeedback(null);
    setBookFeedback(null);
  };

  const handleCycleHero = (dir: -1 | 1) => {
    if (heroes.length <= 1) return;
    const nextIdx = (currentIndex + dir + heroes.length) % heroes.length;
    handleSelectHero(heroes[nextIdx].id);
  };

  const handleSwitchMainTab = (tab: MainTab) => {
    if (tab === 'MASTER' && !masterEligible) return;
    setActiveTab(tab);
  };

  const handleTriggerPromote = (useSeals: boolean) => {
    onPromoteHero(hero.id, useSeals);
    setJustPromotedHeroId(hero.id);
  };

  return (
    <div className="w-full flex-1 min-h-0 h-full @xl:max-h-[750px] flex flex-col">
      {/* Unified Framed "무장 정보" Window (휘하 무장 목록 통합 + 큰 공백 없는 초상화 + 우측 육성 작업창) */}
      <div className="flex-1 min-h-0 h-full rounded-lg bg-gradient-to-b from-[#33261C] via-[#281E16] to-[#1F1711] border-2 border-[#8F7043] shadow-2xl overflow-hidden flex flex-col">
        {/* Top Window Header Bar */}
        <div
          className={`shrink-0 bg-gradient-to-r from-[#241A13] via-[#3E2E20] to-[#241A13] border-b border-[#8F7043]/80 flex items-center justify-between ${
            compact ? 'px-3 py-0.5' : 'px-4 py-1.5 @2xl:py-2'
          }`}
        >
          <span className={`${compact ? 'text-[10px]' : 'text-[11px]'} font-mono-num text-[#B7A68F]`}>
            휘하 {heroes.length}명
          </span>
          <h1 className={`${compact ? 'text-xs' : 'text-sm @2xl:text-base'} font-bold text-[#F3DFB1] tracking-[0.18em]`}>
            무장 정보
          </h1>
          <span className={`${compact ? 'text-[10px]' : 'text-[11px]'} font-mono-num text-[#DFB658]`}>
            {currentIndex + 1} / {heroes.length}
          </span>
        </div>

        {/* 3-Zone Unified Interior: [휘하 무장 목록] | [큰 공백없는 초상화] | [능력/보물/명장/병서] */}
        <div className="flex-1 min-h-0 flex flex-col overflow-y-auto overscroll-contain @xl:flex-row @xl:overflow-hidden">
          {/* INNER LIST: 휘하 무장 목록 (Inside 무장 정보) */}
          <aside
            data-testid="integrated-hero-list"
            className={`shrink-0 w-full ${
              compact ? '@xl:w-[134px]' : '@xl:w-[164px] @2xl:w-[196px]'
            } border-b @xl:border-b-0 @xl:border-r border-[#4B392A] bg-[#19120D] flex flex-col @xl:min-h-0`}
          >
            <div
              className={`shrink-0 flex items-center justify-between border-b border-[#3D2E21] bg-[#221912] ${
                compact ? 'px-2 py-1' : 'px-2.5 py-1.5'
              }`}
            >
              <span className={`${compact ? 'text-[10px]' : 'text-[11px] @2xl:text-xs'} font-bold text-[#EBD39D] tracking-wide`}>
                휘하 무장 목록
              </span>
              <span className="text-[10px] font-mono-num text-[#A89680]">{heroes.length}</span>
            </div>

            <div
              className={`flex flex-row overflow-x-auto no-scrollbar @xl:flex-col @xl:flex-1 @xl:min-h-0 @xl:overflow-y-auto overscroll-contain ${
                compact ? 'p-1.5 gap-1.5 @xl:p-1 @xl:gap-1' : 'p-2 gap-1.5 @xl:p-1.5 @xl:gap-1'
              }`}
            >
              {heroes.map((h) => {
                const ht = HERO_TEMPLATES[h.id];
                const hCls = TROOP_CLASSES[getHeroActiveTroopClass(h, inventory)];
                const hTier = h.promotionTier ?? 0;
                const active = h.id === hero.id;
                const hMasterEligible = isMasterEligibleHero(h.id);
                const hGongsunRank = hMasterEligible ? getGongsunMasterRank(h) : 0;

                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => handleSelectHero(h.id)}
                    aria-pressed={active}
                    className={`shrink-0 w-[132px] @xl:w-full flex items-center ${compact ? 'gap-1 p-1' : 'gap-2 p-1.5'} rounded border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#4B3623] to-[#312317] border-[#D4A853] shadow-sm'
                        : 'bg-[#1F1711] border-[#35281D] hover:border-[#7B5F3C]'
                    }`}
                  >
                    <HeroPortrait
                      src={ht.portraitUrl}
                      name={ht.name}
                      element={ht.element}
                      promotionTier={hTier}
                      gongsunMasterRank={hGongsunRank}
                      size="xs"
                      className={compact ? '!w-6 !h-6' : '!w-8 !h-8'}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 leading-tight">
                        <span className={`${compact ? 'text-[10px]' : 'text-xs'} font-bold text-[#F5ECD9] truncate`}>
                          {ht.name}
                        </span>
                        <PromotionTierBadge tier={hTier} variant="compact" compact={compact} />
                      </div>
                      <div className="text-[10px] text-[#B7A68F] flex items-center justify-between gap-1 mt-0.5 leading-tight">
                        <span className="truncate">
                          {hCls.name} · {FORMATIONS[h.formationId ?? formationId].name.split(' ')[0]}
                        </span>
                        {hMasterEligible && (
                          <span className="font-mono-num font-bold text-[#E5BC66] shrink-0">
                            명장{hGongsunRank > 0 ? ` ${hGongsunRank}` : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* CENTER COLUMN: Large Edge-to-Edge Portrait Showcase */}
          <div
            data-testid="hero-portrait-showcase"
            className={`${
              compact
                ? 'w-full h-[215px] @xl:h-auto @xl:w-[34%] @xl:min-w-[180px] p-1.5 gap-1'
                : 'w-full h-[230px] sm:h-[260px] @xl:h-auto @xl:w-[37%] @xl:min-w-[250px] @xl:max-w-[400px] p-2 @2xl:p-2.5 gap-1.5'
            } shrink-0 flex flex-col justify-between border-b @xl:border-b-0 @xl:border-r border-[#4B392A] bg-gradient-to-b from-[#2B2017] via-[#211811] to-[#17110C] min-h-0 relative overflow-hidden`}
          >
            {(() => {
              const masterBorder = !masterEligible
                ? 'border-[#7A6140]/85 shadow-[0_10px_28px_rgba(0,0,0,0.55)]'
                : gongsunRank >= 7
                ? 'border-[#E05A47] ring-1 ring-[#F5B041]/80 shadow-[0_12px_32px_rgba(224,90,71,0.34)]'
                : gongsunRank >= 4
                ? 'border-[#E5BC66]/90 shadow-[0_10px_28px_rgba(229,188,102,0.28)]'
                : 'border-[#C8844A]/85 shadow-[0_10px_24px_rgba(200,132,74,0.22)]';
              const customTallStyle = getPortraitImgStyle(tpl.portraitUrl, 'tall');

              return (
                <div
                  data-testid="hero-portrait-card"
                  className={`group/showcase relative flex-1 min-h-0 w-full rounded-lg border bg-[#100C09] overflow-hidden ${masterBorder}`}
                >
                  {tpl.portraitUrl && failedPortraitSrc !== tpl.portraitUrl ? (
                    <img
                      src={tpl.portraitUrl}
                      alt={tpl.name}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedPortraitSrc(tpl.portraitUrl)}
                      style={customTallStyle}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover/showcase:scale-[1.025]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#16110D]">
                      <Shield className="w-10 h-10 text-[#D4A853]" />
                      <span className="text-sm font-bold text-[#F5ECD9]">{tpl.name}</span>
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-inset ring-white/10" />
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/65 via-black/20 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                  {/* Master Aura, Metallic Inner Bevel & Ornate Corner Filigree (공손찬 전용) */}
                  {masterEligible && (
                    <>
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            gongsunRank >= 7
                              ? 'radial-gradient(circle at 50% 35%, rgba(245,176,65,0.18), transparent 62%), linear-gradient(135deg, rgba(224,90,71,0.18) 0%, transparent 45%, rgba(245,176,65,0.18) 100%)'
                              : gongsunRank >= 4
                              ? 'radial-gradient(circle at 50% 35%, rgba(229,188,102,0.15), transparent 62%), linear-gradient(155deg, rgba(229,188,102,0.12) 0%, transparent 50%)'
                              : 'radial-gradient(circle at 50% 35%, rgba(200,132,74,0.12), transparent 62%), linear-gradient(155deg, rgba(200,132,74,0.09) 0%, transparent 50%)',
                          boxShadow:
                            gongsunRank >= 7
                              ? 'inset 0 0 22px rgba(245,176,65,0.42), inset 0 0 8px rgba(224,90,71,0.65)'
                              : gongsunRank >= 4
                              ? 'inset 0 0 14px rgba(229,188,102,0.3)'
                              : 'inset 0 0 12px rgba(200,132,74,0.22)',
                        }}
                      />

                      <div
                        className={`pointer-events-none absolute inset-[4px] rounded-md border ${
                          gongsunRank >= 7
                            ? 'border-[#FFE08A]/70'
                            : gongsunRank >= 4
                            ? 'border-[#E8C16A]/55'
                            : 'border-[#C89F54]/40'
                        }`}
                      />

                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-0 w-full h-full opacity-80"
                      >
                        <path
                          d="M2.5,12 L2.5,2.5 L12,2.5 M97.5,12 L97.5,2.5 L88,2.5 M2.5,88 L2.5,97.5 L12,97.5 M97.5,88 L97.5,97.5 L88,97.5"
                          fill="none"
                          stroke={gongsunRank >= 7 ? '#FF8B6B' : gongsunRank >= 4 ? '#F5D07B' : '#D49A62'}
                          strokeWidth="1.2"
                        />
                      </svg>
                    </>
                  )}

                  {/* Top Overlaid Faction + Hero Name + Promotion Badge */}
                  <div className="absolute top-2 inset-x-2 z-10 flex items-center justify-between gap-1">
                    <div
                      className={`inline-flex items-center rounded-md border border-[#C89F54]/60 bg-[#140E09]/80 backdrop-blur-md shadow-md ${
                        compact ? 'gap-1 px-1.5 py-0.5' : 'gap-1.5 px-2.5 py-1'
                      }`}
                    >
                      <span
                        className={`${
                          compact ? 'w-3.5 h-3.5 text-[9px]' : 'w-4 h-4 @2xl:w-5 @2xl:h-5 text-[10px]'
                        } rounded-full border flex items-center justify-center font-extrabold shrink-0`}
                        style={{
                          backgroundColor: factionMeta.bg,
                          borderColor: factionMeta.border,
                          color: factionMeta.text,
                        }}
                      >
                        {factionMeta.label}
                      </span>
                      <span className={`${compact ? 'text-[11px]' : 'text-xs @2xl:text-sm'} font-bold text-[#FFF2D8] tracking-wide truncate`}>
                        {tpl.name}
                      </span>
                    </div>

                    <PromotionTierBadge
                      tier={promoTier}
                      variant="showcase"
                      justPromoted={justPromotedHeroId === hero.id}
                      compact={compact}
                    />
                  </div>

                  {/* Left & Right Cycle Buttons overlaid neatly at portrait side edges */}
                  <button
                    type="button"
                    onClick={() => handleCycleHero(-1)}
                    disabled={heroes.length <= 1}
                    className={`absolute left-1.5 top-1/2 -translate-y-1/2 z-10 ${
                      compact ? 'w-5 h-7' : 'w-7 h-9'
                    } flex items-center justify-center rounded-md border border-[#C89F54]/45 bg-black/45 hover:bg-[#3A2A1C]/90 hover:border-[#F2D492]/80 text-[#F2D492] disabled:opacity-30 cursor-pointer transition-all backdrop-blur-md`}
                    aria-label="이전 무장"
                  >
                    <ChevronLeft className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCycleHero(1)}
                    disabled={heroes.length <= 1}
                    className={`absolute right-1.5 top-1/2 -translate-y-1/2 z-10 ${
                      compact ? 'w-5 h-7' : 'w-7 h-9'
                    } flex items-center justify-center rounded-md border border-[#C89F54]/45 bg-black/45 hover:bg-[#3A2A1C]/90 hover:border-[#F2D492]/80 text-[#F2D492] disabled:opacity-30 cursor-pointer transition-all backdrop-blur-md`}
                    aria-label="다음 무장"
                  >
                    <ChevronRight className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
                  </button>

                  {/* Bottom Minimal Class & Element Caption */}
                  <div className={`absolute bottom-2 inset-x-2 z-10 flex flex-col items-center ${compact ? 'gap-0.5' : 'gap-1'}`}>
                    <div className="w-full flex items-center justify-between px-2 py-1 rounded-md bg-black/45 backdrop-blur-sm border border-white/10 text-[10px] text-[#EDE0C8]">
                      <span className="font-semibold truncate">{cls.name}</span>
                      <span className="font-semibold shrink-0" style={{ color: elem.color }}>
                        {elem.name}({elem.hanja})
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Flush Bottom Bar: '전기' + ('명장 UI' for 명장 8인) + '병서 EXP' */}
            <div className="relative z-10 w-full shrink-0 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => setShowBioModal(true)}
                  className={`inline-flex items-center gap-1 rounded border border-[#6E5333] bg-[#241A13]/95 hover:bg-[#34261B] hover:border-[#C9A462] font-semibold text-[#E8D5B3] transition-colors cursor-pointer whitespace-nowrap ${
                    compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
                  }`}
                >
                  <Scroll className={compact ? 'w-3 h-3 text-[#D4A853]' : 'w-3.5 h-3.5 text-[#D4A853]'} />
                  <span>전기</span>
                </button>

                {masterEligible ? (
                  <button
                    type="button"
                    onClick={() => handleSwitchMainTab('MASTER')}
                    className={`inline-flex items-center gap-1 rounded border border-[#8F7043] bg-gradient-to-r from-[#2B1F14] to-[#44301D] hover:brightness-110 font-bold text-[#F3DFB1] transition-colors cursor-pointer whitespace-nowrap ${
                      compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
                    }`}
                  >
                    <Crown className="w-3 h-3 text-[#E5BC66]" />
                    <span className="text-[#F5D689]">명장 정보로 이동</span>
                    {!compact && (
                      <span className="font-mono-num text-[#87D674]">
                        LV.{gongsunSkillLv} · {gongsunRank}/{GONGSUNZAN_MAX_RANK}
                      </span>
                    )}
                    <ChevronRight className="w-3 h-3 text-[#D4A853]" />
                  </button>
                ) : (
                  <span
                    className={`rounded border border-[#4E3C2A] bg-[#1F1711] font-semibold text-[#C8B8A0] ${
                      compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
                    }`}
                  >
                    {getPromotionLabel(promoTier)} · 스킬 {hero.equippedSkillIds.length}/{MAX_EQUIPPED_SKILLS}
                  </span>
                )}
              </div>

              {/* Book EXP Progress Bar (Attributes grow ONLY via Military Books) */}
              <div
                className={`rounded border border-[#6E5333] bg-gradient-to-r from-[#241A12] via-[#34261B] to-[#241A12] flex items-center gap-1.5 ${
                  compact ? 'px-1.5 py-0.5' : 'px-2 py-1'
                }`}
              >
                <span className={`${compact ? 'text-[10px]' : 'text-[11px]'} font-bold text-[#F3DFB1] whitespace-nowrap shrink-0`}>
                  {compact ? '병서' : '병서 EXP'}
                </span>
                <div className="flex-1 h-1.5 rounded-sm bg-[#120D09] border border-[#54402C] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#A67832] via-[#E9C162] to-[#65D16E] transition-all duration-200"
                    style={{ width: `${Math.max(bookExpCur > 0 ? 4 : 0, bookExpPct)}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowExpInfo((v) => !v)}
                  className="w-4 h-4 rounded-full border border-[#8D6E42] bg-[#2B2017] hover:bg-[#3C2D21] flex items-center justify-center text-[#E5BC66] cursor-pointer shrink-0"
                  title={`병서 경험치 ${bookExpCur.toLocaleString()}/${BOOK_EXP_PER_GAIN.toLocaleString()}`}
                  aria-label="병서 경험치 상세"
                >
                  <Search className="w-2.5 h-2.5" />
                </button>
              </div>
              {showExpInfo && (
                <div className="text-center text-[10px] font-mono-num text-[#C8B8A0]">
                  병서 EXP {bookExpCur.toLocaleString()} / {BOOK_EXP_PER_GAIN.toLocaleString()} ({bookExpPct}%)
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Workspace + Pinned Bottom 4-Tab Bar */}
          <div
            className={`flex-1 min-w-0 ${
              compact ? 'p-2 gap-1.5' : 'p-2.5 @2xl:p-3.5 gap-2'
            } flex flex-col justify-between @xl:min-h-0 @xl:overflow-hidden bg-[#231A13]/65`}
          >
            {/* TAB 1: 능력 ([기본 | 특성 | 스킬 | 진형]) */}
            {resolvedActiveTab === 'ABILITY' && (
              <div className={`flex-1 min-h-0 flex flex-col ${compact ? 'gap-1' : 'gap-2.5'} overflow-y-auto pr-0.5 overscroll-contain`}>
                {/* Top Row: 기본 | 특성 | 스킬 | 진형 */}
                <div className={`shrink-0 flex flex-wrap items-center justify-between gap-1.5 border-b border-[#5C4532] ${compact ? 'pb-1' : 'pb-1.5'}`}>
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                    {(
                      [
                        { id: 'BASIC', label: '기본' },
                        { id: 'TRAIT', label: '특성' },
                        { id: 'SKILL', label: `스킬 · 육${equippedNurtureIds.length}/전${hero.equippedSkillIds.length}/연${equippedTrainingIds.length}` },
                        { id: 'FORMATION', label: `진형 (${heroFormGrade.grade})` },
                      ] as { id: AbilitySubTab; label: string }[]
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setAbilitySubTab(st.id)}
                        className={`${
                          compact ? 'px-2 py-0.5 text-[10.5px]' : 'px-3 py-1 text-xs @2xl:text-sm'
                        } rounded-t border font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          abilitySubTab === st.id
                            ? 'bg-gradient-to-b from-[#6B5434] to-[#4A3822] border-[#C89F54] text-[#FFF3D6]'
                            : 'bg-[#2A2018] border-[#53402E] text-[#B7A68F] hover:text-[#EAE0D0]'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSwitchMainTab('BOOK')}
                    className={`inline-flex items-center gap-1 ${
                      compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
                    } rounded border border-[#8F7043] bg-[#2D2116] hover:bg-[#3F2E1F] font-bold text-[#F3DFB1] whitespace-nowrap cursor-pointer shrink-0`}
                  >
                    <BookOpen className="w-3 h-3 text-[#D4A853]" />
                    <span>병서 수련</span>
                  </button>
                </div>

                {abilitySubTab === 'BASIC' && (
                  <div className={`flex flex-col ${compact ? 'gap-1 pb-1' : 'flex-1 justify-between gap-2.5'}`}>
                    {/* Section 1: 속성 (병서 EXP & 성혼보주 각인) */}
                    <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
                      <div className={`${compact ? 'px-1.5 py-0.5' : 'px-2 py-1'} bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex items-center justify-between gap-2`}>
                        <span className={`${compact ? 'text-[10.5px]' : 'text-xs @2xl:text-sm'} font-bold text-[#E6CE9E]`}>속성</span>
                        <span className="text-[10px] text-[#75D488] font-semibold">
                          병서 EXP · 성혼보주 각인
                        </span>
                      </div>

                      <div className={`grid grid-cols-3 ${compact ? 'gap-x-1.5 gap-y-0.5 px-1.5 py-0 text-[10.5px]' : 'gap-x-3 gap-y-2 px-2 py-1 text-xs @2xl:text-sm'}`}>
                        {(
                          [
                            { key: 'ldr', label: '통솔', val: core.ldr },
                            { key: 'str', label: '무력', val: core.str },
                            { key: 'int', label: '지력', val: core.int },
                            { key: 'agi', label: '민첩', val: core.agi },
                          ] as const
                        ).map((item) => {
                          const orbVal = heroOrbBonus[item.key];
                          return (
                            <div key={item.key} className="flex items-center gap-1 min-w-0">
                              <span className="text-[#C8B18B] font-semibold shrink-0">{item.label}</span>
                              <span className="font-mono-num font-bold text-[#F5ECD9] tabular-nums">
                                {item.val}
                              </span>
                              {orbVal > 0 && (
                                <span
                                  className="text-[10px] font-mono-num font-bold text-[#D8B4FE] shrink-0"
                                  title={`성혼보주 영구 강화 +${orbVal}`}
                                >
                                  +{orbVal}
                                </span>
                              )}
                              {!compact && (
                                <span
                                  className="text-[10px] font-mono-num text-[#9F8F77] shrink-0"
                                  title={`기초 육성 ${trained.capped[item.key]} / 상한 ${trained.caps[item.key]} (병서 +${hero.bookBonusStats?.[item.key] ?? 0} · 보주 +${orbVal})`}
                                >
                                  ({trained.capped[item.key]}/{trained.caps[item.key]})
                                </span>
                              )}
                            </div>
                          );
                        })}

                        <div className="flex items-center gap-1">
                          <span className="text-[#C8B18B] font-semibold shrink-0">친화</span>
                          <span className="font-mono-num font-bold text-[#F5ECD9] tabular-nums">
                            {affVal}/{affCap}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <span className="text-[#C8B18B] font-semibold shrink-0">병서</span>
                          <span className="font-mono-num font-bold text-[#65D16E] tabular-nums">
                            {bookExpCur.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* 성혼보주 각인 패널 (능력치 영구 강화 구슬 사용) */}
                      <div
                        data-testid="hero-orb-enhance-panel"
                        className={`rounded-lg border border-[#5B4578]/70 bg-[#1A1524]/85 ${compact ? 'p-1.5 space-y-1' : 'p-2 space-y-1.5'}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1 text-[10.5px] font-bold text-[#E9D5FF]">
                            <Sparkles className="w-3 h-3 text-[#C084FC]" />
                            <span>성혼보주 각인</span>
                            <span className="font-mono-num text-[10px] text-[#A5B4FC]">
                              (보유 {totalOrbsOwned}개)
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            {(
                              [
                                { key: 'str', label: '무력' },
                                { key: 'int', label: '지력' },
                                { key: 'ldr', label: '통솔' },
                                { key: 'agi', label: '민첩' },
                              ] as const
                            ).map((st) => {
                              const active = selectedOrbStat === st.key;
                              const curOrbStat = heroOrbBonus[st.key];
                              return (
                                <button
                                  key={st.key}
                                  type="button"
                                  data-testid={`hero-orb-stat-${st.key}`}
                                  onClick={() => setSelectedOrbStat(st.key)}
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold border cursor-pointer transition-colors whitespace-nowrap ${
                                    active
                                      ? 'bg-[#4C2C7A] border-[#C084FC] text-[#FAF5FF]'
                                      : 'bg-[#14101D] border-[#372B4B] text-[#B8A9D1] hover:text-white'
                                  }`}
                                >
                                  {st.label} {curOrbStat}/{ORB_STAT_BONUS_CAP}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {orbFeedback && (
                          <div className="px-2 py-0.5 rounded bg-[#271C3B] border border-[#A855F7]/60 text-[10px] font-semibold text-[#F3E8FF]">
                            {orbFeedback}
                          </div>
                        )}

                        <div className="grid grid-cols-5 gap-1">
                          {ORB_GRADES.map((grade) => {
                            const def = ORB_DEFS[grade];
                            const qty = normalizedOrbBag[grade];
                            const headroom = ORB_STAT_BONUS_CAP - heroOrbBonus[selectedOrbStat];
                            const canUse = Boolean(onUseOrbOnHero) && qty > 0 && headroom > 0;
                            return (
                              <button
                                key={grade}
                                type="button"
                                data-testid={`hero-use-orb-${grade}`}
                                disabled={!canUse}
                                onClick={() => {
                                  if (!onUseOrbOnHero) return;
                                  const res = onUseOrbOnHero(hero.id, grade, selectedOrbStat);
                                  const statKo =
                                    selectedOrbStat === 'str'
                                      ? '무력'
                                      : selectedOrbStat === 'int'
                                      ? '지력'
                                      : selectedOrbStat === 'ldr'
                                      ? '통솔'
                                      : '민첩';
                                  if (res.ok) {
                                    setOrbFeedback(
                                      `${tpl.name} ${statKo} +${res.gain} 영구 강화! (${def.name} 사용)`
                                    );
                                  } else {
                                    setOrbFeedback(res.reason ?? '보주를 사용할 수 없습니다.');
                                  }
                                }}
                                className={`p-1 rounded border flex flex-col items-center text-center gap-0.5 transition-colors ${
                                  canUse
                                    ? 'bg-[#231934] hover:bg-[#32234B] border-[#9333EA]/70 cursor-pointer'
                                    : 'bg-[#15121D] border-[#2C243B] opacity-55 cursor-not-allowed'
                                }`}
                                title={`${def.name}: 선택 능력치 +${def.statGain} (보유 ${qty}개)`}
                              >
                                <OrbArt grade={grade} size="xs" />
                                <span className="text-[9.5px] font-bold text-[#F3E8FF] leading-tight">
                                  {def.name.replace(' 성혼보주', '')} +{def.statGain}
                                </span>
                                <span className="text-[9.5px] font-mono-num text-[#FDE047]">
                                  {qty}개
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Section 2: 스킬 (4대 스킬 소스 장착 요약 + 스킬창 바로가기) */}
                    <div className={compact ? 'space-y-0.5' : 'space-y-1.5'}>
                      <div className={`${compact ? 'px-1.5 py-0.5' : 'px-2 py-1'} bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex items-center justify-between gap-2`}>
                        <span className={`${compact ? 'text-[10.5px]' : 'text-xs @2xl:text-sm'} font-bold text-[#E6CE9E]`}>
                          스킬 (육성 {equippedNurtureIds.length}/{MAX_NURTURE_SKILLS} · 전술 {hero.equippedSkillIds.length}/{MAX_EQUIPPED_SKILLS} · 연무 {equippedTrainingIds.length}/{MAX_TRAINING_SKILLS} · 보물 {allItemSkillIds.length}∞)
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setAbilitySubTab('SKILL')}
                            className="px-2 py-0.5 rounded border border-[#8F7043] bg-[#362718] hover:bg-[#4A3520] text-[10px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                          >
                            스킬창 편성
                          </button>
                          {onOpenSkillCodex && (
                            <button
                              type="button"
                              onClick={onOpenSkillCodex}
                              className="px-2 py-0.5 rounded border border-[#7C603A] bg-[#2D2117] hover:bg-[#3E2E20] text-[10px] font-bold text-[#F0D395] cursor-pointer whitespace-nowrap"
                            >
                              스킬 도감
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1 px-1">
                        {heroSkillIds.map((sid) => {
                          const sk = SKILLS[sid];
                          if (!sk) return null;
                          const isSignature = sid === tpl.signatureSkillId;
                          const isMasterSkill = masterEligible && sid === GONGSUNZAN_MASTER_SKILL_META.id;
                          const isRegimentSkill = regimentSkillIds.includes(sid);
                          const isNurture = equippedNurtureIds.includes(sid);
                          const isTraining = equippedTrainingIds.includes(sid);
                          const isItem = allItemSkillIds.includes(sid);
                          const isEquipped =
                            isSignature ||
                            isMasterSkill ||
                            isRegimentSkill ||
                            isNurture ||
                            isTraining ||
                            isItem ||
                            hero.equippedSkillIds.includes(sid);

                          return (
                            <button
                              key={sid}
                              type="button"
                              onClick={() => setSkillModalId(sid)}
                              className={`${compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'} rounded border font-bold tracking-wide transition-all cursor-pointer shadow-sm ${
                                isMasterSkill
                                  ? 'bg-gradient-to-b from-[#A36D23] to-[#6B4111] border-[#F5D689] text-[#FFF5DC] hover:brightness-110'
                                  : isNurture
                                  ? 'bg-gradient-to-b from-[#2A6247] to-[#193F2D] border-[#5ED098] text-[#EAFFF4] hover:brightness-110'
                                  : isTraining
                                  ? 'bg-gradient-to-b from-[#234C78] to-[#16314F] border-[#6EB4F2] text-[#EAF5FF] hover:brightness-110'
                                  : isItem
                                  ? 'bg-gradient-to-b from-[#7B5B20] to-[#4F3912] border-[#E5B85C] text-[#FFF5D6] hover:brightness-110'
                                  : isEquipped
                                  ? sk.isPassive
                                    ? 'bg-gradient-to-b from-[#6A3F8E] to-[#44235E] border-[#BA85E8] text-[#F7EBFF] hover:brightness-110'
                                    : 'bg-gradient-to-b from-[#9E461F] to-[#6B2B11] border-[#D98245] text-[#FFF1E5] hover:brightness-110'
                                  : 'bg-gradient-to-b from-[#6C4227] to-[#4A2B18] border-[#9E6B47] text-[#F5DEC8] hover:brightness-110'
                              }`}
                            >
                              {sk.name}
                              {isMasterSkill ? ` LV.${gongsunSkillLv}` : sk.gradeLabel ? ` (${sk.gradeLabel})` : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Section 3: 진형 (2-Row Formation Tiles + 진형창 바로가기) */}
                    <div className={compact ? 'space-y-0.5' : 'space-y-1.5'}>
                      <div className={`${compact ? 'px-1.5 py-0.5' : 'px-2 py-1'} bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex items-center justify-between gap-2`}>
                        <span className={`${compact ? 'text-[10.5px]' : 'text-xs @2xl:text-sm'} font-bold text-[#E6CE9E]`}>
                          진형 · {heroFormGrade.grade}등급
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setAbilitySubTab('FORMATION')}
                            className="px-2 py-0.5 rounded border border-[#8F7043] bg-[#362718] hover:bg-[#4A3520] text-[10px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                          >
                            진형 등급 승급
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowSquadModal(true)}
                            className="px-2 py-0.5 rounded border border-[#7C603A] bg-[#2D2117] hover:bg-[#3E2E20] text-[10px] font-bold text-[#F0D395] cursor-pointer whitespace-nowrap"
                          >
                            출정 배치
                          </button>
                        </div>
                      </div>

                      <div className={`grid grid-cols-4 ${compact ? 'gap-1' : 'gap-1.5'} px-1`}>
                        {FORMATION_ORDER.map((fid) => {
                          const f = FORMATIONS[fid];
                          const active = heroFormId === fid;
                          const meta = FORMATION_SHORT_NAME[fid];
                          const fGrade = getFormationGradeDef(formationLevels?.[fid] ?? 1);
                          return (
                            <button
                              key={fid}
                              type="button"
                              onClick={() => onChangeHeroFormation(hero.id, fid)}
                              title={`${f.name} [${fGrade.grade}등급] (${f.roleTag})`}
                              className={`${compact ? 'px-1 py-0.5 text-[10px] gap-0.5' : 'px-2 py-1.5 text-xs gap-1'} rounded border font-bold flex items-center justify-center transition-all cursor-pointer ${
                                active
                                  ? 'bg-gradient-to-b from-[#0E8AE0] to-[#0A5FA3] border-[#66C7FF] text-white shadow-[0_0_10px_rgba(40,178,255,0.45)]'
                                  : 'bg-gradient-to-b from-[#233E58] to-[#172B3F] border-[#385E84] text-[#98B4CE] hover:text-white hover:border-[#5D8EC0]'
                              }`}
                            >
                              <span className="text-[10px] opacity-90">{meta.glyph}</span>
                              <span>{meta.label}</span>
                              <span className="text-[9px] font-mono-num opacity-90" style={{ color: active ? '#FFF4C8' : fGrade.color }}>
                                {fGrade.grade}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Section 4: 등급 승급 (D → S) & 전담 특수 병종 */}
                    <div className="space-y-1.5">
                      <PromotionTierBadge
                        tier={promoTier}
                        variant="ladder"
                        justPromoted={justPromotedHeroId === hero.id}
                        canPromote={canPromoteMat || canPromoteSeal}
                        compact={compact}
                      />

                      <div className={`px-2 py-1 rounded border border-[#4B392A] bg-[#1C140F] flex flex-wrap items-center justify-between gap-1.5 ${compact ? 'text-[10px]' : 'text-[11px]'}`}>
                        <div className="flex items-center gap-2">
                          <span className="text-[#C8B18B] font-semibold">보유 재화</span>
                          <span className="text-[#E6CE9E] font-mono-num">
                            장수 조각 <strong className="text-[#F5D689]">{mats}</strong> · 승급 인장{' '}
                            <strong className="text-[#65D16E]">{promotionSeals}</strong>
                          </span>
                        </div>
                        {nextPromoCost ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              data-testid="promote-material-btn"
                              disabled={!canPromoteMat}
                              onClick={() => handleTriggerPromote(false)}
                              className={`px-2.5 py-0.5 rounded font-bold whitespace-nowrap transition-colors ${
                                canPromoteMat
                                  ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] cursor-pointer shadow-sm'
                                  : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                              }`}
                            >
                              조각 승급 ({nextPromoCost.materialCost}·{nextPromoCost.goldCost}은)
                            </button>
                            <button
                              type="button"
                              data-testid="promote-seal-btn"
                              disabled={!canPromoteSeal}
                              onClick={() => handleTriggerPromote(true)}
                              className={`px-2.5 py-0.5 rounded font-bold whitespace-nowrap transition-colors ${
                                canPromoteSeal
                                  ? 'bg-[#2E7D46] hover:bg-[#3A9A57] text-white cursor-pointer shadow-sm'
                                  : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                              }`}
                            >
                              인장 승급 ({nextPromoCost.sealCost}·{nextPromoCost.goldCost}은)
                            </button>
                          </div>
                        ) : (
                          <span className="font-bold text-[#FF6B4A]">S등급 최고 등급 달성</span>
                        )}
                      </div>

                      {assignedSpecialReg && (
                        <div className={`px-1.5 py-1 rounded border flex flex-wrap items-center justify-between gap-1.5 ${compact ? 'text-[10px]' : 'text-[11px]'} ${assignedSpecialReg.isHeirloom ? 'border-[#55B985]/70 bg-[#122218]' : 'border-[#7E613B] bg-[#1C140F]'}`}>
                          <span className="font-bold text-[#F3CA67] truncate">
                            특수 병종: {assignedSpecialReg.def.name} Lv.{assignedSpecialReg.state.level}
                          </span>
                          <span className={assignedSpecialReg.isHeirloom ? 'text-[#75E2A6] font-semibold' : 'text-[#B7A68F]'}>
                            {assignedSpecialReg.isHeirloom
                              ? `전승 발동 · ${assignedSpecialReg.def.heirloomFeatureName}`
                              : '전담 지휘 중 (능력치 적용)'}
                          </span>
                        </div>
                      )}

                      {/* 사대신기 (병종 · 군기 · 서책 · 도작) 장착 & 천명 공명 */}
                      <div
                        data-testid="hero-legion-resonance-card"
                        className={`px-2 py-1.5 rounded border space-y-1.5 ${
                          compact ? 'text-[10px]' : 'text-[11px]'
                        } ${
                          legionResonance.tier >= 3
                            ? 'border-[#E5BC66]/80 bg-[#1E170D]'
                            : legionResonance.tier >= 1
                            ? 'border-[#588F68]/75 bg-[#122017]'
                            : 'border-[#5D4632] bg-[#19120D]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className="font-bold text-[#F5D689] flex items-center gap-1">
                            <Crown className="w-3.5 h-3.5 text-[#F3CA67]" />
                            <span>
                              사대신기 공명 ({legionResonance.equippedCount}/4) · {legionResonance.tierLabel}
                            </span>
                          </span>
                          <div className="flex items-center gap-2">
                            {legionResonance.tier > 0 ? (
                              <span className="font-mono-num text-[#7AE0AC] font-bold tabular-nums">
                                공/책 +{legionResonance.bonuses.atkPct}% · 방/병력 +{legionResonance.bonuses.defPct}% · 개전SP +{legionResonance.bonuses.startSp}
                                {legionResonance.bonuses.dmgTakenReductionPct > 0
                                  ? ` · 경감 -${legionResonance.bonuses.dmgTakenReductionPct}%`
                                  : ''}
                              </span>
                            ) : (
                              <span className="text-[#9E8B74]">2종 이상 장착 시 공명 발동</span>
                            )}
                            {onOpenTroopHall && (
                              <button
                                type="button"
                                onClick={onOpenTroopHall}
                                className="px-1.5 py-0.5 rounded border border-[#6E563B] bg-[#241A11] hover:border-[#D4A853] text-[10px] font-bold text-[#E6CE9E] cursor-pointer whitespace-nowrap"
                              >
                                병종·신기 UI →
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 @sm:grid-cols-4 gap-1">
                          <button
                            type="button"
                            onClick={() => setShowTroopManageModal(true)}
                            className={`px-1.5 py-1 rounded border text-left truncate cursor-pointer transition-colors ${
                              assignedSpecialReg
                                ? 'border-[#588F68] bg-[#14261B] text-[#9CF2C1]'
                                : 'border-[#4B392A] bg-[#140E09] text-[#A8967E] hover:border-[#D4A853]'
                            }`}
                          >
                            병종: {assignedSpecialReg ? assignedSpecialReg.def.name : '미착용'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowFlagManageModal(true)}
                            className={`px-1.5 py-1 rounded border text-left truncate cursor-pointer transition-colors ${
                              assignedStrategicFlag
                                ? 'border-[#588F68] bg-[#14261B] text-[#9CF2C1]'
                                : 'border-[#4B392A] bg-[#140E09] text-[#A8967E] hover:border-[#D4A853]'
                            }`}
                          >
                            군기: {assignedStrategicFlag ? assignedStrategicFlag.def.name : '미착용'}
                          </button>
                          <button
                            type="button"
                            data-testid="hero-war-art-slot-btn"
                            onClick={() => setShowWarArtManageModal(true)}
                            className={`px-1.5 py-1 rounded border text-left truncate cursor-pointer transition-colors ${
                              assignedWarArt
                                ? 'border-[#6AD19E] bg-[#13291E] text-[#9CF2C1]'
                                : 'border-[#4B392A] bg-[#140E09] text-[#A8967E] hover:border-[#6AD19E]'
                            }`}
                          >
                            서책: {assignedWarArt ? assignedWarArt.def.name : '미전수'}
                          </button>
                          <button
                            type="button"
                            data-testid="hero-command-seal-slot-btn"
                            onClick={() => setShowCommandSealManageModal(true)}
                            className={`px-1.5 py-1 rounded border text-left truncate cursor-pointer transition-colors ${
                              assignedCommandSeal
                                ? 'border-[#E5BC66] bg-[#251B0E] text-[#F7DC94]'
                                : 'border-[#4B392A] bg-[#140E09] text-[#A8967E] hover:border-[#E5BC66]'
                            }`}
                          >
                            도작: {assignedCommandSeal ? assignedCommandSeal.def.name : '미패용'}
                          </button>
                        </div>
                      </div>

                      {assignedHorse ? (
                        <div
                          data-testid="hero-assigned-horse"
                          className={`px-1.5 py-1 rounded border border-[#7A5B32]/85 bg-[#1B140E] space-y-0.5 ${
                            compact ? 'text-[10px]' : 'text-[11px]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="font-bold text-[#F5D37E] truncate">
                              군마: {assignedHorse.name} · {assignedHorse.breedName} (Lv.{assignedHorse.level} · 편자 +{assignedHorse.hoofLevel}/{MAX_HOOF_LEVEL})
                            </span>
                            <span
                              className="text-[10px] font-bold"
                              style={{ color: HORSE_GRADE_META[assignedHorse.grade].color }}
                            >
                              {HORSE_GRADE_META[assignedHorse.grade].label} · 공+{assignedHorseBonuses.atkPct}% 방+{assignedHorseBonuses.defPct}% 체+{assignedHorseBonuses.hpPct}%
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {assignedHorse.skillIds.map((sid) => {
                              const sk = HORSE_SKILL_MAP[sid];
                              if (!sk) return null;
                              return (
                                <span
                                  key={sid}
                                  title={sk.summary}
                                  className="px-1.5 py-0.5 rounded bg-[#2A1F15] border border-[#684F30] text-[10px] font-semibold text-[#EAD5AC]"
                                >
                                  {sk.name}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div
                          className={`px-1.5 py-1 rounded border border-dashed border-[#4B392A] bg-[#17110C] flex items-center justify-between gap-1.5 ${
                            compact ? 'text-[10px]' : 'text-[11px]'
                          }`}
                        >
                          <span className="text-[#9E8B74]">배치된 군마 없음</span>
                          <span className="text-[#C8A464]">성채 경영 → 마구간에서 편성</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {abilitySubTab === 'TRAIT' && (
                  /* ABILITY -> '특성' Sub-Tab (Element + Innate/Awakened Traits) */
                  <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto pr-1 overscroll-contain">
                    <div className="p-2 rounded border border-[#4B392A] bg-[#1C140F] flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs space-y-0.5">
                        <div className="font-bold flex items-center gap-1.5" style={{ color: elem.color }}>
                          <Wand2 className="w-3.5 h-3.5" />
                          오행 속성: {elem.name}({elem.hanja}) Lv.{elemLv}/{MAX_ELEMENT_LEVEL}
                        </div>
                        <div className="text-[11px] text-[#C8B8A0]">
                          유리: {ELEMENT_INFO[elem.beats].name} · 약점: {ELEMENT_INFO[elem.weakTo].name} · 공·책·방 +{elemBonusPct}%
                        </div>
                      </div>
                      {elemCost ? (
                        <button
                          type="button"
                          disabled={gold < elemCost.gold || stones < elemCost.stones}
                          onClick={() => onTrainElement(hero.id)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap ${
                            gold >= elemCost.gold && stones >= elemCost.stones
                              ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] cursor-pointer'
                              : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                          }`}
                        >
                          단련 +1 ({elemCost.gold}은·{elemCost.stones}석)
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-[#FF6B4A]">MAX</span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-[#E6CE9E] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#D4A853]" />
                        <span>활성 고유 특징 ({hero.activeTraits.length}개)</span>
                      </div>
                      <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5">
                        {hero.activeTraits.map((tid) => {
                          const tr = TRAITS[tid];
                          if (!tr) return null;
                          return (
                            <div key={tid} className="p-2 rounded border border-[#5B4532] bg-[#221912]">
                              <div className="flex items-center justify-between gap-1 text-xs">
                                <span className="font-bold text-[#E8C987]">{tr.name}</span>
                                <span className="text-[10px] text-[#6ED484]">{tr.combatEffectLabel}</span>
                              </div>
                              <p className="text-[10.5px] text-[#C5B6A2] mt-0.5">{tr.description}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {!hero.awakenedTraitUnlocked && (
                      <div className="p-2 rounded border border-dashed border-[#6E5333] bg-[#1A130E] space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#E8D5B3]">
                          <span>추가 특징 각성 (B등급 이상 해금)</span>
                          <span className="font-mono-num text-[#B7A68F]">{getPromotionLabel(promoTier)}</span>
                        </div>
                        <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5">
                          {tpl.awakenableTraits.map((tid) => {
                            const tr = TRAITS[tid];
                            const canUnlock = promoTier >= 1 || hero.level >= 4;
                            return (
                              <div
                                key={tid}
                                className="p-2 rounded border border-[#4B392A] bg-[#221912] flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[#F5E8CE]">{tr.name}</div>
                                  <div className="text-[10px] text-[#B7A68F] truncate">{tr.description}</div>
                                </div>
                                <button
                                  type="button"
                                  disabled={!canUnlock}
                                  onClick={() => onAwakenTrait(hero.id, tid)}
                                  className={`px-2 py-1 rounded text-[11px] font-bold shrink-0 ${
                                    canUnlock
                                      ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A] cursor-pointer'
                                      : 'bg-[#281F18] text-[#6A5A49] cursor-not-allowed'
                                  }`}
                                >
                                  {canUnlock ? '각성' : 'B등급'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* 장수 성좌 잠재 각성 (파군성 · 천기성 · 무곡성 Rank 0~5) */}
                    <div
                      data-testid="hero-constellation-panel"
                      className="p-2.5 rounded border border-[#6E5333] bg-[#1A130D] space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#F5D689] flex items-center gap-1.5">
                          <Star className="w-3.5 h-3.5 text-[#F3CA67]" />
                          <span>
                            성좌 잠재 각성 · {CONSTELLATION_PATH_DEFS[constellationPath].name} (
                            {constellationRank}/{MAX_CONSTELLATION_RANK}성)
                          </span>
                        </span>
                        <span className="font-mono-num text-[11px] text-[#7AE0AC] tabular-nums">
                          {constellationRank > 0
                            ? `주스탯 +${constellationBonuses.coreStr + constellationBonuses.coreInt + constellationBonuses.coreLdr + constellationBonuses.coreAgi} · 공/책 +${Math.max(constellationBonuses.atkPct, constellationBonuses.magPct)}% · 치명 +${constellationBonuses.critBonus}% · 개전SP +${constellationBonuses.startSp}`
                            : '미각성 (성좌 선택 후 각성)'}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {(Object.keys(CONSTELLATION_PATH_DEFS) as HeroConstellationPath[]).map((pKey) => {
                          const pDef = CONSTELLATION_PATH_DEFS[pKey];
                          const isSelectedPath = constellationPath === pKey;
                          return (
                            <button
                              key={pKey}
                              type="button"
                              data-testid={`constellation-path-${pKey}`}
                              onClick={() => {
                                if (!onChangeConstellationPath) return;
                                const res = onChangeConstellationPath(hero.id, pKey);
                                setConstellationFeedback(res.message);
                              }}
                              className={`p-1.5 rounded border text-left transition-colors cursor-pointer ${
                                isSelectedPath
                                  ? 'border-[#F3CA67] bg-[#281D10] text-[#FFF4CF]'
                                  : 'border-[#4B392A] bg-[#140D08] text-[#B7A68F] hover:border-[#8F7043]'
                              }`}
                            >
                              <div className="text-[11px] font-bold flex items-center justify-between gap-1">
                                <span style={{ color: pDef.accentColor }}>{pDef.name}</span>
                                <span className="text-[9.5px] opacity-80">{pDef.hanja}</span>
                              </div>
                              <div className="text-[9.5px] text-[#B7A68F] truncate mt-0.5">
                                {pDef.roleLabel}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#3E2E20] text-[11px]">
                        <span className="text-[#C5B6A2]">
                          {constellationFeedback
                            ? constellationFeedback
                            : CONSTELLATION_PATH_DEFS[constellationPath].summary}
                        </span>
                        {constellationCost ? (
                          <button
                            type="button"
                            data-testid="upgrade-constellation-btn"
                            disabled={
                              gold < constellationCost.gold ||
                              stones < constellationCost.stones ||
                              !onUpgradeConstellation
                            }
                            onClick={() => {
                              if (!onUpgradeConstellation) return;
                              const res = onUpgradeConstellation(hero.id);
                              setConstellationFeedback(res.message);
                            }}
                            className={`px-2.5 py-1 rounded font-bold whitespace-nowrap ${
                              gold >= constellationCost.gold &&
                              stones >= constellationCost.stones &&
                              onUpgradeConstellation
                                ? 'bg-gradient-to-b from-[#E3B860] to-[#C29237] text-[#14100A] cursor-pointer hover:brightness-110'
                                : 'bg-[#261D16] text-[#6A5A49] cursor-not-allowed'
                            }`}
                          >
                            성좌 각성 {constellationRank + 1}성 ({constellationCost.gold}은 · {constellationCost.stones}석)
                          </button>
                        ) : (
                          <span className="font-bold text-[#7AE0AC]">★ 성좌 5성 완성</span>
                        )}
                      </div>
                    </div>

                    {/* Rival Synergy Card for All Generals */}
                    <div className="p-2 rounded border border-[#4B392A] bg-[#1C140F] space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#F3D283] flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5 text-[#E87664]" />
                          숙적 상시 시너지
                        </span>
                        <span className="font-mono-num font-bold text-[#65D16E]">
                          핵심+{rivalSynergy.coreBonus} · 공+{rivalSynergy.atkPct}% · 치명+{rivalSynergy.critBonus}%
                        </span>
                      </div>
                      {primaryRivalMeta && primaryRivalTpl && (
                        <div className="text-[10.5px] text-[#C5B6A2] flex items-center justify-between gap-2">
                          <span className="truncate">
                            지정 숙적: {primaryRivalTpl.name} ({primaryRivalMeta.title})
                          </span>
                          <span className={roster[primaryRivalTpl.id] ? 'text-[#65D16E] shrink-0' : 'text-[#8E7C68] shrink-0'}>
                            {roster[primaryRivalTpl.id] ? '발동 중' : '미보유'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {abilitySubTab === 'SKILL' && (
                  /* ABILITY -> '스킬' Sub-Tab (4-Source Skill Architecture) */
                  <div data-testid="hero-skill-tab" className="flex-1 min-h-0 flex flex-col gap-3 overflow-y-auto pr-1 overscroll-contain">
                    {/* Source 1: 영웅 육성 스킬 (장수별 전용 6개) */}
                    <div data-testid="hero-nurture-skills-section" className="rounded-lg border border-[#4CA97E]/65 bg-[#121D17] p-2.5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-extrabold text-[#9CF0C4] flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-[#5ED098]" />
                            ① 영웅 육성 스킬 · {tpl.name} 전용 ({equippedNurtureIds.length} / {MAX_NURTURE_SKILLS} 장착)
                          </div>
                          <div className="text-[10.5px] text-[#A8CCB9]">
                            장수마다 고유하게 설계된 6종 스킬입니다. 등급 승급(C~SS)이나 레벨·조기 개방으로 모두 해금해 장착하세요.
                          </div>
                        </div>
                        <span className="text-[10.5px] font-mono-num font-bold px-2 py-0.5 rounded bg-[#0D1511] border border-[#2F6349] text-[#7CE4AF]">
                          개방 {unlockedNurtureIds.length}/{nurtureSkillIds.length}
                        </span>
                      </div>

                      {nurtureFeedback && (
                        <div className="px-2.5 py-1.5 rounded bg-[#182B21] border border-[#5ED098]/70 text-[11px] font-semibold text-[#DDFEEE] flex items-center justify-between gap-2">
                          <span>{nurtureFeedback}</span>
                          <button
                            type="button"
                            onClick={() => setNurtureFeedback(null)}
                            className="text-[#9CF0C4] hover:text-white cursor-pointer"
                          >
                            닫기
                          </button>
                        </div>
                      )}

                      <div className="grid grid-cols-1 @xl:grid-cols-2 gap-1.5">
                        {(HERO_NURTURE_SKILL_SETS[hero.id] ?? []).map((sk, idx) => {
                          const unlocked = unlockedNurtureIds.includes(sk.id);
                          const equipped = equippedNurtureIds.includes(sk.id);
                          const req = getNurtureSkillUnlockRequirement(idx);
                          const lv = hero.skillLevels[sk.id] ?? 1;
                          const grade = getSkillGrade(lv);
                          const promoCost = unlocked ? getSkillPromoteCost(lv, sk) : null;
                          const canPromo =
                            promoCost !== null && gold >= promoCost.gold && stones >= promoCost.books;
                          const canEarlyUnlock = !unlocked && Boolean(onUnlockNurtureSkillEarly) && gold >= req.earlyGoldCost;
                          const unlockLabel =
                            req.promotionTier <= 0
                              ? '초기 개방'
                              : `${getPromotionLabel(req.promotionTier as HeroPromotionTier)} 또는 Lv.${req.level}`;

                          return (
                            <div
                              key={sk.id}
                              data-testid={`nurture-skill-${sk.id}`}
                              className={`p-2 rounded border flex flex-col justify-between gap-1.5 ${
                                !unlocked
                                  ? 'bg-[#101412] border-[#2C3A33] opacity-90'
                                  : equipped
                                  ? 'bg-[#172820] border-[#5ED098]/85'
                                  : 'bg-[#131C18] border-[#334B3E]'
                              }`}
                            >
                              <div className="space-y-0.5">
                                <div className="flex items-center justify-between gap-1.5 text-xs">
                                  <button
                                    type="button"
                                    onClick={() => setSkillModalId(sk.id)}
                                    className="font-bold text-[#EBFFF4] hover:text-[#9CF0C4] truncate text-left cursor-pointer"
                                  >
                                    {idx + 1}. {getSkillDisplayName(sk, lv)}
                                  </button>
                                  <div className="flex items-center gap-1 shrink-0">
                                    {sk.isPassive && (
                                      <span className="px-1 rounded bg-[#2A1D3D] text-[#D7BDF2] text-[10px] font-bold">
                                        패시브
                                      </span>
                                    )}
                                    {unlocked ? (
                                      <span
                                        className="font-mono-num text-[10.5px] font-bold"
                                        style={{ color: getSkillGradeColor(grade) }}
                                      >
                                        {getSkillGradeBadgeLabel(lv)}
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-0.5 text-[10px] text-[#C8B297]">
                                        <Lock className="w-2.5 h-2.5" />
                                        {unlockLabel}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <p className="text-[10.5px] text-[#B8D0C3] line-clamp-2">{sk.description}</p>
                              </div>

                              <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#26382F]">
                                {unlocked ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => onToggleNurtureSkill?.(hero.id, sk.id)}
                                      className={`px-2 py-0.5 rounded text-[10.5px] font-bold cursor-pointer ${
                                        equipped
                                          ? 'bg-[#2E7D46] hover:bg-[#C93B3B] text-white'
                                          : 'bg-[#5ED098] hover:brightness-110 text-[#0D1E15]'
                                      }`}
                                    >
                                      {equipped ? '장착 중 (해제)' : '장착'}
                                    </button>
                                    {promoCost ? (
                                      <button
                                        type="button"
                                        disabled={!canPromo}
                                        onClick={() => onUpgradeSkill(hero.id, sk.id)}
                                        className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${
                                          canPromo
                                            ? 'bg-[#243D30] hover:bg-[#2E4F3E] border border-[#5ED098]/70 text-[#DDFEEE] cursor-pointer'
                                            : 'bg-[#17211C] text-[#607569] cursor-not-allowed'
                                        }`}
                                      >
                                        {getSkillGradeBadgeLabel(lv + 1)} 승급 ({promoCost.gold}은
                                        {promoCost.books > 0 ? `·${promoCost.books}석` : ''})
                                      </button>
                                    ) : (
                                      <span className="text-[10px] font-bold text-[#F5D689]">전설 Lv.5 극의</span>
                                    )}
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={!canEarlyUnlock}
                                    onClick={() => {
                                      if (!onUnlockNurtureSkillEarly) return;
                                      const res = onUnlockNurtureSkillEarly(hero.id, sk.id);
                                      setNurtureFeedback(res.message);
                                    }}
                                    className={`w-full inline-flex items-center justify-center gap-1 px-2 py-1 rounded text-[10.5px] font-bold ${
                                      canEarlyUnlock
                                        ? 'bg-[#294A39] hover:bg-[#34614A] border border-[#5ED098]/80 text-[#E7FFF2] cursor-pointer'
                                        : 'bg-[#171D1A] border border-[#2B3731] text-[#6E8076] cursor-not-allowed'
                                    }`}
                                  >
                                    <Unlock className="w-3 h-3" />
                                    은화 조기 개방 ({req.earlyGoldCost}은) · 또는 {unlockLabel}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Source 2: 아이템 장착 스킬 (무제한 · 중복 제외) */}
                    <div data-testid="hero-item-skills-section" className="rounded-lg border border-[#C6933E]/65 bg-[#1D160F] p-2.5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-extrabold text-[#F5D689] flex items-center gap-1.5">
                            <Crown className="w-3.5 h-3.5 text-[#E5B85C]" />
                            ② 보물 장착 스킬 · 무제한 적용 (중복 자동 제외 · {allItemSkillEntries.length}개 활성)
                          </div>
                          <div className="text-[10.5px] text-[#CEBEA3]">
                            장착한 무기·방어구·투구·장갑·서적·반지·배·전마·군기의 스킬은 개수 제한 없이 모두 적용되며, 같은 스킬이 겹칠 경우 중복 적용은 제외됩니다.
                          </div>
                        </div>
                        {onOpenTreasureShop && (
                          <button
                            type="button"
                            onClick={onOpenTreasureShop}
                            className="px-2 py-1 rounded border border-[#9E753B] bg-[#2D2014] hover:bg-[#3E2B1B] text-[10.5px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                          >
                            보물 상점 →
                          </button>
                        )}
                      </div>

                      {allItemSkillEntries.length === 0 ? (
                        <div className="p-2.5 rounded border border-dashed border-[#4D3B26] bg-[#14100B] text-[11px] text-[#9E8B74]">
                          현재 장착한 보물에서 부여된 스킬이 없습니다. [보물] 탭에서 무기·장비를 장착해 보세요.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 @xl:grid-cols-2 gap-1.5">
                          {allItemSkillEntries.map(({ skillId, itemNames }) => {
                            const sk = SKILLS[skillId];
                            if (!sk) return null;
                            return (
                              <div
                                key={skillId}
                                className="p-2 rounded border border-[#B08338]/75 bg-[#261C12] flex flex-col justify-between gap-1"
                              >
                                <div className="flex items-center justify-between gap-1.5 text-xs">
                                  <button
                                    type="button"
                                    onClick={() => setSkillModalId(skillId)}
                                    className="font-bold text-[#FFF1D0] hover:text-[#F5D689] truncate text-left cursor-pointer"
                                  >
                                    {sk.name}
                                  </button>
                                  <span className="px-1.5 py-0.5 rounded bg-[#3B2A15] text-[10px] font-bold text-[#F5D689] shrink-0">
                                    상시 적용 (무제한)
                                  </span>
                                </div>
                                <div className="text-[10px] text-[#86EFAC] truncate">
                                  출처: {itemNames.join(', ')}
                                  {itemNames.length > 1 ? ' (중복 1회만 적용)' : ''}
                                </div>
                                <p className="text-[10.5px] text-[#CDBDA6] line-clamp-2">{sk.description}</p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Source 3: 뽑기(룰렛) 전술 비서 스킬 (최대 6개) */}
                    <div className="rounded-lg border border-[#6E5333] bg-[#1A130E] p-2.5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="text-xs font-extrabold text-[#F5D689]">
                            ③ 룰렛 전술 스킬 편성 ({hero.equippedSkillIds.length} / {MAX_EQUIPPED_SKILLS}슬롯 장착)
                          </div>
                          <div className="text-[10.5px] text-[#B7A68F]">
                            상점 랜덤 룰렛에서 얻은 전술 비서를 최대 6개까지 자유롭게 장착·교체하고 C→SS 승급하세요.
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {onOpenSkillGacha && (
                            <button
                              type="button"
                              onClick={onOpenSkillGacha}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-gradient-to-b from-[#E3B860] to-[#C29237] hover:brightness-110 text-[#14100A] text-[11px] font-bold cursor-pointer whitespace-nowrap"
                            >
                              <Dices className="w-3.5 h-3.5" />
                              <span>상점 랜덤 룰렛</span>
                            </button>
                          )}
                          {onOpenSkillCodex && (
                            <button
                              type="button"
                              onClick={onOpenSkillCodex}
                              className="px-2 py-1 rounded border border-[#7C603A] bg-[#2D2117] hover:bg-[#3E2E20] text-[11px] font-bold text-[#F0D395] cursor-pointer whitespace-nowrap"
                            >
                              전체 도감
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Active 6 Equipped Slots Summary */}
                      <div className="grid grid-cols-3 @xl:grid-cols-6 gap-1.5">
                        {Array.from({ length: MAX_EQUIPPED_SKILLS }).map((_, slotIdx) => {
                          const sid = hero.equippedSkillIds[slotIdx];
                          const sk = sid ? SKILLS[sid] : null;
                          const lv = sid ? hero.skillLevels[sid] ?? 1 : 1;
                          const grade = getSkillGrade(lv);
                          const slotMode = sk ? getSkillLevelSystem(sk) : 'NONE';
                          const slotBadge = sk
                            ? getSkillLevelBadgeText(sk, lv, {
                                gongsunSkillLv: masterEligible ? gongsunSkillLv : undefined,
                              })
                            : null;
                          const slotBadgeColor =
                            slotMode === 'STAGE' ? '#F5D07B' : getSkillGradeColor(grade);
                          return (
                            <button
                              key={slotIdx}
                              type="button"
                              disabled={!sk}
                              onClick={() => sk && setSkillModalId(sk.id)}
                              className={`p-1.5 rounded border text-left transition-colors ${
                                sk
                                  ? 'bg-[#2B2017] border-[#D4A853]/80 hover:border-[#FFE08A] cursor-pointer'
                                  : 'bg-[#15100C] border-dashed border-[#443325] cursor-default'
                              }`}
                            >
                              <div className="flex items-center justify-between text-[10px] font-mono-num">
                                <span className="text-[#9E8B74]">슬롯 {slotIdx + 1}</span>
                                {sk && slotBadge && (
                                  <span style={{ color: slotBadgeColor }} className="font-bold">
                                    {slotBadge}
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] font-bold text-[#F5ECD9] truncate mt-0.5">
                                {sk ? getSkillDisplayName(sk, lv) : '빈 슬롯'}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Learned Tactical & Signature Skills List */}
                      <div className="grid grid-cols-1 @xl:grid-cols-2 gap-1.5">
                        {tacticalSkillIds.map((sid) => {
                          const sk = SKILLS[sid];
                          if (!sk) return null;
                          const isSig = sid === tpl.signatureSkillId;
                          const isMasterSkill = masterEligible && sid === GONGSUNZAN_MASTER_SKILL_META.id;
                          const isRegSk = regimentSkillIds.includes(sid);
                          const lv = isMasterSkill ? 5 : hero.skillLevels[sid] ?? 1;
                          const levelMode = getSkillLevelSystem(sk);
                          const hasLvSys = hasSkillLevelSystem(sk);
                          const isStageSkill = levelMode === 'STAGE';
                          const grade = getSkillGrade(lv);
                          const badgeText = getSkillLevelBadgeText(sk, lv, {
                            gongsunSkillLv: masterEligible ? gongsunSkillLv : undefined,
                          }) ?? sk.gradeLabel ?? null;
                          const gradeColor = isMasterSkill
                            ? '#F5D689'
                            : isStageSkill
                            ? '#F5D07B'
                            : sk.gradeLabel
                            ? '#BA85E8'
                            : hasLvSys
                            ? getSkillGradeColor(grade)
                            : '#9FD8B4';
                          const equipped = isSig || isMasterSkill || isRegSk || hero.equippedSkillIds.includes(sid);
                          const compatible =
                            sk.learnableFamilies === 'ALL' || sk.learnableFamilies.includes(cls.family);
                          const promoCost = !isMasterSkill && !isRegSk ? getSkillPromoteCost(lv, sk) : null;
                          const nextBadge = promoCost ? getSkillLevelBadgeText(sk, lv + 1) : null;
                          const canPromo =
                            promoCost !== null && gold >= promoCost.gold && stones >= promoCost.books;

                          return (
                            <div
                              key={sid}
                              className={`p-2 rounded border flex flex-col justify-between gap-1.5 ${
                                equipped
                                  ? 'bg-[#281E15] border-[#D4A853]/85'
                                  : 'bg-[#19120D] border-[#443326]'
                              }`}
                            >
                              <div className="space-y-0.5">
                                <div className="flex items-center justify-between gap-1.5 text-xs">
                                  <button
                                    type="button"
                                    onClick={() => setSkillModalId(sid)}
                                    className="font-bold text-[#F5ECD9] hover:text-[#F5D07B] truncate text-left cursor-pointer"
                                  >
                                    {getSkillDisplayName(sk, lv)}
                                  </button>
                                  <div className="flex items-center gap-1 shrink-0">
                                    {sk.isPassive && (
                                      <span className="px-1 rounded bg-[#2A1D3D] text-[#D7BDF2] text-[10px] font-bold">
                                        패시브
                                      </span>
                                    )}
                                    {badgeText ? (
                                      <span className="font-mono-num text-[10.5px] font-bold" style={{ color: gradeColor }}>
                                        {badgeText}
                                      </span>
                                    ) : (
                                      <span className="text-[10px] font-semibold text-[#8FD1A9]">고정</span>
                                    )}
                                  </div>
                                </div>
                                <p className="text-[10.5px] text-[#C5B6A2] line-clamp-2">{sk.description}</p>
                              </div>

                              <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#3B2C20]">
                                {isSig || isMasterSkill || isRegSk ? (
                                  <span className="text-[10px] font-bold text-[#E5BC66]">
                                    {isMasterSkill
                                      ? '명장 전용 스킬'
                                      : isRegSk
                                      ? `${assignedSpecialReg?.def.name ?? '병종'} Lv.1+ 습득`
                                      : '고유 상시 장착'}
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={!compatible && !equipped}
                                    onClick={() => onToggleSkill(hero.id, sid)}
                                    className={`px-2 py-0.5 rounded text-[10.5px] font-bold cursor-pointer ${
                                      equipped
                                        ? 'bg-[#2E7D46] hover:bg-[#C93B3B] text-white'
                                        : compatible
                                        ? 'bg-[#C99C4A] hover:bg-[#DFB25E] text-[#1A120A]'
                                        : 'bg-[#241B14] text-[#6E5C4A] cursor-not-allowed'
                                    }`}
                                  >
                                    {equipped ? '장착 중 (해제)' : compatible ? '장착' : '병종 불일치'}
                                  </button>
                                )}

                                {isMasterSkill ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setMasterSubView('SKILL');
                                      handleSwitchMainTab('MASTER');
                                    }}
                                    className="px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap bg-[#36291D] hover:bg-[#493727] border border-[#8F7043] text-[#F3DFB1] cursor-pointer"
                                  >
                                    명장 강화 이동 →
                                  </button>
                                ) : !isRegSk && promoCost ? (
                                  <button
                                    type="button"
                                    disabled={!canPromo}
                                    onClick={() => onUpgradeSkill(hero.id, sid)}
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${
                                      canPromo
                                        ? 'bg-[#36291D] hover:bg-[#493727] border border-[#8F7043] text-[#F3DFB1] cursor-pointer'
                                        : 'bg-[#221A13] text-[#6A5A49] cursor-not-allowed'
                                    }`}
                                  >
                                    {nextBadge ?? getSkillGradeBadgeLabel(lv + 1)} {isStageSkill ? '연마' : '승급'} ({promoCost.gold}은{promoCost.books > 0 ? `·${promoCost.books}석` : ''})
                                  </button>
                                ) : (
                                  <span
                                    className="text-[10px] font-bold"
                                    style={{ color: !hasLvSys ? '#8FD1A9' : isStageSkill ? '#F5D07B' : '#BA85E8' }}
                                  >
                                    {isRegSk
                                      ? '특수 병종 전용'
                                      : !hasLvSys
                                      ? '레벨 없음 (고정)'
                                      : isStageSkill
                                      ? `${lv}단계 극의`
                                      : '전설 Lv.5 극의'}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Source 4: 연무장 비전 스킬 (최대 6개) */}
                    <div data-testid="hero-training-skills-section" className="rounded-lg border border-[#4E84B8]/65 bg-[#101822] p-2.5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-extrabold text-[#9ED2FF] flex items-center gap-1.5">
                            <Target className="w-3.5 h-3.5 text-[#6EB4F2]" />
                            ④ 연무장 비전 스킬 ({equippedTrainingIds.length} / {MAX_TRAINING_SKILLS}슬롯 장착)
                          </div>
                          <div className="text-[10.5px] text-[#A8C1DA]">
                            연무장 전용 스킬 뽑기에서 획득해 전수한 비전 스킬을 최대 6개까지 추가 장착할 수 있습니다.
                          </div>
                        </div>
                        {onOpenTrainingGround && (
                          <button
                            type="button"
                            onClick={onOpenTrainingGround}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#234C78] hover:bg-[#2F6399] border border-[#6EB4F2]/75 text-[#EAF5FF] text-[11px] font-bold cursor-pointer whitespace-nowrap"
                          >
                            <Target className="w-3.5 h-3.5" />
                            <span>연무장 이동 →</span>
                          </button>
                        )}
                      </div>

                      {learnedTrainingIds.length === 0 ? (
                        <div className="p-2.5 rounded border border-dashed border-[#345373] bg-[#0B1119] text-[11px] text-[#90ACC7]">
                          아직 습득한 연무장 스킬이 없습니다. [연무장] 탭에서 전용 스킬을 뽑아 전수해 보세요.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 @xl:grid-cols-2 gap-1.5">
                          {learnedTrainingIds.map((sid) => {
                            const sk = SKILLS[sid];
                            if (!sk) return null;
                            const equipped = equippedTrainingIds.includes(sid);
                            const lv = hero.skillLevels[sid] ?? 1;
                            const grade = getSkillGrade(lv);
                            const promoCost = getSkillPromoteCost(lv, sk);
                            const canPromo =
                              promoCost !== null && gold >= promoCost.gold && stones >= promoCost.books;

                            return (
                              <div
                                key={sid}
                                className={`p-2 rounded border flex flex-col justify-between gap-1.5 ${
                                  equipped
                                    ? 'bg-[#172638] border-[#6EB4F2]/85'
                                    : 'bg-[#121A24] border-[#2C4259]'
                                }`}
                              >
                                <div className="space-y-0.5">
                                  <div className="flex items-center justify-between gap-1.5 text-xs">
                                    <button
                                      type="button"
                                      onClick={() => setSkillModalId(sid)}
                                      className="font-bold text-[#EAF4FF] hover:text-[#9ED2FF] truncate text-left cursor-pointer"
                                    >
                                      {getSkillDisplayName(sk, lv)}
                                    </button>
                                    <div className="flex items-center gap-1 shrink-0">
                                      {sk.isPassive && (
                                        <span className="px-1 rounded bg-[#2A1D3D] text-[#D7BDF2] text-[10px] font-bold">
                                          패시브
                                        </span>
                                      )}
                                      <span
                                        className="font-mono-num text-[10.5px] font-bold"
                                        style={{ color: getSkillGradeColor(grade) }}
                                      >
                                        {getSkillGradeBadgeLabel(lv)}
                                      </span>
                                    </div>
                                  </div>
                                  <p className="text-[10.5px] text-[#B4C8DE] line-clamp-2">{sk.description}</p>
                                </div>
                                <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#23354A]">
                                  <button
                                    type="button"
                                    onClick={() => onToggleTrainingSkill?.(hero.id, sid)}
                                    className={`px-2 py-0.5 rounded text-[10.5px] font-bold cursor-pointer ${
                                      equipped
                                        ? 'bg-[#2E7D46] hover:bg-[#C93B3B] text-white'
                                        : 'bg-[#6EB4F2] hover:brightness-110 text-[#0A1624]'
                                    }`}
                                  >
                                    {equipped ? '장착 중 (해제)' : '장착'}
                                  </button>
                                  {promoCost ? (
                                    <button
                                      type="button"
                                      disabled={!canPromo}
                                      onClick={() => onUpgradeSkill(hero.id, sid)}
                                      className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${
                                        canPromo
                                          ? 'bg-[#1E334B] hover:bg-[#284566] border border-[#6EB4F2]/70 text-[#EAF4FF] cursor-pointer'
                                          : 'bg-[#141E2B] text-[#5B7087] cursor-not-allowed'
                                      }`}
                                    >
                                      {getSkillGradeBadgeLabel(lv + 1)} 승급 ({promoCost.gold}은
                                      {promoCost.books > 0 ? `·${promoCost.books}석` : ''})
                                    </button>
                                  ) : (
                                    <span className="text-[10px] font-bold text-[#F5D689]">전설 Lv.5 극의</span>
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

                {abilitySubTab === 'FORMATION' && (
                  /* ABILITY -> '진형' Sub-Tab (8 Formations + Grade System C -> B -> A -> S -> SS) */
                  <div data-testid="hero-formation-tab" className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto pr-1 overscroll-contain">
                    <div className="p-2.5 rounded border border-[#6E5333] bg-[#1C140F] flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-[#F5D689] flex items-center gap-1.5">
                          <span>현재 진형: {FORMATIONS[heroFormId].name}</span>
                          <span
                            className="px-1.5 py-0.5 rounded bg-[#140F0B] border text-[10px] font-mono-num"
                            style={{ color: heroFormGrade.color, borderColor: `${heroFormGrade.color}88` }}
                          >
                            {heroFormGrade.label}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-[#C8B8A0]">
                          {heroSlot?.row === 'BACK'
                            ? FORMATIONS[heroFormId].backBonusLabel
                            : FORMATIONS[heroFormId].frontBonusLabel}{' '}
                          · {heroFormGrade.bonusDesc}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowSquadModal(true)}
                        className="px-2.5 py-1 rounded border border-[#8F7043] bg-[#2D2117] hover:bg-[#3E2E20] text-[11px] font-bold text-[#F0D395] cursor-pointer whitespace-nowrap"
                      >
                        8인 출정 배치판
                      </button>
                    </div>

                    <div className="grid grid-cols-1 @xl:grid-cols-2 gap-2">
                      {FORMATION_ORDER.map((fid) => {
                        const f = FORMATIONS[fid];
                        const fLv = formationLevels?.[fid] ?? 1;
                        const gradeDef = getFormationGradeDef(fLv);
                        const nextGradeDef = fLv < MAX_FORMATION_LEVEL ? getFormationGradeDef(fLv + 1) : null;
                        const upCost = getFormationUpgradeCost(fLv);
                        const canUp =
                          upCost !== null &&
                          gold >= upCost.gold &&
                          wood >= upCost.wood &&
                          stone >= upCost.stone;
                        const isSelected = heroFormId === fid;

                        return (
                          <div
                            key={fid}
                            className={`p-2.5 rounded border flex flex-col justify-between gap-1.5 ${
                              isSelected
                                ? 'bg-[#1A293B] border-[#66C7FF]'
                                : 'bg-[#19120D] border-[#4A3829]'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className="text-xs font-bold text-[#F5ECD9] truncate">
                                    {FORMATION_SHORT_NAME[fid].glyph} {f.name}
                                  </span>
                                  <span
                                    className="px-1.5 py-0.5 rounded bg-[#120D09] border text-[10px] font-mono-num font-bold shrink-0"
                                    style={{ color: gradeDef.color, borderColor: `${gradeDef.color}88` }}
                                  >
                                    {gradeDef.grade}등급
                                  </span>
                                </div>
                                <span className="text-[10px] text-[#D4A853] shrink-0">{f.roleTag}</span>
                              </div>
                              <div className="text-[10px] text-[#B7A68F]">{f.subtitle}</div>
                              <div className="text-[10px] font-mono-num text-[#75D488]">
                                전열: {f.frontBonusLabel}
                              </div>
                              <div className="text-[10px] font-mono-num text-[#7CC4FA]">
                                후열: {f.backBonusLabel}
                              </div>
                              <div className="text-[10px] text-[#9E8B74]">
                                유리: {f.beatsList.map((id) => FORMATIONS[id].name.split(' ')[0]).join('·')} / 불리:{' '}
                                {f.weakToList.map((id) => FORMATIONS[id].name.split(' ')[0]).join('·')}
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/10">
                              <button
                                type="button"
                                onClick={() => onChangeHeroFormation(hero.id, fid)}
                                className={`px-2.5 py-1 rounded text-[10.5px] font-bold cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#0E8AE0] text-white'
                                    : 'bg-[#2C2117] hover:bg-[#3F2E1F] text-[#F3DFB1] border border-[#6E5333]'
                                }`}
                              >
                                {isSelected ? '적용 중' : '진형 선택'}
                              </button>

                              {upCost && nextGradeDef ? (
                                <button
                                  type="button"
                                  disabled={!canUp}
                                  onClick={() => onUpgradeFormationDoctrine(fid)}
                                  className={`px-2.5 py-1 rounded text-[10px] font-bold whitespace-nowrap ${
                                    canUp
                                      ? 'bg-[#2E7D46] hover:bg-[#399756] text-white cursor-pointer'
                                      : 'bg-[#261D15] text-[#6E5C4B] cursor-not-allowed'
                                  }`}
                                >
                                  {nextGradeDef.grade}등급 승급 ({upCost.gold}은·{upCost.wood}목·{upCost.stone}석)
                                </button>
                              ) : (
                                <span className="text-[10.5px] font-bold text-[#FF6B4A]">SS 최고등급</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: 보물 (무기·방어구·서적·투구·장갑·배·전마·군기 슬롯 장착 보드) */}
            {resolvedActiveTab === 'TREASURE' && (() => {
              const equippedSummaryEntries = ALL_TREASURE_SLOT_METAS.map((meta) => {
                const instId = hero.equippedItems[meta.slot];
                const invItem = instId ? inventory.find((i) => i.instanceId === instId) : undefined;
                const itemTpl = invItem ? ITEM_TEMPLATES[invItem.templateId] : undefined;
                return { meta, invItem, itemTpl };
              });

              const equippedCount = equippedSummaryEntries.filter((e) => Boolean(e.itemTpl)).length;

              const totalBonusMap: Record<string, number> = {};
              const activeTreasureSkillButtons: {
                key: string;
                template: ItemTemplate;
                skillId: string;
                name: string;
              }[] = [];

              for (const entry of equippedSummaryEntries) {
                if (!entry.itemTpl) continue;
                const st = getItemStatsWithUpgrade(entry.itemTpl.id, entry.invItem?.upgradeLevel ?? 0);
                for (const [k, v] of Object.entries(st)) {
                  if (typeof v === 'number' && v !== 0) {
                    totalBonusMap[k] = (totalBonusMap[k] ?? 0) + v;
                  }
                }
                for (const sk of entry.itemTpl.treasureSkills ?? []) {
                  activeTreasureSkillButtons.push({
                    key: `${entry.itemTpl.id}_${sk.id}`,
                    template: entry.itemTpl,
                    skillId: sk.id,
                    name: sk.name,
                  });
                }
              }

              const orderedStatKeys = ['atk', 'mag', 'def', 'hp', 'str', 'int', 'ldr', 'agi', 'crit', 'move'];
              const bonusChips = orderedStatKeys
                .filter((k) => (totalBonusMap[k] ?? 0) > 0)
                .map((k) => ({
                  key: k,
                  label: TREASURE_STAT_LABEL_KO[k] ?? k.toUpperCase(),
                  value: `${totalBonusMap[k]}${k === 'crit' ? '%' : ''}`,
                }));

              const renderSlotTile = (meta: TreasureSlotMeta) => {
                const instId = hero.equippedItems[meta.slot];
                const eqInst = instId ? inventory.find((i) => i.instanceId === instId) : undefined;
                const eqTpl = eqInst ? ITEM_TEMPLATES[eqInst.templateId] : undefined;
                const ownedCount = inventory.filter(
                  (i) => ITEM_TEMPLATES[i.templateId]?.slot === meta.slot
                ).length;

                return (
                  <button
                    key={meta.slot}
                    type="button"
                    data-testid={`hero-${meta.slot.toLowerCase()}-equip-section`}
                    onClick={() => setEquippingSlot(meta.slot)}
                    className="group flex flex-col items-center gap-1.5 cursor-pointer focus:outline-none"
                    title={eqTpl ? `${eqTpl.name} (${meta.label}) 변경/해제` : `${meta.label} 장착`}
                  >
                    <div
                      className={`relative ${
                        compact
                          ? 'w-[58px] h-[58px]'
                          : 'w-[66px] h-[66px] @sm:w-[76px] @sm:h-[76px] @2xl:w-[86px] @2xl:h-[86px]'
                      } rounded-sm flex items-center justify-center overflow-hidden transition-all duration-150 group-hover:-translate-y-0.5 ${
                        eqTpl
                          ? 'bg-[#1F150E] shadow-[0_6px_16px_rgba(0,0,0,0.6)]'
                          : 'bg-[#1D1510]/90 border border-[#68523D] group-hover:border-[#D4A853] shadow-[inset_0_2px_10px_rgba(0,0,0,0.65)]'
                      }`}
                      style={
                        eqTpl
                          ? {
                              border: `2px solid ${RARITY_COLORS[eqTpl.rarity] ?? '#D4A853'}`,
                              boxShadow: `0 0 14px ${(RARITY_COLORS[eqTpl.rarity] ?? '#D4A853')}33`,
                            }
                          : undefined
                      }
                    >
                      {eqTpl ? (
                        <>
                          <ItemArt
                            src={eqTpl.imageUrl}
                            slot={meta.slot}
                            weaponType={eqTpl.weaponType}
                            isFlag={meta.slot === 'FLAG'}
                            name={eqTpl.name}
                            rarity={eqTpl.rarity}
                            size="lg"
                            className="!w-full !h-full !rounded-none !border-0"
                          />
                          <span
                            className="absolute top-0.5 left-0.5 px-1 py-[1px] rounded-xs text-[9px] font-black leading-none bg-black/75 border border-white/15"
                            style={{ color: RARITY_COLORS[eqTpl.rarity] }}
                          >
                            {RARITY_KO[eqTpl.rarity].slice(0, 1)}
                          </span>
                          {(eqInst?.upgradeLevel ?? 0) > 0 && (
                            <span className="absolute top-0.5 right-0.5 px-1 py-[1px] rounded-xs bg-[#9E2B20] border border-[#F2C96B] text-[9px] font-mono-num font-black text-[#FFF3D4] leading-none">
                              +{eqInst?.upgradeLevel}
                            </span>
                          )}
                          <span className="absolute bottom-0.5 right-0.5 px-1 py-[1px] rounded-xs bg-black/75 text-[8.5px] font-bold text-[#EDE0C8] leading-none">
                            {meta.label}
                          </span>
                        </>
                      ) : (
                        <>
                          <SlotSilhouetteIcon slot={meta.slot} />
                          <Plus
                            className="absolute w-5 h-5 @sm:w-6 @sm:h-6 text-[#EFE0BE] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] transition-transform duration-150 group-hover:scale-110"
                            strokeWidth={2.4}
                          />
                          {ownedCount > 0 && (
                            <span className="absolute top-0.5 right-0.5 px-1 py-[1px] rounded-xs bg-[#2B2014]/90 border border-[#C89F54]/70 text-[9px] font-mono-num font-bold text-[#F5D689] leading-none">
                              {ownedCount}
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    <div className="w-full max-w-[88px] text-center leading-tight">
                      <div
                        className="text-[11px] @sm:text-xs font-bold truncate"
                        style={{
                          color: eqTpl ? RARITY_COLORS[eqTpl.rarity] ?? '#F5E6C8' : '#E3D3B8',
                        }}
                      >
                        {eqTpl ? `${eqTpl.name}${(eqInst?.upgradeLevel ?? 0) > 0 ? ` +${eqInst?.upgradeLevel}` : ''}` : meta.label}
                      </div>
                    </div>
                  </button>
                );
              };

              const unlockedSpecialRegimentsCount = SPECIAL_REGIMENTS.filter(
                (r) => getSpecialRegimentState(r.id, specialRegiments).unlocked
              ).length;
              const troopSlotImgSrc = assignedSpecialReg
                ? assignedSpecialReg.def.imageUrl
                : TROOP_ART_BY_CLASS[activeTroopClass];

              const renderSingleTroopSlotTile = () => (
                <button
                  key="SINGLE_TROOP_SLOT"
                  type="button"
                  data-testid="hero-troop-equip-section"
                  onClick={() => setShowTroopManageModal(true)}
                  className="group flex flex-col items-center gap-1.5 cursor-pointer focus:outline-none"
                  title={
                    assignedSpecialReg
                      ? `${assignedSpecialReg.def.name} Lv.${assignedSpecialReg.state.level} (병종 변경/해제)`
                      : `${cls.name} (병종 UI 습득 병종 착용)`
                  }
                >
                  <div
                    className={`relative ${
                      compact
                        ? 'w-[58px] h-[58px]'
                        : 'w-[66px] h-[66px] @sm:w-[76px] @sm:h-[76px] @2xl:w-[86px] @2xl:h-[86px]'
                    } rounded-sm flex items-center justify-center overflow-hidden transition-all duration-150 group-hover:-translate-y-0.5 bg-[#1F150E] shadow-[0_6px_16px_rgba(0,0,0,0.6)]`}
                    style={{
                      border: assignedSpecialReg
                        ? assignedSpecialReg.isHeirloom
                          ? '2px solid #55B985'
                          : '2px solid #E5BC66'
                        : '2px solid #8F7043',
                      boxShadow: assignedSpecialReg
                        ? assignedSpecialReg.isHeirloom
                          ? '0 0 14px rgba(85,185,133,0.32)'
                          : '0 0 14px rgba(229,188,102,0.28)'
                        : undefined,
                    }}
                  >
                    {troopSlotImgSrc ? (
                      <img
                        src={troopSlotImgSrc}
                        alt={assignedSpecialReg ? assignedSpecialReg.def.name : cls.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <SlotSilhouetteIcon slot="TROOP" />
                    )}
                    <span
                      className="absolute top-0.5 left-0.5 px-1 py-[1px] rounded-xs text-[9px] font-black leading-none bg-black/80 border border-white/15"
                      style={{
                        color: assignedSpecialReg
                          ? assignedSpecialReg.isHeirloom
                            ? '#75E2A6'
                            : '#F5D689'
                          : '#D8C7A8',
                      }}
                    >
                      {assignedSpecialReg
                        ? assignedSpecialReg.isHeirloom
                          ? '전승'
                          : '특수'
                        : cls.tier === 2
                        ? '정예'
                        : '정규'}
                    </span>
                    {assignedSpecialReg ? (
                      <span className="absolute top-0.5 right-0.5 px-1 py-[1px] rounded-xs bg-black/80 border border-[#D4A853]/50 text-[8.5px] font-mono-num font-bold text-[#F5D689] leading-none">
                        Lv.{assignedSpecialReg.state.level}
                      </span>
                    ) : (
                      unlockedSpecialRegimentsCount > 0 && (
                        <span className="absolute top-0.5 right-0.5 px-1 py-[1px] rounded-xs bg-[#2B2014]/90 border border-[#C89F54]/70 text-[9px] font-mono-num font-bold text-[#F5D689] leading-none">
                          {unlockedSpecialRegimentsCount}
                        </span>
                      )
                    )}
                    <span className="absolute bottom-0.5 right-0.5 px-1 py-[1px] rounded-xs bg-black/80 text-[8.5px] font-bold text-[#EDE0C8] leading-none">
                      병종
                    </span>
                  </div>

                  <div className="w-full max-w-[88px] text-center leading-tight">
                    <div
                      className="text-[11px] @sm:text-xs font-bold truncate"
                      style={{
                        color: assignedSpecialReg
                          ? assignedSpecialReg.isHeirloom
                            ? '#75E2A6'
                            : '#F5D689'
                          : '#EFE2C6',
                      }}
                    >
                      {assignedSpecialReg ? assignedSpecialReg.def.name : cls.name}
                    </div>
                  </div>
                </button>
              );

              const unlockedStrategicFlagsCount = STRATEGIC_FLAGS.filter(
                (f) => getStrategicFlagState(f.id, strategicFlags).unlocked
              ).length;

              const renderSingleFlagSlotTile = () => (
                <button
                  key="SINGLE_FLAG_SLOT"
                  type="button"
                  data-testid="hero-flag-equip-section"
                  onClick={() => setShowFlagManageModal(true)}
                  className="group flex flex-col items-center gap-1.5 cursor-pointer focus:outline-none"
                  title={
                    assignedStrategicFlag
                      ? `${assignedStrategicFlag.def.name} Lv.${assignedStrategicFlag.state.level} (깃발 변경/해제)`
                      : '깃발 UI 습득 전장 군기 착용 (1종 1인)'
                  }
                >
                  <div
                    className={`relative ${
                      compact
                        ? 'w-[58px] h-[58px]'
                        : 'w-[66px] h-[66px] @sm:w-[76px] @sm:h-[76px] @2xl:w-[86px] @2xl:h-[86px]'
                    } rounded-sm flex items-center justify-center overflow-hidden transition-all duration-150 group-hover:-translate-y-0.5 ${
                      assignedStrategicFlag
                        ? 'bg-[#1F150E] shadow-[0_6px_16px_rgba(0,0,0,0.6)]'
                        : 'bg-[#1D1510]/90 border border-[#68523D] group-hover:border-[#D4A853] shadow-[inset_0_2px_10px_rgba(0,0,0,0.65)]'
                    }`}
                    style={
                      assignedStrategicFlag
                        ? {
                            border: assignedStrategicFlag.isHeirloom
                              ? '2px solid #55B985'
                              : `2px solid ${assignedStrategicFlag.def.rarityColor}`,
                            boxShadow: assignedStrategicFlag.isHeirloom
                              ? '0 0 14px rgba(85,185,133,0.32)'
                              : `0 0 14px ${assignedStrategicFlag.def.rarityColor}33`,
                          }
                        : undefined
                    }
                  >
                    {assignedStrategicFlag ? (
                      <>
                        <img
                          src={assignedStrategicFlag.def.imageUrl}
                          alt={assignedStrategicFlag.def.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                        <span
                          className="absolute top-0.5 left-0.5 px-1 py-[1px] rounded-xs text-[9px] font-black leading-none bg-black/80 border border-white/15"
                          style={{
                            color: assignedStrategicFlag.isHeirloom
                              ? '#75E2A6'
                              : assignedStrategicFlag.def.rarityColor,
                          }}
                        >
                          {assignedStrategicFlag.isHeirloom ? '전승' : '군기'}
                        </span>
                        <span className="absolute top-0.5 right-0.5 px-1 py-[1px] rounded-xs bg-black/80 border border-[#D4A853]/50 text-[8.5px] font-mono-num font-bold text-[#F5D689] leading-none">
                          Lv.{assignedStrategicFlag.state.level}
                        </span>
                        <span className="absolute bottom-0.5 right-0.5 px-1 py-[1px] rounded-xs bg-black/80 text-[8.5px] font-bold text-[#EDE0C8] leading-none">
                          깃발
                        </span>
                      </>
                    ) : (
                      <>
                        <SlotSilhouetteIcon slot="FLAG" />
                        <Plus
                          className="absolute w-5 h-5 @sm:w-6 @sm:h-6 text-[#EFE0BE] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] transition-transform duration-150 group-hover:scale-110"
                          strokeWidth={2.4}
                        />
                        {unlockedStrategicFlagsCount > 0 && (
                          <span className="absolute top-0.5 right-0.5 px-1 py-[1px] rounded-xs bg-[#2B2014]/90 border border-[#C89F54]/70 text-[9px] font-mono-num font-bold text-[#F5D689] leading-none">
                            {unlockedStrategicFlagsCount}
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  <div className="w-full max-w-[88px] text-center leading-tight">
                    <div
                      className="text-[11px] @sm:text-xs font-bold truncate"
                      style={{
                        color: assignedStrategicFlag
                          ? assignedStrategicFlag.isHeirloom
                            ? '#75E2A6'
                            : assignedStrategicFlag.def.rarityColor
                          : '#E3D3B8',
                      }}
                    >
                      {assignedStrategicFlag ? assignedStrategicFlag.def.name : '깃발'}
                    </div>
                  </div>
                </button>
              );

              return (
                <div
                  data-testid="hero-treasure-board"
                  className={`flex-1 min-h-0 flex flex-col justify-between ${compact ? 'gap-1.5' : 'gap-2'} overflow-hidden`}
                >
                  {/* Top Header Strip */}
                  <div className="shrink-0 px-2.5 py-1.5 bg-gradient-to-r from-[#433325] via-[#31241A] to-transparent border-b border-[#5C4532] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Swords className="w-3.5 h-3.5 text-[#D4A853]" />
                      <span className="text-xs @sm:text-[13px] font-extrabold text-[#EFE2C6] tracking-wide">
                        병종 · 깃발 · 보물 장착
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#1B130D] border border-[#5B4532] text-[10px] font-mono-num font-bold text-[#D4A853]">
                        보물 {equippedCount} / {ALL_TREASURE_SLOT_METAS.length}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {onOpenTreasureShop && (
                        <button
                          type="button"
                          onClick={onOpenTreasureShop}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#7C6345] bg-[#281E16] hover:bg-[#38291E] hover:border-[#D4A853] text-[11px] font-bold text-[#F0D9AC] cursor-pointer whitespace-nowrap transition-colors"
                        >
                          <ShoppingBag className="w-3 h-3 text-[#E5BC66]" />
                          <span>보물 상점</span>
                        </button>
                      )}
                      <button
                        type="button"
                        data-testid="hero-troop-manage-btn"
                        onClick={() => setShowTroopManageModal(true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#7C6345] bg-[#281E16] hover:bg-[#38291E] hover:border-[#D4A853] text-[11px] font-bold text-[#F0D9AC] cursor-pointer whitespace-nowrap transition-colors"
                      >
                        <Shield className="w-3 h-3 text-[#D4A853]" />
                        <span>병종 장착</span>
                      </button>
                      <button
                        type="button"
                        data-testid="hero-flag-manage-btn"
                        onClick={() => setShowFlagManageModal(true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#7C6345] bg-[#281E16] hover:bg-[#38291E] hover:border-[#D4A853] text-[11px] font-bold text-[#F0D9AC] cursor-pointer whitespace-nowrap transition-colors"
                      >
                        <Flag className="w-3 h-3 text-[#E5BC66]" />
                        <span>깃발 장착</span>
                      </button>
                    </div>
                  </div>

                  {/* Center 2-Row Equipment Slot Showcase (5x2: 병종 + 투구·장갑·반지 + 깃발 / 무기·방어구·서적·배·전마) */}
                  <div className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain rounded-lg border border-[#4E3B2B] bg-gradient-to-b from-[#2A1F17]/95 via-[#221913]/95 to-[#1B140F]/95 px-2 @sm:px-4 py-3 flex flex-col items-center justify-center gap-4 @2xl:gap-6">
                    {/* Subtle Decorative Cloud/Wave Scrollwork in Bottom-Right */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 240 90"
                      className="pointer-events-none absolute right-2 bottom-1 w-44 h-16 text-[#8F7043]/18"
                      fill="none"
                    >
                      <path
                        d="M10 75 C40 60, 75 82, 105 64 C135 46, 165 70, 195 52 C210 42, 224 44, 234 52"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M55 82 C85 68, 120 86, 155 68 C182 54, 206 66, 228 58"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>

                    {/* Top Row: 병종(단일) · 투구 · 장갑 · 반지 · 깃발(단일) */}
                    <div className="relative z-10 grid grid-cols-5 gap-2 @sm:gap-4 @2xl:gap-6 place-items-center">
                      {renderSingleTroopSlotTile()}
                      {TREASURE_SLOT_TOP_ROW.map(renderSlotTile)}
                      {renderSingleFlagSlotTile()}
                    </div>

                    {/* Bottom Row: 무기 · 방어구 · 서적 · 배 · 전마 */}
                    <div className="relative z-10 grid grid-cols-5 gap-2 @sm:gap-4 @2xl:gap-6 place-items-center">
                      {TREASURE_SLOT_BOTTOM_ROW.map(renderSlotTile)}
                    </div>
                  </div>

                  {/* Bottom Equipped Stat Bonuses & Active Treasure Skills Strip */}
                  <div className="shrink-0 rounded-md border border-[#4D3A29] bg-[#19120D]/95 px-2.5 py-2 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="font-bold text-[#E6CE9E] shrink-0">장착 보너스</span>
                        {bonusChips.length > 0 ? (
                          bonusChips.map((ch) => (
                            <span
                              key={ch.key}
                              className="px-1.5 py-0.5 rounded bg-[#271D15] border border-[#5B4532] font-mono-num font-bold text-[#F5DEB0]"
                            >
                              {ch.label} +{ch.value}
                            </span>
                          ))
                        ) : (
                          <span className="text-[#9E8B74]">
                            상단 슬롯(+)을 눌러 보물을 장착하거나 [병종]·[깃발] 슬롯에서 습득한 편제를 착용하세요.
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setShowTroopManageModal(true)}
                          className={`px-2 py-0.5 rounded border text-[10px] font-bold cursor-pointer ${
                            assignedSpecialReg?.isHeirloom
                              ? 'border-[#55B985]/70 bg-[#13261B] text-[#75E2A6]'
                              : 'border-[#5D4632] bg-[#241B14] text-[#D7C4A2] hover:border-[#D4A853]'
                          }`}
                        >
                          {cls.name}
                          {assignedSpecialReg ? ` · ${assignedSpecialReg.def.name}` : ''}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowFlagManageModal(true)}
                          className={`px-2 py-0.5 rounded border text-[10px] font-bold cursor-pointer ${
                            assignedStrategicFlag?.isHeirloom
                              ? 'border-[#55B985]/70 bg-[#13261B] text-[#75E2A6]'
                              : assignedStrategicFlag
                              ? 'border-[#D4A853]/70 bg-[#261D12] text-[#F5D689]'
                              : 'border-[#5D4632] bg-[#241B14] text-[#9E8B74] hover:border-[#D4A853]'
                          }`}
                        >
                          {assignedStrategicFlag
                            ? `깃발 · ${assignedStrategicFlag.def.name} Lv.${assignedStrategicFlag.state.level}`
                            : '깃발 미착용'}
                        </button>
                      </div>
                    </div>

                    {activeTreasureSkillButtons.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#34271D]">
                        <span className="text-[10px] font-bold text-[#C8B290] shrink-0">
                          보물 스킬:
                        </span>
                        {activeTreasureSkillButtons.map((skBtn) => (
                          <button
                            key={skBtn.key}
                            type="button"
                            onClick={() =>
                              setTreasureSkillState({
                                template: skBtn.template,
                                skillId: skBtn.skillId,
                              })
                            }
                            className="px-2 py-0.5 rounded text-[10px] font-extrabold text-[#F5FFF7] border border-[#4FA872] hover:brightness-110 cursor-pointer"
                            style={{
                              background: 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                            }}
                          >
                            {skBtn.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* TAB 3: 명장 (공손찬 전용 명장 시스템) */}
            {resolvedActiveTab === 'MASTER' && masterEligible && (
              <div data-testid="master-ui-panel" className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
                {/* Top Sub-tabs ('명장 스킬' | '등급' | '보물') + Book Count + '초기화' */}
                <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#5C4532]">
                  <div className="flex items-center gap-1 p-0.5 rounded bg-[#18120D] border border-[#4B392A]">
                    {(
                      [
                        { id: 'SKILL', label: '명장 스킬' },
                        { id: 'RANK', label: '등급' },
                        { id: 'TREASURE', label: `보물 (${masterLoadout.equippedCount}/3)` },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        data-testid={`master-subtab-${m.id}`}
                        onClick={() => setMasterSubView(m.id)}
                        className={`px-3.5 py-1 rounded text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                          masterSubView === m.id
                            ? 'bg-gradient-to-b from-[#6B502C] to-[#49351C] border border-[#D4A853] text-[#FAF0DC]'
                            : 'text-[#C8B8A0] hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-mono-num">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#15100C] border border-[#4E3C2B] text-[#F5D689]">
                      <BookOpen className="w-3.5 h-3.5 text-[#7CB7F2]" />
                      <span>명장비결 {masterBooks.toLocaleString()}</span>
                    </span>
                    <button
                      type="button"
                      disabled={gongsunRank === 0 && gongsunSkillLv === 1}
                      onClick={() => {
                        if (!onResetGongsunMaster) return;
                        setMasterFeedback(onResetGongsunMaster());
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded border text-xs font-bold whitespace-nowrap transition-colors ${
                        gongsunRank > 0 || gongsunSkillLv > 1
                          ? 'border-[#8F7043] bg-[#2D2218] hover:bg-[#3F2F20] text-[#F3DFB1] cursor-pointer'
                          : 'border-[#3A2D21] bg-[#19120D] text-[#6E5C4A] cursor-not-allowed'
                      }`}
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>초기화</span>
                    </button>
                  </div>
                </div>

                {/* Compact Master Overview Strip */}
                <div className="shrink-0 px-2.5 py-1.5 rounded border border-[#4D3B28] bg-[#16100B] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[#F5D689] font-bold">
                      명장 등급 {gongsunRank}/8
                    </span>
                    <span className="text-[#8E7C68]">·</span>
                    <span className="text-[#88F0B4] font-bold">
                      {GONGSUNZAN_MASTER_SKILL_META.name} Lv.{gongsunSkillLv}/{gongsunSkillCap}
                    </span>
                    <span className="text-[#8E7C68]">·</span>
                    <span className="text-[#E5BC66] font-bold">
                      전용 보물 {masterLoadout.equippedCount}/3 ({masterLoadout.resonanceLabel})
                    </span>
                  </div>
                  {onOpenCitadelCraft && (
                    <button
                      type="button"
                      onClick={onOpenCitadelCraft}
                      className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#F5D689] hover:underline cursor-pointer"
                    >
                      <Hammer className="w-3 h-3" />
                      <span>성채 보물 공방 (투자 Lv.{citadelMasterForgeInvestment}) →</span>
                    </button>
                  )}
                </div>

                {masterFeedback && (
                  <div className="shrink-0 px-3 py-1.5 rounded border border-[#D4A853]/65 bg-[#241B12] text-xs font-semibold text-[#F6E4BA]">
                    {masterFeedback}
                  </div>
                )}

                {masterSubView === 'SKILL' && (
                  <div data-testid="gongsun-master-skill-panel" className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-y-auto pr-1">
                    <div className="space-y-3">
                      {/* Ornamental Skill Header */}
                      <div className="flex items-center justify-center gap-3 py-1">
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#9A7A49] to-[#D4A853]" />
                        <div className="flex items-center gap-2 text-sm font-bold text-[#F5D689] tracking-wide">
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                          <span>
                            {GONGSUNZAN_MASTER_SKILL_META.name} Lv.{gongsunSkillLv}
                          </span>
                          <span className="text-xs font-mono-num text-[#B7A68F]">/ {gongsunSkillCap}</span>
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                        </div>
                        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#9A7A49] to-[#D4A853]" />
                      </div>

                      {/* Skill Description Card */}
                      <div className="p-3.5 rounded-lg border border-[#5B4532] bg-[#18120D]/90 space-y-2 text-center">
                        <div className="text-xs font-semibold text-[#A89680]">
                          (분노치 소모: {GONGSUNZAN_MASTER_SKILL_META.spCost})
                        </div>
                        <p className="text-xs @2xl:text-[13px] text-[#EDE1CB] leading-relaxed">
                          3칸 내 타깃에 시전하며 타깃 주변 2칸 내 적군에게 근접 공격(비적응 지형{' '}
                          <span className="font-mono-num font-bold text-[#4BE07A]">
                            {gongsunSkillDef.nonAdaptivePct.toFixed(1)}%
                          </span>
                          /적응 지형{' '}
                          <span className="font-mono-num font-bold text-[#4BE07A]">
                            {gongsunSkillDef.adaptivePct.toFixed(1)}%
                          </span>
                          )을 발동합니다.
                        </p>
                        {gongsunSkillLv >= gongsunSkillCap && gongsunRank < GONGSUNZAN_MAX_RANK && (
                          <p className="text-[11px] font-semibold text-[#F5B041]">
                            현재 등급 레벨 상한(LV.{gongsunSkillCap}) 도달 — [등급] 승급 시 상한 확장
                          </p>
                        )}
                      </div>

                      {/* Ornamental Passive Divider */}
                      <div className="flex items-center justify-center gap-3 py-1">
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#7E633B] to-[#C8A15A]" />
                        <div className="flex items-center gap-2 text-xs font-bold text-[#E6CE9E] tracking-wide">
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                          <span>패시브 효과</span>
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                        </div>
                        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#7E633B] to-[#C8A15A]" />
                      </div>

                      <div className="p-3 rounded-lg border border-[#4E3C2B] bg-[#16100B] text-center space-y-1.5">
                        {gongsunSkillLv < 10 ? (
                          <div className="text-xs font-semibold text-[#9E8B74]">
                            미해금 (LV.10 달성 시 분노치 상한 +10 해금 · 10레벨 단위 누적 최대 +90)
                          </div>
                        ) : (
                          <>
                            <div className="text-xs font-bold text-[#4BE07A]">
                              분노치 상한 +{gongsunBonuses?.maxSpBonus ?? 0} 적용 중
                            </div>
                            <div className="text-[11px] text-[#C8B8A0]">
                              10레벨 단위 해금 ({Math.floor(gongsunSkillLv / 10)}/9단계 달성
                              {gongsunSkillLv < 90
                                ? ` · 다음 패시브: LV.${(Math.floor(gongsunSkillLv / 10) + 1) * 10}`
                                : ' · 전 단계 완료'}
                              )
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Bottom Action Controls */}
                    <div className="shrink-0 pt-2 border-t border-[#4B392A] flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSkillPreviewPage(Math.min(9, Math.max(1, Math.ceil(gongsunSkillLv / 10))));
                          setShowSkillPreviewModal(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#7E633B] bg-[#241B14] hover:bg-[#34261B] text-xs font-bold text-[#EDE0C8] cursor-pointer whitespace-nowrap"
                      >
                        <Search className="w-3.5 h-3.5 text-[#D4A853]" />
                        <span>미리보기</span>
                      </button>

                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          disabled={
                            !onUpgradeGongsunSkill ||
                            gongsunSkillLv >= gongsunSkillCap ||
                            masterBooks < gongsunNextBookCost
                          }
                          onClick={() => {
                            if (!onUpgradeGongsunSkill) return;
                            setMasterFeedback(onUpgradeGongsunSkill('ONE'));
                          }}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border text-xs font-bold whitespace-nowrap transition-colors ${
                            gongsunSkillLv < gongsunSkillCap && masterBooks >= gongsunNextBookCost
                              ? 'border-[#D4A853] bg-gradient-to-b from-[#7E5D30] to-[#563D1C] hover:brightness-110 text-[#FFF5DC] cursor-pointer shadow'
                              : 'border-[#3E3024] bg-[#211912] text-[#6E5C4A] cursor-not-allowed'
                          }`}
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[#7CB7F2]" />
                          <span>
                            {gongsunSkillLv >= GONGSUNZAN_MAX_SKILL_LEVEL
                              ? '최대 레벨'
                              : gongsunSkillLv >= gongsunSkillCap
                              ? `상한 LV.${gongsunSkillCap}`
                              : `${gongsunNextBookCost} 1회 업그레이드`}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={!onUpgradeGongsunSkill || gongsunFastPlan.levelsGained <= 0}
                          onClick={() => {
                            if (!onUpgradeGongsunSkill) return;
                            setMasterFeedback(onUpgradeGongsunSkill('FAST'));
                          }}
                          className={`px-3.5 py-1.5 rounded border text-xs font-bold whitespace-nowrap transition-colors ${
                            gongsunFastPlan.levelsGained > 0
                              ? 'border-[#C89C4A] bg-gradient-to-b from-[#986B29] to-[#6E4917] hover:brightness-110 text-[#FFF5DC] cursor-pointer shadow'
                              : 'border-[#3E3024] bg-[#211912] text-[#6E5C4A] cursor-not-allowed'
                          }`}
                        >
                          {gongsunFastPlan.levelsGained > 0
                            ? `빠른 업그레이드 (+${gongsunFastPlan.levelsGained}LV)`
                            : '빠른 업그레이드'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {masterSubView === 'RANK' && (
                  <div data-testid="gongsun-master-rank-panel" className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-y-auto pr-1">
                    <div className="space-y-2.5">
                      {/* Promotion Preview Block */}
                      <div className="flex items-center justify-center gap-3 py-0.5">
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#9A7A49] to-[#D4A853]" />
                        <div className="flex items-center gap-2 text-xs font-bold text-[#F5D689]">
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                          <span>{gongsunNextRankDef ? '승급 미리보기' : '최고 명장 등급 달성'}</span>
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                        </div>
                        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#9A7A49] to-[#D4A853]" />
                      </div>

                      {gongsunNextRankDef ? (
                        <div className="p-3 rounded-lg border border-[#5B4532] bg-[#18120D] flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0 space-y-1.5 text-xs">
                            <div className="flex items-center gap-1.5">
                              <span className="px-1.5 py-0.5 rounded bg-[#2B2015] border border-[#7A5E39] text-[10px] font-bold text-[#E6CE9E] shrink-0">
                                명장 {gongsunNextRankDef.rank}/8
                              </span>
                              <span className="font-bold text-[#F5D689] truncate">
                                {gongsunNextRankDef.displayName}
                              </span>
                            </div>
                            <div className="text-[#EDE1CB]">
                              <span className="text-[#E6CE9E] font-semibold">명장 스킬: </span>
                              레벨 상한{' '}
                              <span className="font-mono-num">LV.{gongsunNextRankDef.prevSkillCap}</span> →{' '}
                              <span className="font-mono-num font-bold text-[#4BE07A]">
                                LV.{gongsunNextRankDef.nextSkillCap}
                              </span>
                            </div>
                            <div className="text-[#DFD1BC] leading-relaxed">
                              <span className="text-[#E6CE9E] font-semibold">새로운 특성: </span>
                              {gongsunNextRankDef.traitDescription}
                            </div>
                          </div>

                          {/* Required Shard / Faction Token Card */}
                          <div className="shrink-0 w-20 p-1.5 rounded border border-[#8F7043] bg-[#221912] flex flex-col items-center gap-1 text-center">
                            {gongsunNextRankDef.costType === 'SHARD' ? (
                              <>
                                <HeroPortrait
                                  src={tpl.portraitUrl}
                                  name={tpl.name}
                                  element={tpl.element}
                                  promotionTier={promoTier}
                                  gongsunMasterRank={gongsunRank}
                                  size="xs"
                                />
                                <div className="text-[10px] font-bold text-[#F3DFB1]">공손찬</div>
                                <div
                                  className={`text-[10.5px] font-mono-num font-bold ${
                                    mats >= gongsunNextRankDef.costCount ? 'text-[#4BE07A]' : 'text-[#E06A5A]'
                                  }`}
                                >
                                  {mats} / {gongsunNextRankDef.costCount}
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="w-9 h-9 rounded border border-[#D4A853] bg-gradient-to-b from-[#4B391E] to-[#241A0D] flex items-center justify-center text-[#F5D689]">
                                  <Shield className="w-5 h-5" />
                                </div>
                                <div className="text-[10px] font-bold text-[#F3DFB1]">동일 진영(군)</div>
                                <div
                                  className={`text-[10.5px] font-mono-num font-bold ${
                                    warlordFactionTokens >= gongsunNextRankDef.costCount
                                      ? 'text-[#4BE07A]'
                                      : 'text-[#E06A5A]'
                                  }`}
                                >
                                  {warlordFactionTokens} / {gongsunNextRankDef.costCount}
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 rounded-lg border border-[#D4A853]/70 bg-[#251C12] text-center text-xs font-bold text-[#F5D689]">
                          공손찬 적 2성 (8/8단계 · 스킬 상한 LV.90) 최고 등급에 도달했습니다.
                        </div>
                      )}

                      {/* Master Trait Section */}
                      <div className="flex items-center justify-center gap-3 py-0.5">
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#7E633B] to-[#C8A15A]" />
                        <div className="flex items-center gap-2 text-xs font-bold text-[#E6CE9E]">
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                          <span>명장 특성</span>
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                        </div>
                        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#7E633B] to-[#C8A15A]" />
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <div className="p-2.5 rounded border border-[#D4A853]/65 bg-[#211811] text-[#F5ECD9] flex items-center justify-between gap-2">
                          <span>{GONGSUNZAN_BASE_MASTER_TRAIT.description}</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#1A2F20] text-[#4BE07A] text-[10px] font-bold shrink-0">
                            기본 활성
                          </span>
                        </div>

                        {GONGSUNZAN_MASTER_RANKS.map((rk) => {
                          const unlocked = gongsunRank >= rk.rank;
                          return (
                            <div
                              key={rk.rank}
                              className={`p-2 rounded border flex items-start justify-between gap-2 text-[11px] ${
                                unlocked
                                  ? 'bg-[#251D13] border-[#C89C4A]/70 text-[#F3E9D4]'
                                  : 'bg-[#15100B] border-[#382A1F] text-[#8E7C68]'
                              }`}
                            >
                              <div className="min-w-0 leading-relaxed">
                                <span className={`font-bold mr-1.5 ${unlocked ? 'text-[#F5D689]' : 'text-[#7C6B59]'}`}>
                                  [{rk.displayName}]
                                </span>
                                <span>{rk.traitDescription}</span>
                              </div>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                                  unlocked
                                    ? 'bg-[#1A2F20] text-[#4BE07A]'
                                    : 'bg-[#1F1711] text-[#7D6C58]'
                                }`}
                              >
                                {unlocked ? '해금됨' : '미해금'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Bottom Action Controls */}
                    <div className="shrink-0 pt-2 border-t border-[#4B392A] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setShowRankPreviewModal(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#7E633B] bg-[#241B14] hover:bg-[#34261B] text-xs font-bold text-[#EDE0C8] cursor-pointer whitespace-nowrap"
                      >
                        <Search className="w-3.5 h-3.5 text-[#D4A853]" />
                        <span>미리보기</span>
                      </button>

                      {gongsunNextRankDef ? (
                        (() => {
                          const canPromoteRank =
                            gongsunNextRankDef.costType === 'SHARD'
                              ? mats >= gongsunNextRankDef.costCount
                              : warlordFactionTokens >= gongsunNextRankDef.costCount;
                          return (
                            <button
                              type="button"
                              disabled={!onPromoteGongsunRank || !canPromoteRank}
                              onClick={() => {
                                if (!onPromoteGongsunRank) return;
                                setMasterFeedback(onPromoteGongsunRank());
                              }}
                              className={`px-5 py-1.5 rounded border text-xs font-bold whitespace-nowrap transition-colors ${
                                canPromoteRank
                                  ? 'border-[#E2B75B] bg-gradient-to-b from-[#9E6E28] to-[#6E4815] hover:brightness-110 text-[#FFF5DC] cursor-pointer shadow'
                                  : 'border-[#3E3024] bg-[#211912] text-[#6E5C4A] cursor-not-allowed'
                              }`}
                            >
                              승급
                            </button>
                          );
                        })()
                      ) : (
                        <span className="px-3 py-1 rounded border border-[#D4A853] bg-[#362717] text-xs font-bold text-[#F5D689]">
                          최고 등급 완료
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {masterSubView === 'TREASURE' && (
                  <div
                    data-testid="gongsun-master-treasure-panel"
                    className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden"
                  >
                    <div className="shrink-0 p-2.5 rounded border border-[#7D5E38] bg-[#211810] flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[#F5D689] flex items-center gap-1.5">
                          <Gem className="w-3.5 h-3.5 text-[#D4A853] shrink-0" />
                          <span>
                            명장 전용 보물 ({masterLoadout.equippedCount}/3 장착 · {masterLoadout.resonanceLabel})
                          </span>
                        </div>
                        <div className="text-[11px] font-mono-num text-[#9ADCB6] mt-0.5">
                          합산: 공 +{masterLoadout.totals.atk} · 책 +{masterLoadout.totals.mag} · 방 +{masterLoadout.totals.def} · 병력 +{masterLoadout.totals.hp} · 치명 +{masterLoadout.totals.crit + masterLoadout.resonanceBonuses.critBonus}% · 관통 +{masterLoadout.totals.defPiercePct}% · 경감 +{masterLoadout.totals.dmgTakenReductionPct}% · 개전SP +{masterLoadout.totals.startSp} · 삭풍 +{masterLoadout.totals.specialSkillPct}%
                        </div>
                        <div className="text-[10.5px] text-[#CBBBA0] mt-0.5">
                          {masterLoadout.resonanceSummary}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                        {onAutoEquipMasterTreasures && (
                          <button
                            type="button"
                            data-testid="master-auto-equip-btn"
                            disabled={masterTreasures.length === 0}
                            onClick={() => setMasterFeedback(onAutoEquipMasterTreasures())}
                            className={`px-2.5 py-1 rounded border text-[11px] font-bold whitespace-nowrap transition-colors ${
                              masterTreasures.length > 0
                                ? 'border-[#6AD19E] bg-[#153121] hover:brightness-110 text-[#9CF2C1] cursor-pointer'
                                : 'border-[#3E3024] bg-[#1A140F] text-[#6E5C4A] cursor-not-allowed'
                            }`}
                          >
                            최적 보물 일괄 장착
                          </button>
                        )}
                        {onOpenCitadelCraft && (
                          <button
                            type="button"
                            data-testid="master-goto-citadel-craft-btn"
                            onClick={onOpenCitadelCraft}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#D4A853] bg-[#302312] hover:brightness-110 text-[11px] font-bold text-[#FFF2D4] whitespace-nowrap cursor-pointer"
                          >
                            <Hammer className="w-3 h-3" />
                            <span>성채 보물 공방 이동</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Material Bag Summary */}
                    <div className="shrink-0 px-2.5 py-1.5 rounded border border-[#443526] bg-[#140F0B] flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono-num">
                      <span className="text-[#C8B8A0] font-semibold">고난이도 보물 재료 보유:</span>
                      <div className="flex flex-wrap items-center gap-2.5">
                        {Object.values(MASTER_TREASURE_MATERIALS).map((mat) => {
                          const matColor =
                            mat.rarity === 'MYTHIC'
                              ? '#F472B6'
                              : mat.rarity === 'LEGENDARY'
                              ? '#F5B041'
                              : mat.rarity === 'EPIC'
                              ? '#BA85E8'
                              : '#60A5FA';
                          return (
                            <span key={mat.id} style={{ color: matColor }}>
                              {mat.name} <strong>{masterTreasureMaterials[mat.id] ?? 0}</strong>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 sm:grid-cols-3 gap-2.5 pr-0.5 content-start">
                      {Object.values(MASTER_TREASURE_SLOT_DEFS).map((slotDef) => {
                        const previewInfo = MASTER_TREASURE_PREVIEWS.find((p) => p.id === slotDef.slotId);
                        const iconNode =
                          slotDef.slotId === 'myeonggeom' ? (
                            <Swords className="w-6 h-6 text-[#F5A87E]" />
                          ) : slotDef.slotId === 'gitteol' ? (
                            <Feather className="w-6 h-6 text-[#7CC4FA]" />
                          ) : (
                            <Gem className="w-6 h-6 text-[#C49BFF]" />
                          );
                        const accentClass =
                          slotDef.slotId === 'myeonggeom'
                            ? 'border-[#7E4A36] bg-gradient-to-b from-[#2A1A14] to-[#17110D]'
                            : slotDef.slotId === 'gitteol'
                              ? 'border-[#3E6482] bg-gradient-to-b from-[#17232E] to-[#12161B]'
                              : 'border-[#654984] bg-gradient-to-b from-[#22182D] to-[#15111B]';
                        const equippedItem = masterLoadout.equippedBySlot[slotDef.slotId];
                        const equippedStats = equippedItem ? getMasterTreasureEffectiveStats(equippedItem) : null;
                        const ownedCandidates = masterTreasures.filter((t) => t.slotId === slotDef.slotId);
                        const eqQualityColor =
                          equippedItem?.qualityTier === 5
                            ? '#F472B6'
                            : equippedItem?.qualityTier === 4
                            ? '#F5B041'
                            : equippedItem?.qualityTier === 3
                            ? '#A78BFA'
                            : equippedItem?.qualityTier === 2
                            ? '#60A5FA'
                            : '#5ED098';
                        return (
                          <div
                            key={slotDef.slotId}
                            data-testid={`master-treasure-slot-${slotDef.slotId}`}
                            className={`rounded border p-3 flex flex-col justify-between gap-2.5 ${accentClass}`}
                          >
                            <div className="space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-11 h-11 rounded border border-[#8E734E] bg-[#140F0A]/90 flex items-center justify-center shrink-0">
                                    {iconNode}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-[10px] text-[#A89378] font-semibold">
                                      {previewInfo?.categoryLabel ?? '명장 전용 보물'}
                                    </div>
                                    <div className="text-sm font-black text-[#F5E6C8] flex items-center gap-1.5">
                                      <span>{slotDef.name}</span>
                                      <span className="text-[11px] font-normal text-[#B89F7D]">
                                        ({slotDef.hanja})
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                {equippedItem ? (
                                  <span
                                    className="px-1.5 py-0.5 rounded border text-[10px] font-bold shrink-0"
                                    style={{
                                      color: eqQualityColor,
                                      borderColor: `${eqQualityColor}80`,
                                      backgroundColor: '#1B140E',
                                    }}
                                  >
                                    {equippedItem.qualityLabel}
                                    {equippedItem.enhancementLevel > 0 ? ` +${equippedItem.enhancementLevel}` : ''}
                                  </span>
                                ) : (
                                  <span className="px-1.5 py-0.5 rounded border border-[#6E563B] bg-[#1B140E] text-[10px] font-bold text-[#A8967E] shrink-0">
                                    미장착
                                  </span>
                                )}
                              </div>

                              <p className="text-[11px] text-[#CFC1A9] leading-relaxed">
                                {previewInfo?.description ?? slotDef.roleSummary}
                              </p>

                              {equippedItem && equippedStats ? (
                                <div className="p-2 rounded border border-[#5D8C6A]/65 bg-[#122017] text-[10.5px] font-mono-num text-[#8CF0B8] space-y-0.5">
                                  <div className="font-bold text-[#FAF0DC]">
                                    장착: {equippedItem.name} {equippedItem.enhancementLevel > 0 ? `+${equippedItem.enhancementLevel}` : ''}
                                  </div>
                                  <div>
                                    공 +{equippedStats.atk} · 책 +{equippedStats.mag} · 방 +{equippedStats.def} · 병력 +{equippedStats.hp}
                                  </div>
                                  <div>
                                    치명 +{equippedStats.crit}% · 관통 +{equippedStats.defPiercePct}% · 경감 +{equippedStats.dmgTakenReductionPct}% · 개전SP +{equippedStats.startSp} · 삭풍 +{equippedStats.specialSkillPct}%
                                  </div>
                                </div>
                              ) : (
                                <div className="p-2 rounded border border-[#423224] bg-[#140F0B]/80 text-[10px] text-[#A89882] leading-snug">
                                  <span className="font-bold text-[#E5C687] block mb-0.5">
                                    성채 공방 제작 전용
                                  </span>
                                  {previewInfo?.plannedRole ?? slotDef.roleSummary}
                                </div>
                              )}
                            </div>

                            <div className="space-y-1.5 pt-1">
                              {ownedCandidates.length > 0 ? (
                                <div className="space-y-1 max-h-28 overflow-y-auto pr-0.5">
                                  {ownedCandidates.map((cand) => {
                                    const isEq = equippedItem?.instanceId === cand.instanceId;
                                    const cStats = getMasterTreasureEffectiveStats(cand);
                                    const candColor =
                                      cand.qualityTier === 5
                                        ? '#F472B6'
                                        : cand.qualityTier === 4
                                        ? '#F5B041'
                                        : cand.qualityTier === 3
                                        ? '#A78BFA'
                                        : cand.qualityTier === 2
                                        ? '#60A5FA'
                                        : '#5ED098';
                                    return (
                                      <button
                                        key={cand.instanceId}
                                        type="button"
                                        disabled={!onEquipMasterTreasure}
                                        onClick={() => {
                                          if (!onEquipMasterTreasure) return;
                                          setMasterFeedback(
                                            onEquipMasterTreasure(slotDef.slotId, isEq ? undefined : cand.instanceId)
                                          );
                                        }}
                                        className={`w-full px-2 py-1 rounded border text-left text-[10.5px] flex items-center justify-between gap-1.5 cursor-pointer transition-colors ${
                                          isEq
                                            ? 'border-[#D4A853] bg-[#2D2111] text-[#FFF2D4]'
                                            : 'border-[#4B392A] bg-[#17110C] hover:border-[#D4A853] text-[#D8CAB3]'
                                        }`}
                                      >
                                        <span className="truncate font-bold">
                                          <span style={{ color: candColor }}>[{cand.qualityLabel}]</span>{' '}
                                          {cand.enhancementLevel > 0 ? `+${cand.enhancementLevel} ` : ''}
                                          (공+{cStats.atk}/책+{cStats.mag}/방+{cStats.def})
                                        </span>
                                        <span className="shrink-0 font-bold text-[10px]">
                                          {isEq ? '해제' : '장착'}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  disabled={!onOpenCitadelCraft}
                                  onClick={() => onOpenCitadelCraft?.()}
                                  className="w-full py-1.5 px-2 rounded border border-[#7E633B] bg-[#241B14] hover:bg-[#34261B] text-[11px] font-bold text-[#F5D689] cursor-pointer"
                                >
                                  성채 공방에서 {slotDef.name} 제작 →
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: 병서 EXP 수련 UI (경험치 전용) */}
            {resolvedActiveTab === 'BOOK' && (
              <div data-testid="hero-book-ui-panel" className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
                <div className="shrink-0 space-y-1.5">
                  <div className="px-2 py-1 bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex items-center justify-between gap-2 text-xs font-bold text-[#E6CE9E]">
                    <span className="flex items-center gap-1.5">
                      <Scroll className="w-3.5 h-3.5 text-[#D4A853]" />
                      병서 경험치 수련 (속성 전용 성장)
                    </span>
                    <span className="font-mono-num text-[#75D488]">
                      {bookExpCur.toLocaleString()} / {BOOK_EXP_PER_GAIN.toLocaleString()} EXP
                    </span>
                  </div>

                  <div className="px-1 text-[11px] font-mono-num font-bold text-[#E6BF6B] flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>통솔 {core.ldr} ({trained.capped.ldr}/{trained.caps.ldr})</span>
                    <span>무력 {core.str} ({trained.capped.str}/{trained.caps.str})</span>
                    <span>지력 {core.int} ({trained.capped.int}/{trained.caps.int})</span>
                    <span>민첩 {core.agi} ({trained.capped.agi}/{trained.caps.agi})</span>
                    <span>공격+{castleBuffs.atkPct + rivalSynergy.atkPct}%</span>
                    <span>책략+{castleBuffs.magPct + rivalSynergy.magPct}%</span>
                  </div>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2 px-1 text-[11px] leading-relaxed text-[#E3DAC8]">
                  {/* 전장 드랍 병서 10,000 EXP 수련 UI */}
                  <div className="p-2.5 rounded border border-[#9E7C48]/75 bg-gradient-to-br from-[#281E14] via-[#1F1710] to-[#17110C] space-y-1.5">
                    {bookFeedback && (
                      <div className="px-2 py-1 rounded border border-[#D4A853]/60 bg-[#231B12] text-[10.5px] font-semibold text-[#F6E4BA]">
                        {bookFeedback}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-bold text-[#F5D689] flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-[#D4A853] shrink-0" />
                        병서 EXP 수련 ({BOOK_EXP_PER_GAIN.toLocaleString()} 달성 시 랜덤 속성 +1~2)
                      </span>
                      <span className="font-mono-num font-bold text-[#75D488]">
                        {bookExpCur.toLocaleString()} / {BOOK_EXP_PER_GAIN.toLocaleString()} EXP
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded bg-[#110C08] border border-[#4E3B29] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#C99C4A] via-[#E5BC66] to-[#65D16E] transition-all duration-300"
                        style={{
                          width: `${bookExpPct}%`,
                        }}
                      />
                    </div>
                    <div className="text-[10px] text-[#CBBAA0] font-mono-num">
                      병서 누적 상승: 무력+{hero.bookBonusStats?.str ?? 0} · 지력+{hero.bookBonusStats?.int ?? 0} · 통솔+{hero.bookBonusStats?.ldr ?? 0} · 민첩+{hero.bookBonusStats?.agi ?? 0}
                    </div>
                    <div className="grid grid-cols-2 @xl:grid-cols-4 gap-1.5 pt-0.5">
                      {(['LOW', 'MID', 'HIGH', 'LEGEND'] as MilitaryBookGrade[]).map((grade) => {
                        const def = MILITARY_BOOK_DROPS[grade];
                        const count = droppedMilitaryBooks[grade] ?? 0;
                        const canUse = count > 0 && Boolean(onConsumeMilitaryBook);
                        return (
                          <div
                            key={grade}
                            className={`p-1.5 rounded border flex flex-col justify-between gap-1 ${
                              count > 0
                                ? 'bg-[#251C14] border-[#8F7043]/80'
                                : 'bg-[#17110C] border-[#3B2C20] opacity-70'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 text-[10.5px]">
                              <span className="font-bold truncate" style={{ color: def.color }}>
                                {def.name}
                              </span>
                              <span className="font-mono-num font-bold text-[#F3E5C8] shrink-0">
                                {count}권
                              </span>
                            </div>
                            <div className="text-[10px] font-mono-num text-[#75D488]">
                              +{def.expGain.toLocaleString()} EXP
                            </div>
                            <button
                              type="button"
                              disabled={!canUse}
                              onClick={() => {
                                if (!onConsumeMilitaryBook) return;
                                const msg = onConsumeMilitaryBook(hero.id, grade);
                                setBookFeedback(msg);
                              }}
                              className={`w-full py-0.5 rounded text-[10px] font-bold transition-colors ${
                                canUse
                                  ? 'bg-[#C99C4A] hover:bg-[#E0B35E] text-[#1A120A] cursor-pointer'
                                  : 'bg-[#261D15] text-[#6E5C4B] cursor-not-allowed'
                              }`}
                            >
                              수련 사용
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-2 rounded border border-[#4B392A] bg-[#19120D] text-[10.5px] text-[#C8B8A0] space-y-1">
                    <div className="font-bold text-[#E6CE9E]">속성 육성 안내</div>
                    <p>
                      장수의 통솔·무력·지력·민첩 속성은 전장이나 대화로 오르지 않으며 오직 <strong>병서</strong> 수련으로만 상승합니다.
                      승급(D→S등급)과 상위 병종 장착으로 최대 상한을 넓힐 수 있습니다.
                    </p>
                  </div>

                  {hero.id === 'lubu' && (
                    <div className="flex items-start gap-1.5 px-1">
                      <span className="text-[#C8B18B] shrink-0">◇</span>
                      <span>
                        여포 2차 정예 병종(도보병 등) & 언월진 시{' '}
                        <span className="text-[#59D98E] font-semibold">치명타 80% 고정(월아천충)</span> (
                        {cls.tier === 2 && heroFormId === 'CRESCENT' ? '발동 중' : '미충족'})
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Pinned Bottom Tab Bar (능력 / 장비 / [명장] / 병서) */}
            <div className={`shrink-0 ${compact ? 'pt-1' : 'pt-1.5'} border-t border-[#4B392A] flex justify-end`}>
              <div
                className={`grid ${bottomTabs.length === 4 ? 'grid-cols-4' : 'grid-cols-3'} ${
                  compact ? 'w-full' : 'w-full @xl:w-[400px]'
                } rounded border border-[#7E613B] bg-[#1C140F] overflow-hidden shadow-inner`}
              >
                {bottomTabs.map((t, idx) => {
                  const isAct = resolvedActiveTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSwitchMainTab(t.id)}
                      className={`${
                        compact ? 'py-1 px-1.5 text-[11px]' : 'py-1.5 px-2 text-xs @2xl:text-sm'
                      } font-bold tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                        idx > 0 ? 'border-l border-[#5D4632]' : ''
                      } ${
                        isAct
                          ? 'bg-gradient-to-b from-[#9E7C44] via-[#C39B54] to-[#7D5F2E] text-[#FFF7E2] shadow-inner'
                          : 'bg-[#241A13] text-[#C8B8A0] hover:bg-[#33261C] hover:text-[#F5E6C8]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal 1: Skill Detail / Equip / Stage & Grade Progression */}
      {inspectedSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 @xl:p-4">
          <div className="w-full max-w-md max-h-[92%] flex flex-col rounded-lg bg-[#271D15] border-2 border-[#8F7043] shadow-2xl overflow-hidden">
            {(() => {
              const isSig = inspectedSkill.id === tpl.signatureSkillId;
              const isMasterSkill = masterEligible && inspectedSkill.id === GONGSUNZAN_MASTER_SKILL_META.id;
              const lv = isMasterSkill ? 5 : hero.skillLevels[inspectedSkill.id] ?? 1;
              const levelMode = getSkillLevelSystem(inspectedSkill);
              const hasLvSys = hasSkillLevelSystem(inspectedSkill);
              const isStageSkill = levelMode === 'STAGE';
              const grade = getSkillGrade(lv);
              const gradeLabel = getSkillLevelBadgeText(inspectedSkill, lv, {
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
              const nextBadge = promoCost ? getSkillLevelBadgeText(inspectedSkill, lv + 1) : null;
              const canPromo =
                promoCost !== null && gold >= promoCost.gold && stones >= promoCost.books;
              const isNurtureSk = nurtureSkillIds.includes(inspectedSkill.id);
              const isTrainingSk = learnedTrainingIds.includes(inspectedSkill.id);
              const isItemSk = allItemSkillIds.includes(inspectedSkill.id);
              const isRegimentSk = regimentSkillIds.includes(inspectedSkill.id);
              const equipped = isNurtureSk
                ? equippedNurtureIds.includes(inspectedSkill.id)
                : isTrainingSk
                ? equippedTrainingIds.includes(inspectedSkill.id)
                : isItemSk || isSig || isMasterSkill || isRegimentSk || hero.equippedSkillIds.includes(inspectedSkill.id);
              const compatible =
                inspectedSkill.learnableFamilies === 'ALL' ||
                inspectedSkill.learnableFamilies.includes(cls.family);
              const elemS = ELEMENT_INFO[inspectedSkill.element];
              const scalingRows = getSkillScalingTable(inspectedSkill);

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
                    <div className="flex flex-wrap items-center gap-2">
                      <span style={{ color: elemS.color }} className="font-semibold">
                        {elemS.name}({elemS.hanja}) · {inspectedSkill.isPassive ? '지원 패시브' : SKILL_TYPE_KO[inspectedSkill.type]}
                      </span>
                      <span className="font-mono-num text-[#C5B49C]">
                        {isMasterSkill
                          ? `분노치 ${GONGSUNZAN_MASTER_SKILL_META.spCost} · 사거리 3 · 범위 2칸 · 비적응 ${gongsunSkillDef.nonAdaptivePct.toFixed(1)}% / 적응 ${gongsunSkillDef.adaptivePct.toFixed(1)}%`
                          : inspectedSkill.isPassive
                          ? `전투 자동 지원 · 위력 ${Math.round(inspectedSkill.powerRatio * 100)}% (치명타 없음)`
                          : `기력 ${effSp} · 쿨 ${inspectedSkill.cooldown}T · 사거리 ${inspectedSkill.range}${
                              inspectedSkill.powerRatio > 0 ? ` · 위력 ${multPct}%` : ''
                            }`}
                      </span>
                    </div>
                    <p className="text-[#E3DAC8] leading-relaxed">{inspectedSkill.description}</p>
                    {inspectedSkill.isPassive ? (
                      <div className="p-2 rounded bg-[#1E1629] border border-[#6E4A8C] text-[11px] text-[#D7BDF2]">
                        {inspectedSkill.scalingDetail}
                      </div>
                    ) : (
                      <div className="p-2 rounded bg-[#1A130E] border border-[#493728] text-[11px] font-mono-num text-[#74C886]">
                        {isMasterSkill
                          ? `명장비결 강화 (상한 LV.${gongsunSkillCap} / 최대 LV.90) · 10레벨마다 분노치 상한 +10`
                          : scalingRows.length > 0
                          ? scalingRows
                              .map((r) => `${r.stageLabel ?? r.grade}:${r.multiplierText}`)
                              .join(' · ')
                          : '레벨 시스템 없는 고정 효과 스킬 (단계/등급 성장 없음)'}
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#4B392A]">
                      {isItemSk ? (
                        <span className="text-xs font-bold text-[#F5D689]">
                          장착 보물 스킬 (무제한 · 중복 자동 제외)
                        </span>
                      ) : !isSig && !isMasterSkill && !isRegimentSk && (
                        <button
                          type="button"
                          disabled={!compatible && !equipped}
                          onClick={() => {
                            if (isNurtureSk) onToggleNurtureSkill?.(hero.id, inspectedSkill.id);
                            else if (isTrainingSk) onToggleTrainingSkill?.(hero.id, inspectedSkill.id);
                            else onToggleSkill(hero.id, inspectedSkill.id);
                          }}
                          className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap ${
                            equipped
                              ? 'bg-[#2E7D46] text-white cursor-pointer'
                              : compatible
                              ? 'bg-[#3A2B1F] hover:bg-[#4D3929] border border-[#745939] text-[#F2E4C8] cursor-pointer'
                              : 'bg-[#261D16] text-[#6E5C4A] cursor-not-allowed'
                          }`}
                        >
                          {equipped ? '장착 중 (해제)' : compatible ? '장착하기' : '병종 불일치'}
                        </button>
                      )}

                      {isMasterSkill ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSkillModalId(null);
                            setMasterSubView('SKILL');
                            handleSwitchMainTab('MASTER');
                          }}
                          className="px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap bg-[#C8943A] text-[#1A120A] cursor-pointer"
                        >
                          공손찬 명장 스킬 강화로 이동
                        </button>
                      ) : !hasLvSys ? (
                        <span className="text-xs font-bold text-[#8FD1A9]">
                          {inspectedSkill.isPassive ? '고정 지원 패시브 (레벨 없음)' : '고정 효과 스킬 (레벨 없음)'}
                        </span>
                      ) : promoCost ? (
                        <button
                          type="button"
                          disabled={!canPromo}
                          onClick={() => onUpgradeSkill(hero.id, inspectedSkill.id)}
                          className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap ${
                            canPromo
                              ? 'bg-gradient-to-b from-[#C79E4D] to-[#98722B] hover:brightness-110 text-[#191108] cursor-pointer'
                              : 'bg-[#261D16] text-[#6E5C4A] cursor-not-allowed'
                          }`}
                        >
                          {nextBadge ?? getSkillGradeBadgeLabel(lv + 1)} {isStageSkill ? '연마' : '승급'} ({promoCost.gold}은
                          {promoCost.books > 0 ? `·${promoCost.books}석` : ''})
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-[#FF6B4A]">
                          {isStageSkill ? `${lv}단계 최고 연마 달성` : '전설 Lv.5 극의 달성'}
                        </span>
                      )}
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Modal 2: 8-Slot Placement & 8-Doctrine Upgrade Board */}
      {showSquadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 @xl:p-4">
          <div className="w-full max-w-3xl max-h-[92%] flex flex-col rounded-lg bg-[#271D15] border-2 border-[#8F7043] shadow-2xl overflow-hidden">
            <div className="shrink-0 px-4 py-2.5 bg-[#36281C] border-b border-[#6E5333] flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#F3DFB1] flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#D4A853]" />
                출정 8인 진형 배치 · 8대 진법 연마
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onAutoFillFormation}
                  className="px-2.5 py-1 rounded border border-[#745939] bg-[#2D2118] hover:bg-[#3C2D21] text-xs font-semibold text-[#F0D9AC] cursor-pointer"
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
                  aria-label="닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 p-2.5 @xl:p-4 space-y-3 overflow-y-auto overscroll-contain">
              {/* 3-Slot Formation Presets Strip */}
              {(onSaveFormationPreset || onLoadFormationPreset) && (
                <div className="rounded-lg border border-[#5C4530] bg-[#1C140E] p-2.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#F5D689]">출정 진형 프리셋 (1진 · 2진 · 3진)</span>
                    {presetFeedback && (
                      <span className="text-[11px] font-semibold text-[#75D488]">{presetFeedback}</span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 @sm:grid-cols-3 gap-2">
                    {([0, 1, 2] as const).map((idx) => {
                      const preset = formationPresets?.[idx];
                      return (
                        <div
                          key={idx}
                          className="p-2 rounded border border-[#453425] bg-[#140E0A] flex items-center justify-between gap-2 text-[11px]"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-[#F3E9D4] truncate">
                              {preset ? preset.name : `제${idx + 1}진 (비어 있음)`}
                            </div>
                            <div className="text-[10px] text-[#A8967E] font-mono-num truncate">
                              {preset
                                ? `${preset.slots.length}인 · ${FORMATIONS[preset.formationId]?.name ?? preset.formationId}`
                                : '현재 진형 저장 가능'}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {onSaveFormationPreset && (
                              <button
                                type="button"
                                data-testid={`formation-preset-save-${idx}`}
                                onClick={() => setPresetFeedback(onSaveFormationPreset(idx))}
                                className="px-2 py-1 rounded bg-[#2B2014] hover:bg-[#3A2B1B] border border-[#7A5E3B] text-[10px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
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
                                className={`px-2 py-1 rounded border text-[10px] font-bold whitespace-nowrap ${
                                  preset
                                    ? 'bg-[#1D352A] hover:bg-[#274738] border-[#4CA97E] text-[#9AF0C4] cursor-pointer'
                                    : 'bg-[#1A1511] border-[#2C231B] text-[#66594A] cursor-not-allowed'
                                }`}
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
                        {row === 'FRONT' ? '전열 (선봉)' : '후열 (지원)'}
                      </span>
                      <span className="font-mono-num text-[#A3917B]">
                        {formationSlots.filter((s) => s.row === row).length}/4
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[0, 1, 2, 3].map((lane) => {
                        const slot = formationSlots.find((s) => s.row === row && s.lane === lane);
                        const slotHero = slot ? roster[slot.heroId] : undefined;
                        const slotTpl = slotHero ? HERO_TEMPLATES[slotHero.id] : undefined;
                        const isPicking =
                          pickingSlotCoord?.row === row && pickingSlotCoord?.lane === lane;
                        return (
                          <div
                            key={`${row}-${lane}`}
                            className={`rounded border text-xs transition-colors flex items-center justify-between gap-1 ${
                              isPicking
                                ? 'bg-[#36281C] border-[#D4A853]'
                                : slotHero
                                ? 'bg-[#241B14] border-[#574230] hover:border-[#C89E54]'
                                : 'bg-[#17110C] border-dashed border-[#443427] hover:border-[#7B5F3F]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setPickingSlotCoord(isPicking ? null : { row, lane })}
                              className="flex-1 min-w-0 p-2 text-left cursor-pointer"
                            >
                              {slotHero && slotTpl ? (
                                <div className="min-w-0">
                                  <div className="font-bold text-[#F3E9D4] truncate">{slotTpl.name}</div>
                                  <div className="text-[10px] text-[#C8A86C] truncate">
                                    {FORMATIONS[slotHero.formationId ?? formationId].name}
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center text-[11px] text-[#7D6C58] py-1">
                                  {row === 'FRONT' ? '전열' : '후열'} {lane + 1}
                                </div>
                              )}
                            </button>
                            {slotHero && slotTpl && (
                              <button
                                type="button"
                                onClick={() => onRemoveFromFormation(slotHero.id)}
                                className="p-1.5 mr-1 text-[#9C8B76] hover:text-[#E86B5A] cursor-pointer shrink-0"
                                aria-label={`${slotTpl.name} 제외`}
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
                    <span>
                      {pickingSlotCoord.row === 'FRONT' ? '전열' : '후열'} {pickingSlotCoord.lane + 1}번 칸 배치
                    </span>
                    <button
                      type="button"
                      onClick={() => setPickingSlotCoord(null)}
                      className="text-[#9E8B74] hover:text-white cursor-pointer"
                    >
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
                        className="px-2 py-1 rounded border border-[#5B4532] bg-[#19120D] hover:border-[#D4A853] text-[11px] font-semibold text-[#EDE1CB] cursor-pointer"
                      >
                        {HERO_TEMPLATES[h.id].name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-[#423225] grid grid-cols-1 @lg:grid-cols-2 gap-2">
                {Object.values(FORMATIONS).map((f) => {
                  const fLv = formationLevels?.[f.id] ?? 1;
                  const fGrade = getFormationGradeDef(fLv);
                  const nextGrade = fLv < MAX_FORMATION_LEVEL ? getFormationGradeDef(fLv + 1) : null;
                  const upCost = getFormationUpgradeCost(fLv);
                  const canUp =
                    upCost !== null &&
                    gold >= upCost.gold &&
                    wood >= upCost.wood &&
                    stone >= upCost.stone;
                  return (
                    <div
                      key={f.id}
                      className="p-2.5 rounded border border-[#473628] bg-[#211812] flex flex-col @sm:flex-row @sm:items-center justify-between gap-2 text-[11px]"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[#EBD39D] flex items-center gap-1.5">
                          <span>{f.name} ({f.roleTag})</span>
                          <span className="font-mono-num" style={{ color: fGrade.color }}>
                            {fGrade.grade}등급
                          </span>
                        </div>
                        <div className="text-[10px] text-[#7BE38D] truncate">
                          우위: {f.beatsList.map((id) => FORMATIONS[id].name).join('·')}
                        </div>
                      </div>
                      {upCost && nextGrade ? (
                        <button
                          type="button"
                          disabled={!canUp}
                          onClick={() => onUpgradeFormationDoctrine(f.id)}
                          className={`px-2 py-1 rounded text-[10px] font-bold whitespace-nowrap shrink-0 ${
                            canUp
                              ? 'bg-[#2E7D46] hover:bg-[#399756] text-white cursor-pointer'
                              : 'bg-[#2A2018] text-[#6E5D4C] cursor-not-allowed'
                          }`}
                        >
                          {nextGrade.grade} 승급 ({upCost.gold}은·{upCost.wood}목·{upCost.stone}석)
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-[#F5B041]">SS 최고등급</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: '전기' Biography, Bonds & Synergies Modal */}
      {showBioModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 @xl:p-4">
          <div className="w-full max-w-lg max-h-[92%] flex flex-col rounded-lg bg-[#271D15] border-2 border-[#8F7043] shadow-2xl overflow-hidden">
            <div className="shrink-0 px-4 py-2.5 bg-[#36281C] border-b border-[#6E5333] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F3DFB1] flex items-center gap-1.5">
                <Scroll className="w-4 h-4 text-[#D4A853]" />
                {tpl.name} · 전기 및 인연 ({tpl.title} · 자 {tpl.courtesyName})
              </h3>
              <button
                type="button"
                onClick={() => setShowBioModal(false)}
                className="text-[#C8B18B] hover:text-white cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 p-3 @xl:p-4 space-y-3 overflow-y-auto text-xs overscroll-contain">
              <div className="p-3 rounded border border-[#5B4532] bg-[#1C140F] italic text-[#E6D6B8]">
                “{tpl.quote}”
              </div>
              <p className="text-[#D8CBB8] leading-relaxed">{tpl.bio}</p>
              {hero.id === 'gongsunzan' && (
                <div className="p-3 rounded border border-[#8F7043]/80 bg-[#231910] space-y-1.5">
                  <div className="font-bold text-[#F5D689]">{GONGSUNZAN_BIOGRAPHY.title}</div>
                  <div className="text-[11px] text-[#C8B8A0]">{GONGSUNZAN_BIOGRAPHY.era}</div>
                  {GONGSUNZAN_BIOGRAPHY.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-[#E3DAC8] leading-relaxed">
                      {p}
                    </p>
                  ))}
                </div>
              )}

              {primaryRivalMeta && primaryRivalTpl && (
                <div className="p-3 rounded border border-[#E05A47]/50 bg-[#231814] space-y-1">
                  <div className="flex items-center justify-between font-bold text-[#E8C987]">
                    <span>지정 숙적: {primaryRivalTpl.name} ({primaryRivalMeta.title})</span>
                    <span className={roster[primaryRivalTpl.id] ? 'text-[#65D16E]' : 'text-[#8E7C68]'}>
                      {roster[primaryRivalTpl.id] ? '미출정 상시 발동' : '미보유'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#C5B6A2]">{primaryRivalMeta.offFieldFlavor}</p>
                </div>
              )}

              <div className="space-y-2">
                <div className="font-bold text-[#EBD39D]">활성 인연 관계 ({heroBonds.length})</div>
                {heroBonds.length === 0 ? (
                  <p className="text-[#A89680]">
                    아직 아군과 깊은 인연이 형성되지 않았습니다. 인연 교류 탭에서 친밀도를 쌓아보세요.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 @lg:grid-cols-2 gap-2">
                    {heroBonds.map((b) => {
                      const otherId = b.heroes[0] === hero.id ? b.heroes[1] : b.heroes[0];
                      const other = HERO_TEMPLATES[otherId];
                      if (!other) return null;
                      return (
                        <div key={b.pairKey} className="p-2.5 rounded border border-[#4B392A] bg-[#211812]">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#F5E8CE]">
                              {other.name} · {b.title}
                            </span>
                            <span className="font-mono-num text-[#E5BC66]">Lv.{b.level}</span>
                          </div>
                          <p className="text-[11px] text-[#B7A68F] mt-1">{b.bonusLabel}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {activeSynergies.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#4B392A]">
                  <div className="font-bold text-[#75D488]">
                    출정 편성 시너지 ({activeSynergies.length}개)
                  </div>
                  <div className="space-y-1.5">
                    {activeSynergies.map((syn) => (
                      <div key={syn.id} className="p-2 rounded border border-[#3E5840] bg-[#1B261C]">
                        <div className="font-bold text-[#E8F5E9]">{syn.name}</div>
                        <div className="text-[11px] text-[#A8C9AC]">{syn.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {equippingSlot && (() => {
        const slotMeta = ALL_TREASURE_SLOT_METAS.find((m) => m.slot === equippingSlot);
        if (!slotMeta) return null;
        const eqInstId = hero.equippedItems[equippingSlot];
        const eqInst = eqInstId ? inventory.find((i) => i.instanceId === eqInstId) : undefined;
        const eqTpl = eqInst ? ITEM_TEMPLATES[eqInst.templateId] : undefined;
        const eqUpLv = eqInst?.upgradeLevel ?? 0;
        const eqStats = eqTpl ? getItemStatsWithUpgrade(eqTpl.id, eqUpLv) : null;
        const eqUpgradeCost = eqTpl && eqTpl.slot !== 'TROOP' ? getItemUpgradeCost(eqTpl.rarity, eqUpLv) : null;
        const ownedSlotItems = inventory.filter(
          (i) => ITEM_TEMPLATES[i.templateId]?.slot === equippingSlot
        );

        return (
          <div
            className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 @sm:p-4"
            onClick={() => setEquippingSlot(null)}
          >
            <div
              data-testid={`treasure-slot-picker-${equippingSlot}`}
              className="w-full max-w-lg max-h-[90%] flex flex-col rounded-lg bg-[#241B14] border-2 border-[#8F7043] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="shrink-0 px-4 py-2.5 bg-gradient-to-r from-[#2D2016] via-[#402D1E] to-[#2D2016] border-b border-[#6E5333] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm font-extrabold text-[#F5D689] truncate">
                    {slotMeta.label} 장착 · {tpl.name}
                  </span>
                  <span className="text-[11px] text-[#C8B290] shrink-0">
                    ({slotMeta.subtitle})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setEquippingSlot(null)}
                  className="text-[#C8B18B] hover:text-white cursor-pointer"
                  aria-label="닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 space-y-3">
                {equipForgeFeedback && (
                  <div className="px-3 py-1.5 rounded border border-[#D4A853]/70 bg-[#2A1F14] text-xs font-semibold text-[#F6E4BA] flex items-center justify-between gap-2">
                    <span>{equipForgeFeedback}</span>
                    <button
                      type="button"
                      onClick={() => setEquipForgeFeedback(null)}
                      className="text-[#B7A68E] hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                {/* Currently Equipped Block */}
                {eqInst && eqTpl && eqStats ? (
                  <div className="rounded-lg border border-[#D4A853] bg-[#2C2014] p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => setTreasureDetailTpl(eqTpl)}
                          className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                        >
                          <ItemArt
                            src={eqTpl.imageUrl}
                            slot={equippingSlot}
                            weaponType={eqTpl.weaponType}
                            isFlag={equippingSlot === 'TROOP'}
                            name={eqTpl.name}
                            rarity={eqTpl.rarity}
                            size="sm"
                          />
                        </button>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setTreasureDetailTpl(eqTpl)}
                              className="text-xs @sm:text-sm font-extrabold hover:underline cursor-pointer"
                              style={{ color: RARITY_COLORS[eqTpl.rarity] }}
                            >
                              {eqTpl.name}{eqUpLv > 0 ? ` +${eqUpLv}` : ''}
                            </button>
                            <span className="px-1.5 py-0.5 rounded bg-[#1A2F20] border border-[#4FA872]/60 text-[10px] font-bold text-[#7CE4AF]">
                              현재 장착 중
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1 text-[10px] font-mono-num text-[#EFE2C6]">
                            {Object.entries(eqStats).map(([k, v]) => (
                              <span key={k} className="px-1.5 py-0.5 rounded bg-black/40 border border-white/10">
                                {TREASURE_STAT_LABEL_KO[k] ?? k.toUpperCase()}+{v}
                                {k === 'crit' ? '%' : ''}
                              </span>
                            ))}
                          </div>
                          {eqTpl.treasureSkills && eqTpl.treasureSkills.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {eqTpl.treasureSkills.map((sk) => (
                                <button
                                  key={sk.id}
                                  type="button"
                                  onClick={() =>
                                    setTreasureSkillState({ template: eqTpl, skillId: sk.id })
                                  }
                                  className="px-2 py-0.5 rounded text-[10px] font-extrabold text-[#F5FFF7] border border-[#4FA872] hover:brightness-110 cursor-pointer"
                                  style={{
                                    background: 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                                  }}
                                >
                                  {sk.name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 shrink-0">
                        {onUpgradeItem && eqUpgradeCost ? (
                          <button
                            type="button"
                            disabled={
                              gold < eqUpgradeCost.gold ||
                              stones < eqUpgradeCost.stones ||
                              iron < eqUpgradeCost.iron
                            }
                            onClick={() => setEquipForgeFeedback(onUpgradeItem(eqInst.instanceId).message)}
                            className={`px-2.5 py-1 rounded border text-[10.5px] font-bold whitespace-nowrap ${
                              gold >= eqUpgradeCost.gold &&
                              stones >= eqUpgradeCost.stones &&
                              iron >= eqUpgradeCost.iron
                                ? 'border-[#4CA97E] bg-[#1B3328] hover:bg-[#254537] text-[#9AF0C4] cursor-pointer'
                                : 'border-[#332B23] bg-[#1B1510] text-[#726455] cursor-not-allowed'
                            }`}
                          >
                            제련 +{eqUpLv + 1} ({eqUpgradeCost.gold}은·{eqUpgradeCost.stones}석·{eqUpgradeCost.iron}철)
                          </button>
                        ) : eqUpLv >= MAX_ITEM_UPGRADE_LEVEL ? (
                          <span className="text-[10px] font-bold text-[#F5B041] text-center">+10 극강</span>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => setTreasureDetailTpl(eqTpl)}
                          className="px-2.5 py-1 rounded border border-[#7E613B] bg-[#211811] hover:bg-[#33251A] text-[10.5px] font-bold text-[#F3DFB1] cursor-pointer"
                        >
                          상세
                        </button>
                        <button
                          type="button"
                          onClick={() => onEquipItem(hero.id, equippingSlot, undefined)}
                          className="px-2.5 py-1 rounded border border-[#6E3D3A] bg-[#2B1717] hover:bg-[#3E1F1F] text-[10.5px] font-bold text-[#F5A89D] cursor-pointer"
                        >
                          해제
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-[#5D4632] bg-[#19120D] px-3 py-2.5 text-xs text-[#B7A68F]">
                    {slotMeta.emptyHint}
                  </div>
                )}

                {/* Owned Inventory Items for this Slot */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-[#E6CE9E]">
                    <span>보유 {slotMeta.label} 목록 ({ownedSlotItems.length})</span>
                    {onOpenTreasureShop && equippingSlot !== 'TROOP' && (
                      <button
                        type="button"
                        onClick={() => {
                          setEquippingSlot(null);
                          onOpenTreasureShop();
                        }}
                        className="text-[11px] font-bold text-[#F5C469] hover:underline cursor-pointer"
                      >
                        보물 상점에서 구매 →
                      </button>
                    )}
                  </div>

                  {ownedSlotItems.length === 0 ? (
                    <div className="py-6 px-3 rounded-lg border border-[#3E2F23] bg-[#17110C] text-center space-y-2">
                      <p className="text-xs text-[#9E8B74]">
                        보유 중인 {slotMeta.label} 아이템이 없습니다.
                      </p>
                      {onOpenTreasureShop && equippingSlot !== 'TROOP' && (
                        <button
                          type="button"
                          onClick={() => {
                            setEquippingSlot(null);
                            onOpenTreasureShop();
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-gradient-to-b from-[#9E2B20] to-[#6E1A12] border border-[#E7BC66] text-xs font-extrabold text-[#FFF3D4] cursor-pointer hover:brightness-110"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          보물 상점 이동
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {ownedSlotItems.map((sItem) => {
                        const sTpl = ITEM_TEMPLATES[sItem.templateId];
                        if (!sTpl) return null;
                        const allowedForHero = canHeroUseExclusiveItem(hero.id, sTpl.id);
                        const exclusiveName = sTpl.exclusiveHeroId
                          ? HERO_TEMPLATES[sTpl.exclusiveHeroId]?.name ?? sTpl.exclusiveHeroId
                          : null;
                        const ownerId = equippedOwnerMap.get(sItem.instanceId);
                        const isEquippedHere = ownerId === hero.id;
                        const ownerName = ownerId ? HERO_TEMPLATES[ownerId]?.name : null;
                        const sUpLv = sItem.upgradeLevel ?? 0;
                        const sStats = getItemStatsWithUpgrade(sTpl.id, sUpLv);

                        return (
                          <div
                            key={sItem.instanceId}
                            className={`rounded-lg border p-2.5 flex items-center justify-between gap-2.5 transition-all ${
                              !allowedForHero && !isEquippedHere
                                ? 'bg-[#17120E] border-[#382B20] opacity-55'
                                : isEquippedHere
                                ? 'bg-[#322516] border-[#F2CE74]'
                                : 'bg-[#1A130E] border-[#4A3829] hover:border-[#D4A853]'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() => setTreasureDetailTpl(sTpl)}
                                className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                              >
                                <ItemArt
                                  src={sTpl.imageUrl}
                                  slot={equippingSlot}
                                  weaponType={sTpl.weaponType}
                                  isFlag={equippingSlot === 'TROOP'}
                                  name={sTpl.name}
                                  rarity={sTpl.rarity}
                                  size="sm"
                                />
                              </button>
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => setTreasureDetailTpl(sTpl)}
                                    className="text-xs font-extrabold truncate hover:underline cursor-pointer"
                                    style={{ color: RARITY_COLORS[sTpl.rarity] }}
                                  >
                                    {sTpl.name}{sUpLv > 0 ? ` +${sUpLv}` : ''}
                                  </button>
                                  {ownerName && !isEquippedHere && (
                                    <span className="text-[10px] font-semibold text-[#E5BC66]">
                                      · {ownerName} 착용 중
                                    </span>
                                  )}
                                </div>
                                <div className="flex flex-wrap gap-1 text-[10px] font-mono-num text-[#C8B79E]">
                                  {Object.entries(sStats).map(([k, v]) => (
                                    <span key={k} className="px-1 py-0.5 rounded bg-black/35 border border-white/10">
                                      {TREASURE_STAT_LABEL_KO[k] ?? k.toUpperCase()}+{v}
                                      {k === 'crit' ? '%' : ''}
                                    </span>
                                  ))}
                                </div>
                                {sTpl.treasureSkills && sTpl.treasureSkills.length > 0 ? (
                                  <div className="flex flex-wrap gap-1">
                                    {sTpl.treasureSkills.map((sk) => (
                                      <button
                                        key={sk.id}
                                        type="button"
                                        onClick={() =>
                                          setTreasureSkillState({ template: sTpl, skillId: sk.id })
                                        }
                                        className="px-2 py-0.5 rounded text-[10px] font-extrabold text-[#F5FFF7] border border-[#4FA872] hover:brightness-110 cursor-pointer"
                                        style={{
                                          background: 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                                        }}
                                      >
                                        {sk.name}
                                      </button>
                                    ))}
                                  </div>
                                ) : (
                                  sTpl.specialEffect && (
                                    <div className="text-[10px] text-[#7CE4AF] truncate">
                                      {sTpl.specialEffect}
                                    </div>
                                  )
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={!allowedForHero && !isEquippedHere}
                              onClick={() => {
                                onEquipItem(
                                  hero.id,
                                  equippingSlot,
                                  isEquippedHere ? undefined : sItem.instanceId
                                );
                                if (!isEquippedHere) {
                                  setEquippingSlot(null);
                                }
                              }}
                              className={`px-3 py-1.5 rounded text-xs font-extrabold shrink-0 whitespace-nowrap ${
                                !allowedForHero && !isEquippedHere
                                  ? 'bg-[#292019] text-[#7A6957] cursor-not-allowed'
                                  : isEquippedHere
                                  ? 'bg-[#3B1E1E] border border-[#8E4B46] text-[#F5ACA3] hover:brightness-110 cursor-pointer'
                                  : 'bg-gradient-to-b from-[#D4A853] to-[#A67B2E] text-[#191109] hover:brightness-110 cursor-pointer shadow'
                              }`}
                            >
                              {!allowedForHero && exclusiveName
                                ? `${exclusiveName} 전용`
                                : isEquippedHere
                                ? '해제'
                                : ownerName
                                ? '교체 장착'
                                : '장착'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Troop Aptitude, Unlocked Special Regiment Equip & 10-Class Switcher Modal */}
      {showTroopManageModal && (() => {
        const unlockedRegiments = SPECIAL_REGIMENTS.filter(
          (r) => getSpecialRegimentState(r.id, specialRegiments).unlocked
        );
        return (
          <div
            className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 @sm:p-4"
            onClick={() => setShowTroopManageModal(false)}
          >
            <div
              data-testid="hero-troop-manage-modal"
              className="w-full max-w-2xl max-h-[90%] flex flex-col rounded-lg bg-[#241B14] border-2 border-[#8F7043] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="shrink-0 px-4 py-2.5 bg-gradient-to-r from-[#2D2016] via-[#402D1E] to-[#2D2016] border-b border-[#6E5333] flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-[#F5D689] flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-[#D4A853]" />
                  {tpl.name} · 병종 슬롯 관리 (병종 1개 전용)
                </span>
                <button
                  type="button"
                  onClick={() => setShowTroopManageModal(false)}
                  className="text-[#C8B18B] hover:text-white cursor-pointer"
                  aria-label="닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 @sm:p-4 space-y-3">
                {/* Active Single Troop Slot Summary */}
                <div
                  className={`rounded-lg border p-3 space-y-1.5 ${
                    assignedSpecialReg?.isHeirloom
                      ? 'border-[#55B985]/80 bg-[#122218]'
                      : assignedSpecialReg
                      ? 'border-[#D4A853]/80 bg-[#231910]'
                      : 'border-[#5D4632] bg-[#18120D]/95'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                      <Flag className="w-3.5 h-3.5 text-[#D4A853]" />
                      <span>
                        현재 장착 병종:{' '}
                        {assignedSpecialReg
                          ? `${assignedSpecialReg.def.name} (${assignedSpecialReg.def.hanja}) Lv.${assignedSpecialReg.state.level}`
                          : `${cls.name} (${cls.hanja}) · 정규 병종`}
                      </span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      {assignedSpecialReg && (
                        <span
                          className={`text-[10.5px] font-bold ${
                            assignedSpecialReg.isHeirloom ? 'text-[#75E2A6]' : 'text-[#E5BC66]'
                          }`}
                        >
                          {assignedSpecialReg.isHeirloom ? '전승 특수 전략 발동' : '특수 병종 적용 중'}
                        </span>
                      )}
                      {assignedSpecialReg && onAssignRegiment && (
                        <button
                          type="button"
                          onClick={() => onAssignRegiment(assignedSpecialReg.def.id, undefined)}
                          className="px-2 py-0.5 rounded border border-[#6E3D3A] bg-[#2B1717] hover:bg-[#3E1F1F] text-[10.5px] font-bold text-[#F5A89D] cursor-pointer"
                        >
                          착용 해제
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-[11px] text-[#C8B79E]">
                    {assignedSpecialReg
                      ? assignedSpecialReg.isHeirloom
                        ? `${assignedSpecialReg.def.heirloomFeatureName} — ${assignedSpecialReg.def.heirloomFeatureDesc}`
                        : `${assignedSpecialReg.def.bonusSummary} (장수당 특수 병종 1개만 착용 가능)`
                      : `${cls.uniqueMechanic} · 아래에서 [병종] UI로 습득한 특수 병종을 착용할 수 있습니다.`}
                  </div>
                </div>

                {/* Unlocked Special Regiments from [병종] UI */}
                <div className="rounded-lg border border-[#5D4632] bg-[#18120D] p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#F5D689]">
                      [병종] UI 습득 특수 병종 착용 ({unlockedRegiments.length}종 해금)
                    </span>
                    {onOpenTroopHall && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowTroopManageModal(false);
                          onOpenTroopHall();
                        }}
                        className="text-[11px] font-bold text-[#7CE4AF] hover:underline cursor-pointer"
                      >
                        병종 UI에서 해금/육성 →
                      </button>
                    )}
                  </div>

                  {unlockedRegiments.length === 0 ? (
                    <div className="py-5 px-3 rounded border border-dashed border-[#4D3B28] bg-[#130E0A] text-center space-y-2">
                      <p className="text-xs text-[#A8967E]">
                        아직 [병종] 메뉴에서 습득한 특수 병종이 없습니다.
                      </p>
                      {onOpenTroopHall && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowTroopManageModal(false);
                            onOpenTroopHall();
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-gradient-to-b from-[#9E2B20] to-[#6E1A12] border border-[#E7BC66] text-xs font-extrabold text-[#FFF3D4] cursor-pointer hover:brightness-110"
                        >
                          <Shield className="w-3.5 h-3.5" />
                          병종 메뉴로 이동
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2">
                      {unlockedRegiments.map((reg) => {
                        const st = getSpecialRegimentState(reg.id, specialRegiments);
                        const isAssignedHere = st.assignedHeroId === hero.id;
                        const otherOwnerName =
                          st.assignedHeroId && st.assignedHeroId !== hero.id
                            ? HERO_TEMPLATES[st.assignedHeroId]?.name ?? st.assignedHeroId
                            : null;
                        const isHeirloomForHero = reg.heirloomHeroIds.includes(hero.id);

                        return (
                          <div
                            key={reg.id}
                            data-testid={`hero-regiment-option-${reg.id}`}
                            className={`rounded-lg border p-2.5 flex items-center justify-between gap-2 transition-colors ${
                              isAssignedHere
                                ? 'bg-[#17281D] border-[#55B985]'
                                : 'bg-[#1F1711] border-[#4A3828] hover:border-[#D4A853]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <img
                                src={reg.imageUrl}
                                alt={reg.name}
                                referrerPolicy="no-referrer"
                                className="w-11 h-11 rounded border border-[#7C603A] object-cover object-top shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs font-extrabold text-[#F5E6C8] truncate">
                                    {reg.name}
                                  </span>
                                  <span className="text-[10px] font-mono-num font-bold text-[#F5D689]">
                                    Lv.{st.level}
                                  </span>
                                  {isHeirloomForHero && (
                                    <span className="px-1 py-0.5 rounded bg-[#14301F] border border-[#4FA872] text-[9px] font-bold text-[#7CE4AF]">
                                      전승 적성
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-[#B8A58C] truncate">
                                  {otherOwnerName
                                    ? `${otherOwnerName} 착용 중 · ${reg.troopFamilyLabel}`
                                    : reg.bonusSummary}
                                </div>
                              </div>
                            </div>

                            {onAssignRegiment && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (isAssignedHere) {
                                    onAssignRegiment(reg.id, undefined);
                                  } else {
                                    onAssignRegiment(reg.id, hero.id);
                                  }
                                }}
                                className={`px-2.5 py-1 rounded text-[11px] font-extrabold shrink-0 whitespace-nowrap cursor-pointer ${
                                  isAssignedHere
                                    ? 'bg-[#3B1E1E] border border-[#8E4B46] text-[#F5ACA3] hover:brightness-110'
                                    : 'bg-gradient-to-b from-[#D4A853] to-[#A67B2E] text-[#191109] hover:brightness-110'
                                }`}
                              >
                                {isAssignedHere
                                  ? '해제'
                                  : otherOwnerName || assignedSpecialReg
                                  ? '교체 착용'
                                  : '착용'}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Aptitude Row */}
                <div className="rounded-lg border border-[#5D4632] bg-[#19120D] p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#E6CE9E]">병종 적성</span>
                  <div className="flex flex-wrap items-center gap-2.5 font-mono-num">
                    {(['SPEAR', 'CAVALRY', 'ARCHER', 'STRATEGIST', 'GUARDIAN'] as const).map((fam) => (
                      <span key={fam} className="text-[#C5B49C]">
                        {TROOP_FAMILY_NAMES[fam].replace('계', '')}{' '}
                        <strong className={tpl.aptitude[fam] === 'S' ? 'text-[#F0C869]' : 'text-[#EAE2D3]'}>
                          {tpl.aptitude[fam]}
                        </strong>
                      </span>
                    ))}
                  </div>
                </div>

                {/* 10-Troop Class Switcher */}
                <div className="rounded-lg border border-[#4D3A2A] bg-[#16100C] p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#E6CE9E]">10대 정규 병종 전환 · 해금</span>
                    <span className="font-mono-num text-[#B7A68F]">
                      은화 <strong className="text-[#F0C562]">{gold.toLocaleString()}</strong> · 교본{' '}
                      <strong className="text-[#5ED098]">{classManuals}</strong>
                    </span>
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
                          className={`px-2 py-1.5 rounded border text-left transition-colors ${
                            isCurrent
                              ? 'bg-[#362717] border-[#F2CE74] text-[#F5E6C8] cursor-default'
                              : isUnlocked
                              ? 'bg-[#211811] border-[#5D4632] hover:border-[#D4A853] text-[#DFD1BC] cursor-pointer'
                              : canAfford && allowed
                              ? 'bg-[#1D1712] border-[#6E5333] hover:border-[#E5BC66] text-[#D4A853] cursor-pointer'
                              : 'bg-[#15110E] border-[#33271D] text-[#766654] cursor-not-allowed'
                          }`}
                          title={`${c.name} (${c.hanja}) · ${c.uniqueMechanic}`}
                        >
                          <div className="text-[11px] font-bold truncate">{c.name}</div>
                          <div className="text-[9.5px] font-mono-num truncate opacity-85">
                            {isCurrent ? '적용 중' : isUnlocked ? '전환' : `${c.goldCost}은·교${c.manualCost}`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Strategic Flag Manage Modal (1종 1인 착용 · 중복 불가 · [병종 → 깃발 UI] 연동) */}
      {showFlagManageModal && (() => {
        const unlockedFlags = STRATEGIC_FLAGS.filter(
          (f) => getStrategicFlagState(f.id, strategicFlags).unlocked
        );
        return (
          <div
            className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 @sm:p-4"
            onClick={() => setShowFlagManageModal(false)}
          >
            <div
              data-testid="hero-flag-manage-modal"
              className="w-full max-w-2xl max-h-[90%] flex flex-col rounded-lg bg-[#241B14] border-2 border-[#8F7043] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="shrink-0 px-4 py-2.5 bg-gradient-to-r from-[#2D2016] via-[#402D1E] to-[#2D2016] border-b border-[#6E5333] flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-[#F5D689] flex items-center gap-1.5">
                  <Flag className="w-4 h-4 text-[#D4A853]" />
                  {tpl.name} · 전장 군기 슬롯 관리 (1종 1인 · 중복 불가)
                </span>
                <button
                  type="button"
                  onClick={() => setShowFlagManageModal(false)}
                  className="text-[#C8B18B] hover:text-white cursor-pointer"
                  aria-label="닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 @sm:p-4 space-y-3">
                <div
                  className={`rounded-lg border p-3 space-y-1.5 ${
                    assignedStrategicFlag?.isHeirloom
                      ? 'border-[#55B985]/80 bg-[#122218]'
                      : assignedStrategicFlag
                      ? 'border-[#D4A853]/80 bg-[#231910]'
                      : 'border-[#5D4632] bg-[#18120D]/95'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                      <Flag className="w-3.5 h-3.5 text-[#D4A853]" />
                      <span>
                        현재 착용 깃발:{' '}
                        {assignedStrategicFlag
                          ? `${assignedStrategicFlag.def.name} (${assignedStrategicFlag.def.hanja}) Lv.${assignedStrategicFlag.state.level}`
                          : '미착용 (전장 군기 없음)'}
                      </span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      {assignedStrategicFlag && (
                        <span
                          className={`text-[10.5px] font-bold ${
                            assignedStrategicFlag.isHeirloom ? 'text-[#75E2A6]' : 'text-[#E5BC66]'
                          }`}
                        >
                          {assignedStrategicFlag.isHeirloom ? '전승 가호 발동' : '전장 오라 적용 중'}
                        </span>
                      )}
                      {assignedStrategicFlag && onAssignFlag && (
                        <button
                          type="button"
                          onClick={() => onAssignFlag(assignedStrategicFlag.def.id, undefined)}
                          className="px-2 py-0.5 rounded border border-[#6E3D3A] bg-[#2B1717] hover:bg-[#3E1F1F] text-[10.5px] font-bold text-[#F5A89D] cursor-pointer"
                        >
                          착용 해제
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-[11px] text-[#C8B79E]">
                    {assignedStrategicFlag
                      ? `${assignedStrategicFlag.def.auraSummary} (${assignedStrategicFlag.def.bonusSummary})`
                      : '깃발은 병종과 동일하게 고유 1개만 존재하며 1명만 착용 가능합니다. [병종 → 깃발 UI]에서 해금·강화한 깃발을 착용하세요.'}
                  </div>
                </div>

                <div className="rounded-lg border border-[#5D4632] bg-[#18120D] p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#F5D689]">
                      [깃발 UI] 해금 전장 군기 착용 ({unlockedFlags.length}종 해금)
                    </span>
                    {onOpenFlagHall && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowFlagManageModal(false);
                          onOpenFlagHall();
                        }}
                        className="text-[11px] font-bold text-[#7CE4AF] hover:underline cursor-pointer"
                      >
                        깃발 UI에서 해금/육성 →
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2">
                    {unlockedFlags.map((flag) => {
                      const st = getStrategicFlagState(flag.id, strategicFlags);
                      const isAssignedHere = st.assignedHeroId === hero.id;
                      const otherOwnerName =
                        st.assignedHeroId && st.assignedHeroId !== hero.id
                          ? HERO_TEMPLATES[st.assignedHeroId]?.name ?? st.assignedHeroId
                          : null;
                      const isHeirloomForHero = flag.heirloomHeroIds.includes(hero.id);

                      return (
                        <div
                          key={flag.id}
                          data-testid={`hero-flag-option-${flag.id}`}
                          className={`rounded-lg border p-2.5 flex items-center justify-between gap-2 transition-colors ${
                            isAssignedHere
                              ? 'bg-[#17281D] border-[#55B985]'
                              : 'bg-[#1F1711] border-[#4A3828] hover:border-[#D4A853]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <img
                              src={flag.imageUrl}
                              alt={flag.name}
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 rounded border border-[#7C603A] object-cover object-top shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className="text-xs font-extrabold truncate"
                                  style={{ color: flag.rarityColor }}
                                >
                                  {flag.name}
                                </span>
                                <span className="text-[10px] font-mono-num font-bold text-[#F5D689]">
                                  Lv.{st.level}
                                </span>
                                {isHeirloomForHero && (
                                  <span className="px-1 py-0.5 rounded bg-[#14301F] border border-[#4FA872] text-[9px] font-bold text-[#7CE4AF]">
                                    전승 적성
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-[#B8A58C] truncate">
                                {otherOwnerName
                                  ? `${otherOwnerName} 착용 중 · 교체 시 회수`
                                  : flag.auraSummary}
                              </div>
                            </div>
                          </div>

                          {onAssignFlag && (
                            <button
                              type="button"
                              onClick={() => {
                                if (isAssignedHere) {
                                  onAssignFlag(flag.id, undefined);
                                } else {
                                  onAssignFlag(flag.id, hero.id);
                                }
                              }}
                              className={`px-2.5 py-1 rounded text-[11px] font-extrabold shrink-0 whitespace-nowrap cursor-pointer ${
                                isAssignedHere
                                  ? 'bg-[#3B1E1E] border border-[#8E4B46] text-[#F5ACA3] hover:brightness-110'
                                  : 'bg-gradient-to-b from-[#D4A853] to-[#A67B2E] text-[#191109] hover:brightness-110'
                              }`}
                            >
                              {isAssignedHere
                                ? '해제'
                                : otherOwnerName || assignedStrategicFlag
                                ? '교체 착용'
                                : '착용'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* War Art Manage Modal (1권 1인 전수 · 중복 불가) */}
      {showWarArtManageModal && (() => {
        const unlockedArts = WAR_ARTS.filter((a) => getWarArtState(a.id, warArts).unlocked);
        return (
          <div
            className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 @sm:p-4"
            onClick={() => setShowWarArtManageModal(false)}
          >
            <div
              data-testid="hero-war-art-manage-modal"
              className="w-full max-w-2xl max-h-[90%] flex flex-col rounded-lg bg-[#241B14] border-2 border-[#588F68] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="shrink-0 px-4 py-2.5 bg-gradient-to-r from-[#13261B] via-[#1B3726] to-[#13261B] border-b border-[#467755] flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-[#9CF2C1] flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#7AE0AC]" />
                  {tpl.name} · 전술 서책 슬롯 관리 (1권 1인 전수)
                </span>
                <button
                  type="button"
                  onClick={() => setShowWarArtManageModal(false)}
                  className="text-[#C8B18B] hover:text-white cursor-pointer"
                  aria-label="닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 @sm:p-4 space-y-3">
                <div
                  className={`rounded-lg border p-3 space-y-1.5 ${
                    assignedWarArt?.isHeirloom
                      ? 'border-[#6AD19E] bg-[#122218]'
                      : assignedWarArt
                      ? 'border-[#588F68] bg-[#16271C]'
                      : 'border-[#5D4632] bg-[#18120D]/95'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#9CF2C1] flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-[#7AE0AC]" />
                      <span>
                        현재 전수 서책:{' '}
                        {assignedWarArt
                          ? `${assignedWarArt.def.name} (${assignedWarArt.def.hanja}) Lv.${assignedWarArt.state.level}`
                          : '미전수'}
                      </span>
                    </span>
                    {assignedWarArt && onAssignWarArt && (
                      <button
                        type="button"
                        onClick={() => onAssignWarArt(assignedWarArt.def.id, undefined)}
                        className="px-2 py-0.5 rounded border border-[#6E3D3A] bg-[#2B1717] hover:bg-[#3E1F1F] text-[10.5px] font-bold text-[#F5A89D] cursor-pointer"
                      >
                        전수 해제
                      </button>
                    )}
                  </div>
                  <div className="text-[11px] text-[#C8B79E]">
                    {assignedWarArt
                      ? assignedWarArt.def.tacticalEffectSummary
                      : '서책은 고유 진본 1권만 존재하며 1명에게만 전수 가능합니다. [병종·신기] 서책 UI에서 해금·연마한 서책을 선택하세요.'}
                  </div>
                </div>

                <div className="rounded-lg border border-[#5D4632] bg-[#18120D] p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#9CF2C1]">
                      [서책 UI] 해금 전술 서책 ({unlockedArts.length}종 해금)
                    </span>
                    {onOpenWarArtHall && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowWarArtManageModal(false);
                          onOpenWarArtHall();
                        }}
                        className="text-[11px] font-bold text-[#7CE4AF] hover:underline cursor-pointer"
                      >
                        서책 UI에서 해금/연마 →
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2">
                    {unlockedArts.map((art) => {
                      const st = getWarArtState(art.id, warArts);
                      const isAssignedHere = st.assignedHeroId === hero.id;
                      const otherOwnerName =
                        st.assignedHeroId && st.assignedHeroId !== hero.id
                          ? HERO_TEMPLATES[st.assignedHeroId]?.name ?? st.assignedHeroId
                          : null;
                      const isHeirloomForHero = art.heirloomHeroIds.includes(hero.id);

                      return (
                        <div
                          key={art.id}
                          className={`rounded-lg border p-2.5 flex items-center justify-between gap-2 transition-colors ${
                            isAssignedHere
                              ? 'bg-[#17281D] border-[#6AD19E]'
                              : 'bg-[#1F1711] border-[#4A3828] hover:border-[#6AD19E]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <img
                              src={art.imageUrl}
                              alt={art.name}
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 rounded border border-[#588F68] object-cover object-top shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className="text-xs font-extrabold truncate"
                                  style={{ color: art.rarityColor }}
                                >
                                  {art.name}
                                </span>
                                <span className="text-[10px] font-mono-num font-bold text-[#9AF2C4]">
                                  Lv.{st.level}
                                </span>
                                {isHeirloomForHero && (
                                  <span className="px-1 py-0.5 rounded bg-[#14301F] border border-[#4FA872] text-[9px] font-bold text-[#7CE4AF]">
                                    전승 적성
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-[#B8A58C] truncate">
                                {otherOwnerName
                                  ? `${otherOwnerName} 습득 중 · 교체 시 회수`
                                  : art.bonusSummary}
                              </div>
                            </div>
                          </div>

                          {onAssignWarArt && (
                            <button
                              type="button"
                              onClick={() =>
                                onAssignWarArt(art.id, isAssignedHere ? undefined : hero.id)
                              }
                              className={`px-2.5 py-1 rounded text-[11px] font-extrabold shrink-0 whitespace-nowrap cursor-pointer ${
                                isAssignedHere
                                  ? 'bg-[#3B1E1E] border border-[#8E4B46] text-[#F5ACA3] hover:brightness-110'
                                  : 'bg-gradient-to-b from-[#6AD19E] to-[#3B9B6C] text-[#0B1C13] hover:brightness-110'
                              }`}
                            >
                              {isAssignedHere
                                ? '해제'
                                : otherOwnerName || assignedWarArt
                                ? '교체 전수'
                                : '전수'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Command Seal Manage Modal (1종 1인 패용 · 중복 불가) */}
      {showCommandSealManageModal && (() => {
        const unlockedSeals = COMMAND_SEALS.filter(
          (s) => getCommandSealState(s.id, commandSeals).unlocked
        );
        return (
          <div
            className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 @sm:p-4"
            onClick={() => setShowCommandSealManageModal(false)}
          >
            <div
              data-testid="hero-command-seal-manage-modal"
              className="w-full max-w-2xl max-h-[90%] flex flex-col rounded-lg bg-[#241B14] border-2 border-[#D4A853] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="shrink-0 px-4 py-2.5 bg-gradient-to-r from-[#2D2016] via-[#402D1E] to-[#2D2016] border-b border-[#6E5333] flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-[#F5D689] flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#D4A853]" />
                  {tpl.name} · 군령 도작 슬롯 관리 (1종 1인 수여)
                </span>
                <button
                  type="button"
                  onClick={() => setShowCommandSealManageModal(false)}
                  className="text-[#C8B18B] hover:text-white cursor-pointer"
                  aria-label="닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 @sm:p-4 space-y-3">
                <div
                  className={`rounded-lg border p-3 space-y-1.5 ${
                    assignedCommandSeal?.isHeirloom
                      ? 'border-[#55B985]/80 bg-[#122218]'
                      : assignedCommandSeal
                      ? 'border-[#D4A853]/80 bg-[#231910]'
                      : 'border-[#5D4632] bg-[#18120D]/95'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-[#D4A853]" />
                      <span>
                        현재 패용 도작:{' '}
                        {assignedCommandSeal
                          ? `${assignedCommandSeal.def.name} (${assignedCommandSeal.def.hanja}) Lv.${assignedCommandSeal.state.level}`
                          : '미패용'}
                      </span>
                    </span>
                    {assignedCommandSeal && onAssignCommandSeal && (
                      <button
                        type="button"
                        onClick={() => onAssignCommandSeal(assignedCommandSeal.def.id, undefined)}
                        className="px-2 py-0.5 rounded border border-[#6E3D3A] bg-[#2B1717] hover:bg-[#3E1F1F] text-[10.5px] font-bold text-[#F5A89D] cursor-pointer"
                      >
                        수여 해제
                      </button>
                    )}
                  </div>
                  <div className="text-[11px] text-[#C8B79E]">
                    {assignedCommandSeal
                      ? assignedCommandSeal.def.commandAuraSummary
                      : '도작은 고유 1개만 존재하며 1명만 패용 가능합니다. [병종·신기] 도작 UI에서 해금·강화한 도작을 수여하세요.'}
                  </div>
                </div>

                <div className="rounded-lg border border-[#5D4632] bg-[#18120D] p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#F5D689]">
                      [도작 UI] 해금 군령 도작 ({unlockedSeals.length}종 해금)
                    </span>
                    {onOpenCommandSealHall && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowCommandSealManageModal(false);
                          onOpenCommandSealHall();
                        }}
                        className="text-[11px] font-bold text-[#7CE4AF] hover:underline cursor-pointer"
                      >
                        도작 UI에서 해금/강화 →
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2">
                    {unlockedSeals.map((seal) => {
                      const st = getCommandSealState(seal.id, commandSeals);
                      const isAssignedHere = st.assignedHeroId === hero.id;
                      const otherOwnerName =
                        st.assignedHeroId && st.assignedHeroId !== hero.id
                          ? HERO_TEMPLATES[st.assignedHeroId]?.name ?? st.assignedHeroId
                          : null;
                      const isHeirloomForHero = seal.heirloomHeroIds.includes(hero.id);

                      return (
                        <div
                          key={seal.id}
                          className={`rounded-lg border p-2.5 flex items-center justify-between gap-2 transition-colors ${
                            isAssignedHere
                              ? 'bg-[#17281D] border-[#55B985]'
                              : 'bg-[#1F1711] border-[#4A3828] hover:border-[#D4A853]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <img
                              src={seal.imageUrl}
                              alt={seal.name}
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 rounded border border-[#7C603A] object-cover object-top shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className="text-xs font-extrabold truncate"
                                  style={{ color: seal.rarityColor }}
                                >
                                  {seal.name}
                                </span>
                                <span className="text-[10px] font-mono-num font-bold text-[#F5D689]">
                                  Lv.{st.level}
                                </span>
                                {isHeirloomForHero && (
                                  <span className="px-1 py-0.5 rounded bg-[#14301F] border border-[#4FA872] text-[9px] font-bold text-[#7CE4AF]">
                                    전승 적성
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-[#B8A58C] truncate">
                                {otherOwnerName
                                  ? `${otherOwnerName} 패용 중 · 교체 시 회수`
                                  : seal.bonusSummary}
                              </div>
                            </div>
                          </div>

                          {onAssignCommandSeal && (
                            <button
                              type="button"
                              onClick={() =>
                                onAssignCommandSeal(seal.id, isAssignedHere ? undefined : hero.id)
                              }
                              className={`px-2.5 py-1 rounded text-[11px] font-extrabold shrink-0 whitespace-nowrap cursor-pointer ${
                                isAssignedHere
                                  ? 'bg-[#3B1E1E] border border-[#8E4B46] text-[#F5ACA3] hover:brightness-110'
                                  : 'bg-gradient-to-b from-[#D4A853] to-[#A67B2E] text-[#191109] hover:brightness-110'
                              }`}
                            >
                              {isAssignedHere
                                ? '해제'
                                : otherOwnerName || assignedCommandSeal
                                ? '교체 수여'
                                : '수여'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {treasureDetailTpl && (
        <TreasureDetailModal
          template={treasureDetailTpl}
          ownedCount={inventory.filter((i) => i.templateId === treasureDetailTpl.id).length}
          onInspectSkill={(skillId) =>
            setTreasureSkillState({ template: treasureDetailTpl, skillId })
          }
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

      {/* Modal 4: 공손찬 명장 스킬 '레벨 미리보기' (LV.2..90, 9페이지) */}
      {showSkillPreviewModal && masterEligible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 @xl:p-4">
          <div className="w-full max-w-2xl max-h-[92%] flex flex-col rounded-lg bg-[#241A12] border-2 border-[#9A7A49] shadow-2xl overflow-hidden">
            <div className="shrink-0 px-4 py-2.5 bg-gradient-to-r from-[#2D2016] via-[#402D1E] to-[#2D2016] border-b border-[#7C603A] flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-[#F5D689]">레벨 미리보기</span>
              <div className="flex items-center gap-3 text-xs font-mono-num">
                <span className="text-[#E6CE9E]">
                  현재 레벨: <strong className="text-[#4BE07A]">LV.{gongsunSkillLv}</strong>
                </span>
                <span className="text-[#7CB7F2]">명장비결 {masterBooks.toLocaleString()}</span>
                <button
                  type="button"
                  onClick={() => setShowSkillPreviewModal(false)}
                  className="text-[#D4B88A] hover:text-white cursor-pointer"
                  aria-label="닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="shrink-0 grid grid-cols-[72px_84px_1fr] px-4 py-2 bg-[#1B130D] border-b border-[#4E3C2B] text-xs font-bold text-[#D9BE89]">
              <span className="text-center">레벨</span>
              <span className="text-center">필요</span>
              <span className="text-center">해금</span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#3D2E21] px-2 overscroll-contain">
              {(() => {
                const startLv = (skillPreviewPage - 1) * 10 + 2;
                const endLv = Math.min(GONGSUNZAN_MAX_SKILL_LEVEL, startLv + 9);
                const rows = [];
                for (let lv = startLv; lv <= endLv; lv++) {
                  rows.push(getGongsunSkillLevelDef(lv));
                }
                return rows.map((row) => {
                  const reached = gongsunSkillLv >= row.level;
                  return (
                    <div
                      key={row.level}
                      className={`grid grid-cols-[72px_84px_1fr] items-center gap-2 py-2.5 px-2 text-xs ${
                        reached ? 'bg-[#261D13]/70' : ''
                      }`}
                    >
                      <div className="text-center font-mono-num font-bold">
                        <span className={reached ? 'text-[#4BE07A]' : 'text-[#EDE1CB]'}>
                          LV.{row.level}
                        </span>
                      </div>
                      <div className="flex items-center justify-center">
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#5B4532] bg-[#17110C] font-mono-num text-[11px] font-bold text-[#F5ECD9]">
                          <BookOpen className="w-3 h-3 text-[#7CB7F2]" />
                          {row.bookCost}
                        </span>
                      </div>
                      <div className="text-[11.5px] text-[#EDE1CB] leading-snug space-y-1">
                        <div>
                          비적응 지형{' '}
                          <span className="font-mono-num font-bold text-[#4BE07A]">
                            {row.nonAdaptivePct.toFixed(1)}%
                          </span>
                          <span className="font-mono-num text-[#7CC4FA] ml-1">
                            (+{row.deltaNonAdaptivePct.toFixed(1)}%)
                          </span>{' '}
                          / 적응 지형{' '}
                          <span className="font-mono-num font-bold text-[#4BE07A]">
                            {row.adaptivePct.toFixed(1)}%
                          </span>
                          <span className="font-mono-num text-[#7CC4FA] ml-1">
                            (+{row.deltaAdaptivePct.toFixed(1)}%)
                          </span>
                        </div>
                        {row.isMilestonePassive && (
                          <div className="inline-block px-2 py-0.5 rounded bg-[#2B1F11] border border-[#D4A853]/70 text-[10.5px] font-bold text-[#F5D689]">
                            패시브: {row.milestoneText}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>

            <div className="shrink-0 px-4 py-2.5 bg-[#1B130D] border-t border-[#5B4532] flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={skillPreviewPage <= 1}
                  onClick={() => setSkillPreviewPage(1)}
                  className="p-1.5 rounded border border-[#5B4532] bg-[#241B14] disabled:opacity-35 text-[#E6CE9E] cursor-pointer"
                  aria-label="첫 페이지"
                >
                  <ChevronsLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={skillPreviewPage <= 1}
                  onClick={() => setSkillPreviewPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded border border-[#5B4532] bg-[#241B14] disabled:opacity-35 text-[#E6CE9E] cursor-pointer"
                  aria-label="이전 페이지"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 font-mono-num font-bold text-[#F5ECD9]">
                  {skillPreviewPage} / 9
                </span>
                <button
                  type="button"
                  disabled={skillPreviewPage >= 9}
                  onClick={() => setSkillPreviewPage((p) => Math.min(9, p + 1))}
                  className="p-1.5 rounded border border-[#5B4532] bg-[#241B14] disabled:opacity-35 text-[#E6CE9E] cursor-pointer"
                  aria-label="다음 페이지"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={skillPreviewPage >= 9}
                  onClick={() => setSkillPreviewPage(9)}
                  className="p-1.5 rounded border border-[#5B4532] bg-[#241B14] disabled:opacity-35 text-[#E6CE9E] cursor-pointer"
                  aria-label="마지막 페이지"
                >
                  <ChevronsRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSkillPreviewPage(9)}
                className="px-3.5 py-1 rounded border border-[#9A7A49] bg-[#36281C] hover:bg-[#493727] text-xs font-bold text-[#F5D689] cursor-pointer"
              >
                만
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 5: 공손찬 명장 등급 '승급 미리보기' (1~8등급 전체) */}
      {showRankPreviewModal && masterEligible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 @xl:p-4">
          <div className="w-full max-w-3xl max-h-[92%] flex flex-col rounded-lg bg-[#241A12] border-2 border-[#9A7A49] shadow-2xl overflow-hidden">
            <div className="shrink-0 px-4 py-2.5 bg-gradient-to-r from-[#2D2016] via-[#402D1E] to-[#2D2016] border-b border-[#7C603A] flex items-center justify-between">
              <span className="text-sm font-bold text-[#F5D689]">승급 미리보기</span>
              <button
                type="button"
                onClick={() => setShowRankPreviewModal(false)}
                className="text-[#D4B88A] hover:text-white cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="shrink-0 grid grid-cols-[120px_190px_1fr] px-4 py-2 bg-[#1B130D] border-b border-[#4E3C2B] text-xs font-bold text-[#D9BE89]">
              <span className="text-center">등급</span>
              <span className="text-center">필요</span>
              <span className="text-center">해금</span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#473626] px-2 overscroll-contain">
              {GONGSUNZAN_MASTER_RANKS.map((rk) => {
                const unlocked = gongsunRank >= rk.rank;
                const bannerBg =
                  rk.tierTone === 'RED'
                    ? 'from-[#9A2525] to-[#6B1515] border-[#F2796B]'
                    : rk.tierTone === 'GOLD'
                    ? 'from-[#B58928] to-[#7D5B14] border-[#F5D689]'
                    : 'from-[#9E5625] to-[#6E3714] border-[#DF8B50]';

                return (
                  <div
                    key={rk.rank}
                    className={`grid grid-cols-1 @md:grid-cols-[120px_190px_1fr] items-center gap-3 py-3 px-2 ${
                      unlocked ? 'bg-[#2A2014]/65' : ''
                    }`}
                  >
                    {/* Col 1: Banner + Stars */}
                    <div className="flex flex-col items-center justify-center gap-1">
                      <div
                        className={`px-3 py-1 rounded-full border bg-gradient-to-b ${bannerBg} text-xs font-bold text-[#FFF5DC] shadow`}
                      >
                        {rk.badgeLabel}
                      </div>
                      <div className="h-4 flex items-center gap-0.5 text-[#F5C542]">
                        {Array.from({ length: rk.starCount }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-[#F5C542]" />
                        ))}
                      </div>
                    </div>

                    {/* Col 2: Cost Cards */}
                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                      {Array.from({ length: rk.costCount }).map((_, idx) => (
                        <div
                          key={idx}
                          className="w-12 p-1 rounded border border-[#8F7043] bg-[#18120D] flex flex-col items-center gap-0.5 text-center"
                        >
                          {rk.costType === 'SHARD' ? (
                            <>
                              <HeroPortrait
                                src={tpl.portraitUrl}
                                name={tpl.name}
                                element={tpl.element}
                                promotionTier={promoTier}
                                size="xs"
                                className="!w-8 !h-8"
                              />
                              <span className="text-[9px] font-bold text-[#F3DFB1]">공손찬</span>
                            </>
                          ) : (
                            <>
                              <div className="w-8 h-8 rounded border border-[#D4A853] bg-gradient-to-b from-[#4B391E] to-[#241A0D] flex items-center justify-center text-[#F5D689]">
                                <Shield className="w-4 h-4" />
                              </div>
                              <span className="text-[9px] font-bold text-[#F3DFB1] whitespace-nowrap">
                                동일 진영
                              </span>
                            </>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Col 3: Unlocks */}
                    <div className="space-y-1 text-xs leading-relaxed">
                      <div className="text-[#EDE1CB]">
                        <span className="font-bold text-[#E6CE9E]">새로운 특성: </span>
                        {rk.traitDescription}
                      </div>
                      <div className="text-[#EDE1CB]">
                        <span className="font-bold text-[#E6CE9E]">명장 스킬: </span>
                        레벨 상한 <span className="font-mono-num">LV.{rk.prevSkillCap}</span> →{' '}
                        <span className="font-mono-num font-bold text-[#4BE07A]">LV.{rk.nextSkillCap}</span>
                        {unlocked && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-[#1A2F20] text-[#4BE07A] text-[10px] font-bold">
                            해금 완료
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
