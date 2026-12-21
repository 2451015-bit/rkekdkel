import React, { useMemo, useState } from 'react';
import { Shield, Swords, X, Compass, AlertTriangle, RotateCcw, Check } from 'lucide-react';
import type { FormationId, MissionDef } from '../types/game';
import {
  BATTLEFIELD_MUTATOR_ORDER,
  BATTLEFIELD_MUTATORS,
  CAMPAIGN_DIFFICULTIES,
  CAMPAIGN_DIFFICULTY_ORDER,
  CAMPAIGN_TACTICS_PRESETS,
  DEFAULT_CAMPAIGN_TACTICS,
  MAX_ACTIVE_MUTATORS,
  TACTIC_ORDER_LIST,
  TACTIC_ORDERS,
  analyzeMissionBossCounters,
  computeCampaignModifiers,
  evaluateCampaignThreat,
  evaluateFormationMatchup,
  toggleCampaignMutator,
  type BattlefieldMutatorDef,
  type CampaignTacticsState,
} from '../utils/tacticalExpansion2026';

interface CampaignDifficultyModalProps {
  open: boolean;
  onClose: () => void;
  tactics: CampaignTacticsState;
  onChangeTactics: (next: CampaignTacticsState) => void;
  mission: MissionDef;
  playerFormationId: FormationId;
  avgPartyLevel: number;
}

type MutatorFilter = 'ALL' | BattlefieldMutatorDef['category'];

const MUTATOR_FILTERS: MutatorFilter[] = [
  'ALL',
  '적 강화',
  '환경 변수',
  '전술 제약',
  '전리품',
];

export const CampaignDifficultyModal: React.FC<CampaignDifficultyModalProps> = ({
  open,
  onClose,
  tactics,
  onChangeTactics,
  mission,
  playerFormationId,
  avgPartyLevel,
}) => {
  const [mutatorFilter, setMutatorFilter] = useState<MutatorFilter>('ALL');

  const mods = useMemo(() => computeCampaignModifiers(tactics), [tactics]);
  const threat = useMemo(
    () => evaluateCampaignThreat(mission, avgPartyLevel, mods),
    [mission, avgPartyLevel, mods]
  );
  const formationMatchup = useMemo(
    () => evaluateFormationMatchup(playerFormationId, mission.enemyFormationId ?? 'SQUARE'),
    [playerFormationId, mission.enemyFormationId]
  );
  const bossGuide = useMemo(() => analyzeMissionBossCounters(mission), [mission]);

  const filteredMutators = useMemo(() => {
    const all = BATTLEFIELD_MUTATOR_ORDER.map((id) => BATTLEFIELD_MUTATORS[id]);
    if (mutatorFilter === 'ALL') return all;
    return all.filter((m) => m.category === mutatorFilter);
  }, [mutatorFilter]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="출정 난이도 및 군략 편성"
    >
      <div className="relative flex w-full max-w-4xl max-h-[90vh] flex-col overflow-hidden rounded-xl border border-[#5A442C] bg-[#14110D] text-[#EAE6DF] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#3D2F20] bg-[#1B150F] px-5 py-3.5 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#F5E6C8] truncate">
              출정 난이도 및 군략 편성
            </h2>
            <p className="text-xs text-[#A8967E] truncate">
              {mission.title} · 기준 난이도 {mission.difficulty} · 실효 위험도 {threat.effectiveDifficulty}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onChangeTactics({ ...DEFAULT_CAMPAIGN_TACTICS, mutatorIds: [] })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#493826] bg-[#211912] px-3 py-1.5 text-xs font-medium text-[#C8B89B] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>초기화</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="rounded-lg border border-[#493826] bg-[#211912] p-1.5 text-[#C8B89B] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-5">
          {/* Live Forecast & Presets Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-7 rounded-lg border border-[#3E3022] bg-[#1A1510] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#D6C5A8]">예상 전황 및 보상 배율</span>
                <span
                  className="font-mono-num font-bold whitespace-nowrap"
                  style={{ color: threat.accentColor }}
                >
                  위험도: {threat.rating}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 pt-1 font-mono-num">
                <div>
                  <div className="text-[11px] text-[#9A8972]">은화 예상</div>
                  <div className="text-sm font-bold text-[#F2C15A]">
                    {threat.estimatedGold.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#9A8972]">위명 예상</div>
                  <div className="text-sm font-bold text-[#76C7A0]">
                    {threat.estimatedFame.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#9A8972]">보상 배율</div>
                  <div className="text-sm font-bold text-[#FAF0DC]">
                    ×{mods.rewardMult.toFixed(2)}
                  </div>
                </div>
              </div>
              <p className="text-[11.5px] text-[#B7A68E] pt-1 border-t border-[#2E241A]">
                {threat.advice}
              </p>
            </div>

            <div className="lg:col-span-5 rounded-lg border border-[#3E3022] bg-[#1A1510] p-3.5 space-y-2">
              <div className="text-xs font-semibold text-[#D6C5A8]">빠른 군략 프리셋</div>
              <div className="grid grid-cols-3 gap-1.5">
                {CAMPAIGN_TACTICS_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onChangeTactics({
                        difficultyId: preset.state.difficultyId,
                        mutatorIds: [...preset.state.mutatorIds],
                        tacticOrderId: preset.state.tacticOrderId,
                      })
                    }
                    title={preset.description}
                    className="rounded-lg border border-[#4A3A28] bg-[#221B14] px-2 py-2 text-center hover:border-[#D4A853] transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#F5E6C8] whitespace-nowrap truncate">
                      {preset.name}
                    </div>
                    <div className="text-[10px] text-[#9A8972] mt-0.5 truncate">
                      {CAMPAIGN_DIFFICULTIES[preset.state.difficultyId].name}
                    </div>
                  </button>
                ))}
              </div>
              <div className="text-[11px] text-[#9A8972] pt-0.5">
                적 전군 체력 ×{mods.enemyHpMult.toFixed(2)} · 공격 ×{mods.enemyAtkMult.toFixed(2)} · 방어 ×{mods.enemyDefMult.toFixed(2)}
              </div>
            </div>
          </div>

          {/* 5 Global Difficulty Tiers */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#F5E6C8]">
                <Swords className="w-4 h-4 text-[#E5B85C]" />
                <span>전역 난이도 선택</span>
              </h3>
              <span className="text-[11px] text-[#9A8972]">5단계 실시간 스탯·보상 연동</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {CAMPAIGN_DIFFICULTY_ORDER.map((id) => {
                const def = CAMPAIGN_DIFFICULTIES[id];
                const active = tactics.difficultyId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChangeTactics({ ...tactics, difficultyId: id })}
                    className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#D4A853] bg-[#281E13]'
                        : 'border-[#382B1E] bg-[#18130E] hover:border-[#5C4730]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span
                        className="text-sm font-bold whitespace-nowrap"
                        style={{ color: def.accentColor }}
                      >
                        {def.name}
                      </span>
                      <span className="text-[10.5px] font-mono-num text-[#B7A68E] whitespace-nowrap">
                        {def.tierLabel}
                      </span>
                    </div>
                    <div className="mt-1.5 text-[11px] font-mono-num text-[#DFD1BC]">
                      보상 ×{def.rewardMult.toFixed(2)}
                    </div>
                    <div className="mt-0.5 text-[10.5px] font-mono-num text-[#9A8972]">
                      적 체력 ×{def.enemyHpMult.toFixed(2)}
                    </div>
                    <p className="mt-1.5 text-[10.5px] leading-snug text-[#A8967E] line-clamp-2">
                      {def.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 5 Tactic Orders */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#F5E6C8]">
                <Compass className="w-4 h-4 text-[#76B5E8]" />
                <span>개전 작전 명령</span>
              </h3>
              <span className="text-[11px] text-[#9A8972]">출정 직후 전군에 즉시 적용</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              {TACTIC_ORDER_LIST.map((id) => {
                const order = TACTIC_ORDERS[id];
                const active = tactics.tacticOrderId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChangeTactics({ ...tactics, tacticOrderId: id })}
                    className={`rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#76B5E8] bg-[#16212C]'
                        : 'border-[#382B1E] bg-[#18130E] hover:border-[#5C4730]'
                    }`}
                  >
                    <div
                      className="text-xs font-bold whitespace-nowrap"
                      style={{ color: order.accentColor }}
                    >
                      {order.name}
                    </div>
                    <p className="mt-1 text-[10.5px] leading-snug text-[#A8967E]">
                      {order.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 10 Battlefield Mutators */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#F5E6C8]">
                <AlertTriangle className="w-4 h-4 text-[#F07A59]" />
                <span>
                  전장 변이 조건 ({tactics.mutatorIds.length}/{MAX_ACTIVE_MUTATORS})
                </span>
              </h3>
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {MUTATOR_FILTERS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setMutatorFilter(cat)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      mutatorFilter === cat
                        ? 'bg-[#2E2317] text-[#F5E6C8]'
                        : 'text-[#9A8972] hover:text-[#DFD1BC]'
                    }`}
                  >
                    {cat === 'ALL' ? '전체' : cat}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredMutators.map((m) => {
                const active = tactics.mutatorIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeTactics(toggleCampaignMutator(tactics, m.id))}
                    className={`flex items-start justify-between gap-2.5 rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#E5B85C] bg-[#281E13]'
                        : 'border-[#382B1E] bg-[#18130E] hover:border-[#5C4730]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold" style={{ color: m.accentColor }}>
                          {m.name}
                        </span>
                        <span className="text-[#8E7E69]">· {m.category}</span>
                        <span className="font-mono-num text-[#F2C15A]">
                          +{m.rewardBonusPct}%
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-[#B7A68E]">
                        {m.summary}
                      </p>
                    </div>
                    <div
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        active
                          ? 'border-[#E5B85C] bg-[#E5B85C] text-[#14110D]'
                          : 'border-[#4D3D2D] bg-transparent text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Tactical Counter Intelligence: Formation & Boss Guide */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-[#2E241A]">
            <div className="rounded-lg border border-[#382B1E] bg-[#18130E] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-bold text-[#F5E6C8]">
                  <Shield className="w-3.5 h-3.5 text-[#5ED098]" />
                  <span>진형 상성 분석</span>
                </span>
                <span
                  className="font-bold whitespace-nowrap"
                  style={{ color: formationMatchup.accentColor }}
                >
                  {formationMatchup.label}
                </span>
              </div>
              <div className="text-[11px] text-[#9A8972]">
                아군 {formationMatchup.playerArchetype} vs 적 {formationMatchup.enemyArchetype}
              </div>
              <p className="text-[11.5px] leading-snug text-[#C8B89B]">
                {formationMatchup.tip}
              </p>
            </div>

            <div className="rounded-lg border border-[#382B1E] bg-[#18130E] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#F5E6C8]">
                  보스 파훼 가이드 · {bossGuide.bossName}
                </span>
                <span className="text-[#9A8972] whitespace-nowrap">
                  {bossGuide.bossClassLabel} · {bossGuide.bossElementLabel}
                </span>
              </div>
              <div className="text-[11px] text-[#DFD1BC]">
                권장 속성 <strong className="text-[#5ED098]">{bossGuide.recommendedElementLabel}</strong> ·{' '}
                {bossGuide.recommendedClassTip}
              </div>
              <p className="text-[11.5px] leading-snug text-[#A8967E]">
                {bossGuide.cautionText}
              </p>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[#3D2F20] bg-[#1B150F] px-5 py-3 shrink-0">
          <div className="text-xs text-[#B7A68E] truncate">
            선택 적용됨: <strong className="text-[#F5E6C8]">{mods.difficulty.name}</strong>
            {mods.mutators.length > 0 && ` · 변이 ${mods.mutators.map((m) => m.name).join(', ')}`}
            {` · ${mods.tacticOrder.name}`}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#D4A853] px-5 py-2 text-xs font-bold text-[#14110D] hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            적용 후 닫기
          </button>
        </div>
      </div>
    </div>
  );
};
