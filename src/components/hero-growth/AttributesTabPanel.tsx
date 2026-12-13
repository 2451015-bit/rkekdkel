import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Coins,
  RotateCcw,
  Scroll,
  Search,
} from 'lucide-react';
import { MILITARY_BOOK_DROPS, SUPPLY_ART } from '../../data/gameData';
import {
  ATTR_KEYWORD_COST_ONE,
  ATTR_KEYWORD_COST_TEN,
  ATTR_KEYWORD_TEMPLATES,
  CRIT_TRAIT_CAPS,
  CRIT_TRAIT_COST_ONE,
  CRIT_TRAIT_COST_TEN,
  areCritTraitsMaxed,
  formatCritTraitLines,
} from '../../data/heroGrowthData';
import { useDetailInspect } from '../../context/DetailInspectContext';
import { CoreStats, HeroInstance, MilitaryBookGrade } from '../../types/game';
import { BOOK_EXP_PER_GAIN } from '../../utils/combatMath';
import { ItemArt } from '../ItemArt';

export type AttrSubTab = 'ATTR' | 'CRIT';

interface AttributesTabPanelProps {
  hero: HeroInstance;
  subTab: AttrSubTab;
  onChangeSubTab: (t: AttrSubTab) => void;
  core: CoreStats;
  gold: number;
  droppedMilitaryBooks: Record<MilitaryBookGrade, number>;
  onConsumeMilitaryBook?: (heroId: string, grade: MilitaryBookGrade) => string;
  onAcquireAttrKeywords?: (heroId: string, count: 1 | 10) => string;
  onResetAttrKeywords?: (heroId: string) => string;
  onAcquireCritTraits?: (heroId: string, count: 1 | 10) => string;
  onResetCritTraits?: (heroId: string) => string;
  feedback: string | null;
  onSetFeedback: (msg: string | null) => void;
}

export const AttributesTabPanel: React.FC<AttributesTabPanelProps> = React.memo(
  ({
    hero,
    subTab,
    onChangeSubTab,
    core,
    gold,
    droppedMilitaryBooks,
    onConsumeMilitaryBook,
    onAcquireAttrKeywords,
    onResetAttrKeywords,
    onAcquireCritTraits,
    onResetCritTraits,
    feedback,
    onSetFeedback,
  }) => {
    const { inspectGeneric } = useDetailInspect();
    const [showCapModal, setShowCapModal] = useState(false);
    const [showBookDrawer, setShowBookDrawer] = useState(true);

    const keywords = hero.attrKeywords ?? [];
    const critLines = formatCritTraitLines(hero.critTraits);
    const critMaxed = areCritTraitsMaxed(hero.critTraits);
    const allKwMaxed = ATTR_KEYWORD_TEMPLATES.every(
      (t) => (keywords.find((k) => k.id === t.id)?.bonus ?? 0) >= t.maxBonus
    );

    const bookExpCur = hero.bookExp ?? 0;
    const bookExpPct = Math.min(100, Math.round((bookExpCur / BOOK_EXP_PER_GAIN) * 100));

    return (
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {/* Sub-tab header: [속성] [치명타] ... [↻ 초기화] (Matches IMG_8787 & IMG_8789) */}
        <div className="shrink-0 flex items-center justify-between gap-2 pb-2 border-b border-[#5C4532]/85">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'ATTR', label: '속성' },
                { id: 'CRIT', label: '치명타' },
              ] as const
            ).map((t) => {
              const active = subTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onChangeSubTab(t.id)}
                  className={`px-4 py-1 rounded-sm text-xs font-extrabold whitespace-nowrap cursor-pointer transition-all border ${
                    active
                      ? 'border-[#E6BE68] bg-gradient-to-b from-[#96733A] via-[#7A5B2A] to-[#573E1A] text-[#FFF4DA]'
                      : 'border-[#5B4533] bg-[#2D2118] text-[#CAB79B] hover:text-[#FFF0CF]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={
              subTab === 'ATTR'
                ? keywords.length === 0 || !onResetAttrKeywords
                : critLines.length === 0 || !onResetCritTraits
            }
            onClick={() => {
              if (subTab === 'ATTR' && onResetAttrKeywords) {
                onSetFeedback(onResetAttrKeywords(hero.id));
              } else if (subTab === 'CRIT' && onResetCritTraits) {
                onSetFeedback(onResetCritTraits(hero.id));
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#685037] bg-[#271D15] hover:bg-[#37291E] disabled:opacity-45 text-[11px] font-bold text-[#DFCCA9] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span>초기화</span>
          </button>
        </div>

        {feedback && (
          <div className="mt-2 shrink-0 px-3 py-1.5 rounded border border-[#D4A853]/65 bg-[#241B12] text-xs font-semibold text-[#F6E4BA]">
            {feedback}
          </div>
        )}

        {/* SubTab 1: [속성] -> 장재·속성 + 키워드 + 병서 EXP 수련 */}
        {subTab === 'ATTR' && (
          <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-hidden pt-2">
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1 space-y-3">
              {/* 장재·속성 */}
              <section className="space-y-1.5">
                <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431]">
                  <span className="text-xs font-extrabold text-[#E8CF9C]">장재·속성</span>
                </div>
                <div className="grid grid-cols-3 gap-x-3 gap-y-2 px-2 py-0.5 text-xs @sm:text-[13px]">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#C8B8A2] font-semibold">통솔</span>
                    <span className="font-mono-num font-extrabold text-[#5BE07A]">{core.ldr}</span>
                    {core.ldr >= 100 && (
                      <span className="px-1 py-[1px] rounded-xs border border-[#C64B42] bg-[#401513] text-[9.5px] font-black text-[#FF8C7E] leading-none">
                        만
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#C8B8A2] font-semibold">무력</span>
                    <span className="font-mono-num font-extrabold text-[#5BE07A]">{core.str}</span>
                    {core.str >= 100 && (
                      <span className="px-1 py-[1px] rounded-xs border border-[#C64B42] bg-[#401513] text-[9.5px] font-black text-[#FF8C7E] leading-none">
                        만
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#C8B8A2] font-semibold">지력</span>
                    <span className="font-mono-num font-extrabold text-[#5BE07A]">{core.int}</span>
                    {core.int >= 100 && (
                      <span className="px-1 py-[1px] rounded-xs border border-[#C64B42] bg-[#401513] text-[9.5px] font-black text-[#FF8C7E] leading-none">
                        만
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#C8B8A2] font-semibold">정치</span>
                    {(() => {
                      const polScore = Math.min(100, Math.round(core.int * 0.55 + core.ldr * 0.4));
                      return (
                        <>
                          <span className="font-mono-num font-extrabold text-[#5BE07A]">{polScore}</span>
                          {polScore >= 85 && (
                            <span className="px-1 py-[1px] rounded-xs border border-[#C64B42] bg-[#401513] text-[9.5px] font-black text-[#FF8C7E] leading-none">
                              만
                            </span>
                          )}
                        </>
                      );
                    })()}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#C8B8A2] font-semibold">친화</span>
                    <span className="font-mono-num font-extrabold text-[#5BE07A]">{core.agi}</span>
                    {core.agi >= 100 && (
                      <span className="px-1 py-[1px] rounded-xs border border-[#C64B42] bg-[#401513] text-[9.5px] font-black text-[#FF8C7E] leading-none">
                        만
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#C8B8A2] font-semibold">경험</span>
                    <span className="font-mono-num font-extrabold text-[#5BE07A]">
                      {(hero.bookExp ?? 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </section>

              {/* 키워드 (Matches IMG_8787) */}
              <section className="space-y-1.5">
                <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431]">
                  <span className="text-xs font-extrabold text-[#E8CF9C]">키워드</span>
                </div>
                {keywords.length === 0 ? (
                  <div className="py-5 text-center text-xs text-[#DFD1BA]">
                    현재 효과가 없으며, 속성 추가 시 획득할 수 있습니다
                  </div>
                ) : (
                  <div className="grid grid-cols-1 @sm:grid-cols-2 gap-1.5 px-1">
                    {keywords.map((kw) => {
                      const tpl = ATTR_KEYWORD_TEMPLATES.find((t) => t.id === kw.id);
                      const maxB = tpl?.maxBonus ?? 12;
                      return (
                        <div
                          key={kw.id}
                          className="px-2.5 py-1.5 rounded border border-[#5B4532] bg-[#1C140E] flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-[#D4A853]">◇</span>
                            <span className="font-bold text-[#F5D689]">{kw.label}</span>
                            <span className="text-[10.5px] text-[#A8967E]">({tpl?.statName})</span>
                          </div>
                          <span className="font-mono-num font-extrabold text-[#5BE07A]">
                            +{kw.bonus} / {maxB}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Integrated 병서 EXP 수련 panel (Preserving data-testid="hero-book-ui-panel") */}
              <section
                data-testid="hero-book-ui-panel"
                className="rounded border border-[#6E5333]/85 bg-[#19120D] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setShowBookDrawer((p) => !p)}
                  className="w-full px-2.5 py-1.5 bg-[#261B13] border-b border-[#4B392A] flex items-center justify-between text-xs font-bold text-[#F5E0B5] cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Scroll className="w-3.5 h-3.5 text-[#D4A853]" />
                    <span>병서 EXP 수련 ({bookExpCur.toLocaleString()} / {BOOK_EXP_PER_GAIN.toLocaleString()})</span>
                  </span>
                  {showBookDrawer ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showBookDrawer && (
                  <div className="p-2.5 space-y-2">
                    <div className="h-2 w-full rounded bg-[#110C08] border border-[#4E3B29] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#C99C4A] via-[#E5BC66] to-[#65D16E] transition-all duration-300"
                        style={{ width: `${bookExpPct}%` }}
                      />
                    </div>
                    <div className="text-[10.5px] text-[#CBBAA0] font-mono-num">
                      누적 상승: 무력+{hero.bookBonusStats?.str ?? 0} · 지력+{hero.bookBonusStats?.int ?? 0} ·
                      통솔+{hero.bookBonusStats?.ldr ?? 0} · 민첩+{hero.bookBonusStats?.agi ?? 0}
                    </div>
                    <div className="grid grid-cols-2 @lg:grid-cols-4 gap-1.5">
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
                            className={`rounded border p-1.5 flex flex-col justify-between gap-1 ${
                              count > 0 ? 'bg-[#1D150F]' : 'bg-[#15100C] opacity-70'
                            }`}
                            style={{ borderColor: count > 0 ? `${def.color}88` : '#3B2C20' }}
                          >
                            <div className="flex items-center justify-between text-[10.5px]">
                              <span className="font-extrabold truncate" style={{ color: def.color }}>
                                {def.name}
                              </span>
                              <span className="font-mono-num font-black text-[#FFF1D0]">{count}권</span>
                            </div>
                            <div className="flex items-center gap-1.5">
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
                                    summary: `경험치 +${def.expGain.toLocaleString()} EXP 획득`,
                                    details: ['10,000 EXP 달성 시 랜덤 핵심 스탯 +1~2'],
                                  })
                                }
                              />
                              <span className="text-[10.5px] font-mono-num font-bold text-[#75D488]">
                                +{def.expGain.toLocaleString()}
                              </span>
                            </div>
                            <button
                              type="button"
                              disabled={!canUse}
                              onClick={() => {
                                if (!onConsumeMilitaryBook) return;
                                onSetFeedback(onConsumeMilitaryBook(hero.id, grade));
                              }}
                              className={`w-full py-0.5 rounded text-[10.5px] font-bold ${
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
                )}
              </section>
            </div>

            {/* Bottom Controls: [🔍 만] [100 1회 습득] [1000 10회 습득] */}
            <div className="shrink-0 pt-2 border-t border-[#4B392A] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowCapModal(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#7E633B] bg-[#241B14] hover:bg-[#34261B] text-xs font-bold text-[#EDE0C8] cursor-pointer whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5 text-[#D4A853]" />
                <span>만</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!onAcquireAttrKeywords || gold < ATTR_KEYWORD_COST_ONE || allKwMaxed}
                  onClick={() => {
                    if (!onAcquireAttrKeywords) return;
                    onSetFeedback(onAcquireAttrKeywords(hero.id, 1));
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm border border-[#B08A47] bg-gradient-to-b from-[#7E5D30] to-[#563D1C] hover:brightness-110 disabled:opacity-45 text-xs font-extrabold text-[#FFF5DC] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <Coins className="w-3.5 h-3.5 text-[#F5CF6E]" />
                  <span>{ATTR_KEYWORD_COST_ONE} 1회 습득</span>
                </button>

                <button
                  type="button"
                  disabled={!onAcquireAttrKeywords || gold < ATTR_KEYWORD_COST_TEN || allKwMaxed}
                  onClick={() => {
                    if (!onAcquireAttrKeywords) return;
                    onSetFeedback(onAcquireAttrKeywords(hero.id, 10));
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm border border-[#C89C4A] bg-gradient-to-b from-[#986B29] to-[#6E4917] hover:brightness-110 disabled:opacity-45 text-xs font-extrabold text-[#FFF5DC] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <Coins className="w-3.5 h-3.5 text-[#F5CF6E]" />
                  <span>{ATTR_KEYWORD_COST_TEN} 10회 습득</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SubTab 2: [치명타] -> 군쟁·치명타 (Matches IMG_8789 & IMG_8790) */}
        {subTab === 'CRIT' && (
          <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-hidden pt-2">
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1 space-y-2.5">
              <div className="px-2.5 py-1 bg-gradient-to-r from-[#453425]/85 via-[#32241A]/60 to-transparent border-b border-[#5B4431]">
                <span className="text-xs font-extrabold text-[#E8CF9C]">군쟁·치명타</span>
              </div>

              {critLines.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#DFD1BA]">
                  아직 습득한 군쟁·치명타 효과가 없습니다. 아래 버튼으로 습득해 보세요.
                </div>
              ) : (
                <div className="space-y-3 px-2 py-1 text-xs @sm:text-[13px] leading-relaxed text-[#E3D6BE]">
                  {critLines.map((line) => {
                    const parts = line.text.split(line.highlight);
                    return (
                      <div key={line.key} className="flex items-start gap-2">
                        <span className="text-[#B89D72] shrink-0">◇</span>
                        <div>
                          {parts[0]}
                          <span className="font-mono-num font-extrabold text-[#5BE07A]">
                            {line.highlight}
                          </span>
                          {parts.slice(1).join(line.highlight)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="shrink-0 pt-2 border-t border-[#4B392A] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowCapModal(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#7E633B] bg-[#241B14] hover:bg-[#34261B] text-xs font-bold text-[#EDE0C8] cursor-pointer whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5 text-[#D4A853]" />
                <span>만</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!onAcquireCritTraits || gold < CRIT_TRAIT_COST_ONE || critMaxed}
                  onClick={() => {
                    if (!onAcquireCritTraits) return;
                    onSetFeedback(onAcquireCritTraits(hero.id, 1));
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm border border-[#B08A47] bg-gradient-to-b from-[#7E5D30] to-[#563D1C] hover:brightness-110 disabled:opacity-45 text-xs font-extrabold text-[#FFF5DC] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <Coins className="w-3.5 h-3.5 text-[#F5CF6E]" />
                  <span>{CRIT_TRAIT_COST_ONE} 1회 습득</span>
                </button>

                <button
                  type="button"
                  disabled={!onAcquireCritTraits || gold < CRIT_TRAIT_COST_TEN || critMaxed}
                  onClick={() => {
                    if (!onAcquireCritTraits) return;
                    onSetFeedback(onAcquireCritTraits(hero.id, 10));
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm border border-[#C89C4A] bg-gradient-to-b from-[#986B29] to-[#6E4917] hover:brightness-110 disabled:opacity-45 text-xs font-extrabold text-[#FFF5DC] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <Coins className="w-3.5 h-3.5 text-[#F5CF6E]" />
                  <span>{CRIT_TRAIT_COST_TEN} 10회 습득</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Maximum Cap Modal ('🔍만') */}
        {showCapModal && (
          <div
            className="fixed inset-0 z-[110] bg-black/75 flex items-center justify-center p-3"
            onClick={() => setShowCapModal(false)}
          >
            <div
              className="w-full max-w-md rounded-lg border-2 border-[#8F7043] bg-[#241B14] p-4 space-y-3 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#5B4532] pb-2">
                <span className="text-sm font-extrabold text-[#F5D689]">
                  {subTab === 'ATTR' ? '장재·키워드 최대 수치 안내' : '군쟁·치명타 최대 수치 안내'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowCapModal(false)}
                  className="text-xs font-bold text-[#C8B18B] hover:text-white cursor-pointer"
                >
                  닫기
                </button>
              </div>
              {subTab === 'ATTR' ? (
                <div className="space-y-1.5 text-xs text-[#E3DAC8]">
                  {ATTR_KEYWORD_TEMPLATES.map((t) => (
                    <div key={t.id} className="flex items-center justify-between">
                      <span className="font-bold text-[#F5D689]">
                        {t.label} ({t.statName})
                      </span>
                      <span className="font-mono-num text-[#5BE07A]">최대 +{t.maxBonus}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-1.5 text-xs text-[#E3DAC8]">
                  <div className="flex justify-between">
                    <span>일반 공격 치명타 확률</span>
                    <strong className="font-mono-num text-[#5BE07A]">최대 {CRIT_TRAIT_CAPS.normalCritPct}%</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>평사·기사 치명타 확률</span>
                    <strong className="font-mono-num text-[#5BE07A]">최대 {CRIT_TRAIT_CAPS.rangedCritPct}%</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>액티브 스킬 치명타 확률</span>
                    <strong className="font-mono-num text-[#5BE07A]">최대 {CRIT_TRAIT_CAPS.skillCritPct}%</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>치명타 발동 시 부상병 회복</span>
                    <strong className="font-mono-num text-[#5BE07A]">
                      최대 {CRIT_TRAIT_CAPS.critHealTroopsChance}% ({CRIT_TRAIT_CAPS.critHealTroopsAmt}명)
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>치명타 발동 시 체력 회복</span>
                    <strong className="font-mono-num text-[#5BE07A]">
                      최대 {CRIT_TRAIT_CAPS.critHealHpChance}% ({CRIT_TRAIT_CAPS.critHealHpAmt})
                    </strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
);
