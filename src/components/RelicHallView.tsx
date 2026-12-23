import React, { useMemo, useState } from 'react';
import {
  ArrowUpCircle,
  ChevronRight,
  Coins,
  Crown,
  Eye,
  Flame,
  Gem,
  Lock,
  Mountain,
  Pickaxe,
  RefreshCw,
  ScrollText,
  Shield,
  Sparkles,
  Trees,
  Unlock,
  Award,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  SACRED_RELICS,
  SACRED_RELIC_ENGRAVING_SUM_BONUSES,
  SACRED_RELIC_GRADES,
  SACRED_RELIC_GRADE_META,
  SACRED_RELIC_MAP,
  SACRED_RELIC_MAX_ENGRAVING_SLOTS,
  SACRED_RELIC_MAX_LEVEL,
  SACRED_RELIC_RESONANCE_MILESTONES,
  SACRED_RELIC_STAT_META,
  ALL_SACRED_RELIC_STAT_KEYS,
  canAffordRelicCost,
  getArmySacredRelicTotals,
  getEngravingSlotStatValue,
  getRelicEngravingRollCost,
  getRelicEngravingSumAndResonance,
  getRelicGradeIndex,
  getRelicNextGrade,
  getRelicPromoteCost,
  getRelicUnlockedEngravingSlotCount,
  getRelicUpgradeCost,
  getSacredRelicResonanceEval,
  getSacredRelicSingleBonuses,
  normalizeSacredRelicsState,
} from '../data/sacredRelics';
import {
  SacredRelicCost,
  SacredRelicGrade,
  SacredRelicId,
  SacredRelicState,
  SacredRelicStatKey,
} from '../types/game';
import { SmartImg } from './SmartImg';
import { playSfx } from '../utils/sound';

export interface RelicRollFeedback {
  relicId: SacredRelicId;
  changedIndices: number[];
  hitPlus4Indices: number[];
  nonce: number;
}

interface RelicHallViewProps {
  gold: number;
  refinementStones: number;
  iron: number;
  wood: number;
  stone: number;
  classManuals: number;
  sacredRelics?: Partial<Record<SacredRelicId, SacredRelicState>>;
  compact?: boolean;
  lastRollFeedback?: RelicRollFeedback | null;
  onUpgradeRelic: (relicId: SacredRelicId) => void;
  onMaxUpgradeRelic: (relicId: SacredRelicId) => void;
  onPromoteRelic: (relicId: SacredRelicId) => void;
  onRollEngraving: (relicId: SacredRelicId) => void;
  onToggleEngravingLock: (relicId: SacredRelicId, slotIndex: number) => void;
  onUnlockAllEngravings: (relicId: SacredRelicId) => void;
}

function getRelicIcon(id: SacredRelicId, className = 'w-4 h-4') {
  switch (id) {
    case 'relic_talisman':
      return <ScrollText className={className} />;
    case 'relic_mystic_eye':
      return <Eye className={className} />;
    case 'relic_soulstone':
      return <Gem className={className} />;
    case 'relic_insignia':
      return <Shield className={className} />;
    case 'relic_token':
      return <Award className={className} />;
  }
}

function formatStatValue(key: SacredRelicStatKey, value: number): string {
  const meta = SACRED_RELIC_STAT_META[key];
  const rounded = Number.isInteger(value) ? String(value) : value.toFixed(1).replace(/\.0$/, '');
  return `+${rounded}${meta.suffix}`;
}

function getSlotTierStyle(tier: 1 | 2 | 3 | 4): {
  badge: string;
  frame: string;
  label: string;
} {
  if (tier === 4) {
    return {
      badge: 'bg-gradient-to-b from-[#FDE68A] via-[#F5B041] to-[#B45309] text-[#1A1004] border-[#FFF2B2] shadow-[0_0_12px_rgba(245,196,81,0.55)]',
      frame: 'border-[#F5C451] bg-gradient-to-r from-[#3D290D]/90 via-[#281A09]/95 to-[#1E1408]/95 shadow-[0_0_18px_rgba(245,196,81,0.22)]',
      label: '보너스 +4',
    };
  }
  if (tier === 3) {
    return {
      badge: 'bg-gradient-to-b from-[#C084FC] to-[#7E22CE] text-white border-[#E9D5FF]',
      frame: 'border-[#A855F7]/80 bg-gradient-to-r from-[#2D1844]/90 to-[#1A1026]/95',
      label: '+3',
    };
  }
  if (tier === 2) {
    return {
      badge: 'bg-gradient-to-b from-[#34D399] to-[#047857] text-[#052319] border-[#A7F3D0]',
      frame: 'border-[#10B981]/70 bg-gradient-to-r from-[#123328]/90 to-[#0C1F19]/95',
      label: '+2',
    };
  }
  return {
    badge: 'bg-gradient-to-b from-[#94A3B8] to-[#475569] text-white border-[#CBD5E1]/70',
    frame: 'border-[#4B5563]/80 bg-[#1B1D22]/90',
    label: '+1',
  };
}

function CostChipsRow({
  cost,
  resources,
}: {
  cost: SacredRelicCost;
  resources: {
    gold: number;
    refinementStones: number;
    iron: number;
    wood: number;
    stone: number;
    classManuals: number;
  };
}) {
  const entries: { key: string; label: string; need: number; have: number; icon: React.ReactNode }[] = [
    {
      key: 'gold',
      label: '금화',
      need: cost.gold,
      have: resources.gold,
      icon: <Coins className="w-3.5 h-3.5 text-[#F5C451]" />,
    },
    {
      key: 'stones',
      label: '제련석',
      need: cost.refinementStones,
      have: resources.refinementStones,
      icon: <Sparkles className="w-3.5 h-3.5 text-[#C084FC]" />,
    },
    {
      key: 'iron',
      label: '철광',
      need: cost.iron,
      have: resources.iron,
      icon: <Pickaxe className="w-3.5 h-3.5 text-[#93C5FD]" />,
    },
    {
      key: 'wood',
      label: '목재',
      need: cost.wood,
      have: resources.wood,
      icon: <Trees className="w-3.5 h-3.5 text-[#4ADE80]" />,
    },
    {
      key: 'stone',
      label: '석재',
      need: cost.stone,
      have: resources.stone,
      icon: <Mountain className="w-3.5 h-3.5 text-[#D6D3D1]" />,
    },
    {
      key: 'manuals',
      label: '병종교본',
      need: cost.classManuals,
      have: resources.classManuals,
      icon: <ScrollText className="w-3.5 h-3.5 text-[#FDBA74]" />,
    },
  ].filter((e) => e.need > 0);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {entries.map((e) => {
        const enough = e.have >= e.need;
        return (
          <div
            key={e.key}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-mono-num tabular-nums ${
              enough
                ? 'border-[#3B4A3F] bg-[#162019] text-[#D7F5DF]'
                : 'border-[#7A2D2D] bg-[#281313] text-[#FCA5A5]'
            }`}
          >
            {e.icon}
            <span className="font-sans text-[10px] opacity-85">{e.label}</span>
            <span className="font-bold">
              {e.need.toLocaleString()}
            </span>
            <span className="text-[10px] opacity-65">/{e.have.toLocaleString()}</span>
          </div>
        );
      })}
    </div>
  );
}

export const RelicHallView: React.FC<RelicHallViewProps> = ({
  gold,
  refinementStones,
  iron,
  wood,
  stone,
  classManuals,
  sacredRelics,
  compact = false,
  lastRollFeedback,
  onUpgradeRelic,
  onMaxUpgradeRelic,
  onPromoteRelic,
  onRollEngraving,
  onToggleEngravingLock,
  onUnlockAllEngravings,
}) => {
  const [selectedId, setSelectedId] = useState<SacredRelicId>('relic_talisman');
  const [showTotalSummary, setShowTotalSummary] = useState(false);

  const normRelics = useMemo(() => normalizeSacredRelicsState(sacredRelics), [sacredRelics]);
  const resources = useMemo(
    () => ({ gold, refinementStones, iron, wood, stone, classManuals }),
    [gold, refinementStones, iron, wood, stone, classManuals]
  );

  const armyTotals = useMemo(() => getArmySacredRelicTotals(normRelics), [normRelics]);
  const resonanceEval = useMemo(() => getSacredRelicResonanceEval(normRelics), [normRelics]);

  const activeDef = SACRED_RELIC_MAP[selectedId];
  const activeState = normRelics[selectedId];
  const gradeMeta = SACRED_RELIC_GRADE_META[activeState.grade];
  const gradeIdx = getRelicGradeIndex(activeState.grade);
  const nextGrade = getRelicNextGrade(activeState.grade);
  const nextGradeMeta = nextGrade ? SACRED_RELIC_GRADE_META[nextGrade] : null;
  const isMaxLevel = activeState.level >= SACRED_RELIC_MAX_LEVEL;
  const isFinalMax = isMaxLevel && !nextGrade;

  const singleBonuses = useMemo(
    () => getSacredRelicSingleBonuses(selectedId, activeState),
    [selectedId, activeState]
  );
  const upgradeCost = useMemo(
    () => (isMaxLevel ? null : getRelicUpgradeCost(selectedId, activeState)),
    [selectedId, activeState, isMaxLevel]
  );
  const promoteCost = useMemo(
    () => (isMaxLevel && nextGrade ? getRelicPromoteCost(selectedId, activeState) : null),
    [selectedId, activeState, isMaxLevel, nextGrade]
  );

  const unlockedSlotCount = getRelicUnlockedEngravingSlotCount(activeState);
  const rollCost = useMemo(() => getRelicEngravingRollCost(activeState), [activeState]);
  const engravingSum = useMemo(() => getRelicEngravingSumAndResonance(activeState), [activeState]);

  const canUpgrade = Boolean(upgradeCost && canAffordRelicCost(upgradeCost, resources));
  const canPromote = Boolean(promoteCost && canAffordRelicCost(promoteCost, resources));
  const canAffordRoll = gold >= rollCost.totalGold && refinementStones >= rollCost.totalStones;
  const canDoRoll = rollCost.canRoll && canAffordRoll;

  const activeStatRows = useMemo(
    () =>
      ALL_SACRED_RELIC_STAT_KEYS.filter(
        (k) => singleBonuses.baseAndLevel[k] > 0 || singleBonuses.engraving[k] > 0
      ),
    [singleBonuses]
  );

  const armyStatRows = useMemo(
    () => ALL_SACRED_RELIC_STAT_KEYS.filter((k) => armyTotals[k] > 0),
    [armyTotals]
  );

  const isRecentRollForThis = lastRollFeedback && lastRollFeedback.relicId === selectedId;
  const recentChangedSet = useMemo(
    () => new Set(isRecentRollForThis ? lastRollFeedback.changedIndices : []),
    [isRecentRollForThis, lastRollFeedback]
  );
  const recentPlus4Set = useMemo(
    () => new Set(isRecentRollForThis ? lastRollFeedback.hitPlus4Indices : []),
    [isRecentRollForThis, lastRollFeedback]
  );

  const plus4Chance = gradeMeta.plus4ChancePct;
  const remChance = 100 - plus4Chance;
  const plus1Chance = Math.round(remChance * 0.52);
  const plus2Chance = Math.round(remChance * 0.33);
  const plus3Chance = Math.max(1, 100 - plus4Chance - plus1Chance - plus2Chance);

  return (
    <div
      data-testid="relic-hall-view"
      className={`h-full min-h-0 flex flex-col ${compact ? 'p-2 gap-2' : 'p-3 @lg:p-4 gap-3'} bg-[#0F1115] text-[#EAE6DF]`}
    >
      {/* Header Banner + Resource Strip */}
      <div className="shrink-0 rounded-xl border border-[#4E3C27] bg-gradient-to-r from-[#1D160F] via-[#191512] to-[#151820] px-3 py-2.5 shadow-lg">
        <div className="flex flex-col @lg:flex-row @lg:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg border border-[#D4A853]/70 bg-gradient-to-b from-[#463117] to-[#23170A] flex items-center justify-center text-[#F5C451] shrink-0 shadow">
              <Gem className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-base @lg:text-lg font-black text-[#FFF2CF] tracking-tight">
                  성물전당
                </h1>
                <span className="text-[11px] font-display text-[#C7A76B] opacity-85">聖物殿堂</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#D4A853]/50 bg-[#2C2012] text-[10px] font-bold text-[#F5D689]">
                  <Crown className="w-3 h-3" />
                  오대 성물 공명: {SACRED_RELIC_GRADE_META[resonanceEval.minGrade].label}
                </span>
              </div>
              <p className="text-[11px] text-[#BFB3A0] truncate">
                5종 성물 전원 상시 버프 적용 · 등급 승급(일반→전설) 시 세공 슬롯 최대 5개 개방 · 만랩 시 세공작 해금
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { label: '금화', val: gold, icon: <Coins className="w-3.5 h-3.5 text-[#F5C451]" /> },
              { label: '제련석', val: refinementStones, icon: <Sparkles className="w-3.5 h-3.5 text-[#C084FC]" /> },
              { label: '철광', val: iron, icon: <Pickaxe className="w-3.5 h-3.5 text-[#93C5FD]" /> },
              { label: '목재', val: wood, icon: <Trees className="w-3.5 h-3.5 text-[#4ADE80]" /> },
              { label: '석재', val: stone, icon: <Mountain className="w-3.5 h-3.5 text-[#D6D3D1]" /> },
              { label: '교본', val: classManuals, icon: <ScrollText className="w-3.5 h-3.5 text-[#FDBA74]" /> },
            ].map((r) => (
              <div
                key={r.label}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#3B3126] bg-[#14110E] text-[11px] font-mono-num tabular-nums"
              >
                {r.icon}
                <span className="font-sans text-[10px] text-[#9E9384] hidden @sm:inline">{r.label}</span>
                <span className="font-bold text-[#F5EBDC]">{r.val.toLocaleString()}</span>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                playSfx('tab_switch');
                setShowTotalSummary((v) => !v);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-bold transition-colors cursor-pointer ${
                showTotalSummary
                  ? 'border-[#F5C451] bg-[#3E2C13] text-[#FFF1C7]'
                  : 'border-[#544028] bg-[#211912] text-[#DFC48F] hover:border-[#C9A04F]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>전체 버프</span>
            </button>
          </div>
        </div>

        {/* Collapsible 5-Relic Total Summary */}
        {showTotalSummary && (
          <div className="mt-2.5 pt-2.5 border-t border-[#3B2E20] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-bold text-[#F5D689]">
                오대 성물 통합 적용 버프 (전군 모든 장수 상시 반영)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SACRED_RELIC_RESONANCE_MILESTONES.map((ms) => {
                  const active = resonanceEval.minGradeIdx >= getRelicGradeIndex(ms.minGrade);
                  return (
                    <span
                      key={ms.minGrade}
                      title={ms.summary}
                      className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                        active
                          ? 'border-[#F5C451]/80 bg-[#3B2A11] text-[#FFE8A3]'
                          : 'border-[#2D2A26] bg-[#161412] text-[#6F685E]'
                      }`}
                    >
                      전원 {SACRED_RELIC_GRADE_META[ms.minGrade].label}
                    </span>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {armyStatRows.map((k) => {
                const m = SACRED_RELIC_STAT_META[k];
                return (
                  <span
                    key={k}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#323640] bg-[#14171D] text-[11px]"
                  >
                    <span className="text-[#BDB6AA]">{m.label}</span>
                    <span className="font-mono-num font-bold" style={{ color: m.color }}>
                      {formatStatValue(k, armyTotals[k])}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 5 Sacred Relic Selector Tabs */}
      <div
        role="tablist"
        aria-label="성물 5종 선택"
        className="shrink-0 grid grid-cols-5 gap-1.5 @lg:gap-2.5"
      >
        {SACRED_RELICS.map((def) => {
          const st = normRelics[def.id];
          const gm = SACRED_RELIC_GRADE_META[st.grade];
          const active = selectedId === def.id;
          const slotsOpen = getRelicUnlockedEngravingSlotCount(st);
          const hasPlus4 = st.engravingSlots.slice(0, slotsOpen).some((s) => s?.tier === 4);

          return (
            <button
              key={def.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`relic-tab-${def.id}`}
              onClick={() => {
                playSfx('tab_switch');
                setSelectedId(def.id);
              }}
              className={`relative group flex flex-col @sm:flex-row items-center gap-1.5 @lg:gap-2.5 p-1.5 @lg:p-2 rounded-xl border text-left transition-all cursor-pointer overflow-hidden ${
                active
                  ? `bg-gradient-to-b ${gm.bgClass} ${gm.borderClass} shadow-lg`
                  : 'border-[#2E2A25] bg-[#151417] hover:border-[#6A563C] hover:bg-[#1C1A1E]'
              }`}
              style={active ? { boxShadow: gm.glowStyle } : undefined}
            >
              {hasPlus4 && (
                <span
                  title="보너스 +4 세공 보유"
                  className="absolute top-1 right-1 px-1 py-0 rounded text-[9px] font-black bg-[#F5C451] text-[#1A1004] leading-tight"
                >
                  +4
                </span>
              )}
              <div
                className={`relative w-9 h-9 @lg:w-12 @lg:h-12 rounded-lg overflow-hidden border shrink-0 ${gm.borderClass}`}
              >
                <SmartImg src={def.imageUrl} alt={def.name} className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0 flex-1 flex flex-col items-center @sm:items-start">
                <div className="flex items-center gap-1 min-w-0 max-w-full">
                  <span
                    className="hidden @md:inline-flex shrink-0"
                    style={{ color: active ? gm.color : def.accentColor }}
                  >
                    {getRelicIcon(def.id, 'w-3.5 h-3.5')}
                  </span>
                  <span className="font-display font-bold text-xs @lg:text-sm text-[#FFF4DE] truncate">
                    {def.name}
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-0.5 flex-wrap justify-center @sm:justify-start">
                  <span
                    className={`px-1.5 py-0 rounded border text-[9px] @lg:text-[10px] font-bold leading-snug ${gm.badgeClass}`}
                  >
                    {gm.label}
                  </span>
                  <span className="font-mono-num text-[10px] font-bold text-[#D9CEBE]">
                    Lv.{st.level}/{SACRED_RELIC_MAX_LEVEL}
                  </span>
                </div>
                <div className="hidden @sm:flex items-center gap-0.5 mt-1">
                  {Array.from({ length: SACRED_RELIC_MAX_ENGRAVING_SLOTS }).map((_, i) => {
                    const isOpen = st.engravingUnlocked && i < slotsOpen;
                    const slot = st.engravingSlots[i];
                    return (
                      <span
                        key={i}
                        className={`w-1.5 h-1.5 rounded-full ${
                          !isOpen
                            ? 'bg-[#2B2E35]'
                            : slot?.tier === 4
                            ? 'bg-[#F5C451] shadow-[0_0_5px_#F5C451]'
                            : slot?.tier === 3
                            ? 'bg-[#C084FC]'
                            : slot?.tier === 2
                            ? 'bg-[#34D399]'
                            : slot
                            ? 'bg-[#94A3B8]'
                            : 'bg-[#4B5563]/60 border border-[#8A94A6]/50'
                        }`}
                      />
                    );
                  })}
                  <span className="ml-1 text-[9px] text-[#9A9081] font-mono-num">
                    {st.engravingUnlocked ? `${slotsOpen}/5` : '봉인'}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-0.5">
        <div className="grid grid-cols-1 @xl:grid-cols-12 gap-3 pb-4">
          {/* LEFT: Relic Enhancement & Grade Promotion */}
          <section
            className={`@xl:col-span-5 rounded-2xl border-2 bg-gradient-to-b ${gradeMeta.bgClass} ${gradeMeta.borderClass} p-3.5 @lg:p-4 flex flex-col gap-3.5 shadow-xl`}
            style={{ boxShadow: gradeMeta.glowStyle }}
          >
            {/* Relic Identity */}
            <div className="flex items-start gap-3.5">
              <div
                className={`relative w-24 h-24 @lg:w-28 @lg:h-28 rounded-xl overflow-hidden border-2 shrink-0 ${gradeMeta.borderClass} bg-[#0B0C0E] shadow-2xl`}
              >
                <SmartImg
                  src={activeDef.imageUrl}
                  alt={activeDef.name}
                  className="w-full h-full object-cover"
                />
                <span
                  className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded border text-[10px] font-black shadow ${gradeMeta.badgeClass}`}
                >
                  {gradeMeta.label}
                </span>
                {activeState.grade === 'LEGENDARY' && (
                  <span className="absolute bottom-1 right-1 text-[#F5C451] drop-shadow">
                    <Crown className="w-4 h-4" />
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span style={{ color: activeDef.accentColor }}>
                    {getRelicIcon(activeDef.id, 'w-4 h-4')}
                  </span>
                  <h2 className="font-display text-xl font-black text-[#FFF7E2]">
                    {activeDef.name}
                  </h2>
                  <span className="text-xs font-display text-[#C7B89E]">{activeDef.hanja}</span>
                </div>
                <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded border border-white/10 bg-black/30 text-[10px] font-bold text-[#E6DAC6]">
                  <span>{activeDef.categoryLabel}</span>
                  <span>·</span>
                  <span>상시 전군 버프</span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#CFC5B5]">
                  {activeDef.description}
                </p>
              </div>
            </div>

            {/* Grade Ladder: 일반 -> 고급 -> 희귀 -> 영웅 -> 전설 */}
            <div className="rounded-xl border border-white/10 bg-black/30 p-2.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#C7BBA8] mb-1.5">
                <span>등급 단계 & 세공 슬롯 개방</span>
                <span className="font-mono-num" style={{ color: gradeMeta.color }}>
                  효과 배율 ×{gradeMeta.statMult.toFixed(2).replace(/\.00$/, '')}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {SACRED_RELIC_GRADES.map((g, idx) => {
                  const m = SACRED_RELIC_GRADE_META[g];
                  const reached = idx <= gradeIdx;
                  const isCur = idx === gradeIdx;
                  return (
                    <React.Fragment key={g}>
                      <div
                        className={`flex-1 flex flex-col items-center justify-center rounded-lg border py-1 px-0.5 transition-all ${
                          isCur
                            ? `${m.badgeClass} ring-1 ring-white/40 font-black`
                            : reached
                            ? 'border-white/20 bg-white/10 text-[#EAE2D6]'
                            : 'border-white/5 bg-black/30 text-[#676158]'
                        }`}
                      >
                        <span className="text-[10px] leading-tight">{m.label}</span>
                        <span className="text-[9px] font-mono-num opacity-80">
                          {m.engravingSlots}슬롯
                        </span>
                      </div>
                      {idx < SACRED_RELIC_GRADES.length - 1 && (
                        <ChevronRight className="w-3 h-3 text-[#6B6256] shrink-0" />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* Level Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#EAE1D2]">강화 단계</span>
                <span className="font-mono-num text-sm font-black" style={{ color: gradeMeta.color }}>
                  Lv.{activeState.level} / {SACRED_RELIC_MAX_LEVEL}
                  {isMaxLevel && (
                    <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-[#F5C451]/20 border border-[#F5C451]/60 text-[#FFE8A3]">
                      만랩
                    </span>
                  )}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-black/50 border border-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${(activeState.level / SACRED_RELIC_MAX_LEVEL) * 100}%`,
                    background: `linear-gradient(90deg, ${activeDef.accentColor}, ${gradeMeta.color})`,
                  }}
                />
              </div>
            </div>

            {/* Active Buff Stats List */}
            <div className="rounded-xl border border-white/10 bg-black/35 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#FFF0CE]">현재 적용 버프 (전군)</span>
                <span className="text-[10px] text-[#A89E8E]">기본·강화 + 세공 합산</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {activeStatRows.map((k) => {
                  const m = SACRED_RELIC_STAT_META[k];
                  const baseVal = singleBonuses.baseAndLevel[k];
                  const engVal = singleBonuses.engraving[k];
                  return (
                    <div
                      key={k}
                      className="rounded-lg border border-white/10 bg-[#14161B]/90 px-2.5 py-1.5 flex items-center justify-between gap-1"
                    >
                      <span className="text-[11px] text-[#C9C1B4] truncate">{m.label}</span>
                      <div className="text-right shrink-0">
                        <div className="font-mono-num text-xs font-bold" style={{ color: m.color }}>
                          {formatStatValue(k, singleBonuses.total[k])}
                        </div>
                        {engVal > 0 && (
                          <div className="text-[9px] font-mono-num text-[#F5D689]">
                            {baseVal > 0 ? `기본 ${baseVal}+세공 ${engVal}` : `세공 ${engVal}`}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Upgrade / Promote Action Area */}
            <div className="rounded-xl border border-white/10 bg-black/35 p-3 space-y-2.5 mt-auto">
              {!isMaxLevel && upgradeCost && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#EDE4D5]">
                      Lv.{activeState.level} → Lv.{activeState.level + 1} 강화 재료
                    </span>
                    {activeState.level === SACRED_RELIC_MAX_LEVEL - 1 && !activeState.engravingUnlocked && (
                      <span className="text-[10px] font-bold text-[#7CF0C7]">
                        달성 시 세공작 3슬롯 개방!
                      </span>
                    )}
                  </div>
                  <CostChipsRow cost={upgradeCost} resources={resources} />
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      disabled={!canUpgrade}
                      data-testid="relic-upgrade-btn"
                      onClick={() => onUpgradeRelic(selectedId)}
                      className={`col-span-2 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border text-sm font-black transition-all ${
                        canUpgrade
                          ? 'border-[#E7B963] bg-gradient-to-b from-[#6B4A1E] to-[#3B260C] text-[#FFF4D4] hover:brightness-110 cursor-pointer shadow-lg'
                          : 'border-[#332E28] bg-[#1C1A18] text-[#6B645B] cursor-not-allowed'
                      }`}
                    >
                      <ArrowUpCircle className="w-4 h-4" />
                      <span>성물 강화 (+1)</span>
                    </button>
                    <button
                      type="button"
                      disabled={!canUpgrade}
                      data-testid="relic-max-upgrade-btn"
                      onClick={() => onMaxUpgradeRelic(selectedId)}
                      className={`inline-flex items-center justify-center gap-1 py-2.5 px-2 rounded-lg border text-xs font-extrabold transition-all ${
                        canUpgrade
                          ? 'border-[#5ED098]/80 bg-gradient-to-b from-[#1D523D] to-[#113124] text-[#D8FFF0] hover:brightness-110 cursor-pointer'
                          : 'border-[#332E28] bg-[#1C1A18] text-[#6B645B] cursor-not-allowed'
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" />
                      <span>연속</span>
                    </button>
                  </div>
                </>
              )}

              {isMaxLevel && nextGrade && nextGradeMeta && promoteCost && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#FFE8A3]">
                      {gradeMeta.label} 만랩 달성! → {nextGradeMeta.label} 승급 가능
                    </span>
                    {nextGradeMeta.engravingSlots > gradeMeta.engravingSlots && (
                      <span className="px-1.5 py-0.5 rounded bg-[#3ED1A5]/20 border border-[#3ED1A5]/70 text-[10px] font-bold text-[#8FF5D1]">
                        세공 슬롯 {gradeMeta.engravingSlots} → {nextGradeMeta.engravingSlots}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#CFC3AE]">
                    승급 시 기존 세공 옵션과 잠금 상태가 그대로 유지되며, 기본 버프 배율이{' '}
                    <span className="font-mono-num font-bold text-[#F5D689]">
                      ×{gradeMeta.statMult} → ×{nextGradeMeta.statMult}
                    </span>
                    로 상승합니다.
                  </p>
                  <CostChipsRow cost={promoteCost} resources={resources} />
                  <button
                    type="button"
                    disabled={!canPromote}
                    data-testid="relic-promote-btn"
                    onClick={() => onPromoteRelic(selectedId)}
                    className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border-2 text-sm font-black transition-all ${
                      canPromote
                        ? 'border-[#FFE082] bg-gradient-to-b from-[#96661D] via-[#6F4812] to-[#472D09] text-[#FFF9E6] hover:brightness-110 cursor-pointer shadow-[0_0_20px_rgba(245,196,81,0.35)]'
                        : 'border-[#3B3328] bg-[#1E1A16] text-[#70675B] cursor-not-allowed'
                    }`}
                  >
                    <Crown className="w-4 h-4" />
                    <span>{nextGradeMeta.label} 등급 승급</span>
                  </button>
                </>
              )}

              {isFinalMax && (
                <div className="flex items-center justify-center gap-2 py-2.5 rounded-lg border border-[#F5C451] bg-[#3E2A0D]/70 text-[#FFEBA8] font-display font-black text-sm">
                  <CheckCircle2 className="w-4 h-4 text-[#F5C451]" />
                  <span>전설 Lv.10 최종 만랩 달성 · 5슬롯 완전 개방</span>
                </div>
              )}
            </div>
          </section>

          {/* RIGHT: Engraving Workshop (세공작) */}
          <section className="@xl:col-span-7 rounded-2xl border border-[#443A30] bg-gradient-to-b from-[#17161B] to-[#111216] p-3.5 @lg:p-4 flex flex-col gap-3 shadow-xl">
            <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[#2E2925]">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Sparkles className="w-4 h-4 text-[#F5C451]" />
                  <h2 className="font-display text-lg font-black text-[#FFF1D0]">
                    {activeDef.name} 세공작
                  </h2>
                  <span
                    className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                      activeState.engravingUnlocked
                        ? 'border-[#3ED1A5]/70 bg-[#123328] text-[#8FF5D1]'
                        : 'border-[#4D453B] bg-[#211E1A] text-[#9E9487]'
                    }`}
                  >
                    {activeState.engravingUnlocked
                      ? `슬롯 ${unlockedSlotCount} / ${SACRED_RELIC_MAX_ENGRAVING_SLOTS} 개방`
                      : '만랩 달성 시 개방'}
                  </span>
                </div>
                <p className="text-[11px] text-[#ABA194] mt-0.5">
                  기본 +1~+3 무작위 · 보너스 극옵 <strong className="text-[#F5C451]">+4</strong> 출현 · 잠금 유지로 원하는 만큼 무한 세공
                </p>
              </div>

              {activeState.engravingUnlocked && (
                <div className="flex flex-col items-end gap-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#4B3F2E] bg-[#1F1912] text-[11px]">
                    <span className="text-[#B8AA95]">세공 합계</span>
                    <span className="font-mono-num font-black text-[#F5D689]">
                      +{engravingSum.tierSum} / {engravingSum.maxPossibleSum}
                    </span>
                  </div>
                  {engravingSum.activeTitle && (
                    <span className="text-[10px] font-bold text-[#7CF0C7]">
                      {engravingSum.activeTitle}
                    </span>
                  )}
                </div>
              )}
            </div>

            {!activeState.engravingUnlocked ? (
              <div className="flex-1 min-h-[260px] flex flex-col items-center justify-center text-center rounded-xl border border-dashed border-[#4F4334] bg-black/25 p-6 gap-3">
                <div className="w-14 h-14 rounded-2xl border border-[#5C4B34] bg-[#211A12] flex items-center justify-center text-[#C9A86A]">
                  <Lock className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#F3E5C8]">
                    세공작이 아직 봉인되어 있습니다
                  </h3>
                  <p className="text-xs text-[#AEA394] mt-1.5 max-w-md leading-relaxed">
                    좌측에서 <strong className="text-[#FFF1D0]">{activeDef.name}</strong>을(를) 현재 등급 만랩(
                    <span className="font-mono-num font-bold">Lv.{SACRED_RELIC_MAX_LEVEL}</span>)까지 강화하면{' '}
                    <strong className="text-[#7CF0C7]">세공 슬롯 3개</strong>가 즉시 열립니다.
                    이후 등급을 <strong className="text-[#60A5FA]">희귀(4슬롯)</strong> →{' '}
                    <strong className="text-[#F5C451]">전설(5슬롯 최대)</strong>까지 승급해 모든 슬롯을 개방하세요.
                  </p>
                </div>
                <div className="w-full max-w-xs space-y-1">
                  <div className="flex justify-between text-[10px] font-mono-num text-[#B5A897]">
                    <span>해금 진행도</span>
                    <span>
                      Lv.{activeState.level} / {SACRED_RELIC_MAX_LEVEL}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-black/50 border border-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#A68148] to-[#F5C451]"
                      style={{ width: `${(activeState.level / SACRED_RELIC_MAX_LEVEL) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Probability & Resonance Chips */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded border border-[#475569] bg-[#1E242E] text-[#CBD5E1] font-mono-num">
                      +1 {plus1Chance}%
                    </span>
                    <span className="px-2 py-0.5 rounded border border-[#059669] bg-[#102C23] text-[#6EE7B7] font-mono-num">
                      +2 {plus2Chance}%
                    </span>
                    <span className="px-2 py-0.5 rounded border border-[#9333EA] bg-[#28143B] text-[#D8B4FE] font-mono-num">
                      +3 {plus3Chance}%
                    </span>
                    <span className="px-2 py-0.5 rounded border border-[#F5C451] bg-[#3E2A0D] text-[#FFE8A3] font-bold font-mono-num">
                      보너스 +4 {plus4Chance}%
                    </span>
                  </div>
                  <span className="text-[#9E9385] font-mono-num">
                    누적 세공 {activeState.totalRerolls.toLocaleString()}회
                  </span>
                </div>

                {/* Recent +4 Celebration Toast */}
                {isRecentRollForThis && lastRollFeedback.hitPlus4Indices.length > 0 && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#F5C451] bg-gradient-to-r from-[#4A320C] via-[#3A2709] to-[#261907] text-[#FFF0BD] text-xs font-extrabold shadow-[0_0_20px_rgba(245,196,81,0.3)]">
                    <Crown className="w-4 h-4 text-[#F5C451] shrink-0" />
                    <span>
                      대박! 보너스 극옵 <strong className="text-[#FDE047]">+4</strong> 세공 획득! (
                      {lastRollFeedback.hitPlus4Indices.map((i) => `${i + 1}번`).join(', ')} 슬롯)
                    </span>
                  </div>
                )}

                {/* 5 Engraving Slots */}
                <div className="space-y-2">
                  {Array.from({ length: SACRED_RELIC_MAX_ENGRAVING_SLOTS }).map((_, idx) => {
                    const isSlotUnlocked = idx < unlockedSlotCount;
                    const slot = activeState.engravingSlots[idx];
                    const requiredGradeLabel = idx === 3 ? '희귀' : idx === 4 ? '전설' : '일반';
                    const isHighlighted = recentChangedSet.has(idx);
                    const isHitPlus4 = recentPlus4Set.has(idx);

                    if (!isSlotUnlocked) {
                      return (
                        <div
                          key={idx}
                          data-testid={`engraving-slot-${idx}`}
                          className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border border-dashed border-[#34302C] bg-[#121215]/70 text-[#726A60]"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-lg border border-[#2F2B27] bg-[#18171A] flex items-center justify-center shrink-0">
                              <Lock className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-xs font-bold">세공 슬롯 {idx + 1} (잠김)</div>
                              <div className="text-[11px] text-[#857B6E]">
                                {requiredGradeLabel} 등급 승급 시 자동 개방됩니다
                              </div>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                              SACRED_RELIC_GRADE_META[idx === 3 ? 'RARE' : 'LEGENDARY'].badgeClass
                            } opacity-65`}
                          >
                            {requiredGradeLabel} 필요
                          </span>
                        </div>
                      );
                    }

                    if (!slot) {
                      return (
                        <div
                          key={idx}
                          data-testid={`engraving-slot-${idx}`}
                          className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border border-dashed border-[#574A38] bg-[#1A1815]/80"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-lg border border-[#5B4B35] bg-[#241E15] flex items-center justify-center text-[#D4A853] font-mono-num font-black text-xs shrink-0">
                              #{idx + 1}
                            </div>
                            <div>
                              <div className="text-xs font-bold text-[#E6D6BC]">
                                세공 슬롯 {idx + 1} · 개방됨
                              </div>
                              <div className="text-[11px] text-[#A89A84]">
                                미세공 상태 — 아래 [무한 세공 돌리기]로 옵션을 부여하세요
                              </div>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded border border-[#5D5242] bg-[#24201A] text-[10px] font-bold text-[#CFC2AF]">
                            대기
                          </span>
                        </div>
                      );
                    }

                    const tierStyle = getSlotTierStyle(slot.tier);
                    const statMeta = SACRED_RELIC_STAT_META[slot.statKey];
                    const baseVal = getEngravingSlotStatValue(selectedId, slot);
                    const finalVal = Number((baseVal * (1 + engravingSum.bonusMult)).toFixed(1));
                    const isPlus4 = slot.tier === 4;

                    return (
                      <div
                        key={idx}
                        data-testid={`engraving-slot-${idx}`}
                        className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl border transition-all ${
                          tierStyle.frame
                        } ${slot.locked ? 'ring-1 ring-[#F5C451]/65' : ''} ${
                          isHitPlus4
                            ? 'ring-2 ring-[#FDE047] scale-[1.01]'
                            : isHighlighted
                            ? 'ring-1 ring-white/50'
                            : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div
                            className={`px-2 min-w-[54px] h-9 rounded-lg border flex flex-col items-center justify-center font-mono-num font-black text-xs shrink-0 ${tierStyle.badge}`}
                          >
                            {isPlus4 ? (
                              <>
                                <span className="text-[8px] leading-none tracking-tight">BONUS</span>
                                <span className="text-sm leading-none">+4</span>
                              </>
                            ) : (
                              <span className="text-sm">+{slot.tier}</span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] font-mono-num text-[#9E9588]">
                                #{idx + 1}
                              </span>
                              <span className="text-xs @sm:text-sm font-extrabold text-[#FFF5E2]">
                                {statMeta.label}
                              </span>
                              <span
                                className="font-mono-num text-xs @sm:text-sm font-black"
                                style={{ color: statMeta.color }}
                              >
                                {formatStatValue(slot.statKey, finalVal)}
                              </span>
                              {engravingSum.bonusMult > 0 && (
                                <span className="text-[9px] font-mono-num text-[#7CF0C7]">
                                  (조율 +{Math.round(engravingSum.bonusMult * 100)}%)
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-[#B7AB99] mt-0.5 flex items-center gap-1.5 flex-wrap">
                              <span>
                                {isPlus4
                                  ? '전설급 극옵! 잠금 시 고액 할증이 적용됩니다'
                                  : `세공 단계 ${tierStyle.label} (잠금 시 유지)`}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          data-testid={`engraving-lock-${idx}`}
                          onClick={() => {
                            playSfx('tab_switch');
                            onToggleEngravingLock(selectedId, idx);
                          }}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-extrabold transition-all shrink-0 cursor-pointer ${
                            slot.locked
                              ? isPlus4
                                ? 'border-[#F5C451] bg-[#5C3D0E] text-[#FFF1B8] hover:bg-[#704A12]'
                                : 'border-[#D4A853] bg-[#3E2E17] text-[#FBE6AC] hover:bg-[#4F3B1D]'
                              : 'border-[#474139] bg-[#1F1D1A] text-[#C6BCAE] hover:border-[#8D7652] hover:text-[#FFF0D2]'
                          }`}
                        >
                          {slot.locked ? (
                            <>
                              <Lock className="w-3.5 h-3.5" />
                              <span>잠김</span>
                            </>
                          ) : (
                            <>
                              <Unlock className="w-3.5 h-3.5" />
                              <span>잠금</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Engraving Resonance Ladder */}
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[10px] font-bold text-[#9C9182]">세공 조율:</span>
                  {SACRED_RELIC_ENGRAVING_SUM_BONUSES.map((ms) => {
                    const hit = engravingSum.tierSum >= ms.minSum;
                    return (
                      <span
                        key={ms.minSum}
                        className={`px-1.5 py-0.5 rounded border text-[10px] font-mono-num ${
                          hit
                            ? 'border-[#3ED1A5]/70 bg-[#123328] text-[#8FF5D1] font-bold'
                            : 'border-[#2D2B28] bg-[#151416] text-[#6E675E]'
                        }`}
                      >
                        합+{ms.minSum} → +{Math.round(ms.bonusMult * 100)}%
                      </span>
                    );
                  })}
                </div>

                {/* Cost Breakdown & Infinite Roll Button */}
                <div className="mt-auto rounded-xl border border-[#493D2D] bg-[#12100E]/90 p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono-num tabular-nums">
                      <span className="text-[#C8BCA9]">
                        기본 금화 <strong className="text-[#F5E6C8]">{rollCost.baseGold.toLocaleString()}</strong>
                      </span>
                      {rollCost.normalLockGold > 0 && (
                        <span className="text-[#D4B483]">
                          일반 잠금 <strong className="text-[#F5D689]">+{rollCost.normalLockGold.toLocaleString()}</strong>
                        </span>
                      )}
                      {rollCost.plus4SurchargeGold > 0 && (
                        <span className="inline-flex items-center gap-1 text-[#FCA5A5] font-bold">
                          <AlertTriangle className="w-3.5 h-3.5 text-[#F59E0B]" />
                          +4 잠금 고액 할증 +{rollCost.plus4SurchargeGold.toLocaleString()}G
                        </span>
                      )}
                    </div>
                    {rollCost.lockedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => onUnlockAllEngravings(selectedId)}
                        className="text-[10px] font-bold text-[#CFC2AE] underline hover:text-[#FFF0CE] cursor-pointer"
                      >
                        잠금 전체 해제 ({rollCost.lockedCount})
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-mono-num font-bold ${
                          gold >= rollCost.totalGold
                            ? 'border-[#54462A] bg-[#241D11] text-[#FFE8A3]'
                            : 'border-[#7A2D2D] bg-[#281313] text-[#FCA5A5]'
                        }`}
                      >
                        <Coins className="w-3.5 h-3.5 text-[#F5C451]" />
                        <span>{rollCost.totalGold.toLocaleString()}</span>
                        <span className="text-[10px] font-normal opacity-75">/{gold.toLocaleString()}</span>
                      </div>
                      <div
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-mono-num font-bold ${
                          refinementStones >= rollCost.totalStones
                            ? 'border-[#47335C] bg-[#21162C] text-[#E4C2FF]'
                            : 'border-[#7A2D2D] bg-[#281313] text-[#FCA5A5]'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#C084FC]" />
                        <span>{rollCost.totalStones}</span>
                        <span className="text-[10px] font-normal opacity-75">/{refinementStones}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canDoRoll}
                      data-testid="relic-roll-engraving-btn"
                      onClick={() => onRollEngraving(selectedId)}
                      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border-2 text-sm font-black transition-all ${
                        canDoRoll
                          ? rollCost.lockedPlus4Count > 0
                            ? 'border-[#FDE047] bg-gradient-to-b from-[#A64B17] via-[#7A2F0D] to-[#4A1B06] text-[#FFF8DC] hover:brightness-110 cursor-pointer shadow-[0_0_20px_rgba(245,158,11,0.35)]'
                            : 'border-[#5ED098] bg-gradient-to-b from-[#1F6A4F] to-[#113D2D] text-[#EAFFF6] hover:brightness-110 cursor-pointer shadow-lg'
                          : 'border-[#332F2B] bg-[#1C1A19] text-[#6B645C] cursor-not-allowed'
                      }`}
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>
                        {!rollCost.canRoll
                          ? '최소 1슬롯 해제 필요'
                          : '무한 세공 돌리기'}
                      </span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
