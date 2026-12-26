import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Package,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wheat,
} from 'lucide-react';
import {
  GameSaveState,
  HorseInstance,
  StableFeedPriority,
  StableFeedStorageState,
  StableFeedType,
} from '../../types/game';
import { evaluateGukgiBenefits } from '../../systems/domestic/gukgiBenefitSystem';
import {
  HORSE_FEED_DEFS,
  HORSE_FEED_ORDER,
  getStableFeedStorageTotalUnits,
  normalizeStableFeedStorage,
} from '../../systems/domestic/stableFeedSystem';

interface StableFeedStoragePanelProps {
  day: number;
  gold: number;
  food: number;
  bagHayCount: number;
  horses: HorseInstance[];
  selectedHorse?: HorseInstance;
  storage?: StableFeedStorageState;
  gukgiBenefitLevels?: GameSaveState['gukgiBenefitLevels'];
  strategyTechLevels?: Record<string, number>;
  onDepositFeed?: (
    feedType: StableFeedType,
    qty: number,
    source: 'GOLD' | 'FOOD' | 'BAG_HAY'
  ) => string;
  onFeedFromStorage?: (targetHorseId?: string, preferredFeedType?: StableFeedType) => string;
  onUpdateSettings?: (
    patch: Partial<Pick<StableFeedStorageState, 'autoFeedEnabled' | 'autoFeedIntervalDays' | 'feedPriority'>>
  ) => void;
  onOpenGukgiBenefits?: () => void;
}

const PRIORITY_LABELS: Record<StableFeedPriority, string> = {
  HAY_FIRST: '건초 우선',
  OAT_FIRST: '귀리 우선',
  PREMIUM_FIRST: '특제 우선',
};

export const StableFeedStoragePanel: React.FC<StableFeedStoragePanelProps> = React.memo(({
  day,
  gold,
  food,
  bagHayCount,
  horses,
  selectedHorse,
  storage,
  gukgiBenefitLevels,
  strategyTechLevels,
  onDepositFeed,
  onFeedFromStorage,
  onUpdateSettings,
  onOpenGukgiBenefits,
}) => {
  const [feedback, setFeedback] = useState<string | null>(null);
  const st = useMemo(() => normalizeStableFeedStorage(storage, day), [storage, day]);
  const gukgi = useMemo(
    () => evaluateGukgiBenefits({ gukgiBenefitLevels, strategyTechLevels }),
    [gukgiBenefitLevels, strategyTechLevels]
  );
  const totalUnits = getStableFeedStorageTotalUnits(st);

  const rawPerCycle = horses.length;
  const reducedPerCycle =
    rawPerCycle <= 0
      ? 0
      : Math.max(1, Math.round(rawPerCycle * (1 - gukgi.horseFeedReducePct / 100)));
  const nextAutoDay = st.lastAutoFeedDay + st.autoFeedIntervalDays;
  const daysUntilAuto = Math.max(0, nextAutoDay - day);

  const getStockFor = (t: StableFeedType) =>
    t === 'OAT' ? st.oatStock : t === 'PREMIUM' ? st.premiumFodderStock : st.hayStock;

  return (
    <div
      data-testid="stable-feed-storage-panel"
      className={`rounded-xl border p-3 space-y-2.5 ${
        st.shortageAlert
          ? 'bg-gradient-to-b from-[#2B1914] to-[#170F0D] border-[#C95C42]/85'
          : 'bg-gradient-to-b from-[#1A211C] to-[#121614] border-[#4A6B53]/75'
      }`}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#233328] border border-[#5C9168] flex items-center justify-center text-[#86EFAC]">
            <Package className="w-4 h-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="text-xs @sm:text-sm font-extrabold text-[#ECFDF5]">
                마구간 사료 저장소 · 주기 자동 급여
              </h3>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono-num font-bold bg-[#142018] border border-[#3E6A4C] text-[#9EE8B5]">
                비축 총 {totalUnits}단위
              </span>
              {st.shortageAlert && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#4A1C16] border border-[#E06C58] text-[#FFB4A2]">
                  <AlertTriangle className="w-3 h-3" />
                  사료 부족 경고
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#A8C2AF]">
              군마 {horses.length}필 · 회당 필요{' '}
              <strong className="font-mono-num text-[#FDE68A]">{reducedPerCycle}</strong>
              {rawPerCycle > reducedPerCycle && (
                <span className="text-[#86EFAC]"> (원래 {rawPerCycle}, 국기 절감 -{rawPerCycle - reducedPerCycle})</span>
              )}{' '}
              · {st.autoFeedEnabled ? `다음 자동 급여: ${daysUntilAuto === 0 ? '다음 턴' : `${daysUntilAuto}일 후`} (Day ${nextAutoDay})` : '자동 급여 중지됨'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onUpdateSettings?.({ autoFeedEnabled: !st.autoFeedEnabled });
              setFeedback(!st.autoFeedEnabled ? '저장소 주기 자동 급여를 켰습니다.' : '저장소 자동 급여를 일시 중지했습니다.');
            }}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 ${
              st.autoFeedEnabled
                ? 'bg-[#1D4029] border-[#4CA97E] text-[#A7F3D0]'
                : 'bg-[#26201D] border-[#6E5648] text-[#CBB5A4]'
            }`}
          >
            <RefreshCw className="w-3 h-3" />
            자동급여 {st.autoFeedEnabled ? 'ON' : 'OFF'}
          </button>

          {onOpenGukgiBenefits && (
            <button
              type="button"
              onClick={onOpenGukgiBenefits}
              className="px-2.5 py-1 rounded-lg border border-[#A67C32] bg-[#2D2212] hover:brightness-110 text-[11px] font-bold text-[#FDE68A] cursor-pointer inline-flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" />
              국기 혜택
            </button>
          )}
        </div>
      </div>

      {/* Active Gukgi Horse Bonuses Strip */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2.5 py-1.5 rounded-lg bg-[#101613] border border-[#2F4637] text-[10.5px] font-mono-num">
        <span className="inline-flex items-center gap-1 text-[#7DD3FC] font-bold">
          <ShieldCheck className="w-3 h-3" />
          국기 마정 혜택:
        </span>
        <span className="text-[#93C5FD]">먹이 소모 -{gukgi.horseFeedReducePct}%</span>
        <span className="text-[#86EFAC]">사료 회복·EXP +{gukgi.horseNutritionPct}%</span>
        <span className="text-[#FDE68A]">
          자동급여 호감도 +{gukgi.horseAutoAffinityBonus} / EXP +{gukgi.horseAutoExpBonus}
        </span>
        <span className="text-[#C4B5FD]">배속 기병 전투 +{gukgi.horseCavalryCombatPct}%</span>
      </div>

      {/* 3 Feed Stock Cards */}
      <div className="grid grid-cols-1 @md:grid-cols-3 gap-2">
        {HORSE_FEED_ORDER.map((type) => {
          const def = HORSE_FEED_DEFS[type];
          const stock = getStockFor(type);
          const goldQty = type === 'HAY' ? 5 : type === 'OAT' ? 3 : 2;
          const foodQty = type === 'HAY' ? 3 : type === 'OAT' ? 2 : 1;
          const canBuyGold = gold >= def.goldCostPerUnit * goldQty;
          const canBuyFood = food >= def.foodCostPerUnit * foodQty;

          return (
            <div
              key={type}
              className="rounded-lg bg-[#141A17] border border-[#32473A] p-2.5 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold" style={{ color: def.color }}>
                    {def.name} <span className="text-[10px] opacity-70">({def.hanja})</span>
                  </span>
                  <span className="font-mono-num text-xs font-black text-[#FFF7ED] px-1.5 py-0.5 rounded bg-[#0E1310] border border-[#3B5243]">
                    {stock}개
                  </span>
                </div>
                <p className="text-[10px] text-[#9FB5A6] mt-0.5">
                  체력+{Math.round(def.staminaGain * (1 + gukgi.horseNutritionPct / 100))} · 컨디션+
                  {Math.round(def.moodGain * (1 + gukgi.horseNutritionPct / 100))} · EXP+
                  {Math.round(def.expGain * (1 + gukgi.horseNutritionPct / 100))} · ♥+{def.affinityGain}
                </p>
              </div>

              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  disabled={!canBuyGold || !onDepositFeed}
                  onClick={() => {
                    if (onDepositFeed) setFeedback(onDepositFeed(type, goldQty, 'GOLD'));
                  }}
                  className={`flex-1 py-1 px-1.5 rounded text-[10px] font-bold whitespace-nowrap ${
                    canBuyGold && onDepositFeed
                      ? 'bg-[#2C2415] border border-[#B0893D] text-[#FDE68A] hover:brightness-110 cursor-pointer'
                      : 'bg-[#1D2220] border border-[#2C3330] text-[#5C6660] cursor-not-allowed'
                  }`}
                >
                  +{goldQty} ({def.goldCostPerUnit * goldQty}냥)
                </button>
                <button
                  type="button"
                  disabled={!canBuyFood || !onDepositFeed}
                  onClick={() => {
                    if (onDepositFeed) setFeedback(onDepositFeed(type, foodQty, 'FOOD'));
                  }}
                  className={`flex-1 py-1 px-1.5 rounded text-[10px] font-bold whitespace-nowrap inline-flex items-center justify-center gap-0.5 ${
                    canBuyFood && onDepositFeed
                      ? 'bg-[#172B21] border border-[#448A63] text-[#A7F3D0] hover:brightness-110 cursor-pointer'
                      : 'bg-[#1D2220] border border-[#2C3330] text-[#5C6660] cursor-not-allowed'
                  }`}
                >
                  <Wheat className="w-2.5 h-2.5" />
                  +{foodQty} (군량{def.foodCostPerUnit * foodQty})
                </button>
                {type === 'HAY' && (
                  <button
                    type="button"
                    disabled={bagHayCount <= 0 || !onDepositFeed}
                    onClick={() => {
                      if (onDepositFeed) {
                        const qty = Math.min(5, bagHayCount);
                        setFeedback(onDepositFeed('HAY', qty, 'BAG_HAY'));
                      }
                    }}
                    className={`w-full py-1 px-1.5 rounded text-[10px] font-bold ${
                      bagHayCount > 0 && onDepositFeed
                        ? 'bg-[#192833] border border-[#3E7699] text-[#BAE6FD] hover:brightness-110 cursor-pointer'
                        : 'bg-[#1D2220] border border-[#2C3330] text-[#5C6660] cursor-not-allowed'
                    }`}
                  >
                    보유 건초 입고 ({bagHayCount}개 보유)
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#2D4033]">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1 text-[#A8C2AF]">
            <Clock className="w-3 h-3" />
            주기:
          </span>
          {([1, 2, 3] as const).map((interval) => (
            <button
              key={interval}
              type="button"
              onClick={() => onUpdateSettings?.({ autoFeedIntervalDays: interval })}
              className={`px-2 py-0.5 rounded border text-[10.5px] font-bold cursor-pointer ${
                st.autoFeedIntervalDays === interval
                  ? 'bg-[#2C4B36] border-[#6EE7B7] text-[#ECFDF5]'
                  : 'bg-[#141A17] border-[#32473A] text-[#9FB5A6]'
              }`}
            >
              {interval}일
            </button>
          ))}
          <span className="text-[#A8C2AF] ml-1">우선:</span>
          {(['HAY_FIRST', 'OAT_FIRST', 'PREMIUM_FIRST'] as StableFeedPriority[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onUpdateSettings?.({ feedPriority: p })}
              className={`px-2 py-0.5 rounded border text-[10.5px] font-bold cursor-pointer ${
                st.feedPriority === p
                  ? 'bg-[#3A2E19] border-[#E6BE68] text-[#FEF3C7]'
                  : 'bg-[#141A17] border-[#32473A] text-[#9FB5A6]'
              }`}
            >
              {PRIORITY_LABELS[p]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {selectedHorse && (
            <button
              type="button"
              disabled={!onFeedFromStorage || totalUnits <= 0}
              onClick={() => {
                if (onFeedFromStorage) setFeedback(onFeedFromStorage(selectedHorse.id));
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                onFeedFromStorage && totalUnits > 0
                  ? 'bg-[#1F3A2A] border border-[#52A879] text-[#D1FAE5] hover:brightness-110 cursor-pointer'
                  : 'bg-[#1D2220] border border-[#2E3532] text-[#5C6660] cursor-not-allowed'
              }`}
            >
              [{selectedHorse.name}] 급여
            </button>
          )}
          <button
            type="button"
            disabled={!onFeedFromStorage || horses.length === 0 || totalUnits <= 0}
            onClick={() => {
              if (onFeedFromStorage) setFeedback(onFeedFromStorage(undefined));
            }}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
              onFeedFromStorage && horses.length > 0 && totalUnits > 0
                ? 'bg-gradient-to-r from-[#2E6B47] to-[#3B8F63] text-white hover:brightness-110 cursor-pointer shadow'
                : 'bg-[#1D2220] border border-[#2E3532] text-[#5C6660] cursor-not-allowed'
            }`}
          >
            저장소 → 전군 일괄 급여
          </button>
        </div>
      </div>

      {(feedback || st.lastFeedLog) && (
        <div className="text-[10.5px] text-[#C8E4D0] bg-[#101612] border border-[#2C3F32] rounded px-2.5 py-1 flex flex-wrap items-center justify-between gap-2">
          <span>{feedback ?? st.lastFeedLog}</span>
          <span className="font-mono-num text-[#8CA694]">누적 자동·수동 급여 {st.totalFeedsSupplied}회</span>
        </div>
      )}
    </div>
  );
});
StableFeedStoragePanel.displayName = 'StableFeedStoragePanel';
