import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  Clock,
  RotateCcw,
  ScrollText,
  Search,
  X,
} from 'lucide-react';
import {
  getLatestPatchWave,
  getUnreadPatchCount,
  groupPatchWavesByDate,
  PATCH_WAVES,
  PatchImpact,
  PatchNoteCategory,
} from '../data/patchNotesData';

interface PatchNotesTimelineModalProps {
  open: boolean;
  onClose: () => void;
  lastReadWaveId: string | null;
  onMarkAllRead: (latestWaveId: string) => void;
}

const CATEGORY_TABS: ('전체' | PatchNoteCategory)[] = [
  '전체',
  '전투·VFX',
  '오디오',
  'UI·UX',
  'RPG·육성',
  '시나리오·콘텐츠',
  '참모·진단',
  '안정성·성능',
];

const IMPACT_OPTIONS: { id: 'ALL' | PatchImpact; label: string }[] = [
  { id: 'ALL', label: '전체 중요도' },
  { id: 'MAJOR', label: '메이저' },
  { id: 'CORE', label: '핵심' },
  { id: 'POLISH', label: '개선' },
];

const IMPACT_META: Record<PatchImpact, { label: string; color: string }> = {
  MAJOR: { label: '메이저', color: '#FDE047' },
  CORE: { label: '핵심', color: '#7DD3FC' },
  POLISH: { label: '개선', color: '#A7F3D0' },
};

export const PatchNotesTimelineModal: React.FC<PatchNotesTimelineModalProps> = ({
  open,
  onClose,
  lastReadWaveId,
  onMarkAllRead,
}) => {
  const latestWave = useMemo(() => getLatestPatchWave(), []);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<'전체' | PatchNoteCategory>('전체');
  const [impact, setImpact] = useState<'ALL' | PatchImpact>('ALL');
  const [sortOrder, setSortOrder] = useState<'NEWEST' | 'OLDEST'>('NEWEST');
  const [expandedWaves, setExpandedWaves] = useState<Record<string, boolean>>(() => ({
    [latestWave.waveId]: true,
  }));

  const readWaveTimestamp = useMemo(() => {
    if (!lastReadWaveId) return '';
    return PATCH_WAVES.find((w) => w.waveId === lastReadWaveId)?.timestampIso ?? '';
  }, [lastReadWaveId]);

  const unreadCount = useMemo(
    () => getUnreadPatchCount(lastReadWaveId),
    [lastReadWaveId]
  );

  const summaryStats = useMemo(() => {
    let total = 0;
    let major = 0;
    for (const w of PATCH_WAVES) {
      total += w.patches.length;
      for (const p of w.patches) {
        if (p.impact === 'MAJOR') major += 1;
      }
    }
    return {
      total,
      major,
      wavesCount: PATCH_WAVES.length,
      latestStamp: `${latestWave.date} ${latestWave.time}`,
      latestVersion: latestWave.version,
    };
  }, [latestWave]);

  const filteredWaves = useMemo(() => {
    if (!open) return [];
    const q = searchQuery.trim().toLowerCase();
    return PATCH_WAVES.map((w) => {
      const matched = w.patches.filter((p) => {
        if (category !== '전체' && p.category !== category) return false;
        if (impact !== 'ALL' && p.impact !== impact) return false;
        if (q) {
          const hay = `${p.title} ${p.detail} ${p.category} ${w.version} ${w.headline} ${w.date} ${w.time}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      return { ...w, patches: matched };
    }).filter((w) => w.patches.length > 0);
  }, [open, searchQuery, category, impact]);

  const groupedByDate = useMemo(
    () => groupPatchWavesByDate(filteredWaves, sortOrder),
    [filteredWaves, sortOrder]
  );

  const filteredTotalCount = useMemo(
    () => filteredWaves.reduce((s, w) => s + w.patches.length, 0),
    [filteredWaves]
  );

  const hasActiveFilter = searchQuery.trim() !== '' || category !== '전체' || impact !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setCategory('전체');
    setImpact('ALL');
  };

  const toggleWave = (waveId: string) => {
    setExpandedWaves((prev) => ({ ...prev, [waveId]: !prev[waveId] }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    for (const w of filteredWaves) next[w.waveId] = true;
    setExpandedWaves(next);
  };

  const collapseAll = () => {
    setExpandedWaves({});
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[115] flex items-center justify-center bg-[#090705]/86 p-2.5 sm:p-5 anim-rpg-fade"
      role="dialog"
      aria-modal="true"
      aria-label="날짜 및 시간별 패치노트 기록실"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="anim-rpg-modal w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl border border-[#7A5E39] bg-[#13100C] text-[#EAE2D2] shadow-[0_24px_68px_rgba(0,0,0,0.78)] overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-[#3F3122] bg-[#1B1510]">
          <div className="flex items-center gap-2.5 min-w-0">
            <ScrollText className="w-5 h-5 text-[#E5BC66] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#F5E6C8] truncate">
                패치노트 연대기
              </h2>
              <div className="text-[11px] text-[#B8A78D] font-mono-num truncate">
                {summaryStats.latestVersion} · 최종 갱신 {summaryStats.latestStamp}
                {unreadCount > 0 ? ` · 미확인 ${unreadCount}건` : ' · 모두 확인됨'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => onMarkAllRead(latestWave.waveId)}
                className="rpg-btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#C99B42] bg-[#2B2012] text-[#FDE68A] hover:bg-[#3A2B18] text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                모두 읽음
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="패치노트 닫기"
              className="rpg-btn-press p-1.5 rounded-lg border border-[#4D3B28] text-[#C8B99F] hover:text-[#FFF3D6] hover:border-[#D4A853] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#2E241A] border-b border-[#2E241A] bg-[#16120D]">
          <div className="px-4 py-2.5">
            <div className="text-[11px] text-[#9E8F78]">누적 패치</div>
            <div className="font-mono-num text-base font-bold text-[#F5D689]">
              {summaryStats.total}건
            </div>
          </div>
          <div className="px-4 py-2.5">
            <div className="text-[11px] text-[#9E8F78]">메이저 시스템</div>
            <div className="font-mono-num text-base font-bold text-[#FDE047]">
              {summaryStats.major}건
            </div>
          </div>
          <div className="px-4 py-2.5">
            <div className="text-[11px] text-[#9E8F78]">배포 세션</div>
            <div className="font-mono-num text-base font-bold text-[#E6DAC2]">
              {summaryStats.wavesCount}회
            </div>
          </div>
          <div className="px-4 py-2.5">
            <div className="text-[11px] text-[#9E8F78]">최신 기록 시각</div>
            <div className="font-mono-num text-sm font-bold text-[#7DD3FC] pt-0.5 truncate">
              {summaryStats.latestStamp}
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#2E241A] bg-[#15110D] space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-[#8E7F69] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="패치 내용·버전·날짜·시각 검색"
                aria-label="패치노트 검색"
                className="w-full pl-8 pr-3 py-1.5 rounded-md border border-[#3E3022] bg-[#0F0C09] text-xs text-[#F5E8CE] placeholder:text-[#7E705D]"
              />
            </div>

            <select
              value={impact}
              onChange={(e) => setImpact(e.target.value as 'ALL' | PatchImpact)}
              aria-label="중요도 필터"
              className="px-2.5 py-1.5 rounded-md border border-[#3E3022] bg-[#0F0C09] text-xs text-[#E6DAC2] shrink-0"
            >
              {IMPACT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === 'NEWEST' ? 'OLDEST' : 'NEWEST'))}
              className="rpg-btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#4D3B28] bg-[#1E1712] text-xs font-medium text-[#E6DAC2] hover:border-[#C99B42] whitespace-nowrap shrink-0"
            >
              <ArrowDownUp className="w-3.5 h-3.5 text-[#E5BC66]" />
              {sortOrder === 'NEWEST' ? '최신순' : '과거순'}
            </button>

            <button
              type="button"
              onClick={Object.keys(expandedWaves).some((k) => expandedWaves[k]) ? collapseAll : expandAll}
              className="rpg-btn-press px-2.5 py-1.5 rounded-md border border-[#3B2E20] bg-[#191410] text-xs text-[#B8A78D] hover:text-[#F5E6C8] whitespace-nowrap shrink-0"
            >
              {Object.keys(expandedWaves).some((k) => expandedWaves[k]) ? '모두 접기' : '모두 펼치기'}
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar rpg-scroll-mask-x pb-0.5">
            {CATEGORY_TABS.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rpg-btn-press px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#C99B42] text-[#17110B] font-semibold'
                      : 'bg-[#1E1812] text-[#C4B49A] hover:text-[#FFF2D4]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
            <span className="ml-auto pl-2 text-[11px] font-mono-num text-[#9E8F78] whitespace-nowrap shrink-0">
              표시 {filteredTotalCount}건
            </span>
          </div>
        </div>

        {/* Chronicle Timeline Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-5">
          {groupedByDate.length === 0 ? (
            <div className="py-12 text-center space-y-3 rounded-lg border border-[#2F251A] bg-[#17120E]">
              <div className="text-sm font-semibold text-[#E5D7BE]">
                조건에 맞는 패치 항목이 없습니다.
              </div>
              <p className="text-xs text-[#9E8F78]">
                검색어 또는 분야·중요도 필터를 완화해 다시 확인해 보세요.
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rpg-btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#7A5E39] bg-[#241B13] text-xs font-semibold text-[#F5D689] hover:border-[#E5BC66] whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  필터 초기화
                </button>
              )}
            </div>
          ) : (
            groupedByDate.map((dateGroup) => (
              <section key={dateGroup.date} className="space-y-3">
                {/* Date Section Header */}
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#3F3122]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono-num text-sm font-bold text-[#F5D689]">
                      {dateGroup.date}
                    </span>
                    <span className="text-xs text-[#A89880] whitespace-nowrap">
                      · {dateGroup.waves.length}회 배포 · {dateGroup.totalPatches}건
                    </span>
                  </div>
                </div>

                {/* Time-Ordered Waves */}
                <div className="rpg-timeline-spine space-y-3 pl-6">
                  {dateGroup.waves.map((wave) => {
                    const isUnread = !readWaveTimestamp || wave.timestampIso > readWaveTimestamp;
                    const isExpanded = hasActiveFilter ? true : Boolean(expandedWaves[wave.waveId]);
                    const majorInWave = wave.patches.filter((p) => p.impact === 'MAJOR').length;

                    return (
                      <article
                        key={wave.waveId}
                        className={`relative rounded-lg border overflow-hidden ${
                          isUnread
                            ? 'border-[#8A6A3B] bg-[#1C1610]'
                            : 'border-[#33271C] bg-[#17120E]'
                        }`}
                      >
                        {/* Timeline Node */}
                        <span
                          aria-hidden="true"
                          className={`rpg-timeline-node absolute -left-[20px] top-[18px] ${
                            isUnread ? 'rpg-timeline-node-unread' : ''
                          }`}
                        />

                        {/* Wave Header Toggle */}
                        <button
                          type="button"
                          onClick={() => toggleWave(wave.waveId)}
                          aria-expanded={isExpanded}
                          className="w-full text-left px-4 py-3 flex items-start justify-between gap-3 hover:bg-[#221A13] transition-colors"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono-num">
                              <span className="font-bold text-[#E5BC66]">{wave.version}</span>
                              <span className="inline-flex items-center gap-1 text-[#A89880]">
                                <Clock className="w-3 h-3" />
                                {wave.time}
                              </span>
                              <span className="text-[#9E8F78]">
                                · {wave.patches.length}건
                                {majorInWave > 0 ? ` (메이저 ${majorInWave})` : ''}
                              </span>
                              {isUnread && (
                                <span className="font-sans font-bold text-[#FDE047]">· 신규</span>
                              )}
                            </div>
                            <h3 className="text-sm font-bold text-[#F5E8CE] leading-snug">
                              {wave.headline}
                            </h3>
                            <p className="text-xs text-[#B8A78D] leading-relaxed">
                              {wave.summary}
                            </p>
                          </div>
                          <span className="text-[#B8A78D] shrink-0 pt-1">
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </span>
                        </button>

                        {/* Wave Patch List */}
                        {isExpanded && (
                          <div className="border-t border-[#2E241A] divide-y divide-[#261E16] bg-[#130F0B]">
                            {wave.patches.map((p) => {
                              const meta = IMPACT_META[p.impact];
                              return (
                                <div
                                  key={p.id}
                                  className="px-4 py-2.5 flex items-start gap-3"
                                >
                                  <span className="font-mono-num text-[11px] font-bold text-[#C99B42] w-8 shrink-0 pt-0.5">
                                    #{String(p.id).padStart(3, '0')}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                      <span className="text-xs sm:text-[13px] font-semibold text-[#F2E6CE]">
                                        {p.title}
                                      </span>
                                      <span
                                        className="text-[11px] font-semibold whitespace-nowrap"
                                        style={{ color: meta.color }}
                                      >
                                        {meta.label}
                                      </span>
                                      <span className="text-[11px] text-[#9E8F78] whitespace-nowrap">
                                        · {p.category}
                                      </span>
                                    </div>
                                    <p className="text-xs text-[#B7A891] mt-0.5 leading-relaxed">
                                      {p.detail}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
