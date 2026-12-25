import React, { useMemo, useState } from 'react';
import {
  CloudLightning,
  Flame,
  Lock,
  Shield,
  Sparkles,
  Star,
  Zap,
  Check,
  ArrowUpCircle,
} from 'lucide-react';
import {
  LEGENDARY_SECRET_ARTS,
  MAX_LEGENDARY_SECRET_ART_LEVEL,
  WEATHER_PICK_OPTIONS,
  getLegendArtLevelSpec,
  normalizeLegendarySecretArtsState,
} from '../data/legendarySecretArts';
import { LegendarySecretArtId, LegendarySecretArtState } from '../types/game';
import { SmartImg } from './SmartImg';

interface LegendarySecretArtsPanelProps {
  gold: number;
  classManuals: number;
  refinementStones: number;
  legendarySecretArts?: Partial<Record<LegendarySecretArtId, LegendarySecretArtState>>;
  onUnlockSecretArt?: (id: LegendarySecretArtId) => { ok: boolean; message: string };
  onUpgradeSecretArt?: (id: LegendarySecretArtId) => { ok: boolean; message: string };
}

function getLegendIcon(id: LegendarySecretArtId, className = 'w-4 h-4') {
  switch (id) {
    case 'yuji':
      return <CloudLightning className={className} />;
    case 'zuoci':
      return <Shield className={className} />;
    case 'nanhua':
      return <Flame className={className} />;
    case 'zixu':
      return <Sparkles className={className} />;
  }
}

export const LegendarySecretArtsPanel: React.FC<LegendarySecretArtsPanelProps> = ({
  gold,
  classManuals,
  refinementStones,
  legendarySecretArts,
  onUnlockSecretArt,
  onUpgradeSecretArt,
}) => {
  const [selectedId, setSelectedId] = useState<LegendarySecretArtId>('yuji');
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  const normalized = useMemo(
    () => normalizeLegendarySecretArtsState(legendarySecretArts),
    [legendarySecretArts]
  );

  const unlockedCount = useMemo(
    () => LEGENDARY_SECRET_ARTS.filter((def) => normalized[def.id]?.unlocked).length,
    [normalized]
  );

  const selectedDef =
    LEGENDARY_SECRET_ARTS.find((d) => d.id === selectedId) ?? LEGENDARY_SECRET_ARTS[0];
  const selectedState = normalized[selectedDef.id];
  const currentSpec = getLegendArtLevelSpec(selectedDef.id, selectedState.level);
  const nextLv = selectedState.level + 1;
  const isMaxLevel = selectedState.level >= MAX_LEGENDARY_SECRET_ART_LEVEL;
  const nextCost = !isMaxLevel ? selectedDef.upgradeCosts[nextLv] : null;
  const nextSpec = !isMaxLevel ? getLegendArtLevelSpec(selectedDef.id, nextLv) : null;

  const canAffordUnlock =
    gold >= selectedDef.unlockCostGold &&
    classManuals >= selectedDef.unlockCostManuals &&
    refinementStones >= selectedDef.unlockCostStones;

  const canAffordUpgrade = nextCost
    ? gold >= nextCost.gold &&
      classManuals >= nextCost.manuals &&
      refinementStones >= nextCost.stones
    : false;

  const handleUnlock = () => {
    if (!onUnlockSecretArt) return;
    const res = onUnlockSecretArt(selectedDef.id);
    setFeedback({ text: res.message, ok: res.ok });
  };

  const handleUpgrade = () => {
    if (!onUpgradeSecretArt) return;
    const res = onUpgradeSecretArt(selectedDef.id);
    setFeedback({ text: res.message, ok: res.ok });
  };

  return (
    <div data-testid="secret-arts-panel" className="space-y-3.5 pb-4">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-xl border border-[#A88546]/75 bg-gradient-to-r from-[#1A1024] via-[#121A2B] to-[#1D120D] px-4 py-3 shadow-xl">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#4C1D95]/70 border border-[#C084FC]/70 text-[10px] font-black text-[#F3E8FF] tracking-wide">
                <Sparkles className="w-3 h-3" />
                비기(秘技) · 사대전설
              </span>
              <span className="text-[11px] font-mono-num font-bold text-[#F5D689]">
                습득 {unlockedCount} / {LEGENDARY_SECRET_ARTS.length}
              </span>
            </div>
            <h2 className="text-sm @lg:text-base font-black text-[#FFF5DC] tracking-tight">
              전설 속 사대 기인 — 전장 좌하단 초상화 클릭 발동
            </h2>
            <p className="text-[11px] text-[#C8C0B4]">
              습득한 전설은 전투 진입 시 전장 화면 맨 왼쪽 아래에 초상화로 나타나며, 전장을 가리지 않는 크기로 클릭 즉시 비기를 발동합니다.
            </p>
          </div>
          {feedback && (
            <div
              className={`px-3 py-1.5 rounded-lg border text-xs font-bold ${
                feedback.ok
                  ? 'bg-[#0F3527]/90 border-[#34D399]/80 text-[#D1FAE5]'
                  : 'bg-[#451412]/90 border-[#F87171]/80 text-[#FEE2E2]'
              }`}
            >
              {feedback.text}
            </div>
          )}
        </div>
      </div>

      {/* 4 Legend Cards Selector */}
      <div className="grid grid-cols-2 @lg:grid-cols-4 gap-2.5">
        {LEGENDARY_SECRET_ARTS.map((def) => {
          const st = normalized[def.id];
          const isSelected = def.id === selectedDef.id;
          return (
            <button
              key={def.id}
              type="button"
              data-testid={`secret-art-card-${def.id}`}
              onClick={() => {
                setSelectedId(def.id);
                setFeedback(null);
              }}
              className={`group relative overflow-hidden rounded-xl border-2 text-left transition-all cursor-pointer p-2 flex flex-col gap-2 ${
                isSelected
                  ? 'bg-gradient-to-b from-[#2A1D12] to-[#130E0A] shadow-[0_0_20px_rgba(242,193,78,0.28)] scale-[1.01]'
                  : 'bg-gradient-to-b from-[#19130F] to-[#0E0A07] border-[#4F3B24] hover:border-[#A98245]'
              }`}
              style={{
                borderColor: isSelected ? def.accentBorder : undefined,
              }}
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-white/15 bg-[#090C12]">
                <SmartImg
                  src={def.portraitUrl}
                  alt={`${def.title} ${def.name}`}
                  className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                    st.unlocked ? '' : 'grayscale-[0.55] brightness-[0.72]'
                  }`}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/85 to-transparent" />
                <span
                  className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-black border shadow"
                  style={{
                    backgroundColor: def.accentBg,
                    borderColor: def.accentBorder,
                    color: def.accentColor,
                  }}
                >
                  {getLegendIcon(def.id, 'w-3 h-3')}
                  {def.elementLabel}
                </span>
                <span
                  className={`absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono-num font-black border ${
                    st.unlocked
                      ? 'bg-[#143928]/92 border-[#4ADE80]/80 text-[#BBF7D0]'
                      : 'bg-[#1C1917]/90 border-[#78716C]/70 text-[#D6D3D1]'
                  }`}
                >
                  {st.unlocked ? (
                    <>
                      <Star className="w-2.5 h-2.5 fill-current" />
                      Lv.{st.level}
                    </>
                  ) : (
                    <>
                      <Lock className="w-2.5 h-2.5" />
                      미습득
                    </>
                  )}
                </span>
                <div className="absolute inset-x-1.5 bottom-1 flex items-end justify-between gap-1">
                  <div>
                    <div className="text-[10px] font-bold opacity-85" style={{ color: def.accentColor }}>
                      {def.title}
                    </div>
                    <div className="text-sm font-black text-white leading-tight drop-shadow">
                      {def.name}
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-[10.5px] font-bold text-[#E6D6B8] truncate">
                {def.roleLabel}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Legend Spotlight */}
      <div
        className="rounded-xl border-2 bg-gradient-to-br from-[#19120D] via-[#121621] to-[#110C09] p-3.5 @lg:p-4 shadow-2xl"
        style={{ borderColor: `${selectedDef.accentBorder}B0` }}
      >
        <div className="grid grid-cols-1 @lg:grid-cols-[240px_1fr] gap-4">
          {/* Left Portrait + Quick Status */}
          <div className="flex flex-col gap-2.5">
            <div
              className="relative aspect-square w-full overflow-hidden rounded-xl border-2 bg-[#090C12] shadow-lg"
              style={{
                borderColor: selectedDef.accentBorder,
                boxShadow: `0 0 24px ${selectedDef.accentBorder}40`,
              }}
            >
              <SmartImg
                src={selectedDef.portraitUrl}
                alt={`${selectedDef.title} ${selectedDef.name}`}
                className="w-full h-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
              <div className="absolute inset-x-3 bottom-2.5">
                <div className="text-[11px] font-bold" style={{ color: selectedDef.accentColor }}>
                  {selectedDef.title} · {selectedDef.epithet}
                </div>
                <div className="text-xl font-black text-[#FFF9EB] drop-shadow">
                  {selectedDef.name}
                </div>
              </div>
            </div>

            {/* Action Box: Unlock or Upgrade */}
            {!selectedState.unlocked ? (
              <div className="rounded-lg border border-[#7A5B32] bg-[#160F09]/95 p-2.5 space-y-2">
                <div className="text-[11px] font-black text-[#F5D689]">습득 필요 자원</div>
                <div className="grid grid-cols-3 gap-1.5 text-[10.5px] font-mono-num">
                  <div className="rounded bg-black/45 border border-white/10 px-1.5 py-1 text-center">
                    <div className="text-[#A89E8E]">은화</div>
                    <div className={gold >= selectedDef.unlockCostGold ? 'text-[#FDE047] font-bold' : 'text-[#FCA5A5] font-bold'}>
                      {selectedDef.unlockCostGold.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded bg-black/45 border border-white/10 px-1.5 py-1 text-center">
                    <div className="text-[#A89E8E]">교본</div>
                    <div className={classManuals >= selectedDef.unlockCostManuals ? 'text-[#6EE7B7] font-bold' : 'text-[#FCA5A5] font-bold'}>
                      {selectedDef.unlockCostManuals}
                    </div>
                  </div>
                  <div className="rounded bg-black/45 border border-white/10 px-1.5 py-1 text-center">
                    <div className="text-[#A89E8E]">연마석</div>
                    <div className={refinementStones >= selectedDef.unlockCostStones ? 'text-[#9EE8FF] font-bold' : 'text-[#FCA5A5] font-bold'}>
                      {selectedDef.unlockCostStones}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="secret-art-unlock-btn"
                  disabled={!canAffordUnlock}
                  onClick={handleUnlock}
                  className={`w-full py-2 rounded-lg text-xs font-black border transition-all cursor-pointer ${
                    canAffordUnlock
                      ? 'bg-gradient-to-b from-[#E5B85A] to-[#B07E23] border-[#FFF1B5] text-[#1C1206] hover:brightness-110'
                      : 'bg-[#29221C] border-[#524334] text-[#8E8172] cursor-not-allowed'
                  }`}
                >
                  {canAffordUnlock ? `${selectedDef.name} 비기 습득하기` : '자원 부족'}
                </button>
              </div>
            ) : isMaxLevel ? (
              <div className="rounded-lg border border-[#F3CA67]/80 bg-[#2C1F0E]/95 p-2.5 text-center space-y-1">
                <div className="inline-flex items-center gap-1 text-xs font-black text-[#FFE899]">
                  <Check className="w-4 h-4" />
                  최고 경지 (Lv.5) 달성
                </div>
                <div className="text-[10.5px] text-[#E6D4B0]">
                  전장 발동 누적 {selectedState.totalActivations ?? 0}회
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-[#7A5B32] bg-[#160F09]/95 p-2.5 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-black text-[#F5D689]">
                  <span>연마 Lv.{selectedState.level} → Lv.{nextLv}</span>
                  <span className="font-mono-num text-[#7DD3FC]">
                    누적 {selectedState.totalActivations ?? 0}회
                  </span>
                </div>
                {nextCost && (
                  <div className="grid grid-cols-3 gap-1.5 text-[10.5px] font-mono-num">
                    <div className="rounded bg-black/45 border border-white/10 px-1.5 py-1 text-center">
                      <div className="text-[#A89E8E]">은화</div>
                      <div className={gold >= nextCost.gold ? 'text-[#FDE047] font-bold' : 'text-[#FCA5A5] font-bold'}>
                        {nextCost.gold.toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded bg-black/45 border border-white/10 px-1.5 py-1 text-center">
                      <div className="text-[#A89E8E]">교본</div>
                      <div className={classManuals >= nextCost.manuals ? 'text-[#6EE7B7] font-bold' : 'text-[#FCA5A5] font-bold'}>
                        {nextCost.manuals}
                      </div>
                    </div>
                    <div className="rounded bg-black/45 border border-white/10 px-1.5 py-1 text-center">
                      <div className="text-[#A89E8E]">연마석</div>
                      <div className={refinementStones >= nextCost.stones ? 'text-[#9EE8FF] font-bold' : 'text-[#FCA5A5] font-bold'}>
                        {nextCost.stones}
                      </div>
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  data-testid="secret-art-upgrade-btn"
                  disabled={!canAffordUpgrade}
                  onClick={handleUpgrade}
                  className={`w-full py-2 rounded-lg text-xs font-black border inline-flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    canAffordUpgrade
                      ? 'bg-gradient-to-b from-[#38BDF8] to-[#1D4ED8] border-[#BAE6FD] text-white hover:brightness-110'
                      : 'bg-[#29221C] border-[#524334] text-[#8E8172] cursor-not-allowed'
                  }`}
                >
                  <ArrowUpCircle className="w-3.5 h-3.5" />
                  {canAffordUpgrade ? `Lv.${nextLv} 비기 연마` : '자원 부족'}
                </button>
              </div>
            )}
          </div>

          {/* Right Details & Level Roadmap */}
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-black"
                  style={{
                    backgroundColor: selectedDef.accentBg,
                    borderColor: selectedDef.accentBorder,
                    color: selectedDef.accentColor,
                  }}
                >
                  {getLegendIcon(selectedDef.id, 'w-3.5 h-3.5')}
                  {selectedDef.secretArtName}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-black/45 border border-white/15 text-[10.5px] font-mono-num text-[#E4D4BA]">
                  전투당 {currentSpec.maxChargesPerBattle}회 · 재사용 {currentSpec.cooldownTurns}턴
                </span>
                {selectedDef.id === 'yuji' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#172554]/90 border border-[#60A5FA]/80 text-[10.5px] font-black text-[#DBEAFE]">
                    <Zap className="w-3 h-3 text-[#FDE047]" />
                    날씨 변경 시 낙뢰 100% 확정 · 턴당 {currentSpec.passiveLightningChancePct}% 자동 낙뢰
                  </span>
                )}
              </div>
              <p className="text-xs text-[#E8DFCE] leading-relaxed">{selectedDef.lore}</p>
              <div className="rounded-lg bg-black/35 border border-[#6E512B]/60 px-2.5 py-1.5 text-[11px] text-[#F5D689]">
                발동 안내: {selectedDef.activationHint}
              </div>
            </div>

            {selectedDef.id === 'yuji' && (
              <div className="rounded-lg border border-[#38BDF8]/45 bg-[#0A1929]/80 p-2.5 space-y-1.5">
                <div className="text-[11px] font-black text-[#BAE6FD]">
                  우길 기상 제어 — 전환 가능 5대 날씨 (전환 즉시 천뢰 100% 발동)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {WEATHER_PICK_OPTIONS.map((w) => (
                    <span
                      key={w.id}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#0F243A] border border-[#38BDF8]/40 text-[11px] font-bold text-[#E0F2FE]"
                    >
                      <span>{w.badge}</span>
                      <span>{w.label}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Next level preview */}
            {nextSpec && selectedState.unlocked && (
              <div className="rounded-lg border border-[#38BDF8]/50 bg-[#0D2136]/65 px-3 py-2 text-[11px] text-[#E0F2FE]">
                <span className="font-black text-[#7DD3FC]">다음 단계 (Lv.{nextLv}) 추가 효과: </span>
                {nextSpec.specialFeature} — {nextSpec.summary}
              </div>
            )}

            {/* Level 1-5 Progression Table */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-black text-[#D4A853]">단계별 특수 기능 성장표 (Lv.1 ~ Lv.5)</div>
              <div className="space-y-1.5">
                {selectedDef.levels.map((spec) => {
                  const isCurrent = selectedState.unlocked && selectedState.level === spec.level;
                  const isReached = selectedState.unlocked && selectedState.level >= spec.level;
                  return (
                    <div
                      key={spec.level}
                      className={`flex flex-col @sm:flex-row @sm:items-center gap-1.5 @sm:gap-3 rounded-lg border px-2.5 py-2 text-[11px] transition-colors ${
                        isCurrent
                          ? 'bg-[#281E12] border-[#F3CA67] text-[#FFF8E1]'
                          : isReached
                          ? 'bg-[#13241C]/75 border-[#34D399]/45 text-[#D1FAE5]'
                          : 'bg-black/35 border-[#403224] text-[#B8AC99]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 shrink-0 @sm:w-[138px]">
                        <span
                          className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded font-mono-num font-black text-[10px] ${
                            isCurrent
                              ? 'bg-[#E5B85A] text-[#1A1208]'
                              : isReached
                              ? 'bg-[#166534] text-[#DCFCE7]'
                              : 'bg-[#29221C] text-[#9E9281]'
                          }`}
                        >
                          Lv.{spec.level}
                        </span>
                        <span className="font-bold truncate">{spec.specialFeature}</span>
                      </div>
                      <div className="flex-1 leading-snug">{spec.summary}</div>
                      <div className="shrink-0 font-mono-num text-[10px] opacity-80">
                        {spec.maxChargesPerBattle}회 / 쿨{spec.cooldownTurns}턴
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
