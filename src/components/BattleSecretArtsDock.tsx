import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CloudLightning, Zap } from 'lucide-react';
import {
  LEGENDARY_SECRET_ARTS,
  WEATHER_PICK_OPTIONS,
  getLegendArtLevelSpec,
} from '../data/legendarySecretArts';
import {
  LegendarySecretArtId,
  LegendarySecretArtState,
  WeatherType,
} from '../types/game';
import { SmartImg } from './SmartImg';

interface BattleSecretArtsDockProps {
  secretArts: Record<LegendarySecretArtId, LegendarySecretArtState>;
  chargesUsed: Record<LegendarySecretArtId, number>;
  cooldowns: Record<LegendarySecretArtId, number>;
  currentWeather: WeatherType;
  disabled?: boolean;
  compact?: boolean;
  onActivateLegend: (id: LegendarySecretArtId, nextWeather?: WeatherType) => void;
}

export const BattleSecretArtsDock: React.FC<BattleSecretArtsDockProps> = ({
  secretArts,
  chargesUsed,
  cooldowns,
  currentWeather,
  disabled = false,
  compact = false,
  onActivateLegend,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [weatherMenuOpen, setWeatherMenuOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<LegendarySecretArtId | null>(null);

  const unlockedDefs = LEGENDARY_SECRET_ARTS.filter((def) => secretArts[def.id]?.unlocked);
  if (unlockedDefs.length === 0) return null;

  const hoveredDef = hoveredId ? unlockedDefs.find((d) => d.id === hoveredId) : null;
  const hoveredSpec = hoveredDef
    ? getLegendArtLevelSpec(hoveredDef.id, secretArts[hoveredDef.id]?.level ?? 1)
    : null;

  const handleClickLegend = (id: LegendarySecretArtId) => {
    const st = secretArts[id];
    const spec = getLegendArtLevelSpec(id, st.level);
    const remaining = Math.max(0, spec.maxChargesPerBattle - (chargesUsed[id] ?? 0));
    const cd = cooldowns[id] ?? 0;
    if (disabled || remaining <= 0 || cd > 0) return;

    if (id === 'yuji') {
      setWeatherMenuOpen((prev) => !prev);
      return;
    }
    setWeatherMenuOpen(false);
    onActivateLegend(id);
  };

  return (
    <div
      data-testid="battle-secret-arts-dock"
      className={`pointer-events-auto absolute z-[46] flex flex-col items-start select-none ${
        compact ? 'bottom-1 left-1 gap-1' : 'bottom-2 left-2 gap-1.5'
      }`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Weather Picker Popover for Yuji (우길) */}
      {weatherMenuOpen && !collapsed && (
        <div
          data-testid="secret-art-weather-picker"
          className="rounded-xl border border-[#38BDF8]/85 bg-[#081523]/97 p-2 shadow-[0_8px_28px_rgba(0,0,0,0.8)] space-y-1.5"
        >
          <div className="flex items-center justify-between gap-3 text-[10.5px] font-black text-[#BAE6FD]">
            <span className="inline-flex items-center gap-1">
              <CloudLightning className="w-3.5 h-3.5 text-[#FDE047]" />
              우길 · 기상 변경 (낙뢰 100% 발동)
            </span>
            <button
              type="button"
              onClick={() => setWeatherMenuOpen(false)}
              className="text-[#94A3B8] hover:text-white text-[10px] px-1 cursor-pointer"
            >
              닫기
            </button>
          </div>
          <div className="flex items-center gap-1">
            {WEATHER_PICK_OPTIONS.map((w) => {
              const isCurrent = w.id === currentWeather;
              return (
                <button
                  key={w.id}
                  type="button"
                  data-testid={`secret-art-weather-${w.id}`}
                  onClick={() => {
                    setWeatherMenuOpen(false);
                    onActivateLegend('yuji', w.id);
                  }}
                  className={`flex flex-col items-center justify-center px-2 py-1.5 rounded-lg border text-[10px] font-bold transition-all cursor-pointer min-w-[44px] ${
                    isCurrent
                      ? 'bg-[#1D4ED8]/80 border-[#FDE047] text-[#FEF08A] shadow'
                      : 'bg-[#0F243A]/90 border-[#38BDF8]/45 text-[#E0F2FE] hover:bg-[#1E3A5F] hover:border-[#7DD3FC]'
                  }`}
                  title={isCurrent ? `${w.label} 유지 + 천뢰 낙뢰 100% 발동` : `${w.label}(으)로 변경 + 천뢰 낙뢰 100% 발동`}
                >
                  <span className="text-sm leading-none">{w.badge}</span>
                  <span className="mt-0.5 leading-none">{w.label}</span>
                  <span className="inline-flex items-center text-[8px] text-[#FDE047] mt-0.5 leading-none">
                    <Zap className="w-2 h-2 mr-[1px]" />
                    100%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Lightweight Hover Tooltip */}
      {hoveredDef && hoveredSpec && !weatherMenuOpen && !collapsed && (
        <div
          className="max-w-[235px] rounded-lg border bg-[#0E1117]/97 px-2.5 py-1.5 shadow-xl pointer-events-none"
          style={{ borderColor: `${hoveredDef.accentBorder}CC` }}
        >
          <div className="flex items-center justify-between gap-2 text-[10.5px] font-black">
            <span style={{ color: hoveredDef.accentColor }}>
              {hoveredDef.title} {hoveredDef.name} Lv.{secretArts[hoveredDef.id].level}
            </span>
            <span className="text-[#E4D4BA] font-mono-num text-[9.5px]">
              {Math.max(0, hoveredSpec.maxChargesPerBattle - (chargesUsed[hoveredDef.id] ?? 0))}/
              {hoveredSpec.maxChargesPerBattle}회
            </span>
          </div>
          <div className="text-[10px] font-bold text-[#FFF5DC]">{hoveredDef.secretArtName}</div>
          <div className="text-[9.5px] text-[#CBD5E1] leading-snug mt-0.5">
            {hoveredSpec.summary}
          </div>
        </div>
      )}

      {/* Compact Horizontal Portrait Strip */}
      <div className={`flex items-center rounded-full border border-[#C69C4E]/65 bg-[#0D0A08]/92 shadow-[0_6px_18px_rgba(0,0,0,0.72)] ${
        compact ? 'gap-1 px-1 py-0.5' : 'gap-1.5 px-1.5 py-1'
      }`}>
        <button
          type="button"
          onClick={() => {
            setCollapsed((v) => !v);
            setWeatherMenuOpen(false);
          }}
          title={collapsed ? '전설 비기 초상화 펼치기' : '전설 비기 초상화 접기'}
          className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-full bg-[#241A10]/90 border border-[#8E6A32]/65 text-[9.5px] font-black text-[#F5D689] hover:text-white cursor-pointer"
        >
          <span>비기</span>
          {collapsed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>

        {!collapsed &&
          unlockedDefs.map((def) => {
            const st = secretArts[def.id];
            const spec = getLegendArtLevelSpec(def.id, st.level);
            const remaining = Math.max(0, spec.maxChargesPerBattle - (chargesUsed[def.id] ?? 0));
            const cd = cooldowns[def.id] ?? 0;
            const ready = !disabled && remaining > 0 && cd <= 0;

            return (
              <button
                key={def.id}
                type="button"
                data-testid={`battle-secret-art-btn-${def.id}`}
                onClick={() => handleClickLegend(def.id)}
                onMouseEnter={() => setHoveredId(def.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === def.id ? null : prev))}
                disabled={!ready}
                className={`relative rounded-full overflow-visible transition-transform ${
                  compact ? 'w-9 h-9' : 'w-11 h-11'
                } ${
                  ready
                    ? 'cursor-pointer hover:scale-110 active:scale-95'
                    : 'cursor-not-allowed opacity-55 grayscale-[0.55]'
                }`}
                title={`${def.title} ${def.name} · ${def.secretArtName} (Lv.${st.level})`}
              >
                <div
                  className="relative w-full h-full rounded-full overflow-hidden border-2 bg-[#090C12]"
                  style={{
                    borderColor: ready ? def.accentBorder : '#64748B',
                    boxShadow: ready
                      ? `0 0 12px ${def.accentBorder}88, inset 0 0 6px rgba(255,255,255,0.2)`
                      : 'none',
                  }}
                >
                  <SmartImg
                    src={def.portraitUrl}
                    alt={`${def.title} ${def.name}`}
                    className="w-full h-full object-cover scale-[1.08]"
                  />
                  {cd > 0 && (
                    <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-[10px] font-mono-num font-black text-[#FDE68A]">
                      {cd}T
                    </div>
                  )}
                  {remaining <= 0 && cd <= 0 && (
                    <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-[9px] font-black text-[#94A3B8]">
                      완료
                    </div>
                  )}
                </div>

                {/* Remaining charge micro badge */}
                <span
                  className={`absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 rounded-full font-mono-num text-[9px] font-black border shadow ${
                    ready
                      ? 'bg-[#0F172A] border-[#FDE047] text-[#FEF08A]'
                      : 'bg-[#1E293B] border-[#64748B] text-[#94A3B8]'
                  }`}
                >
                  {remaining}
                </span>

                {/* Compact name + level ribbon */}
                <span
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1 py-[0.5px] rounded bg-[#0A0806]/95 border border-[#C89F4E]/80 text-[8.5px] font-black text-[#FFF7DC] whitespace-nowrap leading-none shadow"
                >
                  {def.name}
                </span>
              </button>
            );
          })}
      </div>
    </div>
  );
};
