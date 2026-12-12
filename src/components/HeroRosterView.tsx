import React, { useEffect, useMemo, useState } from 'react';
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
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
  BACKDROP_BARRACKS_ARMORY,
  BACKDROP_HERO_HALL,
  BACKDROP_IMPERIAL_SCROLL,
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
  SKILLS,
  SUPPLY_ART,
  TRAITS,
  TROOP_CLASSES,
  TROOP_FAMILY_NAMES,
  getGongsunSkillLevelDef,
  getMasterBaseTrait,
  getMasterBiography,
  getMasterRanksForHero,
  getMasterSkillLevelDef,
  getMasterSkillMeta,
  isMasterEligibleHero,
} from '../data/gameData';
import {
  MAX_MASTER_EMBLEMS_PER_HERO,
  getHeroMasterEmblemsSummary,
} from '../data/masterEmblems';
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
  FamilyUnionBonuses,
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
  SkillDef,
  SpecialRegimentState,
  SpecialTalismanState,
  StrategicFlagState,
  ThreeExcellenciesState,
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
  computeHeroRadarAndPartyAverage,
  evaluateLegionResonance,
  HORSE_GRADE_META,
  HORSE_SKILL_MAP,
  MAX_HOOF_LEVEL,
  MAX_ITEM_UPGRADE_LEVEL,
  evaluateCollections,
  evaluateEquipmentSetResonance,
  evaluateMasterTreasureLoadout,
  getCommandSealState,
  getConstellationUpgradeCost,
  getElementMasteryBonusPct,
  getElementTrainCost,
  getFormationGradeDef,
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
  getHeroSelectableFormations,
  getNurtureSkillUnlockRequirement,
  getMasterTreasureEffectiveStats,
  resolveHeroEffectiveFormation,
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
  getSquadSynergySummary,
  hasSkillLevelSystem,
  evaluateGuojiaRegimentRejuvenation,
  resolveHeroPortraitUrl,
} from '../utils/combatMath';
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { TROOP_ART_BY_CLASS } from './TroopArt';
import { PromotionTierBadge } from './PromotionTierBadge';
import { SmartImg } from './SmartImg';
import { TreasureDetailModal, TreasureSkillModal } from './TreasureModals';
import { HeroCompareModal } from './HeroCompareModal';
import { FormationShapeIcon } from './BattleFormationSprite';
import { useDetailInspect } from '../context/DetailInspectContext';
import { getCharacterChronicle } from '../data/heroBiographies';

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
  masterEmblems?: Record<string, MasterEmblemState>;
  specialTalismans?: Record<string, SpecialTalismanState>;
  horses?: HorseInstance[];
  citadelGovernance?: CitadelGovernanceOptions;
  threeExcellencies?: ThreeExcellenciesState;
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
  onAssignHeroExtraFormation?: (heroId: string, id: FormationId) => { ok: boolean; message: string };
  onAssignSlot: (heroId: string, row: 'FRONT' | 'BACK', lane: number) => void;
  onRemoveFromFormation: (heroId: string) => void;
  onAutoFillFormation: () => void;
  unlockedFormations?: FormationId[];
  formationGrades?: Partial<Record<FormationId, FormationGradeTier>>;
  rpgTraitLevels?: Partial<Record<RpgTraitId, number>>;
  heroStatShopLevels?: Partial<Record<HeroStatShopKey, number>>;
  familyUnionBonuses?: FamilyUnionBonuses;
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
}

type MainTab = 'ABILITY' | 'TREASURE' | 'MASTER' | 'BOOK';
type AbilitySubTab = 'BASIC' | 'TRAIT' | 'SKILL' | 'FORMATION';
type MasterSubView = 'SKILL' | 'RANK' | 'TREASURE' | 'WEAPON';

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
  5: '#22D3EE',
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
  'BAGUA',
  'BAISHUI',
  'HEXAGRAM',
  'IRON_BUCKET',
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
  BAGUA: { label: '팔괘', glyph: '☯' },
  BAISHUI: { label: '배수', glyph: '≈' },
  HEXAGRAM: { label: '육망', glyph: '✡' },
  IRON_BUCKET: { label: '철통', glyph: '⛨' },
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
  threeExcellencies,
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
  onAssignHeroExtraFormation,
  onAssignSlot,
  onRemoveFromFormation,
  onAutoFillFormation,
  unlockedFormations,
  formationGrades = {},
  rpgTraitLevels,
  heroStatShopLevels,
  familyUnionBonuses,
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
  const {
    inspectHero,
    inspectItem,
    inspectTroopClass,
    inspectRegiment,
    inspectFlag,
    inspectWarArt,
    inspectCommandSeal,
    inspectEmblem,
    inspectHorse,
    inspectMasterTreasure,
    inspectGeneric,
  } = useDetailInspect();
  const heroes = useMemo(() => Object.values(roster), [roster]);
  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroes[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<MainTab>('ABILITY');
  const [abilitySubTab, setAbilitySubTab] = useState<AbilitySubTab>('BASIC');
  const [masterSubView, setMasterSubView] = useState<MasterSubView>('SKILL');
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
  const [showCompareModal, setShowCompareModal] = useState(false);

  useEffect(() => {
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
  const elem = ELEMENT_INFO[tpl.element] ?? ELEMENT_INFO.FIRE;
  const elemLv = hero.elementLevel ?? 1;
  const elemBonusPct = getElementMasteryBonusPct(elemLv);
  const elemCost = getElementTrainCost(elemLv);

  const promoTier: HeroPromotionTier = hero.promotionTier ?? 0;
  const mats = heroMaterials[hero.id] ?? 0;
  const nextPromoCost = getNextPromotionCost(promoTier, tpl.baseGrade);
  const canPromoteMat =
    nextPromoCost !== null && mats >= nextPromoCost.materialCost && gold >= nextPromoCost.goldCost;
  const canPromoteSeal =
    nextPromoCost !== null && promotionSeals >= nextPromoCost.sealCost && gold >= nextPromoCost.goldCost;

  const heroFormId: FormationId = resolveHeroEffectiveFormation(hero);
  const selectableFormations = useMemo(() => getHeroSelectableFormations(hero), [hero]);
  const docLv = formationLevels?.[heroFormId] ?? 1;
  const heroSlot = useMemo(
    () => formationSlots.find((s) => s.heroId === hero.id),
    [formationSlots, hero.id]
  );
  const deployedIds = useMemo(
    () => formationSlots.map((s) => s.heroId),
    [formationSlots]
  );

  const { core, derived, castleBuffs, rivalSynergy } = useMemo(
    () =>
      calculateHeroCoreAndDerived(hero, inventory, buildings, {
        formationId: heroFormId,
        formationLevel: docLv,
        formationGrades,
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
        masterTreasures,
        equippedMasterTreasures,
        horses,
        citadelGovernance,
        threeExcellencies,
        rpgTraitLevels,
        heroStatShopLevels,
        familyUnionBonuses,
      }),
    [
      hero,
      inventory,
      buildings,
      heroFormId,
      docLv,
      formationGrades,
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
      masterTreasures,
      equippedMasterTreasures,
      horses,
      citadelGovernance,
      threeExcellencies,
      rpgTraitLevels,
      heroStatShopLevels,
      familyUnionBonuses,
    ]
  );
  const equipSetEval = useMemo(
    () => evaluateEquipmentSetResonance(hero, inventory),
    [hero, inventory]
  );
  const radarInfo = useMemo(
    () =>
      computeHeroRadarAndPartyAverage({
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
          masterTreasures,
          equippedMasterTreasures,
          horses,
          citadelGovernance,
          rpgTraitLevels,
          heroStatShopLevels,
          familyUnionBonuses,
        },
      }),
    [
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
      masterTreasures,
      equippedMasterTreasures,
      horses,
      citadelGovernance,
      rpgTraitLevels,
      heroStatShopLevels,
      familyUnionBonuses,
    ]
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

  const inventoryById = useMemo(() => {
    const map = new Map<string, InventoryItem>();
    for (const item of inventory) {
      map.set(item.instanceId, item);
    }
    return map;
  }, [inventory]);

  const inventoryBySlot = useMemo(() => {
    const map = new Map<ItemSlot, InventoryItem[]>();
    for (const item of inventory) {
      const itemTpl = ITEM_TEMPLATES[item.templateId];
      if (!itemTpl || itemTpl.masterUiOnly) continue;
      const slot = itemTpl.slot;
      let list = map.get(slot);
      if (!list) {
        list = [];
        map.set(slot, list);
      }
      list.push(item);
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

  const activeSynergies = useMemo(
    () => getSquadSynergySummary(deployedIds),
    [deployedIds]
  );

  const affCap = getHeroAffectionCap(hero.id);
  const affVal = Math.min(affCap, hero.affection ?? 0);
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
  const masterEligible = isMasterEligibleHero(hero.id);
  const masterMeta = getMasterSkillMeta(hero.id);
  const masterBaseTrait = getMasterBaseTrait(hero.id);
  const masterRanks = getMasterRanksForHero(hero.id);
  const heroEmblemSummary = useMemo(
    () => (masterEligible ? getHeroMasterEmblemsSummary(hero.id, masterEmblems) : null),
    [masterEligible, hero.id, masterEmblems]
  );
  const gongsunRank = masterEligible ? getGongsunMasterRank(hero) : 0;
  const gongsunSkillLv = masterEligible ? getGongsunMasterSkillLevel(hero) : 1;
  const gongsunSkillCap = masterEligible ? getGongsunSkillCap(gongsunRank) : 10;
  const gongsunSkillDef = getMasterSkillLevelDef(hero.id, gongsunSkillLv);
  const gongsunNextRankDef = masterEligible
    ? getNextGongsunMasterRankDef(gongsunRank, hero.id)
    : null;
  const gongsunBonuses = useMemo(
    () =>
      masterEligible
        ? getGongsunMasterDerivedBonuses(hero, activeTroopClass, trainedWithOrbs)
        : null,
    [masterEligible, hero, activeTroopClass, trainedWithOrbs]
  );
  const gongsunNextBookCost =
    gongsunSkillLv < gongsunSkillCap
      ? getGongsunSkillUpgradeCost(gongsunSkillLv + 1, hero.id)
      : 0;
  const gongsunFastPlan = useMemo(
    () =>
      masterEligible
        ? getGongsunFastUpgradePlan(hero, masterBooks)
        : { levelsGained: 0, targetLevel: gongsunSkillLv, totalBooksCost: 0 },
    [masterEligible, hero, masterBooks, gongsunSkillLv]
  );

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

  const guojiaRejuv = useMemo(
    () => evaluateGuojiaRegimentRejuvenation(hero, inventory, specialRegiments),
    [hero, inventory, specialRegiments]
  );
  const heroPortraitSrc = resolveHeroPortraitUrl(hero, {
    inventory,
    specialRegiments,
    fallbackUrl: tpl.portraitUrl,
  });

  const nurtureSkillIds = useMemo(() => getHeroNurtureSkillIds(hero.id), [hero.id]);
  const unlockedNurtureIds = hero.unlockedNurtureSkillIds ?? [];
  const equippedNurtureIds = hero.equippedNurtureSkillIds ?? [];
  const learnedTrainingIds = hero.learnedTrainingSkillIds ?? [];
  const equippedTrainingIds = hero.equippedTrainingSkillIds ?? [];

  const tacticalSkillIds = useMemo(
    () =>
      [
        tpl.signatureSkillId,
        ...(masterEligible ? [masterMeta.id] : []),
        ...regimentSkillIds,
        ...hero.learnedSkillIds,
      ].filter((id, idx, arr) => Boolean(SKILLS[id]) && arr.indexOf(id) === idx),
    [tpl.signatureSkillId, masterEligible, masterMeta.id, regimentSkillIds, hero.learnedSkillIds]
  );

  const heroSkillIds = useMemo(
    () =>
      [
        tpl.signatureSkillId,
        ...(masterEligible ? [masterMeta.id] : []),
        ...regimentSkillIds,
        ...equippedNurtureIds,
        ...hero.equippedSkillIds,
        ...equippedTrainingIds,
        ...allItemSkillIds,
      ].filter((id, idx, arr) => Boolean(SKILLS[id]) && arr.indexOf(id) === idx),
    [
      tpl.signatureSkillId,
      masterEligible,
      masterMeta.id,
      regimentSkillIds,
      equippedNurtureIds,
      hero.equippedSkillIds,
      equippedTrainingIds,
      allItemSkillIds,
    ]
  );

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
        {/* Illustrated Top Window Header Bar */}
        <div
          className={`relative overflow-hidden shrink-0 bg-[#1B130C] border-b-2 border-[#8F7043]/85 flex items-center justify-between gap-2 ${
            compact ? 'px-3 py-1' : 'px-4 py-2 @2xl:py-2'
          }`}
        >
          <img
            src={BACKDROP_HERO_HALL}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A120B]/95 via-[#2C1E12]/78 to-[#1A120B]/95" />
          <span className="relative z-10 text-[11px] @sm:text-xs font-mono-num text-[#D6C3A5]">
            휘하 {heroes.length}명
          </span>
          <div className="relative z-10 flex items-center gap-2">
            <span className="w-5 h-5 rounded border border-[#C89B4F]/80 bg-[#2C1D0E] flex items-center justify-center font-display text-[10px] font-black text-[#F5D689]">
              將
            </span>
            <h1 className={`${compact ? 'text-xs' : 'text-sm @2xl:text-base'} font-bold text-[#FFF1D2] tracking-[0.18em]`}>
              무장 정보
            </h1>
          </div>
          <div className="relative z-10 flex items-center gap-2">
            {heroes.length >= 2 && (
              <button
                type="button"
                data-testid="open-hero-compare-btn"
                onClick={() => setShowCompareModal(true)}
                className="inline-flex items-center gap-1 rounded border border-[#A68148] bg-[#2D2116]/90 hover:bg-[#3D2D1E] px-2 py-0.5 text-[11px] font-bold text-[#F5D689] cursor-pointer"
              >
                <Swords className="w-3 h-3" />
                <span>전력 비교</span>
              </button>
            )}
            <span className="text-[11px] @sm:text-xs font-mono-num text-[#DFB658] tabular-nums">
              {currentIndex + 1} / {heroes.length}
            </span>
          </div>
        </div>

        {/* 3-Zone Unified Interior: [휘하 무장 목록] | [큰 공백없는 초상화] | [능력/보물/명장/병서] */}
        <div className="flex-1 min-h-0 flex flex-col overflow-y-auto overscroll-contain @xl:flex-row @xl:overflow-hidden">
          {/* INNER LIST: 휘하 무장 목록 (Inside 무장 정보) */}
          <aside
            data-testid="integrated-hero-list"
            className={`shrink-0 w-full ${
              compact ? '@xl:w-[140px]' : '@xl:w-[172px] @2xl:w-[200px]'
            } border-b @xl:border-b-0 @xl:border-r border-[#4B392A] bg-[#19120D] flex flex-col @xl:min-h-0`}
          >
            <div
              className={`shrink-0 flex items-center justify-between border-b border-[#3D2E21] bg-[#221912] ${
                compact ? 'px-2.5 py-1' : 'px-3 py-1.5'
              }`}
            >
              <span className="text-xs font-bold text-[#EBD39D] tracking-wide">
                휘하 무장 목록
              </span>
              <span className="text-[11px] font-mono-num text-[#A89680]">{heroes.length}</span>
            </div>

            <div
              className={`flex flex-row overflow-x-auto no-scrollbar @xl:flex-col @xl:flex-1 @xl:min-h-0 @xl:overflow-y-auto overscroll-contain ${
                compact ? 'p-1.5 gap-1.5 @xl:p-1 @xl:gap-1' : 'p-2 gap-2 @xl:p-1.5 @xl:gap-1'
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
                    className={`shrink-0 w-[148px] @xl:w-full flex items-center ${compact ? 'gap-1.5 p-1.5' : 'gap-2 p-2 @xl:p-1.5'} rounded border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#4B3623] to-[#312317] border-[#D4A853] shadow-sm'
                        : 'bg-[#1F1711] border-[#35281D] hover:border-[#7B5F3C]'
                    }`}
                  >
                    <HeroPortrait
                      src={resolveHeroPortraitUrl(h, {
                        inventory,
                        specialRegiments,
                        fallbackUrl: ht.portraitUrl,
                      })}
                      name={ht.name}
                      element={ht.element}
                      promotionTier={hTier}
                      gongsunMasterRank={hGongsunRank}
                      size="xs"
                      className={compact ? '!w-7 !h-7' : '!w-8 !h-8'}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 leading-tight">
                        <span className="text-xs font-bold text-[#F5ECD9] truncate">
                          {ht.name}
                        </span>
                        <PromotionTierBadge tier={hTier} variant="compact" compact={compact} />
                      </div>
                      <div className="text-[11px] text-[#B7A68F] flex items-center justify-between gap-1 mt-0.5 leading-tight">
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

          {/* CENTER COLUMN: Uncropped Mobile + Edge-to-Edge Desktop Portrait Showcase */}
          <div
            data-testid="hero-portrait-showcase"
            className={`${
              compact
                ? 'w-full h-[225px] @xl:h-auto @xl:w-[34%] @xl:min-w-[180px] p-1.5 gap-1'
                : 'w-full h-[270px] sm:h-[310px] @xl:h-auto @xl:w-[37%] @xl:min-w-[250px] @xl:max-w-[400px] p-2 @2xl:p-2.5 gap-1.5'
            } shrink-0 flex flex-col justify-between border-b @xl:border-b-0 @xl:border-r border-[#4B392A] bg-gradient-to-b from-[#2B2017] via-[#211811] to-[#17110C] min-h-0 relative overflow-hidden`}
          >
            <img
              src={BACKDROP_HERO_HALL}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20"
            />
            {(() => {
              const masterBorder = !masterEligible
                ? 'border-[#7A6140]/85 shadow-[0_10px_28px_rgba(0,0,0,0.55)]'
                : gongsunRank >= 7
                ? 'border-[#E05A47] ring-1 ring-[#F5B041]/80 shadow-[0_12px_32px_rgba(224,90,71,0.34)]'
                : gongsunRank >= 4
                ? 'border-[#E5BC66]/90 shadow-[0_10px_28px_rgba(229,188,102,0.28)]'
                : 'border-[#C8844A]/85 shadow-[0_10px_24px_rgba(200,132,74,0.22)]';
              const customTallStyle = getPortraitImgStyle(heroPortraitSrc, 'tall');

              return (
                <div
                  data-testid="hero-portrait-card"
                  className={`group/showcase relative flex-1 min-h-0 w-full rounded-lg border bg-[#100C09] overflow-hidden ${masterBorder}`}
                >
                  {heroPortraitSrc && failedPortraitSrc !== heroPortraitSrc ? (
                    <>
                      <SmartImg
                        src={heroPortraitSrc}
                        alt=""
                        aria-hidden="true"
                        loading="eager"
                        className="pointer-events-none absolute inset-0 w-full h-full object-cover blur-xl opacity-45 scale-110 @xl:hidden"
                      />
                      <SmartImg
                        src={heroPortraitSrc}
                        alt={tpl.name}
                        loading="eager"
                        onError={() => setFailedPortraitSrc(heroPortraitSrc)}
                        onClick={() => inspectHero(hero.id)}
                        title={`${tpl.name} 상세 정보 보기`}
                        style={customTallStyle}
                        className="relative z-0 w-full h-full object-contain @xl:object-cover transition-transform duration-500 ease-out group-hover/showcase:scale-[1.02] cursor-pointer"
                      />
                    </>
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
                    {hero.id === 'guojia' && guojiaRejuv.active && (
                      <div
                        data-testid="guojia-rejuvenation-badge"
                        className="w-full flex items-center justify-center gap-1 px-2 py-0.5 rounded-md bg-gradient-to-r from-[#0F2C40]/95 via-[#184361]/95 to-[#252452]/95 border border-[#7DD3FC]/80 text-[10.5px] font-extrabold text-[#BAE6FD] shadow"
                      >
                        <Sparkles className="w-3 h-3 text-[#7DD3FC] shrink-0" />
                        <span>회춘 각성 · 소년 천재 모사</span>
                      </div>
                    )}
                    <div className="w-full flex items-center justify-between px-2.5 py-1 rounded-md bg-black/55 backdrop-blur-sm border border-white/10 text-[11px] @sm:text-xs text-[#EDE0C8]">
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
                  className="inline-flex items-center gap-1 rounded border border-[#6E5333] bg-[#241A13]/95 hover:bg-[#34261B] hover:border-[#C9A462] font-semibold text-[#E8D5B3] transition-colors cursor-pointer whitespace-nowrap px-2 py-1 text-[11px] @sm:text-xs"
                >
                  <Scroll className="w-3.5 h-3.5 text-[#D4A853]" />
                  <span>전기</span>
                </button>

                {masterEligible ? (
                  <button
                    type="button"
                    onClick={() => handleSwitchMainTab('MASTER')}
                    className="inline-flex items-center gap-1 rounded border border-[#8F7043] bg-gradient-to-r from-[#2B1F14] to-[#44301D] hover:brightness-110 font-bold text-[#F3DFB1] transition-colors cursor-pointer whitespace-nowrap px-2.5 py-1 text-[11px] @sm:text-xs"
                  >
                    <Crown className="w-3.5 h-3.5 text-[#E5BC66]" />
                    <span className="text-[#F5D689]">명장 정보로 이동</span>
                    {!compact && (
                      <span className="font-mono-num text-[#87D674]">
                        LV.{gongsunSkillLv} · {gongsunRank}/{GONGSUNZAN_MAX_RANK}
                      </span>
                    )}
                    <ChevronRight className="w-3 h-3 text-[#D4A853]" />
                  </button>
                ) : (
                  <span className="rounded border border-[#4E3C2A] bg-[#1F1711] font-semibold text-[#C8B8A0] px-2 py-1 text-[11px] @sm:text-xs">
                    {getPromotionLabel(promoTier)} · 스킬 {hero.equippedSkillIds.length}/{MAX_EQUIPPED_SKILLS}
                  </span>
                )}
              </div>

              {/* Book EXP Progress Bar (Attributes grow ONLY via Military Books) */}
              <div className="rounded border border-[#6E5333] bg-gradient-to-r from-[#241A12] via-[#34261B] to-[#241A12] flex items-center gap-1.5 px-2 py-1">
                <span className="text-[11px] @sm:text-xs font-bold text-[#F3DFB1] whitespace-nowrap shrink-0">
                  {compact ? '병서' : '병서 EXP'}
                </span>
                <div className="flex-1 h-2 rounded-sm bg-[#120D09] border border-[#54402C] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#A67832] via-[#E9C162] to-[#65D16E] transition-all duration-200"
                    style={{ width: `${Math.max(bookExpCur > 0 ? 4 : 0, bookExpPct)}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowExpInfo((v) => !v)}
                  className="w-5 h-5 rounded-full border border-[#8D6E42] bg-[#2B2017] hover:bg-[#3C2D21] flex items-center justify-center text-[#E5BC66] cursor-pointer shrink-0"
                  title={`병서 경험치 ${bookExpCur.toLocaleString()}/${BOOK_EXP_PER_GAIN.toLocaleString()}`}
                  aria-label="병서 경험치 상세"
                >
                  <Search className="w-3 h-3" />
                </button>
              </div>
              {showExpInfo && (
                <div className="text-center text-[11px] font-mono-num text-[#C8B8A0]">
                  병서 EXP {bookExpCur.toLocaleString()} / {BOOK_EXP_PER_GAIN.toLocaleString()} ({bookExpPct}%)
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Workspace + Pinned Bottom 4-Tab Bar */}
          <div
            className={`flex-1 min-w-0 ${
              compact ? 'p-2.5 gap-2' : 'p-3 @2xl:p-3.5 gap-2.5'
            } flex flex-col justify-between @xl:min-h-0 @xl:overflow-hidden bg-[#231A13]/65`}
          >
            {/* TAB 1: 능력 ([기본 | 특성 | 스킬 | 진형]) */}
            {resolvedActiveTab === 'ABILITY' && (
              <div className={`flex-1 min-h-0 flex flex-col ${compact ? 'gap-1.5' : 'gap-2.5'} overflow-y-auto pr-0.5 overscroll-contain`}>
                {/* Top Row: 기본 | 특성 | 스킬 | 진형 */}
                <div className="shrink-0 flex flex-wrap items-center justify-between gap-1.5 border-b border-[#5C4532] pb-1.5">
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
                        className="px-2.5 py-1 text-xs @2xl:text-sm rounded-t border font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        style={
                          abilitySubTab === st.id
                            ? {
                                background: 'linear-gradient(180deg, #6B5434 0%, #4A3822 100%)',
                                borderColor: '#C89F54',
                                color: '#FFF3D6',
                              }
                            : {
                                backgroundColor: '#2A2018',
                                borderColor: '#53402E',
                                color: '#B7A68F',
                              }
                        }
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSwitchMainTab('BOOK')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] @sm:text-xs rounded border border-[#8F7043] bg-[#2D2116] hover:bg-[#3F2E1F] font-bold text-[#F3DFB1] whitespace-nowrap cursor-pointer shrink-0"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#D4A853]" />
                    <span>병서 수련</span>
                  </button>
                </div>

                {abilitySubTab === 'BASIC' && (
                  <div className={`flex flex-col ${compact ? 'gap-1 pb-1' : 'flex-1 justify-between gap-2.5'}`}>
                    {/* Section 1: 속성 (병서 EXP & 연무장 RPG 특성 요약) */}
                    <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
                      <div className="px-2 py-1 bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex items-center justify-between gap-2">
                        <span className="text-xs @2xl:text-sm font-bold text-[#E6CE9E]">속성</span>
                        {onOpenTrainingGround ? (
                          <button
                            type="button"
                            onClick={onOpenTrainingGround}
                            className="text-[11px] @sm:text-xs text-[#75D488] hover:underline font-semibold cursor-pointer whitespace-nowrap"
                          >
                            연무장 · 보주 각인/특성강화 →
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#75D488] font-semibold">
                            병서 EXP · 연무장 각인
                          </span>
                        )}
                      </div>

                      <div className={`grid grid-cols-3 ${compact ? 'gap-x-2 gap-y-1 px-2 py-0.5 text-xs' : 'gap-x-3 gap-y-2 px-2 py-1 text-[13px] @2xl:text-sm'}`}>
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

                      {/* 전투 RPG 세부 특성 요약 */}
                      <div className={`grid grid-cols-3 @sm:grid-cols-6 gap-1.5 px-2 py-1.5 rounded border border-[#493726] bg-[#16100C] font-mono-num tabular-nums ${compact ? 'text-[11px]' : 'text-xs'}`}>
                        <div>
                          <span className="text-[#9E8B74] mr-1">회피</span>
                          <strong className="text-[#7DD3FC]">{derived.evadeRate}%</strong>
                        </div>
                        <div>
                          <span className="text-[#9E8B74] mr-1">치명</span>
                          <strong className="text-[#F5C469]">{derived.critRate}%</strong>
                        </div>
                        <div>
                          <span className="text-[#9E8B74] mr-1">치피</span>
                          <strong className="text-[#F5B041]">{derived.critDmgPct}%</strong>
                        </div>
                        <div>
                          <span className="text-[#9E8B74] mr-1">마방</span>
                          <strong className="text-[#C794F0]">{derived.magDef}</strong>
                        </div>
                        <div>
                          <span className="text-[#9E8B74] mr-1">리덕션</span>
                          <strong className="text-[#5ED098]">{derived.dmgReductionPct}%</strong>
                        </div>
                        <div>
                          <span className="text-[#9E8B74] mr-1">스턴</span>
                          <strong className="text-[#86EFAC]">+{derived.stunAccuracyPct}/{derived.stunResistPct}%</strong>
                        </div>
                      </div>

                      {/* 핵심 능력치 비교 레이더 차트 (선택 장수 vs 파티 평균) */}
                      <div
                        data-testid="hero-core-radar-card"
                        className="rounded-lg border border-[#5B4532] bg-[#16100C]/95 p-2.5 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3A2B1D] pb-1.5">
                          <span className="text-xs font-bold text-[#E6CE9E]">
                            핵심 능력치 레이더 비교
                          </span>
                          <span className="text-[11px] font-mono-num text-[#B7A68F] tabular-nums">
                            {tpl.name} vs {radarInfo.partySourceLabel} ({radarInfo.partyCount}인 평균)
                          </span>
                        </div>
                        <div className="grid grid-cols-1 @lg:grid-cols-[minmax(0,1fr)_175px] gap-2 items-center">
                          <div className={`w-full min-w-0 ${compact ? 'h-[195px]' : 'h-[230px]'}`}>
                            <ResponsiveContainer width="100%" height={compact ? 195 : 230}>
                              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarInfo.data}>
                                <PolarGrid stroke="#4B392A" />
                                <PolarAngleAxis
                                  dataKey="subject"
                                  tick={{ fill: '#EDE0C8', fontSize: 11, fontWeight: 700 }}
                                />
                                <PolarRadiusAxis
                                  angle={90}
                                  domain={[0, radarInfo.data[0]?.fullMark ?? 120]}
                                  tick={{ fill: '#9E8B74', fontSize: 9 }}
                                  tickCount={4}
                                />
                                <Radar
                                  name={tpl.name}
                                  dataKey="heroValue"
                                  stroke="#E5BC66"
                                  strokeWidth={2}
                                  fill="#E5BC66"
                                  fillOpacity={0.34}
                                />
                                <Radar
                                  name={`${radarInfo.partySourceLabel} 평균`}
                                  dataKey="partyAvg"
                                  stroke="#5ED098"
                                  strokeWidth={2}
                                  fill="#5ED098"
                                  fillOpacity={0.2}
                                />
                                <Tooltip
                                  contentStyle={{
                                    backgroundColor: '#1A130D',
                                    borderColor: '#7A5B32',
                                    borderRadius: '6px',
                                    fontSize: '11px',
                                    color: '#F5ECD9',
                                  }}
                                />
                                <Legend
                                  wrapperStyle={{ fontSize: '11px', paddingTop: '2px' }}
                                />
                              </RadarChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="grid grid-cols-2 @lg:grid-cols-1 gap-1.5 text-[11px] font-mono-num tabular-nums">
                            {radarInfo.data.map((row) => {
                              const diff = Number((row.heroValue - row.partyAvg).toFixed(1));
                              return (
                                <div
                                  key={row.statKey}
                                  className="px-2 py-1 rounded border border-[#3E2E20] bg-[#1D150F] flex items-center justify-between gap-2"
                                >
                                  <span className="text-[#C8B18B] font-semibold">{row.subject}</span>
                                  <span className="flex items-center gap-1.5">
                                    <strong className="text-[#F5ECD9]">{row.heroValue}</strong>
                                    <span className="text-[#8E7C68]">/</span>
                                    <span className="text-[#7DE0AE]">{row.partyAvg}</span>
                                    <span
                                      className={`text-[10px] font-bold ${
                                        diff > 0
                                          ? 'text-[#65D16E]'
                                          : diff < 0
                                          ? 'text-[#F07C67]'
                                          : 'text-[#B7A68F]'
                                      }`}
                                    >
                                      ({diff > 0 ? `+${diff}` : diff})
                                    </span>
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Section 2: 스킬 (4대 스킬 소스 장착 요약 + 스킬창 바로가기) */}
                    <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
                      <div className="px-2 py-1 bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs @2xl:text-sm font-bold text-[#E6CE9E]">
                          스킬 (육성 {equippedNurtureIds.length}/{MAX_NURTURE_SKILLS} · 전술 {hero.equippedSkillIds.length}/{MAX_EQUIPPED_SKILLS} · 연무 {equippedTrainingIds.length}/{MAX_TRAINING_SKILLS} · 보물 {allItemSkillIds.length}∞)
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setAbilitySubTab('SKILL')}
                            className="px-2 py-1 rounded border border-[#8F7043] bg-[#362718] hover:bg-[#4A3520] text-[11px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                          >
                            스킬창 편성
                          </button>
                          {onOpenSkillCodex && (
                            <button
                              type="button"
                              onClick={onOpenSkillCodex}
                              className="px-2 py-1 rounded border border-[#7C603A] bg-[#2D2117] hover:bg-[#3E2E20] text-[11px] font-bold text-[#F0D395] cursor-pointer whitespace-nowrap"
                            >
                              스킬 도감
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 px-1">
                        {heroSkillIds.map((sid) => {
                          const sk = SKILLS[sid];
                          if (!sk) return null;
                          const isSignature = sid === tpl.signatureSkillId;
                          const isMasterSkill = masterEligible && sid === masterMeta.id;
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
                              className={`${compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-xs'} rounded border font-bold tracking-wide transition-all cursor-pointer shadow-sm ${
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

                    {/* Section 3: 기본 추행진 + 추가 진형 최대 1개 슬롯 */}
                    <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
                      <div className="px-2 py-1 bg-gradient-to-r from-[#453425] via-[#35281C] to-transparent border-b border-[#5C4532] flex items-center justify-between gap-2">
                        <span className="text-xs @2xl:text-sm font-bold text-[#E6CE9E]">
                          진형 (추행 기본 · 추가 1종) · {heroFormGrade.grade}
                          {formationGrades[heroFormId] === 'GEUK' ? ' · 극' : ' · 진'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setAbilitySubTab('FORMATION')}
                            className="px-2 py-1 rounded border border-[#8F7043] bg-[#362718] hover:bg-[#4A3520] text-[11px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                          >
                            추가 진형 설정
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowSquadModal(true)}
                            className="px-2 py-1 rounded border border-[#7C603A] bg-[#2D2117] hover:bg-[#3E2E20] text-[11px] font-bold text-[#F0D395] cursor-pointer whitespace-nowrap"
                          >
                            출정 배치
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 px-1">
                        {selectableFormations.map((fid) => {
                          const f = FORMATIONS[fid];
                          const active = heroFormId === fid;
                          const meta = FORMATION_SHORT_NAME[fid];
                          const fGrade = getFormationGradeDef(formationLevels?.[fid] ?? 1);
                          const gradeTier = formationGrades[fid] ?? 'JIN';
                          return (
                            <button
                              key={fid}
                              type="button"
                              onClick={() => onChangeHeroFormation(hero.id, fid)}
                              title={`${f.name} [${fGrade.grade}등급 · ${gradeTier === 'GEUK' ? '극' : '진'}] (${f.roleTag})`}
                              className={`${compact ? 'px-2 py-1.5 text-[11px] gap-1' : 'px-2.5 py-2 text-xs gap-1.5'} rounded border font-bold flex items-center justify-between transition-all cursor-pointer ${
                                active
                                  ? 'bg-gradient-to-b from-[#0E8AE0] to-[#0A5FA3] border-[#66C7FF] text-white shadow-[0_0_10px_rgba(40,178,255,0.45)]'
                                  : 'bg-gradient-to-b from-[#233E58] to-[#172B3F] border-[#385E84] text-[#98B4CE] hover:text-white hover:border-[#5D8EC0]'
                              }`}
                            >
                              <span className="inline-flex items-center gap-1 truncate">
                                <span className="text-[11px] opacity-90">{meta.glyph}</span>
                                <span>{fid === 'PURSUIT' ? '기본·추행' : `추가·${meta.label}`}</span>
                              </span>
                              <span className="text-[10.5px] font-mono-num opacity-95 shrink-0" style={{ color: active ? '#FFF4C8' : fGrade.color }}>
                                {fGrade.grade}·{gradeTier === 'GEUK' ? '극' : '진'}
                              </span>
                            </button>
                          );
                        })}
                        {!hero.extraFormationId && (
                          <button
                            type="button"
                            onClick={() => setAbilitySubTab('FORMATION')}
                            className="px-2 py-1.5 rounded border border-dashed border-[#6E5333] bg-[#19130D] hover:border-[#D4A853] text-[11px] font-bold text-[#C8B598] hover:text-[#F5D689] cursor-pointer text-center"
                          >
                            + 추가 진형 1종 장착
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Section 4: 등급 승급 (D → S) & 전담 특수 병종 */}
                    <div className="space-y-1.5">
                      <PromotionTierBadge
                        tier={promoTier}
                        variant="ladder"
                        justPromoted={justPromotedHeroId === hero.id}
                        canPromote={canPromoteMat || canPromoteSeal}
                        allowExTier={tpl.baseGrade === 'EX'}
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
                          <span className="font-bold" style={{ color: TIER_COLORS[promoTier] }}>
                            {getPromotionLabel(promoTier)} 최고 등급 달성
                          </span>
                        )}
                      </div>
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
                      <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2">
                        {hero.activeTraits.map((tid) => {
                          const tr = TRAITS[tid];
                          if (!tr) return null;
                          return (
                            <div
                              key={tid}
                              role="button"
                              tabIndex={0}
                              onClick={() =>
                                inspectGeneric({
                                  title: tr.name,
                                  badge: '활성 고유 특징',
                                  accentColor: '#F5D689',
                                  summary: tr.description,
                                  details: [`전투 효과: ${tr.combatEffectLabel}`, `보유 장수: ${tpl.name}`],
                                })
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  inspectGeneric({
                                    title: tr.name,
                                    badge: '활성 고유 특징',
                                    accentColor: '#F5D689',
                                    summary: tr.description,
                                    details: [`전투 효과: ${tr.combatEffectLabel}`, `보유 장수: ${tpl.name}`],
                                  });
                                }
                              }}
                              className="p-2 rounded-lg border-2 border-[#6B5130] hover:border-[#D4A853] bg-gradient-to-b from-[#251B12] to-[#18110B] flex items-start gap-2.5 shadow-sm cursor-pointer transition-colors"
                              title={`${tr.name} 상세 정보`}
                            >
                              <div className="w-8 h-8 rounded-md border border-[#C89B4F]/80 bg-[#140E09] flex items-center justify-center shrink-0">
                                <Sparkles className="w-4 h-4 text-[#F5D689]" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1 text-xs">
                                  <span className="font-extrabold text-[#F6E2B0] truncate">{tr.name}</span>
                                  <span className="text-[10px] font-bold text-[#6ED484] shrink-0">{tr.combatEffectLabel}</span>
                                </div>
                                <p className="text-[10.5px] text-[#C5B6A2] mt-0.5 leading-snug">{tr.description}</p>
                              </div>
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
                                <div
                                  role="button"
                                  tabIndex={0}
                                  onClick={() =>
                                    inspectGeneric({
                                      title: tr.name,
                                      badge: '각성 가능 특징',
                                      accentColor: '#E5BC66',
                                      summary: tr.description,
                                      details: [`전투 효과: ${tr.combatEffectLabel}`, '해금 조건: B등급 승급 또는 Lv.4 달성'],
                                    })
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      inspectGeneric({
                                        title: tr.name,
                                        badge: '각성 가능 특징',
                                        accentColor: '#E5BC66',
                                        summary: tr.description,
                                        details: [`전투 효과: ${tr.combatEffectLabel}`, '해금 조건: B등급 승급 또는 Lv.4 달성'],
                                      });
                                    }
                                  }}
                                  className="min-w-0 cursor-pointer hover:opacity-90"
                                  title={`${tr.name} 상세 정보`}
                                >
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
                        <button
                          type="button"
                          onClick={() => inspectHero(primaryRivalTpl.id)}
                          className="w-full text-left text-[10.5px] text-[#C5B6A2] hover:text-[#FFF1CF] flex items-center justify-between gap-2 cursor-pointer"
                          title={`${primaryRivalTpl.name} 상세 정보`}
                        >
                          <span className="truncate underline decoration-dotted decoration-[#8F7043]/60">
                            지정 숙적: {primaryRivalTpl.name} ({primaryRivalMeta.title})
                          </span>
                          <span className={roster[primaryRivalTpl.id] ? 'text-[#65D16E] shrink-0' : 'text-[#8E7C68] shrink-0'}>
                            {roster[primaryRivalTpl.id] ? '발동 중' : '미보유'}
                          </span>
                        </button>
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
                            const isTrainingShared = skillId.startsWith('tg_');
                            return (
                              <div
                                key={skillId}
                                className={`p-2 rounded border flex flex-col justify-between gap-1 ${
                                  isTrainingShared
                                    ? 'border-[#5CA6E6]/75 bg-[#122030]'
                                    : 'border-[#4FA872]/75 bg-[#15241B]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1.5 text-xs">
                                  <button
                                    type="button"
                                    onClick={() => setSkillModalId(skillId)}
                                    className="font-bold text-[#FFF1D0] hover:text-[#F5D689] truncate text-left cursor-pointer"
                                  >
                                    {sk.name}
                                  </button>
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                                      isTrainingShared
                                        ? 'bg-[#1D3552] border border-[#6EB4F2]/60 text-[#BAE0FF]'
                                        : 'bg-[#1B3A26] border border-[#4FA872]/60 text-[#9AF0C4]'
                                    }`}
                                  >
                                    {isTrainingShared ? '연무·보물 공용' : '아이템 전용'}
                                  </span>
                                </div>
                                <div
                                  className={`text-[10px] truncate ${
                                    isTrainingShared ? 'text-[#9ED2FF]' : 'text-[#86EFAC]'
                                  }`}
                                >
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
                          const isMasterSkill = masterEligible && sid === masterMeta.id;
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
                            연무장에서 은화+연무 증표로 제시된 미보유 3종 중 1종을 직접 선택해 습득한 비전 스킬을 최대 6개까지 추가 장착할 수 있습니다.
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
                                      {allItemSkillIds.includes(sid) && (
                                        <span className="px-1 rounded bg-[#1A3826] border border-[#4FA872]/60 text-[#86EFAC] text-[9.5px] font-bold">
                                          보물 겸용
                                        </span>
                                      )}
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
                  /* ABILITY -> '진형' Sub-Tab (PURSUIT Base + Max 1 Extra Formation) */
                  <div data-testid="hero-formation-tab" className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto pr-1 overscroll-contain">
                    <div className="p-2.5 rounded border border-[#6E5333] bg-[#1C140F] flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-[#F5D689] flex items-center gap-1.5 flex-wrap">
                          <span>현재 진형: {FORMATIONS[heroFormId].name}</span>
                          <span
                            className="px-1.5 py-0.5 rounded bg-[#140F0B] border text-[10px] font-mono-num"
                            style={{ color: heroFormGrade.color, borderColor: `${heroFormGrade.color}88` }}
                          >
                            {heroFormGrade.label} · {(formationGrades[heroFormId] ?? 'JIN') === 'GEUK' ? '극(極)' : '진(眞)'}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-[#C8B8A0]">
                          기본 진형 추행진 외에 뽑기·조각 제작으로 해금한 진형 중 <strong>최대 1개</strong>만 추가 장착할 수 있습니다.
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowSquadModal(true)}
                        className="px-2.5 py-1 rounded border border-[#8F7043] bg-[#2D2117] hover:bg-[#3E2E20] text-[11px] font-bold text-[#F0D395] cursor-pointer whitespace-nowrap"
                      >
                        출정 배치판
                      </button>
                    </div>

                    <div className="grid grid-cols-1 @xl:grid-cols-2 gap-2">
                      {FORMATION_ORDER.map((fid) => {
                        const f = FORMATIONS[fid];
                        const isPursuit = fid === 'PURSUIT';
                        const isUnlocked = isPursuit || Boolean(unlockedFormations?.includes(fid));
                        const fLv = formationLevels?.[fid] ?? 1;
                        const gradeDef = getFormationGradeDef(fLv);
                        const gradeTier = formationGrades[fid] ?? 'JIN';
                        const isSelected = heroFormId === fid;
                        const isAssignedExtra = hero.extraFormationId === fid;

                        return (
                          <div
                            key={fid}
                            className={`p-2.5 rounded border flex flex-col justify-between gap-1.5 ${
                              isSelected
                                ? 'bg-[#1A293B] border-[#66C7FF]'
                                : isAssignedExtra
                                ? 'bg-[#16271C] border-[#5ED098]'
                                : isUnlocked
                                ? 'bg-[#19120D] border-[#4A3829]'
                                : 'bg-[#151117] border-[#3C2F4D] opacity-75'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-8 h-8 rounded-md border border-[#8F7043] bg-[#120D09] flex items-center justify-center shrink-0">
                                    <FormationShapeIcon formationId={fid} active={isSelected || gradeTier === 'GEUK'} className="w-6 h-6" />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-xs font-extrabold text-[#FFF1D6] truncate">
                                      {FORMATION_SHORT_NAME[fid].glyph} {f.name}
                                    </div>
                                    <div className="flex items-center gap-1 mt-0.5">
                                      <span
                                        className="px-1.5 py-0.5 rounded bg-[#120D09] border text-[9.5px] font-mono-num font-bold shrink-0"
                                        style={{ color: gradeDef.color, borderColor: `${gradeDef.color}88` }}
                                      >
                                        {gradeDef.grade} · {gradeTier === 'GEUK' ? '극' : '진'}
                                      </span>
                                      <span className="text-[10px] text-[#D4A853] truncate">
                                        {isPursuit ? '전 장수 기본' : isAssignedExtra ? '추가 장착' : f.roleTag}
                                      </span>
                                    </div>
                                  </div>
                                </div>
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
                                disabled={!isUnlocked}
                                onClick={() => {
                                  if (isPursuit) {
                                    onChangeHeroFormation(hero.id, 'PURSUIT');
                                  } else if (onAssignHeroExtraFormation) {
                                    onAssignHeroExtraFormation(hero.id, fid);
                                  } else {
                                    onChangeHeroFormation(hero.id, fid);
                                  }
                                }}
                                className={`px-2.5 py-1 rounded text-[10.5px] font-bold whitespace-nowrap ${
                                  !isUnlocked
                                    ? 'bg-[#221B29] text-[#8E7EA6] cursor-not-allowed'
                                    : isSelected
                                    ? 'bg-[#0E8AE0] text-white cursor-pointer'
                                    : 'bg-[#2C2117] hover:bg-[#3F2E1F] text-[#F3DFB1] border border-[#6E5333] cursor-pointer'
                                }`}
                              >
                                {!isUnlocked
                                  ? '뽑기 · 연무장 제작 필요'
                                  : isSelected
                                  ? '적용 중'
                                  : isPursuit
                                  ? '추행진 적용'
                                  : isAssignedExtra
                                  ? '추가 진형 적용'
                                  : hero.extraFormationId
                                  ? '추가 진형 교체 장착'
                                  : '추가 진형 장착'}
                              </button>
                              <span className="text-[10px] text-[#B5A184]">
                                진/극·연마는 연무장
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: 보물 (장비 · 악세사리 · 탈것 · 신기 4분류 장착 보드) */}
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

              const equipmentSlotMetas: TreasureSlotMeta[] = [
                TREASURE_SLOT_TOP_ROW.find((m) => m.slot === 'HELMET')!,
                TREASURE_SLOT_BOTTOM_ROW.find((m) => m.slot === 'WEAPON')!,
                TREASURE_SLOT_TOP_ROW.find((m) => m.slot === 'GAUNTLET')!,
                TREASURE_SLOT_BOTTOM_ROW.find((m) => m.slot === 'ARMOR')!,
              ];
              const accessorySlotMetas: TreasureSlotMeta[] = [
                TREASURE_SLOT_TOP_ROW.find((m) => m.slot === 'RING')!,
                TREASURE_SLOT_BOTTOM_ROW.find((m) => m.slot === 'BOOK')!,
              ];
              const mountSlotMetas: TreasureSlotMeta[] = [
                TREASURE_SLOT_BOTTOM_ROW.find((m) => m.slot === 'HORSE')!,
                TREASURE_SLOT_BOTTOM_ROW.find((m) => m.slot === 'SHIP')!,
              ];

              const renderSlotTile = (meta: TreasureSlotMeta) => {
                const instId = hero.equippedItems[meta.slot];
                const eqInst = instId ? inventoryById.get(instId) : undefined;
                const eqTpl = eqInst ? ITEM_TEMPLATES[eqInst.templateId] : undefined;
                const ownedCount = inventoryBySlot.get(meta.slot)?.length ?? 0;

                return (
                  <button
                    key={meta.slot}
                    type="button"
                    data-testid={`hero-${meta.slot.toLowerCase()}-equip-section`}
                    onClick={() => setEquippingSlot(meta.slot)}
                    className="group flex flex-col items-center gap-1 cursor-pointer focus:outline-none"
                    title={eqTpl ? `${eqTpl.name} (${meta.label}) 변경/해제` : `${meta.label} 장착`}
                  >
                    <div
                      className={`relative ${
                        compact ? 'w-[58px] h-[58px]' : 'w-[66px] h-[66px] @sm:w-[74px] @sm:h-[74px]'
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
                            className="absolute top-0.5 left-0.5 px-1 py-[1px] rounded-xs text-[10px] font-black leading-none bg-black/75 border border-white/15"
                            style={{ color: RARITY_COLORS[eqTpl.rarity] }}
                          >
                            {RARITY_KO[eqTpl.rarity].slice(0, 1)}
                          </span>
                          {(eqInst?.upgradeLevel ?? 0) > 0 && (
                            <span className="absolute top-0.5 right-0.5 px-1 py-[1px] rounded-xs bg-[#9E2B20] border border-[#F2C96B] text-[10px] font-mono-num font-black text-[#FFF3D4] leading-none">
                              +{eqInst?.upgradeLevel}
                            </span>
                          )}
                          <span className="absolute bottom-0.5 right-0.5 px-1 py-[1px] rounded-xs bg-black/75 text-[10px] font-bold text-[#EDE0C8] leading-none">
                            {meta.label}
                          </span>
                        </>
                      ) : (
                        <>
                          <SlotSilhouetteIcon slot={meta.slot} />
                          <Plus
                            className="absolute w-5 h-5 text-[#EFE0BE] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] transition-transform duration-150 group-hover:scale-110"
                            strokeWidth={2.4}
                          />
                          {ownedCount > 0 && (
                            <span className="absolute top-0.5 right-0.5 px-1 py-[1px] rounded-xs bg-[#2B2014]/90 border border-[#C89F54]/70 text-[10px] font-mono-num font-bold text-[#F5D689] leading-none">
                              {ownedCount}
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    <div className="w-full max-w-[82px] text-center leading-tight">
                      <div
                        className="text-[11px] @sm:text-xs font-bold truncate"
                        style={{
                          color: eqTpl ? RARITY_COLORS[eqTpl.rarity] ?? '#F5E6C8' : '#E3D3B8',
                        }}
                      >
                        {eqTpl ? eqTpl.name : meta.label}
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
              const unlockedStrategicFlagsCount = STRATEGIC_FLAGS.filter(
                (f) => getStrategicFlagState(f.id, strategicFlags).unlocked
              ).length;

              return (
                <div
                  data-testid="hero-treasure-board"
                  className={`flex-1 min-h-0 flex flex-col justify-between ${compact ? 'gap-1.5' : 'gap-2'} overflow-hidden`}
                >
                  {/* Illustrated Armory Header */}
                  <div className="relative overflow-hidden shrink-0 px-2.5 py-2 rounded-md bg-[#1B130C] border border-[#7E5D36] flex flex-wrap items-center justify-between gap-2">
                    <img
                      src={BACKDROP_BARRACKS_ARMORY}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1E150E]/90 via-[#281B11]/75 to-[#1E150E]/90" />
                    <div className="relative z-10 flex items-center gap-2">
                      <Swords className="w-3.5 h-3.5 text-[#D4A853]" />
                      <span className="text-xs @sm:text-[13px] font-extrabold text-[#FFF0CE] tracking-wide">
                        보물 · 신기 무기고 ({equippedCount}/{ALL_TREASURE_SLOT_METAS.length})
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#1B130D]/90 border border-[#5B4532] text-[10px] font-mono-num font-bold text-[#9CF2C1]">
                        사대신기 {legionResonance.equippedCount}/4 · {legionResonance.tierLabel}
                      </span>
                    </div>

                    <div className="relative z-10 flex flex-wrap items-center gap-1.5">
                      {onAutoEquipHeroGear && (
                        <button
                          type="button"
                          data-testid="hero-auto-equip-btn"
                          onClick={() => setEquipForgeFeedback(onAutoEquipHeroGear(hero.id))}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#5ED098]/70 bg-[#1B422E] hover:bg-[#23543B] text-[11px] font-bold text-[#C8FFE2] cursor-pointer whitespace-nowrap"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>일괄 최적 장착</span>
                        </button>
                      )}
                      {onUnequipAllHeroGear && (
                        <button
                          type="button"
                          onClick={() => {
                            onUnequipAllHeroGear(hero.id);
                            setEquipForgeFeedback(`${tpl.name}의 보물 장비를 모두 해제했습니다.`);
                          }}
                          className="px-2.5 py-1 rounded border border-[#7C6345] bg-[#281E16] hover:bg-[#38291E] text-[11px] font-bold text-[#E6CE9E] cursor-pointer whitespace-nowrap"
                        >
                          일괄 해제
                        </button>
                      )}
                      {onOpenTreasureShop && (
                        <button
                          type="button"
                          onClick={onOpenTreasureShop}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#7C6345] bg-[#281E16] hover:bg-[#38291E] hover:border-[#D4A853] text-[11px] font-bold text-[#F0D9AC] cursor-pointer whitespace-nowrap"
                        >
                          <ShoppingBag className="w-3 h-3 text-[#E5BC66]" />
                          <span>보물 상점</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 4 Categorized Sections: 장비 / 악세사리 / 탈것 / 신기 */}
                  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain grid grid-cols-1 @lg:grid-cols-2 gap-2.5 pr-0.5">
                    {/* 1. 장비 (투구 · 무기 · 장갑 · 방어구) */}
                    <div
                      data-testid="treasure-cat-equipment"
                      className="rounded-lg border border-[#574230] bg-[#1C140F] p-2.5 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[11px] font-extrabold text-[#F5D689] border-b border-[#3D2E21] pb-1">
                        <span>장비 (투구 · 무기 · 장갑 · 방어구)</span>
                        <span className="text-[10px] font-mono-num text-[#B7A180]">전투 공방</span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 place-items-center">
                        {equipmentSlotMetas.map(renderSlotTile)}
                      </div>
                    </div>

                    {/* 2. 악세사리 (반지 · 서적) */}
                    <div
                      data-testid="treasure-cat-accessory"
                      className="rounded-lg border border-[#574230] bg-[#1C140F] p-2.5 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[11px] font-extrabold text-[#D8B4FE] border-b border-[#3D2E21] pb-1">
                        <span>악세사리 (반지 · 서적)</span>
                        <span className="text-[10px] font-mono-num text-[#B7A180]">지력 · 치명 · 회피</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 place-items-center">
                        {accessorySlotMetas.map(renderSlotTile)}
                      </div>
                    </div>

                    {/* 3. 탈것 (전마 · 배) */}
                    <div
                      data-testid="treasure-cat-mount"
                      className="rounded-lg border border-[#574230] bg-[#1C140F] p-2.5 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[11px] font-extrabold text-[#7DD3FC] border-b border-[#3D2E21] pb-1">
                        <span>탈것 (전마 · 배)</span>
                        <span className="text-[10px] font-mono-num text-[#B7A180]">기동 · 수전</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 place-items-center">
                        {mountSlotMetas.map(renderSlotTile)}
                      </div>
                      {assignedHorse ? (
                        <button
                          type="button"
                          onClick={() => inspectHorse(assignedHorse)}
                          className="w-full rounded bg-[#140E0A] border border-[#3C2D20] hover:border-[#D4A853] px-2 py-1 text-[10px] flex items-center justify-between gap-1 cursor-pointer transition-colors"
                          title={`${assignedHorse.name} 상세 정보`}
                        >
                          <span className="font-bold text-[#F5D37E] truncate">
                            마구간 군마: {assignedHorse.name} Lv.{assignedHorse.level}
                          </span>
                          <span className="text-[#86EFAC] shrink-0">
                            공+{assignedHorseBonuses.atkPct}% 방+{assignedHorseBonuses.defPct}%
                          </span>
                        </button>
                      ) : (
                        <div className="rounded bg-[#140E0A] border border-[#3C2D20] px-2 py-1 text-[10px] flex items-center justify-between gap-1">
                          <span className="text-[#9E8B74]">마구간 배속 군마 없음 (치소 경영에서 배속)</span>
                        </div>
                      )}
                    </div>

                    {/* 4. 신기 (병종 · 깃발 · 서책 · 도작) */}
                    <div
                      data-testid="treasure-cat-relic"
                      className="rounded-lg border border-[#588F68]/70 bg-[#131C16] p-2.5 space-y-2"
                    >
                      <div className="flex items-center justify-between text-[11px] font-extrabold text-[#86EFAC] border-b border-[#2C4534] pb-1">
                        <span>신기 (병종 · 깃발 · 서책 · 도작)</span>
                        {onOpenTroopHall && (
                          <button
                            type="button"
                            onClick={onOpenTroopHall}
                            className="text-[10px] text-[#F5D689] hover:underline cursor-pointer"
                          >
                            병종·신기 Hall →
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 place-items-center">
                        <button
                          type="button"
                          data-testid="hero-troop-equip-section"
                          onClick={() => setShowTroopManageModal(true)}
                          className="group flex flex-col items-center gap-1 cursor-pointer w-full"
                        >
                          <div className="relative w-14 h-14 rounded-sm overflow-hidden border-2 bg-[#1F150E]" style={{ borderColor: assignedSpecialReg ? '#55B985' : '#8F7043' }}>
                            {troopSlotImgSrc ? (
                              <SmartImg src={troopSlotImgSrc} alt={cls.name} className="w-full h-full object-cover object-top" />
                            ) : (
                              <SlotSilhouetteIcon slot="TROOP" />
                            )}
                            <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/80 text-[8.5px] font-bold text-[#EDE0C8]">
                              병종({unlockedSpecialRegimentsCount})
                            </span>
                          </div>
                          <span className="text-[10px] font-bold text-[#9CF2C1] truncate w-full text-center">
                            {assignedSpecialReg ? assignedSpecialReg.def.name : cls.name}
                          </span>
                        </button>

                        <button
                          type="button"
                          data-testid="hero-flag-equip-section"
                          onClick={() => setShowFlagManageModal(true)}
                          className="group flex flex-col items-center gap-1 cursor-pointer w-full"
                        >
                          <div className="relative w-14 h-14 rounded-sm overflow-hidden border bg-[#1B140F] flex items-center justify-center" style={{ borderColor: assignedStrategicFlag ? '#D4A853' : '#68523D' }}>
                            {assignedStrategicFlag ? (
                              <SmartImg src={assignedStrategicFlag.def.imageUrl} alt={assignedStrategicFlag.def.name} className="w-full h-full object-cover" />
                            ) : (
                              <Flag className="w-6 h-6 text-[#A8967E]" />
                            )}
                            <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/80 text-[8.5px] font-bold text-[#EDE0C8]">
                              깃발({unlockedStrategicFlagsCount})
                            </span>
                          </div>
                          <span className="text-[10px] font-bold text-[#F5D689] truncate w-full text-center">
                            {assignedStrategicFlag ? assignedStrategicFlag.def.name : '깃발 미착용'}
                          </span>
                        </button>

                        <button
                          type="button"
                          data-testid="hero-war-art-slot-btn"
                          onClick={() => setShowWarArtManageModal(true)}
                          className="group flex flex-col items-center gap-1 cursor-pointer w-full"
                        >
                          <div className="relative w-14 h-14 rounded-sm overflow-hidden border bg-[#14201A] flex items-center justify-center" style={{ borderColor: assignedWarArt ? '#6AD19E' : '#4B392A' }}>
                            {assignedWarArt ? (
                              <SmartImg src={assignedWarArt.def.imageUrl} alt={assignedWarArt.def.name} className="w-full h-full object-cover" />
                            ) : (
                              <BookOpen className="w-6 h-6 text-[#8C7B65]" />
                            )}
                            <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/80 text-[8.5px] font-bold text-[#EDE0C8]">
                              서책
                            </span>
                          </div>
                          <span className="text-[10px] font-bold text-[#9CF2C1] truncate w-full text-center">
                            {assignedWarArt ? assignedWarArt.def.name : '서책 미전수'}
                          </span>
                        </button>

                        <button
                          type="button"
                          data-testid="hero-command-seal-slot-btn"
                          onClick={() => setShowCommandSealManageModal(true)}
                          className="group flex flex-col items-center gap-1 cursor-pointer w-full"
                        >
                          <div className="relative w-14 h-14 rounded-sm overflow-hidden border bg-[#221A10] flex items-center justify-center" style={{ borderColor: assignedCommandSeal ? '#E5BC66' : '#4B392A' }}>
                            {assignedCommandSeal ? (
                              <SmartImg src={assignedCommandSeal.def.imageUrl} alt={assignedCommandSeal.def.name} className="w-full h-full object-cover" />
                            ) : (
                              <Crown className="w-6 h-6 text-[#8C7B65]" />
                            )}
                            <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/80 text-[8.5px] font-bold text-[#EDE0C8]">
                              도작
                            </span>
                          </div>
                          <span className="text-[10px] font-bold text-[#F7DC94] truncate w-full text-center">
                            {assignedCommandSeal ? assignedCommandSeal.def.name : '도작 미패용'}
                          </span>
                        </button>
                      </div>
                      <div className="rounded bg-[#0F1712] border border-[#2C4534] px-2 py-1 text-[10px] font-mono-num text-[#9CF2C1]">
                        {legionResonance.tier > 0
                          ? `사대신기 공명 발동: 공/책 +${legionResonance.bonuses.atkPct}% · 방/병력 +${legionResonance.bonuses.defPct}% · 개전SP +${legionResonance.bonuses.startSp}`
                          : '병종·깃발·서책·도작 중 2종 이상 장착 시 사대신기 공명 발동'}
                      </div>
                    </div>
                  </div>

                  {/* Equipment Set Resonance (장비 세트 공명) */}
                  <div
                    data-testid="hero-equipment-set-resonance"
                    className="shrink-0 rounded-md border border-[#5B452C] bg-[#16110B]/95 px-2.5 py-2 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-[#F5D689]">
                        장비 세트 공명 ({equipSetEval.activeSets.length}종 발동)
                      </span>
                      <span className="text-[10px] text-[#B8A58C]">
                        동일 세트 2/3/4점 장착 시 추가 전투 공명 발동
                      </span>
                    </div>
                    <div className="grid grid-cols-1 @lg:grid-cols-3 gap-1.5">
                      {equipSetEval.entries.map((entry) => {
                        const isActive = entry.activeTiers.length > 0;
                        const activeLabel = entry.activeTiers[entry.activeTiers.length - 1]?.label;
                        return (
                          <button
                            key={entry.def.id}
                            type="button"
                            onClick={() =>
                              inspectGeneric({
                                title: `[${entry.def.hanja}] ${entry.def.name} 세트`,
                                badge: `보유 장착 ${entry.equippedCount}점`,
                                accentColor: entry.def.accentColor,
                                summary: entry.def.subtitle,
                                details: entry.def.tiers.map(
                                  (tier) =>
                                    `${tier.piecesRequired}점: ${tier.label}${entry.equippedCount >= tier.piecesRequired ? ' (발동 중)' : ''}`
                                ),
                              })
                            }
                            className={`text-left rounded border px-2 py-1.5 text-[10px] space-y-0.5 cursor-pointer transition-colors ${
                              isActive
                                ? 'bg-[#251A10] border-[#D4A853]/80 hover:border-[#F5D689]'
                                : 'bg-[#120E0A] border-[#33271B] hover:border-[#7E633B]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className="font-extrabold truncate"
                                style={{ color: isActive ? entry.def.accentColor : '#C7B8A2' }}
                              >
                                [{entry.def.hanja}] {entry.def.name}
                              </span>
                              <span className="font-mono-num font-bold text-[#F5DEB0] shrink-0">
                                {entry.equippedCount}점
                              </span>
                            </div>
                            <div className="text-[9.5px] text-[#9E8B74] truncate">
                              {isActive
                                ? `발동 중: ${activeLabel}`
                                : `다음 단계: ${entry.nextTier?.piecesRequired ?? 2}점 필요`}
                            </div>
                          </button>
                        );
                      })}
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
                            상단 분류별 슬롯을 눌러 장비·악세사리·탈것·신기를 장착하거나 [일괄 최적 장착]을 누르세요.
                          </span>
                        )}
                      </div>
                    </div>

                    {activeTreasureSkillButtons.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#34271D]">
                        <span className="text-[10px] font-bold text-[#C8B290] shrink-0">
                          보물 스킬:
                        </span>
                        {activeTreasureSkillButtons.map((skBtn) => {
                          const isTrainingShared = skBtn.skillId.startsWith('tg_');
                          return (
                            <button
                              key={skBtn.key}
                              type="button"
                              onClick={() =>
                                setTreasureSkillState({
                                  template: skBtn.template,
                                  skillId: skBtn.skillId,
                                })
                              }
                              className={`px-2 py-0.5 rounded text-[10px] font-extrabold text-[#F5FFF7] border hover:brightness-110 cursor-pointer ${
                                isTrainingShared ? 'border-[#5CA6E6]' : 'border-[#4FA872]'
                              }`}
                              style={{
                                background: isTrainingShared
                                  ? 'linear-gradient(180deg, #275885 0%, #173859 100%)'
                                  : 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                              }}
                            >
                              {skBtn.name}
                              {isTrainingShared ? ' · 연무' : ''}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* TAB 3: 명장 전용 시스템 */}
            {resolvedActiveTab === 'MASTER' && masterEligible && (
              <div data-testid="master-ui-panel" className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
                {/* Top Sub-tabs ('명장 스킬' | '등급' | '보물' | '전용무기') + Book Count + '초기화' */}
                <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#5C4532]">
                  <div className="flex items-center gap-1 p-0.5 rounded bg-[#18120D] border border-[#4B392A] flex-wrap">
                    {(
                      [
                        { id: 'SKILL', label: '명장 스킬' },
                        { id: 'RANK', label: '등급' },
                        { id: 'TREASURE', label: `보물 (${masterLoadout.equippedCount}/3)` },
                        { id: 'WEAPON', label: '전용무기' },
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
                        setMasterFeedback(onResetGongsunMaster(hero.id));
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
                      {masterMeta.name} Lv.{gongsunSkillLv}/{gongsunSkillCap}
                    </span>
                    <span className="text-[#8E7C68]">·</span>
                    <span className="text-[#E5BC66] font-bold">
                      전용 보물 {masterLoadout.equippedCount}/3 ({masterLoadout.resonanceLabel})
                    </span>
                    <span className="text-[#8E7C68]">·</span>
                    <span className="text-[#F5C451] font-bold">
                      명장 증표 {heroEmblemSummary?.equippedDefs.length ?? 0}/{MAX_MASTER_EMBLEMS_PER_HERO}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    {onOpenSpecialTroopHall && (
                      <button
                        type="button"
                        onClick={onOpenSpecialTroopHall}
                        className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#FFE28F] hover:underline cursor-pointer"
                      >
                        <Award className="w-3 h-3" />
                        <span>증표 관리 →</span>
                      </button>
                    )}
                    {onOpenCitadelCraft && (
                      <button
                        type="button"
                        onClick={onOpenCitadelCraft}
                        className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#F5D689] hover:underline cursor-pointer"
                      >
                        <Hammer className="w-3 h-3" />
                        <span>치소 보물 공방 (투자 Lv.{citadelMasterForgeInvestment}) →</span>
                      </button>
                    )}
                  </div>
                </div>

                {heroEmblemSummary && heroEmblemSummary.equippedDefs.length > 0 && (
                  <div className="shrink-0 px-2.5 py-1 rounded border border-[#73572C] bg-[#1F160D] flex flex-wrap items-center gap-1.5 text-[10.5px]">
                    <span className="font-bold text-[#F5C451]">장착 증표:</span>
                    {heroEmblemSummary.equippedDefs.map(({ def, level }) => (
                      <button
                        key={def.id}
                        type="button"
                        onClick={() => inspectEmblem(def.id)}
                        className="px-1.5 py-0.5 rounded border border-[#8E6D3B] hover:border-[#F5D689] bg-[#2B1E10] text-[#FFF1C7] font-mono-num cursor-pointer transition-colors"
                      >
                        {def.name} Lv.{level}
                      </button>
                    ))}
                  </div>
                )}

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
                            {masterMeta.name} Lv.{gongsunSkillLv}
                          </span>
                          <span className="text-xs font-mono-num text-[#B7A68F]">/ {gongsunSkillCap}</span>
                          <span className="text-[#D4A853] text-[10px]">◆</span>
                        </div>
                        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#9A7A49] to-[#D4A853]" />
                      </div>

                      {/* Skill Description Card */}
                      <div className="p-3.5 rounded-lg border border-[#5B4532] bg-[#18120D]/90 space-y-2 text-center">
                        <div className="text-xs font-semibold text-[#A89680]">
                          (분노치 소모: {masterMeta.spCost})
                        </div>
                        <p className="text-xs @2xl:text-[13px] text-[#EDE1CB] leading-relaxed">
                          {hero.id === 'zhangliang' ? (
                            <>
                              3칸 내 타깃 주변 2칸 내 적군에게 태평 도술을 내려치고 아군에게 [황건적의 난] 부상 병력 환원 버프를 발동합니다(비적응 지형{' '}
                              <span className="font-mono-num font-bold text-[#4BE07A]">
                                {gongsunSkillDef.nonAdaptivePct.toFixed(1)}%
                              </span>
                              /적응 지형{' '}
                              <span className="font-mono-num font-bold text-[#4BE07A]">
                                {gongsunSkillDef.adaptivePct.toFixed(1)}%
                              </span>
                              ).
                            </>
                          ) : hero.id === 'guojia' ? (
                            <>
                              전장에서 적 밀집(3인+)·전열 붕괴(방어취약 2인+)·사기 저하(2인+) 중 1개 이상 조건 충족 시 플레이어가 직접 활성화하는 조건부 광역 책략입니다. 3칸 내 타깃 주변 2칸에 수계 피해를 가하고 방어 버프 해제·사기 저하·둔화·제한적 혼란을 부여합니다(비적응 지형{' '}
                              <span className="font-mono-num font-bold text-[#4BE07A]">
                                {gongsunSkillDef.nonAdaptivePct.toFixed(1)}%
                              </span>
                              /적응 지형{' '}
                              <span className="font-mono-num font-bold text-[#4BE07A]">
                                {gongsunSkillDef.adaptivePct.toFixed(1)}%
                              </span>
                              ).
                            </>
                          ) : hero.id === 'suyeonhwa' ? (
                            <>
                              2칸 사거리 내 적진 반경 2칸을 화염 연화 창무로 휩쓸어 광역 물리 피해와 2턴 [화상]·[사기 저하]를 부여하고 등급 승급에 따라 버프 해제·자가 회복·2차 회선참·아군 사기 전파를 발동합니다(비적응 지형{' '}
                              <span className="font-mono-num font-bold text-[#4BE07A]">
                                {gongsunSkillDef.nonAdaptivePct.toFixed(1)}%
                              </span>
                              /적응 지형{' '}
                              <span className="font-mono-num font-bold text-[#4BE07A]">
                                {gongsunSkillDef.adaptivePct.toFixed(1)}%
                              </span>
                              ).
                            </>
                          ) : (
                            <>
                              3칸 내 타깃에 시전하며 타깃 주변 2칸 내 적군에게 근접 공격(비적응 지형{' '}
                              <span className="font-mono-num font-bold text-[#4BE07A]">
                                {gongsunSkillDef.nonAdaptivePct.toFixed(1)}%
                              </span>
                              /적응 지형{' '}
                              <span className="font-mono-num font-bold text-[#4BE07A]">
                                {gongsunSkillDef.adaptivePct.toFixed(1)}%
                              </span>
                              )을 발동합니다.
                            </>
                          )}
                        </p>
                        {gongsunSkillLv >= gongsunSkillCap && gongsunRank < GONGSUNZAN_MAX_RANK && (
                          <p className="text-[11px] font-semibold text-[#F5B041]">
                            현재 등급 레벨 상한(LV.{gongsunSkillCap}) 도달 — [등급] 승급 시 상한 확장
                          </p>
                        )}
                        {hero.id === 'guojia' && (
                          <div
                            className={`mt-2 p-2 rounded border text-[11px] text-left ${
                              guojiaRejuv.active
                                ? 'border-[#38BDF8] bg-[#0E263A] text-[#BAE6FD]'
                                : 'border-[#35526B] bg-[#0D1722] text-[#B7CCE0]'
                            }`}
                          >
                            <div className="font-extrabold flex items-center justify-between gap-2">
                              <span>회춘 비전 · 봉효 천기군 + 회춘천기비록</span>
                              <span className={guojiaRejuv.active ? 'text-[#7DD3FC]' : 'text-[#94A3B8]'}>
                                {guojiaRejuv.active ? '각성 발동 중' : '미각성'}
                              </span>
                            </div>
                            <div className="text-[10.5px] opacity-90 mt-0.5">
                              {guojiaRejuv.active
                                ? '젊은 시절 초상화 적용 · 책략 +15% · 치명 +8% · 이동 +1 · 개전 SP +12 · 천기예단 피해 +15%'
                                : `조건: 봉효 천기군 배속(${guojiaRejuv.hasRegiment ? '완료' : '미배속'}) + 회춘천기비록 장착(${guojiaRejuv.hasEquippedRelic ? '완료' : '미장착'})`}
                            </div>
                          </div>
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
                            setMasterFeedback(onUpgradeGongsunSkill('ONE', hero.id));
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
                            setMasterFeedback(onUpgradeGongsunSkill('FAST', hero.id));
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
                                  src={heroPortraitSrc}
                                  name={tpl.name}
                                  element={tpl.element}
                                  promotionTier={promoTier}
                                  gongsunMasterRank={gongsunRank}
                                  size="xs"
                                  onClick={() => inspectHero(hero.id)}
                                />
                                <div className="text-[10px] font-bold text-[#F3DFB1]">{tpl.name}</div>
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
                          {tpl.name} 적 2성 (8/8단계 · 스킬 상한 LV.90) 최고 등급에 도달했습니다.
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
                          <span>{masterBaseTrait.description}</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#1A2F20] text-[#4BE07A] text-[10px] font-bold shrink-0">
                            기본 활성
                          </span>
                        </div>

                        {masterRanks.map((rk) => {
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
                                setMasterFeedback(onPromoteGongsunRank(hero.id));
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
                          합산: 공 +{masterLoadout.totals.atk} · 책 +{masterLoadout.totals.mag} · 방 +{masterLoadout.totals.def} · 병력 +{masterLoadout.totals.hp} · 치명 +{masterLoadout.totals.crit + masterLoadout.resonanceBonuses.critBonus}% · 관통 +{masterLoadout.totals.defPiercePct}% · 경감 +{masterLoadout.totals.dmgTakenReductionPct}% · 개전SP +{masterLoadout.totals.startSp} · {masterMeta.name} +{masterLoadout.totals.specialSkillPct}%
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
                            <span>치소 보물 공방 이동</span>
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
                            <button
                              key={mat.id}
                              type="button"
                              onClick={() =>
                                inspectGeneric({
                                  title: mat.name,
                                  badge: '명장 전용 보물 재료',
                                  accentColor: matColor,
                                  summary: mat.description,
                                  details: [`보유 수량: ${masterTreasureMaterials[mat.id] ?? 0}개`, `등급: ${mat.rarity}`],
                                  sourceText: mat.sourceDesc,
                                })
                              }
                              className="cursor-pointer hover:underline"
                              style={{ color: matColor }}
                            >
                              {mat.name} <strong>{masterTreasureMaterials[mat.id] ?? 0}</strong>
                            </button>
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
                                  <button
                                    type="button"
                                    onClick={() => inspectMasterTreasure(equippedItem, slotDef.slotId)}
                                    className="w-11 h-11 rounded border border-[#8E734E] hover:border-[#F5D689] bg-[#140F0A]/90 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                                    title={`${equippedItem ? equippedItem.name : slotDef.name} 상세 정보`}
                                  >
                                    {iconNode}
                                  </button>
                                  <div className="min-w-0">
                                    <div className="text-[10px] text-[#A89378] font-semibold">
                                      {previewInfo?.categoryLabel ?? '명장 전용 보물'}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => inspectMasterTreasure(equippedItem, slotDef.slotId)}
                                      className="text-sm font-black text-[#F5E6C8] hover:text-[#FFF1CF] flex items-center gap-1.5 cursor-pointer text-left"
                                    >
                                      <span>{slotDef.name}</span>
                                      <span className="text-[11px] font-normal text-[#B89F7D]">
                                        ({slotDef.hanja})
                                      </span>
                                    </button>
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
                                <button
                                  type="button"
                                  onClick={() => inspectMasterTreasure(equippedItem, slotDef.slotId)}
                                  className="w-full text-left p-2 rounded border border-[#5D8C6A]/65 hover:border-[#8CF0B8] bg-[#122017] text-[10.5px] font-mono-num text-[#8CF0B8] space-y-0.5 cursor-pointer transition-colors"
                                >
                                  <div className="font-bold text-[#FAF0DC]">
                                    장착: {equippedItem.name} {equippedItem.enhancementLevel > 0 ? `+${equippedItem.enhancementLevel}` : ''}
                                  </div>
                                  <div>
                                    공 +{equippedStats.atk} · 책 +{equippedStats.mag} · 방 +{equippedStats.def} · 병력 +{equippedStats.hp}
                                  </div>
                                  <div>
                                    치명 +{equippedStats.crit}% · 관통 +{equippedStats.defPiercePct}% · 경감 +{equippedStats.dmgTakenReductionPct}% · 개전SP +{equippedStats.startSp} · {masterMeta.name} +{equippedStats.specialSkillPct}%
                                  </div>
                                </button>
                              ) : (
                                <div className="p-2 rounded border border-[#423224] bg-[#140F0B]/80 text-[10px] text-[#A89882] leading-snug">
                                  <span className="font-bold text-[#E5C687] block mb-0.5">
                                    치소 공방 제작 전용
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
                                  치소 공방에서 {slotDef.name} 제작 →
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {masterSubView === 'WEAPON' && (() => {
                  const exclusiveWeaponTpl = Object.values(ITEM_TEMPLATES).find(
                    (it) => it.slot === 'WEAPON' && it.masterUiOnly && it.exclusiveHeroId === hero.id
                  );
                  const ownedExclusiveWeapons = exclusiveWeaponTpl
                    ? inventory.filter((i) => i.templateId === exclusiveWeaponTpl.id)
                    : [];
                  const curEquippedWeaponId = hero.equippedItems.WEAPON;
                  const curEquippedWeaponInst = curEquippedWeaponId
                    ? inventoryById.get(curEquippedWeaponId)
                    : undefined;
                  const isExclusiveEquipped = Boolean(
                    exclusiveWeaponTpl &&
                      curEquippedWeaponInst &&
                      curEquippedWeaponInst.templateId === exclusiveWeaponTpl.id
                  );

                  if (!exclusiveWeaponTpl) {
                    return (
                      <div
                        data-testid="master-weapon-empty-panel"
                        className="flex-1 min-h-0 overflow-y-auto pr-1 flex flex-col gap-3"
                      >
                        <div className="p-4 rounded-lg border border-[#5D492E] bg-[#16100B] space-y-2">
                          <div className="flex items-center gap-2 text-sm font-extrabold text-[#F5D689]">
                            <Swords className="w-4 h-4 text-[#E5BC66]" />
                            <span>{tpl.name} 명장 전용 무구 안내</span>
                          </div>
                          <p className="text-xs text-[#CBBAA0] leading-relaxed">
                            제작 전용 명장 전용무기 슬롯은 창병·기창 명장(공손찬·소연화)에게 배정되어 있습니다.{' '}
                            {tpl.name} 장수는 [보물] 탭의 명장 삼보 공명과 전용 병종·명장 보물·전속 책략을 중심으로 운용합니다.
                          </p>
                          <div className="flex flex-wrap gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setMasterSubView('TREASURE')}
                              className="px-3 py-1.5 rounded border border-[#D4A853] bg-[#2D2111] hover:bg-[#3B2B17] text-xs font-bold text-[#F5D689] cursor-pointer"
                            >
                              명장 보물 탭으로 이동
                            </button>
                            {onOpenCitadelCraft && (
                              <button
                                type="button"
                                onClick={onOpenCitadelCraft}
                                className="px-3 py-1.5 rounded border border-[#7E633B] bg-[#241B14] hover:bg-[#34261B] text-xs font-bold text-[#F3DFB1] cursor-pointer"
                              >
                                치소 공방 바로가기 →
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  }

                  const baseStats = getItemStatsWithUpgrade(exclusiveWeaponTpl.id, 0);

                  return (
                    <div
                      data-testid="master-weapon-panel"
                      className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-3"
                    >
                      <div className="p-3 rounded-lg border-2 border-[#E5BC66]/80 bg-gradient-to-br from-[#23180F] via-[#17110B] to-[#110D08] space-y-2.5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => setTreasureDetailTpl(exclusiveWeaponTpl)}
                              className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                            >
                              <ItemArt
                                src={exclusiveWeaponTpl.imageUrl}
                                slot="WEAPON"
                                weaponType={exclusiveWeaponTpl.weaponType}
                                name={exclusiveWeaponTpl.name}
                                rarity={exclusiveWeaponTpl.rarity}
                                size="md"
                              />
                            </button>
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className="text-sm font-black"
                                  style={{ color: RARITY_COLORS[exclusiveWeaponTpl.rarity] }}
                                >
                                  {exclusiveWeaponTpl.name}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-[#4D1D14] border border-[#FF7D5F]/70 text-[10px] font-bold text-[#FFD5C8]">
                                  제작 전용 · {tpl.name} 명장 UI 전용
                                </span>
                                {isExclusiveEquipped && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#183322] border border-[#4FA872] text-[10px] font-bold text-[#8CF0B8]">
                                    장착 중
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-[#CBBAA0] leading-relaxed">
                                {exclusiveWeaponTpl.description}
                              </p>
                              <div className="flex flex-wrap gap-1 text-[10px] font-mono-num text-[#EFE2C6]">
                                {Object.entries(baseStats).map(([k, v]) => (
                                  <span key={k} className="px-1.5 py-0.5 rounded bg-black/40 border border-white/10">
                                    {TREASURE_STAT_LABEL_KO[k] ?? k.toUpperCase()}+{v}
                                    {k === 'crit' ? '%' : ''}
                                  </span>
                                ))}
                              </div>
                              {exclusiveWeaponTpl.specialEffect && (
                                <div className="text-[10.5px] font-semibold text-[#8CF0B8]">
                                  고유 효과: {exclusiveWeaponTpl.specialEffect}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col gap-1.5 shrink-0">
                            {onOpenCitadelCraft && (
                              <button
                                type="button"
                                onClick={onOpenCitadelCraft}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#D4A853] bg-[#2D2111] hover:bg-[#3B2B17] text-[11px] font-bold text-[#F5D689] cursor-pointer"
                              >
                                <Hammer className="w-3.5 h-3.5" />
                                <span>치소 제작 →</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setTreasureDetailTpl(exclusiveWeaponTpl)}
                              className="px-2.5 py-1 rounded border border-[#6E5333] bg-[#1F1711] hover:bg-[#2B2017] text-[11px] font-bold text-[#E6CE9E] cursor-pointer"
                            >
                              무구 상세
                            </button>
                          </div>
                        </div>

                        {exclusiveWeaponTpl.treasureSkills && exclusiveWeaponTpl.treasureSkills.length > 0 && (
                          <div className="pt-1 border-t border-[#4B392A] flex flex-wrap items-center gap-1.5">
                            <span className="text-[10.5px] font-bold text-[#D4A853]">전용 무구 스킬:</span>
                            {exclusiveWeaponTpl.treasureSkills.map((sk) => (
                              <button
                                key={sk.id}
                                type="button"
                                onClick={() =>
                                  setTreasureSkillState({ template: exclusiveWeaponTpl, skillId: sk.id })
                                }
                                className="px-2 py-0.5 rounded border border-[#4FA872] bg-gradient-to-b from-[#277346] to-[#194F30] hover:brightness-110 text-[10.5px] font-extrabold text-[#F5FFF7] cursor-pointer"
                              >
                                {sk.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="p-3 rounded-lg border border-[#4D3B28] bg-[#15100B] space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold text-[#E6CE9E]">
                          <span>보유 {exclusiveWeaponTpl.name} ({ownedExclusiveWeapons.length}자루)</span>
                          <span className="text-[10.5px] font-normal text-[#A8967E]">
                            일반 장비창에서는 장착할 수 없으며 명장 UI 안에서만 장착·제련됩니다.
                          </span>
                        </div>

                        {ownedExclusiveWeapons.length === 0 ? (
                          <div className="py-5 px-3 rounded border border-dashed border-[#5A442E] bg-[#110D09] text-center space-y-2">
                            <p className="text-xs text-[#BDA98B]">
                              아직 [{exclusiveWeaponTpl.name}]을(를) 제작하지 않았습니다. 치소 공방에서 제작 후 이곳에서 장착하세요.
                            </p>
                            {onOpenCitadelCraft && (
                              <button
                                type="button"
                                onClick={onOpenCitadelCraft}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-[#D4A853] bg-gradient-to-b from-[#7E5D30] to-[#563D1C] hover:brightness-110 text-xs font-extrabold text-[#FFF5DC] cursor-pointer"
                              >
                                <Hammer className="w-3.5 h-3.5" />
                                치소 공방에서 제작하기
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {ownedExclusiveWeapons.map((inst) => {
                              const upLv = inst.upgradeLevel ?? 0;
                              const curStats = getItemStatsWithUpgrade(exclusiveWeaponTpl.id, upLv);
                              const upCost = getItemUpgradeCost(exclusiveWeaponTpl.rarity, upLv);
                              const isEqHere = curEquippedWeaponId === inst.instanceId;
                              return (
                                <div
                                  key={inst.instanceId}
                                  data-testid={`master-weapon-inst-${inst.instanceId}`}
                                  className={`p-2.5 rounded-lg border flex flex-wrap items-center justify-between gap-2 ${
                                    isEqHere
                                      ? 'border-[#D4A853] bg-[#281D11]'
                                      : 'border-[#4B392A] bg-[#19130D]'
                                  }`}
                                >
                                  <div className="space-y-1 min-w-0 flex-1">
                                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#FAF0DC]">
                                      <span>
                                        {exclusiveWeaponTpl.name} {upLv > 0 ? `+${upLv}` : ''}
                                      </span>
                                      {isEqHere && (
                                        <span className="px-1.5 py-0.5 rounded bg-[#183322] border border-[#4FA872] text-[10px] text-[#8CF0B8]">
                                          장착 중
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex flex-wrap gap-1 text-[10px] font-mono-num text-[#C8B79E]">
                                      {Object.entries(curStats).map(([k, v]) => (
                                        <span key={k} className="px-1 py-0.5 rounded bg-black/35 border border-white/10">
                                          {TREASURE_STAT_LABEL_KO[k] ?? k.toUpperCase()}+{v}
                                          {k === 'crit' ? '%' : ''}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      data-testid={`master-weapon-equip-${inst.instanceId}`}
                                      onClick={() => {
                                        onEquipItem(
                                          hero.id,
                                          'WEAPON',
                                          isEqHere ? undefined : inst.instanceId
                                        );
                                        setMasterFeedback(
                                          isEqHere
                                            ? `${exclusiveWeaponTpl.name} 장착을 해제했습니다.`
                                            : `${tpl.name}에게 ${exclusiveWeaponTpl.name}을(를) 장착했습니다!`
                                        );
                                      }}
                                      className={`px-3 py-1 rounded border text-[11px] font-extrabold cursor-pointer ${
                                        isEqHere
                                          ? 'border-[#8D4B46] bg-[#361C1B] text-[#F5ACA3]'
                                          : 'border-[#58916C] bg-[#173021] text-[#9CF2C1]'
                                      }`}
                                    >
                                      {isEqHere ? '해제' : '명장 장착'}
                                    </button>
                                    {onUpgradeItem && upCost ? (
                                      <button
                                        type="button"
                                        disabled={
                                          gold < upCost.gold ||
                                          stones < upCost.stones ||
                                          iron < upCost.iron
                                        }
                                        onClick={() =>
                                          setMasterFeedback(onUpgradeItem(inst.instanceId).message)
                                        }
                                        className={`px-2.5 py-1 rounded border text-[10.5px] font-bold whitespace-nowrap ${
                                          gold >= upCost.gold &&
                                          stones >= upCost.stones &&
                                          iron >= upCost.iron
                                            ? 'border-[#D4A853] bg-[#302312] text-[#F5D689] cursor-pointer hover:brightness-110'
                                            : 'border-[#332B23] bg-[#1B1510] text-[#726455] cursor-not-allowed'
                                        }`}
                                      >
                                        제련 +{upLv + 1} ({upCost.gold}은·{upCost.stones}석·{upCost.iron}철)
                                      </button>
                                    ) : upLv >= MAX_ITEM_UPGRADE_LEVEL ? (
                                      <span className="px-2 py-0.5 rounded border border-[#5D4927] bg-[#211A10] text-[10px] font-bold text-[#F5B041]">
                                        +10 극강
                                      </span>
                                    ) : null}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* TAB 4: 병서 EXP 수련 UI (경험치 전용) */}
            {resolvedActiveTab === 'BOOK' && (
              <div data-testid="hero-book-ui-panel" className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
                <div className="relative overflow-hidden shrink-0 rounded-lg border border-[#7E5D36] bg-[#1A130C] p-2.5 space-y-1.5">
                  <img
                    src={BACKDROP_IMPERIAL_SCROLL}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25"
                  />
                  <div className="relative z-10 flex items-center justify-between gap-2 text-xs font-bold text-[#F5E0B5]">
                    <span className="flex items-center gap-1.5">
                      <Scroll className="w-3.5 h-3.5 text-[#D4A853]" />
                      병서 경험치 수련 (속성 전용 성장)
                    </span>
                    <span className="font-mono-num text-[#75D488] tabular-nums">
                      {bookExpCur.toLocaleString()} / {BOOK_EXP_PER_GAIN.toLocaleString()} EXP
                    </span>
                  </div>

                  <div className="relative z-10 text-[11px] font-mono-num font-bold text-[#E6BF6B] flex flex-wrap gap-x-3 gap-y-0.5">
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
                  <div className="p-2.5 rounded-lg border-2 border-[#9E7C48]/75 bg-gradient-to-br from-[#281E14] via-[#1F1710] to-[#17110C] space-y-2">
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
                    <div className="h-2 w-full rounded bg-[#110C08] border border-[#4E3B29] overflow-hidden">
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
                    <div className="grid grid-cols-2 @xl:grid-cols-4 gap-2 pt-0.5">
                      {(['LOW', 'MID', 'HIGH', 'LEGEND'] as MilitaryBookGrade[]).map((grade) => {
                        const def = MILITARY_BOOK_DROPS[grade];
                        const count = droppedMilitaryBooks[grade] ?? 0;
                        const canUse = count > 0 && Boolean(onConsumeMilitaryBook);
                        const bookRarity =
                          grade === 'LEGEND'
                            ? 'LEGENDARY'
                            : grade === 'HIGH'
                            ? 'EPIC'
                            : grade === 'MID'
                            ? 'RARE'
                            : 'COMMON';
                        return (
                          <div
                            key={grade}
                            className={`rounded-lg border-2 flex flex-col justify-between overflow-hidden ${
                              count > 0
                                ? 'bg-[#1D150F]'
                                : 'bg-[#15100C] opacity-70'
                            }`}
                            style={{ borderColor: count > 0 ? `${def.color}88` : '#3B2C20' }}
                          >
                            <div
                              className="px-2 py-1 border-b border-black/45 flex items-center justify-between gap-1 text-[10.5px]"
                              style={{
                                background: `linear-gradient(135deg, ${def.color}2A 0%, #1C140E 100%)`,
                              }}
                            >
                              <span className="font-extrabold truncate" style={{ color: def.color }}>
                                {def.name}
                              </span>
                              <span className="font-mono-num font-black text-[#FFF1D0] shrink-0">
                                {count}권
                              </span>
                            </div>
                            <div className="p-2 space-y-1.5">
                              <div className="flex items-center gap-2">
                                <ItemArt
                                  src={SUPPLY_ART.book}
                                  name={def.name}
                                  rarity={bookRarity}
                                  size="xs"
                                  onClick={() =>
                                    inspectGeneric({
                                      title: def.name,
                                      badge: `병서 (${grade})`,
                                      imageUrl: SUPPLY_ART.book,
                                      accentColor: def.color,
                                      summary: `장수 병서 수련 시 경험치 +${def.expGain.toLocaleString()} EXP를 획득합니다.`,
                                      details: [
                                        `보유 수량: ${count}권`,
                                        '10,000 EXP 달성마다 통솔/무력/지력/민첩 중 랜덤 +1~2 상승',
                                      ],
                                    })
                                  }
                                  title={`${def.name} 상세 정보`}
                                />
                                <div className="text-[11px] font-mono-num font-extrabold text-[#75D488] tabular-nums">
                                  +{def.expGain.toLocaleString()} EXP
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={!canUse}
                                onClick={() => {
                                  if (!onConsumeMilitaryBook) return;
                                  const msg = onConsumeMilitaryBook(hero.id, grade);
                                  setBookFeedback(msg);
                                }}
                                className={`w-full py-1 rounded text-[10.5px] font-bold transition-colors ${
                                  canUse
                                    ? 'bg-[#C99C4A] hover:bg-[#E0B35E] text-[#1A120A] cursor-pointer'
                                    : 'bg-[#261D15] text-[#6E5C4B] cursor-not-allowed'
                                }`}
                              >
                                수련 사용
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-2 rounded border border-[#4B392A] bg-[#19120D] text-[10.5px] text-[#C8B8A0] space-y-1">
                    <div className="font-bold text-[#E6CE9E]">속성 육성 안내</div>
                    <p>
                      장수의 통솔·무력·지력·민첩 속성은 전장이나 대화로 오르지 않으며 오직 <strong>병서</strong> 수련으로만 상승합니다.
                      승급(D→S/EX)과 상위 병종 장착으로 최대 상한을 넓힐 수 있습니다.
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
            <div className={`shrink-0 ${compact ? 'pt-1' : 'pt-2'} border-t border-[#4B392A] flex justify-end`}>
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
                        compact ? 'py-1.5 px-1.5 text-xs' : 'py-2 px-2 text-xs @2xl:text-sm'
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
              const isMasterSkill = masterEligible && inspectedSkill.id === masterMeta.id;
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
                      <span className="px-1.5 py-0.5 rounded bg-[#221A13] border border-[#6E5333]/70 text-[#F5D689] text-[10.5px]">
                        획득: {details.acquisitionLabel}
                      </span>
                    </div>
                    <div className="font-mono-num text-[11px] text-[#C5B49C]">
                      {isMasterSkill
                        ? `분노치 ${masterMeta.spCost}${inspectedSkill.cooldown > 0 ? ` · 쿨 ${inspectedSkill.cooldown}T` : ''} · 사거리 3 · 범위 2칸 · 비적응 ${gongsunSkillDef.nonAdaptivePct.toFixed(1)}% / 적응 ${gongsunSkillDef.adaptivePct.toFixed(1)}%`
                        : inspectedSkill.isPassive
                        ? `전투 자동 지원 · 위력 ${Math.round(inspectedSkill.powerRatio * 100)}% (치명타 없음)`
                        : `기력 ${effSp} · 쿨 ${inspectedSkill.cooldown}T · 사거리 ${inspectedSkill.range}${
                            inspectedSkill.aoeRadius > 0 ? ` · 범위 ${inspectedSkill.aoeRadius}` : ' · 단일'
                          }${inspectedSkill.powerRatio > 0 ? ` · 위력 ${multPct}%` : ''}`}
                    </div>
                    <p className="text-[#E3DAC8] leading-relaxed">{inspectedSkill.description}</p>
                    {(details.statuses.length > 0 || details.extraNotes.length > 0) && (
                      <div className="flex flex-wrap items-center gap-1">
                        {details.statuses.map((st) => (
                          <span
                            key={st.key}
                            className="px-1.5 py-0.5 rounded bg-[#211811] border border-[#735432] text-[10.5px] font-semibold text-[#F6D68B]"
                          >
                            {st.target === 'SELF' ? '자신 ' : st.target === 'ALLY' ? '아군 ' : ''}
                            {st.label}
                            {st.turns ? ` ${st.turns}턴` : ''}
                            {st.chancePct ? ` (${st.chancePct}%)` : ''}
                          </span>
                        ))}
                        {details.extraNotes.map((note, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 rounded bg-[#15222D] border border-[#3E6385] text-[10.5px] text-[#9ED2FF]"
                          >
                            {note}
                          </span>
                        ))}
                      </div>
                    )}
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
                          장비 장착 전용 스킬 (장착 해제 시 자동 비활성 · 비서 습득 불가)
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
                          {tpl.name} 명장 스킬 강화로 이동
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
                출정 최대 20인 진형 배치 · 8대 진법 연마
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
                        {formationSlots.filter((s) => s.row === row).length}/10
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((lane) => {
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
                      <span className="text-[10px] text-[#A8967A] shrink-0">연무장 연마</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: '전기' Biography, Bonds & Synergies Modal */}
      {showBioModal && (() => {
        const chronicle = getCharacterChronicle(hero.id);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 @xl:p-4">
            <div className="w-full max-w-2xl max-h-[92%] flex flex-col rounded-lg bg-[#271D15] border-2 border-[#8F7043] shadow-2xl overflow-hidden">
              <div className="shrink-0 px-4 py-2.5 bg-[#36281C] border-b border-[#6E5333] flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#F3DFB1] flex items-center gap-1.5 truncate">
                  <Scroll className="w-4 h-4 text-[#D4A853] shrink-0" />
                  <span className="truncate">
                    {tpl.name} · 전기 및 인연 ({tpl.title} · 자 {tpl.courtesyName})
                  </span>
                </h3>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setShowBioModal(false);
                      inspectHero(hero.id);
                    }}
                    className="px-2.5 py-1 rounded bg-[#4A3622] hover:bg-[#5E452C] border border-[#C89B4F] text-[11px] font-bold text-[#FFF3D4] cursor-pointer"
                  >
                    백과 상세 보기
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBioModal(false)}
                    className="text-[#C8B18B] hover:text-white cursor-pointer"
                    aria-label="닫기"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0 p-3 @xl:p-4 space-y-3 overflow-y-auto text-xs overscroll-contain">
                <div className="p-3 rounded border border-[#5B4532] bg-[#1C140F] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="italic text-[#F3DFB1]">“{tpl.quote}”</span>
                    {chronicle && (
                      <span className="px-2 py-0.5 rounded bg-[#2B2014] border border-[#C89B4F]/80 text-[10.5px] font-bold text-[#F5DFAD]">
                        {chronicle.historicalBadgeLabel}
                      </span>
                    )}
                  </div>
                  {chronicle && (
                    <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2 pt-1 border-t border-[#3F2F21] text-[11px]">
                      <div>
                        <span className="text-[#D4A853] font-bold">출신 · 가문: </span>
                        <span className="text-[#E6D6BC]">{chronicle.origin}</span>
                      </div>
                      <div>
                        <span className="text-[#D4A853] font-bold">활동 시기: </span>
                        <span className="text-[#E6D6BC]">{chronicle.eraSpan}</span>
                      </div>
                    </div>
                  )}
                </div>

                {chronicle ? (
                  <div className="p-3 rounded border border-[#5B4532] bg-[#1E150F] space-y-2">
                    <div className="font-bold text-[#F5D689]">{chronicle.summaryLead}</div>
                    {chronicle.paragraphs.map((p, idx) => (
                      <p key={idx} className="text-[#E4D8C3] leading-relaxed">
                        {p}
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#D8CBB8] leading-relaxed">{tpl.bio}</p>
                )}

                {chronicle && chronicle.anecdotes.length > 0 && (
                  <div className="p-3 rounded border border-[#4E3B29] bg-[#19120D] space-y-2">
                    <div className="font-bold text-[#8CE6B4]">주요 일화 · 명장면 ({chronicle.anecdotes.length})</div>
                    <div className="space-y-1.5">
                      {chronicle.anecdotes.map((anec, idx) => (
                        <div key={idx} className="p-2 rounded bg-[#120D09] border border-[#3F3022] space-y-0.5">
                          <div className="font-bold text-[#F5D689] text-[11.5px]">
                            {idx + 1}. {anec.title}
                          </div>
                          <p className="text-[11px] text-[#D7C8B0] leading-relaxed">{anec.summary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {chronicle && (
                  <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2">
                    <div className="p-2.5 rounded border border-[#6E5333] bg-[#21170F] space-y-1">
                      <div className="font-bold text-[#F5D689] text-[11px]">사서 · 병가 평전</div>
                      <p className="text-[11px] text-[#E6D6BC] leading-relaxed">{chronicle.historicalEval}</p>
                    </div>
                    <div className="p-2.5 rounded border border-[#355A44] bg-[#131D17] space-y-1">
                      <div className="font-bold text-[#8CE6B4] text-[11px]">전장 운용 포인트</div>
                      <p className="text-[11px] text-[#D2E8DA] leading-relaxed">{chronicle.tacticalRoleNote}</p>
                    </div>
                  </div>
                )}

                {masterEligible && (() => {
                  const bio = getMasterBiography(hero.id);
                  return (
                    <div className="p-3 rounded border border-[#8F7043]/80 bg-[#231910] space-y-1.5">
                      <div className="font-bold text-[#F5D689]">{bio.title}</div>
                      <div className="text-[11px] text-[#C8B8A0]">{bio.era}</div>
                      {bio.paragraphs.map((p, idx) => (
                        <p key={idx} className="text-[#E3DAC8] leading-relaxed">
                          {p}
                        </p>
                      ))}
                    </div>
                  );
                })()}

                {primaryRivalMeta && primaryRivalTpl && (
                  <button
                    type="button"
                    onClick={() => inspectHero(primaryRivalTpl.id)}
                    className="w-full text-left p-3 rounded border border-[#E05A47]/50 hover:border-[#E05A47] bg-[#231814] space-y-1 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between font-bold text-[#E8C987]">
                      <span>지정 숙적: {primaryRivalTpl.name} ({primaryRivalMeta.title})</span>
                      <span className={roster[primaryRivalTpl.id] ? 'text-[#65D16E]' : 'text-[#8E7C68]'}>
                        {roster[primaryRivalTpl.id] ? '미출정 상시 발동' : '미보유'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#C5B6A2]">{primaryRivalMeta.offFieldFlavor}</p>
                  </button>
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
                          <button
                            key={b.pairKey}
                            type="button"
                            onClick={() => inspectHero(other.id)}
                            className="text-left p-2.5 rounded border border-[#4B392A] hover:border-[#D4A853] bg-[#211812] cursor-pointer transition-colors"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-[#F5E8CE]">
                                {other.name} · {b.title}
                              </span>
                              <span className="font-mono-num text-[#E5BC66]">Lv.{b.level}</span>
                            </div>
                            <p className="text-[11px] text-[#B7A68F] mt-1">{b.bonusLabel}</p>
                          </button>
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
        );
      })()}

      {equippingSlot && (() => {
        const slotMeta = ALL_TREASURE_SLOT_METAS.find((m) => m.slot === equippingSlot);
        if (!slotMeta) return null;
        const eqInstId = hero.equippedItems[equippingSlot];
        const eqInst = eqInstId ? inventoryById.get(eqInstId) : undefined;
        const eqTpl = eqInst ? ITEM_TEMPLATES[eqInst.templateId] : undefined;
        const eqUpLv = eqInst?.upgradeLevel ?? 0;
        const eqStats = eqTpl ? getItemStatsWithUpgrade(eqTpl.id, eqUpLv) : null;
        const eqUpgradeCost = eqTpl && eqTpl.slot !== 'TROOP' ? getItemUpgradeCost(eqTpl.rarity, eqUpLv) : null;
        const ownedSlotItems = inventoryBySlot.get(equippingSlot) ?? [];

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
                              {eqTpl.treasureSkills.map((sk) => {
                                const isTrainingShared = sk.id.startsWith('tg_');
                                return (
                                  <button
                                    key={sk.id}
                                    type="button"
                                    onClick={() =>
                                      setTreasureSkillState({ template: eqTpl, skillId: sk.id })
                                    }
                                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold text-[#F5FFF7] border hover:brightness-110 cursor-pointer ${
                                      isTrainingShared ? 'border-[#5CA6E6]' : 'border-[#4FA872]'
                                    }`}
                                    style={{
                                      background: isTrainingShared
                                        ? 'linear-gradient(180deg, #275885 0%, #173859 100%)'
                                        : 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                                    }}
                                  >
                                    {sk.name}
                                    {isTrainingShared ? ' · 연무' : ''}
                                  </button>
                                );
                              })}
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
                  {equippingSlot === 'WEAPON' && masterEligible && (
                    <div className="px-2.5 py-1.5 rounded border border-[#7E613B] bg-[#211810] text-[10.5px] text-[#F5D689]">
                      명장 전용 제작 무구(백마은룡창·청련비화창)는 [명장 UI &gt; 전용무기] 탭에서 장착·제련합니다.
                    </div>
                  )}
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
                                    {sTpl.treasureSkills.map((sk) => {
                                      const isTrainingShared = sk.id.startsWith('tg_');
                                      return (
                                        <button
                                          key={sk.id}
                                          type="button"
                                          onClick={() =>
                                            setTreasureSkillState({ template: sTpl, skillId: sk.id })
                                          }
                                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold text-[#F5FFF7] border hover:brightness-110 cursor-pointer ${
                                            isTrainingShared ? 'border-[#5CA6E6]' : 'border-[#4FA872]'
                                          }`}
                                          style={{
                                            background: isTrainingShared
                                              ? 'linear-gradient(180deg, #275885 0%, #173859 100%)'
                                              : 'linear-gradient(180deg, #277346 0%, #194F30 100%)',
                                          }}
                                        >
                                          {sk.name}
                                          {isTrainingShared ? ' · 연무' : ''}
                                        </button>
                                      );
                                    })}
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
                    <button
                      type="button"
                      onClick={() =>
                        assignedSpecialReg
                          ? inspectRegiment(assignedSpecialReg.def.id)
                          : inspectTroopClass(activeTroopClass, hero.id)
                      }
                      className="font-bold text-[#F3CA67] hover:underline flex items-center gap-1.5 cursor-pointer text-left"
                    >
                      <Flag className="w-3.5 h-3.5 text-[#D4A853]" />
                      <span>
                        현재 장착 병종:{' '}
                        {assignedSpecialReg
                          ? `${assignedSpecialReg.def.name} (${assignedSpecialReg.def.hanja}) Lv.${assignedSpecialReg.state.level}`
                          : `${cls.name} (${cls.hanja}) · 정규 병종`}
                      </span>
                    </button>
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
                              <SmartImg
                                src={reg.imageUrl}
                                alt={reg.name}
                                onClick={() => inspectRegiment(reg.id)}
                                title={`${reg.name} 상세 정보`}
                                className="w-11 h-11 rounded border border-[#7C603A] hover:border-[#F5D689] object-cover object-top shrink-0 cursor-pointer"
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
                    <button
                      type="button"
                      onClick={() => assignedStrategicFlag && inspectFlag(assignedStrategicFlag.def.id)}
                      disabled={!assignedStrategicFlag}
                      className={`font-bold text-[#F3CA67] flex items-center gap-1.5 text-left ${
                        assignedStrategicFlag ? 'hover:underline cursor-pointer' : ''
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5 text-[#D4A853]" />
                      <span>
                        현재 착용 깃발:{' '}
                        {assignedStrategicFlag
                          ? `${assignedStrategicFlag.def.name} (${assignedStrategicFlag.def.hanja}) Lv.${assignedStrategicFlag.state.level}`
                          : '미착용 (전장 군기 없음)'}
                      </span>
                    </button>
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
                            <SmartImg
                              src={flag.imageUrl}
                              alt={flag.name}
                              onClick={() => inspectFlag(flag.id)}
                              title={`${flag.name} 상세 정보`}
                              className="w-11 h-11 rounded border border-[#7C603A] hover:border-[#F5D689] object-cover object-top shrink-0 cursor-pointer"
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
                    <button
                      type="button"
                      onClick={() => assignedWarArt && inspectWarArt(assignedWarArt.def.id)}
                      disabled={!assignedWarArt}
                      className={`font-bold text-[#9CF2C1] flex items-center gap-1.5 text-left ${
                        assignedWarArt ? 'hover:underline cursor-pointer' : ''
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#7AE0AC]" />
                      <span>
                        현재 전수 서책:{' '}
                        {assignedWarArt
                          ? `${assignedWarArt.def.name} (${assignedWarArt.def.hanja}) Lv.${assignedWarArt.state.level}`
                          : '미전수'}
                      </span>
                    </button>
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
                            <SmartImg
                              src={art.imageUrl}
                              alt={art.name}
                              onClick={() => inspectWarArt(art.id)}
                              title={`${art.name} 상세 정보`}
                              className="w-11 h-11 rounded border border-[#588F68] hover:border-[#9CF2C1] object-cover object-top shrink-0 cursor-pointer"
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
                    <button
                      type="button"
                      onClick={() => assignedCommandSeal && inspectCommandSeal(assignedCommandSeal.def.id)}
                      disabled={!assignedCommandSeal}
                      className={`font-bold text-[#F3CA67] flex items-center gap-1.5 text-left ${
                        assignedCommandSeal ? 'hover:underline cursor-pointer' : ''
                      }`}
                    >
                      <Award className="w-3.5 h-3.5 text-[#D4A853]" />
                      <span>
                        현재 패용 도작:{' '}
                        {assignedCommandSeal
                          ? `${assignedCommandSeal.def.name} (${assignedCommandSeal.def.hanja}) Lv.${assignedCommandSeal.state.level}`
                          : '미패용'}
                      </span>
                    </button>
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
                            <SmartImg
                              src={seal.imageUrl}
                              alt={seal.name}
                              onClick={() => inspectCommandSeal(seal.id)}
                              title={`${seal.name} 상세 정보`}
                              className="w-11 h-11 rounded border border-[#7C603A] hover:border-[#F5D689] object-cover object-top shrink-0 cursor-pointer"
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
                  rows.push(getMasterSkillLevelDef(hero.id, lv));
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
              {masterRanks.map((rk) => {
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
                                src={heroPortraitSrc}
                                name={tpl.name}
                                element={tpl.element}
                                promotionTier={promoTier}
                                size="xs"
                                onClick={() => inspectHero(hero.id)}
                                className="!w-8 !h-8"
                              />
                              <span className="text-[9px] font-bold text-[#F3DFB1]">{tpl.name}</span>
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
