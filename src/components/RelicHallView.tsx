import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  Crown,
  Lock,
  Scroll,
  Sparkles,
  Swords,
  UserCheck,
  UserX,
} from 'lucide-react';
import { HERO_TEMPLATES } from '../data/gameData';
import {
  COMMAND_SEAL_CAMPS,
  COMMAND_SEALS,
  MAX_COMMAND_SEAL_LEVEL,
} from '../data/commandSeals';
import { MAX_WAR_ART_LEVEL, WAR_ART_CAMPS, WAR_ARTS } from '../data/warArts';
import {
  CommandSealCampDef,
  CommandSealDef,
  CommandSealState,
  HeroInstance,
  SpecialRegimentScalingStats,
  SpecialRegimentState,
  StrategicFlagState,
  WarArtCampDef,
  WarArtDef,
  WarArtState,
} from '../types/game';
import {
  canUnlockCommandSeal,
  canUnlockWarArt,
  evaluateLegionResonance,
  getCommandSealBonusesForLevel,
  getCommandSealState,
  getHeroAssignedCommandSeal,
  getHeroAssignedSpecialRegiment,
  getHeroAssignedStrategicFlag,
  getHeroAssignedWarArt,
  getWarArtBonusesForLevel,
  getWarArtState,
  isCommandSealHeirloomHero,
  isWarArtHeirloomHero,
} from '../utils/combatMath';

export interface RelicHallViewProps {
  gold: number;
  classManuals: number;
  roster?: Record<string, HeroInstance>;
  specialRegiments?: Record<string, SpecialRegimentState>;
  strategicFlags?: Record<string, StrategicFlagState>;
  warArts?: Record<string, WarArtState>;
  onUnlockWarArt?: (artId: string, goldCost: number, manualCost: number) => boolean;
  onTrainWarArt?: (artId: string, goldCost: number) => boolean;
  onAssignWarArt?: (
    artId: string,
    heroId: string | undefined
  ) => { ok: boolean; reason?: string };
  commandSeals?: Record<string, CommandSealState>;
  onUnlockCommandSeal?: (sealId: string, goldCost: number, manualCost: number) => boolean;
  onTrainCommandSeal?: (sealId: string, goldCost: number) => boolean;
  onAssignCommandSeal?: (
    sealId: string,
    heroId: string | undefined
  ) => { ok: boolean; reason?: string };
  initialHallMode?: 'WAR_ART' | 'COMMAND_SEAL';
  hallModeNonce?: number;
  compact?: boolean;
}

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
  { key: 'hpPct', label: '최대 병력', unit: '%' },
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

function formatScalingStats(stats: SpecialRegimentScalingStats): { label: string; value: string }[] {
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

function diffScalingStats(
  nextStats: SpecialRegimentScalingStats,
  curStats: SpecialRegimentScalingStats
): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = [];
  for (const meta of STAT_FORMATTERS) {
    const diff = (nextStats[meta.key] ?? 0) - (curStats[meta.key] ?? 0);
    if (diff !== 0) {
      const rounded = Math.round(diff * 10) / 10;
      const sign = rounded > 0 ? '+' : '';
      rows.push({ label: meta.label, value: `${sign}${rounded}${meta.unit}` });
    }
  }
  return rows;
}

export const RelicHallView: React.FC<RelicHallViewProps> = ({
  gold,
  classManuals,
  roster = {},
  specialRegiments,
  strategicFlags,
  warArts,
  onUnlockWarArt,
  onTrainWarArt,
  onAssignWarArt,
  commandSeals,
  onUnlockCommandSeal,
  onTrainCommandSeal,
  onAssignCommandSeal,
  initialHallMode = 'WAR_ART',
  hallModeNonce = 0,
  compact = false,
}) => {
  const [hallMode, setHallMode] = useState<'WAR_ART' | 'COMMAND_SEAL'>(initialHallMode);

  // 병법 UI 상태
  const [activeArtCampId, setActiveArtCampId] = useState<string>(WAR_ART_CAMPS[0].id);
  const [selectedArtId, setSelectedArtId] = useState<string>(WAR_ART_CAMPS[0].arts[0].id);
  const [activeArtSubTab, setActiveArtSubTab] = useState<WarArtSubTab>('ART_INFO');
  const [artFeedback, setArtFeedback] = useState<{ text: string; tone: 'INFO' | 'WARN' } | null>(
    null
  );
  const [showArtGuide, setShowArtGuide] = useState<boolean>(false);

  // 병부 UI 상태
  const [activeSealCampId, setActiveSealCampId] = useState<string>(COMMAND_SEAL_CAMPS[0].id);
  const [selectedSealId, setSelectedSealId] = useState<string>(
    COMMAND_SEAL_CAMPS[0].seals[0].id
  );
  const [activeSealSubTab, setActiveSealSubTab] = useState<SealSubTab>('SEAL_INFO');
  const [sealFeedback, setSealFeedback] = useState<{ text: string; tone: 'INFO' | 'WARN' } | null>(
    null
  );
  const [showSealGuide, setShowSealGuide] = useState<boolean>(false);

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (hallModeNonce > 0) {
      setHallMode(initialHallMode);
    }
  }, [hallModeNonce, initialHallMode]);

  // ============================================================
  // 1) 병법 계산 (War Art State & Memo)
  // ============================================================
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

  const selectedArt =
    activeArtCamp.arts.find((a) => a.id === selectedArtId) ?? activeArtCamp.arts[0];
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
    () => formatScalingStats(currentArtBonuses.totals),
    [currentArtBonuses.totals]
  );
  const artHeirloomBonusRows = useMemo(
    () => formatScalingStats(selectedArt.heirloomStatBonuses ?? {}),
    [selectedArt.heirloomStatBonuses]
  );
  const nextArtGainRows = useMemo(
    () =>
      nextArtLevelBonuses
        ? diffScalingStats(nextArtLevelBonuses.totals, currentArtBonuses.totals)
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
  }, [
    selectedArtState.unlocked,
    isArtHeirloomActive,
    selectedArt.heirloomHeroIds,
    selectedArt.id,
    roster,
    warArts,
  ]);

  const sortedArtRosterHeroes = useMemo(() => {
    const list = Object.values(roster).filter((h) => Boolean(HERO_TEMPLATES[h.id]));
    return list.sort((a, b) => {
      const aHere = a.id === artWearerId ? 1 : 0;
      const bHere = b.id === artWearerId ? 1 : 0;
      if (aHere !== bHere) return bHere - aHere;

      const aHeir = selectedArt.heirloomHeroIds.includes(a.id) ? 1 : 0;
      const bHeir = selectedArt.heirloomHeroIds.includes(b.id) ? 1 : 0;
      if (aHeir !== bHeir) return bHeir - aHeir;

      if (b.level !== a.level) return b.level - a.level;
      return (HERO_TEMPLATES[a.id]?.name ?? a.id).localeCompare(
        HERO_TEMPLATES[b.id]?.name ?? b.id,
        'ko'
      );
    });
  }, [roster, artWearerId, selectedArt.heirloomHeroIds]);

  const handleSelectArtCamp = (camp: WarArtCampDef) => {
    setActiveArtCampId(camp.id);
    setSelectedArtId(camp.arts[0].id);
    setArtFeedback(null);
  };

  const handleUnlockArtClick = (art: WarArtDef) => {
    const prereq = canUnlockWarArt(art.id, warArts);
    if (!prereq.ok) {
      setArtFeedback({
        text: prereq.reason ?? '선행 병법 Lv.10(만렙) 달성 후 해금할 수 있습니다.',
        tone: 'WARN',
      });
      return;
    }
    if (gold < art.unlockGold) {
      setArtFeedback({
        text: `은화가 부족합니다. (필요 은화 ${art.unlockGold})`,
        tone: 'WARN',
      });
      return;
    }
    if (classManuals < art.unlockManuals) {
      setArtFeedback({
        text: `병종 교본이 부족합니다. (필요 교본 ${art.unlockManuals}권)`,
        tone: 'WARN',
      });
      return;
    }
    const ok = onUnlockWarArt ? onUnlockWarArt(art.id, art.unlockGold, art.unlockManuals) : false;
    setArtFeedback(
      ok
        ? { text: `${art.name} 전술 병법을 해금했습니다! (1명에게 전수 가능)`, tone: 'INFO' }
        : { text: '병법 해금 조건을 확인해 주세요.', tone: 'WARN' }
    );
  };

  const handleTrainArtClick = (art: WarArtDef) => {
    const st = getArtState(art);
    if (!st.unlocked) {
      setArtFeedback({ text: '먼저 전술 병법을 해금해야 연마할 수 있습니다.', tone: 'WARN' });
      return;
    }
    if (st.level >= MAX_WAR_ART_LEVEL && st.progress >= 100) {
      setArtFeedback({ text: `${art.name}은(는) 이미 최고 Lv.${MAX_WAR_ART_LEVEL}입니다.`, tone: 'INFO' });
      return;
    }
    if (gold < art.trainGold) {
      setArtFeedback({
        text: `은화가 부족합니다. (연마 1회 필요 은화 ${art.trainGold})`,
        tone: 'WARN',
      });
      return;
    }
    const ok = onTrainWarArt ? onTrainWarArt(art.id, art.trainGold) : false;
    if (!ok) {
      setArtFeedback({ text: '병법 연마를 진행할 수 없습니다.', tone: 'WARN' });
      return;
    }
    const nextProgress = st.progress + 25;
    if (nextProgress >= 100 && st.level < MAX_WAR_ART_LEVEL) {
      const reachedLv = st.level + 1;
      const ms = art.trainingMilestones.find((m) => m.level === reachedLv);
      setArtFeedback({
        text: ms
          ? `${art.name} Lv.${reachedLv} 승격! [${ms.title}] 개방 (${ms.description})`
          : `${art.name} Lv.${reachedLv} 달성! 전술 능력치가 증가했습니다.`,
        tone: 'INFO',
      });
    } else {
      setArtFeedback({
        text: `${art.name} 병법 연마 진도 ${Math.min(100, nextProgress)}%`,
        tone: 'INFO',
      });
    }
  };

  const handleAssignArtClick = (heroId: string | undefined) => {
    if (!onAssignWarArt) return;
    const res = onAssignWarArt(selectedArt.id, heroId);
    if (!res.ok) {
      setArtFeedback({ text: res.reason ?? '병법 전수 변경 실패', tone: 'WARN' });
      return;
    }
    if (!heroId) {
      setArtFeedback({ text: `${selectedArt.name} 병법 전수를 해제했습니다.`, tone: 'INFO' });
    } else {
      const hName = HERO_TEMPLATES[heroId]?.name ?? heroId;
      const heir = isWarArtHeirloomHero(selectedArt.id, heroId);
      setArtFeedback({
        text: heir
          ? `${hName}에게 ${selectedArt.name} 전수 완료! [${selectedArt.heirloomFeatureName}] 발동!`
          : `${hName}에게 ${selectedArt.name} 병법을 전수했습니다.`,
        tone: 'INFO',
      });
    }
  };

  // ============================================================
  // 2) 병부 계산 (Command Seal State & Memo)
  // ============================================================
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

  const selectedSeal =
    activeSealCamp.seals.find((s) => s.id === selectedSealId) ?? activeSealCamp.seals[0];
  const selectedSealState = getSealState(selectedSeal);

  const sealWearerId = selectedSealState.unlocked ? selectedSealState.assignedHeroId : undefined;
  const sealWearerTpl = sealWearerId ? HERO_TEMPLATES[sealWearerId] : undefined;
  const isSealHeirloomActive = isCommandSealHeirloomHero(selectedSeal.id, sealWearerId);

  const currentSealBonuses = useMemo(
    () =>
      getCommandSealBonusesForLevel(
        selectedSeal.id,
        selectedSealState.level,
        isSealHeirloomActive
      ),
    [selectedSeal.id, selectedSealState.level, isSealHeirloomActive]
  );
  const nextSealLevelBonuses = useMemo(
    () =>
      selectedSealState.level < MAX_COMMAND_SEAL_LEVEL
        ? getCommandSealBonusesForLevel(
            selectedSeal.id,
            selectedSealState.level + 1,
            isSealHeirloomActive
          )
        : null,
    [selectedSeal.id, selectedSealState.level, isSealHeirloomActive]
  );

  const currentSealTotalRows = useMemo(
    () => formatScalingStats(currentSealBonuses.totals),
    [currentSealBonuses.totals]
  );
  const sealHeirloomBonusRows = useMemo(
    () => formatScalingStats(selectedSeal.heirloomStatBonuses ?? {}),
    [selectedSeal.heirloomStatBonuses]
  );
  const nextSealGainRows = useMemo(
    () =>
      nextSealLevelBonuses
        ? diffScalingStats(nextSealLevelBonuses.totals, currentSealBonuses.totals)
        : [],
    [nextSealLevelBonuses, currentSealBonuses.totals]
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
  }, [
    selectedSealState.unlocked,
    isSealHeirloomActive,
    selectedSeal.heirloomHeroIds,
    selectedSeal.id,
    roster,
    commandSeals,
  ]);

  const sortedSealRosterHeroes = useMemo(() => {
    const list = Object.values(roster).filter((h) => Boolean(HERO_TEMPLATES[h.id]));
    return list.sort((a, b) => {
      const aHere = a.id === sealWearerId ? 1 : 0;
      const bHere = b.id === sealWearerId ? 1 : 0;
      if (aHere !== bHere) return bHere - aHere;

      const aHeir = selectedSeal.heirloomHeroIds.includes(a.id) ? 1 : 0;
      const bHeir = selectedSeal.heirloomHeroIds.includes(b.id) ? 1 : 0;
      if (aHeir !== bHeir) return bHeir - aHeir;

      if (b.level !== a.level) return b.level - a.level;
      return (HERO_TEMPLATES[a.id]?.name ?? a.id).localeCompare(
        HERO_TEMPLATES[b.id]?.name ?? b.id,
        'ko'
      );
    });
  }, [roster, sealWearerId, selectedSeal.heirloomHeroIds]);

  const handleSelectSealCamp = (camp: CommandSealCampDef) => {
    setActiveSealCampId(camp.id);
    setSelectedSealId(camp.seals[0].id);
    setSealFeedback(null);
  };

  const handleUnlockSealClick = (seal: CommandSealDef) => {
    const prereq = canUnlockCommandSeal(seal.id, commandSeals);
    if (!prereq.ok) {
      setSealFeedback({
        text: prereq.reason ?? '선행 병부 Lv.10(만렙) 달성 후 해금할 수 있습니다.',
        tone: 'WARN',
      });
      return;
    }
    if (gold < seal.unlockGold) {
      setSealFeedback({
        text: `은화가 부족합니다. (필요 은화 ${seal.unlockGold})`,
        tone: 'WARN',
      });
      return;
    }
    if (classManuals < seal.unlockManuals) {
      setSealFeedback({
        text: `병종 교본이 부족합니다. (필요 교본 ${seal.unlockManuals}권)`,
        tone: 'WARN',
      });
      return;
    }
    const ok = onUnlockCommandSeal
      ? onUnlockCommandSeal(seal.id, seal.unlockGold, seal.unlockManuals)
      : false;
    setSealFeedback(
      ok
        ? { text: `${seal.name} 군령 병부를 해금했습니다! (1명에게 수여 가능)`, tone: 'INFO' }
        : { text: '병부 해금 조건을 확인해 주세요.', tone: 'WARN' }
    );
  };

  const handleTrainSealClick = (seal: CommandSealDef) => {
    const st = getSealState(seal);
    if (!st.unlocked) {
      setSealFeedback({ text: '먼저 군령 병부를 해금해야 강화할 수 있습니다.', tone: 'WARN' });
      return;
    }
    if (st.level >= MAX_COMMAND_SEAL_LEVEL && st.progress >= 100) {
      setSealFeedback({
        text: `${seal.name}은(는) 이미 최고 Lv.${MAX_COMMAND_SEAL_LEVEL}입니다.`,
        tone: 'INFO',
      });
      return;
    }
    if (gold < seal.trainGold) {
      setSealFeedback({
        text: `은화가 부족합니다. (강화 1회 필요 은화 ${seal.trainGold})`,
        tone: 'WARN',
      });
      return;
    }
    const ok = onTrainCommandSeal ? onTrainCommandSeal(seal.id, seal.trainGold) : false;
    if (!ok) {
      setSealFeedback({ text: '병부 강화를 진행할 수 없습니다.', tone: 'WARN' });
      return;
    }
    const nextProgress = st.progress + 25;
    if (nextProgress >= 100 && st.level < MAX_COMMAND_SEAL_LEVEL) {
      const reachedLv = st.level + 1;
      const ms = seal.trainingMilestones.find((m) => m.level === reachedLv);
      setSealFeedback({
        text: ms
          ? `${seal.name} Lv.${reachedLv} 승격! [${ms.title}] 개방 (${ms.description})`
          : `${seal.name} Lv.${reachedLv} 달성! 병부 권능이 증가했습니다.`,
        tone: 'INFO',
      });
    } else {
      setSealFeedback({
        text: `${seal.name} 병부 강화 진도 ${Math.min(100, nextProgress)}%`,
        tone: 'INFO',
      });
    }
  };

  const handleAssignSealClick = (heroId: string | undefined) => {
    if (!onAssignCommandSeal) return;
    const res = onAssignCommandSeal(selectedSeal.id, heroId);
    if (!res.ok) {
      setSealFeedback({ text: res.reason ?? '병부 수여 변경 실패', tone: 'WARN' });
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
          : `${hName}에게 ${selectedSeal.name} 병부를 수여했습니다.`,
        tone: 'INFO',
      });
    }
  };

  // 공명 카운트 헬퍼
  const getHeroResonanceInfo = (heroId: string) =>
    evaluateLegionResonance({
      heroId,
      specialRegiments,
      strategicFlags,
      warArts,
      commandSeals,
    });

  return (
    <div
      data-testid="relic-hall-root"
      className="@container relative flex flex-col gap-3 rounded-lg border border-[#5D4428] bg-gradient-to-b from-[#17110B] via-[#130E09] to-[#0D0906] p-3 @xl:p-4 text-[#EFE5D1] shadow-2xl"
    >
      {/* Hall Dual-Mode Switcher Header: [병법 UI] | [병부 UI] */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#4C3620]">
        <div
          role="tablist"
          aria-label="병법·병부 전환"
          className="inline-flex items-center gap-1.5 p-1 rounded-lg border border-[#6E512B] bg-[#120B06]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={hallMode === 'WAR_ART'}
            data-testid="hall-mode-war-art"
            onClick={() => setHallMode('WAR_ART')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
              hallMode === 'WAR_ART'
                ? 'bg-gradient-to-b from-[#1F5A45] to-[#133B2D] border border-[#6AD19E] text-[#E6FFF2] shadow'
                : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-[#7AE0AC]" />
            <span>병법 UI</span>
            <span className="font-mono-num text-[10px] opacity-85 tabular-nums">
              ({unlockedArtsCount}/{totalArtsCount})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={hallMode === 'COMMAND_SEAL'}
            data-testid="hall-mode-command-seal"
            onClick={() => setHallMode('COMMAND_SEAL')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
              hallMode === 'COMMAND_SEAL'
                ? 'bg-gradient-to-b from-[#7E521C] to-[#51320F] border border-[#F3CA67] text-[#FFF4CF] shadow'
                : 'text-[#BFA988] hover:text-[#F4DDA0] border border-transparent'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-[#F3CA67]" />
            <span>병부 UI</span>
            <span className="font-mono-num text-[10px] opacity-85 tabular-nums">
              ({unlockedSealsCount}/{totalSealsCount})
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-num text-[#C8B79E]">
          <span>
            은화 <strong className="text-[#F0C562] tabular-nums">{gold.toLocaleString()}</strong>
          </span>
          <span>
            병종 교본 <strong className="text-[#5ED098] tabular-nums">{classManuals}</strong>
          </span>
          <span className="hidden @md:inline text-[#A69276]">
            · 병종·군기·병법·병부 4종 장착 시 사대신기 공명 발동
          </span>
        </div>
      </div>

      {hallMode === 'COMMAND_SEAL' ? (
        <div data-testid="command-seal-camp-hall" className="space-y-3">
          {/* Top Command Seal Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#47331E] text-xs">
            <div className="flex flex-wrap items-center gap-2 text-[#F4E1B6]">
              <span className="font-display text-sm @xl:text-base font-bold tracking-wide text-[#F7DC94]">
                삼국지 {totalSealsCount}대 군령 병부 (병부 UI)
              </span>
              <span aria-hidden="true" className="text-[#7B6242]">·</span>
              <span className="text-[#C7B394]">{activeSealCamp.subtitle}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono-num text-[#BFA988]">
              <span>
                병부 해금{' '}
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
                <span>{showSealGuide ? '병부 체계 닫기' : '병부 체계 안내'}</span>
              </button>
            </div>
          </div>

          {showSealGuide && (
            <div
              data-testid="seal-system-guide"
              className="rounded border border-[#6E5330] bg-[#19110A] p-3 grid grid-cols-1 @xl:grid-cols-3 gap-2.5 text-[11.5px]"
            >
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#F3CA67]">① 군령 병부 · 사대신기 공명</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  호부·옥새·사신 신기부 등 고유 병부를 착장하면 전투 개시 SP, 피격 경감, 치명타가 대폭 상승하며{' '}
                  <strong className="text-[#6AD19E]">사대신기 공명 세트 효과</strong>가 열립니다.
                </p>
              </div>
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#F3CA67]">② 1병부 1인 수여 (중복 불가)</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  모든 병부는{' '}
                  <strong className="text-[#FAF0DC]">고유 1개만 존재</strong>하며, 한 장수도{' '}
                  <strong className="text-[#F09A8E]">단 1개의 병부</strong>만 패용할 수 있어 전략적 배분이 핵심입니다.
                </p>
              </div>
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#F3CA67]">③ Lv.10 만렙 순차 해금</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  각 진영의 1단계 병부를 <strong className="text-[#6AD19E]">Lv.10(만렙)</strong>까지 강화해야 다음 단계의 영웅·전설 병부가 해금됩니다.
                </p>
              </div>
            </div>
          )}

          {/* Command Seal Camp Sidebar + 3 Tiered Cards */}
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
                      setSelectedSealId(seal.id);
                      setSealFeedback(null);
                    }}
                    className={`group relative flex flex-col justify-between overflow-hidden text-left transition-all duration-150 cursor-pointer ${
                      compact ? 'min-h-[210px]' : 'min-h-[280px]'
                    } @xl:min-h-[380px] bg-[#130D07] ${
                      isSelected
                        ? 'border-2 border-[#F3CA67] shadow-[0_0_20px_rgba(243,202,103,0.28)]'
                        : 'border-2 border-[#6B512B] hover:border-[#A88249]'
                    }`}
                  >
                    <div className="absolute inset-0 overflow-hidden bg-[#140E08]">
                      {!imgFailed ? (
                        <img
                          src={seal.imageUrl}
                          alt={`${seal.name} 군령 병부 일러스트`}
                          referrerPolicy="no-referrer"
                          onError={() => setFailedImages((p) => ({ ...p, [seal.id]: true }))}
                          className={`w-full h-full object-cover object-top scale-[1.06] transition-transform duration-300 ease-out group-hover:scale-[1.09] ${
                            isLocked ? 'brightness-[0.72] saturate-[0.9]' : 'brightness-100'
                          }`}
                        />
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

                    <div
                      className="absolute top-12 right-3 z-20 px-2 py-0.5 rounded bg-[#18100A]/90 border text-[10px] font-bold shadow"
                      style={{
                        borderColor: seal.rarityColor,
                        color: seal.rarityColor,
                      }}
                    >
                      {seal.rarityLabel} · {seal.hanja}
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
                              ? `Lv.${st.level} 병부 완수`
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

          {/* Selected Command Seal Detail Workspace */}
          <div
            data-testid="seal-detail-panel"
            className="rounded border border-[#6B512B] bg-[#160F08]/95 p-3 @xl:p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#4B3721]">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs @xl:text-sm font-bold text-[#F5E4BC]">
                  <span>{activeSealCamp.name}</span>
                  <span aria-hidden="true" className="text-[#786042]">·</span>
                  <span className="text-[#F3CA67] font-display text-base">
                    {selectedSeal.name} ({selectedSeal.hanja})
                  </span>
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

              <div className="flex flex-wrap items-center gap-3 shrink-0 text-xs">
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
                            ? `병부 해금 (은화 ${selectedSeal.unlockGold} · 교본 ${selectedSeal.unlockManuals})`
                            : `${prereq.requiredName} Lv.${prereq.requiredLevel} 필요 (${prereq.currentLevel ?? 0}/${prereq.requiredLevel})`}
                        </span>
                      </button>
                    );
                  })()
                ) : selectedSealState.level >= MAX_COMMAND_SEAL_LEVEL &&
                  selectedSealState.progress >= 100 ? (
                  <span className="px-4 py-2 rounded border border-[#6E5632] bg-[#241A10] text-[#E6C97E] font-bold whitespace-nowrap">
                    병부 강화 완료 (Lv.{MAX_COMMAND_SEAL_LEVEL} 최대)
                  </span>
                ) : (
                  <button
                    type="button"
                    data-testid={`train-seal-${selectedSeal.id}`}
                    onClick={() => handleTrainSealClick(selectedSeal)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-gradient-to-b from-[#8A561E] to-[#59340F] hover:brightness-110 border border-[#E5BC66]/80 text-[#FFF2CE] font-bold transition-all cursor-pointer whitespace-nowrap shadow"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#F3CA67]" />
                    <span>강화하기 +25% (은화 {selectedSeal.trainGold})</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="병부 상세 전환"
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
                  <span>병부</span>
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
                  <strong className={isSealHeirloomActive ? 'text-[#6AD19E]' : 'text-[#F3CA67]'}>
                    {sealWearerTpl
                      ? `${sealWearerTpl.name}${isSealHeirloomActive ? ' (전승 가호 발동 중)' : ' (패용 중)'}`
                      : '미착장'}
                  </strong>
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

                  <div className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{selectedSeal.name} 단계별 병부 각성 (Lv.1 · 3 · 5 · 7 · 10)</span>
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
                        const msStats = formatScalingStats(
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
                            <span
                              key={hid}
                              className={`px-1.5 py-0.5 rounded border font-semibold ${
                                here
                                  ? 'border-[#6AD19E] bg-[#1E3B29] text-[#9CF2C1]'
                                  : owned
                                  ? 'border-[#8D6E3E] bg-[#281C10] text-[#F5DC93]'
                                  : 'border-[#3E2E1D] bg-[#140E08] text-[#8D7A62]'
                              }`}
                            >
                              {hTpl?.name ?? hid}
                              {here ? ' (패용 중)' : owned ? ' (보유)' : ' (미보유)'}
                            </span>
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

                  {/* 1:1 Exclusive Command Seal Assignment Panel */}
                  <div
                    data-testid="seal-assignment-box"
                    className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="font-bold text-[#F3CA67] flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>군령 병부 패용 장수 (1종 1인 · 중복 불가)</span>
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
                        병부를 먼저 해금하면 보유한 장수 중 1명에게 병부를 수여할 수 있습니다.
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
                    <span>{selectedSeal.name} 병부 권능 상세</span>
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
      ) : (
        /* ======================== 병법 UI (WAR_ART) ======================== */
        <div data-testid="war-art-camp-hall" className="space-y-3">
          {/* Top War Art Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#47331E] text-xs">
            <div className="flex flex-wrap items-center gap-2 text-[#F4E1B6]">
              <span className="font-display text-sm @xl:text-base font-bold tracking-wide text-[#8AE8B8]">
                삼국지 {totalArtsCount}대 전술 병법 (병법 UI)
              </span>
              <span aria-hidden="true" className="text-[#7B6242]">·</span>
              <span className="text-[#C7B394]">{activeArtCamp.subtitle}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono-num text-[#BFA988]">
              <span>
                병법 해금{' '}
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
                <span>{showArtGuide ? '병법 체계 닫기' : '병법 체계 안내'}</span>
              </button>
            </div>
          </div>

          {showArtGuide && (
            <div
              data-testid="art-system-guide"
              className="rounded border border-[#6E5330] bg-[#19110A] p-3 grid grid-cols-1 @xl:grid-cols-3 gap-2.5 text-[11.5px]"
            >
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#8AE8B8]">① 전술 병법 · 핵심 전법 보강</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  고대 명장의 병서를 연마해{' '}
                  <strong className="text-[#6AD19E]">공격·책략·방어 관통·SP 회전율</strong>을 전폭적으로 강화하고 장수 고유의 전투 역할을 극대화합니다.
                </p>
              </div>
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#F3CA67]">② 1병법 1인 전수 (중복 불가)</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  각 병법서는{' '}
                  <strong className="text-[#FAF0DC]">고유 진본 1권</strong>만 존재하며, 한 장수도{' '}
                  <strong className="text-[#F09A8E]">단 1권의 병법</strong>만 익혀 전장에 적용할 수 있습니다.
                </p>
              </div>
              <div className="rounded border border-[#46331F] bg-[#130D07] p-2.5 space-y-1">
                <div className="font-bold text-[#F3CA67]">③ Lv.10 만렙 순차 해금 & 공명</div>
                <p className="text-[#C7B59B] leading-relaxed">
                  진영별 1단계 병법을 <strong className="text-[#6AD19E]">Lv.10(만렙)</strong>까지 연마해야 다음 단계가 열리며, 병종·군기·병부 조합으로{' '}
                  <strong className="text-[#F7DC94]">사대신기 천명 공명</strong>이 발동합니다.
                </p>
              </div>
            </div>
          )}

          {/* War Art Camp Sidebar + 3 Tiered Cards */}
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
                      className={`relative z-10 block text-[10px] tracking-widest mt-0.5 tabular-nums ${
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
                      setSelectedArtId(art.id);
                      setArtFeedback(null);
                    }}
                    className={`group relative flex flex-col justify-between overflow-hidden text-left transition-all duration-150 cursor-pointer ${
                      compact ? 'min-h-[210px]' : 'min-h-[280px]'
                    } @xl:min-h-[380px] bg-[#130D07] ${
                      isSelected
                        ? 'border-2 border-[#6AD19E] shadow-[0_0_20px_rgba(106,209,158,0.28)]'
                        : 'border-2 border-[#6B512B] hover:border-[#A88249]'
                    }`}
                  >
                    <div className="absolute inset-0 overflow-hidden bg-[#140E08]">
                      {!imgFailed ? (
                        <img
                          src={art.imageUrl}
                          alt={`${art.name} 전술 병법 일러스트`}
                          referrerPolicy="no-referrer"
                          onError={() => setFailedImages((p) => ({ ...p, [art.id]: true }))}
                          className={`w-full h-full object-cover object-top scale-[1.06] transition-transform duration-300 ease-out group-hover:scale-[1.09] ${
                            isLocked ? 'brightness-[0.72] saturate-[0.9]' : 'brightness-100'
                          }`}
                        />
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

                    <div
                      className="absolute top-12 right-3 z-20 px-2 py-0.5 rounded bg-[#18100A]/90 border text-[10px] font-bold shadow"
                      style={{
                        borderColor: art.rarityColor,
                        color: art.rarityColor,
                      }}
                    >
                      {art.rarityLabel} · {art.hanja}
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
                              ? `Lv.${st.level} 병법 완수`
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

          {/* Selected War Art Detail Workspace */}
          <div
            data-testid="art-detail-panel"
            className="rounded border border-[#6B512B] bg-[#160F08]/95 p-3 @xl:p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#4B3721]">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs @xl:text-sm font-bold text-[#F5E4BC]">
                  <span>{activeArtCamp.name}</span>
                  <span aria-hidden="true" className="text-[#786042]">·</span>
                  <span className="text-[#8AE8B8] font-display text-base">
                    {selectedArt.name} ({selectedArt.hanja})
                  </span>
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

              <div className="flex flex-wrap items-center gap-3 shrink-0 text-xs">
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
                            ? `병법 해금 (은화 ${selectedArt.unlockGold} · 교본 ${selectedArt.unlockManuals})`
                            : `${prereq.requiredName} Lv.${prereq.requiredLevel} 필요 (${prereq.currentLevel ?? 0}/${prereq.requiredLevel})`}
                        </span>
                      </button>
                    );
                  })()
                ) : selectedArtState.level >= MAX_WAR_ART_LEVEL &&
                  selectedArtState.progress >= 100 ? (
                  <span className="px-4 py-2 rounded border border-[#518569] bg-[#13241B] text-[#9AF2C4] font-bold whitespace-nowrap">
                    병법 연마 완료 (Lv.{MAX_WAR_ART_LEVEL} 최대)
                  </span>
                ) : (
                  <button
                    type="button"
                    data-testid={`train-art-${selectedArt.id}`}
                    onClick={() => handleTrainArtClick(selectedArt)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-gradient-to-b from-[#1E5C45] to-[#123B2B] hover:brightness-110 border border-[#6AD19E]/80 text-[#E7FFF2] font-bold transition-all cursor-pointer whitespace-nowrap shadow"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#8CF0BE]" />
                    <span>연마하기 +25% (은화 {selectedArt.trainGold})</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="병법 상세 전환"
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
                  <span>병법</span>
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
                  <strong className={isArtHeirloomActive ? 'text-[#6AD19E]' : 'text-[#F3CA67]'}>
                    {artWearerTpl
                      ? `${artWearerTpl.name}${isArtHeirloomActive ? ' (전승 가호 발동 중)' : ' (전수 중)'}`
                      : '미전수'}
                  </strong>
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
                        <span>{selectedArt.name} 단계별 병법 깨달음 (Lv.1 · 3 · 5 · 7 · 10)</span>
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
                        const msStats = formatScalingStats(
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
                            <span
                              key={hid}
                              className={`px-1.5 py-0.5 rounded border font-semibold ${
                                here
                                  ? 'border-[#6AD19E] bg-[#1E3B29] text-[#9CF2C1]'
                                  : owned
                                  ? 'border-[#8D6E3E] bg-[#281C10] text-[#F5DC93]'
                                  : 'border-[#3E2E1D] bg-[#140E08] text-[#8D7A62]'
                              }`}
                            >
                              {hTpl?.name ?? hid}
                              {here ? ' (전수 중)' : owned ? ' (보유)' : ' (미보유)'}
                            </span>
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

                  {/* 1:1 Exclusive War Art Assignment Panel */}
                  <div
                    data-testid="art-assignment-box"
                    className="rounded border border-[#543D24] bg-[#1E140B] p-2.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="font-bold text-[#8AE8B8] flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>전술 병법 전수 장수 (1권 1인 · 중복 불가)</span>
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
                        병법을 먼저 해금하면 보유한 장수 중 1명에게 병법을 전수할 수 있습니다.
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
      )}
    </div>
  );
};
