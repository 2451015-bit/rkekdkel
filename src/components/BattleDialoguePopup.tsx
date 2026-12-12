import React, { useEffect, useState } from 'react';
import { Swords, Trophy, X, ChevronRight } from 'lucide-react';
import { ELEMENT_INFO } from '../data/gameData';
import { ElementType, Faction } from '../types/game';
import { getPortraitImgStyle } from './HeroPortrait';
import { SmartImg } from './SmartImg';
import { useDetailInspect } from '../context/DetailInspectContext';

const FACTION_META: Record<Faction, { name: string; color: string }> = {
  SHU: { name: '촉한(蜀)', color: '#5ED098' },
  WEI: { name: '조위(魏)', color: '#63B3ED' },
  WU: { name: '동오(吳)', color: '#F57A65' },
  WARLORD: { name: '군웅(群)', color: '#D4A853' },
};

export interface BattleDialoguePopupEntry {
  heroId: string;
  heroName: string;
  courtesyName?: string;
  heroTitle?: string;
  portraitUrl: string;
  element: ElementType;
  faction: Faction;
  quote: string;
  kills?: number;
  isLeader?: boolean;
  isMvp?: boolean;
}

interface BattleDialoguePopupProps {
  mode: 'START' | 'VICTORY';
  entries: BattleDialoguePopupEntry[];
  missionTitle: string;
  turnsTaken?: number;
  compact?: boolean;
  autoDismissMs?: number;
  onDismiss: () => void;
}

export const BattleDialoguePopup: React.FC<BattleDialoguePopupProps> = ({
  mode,
  entries,
  missionTitle,
  turnsTaken,
  compact = false,
  autoDismissMs = 4200,
  onDismiss,
}) => {
  const { inspectHero } = useDetailInspect();
  const [activeIndex, setActiveIndex] = useState(0);
  const [userInteracted, setUserInteracted] = useState(false);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const safeIndex = Math.min(activeIndex, Math.max(0, entries.length - 1));
  const current = entries[safeIndex];

  useEffect(() => {
    setActiveIndex(0);
    setUserInteracted(false);
  }, [mode, missionTitle]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onDismiss]);

  useEffect(() => {
    if (userInteracted || autoDismissMs <= 0) return;
    const tId = window.setTimeout(() => {
      onDismiss();
    }, autoDismissMs);
    return () => window.clearTimeout(tId);
  }, [userInteracted, autoDismissMs, onDismiss]);

  if (!current) return null;

  const isVictory = mode === 'VICTORY';
  const elemInfo = ELEMENT_INFO[current.element];
  const factionInfo = FACTION_META[current.faction];
  const accentColor = isVictory ? '#5ED098' : '#D4A853';
  const accentSoft = isVictory ? 'rgba(94, 208, 152, 0.24)' : 'rgba(212, 168, 83, 0.24)';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isVictory ? '승리 장수 특수 대사' : '개전 장수 특수 대사'}
      data-testid={isVictory ? 'battle-victory-dialogue-popup' : 'battle-start-dialogue-popup'}
      onClick={onDismiss}
      className={`fixed inset-0 z-[58] flex items-center justify-center bg-black/68 backdrop-blur-[2px] ${compact ? 'p-1.5' : 'p-3 @xl:p-5'} anim-battle-special-backdrop`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[92%] flex flex-col rounded-xl border bg-[#16110D] shadow-[0_24px_64px_rgba(0,0,0,0.92)] overflow-hidden anim-battle-special-card"
        style={{
          borderColor: `${accentColor}99`,
          boxShadow: `0 0 42px ${accentSoft}, 0 24px 64px rgba(0,0,0,0.92)`,
        }}
      >
        {/* Top editorial banner header */}
        <div
          className={`shrink-0 flex items-center justify-between gap-2.5 border-b border-[#3E3021] ${compact ? 'px-3 py-1.5' : 'px-4 py-2.5'}`}
          style={{
            background: isVictory
              ? 'linear-gradient(90deg, #13291E 0%, #1B2019 55%, #16110D 100%)'
              : 'linear-gradient(90deg, #2B1F11 0%, #1F1710 55%, #16110D 100%)',
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`shrink-0 ${compact ? 'w-7 h-7 text-[11px]' : 'w-9 h-9 text-xs'} rounded-lg border flex items-center justify-center font-display font-black shadow-inner anim-battle-special-seal`}
              style={{
                borderColor: `${accentColor}AA`,
                backgroundColor: isVictory ? '#183C2B' : '#352512',
                color: accentColor,
              }}
            >
              {isVictory ? '勝戰' : '開戰'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: accentColor }}>
                {isVictory ? <Trophy className="w-3.5 h-3.5 shrink-0" /> : <Swords className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">
                  {isVictory ? '전투 승리 · 장수 승전 대사' : '전투 개시 · 출진 특수 대사'}
                </span>
              </div>
              <div className="text-xs text-[#C8B89A] truncate">
                {missionTitle}
                {isVictory && typeof turnsTaken === 'number' ? ` · ${turnsTaken}턴 교전` : ''}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            className="shrink-0 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#C8B89A] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Hero Portrait & Dialogue Body */}
        <div
          key={`${mode}_${current.heroId}`}
          className={`flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col @sm:flex-row items-stretch ${compact ? 'gap-3 p-3' : 'gap-4 p-4 @xl:p-5'}`}
        >
          {/* Portrait Frame (3:4 uncropped with ambient backdrop) */}
          <button
            type="button"
            onClick={() => {
              setUserInteracted(true);
              inspectHero(current.heroId);
            }}
            title={`${current.heroName} 상세정보`}
            className={`relative shrink-0 mx-auto @sm:mx-0 rounded-xl overflow-hidden border bg-[#120E0A] shadow-xl anim-battle-special-portrait aspect-[3/4] cursor-pointer hover:brightness-110 transition-all ${
              compact ? 'w-24 @sm:w-28' : 'w-32 @xl:w-40'
            }`}
            style={{
              borderColor: `${elemInfo.color}88`,
              boxShadow: `0 0 24px ${elemInfo.color}33`,
            }}
          >
            {current.portraitUrl && failedSrc !== current.portraitUrl ? (
              <>
                <SmartImg
                  src={current.portraitUrl}
                  alt=""
                  aria-hidden="true"
                  loading="eager"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover blur-md opacity-40 scale-110"
                />
                <SmartImg
                  src={current.portraitUrl}
                  alt={current.heroName}
                  loading="eager"
                  onError={() => setFailedSrc(current.portraitUrl)}
                  style={getPortraitImgStyle(current.portraitUrl, 'tall')}
                  className="relative z-0 w-full h-full object-contain"
                />
              </>
            ) : (
              <div
                className="w-full h-full flex items-center justify-center font-display text-3xl font-black text-[#F5E6C8]"
                style={{
                  background: `radial-gradient(circle at 50% 35%, ${elemInfo.color}33 0%, #19130E 70%)`,
                }}
              >
                {current.heroName.slice(0, 2)}
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/85 via-black/40 to-transparent"
            />
            <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1 text-xs font-bold text-[#FAF0DC]">
              <span className="truncate">{current.heroName}</span>
              <span className="font-mono-num shrink-0" style={{ color: elemInfo.color }}>
                {elemInfo.hanja}
              </span>
            </div>
          </button>

          {/* Right: Metadata, Name, Special Dialogue */}
          <div className={`flex-1 min-w-0 flex flex-col justify-between ${compact ? 'gap-2.5' : 'gap-3'} anim-battle-special-quote`}>
            <div className={compact ? 'space-y-1.5' : 'space-y-2'}>
              {/* Unboxed typographic metadata */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#B9A789]">
                <span style={{ color: factionInfo.color }} className="font-semibold">
                  {factionInfo.name}
                </span>
                {current.heroTitle && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{current.heroTitle}</span>
                  </>
                )}
                {isVictory && current.isMvp && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#F5B041] font-semibold">일등공신</span>
                  </>
                )}
                {!isVictory && current.isLeader && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#D4A853] font-semibold">출진 주장</span>
                  </>
                )}
                {typeof current.kills === 'number' && current.kills > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num text-[#5ED098]">{current.kills}부대 격파</span>
                  </>
                )}
              </div>

              <h3 className={`font-display ${compact ? 'text-lg' : 'text-xl @xl:text-2xl'} font-black text-[#FAF0DC] tracking-wide`}>
                {current.heroName}
                {current.courtesyName && (
                  <span className="ml-2 text-xs @sm:text-sm font-semibold text-[#C8B89A]">({current.courtesyName})</span>
                )}
              </h3>

              <blockquote className={`rounded-lg border border-[#3E3021] bg-[#110D0A] ${compact ? 'px-3 py-2.5 text-[13px]' : 'px-3.5 py-3 text-sm @xl:text-base'} font-medium text-[#F5ECD9] leading-relaxed shadow-inner`}>
                “{current.quote}”
              </blockquote>
            </div>

            {/* Deployed Heroes Selector + Action Button */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              {entries.length > 1 ? (
                <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="참전 장수 대사 전환">
                  {entries.map((entry, idx) => {
                    const selected = idx === safeIndex;
                    return (
                      <button
                        key={entry.heroId}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => {
                          setActiveIndex(idx);
                          setUserInteracted(true);
                        }}
                        className="min-h-[36px] px-2.5 py-1 text-xs rounded-md border font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer bg-[#120E0A]"
                        style={
                          selected
                            ? { backgroundColor: '#2C2115', borderColor: '#D4A853', color: '#FAF0DC' }
                            : { borderColor: '#382B1E', color: '#A9987B' }
                        }
                      >
                        {entry.heroName}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <span className="text-xs text-[#9A896E]">
                  {userInteracted ? '버튼을 눌러 계속 진행하세요' : '잠시 후 자동으로 진행됩니다'}
                </span>
              )}

              <button
                type="button"
                onClick={onDismiss}
                className="min-h-[40px] px-4 py-2 text-xs @xl:text-sm inline-flex items-center justify-center gap-1.5 rounded-lg font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  background: isVictory
                    ? '#2E8B6E'
                    : 'linear-gradient(180deg, #DFB45C 0%, #BA8B36 100%)',
                  color: isVictory ? '#FFFFFF' : '#17110A',
                }}
              >
                <span>{isVictory ? '승전보 확인' : '전투 개시'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
