import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Gift, ScrollText, Swords, X } from 'lucide-react';
import { BACKDROP_IMPERIAL_SCROLL, SUPPLY_ART } from '../data/gameData';
import {
  ACHIEVEMENT_DEFS,
  DAILY_QUEST_DEFS,
  formatRewardBundleLabel,
} from '../data/progressionData';
import { AchievementCategory, DailyQuestId, GameSaveState } from '../types/game';
import {
  computeAchievementProgress,
  getClaimableRewardsCount,
  normalizeDailyQuestState,
} from '../utils/progressionLogic';
import { SmartImg } from './SmartImg';
import { useDetailInspect } from '../context/DetailInspectContext';

interface QuestsAchievementsModalProps {
  save: GameSaveState;
  compact?: boolean;
  onClaimDailyQuest: (questId: DailyQuestId) => void;
  onClaimAchievement: (achievementId: string) => void;
  onClaimAllRewards: () => number;
  onClose: () => void;
}

const CATEGORY_TABS: { id: 'ALL' | AchievementCategory; label: string }[] = [
  { id: 'ALL', label: '전체 업적' },
  { id: 'COMBAT', label: '전투 · 비무탑' },
  { id: 'GROWTH', label: '장수 육성' },
  { id: 'CITADEL', label: '치소 경영' },
  { id: 'COLLECTION', label: '인연 · 수집' },
];

export const QuestsAchievementsModal: React.FC<QuestsAchievementsModalProps> = ({
  save,
  compact = false,
  onClaimDailyQuest,
  onClaimAchievement,
  onClaimAllRewards,
  onClose,
}) => {
  const { inspectGeneric } = useDetailInspect();
  const [tab, setTab] = useState<'DAILY' | 'ACHIEVEMENTS'>('DAILY');
  const [achCategory, setAchCategory] = useState<'ALL' | AchievementCategory>('ALL');
  const [notice, setNotice] = useState<string | null>(null);

  const dailyState = useMemo(() => normalizeDailyQuestState(save.dailyQuests), [save.dailyQuests]);
  const achProgress = useMemo(() => computeAchievementProgress(save), [save]);
  const claimedSet = useMemo(
    () => new Set(save.claimedAchievementIds ?? []),
    [save.claimedAchievementIds]
  );
  const claimCounts = useMemo(() => getClaimableRewardsCount(save), [save]);

  const sortedAchievements = useMemo(() => {
    const filtered = ACHIEVEMENT_DEFS.filter(
      (a) => achCategory === 'ALL' || a.category === achCategory
    );
    return [...filtered].sort((a, b) => {
      const aClaimed = claimedSet.has(a.id);
      const bClaimed = claimedSet.has(b.id);
      const aReady = !aClaimed && (achProgress[a.id] ?? 0) >= a.target;
      const bReady = !bClaimed && (achProgress[b.id] ?? 0) >= b.target;
      if (aReady !== bReady) return aReady ? -1 : 1;
      if (aClaimed !== bClaimed) return aClaimed ? 1 : -1;
      return 0;
    });
  }, [achCategory, achProgress, claimedSet]);

  const handleClaimAll = () => {
    const count = onClaimAllRewards();
    if (count > 0) {
      setNotice(`수령 가능한 군공·업적 보상 ${count}건을 모두 획득했습니다!`);
    }
  };

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/80 ${
        compact ? 'p-1.5' : 'p-3 @xl:p-4'
      }`}
    >
      <div
        data-testid="quests-achievements-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92%] flex flex-col rounded-xl bg-[#18130E] border-2 border-[#8D6C3E] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="relative overflow-hidden shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-[#4C3926] bg-[#1D140D]">
          <SmartImg
            src={BACKDROP_IMPERIAL_SCROLL}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A120B]/92 via-[#241A12]/80 to-[#1A120B]/92" />
          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#140F0A]/90 border-2 border-[#D4A853]/80 flex items-center justify-center font-display text-base font-black text-[#F5D689] shadow shrink-0">
              功
            </div>
            <div className="min-w-0">
              <h2 className="text-base @xl:text-lg font-bold text-[#F8EBD2] flex items-center gap-2 truncate">
                <ScrollText className="w-4 h-4 text-[#F2C15A] shrink-0" />
                <span>군공 일일 군무 · 천하 업적</span>
              </h2>
              <p className="text-xs text-[#BDA98B] mt-0.5 truncate">
                제 {save.day}일차 군무 현황 (하루 보내기 시 일일 군무 초기화) · 업적 누적 보상
              </p>
            </div>
          </div>
          <div className="relative z-10 flex items-center gap-2 shrink-0">
            {claimCounts.total > 0 && (
              <button
                type="button"
                onClick={handleClaimAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] hover:brightness-110 text-xs font-bold text-[#17110A] cursor-pointer shadow whitespace-nowrap"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>모두 수령 ({claimCounts.total})</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#B7A68F] hover:text-white hover:bg-[#2A2017] cursor-pointer"
              aria-label="닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sub-tab Switcher */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-[#34271B] bg-[#130F0B]">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTab('DAILY')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'DAILY'
                  ? 'bg-[#2C2014] border-[#D4A853] text-[#FFF2D6]'
                  : 'bg-[#17130F] border-[#3B2E20] text-[#9F9280] hover:text-[#EAE0D0]'
              }`}
            >
              <Swords className="w-3.5 h-3.5 text-[#5ED098]" />
              <span>일일 군무</span>
              {claimCounts.dailyCount > 0 && (
                <span className="font-mono-num text-[11px] text-[#5ED098]">
                  ({claimCounts.dailyCount})
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setTab('ACHIEVEMENTS')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'ACHIEVEMENTS'
                  ? 'bg-[#2C2014] border-[#D4A853] text-[#FFF2D6]'
                  : 'bg-[#17130F] border-[#3B2E20] text-[#9F9280] hover:text-[#EAE0D0]'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-[#F2C15A]" />
              <span>천하 업적</span>
              {claimCounts.achievementCount > 0 && (
                <span className="font-mono-num text-[11px] text-[#F2C15A]">
                  ({claimCounts.achievementCount})
                </span>
              )}
            </button>
          </div>

          <div className="text-xs font-mono-num text-[#B7A68F]">
            업적 달성 <strong className="text-[#F2C15A]">{claimedSet.size}</strong> /{' '}
            {ACHIEVEMENT_DEFS.length}
          </div>
        </div>

        {notice && (
          <div className="shrink-0 mx-4 mt-2.5 px-3 py-2 rounded-lg border border-[#4CA97E]/60 bg-[#15281F] text-xs font-semibold text-[#89E8BA] flex items-center justify-between">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-[#89E8BA] hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-3">
          {tab === 'DAILY' && (
            <div className="space-y-2.5">
              {DAILY_QUEST_DEFS.map((q) => {
                const cur = Math.min(q.target, dailyState.progress[q.id] ?? 0);
                const claimed = Boolean(dailyState.claimed[q.id]);
                const ready = !claimed && cur >= q.target;
                const pct = Math.min(100, Math.round((cur / q.target) * 100));
                const isFinal = q.id === 'daily_all';

                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-3.5 flex flex-wrap @sm:flex-nowrap items-center justify-between gap-3 transition-colors ${
                      claimed
                        ? 'bg-[#12100D] border-[#2D241B] opacity-75'
                        : ready
                        ? 'bg-gradient-to-r from-[#261D11] to-[#1A140C] border-[#D4A853]'
                        : isFinal
                        ? 'bg-gradient-to-r from-[#211912] to-[#16110D] border-[#7E613B]'
                        : 'bg-[#16120E] border-[#3F3122]'
                    }`}
                  >
                    <div className="min-w-[180px] flex-1 flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          inspectGeneric({
                            title: q.title,
                            subtitle: '군공 일일 군무',
                            badge: claimed ? '수령 완료' : ready ? '보상 수령 가능' : `진행 ${cur}/${q.target}`,
                            accentColor: ready ? '#F2C15A' : claimed ? '#5ED098' : '#5897D4',
                            imageUrl: isFinal || ready ? SUPPLY_ART.jadeSeal : SUPPLY_ART.scroll,
                            summary: q.description,
                            details: [
                              `현재 진행도: ${cur} / ${q.target} (${pct}%)`,
                              `완료 보상: ${formatRewardBundleLabel(q.reward)}`,
                            ],
                            sourceText: '일일 군무는 매일 0시/하루 보내기 시 초기화됩니다.',
                          })
                        }
                        title={`${q.title} 상세정보`}
                        className={`w-11 h-11 rounded-lg overflow-hidden border-2 shrink-0 bg-[#120D09] cursor-pointer hover:brightness-110 transition-all ${ready || isFinal ? 'border-[#D4A853] hover:border-[#FFF0CA]' : 'border-[#4D3B28] hover:border-[#D4A853]'}`}
                      >
                        <SmartImg
                          src={isFinal || ready ? SUPPLY_ART.jadeSeal : SUPPLY_ART.scroll}
                          alt={q.title}
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#FAF0DC]">
                            {isFinal ? '★ ' : ''}
                            {q.title}
                          </span>
                          <span className="text-xs font-mono-num text-[#DFCAA2]">
                            {cur} / {q.target}
                          </span>
                        </div>
                        <p className="text-xs text-[#B7A68F]">{q.description}</p>
                        <div className="w-full h-1.5 rounded-full bg-[#0D0B09] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-200"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: claimed ? '#4CA97E' : ready ? '#F2C15A' : '#5897D4',
                            }}
                          />
                        </div>
                        <div className="text-xs font-medium text-[#E5BC66]">
                          보상: {formatRewardBundleLabel(q.reward)}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {claimed ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#345946] bg-[#14251D] text-xs font-bold text-[#6BD8A2]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          수령 완료
                        </span>
                      ) : ready ? (
                        <button
                          type="button"
                          onClick={() => {
                            onClaimDailyQuest(q.id);
                            setNotice(`[${q.title}] 보상 수령 완료! (${formatRewardBundleLabel(q.reward)})`);
                          }}
                          className="px-4 py-2 rounded-lg bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] hover:brightness-110 text-xs font-bold text-[#17110A] cursor-pointer shadow whitespace-nowrap"
                        >
                          보상 수령
                        </button>
                      ) : (
                        <span className="inline-block px-3 py-1.5 rounded-lg border border-[#382C20] bg-[#120E0A] text-xs font-semibold text-[#8F806C] whitespace-nowrap">
                          진행 중
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'ACHIEVEMENTS' && (
            <div className="space-y-3">
              {/* Category Filter */}
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#110E0A] border border-[#322619]">
                {CATEGORY_TABS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setAchCategory(cat.id)}
                    className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      achCategory === cat.id
                        ? 'bg-[#D4A853] text-[#111317]'
                        : 'text-[#9F9280] hover:text-[#EAE0D0]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 @2xl:grid-cols-2 gap-2.5">
                {sortedAchievements.map((ach) => {
                  const curRaw = achProgress[ach.id] ?? 0;
                  const cur = Math.min(ach.target, curRaw);
                  const claimed = claimedSet.has(ach.id);
                  const ready = !claimed && curRaw >= ach.target;
                  const pct = Math.min(100, Math.round((cur / ach.target) * 100));

                  return (
                    <div
                      key={ach.id}
                      className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${
                        claimed
                          ? 'bg-[#12100D] border-[#2C241B] opacity-75'
                          : ready
                          ? 'bg-gradient-to-b from-[#251D12] to-[#1A140C] border-[#D4A853]'
                          : 'bg-[#16120E] border-[#3C2F21]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            inspectGeneric({
                              title: ach.title,
                              subtitle: CATEGORY_TABS.find((c) => c.id === ach.category)?.label ?? '천하 업적',
                              badge: claimed ? '달성 완료' : ready ? '보상 수령 가능' : `달성률 ${pct}%`,
                              accentColor: ready ? '#F2C15A' : claimed ? '#5ED098' : '#BA85E8',
                              imageUrl: ach.category === 'COMBAT' ? SUPPLY_ART.jadeSeal : SUPPLY_ART.book,
                              summary: ach.description,
                              details: [
                                `누적 진행도: ${cur} / ${ach.target} (${pct}%)`,
                                `업적 보상: ${formatRewardBundleLabel(ach.reward)}`,
                              ],
                              sourceText: '천하 영구 누적 업적',
                            })
                          }
                          title={`${ach.title} 상세정보`}
                          className={`w-10 h-10 rounded-lg overflow-hidden border shrink-0 bg-[#120D09] cursor-pointer hover:brightness-110 transition-all ${ready ? 'border-[#D4A853] hover:border-[#FFF0CA]' : 'border-[#4D3B28] hover:border-[#D4A853]'}`}
                        >
                          <SmartImg
                            src={ach.category === 'COMBAT' ? SUPPLY_ART.jadeSeal : SUPPLY_ART.book}
                            alt={ach.title}
                            className="w-full h-full object-cover"
                          />
                        </button>
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#FAF0DC] truncate">
                              {ach.title}
                            </span>
                            <span className="text-xs font-mono-num text-[#DFCAA2] shrink-0">
                              {cur} / {ach.target}
                            </span>
                          </div>
                          <p className="text-xs text-[#B7A68F]">{ach.description}</p>
                          <div className="w-full h-1.5 rounded-full bg-[#0D0B09] overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-200"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: claimed ? '#4CA97E' : ready ? '#F2C15A' : '#BA85E8',
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#2E2419]">
                        <span className="text-[11.5px] font-medium text-[#E5BC66] truncate">
                          {formatRewardBundleLabel(ach.reward)}
                        </span>
                        {claimed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6BD8A2] shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            달성
                          </span>
                        ) : ready ? (
                          <button
                            type="button"
                            onClick={() => {
                              onClaimAchievement(ach.id);
                              setNotice(
                                `업적 [${ach.title}] 달성! (${formatRewardBundleLabel(ach.reward)})`
                              );
                            }}
                            className="px-3 py-1 rounded-lg bg-gradient-to-b from-[#DFB45C] to-[#BA8B36] hover:brightness-110 text-xs font-bold text-[#17110A] cursor-pointer shrink-0 whitespace-nowrap"
                          >
                            수령
                          </button>
                        ) : (
                          <span className="text-[11px] font-mono-num text-[#8F806C] shrink-0">
                            {pct}%
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
