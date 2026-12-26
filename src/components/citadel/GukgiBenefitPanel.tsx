import React, { useMemo, useState } from 'react';
import { Award, Coins, Flame, ShieldCheck, Sparkles, UtensilsCrossed } from 'lucide-react';
import { GukgiBenefitOptionId, GukgiBenefitPillar } from '../../types/game';
import {
  GUKGI_BENEFIT_OPTIONS,
  GUKGI_BENEFIT_PILLAR_META,
  evaluateGukgiBenefits,
  getGukgiBenefitUpgradeCost,
} from '../../systems/domestic/gukgiBenefitSystem';

interface GukgiBenefitPanelProps {
  gold: number;
  fame: number;
  strategyTechLevels: Record<string, number>;
  gukgiBenefitLevels?: Partial<Record<GukgiBenefitOptionId, number>>;
  onUpgradeGukgiBenefit?: (optionId: GukgiBenefitOptionId) => string;
}

const PILLAR_ORDER: GukgiBenefitPillar[] = ['UPKEEP', 'CULINARY', 'HORSE'];

const PILLAR_ICON: Record<GukgiBenefitPillar, React.ReactNode> = {
  UPKEEP: <ShieldCheck className="w-4 h-4 text-[#60A5FA]" />,
  CULINARY: <UtensilsCrossed className="w-4 h-4 text-[#F59E0B]" />,
  HORSE: <Flame className="w-4 h-4 text-[#34D399]" />,
};

export const GukgiBenefitPanel: React.FC<GukgiBenefitPanelProps> = React.memo(({
  gold,
  fame,
  strategyTechLevels,
  gukgiBenefitLevels = {},
  onUpgradeGukgiBenefit,
}) => {
  const [feedback, setFeedback] = useState<string | null>(null);
  const summary = useMemo(
    () => evaluateGukgiBenefits({ gukgiBenefitLevels, strategyTechLevels }),
    [gukgiBenefitLevels, strategyTechLevels]
  );

  return (
    <div
      data-testid="gukgi-benefit-panel"
      className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-3"
    >
      {/* Combined Live Summary Banner */}
      <div className="rounded-lg border border-[#8E6F3C] bg-gradient-to-r from-[#261D13] via-[#1C1610] to-[#15120E] p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#F5CF6E]" />
            <h3 className="text-sm font-extrabold text-[#FFF0CA]">
              국기(國器) 혜택 옵션 — 세금 · 군량 · 요리 · 말(기병)
            </h3>
          </div>
          <span className="font-mono-num text-[11px] px-2 py-0.5 rounded bg-[#140F0A] border border-[#6E5333] text-[#F5D689]">
            개방 Lv.{summary.totalInvestedLevels} / {summary.maxTotalLevels}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 text-[11px] font-mono-num">
          <div className="p-2 rounded bg-[#121820] border border-[#324D6B]">
            <div className="text-[#93C5FD] text-[10px]">금전 세금 절감</div>
            <div className="text-sm font-black text-white">-{summary.taxGoldReducePct}%</div>
          </div>
          <div className="p-2 rounded bg-[#121E18] border border-[#2F6147]">
            <div className="text-[#86EFAC] text-[10px]">군량 소모 절감</div>
            <div className="text-sm font-black text-white">-{summary.foodUpkeepReducePct}%</div>
          </div>
          <div className="p-2 rounded bg-[#191522] border border-[#4D3B6E]">
            <div className="text-[#C4B5FD] text-[10px]">말 먹이 절감</div>
            <div className="text-sm font-black text-white">-{summary.horseFeedReducePct}%</div>
          </div>
          <div className="p-2 rounded bg-[#221A10] border border-[#6E522C]">
            <div className="text-[#FDE68A] text-[10px]">요리 군량 환산</div>
            <div className="text-sm font-black text-white">
              +{summary.culinaryRationYieldPct + summary.culinaryReserveBonusPct}%
            </div>
          </div>
          <div className="p-2 rounded bg-[#11201A] border border-[#2E6B52]">
            <div className="text-[#6EE7B7] text-[10px]">사료 회복·EXP</div>
            <div className="text-sm font-black text-white">+{summary.horseNutritionPct}%</div>
          </div>
          <div className="p-2 rounded bg-[#211516] border border-[#6B373B]">
            <div className="text-[#FCA5A5] text-[10px]">배속 기병 전투</div>
            <div className="text-sm font-black text-white">+{summary.horseCavalryCombatPct}%</div>
          </div>
        </div>

        {summary.fromTechNotes.length > 0 && (
          <div className="text-[10.5px] text-[#CBB594] pt-1 border-t border-[#403221] flex flex-wrap gap-x-3 gap-y-0.5">
            <span className="font-bold text-[#F5D689]">연계 국기 기술:</span>
            {summary.fromTechNotes.map((n) => (
              <span key={n}>{n}</span>
            ))}
          </div>
        )}
      </div>

      {feedback && (
        <div className="px-3 py-1.5 rounded border border-[#D4A853] bg-[#2D2214] text-xs font-bold text-[#FFE8A3]">
          {feedback}
        </div>
      )}

      {/* 3 Pillars Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {PILLAR_ORDER.map((pillar) => {
          const meta = GUKGI_BENEFIT_PILLAR_META[pillar];
          const options = GUKGI_BENEFIT_OPTIONS.filter((o) => o.pillar === pillar);
          return (
            <div
              key={pillar}
              className="rounded-lg border border-[#5B4935] bg-[#1C1611] p-3 space-y-2.5"
            >
              <div className="border-b border-[#403224] pb-2">
                <div className="flex items-center gap-2">
                  {PILLAR_ICON[pillar]}
                  <h4 className="text-sm font-extrabold" style={{ color: meta.accent }}>
                    {meta.label}
                  </h4>
                  <span className="text-[10px] text-[#9E8B70] font-serif">{meta.hanja}</span>
                </div>
                <p className="text-[10.5px] text-[#B5A287] mt-0.5">{meta.desc}</p>
              </div>

              <div className="space-y-2">
                {options.map((opt) => {
                  const curLv = Math.max(0, gukgiBenefitLevels[opt.id] ?? 0);
                  const isMax = curLv >= opt.maxLevel;
                  const cost = getGukgiBenefitUpgradeCost(opt, curLv);
                  const canAfford =
                    !isMax &&
                    gold >= cost.goldCost &&
                    fame >= cost.fameCost &&
                    Boolean(onUpgradeGukgiBenefit);

                  return (
                    <div
                      key={opt.id}
                      className="rounded-lg border border-[#4A3B2B] bg-[#14100C] p-2.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-extrabold text-[#FFF0CE]">{opt.name}</span>
                          <span className="text-[10px] text-[#9E8B70] ml-1.5">{opt.hanja}</span>
                        </div>
                        <span
                          className="font-mono-num text-[10.5px] px-1.5 py-0.5 rounded bg-black/35 border border-[#5B4935] font-bold"
                          style={{ color: isMax ? '#86EFAC' : meta.accent }}
                        >
                          Lv.{curLv}/{opt.maxLevel}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-[#B8A488] leading-snug">{opt.summary}</p>
                      <div className="text-[10.5px] font-bold text-[#FDE68A]">{opt.perLevelLabel}</div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        {isMax ? (
                          <span className="text-[11px] font-extrabold text-[#86EFAC]">최대 단계 완성</span>
                        ) : (
                          <>
                            <div className="flex items-center gap-2 text-[10.5px] font-mono-num text-[#DFCCA9]">
                              <span className="inline-flex items-center gap-0.5 text-[#F5D689]">
                                <Coins className="w-3 h-3" />
                                {cost.goldCost.toLocaleString()}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-[#F3B962]">
                                <Award className="w-3 h-3" />
                                {cost.fameCost.toLocaleString()}
                              </span>
                            </div>
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => {
                                if (onUpgradeGukgiBenefit) {
                                  setFeedback(onUpgradeGukgiBenefit(opt.id));
                                }
                              }}
                              className={`px-3 py-1 rounded text-[11px] font-extrabold ${
                                canAfford
                                  ? 'bg-gradient-to-b from-[#C99C4A] to-[#946B24] hover:brightness-110 text-[#1A120A] cursor-pointer shadow'
                                  : 'bg-[#26201A] border border-[#3E342B] text-[#75685B] cursor-not-allowed'
                              }`}
                            >
                              {curLv === 0 ? '혜택 개방' : '강화'}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
GukgiBenefitPanel.displayName = 'GukgiBenefitPanel';
