import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Coins,
  Hammer,
  Package,
  RefreshCw,
  Shield,
  Users,
  Wheat,
} from 'lucide-react';
import { GameSaveState } from '../types/game';
import {
  computeFinanceLedgerCategoryTotals,
  computeLordFinanceSnapshot,
} from '../systems/domestic/lordFinanceSystem';
import {
  TreatmentMode,
  computeHeroDeathCostBreakdown,
  computeHeroWoundedTreatmentQuote,
} from '../systems/domestic/battleRecoverySystem';

export interface LordFinanceOverviewCardProps {
  save: GameSaveState;
  mode?: 'FULL' | 'TROOPS_ONLY';
  onReplenishHeroTroops?: (heroId: string, amount?: number) => { ok: boolean; message: string };
  onReplenishAllHeroTroops?: () => { ok: boolean; message: string };
  onCraftMunitions?: (mode: 'IRON_WOOD' | 'GOLD_RATION') => { ok: boolean; message: string };
  onTreatWoundedHero?: (
    heroId: string,
    mode?: TreatmentMode,
    options?: { amount?: number; useHerbs?: boolean }
  ) => { ok: boolean; message: string };
  onReviveFallenHero?: (heroId: string) => { ok: boolean; message: string };
}

const TIER_BADGE: Record<string, { label: string; cls: string }> = {
  STANDARD: { label: '일반', cls: 'bg-[#26201A] text-[#C8B290] border-[#54412D]' },
  ELITE: { label: '정예', cls: 'bg-[#1A2F47] text-[#8AC4FF] border-[#3F6B99]' },
  EXCLUSIVE: { label: '전용', cls: 'bg-[#35204D] text-[#D8B4FE] border-[#7C4BB3]' },
  SPECIAL: { label: '특수', cls: 'bg-[#4D2E14] text-[#FFE08A] border-[#C99C4A]' },
};

const formatSigned = (n: number) => (n >= 0 ? `+${n.toLocaleString()}` : n.toLocaleString());

export const LordFinanceOverviewCard: React.FC<LordFinanceOverviewCardProps> = ({
  save,
  mode = 'FULL',
  onReplenishHeroTroops,
  onReplenishAllHeroTroops,
  onCraftMunitions,
  onTreatWoundedHero,
  onReviveFallenHero,
}) => {
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const snapshot = useMemo(() => computeLordFinanceSnapshot(save), [save]);
  const ledgerTotals = useMemo(
    () => computeFinanceLedgerCategoryTotals(save.financeLedger),
    [save.financeLedger]
  );

  const handleAction = (res?: { ok: boolean; message: string }) => {
    if (!res) return;
    setFeedback({ ok: res.ok, text: res.message });
  };

  const totalWoundedTroops = snapshot.heroBreakdowns.reduce(
    (sum, hb) => sum + Math.max(0, Math.round(save.roster?.[hb.heroId]?.woundedTroops ?? 0)),
    0
  );
  const missingTotalTroops = Math.max(
    0,
    snapshot.totalMaxTroops - snapshot.totalTroops - totalWoundedTroops
  );
  const recentLedger = (save.financeLedger ?? []).slice(0, 12);

  return (
    <div
      data-testid="lord-finance-overview-card"
      className="rounded-xl border border-[#6B5030] bg-[#1A130D] p-3 space-y-3 text-xs"
    >
      {/* 헤더 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A3826] pb-2">
        <div className="flex items-center gap-1.5 font-extrabold text-[#FFE08A] text-[13px]">
          <Coins className="w-4 h-4 text-[#E7BC66]" />
          {mode === 'TROOPS_ONLY' ? '장수별 편제 병력 · 봉록 · 유지비' : '통합 군주 재정 · 군대 유지 현황'}
        </div>
        <div className="font-mono-num text-[11px] text-[#C8B290]">
          장수 {snapshot.totalHeroes}명 · 총병력{' '}
          <strong className="text-[#FAF0DC]">
            {snapshot.totalTroops.toLocaleString()} / {snapshot.totalMaxTroops.toLocaleString()}명
          </strong>
        </div>
      </div>

      {/* 피드백 메시지 */}
      {feedback && (
        <div
          className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
            feedback.ok
              ? 'border-[#4CA97E] bg-[#12261C] text-[#8EF0BE]'
              : 'border-[#B85A4A] bg-[#291310] text-[#FCA5A5]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* 부족 경고 */}
      {snapshot.warnings.length > 0 && (
        <div className="rounded-lg border border-[#B85A4A] bg-[#26120F] p-2.5 space-y-1">
          {snapshot.warnings.map((w) => (
            <div key={w} className="flex items-start gap-1.5 text-[11px] text-[#FCA5A5]">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}

      {mode === 'FULL' && (
        <>
          {/* 4대 통합 자원 요약 */}
          <div className="grid grid-cols-2 @xl:grid-cols-4 gap-2">
            {[
              {
                key: 'gold',
                label: '은전 (은화)',
                icon: <Coins className="w-3.5 h-3.5 text-[#FFE08A]" />,
                balance: snapshot.balances.gold,
                income: snapshot.income.gold,
                expense: snapshot.expenses.totalGoldExpense,
                net: snapshot.net.gold,
                projected: snapshot.projectedBalances.gold,
                accent: 'text-[#FFE08A]',
                border: 'border-[#6B5030]',
                note: `봉록 -${snapshot.expenses.heroStipendTotal} · 병력 -${snapshot.expenses.troopGoldUpkeep} · 운영 -${snapshot.expenses.facilityUpkeepGold + snapshot.expenses.territoryAdminGold + snapshot.expenses.armyScaleSurchargeGold}`,
              },
              {
                key: 'fund',
                label: '군자금',
                icon: <Shield className="w-3.5 h-3.5 text-[#8AC4FF]" />,
                balance: snapshot.balances.militaryFund,
                income: snapshot.income.militaryFund,
                expense: snapshot.expenses.totalMilitaryFundExpense,
                net: snapshot.net.militaryFund,
                projected: snapshot.projectedBalances.militaryFund,
                accent: 'text-[#8AC4FF]',
                border: 'border-[#3B5978]',
                note: `시설운영 -${snapshot.expenses.facilityUpkeepFund} · 영토 -${snapshot.expenses.territoryAdminFund} · 병참 -${snapshot.expenses.armyScaleSurchargeFund}`,
              },
              {
                key: 'food',
                label: '군량',
                icon: <Wheat className="w-3.5 h-3.5 text-[#7AE0AC]" />,
                balance: snapshot.balances.food,
                income: snapshot.income.food,
                expense: snapshot.expenses.totalFoodExpense,
                net: snapshot.net.food,
                projected: snapshot.projectedBalances.food,
                accent: 'text-[#7AE0AC]',
                border: 'border-[#3C6E52]',
                note: `병력 -${snapshot.expenses.troopFoodUpkeep} · 영토 -${snapshot.expenses.territoryAdminFood} · 병참 -${snapshot.expenses.armyScaleSurchargeFood}`,
              },
              {
                key: 'munitions',
                label: '군수품',
                icon: <Package className="w-3.5 h-3.5 text-[#F5B041]" />,
                balance: snapshot.balances.munitions,
                income: snapshot.income.munitions,
                expense: snapshot.expenses.totalMunitionsExpense,
                net: snapshot.net.munitions,
                projected: snapshot.projectedBalances.munitions,
                accent: 'text-[#F5B041]',
                border: 'border-[#7A5226]',
                note: `병종 -${snapshot.expenses.munitionsUpkeep} · 시설 -${snapshot.expenses.facilityUpkeepMunitions} · 영토 -${snapshot.expenses.territoryAdminMunitions}`,
              },
            ].map((card) => (
              <div
                key={card.key}
                className={`rounded-lg border ${card.border} bg-[#130E09] p-2.5 space-y-1`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-[#DFCAA2]">
                  <span className="flex items-center gap-1">
                    {card.icon}
                    {card.label}
                  </span>
                  <span
                    className={`font-mono-num text-[10.5px] font-black ${
                      card.net >= 0 ? 'text-[#7AE0AC]' : 'text-[#FCA5A5]'
                    }`}
                  >
                    {formatSigned(card.net)}/일
                  </span>
                </div>
                <div className={`font-mono-num text-base font-black ${card.accent}`}>
                  {card.balance.toLocaleString()}
                </div>
                <div className="font-mono-num text-[10px] text-[#B8A68C]">
                  예상 잔액 {card.projected.toLocaleString()} (수입 +{card.income.toLocaleString()} / 지출 -{card.expense.toLocaleString()})
                </div>
                <div className="text-[10px] text-[#9D8B72] truncate">{card.note}</div>
              </div>
            ))}
          </div>

          {/* 일일 지출 상세 내역 (봉록 · 일반/특수 병력 · 시설 · 영토 · 대규모 병참) */}
          <div className="rounded-lg border border-[#4E3A26] bg-[#140F0A] p-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-[#FFE08A] text-[11px]">일일 통합 재정 지출 항목별 내역</div>
              <div className="font-mono-num text-[10px] text-[#C8B290]">
                해금 특수병종 <strong className="text-[#F5B041]">{snapshot.unlockedSpecialRegimentCount}</strong>부대 (배속{' '}
                {snapshot.assignedSpecialRegimentCount}부대)
              </div>
            </div>
            <div className="grid grid-cols-2 @lg:grid-cols-3 gap-1.5 text-[10.5px] font-mono-num">
              <div className="rounded border border-[#3B2C1D] bg-[#100C08] px-2 py-1.5">
                <div className="text-[#B8A489] text-[10px]">장수 전체 봉록</div>
                <div className="text-[#FFE08A] font-bold">
                  은전 -{snapshot.expenses.heroStipendTotal.toLocaleString()}
                </div>
              </div>
              <div className="rounded border border-[#3B2C1D] bg-[#100C08] px-2 py-1.5">
                <div className="text-[#B8A489] text-[10px]">일반 병력 유지비</div>
                <div className="text-[#DFCAA2] font-bold">
                  은 -{snapshot.expenses.standardTroopGoldUpkeep.toLocaleString()} · 식 -{snapshot.expenses.standardTroopFoodUpkeep.toLocaleString()}
                </div>
              </div>
              <div className="rounded border border-[#5B3D1F] bg-[#18110A] px-2 py-1.5">
                <div className="text-[#F5C57A] text-[10px]">특수·전용 병종 유지비</div>
                <div className="text-[#F5B041] font-bold">
                  은 -{snapshot.expenses.specialTroopGoldUpkeep} · 식 -{snapshot.expenses.specialTroopFoodUpkeep} · 군수 -{snapshot.expenses.specialTroopMunitionsUpkeep}
                </div>
              </div>
              <div className="rounded border border-[#3B2C1D] bg-[#100C08] px-2 py-1.5">
                <div className="text-[#B8A489] text-[10px]">치소 시설 운영비</div>
                <div className="text-[#DFCAA2] font-bold">
                  은 -{snapshot.expenses.facilityUpkeepGold} · 자금 -{snapshot.expenses.facilityUpkeepFund} · 군수 -{snapshot.expenses.facilityUpkeepMunitions}
                </div>
              </div>
              <div className="rounded border border-[#3B2C1D] bg-[#100C08] px-2 py-1.5">
                <div className="text-[#B8A489] text-[10px]">영토 행정 관리비</div>
                <div className="text-[#DFCAA2] font-bold">
                  은 -{snapshot.expenses.territoryAdminGold} · 자금 -{snapshot.expenses.territoryAdminFund} · 식 -{snapshot.expenses.territoryAdminFood}
                  {snapshot.expenses.territoryAdminMunitions > 0 ? ` · 군수 -${snapshot.expenses.territoryAdminMunitions}` : ''}
                </div>
              </div>
              <div className="rounded border border-[#3B2C1D] bg-[#100C08] px-2 py-1.5">
                <div className="text-[#B8A489] text-[10px]">대규모 병참 할증 (2,500명 초과)</div>
                <div className="text-[#FCA5A5] font-bold">
                  은 -{snapshot.expenses.armyScaleSurchargeGold} · 식 -{snapshot.expenses.armyScaleSurchargeFood}
                  {snapshot.expenses.armyScaleSurchargeFund > 0 ? ` · 자금 -${snapshot.expenses.armyScaleSurchargeFund}` : ''}
                  {snapshot.expenses.armyScaleSurchargeMunitions > 0 ? ` · 군수 -${snapshot.expenses.armyScaleSurchargeMunitions}` : ''}
                </div>
              </div>
            </div>
          </div>

          {/* 최근 기록 누적 카테고리별 집계 */}
          <div className="rounded-lg border border-[#4E3A26] bg-[#140F0A] p-2.5 space-y-1.5">
            <div className="font-bold text-[#9CF2C1] text-[11px]">최근 원장 기준 누적 투자 · 보급 · 전리품 (최대 50건)</div>
            <div className="grid grid-cols-2 @lg:grid-cols-4 gap-1.5 text-[10px] font-mono-num">
              <div className="rounded border border-[#2F2418] bg-[#100C08] px-2 py-1.5">
                <div className="text-[#9D8B72]">연무장 훈련 지출</div>
                <div className="text-[#DFCAA2] font-bold">
                  은 -{ledgerTotals.trainingGold.toLocaleString()} · 자금 -{ledgerTotals.trainingFund.toLocaleString()} · 군수 -{ledgerTotals.trainingMunitions}
                </div>
              </div>
              <div className="rounded border border-[#2F2418] bg-[#100C08] px-2 py-1.5">
                <div className="text-[#9D8B72]">병종 개발·해금 지출</div>
                <div className="text-[#8AC4FF] font-bold">
                  은 -{ledgerTotals.troopDevGold.toLocaleString()} · 자금 -{ledgerTotals.troopDevFund.toLocaleString()} · 군수 -{ledgerTotals.troopDevMunitions}
                </div>
              </div>
              <div className="rounded border border-[#2F2418] bg-[#100C08] px-2 py-1.5">
                <div className="text-[#9D8B72]">출정 보급 · 병력 보충</div>
                <div className="text-[#7AE0AC] font-bold">
                  보급 식 -{ledgerTotals.supplyFood.toLocaleString()} · 보충 은 -{ledgerTotals.replenishGold}/식 -{ledgerTotals.replenishFood}
                </div>
              </div>
              <div className="rounded border border-[#2F2418] bg-[#100C08] px-2 py-1.5">
                <div className="text-[#9D8B72]">전투 전리품 · 제작 수입</div>
                <div className="text-[#FFE08A] font-bold">
                  자금 +{ledgerTotals.battleRewardFund.toLocaleString()} · 군수 +{ledgerTotals.battleRewardMunitions + ledgerTotals.munitionsCraftGain}
                </div>
              </div>
              <div className="rounded border border-[#2F2418] bg-[#100C08] px-2 py-1.5">
                <div className="text-[#9D8B72]">부상병 치료 누적 지출</div>
                <div className="text-[#7AE0AC] font-bold">
                  은 -{ledgerTotals.treatmentGold.toLocaleString()} · 식 -{ledgerTotals.treatmentFood.toLocaleString()}
                  {ledgerTotals.treatmentMunitions > 0 ? ` · 군수 -${ledgerTotals.treatmentMunitions}` : ''}
                </div>
              </div>
              <div className="rounded border border-[#2F2418] bg-[#100C08] px-2 py-1.5">
                <div className="text-[#9D8B72]">전상·장례 누적 지출</div>
                <div className="text-[#FCA5A5] font-bold">
                  은 -{ledgerTotals.deathCostGold.toLocaleString()} · 식 -{ledgerTotals.deathCostFood.toLocaleString()}
                  {ledgerTotals.deathCostMunitions > 0 ? ` · 군수 -${ledgerTotals.deathCostMunitions}` : ''}
                </div>
              </div>
              <div className="rounded border border-[#2F2418] bg-[#100C08] px-2 py-1.5">
                <div className="text-[#9D8B72]">장수 복귀(부활) 누적 지출</div>
                <div className="text-[#D8B4FE] font-bold">
                  은 -{ledgerTotals.revivalGold.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          {/* 치소 효율 할인 & 군수품 제작 연결 */}
          <div className="grid grid-cols-1 @lg:grid-cols-2 gap-2">
            <div className="rounded-lg border border-[#4E3A26] bg-[#140F0A] p-2.5 space-y-1">
              <div className="font-bold text-[#F5D689] text-[11px]">치소·군영 유지비 및 개발 효율 할인</div>
              <div className="flex flex-wrap gap-1.5 font-mono-num text-[10.5px]">
                <span className="px-1.5 py-0.5 rounded bg-[#211910] border border-[#4A3826] text-[#DFCAA2]">
                  기병 유지(마구간) -{snapshot.discounts.cavalryUpkeepDiscountPct}%
                </span>
                <span className="px-1.5 py-0.5 rounded bg-[#211910] border border-[#4A3826] text-[#DFCAA2]">
                  보급·유지(깃발) -{snapshot.discounts.flagSupplyDiscountPct}%
                </span>
                <span className="px-1.5 py-0.5 rounded bg-[#211910] border border-[#4A3826] text-[#DFCAA2]">
                  개발·훈련(병법) -{snapshot.discounts.warArtDevDiscountPct}%
                </span>
                <span className="px-1.5 py-0.5 rounded bg-[#211910] border border-[#4A3826] text-[#DFCAA2]">
                  병참관 절감 -{snapshot.discounts.logisticsDiscountPct}%
                </span>
              </div>
            </div>

            {onCraftMunitions && (
              <div className="rounded-lg border border-[#4E3A26] bg-[#140F0A] p-2.5 space-y-1.5">
                <div className="flex items-center gap-1 font-bold text-[#F5B041] text-[11px]">
                  <Hammer className="w-3.5 h-3.5" />
                  치소 군수품 생산 · 조달 연결
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    data-testid="craft-munitions-iron-wood"
                    onClick={() => handleAction(onCraftMunitions('IRON_WOOD'))}
                    className="px-2.5 py-1 rounded border border-[#7A5226] bg-[#2B1D0F] hover:brightness-110 text-[#FFE08A] font-bold text-[10.5px] cursor-pointer"
                  >
                    자재 가공 (철10·목10 → 군수품)
                  </button>
                  <button
                    type="button"
                    data-testid="craft-munitions-gold-ration"
                    onClick={() => handleAction(onCraftMunitions('GOLD_RATION'))}
                    className="px-2.5 py-1 rounded border border-[#5B452C] bg-[#221911] hover:brightness-110 text-[#DFCAA2] font-bold text-[10.5px] cursor-pointer"
                  >
                    상단 조달 (은90·식20 → 군수품)
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* 장수별 봉록 · 병력 · 유지비 상세 표 */}
      <div className="rounded-lg border border-[#4E3A26] bg-[#140F0A] p-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 font-bold text-[#FFE08A] text-[11.5px]">
            <Users className="w-3.5 h-3.5 text-[#E7BC66]" />
            장수별 봉록 · 실전 편제 병력 · 일일 유지비
          </div>
          {onReplenishAllHeroTroops && (
            <button
              type="button"
              data-testid="replenish-all-troops-btn"
              disabled={missingTotalTroops <= 0}
              onClick={() => handleAction(onReplenishAllHeroTroops())}
              className={`px-2.5 py-1 rounded text-[10.5px] font-bold flex items-center gap-1 ${
                missingTotalTroops > 0
                  ? 'bg-gradient-to-b from-[#C99C4A] to-[#98722B] text-[#140E07] hover:brightness-110 cursor-pointer'
                  : 'bg-[#211911] text-[#6E5C4A] cursor-not-allowed'
              }`}
            >
              <RefreshCw className="w-3 h-3" />
              {missingTotalTroops > 0
                ? `전군 병력 보충 (-${missingTotalTroops.toLocaleString()}명)`
                : '전군 완편'}
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left border-collapse text-[11px]">
            <thead>
              <tr className="border-b border-[#4A3826] text-[#B8A489]">
                <th className="py-1.5 px-2 font-bold">장수 / 직책</th>
                <th className="py-1.5 px-2 font-bold">병종 / 등급</th>
                <th className="py-1.5 px-2 font-bold text-right">보유 병력</th>
                <th className="py-1.5 px-2 font-bold text-right">정기 봉록</th>
                <th className="py-1.5 px-2 font-bold text-right">병력 유지비</th>
                <th className="py-1.5 px-2 font-bold text-right">조치</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2B2016]">
              {snapshot.heroBreakdowns.map((hb) => {
                const badge = TIER_BADGE[hb.upkeepTier] ?? TIER_BADGE.STANDARD;
                const heroInst = save.roster?.[hb.heroId];
                const wounded = Math.max(0, Math.round(heroInst?.woundedTroops ?? 0));
                const missing = Math.max(0, hb.maxTroops - hb.currentTroops - wounded);
                const battleDead = Math.max(0, Math.round(heroInst?.battleDeadTroops ?? 0));
                const isFallen = Boolean(heroInst?.isFallenInBattle);
                const treatQuote =
                  wounded > 0 ? computeHeroWoundedTreatmentQuote(hb.heroId, save) : null;
                const deathBreakdown = isFallen
                  ? computeHeroDeathCostBreakdown(hb.heroId, save)
                  : null;
                const hasHerbs = (save.herbs ?? 0) > 0;
                return (
                  <tr key={hb.heroId} className="hover:bg-[#1F170F]">
                    <td className="py-1.5 px-2">
                      <div className="flex items-center gap-1 flex-wrap font-bold text-[#FAF0DC]">
                        <span>{hb.heroName}</span>
                        <span className="text-[10px] text-[#C8B290]">Lv.{hb.level}</span>
                        {isFallen && (
                          <span className="px-1 py-0.5 rounded border border-[#B85A4A] bg-[#2D1412] text-[#FCA5A5] text-[9px] font-bold">
                            전상(복귀필요)
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-[#9D8B72]">
                        {hb.baseGrade}등급{hb.officeTitle ? ` · ${hb.officeTitle}` : ''}
                      </div>
                    </td>
                    <td className="py-1.5 px-2">
                      <div className="flex items-center gap-1 flex-wrap">
                        <span className={`px-1.5 py-0.5 rounded border text-[9.5px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <span className="text-[#DFCAA2]">
                          {hb.specialRegimentName ?? hb.troopClassName}
                        </span>
                      </div>
                      {hb.cavalryDiscountApplied && (
                        <div className="text-[9.5px] text-[#7AE0AC]">마구간 기병 할인 적용</div>
                      )}
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono-num">
                      <div>
                        <span className={missing > 0 ? 'text-[#F5B041] font-bold' : 'text-[#9CF2C1]'}>
                          {hb.currentTroops.toLocaleString()}
                        </span>
                        <span className="text-[#8E7C64]"> / {hb.maxTroops.toLocaleString()}</span>
                      </div>
                      {(wounded > 0 || battleDead > 0) && (
                        <div className="text-[9.5px] flex justify-end gap-1.5">
                          {wounded > 0 && (
                            <span className="text-[#F5B041]">부상 {wounded.toLocaleString()}명</span>
                          )}
                          {battleDead > 0 && (
                            <span className="text-[#FCA5A5]">전사 {battleDead.toLocaleString()}명</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono-num text-[#FFE08A]">
                      은 {hb.stipendGold}
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono-num text-[#DFCAA2]">
                      은 {hb.troopGoldUpkeep} · 식 {hb.troopFoodUpkeep}
                      {hb.munitionsUpkeep > 0 && (
                        <span className="text-[#F5B041]"> · 군수 {hb.munitionsUpkeep}</span>
                      )}
                    </td>
                    <td className="py-1.5 px-2 text-right">
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex flex-wrap justify-end gap-1">
                          {isFallen && onReviveFallenHero && (
                            <button
                              type="button"
                              data-testid={`revive-hero-btn-${hb.heroId}`}
                              onClick={() => handleAction(onReviveFallenHero(hb.heroId))}
                              title={
                                deathBreakdown
                                  ? `부활(복귀) 비용 — 은 ${deathBreakdown.revivalFeeGold} · 식 ${deathBreakdown.revivalFeeFood}${
                                      deathBreakdown.revivalFeeMunitions > 0
                                        ? ` · 군수 ${deathBreakdown.revivalFeeMunitions}`
                                        : ''
                                    }`
                                  : undefined
                              }
                              className="px-2 py-0.5 rounded bg-[#2D1A42] border border-[#9B6BD1] text-[#E6CEFF] hover:brightness-110 text-[10px] font-bold cursor-pointer"
                            >
                              복귀(부활)
                              {deathBreakdown
                                ? ` 은${deathBreakdown.revivalFeeGold}/식${deathBreakdown.revivalFeeFood}`
                                : ''}
                            </button>
                          )}
                          {onReplenishHeroTroops && (
                            <button
                              type="button"
                              disabled={missing <= 0}
                              onClick={() => handleAction(onReplenishHeroTroops(hb.heroId))}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                missing > 0
                                  ? 'bg-[#2E2215] border border-[#C99C4A] text-[#FFE08A] hover:brightness-110 cursor-pointer'
                                  : 'bg-[#1D1610] text-[#5F5040] cursor-not-allowed'
                              }`}
                            >
                              {missing > 0 ? '보충' : '완편'}
                            </button>
                          )}
                        </div>
                        {wounded > 0 && onTreatWoundedHero && treatQuote && (
                          <>
                            <div className="flex flex-wrap justify-end gap-1">
                              <button
                                type="button"
                                data-testid={`treat-full-btn-${hb.heroId}`}
                                onClick={() => handleAction(onTreatWoundedHero(hb.heroId, 'FULL'))}
                                className="px-1.5 py-0.5 rounded bg-[#143022] border border-[#4CA97E] text-[#8EF0BE] hover:brightness-110 text-[9.5px] font-bold cursor-pointer"
                              >
                                전액
                              </button>
                              {treatQuote.freeCoveredTroops > 0 && (
                                <button
                                  type="button"
                                  data-testid={`treat-free-btn-${hb.heroId}`}
                                  onClick={() => handleAction(onTreatWoundedHero(hb.heroId, 'FREE'))}
                                  className="px-1.5 py-0.5 rounded bg-[#12332E] border border-[#3EBFA8] text-[#8BF5DF] hover:brightness-110 text-[9.5px] font-bold cursor-pointer"
                                >
                                  무료({treatQuote.freeCoveredTroops})
                                </button>
                              )}
                              {hasHerbs && treatQuote.billableTroops > 0 && (
                                <button
                                  type="button"
                                  data-testid={`treat-herbs-btn-${hb.heroId}`}
                                  onClick={() =>
                                    handleAction(
                                      onTreatWoundedHero(hb.heroId, 'FULL', { useHerbs: true })
                                    )
                                  }
                                  className="px-1.5 py-0.5 rounded bg-[#2B2611] border border-[#B3A13E] text-[#F5EA8F] hover:brightness-110 text-[9.5px] font-bold cursor-pointer"
                                >
                                  약초
                                </button>
                              )}
                              {wounded > 1 && (
                                <button
                                  type="button"
                                  data-testid={`treat-partial-btn-${hb.heroId}`}
                                  onClick={() =>
                                    handleAction(
                                      onTreatWoundedHero(hb.heroId, 'PARTIAL', {
                                        amount: Math.max(1, Math.ceil(wounded / 2)),
                                      })
                                    )
                                  }
                                  className="px-1.5 py-0.5 rounded bg-[#221F18] border border-[#7D6E52] text-[#DFCAA2] hover:brightness-110 text-[9.5px] font-bold cursor-pointer"
                                >
                                  부분
                                </button>
                              )}
                              <button
                                type="button"
                                data-testid={`treat-defer-btn-${hb.heroId}`}
                                onClick={() => handleAction(onTreatWoundedHero(hb.heroId, 'DEFER'))}
                                className="px-1.5 py-0.5 rounded bg-[#1E1813] border border-[#54412D] text-[#B8A489] hover:brightness-110 text-[9.5px] font-bold cursor-pointer"
                              >
                                보류
                              </button>
                            </div>
                            <div className="font-mono-num text-[9px] text-[#B8A489]">
                              은{treatQuote.goldCost}/식{treatQuote.foodCost}
                              {treatQuote.munitionsCost > 0 ? `/군수${treatQuote.munitionsCost}` : ''}
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {snapshot.heroBreakdowns.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-3 text-center text-[#9D8B72]">
                    보유 중인 장수가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 최근 재정 거래·정산 내역 */}
      {mode === 'FULL' && (
        <div className="rounded-lg border border-[#4E3A26] bg-[#140F0A] p-2.5 space-y-1.5">
          <div className="font-bold text-[#9CF2C1] text-[11px]">최근 통합 재정 정산 · 소비 내역</div>
          {recentLedger.length === 0 ? (
            <div className="text-[10.5px] text-[#9D8B72]">
              아직 기록된 재정 내역이 없습니다. 일일 정산·병력 보충·개발·훈련 시 자동 기록됩니다.
            </div>
          ) : (
            <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
              {recentLedger.map((entry) => {
                const isSettlement = entry.category === 'SETTLEMENT';
                const isFreeTreatment =
                  entry.category === 'WOUNDED_TREATMENT' &&
                  !entry.goldDelta &&
                  !entry.foodDelta &&
                  !entry.munitionsDelta;
                const isIncome =
                  !isSettlement &&
                  !isFreeTreatment &&
                  (entry.category === 'BATTLE_REWARD' ||
                    entry.category === 'MUNITIONS_CRAFT' ||
                    (entry.goldDelta ?? 0) > 0 ||
                    (entry.militaryFundDelta ?? 0) > 0 ||
                    (entry.foodDelta ?? 0) > 0 ||
                    (entry.munitionsDelta ?? 0) > 0);
                const badgeCls = isSettlement
                  ? 'bg-[#2B2418] text-[#FFE08A] border-[#6B5030]'
                  : isFreeTreatment
                  ? 'bg-[#12332E] text-[#8BF5DF] border-[#3EBFA8]'
                  : isIncome
                  ? 'bg-[#14291E] text-[#7AE0AC] border-[#3C6E52]'
                  : 'bg-[#2B1714] text-[#FCA5A5] border-[#7A3B30]';
                const badgeText = isSettlement ? '정산' : isFreeTreatment ? '무료' : isIncome ? '수입' : '지출';
                return (
                  <div
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-1 text-[10.5px] px-2 py-1 rounded bg-[#100C08] border border-[#2F2418]"
                  >
                    <div className="text-[#DFCAA2] flex flex-wrap items-center gap-1.5">
                      <span className={`px-1 py-0.5 rounded border text-[9px] font-bold ${badgeCls}`}>
                        {badgeText}
                      </span>
                      <span className="text-[#9D8B72] font-mono-num">D{entry.day}</span>
                      <span>{entry.label}</span>
                      {entry.detail && (
                        <span className="text-[9.5px] text-[#8E7C64]">({entry.detail})</span>
                      )}
                    </div>
                    <div className="font-mono-num flex flex-wrap gap-2 text-[10px]">
                      {entry.goldDelta ? (
                        <span className={entry.goldDelta >= 0 ? 'text-[#FFE08A]' : 'text-[#FCA5A5]'}>
                          은전 {formatSigned(entry.goldDelta)}
                        </span>
                      ) : null}
                      {entry.militaryFundDelta ? (
                        <span className={entry.militaryFundDelta >= 0 ? 'text-[#8AC4FF]' : 'text-[#FCA5A5]'}>
                          군자금 {formatSigned(entry.militaryFundDelta)}
                        </span>
                      ) : null}
                      {entry.foodDelta ? (
                        <span className={entry.foodDelta >= 0 ? 'text-[#7AE0AC]' : 'text-[#FCA5A5]'}>
                          군량 {formatSigned(entry.foodDelta)}
                        </span>
                      ) : null}
                      {entry.munitionsDelta ? (
                        <span className={entry.munitionsDelta >= 0 ? 'text-[#F5B041]' : 'text-[#FCA5A5]'}>
                          군수품 {formatSigned(entry.munitionsDelta)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
