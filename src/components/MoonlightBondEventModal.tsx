import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Coins,
  Flame,
  Gift,
  Heart,
  Lock,
  Mail,
  Moon,
  RotateCcw,
  Sparkles,
  Swords,
  UserPlus,
  X,
} from 'lucide-react';
import {
  MOONLIGHT_CHAPTERS,
  MOONLIGHT_ENDINGS,
  MOONLIGHT_EVENT_META,
  MOONLIGHT_EVENT_PAIR_IDS,
  MOONLIGHT_GRAND_REWARD,
  MOONLIGHT_LETTERS,
  MOONLIGHT_SYNERGY_TIERS,
  MoonlightChapterDef,
  MoonlightDialogueLine,
  formatMoonlightRewardSummary,
  getMoonlightChoiceCounts,
  getMoonlightSynergyLevel,
  normalizeMoonlightBondState,
} from '../data/specialBondEventData';
import { makePairKey } from '../data/gameData';
import type {
  GameSaveState,
  MoonlightBondChoiceKey,
  MoonlightBondEndingId,
} from '../types/game';
import { SmartImg } from './SmartImg';
import { playSfx } from '../utils/sound';

type MoonlightTab = 'STORY' | 'ENDINGS' | 'LETTERS' | 'SYNERGY';

interface MoonlightBondEventModalProps {
  open: boolean;
  save: GameSaveState;
  compact?: boolean;
  onClose: () => void;
  onCompleteChapter: (
    chapterId: string,
    choice: MoonlightBondChoiceKey
  ) => {
    ok: boolean;
    firstClear: boolean;
    unlockedNewEndingId?: MoonlightBondEndingId;
    message: string;
  };
  onClaimGrandReward: () => { ok: boolean; message: string };
  onMarkLetterRead: (letterId: string) => void;
  onOpenRecruit?: () => void;
  onOpenInteractionCamp?: () => void;
}

function getSpeakerLabel(speaker: MoonlightDialogueLine['speaker']): string {
  if (speaker === 'sunshangxiang') return '손상향 · 강동의 궁요희';
  if (speaker === 'lyujun') return '여준 · 와룡 문하 백봉';
  return '해설';
}

export const MoonlightBondEventModal: React.FC<MoonlightBondEventModalProps> = ({
  open,
  save,
  compact = false,
  onClose,
  onCompleteChapter,
  onClaimGrandReward,
  onMarkLetterRead,
  onOpenRecruit,
  onOpenInteractionCamp,
}) => {
  const [activeTab, setActiveTab] = useState<MoonlightTab>('STORY');
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [lineIndex, setLineIndex] = useState(0);
  const [phase, setPhase] = useState<'DIALOGUE' | 'CHOICE' | 'REACTION' | 'DONE'>('DIALOGUE');
  const [pickedChoice, setPickedChoice] = useState<MoonlightBondChoiceKey | null>(null);
  const [reactionIndex, setReactionIndex] = useState(0);
  const [chapterFeedback, setChapterFeedback] = useState<{
    message: string;
    firstClear: boolean;
    unlockedEndingTitle?: string;
  } | null>(null);
  const [selectedLetterId, setSelectedLetterId] = useState<string>(MOONLIGHT_LETTERS[0].id);

  const eventState = useMemo(
    () => normalizeMoonlightBondState(save.moonlightBondEvent),
    [save.moonlightBondEvent]
  );

  const clearedSet = useMemo(
    () => new Set(eventState.clearedChapterIds),
    [eventState.clearedChapterIds]
  );
  const clearedCount = eventState.clearedChapterIds.length;
  const totalChapters = MOONLIGHT_CHAPTERS.length;
  const allCleared = clearedCount >= totalChapters;
  const synergyLevel = getMoonlightSynergyLevel(clearedCount);
  const choiceCounts = useMemo(
    () => getMoonlightChoiceCounts(eventState.choicesByChapter),
    [eventState.choicesByChapter]
  );

  const pairKey = makePairKey(MOONLIGHT_EVENT_PAIR_IDS.sunshangxiang, MOONLIGHT_EVENT_PAIR_IDS.lyujun);
  const liveBond = save.bonds[pairKey];
  const hasSun = Boolean(save.roster[MOONLIGHT_EVENT_PAIR_IDS.sunshangxiang]);
  const hasLyu = Boolean(save.roster[MOONLIGHT_EVENT_PAIR_IDS.lyujun]);

  const activeChapter: MoonlightChapterDef | null = useMemo(
    () => MOONLIGHT_CHAPTERS.find((c) => c.id === activeChapterId) ?? null,
    [activeChapterId]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeChapterId) {
          setActiveChapterId(null);
          setChapterFeedback(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, activeChapterId, onClose]);

  const currentLine: MoonlightDialogueLine | null = useMemo(() => {
    if (!activeChapter) return null;
    if (phase === 'DIALOGUE' || phase === 'CHOICE') {
      return activeChapter.lines[Math.min(lineIndex, activeChapter.lines.length - 1)] ?? null;
    }
    if (phase === 'REACTION' && pickedChoice) {
      const list = activeChapter.choices[pickedChoice].reactionLines;
      return list[Math.min(reactionIndex, list.length - 1)] ?? null;
    }
    return null;
  }, [activeChapter, phase, lineIndex, pickedChoice, reactionIndex]);

  if (!open) return null;

  const isChapterUnlocked = (chapter: MoonlightChapterDef): boolean => {
    if (chapter.actNumber === 1) return true;
    const prev = MOONLIGHT_CHAPTERS[chapter.actNumber - 2];
    return prev ? clearedSet.has(prev.id) : true;
  };

  const startChapter = (chapter: MoonlightChapterDef) => {
    if (!isChapterUnlocked(chapter)) return;
    playSfx('tab_switch');
    setActiveChapterId(chapter.id);
    setLineIndex(0);
    setPhase('DIALOGUE');
    setPickedChoice(null);
    setReactionIndex(0);
    setChapterFeedback(null);
  };

  const handleAdvanceDialogue = () => {
    if (!activeChapter) return;
    playSfx('select');
    if (phase === 'DIALOGUE') {
      if (lineIndex + 1 < activeChapter.lines.length) {
        setLineIndex((i) => i + 1);
      } else {
        setPhase('CHOICE');
      }
    } else if (phase === 'REACTION' && pickedChoice) {
      const reactions = activeChapter.choices[pickedChoice].reactionLines;
      if (reactionIndex + 1 < reactions.length) {
        setReactionIndex((i) => i + 1);
      } else {
        const res = onCompleteChapter(activeChapter.id, pickedChoice);
        const endingTitle = res.unlockedNewEndingId
          ? MOONLIGHT_ENDINGS.find((e) => e.id === res.unlockedNewEndingId)?.title
          : undefined;
        setChapterFeedback({
          message: res.message,
          firstClear: res.firstClear,
          unlockedEndingTitle: endingTitle,
        });
        setPhase('DONE');
      }
    }
  };

  const handleSelectChoice = (choiceKey: MoonlightBondChoiceKey) => {
    if (!activeChapter) return;
    playSfx('tab_switch');
    setPickedChoice(choiceKey);
    setReactionIndex(0);
    setPhase('REACTION');
  };

  const handleSkipToChoice = () => {
    if (!activeChapter) return;
    playSfx('select');
    setLineIndex(activeChapter.lines.length - 1);
    setPhase('CHOICE');
  };

  const unlockedLettersCount = MOONLIGHT_LETTERS.filter((l) => clearedCount >= l.unlockAct).length;
  const unreadLettersCount = MOONLIGHT_LETTERS.filter(
    (l) => clearedCount >= l.unlockAct && !eventState.readLetterIds.includes(l.id)
  ).length;
  const grandRewardAvailable = allCleared && !eventState.grandRewardClaimed;

  const selectedLetter =
    MOONLIGHT_LETTERS.find((l) => l.id === selectedLetterId) ?? MOONLIGHT_LETTERS[0];

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/82 ${
        compact ? 'p-1.5' : 'p-3 sm:p-5'
      }`}
    >
      <div
        data-testid="moonlight-bond-event-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl bg-[#15100D] border-2 border-[#C49652] shadow-2xl overflow-hidden text-[#F5EBDC] anim-rpg-modal rpg-brass-frame"
      >
        {/* Top Hero Banner */}
        <div className="relative shrink-0 overflow-hidden border-b border-[#6C4E2C] bg-[#1B130E]">
          <SmartImg
            src={MOONLIGHT_EVENT_META.heroBackdropUrl}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A100D]/95 via-[#251516]/80 to-[#141320]/95" />

          <div className={`relative z-10 flex items-center justify-between gap-3 ${compact ? 'px-3 py-2.5' : 'px-5 py-3.5'}`}>
            <div className="flex items-center gap-3 min-w-0">
              <div className="hidden sm:flex items-center -space-x-2 shrink-0">
                <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#FB923C]/90 bg-[#241612] shadow-md">
                  <SmartImg
                    src={MOONLIGHT_EVENT_META.sunshangxiangPortrait}
                    alt="손상향"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#A78BFA]/90 bg-[#1B1626] shadow-md">
                  <SmartImg
                    src={MOONLIGHT_EVENT_META.lyujunPortrait}
                    alt="여준"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-bold text-[#F7CA73]">
                  <Sparkles className="w-3.5 h-3.5 text-[#FB923C] shrink-0" />
                  <span className="truncate">{MOONLIGHT_EVENT_META.hanja} · 특별 인연 이벤트</span>
                </div>
                <h2 className={`${compact ? 'text-base' : 'text-lg sm:text-xl'} font-black font-display text-[#FFF5E2] truncate`}>
                  {MOONLIGHT_EVENT_META.title}
                </h2>
                <p className="text-[11px] text-[#DECDB6] line-clamp-1 hidden sm:block">
                  {MOONLIGHT_EVENT_META.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#140E0C]/85 border border-[#6E5130] text-[11px] font-mono-num">
                <span className="text-[#FDE68A]">
                  진행 <strong>{clearedCount}/{totalChapters}막</strong>
                </span>
                <span className="text-[#5F4B37]">|</span>
                <span className="text-[#C4B5FD]">
                  엔딩 <strong>{eventState.unlockedEndingIds.length}/{MOONLIGHT_ENDINGS.length}</strong>
                </span>
                <span className="text-[#5F4B37]">|</span>
                <span className="text-[#FDA4AF]">
                  인연 <strong>{eventState.storyAffinity}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="닫기"
                className="p-2 rounded-lg text-[#D5C3AA] hover:text-white hover:bg-[#312219] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Progress bar + Tabs */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 pb-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'STORY', label: `스토리 (${clearedCount}/${totalChapters})`, icon: <BookOpen className="w-3.5 h-3.5" /> },
                  { id: 'ENDINGS', label: `엔딩 도감 (${eventState.unlockedEndingIds.length}/3)`, icon: <Award className="w-3.5 h-3.5" /> },
                  {
                    id: 'LETTERS',
                    label: `후일담 서신 (${unlockedLettersCount}/3)`,
                    icon: <Mail className="w-3.5 h-3.5" />,
                    badge: unreadLettersCount,
                  },
                  {
                    id: 'SYNERGY',
                    label: `완주 특전 · 시너지`,
                    icon: <Heart className="w-3.5 h-3.5" />,
                    badge: grandRewardAvailable ? 1 : 0,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playSfx('tab_switch');
                    setActiveTab(tab.id);
                    if (tab.id !== 'STORY') {
                      setActiveChapterId(null);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-b from-[#D4A24F] to-[#986D29] text-[#1A1109] border-[#FFE099]'
                      : 'bg-[#1D1510]/85 text-[#D8C6AC] border-[#59422B] hover:border-[#C49652] hover:text-white'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {'badge' in tab && tab.badge && tab.badge > 0 ? (
                    <span className="ml-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#DC2626] text-white font-mono-num text-[10px] leading-4 text-center font-black">
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>

            <div className="hidden sm:flex items-center gap-2 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#3A1B10]/85 border border-[#FB923C]/60 text-[#FED7AA]">
                <Flame className="w-3 h-3" /> 홍염 {choiceCounts.flame}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#211839]/85 border border-[#A78BFA]/60 text-[#DDD6FE]">
                <Moon className="w-3 h-3" /> 월하 {choiceCounts.moon}
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 bg-gradient-to-b from-[#17110E] via-[#131012] to-[#120F0E]">
          {/* STORY TAB */}
          {activeTab === 'STORY' && !activeChapter && (
            <div className="space-y-4">
              {/* Mini status bar */}
              <div className="rounded-xl border border-[#5B4229] bg-[#1C1410] p-3 flex flex-wrap items-center justify-between gap-3 rpg-moonlight-crest rpg-parchment-panel">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <span className="font-bold text-[#F7DC9C]">
                      서사 완주율 · {Math.round((clearedCount / totalChapters) * 100)}%
                    </span>
                    <span className="font-mono-num text-[11px] text-[#CBB89D]">
                      현재 시너지 Lv.{synergyLevel}/3 · 보유 인연도 {liveBond?.affinity ?? 0}/300
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden rpg-stat-bar-track">
                    <div
                      className="h-full bg-gradient-to-r from-[#FB923C] via-[#F2C15A] to-[#A78BFA] rpg-stat-bar-fill"
                      style={{ width: `${Math.round((clearedCount / totalChapters) * 100)}%` }}
                    />
                  </div>
                </div>
                {grandRewardAvailable && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('SYNERGY')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-[#1A1006] text-xs font-black cursor-pointer hover:brightness-110 shrink-0"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    완주 특전 수령하기
                  </button>
                )}
              </div>

              {/* Chapter Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {MOONLIGHT_CHAPTERS.map((ch) => {
                  const unlocked = isChapterUnlocked(ch);
                  const cleared = clearedSet.has(ch.id);
                  const choiceKey = eventState.choicesByChapter[ch.id];
                  const choiceMeta = choiceKey ? ch.choices[choiceKey] : null;
                  return (
                    <div
                      key={ch.id}
                      className={`group relative rounded-xl overflow-hidden border flex flex-col transition-all ${
                        cleared
                          ? 'border-[#8D7143] bg-[#1D1510]'
                          : unlocked
                          ? 'border-[#E09F55]/85 bg-[#221712] shadow-lg'
                          : 'border-[#332920] bg-[#14100E] opacity-70'
                      }`}
                    >
                      <div className="relative h-28 overflow-hidden bg-[#120D0A]">
                        <SmartImg
                          src={ch.backdropUrl}
                          alt={ch.title}
                          className={`w-full h-full object-cover transition-transform duration-300 ${
                            unlocked ? 'group-hover:scale-105' : 'grayscale opacity-50'
                          }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1A120E] via-[#1A120E]/40 to-transparent" />
                        <div className="absolute top-2 left-2 flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded bg-[#140E0A]/90 border border-[#C49652]/70 text-[10px] font-bold text-[#FFE4A6]">
                            제{ch.actNumber}막
                          </span>
                          <span className="px-2 py-0.5 rounded bg-black/70 text-[10px] text-[#E6D6BF]">
                            {ch.moodLabel}
                          </span>
                        </div>
                        <div className="absolute top-2 right-2">
                          {cleared ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#113124]/95 border border-[#4ADE80]/70 text-[10px] font-bold text-[#86EFAC]">
                              <CheckCircle2 className="w-3 h-3" /> 완료
                            </span>
                          ) : unlocked ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#4A2512]/95 border border-[#FB923C]/80 text-[10px] font-bold text-[#FED7AA]">
                              <Sparkles className="w-3 h-3" /> 감상 가능
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/80 border border-[#5B4D40] text-[10px] text-[#A89B8B]">
                              <Lock className="w-3 h-3" /> 잠김
                            </span>
                          )}
                        </div>
                        <div className="absolute bottom-2 left-3 right-3">
                          <div className="text-[10px] text-[#F2CA7B] font-semibold">{ch.hanja}</div>
                          <div className="text-sm font-black font-display text-[#FFF5E2] truncate">
                            {ch.title}
                          </div>
                        </div>
                      </div>

                      <div className="p-3 flex-1 flex flex-col gap-2">
                        <p className="text-xs text-[#D6C6B0] leading-relaxed line-clamp-2">
                          {ch.subtitle}
                        </p>

                        <div className="text-[10.5px] text-[#B8D8C2] bg-[#131E18] border border-[#2C4B39] rounded-lg px-2 py-1">
                          {cleared ? '최초 보상 수령 완료' : `최초 보상: ${formatMoonlightRewardSummary(ch.firstClearRewards)}`}
                        </div>

                        {choiceMeta && (
                          <div className="text-[10.5px] flex items-center gap-1.5 text-[#E8D7BE]">
                            {choiceMeta.style === 'FLAME' ? (
                              <Flame className="w-3 h-3 text-[#FB923C] shrink-0" />
                            ) : (
                              <Moon className="w-3 h-3 text-[#A78BFA] shrink-0" />
                            )}
                            <span className="truncate">선택 기록: {choiceMeta.toneBadge}</span>
                          </div>
                        )}

                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() => startChapter(ch)}
                          className={`mt-auto w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold border transition-colors ${
                            !unlocked
                              ? 'bg-[#181310] border-[#30261E] text-[#6E6053] cursor-not-allowed'
                              : cleared
                              ? 'bg-[#291F17] border-[#7F623B] text-[#F7E3B5] hover:border-[#E7B963] cursor-pointer'
                              : 'bg-gradient-to-b from-[#E5B85C] to-[#AB7C28] border-[#FFE199] text-[#1A1108] hover:brightness-110 cursor-pointer'
                          }`}
                        >
                          {cleared ? (
                            <>
                              <RotateCcw className="w-3.5 h-3.5" /> 다시 보기 · 선택지 변경
                            </>
                          ) : unlocked ? (
                            <>
                              <BookOpen className="w-3.5 h-3.5" /> 제{ch.actNumber}막 감상하기
                            </>
                          ) : (
                            <>이전 막 완료 후 개방</>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VISUAL NOVEL STAGE PLAYER */}
          {activeTab === 'STORY' && activeChapter && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveChapterId(null);
                    setChapterFeedback(null);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#231912] border border-[#6E5231] text-xs font-bold text-[#EAD8BE] hover:border-[#E5BC66] cursor-pointer"
                >
                  ← 목록으로
                </button>
                <div className="text-xs font-bold text-[#F7DC9C]">
                  {activeChapter.hanja} · {activeChapter.title}
                </div>
                <span className="text-[11px] text-[#C5B49C]">{activeChapter.sceneTag}</span>
              </div>

              {/* Scene Stage */}
              <div className="relative rounded-2xl overflow-hidden border-2 border-[#99723F] min-h-[360px] sm:min-h-[410px] flex flex-col justify-between bg-[#100C0A] shadow-2xl">
                <SmartImg
                  src={activeChapter.backdropUrl}
                  alt={activeChapter.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D0908]/96 via-[#140E0D]/55 to-[#100B14]/65" />

                {/* Dual Character Portraits */}
                <div className="relative z-10 flex items-end justify-center gap-4 sm:gap-12 pt-6 px-4 flex-1">
                  <div
                    className={`flex flex-col items-center transition-all duration-300 ${
                      currentLine?.speaker === 'sunshangxiang'
                        ? 'scale-105 opacity-100 drop-shadow-[0_0_20px_rgba(251,146,60,0.55)]'
                        : 'scale-95 opacity-60'
                    }`}
                  >
                    <div className="w-28 h-36 sm:w-36 sm:h-48 rounded-xl overflow-hidden border-2 border-[#FB923C]/90 bg-[#231411] shadow-xl">
                      <SmartImg
                        src={MOONLIGHT_EVENT_META.sunshangxiangPortrait}
                        alt="손상향"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <span className="mt-1.5 px-2 py-0.5 rounded bg-[#2B140E]/90 border border-[#FB923C]/70 text-[10.5px] font-bold text-[#FED7AA]">
                      손상향
                    </span>
                  </div>

                  <div
                    className={`flex flex-col items-center transition-all duration-300 ${
                      currentLine?.speaker === 'lyujun'
                        ? 'scale-105 opacity-100 drop-shadow-[0_0_20px_rgba(167,139,250,0.55)]'
                        : 'scale-95 opacity-60'
                    }`}
                  >
                    <div className="w-28 h-36 sm:w-36 sm:h-48 rounded-xl overflow-hidden border-2 border-[#A78BFA]/90 bg-[#181426] shadow-xl">
                      <SmartImg
                        src={MOONLIGHT_EVENT_META.lyujunPortrait}
                        alt="여준"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <span className="mt-1.5 px-2 py-0.5 rounded bg-[#1B1530]/90 border border-[#A78BFA]/70 text-[10.5px] font-bold text-[#DDD6FE]">
                      여준
                    </span>
                  </div>
                </div>

                {/* Dialogue / Choice / Done Panel */}
                <div className="relative z-10 p-3 sm:p-4">
                  {(phase === 'DIALOGUE' || phase === 'REACTION') && currentLine && (
                    <div
                      onClick={handleAdvanceDialogue}
                      className="rounded-xl border border-[#C49652]/85 bg-[#16100C]/92 p-3.5 sm:p-4 cursor-pointer hover:border-[#FFE099] transition-colors"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-xs font-extrabold ${
                              currentLine.speaker === 'sunshangxiang'
                                ? 'bg-[#451D10] text-[#FED7AA] border border-[#FB923C]/70'
                                : currentLine.speaker === 'lyujun'
                                ? 'bg-[#251A42] text-[#DDD6FE] border border-[#A78BFA]/70'
                                : 'bg-[#2C241B] text-[#EED9B3] border border-[#8A6D43]'
                            }`}
                          >
                            {getSpeakerLabel(currentLine.speaker)}
                          </span>
                          <span className="text-[11px] text-[#CEBA9E]">· {currentLine.emotion}</span>
                        </div>
                        <span className="font-mono-num text-[10.5px] text-[#A89378]">
                          {phase === 'DIALOGUE'
                            ? `${lineIndex + 1} / ${activeChapter.lines.length}`
                            : `${reactionIndex + 1} / ${
                                pickedChoice ? activeChapter.choices[pickedChoice].reactionLines.length : 1
                              }`}
                        </span>
                      </div>

                      <p className="text-sm sm:text-[15px] leading-relaxed text-[#FAF1E4] min-h-[48px]">
                        {currentLine.text}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        {phase === 'DIALOGUE' ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSkipToChoice();
                            }}
                            className="text-[11px] font-semibold text-[#C8B59B] hover:text-[#FFF0D2] underline cursor-pointer"
                          >
                            선택지로 건너뛰기
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-[#F7CA73]">
                            {pickedChoice ? activeChapter.choices[pickedChoice].toneBadge : ''} 반응 장면
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#D4A24F] text-[#1A1109] text-xs font-extrabold">
                          다음 <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  )}

                  {phase === 'CHOICE' && (
                    <div className="rounded-xl border-2 border-[#E7B963] bg-[#17110D]/95 p-4 space-y-3">
                      <div className="text-center">
                        <span className="text-[11px] font-bold text-[#F7CA73]">운명의 선택지</span>
                        <h3 className="text-sm sm:text-base font-black text-[#FFF5E2] mt-0.5">
                          {activeChapter.choicePrompt}
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {(['A', 'B'] as const).map((key) => {
                          const choice = activeChapter.choices[key];
                          const isFlame = choice.style === 'FLAME';
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => handleSelectChoice(key)}
                              className={`text-left rounded-xl border p-3.5 transition-all cursor-pointer ${
                                isFlame
                                  ? 'border-[#FB923C]/80 bg-[#2A1610] hover:bg-[#3A1E15] hover:border-[#FDBA74]'
                                  : 'border-[#A78BFA]/80 bg-[#1B152C] hover:bg-[#271E40] hover:border-[#C4B5FD]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span
                                  className={`inline-flex items-center gap-1 text-[10.5px] font-black px-2 py-0.5 rounded ${
                                    isFlame
                                      ? 'bg-[#4B2012] text-[#FED7AA]'
                                      : 'bg-[#2E2150] text-[#DDD6FE]'
                                  }`}
                                >
                                  {isFlame ? <Flame className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
                                  {choice.toneBadge}
                                </span>
                                <span className="text-[10.5px] font-mono-num text-[#FDE68A]">
                                  +{choice.affinityGain}
                                </span>
                              </div>
                              <div className="text-xs sm:text-sm font-bold text-[#FFF5E6]">
                                {choice.label}
                              </div>
                              <div className="text-[11px] text-[#C8B9A6] mt-1">{choice.summary}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {phase === 'DONE' && (
                    <div className="rounded-xl border-2 border-[#4ADE80]/80 bg-[#112219]/95 p-4 text-center space-y-3">
                      <div className="inline-flex items-center gap-1.5 text-sm font-black text-[#86EFAC]">
                        <CheckCircle2 className="w-4 h-4" />
                        제{activeChapter.actNumber}막 「{activeChapter.title}」 완료!
                      </div>
                      {chapterFeedback && (
                        <p className="text-xs text-[#E4F7EB] leading-relaxed">
                          {chapterFeedback.message}
                        </p>
                      )}
                      {chapterFeedback?.unlockedEndingTitle && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#3A2810] border border-[#F2C15A] text-xs font-extrabold text-[#FFE8A3]">
                          <Award className="w-3.5 h-3.5" />
                          새 엔딩 해금: {chapterFeedback.unlockedEndingTitle}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveChapterId(null);
                            setChapterFeedback(null);
                          }}
                          className="px-4 py-2 rounded-lg bg-[#24382C] border border-[#5EA87D] text-xs font-bold text-[#D9F7E4] hover:brightness-110 cursor-pointer"
                        >
                          막 목록으로
                        </button>
                        {activeChapter.actNumber < MOONLIGHT_CHAPTERS.length ? (
                          <button
                            type="button"
                            onClick={() => startChapter(MOONLIGHT_CHAPTERS[activeChapter.actNumber])}
                            className="px-4 py-2 rounded-lg bg-gradient-to-b from-[#E5B85C] to-[#AB7C28] border border-[#FFE199] text-xs font-black text-[#1A1108] hover:brightness-110 cursor-pointer"
                          >
                            다음 막 바로 진행 →
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveChapterId(null);
                              setActiveTab('SYNERGY');
                            }}
                            className="px-4 py-2 rounded-lg bg-gradient-to-b from-[#F59E0B] to-[#D97706] border border-[#FDE68A] text-xs font-black text-[#1A1108] hover:brightness-110 cursor-pointer"
                          >
                            완주 특전 확인하기 →
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ENDINGS TAB */}
          {activeTab === 'ENDINGS' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {MOONLIGHT_ENDINGS.map((ending) => {
                const unlocked = eventState.unlockedEndingIds.includes(ending.id);
                const isActive = eventState.activeEndingId === ending.id;
                return (
                  <div
                    key={ending.id}
                    className={`rounded-xl overflow-hidden border flex flex-col ${
                      unlocked ? 'border-[#C49652] bg-[#1C1510]' : 'border-[#332920] bg-[#14100E] opacity-80'
                    }`}
                  >
                    <div className="relative h-32 overflow-hidden">
                      <SmartImg
                        src={ending.backdropUrl}
                        alt={ending.title}
                        className={`w-full h-full object-cover ${unlocked ? '' : 'grayscale opacity-40'}`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1C1510] via-[#1C1510]/45 to-transparent" />
                      <div className="absolute top-2 right-2">
                        {unlocked ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#143022]/90 border border-[#4ADE80]/70 text-[10px] font-bold text-[#86EFAC]">
                            <CheckCircle2 className="w-3 h-3" /> {isActive ? '현재 결말' : '수집 완료'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/80 border border-[#5B4D40] text-[10px] text-[#A89B8B]">
                            <Lock className="w-3 h-3" /> 미해금
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-2 left-3 right-3">
                        <div className="text-[10px] font-bold" style={{ color: ending.accentColor }}>
                          {ending.hanja}
                        </div>
                        <div className="text-sm font-black font-display text-[#FFF5E2]">
                          {ending.title}
                        </div>
                      </div>
                    </div>
                    <div className="p-3.5 space-y-2 flex-1 flex flex-col">
                      <div className="text-[11px] font-semibold text-[#F5D689]">
                        달성 조건: {ending.conditionLabel}
                      </div>
                      <p className="text-xs leading-relaxed text-[#D8C7B2] flex-1">
                        {unlocked
                          ? ending.narration
                          : '제5막까지 완주하며 조건에 맞는 선택지를 고르면 이 결말이 기록됩니다.'}
                      </p>
                      <div className="rounded-lg bg-[#14100C] border border-[#4D3A26] px-2.5 py-1.5 text-[10.5px] text-[#C8B59B]">
                        {ending.bonusTitle} · {ending.bonusLabel}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* LETTERS TAB */}
          {activeTab === 'LETTERS' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-2">
                {MOONLIGHT_LETTERS.map((letter) => {
                  const unlocked = clearedCount >= letter.unlockAct;
                  const read = eventState.readLetterIds.includes(letter.id);
                  const active = selectedLetter.id === letter.id;
                  return (
                    <button
                      key={letter.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        playSfx('tab_switch');
                        setSelectedLetterId(letter.id);
                        if (unlocked && !read) onMarkLetterRead(letter.id);
                      }}
                      className={`w-full text-left rounded-xl border p-3 transition-colors ${
                        !unlocked
                          ? 'border-[#2E251E] bg-[#14100E] text-[#736557] cursor-not-allowed'
                          : active
                          ? 'border-[#E7B963] bg-[#281C13] text-[#FFF4DE] cursor-pointer'
                          : 'border-[#574029] bg-[#1A130E] text-[#DAC8B0] hover:border-[#C49652] cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[10.5px] font-bold text-[#F5CA70]">
                          {unlocked ? letter.sealLabel : letter.dateLabel}
                        </span>
                        {unlocked && !read ? (
                          <span className="px-1.5 py-0.5 rounded bg-[#DC2626] text-white text-[9.5px] font-black">
                            NEW
                          </span>
                        ) : !unlocked ? (
                          <Lock className="w-3 h-3" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3 text-[#4ADE80]" />
                        )}
                      </div>
                      <div className="text-xs font-extrabold truncate">{letter.title}</div>
                      <div className="text-[10.5px] text-[#AD9B84] mt-0.5">
                        보낸 이: {letter.sender === 'sunshangxiang' ? '손상향' : '여준'}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="md:col-span-2">
                {clearedCount >= selectedLetter.unlockAct ? (
                  <div className="rounded-xl border-2 border-[#B58B4D] bg-gradient-to-b from-[#2A2016] to-[#1C140F] p-5 space-y-4 shadow-xl">
                    <div className="flex items-center justify-between gap-3 border-b border-[#5B432B] pb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#E7B963]">
                          <SmartImg
                            src={
                              selectedLetter.sender === 'sunshangxiang'
                                ? MOONLIGHT_EVENT_META.sunshangxiangPortrait
                                : MOONLIGHT_EVENT_META.lyujunPortrait
                            }
                            alt={selectedLetter.sender}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div>
                          <div className="text-[11px] font-semibold text-[#F5CA70]">
                            받는 이: {selectedLetter.recipient}
                          </div>
                          <h3 className="text-base font-black font-display text-[#FFF5E2]">
                            {selectedLetter.title}
                          </h3>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-md border border-[#B91C1C]/80 bg-[#4A1212] text-[10.5px] font-black text-[#FECACA]">
                        {selectedLetter.sealLabel}
                      </span>
                    </div>

                    <div className="space-y-3 text-sm leading-relaxed text-[#EFE3D2]">
                      {selectedLetter.body.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>

                    <div className="text-right text-xs font-bold font-display text-[#F5D689] pt-2">
                      {selectedLetter.closing}
                    </div>
                  </div>
                ) : (
                  <div className="h-full min-h-[220px] rounded-xl border border-dashed border-[#4E3A26] bg-[#16110D] flex flex-col items-center justify-center p-6 text-center text-[#A89680] gap-2">
                    <Lock className="w-7 h-7 text-[#7E6343]" />
                    <div className="text-sm font-bold text-[#D9C7AF]">아직 봉인된 서신입니다</div>
                    <div className="text-xs">제{selectedLetter.unlockAct}막을 완료하면 두 사람의 후일담 서신이 열립니다.</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SYNERGY & GRAND REWARD TAB */}
          {activeTab === 'SYNERGY' && (
            <div className="space-y-4">
              {/* Pair Recruitment & Live Bond Status */}
              <div className="rounded-xl border border-[#7E5D36] bg-[#1C140F] p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center -space-x-2">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#FB923C]">
                      <SmartImg
                        src={MOONLIGHT_EVENT_META.sunshangxiangPortrait}
                        alt="손상향"
                        className={`w-full h-full object-cover object-top ${hasSun ? '' : 'grayscale opacity-60'}`}
                      />
                    </div>
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#A78BFA]">
                      <SmartImg
                        src={MOONLIGHT_EVENT_META.lyujunPortrait}
                        alt="여준"
                        className={`w-full h-full object-cover object-top ${hasLyu ? '' : 'grayscale opacity-60'}`}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-black text-[#FFF5E2]">
                      홍염과 백봉 · 월하의 맹세
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px]">
                      <span className={hasSun ? 'text-[#86EFAC] font-bold' : 'text-[#A89680]'}>
                        손상향 {hasSun ? '보유 중' : '미등용'}
                      </span>
                      <span className="text-[#5C4833]">·</span>
                      <span className={hasLyu ? 'text-[#86EFAC] font-bold' : 'text-[#A89680]'}>
                        여준 {hasLyu ? '보유 중' : '미등용'}
                      </span>
                      <span className="text-[#5C4833]">·</span>
                      <span className="text-[#FDE68A] font-mono-num">
                        인연 Lv.{liveBond?.level ?? 0} ({liveBond?.affinity ?? 0}/300)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {hasSun && hasLyu && onOpenInteractionCamp ? (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenInteractionCamp();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#2A1D13] border border-[#C49652] text-xs font-bold text-[#FDE68A] hover:brightness-110 cursor-pointer"
                    >
                      <Swords className="w-3.5 h-3.5" /> 연무·주연 교류로 이동
                    </button>
                  ) : null}
                  {(!hasSun || !hasLyu) && onOpenRecruit ? (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenRecruit();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-b from-[#E5B85C] to-[#AB7C28] border border-[#FFE199] text-xs font-black text-[#1A1108] hover:brightness-110 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" /> 명장 등용 가기
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Synergy Tiers */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {MOONLIGHT_SYNERGY_TIERS.map((tier) => {
                  const unlocked = synergyLevel >= tier.level;
                  return (
                    <div
                      key={tier.level}
                      className={`rounded-xl border p-3.5 space-y-2 ${
                        unlocked
                          ? 'border-[#C49652] bg-gradient-to-b from-[#2A1E14] to-[#1A130E]'
                          : 'border-[#332920] bg-[#14100E] opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#F5CA70]">
                          시너지 Lv.{tier.level} · {tier.hanja}
                        </span>
                        {unlocked ? (
                          <span className="text-[10px] font-bold text-[#86EFAC]">활성</span>
                        ) : (
                          <span className="text-[10px] text-[#9E8E78]">{tier.requiredActs}막 완료 시</span>
                        )}
                      </div>
                      <div className="text-sm font-black font-display text-[#FFF5E2]">{tier.title}</div>
                      <div className="text-xs font-bold text-[#7EE6B2]">{tier.statsSummary}</div>
                      <p className="text-[11.5px] leading-relaxed text-[#CEBEA8]">{tier.description}</p>
                    </div>
                  );
                })}
              </div>

              {/* Grand Completion Reward Card */}
              <div className="rounded-2xl border-2 border-[#E7B963] bg-gradient-to-r from-[#2D1F11] via-[#3A2516] to-[#211A30] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1.5 text-center sm:text-left">
                  <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#FFE08A]">
                    <Coins className="w-4 h-4" /> 전 막 완주 기념 · 월하의 대포상
                  </div>
                  <div className="text-sm font-bold text-[#FFF5E6]">
                    {formatMoonlightRewardSummary(MOONLIGHT_GRAND_REWARD)}
                  </div>
                  <div className="text-[11px] text-[#D8C7B2]">
                    5막을 모두 완료하면 한 번 수령할 수 있습니다. (손상향·여준 미보유 상태에서도 재화와 인연도는 모두 누적됩니다.)
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!grandRewardAvailable}
                  onClick={() => {
                    const res = onClaimGrandReward();
                    if (res.ok) playSfx('victory');
                  }}
                  className={`shrink-0 px-5 py-2.5 rounded-xl text-xs font-black border transition-all ${
                    eventState.grandRewardClaimed
                      ? 'bg-[#172C20] border-[#4A7C5F] text-[#86EFAC] cursor-default'
                      : grandRewardAvailable
                      ? 'bg-gradient-to-b from-[#FDE047] to-[#D97706] border-[#FFF3B0] text-[#1A1006] hover:brightness-110 cursor-pointer shadow-lg'
                      : 'bg-[#1E1712] border-[#443528] text-[#8C7B67] cursor-not-allowed'
                  }`}
                >
                  {eventState.grandRewardClaimed
                    ? '완주 특전 수령 완료'
                    : grandRewardAvailable
                    ? '완주 특전 지금 수령!'
                    : `진행 중 (${clearedCount}/${totalChapters}막)`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
