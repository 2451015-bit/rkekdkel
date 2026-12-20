import React, { useMemo, useState } from 'react';
import { Bot, Lock, Scale, TrendingDown, TrendingUp, Trophy, Minus } from 'lucide-react';
import {
  CARAVAN_MARKET_TRENDS,
  RIVAL_AI_CARAVANS,
} from '../../data/citadelFutureSystemsData';

export const CaravanRivalryPreviewPanel: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(RIVAL_AI_CARAVANS[0].id);
  const selectedGuild = useMemo(
    () => RIVAL_AI_CARAVANS.find((g) => g.id === selectedId) ?? RIVAL_AI_CARAVANS[0],
    [selectedId]
  );

  return (
    <div
      data-testid="citadel-caravan-section"
      className="rounded-xl bg-gradient-to-b from-[#231A12] to-[#140F0A] border-2 border-[#8F7043]/75 overflow-hidden shadow-lg"
    >
      <div className="p-3.5 border-b border-[#6B5030] bg-gradient-to-r from-[#2D2115] via-[#21170E] to-[#17110B] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-lg border border-[#D4A853] bg-[#362614] flex items-center justify-center text-[#F5D689]">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-[#FFF2CF]">상단 경영 · 경쟁 AI 상단</h3>
              <span className="px-2 py-0.5 rounded border border-[#E6BE68]/70 bg-[#4A3314] text-[10px] font-black text-[#FFE08A]">
                구현중
              </span>
            </div>
            <p className="text-[11px] text-[#CBB594]">
              천하 4대 AI 경쟁 상단과 시세·교역로를 두고 겨루는 상단 시스템입니다. (실시간 경쟁 로직 구현중)
            </p>
          </div>
        </div>
        <div className="px-3 py-1.5 rounded-lg border border-[#6E5333] bg-[#19120C] text-[11px] font-mono-num text-[#DFCCA9] inline-flex items-center gap-1.5">
          <Bot className="w-3.5 h-3.5 text-[#7DD3FC]" />
          <span>경쟁 AI 상단 <strong className="text-[#F5D689]">{RIVAL_AI_CARAVANS.length}개</strong> 편성 대기</span>
        </div>
      </div>

      <div className="p-3.5 grid grid-cols-1 @3xl:grid-cols-5 gap-3">
        {/* Rival AI Leaderboard */}
        <div className="@3xl:col-span-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#E6CF9B]">
            <span className="inline-flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-[#F5C76B]" />
              천하 상단 세력 순위표 (AI 경쟁 시뮬레이션 예정)
            </span>
            <span className="text-[#A89275]">내 상단: 창설 대기</span>
          </div>

          <div className="space-y-1.5">
            {RIVAL_AI_CARAVANS.map((guild, idx) => {
              const active = guild.id === selectedGuild.id;
              return (
                <button
                  key={guild.id}
                  type="button"
                  onClick={() => setSelectedId(guild.id)}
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
                        <span className="text-xs font-extrabold text-[#FFF0CA] truncate">{guild.name}</span>
                        <span className="px-1.5 py-[1px] rounded bg-[#152836] border border-[#3E7699] text-[9.5px] font-bold text-[#9ED8FF] shrink-0">
                          {guild.factionStyle}
                        </span>
                      </div>
                      <div className="text-[10.5px] text-[#CBB594] truncate">
                        {guild.leader} · 주력 항로: {guild.targetRoute}
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono-num text-[11px] shrink-0">
                    <div className="font-extrabold text-[#F5D689]">자산 {guild.wealthIndex.toLocaleString()}</div>
                    <div className="text-[10px] text-[#B5A082]">호위력 {guild.fleetPower} · 신뢰 {guild.reputation}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected AI Guild Detail & Controls */}
        <div className="@3xl:col-span-2 rounded-lg border border-[#6E5333] bg-[#1A130D] p-3 flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10.5px] font-bold text-[#9ED8FF]">{selectedGuild.factionStyle}</div>
                <h4 className="text-sm font-extrabold text-[#FFF0CA]">{selectedGuild.name}</h4>
              </div>
              <span className="px-1.5 py-0.5 rounded border border-[#9E783A] bg-[#362511] text-[10px] font-bold text-[#F5D689] shrink-0">
                구현중
              </span>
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

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled
              className="py-2 px-2 rounded-lg border border-[#6E5939] bg-[#261D14] text-[#9E8B70] text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-not-allowed"
            >
              <Lock className="w-3 h-3" />
              <span>상단 파견 (구현중)</span>
            </button>
            <button
              type="button"
              disabled
              className="py-2 px-2 rounded-lg border border-[#6E5939] bg-[#261D14] text-[#9E8B70] text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-not-allowed"
            >
              <Lock className="w-3 h-3" />
              <span>경쟁 입찰 (구현중)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Market Trend Preview */}
      <div className="px-3.5 pb-3.5">
        <div className="text-[11px] font-bold text-[#E6CF9B] mb-1.5">주요 교역 품목 시세 예고 (구현중)</div>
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
  );
};
