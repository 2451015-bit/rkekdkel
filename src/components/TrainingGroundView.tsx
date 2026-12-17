import React, { useEffect, useMemo, useState } from 'react';
import {
  Swords,
  Sparkles,
  ShieldCheck,
  ArrowUpCircle,
  Users,
  Flame,
  Package,
  ShoppingBag,
  Play,
  Castle,
  Store,
  RotateCcw,
  Hammer,
  Award,
  HeartPulse,
  Shield,
  Target,
  Zap,
  Crosshair,
  Trophy,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Clock,
  Plus,
  Map as MapIcon,
  X,
} from 'lucide-react';
import {
  BACKDROP_BARRACKS_ARMORY,
  BACKDROP_TRAINING_COURTYARD,
  FACTION_INFO,
  FORMATIONS,
  FORMATION_WEAPON_DEFS,
  GEUKSAL_WEAPON_FRAGMENT_COST,
  GEUKSAL_WEAPON_GOLD_COST,
  HERO_TEMPLATES,
  ORB_GRADES,
  SUPPLY_ART,
  TROOP_CLASSES,
} from '../data/gameData';
import {
  MAX_TRAINING_CONSCRIPT_COUNT,
  RPG_TRAIT_DEFS,
  TRAINING_BATTLEFIELDS,
  TRAINING_BATTLEFIELD_BUFFS,
  TRAINING_DAILY_DRILLS,
  TRAINING_MASTERY_RANKS,
  TrainingMarketBoxId,
  TrainingMarketExchangeId,
  TrainingMarketPurchaseOutcome,
  createDefaultTrainingNurtureInventory,
  createDefaultTrainingSeasonState,
  evaluateTrainingMasteryRank,
  getArmyRpgTraitTotals,
  getDailyTrainingDrillProgress,
  getRpgTraitUpgradeCost,
  getTrainingArmySystemGlobalUnlockCost,
  normalizeDailyTrainingDrills,
  normalizeTrainingNurtureInventory,
  normalizeTrainingSeasonState,
} from '../data/trainingOverhaulData';
import {
  CoreStats,
  DailyTrainingDrillState,
  DuelRewardPayload,
  FormationGradeTier,
  FormationId,
  FormationWeaponId,
  GameSaveState,
  HeroInstance,
  HeroStatShopKey,
  MissionDef,
  MissionDifficulty,
  OrbBag,
  OrbGrade,
  RpgTraitId,
  SkillBookGrade,
  TrainingAttrBookId,
  TrainingAttrUnlockKey,
  TrainingBattlefieldId,
  TrainingDrillId,
  TrainingDummyRecordState,
  TrainingGlobalUnlocks,
  TrainingNurtureInventory,
  TrainingSeasonState,
  TrainingSkillChoiceOption,
  TrainingSkillGachaResult,
  TrainingSupplyId,
} from '../types/game';
import {
  calculateHeroCoreAndDerived,
  getArmyFormationWeaponBonuses,
  getHeroActiveTroopClass,
  normalizeOrbBag,
  resolveHeroPortraitUrl,
} from '../utils/combatMath';
import { evaluateFamilyUnion } from '../data/familyUnionData';
import { useDetailInspect } from '../context/DetailInspectContext';
import { HeroPortrait } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { SmartImg } from './SmartImg';
import { TrainingSparringArena } from './TrainingSparringArena';
import { HeroInfoTabId, TrainingHeroInfoModal } from './training/TrainingHeroInfoModal';
import { NurtureTabId, TrainingNurtureModal } from './training/TrainingNurtureModal';
import {
  MarketRightTab,
  TrainingMilitaryMarketModal,
} from './training/TrainingMilitaryMarketModal';

interface TrainingGroundViewProps {
  roster: Record<string, HeroInstance>;
  gold: number;
  fame?: number;
  wood: number;
  stone: number;
  stones: number;
  trainingTokens: number;
  rpgTraitLevels: Partial<Record<RpgTraitId, number>>;
  heroStatShopLevels: Partial<Record<HeroStatShopKey, number>>;
  trainingSupplies: Partial<Record<TrainingSupplyId, number>>;
  activeTrainingSupplyId: TrainingSupplyId | null;
  unlockedFormations: FormationId[];
  formationLevels: Record<FormationId, number>;
  formationFragments?: number;
  formationGrades?: Partial<Record<FormationId, FormationGradeTier>>;
  geukUnlockedFormations?: FormationId[];
  formationWeaponLevels?: Partial<Record<FormationWeaponId, number>>;
  formationWeaponGeuksal?: Partial<Record<FormationWeaponId, boolean>>;
  orbBag: OrbBag;
  storedTrainingSkillBooks: Record<string, number>;
  trainingGachaPullCount?: number;
  trainingBattlefieldClears?: Record<string, number>;
  trainingMasteryClaims?: string[];
  dailyTrainingDrills?: DailyTrainingDrillState;
  trainingDummyRecords?: TrainingDummyRecordState;
  trainingSeasonState?: TrainingSeasonState;
  trainingNurtureInventory?: TrainingNurtureInventory;
  trainingGlobalUnlocks?: TrainingGlobalUnlocks;
  saveSnapshot: GameSaveState;
  compact?: boolean;
  onLaunchTrainingBattle: (
    battlefieldId: TrainingBattlefieldId,
    overrideDifficulty?: MissionDifficulty
  ) => void;
  onBuyTrainingSupply: (supplyId: TrainingSupplyId) => { ok: boolean; message: string };
  onSelectTrainingSupply: (supplyId: TrainingSupplyId | null) => void;
  onUpgradeRpgTrait: (traitId: RpgTraitId) => { ok: boolean; message: string };
  onBuyHeroStatShopItem: (key: HeroStatShopKey) => { ok: boolean; message: string };
  onUnlockFormation: (fid: FormationId) => { ok: boolean; message: string };
  onUpgradeFormationDoctrine: (fid: FormationId) => void;
  onCraftFormationWithFragments?: (fid: FormationId) => { ok: boolean; message: string };
  onSetFormationGradeTier?: (
    fid: FormationId,
    targetGrade: FormationGradeTier
  ) => { ok: boolean; message: string };
  onConvertFormationWeaponGeuksal?: (
    weaponId: FormationWeaponId | 'ALL'
  ) => { ok: boolean; message: string };
  onUseOrbOnHero: (
    heroId: string,
    grade: OrbGrade,
    stat: keyof CoreStats,
    count?: number
  ) => { ok: boolean; gain: number; usedCount?: number; reason?: string };
  onPullTrainingGacha: (count: 1 | 10) => {
    ok: boolean;
    reason?: string;
    results: TrainingSkillGachaResult[];
  };
  onDrawTrainingSkillChoices?: (heroId: string) => {
    ok: boolean;
    reason?: string;
    choices: TrainingSkillChoiceOption[];
  };
  onConfirmTrainingSkillChoice?: (
    heroId: string,
    choice: TrainingSkillChoiceOption
  ) => { ok: boolean; message: string };
  onUseStoredTrainingBook: (
    skillId: string,
    bookGrade: SkillBookGrade,
    targetHeroId: string
  ) => string;
  onToggleTrainingSkill: (heroId: string, skillId: string) => void;
  onUpgradeSkill: (heroId: string, skillId: string) => void;
  onClaimBattlefieldMilestone?: (
    bfId: string,
    tier: 'FIRST' | 'MASTER'
  ) => { ok: boolean; message: string };
  onClaimTrainingRankReward?: (rankId: string) => { ok: boolean; message: string };
  onRecordDummyStrike?: (damageDealt: number, knockedDown: boolean) => void;
  onRecordSimRun?: () => void;
  onClaimDailyTrainingDrill?: (drillId: TrainingDrillId) => { ok: boolean; message: string };
  onUpdateTrainingSeasonUi?: (patch: Partial<TrainingSeasonState>) => void;
  onToggleTrainingSquadHero?: (squadIdx: 1 | 2 | 3 | 4, heroId: string) => { ok: boolean; message: string };
  onClaimTrainingTreasury?: () => { ok: boolean; message: string };
  onResetTrainingSeason?: () => { ok: boolean; message: string };
  onLearnOrUpgradeTrainingSkillDirect?: (
    heroId: string,
    skillId: string,
    mode: 'BOOK' | 'BUY'
  ) => { ok: boolean; message: string };
  onSaveCustomSkillCategory?: (
    categoryId: string,
    name: string,
    skillIds: string[]
  ) => { ok: boolean; message: string };
  onAddCustomSkillCategory?: (name?: string) => { ok: boolean; categoryId: string; message: string };
  onNurtureTrainingFormation?: (
    heroId: string,
    fid: FormationId,
    mode: 'SCROLL' | 'BUY'
  ) => { ok: boolean; message: string };
  onUseTrainingAttrBook?: (
    heroId: string,
    bookId: TrainingAttrBookId,
    mode: 'OWNED' | 'BUY'
  ) => { ok: boolean; message: string };
  onQuickNurtureTrainingAttrs?: (heroId: string) => { ok: boolean; message: string };
  onUnlockTrainingSkillGlobal?: (heroId: string, skillId: string) => { ok: boolean; message: string };
  onUnlockTrainingFormationGlobal?: (heroId: string, fid: FormationId) => { ok: boolean; message: string };
  onUnlockTrainingAttrGlobal?: (heroId: string, key: TrainingAttrUnlockKey) => { ok: boolean; message: string };
  onUnlockTrainingArmySystemGlobal?: (system: 'RPG_TRAITS' | 'STAT_SHOP') => { ok: boolean; message: string };
  onSaveTrainingPlan?: (planName?: string) => { ok: boolean; message: string };
  onLoadTrainingPlan?: (planId: string) => { ok: boolean; message: string };
  initialSubTab?: TrainingSubTab;
  subTabNonce?: number;
  onLaunchWorldBossMission?: (mission: MissionDef) => void;
  onClaimWorldBossMilestone?: (milestoneId: string) => string;
  onRecordDuelResult?: (payload: DuelRewardPayload) => void;
  onBuyTrainingMarketBox?: (
    boxId: TrainingMarketBoxId,
    targetHeroId?: string
  ) => TrainingMarketPurchaseOutcome;
  onExchangeTrainingMarketCurrency?: (
    exchangeId: TrainingMarketExchangeId
  ) => { ok: boolean; message: string };
  onBackToCitadel?: () => void;
  onOpenHeroRoster?: () => void;
  onOpenMarket?: () => void;
  onOpenExpedition?: () => void;
  onOpenScenario?: (subTab?: 'SPECIAL_BATTLEFIELD' | 'WORLD_BOSS' | 'DUEL') => void;
}

export type TrainingSubTab =
  | 'COURTYARD'
  | 'GEUKSAL_WORKSHOP'
  | 'SPARRING'
  | 'RPG_TRAITS';

const TRAINING_DEFAULT_BF_ID = TRAINING_BATTLEFIELDS[0]?.id ?? 'tb_baekma_blitz';

export const TrainingGroundView: React.FC<TrainingGroundViewProps> = ({
  roster,
  gold,
  fame = 0,
  wood,
  stone,
  stones,
  trainingTokens,
  rpgTraitLevels,
  heroStatShopLevels,
  trainingSupplies,
  activeTrainingSupplyId,
  unlockedFormations,
  formationLevels,
  formationFragments = 0,
  formationGrades = {},
  geukUnlockedFormations = [],
  formationWeaponLevels = {},
  formationWeaponGeuksal = {},
  orbBag,
  storedTrainingSkillBooks,
  trainingGachaPullCount = 0,
  trainingBattlefieldClears = {},
  trainingMasteryClaims = [],
  dailyTrainingDrills,
  trainingDummyRecords,
  trainingSeasonState,
  trainingNurtureInventory,
  trainingGlobalUnlocks,
  saveSnapshot,
  compact = false,
  onLaunchTrainingBattle,
  onBuyTrainingSupply,
  onSelectTrainingSupply,
  onUpgradeRpgTrait,
  onBuyHeroStatShopItem,
  onUnlockFormation,
  onUpgradeFormationDoctrine,
  onCraftFormationWithFragments,
  onSetFormationGradeTier,
  onConvertFormationWeaponGeuksal,
  onUseOrbOnHero,
  onPullTrainingGacha,
  onDrawTrainingSkillChoices,
  onConfirmTrainingSkillChoice,
  onUseStoredTrainingBook,
  onToggleTrainingSkill,
  onUpgradeSkill,
  onClaimBattlefieldMilestone,
  onClaimTrainingRankReward,
  onRecordDummyStrike,
  onRecordSimRun,
  onClaimDailyTrainingDrill,
  onUpdateTrainingSeasonUi,
  onToggleTrainingSquadHero,
  onClaimTrainingTreasury,
  onResetTrainingSeason,
  onLearnOrUpgradeTrainingSkillDirect,
  onSaveCustomSkillCategory,
  onAddCustomSkillCategory,
  onNurtureTrainingFormation,
  onUseTrainingAttrBook,
  onQuickNurtureTrainingAttrs,
  onUnlockTrainingSkillGlobal,
  onUnlockTrainingFormationGlobal,
  onUnlockTrainingAttrGlobal,
  onUnlockTrainingArmySystemGlobal,
  onSaveTrainingPlan,
  onLoadTrainingPlan,
  initialSubTab,
  subTabNonce,
  onLaunchWorldBossMission,
  onClaimWorldBossMilestone,
  onRecordDuelResult,
  onBuyTrainingMarketBox,
  onExchangeTrainingMarketCurrency,
  onBackToCitadel,
  onOpenHeroRoster,
  onOpenExpedition,
  onOpenScenario,
}) => {
  const {
    inspectHero,
    inspectFormationWeapon,
    inspectRpgTrait,
    inspectGeneric,
  } = useDetailInspect();
  const ownedHeroes = useMemo(() => Object.values(roster), [roster]);
  const [subTab, setSubTab] = useState<TrainingSubTab>(initialSubTab ?? 'COURTYARD');
  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab, subTabNonce]);
  const [showMasteryDrawer, setShowMasteryDrawer] = useState(false);
  const [traitCategoryFilter, setTraitCategoryFilter] = useState<'ALL' | 'OFFENSE' | 'DEFENSE' | 'CONTROL'>('ALL');
  const [geuksalFilter, setGeuksalFilter] = useState<'ALL' | 'CONVERTED' | 'PENDING'>('ALL');
  const [selectedHeroId, setSelectedHeroId] = useState<string>(
    () => ownedHeroes[0]?.id ?? ''
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [heroInfoModal, setHeroInfoModal] = useState<{ heroId: string; tab?: HeroInfoTabId } | null>(null);
  const [nurtureModal, setNurtureModal] = useState<{ heroId: string; tab?: NurtureTabId } | null>(null);
  const [showSquadPickerModal, setShowSquadPickerModal] = useState(false);
  const [showTrainingHelpModal, setShowTrainingHelpModal] = useState(false);
  const [showMilitaryMarketModal, setShowMilitaryMarketModal] = useState(false);
  const [marketInitialTab, setMarketInitialTab] = useState<MarketRightTab>('BOXES');

  const openMarketTab = (tab: MarketRightTab = 'BOXES') => {
    setMarketInitialTab(tab);
    setShowMilitaryMarketModal(true);
  };

  const normalizedSeason = useMemo(
    () =>
      trainingSeasonState
        ? normalizeTrainingSeasonState(trainingSeasonState, roster, saveSnapshot.deployedIds)
        : createDefaultTrainingSeasonState(roster, saveSnapshot.deployedIds),
    [trainingSeasonState, roster, saveSnapshot.deployedIds]
  );
  const normalizedNurtureInv = useMemo(
    () =>
      trainingNurtureInventory
        ? normalizeTrainingNurtureInventory(trainingNurtureInventory)
        : createDefaultTrainingNurtureInventory(),
    [trainingNurtureInventory]
  );
  const resolvedGlobalUnlocks: TrainingGlobalUnlocks = trainingGlobalUnlocks ?? {
    rpgTraitsGlobal: false,
    statShopGlobal: false,
  };

  const activeHero = roster[selectedHeroId] ?? ownedHeroes[0] ?? null;
  const normalizedOrbBag = useMemo(() => normalizeOrbBag(orbBag), [orbBag]);
  const totalOrbsOwned = useMemo(
    () => ORB_GRADES.reduce((sum, g) => sum + normalizedOrbBag[g], 0),
    [normalizedOrbBag]
  );

  const normalizedDrills = useMemo(
    () => normalizeDailyTrainingDrills(dailyTrainingDrills),
    [dailyTrainingDrills]
  );

  const masteryRankEval = useMemo(
    () =>
      evaluateTrainingMasteryRank({
        trainingBattlefieldClears,
        rpgTraitLevels,
        unlockedFormations,
        roster,
        heroStatShopLevels,
        trainingDummyRecords,
      }),
    [
      trainingBattlefieldClears,
      rpgTraitLevels,
      unlockedFormations,
      roster,
      heroStatShopLevels,
      trainingDummyRecords,
    ]
  );

  const unclaimedRankCount = useMemo(
    () =>
      TRAINING_MASTERY_RANKS.filter(
        (r) =>
          masteryRankEval.score >= r.minScore &&
          !trainingMasteryClaims.includes(`rank_${r.id}`)
      ).length,
    [masteryRankEval.score, trainingMasteryClaims]
  );

  const unclaimedDrillCount = useMemo(
    () =>
      TRAINING_DAILY_DRILLS.filter(
        (d) =>
          !normalizedDrills.claimed[d.id] &&
          getDailyTrainingDrillProgress(normalizedDrills, d.id) >= d.target
      ).length,
    [normalizedDrills]
  );

  const rpgTotals = useMemo(
    () => getArmyRpgTraitTotals(rpgTraitLevels),
    [rpgTraitLevels]
  );
  const familyUnionEval = useMemo(
    () => evaluateFamilyUnion(saveSnapshot),
    [saveSnapshot]
  );

  const previewHeroDerived = useMemo(() => {
    if (!activeHero) return null;
    const fId = activeHero.formationId ?? saveSnapshot.formationId;
    return calculateHeroCoreAndDerived(activeHero, saveSnapshot.inventory, saveSnapshot.buildings, {
      formationId: fId,
      formationLevel: formationLevels[fId] ?? 1,
      roster,
      bonds: saveSnapshot.bonds,
      deployedIds: saveSnapshot.deployedIds,
      activeCitadelEdicts: saveSnapshot.activeCitadelEdicts,
      specialRegiments: saveSnapshot.specialRegiments,
      strategicFlags: saveSnapshot.strategicFlags,
      warArts: saveSnapshot.warArts,
      commandSeals: saveSnapshot.commandSeals,
      masterTreasures: saveSnapshot.masterTreasures,
      equippedMasterTreasures: saveSnapshot.equippedMasterTreasures,
      horses: saveSnapshot.horses,
      rpgTraitLevels,
      heroStatShopLevels,
      familyUnionBonuses: familyUnionEval.bonuses,
      formationGrades,
      formationWeaponLevels,
      formationWeaponGeuksal,
      activeTrainingSupplyId: activeTrainingSupplyId ?? undefined,
      battleScope: 'TRAINING',
      trainingGlobalUnlocks: resolvedGlobalUnlocks,
      unlockedFormations,
      formationLevels,
    });
  }, [
    activeHero,
    saveSnapshot,
    formationLevels,
    unlockedFormations,
    resolvedGlobalUnlocks,
    formationGrades,
    formationWeaponLevels,
    formationWeaponGeuksal,
    roster,
    rpgTraitLevels,
    heroStatShopLevels,
    familyUnionEval.bonuses,
    activeTrainingSupplyId,
  ]);

  const totalStoredTrainingBooks = useMemo(
    () =>
      Object.values(storedTrainingSkillBooks ?? {}).reduce(
        (sum, cnt) => sum + (cnt > 0 ? cnt : 0),
        0
      ),
    [storedTrainingSkillBooks]
  );

  const weaponBonusSummary = useMemo(
    () =>
      getArmyFormationWeaponBonuses(
        formationWeaponLevels,
        saveSnapshot.formationId,
        formationWeaponGeuksal
      ),
    [formationWeaponLevels, saveSnapshot.formationId, formationWeaponGeuksal]
  );

  return (
    <div
      data-testid="training-ground-view"
      className="flex-1 min-h-0 h-full flex flex-col gap-1.5 overflow-hidden"
    >
      {/* Pinned Top Sub-tabs Strip */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-1.5 rounded-xl bg-[#1A130D] border-2 border-[#7E5D36] px-2.5 py-1.5 shadow-md">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full flex-1 min-w-[200px]">
          {(
            [
              { id: 'COURTYARD', label: '연무장 본영', icon: Swords },
              {
                id: 'GEUKSAL_WORKSHOP',
                label: `극살류 무기 공방 (${weaponBonusSummary.geuksalCount}/${FORMATION_WEAPON_DEFS.length})`,
                icon: Hammer,
              },
              { id: 'SPARRING', label: '목인장', icon: Crosshair },
              { id: 'RPG_TRAITS', label: '특성강화', icon: ShieldCheck },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`training-tab-${tab.id.toLowerCase()}`}
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] shadow'
                    : 'bg-[#19120D] border border-[#4E3A26] text-[#D7C4A5] hover:border-[#A47D44]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            data-testid="training-open-military-market-tab"
            onClick={() => openMarketTab('BOXES')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 bg-[#2C2014] border border-[#A47D44] text-[#FFE099] hover:brightness-110 cursor-pointer"
          >
            <Store className="w-3.5 h-3.5 text-[#F5C469]" />
            <span>군사시장 (진형·보주·스킬)</span>
          </button>
          {onOpenScenario && (
            <button
              type="button"
              data-testid="training-open-scenario-btn"
              onClick={() => onOpenScenario('SPECIAL_BATTLEFIELD')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 bg-[#1B3325] border border-[#5ED098]/70 text-[#A7F3D0] hover:brightness-110 cursor-pointer"
            >
              <MapIcon className="w-3.5 h-3.5 text-[#5ED098]" />
              <span>시나리오 · 특수전장 →</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0 font-mono-num text-[11px]">
          <span className="px-2 py-0.5 rounded bg-[#111A14] border border-[#5E8D6F]/70 text-[#5ED098] font-bold">
            증표 {trainingTokens.toLocaleString()}
          </span>
          <span className="px-2 py-0.5 rounded bg-[#15100C] border border-[#5A4228] text-[#D7C3A3]">
            보주 {totalOrbsOwned}
          </span>
        </div>
      </div>

      {/* Scrollable Training Body (Courtyard + Active Sub-tab) */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5 space-y-3">
      {/* Panoramic 연무장 Command Courtyard (IMG_8846 레퍼런스 기반) */}
      {subTab === 'COURTYARD' && (
      <div className="relative overflow-hidden rounded-2xl border-2 border-[#9B7542] bg-[#1D150F] shadow-2xl">
        <SmartImg
          src={BACKDROP_TRAINING_COURTYARD}
          alt="연무장 전경"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-95 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(18,12,8,0.68) 0%, rgba(20,14,10,0.22) 45%, rgba(14,10,7,0.88) 100%)',
          }}
        />

        <div className={`relative z-10 flex flex-col justify-between ${compact ? 'p-2.5 space-y-2' : 'p-3 @xl:p-3.5 space-y-2.5'}`}>
          {/* Top Bar: Left Hanging Season Plaque + Right Wooden Action Icons */}
          <div className="flex flex-wrap @lg:flex-nowrap items-start justify-between gap-2">
            {/* Top-Left: 연무장 ? + Hanging Season Reset & Effects Banner */}
            <div className="flex flex-col gap-1.5 flex-1 min-w-[200px] @lg:max-w-[260px]">
              <div className="flex items-center gap-1.5 text-sm sm:text-base font-extrabold text-[#FFE6B0] drop-shadow">
                <Swords className="w-4 h-4 text-[#F5B041] shrink-0" />
                <span>연무장</span>
                <button
                  type="button"
                  data-testid="training-help-btn"
                  onClick={() => setShowTrainingHelpModal(true)}
                  className="p-0.5 rounded-full bg-[#241A12]/80 border border-[#8C6A3D] text-[#DFCAA2] hover:text-white cursor-pointer"
                  title="연무장 통합 시스템 안내"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>

              {/* Hanging Wooden/Bronze Banner (IMG_8846 top-left) */}
              <div className="rounded-b-xl rounded-tr-xl bg-gradient-to-b from-[#3A291C]/95 via-[#2C1E14]/95 to-[#1F150E]/95 border border-[#A6804A] px-3 py-2 shadow-xl space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold text-[#E6CFA5] inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#7BE3B0]" />
                    <span>육성 리셋 카운트다운</span>
                  </span>
                  {onResetTrainingSeason && (
                    <button
                      type="button"
                      data-testid="training-season-reset-btn"
                      onClick={() => setFeedback(onResetTrainingSeason().message)}
                      className="px-1.5 py-0.5 rounded bg-[#4A331C] hover:bg-[#614426] border border-[#D4A853]/70 text-[10px] font-bold text-[#FFE099] cursor-pointer"
                    >
                      리셋·충전
                    </button>
                  )}
                </div>
                <div className="font-mono-num text-xs font-black text-[#5ED098] tabular-nums">
                  제{normalizedSeason.weekIndex}주차 · {saveSnapshot.day}일차
                </div>
                <div className="pt-1 border-t border-[#5A4228]/70 space-y-1">
                  <div className="text-[10.5px] font-bold text-[#DFCAA2]">이번 시즌 효과</div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {normalizedSeason.seasonBuffIds.map((buffId) => {
                      const buff = TRAINING_BATTLEFIELD_BUFFS[buffId];
                      if (!buff) return null;
                      return (
                        <button
                          key={buffId}
                          type="button"
                          onClick={() =>
                            inspectGeneric({
                              title: `이번 시즌 효과 · ${buff.name}`,
                              subtitle: '연무장 시즌 전군 효과',
                              badge: '시즌 효과',
                              imageUrl: SUPPLY_ART.scroll,
                              summary: buff.summary,
                              details: [
                                `회피 +${rpgTotals.evadePct}% · 치명 +${rpgTotals.critRatePct}% · 경감 +${rpgTotals.dmgReductionPct}%`,
                              ],
                            })
                          }
                          title={`${buff.name}: ${buff.summary}`}
                          className="w-7 h-7 rounded-full border-2 border-[#C89B4F] bg-gradient-to-b from-[#49321C] to-[#22170F] hover:ring-2 hover:ring-[#FFE099] flex items-center justify-center text-[10px] font-black text-[#FFE099] shadow cursor-pointer"
                        >
                          {buff.name.slice(0, 1)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Top-Right Action Icons: 회수 / 군사시장 / 단위·교련 / 치소로 */}
            <div className="flex items-center justify-end gap-1.5 text-xs overflow-x-auto no-scrollbar shrink-0">
              <button
                type="button"
                onClick={() => {
                  onSelectTrainingSupply(null);
                  setFeedback('장착된 연무 보급품을 회수했습니다.');
                }}
                className="inline-flex flex-col items-center justify-center min-w-[54px] px-2.5 py-1.5 rounded-xl bg-[#261B12]/92 hover:bg-[#3F2E1F] border border-[#8C6A3D] text-[#F5D689] font-bold whitespace-nowrap shrink-0 cursor-pointer shadow"
              >
                <RotateCcw className="w-4 h-4 mb-0.5 text-[#F5D689]" />
                <span className="text-[11px]">회수</span>
              </button>
              <button
                type="button"
                data-testid="training-top-military-market"
                onClick={() => setShowMilitaryMarketModal(true)}
                className="inline-flex flex-col items-center justify-center min-w-[58px] px-2.5 py-1.5 rounded-xl bg-[#261B12]/92 hover:bg-[#3F2E1F] border border-[#D4A853] text-[#FFE4A0] font-extrabold whitespace-nowrap shrink-0 cursor-pointer shadow"
              >
                <Store className="w-4 h-4 mb-0.5 text-[#FFE099]" />
                <span className="text-[11px]">군사시장</span>
              </button>
              <button
                type="button"
                onClick={() => setShowMasteryDrawer((prev) => !prev)}
                className={`relative inline-flex flex-col items-center justify-center min-w-[60px] px-2.5 py-1.5 rounded-xl border font-bold whitespace-nowrap shrink-0 cursor-pointer shadow ${
                  unclaimedRankCount + unclaimedDrillCount > 0
                    ? 'bg-[#1B3A28]/95 border-[#7CE2AC] text-[#D1FAE5]'
                    : 'bg-[#261B12]/92 hover:bg-[#3F2E1F] border-[#8C6A3D] text-[#FFE6B0]'
                }`}
              >
                <Trophy className="w-4 h-4 mb-0.5 text-[#F5C469]" />
                <span className="text-[11px]">
                  단위·교련
                  {unclaimedRankCount + unclaimedDrillCount > 0
                    ? `(${unclaimedRankCount + unclaimedDrillCount})`
                    : ''}
                </span>
              </button>
              {onBackToCitadel && (
                <button
                  type="button"
                  data-testid="training-back-to-chiso"
                  onClick={onBackToCitadel}
                  className="inline-flex flex-col items-center justify-center min-w-[54px] px-2.5 py-1.5 rounded-xl bg-gradient-to-b from-[#6E502A] to-[#4A351B] hover:brightness-110 border border-[#DFB468] text-[#FFF1CF] font-extrabold whitespace-nowrap shrink-0 cursor-pointer shadow"
                >
                  <Castle className="w-4 h-4 mb-0.5" />
                  <span className="text-[11px]">치소로</span>
                </button>
              )}
            </div>
          </div>

          {/* Center Courtyard Parade Ground Plaques: 편대 방안 N/4 + Deployed Squad + 육성 방안 N/6 */}
          <div className="space-y-2.5 pt-1">
            {/* Upper Courtyard Plaque: 편대 방안 N/4 */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#3B2B1B]/95 to-[#241910]/95 border-2 border-[#B38B4D] px-3.5 py-1.5 shadow-xl">
                <span className="text-xs sm:text-sm font-black text-[#FFE9B8] inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#F5C469]" />
                  <span>편대 방안</span>
                  <span className="font-mono-num text-[#7BE3B0]">
                    {normalizedSeason.activeSquadTab}/4
                  </span>
                </span>
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: 'CURRENT', label: '현재' },
                      { id: 'LAST', label: '지난주' },
                    ] as const
                  ).map((wk) => {
                    const active = normalizedSeason.activeWeekTab === wk.id;
                    return (
                      <button
                        key={wk.id}
                        type="button"
                        onClick={() => onUpdateTrainingSeasonUi?.({ activeWeekTab: wk.id })}
                        className={`px-2 py-0.5 rounded border text-[10.5px] font-extrabold cursor-pointer ${
                          active
                            ? 'bg-[#6D552A] border-[#F2C96B] text-[#FFF4D6]'
                            : 'bg-[#1D150F] border-[#4A3724] text-[#9E8B70]'
                        }`}
                      >
                        {wk.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-1">
                  {(
                    [
                      { idx: 1, label: '일' },
                      { idx: 2, label: '이' },
                      { idx: 3, label: '삼' },
                      { idx: 4, label: '사' },
                    ] as const
                  ).map((sq) => {
                    const active = normalizedSeason.activeSquadTab === sq.idx;
                    return (
                      <button
                        key={sq.idx}
                        type="button"
                        data-testid={`training-squad-tab-${sq.idx}`}
                        onClick={() => onUpdateTrainingSeasonUi?.({ activeSquadTab: sq.idx })}
                        className={`w-6 h-6 rounded border text-[11px] font-black cursor-pointer ${
                          active
                            ? 'bg-gradient-to-b from-[#7E6229] to-[#4F3B15] border-[#F6D365] text-[#FFF8DC]'
                            : 'bg-[#19120D] border-[#493724] text-[#C8B28E] hover:border-[#8E6A3D]'
                        }`}
                      >
                        {sq.label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  data-testid="edit-training-squad-btn"
                  onClick={() => setShowSquadPickerModal(true)}
                  className="px-2 py-0.5 rounded bg-[#2C2014] hover:bg-[#46331F] border border-[#D4A853] text-[10.5px] font-bold text-[#F5D689] cursor-pointer inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>편성</span>
                </button>
              </div>

              {/* Deployed Squad Parade Cards */}
              {(() => {
                const squadIds = normalizedSeason.squads[normalizedSeason.activeSquadTab] ?? [];
                const squadHeroes = squadIds
                  .map((id) => roster[id])
                  .filter((h): h is HeroInstance => Boolean(h));
                const displayHeroes =
                  squadHeroes.length > 0 ? squadHeroes : ownedHeroes.slice(0, 5);
                return (
                  <div className="w-full @container">
                    <div className="grid grid-cols-1 @sm:grid-cols-2 @xl:grid-cols-3 @3xl:grid-cols-5 gap-2">
                      {displayHeroes.map((h) => {
                        const tpl = HERO_TEMPLATES[h.id];
                        if (!tpl) return null;
                        const faction = FACTION_INFO[tpl.faction];
                        const troopCls = TROOP_CLASSES[getHeroActiveTroopClass(h, saveSnapshot.inventory)];
                        const tgSkillCnt = h.equippedTrainingSkillIds?.length ?? 0;
                        const tgFormCnt = Object.values(h.trainingFormationLevels ?? {}).filter(
                          (lv) => (lv ?? 0) > 0
                        ).length;
                        const conscriptCnt = Math.min(
                          MAX_TRAINING_CONSCRIPT_COUNT,
                          Math.max(0, Math.floor(h.trainingTroopBoostCount ?? 0))
                        );
                        return (
                          <div
                            key={h.id}
                            data-testid={`squad-hero-card-${h.id}`}
                            onClick={() => {
                              setSelectedHeroId(h.id);
                              setHeroInfoModal({ heroId: h.id, tab: 'ABILITY' });
                            }}
                            className="rounded-xl bg-[#1A130D]/90 hover:bg-[#271D14]/95 border border-[#8D6E45] hover:border-[#F5C469] p-2 flex flex-col gap-1.5 cursor-pointer transition-all shadow-lg backdrop-blur-[1px]"
                          >
                            <div className="flex items-center gap-2">
                              <HeroPortrait
                                src={resolveHeroPortraitUrl(h, {
                                  inventory: saveSnapshot.inventory,
                                  specialRegiments: saveSnapshot.specialRegiments,
                                  fallbackUrl: tpl.portraitUrl,
                                })}
                                name={tpl.name}
                                element={tpl.element}
                                promotionTier={h.promotionTier}
                                size="sm"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1">
                                  <span
                                    className="text-[9.5px] font-black px-1 rounded bg-[#2B1F14]"
                                    style={{ color: faction.color }}
                                  >
                                    {faction.name.slice(0, 1)}
                                  </span>
                                  <span className="text-xs font-extrabold text-[#FFF3DC] truncate">
                                    {tpl.name}
                                  </span>
                                </div>
                                <div className="text-[10px] text-[#C8B28E] truncate">
                                  {troopCls?.name ?? '병사'} · LV.{h.level}
                                  {conscriptCnt > 0 && (
                                    <span className="text-[#7BE3B0] font-bold"> · 징집{conscriptCnt}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center justify-between gap-1 text-[10px] font-mono-num">
                              <span className="text-[#7BE3B0]">
                                스킬 {tgSkillCnt} · 진형 {tgFormCnt}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedHeroId(h.id);
                                  setNurtureModal({ heroId: h.id, tab: 'SKILLS' });
                                }}
                                className="px-1.5 py-0.5 rounded bg-[#4D3418] hover:bg-[#6A4721] text-[#FFE099] font-bold cursor-pointer"
                              >
                                육성
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Lower Courtyard Plaque: 육성 방안 N/6 */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                data-testid="courtyard-open-nurture"
                onClick={() => {
                  const target =
                    roster[normalizedSeason.squads[normalizedSeason.activeSquadTab]?.[0] ?? ''] ??
                    activeHero;
                  if (target) setNurtureModal({ heroId: target.id, tab: 'SKILLS' });
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#3B2B1B]/95 to-[#241910]/95 hover:brightness-110 border-2 border-[#B38B4D] hover:border-[#FFE18C] px-4 py-1.5 shadow-xl cursor-pointer transition-all"
              >
                <Sparkles className="w-4 h-4 text-[#7BE3B0]" />
                <span className="text-xs sm:text-sm font-black text-[#FFE9B8]">육성 방안</span>
                <span className="font-mono-num text-xs font-extrabold text-[#7BE3B0]">
                  {Math.min(6, Math.max(1, normalizedSeason.savedPlans.length))}/6
                </span>
              </button>
              <button
                type="button"
                data-testid="courtyard-open-hero-info"
                onClick={() => {
                  const target =
                    roster[normalizedSeason.squads[normalizedSeason.activeSquadTab]?.[0] ?? ''] ??
                    activeHero;
                  if (target) setHeroInfoModal({ heroId: target.id, tab: 'ABILITY' });
                }}
                className="px-3 py-1.5 rounded-xl bg-[#241910]/92 hover:bg-[#38271A] border border-[#9E7B48] text-xs font-extrabold text-[#FFE6B0] cursor-pointer shadow"
              >
                장수 능력 · 징집 확인
              </button>
            </div>
          </div>

          {/* Bottom Courtyard Bar (IMG_8846: 화수분 좌측 / 무장·육성·군사시장·보물창고 중앙 / 원형 출정 우측) */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#6E5333]/70">
            {/* Bottom-Left: 화수분 보상 + 증표/보주/비서 */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="claim-training-treasury"
                onClick={() => {
                  if (!onClaimTrainingTreasury) return;
                  setFeedback(onClaimTrainingTreasury().message);
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                  normalizedSeason.treasuryClaimCount > 0
                    ? 'bg-gradient-to-r from-[#2E2414]/95 to-[#1B140C]/95 border-[#F5C469] hover:brightness-110 shadow-lg'
                    : 'bg-[#15100C]/90 border-[#4B3A26] opacity-85'
                }`}
              >
                <div className="w-9 h-9 rounded-lg overflow-hidden border border-[#C89B4F] bg-[#101812] shrink-0">
                  <SmartImg src={SUPPLY_ART.jadeSeal} alt="화수분 보상" className="w-full h-full object-cover" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-extrabold text-[#FFE6B0]">
                    화수분 보상: {normalizedSeason.treasuryClaimCount}/{normalizedSeason.treasuryCap}
                  </div>
                  <div className="text-[10px] text-[#7BE3B0] font-bold">
                    {normalizedSeason.treasuryClaimCount > 0 ? '은화·증표·진형서 수령' : '전투/리셋 시 충전'}
                  </div>
                </div>
              </button>

              <div
                data-testid="training-tokens-badge"
                className="px-2.5 py-1.5 rounded-xl bg-[#111A14]/90 border border-[#5E8D6F]/80 text-xs font-mono-num flex items-center gap-2.5 tabular-nums"
              >
                <span className="font-black text-[#5ED098]">증표 {trainingTokens.toLocaleString()}</span>
                <span className="text-[#D7C3A3]">보주 {totalOrbsOwned}</span>
                <span className="text-[#D7C3A3]">비서 {totalStoredTrainingBooks}</span>
              </div>
            </div>

            {/* Bottom-Center Dock Plates (IMG_8846) */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => {
                  if (activeHero) {
                    setHeroInfoModal({ heroId: activeHero.id, tab: 'ABILITY' });
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:brightness-110 border border-[#9E7B48] text-xs font-extrabold text-[#FFF0CE] whitespace-nowrap cursor-pointer shadow"
              >
                <Users className="w-3.5 h-3.5 text-[#99D6FF]" />
                <span>무장</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (activeHero) {
                    setNurtureModal({ heroId: activeHero.id, tab: 'SKILLS' });
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:brightness-110 border border-[#9E7B48] text-xs font-extrabold text-[#FFF0CE] whitespace-nowrap cursor-pointer shadow"
              >
                <ArrowUpCircle className="w-3.5 h-3.5 text-[#7BE3B0]" />
                <span>육성</span>
              </button>
              <button
                type="button"
                data-testid="courtyard-open-military-market"
                onClick={() => openMarketTab('BOXES')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-b from-[#594127] to-[#362514] hover:brightness-110 border border-[#DFB468] text-xs font-extrabold text-[#FFE9B8] whitespace-nowrap cursor-pointer shadow"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#F5C469]" />
                <span>군사시장</span>
              </button>
              <button
                type="button"
                data-testid="courtyard-open-geuksal"
                onClick={() => setSubTab('GEUKSAL_WORKSHOP')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-b from-[#5A2922] to-[#361712] hover:brightness-110 border border-[#E86D52] text-xs font-extrabold text-[#FFD7CD] whitespace-nowrap cursor-pointer shadow"
              >
                <Hammer className="w-3.5 h-3.5 text-[#FF8C5A]" />
                <span>극살류 공방</span>
              </button>
              <button
                type="button"
                onClick={() => openMarketTab('ORB_SHOP')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:brightness-110 border border-[#9E7B48] text-xs font-extrabold text-[#FFF0CE] whitespace-nowrap cursor-pointer shadow"
              >
                <Package className="w-3.5 h-3.5 text-[#F5B041]" />
                <span>보주·진형</span>
              </button>
            </div>

            {/* Bottom-Right Green Circular 출정 Medallion (IMG_8846) */}
            <button
              type="button"
              data-testid="courtyard-launch-battle"
              onClick={() => {
                if (onOpenScenario) {
                  onOpenScenario('SPECIAL_BATTLEFIELD');
                } else {
                  onLaunchTrainingBattle(TRAINING_DEFAULT_BF_ID);
                }
              }}
              className="w-16 h-16 rounded-full bg-gradient-to-b from-[#3E8F64] to-[#194A2E] hover:brightness-110 border-2 border-[#C8F7DC] shadow-xl flex flex-col items-center justify-center text-white cursor-pointer shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              <span className="text-xs font-black mt-0.5">출정</span>
            </button>
          </div>

          {/* Mastery Rank & Daily Drills Command Strip */}
          <div className="rounded-xl bg-[#140F0B]/92 border border-[#7A5B36]/85 px-3 py-2.5 space-y-2 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="px-2 py-1 rounded-lg border text-xs font-black whitespace-nowrap shrink-0"
                  style={{
                    borderColor: `${masteryRankEval.currentRank.accentColor}99`,
                    backgroundColor: `${masteryRankEval.currentRank.accentColor}22`,
                    color: masteryRankEval.currentRank.accentColor,
                  }}
                >
                  {masteryRankEval.currentRank.hanja} · {masteryRankEval.currentRank.title}
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-mono-num text-[#EFE2C8] tabular-nums flex flex-wrap items-center gap-x-2">
                    <span>
                      연무 숙련도 <strong className="text-[#F5D689]">{masteryRankEval.score}점</strong>
                      {masteryRankEval.nextRank && (
                        <span className="text-[#B8A589]"> / {masteryRankEval.nextRank.minScore} ({masteryRankEval.nextRank.title})</span>
                      )}
                    </span>
                    <span className="text-[#6B5439]" aria-hidden="true">·</span>
                    <span>제패 {masteryRankEval.uniqueCleared}/{TRAINING_BATTLEFIELDS.length}전장 ({masteryRankEval.totalClears}승)</span>
                  </div>
                  <div className="w-48 sm:w-64 h-1.5 rounded-full bg-[#241A12] overflow-hidden mt-1">
                    <div
                      className="h-full bg-gradient-to-r from-[#5ED098] to-[#F5B041] transition-all"
                      style={{ width: `${masteryRankEval.progressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  data-testid="training-toggle-mastery"
                  onClick={() => setShowMasteryDrawer((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    unclaimedRankCount + unclaimedDrillCount > 0
                      ? 'bg-gradient-to-b from-[#2A6345] to-[#1A432D] border-[#7CE2AC] text-[#E6FFF2] shadow'
                      : 'bg-[#1D150F] border-[#6B5133] text-[#EFE0C4] hover:border-[#C89B4F]'
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5 text-[#F5D689]" />
                  <span>
                    단위 · 일일 교련
                    {unclaimedRankCount + unclaimedDrillCount > 0
                      ? ` (수령 ${unclaimedRankCount + unclaimedDrillCount})`
                      : ''}
                  </span>
                  {showMasteryDrawer ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {showMasteryDrawer && (
              <div
                data-testid="training-mastery-panel"
                className="pt-2.5 border-t border-[#4B3723] grid grid-cols-1 @xl:grid-cols-12 gap-3"
              >
                {/* Daily Drills */}
                <div className="@xl:col-span-6 space-y-2">
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#FFE5A8]">
                    <span>일일 연무 교련 임무 (매일 갱신)</span>
                    <span className="text-[10.5px] font-mono-num text-[#9BE8BA]">
                      완료 {TRAINING_DAILY_DRILLS.filter((d) => normalizedDrills.claimed[d.id]).length}/{TRAINING_DAILY_DRILLS.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2">
                    {TRAINING_DAILY_DRILLS.map((drill) => {
                      const progress = Math.min(
                        drill.target,
                        getDailyTrainingDrillProgress(normalizedDrills, drill.id)
                      );
                      const isClaimed = Boolean(normalizedDrills.claimed[drill.id]);
                      const canClaim = !isClaimed && progress >= drill.target;
                      return (
                        <div
                          key={drill.id}
                          className={`rounded-lg border p-2.5 flex flex-col justify-between gap-2 ${
                            isClaimed
                              ? 'bg-[#132219]/80 border-[#4A7D5E]/60'
                              : canClaim
                              ? 'bg-[#1E2E21] border-[#7CE2AC]'
                              : 'bg-[#120D09] border-[#453322]'
                          }`}
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#FFF3D8]">
                              <span className="truncate">{drill.title}</span>
                              <span className="font-mono-num tabular-nums text-[11px] text-[#7BE3B0] shrink-0">
                                {progress}/{drill.target}
                              </span>
                            </div>
                            <p className="text-[10.5px] text-[#BFB096] leading-snug">
                              {drill.description}
                            </p>
                            <div className="text-[10px] font-mono-num text-[#F5D689]">
                              보상: 증표+{drill.reward.tokens} · 은+{drill.reward.gold} · 조각+{drill.reward.formationFragments}
                              {drill.reward.orbGrade ? ` · 보주+1` : ''}
                            </div>
                          </div>
                          <button
                            type="button"
                            data-testid={`claim-drill-${drill.id}`}
                            disabled={!canClaim || !onClaimDailyTrainingDrill}
                            onClick={() => {
                              if (!onClaimDailyTrainingDrill) return;
                              const res = onClaimDailyTrainingDrill(drill.id);
                              setFeedback(res.message);
                            }}
                            className={`w-full py-1 rounded text-[11px] font-bold whitespace-nowrap ${
                              isClaimed
                                ? 'bg-[#1C3526] text-[#86EFAC] cursor-default'
                                : canClaim
                                ? 'bg-gradient-to-b from-[#3E8F64] to-[#21593A] hover:brightness-110 text-white cursor-pointer'
                                : 'bg-[#1A140F] text-[#766653] cursor-not-allowed'
                            }`}
                          >
                            {isClaimed ? '수령 완료' : canClaim ? '교련 보상 수령' : '진행 중'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Mastery Rank Ladder */}
                <div className="@xl:col-span-6 space-y-2">
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#FFE5A8]">
                    <span>연무 총사범 단위 승급 포상</span>
                    <span className="text-[10.5px] font-mono-num text-[#C4B5DC]">
                      돌파·특성·진형·목인장 합산
                    </span>
                  </div>
                  <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5 max-h-[210px] overflow-y-auto pr-1">
                    {TRAINING_MASTERY_RANKS.map((rank) => {
                      const unlocked = masteryRankEval.score >= rank.minScore;
                      const isClaimed = trainingMasteryClaims.includes(`rank_${rank.id}`);
                      const canClaim = unlocked && !isClaimed;
                      return (
                        <div
                          key={rank.id}
                          className={`rounded-lg border p-2 flex items-center justify-between gap-2 ${
                            canClaim
                              ? 'bg-[#291E12] border-[#E5B85C]'
                              : unlocked
                              ? 'bg-[#142019] border-[#446B53]'
                              : 'bg-[#120D09] border-[#38291C]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold flex items-center gap-1" style={{ color: rank.accentColor }}>
                              <span>{rank.title}</span>
                              <span className="text-[10px] text-[#C8B496]">({rank.minScore}점)</span>
                            </div>
                            <div className="text-[10px] font-mono-num text-[#D2C1A3] truncate">
                              증표+{rank.reward.tokens} · 은+{rank.reward.gold.toLocaleString()} · 조각+{rank.reward.formationFragments}
                              {rank.reward.orbGrade ? ` · 보주` : ''}
                            </div>
                          </div>
                          <button
                            type="button"
                            data-testid={`claim-rank-${rank.id}`}
                            disabled={!canClaim || !onClaimTrainingRankReward}
                            onClick={() => {
                              if (!onClaimTrainingRankReward) return;
                              const res = onClaimTrainingRankReward(rank.id);
                              setFeedback(res.message);
                            }}
                            className={`px-2.5 py-1 rounded text-[10.5px] font-bold whitespace-nowrap shrink-0 ${
                              isClaimed
                                ? 'bg-[#1D3425] text-[#86EFAC] cursor-default'
                                : canClaim
                                ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] cursor-pointer shadow'
                                : 'bg-[#1B140E] text-[#726351] cursor-not-allowed'
                            }`}
                          >
                            {isClaimed ? '수령 완료' : canClaim ? '포상 수령' : '미달성'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      )}

      {feedback && (
        <div className="rounded-lg border border-[#D4A853]/70 bg-[#251B12] px-3.5 py-2 text-xs text-[#FFE8B3] flex items-center justify-between gap-2">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[#B8A27E] hover:text-white cursor-pointer shrink-0"
          >
            닫기
          </button>
        </div>
      )}

      {/* TAB: INTERACTIVE WOODEN DUMMY & SQUAD SIMULATOR */}
      {subTab === 'SPARRING' && (
        <div data-testid="training-sparring-panel">
          <TrainingSparringArena
            roster={roster}
            activeHero={activeHero}
            onSelectHero={setSelectedHeroId}
            saveSnapshot={saveSnapshot}
            activeTrainingSupplyId={activeTrainingSupplyId}
            dummyRecords={trainingDummyRecords}
            initialBattlefieldId={TRAINING_DEFAULT_BF_ID}
            onRecordDummyStrike={(dmg, knockedDown) => onRecordDummyStrike?.(dmg, knockedDown)}
            onRecordSimRun={() => onRecordSimRun?.()}
            onLaunchTrainingBattle={onLaunchTrainingBattle}
          />
        </div>
      )}

      {/* TAB: 진형 극살류(極殺流) 무기 변환 공방 (전용 연무장 UI) */}
      {subTab === 'GEUKSAL_WORKSHOP' && (
        <div
          data-testid="training-geuksal-weapons"
          className="rounded-xl bg-gradient-to-b from-[#241412] via-[#170E0D] to-[#110B0A] border-2 border-[#9B4938] overflow-hidden shadow-2xl"
        >
          {/* Workshop Header */}
          <div className="relative p-4 sm:p-5 border-b border-[#5B2F27] flex flex-wrap items-center justify-between gap-3">
            <SmartImg
              src={BACKDROP_BARRACKS_ARMORY}
              alt="극살류 무기 변환 공방"
              className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
            />
            <div className="relative z-10 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-[#FF8C5A]/80 bg-[#1B0E0C] flex items-center justify-center shrink-0 shadow-lg">
                <Hammer className="w-6 h-6 text-[#FF8C5A]" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#FFE8DF] flex items-center gap-2">
                  <span>진형 극살류(極殺流) 무기 변환 공방</span>
                  <span className="px-2 py-0.5 rounded bg-[#4A1C16] border border-[#FF8C5A]/70 text-[11px] font-mono-num text-[#FFB8A8]">
                    {weaponBonusSummary.geuksalCount}/{FORMATION_WEAPON_DEFS.length}종 변환
                  </span>
                </h2>
                <p className="text-xs text-[#DFBEB4] mt-0.5">
                  진형 무기를 극살류로 재련해 공명 위력을 1.28배 증폭하고 치명타 확률(+1.0%)·방어 관통(+1.5%)을 영구 부여합니다.
                </p>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-2 font-mono-num text-xs">
              <span className="px-2.5 py-1.5 rounded-lg bg-[#160E0C]/90 border border-[#6E4438] text-[#FDE047] font-bold">
                진형 조각 {formationFragments.toLocaleString()}
              </span>
              <span className="px-2.5 py-1.5 rounded-lg bg-[#160E0C]/90 border border-[#6E4438] text-[#F5C469] font-bold">
                은화 {gold.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="p-4 space-y-4">
            {(() => {
              const remainingGeuksal = FORMATION_WEAPON_DEFS.filter(
                (w) => !formationWeaponGeuksal[w.id]
              );
              const allFragCost =
                remainingGeuksal.length * Math.max(10, GEUKSAL_WEAPON_FRAGMENT_COST - 3);
              const allGoldCost =
                remainingGeuksal.length * Math.max(750, GEUKSAL_WEAPON_GOLD_COST - 200);
              const canConvertAll =
                Boolean(onConvertFormationWeaponGeuksal) &&
                remainingGeuksal.length > 0 &&
                formationFragments >= allFragCost &&
                gold >= allGoldCost;

              return (
                <>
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
                        무기 공명 공+{weaponBonusSummary.atkPct.toFixed(1)}% · 책+{weaponBonusSummary.magPct.toFixed(1)}%
                      </span>
                    </div>

                    <button
                      type="button"
                      data-testid="convert-geuksal-all"
                      disabled={!canConvertAll}
                      onClick={() => {
                        if (!onConvertFormationWeaponGeuksal) return;
                        const res = onConvertFormationWeaponGeuksal('ALL');
                        setFeedback(res.message);
                      }}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap border ${
                        remainingGeuksal.length === 0
                          ? 'bg-[#251E12] border-[#E5BC66]/70 text-[#F5D689] cursor-default'
                          : canConvertAll
                          ? 'bg-gradient-to-b from-[#B93C2C] to-[#7A2016] hover:brightness-110 border-[#FCA5A5] text-[#FFF3EC] cursor-pointer shadow'
                          : 'bg-[#1D1514] border-[#3F2B28] text-[#7D6662] cursor-not-allowed'
                      }`}
                    >
                      {remainingGeuksal.length === 0
                        ? '전 진형 무기 극살류 변환 완료'
                        : `전 종 일괄 극살 변환 (조각 ${allFragCost} · ${allGoldCost.toLocaleString()}은)`}
                    </button>
                  </div>

                  {/* Filter Bar */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {(
                      [
                        { id: 'ALL', label: `전체 (${FORMATION_WEAPON_DEFS.length}종)` },
                        { id: 'CONVERTED', label: `극살류 완료 (${weaponBonusSummary.geuksalCount})` },
                        { id: 'PENDING', label: `미변환 (${remainingGeuksal.length})` },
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

                  {/* 8 Formation Weapons Grid */}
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
                        !isConverted &&
                        formationFragments >= GEUKSAL_WEAPON_FRAGMENT_COST &&
                        gold >= GEUKSAL_WEAPON_GOLD_COST;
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
                            title={`${w.name} 상세정보 보기`}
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
                            title={`${w.name} 상세정보 보기`}
                            className="p-3 flex items-start gap-2.5 flex-1 cursor-pointer hover:bg-white/[0.02] transition-colors"
                          >
                            <ItemArt
                              name={w.name}
                              slot="WEAPON"
                              rarity={isConverted ? 'MYTHIC' : 'EPIC'}
                              size="sm"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="text-[11px] font-bold text-[#E5BC66] truncate">
                                공명 진형: {matchedLabels}
                              </div>
                              <p className="text-[11px] text-[#C8B598] leading-snug line-clamp-2">
                                {w.description}
                              </p>
                              <div className="text-[10px] font-mono-num text-[#FFB8A8]">
                                {isConverted
                                  ? '공명 ×1.28 · 치명 +1.0% · 방관 +1.5% 활성'
                                  : '변환 시 공명 ×1.28 · 치명 +1.0% · 방관 +1.5%'}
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
                                const res = onConvertFormationWeaponGeuksal(w.id);
                                setFeedback(res.message);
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
                                : `극살류 변환 (조각 ${GEUKSAL_WEAPON_FRAGMENT_COST} · ${GEUKSAL_WEAPON_GOLD_COST.toLocaleString()}은)`}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* TAB 2: RPG TRAITS (EXCLUSIVELY UPGRADABLE WITH TRAINING TOKENS) */}
      {subTab === 'RPG_TRAITS' && (
        <div className="grid grid-cols-1 @xl:grid-cols-12 gap-4">
          <div className="@xl:col-span-8 rounded-xl bg-gradient-to-b from-[#1F160F] to-[#150F0B] border-2 border-[#6E5333] overflow-hidden shadow-xl">
            <div className="relative p-4 border-b border-[#4D3A27] flex flex-wrap items-center justify-between gap-2">
              <SmartImg
                src={BACKDROP_TRAINING_COURTYARD}
                alt="전군 특성강화"
                className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
              />
              <div className="relative z-10 flex items-center gap-2.5">
                <div
                  onClick={() =>
                    inspectGeneric({
                      title: '전군 특성강화 연마 비전',
                      subtitle: '연무 증표 전용 영구 전투 패시브',
                      badge: '특성강화 안내',
                      imageUrl: SUPPLY_ART.scroll,
                      summary: '개별 특성 카드를 클릭하면 단계별 수치 상승폭과 소모 증표 상세 정보를 볼 수 있습니다.',
                    })
                  }
                  title="클릭하여 특성강화 상세 안내 보기"
                  className="w-10 h-10 rounded-lg overflow-hidden border border-[#5ED098]/75 bg-[#111D16] shrink-0 shadow cursor-pointer hover:ring-2 hover:ring-[#7BE3B0]"
                >
                  <SmartImg src={SUPPLY_ART.scroll} alt="특성 비전" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#FFF1D6] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#5ED098]" />
                    <span>전군 특성강화 연마 (연무 증표 전용)</span>
                  </h2>
                  <p className="text-[11px] text-[#C8B598] mt-0.5">
                    회피·치명·마방·피해 경감·스턴·흡혈 등 영구 전투 특성 연마
                  </p>
                </div>
              </div>
              <div className="relative z-10 flex items-center gap-2 flex-wrap">
                <div className="rounded-lg bg-[#11241A]/95 border border-[#5ED098]/70 px-3 py-1.5 text-xs font-mono-num">
                  보유 증표 <strong className="text-[#5ED098] tabular-nums">{trainingTokens}</strong>
                </div>
                {onUnlockTrainingArmySystemGlobal && (() => {
                  const cost = getTrainingArmySystemGlobalUnlockCost('RPG_TRAITS', rpgTraitLevels as Record<string, number>);
                  return resolvedGlobalUnlocks.rpgTraitsGlobal ? (
                    <span className="px-2.5 py-1.5 rounded-lg bg-[#1A3B29] border border-[#5ED098] text-[11px] font-bold text-[#86EFAC]">
                      전장·시나리오 해금 완료
                    </span>
                  ) : (
                    <button
                      type="button"
                      data-testid="unlock-rpg-traits-global"
                      onClick={() => setFeedback(onUnlockTrainingArmySystemGlobal('RPG_TRAITS').message)}
                      className="px-3 py-1.5 rounded-lg bg-[#3A2713] hover:bg-[#52381C] border border-[#E5B85C] text-[11px] font-extrabold text-[#FFE099] cursor-pointer shadow"
                    >
                      전장·시나리오 전체 해금 ({cost.gold.toLocaleString()}은 · 증표 {cost.tokens})
                    </button>
                  );
                })()}
              </div>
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

            <div className="p-4 grid grid-cols-1 @md:grid-cols-2 gap-3">
              {RPG_TRAIT_DEFS.filter(
                (def) => traitCategoryFilter === 'ALL' || def.category === traitCategoryFilter
              ).map((def) => {
                const tid = def.id;
                const lv = rpgTraitLevels[tid] ?? 0;
                const maxed = lv >= def.maxLevel;
                const tokenCost = getRpgTraitUpgradeCost(tid, lv);
                const canUp = tokenCost !== null && trainingTokens >= tokenCost;
                const curVal = Math.round(lv * def.perLevelBonus * 10) / 10;
                const TraitIcon =
                  tid.includes('CRIT_DMG') || tid.includes('CRIT')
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
                      onClick={() => inspectRpgTrait(tid)}
                      title={`${def.name} 상세정보 보기`}
                      className="px-3 py-1.5 flex items-center justify-between gap-2 border-b border-black/35 cursor-pointer hover:brightness-110"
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
                      <div
                        onClick={() => inspectRpgTrait(tid)}
                        title={`${def.name} 상세정보 보기`}
                        className="flex items-start gap-2.5 cursor-pointer hover:bg-white/[0.02] rounded-lg transition-colors"
                      >
                        <div className="w-10 h-10 rounded-lg border border-[#8E6A3D]/80 hover:border-[#F5C469] bg-gradient-to-b from-[#2A1D12] to-[#17100A] flex flex-col items-center justify-center shrink-0">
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
                              const res = onUpgradeRpgTrait(tid);
                              setFeedback(res.message);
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

          {/* Live Hero RPG Stat Preview */}
          <div className="@xl:col-span-4 rounded-xl bg-gradient-to-b from-[#211710] to-[#150F0B] border-2 border-[#6E5333] p-4 space-y-3 shadow-xl">
            <div className="text-xs font-extrabold text-[#F5D689] flex items-center justify-between border-b border-[#4D3A27] pb-2">
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#F5B041]" />
                <span>실전 특성 적용 현황</span>
              </span>
              <select
                value={activeHero?.id ?? ''}
                onChange={(e) => setSelectedHeroId(e.target.value)}
                className="rounded bg-[#120D0A] border border-[#7E5D36] px-2 py-1 text-[11px] text-[#FAF0DC]"
              >
                {ownedHeroes.map((h) => (
                  <option key={h.id} value={h.id}>
                    {HERO_TEMPLATES[h.id]?.name ?? h.id}
                  </option>
                ))}
              </select>
            </div>

            {activeHero && previewHeroDerived && (
              <div className="space-y-2.5 text-xs font-mono-num">
                <div
                  onClick={() => inspectHero(activeHero.id)}
                  title={`${HERO_TEMPLATES[activeHero.id]?.name ?? activeHero.id} 상세정보 보기`}
                  className="relative overflow-hidden flex items-center gap-3 p-2.5 rounded-xl bg-[#120D0A] border border-[#7E5D36]/80 hover:border-[#E5B85C] cursor-pointer transition-colors"
                >
                  <HeroPortrait
                    src={resolveHeroPortraitUrl(activeHero, {
                      inventory: saveSnapshot.inventory,
                      specialRegiments: saveSnapshot.specialRegiments,
                      fallbackUrl: HERO_TEMPLATES[activeHero.id]?.portraitUrl ?? '',
                    })}
                    name={HERO_TEMPLATES[activeHero.id]?.name ?? activeHero.id}
                    promotionTier={activeHero.promotionTier}
                    size="sm"
                  />
                  <div>
                    <div className="font-extrabold text-sm text-[#FFF1D6]">
                      {HERO_TEMPLATES[activeHero.id]?.name}
                    </div>
                    <div className="text-[11px] text-[#DFC8AA] mt-0.5 tabular-nums">
                      공 {previewHeroDerived.derived.atk} · 책 {previewHeroDerived.derived.mag} · 방 {previewHeroDerived.derived.def}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] tabular-nums">
                  <div className="p-2.5 rounded-lg bg-[#120D0A] border border-[#4D3B28]">
                    <div className="text-[#A89477]">회피율</div>
                    <div className="font-black text-sm text-[#7DD3FC]">
                      {previewHeroDerived.derived.evadeRate}%
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#120D0A] border border-[#4D3B28]">
                    <div className="text-[#A89477]">치명 확률 / 피해</div>
                    <div className="font-black text-sm text-[#F5C469]">
                      {previewHeroDerived.derived.critRate}% / {previewHeroDerived.derived.critDmgPct}%
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#120D0A] border border-[#4D3B28]">
                    <div className="text-[#A89477]">마법 방어력</div>
                    <div className="font-black text-sm text-[#C794F0]">
                      {previewHeroDerived.derived.magDef}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#120D0A] border border-[#4D3B28]">
                    <div className="text-[#A89477]">피해 리덕션</div>
                    <div className="font-black text-sm text-[#5ED098]">
                      {previewHeroDerived.derived.dmgReductionPct}%
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#120D0A] border border-[#4D3B28]">
                    <div className="text-[#A89477]">스턴 적중</div>
                    <div className="font-black text-sm text-[#FFA598]">
                      +{previewHeroDerived.derived.stunAccuracyPct}%
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#120D0A] border border-[#4D3B28]">
                    <div className="text-[#A89477]">스턴 저항</div>
                    <div className="font-black text-sm text-[#86EFAC]">
                      {previewHeroDerived.derived.stunResistPct}%
                    </div>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-[#14231B] border border-[#447D5B] text-[11px] flex items-center justify-between">
                  <span className="text-[#B8EAD0] font-bold">전투 피해 흡혈</span>
                  <strong className="text-[#5ED098] text-xs">+{rpgTotals.lifeStealPct}%</strong>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom 연무장 Action Dock (무장 / 육성 / 군사시장 / 극살류 공방 / 목인장 / 출정) */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-xl bg-[#1A130D] border border-[#6E5436] shadow-lg">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar min-w-0">
          <button
            type="button"
            onClick={() => {
              if (activeHero) {
                setHeroInfoModal({ heroId: activeHero.id, tab: 'ABILITY' });
              } else if (onOpenHeroRoster) {
                onOpenHeroRoster();
              } else {
                openMarketTab('ORB_SHOP');
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] py-2 rounded-lg bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:brightness-110 border border-[#9E7B48] text-xs font-extrabold text-[#FFF0CE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-[#99D6FF]" />
            <span>무장</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (activeHero) {
                setNurtureModal({ heroId: activeHero.id, tab: 'SKILLS' });
              } else {
                setSubTab('RPG_TRAITS');
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] py-2 rounded-lg bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:brightness-110 border border-[#9E7B48] text-xs font-extrabold text-[#FFF0CE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowUpCircle className="w-3.5 h-3.5 text-[#7BE3B0]" />
            <span>육성</span>
          </button>
          <button
            type="button"
            onClick={() => openMarketTab('BOXES')}
            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] py-2 rounded-lg bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:brightness-110 border border-[#9E7B48] text-xs font-extrabold text-[#FFF0CE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#F2C15A]" />
            <span>군사시장</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('GEUKSAL_WORKSHOP')}
            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] py-2 rounded-lg bg-gradient-to-b from-[#5A2922] to-[#361712] hover:brightness-110 border border-[#E86D52] text-xs font-extrabold text-[#FFD7CD] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Hammer className="w-3.5 h-3.5 text-[#FF8C5A]" />
            <span>극살류 공방</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('SPARRING')}
            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] py-2 rounded-lg bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:brightness-110 border border-[#9E7B48] text-xs font-extrabold text-[#FFF0CE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Crosshair className="w-3.5 h-3.5 text-[#F5B041]" />
            <span>목인장 · 모의전</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (onOpenScenario) {
              onOpenScenario('SPECIAL_BATTLEFIELD');
            } else {
              onLaunchTrainingBattle(TRAINING_DEFAULT_BF_ID);
            }
          }}
          className="inline-flex items-center gap-1.5 px-4 sm:px-5 min-h-[40px] py-2 rounded-full bg-gradient-to-b from-[#3E8F64] to-[#1D5234] hover:brightness-110 border-2 border-[#7CE2AC] text-xs font-black text-white shadow whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>시나리오 출정</span>
        </button>
      </div>

      {/* 무장 정보 모달 (IMG_8758, 8764-8769) */}
      {heroInfoModal && roster[heroInfoModal.heroId] && (
        <TrainingHeroInfoModal
          hero={roster[heroInfoModal.heroId]}
          saveSnapshot={saveSnapshot}
          gold={gold}
          trainingTokens={trainingTokens}
          initialTab={heroInfoModal.tab}
          onClose={() => setHeroInfoModal(null)}
          onOpenNurture={(tab = 'SKILLS') => {
            const hid = heroInfoModal.heroId;
            setHeroInfoModal(null);
            setNurtureModal({ heroId: hid, tab });
          }}
          onUnlockSkillGlobal={(hid, sid) =>
            onUnlockTrainingSkillGlobal
              ? onUnlockTrainingSkillGlobal(hid, sid)
              : { ok: false, message: '해금 기능을 사용할 수 없습니다.' }
          }
          onUnlockFormationGlobal={(hid, fid) =>
            onUnlockTrainingFormationGlobal
              ? onUnlockTrainingFormationGlobal(hid, fid)
              : { ok: false, message: '해금 기능을 사용할 수 없습니다.' }
          }
          onUnlockAttrGlobal={(hid, key) =>
            onUnlockTrainingAttrGlobal
              ? onUnlockTrainingAttrGlobal(hid, key)
              : { ok: false, message: '해금 기능을 사용할 수 없습니다.' }
          }
          onFeedback={setFeedback}
        />
      )}

      {/* 연무장 통합 육성 모달 (IMG_8759-8761) */}
      {nurtureModal && roster[nurtureModal.heroId] && (
        <TrainingNurtureModal
          hero={roster[nurtureModal.heroId]}
          saveSnapshot={saveSnapshot}
          seasonState={normalizedSeason}
          nurtureInventory={normalizedNurtureInv}
          gold={gold}
          trainingTokens={trainingTokens}
          initialTab={nurtureModal.tab}
          onClose={() => setNurtureModal(null)}
          onSelectHero={(hid) => {
            setSelectedHeroId(hid);
            setNurtureModal((prev) => (prev ? { ...prev, heroId: hid } : null));
          }}
          onLearnOrUpgradeSkillDirect={(hid, sid, mode) =>
            onLearnOrUpgradeTrainingSkillDirect
              ? onLearnOrUpgradeTrainingSkillDirect(hid, sid, mode)
              : { ok: false, message: '스킬 육성 핸들러가 연결되지 않았습니다.' }
          }
          onToggleSkill={onToggleTrainingSkill}
          onSaveCustomCategory={(cid, name, ids) =>
            onSaveCustomSkillCategory
              ? onSaveCustomSkillCategory(cid, name, ids)
              : { ok: false, message: '분류 저장 핸들러가 연결되지 않았습니다.' }
          }
          onAddCustomCategory={(name) =>
            onAddCustomSkillCategory
              ? onAddCustomSkillCategory(name)
              : { ok: false, categoryId: 'custom_1', message: '분류 추가 불가' }
          }
          onNurtureFormation={(hid, fid, mode) =>
            onNurtureTrainingFormation
              ? onNurtureTrainingFormation(hid, fid, mode)
              : { ok: false, message: '진형 육성 핸들러가 연결되지 않았습니다.' }
          }
          onUseAttrBook={(hid, bid, mode) =>
            onUseTrainingAttrBook
              ? onUseTrainingAttrBook(hid, bid, mode)
              : { ok: false, message: '속성 육성 핸들러가 연결되지 않았습니다.' }
          }
          onQuickNurtureAttrs={(hid) =>
            onQuickNurtureTrainingAttrs
              ? onQuickNurtureTrainingAttrs(hid)
              : { ok: false, message: '단축 육성 핸들러가 연결되지 않았습니다.' }
          }
          onUnlockSkillGlobal={(hid, sid) =>
            onUnlockTrainingSkillGlobal
              ? onUnlockTrainingSkillGlobal(hid, sid)
              : { ok: false, message: '해금 핸들러가 연결되지 않았습니다.' }
          }
          onUnlockFormationGlobal={(hid, fid) =>
            onUnlockTrainingFormationGlobal
              ? onUnlockTrainingFormationGlobal(hid, fid)
              : { ok: false, message: '해금 핸들러가 연결되지 않았습니다.' }
          }
          onUnlockAttrGlobal={(hid, key) =>
            onUnlockTrainingAttrGlobal
              ? onUnlockTrainingAttrGlobal(hid, key)
              : { ok: false, message: '해금 핸들러가 연결되지 않았습니다.' }
          }
          onSavePlan={(planName) =>
            onSaveTrainingPlan
              ? onSaveTrainingPlan(planName)
              : { ok: false, message: '방안 저장 불가' }
          }
          onLoadPlan={(planId) =>
            onLoadTrainingPlan
              ? onLoadTrainingPlan(planId)
              : { ok: false, message: '방안 불러오기 불가' }
          }
          onFeedback={setFeedback}
        />
      )}

      {/* 군비 편대 편성 모달 */}
      {showSquadPickerModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3"
          onClick={() => setShowSquadPickerModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-xl border-2 border-[#B38B4D] bg-[#221810] p-4 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#5B442A] pb-2">
              <h3 className="text-sm font-extrabold text-[#FFE6B0]">
                {normalizedSeason.activeSquadTab}편대 무장 편성 (최대 5명)
              </h3>
              <button
                type="button"
                onClick={() => setShowSquadPickerModal(false)}
                className="text-[#DFC89E] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-80 overflow-y-auto pr-1">
              {ownedHeroes.map((h) => {
                const tpl = HERO_TEMPLATES[h.id];
                if (!tpl) return null;
                const inSquad = (normalizedSeason.squads[normalizedSeason.activeSquadTab] ?? []).includes(h.id);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      if (!onToggleTrainingSquadHero) return;
                      setFeedback(onToggleTrainingSquadHero(normalizedSeason.activeSquadTab, h.id).message);
                    }}
                    className={`p-2 rounded-lg border flex items-center gap-2 text-left cursor-pointer ${
                      inSquad
                        ? 'bg-[#1A3525] border-[#5ED098] text-[#ECFDF5]'
                        : 'bg-[#16100B] border-[#4A3825] text-[#DFCAA2]'
                    }`}
                  >
                    <HeroPortrait
                      src={resolveHeroPortraitUrl(h, {
                        inventory: saveSnapshot.inventory,
                        specialRegiments: saveSnapshot.specialRegiments,
                        fallbackUrl: tpl.portraitUrl,
                      })}
                      name={tpl.name}
                      promotionTier={h.promotionTier}
                      size="xs"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-extrabold truncate">{tpl.name}</div>
                      <div className="text-[10px] text-[#B8A280]">
                        {inSquad ? '편성 중' : '대기'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
      </div>

      {/* 연무장 통합 도움말 모달 */}
      {showTrainingHelpModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3"
          onClick={() => setShowTrainingHelpModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl border-2 border-[#B38B4D] bg-[#221810] p-4 space-y-2.5 shadow-2xl text-xs text-[#E7D8BE] leading-relaxed"
          >
            <div className="flex items-center justify-between border-b border-[#5B442A] pb-2">
              <h3 className="text-sm font-extrabold text-[#FFE6B0]">연무장 육성 · 해금 규칙 안내</h3>
              <button
                type="button"
                onClick={() => setShowTrainingHelpModal(false)}
                className="text-[#DFC89E] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p>1. <strong className="text-[#FFE099]">연무장 전용 육성:</strong> 스킬 육성, 진형 육성, 속성 육성 및 특성강화는 연무장에서만 배양·강화할 수 있으며 기본적으로 연무장 전투에만 적용됩니다.</p>
            <p>2. <strong className="text-[#7BE3B0]">장수육성 동기화:</strong> 장수육성에서 키운 병서·장재·명장·장비·진법은 연무장에서도 동일하게 적용되며, 병서로 올린 속성은 속성 3회 제한 횟수를 공유합니다.</p>
            <p>3. <strong className="text-[#93C5FD]">전장·시나리오 공용 해금:</strong> 연무장에서 배운 스킬·진형·속성·특성은 추가 비용(은화 + 연무 증표)을 지불해 해금하면 모든 전장과 시나리오에서도 사용 가능합니다.</p>
          </div>
        </div>
      )}

      {/* 연무장 군사 시장 모달 (IMG_8847) */}
      {showMilitaryMarketModal && (
        <TrainingMilitaryMarketModal
          roster={roster}
          selectedHeroId={selectedHeroId}
          gold={gold}
          fame={fame}
          wood={wood}
          stone={stone}
          stones={stones}
          trainingTokens={trainingTokens}
          formationFragments={formationFragments}
          rpgTraitLevels={rpgTraitLevels}
          heroStatShopLevels={heroStatShopLevels}
          trainingSupplies={trainingSupplies}
          activeTrainingSupplyId={activeTrainingSupplyId}
          trainingGlobalUnlocks={resolvedGlobalUnlocks}
          unlockedFormations={unlockedFormations}
          formationLevels={formationLevels}
          formationGrades={formationGrades}
          geukUnlockedFormations={geukUnlockedFormations}
          orbBag={orbBag}
          storedTrainingSkillBooks={storedTrainingSkillBooks}
          trainingGachaPullCount={trainingGachaPullCount}
          saveSnapshot={saveSnapshot}
          initialTab={marketInitialTab}
          onSelectHero={(hid) => setSelectedHeroId(hid)}
          onBuyMarketBox={onBuyTrainingMarketBox}
          onExchangeCurrency={onExchangeTrainingMarketCurrency}
          onUpgradeRpgTrait={onUpgradeRpgTrait}
          onBuyHeroStatShopItem={onBuyHeroStatShopItem}
          onBuyTrainingSupply={onBuyTrainingSupply}
          onSelectTrainingSupply={onSelectTrainingSupply}
          onUnlockFormation={onUnlockFormation}
          onUpgradeFormationDoctrine={onUpgradeFormationDoctrine}
          onCraftFormationWithFragments={onCraftFormationWithFragments}
          onSetFormationGradeTier={onSetFormationGradeTier}
          onUseOrbOnHero={onUseOrbOnHero}
          onPullTrainingGacha={onPullTrainingGacha}
          onDrawTrainingSkillChoices={onDrawTrainingSkillChoices}
          onConfirmTrainingSkillChoice={onConfirmTrainingSkillChoice}
          onUseStoredTrainingBook={onUseStoredTrainingBook}
          onToggleTrainingSkill={onToggleTrainingSkill}
          onUpgradeSkill={onUpgradeSkill}
          onFeedback={setFeedback}
          onClose={() => setShowMilitaryMarketModal(false)}
        />
      )}
    </div>
  );
};
