import React, { useEffect, useMemo, useState } from 'react';
import {
  Swords,
  Dices,
  Sparkles,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  ArrowUpCircle,
  Users,
  Layers,
  Flame,
  Compass,
  Package,
  ShoppingBag,
  Lock,
  Unlock,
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
  Skull,
  X,
} from 'lucide-react';
import {
  BACKDROP_BARRACKS_ARMORY,
  BACKDROP_IMPERIAL_SCROLL,
  BACKDROP_TRAINING_COURTYARD,
  ENEMY_TEMPLATES,
  FACTION_INFO,
  FORMATIONS,
  FORMATION_CRAFT_FRAGMENT_COST,
  FORMATION_WEAPON_DEFS,
  GEUKSAL_WEAPON_FRAGMENT_COST,
  GEUKSAL_WEAPON_GOLD_COST,
  GEUK_GRADE_UNLOCK_FRAGMENTS,
  GEUK_GRADE_UNLOCK_GOLD,
  HERO_TEMPLATES,
  ORB_DEFS,
  ORB_GRADES,
  ORB_STAT_BONUS_CAP,
  SKILLS,
  SUPPLY_ART,
  TROOP_CLASSES,
} from '../data/gameData';
import {
  MAX_TRAINING_SKILLS,
  TRAINING_GROUND_SKILL_IDS,
  TRAINING_GROUND_SKILLS,
} from '../data/skillExpansionData';
import {
  HERO_STAT_SHOP_ITEMS,
  MAX_TRAINING_CONSCRIPT_COUNT,
  RPG_TRAIT_DEFS,
  TRAINING_BATTLEFIELDS,
  TRAINING_BATTLEFIELD_BUFFS,
  TRAINING_DAILY_DRILLS,
  TRAINING_MASTERY_RANKS,
  TRAINING_SUPPLIES,
  TrainingMarketBoxId,
  TrainingMarketExchangeId,
  TrainingMarketPurchaseOutcome,
  createDefaultTrainingNurtureInventory,
  createDefaultTrainingSeasonState,
  evaluateBattlefieldReadiness,
  evaluateTrainingMasteryRank,
  getArmyRpgTraitTotals,
  getDailyTrainingDrillProgress,
  getHeroStatShopCost,
  getRpgTraitUpgradeCost,
  getTrainingArmySystemGlobalUnlockCost,
  getTrainingBattlefieldMastery,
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
  SkillDef,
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
  MAX_FORMATION_LEVEL,
  MAX_SKILL_LEVEL,
  TRAINING_GACHA_PRICES,
  TRAINING_SKILL_DRAW_COST,
  calculateHeroCoreAndDerived,
  getArmyFormationWeaponBonuses,
  getFormationGradeDef,
  getFormationUpgradeCost,
  getHeroActiveTroopClass,
  getHeroOrbBonusStats,
  getPromotionLabel,
  getSkillBookGradeColor,
  getSkillBookGradeLabel,
  getSkillBookInitialLevel,
  getSkillEffectDetails,
  getSkillGradeBadgeLabel,
  getSkillGradeColor,
  getSkillMaxLevel,
  getSkillPromoteCost,
  hasSkillLevelSystem,
  normalizeOrbBag,
  parseSkillBookKey,
  resolveHeroPortraitUrl,
} from '../utils/combatMath';
import { evaluateFamilyUnion } from '../data/familyUnionData';
import { useDetailInspect } from '../context/DetailInspectContext';
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
import { ItemArt } from './ItemArt';
import { OrbArt } from './OrbArt';
import { FormationShapeIcon } from './BattleFormationSprite';
import { SmartImg } from './SmartImg';
import { TrainingSparringArena } from './TrainingSparringArena';
import { WorldBossPanel } from './WorldBossPanel';
import { DuelArenaPanel } from './DuelArenaPanel';
import { HeroInfoTabId, TrainingHeroInfoModal } from './training/TrainingHeroInfoModal';
import { NurtureTabId, TrainingNurtureModal } from './training/TrainingNurtureModal';
import { TrainingMilitaryMarketModal } from './training/TrainingMilitaryMarketModal';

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
}

export type TrainingSubTab =
  | 'BATTLEFIELD'
  | 'WORLD_BOSS'
  | 'DUEL'
  | 'SPARRING'
  | 'RPG_TRAITS'
  | 'FORMATIONS'
  | 'ORB_SHOP'
  | 'SKILLS';

const SKILL_TYPE_KO: Record<SkillDef['type'], string> = {
  PHYSICAL: '물리',
  STRATAGEM: '책략',
  HEAL: '치유',
  SUPPORT: '보조',
};

const TRAINING_SUPPLY_IDS = Object.keys(TRAINING_SUPPLIES) as TrainingSupplyId[];
const ALL_FORMATION_IDS = Object.keys(FORMATIONS) as FormationId[];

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
}) => {
  const {
    inspectHero,
    inspectEnemy,
    inspectSupply,
    inspectBattlefield,
    inspectOrb,
    inspectFormation,
    inspectFormationWeapon,
    inspectRpgTrait,
    inspectStatShop,
    inspectSkill,
    inspectGeneric,
  } = useDetailInspect();
  const ownedHeroes = useMemo(() => Object.values(roster), [roster]);
  const [subTab, setSubTab] = useState<TrainingSubTab>(initialSubTab ?? 'BATTLEFIELD');
  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab, subTabNonce]);
  const [eraFilter, setEraFilter] = useState<'ALL' | 'THREE_KINGDOMS' | 'GOGURYEO' | 'WORLD_HISTORY'>('ALL');
  const [bfSpecialFilter, setBfSpecialFilter] = useState<'ALL' | 'CLAIMABLE' | 'UNCLEARED'>('ALL');
  const [bfDiffOverride, setBfDiffOverride] = useState<Record<string, MissionDifficulty>>({});
  const [selectedBattlefieldId, setSelectedBattlefieldId] = useState<string>(
    () => TRAINING_BATTLEFIELDS[0]?.id ?? 'tb_baekma_blitz'
  );
  const [showMasteryDrawer, setShowMasteryDrawer] = useState(false);
  const [traitCategoryFilter, setTraitCategoryFilter] = useState<'ALL' | 'OFFENSE' | 'DEFENSE' | 'CONTROL'>('ALL');
  const [formationFilter, setFormationFilter] = useState<'ALL' | 'UNLOCKED' | 'LOCKED'>('ALL');
  const [orbUseCount, setOrbUseCount] = useState<1 | 5 | 'MAX'>(1);
  const [statShopFilter, setStatShopFilter] = useState<'ALL' | 'CORE' | 'COMBAT'>('ALL');
  const [skillCatalogFilter, setSkillCatalogFilter] = useState<'ALL' | 'PHYSICAL' | 'STRATAGEM' | 'SUPPORT' | 'UNLEARNED'>('ALL');
  const [selectedHeroId, setSelectedHeroId] = useState<string>(
    () => ownedHeroes[0]?.id ?? ''
  );
  const [selectedOrbStat, setSelectedOrbStat] = useState<keyof CoreStats>('str');
  const [gachaResults, setGachaResults] = useState<TrainingSkillGachaResult[]>([]);
  const [pendingSkillChoices, setPendingSkillChoices] = useState<{
    heroId: string;
    choices: TrainingSkillChoiceOption[];
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [teachModalBook, setTeachModalBook] = useState<{
    skillId: string;
    grade: SkillBookGrade;
  } | null>(null);
  const [heroInfoModal, setHeroInfoModal] = useState<{ heroId: string; tab?: HeroInfoTabId } | null>(null);
  const [nurtureModal, setNurtureModal] = useState<{ heroId: string; tab?: NurtureTabId } | null>(null);
  const [showSquadPickerModal, setShowSquadPickerModal] = useState(false);
  const [showTrainingHelpModal, setShowTrainingHelpModal] = useState(false);
  const [showMilitaryMarketModal, setShowMilitaryMarketModal] = useState(false);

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

  const unclaimedBfMilestoneCount = useMemo(
    () =>
      TRAINING_BATTLEFIELDS.reduce((sum, bf) => {
        const m = getTrainingBattlefieldMastery(
          bf,
          trainingBattlefieldClears[bf.id] ?? 0,
          trainingMasteryClaims
        );
        return sum + (m.canClaimFirst ? 1 : 0) + (m.canClaimMaster ? 1 : 0);
      }, 0),
    [trainingBattlefieldClears, trainingMasteryClaims]
  );

  const partyAvgLv = useMemo(() => {
    const deployedHeroes = saveSnapshot.deployedIds
      .map((id) => roster[id])
      .filter((h): h is HeroInstance => Boolean(h));
    const pool =
      deployedHeroes.length > 0
        ? deployedHeroes
        : [...ownedHeroes].sort((a, b) => b.level - a.level).slice(0, 4);
    if (pool.length === 0) return 5;
    return Math.round((pool.reduce((s, h) => s + h.level, 0) / pool.length) * 10) / 10;
  }, [saveSnapshot.deployedIds, roster, ownedHeroes]);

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

  const trainingSkillCatalog = useMemo(
    () =>
      TRAINING_GROUND_SKILL_IDS.map(
        (id) => TRAINING_GROUND_SKILLS[id] ?? SKILLS[id]
      ).filter(Boolean),
    []
  );

  const storedBookEntries = useMemo(() => {
    const list: {
      key: string;
      skillId: string;
      grade: SkillBookGrade;
      count: number;
      skill: SkillDef;
    }[] = [];
    for (const [key, count] of Object.entries(storedTrainingSkillBooks ?? {})) {
      if (!count || count <= 0) continue;
      const parsed = parseSkillBookKey(key);
      if (!parsed) continue;
      const sk = SKILLS[parsed.skillId];
      if (!sk || !TRAINING_GROUND_SKILL_IDS.includes(parsed.skillId)) continue;
      list.push({
        key,
        skillId: parsed.skillId,
        grade: parsed.grade,
        count,
        skill: sk,
      });
    }
    const gradeOrder: SkillBookGrade[] = ['LEGEND', 'S', 'A', 'B', 'C'];
    return list.sort((a, b) => {
      const gDiff = gradeOrder.indexOf(a.grade) - gradeOrder.indexOf(b.grade);
      if (gDiff !== 0) return gDiff;
      return a.skill.name.localeCompare(b.skill.name);
    });
  }, [storedTrainingSkillBooks]);

  const totalStoredTrainingBooks = useMemo(
    () => storedBookEntries.reduce((sum, e) => sum + e.count, 0),
    [storedBookEntries]
  );

  const handleSpinGacha = (count: 1 | 10) => {
    const res = onPullTrainingGacha(count);
    if (!res.ok) {
      setFeedback(res.reason ?? '연무장 스킬 뽑기에 실패했습니다.');
      return;
    }
    setGachaResults(res.results);
    setFeedback(
      `연무장 비전 스킬 ${res.results.length}권을 획득해 연무장 서고에 보관했습니다!`
    );
  };

  const handleDrawThreeChoices = () => {
    if (!activeHero || !onDrawTrainingSkillChoices) return;
    const res = onDrawTrainingSkillChoices(activeHero.id);
    if (!res.ok) {
      setFeedback(res.reason ?? '연무장 비전 선택지 생성에 실패했습니다.');
      return;
    }
    setPendingSkillChoices({ heroId: activeHero.id, choices: res.choices });
    setFeedback(
      `${HERO_TEMPLATES[activeHero.id]?.name ?? activeHero.id}에게 미보유 연무장 비전 ${res.choices.length}종이 제시되었습니다. 원하는 1종을 직접 선택해 습득하세요.`
    );
  };

  const handlePickTrainingChoice = (choice: TrainingSkillChoiceOption) => {
    if (!pendingSkillChoices || !onConfirmTrainingSkillChoice) return;
    const res = onConfirmTrainingSkillChoice(pendingSkillChoices.heroId, choice);
    setFeedback(res.message);
    if (res.ok) {
      setPendingSkillChoices(null);
    }
  };

  return (
    <div
      data-testid="training-ground-view"
      className="flex-1 min-h-0 h-full flex flex-col gap-1.5 overflow-hidden"
    >
      {/* Pinned Top Sub-tabs Strip for Immediate One-Screen Navigation */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-1.5 rounded-xl bg-[#1A130D] border-2 border-[#7E5D36] px-2.5 py-1.5 shadow-md">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full flex-1 min-w-[200px]">
          {(
            [
              {
                id: 'BATTLEFIELD',
                label: unclaimedBfMilestoneCount > 0 ? `연무 전장 (${unclaimedBfMilestoneCount})` : '연무 전장 · 보급',
                icon: Flame,
              },
              {
                id: 'WORLD_BOSS',
                label: `패왕 토벌 (${Math.max(0, 3 - (saveSnapshot.worldBossAttemptsToday ?? 0))}/3)`,
                icon: Skull,
              },
              {
                id: 'DUEL',
                label: `천하 일기토 (${(saveSnapshot.duelClearedStages ?? []).length}/10)`,
                icon: Swords,
              },
              { id: 'SPARRING', label: '목인장', icon: Crosshair },
              { id: 'RPG_TRAITS', label: '특성강화', icon: ShieldCheck },
              { id: 'FORMATIONS', label: '진형 연마', icon: Compass },
              { id: 'ORB_SHOP', label: '보주 · 상점', icon: Sparkles },
              { id: 'SKILLS', label: '비전 스킬', icon: Dices },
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
      {subTab === 'BATTLEFIELD' && (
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
                onClick={() => setShowMilitaryMarketModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-b from-[#594127] to-[#362514] hover:brightness-110 border border-[#DFB468] text-xs font-extrabold text-[#FFE9B8] whitespace-nowrap cursor-pointer shadow"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#F5C469]" />
                <span>군사시장</span>
              </button>
              <button
                type="button"
                onClick={() => setSubTab('ORB_SHOP')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:brightness-110 border border-[#9E7B48] text-xs font-extrabold text-[#FFF0CE] whitespace-nowrap cursor-pointer shadow"
              >
                <Package className="w-3.5 h-3.5 text-[#F5B041]" />
                <span>연무 보물</span>
              </button>
            </div>

            {/* Bottom-Right Green Circular 출정 Medallion (IMG_8846) */}
            <button
              type="button"
              data-testid="courtyard-launch-battle"
              onClick={() => {
                const targetBf =
                  TRAINING_BATTLEFIELDS.find((b) => b.id === selectedBattlefieldId) ??
                  TRAINING_BATTLEFIELDS[0];
                if (targetBf) {
                  onLaunchTrainingBattle(targetBf.id, bfDiffOverride[targetBf.id]);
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

      {/* TAB 1: TRAINING BATTLEFIELDS & EXCLUSIVE SUPPLIES */}
      {subTab === 'BATTLEFIELD' && (
        <div className="space-y-4">
          {/* Training Supplies Strip — Military Market Style Cards */}
          <div
            data-testid="training-supplies-panel"
            className="rounded-xl bg-gradient-to-b from-[#21160F] to-[#16100B] border-2 border-[#7E5D36] p-4 space-y-3 shadow-xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4D3A26] pb-2.5">
              <div className="flex items-center gap-2.5">
                <div
                  onClick={() =>
                    inspectGeneric({
                      title: '연무장 전용 보급품',
                      subtitle: '출정 전 1종 장착 소모성 군수품',
                      badge: '군수 보급 안내',
                      imageUrl: SUPPLY_ART.supply,
                      summary: '각 연무 보급품 카드를 누르면 공격력·책략·방어·치명·회피·마법방어·연무 증표 추가 획득 등 상세 효과를 확인할 수 있습니다.',
                    })
                  }
                  title="클릭하여 연무 보급품 안내 보기"
                  className="w-9 h-9 rounded-lg overflow-hidden border border-[#D4A853]/80 bg-[#120D09] shrink-0 cursor-pointer hover:ring-2 hover:ring-[#E5B85C]"
                >
                  <SmartImg src={SUPPLY_ART.supply} alt="연무 보급품" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                    <span>연무장 전용 보급품 (출정 전 1종 장착)</span>
                  </h2>
                  <p className="text-[11px] text-[#CBB89A]">
                    연무 전장 전용 군수품 · 그림이나 이름을 누르면 상세 효과를 확인합니다
                  </p>
                </div>
              </div>
              {activeTrainingSupplyId && (
                <button
                  type="button"
                  onClick={() => onSelectTrainingSupply(null)}
                  className="px-2.5 py-1 rounded border border-[#7C603A] bg-[#241A12] hover:bg-[#342519] text-[11px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
                >
                  장착 해제 ({TRAINING_SUPPLIES[activeTrainingSupplyId].name})
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-4 gap-3">
              {TRAINING_SUPPLY_IDS.map((sid) => {
                const sup = TRAINING_SUPPLIES[sid];
                const qty = trainingSupplies[sid] ?? 0;
                const isEquipped = activeTrainingSupplyId === sid;
                const canBuy = gold >= sup.goldCost && trainingTokens >= sup.tokenCost;
                const statSummary = [
                  sup.atkPct > 0 ? `공+${sup.atkPct}%` : null,
                  sup.magPct > 0 ? `책+${sup.magPct}%` : null,
                  sup.defPct > 0 ? `방+${sup.defPct}%` : null,
                  sup.critBonus > 0 ? `치명+${sup.critBonus}%` : null,
                  sup.evadeBonus > 0 ? `회피+${sup.evadeBonus}%` : null,
                  sup.magDefBonus > 0 ? `마방+${sup.magDefBonus}` : null,
                  sup.dmgRedBonus > 0 ? `경감+${sup.dmgRedBonus}%` : null,
                  sup.stunAccBonus > 0 ? `스턴+${sup.stunAccBonus}%` : null,
                  sup.stunResBonus > 0 ? `저항+${sup.stunResBonus}%` : null,
                  sup.tokenYieldBonusPct > 0 ? `증표+${sup.tokenYieldBonusPct}%` : null,
                  sup.startSpBonus ? `기력+${sup.startSpBonus}` : null,
                ]
                  .filter(Boolean)
                  .slice(0, 3)
                  .join(' · ');
                return (
                  <div
                    key={sid}
                    data-testid={`supply-card-${sid}`}
                    className={`rounded-xl border-2 overflow-hidden flex flex-col justify-between shadow-lg transition-all ${
                      isEquipped
                        ? 'bg-[#17281E] border-[#5ED098]'
                        : 'bg-[#18110C] border-[#785936]'
                    }`}
                  >
                    {/* Military-Market Rarity Header Strip */}
                    <div
                      onClick={() => inspectSupply(sid)}
                      title={`${sup.name} 상세정보 보기`}
                      className="px-2.5 py-1.5 flex items-center justify-between gap-1.5 border-b border-black/35 cursor-pointer hover:brightness-110"
                      style={{
                        background: isEquipped
                          ? 'linear-gradient(135deg, #1E5A3A 0%, #103522 100%)'
                          : 'linear-gradient(135deg, #6E4F27 0%, #443017 100%)',
                      }}
                    >
                      <span className="text-xs font-extrabold text-[#FFF6DE] truncate flex items-center gap-1">
                        <span className="text-[10px] font-display px-1 py-0.5 rounded bg-black/35 text-[#F7D788] shrink-0">
                          {sup.hanja}
                        </span>
                        <span className="truncate">{sup.name}</span>
                      </span>
                      <span className="text-[10.5px] font-mono-num font-black px-1.5 py-0.5 rounded bg-black/45 text-[#FFE59E] shrink-0 tabular-nums">
                        보유 {qty}
                      </span>
                    </div>

                    <div
                      onClick={() => inspectSupply(sid)}
                      title={`${sup.name} 상세정보 보기`}
                      className="p-2.5 flex items-center gap-2.5 flex-1 cursor-pointer hover:bg-white/[0.03] transition-colors"
                    >
                      <div className="w-14 h-14 rounded-lg overflow-hidden border-2 border-[#C89B4F]/75 hover:border-[#F5D689] bg-[#0F0B08] shrink-0 shadow transition-colors">
                        <SmartImg src={sup.imageUrl} alt={sup.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="text-[11px] font-bold text-[#F5D689] truncate">
                          {sup.subtitle}
                        </div>
                        <div className="text-[11px] font-mono-num font-bold text-[#95EBBF] leading-snug">
                          {statSummary || sup.description}
                        </div>
                      </div>
                    </div>

                    <div className="px-2.5 pb-2.5 flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => {
                          const res = onBuyTrainingSupply(sid);
                          setFeedback(res.message);
                        }}
                        className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                          canBuy
                            ? 'bg-gradient-to-b from-[#49341F] to-[#2F2114] hover:brightness-115 border border-[#A47E49] text-[#FFE8B3] cursor-pointer'
                            : 'bg-[#1D1610] border border-[#32271D] text-[#6D5D4C] cursor-not-allowed'
                        }`}
                      >
                        구매 ({sup.goldCost}은{sup.tokenCost > 0 ? ` · 증표 ${sup.tokenCost}` : ''})
                      </button>
                      <button
                        type="button"
                        disabled={qty <= 0 && !isEquipped}
                        onClick={() => onSelectTrainingSupply(isEquipped ? null : sid)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                          isEquipped
                            ? 'bg-[#246141] border border-[#5ED098] text-[#D7FFE9] cursor-pointer'
                            : qty > 0
                            ? 'bg-gradient-to-b from-[#335C8A] to-[#234164] hover:brightness-110 border border-[#6FB7F6]/60 text-white cursor-pointer'
                            : 'bg-[#1D1610] border border-[#32271D] text-[#6D5D4C] cursor-not-allowed'
                        }`}
                      >
                        {isEquipped ? '적용 중' : '장착'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Training Ground Battlefields with Portrait-First Cards, Mastery Stars, Readiness & World History Eras */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#FFEBC4] flex items-center gap-1.5 flex-1 min-w-[200px]">
                <Flame className="w-4 h-4 text-[#F5B041] shrink-0" />
                <span>연무장 특수 전장 · 삼국지 · 고구려 & 세계사 명전투 (연무 증표 유일 수급처)</span>
              </h2>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'ALL', label: `전체 (${TRAINING_BATTLEFIELDS.length})` },
                    {
                      id: 'THREE_KINGDOMS',
                      label: `삼국지 대전 (${TRAINING_BATTLEFIELDS.filter((b) => b.eraCategory === 'THREE_KINGDOMS').length})`,
                    },
                    {
                      id: 'GOGURYEO',
                      label: `고구려 (${TRAINING_BATTLEFIELDS.filter((b) => b.eraCategory === 'GOGURYEO').length})`,
                    },
                    {
                      id: 'WORLD_HISTORY',
                      label: `세계사 명전투 (${TRAINING_BATTLEFIELDS.filter((b) => b.eraCategory === 'WORLD_HISTORY').length})`,
                    },
                  ] as const
                ).map((ef) => (
                  <button
                    key={ef.id}
                    type="button"
                    onClick={() => setEraFilter(ef.id)}
                    className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      eraFilter === ef.id
                        ? 'bg-[#D4A853] text-[#17110A]'
                        : 'bg-[#1B130E] border border-[#4E3A26] text-[#D7C3A3] hover:border-[#A47D44]'
                    }`}
                  >
                    {ef.label}
                  </button>
                ))}
                {(
                  [
                    { id: 'ALL', label: '전체 보기' },
                    {
                      id: 'CLAIMABLE',
                      label: `포상 가능 (${unclaimedBfMilestoneCount})`,
                    },
                    {
                      id: 'UNCLEARED',
                      label: `미돌파 (${TRAINING_BATTLEFIELDS.filter((b) => (trainingBattlefieldClears[b.id] ?? 0) === 0).length})`,
                    },
                  ] as const
                ).map((sf) => (
                  <button
                    key={sf.id}
                    type="button"
                    onClick={() => setBfSpecialFilter(sf.id)}
                    className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      bfSpecialFilter === sf.id
                        ? 'bg-[#2C6B4B] border border-[#7BE3B0] text-[#E6FFF2]'
                        : 'bg-[#15110C] border border-[#3E3122] text-[#B8A589] hover:border-[#7A6344]'
                    }`}
                  >
                    {sf.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 @xl:grid-cols-2 gap-3.5">
              {TRAINING_BATTLEFIELDS.filter((bf) => {
                if (eraFilter !== 'ALL' && bf.eraCategory !== eraFilter) return false;
                const m = getTrainingBattlefieldMastery(
                  bf,
                  trainingBattlefieldClears[bf.id] ?? 0,
                  trainingMasteryClaims
                );
                if (bfSpecialFilter === 'CLAIMABLE') return m.canClaimFirst || m.canClaimMaster;
                if (bfSpecialFilter === 'UNCLEARED') return m.clears === 0;
                return true;
              }).map((bf) => {
                const buff = TRAINING_BATTLEFIELD_BUFFS[bf.buffId];
                const activeSup = activeTrainingSupplyId
                  ? TRAINING_SUPPLIES[activeTrainingSupplyId]
                  : null;
                const bonusTokenPct = activeSup?.tokenYieldBonusPct ?? 0;
                const selectedDiff = (bfDiffOverride[bf.id] ?? bf.difficulty) as MissionDifficulty;
                const scaleMult = selectedDiff > bf.difficulty ? 1 + (selectedDiff - bf.difficulty) * 0.14 : 1;
                const estTokens = Math.round(
                  bf.tokenReward * scaleMult * (1 + bonusTokenPct / 100)
                );
                const estGold = Math.round(bf.goldReward * scaleMult);
                const mastery = getTrainingBattlefieldMastery(
                  bf,
                  trainingBattlefieldClears[bf.id] ?? 0,
                  trainingMasteryClaims
                );
                const readiness = evaluateBattlefieldReadiness(bf, selectedDiff, partyAvgLv);
                const recommendedLv = readiness.recommendedLv;
                const isSelectedCard = selectedBattlefieldId === bf.id;
                const enemyRosterItems = [bf.bossId, ...bf.escortIds].map((eid, idx) => ({
                  id: eid,
                  isBoss: idx === 0,
                  name:
                    idx === 0
                      ? bf.bossCustomName ?? (ENEMY_TEMPLATES[eid]?.name ?? eid)
                      : bf.escortCustomNames?.[idx - 1] ?? (ENEMY_TEMPLATES[eid]?.name ?? eid),
                }));
                const diffOptions = Array.from(
                  new Set<MissionDifficulty>([bf.difficulty, 11, 12, 13, 14, 15].filter((d) => d >= bf.difficulty) as MissionDifficulty[])
                );
                const diffBadgeLabel =
                  selectedDiff >= 15
                    ? '절대극한Ⅴ (Lv.15)'
                    : selectedDiff === 14
                    ? '초월Ⅳ (Lv.14)'
                    : selectedDiff >= 11
                    ? `신화${['Ⅰ', 'Ⅱ', 'Ⅲ'][selectedDiff - 11]} (Lv.${selectedDiff})`
                    : `난이도 ${selectedDiff}`;
                return (
                  <div
                    key={bf.id}
                    data-testid={`training-bf-${bf.id}`}
                    onClick={() => setSelectedBattlefieldId(bf.id)}
                    className={`rounded-xl border bg-gradient-to-b from-[#1D140E] to-[#130D09] p-3 sm:p-3.5 flex flex-col justify-between gap-3 shadow-lg transition-colors ${
                      isSelectedCard ? 'border-[#E5B85C]' : 'border-[#6E5333]'
                    }`}
                  >
                    {/* Top Split: Uncropped Portrait Hero Frame + Clean Scenario Identity */}
                    <div className="flex items-stretch gap-3 sm:gap-3.5">
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedBattlefieldId(bf.id);
                          inspectBattlefield(bf.id, selectedDiff);
                        }}
                        title={`${bf.name} 전장·적 편성 상세보기`}
                        className="relative w-28 sm:w-32 aspect-[3/4] shrink-0 rounded-xl overflow-hidden border-2 border-[#D4A853]/85 hover:border-[#FFE5A8] bg-[#120D0A] shadow-[0_10px_24px_rgba(0,0,0,0.75)] cursor-pointer transition-all group"
                      >
                        <SmartImg
                          src={bf.imageUrl}
                          alt={bf.name}
                          style={getPortraitImgStyle(bf.imageUrl, 'tall')}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/55 via-transparent to-transparent"
                        />
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 border border-[#D4A853]/60 text-[9.5px] font-mono-num font-black text-[#F5D689]">
                          {'★'.repeat(mastery.stars)}{'☆'.repeat(3 - mastery.stars)}
                        </span>
                        <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/70 border border-[#D4A853]/60 text-[9.5px] font-bold text-[#FFE5A8]">
                          상세
                        </span>
                      </div>

                      <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5 py-0.5">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-bold">
                            <span
                              className={
                                bf.eraCategory === 'WORLD_HISTORY'
                                  ? 'text-[#C4B5FD]'
                                  : bf.eraCategory === 'GOGURYEO'
                                  ? 'text-[#7BE3B0]'
                                  : 'text-[#F5D689]'
                              }
                            >
                              {bf.eraLabel}
                            </span>
                            <span className="text-[#6E5940]" aria-hidden="true">·</span>
                            <span
                              className={`font-mono-num tabular-nums ${
                                selectedDiff >= 11 ? 'text-[#FF9E87]' : 'text-[#E7C278]'
                              }`}
                            >
                              {diffBadgeLabel}
                            </span>
                            <span className="text-[#6E5940]" aria-hidden="true">·</span>
                            <span className="font-mono-num tabular-nums text-[#DFCAA2]">
                              권장 Lv.{recommendedLv}
                            </span>
                            <span className="text-[#6E5940]" aria-hidden="true">·</span>
                            <span
                              className={`font-mono-num px-1.5 py-0.2 rounded border text-[10px] ${
                                readiness.verdictTone === 'DOMINANT'
                                  ? 'bg-[#173022] border-[#5ED098]/70 text-[#86EFAC]'
                                  : readiness.verdictTone === 'EVEN'
                                  ? 'bg-[#1D2A38] border-[#6FB7F6]/70 text-[#93C5FD]'
                                  : readiness.verdictTone === 'TOUGH'
                                  ? 'bg-[#352613] border-[#F5B041]/70 text-[#FCD34D]'
                                  : 'bg-[#361715] border-[#F87171]/70 text-[#FCA5A5]'
                              }`}
                            >
                              {readiness.verdictLabel}
                            </span>
                            <span className="text-[#6E5940]" aria-hidden="true">·</span>
                            <span className="font-mono-num tabular-nums text-[#9BE8BA]">
                              {mastery.clears > 0 ? `${mastery.clears}회 돌파` : '미돌파'}
                            </span>
                          </div>

                          <h3
                            onClick={(e) => {
                              e.stopPropagation();
                              inspectBattlefield(bf.id, selectedDiff);
                            }}
                            className="text-sm sm:text-base font-extrabold text-[#FFF3D8] hover:text-[#FFE099] leading-snug cursor-pointer"
                          >
                            {bf.name}
                          </h3>
                          <p className="text-xs font-semibold text-[#E5B85C] leading-snug">
                            {bf.subtitle}
                          </p>
                          <p className="text-[11px] sm:text-xs text-[#D4C3A8] leading-relaxed">
                            {bf.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1 pt-0.5">
                          <span className="text-[10.5px] font-mono-num text-[#9E8B70] mr-0.5">적 편성:</span>
                          {enemyRosterItems.map((enItem, idx) => (
                            <button
                              key={`${enItem.id}_${idx}`}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                inspectEnemy({
                                  enemyId: enItem.id,
                                  customName: enItem.name,
                                  isBoss: enItem.isBoss,
                                  level: recommendedLv,
                                  difficulty: selectedDiff,
                                });
                              }}
                              title={`${enItem.name} 상세정보 보기`}
                              className={`px-1.5 py-0.5 rounded text-[10.5px] font-bold border transition-colors cursor-pointer ${
                                enItem.isBoss
                                  ? 'bg-[#351713] border-[#D4755E]/70 text-[#FFC6B8] hover:border-[#FFA996]'
                                  : 'bg-[#1D150F] border-[#5E4933]/70 text-[#E6D6BC] hover:border-[#D4A853]'
                              }`}
                            >
                              {enItem.isBoss ? `★${enItem.name}` : enItem.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Battlefield Buff, Milestones, Difficulty Picker & CTAs */}
                    <div className="space-y-2.5">
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          inspectBattlefield(bf.id, selectedDiff);
                        }}
                        title="클릭하여 전장 버프 및 지형 상세 보기"
                        className="rounded-lg bg-[#231912] hover:bg-[#2C1F16] border border-[#8A6736]/60 hover:border-[#D4A853]/80 px-2.5 py-2 space-y-0.5 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#F5D689]">
                          <span className="truncate">전장 버프 · {buff.name}</span>
                          <span className="text-[11px] font-mono-num text-[#7DD3FC] shrink-0">
                            {bf.weather}
                          </span>
                        </div>
                        <p className="text-xs text-[#E6DAC5] leading-snug">{buff.summary}</p>
                      </div>

                      {/* Breakthrough Milestones */}
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          data-testid={`claim-bf-first-${bf.id}`}
                          disabled={!mastery.canClaimFirst || !onClaimBattlefieldMilestone}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!onClaimBattlefieldMilestone) return;
                            const res = onClaimBattlefieldMilestone(bf.id, 'FIRST');
                            setFeedback(res.message);
                          }}
                          className={`px-2 py-1.5 rounded-lg border text-[10.5px] font-bold whitespace-nowrap truncate ${
                            mastery.firstClaimed
                              ? 'bg-[#16271D] border-[#426D52] text-[#86EFAC] cursor-default'
                              : mastery.canClaimFirst
                              ? 'bg-gradient-to-b from-[#3E8F64] to-[#21593A] border-[#7CE2AC] text-white cursor-pointer shadow'
                              : 'bg-[#130E0A] border-[#382B1E] text-[#7D6C58] cursor-not-allowed'
                          }`}
                        >
                          {mastery.firstClaimed
                            ? '초회 돌파 완료'
                            : mastery.canClaimFirst
                            ? `초회 포상 (+${mastery.firstReward.tokens}증표)`
                            : `초회 목표 (0/1승)`}
                        </button>
                        <button
                          type="button"
                          data-testid={`claim-bf-master-${bf.id}`}
                          disabled={!mastery.canClaimMaster || !onClaimBattlefieldMilestone}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!onClaimBattlefieldMilestone) return;
                            const res = onClaimBattlefieldMilestone(bf.id, 'MASTER');
                            setFeedback(res.message);
                          }}
                          className={`px-2 py-1.5 rounded-lg border text-[10.5px] font-bold whitespace-nowrap truncate ${
                            mastery.masterClaimed
                              ? 'bg-[#261D10] border-[#967335] text-[#FDE68A] cursor-default'
                              : mastery.canClaimMaster
                              ? 'bg-gradient-to-b from-[#D4A853] to-[#9B6F22] border-[#FFE5A8] text-[#181007] cursor-pointer shadow'
                              : 'bg-[#130E0A] border-[#382B1E] text-[#7D6C58] cursor-not-allowed'
                          }`}
                        >
                          {mastery.masterClaimed
                            ? '10회 제패 완료'
                            : mastery.canClaimMaster
                            ? `10회 제패 (+${mastery.masterReward.tokens}증표·보주)`
                            : `10회 제패 (${Math.min(10, mastery.clears)}/10)`}
                        </button>
                      </div>

                      {diffOptions.length > 1 && (
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                          <span className="text-[11px] font-semibold text-[#A8967B] whitespace-nowrap shrink-0 mr-0.5">
                            도전 난이도:
                          </span>
                          {diffOptions.map((d) => {
                            const activeD = selectedDiff === d;
                            const label =
                              d === bf.difficulty
                                ? `기본 ${d}`
                                : d === 15
                                ? '절대극한Ⅴ'
                                : d === 14
                                ? '초월Ⅳ'
                                : `신화${['Ⅰ', 'Ⅱ', 'Ⅲ'][d - 11]}`;
                            return (
                              <button
                                key={d}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedBattlefieldId(bf.id);
                                  setBfDiffOverride((prev) => ({ ...prev, [bf.id]: d }));
                                }}
                                className={`px-2.5 py-1 min-h-[30px] rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                                  activeD
                                    ? 'bg-[#A83A20] border border-[#FF9E87] text-white'
                                    : 'bg-[#120D0A] border border-[#493725] text-[#C8B59B] hover:text-white'
                                }`}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          data-testid={`sim-tb-${bf.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedBattlefieldId(bf.id);
                            setSubTab('SPARRING');
                          }}
                          className="min-h-[44px] px-3 py-2.5 rounded-xl bg-[#241A12] hover:bg-[#35261A] border border-[#8E6A3D] text-xs font-extrabold text-[#FFE5A8] inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Crosshair className="w-3.5 h-3.5 text-[#7BE3B0]" />
                          <span>모의전</span>
                        </button>
                        <button
                          type="button"
                          data-testid={`launch-tb-${bf.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedBattlefieldId(bf.id);
                            onLaunchTrainingBattle(bf.id, selectedDiff);
                          }}
                          className="flex-1 min-h-[44px] py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#E5B85C] to-[#BC882E] hover:brightness-110 active:scale-[0.99] text-[#1A1108] text-xs sm:text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer shadow"
                        >
                          <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                          <span className="font-mono-num tabular-nums truncate">
                            출정 ({estGold.toLocaleString()}은 · 증표 +{estTokens})
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 1.2: WORLD BOSS RAID (패왕 토벌전) */}
      {subTab === 'WORLD_BOSS' && (
        <div data-testid="training-world-boss-panel">
          <WorldBossPanel
            save={saveSnapshot}
            compact={compact}
            onStartBattle={(m) => onLaunchWorldBossMission?.(m)}
            onClaimMilestone={(msId) =>
              onClaimWorldBossMilestone
                ? onClaimWorldBossMilestone(msId)
                : '토벌전 보상 핸들러가 연결되지 않았습니다.'
            }
          />
        </div>
      )}

      {/* TAB 1.3: DUEL ARENA (천하 일기토) */}
      {subTab === 'DUEL' && (
        <div data-testid="training-duel-panel">
          <DuelArenaPanel
            save={saveSnapshot}
            compact={compact}
            onRecordDuelResult={(payload) => onRecordDuelResult?.(payload)}
          />
        </div>
      )}

      {/* TAB 1.5: INTERACTIVE WOODEN DUMMY & SQUAD SIMULATOR */}
      {subTab === 'SPARRING' && (
        <div data-testid="training-sparring-panel">
          <TrainingSparringArena
            roster={roster}
            activeHero={activeHero}
            onSelectHero={setSelectedHeroId}
            saveSnapshot={saveSnapshot}
            activeTrainingSupplyId={activeTrainingSupplyId}
            dummyRecords={trainingDummyRecords}
            initialBattlefieldId={selectedBattlefieldId}
            initialDifficulty={bfDiffOverride[selectedBattlefieldId]}
            onRecordDummyStrike={(dmg, knockedDown) => onRecordDummyStrike?.(dmg, knockedDown)}
            onRecordSimRun={() => onRecordSimRun?.()}
            onLaunchTrainingBattle={onLaunchTrainingBattle}
          />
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

      {/* TAB 3: FORMATION LEVELING, JIN/GEUK GRADE, FRAGMENT CRAFTING & GEUKSAL WEAPONS */}
      {subTab === 'FORMATIONS' && (
        <div
          data-testid="training-formations-panel"
          className="rounded-xl bg-gradient-to-b from-[#1F160F] to-[#140E0A] border-2 border-[#7E5D36] overflow-hidden shadow-xl"
        >
          <div className="relative p-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#4D3A27]">
            <SmartImg
              src={BACKDROP_BARRACKS_ARMORY}
              alt="진형 연마 공방"
              className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none"
            />
            <div className="relative z-10 flex items-center gap-2.5">
              <div
                onClick={() =>
                  inspectGeneric({
                    title: '진형 연마 · 도해·극살 공방',
                    subtitle: '진(眞)·극(極) 등급 · 조각 제작',
                    badge: '병법 진형 안내',
                    imageUrl: SUPPLY_ART.flagHeavyCav,
                    summary: '각 진형 도해나 극살류 무기 카드를 클릭하면 전열/후열 보너스, 상성 우위 진형, 극(極) 등급 강화폭을 확인할 수 있습니다.',
                  })
                }
                title="클릭하여 진형 공방 안내 보기"
                className="w-10 h-10 rounded-lg overflow-hidden border border-[#D4A853]/80 bg-[#120D09] shrink-0 shadow cursor-pointer hover:ring-2 hover:ring-[#E5B85C]"
              >
                <SmartImg src={SUPPLY_ART.flagHeavyCav} alt="진형 군기" className="w-full h-full object-cover" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-[#FFF1D6] flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-[#F5B041]" />
                  <span>진형 진(眞)·극(極) 등급 · 조각 제작 · Lv 연마</span>
                </h2>
                <p className="text-[11px] text-[#C8B598] mt-0.5">
                  조각으로 미해금 진형 제작 · 극(極) 개방 시 전 능력치 추가 상승
                </p>
              </div>
            </div>
            <div className="relative z-10 text-xs font-mono-num text-[#DFC8AA] rounded-lg bg-[#120C08]/85 border border-[#5E462B] px-3 py-1.5">
              은화 <strong className="text-[#F5C469]">{gold.toLocaleString()}</strong> · 목{' '}
              <strong className="text-[#9BE8BA]">{wood}</strong> · 석{' '}
              <strong className="text-[#B3D7FF]">{stone}</strong> · 증표{' '}
              <strong className="text-[#5ED098]">{trainingTokens}</strong> · 조각{' '}
              <strong data-testid="training-formation-fragments" className="text-[#FDE047]">{formationFragments}</strong>
            </div>
          </div>

          <div className="p-4 space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'ALL', label: `전체 진형 (${ALL_FORMATION_IDS.length})` },
                { id: 'UNLOCKED', label: `해금 완료 (${unlockedFormations.length})` },
                { id: 'LOCKED', label: `미해금 (${ALL_FORMATION_IDS.length - unlockedFormations.length})` },
              ] as const
            ).map((ff) => (
              <button
                key={ff.id}
                type="button"
                onClick={() => setFormationFilter(ff.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                  formationFilter === ff.id
                    ? 'bg-[#D4A853] text-[#17110A]'
                    : 'bg-[#120D0A] border border-[#4D3A27] text-[#CBB89A] hover:border-[#8E6A3D]'
                }`}
              >
                {ff.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-3">
            {ALL_FORMATION_IDS.filter((fid) => {
              const isUnl = unlockedFormations.includes(fid);
              if (formationFilter === 'UNLOCKED') return isUnl;
              if (formationFilter === 'LOCKED') return !isUnl;
              return true;
            }).map((fid) => {
              const f = FORMATIONS[fid];
              const isUnlocked = unlockedFormations.includes(fid);
              const fLv = formationLevels[fid] ?? 1;
              const fGrade = getFormationGradeDef(fLv);
              const gradeTier: FormationGradeTier = formationGrades[fid] ?? 'JIN';
              const isGeukUnlocked = geukUnlockedFormations.includes(fid);
              const isArcane =
                fid === 'BAGUA' ||
                fid === 'BAISHUI' ||
                fid === 'HEXAGRAM' ||
                fid === 'IRON_BUCKET';
              const craftFragCost = isArcane
                ? FORMATION_CRAFT_FRAGMENT_COST + 10
                : FORMATION_CRAFT_FRAGMENT_COST;
              const canCraftWithFrags = !isUnlocked && formationFragments >= craftFragCost;
              const nextGrade =
                fLv < MAX_FORMATION_LEVEL ? getFormationGradeDef(fLv + 1) : null;
              const upCost = getFormationUpgradeCost(fLv);
              const canUpgrade =
                isUnlocked &&
                upCost !== null &&
                gold >= upCost.gold &&
                wood >= upCost.wood &&
                stone >= upCost.stone;
              const unlockGold = 1200;
              const unlockTokens = 25;
              const canUnlock = !isUnlocked && gold >= unlockGold && trainingTokens >= unlockTokens;
              const canUnlockOrSwitchGeuk =
                isUnlocked &&
                (isGeukUnlocked ||
                  (gold >= GEUK_GRADE_UNLOCK_GOLD &&
                    formationFragments >= GEUK_GRADE_UNLOCK_FRAGMENTS));

              return (
                <div
                  key={fid}
                  data-testid={`training-formation-${fid}`}
                  className={`rounded-xl border-2 overflow-hidden flex flex-col justify-between shadow-lg ${
                    isUnlocked
                      ? gradeTier === 'GEUK'
                        ? 'bg-[#19130C] border-[#D4A853]'
                        : 'bg-[#140F0B] border-[#6E5333]'
                      : 'bg-[#18121B] border-[#664B8A]'
                  }`}
                >
                  <div
                    onClick={() => inspectFormation(fid)}
                    title={`${f.name} 상세정보 보기`}
                    className="px-3 py-1.5 flex items-center justify-between gap-2 border-b border-black/40 cursor-pointer hover:brightness-110"
                    style={{
                      background: !isUnlocked
                        ? 'linear-gradient(135deg, #4B2A73 0%, #2B1745 100%)'
                        : gradeTier === 'GEUK'
                        ? 'linear-gradient(135deg, #B47B17 0%, #6D4408 100%)'
                        : 'linear-gradient(135deg, #5A4125 0%, #372614 100%)',
                    }}
                  >
                    <span className="text-xs font-extrabold text-[#FFF7E2] truncate">
                      {f.name}
                    </span>
                    {isUnlocked ? (
                      <span className="text-[10.5px] font-mono-num font-black text-[#FFE89E] shrink-0">
                        {fGrade.grade} Lv.{fLv} · {gradeTier === 'GEUK' ? '극(極)' : '진(眞)'}
                      </span>
                    ) : (
                      <span className="text-[10.5px] font-bold text-[#E9D5FF] inline-flex items-center gap-0.5 shrink-0">
                        <Lock className="w-3 h-3" /> 미해금
                      </span>
                    )}
                  </div>

                  <div
                    onClick={() => inspectFormation(fid)}
                    title={`${f.name} 진형 상세 보기`}
                    className="p-3 space-y-2 flex-1 cursor-pointer hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-12 h-12 rounded-xl border border-[#8E6A3D]/80 hover:border-[#F5D689] bg-gradient-to-b from-[#281C12] to-[#140E09] flex items-center justify-center shrink-0 shadow">
                        <FormationShapeIcon formationId={fid} active={gradeTier === 'GEUK'} className="w-8 h-8" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="text-[11px] font-bold text-[#E0B96B] truncate">{f.roleTag}</div>
                        <div className="text-[10.5px] text-[#86EFAC] truncate">
                          우위: {f.beatsList.map((id) => FORMATIONS[id].name.split(' ')[0]).join(' · ')}
                        </div>
                        <div className="text-[10.5px] text-[#A8C9F0] truncate">
                          {f.frontBonusLabel} / {f.backBonusLabel}
                        </div>
                      </div>
                    </div>
                    <p className="text-[11px] text-[#CBB89A] leading-snug line-clamp-2">{f.description}</p>
                  </div>
                  <div className="px-3 pb-3">

                  {!isUnlocked ? (
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        data-testid={`craft-formation-${fid}`}
                        disabled={!canCraftWithFrags || !onCraftFormationWithFragments}
                        onClick={() => {
                          if (!onCraftFormationWithFragments) return;
                          const res = onCraftFormationWithFragments(fid);
                          setFeedback(res.message);
                        }}
                        className={`w-full py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                          canCraftWithFrags && onCraftFormationWithFragments
                            ? 'bg-gradient-to-b from-[#C99C4A] to-[#8F6B32] text-[#1A120A] cursor-pointer shadow'
                            : 'bg-[#1B1510] border border-[#3E3022] text-[#7D6C58] cursor-not-allowed'
                        }`}
                      >
                        <Hammer className="w-3.5 h-3.5" />
                        <span>조각 제작 (조각 {craftFragCost}개)</span>
                      </button>
                      <button
                        type="button"
                        data-testid={`unlock-formation-${fid}`}
                        disabled={!canUnlock}
                        onClick={() => {
                          const res = onUnlockFormation(fid);
                          setFeedback(res.message);
                        }}
                        className={`w-full py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                          canUnlock
                            ? 'bg-[#4C2C7A] hover:bg-[#5E3796] border border-[#C084FC] text-white cursor-pointer'
                            : 'bg-[#1D1724] text-[#7D6E91] cursor-not-allowed'
                        }`}
                      >
                        <Unlock className="w-3.5 h-3.5" />
                        <span>증표 해금 ({unlockGold}은 · 증표 {unlockTokens})</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {/* 진 / 극 등급 전환 */}
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          data-testid={`formation-grade-jin-${fid}`}
                          disabled={!onSetFormationGradeTier || gradeTier === 'JIN'}
                          onClick={() => {
                            if (!onSetFormationGradeTier) return;
                            const res = onSetFormationGradeTier(fid, 'JIN');
                            setFeedback(res.message);
                          }}
                          className={`py-1 px-2 rounded text-[11px] font-bold border whitespace-nowrap ${
                            gradeTier === 'JIN'
                              ? 'bg-[#2C2117] border-[#D4A853] text-[#FFF3D6]'
                              : 'bg-[#15100C] hover:bg-[#241B13] border-[#4A3828] text-[#CBB89A] cursor-pointer'
                          }`}
                        >
                          진(眞) 등급
                        </button>
                        <button
                          type="button"
                          data-testid={`formation-grade-geuk-${fid}`}
                          disabled={!onSetFormationGradeTier || gradeTier === 'GEUK' || !canUnlockOrSwitchGeuk}
                          onClick={() => {
                            if (!onSetFormationGradeTier) return;
                            const res = onSetFormationGradeTier(fid, 'GEUK');
                            setFeedback(res.message);
                          }}
                          className={`py-1 px-2 rounded text-[11px] font-bold border whitespace-nowrap ${
                            gradeTier === 'GEUK'
                              ? 'bg-[#422D12] border-[#F5C469] text-[#FFE08A]'
                              : canUnlockOrSwitchGeuk
                              ? 'bg-[#2B1F11] hover:bg-[#3F2C17] border-[#B88635] text-[#F5D689] cursor-pointer'
                              : 'bg-[#15110E] border-[#33271D] text-[#70604E] cursor-not-allowed'
                          }`}
                        >
                          {isGeukUnlocked
                            ? gradeTier === 'GEUK'
                              ? '극(極) 적용 중'
                              : '극(極) 전환'
                            : `극 개방 (${GEUK_GRADE_UNLOCK_GOLD}은·조각${GEUK_GRADE_UNLOCK_FRAGMENTS})`}
                        </button>
                      </div>

                      {upCost && nextGrade ? (
                        <button
                          type="button"
                          data-testid={`upgrade-formation-${fid}`}
                          disabled={!canUpgrade}
                          onClick={() => {
                            onUpgradeFormationDoctrine(fid);
                            setFeedback(`${f.name} 진형이 ${nextGrade.grade}등급(Lv.${fLv + 1})으로 승급했습니다.`);
                          }}
                          className={`w-full py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                            canUpgrade
                              ? 'bg-[#2E7D46] hover:bg-[#3A9A57] text-white cursor-pointer'
                              : 'bg-[#1C1611] text-[#6E5D4C] cursor-not-allowed'
                          }`}
                        >
                          {nextGrade.grade}등급 연마 ({upCost.gold}은 · {upCost.wood}목 · {upCost.stone}석)
                        </button>
                      ) : (
                        <div className="w-full py-1.5 rounded-lg bg-[#2A2012] border border-[#E5BC66]/60 text-center text-xs font-extrabold text-[#F5C469]">
                          SS 최고 등급 연마 완료
                        </div>
                      )}
                    </div>
                  )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 진형 극살류 무기 제작/변환 공방 */}
          {(() => {
            const weaponBonusSummary = getArmyFormationWeaponBonuses(
              formationWeaponLevels,
              saveSnapshot.formationId,
              formationWeaponGeuksal
            );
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
              <div
                data-testid="training-geuksal-weapons"
                className="rounded-xl bg-[#14100C] border-2 border-[#7E5333] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A3222] pb-2.5">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#FFE4B5] flex items-center gap-1.5">
                      <Hammer className="w-4 h-4 text-[#FF8C5A]" />
                      <span>진형 극살류(極殺流) 무기 변환 공방 ({weaponBonusSummary.geuksalCount}/{FORMATION_WEAPON_DEFS.length}종)</span>
                    </h3>
                    <p className="text-[11px] text-[#CBB89A] mt-0.5">
                      진형 조각을 소모해 모든 진형 무기를 극살류 형태로 변환합니다. 변환된 무기는 공명 위력이 1.28배 강화되고 치명 +1.0% · 방관 +1.5%가 추가됩니다.
                    </p>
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
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap border ${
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

                <div className="grid grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-4 gap-2.5">
                  {FORMATION_WEAPON_DEFS.map((w) => {
                    const isConverted = Boolean(formationWeaponGeuksal[w.id]);
                    const wLv = formationWeaponLevels[w.id] ?? 0;
                    const canConvert =
                      Boolean(onConvertFormationWeaponGeuksal) &&
                      !isConverted &&
                      formationFragments >= GEUKSAL_WEAPON_FRAGMENT_COST &&
                      gold >= GEUKSAL_WEAPON_GOLD_COST;
                    const matchedLabels = w.matchedFormations
                      .map((fid) => FORMATIONS[fid]?.name.split(' ')[0] ?? fid)
                      .join('·');

                    return (
                      <div
                        key={w.id}
                        data-testid={`geuksal-weapon-${w.id}`}
                        className={`rounded-xl border-2 overflow-hidden flex flex-col justify-between shadow-lg ${
                          isConverted
                            ? 'bg-gradient-to-b from-[#2A1715] to-[#1A100F] border-[#E86D52]'
                            : 'bg-[#19130E] border-[#5D432B]'
                        }`}
                      >
                        <div
                          onClick={() => inspectFormationWeapon(w.id)}
                          title={`${w.name} 상세정보 보기`}
                          className="px-2.5 py-1.5 flex items-center justify-between gap-1.5 border-b border-black/40 cursor-pointer hover:brightness-110"
                          style={{
                            background: isConverted
                              ? 'linear-gradient(135deg, #B93224 0%, #681810 100%)'
                              : 'linear-gradient(135deg, #564028 0%, #342617 100%)',
                          }}
                        >
                          <span className="text-xs font-extrabold text-[#FFF5E2] truncate">
                            {isConverted ? `극살 · ${w.name}` : w.name}
                          </span>
                          <span className="text-[10px] font-mono-num font-black px-1.5 py-0.5 rounded bg-black/40 text-[#FFE2BD] shrink-0">
                            {isConverted ? `극살 Lv.${wLv}` : `일반 Lv.${wLv}`}
                          </span>
                        </div>

                        <div
                          onClick={() => inspectFormationWeapon(w.id)}
                          title={`${w.name} 상세정보 보기`}
                          className="p-2.5 flex items-start gap-2.5 flex-1 cursor-pointer hover:bg-white/[0.02] transition-colors"
                        >
                          <ItemArt
                            name={w.name}
                            slot="WEAPON"
                            rarity={isConverted ? 'MYTHIC' : 'EPIC'}
                            size="xs"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="text-[10.5px] font-bold text-[#E5BC66] truncate">
                              공명: {matchedLabels}
                            </div>
                            <p className="text-[10.5px] text-[#C8B598] leading-snug line-clamp-2">{w.description}</p>
                          </div>
                        </div>

                        <div className="px-2.5 pb-2.5">
                          <button
                            type="button"
                            data-testid={`convert-geuksal-${w.id}`}
                            disabled={!canConvert}
                            onClick={() => {
                              if (!onConvertFormationWeaponGeuksal) return;
                              const res = onConvertFormationWeaponGeuksal(w.id);
                              setFeedback(res.message);
                            }}
                            className={`w-full py-1.5 px-2 rounded-lg text-[11px] font-bold border whitespace-nowrap ${
                              isConverted
                                ? 'bg-[#2B1B18] border-[#E86D52]/70 text-[#FFB8A8] cursor-default'
                                : canConvert
                                ? 'bg-[#8F2B1E] hover:bg-[#B03526] border-[#FCA5A5]/70 text-white cursor-pointer'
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
              </div>
            );
          })()}
          </div>
        </div>
      )}

      {/* TAB 4: ORB ENGRAVING (MOVED FROM ROSTER) + HERO CAPABILITY SHOP */}
      {subTab === 'ORB_SHOP' && (
        <div className="grid grid-cols-1 @xl:grid-cols-12 gap-4">
          {/* Orb Engraving Panel */}
          <div
            data-testid="training-orb-panel"
            className="@xl:col-span-6 relative overflow-hidden rounded-xl bg-gradient-to-b from-[#21182E] to-[#150F1E] border-2 border-[#7E57B5] p-4 space-y-3 shadow-xl"
          >
            <SmartImg
              src={BACKDROP_IMPERIAL_SCROLL}
              alt="성혼보주 제단"
              className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
            />
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#4B366B] pb-2.5">
              <div className="flex items-center gap-2.5">
                <div
                  onClick={() => inspectOrb('MYTHIC')}
                  title="성혼보주 상세정보 보기"
                  className="w-10 h-10 rounded-lg border border-[#C084FC]/70 hover:border-[#F3E8FF] bg-[#1B1228] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <OrbArt grade="MYTHIC" size="xs" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#F3E8FF] flex items-center gap-1.5">
                    <span>성혼보주 각인 (영구 능력치 승화)</span>
                  </h2>
                  <p className="text-[11px] text-[#C8B4E3] mt-0.5">
                    보주 그림 또는 장수 초상화를 누르면 상세 정보를 확인할 수 있습니다
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono-num font-black px-2.5 py-1 rounded bg-[#140E1C] border border-[#6E4D99] text-[#E9D5FF]">
                보유 {totalOrbsOwned}개
              </span>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-2">
              {activeHero && HERO_TEMPLATES[activeHero.id] && (
                <HeroPortrait
                  src={resolveHeroPortraitUrl(activeHero, {
                    inventory: saveSnapshot.inventory,
                    specialRegiments: saveSnapshot.specialRegiments,
                    fallbackUrl: HERO_TEMPLATES[activeHero.id].portraitUrl,
                  })}
                  name={HERO_TEMPLATES[activeHero.id].name}
                  promotionTier={activeHero.promotionTier}
                  size="xs"
                  onClick={() => inspectHero(activeHero.id)}
                  title={`${HERO_TEMPLATES[activeHero.id].name} 상세정보 보기`}
                />
              )}
              <span className="text-xs font-bold text-[#D8B4FE]">각인 대상:</span>
              <select
                value={activeHero?.id ?? ''}
                onChange={(e) => setSelectedHeroId(e.target.value)}
                className="flex-1 rounded-lg bg-[#120E1A] border border-[#6E4D99] px-2.5 py-1.5 text-xs font-bold text-[#FAF5FF]"
              >
                {ownedHeroes.map((h) => (
                  <option key={h.id} value={h.id}>
                    {HERO_TEMPLATES[h.id]?.name ?? h.id} ({getPromotionLabel(h.promotionTier ?? 0)})
                  </option>
                ))}
              </select>
            </div>

            {activeHero && (() => {
              const orbBonus = getHeroOrbBonusStats(activeHero);
              const tpl = HERO_TEMPLATES[activeHero.id];
              const headroom = Math.max(0, ORB_STAT_BONUS_CAP - orbBonus[selectedOrbStat]);
              return (
                <div className="relative z-10 space-y-3">
                  <div className="grid grid-cols-2 @sm:grid-cols-4 gap-1.5">
                    {(
                      [
                        { key: 'str', label: '무력' },
                        { key: 'int', label: '지력' },
                        { key: 'ldr', label: '통솔' },
                        { key: 'agi', label: '민첩' },
                      ] as const
                    ).map((st) => {
                      const active = selectedOrbStat === st.key;
                      return (
                        <button
                          key={st.key}
                          type="button"
                          data-testid={`training-orb-stat-${st.key}`}
                          onClick={() => setSelectedOrbStat(st.key)}
                          className={`py-2 px-2 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-gradient-to-b from-[#61389A] to-[#42236E] border-[#D8B4FE] text-white shadow'
                              : 'bg-[#120E1A] border-[#3F2E59] text-[#C4B5DC]'
                          }`}
                        >
                          {st.label} {orbBonus[st.key]}/{ORB_STAT_BONUS_CAP}
                        </button>
                      );
                    })}
                  </div>

                  {/* Batch Use Selector + Live Before/After Stat Preview */}
                  <div className="rounded-lg bg-[#140E1E]/90 border border-[#5B3E85] p-2.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#D8B4FE]">일괄 각인 수량:</span>
                      <div className="flex items-center gap-1">
                        {([1, 5, 'MAX'] as const).map((cnt) => (
                          <button
                            key={cnt}
                            type="button"
                            data-testid={`training-orb-batch-${cnt}`}
                            onClick={() => setOrbUseCount(cnt)}
                            className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                              orbUseCount === cnt
                                ? 'bg-[#7C4DFF] text-white border border-[#E9D5FF]'
                                : 'bg-[#1C142B] border border-[#4A356B] text-[#C4B5DC] hover:text-white'
                            }`}
                          >
                            {cnt === 'MAX' ? '최대 일괄' : `${cnt}개씩`}
                          </button>
                        ))}
                      </div>
                    </div>
                    {previewHeroDerived && (
                      <div className="grid grid-cols-4 gap-1.5 text-[10.5px] font-mono-num tabular-nums text-center">
                        <div className="rounded bg-[#0F0A17] px-1.5 py-1 border border-[#3B2A57]">
                          <div className="text-[#9E88C2]">병력</div>
                          <div className="font-bold text-[#86EFAC]">{previewHeroDerived.derived.maxHp}</div>
                        </div>
                        <div className="rounded bg-[#0F0A17] px-1.5 py-1 border border-[#3B2A57]">
                          <div className="text-[#9E88C2]">물공</div>
                          <div className="font-bold text-[#F5C469]">{previewHeroDerived.derived.atk}</div>
                        </div>
                        <div className="rounded bg-[#0F0A17] px-1.5 py-1 border border-[#3B2A57]">
                          <div className="text-[#9E88C2]">책략</div>
                          <div className="font-bold text-[#C4B5FD]">{previewHeroDerived.derived.mag}</div>
                        </div>
                        <div className="rounded bg-[#0F0A17] px-1.5 py-1 border border-[#3B2A57]">
                          <div className="text-[#9E88C2]">방어</div>
                          <div className="font-bold text-[#7DD3FC]">{previewHeroDerived.derived.def}</div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-3 @sm:grid-cols-5 gap-2">
                    {ORB_GRADES.map((grade) => {
                      const def = ORB_DEFS[grade];
                      const qty = normalizedOrbBag[grade];
                      const maxNeeded = def.statGain > 0 ? Math.ceil(headroom / def.statGain) : 0;
                      const requestedCount =
                        orbUseCount === 'MAX'
                          ? Math.min(qty, maxNeeded)
                          : Math.min(qty, orbUseCount);
                      const expectedGain = Math.min(headroom, requestedCount * def.statGain);
                      const canUse = qty > 0 && headroom > 0;
                      return (
                        <button
                          key={grade}
                          type="button"
                          data-testid={`training-use-orb-${grade}`}
                          disabled={!canUse}
                          onClick={() => {
                            const countArg = orbUseCount === 'MAX' ? Math.max(1, Math.min(qty, maxNeeded)) : orbUseCount;
                            const res = onUseOrbOnHero(
                              activeHero.id,
                              grade,
                              selectedOrbStat,
                              countArg
                            );
                            if (res.ok) {
                              setFeedback(
                                `${tpl?.name ?? activeHero.id} 능력치 +${res.gain} 영구 각인! (${def.name} ${res.usedCount ?? 1}개 사용)`
                              );
                            } else {
                              setFeedback(res.reason ?? '보주를 사용할 수 없습니다.');
                            }
                          }}
                          className={`p-2 rounded-xl border-2 flex flex-col items-center text-center gap-1.5 transition-all ${
                            canUse
                              ? 'bg-gradient-to-b from-[#2C1F42] to-[#1A1328] hover:brightness-115 border-[#B574F8]/85 cursor-pointer shadow'
                              : 'bg-[#14101D] border-[#2C243B] opacity-50 cursor-not-allowed'
                          }`}
                        >
                          <OrbArt
                            grade={grade}
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              inspectOrb(grade);
                            }}
                            title={`${def.name} 상세정보 보기`}
                          />
                          <span className="text-[10.5px] font-extrabold text-[#F3E8FF] leading-tight">
                            {def.name.replace(' 성혼보주', '')} +{def.statGain}
                          </span>
                          <span className="text-[10px] font-mono-num font-bold text-[#FDE047] px-1.5 py-0.5 rounded bg-black/40">
                            {qty}개{canUse && requestedCount > 1 ? ` (→+${expectedGain})` : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Permanent Hero Stat Enhancement Shop — Military Market Style */}
          <div
            data-testid="training-stat-shop-panel"
            className="@xl:col-span-6 rounded-xl bg-gradient-to-b from-[#21160F] to-[#150F0B] border-2 border-[#7E5D36] p-4 space-y-3 shadow-xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4D3A27] pb-2.5">
              <div className="flex items-center gap-2.5">
                <div
                  onClick={() =>
                    inspectGeneric({
                      title: '장수 능력 영구 강화 상점',
                      subtitle: '전 장수 기본·전투 능력치 군부 비전 교본',
                      badge: '군부 교본 상점',
                      imageUrl: SUPPLY_ART.book,
                      summary: '은화와 위명으로 각 교본을 구매하면 현재 보유한 장수와 향후 등용하는 모든 장수의 능력치가 영구히 상승합니다.',
                    })
                  }
                  title="클릭하여 군부 교본 상점 상세 보기"
                  className="w-10 h-10 rounded-lg overflow-hidden border border-[#D4A853]/80 hover:border-[#FFE5A8] bg-[#120D09] shrink-0 cursor-pointer"
                >
                  <SmartImg src={SUPPLY_ART.book} alt="군부 교본" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                    <span>장수 능력 영구 강화 상점</span>
                  </h2>
                  <p className="text-[11px] text-[#C8B598]">
                    전 장수 기본·전투 능력치 영구 상승 군부 비전 교본
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono-num text-[#F5C469] rounded-lg bg-[#120C08] border border-[#5E462B] px-2.5 py-1">
                  은화 {gold.toLocaleString()} · 위명 {fame.toLocaleString()}
                </span>
                {onUnlockTrainingArmySystemGlobal && (() => {
                  const cost = getTrainingArmySystemGlobalUnlockCost('STAT_SHOP', heroStatShopLevels as Record<string, number>);
                  return resolvedGlobalUnlocks.statShopGlobal ? (
                    <span className="px-2 py-1 rounded bg-[#1A3B29] border border-[#5ED098] text-[10.5px] font-bold text-[#86EFAC]">
                      전장·시나리오 해금 완료
                    </span>
                  ) : (
                    <button
                      type="button"
                      data-testid="unlock-stat-shop-global"
                      onClick={() => setFeedback(onUnlockTrainingArmySystemGlobal('STAT_SHOP').message)}
                      className="px-2.5 py-1 rounded bg-[#3A2713] hover:bg-[#52381C] border border-[#E5B85C] text-[10.5px] font-extrabold text-[#FFE099] cursor-pointer"
                    >
                      전장 해금 ({cost.gold.toLocaleString()}은·{cost.tokens}표)
                    </button>
                  );
                })()}
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'ALL', label: `전체 (${HERO_STAT_SHOP_ITEMS.length})` },
                  { id: 'CORE', label: '기본 능력 (무·지·통·민)' },
                  { id: 'COMBAT', label: '전투 능력 (병·공·책·방)' },
                ] as const
              ).map((sf) => (
                <button
                  key={sf.id}
                  type="button"
                  onClick={() => setStatShopFilter(sf.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    statShopFilter === sf.id
                      ? 'bg-[#D4A853] text-[#17110A]'
                      : 'bg-[#140E0A] border border-[#4D3A27] text-[#CBB89A] hover:border-[#8E6A3D]'
                  }`}
                >
                  {sf.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2.5">
              {HERO_STAT_SHOP_ITEMS.filter((item) => {
                const isCore = item.key === 'STR' || item.key === 'INT' || item.key === 'LDR' || item.key === 'AGI';
                if (statShopFilter === 'CORE') return isCore;
                if (statShopFilter === 'COMBAT') return !isCore;
                return true;
              }).map((item, idx) => {
                const lv = heroStatShopLevels[item.key] ?? 0;
                const cost = getHeroStatShopCost(item.key, lv);
                const maxed = cost === null;
                const canBuy =
                  cost !== null &&
                  gold >= cost.gold &&
                  fame >= cost.fame;
                const thumbSrc = [SUPPLY_ART.book, SUPPLY_ART.scroll, SUPPLY_ART.jadeSeal, SUPPLY_ART.supply][idx % 4];
                return (
                  <div
                    key={item.key}
                    data-testid={`stat-shop-${item.key}`}
                    className="rounded-xl bg-[#140E0A] border-2 border-[#684C2C] overflow-hidden flex flex-col justify-between shadow"
                  >
                    <div
                      onClick={() => inspectStatShop(item.key)}
                      title={`${item.name} 상세정보 보기`}
                      className="px-2.5 py-1.5 flex items-center justify-between gap-1 border-b border-black/40 cursor-pointer hover:brightness-110"
                      style={{
                        background: maxed
                          ? 'linear-gradient(135deg, #215739 0%, #123320 100%)'
                          : 'linear-gradient(135deg, #6A4C24 0%, #3E2C14 100%)',
                      }}
                    >
                      <span className="text-xs font-extrabold text-[#FFF6DE] truncate">
                        {item.name}
                      </span>
                      <span className="text-[10.5px] font-mono-num font-black text-[#FFE29A] shrink-0">
                        Lv.{lv}/{item.maxLevel}
                      </span>
                    </div>

                    <div
                      onClick={() => inspectStatShop(item.key)}
                      title={`${item.name} 상세정보 보기`}
                      className="p-2.5 flex items-center gap-2.5 flex-1 cursor-pointer hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#C89B4F]/75 hover:border-[#F5D689] bg-[#0F0B08] shrink-0 shadow">
                        <SmartImg src={thumbSrc} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="text-[11px] font-bold text-[#75D488] truncate">
                          {item.perLevelLabel} (누적 +{lv * item.perLevelAmount})
                        </div>
                        <p className="text-[10.5px] text-[#B9A486] line-clamp-2">{item.description}</p>
                      </div>
                    </div>

                    <div className="px-2.5 pb-2.5">
                      {maxed ? (
                        <div className="py-1.5 text-center rounded-lg bg-[#23392D] text-[11px] font-bold text-[#86EFAC]">
                          최대 강화 완료
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!canBuy}
                          onClick={() => {
                            const res = onBuyHeroStatShopItem(item.key);
                            setFeedback(res.message);
                          }}
                          className={`w-full py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                            canBuy
                              ? 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] hover:brightness-110 text-[#17110A] cursor-pointer shadow'
                              : 'bg-[#1D1611] text-[#6B5D4D] cursor-not-allowed'
                          }`}
                        >
                          구매 ({cost.gold}은 · 위명 {cost.fame})
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: TRAINING GROUND SKILL 3-PICK-1 & LOADOUT */}
      {subTab === 'SKILLS' && (
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-b from-[#21160F] to-[#150E0A] border-2 border-[#8A673B] p-4 space-y-3 shadow-xl">
            <SmartImg
              src={BACKDROP_IMPERIAL_SCROLL}
              alt="연무 비전 수련"
              className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
            />
            <div className="relative z-10 space-y-3">
            {onDrawTrainingSkillChoices ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      onClick={() =>
                        inspectGeneric({
                          title: '연무장 실전 비전 수련',
                          subtitle: `연무 전용 비전 ${trainingSkillCatalog.length}종`,
                          badge: '비전 수련 안내',
                          imageUrl: SUPPLY_ART.book,
                          summary: '미보유 연무장 비전 3종 중 1종을 직접 선택해 습득하거나 서고의 비서를 장수에게 전수합니다. 비서나 장수 초상화를 누르면 상세 정보를 볼 수 있습니다.',
                        })
                      }
                      title="클릭하여 연무 비전 수련 안내 보기"
                      className="w-11 h-11 rounded-lg overflow-hidden border border-[#D4A853]/85 hover:border-[#FFE5A8] bg-[#120D09] shrink-0 shadow cursor-pointer"
                    >
                      <SmartImg src={SUPPLY_ART.book} alt="비전 병서" className="w-full h-full object-cover" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-sm font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#F5B041]" />
                        연무장 실전 비전 수련 ({trainingSkillCatalog.length}종 · 누적 {trainingGachaPullCount}회)
                      </div>
                      <p className="text-[11px] text-[#D2BEA0]">
                        은화 {TRAINING_SKILL_DRAW_COST.gold.toLocaleString()} + 증표 {TRAINING_SKILL_DRAW_COST.trainingTokens}개로 미보유 비전 3종 중 1종 습득 (최대 {MAX_TRAINING_SKILLS}슬롯)
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="rounded-lg bg-[#120D0A]/90 border border-[#5A422B] px-2.5 py-1.5 text-[11px] font-mono-num text-[#DFCAA2]">
                      은화 <strong className={gold >= TRAINING_SKILL_DRAW_COST.gold ? 'text-[#F5C469]' : 'text-[#FF8A80]'}>{gold.toLocaleString()}</strong>/{TRAINING_SKILL_DRAW_COST.gold} · 증표{' '}
                      <strong className={trainingTokens >= TRAINING_SKILL_DRAW_COST.trainingTokens ? 'text-[#5ED098]' : 'text-[#FF8A80]'}>{trainingTokens}</strong>/{TRAINING_SKILL_DRAW_COST.trainingTokens}
                    </div>
                    {(() => {
                      const learnedSet = new Set(activeHero?.learnedTrainingSkillIds ?? []);
                      const unlearnedCount = TRAINING_GROUND_SKILL_IDS.filter(
                        (id) => !learnedSet.has(id) && Boolean(SKILLS[id])
                      ).length;
                      const canDraw =
                        Boolean(activeHero) &&
                        pendingSkillChoices === null &&
                        unlearnedCount > 0 &&
                        gold >= TRAINING_SKILL_DRAW_COST.gold &&
                        trainingTokens >= TRAINING_SKILL_DRAW_COST.trainingTokens;
                      return (
                        <button
                          type="button"
                          data-testid="training-draw-choices"
                          disabled={!canDraw}
                          onClick={handleDrawThreeChoices}
                          className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-extrabold whitespace-nowrap ${
                            canDraw
                              ? 'bg-gradient-to-b from-[#E5B85C] to-[#BC882E] hover:brightness-110 text-[#1C1108] cursor-pointer shadow'
                              : 'bg-[#271D18] text-[#7A6B60] cursor-not-allowed'
                          }`}
                        >
                          <Dices className="w-3.5 h-3.5" />
                          {unlearnedCount === 0
                            ? '전부 습득 완료'
                            : pendingSkillChoices
                            ? '아래 3종 중 1개 선택 중'
                            : `${HERO_TEMPLATES[activeHero?.id ?? '']?.name ?? '장수'} 비전 3종 제시`}
                        </button>
                      );
                    })()}
                  </div>
                </div>

                {pendingSkillChoices && (
                  <div
                    data-testid="training-choices-panel"
                    className="pt-3 border-t border-[#4B3623] space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-extrabold text-[#FFE5A8]">
                        {HERO_TEMPLATES[pendingSkillChoices.heroId]?.name ?? pendingSkillChoices.heroId} 전수 후보 ({pendingSkillChoices.choices.length}종 중 1개 선택)
                      </div>
                      <span className="text-[11px] text-[#B9A486]">
                        선택 즉시 습득 · 빈 슬롯 자동 장착
                      </span>
                    </div>
                    <div className="grid grid-cols-1 @lg:grid-cols-3 gap-3">
                      {pendingSkillChoices.choices.map((choice) => {
                        const sk = SKILLS[choice.skillId];
                        if (!sk) return null;
                        const details = getSkillEffectDetails(sk);
                        const gradeColor = getSkillBookGradeColor(choice.grade);
                        return (
                          <div
                            key={choice.skillId}
                            data-testid={`training-choice-card-${choice.skillId}`}
                            className="rounded-xl bg-[#140E0A] border-2 overflow-hidden flex flex-col justify-between shadow-lg"
                            style={{ borderColor: `${gradeColor}BB` }}
                          >
                            <div
                              className="px-3 py-1.5 flex items-center justify-between gap-1.5 border-b border-black/40"
                              style={{
                                background: `linear-gradient(135deg, ${gradeColor}44 0%, #1F150E 100%)`,
                              }}
                            >
                              <span
                                className="text-[10.5px] font-mono-num font-black"
                                style={{ color: gradeColor }}
                              >
                                {getSkillBookGradeLabel(choice.grade)} · {getSkillGradeBadgeLabel(choice.initialLevel)}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/45 border border-[#5C4429] text-[#E6D6BC]">
                                {details.familyLabel}
                              </span>
                            </div>

                            <div
                              onClick={() => inspectSkill(choice.skillId, choice.initialLevel, pendingSkillChoices.heroId)}
                              title={`${sk.name} 상세정보 보기`}
                              className="p-3 space-y-2 flex-1 cursor-pointer hover:bg-white/[0.02] transition-colors"
                            >
                              <div className="flex items-center gap-2.5">
                                <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#C89B4F]/75 hover:border-[#FFE5A8] bg-[#0F0B08] shrink-0 shadow">
                                  <SmartImg src={SUPPLY_ART.book} alt={sk.name} className="w-full h-full object-cover" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-sm font-extrabold text-[#FFF3DD] truncate">
                                    {sk.name}
                                  </div>
                                  <div className="text-[10.5px] font-mono-num text-[#B7C9D9]">
                                    {details.damageTypeLabel} · 사거리 {sk.range === 0 ? '자신/전군' : sk.range} · 범위 {sk.aoeRadius === 0 ? '단일' : `주위 ${sk.aoeRadius}칸`}
                                  </div>
                                </div>
                              </div>
                              <p className="text-[11px] text-[#D4C3A8] leading-snug">
                                {sk.description}
                              </p>
                              {details.statuses.length > 0 && (
                                <div className="flex flex-wrap gap-1 pt-0.5">
                                  {details.statuses.map((st) => (
                                    <span
                                      key={st.key}
                                      className="text-[10px] px-1.5 py-0.5 rounded bg-[#221912] border border-[#6E5333]/70 text-[#F5D689]"
                                    >
                                      {st.label}
                                      {st.turns ? ` ${st.turns}턴` : ''}
                                      {st.chancePct ? ` (${st.chancePct}%)` : ''}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="px-3 pb-3">
                              <button
                                type="button"
                                data-testid={`training-pick-choice-${choice.skillId}`}
                                onClick={() => handlePickTrainingChoice(choice)}
                                className="w-full py-2 rounded-lg bg-gradient-to-b from-[#3E8F64] to-[#21593A] hover:brightness-110 border border-[#7CE2AC]/70 text-xs font-extrabold text-white cursor-pointer shadow"
                              >
                                이 스킬 습득
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-extrabold text-[#FFEBC4] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#F5B041]" />
                      연무장 비전 스킬 뽑기 ({trainingSkillCatalog.length}종 · 누적 {trainingGachaPullCount}회)
                    </div>
                    <p className="text-[11px] text-[#D2BEA0]">
                      뽑은 연무장 비서는 서고에 보관되며 장수별로 최대 {MAX_TRAINING_SKILLS}슬롯까지 장착 가능합니다.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="training-gacha-pull-1"
                      disabled={gold < TRAINING_GACHA_PRICES.SINGLE}
                      onClick={() => handleSpinGacha(1)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap ${
                        gold >= TRAINING_GACHA_PRICES.SINGLE
                          ? 'bg-[#28445E] hover:bg-[#325778] border border-[#6FB7F6]/70 text-[#EAF4FF] cursor-pointer'
                          : 'bg-[#271D18] text-[#7A6B60] cursor-not-allowed'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#7AC4FF]" />
                      1회 수련 ({TRAINING_GACHA_PRICES.SINGLE}은)
                    </button>
                    <button
                      type="button"
                      data-testid="training-gacha-pull-10"
                      disabled={gold < TRAINING_GACHA_PRICES.TEN}
                      onClick={() => handleSpinGacha(10)}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-extrabold whitespace-nowrap ${
                        gold >= TRAINING_GACHA_PRICES.TEN
                          ? 'bg-gradient-to-b from-[#E5B85C] to-[#BC882E] hover:brightness-110 text-[#1C1108] cursor-pointer shadow'
                          : 'bg-[#271D18] text-[#7A6B60] cursor-not-allowed'
                      }`}
                    >
                      <Dices className="w-3.5 h-3.5" />
                      10연 수련 ({TRAINING_GACHA_PRICES.TEN.toLocaleString()}은 · A+ 확정)
                    </button>
                  </div>
                </div>

                {gachaResults.length > 0 && (
                  <div className="grid grid-cols-2 @lg:grid-cols-5 gap-2 pt-2 border-t border-[#4B3623]">
                    {gachaResults.map((res, idx) => {
                      const gradeColor = getSkillBookGradeColor(res.pulledGrade);
                      return (
                        <button
                          key={`${res.skillId}_${idx}`}
                          type="button"
                          onClick={() =>
                            setTeachModalBook({ skillId: res.skillId, grade: res.pulledGrade })
                          }
                          className="p-2 rounded-lg bg-[#160E0B] border text-left hover:brightness-110 cursor-pointer flex items-center justify-between gap-1.5"
                          style={{ borderColor: `${gradeColor}99` }}
                        >
                          <div className="min-w-0">
                            <div className="text-[10.5px] font-mono-num font-black" style={{ color: gradeColor }}>
                              {getSkillBookGradeLabel(res.pulledGrade)}
                            </div>
                            <div className="text-xs font-bold text-[#FFF3DD] truncate">
                              {res.skillName}
                            </div>
                          </div>
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              inspectSkill(res.skillId, getSkillBookInitialLevel(res.pulledGrade));
                            }}
                            title={`${res.skillName} 상세 보기`}
                            className="px-1.5 py-0.5 rounded bg-black/50 border border-[#785936] text-[10px] font-bold text-[#FFE5A8] hover:border-[#F5D689] shrink-0"
                          >
                            상세
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
            </div>
          </div>

          <div className="grid grid-cols-1 @xl:grid-cols-12 gap-4">
            <div className="@xl:col-span-4 rounded-xl bg-[#1A120D] border border-[#5C4429] p-3 space-y-2">
              <div className="text-xs font-extrabold text-[#F5D689] flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#D4A853]" />
                편성 장수 선택 ({ownedHeroes.length}명)
              </div>
              <div className="grid grid-cols-1 gap-1.5 max-h-[460px] overflow-y-auto pr-1">
                {ownedHeroes.map((h) => {
                  const tpl = HERO_TEMPLATES[h.id];
                  if (!tpl) return null;
                  const active = activeHero?.id === h.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setSelectedHeroId(h.id)}
                      className={`flex items-center gap-2.5 p-2 rounded-lg border text-left cursor-pointer ${
                        active
                          ? 'bg-[#312216] border-[#E5B85C] text-[#FFF4DC]'
                          : 'bg-[#120D0A] border-[#3B2C1E] text-[#CBB89A] hover:border-[#8C6E42]'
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
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedHeroId(h.id);
                          inspectHero(h.id);
                        }}
                        title={`${tpl.name} 상세정보 보기`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate">{tpl.name}</div>
                        <div className="text-[10.5px] font-mono-num text-[#A8967A]">
                          장착 {h.equippedTrainingSkillIds?.length ?? 0}/{MAX_TRAINING_SKILLS} · 습득 {h.learnedTrainingSkillIds?.length ?? 0}종
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="@xl:col-span-8 space-y-3">
              {activeHero && HERO_TEMPLATES[activeHero.id] && (
                <div className="rounded-xl bg-[#1D140E] border border-[#7A5934] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 border-b border-[#4E3A26] pb-2">
                    <h3 className="text-sm font-extrabold text-[#FFF1D6] flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-[#D4A853]" />
                      <span>
                        {HERO_TEMPLATES[activeHero.id].name} · 연무 스킬 (
                        {activeHero.equippedTrainingSkillIds?.length ?? 0}/{MAX_TRAINING_SKILLS})
                      </span>
                    </h3>
                  </div>

                  {(activeHero.learnedTrainingSkillIds?.length ?? 0) === 0 ? (
                    <div className="rounded-lg bg-[#140E0A] border border-[#3E2E1F] p-3 text-xs text-[#A99579]">
                      아직 전수받은 연무장 스킬이 없습니다. 위 뽑기 또는 서고 보유 비서로 전수하세요.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                      {(activeHero.learnedTrainingSkillIds ?? []).map((sid) => {
                        const sk = SKILLS[sid];
                        if (!sk) return null;
                        const equipped = activeHero.equippedTrainingSkillIds?.includes(sid) ?? false;
                        const lv = activeHero.skillLevels[sid] ?? 1;
                        const maxLv = getSkillMaxLevel(sk);
                        const upCost = hasSkillLevelSystem(sk) ? getSkillPromoteCost(lv, sk) : null;
                        const canUpgrade =
                          Boolean(upCost) &&
                          lv < maxLv &&
                          gold >= (upCost?.gold ?? 0) &&
                          stones >= (upCost?.books ?? 0);

                        return (
                          <div
                            key={sid}
                            className={`rounded-lg border p-2.5 space-y-1.5 ${
                              equipped
                                ? 'bg-[#261B12] border-[#6FE3A8]/60'
                                : 'bg-[#140E0A] border-[#4A3825]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div
                                onClick={() => inspectSkill(sid, lv, activeHero.id)}
                                title={`${sk.name} 상세정보 보기`}
                                className="min-w-0 cursor-pointer hover:underline"
                              >
                                <div className="text-xs font-extrabold text-[#FFF1D6] truncate">
                                  {sk.name}
                                </div>
                                <div className="text-[10.5px] text-[#B7A180] font-mono-num">
                                  {getSkillGradeBadgeLabel(lv)} · {sk.isPassive ? '패시브' : SKILL_TYPE_KO[sk.type]}
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {upCost && lv < maxLv && (
                                  <button
                                    type="button"
                                    disabled={!canUpgrade}
                                    onClick={() => onUpgradeSkill(activeHero.id, sid)}
                                    className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10.5px] font-bold ${
                                      canUpgrade
                                        ? 'bg-[#3C2B17] hover:bg-[#523B1F] border border-[#E5B85C]/60 text-[#FFE39C] cursor-pointer'
                                        : 'bg-[#1D1610] text-[#6D5F4E] cursor-not-allowed'
                                    }`}
                                  >
                                    <ArrowUpCircle className="w-3 h-3" />
                                    승급
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onToggleTrainingSkill(activeHero.id, sid)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                                    equipped
                                      ? 'bg-[#1B422E] border border-[#5ED098] text-[#B7F9D7]'
                                      : 'bg-[#283B52] hover:bg-[#334B69] border border-[#6FB7F6]/60 text-[#E5F2FF]'
                                  }`}
                                >
                                  {equipped ? (
                                    <>
                                      <CheckCircle2 className="w-3 h-3" />
                                      장착중
                                    </>
                                  ) : (
                                    '장착'
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {storedBookEntries.length > 0 && (
                    <div className="pt-2 border-t border-[#4E3A26] space-y-2">
                      <div className="text-xs font-bold text-[#F5D689] flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-[#F5B041]" />
                        서고 연무 비서 즉시 전수 ({totalStoredTrainingBooks}권)
                      </div>
                      <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                        {storedBookEntries.map((entry) => {
                          const alreadyLearned =
                            activeHero.learnedTrainingSkillIds?.includes(entry.skillId) ?? false;
                          const curLv = activeHero.skillLevels[entry.skillId] ?? 1;
                          const maxed = alreadyLearned && curLv >= MAX_SKILL_LEVEL;
                          return (
                            <div
                              key={entry.key}
                              className="rounded-lg bg-[#120C09] border border-[#493724] p-2 flex items-center justify-between gap-2"
                            >
                              <div
                                onClick={() =>
                                  inspectSkill(
                                    entry.skillId,
                                    getSkillBookInitialLevel(entry.grade),
                                    activeHero.id
                                  )
                                }
                                title={`${entry.skill.name} 상세정보 보기`}
                                className="min-w-0 cursor-pointer hover:underline"
                              >
                                <div className="text-xs font-bold text-[#FAF0DC] truncate">
                                  <span style={{ color: getSkillBookGradeColor(entry.grade) }}>
                                    [{getSkillBookGradeLabel(entry.grade)}]
                                  </span>{' '}
                                  {entry.skill.name}
                                </div>
                                <div className="text-[10.5px] text-[#A89477]">보유 {entry.count}권</div>
                              </div>
                              <button
                                type="button"
                                disabled={maxed}
                                onClick={() =>
                                  setFeedback(
                                    onUseStoredTrainingBook(
                                      entry.skillId,
                                      entry.grade,
                                      activeHero.id
                                    )
                                  )
                                }
                                className={`px-2.5 py-1 rounded text-[11px] font-bold shrink-0 ${
                                  maxed
                                    ? 'bg-[#221A13] text-[#6E604F] cursor-not-allowed'
                                    : 'bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] text-[#17110A] cursor-pointer'
                                }`}
                              >
                                {maxed ? 'MAX' : alreadyLearned ? '승급' : '전수'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Active Hero Full Combat Loadout + Full 35-Skill Codex */}
              {activeHero && HERO_TEMPLATES[activeHero.id] && (
                <div className="rounded-xl bg-[#16100B] border border-[#5D4428] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#443220] pb-2">
                    <h3 className="text-xs font-extrabold text-[#F5D689] flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-[#F5B041]" />
                      <span>
                        {HERO_TEMPLATES[activeHero.id].name} 보유 무공 & 연무 비전 35종 도감
                      </span>
                    </h3>
                    <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                      {(
                        [
                          { id: 'ALL', label: `전체 (${trainingSkillCatalog.length})` },
                          { id: 'PHYSICAL', label: '물리' },
                          { id: 'STRATAGEM', label: '책략' },
                          { id: 'SUPPORT', label: '치유·보조' },
                          { id: 'UNLEARNED', label: '미습득' },
                        ] as const
                      ).map((cf) => (
                        <button
                          key={cf.id}
                          type="button"
                          onClick={() => setSkillCatalogFilter(cf.id)}
                          className={`px-2 py-1 rounded text-[10.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                            skillCatalogFilter === cf.id
                              ? 'bg-[#D4A853] text-[#17110A]'
                              : 'bg-[#120D09] border border-[#453322] text-[#C4B297]'
                          }`}
                        >
                          {cf.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Hero Equipped Non-Training Summary */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                    <span className="font-bold text-[#B8A27E] mr-1">기존 무공:</span>
                    {[
                      HERO_TEMPLATES[activeHero.id].signatureSkillId,
                      ...(activeHero.awakenedTraitUnlocked || (activeHero.promotionTier ?? 0) >= 3
                        ? [HERO_TEMPLATES[activeHero.id].awakenedSkillId]
                        : []),
                      ...activeHero.equippedSkillIds,
                    ]
                      .filter(Boolean)
                      .map((sid) => {
                        const sk = SKILLS[sid];
                        if (!sk) return null;
                        return (
                          <button
                            key={sid}
                            type="button"
                            onClick={() => inspectSkill(sid, activeHero.skillLevels[sid] ?? 1, activeHero.id)}
                            className="px-2 py-0.5 rounded bg-[#231912] border border-[#6E5333]/80 text-[#FFE5A8] hover:border-[#E5B85C] cursor-pointer"
                          >
                            {sk.name}
                          </button>
                        );
                      })}
                  </div>

                  {/* Filterable 35-Skill Training Ground Codex */}
                  <div className="grid grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-3 gap-2 max-h-[300px] overflow-y-auto pr-1">
                    {trainingSkillCatalog
                      .filter((sk) => {
                        const learned = activeHero.learnedTrainingSkillIds?.includes(sk.id) ?? false;
                        if (skillCatalogFilter === 'UNLEARNED') return !learned;
                        if (skillCatalogFilter === 'PHYSICAL') return sk.type === 'PHYSICAL';
                        if (skillCatalogFilter === 'STRATAGEM') return sk.type === 'STRATAGEM';
                        if (skillCatalogFilter === 'SUPPORT') return sk.type === 'HEAL' || sk.type === 'SUPPORT';
                        return true;
                      })
                      .map((sk) => {
                        const learned = activeHero.learnedTrainingSkillIds?.includes(sk.id) ?? false;
                        const equipped = activeHero.equippedTrainingSkillIds?.includes(sk.id) ?? false;
                        const lv = activeHero.skillLevels[sk.id] ?? 1;
                        return (
                          <button
                            key={sk.id}
                            type="button"
                            onClick={() => inspectSkill(sk.id, lv, activeHero.id)}
                            className={`rounded-lg border p-2 text-left transition-colors cursor-pointer ${
                              equipped
                                ? 'bg-[#192920] border-[#5ED098]/80'
                                : learned
                                ? 'bg-[#221811] border-[#D4A853]/70'
                                : 'bg-[#120D09] border-[#3B2C1E] hover:border-[#785C3C]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-extrabold text-[#FFF1D6] truncate">
                                {sk.name}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.2 rounded shrink-0 ${
                                  equipped
                                    ? 'bg-[#21593A] text-[#A7F3D0]'
                                    : learned
                                    ? 'bg-[#422F16] text-[#FDE68A]'
                                    : 'bg-[#1D150F] text-[#9E8B70]'
                                }`}
                              >
                                {equipped ? '장착 중' : learned ? `습득 ${getSkillGradeBadgeLabel(lv)}` : '미습득'}
                              </span>
                            </div>
                            <div className="text-[10.5px] text-[#B8A589] mt-0.5 line-clamp-1">
                              {sk.isPassive ? '패시브' : SKILL_TYPE_KO[sk.type]} · {sk.description}
                            </div>
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Teach Modal */}
      {teachModalBook && SKILLS[teachModalBook.skillId] && (
        <div
          onClick={() => setTeachModalBook(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[92%] flex flex-col rounded-xl bg-[#1C140E] border-2 border-[#C89B4F] p-4 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#4D3A27] pb-2 shrink-0">
              <h3
                onClick={() =>
                  inspectSkill(teachModalBook.skillId, getSkillBookInitialLevel(teachModalBook.grade))
                }
                title="비전 스킬 상세정보 보기"
                className="text-sm font-extrabold text-[#FFF1D6] hover:text-[#FFE099] cursor-pointer"
              >
                [{SKILLS[teachModalBook.skillId].name}] (
                {getSkillBookGradeLabel(teachModalBook.grade)}) 전수 대상 선택
              </h3>
              <button
                type="button"
                onClick={() => setTeachModalBook(null)}
                className="px-2 py-1 text-xs text-[#C7B398] hover:text-white cursor-pointer"
              >
                닫기
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-1">
              {ownedHeroes.map((h) => {
                const tpl = HERO_TEMPLATES[h.id];
                if (!tpl) return null;
                const alreadyLearned =
                  h.learnedTrainingSkillIds?.includes(teachModalBook.skillId) ?? false;
                const curLv = h.skillLevels[teachModalBook.skillId] ?? 1;
                const initLv = getSkillBookInitialLevel(teachModalBook.grade);
                const nextLv = alreadyLearned
                  ? Math.min(MAX_SKILL_LEVEL, Math.max(curLv + 1, initLv))
                  : initLv;
                const maxed = alreadyLearned && curLv >= MAX_SKILL_LEVEL;

                return (
                  <button
                    key={h.id}
                    type="button"
                    disabled={maxed}
                    onClick={() => {
                      const msg = onUseStoredTrainingBook(
                        teachModalBook.skillId,
                        teachModalBook.grade,
                        h.id
                      );
                      setFeedback(msg);
                      setSelectedHeroId(h.id);
                      setTeachModalBook(null);
                    }}
                    className={`w-full flex items-center justify-between gap-2 p-2 rounded-lg border text-left ${
                      maxed
                        ? 'bg-[#140F0B] border-[#32261A] text-[#6B5D4D] cursor-not-allowed'
                        : 'bg-[#150F0B] hover:bg-[#2A1E15] border-[#533F2A] text-[#FAF0DC] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <HeroPortrait
                        src={resolveHeroPortraitUrl(h, {
                          inventory: saveSnapshot.inventory,
                          specialRegiments: saveSnapshot.specialRegiments,
                          fallbackUrl: tpl.portraitUrl,
                        })}
                        name={tpl.name}
                        promotionTier={h.promotionTier}
                        size="xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          inspectHero(h.id);
                        }}
                        title={`${tpl.name} 상세정보 보기`}
                      />
                      <span className="text-xs font-bold truncate">{tpl.name}</span>
                    </div>
                    <span className="text-[11px] font-bold text-[#F5C469] shrink-0">
                      {maxed
                        ? 'MAX'
                        : alreadyLearned
                        ? `승급 (${getSkillGradeBadgeLabel(curLv)} → ${getSkillGradeBadgeLabel(nextLv)})`
                        : `신규 (${getSkillGradeBadgeLabel(nextLv)})`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Bottom 연무장 Action Dock (무장 / 육성 / 군사시장 / 진형·모의전 / 녹색 출정) */}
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
                setSubTab('ORB_SHOP');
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
            onClick={() => setShowMilitaryMarketModal(true)}
            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] py-2 rounded-lg bg-gradient-to-b from-[#453322] to-[#2B1F14] hover:brightness-110 border border-[#9E7B48] text-xs font-extrabold text-[#FFF0CE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#F2C15A]" />
            <span>군사시장</span>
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
            const targetBf =
              TRAINING_BATTLEFIELDS.find((b) => b.id === selectedBattlefieldId) ??
              TRAINING_BATTLEFIELDS[0];
            if (targetBf) {
              onLaunchTrainingBattle(targetBf.id, bfDiffOverride[targetBf.id]);
            } else {
              onOpenExpedition?.();
            }
          }}
          className="inline-flex items-center gap-1.5 px-4 sm:px-5 min-h-[40px] py-2 rounded-full bg-gradient-to-b from-[#3E8F64] to-[#1D5234] hover:brightness-110 border-2 border-[#7CE2AC] text-xs font-black text-white shadow whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span className="truncate max-w-[160px] sm:max-w-[220px]">
            {(TRAINING_BATTLEFIELDS.find((b) => b.id === selectedBattlefieldId)?.name.split('·')[0].trim() ??
              '연무')}{' '}
            출정
          </span>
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
          trainingTokens={trainingTokens}
          formationFragments={formationFragments}
          rpgTraitLevels={rpgTraitLevels}
          heroStatShopLevels={heroStatShopLevels}
          trainingSupplies={trainingSupplies}
          activeTrainingSupplyId={activeTrainingSupplyId}
          trainingGlobalUnlocks={resolvedGlobalUnlocks}
          onSelectHero={(hid) => setSelectedHeroId(hid)}
          onBuyMarketBox={onBuyTrainingMarketBox}
          onExchangeCurrency={onExchangeTrainingMarketCurrency}
          onUpgradeRpgTrait={onUpgradeRpgTrait}
          onBuyHeroStatShopItem={onBuyHeroStatShopItem}
          onBuyTrainingSupply={onBuyTrainingSupply}
          onSelectTrainingSupply={onSelectTrainingSupply}
          onJumpToSubTab={(st) => setSubTab(st)}
          onFeedback={setFeedback}
          onClose={() => setShowMilitaryMarketModal(false)}
        />
      )}
    </div>
  );
};
