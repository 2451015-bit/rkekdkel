import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CalendarCheck,
  CheckCircle2,
  Coins,
  Flame,
  Gift,
  PartyPopper,
  Shield,
  ShoppingBag,
  Sparkles,
  Snowflake,
  Star,
  Swords,
  Target,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  GOLD_CHARIOT_STAMP_MILESTONES,
  IMPERIAL_BANQUET_MILESTONES,
  NEWYEAR_FORTUNES,
  SEASONAL_CHECKINS,
  SEASONAL_EVENT_META,
  SEASONAL_EVENT_ORDER,
  SEASONAL_MISSIONS,
  SEASONAL_SHOP_ITEMS,
  SPECIAL_TROOP_MILESTONES,
  WELCOME_EVENT_REWARD,
  WINTER_FEVER_MILESTONES,
  canClaimEventCheckin,
  countClaimableForEvent,
  formatRewardBundleSummary,
  getUnlockedSpecialRegimentCountForEvents,
  normalizeSeasonalEventsState,
} from '../data/seasonalEvents';
import { ALL_SPECIAL_REGIMENTS } from '../data/specialRegiments';
import { HERO_SKINS, normalizeHeroSkinState } from '../data/skinsData';
import {
  GameSaveState,
  ItemTemplate,
  SeasonalEventFortuneId,
  SeasonalEventId,
  SeasonalEventRewardBundle,
} from '../types/game';
import { SmartImg } from './SmartImg';
import { playSfx } from '../utils/sound';

export interface EventRewardReveal {
  title: string;
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  rewards: SeasonalEventRewardBundle;
  subtitle?: string;
  nonce: number;
}

interface SeasonalEventsModalProps {
  open: boolean;
  save: GameSaveState;
  lastReveal?: EventRewardReveal | null;
  onClose: () => void;
  onClaimWelcome: () => void;
  onClaimCheckin: (eventId: SeasonalEventId) => void;
  onClaimMission: (missionId: string) => void;
  onBuyShopItem: (itemId: string) => void;
  onDrawChristmasGift: (count: 1 | 5) => void;
  onDrawNewYearFortune: () => void;
  onClaimNewYearSebae: () => void;
  onClaimTroopMilestone: (milestoneCount: number) => void;
  onDrawTroopSupply: (count: 1 | 5) => void;
  onClaimWinterFeverBoost: () => void;
  onDrawWinterFeverCube: (count: 1 | 5) => void;
  onClaimWinterFeverMilestone: (milestoneCount: number) => void;
  onClaimGoldChariotStamp: () => void;
  onSpinGoldChariot: (count: 1 | 5) => void;
  onClaimStarFestivalWish: () => void;
  onDrawStarFestival: (count: 1 | 5) => void;
  onClaimBanquetToast: () => void;
  onDrawBanquetFeast: (count: 1 | 5) => void;
  onClaimBanquetMilestone: (milestoneCount: number) => void;
  onOpenTroopHall: () => void;
  onOpenSkinModal?: () => void;
  onClaimWinterTicketDaily?: () => void;
  onOpenNewYearItemBox?: (count: 1 | 5) => void;
  lastNewYearBoxDrops?: Array<{ template: ItemTemplate; rarity: 'COMMON' | 'RARE' | 'EPIC' }>;
}

type EventSubTab = 'SPECIAL' | 'CHECKIN' | 'MISSIONS' | 'SHOP';

function getEventTabIcon(id: SeasonalEventId) {
  switch (id) {
    case 'winter_fever':
      return <Flame className="w-4 h-4 text-[#FB923C]" />;
    case 'gold_chariot':
      return <Coins className="w-4 h-4 text-[#FACC15]" />;
    case 'star_festival':
      return <Star className="w-4 h-4 text-[#C084FC]" />;
    case 'imperial_banquet':
      return <UtensilsCrossed className="w-4 h-4 text-[#34D399]" />;
    case 'christmas':
      return <Snowflake className="w-4 h-4 text-[#FCA5A5]" />;
    case 'newyear':
      return <PartyPopper className="w-4 h-4 text-[#FDE047]" />;
    default:
      return <Shield className="w-4 h-4 text-[#93C5FD]" />;
  }
}

function getRarityStyle(rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY'): string {
  switch (rarity) {
    case 'LEGENDARY':
      return 'border-[#F5C451] bg-gradient-to-r from-[#4A3110] to-[#261808] text-[#FFE8A3]';
    case 'EPIC':
      return 'border-[#C084FC]/85 bg-gradient-to-r from-[#311A4A] to-[#1A0E28] text-[#E9D5FF]';
    case 'RARE':
      return 'border-[#60A5FA]/80 bg-gradient-to-r from-[#142A48] to-[#0C1727] text-[#BFDBFE]';
    default:
      return 'border-[#4B5563]/75 bg-[#1B1D22] text-[#E5E7EB]';
  }
}

export const SeasonalEventsModal: React.FC<SeasonalEventsModalProps> = ({
  open,
  save,
  lastReveal,
  onClose,
  onClaimWelcome,
  onClaimCheckin,
  onClaimMission,
  onBuyShopItem,
  onDrawChristmasGift,
  onDrawNewYearFortune,
  onClaimNewYearSebae,
  onClaimTroopMilestone,
  onDrawTroopSupply,
  onClaimWinterFeverBoost,
  onDrawWinterFeverCube,
  onClaimWinterFeverMilestone,
  onClaimGoldChariotStamp,
  onSpinGoldChariot,
  onClaimStarFestivalWish,
  onDrawStarFestival,
  onClaimBanquetToast,
  onDrawBanquetFeast,
  onClaimBanquetMilestone,
  onOpenTroopHall,
  onOpenSkinModal,
  onClaimWinterTicketDaily,
  onOpenNewYearItemBox,
  lastNewYearBoxDrops = [],
}) => {
  const [activeEventId, setActiveEventId] = useState<SeasonalEventId>('winter_fever');
  const [subTab, setSubTab] = useState<EventSubTab>('SPECIAL');
  const [hiddenRevealNonce, setHiddenRevealNonce] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const evState = useMemo(
    () => normalizeSeasonalEventsState(save.seasonalEvents),
    [save.seasonalEvents]
  );
  const skinState = useMemo(
    () => normalizeHeroSkinState(save.skins),
    [save.skins]
  );
  const canClaimDailyWinterTicket = skinState.lastDailyTicketDay < save.day;
  const newYearBoxes = evState.newYearItemBoxes ?? 0;

  const meta = SEASONAL_EVENT_META[activeEventId];
  const currencyBal = evState.currencies[meta.currencyKey] ?? 0;
  const checkins = SEASONAL_CHECKINS[activeEventId];
  const claimedCheckinDays = evState.checkinsClaimed[activeEventId] ?? [];
  const checkinStatus = canClaimEventCheckin(evState, activeEventId, save.day);

  const missions = useMemo(
    () => SEASONAL_MISSIONS.filter((m) => m.eventId === activeEventId),
    [activeEventId]
  );
  const shopItems = useMemo(
    () => SEASONAL_SHOP_ITEMS.filter((i) => i.eventId === activeEventId),
    [activeEventId]
  );

  const unlockedRegimentsCount = useMemo(
    () => getUnlockedSpecialRegimentCountForEvents(save),
    [save.specialRegiments]
  );

  const lastFortuneDef = useMemo(() => {
    const id: SeasonalEventFortuneId | undefined = evState.newYearLastFortuneId;
    return id ? NEWYEAR_FORTUNES.find((f) => f.id === id) : undefined;
  }, [evState.newYearLastFortuneId]);

  if (!open) return null;

  const readyCheckinBadge = checkinStatus.canClaim ? 1 : 0;
  const readyMissionBadge = missions.filter(
    (m) => !evState.claimedMissionIds.includes(m.id) && m.getProgress(save) >= m.target
  ).length;
  const readySpecialBadge =
    activeEventId === 'winter_fever'
      ? (evState.winterFeverLastBoostDay < save.day ? 1 : 0) +
        WINTER_FEVER_MILESTONES.filter(
          (ms) => evState.winterFeverDrawCount >= ms.count && !evState.claimedFeverMilestones.includes(ms.count)
        ).length
      : activeEventId === 'gold_chariot'
      ? evState.goldChariotLastStampDay < save.day ? 1 : 0
      : activeEventId === 'star_festival'
      ? evState.starFestivalLastWishDay < save.day ? 1 : 0
      : activeEventId === 'imperial_banquet'
      ? (evState.imperialBanquetLastToastDay < save.day ? 1 : 0) +
        IMPERIAL_BANQUET_MILESTONES.filter(
          (ms) => evState.imperialBanquetFeastCount >= ms.count && !evState.claimedBanquetMilestones.includes(ms.count)
        ).length
      : activeEventId === 'newyear'
      ? (evState.newYearLastFortuneDay < save.day ? 1 : 0) +
        (evState.newYearLastSebaeDay < save.day ? 1 : 0)
      : activeEventId === 'special_troop'
      ? SPECIAL_TROOP_MILESTONES.filter(
          (ms) =>
            unlockedRegimentsCount >= ms.count &&
            !evState.claimedTroopMilestones.includes(ms.count)
        ).length
      : 0;

  const showReveal = lastReveal && lastReveal.nonce !== hiddenRevealNonce;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 @md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="시즌 및 방학 대축전 이벤트 센터"
      data-testid="seasonal-events-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[1060px] max-h-[92vh] flex flex-col rounded-2xl border-2 border-[#7E5D33] bg-[#101014] shadow-[0_24px_64px_rgba(0,0,0,0.9)] overflow-hidden text-[#EAE6DF]">
        {/* Top Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3 border-b border-[#3F3122] bg-gradient-to-r from-[#241612] via-[#1C1713] to-[#131C2A]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl border border-[#F5C451]/75 bg-gradient-to-b from-[#5E3A18] to-[#2B190B] flex items-center justify-center text-[#FFE082] shrink-0 shadow">
              <Gift className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-base @md:text-lg font-black text-[#FFF3D1]">
                  군웅전 특별 이벤트 센터
                </h2>
                <span className="px-2 py-0.5 rounded border border-[#F5C451]/55 bg-[#33220D] text-[10px] font-bold text-[#FDE68A]">
                  {SEASONAL_EVENT_ORDER.length}대 방학 축전 동시 진행 중
                </span>
              </div>
              <p className="text-[11px] text-[#BFB3A2] truncate">
                하이퍼 버닝 · 황금 마차 · 은하 성좌 · 천하 대연회 · 성탄 · 신년 · 특수병종 — 제{save.day}일
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playSfx('select');
              onClose();
            }}
            className="p-1.5 rounded-lg border border-white/10 bg-black/30 hover:bg-white/10 text-[#D8CEBE] cursor-pointer"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* First-time Welcome Gift Strip */}
        {!evState.welcomeClaimed && (
          <div className="shrink-0 flex flex-col @sm:flex-row @sm:items-center justify-between gap-2 px-4 py-2.5 border-b border-[#8B682E] bg-gradient-to-r from-[#4A2E10] via-[#3A220D] to-[#241A12]">
            <div className="flex items-center gap-2 text-xs">
              <Sparkles className="w-4 h-4 text-[#FDE047] shrink-0" />
              <div>
                <strong className="text-[#FFF3C4]">첫 이벤트 개최 기념 축하 선물!</strong>
                <span className="ml-2 text-[#EBD7AF] text-[11px]">
                  {formatRewardBundleSummary(WELCOME_EVENT_REWARD).join(' · ')}
                </span>
              </div>
            </div>
            <button
              type="button"
              data-testid="event-claim-welcome"
              onClick={onClaimWelcome}
              className="shrink-0 px-3.5 py-1.5 rounded-lg border border-[#FFE082] bg-gradient-to-b from-[#E5B85C] to-[#AD7E2B] text-[#17110A] text-xs font-black hover:brightness-110 cursor-pointer shadow"
            >
              축하 선물 받기
            </button>
          </div>
        )}

        {/* 7 Event Selector Tabs (Horizontal Scroll) */}
        <div className="shrink-0 flex gap-2 p-2.5 border-b border-[#2D2620] bg-[#141317] overflow-x-auto no-scrollbar">
          {SEASONAL_EVENT_ORDER.map((eid) => {
            const m = SEASONAL_EVENT_META[eid];
            const active = activeEventId === eid;
            const badgeCnt = countClaimableForEvent(save, eid);
            return (
              <button
                key={eid}
                type="button"
                data-testid={`event-tab-${eid}`}
                onClick={() => {
                  playSfx('tab_switch');
                  setActiveEventId(eid);
                  setSubTab('SPECIAL');
                  if (lastReveal) setHiddenRevealNonce(lastReveal.nonce);
                }}
                className={`relative flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer overflow-hidden shrink-0 min-w-[140px] ${
                  active
                    ? `bg-gradient-to-r ${m.cardBgClass} ${m.borderClass} shadow-lg`
                    : 'border-[#2E2A26] bg-[#1A191D] hover:border-[#6A563C]'
                }`}
              >
                <div className="hidden @sm:block w-11 h-8 rounded-md overflow-hidden border border-white/15 shrink-0">
                  <SmartImg src={m.bannerUrl} alt={m.title} className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    {getEventTabIcon(eid)}
                    <span className="font-display font-bold text-xs text-[#FFF4DE] whitespace-nowrap">
                      {m.shortLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mt-0.5 text-[10px] font-mono-num text-[#CFC2AF] tabular-nums">
                    <span>{m.currencyEmoji}</span>
                    <span className="font-bold text-[#FDE68A]">
                      {(evState.currencies[m.currencyKey] ?? 0).toLocaleString()}
                    </span>
                  </div>
                </div>
                {badgeCnt > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#E11D48] text-white font-mono-num text-[10px] font-black leading-none shrink-0 shadow">
                    {badgeCnt}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 @md:p-4 space-y-3">
          {/* Hero Banner */}
          <div
            className={`relative rounded-2xl border-2 overflow-hidden ${meta.borderClass} shadow-xl min-h-[140px] @md:min-h-[175px] flex items-end`}
          >
            <SmartImg
              src={meta.bannerUrl}
              alt={meta.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0C10]/95 via-[#0D0C10]/55 to-transparent" />
            <div className="relative z-10 w-full p-3.5 @md:p-5 flex flex-col @md:flex-row @md:items-end justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${meta.badgeClass}`}>
                    {meta.periodLabel}
                  </span>
                  <span className="text-[11px] font-display text-[#E6D6B8] opacity-90">
                    {meta.hanja}
                  </span>
                </div>
                <h3 className="font-display text-lg @md:text-2xl font-black text-[#FFF7E2] drop-shadow">
                  {meta.title}
                </h3>
                <p className="text-xs text-[#E4DAC8] drop-shadow max-w-xl">{meta.subtitle}</p>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-white/20 bg-black/75 shrink-0">
                <span className="text-lg">{meta.currencyEmoji}</span>
                <div>
                  <div className="text-[10px] text-[#BEB3A2] leading-none">{meta.currencyLabel}</div>
                  <div className="font-mono-num text-base font-black text-[#FFE8A3] leading-tight">
                    {currencyBal.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Last Reward Reveal Banner */}
          {showReveal && lastReveal && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-lg ${getRarityStyle(
                lastReveal.rarity
              )}`}
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 shrink-0" />
                <div>
                  <div className="text-xs font-black">{lastReveal.title}</div>
                  {lastReveal.subtitle && (
                    <div className="text-[11px] opacity-90">{lastReveal.subtitle}</div>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                {formatRewardBundleSummary(lastReveal.rewards).map((txt) => (
                  <span
                    key={txt}
                    className="px-2 py-0.5 rounded bg-black/35 border border-white/15"
                  >
                    {txt}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Event Sub-Navigation */}
          <div className="flex flex-wrap gap-1.5 border-b border-[#2D2722] pb-2">
            {(
              [
                { id: 'SPECIAL', label: '특설 콘텐츠', icon: <Sparkles className="w-3.5 h-3.5" />, badge: readySpecialBadge },
                { id: 'CHECKIN', label: '7일 출석부', icon: <CalendarCheck className="w-3.5 h-3.5" />, badge: readyCheckinBadge },
                { id: 'MISSIONS', label: '이벤트 임무', icon: <Target className="w-3.5 h-3.5" />, badge: readyMissionBadge },
                { id: 'SHOP', label: '교환 상점', icon: <ShoppingBag className="w-3.5 h-3.5" />, badge: 0 },
              ] as const
            ).map((t) => {
              const active = subTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playSfx('tab_switch');
                    setSubTab(t.id);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-extrabold transition-all cursor-pointer ${
                    active
                      ? `${meta.badgeClass} shadow`
                      : 'border-[#332E29] bg-[#18171B] text-[#BEB4A4] hover:border-[#6B5A45]'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                  {t.badge > 0 && (
                    <span className="px-1.5 py-0 rounded-full bg-[#E11D48] text-white font-mono-num text-[10px] leading-tight">
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sub-Tab 1: Special Interactive Content */}
          {subTab === 'SPECIAL' && activeEventId === 'winter_fever' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 @md:grid-cols-12 gap-3">
                <div className="rounded-xl border border-[#FB923C]/75 bg-gradient-to-b from-[#3B190D] to-[#141115] p-4 @md:col-span-7 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-base font-black text-[#FFEDD5] flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-[#FB923C]" />
                        하이퍼 버닝 큐브 상자
                      </h4>
                      <span className="font-mono-num text-[11px] text-[#FED7AA]">
                        누적 {evState.winterFeverDrawCount}회
                      </span>
                    </div>
                    <p className="text-xs text-[#E4C9B8] mt-1 leading-relaxed">
                      역대급 겨울방학 버닝 보상! 전설 <strong>하이퍼 버닝 잭팟 상자</strong>에서 명장비결 220 + 등용권 3장 + 승급 인장 3개 + 금화 5,000이 한 번에 터집니다.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="wf-draw-1"
                      disabled={currencyBal < meta.drawCostSingle}
                      onClick={() => onDrawWinterFeverCube(1)}
                      className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                        currencyBal >= meta.drawCostSingle
                          ? 'border-[#FB923C] bg-gradient-to-b from-[#B45309] to-[#6B2110] text-[#FFF7ED] hover:brightness-110 cursor-pointer'
                          : 'border-[#3B2A20] bg-[#1D1614] text-[#6E5C50] cursor-not-allowed'
                      }`}
                    >
                      1회 열기 ({meta.currencyEmoji} {meta.drawCostSingle})
                    </button>
                    <button
                      type="button"
                      data-testid="wf-draw-5"
                      disabled={currencyBal < meta.drawCostFive}
                      onClick={() => onDrawWinterFeverCube(5)}
                      className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                        currencyBal >= meta.drawCostFive
                          ? 'border-[#FDE047] bg-gradient-to-b from-[#CA8A04] to-[#713F12] text-[#FEF9C3] hover:brightness-110 cursor-pointer shadow'
                          : 'border-[#3D3324] bg-[#1D1A15] text-[#6E6352] cursor-not-allowed'
                      }`}
                    >
                      5회 폭주 ({meta.currencyEmoji} {meta.drawCostFive} · 할인!)
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-[#FDE047]/60 bg-gradient-to-b from-[#33220B] to-[#171312] p-4 @md:col-span-5 flex flex-col justify-between gap-3">
                  <div>
                    <h4 className="font-display text-base font-black text-[#FEF08A] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#FDE047]" />
                      일일 하이퍼 버닝 부스트
                    </h4>
                    <p className="text-xs text-[#DFD0B8] mt-1">
                      매일 무료로 버닝 코어 +45, 금화 +2,500, 명장비결 +120, 연무 증표 +40이 즉시 지급됩니다!
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="wf-daily-boost"
                    disabled={evState.winterFeverLastBoostDay >= save.day}
                    onClick={onClaimWinterFeverBoost}
                    className={`w-full py-2.5 rounded-xl border-2 text-xs font-black transition-all ${
                      evState.winterFeverLastBoostDay < save.day
                        ? 'border-[#FDE047] bg-gradient-to-b from-[#EAB308] to-[#A16207] text-[#1C1206] hover:brightness-110 cursor-pointer shadow-lg'
                        : 'border-[#403628] bg-[#1E1A16] text-[#7A7063] cursor-not-allowed'
                    }`}
                  >
                    {evState.winterFeverLastBoostDay < save.day
                      ? '오늘의 버닝 부스트 받기'
                      : '오늘 부스트 수령 완료'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 @lg:grid-cols-4 gap-2">
                {WINTER_FEVER_MILESTONES.map((ms) => {
                  const claimed = evState.claimedFeverMilestones.includes(ms.count);
                  const reached = evState.winterFeverDrawCount >= ms.count;
                  return (
                    <div
                      key={ms.count}
                      className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 ${
                        claimed
                          ? 'border-[#2D4F3E] bg-[#13211A]/80 opacity-80'
                          : reached
                          ? 'border-[#FDE047] bg-gradient-to-b from-[#3A2810] to-[#1E1409]'
                          : 'border-[#2E3038] bg-[#16171C]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs font-black">
                          <span className={reached ? 'text-[#FEF08A]' : 'text-[#C2C6CE]'}>{ms.title}</span>
                          {claimed && <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />}
                        </div>
                        <div className="mt-1 flex flex-col gap-0.5 text-[10px] text-[#D8CBB8]">
                          {formatRewardBundleSummary(ms.rewards).map((t) => (
                            <span key={t}>{t}</span>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!reached || claimed}
                        onClick={() => onClaimWinterFeverMilestone(ms.count)}
                        className={`w-full py-1.5 rounded-lg border text-[11px] font-extrabold ${
                          claimed
                            ? 'border-[#2E4F3D] bg-[#15281E] text-[#6EE7B7]'
                            : reached
                            ? 'border-[#FDE047] bg-[#854D0E] text-[#FEF9C3] hover:brightness-110 cursor-pointer'
                            : 'border-[#33363E] bg-[#1C1E24] text-[#6C707A] cursor-not-allowed'
                        }`}
                      >
                        {claimed ? '수령 완료' : reached ? '보상 받기' : `${evState.winterFeverDrawCount}/${ms.count}`}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* 겨울 한정 설야 스킨 특전 */}
              <div className="rounded-xl border border-[#7DD3FC]/55 bg-gradient-to-r from-[#112438] via-[#152031] to-[#1A162B] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Snowflake className="w-4 h-4 text-[#7DD3FC]" />
                    <span className="text-sm font-black text-[#E0F2FE]">
                      겨울 한정 설야 패딩 스킨 이벤트
                    </span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded bg-[#0C4A6E] text-[#BAE6FD] border border-[#7DD3FC]/40">
                      수집 {skinState.ownedSkinIds.length}/{HERO_SKINS.length}
                    </span>
                  </div>
                  <p className="text-xs text-[#C2D5E8]">
                    매일 무료 <strong>눈꽃 스킨 티켓 +1</strong>을 받아 손상향·여준(여운 매칭) 겨울 패딩 스킨을 뽑아보세요. 2종 모두 달성 시 HP +12% · 통솔 최대치 +1!
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {onClaimWinterTicketDaily && (
                    <button
                      type="button"
                      disabled={!canClaimDailyWinterTicket}
                      onClick={onClaimWinterTicketDaily}
                      className={`px-3 py-2 rounded-lg border text-xs font-black transition-all ${
                        canClaimDailyWinterTicket
                          ? 'border-[#7DD3FC] bg-[#1E538E] text-[#E0F2FE] hover:brightness-110 cursor-pointer'
                          : 'border-[#334155] bg-[#18202C] text-[#64748B] cursor-not-allowed'
                      }`}
                    >
                      {canClaimDailyWinterTicket ? '티켓 +1 받기' : '오늘 수령 완료'}
                    </button>
                  )}
                  {onOpenSkinModal && (
                    <button
                      type="button"
                      onClick={onOpenSkinModal}
                      className="px-3 py-2 rounded-lg border border-[#F5C451] bg-gradient-to-b from-[#9E6E1E] to-[#573A0B] text-[#FFF8DC] text-xs font-black hover:brightness-110 cursor-pointer"
                    >
                      스킨 메뉴 열기
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {subTab === 'SPECIAL' && activeEventId === 'gold_chariot' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 @md:grid-cols-12 gap-3">
                <div className="rounded-xl border border-[#FACC15]/75 bg-gradient-to-b from-[#3A2B0A] to-[#16130E] p-4 @md:col-span-7 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-base font-black text-[#FEF08A] flex items-center gap-1.5">
                        <Coins className="w-4 h-4 text-[#FACC15]" />
                        황금 마차 룰렛 스핀
                      </h4>
                      <span className="font-mono-num text-[11px] text-[#FDE68A]">
                        누적 {evState.goldChariotSpinCount}회
                      </span>
                    </div>
                    <p className="text-xs text-[#E5D7B2] mt-1 leading-relaxed">
                      황금 주화로 대박 룰렛을 돌려보세요! <strong>황금 대마차 잭팟</strong> 당첨 시 금화 12,000 + 명장비결 300 + 제련석 10개가 즉시 쏟아집니다.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="gc-spin-1"
                      disabled={currencyBal < meta.drawCostSingle}
                      onClick={() => onSpinGoldChariot(1)}
                      className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                        currencyBal >= meta.drawCostSingle
                          ? 'border-[#FACC15] bg-gradient-to-b from-[#A16207] to-[#593506] text-[#FEF9C3] hover:brightness-110 cursor-pointer'
                          : 'border-[#3B3320] bg-[#1D1A13] text-[#6E644C] cursor-not-allowed'
                      }`}
                    >
                      1회 회전 ({meta.currencyEmoji} {meta.drawCostSingle})
                    </button>
                    <button
                      type="button"
                      data-testid="gc-spin-5"
                      disabled={currencyBal < meta.drawCostFive}
                      onClick={() => onSpinGoldChariot(5)}
                      className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                        currencyBal >= meta.drawCostFive
                          ? 'border-[#FDE047] bg-gradient-to-b from-[#CA8A04] to-[#713F12] text-[#FEF9C3] hover:brightness-110 cursor-pointer shadow'
                          : 'border-[#3D3324] bg-[#1D1A15] text-[#6E6352] cursor-not-allowed'
                      }`}
                    >
                      5회 연속 ({meta.currencyEmoji} {meta.drawCostFive} · 할인!)
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-[#F59E0B]/65 bg-gradient-to-b from-[#2F210B] to-[#161310] p-4 @md:col-span-5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="font-display text-base font-black text-[#FDE68A]">황금 마차 일일 도장</h4>
                      <span className="font-mono-num text-xs font-black text-[#FACC15]">
                        {evState.goldChariotStampCount}개
                      </span>
                    </div>
                    <p className="text-xs text-[#DFD0B8] mt-1">
                      매일 무료 도장을 찍어 황금 주화 +50과 금화 +2,000을 챙기고, 누적 1·3·6·10회 보너스를 획득하세요!
                    </p>
                    <div className="mt-2 h-2 rounded-full bg-black/50 border border-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#F59E0B] to-[#FEF08A]"
                        style={{ width: `${Math.min(100, (evState.goldChariotStampCount / 10) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="gc-stamp"
                    disabled={evState.goldChariotLastStampDay >= save.day}
                    onClick={onClaimGoldChariotStamp}
                    className={`w-full py-2.5 rounded-xl border-2 text-xs font-black transition-all ${
                      evState.goldChariotLastStampDay < save.day
                        ? 'border-[#FDE047] bg-gradient-to-b from-[#D97706] to-[#92400E] text-[#FFFBEB] hover:brightness-110 cursor-pointer shadow'
                        : 'border-[#3E3426] bg-[#1E1A14] text-[#786D5B] cursor-not-allowed'
                    }`}
                  >
                    {evState.goldChariotLastStampDay < save.day
                      ? '오늘의 황금 도장 찍기'
                      : '오늘 도장 완료 (누적 보상 자동 지급)'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 @lg:grid-cols-4 gap-2">
                {GOLD_CHARIOT_STAMP_MILESTONES.map((ms) => {
                  const reached = evState.goldChariotStampCount >= ms.count;
                  return (
                    <div
                      key={ms.count}
                      className={`rounded-xl border p-2.5 flex flex-col justify-between gap-1.5 ${
                        reached
                          ? 'border-[#FACC15]/80 bg-[#2E220D]'
                          : 'border-[#2E3038] bg-[#16171C]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-black">
                        <span className={reached ? 'text-[#FEF08A]' : 'text-[#C2C6CE]'}>{ms.title}</span>
                        {reached && <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />}
                      </div>
                      <div className="flex flex-col gap-0.5 text-[10px] text-[#D8CBB8]">
                        {formatRewardBundleSummary(ms.rewards).map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {subTab === 'SPECIAL' && activeEventId === 'star_festival' && (
            <div className="grid grid-cols-1 @md:grid-cols-12 gap-3">
              <div className="rounded-xl border border-[#C084FC]/75 bg-gradient-to-b from-[#2A1846] to-[#111322] p-4 @md:col-span-7 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-base font-black text-[#F3E8FF] flex items-center gap-1.5">
                      <Star className="w-4 h-4 text-[#C084FC]" />
                      은하 성좌 신물 소환
                    </h4>
                    <span className="font-mono-num text-[11px] text-[#D8B4FE]">
                      누적 {evState.starFestivalDrawCount}회
                    </span>
                  </div>
                  <p className="text-xs text-[#D5CBE8] mt-1 leading-relaxed">
                    별빛 조각을 바쳐 은하 신물을 소환하세요! 전설 <strong>은하 신화 성물함</strong>에서 명장비결 260 + 등용권 4장 + 승급 인장 4개 + 제련석 8개가 쏟아집니다.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="sf-draw-1"
                    disabled={currencyBal < meta.drawCostSingle}
                    onClick={() => onDrawStarFestival(1)}
                    className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                      currencyBal >= meta.drawCostSingle
                        ? 'border-[#C084FC] bg-gradient-to-b from-[#7E22CE] to-[#4C1D95] text-[#FAF5FF] hover:brightness-110 cursor-pointer'
                        : 'border-[#332A40] bg-[#191620] text-[#6B617A] cursor-not-allowed'
                    }`}
                  >
                    1회 소환 ({meta.currencyEmoji} {meta.drawCostSingle})
                  </button>
                  <button
                    type="button"
                    data-testid="sf-draw-5"
                    disabled={currencyBal < meta.drawCostFive}
                    onClick={() => onDrawStarFestival(5)}
                    className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                      currencyBal >= meta.drawCostFive
                        ? 'border-[#38BDF8] bg-gradient-to-b from-[#0284C7] to-[#1E3A8A] text-[#E0F2FE] hover:brightness-110 cursor-pointer shadow'
                        : 'border-[#25303F] bg-[#141920] text-[#5B697A] cursor-not-allowed'
                    }`}
                  >
                    5회 연성 ({meta.currencyEmoji} {meta.drawCostFive} · 할인!)
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#38BDF8]/65 bg-gradient-to-b from-[#132944] to-[#111524] p-4 @md:col-span-5 flex flex-col justify-between gap-3">
                <div>
                  <h4 className="font-display text-base font-black text-[#BAE6FD] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#38BDF8]" />
                    오늘의 별자리 소원
                  </h4>
                  <p className="text-xs text-[#C8DAEC] mt-1 leading-relaxed">
                    매일 밤하늘에 소원을 빌어 별빛 조각 +45, 등용권 +2, 승급 인장 +2, 금화 +2,000을 받으세요!
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="sf-daily-wish"
                  disabled={evState.starFestivalLastWishDay >= save.day}
                  onClick={onClaimStarFestivalWish}
                  className={`w-full py-2.5 rounded-xl border-2 text-xs font-black transition-all ${
                    evState.starFestivalLastWishDay < save.day
                      ? 'border-[#38BDF8] bg-gradient-to-b from-[#0EA5E9] to-[#0369A1] text-[#F0F9FF] hover:brightness-110 cursor-pointer shadow'
                      : 'border-[#283645] bg-[#141B22] text-[#617488] cursor-not-allowed'
                  }`}
                >
                  {evState.starFestivalLastWishDay < save.day
                    ? '오늘의 별자리 소원 빌기'
                    : '오늘 소원 완료'}
                </button>
              </div>
            </div>
          )}

          {subTab === 'SPECIAL' && activeEventId === 'imperial_banquet' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 @md:grid-cols-12 gap-3">
                <div className="rounded-xl border border-[#34D399]/75 bg-gradient-to-b from-[#11352A] to-[#111715] p-4 @md:col-span-7 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-base font-black text-[#D1FAE5] flex items-center gap-1.5">
                        <UtensilsCrossed className="w-4 h-4 text-[#34D399]" />
                        어선 진수성찬 보따리
                      </h4>
                      <span className="font-mono-num text-[11px] text-[#A7F3D0]">
                        누적 {evState.imperialBanquetFeastCount}회
                      </span>
                    </div>
                    <p className="text-xs text-[#C1DBD1] mt-1 leading-relaxed">
                      연회 인장으로 진수성찬을 열어보세요! 전설 <strong>만한전석 어선 특상</strong>에서 군량 1,200 + 금화 5,500 + 명장비결 200 + 등용권 3장이 지급됩니다.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="ib-draw-1"
                      disabled={currencyBal < meta.drawCostSingle}
                      onClick={() => onDrawBanquetFeast(1)}
                      className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                        currencyBal >= meta.drawCostSingle
                          ? 'border-[#34D399] bg-gradient-to-b from-[#059669] to-[#065F46] text-[#ECFDF5] hover:brightness-110 cursor-pointer'
                          : 'border-[#253831] bg-[#131B18] text-[#5B7068] cursor-not-allowed'
                      }`}
                    >
                      1회 진연 ({meta.currencyEmoji} {meta.drawCostSingle})
                    </button>
                    <button
                      type="button"
                      data-testid="ib-draw-5"
                      disabled={currencyBal < meta.drawCostFive}
                      onClick={() => onDrawBanquetFeast(5)}
                      className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                        currencyBal >= meta.drawCostFive
                          ? 'border-[#FBBF24] bg-gradient-to-b from-[#B45309] to-[#78350F] text-[#FFFBEB] hover:brightness-110 cursor-pointer shadow'
                          : 'border-[#3D3324] bg-[#1D1A15] text-[#6E6352] cursor-not-allowed'
                      }`}
                    >
                      5회 진연 ({meta.currencyEmoji} {meta.drawCostFive} · 할인!)
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-[#FBBF24]/65 bg-gradient-to-b from-[#2F2411] to-[#171310] p-4 @md:col-span-5 flex flex-col justify-between gap-3">
                  <div>
                    <h4 className="font-display text-base font-black text-[#FDE68A]">군주 일일 건배 포상</h4>
                    <p className="text-xs text-[#DFD0B8] mt-1 leading-relaxed">
                      장수들과 건배하며 매일 군량 +600, 금화 +3,000, 연회 인장 +45, 명장비결 +100을 수령하세요!
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="ib-daily-toast"
                    disabled={evState.imperialBanquetLastToastDay >= save.day}
                    onClick={onClaimBanquetToast}
                    className={`w-full py-2.5 rounded-xl border-2 text-xs font-black transition-all ${
                      evState.imperialBanquetLastToastDay < save.day
                        ? 'border-[#34D399] bg-gradient-to-b from-[#10B981] to-[#047857] text-[#052E16] hover:brightness-110 cursor-pointer shadow'
                        : 'border-[#2E3A35] bg-[#151B18] text-[#607069] cursor-not-allowed'
                    }`}
                  >
                    {evState.imperialBanquetLastToastDay < save.day
                      ? '오늘의 건배 진연 올리기'
                      : '오늘 건배 완료'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 @lg:grid-cols-4 gap-2">
                {IMPERIAL_BANQUET_MILESTONES.map((ms) => {
                  const claimed = evState.claimedBanquetMilestones.includes(ms.count);
                  const reached = evState.imperialBanquetFeastCount >= ms.count;
                  return (
                    <div
                      key={ms.count}
                      className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 ${
                        claimed
                          ? 'border-[#2D4F3E] bg-[#13211A]/80 opacity-80'
                          : reached
                          ? 'border-[#34D399] bg-gradient-to-b from-[#11352A] to-[#0D1E18]'
                          : 'border-[#2E3038] bg-[#16171C]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs font-black">
                          <span className={reached ? 'text-[#A7F3D0]' : 'text-[#C2C6CE]'}>{ms.title}</span>
                          {claimed && <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />}
                        </div>
                        <div className="mt-1 flex flex-col gap-0.5 text-[10px] text-[#D8CBB8]">
                          {formatRewardBundleSummary(ms.rewards).map((t) => (
                            <span key={t}>{t}</span>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!reached || claimed}
                        onClick={() => onClaimBanquetMilestone(ms.count)}
                        className={`w-full py-1.5 rounded-lg border text-[11px] font-extrabold ${
                          claimed
                            ? 'border-[#2E4F3D] bg-[#15281E] text-[#6EE7B7]'
                            : reached
                            ? 'border-[#34D399] bg-[#065F46] text-[#ECFDF5] hover:brightness-110 cursor-pointer'
                            : 'border-[#33363E] bg-[#1C1E24] text-[#6C707A] cursor-not-allowed'
                        }`}
                      >
                        {claimed ? '수령 완료' : reached ? '보상 받기' : `${evState.imperialBanquetFeastCount}/${ms.count}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {subTab === 'SPECIAL' && activeEventId === 'christmas' && (
            <div className="grid grid-cols-1 @md:grid-cols-12 gap-3">
              <div className="rounded-xl border border-[#E06C75]/60 bg-gradient-to-b from-[#2B161A] to-[#14171D] p-4 @md:col-span-7 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-base font-black text-[#FFE0E3] flex items-center gap-1.5">
                      <Snowflake className="w-4 h-4 text-[#93C5FD]" />
                      성야의 선물 트리 뽑기
                    </h4>
                    <span className="font-mono-num text-[11px] text-[#E5B8BE]">
                      누적 {evState.christmasDrawCount}회
                    </span>
                  </div>
                  <p className="text-xs text-[#D6C5C7] mt-1">
                    성야의 종을 울려 소원 트리의 선물을 열어보세요. 전설 등급 <strong>성탄 대선물함</strong>에서는 명장비결 140 + 금화 3,500 + 제련석 6 + 등용권 2장이 쏟아집니다!
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="xmas-draw-1"
                    disabled={currencyBal < meta.drawCostSingle}
                    onClick={() => onDrawChristmasGift(1)}
                    className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                      currencyBal >= meta.drawCostSingle
                        ? 'border-[#F87171] bg-gradient-to-b from-[#8A262E] to-[#4E1419] text-[#FFF1F2] hover:brightness-110 cursor-pointer'
                        : 'border-[#3B2A2C] bg-[#1D1617] text-[#6E5C5E] cursor-not-allowed'
                    }`}
                  >
                    1회 열기 ({meta.currencyEmoji} {meta.drawCostSingle})
                  </button>
                  <button
                    type="button"
                    data-testid="xmas-draw-5"
                    disabled={currencyBal < meta.drawCostFive}
                    onClick={() => onDrawChristmasGift(5)}
                    className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                      currencyBal >= meta.drawCostFive
                        ? 'border-[#F5C451] bg-gradient-to-b from-[#9B6A1F] to-[#593A0C] text-[#FFF7DC] hover:brightness-110 cursor-pointer shadow'
                        : 'border-[#3D3324] bg-[#1D1A15] text-[#6E6352] cursor-not-allowed'
                    }`}
                  >
                    5회 연속 ({meta.currencyEmoji} {meta.drawCostFive} · 할인!)
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#15171D] p-3.5 @md:col-span-5 space-y-2">
                <div className="text-xs font-extrabold text-[#FFE8A3]">선물 구성 확률</div>
                <div className="space-y-1.5 text-[11px]">
                  {[
                    { name: '성탄 대선물함 (명장비결2·금화2500·제련석5)', rate: '6%', cls: 'text-[#FDE047]' },
                    { name: '산타 등용권 주머니 (등용권2·인장1)', rate: '14%', cls: 'text-[#D8B4FE]' },
                    { name: '눈꽃 제련석 상자 (제련석3·금화500)', rate: '24%', cls: 'text-[#93C5FD]' },
                    { name: '성야 병종교본 선물 (교본1·금화400)', rate: '18%', cls: 'text-[#6EE7B7]' },
                    { name: '성채 자재함 / 황금 종소리 주머니', rate: '38%', cls: 'text-[#D1D5DB]' },
                  ].map((r) => (
                    <div key={r.name} className="flex items-center justify-between gap-2">
                      <span className={r.cls}>{r.name}</span>
                      <span className="font-mono-num font-bold text-[#EAE2D6] shrink-0">{r.rate}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#7DD3FC]/55 bg-gradient-to-r from-[#112438] via-[#152031] to-[#1A162B] p-3.5 @md:col-span-12 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-sm font-black text-[#E0F2FE] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#7DD3FC]" />
                    겨울 한정 패딩 스킨 (손상향 · 여준/여운 매칭)
                  </div>
                  <p className="text-xs text-[#C2D5E8]">
                    보유 {skinState.ownedSkinIds.length}/{HERO_SKINS.length} · 티켓 {skinState.winterTickets}장 · 2종 달성 시 HP +12% &amp; 통솔 최대치 +1
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {onClaimWinterTicketDaily && (
                    <button
                      type="button"
                      disabled={!canClaimDailyWinterTicket}
                      onClick={onClaimWinterTicketDaily}
                      className={`px-3 py-2 rounded-lg border text-xs font-black ${
                        canClaimDailyWinterTicket
                          ? 'border-[#7DD3FC] bg-[#1E538E] text-[#E0F2FE] hover:brightness-110 cursor-pointer'
                          : 'border-[#334155] bg-[#18202C] text-[#64748B] cursor-not-allowed'
                      }`}
                    >
                      {canClaimDailyWinterTicket ? '일일 티켓 +1' : '오늘 수령 완료'}
                    </button>
                  )}
                  {onOpenSkinModal && (
                    <button
                      type="button"
                      onClick={onOpenSkinModal}
                      className="px-3 py-2 rounded-lg border border-[#F5C451] bg-gradient-to-b from-[#9E6E1E] to-[#573A0B] text-[#FFF8DC] text-xs font-black hover:brightness-110 cursor-pointer"
                    >
                      스킨 뽑기 이동
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {subTab === 'SPECIAL' && activeEventId === 'newyear' && (
            <div className="grid grid-cols-1 @md:grid-cols-12 gap-3">
              <div className="rounded-xl border border-[#F5C451]/70 bg-gradient-to-b from-[#332010] to-[#171314] p-4 @md:col-span-7 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-base font-black text-[#FFF2C4] flex items-center gap-1.5">
                      <PartyPopper className="w-4 h-4 text-[#FDE047]" />
                      오늘의 신년 운세 죽통
                    </h4>
                    <span className="font-mono-num text-[11px] text-[#E8CFA0]">
                      제{save.day}일 · 누적 {evState.newYearFortuneCount}회
                    </span>
                  </div>
                  <p className="text-xs text-[#DFD0B8] mt-1">
                    매일 1회 무료로 새해 운세를 뽑아보세요! <strong>대길(大吉)</strong>이 나오면 복주머니 65개, 금화 2,500, 제련석 6개, 등용권 2장을 즉시 받습니다.
                  </p>
                  {lastFortuneDef && (
                    <div className="mt-2.5 rounded-lg border border-[#F5C451]/50 bg-black/40 p-2.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="font-display text-base font-black"
                          style={{ color: lastFortuneDef.color }}
                        >
                          {lastFortuneDef.label} ({lastFortuneDef.hanja})
                        </span>
                        <span className="text-[10px] text-[#BEB19D]">최근 운세</span>
                      </div>
                      <p className="text-[11px] text-[#E8DEC8] mt-0.5">{lastFortuneDef.quote}</p>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  data-testid="ny-draw-fortune"
                  disabled={evState.newYearLastFortuneDay >= save.day}
                  onClick={onDrawNewYearFortune}
                  className={`w-full py-2.5 rounded-xl border-2 text-sm font-black transition-all ${
                    evState.newYearLastFortuneDay < save.day
                      ? 'border-[#FFE082] bg-gradient-to-b from-[#A86A1A] to-[#5E360A] text-[#FFF9E6] hover:brightness-110 cursor-pointer shadow-lg'
                      : 'border-[#403628] bg-[#1E1A16] text-[#7A7063] cursor-not-allowed'
                  }`}
                >
                  {evState.newYearLastFortuneDay < save.day
                    ? '오늘의 운세 무료 뽑기'
                    : `오늘 운세 완료 (다음 날 초기화)`}
                </button>
              </div>

              <div className="rounded-xl border border-[#FB7185]/60 bg-gradient-to-b from-[#2E161B] to-[#161317] p-4 @md:col-span-5 flex flex-col justify-between gap-3">
                <div>
                  <h4 className="font-display text-base font-black text-[#FFE0E6] flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-[#FB7185]" />
                    새해 세배 & 덕담 포상
                  </h4>
                  <p className="text-xs text-[#D8C5C9] mt-1 leading-relaxed">
                    군주님과 장수들이 서로 새해 인사를 나누며 매일 세뱃돈과 복주머니를 받습니다.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-bold">
                    <span className="px-2 py-0.5 rounded bg-black/35 border border-white/10 text-[#FFE8A3]">
                      🧧 복주머니 +25
                    </span>
                    <span className="px-2 py-0.5 rounded bg-black/35 border border-white/10 text-[#FDE68A]">
                      금화 +1,000
                    </span>
                    <span className="px-2 py-0.5 rounded bg-black/35 border border-white/10 text-[#86EFAC]">
                      군량 +200
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="ny-claim-sebae"
                  disabled={evState.newYearLastSebaeDay >= save.day}
                  onClick={onClaimNewYearSebae}
                  className={`w-full py-2.5 rounded-xl border-2 text-xs font-black transition-all ${
                    evState.newYearLastSebaeDay < save.day
                      ? 'border-[#FB7185] bg-gradient-to-b from-[#962B41] to-[#561423] text-[#FFF0F3] hover:brightness-110 cursor-pointer'
                      : 'border-[#3E2A2E] bg-[#1E1719] text-[#78656A] cursor-not-allowed'
                  }`}
                >
                  {evState.newYearLastSebaeDay < save.day
                    ? '새해 세뱃돈 받기'
                    : '오늘 세배 완료'}
                </button>
              </div>

              {/* 신년 아이템 상자 (전장 클리어 확정 드랍 · 최대 영웅 등급) */}
              <div className="rounded-xl border border-[#C084FC]/60 bg-gradient-to-r from-[#241633] via-[#1B1726] to-[#1A202C] p-4 @md:col-span-12 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-base font-black text-[#F3E8FF] flex items-center gap-1.5">
                      <Gift className="w-4 h-4 text-[#C084FC]" />
                      신년 아이템 상자 (전장 클리어 확정 +1)
                    </h4>
                    <p className="text-xs text-[#D3C6E2] mt-0.5">
                      전장을 승리할 때마다 <strong>신년 아이템 상자 1개</strong>가 확정 지급됩니다. 일반~<strong>영웅(EPIC)</strong> 등급 무기·투구·방어구가 균형 확률로 드랍됩니다.
                    </p>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-lg border border-[#C084FC]/50 bg-[#1B1028] font-mono-num text-xs font-black text-[#E9D5FF]">
                      보유 {newYearBoxes}개
                    </span>
                    <span className="text-[11px] text-[#A89BB8] font-mono-num">
                      누적 개봉 {evState.newYearBoxesOpened ?? 0}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] rounded-lg border border-white/10 bg-black/30 px-3 py-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-[#93C5FD] font-bold">희귀 75%</span>
                    <span className="text-[#D8B4FE] font-bold">영웅 25%</span>
                    <span className="text-[#94A3B8]">전설·신화·전용 아이템 미포함(밸런스 보호)</span>
                  </div>
                  {onOpenNewYearItemBox && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid="ny-open-box-1"
                        disabled={newYearBoxes < 1}
                        onClick={() => onOpenNewYearItemBox(1)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-black ${
                          newYearBoxes >= 1
                            ? 'border-[#C084FC] bg-[#581C87] text-[#F3E8FF] hover:brightness-110 cursor-pointer'
                            : 'border-[#33363E] bg-[#1C1E24] text-[#6C707A] cursor-not-allowed'
                        }`}
                      >
                        1개 개봉
                      </button>
                      <button
                        type="button"
                        data-testid="ny-open-box-5"
                        disabled={newYearBoxes < 5}
                        onClick={() => onOpenNewYearItemBox(5)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-black ${
                          newYearBoxes >= 5
                            ? 'border-[#F5C451] bg-gradient-to-b from-[#9B6A1F] to-[#593A0C] text-[#FFF7DC] hover:brightness-110 cursor-pointer'
                            : 'border-[#3D3324] bg-[#1D1A15] text-[#6E6352] cursor-not-allowed'
                        }`}
                      >
                        5개 연속 개봉
                      </button>
                    </div>
                  )}
                </div>

                {lastNewYearBoxDrops.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                    {lastNewYearBoxDrops.map((drop, i) => (
                      <div
                        key={`${drop.template.id}_${i}`}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs flex items-center justify-between gap-2 ${
                          drop.rarity === 'EPIC'
                            ? 'border-[#C084FC]/80 bg-[#2E1A45] text-[#F3E8FF]'
                            : drop.rarity === 'RARE'
                            ? 'border-[#60A5FA]/80 bg-[#142A47] text-[#DBEAFE]'
                            : 'border-white/15 bg-[#1B1F27] text-[#E5E7EB]'
                        }`}
                      >
                        <span className="font-bold truncate">{drop.template.name}</span>
                        <span className="text-[10px] font-black shrink-0">
                          {drop.rarity === 'EPIC' ? '영웅' : drop.rarity === 'RARE' ? '희귀' : '일반'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {subTab === 'SPECIAL' && activeEventId === 'special_troop' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 @md:grid-cols-12 gap-3">
                <div className="rounded-xl border border-[#60A5FA]/65 bg-gradient-to-b from-[#152840] to-[#13151B] p-4 @md:col-span-7 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-base font-black text-[#DCEBFF] flex items-center gap-1.5">
                        <Swords className="w-4 h-4 text-[#60A5FA]" />
                        정예 병종 사열 보급 뽑기
                      </h4>
                      <span className="font-mono-num text-[11px] text-[#B8D7FF]">
                        누적 {evState.troopDrawCount}회
                      </span>
                    </div>
                    <p className="text-xs text-[#C7D4E6] mt-1">
                      사열 훈장으로 <strong>병종교본·연무 증표·진형 파편·명장비결</strong>이 담긴 정예 군수함을 개방하세요!
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={currencyBal < meta.drawCostSingle}
                      onClick={() => onDrawTroopSupply(1)}
                      className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                        currencyBal >= meta.drawCostSingle
                          ? 'border-[#60A5FA] bg-gradient-to-b from-[#1F4C82] to-[#122D4D] text-[#E8F3FF] hover:brightness-110 cursor-pointer'
                          : 'border-[#2E3845] bg-[#16191F] text-[#647080] cursor-not-allowed'
                      }`}
                    >
                      1회 보급 ({meta.currencyEmoji} {meta.drawCostSingle})
                    </button>
                    <button
                      type="button"
                      disabled={currencyBal < meta.drawCostFive}
                      onClick={() => onDrawTroopSupply(5)}
                      className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition-all ${
                        currencyBal >= meta.drawCostFive
                          ? 'border-[#F5C451] bg-gradient-to-b from-[#9B6A1F] to-[#593A0C] text-[#FFF7DC] hover:brightness-110 cursor-pointer shadow'
                          : 'border-[#3D3324] bg-[#1D1A15] text-[#6E6352] cursor-not-allowed'
                      }`}
                    >
                      5회 연속 ({meta.currencyEmoji} {meta.drawCostFive} · 할인!)
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#151820] p-4 @md:col-span-5 flex flex-col justify-between gap-2.5">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#DCEBFF]">특수병종 해금 현황</span>
                      <span className="font-mono-num text-sm font-black text-[#F5C451]">
                        {unlockedRegimentsCount} / {ALL_SPECIAL_REGIMENTS.length}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-black/50 border border-white/10 overflow-hidden mt-1.5">
                      <div
                        className="h-full bg-gradient-to-r from-[#3B82F6] to-[#F5C451]"
                        style={{
                          width: `${Math.min(
                            100,
                            (unlockedRegimentsCount / Math.max(1, ALL_SPECIAL_REGIMENTS.length)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-[#B8C4D4] mt-2">
                      병영에서 특수병종을 해금할수록 아래 사열 마일스톤 특급 보상이 열립니다.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenTroopHall();
                    }}
                    className="w-full py-2 rounded-lg border border-[#60A5FA]/75 bg-[#16304F] text-[#DCEBFF] text-xs font-extrabold hover:brightness-110 cursor-pointer"
                  >
                    병영에서 특수병종 보기 →
                  </button>
                </div>
              </div>

              {/* Milestones */}
              <div className="grid grid-cols-1 @sm:grid-cols-2 @lg:grid-cols-5 gap-2">
                {SPECIAL_TROOP_MILESTONES.map((ms) => {
                  const claimed = evState.claimedTroopMilestones.includes(ms.count);
                  const reached = unlockedRegimentsCount >= ms.count;
                  return (
                    <div
                      key={ms.count}
                      className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 ${
                        claimed
                          ? 'border-[#2D4F3E] bg-[#13211A]/80 opacity-80'
                          : reached
                          ? 'border-[#F5C451] bg-gradient-to-b from-[#3A2A10] to-[#1E160A]'
                          : 'border-[#2E3038] bg-[#16171C]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs font-black">
                          <span className={reached ? 'text-[#FFE8A3]' : 'text-[#C2C6CE]'}>
                            {ms.title}
                          </span>
                          {claimed && <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />}
                        </div>
                        <div className="mt-1.5 flex flex-col gap-0.5 text-[10px] text-[#D1C6B4]">
                          {formatRewardBundleSummary(ms.rewards).map((t) => (
                            <span key={t}>{t}</span>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!reached || claimed}
                        onClick={() => onClaimTroopMilestone(ms.count)}
                        className={`w-full py-1.5 rounded-lg border text-[11px] font-extrabold ${
                          claimed
                            ? 'border-[#2E4F3D] bg-[#15281E] text-[#6EE7B7] cursor-default'
                            : reached
                            ? 'border-[#F5C451] bg-[#6E4A14] text-[#FFF3C4] hover:brightness-110 cursor-pointer'
                            : 'border-[#33363E] bg-[#1C1E24] text-[#6C707A] cursor-not-allowed'
                        }`}
                      >
                        {claimed ? '수령 완료' : reached ? '보상 받기' : `${unlockedRegimentsCount}/${ms.count}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sub-Tab 2: 7-Day Check-In */}
          {subTab === 'CHECKIN' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-[#EDE2D0]">
                  {meta.title} · 7일 출석 보상 ({claimedCheckinDays.length}/7일)
                </div>
                <button
                  type="button"
                  data-testid={`event-claim-checkin-${activeEventId}`}
                  disabled={!checkinStatus.canClaim}
                  onClick={() => onClaimCheckin(activeEventId)}
                  className={`px-4 py-1.5 rounded-lg border text-xs font-black transition-all ${
                    checkinStatus.canClaim
                      ? 'border-[#FFE082] bg-gradient-to-b from-[#E5B85C] to-[#AD7E2B] text-[#17110A] hover:brightness-110 cursor-pointer shadow'
                      : 'border-[#3B3630] bg-[#1D1B19] text-[#787066] cursor-not-allowed'
                  }`}
                >
                  {claimedCheckinDays.length >= 7
                    ? '7일 출석 모두 완료'
                    : checkinStatus.canClaim
                    ? `${checkinStatus.nextDayIndex}일차 보상 받기`
                    : '오늘 출석 완료 (다음 날 가능)'}
                </button>
              </div>
              <div className="grid grid-cols-2 @sm:grid-cols-4 @lg:grid-cols-7 gap-2">
                {checkins.map((reward, i) => {
                  const dayNum = i + 1;
                  const claimed = claimedCheckinDays.includes(dayNum);
                  const isToday = checkinStatus.canClaim && checkinStatus.nextDayIndex === dayNum;
                  return (
                    <div
                      key={dayNum}
                      className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 min-h-[110px] ${
                        claimed
                          ? 'border-[#2D5E46] bg-[#13261C]/80'
                          : isToday
                          ? 'border-[#F5C451] bg-gradient-to-b from-[#402D12] to-[#1E160B] ring-1 ring-[#F5C451]/60'
                          : dayNum === 7
                          ? 'border-[#A855F7]/70 bg-[#211430]/80'
                          : 'border-[#2E2D32] bg-[#16171C]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-num text-xs font-black text-[#FFF2CF]">
                          {dayNum}일차
                        </span>
                        {claimed && <CheckCircle2 className="w-4 h-4 text-[#34D399]" />}
                      </div>
                      <div className="space-y-0.5 text-[10px] text-[#DED3C0]">
                        {formatRewardBundleSummary(reward).map((line) => (
                          <div key={line}>{line}</div>
                        ))}
                      </div>
                      <div className="text-[9px] font-bold text-center opacity-80">
                        {claimed ? '수령 완료' : isToday ? '지금 수령 가능!' : dayNum === 7 ? '최종 대보상' : '대기'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sub-Tab 3: Event Missions */}
          {subTab === 'MISSIONS' && (
            <div className="space-y-2">
              {missions.map((m) => {
                const prog = m.getProgress(save);
                const done = prog >= m.target;
                const claimed = evState.claimedMissionIds.includes(m.id);
                const pct = Math.min(100, Math.round((prog / Math.max(1, m.target)) * 100));
                return (
                  <div
                    key={m.id}
                    className={`rounded-xl border p-3 flex flex-col @sm:flex-row @sm:items-center justify-between gap-2.5 ${
                      claimed
                        ? 'border-[#2E4B3C] bg-[#131F19]/75 opacity-80'
                        : done
                        ? 'border-[#F5C451] bg-gradient-to-r from-[#342611] to-[#1A1612]'
                        : 'border-[#323038] bg-[#16171C]'
                    }`}
                  >
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs @sm:text-sm font-extrabold text-[#FFF3D6]">
                          {m.title}
                        </span>
                        <span className="text-[11px] text-[#BFB3A2]">{m.description}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 max-w-[200px] h-1.5 rounded-full bg-black/50 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: done ? '#F5C451' : meta.accentColor,
                            }}
                          />
                        </div>
                        <span className="font-mono-num text-[10px] text-[#CFC2AE]">
                          {Math.min(prog, m.target)}/{m.target}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 text-[10px] text-[#E6D6B8]">
                        {formatRewardBundleSummary(m.rewards).map((t) => (
                          <span key={t} className="px-1.5 py-0.5 rounded bg-black/35 border border-white/10">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!done || claimed}
                      onClick={() => onClaimMission(m.id)}
                      className={`shrink-0 px-4 py-2 rounded-lg border text-xs font-black ${
                        claimed
                          ? 'border-[#2E523F] bg-[#14291E] text-[#6EE7B7] cursor-default'
                          : done
                          ? 'border-[#FFE082] bg-gradient-to-b from-[#E5B85C] to-[#AD7E2B] text-[#17110A] hover:brightness-110 cursor-pointer'
                          : 'border-[#33363E] bg-[#1D1F25] text-[#6C707A] cursor-not-allowed'
                      }`}
                    >
                      {claimed ? '완료' : done ? '보상 수령' : '진행 중'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Sub-Tab 4: Event Exchange Shop */}
          {subTab === 'SHOP' && (
            <div className="grid grid-cols-1 @sm:grid-cols-2 @lg:grid-cols-3 gap-2.5">
              {shopItems.map((item) => {
                const bought = evState.shopPurchases[item.id] ?? 0;
                const soldOut = item.maxPurchases > 0 && bought >= item.maxPurchases;
                const canAfford = currencyBal >= item.costAmount;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 ${getRarityStyle(
                      item.rarity
                    )}`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-display font-bold text-sm leading-snug">
                          {item.title}
                        </span>
                        <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-black/35 border border-white/15 shrink-0">
                          {item.maxPurchases === 0 ? '무제한' : `${bought}/${item.maxPurchases}`}
                        </span>
                      </div>
                      <p className="text-[11px] opacity-85 mt-1">{item.description}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1 text-[10px]">
                        {formatRewardBundleSummary(item.rewards).map((t) => (
                          <span key={t} className="px-1.5 py-0.5 rounded bg-black/40 border border-white/15">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={soldOut || !canAfford}
                      onClick={() => onBuyShopItem(item.id)}
                      className={`w-full py-2 rounded-lg border text-xs font-black transition-all ${
                        soldOut
                          ? 'border-white/10 bg-black/40 text-white/40 cursor-not-allowed'
                          : canAfford
                          ? 'border-[#FFE082] bg-gradient-to-b from-[#E5B85C] to-[#AD7E2B] text-[#17110A] hover:brightness-110 cursor-pointer'
                          : 'border-white/15 bg-black/40 text-[#FCA5A5] cursor-not-allowed'
                      }`}
                    >
                      {soldOut
                        ? '교환 한도 달성'
                        : `${meta.currencyEmoji} ${item.costAmount} 교환`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
