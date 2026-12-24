import React, { useMemo, useState } from 'react';
import {
  Award,
  CalendarCheck,
  CheckCircle2,
  Gift,
  PartyPopper,
  Shield,
  ShoppingBag,
  Sparkles,
  Snowflake,
  Swords,
  Target,
  X,
} from 'lucide-react';
import {
  NEWYEAR_FORTUNES,
  SEASONAL_CHECKINS,
  SEASONAL_EVENT_META,
  SEASONAL_EVENT_ORDER,
  SEASONAL_MISSIONS,
  SEASONAL_SHOP_ITEMS,
  SPECIAL_TROOP_MILESTONES,
  WELCOME_EVENT_REWARD,
  canClaimEventCheckin,
  countClaimableForEvent,
  formatRewardBundleSummary,
  getUnlockedSpecialRegimentCountForEvents,
  normalizeSeasonalEventsState,
} from '../data/seasonalEvents';
import { ALL_SPECIAL_REGIMENTS } from '../data/specialRegiments';
import {
  GameSaveState,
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
  onOpenTroopHall: () => void;
}

type EventSubTab = 'SPECIAL' | 'CHECKIN' | 'MISSIONS' | 'SHOP';

function getEventTabIcon(id: SeasonalEventId) {
  if (id === 'christmas') return <Snowflake className="w-4 h-4 text-[#FCA5A5]" />;
  if (id === 'newyear') return <PartyPopper className="w-4 h-4 text-[#FDE047]" />;
  return <Shield className="w-4 h-4 text-[#93C5FD]" />;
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
  onOpenTroopHall,
}) => {
  const [activeEventId, setActiveEventId] = useState<SeasonalEventId>('christmas');
  const [subTab, setSubTab] = useState<EventSubTab>('SPECIAL');

  const evState = useMemo(
    () => normalizeSeasonalEventsState(save.seasonalEvents),
    [save.seasonalEvents]
  );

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
    [save]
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
    activeEventId === 'newyear'
      ? (evState.newYearLastFortuneDay < save.day ? 1 : 0) +
        (evState.newYearLastSebaeDay < save.day ? 1 : 0)
      : activeEventId === 'special_troop'
      ? SPECIAL_TROOP_MILESTONES.filter(
          (ms) =>
            unlockedRegimentsCount >= ms.count &&
            !evState.claimedTroopMilestones.includes(ms.count)
        ).length
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 @md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="시즌 및 특수 이벤트 센터"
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
                  3대 축전 동시 진행 중
                </span>
              </div>
              <p className="text-[11px] text-[#BFB3A2] truncate">
                크리스마스 설원 축전 · 신년 원단 대제 · 특수병종 사열제 — 제{save.day}일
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

        {/* 3 Event Selector Tabs */}
        <div className="shrink-0 grid grid-cols-3 gap-2 p-2.5 border-b border-[#2D2620] bg-[#141317]">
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
                }}
                className={`relative flex items-center gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer overflow-hidden ${
                  active
                    ? `bg-gradient-to-r ${m.cardBgClass} ${m.borderClass} shadow-lg`
                    : 'border-[#2E2A26] bg-[#1A191D] hover:border-[#6A563C]'
                }`}
              >
                <div className="hidden @sm:block w-14 h-9 rounded-md overflow-hidden border border-white/15 shrink-0">
                  <SmartImg src={m.bannerUrl} alt={m.title} className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    {getEventTabIcon(eid)}
                    <span className="font-display font-bold text-xs @md:text-sm text-[#FFF4DE] truncate">
                      {eid === 'christmas' ? '크리스마스' : eid === 'newyear' ? '신년 대제' : '특수병종'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5 text-[10px] font-mono-num text-[#CFC2AF]">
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
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-white/20 bg-black/65 backdrop-blur-sm shrink-0">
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
          {lastReveal && (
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
                    성야의 종을 울려 소원 트리의 선물을 열어보세요. 전설 등급 <strong>성탄 대선물함</strong>에서는 명장비결 2권 + 금화 2,500 + 제련석 5개가 쏟아집니다!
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
