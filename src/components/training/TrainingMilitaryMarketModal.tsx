import React, { useMemo, useState } from 'react';
import {
  Award,
  Coins,
  HelpCircle,
  Package,
  RefreshCw,
  ScrollText,
  ShieldPlus,
  Sparkles,
  Store,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  HERO_TEMPLATES,
  SUPPLY_ART,
} from '../../data/gameData';
import {
  HERO_STAT_SHOP_ITEMS,
  MAX_TRAINING_CONSCRIPT_COUNT,
  RPG_TRAIT_DEFS,
  TRAINING_CONSCRIPT_HP_PER_USE,
  TRAINING_MARKET_BOXES,
  TRAINING_MARKET_EXCHANGES,
  TRAINING_SUPPLIES,
  TrainingMarketBoxDef,
  TrainingMarketBoxId,
  TrainingMarketExchangeId,
  TrainingMarketPurchaseOutcome,
  getHeroStatShopCost,
  getRpgTraitUpgradeCost,
} from '../../data/trainingOverhaulData';
import {
  HeroInstance,
  HeroStatShopKey,
  RpgTraitId,
  TrainingGlobalUnlocks,
  TrainingSupplyId,
} from '../../types/game';
import { HeroPortrait } from '../HeroPortrait';
import { SmartImg } from '../SmartImg';

type MarketRightTab = 'BOXES' | 'STATS_TRAITS' | 'EXCHANGE';

interface TrainingMilitaryMarketModalProps {
  roster: Record<string, HeroInstance>;
  selectedHeroId: string;
  gold: number;
  fame: number;
  trainingTokens: number;
  formationFragments: number;
  rpgTraitLevels: Partial<Record<RpgTraitId, number>>;
  heroStatShopLevels: Partial<Record<HeroStatShopKey, number>>;
  trainingSupplies: Partial<Record<TrainingSupplyId, number>>;
  activeTrainingSupplyId: TrainingSupplyId | null;
  trainingGlobalUnlocks?: TrainingGlobalUnlocks;
  onSelectHero?: (heroId: string) => void;
  onBuyMarketBox?: (
    boxId: TrainingMarketBoxId,
    targetHeroId?: string
  ) => TrainingMarketPurchaseOutcome;
  onExchangeCurrency?: (
    exchangeId: TrainingMarketExchangeId
  ) => { ok: boolean; message: string };
  onUpgradeRpgTrait: (traitId: RpgTraitId) => { ok: boolean; message: string };
  onBuyHeroStatShopItem: (key: HeroStatShopKey) => { ok: boolean; message: string };
  onBuyTrainingSupply: (supplyId: TrainingSupplyId) => { ok: boolean; message: string };
  onSelectTrainingSupply: (supplyId: TrainingSupplyId | null) => void;
  onJumpToSubTab?: (subTab: 'FORMATIONS' | 'ORB_SHOP' | 'RPG_TRAITS' | 'SKILLS') => void;
  onFeedback?: (message: string) => void;
  onClose: () => void;
}

const BOX_ART_STYLE: Record<
  TrainingMarketBoxDef['artType'],
  {
    frameBg: string;
    frameBorder: string;
    imgSrc: string;
    badgeColor: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  BLUE_CHEST: {
    frameBg: 'linear-gradient(180deg, #21375B 0%, #101A2C 100%)',
    frameBorder: '#6BA4E8',
    imgSrc: SUPPLY_ART.book,
    badgeColor: '#93C5FD',
    Icon: Package,
  },
  RED_CHEST: {
    frameBg: 'linear-gradient(180deg, #641D1B 0%, #2C0D0C 100%)',
    frameBorder: '#E59A4B',
    imgSrc: SUPPLY_ART.scroll,
    badgeColor: '#FDE047',
    Icon: Sparkles,
  },
  CONSCRIPT: {
    frameBg: 'linear-gradient(180deg, #273746 0%, #141C24 100%)',
    frameBorder: '#7DD3FC',
    imgSrc: SUPPLY_ART.jadeSeal,
    badgeColor: '#7BE3B0',
    Icon: ShieldPlus,
  },
  REINFORCE: {
    frameBg: 'linear-gradient(180deg, #523D1B 0%, #281D0B 100%)',
    frameBorder: '#F5C469',
    imgSrc: SUPPLY_ART.supply,
    badgeColor: '#FFE099',
    Icon: Award,
  },
};

export const TrainingMilitaryMarketModal: React.FC<TrainingMilitaryMarketModalProps> = ({
  roster,
  selectedHeroId,
  gold,
  fame,
  trainingTokens,
  formationFragments,
  rpgTraitLevels,
  heroStatShopLevels,
  trainingSupplies,
  activeTrainingSupplyId,
  onSelectHero,
  onBuyMarketBox,
  onExchangeCurrency,
  onUpgradeRpgTrait,
  onBuyHeroStatShopItem,
  onBuyTrainingSupply,
  onSelectTrainingSupply,
  onJumpToSubTab,
  onFeedback,
  onClose,
}) => {
  const heroes = useMemo(() => Object.values(roster), [roster]);
  const [rightTab, setRightTab] = useState<MarketRightTab>('BOXES');
  const [targetHeroId, setTargetHeroId] = useState<string>(
    () => roster[selectedHeroId]?.id ?? heroes[0]?.id ?? ''
  );
  const [showHelp, setShowHelp] = useState(false);
  const [lastOutcome, setLastOutcome] = useState<{
    ok: boolean;
    message: string;
    title?: string;
    detail?: string;
  } | null>(null);

  const activeTargetHero = roster[targetHeroId] ?? heroes[0] ?? null;
  const activeTargetConscript = Math.min(
    MAX_TRAINING_CONSCRIPT_COUNT,
    Math.max(0, Math.floor(activeTargetHero?.trainingTroopBoostCount ?? 0))
  );

  const handleBuyBox = (box: TrainingMarketBoxDef) => {
    if (!onBuyMarketBox) {
      const msg = '군사 시장 구매 핸들러가 연결되지 않았습니다.';
      setLastOutcome({ ok: false, message: msg });
      onFeedback?.(msg);
      return;
    }
    const res = onBuyMarketBox(box.id, box.requiresHero ? activeTargetHero?.id : undefined);
    setLastOutcome({
      ok: res.ok,
      message: res.message,
      title: res.rewardTitle,
      detail: res.rewardDetail,
    });
    onFeedback?.(res.message);
  };

  const handleExchange = (exchangeId: TrainingMarketExchangeId) => {
    if (!onExchangeCurrency) return;
    const res = onExchangeCurrency(exchangeId);
    setLastOutcome({ ok: res.ok, message: res.message });
    onFeedback?.(res.message);
  };

  const supplyList = useMemo(
    () => Object.values(TRAINING_SUPPLIES),
    []
  );

  return (
    <div
      data-testid="training-military-market-backdrop"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-1.5 sm:p-4 backdrop-blur-[2px]"
    >
      <div
        data-testid="training-military-market-modal"
        onClick={(e) => e.stopPropagation()}
        className="@container w-full max-w-5xl max-h-[92vh] flex flex-col rounded-xl bg-gradient-to-b from-[#3A2C21] via-[#2C2017] to-[#1D150F] border-2 border-[#8D6E45] shadow-[0_24px_68px_rgba(0,0,0,0.88)] overflow-hidden text-[#F5E7CE]"
      >
        {/* Top Wooden Header Bar: 군사 시장 ? X */}
        <div className="shrink-0 relative flex items-center justify-between px-3 py-2 sm:px-5 sm:py-2.5 bg-gradient-to-r from-[#281D15] via-[#453323] to-[#281D15] border-b border-[#8C6A3D]">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#DFCAA2]">
            <Store className="w-4 h-4 text-[#F5C469]" />
            <span className="hidden sm:inline">연무장 군수 보급</span>
          </div>

          <div className="flex items-center gap-1.5">
            <h2 className="text-base sm:text-xl font-extrabold tracking-wide text-[#FFE7B3] font-display">
              군사 시장
            </h2>
            <button
              type="button"
              data-testid="military-market-help-btn"
              onClick={() => setShowHelp((v) => !v)}
              aria-label="군사 시장 도움말"
              className="w-6 h-6 rounded-full bg-[#3A2B1D] hover:bg-[#533D29] border border-[#9E7B48] flex items-center justify-center text-[#FFE099] cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            data-testid="military-market-close-btn"
            onClick={onClose}
            aria-label="군사 시장 닫기"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#D7BE94] hover:text-white hover:bg-[#493524] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Help Popover Banner */}
        {showHelp && (
          <div className="shrink-0 px-4 py-2.5 bg-[#221810] border-b border-[#7B5D38] text-xs text-[#E7D8BE] leading-relaxed space-y-1">
            <p>
              • <strong className="text-[#FFE099]">상자 구매:</strong> 연무 증표를 소모해 경험치서·진형서·능력치서·연무 비전 스킬 비서를 즉시 획득합니다.
            </p>
            <p>
              • <strong className="text-[#7BE3B0]">징집령:</strong> 지정한 무장의 연무장 최대 병력(사병)을 영구 +1,000 증가시킵니다 (장수당 최대 6회, 최대 +6,000).
            </p>
            <p>
              • <strong className="text-[#93C5FD]">특성·능력·교환:</strong> 우측 탭에서 전군 특성, 전 장수 영구 능력치 교범, 은화·위명 증표 교환을 바로 이용할 수 있습니다.
            </p>
          </div>
        )}

        {/* Currency Row (IMG_8847 top strip) */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#231912] border-b border-[#5B442A]">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs sm:text-sm font-mono-num tabular-nums">
            <span
              data-testid="market-currency-tokens"
              className="inline-flex items-center gap-1.5 font-black text-[#FFE099]"
            >
              <ScrollText className="w-4 h-4 text-[#D4A853]" />
              <span>연무 증표 {trainingTokens.toLocaleString()}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-bold text-[#7BE3B0]">
              <Coins className="w-4 h-4 text-[#5ED098]" />
              <span>은화 {gold.toLocaleString()}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-bold text-[#FCA5A5]">
              <Award className="w-4 h-4 text-[#F87171]" />
              <span>위명 {fame.toLocaleString()}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-bold text-[#93C5FD]">
              <Sparkles className="w-4 h-4 text-[#60A5FA]" />
              <span>진형 조각 {formationFragments.toLocaleString()}</span>
            </span>
          </div>

          {lastOutcome && (
            <div
              data-testid="military-market-feedback"
              className={`px-2.5 py-1 rounded border text-xs font-bold ${
                lastOutcome.ok
                  ? 'bg-[#173022] border-[#5ED098]/80 text-[#D1FAE5]'
                  : 'bg-[#3C1B1A] border-[#F87171]/80 text-[#FECACA]'
              }`}
            >
              {lastOutcome.title ? `${lastOutcome.title} — ${lastOutcome.message}` : lastOutcome.message}
            </div>
          )}
        </div>

        {/* Main Split Body: Left Content + Right 3 Category Tabs */}
        <div className="flex-1 min-h-0 flex flex-col @xl:flex-row overflow-hidden">
          {/* Left Main Area */}
          <div className="flex-1 min-w-0 overflow-y-auto p-3 sm:p-4 space-y-3">
            {rightTab === 'BOXES' && (
              <>
                {/* 징집령 대상 무장 선택 바 */}
                <div className="rounded-xl bg-[#1D150F]/90 border border-[#6E5333] p-2.5 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-[#FFE6B0] inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#7BE3B0]" />
                      <span>징집령 적용 대상 무장 (장수당 최대 {MAX_TRAINING_CONSCRIPT_COUNT}회 · 회당 사병 +{TRAINING_CONSCRIPT_HP_PER_USE.toLocaleString()})</span>
                    </span>
                    {activeTargetHero && (
                      <span className="font-mono-num font-bold text-[#7BE3B0]">
                        {HERO_TEMPLATES[activeTargetHero.id]?.name ?? activeTargetHero.id}: {activeTargetConscript}/{MAX_TRAINING_CONSCRIPT_COUNT}회 (+{(activeTargetConscript * TRAINING_CONSCRIPT_HP_PER_USE).toLocaleString()} 병력)
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {heroes.map((h) => {
                      const tpl = HERO_TEMPLATES[h.id];
                      if (!tpl) return null;
                      const isTarget = activeTargetHero?.id === h.id;
                      const cnt = Math.min(
                        MAX_TRAINING_CONSCRIPT_COUNT,
                        Math.max(0, Math.floor(h.trainingTroopBoostCount ?? 0))
                      );
                      return (
                        <button
                          key={h.id}
                          type="button"
                          data-testid={`market-conscript-hero-${h.id}`}
                          onClick={() => {
                            setTargetHeroId(h.id);
                            onSelectHero?.(h.id);
                          }}
                          className={`shrink-0 flex items-center gap-1.5 px-2 py-1 rounded-lg border text-left cursor-pointer transition-all ${
                            isTarget
                              ? 'bg-[#3A2918] border-[#F5C469] text-[#FFF3D8] shadow'
                              : 'bg-[#17110C] border-[#4A3825] text-[#C8B28E] hover:border-[#8E6A3D]'
                          }`}
                        >
                          <HeroPortrait
                            src={tpl.portraitUrl}
                            name={tpl.name}
                            element={tpl.element}
                            promotionTier={h.promotionTier}
                            size="xs"
                          />
                          <div className="leading-tight">
                            <div className="text-[11px] font-extrabold whitespace-nowrap">{tpl.name}</div>
                            <div className={`text-[10px] font-mono-num ${cnt >= MAX_TRAINING_CONSCRIPT_COUNT ? 'text-[#F5B041]' : 'text-[#7BE3B0]'}`}>
                              징집 {cnt}/{MAX_TRAINING_CONSCRIPT_COUNT}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3x3 Box / Order Grid (IMG_8847) */}
                <div className="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-3 gap-2.5">
                  {TRAINING_MARKET_BOXES.map((box) => {
                    const art = BOX_ART_STYLE[box.artType];
                    const ArtIcon = art.Icon;
                    const canAfford = trainingTokens >= box.costTokens;
                    const conscriptMaxed =
                      box.id === 'order_conscript' &&
                      activeTargetConscript >= MAX_TRAINING_CONSCRIPT_COUNT;
                    const disabled = !canAfford || conscriptMaxed;

                    return (
                      <button
                        key={box.id}
                        type="button"
                        data-testid={`military-market-box-${box.id}`}
                        disabled={disabled}
                        onClick={() => handleBuyBox(box)}
                        title={box.detailHint}
                        className={`group relative text-left rounded-lg border p-2.5 flex items-center gap-2.5 transition-all ${
                          disabled
                            ? 'bg-gradient-to-b from-[#3A2E22]/65 to-[#241B13]/85 border-[#5B4834]/75 opacity-75 cursor-not-allowed'
                            : 'bg-gradient-to-b from-[#6B5438]/85 via-[#513E27]/90 to-[#312416]/95 hover:brightness-110 border-[#B89054] hover:border-[#FFE18C] shadow-md cursor-pointer'
                        }`}
                      >
                        {/* Left Icon Box with Price Overlay */}
                        <div
                          className="relative w-16 h-16 rounded-lg border-2 shrink-0 overflow-hidden shadow-inner flex items-center justify-center"
                          style={{
                            background: art.frameBg,
                            borderColor: art.frameBorder,
                          }}
                        >
                          <SmartImg
                            src={art.imgSrc}
                            alt={box.name}
                            className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                          <ArtIcon className="w-5 h-5 text-[#FFE6B0] drop-shadow absolute top-1.5 right-1.5" />
                          <div className="absolute bottom-0.5 inset-x-1 flex items-center justify-between font-mono-num tabular-nums">
                            <ScrollText className="w-3 h-3 text-[#FFE099]" />
                            <span
                              className={`text-xs font-black drop-shadow ${
                                canAfford ? 'text-[#FFE9A6]' : 'text-[#FCA5A5]'
                              }`}
                            >
                              {box.costTokens}
                            </span>
                          </div>
                        </div>

                        {/* Right Title & Description */}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs sm:text-sm font-extrabold text-[#FFF3DC] truncate">
                              {box.name}
                            </span>
                            {box.id === 'order_conscript' && (
                              <span className="text-[10px] font-mono-num font-bold text-[#7BE3B0] shrink-0">
                                {activeTargetConscript}/{MAX_TRAINING_CONSCRIPT_COUNT}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#E6D4B5] leading-snug line-clamp-3">
                            {box.id === 'order_conscript' && activeTargetHero
                              ? `${HERO_TEMPLATES[activeTargetHero.id]?.name ?? activeTargetHero.id} 최대 병력 +1,000 상승 (${activeTargetConscript}/${MAX_TRAINING_CONSCRIPT_COUNT}회)`
                              : box.summary}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {rightTab === 'STATS_TRAITS' && (
              <div className="space-y-4">
                {/* Quick Jump Links to 진형 / 스킬 / 보주 */}
                {onJumpToSubTab && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#1D150F] border border-[#6E5333] px-3 py-2 text-xs">
                    <span className="font-bold text-[#DFCAA2]">
                      세부 연무 전수·보주 각인 바로가기
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToSubTab('FORMATIONS');
                        }}
                        className="px-2.5 py-1 rounded bg-[#3A2918] hover:bg-[#523A22] border border-[#C89B4F] text-[#FFE099] font-bold cursor-pointer"
                      >
                        진형·병기
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToSubTab('SKILLS');
                        }}
                        className="px-2.5 py-1 rounded bg-[#3A2918] hover:bg-[#523A22] border border-[#C89B4F] text-[#FFE099] font-bold cursor-pointer"
                      >
                        비전 스킬 서고
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToSubTab('ORB_SHOP');
                        }}
                        className="px-2.5 py-1 rounded bg-[#3A2918] hover:bg-[#523A22] border border-[#C89B4F] text-[#FFE099] font-bold cursor-pointer"
                      >
                        성혼 보주 각인
                      </button>
                    </div>
                  </div>
                )}

                {/* 전군 RPG 특성 (연무 증표 구매) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#FFE6B0]">
                    <span className="inline-flex items-center gap-1.5">
                      <Swords className="w-3.5 h-3.5 text-[#7BE3B0]" />
                      <span>전군 연무 특성 강화 (연무 증표 구매)</span>
                    </span>
                    <span className="text-[11px] font-mono-num text-[#7BE3B0]">
                      보유 증표 {trainingTokens.toLocaleString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                    {RPG_TRAIT_DEFS.map((trait) => {
                      const curLv = rpgTraitLevels[trait.id] ?? 0;
                      const nextCost = getRpgTraitUpgradeCost(trait.id, curLv);
                      const isMax = nextCost === null;
                      const canBuy = !isMax && trainingTokens >= nextCost;
                      return (
                        <div
                          key={trait.id}
                          className="rounded-lg bg-[#221810] border border-[#6E5333] p-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold text-[#FFF3DC] flex items-center gap-1.5">
                              <span>{trait.name}</span>
                              <span className="text-[10px] font-mono-num text-[#7BE3B0]">
                                Lv.{curLv}/{trait.maxLevel}
                              </span>
                            </div>
                            <div className="text-[10.5px] text-[#C8B28E] truncate">
                              레벨당 +{trait.perLevelBonus}{trait.unitSuffix} · {trait.description}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!canBuy}
                            onClick={() => {
                              const res = onUpgradeRpgTrait(trait.id);
                              setLastOutcome({ ok: res.ok, message: res.message });
                              onFeedback?.(res.message);
                            }}
                            className={`px-2.5 py-1.5 rounded text-[11px] font-extrabold whitespace-nowrap shrink-0 ${
                              isMax
                                ? 'bg-[#1D3425] text-[#86EFAC] cursor-default'
                                : canBuy
                                ? 'bg-gradient-to-b from-[#DFB45C] to-[#AE7E2B] text-[#181108] hover:brightness-110 cursor-pointer'
                                : 'bg-[#2C2117] text-[#7D6C56] cursor-not-allowed'
                            }`}
                          >
                            {isMax ? 'MAX' : `증표 ${nextCost}`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 전 장수 영구 능력치 교범 (은화 + 위명 구매) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#FFE6B0]">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#F5C469]" />
                      <span>능력치 교범 상점 (은화 · 위명 영구 구매)</span>
                    </span>
                    <span className="text-[11px] font-mono-num text-[#DFCAA2]">
                      은화 {gold.toLocaleString()} · 위명 {fame.toLocaleString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                    {HERO_STAT_SHOP_ITEMS.map((item) => {
                      const curLv = heroStatShopLevels[item.key] ?? 0;
                      const cost = getHeroStatShopCost(item.key, curLv);
                      const isMax = cost === null;
                      const canBuy = !isMax && gold >= cost.gold && fame >= cost.fame;
                      return (
                        <div
                          key={item.key}
                          className="rounded-lg bg-[#221810] border border-[#6E5333] p-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold text-[#FFF3DC] flex items-center gap-1.5">
                              <span>{item.name}</span>
                              <span className="text-[10px] font-mono-num text-[#FFE099]">
                                Lv.{curLv}/{item.maxLevel}
                              </span>
                            </div>
                            <div className="text-[10.5px] text-[#C8B28E] truncate">
                              {item.perLevelLabel} (누적 +{curLv * item.perLevelAmount})
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!canBuy}
                            onClick={() => {
                              const res = onBuyHeroStatShopItem(item.key);
                              setLastOutcome({ ok: res.ok, message: res.message });
                              onFeedback?.(res.message);
                            }}
                            className={`px-2.5 py-1.5 rounded text-[11px] font-extrabold whitespace-nowrap shrink-0 ${
                              isMax
                                ? 'bg-[#1D3425] text-[#86EFAC] cursor-default'
                                : canBuy
                                ? 'bg-gradient-to-b from-[#3E8F64] to-[#21593A] text-white hover:brightness-110 cursor-pointer'
                                : 'bg-[#2C2117] text-[#7D6C56] cursor-not-allowed'
                            }`}
                          >
                            {isMax ? 'MAX' : `${cost.gold}은·${cost.fame}위명`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 연무 군수 보급품 */}
                <div className="space-y-2">
                  <div className="text-xs font-extrabold text-[#FFE6B0]">
                    연무 군수 보급품 (출정 시 1종 장착)
                  </div>
                  <div className="grid grid-cols-1 @md:grid-cols-2 gap-2">
                    {supplyList.map((sup) => {
                      const owned = trainingSupplies[sup.id] ?? 0;
                      const isActive = activeTrainingSupplyId === sup.id;
                      const canBuy = gold >= sup.goldCost && trainingTokens >= sup.tokenCost;
                      return (
                        <div
                          key={sup.id}
                          className="rounded-lg bg-[#221810] border border-[#6E5333] p-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold text-[#FFF3DC]">
                              {sup.name} <span className="text-[#7BE3B0]">(보유 {owned})</span>
                            </div>
                            <div className="text-[10.5px] text-[#C8B28E] truncate">
                              {sup.description}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {owned > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  onSelectTrainingSupply(isActive ? null : sup.id)
                                }
                                className={`px-2 py-1 rounded text-[10.5px] font-bold cursor-pointer ${
                                  isActive
                                    ? 'bg-[#2E7D5B] text-white'
                                    : 'bg-[#3A2918] text-[#FFE099]'
                                }`}
                              >
                                {isActive ? '장착 중' : '장착'}
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => {
                                const res = onBuyTrainingSupply(sup.id);
                                setLastOutcome({ ok: res.ok, message: res.message });
                                onFeedback?.(res.message);
                              }}
                              className={`px-2 py-1 rounded text-[10.5px] font-bold ${
                                canBuy
                                  ? 'bg-[#6E5028] hover:bg-[#8A6533] text-[#FFF0CE] cursor-pointer'
                                  : 'bg-[#2C2117] text-[#7D6C56] cursor-not-allowed'
                              }`}
                            >
                              {sup.goldCost}은·{sup.tokenCost}표
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {rightTab === 'EXCHANGE' && (
              <div className="space-y-3">
                <div className="rounded-xl bg-[#1D150F] border border-[#6E5333] p-3 text-xs text-[#DFCAA2]">
                  보유한 은화·위명을 연무 증표로 전환하거나, 남는 연무 증표를 진형 조각으로 교환할 수 있습니다.
                </div>
                <div className="grid grid-cols-1 @md:grid-cols-3 gap-2.5">
                  {TRAINING_MARKET_EXCHANGES.map((ex) => {
                    const canAfford =
                      (!ex.goldCost || gold >= ex.goldCost) &&
                      (!ex.fameCost || fame >= ex.fameCost) &&
                      (!ex.tokenCost || trainingTokens >= ex.tokenCost);
                    return (
                      <div
                        key={ex.id}
                        className="rounded-xl bg-gradient-to-b from-[#493723] to-[#2B2015] border border-[#A6804A] p-3.5 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <div className="text-sm font-extrabold text-[#FFF3DC] flex items-center gap-1.5">
                            <RefreshCw className="w-4 h-4 text-[#F5C469]" />
                            <span>{ex.title}</span>
                          </div>
                          <div className="text-xs text-[#DFCAA2] font-mono-num">
                            소모: <strong className="text-[#FCA5A5]">{ex.giveLabel}</strong>
                          </div>
                          <div className="text-xs text-[#DFCAA2] font-mono-num">
                            획득: <strong className="text-[#7BE3B0]">{ex.getLabel}</strong>
                          </div>
                        </div>
                        <button
                          type="button"
                          data-testid={`military-market-exchange-${ex.id}`}
                          disabled={!canAfford}
                          onClick={() => handleExchange(ex.id)}
                          className={`w-full py-2 rounded-lg font-extrabold text-xs ${
                            canAfford
                              ? 'bg-gradient-to-b from-[#E3B75E] to-[#AE7E2B] text-[#181108] hover:brightness-110 cursor-pointer shadow'
                              : 'bg-[#2C2117] text-[#7D6C56] cursor-not-allowed'
                          }`}
                        >
                          교환하기
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Vertical Wooden Category Buttons (IMG_8847) */}
          <div className="shrink-0 @xl:w-44 bg-[#221912] border-t @xl:border-t-0 @xl:border-l border-[#5B442A] p-2.5 flex @xl:flex-col gap-2 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'BOXES', label: '육성 상자 시장', testId: 'market-tab-boxes' },
                { id: 'STATS_TRAITS', label: '특성·능력 상점', testId: 'market-tab-stats' },
                { id: 'EXCHANGE', label: '증표·조각 교환', testId: 'market-tab-exchange' },
              ] as const
            ).map((tab) => {
              const active = rightTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={tab.testId}
                  onClick={() => setRightTab(tab.id)}
                  className={`px-3 py-2.5 rounded-lg border text-xs sm:text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                    active
                      ? 'bg-gradient-to-b from-[#6B5434] to-[#4A3820] border-[#F2C96B] text-[#FFF4D6] shadow-md'
                      : 'bg-[#2E2218] border-[#6E5333] text-[#C8B28E] hover:text-[#FFE9C2] hover:border-[#A6804A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Notice Bar (IMG_8847 footer strip) */}
        <div className="shrink-0 px-4 py-2.5 bg-[#1B140E] border-t border-[#5B442A] text-[11px] sm:text-xs text-[#D7C3A3] flex flex-wrap items-center justify-between gap-2">
          <span>
            보물상자는 구매 후 자동으로 열리고, 획득한 경험치서·진형서·능력치서·스킬 비서는 연무 서고에 즉시 반영됩니다.
          </span>
          <span className="font-mono-num text-[#FFE099] font-bold">
            징집령 장수당 최대 {MAX_TRAINING_CONSCRIPT_COUNT}회 (+{(MAX_TRAINING_CONSCRIPT_COUNT * TRAINING_CONSCRIPT_HP_PER_USE).toLocaleString()} 사병)
          </span>
        </div>
      </div>
    </div>
  );
};
