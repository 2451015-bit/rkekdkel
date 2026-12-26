import React, { useMemo, useState } from 'react';
import {
  Bot,
  Calculator,
  Coins,
  Minus,
  Scale,
  ScrollText,
  ShoppingBag,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Trophy,
  UserX,
  UtensilsCrossed,
  Wheat,
} from 'lucide-react';
import {
  CARAVAN_MARKET_TRENDS,
  RIVAL_AI_CARAVANS,
} from '../../data/citadelFutureSystemsData';
import {
  CaravanGuildState,
  GameSaveState,
  NationalTaxRateTier,
} from '../../types/game';
import {
  CARAVAN_SUPPLY_PACKS,
  DISH_RATION_DEFS,
  computeEffectiveDishRationValue,
  computeTroopProportionalTax,
  normalizeCaravanGuildState,
} from '../../systems/domestic/caravanTaxSystem';
import { evaluateGukgiBenefits } from '../../systems/domestic/gukgiBenefitSystem';
import { TAX_RATE_DEFS, TAX_RATE_ORDER } from '../../systems/domestic/taxationSystem';
import { CHISO_MATERIALS } from '../../systems/domestic/chisoIndustrySystem';

type CaravanSubTab = 'TAX' | 'RATIONS' | 'SHOP' | 'RIVALS';

interface CaravanRivalryPreviewPanelProps {
  save?: GameSaveState;
  onSettleTax?: (mode: 'FULL' | 'PREPAY' | 'DEFER', daysOverride?: number) => string;
  onConvertDishToRation?: (itemId: string, qty: number) => string;
  onBuyCaravanSupply?: (packId: string) => string;
  onUpdateCaravanSettings?: (
    patch: Partial<Pick<CaravanGuildState, 'autoSettleOnDay' | 'settlementCycleDays'>>
  ) => void;
  onChangeTaxRateTier?: (tier: NationalTaxRateTier) => void;
  onChisoMaterialAction?: (
    materialId: string,
    action: 'TO_RATION' | 'TO_FEED' | 'SELL_GOLD' | 'TRIBUTE_FAME' | 'PLACE_FURNISHING',
    qty?: number
  ) => string;
  onOpenGukgiBenefits?: () => void;
}

export const CaravanRivalryPreviewPanel: React.FC<CaravanRivalryPreviewPanelProps> = React.memo(({
  save,
  onSettleTax,
  onConvertDishToRation,
  onBuyCaravanSupply,
  onUpdateCaravanSettings,
  onChangeTaxRateTier,
  onChisoMaterialAction,
  onOpenGukgiBenefits,
}) => {
  const [subTab, setSubTab] = useState<CaravanSubTab>('TAX');
  const [selectedRivalId, setSelectedRivalId] = useState<string>(RIVAL_AI_CARAVANS[0].id);
  const [feedback, setFeedback] = useState<string | null>(null);

  // 추후 계산 시뮬레이터 상태
  const liveTax = useMemo(
    () => (save ? computeTroopProportionalTax(save) : null),
    [
      save?.day,
      save?.taxRateTier,
      save?.nationalPolicyId,
      save?.nationalMilitary,
      save?.horses,
      save?.caravanGuild,
      save?.gukgiBenefitLevels,
      save?.strategyTechLevels,
      save?.roster,
      save?.monarchHeroId,
      save?.chancellorHeroId,
      save?.conqueredProvinceIds,
      save?.castleStates,
    ]
  );
  const [simTroops, setSimTroops] = useState<number>(liveTax?.activeTroops ?? 2000);
  const [simHorses, setSimHorses] = useState<number>(liveTax?.horseCount ?? 2);
  const [simDays, setSimDays] = useState<number>(7);
  const [simTaxTier, setSimTaxTier] = useState<NationalTaxRateTier>(
    save?.taxRateTier ?? 'NORMAL'
  );

  const simTax = useMemo(
    () =>
      save
        ? computeTroopProportionalTax(save, {
            activeTroops: simTroops,
            horseCount: simHorses,
            taxRateTier: simTaxTier,
            cycleDays: simDays,
          })
        : null,
    [save, simTroops, simHorses, simTaxTier, simDays]
  );

  const guild = useMemo(
    () => (save ? normalizeCaravanGuildState(save.caravanGuild, save.day) : null),
    [save]
  );
  const gukgi = useMemo(
    () => (save ? evaluateGukgiBenefits(save) : null),
    [save]
  );

  const selectedGuild = useMemo(
    () => RIVAL_AI_CARAVANS.find((g) => g.id === selectedRivalId) ?? RIVAL_AI_CARAVANS[0],
    [selectedRivalId]
  );

  const chisoCookingDishes = useMemo(
    () => CHISO_MATERIALS.filter((m) => m.source === 'COOKING' && m.rationValue),
    []
  );

  const bag = save?.itemEconomy?.bag ?? {};

  return (
    <div
      data-testid="citadel-caravan-section"
      className="rounded-xl bg-gradient-to-b from-[#231A12] to-[#140F0A] border-2 border-[#A88243]/80 overflow-hidden shadow-lg"
    >
      {/* Header */}
      <div className="p-3.5 border-b border-[#6B5030] bg-gradient-to-r from-[#2D2115] via-[#21170E] to-[#17110B] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-lg border-2 border-[#D4A853] bg-[#362614] flex items-center justify-center text-[#F5D689]">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-extrabold text-[#FFF2CF]">
                {guild?.guildName ?? '천하 군수 상단'} · 병력 세금 정산소
              </h3>
              <span className="px-2 py-0.5 rounded border border-[#4CA97E] bg-[#163124] text-[10px] font-black text-[#86EFAC]">
                상단 오픈
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#8B7355] bg-[#241C14] text-[10px] font-bold text-[#E5D3B3]">
                <UserX className="w-3 h-3 text-[#FBBF24]" />
                상단주: 공석
              </span>
            </div>
            <p className="text-[11px] text-[#CBB594] mt-0.5">
              병력 비례 금전·군량 세금 정산 · 추후 세금 시뮬레이터 · 음식/요리 군량 환산 · 상단 보급·사료 거래
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {save && (
            <div className="px-2.5 py-1 rounded-lg border border-[#6E5333] bg-[#19120C] text-[11px] font-mono-num text-[#DFCCA9] flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[#F5D689]">
                <Coins className="w-3 h-3" />
                {save.gold.toLocaleString()}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-[#9EE8B5]">
                <Wheat className="w-3 h-3" />
                {(save.food ?? 0).toLocaleString()}
              </span>
            </div>
          )}
          {onOpenGukgiBenefits && (
            <button
              type="button"
              onClick={onOpenGukgiBenefits}
              className="px-2.5 py-1 rounded-lg border border-[#C79C48] bg-[#362614] hover:brightness-110 text-[11px] font-extrabold text-[#FFE5A0] cursor-pointer inline-flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              국기 혜택 설정
            </button>
          )}
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="px-3.5 pt-2.5 flex flex-wrap gap-1.5 border-b border-[#4A3823] pb-2 bg-[#1B140E]">
        {(
          [
            { id: 'TAX', label: '세금 정산 · 예상 계산', icon: <Calculator className="w-3.5 h-3.5" /> },
            { id: 'RATIONS', label: '요리·음식 군량 환산', icon: <UtensilsCrossed className="w-3.5 h-3.5" /> },
            { id: 'SHOP', label: '상단 보급 · 사료 구매', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
            { id: 'RIVALS', label: 'AI 경쟁 상단 · 시세', icon: <Trophy className="w-3.5 h-3.5" /> },
          ] as Array<{ id: CaravanSubTab; label: string; icon: React.ReactNode }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
              subTab === tab.id
                ? 'bg-gradient-to-b from-[#5E411E] to-[#3B2611] border border-[#E7BC66] text-[#FFF3D4] shadow'
                : 'border border-[#463625] bg-[#16100B] text-[#BFA98A] hover:text-[#FFF0CE]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {feedback && (
        <div className="mx-3.5 mt-2.5 px-3 py-2 rounded-lg border border-[#D4A853]/75 bg-[#2A1F12] text-xs font-semibold text-[#FFE9B0] flex items-center justify-between gap-2">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[11px] text-[#DFC48F] hover:text-white cursor-pointer"
          >
            닫기
          </button>
        </div>
      )}

      {/* TAB 1: TAX SETTLEMENT & SIMULATOR */}
      {subTab === 'TAX' && save && liveTax && guild && gukgi && (
        <div className="p-3.5 space-y-3">
          {/* Active Gukgi Discount Banner */}
          <div className="px-3 py-2 rounded-lg bg-[#141A1D] border border-[#2F465C] flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-num">
              <span className="font-extrabold text-[#7DD3FC]">국기 절감 적용 중:</span>
              <span className="text-[#FDE68A]">병력 금전세 -{gukgi.taxGoldReducePct}%</span>
              <span className="text-[#86EFAC]">군량 소모 -{gukgi.foodUpkeepReducePct}%</span>
              <span className="text-[#C4B5FD]">말 먹이 -{gukgi.horseFeedReducePct}%</span>
              <span className="text-[#FDBA74]">요리 환산 +{gukgi.culinaryRationYieldPct + gukgi.culinaryReserveBonusPct}%</span>
            </div>
            <span className="text-[#A8B8C8]">
              일일 절약: 은화 +{liveTax.savedGoldPerDay} · 군량 +{liveTax.savedFoodPerDay}
            </span>
          </div>

          <div className="grid grid-cols-1 @3xl:grid-cols-2 gap-3">
            {/* Left: Current Tax Settlement Station */}
            <div className="rounded-lg border border-[#6E5333] bg-[#1A130D] p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-extrabold text-[#FFF0CA]">
                  현재 병력 비례 세금 정산 (병력 {liveTax.activeTroops.toLocaleString()}명)
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateCaravanSettings?.({ autoSettleOnDay: !guild.autoSettleOnDay });
                    setFeedback(
                      !guild.autoSettleOnDay
                        ? '턴 진행 시 일일 자동 정산을 켰습니다.'
                        : '자동 정산을 껐습니다. 미납 세금은 상단에 이월됩니다.'
                    );
                  }}
                  className={`px-2 py-0.5 rounded border text-[10.5px] font-bold cursor-pointer ${
                    guild.autoSettleOnDay
                      ? 'bg-[#1D4029] border-[#4CA97E] text-[#A7F3D0]'
                      : 'bg-[#2E2118] border-[#8A6A4B] text-[#E6CFA8]'
                  }`}
                >
                  자동정산 {guild.autoSettleOnDay ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono-num">
                <div className="p-2 rounded bg-[#140E0A] border border-[#4D3B26]">
                  <div className="text-[#A89275]">일일 금전 세금</div>
                  <div className="text-sm font-black text-[#F5D689]">
                    {liveTax.perDayGoldFinal.toLocaleString()} 냥/일
                  </div>
                  <div className="text-[10px] text-[#8E7B63]">
                    주기({guild.settlementCycleDays}일): {liveTax.cycleGoldTotal.toLocaleString()}냥
                  </div>
                </div>
                <div className="p-2 rounded bg-[#140E0A] border border-[#4D3B26]">
                  <div className="text-[#A89275]">일일 군량 소모</div>
                  <div className="text-sm font-black text-[#86EFAC]">
                    {liveTax.perDayFoodFinal.toLocaleString()} 석/일
                  </div>
                  <div className="text-[10px] text-[#8E7B63]">
                    주기({guild.settlementCycleDays}일): {liveTax.cycleFoodTotal.toLocaleString()}석
                  </div>
                </div>
                <div className="p-2 rounded bg-[#231512] border border-[#6E3B30]">
                  <div className="text-[#FCA5A5]">미납 이월 세금</div>
                  <div className="font-bold text-[#FECACA]">
                    금 {guild.pendingGoldTax.toLocaleString()} · 군량 {guild.pendingFoodTax.toLocaleString()}
                  </div>
                </div>
                <div className="p-2 rounded bg-[#122119] border border-[#306346]">
                  <div className="text-[#86EFAC]">선납 예치 적립</div>
                  <div className="font-bold text-[#D1FAE5]">
                    금 {guild.prepaidGoldCredit.toLocaleString()} · 군량 {guild.prepaidFoodCredit.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Tax Tier & Settlement Cycle */}
              <div className="space-y-1.5 text-[11px]">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[#B8A182] mr-1">세율:</span>
                  {TAX_RATE_ORDER.map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => onChangeTaxRateTier?.(tier)}
                      className={`px-2 py-0.5 rounded border text-[10.5px] font-bold cursor-pointer ${
                        (save.taxRateTier ?? 'NORMAL') === tier
                          ? 'bg-[#4D381B] border-[#E6BE68] text-[#FFF3D4]'
                          : 'bg-[#140E0A] border-[#4A3A28] text-[#A89275]'
                      }`}
                    >
                      {TAX_RATE_DEFS[tier].name.split(' ')[0]}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[#B8A182] mr-1">정산 주기:</span>
                  {([1, 3, 7] as const).map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => onUpdateCaravanSettings?.({ settlementCycleDays: days })}
                      className={`px-2 py-0.5 rounded border text-[10.5px] font-bold cursor-pointer ${
                        guild.settlementCycleDays === days
                          ? 'bg-[#213B4D] border-[#60A5FA] text-[#E0F2FE]'
                          : 'bg-[#140E0A] border-[#4A3A28] text-[#A89275]'
                      }`}
                    >
                      {days}일 정산
                    </button>
                  ))}
                </div>
              </div>

              {/* Settlement Action Buttons */}
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                <button
                  type="button"
                  disabled={!onSettleTax}
                  onClick={() => {
                    if (onSettleTax) setFeedback(onSettleTax('FULL', guild.settlementCycleDays));
                  }}
                  className="py-2 px-2 rounded-lg bg-gradient-to-b from-[#C99C4A] to-[#9B7228] hover:brightness-110 text-[#1A120A] text-[11px] font-extrabold cursor-pointer shadow"
                >
                  즉시 정산
                </button>
                <button
                  type="button"
                  disabled={!onSettleTax}
                  onClick={() => {
                    if (onSettleTax) setFeedback(onSettleTax('PREPAY', guild.settlementCycleDays));
                  }}
                  className="py-2 px-2 rounded-lg bg-[#1A3528] border border-[#4CA97E] hover:brightness-110 text-[#A7F3D0] text-[11px] font-extrabold cursor-pointer"
                >
                  {guild.settlementCycleDays}일 선납 예치
                </button>
                <button
                  type="button"
                  disabled={!onSettleTax}
                  onClick={() => {
                    if (onSettleTax) setFeedback(onSettleTax('DEFER', guild.settlementCycleDays));
                  }}
                  className="py-2 px-2 rounded-lg bg-[#2B201A] border border-[#8A6A4B] hover:brightness-110 text-[#E6CFA8] text-[11px] font-extrabold cursor-pointer"
                >
                  추후 이월 유예
                </button>
              </div>
              <div className="text-[10px] text-[#9E8B70] font-mono-num">
                누적 상단 정산 총액: 은화 {guild.totalGoldSettled.toLocaleString()} · 군량 {guild.totalFoodSettled.toLocaleString()}
              </div>
            </div>

            {/* Right: Future Tax Calculator (추후 계산 시뮬레이터) */}
            <div className="rounded-lg border border-[#4E6E8A] bg-[#13181D] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-extrabold text-[#BAE6FD] inline-flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5" />
                  추후 세금 예상 계산기 (시뮬레이터)
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setSimTroops(liveTax.activeTroops);
                    setSimHorses(liveTax.horseCount);
                    setSimTaxTier(save.taxRateTier ?? 'NORMAL');
                    setSimDays(guild.settlementCycleDays);
                  }}
                  className="text-[10px] text-[#7DD3FC] hover:underline cursor-pointer"
                >
                  현재값 불러오기
                </button>
              </div>

              <div className="space-y-2 text-[11px]">
                <label className="block space-y-0.5">
                  <div className="flex justify-between font-mono-num">
                    <span className="text-[#B8CBE0]">예상 병력 수</span>
                    <strong className="text-[#FDE68A]">{simTroops.toLocaleString()}명</strong>
                  </div>
                  <input
                    type="range"
                    min={400}
                    max={20000}
                    step={200}
                    value={simTroops}
                    onChange={(e) => setSimTroops(Number(e.target.value))}
                    className="w-full accent-[#F5C66D]"
                  />
                </label>

                <label className="block space-y-0.5">
                  <div className="flex justify-between font-mono-num">
                    <span className="text-[#B8CBE0]">예상 군마 수</span>
                    <strong className="text-[#86EFAC]">{simHorses}필</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={simHorses}
                    onChange={(e) => setSimHorses(Number(e.target.value))}
                    className="w-full accent-[#4CA97E]"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {([1, 3, 7, 14, 30] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSimDays(d)}
                        className={`px-2 py-0.5 rounded border text-[10px] font-bold cursor-pointer ${
                          simDays === d
                            ? 'bg-[#1D405C] border-[#7DD3FC] text-white'
                            : 'bg-[#0F1317] border-[#314454] text-[#9EB2C5]'
                        }`}
                      >
                        {d}일
                      </button>
                    ))}
                  </div>
                  <select
                    value={simTaxTier}
                    onChange={(e) => setSimTaxTier(e.target.value as NationalTaxRateTier)}
                    className="px-2 py-0.5 rounded bg-[#0F1317] border border-[#3B5164] text-[10.5px] text-[#E0F2FE]"
                  >
                    {TAX_RATE_ORDER.map((t) => (
                      <option key={t} value={t}>
                        {TAX_RATE_DEFS[t].name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {simTax && (
                <div className="p-2.5 rounded-lg bg-[#0E1216] border border-[#2C4052] space-y-1.5 text-[11px] font-mono-num">
                  <div className="flex justify-between">
                    <span className="text-[#9EB2C5]">예상 금전 세금 ({simDays}일 합계)</span>
                    <strong className="text-[#F5D689]">{simTax.cycleGoldTotal.toLocaleString()} 냥</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9EB2C5]">예상 군량 소요 ({simDays}일 합계)</span>
                    <strong className="text-[#86EFAC]">{simTax.cycleFoodTotal.toLocaleString()} 석</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9EB2C5]">예상 말 먹이 소요 ({simDays}일 합계)</span>
                    <strong className="text-[#C4B5FD]">
                      {(simTax.perDayHorseFeedEstimate * simDays).toFixed(1)} 단위
                    </strong>
                  </div>
                  <div className="text-[10px] text-[#7DA1BE] pt-1 border-t border-[#21303E]">
                    국기 절감 반영 (금전 -{simTax.gukgiTaxGoldReducePct}%, 군량 -{simTax.gukgiFoodReducePct}%, 말먹이 -{simTax.gukgiHorseFeedReducePct}%) · 병참 할인 -{simTax.logisticsDiscountPct}%
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Settlement History */}
          <div className="rounded-lg border border-[#523F2B] bg-[#16110C] p-3">
            <div className="text-[11px] font-bold text-[#E6CF9B] mb-1.5 inline-flex items-center gap-1.5">
              <ScrollText className="w-3.5 h-3.5" />
              최근 상단 세금 정산 장부 ({guild.settlementHistory.length}건)
            </div>
            {guild.settlementHistory.length === 0 ? (
              <p className="text-[11px] text-[#8E7B63]">
                아직 정산 기록이 없습니다. [즉시 정산] 또는 다음 날 턴 전환 시 자동 기록됩니다.
              </p>
            ) : (
              <div className="space-y-1 max-h-[160px] overflow-y-auto pr-1">
                {guild.settlementHistory.slice(0, 12).map((rec) => (
                  <div
                    key={rec.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-2 py-1 rounded bg-[#1E1710] border border-[#3E3022] text-[10.5px] font-mono-num"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[#F5D689] font-bold">Day {rec.day}</span>
                      <span className="px-1.5 py-[1px] rounded bg-[#2B2016] border border-[#6E5333] text-[9.5px] text-[#E6CFA8]">
                        {rec.mode}
                      </span>
                      <span className="text-[#CBB594]">{rec.note}</span>
                    </div>
                    <div className="text-[#DFCCA9]">
                      병력 {rec.activeTroops.toLocaleString()} · 금 {rec.goldTaxPaid}/{rec.goldTaxDue} · 군량 {rec.foodRationPaid}/{rec.foodRationDue}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DISH / FOOD TO RATION CONVERSION */}
      {subTab === 'RATIONS' && save && gukgi && (
        <div className="p-3.5 space-y-2.5">
          <div className="px-3 py-2 rounded-lg bg-[#1C170F] border border-[#6B5030] flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div>
              <strong className="text-[#FFE4A0]">음식·요리 종류별 군량 환산표</strong>
              <span className="text-[#CBB594] ml-2">
                요리 등급과 종류마다 군량 수량이 다르게 계산되며, 국기 요리 특성 혜택이 추가 적용됩니다.
              </span>
            </div>
            <span className="font-mono-num text-[#86EFAC] font-bold">
              국기 요리 환산 +{gukgi.culinaryRationYieldPct + gukgi.culinaryReserveBonusPct}% · 추가 사기 +{gukgi.culinaryMoraleBonus}
            </span>
          </div>

          <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-2">
            {DISH_RATION_DEFS.map((dish) => {
              const owned = bag[dish.itemId] ?? 0;
              const val = computeEffectiveDishRationValue(dish, save);
              return (
                <div
                  key={dish.itemId}
                  className="p-2.5 rounded-lg border border-[#5C452B] bg-[#19130D] flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-start justify-between gap-1.5">
                      <div>
                        <span className="px-1.5 py-[1px] rounded bg-[#2B2014] border border-[#7C603A] text-[9.5px] font-bold text-[#F5D689]">
                          {dish.categoryLabel} · {dish.culinaryTrait}
                        </span>
                        <h5 className="text-xs font-extrabold text-[#FFF2CF] mt-1">{dish.name}</h5>
                      </div>
                      <span className="font-mono-num text-[11px] px-1.5 py-0.5 rounded bg-[#120D09] border border-[#4D3B26] text-[#DFCCA9] shrink-0">
                        보유 {owned}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-[#A89275] mt-1">{dish.summary}</p>
                    <div className="mt-1.5 text-[11px] font-mono-num text-[#86EFAC]">
                      군량 환산: <strong>+{val.effectiveRation}</strong>
                      {val.effectiveRation > val.baseRation && (
                        <span className="text-[#FDE68A] text-[10px]">
                          {' '}
                          (기본 {val.baseRation} · 보급+{dish.supplyBonus * 2})
                        </span>
                      )}
                      <span className="text-[#93C5FD] ml-1.5">· 사기 +{val.effectiveMoraleBonus}</span>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      disabled={owned < 1 || !onConvertDishToRation}
                      onClick={() => {
                        if (onConvertDishToRation) setFeedback(onConvertDishToRation(dish.itemId, 1));
                      }}
                      className={`flex-1 py-1.5 rounded text-[11px] font-bold ${
                        owned >= 1 && onConvertDishToRation
                          ? 'bg-gradient-to-b from-[#3E6B47] to-[#26472E] border border-[#6EE7B7] text-[#ECFDF5] hover:brightness-110 cursor-pointer'
                          : 'bg-[#211B16] border border-[#3B3027] text-[#6E6053] cursor-not-allowed'
                      }`}
                    >
                      1개 군량 편입
                    </button>
                    <button
                      type="button"
                      disabled={owned < 2 || !onConvertDishToRation}
                      onClick={() => {
                        if (onConvertDishToRation) setFeedback(onConvertDishToRation(dish.itemId, owned));
                      }}
                      className={`px-2.5 py-1.5 rounded text-[11px] font-bold ${
                        owned >= 2 && onConvertDishToRation
                          ? 'bg-[#362614] border border-[#C99C4A] text-[#FFE5A0] hover:brightness-110 cursor-pointer'
                          : 'bg-[#211B16] border border-[#3B3027] text-[#6E6053] cursor-not-allowed'
                      }`}
                    >
                      전체
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 치소 요리 작업 결과물 군량 편입 연동 */}
          <div className="pt-2 border-t border-[#4B3926] space-y-2">
            <div className="text-[11px] font-bold text-[#FFE4A0]">
              치소 요리 작업 결과물 (5대 생산·요리 연동)
            </div>
            <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-3 gap-2">
              {chisoCookingDishes.map((dish) => {
                const owned = save.chisoIndustry?.materials?.[dish.id] ?? 0;
                const yieldPct = gukgi.culinaryRationYieldPct + gukgi.culinaryReserveBonusPct;
                const effectiveRation = Math.round((dish.rationValue ?? 0) * (1 + yieldPct / 100));
                const effectiveMorale = (dish.moraleBonus ?? 0) + (dish.moraleBonus ? gukgi.culinaryMoraleBonus : 0);
                return (
                  <div
                    key={dish.id}
                    className="p-2.5 rounded-lg border border-[#5A472F] bg-[#18120C] flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1.5">
                        <h5 className="text-xs font-extrabold text-[#FFF2CF]">{dish.name}</h5>
                        <span className="font-mono-num text-[10.5px] px-1.5 py-0.5 rounded bg-[#120D09] border border-[#4D3B26] text-[#DFCCA9] shrink-0">
                          보유 {owned}
                        </span>
                      </div>
                      <p className="text-[10px] text-[#A89275] mt-0.5">{dish.desc}</p>
                      <div className="mt-1 text-[10.5px] font-mono-num text-[#86EFAC]">
                        군량 +{effectiveRation}
                        {effectiveRation > (dish.rationValue ?? 0) && (
                          <span className="text-[#FDE68A] text-[10px]"> (기본 {dish.rationValue})</span>
                        )}
                        <span className="text-[#93C5FD] ml-1.5">· 사기 +{effectiveMorale}</span>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={owned < 1 || !onChisoMaterialAction}
                        onClick={() => {
                          if (onChisoMaterialAction) {
                            setFeedback(onChisoMaterialAction(dish.id, 'TO_RATION', 1));
                          }
                        }}
                        className={`flex-1 py-1.5 rounded text-[10.5px] font-bold ${
                          owned >= 1 && onChisoMaterialAction
                            ? 'bg-gradient-to-b from-[#3E6B47] to-[#26472E] border border-[#6EE7B7] text-[#ECFDF5] hover:brightness-110 cursor-pointer'
                            : 'bg-[#211B16] border border-[#3B3027] text-[#6E6053] cursor-not-allowed'
                        }`}
                      >
                        1개 편입
                      </button>
                      <button
                        type="button"
                        disabled={owned < 2 || !onChisoMaterialAction}
                        onClick={() => {
                          if (onChisoMaterialAction) {
                            setFeedback(onChisoMaterialAction(dish.id, 'TO_RATION', owned));
                          }
                        }}
                        className={`px-2.5 py-1.5 rounded text-[10.5px] font-bold ${
                          owned >= 2 && onChisoMaterialAction
                            ? 'bg-[#362614] border border-[#C99C4A] text-[#FFE5A0] hover:brightness-110 cursor-pointer'
                            : 'bg-[#211B16] border border-[#3B3027] text-[#6E6053] cursor-not-allowed'
                        }`}
                      >
                        전체
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CARAVAN SUPPLY & FODDER SHOP */}
      {subTab === 'SHOP' && save && (
        <div className="p-3.5 space-y-2.5">
          <div className="text-[11px] text-[#CBB594]">
            상단에서 기본 군량, 요리 품목, 마구간 저장소용 말 먹이를 즉시 구매할 수 있습니다. (현재 상단주 공석 · 기본 수수료 적용)
          </div>
          <div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4 gap-2">
            {CARAVAN_SUPPLY_PACKS.map((pack) => {
              const canBuy = save.gold >= pack.goldCost && Boolean(onBuyCaravanSupply);
              return (
                <div
                  key={pack.id}
                  className="p-2.5 rounded-lg border border-[#5C452B] bg-[#19130D] flex flex-col justify-between gap-2"
                >
                  <div>
                    <span className="px-1.5 py-[1px] rounded bg-[#261D12] border border-[#8D6E3E] text-[9.5px] font-bold text-[#FDE68A]">
                      {pack.tag}
                    </span>
                    <h5 className="text-xs font-extrabold text-[#FFF2CF] mt-1">{pack.name}</h5>
                    <p className="text-[10.5px] text-[#A89275] mt-0.5">{pack.desc}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => {
                      if (onBuyCaravanSupply) setFeedback(onBuyCaravanSupply(pack.id));
                    }}
                    className={`w-full py-1.5 rounded-lg text-[11px] font-extrabold font-mono-num ${
                      canBuy
                        ? 'bg-gradient-to-b from-[#C99C4A] to-[#966D26] hover:brightness-110 text-[#1A120A] cursor-pointer shadow'
                        : 'bg-[#211B16] border border-[#3B3027] text-[#6E6053] cursor-not-allowed'
                    }`}
                  >
                    {pack.goldCost.toLocaleString()}냥 구매
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: PRESERVED RIVAL AI GUILDS & MARKET TRENDS */}
      {subTab === 'RIVALS' && (
        <div className="p-3.5 space-y-3">
          <div className="grid grid-cols-1 @3xl:grid-cols-5 gap-3">
            <div className="@3xl:col-span-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#E6CF9B]">
                <span className="inline-flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-[#F5C76B]" />
                  천하 4대 AI 경쟁 상단 순위표
                </span>
                <span className="text-[#86EFAC] inline-flex items-center gap-1">
                  <Bot className="w-3.5 h-3.5" />
                  내 상단: 운영중 (상단주 공석)
                </span>
              </div>
              <div className="space-y-1.5">
                {RIVAL_AI_CARAVANS.map((rival, idx) => {
                  const active = rival.id === selectedGuild.id;
                  return (
                    <button
                      key={rival.id}
                      type="button"
                      onClick={() => setSelectedRivalId(rival.id)}
                      className={`w-full text-left p-2.5 rounded-lg border cursor-pointer transition-all flex flex-wrap items-center justify-between gap-2 ${
                        active
                          ? 'bg-[#302315] border-[#E6BE68]'
                          : 'bg-[#19120D] border-[#4D3B26] hover:border-[#8D6F47]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-6 h-6 rounded bg-[#271C12] border border-[#7C603A] flex items-center justify-center text-[11px] font-mono-num font-black text-[#F5D689] shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-extrabold text-[#FFF0CA] truncate">{rival.name}</span>
                            <span className="px-1.5 py-[1px] rounded bg-[#152836] border border-[#3E7699] text-[9.5px] font-bold text-[#9ED8FF] shrink-0">
                              {rival.factionStyle}
                            </span>
                          </div>
                          <div className="text-[10.5px] text-[#CBB594] truncate">
                            {rival.leader} · 주력 항로: {rival.targetRoute}
                          </div>
                        </div>
                      </div>
                      <div className="text-right font-mono-num text-[11px] shrink-0">
                        <div className="font-extrabold text-[#F5D689]">자산 {rival.wealthIndex.toLocaleString()}</div>
                        <div className="text-[10px] text-[#B5A082]">호위력 {rival.fleetPower} · 신뢰 {rival.reputation}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="@3xl:col-span-2 rounded-lg border border-[#6E5333] bg-[#1A130D] p-3 space-y-2.5">
              <div>
                <div className="text-[10.5px] font-bold text-[#9ED8FF]">{selectedGuild.factionStyle}</div>
                <h4 className="text-sm font-extrabold text-[#FFF0CA]">{selectedGuild.name}</h4>
              </div>
              <p className="text-[11.5px] leading-relaxed text-[#D8C7AE]">{selectedGuild.strategyNote}</p>
              <div className="space-y-1.5 text-[11px] bg-[#140E0A] border border-[#4D3B26] rounded-md p-2.5">
                <div className="flex justify-between gap-2">
                  <span className="text-[#A89275]">본거지</span>
                  <span className="font-bold text-[#F3DFB1]">{selectedGuild.homeCity}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#A89275]">목표 교역로</span>
                  <span className="font-bold text-[#F3DFB1] text-right">{selectedGuild.targetRoute}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#A89275]">AI 예고 행동</span>
                  <span className="font-bold text-[#9EDB9F] text-right">{selectedGuild.nextPlannedAction}</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="text-[11px] font-bold text-[#E6CF9B] mb-1.5">주요 교역 품목 시세 동향</div>
            <div className="grid grid-cols-2 @xl:grid-cols-4 gap-2">
              {CARAVAN_MARKET_TRENDS.map((t) => (
                <div key={t.id} className="p-2 rounded-md border border-[#4D3B26] bg-[#18120D] space-y-0.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-[#F3DFB1]">{t.commodity}</span>
                    <span
                      className={`inline-flex items-center gap-0.5 font-mono-num font-black ${
                        t.direction === 'UP'
                          ? 'text-[#F87171]'
                          : t.direction === 'DOWN'
                          ? 'text-[#60A5FA]'
                          : 'text-[#CBB594]'
                      }`}
                    >
                      {t.direction === 'UP' ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : t.direction === 'DOWN' ? (
                        <TrendingDown className="w-3 h-3" />
                      ) : (
                        <Minus className="w-3 h-3" />
                      )}
                      {t.priceIndex}%
                    </span>
                  </div>
                  <div className="text-[10px] text-[#A89275] truncate">{t.region} · {t.note}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
CaravanRivalryPreviewPanel.displayName = 'CaravanRivalryPreviewPanel';
