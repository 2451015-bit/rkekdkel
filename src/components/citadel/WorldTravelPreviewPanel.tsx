import React, { useMemo, useState } from 'react';
import { Compass, Lock, Map as MapIcon, MapPin, Navigation } from 'lucide-react';
import { WORLD_TRAVEL_REGIONS } from '../../data/citadelFutureSystemsData';

export const WorldTravelPreviewPanel: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(WORLD_TRAVEL_REGIONS[0].id);

  const selectedRegion = useMemo(
    () => WORLD_TRAVEL_REGIONS.find((r) => r.id === selectedId) ?? WORLD_TRAVEL_REGIONS[0],
    [selectedId]
  );

  const routeEdges = useMemo(() => {
    const byId = new Map(WORLD_TRAVEL_REGIONS.map((r) => [r.id, r]));
    const seen = new Set<string>();
    const edges: { key: string; x1: number; y1: number; x2: number; y2: number }[] = [];
    for (const r of WORLD_TRAVEL_REGIONS) {
      for (const nextId of r.connectedTo) {
        const key = [r.id, nextId].sort().join('--');
        if (seen.has(key)) continue;
        const target = byId.get(nextId);
        if (!target) continue;
        seen.add(key);
        edges.push({ key, x1: r.x, y1: r.y, x2: target.x, y2: target.y });
      }
    }
    return edges;
  }, []);

  return (
    <div
      data-testid="citadel-world-travel-section"
      className="rounded-xl bg-gradient-to-b from-[#231A12] to-[#140F0A] border-2 border-[#8F7043]/75 overflow-hidden shadow-lg"
    >
      <div className="p-3.5 border-b border-[#6B5030] bg-gradient-to-r from-[#2D2115] via-[#21170E] to-[#17110B] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-lg border border-[#D4A853] bg-[#362614] flex items-center justify-center text-[#F5D689]">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-[#FFF2CF]">세계여행 · 천하 전도 완성</h3>
              <span className="px-2 py-0.5 rounded border border-[#E6BE68]/70 bg-[#4A3314] text-[10px] font-black text-[#FFE08A]">
                구현중
              </span>
            </div>
            <p className="text-[11px] text-[#CBB594]">
              9대 권역의 관도와 명승지를 측량해 천하 지도를 완성하는 탐사 시스템입니다. (출발 기능 준비 중)
            </p>
          </div>
        </div>
        <div className="px-3 py-1.5 rounded-lg border border-[#6E5333] bg-[#19120C] text-[11px] font-mono-num text-[#DFCCA9]">
          지도 완성도 <strong className="text-[#F5D689]">0 / {WORLD_TRAVEL_REGIONS.length}</strong> (0%)
        </div>
      </div>

      <div className="p-3.5 grid grid-cols-1 @3xl:grid-cols-5 gap-3">
        {/* Interactive Map Canvas */}
        <div className="@3xl:col-span-3 rounded-lg border border-[#6E5333] bg-[#121614] p-2.5 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-[#B8C4B8]">
            <span className="inline-flex items-center gap-1 font-bold text-[#DCE8DC]">
              <MapIcon className="w-3.5 h-3.5 text-[#D4A853]" />
              천하 측량 예정도 (노드 선택 가능)
            </span>
            <span className="text-[#E6C36B]">전체 기능 구현중</span>
          </div>

          <div className="relative w-full aspect-[16/10] rounded-lg border border-[#4E422E] bg-[radial-gradient(circle_at_50%_45%,#283124_0%,#192018_60%,#111510_100%)] overflow-hidden">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
              {routeEdges.map((e) => (
                <line
                  key={e.key}
                  x1={e.x1}
                  y1={e.y1}
                  x2={e.x2}
                  y2={e.y2}
                  stroke="#A68852"
                  strokeWidth="0.7"
                  strokeDasharray="2 1.8"
                  opacity="0.65"
                />
              ))}
            </svg>

            {WORLD_TRAVEL_REGIONS.map((region) => {
              const active = region.id === selectedRegion.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => setSelectedId(region.id)}
                  style={{ left: `${region.x}%`, top: `${region.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-md border text-[10px] font-extrabold whitespace-nowrap cursor-pointer transition-all shadow ${
                    active
                      ? 'bg-[#4E3717] border-[#F6D379] text-[#FFF7DF] scale-105 z-10'
                      : 'bg-[#1B1712]/92 border-[#7E653E] text-[#DFCCA9] hover:border-[#E6BE68]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#F5C76B]" />
                    {region.name.split(' · ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Region Detail Card */}
        <div className="@3xl:col-span-2 rounded-lg border border-[#6E5333] bg-[#1A130D] p-3 flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10.5px] font-bold text-[#CBB594]">{selectedRegion.province} · 난이도 {selectedRegion.difficulty}</div>
                <h4 className="text-sm font-extrabold text-[#FFF0CA]">{selectedRegion.name}</h4>
              </div>
              <span className="px-1.5 py-0.5 rounded border border-[#9E783A] bg-[#362511] text-[10px] font-bold text-[#F5D689] shrink-0">
                미개척 · 구현중
              </span>
            </div>

            <p className="text-[11.5px] leading-relaxed text-[#D8C7AE]">{selectedRegion.description}</p>

            <div className="space-y-1.5 text-[11px] bg-[#140E0A] border border-[#4D3B26] rounded-md p-2.5">
              <div className="flex justify-between gap-2">
                <span className="text-[#A89275]">대표 명소</span>
                <span className="font-bold text-[#F3DFB1] text-right">{selectedRegion.landmark}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#A89275]">특산 단서</span>
                <span className="font-bold text-[#9EDB9F] text-right">{selectedRegion.specialty}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#A89275]">측량 보상(예정)</span>
                <span className="font-bold text-[#F5D689] text-right">{selectedRegion.completionReward}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled
            className="w-full py-2 px-3 rounded-lg border border-[#6E5939] bg-[#261D14] text-[#9E8B70] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-not-allowed"
          >
            <Lock className="w-3.5 h-3.5" />
            <span><Navigation className="w-3 h-3 inline mr-1" />탐사대 출발 (구현중)</span>
          </button>
        </div>
      </div>

      {/* Region Index Strip */}
      <div className="px-3.5 pb-3.5 grid grid-cols-2 @xl:grid-cols-3 @3xl:grid-cols-5 gap-2">
        {WORLD_TRAVEL_REGIONS.map((region) => {
          const active = region.id === selectedRegion.id;
          return (
            <button
              key={region.id}
              type="button"
              onClick={() => setSelectedId(region.id)}
              className={`text-left p-2 rounded-md border cursor-pointer transition-colors ${
                active
                  ? 'border-[#E6BE68] bg-[#302316]'
                  : 'border-[#4D3B26] bg-[#18120D] hover:border-[#8D6F47]'
              }`}
            >
              <div className="text-[11px] font-bold text-[#F3DFB1] truncate">{region.name}</div>
              <div className="text-[10px] text-[#A89275] truncate">{region.province} · {region.difficulty}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
