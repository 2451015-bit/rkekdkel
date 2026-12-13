import React from 'react';
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { BarChart3, X } from 'lucide-react';
import { DerivedStats } from '../../types/game';
import { computeHeroRadarAndPartyAverage } from '../../utils/combatMath';

interface HeroRadarModalProps {
  heroName: string;
  radarInfo: ReturnType<typeof computeHeroRadarAndPartyAverage>;
  derived: DerivedStats;
  compact: boolean;
  onClose: () => void;
}

export const HeroRadarModal: React.FC<HeroRadarModalProps> = React.memo(
  ({ heroName, radarInfo, derived, compact, onClose }) => {
    return (
      <div
        className="fixed inset-0 z-[105] bg-black/75 flex items-center justify-center p-2 @sm:p-4"
        onClick={onClose}
      >
        <div
          data-testid="hero-core-radar-card"
          className="w-full max-w-2xl max-h-[90%] flex flex-col rounded-lg bg-[#241B14] border-2 border-[#8F7043] shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="shrink-0 px-4 py-2.5 bg-gradient-to-r from-[#2D2016] via-[#402D1E] to-[#2D2016] border-b border-[#6E5333] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#D4A853]" />
              <span className="text-sm font-extrabold text-[#F5D689]">
                핵심 능력치 레이더 비교 ({heroName} vs {radarInfo.partySourceLabel}{' '}
                {radarInfo.partyCount}인 평균)
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-[#C8B18B] hover:text-white cursor-pointer"
              aria-label="닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-3 @sm:p-4 space-y-3">
            {/* 세부 전투 스탯 요약 */}
            <div className="grid grid-cols-3 @sm:grid-cols-6 gap-1.5 px-2.5 py-2 rounded border border-[#493726] bg-[#16100C] font-mono-num tabular-nums text-xs">
              <div>
                <span className="text-[#9E8B74] mr-1">회피</span>
                <strong className="text-[#7DD3FC]">{derived.evadeRate}%</strong>
              </div>
              <div>
                <span className="text-[#9E8B74] mr-1">치명</span>
                <strong className="text-[#F5C469]">{derived.critRate}%</strong>
              </div>
              <div>
                <span className="text-[#9E8B74] mr-1">치피</span>
                <strong className="text-[#F5B041]">{derived.critDmgPct}%</strong>
              </div>
              <div>
                <span className="text-[#9E8B74] mr-1">마방</span>
                <strong className="text-[#C794F0]">{derived.magDef}</strong>
              </div>
              <div>
                <span className="text-[#9E8B74] mr-1">리덕션</span>
                <strong className="text-[#5ED098]">{derived.dmgReductionPct}%</strong>
              </div>
              <div>
                <span className="text-[#9E8B74] mr-1">스턴</span>
                <strong className="text-[#86EFAC]">
                  +{derived.stunAccuracyPct}/{derived.stunResistPct}%
                </strong>
              </div>
            </div>

            <div className="grid grid-cols-1 @lg:grid-cols-[minmax(0,1fr)_190px] gap-3 items-center">
              <div className={`w-full min-w-0 ${compact ? 'h-[210px]' : 'h-[260px]'}`}>
                <ResponsiveContainer width="100%" height={compact ? 210 : 260}>
                  <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarInfo.data}>
                    <PolarGrid stroke="#4B392A" />
                    <PolarAngleAxis
                      dataKey="subject"
                      tick={{ fill: '#EDE0C8', fontSize: 11, fontWeight: 700 }}
                    />
                    <PolarRadiusAxis
                      angle={90}
                      domain={[0, radarInfo.data[0]?.fullMark ?? 120]}
                      tick={{ fill: '#9E8B74', fontSize: 9 }}
                      tickCount={4}
                    />
                    <Radar
                      name={heroName}
                      dataKey="heroValue"
                      stroke="#E5BC66"
                      strokeWidth={2}
                      fill="#E5BC66"
                      fillOpacity={0.34}
                    />
                    <Radar
                      name={`${radarInfo.partySourceLabel} 평균`}
                      dataKey="partyAvg"
                      stroke="#5ED098"
                      strokeWidth={2}
                      fill="#5ED098"
                      fillOpacity={0.2}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1A130D',
                        borderColor: '#7A5B32',
                        borderRadius: '6px',
                        fontSize: '11px',
                        color: '#F5ECD9',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '2px' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 @lg:grid-cols-1 gap-1.5 text-xs font-mono-num tabular-nums">
                {radarInfo.data.map((row) => {
                  const diff = Number((row.heroValue - row.partyAvg).toFixed(1));
                  return (
                    <div
                      key={row.statKey}
                      className="px-2.5 py-1.5 rounded border border-[#3E2E20] bg-[#1D150F] flex items-center justify-between gap-2"
                    >
                      <span className="text-[#C8B18B] font-semibold">{row.subject}</span>
                      <span className="flex items-center gap-1.5">
                        <strong className="text-[#F5ECD9]">{row.heroValue}</strong>
                        <span className="text-[#8E7C68]">/</span>
                        <span className="text-[#7DE0AE]">{row.partyAvg}</span>
                        <span
                          className={`text-[10.5px] font-bold ${
                            diff > 0
                              ? 'text-[#65D16E]'
                              : diff < 0
                              ? 'text-[#F07C67]'
                              : 'text-[#B7A68F]'
                          }`}
                        >
                          ({diff > 0 ? `+${diff}` : diff})
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
