import React, { useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  Gift,
  ShieldPlus,
  Snowflake,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import {
  HERO_SKINS,
  WINTER_SKIN_DUPLICATE_GOLD,
  WINTER_SKIN_DUPLICATE_STONES,
  WINTER_SKIN_PITY_LIMIT,
  WINTER_SKIN_PULL_GOLD_FIVE,
  WINTER_SKIN_PULL_GOLD_SINGLE,
  WINTER_SKIN_SET_HP_PCT,
  WINTER_SKIN_SET_LDR_CAP_BONUS,
  isWinterSkinSetComplete,
  normalizeHeroSkinState,
  type WinterSkinGachaPullItem,
} from '../data/skinsData';
import type { GameSaveState } from '../types/game';
import { SmartImg } from './SmartImg';
import { playSfx } from '../utils/sound';

export interface SkinGachaReveal {
  pulls: WinterSkinGachaPullItem[];
  setJustCompleted: boolean;
  nonce: number;
}

interface SkinModalProps {
  open: boolean;
  save: GameSaveState;
  lastReveal?: SkinGachaReveal | null;
  onClose: () => void;
  onDrawSkin: (count: 1 | 5, useTickets: boolean) => void;
  onEquipSkin: (heroId: string, skinId: string | null) => void;
  onClaimDailyTicket: () => void;
}

export const SkinModal: React.FC<SkinModalProps> = ({
  open,
  save,
  lastReveal,
  onClose,
  onDrawSkin,
  onEquipSkin,
  onClaimDailyTicket,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const skinState = useMemo(() => normalizeHeroSkinState(save.skins), [save.skins]);
  const ownedCount = skinState.ownedSkinIds.length;
  const setComplete = isWinterSkinSetComplete(skinState);
  const canClaimDailyTicket = skinState.lastDailyTicketDay < save.day;

  if (!open) return null;

  const canTicket1 = skinState.winterTickets >= 1;
  const canTicket5 = skinState.winterTickets >= 5;
  const canGold1 = save.gold >= WINTER_SKIN_PULL_GOLD_SINGLE;
  const canGold5 = save.gold >= WINTER_SKIN_PULL_GOLD_FIVE;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="겨울 한정 스킨 및 뽑기"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[960px] max-h-[92vh] overflow-y-auto rounded-2xl border border-[#7DD3FC]/45 bg-gradient-to-b from-[#111C2D] via-[#131823] to-[#0E1117] text-[#EEF4FA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[#7DD3FC]/25 bg-[#0F1929]/95 backdrop-blur">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#7DD3FC]/60 bg-[#172B45]">
              <Snowflake className="w-5 h-5 text-[#93C5FD]" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-black text-[#F0F7FF] truncate">
                겨울 한정 스킨 · 설야 뽑기
              </h2>
              <p className="text-[11px] sm:text-xs text-[#A8C4DF] truncate">
                손상향 · 여준(여운 매칭) 겨울 패딩 컬렉션
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#7DD3FC]/35 bg-[#16273D] text-xs font-bold">
              <Ticket className="w-3.5 h-3.5 text-[#7DD3FC]" />
              <span className="font-mono-num text-[#E0F2FE]">{skinState.winterTickets}</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#F5C451]/40 bg-[#2A2011] text-xs font-bold">
              <span className="text-[#FDE68A]">금화</span>
              <span className="font-mono-num text-[#FFF3C4]">{save.gold.toLocaleString()}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-[#CBD5E1] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-4">
          {/* Set Bonus Tracker */}
          <div
            className={`rounded-xl border p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              setComplete
                ? 'border-[#F5C451]/80 bg-gradient-to-r from-[#2D220E] via-[#1B2433] to-[#1A2D28]'
                : 'border-[#7DD3FC]/30 bg-gradient-to-r from-[#142338] to-[#161A26]'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 text-sm font-black text-[#F0F9FF]">
                  <ShieldPlus className="w-4 h-4 text-[#FDE047]" />
                  겨울 패딩 컬렉션 세트 효과 ({ownedCount}/{HERO_SKINS.length})
                </span>
                <span
                  className={`text-[11px] font-black px-2 py-0.5 rounded border ${
                    setComplete
                      ? 'border-[#F5C451] bg-[#52390D] text-[#FEF08A]'
                      : 'border-[#64748B] bg-[#1E293B] text-[#CBD5E1]'
                  }`}
                >
                  {setComplete ? '적용 중' : '2종 달성 시 개방'}
                </span>
              </div>
              <p className="text-xs text-[#C7D8EA]">
                두 스킨을 모두 획득하면 출진 아군 전체{' '}
                <strong className="text-[#86EFAC]">HP +{WINTER_SKIN_SET_HP_PCT}%</strong> 및 전 장수{' '}
                <strong className="text-[#FDE047]">통솔 최대치 +{WINTER_SKIN_SET_LDR_CAP_BONUS}</strong>가 영구 적용됩니다.
              </p>
            </div>

            <button
              type="button"
              disabled={!canClaimDailyTicket}
              onClick={() => {
                playSfx('scroll_open');
                onClaimDailyTicket();
              }}
              className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border-2 text-xs font-black transition-all ${
                canClaimDailyTicket
                  ? 'border-[#7DD3FC] bg-gradient-to-b from-[#1D4E89] to-[#112E52] text-[#E0F2FE] hover:brightness-110 cursor-pointer'
                  : 'border-[#334155] bg-[#18202C] text-[#64748B] cursor-not-allowed'
              }`}
            >
              <Gift className="w-3.5 h-3.5" />
              {canClaimDailyTicket ? '일일 무료 티켓 +1 받기' : '오늘 티켓 수령 완료'}
            </button>
          </div>

          {/* Mobile Currency Strip */}
          <div className="flex sm:hidden items-center justify-between gap-2 text-xs font-bold">
            <div className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-[#7DD3FC]/35 bg-[#16273D]">
              <Ticket className="w-3.5 h-3.5 text-[#7DD3FC]" />
              <span className="font-mono-num text-[#E0F2FE]">티켓 {skinState.winterTickets}장</span>
            </div>
            <div className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-[#F5C451]/40 bg-[#2A2011]">
              <span className="text-[#FDE68A]">금화</span>
              <span className="font-mono-num text-[#FFF3C4]">{save.gold.toLocaleString()}</span>
            </div>
          </div>

          {/* Featured Skin Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {HERO_SKINS.map((skin) => {
              const isOwned = skinState.ownedSkinIds.includes(skin.id);
              const isEquipped = skinState.equippedByHero[skin.heroId] === skin.id;
              const isHeroRecruited = Boolean(save.roster[skin.heroId]);

              return (
                <div
                  key={skin.id}
                  className="rounded-2xl border overflow-hidden flex flex-col bg-[#121926]"
                  style={{ borderColor: isOwned ? `${skin.accentColor}99` : 'rgba(148,163,184,0.28)' }}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0A0F18]">
                    <SmartImg
                      src={skin.portraitUrl}
                      alt={`${skin.heroLabel} ${skin.name}`}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover object-top transition-transform duration-300 ${
                        isOwned ? 'scale-100' : 'opacity-90'
                      }`}
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0D1420] via-[#0D1420]/60 to-transparent" />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-black text-white border border-white/25"
                        style={{ backgroundColor: skin.badgeColor }}
                      >
                        {skin.themeLabel}
                      </span>
                      {skin.matchedInputName && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-black/65 text-[#BAE6FD] border border-[#7DD3FC]/40">
                          {skin.matchedInputName} 매칭
                        </span>
                      )}
                    </div>
                    <div className="absolute top-2.5 right-2.5">
                      {isOwned ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black bg-[#064E3B]/90 text-[#A7F3D0] border border-[#34D399]/60">
                          <CheckCircle2 className="w-3 h-3" />
                          보유 중
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-black/65 text-[#CBD5E1] border border-white/20">
                          미보유
                        </span>
                      )}
                    </div>
                    <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold" style={{ color: skin.accentColor }}>
                          {skin.heroLabel}
                        </div>
                        <h3 className="font-display text-lg font-black text-white leading-tight">
                          {skin.name}
                        </h3>
                      </div>
                      <span className="font-mono-num text-[11px] font-bold text-[#E0F2FE] bg-black/55 px-2 py-0.5 rounded border border-white/15">
                        확률 {skin.dropRatePct}%
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                    <p className="text-xs text-[#C1CFE0] leading-relaxed">{skin.description}</p>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#94A3B8]">
                        {isHeroRecruited ? '아군 보유 장수 · 전장/도감 초상화 즉시 적용' : '장수 미보유 · 스킨 선획득 및 세트효과 적용'}
                      </span>
                      {isOwned ? (
                        <button
                          type="button"
                          onClick={() => {
                            playSfx('select');
                            onEquipSkin(skin.heroId, isEquipped ? null : skin.id);
                          }}
                          className={`shrink-0 px-3 py-1.5 rounded-lg border text-xs font-black transition-colors cursor-pointer ${
                            isEquipped
                              ? 'border-[#34D399] bg-[#065F46] text-[#ECFDF5] hover:bg-[#047857]'
                              : 'border-[#7DD3FC] bg-[#1D4E89] text-[#E0F2FE] hover:bg-[#2563A8]'
                          }`}
                        >
                          {isEquipped ? '착용 중 (해제)' : '스킨 착용'}
                        </button>
                      ) : (
                        <span className="shrink-0 px-3 py-1.5 rounded-lg border border-white/10 bg-[#1B2432] text-[11px] font-bold text-[#7D8DA3]">
                          뽑기로 획득
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Gacha Result Banner */}
          {lastReveal && lastReveal.pulls.length > 0 && (
            <div className="rounded-xl border border-[#7DD3FC]/55 bg-[#0D1A2B] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-black text-[#BAE6FD] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#FDE047]" />
                  최근 스킨 뽑기 결과 ({lastReveal.pulls.length}회)
                </h4>
                {lastReveal.setJustCompleted && (
                  <span className="text-[11px] font-black text-[#FEF08A]">
                    세트 효과 개방! HP +{WINTER_SKIN_SET_HP_PCT}% · 통솔 상한 +{WINTER_SKIN_SET_LDR_CAP_BONUS}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {lastReveal.pulls.map((p, idx) => (
                  <div
                    key={`${lastReveal.nonce}_${idx}`}
                    className={`rounded-lg border px-2.5 py-2 text-xs ${
                      p.kind === 'SKIN'
                        ? 'border-[#F5C451] bg-[#36260B] text-[#FEF3C7]'
                        : p.rarity === 'RARE'
                        ? 'border-[#60A5FA]/70 bg-[#142947] text-[#DBEAFE]'
                        : 'border-white/15 bg-[#19212D] text-[#D1D5DB]'
                    }`}
                  >
                    <div className="font-black truncate">{p.label}</div>
                    <div className="text-[10.5px] opacity-90 mt-0.5">{p.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gacha Controls & Odds */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-8 rounded-xl border border-[#7DD3FC]/35 bg-[#121D2E] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="font-display text-base font-black text-[#E0F2FE] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#7DD3FC]" />
                  설야의 겨울 패딩 뽑기
                </h4>
                <span className="font-mono-num text-[11px] font-bold text-[#BAE6FD] px-2 py-0.5 rounded bg-[#0E243D] border border-[#7DD3FC]/35">
                  천장 {skinState.pityCount}/{WINTER_SKIN_PITY_LIMIT} · 누적 {skinState.pullCount}회
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!canTicket1}
                  onClick={() => onDrawSkin(1, true)}
                  className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                    canTicket1
                      ? 'border-[#7DD3FC] bg-gradient-to-b from-[#1E538E] to-[#112E52] text-[#E0F2FE] hover:brightness-110 cursor-pointer'
                      : 'border-[#2E3A4A] bg-[#161E29] text-[#64748B] cursor-not-allowed'
                  }`}
                >
                  티켓 1회 뽑기 (1장)
                </button>
                <button
                  type="button"
                  disabled={!canTicket5}
                  onClick={() => onDrawSkin(5, true)}
                  className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                    canTicket5
                      ? 'border-[#38BDF8] bg-gradient-to-b from-[#0369A1] to-[#0C4A6E] text-white hover:brightness-110 cursor-pointer'
                      : 'border-[#2E3A4A] bg-[#161E29] text-[#64748B] cursor-not-allowed'
                  }`}
                >
                  티켓 5연 뽑기 (5장)
                </button>
                <button
                  type="button"
                  disabled={!canGold1}
                  onClick={() => onDrawSkin(1, false)}
                  className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                    canGold1
                      ? 'border-[#D4AF37] bg-gradient-to-b from-[#7C5A1E] to-[#46310E] text-[#FFF3D1] hover:brightness-110 cursor-pointer'
                      : 'border-[#383126] bg-[#1B1813] text-[#6E6352] cursor-not-allowed'
                  }`}
                >
                  금화 1회 ({WINTER_SKIN_PULL_GOLD_SINGLE.toLocaleString()})
                </button>
                <button
                  type="button"
                  disabled={!canGold5}
                  onClick={() => onDrawSkin(5, false)}
                  className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                    canGold5
                      ? 'border-[#F5C451] bg-gradient-to-b from-[#9E6E1E] to-[#573A0B] text-[#FFF8DC] hover:brightness-110 cursor-pointer shadow'
                      : 'border-[#383126] bg-[#1B1813] text-[#6E6352] cursor-not-allowed'
                  }`}
                >
                  금화 5연 ({WINTER_SKIN_PULL_GOLD_FIVE.toLocaleString()} · 할인)
                </button>
              </div>
            </div>

            <div className="md:col-span-4 rounded-xl border border-white/10 bg-[#141A24] p-4 space-y-2">
              <div className="text-xs font-black text-[#FFE8A3]">뽑기 확률 안내</div>
              <div className="space-y-1.5 text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-[#FCA5A5]">손상향 겨울 패딩</span>
                  <span className="font-mono-num font-bold">10%</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#93C5FD]">여준(여운) 겨울 패딩</span>
                  <span className="font-mono-num font-bold">10%</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#BAE6FD]">눈꽃 제련 보급함</span>
                  <span className="font-mono-num font-bold">30%</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#CBD5E1]">따뜻한 군량 주머니</span>
                  <span className="font-mono-num font-bold">50%</span>
                </div>
              </div>
              <p className="text-[10px] text-[#94A3B8] pt-1 border-t border-white/10 leading-relaxed">
                {WINTER_SKIN_PITY_LIMIT}회마다 미보유 스킨 우선 확정 · 중복 시 금화 {WINTER_SKIN_DUPLICATE_GOLD} + 제련석 {WINTER_SKIN_DUPLICATE_STONES} 환급
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
