import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Gift,
  Lock,
  RotateCcw,
  Search,
  Sparkles,
  Users,
  X,
  ArrowUpDown,
} from 'lucide-react';
import type {
  GameSaveState,
  HeroInstance,
  HistoricalBondCategory,
  ModernUnionCategory,
  UnifiedCollectionState,
} from '../types/game';
import { HERO_TEMPLATES } from '../data/gameData';
import {
  ALL_HERO_COLLECTION_ENTRIES,
  BOND_CATEGORY_META,
  HERO_COMBO_COLLECTIONS,
  HISTORICAL_BOND_DEFS,
  MODERN_UNION_GROUPS,
  UNION_CATEGORY_META,
  formatBonusPayloadShort,
} from '../data/historicalBondsAndCollection';
import {
  computeUnifiedCollectionBonuses,
  isComboCollectionUnlocked,
  isUnionGroupUnlocked,
  normalizeUnifiedCollectionState,
} from '../utils/collectionSystem';
import { HeroPortrait } from './HeroPortrait';
import { resolveHeroPortraitUrl } from '../utils/combatMath';
import { useDetailInspect } from '../context/DetailInspectContext';

type HubTab = 'BONDS' | 'HEROES' | 'COMBOS' | 'UNION';

interface HistoricalBondUnionHubProps {
  roster: Record<string, HeroInstance>;
  heroMaterials: Record<string, number>;
  collectionState?: UnifiedCollectionState;
  saveSnapshot?: GameSaveState;
  compact?: boolean;
  onRegisterBondSlot?: (bondId: string, heroId: string) => { ok: boolean; message: string };
  onClaimCollectionReward?: (collectionId: string) => { ok: boolean; message: string };
  onClaimUnionReward?: (unionId: string) => { ok: boolean; message: string };
  onOpenRecruit?: () => void;
  onOpenFamilyChronicle?: () => void;
}

const FACTION_LABEL: Record<string, string> = {
  SHU: '촉',
  WEI: '위',
  WU: '오',
  WARLORD: '군웅',
};

const FACTION_FRAME: Record<string, string> = {
  SHU: 'border-[#3E8E5A]/80 bg-[#132018]',
  WEI: 'border-[#4B79B8]/80 bg-[#131A26]',
  WU: 'border-[#C85B48]/80 bg-[#251614]',
  WARLORD: 'border-[#C99C4A]/80 bg-[#231B12]',
};

const GRADE_BADGE_COLOR: Record<string, string> = {
  EX: 'text-[#F472B6] border-[#F472B6]/60 bg-[#2D1422]',
  S: 'text-[#F5D689] border-[#D4A853]/70 bg-[#2A2011]',
  A: 'text-[#93C5FD] border-[#60A5FA]/60 bg-[#132030]',
  B: 'text-[#CBD5E1] border-[#64748B]/60 bg-[#1B222C]',
};

export const HistoricalBondUnionHub: React.FC<HistoricalBondUnionHubProps> = ({
  roster,
  heroMaterials,
  collectionState,
  saveSnapshot,
  compact = false,
  onRegisterBondSlot,
  onClaimCollectionReward,
  onClaimUnionReward,
  onOpenRecruit,
  onOpenFamilyChronicle,
}) => {
  const { inspectHero } = useDetailInspect();
  const [hubTab, setHubTab] = useState<HubTab>('BONDS');
  const [search, setSearch] = useState('');
  const [bondCat, setBondCat] = useState<'ALL' | HistoricalBondCategory>('ALL');
  const [bondSort, setBondSort] = useState<'ACTIONABLE' | 'UNFINISHED' | 'DEFAULT'>('ACTIONABLE');
  const [heroFaction, setHeroFaction] = useState<'ALL' | 'SHU' | 'WEI' | 'WU' | 'WARLORD'>('ALL');
  const [heroOwnedFilter, setHeroOwnedFilter] = useState<'ALL' | 'OWNED' | 'MISSING'>('ALL');
  const [unionCat, setUnionCat] = useState<'ALL' | ModernUnionCategory>('ALL');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const normalized = useMemo(
    () => normalizeUnifiedCollectionState(collectionState, roster, saveSnapshot?.bonds),
    [collectionState, roster, saveSnapshot?.bonds]
  );

  const acquiredSet = useMemo(() => new Set(normalized.acquiredHeroIds), [normalized.acquiredHeroIds]);
  const completedBondSet = useMemo(() => new Set(normalized.completedBondIds), [normalized.completedBondIds]);
  const claimedColSet = useMemo(() => new Set(normalized.claimedCollectionIds), [normalized.claimedCollectionIds]);
  const claimedUnionSet = useMemo(() => new Set(normalized.claimedUnionIds), [normalized.claimedUnionIds]);

  const bonusSummary = useMemo(
    () => computeUnifiedCollectionBonuses(normalized),
    [normalized]
  );

  const actionableBondCount = useMemo(
    () =>
      HISTORICAL_BOND_DEFS.filter((b) => {
        if (completedBondSet.has(b.id)) return false;
        const filled = new Set(normalized.registeredBondSlots[b.id] ?? []);
        return b.members.some((m) => !filled.has(m) && (heroMaterials[m] ?? 0) >= 1);
      }).length,
    [completedBondSet, normalized.registeredBondSlots, heroMaterials]
  );

  const claimableComboCount = useMemo(
    () =>
      HERO_COMBO_COLLECTIONS.filter(
        (c) => !claimedColSet.has(c.id) && isComboCollectionUnlocked(normalized, c.id)
      ).length,
    [claimedColSet, normalized]
  );

  const claimableUnionCount = useMemo(
    () =>
      MODERN_UNION_GROUPS.filter(
        (u) => !claimedUnionSet.has(u.id) && isUnionGroupUnlocked(normalized, u.id).unlocked
      ).length,
    [claimedUnionSet, normalized]
  );

  const totalGoals =
    HISTORICAL_BOND_DEFS.length +
    ALL_HERO_COLLECTION_ENTRIES.length +
    HERO_COMBO_COLLECTIONS.length +
    MODERN_UNION_GROUPS.length;
  const totalDone =
    bonusSummary.sourceCounts.historicalBonds +
    bonusSummary.sourceCounts.heroCollection +
    bonusSummary.sourceCounts.comboCollection +
    bonusSummary.sourceCounts.unionGroups;
  const totalPct = totalGoals > 0 ? Math.round((totalDone / totalGoals) * 100) : 0;

  const q = search.trim().toLowerCase();

  const filteredBonds = useMemo(() => {
    const list = HISTORICAL_BOND_DEFS.filter((b) => {
      if (bondCat !== 'ALL' && b.category !== bondCat) return false;
      if (q) {
        const hitTitle = b.title.toLowerCase().includes(q) || b.description.toLowerCase().includes(q);
        const hitMember = b.members.some((m) => (HERO_TEMPLATES[m]?.name ?? '').toLowerCase().includes(q));
        if (!hitTitle && !hitMember) return false;
      }
      return true;
    });
    return list.sort((a, b) => {
      const doneA = completedBondSet.has(a.id) ? 1 : 0;
      const doneB = completedBondSet.has(b.id) ? 1 : 0;
      const filledA = new Set(normalized.registeredBondSlots[a.id] ?? []);
      const filledB = new Set(normalized.registeredBondSlots[b.id] ?? []);
      const canRegA = !doneA && a.members.some((m) => !filledA.has(m) && (heroMaterials[m] ?? 0) >= 1) ? 1 : 0;
      const canRegB = !doneB && b.members.some((m) => !filledB.has(m) && (heroMaterials[m] ?? 0) >= 1) ? 1 : 0;

      if (bondSort === 'ACTIONABLE') {
        if (canRegA !== canRegB) return canRegB - canRegA;
        if (doneA !== doneB) return doneA - doneB;
      } else if (bondSort === 'UNFINISHED') {
        if (doneA !== doneB) return doneA - doneB;
        const pctA = filledA.size / a.members.length;
        const pctB = filledB.size / b.members.length;
        if (pctA !== pctB) return pctB - pctA;
      }
      return 0;
    });
  }, [bondCat, q, bondSort, completedBondSet, normalized.registeredBondSlots, heroMaterials]);

  const filteredHeroes = useMemo(() => {
    return ALL_HERO_COLLECTION_ENTRIES.filter((entry) => {
      const tpl = HERO_TEMPLATES[entry.heroId];
      if (!tpl) return false;
      if (heroFaction !== 'ALL' && tpl.faction !== heroFaction) return false;
      const owned = acquiredSet.has(entry.heroId);
      if (heroOwnedFilter === 'OWNED' && !owned) return false;
      if (heroOwnedFilter === 'MISSING' && owned) return false;
      if (q) {
        const hit =
          tpl.name.toLowerCase().includes(q) ||
          entry.roleTag.toLowerCase().includes(q) ||
          entry.bonusLabel.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    }).sort((a, b) => {
      const ownA = acquiredSet.has(a.heroId) ? 1 : 0;
      const ownB = acquiredSet.has(b.heroId) ? 1 : 0;
      if (ownA !== ownB) return ownB - ownA;
      return (HERO_TEMPLATES[a.heroId]?.name ?? '').localeCompare(HERO_TEMPLATES[b.heroId]?.name ?? '', 'ko');
    });
  }, [heroFaction, heroOwnedFilter, q, acquiredSet]);

  const filteredCombos = useMemo(() => {
    return HERO_COMBO_COLLECTIONS.filter((c) => {
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.members.some((m) => (HERO_TEMPLATES[m]?.name ?? '').toLowerCase().includes(q))
      );
    }).sort((a, b) => {
      const claimA = !claimedColSet.has(a.id) && isComboCollectionUnlocked(normalized, a.id) ? 1 : 0;
      const claimB = !claimedColSet.has(b.id) && isComboCollectionUnlocked(normalized, b.id) ? 1 : 0;
      if (claimA !== claimB) return claimB - claimA;
      const doneA = claimedColSet.has(a.id) ? 1 : 0;
      const doneB = claimedColSet.has(b.id) ? 1 : 0;
      return doneA - doneB;
    });
  }, [q, claimedColSet, normalized]);

  const filteredUnions = useMemo(() => {
    return MODERN_UNION_GROUPS.filter((u) => {
      if (unionCat !== 'ALL' && u.category !== unionCat) return false;
      if (!q) return true;
      return (
        u.title.toLowerCase().includes(q) ||
        u.description.toLowerCase().includes(q) ||
        u.members.some((m) => (HERO_TEMPLATES[m]?.name ?? '').toLowerCase().includes(q))
      );
    }).sort((a, b) => {
      const claimA = !claimedUnionSet.has(a.id) && isUnionGroupUnlocked(normalized, a.id).unlocked ? 1 : 0;
      const claimB = !claimedUnionSet.has(b.id) && isUnionGroupUnlocked(normalized, b.id).unlocked ? 1 : 0;
      if (claimA !== claimB) return claimB - claimA;
      const doneA = claimedUnionSet.has(a.id) ? 1 : 0;
      const doneB = claimedUnionSet.has(b.id) ? 1 : 0;
      return doneA - doneB;
    });
  }, [unionCat, q, claimedUnionSet, normalized]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const hasActiveFilter =
    Boolean(search.trim()) ||
    (hubTab === 'BONDS' && bondCat !== 'ALL') ||
    (hubTab === 'HEROES' && (heroFaction !== 'ALL' || heroOwnedFilter !== 'ALL')) ||
    (hubTab === 'UNION' && unionCat !== 'ALL');

  const resetFilters = () => {
    setSearch('');
    setBondCat('ALL');
    setHeroFaction('ALL');
    setHeroOwnedFilter('ALL');
    setUnionCat('ALL');
  };

  const showToast = (res: { ok: boolean; message: string }) => {
    setFeedback(res);
  };

  const renderHeroPortraitSrc = (heroId: string) =>
    resolveHeroPortraitUrl(roster[heroId] ?? heroId, {
      inventory: saveSnapshot?.inventory,
      specialRegiments: saveSnapshot?.specialRegiments,
      fallbackUrl: HERO_TEMPLATES[heroId]?.portraitUrl,
    });

  const activeBonusText = formatBonusPayloadShort(bonusSummary);

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-4'}>
      {/* Summary Header */}
      <div className="rounded-xl bg-gradient-to-br from-[#231910] via-[#1B130D] to-[#140F0A] border-2 border-[#8F6B32] p-3.5 @xl:p-4 shadow-lg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h2 className="text-sm @xl:text-base font-black text-[#FFE9B3] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F5D689]" />
              역사 인연 · 장수 컬렉션 · 유니온 통합관
            </h2>
            <p className="text-[11px] text-[#CBBAA0] mt-0.5">
              최초 획득 기록은 영구 보존되며, 역사적 인연은 중복 장수 조각 1개를 소모해 슬롯에 등록합니다.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right">
              <div className="text-[10px] text-[#C2B097]">통합 달성률</div>
              <div className="text-sm font-black font-mono-num text-[#F5D689]">
                {totalPct}% <span className="text-[11px] text-[#A2937E] font-normal">({totalDone}/{totalGoals})</span>
              </div>
            </div>
            {onOpenFamilyChronicle && (
              <button
                type="button"
                data-testid="hub-open-family-btn"
                onClick={onOpenFamilyChronicle}
                className="px-2.5 py-1.5 rounded-lg bg-[#1A130D] border border-[#6E5333] text-[11px] font-bold text-[#DFD1BC] hover:border-[#D4A853] hover:text-[#FFE9B3] cursor-pointer whitespace-nowrap"
              >
                가족 연대기 · 배치판
              </button>
            )}
            {onOpenRecruit && (
              <button
                type="button"
                onClick={onOpenRecruit}
                className="px-2.5 py-1.5 rounded-lg bg-[#2D2114] border border-[#D4A853] text-[11px] font-bold text-[#F5D689] hover:bg-[#3A2B1A] cursor-pointer whitespace-nowrap"
              >
                명장 모집
              </button>
            )}
          </div>
        </div>

        {/* Global progress bar */}
        <div className="h-2 rounded-full bg-[#120D09] border border-[#4E3B29] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#8F6B32] via-[#D4A853] to-[#FFE9B3] transition-all duration-300"
            style={{ width: `${totalPct}%` }}
          />
        </div>

        {/* Cumulative active bonuses */}
        <div className="rounded-lg bg-[#140F0A]/90 border border-[#4E3B29] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="font-bold text-[#D4A853]">누적 영구 보너스</span>
          <span className="text-[#E6DAC5] font-mono-num">{activeBonusText}</span>
        </div>

        {/* 4 Pillar Sub-Tabs */}
        <div className="grid grid-cols-2 @md:grid-cols-4 gap-1.5">
          {(
            [
              {
                id: 'BONDS',
                label: '역사적 인연',
                sub: `${bonusSummary.sourceCounts.historicalBonds}/${HISTORICAL_BOND_DEFS.length}`,
                badge: actionableBondCount,
              },
              {
                id: 'HEROES',
                label: '장수 컬렉션',
                sub: `${bonusSummary.sourceCounts.heroCollection}/${ALL_HERO_COLLECTION_ENTRIES.length}`,
                badge: 0,
              },
              {
                id: 'COMBOS',
                label: '조합 컬렉션',
                sub: `${bonusSummary.sourceCounts.comboCollection}/${HERO_COMBO_COLLECTIONS.length}`,
                badge: claimableComboCount,
              },
              {
                id: 'UNION',
                label: '유니온',
                sub: `${bonusSummary.sourceCounts.unionGroups}/${MODERN_UNION_GROUPS.length}`,
                badge: claimableUnionCount,
              },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setHubTab(t.id);
                setFeedback(null);
              }}
              className={`relative px-2.5 py-2 rounded-lg border text-left transition-all cursor-pointer ${
                hubTab === t.id
                  ? 'bg-gradient-to-b from-[#C99C4A] to-[#8F6B32] border-[#FFE4A0] text-[#1A120A] shadow'
                  : 'bg-[#17110C] border-[#4E3B29] text-[#E6DAC5] hover:border-[#9B7741]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-extrabold">{t.label}</span>
                {t.badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-[#DC2626] text-white text-[10px] font-black leading-none animate-pulse">
                    {t.badge}
                  </span>
                )}
              </div>
              <div
                className={`text-[10.5px] font-mono-num mt-0.5 ${
                  hubTab === t.id ? 'text-[#2D1F0D] font-bold' : 'text-[#A8947A]'
                }`}
              >
                {t.sub}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Feedback toast */}
      {feedback && (
        <div
          className={`px-3.5 py-2.5 rounded-lg border text-xs font-bold flex items-center justify-between gap-2 ${
            feedback.ok
              ? 'bg-[#13261E] border-[#10B981]/80 text-[#6EE7B7]'
              : 'bg-[#2B1515] border-[#DC2626]/80 text-[#FCA5A5]'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-current opacity-80 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Search & Filter Row */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#1A130D] border border-[#5B4532] p-2.5">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 text-[#A8947A] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="장수명 · 인연명 · 효과 검색..."
            className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-[#140F0B] border border-[#4E3B29] focus:border-[#D4A853] outline-none text-xs text-[#FFF3D6] placeholder:text-[#7D6C58]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#A8947A] hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {hubTab === 'BONDS' && (
          <>
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {(['ALL', 'HISTORICAL', 'FACTION', 'RIVAL', 'GROUP', 'IF'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setBondCat(cat)}
                  className={`px-2 py-1 rounded text-[11px] font-bold border whitespace-nowrap cursor-pointer ${
                    bondCat === cat
                      ? 'bg-[#D4A853] border-[#FFE4A0] text-[#17110A]'
                      : 'bg-[#140F0B] border-[#443325] text-[#C2B097] hover:text-white'
                  }`}
                >
                  {cat === 'ALL' ? '전체' : BOND_CATEGORY_META[cat].label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setBondSort((s) =>
                  s === 'ACTIONABLE' ? 'UNFINISHED' : s === 'UNFINISHED' ? 'DEFAULT' : 'ACTIONABLE'
                )
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#5B4532] bg-[#140F0B] text-[11px] font-bold text-[#F5D689] cursor-pointer whitespace-nowrap"
            >
              <ArrowUpDown className="w-3 h-3" />
              {bondSort === 'ACTIONABLE'
                ? '등록가능 우선'
                : bondSort === 'UNFINISHED'
                ? '미완성 우선'
                : '기본 정렬'}
            </button>
          </>
        )}

        {hubTab === 'HEROES' && (
          <div className="flex flex-wrap items-center gap-1">
            {(['ALL', 'SHU', 'WEI', 'WU', 'WARLORD'] as const).map((fac) => (
              <button
                key={fac}
                type="button"
                onClick={() => setHeroFaction(fac)}
                className={`px-2 py-1 rounded text-[11px] font-bold border cursor-pointer ${
                  heroFaction === fac
                    ? 'bg-[#D4A853] border-[#FFE4A0] text-[#17110A]'
                    : 'bg-[#140F0B] border-[#443325] text-[#C2B097]'
                }`}
              >
                {fac === 'ALL' ? '전체' : FACTION_LABEL[fac]}
              </button>
            ))}
            {(['ALL', 'OWNED', 'MISSING'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setHeroOwnedFilter(st)}
                className={`px-2 py-1 rounded text-[11px] font-bold border cursor-pointer ${
                  heroOwnedFilter === st
                    ? 'bg-[#2C2014] border-[#F5D689] text-[#FFE4A0]'
                    : 'bg-[#140F0B] border-[#443325] text-[#A8947A]'
                }`}
              >
                {st === 'ALL' ? '전체상태' : st === 'OWNED' ? '획득' : '미획득'}
              </button>
            ))}
          </div>
        )}

        {hubTab === 'UNION' && (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {(['ALL', 'FACTION', 'ERA', 'EVENT', 'ROLE', 'RIVAL'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setUnionCat(cat)}
                className={`px-2 py-1 rounded text-[11px] font-bold border whitespace-nowrap cursor-pointer ${
                  unionCat === cat
                    ? 'bg-[#D4A853] border-[#FFE4A0] text-[#17110A]'
                    : 'bg-[#140F0B] border-[#443325] text-[#C2B097]'
                }`}
              >
                {cat === 'ALL' ? '전체' : UNION_CATEGORY_META[cat].label}
              </button>
            ))}
          </div>
        )}

        {hasActiveFilter && (
          <button
            type="button"
            data-testid="hub-reset-filters-btn"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#7E613B] bg-[#241A12] text-[11px] font-bold text-[#FFE9B3] hover:bg-[#332418] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            필터 초기화
          </button>
        )}
      </div>

      {/* TAB 1: HISTORICAL BONDS (Duplicate token registration) */}
      {hubTab === 'BONDS' && (
        filteredBonds.length === 0 ? (
          <div data-testid="hub-empty-state" className="rounded-xl border border-[#5B4532] bg-[#18120C] px-4 py-10 text-center space-y-3">
            <p className="text-xs font-bold text-[#CBBAA0]">검색 · 필터 조건에 맞는 역사적 인연이 없습니다.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2D2114] border border-[#D4A853] text-xs font-bold text-[#F5D689] hover:bg-[#3A2B1A] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 검색 · 필터 초기화
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 @lg:grid-cols-2 gap-3">
          {filteredBonds.map((bond) => {
            const catMeta = BOND_CATEGORY_META[bond.category];
            const filledArr = normalized.registeredBondSlots[bond.id] ?? [];
            const filledSet = new Set(filledArr);
            const isComplete = completedBondSet.has(bond.id);
            const pct = Math.round((filledSet.size / bond.members.length) * 100);

            return (
              <div
                key={bond.id}
                className={`rounded-xl border-2 p-3.5 space-y-3 transition-all ${
                  isComplete
                    ? 'bg-gradient-to-br from-[#1B2B22] to-[#131D17] border-[#4CA97E]/85 shadow-md'
                    : 'bg-gradient-to-br from-[#201710] to-[#150F0B] border-[#5B4532]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-black border"
                        style={{
                          color: catMeta.color,
                          backgroundColor: catMeta.bg,
                          borderColor: catMeta.border,
                        }}
                      >
                        {catMeta.label}
                      </span>
                      <h3 className="text-sm font-black text-[#FFF3D6]">{bond.title}</h3>
                    </div>
                    <p className="text-[11px] text-[#CBBAA0] mt-1">{bond.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`text-xs font-black font-mono-num ${
                        isComplete ? 'text-[#6EE7B7]' : 'text-[#F5D689]'
                      }`}
                    >
                      {isComplete ? '완성' : `${filledSet.size}/${bond.members.length}`}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 rounded-full bg-[#0F0B08] border border-[#3E3022] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isComplete
                        ? 'bg-gradient-to-r from-[#34D399] to-[#6EE7B7]'
                        : 'bg-gradient-to-r from-[#9B7741] to-[#F5D689]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Member slots connected with horizontal SVG line */}
                <div className="relative flex flex-wrap items-center justify-center gap-2.5 py-1.5">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden @sm:block absolute left-8 right-8 top-1/2 -translate-y-1/2 h-[2px]"
                    style={{
                      background: isComplete
                        ? 'linear-gradient(90deg, transparent, #34D399, transparent)'
                        : `linear-gradient(90deg, transparent, ${catMeta.border}, transparent)`,
                    }}
                  />
                  {bond.members.map((hid) => {
                    const tpl = HERO_TEMPLATES[hid];
                    if (!tpl) return null;
                    const registered = filledSet.has(hid);
                    const dupCount = heroMaterials[hid] ?? 0;
                    const canRegister = !registered && dupCount >= 1;
                    const acquired = acquiredSet.has(hid);

                    return (
                      <div
                        key={hid}
                        className="relative z-10 flex flex-col items-center gap-1 min-w-[66px]"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (canRegister && onRegisterBondSlot) {
                              showToast(onRegisterBondSlot(bond.id, hid));
                            } else {
                              inspectHero(hid);
                            }
                          }}
                          className={`relative rounded-xl p-1 border-2 transition-all cursor-pointer ${
                            registered
                              ? 'border-[#34D399] bg-[#13261E] shadow-[0_0_10px_rgba(52,211,153,0.28)]'
                              : canRegister
                              ? 'border-[#F5D689] bg-[#2D2114] ring-2 ring-[#F5D689]/40 animate-pulse'
                              : acquired
                              ? 'border-[#6B5439] bg-[#1A130D]'
                              : 'border-[#382B1E] bg-[#120D0A] opacity-60 grayscale'
                          }`}
                          title={
                            registered
                              ? `${tpl.name} 등록 완료`
                              : canRegister
                              ? `${tpl.name} 중복 조각 1개 등록하기 (보유 ${dupCount}개)`
                              : `${tpl.name} 상세 보기 (중복 조각 0개)`
                          }
                        >
                          <HeroPortrait
                            src={renderHeroPortraitSrc(hid)}
                            name={tpl.name}
                            element={tpl.element}
                            size="sm"
                          />
                          {registered && (
                            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#10B981] text-[#052E16] flex items-center justify-center border border-[#D1FAE5]">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                          )}
                          {canRegister && (
                            <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[#F5D689] text-[#1A120A] text-[9px] font-black whitespace-nowrap shadow">
                              등록 가능
                            </span>
                          )}
                          {!registered && !acquired && (
                            <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-black/80 text-[#9CA3AF] flex items-center justify-center">
                              <Lock className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </button>
                        <div className="text-[10.5px] font-bold text-[#F5E8CE] truncate max-w-[70px]">
                          {tpl.name}
                        </div>
                        <div className="text-[9.5px] font-mono-num text-[#A8947A]">
                          {registered ? '등록됨' : `조각 ${dupCount}`}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Bonus & Reward Footer */}
                <div className="pt-2.5 border-t border-[#3E3022] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#F5D689] font-bold">
                    {formatBonusPayloadShort(bond.bonuses)}
                  </span>
                  <span className="text-[#C2B097] font-mono-num">
                    완성: 은화 {bond.rewardGold.toLocaleString()}
                    {bond.rewardSeals ? ` · 인장 ${bond.rewardSeals}` : ''}
                    {bond.rewardTickets ? ` · 모집권 ${bond.rewardTickets}` : ''}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        )
      )}

      {/* TAB 2: HERO FIRST-ACQUISITION COLLECTION (All 79 heroes) */}
      {hubTab === 'HEROES' && (
        filteredHeroes.length === 0 ? (
          <div data-testid="hub-empty-state" className="rounded-xl border border-[#5B4532] bg-[#18120C] px-4 py-10 text-center space-y-3">
            <p className="text-xs font-bold text-[#CBBAA0]">검색 · 필터 조건에 맞는 장수가 없습니다.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2D2114] border border-[#D4A853] text-xs font-bold text-[#F5D689] hover:bg-[#3A2B1A] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 검색 · 필터 초기화
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-2 @sm:grid-cols-3 @lg:grid-cols-4 @2xl:grid-cols-5 gap-2.5">
          {filteredHeroes.map((entry) => {
            const tpl = HERO_TEMPLATES[entry.heroId];
            if (!tpl) return null;
            const owned = acquiredSet.has(entry.heroId);
            const facFrame = FACTION_FRAME[tpl.faction] ?? FACTION_FRAME.WARLORD;
            const gradeStyle = GRADE_BADGE_COLOR[tpl.baseGrade] ?? GRADE_BADGE_COLOR.B;

            return (
              <button
                key={entry.heroId}
                type="button"
                onClick={() => inspectHero(entry.heroId)}
                className={`rounded-xl border-2 p-2.5 text-left transition-all cursor-pointer flex flex-col gap-2 ${
                  owned
                    ? `${facFrame} hover:brightness-110 shadow`
                    : 'bg-[#120D0A] border-[#33271E] opacity-65 grayscale hover:opacity-90'
                }`}
              >
                <div className="flex items-start justify-between gap-1.5">
                  <HeroPortrait
                    src={renderHeroPortraitSrc(entry.heroId)}
                    name={tpl.name}
                    element={tpl.element}
                    size="sm"
                  />
                  <div className="flex flex-col items-end gap-1">
                    <span className={`px-1.5 py-0.5 rounded border text-[9.5px] font-black ${gradeStyle}`}>
                      {tpl.baseGrade}
                    </span>
                    <span className="text-[10px] font-bold text-[#CBBAA0]">
                      {FACTION_LABEL[tpl.faction] ?? tpl.faction}
                    </span>
                    {owned ? (
                      <span className="text-[#6EE7B7] text-[10px] font-black flex items-center gap-0.5">
                        <Check className="w-3 h-3" /> 보유
                      </span>
                    ) : (
                      <span className="text-[#9CA3AF] text-[10px] flex items-center gap-0.5">
                        <Lock className="w-2.5 h-2.5" /> 미획득
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-black text-[#FFF3D6] truncate">{tpl.name}</div>
                  <div className="text-[10px] text-[#C2B097] truncate">{entry.roleTag}</div>
                </div>
                <div className="mt-auto pt-1.5 border-t border-white/10 space-y-0.5">
                  <div className={`text-[10.5px] font-bold ${owned ? 'text-[#F5D689]' : 'text-[#8C7A64]'}`}>
                    {entry.bonusLabel}
                  </div>
                  {!owned && (
                    <div className="text-[9.5px] text-[#7D6C58] truncate">{entry.sourceHint}</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
        )
      )}

      {/* TAB 3: HERO COMBO COLLECTIONS (Auto unlock, zero consumption) */}
      {hubTab === 'COMBOS' && (
        filteredCombos.length === 0 ? (
          <div data-testid="hub-empty-state" className="rounded-xl border border-[#5B4532] bg-[#18120C] px-4 py-10 text-center space-y-3">
            <p className="text-xs font-bold text-[#CBBAA0]">검색 조건에 맞는 조합 컬렉션이 없습니다.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2D2114] border border-[#D4A853] text-xs font-bold text-[#F5D689] hover:bg-[#3A2B1A] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 검색 · 필터 초기화
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
          {filteredCombos.map((col) => {
            const ownedCount = col.members.filter((id) => acquiredSet.has(id)).length;
            const unlocked = ownedCount === col.members.length;
            const claimed = claimedColSet.has(col.id);
            const pct = Math.round((ownedCount / col.members.length) * 100);

            return (
              <div
                key={col.id}
                className={`rounded-xl border-2 p-3.5 space-y-3 ${
                  claimed
                    ? 'bg-[#151F19] border-[#3E8E5A]/75'
                    : unlocked
                    ? 'bg-[#261D12] border-[#F5D689] shadow-[0_0_12px_rgba(245,214,137,0.2)]'
                    : 'bg-[#19120D] border-[#4E3B29]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-[#FFF3D6]">{col.title}</h3>
                    <p className="text-[11px] text-[#CBBAA0] mt-0.5">{col.subtitle}</p>
                  </div>
                  <span className="text-xs font-black font-mono-num text-[#F5D689]">
                    {ownedCount}/{col.members.length}
                  </span>
                </div>

                <div className="h-1.5 rounded-full bg-[#0F0B08] overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      unlocked ? 'bg-[#F5D689]' : 'bg-[#8F6B32]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {col.members.map((hid) => {
                    const tpl = HERO_TEMPLATES[hid];
                    if (!tpl) return null;
                    const own = acquiredSet.has(hid);
                    return (
                      <button
                        key={hid}
                        type="button"
                        onClick={() => inspectHero(hid)}
                        className={`flex items-center gap-1.5 pr-2 rounded-lg border cursor-pointer ${
                          own
                            ? 'bg-[#241A12] border-[#8F7043]'
                            : 'bg-[#120D0A] border-[#33271E] opacity-55 grayscale'
                        }`}
                      >
                        <HeroPortrait
                          src={renderHeroPortraitSrc(hid)}
                          name={tpl.name}
                          element={tpl.element}
                          size="xs"
                        />
                        <span className="text-[11px] text-[#F5E8CE]">{tpl.name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-[#3E3022] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-[#6EE7B7]">
                      영구 효과: {formatBonusPayloadShort(col.bonuses)}
                    </div>
                    <div className="text-[10px] text-[#A8947A]">
                      보상: 은화 {col.rewardGold.toLocaleString()}
                      {col.rewardWine ? ` · 두강주 ${col.rewardWine}병` : ''} · {col.sourceHint}
                    </div>
                  </div>
                  {claimed ? (
                    <span className="px-2.5 py-1 rounded bg-[#13261E] border border-[#10B981]/60 text-[11px] font-bold text-[#6EE7B7]">
                      수령 완료
                    </span>
                  ) : unlocked && onClaimCollectionReward ? (
                    <button
                      type="button"
                      onClick={() => showToast(onClaimCollectionReward(col.id))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#F5D689] to-[#C99C4A] text-[#1A120A] text-xs font-black cursor-pointer hover:brightness-110"
                    >
                      <Gift className="w-3.5 h-3.5" /> 보상 수령
                    </button>
                  ) : (
                    <span className="text-[10.5px] font-bold text-[#8C7A64]">수집 진행 중</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        )
      )}

      {/* TAB 4: MODERNIZED UNION GROUPS */}
      {hubTab === 'UNION' && (
        filteredUnions.length === 0 ? (
          <div data-testid="hub-empty-state" className="rounded-xl border border-[#5B4532] bg-[#18120C] px-4 py-10 text-center space-y-3">
            <p className="text-xs font-bold text-[#CBBAA0]">검색 · 필터 조건에 맞는 유니온 그룹이 없습니다.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2D2114] border border-[#D4A853] text-xs font-bold text-[#F5D689] hover:bg-[#3A2B1A] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 검색 · 필터 초기화
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
          {filteredUnions.map((u) => {
            const catMeta = UNION_CATEGORY_META[u.category];
            const status = isUnionGroupUnlocked(normalized, u.id);
            const claimed = claimedUnionSet.has(u.id);
            const pct = Math.min(100, Math.round((status.ownedCount / status.minRequired) * 100));

            return (
              <div
                key={u.id}
                className={`rounded-xl border-2 p-3.5 space-y-3 ${
                  claimed
                    ? 'bg-[#151F19] border-[#3E8E5A]/75'
                    : status.unlocked
                    ? 'bg-[#261D12] border-[#F5D689]'
                    : 'bg-[#19120D] border-[#4E3B29]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-black border"
                        style={{
                          color: catMeta.color,
                          backgroundColor: catMeta.bg,
                          borderColor: catMeta.border,
                        }}
                      >
                        {catMeta.label}
                      </span>
                      <h3 className="text-sm font-black text-[#FFF3D6]">{u.title}</h3>
                    </div>
                    <p className="text-[11px] text-[#CBBAA0] mt-1">{u.description}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-black font-mono-num text-[#F5D689] shrink-0">
                    <Users className="w-3.5 h-3.5" />
                    {status.ownedCount}/{status.minRequired}
                  </div>
                </div>

                <div className="h-1.5 rounded-full bg-[#0F0B08] overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      status.unlocked ? 'bg-[#6EE7B7]' : 'bg-[#8F6B32]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {u.members.map((hid) => {
                    const tpl = HERO_TEMPLATES[hid];
                    if (!tpl) return null;
                    const own = acquiredSet.has(hid);
                    return (
                      <button
                        key={hid}
                        type="button"
                        onClick={() => inspectHero(hid)}
                        className={`rounded-lg border p-0.5 cursor-pointer ${
                          own
                            ? 'border-[#8F7043] bg-[#241A12]'
                            : 'border-[#33271E] bg-[#120D0A] opacity-45 grayscale'
                        }`}
                        title={`${tpl.name} (${own ? '획득' : '미획득'})`}
                      >
                        <HeroPortrait
                          src={renderHeroPortraitSrc(hid)}
                          name={tpl.name}
                          element={tpl.element}
                          size="xs"
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-[#3E3022] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-[#F5D689]">
                      {formatBonusPayloadShort(u.bonuses)}
                    </div>
                    <div className="text-[10px] text-[#A8947A]">
                      보상: 은화 {u.rewardGold.toLocaleString()}
                      {u.rewardSeals ? ` · 인장 ${u.rewardSeals}` : ''} · {u.sourceHint}
                    </div>
                  </div>
                  {claimed ? (
                    <span className="px-2.5 py-1 rounded bg-[#13261E] border border-[#10B981]/60 text-[11px] font-bold text-[#6EE7B7]">
                      수령 완료
                    </span>
                  ) : status.unlocked && onClaimUnionReward ? (
                    <button
                      type="button"
                      onClick={() => showToast(onClaimUnionReward(u.id))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#F5D689] to-[#C99C4A] text-[#1A120A] text-xs font-black cursor-pointer hover:brightness-110"
                    >
                      <Gift className="w-3.5 h-3.5" /> 보상 수령
                    </button>
                  ) : (
                    <span className="text-[10.5px] font-bold text-[#8C7A64]">
                      {status.minRequired - status.ownedCount}인 더 필요
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        )
      )}
    </div>
  );
};
