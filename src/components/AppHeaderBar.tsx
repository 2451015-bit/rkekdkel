import React from 'react';
import { Gift, RotateCw, Sparkles, UserPlus } from 'lucide-react';
import { GameSaveState } from '../types/game';
import { SquadReadinessTooltip } from './SquadReadinessTooltip';

export interface AppHeaderNavItem<T extends string = string> {
  id: T;
  label: string;
  compactLabel: string;
  icon: React.ReactNode;
}

interface AppHeaderBarProps<T extends string> {
  navItems: readonly AppHeaderNavItem<T>[];
  activeTab: T;
  activeBattle: boolean;
  isCompactLandscape: boolean;
  isPhoneViewport: boolean;
  isPortraitPhone: boolean;
  hideCompactBrandDetails: boolean;
  day: number;
  accumulatedSupplyDays: number;
  formationSummaryLabel: string;
  unclaimedSeasonalEventCount: number;
  unreadPatchCount: number;
  seasonLabel: string;
  seasonAccentColor: string;
  warlordRankTitle: string;
  forcedLandscape: boolean;
  readinessDeployedCount: number;
  readinessTargetSlots: number;
  readinessStatus: 'READY' | 'CAUTION' | 'LOW';
  getSave: () => GameSaveState;
  onBrandClick: () => void;
  onSelectTab: (tab: T) => void;
  onNavigateReadinessTab: (tab: 'ROSTER' | 'TROOP_HALL' | 'RELIC_HALL' | 'EXPEDITION') => void;
  onOpenSeasonalEvents: () => void;
  onOpenWarCouncil: () => void;
  onOpenPatchNotes: () => void;
  onOpenCommandHub: () => void;
  onToggleForcedLandscape: () => void;
  onOpenRecruit: () => void;
  onOpenDestinySoul?: () => void;
  onOpenSkins?: () => void;
  winterSkinTickets?: number;
}

interface HeaderBrandButtonProps {
  isCompactLandscape: boolean;
  isPhoneViewport: boolean;
  hideCompactBrandDetails: boolean;
  onBrandClick: () => void;
}

const HeaderBrandButton: React.FC<HeaderBrandButtonProps> = React.memo(({
  isCompactLandscape,
  isPhoneViewport,
  hideCompactBrandDetails,
  onBrandClick,
}) => (
  <button
    type="button"
    onClick={onBrandClick}
    className={`group inline-flex items-center ${
      isCompactLandscape
        ? 'gap-1 text-sm'
        : isPhoneViewport
        ? 'gap-1.5 text-base'
        : 'gap-2 text-xl'
    } font-bold tracking-tight text-[#F6E8CC] font-display whitespace-nowrap shrink-0 cursor-pointer`}
  >
    <span
      aria-hidden="true"
      className={`imperial-seal-emblem inline-flex items-center justify-center rounded border-2 border-[#E7B764]/90 bg-gradient-to-b from-[#B22D25] to-[#6E1713] font-display font-black text-[#FFF1D0] ${
        isPhoneViewport ? 'w-5 h-5 text-[10px]' : 'w-7 h-7 text-xs'
      }`}
    >
      漢
    </span>
    <span className={hideCompactBrandDetails ? 'hidden' : 'inline'}>
      군웅전
    </span>
  </button>
));

interface HeaderNavButtonProps<T extends string> {
  item: AppHeaderNavItem<T>;
  active: boolean;
  activeBattle: boolean;
  isCompactLandscape: boolean;
  isPhoneViewport: boolean;
  hideCompactBrandDetails: boolean;
  badgeCount: number;
  onSelectTab: (tab: T) => void;
}

function HeaderNavButtonInner<T extends string>({
  item,
  active,
  activeBattle,
  isCompactLandscape,
  isPhoneViewport,
  hideCompactBrandDetails,
  badgeCount,
  onSelectTab,
}: HeaderNavButtonProps<T>) {
  const handleClick = React.useCallback(() => {
    onSelectTab(item.id);
  }, [onSelectTab, item.id]);

  return (
    <button
      type="button"
      disabled={activeBattle}
      aria-current={active ? 'page' : undefined}
      onClick={handleClick}
      className={`rpg-btn-press inline-flex items-center rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
        isCompactLandscape
          ? 'px-1.5 py-0.5 gap-0.5'
          : isPhoneViewport
          ? 'px-2 py-1 gap-1'
          : 'px-2.5 py-1.5 gap-1.5'
      } ${
        active
          ? 'border-[#E7B963] bg-gradient-to-b from-[#543D23] via-[#3B2A18] to-[#271B0F] text-[#FFF3D2] font-extrabold'
          : activeBattle
          ? 'border-[#2B2118] bg-[#18120D] text-[#5D5143] cursor-not-allowed'
          : 'border-[#4D3B26]/80 bg-gradient-to-b from-[#2A1F16] to-[#1A130D] text-[#CBBAA0] hover:border-[#A68148] hover:text-[#FFF1D2] cursor-pointer'
      }`}
    >
      <span
        className={`${hideCompactBrandDetails ? 'hidden' : 'inline-flex'} ${
          active ? 'text-[#F5CF6E]' : 'text-[#A68C69]'
        }`}
      >
        {item.icon}
      </span>
      <span>{isPhoneViewport ? item.compactLabel : item.label}</span>
      {badgeCount > 0 && (
        <span className="font-mono-num text-[9.5px] text-[#66E3A6] font-extrabold">
          +{badgeCount}
        </span>
      )}
    </button>
  );
}

const HeaderNavButton = React.memo(HeaderNavButtonInner) as typeof HeaderNavButtonInner;

function AppHeaderBarInner<T extends string>({
  navItems,
  activeTab,
  activeBattle,
  isCompactLandscape,
  isPhoneViewport,
  isPortraitPhone,
  hideCompactBrandDetails,
  day,
  accumulatedSupplyDays,
  formationSummaryLabel,
  unclaimedSeasonalEventCount,
  unreadPatchCount,
  seasonLabel,
  seasonAccentColor,
  warlordRankTitle,
  forcedLandscape,
  readinessDeployedCount,
  readinessTargetSlots,
  readinessStatus,
  getSave,
  onBrandClick,
  onSelectTab,
  onNavigateReadinessTab,
  onOpenSeasonalEvents,
  onOpenWarCouncil,
  onOpenPatchNotes,
  onOpenCommandHub,
  onToggleForcedLandscape,
  onOpenRecruit,
  onOpenDestinySoul,
  onOpenSkins,
  winterSkinTickets = 0,
}: AppHeaderBarProps<T>) {
  const utilityCluster = (
    <div className={`shrink-0 flex items-center ${isCompactLandscape ? 'gap-1' : 'gap-1.5'}`}>
      <SquadReadinessTooltip
        deployedCount={readinessDeployedCount}
        targetSlots={readinessTargetSlots}
        readinessStatus={readinessStatus}
        day={day}
        getSave={getSave}
        compact={isCompactLandscape}
        disabled={activeBattle}
        onNavigateTab={onNavigateReadinessTab}
      />
      <button
        type="button"
        data-testid="open-seasonal-events-modal"
        onClick={onOpenSeasonalEvents}
        title="이벤트: 크리스마스·신년·특수병종 축전"
        className={`rpg-btn-press relative inline-flex items-center gap-1 rounded-lg border font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
          unclaimedSeasonalEventCount > 0
            ? 'bg-[#35181C] border-[#E06C75] text-[#FFE0E3] hover:border-[#FCA5A5]'
            : 'bg-[#201811] border-[#6B5030] text-[#F2E0B6] hover:border-[#E5BC66]'
        } ${isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1.5 text-xs'}`}
      >
        <Gift className={isCompactLandscape ? 'w-3 h-3' : 'w-3.5 h-3.5 text-[#FCA5A5]'} />
        <span>이벤트</span>
        {unclaimedSeasonalEventCount > 0 && (
          <span className="ml-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#DC2626] text-white font-mono-num text-[10px] leading-4 text-center font-black">
            {unclaimedSeasonalEventCount}
          </span>
        )}
      </button>
      {onOpenSkins && (
        <button
          type="button"
          data-testid="open-skins-modal"
          onClick={onOpenSkins}
          title="스킨: 손상향·여준(여운) 겨울 패딩 뽑기 및 세트 효과"
          className={`rpg-btn-press relative inline-flex items-center gap-1 rounded-lg border font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            winterSkinTickets > 0
              ? 'bg-[#12263A] border-[#7DD3FC] text-[#E0F2FE] hover:border-[#BAE6FD]'
              : 'bg-[#18202B] border-[#4A6482] text-[#D2E4F6] hover:border-[#7DD3FC]'
          } ${isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1.5 text-xs'}`}
        >
          <Sparkles className={isCompactLandscape ? 'w-3 h-3 text-[#7DD3FC]' : 'w-3.5 h-3.5 text-[#7DD3FC]'} />
          <span>스킨</span>
          {winterSkinTickets > 0 && (
            <span className="ml-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#0284C7] text-white font-mono-num text-[10px] leading-4 text-center font-black">
              {winterSkinTickets}
            </span>
          )}
        </button>
      )}
      <button
        type="button"
        data-testid="open-war-council-modal"
        onClick={onOpenWarCouncil}
        title="군주 참모실: 일일 브리핑·부대 공명·장수 컨디션·세이브 진단 (단축키 B)"
        className={`rpg-btn-press inline-flex items-center gap-1 rounded-lg border font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors bg-[#201811] border-[#6B5030] text-[#F2E0B6] hover:border-[#E5BC66] ${
          isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1.5 text-xs'
        }`}
      >
        <span>참모</span>
        {!isPhoneViewport && <span className="hidden xl:inline">실</span>}
      </button>
      <button
        type="button"
        data-testid="open-patch-notes-timeline"
        onClick={onOpenPatchNotes}
        title="날짜·시간별 패치노트 연대기 (단축키 N)"
        className={`rpg-btn-press inline-flex items-center gap-1 rounded-lg border font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
          unreadPatchCount > 0
            ? 'bg-[#2B2012] border-[#C99B42] text-[#FDE68A] hover:border-[#FDE047]'
            : 'bg-[#201811] border-[#5E472B] text-[#DAC8A4] hover:border-[#C99B42]'
        } ${isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1.5 text-xs'}`}
      >
        <span>패치</span>
        {unreadPatchCount > 0 && (
          <span className="font-mono-num text-[#FDE047]">+{unreadPatchCount}</span>
        )}
      </button>
      <button
        type="button"
        data-testid="open-warlord-command-hub"
        onClick={onOpenCommandHub}
        title="군주 위명·계절·오늘의 군점·오디오·단축키 (단축키 P)"
        className={`rpg-btn-press inline-flex items-center gap-1 rounded-lg border font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors bg-[#221912] border-[#6E5331] text-[#F5D689] hover:border-[#E5BC66] ${
          isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1.5 text-xs'
        }`}
      >
        <span style={{ color: seasonAccentColor }}>{seasonLabel}</span>
        {!isPhoneViewport && (
          <>
            <span aria-hidden="true" className="text-[#6E5D46]">·</span>
            <span>{warlordRankTitle}</span>
          </>
        )}
      </button>
      <button
        type="button"
        data-testid="toggle-forced-landscape"
        onClick={onToggleForcedLandscape}
        title="화면 비율이 세로일 때도 강제 가로모드로 전환합니다"
        className={`rpg-btn-press inline-flex items-center gap-1 rounded-lg border font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
          isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1.5 text-xs'
        } ${
          forcedLandscape
            ? 'bg-[#1D352B] border-[#4CA97E]/80 text-[#9CF0C4]'
            : 'bg-[#221912] border-[#5D472E] text-[#CBB89C] hover:text-[#FAF0DC]'
        }`}
      >
        <RotateCw className={isCompactLandscape ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
        <span>{forcedLandscape ? '가로고정' : '자동화면'}</span>
      </button>
      <button
        type="button"
        disabled={activeBattle}
        onClick={onOpenRecruit}
        className={`inline-flex items-center rounded-lg font-extrabold transition-colors whitespace-nowrap shrink-0 ${
          isCompactLandscape
            ? 'gap-0.5 px-1.5 py-0.5 text-[10px]'
            : isPhoneViewport
            ? 'gap-1 px-3 py-1.5 text-xs'
            : 'gap-1.5 px-3.5 py-1.5 text-xs'
        } ${
          activeBattle
            ? 'bg-[#28211A] text-[#6E604F] cursor-not-allowed'
            : 'bg-gradient-to-b from-[#E5B85C] to-[#AD7E2B] hover:brightness-110 text-[#17110A] border border-[#FFE199]/75 cursor-pointer'
        }`}
      >
        <UserPlus className={isCompactLandscape ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
        {isCompactLandscape ? '등용' : '명장 등용'}
      </button>
    </div>
  );

  if (isCompactLandscape) {
    return (
      <header
        style={{ contain: 'layout style' }}
        className="border-b border-[#6B4F2E] bg-gradient-to-r from-[#16100B] via-[#241A12] to-[#16100B] shrink-0 z-30"
      >
        <div className="w-full px-1.5 py-[2px] flex flex-col gap-[2px]">
          {/* Row 1: Brand + ALL utility buttons clearly visible & scroll-safe */}
          <div className="w-full flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 shrink-0">
              <HeaderBrandButton
                isCompactLandscape={isCompactLandscape}
                isPhoneViewport={isPhoneViewport}
                hideCompactBrandDetails={hideCompactBrandDetails}
                onBrandClick={onBrandClick}
              />
              <span className="text-[10px] font-mono-num text-[#DFCAA2] whitespace-nowrap">
                제{day}일 · <span className="text-[#D4A853] font-sans font-semibold">{formationSummaryLabel}</span>
              </span>
            </div>
            {utilityCluster}
          </div>
          {/* Row 2: FULL-WIDTH 10-tab navigation strip so zero tabs hide behind cramped sidebar */}
          <nav
            className="w-full flex items-center justify-start @3xl:justify-center font-semibold overflow-x-auto no-scrollbar gap-1 text-[10.5px] border-t border-[#4B3926]/65 pt-[2px]"
          >
            {navItems.map((item) => (
              <HeaderNavButton
                key={item.id}
                item={item}
                active={!activeBattle && activeTab === item.id}
                activeBattle={activeBattle}
                isCompactLandscape={isCompactLandscape}
                isPhoneViewport={isPhoneViewport}
                hideCompactBrandDetails={false}
                badgeCount={item.id === 'CITADEL' ? accumulatedSupplyDays : 0}
                onSelectTab={onSelectTab}
              />
            ))}
          </nav>
        </div>
      </header>
    );
  }

  return (
    <header
      style={{ contain: 'layout style' }}
      className="border-b-2 border-[#6B4F2E] bg-gradient-to-r from-[#16100B] via-[#241A12] to-[#16100B] shrink-0 z-30"
    >
      <div
        className={`max-w-[1360px] mx-auto flex items-center justify-between ${
          isPhoneViewport ? 'px-3 py-1.5 gap-2' : 'px-5 py-2 gap-4'
        }`}
      >
        {/* Zone 1: Isolated Memoized Brand Wordmark (.imperial-seal-emblem on GPU layer) */}
        <HeaderBrandButton
          isCompactLandscape={isCompactLandscape}
          isPhoneViewport={isPhoneViewport}
          hideCompactBrandDetails={hideCompactBrandDetails}
          onBrandClick={onBrandClick}
        />

        {/* Zone 2: Horizontal Nav with memoized tab buttons */}
        {!isPortraitPhone ? (
          <nav
            className={`flex-1 min-w-0 flex items-center justify-start @2xl:justify-center font-semibold overflow-x-auto no-scrollbar py-0.5 ${
              isPhoneViewport ? 'gap-1 text-[11px]' : 'gap-1.5 text-xs'
            }`}
          >
            {navItems.map((item) => (
              <HeaderNavButton
                key={item.id}
                item={item}
                active={!activeBattle && activeTab === item.id}
                activeBattle={activeBattle}
                isCompactLandscape={isCompactLandscape}
                isPhoneViewport={isPhoneViewport}
                hideCompactBrandDetails={hideCompactBrandDetails}
                badgeCount={item.id === 'CITADEL' ? accumulatedSupplyDays : 0}
                onSelectTab={onSelectTab}
              />
            ))}
          </nav>
        ) : (
          <div className="flex items-center gap-1.5 text-xs font-mono-num text-[#DFCAA2] min-w-0 truncate">
            <strong className="text-[#FAF0DC]">제{day}일</strong>
            <span aria-hidden="true">·</span>
            <span className="text-[#D4A853] truncate">{formationSummaryLabel}</span>
          </div>
        )}

        {/* Zone 3: Readiness Overview + Events + War Council + Patch Notes + Warlord Hub + Orientation + Recruit */}
        {utilityCluster}
      </div>
    </header>
  );
}

export const AppHeaderBar = React.memo(AppHeaderBarInner) as typeof AppHeaderBarInner;
