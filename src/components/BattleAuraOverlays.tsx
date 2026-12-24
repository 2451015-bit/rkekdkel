import React from 'react';
import { Sparkles, X, Eye, EyeOff, Users, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { BattleUnit, TerrainType } from '../types/game';
import {
  BATTLE_AURA_DEFS,
  BATTLE_AURA_ORDER,
  BattleAuraTierId,
  computeUnitRankOrb,
  resolveUnitBattleAura,
} from '../utils/battleAuraSystem';
import { resolveOptimizedAssetUrl } from '../utils/assetUrl';

interface BattleAuraLegendModalProps {
  auraEnabled: boolean;
  onToggleAura: () => void;
  auraCounts: Record<BattleAuraTierId, number>;
  onClose: () => void;
}

/**
 * Aura System Specification & Settings Modal matching Screenshot 1 verbatim:
 * 군주(황금) → 군사(하늘) → 통솔95+(은백) → 무력95+(빨강) → 지력95+(초록) → 매력95+(핑크)
 */
export const BattleAuraLegendModal: React.FC<BattleAuraLegendModalProps> = React.memo(({
  auraEnabled,
  onToggleAura,
  auraCounts,
  onClose,
}) => {
  const totalAuraUnits = Object.values(auraCounts).reduce((a, b) => a + b, 0);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3"
    >
      <div
        data-testid="battle-aura-legend-modal"
        onClick={(e) => e.stopPropagation()}
        className="anim-rpg-modal w-full max-w-md rounded-xl border-2 border-[#9B7A46] bg-gradient-to-b from-[#1E1710] to-[#120D09] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#4A3824] bg-gradient-to-r from-[#2A1F14] via-[#38291A] to-[#2A1F14]">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-[#FACC15] shrink-0" />
            <h3 className="text-sm font-bold text-[#FAF0DC] truncate">전장 오라 시스템</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1 rounded text-[#D4A853] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 text-xs text-[#E3D7C3]">
          <p className="leading-relaxed text-[#CFC0A8]">
            전장에서 위험한 적 부대와 핵심 지휘관을 한눈에 식별할 수 있도록 능력과 역할에 따라 서로 다른 색상의 오라가 발현됩니다.
            <span className="block mt-1 text-[#F5D689]">
              모니터 화면(뷰포트) 안 부대만 오라가 발현되어 시인성과 성능을 함께 확보합니다.
            </span>
          </p>

          <div className="flex items-center justify-between rounded-lg border border-[#4D3B26] bg-[#16110C] px-3 py-2">
            <div>
              <div className="font-bold text-[#FAF0DC]">오라 표시 설정</div>
              <div className="text-[11px] text-[#A89780] font-mono-num">
                현재 전장 오라 부대 {totalAuraUnits}기
              </div>
            </div>
            <button
              type="button"
              data-testid="aura-modal-toggle-btn"
              onClick={onToggleAura}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-bold text-xs cursor-pointer transition-colors ${
                auraEnabled
                  ? 'bg-[#2C241B] border-[#7C6A52] text-[#F5EFE2]'
                  : 'bg-[#20242C] border-[#4B5563] text-[#9CA3AF]'
              }`}
            >
              {auraEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {auraEnabled ? '오라 ON' : '오라 OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-[#D4A853]">
              우선순위: 군주 → 군사 → 통솔 → 무력 → 지력 → 매력
            </div>
            {BATTLE_AURA_ORDER.map((id) => {
              const def = BATTLE_AURA_DEFS[id];
              const count = auraCounts[id] ?? 0;
              return (
                <div
                  key={id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#322619] bg-[#130F0B] px-2.5 py-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 border"
                      style={{
                        backgroundColor: def.primaryHex,
                        borderColor: '#FFFBEB',
                        boxShadow: `0 0 8px ${def.glowHex}`,
                      }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-bold" style={{ color: def.textHex }}>
                        <span>{def.priority}. {def.shortLabel}</span>
                        <span className="text-[10.5px] opacity-85">({def.colorName})</span>
                      </div>
                      <div className="text-[10.5px] text-[#A89780] truncate">{def.threatNote}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 font-mono-num">
                    <div className="text-[10.5px] text-[#DFC48C]">{def.conditionText}</div>
                    <div className="text-[10px] font-bold" style={{ color: def.primaryHex }}>
                      전장 {count}기
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
});

interface BattleTopRightStatusStripProps {
  gradeLabel: string;
  gradeColor: string;
  turn: number;
  defeatedEnemies: number;
  totalEnemies: number;
  duelAvailable: boolean;
  auraCount: number;
  auraEnabled: boolean;
  featuredUnit?: BattleUnit;
  onOpenAuraModal: () => void;
}

/**
 * Brushed dark-steel 4-column tactical status panel matching Photo 6:
 * 종합순위 / 레벨(장수 초상화 + Lv) / 부대격파 / 일기토·오라
 */
export const BattleTopRightStatusStrip: React.FC<BattleTopRightStatusStripProps> = React.memo(({
  gradeLabel,
  gradeColor,
  turn,
  defeatedEnemies,
  totalEnemies,
  duelAvailable,
  auraCount,
  auraEnabled,
  featuredUnit,
  onOpenAuraModal,
}) => {
  const hpPct = featuredUnit
    ? Math.max(0, Math.min(100, Math.round((featuredUnit.hp / Math.max(1, featuredUnit.stats.maxHp)) * 100)))
    : 0;
  const spPct = featuredUnit
    ? Math.max(0, Math.min(100, Math.round((featuredUnit.sp / Math.max(1, featuredUnit.stats.maxSp)) * 100)))
    : 0;
  return (
  <div
    data-testid="battle-top-right-status"
    className="pointer-events-auto classic-lacquer-panel flex items-stretch rounded-[6px] overflow-hidden text-[10px] select-none"
  >
    <div className="px-2 py-1 border-r border-[#5D4930]/80 flex flex-col items-center justify-between min-w-[52px]">
      <span className="text-[8.5px] font-bold text-[#E6D4B2] border-b border-[#5D4930]/65 w-full text-center pb-0.5 leading-tight tracking-wide">종합순위</span>
      <span className="font-mono-num text-[14px] font-black leading-tight my-auto" style={{ color: gradeColor }}>
        {gradeLabel}
      </span>
      <span className="text-[8px] font-mono-num text-[#B5A48A] leading-none">{turn}턴</span>
    </div>

    <div className="px-2 py-1 border-r border-[#5D4930]/80 flex flex-col items-center justify-between min-w-[70px]">
      <span className="text-[8.5px] font-bold text-[#E6D4B2] border-b border-[#5D4930]/65 w-full text-center pb-0.5 leading-tight tracking-wide">주장·지휘</span>
      {featuredUnit ? (
        <div className="flex flex-col items-center gap-0.5 pt-0.5 w-full">
          {featuredUnit.portraitUrl ? (
            <img
              src={resolveOptimizedAssetUrl(featuredUnit.portraitUrl)}
              alt={featuredUnit.name}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                const raw = featuredUnit.portraitUrl;
                if (!raw) return;
                const img = e.currentTarget;
                if (img.dataset.failedSrc !== raw && img.src !== raw) {
                  img.dataset.failedSrc = raw;
                  img.src = raw;
                }
              }}
              className="battle-portrait-crisp w-10 h-10 rounded-[3px] object-cover object-top border border-[#5D4933]"
              draggable={false}
            />
          ) : (
            <span className="w-10 h-10 rounded-[3px] bg-[#24282E] border border-[#5D4933] flex items-center justify-center text-xs font-bold text-[#F3EDE2]">
              {featuredUnit.name.charAt(0)}
            </span>
          )}
          <div className="w-10 flex flex-col gap-[1.5px]">
            <span className="block w-full h-[2.5px] bg-[#0B0D11] rounded-full overflow-hidden">
              <span className="block h-full bg-gradient-to-r from-[#16A34A] to-[#86EFAC]" style={{ width: `${hpPct}%` }} />
            </span>
            <span className="block w-full h-[1.5px] bg-[#1F2937] rounded-full overflow-hidden">
              <span className="block h-full bg-[#38BDF8]" style={{ width: `${spPct}%` }} />
            </span>
          </div>
          <span className="text-[8.5px] font-bold text-[#FAF0DC] max-w-[64px] truncate leading-none">{featuredUnit.name}</span>
          <span className="font-mono-num text-[8px] text-[#FDE047] leading-none">Lv.{featuredUnit.level}</span>
        </div>
      ) : (
        <span className="font-mono-num text-[11px] font-bold text-[#FAF0DC] my-auto">-</span>
      )}
    </div>

    <div className="px-2 py-1 border-r border-[#5D4930]/80 flex flex-col items-center justify-between min-w-[52px]">
      <span className="text-[8.5px] font-bold text-[#E6D4B2] border-b border-[#5D4930]/65 w-full text-center pb-0.5 leading-tight tracking-wide">부대격파</span>
      <span className="font-mono-num text-[12px] font-black text-[#FF8C7A] my-auto leading-tight">
        {defeatedEnemies}/{totalEnemies}
      </span>
      <span className="text-[8px] text-[#B5A48A] leading-none">격파수</span>
    </div>

    <button
      type="button"
      onClick={onOpenAuraModal}
      title="오라 시스템 규칙 및 ON/OFF"
      className="px-2 py-1 flex flex-col items-center justify-between min-w-[50px] hover:bg-[#3A2B18]/80 cursor-pointer transition-colors"
    >
      <span className="text-[8.5px] font-bold text-[#E6D4B2] border-b border-[#5D4930]/65 w-full text-center pb-0.5 leading-tight tracking-wide">
        {duelAvailable ? '일기토' : '오라'}
      </span>
      <span
        className="font-mono-num text-[11px] font-black my-auto leading-tight"
        style={{ color: duelAvailable ? '#FDE047' : auraEnabled ? '#7DD3FC' : '#9CA3AF' }}
      >
        {duelAvailable ? '가능!' : auraEnabled ? `${auraCount}기` : 'OFF'}
      </span>
      <span className="text-[8px] text-[#C8B28E] leading-none">규칙</span>
    </button>
  </div>
  );
});

interface BattleLeftUnitDrawerProps {
  units: BattleUnit[];
  selectedUid: string | null;
  auraEnabled: boolean;
  open: boolean;
  onToggleOpen: () => void;
  onSelectUnit: (unit: BattleUnit) => void;
}

/**
 * Collapsible floating left unit roster drawer matching Screenshot 6.
 */
export const BattleLeftUnitDrawer: React.FC<BattleLeftUnitDrawerProps> = React.memo(({
  units,
  selectedUid,
  auraEnabled,
  open,
  onToggleOpen,
  onSelectUnit,
}) => {
  const [filterTeam, setFilterTeam] = React.useState<'ALLY' | 'ENEMY'>('ALLY');
  const allyAliveCount = React.useMemo(() => units.filter((u) => u.hp > 0 && u.team === 'ALLY').length, [units]);
  const enemyAliveCount = React.useMemo(() => units.filter((u) => u.hp > 0 && u.team === 'ENEMY').length, [units]);
  const aliveFiltered = React.useMemo(
    () => units.filter((u) => u.hp > 0 && u.team === filterTeam),
    [units, filterTeam]
  );

  if (!open) {
    return (
      <button
        type="button"
        data-testid="battle-left-drawer-open"
        onClick={onToggleOpen}
        title="부대 편성 목록 열기"
        className="pointer-events-auto classic-lacquer-panel flex flex-col items-center gap-0.5 rounded-r-[6px] border-l-0 hover:brightness-125 px-1.5 py-2 text-[#F0D99B] cursor-pointer transition-all"
      >
        <Users className="w-3.5 h-3.5" />
        <span className="font-mono-num text-[8px] font-bold">{allyAliveCount}</span>
        <ChevronRight className="w-3 h-3" />
      </button>
    );
  }

  return (
    <div
      data-testid="battle-left-drawer"
      className="pointer-events-auto classic-lacquer-panel w-[156px] max-h-[282px] flex flex-col rounded-[6px] overflow-hidden text-[10px]"
    >
      <div className="flex items-center justify-between px-1.5 py-1 border-b border-[#5D4930]/80 bg-gradient-to-b from-[#2E2419] to-[#1A140F]">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFilterTeam('ALLY')}
            className={`px-1.5 py-0.5 rounded-[3px] border text-[9px] font-bold cursor-pointer whitespace-nowrap ${
              filterTeam === 'ALLY'
                ? 'bg-[#1D4E89] border-[#7DD3FC]/80 text-[#EFF6FF]'
                : 'bg-[#1B1712] border-[#423626] text-[#9E907B] hover:text-white'
            }`}
          >
            아군 {allyAliveCount}
          </button>
          <button
            type="button"
            onClick={() => setFilterTeam('ENEMY')}
            className={`px-1.5 py-0.5 rounded-[3px] border text-[9px] font-bold cursor-pointer whitespace-nowrap ${
              filterTeam === 'ENEMY'
                ? 'bg-[#7F1D1D] border-[#FCA5A5]/75 text-[#FEE2E2]'
                : 'bg-[#1B1712] border-[#423626] text-[#9E907B] hover:text-white'
            }`}
          >
            적군 {enemyAliveCount}
          </button>
        </div>
        <button
          type="button"
          onClick={onToggleOpen}
          title="부대 목록 접기"
          className="p-0.5 text-[#E5C168] hover:text-white cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-1 space-y-1 no-scrollbar">
        {aliveFiltered.map((u) => {
          const isSel = u.uid === selectedUid;
          const aura = auraEnabled ? resolveUnitBattleAura(u) : null;
          const rankOrb = computeUnitRankOrb(u);
          const hpPct = Math.max(2, Math.round((u.hp / Math.max(1, u.stats.maxHp)) * 100));
          const spPct = Math.max(0, Math.min(100, Math.round((u.sp / Math.max(1, u.stats.maxSp)) * 100)));
          const isReadyAlly = u.team === 'ALLY' && !u.hasActed;
          return (
            <button
              key={u.uid}
              type="button"
              onClick={() => onSelectUnit(u)}
              className={`w-full flex items-center gap-1.5 px-1.5 py-1 rounded border text-left cursor-pointer transition-all ${
                isSel
                  ? 'bg-[#2C241B] border-white/80 border-l-[3px] border-l-white'
                  : 'bg-[#16120E]/90 border-[#34281B] hover:border-[#6E5D48]'
              } ${u.team === 'ALLY' && u.hasActed ? 'opacity-60' : ''}`}
            >
              <span
                className={`battle-rank-orb w-4 h-4 rounded-full flex items-center justify-center font-mono-num text-[8.5px] font-black text-[#FEF08A] shrink-0 ${
                  isReadyAlly ? 'anim-ready-orb' : ''
                }`}
              >
                {rankOrb}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-[#FAF0DC] truncate">
                    {u.isBoss ? '♛' : ''}
                    {u.name}
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    {isReadyAlly && (
                      <span
                        title="행동 가능"
                        className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] shadow-[0_0_5px_rgba(74,222,128,0.8)]"
                      />
                    )}
                    {aura && (
                      <span
                        className="w-2 h-2 rounded-full"
                        title={aura.label}
                        style={{ backgroundColor: aura.primaryHex, boxShadow: `0 0 5px ${aura.glowHex}` }}
                      />
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  <div className="flex-1 flex flex-col gap-[1.5px]">
                    <div className="h-[3px] rounded bg-[#0A0C0F] overflow-hidden">
                      <div
                        className="h-full"
                        style={{
                          width: `${hpPct}%`,
                          backgroundColor: u.team === 'ALLY' ? '#4ADE80' : u.isBoss ? '#FACC15' : '#F87171',
                        }}
                      />
                    </div>
                    <div className="h-[1.5px] rounded bg-[#0A0C0F] overflow-hidden">
                      <div className="h-full bg-[#38BDF8]" style={{ width: `${spPct}%` }} />
                    </div>
                  </div>
                  <span className="font-mono-num text-[8.5px] text-[#E3D3B8] shrink-0">{u.hp}</span>
                </div>
              </div>
            </button>
          );
        })}
        {aliveFiltered.length === 0 && (
          <div className="py-3 text-center text-[#8B7D6B]">생존 부대 없음</div>
        )}
      </div>
    </div>
  );
});

interface BattleBottomTerrainBarProps {
  coord: { x: number; y: number } | null;
  terrain: TerrainType | null;
  terrainName: string;
  fireTurnsLeft?: number;
  unit: BattleUnit | undefined;
  auraEnabled: boolean;
  minimapVisible: boolean;
  onToggleMinimap: () => void;
}

/**
 * Thin bottom tactical info bar matching Screenshot 6:
 * 지형 · 좌표 · 화계 · 선택/호버 부대 오라 상태
 */
const TERRAIN_TACTICAL_HINT: Record<TerrainType, string> = {
  PLAIN: '평지진형에 적합합니다.',
  FOREST: '산악진형에 적합합니다.',
  MOUNTAIN: '산악진형에 적합 · 방어+18%',
  RIVER: '수공 유리 · 이동 소모',
  FORTRESS: '방어+25% · 매 턴 병력 회복',
  SCORCHED: '그을린 지형 · 화상 주의',
};

export const BattleBottomTerrainBar: React.FC<BattleBottomTerrainBarProps> = React.memo(({
  coord,
  terrain,
  terrainName,
  fireTurnsLeft,
  unit,
  auraEnabled,
  minimapVisible,
  onToggleMinimap,
}) => {
  const aura = unit && auraEnabled ? resolveUnitBattleAura(unit) : null;
  const rankOrb = unit ? computeUnitRankOrb(unit) : null;
  const terrainHint = terrain ? TERRAIN_TACTICAL_HINT[terrain] : '';

  return (
    <div
      data-testid="battle-bottom-terrain-bar"
      className="pointer-events-none flex items-center justify-between gap-2 px-2 pb-1.5 select-none"
    >
      <div className="w-20 hidden sm:block" aria-hidden="true" />
      <div className="pointer-events-auto inline-flex items-center gap-2 rounded bg-[#14100C]/88 border border-[#4A3B2C] px-3 py-1 text-[10.5px] text-[#F5EFE2] max-w-[82%] truncate">
        <span className="inline-flex items-center gap-1 shrink-0 text-[#F5EFE2] font-bold">
          <MapPin className="w-3 h-3 text-[#CBD5E1]" />
          <span>{terrainName || '평지'}</span>
        </span>
        {terrainHint && (
          <span className="text-[10px] text-[#EAE2D3] truncate">
            ({terrainHint})
          </span>
        )}
        {coord && (
          <span className="hidden @sm:inline font-mono-num text-[9.5px] text-[#B8A68B] shrink-0">
            [{coord.x + 1},{coord.y + 1}]
          </span>
        )}
        {terrain === 'SCORCHED' && fireTurnsLeft && fireTurnsLeft > 0 ? (
          <span className="font-mono-num font-bold text-[#E6C7A8] shrink-0">
            화계 {fireTurnsLeft}턴
          </span>
        ) : null}
        {unit && (
          <span className="hidden @md:inline truncate font-semibold text-[#FAF0DC] border-l border-[#4B3A26] pl-2">
            {unit.name}
            {rankOrb !== null && (
              <span className="ml-1 font-mono-num text-[#E6D5B8]">Lv.{unit.level}</span>
            )}
            {aura && (
              <span className="ml-1.5 font-bold" style={{ color: aura.primaryHex }}>
                · {aura.shortLabel}
              </span>
            )}
          </span>
        )}
      </div>

      <button
        type="button"
        data-testid="battle-toggle-minimap-btn"
        onClick={onToggleMinimap}
        className="pointer-events-auto shrink-0 rounded bg-[#1A130D]/90 border border-[#4A3B2C] px-2 py-1 text-[9.5px] font-bold text-[#E6D5B8] hover:text-white cursor-pointer whitespace-nowrap"
      >
        {minimapVisible ? '미니맵 닫기' : '미니맵 열기'}
      </button>
    </div>
  );
});
