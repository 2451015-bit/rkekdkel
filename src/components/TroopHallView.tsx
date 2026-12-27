import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Crown,
  Flag,
  Lock,
  Scroll,
  Shield,
  Sparkles,
  Swords,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  BACKDROP_BARRACKS_ARMORY,
  GUOJIA_REJUVENATED_PORTRAIT_URL,
  GUOJIA_REJUVENATION_ITEM_ID,
  HERO_TEMPLATES,
  ITEM_TEMPLATES,
  PALADIN_SANCTUARY_IMAGE,
  PALADIN_SANCTUARY_MAX_LEVEL,
  PALADIN_SANCTUARY_VOWS,
  SKILLS,
  SUPPLY_ART,
  TROOP_CLASSES,
} from '../data/gameData';
import {
  MAX_REGIMENT_LEVEL,
  SPECIAL_REGIMENT_CAMPS,
  SPECIAL_REGIMENTS,
} from '../data/specialRegiments';
import {
  MAX_FLAG_LEVEL,
  STRATEGIC_FLAG_CAMPS,
  STRATEGIC_FLAGS,
} from '../data/strategicFlags';
import {
  MAX_WAR_ART_LEVEL,
  WAR_ART_CAMPS,
  WAR_ARTS,
} from '../data/warArts';
import {
  COMMAND_SEAL_CAMPS,
  COMMAND_SEALS,
  MAX_COMMAND_SEAL_LEVEL,
} from '../data/commandSeals';
import {
  GUOJIA_ORACLE_REGIMENT,
  LYUJUN_HWAGEUK_REGIMENT,
  MASTER_EMBLEMS,
  MASTER_EMBLEM_MAP,
  MAX_MASTER_EMBLEMS_PER_HERO,
  MAX_MASTER_EMBLEM_LEVEL,
  SUYEONHWA_LOTUS_REGIMENT,
  YELLOW_TURBAN_REGIMENT,
  getHeroMasterEmblemsSummary,
  getMasterEmblemBonusesForLevel,
  isMasterEligibleHeroId,
  normalizeMasterEmblemsState,
} from '../data/masterEmblems';
import {
  MAX_TALISMAN_LEVEL,
  PRIMARY_TALISMAN_AMP_MULT,
  SPECIAL_TALISMANS,
  TALISMAN_RESONANCE_MILESTONES,
  getArmySpecialTalismanTotals,
  getSpecialTalismanBonuses,
  getTalismanResonanceBonus,
  getTalismanUpgradeCosts,
  getTalismanUpgradeSuccessRate,
  normalizeSpecialTalismansState,
} from '../data/specialTalismans';
import {
  BondState,
  BuildingId,
  CitadelWorkshopMaterialId,
  CommandSealCampDef,
  CommandSealDef,
  CommandSealState,
  DestinySoulState,
  HeroInstance,
  InventoryItem,
  ItemSlot,
  MasterEmblemState,
  PaladinSanctuaryState,
  PaladinVowId,
  SpecialCampDef,
  SpecialRegimentDef,
  SpecialRegimentScalingStats,
  SpecialRegimentState,
  SpecialTalismanBonusSet,
  SpecialTalismanState,
  StrategicFlagCampDef,
  StrategicFlagDef,
  StrategicFlagState,
  WarArtCampDef,
  WarArtDef,
  WarArtState,
  LegendarySecretArtId,
  LegendarySecretArtState,
  GameSaveState,
} from '../types/game';
import {
  canAffordFinanceCost,
  getHeroTroopResources,
  getSpecialRegimentDevCost,
} from '../systems/domestic/lordFinanceSystem';
import {
  LEGENDARY_SECRET_ARTS,
  normalizeLegendarySecretArtsState,
} from '../data/legendarySecretArts';
import { LegendarySecretArtsPanel } from './LegendarySecretArtsPanel';
import { DestinySoulPanel } from './DestinySoulModal';
import {
  DESTINY_SOUL_MAX_LEVEL,
  DestinySoulPairId,
  evaluateAllDestinySoulPairs,
  normalizeDestinySoulState,
} from '../data/destinySoulData';
import {
  PALADIN_SANCTUARY_UNLOCK_REQUIREMENTS,
  calculateHeroCoreAndDerived,
  canUnlockCommandSeal,
  canUnlockSpecialRegiment,
  canUnlockStrategicFlag,
  canUnlockWarArt,
  evaluateGuojiaRegimentRejuvenation,
  evaluateLegionResonance,
  evaluatePaladinSanctuaryUnlock,
  getCommandSealBonusesForLevel,
  getCommandSealState,
  getHeroActiveTroopClass,
  getHeroAssignedCommandSeal,
  getHeroAssignedSpecialRegiment,
  getHeroAssignedStrategicFlag,
  getHeroAssignedWarArt,
  getPaladinSanctuaryBonuses,
  getPaladinSanctuaryUpgradeCost,
  getPaladinSanctuaryVowDef,
  getSpecialRegimentBonusesForLevel,
  getSpecialRegimentState,
  getStrategicFlagBonusesForLevel,
  getStrategicFlagState,
  getWarArtBonusesForLevel,
  getWarArtState,
  isCommandSealHeirloomHero,
  isSpecialRegimentHeirloomHero,
  isStrategicFlagHeirloomHero,
  isWarArtHeirloomHero,
  normalizePaladinSanctuaryState,
  resolveHeroPortraitUrl,
} from '../utils/combatMath';
import {
  SUPPRESSION_TIER_META,
  ensureThreeSuppressionAffixes,
  evaluateFlagOrSealExtremeAwakening,
  getSuppressionAffixRerollCost,
  summarizeSuppressionAffixes,
} from '../utils/debuffSuppressionAffixes';
import { SmartImg } from './SmartImg';
import { useDetailInspect } from '../context/DetailInspectContext';
import { HeroPortrait, getPortraitImgStyle } from './HeroPortrait';
import { ItemArt } from './ItemArt';

export interface TroopHallViewProps {
  gold: number;
  classManuals: number;
  militaryFund?: number;
  munitions?: number;
  saveSnapshot?: GameSaveState;
  roster?: Record<string, HeroInstance>;
  inventory?: InventoryItem[];
  specialRegiments?: Record<string, SpecialRegimentState>;
  onUnlockRegiment?: (regimentId: string, goldCost: number, manualCost: number) => boolean;
  onTrainRegiment?: (regimentId: string, goldCost: number, steps?: number) => boolean;
  onAssignRegiment?: (regimentId: string, heroId: string | undefined) => { ok: boolean; reason?: string };
  onEquipItem?: (heroId: string, slot: ItemSlot, instanceId: string | undefined) => void;
  initialHallMode?: 'TROOP' | 'FLAG' | 'BOOK' | 'SEAL';
  hallModeNonce?: number;
  initialTroopScope?: 'NORMAL' | 'SPECIAL';
  troopScopeNonce?: number;
  strategicFlags?: Record<string, StrategicFlagState>;
  onUnlockFlag?: (flagId: string, goldCost: number, manualCost: number) => boolean;
  onTrainFlag?: (flagId: string, goldCost: number, steps?: number) => boolean;
  onAssignFlag?: (flagId: string, heroId: string | undefined) => { ok: boolean; reason?: string };
  warArts?: Record<string, WarArtState>;
  onUnlockWarArt?: (artId: string, goldCost: number, manualCost: number) => boolean;
  onTrainWarArt?: (artId: string, goldCost: number, steps?: number) => boolean;
  onAssignWarArt?: (artId: string, heroId: string | undefined) => { ok: boolean; reason?: string };
  commandSeals?: Record<string, CommandSealState>;
  onUnlockCommandSeal?: (sealId: string, goldCost: number, manualCost: number) => boolean;
  onTrainCommandSeal?: (sealId: string, goldCost: number, steps?: number) => boolean;
  onAssignCommandSeal?: (sealId: string, heroId: string | undefined) => { ok: boolean; reason?: string };
  masterEmblems?: Record<string, MasterEmblemState>;
  onUnlockMasterEmblem?: (emblemId: string) => { ok: boolean; message: string };
  onUpgradeMasterEmblem?: (emblemId: string) => { ok: boolean; message: string };
  onAssignMasterEmblem?: (
    emblemId: string,
    heroId: string | undefined
  ) => { ok: boolean; message: string };
  specialTalismans?: Record<string, SpecialTalismanState>;
  onUnlockSpecialTalisman?: (talismanId: string) => { ok: boolean; message: string };
  onUpgradeSpecialTalisman?: (talismanId: string) => { ok: boolean; message: string };
  onSetPrimaryTalisman?: (talismanId: string) => { ok: boolean; message: string };
  refinementStones?: number;
  highestDifficultyCleared?: number;
  clearedDifficulties?: number[];
  highestTowerFloor?: number;
  onRerollFlagAffixes?: (flagId: string) => { ok: boolean; message: string };
  onRerollCommandSealAffixes?: (sealId: string) => { ok: boolean; message: string };
  onAwakenExtremeFlag?: (flagId: string) => { ok: boolean; message: string };
  onAwakenExtremeCommandSeal?: (sealId: string) => { ok: boolean; message: string };
  iron?: number;
  buildings?: Partial<Record<BuildingId, number>>;
  conqueredProvinceIds?: string[];
  citadelWorkshopMaterials?: Partial<Record<CitadelWorkshopMaterialId, number>>;
  paladinSanctuary?: PaladinSanctuaryState;
  onUnlockPaladinSanctuary?: () => { ok: boolean; message: string };
  onUpgradePaladinSanctuary?: () => { ok: boolean; message: string };
  onSelectPaladinVow?: (vowId: PaladinVowId) => { ok: boolean; message: string };
  onForgePaladinRelic?: (templateId: string) => { ok: boolean; message: string };
  legendarySecretArts?: Partial<Record<LegendarySecretArtId, LegendarySecretArtState>>;
  onUnlockSecretArt?: (id: LegendarySecretArtId) => { ok: boolean; message: string };
  onUpgradeSecretArt?: (id: LegendarySecretArtId) => { ok: boolean; message: string };
  initialHallPillar?: 'TROOP_UI' | 'SHINGI_UI' | 'DESTINY_SOUL_UI' | 'SECRET_ARTS_UI';
  hallPillarNonce?: number;
  bonds?: Record<string, BondState>;
  deployedIds?: string[];
  promotionSeals?: number;
  heroMaterials?: Record<string, number>;
  destinySoul?: DestinySoulState;
  onUpgradeDestinySoul?: (pairId?: DestinySoulPairId) => string;
  onDeployDestinySoulPair?: (pairId?: DestinySoulPairId) => string;
  onForgeDestinyRing?: (templateId: string) => string;
  onAutoEquipDestinyRings?: (pairId: DestinySoulPairId) => string;
  onOpenRecruit?: () => void;
  compact?: boolean;
}

type RegimentSubTab = 'CLASS' | 'BINGBU';
type FlagSubTab = 'FLAG_INFO' | 'FLAG_AURA';
type WarArtSubTab = 'ART_INFO' | 'ART_DOCTRINE';
type SealSubTab = 'SEAL_INFO' | 'SEAL_AUTHORITY';

const STAT_FORMATTERS: {
  key: keyof SpecialRegimentScalingStats;
  label: string;
  unit: string;
}[] = [
  { key: 'atkPct', label: '공격력', unit: '%' },
  { key: 'magPct', label: '책략력', unit: '%' },
  { key: 'defPct', label: '방어력', unit: '%' },
  { key: 'hpPct', label: '최대 체력', unit: '%' },
  { key: 'critBonus', label: '치명타', unit: '%' },
  { key: 'evadeBonus', label: '회피율', unit: '%' },
  { key: 'defPiercePct', label: '방어 관통', unit: '%' },
  { key: 'counterDmgPct', label: '반격 피해', unit: '%' },
  { key: 'dmgTakenReductionPct', label: '피격 경감', unit: '%' },
  { key: 'antiCavPct', label: '대기병 피해', unit: '%' },
  { key: 'siegeDmgPct', label: '공성/방진 피해', unit: '%' },
  { key: 'fireDmgPct', label: '화속성 피해', unit: '%' },
  { key: 'spPerTurn', label: '턴당 SP 회복', unit: '' },
  { key: 'startSp', label: '개전 SP', unit: '' },
  { key: 'moveBonus', label: '이동력', unit: '' },
  { key: 'coreStr', label: '무력', unit: '' },
  { key: 'coreInt', label: '지력', unit: '' },
  { key: 'coreLdr', label: '통솔', unit: '' },
  { key: 'coreAgi', label: '민첩', unit: '' },
];

function formatRegimentStats(stats: SpecialRegimentScalingStats): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = [];
  for (const meta of STAT_FORMATTERS) {
    const val = stats[meta.key];
    if (typeof val === 'number' && val !== 0) {
      const sign = val > 0 ? '+' : '';
      rows.push({ label: meta.label, value: `${sign}${val}${meta.unit}` });
    }
  }
  return rows;
}

function diffRegimentStats(
  nextStats: SpecialRegimentScalingStats,
  curStats: SpecialRegimentScalingStats
): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = [];
  for (const meta of STAT_FORMATTERS) {
    const diff = (nextStats[meta.key] ?? 0) - (curStats[meta.key] ?? 0);
    if (diff !== 0) {
      const sign = diff > 0 ? '+' : '';
      rows.push({ label: meta.label, value: `${sign}${diff}${meta.unit}` });
    }
  }
  return rows;
}

export const TroopHallView: React.FC<TroopHallViewProps> = ({
  gold,
  classManuals,
  militaryFund,
  munitions,
  saveSnapshot,
  roster = {},
  inventory = [],
  specialRegiments,
  onUnlockRegiment,
  onTrainRegiment,
  onAssignRegiment,
  onEquipItem,
  initialHallMode = 'TROOP',
  hallModeNonce = 0,
  initialTroopScope = 'NORMAL',
  troopScopeNonce = 0,
  strategicFlags,
  onUnlockFlag,
  onTrainFlag,
  onAssignFlag,
  warArts,
  onUnlockWarArt,
  onTrainWarArt,
  onAssignWarArt,
  commandSeals,
  onUnlockCommandSeal,
  onTrainCommandSeal,
  onAssignCommandSeal,
  masterEmblems,
  onUnlockMasterEmblem,
  onUpgradeMasterEmblem,
  onAssignMasterEmblem,
  specialTalismans,
  onUnlockSpecialTalisman,
  onUpgradeSpecialTalisman,
  onSetPrimaryTalisman,
  refinementStones = 0,
  highestDifficultyCleared = 1,
  clearedDifficulties = [],
  highestTowerFloor = 0,
  onRerollFlagAffixes,
  onRerollCommandSealAffixes,
  onAwakenExtremeFlag,
  onAwakenExtremeCommandSeal,
  iron = 0,
  buildings = {},
  conqueredProvinceIds = [],
  citadelWorkshopMaterials = {},
  paladinSanctuary,
  onUnlockPaladinSanctuary,
  onUpgradePaladinSanctuary,
  onSelectPaladinVow,
  onForgePaladinRelic,
  legendarySecretArts,
  onUnlockSecretArt,
  onUpgradeSecretArt,
  initialHallPillar,
  hallPillarNonce = 0,
  bonds = {},
  deployedIds = [],
  promotionSeals = 0,
  heroMaterials = {},
  destinySoul,
  onUpgradeDestinySoul,
  onDeployDestinySoulPair,
  onForgeDestinyRing,
  onAutoEquipDestinyRings,
  onOpenRecruit,
  compact = false,
}) => {
  const {
    inspectHero,
    inspectItem,
    inspectSkill,
    inspectRegiment,
    inspectFlag,
    inspectWarArt,
    inspectCommandSeal,
    inspectEmblem,
    inspectTalisman,
  } = useDetailInspect();
  const [hallPillar, setHallPillar] = useState<'TROOP_UI' | 'SHINGI_UI' | 'DESTINY_SOUL_UI' | 'SECRET_ARTS_UI'>(
    initialHallPillar ?? 'TROOP_UI'
  );
  const [selectedShingiHeroId, setSelectedShingiHeroId] = useState<
    'xuchu_paladin' | 'diaochan_shingi' | 'tianfeng_shingi' | 'jushou_shingi'
  >('xuchu_paladin');
  const [hallMode, setHallMode] = useState<'TROOP' | 'FLAG' | 'BOOK' | 'SEAL' | 'TALISMAN'>(initialHallMode);
  const [paladinFeedback, setPaladinFeedback] = useState<{ text: string; tone: 'INFO' | 'WARN' } | null>(null);
  const [troopScope, setTroopScope] = useState<'NORMAL' | 'SPECIAL'>(initialTroopScope);
  const [activeCampId, setActiveCampId] = useState<string>(SPECIAL_REGIMENT_CAMPS[0].id);
  const [selectedCardId, setSelectedCardId] = useState<string>(
    SPECIAL_REGIMENT_CAMPS[0].regiments[0].id
  );
  const [activeSubTab, setActiveSubTab] = useState<RegimentSubTab>('CLASS');
  const [selectedEmblemId, setSelectedEmblemId] = useState<string>(MASTER_EMBLEMS[0].id);
  const [emblemFeedback, setEmblemFeedback] = useState<{ text: string; tone: 'INFO' | 'WARN' } | null>(null);
  const [talismanFeedback, setTalismanFeedback] = useState<{ text: string; tone: 'INFO' | 'WARN' } | null>(null);
  const [specialRegFeedback, setSpecialRegFeedback] = useState<{ text: string; tone: 'INFO' | 'WARN' } | null>(null);

  // 깃발 UI 상태
  const [activeFlagCampId, setActiveFlagCampId] = useState<string>(STRATEGIC_FLAG_CAMPS[0].id);
  const [selectedFlagId, setSelectedFlagId] = useState<string>(
    STRATEGIC_FLAG_CAMPS[0].flags[0].id
  );
  const [activeFlagSubTab, setActiveFlagSubTab] = useState<FlagSubTab>('FLAG_INFO');
  const [flagFeedback, setFlagFeedback] = useState<{ text: string; tone: 'INFO' | 'WARN' } | null>(null);
  const [showFlagGuide, setShowFlagGuide] = useState<boolean>(false);

  // 서책(전술 병법) UI 상태
  const [activeArtCampId, setActiveArtCampId] = useState<string>(WAR_ART_CAMPS[0].id);
  const [selectedArtId, setSelectedArtId] = useState<string>(WAR_ART_CAMPS[0].arts[0].id);
  const [activeArtSubTab, setActiveArtSubTab] = useState<WarArtSubTab>('ART_INFO');
  const [artFeedback, setArtFeedback] = useState<{ text: string; tone: 'INFO' | 'WARN' } | null>(null);
  const [showArtGuide, setShowArtGuide] = useState<boolean>(false);

  // 도작(군령 병부) UI 상태
  const [activeSealCampId, setActiveSealCampId] = useState<string>(COMMAND_SEAL_CAMPS[0].id);
  const [selectedSealId, setSelectedSealId] = useState<string>(COMMAND_SEAL_CAMPS[0].seals[0].id);
  const [activeSealSubTab, setActiveSealSubTab] = useState<SealSubTab>('SEAL_INFO');
  const [sealFeedback, setSealFeedback] = useState<{ text: string; tone: 'INFO' | 'WARN' } | null>(null);
  const [showSealGuide, setShowSealGuide] = useState<boolean>(false);

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{ text: string; tone: 'INFO' | 'WARN' } | null>(null);
  const [showSystemGuide, setShowSystemGuide] = useState<boolean>(false);

  useEffect(() => {
    if (hallModeNonce > 0) {
      setHallPillar('TROOP_UI');
      setHallMode(initialHallMode);
    }
  }, [hallModeNonce, initialHallMode]);

  useEffect(() => {
    if (troopScopeNonce > 0) {
      setHallPillar('TROOP_UI');
      setHallMode('TROOP');
      setTroopScope(initialTroopScope);
    }
  }, [troopScopeNonce, initialTroopScope]);

  useEffect(() => {
    if (hallPillarNonce > 0 && initialHallPillar) {
      setHallPillar(initialHallPillar);
    }
  }, [hallPillarNonce, initialHallPillar]);

  const validRosterHeroes = useMemo(
    () => Object.values(roster).filter((h) => Boolean(HERO_TEMPLATES[h.id])),
    [roster]
  );

  const ownedMasterHeroes = useMemo(
    () => validRosterHeroes.filter((h) => isMasterEligibleHeroId(h.id)),
    [validRosterHeroes]
  );

  const nonMasterHeroesPreview = useMemo(
    () => validRosterHeroes.filter((h) => !isMasterEligibleHeroId(h.id)).slice(0, 6),
    [validRosterHeroes]
  );

  const ytSortedRosterHeroes = useMemo(
    () =>
      [...validRosterHeroes].sort((a, b) => {
        const ah = a.id === 'zhangliang' ? 2 : isMasterEligibleHeroId(a.id) ? 1 : 0;
        const bh = b.id === 'zhangliang' ? 2 : isMasterEligibleHeroId(b.id) ? 1 : 0;
        if (ah !== bh) return bh - ah;
        return b.level - a.level;
      }),
    [validRosterHeroes]
  );

  const gjSortedRosterHeroes = useMemo(
    () =>
      [...validRosterHeroes].sort((a, b) => {
        const ah = a.id === 'guojia' ? 2 : isMasterEligibleHeroId(a.id) ? 1 : 0;
        const bh = b.id === 'guojia' ? 2 : isMasterEligibleHeroId(b.id) ? 1 : 0;
        if (ah !== bh) return bh - ah;
        return b.level - a.level;
      }),
    [validRosterHeroes]
  );

  const sySortedRosterHeroes = useMemo(
    () =>
      [...validRosterHeroes].sort((a, b) => {
        const ah = a.id === 'suyeonhwa' ? 2 : isMasterEligibleHeroId(a.id) ? 1 : 0;
        const bh = b.id === 'suyeonhwa' ? 2 : isMasterEligibleHeroId(b.id) ? 1 : 0;
        if (ah !== bh) return bh - ah;
        return b.level - a.level;
      }),
    [validRosterHeroes]
  );
  const ljSortedRosterHeroes = useMemo(
    () =>
      [...validRosterHeroes].sort((a, b) => {
        const ah = a.id === 'lyujun' ? 2 : isMasterEligibleHeroId(a.id) ? 1 : 0;
        const bh = b.id === 'lyujun' ? 2 : isMasterEligibleHeroId(b.id) ? 1 : 0;
        if (ah !== bh) return bh - ah;
        return b.level - a.level;
      }),
    [validRosterHeroes]
  );

  const activeCamp = useMemo(
    () => SPECIAL_REGIMENT_CAMPS.find((c) => c.id === activeCampId) ?? SPECIAL_REGIMENT_CAMPS[0],
    [activeCampId]
  );

  const getRegimentState = (reg: SpecialRegimentDef): SpecialRegimentState =>
    getSpecialRegimentState(reg.id, specialRegiments);

  const totalRegimentsCount = SPECIAL_REGIMENTS.length;
  const unlockedRegimentsCount = SPECIAL_REGIMENTS.filter(
    (r) => getRegimentState(r).unlocked
  ).length;
  const assignedRegimentsCount = SPECIAL_REGIMENTS.filter((r) => {
    const st = getRegimentState(r);
    return st.unlocked && Boolean(st.assignedHeroId);
  }).length;

  const selectedRegiment =
    activeCamp.regiments.find((r) => r.id === selectedCardId) ?? activeCamp.regiments[0];
  const selectedState = getRegimentState(selectedRegiment);

  const assignedCommanderId = selectedState.unlocked ? selectedState.assignedHeroId : undefined;
  const assignedCommanderTpl = assignedCommanderId
    ? HERO_TEMPLATES[assignedCommanderId]
    : undefined;
  const isHeirloomActive = isSpecialRegimentHeirloomHero(
    selectedRegiment.id,
    assignedCommanderId
  );

  const currentBonuses = useMemo(
    () => getSpecialRegimentBonusesForLevel(selectedRegiment.id, selectedState.level, isHeirloomActive),
    [selectedRegiment.id, selectedState.level, isHeirloomActive]
  );
  const nextLevelBonuses = useMemo(
    () =>
      selectedState.level < MAX_REGIMENT_LEVEL
        ? getSpecialRegimentBonusesForLevel(selectedRegiment.id, selectedState.level + 1, isHeirloomActive)
        : null,
    [selectedRegiment.id, selectedState.level, isHeirloomActive]
  );

  const currentTotalRows = useMemo(
    () => formatRegimentStats(currentBonuses.totals),
    [currentBonuses.totals]
  );
  const heirloomBonusRows = useMemo(
    () => formatRegimentStats(selectedRegiment.heirloomStatBonuses ?? {}),
    [selectedRegiment.heirloomStatBonuses]
  );
  const nextGainRows = useMemo(
    () =>
      nextLevelBonuses
        ? diffRegimentStats(nextLevelBonuses.totals, currentBonuses.totals)
        : [],
    [nextLevelBonuses, currentBonuses.totals]
  );

  // 보유 중인 전승 명장 후보 중 아직 다른 병종에 매이지 않은 장수 찾기 (원클릭 전승 배속용)
  const quickAssignHeirloomHero = useMemo(() => {
    if (!selectedState.unlocked || isHeirloomActive) return null;
    for (const hid of selectedRegiment.heirloomHeroIds) {
      if (!roster[hid]) continue;
      const existing = getHeroAssignedSpecialRegiment(hid, specialRegiments);
      if (!existing || existing.def.id === selectedRegiment.id) {
        return { heroId: hid, name: HERO_TEMPLATES[hid]?.name ?? hid };
      }
    }
    return null;
  }, [
    selectedState.unlocked,
    isHeirloomActive,
    selectedRegiment.heirloomHeroIds,
    selectedRegiment.id,
    roster,
    specialRegiments,
  ]);

  const sortedRosterHeroes = useMemo(() => {
    if (hallMode !== 'TROOP') return validRosterHeroes;
    const heirloomSet = new Set(selectedRegiment.heirloomHeroIds);
    return [...validRosterHeroes].sort((a, b) => {
      const aAssignedHere = a.id === assignedCommanderId ? 1 : 0;
      const bAssignedHere = b.id === assignedCommanderId ? 1 : 0;
      if (aAssignedHere !== bAssignedHere) return bAssignedHere - aAssignedHere;

      const aHeir = heirloomSet.has(a.id) ? 1 : 0;
      const bHeir = heirloomSet.has(b.id) ? 1 : 0;
      if (aHeir !== bHeir) return bHeir - aHeir;

      if (b.level !== a.level) return b.level - a.level;
      return (HERO_TEMPLATES[a.id]?.name ?? a.id).localeCompare(
        HERO_TEMPLATES[b.id]?.name ?? b.id,
        'ko'
      );
    });
  }, [hallMode, validRosterHeroes, assignedCommanderId, selectedRegiment.heirloomHeroIds]);

  const handleSelectCamp = (camp: SpecialCampDef) => {
    setActiveCampId(camp.id);
    setSelectedCardId(camp.regiments[0].id);
    setFeedback(null);
  };

  const getEffectiveSave = (): GameSaveState => {
    if (saveSnapshot) return saveSnapshot;
    return {
      gold,
      militaryFund: militaryFund ?? 0,
      munitions: munitions ?? 0,
      food: 0,
      warArts,
      specialRegiments,
      buildings,
      conqueredProvinceIds,
    } as GameSaveState;
  };

  const financeBalances = useMemo(() => {
    if (saveSnapshot) return getHeroTroopResources(saveSnapshot);
    return {
      gold: Math.max(0, Math.round(gold)),
      militaryFund: Math.max(0, Math.round(militaryFund ?? 0)),
      food: 0,
      munitions: Math.max(0, Math.round(munitions ?? 0)),
    };
  }, [saveSnapshot, gold, militaryFund, munitions]);

  const handleUnlockClick = (reg: SpecialRegimentDef) => {
    const prereq = canUnlockSpecialRegiment(reg.id, specialRegiments);
    if (!prereq.ok) {
      setFeedback({
        text: prereq.reason ?? '선행 병종 Lv.10(만렙) 달성 후 해금할 수 있습니다.',
        tone: 'WARN',
      });
      return;
    }
    const effSave = getEffectiveSave();
    const devCost = getSpecialRegimentDevCost(reg.id, true, 1, effSave);
    const goldCost = devCost.goldCost > 0 ? devCost.goldCost : reg.unlockGold ?? 400;
    const manualCost = devCost.manualCost || reg.unlockManuals || 1;
    const afford = canAffordFinanceCost(effSave, {
      gold: goldCost,
      militaryFund: devCost.militaryFundCost,
      munitions: devCost.munitionsCost,
    });
    if (!afford.ok || classManuals < manualCost) {
      const extras = classManuals < manualCost ? [`교본 ${classManuals}/${manualCost}`] : [];
      setFeedback({
        text: `${reg.name} 해금 자원 부족 — ${[...afford.missing, ...extras].join(' · ')}`,
        tone: 'WARN',
      });
      return;
    }
    const ok = onUnlockRegiment?.(reg.id, goldCost, manualCost) ?? false;
    if (ok) {
      setFeedback({
        text: `${reg.name} (${reg.hanja}) 편제를 Lv.1로 정식 개방했습니다. (은전 -${goldCost.toLocaleString()}, 군자금 -${devCost.militaryFundCost.toLocaleString()}, 군수품 -${devCost.munitionsCost.toLocaleString()})`,
        tone: 'INFO',
      });
    } else {
      setFeedback({
        text: `${reg.name} 해금 실패: 재정 자원을 다시 확인해 주세요.`,
        tone: 'WARN',
      });
    }
  };

  const handleTrainClick = (reg: SpecialRegimentDef, steps = 1) => {
    const count = Math.max(1, Math.min(4, Math.floor(steps)));
    const effSave = getEffectiveSave();
    const devCost = getSpecialRegimentDevCost(reg.id, false, count, effSave);
    const unitGold = Math.max(1, Math.round((devCost.goldCost > 0 ? devCost.goldCost : (reg.trainGold ?? 150) * count) / count));
    const totalGold = devCost.goldCost > 0 ? devCost.goldCost : (reg.trainGold ?? 150) * count;
    const afford = canAffordFinanceCost(effSave, {
      gold: totalGold,
      militaryFund: devCost.militaryFundCost,
      munitions: devCost.munitionsCost,
    });
    if (!afford.ok) {
      setFeedback({
        text: `병종 훈련 자원 부족 — ${afford.missing.join(' · ')}`,
        tone: 'WARN',
      });
      return;
    }
    const ok = onTrainRegiment?.(reg.id, unitGold, count) ?? false;
    if (ok) {
      const rawNext = selectedState.progress + 25 * count;
      if (rawNext >= 100) {
        if (selectedState.level < MAX_REGIMENT_LEVEL) {
          const nextLv = Math.min(MAX_REGIMENT_LEVEL, selectedState.level + Math.floor(rawNext / 100));
          const milestone = reg.trainingMilestones.find((m) => m.level === nextLv);
          setFeedback({
            text: milestone
              ? `${reg.name} Lv.${nextLv} 승격! 훈련 보너스 [${milestone.title}] 개방 및 능력치가 실제 적용됩니다.`
              : `${reg.name} 훈련 진도 100% 돌파! Lv.${nextLv} 승격으로 능력치가 강화되었습니다.`,
            tone: 'INFO',
          });
        } else {
          setFeedback({
            text: `${reg.name} 정예 훈련 진도 100% 완수! 부대 사기가 극에 달했습니다.`,
            tone: 'INFO',
          });
        }
      } else {
        setFeedback({
          text: `${reg.name} 훈련 완료 (Lv.${selectedState.level} · 진도 ${rawNext}%) · 은전 -${totalGold.toLocaleString()} · 군자금 -${devCost.militaryFundCost.toLocaleString()} · 군수품 -${devCost.munitionsCost.toLocaleString()}`,
          tone: 'INFO',
        });
      }
    } else {
      setFeedback({
        text: `${reg.name} 훈련 실패: 은전·군자금·군수품 잔액을 확인해 주세요.`,
        tone: 'WARN',
      });
    }
  };

  const handleAssignHeroClick = (heroId: string | undefined) => {
    if (!onAssignRegiment) return;
    if (!selectedState.unlocked) {
      setFeedback({
        text: `${selectedRegiment.name} 편제를 먼저 해금해야 장수를 배속할 수 있습니다.`,
        tone: 'WARN',
      });
      return;
    }
    const res = onAssignRegiment(selectedRegiment.id, heroId);
    if (!res.ok) {
      setFeedback({
        text: res.reason ?? '장수를 배속할 수 없습니다.',
        tone: 'WARN',
      });
      return;
    }
    if (!heroId) {
      setFeedback({
        text: `${selectedRegiment.name} 전담 지휘 배속을 해제했습니다.`,
        tone: 'INFO',
      });
      return;
    }
    const hName = HERO_TEMPLATES[heroId]?.name ?? heroId;
    const heirloom = isSpecialRegimentHeirloomHero(selectedRegiment.id, heroId);
    setFeedback({
      text: heirloom
        ? `${hName} 장수를 ${selectedRegiment.name}(Lv.${selectedState.level})에 전승 명장으로 배속! [${selectedRegiment.heirloomFeatureName}] 및 전승 명장 보너스가 발동합니다.`
        : `${hName} 장수를 ${selectedRegiment.name}(Lv.${selectedState.level}) 전담 지휘관으로 배속했습니다.`,
      tone: 'INFO',
    });
  };

  // === 깃발 UI 파생 상태 ===
  const activeFlagCamp = useMemo(
    () => STRATEGIC_FLAG_CAMPS.find((c) => c.id === activeFlagCampId) ?? STRATEGIC_FLAG_CAMPS[0],
    [activeFlagCampId]
  );
  const getFlagState = (flag: StrategicFlagDef): StrategicFlagState =>
    getStrategicFlagState(flag.id, strategicFlags);

  const totalFlagsCount = STRATEGIC_FLAGS.length;
  const unlockedFlagsCount = STRATEGIC_FLAGS.filter((f) => getFlagState(f).unlocked).length;
  const assignedFlagsCount = STRATEGIC_FLAGS.filter((f) => {
    const st = getFlagState(f);
    return st.unlocked && Boolean(st.assignedHeroId);
  }).length;

  const selectedFlag =
    activeFlagCamp.flags.find((f) => f.id === selectedFlagId) ?? activeFlagCamp.flags[0];
  const selectedFlagState = getFlagState(selectedFlag);
  const flagWearerId = selectedFlagState.unlocked ? selectedFlagState.assignedHeroId : undefined;
  const flagWearerTpl = flagWearerId ? HERO_TEMPLATES[flagWearerId] : undefined;
  const isFlagHeirloomActive = isStrategicFlagHeirloomHero(selectedFlag.id, flagWearerId);

  const currentFlagBonuses = useMemo(
    () =>
      getStrategicFlagBonusesForLevel(
        selectedFlag.id,
        selectedFlagState.level,
        isFlagHeirloomActive
      ),
    [selectedFlag.id, selectedFlagState.level, isFlagHeirloomActive]
  );
  const nextFlagLevelBonuses = useMemo(
    () =>
      selectedFlagState.level < MAX_FLAG_LEVEL
        ? getStrategicFlagBonusesForLevel(
            selectedFlag.id,
            selectedFlagState.level + 1,
            isFlagHeirloomActive
          )
        : null,
    [selectedFlag.id, selectedFlagState.level, isFlagHeirloomActive]
  );

  const currentFlagTotalRows = useMemo(
    () => formatRegimentStats(currentFlagBonuses.totals as SpecialRegimentScalingStats),
    [currentFlagBonuses.totals]
  );
  const flagHeirloomBonusRows = useMemo(
    () =>
      formatRegimentStats(
        (selectedFlag.heirloomStatBonuses ?? {}) as SpecialRegimentScalingStats
      ),
    [selectedFlag.heirloomStatBonuses]
  );
  const nextFlagGainRows = useMemo(
    () =>
      nextFlagLevelBonuses
        ? diffRegimentStats(
            nextFlagLevelBonuses.totals as SpecialRegimentScalingStats,
            currentFlagBonuses.totals as SpecialRegimentScalingStats
          )
        : [],
    [nextFlagLevelBonuses, currentFlagBonuses.totals]
  );

  const selectedFlagAffixes = useMemo(
    () =>
      ensureThreeSuppressionAffixes(
        'FLAG',
        selectedFlagState.randomAffixes,
        selectedFlagState.level,
        Boolean(selectedFlagState.extremeAwakened),
        selectedFlag.id
      ),
    [selectedFlagState.randomAffixes, selectedFlagState.level, selectedFlagState.extremeAwakened, selectedFlag.id]
  );
  const selectedFlagAffixSummary = useMemo(
    () => summarizeSuppressionAffixes(selectedFlagAffixes, Boolean(selectedFlagState.extremeAwakened)),
    [selectedFlagAffixes, selectedFlagState.extremeAwakened]
  );
  const selectedFlagRerollCost = getSuppressionAffixRerollCost(selectedFlagState.affixRerollCount ?? 0);
  const selectedFlagExtremeEval = useMemo(
    () =>
      evaluateFlagOrSealExtremeAwakening({
        kind: 'FLAG',
        itemState: selectedFlagState,
        highestDifficultyCleared,
        clearedDifficulties,
        highestTowerFloor,
      }),
    [selectedFlagState, highestDifficultyCleared, clearedDifficulties, highestTowerFloor]
  );

  const quickAssignFlagHeirloomHero = useMemo(() => {
    if (!selectedFlagState.unlocked || isFlagHeirloomActive) return null;
    for (const hid of selectedFlag.heirloomHeroIds) {
      if (!roster[hid]) continue;
      const existing = getHeroAssignedStrategicFlag(hid, strategicFlags);
      if (!existing || existing.def.id === selectedFlag.id) {
        return { heroId: hid, name: HERO_TEMPLATES[hid]?.name ?? hid };
      }
    }
    return null;
  }, [
    selectedFlagState.unlocked,
    isFlagHeirloomActive,
    selectedFlag.heirloomHeroIds,
    selectedFlag.id,
    roster,
    strategicFlags,
  ]);

  const sortedFlagRosterHeroes = useMemo(() => {
    if (hallMode !== 'FLAG') return validRosterHeroes;
    const heirloomSet = new Set(selectedFlag.heirloomHeroIds);
    return [...validRosterHeroes].sort((a, b) => {
      const aHere = a.id === flagWearerId ? 1 : 0;
      const bHere = b.id === flagWearerId ? 1 : 0;
      if (aHere !== bHere) return bHere - aHere;
      const aHeir = heirloomSet.has(a.id) ? 1 : 0;
      const bHeir = heirloomSet.has(b.id) ? 1 : 0;
      if (aHeir !== bHeir) return bHeir - aHeir;
      if (b.level !== a.level) return b.level - a.level;
      return (HERO_TEMPLATES[a.id]?.name ?? a.id).localeCompare(
        HERO_TEMPLATES[b.id]?.name ?? b.id,
        'ko'
      );
    });
  }, [hallMode, validRosterHeroes, flagWearerId, selectedFlag.heirloomHeroIds]);

  const handleSelectFlagCamp = (camp: StrategicFlagCampDef) => {
    setActiveFlagCampId(camp.id);
    setSelectedFlagId(camp.flags[0].id);
    setFlagFeedback(null);
  };

  const handleUnlockFlagClick = (flag: StrategicFlagDef) => {
    const prereq = canUnlockStrategicFlag(flag.id, strategicFlags);
    if (!prereq.ok) {
      setFlagFeedback({
        text: prereq.reason ?? '선행 군기 Lv.10(만렙) 달성 후 해금할 수 있습니다.',
        tone: 'WARN',
      });
      return;
    }
    const goldCost = flag.unlockGold ?? 420;
    const manualCost = flag.unlockManuals ?? 2;
    if (gold < goldCost || classManuals < manualCost) {
      setFlagFeedback({
        text: `${flag.name} 해금에는 은화 ${goldCost.toLocaleString()} · 병종 교본 ${manualCost}개가 필요합니다.`,
        tone: 'WARN',
      });
      return;
    }
    const ok = onUnlockFlag?.(flag.id, goldCost, manualCost) ?? false;
    if (ok) {
      setFlagFeedback({
        text: `${flag.name} (${flag.hanja}) 전장 군기를 Lv.1로 제식 편성했습니다. 아래에서 1명의 장수에게 수여하세요.`,
        tone: 'INFO',
      });
    }
  };

  const handleTrainFlagClick = (flag: StrategicFlagDef, steps = 1) => {
    const trainGold = flag.trainGold ?? 180;
    const count = Math.max(1, Math.min(4, Math.floor(steps)));
    const totalCost = trainGold * count;
    if (gold < totalCost) {
      setFlagFeedback({
        text: `군기 강화에는 은화 ${totalCost.toLocaleString()}가 필요합니다.`,
        tone: 'WARN',
      });
      return;
    }
    const ok = onTrainFlag?.(flag.id, trainGold, count) ?? false;
    if (ok) {
      const rawNext = selectedFlagState.progress + 25 * count;
      if (rawNext >= 100 && selectedFlagState.level < MAX_FLAG_LEVEL) {
        const nextLv = Math.min(MAX_FLAG_LEVEL, selectedFlagState.level + Math.floor(rawNext / 100));
        const milestone = flag.trainingMilestones.find((m) => m.level === nextLv);
        setFlagFeedback({
          text: milestone
            ? `${flag.name} Lv.${nextLv} 승격! [${milestone.title}] 효과 및 오라가 강화되었습니다.`
            : `${flag.name} 강화 진도 100%! Lv.${nextLv}로 상승했습니다.`,
          tone: 'INFO',
        });
      } else {
        setFlagFeedback({
          text: `${flag.name} 강화 완료 (Lv.${selectedFlagState.level} · 진도 ${Math.min(100, rawNext)}%)`,
          tone: 'INFO',
        });
      }
    }
  };

  const handleAssignFlagClick = (heroId: string | undefined) => {
    if (!onAssignFlag) return;
    if (!selectedFlagState.unlocked) {
      setFlagFeedback({
        text: `${selectedFlag.name} 군기를 먼저 해금해야 장수에게 착용시킬 수 있습니다.`,
        tone: 'WARN',
      });
      return;
    }
    const res = onAssignFlag(selectedFlag.id, heroId);
    if (!res.ok) {
      setFlagFeedback({
        text: res.reason ?? '깃발을 착용할 수 없습니다.',
        tone: 'WARN',
      });
      return;
    }
    if (!heroId) {
      setFlagFeedback({
        text: `${selectedFlag.name} 착용을 해제했습니다.`,
        tone: 'INFO',
      });
      return;
    }
    const hName = HERO_TEMPLATES[heroId]?.name ?? heroId;
    const heirloom = isStrategicFlagHeirloomHero(selectedFlag.id, heroId);
    setFlagFeedback({
      text: heirloom
        ? `${hName} 장수에게 ${selectedFlag.name}(Lv.${selectedFlagState.level}) 수여! [${selectedFlag.heirloomFeatureName}] 전승 가호가 발동합니다.`
        : `${hName} 장수에게 ${selectedFlag.name}(Lv.${selectedFlagState.level}) 전장 군기를 수여했습니다.`,
      tone: 'INFO',
    });
  };

  // === 서책(전술 병법) UI 파생 상태 ===
  const activeArtCamp = useMemo(
    () => WAR_ART_CAMPS.find((c) => c.id === activeArtCampId) ?? WAR_ART_CAMPS[0],
    [activeArtCampId]
  );
  const getArtState = (art: WarArtDef): WarArtState => getWarArtState(art.id, warArts);
  const totalArtsCount = WAR_ARTS.length;
  const unlockedArtsCount = WAR_ARTS.filter((a) => getArtState(a).unlocked).length;
  const assignedArtsCount = WAR_ARTS.filter((a) => {
    const st = getArtState(a);
    return st.unlocked && Boolean(st.assignedHeroId);
  }).length;
  const selectedArt = activeArtCamp.arts.find((a) => a.id === selectedArtId) ?? activeArtCamp.arts[0];
  const selectedArtState = getArtState(selectedArt);
  const artWearerId = selectedArtState.unlocked ? selectedArtState.assignedHeroId : undefined;
  const artWearerTpl = artWearerId ? HERO_TEMPLATES[artWearerId] : undefined;
  const isArtHeirloomActive = isWarArtHeirloomHero(selectedArt.id, artWearerId);

  const currentArtBonuses = useMemo(
    () => getWarArtBonusesForLevel(selectedArt.id, selectedArtState.level, isArtHeirloomActive),
    [selectedArt.id, selectedArtState.level, isArtHeirloomActive]
  );
  const nextArtLevelBonuses = useMemo(
    () =>
      selectedArtState.level < MAX_WAR_ART_LEVEL
        ? getWarArtBonusesForLevel(selectedArt.id, selectedArtState.level + 1, isArtHeirloomActive)
        : null,
    [selectedArt.id, selectedArtState.level, isArtHeirloomActive]
  );
  const currentArtTotalRows = useMemo(
    () => formatRegimentStats(currentArtBonuses.totals as SpecialRegimentScalingStats),
    [currentArtBonuses.totals]
  );
  const artHeirloomBonusRows = useMemo(
    () => formatRegimentStats((selectedArt.heirloomStatBonuses ?? {}) as SpecialRegimentScalingStats),
    [selectedArt.heirloomStatBonuses]
  );
  const nextArtGainRows = useMemo(
    () =>
      nextArtLevelBonuses
        ? diffRegimentStats(
            nextArtLevelBonuses.totals as SpecialRegimentScalingStats,
            currentArtBonuses.totals as SpecialRegimentScalingStats
          )
        : [],
    [nextArtLevelBonuses, currentArtBonuses.totals]
  );

  const quickAssignArtHeirloomHero = useMemo(() => {
    if (!selectedArtState.unlocked || isArtHeirloomActive) return null;
    for (const hid of selectedArt.heirloomHeroIds) {
      if (!roster[hid]) continue;
      const existing = getHeroAssignedWarArt(hid, warArts);
      if (!existing || existing.def.id === selectedArt.id) {
        return { heroId: hid, name: HERO_TEMPLATES[hid]?.name ?? hid };
      }
    }
    return null;
  }, [selectedArtState.unlocked, isArtHeirloomActive, selectedArt.heirloomHeroIds, selectedArt.id, roster, warArts]);

  const sortedArtRosterHeroes = useMemo(() => {
    if (hallMode !== 'BOOK') return validRosterHeroes;
    const heirloomSet = new Set(selectedArt.heirloomHeroIds);
    return [...validRosterHeroes].sort((a, b) => {
      const aHere = a.id === artWearerId ? 1 : 0;
      const bHere = b.id === artWearerId ? 1 : 0;
      if (aHere !== bHere) return bHere - aHere;
      const aHeir = heirloomSet.has(a.id) ? 1 : 0;
      const bHeir = heirloomSet.has(b.id) ? 1 : 0;
      if (aHeir !== bHeir) return bHeir - aHeir;
      if (b.level !== a.level) return b.level - a.level;
      return (HERO_TEMPLATES[a.id]?.name ?? a.id).localeCompare(
        HERO_TEMPLATES[b.id]?.name ?? b.id,
        'ko'
      );
    });
  }, [hallMode, validRosterHeroes, artWearerId, selectedArt.heirloomHeroIds]);

  const handleSelectArtCamp = (camp: WarArtCampDef) => {
    setActiveArtCampId(camp.id);
    setSelectedArtId(camp.arts[0].id);
    setArtFeedback(null);
  };

  const handleUnlockArtClick = (art: WarArtDef) => {
    const prereq = canUnlockWarArt(art.id, warArts);
    if (!prereq.ok) {
      setArtFeedback({
        text: prereq.reason ?? '선행 서책 Lv.10(만렙) 달성 후 해금할 수 있습니다.',
        tone: 'WARN',
      });
      return;
    }
    if (gold < art.unlockGold) {
      setArtFeedback({ text: `은화가 부족합니다. (필요 은화 ${art.unlockGold})`, tone: 'WARN' });
      return;
    }
    if (classManuals < art.unlockManuals) {
      setArtFeedback({ text: `병종 교본이 부족합니다. (필요 교본 ${art.unlockManuals}권)`, tone: 'WARN' });
      return;
    }
    const ok = onUnlockWarArt ? onUnlockWarArt(art.id, art.unlockGold, art.unlockManuals) : false;
    setArtFeedback(
      ok
        ? { text: `${art.name} 전술 서책을 해금했습니다! (1명에게 전수 가능)`, tone: 'INFO' }
        : { text: '서책 해금 조건을 확인해 주세요.', tone: 'WARN' }
    );
  };

  const handleTrainArtClick = (art: WarArtDef, steps = 1) => {
    const st = getArtState(art);
    if (!st.unlocked) {
      setArtFeedback({ text: '먼저 전술 서책을 해금해야 연마할 수 있습니다.', tone: 'WARN' });
      return;
    }
    if (st.level >= MAX_WAR_ART_LEVEL && st.progress >= 100) {
      setArtFeedback({ text: `${art.name}은(는) 이미 최고 Lv.${MAX_WAR_ART_LEVEL}입니다.`, tone: 'INFO' });
      return;
    }
    const count = Math.max(1, Math.min(4, Math.floor(steps)));
    const totalCost = art.trainGold * count;
    if (gold < totalCost) {
      setArtFeedback({
        text: `은화가 부족합니다. (필요 은화 ${totalCost.toLocaleString()})`,
        tone: 'WARN',
      });
      return;
    }
    const ok = onTrainWarArt ? onTrainWarArt(art.id, art.trainGold, count) : false;
    if (!ok) {
      setArtFeedback({ text: '서책 연마를 진행할 수 없습니다.', tone: 'WARN' });
      return;
    }
    const rawNext = st.progress + 25 * count;
    if (rawNext >= 100 && st.level < MAX_WAR_ART_LEVEL) {
      const reachedLv = Math.min(MAX_WAR_ART_LEVEL, st.level + Math.floor(rawNext / 100));
      const ms = art.trainingMilestones.find((m) => m.level === reachedLv);
      setArtFeedback({
        text: ms
          ? `${art.name} Lv.${reachedLv} 승격! [${ms.title}] 개방 (${ms.description})`
          : `${art.name} Lv.${reachedLv} 달성! 전술 능력치가 증가했습니다.`,
        tone: 'INFO',
      });
    } else {
      setArtFeedback({
        text: `${art.name} 서책 연마 진도 ${Math.min(100, rawNext)}%`,
        tone: 'INFO',
      });
    }
  };

  const handleAssignArtClick = (heroId: string | undefined) => {
    if (!onAssignWarArt) return;
    const res = onAssignWarArt(selectedArt.id, heroId);
    if (!res.ok) {
      setArtFeedback({ text: res.reason ?? '서책 전수 변경 실패', tone: 'WARN' });
      return;
    }
    if (!heroId) {
      setArtFeedback({ text: `${selectedArt.name} 서책 전수를 해제했습니다.`, tone: 'INFO' });
    } else {
      const hName = HERO_TEMPLATES[heroId]?.name ?? heroId;
      const heir = isWarArtHeirloomHero(selectedArt.id, heroId);
      setArtFeedback({
        text: heir
          ? `${hName}에게 ${selectedArt.name} 전수 완료! [${selectedArt.heirloomFeatureName}] 발동!`
          : `${hName}에게 ${selectedArt.name} 서책을 전수했습니다.`,
        tone: 'INFO',
      });
    }
  };

  // === 도작(군령 병부) UI 파생 상태 ===
  const activeSealCamp = useMemo(
    () => COMMAND_SEAL_CAMPS.find((c) => c.id === activeSealCampId) ?? COMMAND_SEAL_CAMPS[0],
    [activeSealCampId]
  );
  const getSealState = (seal: CommandSealDef): CommandSealState =>
    getCommandSealState(seal.id, commandSeals);
  const totalSealsCount = COMMAND_SEALS.length;
  const unlockedSealsCount = COMMAND_SEALS.filter((s) => getSealState(s).unlocked).length;
  const assignedSealsCount = COMMAND_SEALS.filter((s) => {
    const st = getSealState(s);
    return st.unlocked && Boolean(st.assignedHeroId);
  }).length;
  const selectedSeal = activeSealCamp.seals.find((s) => s.id === selectedSealId) ?? activeSealCamp.seals[0];
  const selectedSealState = getSealState(selectedSeal);
  const sealWearerId = selectedSealState.unlocked ? selectedSealState.assignedHeroId : undefined;
  const sealWearerTpl = sealWearerId ? HERO_TEMPLATES[sealWearerId] : undefined;
  const isSealHeirloomActive = isCommandSealHeirloomHero(selectedSeal.id, sealWearerId);

  const currentSealBonuses = useMemo(
    () => getCommandSealBonusesForLevel(selectedSeal.id, selectedSealState.level, isSealHeirloomActive),
    [selectedSeal.id, selectedSealState.level, isSealHeirloomActive]
  );
  const nextSealLevelBonuses = useMemo(
    () =>
      selectedSealState.level < MAX_COMMAND_SEAL_LEVEL
        ? getCommandSealBonusesForLevel(selectedSeal.id, selectedSealState.level + 1, isSealHeirloomActive)
        : null,
    [selectedSeal.id, selectedSealState.level, isSealHeirloomActive]
  );
  const currentSealTotalRows = useMemo(
    () => formatRegimentStats(currentSealBonuses.totals as SpecialRegimentScalingStats),
    [currentSealBonuses.totals]
  );
  const sealHeirloomBonusRows = useMemo(
    () => formatRegimentStats((selectedSeal.heirloomStatBonuses ?? {}) as SpecialRegimentScalingStats),
    [selectedSeal.heirloomStatBonuses]
  );
  const nextSealGainRows = useMemo(
    () =>
      nextSealLevelBonuses
        ? diffRegimentStats(
            nextSealLevelBonuses.totals as SpecialRegimentScalingStats,
            currentSealBonuses.totals as SpecialRegimentScalingStats
          )
        : [],
    [nextSealLevelBonuses, currentSealBonuses.totals]
  );

  const selectedSealAffixes = useMemo(
    () =>
      ensureThreeSuppressionAffixes(
        'SEAL',
        selectedSealState.randomAffixes,
        selectedSealState.level,
        Boolean(selectedSealState.extremeAwakened),
        selectedSeal.id
      ),
    [selectedSealState.randomAffixes, selectedSealState.level, selectedSealState.extremeAwakened, selectedSeal.id]
  );
  const selectedSealAffixSummary = useMemo(
    () => summarizeSuppressionAffixes(selectedSealAffixes, Boolean(selectedSealState.extremeAwakened)),
    [selectedSealAffixes, selectedSealState.extremeAwakened]
  );
  const selectedSealRerollCost = getSuppressionAffixRerollCost(selectedSealState.affixRerollCount ?? 0);
  const selectedSealExtremeEval = useMemo(
    () =>
      evaluateFlagOrSealExtremeAwakening({
        kind: 'SEAL',
        itemState: selectedSealState,
        highestDifficultyCleared,
        clearedDifficulties,
        highestTowerFloor,
      }),
    [selectedSealState, highestDifficultyCleared, clearedDifficulties, highestTowerFloor]
  );

  const quickAssignSealHeirloomHero = useMemo(() => {
    if (!selectedSealState.unlocked || isSealHeirloomActive) return null;
    for (const hid of selectedSeal.heirloomHeroIds) {
      if (!roster[hid]) continue;
      const existing = getHeroAssignedCommandSeal(hid, commandSeals);
      if (!existing || existing.def.id === selectedSeal.id) {
        return { heroId: hid, name: HERO_TEMPLATES[hid]?.name ?? hid };
      }
    }
    return null;
  }, [selectedSealState.unlocked, isSealHeirloomActive, selectedSeal.heirloomHeroIds, selectedSeal.id, roster, commandSeals]);

  const sortedSealRosterHeroes = useMemo(() => {
    if (hallMode !== 'SEAL') return validRosterHeroes;
    const heirloomSet = new Set(selectedSeal.heirloomHeroIds);
    return [...validRosterHeroes].sort((a, b) => {
      const aHere = a.id === sealWearerId ? 1 : 0;
      const bHere = b.id === sealWearerId ? 1 : 0;
      if (aHere !== bHere) return bHere - aHere;
      const aHeir = heirloomSet.has(a.id) ? 1 : 0;
      const bHeir = heirloomSet.has(b.id) ? 1 : 0;
      if (aHeir !== bHeir) return bHeir - aHeir;
      if (b.level !== a.level) return b.level - a.level;
      return (HERO_TEMPLATES[a.id]?.name ?? a.id).localeCompare(
        HERO_TEMPLATES[b.id]?.name ?? b.id,
        'ko'
      );
    });
  }, [hallMode, validRosterHeroes, sealWearerId, selectedSeal.heirloomHeroIds]);

  const handleSelectSealCamp = (camp: CommandSealCampDef) => {
    setActiveSealCampId(camp.id);
    setSelectedSealId(camp.seals[0].id);
    setSealFeedback(null);
  };

  const handleUnlockSealClick = (seal: CommandSealDef) => {
    const prereq = canUnlockCommandSeal(seal.id, commandSeals);
    if (!prereq.ok) {
      setSealFeedback({
        text: prereq.reason ?? '선행 도작 Lv.10(만렙) 달성 후 해금할 수 있습니다.',
        tone: 'WARN',
      });
      return;
    }
    if (gold < seal.unlockGold) {
      setSealFeedback({ text: `은화가 부족합니다. (필요 은화 ${seal.unlockGold})`, tone: 'WARN' });
      return;
    }
    if (classManuals < seal.unlockManuals) {
      setSealFeedback({ text: `병종 교본이 부족합니다. (필요 교본 ${seal.unlockManuals}권)`, tone: 'WARN' });
      return;
    }
    const ok = onUnlockCommandSeal
      ? onUnlockCommandSeal(seal.id, seal.unlockGold, seal.unlockManuals)
      : false;
    setSealFeedback(
      ok
        ? { text: `${seal.name} 군령 도작을 해금했습니다! (1명에게 수여 가능)`, tone: 'INFO' }
        : { text: '도작 해금 조건을 확인해 주세요.', tone: 'WARN' }
    );
  };

  const handleTrainSealClick = (seal: CommandSealDef, steps = 1) => {
    const st = getSealState(seal);
    if (!st.unlocked) {
      setSealFeedback({ text: '먼저 군령 도작을 해금해야 강화할 수 있습니다.', tone: 'WARN' });
      return;
    }
    if (st.level >= MAX_COMMAND_SEAL_LEVEL && st.progress >= 100) {
      setSealFeedback({ text: `${seal.name}은(는) 이미 최고 Lv.${MAX_COMMAND_SEAL_LEVEL}입니다.`, tone: 'INFO' });
      return;
    }
    const count = Math.max(1, Math.min(4, Math.floor(steps)));
    const totalCost = seal.trainGold * count;
    if (gold < totalCost) {
      setSealFeedback({
        text: `은화가 부족합니다. (필요 은화 ${totalCost.toLocaleString()})`,
        tone: 'WARN',
      });
      return;
    }
    const ok = onTrainCommandSeal ? onTrainCommandSeal(seal.id, seal.trainGold, count) : false;
    if (!ok) {
      setSealFeedback({ text: '도작 강화를 진행할 수 없습니다.', tone: 'WARN' });
      return;
    }
    const rawNext = st.progress + 25 * count;
    if (rawNext >= 100 && st.level < MAX_COMMAND_SEAL_LEVEL) {
      const reachedLv = Math.min(MAX_COMMAND_SEAL_LEVEL, st.level + Math.floor(rawNext / 100));
      const ms = seal.trainingMilestones.find((m) => m.level === reachedLv);
      setSealFeedback({
        text: ms
          ? `${seal.name} Lv.${reachedLv} 승격! [${ms.title}] 개방 (${ms.description})`
          : `${seal.name} Lv.${reachedLv} 달성! 도작 권능이 증가했습니다.`,
        tone: 'INFO',
      });
    } else {
      setSealFeedback({
        text: `${seal.name} 도작 강화 진도 ${Math.min(100, rawNext)}%`,
        tone: 'INFO',
      });
    }
  };

  const handleAssignSealClick = (heroId: string | undefined) => {
    if (!onAssignCommandSeal) return;
    const res = onAssignCommandSeal(selectedSeal.id, heroId);
    if (!res.ok) {
      setSealFeedback({ text: res.reason ?? '도작 수여 변경 실패', tone: 'WARN' });
      return;
    }
    if (!heroId) {
      setSealFeedback({ text: `${selectedSeal.name} 수여를 해제했습니다.`, tone: 'INFO' });
    } else {
      const hName = HERO_TEMPLATES[heroId]?.name ?? heroId;
      const heir = isCommandSealHeirloomHero(selectedSeal.id, heroId);
      setSealFeedback({
        text: heir
          ? `${hName}에게 ${selectedSeal.name} 수여 완료! [${selectedSeal.heirloomFeatureName}] 발동!`
          : `${hName}에게 ${selectedSeal.name} 도작을 수여했습니다.`,
        tone: 'INFO',
      });
    }
  };

  const getHeroResonanceInfo = (heroId: string) =>
    evaluateLegionResonance({
      heroId,
      specialRegiments,
      strategicFlags,
      warArts,
      commandSeals,
    });

  const paladinState = useMemo(
    () => normalizePaladinSanctuaryState(paladinSanctuary),
    [paladinSanctuary]
  );
  const paladinHeroInst = roster.xuchu_paladin;
  const paladinHeroTpl = HERO_TEMPLATES.xuchu_paladin;
  const paladinActiveVow = useMemo(
    () => getPaladinSanctuaryVowDef(paladinState.activeVowId),
    [paladinState.activeVowId]
  );
  const paladinBonuses = useMemo(
    () => getPaladinSanctuaryBonuses(paladinState, 'xuchu_paladin'),
    [paladinState]
  );
  const paladinUpgradeCost = useMemo(
    () => getPaladinSanctuaryUpgradeCost(paladinState.consecrationLevel),
    [paladinState.consecrationLevel]
  );
  const paladinDerivedStats = useMemo(() => {
    if (!paladinHeroInst) return null;
    return calculateHeroCoreAndDerived(paladinHeroInst, inventory, undefined, {
      specialRegiments,
      strategicFlags,
      warArts,
      commandSeals,
      masterEmblems,
      specialTalismans,
      paladinSanctuary: paladinState,
    });
  }, [
    paladinHeroInst,
    inventory,
    specialRegiments,
    strategicFlags,
    warArts,
    commandSeals,
    masterEmblems,
    specialTalismans,
    paladinState,
  ]);
  const diaochanShingiHeroInst = roster.diaochan_shingi;
  const diaochanShingiHeroTpl = HERO_TEMPLATES.diaochan_shingi;
  const diaochanShingiDerivedStats = useMemo(() => {
    if (!diaochanShingiHeroInst) return null;
    return calculateHeroCoreAndDerived(diaochanShingiHeroInst, inventory, undefined, {
      specialRegiments,
      strategicFlags,
      warArts,
      commandSeals,
      masterEmblems,
      specialTalismans,
      paladinSanctuary: paladinState,
    });
  }, [
    diaochanShingiHeroInst,
    inventory,
    specialRegiments,
    strategicFlags,
    warArts,
    commandSeals,
    masterEmblems,
    specialTalismans,
    paladinState,
  ]);
  const destinySoulNorm = useMemo(() => normalizeDestinySoulState(destinySoul), [destinySoul]);
  const destinyActivePairCount = useMemo(
    () =>
      evaluateAllDestinySoulPairs({
        roster,
        deployedIds,
        bonds,
        soulState: destinySoulNorm,
        inventory,
      }).filter((p) => p.isResonanceActive || p.pairRingsActive).length,
    [roster, deployedIds, bonds, destinySoulNorm, inventory]
  );

  const SHINGI_HERO_DEFS = useMemo(
    () =>
      [
        {
          id: 'xuchu_paladin' as const,
          label: '허저(팔라딘)',
          subtitle: '성약 중세 철갑 · 수호 팔라딘',
          accent: '#6BD0F2',
          badgeClass: 'bg-[#143242] border-[#5EC4E8]/75 text-[#9CE7FF]',
          panelClass: 'border-[#3D6078] bg-[#101820]',
          skillBtnClass: 'border-[#2C475A] hover:border-[#6BD0F2] bg-[#14202A]',
          ownerTone: 'border-[#488CA6] bg-[#102633] text-[#9CE7FF]',
          skills: [
            'sig_xuchu_paladin_oath_hammer',
            'wpn_paladin_oath_smite',
            'arm_paladin_crusade_aegis',
          ],
          relics: [
            { id: 'wpn_paladin_oath_hammer', reqLv: 2, goldCost: 1200, ironCost: 40, stoneCost: 12 },
            { id: 'arm_paladin_crusade_plate', reqLv: 3, goldCost: 1400, ironCost: 50, stoneCost: 16 },
          ],
        },
        {
          id: 'diaochan_shingi' as const,
          label: '초선(신기)',
          subtitle: '무예 쌍절 · 검무 신기',
          accent: '#FCA5A5',
          badgeClass: 'bg-[#3B1822] border-[#D47387]/70 text-[#FFB8C6]',
          panelClass: 'border-[#8E4B5A] bg-gradient-to-br from-[#231016] via-[#170C10] to-[#10090C]',
          skillBtnClass: 'border-[#5A2D38] hover:border-[#FCA5A5] bg-[#1D0E13]',
          ownerTone: 'border-[#B85E73] bg-[#2D141B] text-[#FFB8C6]',
          skills: [
            'sig_diaochan_shingi_blade',
            'wpn_diaochan_shingi_strike',
            'arm_diaochan_shingi_veil',
          ],
          relics: [
            { id: 'wpn_diaochan_shingi_glaive', reqLv: 2, goldCost: 1200, ironCost: 40, stoneCost: 12 },
            { id: 'arm_diaochan_shingi_silkmail', reqLv: 3, goldCost: 1400, ironCost: 50, stoneCost: 16 },
          ],
        },
        {
          id: 'tianfeng_shingi' as const,
          label: '전풍(신기)',
          subtitle: '하북 제일 책사 · 직언의 천재',
          accent: '#5EEAD4',
          badgeClass: 'bg-[#103230] border-[#2DD4BF]/70 text-[#99F6E4]',
          panelClass: 'border-[#2E6B66] bg-gradient-to-br from-[#0F2322] via-[#0D1819] to-[#091112]',
          skillBtnClass: 'border-[#285450] hover:border-[#5EEAD4] bg-[#112221]',
          ownerTone: 'border-[#2DD4BF]/75 bg-[#0F2D2B] text-[#99F6E4]',
          skills: [
            'sig_tianfeng_shingi_scroll',
            'wpn_tianfeng_shingi_strike',
            'arm_tianfeng_shingi_ward',
          ],
          relics: [
            { id: 'wpn_tianfeng_shingi_scroll', reqLv: 2, goldCost: 1200, ironCost: 40, stoneCost: 12 },
            { id: 'arm_tianfeng_shingi_robe', reqLv: 3, goldCost: 1400, ironCost: 50, stoneCost: 16 },
          ],
        },
        {
          id: 'jushou_shingi' as const,
          label: '저수(신기)',
          subtitle: '기주 도독 · 병법 수성의 명장',
          accent: '#A5B4FC',
          badgeClass: 'bg-[#1E2347] border-[#818CF8]/70 text-[#C7D2FE]',
          panelClass: 'border-[#454D85] bg-gradient-to-br from-[#161933] via-[#101324] to-[#0B0D18]',
          skillBtnClass: 'border-[#343B69] hover:border-[#A5B4FC] bg-[#15182E]',
          ownerTone: 'border-[#818CF8]/75 bg-[#1C2142] text-[#C7D2FE]',
          skills: [
            'sig_jushou_shingi_command',
            'wpn_jushou_shingi_strike',
            'arm_jushou_shingi_bastion',
          ],
          relics: [
            { id: 'wpn_jushou_shingi_sword', reqLv: 2, goldCost: 1200, ironCost: 40, stoneCost: 12 },
            { id: 'arm_jushou_shingi_mail', reqLv: 3, goldCost: 1400, ironCost: 50, stoneCost: 16 },
          ],
        },
      ] as const,
    []
  );

  const activeShingiDef =
    SHINGI_HERO_DEFS.find((d) => d.id === selectedShingiHeroId) ?? SHINGI_HERO_DEFS[0];
  const activeShingiHeroInst = roster[activeShingiDef.id];
  const activeShingiHeroTpl = HERO_TEMPLATES[activeShingiDef.id];
  const activeShingiBonuses = useMemo(
    () => getPaladinSanctuaryBonuses(paladinState, activeShingiDef.id),
    [paladinState, activeShingiDef.id]
  );
  const activeShingiDerivedStats = useMemo(() => {
    if (!activeShingiHeroInst) return null;
    return calculateHeroCoreAndDerived(activeShingiHeroInst, inventory, undefined, {
      specialRegiments,
      strategicFlags,
      warArts,
      commandSeals,
      masterEmblems,
      specialTalismans,
      paladinSanctuary: paladinState,
    });
  }, [
    activeShingiHeroInst,
    inventory,
    specialRegiments,
    strategicFlags,
    warArts,
    commandSeals,
    masterEmblems,
    specialTalismans,
    paladinState,
  ]);

  return (
    <div
      data-testid="special-troop-camp-hall"
      className={`flex-1 min-h-0 h-full flex flex-col overflow-hidden rounded-xl border-2 border-[#7A5B32] bg-gradient-to-b from-[#23160C] via-[#170F08] to-[#110B06] ${compact ? 'p-2 gap-2' : 'p-2.5 @xl:p-3.5 gap-2.5'} shadow-[0_20px_50px_rgba(0,0,0,0.8)]`}
    >
      {/* Top Barracks (병영) Pillar Switcher: 병종 UI / 신기 UI */}
      <div className="shrink-0 relative overflow-hidden rounded-lg border border-[#6E512B]/85 bg-[#170F08] p-2 space-y-2">
        <SmartImg
          src={BACKDROP_BARRACKS_ARMORY}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A1109]/94 via-[#24170C]/84 to-[#1A1109]/94" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-lg border border-[#7A5B32] bg-[#120B06]/95">
            <button
              type="button"
              data-testid="hall-pillar-troop"
              onClick={() => setHallPillar('TROOP_UI')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                hallPillar === 'TROOP_UI'
                  ? 'bg-gradient-to-b from-[#D4A853] to-[#9E7328] text-[#17110A] shadow'
                  : 'text-[#CBB898] hover:text-[#FFF3D6]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>병종 UI</span>
              <span className="font-mono-num text-[10px] opacity-80">
                (병종·군기·서책·도작)
              </span>
            </button>
            <button
              type="button"
              data-testid="hall-pillar-shingi"
              onClick={() => setHallPillar('SHINGI_UI')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                hallPillar === 'SHINGI_UI'
                  ? 'bg-gradient-to-b from-[#5EC4E8] to-[#2B6E8C] text-[#09151C] shadow'
                  : 'text-[#9ED9EE] hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>신기 UI · 성약 제단</span>
              <span className="font-mono-num text-[10px] opacity-85">
                {paladinState.unlocked ? `Lv.${paladinState.consecrationLevel}/${PALADIN_SANCTUARY_MAX_LEVEL}` : '미개방'}
              </span>
            </button>
            <button
              type="button"
              data-testid="hall-pillar-destiny-soul"
              onClick={() => setHallPillar('DESTINY_SOUL_UI')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                hallPillar === 'DESTINY_SOUL_UI'
                  ? 'bg-gradient-to-b from-[#F472B6] to-[#BE185D] text-white border border-[#FBCFE8] shadow-[0_0_12px_rgba(244,114,182,0.45)]'
                  : 'text-[#F9A8D4] hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>연혼 UI · 동심연혼</span>
              <span className="font-mono-num text-[10px] opacity-90">
                Lv.{destinySoulNorm.level}/{DESTINY_SOUL_MAX_LEVEL}
                {destinyActivePairCount > 0 ? ` · 활성 ${destinyActivePairCount}` : ''}
              </span>
            </button>
            <button
              type="button"
              data-testid="hall-pillar-secret-arts"
              onClick={() => setHallPillar('SECRET_ARTS_UI')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                hallPillar === 'SECRET_ARTS_UI'
                  ? 'bg-gradient-to-b from-[#A855F7] to-[#6B21A8] text-white border border-[#E9D5FF] shadow-[0_0_12px_rgba(168,85,247,0.45)]'
                  : 'text-[#D8B4FE] hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>비기 UI · 사대전설</span>
              <span className="font-mono-num text-[10px] opacity-90">
                ({LEGENDARY_SECRET_ARTS.filter((d) => normalizeLegendarySecretArtsState(legendarySecretArts)[d.id]?.unlocked).length}/{LEGENDARY_SECRET_ARTS.length})
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-num text-[#E4D4BA]">
            <span className="px-2 py-0.5 rounded bg-[#140D07]/85 border border-[#5B4227]">
              은화 <strong className="text-[#F0C562] tabular-nums">{gold.toLocaleString()}</strong>
            </span>
            <span className="px-2 py-0.5 rounded bg-[#140D07]/85 border border-[#5B4227]">
              병종 교본 <strong className="text-[#5ED098] tabular-nums">{classManuals}</strong>
            </span>
            <span className="px-2 py-0.5 rounded bg-[#140D07]/85 border border-[#5B4227]">
              연마석 <strong className="text-[#9EE8FF] tabular-nums">{refinementStones}</strong>
            </span>
            <span className="px-2 py-0.5 rounded bg-[#140D07]/85 border border-[#5B4227]">
              철광석 <strong className="text-[#D4DCE6] tabular-nums">{iron.toLocaleString()}</strong>
            </span>
          </div>
        </div>

        {hallPillar === 'TROOP_UI' && (
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#5B4227]/60">
            <div
              role="tablist"
              aria-label="병종·깃발·서책·도작 전환"
              className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-lg border border-[#6E512B] bg-[#120B06]/90"
            >
              <button
                type="button"
                role="tab"
                aria-selected={hallMode === 'TROOP'}
                data-testid="hall-mode-troop"
                onClick={() => setHallMode('TROOP')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                  hallMode === 'TROOP'
                    ? 'bg-gradient-to-b from-[#8A561E] to-[#59340F] border border-[#F3CA67] text-[#FFF4CF] shadow'
                    : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
                }`}
              >
                <Shield className="w-3.5 h-3.5 text-[#F3CA67]" />
                <span>병종</span>
                <span className="font-mono-num text-[10px] opacity-85 tabular-nums">
                  ({unlockedRegimentsCount}/{totalRegimentsCount})
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={hallMode === 'FLAG'}
                data-testid="hall-mode-flag"
                onClick={() => setHallMode('FLAG')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                  hallMode === 'FLAG'
                    ? 'bg-gradient-to-b from-[#9E2B1E] to-[#6B180F] border border-[#F3CA67] text-[#FFF4CF] shadow'
                    : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
                }`}
              >
                <Flag className="w-3.5 h-3.5 text-[#F3CA67]" />
                <span>깃발 UI</span>
                <span className="font-mono-num text-[10px] opacity-85 tabular-nums">
                  ({unlockedFlagsCount}/{totalFlagsCount})
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={hallMode === 'BOOK'}
                data-testid="hall-mode-war-art"
                onClick={() => setHallMode('BOOK')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                  hallMode === 'BOOK'
                    ? 'bg-gradient-to-b from-[#1F5A45] to-[#133B2D] border border-[#6AD19E] text-[#E6FFF2] shadow'
                    : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-[#7AE0AC]" />
                <span>서책 UI</span>
                <span className="font-mono-num text-[10px] opacity-85 tabular-nums">
                  ({unlockedArtsCount}/{totalArtsCount})
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={hallMode === 'SEAL'}
                data-testid="hall-mode-command-seal"
                onClick={() => setHallMode('SEAL')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                  hallMode === 'SEAL'
                    ? 'bg-gradient-to-b from-[#7E521C] to-[#51320F] border border-[#F3CA67] text-[#FFF4CF] shadow'
                    : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
                }`}
              >
                <Award className="w-3.5 h-3.5 text-[#F3CA67]" />
                <span>도작 UI</span>
                <span className="font-mono-num text-[10px] opacity-85 tabular-nums">
                  ({unlockedSealsCount}/{totalSealsCount})
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={hallMode === 'TALISMAN'}
                data-testid="hall-mode-talisman"
                onClick={() => setHallMode('TALISMAN')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                  hallMode === 'TALISMAN'
                    ? 'bg-gradient-to-b from-[#2B634E] to-[#173A2D] border border-[#5ED098] text-[#E6FFF4] shadow'
                    : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#5ED098]" />
                <span>탈리스만 UI</span>
                <span className="font-mono-num text-[10px] opacity-85 tabular-nums">
                  ({SPECIAL_TALISMANS.filter((t) => normalizeSpecialTalismansState(specialTalismans)[t.id]?.unlocked).length}/{SPECIAL_TALISMANS.length})
                </span>
              </button>
            </div>

            <span className="hidden @lg:inline text-[11px] text-[#C9B698]">
              · 병종·군기·서책·도작 4종 장착 시 사대신기 천명 공명 발동 · 탈리스만은 전군 영구 공명
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5 space-y-3">
      {hallPillar === 'SECRET_ARTS_UI' ? (
        <LegendarySecretArtsPanel
          gold={gold}
          classManuals={classManuals}
          refinementStones={refinementStones}
          legendarySecretArts={legendarySecretArts}
          onUnlockSecretArt={onUnlockSecretArt}
          onUpgradeSecretArt={onUpgradeSecretArt}
        />
      ) : hallPillar === 'DESTINY_SOUL_UI' ? (
        <DestinySoulPanel
          roster={roster}
          deployedIds={deployedIds}
          bonds={bonds}
          soulState={destinySoulNorm}
          inventory={inventory}
          gold={gold}
          iron={iron}
          enhanceStones={refinementStones}
          promotionSeals={promotionSeals}
          heroMaterials={heroMaterials}
          compact={compact}
          onUpgradeSoul={(pairId) => onUpgradeDestinySoul?.(pairId) ?? '연혼 강화 기능을 사용할 수 없습니다.'}
          onDeployPair={onDeployDestinySoulPair}
          onForgeRing={onForgeDestinyRing}
          onAutoEquipRings={onAutoEquipDestinyRings}
          onOpenRecruit={onOpenRecruit}
        />
      ) : hallPillar === 'SHINGI_UI' ? (
        <div data-testid="shingi-paladin-sanctuary" className="space-y-4">
          {/* 성약 신기 제단 단일 특수 기능 배너 */}
          <div className="relative overflow-hidden rounded-xl border-2 border-[#5EC4E8]/70 bg-[#0D1720] p-4 shadow-xl">
            <SmartImg
              src={PALADIN_SANCTUARY_IMAGE}
              alt="성약 신기 제단"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35 contrast-[1.08] saturate-[1.12]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A131A]/95 via-[#0F1B25]/85 to-[#0A131A]/92" />
            <div className="relative z-10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#143242] border border-[#5EC4E8]/80 text-[10.5px] font-black text-[#9CE7FF]">
                      신기 UI · 성약 신기 제단
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#1E2A36] border border-[#8BA3B8]/60 text-[10.5px] font-bold text-[#DCE8F2]">
                      {paladinState.unlocked
                        ? `성약 축성 Lv.${paladinState.consecrationLevel} / ${PALADIN_SANCTUARY_MAX_LEVEL}`
                        : '미봉헌 (개방 필요)'}
                    </span>
                  </div>
                  <h2 className="mt-1 text-base @xl:text-lg font-display font-bold text-[#EAF6FF]">
                    성약 신기 제단 · 4인의 특별 신기장수
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!paladinState.unlocked ? (() => {
                    const unlockEval = evaluatePaladinSanctuaryUnlock({
                      roster,
                      buildings,
                      conqueredProvinceIds,
                      highestDifficultyCleared,
                      gold,
                      refinementStones,
                      iron,
                      citadelWorkshopMaterials,
                    });
                    const req = PALADIN_SANCTUARY_UNLOCK_REQUIREMENTS;
                    return (
                      <button
                        type="button"
                        data-testid="unlock-paladin-sanctuary"
                        onClick={() => {
                          const res = onUnlockPaladinSanctuary?.();
                          if (res) {
                            setPaladinFeedback({ text: res.message, tone: res.ok ? 'INFO' : 'WARN' });
                          }
                        }}
                        className={`px-3.5 py-2 rounded-lg text-xs font-extrabold shadow whitespace-nowrap cursor-pointer ${
                          unlockEval.canUnlock
                            ? 'bg-gradient-to-b from-[#6BD0F2] to-[#2B7899] hover:brightness-110 text-[#07131A]'
                            : 'bg-[#1D2B36] border border-[#567488] text-[#B8D4E6] hover:border-[#6BD0F2]'
                        }`}
                      >
                        제단 봉헌 개방 (은화 {req.goldCost.toLocaleString()} · 연마석 {req.stonesCost} · 철광 {req.ironCost} · 현철괴 {req.workshopMaterials.heavenly_iron_ingot ?? 4})
                      </button>
                    );
                  })() : paladinState.consecrationLevel < PALADIN_SANCTUARY_MAX_LEVEL ? (
                    <button
                      type="button"
                      data-testid="upgrade-paladin-sanctuary"
                      onClick={() => {
                        const res = onUpgradePaladinSanctuary?.();
                        if (res) {
                          setPaladinFeedback({ text: res.message, tone: res.ok ? 'INFO' : 'WARN' });
                        }
                      }}
                      className="px-3.5 py-2 rounded-lg bg-gradient-to-b from-[#6BD0F2] to-[#2B7899] hover:brightness-110 text-[#07131A] text-xs font-extrabold shadow whitespace-nowrap cursor-pointer"
                    >
                      축성 Lv.{paladinState.consecrationLevel + 1} 승급 (은화 {paladinUpgradeCost.gold.toLocaleString()} · 연마석 {paladinUpgradeCost.stones} · 철광 {paladinUpgradeCost.iron})
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 rounded-lg bg-[#15342B] border border-[#58C496] text-xs font-bold text-[#8FEBC0] whitespace-nowrap">
                      최고 축성 Lv.{PALADIN_SANCTUARY_MAX_LEVEL} 완성
                    </span>
                  )}
                </div>
              </div>

              {/* 4인 신기장수 개별 선택 탭 */}
              <div
                data-testid="shingi-hero-selector"
                className="grid grid-cols-2 @md:grid-cols-4 gap-2 pt-1"
              >
                {SHINGI_HERO_DEFS.map((def) => {
                  const tpl = HERO_TEMPLATES[def.id];
                  const inst = roster[def.id];
                  const isSel = def.id === activeShingiDef.id;
                  return (
                    <button
                      key={def.id}
                      type="button"
                      data-testid={`shingi-tab-${def.id}`}
                      onClick={() => setSelectedShingiHeroId(def.id)}
                      className={`flex items-center gap-2.5 p-2 rounded-lg border text-left transition-all cursor-pointer ${
                        isSel
                          ? 'bg-[#122633]/95 border-[#6BD0F2] shadow-[0_0_16px_rgba(94,196,232,0.3)]'
                          : 'bg-[#0B141C]/85 border-[#294052] hover:border-[#6BD0F2]/60 opacity-85 hover:opacity-100'
                      }`}
                    >
                      {tpl && (
                        <HeroPortrait
                          src={resolveHeroPortraitUrl(inst, {
                            inventory,
                            specialRegiments,
                            fallbackUrl: tpl.portraitUrl,
                          })}
                          name={tpl.name}
                          element={tpl.element}
                          size="sm"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-extrabold truncate" style={{ color: def.accent }}>
                          {def.label}
                        </div>
                        <div className="text-[10px] text-[#B8CEDE] truncate">
                          {inst ? `보유 · Lv.${inst.level}` : '미보유'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {!paladinState.unlocked && (() => {
                const unlockEval = evaluatePaladinSanctuaryUnlock({
                  roster,
                  buildings,
                  conqueredProvinceIds,
                  highestDifficultyCleared,
                  gold,
                  refinementStones,
                  iron,
                  citadelWorkshopMaterials,
                });
                return (
                  <div
                    data-testid="paladin-unlock-checklist"
                    className="rounded-lg border border-[#3B627A] bg-[#0B1721]/92 p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-[#9CE7FF]">
                        성약 신기 제단 개방 선행 조건 ({unlockEval.checks.filter((c) => c.met).length}/{unlockEval.checks.length})
                      </span>
                      <span className="text-[10.5px] text-[#95B2C6]">
                        초반 해금 불가 · 중후반 영토·치소·허저 육성 달성 시 개방
                      </span>
                    </div>
                    <div className="grid grid-cols-1 @sm:grid-cols-2 @xl:grid-cols-3 gap-1.5">
                      {unlockEval.checks.map((chk) => (
                        <div
                          key={chk.id}
                          className={`px-2 py-1 rounded border text-[11px] flex items-center justify-between gap-2 font-mono-num tabular-nums ${
                            chk.met
                              ? 'bg-[#102920] border-[#3C8B69]/70 text-[#9CF2C4]'
                              : 'bg-[#181312] border-[#66413C]/70 text-[#E5B8B0]'
                          }`}
                        >
                          <span className="truncate font-sans font-bold">
                            {chk.met ? '✓ ' : '· '}
                            {chk.label}
                          </span>
                          <span className="shrink-0 text-[10px] opacity-90">{chk.detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {paladinFeedback && (
                <div
                  className={`rounded border px-3 py-1.5 text-xs font-semibold ${
                    paladinFeedback.tone === 'WARN'
                      ? 'border-[#8D4141] bg-[#281414] text-[#F5A8A8]'
                      : 'border-[#3C839E] bg-[#102633] text-[#9CE7FF]'
                  }`}
                >
                  {paladinFeedback.text}
                </div>
              )}
            </div>
          </div>

          {/* 선택된 단일 신기장수 전용 영역 (각 장수 완전 분리 표시) */}
          <div
            data-testid={`shingi-active-hero-panel-${activeShingiDef.id}`}
            className="grid grid-cols-1 @xl:grid-cols-12 gap-3"
          >
            {/* Left: 선택 장수 단독 프로필 + 전용 스킬 3종 */}
            <div className="@xl:col-span-5 space-y-3">
              {activeShingiHeroTpl && (
                <div className={`rounded-xl border p-3.5 space-y-3 ${activeShingiDef.panelClass}`}>
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => inspectHero(activeShingiDef.id)}
                      title={`${activeShingiDef.label} 상세 정보 보기`}
                      className="shrink-0 cursor-pointer hover:scale-[1.03] transition-transform"
                    >
                      <HeroPortrait
                        src={resolveHeroPortraitUrl(activeShingiHeroInst, {
                          inventory,
                          specialRegiments,
                          fallbackUrl: activeShingiHeroTpl.portraitUrl,
                        })}
                        name={activeShingiHeroTpl.name}
                        element={activeShingiHeroTpl.element}
                        size="lg"
                      />
                    </button>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-black" style={{ color: activeShingiDef.accent }}>
                          {activeShingiDef.label}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${activeShingiDef.badgeClass}`}>
                          EX 신기장수
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-[#D7E8F5]">
                        {activeShingiDef.subtitle}
                      </div>
                      <p className="text-[11px] text-[#C7D8E5] leading-relaxed">
                        {activeShingiHeroTpl.bio}
                      </p>
                      {activeShingiHeroTpl.quote && (
                        <p className="text-[10.5px] italic text-[#9CE7FF]/85">
                          “{activeShingiHeroTpl.quote}”
                        </p>
                      )}
                      {activeShingiDerivedStats ? (
                        <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-mono-num text-[#EAF6FF]">
                          <span>Lv.{activeShingiHeroInst?.level}</span>
                          <span>HP {activeShingiDerivedStats.derived.maxHp.toLocaleString()}</span>
                          <span>공격 {activeShingiDerivedStats.derived.atk.toLocaleString()}</span>
                          <span>책략 {activeShingiDerivedStats.derived.mag.toLocaleString()}</span>
                          <span>방어 {activeShingiDerivedStats.derived.def.toLocaleString()}</span>
                          <span>치명 {activeShingiDerivedStats.derived.critRate}%</span>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <span className="text-[10.5px] text-[#CFA4AD]">미보유 상태</span>
                          {onOpenRecruit && (
                            <button
                              type="button"
                              onClick={onOpenRecruit}
                              className="px-2 py-0.5 rounded bg-gradient-to-r from-[#E5BC66] to-[#B7822E] text-[#1A1106] text-[10px] font-extrabold cursor-pointer hover:brightness-110"
                            >
                              상시 모집 이동
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 현재 축성 가호 */}
                  <div className="pt-2 border-t border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-[11px] font-bold text-[#9CE7FF]">
                        성약 축성 가호 ({paladinActiveVow.name})
                      </div>
                      <span className="text-[10.5px] font-mono-num text-[#7BE3B5]">
                        {activeShingiBonuses.active ? '전장 적용 중' : '미봉헌 대기'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-[10.5px] font-mono-num">
                      <div className="px-2 py-1 rounded bg-black/30 text-[#D7E8F5] flex justify-between">
                        <span>무력/통솔</span>
                        <strong className="text-[#9CE7FF]">+{activeShingiBonuses.coreStr}/+{activeShingiBonuses.coreLdr}</strong>
                      </div>
                      <div className="px-2 py-1 rounded bg-black/30 text-[#D7E8F5] flex justify-between">
                        <span>공격/방어</span>
                        <strong className="text-[#9CE7FF]">+{activeShingiBonuses.atkPct}%/+{activeShingiBonuses.defPct}%</strong>
                      </div>
                      <div className="px-2 py-1 rounded bg-black/30 text-[#D7E8F5] flex justify-between">
                        <span>체력/경감</span>
                        <strong className="text-[#8CE6B4]">+{activeShingiBonuses.hpPct}%/+{activeShingiBonuses.dmgReductionPct}%</strong>
                      </div>
                      <div className="px-2 py-1 rounded bg-black/30 text-[#D7E8F5] flex justify-between">
                        <span>치명/관통</span>
                        <strong className="text-[#F5D689]">+{activeShingiBonuses.critBonus}%/+{activeShingiBonuses.defPiercePct}%</strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className={`rounded-xl border p-3.5 space-y-2 ${activeShingiDef.panelClass}`}>
                <div className="text-xs font-bold text-[#F5D689]">
                  {activeShingiDef.label} 전용 무예 · 신기 스킬
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {activeShingiDef.skills.map((skId) => {
                    const sk = SKILLS[skId];
                    if (!sk) return null;
                    return (
                      <button
                        key={skId}
                        type="button"
                        onClick={() => inspectSkill(skId, 1, activeShingiDef.id)}
                        className={`text-left p-2 rounded-lg border transition-colors cursor-pointer ${activeShingiDef.skillBtnClass}`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-[#EAF6FF]">
                          <span>{sk.name}</span>
                          <span className="text-[10.5px] font-mono-num" style={{ color: activeShingiDef.accent }}>
                            {sk.isPassive ? '패시브' : `SP ${sk.spCost}`}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[#B3C8D8] mt-0.5 line-clamp-2">{sk.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: 맹세 태세 전환 + 선택 장수 전용 영웅급 신기 2종 단조 */}
            <div className="@xl:col-span-7 space-y-3">
              <div className="rounded-xl border border-[#3D6078] bg-[#101820] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[#9CE7FF]">
                    ① 기사도 맹세 태세 전환 (전장 개시 시 자동 적용)
                  </div>
                  <span className="text-[11px] text-[#9FB8CC]">신기장수 4인 전원 적용</span>
                </div>
                <div className="grid grid-cols-1 @md:grid-cols-3 gap-2.5">
                  {PALADIN_SANCTUARY_VOWS.map((vow) => {
                    const isSelected = paladinState.activeVowId === vow.id;
                    return (
                      <button
                        key={vow.id}
                        type="button"
                        data-testid={`paladin-vow-${vow.id}`}
                        onClick={() => {
                          const res = onSelectPaladinVow?.(vow.id);
                          if (res) {
                            setPaladinFeedback({ text: res.message, tone: res.ok ? 'INFO' : 'WARN' });
                          }
                        }}
                        className={`p-3 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                          isSelected
                            ? 'bg-[#162936] border-[#6BD0F2] shadow-[0_0_16px_rgba(94,196,232,0.22)]'
                            : 'bg-[#131C24] border-[#2F485A] hover:border-[#6BD0F2]/70'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-extrabold" style={{ color: vow.accentColor }}>
                              {vow.name} ({vow.hanja})
                            </span>
                            {isSelected && (
                              <span className="px-1.5 py-0.5 rounded bg-[#1F4A60] text-[10px] font-bold text-[#A5EBFF]">
                                적용중
                              </span>
                            )}
                          </div>
                          <div className="text-[10.5px] font-semibold text-[#D7E6F2]">{vow.subtitle}</div>
                          <p className="text-[11px] text-[#A9BECE] leading-relaxed">{vow.doctrineSummary}</p>
                        </div>
                        <div className="pt-1.5 border-t border-[#263C4B] text-[10.5px] text-[#8CE6B4]">
                          {vow.battlePassiveNote}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={`rounded-xl border p-3.5 space-y-2.5 ${activeShingiDef.panelClass}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[#F5D689]">
                    ② {activeShingiDef.label} 전용 영웅급(EPIC) 신기 장비 단조
                  </div>
                  <span className="text-[11px] text-[#9FB8CC]">축성 Lv.2 / Lv.3 달성 시 단조 개방</span>
                </div>
                <div className="grid grid-cols-1 @md:grid-cols-2 gap-2.5">
                  {activeShingiDef.relics.map((spec) => {
                    const tpl = ITEM_TEMPLATES[spec.id];
                    if (!tpl) return null;
                    const forged =
                      paladinState.forgedRelicIds.includes(spec.id) ||
                      inventory.some((it) => it.templateId === spec.id);
                    const lvOk = paladinState.unlocked && paladinState.consecrationLevel >= spec.reqLv;
                    return (
                      <div
                        key={spec.id}
                        className="p-3 rounded-lg border border-[#355166] bg-[#131C24] flex flex-col justify-between gap-2.5"
                      >
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => inspectItem(spec.id)}
                            title={`${tpl.name} 상세 정보`}
                            className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                          >
                            <ItemArt
                              src={tpl.imageUrl}
                              slot={tpl.slot}
                              weaponType={tpl.weaponType}
                              name={tpl.name}
                              rarity={tpl.rarity}
                              size="sm"
                            />
                          </button>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => inspectItem(spec.id)}
                                className="text-xs font-extrabold text-[#D5A7FF] hover:underline text-left cursor-pointer"
                              >
                                {tpl.name} (영웅)
                              </button>
                              <span className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${activeShingiDef.ownerTone}`}>
                                {activeShingiDef.label} 전용
                              </span>
                            </div>
                            <div className="text-[10.5px] font-mono-num text-[#9CE7FF]">
                              축성 Lv.{spec.reqLv}+ 필요 · {tpl.specialEffect}
                            </div>
                            <p className="text-[11px] text-[#A9BECE] leading-relaxed">{tpl.description}</p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#263C4B] flex items-center justify-between gap-2">
                          <span className="text-[10.5px] font-mono-num text-[#C5D5E2]">
                            은화 {spec.goldCost} · 철 {spec.ironCost} · 연마석 {spec.stoneCost}
                          </span>
                          {forged ? (
                            <span className="px-2.5 py-1 rounded bg-[#15342B] border border-[#58C496] text-[11px] font-bold text-[#8FEBC0]">
                              단조 보유중
                            </span>
                          ) : (
                            <button
                              type="button"
                              data-testid={`forge-paladin-${spec.id}`}
                              disabled={!lvOk}
                              onClick={() => {
                                const res = onForgePaladinRelic?.(spec.id);
                                if (res) {
                                  setPaladinFeedback({ text: res.message, tone: res.ok ? 'INFO' : 'WARN' });
                                }
                              }}
                              className="px-3 py-1 rounded bg-gradient-to-b from-[#6BD0F2] to-[#2B7899] disabled:opacity-40 text-[#07131A] text-[11px] font-extrabold cursor-pointer"
                            >
                              {lvOk ? '단조 실행' : `축성 Lv.${spec.reqLv} 필요`}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
      {hallMode === 'TALISMAN' ? (
        (() => {
          const normTalismans = normalizeSpecialTalismansState(specialTalismans);
          const armyTalismanTotals = getArmySpecialTalismanTotals(normTalismans);
          const resonanceInfo = getTalismanResonanceBonus(normTalismans);
          const talismanLabels: { key: keyof SpecialTalismanBonusSet; label: string; unit: string }[] = [
            { key: 'hpPct', label: '체력', unit: '%' },
            { key: 'atkPct', label: '공격', unit: '%' },
            { key: 'magPct', label: '책략', unit: '%' },
            { key: 'defPct', label: '방어', unit: '%' },
            { key: 'critBonus', label: '치명', unit: '%' },
            { key: 'critDmgPct', label: '치피', unit: '%' },
            { key: 'defPiercePct', label: '관통', unit: '%' },
            { key: 'dmgTakenReductionPct', label: '경감', unit: '%' },
            { key: 'counterDmgPct', label: '반격', unit: '%' },
            { key: 'evadeBonus', label: '회피', unit: '%' },
            { key: 'magDef', label: '마방', unit: '' },
            { key: 'stunResistPct', label: '저항', unit: '%' },
            { key: 'startSp', label: '개전SP', unit: '' },
            { key: 'spPerTurn', label: '턴SP', unit: '' },
          ];
          return (
            <section
              data-testid="special-talismans-panel"
              className="rounded-lg border-2 border-[#6B512B] bg-[#171009] p-3 @xl:p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#543D24]">
                <div className="flex flex-wrap items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#5ED098]" />
                  <h3 className="font-display text-sm @xl:text-base font-bold text-[#F5DA92]">
                    천명부 탈리스만 제단 (전군 영구 적용 · Lv.1~{MAX_TALISMAN_LEVEL})
                  </h3>
                </div>
                <span className="text-[11px] text-[#C8B290]">
                  조건부 개방 후 주력 부적 지정 시 효과 +{Math.round((PRIMARY_TALISMAN_AMP_MULT - 1) * 100)}% 증폭 · 총강화 단계 공명 세트 발동
                </span>
              </div>

              {/* 삼부 공명 세트 마일스톤 바 */}
              <div className="p-2.5 rounded border border-[#3E6652] bg-[#0F1B15] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#7CE5B1]">
                    삼부 공명 총합 레벨: +{resonanceInfo.totalLevel}강
                  </span>
                  <span className="text-[11px] text-[#B5DEC8]">
                    활성 단계: {resonanceInfo.activeMilestones.length} / {TALISMAN_RESONANCE_MILESTONES.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 @md:grid-cols-2 @xl:grid-cols-4 gap-1.5">
                  {TALISMAN_RESONANCE_MILESTONES.map((ms) => {
                    const active = resonanceInfo.totalLevel >= ms.totalLevel;
                    return (
                      <div
                        key={ms.totalLevel}
                        className={`px-2 py-1.5 rounded border text-[10.5px] ${
                          active
                            ? 'border-[#5ED098] bg-[#173225] text-[#D8FFEA]'
                            : 'border-[#2E463A] bg-[#111915] text-[#8DA397]'
                        }`}
                      >
                        <div className="font-bold">총 +{ms.totalLevel}강 · {ms.title}</div>
                        <div className="opacity-90">{ms.summary}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Army-wide Talisman Total Summary */}
              <div className="p-2.5 rounded border border-[#4B3721] bg-[#120C07] flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-bold text-[#5ED098] mr-1">전군 누적 탈리스만 합계:</span>
                {talismanLabels.map((meta) => {
                  const val = armyTalismanTotals[meta.key];
                  if (!val || val <= 0) return null;
                  return (
                    <span
                      key={meta.key}
                      className="px-2 py-0.5 rounded border border-[#46331F] bg-[#1C140C] font-mono-num text-[#FFE8A6]"
                    >
                      {meta.label} +{val}
                      {meta.unit}
                    </span>
                  );
                })}
                {Object.values(armyTalismanTotals).every((v) => !v || v <= 0) && (
                  <span className="text-[#9E886B]">아직 개방된 탈리스만이 없습니다. 아래 부적을 개방하세요.</span>
                )}
              </div>

              {talismanFeedback && (
                <div
                  className={`px-3 py-1.5 rounded border text-xs font-semibold ${
                    talismanFeedback.tone === 'WARN'
                      ? 'border-[#96493E] bg-[#261412] text-[#F2A69A]'
                      : 'border-[#4D8A65] bg-[#13261A] text-[#8AE8B8]'
                  }`}
                >
                  {talismanFeedback.text}
                </div>
              )}

              <div className="grid grid-cols-1 @xl:grid-cols-3 gap-3">
                {SPECIAL_TALISMANS.map((tal) => {
                  const st = normTalismans[tal.id] ?? {
                    unlocked: false,
                    level: 0,
                    failBonusPct: 0,
                    isPrimary: false,
                  };
                  const activeBonuses = getSpecialTalismanBonuses(tal.id, st);
                  const upgCost = getTalismanUpgradeCosts(tal, Math.max(1, st.level));
                  const successPct = getTalismanUpgradeSuccessRate(
                    Math.max(1, st.level),
                    st.failBonusPct
                  );
                  const isMax = st.unlocked && st.level >= tal.maxLevel;

                  return (
                    <div
                      key={tal.id}
                      data-testid={`talisman-card-${tal.id}`}
                      className={`rounded-lg border-2 p-3 flex flex-col justify-between gap-2.5 text-xs ${
                        st.isPrimary
                          ? 'border-[#5ED098] bg-[#142019] shadow-[0_0_16px_rgba(94,208,152,0.18)]'
                          : 'border-[#6B512B] bg-[#140E08]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => inspectTalisman(tal.id)}
                            title={`${tal.name} 상세 정보`}
                            className="w-16 h-16 rounded-lg overflow-hidden bg-[#18100A] p-0.5 border-2 shrink-0 cursor-pointer hover:scale-105 transition-transform"
                            style={{ borderColor: tal.accentColor }}
                          >
                            <SmartImg
                              src={tal.imageUrl}
                              alt={tal.name}
                              className="w-full h-full object-contain"
                            />
                          </button>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <button
                                type="button"
                                onClick={() => inspectTalisman(tal.id)}
                                className="font-display text-sm font-bold truncate hover:underline cursor-pointer text-left"
                                style={{ color: tal.accentColor }}
                              >
                                {tal.name}
                              </button>
                              <span className="px-2 py-0.5 rounded border border-[#6E5330] bg-[#22170C] font-mono-num text-xs font-bold text-[#FFE8A6]">
                                {st.unlocked ? `+${st.level} / ${tal.maxLevel}` : '미개봉'}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#BBA684] truncate">
                              {tal.hanja} · {tal.subtitle}
                            </div>
                            {st.unlocked && st.isPrimary && (
                              <div className="text-[10.5px] font-bold text-[#7CE5B1] mt-0.5">
                                ★ 주력 공명 부적 (+35% 증폭 적용중)
                              </div>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-[#DED0B8] leading-snug">{tal.description}</p>

                        <div className="flex flex-wrap gap-1">
                          {talismanLabels.map((meta) => {
                            const v = activeBonuses[meta.key];
                            if (!v || v <= 0) return null;
                            return (
                              <span
                                key={meta.key}
                                className="px-2 py-0.5 rounded border border-[#4D3822] bg-[#1E150B] font-mono-num text-[11px] text-[#8AE8B8]"
                              >
                                {meta.label} +{v}
                                {meta.unit}
                              </span>
                            );
                          })}
                          {!st.unlocked && (
                            <span className="text-[11px] text-[#9E886B]">
                              조건부 개방 시 Lv.1부터 전군 능력치 상승 개시
                            </span>
                          )}
                        </div>

                        <div className="space-y-1 pt-1 border-t border-[#3E2D1B]">
                          {tal.milestones.map((ms) => {
                            const reached = st.unlocked && st.level >= ms.level;
                            return (
                              <div
                                key={ms.level}
                                className={`px-2 py-1 rounded border flex items-center justify-between gap-1 text-[10px] ${
                                  reached
                                    ? 'border-[#4CA97E] bg-[#14271D] text-[#9FF2C5]'
                                    : 'border-[#3B2A19] bg-[#18110A] text-[#A8967B]'
                                }`}
                              >
                                <span className="font-bold truncate">{ms.title}</span>
                                <span className="font-mono-num shrink-0">{ms.summary}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#4B3721] space-y-1.5">
                        {!st.unlocked ? (
                          <button
                            type="button"
                            data-testid={`unlock-talisman-${tal.id}`}
                            onClick={() => {
                              const res = onUnlockSpecialTalisman?.(tal.id);
                              if (res) {
                                setTalismanFeedback({
                                  text: res.message,
                                  tone: res.ok ? 'INFO' : 'WARN',
                                });
                              }
                            }}
                            className="w-full py-2 rounded bg-gradient-to-b from-[#E3B860] to-[#C29237] hover:brightness-110 text-[#14100A] font-extrabold cursor-pointer"
                          >
                            탈리스만 개방 (은화 {tal.unlockGold} · 교본 {tal.unlockManuals})
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              data-testid={`set-primary-talisman-${tal.id}`}
                              disabled={Boolean(st.isPrimary)}
                              onClick={() => {
                                const res = onSetPrimaryTalisman?.(tal.id);
                                if (res) {
                                  setTalismanFeedback({
                                    text: res.message,
                                    tone: res.ok ? 'INFO' : 'WARN',
                                  });
                                }
                              }}
                              className={`w-full py-1.5 rounded border font-bold cursor-pointer ${
                                st.isPrimary
                                  ? 'border-[#5ED098] bg-[#183829] text-[#9BF2C5] cursor-default'
                                  : 'border-[#6E5330] bg-[#21170E] hover:border-[#5ED098] text-[#F5D689]'
                              }`}
                            >
                              {st.isPrimary ? '주력 공명 적용중 (+35%)' : '주력 공명 부적으로 지정 (+35%)'}
                            </button>
                            {isMax ? (
                              <div className="w-full py-1.5 rounded border border-[#55B985] bg-[#163022] text-center font-bold text-[#87E6B0]">
                                +{tal.maxLevel}강 천명 극성 완료!
                              </div>
                            ) : (
                              <>
                                <div className="flex items-center justify-between text-[10.5px] font-mono-num text-[#D2BF9A]">
                                  <span>
                                    강화 확률 <strong className="text-[#F5C451]">{successPct}%</strong>
                                  </span>
                                  {(st.failBonusPct ?? 0) > 0 && (
                                    <span className="text-[#8AE8B8]">실패 보정 +{st.failBonusPct ?? 0}%</span>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  data-testid={`upgrade-talisman-${tal.id}`}
                                  onClick={() => {
                                    const res = onUpgradeSpecialTalisman?.(tal.id);
                                    if (res) {
                                      setTalismanFeedback({
                                        text: res.message,
                                        tone: res.ok ? 'INFO' : 'WARN',
                                      });
                                    }
                                  }}
                                  className="w-full py-2 rounded bg-gradient-to-b from-[#2A7853] to-[#194D35] hover:brightness-110 border border-[#6AD19E] text-[#ECFFF4] font-extrabold cursor-pointer"
                                >
                                  +{st.level + 1} 강화 (은화 {upgCost.goldCost.toLocaleString()}
                                  {upgCost.manualCost > 0 ? ` · 교본 ${upgCost.manualCost}` : ''})
                                </button>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })()
      ) : hallMode === 'BOOK' ? (
        <div data-testid="war-art-camp-hall" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#47331E] text-xs">
            <div className="flex flex-wrap items-center gap-2 text-[#F4E1B6]">
              <span className="font-display text-sm @xl:text-base font-bold tracking-wide text-[#8AE8B8]">
                삼국지 {totalArtsCount}대 전술 서책 (서책 UI)
              </span>
              <span aria-hidden="true" className="text-[#7B6242]">·</span>
              <span className="text-[#C7B394]">{activeArtCamp.subtitle}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono-num text-[#BFA988]">
              <span>
                서책 해금{' '}
                <strong className="text-[#F3CA67] tabular-nums">
                  {unlockedArtsCount}/{totalArtsCount}
                </strong>
              </span>
              <span>
                전수 장착{' '}
                <strong className="text-[#6AD19E] tabular-nums">
                  {assignedArtsCount}/{totalArtsCount}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setShowArtGuide((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#7A5B32] bg-[#24180D] hover:border-[#D4A853] text-[11px] font-sans font-semibold text-[#F4DDA0] cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-3 h-3 text-[#7AE0AC]" />
                <span>{showArtGuide ? '서책 체계 닫기' : '서책 체계 안내'}</span>
              </button>
            </div>
          </div>

          {showArtGuide && (
            <div
              data-testid="art-system-guide"
              className="rounded border border-[#6E5330] bg-[#19110A] p-3 grid grid-cols-1 @xl:grid-cols-3 gap-2.5 text-[11.5px]"
            >
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#8AE8B8]">① 전술 서책 · 핵심 전법 보강</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  고대 명장의 서책을 연마해{' '}
                  <strong className="text-[#6AD19E]">공격·책략·방어 관통·SP 회전율</strong>을 전폭적으로 강화하고 장수 고유의 전투 역할을 극대화합니다.
                </p>
              </div>
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#F3CA67]">② 1서책 1인 전수 (중복 불가)</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  각 서책은{' '}
                  <strong className="text-[#FAF0DC]">고유 진본 1권</strong>만 존재하며, 한 장수도{' '}
                  <strong className="text-[#F09A8E]">단 1권의 서책</strong>만 익혀 전장에 적용할 수 있습니다.
                </p>
              </div>
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#F3CA67]">③ Lv.10 만렙 순차 해금 & 공명</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  진영별 1단계 서책을 <strong className="text-[#6AD19E]">Lv.10(만렙)</strong>까지 연마해야 다음 단계가 열리며, 병종·군기·도작 조합으로{' '}
                  <strong className="text-[#F7DC94]">사대신기 천명 공명</strong>이 발동합니다.
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-col @xl:flex-row gap-3 @xl:gap-4 items-stretch">
            <aside className="w-full @xl:w-48 @2xl:w-52 shrink-0 flex @xl:flex-col gap-2 overflow-x-auto no-scrollbar pb-1 @xl:pb-0">
              {WAR_ART_CAMPS.map((camp) => {
                const isActive = camp.id === activeArtCamp.id;
                const campUnlocked = camp.arts.filter((a) => getArtState(a).unlocked).length;
                return (
                  <button
                    key={camp.id}
                    type="button"
                    data-testid={`art-camp-tab-${camp.id}`}
                    onClick={() => handleSelectArtCamp(camp)}
                    className={`relative shrink-0 @xl:w-full ${
                      compact ? 'px-3 py-1.5' : 'px-4 py-2.5 @xl:py-3'
                    } rounded-sm text-center transition-all duration-150 cursor-pointer overflow-hidden ${
                      isActive
                        ? 'border-2 border-[#6AD19E] shadow-[0_0_18px_rgba(106,209,158,0.28),inset_0_0_14px_rgba(106,209,158,0.18)]'
                        : 'border border-[#6D4D26] hover:border-[#A87D44]'
                    }`}
                    style={{
                      background: isActive
                        ? 'linear-gradient(180deg, #1A4E3C 0%, #123629 50%, #0B231A 100%)'
                        : 'linear-gradient(180deg, #432711 0%, #2F1A0A 55%, #201106 100%)',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-1 border ${
                        isActive ? 'border-[#8CE7BA]/40' : 'border-[#8D6838]/30'
                      }`}
                    />
                    <span
                      className={`relative z-10 block font-display ${
                        compact ? 'text-sm' : 'text-base @xl:text-lg'
                      } font-bold tracking-wider whitespace-nowrap ${
                        isActive ? 'text-[#E8FFF2] drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]' : 'text-[#CFA76A]'
                      }`}
                    >
                      {camp.name}
                    </span>
                    <span
                      className={`relative z-10 block text-[11px] tracking-widest mt-0.5 tabular-nums ${
                        isActive ? 'text-[#9FE7C4]/90' : 'text-[#8F6E42]'
                      }`}
                    >
                      {camp.hanja} · {campUnlocked}/{camp.arts.length}
                    </span>
                  </button>
                );
              })}
            </aside>

            <section className="flex-1 min-w-0 grid grid-cols-1 @md:grid-cols-3 gap-3 @2xl:gap-4">
              {activeArtCamp.arts.map((art) => {
                const st = getArtState(art);
                const isSelected = art.id === selectedArt.id;
                const isLocked = !st.unlocked;
                const artPrereq = isLocked ? canUnlockWarArt(art.id, warArts) : null;
                const imgFailed = Boolean(failedImages[art.id]);
                const wearer = st.assignedHeroId ? HERO_TEMPLATES[st.assignedHeroId] : undefined;
                const cardHeirloom = Boolean(
                  st.assignedHeroId && isWarArtHeirloomHero(art.id, st.assignedHeroId)
                );

                return (
                  <button
                    key={art.id}
                    type="button"
                    data-testid={`art-card-${art.id}`}
                    onClick={() => {
                      if (isSelected) {
                        inspectWarArt(art.id);
                        return;
                      }
                      setSelectedArtId(art.id);
                      setArtFeedback(null);
                    }}
                    className={`group relative flex flex-col justify-between overflow-hidden text-left transition-all duration-150 cursor-pointer ${
                      compact ? 'min-h-[225px]' : 'min-h-[265px] sm:min-h-[300px]'
                    } @xl:min-h-[380px] bg-[#130D07] ${
                      isSelected
                        ? 'border-2 border-[#6AD19E] shadow-[0_0_20px_rgba(106,209,158,0.28)]'
                        : 'border-2 border-[#6B512B] hover:border-[#A88249]'
                    }`}
                  >
                    <div className="absolute inset-0 overflow-hidden bg-[#140E08]">
                      {!imgFailed ? (
                        <>
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(212,168,83,0.18)_0%,rgba(20,14,8,0.65)_75%,#0E0905_100%)] @xl:hidden"
                          />
                          <SmartImg
                            src={art.imageUrl}
                            alt={`${art.name} 전술 서책 일러스트`}
                            onError={() => setFailedImages((p) => ({ ...p, [art.id]: true }))}
                            className={`relative z-0 w-full h-full object-contain @xl:object-cover @xl:object-top transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
                              isLocked
                                ? 'brightness-[0.72] contrast-[1.06] saturate-[0.92]'
                                : 'brightness-[1.02] contrast-[1.1] saturate-[1.14]'
                            }`}
                          />
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#181009]">
                          <BookOpen className="w-12 h-12 text-[#8C6A3B]/60" />
                        </div>
                      )}
                    </div>

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-1.5 border border-[#B58C4C]/30 z-10"
                    />

                    <div
                      className="relative z-20 mx-1 mt-1 py-1.5 px-3 border-b border-[#5B8E70] text-center shadow-[0_4px_12px_rgba(0,0,0,0.75)]"
                      style={{
                        background:
                          'linear-gradient(180deg, #173F31 0%, #102C22 55%, #091B14 100%)',
                      }}
                    >
                      <span className="font-display text-sm @xl:text-base font-bold tracking-widest text-[#E4FCEB] drop-shadow">
                        {art.name}
                      </span>
                    </div>

                    {!isLocked && (
                      <div
                        data-testid={`art-level-${art.id}`}
                        className="absolute top-12 left-3 z-20 w-9 h-9 rounded-full border-2 border-[#6AD19E] flex items-center justify-center shadow-[0_3px_10px_rgba(0,0,0,0.85)]"
                        style={{
                          background: 'radial-gradient(circle at 35% 30%, #1C3D2E, #0B1913 80%)',
                        }}
                      >
                        <span className="font-display font-bold text-sm text-[#A5F5CB] tabular-nums leading-none">
                          {st.level}
                        </span>
                      </div>
                    )}

                    <div className="absolute top-12 right-3 z-20 px-2 py-0.5 rounded bg-[#18100A]/90 border border-[#7D6644] text-[#EAD8B6] text-[11px] font-bold shadow">
                      {art.artRoleLabel} · {art.hanja}
                    </div>

                    {isLocked && (
                      <div className="relative z-20 flex-1 flex items-center justify-center pointer-events-none">
                        <div
                          className="w-16 h-16 rounded-full flex items-center justify-center border-2 border-[#D4825A] shadow-[0_0_24px_rgba(170,38,24,0.68),inset_0_0_12px_rgba(0,0,0,0.6)]"
                          style={{
                            background:
                              'radial-gradient(circle at 35% 30%, rgba(122,30,22,0.92), rgba(48,12,10,0.96) 80%)',
                          }}
                        >
                          <Lock className="w-7 h-7 text-[#F3D18A]" />
                        </div>
                      </div>
                    )}

                    <div className="relative z-20 mt-auto pt-12 pb-3 px-3 bg-gradient-to-t from-[#140D07] via-[#1B1209]/92 to-transparent text-center space-y-1">
                      {!isLocked ? (
                        <>
                          <div
                            className={`text-[11px] font-bold tracking-wide ${
                              wearer
                                ? cardHeirloom
                                  ? 'text-[#6AD19E]'
                                  : 'text-[#F3CA67]'
                                : 'text-[#9F8C71]'
                            }`}
                          >
                            {wearer
                              ? cardHeirloom
                                ? `전승 습득 · ${wearer.name}`
                                : `전수 중 · ${wearer.name}`
                              : '미전수 (1인 전담 습득 가능)'}
                          </div>
                          <div className="text-xs @xl:text-[13px] font-semibold text-[#EAD196] tracking-wide tabular-nums">
                            {st.level >= MAX_WAR_ART_LEVEL && st.progress >= 100
                              ? `Lv.${st.level} 서책 완수`
                              : `연마 진도: ${st.progress}%`}
                          </div>
                        </>
                      ) : (
                        <div
                          className={`text-[11px] font-bold tracking-wide ${
                            artPrereq?.ok ? 'text-[#6AD19E]' : 'text-[#F09A8E]'
                          }`}
                        >
                          {artPrereq?.ok
                            ? '선행 만렙 달성 · 해금 가능'
                            : artPrereq?.requiredName
                            ? `선행: ${artPrereq.requiredName} Lv.${artPrereq.requiredLevel} (${artPrereq.currentLevel ?? 0}/${artPrereq.requiredLevel})`
                            : '잠금 상태'}
                        </div>
                      )}
                      <div className="text-xs @xl:text-[13px] font-semibold text-[#D6BE88] tracking-wide">
                        {art.suitability}
                      </div>
                    </div>
                  </button>
                );
              })}
            </section>
          </div>

          <div
            data-testid="art-detail-panel"
            className="rounded border border-[#6B512B] bg-[#160F08]/95 p-3 @xl:p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#4B3721]">
              <button
                type="button"
                onClick={() => inspectWarArt(selectedArt.id)}
                title={`${selectedArt.name} 상세 정보`}
                className="w-12 h-14 rounded overflow-hidden border border-[#6AD19E]/75 bg-[#120B06] shrink-0 cursor-pointer hover:border-[#A5F5CB] hover:scale-105 transition-all"
              >
                <SmartImg
                  src={selectedArt.imageUrl}
                  alt={selectedArt.name}
                  className="w-full h-full object-cover object-top"
                />
              </button>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs @xl:text-sm font-bold text-[#F5E4BC]">
                  <span>{activeArtCamp.name}</span>
                  <span aria-hidden="true" className="text-[#786042]">·</span>
                  <button
                    type="button"
                    onClick={() => inspectWarArt(selectedArt.id)}
                    className="text-[#8AE8B8] hover:underline font-display text-base cursor-pointer text-left"
                  >
                    {selectedArt.name} ({selectedArt.hanja})
                  </button>
                  <span className="px-2 py-0.5 rounded border border-[#518569] bg-[#13241B] text-[11px] font-mono-num text-[#9AF2C4] tabular-nums">
                    {selectedArtState.unlocked
                      ? `Lv.${selectedArtState.level} / ${MAX_WAR_ART_LEVEL}`
                      : '미해금 (Lv.1 시작)'}
                  </span>
                  <span className="text-[11px] font-normal text-[#C8B290]">
                    {selectedArt.artRoleLabel} · 추천: {selectedArt.commanderHint}
                  </span>
                </div>
                <p className="text-xs text-[#C4B297]">{selectedArt.description}</p>
                {artFeedback && (
                  <div
                    className={`text-xs font-semibold flex items-center gap-1.5 ${
                      artFeedback.tone === 'WARN' ? 'text-[#F09A8E]' : 'text-[#6AD19E]'
                    }`}
                  >
                    {artFeedback.tone === 'WARN' && <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
                    <span>{artFeedback.text}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
                {!selectedArtState.unlocked ? (
                  (() => {
                    const prereq = canUnlockWarArt(selectedArt.id, warArts);
                    return (
                      <button
                        type="button"
                        data-testid={`unlock-art-${selectedArt.id}`}
                        onClick={() => handleUnlockArtClick(selectedArt)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded font-bold transition-all cursor-pointer whitespace-nowrap shadow ${
                          prereq.ok
                            ? 'bg-gradient-to-b from-[#6AD19E] to-[#3B9B6C] hover:brightness-110 text-[#0B1C13]'
                            : 'border border-[#7A5B32] bg-[#24180D] text-[#E6B8A8] hover:border-[#C87D55]'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          {prereq.ok
                            ? `서책 해금 (은화 ${selectedArt.unlockGold} · 교본 ${selectedArt.unlockManuals})`
                            : `${prereq.requiredName} Lv.${prereq.requiredLevel} 필요 (${prereq.currentLevel ?? 0}/${prereq.requiredLevel})`}
                        </span>
                      </button>
                    );
                  })()
                ) : selectedArtState.level >= MAX_WAR_ART_LEVEL &&
                  selectedArtState.progress >= 100 ? (
                  <span className="px-4 py-2 rounded border border-[#518569] bg-[#13241B] text-[#9AF2C4] font-bold whitespace-nowrap">
                    서책 연마 완료 (Lv.{MAX_WAR_ART_LEVEL} 최대)
                  </span>
                ) : (
                  (() => {
                    const lvUpSteps = Math.max(1, Math.ceil((100 - selectedArtState.progress) / 25));
                    const lvUpGold = selectedArt.trainGold * lvUpSteps;
                    return (
                      <>
                        <button
                          type="button"
                          data-testid={`train-art-${selectedArt.id}`}
                          onClick={() => handleTrainArtClick(selectedArt, 1)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-gradient-to-b from-[#1E5C45] to-[#123B2B] hover:brightness-110 border border-[#6AD19E]/80 text-[#E7FFF2] font-bold transition-all cursor-pointer whitespace-nowrap shadow"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#8CF0BE]" />
                          <span>연마하기 +25% (은화 {selectedArt.trainGold})</span>
                        </button>
                        {lvUpSteps > 1 && (
                          <button
                            type="button"
                            onClick={() => handleTrainArtClick(selectedArt, lvUpSteps)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded bg-[#184434] hover:brightness-110 border border-[#7AE0AC] text-[#B8FCE0] font-bold transition-all cursor-pointer whitespace-nowrap shadow"
                          >
                            <span>
                              {selectedArtState.level >= MAX_WAR_ART_LEVEL
                                ? `만렙 완성 +${100 - selectedArtState.progress}%`
                                : '+1레벨 일괄'}{' '}
                              (은화 {lvUpGold.toLocaleString()})
                            </span>
                          </button>
                        )}
                      </>
                    );
                  })()
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="서책 상세 전환"
                className="inline-flex items-center gap-1 p-1 rounded border border-[#5C4326] bg-[#110B06]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeArtSubTab === 'ART_INFO'}
                  onClick={() => setActiveArtSubTab('ART_INFO')}
                  className={`inline-flex items-center gap-1.5 ${
                    compact ? 'px-3 py-1' : 'px-4 py-1.5'
                  } rounded text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeArtSubTab === 'ART_INFO'
                      ? 'bg-gradient-to-b from-[#1E5C45] to-[#123B2B] border border-[#6AD19E] text-[#E7FFF2] shadow'
                      : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#7AE0AC]" />
                  <span>서책</span>
                  <span className="text-[10px] font-normal opacity-80 hidden @lg:inline">
                    능력치 · 연마 단계 · 1인 전수
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeArtSubTab === 'ART_DOCTRINE'}
                  onClick={() => setActiveArtSubTab('ART_DOCTRINE')}
                  className={`inline-flex items-center gap-1.5 ${
                    compact ? 'px-3 py-1' : 'px-4 py-1.5'
                  } rounded text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeArtSubTab === 'ART_DOCTRINE'
                      ? 'bg-gradient-to-b from-[#1E5C45] to-[#123B2B] border border-[#6AD19E] text-[#E7FFF2] shadow'
                      : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
                  }`}
                >
                  <Scroll className="w-3.5 h-3.5 text-[#7AE0AC]" />
                  <span>전법·만렙 효과</span>
                  <span className="text-[10px] font-normal opacity-80 hidden @lg:inline">
                    전투 비전 · 전승 효과 · Lv.10 요약
                  </span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#C8B290]">
                <span>
                  전수 장수:{' '}
                  {artWearerTpl && artWearerId ? (
                    <button
                      type="button"
                      onClick={() => inspectHero(artWearerId)}
                      className={`font-bold hover:underline cursor-pointer ${isArtHeirloomActive ? 'text-[#6AD19E]' : 'text-[#F3CA67]'}`}
                    >
                      {`${artWearerTpl.name}${isArtHeirloomActive ? ' (전승 가호 발동 중)' : ' (전수 중)'}`}
                    </button>
                  ) : (
                    <strong className="text-[#F3CA67]">미전수</strong>
                  )}
                </span>
                <span aria-hidden="true" className="text-[#6E5632]">·</span>
                <span className="text-[#BFA988]">{selectedArt.tacticalEffectSummary}</span>
              </div>
            </div>

            {activeArtSubTab === 'ART_INFO' && (
              <div data-testid="panel-art-info" className="grid grid-cols-1 @2xl:grid-cols-2 gap-3">
                <div className="space-y-2.5">
                  <div className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#8AE8B8] flex items-center gap-1.5">
                        <Swords className="w-3.5 h-3.5" />
                        <span>
                          현재 Lv.{selectedArtState.level} 적용 능력
                          {isArtHeirloomActive ? ' (전승 가호 포함)' : ' (기본 + 연마 단계)'}
                        </span>
                      </span>
                      <span className="font-mono-num text-[11px] text-[#B7A489] tabular-nums">
                        진도 {selectedArtState.progress}% / 100%
                      </span>
                    </div>

                    <div className="grid grid-cols-2 @sm:grid-cols-3 gap-1.5 text-[11.5px]">
                      {currentArtTotalRows.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between px-2 py-1 rounded border border-[#45331E] bg-[#140D07]"
                        >
                          <span className="text-[#C8B79E]">{row.label}</span>
                          <strong className="font-mono-num text-[#6AD19E] tabular-nums">
                            {row.value}
                          </strong>
                        </div>
                      ))}
                    </div>

                    {nextArtLevelBonuses && (
                      <div className="pt-1.5 border-t border-[#3E2D1B] text-[11px] space-y-1">
                        <div className="flex items-center justify-between text-[#E8CF92] font-semibold">
                          <span>다음 Lv.{nextArtLevelBonuses.level} 승격 시 상승</span>
                          {selectedArt.trainingMilestones.some(
                            (m) => m.level === nextArtLevelBonuses.level
                          ) && <span className="text-[#6AD19E] font-bold">★ 연마 보너스 단계</span>}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {nextArtGainRows.map((g) => (
                            <span
                              key={g.label}
                              className="px-1.5 py-0.5 rounded border border-[#5D4529] bg-[#140E08] font-mono-num text-[#F7DC94] tabular-nums"
                            >
                              {g.label} {g.value}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#8AE8B8] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{selectedArt.name} 단계별 서책 깨달음 (Lv.1 · 3 · 5 · 7 · 10)</span>
                      </span>
                      <span className="text-[10.5px] font-mono-num text-[#B7A489] tabular-nums">
                        개방 {currentArtBonuses.unlockedMilestones.length}/
                        {selectedArt.trainingMilestones.length}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {selectedArt.trainingMilestones.map((ms) => {
                        const unlocked =
                          selectedArtState.unlocked && selectedArtState.level >= ms.level;
                        const msStats = formatRegimentStats(
                          ms.bonuses as SpecialRegimentScalingStats
                        );
                        return (
                          <div
                            key={ms.level}
                            className={`px-2 py-1.5 rounded border text-[11px] flex flex-col gap-0.5 ${
                              unlocked
                                ? 'border-[#588F68] bg-[#132219]'
                                : 'border-[#3D2C1A] bg-[#140D07]/90 opacity-85'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`font-bold flex items-center gap-1 ${
                                  unlocked ? 'text-[#87E6B0]' : 'text-[#D6BF93]'
                                }`}
                              >
                                {unlocked && <Check className="w-3 h-3 shrink-0" />}
                                <span>{ms.title}</span>
                              </span>
                              <span
                                className={`font-mono-num text-[10px] font-bold shrink-0 ${
                                  unlocked ? 'text-[#6AD19E]' : 'text-[#9F8B6D]'
                                }`}
                              >
                                {unlocked ? '적용 중' : `Lv.${ms.level} 해금`}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px]">
                              <span className="text-[#C3B198]">{ms.description}</span>
                              {msStats.length > 0 && (
                                <span className="font-mono-num text-[#F3CA67] tabular-nums">
                                  {msStats.map((s) => `${s.label} ${s.value}`).join(' · ')}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div
                    className={`rounded border p-2.5 space-y-2 ${
                      isArtHeirloomActive
                        ? 'border-[#6AD19E] bg-[#132319]'
                        : 'border-[#6D4D26] bg-[#1E140B]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#F7DC94] flex items-center gap-1.5">
                        <Crown className="w-3.5 h-3.5 text-[#F3CA67]" />
                        <span>전승 명장 가호 · {selectedArt.heirloomFeatureName}</span>
                      </span>
                      <span
                        className={`font-mono-num text-[10.5px] font-bold px-1.5 py-0.5 rounded border ${
                          isArtHeirloomActive
                            ? 'border-[#55B985] bg-[#193424] text-[#87E6B0]'
                            : 'border-[#543D24] bg-[#140D07] text-[#B7A489]'
                        }`}
                      >
                        {isArtHeirloomActive ? '전승 가호 발동 중' : '공용 전수 가능'}
                      </span>
                    </div>
                    {artHeirloomBonusRows.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                        <span className="text-[#E6C97E] font-semibold">전승 추가 능력:</span>
                        {artHeirloomBonusRows.map((row) => (
                          <span
                            key={row.label}
                            className={`px-1.5 py-0.5 rounded border font-mono-num tabular-nums ${
                              isArtHeirloomActive
                                ? 'border-[#588F68] bg-[#163022] text-[#9CF2C1]'
                                : 'border-[#543D24] bg-[#140D07] text-[#F3CA67]'
                            }`}
                          >
                            {row.label} {row.value}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-[11px] text-[#DFD1BA] leading-relaxed">
                      {selectedArt.heirloomFeatureDesc}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#43311E]/70 text-[10.5px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[#B7A489]">지정 전승 무장:</span>
                        {selectedArt.heirloomHeroIds.map((hid) => {
                          const hTpl = HERO_TEMPLATES[hid];
                          const owned = Boolean(roster[hid]);
                          const here = artWearerId === hid;
                          return (
                            <button
                              key={hid}
                              type="button"
                              onClick={() => inspectHero(hid)}
                              title={`${hTpl?.name ?? hid} 상세 정보`}
                              className={`px-1.5 py-0.5 rounded border font-semibold cursor-pointer hover:brightness-110 transition-all ${
                                here
                                  ? 'border-[#6AD19E] bg-[#1E3B29] text-[#9CF2C1]'
                                  : owned
                                  ? 'border-[#8D6E3E] bg-[#281C10] text-[#F5DC93]'
                                  : 'border-[#3E2E1D] bg-[#140E08] text-[#8D7A62]'
                              }`}
                            >
                              {hTpl?.name ?? hid}
                              {here ? ' (전수 중)' : owned ? ' (보유)' : ' (미보유)'}
                            </button>
                          );
                        })}
                      </div>
                      {quickAssignArtHeirloomHero && (
                        <button
                          type="button"
                          onClick={() => handleAssignArtClick(quickAssignArtHeirloomHero.heroId)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#588F68] bg-[#143022] hover:border-[#8CE7BA] text-[10.5px] font-bold text-[#9AF2C4] cursor-pointer whitespace-nowrap"
                        >
                          <Crown className="w-3 h-3 text-[#F3CA67]" />
                          <span>{quickAssignArtHeirloomHero.name} 전수</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div
                    data-testid="art-assignment-box"
                    className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="font-bold text-[#8AE8B8] flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>전술 서책 전수 장수 (1권 1인 · 중복 불가)</span>
                      </div>
                      {artWearerTpl ? (
                        <button
                          type="button"
                          onClick={() => handleAssignArtClick(undefined)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#6E3E39] bg-[#2B1715] hover:bg-[#3F201D] text-[10.5px] font-semibold text-[#F5ABA2] cursor-pointer whitespace-nowrap"
                        >
                          <UserX className="w-3 h-3" />
                          <span>{artWearerTpl.name} 전수 해제</span>
                        </button>
                      ) : (
                        <span className="text-[10.5px] text-[#9F8C71]">현재 전수 장수 없음</span>
                      )}
                    </div>

                    {!selectedArtState.unlocked ? (
                      <div className="rounded border border-dashed border-[#5B4227] bg-[#140D07] px-3 py-4 text-center text-xs text-[#A59277]">
                        서책을 먼저 해금하면 보유한 장수 중 1명에게 서책을 전수할 수 있습니다.
                      </div>
                    ) : sortedArtRosterHeroes.length === 0 ? (
                      <div className="rounded border border-dashed border-[#5B4227] bg-[#140D07] px-3 py-4 text-center text-xs text-[#A59277]">
                        보유 중인 장수가 없습니다.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5 max-h-[210px] overflow-y-auto pr-1 overscroll-contain">
                        {sortedArtRosterHeroes.map((hero) => {
                          const tpl = HERO_TEMPLATES[hero.id];
                          const isHere = artWearerId === hero.id;
                          const existingArt = getHeroAssignedWarArt(hero.id, warArts);
                          const assignedElsewhere =
                            existingArt && existingArt.def.id !== selectedArt.id
                              ? existingArt.def
                              : null;
                          const isHeir = selectedArt.heirloomHeroIds.includes(hero.id);
                          const res = getHeroResonanceInfo(hero.id);

                          return (
                            <button
                              key={hero.id}
                              type="button"
                              data-testid={`assign-art-hero-${hero.id}`}
                              onClick={() => handleAssignArtClick(isHere ? undefined : hero.id)}
                              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border text-left transition-colors cursor-pointer ${
                                isHere
                                  ? 'border-[#6AD19E] bg-[#173021] text-[#E6FFF0]'
                                  : assignedElsewhere
                                  ? 'border-[#4D342C] bg-[#19110E] text-[#9D8878] hover:border-[#A45D4E]'
                                  : isHeir
                                  ? 'border-[#588F68] bg-[#16271C] hover:border-[#8CE7BA] text-[#FAF0DC]'
                                  : 'border-[#4B3721] bg-[#140D07] hover:border-[#C2974B] text-[#E7DAC4]'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  role="button"
                                  tabIndex={0}
                                  title={`${tpl?.name ?? hero.id} 상세 정보`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    inspectHero(hero.id);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      inspectHero(hero.id);
                                    }
                                  }}
                                  className="w-7 h-7 rounded overflow-hidden border border-[#7A5B32]/80 hover:border-[#F3CA67] shrink-0 bg-[#120B06]"
                                >
                                  <SmartImg
                                    src={resolveHeroPortraitUrl(hero, { inventory, specialRegiments })}
                                    alt={tpl?.name ?? hero.id}
                                    className="w-full h-full object-cover"
                                    style={getPortraitImgStyle(
                                      resolveHeroPortraitUrl(hero, { inventory, specialRegiments }),
                                      'square'
                                    )}
                                  />
                                </span>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 text-xs font-bold">
                                    <span className="truncate">{tpl?.name ?? hero.id}</span>
                                    <span className="font-mono-num text-[10px] text-[#C8B290] tabular-nums">
                                      Lv.{hero.level}
                                    </span>
                                    {res.equippedCount > 0 && (
                                      <span className="text-[9.5px] font-mono-num text-[#7AE0AC] tabular-nums">
                                        공명 {res.equippedCount}/4
                                      </span>
                                    )}
                                    {isHeir && (
                                      <span className="text-[10px] text-[#F3CA67] font-bold">★전승</span>
                                    )}
                                  </div>
                                <div className="text-[10px] truncate text-[#B7A489]">
                                  {isHere
                                    ? '전수 중 (클릭 시 해제)'
                                    : assignedElsewhere
                                    ? `${assignedElsewhere.name} 습득 중 · 중복 불가`
                                    : isHeir
                                    ? `${selectedArt.heirloomFeatureName} 발동`
                                    : '전수 가능 (능력치 · 사대신기 공명)'}
                                </div>
                              </div>
                              </div>
                              <span
                                className={`text-[10px] font-bold shrink-0 px-1.5 py-0.5 rounded border ${
                                  isHere
                                    ? 'border-[#55B985] bg-[#1E442E] text-[#9FF2C5]'
                                    : assignedElsewhere
                                    ? 'border-[#6D473C] bg-[#241614] text-[#DDA498]'
                                    : 'border-[#487559] bg-[#13261A] text-[#8CF0BE]'
                                }`}
                              >
                                {isHere ? '해제' : assignedElsewhere ? '교체' : '전수'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeArtSubTab === 'ART_DOCTRINE' && (
              <div
                data-testid="panel-art-doctrine"
                className="grid grid-cols-1 @xl:grid-cols-2 gap-3 text-xs"
              >
                <div className="rounded border border-[#543D24] bg-[#1E140B] p-3 space-y-2.5">
                  <div className="font-bold text-[#8AE8B8] flex items-center gap-1.5">
                    <Scroll className="w-3.5 h-3.5" />
                    <span>{selectedArt.name} 전투 전법 상세</span>
                  </div>
                  <div className="space-y-2">
                    {(selectedArt.skillEffects ?? []).map((sk) => (
                      <div
                        key={sk.label}
                        className="rounded border border-[#45331E] bg-[#140D07] p-2.5 space-y-1"
                      >
                        <div className="font-bold text-[#F5D689]">{sk.label}</div>
                        <p className="text-[11px] text-[#C8B79E] leading-relaxed">{sk.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded border border-[#543D24] bg-[#1E140B] p-3 space-y-2.5">
                  <div className="font-bold text-[#6AD19E] flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-[#F3CA67]" />
                    <span>Lv.{MAX_WAR_ART_LEVEL} 만렙 완성 시 최종 효과</span>
                  </div>
                  <ul className="space-y-1.5 text-[11px] text-[#DDD0BA]">
                    {(selectedArt.maxLevelTrainingEffects ?? []).map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-2 rounded border border-[#45331E] bg-[#140D07] px-2.5 py-1.5"
                      >
                        <Check className="w-3.5 h-3.5 text-[#6AD19E] shrink-0 mt-0.5" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : hallMode === 'SEAL' ? (
        <div data-testid="command-seal-camp-hall" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#47331E] text-xs">
            <div className="flex flex-wrap items-center gap-2 text-[#F4E1B6]">
              <span className="font-display text-sm @xl:text-base font-bold tracking-wide text-[#F7DC94]">
                삼국지 {totalSealsCount}대 군령 도작 (도작 UI)
              </span>
              <span aria-hidden="true" className="text-[#7B6242]">·</span>
              <span className="text-[#C7B394]">{activeSealCamp.subtitle}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono-num text-[#BFA988]">
              <span>
                도작 해금{' '}
                <strong className="text-[#F3CA67] tabular-nums">
                  {unlockedSealsCount}/{totalSealsCount}
                </strong>
              </span>
              <span>
                수여 착장{' '}
                <strong className="text-[#6AD19E] tabular-nums">
                  {assignedSealsCount}/{totalSealsCount}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setShowSealGuide((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#7A5B32] bg-[#24180D] hover:border-[#D4A853] text-[11px] font-sans font-semibold text-[#F4DDA0] cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-3 h-3 text-[#D4A853]" />
                <span>{showSealGuide ? '도작 체계 닫기' : '도작 체계 안내'}</span>
              </button>
            </div>
          </div>

          {showSealGuide && (
            <div
              data-testid="seal-system-guide"
              className="rounded border border-[#6E5330] bg-[#19110A] p-3 grid grid-cols-1 @xl:grid-cols-3 gap-2.5 text-[11.5px]"
            >
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#F3CA67]">① 군령 도작 · 사대신기 공명</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  호부·옥새·사신 신기부 등 고유 도작을 착장하면 전투 개시 SP, 피격 경감, 치명타가 대폭 상승하며{' '}
                  <strong className="text-[#6AD19E]">사대신기 공명 세트 효과</strong>가 열립니다.
                </p>
              </div>
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#F3CA67]">② 1도작 1인 수여 (중복 불가)</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  모든 도작은{' '}
                  <strong className="text-[#FAF0DC]">고유 1개만 존재</strong>하며, 한 장수도{' '}
                  <strong className="text-[#F09A8E]">단 1개의 도작</strong>만 패용할 수 있어 전략적 배분이 핵심입니다.
                </p>
              </div>
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#F3CA67]">③ Lv.10 만렙 순차 해금</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  각 진영의 1단계 도작을 <strong className="text-[#6AD19E]">Lv.10(만렙)</strong>까지 강화해야 다음 단계의 영웅·전설 도작이 해금됩니다.
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-col @xl:flex-row gap-3 @xl:gap-4 items-stretch">
            <aside className="w-full @xl:w-48 @2xl:w-52 shrink-0 flex @xl:flex-col gap-2 overflow-x-auto no-scrollbar pb-1 @xl:pb-0">
              {COMMAND_SEAL_CAMPS.map((camp) => {
                const isActive = camp.id === activeSealCamp.id;
                const campUnlocked = camp.seals.filter((s) => getSealState(s).unlocked).length;
                return (
                  <button
                    key={camp.id}
                    type="button"
                    data-testid={`seal-camp-tab-${camp.id}`}
                    onClick={() => handleSelectSealCamp(camp)}
                    className={`relative shrink-0 @xl:w-full ${
                      compact ? 'px-3 py-1.5' : 'px-4 py-2.5 @xl:py-3'
                    } rounded-sm text-center transition-all duration-150 cursor-pointer overflow-hidden ${
                      isActive
                        ? 'border-2 border-[#F4CD6A] shadow-[0_0_18px_rgba(244,205,106,0.35),inset_0_0_14px_rgba(244,205,106,0.22)]'
                        : 'border border-[#6D4D26] hover:border-[#A87D44]'
                    }`}
                    style={{
                      background: isActive
                        ? 'linear-gradient(180deg, #7C4F16 0%, #58350D 50%, #3A2207 100%)'
                        : 'linear-gradient(180deg, #432711 0%, #2F1A0A 55%, #201106 100%)',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-1 border ${
                        isActive ? 'border-[#F7DA8C]/45' : 'border-[#8D6838]/30'
                      }`}
                    />
                    <span
                      className={`relative z-10 block font-display ${
                        compact ? 'text-sm' : 'text-base @xl:text-lg'
                      } font-bold tracking-wider whitespace-nowrap ${
                        isActive ? 'text-[#FFF4CF] drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]' : 'text-[#CFA76A]'
                      }`}
                    >
                      {camp.name}
                    </span>
                    <span
                      className={`relative z-10 block text-[10px] tracking-widest mt-0.5 tabular-nums ${
                        isActive ? 'text-[#F5DC93]/90' : 'text-[#8F6E42]'
                      }`}
                    >
                      {camp.hanja} · {campUnlocked}/{camp.seals.length}
                    </span>
                  </button>
                );
              })}
            </aside>

            <section className="flex-1 min-w-0 grid grid-cols-1 @md:grid-cols-3 gap-3 @2xl:gap-4">
              {activeSealCamp.seals.map((seal) => {
                const st = getSealState(seal);
                const isSelected = seal.id === selectedSeal.id;
                const isLocked = !st.unlocked;
                const sealPrereq = isLocked ? canUnlockCommandSeal(seal.id, commandSeals) : null;
                const imgFailed = Boolean(failedImages[seal.id]);
                const wearer = st.assignedHeroId ? HERO_TEMPLATES[st.assignedHeroId] : undefined;
                const cardHeirloom = Boolean(
                  st.assignedHeroId && isCommandSealHeirloomHero(seal.id, st.assignedHeroId)
                );

                return (
                  <button
                    key={seal.id}
                    type="button"
                    data-testid={`seal-card-${seal.id}`}
                    onClick={() => {
                      if (isSelected) {
                        inspectCommandSeal(seal.id);
                        return;
                      }
                      setSelectedSealId(seal.id);
                      setSealFeedback(null);
                    }}
                    className={`group relative flex flex-col justify-between overflow-hidden text-left transition-all duration-150 cursor-pointer ${
                      compact ? 'min-h-[225px]' : 'min-h-[265px] sm:min-h-[300px]'
                    } @xl:min-h-[380px] bg-[#130D07] ${
                      isSelected
                        ? 'border-2 border-[#F3CA67] shadow-[0_0_20px_rgba(243,202,103,0.28)]'
                        : 'border-2 border-[#6B512B] hover:border-[#A88249]'
                    }`}
                  >
                    <div className="absolute inset-0 overflow-hidden bg-[#140E08]">
                      {!imgFailed ? (
                        <>
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(212,168,83,0.18)_0%,rgba(20,14,8,0.65)_75%,#0E0905_100%)] @xl:hidden"
                          />
                          <SmartImg
                            src={seal.imageUrl}
                            alt={`${seal.name} 군령 도작 일러스트`}
                            onError={() => setFailedImages((p) => ({ ...p, [seal.id]: true }))}
                            className={`relative z-0 w-full h-full object-contain @xl:object-cover @xl:object-top transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
                              isLocked
                                ? 'brightness-[0.72] contrast-[1.06] saturate-[0.92]'
                                : 'brightness-[1.02] contrast-[1.1] saturate-[1.14]'
                            }`}
                          />
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#181009]">
                          <Award className="w-12 h-12 text-[#8C6A3B]/60" />
                        </div>
                      )}
                    </div>

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-1.5 border border-[#B58C4C]/30 z-10"
                    />

                    <div
                      className="relative z-20 mx-1 mt-1 py-1.5 px-3 border-b border-[#8C6834] text-center shadow-[0_4px_12px_rgba(0,0,0,0.75)]"
                      style={{
                        background:
                          'linear-gradient(180deg, #4B2B11 0%, #311B09 55%, #1E0F05 100%)',
                      }}
                    >
                      <span className="font-display text-sm @xl:text-base font-bold tracking-widest text-[#F5DA92] drop-shadow">
                        {seal.name}
                      </span>
                    </div>

                    {!isLocked && (
                      <div
                        data-testid={`seal-level-${seal.id}`}
                        className="absolute top-12 left-3 z-20 w-9 h-9 rounded-full border-2 border-[#C89E4C] flex items-center justify-center shadow-[0_3px_10px_rgba(0,0,0,0.85)]"
                        style={{
                          background: 'radial-gradient(circle at 35% 30%, #3A2A18, #16100A 80%)',
                        }}
                      >
                        <span className="font-display font-bold text-sm text-[#F7E09E] tabular-nums leading-none">
                          {st.level}
                        </span>
                      </div>
                    )}

                    <div className="absolute top-12 right-3 z-20 px-2 py-0.5 rounded bg-[#18100A]/90 border border-[#7D6644] text-[#EAD8B6] text-[11px] font-bold shadow">
                      {seal.sealRoleLabel} · {seal.hanja}
                    </div>

                    {isLocked && (
                      <div className="relative z-20 flex-1 flex items-center justify-center pointer-events-none">
                        <div
                          className="w-16 h-16 rounded-full flex items-center justify-center border-2 border-[#D4825A] shadow-[0_0_24px_rgba(170,38,24,0.68),inset_0_0_12px_rgba(0,0,0,0.6)]"
                          style={{
                            background:
                              'radial-gradient(circle at 35% 30%, rgba(122,30,22,0.92), rgba(48,12,10,0.96) 80%)',
                          }}
                        >
                          <Lock className="w-7 h-7 text-[#F3D18A]" />
                        </div>
                      </div>
                    )}

                    <div className="relative z-20 mt-auto pt-12 pb-3 px-3 bg-gradient-to-t from-[#140D07] via-[#1B1209]/92 to-transparent text-center space-y-1">
                      {!isLocked ? (
                        <>
                          <div
                            className={`text-[11px] font-bold tracking-wide ${
                              wearer
                                ? cardHeirloom
                                  ? 'text-[#6AD19E]'
                                  : 'text-[#F3CA67]'
                                : 'text-[#9F8C71]'
                            }`}
                          >
                            {wearer
                              ? cardHeirloom
                                ? `전승 패용 · ${wearer.name}`
                                : `패용 중 · ${wearer.name}`
                              : '미착장 (1인 전담 수여 가능)'}
                          </div>
                          <div className="text-xs @xl:text-[13px] font-semibold text-[#EAD196] tracking-wide tabular-nums">
                            {st.level >= MAX_COMMAND_SEAL_LEVEL && st.progress >= 100
                              ? `Lv.${st.level} 도작 완수`
                              : `강화 진도: ${st.progress}%`}
                          </div>
                        </>
                      ) : (
                        <div
                          className={`text-[11px] font-bold tracking-wide ${
                            sealPrereq?.ok ? 'text-[#6AD19E]' : 'text-[#F09A8E]'
                          }`}
                        >
                          {sealPrereq?.ok
                            ? '선행 만렙 달성 · 해금 가능'
                            : sealPrereq?.requiredName
                            ? `선행: ${sealPrereq.requiredName} Lv.${sealPrereq.requiredLevel} (${sealPrereq.currentLevel ?? 0}/${sealPrereq.requiredLevel})`
                            : '잠금 상태'}
                        </div>
                      )}
                      <div className="text-xs @xl:text-[13px] font-semibold text-[#D6BE88] tracking-wide">
                        {seal.suitability}
                      </div>
                    </div>
                  </button>
                );
              })}
            </section>
          </div>

          <div
            data-testid="seal-detail-panel"
            className="rounded border border-[#6B512B] bg-[#160F08]/95 p-3 @xl:p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#4B3721]">
              <button
                type="button"
                onClick={() => inspectCommandSeal(selectedSeal.id)}
                title={`${selectedSeal.name} 상세 정보`}
                className="w-12 h-14 rounded overflow-hidden border border-[#C89E4C]/75 bg-[#120B06] shrink-0 cursor-pointer hover:border-[#F7E09E] hover:scale-105 transition-all"
              >
                <SmartImg
                  src={selectedSeal.imageUrl}
                  alt={selectedSeal.name}
                  className="w-full h-full object-cover object-top"
                />
              </button>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs @xl:text-sm font-bold text-[#F5E4BC]">
                  <span>{activeSealCamp.name}</span>
                  <span aria-hidden="true" className="text-[#786042]">·</span>
                  <button
                    type="button"
                    onClick={() => inspectCommandSeal(selectedSeal.id)}
                    className="text-[#F3CA67] hover:underline font-display text-base cursor-pointer text-left"
                  >
                    {selectedSeal.name} ({selectedSeal.hanja})
                  </button>
                  <span className="px-2 py-0.5 rounded border border-[#7A5B32] bg-[#24180D] text-[11px] font-mono-num text-[#F7DC94] tabular-nums">
                    {selectedSealState.unlocked
                      ? `Lv.${selectedSealState.level} / ${MAX_COMMAND_SEAL_LEVEL}`
                      : '미해금 (Lv.1 시작)'}
                  </span>
                  <span className="text-[11px] font-normal text-[#C8B290]">
                    {selectedSeal.sealRoleLabel} · 추천: {selectedSeal.commanderHint}
                  </span>
                </div>
                <p className="text-xs text-[#C4B297]">{selectedSeal.description}</p>
                {sealFeedback && (
                  <div
                    className={`text-xs font-semibold flex items-center gap-1.5 ${
                      sealFeedback.tone === 'WARN' ? 'text-[#F09A8E]' : 'text-[#6AD19E]'
                    }`}
                  >
                    {sealFeedback.tone === 'WARN' && <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
                    <span>{sealFeedback.text}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
                {!selectedSealState.unlocked ? (
                  (() => {
                    const prereq = canUnlockCommandSeal(selectedSeal.id, commandSeals);
                    return (
                      <button
                        type="button"
                        data-testid={`unlock-seal-${selectedSeal.id}`}
                        onClick={() => handleUnlockSealClick(selectedSeal)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded font-bold transition-all cursor-pointer whitespace-nowrap shadow ${
                          prereq.ok
                            ? 'bg-gradient-to-b from-[#E3B860] to-[#C29237] hover:brightness-110 text-[#14100A]'
                            : 'border border-[#7A5B32] bg-[#24180D] text-[#E6B8A8] hover:border-[#C87D55]'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          {prereq.ok
                            ? `도작 해금 (은화 ${selectedSeal.unlockGold} · 교본 ${selectedSeal.unlockManuals})`
                            : `${prereq.requiredName} Lv.${prereq.requiredLevel} 필요 (${prereq.currentLevel ?? 0}/${prereq.requiredLevel})`}
                        </span>
                      </button>
                    );
                  })()
                ) : selectedSealState.level >= MAX_COMMAND_SEAL_LEVEL &&
                  selectedSealState.progress >= 100 ? (
                  <span className="px-4 py-2 rounded border border-[#6E5632] bg-[#241A10] text-[#E6C97E] font-bold whitespace-nowrap">
                    도작 강화 완료 (Lv.{MAX_COMMAND_SEAL_LEVEL} 최대)
                  </span>
                ) : (
                  (() => {
                    const lvUpSteps = Math.max(1, Math.ceil((100 - selectedSealState.progress) / 25));
                    const lvUpGold = selectedSeal.trainGold * lvUpSteps;
                    return (
                      <>
                        <button
                          type="button"
                          data-testid={`train-seal-${selectedSeal.id}`}
                          onClick={() => handleTrainSealClick(selectedSeal, 1)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-gradient-to-b from-[#8A561E] to-[#59340F] hover:brightness-110 border border-[#E5BC66]/80 text-[#FFF2CE] font-bold transition-all cursor-pointer whitespace-nowrap shadow"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#F3CA67]" />
                          <span>강화하기 +25% (은화 {selectedSeal.trainGold})</span>
                        </button>
                        {lvUpSteps > 1 && (
                          <button
                            type="button"
                            onClick={() => handleTrainSealClick(selectedSeal, lvUpSteps)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded bg-[#52300E] hover:brightness-110 border border-[#F3CA67]/80 text-[#FFEAB0] font-bold transition-all cursor-pointer whitespace-nowrap shadow"
                          >
                            <span>
                              {selectedSealState.level >= MAX_COMMAND_SEAL_LEVEL
                                ? `만렙 완성 +${100 - selectedSealState.progress}%`
                                : '+1레벨 일괄'}{' '}
                              (은화 {lvUpGold.toLocaleString()})
                            </span>
                          </button>
                        )}
                      </>
                    );
                  })()
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="도작 상세 전환"
                className="inline-flex items-center gap-1 p-1 rounded border border-[#5C4326] bg-[#110B06]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSealSubTab === 'SEAL_INFO'}
                  onClick={() => setActiveSealSubTab('SEAL_INFO')}
                  className={`inline-flex items-center gap-1.5 ${
                    compact ? 'px-3 py-1' : 'px-4 py-1.5'
                  } rounded text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeSealSubTab === 'SEAL_INFO'
                      ? 'bg-gradient-to-b from-[#8A561E] to-[#59340F] border border-[#F3CA67] text-[#FFF4CF] shadow'
                      : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
                  }`}
                >
                  <Award className="w-3.5 h-3.5 text-[#F3CA67]" />
                  <span>도작</span>
                  <span className="text-[10px] font-normal opacity-80 hidden @lg:inline">
                    능력치 · 강화 단계 · 1인 수여
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSealSubTab === 'SEAL_AUTHORITY'}
                  onClick={() => setActiveSealSubTab('SEAL_AUTHORITY')}
                  className={`inline-flex items-center gap-1.5 ${
                    compact ? 'px-3 py-1' : 'px-4 py-1.5'
                  } rounded text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeSealSubTab === 'SEAL_AUTHORITY'
                      ? 'bg-gradient-to-b from-[#8A561E] to-[#59340F] border border-[#F3CA67] text-[#FFF4CF] shadow'
                      : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
                  }`}
                >
                  <Scroll className="w-3.5 h-3.5 text-[#F3CA67]" />
                  <span>권능·만렙 효과</span>
                  <span className="text-[10px] font-normal opacity-80 hidden @lg:inline">
                    고유 권능 · 전승 효과 · Lv.10 요약
                  </span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#C8B290]">
                <span>
                  패용 장수:{' '}
                  {sealWearerTpl && sealWearerId ? (
                    <button
                      type="button"
                      onClick={() => inspectHero(sealWearerId)}
                      className={`font-bold hover:underline cursor-pointer ${isSealHeirloomActive ? 'text-[#6AD19E]' : 'text-[#F3CA67]'}`}
                    >
                      {`${sealWearerTpl.name}${isSealHeirloomActive ? ' (전승 가호 발동 중)' : ' (패용 중)'}`}
                    </button>
                  ) : (
                    <strong className="text-[#F3CA67]">미착장</strong>
                  )}
                </span>
                <span aria-hidden="true" className="text-[#6E5632]">·</span>
                <span className="text-[#BFA988]">{selectedSeal.commandAuraSummary}</span>
              </div>
            </div>

            {activeSealSubTab === 'SEAL_INFO' && (
              <div data-testid="panel-seal-info" className="grid grid-cols-1 @2xl:grid-cols-2 gap-3">
                <div className="space-y-2.5">
                  <div className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                        <Swords className="w-3.5 h-3.5" />
                        <span>
                          현재 Lv.{selectedSealState.level} 적용 능력
                          {isSealHeirloomActive ? ' (전승 가호 포함)' : ' (기본 + 강화 단계)'}
                        </span>
                      </span>
                      <span className="font-mono-num text-[11px] text-[#B7A489] tabular-nums">
                        진도 {selectedSealState.progress}% / 100%
                      </span>
                    </div>

                    <div className="grid grid-cols-2 @sm:grid-cols-3 gap-1.5 text-[11.5px]">
                      {currentSealTotalRows.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between px-2 py-1 rounded border border-[#45331E] bg-[#140D07]"
                        >
                          <span className="text-[#C8B79E]">{row.label}</span>
                          <strong className="font-mono-num text-[#6AD19E] tabular-nums">
                            {row.value}
                          </strong>
                        </div>
                      ))}
                    </div>

                    {nextSealLevelBonuses && (
                      <div className="pt-1.5 border-t border-[#3E2D1B] text-[11px] space-y-1">
                        <div className="flex items-center justify-between text-[#E8CF92] font-semibold">
                          <span>다음 Lv.{nextSealLevelBonuses.level} 승격 시 상승</span>
                          {selectedSeal.trainingMilestones.some(
                            (m) => m.level === nextSealLevelBonuses.level
                          ) && <span className="text-[#6AD19E] font-bold">★ 강화 보너스 단계</span>}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {nextSealGainRows.map((g) => (
                            <span
                              key={g.label}
                              className="px-1.5 py-0.5 rounded border border-[#5D4529] bg-[#140E08] font-mono-num text-[#F7DC94] tabular-nums"
                            >
                              {g.label} {g.value}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 도작 적 디버프 억제·역제 3대 랜덤 옵션 + 최상위 난이도 극의 각성 */}
                  <div
                    data-testid="seal-suppression-affix-panel"
                    className="rounded border border-[#6E4F28] bg-[#1A120A] p-2.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#FFE08A] flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-[#7AE0AC]" />
                        <span>도작 고유 적 디버프 억제·역제 (3대 무작위 옵션)</span>
                      </span>
                      <span className="font-mono-num text-[10.5px] font-bold text-[#7AE0AC]">
                        역제 {selectedSealAffixSummary.enemyDebuffReversalChance}% · 반전 +{selectedSealAffixSummary.reversalSpGain}SP
                        {selectedSealState.extremeAwakened ? ' · ★극의 각성(+45%)' : ''}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {selectedSealAffixes.map((af) => {
                        const tierMeta = SUPPRESSION_TIER_META[af.tier];
                        return (
                          <div
                            key={af.id}
                            className="px-2 py-1.5 rounded border border-[#493620] bg-[#130C06] space-y-0.5"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-bold" style={{ color: tierMeta.color }}>
                                {af.title}
                              </span>
                              <span className="font-mono-num text-[10px] text-[#E6CF96]">
                                억제 {af.suppressionPct}% · 역제력 {af.reversalPowerPct}%
                              </span>
                            </div>
                            <p className="text-[10.5px] text-[#CAB99E] leading-snug">{af.description}</p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#3E2D1B] text-[11px]">
                      <div className="text-[#C8B290]">
                        {selectedSealState.extremeAwakened ? (
                          <span className="font-bold text-[#7AE0AC]">★ 천명 극의 각성 완료 (모든 역제 효율 +45%)</span>
                        ) : (
                          <span>
                            극의 각성 조건: Lv.{MAX_COMMAND_SEAL_LEVEL} 만렙 · 난이도 13★(또는 탑 25층) 클리어
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {onRerollCommandSealAffixes && selectedSealState.unlocked && (
                          <button
                            type="button"
                            data-testid="reroll-seal-affixes-btn"
                            onClick={() => {
                              const res = onRerollCommandSealAffixes(selectedSeal.id);
                              setSealFeedback({ text: res.message, tone: res.ok ? 'INFO' : 'WARN' });
                            }}
                            disabled={
                              gold < selectedSealRerollCost.gold ||
                              refinementStones < selectedSealRerollCost.refinementStones
                            }
                            className="px-2.5 py-1 rounded border border-[#8E6D3B] bg-[#2D1F10] hover:border-[#F3CA67] disabled:opacity-45 text-[10.5px] font-bold text-[#F7DC94] cursor-pointer whitespace-nowrap"
                          >
                            옵션 재연마 (은 {selectedSealRerollCost.gold}·정련석 {selectedSealRerollCost.refinementStones})
                          </button>
                        )}
                        {onAwakenExtremeCommandSeal && selectedSealState.unlocked && !selectedSealState.extremeAwakened && (
                          <button
                            type="button"
                            data-testid="awaken-extreme-seal-btn"
                            onClick={() => {
                              const res = onAwakenExtremeCommandSeal(selectedSeal.id);
                              setSealFeedback({ text: res.message, tone: res.ok ? 'INFO' : 'WARN' });
                            }}
                            className={`px-2.5 py-1 rounded text-[10.5px] font-bold whitespace-nowrap cursor-pointer ${
                              selectedSealExtremeEval.eligible
                                ? 'bg-gradient-to-b from-[#E3B860] to-[#B07E24] text-[#140E07] hover:brightness-110'
                                : 'border border-[#5A4227] bg-[#20160E] text-[#C8B290]'
                            }`}
                          >
                            극의 각성 (은 {selectedSealExtremeEval.goldCost}·정련석 {selectedSealExtremeEval.stoneCost})
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{selectedSeal.name} 단계별 도작 각성 (Lv.1 · 3 · 5 · 7 · 10)</span>
                      </span>
                      <span className="text-[10.5px] font-mono-num text-[#B7A489] tabular-nums">
                        개방 {currentSealBonuses.unlockedMilestones.length}/
                        {selectedSeal.trainingMilestones.length}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {selectedSeal.trainingMilestones.map((ms) => {
                        const unlocked =
                          selectedSealState.unlocked && selectedSealState.level >= ms.level;
                        const msStats = formatRegimentStats(
                          ms.bonuses as SpecialRegimentScalingStats
                        );
                        return (
                          <div
                            key={ms.level}
                            className={`px-2 py-1.5 rounded border text-[11px] flex flex-col gap-0.5 ${
                              unlocked
                                ? 'border-[#588F68] bg-[#132219]'
                                : 'border-[#3D2C1A] bg-[#140D07]/90 opacity-85'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`font-bold flex items-center gap-1 ${
                                  unlocked ? 'text-[#87E6B0]' : 'text-[#D6BF93]'
                                }`}
                              >
                                {unlocked && <Check className="w-3 h-3 shrink-0" />}
                                <span>{ms.title}</span>
                              </span>
                              <span
                                className={`font-mono-num text-[10px] font-bold shrink-0 ${
                                  unlocked ? 'text-[#6AD19E]' : 'text-[#9F8B6D]'
                                }`}
                              >
                                {unlocked ? '적용 중' : `Lv.${ms.level} 해금`}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px]">
                              <span className="text-[#C3B198]">{ms.description}</span>
                              {msStats.length > 0 && (
                                <span className="font-mono-num text-[#F3CA67] tabular-nums">
                                  {msStats.map((s) => `${s.label} ${s.value}`).join(' · ')}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div
                    className={`rounded border p-2.5 space-y-2 ${
                      isSealHeirloomActive
                        ? 'border-[#6AD19E] bg-[#132319]'
                        : 'border-[#6D4D26] bg-[#1E140B]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#F7DC94] flex items-center gap-1.5">
                        <Crown className="w-3.5 h-3.5 text-[#F3CA67]" />
                        <span>전승 명장 가호 · {selectedSeal.heirloomFeatureName}</span>
                      </span>
                      <span
                        className={`font-mono-num text-[10.5px] font-bold px-1.5 py-0.5 rounded border ${
                          isSealHeirloomActive
                            ? 'border-[#55B985] bg-[#193424] text-[#87E6B0]'
                            : 'border-[#543D24] bg-[#140D07] text-[#B7A489]'
                        }`}
                      >
                        {isSealHeirloomActive ? '전승 가호 발동 중' : '공용 패용 가능'}
                      </span>
                    </div>
                    {sealHeirloomBonusRows.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                        <span className="text-[#E6C97E] font-semibold">전승 추가 능력:</span>
                        {sealHeirloomBonusRows.map((row) => (
                          <span
                            key={row.label}
                            className={`px-1.5 py-0.5 rounded border font-mono-num tabular-nums ${
                              isSealHeirloomActive
                                ? 'border-[#588F68] bg-[#163022] text-[#9CF2C1]'
                                : 'border-[#543D24] bg-[#140D07] text-[#F3CA67]'
                            }`}
                          >
                            {row.label} {row.value}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-[11px] text-[#DFD1BA] leading-relaxed">
                      {selectedSeal.heirloomFeatureDesc}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#43311E]/70 text-[10.5px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[#B7A489]">지정 전승 무장:</span>
                        {selectedSeal.heirloomHeroIds.map((hid) => {
                          const hTpl = HERO_TEMPLATES[hid];
                          const owned = Boolean(roster[hid]);
                          const here = sealWearerId === hid;
                          return (
                            <button
                              key={hid}
                              type="button"
                              onClick={() => inspectHero(hid)}
                              title={`${hTpl?.name ?? hid} 상세 정보`}
                              className={`px-1.5 py-0.5 rounded border font-semibold cursor-pointer hover:brightness-110 transition-all ${
                                here
                                  ? 'border-[#6AD19E] bg-[#1E3B29] text-[#9CF2C1]'
                                  : owned
                                  ? 'border-[#8D6E3E] bg-[#281C10] text-[#F5DC93]'
                                  : 'border-[#3E2E1D] bg-[#140E08] text-[#8D7A62]'
                              }`}
                            >
                              {hTpl?.name ?? hid}
                              {here ? ' (패용 중)' : owned ? ' (보유)' : ' (미보유)'}
                            </button>
                          );
                        })}
                      </div>
                      {quickAssignSealHeirloomHero && (
                        <button
                          type="button"
                          onClick={() => handleAssignSealClick(quickAssignSealHeirloomHero.heroId)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#8E6D3B] bg-[#302010] hover:border-[#F3CA67] text-[10.5px] font-bold text-[#F7DC94] cursor-pointer whitespace-nowrap"
                        >
                          <Crown className="w-3 h-3 text-[#F3CA67]" />
                          <span>{quickAssignSealHeirloomHero.name} 수여</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div
                    data-testid="seal-assignment-box"
                    className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>군령 도작 패용 장수 (1종 1인 · 중복 불가)</span>
                      </div>
                      {sealWearerTpl ? (
                        <button
                          type="button"
                          onClick={() => handleAssignSealClick(undefined)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#6E3E39] bg-[#2B1715] hover:bg-[#3F201D] text-[10.5px] font-semibold text-[#F5ABA2] cursor-pointer whitespace-nowrap"
                        >
                          <UserX className="w-3 h-3" />
                          <span>{sealWearerTpl.name} 수여 해제</span>
                        </button>
                      ) : (
                        <span className="text-[10.5px] text-[#9F8C71]">현재 패용 장수 없음</span>
                      )}
                    </div>

                    {!selectedSealState.unlocked ? (
                      <div className="rounded border border-dashed border-[#5B4227] bg-[#140D07] px-3 py-4 text-center text-xs text-[#A59277]">
                        도작을 먼저 해금하면 보유한 장수 중 1명에게 도작을 수여할 수 있습니다.
                      </div>
                    ) : sortedSealRosterHeroes.length === 0 ? (
                      <div className="rounded border border-dashed border-[#5B4227] bg-[#140D07] px-3 py-4 text-center text-xs text-[#A59277]">
                        보유 중인 장수가 없습니다.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5 max-h-[210px] overflow-y-auto pr-1 overscroll-contain">
                        {sortedSealRosterHeroes.map((hero) => {
                          const tpl = HERO_TEMPLATES[hero.id];
                          const isHere = sealWearerId === hero.id;
                          const existingSeal = getHeroAssignedCommandSeal(hero.id, commandSeals);
                          const assignedElsewhere =
                            existingSeal && existingSeal.def.id !== selectedSeal.id
                              ? existingSeal.def
                              : null;
                          const isHeir = selectedSeal.heirloomHeroIds.includes(hero.id);
                          const res = getHeroResonanceInfo(hero.id);

                          return (
                            <button
                              key={hero.id}
                              type="button"
                              data-testid={`assign-seal-hero-${hero.id}`}
                              onClick={() => handleAssignSealClick(isHere ? undefined : hero.id)}
                              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border text-left transition-colors cursor-pointer ${
                                isHere
                                  ? 'border-[#6AD19E] bg-[#173021] text-[#E6FFF0]'
                                  : assignedElsewhere
                                  ? 'border-[#4D342C] bg-[#19110E] text-[#9D8878] hover:border-[#A45D4E]'
                                  : isHeir
                                  ? 'border-[#9C783B] bg-[#261B0E] hover:border-[#F3CA67] text-[#FAF0DC]'
                                  : 'border-[#4B3721] bg-[#140D07] hover:border-[#C2974B] text-[#E7DAC4]'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  role="button"
                                  tabIndex={0}
                                  title={`${tpl?.name ?? hero.id} 상세 정보`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    inspectHero(hero.id);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      inspectHero(hero.id);
                                    }
                                  }}
                                  className="w-7 h-7 rounded overflow-hidden border border-[#7A5B32]/80 hover:border-[#F3CA67] shrink-0 bg-[#120B06]"
                                >
                                  <SmartImg
                                    src={resolveHeroPortraitUrl(hero, { inventory, specialRegiments })}
                                    alt={tpl?.name ?? hero.id}
                                    className="w-full h-full object-cover"
                                    style={getPortraitImgStyle(
                                      resolveHeroPortraitUrl(hero, { inventory, specialRegiments }),
                                      'square'
                                    )}
                                  />
                                </span>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 text-xs font-bold">
                                    <span className="truncate">{tpl?.name ?? hero.id}</span>
                                    <span className="font-mono-num text-[10px] text-[#C8B290] tabular-nums">
                                      Lv.{hero.level}
                                    </span>
                                    {res.equippedCount > 0 && (
                                      <span className="text-[9.5px] font-mono-num text-[#7AE0AC] tabular-nums">
                                        공명 {res.equippedCount}/4
                                      </span>
                                    )}
                                    {isHeir && (
                                      <span className="text-[10px] text-[#F3CA67] font-bold">★전승</span>
                                    )}
                                  </div>
                                  <div className="text-[10px] truncate text-[#B7A489]">
                                    {isHere
                                      ? '패용 중 (클릭 시 해제)'
                                      : assignedElsewhere
                                      ? `${assignedElsewhere.name} 패용 중 · 중복 불가`
                                      : isHeir
                                      ? `${selectedSeal.heirloomFeatureName} 발동`
                                      : '수여 가능 (능력치 · 사대신기 공명)'}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`text-[10px] font-bold shrink-0 px-1.5 py-0.5 rounded border ${
                                  isHere
                                    ? 'border-[#55B985] bg-[#1E442E] text-[#9FF2C5]'
                                    : assignedElsewhere
                                    ? 'border-[#6D473C] bg-[#241614] text-[#DDA498]'
                                    : 'border-[#735630] bg-[#241A0F] text-[#F3CA67]'
                                }`}
                              >
                                {isHere ? '해제' : assignedElsewhere ? '교체' : '수여'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeSealSubTab === 'SEAL_AUTHORITY' && (
              <div
                data-testid="panel-seal-authority"
                className="grid grid-cols-1 @xl:grid-cols-2 gap-3 text-xs"
              >
                <div className="rounded border border-[#543D24] bg-[#1E140B] p-3 space-y-2.5">
                  <div className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                    <Scroll className="w-3.5 h-3.5" />
                    <span>{selectedSeal.name} 도작 권능 상세</span>
                  </div>
                  <div className="space-y-2">
                    {(selectedSeal.skillEffects ?? []).map((sk) => (
                      <div
                        key={sk.label}
                        className="rounded border border-[#45331E] bg-[#140D07] p-2.5 space-y-1"
                      >
                        <div className="font-bold text-[#F5D689]">{sk.label}</div>
                        <p className="text-[11px] text-[#C8B79E] leading-relaxed">{sk.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded border border-[#543D24] bg-[#1E140B] p-3 space-y-2.5">
                  <div className="font-bold text-[#6AD19E] flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-[#F3CA67]" />
                    <span>Lv.{MAX_COMMAND_SEAL_LEVEL} 만렙 완성 시 최종 효과</span>
                  </div>
                  <ul className="space-y-1.5 text-[11px] text-[#DDD0BA]">
                    {(selectedSeal.maxLevelTrainingEffects ?? []).map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-2 rounded border border-[#45331E] bg-[#140D07] px-2.5 py-1.5"
                      >
                        <Check className="w-3.5 h-3.5 text-[#6AD19E] shrink-0 mt-0.5" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : hallMode === 'FLAG' ? (
        <div data-testid="strategic-flag-camp-hall" className="space-y-3">
          {/* Top Flag Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#47331E] text-xs">
            <div className="flex flex-wrap items-center gap-2 text-[#F4E1B6]">
              <span className="font-display text-sm @xl:text-base font-bold tracking-wide text-[#F7DC94]">
                삼국지 {totalFlagsCount}대 전략 군기 (깃발 UI)
              </span>
              <span aria-hidden="true" className="text-[#7B6242]">·</span>
              <span className="text-[#C7B394]">{activeFlagCamp.subtitle}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono-num text-[#BFA988]">
              <span>
                군기 해금{' '}
                <strong className="text-[#F3CA67] tabular-nums">
                  {unlockedFlagsCount}/{totalFlagsCount}
                </strong>
              </span>
              <span>
                수여 착용{' '}
                <strong className="text-[#6AD19E] tabular-nums">
                  {assignedFlagsCount}/{totalFlagsCount}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setShowFlagGuide((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#7A5B32] bg-[#24180D] hover:border-[#D4A853] text-[11px] font-sans font-semibold text-[#F4DDA0] cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-3 h-3 text-[#D4A853]" />
                <span>{showFlagGuide ? '깃발 체계 닫기' : '깃발 체계 안내'}</span>
              </button>
            </div>
          </div>

          {showFlagGuide && (
            <div
              data-testid="flag-system-guide"
              className="rounded border border-[#6E5330] bg-[#19110A] p-3 grid grid-cols-1 @xl:grid-cols-3 gap-2.5 text-[11.5px]"
            >
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#F3CA67]">① 전략적 군기 · 반경 오라</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  모든 깃발은 장착 장수의 능력치뿐 아니라 전장에서{' '}
                  <strong className="text-[#6AD19E]">반경 1~2칸 아군 전체에 공격·피격 경감 오라</strong>를 전파하는 전략 핵심 장비입니다.
                </p>
              </div>
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#F3CA67]">② 1깃발 1인 착용 (중복 착용 불가)</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  병종 체계와 동일하게 각 깃발은{' '}
                  <strong className="text-[#FAF0DC]">고유 1개만 존재</strong>하며, 한 장수도{' '}
                  <strong className="text-[#F09A8E]">단 1개의 깃발</strong>만 착용할 수 있어 중복 착용은 불가능합니다.
                </p>
              </div>
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#F3CA67]">③ Lv.10 만렙 순차 해금 및 장수 정보 연동</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  병종과 동일하게 진영별 1단계 깃발을 <strong className="text-[#6AD19E]">Lv.10(만렙)</strong>까지 강화해야 다음 단계 깃발이 열리며,{' '}
                  <strong className="text-[#F7DC94]">출전 장수 상세의 [깃발] 슬롯</strong>에서도 즉시 교체·착용할 수 있습니다.
                </p>
              </div>
            </div>
          )}

          {/* Flag Camp Sidebar + Showcase Cards */}
          <div className="flex flex-col @xl:flex-row gap-3 @xl:gap-4 items-stretch">
            <aside className="w-full @xl:w-48 @2xl:w-52 shrink-0 flex @xl:flex-col gap-2 overflow-x-auto no-scrollbar pb-1 @xl:pb-0">
              {STRATEGIC_FLAG_CAMPS.map((camp) => {
                const isActive = camp.id === activeFlagCamp.id;
                const campUnlocked = camp.flags.filter((f) => getFlagState(f).unlocked).length;
                return (
                  <button
                    key={camp.id}
                    type="button"
                    data-testid={`flag-camp-tab-${camp.id}`}
                    onClick={() => handleSelectFlagCamp(camp)}
                    className={`relative shrink-0 @xl:w-full ${compact ? 'px-3 py-1.5' : 'px-4 py-2.5 @xl:py-3'} rounded-sm text-center transition-all duration-150 cursor-pointer overflow-hidden ${
                      isActive
                        ? 'border-2 border-[#F4CD6A] shadow-[0_0_18px_rgba(244,205,106,0.35),inset_0_0_14px_rgba(244,205,106,0.22)]'
                        : 'border border-[#6D4D26] hover:border-[#A87D44]'
                    }`}
                    style={{
                      background: isActive
                        ? 'linear-gradient(180deg, #7C3318 0%, #58220F 50%, #3A1508 100%)'
                        : 'linear-gradient(180deg, #432711 0%, #2F1A0A 55%, #201106 100%)',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-1 border ${
                        isActive ? 'border-[#F7DA8C]/45' : 'border-[#8D6838]/30'
                      }`}
                    />
                    <span
                      className={`relative z-10 block font-display ${compact ? 'text-sm' : 'text-base @xl:text-lg'} font-bold tracking-wider whitespace-nowrap ${
                        isActive ? 'text-[#FFF4CF] drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]' : 'text-[#CFA76A]'
                      }`}
                    >
                      {camp.name}
                    </span>
                    <span
                      className={`relative z-10 block text-[10px] tracking-widest mt-0.5 tabular-nums ${
                        isActive ? 'text-[#F5DC93]/90' : 'text-[#8F6E42]'
                      }`}
                    >
                      {camp.hanja} · {campUnlocked}/{camp.flags.length}
                    </span>
                  </button>
                );
              })}
            </aside>

            <section className="flex-1 min-w-0 grid grid-cols-1 @md:grid-cols-3 gap-3 @2xl:gap-4">
              {activeFlagCamp.flags.map((flag) => {
                const st = getFlagState(flag);
                const isSelected = flag.id === selectedFlag.id;
                const isLocked = !st.unlocked;
                const flagPrereq = isLocked ? canUnlockStrategicFlag(flag.id, strategicFlags) : null;
                const imgFailed = Boolean(failedImages[flag.id]);
                const wearer = st.assignedHeroId ? HERO_TEMPLATES[st.assignedHeroId] : undefined;
                const cardHeirloom = Boolean(
                  st.assignedHeroId && isStrategicFlagHeirloomHero(flag.id, st.assignedHeroId)
                );

                return (
                  <button
                    key={flag.id}
                    type="button"
                    data-testid={`flag-card-${flag.id}`}
                    onClick={() => {
                      if (isSelected) {
                        inspectFlag(flag.id);
                        return;
                      }
                      setSelectedFlagId(flag.id);
                      setFlagFeedback(null);
                    }}
                    className={`group relative flex flex-col justify-between overflow-hidden text-left transition-all duration-150 cursor-pointer ${compact ? 'min-h-[225px]' : 'min-h-[265px] sm:min-h-[300px]'} @xl:min-h-[380px] bg-[#130D07] ${
                      isSelected
                        ? 'border-2 border-[#F3CA67] shadow-[0_0_20px_rgba(243,202,103,0.28)]'
                        : 'border-2 border-[#6B512B] hover:border-[#A88249]'
                    }`}
                  >
                    <div className="absolute inset-0 overflow-hidden bg-[#140E08]">
                      {!imgFailed ? (
                        <>
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(212,168,83,0.18)_0%,rgba(20,14,8,0.65)_75%,#0E0905_100%)] @xl:hidden"
                          />
                          <SmartImg
                            src={flag.imageUrl}
                            alt={`${flag.name} 전장 군기 일러스트`}
                            onError={() => setFailedImages((p) => ({ ...p, [flag.id]: true }))}
                            className={`relative z-0 w-full h-full object-contain @xl:object-cover @xl:object-top transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
                              isLocked
                                ? 'brightness-[0.72] contrast-[1.06] saturate-[0.92]'
                                : 'brightness-[1.02] contrast-[1.1] saturate-[1.14]'
                            }`}
                          />
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#181009]">
                          <Flag className="w-12 h-12 text-[#8C6A3B]/60" />
                        </div>
                      )}
                    </div>

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-1.5 border border-[#B58C4C]/30 z-10"
                    />

                    <div
                      className="relative z-20 mx-1 mt-1 py-1.5 px-3 border-b border-[#8C6834] text-center shadow-[0_4px_12px_rgba(0,0,0,0.75)]"
                      style={{
                        background:
                          'linear-gradient(180deg, #4B2213 0%, #31150B 55%, #1E0B05 100%)',
                      }}
                    >
                      <span className="font-display text-sm @xl:text-base font-bold tracking-widest text-[#F5DA92] drop-shadow">
                        {flag.name}
                      </span>
                    </div>

                    {!isLocked && (
                      <div
                        data-testid={`flag-level-${flag.id}`}
                        className="absolute top-12 left-3 z-20 w-9 h-9 rounded-full border-2 border-[#C89E4C] flex items-center justify-center shadow-[0_3px_10px_rgba(0,0,0,0.85)]"
                        style={{
                          background: 'radial-gradient(circle at 35% 30%, #3A2A18, #16100A 80%)',
                        }}
                      >
                        <span className="font-display font-bold text-sm text-[#F7E09E] tabular-nums leading-none">
                          {st.level}
                        </span>
                      </div>
                    )}

                    <div className="absolute top-12 right-3 z-20 px-2 py-0.5 rounded bg-[#18100A]/90 border border-[#7D6644] text-[#EAD8B6] text-[11px] font-bold shadow">
                      {flag.flagRoleLabel} · 오라 {flag.auraRadius}칸
                    </div>

                    {isLocked && (
                      <div className="relative z-20 flex-1 flex items-center justify-center pointer-events-none">
                        <div
                          className="w-16 h-16 rounded-full flex items-center justify-center border-2 border-[#D4825A] shadow-[0_0_24px_rgba(170,38,24,0.68),inset_0_0_12px_rgba(0,0,0,0.6)]"
                          style={{
                            background:
                              'radial-gradient(circle at 35% 30%, rgba(122,30,22,0.92), rgba(48,12,10,0.96) 80%)',
                          }}
                        >
                          <Lock className="w-7 h-7 text-[#F3D18A]" />
                        </div>
                      </div>
                    )}

                    <div className="relative z-20 mt-auto pt-12 pb-3 px-3 bg-gradient-to-t from-[#140D07] via-[#1B1209]/92 to-transparent text-center space-y-1">
                      {!isLocked ? (
                        <>
                          <div
                            className={`text-[11px] font-bold tracking-wide ${
                              wearer
                                ? cardHeirloom
                                  ? 'text-[#6AD19E]'
                                  : 'text-[#F3CA67]'
                                : 'text-[#9F8C71]'
                            }`}
                          >
                            {wearer
                              ? cardHeirloom
                                ? `전승 착용 · ${wearer.name}`
                                : `착용 중 · ${wearer.name}`
                              : '미착용 (1인 전담 수여 가능)'}
                          </div>
                          <div className="text-xs @xl:text-[13px] font-semibold text-[#EAD196] tracking-wide tabular-nums">
                            {st.level >= MAX_FLAG_LEVEL && st.progress >= 100
                              ? `Lv.${st.level} 군기 완수`
                              : `강화 진도: ${st.progress}%`}
                          </div>
                        </>
                      ) : (
                        <div
                          className={`text-[11px] font-bold tracking-wide ${
                            flagPrereq?.ok ? 'text-[#6AD19E]' : 'text-[#F09A8E]'
                          }`}
                        >
                          {flagPrereq?.ok
                            ? '선행 만렙 달성 · 해금 가능'
                            : flagPrereq?.requiredName
                            ? `선행: ${flagPrereq.requiredName} Lv.${flagPrereq.requiredLevel} (${flagPrereq.currentLevel ?? 0}/${flagPrereq.requiredLevel})`
                            : '잠금 상태'}
                        </div>
                      )}
                      <div className="text-xs @xl:text-[13px] font-semibold text-[#D6BE88] tracking-wide">
                        {flag.suitability}
                      </div>
                    </div>
                  </button>
                );
              })}
            </section>
          </div>

          {/* Selected Flag Detail Workspace */}
          <div
            data-testid="flag-detail-panel"
            className="rounded border border-[#6B512B] bg-[#160F08]/95 p-3 @xl:p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#4B3721]">
              <button
                type="button"
                onClick={() => inspectFlag(selectedFlag.id)}
                title={`${selectedFlag.name} 상세 정보`}
                className="w-12 h-14 rounded overflow-hidden border border-[#C89E4C]/75 bg-[#120B06] shrink-0 cursor-pointer hover:border-[#F7E09E] hover:scale-105 transition-all"
              >
                <SmartImg
                  src={selectedFlag.imageUrl}
                  alt={selectedFlag.name}
                  className="w-full h-full object-cover object-top"
                />
              </button>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs @xl:text-sm font-bold text-[#F5E4BC]">
                  <span>{activeFlagCamp.name}</span>
                  <span aria-hidden="true" className="text-[#786042]">·</span>
                  <button
                    type="button"
                    onClick={() => inspectFlag(selectedFlag.id)}
                    className="text-[#F3CA67] hover:underline font-display text-base cursor-pointer text-left"
                  >
                    {selectedFlag.name} ({selectedFlag.hanja})
                  </button>
                  <span className="px-2 py-0.5 rounded border border-[#7A5B32] bg-[#24180D] text-[11px] font-mono-num text-[#F7DC94] tabular-nums">
                    {selectedFlagState.unlocked
                      ? `Lv.${selectedFlagState.level} / ${MAX_FLAG_LEVEL}`
                      : '미해금 (Lv.1 시작)'}
                  </span>
                  <span className="text-[11px] font-normal text-[#C8B290]">
                    {selectedFlag.flagRoleLabel} · 반경 {selectedFlag.auraRadius}칸 오라
                  </span>
                </div>
                <p className="text-xs text-[#C4B297]">{selectedFlag.description}</p>
                {flagFeedback && (
                  <div
                    className={`text-xs font-semibold flex items-center gap-1.5 ${
                      flagFeedback.tone === 'WARN' ? 'text-[#F09A8E]' : 'text-[#6AD19E]'
                    }`}
                  >
                    {flagFeedback.tone === 'WARN' && <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
                    <span>{flagFeedback.text}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
                {!selectedFlagState.unlocked ? (
                  (() => {
                    const prereq = canUnlockStrategicFlag(selectedFlag.id, strategicFlags);
                    return (
                      <button
                        type="button"
                        data-testid={`unlock-flag-${selectedFlag.id}`}
                        onClick={() => handleUnlockFlagClick(selectedFlag)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded font-bold transition-all cursor-pointer whitespace-nowrap shadow ${
                          prereq.ok
                            ? 'bg-gradient-to-b from-[#E3B860] to-[#C29237] hover:brightness-110 text-[#14100A]'
                            : 'border border-[#7A5B32] bg-[#24180D] text-[#E6B8A8] hover:border-[#C87D55]'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          {prereq.ok
                            ? `깃발 해금 (은화 ${selectedFlag.unlockGold} · 교본 ${selectedFlag.unlockManuals})`
                            : `${prereq.requiredName} Lv.${prereq.requiredLevel} 필요 (${prereq.currentLevel ?? 0}/${prereq.requiredLevel})`}
                        </span>
                      </button>
                    );
                  })()
                ) : selectedFlagState.level >= MAX_FLAG_LEVEL && selectedFlagState.progress >= 100 ? (
                  <span className="px-4 py-2 rounded border border-[#6E5632] bg-[#241A10] text-[#E6C97E] font-bold whitespace-nowrap">
                    군기 강화 완료 (Lv.{MAX_FLAG_LEVEL} 최대)
                  </span>
                ) : (
                  (() => {
                    const lvUpSteps = Math.max(1, Math.ceil((100 - selectedFlagState.progress) / 25));
                    const trainGold = selectedFlag.trainGold ?? 180;
                    const lvUpGold = trainGold * lvUpSteps;
                    return (
                      <>
                        <button
                          type="button"
                          data-testid={`train-flag-${selectedFlag.id}`}
                          onClick={() => handleTrainFlagClick(selectedFlag, 1)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-gradient-to-b from-[#9E2B1E] to-[#6B180F] hover:brightness-110 border border-[#E5BC66]/80 text-[#FFF2CE] font-bold transition-all cursor-pointer whitespace-nowrap shadow"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#F3CA67]" />
                          <span>강화하기 +25% (은화 {trainGold})</span>
                        </button>
                        {lvUpSteps > 1 && (
                          <button
                            type="button"
                            onClick={() => handleTrainFlagClick(selectedFlag, lvUpSteps)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded bg-[#5E1C14] hover:brightness-110 border border-[#F3CA67]/80 text-[#FFEAB0] font-bold transition-all cursor-pointer whitespace-nowrap shadow"
                          >
                            <span>
                              {selectedFlagState.level >= MAX_FLAG_LEVEL
                                ? `만렙 완성 +${100 - selectedFlagState.progress}%`
                                : '+1레벨 일괄'}{' '}
                              (은화 {lvUpGold.toLocaleString()})
                            </span>
                          </button>
                        )}
                      </>
                    );
                  })()
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="깃발 상세 전환"
                className="inline-flex items-center gap-1 p-1 rounded border border-[#5C4326] bg-[#110B06]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeFlagSubTab === 'FLAG_INFO'}
                  onClick={() => setActiveFlagSubTab('FLAG_INFO')}
                  className={`inline-flex items-center gap-1.5 ${compact ? 'px-3 py-1' : 'px-4 py-1.5'} rounded text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeFlagSubTab === 'FLAG_INFO'
                      ? 'bg-gradient-to-b from-[#8A561E] to-[#59340F] border border-[#F3CA67] text-[#FFF4CF] shadow'
                      : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5 text-[#F3CA67]" />
                  <span>깃발</span>
                  <span className="text-[10px] font-normal opacity-80 hidden @lg:inline">
                    능력치 · 강화 단계 · 1인 착용
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeFlagSubTab === 'FLAG_AURA'}
                  onClick={() => setActiveFlagSubTab('FLAG_AURA')}
                  className={`inline-flex items-center gap-1.5 ${compact ? 'px-3 py-1' : 'px-4 py-1.5'} rounded text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeFlagSubTab === 'FLAG_AURA'
                      ? 'bg-gradient-to-b from-[#8A561E] to-[#59340F] border border-[#F3CA67] text-[#FFF4CF] shadow'
                      : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
                  }`}
                >
                  <Scroll className="w-3.5 h-3.5 text-[#F3CA67]" />
                  <span>군기 오라·스킬</span>
                  <span className="text-[10px] font-normal opacity-80 hidden @lg:inline">
                    전장 오라 · 고유 군령 · 만렙 효과
                  </span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#C8B290]">
                <span>
                  착용 장수:{' '}
                  {flagWearerTpl && flagWearerId ? (
                    <button
                      type="button"
                      onClick={() => inspectHero(flagWearerId)}
                      className={`font-bold hover:underline cursor-pointer ${isFlagHeirloomActive ? 'text-[#6AD19E]' : 'text-[#F3CA67]'}`}
                    >
                      {`${flagWearerTpl.name}${isFlagHeirloomActive ? ' (전승 가호 발동 중)' : ' (착용 중)'}`}
                    </button>
                  ) : (
                    <strong className="text-[#F3CA67]">미착용</strong>
                  )}
                </span>
                <span aria-hidden="true" className="text-[#6E5632]">·</span>
                <span className="font-mono-num text-[#BFA988]">
                  반경 {currentFlagBonuses.aura.radius}칸 오라 공+{currentFlagBonuses.aura.atkPct}% / 피격-{currentFlagBonuses.aura.dmgReducePct}%
                </span>
              </div>
            </div>

            {activeFlagSubTab === 'FLAG_INFO' && (
              <div data-testid="panel-flag-info" className="grid grid-cols-1 @2xl:grid-cols-2 gap-3">
                <div className="space-y-2.5">
                  <div className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                        <Swords className="w-3.5 h-3.5" />
                        <span>
                          현재 Lv.{selectedFlagState.level} 적용 능력
                          {isFlagHeirloomActive ? ' (전승 가호 포함)' : ' (기본 + 강화 단계)'}
                        </span>
                      </span>
                      <span className="font-mono-num text-[11px] text-[#B7A489] tabular-nums">
                        진도 {selectedFlagState.progress}% / 100%
                      </span>
                    </div>

                    <div className="grid grid-cols-2 @sm:grid-cols-3 gap-1.5 text-[11.5px]">
                      {currentFlagTotalRows.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between px-2 py-1 rounded border border-[#45331E] bg-[#140D07]"
                        >
                          <span className="text-[#C8B79E]">{row.label}</span>
                          <strong className="font-mono-num text-[#6AD19E] tabular-nums">
                            {row.value}
                          </strong>
                        </div>
                      ))}
                    </div>

                    {nextFlagLevelBonuses && (
                      <div className="pt-1.5 border-t border-[#3E2D1B] text-[11px] space-y-1">
                        <div className="flex items-center justify-between text-[#E8CF92] font-semibold">
                          <span>다음 Lv.{nextFlagLevelBonuses.level} 승격 시 상승</span>
                          {selectedFlag.trainingMilestones.some(
                            (m) => m.level === nextFlagLevelBonuses.level
                          ) && <span className="text-[#6AD19E] font-bold">★ 강화 보너스 단계</span>}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {nextFlagGainRows.map((g) => (
                            <span
                              key={g.label}
                              className="px-1.5 py-0.5 rounded border border-[#5D4529] bg-[#140E08] font-mono-num text-[#F7DC94] tabular-nums"
                            >
                              {g.label} {g.value}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 깃발 적 디버프 억제·역제 3대 랜덤 옵션 + 최상위 난이도 극의 각성 */}
                  <div
                    data-testid="flag-suppression-affix-panel"
                    className="rounded border border-[#6E4F28] bg-[#1A120A] p-2.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#FFE08A] flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-[#7AE0AC]" />
                        <span>군기 고유 적 디버프 억제·역제 (3대 무작위 옵션)</span>
                      </span>
                      <span className="font-mono-num text-[10.5px] font-bold text-[#7AE0AC]">
                        역제 {selectedFlagAffixSummary.enemyDebuffReversalChance}% · 반전 +{selectedFlagAffixSummary.reversalSpGain}SP
                        {selectedFlagState.extremeAwakened ? ' · ★극의 각성(+45%)' : ''}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {selectedFlagAffixes.map((af) => {
                        const tierMeta = SUPPRESSION_TIER_META[af.tier];
                        return (
                          <div
                            key={af.id}
                            className="px-2 py-1.5 rounded border border-[#493620] bg-[#130C06] space-y-0.5"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-bold" style={{ color: tierMeta.color }}>
                                {af.title}
                              </span>
                              <span className="font-mono-num text-[10px] text-[#E6CF96]">
                                억제 {af.suppressionPct}% · 역제력 {af.reversalPowerPct}%
                              </span>
                            </div>
                            <p className="text-[10.5px] text-[#CAB99E] leading-snug">{af.description}</p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#3E2D1B] text-[11px]">
                      <div className="text-[#C8B290]">
                        {selectedFlagState.extremeAwakened ? (
                          <span className="font-bold text-[#7AE0AC]">★ 천명 극의 각성 완료 (모든 역제 효율 +45%)</span>
                        ) : (
                          <span>
                            극의 각성 조건: Lv.{MAX_FLAG_LEVEL} 만렙 · 난이도 13★(또는 탑 25층) 클리어
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {onRerollFlagAffixes && selectedFlagState.unlocked && (
                          <button
                            type="button"
                            data-testid="reroll-flag-affixes-btn"
                            onClick={() => {
                              const res = onRerollFlagAffixes(selectedFlag.id);
                              setFlagFeedback({ text: res.message, tone: res.ok ? 'INFO' : 'WARN' });
                            }}
                            disabled={
                              gold < selectedFlagRerollCost.gold ||
                              refinementStones < selectedFlagRerollCost.refinementStones
                            }
                            className="px-2.5 py-1 rounded border border-[#8E6D3B] bg-[#2D1F10] hover:border-[#F3CA67] disabled:opacity-45 text-[10.5px] font-bold text-[#F7DC94] cursor-pointer whitespace-nowrap"
                          >
                            옵션 재연마 (은 {selectedFlagRerollCost.gold}·정련석 {selectedFlagRerollCost.refinementStones})
                          </button>
                        )}
                        {onAwakenExtremeFlag && selectedFlagState.unlocked && !selectedFlagState.extremeAwakened && (
                          <button
                            type="button"
                            data-testid="awaken-extreme-flag-btn"
                            onClick={() => {
                              const res = onAwakenExtremeFlag(selectedFlag.id);
                              setFlagFeedback({ text: res.message, tone: res.ok ? 'INFO' : 'WARN' });
                            }}
                            className={`px-2.5 py-1 rounded text-[10.5px] font-bold whitespace-nowrap cursor-pointer ${
                              selectedFlagExtremeEval.eligible
                                ? 'bg-gradient-to-b from-[#E3B860] to-[#B07E24] text-[#140E07] hover:brightness-110'
                                : 'border border-[#5A4227] bg-[#20160E] text-[#C8B290]'
                            }`}
                          >
                            극의 각성 (은 {selectedFlagExtremeEval.goldCost}·정련석 {selectedFlagExtremeEval.stoneCost})
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{selectedFlag.name} 단계별 군기 각성 (Lv.1 · 3 · 5 · 7 · 10)</span>
                      </span>
                      <span className="text-[10.5px] font-mono-num text-[#B7A489] tabular-nums">
                        개방 {currentFlagBonuses.unlockedMilestones.length}/{selectedFlag.trainingMilestones.length}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {selectedFlag.trainingMilestones.map((ms) => {
                        const unlocked = selectedFlagState.unlocked && selectedFlagState.level >= ms.level;
                        const msStats = formatRegimentStats(ms.bonuses as SpecialRegimentScalingStats);
                        return (
                          <div
                            key={ms.level}
                            className={`px-2 py-1.5 rounded border text-[11px] flex flex-col gap-0.5 ${
                              unlocked
                                ? 'border-[#588F68] bg-[#132219]'
                                : 'border-[#3D2C1A] bg-[#140D07]/90 opacity-85'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className={`font-bold flex items-center gap-1 ${unlocked ? 'text-[#87E6B0]' : 'text-[#D6BF93]'}`}>
                                {unlocked && <Check className="w-3 h-3 shrink-0" />}
                                <span>{ms.title}</span>
                              </span>
                              <span className={`font-mono-num text-[10px] font-bold shrink-0 ${unlocked ? 'text-[#6AD19E]' : 'text-[#9F8B6D]'}`}>
                                {unlocked ? '적용 중' : `Lv.${ms.level} 해금`}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px]">
                              <span className="text-[#C3B198]">{ms.description}</span>
                              {msStats.length > 0 && (
                                <span className="font-mono-num text-[#F3CA67] tabular-nums">
                                  {msStats.map((s) => `${s.label} ${s.value}`).join(' · ')}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div
                    className={`rounded border p-2.5 space-y-2 ${
                      isFlagHeirloomActive ? 'border-[#6AD19E] bg-[#132319]' : 'border-[#6D4D26] bg-[#1E140B]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#F7DC94] flex items-center gap-1.5">
                        <Crown className="w-3.5 h-3.5 text-[#F3CA67]" />
                        <span>전승 명장 가호 · {selectedFlag.heirloomFeatureName}</span>
                      </span>
                      <span
                        className={`font-mono-num text-[10.5px] font-bold px-1.5 py-0.5 rounded border ${
                          isFlagHeirloomActive
                            ? 'border-[#55B985] bg-[#193424] text-[#87E6B0]'
                            : 'border-[#543D24] bg-[#140D07] text-[#B7A489]'
                        }`}
                      >
                        {isFlagHeirloomActive ? '전승 가호 발동 중' : '공용 착용 가능'}
                      </span>
                    </div>
                    {flagHeirloomBonusRows.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                        <span className="text-[#E6C97E] font-semibold">전승 추가 능력:</span>
                        {flagHeirloomBonusRows.map((row) => (
                          <span
                            key={row.label}
                            className={`px-1.5 py-0.5 rounded border font-mono-num tabular-nums ${
                              isFlagHeirloomActive
                                ? 'border-[#588F68] bg-[#163022] text-[#9CF2C1]'
                                : 'border-[#543D24] bg-[#140D07] text-[#F3CA67]'
                            }`}
                          >
                            {row.label} {row.value}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-[11px] text-[#DFD1BA] leading-relaxed">
                      {selectedFlag.heirloomFeatureDesc}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#43311E]/70 text-[10.5px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[#B7A489]">지정 전승 무장:</span>
                        {selectedFlag.heirloomHeroIds.map((hid) => {
                          const hTpl = HERO_TEMPLATES[hid];
                          const owned = Boolean(roster[hid]);
                          const here = flagWearerId === hid;
                          return (
                            <button
                              key={hid}
                              type="button"
                              onClick={() => inspectHero(hid)}
                              title={`${hTpl?.name ?? hid} 상세 정보`}
                              className={`px-1.5 py-0.5 rounded border font-semibold cursor-pointer hover:brightness-110 transition-all ${
                                here
                                  ? 'border-[#6AD19E] bg-[#1E3B29] text-[#9CF2C1]'
                                  : owned
                                  ? 'border-[#8D6E3E] bg-[#281C10] text-[#F5DC93]'
                                  : 'border-[#3E2E1D] bg-[#140E08] text-[#8D7A62]'
                              }`}
                            >
                              {hTpl?.name ?? hid}
                              {here ? ' (착용 중)' : owned ? ' (보유)' : ' (미보유)'}
                            </button>
                          );
                        })}
                      </div>
                      {quickAssignFlagHeirloomHero && (
                        <button
                          type="button"
                          onClick={() => handleAssignFlagClick(quickAssignFlagHeirloomHero.heroId)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#8E6D3B] bg-[#302010] hover:border-[#F3CA67] text-[10.5px] font-bold text-[#F7DC94] cursor-pointer whitespace-nowrap"
                        >
                          <Crown className="w-3 h-3 text-[#F3CA67]" />
                          <span>{quickAssignFlagHeirloomHero.name} 수여</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 1:1 Exclusive Flag Assignment Panel */}
                  <div
                    data-testid="flag-assignment-box"
                    className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>전장 군기 착용 장수 (1종 1인 · 중복 불가)</span>
                      </div>
                      {flagWearerTpl ? (
                        <button
                          type="button"
                          onClick={() => handleAssignFlagClick(undefined)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#6E3E39] bg-[#2B1715] hover:bg-[#3F201D] text-[10.5px] font-semibold text-[#F5ABA2] cursor-pointer whitespace-nowrap"
                        >
                          <UserX className="w-3 h-3" />
                          <span>{flagWearerTpl.name} 착용 해제</span>
                        </button>
                      ) : (
                        <span className="text-[10.5px] text-[#9F8C71]">현재 착용 장수 없음</span>
                      )}
                    </div>

                    {!selectedFlagState.unlocked ? (
                      <div className="rounded border border-dashed border-[#5B4227] bg-[#140D07] px-3 py-4 text-center text-xs text-[#A59277]">
                        군기를 먼저 해금하면 보유한 장수 중 1명에게 깃발을 수여할 수 있습니다.
                      </div>
                    ) : sortedFlagRosterHeroes.length === 0 ? (
                      <div className="rounded border border-dashed border-[#5B4227] bg-[#140D07] px-3 py-4 text-center text-xs text-[#A59277]">
                        보유 중인 장수가 없습니다.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5 max-h-[210px] overflow-y-auto pr-1 overscroll-contain">
                        {sortedFlagRosterHeroes.map((hero) => {
                          const tpl = HERO_TEMPLATES[hero.id];
                          const isHere = flagWearerId === hero.id;
                          const existingFlag = getHeroAssignedStrategicFlag(hero.id, strategicFlags);
                          const assignedElsewhere =
                            existingFlag && existingFlag.def.id !== selectedFlag.id
                              ? existingFlag.def
                              : null;
                          const isHeir = selectedFlag.heirloomHeroIds.includes(hero.id);

                          return (
                            <button
                              key={hero.id}
                              type="button"
                              data-testid={`assign-flag-hero-${hero.id}`}
                              onClick={() => handleAssignFlagClick(isHere ? undefined : hero.id)}
                              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border text-left transition-colors cursor-pointer ${
                                isHere
                                  ? 'border-[#6AD19E] bg-[#173021] text-[#E6FFF0]'
                                  : assignedElsewhere
                                  ? 'border-[#4D342C] bg-[#19110E] text-[#9D8878] hover:border-[#A45D4E]'
                                  : isHeir
                                  ? 'border-[#9C783B] bg-[#261B0E] hover:border-[#F3CA67] text-[#FAF0DC]'
                                  : 'border-[#4B3721] bg-[#140D07] hover:border-[#C2974B] text-[#E7DAC4]'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  role="button"
                                  tabIndex={0}
                                  title={`${tpl?.name ?? hero.id} 상세 정보`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    inspectHero(hero.id);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      inspectHero(hero.id);
                                    }
                                  }}
                                  className="w-7 h-7 rounded overflow-hidden border border-[#7A5B32]/80 hover:border-[#F3CA67] shrink-0 bg-[#120B06]"
                                >
                                  <SmartImg
                                    src={resolveHeroPortraitUrl(hero, { inventory, specialRegiments })}
                                    alt={tpl?.name ?? hero.id}
                                    className="w-full h-full object-cover"
                                    style={getPortraitImgStyle(
                                      resolveHeroPortraitUrl(hero, { inventory, specialRegiments }),
                                      'square'
                                    )}
                                  />
                                </span>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 text-xs font-bold">
                                    <span className="truncate">{tpl?.name ?? hero.id}</span>
                                    <span className="font-mono-num text-[10px] text-[#C8B290]">
                                      Lv.{hero.level}
                                    </span>
                                    {isHeir && <span className="text-[10px] text-[#F3CA67] font-bold">★전승</span>}
                                  </div>
                                  <div className="text-[10px] truncate text-[#B7A489]">
                                    {isHere
                                      ? '착용 중 (클릭 시 해제)'
                                      : assignedElsewhere
                                      ? `${assignedElsewhere.name} 착용 중 · 중복 불가`
                                      : isHeir
                                      ? `${selectedFlag.heirloomFeatureName} 발동`
                                      : '착용 가능 (오라·능력치 적용)'}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`text-[10px] font-bold shrink-0 px-1.5 py-0.5 rounded border ${
                                  isHere
                                    ? 'border-[#55B985] bg-[#1E442E] text-[#9FF2C5]'
                                    : assignedElsewhere
                                    ? 'border-[#6D413A] bg-[#281614] text-[#E69A8E]'
                                    : 'border-[#6D4D26] bg-[#24180D] text-[#F3CA67]'
                                }`}
                              >
                                {isHere ? '해제' : assignedElsewhere ? '중복불가' : '수여'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeFlagSubTab === 'FLAG_AURA' && (
              <div data-testid="panel-flag-aura" className="space-y-3">
                <div className="rounded border border-[#7A5B32] bg-[#1D130B] p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs @xl:text-sm font-bold text-[#F7DC94]">
                      <Flag className="w-4 h-4 text-[#F3CA67]" />
                      <span>
                        {selectedFlag.name} 전장 군진 오라 · 반경 {currentFlagBonuses.aura.radius}칸
                      </span>
                    </div>
                    <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded border border-[#55B985] bg-[#193424] text-[#87E6B0]">
                      아군 공·책 +{currentFlagBonuses.aura.atkPct}% · 피격 -{currentFlagBonuses.aura.dmgReducePct}%
                    </span>
                  </div>
                  <p className="text-xs text-[#DFD1BA]">{selectedFlag.auraSummary}</p>
                </div>

                <div className="grid grid-cols-1 @2xl:grid-cols-2 gap-3">
                  <div className="rounded border border-[#6B512B] bg-[#1A1109] p-3 space-y-2.5">
                    <div className="font-bold text-xs @xl:text-sm text-[#F7DC94]">
                      [고유 군령 스킬] · {selectedFlag.name}
                    </div>
                    {selectedFlag.grantedSkillIds?.map((sid) => {
                      const sk = SKILLS[sid];
                      if (!sk) return null;
                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => inspectSkill(sid, selectedFlagState.level, flagWearerId)}
                          className="w-full text-left rounded border border-[#6C502B] bg-[#130D07] hover:border-[#F3CA67] px-2.5 py-2 space-y-1 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-[#F3CA67]">{sk.name}</span>
                            <span className="text-[10.5px] text-[#C89CF2]">
                              {sk.isPassive ? '패시브' : `SP ${sk.spCost}`}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#DFD1BA]">{sk.scalingDetail}</p>
                        </button>
                      );
                    })}
                    {selectedFlag.skillEffects && (
                      <div className="space-y-1.5">
                        {selectedFlag.skillEffects.map((row) => (
                          <div key={row.label} className="rounded border border-[#3E2D1B] bg-[#140E08] px-2.5 py-2 text-[11px]">
                            <div className="font-bold text-[#F3CA67]">{row.label}</div>
                            <div className="text-[#DFD1BA] mt-0.5">{row.text}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded border border-[#6B512B] bg-[#1A1109] p-3 space-y-2.5">
                    <div className="font-bold text-xs @xl:text-sm text-[#F7DC94]">
                      [{selectedFlag.name} 단계 및 만렙(Lv.10) 효과]
                    </div>
                    <div className="space-y-1.5">
                      {(selectedFlag.maxLevelTrainingEffects ?? []).map((txt, idx) => (
                        <div
                          key={idx}
                          className={`rounded border px-3 py-2 text-[11px] ${
                            selectedFlagState.unlocked && selectedFlagState.level >= MAX_FLAG_LEVEL
                              ? 'border-[#588F68] bg-[#132219] text-[#C8F7DB]'
                              : 'border-[#3E2D1B] bg-[#140E08] text-[#DFD1BA]'
                          }`}
                        >
                          {txt}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
      {/* [병종] 내부 서브 탭: 일반 (18개 병종) | 특수 (황건적의 난 병종 · 명장 전용 증표 6종 · 탈리스만 3종) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#5B4227]">
        <div
          role="tablist"
          aria-label="병종 일반 및 특수 전환"
          className="inline-flex items-center gap-1.5 p-1 rounded-lg border border-[#6E512B] bg-[#120B06]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={troopScope === 'NORMAL'}
            data-testid="troop-scope-normal"
            onClick={() => setTroopScope('NORMAL')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
              troopScope === 'NORMAL'
                ? 'bg-gradient-to-b from-[#8A561E] to-[#59340F] border border-[#F3CA67] text-[#FFF4CF] shadow'
                : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-[#F3CA67]" />
            <span>일반</span>
            <span className="font-mono-num text-[10px] opacity-85 tabular-nums">
              ({totalRegimentsCount}병종)
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={troopScope === 'SPECIAL'}
            data-testid="troop-scope-special"
            onClick={() => setTroopScope('SPECIAL')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
              troopScope === 'SPECIAL'
                ? 'bg-gradient-to-b from-[#8A3B1E] to-[#591F0F] border border-[#F5C451] text-[#FFF4CF] shadow'
                : 'text-[#BFA988] hover:text-[#F5C451] border border-transparent'
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-[#F5C451]" />
            <span>특수</span>
            <span className="font-mono-num text-[10px] opacity-85 tabular-nums">
              (장량·천기·청련·화극군 · 증표 6)
            </span>
          </button>
        </div>

        <span className="text-[11px] text-[#C8B290]">
          {troopScope === 'NORMAL'
            ? `삼국지 ${SPECIAL_REGIMENTS.length}대 명문 특수 병종을 조건부 해금·훈련·전담 배속합니다.`
            : `명장 전용 특수 병종(장량 태평 명장군 · 봉효 천기군 · 청련비창군 · 여준 화극 명장군) · 명장 증표(6종)를 관리합니다. (탈리스만은 상단 [탈리스만 UI] 탭으로 이동)`}
        </span>
      </div>

      {troopScope === 'SPECIAL' ? (
        (() => {
          const ytReg = YELLOW_TURBAN_REGIMENT;
          const ytState = getSpecialRegimentState(ytReg.id, specialRegiments);
          const ytAssignedId = ytState.unlocked ? ytState.assignedHeroId : undefined;
          const ytAssignedTpl = ytAssignedId ? HERO_TEMPLATES[ytAssignedId] : undefined;
          const ytHeirloomActive = isSpecialRegimentHeirloomHero(ytReg.id, ytAssignedId);
          const ytBonuses = getSpecialRegimentBonusesForLevel(ytReg.id, ytState.level, ytHeirloomActive);
          const ytBonusRows = formatRegimentStats(ytBonuses.totals);
          const ytTrainGold = ytReg.trainGold ?? 185;
          const ytLvUpSteps = Math.max(1, Math.ceil((100 - ytState.progress) / 25));

          const gjReg = GUOJIA_ORACLE_REGIMENT;
          const gjState = getSpecialRegimentState(gjReg.id, specialRegiments);
          const gjAssignedId = gjState.unlocked ? gjState.assignedHeroId : undefined;
          const gjAssignedTpl = gjAssignedId ? HERO_TEMPLATES[gjAssignedId] : undefined;
          const gjHeirloomActive = isSpecialRegimentHeirloomHero(gjReg.id, gjAssignedId);
          const gjBonuses = getSpecialRegimentBonusesForLevel(gjReg.id, gjState.level, gjHeirloomActive);
          const gjBonusRows = formatRegimentStats(gjBonuses.totals);
          const gjTrainGold = gjReg.trainGold ?? 195;
          const gjLvUpSteps = Math.max(1, Math.ceil((100 - gjState.progress) / 25));

          const syReg = SUYEONHWA_LOTUS_REGIMENT;
          const syState = getSpecialRegimentState(syReg.id, specialRegiments);
          const syAssignedId = syState.unlocked ? syState.assignedHeroId : undefined;
          const syAssignedTpl = syAssignedId ? HERO_TEMPLATES[syAssignedId] : undefined;
          const syHeirloomActive = isSpecialRegimentHeirloomHero(syReg.id, syAssignedId);
          const syBonuses = getSpecialRegimentBonusesForLevel(syReg.id, syState.level, syHeirloomActive);
          const syBonusRows = formatRegimentStats(syBonuses.totals);
          const syTrainGold = syReg.trainGold ?? 195;
          const syLvUpSteps = Math.max(1, Math.ceil((100 - syState.progress) / 25));

          const normEmblems = normalizeMasterEmblemsState(masterEmblems);
          const selectedEmblemDef =
            MASTER_EMBLEM_MAP[selectedEmblemId as keyof typeof MASTER_EMBLEM_MAP] ??
            MASTER_EMBLEMS[0];
          const selectedEmblemState = normEmblems[selectedEmblemDef.id] ?? {
            unlocked: false,
            level: 1,
          };
          const emblemUpgradeGold =
            selectedEmblemDef.upgradeGoldBase + (selectedEmblemState.level - 1) * 90;
          const emblemBonuses = getMasterEmblemBonusesForLevel(
            selectedEmblemDef.id,
            selectedEmblemState.level
          );
          // uses memoized ownedMasterHeroes and nonMasterHeroesPreview

          return (
            <div data-testid="troop-special-panel" className="space-y-4">
              {/* 1. 장량 명장 병종 (장량 태평 명장군) */}
              <section
                data-testid="yellow-turban-special-regiment"
                className="rounded-lg border-2 border-[#A47D3B] bg-gradient-to-br from-[#23190C] via-[#181108] to-[#120C06] p-3 @xl:p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#5B4227]">
                  <div className="flex items-center gap-2">
                    <Crown className="w-4 h-4 text-[#F5C451]" />
                    <h3 className="font-display text-sm @xl:text-base font-bold text-[#FFE49A]">
                      장량 명장 병종 · {ytReg.name} ({ytReg.hanja})
                    </h3>
                    <span className="px-2 py-0.5 rounded border border-[#7E6130] bg-[#2B1F0F] text-[10.5px] font-mono-num text-[#F5C451]">
                      Lv.{ytState.level} / {MAX_REGIMENT_LEVEL}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {ytState.level >= MAX_REGIMENT_LEVEL && ytState.progress >= 100 ? (
                      <span className="px-3 py-1 rounded border border-[#55B985] bg-[#163022] text-[#87E6B0] font-bold">
                        정예 훈련 완수
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            if (gold < ytTrainGold) {
                              setSpecialRegFeedback({
                                text: `장량 태평 명장군 훈련에는 은화 ${ytTrainGold.toLocaleString()}가 필요합니다.`,
                                tone: 'WARN',
                              });
                              return;
                            }
                            const ok = onTrainRegiment?.(ytReg.id, ytTrainGold, 1) ?? false;
                            if (ok) {
                              setSpecialRegFeedback({
                                text: `${ytReg.name} 훈련 완료 (+25%)`,
                                tone: 'INFO',
                              });
                            }
                          }}
                          className="px-3 py-1.5 rounded bg-gradient-to-b from-[#9E531E] to-[#6B330F] hover:brightness-110 border border-[#F3CA67]/80 text-[#FFF2CE] font-bold cursor-pointer"
                        >
                          훈련 +25% (은화 {ytTrainGold})
                        </button>
                        {ytLvUpSteps > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const need = ytTrainGold * ytLvUpSteps;
                              if (gold < need) {
                                setSpecialRegFeedback({
                                  text: `일괄 훈련에는 은화 ${need.toLocaleString()}가 필요합니다.`,
                                  tone: 'WARN',
                                });
                                return;
                              }
                              const ok = onTrainRegiment?.(ytReg.id, ytTrainGold, ytLvUpSteps) ?? false;
                              if (ok) {
                                setSpecialRegFeedback({
                                  text: `${ytReg.name} +1레벨 일괄 훈련 완료!`,
                                  tone: 'INFO',
                                });
                              }
                            }}
                            className="px-3 py-1.5 rounded border border-[#D4A853] bg-[#362411] hover:brightness-110 text-[#FFE8A6] font-bold cursor-pointer"
                          >
                            +1레벨 (은화 {(ytTrainGold * ytLvUpSteps).toLocaleString()})
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {specialRegFeedback && (
                  <div
                    className={`px-3 py-1.5 rounded border text-xs font-semibold ${
                      specialRegFeedback.tone === 'WARN'
                        ? 'border-[#96493E] bg-[#261412] text-[#F2A69A]'
                        : 'border-[#4D8A65] bg-[#13261A] text-[#8AE8B8]'
                    }`}
                  >
                    {specialRegFeedback.text}
                  </div>
                )}

                <div className="grid grid-cols-1 @xl:grid-cols-[240px_1fr] gap-3">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => inspectRegiment(ytReg.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        inspectRegiment(ytReg.id);
                      }
                    }}
                    title={`${ytReg.name} 상세 정보`}
                    className="relative rounded-lg overflow-hidden border-2 border-[#A47D3B] hover:border-[#F5C451] bg-[#140E08] aspect-[3/4] max-w-[260px] mx-auto @xl:max-w-none @xl:aspect-auto w-full min-h-[250px] flex flex-col justify-between cursor-pointer transition-colors"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(245,196,81,0.16)_0%,rgba(20,14,8,0.65)_75%,#0E0905_100%)] @xl:hidden"
                    />
                    <SmartImg
                      src={ytReg.imageUrl}
                      alt={ytReg.name}
                      className="absolute inset-0 w-full h-full object-contain @xl:object-cover @xl:object-top"
                    />
                    <div className="relative z-10 m-2 px-2 py-1 rounded bg-[#140D07]/85 border border-[#8E6D3B] flex items-center justify-between text-xs font-bold text-[#F5DC93]">
                      <span>황건 특수 편제</span>
                      <span className="font-mono-num">진도 {ytState.progress}%</span>
                    </div>
                    <div className="relative z-10 mt-auto p-2.5 bg-gradient-to-t from-[#120C07] via-[#120C07]/90 to-transparent text-center">
                      <div className="text-xs font-bold text-[#FFE28F]">
                        {ytAssignedTpl && ytAssignedId ? (
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              inspectHero(ytAssignedId);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                inspectHero(ytAssignedId);
                              }
                            }}
                            className="hover:underline cursor-pointer"
                          >
                            {`${ytHeirloomActive ? '★전승 지휘' : '전담 지휘'} · ${ytAssignedTpl.name}`}
                          </span>
                        ) : (
                          '미배속 (지휘 장수 선택 가능)'
                        )}
                      </div>
                      <div className="text-[11px] text-[#D2BF9A] mt-0.5">{ytReg.suitability}</div>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <p className="text-[#E6DAC4] leading-relaxed">{ytReg.description}</p>
                    <div className="p-2.5 rounded border border-[#5C4527] bg-[#18110A] space-y-1">
                      <div className="font-bold text-[#F5C451]">
                        {ytReg.heirloomFeatureName} ({ytHeirloomActive ? '전승 각성 발동 중' : '공용 지휘 가능'})
                      </div>
                      <p className="text-[11px] text-[#D8C8AA] leading-relaxed">
                        {ytReg.heirloomFeatureDesc}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {ytBonusRows.map((r) => (
                          <span
                            key={r.label}
                            className="px-2 py-0.5 rounded border border-[#5D4529] bg-[#120C07] font-mono-num text-[11px] text-[#8AE8B8]"
                          >
                            {r.label} {r.value}
                          </span>
                        ))}
                      </div>
                    </div>

                    {ytReg.grantedSkillIds && (
                      <div className="grid grid-cols-1 @md:grid-cols-3 gap-1.5">
                        {ytReg.grantedSkillIds.map((sid) => {
                          const sk = SKILLS[sid];
                          if (!sk) return null;
                          return (
                            <button
                              key={sid}
                              type="button"
                              onClick={() => inspectSkill(sid, ytState.level, ytAssignedId)}
                              className="p-2 rounded border border-[#614829] hover:border-[#F5C451] bg-[#140E08] text-left space-y-0.5 cursor-pointer transition-colors"
                            >
                              <div className="flex items-center justify-between font-bold text-[11px]">
                                <span className="text-[#F5C451]">{sk.name}</span>
                                <span className="text-[#C89CF2]">
                                  {sk.isPassive ? '패시브' : `SP ${sk.spCost}`}
                                </span>
                              </div>
                              <p className="text-[10px] text-[#C8B79E] leading-snug">
                                {sk.scalingDetail}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* 배속 장수 선택 */}
                    <div className="p-2.5 rounded border border-[#543D24] bg-[#18110A] space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#F3CA67]">
                          전담 지휘 장수 배속 (장량 전승 추천)
                        </span>
                        {ytAssignedTpl && (
                          <button
                            type="button"
                            onClick={() => {
                              const res = onAssignRegiment?.(ytReg.id, undefined);
                              if (res?.ok) {
                                setSpecialRegFeedback({
                                  text: `${ytReg.name} 지휘 배속을 해제했습니다.`,
                                  tone: 'INFO',
                                });
                              }
                            }}
                            className="px-2 py-0.5 rounded border border-[#73423C] bg-[#2B1715] text-[10.5px] font-bold text-[#F5ABA2] cursor-pointer"
                          >
                            {ytAssignedTpl.name} 배속 해제
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 @md:grid-cols-4 gap-1.5 max-h-[120px] overflow-y-auto pr-1">
                        {ytSortedRosterHeroes.map((hero) => {
                            const hTpl = HERO_TEMPLATES[hero.id];
                            if (!hTpl) return null;
                            const isHere = ytAssignedId === hero.id;
                            const isZL = hero.id === 'zhangliang';
                            return (
                              <button
                                key={hero.id}
                                type="button"
                                data-testid={`assign-yt-${hero.id}`}
                                onClick={() => {
                                  const res = onAssignRegiment?.(ytReg.id, isHere ? undefined : hero.id);
                                  if (!res) return;
                                  setSpecialRegFeedback({
                                    text: res.ok
                                      ? isHere
                                        ? `${ytReg.name} 배속 해제`
                                        : `${hTpl.name}에게 ${ytReg.name} 배속 완료!`
                                      : res.reason ?? '배속할 수 없습니다.',
                                    tone: res.ok ? 'INFO' : 'WARN',
                                  });
                                }}
                                className={`px-2 py-1.5 rounded border text-left text-xs font-bold cursor-pointer flex items-center justify-between gap-1 ${
                                  isHere
                                    ? 'border-[#6AD19E] bg-[#173021] text-[#E6FFF0]'
                                    : isZL
                                    ? 'border-[#F5C451] bg-[#2D200E] text-[#FFE8A6]'
                                    : 'border-[#4B3721] bg-[#140D07] text-[#DFD1BA] hover:border-[#A47D3B]'
                                }`}
                              >
                                <span className="flex items-center gap-1.5 min-w-0">
                                  <span
                                    role="button"
                                    tabIndex={0}
                                    title={`${hTpl.name} 상세 정보`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      inspectHero(hero.id);
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        inspectHero(hero.id);
                                      }
                                    }}
                                    className="w-5 h-5 rounded overflow-hidden border border-[#7A5B32]/80 hover:border-[#F5C451] shrink-0 bg-[#120B06]"
                                  >
                                    <SmartImg
                                      src={resolveHeroPortraitUrl(hero, { inventory, specialRegiments })}
                                      alt={hTpl.name}
                                      className="w-full h-full object-cover"
                                      style={getPortraitImgStyle(
                                        resolveHeroPortraitUrl(hero, { inventory, specialRegiments }),
                                        'square'
                                      )}
                                    />
                                  </span>
                                  <span className="truncate">
                                    {hTpl.name}
                                    {isZL ? ' ★' : ''}
                                  </span>
                                </span>
                                <span className="text-[11px] shrink-0">
                                  {isHere ? '해제' : '배속'}
                                </span>
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 1-B. 곽가 명장 전용 특수 병종 (봉효 천기군) */}
              <section
                data-testid="guojia-special-regiment"
                className="rounded-lg border-2 border-[#4B8DB5] bg-gradient-to-br from-[#0F1E2B] via-[#0B151F] to-[#080F16] p-3 @xl:p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#294A63]">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#7DD3FC]" />
                    <h3 className="font-display text-sm @xl:text-base font-bold text-[#CBEBFF]">
                      곽가 명장 전용 병종 · {gjReg.name} ({gjReg.hanja})
                    </h3>
                    <span className="px-2 py-0.5 rounded border border-[#3E7296] bg-[#122638] text-[10.5px] font-mono-num text-[#7DD3FC]">
                      Lv.{gjState.level} / {MAX_REGIMENT_LEVEL}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {gjState.level >= MAX_REGIMENT_LEVEL && gjState.progress >= 100 ? (
                      <span className="px-3 py-1 rounded border border-[#55B985] bg-[#163022] text-[#87E6B0] font-bold">
                        정예 훈련 완수
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            if (gold < gjTrainGold) {
                              setSpecialRegFeedback({
                                text: `${gjReg.name} 훈련에는 은화 ${gjTrainGold.toLocaleString()}가 필요합니다.`,
                                tone: 'WARN',
                              });
                              return;
                            }
                            const ok = onTrainRegiment?.(gjReg.id, gjTrainGold, 1) ?? false;
                            if (ok) {
                              setSpecialRegFeedback({
                                text: `${gjReg.name} 훈련 완료 (+25%)`,
                                tone: 'INFO',
                              });
                            }
                          }}
                          className="px-3 py-1.5 rounded bg-gradient-to-b from-[#246A99] to-[#174666] hover:brightness-110 border border-[#7DD3FC]/80 text-[#EBF7FF] font-bold cursor-pointer"
                        >
                          훈련 +25% (은화 {gjTrainGold})
                        </button>
                        {gjLvUpSteps > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const need = gjTrainGold * gjLvUpSteps;
                              if (gold < need) {
                                setSpecialRegFeedback({
                                  text: `일괄 훈련에는 은화 ${need.toLocaleString()}가 필요합니다.`,
                                  tone: 'WARN',
                                });
                                return;
                              }
                              const ok = onTrainRegiment?.(gjReg.id, gjTrainGold, gjLvUpSteps) ?? false;
                              if (ok) {
                                setSpecialRegFeedback({
                                  text: `${gjReg.name} +1레벨 일괄 훈련 완료!`,
                                  tone: 'INFO',
                                });
                              }
                            }}
                            className="px-3 py-1.5 rounded border border-[#6EB4F2] bg-[#13293D] hover:brightness-110 text-[#CBEBFF] font-bold cursor-pointer"
                          >
                            +1레벨 (은화 {(gjTrainGold * gjLvUpSteps).toLocaleString()})
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 @xl:grid-cols-[240px_1fr] gap-3">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => inspectRegiment(gjReg.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        inspectRegiment(gjReg.id);
                      }
                    }}
                    title={`${gjReg.name} 상세 정보`}
                    className="relative rounded-lg overflow-hidden border-2 border-[#4B8DB5] hover:border-[#7DD3FC] bg-[#0B151F] aspect-[3/4] max-w-[260px] mx-auto @xl:max-w-none @xl:aspect-auto w-full min-h-[250px] flex flex-col justify-between cursor-pointer transition-colors"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(125,211,252,0.16)_0%,rgba(11,21,31,0.65)_75%,#070D14_100%)] @xl:hidden"
                    />
                    <SmartImg
                      src={gjReg.imageUrl}
                      alt={gjReg.name}
                      className="absolute inset-0 w-full h-full object-contain @xl:object-cover @xl:object-top"
                    />
                    <div className="relative z-10 m-2 px-2 py-1 rounded bg-[#0A131C]/85 border border-[#4B8DB5] flex items-center justify-between text-xs font-bold text-[#CBEBFF]">
                      <span>위 · 천기 모사</span>
                      <span className="font-mono-num">진도 {gjState.progress}%</span>
                    </div>
                    <div className="relative z-10 mt-auto p-2.5 bg-gradient-to-t from-[#080F16] via-[#080F16]/90 to-transparent text-center">
                      <div className="text-xs font-bold text-[#7DD3FC]">
                        {gjAssignedTpl && gjAssignedId ? (
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              inspectHero(gjAssignedId);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                inspectHero(gjAssignedId);
                              }
                            }}
                            className="hover:underline cursor-pointer"
                          >
                            {`${gjHeirloomActive ? '★전승 지휘' : '전담 지휘'} · ${gjAssignedTpl.name}`}
                          </span>
                        ) : (
                          '미배속 (지휘 장수 선택 가능)'
                        )}
                      </div>
                      <div className="text-[11px] text-[#B8D7EA] mt-0.5">{gjReg.suitability}</div>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <p className="text-[#DDEBF5] leading-relaxed">{gjReg.description}</p>
                    <div className="p-2.5 rounded border border-[#345E7D] bg-[#0D1A26] space-y-1">
                      <div className="font-bold text-[#7DD3FC]">
                        {gjReg.heirloomFeatureName} ({gjHeirloomActive ? '곽가 전승 각성 발동 중' : '곽가 배속 시 전승 개방'})
                      </div>
                      <p className="text-[11px] text-[#C8DFEE] leading-relaxed">
                        {gjReg.heirloomFeatureDesc}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {gjBonusRows.map((r) => (
                          <span
                            key={r.label}
                            className="px-2 py-0.5 rounded border border-[#355A75] bg-[#0A141E] font-mono-num text-[11px] text-[#8AE8B8]"
                          >
                            {r.label} {r.value}
                          </span>
                        ))}
                      </div>
                    </div>

                    {gjReg.grantedSkillIds && (
                      <div className="grid grid-cols-1 @md:grid-cols-3 gap-1.5">
                        {gjReg.grantedSkillIds.map((sid) => {
                          const sk = SKILLS[sid];
                          if (!sk) return null;
                          return (
                            <button
                              key={sid}
                              type="button"
                              onClick={() => inspectSkill(sid, gjState.level, gjAssignedId)}
                              className="p-2 rounded border border-[#345A78] hover:border-[#7DD3FC] bg-[#0B1621] text-left space-y-0.5 cursor-pointer transition-colors"
                            >
                              <div className="flex items-center justify-between font-bold text-[11px]">
                                <span className="text-[#7DD3FC]">{sk.name}</span>
                                <span className="text-[#C89CF2]">
                                  {sk.isPassive ? '패시브' : `SP ${sk.spCost}`}
                                </span>
                              </div>
                              <p className="text-[10px] text-[#B8CEDF] leading-snug">
                                {sk.scalingDetail}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* 곽가 젊은 시절 회춘 비전 조건 패널 */}
                    {(() => {
                      const guojiaHero = roster.guojia;
                      const rejuvStatus = evaluateGuojiaRegimentRejuvenation(
                        guojiaHero ?? 'guojia',
                        inventory,
                        specialRegiments
                      );
                      const relicTpl = ITEM_TEMPLATES[GUOJIA_REJUVENATION_ITEM_ID];
                      const ownedRelicInst = inventory.find(
                        (i) => i.templateId === GUOJIA_REJUVENATION_ITEM_ID
                      );
                      const guojiaPortrait = guojiaHero
                        ? resolveHeroPortraitUrl(guojiaHero, {
                            inventory,
                            specialRegiments,
                            fallbackUrl: HERO_TEMPLATES.guojia?.portraitUrl,
                          })
                        : HERO_TEMPLATES.guojia?.portraitUrl;
                      return (
                        <div
                          data-testid="guojia-rejuvenation-box"
                          className={`p-2.5 rounded-lg border space-y-2 ${
                            rejuvStatus.active
                              ? 'border-[#38BDF8] bg-gradient-to-r from-[#0E263A] via-[#102033] to-[#1A1A36]'
                              : 'border-[#3A5A78] bg-[#0B1722]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => inspectHero('guojia')}
                                title="곽가 상세 정보"
                                className="w-10 h-10 rounded-md overflow-hidden border border-[#7DD3FC]/80 hover:border-[#E0F2FE] shrink-0 cursor-pointer"
                              >
                                <SmartImg
                                  src={rejuvStatus.active ? GUOJIA_REJUVENATED_PORTRAIT_URL : guojiaPortrait}
                                  alt="곽가 초상화"
                                  className="w-full h-full object-cover"
                                  style={getPortraitImgStyle(
                                    rejuvStatus.active ? GUOJIA_REJUVENATED_PORTRAIT_URL : guojiaPortrait,
                                    'square'
                                  )}
                                />
                              </button>
                              <div>
                                <div className="text-xs font-extrabold text-[#BAE6FD] flex items-center gap-1.5">
                                  <span>회춘 비전 · 소년 천재 모사 각성</span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                      rejuvStatus.active
                                        ? 'bg-[#164E63] border border-[#38BDF8] text-[#7DD3FC]'
                                        : 'bg-[#1B2634] border border-[#3E556B] text-[#9EB7CE]'
                                    }`}
                                  >
                                    {rejuvStatus.active ? '회춘 발동 중' : '조건 미충족'}
                                  </span>
                                </div>
                                <p className="text-[10.5px] text-[#B8D7EA]">
                                  곽가에게 [봉효 천기군] 배속 + 서적 [{relicTpl?.name ?? '회춘천기비록'}] 장착 시 젊은 시절 초상화로 자동 변경되고 책략 +15% · 치명 +8% · 이동 +1 · 개전 SP +12 · 천기예단 피해 +15%가 발동합니다.
                                </p>
                              </div>
                            </div>

                            {guojiaHero &&
                              ownedRelicInst &&
                              !rejuvStatus.hasEquippedRelic &&
                              onEquipItem && (
                                <button
                                  type="button"
                                  data-testid="equip-guojia-relic-btn"
                                  onClick={() => {
                                    onEquipItem('guojia', 'BOOK', ownedRelicInst.instanceId);
                                    setSpecialRegFeedback({
                                      text: `${relicTpl?.name ?? '회춘천기비록'}을(를) 곽가에게 즉시 장착했습니다!`,
                                      tone: 'INFO',
                                    });
                                  }}
                                  className="px-2.5 py-1 rounded border border-[#7DD3FC] bg-[#164E63] hover:bg-[#1E6782] text-[10.5px] font-extrabold text-[#E0F2FE] cursor-pointer shrink-0"
                                >
                                  회춘천기비록 즉시 장착
                                </button>
                              )}
                          </div>

                          <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5 text-[10.5px]">
                            <div
                              className={`px-2 py-1 rounded border flex items-center justify-between ${
                                rejuvStatus.hasRegiment
                                  ? 'border-[#4CA97E] bg-[#13291F] text-[#86EFAC]'
                                  : 'border-[#334A61] bg-[#0D1620] text-[#9BB2C7]'
                              }`}
                            >
                              <span>조건 1 · 봉효 천기군 곽가 배속</span>
                              <span className="font-bold">
                                {rejuvStatus.hasRegiment ? '달성' : '미배속'}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                inspectItem(
                                  GUOJIA_REJUVENATION_ITEM_ID,
                                  ownedRelicInst,
                                  roster.guojia ? 'guojia' : undefined
                                )
                              }
                              title="회춘천기비록 상세 정보"
                              className={`px-2 py-1 rounded border flex items-center justify-between cursor-pointer hover:brightness-110 transition-all text-left ${
                                rejuvStatus.hasEquippedRelic
                                  ? 'border-[#4CA97E] bg-[#13291F] text-[#86EFAC]'
                                  : 'border-[#334A61] bg-[#0D1620] text-[#9BB2C7]'
                              }`}
                            >
                              <span>조건 2 · 서적 [{relicTpl?.name ?? '회춘천기비록'}] 장착</span>
                              <span className="font-bold">
                                {rejuvStatus.hasEquippedRelic
                                  ? '장착됨'
                                  : rejuvStatus.ownsRelicInInventory
                                  ? '보유 (미장착)'
                                  : '상점/치소에서 획득'}
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })()}

                    <div className="p-2.5 rounded border border-[#2F526D] bg-[#0D1A26] space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#9ED2FF]">
                          전담 지휘 장수 배속 (곽가 전승 전용 추천)
                        </span>
                        {gjAssignedTpl && (
                          <button
                            type="button"
                            onClick={() => {
                              const res = onAssignRegiment?.(gjReg.id, undefined);
                              if (res?.ok) {
                                setSpecialRegFeedback({
                                  text: `${gjReg.name} 지휘 배속을 해제했습니다.`,
                                  tone: 'INFO',
                                });
                              }
                            }}
                            className="px-2 py-0.5 rounded border border-[#73423C] bg-[#2B1715] text-[10.5px] font-bold text-[#F5ABA2] cursor-pointer"
                          >
                            {gjAssignedTpl.name} 배속 해제
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 @md:grid-cols-4 gap-1.5 max-h-[120px] overflow-y-auto pr-1">
                        {gjSortedRosterHeroes.map((hero) => {
                          const hTpl = HERO_TEMPLATES[hero.id];
                          if (!hTpl) return null;
                          const isHere = gjAssignedId === hero.id;
                          const isGJ = hero.id === 'guojia';
                          return (
                            <button
                              key={hero.id}
                              type="button"
                              data-testid={`assign-gj-${hero.id}`}
                              onClick={() => {
                                const res = onAssignRegiment?.(gjReg.id, isHere ? undefined : hero.id);
                                if (!res) return;
                                setSpecialRegFeedback({
                                  text: res.ok
                                    ? isHere
                                      ? `${gjReg.name} 배속 해제`
                                      : `${hTpl.name}에게 ${gjReg.name} 배속 완료!`
                                    : res.reason ?? '배속할 수 없습니다.',
                                  tone: res.ok ? 'INFO' : 'WARN',
                                });
                              }}
                              className={`px-2 py-1.5 rounded border text-left text-xs font-bold cursor-pointer flex items-center justify-between gap-1 ${
                                isHere
                                  ? 'border-[#6AD19E] bg-[#173021] text-[#E6FFF0]'
                                  : isGJ
                                  ? 'border-[#7DD3FC] bg-[#142D42] text-[#E0F4FF]'
                                  : 'border-[#2E4D66] bg-[#0B151F] text-[#D2E2EE] hover:border-[#6EB4F2]'
                              }`}
                            >
                              <span className="flex items-center gap-1.5 min-w-0">
                                <span
                                  role="button"
                                  tabIndex={0}
                                  title={`${hTpl.name} 상세 정보`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    inspectHero(hero.id);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      inspectHero(hero.id);
                                    }
                                  }}
                                  className="w-5 h-5 rounded overflow-hidden border border-[#4B8DB5]/80 hover:border-[#7DD3FC] shrink-0 bg-[#0B151F]"
                                >
                                  <SmartImg
                                    src={resolveHeroPortraitUrl(hero, { inventory, specialRegiments })}
                                    alt={hTpl.name}
                                    className="w-full h-full object-cover"
                                    style={getPortraitImgStyle(
                                      resolveHeroPortraitUrl(hero, { inventory, specialRegiments }),
                                      'square'
                                    )}
                                  />
                                </span>
                                <span className="truncate">
                                  {hTpl.name}
                                  {isGJ ? ' ★' : ''}
                                </span>
                              </span>
                              <span className="text-[11px] shrink-0">
                                {isHere ? '해제' : '배속'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 1-C. 소연화 명장 전용 특수 병종 (청련비창군) */}
              <section
                data-testid="suyeonhwa-special-regiment"
                className="rounded-lg border-2 border-[#E06A6A] bg-gradient-to-br from-[#2B1115] via-[#1C0C0F] to-[#12080A] p-3 @xl:p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#6E2C36]">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FCA5A5]" />
                    <h3 className="font-display text-sm @xl:text-base font-bold text-[#FFE2E2]">
                      소연화 명장 전용 병종 · {syReg.name} ({syReg.hanja})
                    </h3>
                    <span className="px-2 py-0.5 rounded border border-[#9E424F] bg-[#36151B] text-[10.5px] font-mono-num text-[#FCA5A5]">
                      Lv.{syState.level} / {MAX_REGIMENT_LEVEL}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {syState.level >= MAX_REGIMENT_LEVEL && syState.progress >= 100 ? (
                      <span className="px-3 py-1 rounded border border-[#55B985] bg-[#163022] text-[#87E6B0] font-bold">
                        정예 훈련 완수
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            if (gold < syTrainGold) {
                              setSpecialRegFeedback({
                                text: `${syReg.name} 훈련에는 은화 ${syTrainGold.toLocaleString()}가 필요합니다.`,
                                tone: 'WARN',
                              });
                              return;
                            }
                            const ok = onTrainRegiment?.(syReg.id, syTrainGold, 1) ?? false;
                            if (ok) {
                              setSpecialRegFeedback({
                                text: `${syReg.name} 훈련 완료 (+25%)`,
                                tone: 'INFO',
                              });
                            }
                          }}
                          className="px-3 py-1.5 rounded bg-gradient-to-b from-[#A83848] to-[#72202C] hover:brightness-110 border border-[#FCA5A5]/80 text-[#FFF0F0] font-bold cursor-pointer"
                        >
                          훈련 +25% (은화 {syTrainGold})
                        </button>
                        {syLvUpSteps > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const need = syTrainGold * syLvUpSteps;
                              if (gold < need) {
                                setSpecialRegFeedback({
                                  text: `일괄 훈련에는 은화 ${need.toLocaleString()}가 필요합니다.`,
                                  tone: 'WARN',
                                });
                                return;
                              }
                              const ok = onTrainRegiment?.(syReg.id, syTrainGold, syLvUpSteps) ?? false;
                              if (ok) {
                                setSpecialRegFeedback({
                                  text: `${syReg.name} +1레벨 일괄 훈련 완료!`,
                                  tone: 'INFO',
                                });
                              }
                            }}
                            className="px-3 py-1.5 rounded border border-[#FCA5A5] bg-[#36151B] hover:brightness-110 text-[#FFE2E2] font-bold cursor-pointer"
                          >
                            +1레벨 (은화 {(syTrainGold * syLvUpSteps).toLocaleString()})
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 @xl:grid-cols-[240px_1fr] gap-3">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => inspectRegiment(syReg.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        inspectRegiment(syReg.id);
                      }
                    }}
                    title={`${syReg.name} 상세 정보`}
                    className="relative rounded-lg overflow-hidden border-2 border-[#E06A6A] hover:border-[#FCA5A5] bg-[#1A0B0E] aspect-[3/4] max-w-[260px] mx-auto @xl:max-w-none @xl:aspect-auto w-full min-h-[250px] flex flex-col justify-between cursor-pointer transition-colors"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(252,165,165,0.16)_0%,rgba(26,11,14,0.65)_75%,#100709_100%)] @xl:hidden"
                    />
                    <SmartImg
                      src={syReg.imageUrl}
                      alt={syReg.name}
                      className="absolute inset-0 w-full h-full object-contain @xl:object-cover @xl:object-top"
                    />
                    <div className="relative z-10 m-2 px-2 py-1 rounded bg-[#1A0A0D]/85 border border-[#E06A6A] flex items-center justify-between text-xs font-bold text-[#FFE2E2]">
                      <span>오 · 청련 비창</span>
                      <span className="font-mono-num">진도 {syState.progress}%</span>
                    </div>
                    <div className="relative z-10 mt-auto p-2.5 bg-gradient-to-t from-[#120709] via-[#120709]/90 to-transparent text-center">
                      <div className="text-xs font-bold text-[#FCA5A5]">
                        {syAssignedTpl && syAssignedId ? (
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              inspectHero(syAssignedId);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                inspectHero(syAssignedId);
                              }
                            }}
                            className="hover:underline cursor-pointer"
                          >
                            {`${syHeirloomActive ? '★전승 지휘' : '전담 지휘'} · ${syAssignedTpl.name}`}
                          </span>
                        ) : (
                          '미배속 (소연화 전용)'
                        )}
                      </div>
                      <div className="text-[11px] text-[#F5C5C5] mt-0.5">{syReg.suitability}</div>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <p className="text-[#F5E0E0] leading-relaxed">{syReg.description}</p>
                    <div className="p-2.5 rounded border border-[#6E3039] bg-[#1A0C0F] space-y-1">
                      <div className="font-bold text-[#FCA5A5]">
                        {syReg.heirloomFeatureName} ({syHeirloomActive ? '소연화 전승 각성 발동 중' : '소연화 배속 시 전승 개방'})
                      </div>
                      <p className="text-[11px] text-[#EBC8C8] leading-relaxed">
                        {syReg.heirloomFeatureDesc}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {syBonusRows.map((r) => (
                          <span
                            key={r.label}
                            className="px-2 py-0.5 rounded border border-[#7D3A44] bg-[#140A0C] font-mono-num text-[11px] text-[#8AE8B8]"
                          >
                            {r.label} {r.value}
                          </span>
                        ))}
                      </div>
                    </div>

                    {syReg.grantedSkillIds && (
                      <div className="grid grid-cols-1 @md:grid-cols-3 gap-1.5">
                        {syReg.grantedSkillIds.map((sid) => {
                          const sk = SKILLS[sid];
                          if (!sk) return null;
                          return (
                            <button
                              key={sid}
                              type="button"
                              onClick={() => inspectSkill(sid, syState.level, syAssignedId)}
                              className="p-2 rounded border border-[#73353E] hover:border-[#FCA5A5] bg-[#170A0D] text-left space-y-0.5 cursor-pointer transition-colors"
                            >
                              <div className="flex items-center justify-between font-bold text-[11px]">
                                <span className="text-[#FCA5A5]">{sk.name}</span>
                                <span className="text-[#F5B041]">
                                  {sk.isPassive ? '패시브' : `SP ${sk.spCost}`}
                                </span>
                              </div>
                              <p className="text-[10px] text-[#DFB8B8] leading-snug">
                                {sk.scalingDetail}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="p-2.5 rounded border border-[#6E3039] bg-[#1A0C0F] space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#FECACA]">
                          전담 지휘 장수 배속 (명장 소연화 전용)
                        </span>
                        {syAssignedTpl && (
                          <button
                            type="button"
                            onClick={() => {
                              const res = onAssignRegiment?.(syReg.id, undefined);
                              if (res?.ok) {
                                setSpecialRegFeedback({
                                  text: `${syReg.name} 지휘 배속을 해제했습니다.`,
                                  tone: 'INFO',
                                });
                              }
                            }}
                            className="px-2 py-0.5 rounded border border-[#73423C] bg-[#2B1715] text-[10.5px] font-bold text-[#F5ABA2] cursor-pointer"
                          >
                            {syAssignedTpl.name} 배속 해제
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 @md:grid-cols-4 gap-1.5 max-h-[120px] overflow-y-auto pr-1">
                        {sySortedRosterHeroes.map((hero) => {
                          const hTpl = HERO_TEMPLATES[hero.id];
                          if (!hTpl) return null;
                          const isHere = syAssignedId === hero.id;
                          const isSY = hero.id === 'suyeonhwa';
                          return (
                            <button
                              key={hero.id}
                              type="button"
                              data-testid={`assign-sy-${hero.id}`}
                              onClick={() => {
                                const res = onAssignRegiment?.(syReg.id, isHere ? undefined : hero.id);
                                if (!res) return;
                                setSpecialRegFeedback({
                                  text: res.ok
                                    ? isHere
                                      ? `${syReg.name} 배속 해제`
                                      : `${hTpl.name}에게 ${syReg.name} 배속 완료!`
                                    : res.reason ?? '배속할 수 없습니다.',
                                  tone: res.ok ? 'INFO' : 'WARN',
                                });
                              }}
                              className={`px-2 py-1.5 rounded border text-left text-xs font-bold cursor-pointer flex items-center justify-between gap-1 ${
                                isHere
                                  ? 'border-[#6AD19E] bg-[#173021] text-[#E6FFF0]'
                                  : isSY
                                  ? 'border-[#FCA5A5] bg-[#36151B] text-[#FFE2E2]'
                                  : 'border-[#592930] bg-[#170A0D] text-[#D8BEBE] hover:border-[#FCA5A5]'
                              }`}
                            >
                              <span className="flex items-center gap-1.5 min-w-0">
                                <span
                                  role="button"
                                  tabIndex={0}
                                  title={`${hTpl.name} 상세 정보`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    inspectHero(hero.id);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      inspectHero(hero.id);
                                    }
                                  }}
                                  className="w-5 h-5 rounded overflow-hidden border border-[#E06A6A]/80 hover:border-[#FCA5A5] shrink-0 bg-[#170A0D]"
                                >
                                  <SmartImg
                                    src={resolveHeroPortraitUrl(hero, { inventory, specialRegiments })}
                                    alt={hTpl.name}
                                    className="w-full h-full object-cover"
                                    style={getPortraitImgStyle(
                                      resolveHeroPortraitUrl(hero, { inventory, specialRegiments }),
                                      'square'
                                    )}
                                  />
                                </span>
                                <span className="truncate">
                                  {hTpl.name}
                                  {isSY ? ' ★' : ''}
                                </span>
                              </span>
                              <span className="text-[11px] shrink-0">
                                {isHere ? '해제' : '배속'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 2. 명장 전용 증표 UI (총 6개) */}
              <section
                data-testid="master-emblems-panel"
                className="rounded-lg border-2 border-[#8C6834] bg-[#181109] p-3 @xl:p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#543D24]">
                  <div className="flex flex-wrap items-center gap-2">
                    <Award className="w-4 h-4 text-[#F5C451]" />
                    <h3 className="font-display text-sm @xl:text-base font-bold text-[#F5DA92]">
                      명장 전용 증표 UI (6종)
                    </h3>
                    <span className="px-2 py-0.5 rounded border border-[#8E6D3B] bg-[#2A1D0E] text-[11px] font-bold text-[#FFE29A]">
                      명장(공손찬·장량·곽가·소연화·여준) 전용 · 1인당 최대 {MAX_MASTER_EMBLEMS_PER_HERO}슬롯 · 비명장 장착 불가
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num">
                    {(['gongsunzan', 'zhangliang', 'guojia', 'suyeonhwa', 'lyujun'] as const).map((mid) => {
                      const mName = HERO_TEMPLATES[mid]?.name ?? mid;
                      const owned = Boolean(roster[mid]);
                      const sum = getHeroMasterEmblemsSummary(mid, normEmblems);
                      return (
                        <button
                          key={mid}
                          type="button"
                          onClick={() => inspectHero(mid)}
                          title={`${mName} 상세 정보`}
                          className={`px-2 py-0.5 rounded border cursor-pointer hover:brightness-110 transition-all ${
                            owned
                              ? 'border-[#8E6D3B] bg-[#261B0D] text-[#FFE8A6]'
                              : 'border-[#46331F] bg-[#140E08] text-[#8D7A62]'
                          }`}
                        >
                          {mName} {owned ? `${sum.equippedDefs.length}/${MAX_MASTER_EMBLEMS_PER_HERO}` : '미보유'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {emblemFeedback && (
                  <div
                    className={`px-3 py-1.5 rounded border text-xs font-semibold ${
                      emblemFeedback.tone === 'WARN'
                        ? 'border-[#96493E] bg-[#261412] text-[#F2A69A]'
                        : 'border-[#4D8A65] bg-[#13261A] text-[#8AE8B8]'
                    }`}
                  >
                    {emblemFeedback.text}
                  </div>
                )}

                <div className="grid grid-cols-2 @md:grid-cols-3 @xl:grid-cols-6 gap-2.5">
                  {MASTER_EMBLEMS.map((em) => {
                    const st = normEmblems[em.id] ?? { unlocked: false, level: 1 };
                    const isSelected = selectedEmblemDef.id === em.id;
                    const holder = st.assignedHeroId ? HERO_TEMPLATES[st.assignedHeroId]?.name : null;
                    return (
                      <button
                        key={em.id}
                        type="button"
                        data-testid={`master-emblem-card-${em.id}`}
                        onClick={() => {
                          setSelectedEmblemId(em.id);
                          setEmblemFeedback(null);
                        }}
                        className={`rounded-lg border-2 text-left transition-all cursor-pointer flex flex-col justify-between overflow-hidden ${
                          isSelected
                            ? 'border-[#F5C451] bg-[#2C1F0E] shadow-[0_0_14px_rgba(245,196,81,0.3)]'
                            : st.unlocked
                            ? 'border-[#6B512B] bg-[#1D140B] hover:border-[#C2974B]'
                            : 'border-[#45331E] bg-[#140E08] opacity-85 hover:border-[#8C6834]'
                        }`}
                      >
                        <div
                          className="w-full px-2 py-1 border-b border-black/45 flex items-center justify-between gap-1"
                          style={{
                            background: `linear-gradient(135deg, ${em.accentColor}2E 0%, #1C130A 100%)`,
                          }}
                        >
                          <span className="text-[10px] font-extrabold truncate" style={{ color: em.accentColor }}>
                            {em.rarityLabel}
                          </span>
                          <span className="font-mono-num text-[10.5px] font-black text-[#F5DC93] tabular-nums shrink-0">
                            {st.unlocked ? `Lv.${st.level}/${em.maxLevel}` : '미해금'}
                          </span>
                        </div>
                        <div className="p-2.5 flex flex-col items-center text-center gap-1.5">
                          <div
                            role="button"
                            tabIndex={0}
                            title={`${em.name} 상세 정보`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedEmblemId(em.id);
                              inspectEmblem(em.id);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                setSelectedEmblemId(em.id);
                                inspectEmblem(em.id);
                              }
                            }}
                            className="w-11 h-11 rounded-lg border-2 bg-[#120B06] overflow-hidden shadow-inner relative cursor-pointer hover:scale-105 transition-transform"
                            style={{ borderColor: em.accentColor }}
                          >
                            <SmartImg
                              src={SUPPLY_ART.jadeSeal}
                              alt={em.name}
                              className={`w-full h-full object-cover ${st.unlocked ? '' : 'grayscale opacity-65'}`}
                            />
                            <span
                              className="absolute bottom-0 right-0 px-1 rounded-tl bg-black/80 font-display text-[9px] font-black"
                              style={{ color: em.accentColor }}
                            >
                              {em.hanja}
                            </span>
                          </div>
                          <div className="w-full min-w-0">
                            <div className="text-[12.5px] font-extrabold text-[#FFF1C7] truncate">
                              {em.name}
                            </div>
                            <div className="text-[10px] text-[#BBA684] truncate">{em.roleTag}</div>
                          </div>
                          <div className="text-[10.5px] font-bold truncate w-full pt-1 border-t border-white/10">
                            {holder ? (
                              <span className="text-[#8AE8B8]">★ {holder} 장착</span>
                            ) : st.unlocked ? (
                              <span className="text-[#D4A853]">장착 대기</span>
                            ) : (
                              <span className="text-[#9E886B] font-mono-num">은화 {em.unlockGold} · 교본 {em.unlockManuals}</span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Emblem Management */}
                <div className="rounded border border-[#5D4529] bg-[#140E08] p-3 grid grid-cols-1 @xl:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => inspectEmblem(selectedEmblemDef.id)}
                          title={`${selectedEmblemDef.name} 상세 정보`}
                          className="w-10 h-10 rounded-lg border-2 bg-[#120B06] overflow-hidden relative shrink-0 cursor-pointer hover:scale-105 transition-transform"
                          style={{ borderColor: selectedEmblemDef.accentColor }}
                        >
                          <SmartImg
                            src={SUPPLY_ART.jadeSeal}
                            alt={selectedEmblemDef.name}
                            className="w-full h-full object-cover"
                          />
                        </button>
                        <div>
                          <button
                            type="button"
                            onClick={() => inspectEmblem(selectedEmblemDef.id)}
                            className="font-bold text-sm text-[#F5C451] hover:underline cursor-pointer text-left"
                          >
                            {selectedEmblemDef.name}{' '}
                            <span className="text-[11px] font-normal text-[#C8B290]">
                              ({selectedEmblemDef.hanja})
                            </span>
                          </button>
                          <div className="text-[11px] text-[#BFA988]">{selectedEmblemDef.roleTag}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {!selectedEmblemState.unlocked ? (
                          <button
                            type="button"
                            data-testid={`unlock-emblem-${selectedEmblemDef.id}`}
                            onClick={() => {
                              const res = onUnlockMasterEmblem?.(selectedEmblemDef.id);
                              if (res) {
                                setEmblemFeedback({
                                  text: res.message,
                                  tone: res.ok ? 'INFO' : 'WARN',
                                });
                              }
                            }}
                            className="px-3 py-1.5 rounded bg-gradient-to-b from-[#E3B860] to-[#C29237] text-[#14100A] font-bold cursor-pointer"
                          >
                            해금 (은화 {selectedEmblemDef.unlockGold} · 교본 {selectedEmblemDef.unlockManuals})
                          </button>
                        ) : selectedEmblemState.level < MAX_MASTER_EMBLEM_LEVEL ? (
                          <button
                            type="button"
                            data-testid={`upgrade-emblem-${selectedEmblemDef.id}`}
                            onClick={() => {
                              const res = onUpgradeMasterEmblem?.(selectedEmblemDef.id);
                              if (res) {
                                setEmblemFeedback({
                                  text: res.message,
                                  tone: res.ok ? 'INFO' : 'WARN',
                                });
                              }
                            }}
                            className="px-3 py-1.5 rounded bg-gradient-to-b from-[#9E531E] to-[#6B330F] border border-[#F3CA67] text-[#FFF4CF] font-bold cursor-pointer"
                          >
                            증표 강화 Lv.{selectedEmblemState.level + 1} (은화 {emblemUpgradeGold.toLocaleString()})
                          </button>
                        ) : (
                          <span className="px-3 py-1 rounded border border-[#55B985] bg-[#163022] text-[#87E6B0] font-bold">
                            최고 Lv.{MAX_MASTER_EMBLEM_LEVEL}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-[#DED0B8] leading-relaxed">{selectedEmblemDef.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {formatRegimentStats(emblemBonuses).map((r) => (
                        <span
                          key={r.label}
                          className="px-2 py-0.5 rounded border border-[#5D4529] bg-[#1E150B] font-mono-num text-[11px] text-[#8AE8B8]"
                        >
                          {r.label} {r.value}
                        </span>
                      ))}
                      {emblemBonuses.woundedReturnBonusPct > 0 && (
                        <span className="px-2 py-0.5 rounded border border-[#A47D3B] bg-[#281D0D] font-mono-num text-[11px] text-[#FFE28F]">
                          부상 아군 환원율 +{emblemBonuses.woundedReturnBonusPct}%
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#F3CA67]">
                        명장 전용 장착 (공손찬 · 장량 · 곽가 · 소연화 · 여준 전용 · 최대 3개)
                      </span>
                      {selectedEmblemState.assignedHeroId && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = onAssignMasterEmblem?.(selectedEmblemDef.id, undefined);
                            if (res) {
                              setEmblemFeedback({
                                text: res.message,
                                tone: res.ok ? 'INFO' : 'WARN',
                              });
                            }
                          }}
                          className="px-2 py-0.5 rounded border border-[#73423C] bg-[#2B1715] text-[10.5px] font-bold text-[#F5ABA2] cursor-pointer"
                        >
                          장착 해제
                        </button>
                      )}
                    </div>

                    {!selectedEmblemState.unlocked ? (
                      <div className="p-3 rounded border border-dashed border-[#543D24] text-center text-[#A59277]">
                        증표를 먼저 해금하면 보유 중인 명장에게 장착할 수 있습니다.
                      </div>
                    ) : ownedMasterHeroes.length === 0 ? (
                      <div className="p-3 rounded border border-dashed border-[#543D24] text-center text-[#A59277]">
                        보유 중인 명장(공손찬 · 장량 · 곽가 · 소연화 · 여준)이 없습니다. 장수 모집에서 명장을 영입하세요.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5">
                        {ownedMasterHeroes.map((mh) => {
                          const mTpl = HERO_TEMPLATES[mh.id];
                          const isEquippedHere = selectedEmblemState.assignedHeroId === mh.id;
                          const slotCount = getHeroMasterEmblemsSummary(mh.id, normEmblems).equippedDefs.length;
                          const full = !isEquippedHere && slotCount >= MAX_MASTER_EMBLEMS_PER_HERO;
                          return (
                            <button
                              key={mh.id}
                              type="button"
                              data-testid={`assign-emblem-${selectedEmblemDef.id}-${mh.id}`}
                              onClick={() => {
                                const res = onAssignMasterEmblem?.(
                                  selectedEmblemDef.id,
                                  isEquippedHere ? undefined : mh.id
                                );
                                if (res) {
                                  setEmblemFeedback({
                                    text: res.message,
                                    tone: res.ok ? 'INFO' : 'WARN',
                                  });
                                }
                              }}
                              className={`p-2 rounded border text-left cursor-pointer flex items-center justify-between gap-2 ${
                                isEquippedHere
                                  ? 'border-[#6AD19E] bg-[#163022] text-[#E6FFF0]'
                                  : full
                                  ? 'border-[#6E4936] bg-[#1D120F] text-[#D8A89E]'
                                  : 'border-[#8E6D3B] bg-[#241A0D] hover:border-[#F5C451] text-[#FFF1C7]'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  role="button"
                                  tabIndex={0}
                                  title={`${mTpl?.name ?? mh.id} 상세 정보`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    inspectHero(mh.id);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      inspectHero(mh.id);
                                    }
                                  }}
                                  className="w-7 h-7 rounded overflow-hidden border border-[#8E6D3B] hover:border-[#F5C451] shrink-0 bg-[#120B06]"
                                >
                                  <SmartImg
                                    src={resolveHeroPortraitUrl(mh, { inventory, specialRegiments })}
                                    alt={mTpl?.name ?? mh.id}
                                    className="w-full h-full object-cover"
                                    style={getPortraitImgStyle(
                                      resolveHeroPortraitUrl(mh, { inventory, specialRegiments }),
                                      'square'
                                    )}
                                  />
                                </span>
                                <div>
                                  <div className="font-bold">{mTpl?.name ?? mh.id} (명장)</div>
                                  <div className="text-[10px] text-[#C8B290]">
                                    슬롯 {slotCount}/{MAX_MASTER_EMBLEMS_PER_HERO}
                                  </div>
                                </div>
                              </div>
                              <span className="px-2 py-0.5 rounded border border-current text-[10px] font-bold">
                                {isEquippedHere ? '해제' : full ? '슬롯 가득' : '장착'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {nonMasterHeroesPreview.length > 0 && (
                      <div className="pt-1 border-t border-[#3E2D1B] flex flex-wrap items-center gap-1 text-[10px] text-[#9E886B]">
                        <Lock className="w-3 h-3 text-[#C27868]" />
                        <span>일반 장수 장착 불가:</span>
                        {nonMasterHeroesPreview.map((nh) => (
                          <button
                            key={nh.id}
                            type="button"
                            onClick={() => {
                              const res = onAssignMasterEmblem?.(selectedEmblemDef.id, nh.id);
                              setEmblemFeedback({
                                text:
                                  res?.message ??
                                  `${HERO_TEMPLATES[nh.id]?.name ?? nh.id} 장수는 명장이 아니므로 증표를 장착할 수 없습니다.`,
                                tone: 'WARN',
                              });
                            }}
                            className="px-1.5 py-0.5 rounded border border-[#46331F] bg-[#17110B] text-[#9E886B] hover:border-[#96493E] cursor-not-allowed"
                          >
                            {HERO_TEMPLATES[nh.id]?.name ?? nh.id} (불가)
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* 1-D. 여준 명장 전용 특수 병종 (여준 화극 명장군) */}
              {(() => {
                const ljReg = LYUJUN_HWAGEUK_REGIMENT;
                const ljState = getSpecialRegimentState(ljReg.id, specialRegiments);
                const ljAssignedId = ljState.unlocked ? ljState.assignedHeroId : undefined;
                const ljAssignedTpl = ljAssignedId ? HERO_TEMPLATES[ljAssignedId] : undefined;
                const ljHeirloomActive = isSpecialRegimentHeirloomHero(ljReg.id, ljAssignedId);
                const ljBonuses = getSpecialRegimentBonusesForLevel(ljReg.id, ljState.level, ljHeirloomActive);
                const ljBonusRows = formatRegimentStats(ljBonuses.totals);
                const ljTrainGold = ljReg.trainGold ?? 190;
                const ljLvUpSteps = Math.max(1, Math.ceil((100 - ljState.progress) / 25));
                return (
                  <section
                    data-testid="lyujun-special-regiment"
                    className="rounded-lg border-2 border-[#C96B35] bg-gradient-to-br from-[#2A140A] via-[#1C0D06] to-[#120804] p-3 @xl:p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#6E391F]">
                      <div className="flex items-center gap-2">
                        <Swords className="w-4 h-4 text-[#FFB07C]" />
                        <h3 className="font-display text-sm @xl:text-base font-bold text-[#FFE0C8]">
                          여준 명장 전용 병종 · {ljReg.name} ({ljReg.hanja})
                        </h3>
                        <span className="px-2 py-0.5 rounded border border-[#9E5128] bg-[#361A0D] text-[10.5px] font-mono-num text-[#FFB07C]">
                          {ljState.unlocked ? `Lv.${ljState.level} / ${MAX_REGIMENT_LEVEL}` : '미해금'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {(() => {
                          const effSave = getEffectiveSave();
                          const ljUnlockCost = getSpecialRegimentDevCost(ljReg.id, true, 1, effSave);
                          const ljTrain1 = getSpecialRegimentDevCost(ljReg.id, false, 1, effSave);
                          const ljTrainBatch = getSpecialRegimentDevCost(ljReg.id, false, ljLvUpSteps, effSave);
                          const ljUnlockGold = ljUnlockCost.goldCost > 0 ? ljUnlockCost.goldCost : ljReg.unlockGold ?? 460;
                          const ljUnlockManuals = ljUnlockCost.manualCost || ljReg.unlockManuals || 2;
                          const ljUnlockAfford = canAffordFinanceCost(effSave, {
                            gold: ljUnlockGold,
                            militaryFund: ljUnlockCost.militaryFundCost,
                            munitions: ljUnlockCost.munitionsCost,
                          });
                          const canUnlockLj = ljUnlockAfford.ok && classManuals >= ljUnlockManuals;
                          const canTrain1 = canAffordFinanceCost(effSave, {
                            gold: ljTrain1.goldCost,
                            militaryFund: ljTrain1.militaryFundCost,
                            munitions: ljTrain1.munitionsCost,
                          });
                          const canTrainBatch = canAffordFinanceCost(effSave, {
                            gold: ljTrainBatch.goldCost,
                            militaryFund: ljTrainBatch.militaryFundCost,
                            munitions: ljTrainBatch.munitionsCost,
                          });
                          return !ljState.unlocked ? (
                            <div className="flex flex-col items-end gap-1">
                              <button
                                type="button"
                                disabled={!canUnlockLj}
                                onClick={() => {
                                  const ok = onUnlockRegiment?.(ljReg.id, ljUnlockGold, ljUnlockManuals);
                                  setSpecialRegFeedback({
                                    text: ok
                                      ? `[${ljReg.name}] 창설 해금 완료!`
                                      : `자원 부족 — ${[...ljUnlockAfford.missing, ...(classManuals < ljUnlockManuals ? [`교본 ${classManuals}/${ljUnlockManuals}`] : [])].join(' · ')}`,
                                    tone: ok ? 'INFO' : 'WARN',
                                  });
                                }}
                                className={`px-3 py-1.5 rounded border font-extrabold ${
                                  canUnlockLj
                                    ? 'bg-gradient-to-b from-[#E58E52] to-[#B05722] hover:brightness-110 border-[#FFC69E]/80 text-[#140A05] cursor-pointer'
                                    : 'bg-[#2A1B12] border-[#6E442C] text-[#9E7C68] cursor-not-allowed'
                                }`}
                              >
                                창설 해금 (은 {ljUnlockGold.toLocaleString()} · 자금 {ljUnlockCost.militaryFundCost} · 군수 {ljUnlockCost.munitionsCost} · 교본 {ljUnlockManuals}
                                {ljUnlockCost.warArtDiscountPct > 0 ? ` · 병법 -${ljUnlockCost.warArtDiscountPct}%` : ''})
                              </button>
                              <div className="text-[10px] font-mono-num text-[#DFCAA2]">
                                보유: 은 {financeBalances.gold.toLocaleString()} · 자금 {financeBalances.militaryFund.toLocaleString()} · 군수 {financeBalances.munitions.toLocaleString()} · 교본 {classManuals}
                                {!canUnlockLj && (
                                  <span className="text-[#F09A8E] ml-1">
                                    (부족)
                                  </span>
                                )}
                              </div>
                            </div>
                          ) : ljState.level >= MAX_REGIMENT_LEVEL && ljState.progress >= 100 ? (
                            <span className="px-3 py-1 rounded border border-[#55B985] bg-[#163022] text-[#87E6B0] font-bold">
                              정예 훈련 완수
                            </span>
                          ) : (
                            <div className="flex flex-col items-end gap-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={!canTrain1.ok}
                                  onClick={() => {
                                    if (!canTrain1.ok) {
                                      setSpecialRegFeedback({
                                        text: `${ljReg.name} 훈련 자원 부족 — ${canTrain1.missing.join(' · ')}`,
                                        tone: 'WARN',
                                      });
                                      return;
                                    }
                                    const ok = onTrainRegiment?.(ljReg.id, ljTrain1.goldCost || ljTrainGold, 1) ?? false;
                                    if (ok) {
                                      setSpecialRegFeedback({
                                        text: `${ljReg.name} 훈련 완료 (+25%)`,
                                        tone: 'INFO',
                                      });
                                    }
                                  }}
                                  className={`px-3 py-1.5 rounded border font-bold ${
                                    canTrain1.ok
                                      ? 'bg-gradient-to-b from-[#B85722] to-[#7C3410] hover:brightness-110 border-[#FFB885]/80 text-[#FFF2E8] cursor-pointer'
                                      : 'bg-[#2A1B12] border-[#6E442C] text-[#9E7C68] cursor-not-allowed'
                                  }`}
                                >
                                  훈련 +25% (은 {ljTrain1.goldCost.toLocaleString()} · 자금 {ljTrain1.militaryFundCost} · 군수 {ljTrain1.munitionsCost}
                                  {ljTrain1.warArtDiscountPct > 0 ? ` · -${ljTrain1.warArtDiscountPct}%` : ''})
                                </button>
                                {ljLvUpSteps > 1 && (
                                  <button
                                    type="button"
                                    disabled={!canTrainBatch.ok}
                                    onClick={() => {
                                      if (!canTrainBatch.ok) {
                                        setSpecialRegFeedback({
                                          text: `일괄 훈련 자원 부족 — ${canTrainBatch.missing.join(' · ')}`,
                                          tone: 'WARN',
                                        });
                                        return;
                                      }
                                      const unitG = Math.max(1, Math.round((ljTrainBatch.goldCost || ljTrainGold * ljLvUpSteps) / ljLvUpSteps));
                                      const ok = onTrainRegiment?.(ljReg.id, unitG, ljLvUpSteps) ?? false;
                                      if (ok) {
                                        setSpecialRegFeedback({
                                          text: `${ljReg.name} +1레벨 일괄 훈련 완료!`,
                                          tone: 'INFO',
                                        });
                                      }
                                    }}
                                    className={`px-3 py-1.5 rounded border font-bold ${
                                      canTrainBatch.ok
                                        ? 'border-[#FFB07C] bg-[#361A0D] hover:brightness-110 text-[#FFE0C8] cursor-pointer'
                                        : 'border-[#543726] bg-[#21150E] text-[#8F705D] cursor-not-allowed'
                                    }`}
                                  >
                                    +1레벨 (은 {ljTrainBatch.goldCost.toLocaleString()} · 자금 {ljTrainBatch.militaryFundCost} · 군수 {ljTrainBatch.munitionsCost})
                                  </button>
                                )}
                              </div>
                              <div className="text-[10px] font-mono-num text-[#DFCAA2]">
                                보유: 은 {financeBalances.gold.toLocaleString()} · 자금 {financeBalances.militaryFund.toLocaleString()} · 군수 {financeBalances.munitions.toLocaleString()}
                                {ljTrain1.warArtDiscountPct > 0 && (
                                  <span className="text-[#7AE0AC] ml-1">병법 할인 -{ljTrain1.warArtDiscountPct}% 적용</span>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 @xl:grid-cols-[240px_1fr] gap-3">
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => inspectRegiment(ljReg.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            inspectRegiment(ljReg.id);
                          }
                        }}
                        title={`${ljReg.name} 상세 정보`}
                        className="relative rounded-lg overflow-hidden border-2 border-[#C96B35] hover:border-[#FFB07C] bg-[#1A0D07] aspect-[3/4] max-w-[260px] mx-auto @xl:max-w-none @xl:aspect-auto w-full min-h-[250px] flex flex-col justify-between cursor-pointer transition-colors"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,176,124,0.16)_0%,rgba(26,13,7,0.65)_75%,#100704_100%)] @xl:hidden"
                        />
                        <SmartImg
                          src={ljReg.imageUrl}
                          alt={ljReg.name}
                          className="absolute inset-0 w-full h-full object-contain @xl:object-cover @xl:object-top"
                        />
                        <div className="relative z-10 m-2 px-2 py-1 rounded bg-[#1A0B05]/85 border border-[#C96B35] flex items-center justify-between text-xs font-bold text-[#FFE0C8]">
                          <span>군웅 · 화극 팔진</span>
                          <span className="font-mono-num">
                            {ljState.unlocked ? `진도 ${ljState.progress}%` : '미해금'}
                          </span>
                        </div>
                        <div className="relative z-10 mt-auto p-2.5 bg-gradient-to-t from-[#120703] via-[#120703]/90 to-transparent text-center">
                          <div className="text-xs font-bold text-[#FFB07C]">
                            {ljAssignedTpl && ljAssignedId ? (
                              <span
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  inspectHero(ljAssignedId);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    inspectHero(ljAssignedId);
                                  }
                                }}
                                className="hover:underline cursor-pointer"
                              >
                                {`${ljHeirloomActive ? '★전승 지휘' : '전담 지휘'} · ${ljAssignedTpl.name}`}
                              </span>
                            ) : (
                              '미배속 (여준 전용)'
                            )}
                          </div>
                          <div className="text-[11px] text-[#F2C7A8] mt-0.5">{ljReg.suitability}</div>
                        </div>
                      </div>

                      <div className="space-y-2.5 text-xs">
                        <p className="text-[#F5E2D4] leading-relaxed">{ljReg.description}</p>
                        <div className="p-2.5 rounded border border-[#6E391F] bg-[#1A0D07] space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-1 font-bold text-[#FFB07C]">
                            <span>
                              {ljReg.heirloomFeatureName} ({ljHeirloomActive ? '여준 전승 각성 발동 중' : '여준 배속 시 전승 개방'})
                            </span>
                            <span className="text-[10.5px] font-mono-num text-[#E8C5AA]">
                              {ljReg.systemRole}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#EBCBB4] leading-relaxed">
                            {ljReg.heirloomFeatureDesc}
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {ljBonusRows.map((r) => (
                              <span
                                key={r.label}
                                className="px-2 py-0.5 rounded border border-[#8A4725] bg-[#140A05] font-mono-num text-[11px] text-[#8AE8B8]"
                              >
                                {r.label} {r.value}
                              </span>
                            ))}
                          </div>
                        </div>

                        {ljReg.grantedSkillIds && (
                          <div className="grid grid-cols-1 @md:grid-cols-3 gap-1.5">
                            {ljReg.grantedSkillIds.map((sid) => {
                              const sk = SKILLS[sid];
                              if (!sk) return null;
                              return (
                                <button
                                  key={sid}
                                  type="button"
                                  onClick={() => inspectSkill(sid, ljState.level, ljAssignedId)}
                                  className="p-2 rounded border border-[#7D3F20] hover:border-[#FFB07C] bg-[#170B05] text-left space-y-0.5 cursor-pointer transition-colors"
                                >
                                  <div className="flex items-center justify-between font-bold text-[11px]">
                                    <span className="text-[#FFB07C]">{sk.name}</span>
                                    <span className="text-[#F5B041]">
                                      {sk.isPassive ? '패시브' : `SP ${sk.spCost}`}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-[#DFC0A8] leading-snug">
                                    {sk.scalingDetail}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        <div className="p-2.5 rounded border border-[#6E391F] bg-[#1A0D07] space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#FFD5B8]">
                              전담 지휘 장수 배속 (명장 여준 전용)
                            </span>
                            {ljAssignedTpl && (
                              <button
                                type="button"
                                onClick={() => {
                                  const res = onAssignRegiment?.(ljReg.id, undefined);
                                  if (res?.ok) {
                                    setSpecialRegFeedback({
                                      text: `${ljReg.name} 지휘 배속을 해제했습니다.`,
                                      tone: 'INFO',
                                    });
                                  }
                                }}
                                className="px-2 py-0.5 rounded border border-[#73423C] bg-[#2B1715] text-[10.5px] font-bold text-[#F5ABA2] cursor-pointer"
                              >
                                {ljAssignedTpl.name} 배속 해제
                              </button>
                            )}
                          </div>
                          {!ljState.unlocked ? (
                            <div className="text-[11px] text-[#D8B8A2]">
                              먼저 [창설 해금]을 완료하면 여준 및 보유 장수를 배속할 수 있습니다.
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 @md:grid-cols-4 gap-1.5 max-h-[120px] overflow-y-auto pr-1">
                              {ljSortedRosterHeroes.map((hero) => {
                                const hTpl = HERO_TEMPLATES[hero.id];
                                if (!hTpl) return null;
                                const isHere = ljAssignedId === hero.id;
                                const isLJ = hero.id === 'lyujun';
                                return (
                                  <button
                                    key={hero.id}
                                    type="button"
                                    data-testid={`assign-lj-${hero.id}`}
                                    onClick={() => {
                                      const res = onAssignRegiment?.(ljReg.id, isHere ? undefined : hero.id);
                                      if (!res) return;
                                      setSpecialRegFeedback({
                                        text: res.ok
                                          ? isHere
                                            ? `${ljReg.name} 배속 해제`
                                            : `${hTpl.name}에게 ${ljReg.name} 배속 완료!`
                                          : res.reason ?? '배속할 수 없습니다.',
                                        tone: res.ok ? 'INFO' : 'WARN',
                                      });
                                    }}
                                    className={`px-2 py-1.5 rounded border text-left text-xs font-bold cursor-pointer flex items-center justify-between gap-1 ${
                                      isHere
                                        ? 'border-[#6AD19E] bg-[#173021] text-[#E6FFF0]'
                                        : isLJ
                                        ? 'border-[#FFB07C] bg-[#361A0D] text-[#FFE0C8]'
                                        : 'border-[#5E321B] bg-[#170B05] text-[#D8BFA8] hover:border-[#FFB07C]'
                                    }`}
                                  >
                                    <span className="flex items-center gap-1.5 min-w-0">
                                      <span
                                        role="button"
                                        tabIndex={0}
                                        title={`${hTpl.name} 상세 정보`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          inspectHero(hero.id);
                                        }}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            inspectHero(hero.id);
                                          }
                                        }}
                                        className="w-5 h-5 rounded overflow-hidden border border-[#9E5128]/80 hover:border-[#FFB07C] shrink-0 bg-[#1A0D07]"
                                      >
                                        <SmartImg
                                          src={resolveHeroPortraitUrl(hero, { inventory, specialRegiments })}
                                          alt={hTpl.name}
                                          className="w-full h-full object-cover"
                                          style={getPortraitImgStyle(
                                            resolveHeroPortraitUrl(hero, { inventory, specialRegiments }),
                                            'square'
                                          )}
                                        />
                                      </span>
                                      <span className="truncate">
                                        {hTpl.name}
                                        {isLJ ? ' ★' : ''}
                                      </span>
                                    </span>
                                    <span className="text-[11px] shrink-0">
                                      {isHere ? '해제' : '배속'}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </section>
                );
              })()}
            </div>
          );
        })()
      ) : (
        <>
      {/* Top Summary Bar + Systematic Guide Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#47331E] text-xs">
        <div className="flex flex-wrap items-center gap-2 text-[#F4E1B6]">
          <span className="font-display text-sm @xl:text-base font-bold tracking-wide text-[#F7DC94]">
            삼국지 {totalRegimentsCount}대 명문 특수 병종
          </span>
          <span aria-hidden="true" className="text-[#7B6242]">·</span>
          <span className="text-[#C7B394]">{activeCamp.subtitle}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono-num text-[#BFA988]">
          <span>
            편제 해금{' '}
            <strong className="text-[#F3CA67] tabular-nums">
              {unlockedRegimentsCount}/{totalRegimentsCount}
            </strong>
          </span>
          <span>
            전담 배속{' '}
            <strong className="text-[#6AD19E] tabular-nums">
              {assignedRegimentsCount}/{totalRegimentsCount}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setShowSystemGuide((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#7A5B32] bg-[#24180D] hover:border-[#D4A853] text-[11px] font-sans font-semibold text-[#F4DDA0] cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3 h-3 text-[#D4A853]" />
            <span>{showSystemGuide ? '병종 체계 닫기' : '병종 체계 안내'}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Systematic Troop Explanation Panel */}
      {showSystemGuide && (
        <div
          data-testid="troop-system-guide"
          className="rounded border border-[#6E5330] bg-[#19110A] p-3 grid grid-cols-1 @xl:grid-cols-3 gap-2.5 text-[11.5px]"
        >
          <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
            <div className="font-bold text-[#F3CA67]">① Lv.1 시작 · Lv.10 만렙 순차 해금</div>
            <p className="text-[#C7B59B] leading-relaxed">
              모든 특수 병종은 <strong className="text-[#FAF0DC]">Lv.1</strong>부터 육성하며 진영 내 이전 병종을{' '}
              <strong className="text-[#6AD19E]">Lv.10(만렙)</strong>까지 훈련해야 다음 단계 병종을 해금할 수 있습니다.
            </p>
          </div>
          <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
            <div className="font-bold text-[#F3CA67]">② 1종 1인 전담 배속 (이중 적용 불가)</div>
            <p className="text-[#C7B59B] leading-relaxed">
              {totalRegimentsCount}종의 특수 병종은 각각 독립 편제로 <strong className="text-[#FAF0DC]">단 한 명의 장수</strong>에게만 배속되며, 한 장수도{' '}
              <strong className="text-[#F09A8E]">단 하나의 특수 병종</strong>만 지휘할 수 있어 이중 적용은 불가합니다.
            </p>
          </div>
          <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
            <div className="font-bold text-[#F3CA67]">③ 병종 / 전승·비결 분리 · 명장 특수 전략</div>
            <p className="text-[#C7B59B] leading-relaxed">
              <strong className="text-[#FAF0DC]">병종</strong> 탭에서는 능력치 성장·훈련·장수 배속을 관리하고,{' '}
              <strong className="text-[#F7DC94]">전승·비결</strong> 탭에서는 병종 고유 비결 스킬 효과·전승 명장 특수 전략·만렙(Lv.10) 효과를 확인할 수 있습니다.
            </p>
          </div>
        </div>
      )}

      {/* Main Two-Zone Frame matching Reference Image */}
      <div className="flex flex-col @xl:flex-row gap-3 @xl:gap-4 items-stretch">
        {/* Left Sidebar: 5 Special Camps (3 Regiments Each) */}
        <aside className="w-full @xl:w-48 @2xl:w-52 shrink-0 flex @xl:flex-col gap-2 overflow-x-auto no-scrollbar pb-1 @xl:pb-0">
          {SPECIAL_REGIMENT_CAMPS.map((camp) => {
            const isActive = camp.id === activeCamp.id;
            const campUnlocked = camp.regiments.filter((r) => getRegimentState(r).unlocked).length;
            return (
              <button
                key={camp.id}
                type="button"
                data-testid={`camp-tab-${camp.id}`}
                onClick={() => handleSelectCamp(camp)}
                className={`relative shrink-0 @xl:w-full ${compact ? 'px-3 py-1.5' : 'px-4 py-2.5 @xl:py-3'} rounded-sm text-center transition-all duration-150 cursor-pointer overflow-hidden ${
                  isActive
                    ? 'border-2 border-[#F4CD6A] shadow-[0_0_18px_rgba(244,205,106,0.35),inset_0_0_14px_rgba(244,205,106,0.22)]'
                    : 'border border-[#6D4D26] hover:border-[#A87D44]'
                }`}
                style={{
                  background: isActive
                    ? 'linear-gradient(180deg, #7C4D18 0%, #58340F 50%, #3A2108 100%)'
                    : 'linear-gradient(180deg, #432711 0%, #2F1A0A 55%, #201106 100%)',
                }}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-1 border ${
                    isActive ? 'border-[#F7DA8C]/45' : 'border-[#8D6838]/30'
                  }`}
                />
                <span
                  className={`relative z-10 block font-display ${compact ? 'text-sm' : 'text-base @xl:text-lg'} font-bold tracking-wider whitespace-nowrap ${
                    isActive ? 'text-[#FFF4CF] drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]' : 'text-[#CFA76A]'
                  }`}
                >
                  {camp.name}
                </span>
                <span
                  className={`relative z-10 block text-[10px] tracking-widest mt-0.5 tabular-nums ${
                    isActive ? 'text-[#F5DC93]/90' : 'text-[#8F6E42]'
                  }`}
                >
                  {camp.hanja} · {campUnlocked}/{camp.regiments.length}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Right Showcase: Vertical Regiment Cards (3 or 4 per camp) */}
        <section
          className={`flex-1 min-w-0 grid grid-cols-1 gap-3 @2xl:gap-4 ${
            activeCamp.regiments.length >= 4
              ? '@md:grid-cols-2 @xl:grid-cols-4'
              : '@md:grid-cols-3'
          }`}
        >
          {activeCamp.regiments.map((reg) => {
            const st = getRegimentState(reg);
            const isSelected = reg.id === selectedRegiment.id;
            const isLocked = !st.unlocked;
            const regPrereq = isLocked ? canUnlockSpecialRegiment(reg.id, specialRegiments) : null;
            const imgFailed = Boolean(failedImages[reg.id]);
            const assignedHero = st.assignedHeroId ? HERO_TEMPLATES[st.assignedHeroId] : undefined;
            const cardHeirloom = Boolean(
              st.assignedHeroId && isSpecialRegimentHeirloomHero(reg.id, st.assignedHeroId)
            );

            return (
              <button
                key={reg.id}
                type="button"
                data-testid={`regiment-card-${reg.id}`}
                onClick={() => {
                  if (isSelected) {
                    inspectRegiment(reg.id);
                    return;
                  }
                  setSelectedCardId(reg.id);
                  setFeedback(null);
                }}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-lg text-left transition-all duration-150 cursor-pointer ${compact ? 'min-h-[225px]' : 'min-h-[265px] sm:min-h-[300px]'} @xl:min-h-[380px] bg-[#130D07] ${
                  isSelected
                    ? 'border-[2.5px] border-[#F3CA67] shadow-[0_0_20px_rgba(243,202,103,0.34)]'
                    : 'border-[2.5px] border-[#1B1209] shadow-[inset_0_0_0_1.5px_rgba(212,168,83,0.58),0_10px_24px_rgba(0,0,0,0.82)] hover:border-[#C89E4C]'
                }`}
              >
                {/* Background Illustration (Cheongju Manhwa Cel-Contrast Style) */}
                <div className="absolute inset-0 overflow-hidden bg-[#140E08]">
                  {!imgFailed ? (
                    <>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(212,168,83,0.16)_0%,rgba(20,14,8,0.6)_75%,#0E0905_100%)] @xl:hidden"
                      />
                      <SmartImg
                        src={reg.imageUrl}
                        alt={`${reg.name} 병종 일러스트`}
                        onError={() => setFailedImages((p) => ({ ...p, [reg.id]: true }))}
                        className={`relative z-0 w-full h-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
                          isLocked
                            ? 'brightness-[0.74] contrast-[1.06] saturate-[0.95]'
                            : 'brightness-[1.02] contrast-[1.09] saturate-[1.14]'
                        }`}
                      />
                    </>
                  ) : (
                    <div
                      className="w-full h-full flex flex-col items-center justify-center"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 35%, rgba(168,125,68,0.22), #181009 70%)',
                      }}
                    >
                      <Shield className="w-12 h-12 text-[#8C6A3B]/60" />
                    </div>
                  )}
                </div>

                {/* Cheongju-Style Comic Ink & Gold Rim Hairline */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 rounded-lg"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 32%, rgba(255,232,175,0.06) 0%, transparent 56%, rgba(12,8,4,0.44) 100%)',
                    boxShadow: 'inset 0 0 0 2px rgba(18,12,7,0.85), inset 0 0 0 3.5px rgba(212,168,83,0.42)',
                  }}
                />

                {/* Top Comic Ink Header Plaque */}
                <div
                  className="relative z-20 mx-1.5 mt-1.5 py-1.5 px-3 rounded border border-[#1A120A] text-center shadow-[0_4px_12px_rgba(0,0,0,0.82)]"
                  style={{
                    background:
                      'linear-gradient(180deg, #563218 0%, #341B0C 60%, #1F0F06 100%)',
                    boxShadow: 'inset 0 0 0 1px rgba(243,202,103,0.65), 0 4px 10px rgba(0,0,0,0.8)',
                  }}
                >
                  <span className="font-display text-sm @xl:text-base font-black tracking-widest text-[#FFF1CC] drop-shadow">
                    {reg.name}
                  </span>
                </div>

                {/* Top-Left Level Medallion (Unlocked Cards) */}
                {!isLocked && (
                  <div
                    data-testid={`regiment-level-${reg.id}`}
                    className="absolute top-12 left-3 z-20 w-8 h-8 rounded-full border-2 border-[#E6B85C] flex items-center justify-center shadow-[0_3px_10px_rgba(0,0,0,0.9)]"
                    style={{
                      background: 'radial-gradient(circle at 35% 30%, #7C2B1E, #2C0C07 80%)',
                    }}
                  >
                    <span className="font-mono-num font-black text-sm text-[#FFECC0] tabular-nums leading-none">
                      {st.level}
                    </span>
                  </div>
                )}

                {/* Variant Badge (여성 변종 병종 표시) */}
                {reg.id === 'akrae_ssanggeuk' && (
                  <div className="absolute top-12 right-3 z-20 px-2 py-0.5 rounded bg-[#7C221B]/90 border border-[#F3CA67]/80 text-[10px] font-bold text-[#FFF3D1] shadow">
                    변종 · 여걸
                  </div>
                )}

                {/* Center Padlock Medallion (Locked Cards) */}
                {isLocked && (
                  <div className="relative z-20 flex-1 flex items-center justify-center pointer-events-none">
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center border-2 border-[#D4825A] shadow-[0_0_24px_rgba(170,38,24,0.68),inset_0_0_12px_rgba(0,0,0,0.6)]"
                      style={{
                        background:
                          'radial-gradient(circle at 35% 30%, rgba(122,30,22,0.92), rgba(48,12,10,0.96) 80%)',
                      }}
                    >
                      <Lock className="w-7 h-7 text-[#F3D18A]" />
                    </div>
                  </div>
                )}

                {/* Bottom Gradient Scrim & Info Lines */}
                <div className="relative z-20 mt-auto pt-12 pb-3 px-3 bg-gradient-to-t from-[#140D07] via-[#1B1209]/92 to-transparent text-center space-y-1">
                  {!isLocked ? (
                    <>
                      <div
                        className={`text-[11px] font-bold tracking-wide ${
                          assignedHero
                            ? cardHeirloom
                              ? 'text-[#6AD19E]'
                              : 'text-[#F3CA67]'
                            : 'text-[#9F8C71]'
                        }`}
                      >
                        {assignedHero
                          ? cardHeirloom
                            ? `전승 명장 · ${assignedHero.name}`
                            : `전담 지휘 · ${assignedHero.name}`
                          : '미배속 (지휘 장수 선택 가능)'}
                      </div>
                      <div className="text-xs @xl:text-[13px] font-semibold text-[#EAD196] tracking-wide tabular-nums">
                        {st.level >= MAX_REGIMENT_LEVEL && st.progress >= 100
                          ? `Lv.${st.level} 정예 완수`
                          : `훈련 진도: ${st.progress}%`}
                      </div>
                    </>
                  ) : (
                    <div
                      className={`text-[11px] font-bold tracking-wide ${
                        regPrereq?.ok ? 'text-[#6AD19E]' : 'text-[#F09A8E]'
                      }`}
                    >
                      {regPrereq?.ok
                        ? '선행 만렙 달성 · 해금 가능'
                        : regPrereq?.requiredName
                        ? `선행: ${regPrereq.requiredName} Lv.${regPrereq.requiredLevel} (${regPrereq.currentLevel ?? 0}/${regPrereq.requiredLevel})`
                        : '잠금 상태'}
                    </div>
                  )}
                  <div className="text-xs @xl:text-[13px] font-semibold text-[#D6BE88] tracking-wide">
                    {reg.suitability}
                  </div>
                </div>
              </button>
            );
          })}
        </section>
      </div>

      {/* Selected Regiment Workspace with Separated [병종] / [전승·비결] Tabs */}
      <div
        data-testid="regiment-detail-panel"
        className="rounded border border-[#6B512B] bg-[#160F08]/95 p-3 @xl:p-4 space-y-3"
      >
        {/* Top Shared Header + Unlock/Train Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#4B3721]">
          <button
            type="button"
            onClick={() => inspectRegiment(selectedRegiment.id)}
            title={`${selectedRegiment.name} 상세 정보`}
            className="w-12 h-14 rounded overflow-hidden border border-[#C89E4C]/75 bg-[#120B06] shrink-0 cursor-pointer hover:border-[#F7E09E] hover:scale-105 transition-all"
          >
            <SmartImg
              src={selectedRegiment.imageUrl}
              alt={selectedRegiment.name}
              className="w-full h-full object-cover object-top"
            />
          </button>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs @xl:text-sm font-bold text-[#F5E4BC]">
              <span>{activeCamp.name}</span>
              <span aria-hidden="true" className="text-[#786042]">·</span>
              <button
                type="button"
                onClick={() => inspectRegiment(selectedRegiment.id)}
                className="text-[#F3CA67] hover:underline font-display text-base cursor-pointer text-left"
              >
                {selectedRegiment.name} ({selectedRegiment.hanja})
              </button>
              <span className="px-2 py-0.5 rounded border border-[#7A5B32] bg-[#24180D] text-[11px] font-mono-num text-[#F7DC94] tabular-nums">
                {selectedState.unlocked ? `Lv.${selectedState.level} / ${MAX_REGIMENT_LEVEL}` : '미해금 (Lv.1 시작)'}
              </span>
              <span className="text-[11px] font-normal text-[#C8B290]">
                {selectedRegiment.troopFamilyLabel} · {selectedRegiment.systemRole}
              </span>
            </div>
            <p className="text-xs text-[#C4B297]">
              {selectedRegiment.description}
            </p>
            {feedback && (
              <div
                className={`text-xs font-semibold flex items-center gap-1.5 ${
                  feedback.tone === 'WARN' ? 'text-[#F09A8E]' : 'text-[#6AD19E]'
                }`}
              >
                {feedback.tone === 'WARN' && <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
                <span>{feedback.text}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0 text-xs">
            <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 font-mono-num text-[#C8B79E]">
              <span>
                은전 <strong className="text-[#F0C562] tabular-nums">{financeBalances.gold.toLocaleString()}</strong>
              </span>
              <span>
                군자금 <strong className="text-[#8AC4FF] tabular-nums">{financeBalances.militaryFund.toLocaleString()}</strong>
              </span>
              <span>
                군수품 <strong className="text-[#F5B041] tabular-nums">{financeBalances.munitions.toLocaleString()}</strong>
              </span>
              <span>
                교본 <strong className="text-[#5ED098] tabular-nums">{classManuals}</strong>
              </span>
            </div>

            {!selectedState.unlocked ? (
              (() => {
                const prereq = canUnlockSpecialRegiment(selectedRegiment.id, specialRegiments);
                const effSave = getEffectiveSave();
                const unlockCost = getSpecialRegimentDevCost(selectedRegiment.id, true, 1, effSave);
                const finalGold = unlockCost.goldCost > 0 ? unlockCost.goldCost : selectedRegiment.unlockGold ?? 400;
                const finalManuals = unlockCost.manualCost || selectedRegiment.unlockManuals || 1;
                const afford = canAffordFinanceCost(effSave, {
                  gold: finalGold,
                  militaryFund: unlockCost.militaryFundCost,
                  munitions: unlockCost.munitionsCost,
                });
                const manualShort = classManuals < finalManuals;
                const canUnlock = prereq.ok && afford.ok && !manualShort;
                return (
                  <div className="flex flex-col items-end gap-1">
                    <button
                      type="button"
                      data-testid={`unlock-regiment-${selectedRegiment.id}`}
                      disabled={prereq.ok && !canUnlock}
                      onClick={() => handleUnlockClick(selectedRegiment)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded font-bold transition-all whitespace-nowrap shadow ${
                        !prereq.ok
                          ? 'border border-[#7A5B32] bg-[#24180D] text-[#E6B8A8] hover:border-[#C87D55] cursor-pointer'
                          : canUnlock
                          ? 'bg-gradient-to-b from-[#E3B860] to-[#C29237] hover:brightness-110 text-[#14100A] cursor-pointer'
                          : 'border border-[#6B4A3A] bg-[#261914] text-[#B8988A] cursor-not-allowed'
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        {prereq.ok
                          ? `해금하기 (은전 ${finalGold.toLocaleString()} · 군자금 ${unlockCost.militaryFundCost.toLocaleString()} · 군수품 ${unlockCost.munitionsCost.toLocaleString()} · 교본 ${finalManuals})`
                          : `${prereq.requiredName} Lv.${prereq.requiredLevel} 필요 (${prereq.currentLevel ?? 0}/${prereq.requiredLevel})`}
                      </span>
                    </button>
                    {prereq.ok && (
                      <div className="text-[10px] font-mono-num flex flex-wrap items-center justify-end gap-2">
                        <span className="text-[#C8B79E]">
                          최종 비용: 은 {finalGold.toLocaleString()} · 자금 {unlockCost.militaryFundCost.toLocaleString()} · 군수 {unlockCost.munitionsCost.toLocaleString()}
                        </span>
                        {unlockCost.warArtDiscountPct > 0 ? (
                          <span className="text-[#7AE0AC] font-bold">병법 할인 -{unlockCost.warArtDiscountPct}%</span>
                        ) : (
                          <span className="text-[#8E7C64]">병법 할인 0%</span>
                        )}
                        {(!afford.ok || manualShort) && (
                          <span className="text-[#F09A8E] font-bold">
                            부족: {[...afford.missing, ...(manualShort ? [`교본 ${classManuals}/${finalManuals}`] : [])].join(' · ')}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()
            ) : selectedState.level >= MAX_REGIMENT_LEVEL && selectedState.progress >= 100 ? (
              <span className="px-4 py-2 rounded border border-[#6E5632] bg-[#241A10] text-[#E6C97E] font-bold whitespace-nowrap">
                정예 훈련 완료 (Lv.{MAX_REGIMENT_LEVEL} 최대)
              </span>
            ) : (
              (() => {
                const lvUpSteps = Math.max(1, Math.ceil((100 - selectedState.progress) / 25));
                const effSave = getEffectiveSave();
                const train1 = getSpecialRegimentDevCost(selectedRegiment.id, false, 1, effSave);
                const trainBatch = getSpecialRegimentDevCost(selectedRegiment.id, false, lvUpSteps, effSave);
                const afford1 = canAffordFinanceCost(effSave, {
                  gold: train1.goldCost,
                  militaryFund: train1.militaryFundCost,
                  munitions: train1.munitionsCost,
                });
                const affordBatch = canAffordFinanceCost(effSave, {
                  gold: trainBatch.goldCost,
                  militaryFund: trainBatch.militaryFundCost,
                  munitions: trainBatch.munitionsCost,
                });
                return (
                  <div className="flex flex-col items-end gap-1">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={!afford1.ok}
                        onClick={() => handleTrainClick(selectedRegiment, 1)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded border font-bold transition-all whitespace-nowrap shadow ${
                          afford1.ok
                            ? 'bg-gradient-to-b from-[#9E2B1E] to-[#6B180F] hover:brightness-110 border-[#E5BC66]/80 text-[#FFF2CE] cursor-pointer'
                            : 'bg-[#261914] border-[#6B4A3A] text-[#B8988A] cursor-not-allowed'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#F3CA67]" />
                        <span>
                          훈련하기 +25% (은 {train1.goldCost.toLocaleString()} · 자금 {train1.militaryFundCost.toLocaleString()} · 군수 {train1.munitionsCost.toLocaleString()})
                        </span>
                      </button>
                      {lvUpSteps > 1 && (
                        <button
                          type="button"
                          disabled={!affordBatch.ok}
                          onClick={() => handleTrainClick(selectedRegiment, lvUpSteps)}
                          className={`inline-flex items-center gap-1 px-3 py-2 rounded border font-bold transition-all whitespace-nowrap shadow ${
                            affordBatch.ok
                              ? 'bg-[#5E1C14] hover:brightness-110 border-[#F3CA67]/80 text-[#FFEAB0] cursor-pointer'
                              : 'bg-[#21150E] border-[#593F30] text-[#9E8070] cursor-not-allowed'
                          }`}
                        >
                          <span>
                            {selectedState.level >= MAX_REGIMENT_LEVEL
                              ? `만렙 완성 +${100 - selectedState.progress}%`
                              : '+1레벨 일괄'}{' '}
                            (은 {trainBatch.goldCost.toLocaleString()} · 자금 {trainBatch.militaryFundCost.toLocaleString()} · 군수 {trainBatch.munitionsCost.toLocaleString()})
                          </span>
                        </button>
                      )}
                    </div>
                    <div className="text-[10px] font-mono-num flex flex-wrap items-center justify-end gap-2">
                      {train1.warArtDiscountPct > 0 ? (
                        <span className="text-[#7AE0AC] font-bold">병법 할인 -{train1.warArtDiscountPct}% 적용</span>
                      ) : (
                        <span className="text-[#8E7C64]">병법 할인 0%</span>
                      )}
                      {!afford1.ok && (
                        <span className="text-[#F09A8E] font-bold">부족: {afford1.missing.join(' · ')}</span>
                      )}
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </div>

        {/* 병종 / 전승·비결 Sub-Tab Switcher inside 병종 UI */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="병종 및 전승 비결 관리 전환"
            className="inline-flex items-center gap-1 p-1 rounded border border-[#5C4326] bg-[#110B06]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'CLASS'}
              data-testid="subtab-troop-class"
              onClick={() => setActiveSubTab('CLASS')}
              className={`inline-flex items-center gap-1.5 ${compact ? 'px-3 py-1' : 'px-4 py-1.5'} rounded text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeSubTab === 'CLASS'
                  ? 'bg-gradient-to-b from-[#8A561E] to-[#59340F] border border-[#F3CA67] text-[#FFF4CF] shadow'
                  : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
              }`}
            >
              <Shield className="w-3.5 h-3.5 text-[#F3CA67]" />
              <span>병종</span>
              <span className="text-[10px] font-normal opacity-80 hidden @lg:inline">편성 · 능력 · 전승 배속</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'BINGBU'}
              data-testid="subtab-bingbu"
              onClick={() => setActiveSubTab('BINGBU')}
              className={`inline-flex items-center gap-1.5 ${compact ? 'px-3 py-1' : 'px-4 py-1.5'} rounded text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeSubTab === 'BINGBU'
                  ? 'bg-gradient-to-b from-[#8A561E] to-[#59340F] border border-[#F3CA67] text-[#FFF4CF] shadow'
                  : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
              }`}
            >
              <Scroll className="w-3.5 h-3.5 text-[#F3CA67]" />
              <span>전승·비결</span>
              <span className="text-[10px] font-normal opacity-80 hidden @lg:inline">
                비결효과 · 전승 전략 · 만렙 효과
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#C8B290]">
            <span>
              지휘관:{' '}
              {assignedCommanderTpl && assignedCommanderId ? (
                <button
                  type="button"
                  onClick={() => inspectHero(assignedCommanderId)}
                  className={`font-bold hover:underline cursor-pointer ${isHeirloomActive ? 'text-[#6AD19E]' : 'text-[#F3CA67]'}`}
                >
                  {`${assignedCommanderTpl.name}${isHeirloomActive ? ' (전승 명장 각성 중)' : ' (공용 지휘 중)'}`}
                </button>
              ) : (
                <strong className="text-[#F3CA67]">미배속</strong>
              )}
            </span>
            <span aria-hidden="true" className="text-[#6E5632]">·</span>
            <span className="font-mono-num text-[#BFA988]">{selectedRegiment.bonusSummary}</span>
          </div>
        </div>

        {/* === TAB 1: 병종 (현재 병종 기능: 능력치 성장, 훈련 보너스, 전승 명장 기능, 1:1 전담 배속) === */}
        {activeSubTab === 'CLASS' && (
          <div data-testid="panel-troop-class" className="grid grid-cols-1 @2xl:grid-cols-2 gap-3">
            {/* Left Column: Current Lv Active Stats, Next Lv Preview & Training Milestones */}
            <div className="space-y-2.5">
              {/* Active Stats & Next Level Gain */}
              <div className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                    <Swords className="w-3.5 h-3.5" />
                    <span>
                      현재 Lv.{selectedState.level} 실제 적용 능력
                      {isHeirloomActive ? ' (전승 명장 보정 포함)' : ' (기본 + 훈련 보너스)'}
                    </span>
                  </span>
                  <span className="font-mono-num text-[11px] text-[#B7A489] tabular-nums">
                    진도 {selectedState.progress}% / 100%
                  </span>
                </div>

                <div className="grid grid-cols-2 @sm:grid-cols-3 gap-1.5 text-[11.5px]">
                  {currentTotalRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between px-2 py-1 rounded border border-[#45331E] bg-[#140D07]"
                    >
                      <span className="text-[#C8B79E]">{row.label}</span>
                      <strong className="font-mono-num text-[#6AD19E] tabular-nums">
                        {row.value}
                      </strong>
                    </div>
                  ))}
                </div>

                {nextLevelBonuses && (
                  <div className="pt-1.5 border-t border-[#3E2D1B] text-[11px] space-y-1">
                    <div className="flex items-center justify-between text-[#E8CF92] font-semibold">
                      <span>다음 Lv.{nextLevelBonuses.level} 승격 시 추가 상승 효과</span>
                      {selectedRegiment.trainingMilestones.some(
                        (m) => m.level === nextLevelBonuses.level
                      ) && (
                        <span className="text-[#6AD19E] font-bold">★ 훈련 보너스 단계</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {nextGainRows.map((g) => (
                        <span
                          key={g.label}
                          className="px-1.5 py-0.5 rounded border border-[#5D4529] bg-[#140E08] font-mono-num text-[#F7DC94] tabular-nums"
                        >
                          {g.label} {g.value}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Training Bonuses (Lv.1 / 3 / 5 / 7 / 10) */}
              <div
                data-testid="regiment-training-bonuses"
                className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{selectedRegiment.name} 훈련 보너스 (Lv.1 · 3 · 5 · 7 · 10)</span>
                  </span>
                  <span className="text-[10.5px] font-mono-num text-[#B7A489] tabular-nums">
                    개방 {currentBonuses.unlockedMilestones.length}/{selectedRegiment.trainingMilestones.length}
                  </span>
                </div>

                <div className="space-y-1">
                  {selectedRegiment.trainingMilestones.map((ms) => {
                    const unlocked = selectedState.unlocked && selectedState.level >= ms.level;
                    const msStats = formatRegimentStats(ms.bonuses);
                    return (
                      <div
                        key={ms.level}
                        className={`px-2 py-1.5 rounded border text-[11px] flex flex-col gap-0.5 ${
                          unlocked
                            ? 'border-[#588F68] bg-[#132219]'
                            : 'border-[#3D2C1A] bg-[#140D07]/90 opacity-85'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-bold flex items-center gap-1 ${
                              unlocked ? 'text-[#87E6B0]' : 'text-[#D6BF93]'
                            }`}
                          >
                            {unlocked && <Check className="w-3 h-3 shrink-0" />}
                            <span>{ms.title}</span>
                          </span>
                          <span
                            className={`font-mono-num text-[10px] font-bold shrink-0 ${
                              unlocked ? 'text-[#6AD19E]' : 'text-[#9F8B6D]'
                            }`}
                          >
                            {unlocked ? '적용 중' : `Lv.${ms.level} 해금`}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px]">
                          <span className="text-[#C3B198]">{ms.description}</span>
                          <span className="font-mono-num text-[#F3CA67] tabular-nums">
                            {msStats.map((s) => `${s.label} ${s.value}`).join(' · ')}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: 전승 명장 기능 & Strict 1:1 Hero Assignment */}
            <div className="space-y-2.5">
              {/* Heirloom Master Feature Box inside 병종 */}
              <div
                data-testid="regiment-heirloom-box"
                className={`rounded border p-2.5 space-y-2 ${
                  isHeirloomActive
                    ? 'border-[#6AD19E] bg-[#132319]'
                    : 'border-[#6D4D26] bg-[#1E140B]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#F7DC94] flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-[#F3CA67]" />
                    <span>전승 명장 기능 · {selectedRegiment.heirloomFeatureName}</span>
                  </span>
                  <span
                    className={`font-mono-num text-[10.5px] font-bold px-1.5 py-0.5 rounded border ${
                      isHeirloomActive
                        ? 'border-[#55B985] bg-[#193424] text-[#87E6B0]'
                        : 'border-[#543D24] bg-[#140D07] text-[#B7A489]'
                    }`}
                  >
                    {isHeirloomActive ? '전승 명장 각성 중' : '일반 공용 지휘 가능'}
                  </span>
                </div>

                {/* 전승 명장 고유 각성 능력치 (실제 반영) */}
                {heirloomBonusRows.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                    <span className="text-[#E6C97E] font-semibold">전승 명장 추가 능력:</span>
                    {heirloomBonusRows.map((row) => (
                      <span
                        key={row.label}
                        className={`px-1.5 py-0.5 rounded border font-mono-num tabular-nums ${
                          isHeirloomActive
                            ? 'border-[#588F68] bg-[#163022] text-[#9CF2C1]'
                            : 'border-[#543D24] bg-[#140D07] text-[#F3CA67]'
                        }`}
                      >
                        {row.label} {row.value}
                      </span>
                    ))}
                  </div>
                )}

                <p className="text-[11px] text-[#DFD1BA] leading-relaxed">
                  {selectedRegiment.heirloomFeatureDesc}
                </p>

                {selectedRegiment.heirloomReason && (
                  <div className="rounded border border-[#6E512B]/70 bg-[#150E08]/90 px-2.5 py-1.5 text-[10.5px] text-[#EED9A4]">
                    <span className="font-bold text-[#F3CA67]">선정 사유: </span>
                    {selectedRegiment.heirloomReason}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#43311E]/70 text-[10.5px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[#B7A489]">지정 전승 무장 (단독 1명):</span>
                    {selectedRegiment.heirloomHeroIds.map((hid) => {
                      const hTpl = HERO_TEMPLATES[hid];
                      const owned = Boolean(roster[hid]);
                      const isAssignedHere = assignedCommanderId === hid;
                      return (
                        <button
                          key={hid}
                          type="button"
                          onClick={() => inspectHero(hid)}
                          title={`${hTpl?.name ?? hid} 상세 정보`}
                          className={`px-1.5 py-0.5 rounded border font-semibold cursor-pointer hover:brightness-110 transition-all ${
                            isAssignedHere
                              ? 'border-[#6AD19E] bg-[#1E3B29] text-[#9CF2C1]'
                              : owned
                              ? 'border-[#8D6E3E] bg-[#281C10] text-[#F5DC93]'
                              : 'border-[#3E2E1D] bg-[#140E08] text-[#8D7A62]'
                          }`}
                        >
                          {hTpl?.name ?? hid}
                          {isAssignedHere ? ' (지휘 중)' : owned ? ' (보유)' : ' (미보유)'}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {quickAssignHeirloomHero && (
                      <button
                        type="button"
                        data-testid="quick-assign-heirloom"
                        onClick={() => handleAssignHeroClick(quickAssignHeirloomHero.heroId)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#8E6D3B] bg-[#302010] hover:border-[#F3CA67] text-[10.5px] font-bold text-[#F7DC94] cursor-pointer whitespace-nowrap"
                      >
                        <Crown className="w-3 h-3 text-[#F3CA67]" />
                        <span>{quickAssignHeirloomHero.name} 전승 배속</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveSubTab('BINGBU')}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#5D4529] bg-[#160E07] hover:border-[#D4A853] text-[10.5px] font-semibold text-[#EAD196] cursor-pointer whitespace-nowrap"
                    >
                      <span>비결 상세</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* 1:1 Exclusive Commander Assignment Panel */}
              <div
                data-testid="regiment-assignment-box"
                className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>전담 지휘 장수 배속 (1종 1인 · 이중 적용 불가)</span>
                  </div>
                  {assignedCommanderTpl ? (
                    <button
                      type="button"
                      onClick={() => handleAssignHeroClick(undefined)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#6E3E39] bg-[#2B1715] hover:bg-[#3F201D] text-[10.5px] font-semibold text-[#F5ABA2] cursor-pointer whitespace-nowrap"
                    >
                      <UserX className="w-3 h-3" />
                      <span>{assignedCommanderTpl.name} 배속 해제</span>
                    </button>
                  ) : (
                    <span className="text-[10.5px] text-[#9F8C71]">현재 전담 장수 없음</span>
                  )}
                </div>

                {!selectedState.unlocked ? (
                  <div className="rounded border border-dashed border-[#5B4227] bg-[#140D07] px-3 py-4 text-center text-xs text-[#A59277]">
                    편제를 먼저 해금하면 보유한 모든 장수 중 1명을 전담 지휘관으로 배속할 수 있습니다.
                  </div>
                ) : sortedRosterHeroes.length === 0 ? (
                  <div className="rounded border border-dashed border-[#5B4227] bg-[#140D07] px-3 py-4 text-center text-xs text-[#A59277]">
                    보유 중인 장수가 없습니다.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5 max-h-[210px] overflow-y-auto pr-1 overscroll-contain">
                    {sortedRosterHeroes.map((hero) => {
                      const tpl = HERO_TEMPLATES[hero.id];
                      const isHere = assignedCommanderId === hero.id;
                      const existingReg = getHeroAssignedSpecialRegiment(hero.id, specialRegiments);
                      const assignedElsewhere =
                        existingReg && existingReg.def.id !== selectedRegiment.id
                          ? existingReg.def
                          : null;
                      const isHeir = selectedRegiment.heirloomHeroIds.includes(hero.id);

                      return (
                        <button
                          key={hero.id}
                          type="button"
                          data-testid={`assign-hero-${hero.id}`}
                          onClick={() =>
                            handleAssignHeroClick(isHere ? undefined : hero.id)
                          }
                          className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border text-left transition-colors cursor-pointer ${
                            isHere
                              ? 'border-[#6AD19E] bg-[#173021] text-[#E6FFF0]'
                              : assignedElsewhere
                              ? 'border-[#4D342C] bg-[#19110E] text-[#9D8878] hover:border-[#A45D4E]'
                              : isHeir
                              ? 'border-[#9C783B] bg-[#261B0E] hover:border-[#F3CA67] text-[#FAF0DC]'
                              : 'border-[#4B3721] bg-[#140D07] hover:border-[#C2974B] text-[#E7DAC4]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              role="button"
                              tabIndex={0}
                              title={`${tpl?.name ?? hero.id} 상세 정보`}
                              onClick={(e) => {
                                e.stopPropagation();
                                inspectHero(hero.id);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  inspectHero(hero.id);
                                }
                              }}
                              className="w-7 h-7 rounded overflow-hidden border border-[#7A5B32]/80 hover:border-[#F3CA67] shrink-0 bg-[#120B06]"
                            >
                              <SmartImg
                                src={resolveHeroPortraitUrl(hero, { inventory, specialRegiments })}
                                alt={tpl?.name ?? hero.id}
                                className="w-full h-full object-cover"
                                style={getPortraitImgStyle(
                                  resolveHeroPortraitUrl(hero, { inventory, specialRegiments }),
                                  'square'
                                )}
                              />
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-xs font-bold">
                                <span className="truncate">{tpl?.name ?? hero.id}</span>
                                <span className="font-mono-num text-[10px] text-[#C8B290]">
                                  Lv.{hero.level}
                                </span>
                                {isHeir && (
                                  <span className="text-[10px] text-[#F3CA67] font-bold">
                                    ★전승
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] truncate text-[#B7A489]">
                                {isHere
                                  ? isHeir
                                    ? '전승 특수 전략 발동 중 (클릭 시 해제)'
                                    : '지휘 배속 중 (클릭 시 해제)'
                                  : assignedElsewhere
                                  ? `${assignedElsewhere.name} 배속 중 · 이중 불가`
                                  : isHeir
                                  ? `${selectedRegiment.heirloomFeatureName} 발동 가능`
                                  : '전담 배속 가능 (기본·훈련 보너스 적용)'}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-bold shrink-0 px-1.5 py-0.5 rounded border ${
                              isHere
                                ? 'border-[#55B985] bg-[#1E442E] text-[#9FF2C5]'
                                : assignedElsewhere
                                ? 'border-[#6D413A] bg-[#281614] text-[#E69A8E]'
                                : 'border-[#6D4D26] bg-[#24180D] text-[#F3CA67]'
                            }`}
                          >
                            {isHere ? '해제' : assignedElsewhere ? '이중불가' : '배속'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* === TAB 2: 전승·비결 (비결효과 + 전승 명장 특수 전략 + 스킬 효과 + 만렙 훈련 효과) === */}
        {activeSubTab === 'BINGBU' && (
          <div data-testid="panel-bingbu" className="space-y-3">
            {/* 1. 전승 명장 특수 전략 요약 공간 */}
            <div
              data-testid="bingbu-heirloom-strategy"
              className={`rounded border p-3 space-y-2 ${
                isHeirloomActive
                  ? 'border-[#6AD19E] bg-[#132319]'
                  : 'border-[#7A5B32] bg-[#1D130B]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs @xl:text-sm font-bold text-[#F7DC94]">
                  <Crown className="w-4 h-4 text-[#F3CA67] shrink-0" />
                  <span>
                    {selectedRegiment.name} 비결효과 · 전승 명장 특수 전략 · {selectedRegiment.heirloomFeatureName}
                  </span>
                </div>
                <span
                  className={`font-mono-num text-[10.5px] font-bold px-2 py-0.5 rounded border ${
                    isHeirloomActive
                      ? 'border-[#55B985] bg-[#193424] text-[#87E6B0]'
                      : 'border-[#543D24] bg-[#140D07] text-[#C8B79E]'
                  }`}
                >
                  {isHeirloomActive ? '전승 특수 전략 발동 중' : '일반 공용 지휘 가능'}
                </span>
              </div>

              <p className="text-xs text-[#EAE0CE] leading-relaxed">
                {selectedRegiment.heirloomFeatureDesc}
              </p>

              {selectedRegiment.id === 'bingzhou_wolf' && (() => {
                const lubuHero = roster.lubu;
                const condAssigned = assignedCommanderId === 'lubu';
                const lubuTroop = lubuHero ? getHeroActiveTroopClass(lubuHero, inventory) : undefined;
                const condTier2 = Boolean(lubuTroop && TROOP_CLASSES[lubuTroop]?.tier === 2);
                const condCrescent = Boolean(lubuHero && lubuHero.formationId === 'CRESCENT');
                const allMet = condAssigned && condTier2 && condCrescent;
                const isLv10Bypass = allMet && selectedState.level >= MAX_REGIMENT_LEVEL;
                const conditions = [
                  { label: '① 여포 병주랑기 전승 배속', met: condAssigned },
                  {
                    label: `② 여포 2차 정예 병종 (${lubuTroop ? TROOP_CLASSES[lubuTroop].name : '미보유'})`,
                    met: condTier2,
                  },
                  { label: '③ 여포 개인 진형: 언월진', met: condCrescent },
                ];
                return (
                  <div
                    data-testid="lubu-bingzhou-condition-strip"
                    className={`rounded border px-2.5 py-2 space-y-1.5 ${
                      allMet
                        ? 'border-[#55B985] bg-[#13291D]'
                        : 'border-[#734A2B] bg-[#170F08]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-[#F5DC93]">
                        여포 패왕 무쌍 각성 조건 (전원 비결 스킬 + 여포 조건부 초각성)
                      </span>
                      <span
                        className={`font-bold font-mono-num ${
                          allMet ? 'text-[#87E6B0]' : 'text-[#F3CA67]'
                        }`}
                      >
                        {isLv10Bypass
                          ? '초각성 · Lv.10 만렙 해방!'
                          : allMet
                          ? '3/3 조건 완전 달성 — 초각성 개방!'
                          : `${conditions.filter((c) => c.met).length}/3 달성`}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 @md:grid-cols-3 gap-1.5">
                      {conditions.map((c) => (
                        <div
                          key={c.label}
                          className={`flex items-center justify-between gap-1.5 px-2 py-1 rounded border text-[10.5px] ${
                            c.met
                              ? 'border-[#4CA97E] bg-[#173524] text-[#9EF3C7]'
                              : 'border-[#4D3822] bg-[#120B06] text-[#B7A489]'
                          }`}
                        >
                          <span className="truncate">{c.label}</span>
                          <span className="font-bold shrink-0">{c.met ? '달성' : '미달성'}</span>
                        </div>
                      ))}
                    </div>
                    <div
                      className={`px-2 py-1 rounded border text-[10.5px] flex items-center justify-between gap-2 ${
                        isLv10Bypass
                          ? 'border-[#55B985] bg-[#173524] text-[#9EF3C7]'
                          : 'border-[#4D3822] bg-[#120B06] text-[#C8B79E]'
                      }`}
                    >
                      <span>
                        조건부 만렙(Lv.10) 효과: 아군·거리 비례 제한 해제 → 전장 생존 적군 1부대당 피해 +15% 순수 증폭
                      </span>
                      <span className="font-bold shrink-0">
                        {isLv10Bypass ? '발동 중' : `Lv.${selectedState.level}/${MAX_REGIMENT_LEVEL}`}
                      </span>
                    </div>
                  </div>
                );
              })()}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#4B3721]/80 text-[11px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[#B7A489]">지정 전승 명장:</span>
                  {selectedRegiment.heirloomHeroIds.map((hid, idx) => {
                    const hName = HERO_TEMPLATES[hid]?.name ?? hid;
                    const owned = Boolean(roster[hid]);
                    const isAssignedHere = assignedCommanderId === hid;
                    return (
                      <span key={hid} className="inline-flex items-center gap-1">
                        {idx > 0 && <span className="text-[#6B5436]">/</span>}
                        <button
                          type="button"
                          onClick={() => inspectHero(hid)}
                          className={`font-bold hover:underline cursor-pointer ${
                            isAssignedHere
                              ? 'text-[#87E6B0]'
                              : owned
                              ? 'text-[#F5DC93]'
                              : 'text-[#9F8B6D]'
                          }`}
                        >
                          {hName}
                          {isAssignedHere ? '(지휘 중)' : owned ? '(보유)' : ''}
                        </button>
                      </span>
                    );
                  })}
                  {heirloomBonusRows.length > 0 && (
                    <>
                      <span className="text-[#6B5436]">·</span>
                      <span className="text-[#E8CF92] font-mono-num">
                        전승 추가 스탯: {heirloomBonusRows.map((r) => `${r.label} ${r.value}`).join(', ')}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {quickAssignHeirloomHero && (
                    <button
                      type="button"
                      onClick={() => handleAssignHeroClick(quickAssignHeirloomHero.heroId)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#8E6D3B] bg-[#302010] hover:border-[#F3CA67] text-[10.5px] font-bold text-[#F7DC94] cursor-pointer whitespace-nowrap"
                    >
                      <Crown className="w-3 h-3 text-[#F3CA67]" />
                      <span>{quickAssignHeirloomHero.name} 전승 배속</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('CLASS')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#5D4529] bg-[#160E07] hover:border-[#D4A853] text-[10.5px] font-semibold text-[#EAD196] cursor-pointer whitespace-nowrap"
                  >
                    <span>병종 편성·배속으로</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* 2. [스킬 효과] · 비결효과 + [만렙 훈련 효과] */}
            <div
              data-testid="regiment-skill-tables"
              className="grid grid-cols-1 @2xl:grid-cols-2 gap-3"
            >
              {/* Left: [스킬 효과] · {selectedRegiment.name} 비결효과 */}
              <div className="rounded border border-[#6B512B] bg-[#1A1109] p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-xs @xl:text-sm text-[#F7DC94]">
                    [스킬 효과] · {selectedRegiment.name} 비결효과
                  </div>
                  <span className="text-[10.5px] font-mono-num text-[#6AD19E] font-bold">
                    {selectedState.unlocked ? `Lv.${selectedState.level} 착용 시 적용` : '해금 후 Lv.1 적용'}
                  </span>
                </div>

                {selectedRegiment.grantedSkillIds && selectedRegiment.grantedSkillIds.length > 0 && (
                  <div className="grid grid-cols-1 @sm:grid-cols-3 gap-1.5">
                    {selectedRegiment.grantedSkillIds.map((sid) => {
                      const sk = SKILLS[sid];
                      if (!sk) return null;
                      const restrictedHeroIds = selectedRegiment.grantedSkillHeroRestrictions?.[sid];
                      const restrictionNames = restrictedHeroIds
                        ?.map((hid) => HERO_TEMPLATES[hid]?.name ?? hid)
                        .join('·');
                      const isSkillUnlockedForCommander =
                        !restrictedHeroIds ||
                        Boolean(assignedCommanderId && restrictedHeroIds.includes(assignedCommanderId));
                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => inspectSkill(sid, selectedState.level, assignedCommanderId)}
                          className={`rounded border px-2.5 py-1.5 space-y-0.5 text-left cursor-pointer hover:border-[#F3CA67] transition-colors ${
                            restrictedHeroIds && !isSkillUnlockedForCommander
                              ? 'border-[#6E4936] bg-[#18100B]'
                              : 'border-[#6C502B] bg-[#130D07]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                            <span className="text-[#F3CA67]">{sk.name}</span>
                            <span className="text-[10px] text-[#C89CF2]">
                              {sk.isPassive ? '패시브' : `SP ${sk.spCost}`}
                            </span>
                          </div>
                          {restrictionNames && (
                            <div className="flex items-center justify-between gap-1 text-[9.5px] font-bold">
                              <span className="text-[#F09A8E]">[{restrictionNames} 전용]</span>
                              <span className={isSkillUnlockedForCommander ? 'text-[#87E6B0]' : 'text-[#9F8B6D]'}>
                                {isSkillUnlockedForCommander ? '해금 중' : `${restrictionNames} 배속 시 해금`}
                              </span>
                            </div>
                          )}
                          <p className="text-[10px] text-[#C8B79E] leading-snug">
                            {sk.scalingDetail}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}

                {selectedRegiment.skillEffects && selectedRegiment.skillEffects.length > 0 && (
                  <div className="overflow-hidden rounded border border-[#543D24]">
                    <table className="w-full border-collapse text-[11px]">
                      <thead>
                        <tr className="bg-[#281B0F] border-b border-[#543D24] text-[#E8CF92]">
                          <th className="w-16 @md:w-24 py-1.5 px-1.5 @md:px-2.5 text-center font-bold border-r border-[#46331F]">
                            구분
                          </th>
                          <th className="py-1.5 px-2.5 @md:px-3 text-center font-bold">스킬 효과</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedRegiment.skillEffects.map((row, idx) => (
                          <tr
                            key={row.label}
                            className={
                              idx < selectedRegiment.skillEffects!.length - 1
                                ? 'border-b border-[#3E2D1B] bg-[#140E08]'
                                : 'bg-[#140E08]'
                            }
                          >
                            <td className="py-1.5 @md:py-2 px-1.5 @md:px-2.5 text-center font-bold text-[#F3CA67] border-r border-[#3E2D1B] align-middle whitespace-nowrap text-[10.5px] @md:text-[11px]">
                              {row.label}
                            </td>
                            <td className="py-1.5 @md:py-2 px-2 @md:px-3 text-[#DFD1BA] leading-relaxed">
                              {row.text}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Right: [{selectedRegiment.name}의 만렙 훈련 효과] */}
              <div className="rounded border border-[#6B512B] bg-[#1A1109] p-3 space-y-2.5 flex flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-xs @xl:text-sm text-[#F7DC94]">
                    [{selectedRegiment.name}의 만렙 훈련 효과]
                  </div>
                  <span
                    className={`text-[10.5px] font-mono-num font-bold px-2 py-0.5 rounded border ${
                      selectedState.unlocked && selectedState.level >= MAX_REGIMENT_LEVEL
                        ? 'border-[#55B985] bg-[#163022] text-[#87E6B0]'
                        : 'border-[#543D24] bg-[#130D07] text-[#B7A489]'
                    }`}
                  >
                    {selectedState.unlocked && selectedState.level >= MAX_REGIMENT_LEVEL
                      ? 'Lv.10 만렙 효과 적용 중'
                      : `Lv.${MAX_REGIMENT_LEVEL} 달성 시 전체 개방`}
                  </span>
                </div>

                {selectedRegiment.maxLevelTrainingEffects &&
                  selectedRegiment.maxLevelTrainingEffects.length > 0 && (
                    <div className="overflow-hidden rounded border border-[#543D24] flex-1">
                      <table className="w-full h-full border-collapse text-[11px]">
                        <thead>
                          <tr className="bg-[#281B0F] border-b border-[#543D24] text-[#E8CF92]">
                            <th className="py-1.5 px-3 text-center font-bold">훈련 효과</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedRegiment.maxLevelTrainingEffects.map((effectText, idx) => {
                            const maxActive =
                              selectedState.unlocked && selectedState.level >= MAX_REGIMENT_LEVEL;
                            return (
                              <tr
                                key={idx}
                                className={`${
                                  idx < selectedRegiment.maxLevelTrainingEffects!.length - 1
                                    ? 'border-b border-[#3E2D1B]'
                                    : ''
                                } ${maxActive ? 'bg-[#132219]' : 'bg-[#140E08]'}`}
                              >
                                <td
                                  className={`py-2.5 px-3 text-center leading-relaxed ${
                                    maxActive ? 'text-[#C8F7DB] font-medium' : 'text-[#DFD1BA]'
                                  }`}
                                >
                                  {effectText}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
              </div>
            </div>
          </div>
        )}
      </div>
        </>
      )}
        </>
      )}
        </>
      )}
      </div>
    </div>
  );
};
